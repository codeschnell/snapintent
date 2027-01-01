// Local facilitator tool. Only the static export is served, never private/.
import { chromium, expect } from "@playwright/test";
import { mkdir, readFile, writeFile, access, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { once } from "node:events";
import { createInterface } from "node:readline/promises";
import httpServer from "http-server";
import sharp from "sharp";
import { dayTwoAlbum } from "./day-02-album.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = join(root, "private", "day-19");
const check = process.argv.includes("--check");
const upload = join(dir, "Upload", "IMG_13.png");
const album = join(dir, "Gallery");
const files = await dayTwoAlbum();
async function card(name, headline, detail) {
  const buffer = await sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="520">
 <rect width="1100" height="520" fill="#eeeaff"/>
 <g font-family="Arial,sans-serif" fill="#201a3d">
 <text x="60" y="95" font-size="46" font-weight="bold">${name}</text>
 <text x="60" y="252" font-size="60" font-weight="bold">${headline}</text>
 <text x="60" y="396" font-size="46">${detail}</text></g></svg>`),
  )
    .png()
    .toBuffer();
  return buffer;
}
async function fixture(path, buffer) {
  try {
    await writeFile(path, buffer, { flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    if (!(await readFile(path)).equals(buffer))
      throw new Error(
        "Unexpected fixture. Move the changed file aside before retrying: " +
          path,
      );
  }
}
await mkdir(album, { recursive: true });
await mkdir(join(dir, "Upload"), { recursive: true });
for (const file of files) await fixture(join(album, file.name), file.buffer);
await fixture(
  upload,
  await card("Willow Studio", "Photography workshop", "Bring a camera"),
);
console.log(
  "File Explorer album:",
  album,
  "\nFile for the participant to upload:",
  upload,
);
if (
  (await readdir(album)).some(
    (name) =>
      !files.some((file) => file.name === name) &&
      name.toLowerCase() !== "desktop.ini",
  )
)
  throw new Error(
    "Keep only the 12 fictional images in the test album. Move extra files aside first.",
  );
if (process.argv.includes("--prepare")) process.exit(0);
await access(join(root, "out", "index.html"));
const payments = await Promise.all(
  [
    ["Garden Co", "Payment received", "INR 40,000"],
    ["Cobalt Ferry", "Paid", "INR 37,500"],
    ["Studio Shop", "Offer price", "INR 40,000"],
    ["Acorn House", "Paid", "INR 49,000"],
    ["Pine Lodge", "Payment successful", "INR 41,800"],
  ].map(async ([name, headline, amount], i) => ({
    name: "Sample_" + (i + 1) + ".png",
    mimeType: "image/png",
    buffer: await card(name, headline, amount),
  })),
);

const server = httpServer.createServer({
  root: join(root, "out"),
  cache: -1,
  showDir: "false",
});
server.listen(0, "127.0.0.1");
await once(server.server, "listening");
const base = "http://127.0.0.1:" + server.server.address().port;
const button = (p, name) => p.getByRole("button", { name, exact: true });
const cards = (p) => p.locator(".cards button");
async function add(p, input, hide = false) {
  await button(p, "Add screenshots").click();
  await p.locator("dialog input[type=file]").setInputFiles(input);
  await expect(p.getByText(input.length + " ready to save.")).toBeVisible({
    timeout: 15000,
  });
  if (hide) await p.getByLabel("Always hide these previews").check();
  await button(p, "Save to gallery").click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
  await expect(p.locator(".scan-meter")).toHaveCount(0, { timeout: 120000 });
}
async function start(browser, items, hidden) {
  const context = await browser.newContext({
    viewport: check ? { width: 1280, height: 850 } : null,
    acceptDownloads: false,
  });
  await context.route(/^https?:/, (route) =>
    new URL(route.request().url()).origin === base
      ? route.continue()
      : route.abort(),
  );
  const p = await context.newPage();
  await p.goto(base);
  await expect(p.getByText("Start your gallery")).toBeVisible();
  await add(p, items, hidden);
  await expect(cards(p)).toHaveCount(items.length);
  if (hidden) {
    await expect(p.locator(".cards .hidden-copy")).toHaveCount(items.length);
    await expect(p.locator(".cards img")).toHaveCount(0);
  } else
    await expect(p.locator('.cards [data-state="Ready"]')).toHaveCount(
      items.length,
      { timeout: 30000 },
    );
  await p.reload();
  await expect(cards(p)).toHaveCount(items.length);
  await expect(p.getByRole("searchbox")).toHaveValue("");
  await p.evaluate(() => window.scrollTo(0, 0));
  return p;
}
async function rehearsal(p) {
  const search = p.getByRole("searchbox");
  await p.getByLabel("Search field").selectOption("text");
  await search.fill("Cedar Lab");
  await cards(p)
    .filter({ hasText: /design internship/i })
    .click();
  await expect(p.getByLabel("Screenshot text")).toHaveValue(/28 Feb 2027/i);
  await p.keyboard.press("Escape");
  await button(p, "Clear search").click();
  await add(p, [upload]);
  await expect(cards(p)).toHaveCount(13);
  await p.getByLabel("Search field").selectOption("text");
  await search.fill("Willow");
  await cards(p).click();
  const category = p.getByRole("combobox", { name: "Category", exact: true });
  await expect(category).toHaveValue("Events");
  await category.selectOption("Learning");
  await button(p, "Save edits").click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
  await cards(p).click();
  await button(p, "Add task").click();
  await p.getByLabel("Task title").fill("Pack camera");
  await button(p, "Create task").click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
  await p.reload();
  await button(p, "Tasks").click();
  await p.getByText("Pack camera", { exact: true }).click();
  await expect(category).toHaveValue("Learning");
}
async function checkPayments(p) {
  await p.getByRole("searchbox").fill("Paid around INR 40000");
  await expect(cards(p)).toHaveCount(2);
  await expect(p.locator(".cards .hidden-copy")).toHaveCount(2);
  const opened = [];
  for (const item of await cards(p).all()) {
    await item.click();
    opened.push(await p.getByLabel("Screenshot text").inputValue());
    await p.keyboard.press("Escape");
  }
  expect(opened.join(" ")).toMatch(/Cobalt Ferry/);
  expect(opened.join(" ")).toMatch(/Pine Lodge/);
}
async function checkScorecard(browser) {
  const p = await browser.newPage({ viewport: { width: 375, height: 800 } });
  await p.goto(
    new URL("../docs/06-review/day-19-scorecard.html", import.meta.url).href,
  );
  const report = p.getByLabel("Anonymous report");
  await expect(report).toHaveValue(/n=0/);
  const form = p.locator("form:visible");
  for (const [slot, seconds] of [
    ["P01", "28"],
    ["P02", "14"],
  ]) {
    await button(p, slot).click();
    for (const j of [0, 1, 2]) {
      const block = form
        .locator("section")
        .filter({ has: p.getByLabel("Seconds") })
        .nth(j);
      await block
        .getByLabel("Outcome")
        .selectOption(j === 2 ? "Timeout" : "Done");
      await block
        .getByLabel("Seconds")
        .fill(j === 2 ? "90" : j === 0 ? seconds : "12");
      await block.getByLabel("Wrong opens").fill("0");
    }
    await form.getByLabel("Covers opened").fill("1");
    await form.getByLabel("Early disclosures").fill("0");
    await form
      .getByRole("combobox", { name: "Create task", exact: true })
      .selectOption("Helped");
  }
  await expect(p.getByRole("alert")).toBeEmpty();
  await expect(report).toHaveValue(
    /Gallery — 2\/2 unaided, 0 helped, unaided median 21 s/,
  );
  await expect(report).toHaveValue(/n=2 — 9 s/);
  await expect(report).toHaveValue(/Create task — 0\/2 unaided, 2 helped/);
  await expect(report).toHaveValue(
    /Payments — 0\/2 unaided, 0 helped, unaided median unavailable/,
  );
  await form.getByLabel("Seconds").first().fill("91");
  await expect(p.getByRole("alert")).toContainText("P02");
  p.once("dialog", (d) => d.accept());
  await button(p, "Discard P02").click();
  await expect(report).toHaveValue(/n=1 — 16 s/);
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await p.context().close();
}
let browser, terminal;
try {
  browser = await chromium.launch({
    headless: check,
    channel: process.platform === "win32" ? "msedge" : undefined,
  });
  if (!check)
    terminal = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  console.log("Preparing a fresh practice library. Wait for READY.");
  const app = await start(browser, files, false);
  if (check) await rehearsal(app);
  else
    await terminal.question(
      "READY. Run the gallery comparison and upload tasks. Return here and press Enter for the separate payments exercise. ",
    );
  const pay = await start(browser, payments, true);
  await app.context().close();
  if (check) {
    await checkPayments(pay);
    await checkScorecard(browser);
    console.log("Rehearsal passed. No participant results recorded.");
  } else
    await terminal.question(
      "READY. Run the payments exercise. Press Enter here when finished to close the temporary session. ",
    );
} finally {
  terminal?.close();
  await browser?.close();
  server.close();
}
