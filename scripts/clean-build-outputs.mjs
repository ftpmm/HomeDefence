import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

export const BUILD_OUTPUT_DIRS = [
  'dist',
  'android/app/src/main/assets/public',
  'android/capacitor-cordova-android-plugins',
];

function listFiles(dir) {
  const out = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else out.push(full);
    }
  };
  walk(dir);
  return out;
}

function removeEmptySubdirs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      const full = path.join(dir, entry.name);
      removeEmptySubdirs(full);
      try {
        fs.rmdirSync(full);
      } catch {
        // 非空目录保留
      }
    }
  }
}

/**
 * 清空构建产物目录，避免 Vite emptyOutDir / cap copy 触发回收站或批量删除保护，
 * 同时保证删除资源后不会残留旧图片、旧 bundle 与空目录。
 * 优先使用底层 find -type f -delete（Git Bash / Unix 下稳定）；
 * 若系统无 GNU find（如 Windows cmd / PowerShell）则回退到 Node unlinkSync。
 */
export function cleanBuildOutputs(dirs = BUILD_OUTPUT_DIRS) {
  let totalFiles = 0;
  for (const relDir of dirs) {
    const absDir = path.join(rootDir, relDir);
    if (!fs.existsSync(absDir)) continue;
    const before = listFiles(absDir).length;

    const findRes = spawnSync('find', [absDir, '-type', 'f', '-delete'], {
      stdio: 'ignore',
      shell: process.platform === 'win32',
    });
    let remaining = listFiles(absDir).length;

    if (findRes.status !== 0 || remaining > 0) {
      // 回退：Node 逐文件删除
      for (const file of listFiles(absDir)) {
        fs.unlinkSync(file);
      }
      remaining = listFiles(absDir).length;
    }

    removeEmptySubdirs(absDir);
    fs.mkdirSync(absDir, { recursive: true });
    totalFiles += before - remaining;
    console.log(`[clean] ${relDir}: removed ${before - remaining} files`);
    if (remaining > 0) {
      throw new Error(`Failed to clean ${relDir}: ${remaining} files left`);
    }
  }
  return totalFiles;
}
