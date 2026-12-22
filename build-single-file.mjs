// Packs src/ into one HTML file that opens with a double click: node build-single-file.mjs
import { readFileSync as read, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const src = new URL("./src/", import.meta.url), f = n => read(new URL(n, src));
const pack = ["hand_landmarker.task", "pose_landmarker_lite.task", "face_landmarker.task", "vision_wasm_internal.wasm", "vision_bundle.mjs", "vision_wasm_internal.js"]
  .map(n => `<script type="text/plain" id="f-${n}">${gzipSync(f(n), { level: 9 }).toString("base64")}</script>`).join("\n");
const html = f("index.html").toString()
  .replace("<script src=", () => `${pack}\n<script>window.PACKED = true</script>\n<script src=`)
  .replace(/<script src="([a-z]+\.js)"><\/script>/g, (_, n) => `<script>\n${f(n)}</script>`);
writeFileSync(new URL("./meme-camera.html", import.meta.url), html);
console.log((html.length / 1e6).toFixed(1) + " MB");
