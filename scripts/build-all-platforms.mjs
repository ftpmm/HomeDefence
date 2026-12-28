import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { configureAndroidFullscreen } from './configure-android.mjs';
import { cleanBuildOutputs } from './clean-build-outputs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

const args = process.argv.slice(2);
const argSet = new Set(args);

function getArgValue(prefix) {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : '';
}

const versionOverride = getArgValue('--version=');
const targetsRaw = getArgValue('--targets=');
const allTargets = ['web', 'wx', 'tt', 'android'];
const selectedTargets = targetsRaw
  ? targetsRaw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => allTargets.includes(s))
  : allTargets;

const skipLint = argSet.has('--no-lint');
const strictAndroid = argSet.has('--strict-android');

function runCmd(cmd, cmdArgs, extraEnv = {}) {
  const res = spawnSync(cmd, cmdArgs, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: isWin,
    env: {
      ...process.env,
      ...extraEnv,
    },
  });
  if (res.status !== 0) {
    throw new Error(`Command failed: ${cmd} ${cmdArgs.join(' ')} (exit ${res.status})`);
  }
}

function dirSizeBytes(dirPath) {
  if (!fs.existsSync(dirPath)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) total += dirSizeBytes(full);
    else if (entry.isFile()) total += fs.statSync(full).size;
  }
  return total;
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const envOverrides = versionOverride ? { VITE_ASSET_VERSION: versionOverride } : {};
const summary = [];

console.log('====================================================');
console.log('  一键生成各端项目 (Web / 微信 / 抖音 / Android)');
console.log(`  目标端: ${selectedTargets.join(', ')}${versionOverride ? ` | 资源版本: ${versionOverride}` : ''}`);
console.log('====================================================\n');

const dirsToClean = ['dist'];
if (selectedTargets.includes('android')) {
  dirsToClean.push('android/app/src/main/assets/public', 'android/capacitor-cordova-android-plugins');
}
console.log('[0/4] 清空旧构建产物...');
cleanBuildOutputs(dirsToClean);
console.log('');

if (!skipLint) {
  console.log('[1/4] TypeScript 类型检查 (tsc --noEmit)...');
  runCmd('npx', ['tsc', '--noEmit'], envOverrides);
  console.log('');
}

if (selectedTargets.includes('web') || selectedTargets.includes('android')) {
  console.log('[2/4] 构建 Web / H5 生产包 (dist/)...');
  runCmd('npx', ['vite', 'build'], envOverrides);
  summary.push({
    target: 'Web / H5',
    dir: 'dist/',
    status: 'OK',
    size: formatSize(dirSizeBytes(path.join(rootDir, 'dist'))),
    note: '可直接部署至静态站点 / CDN',
  });
  console.log('');
}

const mgTargets = selectedTargets.filter((t) => t === 'wx' || t === 'tt');
if (mgTargets.length > 0) {
  console.log(`[3/4] 构建小游戏工程 (${mgTargets.join(', ')})...`);
  for (const t of mgTargets) {
    runCmd('node', ['scripts/build-minigames.mjs', t], envOverrides);
    const outDir = t === 'wx' ? 'wx-minigame' : 'tt-minigame';
    summary.push({
      target: t === 'wx' ? '微信小游戏' : '抖音小游戏',
      dir: `${outDir}/`,
      status: 'OK',
      size: formatSize(dirSizeBytes(path.join(rootDir, outDir))),
      note: t === 'wx' ? '使用微信开发者工具导入' : '使用抖音开发者工具导入',
    });
  }
  console.log('');
}

if (selectedTargets.includes('android')) {
  console.log('[4/4] 同步 Android / Google Play 工程 (Capacitor)...');
  const capBin = path.join(rootDir, 'node_modules', '@capacitor', 'cli');
  const androidDir = path.join(rootDir, 'android');
  if (!fs.existsSync(capBin)) {
    const msg =
      '未安装 @capacitor/cli，已跳过 android/ 同步（Web 产物 dist/ 已就绪；首次在本地构建 Android 请运行: npm i @capacitor/core @capacitor/cli @capacitor/android && npx cap add android）';
    console.log(`[Android] ${msg}\n`);
    if (strictAndroid) {
      throw new Error(msg);
    }
    summary.push({
      target: 'Android (Google Play)',
      dir: 'android/ (待初始化)',
      status: 'SKIPPED',
      size: '-',
      note: 'dist/ 已生成；需在本地安装 Capacitor 后运行 cap add/sync android',
    });
  } else {
    if (!fs.existsSync(androidDir)) {
      console.log('[Android] 检测到尚未生成 android/ 目录，正在执行 npx cap add android...');
      runCmd('npx', ['cap', 'add', 'android'], envOverrides);
    }
    runCmd('npx', ['cap', 'sync', 'android'], envOverrides);
    configureAndroidFullscreen(rootDir);
    summary.push({
      target: 'Android (Google Play)',
      dir: 'android/',
      status: 'OK',
      size: formatSize(dirSizeBytes(androidDir)),
      note: '使用 Android Studio 打开 android/ 构建 .aab / .apk',
    });
    console.log('');
  }
}

console.log('================ 各端项目生成完成 ================');
summary.forEach((item) => {
  console.log(
    `• ${item.target.padEnd(22)} [${item.status}]  目录: ${item.dir.padEnd(20)} 体积: ${item.size.padEnd(10)} (${item.note})`
  );
});
console.log('====================================================');
