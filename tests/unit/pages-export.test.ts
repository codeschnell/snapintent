import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { expect, test } from "vitest";

const nested = "_not-found/__next._not-found/__PAGE__.txt";
const flat = "_not-found/__next._not-found.__PAGE__.txt";

test("accept exactly one known Next 404 segment and reject extra files", () => {
  const cwd = mkdtempSync(join(tmpdir(), "snapintent-export-"));
  const write = (name: string, content = "fixture") => {
    const file = join(cwd, "out", name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  };
  const check = () =>
    spawnSync(process.execPath, [resolve("scripts/check-pages.mjs")], {
      cwd, encoding: "utf8",
    });
  try {
    const paths = readFileSync("scripts/pages-files.txt", "utf8").trim().split(/\r?\n/);
    for (const name of paths) if (name !== nested) write(name);
    write("_next/static/chunks/page-abcdef12.js");
    write("index.html", '<script src="/_next/static/chunks/page-abcdef12.js"></script>');
    expect(check().stderr).toContain("Missing files: " + nested);
    write(nested);
    expect(check().status).toBe(0);
    write(flat);
    expect(check().stderr).toContain("Unexpected export entry");
    rmSync(join(cwd, "out", nested));
    expect(check().status).toBe(0);
    write("samples/unreviewed.jpg");
    expect(check().stderr).toContain("Unexpected export entry: samples/unreviewed.jpg");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}, 15000);
