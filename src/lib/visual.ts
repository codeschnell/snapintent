import type { Shot } from "./rules";
import { workerQueue } from "./workerQueue";

export interface Visual {
  labels: string[];
  vector: Float32Array;
}

export const analyze = workerQueue<Blob, Visual>(
  () => new Worker("/vision-worker.js"),
  "Image analysis unavailable. Retry or use photo tags.",
  45000,
  60000,
);

export function labelsFor(row: Shot) {
  return [...new Set([...(row.tags ?? []), ...(row.visual?.labels ?? [])])];
}
export type Reference = { visual: Visual; id?: string };
export function similar(rows: Shot[], reference: Reference) {
  const { vector, labels } = reference.visual;
  const scored: { row: Shot; score: number }[] = [];
  for (const row of rows) {
    const features = row.visual;
    if (
      !features ||
      row.id === reference.id ||
      features.vector.length !== vector.length
    )
      continue;
    // Both vectors are L2 normalized. Text, filenames and manual tags do not affect ranking.
    let cosine = 0;
    for (let i = 0; i < vector.length; i++)
      cosine += vector[i] * features.vector[i];
    const shared = labels.some((label) => features.labels.includes(label));
    if (shared || cosine >= 0.5) scored.push({ row, score: cosine });
  }
  return scored.sort((a, b) => b.score - a.score).map((item) => item.row);
}
