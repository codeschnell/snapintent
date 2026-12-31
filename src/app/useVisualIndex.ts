import { useCallback, useEffect, useRef, useState } from "react";
import { library, quotaExceeded } from "../lib/library";
import { analyze } from "../lib/visual";
import { embed } from "../lib/semantic";
import type { Shot } from "../lib/rules";

type Feature = "visual" | "semanticV1";
// Backfill older libraries in small batches. Only update derived data so edits,
// privacy settings and deletions made during analysis survive.
async function indexBatch(rows: Shot[], feature: Feature) {
  // A live query can still show the previous batch just after a write.
  const latest = await library.bulkGet(rows.map((row) => row.id));
  const changes: { key: string; changes: Pick<Shot, Feature> }[] = [];
  for (const row of latest) {
    if (!row || row[feature]) continue;
    changes.push({
      key: row.id,
      changes:
        feature === "visual"
          ? { visual: await analyze(row.image) }
          : { semanticV1: await embed(row.image) },
    });
  }
  if (changes.length) await library.bulkUpdate(changes);
}
function useIndex(rows: Shot[], feature: Feature, enabled: boolean) {
  const [failure, setFailure] = useState<"quota" | "other">();
  const failed = !!failure;
  const running = useRef(false);
  const [attempt, step] = useState(0);
  const missing = rows.filter((s) => !s[feature]);
  useEffect(() => {
    if (!enabled || !missing.length || running.current || failed) return;
    running.current = true;
    indexBatch(missing.slice(0, 8), feature)
      .catch((error) => setFailure(quotaExceeded(error) ? "quota" : "other"))
      .finally(() => {
        running.current = false;
        step((n) => n + 1);
      });
  }, [missing, failed, attempt, enabled, feature]);
  return {
    remaining: missing.length,
    failed,
    storageFull: failure === "quota",
    retry: () => setFailure(undefined),
  };
}

export function useVisualIndex(rows: Shot[]) {
  const [requested, request] = useState(false);
  const enable = useCallback(() => request(true), []);
  const objects = useIndex(rows, "visual", true);
  const scenes = useIndex(rows, "semanticV1", requested);
  return { ...objects, scenes: { ...scenes, enable, total: rows.length } };
}
export type SceneIndex = ReturnType<typeof useVisualIndex>["scenes"];
