import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildAssetManifest, readDefaultAssetVersion } from './assetManifest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const argSet = new Set(args);

function getArgValue(prefix) {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : '';
}

function bumpPatchVersion(ver) {
  const parts = String(ver || '1.0.3')
    .trim()
    .split('.');
  const lastIdx = parts.length - 1;
  const lastNum = Number(parts[lastIdx]);
  if (!Number.isNaN(lastNum)) {
    parts[lastIdx] = String(lastNum + 1);
    return parts.join('.');
  }
  return `${ver}.1`;
}

function syncVersionIntoConfigFiles(newVersion) {
  const targets = [
    path.join(rootDir, 'src/unified/cdnConfig.ts'),
    path.join(rootDir, 'wx-minigame/cdnConfig.js'),
    path.join(rootDir, 'tt-minigame/cdnConfig.js'),
  ];
  for (const filePath of targets) {
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    const updated = content.replace(
      /(assetVersion:\s*['"])([^'"]+)(['"])/,
      `$1${newVersion}$3`
    );
    if (updated !== content) {
      fs.writeFileSync(filePath, updated, 'utf8');
    }
  }
}

const positionalVersion = args.find((a) => !a.startsWith('-')) || '';
const flagVersion = getArgValue('--version=');
const shouldBump = argSet.has('--bump');
const shouldSyncConfig = argSet.has('--sync-config');
const prevBaselinePath = getArgValue('--diff-from=');

const baseVersion = readDefaultAssetVersion(rootDir);
const targetVersion =
  flagVersion || positionalVersion || (shouldBump ? bumpPatchVersion(baseVersion) : baseVersion);

const outDir = path.join(rootDir, 'cdn-release');
const prevVersionFile = prevBaselinePath
  ? path.resolve(rootDir, prevBaselinePath)
  : path.join(outDir, 'version.json');

let previousManifest = null;
if (fs.existsSync(prevVersionFile)) {
  try {
    previousManifest = JSON.parse(fs.readFileSync(prevVersionFile, 'utf8'));
  } catch {
    previousManifest = null;
  }
} else if (fs.existsSync(path.join(rootDir, 'dist/version.json'))) {
  try {
    previousManifest = JSON.parse(
      fs.readFileSync(path.join(rootDir, 'dist/version.json'), 'utf8')
    );
  } catch {
    previousManifest = null;
  }
}

const manifest = buildAssetManifest(rootDir, targetVersion);
const prevFiles = (previousManifest && previousManifest.files) || {};

const added = [];
const modified = [];
const removed = [];

Object.entries(manifest.files).forEach(([relPath, hash]) => {
  if (!(relPath in prevFiles)) added.push(relPath);
  else if (prevFiles[relPath] !== hash) modified.push(relPath);
});
Object.keys(prevFiles).forEach((relPath) => {
  if (!(relPath in manifest.files)) removed.push(relPath);
});

const changedFiles = [...added, ...modified];

// 1. 输出全量 CDN 热更包 (cdn-release/version.json + cdn-release/assets/)
const srcAssetsDir = path.join(rootDir, 'assets');
const outAssetsDir = path.join(outDir, 'assets');
if (fs.existsSync(outDir)) {
  fs.rmSync(outDir, { recursive: true, force: true });
}
fs.mkdirSync(outDir, { recursive: true });
fs.cpSync(srcAssetsDir, outAssetsDir, { recursive: true, force: true });
fs.writeFileSync(
  path.join(outDir, 'version.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

// 2. 若对比上一版本存在差异，额外生成仅含改动文件的增量补丁目录 (cdn-release/patch/)
const patchDir = path.join(outDir, 'patch');
if (previousManifest && changedFiles.length > 0) {
  fs.mkdirSync(patchDir, { recursive: true });
  fs.writeFileSync(
    path.join(patchDir, 'version.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );
  for (const relPath of changedFiles) {
    const srcFile = path.join(rootDir, relPath);
    const dstFile = path.join(patchDir, relPath);
    if (fs.existsSync(srcFile)) {
      fs.mkdirSync(path.dirname(dstFile), { recursive: true });
      fs.copyFileSync(srcFile, dstFile);
    }
  }
}

// 3. 同步更新各端本地资源产物
const syncedPlatforms = [];

// Web / Android dist/
const distDir = path.join(rootDir, 'dist');
if (fs.existsSync(distDir)) {
  fs.cpSync(srcAssetsDir, path.join(distDir, 'assets'), { recursive: true, force: true });
  fs.writeFileSync(
    path.join(distDir, 'version.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );
  syncedPlatforms.push('dist/ (Web & Android 静态资源 + version.json)');
}

// 微信 & 抖音小游戏随包启动图
const splashSrc = path.join(srcAssetsDir, 'textures/splash_key_art.jpg');
for (const mgDirName of ['wx-minigame', 'tt-minigame']) {
  const mgDir = path.join(rootDir, mgDirName);
  if (fs.existsSync(mgDir) && fs.existsSync(splashSrc)) {
    const splashDst = path.join(mgDir, 'assets/textures/splash_key_art.jpg');
    fs.mkdirSync(path.dirname(splashDst), { recursive: true });
    fs.copyFileSync(splashSrc, splashDst);
    syncedPlatforms.push(`${mgDirName}/assets/textures/splash_key_art.jpg`);
  }
}

if (shouldSyncConfig) {
  syncVersionIntoConfigFiles(targetVersion);
  syncedPlatforms.push('src/unified/cdnConfig.ts, wx-minigame/cdnConfig.js, tt-minigame/cdnConfig.js (基线版本号)');
}

// 4. 写入汇总报告 cdn-release/summary.json
const summaryReport = {
  assetVersion: manifest.assetVersion,
  previousVersion: previousManifest ? previousManifest.assetVersion : null,
  generatedAt: manifest.generatedAt,
  totalFiles: manifest.totalFiles,
  diff: {
    addedCount: added.length,
    modifiedCount: modified.length,
    removedCount: removed.length,
    added,
    modified,
    removed,
  },
  syncedPlatforms,
};
fs.writeFileSync(
  path.join(outDir, 'summary.json'),
  JSON.stringify(summaryReport, null, 2) + '\n',
  'utf8'
);

console.log('====================================================');
console.log(`  各端版本资源生成完成 (v${manifest.assetVersion})`);
console.log('====================================================');
console.log(`• 全量资源清单 : cdn-release/version.json (${manifest.totalFiles} 个文件)`);
console.log('• 全量资源目录 : cdn-release/assets/');
if (previousManifest) {
  console.log(
    `• 相对上版变化 : 对比 v${previousManifest.assetVersion} -> 新增 ${added.length} | 修改 ${modified.length} | 移除 ${removed.length}`
  );
  if (changedFiles.length > 0) {
    console.log('• 增量补丁目录 : cdn-release/patch/ (仅含变动文件 + version.json)');
  }
} else {
  console.log('• 增量对比     : 首次生成（无历史 version.json 基准）');
}
if (syncedPlatforms.length > 0) {
  console.log('• 已同步端目录 :');
  syncedPlatforms.forEach((p) => console.log(`    - ${p}`));
}
console.log('----------------------------------------------------');
console.log('下一步：');
console.log('  1. 将 cdn-release/version.json 与 cdn-release/assets/（或 cdn-release/patch/）上传到 HTTPS CDN 根目录');
console.log('  2. 四端启动时会自动对比 version.json，仅增量下载变动资源并缓存到本地');
console.log('====================================================');
