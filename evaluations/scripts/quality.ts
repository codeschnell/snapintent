// Day 17 first-run counts, identical for OCR and clean-text replay.
// Keep the comparison fixed even when a later regression report is written.
const floors = {
  keywords: { categories: 35, actions: 28, deadlines: 1, events: 3, correctUncertain: 3 },
  weighted: { categories: 37, actions: 32, deadlines: 1, events: 3, correctUncertain: 5 },
} as const;

type Score = Record<keyof typeof floors.weighted | "invented" | "falseEvents", number>;
type Result = { method: keyof typeof floors; ocr: Score; clean: Score };

export function qualityReport(results: Result[]) {
  const failures: string[] = [];
  const lines = [
    "## Classification on 40 frozen images",
    "",
    "| Method | Input | Category /40 | Action /40 | Deadline /4 | Event /4 | Correct abstentions /5 | Wrong deadlines | Wrong events |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const method of ["keywords", "weighted"] as const) {
    const rows = results.filter((r) => r.method === method);
    if (rows.length !== 1) {
      failures.push("Expected one result for " + method);
      continue;
    }
    for (const input of ["ocr", "clean"] as const) {
      const score = rows[0][input];
      const label = method + " " + input;
      for (const key of ["categories", "actions", "deadlines", "events", "correctUncertain"] as const) {
        const floor = floors[method][key];
        if (!Number.isInteger(score[key]) || score[key] < floor)
          failures.push(label + " " + key + " below " + floor + " (got " + score[key] + ")");
      }
      if (score.invented !== 0) failures.push(label + " has an incorrect deadline");
      if (score.falseEvents !== 0) failures.push(label + " has an incorrect event date");
      lines.push("| " + [method, input, score.categories, score.actions, score.deadlines,
        score.events, score.correctUncertain, score.invented, score.falseEvents].join(" | ") + " |");
    }
  }
  const weighted = results.find((r) => r.method === "weighted");
  const deadlineTargetMet = weighted?.ocr.deadlines === 4;
  if (!deadlineTargetMet)
    lines.push("", "**Release hold** — the 90% deadline target needs 4/4 on this dataset.");
  if (failures.length) lines.push("", ...failures.map((failure) => "- " + failure));
  return { failures, deadlineTargetMet, markdown: lines.join("\n") + "\n" };
}
