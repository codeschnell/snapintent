import { test, expect } from "vitest";
import {
  hasTask,
  predict,
  reason,
  search,
  type Shot,
} from "../../src/lib/rules";
import { shot } from "../../src/lib/library";
const now = new Date(2027, 0, 13, 12).getTime();
const ago = (n: number) => new Date(2027, 0, 13 - n, 13).getTime();
const row: Shot = {
  id: "1",
  image: new Blob(),
  name: "poster.png",
  text: "Fern Studio",
  uploaded: now,
  status: "pending",
  ocr: "Sample",
  ...predict("Apply by 15 Jan 2027"),
};
test.each([
  ["Internship", "Career"],
  ["headphones ₹2,499", "Shopping"],
  ["Python tutorial", "Learning"],
  ["workshop", "Events"],
  ["npm install", "Development"],
  ["receipt", "Expenses"],
  ["family", "Personal"],
  ["₹100", "Uncertain"],
  ["tutorial receipt", "Uncertain"],
])("%s classification", (text, category) =>
  expect(predict(text).category).toBe(category),
);
test.each([
  "Apply by 15 Jan",
  "Apply by 01/02/2027",
  "Apply by 30 Feb 2027",
  "Apply by 1 Jany 2027",
  "Workshop on 22 Jan 2027",
  "Apply by 15 Jan 2027 or apply by 18 Jan 2027",
])("no invented deadline for %s", (text) => expect(predict(text).due).toBe(""));
test("event date", () =>
  expect(predict("Workshop on 22 January 2027").event).toBe("2027-01-22"));
test("deadline", () => expect(row.due).toBe("2027-01-15"));
test.each([
  ["2027-01-12", "Overdue"],
  ["2027-01-13", "Due today"],
  ["2027-01-16", "Due in 3d"],
  ["2027-01-17", ""],
])("deadline %s", (due, label) =>
  expect(reason({ ...row, due }, now)).toBe(label),
);
test.each([6, 7])("task age %i", (n) =>
  expect(reason({ ...row, due: "", created: ago(n) }, now)).toBe(
    n === 7 ? "Pending for 7+ days" : "",
  ),
);
test.each([13, 14])("unopened age %i", (n) =>
  expect(reason({ ...row, status: "suggested", uploaded: ago(n) }, now)).toBe(
    n === 14 ? "Unopened for 14+ days" : "",
  ),
);
test.each(["completed", "dismissed"] as const)("ignore %s", (status) =>
  expect(reason({ ...row, status }, now)).toBe(""),
);
test("urgent reason wins", () =>
  expect(reason({ ...row, uploaded: ago(20) }, now)).toBe("Due in 2d"));
test.each(["Fern Stdio", "FERN", "poster", "career", "apply"])(
  "find by %s",
  (term) => expect(search([row], term)).toEqual([row]),
);
test("removed item", () => expect(search([], "Fern")).toEqual([]));

test("an imported poster can be classified without acquiring any task fields", () => {
  const poster = shot(
    new Blob(),
    "poster.png",
    "Design internship. Apply by 15 Jan 2027",
  );
  expect(poster.category).toBe("Career");
  expect(hasTask(poster)).toBe(false);
  for (const key of ["title", "due", "created", "status"])
    expect(poster).not.toHaveProperty(key);
  expect(reason(poster, poster.uploaded)).toBe("");
});
test("legacy suggestions stay out of tasks and search while confirmed titles remain searchable", () => {
  const old = { ...row, status: "suggested" as const, title: "Moonstone" };
  expect(hasTask(old)).toBe(false);
  expect(search([old], "Moonstone")).toEqual([]);
  expect(search([row], row.title!)).toEqual([row]);
  for (const status of ["pending", "completed", "dismissed"] as const)
    expect(hasTask({ ...row, status })).toBe(true);
});
