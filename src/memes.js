// Every meme the camera knows: the move that sets it off, and how it looks and sounds.
// Lengths in the rules are in body units (1 = shoulder width).
if (typeof require !== "undefined") Object.assign(globalThis, require("./features.js"), { SixSevenDetector: require("./detector.js") });

/* ---- building blocks for rules: each has step(frame, t, shared) -> {on, p, fire} ---- */
// a pose held for `ms`. Short tracking gaps are forgiven.
function hold(ms, test, grace = 220) {
  let got = 0, last = null, seen = -1e9, fired = false;
  return { step(f, t, shared) {
    const ok = !!test(f, t, shared), dt = last === null ? 0 : Math.min(120, t - last); last = t;
    if (ok) { seen = t; got += dt } else if (t - seen > grace) { got = 0; fired = false }
    const fire = ok && !fired && got >= ms; if (fire) fired = true;
    return { on: t - seen <= grace, p: Math.min(1, got / ms), fire };
  } };
}
// first(frame) held for `ms`, then second(frame) within `within` ms
function then(first, ms, second, within, onFirst) {
  const a = hold(ms, first), b = hold(120, second); let at = -1e9, on = false;
  return { step(f, t, shared) {
    const x = a.step(f, t, shared);
    if (x.p >= 1 && x.on) { if (t - at > within) onFirst?.(shared, f); at = t }
    const armed = t - at < within, y = b.step(armed || on ? f : { hands: [], body: null }, t, shared);
    if (y.fire) { at = -1e9; on = true } else if (!y.on) on = false; // stays on while the second pose is kept
    return { on, p: armed ? .5 + y.p / 2 : x.p / 2, fire: y.fire, armed };
  } };
}
// a value going back and forth. read(frame) -> {v, parts, ok}: every part must take its share of the move.
function rhythm({ swing, need, maxGap, minGap = 110, share = .15, hold: stay = 1200 }, read) {
  let dir = 0, hi = null, lo = null, soft = null, count = 0, last = -1e9, seen = -1e9, on = false;
  return { step(f, t, shared) {
    let p = read(f, t, shared), fire = false;
    if (p) {
      if (t - seen > 500) { dir = 0; hi = lo = soft = null; count = 0 }
      // average with the frame before, to calm jitter
      if (soft) p = { ...p, v: (p.v + soft.v) / 2, parts: p.parts.map((x, i) => (x + soft.parts[i]) / 2) };
      soft = p;
      seen = t;
      if (!hi || p.v > hi.v) hi = p;
      if (!lo || p.v < lo.v) lo = p;
      let from = null;
      if (dir <= 0 && p.v - lo.v >= swing) { from = lo; dir = 1; hi = p } else if (dir >= 0 && hi.v - p.v >= swing) { from = hi; dir = -1; lo = p }
      if (from) {
        // a rule can say that a turning point was not low or not high enough to be a real one
        const fair = p.parts.every((x, i) => (x - from.parts[i]) * dir >= swing * share) && (dir > 0 ? from.low : from.high) !== false;
        if (!fair) count = Math.max(0, count - 1); else if (t - last >= minGap) { count = t - last <= maxGap ? count + 1 : 1; last = t }
        if (!on && count >= need) on = fire = true;
      }
    }
    if (t - last > maxGap && !on) count = 0;
    if (on && t - last > stay) { on = false; count = 0 }
    return { on, p: Math.min(1, count / need), fire };
  } };
}

/* ---- questions about the person ---- */
const sides = b => [b.l, b.r];
const still = f => f.speed < .7;
const pointing = f => { const s = sides(f.body).filter(s => s.hand?.point); return s.length === 1 ? s[0] : null };
const fingerToMouth = (h, b) => toSegment(b.mouth, h.knuckle, h.tip) / b.unit;
// used by the page too: only then is it worth looking at the eyes
const fingerAtMouth = f => !!f.body && sides(f.body).some(s => s.hand?.point && fingerToMouth(s.hand, f.body) < .17);
const temple = s => ({ x: s.ear.x + (s.eye.x - s.ear.x) * .4, y: Math.min(s.ear.y, s.eye.y) });
const nearTemple = (h, b) => Math.min(...sides(b).map(s => dist(h.tip, temple(s)))) / b.unit;
const nearHead = (h, b) => fingerToMouth(h, b) < .35 || nearTemple(h, b) < .3;
const hipsSeen = b => Math.min(b.l.hip.v ?? 1, b.r.hip.v ?? 1) > .5;
const armsSeen = b => Math.min(b.l.wrist.v ?? 1, b.r.wrist.v ?? 1, b.l.elbow.v ?? 1, b.r.elbow.v ?? 1) > .4;
const out = (b, s, p) => (s === b.l ? s.shoulder.x - p.x : p.x - s.shoulder.x) / b.unit; // how far p is outside that shoulder

/* ---- the memes, most specific first: when two fit at once the earlier one wins ---- */
const MEMES = [
  { id: "drake", link: "https://knowyourmeme.com/memes/drakeposting", name: "Drake no / yes", how: "Turn your face away with an open hand up for no, then point one finger for yes.", cap: "YES", say: "nope. yes!", c: ["#f7b32b", "#e8871e"], fx: "drake", rule: () => then(
    f => { const b = f.body; if (!b) return; const up = sides(b).filter(s => s.hand?.open && s.hand.y < b.chest.y); if (up.length !== 1) return;
      const h = up[0].hand, ears = mid(b.l.ear, b.r.ear), turn = (b.nose.x - ears.x) / b.unit, away = up[0] === b.l ? turn : -turn;
      return Math.abs(h.y - b.nose.y) < b.unit * .7 && dist(h, b.nose) < b.unit * 1.2 && away > .07 }, 350,
    f => { const s = f.body && pointing(f); return s && s.hand.y < s.hip.y && !nearHead(s.hand, f.body) }, 2600,
    shared => { shared.drake = true }) },
  { id: "shh", link: "https://amp.knowyourmeme.com/memes/bye-bye-mewing-shh", name: "Bye bye, shh", how: "Finger on your lips, then slide it sideways to lie along your jaw.", cap: "BYE BYE", say: "shh. bye bye", c: ["#9ad0f5", "#5b8def"], fx: "rays", rule: () => then(
    f => f.body && sides(f.body).some(s => s.hand?.point && Math.abs(s.hand.lean) < 45 && fingerToMouth(s.hand, f.body) < .17), 200,
    f => f.body && sides(f.body).some(s => { const h = s.hand, b = f.body; return h?.point && Math.abs(h.lean) > 55 && Math.abs(h.lean) < 125 && h.tip.y > b.nose.y - b.unit * .05 && h.tip.y < b.chest.y && dist(h.tip, b.mouth) < b.unit * .5 && Math.abs(h.x - b.mouth.x) > b.unit * .3 }), 1300) },
  { id: "siu", link: "https://knowyourmeme.com/memes/cristiano-ronaldo-celebration-siuuuu", name: "Ronaldo Siuuu", how: "Throw both arms up high, then slam them down and out, straight.", cap: "SIUUUUU", say: "see you!", c: ["#e63946", "#1fa35c"], fx: "rays", shake: 1, rule: () => then(
    f => f.body && armsSeen(f.body) && sides(f.body).every(s => s.wrist.y < f.body.nose.y), 80,
    f => { const b = f.body; return b && armsSeen(b) && sides(b).every(s => s.bend > 140 && s.wrist.y > b.chest.y + b.unit * .6 && out(b, s, s.wrist) > .25) }, 1300) },
  { id: "67", link: "https://knowyourmeme.com/memes/67-meme-six-seven", name: "6-7", how: "Move one hand up while the other goes down, again and again.", say: "six, seven!", c: ["#ffd21f", "#f2661b"], fx: "67", shake: 1, rule: () => {
    const d = new SixSevenDetector();
    return { step(f, t) { const r = d.feed(f.hands, t); return { on: r.active, p: r.active ? 1 : r.count / 4, fire: r.started, swung: r.swung, up: r.up, left: r.left, right: r.right } } } } },
  { id: "clap", link: "https://knowyourmeme.com/memes/black-cat-clapping", name: "Black cat clapping", how: "Clap slowly with a straight face, three times or more.", cap: "CLAP CLAP", c: ["#b9a5e8", "#6d5bb0"], fx: "rays", wear: "ears", rule: () => rhythm({ swing: .3, need: 4, maxGap: 1500, hold: 1700 }, f => {
    const b = f.body; if (!b || !armsSeen(b)) return; const { l, r } = b, gap = (r.wrist.x - l.wrist.x) / b.unit;
    if (Math.abs(l.wrist.y - r.wrist.y) > b.unit * .35 || l.wrist.y < b.nose.y || !(l.wrist.y < l.hip.y) || gap < -.2) return;
    return { v: gap, parts: [-l.wrist.x / b.unit, r.wrist.x / b.unit], low: gap < .5, high: gap > .55 } }) },
  { id: "gangnam", link: "https://knowyourmeme.com/memes/gangnam-style", name: "Gangnam Style", how: "Cross your wrists in front of you, as if holding reins, and bounce.", cap: "GANGNAM STYLE", c: ["#ff8fc7", "#38b6ff"], fx: "rays", wear: "shades", shake: 1, rule: () => rhythm({ swing: .2, need: 5, maxGap: 800, share: .3 }, f => {
    const b = f.body; if (!b || !armsSeen(b)) return; const { l, r } = b, y = (l.wrist.y + r.wrist.y) / 2;
    if (dist(l.wrist, r.wrist) > b.unit * .45 || l.wrist.x < r.wrist.x - b.unit * .05 || y < b.chest.y || y > l.hip.y) return;
    return { v: y / b.unit, parts: [l.wrist.y / b.unit, r.wrist.y / b.unit] } }) },
  { id: "floss", link: "https://knowyourmeme.com/memes/the-floss", name: "Floss", how: "Swing both straight arms side to side together. Stand back.", cap: "FLOSS", c: ["#7be0c3", "#ff7f6b"], fx: "rays", shake: 1, rule: () => rhythm({ swing: .5, need: 4, maxGap: 900, share: .4 }, f => {
    const b = f.body; if (!b || !armsSeen(b)) return; const { l, r } = b;
    if (Math.min(l.wrist.y, r.wrist.y) < b.chest.y + b.unit * .65 || Math.min(l.bend, r.bend) < 125) return;
    const x = s => (s.wrist.x - b.chest.x) / b.unit; return { v: (x(l) + x(r)) / 2, parts: [x(l), x(r)] } }) },
  { id: "dab", link: "https://knowyourmeme.com/memes/the-dab", name: "Dab", how: "Drop your face into one elbow and throw the other arm out the same way.", cap: "DAB", say: "dab!", c: ["#38b6ff", "#ffd21f"], fx: "rays", shake: 1, rule: () => hold(180, f => {
    const b = f.body; return b && armsSeen(b) && [[b.l, b.r, -1], [b.r, b.l, 1]].some(([far, near, way]) =>
      far.bend > 140 && far.wrist.y < far.shoulder.y - b.unit * .15 && out(b, far, far.wrist) > .5 &&
      near.bend < 140 && (near.wrist.x - near.elbow.x) * way > b.unit * .15 && toSegment(b.nose, near.elbow, near.wrist) < b.unit * .33) }) },
  { id: "tpose", link: "https://amp.knowyourmeme.com/memes/t-pose", name: "T-pose", how: "Both arms straight out to the sides, no expression. Stand back so both fit.", cap: "T-POSE", c: ["#c9ced6", "#8d96a3"], fx: "rays", rule: () => hold(600, f => {
    const b = f.body; return b && armsSeen(b) && sides(b).every(s => s.bend > 150 && Math.abs(s.wrist.y - s.shoulder.y) < b.unit * .33 && out(b, s, s.wrist) > .95) }) },
  { id: "griddy", link: "https://knowyourmeme.com/memes/griddy", name: "Griddy", how: "Make rings with your fingers and hold them over your eyes like goggles.", cap: "GRIDDY", c: ["#ff9f1c", "#2ec4b6"], fx: "rays", shake: 1, rule: () => hold(450, f => {
    const b = f.body; return b && b.l.hand && b.r.hand && (b.l.hand.ring || b.r.hand.ring) && sides(b).every(s => dist(s.hand.tip, s.eye) < b.unit * .33 && s.hand.y > s.eye.y - b.unit * .3) }) },
  { id: "rollsafe", link: "https://knowyourmeme.com/memes/roll-safe", name: "Roll Safe", how: "Tap your temple with one finger and grin.", cap: "THINK ABOUT IT", c: ["#f4a259", "#5b8e7d"], fx: "rays", rule: () => hold(500, f => {
    const s = f.body && pointing(f); return s && nearTemple(s.hand, f.body) < .22 && s.hand.tip.y < f.body.nose.y + f.body.unit * .05 && fingerToMouth(s.hand, f.body) > .2 }) },
  { id: "monkey", link: "https://knowyourmeme.com/memes/thinking-monkey", name: "Thinking monkey", how: "Finger at your mouth, and look up or to the side.", cap: "HMMMM", c: ["#c08552", "#f3e9dc"], fx: "rays", rule: () => hold(600, f => fingerAtMouth(f) && f.look && (f.look.up > .3 || f.look.side > .5), 300) },
  { id: "nerd", link: "https://amp.knowyourmeme.com/memes/%F0%9F%A4%93%E2%98%9D-nerd-emoji-raising-finger-emoji-de-hecho", name: "Erm, actually", how: "Hold one finger straight up beside your face.", cap: "ERM, ACTUALLY", say: "erm, actually", c: ["#ffe066", "#70c1b3"], fx: "rays", wear: "glasses", rule: () => hold(650, (f, t, shared) => {
    const s = f.body && !shared.drakeArmed && pointing(f); return s && Math.abs(s.hand.lean) < 32 && s.hand.tip.y < f.body.chest.y && !nearHead(s.hand, f.body) }) },
  { id: "leo", link: "https://knowyourmeme.com/memes/pointing-rick-dalton", name: "Leo pointing at the TV", how: "Point one finger out to the side, like you just recognised something.", cap: "THAT'S IT!", c: ["#d9a441", "#8c4a2f"], fx: "rays", rule: () => hold(650, (f, t, shared) => {
    const s = f.body && !shared.drakeArmed && pointing(f); if (!s) return; const away = s === f.body.l ? -s.hand.lean : s.hand.lean;
    return away > 42 && away < 115 && s.hand.tip.y < s.hip.y && out(f.body, s, s.hand.tip) > .2 && !nearHead(s.hand, f.body) }) },
  { id: "cinema", link: "https://knowyourmeme.com/memes/absolute-cinema", name: "Absolute cinema", how: "Both open hands up beside your head, very serious, hold still.", cap: "ABSOLUTE CINEMA", say: "absolute cinema", c: ["#fff", "#000"], fx: "cinema", rule: () => hold(700, f => {
    const b = f.body; return b && still(f) && sides(b).every(s => { const h = s.hand; return h?.open && h.middle.y < h.wrist.y && h.y < b.chest.y - b.unit * .1 && h.y > b.nose.y - b.unit * .9 && Math.abs(h.x - b.nose.x) > b.unit * .35 }) }) },
  { id: "khaby", link: "https://knowyourmeme.com/memes/people/khaby-lame", name: "Khaby Lame", how: "Blank face, then push both open palms outwards, low in front of you.", cap: "IT'S THAT SIMPLE", c: ["#8ecae6", "#ffb703"], fx: "rays", rule: () => {
    const past = [];
    return hold(450, (f, t) => {
      const b = f.body, a = b?.l.hand, c = b?.r.hand; if (!a || !c) return;
      const gap = (c.x - a.x) / b.unit; past.push({ t, gap }); while (past[0].t < t - 1500) past.shift();
      return still(f) && a.open && c.open && gap > .95 && gap - Math.min(...past.map(p => p.gap)) > .3 && Math.abs(a.y - c.y) < b.unit * .35 &&
        [a, c].every(h => h.y > b.chest.y + b.unit * .2 && h.y < b.l.hip.y && h.middle.y < h.wrist.y + h.size * .6) }) } },
  { id: "hips", link: "https://knowyourmeme.com/memes/disappointed-muhammad-sarim-akhtar", name: "Disappointed fan", how: "Hands on your hips, unhappy stare. Stand back so your waist is in view.", cap: "DISAPPOINTED", c: ["#7d8597", "#33415c"], fx: "gray", rule: () => hold(900, f => {
    const b = f.body; return b && hipsSeen(b) && sides(b).every(s => dist(s.wrist, s.hip) < b.unit * .38 && s.bend < 114 && out(b, s, s.elbow) > .25 && out(b, s, s.wrist) > -.18) }) },
  { id: "chill", link: "https://knowyourmeme.com/memes/just-a-chill-guy-my-new-character", name: "Chill guy", how: "Hands in your pockets and do nothing for three seconds.", cap: "JUST A CHILL GUY", c: ["#cdb38b", "#a3b18a"], fx: "rays", rest: 20000, rule: () => hold(3000, f => {
    const b = f.body; return b && still(f) && hipsSeen(b) && !b.l.hand && !b.r.hand && sides(b).every(s => s.wrist.y < s.hip.y + b.unit * .04 && s.wrist.y > s.hip.y - b.unit * .4 && Math.abs(s.wrist.x - s.hip.x) < b.unit * .26 && s.bend >= 114 && s.bend < 160) }) },
];

/* ---- picks the meme ---- */
class MemeEngine {
  constructor(isOn = () => true) { this.isOn = isOn; this.reset() }
  reset() { this.rules = MEMES.map(m => ({ m, r: m.rule(), quiet: -1e9 })); this.now = null; this.shared = {}; this.past = []; this.speed = 0 }
  // frame from readFrame(), t in ms -> {meme, started, ended, near: {meme, p}, info}
  feed(f, t) {
    this.#measureSpeed(f, t);
    const res = { started: false, ended: false, near: null, info: null, shared: this.shared }; let fired = null;
    this.shared.drake = false;
    for (const x of this.rules) {
      if (!this.isOn(x.m.id)) { if (x.m.id === "drake") this.shared.drakeArmed = false; continue }
      const s = x.s = x.r.step(f, t, this.shared);
      if (x.m.id === "drake") this.shared.drakeArmed = s.armed;
      if (s.fire && !fired && t > x.quiet) fired = x;
      if (s.p > .3 && t > x.quiet && (!res.near || s.p > res.near.p)) res.near = { meme: x.m, p: s.p };
    }
    if (this.now) {
      if (this.now.x.s?.on) this.now.last = t;
      const age = t - this.now.at;
      if (age > 2200 && t - this.now.last > 400 || !this.isOn(this.now.x.m.id)) { this.now.x.quiet = t + (this.now.x.m.rest || 600); this.now = null; res.ended = true }
    }
    if (!this.now && fired) { this.now = { x: fired, at: t, last: t }; res.started = true }
    res.meme = this.now?.x.m || null; res.info = this.now?.x.s || null; res.six = this.rules.find(x => x.m.id === "67").s;
    return res;
  }
  // how fast the hands move, in body units a second, over the last 0.2s so jitter counts for little
  #measureSpeed(f, t) {
    const b = f.body;
    if (b) {
      const p = sides(b).map(s => ({ x: (s.wrist.x - b.chest.x) / b.unit, y: (s.wrist.y - b.chest.y) / b.unit }));
      this.past.push({ t, p }); while (t - this.past[0].t > 260) this.past.shift();
      const old = this.past[0]; if (t > old.t) this.speed = Math.max(...p.map((q, i) => dist(q, old.p[i]))) / Math.max(.1, (t - old.t) / 1000);
    }
    f.speed = this.speed;
  }
}
if (typeof module !== "undefined") module.exports = { MEMES, MemeEngine, fingerAtMouth };
