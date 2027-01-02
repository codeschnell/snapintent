import { expect, test, type Page } from "@playwright/test";

async function setup(page: Page) {
  await page.goto("/");
  await page.getByText("Load sample gallery").click();
  await page.getByText("Fern Studio.png", { exact: true }).click();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const category = page.getByRole("combobox", {
    name: "Category",
    exact: true,
  });
  const text = page.getByLabel("Screenshot text");
  const title = page.getByLabel("Task title");
  const deadline = page.getByLabel("Deadline");
  return { button, category, text, title, deadline };
}

for (const [locale, first, second] of [
  ["en-IN", "2030-06-05", "2030-05-06"],
  ["en-US", "2030-05-06", "2030-06-05"],
] as const) {
  test.describe(locale, () => {
    test.use({ locale, viewport: { width: 375, height: 812 } });
    test("offer both readings in regional order and allow the alternate date", async ({
      page,
    }) => {
      const { button, text, deadline } = await setup(page);
      await text.fill("Internship\nApply before 05/06/2030");
      await button("Add task").click();
      await expect(deadline).toHaveValue("");
      const options = page.getByRole("button", { name: /^Use / });
      const format = new Intl.DateTimeFormat(locale, {
        dateStyle: "long",
        calendar: "gregory",
      });
      await expect(options).toHaveText(
        [first, second].map(
          (date) => "Use " + format.format(new Date(date + "T12:00:00")),
        ),
      );
      await options.last().press("Space");
      await expect(deadline).toHaveValue(second);
      await expect(deadline).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(button("Add task")).toBeFocused();
    });
  });
}

test("confirm a missing year, validate leap day and keep the confirmed date", async ({
  page,
}) => {
  const { button, text, deadline } = await setup(page);
  await text.fill("Internship\nSubmit by 29 February");
  await button("Add task").click();
  const year = page.getByLabel(/Confirm the year/);
  await expect(year).toHaveValue("");
  await expect(deadline).toHaveValue("");
  await button("Create task").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Confirm the date",
  );
  await year.fill("2031");
  await expect(
    page.getByText("Enter a valid year for this date."),
  ).toBeVisible();
  await year.fill("2032");
  await expect(deadline).toHaveValue("");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /^Use / })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(year).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(deadline).toHaveValue("2032-02-29");
  await button("Create task").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page.getByText("Fern Studio.png", { exact: true }).click();
  await button("Manage task").click();
  await expect(deadline).toHaveValue("2032-02-29");
});

test("a missing year can be skipped without inventing a date", async ({
  page,
}) => {
  const { button, text, deadline } = await setup(page);
  await text.fill("Invoice\nPayment due 8/9");
  await button("Add task").click();
  await button("No deadline").click();
  await expect(deadline).toHaveValue("");
  await button("Create task").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button("Hidden screenshot Open to view").click();
  await button("Manage task").click();
  await expect(deadline).toHaveValue("");
});

test("suggestions are optional and saved choices take priority after a reload", async ({
  page,
}) => {
  const { button, category, text, title, deadline } = await setup(page);
  await text.fill(
    "Design internship\nWorkshop on 3 Mar 2028\nApplication deadline: 1 Mar 2028",
  );
  await page.getByText("How was this scored?").click();
  await expect(page.locator(".suggestion")).toContainText("Career · 5");
  await expect(page.locator(".suggestion")).toContainText("Events · 3");
  await button("Add task").click();
  await expect(title).toHaveValue("Apply for internship");
  await expect(deadline).toHaveValue("2028-03-01");
  await expect(page.locator(".suggestion")).toContainText(
    "Event date · 2028-03-03",
  );
  await button("Start blank").click();
  await expect(title).toHaveValue("");
  await expect(deadline).toHaveValue("");
  await button("Cancel").click();
  await button("Leave uncertain").click();
  await expect(category).toHaveValue("Uncertain");
  await button("Save edits").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".cards button")).toHaveCount(7);
  await button("Tasks").click();
  await expect(page.getByText("No saved tasks")).toBeVisible();
  await button("Gallery").click();
  await page.getByText("Fern Studio.png", { exact: true }).click();
  await expect(category).toHaveValue("Uncertain");
  await button("Add task").click();
  await expect(title).toHaveValue("");
  await expect(deadline).toHaveValue("");
  await button("Cancel").click();
  await category.selectOption("Events");
  await button("Add task").click();
  await expect(title).toHaveValue("Review event details");
  await expect(deadline).toHaveValue("");
  await title.fill("Prepare questions");
  await deadline.fill("2028-02-25");
  await button("Create task").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page.getByText("Fern Studio.png", { exact: true }).click();
  await expect(category).toHaveValue("Events");
  await text.fill("New internship Apply by 12 March 2029");
  await button("Manage task").click();
  await expect(title).toHaveValue("Prepare questions");
  await expect(deadline).toHaveValue("2028-02-25");
});

test("ambiguous dates prompt for review and pasted instructions are inert", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const { button, text, deadline } = await setup(page);
  await text.fill(
    "Internship\nApply by 04/05/2028\n<button>Send application</button>",
  );
  await expect(button("Send application")).toHaveCount(0);
  await button("Add task").click();
  await expect(deadline).toHaveValue("");
  await expect(page.getByText(/Which date applies/)).toBeVisible();
  await page.keyboard.press("Escape");
  await button("Save edits").click();
  await button("Tasks").click();
  await expect(page.getByText("No saved tasks")).toBeVisible();
});
