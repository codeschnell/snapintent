import Dexie, { type Table } from "dexie";
import { predict, type Shot, categories, valid } from "./rules";
const db = new Dexie("snapintent");
db.version(1).stores({ shots: "id,uploaded" });
export const library: Table<Shot, string> = db.table("shots");
export async function check(image: Blob) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(image.type) ||
    image.size > 10 * 1024 ** 2
  )
    throw Error("Choose a PNG, JPEG or WebP up to 10 MB.");
  const bytes = new Uint8Array(await image.slice(0, 12).arrayBuffer());
  const signature = String.fromCharCode(...bytes);
  if (
    !(image.type === "image/png"
      ? signature.startsWith("\x89PNG\r\n\x1a\n")
      : image.type === "image/jpeg"
        ? signature.startsWith("\xff\xd8\xff")
        : signature.startsWith("RIFF") && signature.endsWith("WEBP"))
  )
    throw Error("Invalid image format.");
  const bitmap = await createImageBitmap(image);
  bitmap.close();
}
export function shot(image: Blob, name: string, text = ""): Shot {
  const { category, title, due } = predict(text);
  return {
    id: crypto.randomUUID(),
    image,
    name,
    text,
    uploaded: Date.now(),
    category,
    title,
    due,
    status: "suggested",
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
  ["Python", "Sorting tutorial", "Practice with lists", "#c5e6ff", "#173e70"],
];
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
  await db.transaction("rw", library, async () => {
    for (const row of rows)
      if (!(await library.get(row.id))) await library.add(row);
  });
}
export async function backup(rows: Shot[]) {
  if (
    !confirm(
      "This file contains private images and text. Keep it safe. Download?",
    )
  )
    return;
  const shots = await Promise.all(
    rows.map(async (row) => {
      const image = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(Error("Cannot read image"));
        r.readAsDataURL(row.image);
      });
      return { ...row, image };
    }),
  );
  const file = new Blob([JSON.stringify({ version: 1, shots })]);
  if (file.size > 64 * 1024 ** 2) throw Error("Backup exceeds 64 MB.");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = "snapintent-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export async function restore(file: File) {
  const bad = Error(
    "Invalid or unsupported backup. Choose a SnapIntent v1 file under 64 MB.",
  );
  if (file.size > 64 * 1024 ** 2) throw bad;
  const data = JSON.parse(await file.text());
  if (data?.version !== 1 || !Array.isArray(data.shots)) throw bad;
  const rows: Shot[] = [];
  for (const s of data.shots) {
    if (
      !s ||
      ![
        "id",
        "image",
        "name",
        "text",
        "title",
        "due",
        "ocr",
        "status",
        "category",
      ].every((k) => typeof s[k] === "string") ||
      !s.id ||
      rows.some((r) => r.id === s.id) ||
      !categories.includes(s.category) ||
      !["pending", "completed", "dismissed", "suggested"].includes(s.status) ||
      (s.due && !valid(s.due)) ||
      !Number.isFinite(s.uploaded) ||
      [s.created, s.viewed].some(
        (t) => t !== undefined && !Number.isFinite(t),
      ) ||
      !/^data:image\/(png|jpeg|webp);base64,/.test(s.image)
    )
      throw bad;
    const image = await (await fetch(s.image)).blob();
    await check(image);
    rows.push({ ...s, image });
  }
  if (
    confirm(
      "Merge " +
        rows.length +
        " screenshots? Matching IDs will be overwritten.",
    )
  )
    await db.transaction("rw", library, () => library.bulkPut(rows));
}
