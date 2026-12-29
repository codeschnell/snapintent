// Build-time only. All browser requests for search assets stay on the app origin.
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";

async function ensure(dir, base, file, digest, parts = [file]) {
  await mkdir(dir, { recursive: true });
  const hash = createHash("sha256");
  try {
    for (const name of parts) hash.update(await readFile(dir + name));
    if (hash.digest("hex") === digest) return;
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  console.log("Preparing local visual search asset", file);
  const response = await fetch(base + file);
  if (!response.ok)
    throw new Error("Cannot download " + file + " (" + response.status + ")");
  const data = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(data).digest("hex") !== digest)
    throw new Error("Unexpected asset digest for " + file);
  // Each static asset must fit the hosting plan's file limit.
  const chunk = 22_000_000;
  for (const [i, name] of parts.entries())
    await writeFile(dir + name, data.subarray(i * chunk, (i + 1) * chunk));
}
const clip = ensure.bind(
  null,
  "public/models/tinyclip/",
  "https://huggingface.co/onnx-community/TinyCLIP-ViT-40M-32-Text-19M-LAION400M-ONNX/resolve/737108a175dc6c043d9e64cf738baa91a272f7cb/",
);
await clip(
  "onnx/model_quantized.onnx",
  "5e9390262b0eb80caec3eb878acc8b77e116570a2d3b8ea4a59d13029d6f3329",
  ["clip-0.bin", "clip-1.bin", "clip-2.bin", "clip-3.bin"],
);
await clip(
  "tokenizer.json",
  "6d9109cc838977f3ca94a379eec36aecc7c807e1785cd729660ca2fc0171fb35",
);
await clip(
  "tokenizer_config.json",
  "f97b07bf147d9e4dbdb5f98941d35fc0b9412263a183483f73893adf756ede3e",
);

const florence = ensure.bind(
  null,
  "public/models/florence/",
  "https://huggingface.co/onnx-community/Florence-2-base-ft/resolve/e88a44eaf3791a35eae0c5a47b3dbcd36e67eb6f/",
);
await florence(
  "tokenizer.json",
  "d69dcdb2323e124ac4f800cb9863ddccea0d7bb11e16125e8df3bd60f2f8aeac",
);
await florence(
  "tokenizer_config.json",
  "d8e64607233cb53b619fb46664f6cad08176c26e0e8735b2d30d888364f19600",
);
for (const [name, count, digest] of [
  [
    "vision_encoder",
    5,
    "3b79d54f23f666f731549db23cb070c35a979ce19cbd9720e90e67a78dc9768c",
  ],
  [
    "embed_tokens",
    2,
    "6b2258db1c8ee9b160576ccde3cd3814d83a2edaed0dd1c6ca9ff3c38fa62214",
  ],
  [
    "encoder_model",
    2,
    "f4ad7a68f1fb875d3bcf735ea14a7021b7ba7e83baf7cf10289881b4ed6d9b85",
  ],
  [
    "decoder_model_merged",
    5,
    "f22f52f980c33df0efa15932c2f3db6d9d3595ce6387eca938b8cfe23dc4c641",
  ],
]) {
  await florence(
    "onnx/" + name + "_quantized.onnx",
    digest,
    Array.from({ length: count }, (_, i) => name + "-" + i + ".bin"),
  );
}
