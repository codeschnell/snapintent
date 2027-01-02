import { expect, test, type Page } from "@playwright/test";
import { statSync } from "node:fs";
import { join } from "node:path";

async function poster(page: Page, scale: number, lines: string[]) {
  const src = await page.evaluate(
    ({ scale, lines }) => {
      const canvas = document.createElement("canvas");
      canvas.width = 800 * scale;
      canvas.height = 400 * scale;
      const c = canvas.getContext("2d")!;
      c.scale(scale, scale);
      c.fillStyle = "white";
      c.fillRect(0, 0, 800, 400);
      c.fillStyle = "#17203a";
      c.font = "bold 44px Arial";
      lines.forEach((line, i) => c.fillText(line, 45, 100 + 85 * i));
      return canvas.toDataURL("image/png").split(",")[1];
    },
    { scale, lines },
  );
  return {
    name: "sample-" + scale + ".png",
    mimeType: "image/png",
    buffer: Buffer.from(src, "base64"),
  };
}
test("English OCR reads two sizes using only local assets and keeps corrections", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(90000);
  const unexpected: string[] = [];
  const requests: string[] = [];
  context.on("request", (request) => {
    const url = new URL(request.url());
    if (!/^https?:$/.test(url.protocol)) return;
    requests.push(url.pathname);
    // Cloudflare's Linux build can hash the same bundles differently.
    const hostedBundle =
      url.hostname.endsWith(".pages.dev") &&
      /^\/_next\/static\/(?:chunks\/[\w./-]+\.js|css\/[\da-f]+\.css)$/.test(
        url.pathname,
      );
    if (
      url.origin !== baseURL ||
      request.method() !== "GET" ||
      request.postDataBuffer() !== null ||
      url.search ||
      (!hostedBundle && !statSync(
        join("out", url.pathname === "/" ? "index.html" : url.pathname),
        { throwIfNoEntry: false },
      )?.isFile())
    )
      unexpected.push(request.method() + " " + url.origin + url.pathname);
  });
  page.on("websocket", () => unexpected.push("WebSocket"));
  await page.goto("/");
  const text = page.getByLabel("Screenshot text");
  for (const [scale, lines] of [
    [1, ["Fern Studio", "Design internship", "Apply by 15 Jan 2027"]],
    [4, ["Ink House", "Photography workshop", "Bring your camera"]],
  ] as const) {
    const file = await poster(page, scale, [...lines]);
    await page.getByText("Add screenshots", { exact: true }).click();
    await page.locator("dialog input[type=file]").setInputFiles(file);
    const save = page.getByText("Save to gallery");
    await expect(save).toBeEnabled();
    const elapsed = await save.evaluate(
      (button, name) =>
        new Promise<number>((resolve, reject) => {
          if (!(button instanceof HTMLButtonElement))
            throw Error("Expected a save button");
          const start = performance.now();
          const timeout = setTimeout(() => {
            observer.disconnect();
            reject(Error("No scanned card appeared"));
          }, 30000);
          const observer = new MutationObserver(() => {
            if (
              Array.from(
                document.querySelectorAll(".cards button:enabled b"),
              ).some((b) => b.textContent === name)
            ) {
              observer.disconnect();
              clearTimeout(timeout);
              resolve(Math.round(performance.now() - start));
            }
          });
          observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
          });
          button.click();
        }),
      file.name,
    );
    await page.getByText(file.name, { exact: true }).click();
    const actual = (await text.inputValue()).trim();
    console.log(
      JSON.stringify({
        width: 800 * scale,
        height: 400 * scale,
        bytes: file.buffer.length,
        elapsed,
        actual,
      }),
    );
    expect(actual.replace(/\s+/g, " ")).toBe(lines.join(" "));
    await text.fill(actual + "\nEdited locally");
    await page.getByText("Save edits").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.reload();
  await page.getByText("sample-4.png", { exact: true }).click();
  await expect(text).toHaveValue(/Edited locally/);
  console.log(
    JSON.stringify({
      httpRequests: requests.length,
      ocr: requests.filter((s) => s.startsWith("/ocr/")),
      unexpected,
    }),
  );
  expect(requests).toContain("/ocr/worker.min.js");
  expect(requests).toContain("/ocr/eng.traineddata.gz");
  expect(
    requests.some((s) =>
      /^\/ocr\/tesseract-core-(?:relaxedsimd-|simd-)?lstm\.wasm\.js$/.test(s),
    ),
  ).toBe(true);
  expect(unexpected).toEqual([]);
});

test("missing English data leaves a covered original and editable text, then a retry respects the user's choice", async ({
  page,
}) => {
  test.setTimeout(45000);
  const lang = "**/ocr/eng.traineddata.gz";
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(lang, async (route) => {
    await gate;
    await route.fulfill({ status: 503, body: "Unavailable" });
  });
  await page.goto("/");
  const file = await poster(page, 1, ["Fern Studio", "Design internship"]);
  await page.getByText("Add screenshots", { exact: true }).click();
  await page
    .locator("dialog input[type=file]")
    .setInputFiles([
      file,
      { ...file, name: "broken.png", buffer: file.buffer.subarray(0, 12) },
    ]);
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Cannot decode",
  );
  await page.getByText("Save to gallery").click();
  const card = page.locator(".cards button");
  try {
    await expect(page.getByRole("progressbar")).toBeVisible();
    await expect(page.locator(".scan-meter")).toContainText("Loading English");
    await expect(card).toBeDisabled();
    if (process.env.DAY10_DEMO)
      await page
        .locator(".scan-meter")
        .screenshot({ path: "evidence/screenshots/day-10-progress.png" });
  } finally {
    resume();
  }
  await expect(card).toContainText("Open to retry scan", { timeout: 10000 });
  await expect(card.locator("img")).toHaveCount(0);
  await card.click();
  const text = page.getByLabel("Screenshot text");
  const scan = page.getByRole("button", { name: "Scan text locally" });
  await expect(page.locator(".scan-note")).toContainText("enter text");
  await scan.click();
  await expect(page.locator(".scan-note")).toContainText("Scan failed", {
    timeout: 10000,
  });
  await text.fill("My manual correction");
  await page.getByText("Save edits").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.unroute(lang);
  await page.reload();
  await card.click();
  await expect(text).toHaveValue("My manual correction");
  const prompt = page.waitForEvent("dialog");
  await scan.click();
  const replacement = await prompt;
  expect(replacement.message()).toContain("Replace your current text");
  await replacement.dismiss();
  await expect(scan).toBeEnabled({ timeout: 15000 });
  await expect(text).toHaveValue("My manual correction");
  page.once("dialog", (d) => d.accept());
  await scan.click();
  await expect(text).toHaveValue(/Design internship/, { timeout: 15000 });
  await page.getByText("Save edits").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await card.click();
  await expect(text).toHaveValue(/Design internship/);
});
