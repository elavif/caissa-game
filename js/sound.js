/* The Gift of Caissa: every sound is synthesised. Wood for the pieces, felt piano and music box for the rest. */
(function () {
  'use strict';
  var W = typeof window === 'undefined' ? null : window;
  var AC = W && (W.AudioContext || W.webkitAudioContext);
  var A = null, master, sfx, mus, room, noise, comp;
  var muted = false, musicOn = true, want = null, cur = null, timer = null, gesture = false, live = 0;

  function safe(f) { return function () { try { return f.apply(null, arguments); } catch (e) { return undefined; } }; }

  function boot() {
    if (A || !AC || !gesture) return !!A;
    A = new AC();
    master = A.createGain(); master.gain.value = muted ? 0 : 0.85;
    comp = A.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22;
    master.connect(comp); comp.connect(A.destination);
    sfx = A.createGain(); sfx.gain.value = 0.8; sfx.connect(master);
    mus = A.createGain(); mus.gain.value = 0.5; mus.connect(master);
    // a small stone room, made of decaying noise
    var sr = A.sampleRate, n = Math.floor(sr * 2.4), ir = A.createBuffer(2, n, sr), c, i, d, lp;
    for (c = 0; c < 2; c++) { d = ir.getChannelData(c); lp = 0; for (i = 0; i < n; i++) { var k = i / n; lp += ((Math.random() * 2 - 1) - lp) * (0.55 - 0.45 * k); d[i] = lp * Math.pow(1 - k, 3.2) * (i < 300 ? i / 300 : 1); } }
    var conv = A.createConvolver(); conv.buffer = ir;
    room = A.createGain(); room.gain.value = 0.55; room.connect(conv); conv.connect(master);
    noise = A.createBuffer(1, sr, sr); d = noise.getChannelData(0); for (i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  // Every voice hangs off one gain node, which is unplugged when its last source ends.
  function voice(out, wet) {
    var g = A.createGain(), s = null, left = 0, extra = [];
    g.connect(out);
    if (wet) { s = A.createGain(); s.gain.value = wet; g.connect(s); s.connect(room); }
    live++;
    return {
      g: g,
      add: function (node) { extra.push(node); return node; },
      run: function (src, t0, t1) {
        left++; src.start(t0); src.stop(t1);
        src.onended = function () {
          try { src.disconnect(); } catch (e) { /* already gone */ }
          if (--left === 0) { extra.forEach(function (x) { x.disconnect(); }); g.disconnect(); if (s) s.disconnect(); live--; }
        };
      }
    };
  }
  function partial(v, t, f, amp, att, dec, type, dest) {
    var o = A.createOscillator(), g = v.add(A.createGain());
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec);
    o.connect(g); g.connect(dest || v.g);
    v.run(o, t, t + att + dec + 0.03);
    return o;
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function felt(out, t, m, vel, dur) { // piano with the soft pedal down
    var v = voice(out, 0.5), f = hz(m), lp = v.add(A.createBiquadFilter());
    lp.type = 'lowpass'; lp.Q.value = 0.3; lp.frequency.setValueAtTime(500 + f * 1.8 + vel * 1500, t); lp.frequency.exponentialRampToValueAtTime(260 + f, t + 0.7);
    lp.connect(v.g);
    dur = dur || 2.4;
    partial(v, t, f, 0.3 * vel, 0.012, dur, 'sine', lp);
    partial(v, t, f * 1.0015, 0.12 * vel, 0.012, dur * 0.8, 'triangle', lp);
    partial(v, t, f * 2.002, 0.075 * vel, 0.008, dur * 0.4, 'sine', lp);
    partial(v, t, f * 3.006, 0.025 * vel, 0.006, dur * 0.2, 'sine', lp);
  }
  function box(out, t, m, vel, dur) { // music box
    var v = voice(out, 0.7), f = hz(m);
    dur = dur || 1.9;
    partial(v, t, f, 0.2 * vel, 0.004, dur);
    partial(v, t, f * 2.996, 0.03 * vel, 0.003, dur * 0.28);
    partial(v, t, f * 5.43, 0.012 * vel, 0.002, dur * 0.12);
  }
  function drone(out, t, m, vel, dur) { // two slow strings, breathing
    var v = voice(out, 0.35), lp = v.add(A.createBiquadFilter()), f = hz(m);
    lp.type = 'lowpass'; lp.frequency.value = Math.min(520, 160 + f * 2); lp.connect(v.g);
    [0.997, 1.003].forEach(function (k) {
      var o = A.createOscillator(), g = v.add(A.createGain());
      o.type = 'triangle'; o.frequency.value = f * k;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11 * vel, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(lp); v.run(o, t, t + dur + 0.05);
    });
  }
  function hiss(t, f0, f1, q, amp, att, dec, wet, type) {
    var v = voice(sfx, wet || 0), n = A.createBufferSource(), b = v.add(A.createBiquadFilter()), g = v.add(A.createGain());
    n.buffer = noise; n.loop = true;
    b.type = type || 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + att + dec);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amp, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec);
    n.connect(b); b.connect(g); g.connect(v.g); v.run(n, t, t + att + dec + 0.03);
  }
  function wood(t, f, vel) { // a felted base meeting a wooden square
    var v = voice(sfx, 0.12);
    var o = partial(v, t, f, 0.5 * vel, 0.002, 0.075); o.frequency.setValueAtTime(f * 1.25, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
    partial(v, t, f * 2.42, 0.16 * vel, 0.001, 0.035);
    partial(v, t, f * 0.5, 0.22 * vel, 0.003, 0.09);
    hiss(t, 1900, 900, 0.9, 0.2 * vel, 0.001, 0.028, 0.05);
  }

  var FX = {
    move: function (t) { var k = 0.95 + Math.random() * 0.1; hiss(t, 700, 1100, 0.7, 0.022, 0.03, 0.05); wood(t + 0.055, 300 * k, 0.62); },
    capture: function (t) { wood(t, 460, 0.6); wood(t + 0.085, 250, 0.85); hiss(t + 0.09, 500, 260, 0.6, 0.05, 0.005, 0.12, 0.2); },
    clue: function (t) { box(sfx, t, 83, 0.55, 1.1); box(sfx, t + 0.09, 90, 0.5, 1.5); },
    wrong: function (t) { felt(sfx, t, 57, 0.55, 0.5); felt(sfx, t + 0.15, 53, 0.6, 0.9); },
    check: function (t) { felt(sfx, t, 74, 0.5, 0.7); felt(sfx, t, 68, 0.45, 0.7); felt(sfx, t + 0.17, 75, 0.55, 1.3); },
    win: function (t) { [67, 71, 74, 79, 83].forEach(function (m, i) { felt(sfx, t + i * 0.11, m, 0.5 + i * 0.03, 1.9); }); box(sfx, t + 0.62, 86, 0.45, 2.2); box(sfx, t + 0.76, 91, 0.35, 2.4); felt(sfx, t + 0.55, 43, 0.5, 2.6); },
    gift: function (t) { [76, 83, 88, 90, 95].forEach(function (m, i) { var v = voice(sfx, 1); partial(v, t + i * 0.13, hz(m), 0.085 - i * 0.008, 0.16, 1.9); partial(v, t + i * 0.13, hz(m) * 1.003, 0.05, 0.22, 1.9); }); drone(sfx, t, 52, 0.7, 2.6); },
    page: function (t) { hiss(t, 1400, 3600, 0.6, 0.034, 0.07, 0.13, 0.08); hiss(t + 0.15, 3000, 1100, 0.6, 0.025, 0.02, 0.1, 0.08); },
    click: function (t) { wood(t, 620, 0.2); },
    lose: function (t) { felt(sfx, t, 69, 0.45, 1.2); felt(sfx, t + 0.26, 65, 0.45, 1.3); felt(sfx, t + 0.54, 62, 0.5, 2.2); felt(sfx, t + 0.54, 50, 0.4, 2.4); }
  };

  // ---------- music: chords walk, melody wanders among a few remembered phrases, and mostly there is silence ----------
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var TRACK = {
    calm: { beat: 0.92, bar: 3, chords: [[38, 57, 62, 66], [35, 54, 62, 66], [43, 59, 62, 66], [45, 57, 62, 64], [38, 57, 64, 66], [40, 55, 59, 66], [43, 57, 59, 62], [45, 57, 61, 64]],
      play: function (o, t, b, bar, c, tr) {
        if (b === 0) { felt(o, t, c[0], 0.5, 3.4); tr.ph = bar % 4 === 3 ? null : pick([[74, null, 71], [null, 69, 71], [78, 76, 74], [69, null, null], [null, null, 74], [76, null, 74], null]); }
        else felt(o, t, c[b], 0.3, 2.2);
        if (b === 2) felt(o, t + 0.46, c[3], 0.2, 2);
        if (tr.ph && tr.ph[b]) felt(o, t + 0.015, tr.ph[b], 0.46, 2.8);
      } },
    mystery: { beat: 1.05, bar: 4, chords: [[45, 52, 60, 64], [41, 53, 57, 64], [38, 53, 57, 62], [40, 52, 56, 62], [45, 52, 59, 60], [46, 53, 57, 62]],
      play: function (o, t, b, bar, c, tr) {
        if (b === 0) { drone(o, t, c[0] - 0, 0.95, 5.6); drone(o, t, c[1], 0.4, 5.2); tr.ph = bar % 2 ? pick([[76, 77, 76, null], [81, null, 80, null], [null, 72, 71, null], [84, 83, null, null]]) : pick([null, null, [null, null, 88, null]]); }
        if (b === 2 && Math.random() < 0.6) felt(o, t, c[2], 0.28, 2.4);
        if (tr.ph && tr.ph[b]) box(o, t, tr.ph[b], 0.42, 2.3);
      } },
    tense: { beat: 0.62, bar: 4, chords: [[38, 50, 57], [38, 50, 58], [34, 50, 53], [33, 49, 57]],
      play: function (o, t, b, bar, c, tr) {
        var ch = tr.def.chords[(bar >> 1) % 4];
        if (b === 0 && bar % 2 === 0) { drone(o, t, ch[0], 1, 5.6); drone(o, t, ch[1], 0.45, 5.3); }
        if (b === 0) felt(o, t, ch[0], 0.42, 0.7);
        if (b === 1) felt(o, t - 0.24, ch[0], 0.24, 0.5);
        if (b === 0) tr.ph = pick([null, [69, 70, null, 69], [null, 65, null, 64], null, [74, null, 73, null]]);
        if (tr.ph && tr.ph[b]) felt(o, t, tr.ph[b], 0.3, 1.5);
      } },
    triumph: { beat: 0.58, bar: 4, chords: [[43, 55, 59, 62], [40, 55, 59, 64], [36, 55, 60, 64], [38, 54, 57, 62], [43, 55, 62, 67], [47, 55, 59, 62], [36, 57, 60, 64], [38, 54, 60, 62]],
      play: function (o, t, b, bar, c, tr) {
        if (b === 0) { felt(o, t, c[0], 0.5, 2.8); tr.ph = bar % 4 === 3 ? [74, null, null, null] : pick([[71, null, 74, 76], [79, null, 78, 74], [76, 74, null, 71], [null, 74, 76, 79], [83, null, 79, null]]); }
        felt(o, t, c[1 + b % 3], 0.24, 1.6);
        if (b % 2) felt(o, t + 0.29, c[3], 0.17, 1.2);
        if (tr.ph && tr.ph[b]) { felt(o, t + 0.01, tr.ph[b], 0.44, 2.2); if (bar % 2 && b === 0) box(o, t, tr.ph[b] + 12, 0.16, 1.8); }
      } },
    gift: { beat: 1.15, bar: 4, chords: [[40, 59, 64], [42, 58, 66], [40, 56, 63], [37, 56, 64]],
      play: function (o, t, b, bar, c, tr) {
        if (b === 0) { drone(o, t, c[0], 0.7, 6); drone(o, t, c[1], 0.4, 5.8); tr.ph = pick([[83, null, 87, null], [null, 90, null, 88], [80, null, null, 83], [null, 95, 90, null], [88, null, null, null]]); }
        if (tr.ph && tr.ph[b]) { box(o, t, tr.ph[b], 0.42, 3); if (Math.random() < 0.35) box(o, t + 0.575, tr.ph[b] - 12, 0.2, 2.4); }
      } }
  };
  function fadeOut(tr) {
    var t = A.currentTime, g = tr.out.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(0.0001, t + 2.2);
    setTimeout(function () { try { tr.out.disconnect(); } catch (e) { /* gone */ } }, 9000);
  }
  function tune() {
    if (!A) return;
    var id = musicOn && !muted ? want : null;
    if (cur && cur.id === id) return;
    if (cur) { fadeOut(cur); cur = null; }
    if (id && TRACK[id]) {
      cur = { id: id, def: TRACK[id], out: A.createGain(), next: A.currentTime + 0.25, step: 0, ph: null };
      cur.out.gain.setValueAtTime(0.0001, A.currentTime); cur.out.gain.linearRampToValueAtTime(1, A.currentTime + 2.6);
      cur.out.connect(mus);
    }
    if (cur && !timer) timer = setInterval(safe(tick), 220);
    if (!cur && timer) { clearInterval(timer); timer = null; }
  }
  function tick() {
    if (!A || !cur || A.state !== 'running') return;
    var now = A.currentTime, d = cur.def, n = 0;
    if (cur.next < now) cur.next = now + 0.1;
    while (cur.next < now + 1.3 && n++ < 12) {
      var b = cur.step % d.bar, bar = Math.floor(cur.step / d.bar);
      d.play(cur.out, cur.next + (b ? Math.random() * 0.016 : 0), b, bar, d.chords[bar % d.chords.length], cur);
      cur.next += d.beat; cur.step++;
    }
  }

  function wake() {
    gesture = true;
    if (!boot()) return;
    if (A.state === 'suspended' && !(W.document && W.document.hidden)) { var p = A.resume(); if (p && p.catch) p.catch(function () {}); }
    tune();
  }
  if (W && W.addEventListener) {
    var first = safe(wake);
    ['pointerdown', 'pointerup', 'keydown', 'touchend'].forEach(function (e) { W.addEventListener(e, first, { capture: true, passive: true }); });
    if (W.document) W.document.addEventListener('visibilitychange', safe(function () {
      if (!A) return;
      var p = W.document.hidden ? A.suspend() : A.resume(); if (p && p.catch) p.catch(function () {});
    }));
  }

  globalThis.Sound = {
    play: safe(function (name) { if (muted || !A || A.state !== 'running' || !FX[name] || live > 40) return; FX[name](A.currentTime + 0.005); }),
    music: safe(function (id) { want = id && TRACK[id] ? id : null; tune(); }),
    setMuted: safe(function (b) { muted = !!b; if (A) master.gain.setTargetAtTime(muted ? 0 : 0.85, A.currentTime, 0.05); tune(); }),
    setMusic: safe(function (b) { musicOn = !!b; tune(); }),
    debug: function () { return { ctx: A, out: comp, live: live, id: cur && cur.id }; }
  };
})();
