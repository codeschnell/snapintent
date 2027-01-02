// Standalone research materials. Nothing here is bundled in the site.
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../private/day-02/", import.meta.url));
const scores = join(root, "attempts.csv");
const header = "slot,outcome,seconds";
async function create(path, data) {
  try {
    await writeFile(path, data, { flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}
async function prepare() {
  const { dayTwoAlbum } = await import("./day-02-album.mjs");
  const album = join(root, "album");
  await mkdir(album, { recursive: true });
  for (const file of await dayTwoAlbum())
    await create(join(album, file.name), file.buffer);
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
