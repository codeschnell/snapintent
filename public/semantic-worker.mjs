import { env, InferenceSession, Tensor } from "/vision/ort.wasm.min.mjs";
import { Tokenizer } from "/vision/tokenizers.min.mjs";
import { pixels } from "./image-pixels.mjs";

env.wasm.numThreads = 1;
env.wasm.wasmPaths = new URL("/vision/", self.location.href).href;
const edge = 224;
const plane = edge * edge;
const mean = [0.48145466, 0.4578275, 0.40821073];
const deviation = [0.26862954, 0.26130258, 0.27577711];
let loaded;
async function asset(name) {
  const response = await fetch("/models/tinyclip/" + name);
  if (!response.ok) throw Error("Missing local model asset");
  return response;
}
async function init() {
  const tokenizer = new Tokenizer(
    await (await asset("tokenizer.json")).json(),
    await (await asset("tokenizer_config.json")).json(),
  );
  const model = new Uint8Array(85618595);
  let offset = 0;
  for (let i = 0; i < 4; i++) {
    const chunk = new Uint8Array(
      await (await asset("clip-" + i + ".bin")).arrayBuffer(),
    );
    model.set(chunk, offset);
    offset += chunk.length;
  }
  if (offset !== model.length) throw Error("Incomplete model");
  const session = await InferenceSession.create(model, {
    executionProviders: ["wasm"],
  });
  return { session, tokenizer };
}

function intTensor(values) {
  return new Tensor("int64", BigInt64Array.from(values, BigInt), [
    1,
    values.length,
  ]);
}
self.onmessage = async ({ data }) => {
  try {
    const { session, tokenizer } = await (loaded ??= init());
    const text = typeof data === "string";
    // The combined ONNX graph has both inputs. Request only the needed encoder output.
    const ids = tokenizer.encode(text ? data : "").ids;
    if (ids.length > 77) ids.splice(76, ids.length - 77);
    const values = text
      ? new Float32Array(3 * plane)
      : await pixels(data, edge, mean, deviation);
    const output = text ? "text_embeds" : "image_embeds";
    const result = await session.run(
      {
        input_ids: intTensor(ids),
        attention_mask: intTensor(ids.map(() => 1)),
        pixel_values: new Tensor("float32", values, [1, 3, edge, edge]),
      },
      [output],
    );
    const vector = new Float32Array(result[output].data);
    if (vector.length !== 512 || !vector.every(Number.isFinite))
      throw Error("Invalid features");
    self.postMessage(vector, [vector.buffer]);
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
