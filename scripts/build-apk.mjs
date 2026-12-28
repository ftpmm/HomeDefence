import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { cleanBuildOutputs } from './clean-build-outputs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

const args = process.argv.slice(2);
const getArgValue = (prefix) => {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : '';
};
const outputArg = getArgValue('--output=') || 'HomeDefence-v1.0.apk';
const apkOut = path.resolve(rootDir, outputArg);
const restoreTracked = args.includes('--restore');

function runCmd(cmd, cmdArgs, label) {
  console.log(`\n> ${label || `${cmd} ${cmdArgs.join(' ')}`}`);
  const res = spawnSync(cmd, cmdArgs, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: isWin,
  });
  if (res.status !== 0) {
    throw new Error(`Command failed (exit ${res.status}): ${cmd} ${cmdArgs.join(' ')}`);
  }
}

function bundleRef(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const m = html.match(/index-[A-Za-z0-9_-]+\.js/);
  return m ? m[0] : null;
}

function formatSize(bytes) {
  return `${(bytes / 1048576).toFixed(2)} MiB (${bytes} bytes)`;
}

function findApksigner() {
  const sdk =
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    (process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : '');
  if (!sdk) return null;
  const buildTools = path.join(sdk, 'build-tools');
  if (!fs.existsSync(buildTools)) return null;
  const binName = isWin ? 'apksigner.bat' : 'apksigner';
  const versions = fs
    .readdirSync(buildTools)
    .filter((v) => fs.existsSync(path.join(buildTools, v, binName)))
    .sort();
  return versions.length ? path.join(buildTools, versions[versions.length - 1], binName) : null;
}

console.log('====================================================');
console.log('  一键打包 Android APK（自动 clean，确保删资源后瘦身）');
console.log(`  输出: ${apkOut}`);
console.log('====================================================\n');

console.log('[1/4] 清空旧构建产物...');
cleanBuildOutputs();
runCmd('npm', ['run', 'build:all'], 'npm run build:all（含 tsc / vite / 小游戏 / cap sync）');

const distBundle = bundleRef(path.join(rootDir, 'dist', 'index.html'));
const androidBundle = bundleRef(
  path.join(rootDir, 'android', 'app', 'src', 'main', 'assets', 'public', 'index.html')
);
if (!distBundle || distBundle !== androidBundle) {
  throw new Error(`Web 与 Android bundle 不一致: dist=${distBundle}, android=${androidBundle}`);
}
console.log(`\n[check] Web / Android bundle 一致: ${distBundle}`);

const gradlew = path.join(rootDir, 'android', isWin ? 'gradlew.bat' : 'gradlew');
if (!fs.existsSync(gradlew)) {
  throw new Error(`未找到 Gradle 包装脚本: ${gradlew}`);
}
console.log('\n[2/4] Gradle clean + 编译 Debug APK（clean 避免旧资源残留空洞）...');
runCmd(gradlew, ['-p', 'android', 'clean', 'assembleDebug', '--no-daemon']);

const builtApk = path.join(rootDir, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
if (!fs.existsSync(builtApk)) {
  throw new Error(`未找到编译产物: ${builtApk}`);
}
console.log(`[check] APK 体积: ${formatSize(fs.statSync(builtApk).size)}`);

console.log('\n[3/4] 校验 APK 签名...');
const apksigner = findApksigner();
if (apksigner) {
  runCmd(apksigner, ['verify', '--print-certs', builtApk]);
} else {
  console.log('[warn] 未找到 apksigner，跳过签名校验（请检查 ANDROID_HOME / Android SDK）');
}

console.log('\n[4/4] 复制 APK 到输出路径...');
fs.copyFileSync(builtApk, apkOut);
console.log(`[OK] ${apkOut}  ${formatSize(fs.statSync(apkOut).size)}`);

if (restoreTracked) {
  runCmd('git', ['restore', '--source=HEAD', '--', 'android/', 'tt-minigame/', 'wx-minigame/'], '还原 tracked 构建产物差异');
} else {
  console.log('\n提示：如需还原构建产生的 tracked 产物差异，可运行:');
  console.log('  git restore --source=HEAD -- android/ tt-minigame/ wx-minigame/');
}
console.log('====================================================');
