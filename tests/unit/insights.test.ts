import { test, expect } from "vitest";
import { snippet, question, summarize } from "../../src/lib/insights";
import { predict } from "../../src/lib/rules";
test.each([
  "def sort(items):",
  "console.log('Hello')",
  "SELECT id FROM users",
  "const count = 3;",
  "for i in range(5):",
  "int main() {",
  "print(sorted([1,2]))",
])("code syntax %s", (text) => expect(snippet(text)).toBeTruthy());
test.each([
  "Discount code SAVE20",
  "Learn to code",
  "Python tutorial",
  "your verification code is 321",
  "code snippets in textbooks",
])("prose %s", (text) => expect(snippet(text)).toBe(""));
test("code request", () =>
  expect(
    question(
      "hey , can you please provide me all the screenshots that have code snippets in them",
    ),
  ).toEqual({ isCode: true, term: "" }));
test("promo codes", () =>
  expect(question("find promo code").isCode).toBe(false));
test("topic", () =>
  expect(question("show me all my internships").term).toBe("internship"));
test("category", () =>
  expect(predict("const a = 1").category).toBe("Development"));
test("preserve key lines", () =>
  expect(
    summarize(
      "Fern Studio\nDesign internship\nMore details\nApply by 15 Jan 2027",
    ),
  ).toBe("Fern Studio · Design internship · Apply by 15 Jan 2027"));
