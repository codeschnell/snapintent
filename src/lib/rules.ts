import Fuse from "fuse.js";
import { snippet, question } from "./insights";
import { summaryFor } from "./summary";
import { focusedSearch } from "./retrieval";
const cues = {
  Career: ["internship", "apply by", "hiring", "resume"],
  Shopping: ["headphones", "sale", "discount", "buy now"],
  Learning: ["tutorial", "lesson", "practice", "course"],
  Events: ["workshop", "concert", "tickets", "festival"],
  Development: ["debug", "stack trace", "repository", "npm install"],
  Expenses: ["receipt", "invoice", "amount paid", "payment successful"],
  Personal: ["birthday", "family", "anniversary", "vacation"],
};
export const categories = [...Object.keys(cues), "Uncertain"];
const suggestions = [
  "Apply for internship",
  "Compare prices",
  "Practice the lesson",
  "Review event details",
  "Review code",
  "Log expense",
  "Save a reminder",
  "",
];
export function valid(date: string) {
  const d = new Date(date + "T00:00:00Z");
  return (
    /^\d{4}-\d\d-\d\d$/.test(date) &&
    Number.isFinite(+d) &&
    d.toISOString().startsWith(date)
  );
}
export function classify(text: string) {
  const ranked = Object.entries(cues)
    .map(([name, words]) => {
      const hits = words.filter((w) =>
        new RegExp("\\b" + w + "\\b", "i").test(text),
      );
      return {
        name,
        hits,
        score: hits.reduce((s, w) => s + (w.includes(" ") ? 3 : 2), 0),
      };
    })
    .sort((a, b) => b.score - a.score);
  const code = snippet(text);
  const category =
    ranked[0].score > ranked[1].score
      ? ranked[0].name
      : code && !ranked[0].score
        ? "Development"
        : "Uncertain";
  return {
    category,
    hits: ranked.flatMap((r) => r.hits).concat(code ? ["code snippet"] : []),
  };
}
// Only the explicit task editor needs a title and possible deadline.
export function predict(text: string) {
  const { category, hits } = classify(text);
  const dates = [
    ...text.matchAll(
      /\b(Apply by|Workshop on|Event on)\s+(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{4})\b/gi,
    ),
  ];
  const date = (event: boolean) => {
    if (dates.length !== 1) return "";
    const [, label, day, m, y] = dates[0];
    if (event === /^apply/i.test(label)) return "";
    const month =
      "jan feb mar apr may jun jul aug sep oct nov dec"
        .split(" ")
        .indexOf(m.slice(0, 3).toLowerCase()) + 1;
    const value = [
      y,
      String(month).padStart(2, "0"),
      day.padStart(2, "0"),
    ].join("-");
    return valid(value) ? value : "";
  };
  return {
    category,
    title: suggestions[categories.indexOf(category)],
    due: category === "Career" ? date(false) : "",
    event: date(true),
    hits,
  };
}
export function day(time: number) {
  const d = new Date(time);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
export type Shot = {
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
