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
  X,
  Trash2,
  Sparkles,
  ArrowUpRight,
  MessageCircle,
  Send,
} from "lucide-react";
import { readImage } from "../lib/scan";
import { summarize } from "../lib/insights";
import { answer } from "../lib/rules";
import { library, check, demo, shot, markViewed } from "../lib/library";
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
function Chat({
  rows,
  close,
  select,
  scanning,
}: {
  rows: Shot[];
  close: () => void;
  select: (row: Shot) => void;
  scanning: string[];
}) {
  const [history, ask] = useState<string[]>([]);
  const [draft, type] = useState("");
  const last = history.at(-1);
  const matches = last ? answer(rows, last) : [];
  const unread = rows.filter((s) => !s.text.trim()).length;
  function submit(value: string) {
    if (!value.trim()) return;
    ask((old) => [...old.slice(-4), value.trim()]);
    type("");
  }
  return (
    <Dialog close={close}>
      <h2>Ask SnapIntent</h2>
      <p>
        Search your whole gallery by text, topic or code patterns. Everything
        stays on this device.
      </p>
      <div className="chat">
        <div className="prompts">
          {["Show code snippets", "Find internships", "Show receipts"].map(
            (s) => (
              <button key={s} onClick={() => submit(s)}>
                {s}
              </button>
            ),
          )}
        </div>
        {history.length > 1 && (
          <details>
            <summary>Recent questions</summary>
            {history.slice(0, -1).map((q, i) => (
              <button key={i} onClick={() => submit(q)}>
                {q}
              </button>
            ))}
          </details>
        )}
        {last && (
          <>
            <p className="question">{last}</p>
            <p role="status">
              {matches.length
                ? "Found " +
                  matches.length +
                  " matching screenshot" +
                  (matches.length === 1 ? "" : "s") +
                  "."
                : "No matches yet. Try a company, a keyword or “code snippets”."}
            </p>
            <div className="matches">
              {matches.map((s) => (
                <button
                  key={s.id}
                  disabled={scanning.includes(s.id)}
                  onClick={() => select(s)}
                >
                  <Preview row={s} />
                  <span>
                    <b>{s.name}</b>
                    {summarize(s.text) || s.ocr}
                  </span>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          </>
        )}
        {unread > 0 && (
          <p>
            {unread} without text. Scans or manual edits can add more results.
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
        >
          <input
            aria-label="Ask about your screenshots"
            placeholder="What are you looking for?"
            value={draft}
            maxLength={300}
            onChange={(e) => type(e.target.value)}
          />
          <button
            className="primary"
            aria-label="Send question"
            disabled={!draft.trim()}
          >
            <Send />
          </button>
        </form>
      </div>
    </Dialog>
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
    try {
      const text = await readImage(row.image, progress);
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
      <p className="insight">
        <b>Summary</b>{" "}
        {summarize(row.text) || "Scan or type text below to see a summary."}
      </p>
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
    [chat, toggle] = useState(false),
    [scanning, queue] = useState<string[]>([]),
    [scanLabel, label] = useState(""),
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
  function select(s: Shot) {
    markViewed(s.id)
      .then((viewed) => {
        if (viewed) open({ ...s, viewed });
      })
      .catch(() => fail("Cannot open screenshot. Check storage."));
  }
  async function importBatch() {
    await library.db.transaction("rw", library, () => library.bulkAdd(batch));
    cancel();
    go(0);
    queue(batch.map((s) => s.id));
    try {
      for (const row of batch) {
        label("Starting scan…");
        let text = "";
        try {
          text = await readImage(row.image, label);
        } catch {
          /* Keep the original for manual review. */
        }
        await library
          .where("id")
          .equals(row.id)
          .modify((saved) => {
            if (
              saved.text ||
              saved.ocr !== "Ready to scan" ||
              saved.status !== "suggested"
            )
              return;
            saved.ocr = text ? "Scanned" : "Scan failed · Open to retry";
            if (text) {
              const { category, title, due } = predict(text);
              Object.assign(saved, { text, category, title, due });
            }
          });
        queue((ids) => ids.slice(1));
      }
    } finally {
      queue([]);
    }
  }
  return (
    <div
      className="shell"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!busy && !current && !chat) files(Array.from(e.dataTransfer.files));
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
          <div className="flex gap-2 flex-wrap">
            <button className="ask" onClick={() => toggle(true)}>
              <MessageCircle />
              Ask SnapIntent
            </button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => show(true)}
            >
              <Plus />
              Add screenshots
            </button>
          </div>
        </header>
        {!!scanning.length && (
          <p role="status">
            Scanning locally · {scanning.length} remaining · {scanLabel}
          </p>
        )}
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
                  disabled={scanning.includes(s.id)}
                  onClick={() => select(s)}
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
                  <span className="excerpt">
                    {summarize(s.text) ||
                      (scanning.includes(s.id)
                        ? "Reading text…"
                        : "Open to scan or enter text")}
                  </span>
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
      {chat && (
        <Chat
          rows={all}
          close={() => toggle(false)}
          select={select}
          scanning={scanning}
        />
      )}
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
            After saving, keep this tab open while text is scanned and
            summarized locally.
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
            onClick={() => run(importBatch)}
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
