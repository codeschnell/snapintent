import { test, expect, type Page } from "@playwright/test";
import { dayTwoAlbum } from "../../scripts/day-02-album.mjs";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const card = (p: Page, name: string) =>
  p.locator(".cards button").filter({ hasText: name });
const closed = async (p: Page) => expect(p.getByRole("dialog")).toHaveCount(0);
async function create(p: Page, name: string, due: string, hidden = false) {
  await card(p, name).click();
  if (hidden) await p.getByLabel("Preview privacy").selectOption("hide");
  await button(p, "Add task").click();
  await p.getByLabel("Task title").fill("Review " + name);
  await p.getByLabel("Deadline").fill(due);
  await button(p, "Create task").click();
  await closed(p);
}
test.describe("local calendar across the spring clock change", () => {
  test.use({ timezoneId: "America/New_York" });
  test("show one reason per screenshot, separate covered items, and refresh after review", async ({
    page: p,
  }) => {
    const at = async (time: string) =>
      p.clock.setFixedTime(new Date("2027-03-" + time));
    await at("01T23:58:00-05:00");
    await p.goto("/");
    await button(p, "Load sample gallery").click();
    await expect(p.locator(".cards button")).toHaveCount(7);
    await create(p, "Fern Studio", "2027-03-14");
    await create(p, "Daybreak Audio", "2027-03-18");
    await create(p, "Ink House", "2027-03-15");
    await create(p, "Egret", "2027-03-11", true);
    await at("08T23:59:00-05:00");
    await create(p, "Python", "");
    await at("14T23:59:00-04:00");
    await card(p, "Kingfisher").click();
    await expect(p.getByRole("dialog")).toBeVisible();
    await p.keyboard.press("Escape");
    await closed(p);
    await button(p, "Forgotten Gems").click();
    const cards = p.locator(".cards button");
    await expect(cards).toHaveCount(4);
    await expect(card(p, "Python")).toHaveCount(0);
    await expect(card(p, "Hummingbird")).toHaveCount(0);
    await at("15T00:01:00-04:00");
    await p.reload();
    await p.getByText("6 to revisit").click();
    await expect(cards).toHaveCount(6);
    await expect(p.locator(".result-section")).toHaveText([
      "Overdue",
      "Due soon",
      "Still pending",
      "Worth another look",
      "Hidden screenshots",
    ]);
    await expect(cards).toContainText([
      /Fern Studio.*Overdue/,
      /Ink House.*Due today/,
      /Daybreak Audio.*Due in 3d/,
      /Python.*Pending for 7/,
      /Hummingbird.*Unopened for 14/,
      /Hidden screenshot/,
    ]);
    await expect(cards.first().locator(".excerpt")).toHaveText(
      "Task · Review Fern Studio",
    );
    await expect(cards.last().locator("img,time,.gem-reason")).toHaveCount(0);
    await expect(p.locator("main")).not.toContainText(/Egret|2027-03-11/);
    await expect(card(p, "Kingfisher")).toHaveCount(0);
    if (process.env.GEMS_CAPTURE) {
      await expect(p.locator(".cards [data-state=Ready]")).toHaveCount(5);
      await p.screenshot({
        path: "evidence/screenshots/day-14-gems.png",
        fullPage: true,
      });
    }
    await p.setViewportSize({ width: 375, height: 820 });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
    await card(p, "Hummingbird").click();
    await expect(p.getByRole("dialog")).toBeVisible();
    await p.keyboard.press("Escape");
    await expect(cards).toHaveCount(5);
    await expect(cards.last()).toBeFocused();
    for (const [name, action] of [
      ["Fern Studio", "Complete"],
      ["Ink House", "Dismiss"],
    ]) {
      await card(p, name).click();
      await button(p, "Manage task").click();
      await button(p, action).click();
      await closed(p);
      await expect(card(p, name)).toHaveCount(0);
    }
    await p.reload();
    await p.getByText("3 to revisit").click();
    await expect(cards).toHaveCount(3);
    await expect(p.getByRole("heading", { name: "Overdue" })).toHaveCount(0);
  });
});

test("MVP walkthrough from a synthetic upload through chat to a finished reminder", async ({
  page: p,
  baseURL,
}) => {
  const outside: string[] = [];
  p.on("request", (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== baseURL)
      outside.push(r.url());
  });
  await p.clock.setFixedTime(new Date(2027, 1, 15, 12));
  await p.goto("/");
  await button(p, "Add screenshots").click();
  await p
    .locator("dialog input[type=file]")
    .setInputFiles((await dayTwoAlbum())[6]);
  await button(p, "Save to gallery").click();
  await expect(p.locator('.cards [data-state="Ready"]')).toHaveCount(1, {
    timeout: 30000,
  });
  await p.getByLabel("Search field").selectOption("text");
  await p.getByRole("searchbox").fill("North Per");
  await p.getByRole("searchbox").press("Enter");
  await p.locator(".matches button").click();
  const text = p.getByLabel("Screenshot text");
  await expect(text).toHaveValue(/18 Feb 2027/);
  await text.fill(
    "North Pier\nDesign internship\nApply by 18 Feb 2027\nPortfolio required",
  );
  await button(p, "Add task").click();
  await expect(p.getByLabel("Deadline")).toHaveValue("2027-02-18");
  await button(p, "Create task").click();
  await expect(p.getByRole("dialog", { name: "Add a task" })).toHaveCount(0);
  await p.keyboard.press("Escape");
  await p.reload();
  await p.getByText("1 to revisit").click();
  await card(p, "Due in 3d").click();
  await expect(text).toHaveValue(/Portfolio required/);
  await button(p, "Manage task").click();
  await button(p, "Complete").click();
  await expect(p.getByText("All caught up")).toBeVisible();
  await button(p, "Gallery").click();
  await expect(card(p, "IMG_07.png")).toHaveCount(1);
  expect(outside).toEqual([]);
});
