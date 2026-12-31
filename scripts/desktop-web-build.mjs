import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const nextDir = path.join(root, ".next");
const webStashDir = path.join(root, ".next-web-stash");

function removeDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function restoreWebBuild() {
  if (!fs.existsSync(webStashDir)) return;
  removeDir(nextDir);
  fs.renameSync(webStashDir, nextDir);
}

if (!fs.existsSync(nextDir) && fs.existsSync(webStashDir)) {
  fs.renameSync(webStashDir, nextDir);
}

const hadWebBuild = fs.existsSync(nextDir);
if (hadWebBuild) {
  removeDir(webStashDir);
  fs.renameSync(nextDir, webStashDir);
}

let result;
try {
  result = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DESKTOP_BUILD: "1",
    },
  });
} finally {
  if (hadWebBuild) {
    restoreWebBuild();
  }
}

if (result?.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result?.status ?? 1);
