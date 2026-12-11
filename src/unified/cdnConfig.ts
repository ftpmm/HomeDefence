export interface AssetManifest {
  assetVersion: string;
  cdnBaseUrl?: string;
  generatedAt?: string;
  totalFiles?: number;
  files?: Record<string, string>;
}

export interface MinigameCdnConfig {
  cdnBaseUrl: string;
  assetVersion: string;
  versionManifestPath: string;
  enableRemoteVersionCheck: boolean;
  versionCheckTimeoutMs: number;
  enableLocalCache: boolean;
  preloadAllOnSplash: boolean;
  localAssets: string[];
  maxConcurrency: number;
  downloadTimeoutMs: number;
  retryCount: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __MINIGAME_CDN_CONFIG__: Partial<MinigameCdnConfig> | undefined;
  // eslint-disable-next-line no-var
  var __BUNDLED_ASSET_MANIFEST__: AssetManifest | undefined;
}

function readEnvVar(key: string): string {
  try {
    const env = (import.meta as any)?.env;
    if (env && typeof env[key] === 'string') {
      return env[key].trim();
    }
  } catch {
    // ignore in non-Vite bundles
  }
  return '';
}

const DEFAULT_CDN_CONFIG: MinigameCdnConfig = {
  cdnBaseUrl: 'http://tong2ar38.hn-bkt.clouddn.com',
  assetVersion: '1.0.3',
  versionManifestPath: 'version.json',
  enableRemoteVersionCheck: true,
  versionCheckTimeoutMs: 3500,
  enableLocalCache: true,
  preloadAllOnSplash: true,
  localAssets: ['assets/textures/splash_key_art.jpg'],
  maxConcurrency: 5,
  downloadTimeoutMs: 20000,
  retryCount: 1,
};

export function getBundledAssetManifest(): AssetManifest {
  try {
    if (typeof __BUNDLED_ASSET_MANIFEST__ !== 'undefined' && __BUNDLED_ASSET_MANIFEST__) {
      return __BUNDLED_ASSET_MANIFEST__;
    }
  } catch {
    // ignore
  }
  return {
    assetVersion: DEFAULT_CDN_CONFIG.assetVersion,
    files: {},
  };
}

export function getCdnConfig(): MinigameCdnConfig {
  const override =
    typeof globalThis !== 'undefined' && globalThis.__MINIGAME_CDN_CONFIG__
      ? globalThis.__MINIGAME_CDN_CONFIG__
      : {};
  const envCdn = readEnvVar('VITE_CDN_BASE_URL');
  const envVer = readEnvVar('VITE_ASSET_VERSION');
  const bundled = getBundledAssetManifest();

  return {
    ...DEFAULT_CDN_CONFIG,
    assetVersion: envVer || bundled.assetVersion || DEFAULT_CDN_CONFIG.assetVersion,
    ...override,
    cdnBaseUrl: (override.cdnBaseUrl ?? (envCdn || DEFAULT_CDN_CONFIG.cdnBaseUrl)),
    localAssets: Array.isArray(override.localAssets)
      ? override.localAssets
      : DEFAULT_CDN_CONFIG.localAssets,
  };
}

export const cdnConfig: MinigameCdnConfig = getCdnConfig();
