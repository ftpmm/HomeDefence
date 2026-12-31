import { isMiniGameRuntime } from "../platform";
import { GAME_IMAGES, HERO_ORDER, HERO_CLASS_POSE_IMAGES, HERO_CLASS_AVATAR_IMAGES, HERO_CLASS_CHIBI_IMAGES, MAPS, NPC_AVATAR_SHEETS, NPC_HEAD_AVATAR_SHEETS, NPC_ORDER, STAGES } from "../data/gameData";
import { createCanvasElement, createImageElement } from "./adapter";
import { cdnConfig, ensureAsset, getOutdatedAssetPaths, isCdnEnabled, normalizeRelPath } from "./cdnAssetManager";

const SPRITE_FILES = {
  boss_forest: 'assets/sprites/boss_forest.png',
  boss_beetle_emerald: 'assets/sprites/boss_beetle_emerald.jpg',
  boss_beetle_cobalt: 'assets/sprites/boss_beetle_cobalt.png',
  boss_ocean: 'assets/sprites/boss_ocean.png',
  boss_ocean_siren: 'assets/sprites/boss_ocean_siren.jpg',
  boss_ocean_emperor: 'assets/sprites/boss_ocean_emperor.jpg',
  siren_heal_bubble: 'assets/sprites/siren_heal_bubble.jpg',
  siren_heal_bubble_cracked: 'assets/sprites/siren_heal_bubble_cracked.jpg',
  boss_desert: 'assets/sprites/boss_desert.png',
  hero_battle: 'assets/sprites/hero_battle.png',
  chest_wood: 'assets/sprites/chest_wood.png',
  chest_gold: 'assets/sprites/chest_gold.png',
  rescue_cage: 'assets/sprites/rescue_cage_q.jpg',
  wooden_trap_cage: 'assets/sprites/wooden_trap_cage_q.jpg',
  boss_warning_art: 'assets/sprites/boss_warning_art.jpg',
  reward_ribbon_header: 'assets/sprites/reward_ribbon_header.jpg',
  reward_showcase_header: 'assets/sprites/reward_showcase_header.jpg',
  reward_stage_scroll: 'assets/sprites/reward_stage_scroll.jpg',
  reward_prize_pedestal: 'assets/sprites/reward_prize_pedestal.jpg',
  homeland_yield_btn: 'assets/sprites/homeland_yield_btn.jpg',
  activity_hud_mine: 'assets/sprites/activity_hud_mine.jpg',
  activity_hud_mist: 'assets/sprites/activity_hud_mist.jpg',
  activity_hud_pier: 'assets/sprites/activity_hud_pier.jpg',
  activity_modal_mine: 'assets/sprites/activity_modal_mine.jpg',
  activity_modal_mist: 'assets/sprites/activity_modal_mist.jpg',
  activity_modal_pier: 'assets/sprites/activity_modal_pier.jpg',
  monster_forest: 'assets/sprites/monster_forest.png',
  monster_forest_wasp: 'assets/sprites/monster_forest_wasp.png',
  monster_forest_beetle: 'assets/sprites/monster_forest_beetle.png',
  monster_ocean: 'assets/sprites/monster_ocean.png',
  monster_ocean_jelly: 'assets/sprites/monster_ocean_jelly.png',
  monster_ocean_crab: 'assets/sprites/monster_ocean_crab.png',
  monster_desert: 'assets/sprites/monster_desert.png',
  monster_desert_scorpion: 'assets/sprites/monster_desert_scorpion.png',
  monster_desert_scarab: 'assets/sprites/monster_desert_scarab.png',
  mine_mob_mole: 'assets/sprites/mine_mob_mole.jpg',
  mine_mob_spore: 'assets/sprites/mine_mob_spore.jpg',
  mine_mob_crystal: 'assets/sprites/mine_mob_crystal.jpg',
  mine_mob_golem: 'assets/sprites/mine_mob_golem.jpg',
  ruins_crystal_node: 'assets/ruins/ruins_crystal_node.jpg',
  ruins_coffer_node: 'assets/ruins/ruins_coffer_node.jpg',
  ruins_golem_red: 'assets/ruins/ruins_golem_red.jpg',
  ruins_golem_gold: 'assets/ruins/ruins_golem_gold.jpg',
  ruins_golem_blue: 'assets/ruins/ruins_golem_blue.jpg',
  altar_shard_red: 'assets/icons/altar_shard_red.jpg',
  altar_shard_blue: 'assets/icons/altar_shard_blue.jpg',
  altar_shard_gold: 'assets/icons/altar_shard_gold.jpg',
  altar_dust: 'assets/icons/altar_dust.jpg',
  altar_core: 'assets/icons/altar_core.jpg',
  altar_rune_art_red: 'assets/ruins/altar_rune_art_red.jpg',
  altar_rune_art_blue: 'assets/ruins/altar_rune_art_blue.jpg',
  altar_rune_art_gold: 'assets/ruins/altar_rune_art_gold.jpg',
  altar_rune_art_crimson: 'assets/ruins/altar_rune_art_crimson.jpg',
  altar_rune_art_crimson_blue: 'assets/ruins/altar_rune_art_crimson_blue.jpg',
  altar_rune_art_crimson_gold: 'assets/ruins/altar_rune_art_crimson_gold.jpg',
  ruins_forge_hammer: 'assets/ruins/ruins_forge_hammer.jpg',
  guardian_boss_stone: 'assets/ruins/guardian_boss_stone.jpg',
  guardian_minion_stone: 'assets/ruins/guardian_minion_stone.jpg',
  guardian_boulder_fx: 'assets/ruins/guardian_boulder_fx.jpg',
  guardian_laser_beam_fx: 'assets/ruins/guardian_laser_beam_fx.jpg',
  guardian_dust_burst_fx: 'assets/ruins/guardian_dust_burst_fx.jpg',
  mine_crack_overlay: 'assets/sprites/mine_crack_overlay.jpg',
  mist_fog_node: 'assets/mist/mist_fog_node.jpg',
  mist_boss_wisp: 'assets/mist/mist_boss_wisp.jpg',
  mist_alchemy_cauldron_hero: 'assets/mist/mist_alchemy_cauldron_hero.jpg',
  desert_fire_brazier: 'assets/sprites/desert_fire_brazier.jpg',
  desert_fire_lizard: 'assets/sprites/desert_fire_lizard.jpg',
  desert_hedgehog: 'assets/sprites/desert_hedgehog.jpg',
  forest_venom_pod: 'assets/sprites/forest_venom_pod.jpg',
  forest_briar_wheel: 'assets/sprites/forest_briar_wheel.jpg',
  ocean_depth_mine: 'assets/sprites/ocean_depth_mine.jpg',
  tomb_solar_cannon: 'assets/sprites/tomb_solar_cannon.jpg',
};

const ICON_FILES = {
  res_meat: 'assets/icons/res_meat.png',
  res_coin: 'assets/icons/res_coin.png',
  res_gem: 'assets/icons/res_gem.png',
  res_ticket: 'assets/icons/res_ticket.png',
  // 4 档材料图标（模型生成，H5/微信共用同一套）
  mat_green: 'assets/icons/mat_green.png',
  mat_blue: 'assets/icons/mat_blue.png',
  mat_purple: 'assets/icons/mat_purple.png',
  mat_gold: 'assets/icons/mat_gold.png',
  chest_wood: 'assets/icons/chest_wood.png',
  chest_gold: 'assets/icons/chest_gold.png',
  chest_diamond: 'assets/icons/chest_diamond.png',
  shard: 'assets/icons/shard.png',
  lock: 'assets/icons/lock.png',
};

const SHOP_FILES = {
  sunset_banner: 'assets/shop/sunset_banner.jpg',
  workshop_banner: 'assets/shop/workshop_banner.jpg',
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
  'assets/mine/mine_cavern_backdrop.jpg',
  'assets/mine/mine_modal_banner.jpg',
  'assets/mine/mine_relic_altar.jpg',
  'assets/mine/mine_crystal_cluster.jpg',
  'assets/ruins/ruins_guardian_emblem.jpg',
  'assets/ruins/ruins_world_map.jpg',
  'assets/ruins/altar_roadblock_west.png',
  'assets/ruins/altar_roadblock_south.png',
  'assets/ruins/ruins_well_spring.jpg',
  'assets/ruins/guardian_trial_arena_bg.jpg',
  'assets/mist/mist_world_map.jpg',
  'assets/mist/mist_ui_panel.jpg',
  'assets/mist/mist_ui_banner.jpg',
  'assets/mist/mist_item_icons_sheet.jpg',
  'assets/mist/mist_potion_icons_sheet.jpg',
  'assets/mist/mist_fog_node.jpg',
  'assets/mist/mist_boss_wisp.jpg',
  'assets/mist/mist_road_mid_v3.jpg',
  'assets/mist/mist_parallax_fg_trees_v2.jpg',
  'assets/mist/mist_parallax_far.jpg',
  'assets/mist/mist_parallax_fg_bot.jpg',
  'assets/mist/mist_parallax_fg_top.jpg',
  'assets/mist/mist_camp_cauldron.jpg',
  'assets/mist/mist_spirit_guide.jpg',
  'assets/mist/mist_road_events_sheet.jpg',
  'assets/mist/mist_road_hazards_sheet.jpg',
  'assets/mist/mist_cauldron_chamber_emerald.jpg',
  'assets/mist/mist_cauldron_chamber_amber.jpg',
  'assets/mist/mist_cauldron_chamber_moon.jpg',
  'assets/mist/mist_cauldron_chamber_violet.jpg',
  'assets/pier/pier_world_map.jpg',
  'assets/mine/mine_vertical_map.jpg',
  'assets/mine/mine_tile_soil_cel.jpg',
  'assets/mine/mine_tile_stone.jpg',
  'assets/mine/mine_tile_ironstone.jpg',
  'assets/mine/mine_tile_obsidian.jpg',
  'assets/mine/mine_tile_bedrock.jpg',
];

const COMIC_FILES = [
  'assets/comics/comic_intro_full_1.jpg',
  'assets/comics/comic_intro_full_2.jpg',
  'assets/comics/comic_rescue_full_1.jpg',
  'assets/comics/comic_cta_button.jpg',
];

// H5 职业立绘 / 头像 / 舞台背景及补充素材（fc9d7c0 新增）
const HERO_CLASS_POSE_FILES = Object.values(HERO_CLASS_POSE_IMAGES);
const HERO_CLASS_AVATAR_FILES = Object.values(HERO_CLASS_AVATAR_IMAGES);
const HERO_CLASS_CHIBI_FILES = Object.values(HERO_CLASS_CHIBI_IMAGES);
const HERO_CLASS_EXTRA_FILES = [
  GAME_IMAGES.armoryStageBackdrop,
  GAME_IMAGES.uiWoodFramePanel,
].filter(Boolean);

const WHITE_KEY_SPRITES = new Set([
  'boss_beetle_emerald',
  'boss_ocean_siren',
  'boss_ocean_emperor',
  'siren_heal_bubble',
  'siren_heal_bubble_cracked',
  'rescue_cage',
  'wooden_trap_cage',
  'boss_warning_art',
  'reward_ribbon_header',
  'reward_showcase_header',
  'reward_stage_scroll',
  'reward_prize_pedestal',
  'homeland_yield_btn',
  'activity_hud_mine',
  'activity_hud_mist',
  'activity_hud_pier',
  'activity_modal_mine',
  'activity_modal_mist',
  'activity_modal_pier',
  'mine_mob_mole',
  'mine_mob_spore',
  'mine_mob_crystal',
  'mine_mob_golem',
  'ruins_crystal_node',
  'ruins_coffer_node',
  'ruins_golem_red',
  'ruins_golem_gold',
  'ruins_golem_blue',
  'altar_shard_red',
  'altar_shard_blue',
  'altar_shard_gold',
  'altar_dust',
  'altar_core',
  'altar_rune_art_red',
  'altar_rune_art_blue',
  'altar_rune_art_gold',
  'altar_rune_art_crimson',
  'altar_rune_art_crimson_blue',
  'altar_rune_art_crimson_gold',
  'ruins_forge_hammer',
  'guardian_boss_stone',
  'guardian_minion_stone',
  'guardian_boulder_fx',
  'guardian_laser_beam_fx',
  'guardian_dust_burst_fx',
  'mine_crack_overlay',
  'mist_fog_node',
  'mist_boss_wisp',
  'mist_alchemy_cauldron_hero',
  'desert_fire_brazier',
  'desert_fire_lizard',
  'desert_hedgehog',
  'forest_venom_pod',
  'forest_briar_wheel',
  'ocean_depth_mine',
  'tomb_solar_cannon',
]);

const imageCache = new Map();
const imageReady = new Set();
const imageLoadPromises = new Map();
const processedSpriteCache = new Map();
const flashCache = new Map();
const darkCache = new Map();
const npcIconCache = new Map(); // 全身图（战斗场景求救 NPC）
const npcHeadIconCache = new Map(); // 头像图（大厅 / 家园 / 结算卡片）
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

function removeOuterWhiteBackgroundFromCanvas(canvas, removeInteriorWhite = false) {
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

    if (removeInteriorWhite) {
      for (let i = 0; i < w * h; i++) {
        if (!visited[i] && isNearWhite(i)) {
          visited[i] = 1;
          data[i * 4 + 3] = 0;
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

function buildWhiteKeyCanvas(img, targetW, targetH, removeInteriorWhite = false) {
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
    return removeOuterWhiteBackgroundFromCanvas(off, removeInteriorWhite);
  } catch (e) {
    return img;
  }
}

function cropAndCenterNpcCell(sheetImg, cols, rows, col, row, outSize = 256, headCropRatio = 1, bottomAlign = false, removeInteriorWhite = false) {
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
    removeOuterWhiteBackgroundFromCanvas(workCanvas, removeInteriorWhite);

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
    const fullBh = maxY - minY + 1;
    const bh = headCropRatio < 1 ? Math.max(1, Math.round(fullBh * headCropRatio)) : fullBh;
    const pad = 12;
    const maxDraw = outSize - pad * 2;
    const scale = Math.min(maxDraw / bw, maxDraw / bh);
    const dw = bw * scale;
    const dh = bh * scale;
    const dx = (outSize - dw) / 2;
    const dy = bottomAlign ? (outSize - dh - 4) : (outSize - dh) / 2;

    octx.drawImage(workCanvas, minX, minY, bw, bh, dx, dy, dw, dh);
    return outCanvas;
  } catch (e) {
    return null;
  }
}

function buildNpcIconsFromSheet(sheetUrl, sheetImg, sheets = NPC_AVATAR_SHEETS, cache = npcIconCache) {
  const normalizedUrl = normalizeRelPath(sheetUrl);
  NPC_ORDER.forEach((npcId) => {
    const spec = sheets[npcId];
    if (!spec || normalizeRelPath(spec.url) !== normalizedUrl || cache.has(npcId)) return;
    const cut = cropAndCenterNpcCell(
      sheetImg,
      spec.cols,
      spec.rows,
      spec.col,
      spec.row,
      256,
      spec.headCropRatio ?? 1
    );
    if (cut) {
      cache.set(npcId, cut);
    }
  });
}

function buildNpcHeadIconsFromSheet(sheetUrl, sheetImg) {
  buildNpcIconsFromSheet(sheetUrl, sheetImg, NPC_HEAD_AVATAR_SHEETS, npcHeadIconCache);
}

function invalidateCachedAssets(paths = null) {
  if (!paths) {
    imageCache.clear();
    imageReady.clear();
    processedSpriteCache.clear();
    flashCache.clear();
    darkCache.clear();
    npcIconCache.clear();
    npcHeadIconCache.clear();
    npcSheetPromises.clear();
    return;
  }
  const set = new Set((paths || []).map(normalizeRelPath).filter(Boolean));
  set.forEach((key) => {
    imageCache.delete(key);
    imageReady.delete(key);
    processedSpriteCache.delete(key);
    npcSheetPromises.delete(key);
    if (key === 'assets/comics/comic_cta_button.jpg') {
      processedSpriteCache.delete('comic_cta_button');
    }
    Object.entries(SPRITE_FILES).forEach(([spKey, spPath]) => {
      if (normalizeRelPath(spPath) === key) {
        processedSpriteCache.delete(spKey);
        flashCache.delete(spKey);
        darkCache.delete(spKey);
      }
    });
    Object.entries(NPC_AVATAR_SHEETS).forEach(([npcId, spec]) => {
      if (spec && normalizeRelPath(spec.url) === key) {
        npcIconCache.delete(npcId);
      }
    });
    Object.entries(NPC_HEAD_AVATAR_SHEETS).forEach(([npcId, spec]) => {
      if (spec && normalizeRelPath(spec.url) === key) {
        npcHeadIconCache.delete(npcId);
      }
    });
  });
}

function loadImage(src, onLoadExtras) {
  const key = normalizeRelPath(src);
  if (!key) return Promise.resolve(null);

  const existing = imageCache.get(key);
  if (existing && imageReady.has(key)) {
    if (onLoadExtras) onLoadExtras(existing);
    return Promise.resolve(existing);
  }

  if (imageLoadPromises.has(key)) {
    return imageLoadPromises.get(key).then((img) => {
      if (img && onLoadExtras) onLoadExtras(img);
      return img;
    });
  }

  const p = (async () => {
    const resolved = await ensureAsset(key);
    if (!resolved || !resolved.src) return null;
    if (!resolved.ok) return null;

    return await new Promise((resolve) => {
      const img = createImageElement();
      if (!img) {
        resolve(null);
        return;
      }

      if (!isMiniGameRuntime() && /^https?:\/\//i.test(resolved.src)) {
        img.crossOrigin = 'anonymous';
      }

      img.onload = () => {
        imageCache.set(key, img);
        imageReady.add(key);
        if (onLoadExtras) onLoadExtras(img);
        resolve(img);
      };
      img.onerror = () => {
        imageCache.delete(key);
        resolve(null);
      };
      img.src = resolved.src;
    });
  })().finally(() => {
    imageLoadPromises.delete(key);
  });

  imageLoadPromises.set(key, p);
  return p;
}

function loadNpcSheet(sheetUrl, builder = buildNpcIconsFromSheet) {
  const key = normalizeRelPath(sheetUrl);
  if (!key) return Promise.resolve(null);
  const existing = npcSheetPromises.get(key);
  if (existing) return existing;
  const p = loadImage(key, (img) => builder(key, img)).then((img) => {
    if (!img) npcSheetPromises.delete(key);
    return img;
  });
  npcSheetPromises.set(key, p);
  return p;
}

function loadNpcHeadSheet(sheetUrl) {
  return loadNpcSheet(sheetUrl, buildNpcHeadIconsFromSheet);
}

function processHeroClassPose(src, img) {
  const key = normalizeRelPath(src);
  if (!key || !img || processedSpriteCache.has(key)) return;
  const natW = img.naturalWidth || img.width || 600;
  const natH = img.naturalHeight || img.height || 800;
  // 保持原生分辨率：立绘在 dpr=2/3 设备上会按 ~900+ 物理像素绘制，
  // 之前压到 600px 宽再放大是角色发虚的主要原因之一。
  const targetW = Math.max(1, natW);
  const targetH = Math.max(1, natH);
  processedSpriteCache.set(key, buildWhiteKeyCanvas(img, targetW, targetH, false));
}

function processHeroClassAvatar(src, img) {
  const key = normalizeRelPath(src);
  if (!key || !img || processedSpriteCache.has(key)) return;
  processedSpriteCache.set(key, buildWhiteKeyCanvas(img, 256, 256, false));
}

function getHeroClassPoseImage(classId) {
  const src = HERO_CLASS_POSE_IMAGES[classId];
  if (!src) return null;
  const key = normalizeRelPath(src);
  if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
  const raw = getImage(src);
  if (raw) processHeroClassPose(src, raw);
  return processedSpriteCache.get(key) || raw || null;
}

function getHeroClassAvatarImage(classId) {
  const src = HERO_CLASS_AVATAR_IMAGES[classId];
  if (!src) return null;
  const key = normalizeRelPath(src);
  if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
  const raw = getImage(src);
  if (raw) processHeroClassAvatar(src, raw);
  return processedSpriteCache.get(key) || raw || null;
}

function processHeroClassChibi(src, img) {
  const key = normalizeRelPath(src);
  if (!key || !img || processedSpriteCache.has(key)) return;
  const cut = cropAndCenterNpcCell(img, 1, 1, 0, 0, 256, 1);
  if (cut) {
    processedSpriteCache.set(key, cut);
  }
}

function getHeroClassChibiImage(classId) {
  const src = HERO_CLASS_CHIBI_IMAGES[classId];
  if (!src) return null;
  const key = normalizeRelPath(src);
  if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
  const raw = getImage(src);
  if (raw) {
    processHeroClassChibi(src, raw);
    return processedSpriteCache.get(key) || null;
  }
  loadImage(src, (img) => processHeroClassChibi(src, img));
  return null;
}

function processComicCtaButton(img) {
  if (!img || processedSpriteCache.has('comic_cta_button')) return;
  processedSpriteCache.set('comic_cta_button', buildWhiteKeyCanvas(img, 768, 432));
}

function processSpriteKey(key, img) {
  const isWhiteKey = WHITE_KEY_SPRITES.has(key);
  const needsDark = key === 'hero_battle' || key.startsWith('mine_mob_');
  const hasBase = !isWhiteKey || processedSpriteCache.has(key);
  const hasFlash = flashCache.has(key);
  const hasDark = !needsDark || darkCache.has(key);
  if (hasBase && hasFlash && hasDark) return;

  let baseImg = isWhiteKey && processedSpriteCache.has(key) ? processedSpriteCache.get(key) : img;
  if (isWhiteKey && !processedSpriteCache.has(key)) {
    const isHighResRuneArt =
      key === 'altar_rune_art_red' ||
      key === 'altar_rune_art_blue' ||
      key === 'altar_rune_art_gold' ||
      key === 'altar_rune_art_crimson' ||
      key === 'altar_rune_art_crimson_blue' ||
      key === 'altar_rune_art_crimson_gold';
    const isBeetleBossSprite =
      key === 'boss_beetle_emerald' ||
      key === 'boss_ocean_siren' ||
      key === 'boss_ocean_emperor' ||
      key === 'mist_boss_wisp' ||
      key === 'guardian_boss_stone' ||
      key === 'guardian_minion_stone' ||
      key === 'guardian_boulder_fx' ||
      key === 'guardian_laser_beam_fx' ||
      key === 'guardian_dust_burst_fx' ||
      isHighResRuneArt;
    const isActivityHudBanner =
      key === 'activity_hud_mine' ||
      key === 'activity_hud_mist' ||
      key === 'activity_hud_pier';
    const isActivityModalFrame =
      key === 'activity_modal_mine' ||
      key === 'activity_modal_mist' ||
      key === 'activity_modal_pier';
    const tw = isActivityHudBanner
      ? 1024
      : isActivityModalFrame
        ? 768
        : key === 'reward_ribbon_header' || key === 'reward_showcase_header' || key === 'reward_stage_scroll'
          ? 768
          : key === 'boss_warning_art'
            ? 640
            : isBeetleBossSprite
              ? 384
              : 256;
    const th = isActivityHudBanner
      ? 576
      : isActivityModalFrame
        ? 1024
        : key === 'reward_ribbon_header' || key === 'reward_showcase_header'
          ? 432
          : key === 'reward_stage_scroll'
            ? 576
            : key === 'boss_warning_art'
              ? 360
              : isBeetleBossSprite
                ? 384
                : 256;
    const removeInterior =
      key === 'wooden_trap_cage' ||
      key === 'mine_crack_overlay' ||
      key === 'forest_briar_wheel' ||
      isHighResRuneArt;
    const processed = buildWhiteKeyCanvas(img, tw, th, removeInterior);
    processedSpriteCache.set(key, processed);
    baseImg = processed;
  }
  if (!hasFlash) {
    flashCache.set(key, buildTintCanvas(baseImg, 'rgba(255, 255, 255, 0.72)'));
  }
  if (needsDark && !darkCache.has(key)) {
    darkCache.set(
      key,
      buildTintCanvas(
        baseImg,
        key.startsWith('mine_mob_') ? 'rgba(6, 9, 20, 0.94)' : 'rgba(15, 23, 42, 0.58)'
      )
    );
  }
}

function getImage(src) {
  const key = normalizeRelPath(src);
  if (!key || !imageReady.has(key)) return null;
  return imageCache.get(key) || null;
}

const spriteLoadTriggered = new Set();

function getSprite(key) {
  if (processedSpriteCache.has(key)) return processedSpriteCache.get(key) || null;
  const src = SPRITE_FILES[key];
  if (!src) return null;
  const raw = getImage(src);
  if (raw) {
    if (WHITE_KEY_SPRITES.has(key)) {
      processSpriteKey(key, raw);
      return processedSpriteCache.get(key) || null;
    }
    return raw;
  }
  if (!spriteLoadTriggered.has(key)) {
    spriteLoadTriggered.add(key);
    preloadAsset(src);
  }
  return null;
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
  // 全身图（战斗场景求救 NPC）
  const cached = npcIconCache.get(npcId);
  if (cached) return cached;
  const spec = NPC_AVATAR_SHEETS[npcId];
  if (spec && spec.url) {
    loadNpcSheet(spec.url);
  }
  return null;
}

function getNpcHeadIcon(npcId) {
  // 头像图（大厅 / 家园 / 结算卡片）
  const cached = npcHeadIconCache.get(npcId);
  if (cached) return cached;
  const spec = NPC_HEAD_AVATAR_SHEETS[npcId];
  if (spec && spec.url) {
    loadNpcHeadSheet(spec.url);
  }
  return null;
}

function getUiIcon(key) {
  const src = ICON_FILES[key];
  return src ? getImage(src) : null;
}

const MIST_ITEM_CELLS = {
  moonleaf: { col: 0, row: 0 },
  sunspore: { col: 1, row: 0 },
  abyssmoss: { col: 0, row: 1 },
  essence: { col: 1, row: 1 },
};

const MIST_POTION_CELLS = {
  thorns: { col: 0, row: 0 },
  frenzy: { col: 1, row: 0 },
  aegis: { col: 0, row: 1 },
  acid: { col: 1, row: 1 },
};

function getMistSheetIcon(sheetPath, cachePrefix, cells, id, bottomAlign = false, removeInteriorWhite = false) {
  const spec = cells[id];
  if (!spec) return null;
  const cacheKey = `${cachePrefix}:${id}`;
  if (processedSpriteCache.has(cacheKey)) return processedSpriteCache.get(cacheKey) || null;
  const raw = getImage(sheetPath);
  if (!raw) {
    loadImage(sheetPath);
    return null;
  }
  const cut = cropAndCenterNpcCell(raw, 2, 2, spec.col, spec.row, 160, 1, bottomAlign, removeInteriorWhite);
  if (cut) {
    processedSpriteCache.set(cacheKey, cut);
    return cut;
  }
  return null;
}

function getMistItemIcon(itemKey) {
  return getMistSheetIcon('assets/mist/mist_item_icons_sheet.jpg', 'mist_item', MIST_ITEM_CELLS, itemKey);
}

function getMistPotionIcon(potionId) {
  return getMistSheetIcon('assets/mist/mist_potion_icons_sheet.jpg', 'mist_pot', MIST_POTION_CELLS, potionId);
}

const MIST_ROAD_EVENT_CELLS = {
  chest: { col: 0, row: 0 },
  merchant: { col: 1, row: 0 },
  shrine: { col: 0, row: 1 },
  campfire: { col: 1, row: 1 },
};

const MIST_ROAD_HAZARD_CELLS = {
  rescue: { col: 0, row: 0 },
  mushroom: { col: 1, row: 0 },
  well: { col: 0, row: 1 },
  signpost: { col: 1, row: 1 },
};

function getMistRoadPropIcon(propKey) {
  if (propKey in MIST_ROAD_EVENT_CELLS) {
    return getMistSheetIcon('assets/mist/mist_road_events_sheet.jpg', 'mist_rev_c', MIST_ROAD_EVENT_CELLS, propKey, true, propKey === 'campfire');
  }
  return getMistSheetIcon('assets/mist/mist_road_hazards_sheet.jpg', 'mist_rhz_b', MIST_ROAD_HAZARD_CELLS, propKey, true);
}

// Cached white-background cutout for Mist Forest seamless foreground parallax strips
function getMistParallaxFgCutout(path) {
  const cacheKey = `mist_pfg_${path}`;
  if (processedSpriteCache.has(cacheKey)) {
    return processedSpriteCache.get(cacheKey);
  }
  const raw = getImage(path);
  if (!raw || !raw.width || !raw.height) return null;
  try {
    const c = document.createElement('canvas');
    c.width = raw.width;
    c.height = raw.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(raw, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const gr = d[i + 1];
      const b = d[i + 2];
      const maxC = Math.max(r, gr, b);
      const minC = Math.min(r, gr, b);
      const sat = maxC - minC;
      const lum = (r + gr + b) / 3;
      if (minC > 228 && sat < 26) {
        d[i + 3] = 0;
      } else if (minC > 195 && sat < 32) {
        const keep = Math.max(0, Math.min(1, (228 - lum) / 33));
        d[i + 3] = Math.round(keep * keep * 255);
      }
    }
    g.putImageData(id, 0, 0);
    processedSpriteCache.set(cacheKey, c);
    return c;
  } catch (e) {
    processedSpriteCache.set(cacheKey, null);
    return null;
  }
}

// Cached white-sky cutout for the open-edge golden lantern road (zero vertical tree trunks at tile seams!)
function getMistRoadArchCutout() {
  const cacheKey = 'mist_road_mid_cut_v3';
  if (processedSpriteCache.has(cacheKey)) {
    return processedSpriteCache.get(cacheKey);
  }
  const raw = getImage('assets/mist/mist_road_mid_v3.jpg');
  if (!raw || !raw.width || !raw.height) return null;
  try {
    const c = document.createElement('canvas');
    c.width = raw.width;
    c.height = raw.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(raw, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    const w = c.width;
    const h = c.height;
    // Cut white sky above the road horizon (y < h * 0.50), smoothly blending outer amber lantern glow
    const cutBottom = Math.floor(h * 0.50);
    for (let y = 0; y < cutBottom; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = d[i];
        const gr = d[i + 1];
        const b = d[i + 2];
        const wd = Math.hypot(255 - r, 255 - gr, 255 - b);
        const isAmberGlow = r >= gr && gr >= b && r - b > 14 && b > 135;
        if (wd < 24) {
          d[i + 3] = 0;
        } else if (isAmberGlow) {
          const a = Math.max(0, Math.min(1, (wd - 24) / 115));
          d[i + 3] = Math.round(a * 0.72 * 255);
        } else if (wd < 58 && Math.max(r, gr, b) - Math.min(r, gr, b) < 32) {
          const a = Math.max(0, Math.min(1, (wd - 24) / 34));
          d[i + 3] = Math.round(a * 255);
        }
      }
    }
    g.putImageData(id, 0, 0);
    processedSpriteCache.set(cacheKey, c);
    return c;
  } catch (e) {
    processedSpriteCache.set(cacheKey, raw);
    return raw;
  }
}

// Cached white-sky cutout for intact midground storybook forest trees placed behind the golden lantern road
function getMistMidTreesCutout() {
  const cacheKey = 'mist_mid_trees_cut_v2';
  if (processedSpriteCache.has(cacheKey)) {
    return processedSpriteCache.get(cacheKey);
  }
  const raw = getImage('assets/mist/mist_parallax_fg_trees_v2.jpg');
  if (!raw || !raw.width || !raw.height) return null;
  try {
    // Trim tiny edge slivers while keeping all 4 complete storybook trees 100% intact
    const cropX = Math.floor(raw.width * 0.015);
    const cropW = Math.floor(raw.width * 0.97);
    const cropH = raw.height;
    const c = document.createElement('canvas');
    c.width = cropW;
    c.height = cropH;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(raw, cropX, 0, cropW, cropH, 0, 0, cropW, cropH);
    const id = g.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    const cutBottom = Math.floor(cropH * 0.85);
    for (let y = 0; y < cutBottom; y++) {
      for (let x = 0; x < cropW; x++) {
        const i = (y * cropW + x) * 4;
        const r = d[i];
        const gr = d[i + 1];
        const b = d[i + 2];
        const maxC = Math.max(r, gr, b);
        const minC = Math.min(r, gr, b);
        const wd = Math.hypot(255 - r, 255 - gr, 255 - b);
        if (minC > 228 && maxC - minC < 24) {
          d[i + 3] = 0;
        } else if (wd < 58 && maxC - minC < 30) {
          const a = Math.max(0, Math.min(1, (wd - 22) / 36));
          d[i + 3] = Math.round(a * 255);
        }
      }
    }
    g.putImageData(id, 0, 0);
    processedSpriteCache.set(cacheKey, c);
    return c;
  } catch (e) {
    processedSpriteCache.set(cacheKey, raw);
    return raw;
  }
}

// Cached white-background cutout & tight auto-crop for Mist Forest interactive camp props (cauldron, tent, ancient tree)
function getMistCampPropCutout(path, removeInteriorWhite = false) {
  const cacheKey = `mist_camp_${path}_${removeInteriorWhite ? '1' : '0'}`;
  if (processedSpriteCache.has(cacheKey)) {
    return processedSpriteCache.get(cacheKey);
  }
  const raw = getImage(path);
  if (!raw || !raw.width || !raw.height) return null;
  try {
    const c = createCanvasElement();
    if (!c) return raw;
    c.width = raw.width;
    c.height = raw.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return raw;
    g.drawImage(raw, 0, 0);
    removeOuterWhiteBackgroundFromCanvas(c, removeInteriorWhite);
    // Tightly trim outer transparent margin so props sit solidly on groundY
    const id = g.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    const w = c.width;
    const h = c.height;
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    let out = c;
    if (maxX >= minX && maxY >= minY) {
      const cw = maxX - minX + 1;
      const ch = maxY - minY + 1;
      const crop = createCanvasElement();
      if (crop) {
        crop.width = cw;
        crop.height = ch;
        const cg = crop.getContext('2d');
        if (cg) {
          cg.drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
          out = crop;
        }
      }
    }
    processedSpriteCache.set(cacheKey, out);
    return out;
  } catch (e) {
    processedSpriteCache.set(cacheKey, raw);
    return raw;
  }
}

function getShopGraphic(key) {
  const src = SHOP_FILES[key];
  return src ? getImage(src) : null;
}

function getComicCtaButton() {
  if (processedSpriteCache.has('comic_cta_button')) {
    return processedSpriteCache.get('comic_cta_button') || null;
  }
  const raw = getImage('assets/comics/comic_cta_button.jpg');
  if (raw) {
    processComicCtaButton(raw);
    return processedSpriteCache.get('comic_cta_button') || raw;
  }
  return null;
}

function preloadAsset(src) {
  const key = normalizeRelPath(src);
  if (key === 'assets/comics/comic_cta_button.jpg') {
    return loadImage(key, processComicCtaButton);
  }
  const matchedSprite = Object.entries(SPRITE_FILES).find(
    ([, spPath]) => normalizeRelPath(spPath) === key
  );
  if (matchedSprite) {
    const [spKey] = matchedSprite;
    return loadImage(key, (img) => processSpriteKey(spKey, img));
  }
  return loadImage(key);
}

function getBiomeSpriteKeys(bossType) {
  const keys =
    bossType === 'bee'
      ? ['boss_forest', 'boss_beetle_emerald', 'boss_beetle_cobalt', 'monster_forest', 'monster_forest_wasp', 'monster_forest_beetle']
      : bossType === 'pharaoh'
        ? ['boss_desert', 'monster_desert', 'monster_desert_scorpion', 'monster_desert_scarab']
        : ['boss_ocean', 'boss_ocean_siren', 'boss_ocean_emperor', 'siren_heal_bubble', 'siren_heal_bubble_cracked', 'monster_ocean', 'monster_ocean_jelly', 'monster_ocean_crab'];
  keys.push(
    'hero_battle',
    'chest_wood',
    'chest_gold',
    'rescue_cage',
    'wooden_trap_cage',
    'boss_warning_art',
    'desert_fire_brazier',
    'desert_fire_lizard',
    'desert_hedgehog',
    'forest_venom_pod',
    'forest_briar_wheel',
    'ocean_depth_mine',
    'tomb_solar_cannon'
  );
  return keys;
}

function getAllImageTaskEntries(options = {}) {
  const preloadAll = options.preloadAll !== undefined
    ? Boolean(options.preloadAll)
    : cdnConfig.preloadAllOnSplash !== false;

  const taskMap = new Map();
  const addTask = (path, handler) => {
    const key = normalizeRelPath(path);
    if (!key) return;
    if (!taskMap.has(key)) {
      taskMap.set(key, handler || (() => loadImage(key)));
    }
  };

  // Icons, shop, heroes, and NPC sheets are needed everywhere in Lobby & Battle
  Object.values(ICON_FILES).forEach((src) => addTask(src));
  Object.values(SHOP_FILES).forEach((src) => addTask(src));
  HERO_ORDER.forEach((heroId) => addTask(`assets/heroes/${heroId}.png`));
  Object.values(NPC_AVATAR_SHEETS).forEach((spec) => {
    if (spec && spec.url) addTask(spec.url, () => loadNpcSheet(spec.url));
  });
  Object.values(NPC_HEAD_AVATAR_SHEETS).forEach((spec) => {
    if (spec && spec.url) addTask(spec.url, () => loadNpcHeadSheet(spec.url));
  });
  // 职业立绘 / 头像 / 舞台背景常驻预载（大厅职业弹窗随时可打开）
  HERO_CLASS_POSE_FILES.forEach((src) => addTask(src, () => loadImage(src, (img) => processHeroClassPose(src, img))));
  HERO_CLASS_AVATAR_FILES.forEach((src) => addTask(src, () => loadImage(src, (img) => processHeroClassAvatar(src, img))));
  HERO_CLASS_CHIBI_FILES.forEach((src) => addTask(src, () => loadImage(src, (img) => processHeroClassChibi(src, img))));
  HERO_CLASS_EXTRA_FILES.forEach((src) => addTask(src));
  addTask('assets/textures/loading_forest_bee.jpg');
  addTask('assets/textures/homeland_village_map.jpg');
  addTask('assets/mine/mine_modal_banner.jpg');
  addTask('assets/mine/mine_cavern_backdrop.jpg');
  addTask('assets/mine/mine_relic_altar.jpg');
  addTask('assets/mine/mine_crystal_cluster.jpg');
  addTask('assets/mine/mine_tile_soil_cel.jpg');
  addTask('assets/mine/mine_tile_stone.jpg');
  addTask('assets/mine/mine_tile_ironstone.jpg');
  addTask('assets/mine/mine_tile_obsidian.jpg');
  addTask('assets/mine/mine_tile_bedrock.jpg');
  addTask('assets/ruins/ruins_guardian_emblem.jpg');
  addTask('assets/ruins/ruins_world_map.jpg');
  addTask('assets/ruins/altar_roadblock_west.png');
  addTask('assets/ruins/altar_roadblock_south.png');
  addTask('assets/ruins/ruins_well_spring.jpg');
  addTask('assets/ruins/guardian_trial_arena_bg.jpg');
  addTask('assets/sprites/altar_rune_arch_bg.jpg');
  addTask('assets/sprites/altar_rune_mandala.jpg');
  ['mine_mob_mole', 'mine_mob_spore', 'mine_mob_crystal', 'mine_mob_golem', 'mine_crack_overlay', 'ruins_crystal_node', 'ruins_coffer_node', 'ruins_golem_red', 'ruins_golem_gold', 'ruins_golem_blue', 'altar_shard_red', 'altar_shard_blue', 'altar_shard_gold', 'altar_dust', 'altar_core', 'altar_rune_art_red', 'altar_rune_art_blue', 'altar_rune_art_gold', 'altar_rune_art_crimson', 'altar_rune_art_crimson_blue', 'altar_rune_art_crimson_gold', 'ruins_forge_hammer', 'guardian_boss_stone', 'guardian_minion_stone', 'guardian_boulder_fx', 'guardian_laser_beam_fx', 'guardian_dust_burst_fx'].forEach((key) => {
    if (SPRITE_FILES[key]) {
      addTask(SPRITE_FILES[key], () => loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img)));
    }
  });
  ['reward_ribbon_header', 'reward_showcase_header', 'reward_stage_scroll', 'reward_prize_pedestal', 'homeland_yield_btn', 'activity_hud_mine', 'activity_hud_mist', 'activity_hud_pier', 'activity_modal_mine', 'activity_modal_mist', 'activity_modal_pier'].forEach((key) => {
    if (SPRITE_FILES[key]) {
      addTask(SPRITE_FILES[key], () => loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img)));
    }
  });
  COMIC_FILES.forEach((src) => {
    if (normalizeRelPath(src) === 'assets/comics/comic_cta_button.jpg') {
      addTask(src, () => loadImage(src, processComicCtaButton));
    } else {
      addTask(src);
    }
  });

  if (preloadAll) {
    // Priority: current stage map & biome sprites first, then remaining assets
    const selectedStage = Number(options.selectedStage) || 1;
    const st = STAGES.find((s) => s.globalStage === selectedStage) || STAGES[0];
    const mp = MAPS.find((m) => m.id === (st && st.mapId)) || MAPS[0];
    if (mp) {
      addTask(mp.lobbyBg);
      addTask(mp.battleBg);
      getBiomeSpriteKeys(mp.bossType).forEach((key) => {
        if (SPRITE_FILES[key]) addTask(SPRITE_FILES[key], () => loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img)));
      });
    }
    Object.entries(SPRITE_FILES).forEach(([key, src]) => {
      addTask(src, () => loadImage(src, (img) => processSpriteKey(key, img)));
    });
    TEXTURE_FILES.forEach((src) => {
      if (normalizeRelPath(src) !== 'assets/textures/splash_key_art.jpg') {
        addTask(src);
      }
    });
  } else {
    // Essential tier only: selected chapter map & biome sprites; other chapters load in LoadingScreen
    const selectedStage = Number(options.selectedStage) || 1;
    const st = STAGES.find((s) => s.globalStage === selectedStage) || STAGES[0];
    const mp = MAPS.find((m) => m.id === (st && st.mapId)) || MAPS[0];
    if (mp) {
      addTask(mp.lobbyBg);
      addTask(mp.battleBg);
      getBiomeSpriteKeys(mp.bossType).forEach((key) => {
        if (SPRITE_FILES[key]) {
          addTask(SPRITE_FILES[key], () => loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img)));
        }
      });
    }
  }

  return Array.from(taskMap.entries()).map(([path, run]) => ({ path, run }));
}

function preloadCoreAssets() {
  const entries = getAllImageTaskEntries({ preloadAll: true });
  return Promise.all(entries.map((entry) => entry.run()));
}

function preloadBiomeSprites(bossType) {
  const keys = getBiomeSpriteKeys(bossType);
  const tasks = keys.map((key) =>
    loadImage(SPRITE_FILES[key], (img) => processSpriteKey(key, img))
  );
  const uniqueSheets = Array.from(
    new Set(Object.values(NPC_AVATAR_SHEETS).map((s) => s.url))
  );
  uniqueSheets.forEach((url) => tasks.push(loadNpcSheet(url)));
  const uniqueHeadSheets = Array.from(
    new Set(Object.values(NPC_HEAD_AVATAR_SHEETS).map((s) => s.url))
  );
  uniqueHeadSheets.forEach((url) => tasks.push(loadNpcHeadSheet(url)));
  return Promise.all(tasks);
}

async function preloadGameResourcesWithProgress(options = {}) {
  const {
    selectedStage = 1,
    audioPaths = [],
    onlyPaths = null,
    preloadAll,
    onProgress = null,
  } = options;

  const imageEntries = getAllImageTaskEntries({ selectedStage, preloadAll });
  const taskMap = new Map();

  imageEntries.forEach((entry) => {
    taskMap.set(entry.path, async () => {
      const img = await entry.run();
      return Boolean(img);
    });
  });

  (audioPaths || []).forEach((rawAudioPath) => {
    const audioPath = normalizeRelPath(rawAudioPath);
    if (!audioPath || taskMap.has(audioPath)) return;
    taskMap.set(audioPath, async () => {
      const res = await ensureAsset(audioPath);
      return Boolean(res && res.ok);
    });
  });

  // Ensure any remaining outdated files from version.json are also downloaded during startup update
  getOutdatedAssetPaths().forEach((rawOutdatedPath) => {
    const outdatedPath = normalizeRelPath(rawOutdatedPath);
    if (!outdatedPath || taskMap.has(outdatedPath)) return;
    taskMap.set(outdatedPath, async () => {
      const res = await ensureAsset(outdatedPath);
      return Boolean(res && res.ok);
    });
  });

  let queue = Array.from(taskMap.entries()).map(([path, run]) => ({ path, run }));
  if (Array.isArray(onlyPaths) && onlyPaths.length > 0) {
    const filterSet = new Set(onlyPaths.map(normalizeRelPath));
    queue = queue.filter((item) => filterSet.has(item.path));
  }

  const total = queue.length;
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
    while (nextIdx < queue.length) {
      const idx = nextIdx++;
      const item = queue[idx];
      let ok = false;
      try {
        ok = await item.run();
      } catch (e) {
        ok = false;
      }
      if (!ok) failed.push(item.path);
      completed += 1;
      if (onProgress) {
        onProgress({
          completed,
          total,
          failed: failed.slice(),
          currentPath: item.path,
        });
      }
    }
  };

  const workers = [];
  const workerCount = Math.min(maxConcurrency, queue.length);
  for (let i = 0; i < workerCount; i++) {
    workers.push(runWorker());
  }
  await Promise.all(workers);

  return { total, completed, failed };
}

export {
  getImage,
  getSprite,
  getFlashSprite,
  getDarkSprite,
  getHeroIcon,
  getNpcIcon,
  getNpcHeadIcon,
  getUiIcon,
  getMistItemIcon,
  getMistPotionIcon,
  getMistRoadPropIcon,
  getMistParallaxFgCutout,
  getMistRoadArchCutout,
  getMistMidTreesCutout,
  getMistCampPropCutout,
  getShopGraphic,
  getComicCtaButton,
  getHeroClassPoseImage,
  getHeroClassAvatarImage,
  getHeroClassChibiImage,
  preloadAsset,
  preloadCoreAssets,
  preloadBiomeSprites,
  preloadGameResourcesWithProgress,
  invalidateCachedAssets
};
