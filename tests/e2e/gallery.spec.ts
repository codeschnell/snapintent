import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

for (const width of [1280, 375]) {
  test(
    "gallery order, refresh, keyboard focus and deletion at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 860 });
      await page.clock.setFixedTime(new Date(2026, 11, 31, 12));
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const cards = page.locator(".cards button");
      const dialog = page.getByRole("dialog", { name: "Review screenshot" });
      const order = page.getByRole("combobox", { name: "Order" });
      const key = (key: string) => page.keyboard.press(key);
      const fits = async () =>
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      await page.goto("/");
      await expect(page.getByText("Start your gallery")).toBeVisible();
      await button("Load sample gallery").click();
      await expect(cards).toHaveCount(7);
      await expect(cards.first()).toContainText("Fern Studio.png");
      await expect(cards.last()).toContainText("Egret.webp");
      await order.selectOption({ label: "Oldest first" });
      await expect(cards.first()).toContainText("Egret.webp");
      await expect(cards.last()).toContainText("Fern Studio.png");
      const timestamps = await page
        .locator(".cards time")
        .evaluateAll((nodes) =>
          nodes.map((n) => Date.parse(n.getAttribute("datetime")!)),
        );
      expect(timestamps).toHaveLength(7);
      expect(timestamps).toEqual([...timestamps].sort((a, b) => a - b));
      await order.selectOption({ label: "Newest first" });
      await expect(cards.first()).toContainText("Fern Studio.png");
      await page.reload();
      await expect(cards).toHaveCount(7);
      await expect(page.locator('.cards [data-state="Ready"]')).toHaveCount(7, {
        timeout: 20000,
      });
      await fits();
      const layout = await cards.evaluateAll((items) =>
        items.slice(0, 2).map((el) => el.getBoundingClientRect().top),
      );
      expect(layout[0] === layout[1]).toBe(width === 1280);
      if (process.env.DAY9_DEMO && width === 1280)
        await page.screenshot({
          path: "evidence/screenshots/day-09-gallery.png",
          fullPage: true,
        });
      await cards.first().focus();
      await key("Enter");
      await expect(button("Close")).toBeFocused();
      await expect(dialog.locator(".file-info")).toContainText(
        "Fern Studio.png",
      );
      await expect(dialog.locator(".file-info")).toContainText("PNG");
      await expect(dialog.locator("img")).toHaveJSProperty(
        "naturalWidth",
        1000,
      );
      await key("Tab");
      await expect(
        dialog.getByRole("checkbox", { name: "Favorite Fern Studio.png" }),
      ).toBeFocused();
      await key("Shift+Tab");
      await expect(button("Close")).toBeFocused();
      await key("Escape");
      await expect(cards.first()).toBeFocused();
      await key("Space");
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
        true,
      );
      if (process.env.DAY9_DEMO && width === 375)
        await page.screenshot({
          path: "evidence/screenshots/day-09-details.png",
        });
      page.once("dialog", (d) => d.dismiss());
      await button("Delete").click();
      await expect(dialog).toBeVisible();
      await expect(cards).toHaveCount(7);
      await button("Close").click();
      await expect(cards.first()).toBeFocused();
      await key("Enter");
      page.once("dialog", (d) => d.accept());
      await button("Delete").click();
      await expect(cards).toHaveCount(6);
      await expect(cards.first()).toContainText("Daybreak Audio.png");
      await expect(cards.first()).toBeFocused();
      await page.reload();
      await expect(cards).toHaveCount(6);
      await expect(page.locator(".cards")).not.toContainText("Fern Studio.png");
      await fits();
      if (process.env.DAY9_DEMO && width === 1280)
        await page
          .locator(".cards")
          .screenshot({ path: "evidence/screenshots/day-09-after.png" });
    },
  );
}

test("a scan in progress stays covered and deleting the last image restores the empty gallery", async ({
  page,
}) => {
  let resume!: () => void;
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route("**/ocr/worker.min.js", async (route) => {
    await paused;
    await route.continue();
  });
  await page.goto("/");
  const add = page.getByRole("button", { name: "Add screenshots" });
  await add.click();
  await page.locator("dialog input[type=file]").setInputFiles({
    name: "private.webp",
    mimeType: "image/webp",
    buffer: await readFile("public/samples/egret.webp"),
  });
  await page.getByText("Save to gallery").click();
  const card = page.locator(".cards button");
  try {
    await expect(card).toContainText("Scanning locally");
    await expect(card).toBeDisabled();
    await expect(card).not.toContainText("private.webp");
    await expect(card.locator("img,time")).toHaveCount(0);
  } finally {
    resume();
  }
  await expect(card).toContainText("Ready", { timeout: 20000 });
  await card.click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Start your gallery")).toBeVisible();
  await expect(add).toBeFocused();
  await page.reload();
  await expect(page.getByText("Start your gallery")).toBeVisible();
});
