export async function readImage(
  image: Blob,
  progress: (label: string) => void,
) {
  const { createWorker } = await import("tesseract.js");
  const path = location.origin + "/ocr";
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(Error("Scan timed out")), 60000);
    });
    const read = async () => {
      worker = await createWorker("eng", 1, {
        workerPath: path + "/worker.min.js",
        corePath: path,
        langPath: path,
        workerBlobURL: false,
        logger: (m) => {
          if (!stopped)
            progress(m.status + " " + Math.round(m.progress * 100) + "%");
        },
        errorHandler: () => {},
      });
      if (stopped) {
        await worker.terminate();
        return "";
      }
      const {
        data: { text },
      } = await worker.recognize(image);
      if (!text.trim()) throw Error("No readable text");
      return text;
    };
    return await Promise.race([read(), timeout]);
  } finally {
    stopped = true;
    clearTimeout(timer);
    await worker?.terminate();
  }
}
