// Run against an existing export at localhost:3000. Only disposable profiles
// are used. The wireframes are separate from the production application.
import { chromium, expect } from "@playwright/test";
import { fileURLToPath } from "node:url";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
async function checkWireframes(width) {
  const page = await browser.newPage({ viewport: { width, height: 820 } });
  const requests = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("file:")) requests.push(r.url());
  });
  await page.goto(
    new URL("../docs/03-design/wireframes.html", import.meta.url).href,
  );
  const go = async (name) => {
    await page.getByRole("button", { name, exact: true }).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  };
  for (const name of [
    "Cancel",
    "Select samples",
    "Save to gallery",
    "Review screenshot",
    "Add task",
    "Cancel",
    "Add task",
  ])
    await go(name);
  if (width === 1280 && process.argv.includes("--preview"))
    await page.screenshot({
      path: fileURLToPath(
        new URL("../docs/03-design/preview.png", import.meta.url),
      ),
      fullPage: true,
    });
  await go("Create task");
  await go("Check Forgotten Gems");
  await expect(page.getByText("Due in 2d")).toBeVisible();
  await go("Complete");
  await expect(page.getByText("All caught up")).toBeVisible();
  for (const name of [
    "Details",
    "Manage task",
    "Remove task",
    "Back to gallery",
  ])
    await go(name);
  await expect(page.getByText("Fern Studio.png")).toBeVisible();
  await go("Private payment");
  await go("Save to gallery");
  for (const i of [0, 1]) {
    await expect(page.locator(".cover")).toHaveCount(2);
    await expect(page.locator("body")).not.toContainText(
      /Cobalt|Pine|37,500|41,800/,
    );
    await page.locator(".cover").nth(i).click();
    await expect(page.locator(".receipt")).toContainText(
      i ? "41,800" : "37,500",
    );
    await go("Close and cover");
  }
  await expect(page.locator(".cover")).toHaveCount(2);
  expect(requests).toEqual([]);
  await page.close();
  console.log(
    width,
    "px · both wireframe paths passed with no external requests",
  );
}
async function checkStorage() {
  const url = "http://localhost:3000/";
  const page = await browser.newPage();
  await page.clock.setFixedTime(new Date(2027, 0, 13, 12));
  const go = (name) => page.getByRole("button", { name, exact: true }).click();
  await page.goto(url);
  await go("Load sample gallery");
  await page.getByText("Fern Studio.png").click();
  await go("Add task");
  await expect(page.getByLabel("Deadline")).toHaveValue("2027-01-15");
  await go("Create task");
  await page.reload();
  await go("Forgotten Gems");
  await expect(page.getByText("Due in 2d", { exact: false })).toBeVisible();
  const separate = await browser.newPage();
  await separate.goto(url);
  await expect(separate.getByText("Start your gallery")).toBeVisible();
  await separate.close();
  await page.goto("http://127.0.0.1:3000/");
  await expect(page.getByText("Start your gallery")).toBeVisible();
  await page.goto(url);
  await expect(page.locator(".cards button")).toHaveCount(7);
  await page.getByText("Fern Studio.png").click();
  page.once("dialog", (d) => d.accept());
  await go("Delete");
  await expect(page.locator(".cards button")).toHaveCount(6);
  await page.reload();
  await go("Tasks");
  await expect(page.getByText("No saved tasks")).toBeVisible();
  await page.close();
  console.log(
    "Export · refresh, two-day deadline, profile and origin isolation, screenshot and task deletion passed",
  );
}
try {
  await checkWireframes(1280);
  await checkWireframes(375);
  await checkStorage();
} finally {
  await browser.close();
}
