// One request at a time per model so workers can reuse their WASM memory.
export function workerQueue<Input, Output>(
  create: () => Worker,
  message: string,
  timeoutMs: number,
  idleMs: number,
) {
  let worker: Worker | undefined;
  let idle: ReturnType<typeof setTimeout>;
  let tail = Promise.resolve();
  function release() {
    worker?.terminate();
    worker = undefined;
  }
  function run(input: Input): Promise<Output> {
    return new Promise((resolve, reject) => {
      clearTimeout(idle);
      const active = (worker ??= create());
      function fail() {
        clearTimeout(timeout);
        release();
        reject(new Error(message));
      }
      const timeout = setTimeout(fail, timeoutMs);
      active.onerror = fail;
      active.onmessageerror = fail;
      active.onmessage = ({ data }) => {
        if (data.error) return fail();
        clearTimeout(timeout);
        active.onmessage = null;
        active.onerror = null;
        active.onmessageerror = null;
        idle = setTimeout(release, idleMs);
        resolve(data);
      };
      active.postMessage(input);
    });
  }
  return (input: Input) => {
    const next = tail.then(() => run(input));
    tail = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  };
}
