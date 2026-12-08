/* Go – ringa in. 9 x 9: "Fånga först" (the first capture wins) and "Hela spelet" (area scoring).
   Lessons, Kotten (Monte-Carlo playouts in a Web Worker, with a time budget) and two players.
   Test hook: window.__go. */
(function () {
  'use strict';
  var V = window.VARLDEN, GO = window.GO;
  var NS = 'http://www.w3.org/2000/svg';
  var N = 9;
  window.__errs = [];
  window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });

  var URSPRUNG = {
    plats: { namn: 'Kina', varldsdel: 'Asien', lat: 35.6, lon: 117.0 },
    tid: [
      { ar: -548, text: 'första gången spelet nämns i en bok (Zuo Zhuan)' },
      { ar: 600, text: 'spelet finns i Korea och Japan (400–600-talet)' }
    ],
    ord: { sprak: 'kinesiska', skrift: '围棋', lang: 'zh-Hans', latin: 'wéiqí',
      betyder: '”spelet där man ringar in”', uttal: 'uej-tji' },
    visste: [
      'Go nämns första gången i en kinesisk bok från ungefär år 548 före Kristus. Det kan vara det äldsta brädspelet som fortfarande spelas på samma sätt.',
      'I Kina heter spelet wéiqí (围棋), i Korea baduk (바둑) och i Japan igo (囲碁). Ordet ”go” kommer från japanskan.',
      'Spelet kom till Korea på 400–600-talet och till Japan på 600-talet.',
      'Ett bräde från en grav i Kina hade 17 × 17 linjer. I dag spelar man oftast på 19 × 19 – eller 9 × 9 när man lär sig.'
    ],
    osaker: 'Det finns sagor om att en kejsare uppfann spelet för att lära sin son att tänka. De är berättelser – ingen vet vem som hittade på Go.',
    slakt: 'Inringningsspel: weiqi (Kina) · baduk (Korea) · igo (Japan). Go har nästan inga nära släktingar – det står nästan ensamt.'
  };

  var LEKTION = [
    { titel: 'Lägg en sten', text: 'Svart börjar. Lägg en sten på en korsning. Stenar flyttas aldrig när de ligger.',
      stenar: [], mal: 'lagg' },
    { titel: 'Friheter', text: 'De gröna prickarna är den vita stenens friheter. Den har bara en kvar! Lägg din sten där och fånga den.',
      stenar: [[2, 4, 4], [1, 3, 4], [1, 5, 4], [1, 4, 3]], mal: 'fanga', visa: true },
    { titel: 'Fånga en grupp', text: 'Två stenar som sitter ihop är en grupp. De delar friheter. Ta gruppens sista frihet!',
      stenar: [[2, 4, 4], [2, 4, 5], [1, 3, 4], [1, 3, 5], [1, 5, 4], [1, 5, 5], [1, 4, 3]], mal: 'fanga', visa: true },
    { titel: 'Rädda din sten', text: 'Akta! Din svarta sten har bara en frihet. Rädda den: lägg en sten bredvid så att gruppen får fler friheter.',
      stenar: [[1, 4, 4], [2, 3, 4], [2, 5, 4], [2, 4, 3]], mal: 'radda', visa: true },
    { titel: 'Hörnet', text: 'Vid kanten och i hörnet finns färre friheter. Den vita stenen i hörnet har bara en kvar. Fånga den!',
      stenar: [[2, 0, 0], [1, 0, 1], [2, 5, 5], [1, 6, 6]], mal: 'fanga', visa: true },
    { titel: 'Ringa in', text: 'I hela spelet vinner den som har ringat in mest. Stäng den svarta muren med en sten!',
      stenar: (function () { var s = []; for (var r = 0; r < 9; r++) { if (r !== 4) s.push([1, r, 4]); s.push([2, r, 5]); } return s; })(),
      mal: 'rakna' }
  ];

  var NIVA = {
    snall: { namn: 'Snäll', fanga: { ms: 160, tactics: 0.45, noise: 0.7, shape: true }, hela: { ms: 300, noise: 0.5, shape: true } },
    klurig: { namn: 'Klurig', fanga: { ms: 700, tactics: 1, selfAtari: true, shape: true, minLibs: 3 }, hela: { ms: 1200, selfAtari: true, shape: true } }
  };

  var G = { b: null, spel: 'fanga', mot: 'kotten', niva: 'snall', slut: null, tanker: false, lektion: -1,
    visaFri: false, agare: null, drag: 0 };

  function nytt(spel, mot, niva) {
    G.spel = spel || G.spel; G.mot = mot || G.mot; if (niva) G.niva = niva;
    G.lektion = -1; G.b = new GO.Board(N); G.slut = null; G.tanker = false; G.agare = null; G.drag = 0;
    V.visa('spel');
    document.getElementById('titel').textContent = (G.spel === 'fanga' ? 'Fånga först' : 'Hela spelet') + ' · ' +
      (G.mot === 'kotten' ? 'mot Kotten (' + NIVA[G.niva].namn + ')' : 'två spelare');
    document.getElementById('nasta').classList.add('dold');
    document.getElementById('passa').classList.toggle('dold', G.spel !== 'hela');
    prata(G.spel === 'fanga' ?
      (G.mot === 'kotten' ? 'Du är svart och börjar. Den som fångar en sten först vinner!' : 'Svart börjar. Den som fångar en sten först vinner!') :
      'Ringa in mest! Passa när du är klar. När båda passar räknar vi stenar och inringade punkter.');
    rita();
  }

  function lektion(i) {
    G.lektion = i; G.spel = 'lektion';
    var L = LEKTION[i];
    G.b = new GO.Board(N); G.slut = null; G.tanker = false; G.agare = null;
    L.stenar.forEach(function (s) { G.b.c[G.b.pt(s[1], s[2])] = s[0]; });
    G.b.turn = 1;
    V.visa('spel');
    document.getElementById('titel').textContent = 'Lär dig · ' + (i + 1) + ' av ' + LEKTION.length + ' · ' + L.titel;
    document.getElementById('nasta').classList.add('dold');
    document.getElementById('passa').classList.add('dold');
    prata(L.text);
    rita();
  }

  function prata(t) { document.getElementById('prat').textContent = t; V.kotte(document.getElementById('spelKotte')); }
  function farg(t) { return t === 1 ? 'Svart' : 'Vit'; }
  function vem(t) { return G.mot === 'kotten' ? (t === 1 ? 'Du' : 'Kotten') : farg(t); }

  function mansklig() {
    if (G.slut || G.tanker) return false;
    return G.spel === 'lektion' || G.mot === 'tva' || G.b.turn === 1;
  }

  function tryck(r, c) {
    if (!mansklig()) return false;
    var p = G.b.pt(r, c);
    if (G.b.c[p] !== 0) { prata('Där ligger redan en sten. Välj en tom korsning.'); return false; }
    if (!G.b.legal(p)) {
      V.sma('pet');
      prata(p === G.b.ko ? 'Inte där just nu: man får inte ta tillbaka direkt (ko). Lägg någon annanstans först.' :
        'Där skulle din sten inte ha någon frihet. Det är inte tillåtet.');
      return false;
    }
    return lagg(p);
  }

  function lagg(p) {
    var vem0 = G.b.turn, cap = G.b.play(p);
    if (cap < 0) return false;
    G.drag++;
    V.sma(cap ? 'stjarna' : 'plats');
    if (G.spel === 'lektion') return lektionKoll(p, cap);
    efter(vem0, cap);
    return true;
  }

  function passa() {
    if (!mansklig() || G.spel !== 'hela') return false;
    var vem0 = G.b.turn;
    G.b.play(GO.PASS);
    V.sma('knapp');
    efter(vem0, 0, true);
    return true;
  }

  function efter(vem0, cap, passade) {
    var b = G.b;
    if (G.spel === 'fanga' && cap > 0) {
      G.slut = { vinnare: vem0 };
      prata(G.mot === 'kotten' ? (vem0 === 1 ? 'Du fångade ' + (cap > 1 ? cap + ' stenar' : 'en sten') + ' först – du vann!' : 'Kotten fångade först. Prova igen – lägg så att dina stenar har många friheter!') :
        farg(vem0) + ' fångade först och vann!');
      return slut();
    }
    if (G.spel === 'hela' && b.passes >= 2) {
      var s = b.score();
      G.agare = s.owner;
      G.slut = { vinnare: s.b > s.w ? 1 : s.w > s.b ? 2 : 0, b: s.b, w: s.w };
      var t = 'Båda passade. Svart ' + s.b + ', vit ' + s.w + '. ';
      if (s.b === s.w) t += 'Lika!';
      else if (G.mot === 'kotten') t += s.b > s.w ? 'Du vann!' : 'Kotten vann den här gången.';
      else t += (s.b > s.w ? 'Svart' : 'Vit') + ' vann!';
      prata(t);
      return slut();
    }
    var hot = iAtari(b.turn);
    var t2 = passade ? vem(vem0) + ' passade. ' : (cap ? vem(vem0) + ' fångade ' + cap + (cap > 1 ? ' stenar. ' : ' sten. ') : '');
    if (G.mot === 'kotten' && b.turn === 2) t2 += '';
    else if (hot) t2 += 'Akta! ' + (G.mot === 'kotten' ? 'Din' : farg(b.turn) + 's') + ' grupp har bara en frihet kvar.';
    else t2 += G.mot === 'kotten' ? 'Din tur.' : farg(b.turn) + 's tur.';
    if (!(G.mot === 'kotten' && b.turn === 2)) prata(t2);
    rita();
    if (G.mot === 'kotten' && b.turn === 2) kottenSpelar();
  }

  function slut() {
    G.slut.drag = G.drag;
    V.rapport('runda', { spel: G.spel, mot: G.mot, niva: G.niva, vinnare: G.slut.vinnare });
    var n = document.getElementById('nasta');
    n.textContent = 'Spela igen'; n.classList.remove('dold');
    if (G.mot === 'tva' || G.slut.vinnare === 1) { var pl = document.getElementById('plan'); pl.classList.add('fest'); setTimeout(function () { pl.classList.remove('fest'); }, 800); }
    rita();
    return true;
  }

  function iAtari(col) {
    var b = G.b, pts = b.points();
    for (var i = 0; i < pts.length; i++) if (b.c[pts[i]] === col && b.libs(pts[i], 2) === 1) return true;
    return false;
  }

  /* ---------------- Kotten (in a worker when there is one) ---------------- */
  var worker = null, jobs = {}, jobId = 0;
  try {
    if (window.Worker && location.protocol !== 'file:') {
      worker = new Worker('go-worker.js');
      worker.onmessage = function (e) { var f = jobs[e.data.id]; delete jobs[e.data.id]; if (f) f(e.data.r); };
      worker.onerror = function () { worker = null; };
    }
  } catch (e) { worker = null; }

  function tank(b, opts) {
    return new Promise(function (res) {
      if (!worker) { setTimeout(function () { res(GO.think(b.clone(), opts)); }, 20); return; }
      var id = ++jobId;
      jobs[id] = res;
      worker.postMessage({ id: id, n: b.n, c: b.c, ko: b.ko, turn: b.turn, passes: b.passes, last: b.last, lastCap: b.lastCap, komi: 0, opts: opts });
    });
  }

  function kottenSpelar() {
    G.tanker = true;
    prata('Kotten tänker …');
    rita();
    var b = G.b, opts = Object.assign({ mode: G.spel }, NIVA[G.niva][G.spel]);
    var spel = b;
    return tank(b, opts).then(function (r) {
      if (spel !== G.b || G.slut) return null;
      G.tanker = false;
      var m = r.move;
      if (G.spel === 'hela') {
        var s = b.score();
        /* Kotten passes when you passed and it is ahead, or when every move looks the same */
        if (b.passes === 1 && (s.w > s.b || r.bestRate > 0.97)) m = GO.PASS;
        if (r.bestRate < 0.02 && b.passes === 1) m = GO.PASS;
      }
      if (m === GO.PASS || m == null) {
        if (G.spel === 'fanga') { var any = G.b.points().filter(function (p) { return G.b.legal(p); }); m = any[0]; }
      }
      if (m === GO.PASS) { b.play(GO.PASS); V.sma('knapp'); efter(2, 0, true); return 'pass'; }
      var cap = b.play(m);
      if (cap < 0) { b.play(GO.PASS); efter(2, 0, true); return 'pass'; }
      G.drag++;
      V.sma(cap ? 'plock' : 'plats');
      efter(2, cap);
      return b.rc(m);
    });
  }

  function lektionKoll(p, cap) {
    var L = LEKTION[G.lektion], b = G.b, klar = false;
    b.turn = 1;
    if (L.mal === 'lagg') klar = true;
    else if (L.mal === 'fanga') klar = cap > 0;
    else if (L.mal === 'radda') { var q = b.pt(4, 4); klar = b.c[q] === 1 && b.libs(q, 3) >= 2; }
    else if (L.mal === 'rakna') {
      var s = b.score();
      klar = s.b + s.w === N * N;
      if (klar) { G.agare = s.owner; }
    }
    if (klar) {
      G.slut = { vinnare: 1, lektion: true };
      var t = { lagg: 'Bra! Nu ligger stenen där. Den är din resten av spelet.', fanga: 'Fångad! Fångade stenar tas bort från brädet.',
        radda: 'Räddad! Nu har gruppen fler friheter.' }[L.mal];
      if (L.mal === 'rakna') { var sc = b.score(); t = 'Muren är stängd! Svart har ' + sc.b + ' punkter, vit ' + sc.w + '. Svart vinner. Nu kan du spela!'; }
      prata(t);
      var n = document.getElementById('nasta');
      n.textContent = G.lektion < LEKTION.length - 1 ? 'Nästa' : 'Spela mot Kotten';
      n.classList.remove('dold');
      V.rapport('lektion', G.lektion + 1);
    } else {
      prata(L.mal === 'fanga' ? 'Inte där. Titta på de gröna prickarna – ta den sista friheten.' :
        L.mal === 'radda' ? 'Gruppen har fortfarande bara en frihet. Prova igen!' :
        L.mal === 'rakna' ? 'Muren har fortfarande ett hål. Hitta det!' : L.text);
      setTimeout(function () { if (G.lektion >= 0 && !G.slut) lektion(G.lektion); }, 1600);
    }
    rita();
    return true;
  }

  /* ---------------- drawing ---------------- */
  var M = 44, S = 52;
  function X0(c) { return M + c * S; }
  function el(tag, a, p, t) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (t != null) e.textContent = t;
    if (p) p.appendChild(e);
    return e;
  }

  function rita() {
    var svg = document.getElementById('bradet'), b = G.b, W = 2 * M + (N - 1) * S;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + W);
    svg.innerHTML = '';
    var defs = el('defs', {}, svg);
    var gs = el('radialGradient', { id: 'svartSten', cx: '35%', cy: '30%', r: '70%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#666' }, gs); el('stop', { offset: '100%', 'stop-color': '#111' }, gs);
    var gv = el('radialGradient', { id: 'vitSten', cx: '35%', cy: '30%', r: '75%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fff' }, gv); el('stop', { offset: '100%', 'stop-color': '#d8d2c4' }, gv);
    el('rect', { x: 4, y: 4, width: W - 8, height: W - 8, rx: 14, class: 'tra' }, svg);
    var g = el('g', { class: 'linjer' }, svg);
    for (var i = 0; i < N; i++) {
      el('line', { x1: X0(0), y1: X0(i), x2: X0(N - 1), y2: X0(i) }, g);
      el('line', { x1: X0(i), y1: X0(0), x2: X0(i), y2: X0(N - 1) }, g);
    }
    [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]].forEach(function (h) { el('circle', { cx: X0(h[1]), cy: X0(h[0]), r: 5, class: 'hoshi' }, svg); });

    var visa = G.visaFri || (G.spel === 'lektion' && LEKTION[G.lektion].visa);
    var friPrickar = {};
    if (visa && G.spel === 'lektion') {
      /* the lesson's liberties: of the white stones (to capture) or of your own (to save) */
      var mal = LEKTION[G.lektion].mal === 'radda' ? 1 : 2;
      b.points().forEach(function (p) {
        if (b.c[p] !== mal) return;
        [p - 1, p + 1, p - b.W, p + b.W].forEach(function (q) { if (b.c[q] === 0) friPrickar[q] = 1; });
      });
    }
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        var p = b.pt(r, c), x = X0(c), y = X0(r), v = b.c[p];
        el('rect', { x: x - S / 2, y: y - S / 2, width: S, height: S, class: 'punkt', 'data-r': r, 'data-c': c,
          'aria-label': 'rad ' + (r + 1) + ', kolumn ' + (c + 1) + (v === 1 ? ', svart sten' : v === 2 ? ', vit sten' : '') }, svg);
        if (v) {
          el('circle', { cx: x + 1.5, cy: y + 2.5, r: 23, class: 'skugga' }, svg);
          el('circle', { cx: x, cy: y, r: 23, fill: v === 1 ? 'url(#svartSten)' : 'url(#vitSten)', class: 'sten' + (v === 2 ? ' vit' : '') }, svg);
          if (p === b.last) el('circle', G.visaFri ? { cx: x, cy: y, r: 26, class: 'senast yttre' } : { cx: x, cy: y, r: 8, class: v === 1 ? 'senast ljus' : 'senast' }, svg);
          if (G.visaFri && G.spel !== 'lektion') {
            var n = b.libs(p, 0);
            el('text', { x: x, y: y + 6, class: 'frital' + (v === 1 ? ' ljus' : '') + (n === 1 ? ' fara' : '') }, svg, String(n));
          }
        } else {
          if (friPrickar[p]) el('circle', { cx: x, cy: y, r: 9, class: 'frihet' }, svg);
          if (G.agare && G.agare[p]) el('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 3, class: G.agare[p] === 1 ? 'omr svart' : 'omr vit' }, svg);
        }
      }
    }
    var cap = document.getElementById('fangade');
    if (G.spel === 'lektion') cap.textContent = '';
    else cap.textContent = (G.mot === 'kotten' ? 'Du har fångat ' + b.caps[1] + ' · Kotten ' + b.caps[2] : 'Svart har fångat ' + b.caps[1] + ' · vit ' + b.caps[2]) +
      (G.slut ? '' : G.tanker ? ' · Kotten tänker …' : ' · ' + (G.mot === 'kotten' ? (b.turn === 1 ? 'din tur (svart)' : 'Kottens tur') : farg(b.turn).toLowerCase() + 's tur'));
    document.getElementById('friKnapp').textContent = G.visaFri ? 'Göm friheter' : 'Visa friheter';
  }

  /* ---------------- menu ---------------- */
  function meny() {
    function valGrupp(sel, key) {
      var bs = document.querySelectorAll(sel + ' .knapp');
      for (var i = 0; i < bs.length; i++) bs[i].addEventListener('click', function () {
        G[key] = this.dataset.v;
        for (var j = 0; j < bs.length; j++) bs[j].classList.toggle('vald', bs[j] === this);
        V.sma('knapp');
      });
    }
    valGrupp('#spelval', 'spel'); valGrupp('#nivaer', 'niva');
    document.getElementById('larDig').addEventListener('click', function () { lektion(0); });
    document.getElementById('motKotten').addEventListener('click', function () { nytt(G.spel === 'lektion' ? 'fanga' : G.spel, 'kotten'); });
    document.getElementById('tvaSpelare').addEventListener('click', function () { nytt(G.spel === 'lektion' ? 'fanga' : G.spel, 'tva'); });
    document.getElementById('hem').addEventListener('click', function () { G.lektion = -1; G.slut = G.slut || { avbrutet: true }; V.visa('meny'); V.kotte(document.getElementById('menyKotte')); });
    document.getElementById('passa').addEventListener('click', passa);
    document.getElementById('friKnapp').addEventListener('click', function () { G.visaFri = !G.visaFri; rita(); });
    document.getElementById('nasta').addEventListener('click', function () {
      if (G.spel === 'lektion') { if (G.lektion < LEKTION.length - 1) lektion(G.lektion + 1); else nytt('fanga', 'kotten', 'snall'); }
      else nytt(G.spel, G.mot);
    });
    document.getElementById('bradet').addEventListener('click', function (e) {
      var svg = this, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var q = pt.matrixTransform(svg.getScreenCTM().inverse());
      var c = Math.round((q.x - M) / S), r = Math.round((q.y - M) / S);
      if (c >= 0 && c < N && r >= 0 && r < N) tryck(r, c);
    });
    V.ursprung(document.getElementById('ursprung'), URSPRUNG);
    V.kotte(document.getElementById('menyKotte'));
  }
  meny();

  window.__go = {
    start: function (spel, mot, niva) { G.spel = spel || 'fanga'; nytt(G.spel, mot || 'kotten', niva || 'snall'); return this.state(); },
    lesson: function (i) { lektion(i || 0); return this.state(); },
    tap: function (r, c) { return tryck(r, c); },
    pass: function () { return passa(); },
    /* the engine's suggestion for the side to move, computed here (for tests) */
    suggest: function (ms) {
      var r = GO.think(G.b.clone(), { mode: G.spel === 'lektion' ? 'fanga' : G.spel, ms: ms || 200, tactics: 1, selfAtari: true, shape: true });
      return r.move === GO.PASS ? 'pass' : G.b.rc(r.move);
    },
    next: function () { document.getElementById('nasta').click(); return this.state(); },
    state: function () {
      var b = G.b, rows = [];
      for (var r = 0; r < N; r++) { var s = ''; for (var c = 0; c < N; c++) s += '.XO'[b.c[b.pt(r, c)]]; rows.push(s); }
      return { mode: G.spel, vs: G.mot, level: G.niva, turn: b.turn === 1 ? 'black' : 'white', board: rows, over: G.slut,
        thinking: G.tanker, captures: [b.caps[1], b.caps[2]], passes: b.passes, lesson: G.lektion, moves: G.drag,
        worker: !!worker, text: document.getElementById('prat').textContent, errs: window.__errs.slice() };
    }
  };
})();
