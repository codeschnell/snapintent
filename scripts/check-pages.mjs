import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, lstatSync, renameSync } from "node:fs";
import { join, relative, sep } from "node:path";

const required = new Set(
  readFileSync(new URL("./pages-files.txt", import.meta.url), "utf8")
    .trim().split(/\r?\n/),
);
const root = "out";
if (!lstatSync(root).isDirectory()) throw Error("Expected a real out directory");
// Filter only generated copies. Leave public/ and the user's originals untouched.
if (process.argv.includes("--filter-samples")) {
  const samples = join(root, "samples");
  if (!lstatSync(samples).isDirectory() || !lstatSync(".next").isDirectory())
    throw Error("Expected a fresh Next.js build");
  const saved = join(mkdtempSync(join(".next", "pages-")), "samples");
  renameSync(samples, saved);
  mkdirSync(samples);
  for (const path of required) {
    if (!path.startsWith("samples/")) continue;
    const source = join(saved, path.slice("samples/".length));
    if (!lstatSync(source).isFile()) throw Error("Invalid sample: " + path);
    copyFileSync(source, join(root, path));
  }
}
let count = 0, bytes = 0, largest = 0;
const generated = /^_next\/static\/(?:chunks\/[\w./-]+[.-][\da-f]{8,}\.js|css\/[\da-f]+\.css|[\w-]+\/_(?:build|ssg)Manifest\.js)$/;
const assets = new Set();
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  const file = join(entry.parentPath, entry.name);
  const name = relative(root, file).split(sep).join("/");
  if (entry.isDirectory()) continue;
  // Next exports this one 404 route segment with a dot on Linux and a
  // directory on Windows. Consume the same manifest entry exactly once.
  const manifestName = name === "_not-found/__next._not-found.__PAGE__.txt"
    ? "_not-found/__next._not-found/__PAGE__.txt"
    : name;
  if (!entry.isFile() || !(required.delete(manifestName) || generated.test(name)))
    throw Error("Unexpected export entry: " + name);
  assets.add(name);
  const { size } = lstatSync(file);
  if (!size || size > 25 * 1024 ** 2) throw Error("Invalid asset size: " + name);
  if (++count > 20_000) throw Error("Exceeded Pages Free file limit");
  bytes += size;
  largest = Math.max(largest, size);
}
if (required.size) throw Error("Missing files: " + [...required].join(", "));
const html = readFileSync(join(root, "index.html"), "utf8");
const links = [...html.matchAll(/(?:href|src)="\/(_next\/static\/[^"?]+)/g)];
if (!links.length) throw Error("No Next.js assets in index.html");
for (const [, path] of links)
  if (!assets.has(path)) throw Error("Missing page asset: " + path);
console.log("Pages Free export check", { count, bytes, largest });
