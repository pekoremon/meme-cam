// Turns raw MediaPipe results into one simple description of the person, as seen on the mirrored screen.
// Positions are in units of frame height, y grows downwards. "l" is the side on the left of the screen.
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
// distance from p to the line piece a-b
function toSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return dist(p, { x: a.x + k * dx, y: a.y + k * dy });
}
// angle at b in degrees: 180 is straight
function angle(a, b, c) {
  const u = [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)], v = [c.x - b.x, c.y - b.y, (c.z || 0) - (b.z || 0)];
  const d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  return Math.acos(Math.max(-1, Math.min(1, d / (Math.hypot(...u) * Math.hypot(...v) || 1)))) * 180 / Math.PI;
}
function readHand(points, world, aspect) {
  const p = points.map(q => ({ x: (1 - q.x) * aspect, y: q.y }));
  const straight = [5, 9, 13, 17].map(m => angle(world[m], world[m + 1], world[m + 3]) > 145);
  const size = Math.max(dist(p[0], p[9]), dist(p[5], p[17]) * 1.2, .02), others = straight.slice(1).filter(Boolean).length;
  return {
    ...mid(p[0], p[9]), size, wrist: p[0], knuckle: p[5], tip: p[8], middle: p[12],
    open: straight.filter(Boolean).length >= 3,
    point: straight[0] && others <= 1,
    ring: dist(p[4], p[8]) < size * .5,
    // degrees away from pointing straight up, and which way it leans
    lean: Math.atan2(p[8].x - p[5].x, p[5].y - p[8].y) * 180 / Math.PI,
  };
}
function readFrame({ hands, pose }, aspect) {
  const f = { hands: hands ? hands.landmarks.map((p, i) => readHand(p, hands.worldLandmarks[i], aspect)) : [], body: null };
  const raw = pose?.landmarks[0];
  if (raw && Math.min(raw[11].visibility, raw[12].visibility) > .5) {
    const p = raw.map(q => ({ x: (1 - q.x) * aspect, y: q.y, v: q.visibility }));
    const side = (sh, el, wr, hip, eye, ear) => ({ shoulder: p[sh], elbow: p[el], wrist: p[wr], hip: p[hip], eye: p[eye], ear: p[ear], bend: angle(p[sh], p[el], p[wr]), hand: null });
    f.body = finishBody({ l: side(11, 13, 15, 23, 3, 7), r: side(12, 14, 16, 24, 6, 8), nose: p[0], mouth: mid(p[9], p[10]) });
  }
  return linkHands(f);
}
function finishBody(b) {
  b.chest = mid(b.l.shoulder, b.r.shoulder);
  // one body unit: about the width of the shoulders, still right when the person turns
  b.unit = Math.max(dist(b.l.shoulder, b.r.shoulder), dist(b.nose, b.chest) * 1.2);
  return b;
}
function linkHands(f) {
  if (!f.body) return f;
  const { l, r, unit } = f.body, free = [...f.hands];
  const pairs = free.flatMap(h => [l, r].map(s => ({ h, s, d: dist(h.wrist, s.wrist) }))).sort((a, b) => a.d - b.d);
  for (const { h, s, d } of pairs) if (d < unit * .6 && !s.hand && ![l, r].some(o => o.hand === h)) s.hand = h;
  return f;
}
if (typeof module !== "undefined") module.exports = { dist, mid, toSegment, angle, readFrame, finishBody, linkHands };
