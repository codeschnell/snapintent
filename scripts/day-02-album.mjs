// Shared synthetic exercise. No interview notes or participant data.
import sharp from "sharp";
const cards = [
  ["Maple Works", "Design internship", "Apply by 09 Feb 2027"],
  ["North Pier", "Print workshop", "Event on 08 Feb 2027"],
  ["Lake Press", "Studio headphones", "Weekend offer"],
  ["Cedar Lab", "Research internship", "Apply by 21 Feb 2027"],
  ["Vale School", "Sorting tutorial", "Practice with lists"],
  ["Maple Works", "Portfolio review", "Event on 14 Feb 2027"],
  ["North Pier", "Design internship", "Apply by 18 Feb 2027"],
  ["Lake Press", "Design internship", "Apply by 17 Feb 2027"],
  ["Cedar Lab", "Python tutorial", "Working with data"],
  ["North Pier", "Studio open day", "Event on 24 Feb 2027"],
  ["Vale School", "Student discount", "Save 15 percent"],
  ["Cedar Lab", "Design internship", "Apply by 28 Feb 2027"],
];
const palette = ["#d9d2ff", "#ffe0c2", "#c7eddc", "#cde6ff"];

export async function dayTwoAlbum() {
  const files = [];
  for (const [i, [brand, title, detail]] of cards.entries()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720">
 <rect width="960" height="720" fill="${palette[i % 4]}"/>
 <g font-family="Arial,sans-serif" fill="#1d2037">
 <circle cx="80" cy="94" r="18"/><text x="120" y="108" font-size="42" font-weight="bold">${brand}</text>
 <path d="M64 164H896" stroke="#1d2037" stroke-width="3"/>
 <text x="60" y="374" font-size="72" font-weight="bold">${title}</text>
 <rect x="62" y="500" width="836" height="120" rx="22" fill="#fff"/>
 <text x="98" y="576" font-size="44">${detail}</text></g></svg>`;
    files.push({
      name: "IMG_" + String(i + 1).padStart(2, "0") + ".png",
      mimeType: "image/png",
      buffer: await sharp(Buffer.from(svg)).png().toBuffer(),
    });
  }
  return files;
}
