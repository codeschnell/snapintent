import { test, expect } from "@playwright/test";

test("free-form descriptions find unlabelled pixels in gallery and chat, even after reopening", async ({
  page: p,
  baseURL,
  context,
}) => {
  test.setTimeout(90000);
  const external: string[] = [];
  let modelRequests = 0;
  context.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      (new URL(r.url()).origin !== baseURL || r.method() !== "GET")
    )
      external.push(r.url());
    if (r.url().includes("/models/tinyclip/clip-")) modelRequests++;
  });
  // Deliberately disable the fixed object detector. Only the new text/image
  // model can match these drawings, which contain no words or metadata.
  await p.route("**/vision-worker.js", (route) => route.abort());
  await p.goto("/");
  const drawings = await p.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 500;
    const ctx = canvas.getContext("2d")!;
    function circle(x: number, y: number, r: number, color: string) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
    }
    const save = () => canvas.toDataURL().split(",")[1];
    ctx.fillStyle = "#102345";
    ctx.fillRect(0, 0, 500, 500);
    circle(230, 260, 145, "#ffe7a4");
    circle(290, 210, 135, "#102345");
    for (let i = 0; i < 60; i++)
      circle((i * 73) % 500, (i * i * 35) % 500, 2, "white");
    const first = save();
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 500, 500);
    ctx.fillStyle = "red";
    ctx.fill(
      new Path2D(
        "M250 422 C -168 135 141 -29 250 136 C 366 -29 668 135 250 422Z",
      ),
    );
    const second = save();
    ctx.fillStyle = "#9abdda";
    ctx.fillRect(0, 0, 500, 500);
    ctx.fillStyle = "#434a56";
    ctx.fill(new Path2D("M0 485L80 224 140 312 270 66 500 415 500 500 0 500Z"));
    ctx.fillStyle = "white";
    ctx.fill(new Path2D("M205 190L270 66 366 210 289 173 276 206 254 164Z"));
    return [first, second, save()];
  });
  await p.getByText("Add screenshots", { exact: true }).click();
  await p.locator("dialog input[type=file]").setInputFiles(
    drawings.map((drawing, i) => ({
      name: "item-" + i + ".png",
      mimeType: "image/png",
      buffer: Buffer.from(drawing, "base64"),
    })),
  );
  await p.getByText("Save to gallery").click();
  const cards = p.locator(".cards button");
  await expect(cards).toHaveCount(3);
  await expect(p.getByText(/Scanning locally/)).toHaveCount(0, {
    timeout: 30000,
  });
  await p.reload();
  expect(modelRequests).toBe(0);
  const input = p.getByRole("searchbox");
  await input.fill("a crescent moon at night");
  await expect(p.locator(".scene-status")).toContainText("Compared 3 images", {
    timeout: 30000,
  });
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("item-0.png");
  await expect(cards).toContainText("Matched by appearance");
  await p.getByText("Rank all by appearance").click();
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText("item-0.png");
  await p.getByText("Show matches only").click();
  await input.fill("snowy mountain peaks");
  await expect(cards.first()).toContainText("item-2.png");
  await input.fill("a red heart");
  await expect(cards.first()).toContainText("item-1.png");
  await cards.first().click();
  await p.getByLabel("Preview privacy").selectOption("hide");
  await p.getByText("Save edits").click();
  await expect(cards.first()).toContainText("Hidden screenshot");
  expect(modelRequests).toBe(4);
  await p.reload();
  await p.getByText("Ask SnapIntent", { exact: true }).click();
  const ask = p.getByLabel("Ask about your screenshots");
  await ask.fill(
    "Can you please show me all the screenshots with a red heart?",
  );
  await p.getByLabel("Send question").click();
  const matches = p.locator(".matches button");
  await expect(matches).toHaveCount(1, { timeout: 30000 });
  await expect(matches).toContainText("Hidden screenshot");
  await expect(matches.locator("img")).toHaveCount(0);
  await ask.fill("Find images of a crescent moon at night");
  await p.getByLabel("Send question").click();
  await expect(matches.first()).toContainText("item-0.png");
  expect(external).toEqual([]);
});

test("a model failure leaves text search usable and a retry ranks the sample photos", async ({
  page: p,
}) => {
  test.setTimeout(60000);
  await p.route("**/models/tinyclip/clip-0.bin", (r) => r.abort());
  await p.goto("/");
  await p.getByText("Load sample gallery").click();
  const cards = p.locator(".cards button");
  await expect(cards).toHaveCount(7);
  const input = p.getByRole("searchbox");
  await input.fill("Fern Studio");
  await expect(p.getByText("Retry visual search")).toBeVisible({
    timeout: 15000,
  });
  await expect(cards.first()).toContainText("Fern Studio.png");
  await p.unroute("**/models/tinyclip/clip-0.bin");
  await p.getByText("Retry visual search").click();
  await expect(p.locator(".scene-status")).toContainText("Compared 7 images", {
    timeout: 30000,
  });
  await input.fill("a white animal flying in a blue sky");
  await expect(cards.first()).toContainText("Egret.webp");
  await expect(cards.first()).toContainText("Matched by appearance");
  await input.fill("an orange bird sitting on a branch");
  await expect(cards.first()).toContainText("Kingfisher.webp");
  await p.getByLabel("Category filter").selectOption("Personal");
  await expect(p.locator(".scene-status")).toContainText("Compared 3 images");
  await p.getByText("Rank all by appearance").click();
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText("Kingfisher.webp");
  await p.getByLabel("Category filter").selectOption("");
  await input.fill("#bird");
  await expect(cards).toHaveCount(3);
  await expect(p.locator(".scene-status")).toHaveCount(0);
});
