import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("recognizes untagged bird screenshots and ranks reference images locally", async ({
  page: p,
  baseURL,
  context,
}) => {
  test.setTimeout(90000);
  const remote: string[] = [];
  context.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      (new URL(r.url()).origin !== baseURL || r.method() !== "GET")
    )
      remote.push(r.url());
  });
  await p.goto("/");
  // Re-encode the image into a taller screenshot with no identifying text or metadata.
  const pixels = await p.evaluate(async () => {
    const img = await createImageBitmap(
      await (await fetch("/samples/kingfisher.webp")).blob(),
    );
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#19202d";
    ctx.fillRect(0, 0, 720, 1280);
    ctx.drawImage(img, 0, 325, 720, 432);
    return canvas.toDataURL().split(",")[1];
  });
  const reference = await readFile("public/samples/kingfisher.webp");
  const unrelated = await p.screenshot();
  await p.getByText("Add screenshots", { exact: true }).click();
  await p.locator("dialog input[type=file]").setInputFiles([
    {
      name: "one.png",
      mimeType: "image/png",
      buffer: Buffer.from(pixels, "base64"),
    },
    {
      name: "two.webp",
      mimeType: "image/webp",
      buffer: await readFile("public/samples/egret.webp"),
    },
    { name: "three.png", mimeType: "image/png", buffer: unrelated },
  ]);
  await p.getByText("Save to gallery").click();
  const cards = p.locator(".cards button");
  await expect(cards).toHaveCount(3);
  await expect(p.getByText(/Scanning locally/)).toHaveCount(0, {
    timeout: 45000,
  });
  await expect(p.getByText(/Analyzing images on this device/)).toHaveCount(0, {
    timeout: 30000,
  });
  await expect(p.getByText("Retry analysis")).toHaveCount(0);
  await p.getByRole("searchbox").fill("bird");
  await expect(cards).toHaveCount(2);
  await expect(
    cards.locator(".metadata small").filter({ hasText: /^bird$/i }),
  ).toHaveCount(0);
  await p.getByText("one.png").click();
  await expect(p.getByLabel("Photo tags")).toHaveValue("");
  await expect(p.locator(".visual-details")).toContainText("bird");
  await p.getByText("Find similar").click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("two.webp");
  await p.getByText("Clear image").click();
  const fileChooser = p.waitForEvent("filechooser");
  await p.getByText("Search by image", { exact: true }).click();
  await (
    await fileChooser
  ).setFiles({
    name: "example.webp",
    mimeType: "image/webp",
    buffer: reference,
  });
  await expect(p.getByText(/Closest matches first/)).toBeVisible();
  await expect(cards.first()).toContainText("one.png");
  await p.getByText("Clear image").click();
  await expect(cards).toHaveCount(3);
  await p.reload();
  await p.getByText("Ask SnapIntent", { exact: true }).click();
  await p
    .getByLabel("Ask about your screenshots")
    .fill("Show me photos with a bird");
  await p.getByLabel("Send question").click();
  await expect(p.locator(".matches button")).toHaveCount(2);
  await expect(
    p.locator(".matches .metadata small").filter({ hasText: /^bird$/i }),
  ).toHaveCount(0);
  expect(remote).toEqual([]);
});

test("older uploads are indexed on reopen after a failed worker, without changing manual tags", async ({
  page: p,
}) => {
  test.setTimeout(60000);
  await p.route("**/vision-worker.js", (route) => route.abort());
  await p.goto("/");
  await p.getByText("Add screenshots", { exact: true }).click();
  await p.locator("dialog input[type=file]").setInputFiles({
    name: "archive.webp",
    mimeType: "image/webp",
    buffer: await readFile("public/samples/hummingbird.webp"),
  });
  await p.getByText("Save to gallery").click();
  await expect(p.getByText("Retry analysis")).toBeVisible({ timeout: 15000 });
  await p.getByText("archive.webp").click({ timeout: 20000 });
  await p.getByLabel("Photo tags").fill("portfolio");
  await p.getByText("Save edits").click();
  await expect(p.locator(".cards")).toContainText("#portfolio");
  await p.unroute("**/vision-worker.js");
  await p.reload();
  await p.getByRole("searchbox").fill("#bird");
  await expect(p.locator(".cards button")).toContainText("#portfolio", {
    timeout: 30000,
  });
  await p.getByText("archive.webp").click();
  await expect(p.locator(".visual-details")).toContainText("bird");
  await expect(p.getByLabel("Photo tags")).toHaveValue("portfolio");
});
