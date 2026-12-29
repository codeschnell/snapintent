// Standalone research materials. Nothing here is bundled in the site.
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../private/day-02/", import.meta.url));
const scores = join(root, "attempts.csv");
const header = "slot,outcome,seconds";
const cards = [
  ["Maple Works", "Design internship", "Apply by 09 Feb 2027"],
  ["North Pier", "Print workshop", "Event on 08 Feb 2027"],
  ["Lake Press", "Studio headphones", "Weekend offer"],
  ["Cedar Lab", "Research internship", "Apply by 21 Feb 2027"],
  ["Vale School", "Sorting tutorial", "Practice with lists"],
  ["Maple Works", "Portfolio review", "Event on 14 Feb 2027"],
  ["North Pier", "Design internship", "Apply by 18 Feb 2027"],
  ["Lake Press", "Design internship", "Apply by 17 Feb 2027"],
  ["Cedar Lab", "Python tutorial", "Working with data"],
  ["North Pier", "Studio open day", "Event on 24 Feb 2027"],
  ["Vale School", "Student discount", "Save 15 percent"],
  ["Cedar Lab", "Design internship", "Apply by 28 Feb 2027"],
];
const palette = ["#d9d2ff", "#ffe0c2", "#c7eddc", "#cde6ff"];
async function create(path, data) {
  try {
    await writeFile(path, data, { flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}
async function prepare() {
  const { default: sharp } = await import("sharp");
  const album = join(root, "album");
  await mkdir(album, { recursive: true });
  for (const [i, [brand, title, detail]] of cards.entries()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720">
 <rect width="960" height="720" fill="${palette[i % 4]}"/>
 <g font-family="Arial,sans-serif" fill="#1d2037">
 <circle cx="80" cy="94" r="18"/><text x="120" y="108" font-size="42" font-weight="bold">${brand}</text>
 <path d="M64 164H896" stroke="#1d2037" stroke-width="3"/>
 <text x="60" y="374" font-size="72" font-weight="bold">${title}</text>
 <rect x="62" y="500" width="836" height="120" rx="22" fill="#fff"/>
 <text x="98" y="576" font-size="44">${detail}</text></g></svg>`;
    await create(
      join(album, "IMG_" + String(i + 1).padStart(2, "0") + ".png"),
      await sharp(Buffer.from(svg)).png().toBuffer(),
    );
  }
  const slots = Array.from({ length: 5 }, (_, i) => "P0" + (i + 1));
  await create(
    scores,
    [header, ...slots.map((id) => id + ",,")].join("\n") + "\n",
  );
  await create(
    join(root, "notes.md"),
    "# Private session notes\n\nBlank slots only. Omit names, contact details, identifying quotes and real images.\n" +
      slots
        .map(
          (id) => `
## ${id}

- Consent to anonymous notes and timing
- Gallery, device type and any deviation
- Steps observed, wrong opens, blockers and help
- Why save and what happens later
- How they normally retrieve images
- Forgotten actions or exceptions
- Privacy preferences
- Day 19 invitation offered and response
`,
        )
        .join(""),
  );
  console.log(
    "Day 2 materials ready in private/day-02. Existing files preserved.",
  );
}
function metrics(csv) {
  const [first, ...rows] = csv
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  if (first !== header) throw Error("Keep the original header.");
  const ids = new Set(),
    times = [];
  let attempts = 0;
  for (const [i, row] of rows.entries()) {
    const [slot, outcome, seconds, ...extra] = row
      .split(",")
      .map((v) => v.trim());
    if (
      !/^P0[1-5]$/.test(slot) ||
      ids.has(slot) ||
      extra.length ||
      seconds === undefined
    )
      throw Error("Check slot or columns on row " + (i + 2));
    ids.add(slot);
    if (!outcome && !seconds) continue;
    const n = Number(seconds);
    if (
      !["success", "stopped", "timeout"].includes(outcome) ||
      !/^\d+(\.\d+)?$/.test(seconds) ||
      n <= 0 ||
      n > 90 ||
      (outcome === "timeout" && n !== 90)
    )
      throw Error("Check outcome and seconds on row " + (i + 2));
    attempts++;
    if (outcome === "success") times.push(n);
  }
  times.sort((a, b) => a - b);
  const k = Math.floor(times.length / 2);
  return {
    attempts,
    successes: times.length,
    completionPercent: attempts
      ? Number(((100 * times.length) / attempts).toFixed(1))
      : null,
    medianSuccessfulSeconds: times.length
      ? (times[k] + times[Math.floor((times.length - 1) / 2)]) / 2
      : null,
  };
}
const { values } = parseArgs({
  options: { report: { type: "boolean" }, test: { type: "boolean" } },
});
if (values.test) {
  assert.deepEqual(metrics(header + "\nP01,,").medianSuccessfulSeconds, null);
  assert.deepEqual(
    metrics(
      header +
        "\nP01,success,21\nP02,timeout,90\nP03,success,8\nP04,stopped,15",
    ),
    {
      attempts: 4,
      successes: 2,
      completionPercent: 50,
      medianSuccessfulSeconds: 14.5,
    },
  );
  assert.equal(
    metrics(header + "\nP01,success,25\nP02,success,6\nP03,success,9")
      .medianSuccessfulSeconds,
    9,
  );
  assert.throws(() => metrics(header + "\nP01,timeout,15"));
  assert.throws(() => metrics(header + "\nP01,,\nP01,,"));
  console.log("Five synthetic checks passed.");
} else if (values.report) console.log(metrics(await readFile(scores, "utf8")));
else await prepare();
