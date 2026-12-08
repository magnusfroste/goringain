/* Kotten thinks here, so the page never freezes while the playouts run. */
importScripts('go-motor.js');
self.onmessage = function (e) {
  var d = e.data, b = new self.GO.Board(d.n);
  b.c.set(d.c); b.ko = d.ko; b.turn = d.turn; b.passes = d.passes; b.last = d.last; b.lastCap = d.lastCap; b.komi = d.komi || 0;
  var r = self.GO.think(b, d.opts);
  self.postMessage({ id: d.id, r: r });
};
