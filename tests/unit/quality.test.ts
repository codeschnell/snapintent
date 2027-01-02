import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { qualityReport } from "../../evaluations/scripts/quality";

function baseline(): Parameters<typeof qualityReport>[0] {
  return JSON.parse(readFileSync("evaluations/results/first.json", "utf8")).metrics.summary;
}

test("a repeat of the baseline passes regression checks but misses the release goal", () => {
  const scores = baseline();
  const report = qualityReport(scores);
  expect(report.failures).toEqual([]);
  expect(report.deadlineTargetMet).toBe(false);
  expect(report.markdown).toContain("Release hold");
  scores[1].ocr.deadlines = 4;
  expect(qualityReport(scores).deadlineTargetMet).toBe(true);
});

test("each method and input rejects wrong dates even when accuracy stays level", () => {
  for (const index of [0, 1]) {
    for (const input of ["ocr", "clean"] as const) {
      for (const key of ["invented", "falseEvents"] as const) {
        const scores = baseline();
        scores[index][input][key]++;
        expect(qualityReport(scores).failures).toHaveLength(1);
      }
    }
  }
});

test("flag decreases in every tracked measure and missing results", () => {
  for (const key of ["categories", "actions", "deadlines", "events", "correctUncertain"] as const) {
    const scores = baseline();
    scores[1].ocr[key]--;
    expect(qualityReport(scores).failures[0]).toContain(key);
  }
  expect(qualityReport(baseline().slice(1)).failures).toHaveLength(1);
});
