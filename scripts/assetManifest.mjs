import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export function readDefaultAssetVersion(rootDir) {
  const envVer = process.env.VITE_ASSET_VERSION && process.env.VITE_ASSET_VERSION.trim();
  if (envVer) return envVer;

  try {
    const tsPath = path.resolve(rootDir, 'src/unified/cdnConfig.ts');
    const content = fs.readFileSync(tsPath, 'utf8');
    const match = content.match(/assetVersion:\s*['"]([^'"]+)['"]/);
    if (match && match[1]) return match[1];
  } catch {
    // ignore
  }
  return '1.0.3';
}

function collectAssetFiles(dirPath, rootDir, out = {}) {
  if (!fs.existsSync(dirPath)) return out;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectAssetFiles(fullPath, rootDir, out);
    } else if (entry.isFile()) {
      const rel = path.relative(rootDir, fullPath).replace(/\\/g, '/');
      const buf = fs.readFileSync(fullPath);
      const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
      out[rel] = hash;
    }
  }
  return out;
}

export function buildAssetManifest(rootDir, versionOverride) {
  const assetsDir = path.resolve(rootDir, 'assets');
  const files = collectAssetFiles(assetsDir, rootDir, {});
  const assetVersion =
    (versionOverride && String(versionOverride).trim()) || readDefaultAssetVersion(rootDir);

  return {
    assetVersion,
    generatedAt: new Date().toISOString(),
    totalFiles: Object.keys(files).length,
    files,
  };
}
