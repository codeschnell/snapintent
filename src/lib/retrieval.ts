import { question, snippet } from "./insights";
import type { Shot } from "./rules";
import { labelsFor } from "./visual";

// Suggestions only. When syntax is shared, the user can set the language.
const signals = {
  Python:
    /\b(?:def\s+\w+\s*\(|print\s*\(|elif\b|for\s+\w+\s+in\s+.+:|from\s+\w+\s+import\b)/,
  TypeScript: /\b(?:const|let|var)\s+\w+\s*:\s*\w+|\binterface\s+\w+\s*\{/,
  JavaScript:
    /\b(?:console\.log\s*\(|(?:let|const)\s+\w+\s*=|function\s+\w+\s*\()/,
  Java: /\b(?:new\s+HashMap\s*[<(]|HashMap\s*<|java\.util\.|System\.out\.|public\s+static\s+void\s+main\b)/,
  "C++": /\bstd::|#include\s*<iostream>|\bcout\s*<</,
  C: /#include\s*<stdio\.h>/,
  "C#": /\bConsole\.Write(?:Line)?\s*\(/,
  SQL: /\bselect\b.+\bfrom\s+\w+/i,
  HTML: /<\/(?:div|span|html|body|button|script|p)>/i,
};
export const languages = Object.keys(signals);
export function language(s: Pick<Shot, "text" | "language">) {
  if (s.language) return s.language === "None" ? "" : s.language;
  if (!snippet(s.text)) return "";
  return (
    Object.entries(signals).find(([, pattern]) => pattern.test(s.text))?.[0] ??
    "Unknown"
  );
}

export function splitTags(value: string) {
  return [
    ...new Set(
      value
        .split(/[,;\n]/)
        .map((tag) => tag.trim().replace(/^#+/, "").toLowerCase())
        .filter(Boolean),
    ),
  ];
}

export function masked(s: Shot) {
  if (s.privacy === "hide") return true;
  if (s.privacy === "show") return false;
  if (
    s.ocr === "Ready to scan" ||
    s.ocr.startsWith("Scan failed") ||
    s.category === "Expenses"
  )
    return true;
  return /\b(?:user[ -]?(?:name|id)|password|passwd|passcode|pwd|otp|pin|verification code|api[ -]?key|payment|paid|receipt|invoice|debited|credited|transaction|upi|bank account|money sent|amount sent|transferred)s?\b/i.test(
    [s.text, s.name, s.title, s.summaryOverride, s.captionV1, ...(s.tags ?? [])]
      .join(" ")
      .replaceAll("_", " "),
  );
}

// Use integer paise so the exact and inclusive range checks agree.
const numberPattern = String.raw`(?:\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?`;
const currency = String.raw`(?:₹|inr|rs\.?|rupees?)`;
const valuePattern = new RegExp(
  String.raw`(?:${currency}\s*(${numberPattern})|(${numberPattern})\s*${currency})(?![\d,]|\.\d)`,
  "gi",
);
const paidPattern =
  /\b(?:paid|payment (?:successful|completed?|done)|debited|money sent|transferred|amount sent)\b/i;
const rejected =
  /\b(?:failed|declined|pending|unpaid|refunded|cancelled|not paid|unsuccessful|received|credited)\b/i;
const directPayment = new RegExp(
  String.raw`\b(?:paid|debited|transferred|amount sent|payment successful)\s*(?:amount|of)?\s*[:=-]?\s*(?:${currency}\s*)?(${numberPattern})(?![\d,]|\.\d|[/-]\d)`,
  "i",
);
function paise(value: string) {
  return Math.round(Number(value.replaceAll(",", "")) * 100);
}
export function payments(text: string) {
  if (!paidPattern.test(text) || rejected.test(text)) return [];
  const amounts: number[] = [],
    fallback: number[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split(
      /\b(?:balance|cashback|discount|reward|fee|limit|mrp)\b/i,
      1,
    )[0];
    const direct = line.match(directPayment);
    if (direct) amounts.push(paise(direct[1]));
    else
      for (const m of line.matchAll(valuePattern))
        fallback.push(paise(m[1] || m[2]));
  }
  // Avoid guessing between multiple unlabeled prices on a receipt.
  const distinct = new Set(fallback);
  return [
    ...new Set(amounts.length ? amounts : distinct.size === 1 ? distinct : []),
  ].filter((n) => Number.isSafeInteger(n) && n > 0);
}
export function amountQuery(input: string) {
  const near =
    /\b(?:around|about|nearly|roughly|approx(?:imately)?|close to|near)\b/i.test(
      input,
    );
  const marked = Array.from(input.matchAll(valuePattern)).at(0);
  const bare = input.match(
    /\b(?:around|about|nearly|roughly|approx(?:imately)?|close to|near|paid|payments?|spent)\s+(\d[\d,]*(?:\.\d{1,2})?)/i,
  );
  const value = marked?.[1] || marked?.[2] || bare?.[1];
  if (!value) return;
  const target = paise(value);
  if (!Number.isSafeInteger(target) || target <= 0) return;
  const delta = near ? Math.floor(target / 10) : 0;
  const fmt = (n: number) => "₹" + (n / 100).toLocaleString("en-IN");
  return {
    min: target - delta,
    max: target + delta,
    label: near
      ? `Payments from ${fmt(target - delta)} to ${fmt(target + delta)} (±10%)`
      : `Payments of ${fmt(target)}`,
  };
}

// Return undefined to let ordinary word searches use Fuse.
export function focusedSearch(rows: Shot[], input: string) {
  const amount = amountQuery(input);
  if (amount)
    return rows.filter((s) =>
      payments(s.text).some((n) => n >= amount.min && n <= amount.max),
    );
  const { isCode, term } = question(input);
  const parts = term.split(/\s+/);
  const lang = languages.find((l) => parts.includes(l.toLowerCase()));
  if (isCode || (lang && parts.length === 1)) {
    const tokens = parts.filter(
      (w) =>
        w !== lang?.toLowerCase() &&
        !/^(?:used?|uses|using|it|where|written|is|a|an|and|only|include|includes|use|programs?)$/.test(
          w,
        ),
    );
    return rows.filter((s) => {
      const detected = language(s);
      if (!detected || (lang && detected !== lang)) return false;
      const text = s.text.toLowerCase();
      return tokens.every((t) => text.includes(t));
    });
  }
  const tags = term
    .replace(/^(?:a|an|the) /, "")
    .replace(/^tag(?:ged|s)?[: ]+/, "")
    .split(/\s+(?:or|and)\s+|\s+#/)
    .map((t) =>
      t
        .replace(/^#/, "")
        .trim()
        .replace(/^birds$/, "bird"),
    )
    .filter(Boolean);
  if (
    tags.length &&
    (term.startsWith("#") ||
      /^tag(?:ged|s)?[: ]/.test(term) ||
      // Prefer actual objects over incidental mentions in OCR text.
      rows.some((s) => tags.some((t) => s.visual?.labels.includes(t))) ||
      (tags.length > 1 &&
        rows.some((s) => tags.some((t) => s.tags?.includes(t)))))
  ) {
    const all = /\sand\s/.test(term);
    return rows.filter((s) =>
      all
        ? tags.every((t) => labelsFor(s).includes(t))
        : tags.some((t) => labelsFor(s).includes(t)),
    );
  }
}
