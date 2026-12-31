import { test, expect } from "vitest";
import { quotaExceeded } from "../../src/lib/library";

test("recognizes quota errors in transaction and bulk write failures", () => {
  const quota = new DOMException("Storage limit reached", "QuotaExceededError");
  expect(quotaExceeded(quota)).toBe(true);
  expect(quotaExceeded({ failures: [new Error(), { inner: quota }] })).toBe(
    true,
  );
  expect(quotaExceeded(new Error("Save failed", { cause: quota }))).toBe(true);
});

test("unrelated failures do not report a full library", () => {
  expect(quotaExceeded({ failures: [new Error("QuotaExceededError")] })).toBe(
    false,
  );
  expect(quotaExceeded(new DOMException("Invalid key", "DataError"))).toBe(
    false,
  );
  expect(quotaExceeded(undefined)).toBe(false);
});
