import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("drop a mixed batch, review previews and save only valid images", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1240, height: 980 });
  await page.goto("/");
  await expect(page.getByText("Load sample gallery")).toBeVisible();
  const transfer = await page.evaluateHandle(async () => {
    const data = new DataTransfer();
    for (const [name, format] of [
      ["kingfisher", "png"],
      ["egret", "jpeg"],
      ["hummingbird", "webp"],
    ]) {
      const image = await createImageBitmap(
        await (await fetch("/samples/" + name + ".webp")).blob(),
      );
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 288;
      canvas.getContext("2d")!.drawImage(image, 0, 0, 480, 288);
      image.close();
      const type = "image/" + format;
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), type),
      );
      data.items.add(new File([blob], name + "." + format, { type }));
    }
    data.items.add(
      new File(["not an image"], "renamed.png", { type: "image/png" }),
    );
    data.items.add(
      new File([new Uint8Array(10 * 1024 ** 2 + 1)], "large.jpeg", {
        type: "image/jpeg",
      }),
    );
    return data;
  });
  await page.locator("main").dispatchEvent("drop", { dataTransfer: transfer });
  await transfer.dispose();
  const dialog = page.getByRole("dialog");
  const warning = dialog.getByRole("alert");
  await expect(warning).toContainText("renamed.png — File contents");
  await expect(warning).toContainText("large.jpeg — Too large");
  await expect(warning).toContainText("10 MiB");
  await expect(dialog.locator("img")).toHaveCount(0);
  await dialog.getByText("Preview selected images").click();
  await expect(dialog.locator("img")).toHaveCount(3);
  for (const name of ["kingfisher.png", "egret.jpeg", "hummingbird.webp"])
    await expect(dialog.getByAltText(name)).toHaveJSProperty(
      "naturalWidth",
      480,
    );
  const cards = page.locator(".cards button");
  await expect(cards).toHaveCount(0);
  if (process.env.DAY7_DEMO)
    await dialog.screenshot({ path: "evidence/screenshots/day-07-batch.png" });
  await dialog.getByText("Save to gallery").click();
  await expect(cards).toHaveCount(3);
  await expect(page.locator(".cards button:disabled")).toHaveCount(0, {
    timeout: 35000,
  });
  await expect(page.locator(".cards img")).toHaveCount(3);
  await expect(page.locator(".cards")).not.toContainText(/renamed|large.jpeg/);
  if (process.env.DAY7_DEMO)
    await page
      .locator(".cards")
      .screenshot({ path: "evidence/screenshots/day-07-saved.png" });
  await page.reload();
  await expect(cards).toHaveCount(3);
});

test("mobile picker supports cancel, retry, removal and direct folder uploads", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByText("New folder").click();
  await page.getByLabel("Folder name").fill("Flight");
  await page.getByText("Create folder").click();
  await expect(page.getByText("This folder is empty")).toBeVisible();
  const open = page.getByText("Add screenshots", { exact: true });
  await open.click();
  const dialog = page.getByRole("dialog");
  const input = dialog.locator("input[type=file]");
  const save = dialog.getByText("Save to Flight");
  const file = {
    name: "bird.webp",
    mimeType: "image/webp",
    buffer: await readFile("public/samples/egret.webp"),
  };
  await input.setInputFiles([]);
  await expect(save).toBeDisabled();
  await input.setInputFiles([
    { ...file, name: "broken.webp", buffer: file.buffer.subarray(0, 12) },
    { ...file, name: "empty.webp", buffer: Buffer.alloc(0) },
    { ...file, name: "note.txt", mimeType: "text/plain" },
  ]);
  await expect(dialog.getByRole("alert")).toContainText("Cannot decode");
  await expect(dialog.getByRole("alert")).toContainText("Empty file");
  await expect(dialog.getByRole("alert")).toContainText("Unsupported format");
  await expect(save).toBeDisabled();
  await input.setInputFiles(file);
  await dialog.getByText("Preview selected images").click();
  await expect(dialog.getByAltText(file.name)).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await input.dispatchEvent("cancel");
  await expect(dialog.getByAltText(file.name)).toBeVisible();
  await dialog.getByText("Cancel", { exact: true }).click();
  await expect(page.locator(".cards button")).toHaveCount(0);
  await open.click();
  await expect(save).toBeDisabled();
  await input.setInputFiles([file, { ...file, name: "other.webp" }]);
  await dialog.getByText("Preview selected images").click();
  await dialog.getByLabel("Remove other.webp").click();
  await expect(dialog.locator("img")).toHaveCount(1);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await save.click();
  await expect(page.locator(".cards button")).toHaveCount(1);
  await expect(page.locator(".cards button")).toContainText(file.name, {
    timeout: 20000,
  });
  await page.reload();
  await page.getByRole("button", { name: "Folder Flight" }).click();
  await expect(page.locator(".cards button")).toHaveCount(1);
});
