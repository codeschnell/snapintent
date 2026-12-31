import { expect, test } from "@playwright/test";
import { dayTwoAlbum } from "../../scripts/day-02-album.mjs";

test("repeat Day 2 with 12 synthetic images and misspelled company names", async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.goto("/");
  await page.getByText("Load sample gallery").waitFor();
  await page.getByText("Add screenshots", { exact: true }).click();
  await page
    .locator("dialog input[type=file]")
    .setInputFiles(await dayTwoAlbum());
  await page.getByText("Save to gallery").click();
  const cards = page.locator(".cards button");
  await expect(page.locator('.cards [data-state="Ready"]')).toHaveCount(12, {
    timeout: 60000,
  });
  for (const [query, file, date] of [
    ["North Per", "IMG_07.png", "18 Feb 2027"],
    ["Cedr Lab", "IMG_12.png", "28 Feb 2027"],
  ]) {
    await page.reload();
    await expect(cards).toHaveCount(12);
    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.getByRole("searchbox");
    await expect(input).toHaveValue("");
    const start = await page.evaluate(() => performance.now());
    await page.getByLabel("Search field").selectOption("text");
    await input.fill(query);
    const target = cards.filter({ hasText: /design internship/i });
    await expect(target).toHaveCount(1);
    const matches = await cards.count();
    await target.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator(".file-info")).toContainText(file);
    await expect(dialog.getByLabel("Screenshot text")).toHaveValue(
      new RegExp("Apply by " + date, "i"),
    );
    const elapsed = (await page.evaluate(() => performance.now())) - start;
    expect(elapsed).toBeLessThan(90000);
    console.log(
      JSON.stringify({
        query,
        matches,
        file,
        date,
        elapsedMs: Math.round(elapsed),
      }),
    );
    await page.keyboard.press("Escape");
  }
});

test("gallery and chat share field and category filters and refresh after edits and deletion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByText("Load sample gallery").click();
  const cards = page.locator(".cards button");
  await expect(cards).toHaveCount(7);
  const field = page.locator("main").getByLabel("Search field");
  const query = page.getByRole("searchbox");
  const category = page.getByLabel("Category filter");
  await field.selectOption("intent");
  await query.fill("COMPARE PRICES");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Daybreak Audio");
  await category.selectOption("Career");
  await expect(page.getByText("No matching screenshots")).toBeVisible();
  await page.getByText("Clear search", { exact: true }).click();
  await expect(cards).toHaveCount(7);
  await expect(field).toHaveValue("all");
  await field.selectOption("text");
  await category.selectOption("Career");
  await query.fill("fErN sTdiO");
  await expect(cards).toHaveCount(1);
  await cards.click();
  await page
    .getByLabel("Screenshot text")
    .fill("Juniper Atelier\nDesign internship");
  await page.getByText("Save edits").click();
  await expect(page.getByText("No matching screenshots")).toBeVisible();
  await query.fill("JUNIPER");
  await expect(cards).toHaveCount(1);
  await query.press("Enter");
  const chat = page.getByRole("dialog", { name: "Ask SnapIntent" });
  await expect(chat.getByLabel("Search field")).toHaveValue("text");
  await expect(chat.getByText("Clear filter · Career")).toBeVisible();
  await expect(chat.locator(".matches button")).toHaveCount(1);
  await chat.locator(".matches button").click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(chat.getByText(/No matches yet/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(cards).toHaveCount(0);
  await page.reload();
  await field.selectOption("name");
  await query.fill("fern studio.png");
  await expect(page.getByText("No matching screenshots")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
