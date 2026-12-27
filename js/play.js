/* The play screen: board, feedback, Gift, corkboard. See CONTRACT.md, "Play". */
(function () {
  'use strict';

  const NAME = { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' };
  const HOW = {
    P: 'It moves one square forward, but captures diagonally.',
    N: 'It moves in an L shape: two squares in a line, then one to the side. It can jump over things.',
    B: 'It moves diagonally, as far as it likes, until something blocks it.',
    R: 'It moves in straight lines, as far as it likes, until something blocks it.',
    Q: 'She moves in any direction, as far as she likes, until something blocks her.',
    K: 'He moves one square in any direction, but never onto an attacked square.'
  };
  const FOES = {
    edmund: 'Uncle Edmund', cordelia: 'Cordelia', felix: 'Felix', marchetti: 'Professor Marchetti',
    crane: 'Mr Crane', baron: 'Baron Otterlie', twins: 'The Rook twins', tobias: 'Tobias', caissa: 'Caïssa', hero: '{name}'
  };
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const LINES = { B: DIAG, R: ORTH, Q: DIAG.concat(ORTH) };
  const LESSON = 'I can only show you what you ask for. You have to decide whether it is a good move.';

  const mk = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const art = (fn, ...a) => { try { return globalThis.Art && Art[fn] ? Art[fn](...a) : ''; } catch (e) { return ''; } };
  const sfx = n => { try { if (globalThis.Sound) Sound.play(n); } catch (e) { /* sound is optional */ } };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1];

  function start(el, level, ctx) {
    ctx = ctx || {};
    const E = globalThis.Engine;
    const kind = level.kind;
    const fog = !!level.fog;
    const foe = kind === 'match' ? level.foe : null;
    const fill = s => String(s == null ? '' : s).split('{name}').join(ctx.name || 'Wren');
    const foeName = fill(FOES[foe] || 'My opponent');
    const quips = (ctx.quips && (ctx.quips[foe] || ctx.quips)) || {};
    const giftMode = level.gift || 'normal';
    const capturable = level.enemiesCapturable !== false && (level.enemiesCapturable || level.goal === 'capture' || level.goal === 'promote');

    const pos0 = E.parse(level.fen);
    const cols = pos0.w, rows = pos0.h;
    const nm = i => E.name(i, pos0);
    const sq = s => E.sq(s, pos0);
    const clues = (level.clues || []).map(sq);
    const exit = level.exit ? sq(level.exit) : null;
    const xy = i => [i % cols, Math.floor(i / cols)];

    const warnings = (() => {
      if (ctx.difficulty === 'master') return false;
      const o = globalThis.Levels && Levels.order;
      const at = o ? o.indexOf(level.id) : -1, taught = o ? o.indexOf('c1_traps') : -1;
      return at < 0 || taught < 0 || at >= taught;
    })();

    /* ---------- state ---------- */
    const fresh = () => ({ pos: pos0, got: new Set(), ply: 0, last: null, took: [], lost: [], moves: 0, path: 0, reveal: new Set() });
    let S = fresh();
    let hist = [], beforeReset = null;
    let mode = 'modal';             // play | foe | snap | choice | modal | over
    let sel = null, drag = null, cursor = 0;
    let arrows = [], danger = new Set(), giftView = null, giftStage = 0;
    let dead = false, snapBack = null, finished = false, falseSpent = false;
    let undos = 0, caught = 0, giftUsed = 0, wrongHere = 0, hintAt = 0, hintsUsed = 0;
    let gifts = +ctx.gift || 0;
    const seen = new Set();         // explore + fog: what she has already found stays found
    const reps = new Map();
    const timers = new Set();
    const ac = new AbortController();
    const on = (n, ev, fn, o) => n.addEventListener(ev, fn, Object.assign({ signal: ac.signal }, o));
    const later = (ms, fn) => {
      const t = setTimeout(() => { timers.delete(t); if (!dead) fn(); }, ms);
      timers.add(t);
    };
    const cancel = () => { timers.forEach(clearTimeout); timers.clear(); };

    /* ---------- DOM ---------- */
    const root = mk('section', 'pl-root');
    root.setAttribute('aria-label', fill(level.title));
    const main = mk('div', 'pl-main');
    const info = mk('div', 'pl-info');
    const head = mk('div', 'pl-head');
    const iconBtn = (icon, label, cls) => {
      const b = mk('button', 'pl-btn ' + (cls || ''));
      b.type = 'button';
      const i = mk('span', 'pl-ico'); i.setAttribute('aria-hidden', 'true'); i.innerHTML = art('icon', icon);
      b.append(i, mk('span', 'pl-lab', label));
      return b;
    };
    const bLeave = iconBtn('back', 'Leave', 'pl-leave');
    head.append(bLeave, mk('h2', 'pl-title', fill(level.title)));
    let bRule = null;
    if (level.teach) { bRule = iconBtn('book', 'The rule', 'pl-rule'); head.append(bRule); }
    const words = mk('div', 'pl-words');
    words.append(head, mk('p', 'pl-brief', fill(level.brief)));
    info.append(words);
    let quipEl = null;
    if (foe) {
      const f = mk('div', 'pl-foe');
      const pic = mk('div', 'pl-pic'); pic.setAttribute('aria-hidden', 'true');
      pic.innerHTML = art('portrait', foe, 'neutral');
      const say = mk('div', 'pl-say');
      quipEl = mk('p', 'pl-quip');
      say.append(mk('b', 'pl-foename', foeName), quipEl);
      f.append(pic, say);
      info.append(f);
    }
    const stage = mk('div', 'pl-stage');
    const board = mk('div', 'pl-board');
    board.setAttribute('role', 'grid');
    board.setAttribute('aria-label', 'Chess board, ' + cols + ' by ' + rows + '. Arrow keys move, Enter picks up and puts down.');
    const cells = [];
    for (let r = rows - 1; r >= 0; r--) {
      const row = mk('div', 'pl-row'); row.setAttribute('role', 'row');
      for (let f = 0; f < cols; f++) {
        const i = r * cols + f, c = mk('div');
        c.setAttribute('role', 'gridcell'); c.tabIndex = -1;
        c.style.gridColumn = f + 1; c.style.gridRow = rows - r;
        const tok = mk('span', 'pl-tok');
        c.append(tok);
        if (f === 0) c.append(mk('span', 'pl-rank', String(r + 1)));
        if (r === 0) c.append(mk('span', 'pl-file', 'abcdefgh'[f]));
        [...c.children].forEach(n => n.setAttribute('aria-hidden', 'true'));
        cells[i] = c; row.append(c);
      }
      board.append(row);
    }
    board.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
    board.style.gridTemplateRows = 'repeat(' + rows + ',1fr)';
    const layer = mk('div', 'pl-pieces'); layer.setAttribute('aria-hidden', 'true');
    const over = mk('div', 'pl-over'); over.setAttribute('aria-hidden', 'true');
    board.append(layer, over);
    stage.append(board);

    const talk = mk('div', 'pl-talk');
    const strip = mk('div', 'pl-strip');
    const status = mk('span', 'pl-status');
    const taken = mk('span', 'pl-taken');
    strip.append(status, taken);
    const msg = mk('p', 'pl-msg'); msg.setAttribute('aria-live', 'polite');
    talk.append(strip, msg);

    const ctrl = mk('div', 'pl-ctrl');
    const bar = mk('div', 'pl-bar');
    const bUndo = iconBtn('undo', 'Undo'), bReset = iconBtn('reset', 'Restart'), bHint = iconBtn('hunch', 'Hint'),
      bGift = iconBtn('gift', 'Gift', 'pl-gift'), bSkip = iconBtn('next', 'Skip');
    // Felix hands over his note of piece values just before the board 'c3_trade'; free games come later still.
    const hasNote = (() => {
      const o = (globalThis.Levels && Levels.order) || [], n = o.indexOf(level.id);
      return n < 0 || n >= o.indexOf('c3_trade');
    })();
    const bNote = hasNote ? iconBtn('note', 'Note') : null;
    if (bNote) { bNote.setAttribute('aria-label', 'Felix’s note: what the pieces are worth'); bar.classList.add('pl-bar-six'); }
    bar.append(...[bUndo, bReset, bHint, bNote, bGift, bSkip].filter(Boolean));
    const choice = mk('div', 'pl-choice'); choice.hidden = true;
    ctrl.append(bar, choice);
    main.append(info, stage, talk, ctrl);
    const veil = mk('div', 'pl-veil'); veil.hidden = true;
    root.append(main, veil);
    el.textContent = '';
    el.append(root);

    /* ---------- layout: the board takes everything the words can spare ---------- */
    function layout() {
      if (dead) return;
      const W = root.clientWidth;
      const top = root.getBoundingClientRect().top + (window.scrollY || 0);
      const H = Math.max(320, Math.floor(window.innerHeight - top));
      const wide = W >= 620 && W / H > 1.08;
      root.classList.toggle('pl-wide', wide);
      root.style.height = H + 'px';
      const cs = getComputedStyle(main), pad = parseFloat(cs.paddingLeft) || 0, gap = parseFloat(cs.rowGap) || 0;
      let bw, bh;
      if (wide) {
        const panel = Math.max(290, Math.min(410, W * 0.33));
        root.style.setProperty('--pl-panel', panel + 'px');
        bw = W - panel - 2 * pad - (parseFloat(cs.columnGap) || 0); bh = H - 2 * pad;
      } else {
        bw = W - 2 * pad;
        bh = H - 2 * pad - info.offsetHeight - ctrl.offsetHeight - 3 * gap - 92;
      }
      const cell = Math.max(30, Math.min(148, Math.floor(Math.min(bw / cols, bh / rows))));
      board.style.width = cell * cols + 'px';
      board.style.height = cell * rows + 'px';
      board.style.setProperty('--cell', cell + 'px');
      root.style.setProperty('--pl-edge', Math.max(pad, root.getBoundingClientRect().right - info.getBoundingClientRect().right) + 'px');
    }
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    on(window, 'resize', layout);

    /* ---------- what may be seen ---------- */
    function sight() {
      const all = () => new Set(pos0.board.keys());
      if (!fog || mode === 'over') return all();
      const v = new Set(E.visible(S.pos, 'w'));
      if (kind === 'explore') { v.forEach(i => seen.add(i)); seen.forEach(i => v.add(i)); }
      S.reveal.forEach(i => v.add(i));
      return v;
    }
    const at = i => S.pos.board[i];
    const mine = i => { const p = at(i); return !!p && p[0] === 'w'; };
    const theirs = i => { const p = at(i); return !!p && p[0] === 'b'; };
    // Truthful name of whatever stands on a square, unless fog still hides it.
    function who(i, b, v) {
      const p = (b || S.pos.board)[i];
      if (p && p[0] === 'b' && !(v || sight()).has(i)) return 'something in the fog';
      return p ? 'the ' + NAME[p[1]] + ' on ' + nm(i) : nm(i);
    }
    const king = (b, c) => b.indexOf(c + 'K');

    /* ---------- moves ---------- */
    function legal(from) {
      if (S.pos.turn !== 'w') return [];
      let m = from == null ? E.legalMoves(S.pos) : E.legalMoves(S.pos, from);
      if (kind === 'explore' && !capturable) m = m.filter(x => !x.captured);
      return m;
    }
    function risky(mv) {
      if (!warnings) return false;
      const after = E.apply(S.pos, mv), v = sight();
      const atk = E.attackers(after, mv.to, 'b').filter(i => v.has(i));
      if (!atk.length) return false;
      if (kind === 'explore') return true;
      const V = E.value, me = V[mv.piece[1]], gain = mv.captured ? V[mv.captured[1] || mv.captured] || 0 : 0;
      if (gain >= me) return false;
      return !E.attackers(after, mv.to, 'w').length || Math.min(...atk.map(i => V[after.board[i][1]] || 99)) < me - gain;
    }

    /* ---------- drawing ---------- */
    let men = [];                   // {sq, code, node}
    const place = (m, i) => { const [f, r] = xy(i); m.sq = i; m.node.style.transform = 'translate(' + f * 100 + '%,' + (rows - 1 - r) * 100 + '%)'; };
    function sync(view, hint) {
      const want = [];
      view.forEach((p, i) => { if (p && p !== '#') want.push([i, p]); });
      const left = men.slice(), next = [];
      const rest = want.filter(([i, p]) => {
        const k = left.findIndex(m => m.sq === i && m.code === p);
        if (k < 0) return true;
        next.push(left.splice(k, 1)[0]); return false;
      });
      rest.forEach(([i, p]) => {
        let k = left.findIndex(m => m.code === p && hint && m.sq === hint.from && i === hint.to);
        if (k < 0 && !(fog && p[0] === 'b')) k = left.findIndex(m => m.code === p);
        let m;
        if (k >= 0) { m = left.splice(k, 1)[0]; place(m, i); m.node.style.zIndex = 3; const n = m.node; setTimeout(() => { n.style.zIndex = ''; }, 230); }
        else {
          m = { code: p, node: mk('div', 'pl-man') };
          m.node.innerHTML = art('piece', p) || '';
          if (!m.node.firstChild) m.node.textContent = p;
          place(m, i); layer.append(m.node);
        }
        next.push(m);
      });
      left.forEach(m => { m.node.classList.add('pl-gone'); const n = m.node; setTimeout(() => n.remove(), 180); });
      men = next;
    }
    function arrow(a, b, type) {
      const p = i => { const [f, r] = xy(i); return [f * 100 + 50, (rows - 1 - r) * 100 + 50]; };
      const [x1, y1] = p(a), [x2, y2] = p(b), L = Math.hypot(x2 - x1, y2 - y1) || 1;
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, sag = type === 'gift' ? 0 : Math.min(26, L * 0.09);
      const ex = x2 - ux * 22, ey = y2 - uy * 22, bx = ex - ux * 24, by = ey - uy * 24;
      const mx = (x1 + bx) / 2 - uy * sag, my = (y1 + by) / 2 + ux * sag;
      const d = 'M' + x1 + ' ' + y1 + 'Q' + mx + ' ' + my + ' ' + bx + ' ' + by;
      const tip = [ex, ey, bx - uy * 15, by + ux * 15, bx + uy * 15, by - ux * 15].map(n => n.toFixed(1)).join(' ');
      return '<g class="pl-a-' + type + '"><path class="pl-under" d="' + d + '"/><path d="' + d + '"/><polygon points="' + tip + '"/>' +
        '<circle cx="' + x1 + '" cy="' + y1 + '" r="9"/></g>';
    }
    let lastView = null;
    function render(hint) {
      if (dead) return;
      const v = sight(), pos = S.pos, b = pos.board;
      const view = b.map((p, i) => p && p !== '#' && p[0] === 'b' && !v.has(i) ? null : p);
      const moves = sel != null && mode === 'play' ? legal(sel) : [];
      const dest = new Map(); moves.forEach(m => dest.set(m.to, m));
      const wk = king(b, 'w'), bk = king(b, 'b');
      const wCheck = wk >= 0 && E.inCheck(pos, 'w'), bCheck = bk >= 0 && v.has(bk) && E.inCheck(pos, 'b');
      const hot = giftView && mode === 'play' ? giftView : null;
      cells.forEach((c, i) => {
        const [f, r] = xy(i), hid = !v.has(i), wall = b[i] === '#', p = view[i];
        const cls = ['pl-sq', (f + r) % 2 ? 'pl-light' : 'pl-dark'];
        const say = [nm(i)];
        if (wall) { cls.push('pl-wall'); say.push('wall'); }
        else if (hid) { cls.push('pl-fog'); say.push('dark'); }
        if (p && p !== '#') say.push((p[0] === 'w' ? 'my ' : 'their ') + NAME[p[1]]);
        const clue = clues.includes(i) && !S.got.has(i);
        if (clue) { cls.push('pl-clue'); say.push('clue'); }
        if (i === exit) {
          const open = clues.every(x => S.got.has(x));
          cls.push('pl-exit'); if (open) cls.push('pl-open');
          say.push(open ? 'the way out, open' : 'the way out, locked until every clue is found');
        }
        if (S.last && (i === S.last.from || i === S.last.to) && (!hid)) cls.push('pl-last');
        if (i === sel) { cls.push('pl-sel'); say.push('selected'); }
        const mv = dest.get(i);
        if (mv) {
          cls.push(mv.captured ? 'pl-cap' : 'pl-dot');
          say.push(mv.captured ? 'can take here' : 'can move here');
          if (risky(mv)) { cls.push('pl-risk'); say.push('danger, attacked'); }
        }
        if (danger.has(i) && v.has(i)) { cls.push('pl-danger'); say.push('attacked'); }
        if ((i === wk && wCheck) || (i === bk && bCheck)) { cls.push('pl-check'); say.push('in check'); }
        if (hot && (i === hot.from || (hot.full && i === hot.to))) { cls.push('pl-hot'); say.push('glowing with the Gift'); }
        const cn = cls.join(' ');
        if (c.className !== cn) c.className = cn;
        c.setAttribute('aria-label', say.join(', '));
        c.setAttribute('aria-selected', i === sel ? 'true' : 'false');
        c.tabIndex = i === cursor ? 0 : -1;
        const tk = clue ? 'clue' : i === exit ? 'door' : '';
        const tok = c.firstChild;
        if (tok.dataset.k !== tk) { tok.dataset.k = tk; tok.innerHTML = tk ? art('icon', tk) : ''; }
      });
      sync(view, hint);
      lastView = view;

      const lines = arrows.map(a => arrow(a[0], a[1], a[2] || 'string'));
      if (wCheck && !arrows.length) E.attackers(pos, wk, 'b').filter(i => v.has(i)).forEach(i => lines.push(arrow(i, wk, 'check')));
      if (hot && hot.full) lines.push(arrow(hot.from, hot.to, 'gift'));
      over.innerHTML = lines.length ? '<svg viewBox="0 0 ' + cols * 100 + ' ' + rows * 100 + '">' + lines.join('') + '</svg>' : '';

      status.textContent = statusText(wCheck);
      const pics = (t, codes) => {
        const s = mk('span', 'pl-haul'); s.append(mk('span', 'pl-haul-l', t));
        codes.slice().sort((a, z) => E.value[z[1]] - E.value[a[1]]).forEach(c => { const n = mk('i'); n.innerHTML = art('piece', c); s.append(n); });
        s.setAttribute('role', 'img');
        s.setAttribute('aria-label', t + ' ' + codes.map(c => NAME[c[1]]).join(', '));
        return s;
      };
      taken.textContent = '';
      if (S.took.length) taken.append(pics('Taken', S.took));
      if (S.lost.length) taken.append(pics('Lost', S.lost));

      bUndo.disabled = !(hist.length || beforeReset) || mode === 'over';
      bReset.disabled = !hist.length || mode === 'over';
      bHint.disabled = bGift.disabled = bSkip.disabled = mode === 'over';
      if (bNote) bNote.disabled = mode === 'over';
      const quiet = giftMode === 'silent' || (giftMode === 'false' && falseSpent);
      bGift.classList.toggle('pl-quiet', quiet);
      bGift.classList.toggle('pl-glow', giftMode === 'forced' || (giftMode === 'false' && !falseSpent));
      const free = giftMode === 'forced' || giftMode === 'false';
      bGift.lastChild.textContent = quiet ? 'Quiet' : free ? 'Gift' : 'Gift ' + gifts;
      bGift.setAttribute('aria-label', quiet ? 'The Gift is quiet' : free ? 'The Gift, free' : 'The Gift, ' + gifts + (gifts === 1 ? ' charge' : ' charges') + ' left');
    }
    function statusText(inChk) {
      if (mode === 'over') return finished ? 'Done' : 'Game over';
      if (kind === 'match') {
        if (inChk) return 'My king is in check';
        const g = level.goal || {};
        const goal = g.type === 'capture' ? 'take the ' + NAME[g.piece] : g.type === 'survive' ? 'last ' + g.moves + ' moves (' + Math.min(S.moves, g.moves) + ' so far)' : g.type === 'promote' ? 'get a pawn across' : 'checkmate';
        return (mode === 'foe' ? 'Their move. ' : 'My move. ') + 'Goal: ' + goal;
      }
      if (kind === 'puzzle') return inChk ? 'My king is in check' : mode === 'foe' ? 'Their reply' : 'My move';
      const p = [];
      if (clues.length) p.push('Clues ' + S.got.size + ' of ' + clues.length);
      if (level.goal === 'capture') p.push('Guards left ' + guards(S.pos));
      p.push(S.moves + (S.moves === 1 ? ' move' : ' moves'));
      return p.join(' · ');
    }
    const guards = pos => pos.board.filter(p => p && p !== '#' && p[0] === 'b').length;
    function tell(text, tone) {
      msg.className = 'pl-msg' + (tone ? ' pl-' + tone : '');
      msg.textContent = fill(text);
      talk.scrollTop = 0;
    }
    function quip(ev) {
      const a = quips[ev];
      if (!quipEl || !a || !a.length) return;
      const s = Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a;
      quipEl.textContent = fill(s);
      const mood = { hurt: 'surprised', check: 'sly', capture: 'happy', win: 'happy', lose: 'sad' }[ev] || 'neutral';
      const pic = root.querySelector('.pl-pic'), svg = art('portrait', foe, mood);
      if (svg) pic.innerHTML = svg;
    }

    /* ---------- explaining ---------- */
    function clearMarks() { sel = null; arrows = []; danger = new Set(); }
    function select(i) {
      clearMarks(); sel = i; cursor = i;
      const t = at(i)[1], m = legal(i), n = new Set(m.map(x => x.to)).size;
      let s = cap1(NAME[t]) + ' on ' + nm(i) + '. ';
      if (n) {
        s += HOW[t];
        if (m.some(x => x.castle)) s += ' It can castle too: two squares towards the rook.';
        if (m.some(risky)) s += kind === 'explore' ? ' I could be captured on the squares marked in red.' : ' The squares marked in red are risky.';
      }
      else if (pseudoAny(i)) s += checkNow() ? 'It can’t help my king right now.' : t === 'K' ? 'Every step it could take is attacked, so it has to stay put.' : 'If it moves, my king is open to attack. It has to stay put.';
      else s += t === 'P' && kind === 'explore' ? 'It has nowhere left to go.' : 'It has nowhere to go yet: the way is blocked.';
      tell(s);
      render();
    }
    const checkNow = () => king(S.pos.board, 'w') >= 0 && E.inCheck(S.pos, 'w');
    function describe(i) {
      clearMarks(); cursor = i;
      const v = sight(), p = at(i);
      if (p === '#') tell('That’s a wall. Only a knight can jump over it.');
      else if (!v.has(i)) tell('Fog. I can only see where my pieces can reach.');
      else if (p) {
        danger = new Set(E.attacks(S.pos, i).filter(x => at(x) !== '#'));
        tell('Their ' + NAME[p[1]] + ' on ' + nm(i) + '. The red squares are the ones it attacks.');
      }
      else if (clues.includes(i) && !S.got.has(i)) tell('A clue on ' + nm(i) + '. I need to land a piece exactly there.');
      else if (i === exit) tell(clues.every(c => S.got.has(c)) ? 'That’s the exit. I can go there now.' : 'That’s the exit. It opens when I have every clue.');
      else tell('An empty square, ' + nm(i) + '. First I pick one of my own pieces.');
      render();
    }
    // Could this piece go there if kings did not matter?
    function shape(from, to) {
      const b = S.pos.board, p = at(from), t = p[1], [f1, r1] = xy(from), [f2, r2] = xy(to), df = f2 - f1, dr = r2 - r1;
      const tgt = b[to];
      if (tgt === '#') return { no: t === 'N' ? 'wall-n' : 'wall' };
      if (tgt && tgt[0] === 'w') return { no: 'own' };
      if (t === 'N') return Math.abs(df * dr) === 2 ? { ok: 1 } : { no: 'way' };
      if (t === 'K') {
        if (dr === 0 && Math.abs(df) === 2 && f1 === 4 && r1 === 0 && cols === 8 && rows === 8) return { no: 'castle' };
        return Math.max(Math.abs(df), Math.abs(dr)) === 1 ? { ok: 1 } : { no: 'way' };
      }
      if (t === 'P') {
        if (df === 0 && (dr === 1 || (dr === 2 && r1 === 1 && rows >= 6))) {
          for (let k = 1; k <= dr; k++) if (b[from + k * cols]) return { no: 'pawnblock', by: from + k * cols };
          return { ok: 1 };
        }
        if (Math.abs(df) === 1 && dr === 1) return tgt || to === S.pos.ep ? { ok: 1 } : { no: 'pawntake' };
        return { no: dr < 0 ? 'pawnback' : 'way' };
      }
      const sx = Math.sign(df), sy = Math.sign(dr);
      if (!LINES[t].some(d => d[0] === sx && d[1] === sy) || (df && dr && Math.abs(df) !== Math.abs(dr))) return { no: 'way' };
      for (let i = from + sx + sy * cols; i !== to; i += sx + sy * cols) if (b[i]) return { no: 'block', by: i };
      return { ok: 1 };
    }
    const pseudoAny = i => cells.some((c, j) => j !== i && shape(i, j).ok);
    function illegal(from, to) {
      const t = at(from)[1], n = NAME[t], s = shape(from, to), v = sight();
      arrows = []; danger = new Set();
      let out;
      if (s.ok && kind === 'explore' && theirs(to) && !capturable) out = 'I can’t capture anything on this board. I have to get past the ' + NAME[at(to)[1]] + ' on ' + nm(to) + '.';
      else if (s.ok) {
        const b = S.pos.board.slice(); b[to] = b[from]; b[from] = null;
        if (t === 'P' && to === S.pos.ep) b[to - cols] = null;
        const k = king(b, 'w'), atk = k < 0 ? [] : E.attackers(Object.assign({}, S.pos, { board: b }), k, 'b');
        const by = atk.find(i => v.has(i));
        const already = checkNow();
        if (atk.length) {
          const a = by != null ? who(by, b, v) : 'something in the fog';
          if (t === 'K') out = 'My king can’t step to ' + nm(to) + ': ' + a + ' attacks that square.';
          else out = already ? 'That doesn’t save my king: ' + a + ' would still be attacking it.' : 'I can’t: that would leave my king in check from ' + a + '.';
          if (by != null) arrows = [[by, t === 'K' ? to : k]];
        } else out = 'I can’t make that move here.';
      }
      else if (s.no === 'own') out = 'My own ' + NAME[at(to)[1]] + ' is on ' + nm(to) + '. Two pieces can’t share a square.';
      else if (s.no === 'wall') out = 'That’s a wall. My ' + n + ' can’t go there.';
      else if (s.no === 'wall-n') out = 'A knight can jump over a wall, but not land on one.';
      else if (s.no === 'block') out = at(s.by) === '#' ? 'There’s a wall in the way at ' + nm(s.by) + '. A ' + n + ' can’t jump.' :
        (mine(s.by) ? 'My own ' + NAME[at(s.by)[1]] + ' on ' + nm(s.by) : cap1(who(s.by, null, v))) + ' is in the way. A ' + n + ' can’t jump.';
      else if (s.no === 'pawnblock') out = at(s.by) === '#' ? 'There’s a wall in front of my pawn.' :
        (mine(s.by) ? 'My own ' + NAME[at(s.by)[1]] : cap1(who(s.by, null, v))) + ' is in front of my pawn, and pawns can’t capture straight ahead.';
      else if (s.no === 'pawntake') out = v.has(to) ? 'A pawn only steps diagonally to take something, and ' + nm(to) + ' is empty.' : 'A pawn only steps diagonally to take something it can see.';
      else if (s.no === 'pawnback') out = 'Pawns can’t move backwards.';
      else if (s.no === 'castle') out = castleWhy(from, to, v);
      else out = { N: 'A knight moves in an L: two steps one way, then one to the side.', B: 'A bishop only moves diagonally.', R: 'A rook only moves in straight lines.', Q: 'A queen goes straight or diagonally, never in an L or a zigzag.', K: 'A king takes just one step at a time.', P: 'A pawn goes one step forward' + (xy(from)[1] === 1 && rows >= 6 ? ', or two from where it starts.' : '.') }[t];
      sfx('wrong');
      tell(out, 'bad');
      render();
    }
    function castleWhy(from, to, v) {
      const right = to > from, rook = right ? from + 3 : from - 4, step = right ? 1 : -1;
      if (checkNow()) return 'I can’t castle while my king is in check.';
      if (at(rook) !== 'wR') return 'To castle, the king needs its rook in the corner.';
      for (let i = from + step; i !== rook; i += step) if (at(i)) return 'To castle, the squares between king and rook must be empty. ' + (mine(i) ? 'My ' + NAME[at(i)[1]] + ' on ' + nm(i) : cap1(who(i, null, v))) + ' is in the way.';
      if (!String(S.pos.castling || '').includes(right ? 'K' : 'Q')) return 'I can’t castle on this side: the king or that rook has already moved.';
      for (const i of [from + step, to]) {
        const a = E.attackers(S.pos, i, 'b');
        if (a.length) return 'I can’t castle: ' + who(a.find(x => v.has(x)) ?? a[0], null, v) + ' attacks ' + nm(i) + ', and the king isn’t allowed to pass through an attacked square.';
      }
      return 'I can’t castle right now.';
    }
    function sayCheck(pre) {
      const pos = S.pos, k = king(pos.board, 'w'), atk = E.attackers(pos, k, 'b');
      atk.forEach(i => S.reveal.add(i));
      const all = E.legalMoves(pos), a = atk[0], ways = [];
      if (all.some(m => m.piece[1] === 'K' && !atk.includes(m.to))) ways.push('move my king');
      if (all.some(m => m.piece[1] !== 'K' && !atk.includes(m.to) && !m.ep)) ways.push('block the line');
      if (all.some(m => atk.includes(m.to) || m.ep)) ways.push('take the ' + NAME[pos.board[a][1]]);
      const names = atk.map(i => 'the ' + NAME[pos.board[i][1]] + ' on ' + nm(i)).join(' and ');
      tell((pre || '') + 'Check! ' + cap1(names) + (atk.length > 1 ? ' are' : ' is') + ' attacking my king. I must ' + list(ways) + '.', 'bad');
    }
    // One truthful sentence for an Engine.blunder result; `pos` is the position after her move.
    function why(b, pos, v) {
      const B = pos.board, r = b.reply, from = r ? r.from : b.by, out = { text: '', a: null };
      const x = from != null && B[from] && B[from][0] === 'b' ? from : null;
      const them = x != null ? who(x, B, v) : 'the other side';
      const tgt = b.target != null && B[b.target] && B[b.target][0] === 'w' ? b.target : null;
      if (b.kind === 'stalemate') { out.text = 'Wait. Their king isn’t in check, but they would have no move at all. That is stalemate: a draw, not a win.'; return out; }
      if (b.kind === 'mate') {
        out.text = 'Wait. If I play that, ' + them + (r && v.has(x) ? ' goes to ' + nm(r.to) + ' and it’s checkmate.' : ' can checkmate me.');
        if (r && v.has(x)) out.a = [r.from, r.to];
        return out;
      }
      if (r && r.promo && v.has(x)) {
        out.text = 'Wait. If I play that, their pawn on ' + nm(x) + ' reaches ' + nm(r.to) + ' and becomes a ' + NAME[r.promo] + '.';
        out.a = [x, r.to];
      } else if (r && B[r.to] && B[r.to][0] === 'w') {
        const t = 'my ' + NAME[B[r.to][1]] + ' on ' + nm(r.to);
        out.text = 'Wait. ' + cap1(them) + ' could take ' + t + (b.kind === 'badtrade' ? '. Even if I take back, I lose more than I get.' : ', and I’d get too little for it.');
        if (v.has(x)) out.a = [x, r.to];
      } else if (tgt != null) {
        const t = 'my ' + NAME[B[tgt][1]] + ' on ' + nm(tgt);
        out.text = 'Wait. If I play that, ' + them + (r && v.has(x) ? ' can go to ' + nm(r.to) + ', and I’d lose ' : ' can get ') + t + '.';
        if (v.has(x)) out.a = [x, r ? r.to : tgt];
      } else {
        const fall = r && v.has(x) ? falls(pos, r) : '';
        out.text = !(r && v.has(x)) ? 'Wait. That move loses more than it gains.' : 'Wait. If I play that, ' + them + ' goes to ' + nm(r.to) + ' ' +
          (E.inCheck(E.apply(pos, r), 'w') ? 'with check' : 'next') + (fall ? ', and after that ' + fall + ' is lost.' : ', and I’d lose more than I gain.');
        if (r && v.has(x)) out.a = [r.from, r.to];
      }
      return out;
    }

    // After a foe reply that is not itself a capture: which of her pieces cannot be saved?
    function falls(pos, r) {
      const p = E.apply(pos, r), b = E.best(p, { depth: 3, ms: 150 }), pv = (b && b.pv) || [], c = pv[1];
      const p0 = c && c.captured && !c.ep && pos.board[c.to];
      return p0 && p0[0] === 'w' && p0 !== 'wP' && c.to !== pv[0].to ? 'my ' + NAME[p0[1]] + ' on ' + nm(c.to) : '';
    }
    // What a puzzle is really asking for, read from its own solution.
    const aim = (() => {
      if (kind !== 'puzzle' || !level.line) return '';
      let p = pos0;
      for (const m of level.line) { const x = E.find(p, m); if (!x) return ''; p = E.apply(p, x); }
      const st = E.status(p), n = Math.ceil(level.line.length / 2), left = E.material(p, 'w') - E.material(p, 'b');
      if (st.reason === 'checkmate') return n === 1 ? ', but I’m looking for checkmate in one move.' : ', but I’m looking for checkmate in ' + ['', '', 'two', 'three', 'four', 'five'][n] + ' moves.';
      if (left - (E.material(pos0, 'w') - E.material(pos0, 'b')) >= 1) return ', but it doesn’t win anything. There’s a move here that does.';
      return ', but there’s a better move.';
    })();
    // Level data may leave the queen off a promotion ('e7e8'); compare in the engine's own spelling.
    const same = (str, pos, mv) => { if (!str) return false; const m = E.find(pos, str); return !!m && E.str(m, pos) === E.str(mv, pos); };

    /* ---------- making moves ---------- */
    function attempt(from, to, dropped) {
      const m = legal(from).filter(x => x.to === to);
      if (!m.length) return illegal(from, to);
      if (m.length > 1 && m[0].promo) return pickPromo(m, from);
      play(m[0], dropped);
    }
    function pickPromo(ms, from) {
      const p = panel('pl-promo', 'My pawn reached the far side! What should it turn into?');
      const row = mk('div', 'pl-promos');
      const note = { Q: 'strongest', R: 'straight lines', B: 'diagonals', N: 'jumps' };
      ['Q', 'R', 'B', 'N'].forEach(k => {
        const m = ms.find(x => x.promo === k); if (!m) return;
        const b = mk('button', 'pl-btn pl-pick'); b.type = 'button';
        const i = mk('span', 'pl-pickart'); i.innerHTML = art('piece', 'w' + k); i.setAttribute('aria-hidden', 'true');
        b.append(i, mk('b', '', cap1(NAME[k])), mk('span', 'pl-note', note[k]));
        on(b, 'click', () => { closePanel(); mode = 'play'; play(m); });
        row.append(b);
      });
      p.append(row);
      const no = () => { closePanel(); mode = 'play'; sel = from; render(); focusCell(); };
      p.append(button('Not yet', '', no));
      openPanel(p, no);
    }
    const record = (mv, pos) => Object.assign({}, S, {
      pos, last: { from: mv.from, to: mv.to }, moves: S.moves + 1, reveal: new Set(),
      took: mv.captured ? S.took.concat('b' + mv.captured.slice(-1)) : S.took, got: new Set(S.got)
    });
    function play(mv, dropped) {
      if (dropped) { const m = men.find(x => x.sq === mv.from); if (m) { m.node.classList.add('pl-now'); setTimeout(() => m.node.classList.remove('pl-now'), 40); } }
      clearMarks(); giftView = null; giftStage = 0; cursor = mv.to;
      sfx(mv.captured ? 'capture' : 'move');
      ({ explore, puzzle, match })[kind](mv);
    }
    function commit(next) { hist.push(S); beforeReset = null; S = next; wrongHere = 0; }
    // Show a failed try for a moment, then put everything back.
    function snap(next, mv, text, line, reveal) {
      const prev = S;
      caught++; wrongHere++;
      S = next; mode = 'snap';
      (reveal || []).forEach(i => { S.reveal.add(i); if (kind === 'explore') seen.add(i); });
      if (line) arrows = [line];
      sfx('wrong');
      tell(text + (wrongHere === 3 && level.hints && level.hints.length ? ' (The Hint button is free.)' : ''), 'bad');
      snapBack = () => {
        snapBack = null; cancel(); S = prev; arrows = []; mode = 'play'; cursor = mv.from;
        if (giftMode === 'forced') vision();
        render({ from: mv.to, to: mv.from });
      };
      render(mv);
      later(Math.min(4200, 1500 + text.length * 22), snapBack);
    }

    function explore(mv) {
      const next = record(mv, E.pass(E.apply(S.pos, mv)));
      const atk = E.attackers(next.pos, mv.to, 'b');
      const p = NAME[next.pos.board[mv.to][1]];
      if (atk.length) {
        const known = sight();
        atk.sort((a, z) => E.value[next.pos.board[a][1]] - E.value[next.pos.board[z][1]]);
        const a = atk.find(i => known.has(i)) ?? atk[0], n = NAME[next.pos.board[a][1]];
        return snap(next, mv, known.has(a) ? 'Wait. If my ' + p + ' lands on ' + nm(mv.to) + ', the ' + n + ' on ' + nm(a) + ' catches it.' :
          'Oh! There was a ' + n + ' on ' + nm(a) + ', hiding in the dark. It catches my ' + p + ' on ' + nm(mv.to) + '.', [a, mv.to], [a]);
      }
      const onPath = S.path >= 0 && level.solution && same(level.solution[S.path], S.pos, mv);
      next.path = onPath ? S.path + 1 : -1;
      const found = clues.includes(mv.to) && !next.got.has(mv.to);
      if (found) next.got.add(mv.to);
      commit(next); mode = 'play';
      if (won(next, mv)) { render(mv); if (found) sfx('clue'); return win(); }
      const left = clues.length - next.got.size;
      if (found) { sfx('clue'); tell(left ? 'I found a clue. ' + (left === 1 ? 'One clue' : left + ' clues') + ' to go.' : exit != null ? 'That’s every clue. Now I need to go to the exit, on ' + nm(exit) + '.' : 'That’s every clue.', 'good'); }
      else if (mv.captured) { const g = guards(next.pos); tell('I took the ' + NAME[mv.captured.slice(-1)] + ' on ' + nm(mv.to) + '.' + (level.goal === 'capture' ? g === 1 ? ' One guard left.' : ' ' + g + ' guards left.' : ''), 'good'); }
      else if (mv.to === exit && left) tell('This is the exit, but it’s still locked. ' + (left === 1 ? 'One clue is' : left + ' clues are') + ' left to find.');
      else if (!legal().length) tell('I can’t move anywhere from here. I can use Undo to go back.', 'bad');
      else tell(cap1(p) + ' to ' + nm(mv.to) + '.');
      render(mv);
    }
    function won(s, mv) {
      if (level.goal === 'promote') return !!mv.promo;
      if (level.goal === 'capture') return !guards(s.pos) && clues.every(c => s.got.has(c)) && (exit == null || (s.pos.board[exit] || '')[0] === 'w');
      return clues.every(c => s.got.has(c)) && (exit == null ? clues.length > 0 : (s.pos.board[exit] || '')[0] === 'w');
    }

    function puzzle(mv) {
      const line = level.line || [], ply = S.ply, str = E.str(mv, S.pos);
      const next = record(mv, E.apply(S.pos, mv)), st = E.status(next.pos);
      const alt = level.alts && (level.alts[ply] || []).some(a => same(a, S.pos, mv)), mate = st.over && st.reason === 'checkmate';
      next.ply = ply + 1;
      if (!same(line[ply], S.pos, mv) && !alt && !mate) return wrong(mv, str, next, st);
      commit(next);
      if (mate || alt || next.ply >= line.length) { render(mv); return win(mate); }
      mode = 'foe';
      const praise = S.took.length > hist[hist.length - 1].took.length ? 'I took the ' + NAME[mv.captured.slice(-1)] + '. ' : '';
      tell(praise + (E.inCheck(next.pos, 'b') ? 'Check! Now they have to answer.' : 'Good move. Now it’s their turn.'), 'good');
      render(mv);
      scripted(mv.to);
    }
    function scripted(to) {
      const line = level.line;
      later(650, () => {
        const r = E.find(S.pos, line[S.ply]);
        if (!r) return win();       // the script ends early: the hard part is already done
        const n = E.apply(S.pos, r);
        S = Object.assign({}, S, { pos: n, ply: S.ply + 1, last: { from: r.from, to: r.to }, lost: r.captured ? S.lost.concat('w' + r.captured.slice(-1)) : S.lost });
        sfx(r.captured ? 'capture' : 'move');
        mode = 'play'; cursor = to;
        const text = 'Their ' + NAME[r.piece[1]] + (r.captured ? ' took my ' + NAME[r.captured.slice(-1)] + ' on ' : ' went to ') + nm(r.to) + '. ';
        if (S.ply >= line.length) { render(r); return win(); }
        if (checkNow()) sayCheck(text); else tell(text + 'My move again.');
        if (giftMode === 'forced') vision();
        render(r);
      });
    }
    function wrong(mv, str, next, st) {
      const v = sight(), pos = next.pos;
      if (giftMode === 'false' && same(level.falseMove, S.pos, mv)) {
        falseSpent = true;
        const b = E.blunder(S.pos, mv), w = b && why(b, pos, v), t = fill((level.wrong || {})[str] || (w && w.text) || 'The light was wrong this time.');
        return snap(next, mv, t + ' Caïssa: “' + LESSON + '”', w && w.a);
      }
      const own = (level.wrong || {})[str];
      if (st.over && st.reason === 'stalemate') return snap(next, mv, own ? fill(own) : why({ kind: 'stalemate' }, pos, v).text);
      const b = E.blunder(S.pos, mv), w = b && why(b, pos, v);
      if (own) return snap(next, mv, fill(own), w && w.a && own.includes(nm(w.a[0])) ? w.a : null);
      if (w) return snap(next, mv, w.text, w.a);
      if (st.check) {               // a check that isn't mate: show how the king gets away
        const all = E.legalMoves(pos), kmv = all.find(m => m.piece[1] === 'K'), tk = all.find(m => m.to === mv.to), x = tk || kmv || all[0];
        const n = NAME[x.piece[1]];
        return snap(next, mv, tk ? 'It’s check, but the ' + n + ' on ' + nm(x.from) + ' can simply take my ' + NAME[pos.board[mv.to][1]] + '.' :
          kmv ? 'It’s check, but the king can get away to ' + nm(x.to) + '.' : 'It’s check, but the ' + n + ' on ' + nm(x.from) + ' can block on ' + nm(x.to) + '.', [x.from, x.to]);
      }
      const won = mv.captured ? ', but there’s a better move.' : S.ply && !aim.includes('mate') ? ', but there’s a better move.' : S.ply ? ', but it isn’t checkmate.' : aim;
      snap(next, mv, cap1(NAME[mv.piece[1]]) + ' to ' + nm(mv.to) + ' is safe enough' + (won || ', but there’s a better move.'));
    }

    /* ---------- matches ---------- */
    function match(mv) {
      const before = S.pos, next = record(mv, E.apply(S.pos, mv));
      commit(next); mode = 'foe';
      const g = level.goal || { type: 'mate' }, st = E.status(next.pos), t = mv.captured && mv.captured.slice(-1);
      if ((st.over && st.result === 'w') || (g.type === 'capture' && t === g.piece) || (g.type === 'promote' && mv.promo)) {
        render(mv); quip('lose'); return win(st.over);
      }
      let motif = [];
      try { motif = E.motifs(before, mv) || []; } catch (e) { /* praise is optional */ }
      const praise = fog ? '' : motif.includes('fork') ? 'A fork: my ' + NAME[next.pos.board[mv.to][1]] + ' attacks two things at once. ' : motif.includes('skewer') ? 'A skewer: when the front piece moves, I can capture the one behind it. ' : motif.includes('pin') ? 'A pin: that piece can’t safely move, because of the one behind it. ' : motif.includes('discovered') ? 'A discovered attack: I moved one piece, and the one behind it is attacking. ' : '';
      if (st.over) tell('');
      else tell(praise + (t ? 'I took the ' + NAME[t] + ' on ' + nm(mv.to) + '. ' : '') + (st.check ? 'Check! ' : '') || cap1(NAME[mv.piece[1]]) + ' to ' + nm(mv.to) + '.', praise || t || st.check ? 'good' : '');
      if (t) quip('hurt');
      render(mv);
      later(230, () => {            // let the piece land before thinking about it
        const b = E.blunder(before, mv);
        if (b) return corkboard(b, mv);
        if (st.over) return end(st);
        foeSoon(300);
      });
    }
    function corkboard(b, mv) {
      const w = why(b, S.pos, sight());
      caught++;
      mode = 'choice';
      if (w.a) arrows = [w.a];
      else if (b.target != null && mine(b.target)) danger = new Set([b.target]);
      sfx('wrong');
      tell(w.text, 'bad');
      const back = () => {
        choose(null); clearMarks(); S = hist.pop(); mode = 'play'; cursor = mv.from;
        tell('I’ll take that back and look again.'); render({ from: mv.to, to: mv.from }); focusCell();
      };
      choose([['Take it back', 'pl-prime', back], ['Play it anyway', '', () => {
        choose(null); clearMarks(); mode = 'foe'; render(); focusCell();
        const st = E.status(S.pos);
        if (st.over) return end(st);
        tell('All right. Let’s see what happens.');
        foeSoon(350);
      }]], back);
      render();
    }
    function foeSoon(ms) { mode = 'foe'; render(); later(ms, foeMove); }
    function foeMove() {
      let r = null;
      try { r = E.choose(S.pos, level.persona || 'solid', { level: ctx.difficulty || 'story', rng: Math.random, ply: Math.max(0, S.moves * 2 - 1) }); } catch (e) { console.error(e); }
      r = r || E.legalMoves(S.pos)[0];
      if (!r) return end(E.status(S.pos));
      const wasSeen = lastView && !!lastView[r.from], t = r.captured && r.captured.slice(-1);
      S = Object.assign({}, S, { pos: E.apply(S.pos, r), last: { from: r.from, to: r.to }, reveal: new Set(), lost: t ? S.lost.concat('w' + t) : S.lost });
      if (t) S.reveal.add(r.to);    // whatever catches one of hers is seen doing it
      sfx(t ? 'capture' : 'move');
      const n = NAME[r.piece[1]], st = E.status(S.pos);
      mode = 'play';
      const vis = sight().has(r.to);
      let text = t ? 'Their ' + n + ' took my ' + NAME[t] + ' on ' + nm(r.to) + '. ' :
        r.castle ? (vis ? 'They castled: king and rook moved together. ' : 'Something moved in the dark. ') :
        vis ? 'Their ' + n + ' went to ' + nm(r.to) + '. ' : wasSeen ? 'Their ' + n + ' left ' + nm(r.from) + ' and went into the dark. ' : 'Something moved in the dark. ';
      if (r.promo && vis) text += 'It became a ' + NAME[r.promo] + '. ';
      if (st.over) { render(r); return end(st); }
      const g = level.goal || {};
      if (g.type === 'survive' && S.moves >= g.moves) { render(r); return win(); }
      if (checkNow()) { sfx('check'); sayCheck(text); quip('check'); }
      else {
        if (t) quip('capture');
        const key = E.fen(S.pos).split(' ').slice(0, 4).join(' ');
        reps.set(key, (reps.get(key) || 0) + 1);
        tell(text + (threat() || (reps.get(key) === 3 ? 'We’ve been in this exact position three times. I should try something different.' : 'My move.')));
      }
      render(r);
    }
    // On the gentlest setting, point out what is now hanging.
    function threat() {
      if (ctx.difficulty && ctx.difficulty !== 'story') return '';
      const v = sight(), p = E.pass(S.pos);
      let best = null, top = 1.5;
      E.legalMoves(p).forEach(m => {
        if (!m.captured || m.ep || !v.has(m.from)) return;
        const n = E.see(p, m);
        if (n > top) { top = n; best = m; }
      });
      return best ? 'Careful: ' + who(best.from, null, v) + ' could take my ' + NAME[best.captured.slice(-1)] + ' on ' + nm(best.to) + '.' : '';
    }
    function end(st) {
      if (st.result === 'w') return win(true);
      if (st.result === 'draw' && level.allowDraw) return win();
      cancel(); clearMarks(); mode = 'over'; giftView = null;
      const drew = st.result !== 'b';
      let line = '';
      if (!drew) {
        caught++;
        const k = king(S.pos.board, 'w'), a = E.attackers(S.pos, k, 'b');
        arrows = a.map(i => [i, k]);
        line = 'Checkmate. ' + cap1(a.map(i => 'the ' + NAME[S.pos.board[i][1]] + ' on ' + nm(i)).join(' and ')) + (a.length > 1 ? ' attack' : ' attacks') + ' my king, and it has nowhere safe to go.';
        quip('win'); sfx('lose');
      } else {
        line = { stalemate: 'Stalemate: ' + (S.pos.turn === 'b' ? 'they have' : 'I have') + ' no legal move, but the king isn’t in check. That makes it a draw.', material: 'A draw: neither side has enough pieces left to checkmate.', fifty: 'A draw: fifty moves each without a capture or a pawn move.' }[st.reason] || 'It’s a draw.';
      }
      tell(line, 'bad'); render();
      later(900, () => {
        const p = panel('pl-sheet', drew ? 'So close' : 'Not this time');
        p.append(mk('p', '', line), mk('p', 'pl-small', 'Everyone loses sometimes. You can go back a few moves and try again.'));
        const row = mk('div', 'pl-actions');
        row.append(button('Rewind 3 moves', 'pl-prime', () => {
          closePanel(); undos++;
          for (let i = 0; i < 3 && hist.length; i++) S = hist.pop();
          arrive('I’m three moves back. What could I do differently?');
        }), button('Start again', '', () => { closePanel(); reset(); }), button('Leave', '', leave));
        p.append(row);
        openPanel(p);
      });
    }
    function win(mate) {
      cancel(); clearMarks(); mode = 'over'; finished = true; giftView = null;
      if (mate) {
        const k = king(S.pos.board, 'b'), a = k < 0 ? [] : E.attackers(S.pos, k, 'w');
        arrows = a.map(i => [i, k, 'good']);
        tell('Checkmate! ' + (a.length ? 'My ' + NAME[S.pos.board[a[0]][1]] + ' attacks the king' : 'The king is attacked') + ', and there is no way out.', 'good');
      } else tell('I did it!', 'good');
      sfx('win'); render();
      later(mate ? 1100 : 650, () => {
        const p = panel('pl-sheet pl-won', mate ? 'Checkmate' : 'Solved');
        p.append(mk('p', '', fill(level.win || 'Well played.')));
        const n = S.moves;
        if (kind !== 'puzzle') p.append(mk('p', 'pl-small', n + (n === 1 ? ' move' : ' moves') + (level.par ? n <= level.par ? '. That’s the fewest possible.' : '. It can be done in ' + level.par + '.' : '.')));
        const row = mk('div', 'pl-actions');
        row.append(button('Continue', 'pl-prime', () => done(false)));
        p.append(row);
        openPanel(p);
      });
    }
    let told = false;
    function done(skipped) {
      if (told || dead) return;
      told = true;
      cancel();
      if (ctx.onComplete) ctx.onComplete({ moves: S.moves, undos, hints: hintsUsed, lost: caught, clean: !skipped && !giftUsed && !caught, skipped: !!skipped });
    }
    function leave() { if (dead) return; cancel(); if (ctx.onExit) ctx.onExit(); }

    /* ---------- the Gift ---------- */
    function answer() {
      try {
        if (kind === 'puzzle') return E.find(S.pos, (level.line || [])[S.ply]);
        if (kind === 'match') { const r = E.best(S.pos, { depth: 5, ms: 450 }); return r && r.move; }
        if (S.path >= 0 && level.solution && level.solution[S.path]) return E.find(S.pos, level.solution[S.path]);
        return search();
      } catch (e) { console.error(e); return null; }
    }
    // Shortest way home from wherever she has wandered in an explore level.
    function search() {
      const key = s => s.pos.board.map(p => p || '.').join('') + [...s.got].sort().join();
      const q = [{ s: S, first: null }], been = new Set([key(S)]), stop = performance.now() + 350;
      for (let h = 0; h < q.length && performance.now() < stop; h++) {
        for (const m of E.legalMoves(q[h].s.pos)) {
          if (m.captured && !capturable) continue;
          const pos = E.pass(E.apply(q[h].s.pos, m));
          if (E.attackers(pos, m.to, 'b').length) continue;
          const s = { pos, got: q[h].s.got }, first = q[h].first || m;
          if (clues.includes(m.to) && !s.got.has(m.to)) s.got = new Set(s.got).add(m.to);
          if (won(s, m)) return first;
          const k = key(s);
          if (!been.has(k)) { been.add(k); q.push({ s, first }); }
        }
      }
      return null;
    }
    const pieceOf = m => NAME[m.piece[1]];
    function vision() {             // forced: shown freely, unasked
      const m = answer();
      if (m) giftView = { from: m.from, to: m.to, full: true };
      return m;
    }
    function gift() {
      if (mode !== 'play') return;
      if (giftMode === 'silent' || (giftMode === 'false' && falseSpent)) return tell('The Gift is quiet. I’ll have to work this one out myself.');
      if (giftMode === 'forced') { const m = vision(); if (m) tell('The Gift is showing me a move: ' + pieceOf(m) + ' to ' + nm(m.to) + '.', 'glow'); return render(); }
      if (giftMode === 'false') {
        const m = S.ply === 0 && level.falseMove ? E.find(S.pos, level.falseMove) : null;
        if (!m) return tell('The Gift is quiet. I’ll have to work this one out myself.');
        clearMarks(); giftView = { from: m.from, to: m.to, full: true }; sfx('gift');
        tell('The Gift is glowing very brightly: ' + pieceOf(m) + ' to ' + nm(m.to) + '.', 'glow');
        return render();
      }
      if (giftStage) return tell('The Gift has already shown me the move.', 'glow');
      if (gifts < 1) return giftShop();
      const m = giftView && giftView.move || answer();
      if (!m) return tell('The Gift can’t find a move from here. Try Undo or Restart. (This didn’t use up the Gift.)');
      if (ctx.spendGift && !ctx.spendGift(1)) return tell('I can’t use the Gift again until the next chapter.');
      gifts = typeof ctx.gift === 'number' && ctx.gift < gifts ? ctx.gift : gifts - 1;
      shine(m);
    }
    function shine(m) {
      clearMarks(); giftUsed++; giftStage = 1;
      giftView = { from: m.from, to: m.to, full: true, move: m };
      sfx('gift');
      tell('The Gift is showing me the move: ' + pieceOf(m) + ' to ' + nm(m.to) + '.', 'glow');
      render();
    }
    function giftShop() {
      if (!ctx.buyHunch || !((+ctx.tokens || 0) >= 2)) return tell('I can’t use the Gift again until the next chapter. But hints and Undo are always free.');
      mode = 'choice';
      const no = () => { choose(null); mode = 'play'; tell('I’ll work it out.'); render(); focusCell(); };
      tell('I’ve used up the Gift for this chapter. I can spend 2 clue tokens to use it once more.');
      choose([['Spend 2 tokens', 'pl-prime', () => {
        choose(null); mode = 'play'; focusCell();
        const m = giftView && giftView.move || answer();
        if (!m) { tell('The Gift can’t find a move from here. Try Undo or Restart. (No tokens spent.)'); return render(); }
        const had = ctx.gift;
        if (!ctx.buyHunch()) { tell('Not enough tokens for that.'); return render(); }
        if (ctx.gift > had) { if (ctx.spendGift) ctx.spendGift(1); gifts = +ctx.gift || 0; }
        shine(m);
      }], ['No, thanks', '', no]], no);
      render();
    }
    function hint() {
      if (mode !== 'play') return;
      const h = level.hints || [];
      if (!h.length) return tell('Are any of my pieces being attacked? Are any of theirs unprotected?');
      hintsUsed = Math.max(hintsUsed, Math.min(hintAt, h.length - 1) + 1);
      tell(h[Math.min(hintAt, h.length - 1)] + (hintAt === 0 && h.length > 1 ? ' (Press again for a stronger hint.)' : ''));
      hintAt++;
    }

    /* ---------- buttons ---------- */
    function arrive(text) {         // land on a position where it is her turn
      cancel(); clearMarks(); choose(null); giftView = null; giftStage = 0; snapBack = null; mode = 'play';
      if (S.pos.turn === 'b' && kind === 'match') { tell(text); return foeSoon(500); }
      tell(text);
      if (checkNow()) sayCheck();
      if (giftMode === 'forced') vision();
      render();
    }
    function undo() {
      if (mode === 'snap') return snapBack();
      if (mode !== 'play' && mode !== 'foe') return;
      if (hist.length) S = hist.pop();
      else if (beforeReset) { S = beforeReset.S; hist = beforeReset.hist; beforeReset = null; undos++; return arrive('That’s the position I had before.'); }
      else return;
      undos++;
      arrive('One move back. My turn again.');
    }
    function reset() {
      if (hist.length) beforeReset = { S: S.pos.turn === 'w' ? S : hist[hist.length - 1], hist: S.pos.turn === 'w' ? hist : hist.slice(0, -1) };
      hist = []; S = fresh(); wrongHere = 0; finished = false; reps.clear();
      cursor = firstOwn();
      arrive('Back to the start. (Undo will bring back the position I had.)');
    }
    function choose(opts, esc) {
      choice.textContent = ''; choice.hidden = !opts; bar.hidden = !!opts; choice.esc = esc || null;
      if (!opts) return;
      opts.forEach(o => choice.append(button(o[0], o[1], o[2])));
      choice.firstChild.focus({ preventScroll: true });
    }
    function confirmBar(text, yes, no, fn) {
      if (mode === 'snap') snapBack();
      if (mode !== 'play' && mode !== 'foe') return;
      const wasFoe = mode === 'foe'; cancel(); mode = 'choice'; clearMarks();
      const stay = () => {
        choose(null); mode = 'play'; tell('OK, I’ll keep playing.'); render(); focusCell();
        // A reply was due: give it the rest of its pause.
        if (wasFoe) { if (kind === 'match') foeSoon(400); else { mode = 'foe'; render(); scripted(S.last.to); } }
      };
      tell(text);
      choose([[yes, 'pl-prime', fn], [no, '', stay]], stay);
      render();
    }
    function button(label, cls, fn) {
      const b = mk('button', 'pl-btn pl-text ' + (cls || ''), label);
      b.type = 'button'; on(b, 'click', fn);
      return b;
    }
    on(bUndo, 'click', undo);
    on(bReset, 'click', () => { if (mode === 'snap') snapBack(); if (mode === 'play' || mode === 'foe') reset(); });
    on(bHint, 'click', () => { if (mode === 'snap') snapBack(); hint(); });
    on(bGift, 'click', () => { if (mode === 'snap') snapBack(); gift(); });
    on(bSkip, 'click', () => confirmBar('Skip this one? The story goes on, and I can come back to it later.', 'Skip it', 'Keep trying', () => done(true)));
    on(bLeave, 'click', () => { if (mode !== 'over' && S.moves > 2) confirmBar('Leave now? This board starts fresh next time.', 'Leave', 'Stay', leave); else leave(); });

    /* ---------- panels ---------- */
    let panelEsc = null;
    function panel(cls, title) {
      const p = mk('div', 'pl-panel ' + cls);
      p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', title);
      p.append(mk('h3', '', title));
      return p;
    }
    function openPanel(p, esc) {
      mode = mode === 'over' ? 'over' : 'modal';
      panelEsc = esc || null;
      veil.textContent = ''; veil.append(p);
      veil.className = 'pl-veil' + (p.classList.contains('pl-sheet') ? ' pl-low' : '');
      veil.hidden = false; main.inert = true;
      const b = p.querySelector('.pl-prime') || p.querySelector('button');
      if (b) b.focus({ preventScroll: true });
    }
    function closePanel() { veil.hidden = true; veil.textContent = ''; main.inert = false; panelEsc = null; }
    function teach(then) {
      const t = level.teach, p = panel('pl-teach', fill(t.title));
      const pc = t.piece && art('piece', t.piece.length > 1 ? t.piece : 'w' + t.piece);
      if (pc) { const i = mk('div', 'pl-teachart'); i.innerHTML = pc; i.setAttribute('aria-hidden', 'true'); p.prepend(i); }
      p.append(mk('p', '', fill(t.text)));
      const go = () => { closePanel(); then(); focusCell(); };
      p.append(button('Got it', 'pl-prime', go));
      openPanel(p, go);
    }
    if (bNote) on(bNote, 'click', () => {
      if (mode === 'snap') snapBack();
      if (mode !== 'play' && mode !== 'foe') return;
      const wasFoe = mode === 'foe';
      if (wasFoe) cancel();
      const p = panel('pl-felix', 'Felix’s note'), ul = mk('ul', 'pl-worth');
      ['P', 'N', 'B', 'R', 'Q'].forEach(t => {
        const li = mk('li'), pic = mk('span', 'pl-worthart');
        pic.innerHTML = art('piece', 'w' + t); pic.setAttribute('aria-hidden', 'true');
        li.append(pic, mk('span', '', cap1(NAME[t])), mk('b', '', String(E.value[t])));
        ul.append(li);
      });
      p.append(ul, mk('p', '', 'The king doesn’t have a number. If he’s trapped, you lose the game.'));
      const go = () => {
        closePanel(); mode = 'play'; render(); bNote.focus({ preventScroll: true });
        // A reply was due: give it the rest of its pause.
        if (wasFoe) { if (kind === 'match') foeSoon(400); else { mode = 'foe'; render(); scripted(S.last.to); } }
      };
      p.append(button('Put it away', 'pl-prime', go));
      openPanel(p, go);
    });
    if (bRule) on(bRule, 'click', () => {
      if (mode === 'snap') snapBack();
      if (mode !== 'play') return;
      teach(() => { mode = 'play'; render(); });
    });

    /* ---------- pointer and keys ---------- */
    const firstOwn = () => Math.max(0, S.pos.board.findIndex(p => p && p[0] === 'w'));
    const focusCell = () => cells[cursor] && cells[cursor].focus({ preventScroll: true });
    function hit(e) {
      const r = board.getBoundingClientRect(), f = Math.floor((e.clientX - r.left) / r.width * cols), k = Math.floor((e.clientY - r.top) / r.height * rows);
      return f < 0 || k < 0 || f >= cols || k >= rows ? -1 : (rows - 1 - k) * cols + f;
    }
    function tap(i) {
      if (mode === 'snap') return snapBack();
      if (mode !== 'play' || i < 0) return;
      cursor = i;
      if (i === sel) { clearMarks(); tell('Put back. Which piece, then?'); return render(); }
      if (mine(i)) return select(i);
      if (sel != null) return attempt(sel, i);
      describe(i);
    }
    on(board, 'pointerdown', e => {
      if (e.button || drag) return;
      e.preventDefault();
      const i = hit(e);
      if (i < 0) return;
      const live = mode === 'play' && mine(i);
      drag = { id: e.pointerId, i, x: e.clientX, y: e.clientY, was: sel === i, live, moved: false, man: null };
      try { board.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointers */ }
      if (live && sel !== i) select(i);
      if (live) cells[i].focus({ preventScroll: true });
    });
    on(board, 'pointermove', e => {
      if (!drag || e.pointerId !== drag.id || !drag.live) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 6 || mode !== 'play') return;
        drag.moved = true;
        drag.man = men.find(m => m.sq === drag.i);
        if (!drag.man) { drag.live = false; return; }
        drag.man.node.classList.add('pl-drag');
      }
      const r = board.getBoundingClientRect(), c = r.width / cols;
      drag.man.node.style.transform = 'translate(' + (e.clientX - r.left - c / 2) + 'px,' + (e.clientY - r.top - c * (e.pointerType === 'touch' ? 0.9 : 0.5)) + 'px)';
      const o = hit(e);
      cells.forEach((n, k) => n.classList.toggle('pl-aim', k === o && k !== drag.i));
    });
    const drop = (e, ok) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag, to = ok ? hit(e) : -1; drag = null;
      if (d.moved && d.man) {
        cells.forEach(n => n.classList.remove('pl-aim'));
        d.man.node.classList.remove('pl-drag');
        if (mode === 'play' && to >= 0 && to !== d.i) {
          sel = d.i;
          attempt(d.i, to, true);
        }
        men.forEach(m => { if (m === d.man) place(m, m.sq); });
        return;
      }
      if (!ok) return;
      if (d.live) { if (d.was && to === d.i) tap(d.i); return; }
      if (to === d.i) tap(to);
    };
    on(board, 'pointerup', e => drop(e, true));
    on(board, 'pointercancel', e => drop(e, false));
    on(board, 'touchmove', e => e.preventDefault(), { passive: false });
    on(board, 'contextmenu', e => e.preventDefault());
    on(board, 'keydown', e => {
      const d = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (d) {
        e.preventDefault();
        const [f, r] = xy(cursor), nf = f + d[0], nr = r + d[1];
        if (nf >= 0 && nr >= 0 && nf < cols && nr < rows) {
          cells[cursor].tabIndex = -1; cursor = nr * cols + nf; cells[cursor].tabIndex = 0; focusCell();
        }
      } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cursor); if (mode === 'play' || mode === 'foe') focusCell(); }
    });
    // Focus rings are for the keyboard; the selected square already shows itself to a pointer.
    on(root, 'pointerdown', () => root.classList.add('pl-mouse'), { capture: true });
    on(root, 'keydown', () => root.classList.remove('pl-mouse'), { capture: true });
    on(root, 'keydown', e => {
      if (e.key !== 'Escape') return;
      if (panelEsc) panelEsc();
      else if (choice.esc) choice.esc();
      else if (mode === 'snap') snapBack();
      else if (sel != null) { clearMarks(); tell('Put back. Which piece, then?'); render(); }
      else return;
      e.stopPropagation();
    });

    /* ---------- begin ---------- */
    cursor = firstOwn();
    layout();
    function begin() {
      mode = 'play';
      if (S.pos.turn === 'b' && kind === 'match') return foeSoon(700);
      if (giftMode === 'forced') {
        const m = vision();
        tell(m ? 'A pale light falls on the board. My ' + pieceOf(m) + ' wants to go to ' + nm(m.to) + '. Tap it, then tap the square.' : 'My move.', 'glow');
      } else if (giftMode === 'false' && level.falseMove && !falseSpent) gift();
      else if (checkNow()) sayCheck();
      else tell(globalThis.Levels && Levels.order && Levels.order.indexOf(level.id) > 8 ? 'My move. Tap a piece to see where it can go.' : 'My pieces are the pale ones. Tap one to see where it can go.');
      render();
    }
    quip('start');
    render(); layout();
    if (level.teach) teach(begin); else begin();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

    return {
      destroy() {
        if (dead) return;
        dead = true; cancel(); ac.abort(); ro.disconnect(); drag = null;
        root.remove();
      }
    };
  }

  globalThis.Play = { start };
})();
