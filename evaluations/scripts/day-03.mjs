// Standalone fixture preparation. No imports from SnapIntent or its classifiers.
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { join } from "node:path";
const dir = fileURLToPath(new URL("../dataset/", import.meta.url));
const path = (name) => join(dir, name);
const cases = JSON.parse(await readFile(path("cases.json"), "utf8"));
const actions = {
  Career: ["Apply for internship", "Prepare application"],
  Shopping: ["Compare prices"],
  Learning: ["Practice the lesson"],
  Events: ["Review event details"],
  Development: ["Review code"],
  Expenses: ["Log expense", "Review invoice"],
  Personal: ["Save a reminder"],
  Uncertain: ["Abstain"],
};
const colors = [
  ["#f3ebfc", "#512d81"],
  ["#e0f4ed", "#074f49"],
  ["#fff1db", "#8e451c"],
  ["#e2edfc", "#1a4284"],
  ["#25334c", "#ffffff"],
];
const records = [];
assert.deepEqual(Object.keys(cases), Object.keys(actions));
for (const [category, rows] of Object.entries(cases)) {
  assert.equal(rows.length, 5);
  for (const [
    i,
    [source, subject, detail, deadline = null, eventDate = null],
  ] of rows.entries()) {
    const id = records.length;
    const file =
      "images/IMG_" +
      String(1 + ((id * 17 + 9) % 40)).padStart(2, "0") +
      ".png";
    for (const date of [deadline, eventDate])
      if (date) assert.equal(new Date(date).toISOString().slice(0, 10), date);
    const acceptableActions =
      category === "Career" && !subject.toLowerCase().includes("internship")
        ? ["Prepare application"]
        : category === "Expenses" && !subject.toLowerCase().includes("invoice")
          ? ["Log expense"]
          : actions[category];
    records.push({
      file,
      category,
      acceptableActions,
      deadline,
      eventDate,
      lines: [source, subject, detail],
      style: (i + Math.floor(id / 5)) % 5,
    });
  }
}
assert.equal(new Set(records.map((r) => r.file)).size, 40);
const hash = (b) => createHash("sha256").update(b).digest("hex");
const build = process.argv[2] === "--prepare";
if (build) {
  const sharp = (await import("sharp")).default;
  await mkdir(path("images"), { recursive: true });
  const tiles = [];
  for (const [i, r] of records.entries()) {
    const [bg, ink] = colors[r.style];
    const esc = (s) =>
      s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    const [brand, title, detail] = r.lines.map(esc);
    const svg = `<svg width="960" height="540" xmlns="http://www.w3.org/2000/svg">
 <rect width="960" height="540" fill="${bg}"/>
 <g fill="${ink}" font-family="Arial,sans-serif">
 <circle cx="76" cy="73" r="21"/><text x="120" y="87" font-size="44" font-weight="bold">${brand}</text>
 <path d="M54 140H906" stroke="${ink}" stroke-width="3" opacity=".4"/>
 <text x="52" y="286" font-size="${title.length > 22 ? 53 : 62}" font-weight="bold">${title}</text>
 <rect x="50" y="362" width="860" height="114" rx="22" fill="${ink}" opacity=".09"/>
 <text x="78" y="434" font-size="46">${detail}</text>
 </g></svg>`;
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    await writeFile(path(r.file), png, { flag: "wx" });
    tiles.push({
      input: await sharp(png).resize(320, 180).png().toBuffer(),
      left: 324 * (i % 5),
      top: 184 * Math.floor(i / 5),
    });
  }
  await sharp({
    create: { width: 1616, height: 1468, channels: 3, background: "#fff" },
  })
    .composite(tiles)
    .png()
    .toFile(path("review.png"));
}
assert.equal((await readdir(path("images"))).length, 40);
const manifest = [];
for (const { style, ...r } of records) {
  const png = await readFile(path(r.file));
  assert.equal(png.readUInt32BE(16), 960);
  assert.equal(png.readUInt32BE(20), 540);
  manifest.push({ ...r, sha256: hash(png) });
}
if (build)
  await writeFile(
    path("labels.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    { flag: "wx" },
  );
assert.deepEqual(
  JSON.parse(await readFile(path("labels.json"), "utf8")),
  manifest,
);
assert.equal(new Set(manifest.map((r) => r.sha256)).size, 40);
assert.equal(
  hash(JSON.stringify(manifest)),
  "a7a22edc3a5001effa394c99bc890717c76e38a05b7323c8e144a07eaa4a5062",
  "Day 3 fixture or label changed. Preserve the original benchmark.",
);
console.log(
  "Verified 40 unique files, 5 per category, " +
    manifest.filter((r) => r.deadline).length +
    " deadlines, " +
    manifest.filter((r) => r.eventDate).length +
    " event dates.",
);
console.log("Canonical manifest SHA-256", hash(JSON.stringify(manifest)));
