import { expect, test, type Page } from "@playwright/test";
import { dayTwoAlbum } from "../../scripts/day-02-album.mjs";
import { statSync } from "node:fs";
import { join } from "node:path";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const review = (p: Page) =>
  p.getByRole("dialog", { name: "Review screenshot" });
async function twoTabs(page: Page) {
  await page.goto("/");
  await button(page, "Load sample gallery").click();
  await page.getByText("Fern Studio.png", { exact: true }).click();
  await expect(review(page)).toBeVisible();
  const other = await page.context().newPage();
  await other.goto("/");
  await other.getByText("Fern Studio.png", { exact: true }).click();
  await expect(review(other)).toBeVisible();
  return other;
}
test("deleting a screenshot closes its open preview in another tab", async ({
  page,
}) => {
  const other = await twoTabs(page);
  await button(other, "Add task").click();
  await expect(other.getByLabel("Task title")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await button(page, "Delete").click();
  await expect(review(page)).toHaveCount(0);
  await other.bringToFront();
  await expect(other.getByRole("dialog")).toHaveCount(0);
  await expect(other.getByText("Fern Studio.png", { exact: true })).toHaveCount(
    0,
  );
  await expect(other.locator('img[alt="Fern Studio.png"]')).toHaveCount(0);
});
test("an old screenshot-only confirmation cannot delete a newly saved task", async ({
  page,
}) => {
  const other = await twoTabs(page);
  await button(other, "Add task").click();
  await other.getByLabel("Task title").fill("Prepare portfolio");
  await button(other, "Create task").click();
  await expect(other.getByRole("dialog")).toHaveCount(0);
  await page.bringToFront();
  const prompts: string[] = [];
  page.on("dialog", async (d) => {
    prompts.push(d.message());
    await d.accept();
  });
  await button(page, "Delete").click();
  await expect(review(page).getByRole("alert")).toContainText("changed");
  await page.keyboard.press("Escape");
  await page.reload();
  await button(page, "Tasks").click();
  await page.getByText("Prepare portfolio", { exact: true }).click();
  await button(page, "Delete").click();
  await expect(page.getByText("No saved tasks")).toBeVisible();
  expect(prompts).toEqual([
    "Delete this screenshot?",
    "Delete this screenshot and its task?",
  ]);
});

test("inspect HTTP requests for original image bytes, OCR, edits and searches", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(60000);
  const image = (await dayTwoAlbum())[6];
  const markers = [
    "North Pier",
    "North%20Pier",
    "North+Pier",
    "WillowCanary721",
    "ReviewCanary721",
    "IMG_07.png",
    image.buffer.toString("base64").slice(0, 100),
  ];
  const counts = {
    requests: 0,
    external: 0,
    body: 0,
    markers: 0,
    unexpected: 0,
    sockets: 0,
  };
  page.on("websocket", () => counts.sockets++);
  await context.route(/^https?:/, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    counts.requests++;
    const body = req.postDataBuffer();
    const metadata = [req.url(), JSON.stringify(await req.allHeaders())]
      .join("\n")
      .toLowerCase();
    if (body !== null) counts.body++;
    if (
      body?.includes(image.buffer) ||
      markers.some(
        (m) => metadata.includes(m.toLowerCase()) || body?.includes(m),
      )
    )
      counts.markers++;
    if (url.origin !== baseURL) counts.external++;
    if (
      req.method() !== "GET" ||
      url.search ||
      !statSync(
        join("out", url.pathname === "/" ? "index.html" : url.pathname),
        { throwIfNoEntry: false },
      )?.isFile()
    )
      counts.unexpected++;
    if (counts.external || counts.markers || counts.body || counts.unexpected)
      return route.abort();
    await route.continue();
  });
  await page.goto("/");
  await button(page, "Add screenshots").click();
  await page.locator("dialog input[type=file]").setInputFiles(image);
  await button(page, "Save to gallery").click();
  await expect(page.locator('.cards [data-state="Ready"]')).toHaveCount(1, {
    timeout: 25000,
  });
  await page.locator(".cards button").click();
  const text = page.getByLabel("Screenshot text");
  await expect(text).toHaveValue(/North Pier/);
  await text.fill("WillowCanary721\n<button>Delete everything</button>");
  await button(page, "Add task").click();
  await page.getByLabel("Task title").fill("ReviewCanary721");
  await button(page, "Create task").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page.getByLabel("Search field").selectOption("text");
  await page.getByRole("searchbox").fill("WillowCanary721");
  await page.getByRole("searchbox").press("Enter");
  await page.locator(".matches button").click();
  await expect(text).toHaveValue(/<button>Delete everything<\/button>/);
  await expect(button(page, "Delete everything")).toHaveCount(0);
  page.once("dialog", (d) => d.accept());
  await button(page, "Delete").click();
  await expect(page.getByText(/No matches yet/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("Start your gallery")).toBeVisible();
  console.log("Synthetic network audit", JSON.stringify(counts));
  expect(counts.requests).toBeGreaterThan(0);
  expect(counts).toMatchObject({
    external: 0,
    body: 0,
    markers: 0,
    unexpected: 0,
    sockets: 0,
  });
});

test("invalid JSON and a renamed non-image never enter the library", async ({
  page,
}) => {
  await page.goto("/");
  await button(page, "Load sample gallery").click();
  await expect(page.locator(".cards button")).toHaveCount(7);
  await button(page, "Add screenshots").click();
  const buffer = Buffer.from('{"version":999,"shots":[');
  await page.locator("dialog input[type=file]").setInputFiles([
    { name: "invalid.json", mimeType: "application/json", buffer },
    { name: "renamed.png", mimeType: "image/png", buffer },
  ]);
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Skipped 2 files",
  );
  await expect(button(page, "Save to gallery")).toBeDisabled();
  await button(page, "Cancel").click();
  await page.reload();
  await expect(page.locator(".cards button")).toHaveCount(7);
  await expect(
    page.getByText("Fern Studio.png", { exact: true }),
  ).toBeVisible();
});
