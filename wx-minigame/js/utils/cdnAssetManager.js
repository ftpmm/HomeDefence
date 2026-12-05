const cdnConfig = require('../../cdnConfig');

function normalizeRelPath(assetPath) {
  return String(assetPath || '')
    .trim()
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');
}

function normalizeBaseUrl(rawUrl) {
  return String(rawUrl || '')
    .trim()
    .replace(/\/+$/, '');
}

function getCdnBaseUrl() {
  return normalizeBaseUrl(cdnConfig && cdnConfig.cdnBaseUrl);
}

function isCdnEnabled() {
  return /^https?:\/\//i.test(getCdnBaseUrl());
}

const localAssetSet = new Set(
  Array.isArray(cdnConfig && cdnConfig.localAssets)
    ? cdnConfig.localAssets.map(normalizeRelPath).filter(Boolean)
    : []
);

function isLocalBundledAsset(assetPath) {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return true;
  if (/^https?:\/\//i.test(rel)) return false;
  return localAssetSet.has(rel);
}

function getSafeVersion() {
  const raw = (cdnConfig && cdnConfig.assetVersion) || '1.0.0';
  return String(raw).replace(/[^a-zA-Z0-9._-]/g, '_') || '1.0.0';
}

function resolveRemoteUrl(assetPath) {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return '';
  if (/^https?:\/\//i.test(rel)) return rel;
  if (isLocalBundledAsset(rel)) return rel;
  const base = getCdnBaseUrl();
  if (!base) return rel;
  return `${base}/${rel}`;
}

function isWxRuntime() {
  return typeof wx !== 'undefined' && typeof wx.downloadFile === 'function';
}

function getFs() {
  if (typeof wx !== 'undefined' && typeof wx.getFileSystemManager === 'function') {
    try {
      return wx.getFileSystemManager();
    } catch (e) {
      return null;
    }
  }
  return null;
}

function getCacheRootDir() {
  if (typeof wx !== 'undefined' && wx.env && wx.env.USER_DATA_PATH) {
    return `${wx.env.USER_DATA_PATH}/cdn_assets`;
  }
  return '';
}

function getVersionCacheDir() {
  const root = getCacheRootDir();
  return root ? `${root}/${getSafeVersion()}` : '';
}

function getCachedFilePath(assetPath) {
  const rel = normalizeRelPath(assetPath);
  const versionDir = getVersionCacheDir();
  if (!rel || !versionDir) return '';
  return `${versionDir}/${rel}`;
}

function ensureDirRecursive(fs, dirPath) {
  if (!fs || !dirPath) return;
  try {
    fs.accessSync(dirPath);
    return;
  } catch (e) {
    // directory does not exist yet
  }
  try {
    fs.mkdirSync(dirPath, { recursive: true });
    return;
  } catch (e) {
    // Fallback for runtimes where recursive option is unsupported
  }
  const parts = dirPath.split('/');
  let curr = '';
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) {
      if (i === 0) curr = '';
      continue;
    }
    curr = curr ? `${curr}/${part}` : part;
    if (curr === 'wxfile://usr' || curr === 'http://usr') continue;
    try {
      fs.accessSync(curr);
    } catch (err) {
      try {
        fs.mkdirSync(curr);
      } catch (mkdirErr) {
        // ignore race or root errors
      }
    }
  }
}

let staleCleaned = false;
function cleanupStaleVersionsOnce() {
  if (staleCleaned) return;
  staleCleaned = true;
  if (!cdnConfig || cdnConfig.enableLocalCache === false) return;
  const fs = getFs();
  const root = getCacheRootDir();
  const activeVersion = getSafeVersion();
  if (!fs || !root) return;
  try {
    const entries = fs.readdirSync(root);
    if (!Array.isArray(entries)) return;
    entries.forEach((entry) => {
      if (entry && entry !== activeVersion) {
        try {
          fs.rmdirSync(`${root}/${entry}`, { recursive: true });
        } catch (e) {
          // ignore cleanup failures
        }
      }
    });
  } catch (e) {
    // cache root does not exist yet
  }
}

const resolvedMemoryMap = new Map();
const inFlightMap = new Map();
let warnedMissingCdn = false;

function warnMissingCdnOnce() {
  if (warnedMissingCdn) return;
  warnedMissingCdn = true;
  if (typeof console !== 'undefined' && console.warn) {
    console.warn(
      '[CDN] 未在 wx-minigame/cdnConfig.js 中配置 cdnBaseUrl，当前尝试直接加载本地 assets/ 目录。正式打包前请填写有效的 HTTPS CDN 地址。'
    );
  }
}

function getImmediateAssetSrc(assetPath) {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return '';
  if (isLocalBundledAsset(rel)) return rel;
  if (resolvedMemoryMap.has(rel)) return resolvedMemoryMap.get(rel);

  if (isCdnEnabled() && cdnConfig.enableLocalCache !== false && isWxRuntime()) {
    const fs = getFs();
    const cachedPath = getCachedFilePath(rel);
    if (fs && cachedPath) {
      try {
        fs.accessSync(cachedPath);
        resolvedMemoryMap.set(rel, cachedPath);
        return cachedPath;
      } catch (e) {
        // not cached yet
      }
    }
  }

  return resolveRemoteUrl(rel);
}

function hasCachedLocalAsset(assetPath) {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return false;
  if (isLocalBundledAsset(rel)) return true;
  if (!isCdnEnabled()) return true;
  if (resolvedMemoryMap.has(rel)) return true;
  if (cdnConfig.enableLocalCache !== false && isWxRuntime()) {
    const fs = getFs();
    const cachedPath = getCachedFilePath(rel);
    if (fs && cachedPath) {
      try {
        fs.accessSync(cachedPath);
        resolvedMemoryMap.set(rel, cachedPath);
        return true;
      } catch (e) {
        return false;
      }
    }
  }
  return false;
}

function downloadSingleOnce(remoteUrl, timeoutMs) {
  return new Promise((resolve) => {
    try {
      wx.downloadFile({
        url: remoteUrl,
        timeout: timeoutMs,
        success(res) {
          if (res && res.statusCode >= 200 && res.statusCode < 300 && res.tempFilePath) {
            resolve({ ok: true, tempFilePath: res.tempFilePath });
          } else {
            resolve({
              ok: false,
              error: `HTTP_${res ? res.statusCode : 'UNKNOWN'}`,
            });
          }
        },
        fail(err) {
          resolve({
            ok: false,
            error: (err && err.errMsg) || 'DOWNLOAD_FAIL',
          });
        },
      });
    } catch (e) {
      resolve({ ok: false, error: (e && e.message) || 'DOWNLOAD_EXCEPTION' });
    }
  });
}

function persistTempFile(tempFilePath, targetPath) {
  const fs = getFs();
  if (!fs || !tempFilePath || !targetPath) return '';
  const lastSlash = targetPath.lastIndexOf('/');
  const parentDir = lastSlash > 0 ? targetPath.slice(0, lastSlash) : '';
  ensureDirRecursive(fs, parentDir);

  try {
    if (typeof fs.saveFileSync === 'function') {
      fs.saveFileSync(tempFilePath, targetPath);
      return targetPath;
    }
  } catch (e) {
    // try copyFileSync below
  }

  try {
    if (typeof fs.copyFileSync === 'function') {
      fs.copyFileSync(tempFilePath, targetPath);
      return targetPath;
    }
  } catch (e) {
    // ignore save error
  }
  return '';
}

function ensureAsset(assetPath) {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return Promise.resolve({ ok: false, src: '', fromCache: false });

  if (isLocalBundledAsset(rel)) {
    return Promise.resolve({ ok: true, src: rel, fromCache: true });
  }

  if (!isCdnEnabled()) {
    warnMissingCdnOnce();
    return Promise.resolve({ ok: true, src: rel, fromCache: true, cdnConfigured: false });
  }

  if (resolvedMemoryMap.has(rel)) {
    return Promise.resolve({
      ok: true,
      src: resolvedMemoryMap.get(rel),
      fromCache: true,
    });
  }

  if (inFlightMap.has(rel)) {
    return inFlightMap.get(rel);
  }

  cleanupStaleVersionsOnce();

  const remoteUrl = resolveRemoteUrl(rel);
  const useCache = cdnConfig.enableLocalCache !== false && isWxRuntime();

  const task = (async () => {
    if (!isWxRuntime()) {
      resolvedMemoryMap.set(rel, remoteUrl);
      return { ok: true, src: remoteUrl, fromCache: false };
    }

    const fs = useCache ? getFs() : null;
    const cachedPath = useCache ? getCachedFilePath(rel) : '';
    if (fs && cachedPath) {
      try {
        fs.accessSync(cachedPath);
        resolvedMemoryMap.set(rel, cachedPath);
        return { ok: true, src: cachedPath, fromCache: true };
      } catch (e) {
        // cache miss, proceed to download
      }
    }

    const retries = Math.max(0, Number((cdnConfig && cdnConfig.retryCount) ?? 1));
    const timeoutMs = Math.max(3000, Number((cdnConfig && cdnConfig.downloadTimeoutMs) || 20000));
    let dlRes = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      dlRes = await downloadSingleOnce(remoteUrl, timeoutMs);
      if (dlRes.ok) break;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    if (dlRes && dlRes.ok && dlRes.tempFilePath) {
      let finalSrc = dlRes.tempFilePath;
      if (fs && cachedPath) {
        const saved = persistTempFile(dlRes.tempFilePath, cachedPath);
        if (saved) finalSrc = saved;
      }
      resolvedMemoryMap.set(rel, finalSrc);
      return { ok: true, src: finalSrc, fromCache: false };
    }

    return {
      ok: false,
      src: remoteUrl,
      fromCache: false,
      error: (dlRes && dlRes.error) || 'DOWNLOAD_FAILED',
    };
  })().finally(() => {
    inFlightMap.delete(rel);
  });

  inFlightMap.set(rel, task);
  return task;
}

async function ensureAssetsBatch(assetPaths, onProgress) {
  const uniquePaths = Array.from(
    new Set((assetPaths || []).map(normalizeRelPath).filter(Boolean))
  );
  const total = uniquePaths.length;
  if (total === 0) {
    if (onProgress) onProgress({ completed: 0, total: 0, failed: [] });
    return { total: 0, completed: 0, failed: [] };
  }

  let completed = 0;
  const failed = [];
  const maxConcurrency = Math.max(
    1,
    Math.min(8, Number((cdnConfig && cdnConfig.maxConcurrency) || 5))
  );

  let nextIdx = 0;
  const runWorker = async () => {
    while (nextIdx < uniquePaths.length) {
      const idx = nextIdx++;
      const p = uniquePaths[idx];
      const res = await ensureAsset(p);
      if (!res || !res.ok) {
        failed.push(p);
      }
      completed += 1;
      if (onProgress) {
        onProgress({
          completed,
          total,
          failed: failed.slice(),
          currentPath: p,
        });
      }
    }
  };

  const workers = [];
  const workerCount = Math.min(maxConcurrency, uniquePaths.length);
  for (let i = 0; i < workerCount; i++) {
    workers.push(runWorker());
  }
  await Promise.all(workers);

  return { total, completed, failed };
}

module.exports = {
  cdnConfig,
  normalizeRelPath,
  getCdnBaseUrl,
  isCdnEnabled,
  isLocalBundledAsset,
  resolveRemoteUrl,
  getImmediateAssetSrc,
  hasCachedLocalAsset,
  ensureAsset,
  ensureAssetsBatch,
};
