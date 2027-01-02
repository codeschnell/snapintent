import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("serves the exported HTML and required worker assets from loopback", async ({
  request,
}) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  expect(await response.text()).toBe(await readFile("out/index.html", "utf8"));
  for (const file of [
    "ocr/worker.min.js",
    "ocr/eng.traineddata.gz",
    "ocr/tesseract-core-lstm.wasm.js",
    "ocr/tesseract-core-simd-lstm.wasm.js",
    "ocr/tesseract-core-relaxedsimd-lstm.wasm.js",
    "vision-worker.js",
    "semantic-worker.mjs",
    "caption-worker.mjs",
    "image-pixels.mjs",
    "vision/ort-wasm-simd-threaded.wasm",
    "models/tinyclip/clip-3.bin",
    "models/florence/decoder_model_merged-4.bin",
  ]) {
    const asset = await request.head("/" + file);
    expect(asset.status(), file).toBe(200);
    expect(Number(asset.headers()["content-length"]), file).toBeGreaterThan(0);
  }
});

for (const width of [1280, 375]) {
  test(
    "keyboard navigation and dialog focus at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const key = (key: string) => page.keyboard.press(key);
      await page.goto("/");
      await expect(button("Load sample gallery")).toBeVisible();
      for (const label of [
        "Gallery",
        "Favorites",
        "New folder",
        "Tasks",
        "Forgotten Gems",
      ]) {
        await key("Tab");
        await expect(button(label)).toBeFocused();
        await expect(button(label)).toHaveCSS("outline-style", "solid");
        if (["Tasks", "Forgotten Gems", "Favorites"].includes(label)) {
          await key("Enter");
          await expect(
            page.getByRole("heading", { name: label, exact: true }),
          ).toBeVisible();
        }
      }
      await key("Tab");
      await expect(page.getByLabel("Theme")).toBeFocused();
      await key("Tab");
      await expect(button("Add screenshots")).toBeFocused();
      await key("Tab");
      await expect(page.getByRole("searchbox")).toBeFocused();
      await key("Tab");
      await expect(button("Ask SnapIntent")).toBeFocused();
      await key("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAccessibleName("Ask SnapIntent");
      await expect(button("Close")).toBeFocused();
      await key("Tab");
      await expect(dialog.locator(":focus")).toHaveCount(1);
      await key("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(button("Ask SnapIntent")).toBeFocused();
      await key("Shift+Tab");
      await expect(page.getByRole("searchbox")).toBeFocused();
      await key("Shift+Tab");
      await expect(button("Add screenshots")).toBeFocused();
      await key("Space");
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAccessibleName("Add screenshots");
      await key("Escape");
      await expect(button("Add screenshots")).toBeFocused();
      await key("Tab");
      await expect(page.getByRole("searchbox")).toBeFocused();
      await key("Shift+Tab");
      await expect(button("Add screenshots")).toBeFocused();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    },
  );
}
