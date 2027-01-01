import { test, expect } from "@playwright/test";

for (const width of [1280, 375]) {
  test(
    "theme follows the device or a saved preference at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 860 });
      await page.emulateMedia({ colorScheme: "light" });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/");
      const theme = page.getByRole("combobox", { name: "Theme" });
      const root = page.locator("html");
      await expect(theme).toHaveValue("system");
      await expect(root).toHaveCSS("background-color", "rgb(248, 248, 252)");
      await page.emulateMedia({ colorScheme: "dark" });
      await expect(root).toHaveCSS("background-color", "rgb(16, 17, 27)");
      await theme.selectOption("light");
      await page.reload();
      await expect(theme).toHaveValue("light");
      await expect(root).toHaveCSS("background-color", "rgb(248, 248, 252)");
      await theme.selectOption("dark");
      await page.emulateMedia({ colorScheme: "light" });
      await page.getByText("Load sample gallery").click();
      await expect(page.locator(".cards button")).toHaveCount(7);
      await page.reload();
      await expect(theme).toHaveValue("dark");
      await expect(theme).toBeInViewport();
      await expect(root).toHaveCSS("background-color", "rgb(16, 17, 27)");
      const surface = "rgb(28, 30, 45)";
      await expect(page.locator(".cards button").first()).toHaveCSS(
        "background-color",
        surface,
      );
      await expect(page.locator(".cards img").first()).toHaveCSS(
        "filter",
        "none",
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (process.env.THEME_CAPTURE) {
        await expect(page.locator(".cards [data-state=Ready]")).toHaveCount(7, {
          timeout: 20000,
        });
        await page.screenshot({
          path: "evidence/screenshots/day-17-dark-" + width + ".png",
        });
      }
      await page.getByText("Fern Studio.png", { exact: true }).click();
      await expect(page.getByRole("dialog")).toHaveCSS(
        "background-color",
        surface,
      );
      await expect(page.getByLabel("Screenshot text")).toHaveCSS(
        "background-color",
        surface,
      );
      await page.keyboard.press("Escape");
      await page.getByText("Ask SnapIntent", { exact: true }).click();
      await expect(page.getByRole("dialog")).toHaveCSS(
        "background-color",
        surface,
      );
      await page.keyboard.press("Escape");
      await theme.selectOption("system");
      await page.reload();
      await expect(theme).toHaveValue("system");
      await expect(root).toHaveCSS("background-color", "rgb(248, 248, 252)");
      expect(errors).toEqual([]);
    },
  );
}
test("a blocked preference store leaves the current theme usable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await page.getByLabel("Theme").selectOption("dark");
  await expect(page.getByText("Theme applies until reload.")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS(
    "background-color",
    "rgb(16, 17, 27)",
  );
});
