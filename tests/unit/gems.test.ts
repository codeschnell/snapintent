import { expect, test } from "vitest";
import { gemFor, type Shot } from "../../src/lib/rules";

const now = new Date(2028, 2, 1, 0, 1).getTime();
const ago = (days: number) => new Date(2028, 2, 1 - days, 23, 59).getTime();
const item: Shot = {
  id: "poster",
  name: "Poster.png",
  image: new Blob(),
  text: "Poster",
  ocr: "Sample",
  category: "Career",
  uploaded: ago(30),
  status: "pending",
  created: ago(7),
  due: "2028-02-29",
};

test.each([
  ["2028-02-29", "Overdue"],
  ["2028-03-01", "Due soon"],
  ["2028-03-04", "Due soon"],
  ["2028-03-05", "Still pending"],
  ["2028-02-30", "Still pending"],
  ["03/01/2028", "Still pending"],
  ["", "Still pending"],
])("priority and leap day validation for %s", (due, expected) => {
  expect(gemFor({ ...item, due }, now)?.group).toBe(expected);
});

test.each(["completed", "dismissed"] as const)(
  "even an old overdue %s item stays out",
  (status) => {
    expect(gemFor({ ...item, status }, now)).toBeUndefined();
  },
);
test("the last view resets only image age, and an unconfirmed deadline has no effect", () => {
  expect(
    gemFor({ ...item, viewed: ago(13), status: undefined }, now),
  ).toBeUndefined();
  expect(
    gemFor({ ...item, viewed: ago(14), status: "suggested" }, now)?.group,
  ).toBe("Worth another look");
  expect(
    gemFor({ ...item, viewed: now, created: ago(6), due: "" }, now),
  ).toBeUndefined();
  expect(gemFor({ ...item, viewed: now, due: "" }, now)?.group).toBe(
    "Still pending",
  );
  expect(gemFor({ ...item, viewed: now }, now)?.group).toBe("Overdue");
});
