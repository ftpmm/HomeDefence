import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeroAvatar } from '../components/HeroAvatar';
import {
  QStyleChariotSvg,
  QStyleGoldChestSvg,
  QStyleWoodChestSvg,
} from '../components/QStyleSprites';
import { GAME_IMAGES, HERO_ORDER } from '../data/gameData';
import { HeroId } from '../types/game';

export type SpriteKey =
  | 'monster_forest'
  | 'monster_forest_wasp'
  | 'monster_forest_beetle'
  | 'monster_ocean'
  | 'monster_ocean_crab'
  | 'monster_ocean_jelly'
  | 'monster_desert'
  | 'monster_desert_scarab'
  | 'monster_desert_scorpion'
  | 'boss_forest'
  | 'boss_ocean'
  | 'boss_desert'
  | 'chariot_vehicle'
  | 'chest_wood'
  | 'chest_gold';

const SPRITE_URLS: Record<SpriteKey, string> = {
  monster_forest: GAME_IMAGES.monsterForestSprite,
  monster_forest_wasp: GAME_IMAGES.monsterForestWasp,
  monster_forest_beetle: GAME_IMAGES.monsterForestBeetle,
  monster_ocean: GAME_IMAGES.monsterOceanSprite,
  monster_ocean_crab: GAME_IMAGES.monsterOceanCrab,
  monster_ocean_jelly: GAME_IMAGES.monsterOceanJelly,
  monster_desert: GAME_IMAGES.monsterDesertSprite,
  monster_desert_scarab: GAME_IMAGES.monsterDesertScarab,
  monster_desert_scorpion: GAME_IMAGES.monsterDesertScorpion,
  boss_forest: GAME_IMAGES.bossForestBee,
  boss_ocean: GAME_IMAGES.bossOceanLeviathan,
  boss_desert: GAME_IMAGES.bossDesertPharaoh,
  chariot_vehicle: GAME_IMAGES.chariotBattleVehicle,
  chest_wood: GAME_IMAGES.chestSupplyWood,
  chest_gold: GAME_IMAGES.chestSupplyGold,
};

const spriteCache: Partial<Record<SpriteKey, HTMLCanvasElement>> = {};
const loadingPromises: Partial<Record<SpriteKey, Promise<HTMLCanvasElement | null>>> = {};

const heroIconCache: Partial<Record<HeroId, HTMLImageElement>> = {};
const heroIconPromises: Partial<Record<HeroId, Promise<HTMLImageElement | null>>> = {};

function removeOuterWhiteBackground(img: HTMLImageElement, targetSize = 256): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetSize, targetSize);
  const imgData = ctx.getImageData(0, 0, targetSize, targetSize);
  const data = imgData.data;
  const w = targetSize;
  const h = targetSize;
  const visited = new Uint8Array(w * h);

  const isNearWhite = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    // High brightness & low saturation = white background
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return minC > 224 && maxC - minC < 26;
  };

  // BFS flood fill from all 4 borders so inner whites (eyes/teeth/bandages) stay intact
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    if (isNearWhite(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryEnqueue(0, y);
    tryEnqueue(w - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    data[curr * 4 + 3] = 0;

    const cx = curr % w;
    const cy = (curr - cx) / w;

    if (cx > 0) tryEnqueue(cx - 1, cy);
    if (cx < w - 1) tryEnqueue(cx + 1, cy);
    if (cy > 0) tryEnqueue(cx, cy - 1);
    if (cy < h - 1) tryEnqueue(cx, cy + 1);
  }

  // Smoothly feather outer anti-aliased edge pixels to keep rounded contours soft
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      const p = idx * 4;
      const transNeighbors =
        (visited[idx - 1] ? 1 : 0) +
        (visited[idx + 1] ? 1 : 0) +
        (visited[idx - w] ? 1 : 0) +
        (visited[idx + w] ? 1 : 0);
      if (transNeighbors > 0) {
        const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
        const minC = Math.min(data[p], data[p + 1], data[p + 2]);
        const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
        if (lum > 145 && maxC - minC < 38) {
          const t = Math.min(1, Math.max(0, (232 - lum) / 87));
          const neighborFactor = transNeighbors >= 3 ? 0.55 : transNeighbors === 2 ? 0.78 : 0.92;
          data[p + 3] = Math.round(data[p + 3] * t * neighborFactor);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function loadSprite(key: SpriteKey): Promise<HTMLCanvasElement | null> {
  if (spriteCache[key]) return Promise.resolve(spriteCache[key]!);
  if (loadingPromises[key]) return loadingPromises[key]!;

  const isVectorQSprite =
    key === 'chariot_vehicle' || key === 'chest_wood' || key === 'chest_gold';

  const promise = new Promise<HTMLCanvasElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        if (isVectorQSprite) {
          const canvas = document.createElement('canvas');
          canvas.width = 256;
          canvas.height = 256;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, 256, 256);
          }
          spriteCache[key] = canvas;
          resolve(canvas);
        } else {
          const targetSize = key.startsWith('boss') ? 320 : 256;
          const processed = removeOuterWhiteBackground(img, targetSize);
          spriteCache[key] = processed;
          resolve(processed);
        }
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);

    if (isVectorQSprite) {
      const element =
        key === 'chariot_vehicle'
          ? React.createElement(QStyleChariotSvg)
          : key === 'chest_gold'
            ? React.createElement(QStyleGoldChestSvg)
            : React.createElement(QStyleWoodChestSvg);
      let markup = renderToStaticMarkup(element);
      if (!markup.includes('xmlns="http://www.w3.org/2000/svg"')) {
        markup = markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      }
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    } else {
      img.src = SPRITE_URLS[key];
    }
  });

  loadingPromises[key] = promise;
  return promise;
}

export function loadHeroIcon(heroId: HeroId): Promise<HTMLImageElement | null> {
  if (heroIconCache[heroId]) return Promise.resolve(heroIconCache[heroId]!);
  if (heroIconPromises[heroId]) return heroIconPromises[heroId]!;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    try {
      let markup = renderToStaticMarkup(
        React.createElement(HeroAvatar, { heroId, size: 64 })
      );
      if (!markup.includes('xmlns="http://www.w3.org/2000/svg"')) {
        markup = markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      }
      const img = new Image();
      img.onload = () => {
        heroIconCache[heroId] = img;
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    } catch {
      resolve(null);
    }
  });

  heroIconPromises[heroId] = promise;
  return promise;
}

export function getCachedHeroIcon(heroId: HeroId): HTMLImageElement | null {
  const cached = heroIconCache[heroId];
  if (cached) return cached;
  void loadHeroIcon(heroId);
  return null;
}

export function preloadHeroIcons(): Promise<void> {
  return Promise.all(HERO_ORDER.map((id) => loadHeroIcon(id))).then(() => undefined);
}

const decodedImageCache = new Map<string, HTMLImageElement>();
const imagePreloadPromises = new Map<string, Promise<void>>();

export function preloadAndDecodeImage(url: string): Promise<void> {
  if (!url) return Promise.resolve();
  const cachedImg = decodedImageCache.get(url);
  if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
    return Promise.resolve();
  }
  const existing = imagePreloadPromises.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      decodedImageCache.set(url, img);
      if (typeof img.decode === 'function') {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };
    img.onload = finish;
    img.onerror = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      finish();
    }
  });

  imagePreloadPromises.set(url, promise);
  return promise;
}

export function isImageDecoded(url: string): boolean {
  if (!url) return false;
  const cachedImg = decodedImageCache.get(url);
  return Boolean(cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0);
}

export function preloadBiomeSprites(bossType: 'bee' | 'puffer' | 'pharaoh'): Promise<void> {
  const keys: SpriteKey[] =
    bossType === 'bee'
      ? ['monster_forest', 'monster_forest_wasp', 'monster_forest_beetle', 'boss_forest', 'chariot_vehicle', 'chest_wood', 'chest_gold']
      : bossType === 'pharaoh'
        ? ['monster_desert', 'monster_desert_scarab', 'monster_desert_scorpion', 'boss_desert', 'chariot_vehicle', 'chest_wood', 'chest_gold']
        : ['monster_ocean', 'monster_ocean_crab', 'monster_ocean_jelly', 'boss_ocean', 'chariot_vehicle', 'chest_wood', 'chest_gold'];
  return Promise.all([
    ...keys.map((k) => loadSprite(k)),
    preloadHeroIcons(),
  ]).then(() => undefined);
}

export function preloadAllSprites(): Promise<void> {
  return Promise.all([
    ...(Object.keys(SPRITE_URLS) as SpriteKey[]).map((k) => loadSprite(k)),
    preloadHeroIcons(),
  ]).then(() => undefined);
}

export function getCachedSprite(key: SpriteKey): HTMLCanvasElement | null {
  return spriteCache[key] || null;
}
