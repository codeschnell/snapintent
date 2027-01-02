"use client";
import { useState, useEffect, useRef, useLayoutEffect, useMemo } from "react";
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
  Heart,
  Folder,
  FolderPlus,
  Send,
  EyeOff,
  CodeXml,
  ScanSearch as ImageSearch,
} from "lucide-react";
import { Dialog } from "./Dialog";
import { ThemePicker } from "./ThemePicker";
import { Favorite, FolderDialog, Results } from "./Organization";
import {
  folders as folderTable,
  type Folder as FolderRow,
} from "../lib/library";
import { analyze, similar, type Reference } from "../lib/visual";
import { useVisualIndex, type SceneIndex } from "./useVisualIndex";
import { useSceneSearch } from "./useSceneSearch";
import {
  language,
  languages,
  masked,
  amountQuery,
  splitTags,
} from "../lib/retrieval";
import { readImage, type ScanProgress } from "../lib/scan";
import { summaryFor } from "../lib/summary";
import { ImageSummary } from "./ImageSummary";
import {
  library,
  saveReview,
  deleteReviewed,
  check,
  demo,
  shot,
  markViewed,
  imageTypes,
  maxImageMiB,
  quotaExceeded,
  fullStorage,
  saveBatch,
} from "../lib/library";
import {
  answer,
  createSearchIndex,
  isFilename,
  searchFields,
  type SearchIndex,
  type SearchField,
  categories,
  classify,
  hasTask,
  taskChanges,
  search,
  gemFor,
  gemGroups,
  type GemGroup,
  predict,
  valid,
  type Shot,
} from "../lib/rules";

const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const addedLabel = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function needsScan(row: Shot) {
  return row.ocr.startsWith("Scan failed") || row.ocr === "Ready to scan";
}
function HiddenPreview({
  pending = false,
  retry = false,
}: {
  pending?: boolean;
  retry?: boolean;
}) {
  return (
    <>
      <span className="cover">
        <EyeOff aria-hidden="true" />
      </span>
      <span className="hidden-copy">
        <b>Hidden screenshot</b>
        {pending
          ? "Scanning locally…"
          : retry
            ? "Open to retry scan"
            : "Open to view"}
      </span>
    </>
  );
}
function CardFooter({ row, paused }: { row: Shot; paused: boolean }) {
  const status = needsScan(row)
    ? "Scan needed"
    : row.visual
      ? "Ready"
      : paused
        ? "Analysis paused"
        : "Analyzing";
  return (
    <span className="card-footer">
      <time
        dateTime={new Date(row.uploaded).toISOString()}
        title={addedLabel.format(row.uploaded)}
      >
        {dateLabel.format(row.uploaded)}
      </time>
      <span className="processing" data-state={status}>
        {status}
      </span>
    </span>
  );
}
function Metadata({ row }: { row: Shot }) {
  const lang = language(row);
  if (!lang && !row.tags?.length) return null;
  return (
    <span className="metadata">
      {lang && (
        <small>
          <CodeXml />
          {lang === "Unknown" ? "Code" : lang}
        </small>
      )}
      {row.tags?.map((t) => (
        <small key={t}>#{t}</small>
      ))}
    </span>
  );
}

function Preview({ row }: { row: Shot }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(row.image);
    ref.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [row.image]);
  return <img ref={ref} alt={row.name} />;
}
function SceneStatus({ scene }: { scene: ReturnType<typeof useSceneSearch> }) {
  if (!scene.enabled) return null;
  return (
    <div className="scene-status" aria-live="polite">
      <ImageSearch aria-hidden="true" />
      <span>
        {scene.failed
          ? scene.storageFull
            ? fullStorage
            : "Image comparison paused. Text and label search still work."
          : scene.pending
            ? scene.ready
              ? `Analyzing images locally · ${scene.total - scene.remaining} of ${scene.total}`
              : "Preparing visual search on this device…"
            : scene.showAll
              ? "Closest images first · Includes weaker matches"
              : `Compared ${scene.compared} ${scene.compared === 1 ? "image" : "images"} · ${scene.matches.size} matched by appearance`}
      </span>
      {scene.failed ? (
        <button onClick={scene.retry}>Retry visual search</button>
      ) : (
        !scene.pending && (
          <button onClick={scene.toggle}>
            {scene.showAll ? "Show matches only" : "Rank all by appearance"}
          </button>
        )
      )}
    </div>
  );
}
function FieldPicker({
  field,
  change,
}: {
  field: SearchField;
  change: (field: SearchField) => void;
}) {
  return (
    <select
      aria-label="Search field"
      value={field}
      onChange={(e) => change(e.target.value as SearchField)}
    >
      {Object.entries(searchFields).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  );
}
function Chat({
  words,
  field,
  changeField,
  category,
  folders,
  view,
  go,
  initial,
  rows,
  index,
  close,
  select,
  scanning,
}: {
  folders: FolderRow[];
  words: SearchIndex;
  field: SearchField;
  changeField: (field: SearchField) => void;
  category: string;
  view: string;
  go: (view: string) => void;
  initial: string;
  rows: Shot[];
  index: SceneIndex;
  close: () => void;
  select: (row: Shot, trigger: HTMLButtonElement) => void;
  scanning: string[];
}) {
  const [history, ask] = useState<string[]>(initial ? [initial] : []);
  const [draft, type] = useState("");
  const last = history.at(-1);
  const scene = useSceneSearch(
    rows,
    last ? answer(rows, last, words, field) : [],
    field === "all" && last && !isFilename(last) ? last : "",
    index,
  );
  const matches = scene.results;
  function submit(value: string) {
    if (!value.trim()) return;
    ask((old) => [...old.slice(-4), value.trim()]);
    type("");
  }
  return (
    <Dialog title="Ask SnapIntent" close={close}>
      <div className="chat-filters">
        <label>
          Search in
          <select value={view} onChange={(e) => go(e.target.value)}>
            {views.map((v) => (
              <option key={v}>{v}</option>
            ))}
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                Folder · {f.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Match
          <FieldPicker field={field} change={changeField} />
        </label>
      </div>
      {category && (
        <button onClick={() => go(view)}>
          Clear filter · {category}
          <X />
        </button>
      )}
      <div className="chat">
        <div className={last ? "prompts compact" : "prompts"}>
          {[
            "A white animal flying in a blue sky",
            "Show birds",
            "Show code snippets",
            "Code with HashMap",
            "Paid around ₹60,000",
            "Show receipts",
            "#bird and #flower",
          ].map((s) => (
            <button key={s} onClick={() => submit(s)}>
              {s}
            </button>
          ))}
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
            {field === "all" && amountQuery(last) && (
              <p>{amountQuery(last)?.label}</p>
            )}
            <SceneStatus scene={scene} />
            {!matches.length && (
              <p role="status">
                {scene.pending
                  ? "Looking for visual matches…"
                  : "No matches yet. Try another description or keyword."}
              </p>
            )}
            <Results
              key={JSON.stringify([view, last, field, category])}
              rows={matches}
              folders={folders}
              chat
            >
              {(s) => (
                <button
                  key={s.id}
                  disabled={scanning.includes(s.id)}
                  onClick={(event) => select(s, event.currentTarget)}
                >
                  {masked(s) ? (
                    <HiddenPreview
                      pending={scanning.includes(s.id)}
                      retry={needsScan(s)}
                    />
                  ) : (
                    <>
                      <Preview row={s} />
                      <span>
                        <b>{s.name}</b>
                        {summaryFor(s) ||
                          (scene.matches.has(s.id)
                            ? "Matched by appearance"
                            : s.ocr)}
                        <Metadata row={s} />
                      </span>
                    </>
                  )}
                  <ArrowUpRight />
                </button>
              )}
            </Results>
          </>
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
function ScanMeter({
  value,
  remaining,
}: {
  value: ScanProgress;
  remaining?: number;
}) {
  return (
    <div className="scan-meter" role="status">
      <span>
        Scanning locally{remaining ? " · " + remaining + " remaining" : ""}
      </span>
      <span>
        {value.label} · {value.percent}%
      </span>
      <progress
        aria-label="Local text recognition"
        value={value.percent}
        max={100}
      />
    </div>
  );
}
function Review({
  initial,
  folderName,
  warning,
  close,
  findSimilar,
}: {
  initial: Shot;
  folderName?: string;
  warning: string;
  close: (deleted?: boolean) => void;
  findSimilar: (ref: Reference) => void;
}) {
  const [original] = useState(initial);
  const taskButton = useRef<HTMLButtonElement>(null);
  const returnToTask = useRef(false);
  const deadline = useRef<HTMLInputElement>(null);
  const [row, set] = useState(initial),
    [error, fail] = useState(warning),
    [busy, progress] = useState<ScanProgress>(),
    [scanNote, note] = useState(
      needsScan(initial)
        ? "Text scan incomplete. Retry or enter text below and save your edits."
        : "",
    );
  const hints = classify(row.text);
  const attached = hasTask(row);
  const [task, editTask] = useState<{
    title: string;
    due: string;
    year?: string;
    skipDate?: boolean;
    suggestion?: ReturnType<typeof predict>;
  }>();
  const [tags, editTags] = useState(() => initial.tags?.join(", ") ?? "");
  useLayoutEffect(() => {
    if (!task && returnToTask.current) {
      returnToTask.current = false;
      taskButton.current?.focus();
    }
  }, [task]);
  const edited =
    row.summaryOverride !== initial.summaryOverride ||
    row.text !== initial.text ||
    row.privacy !== initial.privacy ||
    row.language !== initial.language ||
    row.category !== initial.category ||
    row.categoryConfirmed !== initial.categoryConfirmed ||
    tags !== (initial.tags?.join(", ") ?? "");
  function update(changes: Partial<Shot>) {
    set((old) => ({ ...old, ...changes }));
  }
  async function scan() {
    note("");
    fail("");
    try {
      const text = await readImage(row.image, progress);
      if (!text) {
        note("No readable text found. Enter text below or search by image.");
        return;
      }
      if (!row.text || confirm("Replace your current text with the scan?"))
        update({
          text,
          ocr: "Scanned",
          ...(!row.text &&
          needsScan(row) &&
          !row.categoryConfirmed &&
          row.category === "Uncertain"
            ? { category: classify(text).category }
            : {}),
        });
      fail("");
    } catch {
      note("Scan failed. Retry or enter text below and save your edits.");
    } finally {
      progress(undefined);
    }
  }
  async function save(
    taskChanges: Pick<Shot, "status" | "title" | "due" | "created"> = {},
  ) {
    try {
      const saved = await saveReview(original, {
        summaryOverride: row.summaryOverride?.trim() || undefined,
        text: row.text,
        ocr: row.ocr,
        category: row.category,
        categoryConfirmed: row.categoryConfirmed,
        privacy: row.privacy,
        language: row.language,
        tags: splitTags(tags),
        ...taskChanges,
      });
      if (saved === "removed")
        return fail("This screenshot was removed in another tab.");
      if (saved === "conflict")
        return fail(
          "Changes weren’t saved. This screenshot or task changed in another tab. Copy any edits you need, then close and reopen the screenshot.",
        );
      close();
    } catch (e) {
      fail(
        quotaExceeded(e)
          ? fullStorage
          : "Could not save. Check available browser storage.",
      );
    }
  }
  function openTask() {
    fail("");
    if (attached) {
      editTask({ title: row.title ?? "", due: row.due ?? "" });
      return;
    }
    const suggestion = predict(
      row.text,
      row.categoryConfirmed ? row.category : undefined,
      navigator.language,
    );
    editTask({ title: suggestion.title, due: suggestion.due, suggestion });
  }
  function cancelTask() {
    returnToTask.current = true;
    editTask(undefined);
    fail("");
  }
  const reviewDate =
    !task?.due && !task?.skipDate ? task?.suggestion?.review : undefined;
  const year = reviewDate?.year || task?.year || "";
  const choices =
    reviewDate?.options
      .map((md) => year + "-" + md)
      .filter((iso) => /^[1-9]\d{3}$/.test(year) && valid(iso)) ?? [];
  function saveTask(status: "pending" | "completed" | "dismissed") {
    if (!task?.title.trim()) return fail("Enter a task title first.");
    if (reviewDate)
      return fail("Confirm the date, enter it manually or choose No deadline.");
    if (!deadline.current?.reportValidity()) return;
    return save(taskChanges(row, { ...task, status }));
  }
  if (task)
    return (
      <Dialog
        key="task"
        title={attached ? "Manage task" : "Add a task"}
        close={cancelTask}
      >
        <Preview row={row} />
        {attached && <p>Task status · {row.status}</p>}
        {task.suggestion && (
          <div className="suggestion">
            <b>
              {task.suggestion.title
                ? "Suggested task"
                : "Choose your own task"}
            </b>
            {task.suggestion.event && (
              <p>
                Event date · {task.suggestion.event}. The event date stays
                separate from the deadline.
              </p>
            )}
            {reviewDate && (
              <div className="date-review">
                <p>Which date applies? Check the screenshot before choosing.</p>
                {!reviewDate.year && (
                  <label>
                    Confirm the year for{" "}
                    {reviewDate.options
                      .map((md) =>
                        new Intl.DateTimeFormat(navigator.language, {
                          calendar: "gregory",
                          day: "numeric",
                          month: "long",
                        }).format(new Date("2000-" + md + "T12:00:00")),
                      )
                      .join(" or ")}
                    <input
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="YYYY"
                      value={year}
                      onChange={(e) => {
                        fail("");
                        editTask({ ...task, year: e.target.value });
                      }}
                    />
                  </label>
                )}
                {reviewDate.options.length > 1 && (
                  <p>Your browser’s regional date format is shown first.</p>
                )}
                <div aria-live="polite">
                  {year.length === 4 && !choices.length && (
                    <p>Enter a valid year for this date.</p>
                  )}
                  {choices.map((iso) => (
                    <button
                      key={iso}
                      onClick={() => {
                        fail("");
                        editTask({ ...task, due: iso });
                        deadline.current?.focus();
                      }}
                    >
                      Use{" "}
                      {new Intl.DateTimeFormat(navigator.language, {
                        calendar: "gregory",
                        dateStyle: "long",
                      }).format(new Date(iso + "T12:00:00"))}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    fail("");
                    editTask({ ...task, skipDate: true });
                    deadline.current?.focus();
                  }}
                >
                  No deadline
                </button>
              </div>
            )}
            {task.suggestion.checkDeadline &&
              !task.due &&
              !reviewDate &&
              !task.skipDate && (
                <p>
                  Which date applies? Check the original and enter a deadline
                  only if you’re sure.
                </p>
              )}
            {task.suggestion.due && task.due === task.suggestion.due && (
              <p>Deadline found in the screenshot text.</p>
            )}
            {task.suggestion.title && (
              <button onClick={() => editTask({ title: "", due: "" })}>
                Start blank
              </button>
            )}
          </div>
        )}
        <label>
          Task title
          <input
            value={task.title}
            onChange={(e) => editTask({ ...task, title: e.target.value })}
            placeholder="What do you want to do?"
          />
        </label>
        <label>
          Deadline (optional)
          <input
            type="date"
            ref={deadline}
            min="0001-01-01"
            max="9999-12-31"
            value={task.due}
            onChange={(e) => {
              fail("");
              editTask({ ...task, due: e.target.value, skipDate: true });
            }}
          />
        </label>
        {task.due && (
          <p>Check the date against the screenshot before saving.</p>
        )}
        {edited && <p>Saving this task also saves your screenshot edits.</p>}
        <div className="task-actions">
          <button className="primary" onClick={() => saveTask("pending")}>
            {!attached
              ? "Create task"
              : row.status === "pending"
                ? "Update task"
                : "Reopen task"}
          </button>
          <button onClick={cancelTask}>Cancel</button>
          {(row.status === "completed" || row.status === "dismissed") && (
            <button
              onClick={() =>
                saveTask(row.status === "completed" ? "completed" : "dismissed")
              }
            >
              Save without reopening
            </button>
          )}
          {row.status === "pending" && (
            <>
              <button onClick={() => saveTask("completed")}>Complete</button>
              <button onClick={() => saveTask("dismissed")}>Dismiss</button>
            </>
          )}
        </div>
        {attached && (
          <button
            className="remove-task"
            onClick={() => {
              if (
                confirm(
                  "Remove this task? The screenshot will stay in your gallery.",
                )
              )
                save(taskChanges(row, null));
            }}
          >
            Remove task
          </button>
        )}
        <p role="alert">{error}</p>
      </Dialog>
    );
  return (
    <Dialog key="screenshot" title="Review screenshot" close={() => close()}>
      <p role="alert">{error}</p>
      <Preview row={row} />
      <div className="file-info">
        <div>
          <b>{row.name}</b>
          <p>Added {addedLabel.format(row.uploaded)}</p>
          <p>
            {row.image.type.slice(6).toUpperCase()} ·{" "}
            {Math.ceil(row.image.size / 1024)} KiB
          </p>
          {folderName && (
            <p>
              <Folder aria-hidden="true" />
              {folderName}
            </p>
          )}
        </div>
        <Favorite row={initial} />
      </div>
      <ImageSummary
        row={{ ...row, captionV1: initial.captionV1, visual: initial.visual }}
        change={(summaryOverride) => update({ summaryOverride })}
      />
      <div className="visual-details">
        <details>
          <summary>Possible objects</summary>
          {initial.visual
            ? initial.visual.labels.join(", ") || "No confident matches"
            : "Awaiting analysis"}
        </details>
        <button
          disabled={!!busy || !initial.visual}
          onClick={() => {
            if (!initial.visual) return;
            if (
              edited &&
              !confirm("Discard unsaved edits and find similar images?")
            )
              return;
            findSimilar({ id: row.id, visual: initial.visual });
          }}
        >
          <ImageSearch />
          Find similar
        </button>
      </div>
      <fieldset disabled={!!busy}>
        <label>
          Preview privacy
          <select
            value={row.privacy ?? "auto"}
            onChange={(e) =>
              update({ privacy: e.target.value as Shot["privacy"] })
            }
          >
            <option value="auto">Automatic · hide sensitive previews</option>
            <option value="hide">Always hide until opened</option>
            <option value="show">Always show</option>
          </select>
        </label>
        <p>
          {masked({ ...row, tags: splitTags(tags) })
            ? "Hidden in lists and chat."
            : "Visible in lists and chat."}{" "}
          Anyone with access can open it. Detection can miss sensitive text.
        </p>
        <label>
          Photo tags
          <input
            value={tags}
            onChange={(e) => editTags(e.target.value)}
            placeholder="bird, rain, tree, flower"
            maxLength={300}
          />
        </label>
        <p>
          Separate tags with commas. Add them even if the image has no text.
        </p>
        <button onClick={scan}>
          <ScanLine />
          {busy ? "Scanning…" : "Scan text locally"}
        </button>
        {busy && <ScanMeter value={busy} />}
        {scanNote && (
          <p className="scan-note" role="status">
            {scanNote}
          </p>
        )}
        <label>
          Screenshot text
          <textarea
            rows={4}
            value={row.text}
            placeholder="Type or correct the text in this screenshot"
            onChange={(e) => {
              note("");
              update({ text: e.target.value, ocr: "Edited" });
            }}
          />
        </label>
        <div className="suggestion">
          <b>
            {hints.category === "Uncertain"
              ? "No clear category"
              : "Suggested category · " + hints.category}
          </b>
          <p>
            {hints.category === "Uncertain"
              ? "The clues are weak or tied. Choose a category below or leave it uncertain."
              : "Matched " + hints.scores[0].hits.join(", ") + "."}
          </p>
          {!!hints.scores.length && (
            <details>
              <summary>How was this scored?</summary>
              <p>
                Phrases and code count for 3 points, keywords for 2 and weak
                clues for 1. A category needs at least 2 points and a clear
                lead.
              </p>
              {hints.scores.map((item) => (
                <p key={item.name}>
                  {item.name} · {item.score} — {item.hits.join(", ")}
                </p>
              ))}
            </details>
          )}
          {hints.category !== "Uncertain" &&
            row.category !== hints.category && (
              <button
                onClick={() =>
                  update({ category: hints.category, categoryConfirmed: true })
                }
              >
                <Sparkles />
                Use {hints.category}
              </button>
            )}
          {(row.category !== "Uncertain" ||
            (!row.categoryConfirmed && hints.category !== "Uncertain")) && (
            <button
              onClick={() =>
                update({ category: "Uncertain", categoryConfirmed: true })
              }
            >
              Leave uncertain
            </button>
          )}
        </div>
        <label>
          Category
          <select
            value={row.category}
            onChange={(e) =>
              update({ category: e.target.value, categoryConfirmed: true })
            }
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Code language
          <select
            value={row.language ?? ""}
            onChange={(e) => update({ language: e.target.value })}
          >
            <option value="">
              Automatic · {language({ text: row.text }) || "No code detected"}
            </option>
            <option value="None">No code</option>
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
            <option value="Unknown">Other code</option>
          </select>
        </label>
      </fieldset>
      <div className="review-actions">
        <button disabled={!!busy} className="primary" onClick={() => save()}>
          Save edits
        </button>
        <button ref={taskButton} disabled={!!busy} onClick={openTask}>
          <ListChecks />
          {attached ? "Manage task" : "Add task"}
        </button>
        <button
          disabled={!!busy}
          aria-label="Delete"
          onClick={async () => {
            if (
              confirm(
                attached
                  ? "Delete this screenshot and its task?"
                  : "Delete this screenshot?",
              )
            )
              try {
                if ((await deleteReviewed(original)) === "conflict")
                  return fail(
                    "This screenshot or task changed in another tab. Close and reopen it to review the changes before deleting.",
                  );
                close(true);
              } catch {
                fail("Deletion failed. Try again.");
              }
          }}
        >
          <Trash2 />
        </button>
      </div>
    </Dialog>
  );
}
const views = ["Gallery", "Favorites", "Tasks", "Forgotten Gems"];
export default function Home() {
  const rows = useLiveQuery(
    () => library.orderBy("uploaded").reverse().toArray(),
    [],
  );
  const folders =
    useLiveQuery(() => folderTable.orderBy("normalized").toArray(), []) ?? [];
  const [creating, create] = useState(false);
  const [view, change] = useState("Gallery"),
    [field, changeField] = useState<SearchField>("all"),
    [q, query] = useState(""),
    [filter, choose] = useState(""),
    [lang, chooseLanguage] = useState(""),
    [hideBatch, protect] = useState(false),
    [preview, reveal] = useState(false),
    [reverse, sort] = useState(false),
    [selectedId, open] = useState<string>(),
    [viewWarning, warn] = useState(""),
    [batch, stage] = useState<Shot[]>([]),
    [skipped, rejectFiles] = useState<string[]>([]),
    [upload, show] = useState(false),
    [chat, toggle] = useState(false),
    [scanning, queue] = useState<string[]>([]),
    [scanProgress, setScanProgress] = useState<ScanProgress>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const [now, clock] = useState(() => Date.now());
  const all = rows ?? [];
  // Never fall back to a cached image when another tab removes its record.
  const current = selectedId ? all.find((s) => s.id === selectedId) : undefined;
  if (selectedId && rows && !current) open(undefined);
  const words = useMemo(() => createSearchIndex(rows ?? []), [rows]);

  const picker = useRef<HTMLInputElement>(null);
  const [reference, setReference] = useState<Reference>();
  const active =
    reference && (!reference.id || all.some((s) => s.id === reference.id))
      ? reference
      : undefined;
  const inGems = view === "Forgotten Gems";
  const reminders = useMemo(() => {
    const entries = new Map<string, { group: GemGroup; label: string }>();
    for (const row of rows ?? []) {
      const match = gemFor(row, now);
      if (match)
        entries.set(
          row.id,
          masked(row) ? { group: "Hidden screenshots", label: "" } : match,
        );
    }
    return entries;
  }, [rows, now]);
  const groupOf = (s: Shot) => reminders.get(s.id)!.group;
  const folder = folders.find((f) => f.id === view);
  const gallery = view === "Gallery";
  const collection = gallery
    ? all
    : view === "Favorites"
      ? all.filter((s) => s.favorite)
      : view === "Tasks"
        ? all.filter(hasTask)
        : inGems
          ? all.filter((s) => reminders.has(s.id))
          : all.filter((s) => s.folderId === view);
  const index = useVisualIndex(collection);
  const filtered = collection.filter((s) =>
    filter === "Code snippets"
      ? !!language(s) && (!lang || language(s) === lang)
      : !filter || s.category === filter,
  );
  const scope = active ? similar(filtered, active) : filtered;
  const scene = useSceneSearch(
    scope,
    search(scope, q, words, field),
    field === "all" && !isFilename(q) ? q : "",
    index.scenes,
  );
  const grouped = inGems && !active && !scene.enabled;
  const results =
    active || scene.enabled
      ? scene.results
      : [...scene.results].sort((a, b) => {
          if (grouped) {
            const priority =
              gemGroups.indexOf(groupOf(a)) - gemGroups.indexOf(groupOf(b));
            if (priority) return priority;
            if (groupOf(a) === "Overdue" || groupOf(a) === "Due soon") {
              const byDeadline = a.due!.localeCompare(b.due!);
              if (byDeadline) return byDeadline;
            }
          }
          return reverse && !grouped
            ? a.uploaded - b.uploaded
            : b.uploaded - a.uploaded;
        });
  const addButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLButtonElement[] | null>(null);
  useLayoutEffect(() => {
    if (current || !returnFocus.current) return;
    const target = returnFocus.current.find(
      (button) => button.isConnected && !button.disabled,
    );
    returnFocus.current = null;
    const fallback = chat
      ? document.querySelector<HTMLInputElement>(".chat form input")
      : addButton.current;
    (target ?? fallback)?.focus();
  }, [current, chat]);
  useEffect(() => {
    const refresh = () => clock(Date.now());
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  function go(i: string) {
    clock(Date.now());
    setReference(undefined);
    change(i);
    choose("");
    chooseLanguage("");
    query("");
    fail("");
  }
  function findSimilar(ref: Reference) {
    changeField("all");
    returnFocus.current = null;
    go(view);
    open(undefined);
    toggle(false);
    setReference(ref);
  }
  async function run(work: () => Promise<unknown>) {
    wait(true);
    fail("");
    try {
      await work();
    } catch (e) {
      fail(
        quotaExceeded(e)
          ? fullStorage
          : e instanceof Error
            ? e.message
            : "Check browser storage and retry.",
      );
    } finally {
      wait(false);
    }
  }
  function files(list: File[]) {
    if (!list.length) return;
    show(true);
    reveal(false);
    rejectFiles([]);
    run(async () => {
      const valid: Shot[] = [],
        errors: string[] = [];
      for (const file of list)
        try {
          await check(file);
          valid.push(shot(file, file.name));
        } catch (e) {
          errors.push(
            file.name +
              " — " +
              (e instanceof Error ? e.message : "Choose another file."),
          );
        }
      stage((prev) => prev.concat(valid));
      rejectFiles(errors);
    });
  }
  function cancel() {
    rejectFiles([]);
    stage([]);
    show(false);
    protect(false);
    reveal(false);
    fail("");
  }
  function select(s: Shot, trigger: HTMLButtonElement) {
    // Keep neighboring controls before a live update can remove the source card.
    const buttons = Array.from(
      trigger
        .closest(".cards, .matches")
        ?.querySelectorAll<HTMLButtonElement>(".result > button") ?? [],
    );
    const position = buttons.indexOf(trigger);
    returnFocus.current = [
      trigger,
      ...buttons.slice(position + 1),
      ...buttons.slice(0, position).reverse(),
    ];
    warn("");
    markViewed(s.id)
      .then((viewed) => {
        if (viewed) open(s.id);
      })
      .catch((e) => {
        // A failed metadata write must not block reading or deleting the original.
        warn(
          "Last viewed time was not saved. " +
            (quotaExceeded(e) ? fullStorage : "Check browser storage."),
        );
        open(s.id);
      });
  }
  async function importBatch() {
    try {
      await saveBatch(batch, folder?.id, hideBatch);
    } catch (e) {
      fail(
        (quotaExceeded(e)
          ? "Browser storage is full."
          : "Could not save this batch.") +
          " No images from this batch were saved. Remove some files or free up space, then retry.",
      );
      return;
    }
    cancel();
    go(folder?.id ?? "Gallery");
    queue(batch.map((s) => s.id));
    try {
      for (const row of batch) {
        let text: string | undefined;
        try {
          text = await readImage(row.image, setScanProgress);
        } catch {
          /* Keep the original for manual review. */
        }
        await library
          .where("id")
          .equals(row.id)
          .modify((saved) => {
            if (saved.text || saved.ocr !== "Ready to scan" || hasTask(saved))
              return;
            saved.ocr =
              text === undefined
                ? "Scan failed · Open to retry"
                : text
                  ? "Scanned"
                  : "No text found";
            if (text) {
              saved.text = text;
              // A second tab may have confirmed a category during recognition.
              if (!saved.categoryConfirmed)
                saved.category = classify(text).category;
            }
          });
        queue((ids) => ids.slice(1));
      }
    } catch (e) {
      fail(
        "Images saved, but text indexing stopped. " +
          (quotaExceeded(e) ? fullStorage : "Check browser storage.") +
          " Open an image to retry scanning.",
      );
    } finally {
      queue([]);
      setScanProgress(undefined);
    }
  }
  return (
    <div
      className="shell"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (
          !busy &&
          !current &&
          !chat &&
          !creating &&
          (upload || !document.querySelector("dialog[open]"))
        )
          files(Array.from(e.dataTransfer.files));
      }}
    >
      <aside>
        <strong>
          <ScanLine />
          SnapIntent
        </strong>
        <nav aria-label="Library">
          <button aria-pressed={gallery} onClick={() => go("Gallery")}>
            <Images />
            Gallery
          </button>
          <button
            aria-pressed={view === "Favorites"}
            onClick={() => go("Favorites")}
          >
            <Heart />
            Favorites
          </button>
        </nav>
        <nav className="folders" aria-label="Folders">
          <button onClick={() => create(true)}>
            <FolderPlus />
            New folder
          </button>
          {folders.map((f) => (
            <button
              key={f.id}
              aria-label={"Folder " + f.name}
              aria-pressed={view === f.id}
              onClick={() => go(f.id)}
            >
              <Folder />
              <span>{f.name}</span>
            </button>
          ))}
        </nav>
        <nav className="secondary" aria-label="More">
          <button aria-pressed={view === "Tasks"} onClick={() => go("Tasks")}>
            <ListChecks />
            Tasks
          </button>
          <button
            aria-pressed={view === "Forgotten Gems"}
            onClick={() => go("Forgotten Gems")}
          >
            <Gem />
            Forgotten Gems
          </button>
          {!!reminders.size && gallery && (
            <button className="revisit" onClick={() => go("Forgotten Gems")}>
              {reminders.size} to revisit <ArrowUpRight />
            </button>
          )}
        </nav>
        <ThemePicker />
      </aside>
      <main>
        <header>
          <h1>{folder?.name ?? (views.includes(view) ? view : "Folder")}</h1>
          <button ref={addButton} disabled={busy} onClick={() => show(true)}>
            <Plus />
            Add screenshots
          </button>
        </header>
        {inGems && (
          <p className="gem-guide">
            Deadlines within 3 days, tasks pending for 7 days and images
            unopened for 14 days. Each image appears once.
          </p>
        )}
        <form
          className="ask-box"
          onSubmit={(e) => {
            e.preventDefault();
            toggle(true);
          }}
        >
          <label>
            <Search />
            <input
              type="search"
              aria-label="Search screenshots by description or text"
              placeholder={
                field === "all"
                  ? "Describe an image or ask a question…"
                  : "Search " + searchFields[field].toLowerCase() + "…"
              }
              value={q}
              maxLength={300}
              onChange={(e) => query(e.target.value)}
            />
          </label>
          <button className="primary">
            <MessageCircle />
            Ask SnapIntent
          </button>
        </form>
        <p className="scope-hint">
          {gallery
            ? "Search all images"
            : "Searching only in " + (folder?.name ?? view)}{" "}
          ·{" "}
          {field === "all"
            ? "Try “Show me birds in flight” or “Find code with HashMap”"
            : field === "name"
              ? "Use a partial name for fuzzy search or include the extension for an exact match"
              : field === "intent"
                ? "Try “Compare prices” or a saved task title"
                : "Matches words and approximate spellings in this field only"}
        </p>
        {!!scanning.length && scanProgress && (
          <ScanMeter value={scanProgress} remaining={scanning.length} />
        )}
        <section className="tools">
          <input
            hidden
            ref={picker}
            aria-label="Reference image"
            type="file"
            accept={imageTypes.join(",")}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file)
                run(async () => {
                  await check(file);
                  findSimilar({ visual: await analyze(file) });
                });
            }}
          />
          <button
            disabled={busy}
            title="Compare within this view without saving the reference"
            onClick={() => picker.current?.click()}
          >
            <ImageSearch />
            Search by image
          </button>
          <FieldPicker field={field} change={changeField} />
          <select
            aria-label="Category filter"
            value={filter}
            onChange={(e) => {
              choose(e.target.value);
              chooseLanguage("");
            }}
          >
            <option value="">All categories</option>
            <option>Code snippets</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          {filter === "Code snippets" && (
            <select
              aria-label="Language filter"
              value={lang}
              onChange={(e) => chooseLanguage(e.target.value)}
            >
              <option value="">All languages</option>
              {languages.map((l) => (
                <option key={l}>{l}</option>
              ))}
              <option value="Unknown">Other code</option>
            </select>
          )}
          {!inGems && !active && !scene.enabled && (
            <select
              aria-label="Order"
              value={+reverse}
              onChange={(e) => sort(!!+e.target.value)}
            >
              <option value={0}>Newest first</option>
              <option value={1}>Oldest first</option>
            </select>
          )}
          {(q || filter || field !== "all" || active) && (
            <button
              onClick={() => {
                go(view);
                changeField("all");
              }}
            >
              <X />
              Clear search
            </button>
          )}
        </section>
        <SceneStatus scene={scene} />
        {active && (
          <div className="visual-mode">
            <ImageSearch />
            <p>
              <b>Visually similar images</b> · Closest matches first
              {!active.id && " · Reference not saved"}
            </p>
            <button onClick={() => setReference(undefined)}>
              <X />
              Clear image
            </button>
          </div>
        )}
        {index.remaining > 0 &&
          (index.failed ? (
            <div className="visual-mode">
              <p>
                {index.storageFull
                  ? fullStorage
                  : "Object labels and reference search paused. Check that your browser supports WebGL and workers."}
              </p>
              <button onClick={index.retry}>Retry analysis</button>
            </div>
          ) : (
            <p className="visual-progress" aria-live="polite">
              Analyzing images on this device · {index.remaining} remaining
            </p>
          ))}
        {field === "all" && amountQuery(q) && (
          <p role="status">{amountQuery(q)?.label}</p>
        )}
        {!upload && error && <p role="alert">{error}</p>}
        {!rows ? (
          "Loading library…"
        ) : !results.length ? (
          <section className="empty">
            <Images />
            <h2>
              {scene.pending
                ? "Looking for visual matches…"
                : active
                  ? "No similar images found"
                  : q || filter
                    ? "No matching screenshots"
                    : gallery
                      ? "Start your gallery"
                      : folder
                        ? "This folder is empty"
                        : view === "Favorites"
                          ? "No favorites yet"
                          : view === "Tasks"
                            ? "No saved tasks"
                            : "All caught up"}
            </h2>
            <p>
              {scene.pending
                ? "You can keep searching while images are analyzed."
                : active
                  ? "Try another image or clear the search."
                  : q || filter
                    ? "Try another spelling or clear the search to see this collection."
                    : folder
                      ? "Add screenshots here or select images in Gallery and choose Move to folder."
                      : view === "Favorites"
                        ? "Tap the heart on an image to save it here."
                        : gallery
                          ? "Drop screenshots here or explore seven samples, including three bird photos."
                          : view === "Tasks"
                            ? "Open a screenshot in Gallery and choose Add task."
                            : "Nothing needs attention right now. Your screenshots are still in Gallery."}
            </p>
            {gallery && !q && !filter && !active && (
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
          <Results
            section={grouped ? groupOf : undefined}
            key={JSON.stringify([
              view,
              q,
              field,
              filter,
              lang,
              !!active,
              scene.showAll,
            ])}
            rows={results}
            folders={folders}
            extra={
              gallery && (
                <button disabled={busy} onClick={() => run(demo)}>
                  Load samples
                </button>
              )
            }
          >
            {(s) => (
              <button
                key={s.id}
                disabled={scanning.includes(s.id)}
                onClick={(event) => select(s, event.currentTarget)}
              >
                {masked(s) ? (
                  <HiddenPreview
                    pending={scanning.includes(s.id)}
                    retry={needsScan(s)}
                  />
                ) : (
                  <>
                    <Preview row={s} />
                    <b>{view === "Tasks" ? s.title || s.name : s.name}</b>
                    {inGems ? (
                      <span className="gem-reason" data-group={groupOf(s)}>
                        {reminders.get(s.id)?.label}
                        {(groupOf(s) === "Overdue" ||
                          groupOf(s) === "Due soon") && (
                          <time dateTime={s.due}>
                            {" "}
                            · {dateLabel.format(new Date(s.due + "T00:00:00"))}
                          </time>
                        )}
                      </span>
                    ) : (
                      scene.matches.has(s.id) && (
                        <span>Matched by appearance</span>
                      )
                    )}
                    <Metadata row={s} />
                    <span className="excerpt">
                      {inGems && s.status === "pending" && s.title
                        ? "Task · " + s.title
                        : summaryFor(s) ||
                          (scanning.includes(s.id)
                            ? "Reading text…"
                            : "Open for image details")}
                    </span>
                    {view === "Tasks" ? (
                      <span>
                        {s.status === "pending" && s.due
                          ? "Due " + s.due
                          : s.status}
                      </span>
                    ) : (
                      <CardFooter row={s} paused={index.failed} />
                    )}
                  </>
                )}
              </button>
            )}
          </Results>
        )}
      </main>
      {creating && (
        <FolderDialog
          folders={folders}
          ids={[]}
          close={() => create(false)}
          done={(id) => {
            create(false);
            go(id);
          }}
        />
      )}
      {chat && (
        <Chat
          words={words}
          field={field}
          changeField={changeField}
          category={lang || filter}
          folders={folders}
          view={view}
          go={go}
          initial={q.trim()}
          rows={filtered}
          index={index.scenes}
          close={() => toggle(false)}
          select={select}
          scanning={scanning}
        />
      )}
      {current && (
        <Review
          folderName={folders.find((f) => f.id === current.folderId)?.name}
          warning={viewWarning}
          initial={current}
          findSimilar={findSimilar}
          close={(deleted) => {
            if (deleted) returnFocus.current?.shift();
            open(undefined);
            clock(Date.now());
          }}
        />
      )}
      {upload && (
        <Dialog
          title="Add screenshots"
          close={() => {
            if (!busy) cancel();
          }}
        >
          <label className="drop-area">
            Drop images here or choose files
            <span>PNG, JPEG or WebP · Up to {maxImageMiB} MiB per image</span>
            <input
              type="file"
              multiple
              disabled={busy}
              accept={imageTypes.join(",")}
              onChange={(e) => {
                files(Array.from(e.target.files ?? []));
                e.target.value = "";
              }}
            />
          </label>
          {busy && <p role="status">Processing locally…</p>}
          {!!skipped.length && (
            <div className="skipped" role="alert">
              <b>
                Skipped {skipped.length}{" "}
                {skipped.length === 1 ? "file" : "files"}
              </b>
              <ul>
                {skipped.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            </div>
          )}
          {!!batch.length && (
            <>
              <p>
                <b>{batch.length} ready to save.</b> Keep this tab open after
                saving for local image and text recognition.
              </p>
              <label className="privacy-choice">
                <input
                  type="checkbox"
                  checked={hideBatch}
                  disabled={busy}
                  onChange={(e) => {
                    protect(e.target.checked);
                    reveal(false);
                  }}
                />
                Always hide these previews until opened
              </label>
              <button
                className="toggle-preview"
                disabled={busy}
                aria-expanded={preview}
                onClick={() => reveal(!preview)}
              >
                {preview ? "Hide previews" : "Preview selected images"}
              </button>
            </>
          )}
          {preview && (
            <ul className="upload-list">
              {batch.map((s) => (
                <li key={s.id}>
                  <Preview row={s} />
                  <div>
                    <b>{s.name}</b>
                    <span>
                      {s.image.type.slice(6).toUpperCase()} ·{" "}
                      {Math.ceil(s.image.size / 1024)} KiB
                    </span>
                  </div>
                  <button
                    disabled={busy}
                    aria-label={"Remove " + s.name}
                    onClick={() => {
                      stage(batch.filter((item) => item.id !== s.id));
                      if (batch.length === 1) reveal(false);
                    }}
                  >
                    <X />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="upload-actions">
            <button
              className="primary"
              disabled={busy || !batch.length}
              onClick={() => run(importBatch)}
            >
              {folder ? "Save to " + folder.name : "Save to gallery"}
            </button>{" "}
            <button disabled={busy} onClick={cancel}>
              Cancel
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
