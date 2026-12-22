// node test-detector.js : simulated hand movements, 30 frames a second
const D = require("./src/detector.js"), S = 0.12;
let bad = 0;
function run(name, want, yl, yr, { ms = 5000, drop = () => false, noise = .006, xr = 1.2 } = {}) {
  const d = new D(); let first = null, k = 1;
  const rnd = () => ((k = k * 16807 % 2147483647) / 2147483647 - .5) * 2 * noise;
  for (let t = 0; t < ms; t += 33) {
    const h = [{ x: .5, y: yl(t / 1000) + rnd(), size: S }, { x: xr, y: yr(t / 1000) + rnd(), size: S }];
    if (d.feed(drop(t) ? h.slice(0, 1) : h, t).started && first === null) first = t;
  }
  const ok = (first !== null) === want; if (!ok) bad++;
  console.log(ok ? "ok  " : "FAIL", name, first === null ? "no meme" : `meme after ${(first / 1000).toFixed(1)}s`);
}
const sin = (hz, a, ph = 0) => t => .5 + a * Math.sin(2 * Math.PI * hz * t + ph), pi = Math.PI, still = () => .5;
run("6-7 at normal speed", true, sin(1.2, .09), sin(1.2, .09, pi));
run("6-7 fast", true, sin(2.5, .08), sin(2.5, .08, pi));
run("6-7 slow", true, sin(.7, .1), sin(.7, .1, pi));
run("6-7 small", true, sin(1.5, .05), sin(1.5, .05, pi));
run("6-7 slightly out of step", true, sin(1.5, .09), sin(1.5, .09, pi + .6));
run("6-7 with a third of frames lost", true, sin(1.5, .09), sin(1.5, .09, pi), { drop: t => (t / 33) % 3 < 1 });
run("hands still", false, still, still);
run("one hand waving", false, sin(1.5, .15), still);
run("both hands together", false, sin(1.5, .15), sin(1.5, .15));
run("one swap only", false, t => t < 1 ? .4 : .6, t => t < 1 ? .6 : .4);
run("very slow swaps", false, sin(.3, .12), sin(.3, .12, pi));
run("jittery tracking", false, still, still, { noise: .03 });
run("same hand seen twice", false, sin(1.5, .09), sin(1.5, .09, pi), { xr: .53 });
process.exit(bad ? 1 : 0);
