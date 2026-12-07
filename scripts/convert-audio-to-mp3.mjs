/**
 * Converte public/audio/*.wav → *.mp3 (requer ffmpeg no PATH).
 * Uso:
 *   npm run audio:mp3
 *   npm run audio:mp3:replace
 */
import { spawn } from "node:child_process";
import { access, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const removeWav = process.argv.includes("--remove-wav");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const audioDir = path.join(root, "public", "audio");

function run(cmd, args, { silent = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: silent ? "ignore" : "inherit",
      shell: process.platform === "win32",
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} saiu com código ${code}`));
    });
  });
}

try {
  await run("ffmpeg", ["-version"], { silent: true });
} catch {
  console.error("ffmpeg não encontrado no PATH. Instale e rode de novo.");
  process.exit(1);
}

const files = (await readdir(audioDir)).filter((f) => f.toLowerCase().endsWith(".wav"));
if (!files.length) {
  console.log("Nenhum WAV em public/audio.");
  process.exit(0);
}

for (const file of files) {
  const input = path.join(audioDir, file);
  const output = path.join(audioDir, file.replace(/\.wav$/i, ".mp3"));
  console.log(`→ ${file}`);
  await run("ffmpeg", ["-y", "-i", input, "-codec:a", "libmp3lame", "-qscale:a", "4", output]);
  if (removeWav) {
    await unlink(input);
  }
}

console.log(`Conversão concluída (${files.length} arquivos).`);
try {
  await access(path.join(audioDir, "1.mp3"));
  console.log("O app prefere MP3 automaticamente quando disponível.");
} catch {
  // ignore
}
