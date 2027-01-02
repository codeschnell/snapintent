import { test, expect } from "vitest";
import { answer, search, type Shot } from "../../src/lib/rules";
import { similar } from "../../src/lib/visual";
import {
  masked,
  splitTags,
  language,
  amountQuery,
  payments,
} from "../../src/lib/retrieval";
function row(text: string, overrides: Partial<Shot> = {}): Shot {
  return {
    text,
    id: "1",
    category: "Uncertain",
    ocr: "Edited",
    uploaded: 0,
    image: new Blob(),
    name: "sample.png",
    status: "suggested",
    title: "",
    due: "",
    ...overrides,
  };
}
const java = row("Map<String, Integer> counts = new HashMap<>();");
const script = row("const cache = new HashMap();", { language: "JavaScript" });
const query =
  "Can you find screenshots of code snippets that have Hashmap used in it?";
test.each([answer, search])(
  "code search keeps the identifier and excludes prose",
  (fn) => {
    const data = [
      java,
      script,
      row("HashMap tutorial"),
      row("const size = 2;"),
    ];
    expect(fn(data, query)).toEqual([java, script]);
    expect(fn(data, "Show Java code with HashMap")).toEqual([java]);
  },
);
test.each([
  ["def search(values):", "Python"],
  ["const a = 42;", "JavaScript"],
  ["let a: number = 10", "TypeScript"],
  ["SELECT name FROM users", "SQL"],
  ["Console.WriteLine(1);", "C#"],
  ["std::cout << x;", "C++"],
  ["System.out.println(x);", "Java"],
  ["int i = 0;", "Unknown"],
  ["Python tutorial", ""],
])("suggest a language for %s", (text, expected) =>
  expect(language({ text })).toBe(expected),
);
test("manual exclusions override code patterns", () =>
  expect(answer([{ ...java, language: "None" }], "Show code snippets")).toEqual(
    [],
  ));
test("payment range includes both examples and boundaries", () => {
  const good = [
    "Payment successful INR 58,000",
    "Paid Rs. 64000",
    "Amount paid: ₹54,000.00",
    "₹66,000 debited",
  ].map((t) => row(t));
  const others = [
    "₹66,000.01 debited",
    "Paid 53999.99",
    "Tickets ₹60,000",
    "Payment failed ₹60,000",
    "Paid ₹10\nBalance ₹60,000",
    "Transaction ID 60000",
  ].map((t) => row(t));
  const q = "show where I nearly paid around 60000Rs.";
  expect(answer([...others, ...good], q)).toEqual(good);
  expect(search(good, "paid ₹64,000")).toEqual([good[1]]);
  expect(amountQuery("around ₹60,000")).toMatchObject({
    min: 5400000,
    max: 6600000,
  });
});
test("Indian digit grouping and paise", () =>
  expect(payments("Paid INR 1,58,000.25")).toEqual([15800025]));
test("failed payments and ordinary prices do not count", () => {
  expect(payments("Payment successful ₹200 refunded")).toEqual([]);
  expect(payments("Unpaid invoice ₹500")).toEqual([]);
  expect(payments("Sale price ₹58,000")).toEqual([]);
});
test("tag search works without text", () => {
  const nature = row("", {
    tags: splitTags(" Bird, Rain, tree, #Bird,flower"),
  });
  expect(nature.tags).toEqual(["bird", "rain", "tree", "flower"]);
  const second = row("", { tags: ["rain"] });
  const set = [nature, second, row("A third image")];
  expect(answer(set, "show photos with bird or rain")).toEqual([
    nature,
    second,
  ]);
  expect(answer(set, "#bird and #rain")).toEqual([nature]);
  expect(search(set, "#flower")).toEqual([nature]);
  expect(search(set, "tree")).toEqual([nature]);
});
test.each([
  "Payment successful",
  "Username",
  "password",
  "Amount paid",
  "API_KEY",
  "UPI transaction",
  "OTP",
  "Receipt",
])("automatic mask for %s", (text) => expect(masked(row(text))).toBe(true));
test("hide while reading and on failures, allow explicit choices", () => {
  expect(masked(row("", { ocr: "Ready to scan" }))).toBe(true);
  expect(masked(row("", { ocr: "Scan failed · Open to retry" }))).toBe(true);
  expect(masked(java)).toBe(false);
  expect(masked({ ...java, privacy: "hide" })).toBe(true);
  expect(masked(row("Payment", { privacy: "show" }))).toBe(false);
});

test("only search confirmed outgoing payment amounts", () => {
  expect(payments("Payment successful INR58000.00 Balance ₹60,000")).toEqual([
    5800000,
  ]);
  expect(payments("Payment successful\n₹3000\n₹60,000")).toEqual([]);
  expect(payments("Payment successful\nPaid ₹3000\n₹60,000")).toEqual([300000]);
  expect(payments("Payment received ₹60,000")).toEqual([]);
  expect(payments("Paid 17/03/2026\n₹58,000")).toEqual([5800000]);
  expect(amountQuery("show me my 2026 payments around ₹60,000")).toMatchObject({
    min: 5400000,
    max: 6600000,
  });
  expect(amountQuery("show me a tutorial about Java 8")).toBeUndefined();
});
test("detected subjects take priority over incidental OCR mentions", () => {
  const bird = row("", {
    visual: { labels: ["bird"], vector: new Float32Array([1, 0]) },
  });
  const text = row("An article about bird photos");
  expect(answer([text, bird], "show images of a bird")).toEqual([bird]);
  expect(search([text, bird], "birds")).toEqual([bird]);
  expect(search([text, bird], "article")).toEqual([text]);
});
test("visual search ranks by pixels with no tags or recognized object required", () => {
  const visual = { labels: [], vector: new Float32Array([1, 0]) };
  const near = row("", {
    id: "near",
    visual: { labels: [], vector: new Float32Array([0.8, 0.6]) },
  });
  const exact = row("", { id: "exact", visual });
  const other = row("same file name", {
    id: "other",
    tags: ["bird"],
    visual: { labels: [], vector: new Float32Array([0, 1]) },
  });
  expect(similar([other, near, exact], { visual })).toEqual([exact, near]);
  expect(similar([other, near, exact], { visual, id: "exact" })).toEqual([
    near,
  ]);
});
