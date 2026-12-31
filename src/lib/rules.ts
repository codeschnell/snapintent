import Fuse from "fuse.js";
import { snippet, question } from "./insights";
import { summaryFor } from "./summary";
import { focusedSearch } from "./retrieval";
const cues = {
  Career: [
    "internship",
    "apply by",
    "application deadline",
    "hiring",
    "resume",
    "job opening",
  ],
  Shopping: ["headphones", "sale", "discount", "buy now"],
  Learning: ["tutorial", "lesson", "practice", "course"],
  Events: [
    "workshop on",
    "event on",
    "event date",
    "workshop",
    "concert",
    "tickets",
    "festival",
  ],
  Development: ["debug", "stack trace", "repository", "npm install"],
  Expenses: ["receipt", "invoice", "amount paid", "payment successful"],
  Personal: ["birthday", "family", "anniversary", "vacation"],
};
export const categories = [...Object.keys(cues), "Uncertain"];
const suggestions: Record<keyof typeof cues, string> = {
  Career: "Review application",
  Shopping: "Compare prices",
  Learning: "Practice the lesson",
  Events: "Review event details",
  Development: "Review code",
  Expenses: "Review expense",
  Personal: "Save a reminder",
};
export function valid(date: string) {
  const d = new Date(date + "T00:00:00Z");
  return (
    /^\d{4}-\d\d-\d\d$/.test(date) &&
    Number.isFinite(+d) &&
    d.toISOString().startsWith(date)
  );
}
// Count each distinct cue once. A phrase subsumes its own single-word cues.
const weak = new Set(["resume", "practice", "hiring"]);
export function classify(text: string) {
  const normalized = text.toLowerCase().replace(/\s+/g, " ");
  const code = snippet(text);
  const ranked = Object.entries(cues)
    .map(([name, words]) => {
      const found = words.filter((word) =>
        new RegExp("\\b" + word + "\\b").test(normalized),
      );
      const hits = found.filter(
        (word) =>
          !found.some(
            (other) => other !== word && other.split(" ").includes(word),
          ),
      );
      if (name === "Development" && code) hits.push("code snippet");
      const score = hits.reduce(
        (total, word) =>
          total + (weak.has(word) ? 1 : word.includes(" ") ? 3 : 2),
        0,
      );
      return { name, hits, score };
    })
    .sort((a, b) => b.score - a.score);
  const [first, second] = ranked;
  const category =
    first.score >= 2 && first.score > second.score ? first.name : "Uncertain";
  return {
    category,
    hits: ranked.flatMap((r) => r.hits),
    scores: ranked.filter((r) => r.score > 0),
  };
}

const months =
  "january february march april may june july august september october november december".split(
    " ",
  );
function calendarDate(raw: string) {
  // Accept only complete dates with an English month and an explicit year.
  const parts = raw
    .trim()
    .replace(/[.]$/, "")
    .replace(/,\s+/g, " ")
    .split(/\s+/);
  if (parts.length !== 3) return "";
  const [a, b, year] = parts;
  const [day, month] = /^\d/.test(a) ? [a, b] : [b, a];
  const index = months.findIndex((m) => month === m || month === m.slice(0, 3));
  if (index < 0 || !/^\d{1,2}$/.test(day) || !/^[1-9]\d{3}$/.test(year))
    return "";
  const iso = [
    year,
    String(index + 1).padStart(2, "0"),
    day.padStart(2, "0"),
  ].join("-");
  return valid(iso) ? iso : "";
}

function labeledDates(text: string) {
  const application: string[] = [];
  const events: string[] = [];
  const normalized = text.toLowerCase().replace(/[^\S\r\n]+/g, " ");
  // Keep event dates separate, even when the poster also contains an application.
  const labels =
    /\b(apply by|application deadline|workshop on|event on|event date)\b/g;
  const matches = Array.from(normalized.matchAll(labels));
  for (const [i, match] of matches.entries()) {
    const start = match.index!;
    const prefix = normalized.slice(
      normalized.lastIndexOf("\n", start) + 1,
      start,
    );
    const rest = normalized
      .slice(start + match[0].length, matches[i + 1]?.index)
      .replace(/^\s*[:–-]?\s*/, "");
    const line = rest.split(/\r?\n/)[0].replace(/[;|]\s*$/, "");
    const target = match[1].startsWith("appl") ? application : events;
    const ambiguous =
      /\b(?:not|ignore|cancelled|canceled|example|no|don't|don’t)\b/.test(
        prefix,
      ) || /\n\s*(?:or\b|and\b|\d)/.test(rest);
    target.push(ambiguous ? "" : calendarDate(line));
  }
  return {
    deadline: application.length === 1 ? application[0] : "",
    event: events.length === 1 ? events[0] : "",
    hasDeadlineLabel: application.length > 0,
  };
}

// Only the explicit task editor needs a title and possible deadline.
export function predict(text: string, chosenCategory?: string) {
  const { category: inferred, hits } = classify(text);
  const category = chosenCategory ?? inferred;
  const { deadline, event, hasDeadlineLabel } = labeledDates(text);
  const due = category === "Career" && inferred === "Career" ? deadline : "";
  const title =
    category === "Career" && hits.includes("internship")
      ? "Apply for internship"
      : Object.hasOwn(suggestions, category)
        ? suggestions[category as keyof typeof cues]
        : "";
  return {
    category,
    title,
    due,
    event,
    hits,
    checkDeadline: hasDeadlineLabel && !due,
  };
}
export function day(time: number) {
  const d = new Date(time);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
export type Shot = {
  categoryConfirmed?: boolean;
  favorite?: boolean;
  folderId?: string;
  captionV1?: string;
  summaryOverride?: string;
  semanticV1?: Float32Array;
  visual?: import("./visual").Visual;
  tags?: string[];
  language?: string;
  privacy?: "auto" | "hide" | "show";
  id: string;
  image: Blob;
  name: string;
  uploaded: number;
  viewed?: number;
  text: string;
  category: string;
  title?: string;
  due?: string;
  // Older imports carried a "suggested" status even without a saved task.
  status?: "suggested" | "pending" | "completed" | "dismissed";
  created?: number;
  ocr: string;
};
export function hasTask(row: Shot) {
  return (
    row.status === "pending" ||
    row.status === "completed" ||
    row.status === "dismissed"
  );
}
export function reason(s: Shot, now: number) {
  if (s.status === "completed" || s.status === "dismissed") return "";
  if (s.status === "pending") {
    if (s.due) {
      const n = Date.parse(s.due) / 86400000 - day(now);
      if (n < 0) return "Overdue";
      if (n <= 3) return n ? "Due in " + n + "d" : "Due today";
    }
    if (day(now) - day(s.created ?? s.uploaded) >= 7)
      return "Pending for 7+ days";
  }
  return day(now) - day(s.viewed ?? s.uploaded) >= 14
    ? "Unopened for 14+ days"
    : "";
}
export function search(shots: Shot[], q: string) {
  const focused = focusedSearch(shots, q);
  if (focused) return focused;
  return fuzzy(shots, q);
}
function fuzzy(shots: Shot[], q: string) {
  return q.trim()
    ? new Fuse(shots, {
        keys: [
          "name",
          "text",
          {
            name: "title",
            getFn: (s: Shot) => (hasTask(s) ? (s.title ?? "") : ""),
          },
          "category",
          "tags",
          { name: "objects", getFn: (s: Shot) => s.visual?.labels ?? [] },
          { name: "summary", getFn: summaryFor },
        ],
        threshold: 0.34,
        ignoreLocation: true,
      })
        .search(q.trim())
        .map((r) => r.item)
    : shots;
}
export function answer(shots: Shot[], input: string) {
  const focused = focusedSearch(shots, input);
  if (focused) return focused;
  const { term } = question(input);
  if (!term && !/\b(screenshots?|images?|photos?|shots?)\b/i.test(input))
    return [];
  return fuzzy(shots, term);
}
