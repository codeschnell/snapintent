"use client";
import { useState, useEffect, useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ScanLine,
  Search,
  Images,
  ListChecks,
  Gem,
  Plus,
  HardDrive,
  Download,
  Upload,
  X,
  Trash2,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { library, check, demo, backup, restore, shot } from "../lib/library";
import { categories, search, reason, predict, type Shot } from "../lib/rules";

function Preview({ row }: { row: Shot }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(row.image);
    ref.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [row.image]);
  return <img ref={ref} alt={row.name} />;
}
function Dialog({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <button aria-label="Close" className="float-right" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
function Review({ initial, close }: { initial: Shot; close: () => void }) {
  const [row, set] = useState(initial),
    [error, fail] = useState(""),
    [busy, progress] = useState("");
  const hints = predict(row.text);
  function update(changes: Partial<Shot>) {
    set((old) => ({ ...old, ...changes }));
  }
  async function scan() {
    progress("Starting…");
    let worker;
    try {
      const { createWorker } = await import("tesseract.js");
      const path = location.origin + "/ocr";
      worker = await createWorker("eng", 1, {
        workerPath: path + "/worker.min.js",
        corePath: path,
        langPath: path,
        workerBlobURL: false,
        logger: (m) =>
          progress(m.status + " " + Math.round(m.progress * 100) + "%"),
        errorHandler: () => fail("Scan failed. Retry or type below."),
      });
      const {
        data: { text },
      } = await worker.recognize(row.image);
      if (!text.trim()) throw Error();
      if (!row.text || confirm("Replace your current text with the scan?"))
        update({
          text,
          ocr: "Scanned",
          ...(!row.text &&
          row.ocr === "Ready to scan" &&
          row.status === "suggested" &&
          !row.title &&
          row.category === "Uncertain" &&
          !row.due
            ? predict(text)
            : {}),
        });
      fail("");
    } catch {
      fail("Scan failed. Retry or type below.");
    } finally {
      progress("");
      await worker?.terminate();
    }
  }
  async function save(status: Shot["status"]) {
    if (status === "pending" && !row.title.trim())
      return fail("Enter a task title first.");
    try {
      await library.put({
        ...row,
        status,
        created:
          status === "pending" ? (row.created ?? Date.now()) : row.created,
      });
      close();
    } catch {
      fail("Could not save. Check available browser storage.");
    }
  }
  return (
    <Dialog close={close}>
      <h2>Review screenshot</h2>
      <Preview row={row} />
      <fieldset disabled={!!busy}>
        <button onClick={scan}>
          <ScanLine />
          {busy || "Scan text locally"}
        </button>
        <label>
          Screenshot text
          <textarea
            rows={4}
            value={row.text}
            onChange={(e) => update({ text: e.target.value, ocr: "Edited" })}
          />
        </label>
        <p>
          Matched cues · {hints.hits.join(", ") || "None"}{" "}
          {hints.event && " · Event only " + hints.event}
        </p>
        <button
          onClick={() =>
            update({
              category: hints.category,
              title: hints.title,
              due: hints.due,
            })
          }
        >
          <Sparkles />
          Use suggestions from text
        </button>
        <label>
          Category
          <select
            value={row.category}
            onChange={(e) => update({ category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Task title
          <input
            value={row.title}
            onChange={(e) => update({ title: e.target.value })}
          />
        </label>
        <label>
          Deadline (optional)
          <input
            type="date"
            value={row.due}
            onChange={(e) => update({ due: e.target.value })}
          />
        </label>
        <p>Check any dates against the image before confirming.</p>
        <div className="flex gap-2 flex-wrap">
          <button className="primary" onClick={() => save("pending")}>
            {row.status === "pending"
              ? "Update task"
              : row.status === "suggested"
                ? "Confirm task"
                : "Reopen task"}
          </button>
          {row.status === "pending" ? (
            <button onClick={() => save("completed")}>Complete</button>
          ) : (
            <button onClick={() => save(row.status)}>Save edits</button>
          )}
          <button onClick={() => save("dismissed")}>Dismiss</button>
          <button
            aria-label="Delete"
            onClick={async () => {
              if (confirm("Delete this screenshot and its task?"))
                try {
                  await library.delete(row.id);
                  close();
                } catch {
                  fail("Deletion failed. Try again.");
                }
            }}
          >
            <Trash2 />
          </button>
        </div>
      </fieldset>
      <p role="alert">{error}</p>
    </Dialog>
  );
}
const views = ["Gallery", "Tasks", "Forgotten Gems"];
export default function Home() {
  const rows = useLiveQuery(
    () => library.orderBy("uploaded").reverse().toArray(),
    [],
  );
  const [view, change] = useState(0),
    [q, query] = useState(""),
    [filter, choose] = useState(""),
    [reverse, sort] = useState(false),
    [current, open] = useState<Shot>(),
    [batch, stage] = useState<Shot[]>([]),
    [upload, show] = useState(false),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const [now, clock] = useState(() => Date.now());
  const all = rows ?? [];
  const gems = all.filter((s) => reason(s, now));
  const results = search(
    [all, all.filter((s) => s.status !== "suggested"), gems][view].filter(
      (s) => !filter || s.category === filter,
    ),
    q,
  );
  if (reverse) results.reverse();
  useEffect(() => {
    const timer = setInterval(() => clock(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  function go(i: number) {
    change(i);
    choose("");
    query("");
    fail("");
  }
  async function run(work: () => Promise<unknown>) {
    wait(true);
    fail("");
    try {
      await work();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Check browser storage and retry.");
    } finally {
      wait(false);
    }
  }
  function files(list: File[]) {
    if (!list.length) return;
    show(true);
    run(async () => {
      const valid: Shot[] = [],
        errors: string[] = [];
      for (const file of list)
        try {
          await check(file);
          valid.push(shot(file, file.name));
        } catch {
          errors.push(file.name);
        }
      stage((prev) => prev.concat(valid));
      if (errors.length)
        fail(
          "Skipped " +
            errors.join(", ") +
            ". Select valid PNG, JPEG or WebP images up to 10 MB each.",
        );
    });
  }
  function cancel() {
    stage([]);
    show(false);
    fail("");
  }
  return (
    <div
      className="shell"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!busy && !current) files(Array.from(e.dataTransfer.files));
      }}
    >
      <aside>
        <strong>
          <ScanLine />
          SnapIntent
        </strong>
        <nav>
          {[Images, ListChecks, Gem].map((Icon, i) => (
            <button key={i} aria-pressed={view === i} onClick={() => go(i)}>
              <Icon />
              {views[i]}
            </button>
          ))}
        </nav>
        <footer>
          <button disabled={busy} onClick={() => run(() => backup(all))}>
            <Download />
            Backup
          </button>
          <label className="file">
            <Upload />
            Restore
            <input
              type="file"
              accept=".json"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) run(() => restore(f));
                e.target.value = "";
              }}
            />
          </label>
          <p>
            <HardDrive /> This browser only
          </p>
        </footer>
      </aside>
      <main>
        <header>
          <div>
            <h1>{views[view]}</h1>
            <p>
              {view === 0
                ? "Find a screenshot and decide what to do next."
                : view === 1
                  ? "Review saved tasks and their status."
                  : "Upcoming deadlines, older tasks and unopened screenshots."}
            </p>
          </div>
          <button className="primary" onClick={() => show(true)}>
            <Plus />
            Add screenshots
          </button>
        </header>
        {!!gems.length && !view && (
          <button className="banner" onClick={() => go(2)}>
            <Gem />
            {gems.length} to revisit in Forgotten Gems <ArrowUpRight />
          </button>
        )}
        <section className="tools">
          <label>
            <Search />
            <input
              type="search"
              placeholder="Search text, filenames or tasks"
              value={q}
              onChange={(e) => query(e.target.value)}
            />
          </label>
          <select
            aria-label="Category filter"
            value={filter}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Order"
            value={+reverse}
            onChange={(e) => sort(!!+e.target.value)}
          >
            <option value={0}>Newest first</option>
            <option value={1}>Oldest first</option>
          </select>
        </section>
        {!upload && error && <p role="alert">{error}</p>}
        {!rows ? (
          "Loading library…"
        ) : !results.length ? (
          <section className="empty">
            <Images />
            <h2>
              {q || filter
                ? "No matching screenshots"
                : view === 0
                  ? "Start your gallery"
                  : view === 1
                    ? "No saved tasks"
                    : "All caught up"}
            </h2>
            <p>
              {q || filter
                ? "Try another word or category."
                : view === 0
                  ? "Drop screenshots here or explore four fictional examples."
                  : view === 1
                    ? "Open a screenshot in Gallery and confirm a task."
                    : "Items that need attention will appear here."}
            </p>
            {!view && !q && !filter && (
              <button
                className="primary"
                disabled={busy}
                onClick={() => run(demo)}
              >
                <Sparkles />
                Load sample gallery
              </button>
            )}
          </section>
        ) : (
          <>
            <div className="summary">
              <b>
                {results.length} {results.length === 1 ? "item" : "items"}
              </b>
              {!view && (
                <button disabled={busy} onClick={() => run(demo)}>
                  Load samples
                </button>
              )}
            </div>
            <section className="cards">
              {results.map((s) => (
                <button
                  key={s.id}
                  onClick={() =>
                    run(async () => {
                      const viewed = Date.now();
                      await library.update(s.id, { viewed });
                      open({ ...s, viewed });
                    })
                  }
                >
                  <Preview row={s} />
                  <span>
                    <small>{s.category}</small>{" "}
                    {view === 2
                      ? reason(s, now)
                      : s.status === "suggested"
                        ? s.ocr
                        : s.status}
                  </span>
                  <b>{view === 1 ? s.title || s.name : s.name}</b>
                  <span>
                    {s.status === "pending" && s.due
                      ? "Due " + s.due
                      : new Date(s.uploaded).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </section>
          </>
        )}
      </main>
      {current && (
        <Review
          initial={current}
          close={() => {
            open(undefined);
            clock(Date.now());
          }}
        />
      )}
      {upload && (
        <Dialog
          close={() => {
            if (!busy) cancel();
          }}
        >
          <h2>Add screenshots</h2>
          <p>
            Drop images or choose files. PNG, JPEG or WebP up to 10 MB each.
          </p>
          <input
            type="file"
            multiple
            disabled={busy}
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              files(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
          {batch.map((s) => (
            <Preview key={s.id} row={s} />
          ))}
          <p role="alert">{error}</p>
          <button
            className="primary"
            disabled={busy || !batch.length}
            onClick={() =>
              run(async () => {
                await library.db.transaction("rw", library, () =>
                  library.bulkAdd(batch),
                );
                cancel();
                go(0);
              })
            }
          >
            Save to gallery
          </button>{" "}
          <button disabled={busy} onClick={cancel}>
            Cancel
          </button>
        </Dialog>
      )}
    </div>
  );
}
