import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const publicIconsDir = path.join(process.cwd(), "public", "icons");
const appDir = path.join(process.cwd(), "src", "app");
fs.mkdirSync(publicIconsDir, { recursive: true });

function iconSvg(size, { padded = true } = {}) {
  const radius = padded ? Math.round(size * 0.18) : 0;
  const ball = padded ? size * 0.32 : size * 0.38;
  const fontSize = Math.round(size * (padded ? 0.28 : 0.36));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#0f3329"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${ball}" fill="#e6c15a"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial Black, Arial, sans-serif" font-size="${fontSize}" fill="#13281f">B</text>
</svg>`;
}

async function tinyFaviconPng() {
  const width = 16;
  const height = 16;
  const bg = [15, 51, 41, 255];
  const gold = [230, 193, 90, 255];
  const grid = [
    "................",
    "................",
    "................",
    "...######.......",
    "...##...##......",
    "...##...##......",
    "...######.......",
    "...##...##......",
    "...##...##......",
    "...##...##......",
    "...######.......",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  const pixels = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const color = grid[y][x] === "#" ? gold : bg;
      pixels.set(color, (y * width + x) * 4);
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

async function pngFromSvg(size, options) {
  if (size <= 16) {
    return tinyFaviconPng();
  }
  return sharp(Buffer.from(iconSvg(size, options))).png().toBuffer();
}

async function writePng(file, size, options) {
  const png = await pngFromSvg(size, options);
  fs.writeFileSync(file, png);
  console.log("wrote", file);
  return png;
}

function buildIco(images) {
  const count = images.length;
  const headerSize = 6 + 16 * count;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  let offset = headerSize;
  images.forEach((image, index) => {
    const entry = 6 + index * 16;
    const dim = image.size >= 256 ? 0 : image.size;
    header.writeUInt8(dim, entry);
    header.writeUInt8(dim, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(image.data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.data.length;
  });

  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

await writePng(path.join(publicIconsDir, "icon-192.png"), 192, { padded: true });
await writePng(path.join(publicIconsDir, "icon-512.png"), 512, { padded: true });

const faviconSizes = [16, 32, 48, 256];
const faviconImages = [];
for (const size of faviconSizes) {
  faviconImages.push({
    size,
    data: await pngFromSvg(size, { padded: false }),
  });
}

const faviconPath = path.join(appDir, "favicon.ico");
fs.writeFileSync(faviconPath, buildIco(faviconImages));
console.log("wrote", faviconPath);

await writePng(path.join(appDir, "icon.png"), 512, { padded: false });
await writePng(path.join(appDir, "apple-icon.png"), 180, { padded: false });
