import { AssetManifest, getBundledAssetManifest, getCdnConfig } from '../cdnConfig';
import { getMiniGameApi, isMiniGameRuntime } from '../platform';
import { getStorage, setStorage } from './adapter';

export const cdnConfig = getCdnConfig();

const META_STORAGE_KEY = 'home_defence_asset_meta_v1';
const IDB_DB_NAME = 'home_defence_hot_assets_v1';
const IDB_STORE_NAME = 'assets';

interface StoredAssetMeta {
  assetVersion: string;
  cdnBaseUrl?: string;
  files: Record<string, string>;
}

export interface AssetUpdateCheckResult {
  checked: boolean;
  hasUpdate: boolean;
  currentVersion: string;
  remoteVersion: string;
  outdatedPaths: string[] | null; // null => full refresh when remote manifest omits per-file hashes
  updateAllOnRemote: boolean;
  source: 'remote' | 'same-origin' | 'offline' | 'disabled';
  error?: string;
}

export function normalizeRelPath(assetPath: string): string {
  return String(assetPath || '')
    .trim()
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');
}

function normalizeBaseUrl(rawUrl: string): string {
  return String(rawUrl || '')
    .trim()
    .replace(/\/+$/, '');
}

export function compareAssetVersions(a: string, b: string): number {
  const pa = String(a || '0')
    .trim()
    .split(/[^0-9a-zA-Z]+/)
    .filter(Boolean);
  const pb = String(b || '0')
    .trim()
    .split(/[^0-9a-zA-Z]+/)
    .filter(Boolean);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const sa = pa[i] ?? '0';
    const sb = pb[i] ?? '0';
    const na = /^\d+$/.test(sa) ? Number(sa) : NaN;
    const nb = /^\d+$/.test(sb) ? Number(sb) : NaN;
    if (!Number.isNaN(na) && !Number.isNaN(nb)) {
      if (na !== nb) return na > nb ? 1 : -1;
    } else if (sa !== sb) {
      return sa > sb ? 1 : -1;
    }
  }
  return 0;
}

function canFetchUrlInCurrentOrigin(url: string): boolean {
  if (!url) return false;
  if (isMiniGameRuntime()) return /^https?:\/\//i.test(url);
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.protocol === 'https:' && /^http:\/\//i.test(url)) {
      return false;
    }
  }
  return /^https?:\/\//i.test(url) || url.startsWith('/') || url.startsWith('./');
}

function getSafeVersion(ver?: string): string {
  const raw = ver || activeVersionOverride || getCdnConfig().assetVersion || '1.0.0';
  return String(raw).replace(/[^a-zA-Z0-9._-]/g, '_') || '1.0.0';
}

// Runtime hot-update state
let activeVersionOverride = '';
let activeBaseUrlOverride = '';
let activeBaselineMeta: StoredAssetMeta | null = null;
let pendingRemoteManifest: AssetManifest | null = null;
let outdatedPathSet = new Set<string>();
let allRemoteUpdateMode = false;
const hotUpdatedFiles = new Set<string>();
const downloadedHashMap: Record<string, string> = {};

const resolvedMemoryMap = new Map<string, string>();
const objectUrlMap = new Map<string, string>();
const inFlightMap = new Map<string, Promise<any>>();
let warnedMissingCdn = false;
let warnedHttpMixedContent = false;
let staleCleanedVersion = '';

function readStoredMeta(): StoredAssetMeta | null {
  try {
    const rawStr = getStorage(META_STORAGE_KEY);
    if (!rawStr) return null;
    const raw: any = typeof rawStr === 'string' ? JSON.parse(rawStr) : rawStr;
    if (!raw || typeof raw !== 'object') return null;
    if (typeof raw.assetVersion !== 'string') return null;
    return {
      assetVersion: raw.assetVersion,
      cdnBaseUrl: typeof raw.cdnBaseUrl === 'string' ? raw.cdnBaseUrl : undefined,
      files: raw.files && typeof raw.files === 'object' ? { ...raw.files } : {},
    };
  } catch {
    return null;
  }
}

function writeStoredMeta(meta: StoredAssetMeta): void {
  try {
    setStorage(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

function openHotAssetDb(): Promise<IDBDatabase | null> {
  if (isMiniGameRuntime() || typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
          db.createObjectStore(IDB_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGetBlob(key: string): Promise<Blob | null> {
  const db = await openHotAssetDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, 'readonly');
      const req = tx.objectStore(IDB_STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutBlob(key: string, blob: Blob): Promise<boolean> {
  const db = await openHotAssetDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
      const req = tx.objectStore(IDB_STORE_NAME).put(blob, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbListKeys(): Promise<string[]> {
  const db = await openHotAssetDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, 'readonly');
      const req = tx.objectStore(IDB_STORE_NAME).getAllKeys();
      req.onsuccess = () =>
        resolve(Array.isArray(req.result) ? req.result.map((k) => String(k)) : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

async function idbClearStaleVersions(keepVersion: string): Promise<void> {
  const db = await openHotAssetDb();
  if (!db) return;
  const keys = await idbListKeys();
  const prefix = keepVersion ? `${keepVersion}::` : '';
  const toDelete = keys.filter((k) => !prefix || !k.startsWith(prefix));
  if (toDelete.length === 0) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
      const store = tx.objectStore(IDB_STORE_NAME);
      toDelete.forEach((k) => store.delete(k));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function registerObjectUrl(rel: string, blob: Blob): string {
  const prev = objectUrlMap.get(rel);
  if (prev && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(prev);
    } catch {
      // ignore
    }
  }
  const url = URL.createObjectURL(blob);
  objectUrlMap.set(rel, url);
  resolvedMemoryMap.set(rel, url);
  hotUpdatedFiles.add(rel);
  return url;
}

async function hydrateHotAssetsFromIdb(version: string): Promise<void> {
  if (isMiniGameRuntime()) return;
  const keys = await idbListKeys();
  const prefix = `${version}::`;
  const matching = keys.filter((k) => k.startsWith(prefix));
  for (const k of matching) {
    const rel = normalizeRelPath(k.slice(prefix.length));
    if (!rel || resolvedMemoryMap.has(rel)) continue;
    const blob = await idbGetBlob(k);
    if (blob) {
      registerObjectUrl(rel, blob);
    }
  }
}

function initBaselineMeta(): StoredAssetMeta {
  if (activeBaselineMeta) return activeBaselineMeta;
  const cfg = getCdnConfig();
  const bundled = getBundledAssetManifest();
  const stored = readStoredMeta();

  if (isMiniGameRuntime()) {
    const baseVer =
      stored && compareAssetVersions(stored.assetVersion, cfg.assetVersion) >= 0
        ? stored.assetVersion
        : cfg.assetVersion;
    const localFiles: Record<string, string> = {};
    getLocalAssetSet().forEach((rel) => {
      if (bundled.files && bundled.files[rel]) {
        localFiles[rel] = String(bundled.files[rel]);
      }
    });
    activeBaselineMeta = {
      assetVersion: baseVer,
      cdnBaseUrl: (stored && stored.cdnBaseUrl) || cfg.cdnBaseUrl,
      files:
        stored && stored.assetVersion === baseVer
          ? { ...localFiles, ...stored.files }
          : { ...localFiles },
    };
    activeVersionOverride = baseVer;
    return activeBaselineMeta;
  }

  const bundledVer = bundled.assetVersion || cfg.assetVersion;
  if (stored && compareAssetVersions(stored.assetVersion, bundledVer) > 0) {
    activeBaselineMeta = stored;
    activeVersionOverride = stored.assetVersion;
    if (stored.cdnBaseUrl) activeBaseUrlOverride = stored.cdnBaseUrl;
  } else {
    activeBaselineMeta = {
      assetVersion: bundledVer,
      files: { ...(bundled.files || {}) },
    };
    activeVersionOverride = bundledVer;
    if (stored && compareAssetVersions(bundledVer, stored.assetVersion) >= 0) {
      writeStoredMeta(activeBaselineMeta);
      void idbClearStaleVersions('');
    }
  }
  return activeBaselineMeta;
}

export function getActiveAssetVersion(): string {
  initBaselineMeta();
  return activeVersionOverride || getCdnConfig().assetVersion;
}

export function getCdnBaseUrl(): string {
  if (activeBaseUrlOverride) return normalizeBaseUrl(activeBaseUrlOverride);
  const cfgBase = normalizeBaseUrl(getCdnConfig().cdnBaseUrl);
  if (!isMiniGameRuntime()) {
    if (!cfgBase) return '';
    if (!canFetchUrlInCurrentOrigin(cfgBase)) {
      if (!warnedHttpMixedContent) {
        warnedHttpMixedContent = true;
        console.info(
          '[AssetUpdater] 当前页面为 HTTPS，忽略非 HTTPS 的 CDN 地址，将检查同源清单或使用本地打包资源。'
        );
      }
      return '';
    }
    return cfgBase;
  }
  return cfgBase;
}

export function isCdnEnabled(): boolean {
  const base = getCdnBaseUrl();
  if (!isMiniGameRuntime()) {
    return Boolean(base && canFetchUrlInCurrentOrigin(base));
  }
  return /^https?:\/\//i.test(base);
}

function getLocalAssetSet(): Set<string> {
  const cfg = getCdnConfig();
  return new Set(
    Array.isArray(cfg.localAssets)
      ? cfg.localAssets.map(normalizeRelPath).filter(Boolean)
      : []
  );
}

export function isLocalBundledAsset(assetPath: string): boolean {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return true;
  if (/^https?:\/\//i.test(rel)) return false;
  if (outdatedPathSet.has(rel) || hotUpdatedFiles.has(rel)) return false;
  if (!isMiniGameRuntime()) return !allRemoteUpdateMode;
  return getLocalAssetSet().has(rel);
}

export function resolveRemoteUrl(assetPath: string): string {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return '';
  if (/^https?:\/\//i.test(rel)) return rel;
  if (isLocalBundledAsset(rel)) return rel;
  const base = getCdnBaseUrl();
  if (!base) return rel;
  return `${base}/${rel}`;
}

function buildVersionedUrl(baseOrRel: string, rel: string): string {
  const ver =
    (pendingRemoteManifest &&
      pendingRemoteManifest.files &&
      pendingRemoteManifest.files[rel]) ||
    getSafeVersion();
  const sep = baseOrRel.includes('?') ? '&' : '?';
  return `${baseOrRel}${sep}v=${encodeURIComponent(ver)}`;
}

function isMiniGameDownloadSupported(): boolean {
  const mg = getMiniGameApi();
  return Boolean(mg && typeof mg.downloadFile === 'function');
}

function getFs(): any | null {
  const mg = getMiniGameApi();
  if (mg && typeof mg.getFileSystemManager === 'function') {
    try {
      return mg.getFileSystemManager();
    } catch {
      return null;
    }
  }
  return null;
}

function getCacheRootDir(): string {
  const mg = getMiniGameApi();
  if (mg && mg.env && mg.env.USER_DATA_PATH) {
    return `${mg.env.USER_DATA_PATH}/cdn_assets`;
  }
  return '';
}

function getVersionCacheDir(ver?: string): string {
  const root = getCacheRootDir();
  return root ? `${root}/${getSafeVersion(ver)}` : '';
}

function getCachedFilePath(assetPath: string, ver?: string): string {
  const rel = normalizeRelPath(assetPath);
  const versionDir = getVersionCacheDir(ver);
  if (!rel || !versionDir) return '';
  return `${versionDir}/${rel}`;
}

function ensureDirRecursive(fs: any, dirPath: string): void {
  if (!fs || !dirPath) return;
  try {
    fs.accessSync(dirPath);
    return;
  } catch {
    // does not exist yet
  }
  try {
    fs.mkdirSync(dirPath, { recursive: true });
    return;
  } catch {
    // fallback below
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
    if (curr === 'wxfile://usr' || curr === 'ttfile://user' || curr === 'http://usr') continue;
    try {
      fs.accessSync(curr);
    } catch {
      try {
        fs.mkdirSync(curr);
      } catch {
        // ignore race
      }
    }
  }
}

function cleanupStaleVersionsOnce(): void {
  const activeVersion = getSafeVersion();
  if (staleCleanedVersion === activeVersion) return;
  staleCleanedVersion = activeVersion;

  if (!isMiniGameRuntime()) {
    void idbClearStaleVersions(activeVersion);
    return;
  }

  if (getCdnConfig().enableLocalCache === false) return;
  const fs = getFs();
  const root = getCacheRootDir();
  if (!fs || !root) return;
  try {
    const entries = fs.readdirSync(root);
    if (!Array.isArray(entries)) return;
    entries.forEach((entry: string) => {
      if (entry && entry !== activeVersion) {
        try {
          fs.rmdirSync(`${root}/${entry}`, { recursive: true });
        } catch {
          // ignore
        }
      }
    });
  } catch {
    // ignore
  }
}

function warnMissingCdnOnce(): void {
  if (warnedMissingCdn || !isMiniGameRuntime()) return;
  warnedMissingCdn = true;
  if (typeof console !== 'undefined' && console.warn) {
    console.warn('[CDN] 未配置 cdnBaseUrl，当前尝试直接加载本地 assets/ 目录。');
  }
}

function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<any | null> {
  if (isMiniGameRuntime()) {
    const mg = getMiniGameApi();
    if (!mg || typeof mg.request !== 'function') return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        mg.request({
          url,
          method: 'GET',
          dataType: 'json',
          timeout: timeoutMs,
          success(res: any) {
            if (res && res.statusCode >= 200 && res.statusCode < 300 && res.data) {
              if (typeof res.data === 'string') {
                try {
                  resolve(JSON.parse(res.data));
                } catch {
                  resolve(null);
                }
              } else {
                resolve(res.data);
              }
            } else {
              resolve(null);
            }
          },
          fail() {
            resolve(null);
          },
        });
      } catch {
        resolve(null);
      }
    });
  }

  if (typeof fetch !== 'function') return Promise.resolve(null);
  return new Promise((resolve) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => {
      try {
        controller?.abort();
      } catch {
        // ignore
      }
      resolve(null);
    }, timeoutMs);

    fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    })
      .then((res) => {
        clearTimeout(timer);
        if (!res.ok) {
          resolve(null);
          return;
        }
        return res.json().then(resolve).catch(() => resolve(null));
      })
      .catch(() => {
        clearTimeout(timer);
        resolve(null);
      });
  });
}

export async function checkForAssetUpdates(): Promise<AssetUpdateCheckResult> {
  const baseline = initBaselineMeta();
  const cfg = getCdnConfig();
  const currentVersion = baseline.assetVersion || cfg.assetVersion;

  if (!isMiniGameRuntime() && compareAssetVersions(currentVersion, getBundledAssetManifest().assetVersion || cfg.assetVersion) > 0) {
    await hydrateHotAssetsFromIdb(currentVersion);
  }

  if (cfg.enableRemoteVersionCheck === false) {
    return {
      checked: false,
      hasUpdate: false,
      currentVersion,
      remoteVersion: currentVersion,
      outdatedPaths: [],
      updateAllOnRemote: false,
      source: 'disabled',
    };
  }

  const manifestPath = normalizeRelPath(cfg.versionManifestPath || 'version.json') || 'version.json';
  const cdnBase = getCdnBaseUrl();
  let manifestUrl = '';
  let sourceType: 'remote' | 'same-origin' = 'remote';

  if (cdnBase && canFetchUrlInCurrentOrigin(cdnBase)) {
    manifestUrl = `${cdnBase}/${manifestPath}`;
    sourceType = 'remote';
  } else if (
    !isMiniGameRuntime() &&
    typeof window !== 'undefined' &&
    window.location &&
    /^https?:$/i.test(window.location.protocol)
  ) {
    manifestUrl = `./${manifestPath}`;
    sourceType = 'same-origin';
  }

  if (!manifestUrl) {
    return {
      checked: false,
      hasUpdate: false,
      currentVersion,
      remoteVersion: currentVersion,
      outdatedPaths: [],
      updateAllOnRemote: false,
      source: 'offline',
    };
  }

  const timeoutMs = Math.max(1200, Number(cfg.versionCheckTimeoutMs || 3500));
  const sep = manifestUrl.includes('?') ? '&' : '?';
  const rawManifest = await fetchJsonWithTimeout(`${manifestUrl}${sep}t=${Date.now()}`, timeoutMs);

  if (!rawManifest || typeof rawManifest !== 'object') {
    return {
      checked: false,
      hasUpdate: false,
      currentVersion,
      remoteVersion: currentVersion,
      outdatedPaths: [],
      updateAllOnRemote: false,
      source: 'offline',
      error: 'MANIFEST_UNREACHABLE',
    };
  }

  const remoteVersion = String(rawManifest.assetVersion || rawManifest.version || '').trim();
  if (!remoteVersion) {
    return {
      checked: true,
      hasUpdate: false,
      currentVersion,
      remoteVersion: currentVersion,
      outdatedPaths: [],
      updateAllOnRemote: false,
      source: sourceType,
    };
  }

  const remoteFiles: Record<string, string> | null =
    rawManifest.files && typeof rawManifest.files === 'object' ? rawManifest.files : null;
  const manifestCdnBase = normalizeBaseUrl(rawManifest.cdnBaseUrl || '');
  const effectiveRemoteBase =
    manifestCdnBase && canFetchUrlInCurrentOrigin(manifestCdnBase)
      ? manifestCdnBase
      : sourceType === 'remote'
        ? cdnBase
        : '';

  const cmp = compareAssetVersions(remoteVersion, currentVersion);
  const changedByHash: string[] = [];
  if (remoteFiles) {
    Object.entries(remoteFiles).forEach(([rawPath, hash]) => {
      const rel = normalizeRelPath(rawPath);
      if (!rel) return;
      if (baseline.files[rel] !== String(hash)) {
        changedByHash.push(rel);
      }
    });
  }

  const hasNewerVersion = cmp > 0 || (cmp === 0 && changedByHash.length > 0 && sourceType === 'remote');
  if (!hasNewerVersion) {
    return {
      checked: true,
      hasUpdate: false,
      currentVersion,
      remoteVersion,
      outdatedPaths: [],
      updateAllOnRemote: false,
      source: sourceType,
    };
  }

  pendingRemoteManifest = {
    assetVersion: remoteVersion,
    cdnBaseUrl: effectiveRemoteBase || undefined,
    files: remoteFiles || undefined,
  };
  activeVersionOverride = remoteVersion;
  if (effectiveRemoteBase) {
    activeBaseUrlOverride = effectiveRemoteBase;
  }

  if (remoteFiles && Object.keys(remoteFiles).length > 0) {
    allRemoteUpdateMode = false;
    outdatedPathSet = new Set(changedByHash.length > 0 ? changedByHash : Object.keys(remoteFiles).map(normalizeRelPath));
    if (isMiniGameRuntime()) {
      const fs = getFs();
      const bundled = getBundledAssetManifest();
      const prevVerDir = getVersionCacheDir(currentVersion);
      const nextVerDir = getVersionCacheDir(remoteVersion);
      const remoteEntries = Object.entries(remoteFiles);
      for (const [rawPath, hash] of remoteEntries) {
        const rel = normalizeRelPath(rawPath);
        if (!rel) continue;
        if (getLocalAssetSet().has(rel) && bundled.files && bundled.files[rel] === String(hash)) {
          outdatedPathSet.delete(rel);
          continue;
        }
        // If already downloaded during an interrupted update attempt under nextVerDir, skip re-downloading
        if (fs && nextVerDir && outdatedPathSet.has(rel)) {
          const targetPath = getCachedFilePath(rel, remoteVersion);
          try {
            fs.accessSync(targetPath);
            // Only trust nextVerDir file if hash was already unchanged OR previously recorded
            if (baseline.files[rel] === String(hash)) {
              outdatedPathSet.delete(rel);
              continue;
            }
          } catch {
            // not present
          }
        }
        if (outdatedPathSet.has(rel)) continue;
        // Migrate unchanged cached file from previous version directory on Mini Game
        if (fs && prevVerDir && nextVerDir && prevVerDir !== nextVerDir && !getLocalAssetSet().has(rel)) {
          const oldPath = getCachedFilePath(rel, currentVersion);
          const newPath = getCachedFilePath(rel, remoteVersion);
          try {
            fs.accessSync(newPath);
            continue;
          } catch {
            // not in nextVerDir yet
          }
          try {
            fs.accessSync(oldPath);
            ensureDirRecursive(fs, newPath.slice(0, newPath.lastIndexOf('/')));
            if (typeof fs.copyFileSync === 'function') {
              fs.copyFileSync(oldPath, newPath);
              continue;
            }
          } catch {
            // not in previous cache; mark to fetch
          }
          outdatedPathSet.add(rel);
        }
      }
    }
    return {
      checked: true,
      hasUpdate: outdatedPathSet.size > 0,
      currentVersion,
      remoteVersion,
      outdatedPaths: Array.from(outdatedPathSet),
      updateAllOnRemote: false,
      source: sourceType,
    };
  }

  allRemoteUpdateMode = true;
  outdatedPathSet.clear();
  return {
    checked: true,
    hasUpdate: true,
    currentVersion,
    remoteVersion,
    outdatedPaths: null,
    updateAllOnRemote: true,
    source: sourceType,
  };
}

export function getOutdatedAssetPaths(): string[] {
  return Array.from(outdatedPathSet);
}

export function commitAssetUpdateState(): void {
  if (!pendingRemoteManifest) return;
  const baseline = initBaselineMeta();
  const nextFiles: Record<string, string> = {
    ...baseline.files,
    ...downloadedHashMap,
  };
  if (pendingRemoteManifest.files) {
    Object.entries(pendingRemoteManifest.files).forEach(([k, v]) => {
      const rel = normalizeRelPath(k);
      if (rel && !outdatedPathSet.has(rel)) {
        nextFiles[rel] = String(v);
      }
    });
  }
  const committed: StoredAssetMeta = {
    assetVersion: pendingRemoteManifest.assetVersion,
    cdnBaseUrl: activeBaseUrlOverride || baseline.cdnBaseUrl,
    files: nextFiles,
  };
  activeBaselineMeta = committed;
  writeStoredMeta(committed);
  cleanupStaleVersionsOnce();
}

export function clearPendingUpdatesForFallback(): void {
  const baseline = initBaselineMeta();
  outdatedPathSet.clear();
  allRemoteUpdateMode = false;
  pendingRemoteManifest = null;
  activeVersionOverride = baseline.assetVersion || getCdnConfig().assetVersion;
  activeBaseUrlOverride = baseline.cdnBaseUrl || '';
}

export function areAssetsReadyLocally(assetPaths: string[]): boolean {
  initBaselineMeta();
  if (allRemoteUpdateMode || outdatedPathSet.size > 0) return false;
  if (!isMiniGameRuntime()) return true;
  if (!isCdnEnabled()) return true;
  return (assetPaths || []).every((p) => hasCachedLocalAsset(p));
}

export function getImmediateAssetSrc(assetPath: string): string {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return '';
  if (resolvedMemoryMap.has(rel) && !outdatedPathSet.has(rel)) {
    return resolvedMemoryMap.get(rel)!;
  }
  if (!isMiniGameRuntime()) return rel;
  if (isLocalBundledAsset(rel)) return rel;

  if (isCdnEnabled() && getCdnConfig().enableLocalCache !== false && isMiniGameDownloadSupported()) {
    const fs = getFs();
    const cachedPath = getCachedFilePath(rel);
    if (fs && cachedPath) {
      try {
        fs.accessSync(cachedPath);
        resolvedMemoryMap.set(rel, cachedPath);
        return cachedPath;
      } catch {
        // not cached yet
      }
    }
  }

  return resolveRemoteUrl(rel);
}

export function hasCachedLocalAsset(assetPath: string): boolean {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return false;
  if (outdatedPathSet.has(rel)) return false;
  if (resolvedMemoryMap.has(rel)) return true;
  if (!isMiniGameRuntime()) return !allRemoteUpdateMode;
  if (isLocalBundledAsset(rel)) return true;
  if (!isCdnEnabled()) return true;
  if (getCdnConfig().enableLocalCache !== false && isMiniGameDownloadSupported()) {
    const fs = getFs();
    const cachedPath = getCachedFilePath(rel);
    if (fs && cachedPath) {
      try {
        fs.accessSync(cachedPath);
        resolvedMemoryMap.set(rel, cachedPath);
        return true;
      } catch {
        return false;
      }
    }
  }
  return false;
}

function downloadSingleOnce(
  remoteUrl: string,
  timeoutMs: number
): Promise<{ ok: boolean; tempFilePath?: string; error?: string }> {
  const mg = getMiniGameApi();
  return new Promise((resolve) => {
    try {
      mg.downloadFile({
        url: remoteUrl,
        timeout: timeoutMs,
        success(res: any) {
          if (res && res.statusCode >= 200 && res.statusCode < 300 && res.tempFilePath) {
            resolve({ ok: true, tempFilePath: res.tempFilePath });
          } else {
            resolve({ ok: false, error: `HTTP_${res ? res.statusCode : 'UNKNOWN'}` });
          }
        },
        fail(err: any) {
          resolve({ ok: false, error: (err && err.errMsg) || 'DOWNLOAD_FAIL' });
        },
      });
    } catch (e: any) {
      resolve({ ok: false, error: (e && e.message) || 'DOWNLOAD_EXCEPTION' });
    }
  });
}

async function fetchBlobWithTimeout(url: string, timeoutMs: number): Promise<{ ok: boolean; blob?: Blob; error?: string }> {
  if (typeof fetch !== 'function') return { ok: false, error: 'NO_FETCH' };
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => {
    try {
      controller?.abort();
    } catch {
      // ignore
    }
  }, timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    clearTimeout(timer);
    if (!res.ok) return { ok: false, error: `HTTP_${res.status}` };
    const blob = await res.blob();
    return { ok: true, blob };
  } catch (err: any) {
    clearTimeout(timer);
    return { ok: false, error: err?.message || 'FETCH_ERROR' };
  }
}

function persistTempFile(tempFilePath: string, targetPath: string): string {
  const fs = getFs();
  if (!fs || !tempFilePath || !targetPath) return '';
  const lastSlash = targetPath.lastIndexOf('/');
  const parentDir = lastSlash > 0 ? targetPath.slice(0, lastSlash) : '';
  ensureDirRecursive(fs, parentDir);

  try {
    fs.accessSync(targetPath);
    if (typeof fs.unlinkSync === 'function') {
      fs.unlinkSync(targetPath);
    }
  } catch {
    // target does not exist yet
  }

  try {
    if (typeof fs.saveFileSync === 'function') {
      fs.saveFileSync(tempFilePath, targetPath);
      return targetPath;
    }
  } catch {
    // fallback below
  }

  try {
    if (typeof fs.copyFileSync === 'function') {
      fs.copyFileSync(tempFilePath, targetPath);
      return targetPath;
    }
  } catch {
    // ignore
  }
  return '';
}

export function ensureAsset(
  assetPath: string
): Promise<{ ok: boolean; src: string; fallbackSrc?: string; fromCache: boolean; error?: string }> {
  const rel = normalizeRelPath(assetPath);
  if (!rel) return Promise.resolve({ ok: false, src: '', fromCache: false });

  initBaselineMeta();

  const needsRemoteUpdate = outdatedPathSet.has(rel) || allRemoteUpdateMode;
  if (!needsRemoteUpdate && resolvedMemoryMap.has(rel)) {
    return Promise.resolve({
      ok: true,
      src: resolvedMemoryMap.get(rel)!,
      fromCache: true,
    });
  }

  if (!isMiniGameRuntime()) {
    if (!needsRemoteUpdate) {
      return Promise.resolve({ ok: true, src: rel, fromCache: true });
    }
    if (inFlightMap.has(rel)) {
      return inFlightMap.get(rel)!;
    }
    const cfg = getCdnConfig();
    const base = getCdnBaseUrl();
    const rawTarget = base ? `${base}/${rel}` : `./${rel}`;
    const versionedUrl = buildVersionedUrl(rawTarget, rel);
    const activeVer = getActiveAssetVersion();
    const retries = Math.max(0, Number(cfg.retryCount ?? 1));
    const timeoutMs = Math.max(3000, Number(cfg.downloadTimeoutMs || 20000));

    const task = (async () => {
      const idbKey = `${activeVer}::${rel}`;
      if (cfg.enableLocalCache !== false) {
        const cachedBlob = await idbGetBlob(idbKey);
        if (cachedBlob) {
          const url = registerObjectUrl(rel, cachedBlob);
          outdatedPathSet.delete(rel);
          if (pendingRemoteManifest?.files?.[rel]) {
            downloadedHashMap[rel] = String(pendingRemoteManifest.files[rel]);
          }
          return { ok: true, src: url, fromCache: true };
        }
      }

      let dl: { ok: boolean; blob?: Blob; error?: string } = { ok: false, error: 'UNKNOWN' };
      for (let attempt = 0; attempt <= retries; attempt++) {
        dl = await fetchBlobWithTimeout(versionedUrl, timeoutMs);
        if (dl.ok && dl.blob) break;
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 250));
        }
      }

      if (dl.ok && dl.blob) {
        if (cfg.enableLocalCache !== false) {
          await idbPutBlob(idbKey, dl.blob);
        }
        const url = registerObjectUrl(rel, dl.blob);
        outdatedPathSet.delete(rel);
        if (pendingRemoteManifest?.files?.[rel]) {
          downloadedHashMap[rel] = String(pendingRemoteManifest.files[rel]);
        }
        return { ok: true, src: url, fromCache: false };
      }

      return {
        ok: false,
        src: rel,
        fallbackSrc: rel,
        fromCache: false,
        error: dl.error || 'DOWNLOAD_FAILED',
      };
    })().finally(() => {
      inFlightMap.delete(rel);
    });

    inFlightMap.set(rel, task);
    return task;
  }

  if (isLocalBundledAsset(rel) && !needsRemoteUpdate) {
    return Promise.resolve({ ok: true, src: rel, fromCache: true });
  }

  if (!isCdnEnabled()) {
    warnMissingCdnOnce();
    return Promise.resolve({ ok: true, src: rel, fromCache: true });
  }

  if (inFlightMap.has(rel)) {
    return inFlightMap.get(rel)!;
  }

  const cfg = getCdnConfig();
  const base = getCdnBaseUrl();
  const remoteUrl = buildVersionedUrl(`${base}/${rel}`, rel);
  const useCache = cfg.enableLocalCache !== false && isMiniGameDownloadSupported();

  const task = (async () => {
    if (!isMiniGameDownloadSupported()) {
      resolvedMemoryMap.set(rel, remoteUrl);
      outdatedPathSet.delete(rel);
      return { ok: true, src: remoteUrl, fromCache: false };
    }

    const fs = useCache ? getFs() : null;
    const cachedPath = useCache ? getCachedFilePath(rel) : '';
    if (fs && cachedPath && !needsRemoteUpdate) {
      try {
        fs.accessSync(cachedPath);
        resolvedMemoryMap.set(rel, cachedPath);
        return { ok: true, src: cachedPath, fromCache: true };
      } catch {
        // cache miss
      }
    }

    const retries = Math.max(0, Number(cfg.retryCount ?? 1));
    const timeoutMs = Math.max(3000, Number(cfg.downloadTimeoutMs || 20000));
    let dlRes: { ok: boolean; tempFilePath?: string; error?: string } | null = null;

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
      outdatedPathSet.delete(rel);
      if (pendingRemoteManifest?.files?.[rel]) {
        downloadedHashMap[rel] = String(pendingRemoteManifest.files[rel]);
      }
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

export async function ensureAssetsBatch(
  assetPaths: string[],
  onProgress?: (info: { completed: number; total: number; failed: string[]; currentPath: string }) => void
): Promise<{ total: number; completed: number; failed: string[] }> {
  const uniquePaths = Array.from(
    new Set((assetPaths || []).map(normalizeRelPath).filter(Boolean))
  );
  const total = uniquePaths.length;
  if (total === 0) {
    if (onProgress) onProgress({ completed: 0, total: 0, failed: [], currentPath: '' });
    return { total: 0, completed: 0, failed: [] };
  }

  let completed = 0;
  const failed: string[] = [];
  const cfg = getCdnConfig();
  const maxConcurrency = Math.max(1, Math.min(8, Number(cfg.maxConcurrency || 5)));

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

  const workers: Promise<void>[] = [];
  const workerCount = Math.min(maxConcurrency, uniquePaths.length);
  for (let i = 0; i < workerCount; i++) {
    workers.push(runWorker());
  }
  await Promise.all(workers);

  return { total, completed, failed };
}
