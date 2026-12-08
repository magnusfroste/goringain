/* Go rules and Kotten's Monte-Carlo player (no DOM; used by the page and by go-worker.js).
   Board: (n+2) x (n+2) cells with a border, 0 empty, 1 black, 2 white, 3 border. A point is an
   index; PASS = -1. Rules: a stone or group with no liberties is captured; suicide is not allowed;
   simple ko (no immediate recapture of a single stone). Modes: 'fanga' – the first capture wins;
   'hela' – the game ends after two passes and is scored by area (stones + surrounded empty points). */
(function (root) {
  'use strict';
  var PASS = -1;

  function Board(n) {
    this.n = n; this.W = n + 2;
    this.c = new Uint8Array(this.W * this.W);
    for (var i = 0; i < this.c.length; i++) {
      var r = (i / this.W) | 0, k = i % this.W;
      if (r === 0 || k === 0 || r === n + 1 || k === n + 1) this.c[i] = 3;
    }
    this.ko = -1; this.turn = 1; this.passes = 0; this.caps = [0, 0, 0]; this.last = PASS; this.lastCap = 0;
    this.mark = new Uint32Array(this.W * this.W); this.gen = 1;
    this.stack = new Int16Array(this.W * this.W);
  }
  Board.prototype.pt = function (r, c) { return (r + 1) * this.W + c + 1; };
  Board.prototype.rc = function (p) { return [((p / this.W) | 0) - 1, (p % this.W) - 1]; };
  Board.prototype.copyFrom = function (o) {
    this.c.set(o.c); this.ko = o.ko; this.turn = o.turn; this.passes = o.passes;
    this.caps[1] = o.caps[1]; this.caps[2] = o.caps[2]; this.last = o.last; this.lastCap = o.lastCap;
  };
  Board.prototype.clone = function () { var b = new Board(this.n); b.copyFrom(this); return b; };

  /* liberties of the group at p, counted up to `max` (distinct points); stones in this.group */
  Board.prototype.libs = function (p, max, wantStones) {
    var c = this.c, W = this.W, col = c[p], g = ++this.gen, mk = this.mark, st = this.stack, sp = 0, n = 0;
    var lg = ++this.gen;   /* liberties get their own stamp */
    if (lg > 4000000000) { mk.fill(0); this.gen = 1; g = ++this.gen; lg = ++this.gen; }
    var stones = wantStones ? [] : null;
    st[sp++] = p; mk[p] = g;
    while (sp) {
      var q = st[--sp];
      if (stones) stones.push(q);
      var nb = [q - 1, q + 1, q - W, q + W];
      for (var i = 0; i < 4; i++) {
        var x = nb[i], v = c[x];
        if (v === 0) { if (mk[x] !== lg) { mk[x] = lg; n++; this.lastLib = x; if (max && n >= max && !stones) return n; } }
        else if (v === col && mk[x] !== g) { mk[x] = g; st[sp++] = x; }
      }
    }
    this.group = stones;
    return n;
  };

  Board.prototype.remove = function (p) {
    var c = this.c, W = this.W, col = c[p], st = [p], n = 0;
    c[p] = 0;
    while (st.length) {
      var q = st.pop(); n++;
      var nb = [q - 1, q + 1, q - W, q + W];
      for (var i = 0; i < 4; i++) if (c[nb[i]] === col) { c[nb[i]] = 0; st.push(nb[i]); }
    }
    return n;
  };

  /* plays for the side to move; returns the number captured, or -1 if not allowed */
  Board.prototype.play = function (p) {
    var col = this.turn, opp = 3 - col;
    if (p === PASS) { this.passes++; this.turn = opp; this.ko = -1; this.last = PASS; this.lastCap = 0; return 0; }
    var c = this.c, W = this.W;
    if (c[p] !== 0 || p === this.ko) return -1;
    c[p] = col;
    var cap = 0, capPt = -1, nb = [p - 1, p + 1, p - W, p + W];
    for (var i = 0; i < 4; i++) {
      var q = nb[i];
      if (c[q] === opp && this.libs(q, 1) === 0) { var k = this.remove(q); cap += k; capPt = q; }
    }
    if (cap === 0 && this.libs(p, 1) === 0) { c[p] = 0; return -1; }
    this.ko = -1;
    if (cap === 1) {
      var lone = true;
      for (i = 0; i < 4; i++) if (c[nb[i]] === col) lone = false;
      if (lone && this.libs(p, 2) === 1) this.ko = capPt;
    }
    this.caps[col] += cap; this.passes = 0; this.turn = opp; this.last = p; this.lastCap = cap;
    return cap;
  };

  Board.prototype.legal = function (p) {
    if (p === PASS) return true;
    if (this.c[p] !== 0 || p === this.ko) return false;
    var c = this.c, W = this.W, col = this.turn, opp = 3 - col, nb = [p - 1, p + 1, p - W, p + W];
    for (var i = 0; i < 4; i++) if (c[nb[i]] === 0) return true;
    c[p] = col;
    var ok = false;
    for (i = 0; i < 4 && !ok; i++) {
      var q = nb[i];
      if (c[q] === opp && this.libs(q, 1) === 0) ok = true;
      else if (c[q] === col && this.libs(q, 1) > 0) ok = true;
    }
    c[p] = 0;
    return ok;
  };

  /* a single-point eye of `col` (do not fill it) */
  Board.prototype.isEye = function (p, col) {
    var c = this.c, W = this.W;
    var nb = [p - 1, p + 1, p - W, p + W];
    for (var i = 0; i < 4; i++) { var v = c[nb[i]]; if (v !== col && v !== 3) return false; }
    var dg = [p - W - 1, p - W + 1, p + W - 1, p + W + 1], bad = 0, edge = 0;
    for (i = 0; i < 4; i++) { var d = c[dg[i]]; if (d === 3) edge = 1; else if (d === 3 - col) bad++; }
    return bad + edge < 2;
  };

  Board.prototype.points = function () {
    var out = [];
    for (var r = 0; r < this.n; r++) for (var k = 0; k < this.n; k++) out.push(this.pt(r, k));
    return out;
  };

  /* area score: stones + empty regions that touch only one colour. Returns {b, w, owner[]} */
  Board.prototype.score = function () {
    var c = this.c, W = this.W, own = new Int8Array(c.length), seen = new Uint8Array(c.length), b = 0, w = 0;
    var pts = this.points();
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (c[p] === 1) { b++; own[p] = 1; continue; }
      if (c[p] === 2) { w++; own[p] = 2; continue; }
      if (seen[p]) continue;
      var reg = [], st = [p], touch = 0;
      seen[p] = 1;
      while (st.length) {
        var q = st.pop(); reg.push(q);
        var nb = [q - 1, q + 1, q - W, q + W];
        for (var j = 0; j < 4; j++) {
          var x = nb[j], v = c[x];
          if (v === 0 && !seen[x]) { seen[x] = 1; st.push(x); }
          else if (v === 1 || v === 2) touch |= v;
        }
      }
      if (touch === 1 || touch === 2) {
        for (j = 0; j < reg.length; j++) own[reg[j]] = touch;
        if (touch === 1) b += reg.length; else w += reg.length;
      }
    }
    return { b: b, w: w, owner: own };
  };

  /* ---------------- Kotten: Monte-Carlo playouts ---------------- */
  function rnd(n) { return (Math.random() * n) | 0; }

  /* a capture next to the last move: a group of the last mover left with one liberty */
  function captureNearLast(bd) {
    var p = bd.last;
    if (p === PASS || p == null) return -1;
    var W = bd.W, c = bd.c, mover = 3 - bd.turn, cand = [p, p - 1, p + 1, p - W, p + W];
    for (var i = 0; i < cand.length; i++) {
      var q = cand[i];
      if (c[q] === mover && bd.libs(q, 2) === 1) {
        var l = bd.lastLib;
        if (bd.legal(l)) return l;
      }
    }
    return -1;
  }
  /* own group next to the last move in atari: the liberty that saves it (if it then has 2+) */
  function saveNearLast(bd) {
    var p = bd.last;
    if (p === PASS || p == null) return -1;
    var W = bd.W, c = bd.c, me = bd.turn, nb = [p - 1, p + 1, p - W, p + W];
    for (var i = 0; i < 4; i++) {
      var q = nb[i];
      if (c[q] === me && bd.libs(q, 2) === 1) {
        var l = bd.lastLib;
        if (!bd.legal(l)) continue;
        c[l] = me;
        var n = bd.libs(l, 3);
        c[l] = 0;
        if (n >= 2) return l;
      }
    }
    return -1;
  }

  function selfAtari(bd, p) {
    var c = bd.c, me = bd.turn, W = bd.W, opp = 3 - me, nb = [p - 1, p + 1, p - W, p + W];
    c[p] = me;
    var caps = false;
    for (var i = 0; i < 4; i++) if (c[nb[i]] === opp && bd.libs(nb[i], 1) === 0) caps = true;
    var n = caps ? 2 : bd.libs(p, 2);
    c[p] = 0;
    return n < 2;
  }

  /* random game to the end; returns the winner (1 or 2) */
  function playout(bd, mode, empties) {
    var max = bd.n * bd.n * 3, moves = 0;
    while (moves++ < max) {
      if (mode === 'fanga' && bd.lastCap > 0) return 3 - bd.turn;
      if (bd.passes >= 2) break;
      var m = Math.random() < 0.9 ? captureNearLast(bd) : -1;
      if (m < 0 && mode === 'fanga' && Math.random() < 0.6) m = saveNearLast(bd);
      if (m < 0) {
        var n = empties.length, start = rnd(n), found = -1;
        for (var i = 0; i < n; i++) {
          var p = empties[(start + i) % n];
          if (bd.c[p] !== 0 || bd.isEye(p, bd.turn) || !bd.legal(p)) continue;
          found = p; break;
        }
        m = found;
      }
      bd.play(m < 0 ? PASS : m);
    }
    if (mode === 'fanga') {
      if (bd.lastCap > 0) return 3 - bd.turn;
      var s0 = bd.score(); return s0.b >= s0.w ? 1 : 2;   /* no capture at all: rare; count area */
    }
    var s = bd.score();
    return s.b > s.w + (bd.komi || 0) ? 1 : 2;
  }

  /* opts: {mode, ms, noise (0..1), tactics (bool), selfAtari (avoid it)} -> {move, rate, tries} */
  function think(board, opts) {
    var mode = opts.mode || 'hela', me = board.turn;
    var pts = board.points(), cand = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (board.c[p] !== 0 || !board.legal(p)) continue;
      if (mode === 'hela' && board.isEye(p, me)) continue;
      cand.push(p);
    }
    if (!cand.length) return { move: PASS, rate: 0, tries: 0 };
    /* tactics first (Klurig always, Snäll sometimes) */
    var tac = opts.tactics;
    if (mode === 'fanga' && tac > 0) {
      for (i = 0; i < cand.length; i++) {
        var t = board.clone();
        if (t.play(cand[i]) > 0 && Math.random() < tac) return { move: cand[i], rate: 1, tries: 0, why: 'fanga' };
      }
      var sv = saveAny(board);
      if (sv >= 0 && Math.random() < tac) return { move: sv, rate: 0.5, tries: 0, why: 'radda' };
    }
    if (opts.shape) {
      /* no lonely moves on the first line: keep those next to a stone */
      var n1 = board.n - 1, W = board.W, c = board.c;
      var kept = cand.filter(function (q) {
        var rc = board.rc(q);
        if (rc[0] > 0 && rc[0] < n1 && rc[1] > 0 && rc[1] < n1) return true;
        var around = [q - 1, q + 1, q - W, q + W, q - W - 1, q - W + 1, q + W - 1, q + W + 1];
        for (var j = 0; j < 8; j++) if (c[around[j]] === 1 || c[around[j]] === 2) return true;
        return false;
      });
      if (kept.length) cand = kept;
    }
    if (opts.shape) {
      /* the opening: stay off the two outer lines while the board is nearly empty */
      var stones = 0;
      for (i = 0; i < pts.length; i++) if (board.c[pts[i]]) stones++;
      if (stones < 6) {
        var mid = cand.filter(function (q) { var rc = board.rc(q); return rc[0] >= 2 && rc[0] <= board.n - 3 && rc[1] >= 2 && rc[1] <= board.n - 3; });
        if (mid.length) cand = mid;
      }
    }
    if (opts.minLibs) {
      /* in capture go a stone with few liberties is easy prey: keep moves that leave 3 or more */
      var strong = cand.filter(function (q) {
        var t = board.clone(), cap = t.play(q);
        return cap > 0 || t.libs(q, opts.minLibs) >= opts.minLibs;
      });
      if (strong.length) cand = strong;
    }
    if (opts.selfAtari) {
      var safe = cand.filter(function (q) { return !selfAtari(board, q); });
      if (safe.length) cand = safe;
    }
    var N = cand.length, wins = new Float64Array(N), vis = new Float64Array(N), total = 0;
    var bd = new Board(board.n), deadline = Date.now() + (opts.ms || 300), empties = pts;
    bd.komi = board.komi || 0;
    while (true) {
      for (var batch = 0; batch < 16; batch++) {
        var best = 0, bv = -1;
        for (i = 0; i < N; i++) {
          var v = vis[i] === 0 ? 1e9 + Math.random() : wins[i] / vis[i] + Math.sqrt(2 * Math.log(total + 1) / vis[i]) * 0.7;
          if (v > bv) { bv = v; best = i; }
        }
        bd.copyFrom(board);
        bd.play(cand[best]);
        var w = playout(bd, mode, empties);
        vis[best]++; total++;
        if (w === me) wins[best]++;
      }
      if (Date.now() > deadline || total > (opts.maxTries || 200000)) break;
    }
    var order = [];
    for (i = 0; i < N; i++) order.push(i);
    order.sort(function (a, b) { return vis[b] - vis[a]; });
    var pick = order[0];
    if (opts.noise) {
      var k = Math.min(order.length, 1 + Math.round(opts.noise * 6));
      pick = order[rnd(k)];
    }
    return { move: cand[pick], rate: vis[pick] ? wins[pick] / vis[pick] : 0, tries: total,
      bestRate: vis[order[0]] ? wins[order[0]] / vis[order[0]] : 0 };
  }

  /* any own group in atari that can be saved by extending */
  function saveAny(board) {
    var pts = board.points(), me = board.turn, done = {};
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (board.c[p] !== me || done[p]) continue;
      var n = board.libs(p, 0, true);
      board.group.forEach(function (s) { done[s] = 1; });
      if (n !== 1) continue;
      var l = board.lastLib;
      if (!board.legal(l)) continue;
      board.c[l] = me;
      var m = board.libs(l, 3);
      board.c[l] = 0;
      if (m >= 2) return l;
    }
    return -1;
  }

  root.GO = { Board: Board, PASS: PASS, think: think, playout: playout };
})(typeof globalThis !== 'undefined' ? globalThis : this);
