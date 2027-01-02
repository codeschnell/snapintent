import { test, expect } from "@playwright/test";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { qualityReport } from "./quality";
import { execFileSync } from "node:child_process";
import { cues, actionTitle, labeledDates, predict } from "../../src/lib/rules";
import type { Shot } from "../../src/lib/rules";

type Label = {
  file: string;
  category: string;
  acceptableActions: string[];
  deadline: string | null;
  eventDate: string | null;
  lines: string[];
};
function keywords(text: string) {
  const words = text.toLowerCase().replace(/\s+/g, " ");
  const first = Object.entries(cues).find(([, terms]) =>
    terms.some((t) => new RegExp("\\b" + t + "\\b").test(words)),
  );
  const category = first?.[0] ?? "Uncertain";
  const dates = labeledDates(text);
  return {
    category,
    title: actionTitle(
      category,
      /\binternship\b/.test(words) ? ["internship"] : [],
    ),
    due: category === "Career" ? dates.deadline : "",
    event: dates.event,
  };
}
function predictions(text: string) {
  const { category, title, due, event } = predict(text);
  return {
    keywords: keywords(text),
    weighted: { category, title, due, event },
  };
}
const methods = ["keywords", "weighted"] as const;
const normalize = (s: string) => s.replace(/\s+/g, " ").trim();
test("frozen Day 3 images, shared local OCR, labels opened after prediction", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(420000);
  execFileSync(process.execPath, ["evaluations/scripts/day-03.mjs"]);
  let external = 0;
  await context.route(/^https?:/, async (r) => {
    if (new URL(r.request().url()).origin === baseURL) return r.continue();
    external++;
    await r.abort();
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add screenshots", exact: true })
    .click();
  const files = Array.from(
    { length: 40 },
    (_, i) => "images/IMG_" + String(i + 1).padStart(2, "0") + ".png",
  );
  await page
    .locator("dialog input[type=file]")
    .setInputFiles(files.map((f) => "evaluations/dataset/" + f));
  await expect(page.getByText("40 ready to save.")).toBeVisible({
    timeout: 30000,
  });
  await page.getByText("Save to gallery").click();
  await expect(page.locator(".cards button")).toHaveCount(40, {
    timeout: 30000,
  });
  await expect(page.locator(".scan-meter")).toHaveCount(0, { timeout: 350000 });
  const rows = await page.evaluate(
    () =>
      new Promise<Pick<Shot, "name" | "text" | "ocr">[]>((resolve, reject) => {
        const open = indexedDB.open("snapintent");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const request = open.result
            .transaction("shots")
            .objectStore("shots")
            .getAll();
          request.onsuccess = () =>
            resolve(
              request.result.map(({ name, text, ocr }: Shot) => ({
                name,
                text,
                ocr,
              })),
            );
          request.onerror = () => reject(request.error);
          open.result.close();
        };
      }),
  );
  expect(rows.map((r) => "images/" + r.name).sort()).toEqual(files);
  expect(rows.filter((r) => r.ocr === "Ready to scan")).toHaveLength(0);
  const blind = rows
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((r) => ({ ...r, ...predictions(r.text) }));
  const labels: Label[] = JSON.parse(
    await readFile("evaluations/dataset/labels.json", "utf8"),
  );
  const results = blind.map((row) => {
    const expected = labels.find((l) => l.file === "images/" + row.name)!;
    const source = expected.lines.join("\n");
    return {
      ...row,
      ocrExact: normalize(row.text) === normalize(source),
      clean: predictions(source),
      expected,
    };
  });
  const summary = methods.map((method) => {
    const count = (fn: (r: (typeof results)[number]) => boolean) =>
      results.filter(fn).length;
    const counts = (key: typeof method | "clean") => {
      const read = (r: (typeof results)[number]) =>
        key === "clean" ? r.clean[method] : r[method];
      return {
        categories: count((r) => read(r).category === r.expected.category),
        actions: count((r) =>
          r.expected.acceptableActions.includes(read(r).title || "Abstain"),
        ),
        deadlines: count(
          (r) => !!r.expected.deadline && read(r).due === r.expected.deadline,
        ),
        invented: count(
          (r) => !!read(r).due && read(r).due !== r.expected.deadline,
        ),
        events: count(
          (r) =>
            !!r.expected.eventDate && read(r).event === r.expected.eventDate,
        ),
        falseEvents: count(
          (r) => !!read(r).event && read(r).event !== r.expected.eventDate,
        ),
        uncertain: count((r) => read(r).category === "Uncertain"),
        correctUncertain: count(
          (r) =>
            r.expected.category === "Uncertain" &&
            read(r).category === "Uncertain",
        ),
      };
    };
    return { method, ocr: counts(method), clean: counts("clean") };
  });
  const metrics = {
    external,
    ocrExact: results.filter((r) => r.ocrExact).length,
    summary,
  };
  const first = process.env.DAY17_FIRST === "1";
  const dir = first ? "evaluations/results" : "private/day-17";
  await mkdir(dir, { recursive: true });
  const path =
    dir + (first ? "/first.json" : "/regression-" + Date.now() + ".json");
  await writeFile(path, JSON.stringify({ metrics, results }, null, 2) + "\n", {
    flag: "wx",
  });
  console.log(path, JSON.stringify(metrics));
  const report = qualityReport(summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, report.markdown);
  if (!report.deadlineTargetMet)
    console.warn("Release hold: deadline accuracy below 90% on the frozen benchmark.");
  expect(external).toBe(0);
  expect(rows.filter((r) => r.ocr !== "Scanned").map((r) => r.name)).toEqual([]);
  expect(report.failures).toEqual([]);
});
