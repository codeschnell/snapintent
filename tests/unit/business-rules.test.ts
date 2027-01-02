import { afterEach, describe, expect, test, vi } from "vitest";
import { check, shot } from "../../src/lib/library";
import {
  answer,
  classify,
  createSearchIndex,
  gemFor,
  hasTask,
  predict,
  search,
  taskChanges,
  type Shot,
} from "../../src/lib/rules";

const now = new Date(2027, 11, 31, 23, 59).getTime();
const poster: Shot = {
  ...shot(new Blob(), "Poster.png", "Internship at Willow Works"),
  uploaded: now,
  id: "poster",
};

describe("Upload validation", () => {
  afterEach(() => vi.unstubAllGlobals());
  test.each([
    ["image/jpeg", "", "Empty file"],
    ["image/svg+xml", "<svg/>", "Unsupported format"],
    ["image/webp", "RIFF1234WAVE", "do not match"],
    ["image/webp", "RIFFWEBP", "do not match"],
  ])("rejects %s %s before decoding", async (type, data, message) => {
    const decode = vi.fn();
    vi.stubGlobal("createImageBitmap", decode);
    await expect(check(new Blob([data], { type }))).rejects.toThrow(message);
    expect(decode).not.toHaveBeenCalled();
  });
  test("a JPEG signature alone cannot override decoder failure", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockRejectedValue(new Error("truncated")),
    );
    await expect(
      check(
        new Blob([new Uint8Array([255, 216, 255])], { type: "image/jpeg" }),
      ),
    ).rejects.toThrow("Cannot decode");
  });
  test("a decoded WebP is released immediately", async () => {
    const close = vi.fn();
    vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue({ close }));
    await check(new Blob(["RIFF1234WEBP"], { type: "image/webp" }));
    expect(close).toHaveBeenCalledOnce();
  });
});

describe("Calendar dates", () => {
  test.each([
    ["Apply by", ""],
    ["Apply by 31 April 2028", ""],
    ["Application deadline: 29 Feb 2100", ""],
    ["Apply by February 29, 2000", "2000-02-29"],
    ["Apply by 31 Dec 2027\nJanuary 1, 2028", ""],
    ["Apply by 31 Dec 2027\r\nPortfolio required", "2027-12-31"],
  ])("deadline in %s", (label, due) => {
    expect(predict("Internship\n" + label)).toMatchObject({
      due,
      checkDeadline: !due,
    });
  });
});

describe("Category evidence", () => {
  test.each([
    ["wholesale workshops", "Uncertain"],
    ["resume resume resume", "Uncertain"],
    ["resume hiring", "Career"],
    ["job opening\npayment successful", "Uncertain"],
  ])("%s becomes %s", (text, expected) =>
    expect(classify(text).category).toBe(expected),
  );
});

describe("Scoped retrieval", () => {
  const other = {
    ...poster,
    id: "other",
    name: "Flyer.png",
    text: "Willow Works",
  };
  const index = createSearchIndex([poster, other]);
  test("chat respects a shared name across folders", () => {
    expect(answer([other], "show me Willow Works", index, "text")).toEqual([
      other,
    ]);
  });
  test("an empty collection stays empty for a broad chat query", () => {
    expect(answer([], "show all images", index)).toEqual([]);
  });
  test("exact filename chat does not discard words belonging to the name", () => {
    expect(answer([poster], "The Poster.png", index, "name")).toEqual([]);
  });
  test("an explicit request keeps the complete filename", () => {
    const article = { ...other, name: "The Poster.png" };
    expect(
      answer([poster, article], "Can you please show me The Poster.png"),
    ).toEqual([article]);
  });
  test("a pasted filename cannot match OCR in an unrelated file", () => {
    expect(search([{ ...other, text: "Poster.png" }], "POSTER.PNG")).toEqual(
      [],
    );
  });
});

const task: Shot = {
  ...poster,
  title: "Review portfolio",
  created: now,
  status: "pending",
  due: "2028-01-03",
};
describe("Confirmed task changes", () => {
  const draft = {
    title: "  Send portfolio  ",
    due: "",
    status: "pending" as const,
  };
  test("confirming a legacy suggestion starts a new clock with no invented date", () => {
    const suggested = {
      ...poster,
      status: "suggested" as const,
      created: now - 1000,
    };
    expect(taskChanges(suggested, draft, now)).toEqual({
      title: "Send portfolio",
      due: "",
      created: now,
      status: "pending",
    });
    expect(hasTask(suggested)).toBe(false);
  });
  test.each(["completed", "dismissed"] as const)(
    "marking a task %s removes it from reminders but preserves its history",
    (status) => {
      const closed = {
        ...task,
        ...taskChanges(
          task,
          { ...draft, due: "2028-01-03", status },
          now + 1000,
        ),
      };
      expect(closed).toMatchObject({ status, created: now, due: "2028-01-03" });
      expect(hasTask(closed)).toBe(true);
      expect(gemFor(closed, now)).toBeUndefined();
    },
  );
  test("reopening an older saved task without a timestamp preserves its fallback age", () => {
    const closed = {
      ...task,
      created: undefined,
      status: "dismissed" as const,
    };
    const later = new Date(2028, 0, 8).getTime();
    const reopened = { ...closed, ...taskChanges(closed, draft, later) };
    expect(gemFor(reopened, later)?.group).toBe("Still pending");
  });
  test("removal clears all task fields and preserves the image and favorite", () => {
    const kept = { ...task, favorite: true, ...taskChanges(task, null) };
    expect(hasTask(kept)).toBe(false);
    expect(kept).toMatchObject({
      favorite: true,
      created: undefined,
      due: undefined,
      title: undefined,
      status: undefined,
    });
    expect(kept.image).toBe(poster.image);
  });
});
describe("Resurfacing across New Year", () => {
  test("January 3 is inside the December 31 deadline window", () => {
    expect(gemFor(task, now)?.label).toBe("Due in 3d");
  });
  test("January 4 remains outside the deadline window", () => {
    expect(gemFor({ ...task, due: "2028-01-04" }, now)).toBeUndefined();
  });
  test("a legacy pending task without a creation date falls back to upload", () => {
    expect(
      gemFor(
        { ...task, created: undefined, due: undefined },
        new Date(2028, 0, 7).getTime(),
      )?.group,
    ).toBe("Still pending");
  });
  test("a never-opened image qualifies at midnight on the fourteenth local day", () => {
    expect(gemFor(poster, new Date(2028, 0, 14).getTime())?.group).toBe(
      "Worth another look",
    );
  });
  test("opening an old image restarts the clock without creating a task", () => {
    const viewed = { ...poster, viewed: new Date(2028, 0, 13).getTime() };
    expect(gemFor(viewed, new Date(2028, 0, 14).getTime())).toBeUndefined();
    expect(hasTask(viewed)).toBe(false);
  });
});
