import { question } from "./insights";
import { amountQuery, languages } from "./retrieval";
import type { Shot } from "./rules";
import { workerQueue } from "./workerQueue";

export const embed = workerQueue<string | Blob, Float32Array>(
  () => new Worker("/semantic-worker.mjs", { type: "module" }),
  "Could not compare images locally.",
  120000,
  180000,
);

// Keep spatial relationships and attributes intact. Exact filters must stay exact.
export function description(input: string) {
  const { term, isCode } = question(input);
  if (
    !term ||
    isCode ||
    amountQuery(input) ||
    /^(?:#|tag(?:ged|s)?[: ])/.test(term) ||
    languages.some((l) => l.toLowerCase() === term) ||
    !/\p{L}/u.test(term)
  )
    return "";
  const phrase = input
    .toLowerCase()
    .trim()
    .replace(
      /^(?:(?:hey|hi|hello|can|could|would|you|please|show|list|me|find|give|provide|bring|get|i want|i'm looking for|search for|all|any|my|the|screenshots?|images?|pictures?|photos?|shots?|of|that|which|have|has|with|containing|contains?|about|related to|featuring)\b[ ,!?]+)+/,
      "",
    )
    .replace(/(?:\s+in (?:it|them))?[.!?]*$/, "")
    .trim();
  return phrase ? "a photo of " + phrase : "";
}

export function rankScenes(rows: Shot[], query: Float32Array) {
  const ranked: { row: Shot; score: number }[] = [];
  for (const row of rows) {
    const vector = row.semanticV1;
    if (!vector || vector.length !== query.length) continue;
    // TinyCLIP outputs unit vectors in a shared space for text and pixels.
    let score = 0;
    for (let i = 0; i < query.length; i++) score += vector[i] * query[i];
    if (Number.isFinite(score)) ranked.push({ row, score });
  }
  ranked.sort((a, b) => b.score - a.score);
  // Similarities aren't probabilities. Keep the strongest group by default,
  // with the complete ranking available even when every score is weak.
  const cutoff = Math.max(0.205, (ranked[0]?.score ?? 0) - 0.055);
  return {
    closest: ranked.map((r) => r.row),
    strong: ranked.filter((r) => r.score >= cutoff).map((r) => r.row),
  };
}

export function mergeMatches(direct: Shot[], visual: Shot[]) {
  const ids = new Set(visual.map((s) => s.id));
  return [...visual, ...direct.filter((s) => !ids.has(s.id))];
}
