/* Engine: chess rules, search, and the foes' playing styles. No DOM. See CONTRACT.md. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- tables
  // Internal cells: 0 empty, 1-6 white P N B R Q K, 9-14 black, 7 wall.
  var LET = ' PNBRQK';
  var VAL = [0, 1, 3, 3, 5, 9, 0, 0];
  var CP = [0, 100, 310, 325, 500, 930, 0, 0];
  var WALL = 7;
  var MATE = 100000, INF = 1000000;
  var DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]; // 0-3 straight, 4-7 diagonal
  var value = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };

  function now() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }

  function encode(cell) {
    if (!cell) return 0;
    if (cell === '#') return WALL;
    return LET.indexOf(cell[1]) + (cell[0] === 'b' ? 8 : 0);
  }
  function decode(c) {
    if (!c) return null;
    if (c === WALL) return '#';
    return (c > 7 ? 'b' : 'w') + LET[c & 7];
  }

  var tables = {};
  function table(w, h) {
    var key = w + 'x' + h;
    if (tables[key]) return tables[key];
    var T = { rays: [], knight: [], king: [], cen: [] };
    for (var i = 0; i < w * h; i++) {
      var f = i % w, r = (i / w) | 0;
      var hop = function (list) {
        return list.filter(function (d) {
          return f + d[0] >= 0 && f + d[0] < w && r + d[1] >= 0 && r + d[1] < h;
        }).map(function (d) { return (r + d[1]) * w + f + d[0]; });
      };
      T.rays.push(DIRS.map(function (d) {
        var out = [], x = f + d[0], y = r + d[1];
        while (x >= 0 && x < w && y >= 0 && y < h) { out.push(y * w + x); x += d[0]; y += d[1]; }
        return out;
      }));
      T.knight.push(hop([[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]));
      T.king.push(hop(DIRS));
      T.cen.push(-(Math.abs(2 * f - (w - 1)) + Math.abs(2 * r - (h - 1))) / 2); // 0 .. -7, higher = more central
    }
    return (tables[key] = T);
  }

  // Zobrist keys (fixed seed, so behaviour is reproducible)
  var Z1 = new Int32Array(16 * 64), Z2 = new Int32Array(16 * 64), ZX1 = new Int32Array(90), ZX2 = new Int32Array(90);
  (function () {
    var s = 0x2F6E2B1;
    function rnd() { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) | 0; }
    [Z1, Z2, ZX1, ZX2].forEach(function (a) { for (var i = 0; i < a.length; i++) a[i] = rnd(); });
  })();
  // ZX index: 0 = side, 1-16 = castling rights, 20-83 = e.p. square

  // ---------------------------------------------------------------- internal state
  // Moves are ints: from | to<<6 | promo<<12 | flag<<15 (1 e.p., 2 castle, 3 double step)
  function G(pos) {
    this.w = pos.w; this.h = pos.h; this.n = pos.w * pos.h;
    this.T = table(pos.w, pos.h);
    this.b = new Int8Array(this.n);
    this.k = [-1, -1];
    for (var i = 0; i < this.n; i++) {
      var c = this.b[i] = encode(pos.board[i]);
      if ((c & 7) === 6) this.k[c >> 3] = i;
    }
    this.side = pos.turn === 'b' ? 1 : 0;
    var cs = pos.castling || '-';
    this.cast = pos.w === 8 && pos.h === 8
      ? (cs.indexOf('K') >= 0 ? 1 : 0) | (cs.indexOf('Q') >= 0 ? 2 : 0) | (cs.indexOf('k') >= 0 ? 4 : 0) | (cs.indexOf('q') >= 0 ? 8 : 0) : 0;
    this.ep = pos.ep == null ? -1 : pos.ep;
    this.half = pos.half || 0;
    this.st = [];
    this.h1 = 0; this.h2 = 0;
    for (i = 0; i < this.n; i++) if (this.b[i]) { this.h1 ^= Z1[this.b[i] * 64 + i]; this.h2 ^= Z2[this.b[i] * 64 + i]; }
    this.mix();
  }
  G.prototype.mix = function () { // toggles side/castling/ep part of the hash
    if (this.side) { this.h1 ^= ZX1[0]; this.h2 ^= ZX2[0]; }
    this.h1 ^= ZX1[1 + this.cast]; this.h2 ^= ZX2[1 + this.cast];
    if (this.ep >= 0) { this.h1 ^= ZX1[20 + this.ep]; this.h2 ^= ZX2[20 + this.ep]; }
  };
  G.prototype.put = function (i, c) {
    var o = this.b[i];
    if (o) { this.h1 ^= Z1[o * 64 + i]; this.h2 ^= Z2[o * 64 + i]; }
    if (c) { this.h1 ^= Z1[c * 64 + i]; this.h2 ^= Z2[c * 64 + i]; }
    this.b[i] = c;
  };
  var CASTMASK = { 0: 13, 7: 14, 4: 12, 56: 7, 63: 11, 60: 3 };
  G.prototype.make = function (m) {
    var from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >> 15;
    var c = this.b[from], cap = this.b[to], side = this.side;
    this.st.push(cap, this.cast, this.ep, this.half, this.h1, this.h2);
    this.mix();
    this.half = (cap || (c & 7) === 1) ? 0 : this.half + 1;
    this.put(from, 0);
    this.put(to, promo ? promo + side * 8 : c);
    if ((c & 7) === 6) this.k[side] = to;
    if (flag === 1) this.put(to + (side ? this.w : -this.w), 0);
    else if (flag === 2) {
      if (to > from) { this.put(to + 1, 0); this.put(to - 1, 4 + side * 8); }
      else { this.put(to - 2, 0); this.put(to + 1, 4 + side * 8); }
    }
    this.ep = flag === 3 && this.n === 64 ? (from + to) >> 1 : -1;
    if (this.cast) {
      if (CASTMASK[from] !== undefined) this.cast &= CASTMASK[from];
      if (CASTMASK[to] !== undefined) this.cast &= CASTMASK[to];
    }
    this.side = side ^ 1;
    this.mix();
  };
  G.prototype.unmake = function (m) {
    var from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >> 15, st = this.st;
    var side = this.side ^= 1, c = promo ? 1 + side * 8 : this.b[to];
    var h2 = st.pop(), h1 = st.pop();
    this.half = st.pop(); this.ep = st.pop(); this.cast = st.pop();
    this.b[from] = c; this.b[to] = st.pop();
    if ((c & 7) === 6) this.k[side] = from;
    if (flag === 1) this.b[to + (side ? this.w : -this.w)] = side ? 1 : 9;
    else if (flag === 2) {
      if (to > from) { this.b[to + 1] = 4 + side * 8; this.b[to - 1] = 0; }
      else { this.b[to - 2] = 4 + side * 8; this.b[to + 1] = 0; }
    }
    this.h1 = h1; this.h2 = h2;
  };
  // Is square s attacked by side `by`?
  G.prototype.hit = function (s, by) {
    var b = this.b, T = this.T, o = by * 8, i, j, c, l;
    l = T.knight[s]; for (i = 0; i < l.length; i++) if (b[l[i]] === 2 + o) return true;
    l = T.king[s]; for (i = 0; i < l.length; i++) if (b[l[i]] === 6 + o) return true;
    var f = s % this.w, p = by ? s + this.w : s - this.w;
    if (p >= 0 && p < this.n) {
      if (f > 0 && b[p - 1] === 1 + o) return true;
      if (f < this.w - 1 && b[p + 1] === 1 + o) return true;
    }
    var R = T.rays[s];
    for (i = 0; i < 8; i++) {
      l = R[i];
      for (j = 0; j < l.length; j++) {
        c = b[l[j]];
        if (!c) continue;
        if (c === 5 + o || c === (i < 4 ? 4 : 3) + o) return true;
        break;
      }
    }
    return false;
  };
  G.prototype.checked = function (side) { return this.k[side] >= 0 && this.hit(this.k[side], side ^ 1); };
  // Squares attacked from s (own pieces included, walls excluded)
  G.prototype.reach = function (s) {
    var b = this.b, c = b[s], t = c & 7, out = [], i, j, l;
    if (!c || c === WALL) return out;
    if (t === 1) {
      var f = s % this.w, p = c > 7 ? s - this.w : s + this.w;
      if (p >= 0 && p < this.n) { if (f > 0) out.push(p - 1); if (f < this.w - 1) out.push(p + 1); }
    } else if (t === 2 || t === 6) out = (t === 2 ? this.T.knight : this.T.king)[s].slice();
    else for (i = t === 3 ? 4 : 0; i < (t === 4 ? 4 : 8); i++) {
      l = this.T.rays[s][i];
      for (j = 0; j < l.length; j++) { out.push(l[j]); if (b[l[j]]) break; }
    }
    return out.filter(function (q) { return b[q] !== WALL; });
  };
  // Pseudo-legal moves. capsOnly: captures and promotions. King captures are never generated.
  G.prototype.gen = function (capsOnly, only) {
    var b = this.b, w = this.w, n = this.n, side = this.side, T = this.T, out = [], s, i, j, l, c, t, d, q;
    function ok(c) { return c && c !== WALL && (c >> 3) !== side && (c & 7) !== 6; }
    for (s = 0; s < n; s++) {
      c = b[s];
      if (!c || c === WALL || (c >> 3) !== side || (only >= 0 && s !== only)) continue;
      t = c & 7;
      if (t === 1) {
        var up = side ? -w : w, to = s + up, f = s % w, r = (s / w) | 0;
        if (to < 0 || to >= n) continue;
        var last = side ? r === 1 : r === this.h - 2;
        if (!b[to]) {
          if (last) for (i = 5; i > 1; i--) out.push(s | to << 6 | i << 12);
          else if (!capsOnly) {
            out.push(s | to << 6);
            if (this.h >= 6 && r === (side ? this.h - 2 : 1) && !b[to + up]) out.push(s | (to + up) << 6 | 3 << 15);
          }
        }
        for (d = -1; d < 2; d += 2) {
          if (f + d < 0 || f + d >= w) continue;
          q = to + d;
          if (ok(b[q])) {
            if (last) for (i = 5; i > 1; i--) out.push(s | q << 6 | i << 12);
            else out.push(s | q << 6);
          } else if (q === this.ep && !b[q] && n === 64 && b[q - up] === (side ? 1 : 9) && r === (side ? 3 : 4)) out.push(s | q << 6 | 1 << 15);
        }
      } else if (t === 2 || t === 6) {
        l = (t === 2 ? T.knight : T.king)[s];
        for (i = 0; i < l.length; i++) { q = b[l[i]]; if (q ? ok(q) : !capsOnly) out.push(s | l[i] << 6); }
        if (t === 6 && !capsOnly && this.cast) {
          var home = side ? 60 : 4, bits = side ? this.cast >> 2 : this.cast, rook = 4 + side * 8;
          if (s === home && (bits & 3) && !this.hit(s, side ^ 1)) {
            if ((bits & 1) && b[s + 3] === rook && !b[s + 1] && !b[s + 2] && !this.hit(s + 1, side ^ 1)) out.push(s | (s + 2) << 6 | 2 << 15);
            if ((bits & 2) && b[s - 4] === rook && !b[s - 1] && !b[s - 2] && !b[s - 3] && !this.hit(s - 1, side ^ 1)) out.push(s | (s - 2) << 6 | 2 << 15);
          }
        }
      } else {
        for (i = t === 3 ? 4 : 0; i < (t === 4 ? 4 : 8); i++) {
          l = T.rays[s][i];
          for (j = 0; j < l.length; j++) {
            q = b[l[j]];
            if (!q) { if (!capsOnly) out.push(s | l[j] << 6); continue; }
            if (ok(q)) out.push(s | l[j] << 6);
            break;
          }
        }
      }
    }
    return out;
  };
  // make, but refuse (and undo) if it leaves the mover's king attacked
  G.prototype.tryMake = function (m) {
    var side = this.side;
    this.make(m);
    if (this.k[side] >= 0 && this.hit(this.k[side], side ^ 1)) { this.unmake(m); return false; }
    return true;
  };
  G.prototype.legal = function (only) {
    var g = this;
    return this.gen(false, only === undefined ? -1 : only).filter(function (m) {
      if (!g.tryMake(m)) return false;
      g.unmake(m); return true;
    });
  };
  G.prototype.anyLegal = function () {
    var l = this.gen(false, -1);
    for (var i = 0; i < l.length; i++) if (this.tryMake(l[i])) { this.unmake(l[i]); return true; }
    return false;
  };
  G.prototype.capOf = function (m) { return (m >> 15) === 1 ? 1 : this.b[(m >> 6) & 63] & 7; };
  // too little left for anyone to mate
  G.prototype.dead = function () {
    if (this.k[0] < 0 || this.k[1] < 0) return false;
    var minors = 0, bis = [], walls = false;
    for (var i = 0; i < this.n; i++) {
      var c = this.b[i], t = c & 7;
      if (!c || t === 6) continue;
      if (c === WALL) { walls = true; continue; }
      if (t === 1 || t > 3) return false;
      minors++;
      if (t === 3) bis.push((i % this.w + ((i / this.w) | 0)) & 1);
    }
    if (walls) return minors === 0;
    return minors < 2 || (bis.length === minors && bis.every(function (x) { return x === bis[0]; }));
  };

  // ---------------------------------------------------------------- public rules
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function parse(fen) {
    var p = String(fen).trim().split(/\s+/), rows = p[0].split('/'), h = rows.length, board = [], w = 0;
    for (var r = h - 1; r >= 0; r--) {
      var row = [];
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (ch >= '1' && ch <= '9') for (var k = +ch; k > 0; k--) row.push(null);
        else if (ch === '#') row.push('#');
        else if ('PNBRQKpnbrqk'.indexOf(ch) >= 0) row.push((ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase());
        else throw new Error('Bad FEN character "' + ch + '" in ' + fen);
      }
      if (r === h - 1) w = row.length;
      if (row.length !== w) throw new Error('Uneven rows in FEN ' + fen);
      board = board.concat(row);
    }
    if (w < 1 || w > 8 || h > 8) throw new Error('Board size not supported in FEN ' + fen);
    var pos = { w: w, h: h, board: board, turn: p[1] === 'b' ? 'b' : 'w', castling: p[2] || '-', ep: null, half: +(p[4] || 0) || 0, full: +(p[5] || 1) || 1 };
    if (p[3] && p[3] !== '-') pos.ep = sq(p[3], pos);
    return pos;
  }
  function fen(pos) {
    var rows = [];
    for (var r = pos.h - 1; r >= 0; r--) {
      var s = '', e = 0;
      for (var f = 0; f < pos.w; f++) {
        var c = pos.board[r * pos.w + f];
        if (!c) { e++; continue; }
        if (e) { s += e; e = 0; }
        s += c === '#' ? '#' : c[0] === 'w' ? c[1] : c[1].toLowerCase();
      }
      rows.push(s + (e || ''));
    }
    return rows.join('/') + ' ' + pos.turn + ' ' + (pos.castling || '-') + ' ' + (pos.ep == null ? '-' : name(pos.ep, pos)) + ' ' + pos.half + ' ' + pos.full;
  }
  function sq(nm, pos) {
    var f = nm.charCodeAt(0) - 97, r = +nm.slice(1) - 1;
    if (!(f >= 0 && f < pos.w && r >= 0 && r < pos.h)) throw new Error('Square ' + nm + ' is off the board');
    return r * pos.w + f;
  }
  function name(i, pos) { return String.fromCharCode(97 + i % pos.w) + (((i / pos.w) | 0) + 1); }

  function toObj(g, m) {
    var from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >> 15;
    var o = { from: from, to: to, piece: decode(g.b[from]) };
    if (flag === 1) { o.captured = g.side ? 'wP' : 'bP'; o.ep = true; }
    else if (g.b[to]) o.captured = decode(g.b[to]);
    if (promo) o.promo = LET[promo];
    if (flag === 2) o.castle = to > from ? 'K' : 'Q';
    return o;
  }
  // move object (or 'e2e4' string) -> int; special moves are recognised from the board
  function toInt(g, mv) {
    if (typeof mv === 'string') {
      var at = /^([a-h])([1-8])([a-h])([1-8])([qrbn]?)$/i.exec(mv);
      if (!at) throw new Error('Bad move ' + mv);
      mv = { from: (+at[2] - 1) * g.w + at[1].toLowerCase().charCodeAt(0) - 97, to: (+at[4] - 1) * g.w + at[3].toLowerCase().charCodeAt(0) - 97, promo: at[5] ? at[5].toUpperCase() : undefined };
    }
    var c = g.b[mv.from], t = c & 7, flag = 0, promo = 0, r = (mv.to / g.w) | 0, d = Math.abs(mv.to - mv.from);
    if (t === 1) {
      if (d === 2 * g.w) flag = 3;
      else if (d !== g.w && !g.b[mv.to] && mv.to === g.ep) flag = 1;
      if (r === (c > 7 ? 0 : g.h - 1)) promo = LET.indexOf(mv.promo || 'Q');
    } else if (t === 6 && g.n === 64 && d === 2 && mv.from === (c > 7 ? 60 : 4)) flag = 2;
    return mv.from | mv.to << 6 | promo << 12 | flag << 15;
  }
  function legalMoves(pos, from) {
    var g = new G(pos);
    return g.legal(from == null ? -1 : from).map(function (m) { return toObj(g, m); });
  }
  function toPos(g, full) {
    var c = g.cast;
    return {
      w: g.w, h: g.h, board: Array.from(g.b, decode), turn: g.side ? 'b' : 'w',
      castling: ((c & 1 ? 'K' : '') + (c & 2 ? 'Q' : '') + (c & 4 ? 'k' : '') + (c & 8 ? 'q' : '')) || '-',
      ep: g.ep < 0 ? null : g.ep, half: g.half, full: full
    };
  }
  function apply(pos, move) {
    var g = new G(pos), black = g.b[typeof move === 'string' ? toInt(g, move) & 63 : move.from] > 7;
    g.side = black ? 1 : 0;
    g.make(toInt(g, move));
    return toPos(g, pos.full + (black ? 1 : 0));
  }
  function pass(pos) {
    return { w: pos.w, h: pos.h, board: pos.board.slice(), turn: pos.turn === 'w' ? 'b' : 'w', castling: pos.castling, ep: null, half: pos.half, full: pos.full };
  }
  function sideOf(color) { return color === 'b' ? 1 : 0; }
  function inCheck(pos, color) { return new G(pos).checked(sideOf(color || pos.turn)); }
  function attacks(pos, from) { return new G(pos).reach(from); }
  function attackers(pos, idx, by) {
    var g = new G(pos), s = sideOf(by), out = [];
    for (var i = 0; i < g.n; i++) if (g.b[i] && g.b[i] !== WALL && (g.b[i] >> 3) === s && g.reach(i).indexOf(idx) >= 0) out.push(i);
    return out;
  }
  function visible(pos, color) {
    var g = new G(pos), s = sideOf(color), seen = new Set();
    g.side = s;
    for (var i = 0; i < g.n; i++) {
      if (!g.b[i] || g.b[i] === WALL || (g.b[i] >> 3) !== s) continue;
      seen.add(i);
      g.reach(i).forEach(function (q) { seen.add(q); });
    }
    g.gen(false, -1).forEach(function (m) { seen.add((m >> 6) & 63); });
    return seen;
  }
  function status(pos) {
    var g = new G(pos), chk = g.checked(g.side);
    function out(result, reason) { return { over: !!reason, result: result, reason: reason, check: chk }; }
    if (!g.anyLegal()) {
      if (chk) return out(g.side ? 'w' : 'b', 'checkmate');
      // A side with nothing on the board (explore levels) is not stalemated.
      if (g.b.some(function (c) { return c && c !== WALL && (c >> 3) === g.side; })) return out('draw', 'stalemate');
      return out(null, null);
    }
    if (g.dead()) return out('draw', 'material');
    if (g.half >= 100) return out('draw', 'fifty');
    return out(null, null);
  }
  function str(move, pos) { return name(move.from, pos) + name(move.to, pos) + (move.promo ? move.promo.toLowerCase() : ''); }
  function find(pos, s) {
    if (!s) return null;
    s = s.toLowerCase();
    var l = legalMoves(pos), i;
    for (i = 0; i < l.length; i++) if (str(l[i], pos) === s) return l[i];
    for (i = 0; i < l.length; i++) if (l[i].promo === 'Q' && str(l[i], pos) === s + 'q') return l[i];
    return null;
  }
  function san(pos, move) {
    var s, t = move.piece ? move.piece[1] : pos.board[move.from][1];
    if (move.castle) s = move.castle === 'K' ? 'O-O' : 'O-O-O';
    else {
      var cap = move.captured || move.ep;
      if (t === 'P') s = (cap ? name(move.from, pos)[0] : '');
      else {
        s = t;
        var rivals = legalMoves(pos).filter(function (m) { return m.to === move.to && m.from !== move.from && m.piece[1] === t; });
        if (rivals.length) {
          var me = name(move.from, pos);
          if (!rivals.some(function (m) { return name(m.from, pos)[0] === me[0]; })) s += me[0];
          else if (!rivals.some(function (m) { return name(m.from, pos)[1] === me[1]; })) s += me[1];
          else s += me;
        }
      }
      s += (cap ? 'x' : '') + name(move.to, pos) + (move.promo ? '=' + move.promo : '');
    }
    var st = status(apply(pos, move));
    return s + (st.reason === 'checkmate' ? '#' : st.check ? '+' : '');
  }
  function material(pos, color) {
    return pos.board.reduce(function (s, c) { return s + (c && c !== '#' && c[0] === color ? value[c[1]] : 0); }, 0);
  }

  // ---------------------------------------------------------------- exchanges
  // Best net gain (points) for the side to move from capturing on square t, both sides free to stop.
  function exchange(g, t) {
    var caps = g.gen(true, -1).filter(function (m) { return ((m >> 6) & 63) === t && (m >> 15) !== 1 && (!((m >> 12) & 7) || ((m >> 12) & 7) === 5); });
    caps.sort(function (a, b) { return (VAL[g.b[a & 63] & 7] || 20) - (VAL[g.b[b & 63] & 7] || 20); });
    for (var i = 0; i < caps.length; i++) {
      var m = caps[i], gain = VAL[g.b[t] & 7] + ((m >> 12) & 7 ? 8 : 0);
      if (!gain || !g.tryMake(m)) continue;
      var v = gain - exchange(g, t);
      g.unmake(m);
      return Math.max(0, v);
    }
    return 0;
  }
  function seeInt(g, m) {
    var promo = (m >> 12) & 7, gain = VAL[g.capOf(m)] + (promo ? VAL[promo] - 1 : 0);
    if (!g.tryMake(m)) return -99;
    var v = gain - exchange(g, (m >> 6) & 63);
    g.unmake(m);
    return v;
  }
  function see(pos, move) { var g = new G(pos); return seeInt(g, toInt(g, move)); }

  // ---------------------------------------------------------------- evaluation (centipawns, side to move)
  function evalMaterial(g) {
    var s = 0;
    for (var i = 0; i < g.n; i++) { var c = g.b[i]; if (c && c !== WALL) s += c > 7 ? -VAL[c & 7] : VAL[c]; }
    return (g.side ? -s : s) * 100;
  }
  function dist(a, b, w) { return Math.max(Math.abs(a % w - b % w), Math.abs(((a / w) | 0) - ((b / w) | 0))); }
  function evaluate(g) {
    var b = g.b, w = g.w, h = g.h, n = g.n, cen = g.T.cen, i, c, t, s;
    var score = [0, 0], mat = [0, 0], heavy = 0, pawns = [0, 0], bishops = [0, 0], full = n === 64;
    for (i = 0; i < n; i++) {
      c = b[i]; if (!c || c === WALL) continue;
      t = c & 7; s = c >> 3;
      mat[s] += CP[t];
      if (t === 1) pawns[s]++; else heavy += CP[t];
    }
    var early = Math.min(1, heavy / 5000);
    for (i = 0; i < n; i++) {
      c = b[i]; if (!c || c === WALL) continue;
      t = c & 7; s = c >> 3;
      var f = i % w, r = (i / w) | 0, rr = s ? h - 1 - r : r, v = 0, j;
      if (t === 1) {
        v = rr * 4 * (2 - early) + (full && rr >= 3 && f > 2 && f < 5 ? 18 : 0) - (full && rr === 1 && f > 2 && f < 5 ? 12 : 0);
        var clear = true;
        for (j = i + (s ? -w : w); j >= 0 && j < n && clear; j += s ? -w : w) {
          var foe = s ? 1 : 9;
          if (b[j] === foe || (f > 0 && b[j - 1] === foe) || (f < w - 1 && b[j + 1] === foe)) clear = false;
          if (b[j] === c) v -= 12;
        }
        if (clear) v += rr * rr * 4;
      } else if (t === 2) v = 7 * cen[i] + 20 - (rr === 0 ? 12 : 0);
      else if (t === 3) { v = 4 * cen[i] + 12 - (rr === 0 ? 14 : 0); bishops[s]++; }
      else if (t === 4) {
        var open = true;
        for (j = f; j < n; j += w) if (b[j] === 1 + s * 8) { open = false; break; }
        v = (open ? 14 : 0) + (rr === h - 2 ? 12 : 0) + cen[i];
      } else if (t === 5) v = cen[i];
      else {
        v = (1 - early) * 8 * cen[i];
        if (full && early > 0.4) {
          v += rr === 0 ? 0 : -25 * rr * early;
          if (rr === 0 && (f > 5 || f < 3)) v += 30;
          for (j = -1; j < 2; j++) if (f + j >= 0 && f + j < w && b[i + (s ? -w : w) + j] === 1 + s * 8) v += 9;
        }
      }
      score[s] += v;
    }
    for (s = 0; s < 2; s++) {
      score[s] += mat[s] + (bishops[s] > 1 ? 25 : 0);
      // Winning with the enemy nearly bare: push his king to the edge and bring ours close.
      if (g.k[s ^ 1] >= 0 && mat[s ^ 1] - pawns[s ^ 1] * 100 < 600 && mat[s] - mat[s ^ 1] >= 400) {
        score[s] += -14 * cen[g.k[s ^ 1]] + (g.k[s] >= 0 ? 6 * (8 - dist(g.k[0], g.k[1], w)) : 0);
      }
    }
    if (!pawns[0] && !pawns[1] && g.dead()) return 0;
    var d = Math.round(score[0] - score[1]);
    return g.side ? -d : d;
  }

  // ---------------------------------------------------------------- search
  var TT = 1 << 16, ttA = new Int32Array(TT), ttB = new Int32Array(TT), ttM = new Int32Array(TT), ttS = new Int32Array(TT), ttD = new Int8Array(TT), ttF = new Int8Array(TT);
  var salt = 1, TIMEOUT = { timeout: true };

  function Search(g, opts) {
    this.g = g; this.ev = opts.material ? evalMaterial : evaluate; this.plain = !!opts.material;
    this.end = opts.ms == null ? Infinity : now() + opts.ms;
    this.nodes = 0; this.free = true; // free: may not time out (first iteration)
    this.killer = []; this.hist = new Int32Array(64 * 64); this.path = []; this.pv = [];
    salt = Math.imul(salt + 0x9E3779B9 | 0, 0x5BD1E995) | 1; this.salt = salt;
  }
  Search.prototype.tick = function () {
    if ((++this.nodes & 127) === 0 && !this.free && now() > this.end) throw TIMEOUT;
  };
  Search.prototype.order = function (moves, best, ply) {
    var g = this.g, k = this.killer[ply] || 0, H = this.hist, keyed = new Array(moves.length);
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i], cap = g.capOf(m), promo = (m >> 12) & 7, s;
      if (m === best) s = 1e9;
      else if (cap || promo) s = 1e8 + VAL[cap] * 100 + VAL[promo] * 100 - VAL[g.b[m & 63] & 7];
      else if (m === k) s = 5e7;
      else s = H[m & 4095];
      keyed[i] = { m: m, s: s };
    }
    keyed.sort(function (a, b) { return b.s - a.s; });
    for (i = 0; i < moves.length; i++) moves[i] = keyed[i].m;
    return moves;
  };
  Search.prototype.quiet = function (alpha, beta, ply, qd) {
    this.tick();
    var g = this.g, chk = qd < 6 && g.checked(g.side), best = -INF, i, any = false;
    this.pv[ply] = [];
    if (!chk) {
      best = this.ev(g);
      if (best >= beta || qd > 14) return best;
      if (best > alpha) alpha = best;
    }
    var moves = this.order(g.gen(!chk, -1), 0, ply);
    for (i = 0; i < moves.length; i++) {
      var m = moves[i];
      if (!chk) {
        var pr = (m >> 12) & 7, cap = g.capOf(m);
        if (pr && pr !== 5) continue;
        if (!pr && VAL[cap] < VAL[g.b[m & 63] & 7] && seeInt(g, m) < 0) continue;
      }
      if (!g.tryMake(m)) continue;
      any = true;
      var v = -this.quiet(-beta, -alpha, ply + 1, qd + 1);
      g.unmake(m);
      if (v > best) {
        best = v;
        if (v > alpha) { alpha = v; this.pv[ply] = [m].concat(this.pv[ply + 1]); if (v >= beta) break; }
      }
    }
    if (chk && !any) return -MATE + ply;
    return best;
  };
  Search.prototype.run = function (depth, alpha, beta, ply) {
    var g = this.g, chk = g.checked(g.side), i;
    if (chk && ply < 24) depth++;
    if (depth <= 0) return this.quiet(alpha, beta, ply, 0);
    this.tick();
    this.pv[ply] = [];
    if (ply && g.half >= 100) return 0;
    for (i = this.path.length - 4; i >= 0 && i >= this.path.length - 2 * g.half; i -= 4) if (this.path[i] === g.h1 && this.path[i + 1] === g.h2) return 0;
    var at = (g.h1 >>> 0) % TT, tag = g.h2 ^ this.salt, best = 0;
    if (ttA[at] === g.h1 && ttB[at] === tag) {
      best = ttM[at];
      if (ply && ttD[at] >= depth) {
        var ts = ttS[at], fl = ttF[at];
        if (ts > MATE - 200) ts -= ply; else if (ts < -MATE + 200) ts += ply;
        if (fl === 0 || (fl === 1 && ts >= beta) || (fl === 2 && ts <= alpha)) { this.pv[ply] = best ? [best] : []; return ts; }
      }
    }
    var a0 = alpha, top = -INF, bm = 0, count = 0, moves = this.order(g.gen(false, -1), best, ply);
    this.path.push(g.h1, g.h2);
    for (i = 0; i < moves.length; i++) {
      var m = moves[i], loud = g.capOf(m) || ((m >> 12) & 7);
      if (!g.tryMake(m)) continue;
      count++;
      var v;
      if (count === 1) v = -this.run(depth - 1, -beta, -alpha, ply + 1);
      else {
        var cut = !this.plain && depth >= 3 && count > 5 && !loud && !chk ? 1 : 0;
        v = -this.run(depth - 1 - cut, -alpha - 1, -alpha, ply + 1);
        if (v > alpha && (cut || v < beta)) v = -this.run(depth - 1, -beta, -alpha, ply + 1);
      }
      g.unmake(m);
      if (v > top) {
        top = v; bm = m;
        if (v > alpha) { alpha = v; this.pv[ply] = [m].concat(this.pv[ply + 1]); }
        if (ply === 0) { this.rootMove = m; this.rootScore = v; this.rootPv = this.pv[0]; }
        if (alpha >= beta) { if (!loud) { this.killer[ply] = m; this.hist[m & 4095] += depth * depth; } break; }
      }
    }
    this.path.length -= 2;
    if (!count) return chk ? -MATE + ply : 0;
    ttA[at] = g.h1; ttB[at] = tag; ttM[at] = bm; ttD[at] = depth;
    ttF[at] = top >= beta ? 1 : top > a0 ? 0 : 2;
    ttS[at] = top > MATE - 200 ? top + ply : top < -MATE + 200 ? top - ply : top;
    return top;
  };

  function mateCount(score) {
    if (Math.abs(score) < MATE - 200) return undefined;
    var n = Math.ceil((MATE - Math.abs(score)) / 2);
    return score > 0 ? n : -n;
  }
  function best(pos, opts) {
    opts = opts || {};
    var depth = opts.depth || 6, ms = opts.ms || 450, g = new G(pos), S = new Search(g, { ms: ms }), out = null;
    if (!g.anyLegal()) return { move: null, score: g.checked(g.side) ? -MATE : 0, pv: [] };
    for (var d = 1; d <= depth; d++) {
      S.free = d === 1;
      S.rootMove = 0;
      try { S.run(d, -INF, INF, 0); } catch (e) { if (e !== TIMEOUT) throw e; if (!S.rootMove) break; d = depth; }
      out = { m: S.rootMove, score: S.rootScore, pv: S.rootPv };
      if (Math.abs(out.score) > MATE - 200 && MATE - Math.abs(out.score) <= d) break;
      if (now() > S.end) break;
    }
    var h = new G(pos), pv = [];
    (out.pv.length ? out.pv : [out.m]).forEach(function (m) { pv.push(toObj(h, m)); h.make(m); });
    var res = { move: pv[0], score: out.score, pv: pv }, n = mateCount(out.score);
    if (n !== undefined) res.mate = n;
    return res;
  }
  // Exact score for every legal move; deepest iteration that finished in time.
  function scoreAll(pos, depth, ms) {
    var g = new G(pos), S = new Search(g, { ms: ms }), moves = g.legal(), out = null;
    for (var d = 1; d <= depth; d++) {
      S.free = d === 1;
      var cur = [];
      try {
        for (var i = 0; i < moves.length; i++) {
          g.make(moves[i]);
          cur.push({ m: moves[i], score: -S.run(d - 1, -INF, INF, 1) });
          g.unmake(moves[i]);
        }
      } catch (e) { if (e !== TIMEOUT) throw e; break; }
      out = cur;
      if (now() > S.end) break;
    }
    return out;
  }

  // ---------------------------------------------------------------- forced mates
  function forces(g, m, n) { // does playing m (legal, not yet made) force mate within n?
    g.make(m);
    var ok = true, chk = g.checked(g.side);
    if (n === 1) ok = chk && !g.anyLegal();
    else {
      var r = g.legal();
      if (!r.length) ok = chk;
      for (var i = 0; ok && i < r.length; i++) {
        g.make(r[i]);
        ok = canMate(g, n - 1);
        g.unmake(r[i]);
      }
    }
    g.unmake(m);
    return ok;
  }
  function canMate(g, n) {
    if (g.k[g.side ^ 1] < 0) return false;
    var l = g.legal(), i;
    for (var d = 1; d <= n; d++) for (i = 0; i < l.length; i++) if (forces(g, l[i], d)) return true;
    return false;
  }
  function mateInts(g, n) {
    if (g.k[g.side ^ 1] < 0) return [];
    return g.legal().filter(function (m) { return forces(g, m, n); });
  }
  function mateIn(pos, n) { var g = new G(pos); return mateInts(g, n || 1).map(function (m) { return toObj(g, m); }); }

  // ---------------------------------------------------------------- blunders
  // Material-only value (centipawns, side to move) at a fixed depth + captures.
  function matValue(g, depth, ms) {
    var S = new Search(g, { material: true, ms: ms }), v = null;
    for (var d = 1; d <= depth; d++) {
      S.free = d === 1;
      // after a timeout g is left mid-line, so callers must not reuse it
      try { v = S.run(d, -INF, INF, 0); } catch (e) { if (e !== TIMEOUT) throw e; break; }
    }
    return v;
  }
  function blunder(pos, move) {
    var g = new G(pos), m = toInt(g, move), before = evalMaterial(g) / 100;
    var after = apply(pos, move), a = new G(after), me = g.side;
    if (!a.anyLegal()) {
      if (a.checked(a.side)) return null;
      var lead = -evalMaterial(a) / 100;
      var bare = a.b.every(function (c) { return !c || c === WALL || (c >> 3) === me; });
      return !bare && lead >= 2 ? { kind: 'stalemate', by: null, target: a.k[a.side] >= 0 ? a.k[a.side] : null, reply: null, loss: lead } : null;
    }
    // Mate in one for the opponent (ignored if nothing could have stopped it).
    var mates = mateInts(a, 1);
    if (mates.length) {
      var helpless = g.legal().every(function (x) {
        if (x === m) return true;
        g.make(x); var bad = mateInts(g, 1).length > 0; g.unmake(x); return bad;
      });
      if (!helpless) return { kind: 'mate', by: mates[0] & 63, target: a.k[me], reply: toObj(a, mates[0]), loss: 100 };
    }
    // Shallow: opponent's reply + captures, in plain material.
    var S = new Search(a, { material: true }), list = [];
    a.legal().forEach(function (r) {
      a.make(r);
      var v = -S.run(0, -INF, INF, 1);
      a.unmake(r);
      list.push({ r: r, v: v, cap: VAL[a.capOf(r)] });
    });
    list.sort(function (x, y) { return y.v - x.v || y.cap - x.cap; });
    var hit = list.filter(function (x) { return x.v < MATE - 200; })[0]; // longer forced mates are not our business here
    if (!hit) return null;
    var mine = -hit.v / 100;
    if (before - mine < 2) return null;
    var alt = matValue(g, 2) / 100; // best she could have kept with any move
    var base = Math.min(before, alt), loss = base - mine;
    if (loss < 2) return null;
    // Deeper look: does she get it back, or mate, after the material is taken?
    var deep = matValue(new G(after), 4, 160);
    if (base + deep / 100 < 2) return null;
    var to = (hit.r >> 6) & 63, target = (hit.r >> 15) === 1 ? to + (a.side ? a.w : -a.w) : a.b[to] ? to : null;
    var movedTo = (m >> 6) & 63, took = VAL[g.capOf(m)] > 0 && target === movedTo;
    var victim = target === null ? 0 : VAL[a.b[target] & 7];
    var regains = target !== null && seeInt(a, hit.r) < victim;
    return { kind: took || regains ? 'badtrade' : 'hangs', by: hit.r & 63, target: target, reply: toObj(a, hit.r), loss: Math.round(loss) };
  }

  // ---------------------------------------------------------------- motifs
  function guarded(g, s) { return g.hit(s, g.b[s] >> 3); }
  function motifs(pos, move) {
    var g = new G(pos), m = toInt(g, move), out = [], me = g.side, foe = me ^ 1;
    var from = m & 63, to = (m >> 6) & 63, a = new G(apply(pos, move));
    function enemy(s) { var c = a.b[s]; return c && c !== WALL && (c >> 3) === foe; }
    if (VAL[g.capOf(m)]) out.push('capture');
    if ((m >> 12) & 7) out.push('promotion');
    var chk = a.checked(foe);
    if (chk) out.push('check');
    if (chk && !a.anyLegal()) { out.push('mate'); }
    var t = a.b[to] & 7, mine = t === 6 ? 100 : VAL[t], safe = exchange(a, to) === 0;
    // worth attacking: king, something dearer than the attacker, or a loose piece
    function juicy(s, v) { var x = a.b[s] & 7; return x === 6 || VAL[x] > v || (x > 1 && !guarded(a, s)); }
    if (safe && a.reach(to).filter(function (s) { return enemy(s) && juicy(s, mine); }).length > 1) out.push('fork');
    if (safe && t >= 3 && t <= 5) {
      for (var i = t === 3 ? 4 : 0; i < (t === 4 ? 4 : 8); i++) {
        var seen = a.T.rays[to][i].filter(function (s) { return a.b[s]; }).slice(0, 2);
        if (seen.length < 2 || !enemy(seen[0]) || !enemy(seen[1])) continue;
        var A = a.b[seen[0]] & 7, B = a.b[seen[1]] & 7, va = A === 6 ? 100 : VAL[A], vb = B === 6 ? 100 : VAL[B];
        if (A !== 1 && vb > va && juicy(seen[1], mine)) { if (out.indexOf('pin') < 0) out.push('pin'); }
        else if (va >= vb && B !== 1 && juicy(seen[0], mine) && (A === 6 || va > mine) && out.indexOf('skewer') < 0) out.push('skewer');
      }
    }
    if ((m >> 15) !== 2) {
      for (var s = 0; s < a.n; s++) {
        var c = a.b[s], ct = c & 7;
        if (s === to || !c || c === WALL || (c >> 3) !== me || ct < 3 || ct > 5) continue;
        var old = g.reach(s);
        if (old.indexOf(from) < 0) continue;
        if (a.reach(s).some(function (q) { return enemy(q) && old.indexOf(q) < 0 && juicy(q, VAL[ct]); })) { out.push('discovered'); break; }
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- the foes
  // Edmund's "notebook": sound opening lines, looked up by position.
  var LINES = [
    'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8',
    'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6 e1g1 f7f6', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8',
    'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1 g8f6 d2d3 d7d6', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 d2d3 g8f6 e1g1 d7d6 b1c3 e8g8',
    'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b1c3 g8f6 d2d3 d7d6', 'e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 f8b4 e1g1 e8g8 d2d3 d7d6',
    'e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1c4 f8c5 d2d3 d7d6', 'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 b1c3 f8b4 d4c6 b7c6 f1d3 d7d5',
    'e2e4 e7e5 b1c3 g8f6 g1f3 b8c6', 'e2e4 e7e5 f1c4 g8f6 d2d3 f8c5 g1f3 b8c6 e1g1 d7d6', 'e2e4 e7e5 d2d3 g8f6 g1f3 b8c6',
    'e2e4 e7e5 d1h5 b8c6 f1c4 g7g6 h5f3 g8f6', 'e2e4 e7e5 d2d4 e5d4 d1d4 b8c6 d4e3 g8f6',
    'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 g1f3 f8e7 c1f4 e8g8 e2e3 c7c5', 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 h7h6',
    'd2d4 d7d5 g1f3 g8f6 c1f4 e7e6 e2e3 f8d6 f4g3 e8g8 f1d3 c7c5', 'd2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 f8d6', 'd2d4 d7d5 e2e3 g8f6 f1d3 e7e6 g1f3 c7c5',
    'd2d4 d7d5 b1c3 g8f6 c1f4 e7e6', 'g1f3 d7d5 d2d4 g8f6', 'g1f3 d7d5 g2g3 g8f6 f1g2 e7e6 e1g1 f8e7', 'c2c4 e7e5 b1c3 g8f6 g1f3 b8c6',
    'e2e3 d7d5 d2d4 g8f6', 'd2d3 e7e5 g1f3 b8c6', 'b2b3 e7e5 c1b2 b8c6 e2e3 g8f6', 'b1c3 d7d5', 'f2f4 d7d5 g1f3 g8f6', 'g2g3 e7e5 f1g2 d7d5'
  ];
  var book = null;
  function bookKey(pos) { return fen(pos).split(' ').slice(0, 3).join(' '); }
  function bookMove(pos, rng) {
    if (pos.w !== 8 || pos.h !== 8) return null;
    if (!book) {
      book = {};
      LINES.forEach(function (line) {
        var p = parse(START);
        line.split(' ').forEach(function (s) {
          var k = bookKey(p), l = book[k] || (book[k] = []);
          if (l.indexOf(s) < 0) l.push(s);
          p = apply(p, s);
        });
      });
    }
    var l = book[bookKey(pos)];
    return l ? find(pos, l[Math.floor(rng() * l.length) % l.length]) : null;
  }

  // depth: search depth; noise: random wobble (cp); slip: chance of an off-day move losing up to `slack` cp.
  var SKILL = {
    solid: { story: [1, 90, .3, 400], student: [2, 25, .05, 200], master: [5, 0, 0, 0] },
    twins: { story: [1, 60, .2, 550], student: [2, 25, .06, 300], master: [4, 0, 0, 0] },
    aggressive: { story: [1, 80, .28, 400], student: [2, 30, .08, 250], master: [4, 6, 0, 0] },
    gentle: { story: [1, 80, .28, 400], student: [2, 40, .12, 250], master: [2, 15, .03, 150] },
    cautious: { story: [1, 90, .32, 420], student: [2, 30, .08, 250], master: [4, 6, 0, 0] },
    stolen: { story: [1, 110, .4, 550], student: [2, 40, .1, 250], master: [3, 15, .04, 150] }
  };
  var BUDGET = { story: 100, student: 180, master: 280 };

  // How much this foe simply likes a move, in centipawns.
  function taste(persona, g, m, a) {
    var side = g.side, foe = side ^ 1, from = m & 63, to = (m >> 6) & 63, t = g.b[from] & 7, w = g.w, v = 0;
    var up = function (s) { var r = (s / w) | 0; return side ? g.h - 1 - r : r; };
    if (persona === 'aggressive') {
      if (a.checked(foe)) v += 55;
      if (g.k[foe] >= 0 && t !== 6) v += 9 * (dist(from, g.k[foe], w) - dist(to, g.k[foe], w));
      if (t === 5 && up(from) === 0) v += 45;
      if (t === 1 && up(to) >= 3) v += 14;
      if (VAL[g.capOf(m)]) v += 25;
      if (up(to) < up(from)) v -= 25;
      if ((m >> 15) === 2) v -= 25;
    } else if (persona === 'cautious') {
      if (up(to) >= g.h / 2) v -= 30;
      if (up(to) < up(from)) v += 8;
      if (guarded(a, to)) v += 15;
      if ((m >> 15) === 2) v += 40;
      if (VAL[g.capOf(m)] && a.hit(to, foe)) v -= 40;
      if (t === 1 && up(to) === 2) v += 10;
    } else if (persona === 'twins') {
      if (t === 4) v += 12;
      if (a.checked(foe)) v += 15;
    } else if (persona === 'gentle') {
      if (t === 2 || t === 3) v += 10;
      if ((m >> 15) === 2) v += 30;
    }
    return v;
  }
  function greedy(g, moves, level, rng) {
    var top = 0;
    moves.forEach(function (m) { top = Math.max(top, VAL[g.capOf(m)]); });
    var pool = moves.filter(function (m) { var p = (m >> 12) & 7; return (!p || p === 5) && VAL[g.capOf(m)] === top; });
    if (!pool.length) pool = moves;
    var picked = null, bestV = -Infinity;
    pool.forEach(function (m) {
      var v = rng() * (level === 'story' ? 30 : 12);
      if (top) v += level === 'story' ? VAL[g.b[m & 63] & 7] * 40 : seeInt(g, m) * 40; // at 'story' the biggest piece does the grabbing
      else {
        g.make(m);
        v -= evaluate(g);
        if (level === 'master' && g.checked(g.side) && !g.anyLegal()) v += MATE;
        g.unmake(m);
        var t = g.b[m & 63] & 7;
        if (t === 2 || t === 3) v += 20;
        if ((t === 6 || t === 5) && (m >> 15) !== 2) v -= 20;
        v += 100 * Math.min(0, seeInt(g, m)) * (level === 'story' ? .5 : 1);
      }
      if (v > bestV) { bestV = v; picked = m; }
    });
    return picked;
  }
  function choose(pos, persona, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random, level = BUDGET[opts.level] ? opts.level : 'student';
    var g = new G(pos), moves = g.legal(), ms = BUDGET[level];
    if (!moves.length) return null;
    if (moves.length === 1) return toObj(g, moves[0]);
    if (persona === 'greedy') return toObj(g, greedy(g, moves, level, rng));
    if (!SKILL[persona]) persona = 'solid';
    if (persona === 'stolen') {
      // ply counts half-moves from the start of the game; without it the move number is used.
      if (opts.ply == null ? pos.full <= 8 : opts.ply < 16) {
        var bm = bookMove(pos, rng);
        if (bm) return bm;
        return best(pos, { depth: level === 'story' ? 2 : level === 'student' ? 3 : 5, ms: ms }).move;
      }
    }
    var k = SKILL[persona][level], list = scoreAll(pos, k[0], ms);
    if (persona === 'gentle') {
      // Felix looks away from big gifts, and never springs a sudden mate at the lower levels.
      var kind = list.filter(function (x) {
        if (level !== 'master' && x.score >= MATE - 3) return false;
        return VAL[g.capOf(x.m)] <= 3 || seeInt(g, x.m) <= 3;
      });
      if (kind.length) list = kind;
    }
    var top = -INF;
    list.forEach(function (x) { top = Math.max(top, x.score); });
    if (rng() < k[2] && Math.abs(top) < MATE - 200) {
      var off = list.filter(function (x) { return top - x.score <= k[3]; });
      return toObj(g, off[Math.floor(rng() * off.length) % off.length].m);
    }
    var pick = null, pv = -Infinity;
    list.forEach(function (x) {
      var after = new G(pos);
      after.make(x.m);
      var v = x.score + k[1] * (rng() - rng()) + taste(persona, g, x.m, after);
      if (v > pv) { pv = v; pick = x.m; }
    });
    return toObj(g, pick);
  }

  globalThis.Engine = {
    START: START, value: value, parse: parse, fen: fen, sq: sq, name: name, legalMoves: legalMoves, apply: apply, pass: pass,
    inCheck: inCheck, attackers: attackers, attacks: attacks, visible: visible, status: status, find: find, str: str, san: san,
    material: material, see: see, best: best, choose: choose, mateIn: mateIn, blunder: blunder, motifs: motifs
  };
})();
