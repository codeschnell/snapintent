import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import type { Shot } from "../../src/lib/rules";

async function stage(page: Page) {
  await page
    .getByRole("button", { name: "Add screenshots", exact: true })
    .click();
  const buffer = await readFile("public/samples/kingfisher.webp");
  await page.locator("dialog input[type=file]").setInputFiles(
    ["first.webp", "second.webp"].map((name) => ({
      name,
      mimeType: "image/webp",
      buffer,
    })),
  );
  await expect(page.getByText("2 ready to save.")).toBeVisible();
}

// Read the committed state independently of React and the Dexie live query.
async function records(page: Page) {
  return page.evaluate(async () => {
    const rows = await new Promise<Shot[]>((resolve, reject) => {
      const db = indexedDB.open("snapintent");
      db.onerror = () => reject(db.error);
      db.onsuccess = () => {
        const request = db.result
          .transaction("shots")
          .objectStore("shots")
          .getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        db.result.close();
      };
    });
    const sample = new Uint8Array(
      await (await fetch("/samples/kingfisher.webp")).arrayBuffer(),
    );
    return Promise.all(
      rows
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(async (s) => {
          const bytes = new Uint8Array(await s.image.arrayBuffer());
          return {
            id: s.id,
            name: s.name,
            uploaded: s.uploaded,
            folder: s.folderId,
            favorite: s.favorite,
            text: s.text,
            category: s.category,
            title: s.title,
            status: s.status,
            original:
              s.image.type === "image/webp" &&
              bytes.length === sample.length &&
              bytes.every((v, i) => v === sample[i]),
          };
        }),
    );
  });
}

test("saved originals, edits, membership and optional tasks survive reload and delete together", async ({
  page,
}) => {
  test.setTimeout(60000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByText("Load sample gallery").waitFor();
  await button("New folder").click();
  await page.getByLabel("Folder name").fill("Portfolio");
  await button("Create folder").click();
  await page.getByText("This folder is empty").waitFor();
  await stage(page);
  expect(await records(page)).toHaveLength(0);
  const before = await page.evaluate(() => Date.now());
  await button("Save to Portfolio").click();
  await expect(page.locator(".cards button:enabled")).toHaveCount(2, {
    timeout: 30000,
  });
  const after = await page.evaluate(() => Date.now());
  await page.getByLabel("Favorite first.webp").click();
  await expect(page.getByLabel("Favorite first.webp")).toBeChecked();
  await page.getByText("first.webp", { exact: true }).click();
  await page.getByLabel("Screenshot text").fill("Design workshop");
  await page
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("Events");
  await button("Add task").click();
  await page.getByLabel("Task title").fill("Review portfolio");
  await button("Create task").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const saved = await records(page);
  expect(saved.map((s) => s.name)).toEqual(["first.webp", "second.webp"]);
  for (const row of saved) {
    expect(row.original).toBe(true);
    expect(row.uploaded).toBeGreaterThanOrEqual(before);
    expect(row.uploaded).toBeLessThanOrEqual(after);
    expect(row.folder).toBeTruthy();
  }
  expect(saved[0]).toMatchObject({
    favorite: true,
    text: "Design workshop",
    category: "Events",
    title: "Review portfolio",
    status: "pending",
  });
  expect(saved[1].status).toBeUndefined();
  await page.reload();
  await button("Folder Portfolio").click();
  await expect(page.locator(".cards button")).toHaveCount(2);
  expect(await records(page)).toEqual(saved);
  await button("Tasks").click();
  await page.getByText("Review portfolio").click();
  page.once("dialog", (d) => d.dismiss());
  await button("Delete").click();
  expect(await records(page)).toEqual(saved);
  page.once("dialog", (d) => d.accept());
  await button("Delete").click();
  await expect(page.getByText("No saved tasks")).toBeVisible();
  await page.reload();
  await button("Favorites").click();
  await expect(page.getByText("No favorites yet")).toBeVisible();
  await button("Folder Portfolio").click();
  await expect(page.locator(".cards button")).toHaveCount(1);
  expect(await records(page)).toEqual([saved[1]]);
});

test("quota failure preserves the selection and a retry saves exactly once", async ({
  page,
  baseURL,
}) => {
  await page.goto("/");
  await page.getByText("Load sample gallery").waitFor();
  await stage(page);
  const cdp = await page.context().newCDPSession(page);
  const origin = baseURL!;
  const save = page.getByRole("button", { name: "Save to gallery" });
  try {
    await cdp.send("Storage.overrideQuotaForOrigin", { origin, quotaSize: 1 });
    await save.click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "Browser storage is full",
    );
    await expect(page.getByText("2 ready to save.")).toBeVisible();
    expect(await records(page)).toHaveLength(0);
  } finally {
    await cdp.send("Storage.overrideQuotaForOrigin", { origin });
    await cdp.detach();
  }
  await save.click();
  await expect(page.locator(".cards button")).toHaveCount(2);
  expect(await records(page)).toHaveLength(2);
});

test("a simulated last-viewed quota failure still permits reading and deleting", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Load sample gallery").click();
  const card = page.getByText("Fern Studio.png", { exact: true });
  await expect(card).toBeVisible();
  // The engine may permit a small overwrite even under a lower quota.
  // Reject just this metadata update, leaving other IndexedDB operations intact.
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value: Shot, key?: IDBValidKey) {
      if (this.name === "shots" && value.id === "sample-0" && value.viewed) {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Metadata write rejected", "QuotaExceededError");
      }
      return put.call(this, value, key);
    };
  });
  await card.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).toContainText(
    "Last viewed time was not saved. Browser storage is full",
  );
  await expect(dialog.getByLabel("Screenshot text")).toHaveValue(/Fern Studio/);
  page.once("dialog", (d) => d.accept());
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page.locator(".cards button")).toHaveCount(6);
  await expect(card).toHaveCount(0);
});
