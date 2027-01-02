import { env, InferenceSession, Tensor } from "/vision/ort.wasm.min.mjs";
import { Tokenizer } from "/vision/tokenizers.min.mjs";
import { pixels } from "./image-pixels.mjs";

env.wasm.numThreads = 1;
env.wasm.wasmPaths = new URL("/vision/", self.location.href).href;
let loaded;
async function asset(name) {
  const response = await fetch("/models/florence/" + name);
  if (!response.ok) throw Error("Local caption file unavailable");
  return response;
}
async function session(name, size) {
  const buffer = new Uint8Array(size);
  for (let i = 0, offset = 0; offset < size; i++) {
    const part = await asset(name + "-" + i + ".bin");
    const chunk = new Uint8Array(await part.arrayBuffer());
    if (!chunk.length) throw Error("Missing model data");
    buffer.set(chunk, offset);
    offset += chunk.length;
  }
  return InferenceSession.create(buffer, { executionProviders: ["wasm"] });
}
async function load() {
  return {
    tokenizer: new Tokenizer(
      await (await asset("tokenizer.json")).json(),
      await (await asset("tokenizer_config.json")).json(),
    ),
    vision: await session("vision_encoder", 93746540),
    embed: await session("embed_tokens", 39390433),
    encoder: await session("encoder_model", 43651493),
    decoder: await session("decoder_model_merged", 98177697),
  };
}

// Florence-2's caption prompt is fixed. Only pixels enter the vision encoder.
// The decoder reuses past attention keys and values for each successive token.
function idsTensor(ids) {
  return new Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]);
}
async function caption({ vision, embed, encoder, decoder, tokenizer }, pixels) {
  const tokens = async (ids) =>
    (await embed.run({ input_ids: idsTensor(ids) })).inputs_embeds;
  const { image_features: image } = await vision.run({ pixel_values: pixels });
  const text = await tokens(
    tokenizer.encode("What does the image describe?").ids,
  );
  const sequence = image.dims[1] + text.dims[1];
  const joint = new Float32Array(sequence * 768);
  joint.set(image.data);
  joint.set(text.data, image.data.length);
  const attention_mask = idsTensor(new Array(sequence).fill(1));
  const { last_hidden_state } = await encoder.run({
    inputs_embeds: new Tensor("float32", joint, [1, sequence, 768]),
    attention_mask,
  });
  const cache = {};
  for (const name of decoder.inputNames)
    if (name.startsWith("past_key_values."))
      cache[name] = new Tensor("float32", new Float32Array(), [1, 12, 0, 64]);
  // Start token and forced beginning-of-sequence token from generation_config.json.
  const ids = [2, 0];
  for (let step = 0; step < 32; step++) {
    const result = await decoder.run({
      encoder_attention_mask: attention_mask,
      encoder_hidden_states: last_hidden_state,
      inputs_embeds: await tokens(step ? [ids.at(-1)] : ids),
      use_cache_branch: new Tensor("bool", Uint8Array.of(step ? 1 : 0), [1]),
      ...cache,
    });
    const scores = result.logits.data.subarray(-result.logits.dims[2]);
    // Avoid repeating three-token phrases.
    for (let i = 2; i < ids.length; i++)
      if (ids[i - 2] === ids.at(-2) && ids[i - 1] === ids.at(-1))
        scores[ids[i]] = -Infinity;
    // Counts are unreliable at this resolution. Prefer non-numeric descriptions.
    if (!step)
      for (const word of [
        "Two",
        "Three",
        "Four",
        "Five",
        "Six",
        "Seven",
        "Eight",
        "Nine",
        "Ten",
      ]) {
        const possible = tokenizer.encode(word).ids;
        if (possible.length === 3) scores[possible[1]] = -Infinity;
      }
    let next = 0;
    for (let i = 1; i < scores.length; i++)
      if (scores[i] > scores[next]) next = i;
    if (next === 2) break;
    ids.push(next);
    for (const name of Object.keys(cache)) {
      if (step && name.includes(".encoder.")) continue;
      cache[name] = result[name.replace("past_key_values.", "present.")];
    }
  }
  return tokenizer.decode(ids.slice(2), { skip_special_tokens: true }).trim();
}

self.onmessage = async ({ data }) => {
  try {
    // Half resolution limits CPU time and peak browser memory on large images.
    const edge = 384;
    const values = await pixels(
      data,
      edge,
      [0.485, 0.456, 0.406],
      [0.229, 0.224, 0.225],
      true,
    );
    if (!values) return self.postMessage({ text: "" });
    const models = await (loaded ??= load());
    const text = await caption(
      models,
      new Tensor("float32", values, [1, 3, edge, edge]),
    );
    self.postMessage({ text });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
