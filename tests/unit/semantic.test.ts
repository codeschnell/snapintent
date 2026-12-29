import { expect, test } from "vitest";
import type { Shot } from "../../src/lib/rules";
import { description, rankScenes, mergeMatches } from "../../src/lib/semantic";

function row(id: string, score?: number): Shot {
  return {
    id,
    image: new Blob(),
    name: "file.png",
    uploaded: 0,
    text: "",
    category: "Uncertain",
    title: "",
    due: "",
    status: "suggested",
    ocr: "No text found",
    semanticV1:
      score === undefined
        ? undefined
        : new Float32Array([score, Math.sqrt(1 - score * score)]),
  };
}

test("preserves spatial relationships and colors in free-form requests", () => {
  expect(
    description(
      "Hey, can you please show me all the screenshots that have a yellow boat on a river in them?",
    ),
  ).toBe("a photo of a yellow boat on a river");
  expect(description("rainy street at night")).toBe(
    "a photo of rainy street at night",
  );
  expect(description("Show me photos with a pink umbrella")).toBe(
    "a photo of a pink umbrella",
  );
});
test.each([
  "",
  "show my screenshots",
  "code snippets with HashMap",
  "Java",
  "#orange and #tree",
  "tagged rain",
  "paid around ₹60,000",
  "12000",
])("keeps %s precise", (q) => {
  expect(description(q)).toBe("");
});
const query = new Float32Array([1, 0]);
test("scores untagged and hidden images, excludes missing or broken features and sorts by similarity", () => {
  const a = row("a", 0.26),
    b = row("b", 0.3),
    c = row("c", 0.21);
  b.privacy = "hide";
  c.tags = ["boat"];
  const { strong, closest } = rankScenes(
    [a, c, row("pending"), row("bad", NaN), b],
    query,
  );
  expect(strong).toEqual([b, a]);
  expect(closest).toEqual([b, a, c]);
  expect(mergeMatches([a, c], strong)).toEqual([b, a, c]);
});
test("offers a full ranking without claiming weak results are matches", () => {
  const a = row("a", 0.13),
    b = row("b", -0.1);
  expect(rankScenes([b, a], query)).toEqual({ strong: [], closest: [a, b] });
});
