/* Världens spel – the series frame (identical in every game of the series).
   VARLDEN.ursprung(el, cfg) draws the card "Var kommer spelet ifrån?": a world map with a pin,
   the distance from Sweden, a timeline, a word in the original language, "Visste du?" facts,
   the "Vi vet inte säkert" badge and the game family. VARLDEN.kotte(canvas, mood) draws Kotten,
   VARLDEN.visa(id) shows a screen. The map is Natural Earth (public domain), simplified,
   equirectangular: x = lon + 180, y = 84.5 - lat (the same data as Kartfinnaren). */
(function () {
  'use strict';
  var VARLD = 'M112 137 115 138 111 139 105 136ZM325 124 328 124 328 126 326 127ZM353 124 353 127 347 129ZM355 119 359 121 355 125 353 118ZM230 97 227 108 224 108 224 100 229 95ZM324 97 333 109 330 121 321 121 318 118 317 118 318 116 316 118 311 115 295 117 294 105 301 103 306 98 310 98 312 94 316 95 316 98 320 101 323 94ZM289 90 296 92 285 90ZM314 85 315 87 318 85 325 87 331 94 325 91 318 92 318 89 311 84ZM305 82 300 83 303 84 302 85 303 89 301 86 299 89 300 83ZM286 89 275 78 284 83ZM298 82 296 87 290 86 289 84 297 77 299 78ZM306 75 305 78 302 76 305 74ZM299 74 297 75 300 72ZM301 65 304 71 300 69ZM107 64 112 65 106 65ZM100 61 106 63 95 62ZM321 47 316 50 311 50 310 52 309 50 316 48 321 42ZM324 40 326 40 320 42 322 38ZM124 33 127 37 121 36ZM324 33 325 35 322 38 322 30ZM173 32 170 32 170 30 173 29ZM177 25 181 32 175 34 177 30 174 27ZM95 18 100 20 93 20ZM165 17 166 19 161 20 156 18ZM5 17 10 18 0 19 0 15ZM89 14 93 17 94 14 97 14 99 16 87 22 85 25 88 27 98 29 100 33 100 29 103 27 102 22 106 21 112 26 115 24 124 32 114 34 109 37 115 35 116 37 120 38 115 40 116 38 113 39 104 46 104 45 104 48 99 52 100 58 96 54 83 55 84 64 88 65 93 62 91 68 97 68 96 72 99 75 103 75 108 71 108 74 110 71 118 73 123 77 129 79 130 83 140 86 145 91 139 105 132 108 126 118 122 117 123 120 115 124 117 126 113 129 114 131 109 137 105 135 104 130 107 125 106 126 110 103 99 90 99 84 103 80 102 75 99 76 93 70 76 65 65 52 71 60 68 59 56 43 55 36 57 37 57 35 46 26 33 23 28 25 29 23 15 29 23 25 18 25 14 22 19 19 12 18 18 18 13 16 23 13 71 16 84 17 86 15 84 14 85 12ZM66 11 73 11 79 14 67 15 63 14 68 14 61 12ZM93 11 108 12 118 17 116 19 112 18 115 20 111 20 114 22 102 20 107 16 90 13ZM80 10 83 12 78 11ZM87 11 84 10 89 10ZM60 13 54 12 55 10 64 10ZM82 7 82 9 78 8ZM72 8 74 8 62 9ZM238 13 231 12 236 9 249 7 238 10 235 12ZM85 7 100 9 83 7ZM287 7 294 8 289 10 307 10 311 13 320 11 350 15 356 14 360 15 360 19 357 19 359 22 344 24 342 29 337 33 336 27 344 21 337 22 335 25 322 25 315 29 321 32 318 37 308 44 309 49 306 49 305 44 301 45 302 43 298 44 302 46 299 49 302 55 296 61 286 64 289 70 285 75 280 70 279 74 284 82 278 76 277 67 274 67 271 61 260 68 258 76 253 62 250 63 246 58 237 58 228 54 232 60 236 57 240 61 235 66 223 71 215 54 214 56 212 54 223 72 231 73 219 88 221 98 215 103 216 107 212 112 206 117 198 117 192 101 194 94 189 85 189 80 184 77 171 79 163 71 163 62 174 48 190 46 190 50 199 53 202 51 214 53 216 47 208 47 206 44 222 42 217 38 219 36 214 39 211 37 208 41 209 43 203 43 204 46 202 47 200 42 193 38 193 40 198 44 196 46 189 39 183 41 178 47 171 47 171 41 179 40 175 35 188 30 189 27 191 26 191 30 200 29 202 26 204 27 203 25 209 24 201 23 202 21 205 19 202 18 198 21 199 24 196 28 193 28 190 24 186 25 185 22 205 13 221 16 213 17 217 20 224 18 223 15 226 17 241 14 249 16 247 13 253 11 252 18 255 16 253 12 255 11 262 12 260 10 267 9ZM229 42 229 46 234 47 233 44 235 43 230 39 233 37 227 39ZM198 4 202 5 196 7 190 4ZM205 4 207 4 197 4ZM280 5 271 4 276 3ZM93 4 89 6 83 4ZM111 1 118 1 103 5 105 5 99 8 91 7 95 6 92 6 95 5 93 4 98 4 88 2ZM153 0 159 1 148 2 168 3 160 4 162 4 160 5 162 7 158 7 161 10 155 12 158 13 154 14 158 14 140 18 137 24 128 20 126 17 129 14 125 14 129 13 124 12 121 8 107 6 117 2Z';
  var HEM = { namn: 'Sverige', lat: 59.33, lon: 18.07 };   /* Stockholm */
  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, cls, parent, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function xy(lat, lon) { return [lon + 180, 84.5 - lat]; }

  /* Great-circle distance in Swedish mil (1 mil = 10 km), rounded to tens of mil. */
  function mil(lat, lon) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (lat - HEM.lat) * r, dLon = (lon - HEM.lon) * r;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(HEM.lat * r) * Math.cos(lat * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    var km = 2 * R * Math.asin(Math.sqrt(a));
    return Math.round(km / 100) * 10;
  }
  function tal(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function ar(y) { return y < 0 ? (-y) + ' f.Kr.' : String(y); }

  function karta(card, cfg) {
    var o = cfg.plats;
    var svg = el('svg', { viewBox: '0 6 360 122', class: 'karta', role: 'img',
      'aria-label': 'Världskarta med en nål i ' + o.namn + ' och en i Sverige' }, card);
    el('path', { d: VARLD, class: 'land' }, svg);
    var a = xy(HEM.lat, HEM.lon), b = xy(o.lat, o.lon);
    var mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 14;
    el('path', { d: 'M' + a[0] + ' ' + a[1] + ' Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1], class: 'linje' }, svg);
    el('circle', { cx: a[0], cy: a[1], r: 2.6, class: 'hem' }, svg);
    el('text', { x: a[0] - 4, y: a[1] - 3, 'text-anchor': 'end' }, svg, 'Sverige');
    var g = el('g', { class: 'nalgrupp', tabindex: '0', role: 'button', 'aria-label': o.namn }, svg);
    el('path', { d: 'M' + b[0] + ' ' + b[1] + ' l-3.4 -7 a3.9 3.9 0 1 1 6.8 0 z', class: 'nal' }, g);
    el('circle', { cx: b[0], cy: b[1] - 8.6, r: 1.4, fill: '#fff' }, g);
    var lbl = el('text', { x: b[0] + 5, y: b[1] + 2 }, svg, o.namn);
    var visad = true;
    function vaxla() { visad = !visad; lbl.textContent = visad ? o.namn : o.varldsdel; }
    g.addEventListener('click', vaxla);
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') vaxla(); });
    var p = h('p', 'platsrad', card);
    p.innerHTML = 'Spelet kommer från <b>' + o.namn + '</b> i ' + o.varldsdel + ' – ungefär <b>' +
      tal(mil(o.lat, o.lon)) + ' mil</b> härifrån. <span class="muted">Tryck på nålen.</span>';
  }

  /* Timeline from 3000 BC to now; markers {ar, text, saga}. A "saga" marker is a story, not a find. */
  function tidslinje(card, cfg) {
    h('h3', null, card, 'Tidslinjen');
    var FROM = -3000, TO = new Date().getFullYear();
    function pct(y) { return (100 * (y - FROM) / (TO - FROM)).toFixed(2) + '%'; }
    var t = h('div', 'tidslinje', card);
    t.setAttribute('role', 'img');
    t.setAttribute('aria-label', 'Tidslinje från 3000 före Kristus till nu');
    h('div', 'bar', t);
    [-3000, -2000, -1000, 0, 1000, TO].forEach(function (y) {
      var s = h('span', 'tt', t, y === TO ? 'nu' : y === 0 ? 'år 0' : ar(y).replace(' f.Kr.', '<br>f.Kr.'));
      s.style.left = pct(y);
    });
    cfg.tid.forEach(function (m, i) {
      var d = h('span', 'm' + (m.saga ? ' saga' : ''), t, String(i + 1));
      d.style.left = pct(m.ar);
      d.style.zIndex = 10 - i;
    });
    var ul = h('ul', 'tidlista', card);
    cfg.tid.forEach(function (m, i) {
      h('li', m.saga ? 'saga' : null, ul, '<span class="m' + (m.saga ? ' saga' : '') + '">' + (i + 1) + '</span>' +
        (m.saga ? '<i>' + m.text + '</i>' : '<b>' + ar(m.ar) + '</b> – ' + m.text));
    });
  }

  function ursprung(card, cfg) {
    card.innerHTML = '';
    h('h2', null, card, 'Var kommer spelet ifrån?');
    karta(card, cfg);
    tidslinje(card, cfg);
    if (cfg.ord) {
      h('h3', null, card, 'Ett ord på ' + cfg.ord.sprak);
      var o = h('div', 'ord', card);
      h('span', 'tecken', o, cfg.ord.skrift).lang = cfg.ord.lang || '';
      var t = h('div', null, o);
      h('div', 'latin', t, cfg.ord.latin);
      h('div', 'betyder', t, 'betyder ' + cfg.ord.betyder + '. Säg ungefär <i>' + cfg.ord.uttal + '</i>.');
    }
    h('h3', null, card, 'Visste du?');
    var ul = h('ul', 'visste', card);
    cfg.visste.forEach(function (f) { h('li', null, ul, f); });
    if (cfg.osaker) h('p', 'osaker', card, '<b>Vi vet inte säkert</b>' + cfg.osaker);
    h('p', 'slakt', card, '<b>Släktträdet:</b> ' + cfg.slakt);
  }

  /* ---- screens, Kotten and speech bubbles ---- */
  function visa(id) {
    var s = document.querySelectorAll('.skarm');
    for (var i = 0; i < s.length; i++) s[i].classList.toggle('aktiv', s[i].id === id);
    window.scrollTo(0, 0);
  }

  function kotte(canvas, mood) {
    if (!canvas || !window.KOTTEN) return;
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
    var s = Math.round((r.width || 84) * d);
    if (canvas.width !== s) { canvas.width = s; canvas.height = s; }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, s, s);
    window.KOTTEN.draw(ctx, s / 2, s / 2, s * 0.98, { mood: mood || 'hej-utan' });
  }

  function sma(namn) { try { if (window.__sma) window.__sma(namn); } catch (e) { /* no sound */ } }
  function rapport(namn, varde) { try { if (window.skolappar && window.skolappar.event) window.skolappar.event(namn, varde); } catch (e) { /* none */ } }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  window.VARLDEN = { ursprung: ursprung, visa: visa, kotte: kotte, sma: sma, rapport: rapport, mil: mil };
})();
