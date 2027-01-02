// MediaPipe's WASM loader uses importScripts, so this is a classic worker.
let models;
async function initialize() {
  const { FilesetResolver, ImageEmbedder, ObjectDetector } =
    await import("/vision/vision_bundle.mjs");
  const assets = await FilesetResolver.forVisionTasks("/vision");
  const detector = await ObjectDetector.createFromOptions(assets, {
    baseOptions: { modelAssetPath: "/models/efficientdet_lite0.tflite" },
    scoreThreshold: 0.32,
    maxResults: 12,
  });
  const embedder = await ImageEmbedder.createFromOptions(assets, {
    baseOptions: { modelAssetPath: "/models/mobilenet_v3_small.tflite" },
    l2Normalize: true,
  });
  return { detector, embedder };
}
self.onmessage = async ({ data: image }) => {
  let bitmap;
  try {
    const { detector, embedder } = await (models ??= initialize());
    bitmap = await createImageBitmap(image);
    const vector = new Float32Array(
      embedder.embed(bitmap).embeddings[0].floatEmbedding,
    );
    if (!vector.length) throw Error("Empty image embedding");
    const labels = new Set();
    for (const item of detector.detect(bitmap).detections) {
      const category = item.categories[0];
      if (category?.categoryName) labels.add(category.categoryName);
    }
    self.postMessage({ vector, labels: [...labels] }, [vector.buffer]);
  } catch (error) {
    self.postMessage({ error: String(error) });
  } finally {
    bitmap?.close();
  }
};
