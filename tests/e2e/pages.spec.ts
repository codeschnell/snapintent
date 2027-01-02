import { expect, test } from "@playwright/test";

test("signed-out static preview keeps searchable samples after a hard refresh", async ({
  page, context, baseURL,
}) => {
  const session = await context.newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveURL(baseURL + "/");
  await expect(page.getByText("Start your gallery")).toBeVisible();
  await page.getByRole("button", { name: "Load sample gallery" }).click();
  const cards = page.locator(".cards button");
  await expect(cards).toHaveCount(7);
  await cards.first().click();
  const review = page.getByRole("dialog", { name: "Review screenshot" });
  await expect(review).toContainText("Fern Studio.png");
  await expect(review.locator("img")).toHaveJSProperty("naturalWidth", 1000);
  await page.reload();
  await expect(cards).toHaveCount(7);
  await page.getByRole("searchbox").fill("Fern Studio");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Fern Studio.png");
  expect(errors).toEqual([]);
});
