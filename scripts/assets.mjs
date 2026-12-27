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
