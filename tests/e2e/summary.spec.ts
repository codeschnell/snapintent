import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("captions an untagged photo on device, caches it and saves corrections", async ({
  page: p,
  baseURL,
  context,
}) => {
  test.setTimeout(120000);
  const outside: string[] = [];
  let downloads = 0;
  context.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      (new URL(r.url()).origin !== baseURL || r.method() !== "GET")
    )
      outside.push(r.url());
    if (r.url().includes("/models/florence/")) downloads++;
  });
  await p.goto("/");
  await p.getByText("Add screenshots", { exact: true }).click();
  await p
    .locator("dialog input[type=file]")
    .setInputFiles({
      name: "sample.webp",
      mimeType: "image/webp",
      buffer: await readFile("public/samples/egret.webp"),
    });
  await p.getByText("Save to gallery").click();
  const card = p.locator(".cards button");
  await expect(card).toBeEnabled({ timeout: 25000 });
  expect(downloads).toBe(0);
  await card.click();
  const summary = p.locator(".insight");
  await expect(summary).toContainText(/bird.*(flying|sky)/i, {
    timeout: 60000,
  });
  expect(downloads).toBeGreaterThan(0);
  const count = downloads;
  await p.reload();
  await expect(card.locator(".excerpt")).toContainText(/bird.*(flying|sky)/i);
  await card.click();
  await summary.getByText("Edit summary").click();
  await p.getByLabel("Custom summary").fill("An egret in flight.");
  await p.getByText("Save edits").click();
  await expect(card.locator(".excerpt")).toHaveText("An egret in flight.");
  await p.reload();
  await card.click();
  await expect(summary).toContainText("An egret in flight.");
  await summary.getByText("Edit summary").click();
  await summary.getByText("Use automatic summary").click();
  await expect(summary).toContainText(/bird.*(flying|sky)/i);
  expect(downloads).toBe(count);
  expect(outside).toEqual([]);
});
