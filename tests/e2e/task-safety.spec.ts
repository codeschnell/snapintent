import { expect, test, type Page } from "@playwright/test";
import type { Shot } from "../../src/lib/rules";

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const openPoster = (p: Page) =>
  p.getByText("Fern Studio.png", { exact: true }).click();
async function start(p: Page) {
  await p.goto("/");
  await p.getByText("Load sample gallery").click();
  await openPoster(p);
  await button(p, "Add task").click();
}
async function save(p: Page, action: string) {
  await button(p, action).click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
}
async function reopen(p: Page, status: string) {
  await p.reload();
  await openPoster(p);
  await button(p, "Manage task").click();
  await expect(p.getByText("Task status · " + status)).toBeVisible();
}

test("optional dates and closed task edits persist until explicit reopen", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 375, height: 800 });
  await start(p);
  await p.keyboard.press("Escape");
  await expect(button(p, "Add task")).toBeFocused();
  await p.keyboard.press("Space");
  const title = p.getByLabel("Task title");
  await title.focus();
  await p.keyboard.press("Shift+Tab");
  await expect(button(p, "Start blank")).toBeFocused();
  await p.keyboard.press("Tab");
  await expect(title).toBeFocused();
  await title.fill("  ");
  await button(p, "Create task").click();
  await expect(p.getByText("Enter a task title first.")).toBeVisible();
  await title.fill("Check portfolio");
  const date = p.getByLabel("Deadline");
  await date.fill("");
  await save(p, "Create task");
  await reopen(p, "pending");
  await expect(date).toHaveValue("");
  for (const [action, status] of [
    ["Complete", "completed"],
    ["Dismiss", "dismissed"],
  ]) {
    await save(p, action);
    await reopen(p, status);
    await title.fill("Portfolio " + status);
    await date.fill("2028-02-29");
    await save(p, "Save without reopening");
    await reopen(p, status);
    await expect(title).toHaveValue("Portfolio " + status);
    await expect(date).toHaveValue("2028-02-29");
    await button(p, "Cancel").click();
    await expect(button(p, "Manage task")).toBeFocused();
    await p.keyboard.press("Enter");
    await save(p, "Reopen task");
    await reopen(p, "pending");
  }
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("a stale tab cannot overwrite another tab's task or partially save its screenshot edits", async ({
  page: p,
  context,
}) => {
  await start(p);
  await save(p, "Create task");
  await reopen(p, "pending");
  const other = await context.newPage();
  await other.goto("/");
  await openPoster(other);
  await other.getByLabel("Screenshot text").fill("Unsaved changes");
  await button(other, "Manage task").click();
  await other.getByLabel("Task title").fill("Old tab draft");
  await save(p, "Complete");
  await button(other, "Update task").click();
  await expect(other.getByRole("dialog").getByRole("alert")).toContainText(
    "changed in another tab",
  );
  await expect(other.getByLabel("Task title")).toHaveValue("Old tab draft");
  await reopen(other, "completed");
  await expect(other.getByLabel("Task title")).toHaveValue(
    "Apply for internship",
  );
  await button(other, "Cancel").click();
  await expect(other.getByLabel("Screenshot text")).toHaveValue(/Fern Studio/);
});

test("storage failure retains a draft and allows retry", async ({
  page: p,
}) => {
  await start(p);
  await p.getByLabel("Task title").fill("Prepare portfolio");
  await p.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value: Shot, key?: IDBValidKey) {
      if (this.name === "shots" && value.status === "pending") {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Task write rejected", "QuotaExceededError");
      }
      return put.call(this, value, key);
    };
  });
  await button(p, "Create task").click();
  await expect(p.getByRole("dialog").getByRole("alert")).toContainText(
    "Browser storage is full",
  );
  await expect(p.getByLabel("Task title")).toHaveValue("Prepare portfolio");
  await save(p, "Create task");
  await reopen(p, "pending");
  await expect(p.getByLabel("Task title")).toHaveValue("Prepare portfolio");
});
