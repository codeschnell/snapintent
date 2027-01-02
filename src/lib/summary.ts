import { summarize, snippet } from "./insights";
import { language, payments } from "./retrieval";
import type { Shot } from "./rules";

type Source = Pick<
  Shot,
  "text" | "language" | "ocr" | "captionV1" | "summaryOverride" | "visual"
>;

export function textSummary(row: Source) {
  const text = row.text.trim();
  if (!text) return "";
  if (
    /\b(password|passcode|otp|api[ _-]?key|verification code|secret key)\b/i.test(
      text,
    )
  )
    return "Contains sensitive sign-in or verification details.";
  const code = snippet(text);
  if (code && row.language !== "None") {
    const lang = language(row);
    const prefix =
      lang && lang !== "Unknown" ? "Code snippet in " + lang : "Code snippet";
    const features = [
      [/\bHashMap\b/i, "uses a HashMap"],
      [/\b(?:sorted|sort)\s*\(/, "sorts data"],
      [
        /\b(?:console\.log|print|printf|System\.out\.println)\s*\(/,
        "prints output",
      ],
      [/\bSELECT\b.+\bFROM\b/i, "queries a database"],
    ] as const;
    const actions = features
      .filter(([pattern]) => pattern.test(text))
      .map(([, action]) => action);
    if (actions.length) return prefix + " · " + actions.join(" and ") + ".";
    const fn = code.match(/\b(?:def|function|fn|func)\s+(\w+)/);
    return fn
      ? prefix + " · defines the function " + fn[1] + "."
      : prefix + " · " + code.slice(0, 110);
  }
  const amounts = payments(text);
  if (amounts.length === 1) {
    const recipient = text.match(
      /(?:^|\n)(?:paid to|merchant|to)\b[ \t]*[:\-]?[ \t]*([^\r\n]{2,48})(?:\r?\n|$)/i,
    )?.[1];
    const date = text.match(
      /\b(?:\d{1,2}\s+[a-z]{3,9}\s+\d{4}|\d{1,2}[/-]\d{1,2}[/-]\d{4})\b/i,
    )?.[0];
    return (
      "Payment of ₹" +
      (amounts[0] / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 }) +
      (recipient ? " to " + recipient.trim() : "") +
      (date ? " on " + date : "") +
      "."
    );
  }
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !/^(?:\d{1,2}:\d{2}\b.{0,24}|(?:like|share|save|follow|comments?|back|home|search|menu|instagram|notifications?|download|cancel|edit|done|\d+%)(?:\s+|$))+$/i.test(
          l,
        ) &&
        /(?:\p{L}{3}|[₹$€]\s*\d|\d{4})/u.test(l),
    );
  const clean = lines.join("\n");
  if (!clean && row.ocr === "Edited") return summarize(text);
  if (
    lines.length >= 3 &&
    /\binternship\b/i.test(lines[1]) &&
    /^apply by\b/i.test(lines[2])
  )
    return (
      lines[1] + " at " + lines[0] + ". " + lines[2].replace(/\.$/, "") + "."
    );
  if (lines.length === 3 && /^[₹$€][\d,.]+$/.test(lines[2]))
    return lines[0] + " lists " + lines[1] + " for " + lines[2] + ".";
  if (
    row.ocr === "Scanned" &&
    !/[₹$€]|\b(?:deadline|invoice|receipt|payment|due|apply by|total)\b/i.test(
      clean,
    )
  ) {
    const words = clean.match(/\p{L}{3,}/gu) ?? [];
    if (words.length < (row.visual?.labels.length ? 10 : 5)) return "";
  }
  return summarize(clean);
}

export function summaryFor(row: Source) {
  return row.summaryOverride?.trim() || textSummary(row) || row.captionV1 || "";
}
