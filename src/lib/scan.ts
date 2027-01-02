export type ScanProgress = { label: string; percent: number };

// Tesseract restarts progress at zero for each stage.
const stages = new Map<string, [string, number, number]>([
  ["loading tesseract core", ["Loading scanner", 0, 10]],
  ["initializing tesseract", ["Starting scanner", 10, 20]],
  ["loading language traineddata", ["Loading English", 20, 35]],
  ["initializing api", ["Preparing text recognition", 35, 45]],
  ["recognizing text", ["Reading text", 45, 100]],
]);

export async function readImage(
  image: Blob,
  progress: (value: ScanProgress) => void,
) {
  const path = location.origin + "/ocr";
  let worker: import("tesseract.js").Worker | undefined;
  let stopped = false;
  let percent = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  progress({ label: "Starting scanner", percent });
  try {
    // Some initialization errors (including missing language data) are only
    // delivered to errorHandler and leave createWorker pending.
    let onError!: () => void;
    const failure = new Promise<never>((_, reject) => {
      onError = () => reject(Error("Local text recognition failed"));
      timer = setTimeout(() => reject(Error("Scan timed out")), 60000);
    });
    const read = async () => {
      const { createWorker } = await import("tesseract.js");
      if (stopped) return "";
      worker = await createWorker("eng", 1, {
        workerPath: path + "/worker.min.js",
        corePath: path,
        langPath: path,
        workerBlobURL: false,
        logger: (m) => {
          const stage = stages.get(m.status);
          if (stopped || !stage || !Number.isFinite(m.progress)) return;
          const [label, start, end] = stage;
          percent = Math.max(
            percent,
            Math.min(end, Math.round(start + m.progress * (end - start))),
          );
          progress({ label, percent });
        },
        errorHandler: onError,
      });
      if (stopped) {
        await worker.terminate();
        return "";
      }
      const {
        data: { text },
      } = await worker.recognize(image);
      return text.trim() ? text : "";
    };
    return await Promise.race([read(), failure]);
  } finally {
    stopped = true;
    clearTimeout(timer);
    await worker?.terminate();
  }
}
