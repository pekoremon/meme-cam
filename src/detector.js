// The "6-7" move: both hands going up and down in turn, steadily.
// Feed it every tracked frame. Coordinates are in units of frame height, y grows downwards,
// x is as seen on the mirrored screen. No camera or drawing code here, so it can be tested alone.
class SixSevenDetector {
  constructor(o = {}) {
    this.o = {
      swing: 0.8,     // how far the hands must pass each other, in palm lengths
      share: 0.15,    // each hand must do at least this part of the move (rejects one waving hand)
      need: 4,        // swings in a row before the meme starts
      minGap: 90,     // ms between swings: quicker is tracking jitter
      maxGap: 1000,   // ms between swings: slower breaks the rhythm
      hold: 1100,     // ms the meme stays after the last swing
      lost: 500,      // ms the hands may vanish (motion blur) before starting over
      ...o,
    };
    this.reset();
  }
  reset() {
    this.count = 0; this.active = false; this.dir = 0; this.hi = this.lo = null;
    this.lastSwing = -1e9; this.lastSeen = -1e9; this.size = 0; this.left = this.right = null;
  }
  // hands: [{x, y, size}], t in ms. Returns {active, started, ended, swung, up, count, left, right}
  feed(hands, t) {
    const o = this.o, out = { started: false, ended: false, swung: false };
    if (hands.length >= 2) {
      const [l, r] = hands.slice(0, 2).sort((a, b) => a.x - b.x);
      const s = Math.max(l.size, r.size);
      // two detections on top of each other are one hand seen twice
      if (r.x - l.x > s * 0.7) {
        if (t - this.lastSeen > o.lost) { this.dir = 0; this.hi = this.lo = null; this.size = s; if (!this.active) this.count = 0; }
        this.lastSeen = t;
        this.size += (s - this.size) * 0.15;
        this.left = l; this.right = r;
        this.#track({ d: (l.y - r.y) / this.size, l: l.y / this.size, r: r.y / this.size }, t, out);
      }
    }
    if (t - this.lastSwing > o.maxGap && !this.active) this.count = 0;
    if (this.active && t - this.lastSwing > o.hold) { this.active = false; this.count = 0; out.ended = true; }
    return Object.assign(out, { active: this.active, count: this.count, up: this.dir > 0 ? "right" : "left", left: this.left, right: this.right });
  }
  // d is the height difference. A swing is d turning back from its last extreme by `swing`.
  #track(p, t, out) {
    if (!this.hi || p.d > this.hi.d) this.hi = p;
    if (!this.lo || p.d < this.lo.d) this.lo = p;
    const up = p.d - this.lo.d, down = this.hi.d - p.d, o = this.o;
    let from = null;
    if (this.dir <= 0 && up >= o.swing) { from = this.lo; this.dir = 1; this.hi = p; }
    else if (this.dir >= 0 && down >= o.swing) { from = this.hi; this.dir = -1; this.lo = p; }
    if (!from) return;
    const need = o.swing * o.share, sign = this.dir;
    const both = (p.l - from.l) * sign >= need && (from.r - p.r) * sign >= need;
    const gap = t - this.lastSwing;
    if (!both) { if (!this.active) this.count = 0; return; }
    if (gap < o.minGap) return;
    this.count = gap <= o.maxGap ? this.count + 1 : 1;
    this.lastSwing = t; out.swung = true;
    if (!this.active && this.count >= o.need) this.active = out.started = true;
  }
}
if (typeof module !== "undefined") module.exports = SixSevenDetector;
