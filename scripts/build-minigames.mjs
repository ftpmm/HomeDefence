import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';
import { buildAssetManifest } from './assetManifest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const entryFile = path.resolve(rootDir, 'src/unified/minigameEntry.ts');

const targetArg = process.argv[2] || 'all'; // 'wx' | 'tt' | 'all'
const targets = targetArg === 'all' ? ['wx', 'tt'] : [targetArg];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function syncLocalSplashArt(outDir) {
  const splashSrc = path.resolve(rootDir, 'assets/textures/splash_key_art.jpg');
  const splashDst = path.join(outDir, 'assets/textures/splash_key_art.jpg');
  if (fs.existsSync(splashSrc)) {
    ensureDir(path.dirname(splashDst));
    fs.copyFileSync(splashSrc, splashDst);
  }
}

function writeDouyinScaffold(ttDir) {
  ensureDir(ttDir);
  const wxDir = path.resolve(rootDir, 'wx-minigame');

  // game.json
  const gameJsonPath = path.join(ttDir, 'game.json');
  if (!fs.existsSync(gameJsonPath)) {
    const wxGameJson = JSON.parse(fs.readFileSync(path.join(wxDir, 'game.json'), 'utf8'));
    fs.writeFileSync(gameJsonPath, JSON.stringify(wxGameJson, null, 2) + '\n', 'utf8');
  }

  // cdnConfig.js
  const cdnPath = path.join(ttDir, 'cdnConfig.js');
  if (!fs.existsSync(cdnPath)) {
    fs.copyFileSync(path.join(wxDir, 'cdnConfig.js'), cdnPath);
  }

  // project.config.json (Douyin DevTools compatible)
  const projPath = path.join(ttDir, 'project.config.json');
  if (!fs.existsSync(projPath)) {
    const wxProj = JSON.parse(fs.readFileSync(path.join(wxDir, 'project.config.json'), 'utf8'));
    const ttProj = {
      ...wxProj,
      description: '怪物别想靠近 - 抖音小游戏统一内核版',
      appid: 'tt0000000000000000',
      projectname: 'home-defence-tt',
    };
    fs.writeFileSync(projPath, JSON.stringify(ttProj, null, 2) + '\n', 'utf8');
  }
}

async function buildTarget(target) {
  const isWx = target === 'wx';
  const outDir = path.resolve(rootDir, isWx ? 'wx-minigame' : 'tt-minigame');
  ensureDir(outDir);

  if (!isWx) {
    writeDouyinScaffold(outDir);
  }
  syncLocalSplashArt(outDir);

  const stubImagesPlugin = {
    name: 'stub-h5-images',
    setup(build) {
      build.onLoad({ filter: /\.(jpg|jpeg|png|webp|gif|svg)$/i }, () => ({
        contents: 'export default "";',
        loader: 'js',
      }));
    },
  };

  const bundledManifest = buildAssetManifest(rootDir);
  const outFile = path.join(outDir, 'game.js');
  await esbuild.build({
    entryPoints: [entryFile],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    target: ['es2018'],
    minify: false,
    outfile: outFile,
    plugins: [stubImagesPlugin],
    define: {
      __BUILD_PLATFORM__: JSON.stringify(target),
      __BUNDLED_ASSET_MANIFEST__: JSON.stringify(bundledManifest),
      'import.meta.env': '{}',
    },
    banner: {
      js: 'try { globalThis.__MINIGAME_CDN_CONFIG__ = require("./cdnConfig.js"); } catch (e) {}',
    },
    logLevel: 'info',
  });

  const stat = fs.statSync(outFile);
  console.log(
    `[build-minigames] Built ${target} -> ${path.relative(rootDir, outFile)} (${(stat.size / 1024).toFixed(1)} KB)`
  );
}

for (const t of targets) {
  if (t !== 'wx' && t !== 'tt') {
    throw new Error(`Unknown minigame target: ${t}`);
  }
  await buildTarget(t);
}
