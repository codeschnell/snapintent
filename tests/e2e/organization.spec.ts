import { test, expect } from "@playwright/test";

test("move chat matches into folders and keep favorites across reloads", async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const search = page.getByRole("searchbox");
  const cards = page.locator(".cards button");
  const chat = page.getByRole("dialog", { name: "Ask SnapIntent" });
  const matches = chat.locator(".matches button");
  await page.goto("/");
  await button("Load sample gallery").click();
  await expect(cards).toHaveCount(7);
  await search.fill("Show birds");
  await search.press("Enter");
  await expect(matches).toHaveCount(3);
  await chat.getByLabel("Favorite Egret.webp").click();
  await expect(chat.getByLabel("Favorite Egret.webp")).toBeChecked();
  await chat.getByLabel("Select Egret.webp").check();
  await chat.getByLabel("Select Kingfisher.webp").check();
  await chat.getByText("Move to folder").click();
  await page.getByLabel("Folder name").fill("Nature");
  await button("Move images").click();
  await expect(
    chat.getByRole("status").filter({ hasText: "Moved 2" }),
  ).toBeVisible();
  await chat.getByLabel("Search in").selectOption({ label: "Folder · Nature" });
  await expect(matches).toHaveCount(2);
  await expect(chat.locator(".matches")).not.toContainText("Hummingbird");
  await page.keyboard.press("Escape");
  await expect(cards).toHaveCount(2);
  await page.reload();
  await button("Favorites").click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Egret.webp");
  await page.getByLabel("Favorite Egret.webp").click();
  await expect(page.getByText("No favorites yet")).toBeVisible();
  await button("Folder Nature").click();
  await expect(cards).toHaveCount(2);
  await search.fill("#bird");
  await expect(cards).toHaveCount(2);
  await search.fill("A white animal flying in a blue sky");
  await button("Rank all by appearance").click({ timeout: 30000 });
  await expect(cards).toHaveCount(2);
  await expect(page.locator(".cards")).not.toContainText("Hummingbird");
  await button("Gallery").click();
  await expect(cards).toHaveCount(7);
  await button("Tasks").click();
  await expect(page.getByText("No saved tasks")).toBeVisible();
});

test("mobile folder creation, duplicate handling, moving and unfiling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await button("Load sample gallery").click();
  await expect(page.locator(".cards button")).toHaveCount(7);
  for (const name of ["Photos", "Work", " work "]) {
    await button("New folder").click();
    await page.getByLabel("Folder name").fill(name);
    await button("Create folder").click();
    if (name.trim() === "work") {
      await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
        "already exists",
      );
      await page.keyboard.press("Escape");
    } else
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
  }
  await button("Gallery").click();
  await page.getByLabel("Select Python.png").check();
  for (const name of ["Photos", "Work", "No folder"]) {
    await button("Move to folder").click();
    await page.getByLabel("Destination").selectOption({ label: name });
    await button("Move images").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    if (name !== "Photos")
      await expect(page.getByText("This folder is empty")).toBeVisible();
    if (name === "No folder") break;
    await button("Folder " + name).click();
    await expect(page.locator(".cards button")).toContainText("Python.png");
    await button("Select all").click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  }
  await button("Gallery").click();
  await expect(page.locator(".cards button")).toHaveCount(7);
});

test("an existing private screenshot and task survive the folder upgrade", async ({
  page,
}) => {
  await page.goto("/samples/egret.webp");
  await page.evaluate(async () => {
    const image = await (await fetch("/samples/egret.webp")).blob();
    await new Promise<void>((resolve, reject) => {
      // Dexie multiplies the declared schema version by ten.
      const request = indexedDB.open("snapintent", 10);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore("shots", {
          keyPath: "id",
        });
        store.createIndex("uploaded", "uploaded");
        store.add({
          id: "old",
          uploaded: Date.now(),
          image,
          name: "personal.webp",
          privacy: "hide",
          text: "Private note",
          category: "Personal",
          ocr: "Edited",
          status: "pending",
          title: "Call studio",
        });
      };
      request.onsuccess = () => {
        request.result.close();
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  });
  await page.goto("/");
  await page.getByLabel("Favorite hidden screenshot").click();
  await expect(page.getByLabel("Favorite hidden screenshot")).toBeChecked();
  await page.getByText("Select all").click();
  await page.getByText("Move to folder").click();
  await page.getByLabel("Folder name").fill("Keepsakes");
  await page.getByText("Move images").click();
  await page.getByRole("button", { name: "Folder Keepsakes" }).click();
  for (const name of ["Favorites", "Tasks"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".cards")).toContainText("Hidden screenshot");
    await expect(page.locator(".cards")).not.toContainText(
      /personal|Private note|Call studio/,
    );
    await expect(page.locator(".cards img")).toHaveCount(0);
  }
  await page.locator(".cards button").click();
  await page.getByText("Manage task").click();
  await expect(page.getByLabel("Task title")).toHaveValue("Call studio");
});
