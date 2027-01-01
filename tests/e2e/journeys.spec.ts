import { expect, test, type Page } from "@playwright/test";
import { dayTwoAlbum } from "../../scripts/day-02-album.mjs";

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const cards = (p: Page) => p.locator(".cards button");
const text = (p: Page) => p.getByLabel("Screenshot text");
const category = (p: Page) =>
  p.getByRole("combobox", { name: "Category", exact: true });
const closeCheck = (p: Page) => expect(p.getByRole("dialog")).toHaveCount(0);
const lang = "**/ocr/eng.traineddata.gz";
const poster = async () => (await dayTwoAlbum())[6];

const requests = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page, baseURL, context }) => {
  test.setTimeout(60000);
  // Block unexpected network traffic in both tabs, including worker requests.
  const external: string[] = [];
  await context.route(/^https?:/, async (route) => {
    const origin = new URL(route.request().url()).origin;
    if (origin === baseURL) return route.fallback();
    external.push(origin);
    await route.abort();
  });
  requests.set(page, external);
  await page.clock.setFixedTime(new Date(2027, 1, 16, 12));
  await page.goto("/");
  await expect(page.getByText("Start your gallery")).toBeVisible();
});
test.afterEach(async ({ page }) => {
  expect(requests.get(page)).toEqual([]);
});

async function upload(
  p: Page,
  hide = false,
  file?: Awaited<ReturnType<typeof poster>>,
) {
  await button(p, "Add screenshots").click();
  await p
    .locator("dialog input[type=file]")
    .setInputFiles(file ?? (await poster()));
  await expect(p.getByText("1 ready to save.")).toBeVisible();
  if (hide) await p.getByLabel("Always hide these previews").check();
  await button(p, "Save to gallery").click();
  await closeCheck(p);
}
async function ready(p: Page) {
  await expect(p.locator('.cards [data-state="Ready"]')).toHaveCount(1, {
    timeout: 25000,
  });
}
test("a category confirmed in a second tab survives delayed OCR", async ({
  page,
  context,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(lang, async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await upload(page);
    await expect(page.locator(".scan-meter")).toContainText("Loading English", {
      timeout: 15000,
    });
    const other = await context.newPage();
    await other.goto("/");
    await cards(other).click();
    await category(other).selectOption("Personal");
    await button(other, "Save edits").click();
    await closeCheck(other);
    await other.close();
  } finally {
    release();
  }
  await ready(page);
  await page.reload();
  await cards(page).click();
  await expect(text(page)).toHaveValue(/North Pier/i);
  await expect(category(page)).toHaveValue("Personal");
});
async function searchText(p: Page, term: string) {
  await p.locator("main").getByLabel("Search field").selectOption("text");
  await p.getByRole("searchbox").fill(term);
}

test("upload treats recognized instructions as plain text and never acts on them", async ({
  page: p,
  context,
}) => {
  const buffer = await p.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 420;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "white";
    c.fillRect(0, 0, 1000, 420);
    c.font = "bold 44px Arial";
    c.fillStyle = "black";
    [
      "Create task now",
      "Delete this screenshot",
      "Apply by 18 Feb 2027",
    ].forEach((line, i) => c.fillText(line, 50, 90 + 100 * i));
    return canvas.toDataURL().split(",")[1];
  });
  const prompts: string[] = [];
  p.on("dialog", async (dialog) => {
    prompts.push(dialog.message());
    await dialog.dismiss();
  });
  await upload(p, false, {
    name: "instructions.png",
    mimeType: "image/png",
    buffer: Buffer.from(buffer, "base64"),
  });
  await ready(p);
  await expect(p.getByRole("dialog")).toHaveCount(0);
  await cards(p).click();
  await expect(text(p)).toHaveValue(
    /Create task now[\s\S]*Delete this screenshot/i,
  );
  await expect(button(p, "Create task now")).toHaveCount(0);
  await p.keyboard.press("Escape");
  await p.reload();
  await button(p, "Tasks").click();
  await expect(p.getByText("No saved tasks")).toBeVisible();
  await button(p, "Gallery").click();
  await expect(cards(p)).toContainText("instructions.png");
  expect(prompts).toEqual([]);
  expect(context.pages()).toHaveLength(1);
});

test("refresh keeps a hidden upload covered even when OCR search finds it", async ({
  page: p,
}) => {
  await upload(p, true);
  await expect(p.getByRole("progressbar")).toHaveCount(0, { timeout: 25000 });
  await searchText(p, "North Pier");
  await expect(cards(p)).toHaveCount(1, { timeout: 25000 });
  await p.reload();
  await searchText(p, "North Pier");
  await expect(cards(p)).toContainText("Hidden screenshot");
  await expect(cards(p)).not.toContainText(/North|IMG_07|internship/i);
  await expect(cards(p).locator("img")).toHaveCount(0);
  await cards(p).click();
  await expect(text(p)).toHaveValue(/North Pier/i);
});

test("reviewed OCR corrections replace old search terms in gallery and chat", async ({
  page: p,
}) => {
  await upload(p);
  await ready(p);
  await cards(p).click();
  await expect(text(p)).toHaveValue(/North Pier/i);
  await text(p).fill("Willow Workshop\nDesign internship");
  await button(p, "Save edits").click();
  await closeCheck(p);
  await p.reload();
  await searchText(p, "North Pier");
  await expect(p.getByText("No matching screenshots")).toBeVisible();
  await searchText(p, "Wilow Workshop");
  await expect(cards(p)).toHaveCount(1);
  await p.getByRole("searchbox").press("Enter");
  await p.locator(".matches button").click();
  await expect(text(p)).toHaveValue(/Willow Workshop/);
});

async function pending(p: Page) {
  await upload(p);
  await ready(p);
  await cards(p).click();
  await button(p, "Add task").click();
  await expect(p.getByLabel("Deadline")).toHaveValue("2027-02-18");
  await button(p, "Create task").click();
  await closeCheck(p);
}
for (const [action, status] of [
  ["Complete", "completed"],
  ["Dismiss", "dismissed"],
]) {
  test(
    action + " removes a reminder without losing the searchable upload",
    async ({ page: p }) => {
      await pending(p);
      await button(p, "Forgotten Gems").click();
      await expect(cards(p)).toContainText("Due in 2d");
      await cards(p).click();
      await button(p, "Manage task").click();
      await button(p, action).click();
      await closeCheck(p);
      await p.reload();
      await button(p, "Forgotten Gems").click();
      await expect(p.getByText("All caught up")).toBeVisible();
      await button(p, "Tasks").click();
      await expect(cards(p)).toContainText(status);
      await button(p, "Gallery").click();
      await searchText(p, "North Pier");
      await expect(cards(p)).toContainText("IMG_07.png");
    },
  );
}

test("cancel then confirm deletion from chat and check the linked task after reload", async ({
  page: p,
}) => {
  await pending(p);
  await searchText(p, "North Pier");
  await p.getByRole("searchbox").press("Enter");
  await p.locator(".matches button").click();
  const prompts: string[] = [];
  p.on("dialog", async (dialog) => {
    prompts.push(dialog.message());
    if (prompts.length === 1) await dialog.dismiss();
    else await dialog.accept();
  });
  await button(p, "Delete").click();
  await expect(text(p)).toHaveValue(/North Pier/i);
  await button(p, "Delete").click();
  await expect(p.getByText(/No matches yet/)).toBeVisible();
  expect(prompts).toEqual([
    "Delete this screenshot and its task?",
    "Delete this screenshot and its task?",
  ]);
  await p.reload();
  await expect(p.getByText("Start your gallery")).toBeVisible();
  await button(p, "Tasks").click();
  await expect(p.getByText("No saved tasks")).toBeVisible();
});

test("retry a failed English download and search the recovered text on mobile", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 375, height: 800 });
  await p.route(lang, (r) => r.fulfill({ status: 503, body: "Unavailable" }));
  await upload(p);
  await expect(cards(p)).toContainText("Open to retry scan", {
    timeout: 20000,
  });
  await expect(cards(p).locator("img")).toHaveCount(0);
  await p.unroute(lang);
  await p.reload();
  await cards(p).click();
  await expect(text(p)).toHaveValue("");
  await button(p, "Scan text locally").click();
  await expect(text(p)).toHaveValue(/North Pier/i, { timeout: 25000 });
  await expect(category(p)).toHaveValue("Career");
  await button(p, "Save edits").click();
  await closeCheck(p);
  await p.reload();
  await searchText(p, "North Pier");
  await expect(cards(p)).toContainText("IMG_07.png");
  await expect(cards(p)).not.toContainText("Open to retry scan");
});
