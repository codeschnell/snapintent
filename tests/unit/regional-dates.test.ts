import { expect, test } from "vitest";
import { predict } from "../../src/lib/rules";

test.each([
  "Payment due on 19 October 2030",
  "Submit your proposal by October 19, 2030",
  "Applications close on 19 Oct 2030",
  "Last date for registration: 19/10/2030",
  "Apply before 10-19-2030",
  "Deadline: 2030-10-19",
  "Submit by 19.10.2030",
  "Payment due: 19 Oct 2030",
  "Submit resume by 19 October 2030",
])("explicit deadline independent of category confidence: %s", (text) => {
  expect(predict(text).due).toBe("2030-10-19");
});

test.each([
  ["en-US", ["05-06", "06-05"]],
  ["en-IN", ["06-05", "05-06"]],
  ["de-DE", ["06-05", "05-06"]],
] as const)(
  "locale %s ranks ambiguous options without filling the date",
  (locale, options) => {
    expect(predict("Submit by 05/06/2030", undefined, locale)).toMatchObject({
      due: "",
      review: { year: "2030", options },
    });
  },
);

test("a missing year is never inferred, including for leap days", () => {
  expect(predict("Register by 29 Feb")).toMatchObject({
    due: "",
    review: { year: "", options: ["02-29"] },
  });
  expect(predict("Pay by 9/8", undefined, "en-IN").review).toEqual({
    year: "",
    options: ["08-09", "09-08"],
  });
});

test.each([
  "Payment due 31 Feb 2030",
  "Due 04/07/30",
  "Apply by 29 February 2030",
  "Do not submit by 20 Apr 2031",
  "No deadline: 1 March 2032",
  "Payment due 1 Jan 2031 or 5 Jan 2031",
  "Deadline 05/09/2030\nPay by 4 June 2030",
  "Gates open 7 May 2030",
  "Payment successful 7 May 2030",
  "Invoice 20/07/2030",
  "Apply by 31 April",
  "Deadline: 08-10/2030",
])("reject unsafe or unrelated date: %s", (text) => {
  expect(predict(text)).toMatchObject({ due: "", review: undefined });
});

test("event and registration dates stay separate", () => {
  expect(
    predict("Register by 20 Mar 2030\nEvent on 21 Mar 2030"),
  ).toMatchObject({
    event: "2030-03-21",
    due: "2030-03-20",
  });
});
