import { expect, test } from "vitest";
import { summaryFor } from "../../src/lib/summary";
const row = { ocr: "Scanned", text: "9:41 AM\nShare\nLike\n@@" };
test("ignores phone chrome, prioritizes a caption and allows a correction", () => {
  expect(summaryFor(row)).toBe("");
  const photo = { ...row, captionV1: "A lake surrounded by trees." };
  expect(summaryFor(photo)).toBe(photo.captionV1);
  expect(summaryFor({ ...photo, summaryOverride: "Lake at sunrise" })).toBe(
    "Lake at sunrise",
  );
});
test("uses source details for a poster, code and payment", () => {
  expect(
    summaryFor({
      ...row,
      text: "Fern Studio\nDesign internship\nApply by 15 Jan 2027",
    }),
  ).toBe("Design internship at Fern Studio. Apply by 15 Jan 2027.");
  expect(summaryFor({ ...row, text: "print(sorted([3, 1, 2]))" })).toContain(
    "sorts data and prints output",
  );
  expect(
    summaryFor({ ...row, text: "Paid ₹58,000\nMerchant: Acme\n12 Jan 2027" }),
  ).toBe("Payment of ₹58,000 to Acme on 12 Jan 2027.");
  expect(summaryFor({ ...row, text: "Paid ₹50\nTotal ₹50" })).toBe(
    "Payment of ₹50.",
  );
});
test("never copies a password into a code summary", () => {
  expect(
    summaryFor({ ...row, text: "const password = 'secretString';" }),
  ).not.toContain("secretString");
});
