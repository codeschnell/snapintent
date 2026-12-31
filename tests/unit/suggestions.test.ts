import { expect, test } from "vitest";
import examples from "../fixtures/day-11.json";
import { predict } from "../../src/lib/rules";

test("Day 11 development cases separate categories, deadlines and events", () => {
  const mismatches: string[] = [];
  examples.forEach(([text, category, due, event], i) => {
    const actual = predict(text);
    for (const [key, value] of Object.entries({ category, due, event }) as [
      "category" | "due" | "event",
      string,
    ][]) {
      if (actual[key] !== value)
        mismatches.push(
          `#${i + 1} ${key}: ${actual[key] || "blank"} instead of ${value || "blank"}`,
        );
    }
  });
  expect(mismatches).toEqual([]);
});

test.each([
  "Internship. Do not apply by 12 May 2027",
  "Internship Apply by 14 Feb 2027 or 15 Feb 2027",
  "Internship Apply by 14 Feb 2027\nor 15 Feb 2027",
  "Internship Apply by 14 Feb 2027?",
  "Internship Apply by 01-02-2028",
  "Internship workshop on 3 March 2028",
])("withhold unsafe deadline for %s", (text) =>
  expect(predict(text).due).toBe(""),
);

test("strong phrases score once even if repeated or overlapping", () => {
  expect(
    predict("Internship internship internship\nWorkshop on 5 May 2027"),
  ).toMatchObject({ category: "Events", event: "2027-05-05", due: "" });
});
test("leap day and explicit category choices", () => {
  const text = "Internship\nAPPLICATION DEADLINE: February 29, 2028";
  expect(predict(text)).toMatchObject({
    title: "Apply for internship",
    due: "2028-02-29",
  });
  expect(predict(text, "Uncertain")).toMatchObject({ title: "", due: "" });
  expect(predict(text, "Personal")).toMatchObject({
    title: "Save a reminder",
    due: "",
  });
});
