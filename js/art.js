/* The Gift of Caissa: all pictures, drawn in code. One light: the moon, upper left.
   Every solid form is a base colour, a shadow plane at lower right, and a light edge at upper left. */
(function () {
  'use strict';
  var N = 0, BUST = false;
  function uid() { return 'art' + (++N); }

  // ---------- small drawing kit ----------
  var DEEP = '#0d2b2e', LAKE = '#17474a', REED = '#2f6d68', MIST = '#a9c8bd', PAPER = '#f2f4e4',
    INK = '#10231f', WAX = '#e2553d', GIFT = '#fff0a0', LAMP = '#eeae5c';
  function r1(n) { return Math.round(n * 10) / 10; }
  function at(o) { var s = ''; if (o) for (var k in o) s += ' ' + k + '="' + o[k] + '"'; return s; }
  function P(d, fill, o) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + at(o) + '/>'; }
  function L(d, stroke, w, o) { return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + at(o) + '/>'; }
  function R(x, y, w, h, fill, o) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="' + fill + '"' + at(o) + '/>'; }
  function C(x, y, r, fill, o) { return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="' + fill + '"' + at(o) + '/>'; }
  function E(x, y, a, b, fill, o) { return '<ellipse cx="' + r1(x) + '" cy="' + r1(y) + '" rx="' + r1(a) + '" ry="' + r1(b) + '" fill="' + fill + '"' + at(o) + '/>'; }
  function G(s, o) { return '<g' + at(o) + '>' + s + '</g>'; }
  function T(x, y, s, body) { return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')' + (s && s !== 1 ? ' scale(' + s + ')' : '') + '">' + body + '</g>'; }
  function clip(d, body) { var i = uid(); return '<clipPath id="' + i + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + i + ')">' + body + '</g>'; }
  // rewrite an absolute path through a point map
  function warp(d, fx, fy) {
    return d.replace(/([MLCQSTHVAZ])([^MLCQSTHVAZ]*)/g, function (_, c, a) {
      var n = (a.match(/-?\d*\.?\d+/g) || []).map(Number), i;
      if (c === 'H') n = n.map(fx); else if (c === 'V') n = n.map(fy);
      else if (c === 'A') for (i = 0; i < n.length; i += 7) { n[i + 5] = fx(n[i + 5]); n[i + 6] = fy(n[i + 6]); }
      else for (i = 0; i < n.length; i += 2) { n[i] = fx(n[i]); n[i + 1] = fy(n[i + 1]); }
      return c + n.map(r1).join(' ');
    });
  }
  function shift(d, x, y) { return warp(d, function (v) { return v + x; }, function (v) { return v + y; }); }
  function mirror(d, cx) { return warp(d, function (v) { return 2 * cx - v; }, function (v) { return v; }); }
  // a solid form: base, shadow plane, light edge, and anything drawn inside its outline
  function F(d, base, sh, li, o) {
    o = o || {};
    var s = '';
    if (BUST) d = warp(d, function (v) { return v; }, function (v) { return v >= 478 ? v + 70 : v; });
    if (o.under) s += o.under;
    if (sh) s += P(d + shift(d, o.sx == null ? -14 : o.sx, o.sy == null ? -8 : o.sy), sh, { 'fill-rule': 'evenodd' });
    if (o.in) s += o.in;
    if (li) s += P(d + shift(d, o.lx == null ? 4 : o.lx, o.ly == null ? 3 : o.ly), li, { 'fill-rule': 'evenodd' });
    return P(d, base) + clip(d, s);
  }
  function rng(seed) { var a = seed * 2654435761 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function svg(w, h, body, o) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false"' + at(o || { width: '100%', height: '100%' }) + '>' + body + '</svg>';
  }

  // ---------- chess pieces ----------
  // turned pieces: right-hand profile from top centre to base, mirrored
  function lathe(st, segs) {
    var pts = [[st[0], st[1]]], d = 'M' + st.join(' '), back = '', i, a, p;
    for (i = 0; i < segs.length; i++) { a = segs[i]; d += (a.length === 2 ? 'L' : 'C') + a.join(' '); pts.push(a.slice(-2)); }
    for (i = segs.length - 1; i >= 0; i--) {
      a = segs[i]; p = pts[i];
      back += a.length === 2 ? 'L' + (100 - p[0]) + ' ' + p[1] : 'C' + [100 - a[2], a[3], 100 - a[0], a[1], 100 - p[0], p[1]].join(' ');
    }
    return d + 'L' + (100 - pts[pts.length - 1][0]) + ' ' + pts[pts.length - 1][1] + back + 'Z';
  }
  var PIECE = {
    P: { d: lathe([50, 22], [[58.5, 22, 64, 28, 64, 35], [64, 40, 61, 44, 57.5, 46], [64, 48], [66, 49, 66, 53, 64, 54], [57, 54], [57, 63, 60, 70, 66, 75], [71, 78, 74, 80, 74, 85], [74, 92]]), x: 'M31 81H69' },
    R: { d: lathe([50, 17], [[56, 17], [56, 25], [63, 25], [63, 17], [74, 17], [74, 34], [74, 38, 68, 40, 65, 41], [65, 56, 66, 66, 70, 73], [76, 76, 79, 80, 79, 85], [79, 92]]), x: 'M34 41H66M28 80H72' },
    B: { d: lathe([50, 5], [[54, 5, 56, 8, 56, 10.5], [56, 13, 54.5, 14.5, 53, 15.5], [61, 20, 67, 28, 67, 35], [67, 41, 63, 45, 58.5, 47], [66, 49], [68, 50, 68, 54, 66, 55], [58, 55], [58, 65, 61, 72, 68, 76], [74, 79, 76, 81, 76, 85], [76, 92]]), x: 'M41 47H59M30 81H70M52 34L62 22' },
    Q: { d: lathe([50, 14], [[57, 33], [68, 17], [70, 36], [85, 25], [74, 52], [72, 56, 68, 58, 65, 59], [65, 66, 68, 71, 73, 75], [78, 78, 80, 81, 80, 85], [80, 92]]), x: 'M31 53C42 49 58 49 69 53M35 59H65M27 80H73', balls: [[50, 11, 5], [68, 14, 4.5], [32, 14, 4.5], [86, 22, 4.5], [14, 22, 4.5]] },
    K: { d: lathe([50, 3], [[56.5, 2], [55, 9], [63.5, 7.5], [63.5, 19], [55, 17.5], [56, 28], [68, 28, 79, 32, 79, 40], [79, 47, 70, 51, 67, 57], [65, 59], [65, 66, 68, 71, 73, 75], [78, 78, 80, 81, 80, 85], [80, 92]]), x: 'M33 56C44 52 56 52 67 56M27 80H73' },
    N: { d: 'M25 92V85C25 80 29 77 34 75C34 64 44 59 49 50C50 48 50 46 49 44C44 48 40 48 36 51C33 54 31 58 26 57C20 56 16 51 18 46C20 41 25 37 28 31C29 26 32 22 37 19L36 8L46 15C62 15 76 28 78 46C79 58 76 66 75 75C78 77 80 80 80 85V92Z', x: 'M29 80H76M48 20C58 24 66 34 67 47M46 27C53 31 58 38 59 46' }
  };
  function piece(code) {
    var w = code.charAt(0) === 'w', p = PIECE[code.charAt(1)] || PIECE.P, t = code.charAt(1);
    var base = w ? '#f7f8ea' : '#16302c', sh = w ? '#c3cfbd' : '#0a1a18', li = w ? '#ffffff' : '#3f6a63',
      edge = w ? '#10231f' : '#c4dcd2', det = w ? '#10231f' : '#a9c8bd', ow = w ? 4.4 : 3, s = '', i, b;
    var all = p.d;
    if (!w) { // dark halo outside the pale edge keeps the outline crisp on light squares
      s += P(all, 'none', { stroke: '#0a1a18', 'stroke-width': 6.4, 'stroke-linejoin': 'round' });
      if (p.balls) p.balls.forEach(function (q) { s += C(q[0], q[1], q[2] + 3.2, '#0a1a18'); });
    }
    if (p.balls) for (i = 0; i < p.balls.length; i++) { b = p.balls[i]; s += C(b[0], b[1], b[2], base, { stroke: edge, 'stroke-width': w ? 3.4 : 2.6 }); }
    s += P(all, base, { stroke: edge, 'stroke-width': ow, 'stroke-linejoin': 'round' });
    s += clip(all, P(all + shift(all, t === 'N' ? -9 : -10, -1), sh, { 'fill-rule': 'evenodd' }) + (w ? '' : P(all + shift(all, 4.5, 1.5), li, { 'fill-rule': 'evenodd' })));
    s += L(p.x, det, t === 'B' ? 3.2 : 2.6);
    if (t === 'N') s += C(37, 30, 3.1, det) + L('M23 49L25 47', det, 3);
    return svg(100, 100, s);
  }

  // ---------- icons (24 x 24, currentColor; clue, door, wall are small coloured pictures for the board) ----------
  function ln(d) { return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function fl(d) { return '<path d="' + d + '" fill="currentColor"/>'; }
  var ICON = {
    gift: fl('M12 1.5C12.8 8 16 11.2 22.5 12C16 12.8 12.8 16 12 22.5C11.2 16 8 12.8 1.5 12C8 11.2 11.2 8 12 1.5Z'),
    hunch: ln('M9 18H15M10 21H14M8.6 15C6.6 13.6 5.5 11.7 5.5 9.4C5.5 5.7 8.4 3 12 3C15.6 3 18.5 5.7 18.5 9.4C18.5 11.7 17.4 13.6 15.4 15Z'),
    undo: ln('M8.5 4.5L4 9L8.5 13.5M4.5 9H14.5C17.8 9 20 11.2 20 14.2C20 17.300 17.8 19.500 14.500 19.500H9'),
    reset: ln('M19.500 12A7.500 7.500 0 1 1 17 6.400M17.500 2.500V6.800H13.200'),
    clue: '<path d="M4 5L17 3L20.500 17L7 20.500Z" fill="#10231f"/><path d="M5.200 5.900L16.200 4.200L19.200 16.200L7.900 19.100Z" fill="#f2f4e4"/><path d="M16.200 4.200L19.200 16.200L16 17L13.500 4.600Z" fill="#c9d3bd"/><path d="M7.800 8.300L13.800 7.300M8.500 11.100L14.500 10.100" stroke="#10231f" stroke-width="1.300" stroke-linecap="round"/><circle cx="13" cy="15" r="2.500" fill="#e2553d"/>',
    door: '<path d="M4 23V11C4 5.500 7.500 2 12 2C16.500 2 20 5.500 20 11V23Z" fill="#10231f"/><path d="M6 21.500V11.200C6 6.800 8.600 4 12 4C15.400 4 18 6.800 18 11.200V21.500Z" fill="#eeae5c"/><path d="M12 4C15.400 4 18 6.800 18 11.200V21.500H12Z" fill="#b9743a"/><path d="M12 4V21.500" stroke="#10231f" stroke-width="1.200"/><circle cx="10.200" cy="13.500" r="1.100" fill="#10231f"/><circle cx="13.800" cy="13.500" r="1.100" fill="#10231f"/>',
    wall: '<path d="M0 0H24V24H0Z" fill="#16302f"/><path d="M1 1.500H11V7H1ZM12.500 1.500H23V7H12.500ZM1 8.700H5.500V15H1ZM7 8.700H17V15H7ZM18.500 8.700H23V15H18.500ZM1 16.700H11V22.500H1ZM12.500 16.700H23V22.500H12.500Z" fill="#3d5f5c"/><path d="M1 1.500H11V2.700H1ZM12.500 1.500H23V2.700H12.500ZM1 8.700H5.500V9.900H1ZM7 8.700H17V9.900H7ZM18.500 8.700H23V9.900H18.500ZM1 16.700H11V17.900H1ZM12.500 16.700H23V17.900H12.500Z" fill="#6d918a"/>',
    book: ln('M12 6.500C9.500 4.500 6.500 4 3 4.300V18.300C6.500 18 9.500 18.500 12 20.500C14.500 18.500 17.500 18 21 18.300V4.300C17.500 4 14.500 4.500 12 6.500ZM12 6.500V20'),
    note: ln('M5 3.500H19V15L13.500 20.500H5ZM19 15H13.500V20.500M8.500 8H15.500M8.500 11.800H13'),
    map: ln('M3 6L9 3.500L15 6.500L21 4V18L15 20.500L9 17.500L3 20ZM9 3.500V17.500M15 6.500V20.500'),
    sound: fl('M3 9H7L12.500 4.500V19.500L7 15H3Z') + ln('M16 9C17.300 10.800 17.300 13.200 16 15M18.800 6.500C21.400 9.800 21.400 14.200 18.800 17.500'),
    mute: fl('M3 9H7L12.500 4.500V19.500L7 15H3Z') + ln('M16.500 9.500L21.500 14.500M21.500 9.500L16.500 14.500'),
    close: ln('M5.500 5.500L18.500 18.500M18.500 5.500L5.500 18.500'),
    back: ln('M20 12H4.500M11 5.500L4.500 12L11 18.500'),
    star: fl('M12 2.200L14.900 8.600L21.900 9.400L16.700 14.100L18.100 21L12 17.500L5.900 21L7.300 14.100L2.100 9.400L9.100 8.600Z'),
    lock: ln('M8 10.500V7.500C8 4.900 9.700 3.200 12 3.200C14.300 3.200 16 4.900 16 7.500V10.500') + '<path d="M5 10.500H19V20.800H5ZM12 13.600A1.500 1.500 0 0 0 11.200 16.400V18.300H12.800V16.400A1.500 1.500 0 0 0 12 13.600Z" fill="currentColor" fill-rule="evenodd"/>',
    settings: ln('M4 6.500H11M17 6.500H20M4 12H6M12 12H20M4 17.500H12M18 17.500H20') + ln('M14 4.300A2.200 2.200 0 1 1 13.990 4.300ZM9 9.800A2.200 2.200 0 1 1 8.990 9.800ZM15 15.300A2.200 2.200 0 1 1 14.990 15.300Z'),
    evidence: ln('M10.500 4A6.500 6.500 0 1 1 10.490 4ZM15.300 15.300L20.500 20.500M7.500 10.500H13.500M10.500 7.500V13.500'),
    next: ln('M4 12H19.500M13 5.500L19.500 12L13 18.500')
  };
  function icon(name) { return svg(24, 24, ICON[name] || ICON.star, { width: 24, height: 24 }); }

  // ---------- faces ----------
  // f: x centre, t crown of skull, c chin, w cheek half-width, j jaw, cw chin width, dx turn of the face
  function headPath(f) {
    var h = f.c - f.t, x = f.x, w = f.w, j = f.j, y = function (k) { return f.t + h * k; }, d = f.dx * 0.35, q = f.cw;
    return 'M' + [x, f.t].map(r1).join(' ') +
      'C' + [x + w * 0.78, f.t, x + w * 1.05, y(0.24), x + w, y(0.52),
        x + w * 0.98, y(0.68), x + j + d, y(0.78), x + j * 0.86 + d, y(0.855),
        x + j * 0.62 + d, y(0.945), x + q + d, f.c, x + d, f.c,
        x - q + d, f.c, x - j * 0.62 + d, y(0.945), x - j * 0.86 + d, y(0.855),
        x - j + d, y(0.78), x - w * 0.98, y(0.68), x - w, y(0.52),
        x - w * 1.05, y(0.24), x - w * 0.78, f.t, x, f.t].map(r1).join(' ') + 'Z';
  }
  // eyes: ki/ko lift of the upper lid at inner/outer end, lo lower lid, ir iris size
  var EYE = {
    neutral: { ki: 1, ko: 1, lo: 0.55, ir: 1 }, happy: { ki: 1.02, ko: 0.98, lo: -0.12, ir: 1.02 }, sad: { ki: 1.08, ko: 0.42, lo: 0.5, ir: 0.98, dy: 1.5 },
    angry: { ki: 0.28, ko: 1.02, lo: 0.36, ir: 0.92 }, surprised: { ki: 1.5, ko: 1.48, lo: 0.85, ir: 0.82 }, sly: { ki: 0.66, ko: 0.78, lo: 0.2, ir: 0.96, look: 3.4 }
  };
  // brows: inner y, outer y, arch
  var BROW = {
    neutral: [[0, 0, 0], [0, 0, 0]], happy: [[-4, -4, 4], [-4, -4, 4]], sad: [[-11, 6, -1], [-11, 6, -1]],
    angry: [[10, -6, -3], [10, -6, -3]], surprised: [[-13, -11, 6], [-13, -11, 6]], sly: [[5, 0, -1], [-10, -9, 6]]
  };
  function eye(f, s, m) { // s -1 left on screen, 1 right
    var e = EYE[m], v = f.eye, a = v.a * (s * f.dx < 0 ? 1 : 0.93), o = v.o, x = f.x + f.dx + s * v.sep, y = f.ey, ti = v.tilt || 0,
      ix = x - s * a, ox = x + s * a, iy = y + 2, oy = y - ti;
    var up = 'C' + [ix + s * a * 0.45, iy - o * 1.25 * e.ki, ox - s * a * 0.5, oy - o * 1.2 * e.ko, ox, oy].map(r1).join(' '),
      low = 'C' + [ox - s * a * 0.4, oy + o * e.lo * 1.1 + 1, ix + s * a * 0.4, iy + o * e.lo * 0.9, ix, iy].map(r1).join(' '),
      shape = 'M' + r1(ix) + ' ' + r1(iy) + up + low + 'Z',
      ir = v.r * e.ir, cx = x + f.dx * 0.22 + (e.look || 0), cy = y - o * 0.34 + (e.dy || 0), lash = v.lash || 0,
      lw = v.lid || 4.2, s0 = '';
    var topI = [ix + s * a * 0.45, iy - o * 1.25 * e.ki - lw], topO = [ox - s * a * 0.5 + s * 2, oy - o * 1.2 * e.ko - lw * 1.35];
    s0 += P(shape, v.white || '#e7eadb');
    s0 += clip(shape, C(cx, cy, ir, v.col) + P('M' + r1(cx) + ' ' + r1(cy - ir) + 'A' + r1(ir) + ' ' + r1(ir) + ' 0 0 1 ' + r1(cx) + ' ' + r1(cy + ir) + 'Z', '#0b1a1a', { opacity: 0.35 }) + C(cx, cy, ir * 0.52, '#0b1614') +
      P(shape + shift(shape, 0, o * 0.3), '#16302f', { 'fill-rule': 'evenodd', opacity: 0.28 }) + C(cx - ir * 0.38, cy - ir * 0.36, ir * 0.27, '#ffffff'));
    // upper lid as one tapered ink shape
    s0 += P('M' + r1(ix) + ' ' + r1(iy) + up + 'L' + r1(ox + s * (2 + lash)) + ' ' + r1(oy - 2 - lash * 0.8) + 'C' + [topO[0], topO[1], topI[0], topI[1], ix, iy - 0.6].map(r1).join(' ') + 'Z', v.ink || '#1a1f22');
    s0 += L('M' + r1(ox) + ' ' + r1(oy) + low.replace(/ [^ ]+ [^ ]+$/, ' ' + r1((ix + x) / 2) + ' ' + r1((iy + y) / 2 + o * e.lo * 0.7)), f.skinSh, 1.8);
    // fold above
    if (m !== 'surprised') s0 += L('M' + r1(ix + s * a * 0.35) + ' ' + r1(iy - o * 0.98 * e.ki - lw - 2.5) + 'Q' + [x + s * a * 0.3, y - o * 1.05 * (e.ki + e.ko) / 2 - lw - 4, ox + s * 1, oy - o * 0.35 - lw - 1].map(r1).join(' '), f.skinSh, 1.8);
    if (v.bags) s0 += L('M' + r1(ix + s * 2) + ' ' + r1(y + o * 0.75 + 3) + 'Q' + [x, y + o * 0.95 + 7, ox - s * 3, y + o * 0.6 + 3].map(r1).join(' '), f.skinSh, 2.6);
    if (v.crow) s0 += L('M' + r1(ox + s * 5) + ' ' + r1(y - 1) + 'l' + s * 7 + ' -4M' + r1(ox + s * 5) + ' ' + r1(y + 4) + 'l' + s * 8 + ' 1', f.skinSh, 1.8);
    return s0;
  }
  function brow(f, s, m) {
    var b = BROW[m][s < 0 ? 0 : 1], v = f.brow, x = f.x + f.dx, y = f.ey - v.up, k = v.k == null ? 1 : v.k,
      ix = x + s * (v.in + (m === 'angry' ? -2 : 0)), ox = x + s * v.out, iy = y + b[0] * k, oy = y + b[1] * k + (v.drop || 0), mx = (ix * 0.42 + ox * 0.58), my = Math.min(iy, oy) * 0.5 + (iy + oy) * 0.25 - v.arch - b[2], t = v.th;
    return P('M' + [ix, iy - t * 0.45].map(r1).join(' ') + 'Q' + [mx, my - t * 0.5, ox, oy].map(r1).join(' ') + 'Q' + [mx - s * 2, my + t * 0.75, ix, iy + t * 0.55].map(r1).join(' ') + 'Q' + [ix - s * 2.5, iy, ix, iy - t * 0.45].map(r1).join(' ') + 'Z', v.col);
  }
  function mouth(f, m) {
    var v = f.mouth, w = v.w, x = f.x + f.dx * 1.05, y = f.my, dark = '#4a1f22', line = v.line || '#5d2c2a', lip = v.lip, s = '', t = '';
    if (m === 'happy') {
      if (v.closed) {
        if (lip) s += P('M-' + w + ' -3Q0 4 ' + w + ' -4Q' + w * 0.45 + ' 10 0 10Q-' + w * 0.5 + ' 10 -' + w + ' -3Z', lip);
        s += L('M-' + w * 1.08 + ' -5Q0 8 ' + w * 1.1 + ' -6', line, 3) + L('M' + -w * 1.2 + ' -8l3 5M' + w * 1.22 + ' -9l-3 5', f.skinSh, 2.2);
      } else {
        t = 'M' + -w * 1.12 + ' -5Q0 3 ' + w * 1.15 + ' -6C' + w * 0.85 + ' 11 ' + w * 0.4 + ' 15 0 15C' + -w * 0.4 + ' 15 ' + -w * 0.85 + ' 11 ' + -w * 1.12 + ' -5Z';
        if (lip) s += P(t, lip, { stroke: lip, 'stroke-width': 4, 'stroke-linejoin': 'round' });
        s += P(t, dark) + clip(t, P('M-40 -12H40V1Q0 9 -40 1Z', '#f1f1e2') + E(0, 16, w * 0.6, 6, '#b04a44')) + L('M' + -w * 1.25 + ' -8Q' + -w * 1.1 + ' -5 ' + -w * 1.05 + ' -2M' + w * 1.28 + ' -9Q' + w * 1.13 + ' -6 ' + w * 1.08 + ' -3', f.skinSh, 2.2);
      }
    } else if (m === 'surprised') {
      t = 'M0 -8C' + w * 0.5 + ' -8 ' + w * 0.52 + ' 13 0 13C' + -w * 0.52 + ' 13 ' + -w * 0.5 + ' -8 0 -8Z';
      if (lip) s += P(t, lip, { stroke: lip, 'stroke-width': 4.5 });
      s += P(t, dark) + clip(t, E(0, 14, w * 0.4, 5, '#b04a44'));
    } else {
      var d = { neutral: 'M' + -w + ' 0Q' + -w * 0.4 + ' 2.500 0 1.500Q' + w * 0.5 + ' 2.500 ' + w + ' -1', sad: 'M' + -w * 0.88 + ' 4.500Q' + -w * 0.4 + ' 0 0 0Q' + w * 0.45 + ' 0 ' + w * 0.86 + ' 4.500', angry: 'M' + -w + ' 6Q' + -w * 0.6 + ' -1 0 -1Q' + w * 0.6 + ' -1 ' + w + ' 6', sly: 'M' + -w * 0.85 + ' 3Q' + w * 0.2 + ' 7 ' + w * 1.2 + ' -7' }[m];
      if (lip) {
        var c = { neutral: 0, sad: 4, angry: 4, sly: -2 }[m];
        s += P('M' + -w + ' ' + c + 'Q' + -w * 0.4 + ' -6 ' + -w * 0.14 + ' -5Q0 -3 ' + w * 0.14 + ' -5Q' + w * 0.4 + ' -6 ' + w + ' ' + (m === 'sly' ? -6 : c) + 'Q' + w * 0.5 + ' 9 0 9Q' + -w * 0.5 + ' 9 ' + -w + ' ' + c + 'Z', lip);
      } else s += L('M' + -w * 0.4 + ' ' + (m === 'angry' ? 9 : 10) + 'Q0 ' + (m === 'sad' ? 8 : 13) + ' ' + w * 0.42 + ' 9.500', f.skinSh, 3);
      s += L(d, line, m === 'angry' ? 3.8 : 3.2);
      if (m === 'sly') s += L('M' + w * 1.32 + ' -12Q' + w * 1.55 + ' -7 ' + w * 1.35 + ' -2', f.skinSh, 2.4);
      if (m === 'angry') s += L('M' + -w * 1.12 + ' 3l-3 7M' + w * 1.12 + ' 3l3 7', f.skinSh, 2);
    }
    return T(x, y, v.s || 1, s);
  }
  function nose(f) {
    var n = f.nose, x = f.x + f.dx * 1.35, y = f.ny, w = n.w, top = f.ey - 8, h = n.hump || 0;
    return P('M' + [x + 1, top].map(r1).join(' ') + 'C' + [x + 5 + h, top + 10, x + 4 + h, y - 14, x + w * 0.75, y - 7].map(r1).join(' ') + 'C' + [x + w * 1.05, y - 3, x + w * 0.95, y + 3, x + w * 0.5, y + 3].map(r1).join(' ') +
      'C' + [x + w * 0.2, y + 6 + (n.tip || 0), x - w * 0.25, y + 6 + (n.tip || 0), x - w * 0.62, y + 1.5].map(r1).join(' ') + 'C' + [x - w * 0.2, y + 2, x + w * 0.25, y - 1, x + w * 0.12, y - 9].map(r1).join(' ') + 'C' + [x - 2, y - 18, x + 1, top + 14, x + 1, top].map(r1).join(' ') + 'Z', f.skinSh);
  }
  function face(f, m) {
    var h = f.c - f.t, hp = headPath(f), x = f.x + f.dx, s, w = f.w;
    // shadow plane down the far side of the face
    var plane = 'M' + [f.x + w * 0.5, f.t - 4].map(r1).join(' ') + 'C' + [f.x + w * 0.78, f.t + h * 0.3, f.x + w * 0.86, f.ey - 14, f.x + w * 0.66, f.ey + 4].map(r1).join(' ') +
      'C' + [f.x + w * 0.86, f.ey + h * 0.1, f.x + w * 0.76, f.ny + h * 0.02, f.x + w * 0.56, f.my - 2].map(r1).join(' ') + 'C' + [f.x + w * 0.42, f.my + 14, f.x + w * 0.3, f.c - 8, f.x - 6, f.c + 3].map(r1).join(' ') + 'L' + [f.x + w * 1.6, f.c + 6].map(r1).join(' ') + 'L' + [f.x + w * 1.6, f.t - 6].map(r1).join(' ') + 'Z';
    s = P(hp, f.skin) + clip(hp, (f.inFace || '') + P(plane, f.skinSh) + (f.blush ? E(x - w * 0.55, f.ny + 1, w * 0.24, h * 0.055, f.blush, { opacity: m === 'happy' || m === 'angry' ? 0.6 : 0.34 }) + E(x + w * 0.5, f.ny + 1, w * 0.18, h * 0.05, f.blush, { opacity: 0.32 }) : '') + (f.overFace || '') + P(hp + shift(hp, 4, 2), f.skinLi, { 'fill-rule': 'evenodd' }));
    s += nose(f) + eye(f, -1, m) + eye(f, 1, m) + mouth(f, m);
    if (m === 'angry') s += L('M' + r1(x - 5) + ' ' + r1(f.ey - 14) + 'l2 -9M' + r1(x + 5) + ' ' + r1(f.ey - 14) + 'l-2 -9', f.skinSh, 2.4);
    return s + (f.underBrow || '') + brow(f, -1, m) + brow(f, 1, m);
  }
  function mk(f) {
    var h = f.c - f.t;
    f.dx = f.dx || 0; f.ey = f.ey || f.t + h * 0.55; f.ny = f.ny || f.t + h * 0.745; f.my = f.my || f.t + h * 0.865;
    return f;
  }
  function neck(x, w, y0, y1, f) {
    var d = 'M' + (x - w) + ' ' + y0 + 'V' + y1 + 'H' + (x + w) + 'V' + y0 + 'Z';
    return P(d, f.skin) + clip(d, P('M' + (x - w - 2) + ' ' + y0 + 'H' + (x + w + 2) + 'V' + y1 + 'H' + (x + w * 0.2) + 'L' + (x + w * 0.1) + ' ' + (f.c + 28) + 'L' + (x - w - 2) + ' ' + (f.c + 12) + 'Z', f.skinSh));
  }
  function shirt(d, o) { return F(d, '#e6ebdc', '#a7bcb1', '#ffffff', o); }

  // ---------- the cast ----------
  var WHO = {};

  WHO.hero = function (m) {
    var f = mk({ x: 200, t: 112, c: 286, w: 63, j: 53, cw: 19, dx: 6, ey: 214, ny: 245, my: 265, skin: '#ecc7a3', skinSh: '#b98872', skinLi: '#fbe6c6', blush: '#dc7f63',
      eye: { sep: 29, a: 15.5, o: 15, r: 9.6, col: '#4f7f73', lash: 3, tilt: 1 }, brow: { in: 12, out: 47, up: 23, th: 7, arch: 4, col: '#2a2832', drop: 2, k: 0.9 }, nose: { w: 9 }, mouth: { w: 15 } });
    var H = '#2d2c39', HS = '#191b25', HL = '#5b6478', s = '';
    s += F('M196 76C138 74 102 116 104 184C105 226 98 256 78 280C96 290 114 288 126 279C126 292 120 303 110 310C134 312 152 300 160 284H242C250 300 268 308 292 305C282 298 276 290 276 280C290 288 308 288 324 277C304 256 297 226 297 184C298 116 256 76 196 76Z', HS, null, HL);
    s += neck(200, 24, 262, 350, f);
    var back = s; s = '';
    // coat: a size too large, shoulder seams dropped well down the arm
    s += shirt('M158 318L200 352L244 318L262 480H142Z');
    s += F('M190 350L212 350L217 368L224 480H178L186 368Z', '#b5463a', '#7d2f30', '#e2755c');
    s += F('M-6 480C-6 414 14 352 70 338C112 328 146 326 160 312C166 352 176 400 196 480Z', '#2c5f57', '#1b4241', '#6fa394', { sx: -10, in: L('M44 368C54 388 58 410 54 432C50 452 50 466 52 480', '#1b4241', 3.5) });
    s += F('M240 312C254 326 288 328 330 338C386 352 406 414 406 480H200C222 400 234 352 240 312Z', '#265750', '#173a3a', null, { sx: -26, in: L('M356 368C346 388 342 410 346 432C350 452 350 466 348 480', '#173a3a', 3.5) });
    s += F('M160 304C140 312 116 328 104 344L128 386L112 398L186 480H200C186 410 170 350 160 304Z', '#397468', '#1f4b48', '#8dbcab', { sx: -5 });
    s += F('M240 304C262 312 288 328 300 344L276 388L292 400L216 480H200C216 410 232 350 240 304Z', '#2f655b', '#1a4140', '#6fa394', { sx: -16 });
    s += C(168, 456, 7, '#d9a75a') + C(166.500, 454.500, 4, '#f3cf8a') + L('M236 452l5 9M243 451l-7 9', '#e6ebdc', 2);
    // patched shoulder and a crooked badge
    s += T(318, 408, 1, '<g transform="rotate(9)">' + F('M-17 -20H17V4C17 16 8 22 0 26C-8 22 -17 16 -17 4Z', '#17474a', '#0f3436', '#a9c8bd', { lx: 3, ly: 2, sx: -8 }) + P('M-5 12H7V8H4V-2H7V-9H3V-6H-1V-9H-5V-2H-2V8H-5Z', '#d8dfca') + '</g>');
    s = back + T(0, -14, 1, s) + face(f, m);
    // untidy fringe, parted off centre
    s += F('M200 74C142 70 106 112 106 180C106 212 112 238 122 256C130 236 138 216 139 194C146 186 152 176 155 164C158 174 157 184 153 192C172 186 186 174 193 158C196 170 194 180 190 188C212 182 230 170 238 154C243 168 252 180 264 187C266 212 272 238 281 256C290 238 296 212 295 180C294 112 254 78 200 74Z', H, HS, HL, { sx: -16, sy: -3, lx: 5, ly: 5, in: L('M150 100C134 118 124 144 122 178M182 90C166 108 158 130 156 156M222 92C234 108 240 128 240 148M250 106C264 126 272 150 274 178', '#4b5164', 3) });
    s += L('M206 78C214 64 226 60 238 62M188 77C182 66 172 62 162 65M112 262C106 270 100 274 92 275', '#454a5e', 4);
    return s;
  };

  WHO.cordelia = function (m) {
    var f = mk({ x: 200, t: 92, c: 272, w: 56, j: 45, cw: 13, dx: -5, skin: '#f0d2b8', skinSh: '#b98d80', skinLi: '#fff0d8', blush: '#d98774',
      eye: { sep: 26, a: 15, o: 12, r: 8.2, col: '#5d7f8c', lash: 6, tilt: 5 }, brow: { in: 11, out: 45, up: 24, th: 5.5, arch: 9, col: '#6b2f22' }, nose: { w: 8 }, mouth: { w: 13.5, lip: '#b8534a', closed: true } });
    var H = '#8f3f28', HS = '#5a2520', HL = '#d9784a', s = '', i, y, px;
    s += E(214, 88, 30, 24, HS) + F('M200 72C152 72 132 108 134 160C134 192 138 214 146 230H254C262 214 266 192 266 160C268 108 248 72 200 72Z', HS, null, null);
    s += neck(200, 20, 244, 350, f);
    s += shirt('M170 296L200 336L230 296L262 480H138Z');
    s += F('M46 480C48 420 58 378 100 356C130 342 160 338 172 318L200 408L198 480Z', '#1f3f4b', '#122833', '#6f98a5', { sx: -10 });
    s += F('M354 480C352 420 342 378 300 356C270 342 240 338 228 318L200 408V480Z', '#1b3844', '#0f242e', null, { sx: -30 });
    s += F('M170 300C160 312 150 326 146 340L172 366L166 380L200 424C190 380 178 338 170 300Z', '#2b5361', '#16303b', '#8fb4be', { sx: -4 });
    s += F('M230 300C240 312 250 326 254 340L228 366L234 380L200 424C210 380 222 338 230 300Z', '#244856', '#132c37', null, { sx: -10 });
    // high collar, ribbon tied exactly
    s += F('M172 288C170 302 172 316 178 326L200 344L176 352C166 334 164 306 172 288Z', '#f5f7ea', '#c3cfbd', '#ffffff', { lx: 2, ly: 1, sx: -5 }) + F('M228 288C230 302 228 316 222 326L200 344L224 352C234 334 236 306 228 288Z', '#dfe6d6', '#a7bcb1');
    s += F('M200 340L174 330V360L200 350L226 360V330Z', WAX, '#a2392f', '#ff8c70', { sx: -6, lx: 2, ly: 2 }) + F('M196 348H205L213 392L203 386L193 394Z', WAX, '#a2392f', '#ff8c70', { sx: -7, lx: 2, ly: 1 }) + R(194, 338, 12, 14, '#c94733');
    s += C(200, 440, 5.500, '#d9a75a') + C(200, 466, 5.500, '#d9a75a');
    s += T(108, 410, 0.95, F('M-15 -18H15V4C15 14 7 20 0 24C-7 20 -15 14 -15 4Z', '#d9a75a', '#a3713a', '#f7d999', { lx: 3, ly: 2, sx: -7 }) + chess('Q', 0, 14, 0.27, '#122833', '#122833'));
    s += P('M136 176C128 172 126 184 129 194C132 206 138 210 143 206Z', f.skin) + P('M264 176C272 172 274 184 271 194C268 206 262 210 257 206Z', f.skinSh) + C(134, 210, 3.500, '#f7f8ea');
    s += face(f, m);
    // hair scraped back from a ruled centre parting
    s += F('M196 74C148 74 128 110 134 176C138 180 142 180 145 176C146 146 164 124 195 114Z', H, HS, HL, { sx: -10, sy: -4, lx: 4, ly: 4, in: L('M184 84C160 94 146 116 141 150M192 92C168 104 154 122 147 146', HS, 2.6) });
    s += F('M196 74L195 114C230 122 252 144 256 176C260 180 264 180 267 176C272 110 246 74 196 74Z', H, HS, HL, { sx: -14, sy: -2, lx: 2, ly: 3, in: L('M212 84C238 92 256 116 261 150M202 92C230 100 248 120 255 146', HS, 2.6) });
    s += L('M196 78L195 113', f.skinSh, 2.2);
    // the plait, over the shoulder like a rope
    s += P('M262 184C280 200 288 230 286 262L272 262C270 236 264 214 254 200Z', HS);
    for (i = 0; i < 9; i++) {
      y = 238 + i * 19; px = 279 - i * 1.200 + (i > 5 ? (i - 5) * 1 : 0);
      s += F('M' + [px + 13, y - 6].map(r1).join(' ') + 'C' + [px + 18, y + 8, px + 6, y + 20, px - 3, y + 24, px - 7, y + 17, px - 4, y + 7, px + 13, y - 6].map(r1).join(' ') + 'Z', '#7a3425', HS, null, { sx: -5 });
      s += F('M' + [px - 13, y - 14].map(r1).join(' ') + 'C' + [px - 19, y + 2, px - 5, y + 14, px + 4, y + 17, px + 9, y + 9, px + 4, y - 2, px - 13, y - 14].map(r1).join(' ') + 'Z', H, HS, HL, { sx: -6, sy: -5, lx: 2.500, ly: 2 });
    }
    s += R(265, 414, 22, 9, WAX) + F('M266 423H286C292 440 288 456 278 470C266 458 262 440 266 423Z', H, HS, HL, { sx: -6 });
    return s;
  };

  WHO.felix = function (m) {
    var f = mk({ x: 192, t: 132, c: 304, w: 57, j: 46, cw: 15, dx: -7, skin: '#ecccb0', skinSh: '#b0857a', skinLi: '#fbe6cd', blush: '#d08a78',
      eye: { sep: 28, a: 13.500, o: 11, r: 7.800, col: '#6d7a4e', bags: true, tilt: -2 }, brow: { in: 12, out: 44, up: 27, th: 7, arch: 4, col: '#6e3324', drop: 3 }, nose: { w: 9, hump: 1 }, mouth: { w: 14 } });
    var H = '#8a4329', HS = '#552620', HL = '#d5824f', s = '', b;
    var hb = F('M190 98C138 94 106 134 112 186C113 204 116 220 124 232H262C272 216 276 200 274 180C276 128 244 98 190 98Z', HS);
    s += neck(196, 21, 280, 380, f);
    // slumped jumper and an unbuttoned blazer sliding off
    s += F('M28 480C30 436 50 404 100 388C140 378 168 374 196 372C236 372 270 382 306 398C350 416 366 444 370 480Z', '#5e7f86', '#3c5a63', '#9cbcbd', { sx: -30 });
    s += F('M20 480C22 432 44 402 96 388C108 384 120 381 128 380C116 412 116 446 124 480Z', '#254b4c', '#163335', '#6f9c94', { sx: -9 });
    s += F('M380 480C376 438 352 412 306 396C296 392 284 388 274 386C292 416 296 448 292 480Z', '#1f4243', '#122d2f', null, { sx: -20 });
    b = face(f, m);
    // round glasses, slightly crooked
    var gx = f.x + f.dx, gy = f.ey + 1, gl = function (x, r) { return C(x, gy, r, '#cfe3da', { opacity: 0.16 }) + P('M' + (x - r * 0.62) + ' ' + (gy - r * 0.3) + 'L' + (x - r * 0.05) + ' ' + (gy - r * 0.86) + 'L' + (x + r * 0.2) + ' ' + (gy - r * 0.82) + 'L' + (x - r * 0.62) + ' ' + (gy + r * 0.12) + 'Z', '#ffffff', { opacity: 0.3 }) + C(x, gy, r, 'none', { stroke: '#22282c', 'stroke-width': 4 }) + '<path d="M' + r1(x - r) + ' ' + r1(gy) + 'A' + r + ' ' + r + ' 0 0 1 ' + r1(x) + ' ' + r1(gy - r) + '" fill="none" stroke="#7f979a" stroke-width="1.600"/>'; };
    b += gl(gx - 29, 23) + gl(gx + 28, 22) + L('M' + (gx - 6) + ' ' + gy + 'Q' + gx + ' ' + (gy - 6) + ' ' + (gx + 6) + ' ' + gy, '#22282c', 4) + L('M' + (gx - 52) + ' ' + (gy - 3) + 'L' + (gx - 56) + ' ' + (gy - 6) + 'M' + (gx + 50) + ' ' + (gy - 3) + 'L' + (gx + 66) + ' ' + (gy - 8), '#22282c', 4);
    b += P('M250 214C260 208 264 220 260 232C257 242 251 246 247 243Z', f.skinSh);
    // hair that has not met a comb this term
    b += F('M186 94C132 88 98 130 108 190C110 206 114 218 120 226C126 212 130 200 131 188C142 186 152 178 158 166C160 176 158 184 154 190C172 188 186 178 192 164C196 174 195 182 192 188C208 184 220 174 226 162C230 176 238 186 248 192C250 206 254 216 260 224C272 206 278 186 276 168C288 162 290 152 284 142C276 146 272 144 268 138C272 128 266 118 254 116C246 118 240 114 238 106C226 92 206 98 200 104C198 96 192 94 186 94Z', H, HS, HL, { sx: -14, sy: -4, lx: 5, ly: 5, in: L('M146 116C130 132 122 154 122 182M176 108C160 122 152 142 150 164M214 112C224 126 228 142 226 158M248 128C256 144 260 160 258 180', HS, 3) });
    b += L('M196 98C192 84 198 76 210 74M210 100C216 88 228 86 236 92M112 176C102 172 96 164 97 154', H, 6);
    s += '<g transform="rotate(-6 196 330) translate(-4 22)">' + hb + b + '</g>';
    // scarf, twice round
    var st = function (x, y, a) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + R(-6, -34, 12, 68, '#b8c9b9') + '</g>'; };
    s += F('M118 344C140 366 238 372 272 342C288 350 294 366 288 382C252 408 150 412 106 384C100 368 106 352 118 344Z', '#7b3246', '#4d2034', '#b85e68', { in: st(140, 372, 12) + st(176, 382, 4) + st(214, 382, -4) + st(252, 372, -14), sy: -14, sx: -8 });
    s += F('M224 384C240 382 256 380 268 374C278 408 284 440 284 480H232C236 446 234 414 224 384Z', '#6f2c41', '#4d2034', '#a9535f', { in: R(220, 408, 80, 12, '#a9bbad') + R(220, 442, 80, 12, '#a9bbad') + L('M240 470V480M252 468V480M264 468V480', '#4d2034', 2), sx: -16 });
    return s;
  };

  WHO.marchetti = function (m) {
    var f = mk({ x: 200, t: 118, c: 294, w: 60, j: 50, cw: 17, dx: 6, skin: '#d9a57c', skinSh: '#9a6656', skinLi: '#f3cb9c', blush: '#c86a52',
      eye: { sep: 28, a: 15, o: 13, r: 8.600, col: '#5a3a26', lash: 4, tilt: 3, crow: true }, brow: { in: 11, out: 47, up: 29, th: 8, arch: 11, col: '#2b2529' }, nose: { w: 11, hump: 3, tip: 2 }, mouth: { w: 18, lip: '#a3323a' } });
    var H = '#2b2830', HS = '#17181f', HL = '#5d6072', S = '#d6ddd4', SS = '#8fa3a1', s = '';
    // hair swept up like a breaking wave
    s += F('M196 52C120 40 72 96 88 164C92 196 104 214 118 226H284C306 208 322 176 316 136C310 82 262 46 196 52Z', H, HS, HL, { sx: -22, sy: -6 });
    s += neck(200, 23, 270, 380, f);
    s += F('M144 352L200 330L256 352L270 480H130Z', '#e7c98e', '#b58a56', '#fbe6b4');
    s += L('M172 348C176 380 188 396 200 398C214 396 226 380 230 348', '#8a5c2c', 3) + C(200, 404, 9, '#c78a3c') + C(198, 402, 5, '#f0c778');
    // the coat: plum, collar like open wings
    s += F('M0 480C2 418 30 376 92 354C124 342 144 334 156 322C158 380 168 430 184 480Z', '#7c2f4d', '#4f1d38', '#c46a80', { sx: -14, in: G(diamonds(20, 390, 5, 4), {}) });
    s += F('M400 480C398 418 370 376 308 354C276 342 256 334 244 322C242 380 232 430 216 480Z', '#702945', '#451832', null, { sx: -40, in: G(diamonds(262, 390, 6, 4), {}) });
    s += F('M158 316C130 306 96 310 70 334C82 356 102 372 126 376L116 394C138 420 160 450 178 480H190C170 420 160 366 158 316Z', '#e2553d', '#9c3331', '#ff9478', { sx: -8 });
    s += F('M242 316C270 306 304 310 330 334C318 356 298 372 274 376L284 394C262 420 240 450 222 480H210C230 420 240 366 242 316Z', '#c94733', '#8a2c30', '#f27a60', { sx: -20 });
    s += P('M142 210C132 204 130 216 133 228C136 240 142 244 147 240Z', f.skin) + P('M258 210C268 204 270 216 267 228C264 240 258 244 253 240Z', f.skinSh);
    s += face(f, m);
    s += L('M154 262Q158 270 156 278M246 262Q243 270 245 277', f.skinSh, 2);
    s += F('M194 60C140 60 112 100 122 170C124 190 130 206 136 214C140 196 142 180 150 166C172 160 200 146 214 126C226 146 244 158 254 168C258 182 262 196 266 212C284 190 290 160 284 126C276 84 244 56 194 60Z', H, HS, HL, { sx: -16, sy: -4, lx: 5, ly: 5, in: L('M262 100C276 124 278 150 272 180M236 82C256 100 262 126 262 150', '#474957', 3) });
    // the streak
    s += F('M214 126C196 150 168 162 148 168C140 178 138 194 136 214C122 194 114 160 122 126C132 88 164 62 206 60C176 78 164 100 170 116C184 122 202 122 214 126Z', S, SS, '#ffffff', { sx: -8, sy: -6, lx: 4, ly: 3, in: L('M186 70C150 86 134 116 134 160M172 92C150 110 146 134 146 158M160 112C152 128 148 146 144 164', SS, 3) });
    s += F('M236 56C262 40 296 56 300 84C290 78 280 78 272 84C264 70 250 60 236 56Z', H, HS, HL);
    // brass spectacles
    var gx = f.x + f.dx, gy = f.ey + 3, g = function (x) { var d = 'M' + (x - 23) + ' ' + (gy - 15) + 'H' + (x + 23) + 'C' + (x + 25) + ' ' + (gy + 10) + ' ' + (x + 12) + ' ' + (gy + 19) + ' ' + x + ' ' + (gy + 19) + 'C' + (x - 12) + ' ' + (gy + 19) + ' ' + (x - 25) + ' ' + (gy + 10) + ' ' + (x - 23) + ' ' + (gy - 15) + 'Z'; return P(d, '#e8f0d8', { opacity: 0.13, stroke: 'none' }) + L(d, '#7a4a1c', 5.500) + L(d, '#e0a04a', 3.200); };
    s += g(gx - 29) + g(gx + 28) + L('M' + (gx - 6) + ' ' + (gy - 9) + 'Q' + gx + ' ' + (gy - 14) + ' ' + (gx + 5) + ' ' + (gy - 9), '#e0a04a', 4) + L('M' + (gx - 52) + ' ' + (gy - 12) + 'l-13 -3M' + (gx + 51) + ' ' + (gy - 12) + 'l8 -3', '#e0a04a', 4);
    s += T(138, 246, 1, C(0, 0, 3, '#e0a04a') + F('M-8 5H-4V8H4V5H8V13H6V24H9V29H-9V24H-6V13H-8Z', '#e0a04a', '#9a6226', '#ffdc9a', { lx: 2, ly: 1, sx: -5 }));
    s += T(264, 246, 1, C(0, 0, 3, '#b87a34') + F('M-8 5H-4V8H4V5H8V13H6V24H9V29H-9V24H-6V13H-8Z', '#b87a34', '#7a4a1c', null, { sx: -5 }));
    return s;
  };
  function diamonds(x0, y0, nx, ny) { var s = '', i, j; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var x = x0 + i * 30 + (j % 2) * 15, y = y0 + j * 28; s += 'M' + x + ' ' + (y - 9) + 'L' + (x + 7) + ' ' + y + 'L' + x + ' ' + (y + 9) + 'L' + (x - 7) + ' ' + y + 'Z'; } return P(s, '#d9a75a', { opacity: 0.75 }); }

  WHO.crane = function (m) {
    var f = mk({ x: 190, t: 62, c: 254, w: 52, j: 40, cw: 13, dx: -9, skin: '#e0cdb0', skinSh: '#97897c', skinLi: '#f6ead0', blush: '#b98a78',
      eye: { sep: 23, a: 12, o: 9.500, r: 6, col: '#8c9a86', tilt: -1, bags: true, lid: 4.600 }, brow: { in: 9, out: 38, up: 21, th: 6, arch: 8, col: '#5d6a6b' }, nose: { w: 10, hump: 5, tip: 8 }, mouth: { w: 13, closed: true, line: '#5b4a48' } });
    f.ny += 4; f.my += 5;
    var s = '', H = '#7f9092', HS = '#4c5b60', HL = '#c0cdc6';
    // the crest: two long plumes of grey hair behind
    var b = F('M204 66C240 60 276 78 314 116C288 110 262 112 244 122C262 128 276 140 288 158C262 148 240 148 226 156Z', H, HS, HL, { sx: -8, sy: -10 });
    b += neck(196, 19, 228, 420, f) + L('M189 272C191 290 190 304 188 318M205 270C203 290 204 304 207 318', f.skinSh, 3);
    // high shoulders, folded wings
    s += F('M92 480C84 440 88 398 118 376C146 358 172 354 184 338L200 480Z', '#26343d', '#151f27', '#6d8590', { sx: -9 });
    s += F('M316 480C322 440 316 398 288 376C258 358 232 354 220 338L198 480Z', '#1f2c35', '#111a21', null, { sx: -30 });
    s += L('M126 396C112 420 110 450 114 480M284 396C296 420 298 450 294 480', '#111a21', 3);
    s += shirt('M186 350L201 366L218 350L214 480H190Z') + P('M194 366H209L206 378L212 480H191L197 378Z', '#141d24') + C(203, 412, 3.500, '#c8d2c4');
    s += F('M178 304C170 318 168 340 174 358L201 372L186 336Z', '#edf0e2', '#b8c5b9', '#ffffff', { sx: -4, lx: 2, ly: 1 }) + F('M224 304C232 318 234 340 228 358L201 372L216 336Z', '#cfd8ca', '#95a79f');
    s += F('M174 344C150 350 128 366 118 384L156 402L150 414L192 480L196 440C186 410 178 376 174 344Z', '#33454f', '#1b2830', '#87a0a6', { sx: -5 });
    s += F('M228 344C252 350 274 366 284 384L248 402L254 414L208 480L204 440C214 410 224 376 228 344Z', '#2b3b45', '#17232b', null, { sx: -14 });
    s += T(262, 430, 1, C(0, 0, 9, '#c78a3c') + C(-1.500, -1.500, 6, '#e8b866') + L('M0 -4V0L3 2', INK, 1.800) + L('M8 6C22 18 24 32 20 50', '#c78a3c', 2.500));
    b += P('M236 156C246 150 250 162 247 176C244 188 238 192 233 188Z', f.skinSh) + P('M141 154C133 150 132 162 135 174C138 184 143 188 147 184Z', f.skin);
    b += face(f, m);
    b += L('M156 206C158 220 164 230 168 236M216 206C214 220 210 230 207 236', f.skinSh, 3);
    b += F('M192 54C158 52 138 78 140 122C141 134 142 144 146 152C150 136 152 118 160 104C176 92 206 88 222 104C230 118 234 138 236 154C244 146 248 124 246 108C244 74 226 56 192 54Z', H, HS, HL, { sx: -10, sy: -5, lx: 4, ly: 4, in: L('M176 62C156 74 148 96 146 124M196 60C186 70 180 80 178 92M218 66C234 82 240 104 240 132', HS, 2.400) });
    return '<g transform="translate(2 40) rotate(-5 200 330)">' + b + '</g>' + s;
  };

  WHO.baron = function (m) {
    var f = mk({ x: 200, t: 104, c: 290, w: 76, j: 84, cw: 44, dx: 5, skin: '#e8b596', skinSh: '#b0705f', skinLi: '#fbd9b6', blush: '#d4604c',
      eye: { sep: 29, a: 12, o: 11, r: 7, col: '#5b7a86', tilt: 0 }, brow: { in: 13, out: 46, up: 23, th: 10, arch: 6, col: '#b98a50' }, nose: { w: 14, tip: 2 }, mouth: { w: 15 } });
    f.ey = 196; f.ny = 230; f.my = 262;
    var s = '', H = '#c89a5c', HS = '#8a6238', HL = '#f0cc8c';
    s += F('M0 480V404C12 356 60 330 120 316L200 306L280 316C340 330 388 356 400 404V480Z', '#3a2f4a', '#231c33', '#7d6f94', { sx: -30 });
    // waistcoat under strain
    s += F('M122 318C104 370 100 430 106 480H300C304 430 298 370 280 318L200 352Z', '#a5512f', '#6d2f24', '#e08a52', { sx: -36, in: G(sprigs(), {}) });
    s += L('M202 352C206 396 206 440 203 480', '#6d2f24', 3);
    [376, 412, 448].forEach(function (y) { s += L('M190 ' + y + 'l-22 -5M216 ' + y + 'l22 -5', '#6d2f24', 2.400) + C(203, y, 7.500, '#8a5c2c') + C(202, y - 1.500, 6, '#edbd6a'); });
    s += L('M210 414C240 440 270 436 288 412', '#8a5c2c', 4.500) + L('M210 413C240 438 270 434 288 410', '#edbd6a', 2.400);
    s += F('M124 310C96 322 76 340 66 362L98 392L86 404L108 480H122C112 420 112 360 132 316Z', '#4a3d5e', '#2b2340', '#9688ae', { sx: -6 });
    s += F('M276 310C304 322 324 340 334 362L302 392L314 404L292 480H280C290 420 288 360 268 316Z', '#403452', '#251d38', null, { sx: -16 });
    // jowls sit on the collar
    s += P('M126 262H276L270 312H132Z', f.skinSh);
    s += F('M120 276C113 298 120 322 140 334L200 348L260 334C280 322 287 298 280 276C262 298 226 304 200 304C174 304 138 298 120 276Z', '#e6ebdc', '#a7bcb1', '#ffffff');
    s += F('M200 336L160 318C150 330 150 352 160 364L200 348L240 364C250 352 250 330 240 318Z', '#2f6d68', '#1b4749', '#6fa99c', { sx: -8, lx: 3, ly: 3 }) + F('M190 332H212V352H190Z', '#397f78', '#1b4749', null, { sx: -7 });
    s += P('M124 194C108 186 106 206 112 222C116 234 126 236 130 230Z', f.skin) + P('M276 194C292 186 294 206 288 222C284 234 274 236 270 230Z', f.skinSh);
    f.overFace = L('M168 276C186 286 216 286 236 275', f.skinSh, 3);
    s += face(f, m);
    // muttonchops
    s += F('M126 150C114 190 116 236 132 262C144 272 156 266 162 254C150 246 144 228 142 206C140 186 138 166 142 150Z', H, HS, HL, { sx: -5, lx: 4, ly: 2, in: L('M130 180C128 212 134 238 146 254', HS, 2.400) });
    s += F('M274 150C286 190 284 236 268 262C256 272 244 266 240 254C252 246 256 228 258 206C260 186 262 166 258 150Z', '#a97b46', HS, null, { sx: -10 });
    s += F('M120 184C104 176 104 156 114 150C106 138 118 126 128 132C136 134 142 146 143 176Z', H, HS, HL, { sx: -6, lx: 3, ly: 3 }) + F('M280 184C296 176 296 156 286 150C294 138 282 126 272 132C264 134 258 146 257 176Z', '#a97b46', HS, null);
    s += L('M136 134C150 104 196 92 236 112M140 140C156 116 196 104 232 120M146 146C162 128 196 116 226 128', H, 3.400);
    // moustache
    s += F('M206 240C190 232 172 240 160 252C152 258 142 254 142 244C130 256 138 272 154 271C178 270 196 262 206 254C216 262 234 270 256 270C272 270 280 256 268 244C268 254 258 258 250 252C238 240 222 232 206 240Z', H, HS, HL, { sx: -3, sy: -7, lx: 2, ly: 3 });
    // hand laid on the waistcoat, a ring for every opinion
    s += F('M60 480C64 446 84 424 112 418L128 480Z', '#4a3d5e', '#2b2340', '#9688ae') + F('M104 420C112 408 124 408 130 414L142 436L128 462L112 460Z', '#e6ebdc', '#a7bcb1', '#ffffff');
    s += F('M122 414C142 400 168 398 186 404C200 402 206 412 198 418C208 418 212 430 202 434C208 438 206 448 196 449C198 456 190 462 180 460C160 466 138 462 124 450Z', f.skin, f.skinSh, f.skinLi, { sx: -5, sy: -8, in: L('M198 418C186 418 174 420 164 424M202 434C188 432 176 434 166 437M196 449C184 446 176 446 168 448', f.skinSh, 2.600) });
    [[180, 411, WAX], [186, 426, '#4d9d93'], [181, 441, '#d6ddd4']].forEach(function (g) { s += R(g[0] - 4, g[1] - 7, 7, 14, '#edbd6a', { rx: 2 }) + C(g[0], g[1], 5.500, '#8a5c2c') + C(g[0] - 0.500, g[1] - 0.500, 4.200, g[2]) + C(g[0] - 2, g[1] - 2, 1.400, '#fff'); });
    return s;
  };
  function sprigs() { var s = '', i, j; for (j = 0; j < 6; j++) for (i = 0; i < 7; i++) { var x = 112 + i * 30 + (j % 2) * 15, y = 340 + j * 26; s += 'M' + x + ' ' + (y - 7) + 'C' + (x + 6) + ' ' + (y - 3) + ' ' + (x + 6) + ' ' + (y + 3) + ' ' + x + ' ' + (y + 7) + 'C' + (x - 6) + ' ' + (y + 3) + ' ' + (x - 6) + ' ' + (y - 3) + ' ' + x + ' ' + (y - 7) + 'Z'; } return P(s, '#d98a4c', { opacity: 0.6 }); }

  WHO.twins = function (m) {
    function one(flip, back) {
      var mm = flip ? function (d) { return mirror(d, 200); } : function (d) { return d; }, k = flip ? -1 : 1, s = '', fs = back;
      var f = mk({ x: 200, t: 108, c: 280, w: 58, j: 50, cw: 19, dx: -7 * k, skin: '#9a6446', skinSh: '#643c34', skinLi: '#cf9468', blush: null,
        eye: { sep: 27, a: 14.500, o: 12.500, r: 8.400, col: '#3a241c', lash: 2, tilt: 3, ink: '#1b1214' }, brow: { in: 11, out: 44, up: 25, th: 7, arch: 6, col: '#1d171c' }, nose: { w: 12, tip: 1 }, mouth: { w: 17, lip: '#8a4640', line: '#3d1c1e' } });
      if (m === 'sly' && flip) f.flip = true;
      var H = '#26212a', HS = '#14131a', HL = '#5a5566';
      s += neck(200, 24, 254, 360, f);
      var bk = s; s = '';
      s += shirt('M160 318L200 346L240 318L256 500H144Z');
      s += F('M192 342H208L212 362L218 520H182L188 362Z', '#2f6d68', '#1b4749', '#6fa99c', { sx: -7 });
      s += F('M42 520C42 420 58 372 108 352C136 340 154 336 164 316C166 372 180 440 194 520Z', '#4a2740', '#2e1730', '#93607e', { sx: -10 });
      s += F('M358 520C358 420 342 372 292 352C264 340 246 336 236 316C234 372 220 440 206 520Z', '#422239', '#27132a', null, { sx: -30 });
      s += F('M163 306C146 316 130 330 122 346L150 376L142 388L192 500C178 430 166 370 163 306Z', '#613653', '#3a1f39', '#b07f9c', { sx: -5 });
      s += F('M237 306C254 316 270 330 278 346L250 376L258 388L208 500C222 430 234 370 237 306Z', '#532d48', '#321a32', null, { sx: -14 });
      // prefect's badge on opposite lapels
      s += T(flip ? 290 : 110, 404, 1, F('M-13 -16H-6V-10H-3V-16H3V-10H6V-16H13V-2H9V14H14V22H-14V14H-9V-2H-13Z', '#d9a75a', '#9a6a34', '#ffdf9e', { lx: 2, ly: 2, sx: -7 }));
      s = bk + T(0, -22, 1, s);
      s += P('M144 190C133 184 131 198 135 212C138 224 144 227 149 222Z', f.skin) + P('M256 190C267 184 269 198 265 212C262 224 256 227 251 222Z', f.skinSh);
      s += face(f, m);
      // tall, square-cut curls with a razored parting
      var hd = mm('M150 178C142 172 138 160 138 142C126 110 128 76 146 62C160 48 178 54 188 48C206 40 226 46 240 54C260 60 272 84 268 112C266 130 262 150 258 178C253 172 250 160 249 148C232 134 214 130 196 132C178 132 162 138 154 148C154 160 153 170 150 178Z');
      s += F(hd, H, HS, HL, { sx: -16, sy: -5, lx: 5, ly: 5, in: L('M156 74q8 -8 14 0M182 66q8 -8 14 0M210 64q8 -7 14 1M236 76q8 -6 12 2M150 98q8 -8 14 0M176 90q8 -8 14 0M204 88q8 -8 14 0M230 98q8 -7 14 1M160 120q8 -8 14 0M188 112q8 -8 14 0M216 112q8 -8 14 0M242 122q8 -7 12 1', '#474252', 3.400) });
      s += L(mm('M166 60C158 84 154 112 154 140'), f.skin, 4);
      return s;
    }
    var a = one(false), b = one(true);
    return T(120, 76, 0.8, b) + T(-44, 82, 0.82, a);
  };

  WHO.tobias = function (m, young) { // young: as he was on the day of the game
    var f = mk({ x: 200, t: 114, c: 294, w: 60, j: 50, cw: 18, dx: 6, skin: '#e0b795', skinSh: '#a37a6b', skinLi: '#f6dcbb', blush: '#c98570',
      eye: { sep: 28, a: 14.500, o: 11.500, r: 8.600, col: '#4f7f73', bags: !young, crow: !young, tilt: -3 }, brow: { in: 12, out: 46, up: 25, th: 8, arch: 4, col: '#34333d', drop: 4 }, nose: { w: 11, hump: 1 }, mouth: { w: 16, closed: true } });
    var H = '#33323e', HS = '#1c1e27', HL = '#68728a', s = '';
    // stubble along the jaw
    if (!young) f.inFace = P('M132 216C142 244 158 256 174 250C188 240 222 240 236 250C250 252 260 240 270 216L272 304H130Z', '#8d8078', { opacity: 0.3 });
    var hb = F('M196 78C142 76 112 116 114 172C115 192 119 208 126 220H272C280 208 285 192 285 172C288 116 254 78 196 78Z', HS);
    s += neck(200, 24, 268, 372, f);
    s += F('M154 334L200 372L246 334L262 480H140Z', '#d5dccb', '#97aaa2', '#f5f7ea', { sx: -22 });
    s += F('M36 480C38 424 54 386 104 366C132 354 150 346 160 330C166 368 180 396 200 408C222 396 236 368 240 330C252 346 270 354 298 366C346 386 362 424 364 480Z', young ? '#3f5068' : '#5f7d82', young ? '#263247' : '#3d575f', young ? '#8a9db8' : '#9dbabb', { sx: -34, in: L('M84 396C74 420 72 450 76 480M316 396C326 420 328 450 324 480', '#3d575f', 3) + L('M160 352C168 384 182 406 200 418C220 406 232 384 240 352', '#3d575f', 3) + L('M120 440h12M120 452h12M268 440h12M268 452h12M150 462h10M240 462h10M196 446h10', '#7c999c', 3) });
    s += F('M160 322C150 328 144 338 142 350L176 384L200 372C182 360 168 342 160 322Z', '#eef1e3', '#b8c5b9', '#ffffff', { sx: -4 }) + F('M240 322C250 328 256 338 258 350L224 384L200 372C218 360 232 342 240 322Z', '#d5dccb', '#97aaa2');
    if (!young) s += T(290, 436, 1, R(-26, -11, 52, 20, '#d5dccb') + R(-26, 6, 52, 3, '#97aaa2') + L('M-18 -1H-4M2 -1H18', '#4c5b60', 3));
    var b = P('M142 206C131 200 129 214 133 228C136 240 142 243 147 238Z', f.skin) + P('M258 206C269 200 271 214 267 228C264 240 258 243 253 238Z', f.skinSh) + face(f, m);
    b += L('M172 152Q200 146 226 152M180 162Q202 157 220 162', f.skinSh, 2);
    b += F('M202 76C144 70 108 114 116 176C117 190 121 204 129 216C135 204 139 194 141 182C150 176 156 164 160 152C166 158 166 166 163 174C184 164 204 150 214 134C224 152 242 168 260 178C261 192 265 206 271 216C280 204 285 190 285 172C288 114 252 80 202 76Z', H, HS, HL, { sx: -16, sy: -3, lx: 5, ly: 5, in: L('M148 108C134 126 128 150 128 184M180 94C164 110 156 130 154 152M224 96C238 112 246 132 248 154', '#525869', 3) + L('M123 180C124 190 126 200 129 208M136 158C132 172 131 182 131 194M277 180C277 190 274 202 271 208M266 156C270 170 271 182 270 194', young ? HL : '#a9b3b0', 3) });
    b += L('M206 80C214 66 226 62 240 66M190 78C184 68 176 64 166 66', H, 4);
    return s + '<g transform="translate(0 16) rotate(4 200 340)">' + hb + b + '</g>';
  };

  WHO.edmund = function (m) {
    var f = mk({ x: 200, t: 94, c: 280, w: 61, j: 57, cw: 25, dx: -6, skin: '#e3b894', skinSh: '#a27264', skinLi: '#fadfba', blush: null,
      eye: { sep: 28, a: 14.500, o: 10.500, r: 8, col: '#4a6f74', tilt: 2, crow: true, lid: 4.600 }, brow: { in: 11, out: 48, up: 22, th: 9, arch: 7, col: '#33241f' }, nose: { w: 11, hump: 2 }, mouth: { w: 17, closed: true } });
    var H = '#4a2f27', HS = '#2a1a1a', HL = '#94674e', s = '';
    s += neck(200, 27, 250, 350, f);
    s += F('M18 480C20 412 40 368 100 346C130 334 150 326 160 310L200 480Z', '#5a2433', '#371423', '#a85c62', { sx: -12 });
    s += F('M382 480C380 412 360 368 300 346C270 334 250 326 240 310L200 480Z', '#4e1e2d', '#2d0f1d', null, { sx: -38 });
    s += F('M150 322L200 344L250 322L244 480H156Z', '#26474b', '#152f34', '#6d9a98', { sx: -26, in: L('M176 380l10 10l-10 10l-10 -10ZM226 380l10 10l-10 10l-10 -10ZM201 404l10 10l-10 10l-10 -10ZM176 430l10 10l-10 10l-10 -10ZM226 430l10 10l-10 10l-10 -10Z', '#4d7f7f', 2) });
    // cravat, folded and pinned
    s += F('M160 292C150 306 148 324 154 338L200 352L246 338C252 324 250 306 240 292C228 306 172 306 160 292Z', '#eef1e3', '#a7bcb1', '#ffffff', { sx: -18, in: L('M160 312C182 324 218 324 242 312M156 326C180 338 220 338 246 326', '#b8c5b9', 3) });
    s += F('M178 336C166 352 164 376 174 396L200 414L228 396C238 376 234 352 222 336C210 346 190 346 178 336Z', '#f5f7ea', '#b0c0b5', '#ffffff', { sx: -16, in: L('M186 350C180 368 182 384 192 398M200 350V404M214 350C220 368 218 384 208 398', '#b8c5b9', 3) });
    s += C(200, 352, 8, '#8a5c2c') + C(199, 351, 6, WAX) + C(197, 349, 2, '#ffc4b0');
    s += F('M160 300C140 312 118 328 106 346C116 372 134 396 156 412C166 436 176 460 184 480H200C182 420 164 360 160 300Z', '#6f3040', '#421a2a', '#c4797a', { sx: -6 });
    s += F('M240 300C260 312 282 328 294 346C284 372 266 396 244 412C234 436 224 460 216 480H200C218 420 236 360 240 300Z', '#5f2737', '#381424', null, { sx: -16 });
    s += P('M294 408L330 398L334 420L298 430Z', '#e6ebdc') + P('M306 404L318 390L328 400Z', '#c3cfbd');
    s += P('M141 184C130 178 128 192 132 206C135 218 141 221 146 216Z', f.skin) + P('M259 184C270 178 272 192 268 206C265 218 259 221 254 216Z', f.skinSh);
    s += face(f, m);
    s += L('M194 272Q200 268 200 262', f.skinSh, 2.400);
    // swept back from a widow's peak, silver only at the temples, as if placed there
    s += F('M208 66C154 56 120 90 127 150C129 164 133 178 140 188C144 174 146 162 148 150C152 134 166 122 182 121L193 130C206 116 240 118 254 150C255 162 257 176 260 188C268 176 273 162 274 148C280 98 254 68 208 66Z', H, HS, HL, { sx: -14, sy: -6, lx: 5, ly: 5, in:
      P('M120 150L140 190C146 172 147 160 149 148C154 132 160 116 162 88C148 104 130 126 120 150Z', '#c3ccc3') + P('M280 150L260 190C256 172 255 160 253 148C248 132 242 116 240 92C254 106 272 126 280 150Z', '#99a8a4') +
      L('M184 76C160 92 150 118 143 170M154 104C142 122 137 142 134 164', '#7f908c', 2.600) + L('M206 74C188 84 178 98 172 116M230 78C216 86 206 100 200 118M250 90C240 98 234 106 230 118', '#74493a', 3) });
    return s;
  };

  // Caissa: light on moving water, very nearly a person
  WHO.caissa = function (m) {
    var s = '', i, y, w, r = rng(7), A = { neutral: [0, 0, 1], happy: [-6, 5, 1.150], sad: [5, -7, 0.8], angry: [-9, 0, 1.050], surprised: [0, 0, 1.300], sly: [-2, 3, 1] }[m];
    var cols = ['#17474a', '#225a57', '#2f6d68', '#55917f', '#96bd9a', '#dfe3a4', GIFT, '#fffbe0'];
    for (i = 0; i < 8; i++) { // nested veils
      var k = 1 - i * 0.105, hw = 150 * k, t = 34 + i * 17, sh = 172 * k;
      s += P('M200 ' + r1(t) + 'C' + [200 + hw * 0.62, t, 200 + hw * 0.7, t + 90, 200 + hw * 0.62, 226, 200 + hw * 0.6, 270, 200 + sh * 0.95, 300, 200 + sh, 480].map(r1).join(' ') + 'H' + r1(200 - sh) + 'C' + [200 - sh * 0.95, 300, 200 - hw * 0.6, 270, 200 - hw * 0.62, 226, 200 - hw * 0.7, t + 90, 200 - hw * 0.62, t, 200, t].map(r1).join(' ') + 'Z', cols[i], { opacity: i === 0 ? 0.35 : i === 1 ? 0.6 : 0.92 });
    }
    // reflections: the lower body breaks into ripples
    for (i = 0; i < 15; i++) { y = 318 + i * 11.500; w = 34 + i * 9 + r() * 22; var x = 200 + (r() - 0.5) * 30; s += P('M' + r1(x - w) + ' ' + y + 'Q' + r1(x) + ' ' + r1(y - 5 - r() * 4) + ' ' + r1(x + w) + ' ' + y + 'Q' + r1(x) + ' ' + r1(y + 4 + r() * 3) + ' ' + r1(x - w) + ' ' + y + 'Z', i % 3 === 0 ? '#0f3a3d' : i % 3 === 1 ? '#fffbe0' : '#2f6d68', { opacity: i % 3 === 1 ? 0.7 : 0.55 }); }
    // the board, rising as sparks
    var n = m === 'sad' ? 9 : m === 'surprised' ? 26 : 17;
    for (i = 0; i < n; i++) { var a = r() * 6.283, q = 118 + r() * 66 * A[2], q2 = 7 + r() * 11, px = 200 + Math.cos(a) * q, py = 175 + Math.sin(a) * q * 0.95; if (py > 330) py -= 210; s += '<rect x="' + r1(-q2 / 2) + '" y="' + r1(-q2 / 2) + '" width="' + r1(q2) + '" height="' + r1(q2) + '" fill="' + (i % 3 ? GIFT : '#fffbe0') + '" opacity="' + r1(0.6 + r() * 0.4) + '" transform="translate(' + r1(px) + ' ' + r1(py) + ') rotate(' + Math.round(45 + (r() - 0.5) * 30) + ')"/>'; }
    // face: closed lids and a breath of brow, nothing more
    var ink = '#7d7a48', ey = 214, eye = function (k) {
      var x = 200 + k * 21;
      if (m === 'surprised') return P('M' + (x - 11) + ' ' + ey + 'Q' + x + ' ' + (ey - 13) + ' ' + (x + 11) + ' ' + ey + 'Q' + x + ' ' + (ey + 11) + ' ' + (x - 11) + ' ' + ey + 'Z', '#2f6d68') + C(x, ey - 1, 3.500, '#fffbe0');
      if (m === 'happy') return L('M' + (x - 11) + ' ' + (ey + 3) + 'Q' + x + ' ' + (ey - 9) + ' ' + (x + 11) + ' ' + (ey + 3), ink, 4);
      if (m === 'angry') return P('M' + (x - k * 11) + ' ' + (ey + 3) + 'L' + (x + k * 12) + ' ' + (ey - 6) + 'Q' + (x + k * 4) + ' ' + (ey + 7) + ' ' + (x - k * 11) + ' ' + (ey + 3) + 'Z', '#2f6d68');
      if (m === 'sly') return P('M' + (x - 11) + ' ' + ey + 'H' + (x + 11) + 'Q' + x + ' ' + (ey + 9) + ' ' + (x - 11) + ' ' + ey + 'Z', '#2f6d68') + C(x + 3, ey + 2, 2.200, '#fffbe0');
      return L('M' + (x - 11) + ' ' + (ey + (m === 'sad' && k < 0 ? 3 : 0)) + 'Q' + x + ' ' + (ey + 9) + ' ' + (x + 11) + ' ' + (ey + (m === 'sad' && k > 0 ? 3 : 0)), ink, 4);
    };
    s += eye(-1) + eye(1);
    var bi = { neutral: -20, happy: -24, sad: -27, angry: -11, surprised: -33, sly: -17 }[m], bo = { neutral: -18, happy: -21, sad: -13, angry: -24, surprised: -29, sly: -21 }[m];
    s += L('M191 ' + (ey + 28) + 'V' + (ey + bi + 10) + 'Q189 ' + (ey + bi) + ' 164 ' + (ey + bo) + 'M209 ' + (ey + bi + 10) + 'Q211 ' + (ey + bi) + ' 236 ' + (ey + bo - (m === 'sly' ? 8 : 0)), '#b3ad6a', 3);
    s += L({ neutral: 'M190 254Q200 257 210 254', happy: 'M185 250Q200 264 215 250', sad: 'M190 258Q200 251 210 258', angry: 'M189 256H211', surprised: 'M200 249Q206 254 200 260Q194 254 200 249', sly: 'M188 255Q202 259 214 248' }[m], ink, 3.600);
    return s;
  };

  var MOODS = { neutral: 1, happy: 1, sad: 1, angry: 1, surprised: 1, sly: 1 };
  function portrait(who, mood) {
    var w = WHO[who] ? who : 'hero', m = MOODS[mood] ? mood : 'neutral';
    BUST = true;
    var body = WHO[w](m);
    BUST = false;
    return svg(400, 480, body, { width: '100%', height: '100%', preserveAspectRatio: 'xMidYMax meet' });
  }

  // ---------- places: shared parts ----------
  function mix(a, b, t) { var o = '#', i, x, y; for (i = 1; i < 7; i += 2) { x = parseInt(a.substr(i, 2), 16); y = parseInt(b.substr(i, 2), 16); o += ('0' + Math.round(x + (y - x) * t).toString(16)).slice(-2); } return o; }
  function pts(a) { return 'M' + a.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z'; }
  // carved strokes circling a light, the linocut signature of every sky
  function gouge(x, y, a, b, step, col, op, seed) {
    var s = '', r = rng(seed || 3), q;
    for (q = a; q < b; q += step) s += '<circle cx="' + x + '" cy="' + y + '" r="' + r1(q) + '" fill="none" stroke="' + col + '" stroke-width="' + r1(1.6 + r() * 1.6) + '" stroke-linecap="round" stroke-dasharray="' + [20 + r() * 60, 30 + r() * 90, 8 + r() * 30, 40 + r() * 120].map(Math.round).join(' ') + '" stroke-dashoffset="' + Math.round(r() * 300) + '" opacity="' + op + '"/>';
    return s;
  }
  function moon(x, y, r) { return C(x, y, r, '#eef1df') + clip('M' + (x - r) + ' ' + y + 'A' + r + ' ' + r + ' 0 1 1 ' + (x + r) + ' ' + y + 'A' + r + ' ' + r + ' 0 1 1 ' + (x - r) + ' ' + y + 'Z', P('M' + (x + r * 0.35) + ' ' + (y - r) + 'C' + [x + r * 0.95, y - r * 0.4, x + r * 0.8, y + r * 0.7, x - r * 0.2, y + r].map(r1).join(' ') + 'H' + (x + r) + 'V' + (y - r) + 'Z', '#c9d8c8') + E(x - r * 0.3, y - r * 0.2, r * 0.24, r * 0.17, '#d6e0cf') + E(x + r * 0.15, y + r * 0.35, r * 0.2, r * 0.13, '#d6e0cf') + E(x - r * 0.45, y + r * 0.35, r * 0.1, r * 0.07, '#d6e0cf')); }
  function sky(x, y, r, o) {
    o = o || {};
    var c = o.cols || ['#0d2b2e', '#123639', '#184346', '#205355', '#2b6564'], s = R(0, 0, 1600, 900, c[0]), i, q = rng(o.seed || 5), k = [15, 9.5, 5.6, 2.9];
    for (i = 0; i < 4; i++) s += C(x, y, r * k[i], c[i + 1]);
    s += gouge(x, y, r * 1.9, 1250, o.step || 26, '#7fb0a6', 0.17, o.seed);
    var st = '';
    for (i = 0; i < (o.stars == null ? 70 : o.stars); i++) { var a = q() * 1600, b = q() * (o.sy || 420), z = 1 + q() * 2.2; if (Math.hypot(a - x, b - y) > r * 2.4) st += 'M' + r1(a - z) + ' ' + r1(b) + 'L' + r1(a) + ' ' + r1(b - z * 1.5) + 'L' + r1(a + z) + ' ' + r1(b) + 'L' + r1(a) + ' ' + r1(b + z * 1.5) + 'Z'; }
    return s + P(st, '#dbe8d8', { opacity: 0.8 }) + moon(x, y, r);
  }
  function cloud(x, y, w, h, col, op) { return P('M' + r1(x - w) + ' ' + y + 'C' + [x - w * 0.6, y - h * 0.5, x - w * 0.45, y - h, x - w * 0.1, y - h * 0.8].map(r1).join(' ') + 'C' + [x + w * 0.1, y - h * 1.3, x + w * 0.45, y - h, x + w * 0.5, y - h * 0.5].map(r1).join(' ') + 'C' + [x + w * 0.7, y - h * 0.5, x + w * 0.85, y - h * 0.1, x + w, y].map(r1).join(' ') + 'C' + [x + w * 0.4, y + h * 0.25, x - w * 0.4, y + h * 0.2, x - w, y].map(r1).join(' ') + 'Z', col, { opacity: op }); }
  function peak(x, y, w, h, base, sh, li) {
    var d = pts([[x - w, y], [x - w * 0.55, y - h * 0.42], [x - w * 0.4, y - h * 0.5], [x - w * 0.12, y - h * 0.9], [x, y - h], [x + w * 0.16, y - h * 0.8], [x + w * 0.4, y - h * 0.52], [x + w * 0.6, y - h * 0.4], [x + w, y]]);
    return P(d, base) + P(pts([[x, y - h], [x + w * 0.16, y - h * 0.8], [x + w * 0.4, y - h * 0.52], [x + w * 0.6, y - h * 0.4], [x + w, y], [x + w * 0.1, y], [x + w * 0.2, y - h * 0.3], [x + w * 0.02, y - h * 0.45], [x + w * 0.1, y - h * 0.66]]), sh) +
      (li ? P(pts([[x, y - h], [x - w * 0.12, y - h * 0.9], [x - w * 0.4, y - h * 0.5], [x - w * 0.55, y - h * 0.42], [x - w * 0.42, y - h * 0.4], [x - w * 0.3, y - h * 0.5], [x - w * 0.2, y - h * 0.46], [x - w * 0.12, y - h * 0.66], [x - w * 0.02, y - h * 0.62]]), li) : '');
  }
  function pine(x, y, h, base, sh, li) {
    var w = h * 0.24, i, l = [], rr = [], n = 5, d;
    for (i = 0; i < n; i++) { var yy = y - h + h * 0.94 * (i + 1) / n, ww = w * (0.32 + 0.68 * (i + 1) / n); l.push([x - ww, yy], [x - ww * 0.45, yy - h * 0.035]); rr.push([x + ww, yy], [x + ww * 0.45, yy - h * 0.035]); }
    d = pts([[x, y - h]].concat(l, [[x - w * 0.12, y - h * 0.07], [x - w * 0.12, y], [x + w * 0.12, y], [x + w * 0.12, y - h * 0.07]], rr.reverse()));
    if (!sh) return d;
    return P(d, base) + P(pts([[x, y - h]].concat([[x + w * 0.05, y]], [[x + w * 0.12, y], [x + w * 0.12, y - h * 0.07]], rr)), sh) + (li ? L(l.filter(function (_, k) { return k % 2 === 0; }).map(function (p) { return 'M' + r1(p[0] + 2) + ' ' + r1(p[1] - 1) + 'L' + r1(p[0] + w * 0.32) + ' ' + r1(p[1] - h * 0.075); }).join(''), li, 2.4) : '');
  }
  function forest(x0, x1, y, hm, seed, col, dep) { var r = rng(seed), d = '', x; for (x = x0; x < x1; x += hm * (0.16 + r() * 0.2)) d += pine(x, y + 6, hm * (0.6 + r() * 0.6)); return P(d + 'M' + x0 + ' ' + y + 'H' + x1 + 'V' + (y + (dep == null ? 60 : dep)) + 'H' + x0 + 'Z', col); }
  function arch(x, y, w, h) { return 'M' + r1(x) + ' ' + r1(y + h) + 'V' + r1(y + w * 0.5) + 'C' + [x, y + w * 0.18, x + w * 0.25, y + w * 0.06, x + w / 2, y - w * 0.1].map(r1).join(' ') + 'C' + [x + w * 0.75, y + w * 0.06, x + w, y + w * 0.18, x + w, y + w * 0.5].map(r1).join(' ') + 'V' + r1(y + h) + 'Z'; }
  function ripples(cx, y0, y1, n, w0, w1, seed, col, op, spread) {
    var r = rng(seed), s = '', i;
    for (i = 0; i < n; i++) { var t = Math.pow((i + r() * 0.8) / n, 1.35), y = y0 + (y1 - y0) * t, w = (w0 + (w1 - w0) * t) * (0.35 + r() * 0.9), x = cx + (r() - 0.5) * (spread || w0) * (0.5 + t), h = 1 + t * 5; s += 'M' + r1(x - w) + ' ' + r1(y) + 'Q' + r1(x - w * 0.2) + ' ' + r1(y - h * 1.6) + ' ' + r1(x + w) + ' ' + r1(y) + 'Q' + r1(x + w * 0.2) + ' ' + r1(y + h * 1.4) + ' ' + r1(x - w) + ' ' + r1(y) + 'Z'; }
    return P(s, col, { opacity: op });
  }
  // the academy, base line y = 0, about 860 wide and 470 high
  function academy(fade, to) {
    var m = function (c) { return fade ? mix(c, to || LAKE, fade) : c; }, wall = m('#2d5b5b'), wsh = m('#173b3f'), wli = m('#8fbdb0'), roof = m('#15363b'), rli = m('#3f7572'), s = '', lit = '', dark = '', r = rng(11);
    function wins(x, w, y, n, ww, hh, p) { for (var i = 0; i < n; i++) { var a = arch(x + w * (i + 0.5) / n - ww / 2, y, ww, hh); if (r() < p) lit += a; else dark += a; } }
    function block(x, w, h) { return R(x, -h, w, h, wall) + R(x + w * 0.74, -h, w * 0.26, h, wsh) + R(x, -h, 3, h, wli); }
    function gable(x, w, y, h) { return P(pts([[x - 8, y], [x + w / 2, y - h], [x + w + 8, y]]), wall) + P(pts([[x + w / 2, y - h], [x + w + 8, y], [x + w * 0.62, y]]), wsh) + L('M' + (x - 8) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - h), wli, 4) + L('M' + (x + w / 2) + ' ' + (y - h) + 'L' + (x + w + 8) + ' ' + y, roof, 5); }
    function spire(x, w, y, h) { return P(pts([[x - 7, y], [x + w / 2, y - h], [x + w + 7, y]]), roof) + P(pts([[x - 7, y], [x + w / 2, y - h], [x + w * 0.36, y]]), rli) + L('M' + (x + w / 2) + ' ' + (y - h) + 'v-16', roof, 3); }
    function battle(x, w, y) { var d = '', l = '', n = 5, i, u = (w + 10) / (n * 2 - 1); for (i = 0; i < n; i++) { d += 'M' + r1(x - 5 + i * 2 * u) + ' ' + (y + 1) + 'v-15h' + r1(u) + 'v15Z'; l += 'M' + r1(x - 5 + i * 2 * u) + ' ' + (y - 14) + 'h' + r1(u) + 'v2.500h-' + r1(u) + 'Z'; } return R(x - 5, y, w + 10, 12, wall) + P(d, wall) + P(l, wli) + R(x + w * 0.74, y - 11, w * 0.26 + 5, 23, wsh) + R(x - 5, y + 9, w + 10, 5, roof); }
    // long roofs and chimneys
    [-268, -170, 96, 205].forEach(function (x) { s += R(x, -262, 17, 60, wall) + R(x + 11, -262, 6, 60, wsh) + R(x - 3, -266, 23, 6, roof); });
    s += P('M-330 -165L-300 -232H-40V-165Z', roof) + P('M-330 -165L-300 -232H-288L-310 -165Z', rli) + P('M40 -165V-232H290L322 -165Z', roof);
    s += L('M-300 -232H-40M40 -232H290', rli, 3);
    s += block(-320, 280, 168) + block(40, 275, 168);
    wins(-310, 190, -146, 6, 15, 36, 0.62); wins(-310, 190, -78, 6, 15, 40, 0.5); wins(52, 250, -146, 8, 15, 36, 0.5); wins(52, 250, -78, 8, 15, 40, 0.7);
    [-250, -150, 90, 200].forEach(function (x) { s += gable(x, 46, -168, 48); lit += arch(x + 16, -188, 13, 22); });
    // end towers: a rook at each corner
    s += block(-396, 82, 238) + battle(-396, 82, -246) + block(312, 82, 252) + spire(312, 82, -252, 118);
    wins(-388, 66, -212, 2, 13, 34, 1); wins(-388, 66, -130, 2, 13, 34, 0.5); wins(-388, 66, -66, 2, 13, 34, 0.5); wins(320, 60, -222, 2, 13, 34, 0.5); wins(320, 60, -140, 2, 13, 34, 1); wins(320, 60, -70, 2, 13, 34, 0.5);
    // chapel gable and the clock tower
    s += block(-118, 74, 214) + gable(-118, 74, -214, 78); lit += arch(-96, -204, 30, 82);
    s += block(-48, 96, 342) + spire(-48, 96, -342, 158) + spire(-52, 18, -342, 62) + spire(34, 18, -342, 62) + R(-53, -262, 106, 7, roof) + R(-53, -265, 106, 3, wli);
    lit += arch(-27, -240, 16, 60) + arch(-6, -240, 16, 60); dark += arch(15, -240, 16, 60);
    s += C(0, -300, 27, roof) + C(0, -300, 22, m('#f3d79a')) + L('M0 -300V-315M0 -300L10 -293', '#15302f', 3.5);
    s += P(arch(-26, -96, 52, 96), roof) + P(arch(-19, -84, 38, 84), m('#d98a44')) + P('M0 -90V0H19V-60C19 -76 10 -84 0 -90Z', m('#a85f30'));
    return s + P(dark, m('#0f2c30')) + P(lit, m('#f0b45f')) ;
  }
  function chess(t, x, y, s, base, sh, li) { var d = PIECE[t].d, b = ''; if (PIECE[t].balls) PIECE[t].balls.forEach(function (q) { b += C(q[0], q[1], q[2], base); }); return T(x - 50 * s, y - 92 * s, s, b + P(d, base) + clip(d, P(d + shift(d, -11, -1), sh, { 'fill-rule': 'evenodd' }) + (li ? P(d + shift(d, 4, 2), li, { 'fill-rule': 'evenodd' }) : ''))); }
  // floors in one-point perspective
  function checker(vx, hy, y0, y1, size, a, b, d) {
    var s = '', k, c, ys = [], n = 0, y; d = d || 0.22;
    for (k = 0; k < 60; k++) { y = hy + (y1 - hy) / (1 + k * d); if (y < y0) { ys.push(y0); break; } ys.push(y); }
    for (k = 0; k < ys.length - 1; k++) { var f0 = (ys[k] - hy) / (y1 - hy), f1 = (ys[k + 1] - hy) / (y1 - hy); n = Math.min(26, Math.ceil(850 / size / f1)); for (c = -n; c < n; c++) if ((c + k + 200) % 2 === 0) s += pts([[vx + c * size * f0, ys[k]], [vx + (c + 1) * size * f0, ys[k]], [vx + (c + 1) * size * f1, ys[k + 1]], [vx + c * size * f1, ys[k + 1]]]); }
    return R(0, y0, 1600, y1 - y0, a) + P(s, b);
  }
  function boards(vx, hy, y0, y1, size, a, line) {
    var s = '', c, f = (y0 - hy) / (y1 - hy), r = rng(4), e = '';
    for (c = -40; c <= 40; c++) { s += 'M' + r1(vx + c * size) + ' ' + y1 + 'L' + r1(vx + c * size * f) + ' ' + y0; var t = r(); t = f + (1 - f) * t * t; e += 'M' + r1(vx + c * size * t) + ' ' + r1(hy + (y1 - hy) * t) + 'H' + r1(vx + (c + 1) * size * t); }
    return R(0, y0, 1600, y1 - y0, a) + '<path d="' + s + e + '" stroke="' + line + '" stroke-width="2.500" fill="none"/>';
  }
  function glow(x, y, r, col, k) { k = k || 1; return C(x, y, r, col || LAMP, { opacity: 0.07 * k }) + C(x, y, r * 0.68, col || LAMP, { opacity: 0.09 * k }) + C(x, y, r * 0.4, col || LAMP, { opacity: 0.13 * k }); }
  // a window full of night
  function nightWin(d, x, y, w, h, o) {
    o = o || {};
    var fr = o.frame || '#5b4534', fs = o.frameSh || '#33271f', fl = o.frameLi || '#a5825a', mx = o.mx == null ? x + w * 0.32 : o.mx, my = o.my == null ? y + h * 0.28 : o.my, mr = o.mr || Math.min(w, h) * 0.13, s = '', i;
    s += L(d, fs, 26) + L(shift(d, -1.5, -1.5), fr, 18) + L(shift(d, -5, -4), fl, 2.4);
    var b = R(x - 5, y - 40, w + 10, h + 45, '#1b4b50') + C(mx, my, mr * 5, '#235a5d') + C(mx, my, mr * 2.8, '#30706f') + gouge(mx, my, mr * 1.7, Math.max(w, h) * 1.1, 17, '#8fbdb0', 0.22, 6) + moon(mx, my, mr);
    b += peak(x + w * 0.2, y + h * 0.8, w * 0.5, h * 0.26, '#1c484c', '#143a3f', '#3a7672') + peak(x + w * 0.8, y + h * 0.8, w * 0.55, h * 0.34, '#194247', '#113439', '#33706c') + R(x - 5, y + h * 0.78, w + 10, h, '#2a6763') + ripples(mx, y + h * 0.8, y + h, 9, w * 0.05, w * 0.18, 3, '#dfe9d6', 0.75, w * 0.1) + (o.pines === false ? '' : forest(x - 10, x + w * 0.45, y + h, h * 0.24, 9, '#0f2f32'));
    s += clip(d, b);
    var bar = ''; for (i = 1; i < (o.nx || 2); i++) bar += 'M' + r1(x + w * i / (o.nx || 2)) + ' ' + (y - 40) + 'V' + (y + h); for (i = 1; i < (o.ny || 3); i++) bar += 'M' + x + ' ' + r1(y + h * i / (o.ny || 3)) + 'H' + (x + w);
    s += clip(d, L(bar, fs, 9) + L(shift(bar, -2, -1.5), fr, 5));
    return s;
  }
  function beam(a, op) { return P(pts(a), '#cfe6d6', { opacity: op || 0.1 }); }
  var SPINES = ['#7b3246', '#2f6d68', '#a5512f', '#d6cfae', '#26474b', '#8a6238', '#4a3d5e', '#5e7f86', '#3f5a3c', '#b9743a'];
  function shelf(x, y, w, h, rows, seed, o) {
    o = o || {};
    var r = rng(seed), s = R(x, y, w, h, o.in || '#1d2422'), i, rh = h / rows, by = {}, k, wd = o.wood || '#5a3f2c', ws = o.sh || '#35261d', wl = o.li || '#a07850', dim = o.dim || 0, hi = '';
    for (i = 0; i < rows; i++) {
      var px = x + 12, base = y + rh * (i + 1) - 9;
      while (px < x + w - 20) {
        var bw = 9 + r() * 15, bh = rh * (0.52 + r() * 0.3), c = SPINES[Math.floor(r() * SPINES.length)];
        if (o.boxes) { bw = 44 + r() * 26; bh = rh * (0.5 + r() * 0.22); c = ['#8d7a58', '#75684e', '#9b8a66', '#5f6a5c'][Math.floor(r() * 4)]; }
        if (px + bw > x + w - 10) break;
        if (r() < 0.06 && !o.boxes) { px += bw * 1.6; continue; }
        by[c] = (by[c] || '') + 'M' + r1(px) + ' ' + r1(base) + 'v-' + r1(bh) + 'h' + r1(bw - 1.500) + 'v' + r1(bh) + 'Z';
        if (o.boxes) hi += 'M' + r1(px + bw * 0.3) + ' ' + r1(base - bh * 0.62) + 'h' + r1(bw * 0.36) + 'v' + r1(bh * 0.24) + 'h-' + r1(bw * 0.36) + 'Z';
        else hi += 'M' + r1(px + 1.500) + ' ' + r1(base - bh * 0.82) + 'h' + r1(bw - 4.500) + 'v3h-' + r1(bw - 4.500) + 'Z';
        px += bw + (o.boxes ? 5 : 0.6);
      }
    }
    for (k in by) s += P(by[k], dim ? mix(k, '#16302f', dim) : k);
    s += P(hi, dim ? mix('#d9c08a', '#16302f', dim + 0.15) : '#d9c08a', { opacity: 0.75 });
    for (i = 0; i <= rows; i++) s += R(x, y + rh * i - 8, w, 10, wd) + R(x, y + rh * i + 2, w, 5, '#000', { opacity: 0.28 }) + R(x, y + rh * i - 8, w, 2, wl);
    return s + R(x - 6, y - 14, 14, h + 18, wd) + R(x - 6, y - 14, 3, h + 18, wl) + R(x + w - 8, y - 14, 14, h + 18, ws);
  }
  function chair(x, y, s, a, b, c) { return T(x, y, s, P('M-34 0L-30 -92H-22L-24 0ZM24 0L22 -92H30L34 0Z', b) + F('M-38 -92L-44 -214C-44 -226 -36 -232 -26 -232H26C36 -232 44 -226 44 -214L38 -92Z', a, b, c, { sx: -14 }) + P('M-26 -112L-30 -204H-14L-13 -112ZM-6 -112V-204H6V-112ZM13 -112L14 -204H30L26 -112Z', '#0c2224', { opacity: 0.55 }) + F('M-46 -96H46L52 -78H-52Z', a, b, c, { sx: -20 })); }
  function table(x, y, w, h, a, b, c) { return P(pts([[x - w * 0.44, y], [x - w * 0.42, y + h], [x - w * 0.36, y + h], [x - w * 0.36, y]]), b) + P(pts([[x + w * 0.36, y], [x + w * 0.36, y + h], [x + w * 0.42, y + h], [x + w * 0.44, y]]), b) + R(x - w * 0.46, y, w * 0.92, h * 0.16, b) + P(pts([[x - w * 0.44, y - h * 0.2], [x + w * 0.44, y - h * 0.2], [x + w * 0.5, y], [x - w * 0.5, y]]), a) + L('M' + r1(x - w * 0.44) + ' ' + r1(y - h * 0.2) + 'L' + r1(x - w * 0.5) + ' ' + r1(y) + 'H' + r1(x + w * 0.5), c, 3); }
  // a chessboard lying on a table, seen at a low angle
  function board(x, y, w, d, men) {
    var s = '', i, j, X = function (u, v) { return x + (u - 0.5) * w * (0.8 + 0.2 * v); }, Y = function (v) { return y - d + d * v; }, dk = '';
    s += P(pts([[X(-0.05, 0) - 2, Y(0) - 3], [X(1.05, 0) + 2, Y(0) - 3], [X(1.05, 1) + 2, Y(1) + 3], [X(-0.05, 1) - 2, Y(1) + 3]]), '#6b4a35') + P(pts([[X(-0.05, 1) - 2, Y(1) + 3], [X(1.05, 1) + 2, Y(1) + 3], [X(1.05, 1), Y(1) + 11], [X(-0.05, 1), Y(1) + 11]]), '#33241b') + P(pts([[X(0, 0), Y(0)], [X(1, 0), Y(0)], [X(1, 1), Y(1)], [X(0, 1), Y(1)]]), '#dfe6cf');
    for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) if ((i + j) % 2) dk += pts([[X(i / 8, j / 8), Y(j / 8)], [X((i + 1) / 8, j / 8), Y(j / 8)], [X((i + 1) / 8, (j + 1) / 8), Y((j + 1) / 8)], [X(i / 8, (j + 1) / 8), Y((j + 1) / 8)]]);
    s += P(dk, '#5f948a');
    (men || []).sort(function (a, b) { return a[2] - b[2]; }).forEach(function (m) { var v = (m[2] + 0.75) / 8, q = w / 8 / 62 * (0.85 + 0.15 * v), wt = m[0] === m[0].toUpperCase(); s += E(X((m[1] + 0.5) / 8, v) + q * 10, Y(v), q * 34, q * 9, '#0c2224', { opacity: 0.4 }) + chess(m[0].toUpperCase(), X((m[1] + 0.5) / 8, v), Y(v), q, wt ? '#f2f4e4' : '#1b3a3a', wt ? '#b3c4b7' : '#0c2022', wt ? null : '#7fa69c'); });
    return s;
  }
  var MEN = [['r', 0, 0], ['k', 4, 0], ['r', 7, 0], ['p', 1, 1], ['p', 5, 1], ['p', 6, 1], ['n', 2, 2], ['b', 4, 3], ['P', 3, 4], ['N', 5, 5], ['P', 0, 6], ['P', 6, 6], ['R', 0, 7], ['Q', 3, 7], ['K', 6, 7]];
  function lamp(x, y, s, shade, k) { return glow(x, y - 40 * s, 230 * s, LAMP, k) + T(x, y, s, F('M-22 0C-22 -8 -8 -8 -5 -14V-52H5V-14C8 -8 22 -8 22 0Z', '#b5803f', '#6f4a22', '#f0c778', { sx: -5 }) + P('M-30 -52L-18 -92H18L30 -52Z', shade || '#f0b45f') + P('M10 -92H18L30 -52H14Z', '#000', { opacity: 0.2 }) + P('M-30 -52L-18 -92H-13L-23 -52Z', '#fff', { opacity: 0.35 }) + E(0, -52, 29, 4, '#ffe2a8')); }
  function books(x, y, s, n, seed) { var r = rng(seed), o = '', i, yy = 0; for (i = 0; i < n; i++) { var w = 70 + r() * 30, h = 11 + r() * 8, c = SPINES[Math.floor(r() * 8)], d = (r() - 0.5) * 14; yy -= h; o += R(d - w / 2, yy, w, h, c) + R(d - w / 2, yy, w, 2, '#fff', { opacity: 0.25 }) + R(d + w * 0.2, yy, w * 0.3, h, '#000', { opacity: 0.25 }) + R(d - w * 0.36, yy + 3, 4, h - 5, '#d9c08a'); } return T(x, y, s, o); }
  // someone small, seen from behind, with everything they own
  function traveller(x, y, s) {
    return T(x, y, s, E(8, 0, 34, 5, '#08201f', { opacity: 0.6 }) + P('M-11 -34L-12 -3H-19V1H-3L-1 -34ZM3 -34L5 1H20V-3H12L13 -34Z', '#0e2325') + F('M-15 -90C-24 -84 -27 -66 -28 -30C-14 -24 14 -24 28 -30C27 -66 24 -84 15 -90Z', '#2f655b', '#173c3b', '#a9d0c0', { sx: -12, sy: 0, lx: 3, ly: 2 }) + L('M0 -84V-28', '#173c3b', 1.6) +
      F('M-26 -68C-31 -54 -33 -42 -32 -32L-25 -31L-20 -62Z', '#2f655b', '#173c3b', '#a9d0c0', { sx: -4, lx: 2, ly: 1 }) + F('M22 -72C28 -56 31 -44 31 -32L24 -31L19 -62Z', '#24524d', '#143433', null) +
      F('M0 -124C-15 -124 -20 -112 -19 -100C-19 -92 -21 -86 -25 -82C-15 -79 15 -79 25 -82C21 -86 19 -92 19 -100C20 -112 15 -124 0 -124Z', '#2d2c39', '#15161f', '#8b97a8', { sx: -9, sy: -2, lx: 2.500, ly: 2 }) +
      T(-32, -30, 1, F('M-24 4H20V34H-24Z', '#a5512f', '#6d2f24', '#e9a06a', { sx: -8, sy: -4, lx: 2, ly: 2 }) + L('M-9 4C-9 -5 5 -5 5 4', '#d9a05f', 3) + R(-16, 4, 4, 30, '#6d2f24') + R(8, 4, 4, 30, '#5a251d')));
  }
  function curtain(x, w, h, a, b, c, flip) { var d = 'M0 0H' + w + 'C' + [w * 0.96, h * 0.3, w * 0.7, h * 0.5, w * 0.42, h * 0.66].map(r1).join(' ') + 'C' + [w * 0.5, h * 0.8, w * 0.52, h * 0.9, w * 0.5, h].map(r1).join(' ') + 'H0Z', i, f = ''; for (i = 1; i < 5; i++) f += 'M' + r1(w * i / 5) + ' 0C' + [w * i / 5.1, h * 0.35, w * i / 8, h * 0.5, w * i / 12.500, h * 0.66].map(r1).join(' ') + 'L' + r1(w * i / 10.500) + ' ' + h; return '<g transform="translate(' + x + ' 0)' + (flip ? ' scale(-1 1)' : '') + '">' + P(d, flip ? b : a) + L(f, flip ? mix(b, '#000000', 0.3) : b, 12) + (flip ? '' : L(shift(f, -9, 0), c, 3)) + R(0, h * 0.645, w * 0.45, 13, '#d9a75a') + '</g>'; }

  // ---------- places ----------
  var BG = {};
  BG.title = function () {
    var s = sky(610, 190, 62, { stars: 90, sy: 380 }), i;
    s += cloud(1130, 215, 230, 34, '#2b6564', 0.7) + cloud(260, 300, 200, 28, '#235a5a', 0.8) + cloud(690, 262, 150, 15, '#8fb8ab', 0.35);
    s += peak(170, 560, 420, 300, '#28605f', '#1f5152', '#548f86') + peak(1420, 560, 460, 340, '#26595a', '#1c4a4d', '#4c857e') + peak(1090, 560, 340, 210, '#235456', '#1a4649', null) + peak(480, 560, 330, 190, '#225355', '#1a4649', null);
    s += forest(-20, 1640, 530, 62, 21, '#1b484b');
    s += P('M330 560C400 500 520 492 620 484H1000C1100 492 1210 510 1290 560Z', '#143d41');
    s += T(806, 492, 0.94, academy(0.08, '#2b6564'));
    s += forest(330, 520, 530, 66, 31, '#123539', 8) + forest(1105, 1300, 532, 74, 32, '#0f3034', 8) + forest(560, 740, 528, 26, 33, '#123539', 8) + forest(870, 1080, 528, 28, 36, '#0f3034', 8) + P('M250 556C300 532 420 524 560 524L770 522H850L1060 524C1200 524 1330 532 1380 556C1200 566 420 566 250 556Z', '#0f3034') + P('M782 492H832L852 556H764Z', '#6d8f84') + P('M816 492H832L852 556H822Z', '#47706a') + L('M250 556C420 566 1200 566 1380 556', '#5d9c90', 2.500);
    // the lake
    s += R(0, 548, 1600, 360, '#1a4c50') + P('M0 548H1600V562C1200 570 400 570 0 562Z', '#3a7772', { opacity: 0.6 });
    s += clip('M0 552H1600V900H0Z', '<g transform="translate(806 552) scale(0.940 -0.550)" opacity="0.420">' + academy(0.35, '#1a4c50') + '</g>');
    s += ripples(800, 556, 905, 60, 130, 420, 12, '#123b40', 0.75, 1500) + ripples(800, 560, 905, 34, 60, 220, 14, '#3b7a74', 0.6, 1500) + ripples(610, 560, 905, 44, 30, 120, 15, '#dbe8d6', 0.72, 46);
    s += ripples(806, 556, 680, 16, 12, 34, 16, '#f0b45f', 0.75, 230);
    // one square of light that nothing on the shore is casting
    s += E(792, 706, 128, 34, GIFT, { opacity: 0.1 }) + E(792, 706, 94, 24, GIFT, { opacity: 0.16 }) + P('M750 690H844L858 723H732Z', GIFT) + P('M750 690H844L845.500 693.500H748.500Z', '#fffce4') + L('M718 700H742M846 709H882M726 716H756', '#1a4c50', 2.600) + ripples(795, 728, 772, 7, 40, 26, 8, GIFT, 0.75, 14);
    // near shore, jetty, traveller
    s += P('M1600 740C1430 752 1300 800 1190 830C1100 852 1040 876 1010 900H1600Z', '#0f3134') + P('M0 800C120 796 270 820 380 850C440 868 480 884 500 900H0Z', '#0f3134') + L('M1600 740C1430 752 1300 800 1190 830C1100 852 1040 876 1010 900', '#3b7a74', 3) + L('M0 800C120 796 270 820 380 850C440 868 480 884 500 900', '#3b7a74', 3);
    s += P('M930 900L968 786H1040L1130 900Z', '#3f5a55') + P('M1040 786L1130 900H1160L1052 786Z', '#0c2426') + L('M968 786L930 900', '#a9c8bd', 3);
    for (i = 0; i < 6; i++) { var y = 794 + i * i * 3.400 + i * 6; s += L('M' + r1(968 - (y - 786) * 0.333) + ' ' + r1(y) + 'H' + r1(1040 + (y - 786) * 0.79), '#223f3e', 3); }
    s += R(958, 768, 11, 56, '#33504c') + R(958, 768, 3, 56, '#a9c8bd') + R(1040, 768, 11, 56, '#1b3a3a');
    s += traveller(1006, 822, 1.06);
    s += pine(70, 930, 560, '#0c282b', '#081d20', '#2f6d68') + pine(230, 930, 380, '#0e2d30', '#092124', '#2f6d68') + pine(1530, 930, 640, '#0b2528', '#071b1e', '#285f5b') + pine(1370, 930, 400, '#0d2b2e', '#081f22', '#285f5b');
    return s;
  };
  BG.lake = function () {
    var s = sky(560, 170, 56, { stars: 80, seed: 8 }), i;
    s += cloud(1050, 230, 260, 30, '#2b6564', 0.7) + cloud(560, 226, 170, 16, '#8fb8ab', 0.35);
    s += peak(300, 500, 420, 240, '#26595a', '#1d4d4f', '#4c857e') + peak(900, 500, 460, 180, '#235456', '#1b484a', null) + peak(1370, 500, 420, 290, '#26595a', '#1c4a4d', '#4c857e');
    s += forest(-20, 1640, 484, 44, 22, '#1b484b') + T(1010, 482, 0.4, academy(0.3, '#2b6564')) + forest(800, 1240, 494, 22, 25, '#153d41');
    s += R(0, 494, 1600, 410, '#1a4c50') + P('M0 494H1600V506C1200 514 400 514 0 506Z', '#3a7772', { opacity: 0.6 });
    s += ripples(800, 502, 905, 66, 120, 420, 12, '#123b40', 0.75, 1500) + ripples(800, 504, 905, 40, 50, 220, 14, '#3b7a74', 0.6, 1500) + ripples(560, 504, 905, 54, 26, 120, 15, '#dbe8d6', 0.78, 40) + ripples(1010, 500, 590, 14, 10, 30, 16, '#f0b45f', 0.7, 150);
    // moored rowing boat
    s += E(900, 690, 150, 14, '#0c2a2d', { opacity: 0.7 }) + F('M756 640C780 684 830 694 900 694C968 694 1010 682 1032 634C1010 648 960 654 896 654C830 654 784 650 756 640Z', '#7a4a33', '#43281f', '#cf9866', { sx: -10, sy: -18 }) + P('M756 640C784 630 840 628 896 628C960 628 1006 628 1032 634C1010 648 960 654 896 654C830 654 784 650 756 640Z', '#2b1c18') + P('M838 632H866L870 652H836ZM930 630H956L958 652H928Z', '#8a5a3e') + L('M812 616L1010 668', '#b88a5c', 6);
    // jetty
    s += P('M560 900L690 704H770L800 900Z', '#4a625b') + L('M690 704L560 900', '#c3d9cb', 4) + P('M770 704L800 900H830L782 704Z', '#0c2426');
    for (i = 0; i < 9; i++) { var y = 712 + i * i * 2 + i * 5.500; s += L('M' + r1(690 - (y - 704) * 0.663) + ' ' + r1(y) + 'H' + r1(770 + (y - 704) * 0.153), '#263f3d', 3); }
    [[676, 672, 1], [772, 672, 1], [598, 752, 1.600], [796, 752, 1.600]].forEach(function (p) { s += R(p[0], p[1], 13 * p[2], 74 * p[2], '#3b534e') + R(p[0], p[1], 3 * p[2], 74 * p[2], '#c3d9cb') + R(p[0] + 8 * p[2], p[1], 5 * p[2], 74 * p[2], '#172f2f'); });
    s += L('M784 690C800 720 780 672 762 646', '#c9b48a', 3);
    s += P('M1600 700C1400 740 1240 800 1120 900H1600Z', '#0f3134') + L('M1600 700C1400 740 1240 800 1120 900', '#3b7a74', 3) + P('M0 760C160 770 330 820 430 900H0Z', '#0f3134') + L('M0 760C160 770 330 820 430 900', '#3b7a74', 3);
    var r = rng(5), re = ''; for (i = 0; i < 40; i++) { var x = i < 22 ? 40 + r() * 330 : 1230 + r() * 340, b = i < 22 ? 800 + x * 0.24 : 1010 - (x - 1100) * 0.55, h = 70 + r() * 110; re += 'M' + r1(x) + ' ' + r1(b + 30) + 'Q' + r1(x + 4) + ' ' + r1(b - h * 0.5) + ' ' + r1(x + 10 + r() * 14) + ' ' + r1(b - h); }
    s += L(re, '#2f6d68', 4) + pine(90, 930, 700, '#0c282b', '#081d20', '#2f6d68') + pine(1520, 930, 560, '#0b2528', '#071b1e', '#285f5b');
    return s;
  };
  BG.gates = function () {
    var s = sky(560, 160, 60, { stars: 60, seed: 14 }), i, x;
    s += cloud(1080, 180, 240, 34, '#2b6564', 0.7);
    s += peak(220, 560, 420, 260, '#26595a', '#1d4d4f', '#4c857e') + peak(1400, 560, 420, 300, '#26595a', '#1c4a4d', '#4c857e') + forest(-20, 1640, 560, 100, 41, '#1b484b');
    s += R(0, 590, 1600, 310, '#1c4a48') + P('M0 600C300 570 500 580 800 580C1100 580 1300 570 1600 600V640H0Z', '#235653');
    s += T(800, 590, 0.86, academy(0.06, '#2b6564')) + forest(240, 480, 604, 80, 42, '#123a3c') + forest(1130, 1380, 604, 90, 43, '#103538');
    s += P('M776 590H826C850 660 940 760 1120 900H480C660 760 750 660 776 590Z', '#6d8f84') + P('M812 590H826C850 660 940 760 1120 900H940C850 760 820 660 812 590Z', '#4b7068') + ripples(790, 610, 900, 26, 14, 120, 9, '#a9c8bd', 0.5, 60) + E(800, 598, 60, 9, '#f0b45f', { opacity: 0.5 });
    // iron gates, standing open
    function leaf(k) { var o = '', j, u; for (j = 0; j <= 7; j++) { u = j / 7; var X = 800 + k * (330 - u * 150), top = 420 - Math.sin(u * 1.500) * 74, bot = 800 - u * 68; o += 'M' + r1(X) + ' ' + r1(bot) + 'V' + r1(top) + 'l-5 -14l5 -16l5 16l-5 14'; } o += 'M' + (800 + k * 330) + ' 470L' + (800 + k * 180) + ' 452M' + (800 + k * 330) + ' 640L' + (800 + k * 180) + ' 604M' + (800 + k * 330) + ' 780L' + (800 + k * 180) + ' 716M' + (800 + k * 330) + ' 420C' + (800 + k * 280) + ' 392 ' + (800 + k * 230) + ' 360 ' + (800 + k * 180) + ' 346'; return L(o, '#0a2224', 7) + '<g transform="translate(-2.500 -1)">' + L(o, '#53857c', 1.600) + '</g>' + '<g transform="translate(' + (800 + k * 255) + ' 590) scale(' + -k + ' 1)">' + chess('N', 0, 0, 1.05, '#0a2224', '#061a1c', '#53857c') + '</g>'; }
    s += leaf(-1) + leaf(1);
    [[-1, 356], [1, 1244]].forEach(function (p) { var X = p[1]; s += F('M' + (X - 62) + ' 860V330H' + (X + 62) + 'V860Z', '#47706a', '#22484a', '#b9d3c5', { sx: -38, sy: 0, in: L('M' + (X - 62) + ' 420h124M' + (X - 62) + ' 510h124M' + (X - 62) + ' 600h124M' + (X - 62) + ' 690h124M' + (X - 62) + ' 780h124M' + (X - 10) + ' 330v90M' + (X + 20) + ' 420v90M' + (X - 14) + ' 510v90M' + (X + 16) + ' 600v90M' + (X - 10) + ' 690v90', '#2c5452', 3) }) + F('M' + (X - 78) + ' 332V300H' + (X + 78) + 'V332Z', '#5a857c', '#2a5251', '#d3e4d6', { sx: -46, sy: -10 }) + F('M' + (X - 76) + ' 900V840H' + (X + 76) + 'V900Z', '#47706a', '#22484a', '#b9d3c5', { sx: -46, sy: 0 }) + chess('R', X, 304, 1.65, '#6c978c', '#2f5a58', '#dcebdd'); });
    s += P('M0 900V560H294V900ZM1306 900V560H1600V900Z', '#1c4244') + P('M0 548H294V566H0ZM1306 548H1600V566H1306Z', '#47706a') + R(0, 548, 294, 3, '#b9d3c5') + R(1306, 548, 294, 3, '#7fa69c') + L('M0 640H294M0 730H294M0 820H294M80 566V640M200 566V640M140 640V730M250 640V730M60 730V820M190 730V820M1306 640H1600M1306 730H1600M1306 820H1600M1380 566V640M1500 566V640M1440 640V730M1360 730V820M1520 730V820', '#15373a', 3);
    s += pine(110, 930, 640, '#0c282b', '#081d20', '#2f6d68') + pine(1510, 930, 700, '#0b2528', '#071b1e', '#285f5b');
    return s;
  };
  BG.train = function () {
    // compartment, looking out: the lake slides past
    var s = R(0, 0, 1600, 900, '#4a3428'), d = 'M430 150C430 120 446 104 476 104H1124C1154 104 1170 120 1170 150V540H430Z', b, i;
    s += R(0, 0, 1600, 80, '#2c211c') + R(0, 80, 1600, 8, '#a07850');
    b = '<g transform="translate(0 -60)">' + sky(640, 250, 48, { stars: 40, sy: 400, seed: 19 }) + cloud(960, 330, 200, 22, '#2b6564', 0.8) + peak(560, 560, 300, 190, '#26595a', '#1d4d4f', '#4c857e') + peak(1010, 560, 330, 240, '#26595a', '#1c4a4d', '#4c857e') + forest(400, 1200, 530, 36, 23, '#1b484b') + T(940, 534, 0.2, academy(0.25, '#2b6564')) + R(400, 536, 800, 90, '#2a6763') + ripples(640, 540, 600, 18, 20, 60, 6, '#dbe8d6', 0.8, 24) + ripples(800, 540, 600, 24, 60, 140, 7, '#1a4c50', 0.8, 700) + '</g>' + pine(478, 570, 250, '#0f3134', '#0a2427', '#2f6d68') + pine(1090, 570, 300, '#0f3134', '#0a2427', '#2f6d68') + pine(1010, 580, 160, '#0f3134', '#0a2427', '#2f6d68');
    s += L(d, '#2c1f19', 46) + L(shift(d, -2, -2), '#7a563a', 32) + L(shift(d, -14, -10), '#c79a68', 3) + clip(d, b + P('M430 540L620 104H700L510 540ZM740 540L930 104H956L766 540Z', '#dbe8d6', { opacity: 0.07 })) + R(796, 104, 10, 436, '#5b4030') + R(796, 104, 3, 436, '#c79a68');
    s += R(404, 540, 792, 26, '#7a563a') + R(404, 540, 792, 4, '#d9ad78') + R(404, 566, 792, 10, '#2c1f19');
    s += R(0, 576, 1600, 324, '#3a2a22') + L('M0 640H1600', '#5b4030', 4) + P('M0 780H1600V900H0Z', '#241a17');
    // light from the window on the floor
    s += P('M560 780H1010L1090 900H520Z', '#7fa69c', { opacity: 0.22 });
    // luggage rack
    s += L('M0 200H330M1270 200H1600M0 226H330M1270 226H1600', '#b5803f', 7) + L('M60 226V200M160 226V200M260 226V200M1340 226V200M1440 226V200M1540 226V200', '#b5803f', 4) + F('M90 104H280V196H90Z', '#a5512f', '#6d2f24', '#e9a06a', { sx: -30 }) + R(120, 104, 14, 92, '#6d2f24') + R(236, 104, 14, 92, '#5a251d') + L('M164 104C164 84 206 84 206 104', '#d9a05f', 7) + F('M1330 128H1500V196H1330Z', '#2f6d68', '#1b4749', '#8dbcab', { sx: -40 }) + F('M1392 92C1392 78 1452 78 1452 92L1466 128H1378Z', '#4a3d5e', '#2b2340', '#9688ae', { sx: -14 });
    // seats, buttoned
    function seat(k) { var x = k < 0 ? 0 : 1600, X = function (v) { return x - k * v; }, dd = 'M' + X(0) + ' 330H' + X(220) + 'C' + [X(268), 330, X(286), 360, X(290), 400].join(' ') + 'L' + X(318) + ' 640H' + X(0) + 'Z', bt = '', a, c; for (a = 0; a < 3; a++) for (c = 0; c < 3; c++) bt += C(X(60 + c * 84 + a * 8), 408 + a * 76, 6, k < 0 ? '#c4797a' : '#7d3b46'); return F(dd, k < 0 ? '#7b3246' : '#622639', k < 0 ? '#4d2034' : '#3d182b', k < 0 ? '#c9707c' : null, { sx: k < 0 ? -34 : 40, sy: -14 }) + bt + F('M' + X(0) + ' 630H' + X(360) + 'C' + [X(392), 630, X(398), 660, X(392), 700].join(' ') + 'V760H' + X(0) + 'Z', k < 0 ? '#8c3a4f' : '#702c40', k < 0 ? '#4d2034' : '#3d182b', k < 0 ? '#d98590' : '#a9535f', { sx: 0, sy: -44, lx: 0, ly: 4 }) + R(k < 0 ? 0 : 1210, 760, 390, 60, '#2a1d18'); }
    s += seat(-1) + seat(1);
    // folding table with a travelling set
    s += P('M770 700H830L816 860H784Z', '#4a3428') + P('M800 700H830L816 860H800Z', '#2c1f19') + P('M600 660H1000L1030 704H570Z', '#8a6040') + L('M600 660L570 704H1030', '#d9ad78', 3) + R(570, 704, 460, 14, '#4a3428') + board(790, 694, 210, 36, MEN) + lamp(972, 686, 0.95, '#f0b45f', 1);
    s += F('M612 688C612 678 614 672 616 668H648C650 672 652 678 652 688C648 692 616 692 612 688Z', '#e6ebdc', '#a7bcb1', '#fff', { sx: -10 }) + L('M652 674C664 672 664 686 651 686', '#c3cfbd', 4);
    return s;
  };
  BG.attic = function () {
    var s = R(0, 0, 1600, 900, '#231d1f'), i, W = '#4d3a30';
    // sloping ceiling and gable end
    s += P('M0 0H800L0 640Z', '#33272a') + P('M800 0H1600V640Z', '#1f191d');
    for (i = 0; i < 6; i++) { var k = i / 6; s += L('M' + r1(-60 + k * 420) + ' ' + r1(700 - k * 60) + 'L' + r1(800) + ' ' + r1(-260 + k * 130), '#5b4538', 22 - i * 2) + L('M' + r1(-66 + k * 420) + ' ' + r1(694 - k * 60) + 'L' + r1(794) + ' ' + r1(-264 + k * 130), '#8d6a4e', 3) + L('M' + r1(1660 - k * 420) + ' ' + r1(700 - k * 60) + 'L800 ' + r1(-260 + k * 130), '#3a2c28', 22 - i * 2); }
    var g = 'M330 640V470L800 60L1270 470V640Z', bl = '';
    for (i = 0; i < 16; i++) bl += 'M' + (330 + i * 62) + ' 0V640';
    s += P(g, W) + clip(g, L(bl, '#3a2b26', 4) + P('M800 60L1270 470V640H1000Z', '#241a1c', { opacity: 0.4 })) + L('M330 640V470L800 60L1270 470V640', '#2a1f1e', 20) + L('M326 474L796 58', '#a07850', 4) + R(330, 456, 940, 24, '#5b4538') + R(330, 456, 940, 4, '#a07850') + R(330, 480, 940, 8, '#241a1c');
    s += boards(800, 330, 640, 900, 120, '#4a372d', '#2c201d');
    // the round window
    var c = 'M690 290A112 112 0 1 1 914 290A112 112 0 1 1 690 290Z';
    s += nightWin(c, 690, 178, 224, 224, { nx: 2, ny: 2, mr: 32, mx: 756, my: 244 });
    s += beam([[700, 330], [900, 230], [1160, 900], [640, 900]], 0.08) + P('M690 720L930 690L1010 800L720 840Z', '#a9c8bd', { opacity: 0.2 }) + L('M810 706L865 820M702 778L968 744', '#4a372d', 9, { opacity: 0.7 });
    // iron bed under the slope
    s += L('M1120 760V520M1480 800V560', '#17191f', 13) + L('M1120 540C1200 500 1400 520 1480 580M1180 526V640M1250 518V640M1330 526V650M1410 544V660', '#17191f', 9) + L('M1116 758V520', '#6d8590', 2.600) + C(1120, 512, 11, '#b5803f') + C(1480, 552, 11, '#8a5c2c');
    s += F('M1090 660C1200 636 1500 650 1640 680V800H1090Z', '#5e7f86', '#3c5a63', '#b9d3d0', { sx: 0, sy: -60, lx: 2, ly: 5 }) + F('M1100 640C1130 616 1220 616 1250 640C1256 668 1246 680 1230 682H1116C1098 676 1096 656 1100 640Z', '#e6ebdc', '#a7bcb1', '#fff', { sx: -20 }) + P('M1330 653C1430 656 1540 664 1640 680V800H1340Z', '#7b3246') + P('M1330 653L1340 800H1372L1360 655ZM1420 657L1432 800H1464L1452 660ZM1510 664L1524 800H1556L1544 668Z', '#a9535f') + R(1096, 780, 14, 80, '#17191f');
    // trunk
    s += E(390, 806, 190, 16, '#14100f', { opacity: 0.6 }) + F('M230 640C230 600 260 590 300 590H480C520 590 550 600 550 640V680H230Z', '#8a5a3e', '#4f3024', '#d9a372', { sx: -50 }) + F('M230 680H550V800H230Z', '#7a4a33', '#43281f', null, { sx: -60, sy: -4 }) + R(230, 676, 320, 9, '#3a231b') + P('M280 590H306V800H280ZM474 590H500V800H474Z', '#b5803f') + R(376, 664, 30, 36, '#d9a75a') + C(391, 682, 4.500, '#3a231b') + books(330, 592, 1, 4, 5);
    // crate with her father's board
    s += E(800, 846, 170, 15, '#14100f', { opacity: 0.6 }) + F('M680 730H930V840H680Z', '#6b4a35', '#3c2920', '#b98a5c', { sx: -50, sy: 0, in: L('M680 766H930M680 803H930', '#3c2920', 4) }) + P('M690 700H920L946 734H664Z', '#8a6040') + L('M690 700L664 734H946', '#d9ad78', 3) + board(800, 728, 220, 30, [['K', 4, 6], ['Q', 6, 5], ['N', 2, 5], ['k', 6, 0], ['r', 5, 0], ['p', 6, 1], ['p', 7, 1], ['r', 0, 1]]);
    s += F('M960 840V776H990V840Z', '#eef1e3', '#b8c5b9', '#fff', { sx: -9, sy: -8 }) + P('M975 776V766', '#000') + P('M975 768C966 756 970 746 976 736C984 748 984 758 975 768Z', '#f7c873') + glow(975, 754, 190);
    return s;
  };
  BG.parlour = function () {
    var s = R(0, 0, 1600, 900, '#5a2e34'), i, d = '';
    for (i = 0; i < 27; i++) d += 'M' + (i * 62) + ' 0V560';
    s += L(d, '#4b252d', 16) + R(0, 0, 1600, 34, '#c9b48a') + R(0, 34, 1600, 8, '#7a5a3a') + R(0, 540, 1600, 120, '#3c2824') + R(0, 540, 1600, 8, '#a07850') + R(0, 650, 1600, 14, '#241918');
    for (i = 0; i < 9; i++) s += L('M' + (24 + i * 180) + ' 566H' + (170 + i * 180) + 'V636H' + (24 + i * 180) + 'Z', '#5a3d30', 4);
    s += boards(800, 300, 660, 900, 150, '#3f2a23', '#2a1b19') + P('M330 720H1270L1420 880H180Z', '#26474b') + P('M372 734H1228L1346 862H254Z', '#7b3246') + P('M420 746H1180L1280 846H320Z', '#26474b') + ripples(800, 760, 840, 10, 120, 260, 4, '#d9a75a', 0.45, 260);
    s += glow(800, 560, 560, '#f0883e', 1);
    // chimneypiece
    s += F('M540 660V300H1060V660Z', '#d6d2bd', '#8f9688', '#fbf8e6', { sx: -70, sy: 0 }) + F('M500 300V262H1100V300Z', '#e6e1cb', '#9aa092', '#ffffff', { sx: -70, sy: -12 }) + P('M640 660V440C640 386 716 370 800 370C884 370 960 386 960 440V660Z', '#1d1516') + P('M640 660V440C640 386 716 370 800 370C740 384 672 398 672 450V660Z', '#4a3330');
    s += P('M690 650C676 590 716 566 722 520C748 548 752 566 756 580C764 530 790 506 792 456C832 500 836 540 838 566C850 552 856 540 858 524C892 566 916 600 900 650Z', '#e2553d') + P('M722 650C716 604 744 592 750 562C768 584 774 596 776 604C782 566 800 548 802 516C826 550 832 580 834 598C842 590 848 582 850 572C870 602 878 624 868 650Z', '#f0943e') + P('M762 650C758 622 780 612 784 586C800 600 806 612 808 618C816 610 820 602 822 594C838 616 840 636 834 650Z', '#ffd98a');
    s += L('M700 648L900 636M704 634L896 650', '#3a231b', 16) + L('M640 660V620M960 660V620M640 632H960M700 632V660M760 632V660M840 632V660M900 632V660', '#141215', 7) + R(600, 660, 400, 18, '#8f9688');
    // the great man over the mantel, and his trophies
    s += F('M690 58H910V250H690Z', '#c78a3c', '#7a4a1c', '#ffdc9a', { sx: -16 }) + R(706, 74, 188, 160, '#26474b') + clip('M706 74H894V234H706Z', '<g transform="translate(692 60) scale(0.540)">' + WHO.edmund('sly') + '</g>');
    s += chess('K', 560, 262, 0.8, '#d9a75a', '#8a5c2c', '#ffe0a0') + chess('N', 632, 262, 0.62, '#d9a75a', '#8a5c2c', '#ffe0a0') + F('M1000 262V250H1012V236C988 230 980 206 980 184H1060C1060 206 1052 230 1028 236V250H1040V262Z', '#d9a75a', '#8a5c2c', '#ffe0a0', { sx: -14 }) + L('M980 192C960 192 962 218 988 220M1060 192C1080 192 1078 218 1052 220', '#b5803f', 5);
    // window, shelf
    s += nightWin('M150 130H390V500H150Z', 150, 130, 240, 370, { frame: '#d6d2bd', frameSh: '#7d8177', frameLi: '#ffffff', nx: 2, ny: 3 }) + curtain(96, 170, 560, '#26474b', '#152f34', '#5d8c8b') + curtain(446, 170, 560, '#26474b', '#173338', '#5d8c8b', true) + shelf(1190, 130, 340, 420, 5, 3);
    // armchairs
    function arm(x, k) { var X = function (v) { return x + k * v; }; return E(x, 806, 160, 14, '#160f0f', { opacity: 0.55 }) + F('M' + X(-110) + ' 760C' + [X(-126), 640, X(-120), 500, X(-104), 460].join(' ') + 'C' + [X(-70), 420, X(60), 420, X(90), 466].join(' ') + 'C' + [X(110), 520, X(110), 660, X(110), 760].join(' ') + 'Z', '#2f6d68', '#18423f', '#8dbcab', { sx: -40, sy: -6 }) + F('M' + X(-70) + ' 680C' + [X(-20), 664, X(60), 664, X(100), 680].join(' ') + 'V750H' + X(-70) + 'Z', '#397f78', '#1b4b4a', '#9fccba', { sx: -20, sy: -26 }) + F('M' + X(-150) + ' 640C' + [X(-150), 606, X(-86), 606, X(-82), 640].join(' ') + 'V796H' + X(-146) + 'Z', '#397f78', '#1b4b4a', '#9fccba', { sx: -18 }) + F('M' + X(96) + ' 640C' + [X(98), 606, X(156), 606, X(158), 640].join(' ') + 'L' + X(154) + ' 796H' + X(96) + 'Z', '#2b635e', '#163c3b', null, { sx: -26 }); }
    s += arm(330, 1) + arm(1290, -1) + table(1080, 730, 130, 76, '#6b4a35', '#33241b', '#c79a68') + lamp(1080, 722, 1.1);
    return s;
  };
  function plant(x, y, s) { return T(x, y, s, F('M-26 0L-34 -50H34L26 0Z', '#a5512f', '#6d2f24', '#e9a06a', { sx: -18 }) + L('M0 -50C-4 -90 -30 -110 -52 -112M0 -50C4 -100 24 -130 46 -138M0 -50C0 -100 -10 -140 -18 -160M0 -50C10 -80 40 -92 62 -88', '#1b4b4a', 5) + P('M-18 -168C-34 -140 -28 -112 -8 -100C-2 -124 -4 -150 -18 -168ZM-66 -118C-46 -128 -24 -112 -16 -90C-36 -84 -58 -94 -66 -118ZM58 -146C34 -142 18 -120 20 -98C42 -102 58 -120 58 -146ZM74 -90C54 -104 30 -94 20 -74C40 -64 64 -70 74 -90Z', '#2f6d68') + P('M-18 -168C-34 -140 -28 -112 -8 -100C-16 -124 -20 -146 -18 -168ZM-66 -118C-46 -128 -24 -112 -16 -90C-30 -102 -46 -112 -66 -118Z', '#6fa394')); }
  function banner(x, y, w, h, c, sh, t) { return F('M' + x + ' ' + y + 'H' + (x + w) + 'V' + (y + h) + 'L' + (x + w / 2) + ' ' + (y + h - w * 0.35) + 'L' + x + ' ' + (y + h) + 'Z', c, sh, mix(c, '#ffffff', 0.35), { sx: -w * 0.24, sy: 0 }) + R(x - 8, y - 7, w + 16, 9, '#d9a75a') + chess(t, x + w / 2, y + h * 0.62, w / 135, '#e6dfb8', '#b3a47c'); }
  function shade(op) { var i = uid(); return '<radialGradient id="' + i + '" cx="0.5" cy="0.48" r="0.72"><stop offset="0.55" stop-color="#0a1f22" stop-opacity="0"/><stop offset="1" stop-color="#0a1f22" stop-opacity="' + Math.min(0.9, op * 2) + '"/></radialGradient>' + R(0, 0, 1600, 900, 'url(#' + i + ')'); }

  BG.hall = function () {
    var s = R(0, 0, 1600, 900, '#244a4c'), i, k;
    // receding vaults: each bay smaller and paler than the last
    var bays = [[1500, -330, '#1a3b3f'], [1180, -170, '#214a4c'], [900, -30, '#295857'], [660, 90, '#326663']];
    s += checker(800, 430, 610, 900, 150, '#a9bcae', '#2f5f5c', 0.24);
    s += P('M0 0H1600V640H0Z', '#3b7470');
    s += nightWin('M660 560V300C660 200 740 150 800 110C860 150 940 200 940 300V560Z', 660, 130, 280, 430, { frame: '#8fb3a6', frameSh: '#2d5a59', frameLi: '#dcebdd', nx: 4, ny: 4, mx: 760, my: 270, mr: 34, pines: false });
    s += R(470, 560, 660, 60, '#326663') + R(470, 560, 660, 5, '#8fb3a6');
    for (i = 3; i >= 0; i--) {
      var hw = bays[i][0] / 2, top = bays[i][1], c = bays[i][2], fl = 640 + (3 - i) * 34, a = 'M' + (800 - hw) + ' ' + (fl + 30) + 'V' + (top + hw * 0.9) + 'C' + [800 - hw, top + hw * 0.45, 800 - hw * 0.45, top + hw * 0.12, 800, top].map(r1).join(' ') + 'C' + [800 + hw * 0.45, top + hw * 0.12, 800 + hw, top + hw * 0.45, 800 + hw, top + hw * 0.9].map(r1).join(' ') + 'V' + (fl + 30);
      s += P('M-20 -20H1620V' + fl + 'H-20Z' + a.replace(/^M[^V]*V/, 'M' + (800 - hw) + ' ' + fl + 'V').replace(/V[^V]*$/, 'V' + fl) + 'Z', c, { 'fill-rule': 'evenodd' });
      s += L(a.replace(/V[^V]*$/, ''), mix(c, '#a9c8bd', 0.45), 7) + L(shift(a.replace(/V[^V]*$/, ''), -16, -10), mix(c, '#0d2b2e', 0.4), 5);
      s += L('M' + (800 + hw) + ' ' + (top + hw * 0.9) + 'V' + fl, mix(c, '#0d2b2e', 0.45), 14, { 'stroke-linecap': 'butt' }) + L('M' + (800 - hw) + ' ' + (top + hw * 0.9) + 'V' + fl, mix(c, '#a9c8bd', 0.5), 6);
      if (i === 1) s += banner(120, 190, 84, 230, '#7b3246', '#4d2034', 'N') + banner(1396, 190, 84, 230, '#622639', '#3d182b', 'B');
      if (i === 2) s += banner(262, 250, 60, 170, '#a5512f', '#6d2f24', 'R') + banner(1278, 250, 60, 170, '#8a4329', '#55261c', 'Q');
    }
    s += beam([[664, 560], [936, 560], [1120, 900], [470, 900]], 0.12);
    // long tables, candles
    function long(k) { var X = function (v) { return 800 + k * v; }, o = ''; o += P(pts([[X(230), 668], [X(330), 668], [X(760), 900], [X(420), 900]]), '#6b4a35') + P(pts([[X(230), 668], [X(420), 900], [X(420), 930], [X(230), 684]]), k < 0 ? '#33241b' : '#a07850') + L('M' + X(230) + ' 668L' + X(420) + ' 900', '#d9ad78', 3) + P(pts([[X(190), 700], [X(212), 700], [X(380), 900], [X(310), 900]]), '#3c2920'); [[284, 684, 0.55], [368, 730, 0.8], [500, 806, 1.200]].forEach(function (q) { o += glow(X(q[0]), q[1] - 60 * q[2], 120 * q[2]) + T(X(q[0]), q[1], q[2], P('M-16 0H16L8 -8H4V-34H-4V-8H-8Z', '#d9a75a') + R(-4, -66, 8, 32, '#eef1e3') + P('M0 -66C-7 -74 -4 -82 0 -90C5 -82 7 -74 0 -66Z', '#ffd98a')); }); return o; }
    s += long(-1) + long(1);
    // chandelier: a ring of lights
    s += L('M800 -20V120M800 120L668 190M800 120L932 190', '#17191f', 4) + glow(800, 180, 330) + E(800, 192, 140, 24, 'none', { stroke: '#17191f', 'stroke-width': 12 }) + E(800, 190, 140, 24, 'none', { stroke: '#d9a75a', 'stroke-width': 4 });
    for (k = 0; k < 9; k++) { var an = k / 9 * 6.283, x = 800 + Math.cos(an) * 140, y = 190 + Math.sin(an) * 24; s += R(x - 4, y - 26, 8, 26, '#eef1e3') + P('M' + r1(x) + ' ' + r1(y - 26) + 'c-6 -7 -3 -14 0 -20c4 6 6 13 0 20Z', '#ffd98a'); }
    return s + shade(0.35);
  };
  BG.classroom = function () {
    var s = R(0, 0, 1600, 900, '#4e7069'), i, j, x;
    s += R(0, 0, 1600, 46, '#38564f') + R(0, 470, 1600, 180, '#5b4030') + R(0, 470, 1600, 8, '#b98a5c'); for (i = 0; i < 26; i++) s += R(i * 64, 478, 3, 160, '#432e24');
    s += R(0, 636, 1600, 16, '#33241b') + boards(800, 260, 652, 900, 130, '#6b4a35', '#4a3225');
    s += nightWin('M90 90H290V430H90Z', 90, 90, 200, 340, { nx: 2, ny: 3, frame: '#dcd8c2', frameSh: '#6f7a6f', frameLi: '#ffffff' }) + nightWin('M350 90H480V430H350Z', 350, 90, 130, 340, { nx: 1, ny: 3, mx: 270, my: 180, mr: 24, frame: '#dcd8c2', frameSh: '#6f7a6f', frameLi: '#ffffff' }) + beam([[90, 436], [480, 436], [860, 900], [260, 900]], 0.12);
    // blackboard
    s += F('M560 70H1240V430H560Z', '#8a6040', '#4f3527', '#d9ad78', { sx: -16, sy: -12 }) + R(578, 88, 644, 324, '#1f3b3a') + P('M578 88H1222V100H590V412H578Z', '#0f2627', { opacity: 0.7 });
    // demonstration board with a fork chalked on it
    var bx = 612, by = 112, q = 34, dk = '';
    for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) if ((i + j) % 2) dk += 'M' + (bx + i * q) + ' ' + (by + j * q) + 'h' + q + 'v' + q + 'h-' + q + 'Z';
    s += R(bx - 9, by - 9, q * 8 + 18, q * 8 + 18, '#6b4a35') + R(bx, by, q * 8, q * 8, '#dfe6cf') + P(dk, '#5f948a');
    [['k', 4, 0], ['r', 0, 0], ['p', 5, 1], ['p', 6, 1], ['N', 2, 1], ['P', 3, 4], ['P', 5, 6], ['K', 6, 7], ['R', 5, 7]].forEach(function (m) { var w = m[0] < 'a'; s += chess(m[0].toUpperCase(), bx + (m[1] + 0.5) * q, by + (m[2] + 0.94) * q, q / 108, w ? '#fbfcf0' : '#10231f', w ? '#b3c4b7' : '#081616'); });
    s += L('M' + (bx + 2.5 * q) + ' ' + (by + 1.2 * q) + 'L' + (bx + 1) + ' ' + (by + 0.5 * q) + 'M' + (bx + 2.7 * q) + ' ' + (by + 1.2 * q) + 'L' + (bx + 4.2 * q) + ' ' + (by + 0.6 * q), WAX, 5);
    // chalk marks
    s += L('M930 140C960 128 990 146 1016 136M930 168H1060M930 196C980 190 1040 202 1100 194M930 224H1040M930 270C944 250 960 250 960 268C960 286 940 290 932 300M990 262L1010 296M1010 262L990 296M1040 282H1064M1052 270V294M1096 256V298H1120', '#dfe8da', 4, { opacity: 0.8 }) + L('M930 340H1150M930 362H1090', '#dfe8da', 3, { opacity: 0.45 }) + R(600, 412, 600, 12, '#b98a5c') + R(1090, 404, 34, 9, '#eef1e3') + R(1040, 405, 26, 7, WAX);
    // cupboard, globe, clock
    s += F('M1310 210H1530V640H1310Z', '#6b4a35', '#33241b', '#c79a68', { sx: -40, sy: 0 }) + R(1330, 232, 150, 190, '#1b2f2f') + chess('K', 1364, 412, 1.050, '#d9c08a', '#8a6a3c', '#fff0c4') + chess('Q', 1438, 412, 1, '#54433a', '#2c211c', '#8d7460') + R(1330, 440, 150, 180, '#5b3f2d') + C(1466, 530, 6, '#d9a75a') + C(1404, 130, 46, '#33241b') + C(1404, 130, 38, '#eef1e3') + L('M1404 130V104M1404 130L1422 140', INK, 5);
    // teacher's desk
    s += F('M620 690V540H1180V690Z', '#8a5a3e', '#4f3024', null, { sx: -90, sy: 0 }) + P('M600 516H1200L1220 546H580Z', '#a5704a') + L('M600 516L580 546H1220', '#e9bd88', 3) + R(660, 570, 200, 92, '#754a33') + R(940, 570, 200, 92, '#5d3a2a') + C(760, 616, 6, '#d9a75a') + C(1040, 616, 6, '#b5803f') + lamp(1130, 532, 1.1, '#6fb5a0') + books(690, 534, 1.05, 3, 8) + chess('N', 900, 536, 0.62, '#f2f4e4', '#b3c4b7', '#fff') + chess('B', 860, 536, 0.62, '#1b3a3a', '#0c2022', '#7fa69c');
    // pupils' desks, near
    [[230, 0.95], [800, 1.050], [1370, 0.95]].forEach(function (p) { var w = 370 * p[1]; s += table(p[0], 800, w, 150, '#9a6844', '#4a3024', '#e9bd88'); });
    s += board(800, 794, 200, 26, MEN) + books(290, 794, 1, 2, 4) + P('M120 776H210L200 794H106Z', '#eef1e3') + P('M1330 776H1430L1440 794H1336Z', '#eef1e3') + L('M1350 782H1410M1352 788H1400', '#8fa09c', 2);
    return s + shade(0.3);
  };
  BG.dorm = function () {
    var s = R(0, 0, 1600, 900, '#2f5557'), i;
    for (i = 0; i < 22; i++) s += L('M' + (36 + i * 74) + ' 0V560', '#2a4d50', 20);
    s += P('M0 0H1600V60L1300 90H300L0 60Z', '#1c3b3f') + R(0, 548, 1600, 100, '#21474a') + R(0, 548, 1600, 6, '#7fa69c') + boards(800, 280, 646, 900, 130, '#5b4030', '#3c2a21');
    s += nightWin(arch(650, 130, 300, 370), 650, 130, 300, 370, { nx: 3, ny: 3, mx: 742, my: 232, mr: 36, frame: '#c3cdbd', frameSh: '#5a716b', frameLi: '#ffffff' }) + F('M612 500H988V526H612Z', '#c3cdbd', '#7f948a', '#ffffff', { sx: -60 }) + books(690, 502, 0.8, 3, 12) + chess('P', 900, 502, 0.5, '#f2f4e4', '#b3c4b7', '#fff');
    s += beam([[650, 526], [950, 526], [1110, 900], [490, 900]], 0.12) + P('M560 760L980 740L1080 880H500Z', '#a9c8bd', { opacity: 0.18 });
    function bed(k, c, cs, cl) { var X = function (v) { return 800 + k * v; }, w = k < 0;
      var o = F('M' + X(760) + ' 660V400C' + [X(760), 370, X(500), 370, X(500), 400].join(' ') + 'V660Z', '#6b4a35', '#3c2920', w ? '#c79a68' : null, { sx: w ? -30 : -200 }) + R(w ? X(740) : X(520), 420, 220, 100, w ? '#5b3f2d' : '#3f2b21');
      o += F('M' + X(730) + ' 560C' + [X(730), 520, X(540), 520, X(536), 560].join(' ') + 'V610H' + X(730) + 'Z', '#e6ebdc', '#a7bcb1', '#fff', { sx: -40 });
      o += F('M' + X(800) + ' 600H' + X(520) + 'C' + [X(480), 600, X(400), 760, X(392), 800].join(' ') + 'V860H' + X(800) + 'Z', c, cs, cl, { sx: w ? -20 : -40, sy: -10 });
      o += P(pts([[X(800), 636], [X(502), 636], [X(486), 664], [X(800), 664]]), '#e6ebdc', { opacity: w ? 1 : 0.8 }) + P(pts([[X(800), 720], [X(446), 720], [X(432), 748], [X(800), 748]]), '#d9a75a', { opacity: 0.6 }) + P(pts([[X(392), 800], [X(800), 800], [X(800), 860], [X(392), 860]]), '#000', { opacity: 0.16 }) + R(w ? X(400) : X(414), 850, 14, 40, '#33241b'); return o; }
    s += bed(-1, '#7b3246', '#4d2034', '#c9707c') + bed(1, '#2f655b', '#173c3b', '#8dbcab');
    // between them, one shared table
    s += F('M700 700V592H900V700Z', '#8a5a3e', '#4f3024', '#d9a372', { sx: -40, sy: 0 }) + P('M690 574H910L922 594H678Z', '#a5704a') + L('M690 574L678 594H922', '#e9bd88', 3) + R(716, 612, 126, 36, '#754a33') + C(780, 630, 5, '#d9a75a') + lamp(860, 586, 0.95) + F('M720 582C720 566 722 560 726 556H752C756 560 758 566 758 582Z', '#e2553d', '#9c3331', '#ff9478', { sx: -9 });
    // the traveller's coat and case; Felix's scarf
    s += F('M150 330V180H250V330Z', '#eef1e3', '#b8c5b9', null, { sx: 0, sy: 0 }) + L('M168 206H230M168 226H220M168 246H232M168 280H210', '#8fa09c', 4) + F('M300 250H380V330H300Z', '#dfe6cf', '#a7bcb1', null) + P('M300 250h20v20h-20ZM340 250h20v20h-20ZM320 270h20v20h-20ZM360 270h20v20h-20ZM300 290h20v20h-20ZM340 290h20v20h-20ZM320 310h20v20h-20ZM360 310h20v20h-20Z', '#5f948a') + C(200, 182, 5, WAX) + C(340, 252, 5, WAX);
    s += L('M1180 190H1460', '#6b4a35', 16) + L('M1180 184H1460', '#c79a68', 3) + F('M1226 200C1206 260 1200 340 1204 420H1306C1310 340 1300 260 1280 200Z', '#2c5f57', '#173c3b', '#8dbcab', { sx: -26, in: L('M1254 210V420', '#173c3b', 4) }) + F('M1376 196H1408C1412 280 1416 330 1418 392H1384C1382 330 1380 280 1376 196Z', '#7b3246', '#4d2034', '#c9707c', { sx: -10, in: R(1370, 250, 60, 16, '#a9bbad') + R(1370, 300, 60, 16, '#a9bbad') + R(1370, 350, 60, 16, '#a9bbad') });
    s += E(560, 850, 80, 10, '#1c1512', { opacity: 0.5 }) + F('M490 772H630V850H490Z', '#a5512f', '#6d2f24', '#e9a06a', { sx: -26 }) + R(512, 772, 12, 78, '#6d2f24') + R(596, 772, 12, 78, '#5a251d') + L('M540 772C540 750 580 750 580 772', '#d9a05f', 7);
    return s + shade(0.32);
  };
  BG.corridor = function () {
    var s = '', i, vx = 800, vy = 400, pr = function (x, y, z) { return [vx + (x - vx) / z, vy + (y - vy) / z]; };
    s += R(0, 0, 1600, 900, '#24494b') + P(pts([[0, 0], [1600, 0], pr(1600, 0, 6), pr(0, 0, 6)]), '#183739') + P(pts([[1600, 0], [1600, 900], pr(1600, 900, 6), pr(1600, 0, 6)]), '#1f4144') + P(pts([[0, 0], [0, 900], pr(0, 900, 6), pr(0, 0, 6)]), '#2c5657');
    s += clip(pts([[0, 900], [1600, 900], pr(1600, 900, 6), pr(0, 900, 6)]), checker(800, 400, 480, 900, 200, '#a3b5a6', '#2f5b58', 0.35));
    // end wall, lit doorway
    var e0 = pr(0, 0, 6), e1 = pr(1600, 900, 6);
    s += R(e0[0], e0[1], e1[0] - e0[0], e1[1] - e0[1], '#315f5e') + glow(800, 420, 190) + P(arch(754, 372, 92, 111), '#17332f') + P(arch(762, 382, 76, 101), '#f0b45f') + P('M800 376C822 382 838 396 838 420V483H800Z', '#c98242') + C(792, 440, 3.500, INK) + C(808, 440, 3.500, INK) + P(pts([[762, 483], [838, 483], [1010, 900], [590, 900]]), LAMP, { opacity: 0.16 });
    // ribs, windows on the left, doors on the right
    for (i = 4; i >= 0; i--) {
      var z0 = 1 + i * 0.95, z1 = z0 + 0.62, zr = z0 + 0.72, zq = zr + 0.16, w = '';
      // window
      var A = pr(0, 170, z0 + 0.1), B = pr(0, 170, z1), CC = pr(0, 640, z1), D = pr(0, 640, z0 + 0.1), m0 = pr(0, 70, (z0 + 0.1 + z1) / 2), wd = 'M' + D.map(r1).join(' ') + 'L' + A.map(r1).join(' ') + 'Q' + pr(0, 60, z0 + 0.22).map(r1).join(' ') + ' ' + m0.map(r1).join(' ') + 'Q' + pr(0, 60, z1 - 0.12).map(r1).join(' ') + ' ' + B.map(r1).join(' ') + 'L' + CC.map(r1).join(' ') + 'Z', lw = 20 / z0;
      s += L(wd, '#173639', lw) + clip(wd, R(0, 0, 800, 900, '#2f706e') + C(60, 230, 330, '#3a827d') + C(60, 230, 180, '#4c958d') + (i === 0 ? moon(110, 250, 46) : '') + P(pts([pr(0, 520, z0), pr(0, 470, (z0 + z1) / 2), pr(0, 540, z1), pr(0, 700, z1), pr(0, 700, z0)]), '#1c4a4e') + L('M' + pr(0, 0, (z0 + z1) / 2 + 0.03).join(' ') + 'V' + pr(0, 700, (z0 + z1) / 2)[1] + 'M' + pr(0, 330, z0).join(' ') + 'L' + pr(0, 330, z1 + 0.1).join(' ') + 'M' + pr(0, 490, z0).join(' ') + 'L' + pr(0, 490, z1 + 0.1).join(' '), '#173639', 9 / z0)) + L('M' + D.map(r1).join(' ') + 'L' + CC.map(r1).join(' '), '#8fb3a6', 9 / z0);
      // its light on the floor
      s += P(pts([pr(330, 900, z0 + 0.1), pr(1000, 900, z0 + 0.3), pr(1000, 900, z1 + 0.15), pr(330, 900, z1)]), '#dcebdd', { opacity: 0.22 });
      // door
      var d0 = pr(1600, 230, z0 + 0.08), d1 = pr(1600, 230, z1), d2 = pr(1600, 900, z1), d3 = pr(1600, 900, z0 + 0.08);
      s += P(pts([d0, d1, d2, d3]), '#5b3f2d') + L('M' + d3.join(' ') + 'L' + d0.join(' ') + 'L' + d1.join(' ') + 'L' + d2.join(' '), '#142e31', 16 / z0) + P(pts([pr(1600, 300, z0 + 0.16), pr(1600, 300, z1 - 0.08), pr(1600, 520, z1 - 0.08), pr(1600, 520, z0 + 0.16)]), '#432d22') + P(pts([pr(1600, 580, z0 + 0.16), pr(1600, 580, z1 - 0.08), pr(1600, 840, z1 - 0.08), pr(1600, 840, z0 + 0.16)]), '#432d22') + C(pr(1600, 555, z1 - 0.06)[0], pr(1600, 555, z1 - 0.06)[1], 9 / z0, '#d9a75a');
      // rib: near face, returning side, arch overhead
      var o = [pr(0, 900, zr), pr(0, 150, zr), pr(1600, 150, zr), pr(1600, 900, zr)], t = 70 / zr, ap = pr(800, -60, zr), rb = 'M' + r1(o[0][0]) + ' ' + r1(o[0][1]) + 'V' + r1(o[1][1]) + 'Q' + r1(o[1][0] + 90 / zr) + ' ' + r1(ap[1]) + ' 800 ' + r1(ap[1]) + 'Q' + r1(o[2][0] - 90 / zr) + ' ' + r1(ap[1]) + ' ' + r1(o[2][0]) + ' ' + r1(o[2][1]) + 'V' + r1(o[3][1]);
      s += L(rb, '#132d30', t * 1.250, { 'stroke-linecap': 'butt' }) + L(shift(rb, -t * 0.08, -t * 0.08), '#3d6b69', t * 0.8, { 'stroke-linecap': 'butt' }) + L(shift(rb, -t * 0.4, -t * 0.4), '#8fb3a6', t * 0.07, { 'stroke-linecap': 'butt' });
    }
    // sconces
    [[1, 1.560], [1, 2.500], [1, 3.460]].forEach(function (q) { var p = pr(1560, 330, q[1]), k = 1 / q[1]; s += glow(p[0], p[1], 240 * k) + T(p[0], p[1], 1.500 * k, P('M-14 10H14L6 34H-6Z', '#b5803f') + P('M0 8C-14 -6 -8 -22 0 -40C10 -22 14 -6 0 8Z', '#ffd98a')); });
    return s + shade(0.3);
  };
  // the chair from the final, brass sign and all; origin is the middle of its feet
  function cheatChair(x, y, k, plain) {
    var s = P('M44 82L38 126H46L54 82ZM98 82L104 126H112L106 82Z', '#43281f') + F('M42 12C42 6 108 6 108 12L104 70H46Z', '#8c3a4f', '#4d2034', '#d98590', { sx: -14, sy: -3 }) + L('M42 12C42 6 108 6 108 12L104 70H46Z', '#6b4330', 5) + F('M34 70H116L122 86H28Z', '#8c3a4f', '#4d2034', '#d98590', { sx: -16, sy: -4 }) + R(28, 85, 94, 6, '#6b4330') + R(28, 85, 94, 1, '#c79a68');
    s += C(60, 60, 1.8, '#d98590') + C(75, 60, 1.8, '#c4707c') + C(90, 60, 1.8, '#c4707c') + L('M36 83H114', '#d9a75a', 0.9, { 'stroke-dasharray': '2 2.4' });
    if (plain) return T(x - 75 * k, y - 126 * k, k, s);
    s += R(48.5, 21, 54, 28, '#33191f') + F('M48 19H102V47H48Z', '#d9a75a', '#b5803f', '#ffe0a0', { sx: -6, sy: -3, lx: 1, ly: 1 }) + C(51, 22, 1, '#5f3f1c') + C(99, 22, 1, '#5f3f1c') + C(51, 44, 1, '#5f3f1c') + C(99, 44, 1, '#5f3f1c');
    ['The Cheat’s', 'Chair'].forEach(function (t, i) { s += '<text x="75" y="' + (31.5 + i * 10.5) + '" text-anchor="middle" font-family="Grenze, Georgia, serif" font-weight="600" font-size="10" fill="' + INK + '">' + t + '</text>'; });
    return T(x - 75 * k, y - 126 * k, k, s);
  }
  BG.trophy = function () {
    var s = R(0, 0, 1600, 900, '#24494b'), i;
    for (i = 0; i < 10; i++) s += L('M' + (i * 160 + 14) + ' 70H' + (i * 160 + 146) + 'V500H' + (i * 160 + 14) + 'Z', '#1c3b3f', 5);
    s += R(0, 0, 1600, 40, '#3c2920') + R(0, 40, 1600, 5, '#c79a68') + R(0, 540, 1600, 90, '#3c2920') + R(0, 540, 1600, 5, '#c79a68') + boards(800, 300, 630, 900, 140, '#4a3428', '#33241b');
    s += nightWin(arch(390, 110, 150, 330), 390, 110, 150, 330, { nx: 2, ny: 4, mx: 440, my: 210, mr: 26, frame: '#9fb3a2', frameSh: '#3d5752', frameLi: '#eef4e4' });
    // glass cases of cups on either side
    function cup(x, y, k, dim) { return T(x - 1395 * k, y - 254 * k, k, F('M1376 254V244H1386V232C1366 226 1360 206 1360 186H1430C1430 206 1424 226 1404 232V244H1414V254Z', dim ? '#a87d43' : '#d9a75a', dim ? '#6f4a22' : '#8a5c2c', dim ? '#d9b277' : '#ffe0a0', { sx: -14 }) + L('M1361 194C1344 194 1346 216 1368 218M1429 194C1446 194 1444 216 1422 218', dim ? '#a87d43' : '#d9a75a', 5)); }
    [[50, 300, false], [1070, 460, true]].forEach(function (q) {
      var x = q[0], w = q[1], n = Math.round(w / 140), a, b;
      s += R(x, 130, w, 500, '#5b3f2d') + R(x, 130, w, 6, '#c79a68') + R(x + 16, 150, w - 32, 400, '#142c30');
      for (a = 0; a < 3; a++) {
        for (b = 0; b < n; b++) { var cx = x + 16 + (w - 32) * (b + 0.5) / n, cy = 268 + a * 134; s += (a + b) % 3 === 1 ? chess(a % 2 ? 'Q' : 'K', cx, cy, 0.8, q[2] ? '#a87d43' : '#d9a75a', '#6f4a22', '#ffe0a0') : cup(cx, cy, 1.25, q[2]); }
        s += R(x + 16, 268 + a * 134, w - 32, 9, '#8a6040');
      }
      s += P('M' + (x + 30) + ' 150H' + (x + 90) + 'L' + (x + 16) + ' 330V190Z', '#dcebdd', { opacity: 0.1 });
    });
    // moonlight and one lamp, both on the chair
    s += beam([[390, 440], [540, 440], [1030, 680], [610, 680]], 0.14) + glow(800, 350, 330) + P('M770 45H830L1010 650H590Z', '#fbeecb', { opacity: 0.08 }) + P('M764 45H836L826 74H774Z', '#b5803f');
    s += E(800, 676, 290, 20, '#160f0c', { opacity: 0.6 }) + P('M600 575H1000L1030 606H570Z', '#8a6040') + R(570, 606, 460, 66, '#5b3f2d') + L('M600 575L570 606H1030', '#e9bd88', 3) + E(800, 584, 150, 10, '#160f0c', { opacity: 0.45 }) + cheatChair(800, 584, 3);
    // the rope that keeps people off it
    s += L('M300 520C400 630 520 630 625 512M625 512C690 610 910 610 975 512M975 512C1080 630 1200 630 1300 520', '#4d2034', 15) + L('M300 516C400 626 520 626 625 508M625 508C690 606 910 606 975 508M975 508C1080 626 1200 626 1300 516', '#a83a4c', 8);
    [300, 625, 975, 1300].forEach(function (x) { s += E(x, 716, 34, 9, '#160f0c', { opacity: 0.6 }) + R(x - 6, 500, 12, 212, '#b5803f') + R(x - 6, 500, 3, 212, '#ffe0a0') + C(x, 494, 13, '#d9a75a') + E(x, 712, 28, 8, '#b5803f'); });
    return s + shade(0.32);
  };
  // close to: one side of the seam has been sewn again
  BG.seat = function () {
    var s = R(0, 0, 1600, 900, '#17292b'), i, x;
    s += F('M190 -20H1410L1380 250H220Z', '#7b3246', '#4d2034', '#c9707c', { sx: -90, sy: -10 }) + L('M190 -20L220 250H1380L1410 -20', '#5b3f2d', 26);
    [440, 680, 920, 1160].forEach(function (b) { s += C(b, 130, 17, '#4d2034') + C(b - 3, 126, 13, '#b5566a'); });
    s += F('M210 250H1390L1500 440H100Z', '#8c3a4f', '#5f2839', '#d98590', { sx: -120, sy: -14 }) + F('M100 440H1500L1490 560H110Z', '#7b3246', '#4d2034', null, { sx: -120, sy: -12 });
    s += beam([[180, 0], [560, 0], [1120, 560], [560, 560]], 0.12);
    s += L('M100 440H1500', '#33141f', 9);
    for (i = 0; i < 25; i++) { x = 130 + i * 24; s += L('M' + x + ' 429V451', '#d9a75a', 5); }
    // the newer thread: paler, and in a hurry
    s += L('M742 434C860 424 1000 450 1180 432C1300 424 1400 444 1480 436', '#4d2034', 6);
    for (i = 0; i < 20; i++) { x = 748 + i * 37; s += L('M' + x + ' ' + (420 + i * 7 % 11) + 'L' + (x + 17) + ' ' + (460 - i * 5 % 9), '#dcebdd', 6); }
    s += L('M744 424C722 446 736 476 712 500', '#dcebdd', 5);
    s += R(84, 560, 1432, 74, '#6b4330') + R(84, 560, 1432, 6, '#d9a372') + R(84, 616, 1432, 18, '#43281f') + P('M130 634H270L250 900H160ZM1330 634H1470L1440 900H1350Z', '#4a2f24');
    return s + shade(0.3);
  };
  // looking down at the floor of the hall
  function hallFloor() {
    var s = R(0, 0, 1600, 900, '#4a3428'), i;
    for (i = 0; i < 9; i++) s += R(0, i * 104, 1600, 4, '#33241b') + R(0, i * 104 + 4, 1600, 2, '#6b4a35') + R((i * 370 + 120) % 1600, i * 104, 4, 104, '#33241b');
    return s;
  }
  // the grandfather's receipts, in their biscuit tin
  BG.tin = function () {
    var s = hallFloor() + glow(800, 380, 480), i;
    function slip(x, y, a, k, c) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + k + ')">' + R(-44, -62, 96, 136, '#160f0c', { opacity: 0.35 }) + F('M-50 -70H50V70H-50Z', c || '#eadb9f', '#bfa96b', '#fff6cf', { sx: -8, sy: -5 }) + L('M-34 -50H10M-34 -26H34M-34 -8H28M-34 10H34M-34 28H18M-6 50H34', '#6d6547', 4) + '</g>';
    }
    s += slip(380, 330, -18, 1.1) + slip(250, 560, 12, 1.1, '#e0cf90') + slip(1240, 600, -9, 1.1) + slip(1390, 380, 21, 1.1, '#e0cf90') + slip(470, 640, 32, 1, '#e6d698');
    // the lid, set down beside it
    s += E(1180, 318, 170, 60, '#160f0c', { opacity: 0.45 }) + F('M1040 180H1330L1350 300H1020Z', '#2f6d68', '#17474a', '#8dbcab', { sx: -20, sy: -10 }) + L('M1062 200H1308L1322 280H1046Z', '#d9a75a', 5);
    // inside, then the papers standing in it, then the front
    s += E(800, 650, 270, 34, '#160f0c', { opacity: 0.6 }) + P('M606 350L640 270H960L994 350Z', '#0f2426');
    for (i = 0; i < 9; i++) s += slip(664 + i * 34, 292 - i * 7 % 5 * 9, -10 + i * 5 % 21, 1, i % 2 ? '#e0cf90' : '#eadb9f');
    s += F('M600 350H1000L984 640H616Z', '#2f6d68', '#17474a', '#8dbcab', { sx: -34, sy: -10 }) + R(596, 342, 408, 16, '#d9a75a') + R(596, 342, 408, 4, '#ffe0a0') + L('M640 392H960L950 604H650Z', '#d9a75a', 5);
    s += E(800, 498, 106, 78, '#f2f4e4') + E(800, 498, 95, 67, '#7b3246') + chess('R', 800, 550, 1.05, '#f2f4e4', '#b3c4b7', '#ffffff');
    return s + shade(0.3);
  };
  // one receipt, held in both hands
  function receiptSheet() {
    var s = P('M632 104L996 96L990 690H626Z', '#160f0c', { opacity: 0.45 }), t;
    t = function (x, y, size, str, o) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Grenze, Georgia, serif" font-weight="600" font-size="' + size + '" fill="' + (o || '#26474b') + '">' + str + '</text>'; };
    s += F('M616 88L984 84L980 672L618 676Z', '#eadb9f', '#c4b074', '#fff6cf', { sx: -10, sy: -8 }) + L('M618 384L982 380', '#cdbb80', 3) + L('M618 387L982 383', '#fff6cf', 2);
    s += t(800, 138, 38, 'Rook', INK) + t(800, 166, 21, 'Furniture mended', INK) + L('M646 184H954', INK, 2.5);
    s += t(800, 244, 56, '13th June') + L('M646 268H954', '#a08c5c', 2);
    s += t(800, 312, 29, 'One chair, great hall') + t(800, 354, 29, 'Seat opened and') + t(800, 390, 29, 'sewn up again') + t(800, 438, 29, 'No fault found') + t(800, 480, 29, 'Customer insisted') + L('M646 506H954', '#a08c5c', 2);
    return s + t(800, 556, 40, 'Paid, S. Crane') + L('M688 570C740 566 840 572 914 567M694 579C750 575 850 581 908 576', '#26474b', 3);
  }
  function heldHands() {
    var s = '';
    var hand = 'M420 900C430 800 470 700 540 640C580 606 632 590 664 600C686 608 684 632 664 642C636 656 618 680 616 716C612 780 600 850 596 900Z', cuff = 'M380 900C390 850 408 806 432 770L622 812C618 846 612 874 608 900Z';
    s += F(hand, '#ecc7a3', '#b98872', '#fbe6c6', { sx: -14, sy: -8 }) + L('M650 606C666 606 674 616 668 626', '#b98872', 3) + F(cuff, '#2c5f57', '#1b4241', '#6fa394');
    s += F(mirror(hand, 800), '#ecc7a3', '#b98872', '#fbe6c6', { sx: -14, sy: -8 }) + L('M950 606C934 606 926 616 932 626', '#b98872', 3) + F(mirror(cuff, 800), '#265750', '#173a3a', null);
    return s;
  }
  BG.receipt = function () {
    return hallFloor() + glow(800, 380, 520) + receiptSheet() + heldHands() + shade(0.28);
  };
  // the same receipt, close to the date
  BG.receiptdate = function () {
    return hallFloor() + glow(800, 380, 620) + '<g transform="translate(800 370) scale(1.55) translate(-800 -228)">' + receiptSheet() + '</g>' + shade(0.28);
  };
  // the newspaper cutting Felix kept
  BG.article = function () {
    var s = hallFloor() + glow(800, 380, 520) + P('M622 100L1008 92L1002 700H616Z', '#160f0c', { opacity: 0.45 }), i, a = '', b = '', c = '';
    function t(x, y, size, str) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Grenze, Georgia, serif" font-weight="600" font-size="' + size + '" fill="' + INK + '">' + str + '</text>'; }
    s += F('M606 84L700 80L812 86L994 80L990 684L880 680L760 688L610 682Z', '#e4e1cc', '#bdb99f', '#fbf9ea', { sx: -8, sy: -7 }) + L('M800 86V684M608 392L992 388', '#cbc7ae', 3);
    s += t(800, 128, 36, 'The Morning Herald') + L('M634 142H966', INK, 2.5) + t(800, 164, 21, '16th June') + L('M634 174H966', INK, 2.5);
    s += t(800, 230, 60, 'Champion') + t(800, 278, 46, 'caught cheating');
    // his photograph, in newsprint grey
    s += R(634, 298, 160, 180, '#6f766f') + clip('M638 302H790V474H638Z', R(638, 302, 152, 172, '#a9aea2') + '<g style="filter:grayscale(1)"><g transform="translate(622 266) scale(0.46)">' + WHO.tobias('neutral', true) + '</g></g>');
    for (i = 0; i < 11; i++) a += 'M810 ' + (308 + i * 16) + 'H' + (i % 5 === 4 ? 900 : 964 - i * 7 % 12);
    s += L(a, '#8a8a78', 4);
    s += t(800, 520, 30, 'Vale arrived by noon train') + t(800, 554, 30, 'on the 14th of June');
    for (i = 0; i < 7; i++) { b += 'M690 ' + (580 + i * 15) + 'H' + (788 - i * 9 % 14); c += 'M812 ' + (580 + i * 15) + 'H' + (912 - i * 5 % 12); }
    return s + L(b + c, '#8a8a78', 4) + heldHands() + shade(0.28);
  };
  // Felix's old mistake, pinned to the corkboard: red string from the bishop to the rook it caught
  function pinnedBoard(back) {
    var s = R(0, 0, 1600, 900, '#a5764a'), r = rng(71), i, j, q = 76, bx = 610, by = 150, dk = '', a = '', b = '';
    for (i = 0; i < 260; i++) { var x = r1(r() * 1600), y = r1(r() * 900); if (i % 2) a += 'M' + x + ' ' + y + 'l7 3'; else b += 'M' + x + ' ' + y + 'l5 -4'; }
    s += L(a, '#83582f', 6) + L(b, '#c79a68', 5) + glow(800, 340, 560);
    s += P('M588 134L1022 128L1026 566L594 572Z', '#160f0c', { opacity: 0.4 }) + F('M578 120L1018 116L1022 554L582 560Z', '#f2f4e4', '#c3cfbd', '#ffffff', { sx: -8, sy: -7 }) + R(bx, by, q * 5, q * 5, '#dfe6cf');
    for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) if ((i + j) % 2 === 0) dk += 'M' + (bx + i * q) + ' ' + (by + j * q) + 'h' + q + 'v' + q + 'h-' + q + 'Z';
    s += P(dk, '#5f948a') + L('M' + bx + ' ' + by + 'h' + q * 5 + 'v' + q * 5 + 'h-' + q * 5 + 'Z', INK, 4);
    function mid(c, n) { return [bx + (c + 0.5) * q, by + (n + 0.5) * q]; }
    var B = mid(3, 0), K = mid(0, back ? 4 : 3);
    s += chess('B', B[0], B[1] + q * 0.42, q / 112, '#10231f', '#081616') + chess('R', K[0], K[1] + q * 0.42, q / 112, '#fbfcf0', '#b3c4b7', '#ffffff');
    function pin(p) { return C(p[0] + 3, p[1] + 4, 10, INK, { opacity: 0.45 }) + C(p[0], p[1], 10, WAX) + C(p[0] - 3, p[1] - 3, 3.5, '#ffc4b0'); }
    if (!back) s += L('M' + (B[0] + 3) + ' ' + (B[1] + 6) + 'L' + (K[0] + 3) + ' ' + (K[1] + 6), INK, 8, { opacity: 0.35 }) + L('M' + B.join(' ') + 'L' + K.join(' '), WAX, 8);
    return s + pin(B) + pin(K) + pin([800, 134]) + shade(0.32);
  }
  BG.mistake = function () { return pinnedBoard(false); };
  BG.mistakeback = function () { return pinnedBoard(true); };
  // Dad's box from the archive: shut, then with the lid coming off, then what was at the bottom
  function archiveTable() {
    var s = R(0, 0, 1600, 900, '#4f3a28'), i;
    for (i = 0; i < 7; i++) s += R(0, i * 138, 1600, 5, '#2e2118') + R(0, i * 138 + 5, 1600, 2, '#7a5a3e') + L('M' + (i * 290 % 900) + ' ' + (i * 138 + 62) + 'q180 -16 360 0t380 4', '#3f2d20', 3);
    return s + glow(800, 360, 620);
  }
  function boxText(x, y, size, str, col) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Grenze, Georgia, serif" font-weight="600" font-size="' + size + '" fill="' + (col || INK) + '">' + str + '</text>'; }
  function mitten(x, y, a, k) {
    var i, st = '';
    for (i = 0; i < 5; i++) st += 'M-24 ' + (-46 + i * 22) + 'l7 8l7 -8M4 ' + (-46 + i * 22) + 'l7 8l7 -8';
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + k + ')">' + P('M-32 78V18C-40 -12 -38 -70 6 -74C48 -74 52 -32 48 0C60 -16 82 -22 88 -4C92 12 68 38 48 50V106H-38V78Z', '#160f0c', { opacity: 0.4 }) +
      F('M-38 70V10C-46 -20 -44 -78 0 -82C42 -82 46 -40 42 -8C54 -24 76 -30 82 -12C86 4 62 30 42 42V70Z', WAX, '#9c3331', '#ff9478', { sx: -14, sy: -5 }) + L(st, '#b8402f', 3) +
      F('M-46 66H48V98H-46Z', '#c94733', '#8a2c28', '#ff9478', { sx: -10, sy: 0 }) + L('M-32 70V94M-18 70V94M-4 70V94M10 70V94M24 70V94M38 70V94', '#8a2c28', 3) + '</g>';
  }
  BG.boxshut = function () {
    var s = archiveTable() + E(800, 648, 270, 32, '#160f0c', { opacity: 0.6 });
    s += F('M600 340H1000L988 644H612Z', '#8d7a58', '#4f432e', '#c9b586', { sx: -30, sy: -8 });
    s += P('M622 220H978L1016 326H584Z', '#b09d74') + P('M900 220H978L1016 326H934Z', '#9b8a66') + F('M582 324H1018V386H582Z', '#9b8a66', '#5f5238', '#d9c89a', { sx: -30, sy: -8 }) + L('M584 325H1016', '#e6d6a6', 4);
    // dust, and string that nobody has cut
    s += L('M700 250H724M760 292H772M842 262H870M694 300H706M900 296H918', '#d9cda6', 3);
    s += L('M656 222L632 326V386L640 642M944 222L968 326V386L960 642', '#4f432e', 9) + L('M654 220L630 326V386L638 642M942 220L966 326V386L958 642M640 274H960', '#d9cda6', 6);
    s += L('M800 274C770 236 740 252 762 270C776 282 790 276 800 274C830 236 860 252 838 270C824 282 810 276 800 274M800 274L778 312M800 274L826 310', '#e6dfb8', 6) + C(800, 274, 8, '#d9cda6');
    s += P('M668 418H938V604H668Z', '#160f0c', { opacity: 0.3 }) + F('M662 410H934V596H662Z', '#f2f4e4', '#c3cfbd', '#ffffff', { sx: -6, sy: -5 }) + boxText(798, 462, 46, 'Tobias Vale') + boxText(798, 498, 27, 'Personal belongings') + L('M686 514H910', '#a7bcb1', 2.5);
    s += '<g transform="rotate(-4 798 556)">' + R(696, 526, 204, 54, 'none', { stroke: '#a5321f', 'stroke-width': 4 }) + boxText(798, 564, 34, 'Not examined', '#a5321f') + '</g>';
    return s + shade(0.32);
  };
  BG.boxopen = function () {
    var s = archiveTable() + E(800, 662, 290, 30, '#160f0c', { opacity: 0.6 });
    // the lid, tipped back in both hands
    s += F('M600 76H1000L1018 232H582Z', '#9b8a66', '#5f5238', '#d9c89a', { sx: -24, sy: -8 }) + P('M624 98H976L990 232H610Z', '#6b5d41') + P('M624 98H976L978 120H622Z', '#4f432e');
    [-1, 1].forEach(function (k) {
      var X = function (v) { return 800 + k * v; }, d = 'M' + X(400) + ' 900C' + X(390) + ' 620 ' + X(330) + ' 360 ' + X(256) + ' 206';
      s += L(d, '#1b4241', 92) + L(d, k < 0 ? '#2c5f57' : '#265750', 78) + E(X(226), 168, 38, 32, '#ecc7a3') + L('M' + X(214) + ' 152L' + X(174) + ' 146M' + X(212) + ' 168L' + X(168) + ' 166M' + X(214) + ' 184L' + X(174) + ' 187', '#b98872', 20) + L('M' + X(214) + ' 150L' + X(174) + ' 144M' + X(212) + ' 166L' + X(168) + ' 164M' + X(214) + ' 182L' + X(174) + ' 185', '#ecc7a3', 15);
    });
    // the box, looking down into it
    s += F('M578 228H1022L1030 660H570Z', '#8d7a58', '#4f432e', '#c9b586', { sx: -18, sy: -10 }) + R(600, 246, 400, 354, '#30281b') + P('M600 246H1000L976 276H624Z', '#594c34') + P('M600 246L624 276V586L600 600Z', '#463b28') + P('M1000 246L976 276V586L1000 600Z', '#3b3222') + L('M600 600H1000', '#d9c89a', 4);
    // the notebook, just showing under the mitten
    s += '<g transform="translate(724 432) rotate(-7)">' + R(-82, -122, 184, 260, '#160f0c', { opacity: 0.45 }) + F('M-90 -130H90V126H-90Z', '#26544f', '#133532', '#8dbcab', { sx: -12, sy: -8 }) + R(-90, -130, 24, 256, '#a5512f') + L('M74 -128V124', '#17191f', 6) + '</g>' + mitten(716, 424, -16, 1.12);
    // reading glasses
    var g = 'M-72 0a32 30 0 1 0 64 0a32 30 0 1 0 -64 0M8 0a32 30 0 1 0 64 0a32 30 0 1 0 -64 0', f = g + 'M-8 -4Q0 -14 8 -4M-70 -12L-58 -50L42 -58M70 -12L62 -46L-20 -46';
    s += '<g transform="translate(894 352) rotate(9)">' + L(shift(f, 4, 6), '#160f0c', 6, { opacity: 0.5 }) + P(g, '#cfe3da', { opacity: 0.35 }) + L(f, '#d9a75a', 5) + L('M-56 -10L-44 -20M24 -10L36 -20', '#ffffff', 4) + '</g>';
    // the ticket
    s += '<g transform="translate(894 498) rotate(-8)">' + R(-68, -40, 146, 92, '#160f0c', { opacity: 0.45 }) + F('M-74 -46H74V46H-74Z', '#eadb9f', '#bfa96b', '#fff6cf', { sx: -6, sy: -4 }) + boxText(0, -16, 25, 'Noon train') + L('M-58 -6H58', '#a08c5c', 2) + boxText(0, 26, 32, '14th June', '#26474b') + '</g>';
    return s + shade(0.3);
  };
  BG.boxnotebook = function () {
    var s = archiveTable() + mitten(1130, 330, 18, 1.35);
    s += P('M632 108H1000V690H632Z', '#160f0c', { opacity: 0.45 }) + P('M640 98H992V682H640Z', '#d8dfca') + L('M984 104V676M988 104V676', '#97aaa2', 1.5);
    s += F('M616 88H966C976 88 980 92 980 102V662C980 672 976 676 966 676H616Z', '#26544f', '#133532', '#8dbcab', { sx: -24, sy: -10 }) + R(616, 88, 46, 588, '#a5512f') + R(616, 88, 6, 588, '#e9a06a') + P('M980 88V150L918 88ZM980 676V614L918 676Z', '#8a4329');
    s += F('M700 176H930V300H700Z', '#f2f4e4', '#c3cfbd', '#ffffff', { sx: -6, sy: -5 }) + boxText(815, 230, 46, 'Openings') + L('M740 262C756 246 764 276 780 260S806 272 822 258S850 272 890 256', '#26474b', 4);
    s += chess('P', 815, 548, 2, '#d9c08a', '#94753f', '#fff0c4') + L('M950 90C956 280 956 480 950 674', '#17191f', 10);
    return s + heldHands() + shade(0.28);
  };
  // Mr Crane's green payment book: open on the desk, with the right-hand page in the middle of the picture
  function greenBook(left, right, o) {
    o = o || {};
    var s = P('M262 108H1018V722H262Z', '#160f0c', { opacity: 0.45 }) + F('M238 76H1002V704H238Z', '#2f7350', '#184430', '#86c09b', { sx: -14, sy: -8 });
    s += o.first ? P('M254 92H616V688H254Z', '#235a3f') + L('M272 110H598V670H272Z', '#3f8a63', 3) : F('M254 94C380 78 520 82 616 98V684C520 668 380 664 254 680Z', '#e6e4cd', '#c2bda0', '#fbf9ea', { sx: -6, sy: -5 });
    s += o.last ? P('M616 92H986V688H616Z', '#235a3f') + L('M636 110H968V670H636Z', '#3f8a63', 3) : F('M616 98C720 80 860 80 984 94V680C860 664 720 668 616 684Z', o.first ? '#eadfb6' : '#f2f4e4', o.first ? '#c4b17a' : '#c3cfbd', '#ffffff', { sx: -7, sy: -5 });
    return s + left + right + P('M586 92L616 98V684L586 688Z', '#160f0c', { opacity: 0.2 }) + P('M616 98L640 93V680L616 684Z', '#160f0c', { opacity: 0.14 });
  }
  function penLines(x, y, n, w, gap) {
    var i, d = '';
    for (i = 0; i < n; i++) d += 'M' + x + ' ' + (y + i * gap) + 'q12 -9 24 0t24 0t24 -2H' + (x + w - i * 37 % 70);
    return L(d, '#7c8f88', 4);
  }
  BG.greenwriting = function () {
    var s = archiveTable() + '<g transform="translate(800 380) scale(0.82) translate(-800 -380)">' + greenBook(penLines(286, 150, 12, 290, 42), penLines(660, 150, 8, 280, 42)) + '</g>';
    // his hand, and the pen still moving
    s += L('M1230 920L1010 566', '#151f27', 150) + L('M1226 916L1006 562', '#26343d', 132) + L('M1030 606L992 542', '#e6ebdc', 124, { 'stroke-linecap': 'butt' });
    s += L('M846 484L966 300', '#160f0c', 15) + L('M850 478L966 300', '#7b3246', 10) + L('M842 490L854 472', '#d9a75a', 7);
    s += F('M864 466C874 438 914 420 958 436C1006 454 1040 492 1050 534L952 594C920 584 884 556 868 520C858 498 858 482 864 466Z', '#d8b79d', '#9d7868', '#f1d8bd', { sx: -14, sy: -10 }) + L('M872 470C894 462 914 468 926 482M870 496C892 488 912 496 922 510M882 524C900 516 918 522 928 536', '#9d7868', 4);
    return s + shade(0.32);
  };
  BG.greendrawer = function () {
    var s = archiveTable() + P('M500 84H1100V120H500Z', '#2e2118') + F('M516 112H1084L1104 640H496Z', '#6b4330', '#341f18', '#b9835a', { sx: -18, sy: -8 }) + P('M546 128H1054L1068 612H532Z', '#1d1410') + P('M546 128H1054L1056 190H544Z', '#0c0806', { opacity: 0.6 });
    // everything else in it, squared off neatly
    s += R(566, 220, 74, 250, '#cdbf98') + L('M582 250H624M582 270H618M582 290H624', '#8a7d58', 3) + R(566, 490, 74, 90, '#8d7a58');
    s += R(972, 218, 12, 250, '#d9a75a') + R(1000, 218, 12, 250, '#7b3246') + R(1028, 218, 12, 250, '#26544f') + R(968, 500, 78, 70, '#33494c') + R(968, 500, 78, 5, '#8fa8a3');
    // the green book
    s += R(686, 184, 260, 398, '#080504', { opacity: 0.6 }) + P('M684 176H934V568H684Z', '#d8dfca') + F('M668 166H912C922 166 926 170 926 180V548C926 558 922 562 912 562H668Z', '#2f7350', '#184430', '#86c09b', { sx: -18, sy: -10 }) + R(668, 166, 34, 396, '#184430') + L('M722 188H904V540H722Z', '#d9a75a', 4);
    s += F('M742 240H884V324H742Z', '#f2f4e4', '#c3cfbd', '#ffffff', { sx: -5, sy: -4 }) + L('M760 270C774 254 784 284 798 268S824 280 838 266S856 278 866 268M760 300H846', '#26474b', 4);
    // the front of the drawer, pulled right out
    s += F('M480 610H1120V706H480Z', '#8a5a3e', '#4a2f24', '#e9bd88', { sx: -22, sy: -10 }) + C(800, 658, 20, '#8a5c2c') + C(797, 654, 16, '#d9a75a') + C(792, 649, 5, '#ffe0a0');
    return s + shade(0.3);
  };
  BG.greenweeks = function () {
    var t = boxText(806, 146, 38, 'Payments') + L('M656 164H956', INK, 2.5);
    ['First week', 'Second week', 'Third week'].forEach(function (w, i) {
      var y = 214 + i * 132;
      t += boxText(806, y, 26, w, '#5d7470') + boxText(806, y + 40, 42, 'From E.V.', '#26474b') + boxText(806, y + 76, 33, 'Report on the niece', '#26474b') + L('M656 ' + (y + 94) + 'H956', '#b5c2b0', 2);
    });
    return archiveTable() + greenBook(penLines(286, 150, 12, 290, 42), t) + shade(0.3);
  };
  BG.greenletter = function () {
    var e = '<g transform="rotate(-4 802 300)">' + R(662, 164, 296, 250, '#0c2419', { opacity: 0.5 }) + F('M652 154H948V410H652Z', '#f2f4e4', '#c3cfbd', '#ffffff', { sx: -7, sy: -5 }) + boxText(786, 290, 44, 'Tobias Vale', '#26474b') + L('M700 318q12 -9 24 0t24 0t24 0t24 0H884M716 346q12 -9 24 0t24 0t24 0H858', '#26474b', 4) + R(878, 170, 54, 64, WAX) + R(883, 175, 44, 54, 'none', { stroke: '#ffc4b0', 'stroke-width': 2 }) + chess('K', 905, 226, 0.42, '#f2f4e4', '#ffc4b0') + '</g>';
    // the pocket inside the cover that it was tucked into
    e += P('M636 392L968 380V670H636Z', '#0c2419', { opacity: 0.4 }) + F('M636 400L968 388V670H636Z', '#2f7350', '#184430', '#86c09b', { sx: -8, sy: -6 });
    return archiveTable() + greenBook(penLines(286, 150, 3, 290, 42), e, { last: true }) + shade(0.3);
  };
  BG.greenfirst = function () {
    var t = boxText(806, 176, 58, '12th June', '#26474b') + L('M656 200H956', '#a08c5c', 2.5) + boxText(806, 262, 44, 'From E.V.', '#26474b') + boxText(806, 316, 36, 'Two thousand pounds', '#26474b') + boxText(806, 382, 50, 'For furniture', '#26474b') + L('M694 398C750 392 850 402 918 394', '#26474b', 4) + L('M656 452H956M656 502H956M656 552H956M656 602H956', '#cdbb80', 2);
    return archiveTable() + greenBook('', t, { first: true }) + shade(0.3);
  };
  // what she sees as she reads: the great hall, twelve years ago
  function meridian(people, onTable) {
    var s = BG.hall(), x, i = 0, d = '', l = '';
    for (x = 350; x <= 1250; x += 75) {
      var y = 520 + (i++ * 7) % 4 * 7;
      d += 'M' + (x - 24) + ' ' + y + 'A24 28 0 1 1 ' + (x + 24) + ' ' + y + 'A24 28 0 1 1 ' + (x - 24) + ' ' + y + 'ZM' + (x - 46) + ' 660C' + (x - 46) + ' ' + (y + 50) + ' ' + (x - 30) + ' ' + (y + 30) + ' ' + x + ' ' + (y + 30) + 'C' + (x + 30) + ' ' + (y + 30) + ' ' + (x + 46) + ' ' + (y + 50) + ' ' + (x + 46) + ' 660Z';
      l += 'M' + (x - 22) + ' ' + (y - 6) + 'Q' + (x - 18) + ' ' + (y - 24) + ' ' + (x - 2) + ' ' + (y - 27);
    }
    s += P(d, '#17383c') + L(l, '#6a9a92', 3) + P('M720 -10H880L1130 660H470Z', '#fbeecb', { opacity: 0.1 }) + people;
    // the table they played at
    s += P('M540 662H1060L1080 900H520Z', '#26474b') + P('M860 662H1060L1080 900H880Z', '#152f34') + P('M560 592H1040L1080 648H520Z', '#8a6040') + L('M560 592L520 648H1080', '#e9bd88', 3) + R(520, 648, 560, 16, '#4a3225') + onTable;
    // an old photograph's warmth over all of it
    return s + R(0, 0, 1600, 900, '#e6c98a', { opacity: 0.12 }) + shade(0.42);
  }
  BG.valeplay = function () {
    var arm = chess('N', 744, 546, 0.7, '#f7f8ea', '#b3c4b7', '#ffffff');
    arm += F('M690 554C694 530 716 520 738 526C750 532 748 546 740 554C734 572 724 588 710 592Z', '#e0b795', '#a37a6b', '#f6dcbb', { sx: -6, sy: -5 }) + L('M738 540L722 544M736 554L720 556', '#a37a6b', 2.5);
    arm += F('M600 646C602 600 640 568 688 548L714 590C694 606 686 624 684 646Z', '#3f5068', '#263247', '#8a9db8', { sx: -8, sy: -8 }) + L('M688 550L714 590', '#eef1e3', 7);
    var bag = E(1165, 700, 90, 9, '#160f0c', { opacity: 0.5 }) + L('M1138 582C1138 556 1192 556 1192 582', '#d9a05f', 8) + F('M1090 580H1240V698H1090Z', '#a5512f', '#6d2f24', '#e9a06a', { sx: -28 }) + R(1114, 580, 13, 118, '#6d2f24') + R(1204, 580, 13, 118, '#5a251d');
    return meridian(T(580, 100, 1.1, WHO.tobias('happy', true)), board(810, 640, 270, 40, MEN) + arm + bag);
  };
  BG.valecaught = function () {
    function official(x) {
      return T(x, 0, 1, F('M-130 680C-132 450 -112 378 -32 352H32C112 378 132 450 130 680Z', '#26343d', '#151f27', '#6d8590', { sx: -40 }) + R(-20, 308, 40, 52, '#7d6256') + F('M-44 250C-44 304 -26 334 0 334C26 334 44 304 44 250Z', '#b08c76', '#7d6256', '#d3b096', { sx: -22, sy: -4 }) + P('M-46 238H46V272C22 282 -22 282 -46 272Z', '#33292a', { opacity: 0.8 }) + L('M-12 312Q0 308 12 312', '#4f3a34', 3) + F('M-66 222C-66 184 -38 172 0 172C38 172 66 184 66 222L48 240H-48Z', '#1f2c35', '#111a21', '#6d8590', { sx: -24, sy: -4 }) + P('M-50 238H50L44 256C22 264 -22 264 -44 256Z', '#0f171d') + C(0, 214, 8, '#d9a75a') + [420, 470, 520].map(function (y) { return C(0, y, 5, '#d9a75a'); }).join(''));
    }
    function grip(k) { // a hand on his shoulder
      var X = function (v) { return 800 + k * v; };
      return L('M' + X(226) + ' 500L' + X(134) + ' 466', '#151f27', 54) + L('M' + X(226) + ' 496L' + X(136) + ' 462', '#26343d', 44) + E(X(108), 456, 32, 21, '#b08c76') + L('M' + X(104) + ' 448L' + X(82) + ' 452M' + X(104) + ' 458L' + X(80) + ' 463M' + X(108) + ' 468L' + X(86) + ' 473', '#7d6256', 3);
    }
    var people = official(566) + official(1034) + T(590, 104, 1.05, WHO.tobias('surprised', true)) + grip(-1) + grip(1);
    // the chair, turned over
    people += E(1230, 726, 150, 12, '#160f0c', { opacity: 0.5 }) + '<g transform="translate(1100 640) rotate(82)">' + cheatChair(0, 0, 2, true) + '</g>';
    var top = board(750, 640, 230, 38, MEN) + '<g transform="translate(612 634) rotate(84)">' + chess('K', 0, 0, 0.55, '#f7f8ea', '#b3c4b7', '#ffffff') + '</g>';
    // and what was inside it
    top += L('M1050 690L956 596', '#151f27', 62) + L('M1048 686L958 594', '#26343d', 50) + glow(916, 536, 110, '#e2553d') + E(934, 572, 32, 27, '#b08c76');
    top += L('M886 520C858 500 878 474 852 462M888 540C856 540 862 566 838 562', '#c9b48a', 4) + '<g transform="translate(918 536) rotate(-14)">' + F('M-40 -26H40V26H-40Z', '#1b2830', '#0c1418', '#7fa69c', { sx: -12, sy: -6 }) + C(-20, 0, 9, WAX) + C(-22, -3, 3, '#ffc4b0') + L('M2 -10H28M2 0H28M2 10H20', '#7fa69c', 3) + '</g>' + L('M910 578L914 554M926 584L930 560M942 584L946 562', '#d3b096', 11);
    return meridian(people, top);
  };
  BG.library = function () {
    var s = R(0, 0, 1600, 900, '#1d3336'), i;
    s += boards(800, 330, 660, 900, 140, '#4a3428', '#33241b');
    // far bay with its tall window
    s += R(560, 0, 480, 662, '#2a4a4a') + nightWin(arch(650, 110, 300, 470), 650, 110, 300, 470, { nx: 3, ny: 4, mx: 748, my: 230, mr: 36, frame: '#9fb3a2', frameSh: '#3d5752', frameLi: '#eef4e4' }) + R(560, 600, 480, 62, '#5a3f2c') + R(560, 600, 480, 5, '#c79a68');
    s += beam([[650, 600], [950, 600], [1120, 900], [480, 900]], 0.1);
    s += shelf(400, 40, 176, 250, 3, 21, { dim: 0.35 }) + shelf(400, 330, 176, 326, 4, 22, { dim: 0.28 }) + shelf(1024, 40, 176, 250, 3, 23, { dim: 0.45 }) + shelf(1024, 330, 176, 326, 4, 24, { dim: 0.38 });
    // gallery rail across the side bays
    s += shelf(-30, -10, 420, 300, 3, 25, { dim: 0.12 }) + shelf(1210, -10, 420, 300, 3, 26, { dim: 0.28 }) + shelf(-30, 340, 420, 380, 4, 27) + shelf(1210, 340, 420, 380, 4, 28, { dim: 0.14 });
    [[-10, 590], [1010, 1610]].forEach(function (p) { var b = '', x; for (x = p[0] + 10; x < p[1]; x += 34) b += 'M' + x + ' 236c-7 14 -7 24 0 32c7 8 7 18 0 30M' + x + ' 236c7 14 7 24 0 32c-7 8 -7 18 0 30'; s += L(b, '#7a563a', 5) + R(p[0], 226, p[1] - p[0], 13, '#8a6040') + R(p[0], 226, p[1] - p[0], 3, '#d9ad78') + R(p[0], 296, p[1] - p[0], 34, '#5a3f2c') + R(p[0], 296, p[1] - p[0], 4, '#c79a68') + R(p[0], 330, p[1] - p[0], 12, '#0f1c1d', { opacity: 0.6 }); });
    // ladder
    s += L('M300 740L372 60M354 740L418 60', '#2b1c15', 15) + L('M298 738L370 58M352 738L416 58', '#a5704a', 10) + L('M294 736L366 58', '#e9bd88', 2.500); for (i = 0; i < 10; i++) s += L('M' + r1(306 + i * 7) + ' ' + (690 - i * 66) + 'H' + r1(358 + i * 6.300), '#a5704a', 9);
    // reading table with green lamps
    s += E(800, 868, 380, 18, '#160f0c', { opacity: 0.6 }) + table(800, 770, 700, 110, '#8a5a3e', '#43281f', '#e9bd88');
    [[590, '#4d9d86'], [1010, '#4d9d86']].forEach(function (p) { s += glow(p[0], 730, 250) + T(p[0], 762, 1.150, F('M-24 0C-24 -8 -6 -8 -4 -14V-66H4V-14C6 -8 24 -8 24 0Z', '#b5803f', '#6f4a22', '#f0c778', { sx: -4 }) + F('M-44 -56C-44 -80 -24 -88 0 -88C24 -88 44 -80 44 -56Z', p[1], '#22605a', '#b9e0cd', { sx: -20, sy: -4 }) + R(-42, -57, 84, 5, '#ffe2a8')); });
    s += P('M700 742H792L798 764H684Z', '#f2f4e4') + P('M804 742H896L914 764H800Z', '#d8dfca') + L('M712 748H782M708 754H784M704 759H786M814 748H886M816 754H890M818 759H896', '#8fa09c', 1.800) + P('M684 764H914V769H684Z', '#7b3246') + books(490, 762, 1.050, 4, 31) + books(1106, 762, 1, 3, 33) ;
    s += chair(676, 912, 0.9, '#6b4a35', '#33241b', '#c79a68') + chair(924, 912, 0.9, '#6b4a35', '#33241b', '#c79a68');
    return s + shade(0.34);
  };
  BG.archive = function () {
    var s = R(0, 0, 1600, 900, '#1a2426'), i;
    // low brick vault
    s += P('M150 900V330C150 120 480 30 800 30C1120 30 1450 120 1450 330V900Z', '#2f3c3b');
    var br = '', r = rng(17), y, x; for (y = 60; y < 640; y += 34) for (x = 160 + (y / 34 % 2) * 40; x < 1440; x += 82) if (r() < 0.5) br += 'M' + r1(x) + ' ' + y + 'h74v26h-74Z';
    s += clip('M150 900V330C150 120 480 30 800 30C1120 30 1450 120 1450 330V900Z', P(br, '#374745') + P('M900 0H1500V900H1200C1240 500 1160 200 900 0Z', '#141d20', { opacity: 0.4 }));
    s += L('M150 900V330C150 120 480 30 800 30C1120 30 1450 120 1450 330V900', '#0f1719', 40) + L('M136 900V324C136 108 470 14 796 14', '#51665f', 7);
    s += boards(800, 330, 650, 900, 200, '#33403e', '#232e2e');
    // passage beyond, another arch
    s += P(arch(690, 260, 220, 392), '#0f1719') + P(arch(712, 290, 176, 362), '#1d2a2b') + P(arch(752, 380, 96, 272), '#0f1719') + L('M690 652V370C690 300 745 274 800 240', '#6b8078', 5);
    s += shelf(196, 250, 440, 420, 4, 41, { boxes: true, wood: '#5a4a38', sh: '#33291f', li: '#a08c66', in: '#141a1a' }) + shelf(964, 250, 440, 420, 4, 42, { boxes: true, dim: 0.22, wood: '#4a3d30', sh: '#2a221b', li: '#8a7857', in: '#121818' });
    // card index: one drawer pulled out
    s += E(1230, 872, 200, 14, '#0b1112', { opacity: 0.7 }) + F('M1060 560H1410V866H1060Z', '#6b4a35', '#33241b', '#c79a68', { sx: -60, sy: 0 });
    for (i = 0; i < 12; i++) { var cx = 1076 + (i % 3) * 94, cy = 578 + Math.floor(i / 3) * 72; if (i === 4) continue; s += R(cx, cy, 84, 60, '#7d583f') + R(cx, cy, 84, 3, '#b98a5c') + R(cx + 24, cy + 14, 36, 16, '#e6dfb8') + L('M' + (cx + 34) + ' 0m0 ' + (cy + 43) + 'h16', '#d9a75a', 5); }
    s += R(1170, 650, 84, 60, '#14100e') + F('M1156 672H1240V734H1156Z', '#8a6040', '#4f3527', '#d9ad78', { sx: -14 }) + P('M1162 672L1168 654H1246L1240 672Z', '#e6dfb8') + L('M1168 660H1243M1166 666H1241', '#a89a70', 2) + R(1180, 686, 36, 16, '#e6dfb8') + L('M1190 716h16', '#d9a75a', 5);
    // the lamp, and the table it was left burning on
    s += L('M800 30V196', '#0f1719', 5) + P('M800 236L1130 780H470Z', LAMP, { opacity: 0.12 }) + glow(800, 236, 420, LAMP, 1.200) + F('M742 236C746 206 770 194 800 194C830 194 854 206 858 236Z', '#3d5f5c', '#1b3536', '#a9c8bd', { sx: -24, sy: -4 }) + E(800, 238, 40, 9, '#ffe2a8');
    s += E(790, 862, 280, 16, '#0b1112', { opacity: 0.6 }) + table(790, 760, 520, 110, '#8a6040', '#43301f', '#e9bd88');
    s += '<g transform="rotate(-3 700 748)">' + P('M600 734H700L706 758H590Z', '#f2f4e4') + P('M706 734H800L816 758H708Z', '#d8dfca') + L('M614 740H690M612 746H692M608 752H694M716 740H790M718 746H796M720 752H800', '#8fa09c', 2) + P('M590 758H816V764H588Z', '#7b3246') + '</g>' + F('M880 708H980V754H880Z', '#9b8a66', '#5f5238', '#d9c89a', { sx: -20 }) + R(906, 722, 40, 14, '#eef1e3') + F('M860 752L894 730L936 744L900 768Z', '#eef1e3', '#b8c5b9', null) + C(560, 748, 8, '#d9a75a') + L('M552 748H520M530 748V756M538 748V754', '#d9a75a', 5);
    s += F('M130 900V760H300V900Z', '#7d6c4c', '#453b29', '#b8a478', { sx: -40, sy: 0 }) + F('M160 760V680H290V760Z', '#8d7a58', '#4f432e', '#c9b586', { sx: -30, sy: 0 }) + R(196, 706, 50, 22, '#e6dfb8') + R(176, 800, 60, 26, '#e6dfb8');
    return s + shade(0.4);
  };
  BG.tournament = function () {
    var s = R(0, 0, 1600, 900, '#12282c'), i, j, dk = '', q = 46, bx = 616, by = 104;
    s += R(240, 0, 1120, 640, '#1f4549') + P('M240 0H1360V640H240Z', '#1f4549'); for (i = 0; i < 14; i++) s += R(240 + i * 80, 0, 40, 640, '#234d50');
    // the great demonstration board
    s += L('M700 0V90M900 0V90', '#0c2022', 6) + F('M590 78H1010V498H590Z', '#8a6040', '#4a3225', '#e9bd88', { sx: -14, sy: -12 }) + R(bx, by, q * 8, q * 8, '#dfe6cf');
    for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) if ((i + j) % 2) dk += 'M' + (bx + i * q) + ' ' + (by + j * q) + 'h' + q + 'v' + q + 'h-' + q + 'Z';
    s += P(dk, '#5f948a');
    'r0,0 b2,0 q3,0 k6,0 r5,0 p0,1 p1,1 p5,1 p6,1 p7,1 n5,2 p4,3 P4,4 B2,4 N5,5 P0,6 P1,6 P2,6 P5,6 P6,6 P7,6 R0,7 Q3,7 R4,7 K6,7'.split(' ').forEach(function (m) { var w = m[0] < 'a', a = m.slice(1).split(','); s += chess(m[0].toUpperCase(), bx + (+a[0] + 0.5) * q, by + (+a[1] + 0.94) * q, q / 108, w ? '#fbfcf0' : '#10231f', w ? '#b3c4b7' : '#081616'); });
    s += banner(420, 90, 110, 300, '#7b3246', '#4d2034', 'K') + banner(1070, 90, 110, 300, '#7b3246', '#4d2034', 'K');
    // stage
    s += P('M240 600H1360L1600 740H0Z', '#8a5a3e') + L('M400 600L160 740M560 600L420 740M720 600L670 740M880 600L930 740M1040 600L1180 740M1200 600L1440 740', '#6b4330', 3) + R(0, 740, 1600, 44, '#4a2f24') + R(0, 740, 1600, 5, '#e9bd88');
    // spotlights
    s += P('M430 0H500L1080 680C1000 720 600 720 520 680Z', '#fbeecb', { opacity: 0.1 }) + P('M1170 0H1100L520 680C600 720 1000 720 1080 680Z', '#fbeecb', { opacity: 0.09 }) + E(800, 684, 290, 40, '#fbeecb', { opacity: 0.22 });
    // table and two empty chairs
    s += chair(572, 706, 0.92, '#8c3a4f', '#4d2034', '#d98590') + chair(1028, 706, 0.92, '#702c40', '#3d182b', '#a9535f') + E(800, 706, 210, 14, '#2a1a14', { opacity: 0.55 }) + P('M640 590H960L970 700H630Z', '#26474b') + P('M860 590H960L970 700H870Z', '#152f34') + L('M690 596L686 700M750 596L748 700M810 596V700M880 596L884 700', '#1c3a3e', 4) + P('M650 566H950L972 594H628Z', '#336064') + L('M650 566L628 594H972', '#9cc4bb', 3) + board(790, 588, 170, 22, MEN);
    s += F('M906 586V556H950V586Z', '#8a6040', '#4a3225', '#e9bd88', { sx: -8, sy: -4 }) + C(918, 571, 8.500, '#f2f4e4') + C(938, 571, 8.500, '#f2f4e4') + L('M918 571V565M938 571L943 568', INK, 2) + R(914, 551, 8, 5, WAX) + R(934, 553, 8, 3, '#d9a75a') + F('M660 586L664 560H676L680 586Z', '#cfe3da', '#8fb3a6', '#fff', { sx: -5 });
    s += curtain(0, 340, 720, '#7b2f3d', '#4d1c2a', '#c9707c') + curtain(1600, 340, 720, '#6a2734', '#421724', null, true) + P('M0 0H1600V46C1500 90 1400 90 1300 46C1200 90 1100 90 1000 46C900 90 700 90 600 46C500 90 400 90 300 46C200 90 100 90 0 46Z', '#8a3645') + L('M0 46C100 90 200 90 300 46C400 90 500 90 600 46C700 90 900 90 1000 46C1100 90 1200 90 1300 46C1400 90 1500 90 1600 46', '#d9a75a', 6);
    // the audience, holding its breath
    function row(y, h, col, li, seed) { var r = rng(seed), o = '', l = '', x; for (x = -30; x < 1640; x += h * (1.05 + r() * 0.35)) { var a = h * (0.34 + r() * 0.05), yy = y + r() * 16; o += 'M' + r1(x - a) + ' ' + r1(yy) + 'C' + [x - a, yy - a * 1.6, x + a, yy - a * 1.6, x + a, yy].map(r1).join(' ') + 'C' + [x + a, yy + a * 0.8, x + a * 0.4, yy + a * 1.100, x + a * 0.4, yy + a * 1.3].map(r1).join(' ') + 'C' + [x + a * 1.500, yy + a * 1.5, x + a * 1.9, yy + a * 2, x + a * 1.9, 960].map(r1).join(' ') + 'H' + r1(x - a * 1.9) + 'C' + [x - a * 1.9, yy + a * 2, x - a * 1.5, yy + a * 1.5, x - a * 0.4, yy + a * 1.3].map(r1).join(' ') + 'C' + [x - a * 0.4, yy + a * 1.1, x - a, yy + a * 0.8, x - a, yy].map(r1).join(' ') + 'Z'; l += 'M' + r1(x - a * 0.95) + ' ' + r1(yy - a * 0.2) + 'C' + [x - a * 0.85, yy - a * 1.15, x - a * 0.3, yy - a * 1.2, x + a * 0.15, yy - a * 1.18].map(r1).join(' '); if (r() < 0.3) o += 'M' + r1(x + a * 0.7) + ' ' + r1(yy - a * 1.05) + 'a' + r1(a * 0.42) + ' ' + r1(a * 0.42) + ' 0 1 1 0.100 0Z'; } return P(o, col) + L(l, li, 3); }
    s += row(800, 84, '#1a3a3f', '#5d8c8b', 51) + row(866, 112, '#0c2023', '#2f6d68', 52);
    return s;
  };
  BG.prison = function () {
    var s = R(0, 0, 1600, 900, '#4b5f5f'), i, bl = '';
    for (i = 0; i < 10; i++) { var y = i * 66; bl += 'M0 ' + y + 'H1600'; for (var x = (i % 2) * 90; x < 1600; x += 180) bl += 'M' + x + ' ' + y + 'v66'; }
    s += L(bl, '#425455', 4) + P('M1000 0H1600V640H1240Z', '#2c3c3f', { opacity: 0.45 }) + R(0, 430, 1600, 210, '#3a5552') + R(0, 430, 1600, 6, '#7f9a92') + R(0, 628, 1600, 22, '#263a3a') + boards(800, 280, 650, 900, 260, '#5e6d68', '#4b5a57');
    // high barred window
    s += nightWin('M560 70H860V250H560Z', 560, 70, 300, 180, { nx: 1, ny: 1, mx: 650, my: 136, mr: 30, frame: '#7f9a92', frameSh: '#2a3b3d', frameLi: '#cfdccf', pines: false }); for (i = 0; i < 6; i++) s += R(590 + i * 46, 62, 11, 196, '#17252a') + R(590 + i * 46, 62, 2.500, 196, '#a9c8bd');
    s += beam([[560, 256], [860, 256], [1200, 900], [620, 900]], 0.13);
    for (i = 0; i < 6; i++) s += P(pts([[712 + i * 74, 740], [752 + i * 74, 738], [812 + i * 84, 890], [764 + i * 84, 892]]), '#dcebdd', { opacity: 0.2 });
    // steel door
    s += F('M1220 170H1450V640H1220Z', '#5b7676', '#33494c', '#a9c8bd', { sx: -50, sy: 0 }) + R(1276, 226, 120, 60, '#17252a') + L('M1306 226V286M1336 226V286M1366 226V286', '#8fa8a3', 6) + R(1250, 440, 170, 10, '#33494c') + R(1236, 470, 36, 60, '#33494c') + C(1254, 500, 8, '#c9d6cb') + [190, 330, 560, 616].map(function (y) { return C(1238, y, 4, '#33494c') + C(1430, y, 4, '#23373a'); }).join('');
    s += F('M220 190H350V320H220Z', '#dfe6cf', '#a7bcb1', null, { sx: 0, sy: 0 }) + L('M238 214H330M238 236H316M238 258H332M238 280H290', '#8fa09c', 5) + C(420, 236, 48, '#263a3a') + C(420, 236, 41, '#eef1e3') + L('M420 236V206M420 236L440 236', INK, 5);
    // strip lamp
    s += L('M700 0V28M1020 0V28', '#263a3a', 5) + R(660, 26, 400, 14, '#dcebd8') + R(660, 24, 400, 4, '#263a3a');
    // visiting table, two chairs, one game in progress
    s += chair(486, 846, 1.120, '#6d8a88', '#33494c', '#b9d0c5') + chair(1120, 846, 1.120, '#5d7877', '#2a3f42', null) + E(800, 850, 330, 18, '#22302f', { opacity: 0.55 }) + table(800, 716, 600, 134, '#a3b0a2', '#3f5353', '#eef4e4') + board(800, 708, 230, 32, [['K', 6, 7], ['R', 5, 7], ['Q', 3, 5], ['B', 2, 4], ['P', 5, 6], ['P', 6, 6], ['P', 7, 6], ['N', 5, 4], ['k', 6, 0], ['r', 5, 0], ['q', 3, 1], ['p', 5, 1], ['p', 6, 1], ['p', 7, 2], ['n', 2, 2], ['b', 1, 1]]);
    s += F('M590 706L596 676H624L630 706Z', '#e6ebdc', '#a7bcb1', '#fff', { sx: -10 }) + F('M986 706L990 676H1016L1022 706Z', '#e6ebdc', '#a7bcb1', '#fff', { sx: -10 });
    return s + shade(0.38);
  };
  BG.study = function () {
    var s = R(0, 0, 1600, 900, '#26393b'), i;
    for (i = 0; i < 11; i++) s += L('M' + (i * 160 + 10) + ' 60H' + (i * 160 + 150) + 'V520H' + (i * 160 + 10) + 'Z', '#1c2c2f', 5);
    s += R(0, 0, 1600, 40, '#3c2920') + R(0, 40, 1600, 5, '#c79a68') + R(0, 560, 1600, 96, '#3c2920') + R(0, 560, 1600, 6, '#c79a68') + boards(800, 300, 654, 900, 140, '#43301f', '#2b1e16') + P('M260 740H1340L1500 900H100Z', '#5a2433') + P('M300 756H1300L1420 880H180Z', '#702c40') + P('M340 770H1260L1350 862H250Z', '#5a2433');
    s += nightWin(arch(600, 100, 400, 440), 600, 100, 400, 440, { nx: 4, ny: 4, mx: 728, my: 220, mr: 40, frame: '#8a6040', frameSh: '#33241b', frameLi: '#e9bd88' }) + curtain(530, 190, 600, '#7b2f3d', '#4d1c2a', '#c9707c') + curtain(1070, 190, 600, '#6a2734', '#421724', null, true) + R(500, 44, 600, 14, '#b5803f') + R(500, 44, 600, 4, '#ffe0a0') + C(500, 51, 13, '#d9a75a') + C(1100, 51, 13, '#8a5c2c');
    s += shelf(60, 90, 400, 540, 6, 61, { dim: 0.06 }) + shelf(1140, 90, 400, 540, 6, 62, { dim: 0.24 });
    // a whole shelf of the same famous book
    s += R(72, 262, 380, 82, '#1d2422'); for (i = 0; i < 17; i++) s += R(78 + i * 22, 276, 20, 67, i % 2 ? '#a83a30' : '#b8443a') + R(82 + i * 22, 288, 12, 14, '#edbd6a') + R(82 + i * 22, 328, 12, 3, '#edbd6a');
    s += R(1152, 172, 380, 82, '#141c1c') + chess('K', 1200, 254, 0.72, '#d9a75a', '#8a5c2c', '#ffe0a0') + chess('Q', 1290, 254, 0.7, '#d9a75a', '#8a5c2c', '#ffe0a0') + F('M1376 254V244H1386V232C1366 226 1360 206 1360 186H1430C1430 206 1424 226 1404 232V244H1414V254Z', '#d9a75a', '#8a5c2c', '#ffe0a0', { sx: -14 }) + F('M1456 254V190H1516V254Z', '#c78a3c', '#7a4a1c', '#ffdc9a', { sx: -8 }) + R(1463, 198, 46, 46, '#26474b') + chess('N', 1486, 242, 0.42, '#d6d2bd', '#8f9688');
    // high-backed chair, then the desk like a rampart
    s += F('M706 640V400C706 350 740 336 800 336C860 336 894 350 894 400V640Z', '#4a2f24', '#241612', '#a5704a', { sx: -40, sy: -6 }) + F('M724 640V408C724 366 754 354 800 354C846 354 876 366 876 408V640Z', '#26544f', '#133532', '#6fa394', { sx: -36, sy: -6 }); [[770, 420], [830, 420], [800, 460], [770, 500], [830, 500]].forEach(function (p) { s += C(p[0], p[1], 5, '#133532'); });
    s += E(800, 862, 460, 20, '#120b09', { opacity: 0.6 }) + F('M400 850V640H1200V850Z', '#6b4330', '#341f18', '#b9835a', { sx: -150, sy: 0 }) + P('M376 590H1224L1256 640H344Z', '#8a5a3e') + P('M344 640H1256V656H344Z', '#4a2f24') + L('M376 590L344 640H1256', '#e9bd88', 4) + P('M560 596H1040L1056 632H544Z', '#26544f');
    [[430, 170], [1000, 170]].forEach(function (p, k) { s += [676, 736, 796].map(function (y) { return R(p[0], y, p[1], 50, k ? '#4f3024' : '#7d5039') + R(p[0], y, p[1], 3, k ? '#7d5039' : '#b9835a') + C(p[0] + p[1] / 2, y + 26, 6, k ? '#b5803f' : '#edbd6a'); }).join(''); }); s += R(630, 676, 340, 170, '#43281f') + chess('K', 800, 838, 1.450, '#6b4330', '#341f18', '#b9835a');
    s += lamp(1080, 624, 1.250, '#4d9d86') + books(470, 630, 1.150, 4, 63) + P('M690 602H790L794 626H682Z', '#f2f4e4') + L('M704 608H776M702 614H778M700 620H760', '#8fa09c', 2.200) + F('M820 604L900 600L906 624L824 628Z', '#e6dfb8', '#b3a47c', null, { sx: 0, sy: 0 }) + L('M822 606L866 618L902 602', '#a89a70', 2) + C(866, 618, 7, WAX) + F('M944 626V606H972V626Z', '#1b2830', '#0c1418', '#7fa69c', { sx: -8 }) + L('M960 606C966 570 984 544 1006 530C1002 556 984 584 962 606', '#f2f4e4', 3) + P('M960 604C966 570 984 544 1006 530C1002 556 984 584 960 604Z', '#dfe8da');
    return s + shade(0.36);
  };

  // ---------- evidence ----------
  var EV = {
    article: function () {
      var s = '<g transform="rotate(-3 100 70)">' + R(43, 10, 122, 124, '#0a1f22', { opacity: 0.45 }) + F('M38 6L74 4L118 7L160 5V130L122 128L80 131L38 128Z', '#e4e1cc', '#bdb99f', '#fbf9ea', { sx: -5, sy: -4 }), i, d = '';
      s += L('M46 14H152M46 17H152', INK, 1.4);
      ['Champion', 'caught cheating'].forEach(function (t, i) { s += '<text x="99" y="' + (34 + i * 16) + '" text-anchor="middle" font-family="Grenze, Georgia, serif" font-weight="600" font-size="' + (i ? 16 : 20) + '" fill="' + INK + '">' + t + '</text>'; });
      s += R(46, 57, 48, 54, '#6f766f') + clip('M48 59H92V109H48Z', R(48, 59, 44, 50, '#a9aea2') + '<g style="filter:grayscale(1)"><g transform="translate(43 48) scale(0.135)">' + WHO.tobias('neutral', true) + '</g></g>');
      for (i = 0; i < 8; i++) d += 'M101 ' + (60 + i * 7) + 'H' + (152 - i * 5 % 9);
      return s + L(d + 'M46 118H94M101 118H140', '#8a8a78', 2.2) + L('M101 77H150', WAX, 2.6) + '</g>';
    },
    ledger: function () {
      var s = E(102, 124, 84, 7, '#0a1f22', { opacity: 0.5 }) + P('M14 24L98 18L186 24V120L98 126L14 120Z', '#2f7350') + F('M20 20C46 12 78 14 99 24V118C78 108 46 108 20 114Z', '#f2f4e4', null, '#ffffff', {}) + F('M99 24C120 14 154 12 180 20V114C154 108 120 108 99 118Z', '#dfe3cd', null, null) + P('M99 24C112 18 118 17 126 16V109C116 110 106 114 99 118Z', '#b9c4b1'), i, w = [26, 34, 22, 30, 28, 36, 24];
      s += L('M72 22V104M150 20V104', '#d98a7a', 1.200) + L('M30 26C50 22 60 23 68 25M110 28C124 22 136 21 144 21', INK, 2.600);
      for (i = 0; i < 7; i++) { var y = 38 + i * 10; s += L('M28 ' + y + 'h' + w[i] + 'M78 ' + (y + 1) + 'h13M108 ' + (y + 1) + 'h' + w[6 - i] + 'M156 ' + y + 'h16', '#5d7470', 2); }
      return s + '<path d="M104 62C116 54 168 52 178 62C184 74 160 80 136 79C112 78 98 72 104 62C110 56 130 52 150 53" fill="none" stroke="' + WAX + '" stroke-width="3" stroke-linecap="round"/>';
    },
    scoresheet: function () {
      var s = '<g transform="rotate(-4 100 70)">' + R(47, 11, 112, 124, '#0a1f22', { opacity: 0.45 }) + F('M42 6H154V130H42Z', '#f2f4e4', null, '#ffffff', {}) + P('M154 130H132L154 108Z', '#a7bcb1') + P('M132 130L136 112L154 108Z', '#d3dbc8'), i;
      s += L('M52 17H112M52 25H92', INK, 2.800) + L('M52 34H144M52 46H144M52 58H144M52 70H144M52 82H144M52 94H144M52 106H132M66 34V118M105 34V118', '#a7bcb1', 1.300);
      for (i = 0; i < 6; i++) s += L('M56 ' + (43 + i * 12) + 'l3 -4M71 ' + (43 + i * 12) + 'c4 -7 6 3 10 -2s6 -4 12 0M110 ' + (43 + i * 12) + 'c5 -6 5 3 11 -3s8 2 ' + (8 + i % 3 * 3) + ' 1', '#26474b', 1.900);
      return s + L('M96 76l4 5l8 -11M137 76l4 5l8 -11M96 100l4 5l8 -11', WAX, 3) + '</g>' + '<g transform="rotate(38 160 96)">' + R(156, 44, 9, 72, '#d9a75a') + R(162, 44, 3, 72, '#a3713a') + P('M156 116H165L160.500 128Z', '#e6dfb8') + P('M159 124H162L160.500 128Z', INK) + R(156, 38, 9, 8, WAX) + '</g>';
    },
    chair: function () {
      var s = E(74, 128, 52, 6, '#0a1f22', { opacity: 0.5 }) + P('M44 82L38 126H46L54 82ZM98 82L104 126H112L106 82Z', '#43281f') + F('M42 12C42 6 108 6 108 12L104 70H46Z', '#8c3a4f', '#4d2034', '#d98590', { sx: -14, sy: -3 }) + L('M42 12C42 6 108 6 108 12L104 70H46Z', '#6b4330', 6) + F('M34 70H116L122 86H28Z', '#8c3a4f', '#4d2034', '#d98590', { sx: -16, sy: -4 }) + R(28, 85, 94, 6, '#6b4330') + C(62, 30, 2.500, '#d98590') + C(88, 30, 2.500, '#c4707c') + C(75, 44, 2.500, '#c4707c') + C(62, 56, 2.500, '#d98590') + C(88, 56, 2.500, '#c4707c');
      s += P('M52 86L78 86L72 98L58 96Z', '#17252a') + L('M60 91h10', WAX, 2.500);
      return s + L('M106 40C120 36 128 40 134 48', '#c9b48a', 2.500) + '<g transform="rotate(7 154 82)">' + F('M126 50L134 42H184V126H126Z', '#f2f4e4', '#c3cfbd', '#ffffff', { sx: -6, sy: -4 }) + C(136, 52, 3, '#17474a') + L('M146 54H174M134 66H174M134 76H166M134 86H172', '#5d7470', 2.400) + R(132, 96, 42, 18, 'none', { stroke: WAX, 'stroke-width': 2.600, rx: 2 }) + L('M138 105H168', WAX, 3) + '</g>';
    },
    notebook: function () {
      return E(104, 128, 66, 6, '#0a1f22', { opacity: 0.5 }) + '<g transform="rotate(-6 100 70)">' + P('M56 12H152V130H56Z', '#d8dfca') + L('M60 128H150M60 125H150M60 122H150', '#97aaa2', 1.200) + F('M48 8H140C146 8 148 10 148 16V116C148 122 146 124 140 124H48Z', '#26544f', '#133532', '#8dbcab', { sx: -16, sy: -4, lx: 3, ly: 2 }) + P('M48 8H62V124H48Z', '#a5512f') + P('M48 8H51V124H48Z', '#e9a06a') + P('M148 100V116C148 122 146 124 140 124H124Z', '#a5512f') + P('M148 8V26L130 8Z', '#8a4329') + F('M76 24H132V46H76Z', '#f2f4e4', '#c3cfbd', null, { sx: -4, sy: -2 }) + L('M83 32C88 27 92 36 97 31S108 35 113 31M84 40H108', '#26474b', 2) + chess('P', 104, 108, 0.56, '#d9c08a', '#94753f', '#fff0c4') + L('M136 10C139 50 139 90 136 122', '#17191f', 3.500) + '</g>' + L('M118 126C120 136 116 138 122 139', WAX, 4);
    },
    letter: function () {
      return E(100, 126, 78, 6, '#0a1f22', { opacity: 0.5 }) + '<g transform="rotate(4 100 60)">' + F('M42 6H158V86H42Z', '#f2f4e4', '#c9d3bd', '#ffffff', { sx: -8, sy: 0 }) + L('M54 18C66 12 74 22 86 17M54 30H146M54 40H140M54 50H144', '#26474b', 2.200) + '</g>' + F('M22 52L100 96L178 52V124H22Z', '#d9c9a0', '#a08c62', '#f7ecc8', { sx: -10, sy: -3 }) + P('M22 124L84 86H116L178 124Z', '#c4b286') + L('M22 124L84 87M178 124L116 87', '#94804f', 2) + F('M100 78C110 74 118 82 119 91C124 102 113 114 101 113C88 115 78 105 81 94C80 83 90 75 100 78Z', WAX, '#9c3331', '#ff9478', { sx: -7, sy: -5, lx: 3, ly: 3 }) + C(100, 95, 12, '#c94733') + chess('K', 100, 104, 0.2, '#ffb5a0', '#e2806c');
    }
  };
  function evidence(id) { return svg(200, 140, (EV[id] || EV.letter)(), { width: '100%', height: '100%' }); }
  function wrapBg(id) { return svg(1600, 900, (BG[id] || BG.hall || BG.lake)(), { width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid slice' }); }
  function bg(id) { return wrapBg(id); }
  function title() { return wrapBg('title'); }
  globalThis.Art = { portrait: portrait, bg: bg, title: title, piece: piece, icon: icon, evidence: evidence };
})();
