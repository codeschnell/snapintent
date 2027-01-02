import { expect, test, type Locator } from "@playwright/test";

// Day 3 development scenario. Use corrected text to isolate retrieval from OCR.
// The separate 40-image evaluation set must never be used for development.
test("find both nearby outgoing payments while covering the results", async ({
  page,
}) => {
  const examples = [
    ["Fern Studio.png", "Paid INR 37,500", "Cobalt Ferry"],
    ["Daybreak Audio.png", "Payment successful INR 41,800", "Pine Lodge"],
    ["Ink House.png", "Offer price INR 40,000", "Studio Shop"],
    ["Python.png", "Payment received INR 40,000", "Garden Co"],
    ["Egret.webp", "Paid INR 49,000", "Acorn House"],
  ];
  await page.goto("/");
  await page.getByText("Load sample gallery").click();
  for (const [name, amount, merchant] of examples) {
    await page.getByText(name, { exact: true }).click();
    await page
      .getByLabel("Screenshot text")
      .fill(amount + "\nMerchant: " + merchant);
    await page.getByText("Save edits", { exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.reload();
  async function checkResults(items: Locator) {
    await expect(items).toHaveCount(2);
    const opened = [];
    for (let i = 0; i < 2; i++) {
      await expect(items.locator("img")).toHaveCount(0);
      await expect(items.locator(".hidden-copy b")).toHaveText([
        "Hidden screenshot",
        "Hidden screenshot",
      ]);
      for (const item of await items.all())
        await expect(item).not.toContainText(
          /\d|Cobalt|Pine|Fern|Daybreak|paid|merchant/i,
        );
      await items.nth(i).click();
      opened.push(await page.getByLabel("Screenshot text").inputValue());
      await page.keyboard.press("Escape");
    }
    expect(opened.sort()).toEqual(
      examples
        .slice(0, 2)
        .map(([, amount, merchant]) => amount + "\nMerchant: " + merchant)
        .sort(),
    );
    await expect(items.locator("img")).toHaveCount(0);
  }
  await page.getByRole("searchbox").fill("Paid around ₹40,000");
  await checkResults(page.locator(".cards button"));
  await page.getByText("Ask SnapIntent", { exact: true }).click();
  await page
    .getByLabel("Ask about your screenshots")
    .fill("What did I pay around Rs. 40,000?");
  await page.getByLabel("Send question").click();
  await checkResults(page.locator(".matches button"));
});
