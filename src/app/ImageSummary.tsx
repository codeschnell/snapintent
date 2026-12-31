import { useEffect, useState } from "react";
import { library, fullStorage, quotaExceeded } from "../lib/library";
import type { Shot } from "../lib/rules";
import { textSummary } from "../lib/summary";
import { workerQueue } from "../lib/workerQueue";

const describe = workerQueue<Blob, { text: string }>(
  () => new Worker("/caption-worker.mjs", { type: "module" }),
  "Caption unavailable",
  180000,
  60000,
);
const active = new Map<string, Promise<void>>();
function generate(id: string, image: Blob) {
  const running = active.get(id);
  if (running) return running;
  const job = describe(image)
    .then(async ({ text }) => {
      const captionV1 = /^unanswerable[.!]?$/i.test(text) ? "" : text;
      await library.update(id, { captionV1 });
    })
    .finally(() => active.delete(id));
  active.set(id, job);
  return job;
}

export function ImageSummary({
  row,
  change,
}: {
  row: Shot;
  change: (value: string) => void;
}) {
  const [editing, edit] = useState(false);
  const [failed, fail] = useState("");
  const [visual, preferVisual] = useState(false);
  const text = textSummary(row);
  const wantsImage = visual || !text;
  const pending =
    wantsImage &&
    !row.summaryOverride?.trim() &&
    row.captionV1 === undefined &&
    !failed;
  const { id, image } = row;
  useEffect(() => {
    if (!pending || editing) return;
    let closed = false;
    // Avoid loading the model for quick tag edits and gallery navigation.
    const timer = setTimeout(
      () =>
        generate(id, image).catch((error) => {
          if (!closed)
            fail(
              quotaExceeded(error)
                ? fullStorage
                : "Couldn’t load the local caption model.",
            );
        }),
      visual ? 0 : 1400,
    );
    return () => {
      closed = true;
      clearTimeout(timer);
    };
  }, [id, image, pending, editing, visual]);
  const auto = wantsImage ? row.captionV1 || text : text;
  const value = row.summaryOverride?.trim() || auto;
  return (
    <section className="insight">
      <div className="summary">
        <b>Summary</b>
        <button onClick={() => edit(!editing)}>
          {editing ? "Done" : "Edit summary"}
        </button>
      </div>
      {editing ? (
        <>
          <textarea
            aria-label="Custom summary"
            maxLength={350}
            rows={3}
            value={row.summaryOverride ?? auto ?? ""}
            placeholder={auto || "Describe this screenshot"}
            onChange={(e) => change(e.target.value)}
          />
          <button
            onClick={() => {
              change("");
              edit(false);
            }}
          >
            Use automatic summary
          </button>
        </>
      ) : (
        <>
          <div aria-live="polite">
            {value ||
              (pending
                ? "Describing the image on this device…"
                : failed || "No clear subject or readable text found.")}
          </div>
          {pending && value && (
            <small>Describing the image on this device…</small>
          )}
          {wantsImage && row.captionV1 && !row.summaryOverride?.trim() && (
            <small>Automatic caption · Check the details</small>
          )}
          {failed && wantsImage && (
            <button onClick={() => fail("")}>Retry caption</button>
          )}
          {text && !row.summaryOverride?.trim() && (
            <button onClick={() => preferVisual(!visual)}>
              {visual ? "Show text summary" : "Describe image"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
