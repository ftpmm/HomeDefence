import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeroAvatar } from '../components/HeroAvatar';
import {
  QStyleChariotSvg,
  QStyleGoldChestSvg,
  QStyleWoodChestSvg,
} from '../components/QStyleSprites';
import {
  GAME_IMAGES,
  HERO_ORDER,
  NPC_AVATAR_SHEETS,
  NPC_HEAD_AVATAR_SHEETS,
  NPC_ORDER,
} from '../data/gameData';
import { HeroClassId, HeroId, NpcId } from '../types/game';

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
  | 'hero_battle'
  | 'chest_wood'
  | 'chest_gold'
  | 'rescue_cage'
  | 'magic_trap_cage';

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
  hero_battle: GAME_IMAGES.heroBattleSprite,
  chest_wood: GAME_IMAGES.chestSupplyWood,
  chest_gold: GAME_IMAGES.chestSupplyGold,
  rescue_cage: GAME_IMAGES.rescueCageSprite,
  magic_trap_cage: GAME_IMAGES.magicTrapCageSprite,
};

const spriteCache: Partial<Record<SpriteKey, HTMLCanvasElement>> = {};
const loadingPromises: Partial<Record<SpriteKey, Promise<HTMLCanvasElement | null>>> = {};

const heroIconCache: Partial<Record<HeroId, HTMLImageElement>> = {};
const heroIconPromises: Partial<Record<HeroId, Promise<HTMLImageElement | null>>> = {};

const npcIconCache: Partial<Record<NpcId, HTMLImageElement>> = {};
const npcIconPromises: Partial<Record<NpcId, Promise<HTMLImageElement | null>>> = {};
const npcTransparentUrlCache: Partial<Record<NpcId, string>> = {};
const npcSheetImagePromises = new Map<string, Promise<HTMLImageElement | null>>();

let bossWarningBannerUrlCache: string | null = null;
let bossWarningBannerPromise: Promise<string | null> | null = null;

function removeOuterWhiteBackgroundFromCanvas(
  canvas: HTMLCanvasElement,
  removeInteriorWhite = false
): HTMLCanvasElement {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);

  const isNearWhite = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return minC > 224 && maxC - minC < 26;
  };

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

  if (removeInteriorWhite) {
    for (let idx = 0; idx < w * h; idx++) {
      if (visited[idx]) continue;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      if (minC > 232 && maxC - minC < 20) {
        visited[idx] = 1;
        data[p + 3] = 0;
      }
    }
  }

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

function removeOuterWhiteBackground(
  img: HTMLImageElement,
  targetWidth = 256,
  targetHeight = targetWidth,
  removeInteriorWhite = false
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  return removeOuterWhiteBackgroundFromCanvas(canvas, removeInteriorWhite);
}

function cropAndCenterCell(
  sheetImg: HTMLImageElement,
  cols: number,
  rows: number,
  col: number,
  row: number,
  outSize = 256,
  headCropRatio = 1
): HTMLCanvasElement {
  const srcW = sheetImg.naturalWidth || sheetImg.width;
  const srcH = sheetImg.naturalHeight || sheetImg.height;
  const cellW = srcW / cols;
  const cellH = srcH / rows;
  const sx = Math.floor(col * cellW);
  const sy = Math.floor(row * cellH);
  const sw = Math.ceil(cellW);
  const sh = Math.ceil(cellH);

  const workW = 360;
  const workH = Math.max(1, Math.round((sh / Math.max(1, sw)) * workW));
  const workCanvas = document.createElement('canvas');
  workCanvas.width = workW;
  workCanvas.height = workH;
  const wctx = workCanvas.getContext('2d');
  if (!wctx) return workCanvas;

  wctx.imageSmoothingEnabled = true;
  wctx.imageSmoothingQuality = 'high';
  wctx.drawImage(sheetImg, sx, sy, sw, sh, 0, 0, workW, workH);
  removeOuterWhiteBackgroundFromCanvas(workCanvas);

  // Compute tight opaque bounding box so every NPC scales and centers identically
  const imgData = wctx.getImageData(0, 0, workW, workH).data;
  let minX = workW;
  let minY = workH;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      if (imgData[(y * workW + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outSize;
  outCanvas.height = outSize;
  const octx = outCanvas.getContext('2d');
  if (!octx) return outCanvas;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  if (maxX <= minX || maxY <= minY) {
    octx.drawImage(workCanvas, 0, 0, outSize, outSize);
    return outCanvas;
  }

  const bw = maxX - minX + 1;
  const fullBh = maxY - minY + 1;
  const bh = headCropRatio < 1 ? Math.max(1, Math.round(fullBh * headCropRatio)) : fullBh;
  const pad = 12;
  const maxDraw = outSize - pad * 2;
  const scale = Math.min(maxDraw / bw, maxDraw / bh);
  const dw = bw * scale;
  const dh = bh * scale;
  const dx = (outSize - dw) / 2;
  const dy = (outSize - dh) / 2;

  octx.drawImage(workCanvas, minX, minY, bw, bh, dx, dy, dw, dh);
  return outCanvas;
}

function loadNpcSheetImage(url: string): Promise<HTMLImageElement | null> {
  const existing = npcSheetImagePromises.get(url);
  if (existing) return existing;

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
  npcSheetImagePromises.set(url, p);
  return p;
}

export function loadSprite(key: SpriteKey): Promise<HTMLCanvasElement | null> {
  if (spriteCache[key]) return Promise.resolve(spriteCache[key]!);
  if (loadingPromises[key]) return loadingPromises[key]!;

  const isVectorQSprite = key === 'chest_wood' || key === 'chest_gold';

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
          const processed = removeOuterWhiteBackground(
            img,
            targetSize,
            targetSize,
            key === 'magic_trap_cage'
          );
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
        key === 'chest_gold'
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

export function loadNpcIcon(npcId: NpcId): Promise<HTMLImageElement | null> {
  if (npcIconCache[npcId]) return Promise.resolve(npcIconCache[npcId]!);
  if (npcIconPromises[npcId]) return npcIconPromises[npcId]!;

  const spec = NPC_AVATAR_SHEETS[npcId];
  const promise = (async () => {
    if (!spec) return null;
    const sheetImg = await loadNpcSheetImage(spec.url);
    if (!sheetImg) return null;

    try {
      const processed = cropAndCenterCell(
        sheetImg,
        spec.cols,
        spec.rows,
        spec.col,
        spec.row,
        256
      );
      const pngDataUrl = processed.toDataURL('image/png');
      npcTransparentUrlCache[npcId] = pngDataUrl;

      return await new Promise<HTMLImageElement | null>((resolve) => {
        const cutImg = new Image();
        cutImg.onload = () => {
          npcIconCache[npcId] = cutImg;
          resolve(cutImg);
        };
        cutImg.onerror = () => resolve(null);
        cutImg.src = pngDataUrl;
      });
    } catch {
      return null;
    }
  })();

  npcIconPromises[npcId] = promise;
  return promise;
}

export function getCachedNpcIcon(npcId: NpcId): HTMLImageElement | null {
  const cached = npcIconCache[npcId];
  if (cached) return cached;
  void loadNpcIcon(npcId);
  return null;
}

export function getCachedNpcTransparentUrl(npcId: NpcId): string | null {
  const cached = npcTransparentUrlCache[npcId];
  if (cached) return cached;
  void loadNpcIcon(npcId);
  return null;
}

export async function loadNpcTransparentUrl(npcId: NpcId): Promise<string | null> {
  if (npcTransparentUrlCache[npcId]) return npcTransparentUrlCache[npcId]!;
  await loadNpcIcon(npcId);
  return npcTransparentUrlCache[npcId] || null;
}

export function preloadNpcIcons(): Promise<void> {
  return Promise.all(NPC_ORDER.map((id) => loadNpcIcon(id))).then(() => undefined);
}

export function loadBossWarningBanner(): Promise<string | null> {
  if (bossWarningBannerUrlCache) return Promise.resolve(bossWarningBannerUrlCache);
  if (bossWarningBannerPromise) return bossWarningBannerPromise;

  bossWarningBannerPromise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const processed = removeOuterWhiteBackground(rawImg, 640, 360);
        const pngDataUrl = processed.toDataURL('image/png');
        bossWarningBannerUrlCache = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(GAME_IMAGES.bossWarningArt);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = GAME_IMAGES.bossWarningArt;
  });

  return bossWarningBannerPromise;
}

export function getCachedBossWarningBanner(): string | null {
  if (bossWarningBannerUrlCache) return bossWarningBannerUrlCache;
  void loadBossWarningBanner();
  return null;
}

let comicCtaButtonUrlCache: string | null = null;
let comicCtaButtonPromise: Promise<string | null> | null = null;

export function loadComicCtaButtonUrl(): Promise<string | null> {
  if (comicCtaButtonUrlCache) return Promise.resolve(comicCtaButtonUrlCache);
  if (comicCtaButtonPromise) return comicCtaButtonPromise;

  comicCtaButtonPromise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const processed = removeOuterWhiteBackground(rawImg, 768, 432);
        const pngDataUrl = processed.toDataURL('image/png');
        comicCtaButtonUrlCache = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(GAME_IMAGES.comicCtaButton);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = GAME_IMAGES.comicCtaButton;
  });

  return comicCtaButtonPromise;
}

export function getCachedComicCtaButtonUrl(): string | null {
  if (comicCtaButtonUrlCache) return comicCtaButtonUrlCache;
  void loadComicCtaButtonUrl();
  return null;
}

let claimChestIconUrlCache: string | null = null;
let claimChestIconPromise: Promise<string | null> | null = null;

export function loadClaimChestIconUrl(): Promise<string | null> {
  if (claimChestIconUrlCache) return Promise.resolve(claimChestIconUrlCache);
  if (claimChestIconPromise) return claimChestIconPromise;

  claimChestIconPromise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const processed = removeOuterWhiteBackground(rawImg, 256, 256);
        const pngDataUrl = processed.toDataURL('image/png');
        claimChestIconUrlCache = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(GAME_IMAGES.claimChestIcon);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = GAME_IMAGES.claimChestIcon;
  });

  return claimChestIconPromise;
}

export function getCachedClaimChestIconUrl(): string | null {
  if (claimChestIconUrlCache) return claimChestIconUrlCache;
  void loadClaimChestIconUrl();
  return null;
}

let rewardRibbonHeaderUrlCache: string | null = null;
let rewardRibbonHeaderPromise: Promise<string | null> | null = null;

export function loadRewardRibbonHeaderUrl(): Promise<string | null> {
  if (rewardRibbonHeaderUrlCache) return Promise.resolve(rewardRibbonHeaderUrlCache);
  if (rewardRibbonHeaderPromise) return rewardRibbonHeaderPromise;

  rewardRibbonHeaderPromise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const processed = removeOuterWhiteBackground(rawImg, 768, 432);
        const pngDataUrl = processed.toDataURL('image/png');
        rewardRibbonHeaderUrlCache = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(GAME_IMAGES.rewardRibbonHeader);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = GAME_IMAGES.rewardRibbonHeader;
  });

  return rewardRibbonHeaderPromise;
}

export function getCachedRewardRibbonHeaderUrl(): string | null {
  if (rewardRibbonHeaderUrlCache) return rewardRibbonHeaderUrlCache;
  void loadRewardRibbonHeaderUrl();
  return null;
}

let homelandYieldBtnUrlCache: string | null = null;
let homelandYieldBtnPromise: Promise<string | null> | null = null;

export function loadHomelandYieldBtnUrl(): Promise<string | null> {
  if (homelandYieldBtnUrlCache) return Promise.resolve(homelandYieldBtnUrlCache);
  if (homelandYieldBtnPromise) return homelandYieldBtnPromise;

  homelandYieldBtnPromise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const processed = removeOuterWhiteBackground(rawImg, 256, 256);
        const pngDataUrl = processed.toDataURL('image/png');
        homelandYieldBtnUrlCache = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(GAME_IMAGES.homelandYieldBtn);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = GAME_IMAGES.homelandYieldBtn;
  });

  return homelandYieldBtnPromise;
}

export function getCachedHomelandYieldBtnUrl(): string | null {
  if (homelandYieldBtnUrlCache) return homelandYieldBtnUrlCache;
  void loadHomelandYieldBtnUrl();
  return null;
}

const HERO_UI_POSE_URLS: Record<HeroClassId, string> = {
  gun: GAME_IMAGES.heroGunnerUiPose,
  magic: GAME_IMAGES.heroMageUiPose,
  bow: GAME_IMAGES.heroArcherUiPose,
  cannon: GAME_IMAGES.heroCannonUiPose,
};
const heroUiPoseUrlCache: Partial<Record<HeroClassId, string>> = {};
const heroUiPosePromises: Partial<Record<HeroClassId, Promise<string | null>>> = {};

export function loadHeroUiPoseUrl(classId: HeroClassId): Promise<string | null> {
  if (heroUiPoseUrlCache[classId]) return Promise.resolve(heroUiPoseUrlCache[classId]!);
  if (heroUiPosePromises[classId]) return heroUiPosePromises[classId]!;

  const promise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const natW = rawImg.naturalWidth || 600;
        const natH = rawImg.naturalHeight || 800;
        const targetW = 600;
        const targetH = Math.max(400, Math.round((natH / Math.max(1, natW)) * targetW));
        const processed = removeOuterWhiteBackground(rawImg, targetW, targetH, false);
        const pngDataUrl = processed.toDataURL('image/png');
        heroUiPoseUrlCache[classId] = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(HERO_UI_POSE_URLS[classId]);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = HERO_UI_POSE_URLS[classId];
  });

  heroUiPosePromises[classId] = promise;
  return promise;
}

export function getCachedHeroUiPoseUrl(classId: HeroClassId): string | null {
  const cached = heroUiPoseUrlCache[classId];
  if (cached) return cached;
  void loadHeroUiPoseUrl(classId);
  return null;
}

const HERO_AVATAR_URLS: Record<HeroClassId, string> = {
  gun: GAME_IMAGES.heroGunnerAvatar,
  magic: GAME_IMAGES.heroMageAvatar,
  bow: GAME_IMAGES.heroArcherAvatar,
  cannon: GAME_IMAGES.heroCannonAvatar,
};
const heroAvatarUrlCache: Partial<Record<HeroClassId, string>> = {};
const heroAvatarPromises: Partial<Record<HeroClassId, Promise<string | null>>> = {};

export function loadHeroAvatarUrl(classId: HeroClassId): Promise<string | null> {
  if (heroAvatarUrlCache[classId]) return Promise.resolve(heroAvatarUrlCache[classId]!);
  if (heroAvatarPromises[classId]) return heroAvatarPromises[classId]!;

  const promise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const processed = removeOuterWhiteBackground(rawImg, 256, 256, false);
        const pngDataUrl = processed.toDataURL('image/png');
        heroAvatarUrlCache[classId] = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(HERO_AVATAR_URLS[classId]);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = HERO_AVATAR_URLS[classId];
  });

  heroAvatarPromises[classId] = promise;
  return promise;
}

export function getCachedHeroAvatarUrl(classId: HeroClassId): string | null {
  const cached = heroAvatarUrlCache[classId];
  if (cached) return cached;
  void loadHeroAvatarUrl(classId);
  return null;
}

const npcHeadAvatarUrlCache: Partial<Record<NpcId, string>> = {};
const npcHeadAvatarPromises: Partial<Record<NpcId, Promise<string | null>>> = {};

export function loadNpcHeadAvatarUrl(npcId: NpcId): Promise<string | null> {
  if (npcHeadAvatarUrlCache[npcId]) return Promise.resolve(npcHeadAvatarUrlCache[npcId]!);
  if (npcHeadAvatarPromises[npcId]) return npcHeadAvatarPromises[npcId]!;

  const spec = NPC_HEAD_AVATAR_SHEETS[npcId];
  const promise = (async () => {
    if (!spec) return null;
    const sheetImg = await loadNpcSheetImage(spec.url);
    if (!sheetImg) return null;

    try {
      const processed = cropAndCenterCell(
        sheetImg,
        spec.cols,
        spec.rows,
        spec.col,
        spec.row,
        256,
        spec.headCropRatio ?? 1
      );
      const pngDataUrl = processed.toDataURL('image/png');
      npcHeadAvatarUrlCache[npcId] = pngDataUrl;
      return pngDataUrl;
    } catch {
      return null;
    }
  })();

  npcHeadAvatarPromises[npcId] = promise;
  return promise;
}

export function getCachedNpcHeadAvatarUrl(npcId: NpcId): string | null {
  const cached = npcHeadAvatarUrlCache[npcId];
  if (cached) return cached;
  void loadNpcHeadAvatarUrl(npcId);
  return null;
}

let woodFramePanelUrlCache: string | null = null;
let woodFramePanelPromise: Promise<string | null> | null = null;

export function loadWoodFramePanelUrl(): Promise<string | null> {
  if (woodFramePanelUrlCache) return Promise.resolve(woodFramePanelUrlCache);
  if (woodFramePanelPromise) return woodFramePanelPromise;

  woodFramePanelPromise = new Promise<string | null>((resolve) => {
    const rawImg = new Image();
    rawImg.crossOrigin = 'anonymous';
    rawImg.referrerPolicy = 'no-referrer';
    rawImg.onload = () => {
      try {
        const processed = removeOuterWhiteBackground(rawImg, 640, 640, false);
        const pngDataUrl = processed.toDataURL('image/png');
        woodFramePanelUrlCache = pngDataUrl;
        resolve(pngDataUrl);
      } catch {
        resolve(GAME_IMAGES.uiWoodFramePanel);
      }
    };
    rawImg.onerror = () => resolve(null);
    rawImg.src = GAME_IMAGES.uiWoodFramePanel;
  });

  return woodFramePanelPromise;
}

export function getCachedWoodFramePanelUrl(): string | null {
  if (woodFramePanelUrlCache) return woodFramePanelUrlCache;
  void loadWoodFramePanelUrl();
  return null;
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
      ? ['monster_forest', 'monster_forest_wasp', 'monster_forest_beetle', 'boss_forest', 'hero_battle', 'chest_wood', 'chest_gold', 'rescue_cage', 'magic_trap_cage']
      : bossType === 'pharaoh'
        ? ['monster_desert', 'monster_desert_scarab', 'monster_desert_scorpion', 'boss_desert', 'hero_battle', 'chest_wood', 'chest_gold', 'rescue_cage', 'magic_trap_cage']
        : ['monster_ocean', 'monster_ocean_crab', 'monster_ocean_jelly', 'boss_ocean', 'hero_battle', 'chest_wood', 'chest_gold', 'rescue_cage', 'magic_trap_cage'];
  return Promise.all([
    ...keys.map((k) => loadSprite(k)),
    preloadHeroIcons(),
    loadBossWarningBanner(),
  ]).then(() => undefined);
}

export function preloadAllSprites(): Promise<void> {
  return Promise.all([
    ...(Object.keys(SPRITE_URLS) as SpriteKey[]).map((k) => loadSprite(k)),
    preloadHeroIcons(),
    preloadNpcIcons(),
    loadBossWarningBanner(),
    loadRewardRibbonHeaderUrl(),
    loadHomelandYieldBtnUrl(),
    loadHeroUiPoseUrl('gun'),
    loadHeroUiPoseUrl('magic'),
    loadHeroUiPoseUrl('bow'),
    loadHeroUiPoseUrl('cannon'),
    loadHeroAvatarUrl('gun'),
    loadHeroAvatarUrl('magic'),
    loadHeroAvatarUrl('bow'),
    loadHeroAvatarUrl('cannon'),
    ...NPC_ORDER.map((id) => loadNpcHeadAvatarUrl(id)),
    loadWoodFramePanelUrl(),
    preloadAndDecodeImage(GAME_IMAGES.armoryStageBackdrop),
  ]).then(() => undefined);
}

export function getCachedSprite(key: SpriteKey): HTMLCanvasElement | null {
  return spriteCache[key] || null;
}
