import { test, expect } from "@playwright/test";
test("scan a new screenshot, retrieve code by chat, then correct the text", async ({
  page: p,
  baseURL,
}) => {
  const external: string[] = [];
  p.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      new URL(r.url()).origin !== baseURL
    )
      external.push(r.url());
  });
  await p.goto("/");
  const png = await p.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 300;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 1000, 300);
    ctx.fillStyle = "black";
    ctx.font = "bold 56px Arial";
    ctx.fillText("const answer = 42;", 60, 130);
    ctx.fillText("console.log(answer);", 60, 220);
    return canvas.toDataURL().split(",")[1];
  });
  await p.getByText("Load sample gallery").click();
  await p.getByText("Fern Studio.png").waitFor();
  await p.getByText("Add screenshots", { exact: true }).click();
  await p
    .locator("dialog input")
    .setInputFiles({
      name: "editor.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
  await p.getByText("Save to gallery").click();
  await expect(
    p.locator(".cards button").filter({ hasText: "editor.png" }),
  ).toContainText("Code snippet", { timeout: 20000 });
  await p.reload();
  await p.getByText("Ask SnapIntent", { exact: true }).click();
  await p
    .getByLabel("Ask about your screenshots")
    .fill(
      "hey , can you please provide me all the screenshots that have code snippets in them",
    );
  await p.getByLabel("Send question").click();
  await expect(p.locator(".matches button")).toHaveCount(2);
  await p.locator(".matches").getByText("editor.png").click();
  await p.getByLabel("Screenshot text").fill("Grocery receipt");
  await p.getByText("Save edits").click();
  await expect(p.locator(".matches button")).toHaveCount(1);
  await p.getByText("Show receipts").click();
  await expect(p.locator(".matches")).toContainText("Hidden screenshot");
  await expect(p.locator(".matches")).not.toContainText("Grocery receipt");
  await p.locator(".matches button").click();
  await expect(p.getByLabel("Screenshot text")).toHaveValue("Grocery receipt");
  expect(external).toEqual([]);
});
