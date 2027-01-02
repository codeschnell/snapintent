import { test, expect, type Page, type Locator } from "@playwright/test";

async function start(p: Page) {
  await p.goto("/");
  await p.getByText("Load sample gallery").click();
  await p.getByText("Fern Studio.png").click();
}
async function save(p: Page, action = "Save edits") {
  await p.getByText(action, { exact: true }).click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
}
async function ask(p: Page, text: string) {
  await p.getByLabel("Ask about your screenshots").fill(text);
  await p.getByLabel("Send question").click();
}
async function hidden(result: Locator) {
  await expect(result).toHaveCount(1);
  await expect(result).toContainText("Hidden screenshot");
  await expect(result.locator("img")).toHaveCount(0);
  await expect(result).not.toContainText(
    /Fern|58000|58,000|private-tag|secret task|paid/i,
  );
}
test("amount results conceal all preview data until opened, across views", async ({
  page: p,
}) => {
  await p.clock.setFixedTime(new Date(2027, 0, 13, 12));
  await start(p);
  await p.getByLabel("Screenshot text").fill("Payment successful INR 58,000");
  await p.getByLabel("Photo tags").fill("private-tag");
  await p.getByRole("button", { name: "Add task" }).click();
  await expect(p.getByLabel("Deadline")).toHaveValue("");
  await p.getByLabel("Task title").fill("secret task");
  await p.getByLabel("Deadline").fill("2027-01-15");
  await save(p, "Create task");
  await p.reload();
  await p.getByRole("searchbox").fill("around ₹60,000");
  await hidden(p.locator(".cards button"));
  await expect(p.getByRole("status")).toContainText("±10%");
  for (const name of ["Tasks", "Forgotten Gems"]) {
    await p.getByRole("button", { name, exact: true }).click();
    await hidden(p.locator(".cards button"));
  }
  await p.getByText("Ask SnapIntent", { exact: true }).click();
  await ask(p, "show where I nearly paid around 60000Rs.");
  const result = p.locator(".matches button");
  await hidden(result);
  await result.click();
  await expect(p.getByLabel("Screenshot text")).toHaveValue(
    "Payment successful INR 58,000",
  );
  await p.keyboard.press("Escape");
  await hidden(result);
});
test("manual photo tags persist, combine, and can be removed on mobile", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 375, height: 760 });
  await start(p);
  await p.getByLabel("Screenshot text").fill("");
  await p.getByLabel("Photo tags").fill("bird, rain, tree, flower");
  await save(p);
  await p.reload();
  await p.getByRole("searchbox").fill("#tree and #rain");
  await expect(p.locator(".cards button")).toHaveCount(1);
  await p.getByText("Ask SnapIntent", { exact: true }).click();
  await ask(p, "#rain or #storm");
  await expect(p.locator(".matches button")).toContainText("#rain");
  await p.locator(".matches button").click();
  await p.getByLabel("Photo tags").fill("");
  await p.getByText("Save edits").click();
  await expect(p.getByRole("status")).toContainText("No matches");
});
test("language filters, natural code search and manual privacy", async ({
  page: p,
}) => {
  await start(p);
  await p
    .getByLabel("Screenshot text")
    .fill("Map<String, Integer> counts = new HashMap<>();");
  await save(p);
  await p.getByLabel("Category filter").selectOption("Code snippets");
  await expect(p.locator(".cards button")).toHaveCount(2);
  await p.getByLabel("Language filter").selectOption("Java");
  await expect(p.locator(".cards button")).toHaveCount(1);
  await p.getByText("Fern Studio.png").click();
  await p.getByLabel("Preview privacy").selectOption("hide");
  await save(p);
  await p.reload();
  await p.getByText("Ask SnapIntent", { exact: true }).click();
  await ask(
    p,
    "Can you find screenshots of code snippets that have Hashmap used in it?",
  );
  await hidden(p.locator(".matches button"));
});
test("a user can hide a batch before OCR and reopen it after a reload", async ({
  page: p,
}) => {
  await p.goto("/");
  const buffer = await p.screenshot();
  await p.getByText("Add screenshots", { exact: true }).click();
  await p
    .locator("dialog input[type=file]")
    .setInputFiles({ name: "demo.png", mimeType: "image/png", buffer });
  await p.getByLabel("Always hide these previews until opened").check();
  await expect(p.locator("dialog img")).toHaveCount(0);
  await p.getByText("Save to gallery").click();
  await expect(p.locator(".cards button")).toBeEnabled({ timeout: 20000 });
  await p.reload();
  await hidden(p.locator(".cards button"));
  await p.locator(".cards button").click();
  await expect(p.getByLabel("Preview privacy")).toHaveValue("hide");
  await p.getByLabel("Preview privacy").selectOption("show");
  await save(p);
  await expect(p.getByText("demo.png", { exact: true })).toBeVisible();
});

test("bird samples load locally and keep tag edits across repeated imports", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.getByText("Load sample gallery").click();
  const cards = p.locator(".cards button");
  await expect(cards).toHaveCount(7);
  const input = p.getByRole("searchbox");
  await input.fill("#bird");
  await expect(cards).toHaveCount(3);
  for (const name of ["Kingfisher", "Hummingbird", "Egret"]) {
    await expect(p.getByAltText(name + ".webp")).toHaveJSProperty(
      "naturalWidth",
      1619,
    );
  }
  await p.getByText("Egret.webp").click();
  await p.getByLabel("Photo tags").fill("bird, egret, soaring");
  await save(p);
  await input.fill("");
  await p.getByText("Load samples", { exact: true }).click();
  await expect(p.getByText("Load samples", { exact: true })).toBeEnabled();
  await p.reload();
  await expect(cards).toHaveCount(7);
  await input.fill("#soaring");
  await expect(cards).toContainText("Egret.webp");
  await p.getByText("Ask SnapIntent", { exact: true }).click();
  await ask(p, "show me birds");
  await expect(p.locator(".matches button")).toHaveCount(3);
  await ask(p, "#bird and #flower");
  await expect(p.locator(".matches button")).toContainText("Hummingbird.webp");
});
