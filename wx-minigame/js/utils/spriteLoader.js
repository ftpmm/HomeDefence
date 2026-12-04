const { HERO_ORDER } = require('../data/gameData');
const { createCanvasElement, createImageElement } = require('./adapter');

const SPRITE_FILES = {
  boss_forest: 'assets/sprites/boss_forest.png',
  boss_ocean: 'assets/sprites/boss_ocean.png',
  boss_desert: 'assets/sprites/boss_desert.png',
  chariot_vehicle: 'assets/sprites/chariot_vehicle.png',
  chest_wood: 'assets/sprites/chest_wood.png',
  chest_gold: 'assets/sprites/chest_gold.png',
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
  'assets/textures/map_forest.jpg',
  'assets/textures/map_ocean.jpg',
  'assets/textures/map_desert.jpg',
  'assets/textures/map_forest_dark.jpg',
  'assets/textures/map_ocean_abyss.jpg',
  'assets/textures/map_desert_tomb.jpg',
];

const imageCache = new Map();
const imageReady = new Set();
const flashCache = new Map();
const darkCache = new Map();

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

function loadImage(src, onLoadExtras) {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing && imageReady.has(src)) return Promise.resolve(existing);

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

function getImage(src) {
  if (!src || !imageReady.has(src)) return null;
  return imageCache.get(src) || null;
}

function getSprite(key) {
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
    tasks.push(
      loadImage(src, (img) => {
        flashCache.set(key, buildTintCanvas(img, 'rgba(255, 255, 255, 0.72)'));
        if (key === 'chariot_vehicle') {
          darkCache.set(key, buildTintCanvas(img, 'rgba(15, 23, 42, 0.58)'));
        }
      })
    );
  });
  Object.values(ICON_FILES).forEach((src) => tasks.push(loadImage(src)));
  Object.values(SHOP_FILES).forEach((src) => tasks.push(loadImage(src)));
  HERO_ORDER.forEach((heroId) => tasks.push(loadImage(`assets/heroes/${heroId}.png`)));
  TEXTURE_FILES.forEach((src) => tasks.push(loadImage(src)));
  return Promise.all(tasks);
}

function preloadBiomeSprites(bossType) {
  const keys =
    bossType === 'bee'
      ? ['boss_forest', 'monster_forest', 'monster_forest_wasp', 'monster_forest_beetle']
      : bossType === 'pharaoh'
        ? ['boss_desert', 'monster_desert', 'monster_desert_scorpion', 'monster_desert_scarab']
        : ['boss_ocean', 'monster_ocean', 'monster_ocean_jelly', 'monster_ocean_crab'];
  keys.push('chariot_vehicle', 'chest_wood', 'chest_gold');
  return Promise.all(
    keys.map((key) =>
      loadImage(SPRITE_FILES[key], (img) => {
        flashCache.set(key, buildTintCanvas(img, 'rgba(255, 255, 255, 0.72)'));
        if (key === 'chariot_vehicle') {
          darkCache.set(key, buildTintCanvas(img, 'rgba(15, 23, 42, 0.58)'));
        }
      })
    )
  );
}

module.exports = {
  getImage,
  getSprite,
  getFlashSprite,
  getDarkSprite,
  getHeroIcon,
  getUiIcon,
  getShopGraphic,
  preloadAsset,
  preloadCoreAssets,
  preloadBiomeSprites,
};
