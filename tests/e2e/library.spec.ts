import { test, expect, type Page } from "@playwright/test";
async function start(p: Page) {
  await p.clock.setFixedTime(new Date(2027, 0, 13, 12));
  await p.goto("/");
  await p.getByText("Load sample gallery").click();
  await p.getByText("Fern Studio.png").click();
}
test("local OCR, confirmation, reload, typo search and completion", async ({
  page: p,
}) => {
  const outside: string[] = [];
  p.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      !r.url().startsWith("http://127.0.0.1:3000/")
    )
      outside.push(r.url());
  });
  await start(p);
  await expect(p.getByLabel("Deadline")).toHaveValue("2027-01-15");
  p.on("dialog", (d) => d.accept());
  await p.getByLabel("Screenshot text").fill("");
  await p.getByText("Scan text locally").click();
  await expect(p.getByText("Scan text locally")).toBeEnabled({
    timeout: 20000,
  });
  await expect(p.getByRole("dialog").getByRole("alert")).toBeEmpty();
  await expect(p.getByLabel("Screenshot text")).toHaveValue(/Fern Studio/);
  await p.getByText("Confirm task").click();
  await p.getByText(/to revisit/).click();
  await expect(p.getByText(/Due in 2d/)).toBeVisible();
  await p.reload();
  await p.getByRole("searchbox").fill("Fern Stdio");
  await expect(p.locator(".cards button")).toHaveCount(1);
  await p.getByText("Fern Studio.png").click();
  await p.getByText("Complete", { exact: true }).click();
  await p.getByRole("button", { name: "Forgotten Gems", exact: true }).click();
  await expect(p.getByText("All caught up")).toBeVisible();
  expect(outside).toEqual([]);
});
test("mobile correction, dismissal, deletion and restore", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 375, height: 750 });
  await start(p);
  await p.getByLabel("Screenshot text").fill("Pink Zebra");
  await p.getByText("Dismiss").click();
  await p.getByRole("searchbox").fill("Zebra");
  await expect(p.locator(".cards button")).toHaveCount(1);
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  p.on("dialog", (d) => d.accept());
  const download = p.waitForEvent("download");
  await p.getByText("Backup").click();
  const file = await (await download).path();
  await p.getByText("Fern Studio.png").click();
  await p.getByLabel("Delete").click();
  await expect(p.getByText("No matching screenshots")).toBeVisible();
  await p.locator("footer input").setInputFiles(file!);
  await expect(p.getByText("dismissed")).toBeVisible();
});
test("mixed upload requires confirmation", async ({ page: p }) => {
  await p.goto("/");
  await p.getByText("Add screenshots", { exact: true }).click();
  const buffer = await p.screenshot();
  await p.locator("dialog input").setInputFiles([
    { name: "valid.png", mimeType: "image/png", buffer },
    { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("bad") },
  ]);
  await expect(p.getByRole("dialog").getByRole("alert")).toContainText(
    "fake.png",
  );
  await expect(p.locator(".cards button")).toHaveCount(0);
  await p.getByText("Save to gallery").click();
  await expect(p.getByText("valid.png")).toBeVisible();
});

test("unsupported backup leaves the gallery intact", async ({ page: p }) => {
  await start(p);
  await p.keyboard.press("Escape");
  await p
    .locator("footer input")
    .setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"version":2,"shots":[]}'),
    });
  await expect(p.getByText(/unsupported backup/)).toBeVisible();
  await expect(p.locator(".cards button")).toHaveCount(4);
});
test("task and image survive restore to a fresh profile", async ({
  page: p,
  browser,
}) => {
  await start(p);
  await p.getByText("Confirm task").click();
  await p.getByText(/to revisit/).waitFor();
  p.on("dialog", (d) => d.accept());
  const download = p.waitForEvent("download");
  await p.getByText("Backup").click();
  const file = await (await download).path();
  const fresh = await browser.newPage();
  try {
    await fresh.goto("http://127.0.0.1:3000/");
    fresh.on("dialog", (d) => d.accept());
    await fresh.locator("footer input").setInputFiles(file!);
    await fresh.getByRole("button", { name: "Tasks", exact: true }).click();
    await fresh.getByText("Apply for internship").click();
    await expect(fresh.getByLabel("Deadline")).toHaveValue("2027-01-15");
    await expect(fresh.locator("dialog img")).toHaveJSProperty(
      "naturalWidth",
      1000,
    );
  } finally {
    await fresh.close();
  }
});
test("untrusted text is inert and cannot create tasks", async ({ page: p }) => {
  await start(p);
  await p
    .getByLabel("Screenshot text")
    .fill("<button>Send now</button> Apply by 15 Jan 2027");
  await p.getByText("Save edits").click();
  await p.getByRole("button", { name: "Tasks", exact: true }).click();
  await expect(p.getByText("No saved tasks")).toBeVisible();
  await p.getByRole("button", { name: "Gallery", exact: true }).click();
  await p.getByText("Fern Studio.png").click();
  await expect(p.getByRole("button", { name: "Send now" })).toHaveCount(0);
});
