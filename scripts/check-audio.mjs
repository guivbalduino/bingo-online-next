import { access, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const audioDir = path.join(root, "public", "audio");
const expected = Array.from({ length: 75 }, (_, i) => i + 1);

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

const entries = await readdir(audioDir).catch(() => null);
if (!entries) {
  console.error(`Pasta ausente: ${audioDir}`);
  process.exit(1);
}

const missing = [];
const present = { mp3: 0, wav: 0 };

for (const n of expected) {
  const mp3 = path.join(audioDir, `${n}.mp3`);
  const wav = path.join(audioDir, `${n}.wav`);
  const hasMp3 = await exists(mp3);
  const hasWav = await exists(wav);

  if (hasMp3) present.mp3 += 1;
  if (hasWav) present.wav += 1;
  if (!hasMp3 && !hasWav) missing.push(n);
}

console.log(`Áudios em ${audioDir}`);
console.log(`  mp3: ${present.mp3}/75`);
console.log(`  wav: ${present.wav}/75`);

if (missing.length) {
  console.error(`  faltando: ${missing.join(", ")}`);
  process.exit(1);
}

const hasBingoMp3 = await exists(path.join(audioDir, "bingo.mp3"));
const hasBingoWav = await exists(path.join(audioDir, "bingo.wav"));
console.log(`  bingo: ${hasBingoMp3 || hasBingoWav ? "ok" : "faltando"}`);

if (!hasBingoMp3 && !hasBingoWav) {
  console.error("  faltando: bingo.mp3 ou bingo.wav");
  process.exit(1);
}

console.log("  ok: todos os números 1–75 têm pelo menos um arquivo.");
