import Dexie, { type Table } from "dexie";
import { classify, type Shot } from "./rules";
const db = new Dexie("snapintent");
db.version(1).stores({ shots: "id,uploaded" });
db.version(2).stores({ folders: "id,&normalized" });
export type Folder = { id: string; name: string; normalized: string };
export const folders: Table<Folder, string> = db.table("folders");
export const library: Table<Shot, string> = db.table("shots");

const reviewFields = [
  "summaryOverride",
  "text",
  "ocr",
  "category",
  "categoryConfirmed",
  "privacy",
  "language",
  "tags",
  "title",
  "due",
  "status",
  "created",
] as const;
type ReviewField = (typeof reviewFields)[number];
type ReviewChanges = Partial<Pick<Shot, ReviewField>>;

function changed(original: Shot, latest: Shot, keys: readonly ReviewField[]) {
  return (
    original.uploaded !== latest.uploaded ||
    keys.some((key) =>
      key === "tags"
        ? JSON.stringify(original.tags ?? []) !==
          JSON.stringify(latest.tags ?? [])
        : original[key] !== latest[key],
    )
  );
}

// Compare against the snapshot the editor opened, inside the same write
// transaction. Background captions, favorites and view times can change freely.
export function saveReview(original: Shot, changes: ReviewChanges) {
  return db.transaction("rw", library, async () => {
    const latest = await library.get(original.id);
    if (!latest) return "removed";
    if (changed(original, latest, Object.keys(changes) as ReviewField[]))
      return "conflict";
    await library.update(original.id, changes);
    return "saved";
  });
}

// A confirmation only covers the screenshot and task that were reviewed.
export function deleteReviewed(original: Shot) {
  return db.transaction("rw", library, async () => {
    const latest = await library.get(original.id);
    if (!latest) return "removed";
    if (changed(original, latest, reviewFields)) return "conflict";
    await library.delete(original.id);
    return "deleted";
  });
}

// Dexie can wrap a DOMException in a transaction or per-record bulk error.
export function quotaExceeded(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { name, inner, failures, cause } = error as {
    name?: string;
    inner?: unknown;
    failures?: unknown[];
    cause?: unknown;
  };
  return (
    name === "QuotaExceededError" ||
    (Array.isArray(failures) && failures.some(quotaExceeded)) ||
    (!!inner && inner !== error && quotaExceeded(inner)) ||
    (!!cause && cause !== error && quotaExceeded(cause))
  );
}

export const fullStorage =
  "Browser storage is full. Free up space and try again.";

export async function saveBatch(
  rows: Shot[],
  folderId: string | undefined,
  hide: boolean,
) {
  // Wait for transaction commit before clearing the in-memory selection or starting OCR.
  const uploaded = Date.now();
  await db.transaction("rw", library, folders, async () => {
    if (folderId && !(await folders.get(folderId)))
      throw Error("Folder unavailable. Reopen Gallery and try again.");
    await library.bulkAdd(
      rows.map((row) => ({
        ...row,
        uploaded,
        folderId,
        privacy: hide ? ("hide" as const) : row.privacy,
      })),
    );
  });
}
export async function fileImages(
  ids: string[],
  destination: string,
  name: string,
) {
  return db.transaction("rw", folders, library, async () => {
    let folderId = destination;
    if (destination === "new") {
      const clean = name.trim().replace(/\s+/g, " ");
      if (!clean) throw Error("Enter a folder name.");
      const normalized = clean.normalize("NFKC").toLowerCase();
      if (await folders.where({ normalized }).count())
        throw Error("A folder with this name already exists.");
      folderId = crypto.randomUUID();
      await folders.add({ id: folderId, name: clean, normalized });
    } else if (folderId && !(await folders.get(folderId))) {
      throw Error("Choose an existing folder.");
    }
    if (ids.length) {
      const count = await library.bulkUpdate(
        ids.map((key) => ({
          key,
          changes: { folderId: folderId || undefined },
        })),
      );
      if (count !== ids.length)
        throw Error("Selection changed. Please select the images again.");
    }
    return folderId;
  });
}
export async function markViewed(id: string) {
  const viewed = Date.now();
  return (await library.update(id, { viewed })) ? viewed : undefined;
}
export const maxImageMiB = 10;
export const imageTypes = ["image/png", "image/jpeg", "image/webp"];
export async function check(image: Blob) {
  if (image.size > maxImageMiB * 1024 ** 2)
    throw Error(`Too large. Resize or compress to ${maxImageMiB} MiB or less.`);
  if (!image.size) throw Error("Empty file. Save a new copy and try again.");
  if (!imageTypes.includes(image.type))
    throw Error("Unsupported format. Export as PNG, JPEG or WebP.");
  const bytes = new Uint8Array(await image.slice(0, 12).arrayBuffer());
  const signature = String.fromCharCode(...bytes);
  if (
    !(image.type === "image/png"
      ? signature.startsWith("\x89PNG\r\n\x1a\n")
      : image.type === "image/jpeg"
        ? signature.startsWith("\xff\xd8\xff")
        : signature.startsWith("RIFF") && signature.slice(8) === "WEBP")
  )
    throw Error(
      "File contents do not match the format. Re-export the original image.",
    );
  try {
    const bitmap = await createImageBitmap(image);
    bitmap.close();
  } catch {
    throw Error("Cannot decode this image. Save a fresh copy and retry.");
  }
}
export function shot(image: Blob, name: string, text = ""): Shot {
  const { category } = classify(text);
  return {
    id: crypto.randomUUID(),
    image,
    name,
    text,
    uploaded: Date.now(),
    category,
    ocr: text ? "Sample" : "Ready to scan",
  };
}
export const samples = [
  [
    "Fern Studio",
    "Design internship",
    "Apply by 15 Jan 2027",
    "#c5eabf",
    "#124b38",
  ],
  ["Daybreak Audio", "Studio headphones", "₹2,499", "#ffd3ae", "#863b14"],
  [
    "Ink House",
    "Print workshop",
    "Workshop on 22 Jan 2027",
    "#ddd3ff",
    "#47278e",
  ],
  [
    "Python",
    "Sorting tutorial",
    "print(sorted([3, 1, 2]))",
    "#c5e6ff",
    "#173e70",
  ],
];
const birds = [
  { name: "Kingfisher", tags: ["tree", "branch", "blue", "orange"] },
  { name: "Hummingbird", tags: ["flower", "green", "hovering"] },
  { name: "Egret", tags: ["sky", "flight", "white"] },
];

async function birdSample(
  { name, tags }: (typeof birds)[number],
  index: number,
): Promise<Shot> {
  const species = name.toLowerCase();
  const response = await fetch(`/samples/${species}.webp`);
  if (!response.ok)
    throw Error("Could not load the bird samples. Please retry.");
  const image = await response.blob();
  await check(image);
  return {
    ...shot(image, name + ".webp"),
    id: "sample-" + species,
    category: "Personal",
    ocr: "Sample photo",
    tags: ["bird", species, ...tags],
    uploaded: Date.now() - (samples.length + index) * 60000,
  };
}

export async function demo() {
  const rows = await Promise.all(
    samples.map(async ([brand, heading, info, bg, ink], i) => {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 600;
      const c = canvas.getContext("2d")!;
      c.fillStyle = bg;
      c.fillRect(0, 0, 1000, 600);
      c.fillStyle = ink;
      c.font = "bold 48px Arial";
      c.fillText(brand, 60, 100);
      c.font = "bold 82px Arial";
      c.fillText(heading, 60, 336, 880);
      c.font = "50px Arial";
      c.fillText(info, 60, 510);
      c.translate(855, 115);
      for (let j = 0; j < 12; j++) {
        c.rotate(Math.PI / 6);
        c.fillRect(-10, -87, 20, 174);
      }
      const image = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) =>
          b ? resolve(b) : reject(Error("Cannot create sample")),
        ),
      );
      return {
        ...shot(image, brand + ".png", [brand, heading, info].join("\n")),
        id: "sample-" + i,
        uploaded: Date.now() - i * 60000,
      };
    }),
  );
  const photos = await Promise.all(birds.map(birdSample));
  await db.transaction("rw", library, async () => {
    for (const row of [...photos, ...rows])
      if (!(await library.get(row.id))) await library.add(row);
  });
}
