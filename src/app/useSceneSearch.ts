import { useEffect, useState } from "react";
import type { Shot } from "../lib/rules";
import { description, embed, mergeMatches, rankScenes } from "../lib/semantic";
import type { SceneIndex } from "./useVisualIndex";

type Request = { prompt: string; vector?: Float32Array };

export function useSceneSearch(
  rows: Shot[],
  direct: Shot[],
  input: string,
  index: SceneIndex,
) {
  const prompt = rows.length ? description(input) : "";
  const [response, setResponse] = useState<Request>();
  const [expanded, expand] = useState("");
  const { enable } = index;
  const current = response?.prompt === prompt ? response : undefined;
  useEffect(() => {
    if (!prompt || current) return;
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        const vector = await embed(prompt);
        if (!stale) {
          setResponse({ prompt, vector });
          // Gallery and chat share one index across the entire library.
          enable();
        }
      } catch {
        if (!stale) setResponse({ prompt });
      }
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [prompt, current, enable]);

  const ranked = current?.vector ? rankScenes(rows, current.vector) : undefined;
  const showAll = !!ranked && expanded === prompt;
  const results = ranked
    ? showAll
      ? ranked.closest
      : mergeMatches(direct, ranked.strong)
    : direct;
  const failed = !!prompt && (index.failed || (!!current && !current.vector));
  return {
    enabled: !!prompt,
    pending: !!prompt && !failed && (!current || index.remaining > 0),
    failed,
    storageFull: index.storageFull,
    ready: !!ranked,
    results,
    showAll,
    compared: ranked?.closest.length ?? 0,
    total: index.total,
    remaining: index.remaining,
    matches: new Set(ranked?.strong.map((s) => s.id)),
    toggle: () => expand(showAll ? "" : prompt),
    retry: () => {
      if (!current?.vector) setResponse(undefined);
      index.retry();
    },
  };
}
