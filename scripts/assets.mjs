import { mkdirSync, copyFileSync, readdirSync } from "node:fs";
const dir = "public/ocr/";
mkdirSync(dir, { recursive: true });
function copy(path) {
  copyFileSync("node_modules/" + path, dir + path.split("/").pop());
}
copy("tesseract.js/dist/worker.min.js");
copy("@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz");
for (const f of readdirSync("node_modules/tesseract.js-core"))
  if (f.endsWith("lstm.wasm.js")) copy("tesseract.js-core/" + f);
const vision = "node_modules/@mediapipe/tasks-vision/";
mkdirSync("public/vision", { recursive: true });
copyFileSync(vision + "vision_bundle.mjs", "public/vision/vision_bundle.mjs");
for (const name of readdirSync(vision + "wasm"))
  if (/\.(js|wasm)$/.test(name))
    copyFileSync(vision + "wasm/" + name, "public/vision/" + name);

for (const name of [
  "ort.wasm.min.mjs",
  "ort-wasm-simd-threaded.mjs",
  "ort-wasm-simd-threaded.wasm",
])
  copyFileSync(
    "node_modules/onnxruntime-web/dist/" + name,
    "public/vision/" + name,
  );
copyFileSync(
  "node_modules/@huggingface/tokenizers/dist/tokenizers.min.mjs",
  "public/vision/tokenizers.min.mjs",
);
await import("./semantic-assets.mjs");
