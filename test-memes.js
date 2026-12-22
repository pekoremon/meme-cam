// node test-memes.js : acts out every move with a simulated person and checks that the right meme,
// and only that one, comes up. Also acts out ordinary behaviour, which must not set anything off.
const { MEMES, MemeEngine } = require("./src/memes.js"), F = require("./src/features.js");
let seed = 7; const rnd = () => ((seed = seed * 16807 % 2147483647) / 2147483647 - .5) * 2;
const U = .28, X = .9, Y = .45; // body unit, chest position
// Places in body units from the chest. Side "l" is the left of the screen; x is mirrored for "r" by mk.
const lerp = (a, b, k) => a + (b - a) * k;
function person(o, noise) {
  const n = () => rnd() * noise, P = (x, y, v = 1) => ({ x: X + (x + n()) * U, y: Y + (y + n()) * U, v });
  const [nx, ny] = o.nose || [0, 0], turn = o.turn || 0, S = {};
  for (const k of ["l", "r"]) {
    const s = k === "l" ? -1 : 1, a = o[k], wr = a.wr, sh = [s * .5, 0];
    const d = Math.hypot(wr[0] - sh[0], wr[1] - sh[1]), L1 = .75, L2 = .68;
    let el = a.el;
    if (!el) { const c = Math.min(d, L1 + L2 - .001), q = (L1 * L1 - L2 * L2 + c * c) / (2 * c), h = Math.sqrt(Math.max(0, L1 * L1 - q * q)), ux = (wr[0] - sh[0]) / d, uy = (wr[1] - sh[1]) / d; const c1 = [sh[0] + ux * q - uy * h, sh[1] + uy * q + ux * h], c2 = [sh[0] + ux * q + uy * h, sh[1] + uy * q - ux * h]; el = c1[0] * s > c2[0] * s ? c1 : c2 }
    const e = { shoulder: P(...sh), elbow: P(...el), wrist: P(...wr), hip: P(s * .32, 1.35), eye: P(s * .12 + nx, -.8 + ny), ear: P(s * .21 + nx - turn, -.76 + ny), hand: null };
    e.bend = F.angle(e.shoulder, e.elbow, e.wrist); S[k] = e;
  }
  const body = F.finishBody({ l: S.l, r: S.r, nose: P(nx, ny - .72), mouth: P(nx, ny - .6) }), hands = [];
  for (const k of ["l", "r"]) {
    const a = o[k]; if (!a.h) continue;
    const deg = (a.dir ?? 0) * Math.PI / 180, at = r => P(a.wr[0] + Math.sin(deg) * r, a.wr[1] - Math.cos(deg) * r), wrist = at(0), tip = at(a.h === "fist" ? .2 : .47), knuckle = at(.24);
    hands.push({ ...at(.12), size: .25 * U, wrist, knuckle, tip, middle: at(a.h === "open" ? .5 : .15), open: a.h === "open", point: a.h === "point", ring: a.h === "ring", lean: Math.atan2(tip.x - knuckle.x, knuckle.y - tip.y) * 180 / Math.PI });
  }
  return F.linkHands({ body, hands, look: o.look || { up: 0, side: 0 } });
}
const REST = { l: { wr: [-.62, 1.4] }, r: { wr: [.62, 1.4] } };
const w = (hz, t, ph = 0) => Math.sin(2 * Math.PI * hz * t + ph);
const both = f => ({ l: f(-1), r: f(1) });
const blend = (a, b, k) => { const m = s => ({ ...(k < .5 ? a[s] : b[s]), wr: a[s].wr.map((v, i) => lerp(v, b[s].wr[i], k)), el: undefined }); return { ...(k < .5 ? a : b), l: m("l"), r: m("r") } };
// act after 1s of rest, easing into the first pose over 0.35s
const act = p => t => t < 1 ? REST : t < 1.35 ? blend(REST, p(0), (t - 1) / .35) : p(t - 1.35);
const rightHand = (wr, h, dir, more) => ({ ...REST, r: { wr, h, dir }, ...more });
const moves = {
  "67": t => ({ l: { wr: [-.5, .6 + .3 * w(1.2, t)], h: "open", dir: -20 }, r: { wr: [.5, .6 - .3 * w(1.2, t)], h: "open", dir: 20 } }),
  cinema: () => both(s => ({ wr: [s * .75, -.45], h: "open", dir: s * 8 })),
  shh: t => t < .6 ? rightHand([.1, -.25], "point", -8) : rightHand([.5, -.42], "point", -80),
  monkey: () => rightHand([.12, -.25], "point", -15, { look: { up: .6, side: .3 } }),
  nerd: () => rightHand([.75, -.3], "point", 4),
  rollsafe: () => rightHand([.6, -.65], "point", -65),
  dab: () => ({ nose: [.05, .25], l: { wr: [-1.45, -.95], el: [-1, -.5] }, r: { wr: [-.25, -.62], el: [.42, -.35] } }),
  tpose: () => both(s => ({ wr: [s * 1.9, 0], el: [s * 1.22, 0] })),
  leo: () => rightHand([.95, .1], "point", 65),
  drake: t => t < .9 ? { ...rightHand([.55, -.5], "open", 0), nose: [-.1, 0], turn: -.13 } : rightHand([.75, -.1], "point", 25),
  khaby: t => both(s => ({ wr: [s * lerp(.2, .75, Math.min(1, t / .3)), .75], h: "open", dir: s * 70 })),
  clap: t => both(s => ({ wr: [s * (.33 - .22 * w(1, t)), .5], h: w(1, t) < .5 ? "open" : null })),
  hips: () => both(s => ({ wr: [s * .42, 1.15], el: [s * 1, .55] })),
  floss: t => both(s => ({ wr: [s * .3 + .55 * w(1.5, t), 1.3] })),
  griddy: () => both(s => ({ wr: [s * .45, -.5], h: "ring", dir: -s * 40 })),
  gangnam: t => ({ l: { wr: [.08, .7 + .14 * w(2, t)] }, r: { wr: [-.08, .7 + .14 * w(2, t)] } }),
  siu: t => t < .4 ? both(s => ({ wr: [s * .6, -1.3] })) : both(s => ({ wr: [s * 1.15, 1.2] })),
  chill: () => both(s => ({ wr: [s * .42, 1.28], el: [s * .72, .68] })),
};
const ordinary = {
  "standing still": () => REST,
  "typing": t => both(s => ({ wr: [s * .3, 1 + .02 * w(4, t, s)], el: [s * .62, .7], h: "open", dir: -s * 10 })),
  "waving hello": t => rightHand([.8 + .2 * w(2, t), -.4], "open", 20 * w(2, t)),
  "scratching head": t => rightHand([.45, -.85 + .05 * w(4, t)], "fist", -40),
  "drinking": () => rightHand([.25, -.45], "fist", -40),
  "arms crossed": () => ({ l: { wr: [.3, .65] }, r: { wr: [-.3, .65] } }),
  "arms crossed, shaky tracking": () => ({ l: { wr: [.1 + .15 * rnd(), .8 + .08 * rnd()] }, r: { wr: [-.1 + .15 * rnd(), .8 + .08 * rnd()] } }),
  "plain shh, eyes ahead": () => rightHand([.1, -.25], "point", -8),
  "chin on hand": () => rightHand([.15, -.4], "fist", -10),
  "both hands up, moving": t => both(s => ({ wr: [s * .7 + .3 * w(1.5, t), -.4], h: "open", dir: 0 })),
  "talking with hands": t => both(s => ({ wr: [s * (.6 + .06 * w(.9, t)), .6 + .1 * w(.8, t)], h: "open", dir: s * 30 })),
  "swaying": t => ({ ...REST, l: { wr: [-.62 + .1 * w(.5, t), 1.4] }, r: { wr: [.62 + .1 * w(.5, t), 1.4] } }),
  "stretching up": () => both(s => ({ wr: [s * .3, -1.35] })),
};
function run(fn, { noise = .02, fps = 30, lose = 0 } = {}, secs = 6) {
  const e = new MemeEngine(), got = []; let when = 0;
  for (let i = 0; i < secs * fps; i++) {
    const t = i / fps, f = person(act(fn)(t), noise);
    if (lose && (rnd() + 1) / 2 < lose) { f.hands = []; if (f.body) f.body.l.hand = f.body.r.hand = null }
    const r = e.feed(f, t * 1000); if (r.started) { if (!got.length) when = t - 1; got.push(r.meme.id) }
  }
  return { got: [...new Set(got)], when };
}
let bad = 0;
const levels = { clean: {}, noisy: { noise: .04 }, "15 fps": { fps: 15 }, "20% hands lost": { lose: .2 } };
for (const [name, o] of Object.entries(levels)) {
  const wrong = [], times = [];
  for (const m of MEMES) { const r = run(moves[m.id], o); times.push(`${m.id} ${r.when.toFixed(1)}s`); if (r.got.join() !== m.id) wrong.push(`${m.id} gave ${r.got.join("+") || "nothing"}`) }
  for (const [n, fn] of Object.entries(ordinary)) { const r = run(fn, o, 10); if (r.got.length) wrong.push(`${n} gave ${r.got.join("+")}`) }
  bad += wrong.length;
  console.log(`${name}: ${MEMES.length + Object.keys(ordinary).length - wrong.length} of ${MEMES.length + Object.keys(ordinary).length} right`, wrong.join("; ")); if (name === "clean") console.log("  " + times.join(", "));
}
process.exit(bad ? 1 : 0);
