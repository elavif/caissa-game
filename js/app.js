// The shell: everything around the play screen. Title, map, scenes, case file, settings, saves.
(function () {
  'use strict';

  const KEY = 'caissa-save-v1';
  const DEFAULT_NAME = 'Wren';
  const GIFT_FULL = 3;
  const GIFT_PRICE = 2;
  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  const WHO = {
    edmund: 'Uncle Edmund', cordelia: 'Cordelia', felix: 'Felix', marchetti: 'Professor Marchetti',
    crane: 'Deputy Head Crane', baron: 'Baron Otterlie', twins: 'Castor and Pollux',
    tobias: 'Tobias Vale', caissa: 'Caïssa',
  };
  const DIFFICULTY = [
    ['story', 'Story', 'Rivals are gentle and forgiving. Best if you have never played.'],
    ['student', 'Student', 'Rivals notice more of your mistakes.'],
    ['master', 'Master', 'Rivals try their hardest. Undo is still free.'],
  ];
  const SQUAD = [
    ['wR', 'Rook', 'c1_rook', 'Moves any distance in a straight line: forwards, backwards or sideways.'],
    ['wB', 'Bishop', 'c1_bishop', 'Moves any distance diagonally, so it always stays on the same colour.'],
    ['wN', 'Knight', 'c2_knight', 'Moves two squares in a straight line, then one to the side. It can jump over other pieces.'],
    ['wQ', 'Queen', 'c3_queen', 'Moves any distance, in a straight line or diagonally.'],
    ['wP', 'Pawn', 'c3_pawn', 'Moves forward and captures diagonally. On the far side of the board, it can turn into a queen.'],
    ['wK', 'King', 'c3_king', 'Moves one square in any direction. If he is trapped, you lose the game.'],
  ];
  const FOES = [
    ['baron', 'greedy', 'Captures anything he can.'],
    ['twins', 'twins', 'Play carefully, and are very good with rooks.'],
    ['cordelia', 'aggressive', 'Attacks your king early.'],
    ['felix', 'gentle', 'Plays gently and makes a few mistakes.'],
    ['crane', 'cautious', 'Plays carefully and waits for you to make a mistake.'],
    ['edmund', 'stolen', 'Plays eight very good moves, and then gets worse.'],
  ];

  let root, screenEl, toastEl, steps = [], save, storageOk = true, saveWasBroken = false;
  let cleanup = null;      // tears down the current screen
  let view = { name: 'title' };
  let replaying = false;   // true while a finished chapter is being replayed; save.replay holds the place

  /* ---------- text ---------- */

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // The one place story text becomes plain text: {name} is what the player typed.
  const sub = (s) => String(s == null ? '' : s).split('{name}').join(save.name);
  const T = (s) => esc(sub(s));

  function cleanName(raw) {
    let s = String(raw == null ? '' : raw).normalize('NFC')
      .replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, ' ')
      .replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
    let parts;
    try { parts = Array.from(new Intl.Segmenter().segment(s), (x) => x.segment); }
    catch (e) { parts = Array.from(s); }
    // Limit letters as seen, and total length too: stacked accents can be endless.
    let out = '';
    for (const p of parts.slice(0, 20)) { if (out.length + p.length > 60) break; out += p; }
    return out.trim() || DEFAULT_NAME;
  }
  const whoName = (id) => id === 'hero' ? save.name : (WHO[id] || id);
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many || one + 's');

  const purseHtml = () => `${icon('clue')} ${save.tokens} <i>${save.tokens === 1 ? 'clue token' : 'clue tokens'}</i>`;

  /* ---------- art and sound, never fatal ---------- */

  function art(fn, ...args) {
    try { return Art[fn](...args) || ''; } catch (e) { console.error('Art.' + fn, args, e); return ''; }
  }
  const icon = (n) => `<span class="app-ico" aria-hidden="true">${art('icon', n)}</span>`;
  function sfx(n) { try { Sound.play(n); } catch (e) { console.error(e); } }
  let track = null;
  function music(id) { track = id; try { Sound.music(id); } catch (e) { console.error(e); } }
  function applySound() {
    try { Sound.setMuted(!save.settings.sound); Sound.setMusic(save.settings.music); } catch (e) { console.error(e); }
  }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- save ---------- */

  function fresh(keep) {
    return {
      v: 1, started: false, name: DEFAULT_NAME, difficulty: 'story',
      key: steps.length ? steps[0].key : '', idx: 0, phase: 'map', path: null, replay: null,
      charges: GIFT_FULL, tokens: 0, evidence: [], lore: [], levels: {}, savedAt: 0,
      settings: keep ? keep.settings : { sound: true, music: true, typed: true },
    };
  }

  // Trust nothing that came from storage: copy across only what has the right shape.
  function tidy(raw) {
    const s = fresh();
    if (!raw || typeof raw !== 'object') return s;
    const num = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
    s.started = raw.started === true;
    s.name = cleanName(typeof raw.name === 'string' ? raw.name : '');
    if (DIFFICULTY.some((d) => d[0] === raw.difficulty)) s.difficulty = raw.difficulty;
    const found = steps.findIndex((x) => x.key === raw.key);
    s.idx = found >= 0 ? found : num(raw.idx, steps.length - 1);
    s.key = steps[s.idx].key;
    if (['map', 'step', 'summary', 'end'].includes(raw.phase)) s.phase = raw.phase;
    if (found >= 0 && Array.isArray(raw.path) && raw.path.length < 12 &&
        raw.path.every((n) => Number.isInteger(n) && n >= 0)) s.path = raw.path;
    const rp = raw.replay, at = rp && typeof rp === 'object' ? steps.findIndex((x) => x.key === rp.key) : -1;
    if (at >= 0 && at <= s.idx) {
      const ok = Array.isArray(rp.path) && rp.path.length < 12 && rp.path.every((n) => Number.isInteger(n) && n >= 0);
      s.replay = { key: rp.key, path: ok ? rp.path : null };
    }
    s.charges = Number.isFinite(raw.charges) ? num(raw.charges, 99) : GIFT_FULL;
    s.tokens = num(raw.tokens, 9999);
    const known = (list, has) => Array.isArray(list) ? [...new Set(list)].filter((x) => typeof x === 'string' && has(x)) : [];
    s.evidence = known(raw.evidence, (id) => Object.hasOwn(Story.evidence, id));
    s.lore = known(raw.lore, (id) => Story.lore.some((l) => l.id === id));
    if (raw.levels && typeof raw.levels === 'object') {
      for (const id of Object.keys(raw.levels)) {
        const r = raw.levels[id];
        if (!Object.hasOwn(Levels.byId, id) || !r || typeof r !== 'object') continue;
        s.levels[id] = { paid: r.paid === true, tokens: num(r.tokens, 3), clean: r.clean === true, noUndo: r.noUndo === true };
      }
    }
    if (raw.settings && typeof raw.settings === 'object') {
      for (const k of ['sound', 'music', 'typed']) if (typeof raw.settings[k] === 'boolean') s.settings[k] = raw.settings[k];
    }
    s.savedAt = Number.isFinite(raw.savedAt) ? raw.savedAt : 0;
    return s;
  }

  function load(hot) {
    let raw = null;
    try {
      const text = localStorage.getItem(KEY);
      if (text != null) {
        try { raw = JSON.parse(text); } catch (e) { saveWasBroken = true; }
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { raw = null; saveWasBroken = true; }
      }
    } catch (e) { storageOk = false; }
    const kept = tidy(raw);
    const carried = hot && hot.save ? tidy(hot.save) : null;
    save = carried && carried.savedAt >= kept.savedAt ? carried : kept;
  }

  function persist() {
    save.savedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(save)); storageOk = true; } catch (e) { storageOk = false; }
  }

  function setPos(idx, phase, path) {
    save.idx = Math.max(0, Math.min(steps.length - 1, idx));
    save.key = steps[save.idx].key;
    save.phase = phase;
    save.path = path || null;
    persist();
  }

  /* ---------- steps ---------- */

  function buildSteps() {
    steps = [];
    Story.chapters.forEach((ch, c) => ch.steps.forEach((s, i) => {
      const kind = s.level ? 'level' : 'scene';
      steps.push({ ch: c, i, kind, id: s[kind], key: kind + ':' + s[kind], last: i === ch.steps.length - 1 });
    }));
  }
  const chapterNow = () => steps[save.idx].ch;
  const replayStep = () => (save.replay && steps.find((s) => s.key === save.replay.key)) || null;
  // The step on screen: the replayed one, or the story's own.
  const stepNow = () => (replaying && replayStep()) || steps[save.idx];
  const finishedStep = (n) => n < save.idx || (n === save.idx && (save.phase === 'summary' || save.phase === 'end'));
  const levelsOf = (c) => steps.filter((s) => s.ch === c && s.kind === 'level').map((s) => s.id);
  const levelReached = (id) => { const n = steps.findIndex((s) => s.key === 'level:' + id); return n >= 0 && finishedStep(n); };
  const chapterDone = (c) => steps.every((s, n) => s.ch !== c || finishedStep(n));

  /* ---------- screens ---------- */

  // Swaps the whole screen. Returns the new element; focus goes to [data-focus].
  function show(cls, html, viewInfo, label) {
    if (cleanup) { const f = cleanup; cleanup = null; try { f(); } catch (e) { console.error(e); } }
    root.querySelectorAll('dialog').forEach((d) => { d.onclose = null; d.close(); d.remove(); });
    const old = screenEl;
    screenEl = document.createElement('main');
    screenEl.className = 'app-screen ' + cls;
    if (label) screenEl.setAttribute('aria-label', sub(label));
    screenEl.innerHTML = html;
    root.insertBefore(screenEl, toastEl);
    if (old) {
      old.inert = true;
      old.setAttribute('aria-hidden', 'true');
      if (still()) old.remove(); else setTimeout(() => old.remove(), 420);
    }
    view = viewInfo;
    const f = screenEl.querySelector('[data-focus]');
    if (f) f.focus({ preventScroll: true });
    return screenEl;
  }

  // onclick by data-do attribute
  function wire(el, acts) {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-do]');
      if (!b || !el.contains(b) || b.getAttribute('aria-disabled') === 'true') return;
      const f = acts[b.dataset.do];
      if (f) { sfx('click'); f(b, e); }
    });
  }

  let toastTimer;
  function toast(html, ms) {
    clearTimeout(toastTimer);
    toastEl.innerHTML = `<div class="app-toast-in">${html}</div>`;
    toastTimer = setTimeout(() => { toastEl.innerHTML = ''; }, ms || 4200);
  }

  function dialog(title, body, cls) {
    const d = document.createElement('dialog');
    d.className = 'app-dialog ' + (cls || '');
    d.setAttribute('aria-label', sub(title));
    d.innerHTML = `<div class="app-dialog-in"><header class="app-dialog-head"><h2 tabindex="-1" autofocus>${T(title)}</h2>
      <button class="app-iconbtn" data-do="close" aria-label="Close">${icon('close')}</button></header>
      <div class="app-dialog-body">${body}</div></div>`;
    const back = document.activeElement;
    root.appendChild(d);
    d.onclose = () => {
      d.remove();
      if (d.after) d.after();
      if (back && back.isConnected) back.focus({ preventScroll: true });
    };
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('click', (e) => { if (e.target.closest('[data-do=close]')) { sfx('click'); d.close(); } });
    d.showModal();
    return d;
  }

  /* ---------- title and new game ---------- */

  function titleScreen() {
    const going = save.started;
    const where = going && save.phase !== 'end'
      ? `${T(Story.chapters[chapterNow()].title)}, as ${T('{name}')}` : going ? 'You’ve finished the story. You can still replay any chapter.' : '';
    const el = show('app-title', `
      <div class="app-bg">${art('title')}</div>
      <div class="app-title-shade"></div>
      <div class="app-title-in">
        <h1>The Gift <span>of Caïssa</span></h1>
        <p class="app-lede">A mystery at Blackmere Academy, for someone who has never played chess.</p>
        <div class="app-title-btns">
          ${going ? `<button class="app-btn" data-do="go" data-focus>Continue</button>
            <button class="app-btn app-quiet" data-do="new">New game</button>`
    : '<button class="app-btn" data-do="new" data-focus>New game</button>'}
          <button class="app-btn app-quiet" data-do="settings">Settings</button>
        </div>
        ${where ? `<p class="app-small">${where}</p>` : ''}
      </div>`, { name: 'title' }, 'Title');
    wire(el, {
      go: resume,
      new: () => { if (going) confirmNew(); else nameScreen(); },
      settings: () => settingsDialog(),
    });
    music('calm');
    if (saveWasBroken) {
      saveWasBroken = false;
      toast('Your saved game could not be read, so this is a fresh start. Sorry about that.', 7000);
    }
  }

  function confirmNew() {
    const d = dialog('Start again?', `<p>${T('{name}')}’s story, evidence and clue tokens will be replaced once you begin the new game.</p>
      <div class="app-row"><button class="app-btn" data-do="yes">Start a new game</button>
      <button class="app-btn app-quiet" data-do="close">Keep this one</button></div>`, 'app-narrow');
    wire(d, { yes: () => { d.close(); nameScreen(); } });
  }

  function difficultyField(current) {
    return `<fieldset class="app-diff"><legend>How tough should your rivals be?</legend>${DIFFICULTY.map(([id, name, text]) =>
      `<label><input type="radio" name="app-diff" value="${id}" ${id === current ? 'checked' : ''}>
        <span><b>${name}</b> ${text}</span></label>`).join('')}</fieldset>`;
  }

  function nameScreen(draft) {
    const el = show('app-name', `
      <div class="app-bg">${art('bg', 'attic')}</div>
      <form class="app-paper app-form" novalidate>
        <h1>Who are you?</h1>
        <p>You are sixteen, a Vale, and nobody in this house will teach you chess.</p>
        <label class="app-field" for="app-name-in">First name</label>
        <input id="app-name-in" type="text" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${DEFAULT_NAME}" data-focus>
        ${difficultyField(draft ? draft.difficulty : save.difficulty)}
        <p class="app-small">You can change both later, in Settings.</p>
        <div class="app-row"><button class="app-btn" type="submit">Begin the story</button>
        <button class="app-btn app-quiet" type="button" data-do="back">Back</button></div>
      </form>`, { name: 'name' }, 'New game');
    const input = el.querySelector('#app-name-in');
    if (draft) input.value = draft.text;
    const read = () => ({ text: input.value, difficulty: el.querySelector('input[name=app-diff]:checked').value });
    view.draft = read;
    wire(el, { back: titleScreen });
    el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const d = read();
      save = fresh(save);
      save.started = true;
      save.name = cleanName(d.text);
      save.difficulty = d.difficulty;
      sfx('page');
      setPos(0, 'step');
      if (!storageOk) toast('This browser is not keeping saved games, so finish in one sitting or keep the tab open.', 7000);
      chapterCard(0);
    });
  }

  function resume() {
    if (save.phase === 'end') return ending();
    if (save.phase === 'summary') return summary(chapterNow());
    if (save.phase === 'step') return runStep();
    return mapScreen();
  }

  /* ---------- step runner ---------- */

  function firstBg(c) {
    for (const s of Story.chapters[c].steps) {
      const sc = s.scene && Story.scenes[s.scene];
      if (sc && sc.bg) return sc.bg;
    }
    return 'gates';
  }
  const ACTS = ['Before it begins', 'Act one', 'Act two', 'Act three'];

  function chapterCard(c) {
    const ch = Story.chapters[c];
    const el = show('app-card', `<div class="app-bg">${art('bg', firstBg(c))}</div>
      <div class="app-card-in"><p>${T(ACTS[ch.act] || '')}</p><h1>${T(ch.title)}</h1><p>${T(ch.place)}</p>
      <button class="app-btn" data-do="go" data-focus>Begin</button></div>`, { name: 'card' }, ch.title);
    wire(el, { go: runStep });
    music('mystery');
  }

  // A replay keeps its own place, so the story's progress never moves.
  function startReplay(c) {
    replaying = true;
    save.replay = { key: steps.find((s) => s.ch === c).key, path: null };
    persist();
    chapterCard(c);
  }

  function runStep() {
    const s = stepNow();
    if (replaying) {
      if (s.kind === 'scene') return sceneScreen(s.id);
      return levelScreen(s.id, {
        practice: true,
        done: (r) => { const n = award(s.id, r); persist(); if (n) { sfx('clue'); awardToast(s.id, n); } stepDone(); },
      });
    }
    if (save.phase !== 'step') setPos(save.idx, 'step', save.path);
    if (s.kind === 'scene') sceneScreen(s.id);
    else levelScreen(s.id);
  }

  function stepDone() {
    const s = stepNow();
    if (replaying) {
      save.replay = s.last ? null : { key: steps[steps.indexOf(s) + 1].key, path: null };
      persist();
      if (!s.last) return runStep();
      replaying = false;
      return s === steps[steps.length - 1] ? ending() : summary(s.ch, true);
    }
    if (!s.last) { setPos(save.idx + 1, 'step'); return runStep(); }
    if (save.idx === steps.length - 1) { setPos(save.idx, 'end'); return ending(); }
    setPos(save.idx, 'summary');
    summary(s.ch);
  }

  /* ---------- levels ---------- */

  // First real win pays; skipping pays nothing, but a later replay may still earn it.
  function award(id, r) {
    const rec = save.levels[id] || (save.levels[id] = { paid: false, tokens: 0, clean: false, noUndo: false });
    if (!r || r.skipped || rec.paid) return 0;
    rec.paid = true;
    rec.clean = !!r.clean;
    rec.noUndo = r.undos === 0;
    rec.tokens = 1 + (rec.clean ? 1 : 0) + (rec.noUndo ? 1 : 0);
    save.tokens += rec.tokens;
    return rec.tokens;
  }

  function awardToast(id, n) {
    if (!n) return;
    const r = save.levels[id];
    const why = [r.clean ? 'no Gift and no mistakes' : '', r.noUndo ? 'no undos' : ''].filter(Boolean).join(' and ');
    toast(`${icon('clue')} <b>+${plural(n, 'clue token')}</b>${why ? ' for finishing with ' + why : ''}`);
  }

  function levelMusic(level) {
    if (level.gift === 'forced') return 'gift';
    if (level.kind === 'match') return 'tense';
    return level.fog ? 'mystery' : 'calm';
  }

  // opts.practice: replay or free game. It has its own charges and never spends from the save.
  function levelScreen(id, opts) {
    const o = opts || {};
    const level = o.level || Levels.byId[id];
    const done = o.done || ((r) => {
      const n = award(id, r);
      if (n) { sfx('clue'); awardToast(id, n); }
      stepDone();
    });
    const leave = o.leave || mapScreen;
    if (!level) return trouble('This puzzle could not be found.', () => done({ skipped: true }), leave);
    const el = show('app-level', '<div class="app-play"></div>', { name: 'level', id }, level.title);
    let practiceGift = GIFT_FULL, over = false;
    const ctx = {
      name: save.name, difficulty: save.difficulty,
      // Live values, whether the play screen reads them once or every time.
      get gift() { return o.practice ? practiceGift : save.charges; }, set gift(v) { /* owned by the save */ },
      get tokens() { return o.practice ? 0 : save.tokens; }, set tokens(v) { /* owned by the save */ },
      spendGift(n) {
        const k = n == null ? 1 : n;
        if (ctx.gift < k) return false;
        if (o.practice) practiceGift -= k; else { save.charges -= k; persist(); }
        return true;
      },
      buyHunch() {
        if (o.practice || save.tokens < GIFT_PRICE) return false;
        save.tokens -= GIFT_PRICE; save.charges += 1; persist();
        return true;
      },
      quips: (level.foe && Story.quips[level.foe]) || {},
      onComplete(r) { if (!over) { over = true; done(r || {}); } },
      onExit() { if (!over) { over = true; leave(); } },
    };
    let handle = null;
    cleanup = () => { over = true; if (handle && handle.destroy) handle.destroy(); };
    music(levelMusic(level));
    try { handle = Play.start(el.firstElementChild, level, ctx); } catch (e) {
      console.error(e);
      return trouble('This puzzle could not be loaded.', () => done({ skipped: true }), leave);
    }
    if (!el.contains(document.activeElement)) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  }

  function trouble(text, skip, leave) {
    const el = show('app-trouble', `<div class="app-paper app-form"><h1>Something went wrong</h1><p>${T(text)} You can carry on with the story without it.</p>
      <div class="app-row"><button class="app-btn" data-do="skip" data-focus>Carry on</button>
      <button class="app-btn app-quiet" data-do="leave">Leave</button></div></div>`, { name: 'trouble' }, 'Problem');
    wire(el, { skip, leave });
  }

  /* ---------- scenes ---------- */

  function evidenceIn(lines, out) {
    for (const l of lines || []) {
      if (l.evidence) out.push(l.evidence);
      if (l.ask) for (const o of l.options || []) evidenceIn(o.reply, out);
    }
    return out;
  }
  function collect(id) {
    if (!Object.hasOwn(Story.evidence, id) || save.evidence.includes(id)) return false;
    save.evidence.push(id); persist();
    return true;
  }

  function sceneScreen(id) {
    const scene = Story.scenes[id];
    if (!scene || !scene.lines || !scene.lines.length) return stepDone();
    const ch = Story.chapters[stepNow().ch];
    const el = show('app-scene', `
      <div class="app-bgs"></div>
      <div class="app-stage" aria-hidden="true"><div class="app-fig app-fig-l"></div><div class="app-fig app-fig-r"></div></div>
      <header class="app-bar">
        <button class="app-iconbtn" data-do="map" aria-label="Chapter Menu">${icon('map')}</button>
        <p>${T(ch.title)}</p>
        <button class="app-iconbtn" data-do="log" aria-label="Read back what was said">${icon('book')}</button>
        <button class="app-iconbtn" data-do="case" aria-label="Case file">${icon('evidence')}</button>
        <button class="app-iconbtn" data-do="settings" aria-label="Settings">${icon('settings')}</button>
        <button class="app-btn app-quiet app-skip" data-do="skip">Skip scene</button>
      </header>
      <div class="app-talk">
        <div class="app-say app-paper"></div>
      </div>
      <p class="app-sr" aria-live="polite"></p>`, { name: 'scene', id }, ch.title);

    const say = el.querySelector('.app-say'), live = el.querySelector('.app-sr'), bgs = el.querySelector('.app-bgs');
    const figs = { l: el.querySelector('.app-fig-l'), r: el.querySelector('.app-fig-r') };
    const shown = { l: null, r: null };
    const log = [];
    let frames, bgNow = null, typing = 0, finishTyping = null, mode = 'line', over = false;

    function setBg(b) {
      if (b === bgNow) return;
      const layer = document.createElement('div');
      layer.className = 'app-bg' + (bgNow ? ' app-fade' : '');
      layer.innerHTML = art('bg', b);
      bgNow = b;
      const old = [...bgs.children];
      bgs.appendChild(layer);
      setTimeout(() => old.forEach((o) => o.remove()), 900);
    }

    function setFigure(who, mood) {
      const talker = who && who !== 'caissa';
      const side = who === 'hero' ? 'l' : 'r';
      if (talker) {
        const now = who + '/' + (mood || 'neutral');
        if (shown[side] !== now) {
          const same = shown[side] && shown[side].split('/')[0] === who;
          figs[side].innerHTML = `<div class="${same ? '' : 'app-enter'}">${art('portrait', who, mood || 'neutral')}</div>`;
          shown[side] = now;
        }
      }
      figs.l.classList.toggle('on', !!talker && side === 'l');
      figs.r.classList.toggle('on', !!talker && side === 'r');
      el.classList.toggle('app-voice', who === 'caissa');
    }

    // Shows text letter by letter. The full text is laid out from the start, so nothing jumps.
    function type(p, text, then) {
      cancelAnimationFrame(typing);
      live.textContent = text;
      const end = () => { cancelAnimationFrame(typing); p.textContent = text; finishTyping = null; if (then) then(); };
      if (!save.settings.typed || still()) return end();
      const on = document.createElement('span'), off = document.createElement('span');
      off.className = 'app-unsaid';
      p.replaceChildren(on, off);
      const chars = Array.from(text);
      let t0 = null, n = -1;
      finishTyping = end;
      const tick = (t) => {
        if (t0 == null) t0 = t;
        const k = Math.floor((t - t0) / 22);
        if (k >= chars.length) return end();
        if (k !== n) { n = k; on.textContent = chars.slice(0, k).join(''); off.textContent = chars.slice(k).join(''); }
        typing = requestAnimationFrame(tick);
      };
      typing = requestAnimationFrame(tick);
    }

    const top = () => frames[frames.length - 1];
    const pathNow = () => frames.flatMap((f, k) => k ? [f.opt, f.i] : [f.i]);
    function remember() { (replaying ? save.replay : save).path = pathNow(); persist(); }

    // Rebuilds where we were from the saved path; anything odd starts the scene over.
    function restore(path) {
      frames = [{ lines: scene.lines, i: 0 }];
      const start = () => { frames = [{ lines: scene.lines, i: 0 }]; log.length = 0; };
      if (!path || path.length % 2 === 0) return;
      let bg = null, lines = scene.lines;
      for (let k = 0; k < path.length; k += 2) {
        const i = path[k];
        if (!lines[i]) return start();
        for (const l of lines.slice(0, i)) {
          if (l.bg) bg = l.bg;
          note(l);
          if (l.who) setFigure(l.who, l.mood);
        }
        if (k) frames.push({ lines, i, opt: path[k - 1] }); else frames[0].i = i;
        if (k + 2 < path.length) {
          const o = lines[i].ask && lines[i].options[path[k + 1]];
          if (!o || !Array.isArray(o.reply)) return start();
          note(lines[i]);
          note({ chose: o.text });
          lines = o.reply;
        }
      }
      if (bg) setBg(bg);
    }

    function note(l) {
      const said = l.text || l.narr || l.ask;
      if (l.chose) log.push(['You', l.chose]);
      else if (said) log.push([l.who ? whoName(l.who) : '', said]);
    }

    function next() {
      if (over) return;
      for (;;) {
        const f = top(), line = f.lines[f.i];
        if (!line) {
          if (frames.length === 1) return finish();
          const opt = f.opt;
          frames.pop();
          const ask = top().lines[top().i];
          const deduction = ask.options.some((o) => o.correct);
          if (deduction && !ask.options[opt].correct) { (ask_tried[pathNow().join()] ||= new Set()).add(opt); continue; }
          top().i++;
          continue;
        }
        if (line.bg) { setBg(line.bg); f.i++; continue; }
        if (line.evidence && !Object.hasOwn(Story.evidence, line.evidence)) { f.i++; continue; }
        remember();
        if (line.evidence) return showEvidence(line.evidence);
        if (line.ask) return showAsk(line);
        return showLine(line);
      }
    }
    const ask_tried = {};

    function showLine(line) {
      mode = 'line';
      note(line);
      const who = line.who || null, text = sub(line.text != null ? line.text : line.narr);
      setFigure(who, line.mood);
      say.className = 'app-say ' + (who === 'caissa' ? 'app-caissa' : 'app-paper') + (who ? '' : ' app-narr');
      say.innerHTML = `${who ? `<p class="app-who">${esc(whoName(who))}</p>` : ''}<p class="app-words" aria-hidden="true"></p>
        <button class="app-next" aria-label="Next">${icon('next')}</button>`;
      const b = say.querySelector('.app-next');
      b.focus({ preventScroll: true });
      type(say.querySelector('.app-words'), text, () => b.classList.add('ready'));
      if (who) live.textContent = whoName(who) + ': ' + text;
    }

    function showEvidence(eid) {
      mode = 'evidence';
      collect(eid);
      sfx('clue');
      const ev = Story.evidence[eid];
      setFigure(null);
      say.className = 'app-say app-paper app-found';
      say.innerHTML = `<div class="app-found-pic" aria-hidden="true">${art('evidence', eid)}</div>
        <div><p class="app-who">Evidence for the case file</p><h2 tabindex="-1">${T(ev.title)}</h2><p>${T(ev.text)}</p>
        <button class="app-btn app-next-btn">Pin it to the case file</button></div>`;
      live.textContent = 'Evidence found: ' + sub(ev.title);
      say.querySelector('.app-btn').focus({ preventScroll: true });
    }

    function showAsk(line) {
      mode = 'ask';
      const deduction = line.options.some((o) => o.correct);
      const tried = ask_tried[pathNow().join()] || new Set();
      if (!tried.size) note(line);
      setFigure(line.who || null, line.mood);
      if (!line.who) { figs.l.classList.add('on'); if (!shown.l) setFigure('hero', 'neutral'); }
      say.className = 'app-say app-paper app-ask';
      say.innerHTML = `<div role="group" aria-labelledby="app-q">${line.who ? `<p class="app-who">${esc(whoName(line.who))}</p>` : ''}
        <h2 id="app-q" tabindex="-1">${T(line.ask)}</h2>
        ${tried.size ? '<p class="app-small">Not that one. Have another think.</p>' : ''}
        <ol>${line.options.map((o, i) => `<li><button class="app-opt" data-opt="${i}" ${tried.has(i) ? 'aria-disabled="true"' : ''}>${T(o.text)}</button></li>`).join('')}</ol>
        ${deduction && save.evidence.length ? '<button class="app-link" data-do="case">Look at the case file</button>' : ''}</div>`;
      live.textContent = '';
      say.querySelector('h2').focus({ preventScroll: true });
    }

    function choose(i) {
      const f = top(), line = f.lines[f.i], o = line.options[i];
      const deduction = line.options.some((x) => x.correct);
      sfx(deduction ? (o.correct ? 'win' : 'wrong') : 'click');
      note({ chose: o.text });
      frames.push({ lines: o.reply || [], i: 0, opt: i });
      if (!top().lines.length) return next();
      next();
    }

    function advance() {
      if (over || mode === 'ask') return;
      if (finishTyping) return finishTyping();
      top().i++;
      next();
    }

    function finish() {
      if (over) return;
      over = true;
      const extra = evidenceIn(scene.lines, []).filter(collect);
      if (extra.length) toast(`${icon('evidence')} Added to the case file: <b>${extra.map((e) => T(Story.evidence[e].title)).join(', ')}</b>`);
      stepDone();
    }

    wire(el, {
      map: mapScreen, skip: finish,
      case: () => caseFile(), settings: () => settingsDialog(),
      log: () => dialog('What was said', `<div class="app-log">${log.map(([w, t]) =>
        `<p>${w ? `<b>${T(w)}</b> ` : ''}${T(t)}</p>`).join('') || '<p>Nothing yet.</p>'}</div>`).querySelector('.app-dialog-body').scrollTo(0, 1e6),
    });
    el.addEventListener('click', (e) => {
      const opt = e.target.closest('.app-opt');
      if (opt) { if (opt.getAttribute('aria-disabled') !== 'true') choose(+opt.dataset.opt); return; }
      if (e.target.closest('.app-bar, [data-do]')) return;
      advance();
    });
    const onKey = (e) => {
      if (over || root.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
      const go = e.key === 'Enter' || e.key === ' ';
      if (go && e.repeat) return e.preventDefault();
      if (mode === 'ask') {
        const opts = [...el.querySelectorAll('.app-opt')];
        if (/^[1-9]$/.test(e.key) && opts[e.key - 1]) return opts[e.key - 1].click();
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const at = opts.indexOf(document.activeElement), n = opts.length;
          opts[at < 0 ? (e.key === 'ArrowDown' ? 0 : n - 1) : (at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n].focus();
        }
        return;
      }
      if (go && !(e.target.closest && e.target.closest('button, a, input'))) { e.preventDefault(); advance(); }
    };
    document.addEventListener('keydown', onKey);
    cleanup = () => { over = true; cancelAnimationFrame(typing); document.removeEventListener('keydown', onKey); };

    music(scene.music || 'calm');
    setBg(scene.bg);
    restore(replaying ? save.replay.path : save.path);
    sfx('page');
    next();
  }

  /* ---------- map ---------- */

  // One landmark per chapter, lit from the upper left like everything else. viewBox 0 0 120 100.
  const L = 'var(--mist)', M = 'var(--reed)', D = 'var(--deep)', W = 'var(--paper)';
  const p = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const LANDMARKS = [
    // the Vale house, attic window lit
    p('M34 96V46h30v50z', L) + p('M64 96V46h24v50z', M) + p('M28 48 52 12h22L64 48z', D) + p('M64 48 74 12l20 36z', '#17474a') + p('M44 26h10v14H44z', W) + p('M42 58h8v12h-8zM42 78h8v12h-8z', D) + p('M72 58h8v12h-8z', D) + p('M76 6h7v18h-7z', L),
    // the gates
    p('M14 96V34h16v62z', L) + p('M30 96V34h8v62z', M) + p('M82 96V34h16v62z', L) + p('M98 96V34h8v62z', M) + p('M10 34 26 18l16 16zM78 34l16-16 16 16z', D) + p('M38 40C52 24 68 24 82 40v5C68 30 52 30 38 45z', W) + p('M43 46h4v50h-4zM52 40h4v56h-4zM62 40h4v56h-4zM71 46h4v50h-4zM38 64h44v4H38z', W),
    // clock tower
    p('M44 96V34h20v62z', L) + p('M64 96V34h14v62z', M) + p('M38 36 58 4l26 32z', D) + p('M54 40a10 10 0 1 0 .1 0z', W) + p('M53 43h3v7h5v3h-8z', D) + p('M50 72h8v24h-8z', D) + p('M20 96V66h24v30z', M) + p('M16 68 32 54l12 10v4z', D),
    // Otterlie Hall
    p('M12 96V30h18v66zM84 96V30h12v66z', L) + p('M96 96V30h10v66zM30 96V52h54v44z', M) + p('M8 32 20 8l14 24zM80 32 94 8l16 24z', D) + p('M26 54 57 32l31 22z', D) + p('M40 62h8v18h-8zM53 62h8v18h-8zM66 62h8v18h-8z', W) + p('M16 42h7v11h-7zM86 42h6v11h-6z', D),
    // the trophy corridor: a school wing, a cup in its lit window
    p('M16 96V48h56v48z', L) + p('M72 96V48h32v48z', M) + p('M10 50 28 22h62l20 28z', D) + p('M28 88V68c0-14 32-14 32 0v20z', W) + p('M37 64h14c0 9-3 12-5 13v4h4v4H38v-4h4v-4c-2-1-5-4-5-13z', 'var(--wax)') + p('M79 60h7v14h-7zM92 60h7v14h-7z', D) + p('M44 34 52 24l8 10v8H44z', L),
    // the library
    p('M18 96V56h48v40z', L) + p('M66 96V56h36v40z', M) + p('M30 54c0-44 60-44 60 0z', D) + p('M36 50c2-20 12-28 20-30-6 8-9 18-9 30z', M) + p('M57 10h6v10h-6z', L) + p('M12 52h96v7H12z', D) + p('M26 64h6v32h-6zM39 64h6v32h-6zM52 64h6v32h-6z', D) + p('M74 66h20v12H74z', W),
    // the archive: a stair hut on the shore, a lit vault under the water
    p('M22 48V22h20v26z', L) + p('M42 48V22h14v26z', M) + p('M16 24 34 6h12l16 18z', D) + p('M27 48V32h9v16z', D) + p('M4 48h112v5H4zM12 58h30v3H12zM88 58h22v3H88z', L) + p('M24 98V78c0-22 72-22 72 0v20z', D) + p('M32 98V80c0-16 56-16 56 0v18z', W) + p('M38 78h6v20h-6zM47 74h6v24h-6zM67 74h6v24h-6zM76 78h6v20h-6z', D) + p('M32 84h56v3H32z', D) + p('M28 53h8v14h-8z', D),
    // championship pavilion
    p('M16 96V54h44v42z', L) + p('M60 96V54h44v42z', M) + p('M8 56 60 18l52 38c-8 8-18 8-26 0-8 8-18 8-26 0-8 8-18 8-26 0-8 8-18 8-26 0z', D) + p('M59 18V2h3v16z', L) + p('M62 3 84 9 62 15z', 'var(--wax)') + p('M50 96V72c0-10 20-10 20 0v24z', W),
    // the lake, a jetty and a small boat
    p('M6 66h108v4H6zM18 78h84v4H18zM34 90h56v4H34z', M) + p('M8 58h44v6H8zM14 64h5v18h-5zM40 64h5v18h-5z', L) + p('M62 60h44c-4 11-11 14-16 14H76c-7 0-11-5-14-14z', D) + p('M82 58V18h3v40z', L) + p('M80 22v32H60zM88 28v26h16z', W),
  ];
  // Percent positions of the pins, for a wide and a tall map.
  const WIDE = [[8, 66], [21, 36], [33, 68], [46, 34], [55, 71], [66, 38], [77, 70], [87, 33], [94, 72]];
  const TALL = [[17, 20], [50, 16], [83, 21], [76, 46], [44, 41], [16, 54], [26, 79], [57, 71], [84, 83]];

  // Opens on the given chapter, or the one being replayed, or the story's own.
  function mapScreen(want) {
    const cur = chapterNow(), sel = typeof want === 'number' ? want : stepNow().ch;
    replaying = false;
    if (save.phase === 'end') return mapWith(cur, sel);
    if (save.phase === 'summary') setPos(save.idx, 'summary');
    mapWith(cur, sel);
  }

  function mapWith(cur, sel) {
    const list = Story.chapters;
    const tail = `<g fill="none" stroke="var(--reed)" stroke-width="2" vector-effect="non-scaling-stroke">`;
    const el = show('app-map', `
      <header class="app-bar">
        <button class="app-iconbtn" data-do="title" aria-label="Title screen">${icon('back')}</button>
        <h1>Chapter Menu</h1>
        <p class="app-purse">${purseHtml()}</p>
        <button class="app-iconbtn app-labelled" data-do="case">${icon('evidence')}<span>Case file</span></button>
        <button class="app-iconbtn app-labelled" data-do="common">${icon('book')}<span>Common room</span></button>
        <button class="app-iconbtn" data-do="settings" aria-label="Settings">${icon('settings')}</button>
      </header>
      <div class="app-land">
        <svg class="app-ground" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
          <path fill="var(--lake)" d="M0 0h1000v250l-60 14-70-22-60 30-90-18-70 34-96-16-64 40 30 48-84 22-40 58-110-10-46 40-120-12-60 34L0 480z"/>
          <path fill="#1f5555" d="M0 0h1000v170l-90 20-110-30-120 36-90-22-130 44-110-18-90 50-130-6-80 60L0 320z"/>
          <path fill="var(--reed)" opacity=".45" d="M0 0h1000v70l-140 26-120-24-160 34-150-20-120 40-150-8L0 170z"/>
          ${tail}<path opacity=".7" d="M620 470h70M760 520h90M560 540h50M860 420h60M680 580h110M420 570h60M900 560h50M730 400h40"/></g>
        </svg>
        <svg class="app-string" aria-hidden="true"><path class="app-string-far"/><path class="app-string-near"/></svg>
        <ol>${list.map((c, i) => {
      const open = i <= cur, fin = chapterDone(i), now = i === cur && !fin;
      return `<li class="${open ? '' : 'far'} ${now ? 'now' : ''}" data-i="${i}"><button data-do="pick" data-i="${i}" ${now || (i === cur && fin) ? 'data-focus' : ''}
            aria-label="${open ? T(c.title) + (fin ? ', finished' : ', in progress') : 'A chapter you have not reached yet'}">
            <svg viewBox="0 0 120 100" aria-hidden="true">${LANDMARKS[i % LANDMARKS.length]}</svg><i class="app-pin"></i>
            <span aria-hidden="true">${open ? T(c.title) : ''}</span></button></li>`;
    }).join('')}</ol>
      </div>
      <section class="app-slip app-paper" aria-live="polite"></section>`, { name: 'map' }, 'Chapter Menu');

    const land = el.querySelector('.app-land'), slip = el.querySelector('.app-slip');
    function place() {
      const w = land.clientWidth, h = land.clientHeight;
      if (!w) return;
      const spots = w / h > 1.25 ? WIDE : TALL;
      land.classList.toggle('tall', spots === TALL);
      const pts = list.map((c, i) => { const s = spots[i % spots.length]; return [s[0] * w / 100, s[1] * h / 100]; });
      el.querySelectorAll('.app-land li').forEach((li, i) => { li.style.left = pts[i][0] + 'px'; li.style.top = pts[i][1] + 'px'; });
      // String sags a little between pins.
      const run = (a, b) => pts.slice(a, b + 1).map((q, k, all) => k
        ? `Q${(q[0] + all[k - 1][0]) / 2} ${(q[1] + all[k - 1][1]) / 2 + 16} ${q[0]} ${q[1]}` : `M${q[0]} ${q[1]}`).join('');
      el.querySelector('.app-string-near').setAttribute('d', run(0, cur));
      el.querySelector('.app-string-far').setAttribute('d', cur < pts.length - 1 ? run(cur, pts.length - 1) : '');
    }
    const ro = new ResizeObserver(place);
    ro.observe(land);
    cleanup = () => ro.disconnect();
    place();

    function pick(i) {
      el.querySelectorAll('.app-land li').forEach((li) => li.classList.toggle('sel', +li.dataset.i === i));
      const c = list[i], fin = chapterDone(i);
      if (i > cur) {
        slip.innerHTML = '<div><h2>Not yet</h2><p>Finish the earlier chapters first.</p></div>';
        return;
      }
      const ids = levelsOf(i), won = ids.filter(levelReached).length;
      const half = replayStep(), midway = !!half && half.ch === i;
      const inside = i === cur && (save.path || steps[save.idx].i > 0 || save.phase === 'step');
      slip.innerHTML = `<div><h2>${T(c.title)}</h2><p>${T(c.place)}${ids.length ? `. ${won} of ${plural(ids.length, 'board')} solved` : ''}.</p></div>
        <div class="app-row">${i === cur && save.phase !== 'end'
    ? `<button class="app-btn" data-do="play">${save.phase === 'summary' ? 'Finish the chapter' : inside ? 'Continue' : 'Begin'}</button>`
    : `${midway ? '<button class="app-btn" data-do="rejoin">Continue replay</button>' : ''}
      <button class="app-btn ${midway ? 'app-quiet' : ''}" data-do="chapter" data-i="${i}">${midway ? 'Start again' : 'Replay chapter'}</button>
      ${ids.length ? `<button class="app-btn app-quiet" data-do="replay" data-i="${i}">Replay its puzzles</button>` : ''}`}</div>`;
    }
    wire(el, {
      title: titleScreen, case: () => caseFile(), common: () => commonRoom(), settings: () => settingsDialog(),
      pick: (b) => pick(+b.dataset.i),
      play: () => {
        if (save.phase === 'summary') return summary(cur);
        const s = steps[save.idx];
        if (save.phase === 'map' && s.i === 0 && !save.path) { setPos(save.idx, 'step'); return chapterCard(s.ch); }
        runStep();
      },
      replay: (b) => commonRoom(+b.dataset.i),
      chapter: (b) => startReplay(+b.dataset.i),
      rejoin: () => { replaying = true; runStep(); },
    });
    pick(sel);
    music('calm');
  }

  /* ---------- summary and ending ---------- */

  function lessonsOf(ids) {
    return ids.map((id) => Levels.byId[id]).filter((l) => l && l.teach).map((l) => l.teach);
  }

  function summary(c, again) {
    const ch = Story.chapters[c], ids = levelsOf(c);
    const recs = ids.map((id) => save.levels[id]).filter(Boolean);
    const earned = recs.reduce((a, r) => a + r.tokens, 0), clean = recs.filter((r) => r.clean).length;
    const found = [...new Set(ch.steps.flatMap((s) => s.scene ? evidenceIn((Story.scenes[s.scene] || {}).lines, []) : []))]
      .filter((e) => save.evidence.includes(e));
    const lessons = lessonsOf(ids);
    const coming = Story.chapters[c + 1];
    const el = show('app-sum', `
      <div class="app-bg">${art('bg', firstBg(c))}</div>
      <section class="app-paper app-sheet">
        <h1>${T(ch.title)}</h1><p class="app-lede">Chapter finished.</p>
        ${ids.length ? `<p class="app-tally"><b>${earned}</b> ${earned === 1 ? 'clue token' : 'clue tokens'} earned here, and <b>${clean}</b> of ${plural(ids.length, 'board')} solved without using the Gift or making a mistake.</p>` : ''}
        ${lessons.length ? `<h2>What you have learned</h2><ul class="app-learned">${lessons.map((t) => `<li>${T(t.title)}</li>`).join('')}</ul>` : ''}
        ${found.length ? `<h2>${again ? 'In the case file' : 'New in the case file'}</h2><div class="app-finds">${found.map((e) =>
      `<figure>${art('evidence', e)}<figcaption>${T(Story.evidence[e].title)}</figcaption></figure>`).join('')}</div>` : ''}
        <div class="app-row"><button class="app-btn" data-do="next" data-focus>${coming ? 'Chapter Menu' : 'Continue'}</button>
        <button class="app-btn app-quiet" data-do="case">Open the case file</button></div>
        ${coming && !again ? '<p class="app-small">You can use the Gift three times in the next chapter.</p>' : ''}
      </section>`, { name: 'summary' }, 'Chapter finished');
    wire(el, {
      next: () => { if (again) return mapScreen(c); save.charges = Math.max(save.charges, GIFT_FULL); setPos(save.idx + 1, 'map'); mapScreen(); },
      case: () => caseFile(),
    });
    music('calm');
    sfx('win');
  }

  function ending() {
    const boards = steps.filter((s) => s.kind === 'level').length;
    const paid = Object.values(save.levels).filter((r) => r.paid).length;
    const el = show('app-end', `
      <div class="app-bg">${art('bg', 'lake')}</div><div class="app-title-shade"></div>
      <div class="app-title-in">
        <h1>The end</h1>
        <p class="app-lede">${T('{name}')} Vale solved ${paid} of ${boards} boards, found ${plural(save.evidence.length, 'piece')} of evidence, and learned to play chess.</p>
        <p>So did you. The Common Room is open: every rival is happy to give you a full game.</p>
        <div class="app-title-btns"><button class="app-btn" data-do="common" data-focus>Go to the Common Room</button>
        <button class="app-btn app-quiet" data-do="case">Case file</button>
        <button class="app-btn app-quiet" data-do="map">Chapter Menu</button>
        <button class="app-btn app-quiet" data-do="title">Title screen</button></div>
        <p class="app-credit">Made for you</p>
      </div>`, { name: 'end' }, 'The end');
    wire(el, { common: () => commonRoom(), case: () => caseFile(), map: mapScreen, title: titleScreen });
    music('triumph');
  }

  /* ---------- case file ---------- */

  function caseFile(tab) {
    const d = dialog('Case file', '', 'app-case');
    const body = d.querySelector('.app-dialog-body');
    const tabs = [['evidence', 'Evidence'], ['notes', 'Notebook'], ['squad', 'Pieces']];
    let now = tab || 'evidence';
    const seen = chapterNow();

    const panels = {
      evidence() {
        const all = Object.keys(Story.evidence), n = save.evidence.length;
        return `<p>${n === 0 ? 'You haven’t found any evidence yet.' : n === all.length ? 'You’ve found all the evidence.' : 'Somebody framed your father. This is what you can prove.'}</p>
          <div class="app-board">${all.map((id) => save.evidence.includes(id)
    ? `<figure><i class="app-pin"></i>${art('evidence', id)}<figcaption><b>${T(Story.evidence[id].title)}</b> ${T(Story.evidence[id].text)}</figcaption></figure>`
    : '<figure class="empty"><i class="app-pin"></i><figcaption>Still missing</figcaption></figure>').join('')}</div>`;
      },
      notes() {
        const chapterAt = (l) => { const n = Story.chapters.findIndex((c) => c.id === l.chapter); return n < 0 ? 0 : n; };
        const open = Story.lore.filter((l) => chapterAt(l) <= seen), later = Story.lore.length - open.length;
        return `<p>You have <b>${plural(save.tokens, 'clue token')}</b>. You can spend them on extra notes about the people in the story.</p>
          <ul class="app-notes">${open.map((l) => save.lore.includes(l.id)
    ? `<li><h3>${T(l.title)}</h3>${l.who ? `<p class="app-small">${esc(whoName(l.who))}</p>` : ''}<p>${T(l.text)}</p></li>`
    : `<li class="shut"><h3>${T(l.title)}</h3><button class="app-btn app-quiet" data-do="buy" data-id="${esc(l.id)}" ${save.tokens < l.cost ? 'aria-disabled="true"' : ''}>${save.tokens < l.cost ? `Needs ${plural(l.cost, 'token')}` : `Read for ${plural(l.cost, 'token')}`}</button></li>`).join('')}</ul>
          ${later ? `<p class="app-small">${plural(later, 'more note')} will appear in later chapters.</p>` : ''}`;
      },
      squad() {
        const mine = SQUAD.filter((s) => levelReached(s[2]));
        const names = new Set();
        const lessons = lessonsOf(steps.filter((s) => s.kind === 'level' && levelReached(s.id)).map((s) => s.id))
          .filter((t) => !names.has(t.title) && names.add(t.title));
        return `${mine.length ? `<ul class="app-squad">${mine.map((s) =>
          `<li><span aria-hidden="true">${art('piece', s[0])}</span><div><h3>${s[1]}</h3><p>${s[3]}</p></div></li>`).join('')}</ul>`
          : '<p>You haven’t learned any pieces yet. The first one is the rook.</p>'}
          ${lessons.length ? `<h3 class="app-h">Lessons so far</h3>${lessons.map((t) =>
      `<details><summary>${T(t.title)}</summary><p>${T(t.text)}</p></details>`).join('')}` : ''}`;
      },
    };

    function draw(focus) {
      body.innerHTML = `<div class="app-tabs" role="tablist">${tabs.map(([id, n]) =>
        `<button role="tab" id="app-tab-${id}" aria-controls="app-tabpanel" aria-selected="${id === now}" tabindex="${id === now ? 0 : -1}" data-do="tab" data-id="${id}">${n}</button>`).join('')}</div>
        <div role="tabpanel" id="app-tabpanel" aria-labelledby="app-tab-${now}">${panels[now]()}</div>`;
      if (focus) body.querySelector(focus).focus();
    }
    wire(d, {
      tab: (b) => { now = b.dataset.id; draw('#app-tab-' + now); },
      buy: (b) => {
        const l = Story.lore.find((x) => x.id === b.dataset.id);
        if (!l || save.lore.includes(l.id) || save.tokens < l.cost) return;
        save.tokens -= l.cost; save.lore.push(l.id); persist();
        sfx('page');
        draw('#app-tab-notes');
        const purse = screenEl.querySelector('.app-purse');
        if (purse) purse.innerHTML = purseHtml();
      },
    });
    d.addEventListener('keydown', (e) => {
      if (e.target.getAttribute('role') !== 'tab' || !/^Arrow(Left|Right)$/.test(e.key)) return;
      const i = tabs.findIndex((t) => t[0] === now);
      now = tabs[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3][0];
      draw('#app-tab-' + now);
    });
    draw();
  }

  /* ---------- settings ---------- */

  function settingsDialog() {
    const s = save.settings;
    const row = (id, label) => `<label class="app-switch"><input type="checkbox" data-set="${id}" ${s[id] ? 'checked' : ''}><span>${label}</span></label>`;
    const d = dialog('Settings', `
      ${row('sound', 'Sound')}${row('music', 'Music')}${row('typed', 'Type out dialogue letter by letter')}
      ${save.started ? `${difficultyField(save.difficulty)}
      <form class="app-rename"><label class="app-field" for="app-rename-in">Your name in the story</label>
        <div class="app-row"><input id="app-rename-in" type="text" maxlength="60" autocomplete="off" spellcheck="false" value="${esc(save.name)}">
        <button class="app-btn app-quiet" type="submit">Change</button></div></form>
      <div class="app-reset"><button class="app-link" data-do="ask">Erase this game</button></div>` : ''}
      <p class="app-small app-note" role="status">${storageOk ? 'The game saves itself after every step, in this browser.' : 'This browser is not keeping saved games. Progress lasts until the tab is closed.'}</p>`, 'app-narrow');
    const noteEl = d.querySelector('.app-note');
    d.addEventListener('change', (e) => {
      const k = e.target.dataset.set;
      if (k) { s[k] = e.target.checked; applySound(); if (k !== 'typed') music(track); }
      if (e.target.name === 'app-diff') { save.difficulty = e.target.value; noteEl.textContent = 'Difficulty changed. It applies from the next board.'; }
      persist();
      sfx('click');
    });
    const form = d.querySelector('form');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = d.querySelector('#app-rename-in');
      save.name = input.value = cleanName(input.value);
      persist();
      noteEl.textContent = `You are now ${save.name}.`;
    });
    wire(d, {
      ask: (b) => {
        b.parentElement.innerHTML = `<p>This erases ${T('{name}')}’s whole story and cannot be undone.</p><div class="app-row">
          <button class="app-btn" data-do="wipe">Erase it</button><button class="app-btn app-quiet" data-do="keep">Keep it</button></div>`;
        d.querySelector('[data-do=keep]').focus();
      },
      keep: () => {
        const r = d.querySelector('.app-reset');
        r.innerHTML = '<button class="app-link" data-do="ask">Erase this game</button>';
        r.firstChild.focus();
      },
      wipe: () => { save = fresh(save); persist(); titleScreen(); toast('The game was erased.'); },
    });
  }

  /* ---------- common room ---------- */

  function commonRoom(focusChapter) {
    const met = FOES.filter(([foe]) => steps.some((s, n) => s.kind === 'level' && finishedStep(n) && (Levels.byId[s.id] || {}).foe === foe));
    const chapters = Story.chapters.map((c, i) => [c, i, levelsOf(i).filter(levelReached)]).filter((x) => x[2].length);
    const el = show('app-common', `
      <div class="app-bg">${art('bg', 'dorm')}</div>
      <header class="app-bar"><button class="app-iconbtn" data-do="map" aria-label="Chapter Menu" data-focus>${icon('back')}</button><h1>Common Room</h1></header>
      <div class="app-common-in">
        <section><h2>A full game</h2>
          ${met.length ? `<p>Play a full game for fun. You can undo as often as you like.</p><div class="app-foes">${met.map(([foe, , text]) =>
    `<button data-do="foe" data-id="${foe}"><span aria-hidden="true">${art('portrait', foe, 'neutral')}</span><b>${esc(whoName(foe))}</b><small>${text}</small></button>`).join('')}</div>`
    : '<p>When you beat someone in the story, you can play them again here.</p>'}
        </section>
        <section class="app-paper app-again"><h2>Boards you know</h2>
          ${chapters.length ? chapters.map(([c, i, ids]) => `<details ${i === (focusChapter == null ? chapters[chapters.length - 1][1] : focusChapter) ? 'open' : ''}>
            <summary>${T(c.title)}</summary><ul>${ids.map((id) => {
    const l = Levels.byId[id], r = save.levels[id] || {};
    return l ? `<li><button data-do="again" data-id="${id}"><span>${T(l.title)}</span><small>${r.paid ? (r.clean ? 'solved with no mistakes' : 'solved') : 'skipped: you can still earn its tokens'}</small></button></li>` : '';
  }).join('')}</ul></details>`).join('') : '<p>Boards you finish in the story can be replayed here.</p>'}
        </section>
      </div>`, { name: 'common' }, 'Common Room');
    const back = () => commonRoom(focusChapter);
    wire(el, {
      map: mapScreen,
      foe: (b) => {
        const [foe, persona] = FOES.find((f) => f[0] === b.dataset.id);
        levelScreen('free_' + foe, {
          practice: true, leave: back, done: back,
          level: {
            id: 'free_' + foe, title: 'A game with ' + whoName(foe), kind: 'match', fen: START_FEN, foe, persona, gift: 'normal',
            goal: { type: 'mate' }, allowDraw: true, brief: 'A full game, just for fun. Get checkmate to win.',
            hints: ['Look at every check and every capture before you choose.', 'Is one of your pieces doing nothing? Give it a better square.'],
            win: 'Checkmate. Shall we play another?',
          },
        });
      },
      again: (b) => {
        const id = b.dataset.id, c = steps.find((s) => s.key === 'level:' + id).ch;
        levelScreen(id, {
          practice: true, leave: () => commonRoom(c),
          done: (r) => { const n = award(id, r); persist(); commonRoom(c); if (n) { sfx('clue'); awardToast(id, n); } },
        });
      },
    });
    music('calm');
    if (focusChapter != null) { const o = el.querySelector('details[open] summary'); if (o) { o.scrollIntoView({ block: 'center' }); o.focus(); } }
  }

  /* ---------- start ---------- */

  function start(hot) {
    root = document.getElementById('app');
    const need = ['Engine', 'Art', 'Sound', 'Levels', 'Story', 'Play'].filter((n) => !globalThis[n]);
    if (need.length) {
      root.innerHTML = `<div class="app-fallback"><h1>The game did not load</h1><p>Part of the game did not load (${esc(need.join(', '))}). Check your connection, then try again. Your saved progress is safe.</p>
        <button class="app-btn" id="app-reload">Try again</button></div>`;
      document.getElementById('app-reload').onclick = () => location.reload();
      return;
    }
    buildSteps();
    load(hot);
    root.innerHTML = '<div class="app-toast" role="status" aria-live="polite"></div>';
    toastEl = root.firstChild;
    applySound();
    // Browsers hold audio back until the first tap or key; ask again then.
    const wake = () => { removeEventListener('pointerup', wake, true); removeEventListener('keyup', wake, true); music(track); };
    addEventListener('pointerup', wake, true);
    addEventListener('keyup', wake, true);
    // After the hosted page updates itself, go back to where the reader was.
    if (hot && hot.view === 'name') return nameScreen(hot.draft);
    if (hot && hot.replaying && replayStep() && ['scene', 'level'].includes(hot.view)) { replaying = true; return runStep(); }
    if (hot && save.started && ['scene', 'level', 'summary', 'map', 'end'].includes(hot.view)) return hot.view === 'map' ? mapScreen() : resume();
    titleScreen();
  }

  const goto = (n, path) => { save.started = true; setPos(n, 'step', path); runStep(); };
  globalThis.App = {
    start,
    debug: {
      goto,
      unlockAll() {
        save.started = true;
        Object.keys(Story.evidence).forEach(collect);
        setPos(steps.length - 1, 'end');
        mapScreen();
      },
      get save() { return save; },
      get steps() { return steps; },
      get view() { return view; },
      award, tidy, cleanName, resume,
    },
  };

  function boot() {
    const hot = globalThis.claude && globalThis.claude.hot;
    let begun = false;
    const go = (d) => { if (!begun) { begun = true; start(d); } };
    try {
      if (hot && hot.snapshot) hot.snapshot(() => ({ save, replaying, view: view.name, draft: view.draft ? view.draft() : null }));
      if (hot && hot.ready) { hot.ready(go); setTimeout(go, 1500); return; }
      go(hot && hot.data);
    } catch (e) { console.error(e); go(null); }
  }
  boot();
})();
