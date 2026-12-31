import { test, expect } from "vitest";
import { shot } from "../../src/lib/library";
import {
  answer,
  search,
  createSearchIndex,
  hasTask,
} from "../../src/lib/rules";

const poster = shot(
  new Blob(),
  "IMG_07.png",
  "North\nPier\nDesign internship\nApply by 18 Feb 2027",
);
const sale = shot(new Blob(), "IMG_08.png", "Headphones on sale");
const library = [sale, poster];
const index = createSearchIndex(library);

test("one snapshot supports mixed case, OCR line breaks and field-specific typos", () => {
  expect(search(library, "nOrTh pEr", index, "text")).toEqual([poster]);
  expect(search(library, "North Pier", index, "name")).toEqual([]);
  expect(search(library, "img_07.PNG", index, "name")).toEqual([poster]);
  expect(search(library, "CAREER", index)).toEqual([poster]);
  expect(search(library, "design internship", index, "summary")).toEqual([
    poster,
  ]);
  expect(
    answer(library, "Show me screenshots of North Pier", index, "text"),
  ).toEqual([poster]);
});
test("intent uses an optional suggestion or the confirmed title, without creating tasks", () => {
  expect(search(library, "compare prices", index, "intent")).toEqual([sale]);
  expect(hasTask(sale)).toBe(false);
  const confirmed = {
    ...sale,
    status: "completed" as const,
    title: "Check shipping costs",
  };
  const edited = [confirmed, poster];
  expect(search(edited, "compare prices", undefined, "intent")).toEqual([]);
  expect(search(edited, "shipping cost", undefined, "intent")).toEqual([
    confirmed,
  ]);
  expect(
    search(
      [{ ...sale, category: "Uncertain", categoryConfirmed: true }],
      "compare prices",
      undefined,
      "intent",
    ),
  ).toEqual([]);
});
test("memory of a deleted or out-of-scope item cannot add it back", () => {
  expect(search([sale], "North Pier", index, "text")).toEqual([]);
  expect(answer([poster], "compare prices", index, "intent")).toEqual([]);
  expect(search([sale], "IMG_07.png", index, "name")).toEqual([]);
  expect(search(library, "   ", index)).toEqual(library);
});
test("corrections replace the original searchable text and preserve manual summaries", () => {
  const changed = {
    ...poster,
    text: "Sequoia",
    summaryOverride: "Concert flyer",
  };
  const rows = [changed];
  const updated = createSearchIndex(rows);
  expect(search(rows, "North Pier", updated, "text")).toEqual([]);
  expect(search(rows, "SEQUOIA", updated, "text")).toEqual(rows);
  expect(search(rows, "concert", updated, "summary")).toEqual(rows);
});
