import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const outDir = path.join(process.cwd(), "public", "icons");
fs.mkdirSync(outDir, { recursive: true });

async function make(size, fileName) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${Math.round(size * 0.18)}" fill="#0f3329"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.32}" fill="#e6c15a"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial Black, Arial, sans-serif" font-size="${Math.round(size * 0.28)}" fill="#13281f">B</text>
</svg>`;

  const file = path.join(outDir, fileName);
  await sharp(Buffer.from(svg)).png().toFile(file);
  console.log("wrote", file);
}

await make(192, "icon-192.png");
await make(512, "icon-512.png");
