import { expect, test, vi, afterEach } from "vitest";
import { check } from "../../src/lib/library";

afterEach(() => vi.unstubAllGlobals());

test("the 10 MiB limit is inclusive and oversized files never reach the decoder", async () => {
  const close = vi.fn();
  const decode = vi.fn().mockResolvedValue({ close });
  vi.stubGlobal("createImageBitmap", decode);
  const bytes = new Uint8Array(10 * 1024 ** 2);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  const image = new Blob([bytes], { type: "image/png" });
  await check(image);
  expect(close).toHaveBeenCalledOnce();
  await expect(
    check(new Blob([image, "x"], { type: image.type })),
  ).rejects.toThrow("Too large");
  expect(decode).toHaveBeenCalledOnce();
});

test("a PNG header in a claimed JPEG fails before decoding", async () => {
  const decode = vi.fn();
  vi.stubGlobal("createImageBitmap", decode);
  const mismatch = new Blob(
    [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])],
    { type: "image/jpeg" },
  );
  await expect(check(mismatch)).rejects.toThrow("do not match");
  expect(decode).not.toHaveBeenCalled();
});
