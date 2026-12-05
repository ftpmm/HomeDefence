const { HERO_ORDER, NPC_AVATAR_SHEETS, NPC_ORDER } = require('../data/gameData');
const { createCanvasElement, createImageElement } = require('./adapter');

const SPRITE_FILES = {
  boss_forest: 'assets/sprites/boss_forest.png',
  boss_ocean: 'assets/sprites/boss_ocean.png',
  boss_desert: 'assets/sprites/boss_desert.png',
  chariot_vehicle: 'assets/sprites/chariot_vehicle.png',
  chest_wood: 'assets/sprites/chest_wood.png',
  chest_gold: 'assets/sprites/chest_gold.png',
  rescue_cage: 'assets/sprites/rescue_cage_q.jpg',
  boss_warning_art: 'assets/sprites/boss_warning_art.jpg',
  monster_forest: 'assets/sprites/monster_forest.png',
  monster_forest_wasp: 'assets/sprites/monster_forest_wasp.png',
  monster_forest_beetle: 'assets/sprites/monster_forest_beetle.png',
  monster_ocean: 'assets/sprites/monster_ocean.png',
  monster_ocean_jelly: 'assets/sprites/monster_ocean_jelly.png',
  monster_ocean_crab: 'assets/sprites/monster_ocean_crab.png',
  monster_desert: 'assets/sprites/monster_desert.png',
  monster_desert_scorpion: 'assets/sprites/monster_desert_scorpion.png',
  monster_desert_scarab: 'assets/sprites/monster_desert_scarab.png',
};

const ICON_FILES = {
  res_meat: 'assets/icons/res_meat.png',
  res_coin: 'assets/icons/res_coin.png',
  res_gem: 'assets/icons/res_gem.png',
  res_ticket: 'assets/icons/res_ticket.png',
  chest_wood: 'assets/icons/chest_wood.png',
  chest_gold: 'assets/icons/chest_gold.png',
  chest_diamond: 'assets/icons/chest_diamond.png',
  shard: 'assets/icons/shard.png',
  lock: 'assets/icons/lock.png',
};

const SHOP_FILES = {
  sunset_banner: 'assets/shop/sunset_banner.png',
  chest_normal: 'assets/shop/chest_normal.png',
  chest_epic: 'assets/shop/chest_epic.png',
  pack_gem: 'assets/shop/pack_gem.png',
  pack_coin: 'assets/shop/pack_coin.png',
};

const TEXTURE_FILES = [
  'assets/textures/splash_key_art.jpg',
  'assets/textures/loading_forest_bee.jpg',
  'assets/textures/homeland_village_map.jpg',
  'assets/textures/map_forest.jpg',
  'assets/textures/map_ocean.jpg',
  'assets/textures/map_desert.jpg',
  'assets/textures/map_forest_dark.jpg',
  'assets/textures/map_ocean_abyss.jpg',
  'assets/textures/map_desert_tomb.jpg',
];

const WHITE_KEY_SPRITES = new Set(['rescue_cage', 'boss_warning_art']);

const imageCache = new Map();
const imageReady = new Set();
const processedSpriteCache = new Map();
const flashCache = new Map();
const darkCache = new Map();
const npcIconCache = new Map();
const npcSheetPromises = new Map();

function buildTintCanvas(img, overlayColor) {
  try {
    const w = img.width || 128;
    const h = img.height || 128;
    const off = createCanvasElement();
    if (!off) return null;
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');
    if (!c) return null;
    c.drawImage(img, 0, 0, w, h);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = overlayColor;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
    return off;
  } catch (e) {
    return null;
  }
}

function removeOuterWhiteBackgroundFromCanvas(canvas) {
  try {
    const c = canvas.getContext('2d');
    if (!c) return canvas;
    const w = canvas.width;
    const h = canvas.height;
    const imgData = c.getImageData(0, 0, w, h);
    const data = imgData.data;
    const visited = new Uint8Array(w * h);

    const isNearWhite = (idx) => {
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

    const tryEnqueue = (x, y) => {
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
            const neighborFactor =
              transNeighbors >= 3 ? 0.55 : transNeighbors === 2 ? 0.78 : 0.92;
            data[p + 3] = Math.round(data[p + 3] * t * neighborFactor);
          }
        }
      }
    }

    c.putImageData(imgData, 0, 0);
  } catch (e) {
    // Fallback gracefully if offscreen getImageData is unavailable
  }
  return canvas;
}

function buildWhiteKeyCanvas(img, targetW, targetH) {
  try {
    const off = createCanvasElement();
    if (!off) return img;
    off.width = targetW;
    off.height = targetH;
    const c = off.getContext('2d');
    if (!c) return img;
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, 0, 0, targetW, targetH);
    return removeOuterWhiteBackgroundFromCanvas(off);
  } catch (e) {
    return img;
  }
}

function cropAndCenterNpcCell(sheetImg, cols, rows, col, row, outSize = 256) {
  try {
    const srcW = sheetImg.naturalWidth || sheetImg.width;
    const srcH = sheetImg.naturalHeight || sheetImg.height;
    if (!srcW || !srcH) return null;

    const cellW = srcW / cols;
    const cellH = srcH / rows;
    const sx = Math.floor(col * cellW);
    const sy = Math.floor(row * cellH);
    const sw = Math.ceil(cellW);
    const sh = Math.ceil(cellH);

    const workW = 360;
    const workH = Math.max(1, Math.round((sh / Math.max(1, sw)) * workW));
    const workCanvas = createCanvasElement();
    if (!workCanvas) return null;
    workCanvas.width = workW;
    workCanvas.height = workH;
    const wctx = workCanvas.getContext('2d');
    if (!wctx) return null;

    wctx.imageSmoothingEnabled = true;
    wctx.imageSmoothingQuality = 'high';
    wctx.drawImage(sheetImg, sx, sy, sw, sh, 0, 0, workW, workH);
    removeOuterWhiteBackgroundFromCanvas(workCanvas);

    let minX = workW;
    let minY = workH;
    let maxX = -1;
    let maxY = -1;
    try {
      const imgData = wctx.getImageData(0, 0, workW, workH).data;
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
    } catch (e) {
      maxX = -1;
    }

    const outCanvas = createCanvasElement();
    if (!outCanvas) return workCanvas;
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const octx = outCanvas.getContext('2d');
    if (!octx) return workCanvas;
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';

    if (maxX <= minX || maxY <= minY) {
      octx.drawImage(workCanvas, 0, 0, outSize, outSize);
      return outCanvas;
    }

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const pad = 12;
    const maxDraw = outSize - pad * 2;
    const scale = Math.min(maxDraw / bw, maxDraw / bh);
    const dw = bw * scale;
    const dh = bh * scale;
    const dx = (outSize - dw) / 2;
    const dy = (outSize - dh) / 2;

    octx.drawImage(workCanvas, minX, minY, bw, bh, dx, dy, dw, dh);
    return outCanvas;
  } catch (e) {
    return null;
  }
}

function buildNpcIconsFromSheet(sheetUrl, sheetImg) {
  NPC_ORDER.forEach((npcId) => {
    const spec = NPC_AVATAR_SHEETS[npcId];
    if (!spec || spec.url !== sheetUrl || npcIconCache.has(npcId)) return;
    const cut = cropAndCenterNpcCell(sheetImg, spec.cols, spec.rows, spec.col, spec.row, 256);
    if (cut) {
      npcIconCache.set(npcId, cut);
    }
  });
}

function loadImage(src, onLoadExtras) {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing && imageReady.has(src)) {
    if (onLoadExtras) onLoadExtras(existing);
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    const img = existing || createImageElement();
    if (!img) {
      resolve(null);
      return;
    }
    imageCache.set(src, img);

    img.onload = () => {
      imageReady.add(src);
      if (onLoadExtras) onLoadExtras(img);
      resolve(img);
    };
    img.onerror = () => {
      resolve(null);
    };
    img.src = src;
  });
}

function loadNpcSheet(sheetUrl) {
  if (!sheetUrl) return Promise.resolve(null);
  const existing = npcSheetPromises.get(sheetUrl);
  if (existing) return existing;
  const p = loadImage(sheetUrl, (img) => buildNpcIconsFromSheet(sheetUrl, img));
  npcSheetPromises.set(sheetUrl, p);
  return p;
}

function processSpriteKey(key, img) {
  let baseImg = img;
  if (WHITE_KEY_SPRITES.has(key)) {
    const tw = key === 'boss_warning_art' ? 640 : 256;
    const th = key === 'boss_warning_art' ? 360 : 256;
    const processed = buildWhiteKeyCanvas(img, tw, th);
    processedSpriteCache.set(key, processed);
    baseImg = processed;
  }
  flashCache.set(key, buildTintCanvas(baseImg, 'rgba(255, 255, 255, 0.72)'));
  if (key === 'chariot_vehicle') {
    darkCache.set(key, buildTintCanvas(baseImg, 'rgba(15, 23, 42, 0.58)'));
  }
}

function getImage(src) {
  if (!src || !imageReady.has(src)) return null;
  return imageCache.get(src) || null;
}

function getSprite(key) {
  if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
  const src = SPRITE_FILES[key];
  return src ? getImage(src) : null;
}

function getFlashSprite(key) {
  return flashCache.get(key) || null;
}

function getDarkSprite(key) {
  return darkCache.get(key) || null;
}

function getHeroIcon(heroId) {
  return getImage(`assets/heroes/${heroId}.png`);
}

function getNpcIcon(npcId) {
  const cached = npcIconCache.get(npcId);
  if (cached) return cached;
  const spec = NPC_AVATAR_SHEETS[npcId];
  if (spec && spec.url) {
    loadNpcSheet(spec.url);
  }
  return null;
}

function getUiIcon(key) {
  const src = ICON_FILES[key];
  return src ? getImage(src) : null;
}

function getShopGraphic(key) {
  const src = SHOP_FILES[key];
  return src ? getImage(src) : null;
}

function preloadAsset(src) {
  return loadImage(src);
}

function preloadCoreAssets() {
  const tasks = [];
  Object.entries(SPRITE_FILES).forEach(([key, src]) => {
    tasks.push(loadImage(src, (img) => processSpriteKey(key, img)));
  });
  Object.values(ICON_FILES).forEach((src) => tasks.push(loadImage(src)));
  Object.values(SHOP_FILES).forEach((src) => tasks.push(loadImage(src)));
  HERO_ORDER.forEach((heroId) => tasks.push(loadImage(`assets/heroes/${heroId}.png`)));
  TEXTURE_FILES.forEach((src) => tasks.push(loadImage(src)));

  const uniqueSheets = Array.from(
    new Set(Object.values(NPC_AVATAR_SHEETS).map((s) => s.url))
  );
  uniqueSheets.forEach((url) => tasks.push(loadNpcSheet(url)));

  return Promise.all(tasks);
}

function preloadBiomeSprites(bossType) {
  const keys =
    bossType === 'bee'
      ? ['boss_forest', 'monster_forest', 'monster_forest_wasp', 'monster_forest_beetle']
      : bossType === 'pharaoh'
        ? ['boss_desert', 'monster_desert', 'monster_desert_scorpion', 'monster_desert_scarab']
        : ['boss_ocean', 'monster_ocean', 'monster_ocean_jelly', 'monster_ocean_crab'];
  keys.push('chariot_vehicle', 'chest_wood', 'chest_gold', 'rescue_cage', 'boss_warning_art');
  const tasks = keys.map((key) =>
    loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img))
  );
  const uniqueSheets = Array.from(
    new Set(Object.values(NPC_AVATAR_SHEETS).map((s) => s.url))
  );
  uniqueSheets.forEach((url) => tasks.push(loadNpcSheet(url)));
  return Promise.all(tasks);
}

module.exports = {
  getImage,
  getSprite,
  getFlashSprite,
  getDarkSprite,
  getHeroIcon,
  getNpcIcon,
  getUiIcon,
  getShopGraphic,
  preloadAsset,
  preloadCoreAssets,
  preloadBiomeSprites,
};
