import {
  GAME_IMAGES,
  HEROES,
  HERO_CLASSES,
  MATERIAL_ECONOMY_MULTIPLIER,
  MATERIAL_TIERS,
  MINE_ACTIVITY_TIERS,
  MINE_MONSTERS,
  MINE_RELICS,
  createMineMonsterEncounter,
  getHeroActiveLoadout,
  getHeroCombatStats,
  getPickaxeTierConfig,
} from '../data/gameData';
import { createCanvasElement } from '../utils/adapter';
import { soundFX } from '../utils/sound';
import {
  getDarkSprite,
  getFlashSprite,
  getHeroClassAvatarImage,
  getHeroClassChibiImage,
  getHeroIcon,
  getImage,
  getSprite,
  getUiIcon,
  preloadAsset,
} from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  computeModalBox,
  draw3DButton,
  drawCoverImage,
  drawMaterialIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawVectorIcon,
  getRarityColors,
  makeLinearGradient,
  wrapLines,
} from '../utils/canvasUi';

const COLS = 6;
const ROWS = 6;
// 每挖开一格掉落 1 颗钻石的极低概率（0.3%）
const MINE_GEM_DROP_CHANCE = 0.003;

const ORE_COLOR_MAP = {
  green: '#4ade80',
  blue: '#38bdf8',
  purple: '#c084fc',
  gold: '#fbbf24',
  coin: '#facc15',
  energy: '#22d3ee',
  gem: '#a5f3fc',
};

function pickWeightedTier(tierCfg, floorNum, radarLv, pickaxeCfg) {
  const rawPool = (tierCfg && tierCfg.dropPool) || [{ tier: 'green', min: 1, max: 2, weight: 100 }];
  const caps = (pickaxeCfg && pickaxeCfg.dropCaps) || null;
  const filteredPool = caps ? rawPool.filter((e) => (caps[e.tier] || 0) > 0) : rawPool;
  const pool =
    filteredPool.length > 0 ? filteredPool : [{ tier: 'green', min: 1, max: 2, weight: 100 }];
  const depthBoost = Math.max(0, floorNum - (tierCfg.startFloor || 1));
  const radarBonus = Math.max(0, (radarLv || 1) - 1);
  const adjusted = pool.map((entry) => {
    let w = Math.max(1, entry.weight || 10);
    if (entry.tier === 'blue') w += depthBoost * 4 + radarBonus * 3;
    if (entry.tier === 'purple') w += depthBoost * 5 + radarBonus * 4;
    if (entry.tier === 'gold') w += depthBoost * 4 + radarBonus * 3;
    return { ...entry, weight: w };
  });
  const total = adjusted.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < adjusted.length; i++) {
    r -= adjusted[i].weight;
    if (r <= 0 || i === adjusted.length - 1) {
      const min = Math.max(1, adjusted[i].min || 1);
      const max = Math.max(min, adjusted[i].max || min);
      const amt = min + Math.floor(Math.random() * (max - min + 1));
      return { tier: adjusted[i].tier, amount: amt };
    }
  }
  return { tier: 'green', amount: 1 };
}

const requestedMineArtPaths = new Set();

function getMineArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img && !requestedMineArtPaths.has(path)) {
    requestedMineArtPaths.add(path);
    preloadAsset(path)
      .then((loaded) => {
        if (!loaded) requestedMineArtPaths.delete(path);
      })
      .catch(() => {
        requestedMineArtPaths.delete(path);
      });
  }
  return img;
}

class MineExpeditionScreen {
  constructor(save, options = {}, onFinish, onReplayMine, onExitToLobby) {
    this.save = save;
    this.options = options || {};
    this.onFinish = onFinish;
    this.onReplayMine = onReplayMine;
    this.onExitToLobby = onExitToLobby;

    const reqTierId = this.options.mineTierId || save.mineActivitySelectedTier || 1;
    this.tier =
      MINE_ACTIVITY_TIERS.find((t) => t.id === reqTierId) || MINE_ACTIVITY_TIERS[0];

    const tools = (save && save.mineToolLevels) || { drill: 1, lamp: 1, radar: 1 };
    this.drillLv = Math.max(1, tools.drill || 1);
    this.lampLv = Math.max(1, tools.lamp || 1);
    this.radarLv = Math.max(1, tools.radar || 1);
    this.pickaxeCfg = getPickaxeTierConfig(save && save.minePickaxeTier);

    const classId = (save && save.activeHeroClass) || 'gun';
    const heroLv = (save && save.heroCharacterLevels && save.heroCharacterLevels[classId]) || 1;
    const heroBt =
      (save && save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[classId]) || 0;
    this.activeHeroClass = classId;
    this.heroCfg = HERO_CLASSES[classId] || HERO_CLASSES.gun;
    this.activeLoadout = save ? getHeroActiveLoadout(save) : [];
    const teamStats = getHeroCombatStats(
      classId,
      heroLv,
      heroBt,
      this.activeLoadout,
      (save && save.heroLevels) || {},
      (save && save.weaponBreakthroughs) || {},
      save
    );
    this.teamPower = teamStats.combatPower;
    this.teamStats = teamStats;

    this.animTime = 0;
    this.paused = false;
    this.showRelicBeltModal = false;
    this.endResult = null;
    this.relicDraftChoices = null;
    this.encounterReveal = null;
    this.battleAnim = null;
    this.screenShake = 0;
    this.particles = [];
    this.floaters = [];
    this.beams = [];
    this.slashes = [];
    this.shockRings = [];
    this.flyLoot = [];
    this.lootPulse = { green: 0, blue: 0, purple: 0, gold: 0, coin: 0, energy: 0 };
    this.lootSlots = {};
    this._tileTexCache = new Map();
    this._bakedTileCache = new Map();
    this.floorFlash = 0;
    this.floorBannerTimer = 2.4;
    this.floorBannerText = '';

    this.motes = Array.from({ length: 18 }, () => ({
      rx: Math.random(),
      ry: Math.random(),
      r: 1.2 + Math.random() * 2.2,
      spdY: 0.015 + Math.random() * 0.028,
      drift: Math.random() * Math.PI * 2,
      hue: Math.random() < 0.55 ? '#fde68a' : '#67e8f9',
    }));

    // Kick off artwork preloads if not already cached
    [
      GAME_IMAGES.mineCavernBackdrop,
      GAME_IMAGES.mineRelicAltar,
      GAME_IMAGES.mineCrystalCluster,
      GAME_IMAGES.mineTileSoil,
      GAME_IMAGES.mineTileStone,
      GAME_IMAGES.mineTileIronstone,
      GAME_IMAGES.mineTileObsidian,
      GAME_IMAGES.mineTileBedrock,
      GAME_IMAGES.mineCrackOverlay,
      GAME_IMAGES.mineMobMole,
      GAME_IMAGES.mineMobSpore,
      GAME_IMAGES.mineMobCrystal,
      GAME_IMAGES.mineMobGolem,
    ].forEach((p) => getMineArt(p));

    this._initRun();
  }

  _getDownscaledTileTex(img) {
    if (!img) return null;
    const cached = this._tileTexCache.get(img);
    if (cached) return cached;
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (!iw || !ih) return null;
    const size = 256;
    const off = createCanvasElement();
    if (!off) return img;
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    if (!octx) return img;
    octx.drawImage(img, 0, 0, size, size);
    this._tileTexCache.set(img, off);
    return off;
  }

  _getBakedTileCanvas(img, r, c, radiusRatio = 0.14) {
    if (!img) return null;
    const baseTex = this._getDownscaledTileTex(img);
    if (!baseTex) return null;
    const varR = ((r % 3) + 3) % 3;
    const varC = ((c % 3) + 3) % 3;
    let variants = this._bakedTileCache.get(img);
    if (!variants) {
      variants = new Array(9).fill(null);
      this._bakedTileCache.set(img, variants);
    }
    const idx = varR * 3 + varC;
    if (variants[idx]) return variants[idx];

    const outSize = 96;
    const outRad = Math.max(6, Math.min(20, Math.round(outSize * radiusRatio)));
    const off = createCanvasElement();
    if (!off) return null;
    off.width = outSize;
    off.height = outSize;
    const octx = off.getContext('2d');
    if (!octx) return null;

    const tw = baseTex.width || 256;
    const th = baseTex.height || 256;
    const sliceW = Math.round(tw / 2.55);
    const sliceH = Math.round(th / 2.55);
    const sx = Math.max(0, Math.min(tw - sliceW, Math.round(((varC * 0.78) % 1) * (tw - sliceW))));
    const sy = Math.max(0, Math.min(th - sliceH, Math.round(((varR * 0.78) % 1) * (th - sliceH))));

    octx.beginPath();
    octx.roundRect(0, 0, outSize, outSize, outRad);
    octx.clip();
    octx.drawImage(baseTex, sx, sy, sliceW, sliceH, 0, 0, outSize, outSize);
    variants[idx] = off;
    return off;
  }

  _fillSeamlessTileTexture(ctx, img, tx, ty, w, h, radius = 9, r = 0, c = 0) {
    if (!img) return false;
    const baked = this._getBakedTileCanvas(img, r, c, radius / Math.max(1, w));
    if (!baked) return false;
    ctx.drawImage(baked, tx, ty, w, h);
    return true;
  }

  _initRun() {
    const tierExtraEnergy = (this.tier.id - 1) * 2;
    // 层数拉长 3 倍后，初始能量同步放大，保证前期玩家能挖到第 6 层再耗尽。
    this.maxEnergy = (24 + (this.lampLv - 1) * 3 + tierExtraEnergy) * 3;
    this.energy = this.maxEnergy;

    this.floor = this.tier.startFloor || 1;
    this.maxFloorReached = this.floor;
    this.floorsCleared = 0;
    this.tilesBroken = 0;
    this.monstersDefeated = 0;
    this.monstersLost = 0;
    this.coinsEarned = 0;
    this.gemsEarned = 0;
    this.pointsEarned = 0;
    this.materialDrops = { green: 0, blue: 0, purple: 0, gold: 0 };
    this.relics = [];

    this.combo = 0;
    this.resonanceCharge = 0; // 0..5
    this.overdriveTurns = 0;

    this.paused = false;
    this.showRelicBeltModal = false;
    this.endResult = null;
    this.relicDraftChoices = null;
    this.encounterReveal = null;
    this.battleAnim = null;
    this.particles = [];
    this.floaters = [];
    this.beams = [];
    this.slashes = [];
    this.shockRings = [];
    this.flyLoot = [];
    this.lootPulse = { green: 0, blue: 0, purple: 0, gold: 0, coin: 0, energy: 0 };
    this.floorFlash = 0;

    this._generateFloor(this.floor);
  }

  hasRelic(id) {
    return this.relics.includes(id);
  }

  _getPickPower(targetKind) {
    let base = 1 + Math.floor((this.drillLv - 1) / 2);
    if (this.overdriveTurns > 0) base *= 2;
    if (this.hasRelic('armor_breaker') && (targetKind === 'granite' || targetKind === 'chest')) {
      base *= 2;
    }
    return base;
  }

  _generateFloor(floorNum) {
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        row.push({
          r,
          c,
          kind: 'soil',
          hp: 1,
          maxHp: 1,
          dug: false,
          revealed: false,
          hitFlash: 0,
          pulse: Math.random() * 6,
          oreTier: null,
          oreAmount: 0,
          hasStairs: false,
        });
      }
      grid.push(row);
    }

    const entryR = 0;
    const entryC = 2;
    const entry = grid[entryR][entryC];
    entry.kind = 'empty';
    entry.hp = 0;
    entry.maxHp = 0;
    entry.dug = true;
    entry.revealed = true;

    const isSafeFromHazard = (r, c) =>
      Math.abs(r - entryR) <= 1 && Math.abs(c - entryC) <= 1;

    const allCoords = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (r === entryR && c === entryC) continue;
        allCoords.push([r, c]);
      }
    }
    for (let i = allCoords.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = allCoords[i];
      allCoords[i] = allCoords[j];
      allCoords[j] = tmp;
    }

    const used = new Set([`${entryR},${entryC}`]);
    const takeSlot = (predicate) => {
      for (let i = 0; i < allCoords.length; i++) {
        const [r, c] = allCoords[i];
        const key = `${r},${c}`;
        if (used.has(key)) continue;
        if (!predicate || predicate(r, c)) {
          used.add(key);
          return grid[r][c];
        }
      }
      return null;
    };

    const floorIdxInRun = floorNum - (this.tier.startFloor || 1);
    // 守门强敌间隔从每 2 层拉长到每 6 层：B2/B4 不再拦截，B6F 起才有守门，前期可挖到第 6 层。
    const hasGatekeeper = floorIdxInRun > 0 && floorIdxInRun % 6 === 5;
    const stairsCell = takeSlot((r) => r >= 4) || takeSlot();
    if (stairsCell) {
      stairsCell.hasStairs = true;
      stairsCell.hasGatekeeper = hasGatekeeper;
      stairsCell.gatekeeperDefeated = false;
      stairsCell.gatekeeperMonster = hasGatekeeper
        ? createMineMonsterEncounter(floorNum, true)
        : null;
      stairsCell.kind = Math.random() < 0.5 ? 'granite' : 'soil';
      stairsCell.hp = stairsCell.kind === 'granite' ? 2 : 1;
      stairsCell.maxHp = stairsCell.hp;
    }

    if (floorIdxInRun % 2 === 0 && this.relics.length < MINE_RELICS.length) {
      const shrineCell = takeSlot((r) => r >= 1 && r <= 4);
      if (shrineCell) {
        shrineCell.kind = 'shrine';
        shrineCell.hp = 1;
        shrineCell.maxHp = 1;
      }
    }

    const monsterCount = floorIdxInRun === 0 ? 2 : Math.min(3, 2 + Math.floor(floorIdxInRun / 3));
    for (let i = 0; i < monsterCount; i++) {
      const mCell = takeSlot((r, c) => !isSafeFromHazard(r, c));
      if (mCell) {
        mCell.kind = 'monster';
        mCell.monster = createMineMonsterEncounter(floorNum, false);
        mCell.hp = 1;
        mCell.maxHp = 1;
      }
    }

    const oreCount = 5 + (floorIdxInRun >= 2 ? 1 : 0) + (this.radarLv >= 4 ? 1 : 0);
    for (let i = 0; i < oreCount; i++) {
      const cell = takeSlot((r) => r >= 0);
      if (!cell) break;
      const drop = pickWeightedTier(this.tier, floorNum, this.radarLv, this.pickaxeCfg);
      cell.kind = 'ore';
      cell.oreTier = drop.tier;
      cell.oreAmount = drop.amount;
      cell.hp = drop.tier === 'purple' || drop.tier === 'gold' ? 2 : 1;
      cell.maxHp = cell.hp;
    }

    const crystalCell = takeSlot((r) => r >= 1 && r <= 4);
    if (crystalCell) {
      crystalCell.kind = 'crystal';
      crystalCell.hp = 1;
      crystalCell.maxHp = 1;
    }
    const batteryCell = takeSlot((r) => r >= 1);
    if (batteryCell) {
      batteryCell.kind = 'battery';
      batteryCell.hp = 1;
      batteryCell.maxHp = 1;
    }
    if (Math.random() < 0.75) {
      const chestCell = takeSlot((r) => r >= 2);
      if (chestCell) {
        chestCell.kind = 'chest';
        chestCell.hp = 2;
        chestCell.maxHp = 2;
      }
    }

    const hazardCount = Math.min(5, 2 + (this.tier.id - 1) + Math.floor(floorIdxInRun / 2));
    for (let i = 0; i < hazardCount; i++) {
      const hCell = takeSlot((r, c) => !isSafeFromHazard(r, c));
      if (hCell) {
        hCell.kind = 'hazard';
        hCell.hp = 1;
        hCell.maxHp = 1;
      }
    }

    const graniteCount = 4 + Math.min(4, floorIdxInRun);
    for (let i = 0; i < graniteCount; i++) {
      const gCell = takeSlot((r) => r >= 1);
      if (gCell) {
        gCell.kind = 'granite';
        gCell.hp = 2 + (floorIdxInRun >= 3 ? 1 : 0);
        gCell.maxHp = gCell.hp;
      }
    }
    for (let i = 0; i < 4; i++) {
      const cCell = takeSlot();
      if (cCell) {
        cCell.kind = 'cracked';
        cCell.hp = 1;
        cCell.maxHp = 1;
      }
    }

    this.grid = grid;
    this._updateVisibilityFromDug();

    const autoRevealCount = Math.min(6, this.radarLv);
    this._autoRevealValuables(autoRevealCount);

    this.floorFlash = 0.7;
    this.floorBannerText = `第 B${floorNum} 层 · 顺着矿脉谨慎掘进，留意岩壁中暗藏强敌`;
    this.floorBannerTimer = 2.6;
  }

  _updateVisibilityFromDug() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.dug) {
          cell.revealed = true;
          continue;
        }
        if (r === 0) {
          cell.revealed = true;
          continue;
        }
        const adj = [
          [r - 1, c],
          [r + 1, c],
          [r, c - 1],
          [r, c + 1],
        ];
        for (let k = 0; k < adj.length; k++) {
          const [ar, ac] = adj[k];
          if (ar >= 0 && ar < ROWS && ac >= 0 && ac < COLS && this.grid[ar][ac].dug) {
            cell.revealed = true;
            break;
          }
        }
      }
    }
  }

  _isReachable(r, c) {
    const cell = this.grid[r][c];
    if (!cell) return false;
    if (cell.dug && cell.kind === 'stairs') return true;
    if (cell.dug) return false;
    if (r === 0) return true;
    const adj = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];
    return adj.some(([ar, ac]) => ar >= 0 && ar < ROWS && ac >= 0 && ac < COLS && this.grid[ar][ac].dug);
  }

  _autoRevealValuables(count) {
    const candidates = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.grid[r][c];
        if (!cell.dug && (cell.kind === 'ore' || cell.kind === 'shrine' || cell.hasStairs)) {
          candidates.push(cell);
        }
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = t;
    }
    candidates.slice(0, count).forEach((cell) => {
      cell.revealed = true;
    });
  }

  _cellCenter(r, c) {
    if (!this._gridRect) return { x: 210, y: 360 };
    const { gx, gy, cellSize, gap } = this._gridRect;
    return {
      x: gx + c * (cellSize + gap) + cellSize / 2,
      y: gy + r * (cellSize + gap) + cellSize / 2,
    };
  }

  _addFloater(x, y, text, color = '#fde68a', scale = 1) {
    if (this.floaters.length > 26) this.floaters.shift();
    this.floaters.push({ x, y, text, color, life: 0.95, scale });
  }

  _spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 48 + Math.random() * 155;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        color,
        size: 2.8 + Math.random() * 3.4,
        life: 0.38 + Math.random() * 0.28,
        maxLife: 0.66,
      });
    }
  }

  _spawnSlash(x, y, color = '#fde68a') {
    this.slashes.push({
      x,
      y,
      ang: (Math.random() - 0.5) * 0.6 - 0.5,
      color,
      life: 0.18,
      dur: 0.18,
    });
  }

  _spawnShockRing(x, y, color = '#22d3ee', maxR = 44) {
    this.shockRings.push({ x, y, color, maxR, life: 0.45, dur: 0.45 });
  }

  _spawnFlyLoot(fromX, fromY, tier) {
    const dst = this.lootSlots[tier];
    if (!dst) return;
    this.flyLoot.push({
      sx: fromX,
      sy: fromY,
      tx: dst.x,
      ty: dst.y,
      cx: (fromX + dst.x) / 2 + (Math.random() - 0.5) * 60,
      cy: Math.min(fromY, dst.y) - 42,
      t: 0,
      dur: 0.42,
      tier,
      color: ORE_COLOR_MAP[tier] || '#fbbf24',
    });
  }

  _bumpCombo(pt) {
    this.combo += 1;
    if (this.combo >= 3) {
      const bonusPts = Math.min(4, Math.floor(this.combo / 2));
      this.pointsEarned += bonusPts;
      if (this.combo % 3 === 0) {
        this._addFloater(pt.x, pt.y - 22, `连挖 ×${this.combo} · +${bonusPts}点`, '#fde047', 1.05);
      }
    }
  }

  _grantCappedMaterial(rawTier, rawAmt) {
    const caps = (this.pickaxeCfg && this.pickaxeCfg.dropCaps) || {
      green: 6 * MATERIAL_ECONOMY_MULTIPLIER,
      blue: 4 * MATERIAL_ECONOMY_MULTIPLIER,
      purple: 2 * MATERIAL_ECONOMY_MULTIPLIER,
      gold: MATERIAL_ECONOMY_MULTIPLIER,
    };
    let tier = rawTier || 'green';
    if ((caps[tier] || 0) <= 0) {
      tier = (caps.blue || 0) > 0 ? 'blue' : 'green';
    }
    const cap = caps[tier] || 0;
    const cur = this.materialDrops[tier] || 0;
    let added = Math.max(0, Math.min(rawAmt, cap - cur));
    if (added <= 0 && tier !== 'green') {
      const greenCap = caps.green || 0;
      const greenCur = this.materialDrops.green || 0;
      if (greenCur < greenCap) {
        tier = 'green';
        added = Math.min(1, greenCap - greenCur);
      }
    }
    if (added > 0) {
      this.materialDrops[tier] = (this.materialDrops[tier] || 0) + added;
    }
    return { tier, amount: added };
  }

  _awardOre(cell) {
    const reqTier = cell.oreTier || 'green';
    let reqAmt = Math.max(1, cell.oreAmount || 1);
    if (this.overdriveTurns > 0) reqAmt *= 2;
    if (this.hasRelic('greed_pick')) reqAmt += 1;
    const granted = this._grantCappedMaterial(reqTier, reqAmt);
    const tier = granted.tier;
    const amt = granted.amount;
    this.pointsEarned += tier === 'gold' ? 12 : tier === 'purple' ? 8 : tier === 'blue' ? 5 : 3;
    this.coinsEarned += tier === 'gold' ? 28 : tier === 'purple' ? 18 : 10;

    const pt = this._cellCenter(cell.r, cell.c);
    this._bumpCombo(pt);
    const matCfg = MATERIAL_TIERS[tier];
    this._addFloater(
      pt.x,
      pt.y - 8,
      amt > 0
        ? `${(matCfg && matCfg.shortName) || tier} +${amt}`
        : `${this.pickaxeCfg.name}承载上限 · 勘探点+3`,
      ORE_COLOR_MAP[tier] || '#fde68a',
      amt > 0 ? 1.15 : 0.96
    );
    this._spawnParticles(pt.x, pt.y, ORE_COLOR_MAP[tier] || '#fde68a', 15);
    if (amt > 0) this._spawnFlyLoot(pt.x, pt.y, tier);
    this._spawnFlyLoot(pt.x + 6, pt.y - 4, 'coin');
    this._gainResonance(1);
  }

  _gainResonance(steps = 1) {
    if (this.overdriveTurns > 0) return;
    this.resonanceCharge += steps;
    if (this.resonanceCharge >= 5) {
      this.resonanceCharge = 0;
      this.overdriveTurns = 3;
      soundFX.playGateBuff();
      this.screenShake = Math.max(this.screenShake, 5);
      this._addFloater(210, 220, '黄金共振狂热！3次0耗能双倍掘进', '#fde047', 1.25);
    }
  }

  _calcWinRate(monsterPower) {
    const ratio = this.teamPower / Math.max(1, monsterPower || 100);
    return Math.round(Math.max(12, Math.min(96, 50 + (ratio - 1) * 65)));
  }

  _startMonsterBattle(monster, opts = {}) {
    if (!monster || this.encounterReveal || this.battleAnim || this.endResult) return;
    const { source = 'tile', cell = null } = opts;
    const winRate = this._calcWinRate(monster.power);
    const pt = cell ? this._cellCenter(cell.r, cell.c) : { x: 210, y: 360 };

    soundFX.playCrateBreak();
    this.screenShake = Math.max(this.screenShake, 7);
    this._spawnParticles(pt.x, pt.y, '#0f172a', 14);
    this._spawnParticles(pt.x, pt.y, monster.accentColor || '#fb7185', 8);

    this.encounterReveal = {
      monster,
      source,
      cell,
      winRate,
      originX: pt.x,
      originY: pt.y,
      t: 0,
      spotlightDur: 0.62,
      unveilAt: 1.24,
      totalDur: 2.75,
      triggeredSpotlight: false,
      triggeredUnveil: false,
      motes: Array.from({ length: 14 }, () => ({
        rx: 0.1 + Math.random() * 0.8,
        ry: 0.15 + Math.random() * 0.72,
        r: 1.2 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      })),
    };
  }

  _beginBattleFromReveal() {
    const r = this.encounterReveal;
    if (!r) return;
    this.encounterReveal = null;
    this._launchBattleAnim(r.monster, {
      source: r.source,
      cell: r.cell,
      winRate: r.winRate,
    });
  }

  _launchBattleAnim(monster, opts = {}) {
    if (!monster || this.battleAnim || this.endResult) return;
    const { source = 'tile', cell = null, winRate: presetWinRate } = opts;
    const winRate =
      typeof presetWinRate === 'number' ? presetWinRate : this._calcWinRate(monster.power);
    const victory = Math.random() * 100 < winRate;

    const heroEndHp = victory ? Math.max(0.24, Math.min(0.82, winRate / 115)) : 0;
    const mobEndHp = victory ? 0 : Math.max(0.16, Math.min(0.58, (100 - winRate) / 110));

    const dmgScale = Math.max(40, Math.round(this.teamPower * 0.42));
    const mobDmgScale = Math.max(30, Math.round(monster.power * 0.36));

    const beats = [
      {
        t: 0.42,
        attacker: 'hero',
        crit: false,
        dmg: Math.round(dmgScale * (0.9 + Math.random() * 0.25)),
        heroHp: 1,
        mobHp: 1 - (1 - mobEndHp) * 0.32,
        fired: false,
      },
      {
        t: 0.90,
        attacker: 'mob',
        crit: false,
        dmg: Math.round(mobDmgScale * (0.85 + Math.random() * 0.25)),
        heroHp: 1 - (1 - heroEndHp) * 0.42,
        mobHp: 1 - (1 - mobEndHp) * 0.32,
        fired: false,
      },
      {
        t: 1.40,
        attacker: 'hero',
        crit: victory,
        dmg: Math.round(dmgScale * (victory ? 1.55 : 0.95)),
        heroHp: 1 - (1 - heroEndHp) * 0.42,
        mobHp: 1 - (1 - mobEndHp) * 0.72,
        fired: false,
      },
      {
        t: 1.92,
        attacker: victory ? 'hero' : 'mob',
        crit: true,
        dmg: victory ? Math.round(dmgScale * 1.95) : Math.round(mobDmgScale * 1.85),
        heroHp: heroEndHp,
        mobHp: mobEndHp,
        fired: false,
      },
    ];

    if (monster.rarity === 'boss' || monster.isGatekeeper) {
      soundFX.playBossWarning();
    } else {
      soundFX.playPop();
    }

    this.battleAnim = {
      monster,
      source,
      cell,
      winRate,
      victory,
      t: 0,
      battleDur: 2.25,
      totalDur: 3.45,
      heroHp: 1,
      mobHp: 1,
      heroFlash: 0,
      mobFlash: 0,
      heroLunge: 0,
      mobLunge: 0,
      beats,
      bolts: [],
      sparks: [],
      floaters: [],
      resolved: false,
      lootAmt: 0,
      energyLost: 0,
    };
  }

  _resolveMonsterBattle(b) {
    if (!b || b.resolved) return;
    b.resolved = true;
    const m = b.monster;
    if (b.victory) {
      this.monstersDefeated += 1;
      const granted = this._grantCappedMaterial('green', Math.max(1, m.dropAmount || 1));
      b.lootAmt = granted.amount;
      b.lootTier = granted.tier;
      this.coinsEarned += m.rewardCoins || 14;
      this.pointsEarned += m.rewardPoints || 3;
      this._gainResonance(1);
      if (b.source === 'stairs' && b.cell) {
        b.cell.gatekeeperDefeated = true;
      }
      soundFX.playChestUnlock();
    } else {
      this.monstersLost += 1;
      const loss = Math.max(1, m.energyPenalty || 6);
      b.energyLost = loss;
      this.energy = Math.max(0, this.energy - loss);
      this.combo = 0;
      this.screenShake = Math.max(this.screenShake, 10);
      if (b.source === 'stairs' && b.cell && b.cell.gatekeeperMonster) {
        b.cell.gatekeeperMonster.power = Math.max(
          90,
          Math.round(b.cell.gatekeeperMonster.power * 0.85)
        );
        b.cell.gatekeeperMonster.weakened = true;
      }
      soundFX.playDefeat();
    }
  }

  _finishBattleOverlay() {
    const b = this.battleAnim;
    if (!b) return;
    if (!b.resolved) this._resolveMonsterBattle(b);
    this.battleAnim = null;

    const m = b.monster;
    if (b.victory) {
      const lootTier = b.lootTier || 'green';
      if (b.lootAmt > 0) this._spawnFlyLoot(210, 340, lootTier);
      this._spawnFlyLoot(220, 330, 'coin');
      const matCfg = MATERIAL_TIERS[lootTier];
      this._addFloater(
        210,
        280,
        b.lootAmt > 0
          ? `击败${m.name}！${(matCfg && matCfg.shortName) || ''}+${b.lootAmt}`
          : `击败${m.name}！金币 +${m.rewardCoins || 14}`,
        '#4ade80',
        1.12
      );
      if (b.source === 'stairs') {
        this._descendNextFloor();
      }
    } else {
      this._addFloater(210, 280, `不敌${m.name} · 能量 -${b.energyLost}`, '#fda4af', 1.15);
      if (this.energy <= 0 && !this.endResult) {
        this._finishRun(false);
      }
    }
  }

  _breakCell(cell, opts = {}) {
    if (!cell || cell.dug) return;
    const { fromExplosion = false, visited = new Set() } = opts;
    const key = `${cell.r},${cell.c}`;
    if (visited.has(key)) return;
    visited.add(key);

    const pt = this._cellCenter(cell.r, cell.c);
    const origKind = cell.kind;
    const hadStairs = cell.hasStairs;

    if (origKind === 'monster' && cell.monster && fromExplosion) {
      return;
    }

    cell.hp = 0;
    cell.dug = true;
    cell.revealed = true;
    cell.kind = hadStairs ? 'stairs' : 'empty';
    this.tilesBroken += 1;

    // 极低概率挖出钻石：每挖开一格独立判定 0.3%，命中得 1 颗
    if (Math.random() < MINE_GEM_DROP_CHANCE) {
      this.gemsEarned += 1;
      this._spawnParticles(pt.x, pt.y, '#a5f3fc', 24);
      this._addFloater(pt.x, pt.y - 26, '稀有发现！钻石 +1', '#a5f3fc', 1.35);
      soundFX.playChestUnlock();
    }

    if (hadStairs) {
      soundFX.playChestUnlock();
      this._spawnParticles(pt.x, pt.y, '#4ade80', 20);
      this._addFloater(pt.x, pt.y - 10, '发现下潜矿梯！点击深入下一层', '#6ee7b7', 1.18);
    }

    if (origKind === 'ore') {
      soundFX.playChestUnlock();
      this._awardOre(cell);
      if (this.hasRelic('crystal_magnet') && !fromExplosion) {
        const adj = [
          [cell.r - 1, cell.c],
          [cell.r + 1, cell.c],
          [cell.r, cell.c - 1],
          [cell.r, cell.c + 1],
        ];
        adj.forEach(([ar, ac]) => {
          if (ar >= 0 && ar < ROWS && ac >= 0 && ac < COLS) {
            const nc = this.grid[ar][ac];
            if (!nc.dug && (nc.kind === 'soil' || nc.kind === 'cracked')) {
              this._breakCell(nc, { fromExplosion: true, visited });
            }
          }
        });
      }
    } else if (origKind === 'soil') {
      soundFX.playCrateBreak();
      this._spawnParticles(pt.x, pt.y, '#b45309', 9);
      if (Math.random() < 0.25) {
        const cGain = 6 + this.tier.id * 3;
        this.coinsEarned += cGain;
        this._addFloater(pt.x, pt.y, `+${cGain} 金币`, '#fcd34d', 0.95);
        this._spawnFlyLoot(pt.x, pt.y, 'coin');
      }
      this.pointsEarned += 1;
    } else if (origKind === 'granite') {
      soundFX.playCrateBreak();
      this._spawnParticles(pt.x, pt.y, '#94a3b8', 15);
      this.pointsEarned += 2;
      this.coinsEarned += 8;
      this._spawnFlyLoot(pt.x, pt.y, 'coin');
    } else if (origKind === 'cracked') {
      soundFX.playCrateBreak();
      this._spawnParticles(pt.x, pt.y, '#f59e0b', 14);
      this.pointsEarned += 2;
      this._bumpCombo(pt);
      const adj = [
        [cell.r - 1, cell.c],
        [cell.r + 1, cell.c],
        [cell.r, cell.c - 1],
        [cell.r, cell.c + 1],
      ];
      adj.forEach(([ar, ac]) => {
        if (ar >= 0 && ar < ROWS && ac >= 0 && ac < COLS) {
          const nc = this.grid[ar][ac];
          if (!nc.dug && (nc.kind === 'soil' || nc.kind === 'cracked')) {
            this._breakCell(nc, { fromExplosion: true, visited });
          }
        }
      });
    } else if (origKind === 'battery') {
      soundFX.playGateBuff();
      const gain = 4;
      this.energy = Math.min(this.maxEnergy + 6, this.energy + gain);
      this._bumpCombo(pt);
      this._spawnShockRing(pt.x, pt.y, '#22d3ee', 46);
      this._spawnParticles(pt.x, pt.y, '#22d3ee', 18);
      this._spawnParticles(pt.x, pt.y, '#4ade80', 8);
      this._addFloater(pt.x, pt.y - 6, `钻探能量 +${gain}!`, '#67e8f9', 1.2);
      this._spawnFlyLoot(pt.x - 5, pt.y, 'energy');
      this._spawnFlyLoot(pt.x + 5, pt.y - 4, 'energy');
    } else if (origKind === 'chest') {
      soundFX.playChestUnlock();
      const coinGain = 35 + this.tier.id * 18;
      this.coinsEarned += coinGain;
      const drop = pickWeightedTier(this.tier, this.floor + 1, this.radarLv, this.pickaxeCfg);
      const granted = this._grantCappedMaterial(drop.tier, drop.amount);
      this.pointsEarned += 10;
      this._bumpCombo(pt);
      const matCfg = MATERIAL_TIERS[granted.tier];
      this._spawnParticles(pt.x, pt.y, '#fde047', 20);
      if (granted.amount > 0) this._spawnFlyLoot(pt.x, pt.y, granted.tier);
      this._spawnFlyLoot(pt.x, pt.y, 'coin');
      this._addFloater(
        pt.x,
        pt.y - 10,
        granted.amount > 0
          ? `宝箱: ${(matCfg && matCfg.shortName) || ''}+${granted.amount} · +${coinGain}金`
          : `宝箱: +${coinGain}金 · 勘探点+10`,
        '#fde047',
        1.1
      );
    } else if (origKind === 'crystal') {
      soundFX.playExplosion(false);
      this.screenShake = Math.max(this.screenShake, 7);
      this._bumpCombo(pt);
      this._gainResonance(2);
      this._addFloater(pt.x, pt.y - 10, '共鸣晶簇十字震爆！', '#e879f9', 1.2);
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      dirs.forEach(([dr, dc]) => {
        for (let step = 1; step <= 2; step++) {
          const nr = cell.r + dr * step;
          const nc = cell.c + dc * step;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            const p2 = this._cellCenter(nr, nc);
            this.beams.push({ x1: pt.x, y1: pt.y, x2: p2.x, y2: p2.y, color: '#e879f9', life: 0.34 });
            this._breakCell(this.grid[nr][nc], { fromExplosion: true, visited });
          }
        }
      });
    } else if (origKind === 'hazard') {
      if (fromExplosion) {
        soundFX.playPop();
        this.pointsEarned += 5;
        this._spawnParticles(pt.x, pt.y, '#38bdf8', 14);
        this._addFloater(pt.x, pt.y, '安全排雷 +5勘探点', '#67e8f9', 1.0);
      } else {
        soundFX.playExplosion(true);
        this.screenShake = Math.max(this.screenShake, 11);
        this.energy = Math.max(0, this.energy - 3);
        this.combo = 0;
        this._spawnParticles(pt.x, pt.y, '#ef4444', 22);
        this._addFloater(pt.x, pt.y - 8, '触发地下暗雷！能量 -3', '#fda4af', 1.18);
      }
    } else if (origKind === 'shrine') {
      soundFX.playChestUnlock();
      this._bumpCombo(pt);
      this._spawnParticles(pt.x, pt.y, '#c084fc', 20);
      this._openRelicDraft();
    } else if (origKind === 'monster' && cell.monster) {
      this._spawnParticles(pt.x, pt.y, cell.monster.accentColor || '#fde047', 16);
      this._startMonsterBattle(cell.monster, { source: 'tile', cell });
    }

    this._updateVisibilityFromDug();
  }

  _openRelicDraft() {
    const remaining = MINE_RELICS.filter((r) => !this.relics.includes(r.id));
    if (remaining.length === 0) {
      this.energy = Math.min(this.maxEnergy + 6, this.energy + 4);
      this._spawnShockRing(210, 260, '#22d3ee', 48);
      this._spawnFlyLoot(210, 260, 'energy');
      this._addFloater(210, 260, '圣物已集齐 · 转化能量 +4', '#fde68a', 1.1);
      return;
    }
    const pool = [...remaining];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = pool[i];
      pool[i] = pool[j];
      pool[j] = t;
    }
    this.relicDraftChoices = pool.slice(0, 3);
  }

  _pickRelic(relic) {
    if (!relic) return;
    soundFX.playChestUnlock();
    if (!this.relics.includes(relic.id)) {
      this.relics.push(relic.id);
    }
    this.relicDraftChoices = null;
    this.pointsEarned += 8;
    this._addFloater(210, 260, `获得圣物：${relic.name}`, relic.accentColor || '#fde047', 1.15);
  }

  _descendNextFloor() {
    soundFX.playChestUnlock();
    this.floorsCleared += 1;
    this.floor += 1;
    this.maxFloorReached = Math.max(this.maxFloorReached, this.floor);
    const energyRecover = 3;
    this.energy = Math.min(this.maxEnergy + 6, this.energy + energyRecover);
    this.pointsEarned += 15 + this.tier.id * 5;
    this.coinsEarned += 24 + this.tier.id * 10;
    this._gainResonance(1);
    this._generateFloor(this.floor);
    this._spawnFlyLoot(210, 210, 'energy');
    this._addFloater(210, 210, `下潜 B${this.floor}F · 能量 +${energyRecover}`, '#4ade80', 1.15);
  }

  _handleTapCell(r, c) {
    if (
      this.paused ||
      this.showRelicBeltModal ||
      this.endResult ||
      this.relicDraftChoices ||
      this.encounterReveal ||
      this.battleAnim
    ) {
      return;
    }
    const cell = this.grid[r] && this.grid[r][c];
    if (!cell) return;

    if (cell.dug && cell.kind === 'stairs') {
      if (cell.hasGatekeeper && !cell.gatekeeperDefeated && cell.gatekeeperMonster) {
        this._startMonsterBattle(cell.gatekeeperMonster, { source: 'stairs', cell });
        return;
      }
      this._descendNextFloor();
      return;
    }

    if (cell.dug) return;
    if (!this._isReachable(r, c)) {
      soundFX.playClick();
      const pt = this._cellCenter(r, c);
      this._addFloater(pt.x, pt.y, '请先挖开相邻通道', '#cbd5e1', 0.95);
      return;
    }

    if (this.energy <= 0 && this.overdriveTurns <= 0) {
      this._finishRun(false);
      return;
    }

    if (this.overdriveTurns > 0) {
      this.overdriveTurns -= 1;
    } else if (this.hasRelic('free_swing') && Math.random() < 0.3) {
      const pt = this._cellCenter(r, c);
      this._addFloater(pt.x, pt.y - 16, '节能钻头：0耗能!', '#38bdf8', 0.92);
    } else {
      this.energy = Math.max(0, this.energy - 1);
    }

    const pt = this._cellCenter(r, c);
    this._spawnSlash(pt.x, pt.y, this.overdriveTurns > 0 ? '#fde047' : '#f8fafc');

    const dmg = this._getPickPower(cell.kind);
    cell.hp -= dmg;
    cell.hitFlash = 1;
    if (cell.hp <= 0) {
      this._breakCell(cell);
    } else {
      soundFX.playHit();
      this._spawnParticles(pt.x, pt.y, '#94a3b8', 7);
    }

    if (
      this.energy <= 0 &&
      this.overdriveTurns <= 0 &&
      !this.relicDraftChoices &&
      !this.endResult &&
      !this.encounterReveal &&
      !this.battleAnim
    ) {
      this._finishRun(false);
    }
  }

  _finishRun(safeExtract) {
    if (this.endResult) return;
    const victory = Boolean(safeExtract || this.floorsCleared >= 1);

    const finalDrops = {
      green: this.materialDrops.green || 0,
      blue: this.materialDrops.blue || 0,
      purple: this.materialDrops.purple || 0,
      gold: this.materialDrops.gold || 0,
    };

    const coinBonusBase = Math.round(
      ((this.tier.rewardCoins || 160) + (this.pickaxeCfg.rewardCoins || 160)) * 0.5
    );
    if (safeExtract) {
      const guaranteed = this.pickaxeCfg.guaranteedExtract || {};
      if (this.floorsCleared >= 1) {
        Object.entries(guaranteed).forEach(([t, amt]) => {
          if (amt > 0) finalDrops[t] = (finalDrops[t] || 0) + amt;
        });
      } else {
        finalDrops.green = (finalDrops.green || 0) + MATERIAL_ECONOMY_MULTIPLIER;
      }
      this.coinsEarned +=
        this.floorsCleared >= 1 ? coinBonusBase : Math.round(coinBonusBase * 0.45);
    } else {
      Object.keys(finalDrops).forEach((t) => {
        if (finalDrops[t] > 0) finalDrops[t] = Math.max(1, Math.ceil(finalDrops[t] * 0.75));
      });
      const total = Object.values(finalDrops).reduce((a, b) => a + b, 0);
      if (total === 0) finalDrops.green = MATERIAL_ECONOMY_MULTIPLIER;
      this.coinsEarned += Math.round(coinBonusBase * 0.45);
    }

    const prevDeepest = (this.save && this.save.mineDeepestFloor) || 0;
    const isNewRecord = this.maxFloorReached > prevDeepest;
    const pointsGained = Math.max(12, this.pointsEarned + (safeExtract ? 10 : 4));

    soundFX.setBgmDucked(true);
    if (victory) soundFX.playVictory();
    else soundFX.playDefeat();

    this.endResult = {
      victory,
      safeExtract: Boolean(safeExtract),
      mineTierId: this.tier.id,
      mineTierName: this.tier.name,
      maxFloorReached: this.maxFloorReached,
      floorsCleared: this.floorsCleared,
      isNewRecord,
      coinsEarned: this.coinsEarned,
      gemsEarned: this.gemsEarned,
      kills: this.tilesBroken,
      pointsEarned: pointsGained,
      materialDrops: finalDrops,
      relicsCollected: [...this.relics],
    };
    this.onFinish(this.endResult);
  }

  update(dt) {
    this.animTime += dt;
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 26);
    if (this.floorBannerTimer > 0) this.floorBannerTimer = Math.max(0, this.floorBannerTimer - dt);
    if (this.floorFlash > 0) this.floorFlash = Math.max(0, this.floorFlash - dt * 1.4);

    Object.keys(this.lootPulse).forEach((k) => {
      if (this.lootPulse[k] > 0) this.lootPulse[k] = Math.max(0, this.lootPulse[k] - dt * 4);
    });

    this.motes.forEach((m) => {
      m.ry -= m.spdY * dt;
      m.rx += Math.sin(this.animTime * 1.2 + m.drift) * 0.008 * dt;
      if (m.ry < -0.02) {
        m.ry = 1.02;
        m.rx = Math.random();
      }
    });

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.hitFlash > 0) cell.hitFlash = Math.max(0, cell.hitFlash - dt * 5);
      }
    }

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }

    for (let i = this.flyLoot.length - 1; i >= 0; i--) {
      const fl = this.flyLoot[i];
      fl.t += dt;
      if (fl.t >= fl.dur) {
        this.lootPulse[fl.tier] = 1;
        this.flyLoot.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.floaters.splice(i, 1);
        continue;
      }
      f.y -= dt * 36;
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
    for (let i = this.shockRings.length - 1; i >= 0; i--) {
      this.shockRings[i].life -= dt;
      if (this.shockRings[i].life <= 0) this.shockRings.splice(i, 1);
    }

    if (this.encounterReveal && !this.paused && !this.endResult) {
      this._updateEncounterReveal(dt);
    }

    if (this.battleAnim && !this.paused && !this.endResult) {
      this._updateBattleAnim(dt);
    }
  }

  _updateEncounterReveal(dt) {
    const r = this.encounterReveal;
    if (!r) return;
    r.t += dt;

    if (!r.triggeredSpotlight && r.t >= r.spotlightDur) {
      r.triggeredSpotlight = true;
      soundFX.playBossWarning();
      this.screenShake = Math.max(this.screenShake, 5);
    }
    if (!r.triggeredUnveil && r.t >= r.unveilAt) {
      r.triggeredUnveil = true;
      soundFX.playPop();
      this.screenShake = Math.max(this.screenShake, 6);
    }
    if (r.t >= r.totalDur) {
      this._beginBattleFromReveal();
    }
  }

  _updateBattleAnim(dt) {
    const b = this.battleAnim;
    if (!b) return;
    b.t += dt;
    if (b.heroFlash > 0) b.heroFlash = Math.max(0, b.heroFlash - dt * 5.2);
    if (b.mobFlash > 0) b.mobFlash = Math.max(0, b.mobFlash - dt * 5.2);
    if (b.heroLunge > 0) b.heroLunge = Math.max(0, b.heroLunge - dt * 4.5);
    if (b.mobLunge > 0) b.mobLunge = Math.max(0, b.mobLunge - dt * 4.5);

    b.beats.forEach((beat) => {
      if (!beat.fired && b.t >= beat.t) {
        beat.fired = true;
        if (beat.attacker === 'hero') {
          b.heroLunge = 1;
          b.mobFlash = 1;
          soundFX.playShoot();
          if (beat.crit) soundFX.playExplosion(false);
          else soundFX.playHit();
          b.bolts.push({ t: 0, dur: 0.16, dir: 1, col: beat.crit ? '#fde047' : '#38bdf8' });
          for (let i = 0; i < (beat.crit ? 14 : 8); i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 45 + Math.random() * 115;
            b.sparks.push({
              x: 0.72,
              y: 0.48,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              col: beat.crit ? '#fde047' : '#f8fafc',
              life: 0.35,
              maxLife: 0.35,
              size: 2.5 + Math.random() * 2.5,
            });
          }
          b.floaters.push({
            side: 'mob',
            text: beat.crit ? `暴击 -${beat.dmg}!` : `-${beat.dmg}`,
            col: beat.crit ? '#fde047' : '#ffffff',
            life: 0.75,
            scale: beat.crit ? 1.25 : 1.0,
            dy: 0,
          });
        } else {
          b.mobLunge = 1;
          b.heroFlash = 1;
          soundFX.playDamage();
          if (beat.crit) this.screenShake = Math.max(this.screenShake, 7);
          b.bolts.push({ t: 0, dur: 0.16, dir: -1, col: b.monster.accentColor || '#fb7185' });
          for (let i = 0; i < (beat.crit ? 14 : 8); i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 45 + Math.random() * 115;
            b.sparks.push({
              x: 0.28,
              y: 0.48,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              col: '#fb7185',
              life: 0.35,
              maxLife: 0.35,
              size: 2.5 + Math.random() * 2.5,
            });
          }
          b.floaters.push({
            side: 'hero',
            text: beat.crit ? `重击 -${beat.dmg}!` : `-${beat.dmg}`,
            col: '#fda4af',
            life: 0.75,
            scale: beat.crit ? 1.2 : 1.0,
            dy: 0,
          });
        }
        b.heroHp = beat.heroHp;
        b.mobHp = beat.mobHp;
      }
    });

    for (let i = b.bolts.length - 1; i >= 0; i--) {
      b.bolts[i].t += dt;
      if (b.bolts[i].t >= b.bolts[i].dur) b.bolts.splice(i, 1);
    }
    for (let i = b.sparks.length - 1; i >= 0; i--) {
      const s = b.sparks[i];
      s.life -= dt;
      s.x += (s.vx * dt) / 310;
      s.y += (s.vy * dt) / 170;
      if (s.life <= 0) b.sparks.splice(i, 1);
    }
    for (let i = b.floaters.length - 1; i >= 0; i--) {
      const f = b.floaters[i];
      f.life -= dt;
      f.dy -= dt * 32;
      if (f.life <= 0) b.floaters.splice(i, 1);
    }

    if (!b.resolved && b.t >= b.battleDur) {
      this._resolveMonsterBattle(b);
    }
    if (b.t >= b.totalDur) {
      this._finishBattleOverlay();
    }
  }

  _renderCavernBackdrop(ctx, W, H) {
    const bgImg = getMineArt(GAME_IMAGES.mineCavernBackdrop);
    if (bgImg) {
      drawCoverImage(ctx, bgImg, 0, 0, W, H, 1.02);
      // Depth-based atmospheric scrim (subtle amber -> sapphire -> amethyst by depth)
      const tint =
        this.floor >= 10
          ? 'rgba(38, 12, 64, 0.54)'
          : this.floor >= 5
            ? 'rgba(10, 28, 56, 0.56)'
            : 'rgba(12, 16, 26, 0.56)';
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, H, [
        [0, '#1c120d'],
        [0.4, '#111827'],
        [1, '#090d16'],
      ]);
      ctx.fillRect(0, 0, W, H);
    }

    // Center focus darkening so the 6x6 board and HUD stay ultra-legible
    const vg = ctx.createRadialGradient(W / 2, H * 0.52, W * 0.16, W / 2, H * 0.52, H * 0.65);
    vg.addColorStop(0, 'rgba(9, 13, 22, 0.35)');
    vg.addColorStop(1, 'rgba(4, 7, 15, 0.78)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // Subtle warm lantern shimmer in top corners
    const flick = 0.7 + 0.3 * Math.sin(this.animTime * 4.5);
    const lGlow = ctx.createRadialGradient(26, 48, 2, 26, 48, 135);
    lGlow.addColorStop(0, `rgba(251, 191, 36, ${0.18 * flick})`);
    lGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = lGlow;
    ctx.fillRect(0, 0, 170, 190);

    // Drifting cave dust motes
    this.motes.forEach((m) => {
      const mx = m.rx * W;
      const my = m.ry * H;
      const a = 0.25 + 0.22 * Math.sin(this.animTime * 2.4 + m.drift);
      ctx.fillStyle = m.hue;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  _renderCell(ctx, cell, x, y, cellSize, reachable, pulse) {
    const cx = x + cellSize / 2;
    const cy = y + cellSize / 2;

    if (cell.dug) {
      // Recessed excavated tunnel tile
      ctx.fillStyle = makeLinearGradient(ctx, x, y, x, y + cellSize, [
        [0, '#0a0f1d'],
        [1, '#12192b'],
      ]);
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, cellSize, cellSize, 9);
      ctx.fill();
      ctx.stroke();

      // Subtle inner floor shadow
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.65)';
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 2);
      ctx.lineTo(x + cellSize - 6, y + 2);
      ctx.stroke();

      if (cell.kind === 'stairs') {
        const ringPulse = 0.6 + 0.4 * Math.sin(this.animTime * 5);
        ctx.fillStyle = `rgba(16, 185, 129, ${0.18 + ringPulse * 0.14})`;
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(x + 2.5, y + 2.5, cellSize - 5, cellSize - 5, 8);
        ctx.fill();
        ctx.stroke();

        // Concentric steps illusion
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(x + 7, y + 7, cellSize - 14, cellSize - 14, 5);
        ctx.stroke();

        drawVectorIcon(ctx, 'arrowDown', cx, cy - 6, 18, '#6ee7b7', 2.8);
        drawOutlinedText(ctx, `B${this.floor + 1}F`, cx, cy + 13, {
          font: `900 9.5px ${FONT_NUM}`,
          fill: '#ecfdf5',
          stroke: '#064e3b',
          lineWidth: 2.5,
        });
      } else if (cell.r === 0 && cell.c === 2) {
        drawVectorIcon(ctx, 'compass', cx, cy - 5, 13, 'rgba(148, 163, 184, 0.65)', 1.8);
        ctx.font = `800 8.5px ${FONT_STACK}`;
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('入口', cx, cy + 11);
      }
      return;
    }

    // Sealed underground block with 3D stone bevel lip
    let topCol = '#3b4358';
    let botCol = '#1e2436';
    let lipCol = '#0f1320';
    let borderCol = '#111827';

    if (cell.revealed) {
      if (cell.kind === 'soil' || cell.kind === 'hazard' || cell.kind === 'monster') {
        topCol = '#855029';
        botCol = '#543016';
        lipCol = '#2d180a';
        borderCol = '#6b3e1d';
      } else if (cell.kind === 'granite') {
        topCol = '#64748b';
        botCol = '#334155';
        lipCol = '#1e293b';
        borderCol = '#94a3b8';
      } else if (cell.kind === 'cracked') {
        topCol = '#a16207';
        botCol = '#5c3409';
        lipCol = '#361e04';
        borderCol = '#f59e0b';
      } else if (cell.kind === 'ore') {
        topCol = '#332b38';
        botCol = '#1b1624';
        lipCol = '#0f0c16';
        borderCol = ORE_COLOR_MAP[cell.oreTier] || '#fbbf24';
      } else if (cell.kind === 'crystal') {
        topCol = '#581c87';
        botCol = '#2e1065';
        lipCol = '#19063a';
        borderCol = '#e879f9';
      } else if (cell.kind === 'battery') {
        topCol = '#0e7490';
        botCol = '#155e75';
        lipCol = '#083344';
        borderCol = '#22d3ee';
      } else if (cell.kind === 'chest') {
        topCol = '#854d0e';
        botCol = '#422006';
        lipCol = '#271203';
        borderCol = '#fde047';
      } else if (cell.kind === 'shrine') {
        topCol = '#4c1d95';
        botCol = '#271052';
        lipCol = '#14062e';
        borderCol = '#d8b4fe';
      }
    } else {
      topCol = '#283044';
      botCol = '#171c2b';
      lipCol = '#0c101b';
      borderCol = '#1e293b';
    }

    const lipH = 3.5;
    const faceH = cellSize - lipH;

    // Bottom shadow lip
    ctx.fillStyle = lipCol;
    ctx.beginPath();
    ctx.roundRect(x, y + 2, cellSize, cellSize - 2, 9);
    ctx.fill();

    // Main block face with seamless geological texture
    const texSoil = getMineArt(GAME_IMAGES.mineTileSoil);
    const texStone = getMineArt(GAME_IMAGES.mineTileStone);
    const texIronstone = getMineArt(GAME_IMAGES.mineTileIronstone);
    const texObsidian = getMineArt(GAME_IMAGES.mineTileObsidian);
    const texBedrock = getMineArt(GAME_IMAGES.mineTileBedrock);
    const effHp = Math.max(1, cell.maxHp || 1);
    let texImg = texSoil;
    if (effHp >= 4) {
      texImg = texObsidian || texIronstone || texStone || texBedrock || texSoil;
    } else if (effHp === 3) {
      texImg = texIronstone || texStone || texBedrock || texSoil;
    } else if (effHp === 2 || cell.kind === 'cracked' || cell.kind === 'chest') {
      texImg = texStone || texBedrock || texSoil;
    }
    const drewTex = this._fillSeamlessTileTexture(
      ctx,
      texImg,
      x,
      y,
      cellSize,
      faceH,
      9,
      cell.r || 0,
      cell.c || 0
    );

    if (drewTex) {
      const tint = !cell.revealed
        ? texImg === texSoil
          ? 'rgba(20, 10, 5, 0.56)'
          : effHp >= 4
            ? 'rgba(6, 18, 20, 0.56)'
            : effHp === 3
              ? 'rgba(14, 10, 24, 0.56)'
              : 'rgba(12, 16, 24, 0.56)'
        : effHp >= 4
          ? 'rgba(13, 42, 46, 0.14)'
          : effHp === 3
            ? 'rgba(56, 36, 92, 0.14)'
            : cell.kind === 'granite'
              ? 'rgba(51, 65, 85, 0.16)'
              : cell.kind === 'crystal' || cell.kind === 'shrine'
                ? 'rgba(88, 28, 135, 0.36)'
                : cell.kind === 'battery'
                  ? 'rgba(14, 116, 144, 0.34)'
                  : cell.kind === 'chest'
                    ? 'rgba(133, 77, 14, 0.30)'
                    : cell.kind === 'ore'
                      ? 'rgba(20, 16, 28, 0.22)'
                      : 'rgba(60, 28, 10, 0.06)';
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.roundRect(x, y, cellSize, faceH, 9);
      ctx.fill();
    } else {
      ctx.fillStyle = makeLinearGradient(ctx, x, y, x, y + faceH, [
        [0, topCol],
        [1, botCol],
      ]);
      ctx.beginPath();
      ctx.roundRect(x, y, cellSize, faceH, 9);
      ctx.fill();
    }

    // Progressive Crack Texture on damaged multi-hit blocks (inset draw avoids per-tile clip())
    if (cell.revealed && cell.hp < cell.maxHp) {
      const crackImg = getSprite('mine_crack_overlay') || getMineArt(GAME_IMAGES.mineCrackOverlay);
      if (crackImg) {
        const dmgRatio = Math.max(0.35, Math.min(1, (cell.maxHp - cell.hp) / Math.max(1, cell.maxHp)));
        const rot = ((cell.r * 5 + cell.c * 11) % 4) * (Math.PI / 2);
        ctx.save();
        ctx.translate(cx, y + faceH / 2);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.6 + dmgRatio * 0.38;
        ctx.drawImage(crackImg, -cellSize * 0.46, -faceH * 0.46, cellSize * 0.92, faceH * 0.92);
        ctx.restore();
      }
    }

    // Subtle top edge highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 7, y + 1.5);
    ctx.lineTo(x + cellSize - 7, y + 1.5);
    ctx.stroke();

    // Border & reachable indicator
    ctx.strokeStyle = reachable ? `rgba(253, 224, 71, ${0.7 + pulse * 0.3})` : borderCol;
    ctx.lineWidth = reachable ? 2.1 : 1.3;
    ctx.beginPath();
    ctx.roundRect(x, y, cellSize, faceH, 9);
    ctx.stroke();

    // Reachable golden corner ticks so valid dig moves pop immediately
    if (reachable) {
      const tk = 6;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + tk);
      ctx.lineTo(x + 2, y + 2);
      ctx.lineTo(x + tk, y + 2);
      ctx.moveTo(x + cellSize - tk, y + 2);
      ctx.lineTo(x + cellSize - 2, y + 2);
      ctx.lineTo(x + cellSize - 2, y + tk);
      ctx.stroke();
    }

    if (cell.hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${cell.hitFlash * 0.5})`;
      ctx.beginPath();
      ctx.roundRect(x, y, cellSize, faceH, 9);
      ctx.fill();
    }

    const faceCy = y + faceH / 2;

    if (cell.revealed) {
      if (cell.kind === 'soil' || cell.kind === 'hazard' || cell.kind === 'monster') {
        // Subtle earthy pebble speckles (disguises hazards & monsters identically to soil)
        ctx.fillStyle = 'rgba(254, 215, 170, 0.14)';
        ctx.beginPath();
        ctx.arc(x + cellSize * 0.32, y + faceH * 0.36, 2.2, 0, Math.PI * 2);
        ctx.arc(x + cellSize * 0.68, y + faceH * 0.62, 1.8, 0, Math.PI * 2);
        ctx.arc(x + cellSize * 0.45, y + faceH * 0.72, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (cell.kind === 'ore') {
        const glowCol = ORE_COLOR_MAP[cell.oreTier] || '#fde68a';
        const rg = ctx.createRadialGradient(cx, faceCy - 2, 2, cx, faceCy - 2, cellSize * 0.44);
        rg.addColorStop(0, `${glowCol}55`);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(x + 2, y + 2, cellSize - 4, faceH - 4);
        drawMaterialIcon(ctx, cell.oreTier, cx, faceCy - 4, Math.round(cellSize * 0.52));
        drawOutlinedText(ctx, `+${cell.oreAmount}`, cx, y + faceH - 8, {
          font: `900 10px ${FONT_NUM}`,
          fill: glowCol,
          stroke: '#020617',
          lineWidth: 2.6,
        });
      } else if (cell.kind === 'granite') {
        // Riveted metallic-slate rock block + fracture progress
        ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
        [
          [x + 6, y + 6],
          [x + cellSize - 6, y + 6],
          [x + 6, y + faceH - 6],
          [x + cellSize - 6, y + faceH - 6],
        ].forEach(([rx, ry]) => {
          ctx.beginPath();
          ctx.arc(rx, ry, 1.6, 0, Math.PI * 2);
          ctx.fill();
        });
        drawVectorIcon(ctx, 'shield', cx, faceCy - 4, 17, '#cbd5e1', 2);
        ctx.font = `900 9px ${FONT_NUM}`;
        ctx.fillStyle = '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${cell.hp}血`, cx, y + faceH - 8);
      } else if (cell.kind === 'cracked') {
        ctx.beginPath();
        ctx.moveTo(cx - 11, faceCy - 11);
        ctx.lineTo(cx - 1, faceCy - 1);
        ctx.lineTo(cx + 10, faceCy - 6);
        ctx.moveTo(cx - 1, faceCy - 1);
        ctx.lineTo(cx - 6, faceCy + 11);
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.32 + pulse * 0.18})`;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = `rgba(253, 224, 71, ${0.7 + pulse * 0.3})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (cell.kind === 'crystal') {
        const cryImg = getMineArt(GAME_IMAGES.mineCrystalCluster);
        if (cryImg) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, faceCy - 2, cellSize * 0.36, 0, Math.PI * 2);
          ctx.clip();
          drawCoverImage(
            ctx,
            cryImg,
            cx - cellSize * 0.38,
            faceCy - 2 - cellSize * 0.38,
            cellSize * 0.76,
            cellSize * 0.76,
            1.14
          );
          ctx.restore();
          ctx.strokeStyle = '#f0abfc';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(cx, faceCy - 2, cellSize * 0.36, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          drawVectorIcon(ctx, 'sparkles', cx, faceCy - 4, 19, '#f0abfc', 2.2);
        }
        drawOutlinedText(ctx, '共鸣', cx, y + faceH - 7, {
          font: `800 8.5px ${FONT_STACK}`,
          fill: '#f5d0fe',
          stroke: '#2e1065',
          lineWidth: 2.3,
        });
      } else if (cell.kind === 'battery') {
        drawVectorIcon(ctx, 'zap', cx, faceCy - 4, 19, '#67e8f9', 2.2);
        drawOutlinedText(ctx, '+4能', cx, y + faceH - 7, {
          font: `900 9px ${FONT_NUM}`,
          fill: '#cffafe',
          stroke: '#083344',
          lineWidth: 2.3,
        });
      } else if (cell.kind === 'chest') {
        const chestImg = getSprite('chest_gold') || getUiIcon('chest_gold');
        if (chestImg) {
          ctx.drawImage(chestImg, cx - 15, faceCy - 17, 30, 28);
        } else {
          drawVectorIcon(ctx, 'gift', cx, faceCy - 4, 19, '#fde047', 2.2);
        }
        drawOutlinedText(ctx, '宝箱', cx, y + faceH - 7, {
          font: `800 8.5px ${FONT_STACK}`,
          fill: '#fef08a',
          stroke: '#422006',
          lineWidth: 2.3,
        });
      } else if (cell.kind === 'shrine') {
        const shrineImg = getMineArt(GAME_IMAGES.mineRelicAltar);
        if (shrineImg) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(x + 5, y + 4, cellSize - 10, faceH - 14, 7);
          ctx.clip();
          drawCoverImage(ctx, shrineImg, x + 5, y + 4, cellSize - 10, faceH - 14, 1.12);
          ctx.restore();
          ctx.strokeStyle = '#e9d5ff';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(x + 5, y + 4, cellSize - 10, faceH - 14, 7);
          ctx.stroke();
        } else {
          drawVectorIcon(ctx, 'star', cx, faceCy - 4, 19, '#d8b4fe', 2.2);
        }
        drawOutlinedText(ctx, '圣物', cx, y + faceH - 7, {
          font: `800 8.5px ${FONT_STACK}`,
          fill: '#f3e8ff',
          stroke: '#2e1065',
          lineWidth: 2.3,
        });
      }

      if (cell.hasStairs) {
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x + cellSize - 8, y + 8, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Unrevealed stone texture lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 8, faceCy + 4);
      ctx.lineTo(x + cellSize - 12, faceCy - 4);
      ctx.stroke();
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', cx, faceCy);
    }
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();

    const topY = Math.max(12, safeTop);
    const botBase = H - Math.max(12, safeBottom);

    ctx.save();
    if (this.screenShake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * this.screenShake,
        (Math.random() - 0.5) * this.screenShake
      );
    }

    // 1. Hand-painted Cavern Backdrop & Atmosphere
    this._renderCavernBackdrop(ctx, W, H);

    // 2. Top HUD Header Row
    const pausePy = draw3DButton(ctx, 12, topY, 38, 38, {
      radius: 11,
      topColor: '#334155',
      bottomColor: '#1e293b',
      borderColor: '#0f172a',
      borderWidth: 2,
      lipColor: '#020617',
      lipDepth: 2.5,
      gloss: true,
    });
    drawVectorIcon(ctx, this.paused ? 'play' : 'pause', 31, pausePy + 19, 17, '#ffffff', 2.2);
    hits.add(12, topY, 40, 42, () => {
      soundFX.playClick();
      this.paused = !this.paused;
    });

    // Center Depth Plaque
    const plaqueW = Math.min(W - 154, 212);
    const plaqueX = Math.round((W - plaqueW) / 2);
    ctx.fillStyle = makeLinearGradient(ctx, plaqueX, topY, plaqueX, topY + 38, [
      [0, 'rgba(30, 41, 59, 0.94)'],
      [1, 'rgba(15, 23, 42, 0.96)'],
    ]);
    ctx.strokeStyle = this.tier.accentColor || '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(plaqueX, topY + 1, plaqueW, 36, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 12.5px ${FONT_STACK}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(`${this.tier.name} · B${this.floor}F`, plaqueX + plaqueW / 2, topY + 17, plaqueW - 14);
    ctx.font = `700 9.5px ${FONT_NUM}`;
    ctx.fillStyle = this.combo >= 3 ? '#fb923c' : '#94a3b8';
    ctx.fillText(
      this.combo >= 3
        ? `战力 ${this.teamPower} · 连挖 ×${this.combo} · 勘探点 +${this.pointsEarned}`
        : `战力 ${this.teamPower} · 破岩 ${this.tilesBroken} · 勘探点 +${this.pointsEarned}`,
      plaqueX + plaqueW / 2,
      topY + 30.5,
      plaqueW - 14
    );

    // Top-right Coins Counter
    const rpW = 62;
    const rpX = W - 12 - rpW;
    const coinScale = 1 + (this.lootPulse.coin || 0) * 0.14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(rpX, topY + 1, rpW, 36, 11);
    ctx.fill();
    ctx.stroke();
    this.lootSlots.coin = { x: rpX + 18, y: topY + 19 };
    drawResourceIcon(ctx, 'coin', rpX + 15, topY + 19, Math.round(15 * coinScale));
    ctx.font = `900 11px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.coinsEarned}`, rpX + 26, topY + 19.5, rpW - 29);

    // 3. Energy, Resonance, Relic Belt & Material Tray Card
    const barY = topY + 44;
    const barW = W - 24;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = this.overdriveTurns > 0 ? '#fbbf24' : '#334155';
    ctx.lineWidth = this.overdriveTurns > 0 ? 2 : 1.5;
    ctx.beginPath();
    ctx.roundRect(12, barY, barW, 64, 14);
    ctx.fill();
    ctx.stroke();

    // Energy Gauge
    const eX = 22;
    const eY = barY + 10;
    const eBarW = Math.round((barW - 20) * 0.54);
    const ePulse = this.lootPulse.energy || 0;
    this.lootSlots.energy = { x: eX + 14, y: eY + 8 };
    ctx.save();
    if (ePulse > 0) {
      const sc = 1 + ePulse * 0.06;
      ctx.translate(eX + eBarW / 2, eY + 8);
      ctx.scale(sc, sc);
      ctx.translate(-(eX + eBarW / 2), -(eY + 8));
    }
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = ePulse > 0 ? '#67e8f9' : '#1e293b';
    ctx.lineWidth = ePulse > 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.roundRect(eX, eY, eBarW, 16, 8);
    ctx.fill();
    ctx.stroke();
    const eRatio = Math.max(0, Math.min(1, this.energy / Math.max(1, this.maxEnergy)));
    if (eRatio > 0) {
      ctx.fillStyle = makeLinearGradient(ctx, eX, eY, eX + eBarW, eY, [
        [0, this.energy <= 4 ? '#f43f5e' : ePulse > 0 ? '#22d3ee' : '#0ea5e9'],
        [1, this.energy <= 4 ? '#fb7185' : ePulse > 0 ? '#4ade80' : '#38bdf8'],
      ]);
      ctx.beginPath();
      ctx.roundRect(eX + 1.5, eY + 1.5, Math.max(8, (eBarW - 3) * eRatio), 13, 6.5);
      ctx.fill();
    }
    drawOutlinedText(
      ctx,
      this.overdriveTurns > 0
        ? `黄金狂热免费 ×${this.overdriveTurns}`
        : `能量 ${this.energy}/${this.maxEnergy}`,
      eX + eBarW / 2,
      eY + 8.5,
      {
        font: `900 9.5px ${FONT_NUM}`,
        fill: this.overdriveTurns > 0 ? '#fde047' : '#ffffff',
        stroke: '#020617',
        lineWidth: 2.6,
      }
    );
    ctx.restore();

    // Resonance Crystals + Relic Bag Trigger
    const resX = eX + eBarW + 10;
    const resW = barW - 20 - eBarW - 10;
    const pipGap = 3.5;
    const pipW = Math.max(8, Math.floor((resW - 40 - pipGap * 4) / 5));
    ctx.font = `800 9px ${FONT_STACK}`;
    ctx.fillStyle = this.overdriveTurns > 0 ? '#fde047' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('共振', resX, eY + 8);
    for (let p = 0; p < 5; p++) {
      const px = resX + 26 + p * (pipW + pipGap);
      const active = this.overdriveTurns > 0 || p < this.resonanceCharge;
      ctx.fillStyle = active ? '#fbbf24' : '#1e293b';
      ctx.strokeStyle = active ? '#fef08a' : '#475569';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px, eY + 3, pipW, 10, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Divider line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, barY + 33);
    ctx.lineTo(W - 20, barY + 33);
    ctx.stroke();

    // Bottom row: 4 Material Loot Slots + Relic Badge on right
    const matRowY = barY + 48;
    const relicBtnW = 66;
    const mAreaW = barW - 20 - relicBtnW - 6;
    const mSlotW = mAreaW / 4;
    ['green', 'blue', 'purple', 'gold'].forEach((tier, i) => {
      const mx = 22 + i * mSlotW;
      const amt = this.materialDrops[tier] || 0;
      const sc = 1 + (this.lootPulse[tier] || 0) * 0.25;
      this.lootSlots[tier] = { x: mx + 10, y: matRowY };
      drawMaterialIcon(ctx, tier, mx + 10, matRowY, Math.round(17 * sc));
      ctx.font = `900 ${Math.round(11 * sc)}px ${FONT_NUM}`;
      ctx.fillStyle = amt > 0 ? ORE_COLOR_MAP[tier] : '#64748b';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`×${amt}`, mx + 22, matRowY + 0.5, mSlotW - 22);
    });

    // Relic Bag Button
    const rbX = 12 + barW - relicBtnW - 8;
    const rbY = barY + 37;
    ctx.fillStyle = this.relics.length > 0 ? 'rgba(88, 28, 135, 0.85)' : 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = this.relics.length > 0 ? '#c084fc' : '#475569';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rbX, rbY, relicBtnW, 21, 7);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'star', rbX + 12, rbY + 10.5, 11, '#e9d5ff', 2);
    ctx.font = `800 9.5px ${FONT_NUM}`;
    ctx.fillStyle = '#f3e8ff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`圣物×${this.relics.length}`, rbX + 21, rbY + 11, relicBtnW - 24);
    if (!this.paused && !this.endResult && !this.relicDraftChoices && !this.encounterReveal && !this.battleAnim) {
      hits.add(rbX, rbY, relicBtnW, 24, () => {
        soundFX.playClick();
        if (this.relics.length === 0) {
          this._addFloater(W / 2, barY + 86, '挖开圣物祭坛即可获得矿工圣物', '#e9d5ff', 1.0);
          return;
        }
        this.showRelicBeltModal = !this.showRelicBeltModal;
      });
    }

    // 4. 6x6 Excavation Grid with Wooden/Brass Frame
    const dockH = 74;
    const gridTop = barY + 74;
    const gridBot = botBase - dockH - 12;
    const availH = Math.max(240, gridBot - gridTop);
    const availW = W - 24;
    const gap = 5.5;
    const cellSize = Math.floor(
      Math.min((availW - gap * (COLS - 1)) / COLS, (availH - gap * (ROWS - 1)) / ROWS)
    );
    const totalGridW = cellSize * COLS + gap * (COLS - 1);
    const totalGridH = cellSize * ROWS + gap * (ROWS - 1);
    const gx = Math.round((W - totalGridW) / 2);
    const gy = Math.round(gridTop + (availH - totalGridH) / 2);
    this._gridRect = { gx, gy, cellSize, gap };

    // Heavy timber & brass outer shaft frame
    const framePad = 9;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = this.overdriveTurns > 0 ? '#fde047' : '#5c3d22';
    ctx.lineWidth = this.overdriveTurns > 0 ? 3 : 2.6;
    ctx.beginPath();
    ctx.roundRect(gx - framePad, gy - framePad, totalGridW + framePad * 2, totalGridH + framePad * 2, 15);
    ctx.fill();
    ctx.stroke();

    // Corner brass bolts
    ctx.fillStyle = '#d97706';
    [
      [gx - 4, gy - 4],
      [gx + totalGridW + 4, gy - 4],
      [gx - 4, gy + totalGridH + 4],
      [gx + totalGridW + 4, gy + totalGridH + 4],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 5.5);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.grid[r][c];
        const x = gx + c * (cellSize + gap);
        const y = gy + r * (cellSize + gap);
        const reachable = this._isReachable(r, c);

        this._renderCell(ctx, cell, x, y, cellSize, reachable, pulse);

        if (
          !this.paused &&
          !this.showRelicBeltModal &&
          !this.endResult &&
          !this.relicDraftChoices &&
          !this.encounterReveal &&
          !this.battleAnim
        ) {
          hits.add(x, y, cellSize, cellSize, () => this._handleTapCell(r, c));
        }
      }
    }

    // Shockwave beams
    this.beams.forEach((b) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / 0.34);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    });

    // Pickaxe Strike Slash Arcs
    this.slashes.forEach((s) => {
      const p = 1 - s.life / s.dur;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3.5 * (1 - p * 0.4);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 20, -Math.PI * 0.38, Math.PI * 0.25);
      ctx.stroke();
      ctx.restore();
    });

    // Shockwave rings
    this.shockRings.forEach((sr) => {
      const p = 1 - Math.max(0, sr.life / sr.dur);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = sr.color;
      ctx.lineWidth = 3.2 * (1 - p * 0.55);
      ctx.beginPath();
      ctx.arc(sr.x, sr.y, 10 + p * sr.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Particles
    this.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Flying Loot Orbs curving to HUD counters
    this.flyLoot.forEach((fl) => {
      const u = Math.min(1, fl.t / fl.dur);
      const inv = 1 - u;
      const px = inv * inv * fl.sx + 2 * inv * u * fl.cx + u * u * fl.tx;
      const py = inv * inv * fl.sy + 2 * inv * u * fl.cy + u * u * fl.ty;
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = fl.color;
      ctx.beginPath();
      ctx.arc(px, py, 9.5 - u * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(px, py, 5.5 - u * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 1, py - 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Floaters
    this.floaters.forEach((f) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.35));
      drawOutlinedText(ctx, f.text, f.x, f.y, {
        font: `900 ${Math.round(12 * f.scale)}px ${FONT_STACK}`,
        fill: f.color,
        stroke: '#020617',
        lineWidth: 3.2,
      });
      ctx.restore();
    });

    // Floor Descent Flash
    if (this.floorFlash > 0) {
      ctx.fillStyle = `rgba(56, 189, 248, ${this.floorFlash * 0.16})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Floor Banner
    if (this.floorBannerTimer > 0 && this.floorBannerText) {
      const bw = Math.min(W - 36, 320);
      const bx = Math.round((W - bw) / 2);
      const by = gy - 22;
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.floorBannerTimer / 0.4);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 25, 12.5);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.floorBannerText, W / 2, by + 13, bw - 16);
      ctx.restore();
    }

    // 5. Bottom Tactical Dock (Safe Extract only)
    const dockY = botBase - dockH;
    const btnW = Math.min(280, W - 32);
    const btnX = Math.round((W - btnW) / 2);
    const btnH = 54;
    const py = draw3DButton(ctx, btnX, dockY + 9, btnW, btnH, {
      radius: 14,
      topColor: '#4ade80',
      bottomColor: '#16a34a',
      borderColor: '#0f172a',
      borderWidth: 2.2,
      lipColor: '#020617',
      lipDepth: 3.5,
      gloss: true,
    });

    drawVectorIcon(ctx, 'home', btnX + 26, py + 27, 18, '#ffffff', 2.4);
    drawOutlinedText(ctx, '安全撤离 · 带回全部材料', btnX + 16 + btnW / 2, py + 27, {
      font: `900 13.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#14532d',
      lineWidth: 2.8,
      maxWidth: btnW - 56,
    });

    if (
      !this.paused &&
      !this.showRelicBeltModal &&
      !this.endResult &&
      !this.relicDraftChoices &&
      !this.encounterReveal &&
      !this.battleAnim
    ) {
      hits.add(btnX, dockY + 9, btnW, btnH + 4, () => {
        soundFX.playClick();
        this._finishRun(true);
      });
    }

    ctx.restore();

    if (this.encounterReveal && !this.endResult) {
      this._renderEncounterRevealOverlay(ctx, W, H, hits, topY, botBase);
    }

    if (this.battleAnim && !this.endResult) {
      this._renderBattleOverlay(ctx, W, H, hits, topY, botBase);
    }

    if (this.showRelicBeltModal && !this.endResult && !this.relicDraftChoices && !this.encounterReveal && !this.battleAnim) {
      this._renderRelicBeltModal(ctx, W, H, hits, topY, botBase);
    }

    if (this.relicDraftChoices && !this.encounterReveal && !this.battleAnim) {
      this._renderRelicDraftModal(ctx, W, H, hits, topY, botBase);
    }

    if (this.paused && !this.endResult && !this.relicDraftChoices) {
      this._renderPauseModal(ctx, W, H, hits, topY, botBase);
    }

    if (this.endResult) {
      this._renderSettlementModal(ctx, W, H, hits, topY, botBase);
    }
  }

  _renderEncounterRevealOverlay(ctx, W, H, hits, topY, botBase) {
    const r = this.encounterReveal;
    if (!r) return;
    const m = r.monster;
    const accent = m.accentColor || '#fb7185';
    const mobSprite = getSprite(m.spriteKey);
    const darkSprite = getDarkSprite(m.spriteKey);

    // Stage A: Board-level darkness spotlight focused right on the clicked tile (0 -> spotlightDur)
    if (r.t < r.spotlightDur) {
      const p = Math.min(1, r.t / r.spotlightDur);
      const easeOut = 1 - Math.pow(1 - p, 3);
      const ox = r.originX;
      const oy = r.originY;

      // Vignette plunging the rest of the mine into darkness while keeping a tense beam on the tile
      const vigR = 170 - easeOut * 75;
      const vg = ctx.createRadialGradient(ox, oy, 18, ox, oy, vigR);
      vg.addColorStop(0, 'rgba(4, 7, 16, 0.08)');
      vg.addColorStop(0.5, 'rgba(4, 7, 16, 0.62)');
      vg.addColorStop(1, `rgba(2, 4, 12, ${0.86 * easeOut})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

      // Abyssal pit cracks + eerie glow radiating from the exact broken block
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.85 * Math.sin(p * Math.PI);
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.35;
        const len = 14 + easeOut * 28;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(ang) * len * 0.5, oy + Math.sin(ang) * len * 0.5 + 3);
        ctx.lineTo(ox + Math.cos(ang + 0.14) * len, oy + Math.sin(ang + 0.14) * len);
        ctx.stroke();
      }
      ctx.restore();

      // Shadowy silhouette emerging from the broken tile + glowing predator eyes
      const emergeScale = 0.25 + easeOut * 0.85;
      const shadowSize = Math.round(52 * emergeScale);
      ctx.save();
      ctx.translate(ox, oy - easeOut * 14);
      if (darkSprite) {
        ctx.globalAlpha = Math.min(0.95, easeOut * 1.15);
        ctx.drawImage(darkSprite, -shadowSize / 2, -shadowSize / 2, shadowSize, shadowSize);
      } else {
        ctx.fillStyle = 'rgba(6, 9, 20, 0.92)';
        ctx.beginPath();
        ctx.arc(0, 0, shadowSize * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
      // Twin glowing predator eyes in the dark (layered glow avoids shadowBlur)
      const eyeAlpha = Math.min(1, p * 2.2);
      ctx.globalAlpha = eyeAlpha * 0.34;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(-6 * emergeScale, -2, 6.2 * emergeScale, 4.2 * emergeScale, -0.2, 0, Math.PI * 2);
      ctx.ellipse(6 * emergeScale, -2, 6.2 * emergeScale, 4.2 * emergeScale, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = eyeAlpha;
      ctx.beginPath();
      ctx.ellipse(-6 * emergeScale, -2, 3.2 * emergeScale, 1.9 * emergeScale, -0.2, 0, Math.PI * 2);
      ctx.ellipse(6 * emergeScale, -2, 3.2 * emergeScale, 1.9 * emergeScale, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-6 * emergeScale, -2, 1.1 * emergeScale, 0, Math.PI * 2);
      ctx.arc(6 * emergeScale, -2, 1.1 * emergeScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawOutlinedText(
        ctx,
        r.source === 'stairs' ? '矿梯下方传来低沉嘶吼…' : '岩石深处暗影涌动…',
        ox,
        Math.max(topY + 24, oy - 48 - easeOut * 8),
        {
          font: `900 12.5px ${FONT_STACK}`,
          fill: '#fde68a',
          stroke: '#020617',
          lineWidth: 3.2,
        }
      );

      hits.add(0, 0, W, H, () => {});
      return;
    }

    // Stage B: Unknown Creature Unveiling Stage (spotlightDur -> totalDur)
    const stageT = r.t - r.spotlightDur;
    const bloom = Math.min(1, stageT / 0.24);
    const cardScale = 0.86 + 0.14 * (1 - Math.pow(1 - bloom, 3));
    const unveiled = r.t >= r.unveilAt;
    const unveilProgress = unveiled ? Math.min(1, (r.t - r.unveilAt) / 0.24) : 0;

    ctx.fillStyle = `rgba(2, 4, 12, ${0.88 * Math.min(1, 0.55 + bloom * 0.45)})`;
    ctx.fillRect(0, 0, W, H);

    const canTapEngage = r.t >= r.unveilAt - 0.15;
    const handleTapOverlay = () => {
      if (!canTapEngage) return;
      soundFX.playClick();
      this._beginBattleFromReveal();
    };
    hits.add(0, 0, W, H, handleTapOverlay);

    const { mx, my, mw, mh } = computeModalBox(W, H, 344, 392, {
      minMarginX: 12,
      minTop: topY,
      maxBot: botBase,
    });
    const cx = mx + mw / 2;
    const cy = my + mh / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(cardScale, cardScale);
    ctx.translate(-cx, -cy);

    // Card frame with abyssal rim
    ctx.fillStyle = '#090d18';
    ctx.strokeStyle = unveiled ? accent : '#475569';
    ctx.lineWidth = unveiled ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    // Header: Mystery Kicker -> Creature Identity
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = unveiled ? accent : '#94a3b8';
    const kicker = !unveiled
      ? r.source === 'stairs'
        ? '矿梯异变 · 未知守卫迫近'
        : '暗渊遭遇 · 未知潜伏者现身'
      : r.source === 'stairs'
        ? '伏击守门强敌 · 高危拦截'
        : '岩壁暗藏怪物 · 高危遭遇';
    ctx.fillText(kicker, mx + 16, my + 24);

    ctx.font = `900 17px ${FONT_STACK}`;
    ctx.fillStyle = unveiled ? '#ffffff' : '#cbd5e1';
    const titleStr = unveiled ? m.displayName || m.name : '？？？';
    ctx.fillText(titleStr, mx + 16, my + 47, mw - 108);

    ctx.textAlign = 'right';
    ctx.font = `800 11px ${FONT_NUM}`;
    ctx.fillStyle = unveiled
      ? r.winRate >= 60
        ? '#4ade80'
        : r.winRate >= 40
          ? '#fde047'
          : '#fb7185'
      : '#64748b';
    ctx.fillText(unveiled ? `预估胜率 ${r.winRate}%` : '威胁侦测中…', mx + mw - 16, my + 45);

    // Central Dark Cavern Spotlight Box
    const arX = mx + 14;
    const arY = my + 60;
    const arW = mw - 28;
    const arH = 188;
    const bgImg = getMineArt(GAME_IMAGES.mineCavernBackdrop);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(arX, arY, arW, arH, 14);
    ctx.clip();
    if (bgImg) {
      drawCoverImage(ctx, bgImg, arX, arY, arW, arH, 1.08);
      ctx.fillStyle = unveiled ? 'rgba(6, 9, 19, 0.62)' : 'rgba(3, 5, 13, 0.82)';
      ctx.fillRect(arX, arY, arW, arH);
    } else {
      ctx.fillStyle = makeLinearGradient(ctx, arX, arY, arX, arY + arH, [
        [0, '#0f172a'],
        [1, '#020617'],
      ]);
      ctx.fillRect(arX, arY, arW, arH);
    }

    // Overhead Lantern / Cavern Mist Cone
    const cone = ctx.createLinearGradient(cx, arY, cx, arY + arH);
    cone.addColorStop(0, unveiled ? `${accent}44` : 'rgba(253, 224, 71, 0.16)');
    cone.addColorStop(0.65, unveiled ? `${accent}1a` : 'rgba(15, 23, 42, 0.08)');
    cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(cx - 28, arY);
    ctx.lineTo(cx + 28, arY);
    ctx.lineTo(cx + 115, arY + arH);
    ctx.lineTo(cx - 115, arY + arH);
    ctx.closePath();
    ctx.fill();

    // Sweeping miner's lantern searchlight before unveil
    if (!unveiled) {
      const sweepP = Math.max(0, Math.min(1, (r.t - r.spotlightDur) / (r.unveilAt - r.spotlightDur)));
      const beamX = arX + sweepP * arW;
      const beamGrad = ctx.createLinearGradient(beamX - 42, arY, beamX + 42, arY + arH);
      beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
      beamGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.24)');
      beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(beamX - 24, arY);
      ctx.lineTo(beamX + 24, arY);
      ctx.lineTo(beamX + 68, arY + arH);
      ctx.lineTo(beamX - 68, arY + arH);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting cavern dust motes
    r.motes.forEach((mt) => {
      const mxPt = arX + mt.rx * arW + Math.sin(r.t * 2.1 + mt.phase) * 8;
      const myPt = arY + mt.ry * arH - ((r.t * 14) % 18);
      ctx.fillStyle = unveiled ? accent : '#fde68a';
      ctx.globalAlpha = 0.25 + 0.2 * Math.sin(r.t * 4 + mt.phase);
      ctx.beginPath();
      ctx.arc(mxPt, myPt, mt.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Ground shadow pedestal
    const stageCy = arY + arH * 0.52;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, stageCy + 48, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expanding unveil shock ring
    if (unveiled && unveilProgress < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - unveilProgress;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4 * (1 - unveilProgress * 0.6);
      ctx.beginPath();
      ctx.arc(cx, stageCy, 28 + unveilProgress * 82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Monster Sprite: Pitch-black Silhouette -> Full Reveal Crossfade
    const mobSize = m.rarity === 'boss' || m.isGatekeeper ? 116 : 104;
    const hoverBob = Math.sin(this.animTime * 4.5) * 3;
    const popScale = unveiled ? 1 + Math.sin(unveilProgress * Math.PI) * 0.14 : 0.94;
    ctx.save();
    ctx.translate(cx, stageCy - 4 + hoverBob);
    ctx.scale(popScale, popScale);
    if (darkSprite && unveilProgress < 1) {
      ctx.globalAlpha = 1 - unveilProgress;
      ctx.drawImage(darkSprite, -mobSize / 2, -mobSize / 2, mobSize, mobSize);
    }
    if (!unveiled || unveilProgress < 0.65) {
      const eyeFade = unveiled ? Math.max(0, 1 - unveilProgress / 0.65) : 1;
      ctx.save();
      ctx.globalAlpha = eyeFade * 0.34;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(-11, -10, 9.2, 6, -0.18, 0, Math.PI * 2);
      ctx.ellipse(11, -10, 9.2, 6, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = eyeFade;
      ctx.beginPath();
      ctx.ellipse(-11, -10, 5.2, 3, -0.18, 0, Math.PI * 2);
      ctx.ellipse(11, -10, 5.2, 3, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-11, -10, 1.8, 0, Math.PI * 2);
      ctx.arc(11, -10, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (unveiled && mobSprite) {
      ctx.globalAlpha = unveilProgress;
      ctx.drawImage(mobSprite, -mobSize / 2, -mobSize / 2, mobSize, mobSize);
    } else if (unveiled && !mobSprite) {
      ctx.globalAlpha = unveilProgress;
      drawVectorIcon(ctx, 'skull', 0, 0, 44, accent, 2.8);
    }
    ctx.restore();
    ctx.restore();

    // Spotlight border
    ctx.strokeStyle = unveiled ? `${accent}88` : 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(arX, arY, arW, arH, 14);
    ctx.stroke();

    // Flavor Description & Threat Comparison
    const infoY = arY + arH + 16;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = unveiled ? '#cbd5e1' : '#64748b';
    const descText = unveiled ? m.desc : '黑暗中似乎有某种地下生物被你的矿镐惊醒……';
    const dLines = wrapLines(ctx, descText, mw - 36).slice(0, 2);
    dLines.forEach((ln, li) => {
      ctx.fillText(ln, cx, infoY + li * 16);
    });

    // Unboxed Power & Risk Telemetry Row
    const riskY = infoY + 42;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mx + 18, riskY - 14);
    ctx.lineTo(mx + mw - 18, riskY - 14);
    ctx.stroke();

    ctx.font = `800 11px ${FONT_NUM}`;
    ctx.fillStyle = '#bae6fd';
    ctx.textAlign = 'left';
    ctx.fillText(`我方战力 ${this.teamPower}`, mx + 18, riskY);

    ctx.textAlign = 'center';
    ctx.fillStyle = unveiled ? accent : '#94a3b8';
    ctx.fillText(unveiled ? `敌方战力 ${m.power}` : '敌方战力 ???', cx, riskY);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fda4af';
    ctx.fillText(unveiled ? `战败 -${m.energyPenalty} 能量` : '高危未知事件', mx + mw - 18, riskY);

    // Auto-engage countdown progress strip
    const footY = my + mh - 42;
    const barW = mw - 32;
    const barX = mx + 16;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(barX, footY, barW, 26, 9);
    ctx.fill();

    const fillRatio = unveiled
      ? Math.min(1, (r.t - r.unveilAt) / Math.max(0.1, r.totalDur - r.unveilAt))
      : 0.08 * Math.min(1, (r.t - r.spotlightDur) / Math.max(0.1, r.unveilAt - r.spotlightDur));
    ctx.fillStyle = unveiled ? accent : '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(barX + 2, footY + 2, Math.max(8, (barW - 4) * fillRatio), 22, 7);
    ctx.fill();

    drawOutlinedText(
      ctx,
      unveiled ? '即将自动迎战…（点击画面立即开战）' : '矿灯正在探照未知阴影…',
      cx,
      footY + 13.5,
      {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#020617',
        lineWidth: 2.6,
      }
    );

    ctx.restore();
  }

  _renderBattleOverlay(ctx, W, H, hits, topY, botBase) {
    const b = this.battleAnim;
    if (!b) return;
    const m = b.monster;
    const accent = m.accentColor || '#fbbf24';

    ctx.fillStyle = 'rgba(4, 7, 16, 0.84)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      if (b.resolved) {
        soundFX.playClick();
        this._finishBattleOverlay();
      }
    });

    const { mx, my, mw, mh } = computeModalBox(W, H, 344, 376, {
      minMarginX: 12,
      minTop: topY,
      maxBot: botBase,
    });
    hits.add(mx, my, mw, mh, () => {
      if (b.resolved) {
        soundFX.playClick();
        this._finishBattleOverlay();
      }
    });

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    // Header Row (Unboxed clean metadata + title)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = accent;
    const subTag = b.source === 'stairs' ? '伏击守门强敌 · 高危拦截' : '岩壁暗藏怪物 · 高危遭遇';
    ctx.fillText(subTag, mx + 16, my + 24);

    ctx.font = `900 16px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(m.displayName || m.name, mx + 16, my + 45, mw - 108);

    ctx.textAlign = 'right';
    ctx.font = `900 12px ${FONT_NUM}`;
    ctx.fillStyle = b.winRate >= 60 ? '#4ade80' : b.winRate >= 40 ? '#fde047' : '#fb7185';
    ctx.fillText(`预估胜率 ${b.winRate}%`, mx + mw - 16, my + 44);

    // Power tug-of-war bar
    const pwX = mx + 16;
    const pwY = my + 56;
    const pwW = mw - 32;
    const totalP = Math.max(1, this.teamPower + m.power);
    const heroShare = Math.max(0.18, Math.min(0.82, this.teamPower / totalP));

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(pwX, pwY, pwW, 10, 5);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(pwX, pwY, pwW * heroShare, 10, [5, 0, 0, 5]);
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(pwX + pwW * heroShare + 2, pwY, pwW * (1 - heroShare) - 2, 10, [0, 5, 5, 0]);
    ctx.fill();

    ctx.font = `800 10px ${FONT_NUM}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(`我方战力 ${this.teamPower}`, pwX, pwY + 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.fillText(`敌方战力 ${m.power}`, pwX + pwW, pwY + 23);

    // Arena Cavern Stage
    const arX = mx + 14;
    const arY = my + 90;
    const arW = mw - 28;
    const arH = 180;
    const bgImg = getMineArt(GAME_IMAGES.mineCavernBackdrop);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(arX, arY, arW, arH, 14);
    ctx.clip();
    if (bgImg) {
      drawCoverImage(ctx, bgImg, arX, arY, arW, arH, 1.06);
      ctx.fillStyle = 'rgba(10, 15, 30, 0.56)';
      ctx.fillRect(arX, arY, arW, arH);
    } else {
      ctx.fillStyle = makeLinearGradient(ctx, arX, arY, arX, arY + arH, [
        [0, '#1e293b'],
        [1, '#090d16'],
      ]);
      ctx.fillRect(arX, arY, arW, arH);
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(arX, arY, arW, arH, 14);
    ctx.stroke();

    // Floor platform shadows
    const heroBaseX = arX + arW * 0.26;
    const mobBaseX = arX + arW * 0.74;
    const actorY = arY + arH * 0.50;
    const heroX = heroBaseX + b.heroLunge * 28 - b.heroFlash * 7;
    const mobX = mobBaseX - b.mobLunge * 28 + b.mobFlash * 8;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
    ctx.beginPath();
    ctx.ellipse(heroX, actorY + 38, 34, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(mobX, actorY + 38, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle VS center mark
    drawOutlinedText(ctx, 'VS', arX + arW / 2, actorY - 6, {
      font: `900 18px ${FONT_NUM}`,
      fill: 'rgba(253, 224, 71, 0.5)',
      stroke: '#020617',
      lineWidth: 3,
    });

    // Left: Deployed Hero Chibi + orbiting weapons
    const heroBob = Math.sin(this.animTime * 6) * 2.5;
    const heroChibi = getHeroClassChibiImage(this.activeHeroClass);
    const heroAvatar = !heroChibi ? getHeroClassAvatarImage(this.activeHeroClass) : null;
    const heroR = 31;
    ctx.save();
    if (b.resolved && !b.victory) ctx.globalAlpha = 0.48;
    if (heroChibi) {
      const hSize = 84;
      ctx.drawImage(heroChibi, heroX - hSize / 2, actorY + 38 - hSize + heroBob, hSize, hSize);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = b.heroFlash > 0.2 ? '#fda4af' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(heroX, actorY + heroBob, heroR, 0, Math.PI * 2);
      ctx.fill();
      if (heroAvatar) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(heroX, actorY + heroBob, heroR - 2, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(
          ctx,
          heroAvatar,
          heroX - heroR,
          actorY + heroBob - heroR,
          heroR * 2,
          heroR * 2,
          1.05
        );
        ctx.restore();
      } else {
        drawVectorIcon(ctx, 'shield', heroX, actorY + heroBob, 28, '#38bdf8', 2.4);
      }
      ctx.stroke();
    }

    // Deployed weapon icons orbiting gently around hero
    this.activeLoadout.slice(0, 3).forEach((wid, wi) => {
      const wImg = getHeroIcon(wid);
      if (!wImg) return;
      const wx = heroX - 30 + wi * 22;
      const wy = actorY - 36 + Math.sin(this.animTime * 5 + wi * 1.4) * 2.5;
      ctx.drawImage(wImg, wx - 10, wy - 10, 20, 20);
    });
    ctx.restore();

    // Right: AI-Generated Q-version Underground Monster
    const mobBob = Math.sin(this.animTime * 5.2 + 1) * 3;
    const mobSprite = b.mobFlash > 0.35 ? getFlashSprite(m.spriteKey) || getSprite(m.spriteKey) : getSprite(m.spriteKey);
    const mobSize = m.rarity === 'boss' || m.isGatekeeper ? 94 : 84;
    ctx.save();
    const fadeScale = b.resolved && b.victory ? Math.max(0.1, 1 - (b.t - b.battleDur) * 1.8) : 1;
    if (b.resolved && b.victory) ctx.globalAlpha = Math.max(0, 1 - (b.t - b.battleDur) * 1.8);
    ctx.translate(mobX, actorY + mobBob);
    ctx.scale(fadeScale, fadeScale);
    if (mobSprite) {
      ctx.drawImage(mobSprite, -mobSize / 2, -mobSize / 2, mobSize, mobSize);
    } else {
      drawVectorIcon(ctx, 'skull', 0, 0, 36, accent, 2.6);
    }
    ctx.restore();

    // Projectile Bolts
    b.bolts.forEach((bl) => {
      const u = Math.min(1, bl.t / bl.dur);
      const sx = bl.dir > 0 ? heroX + 24 : mobX - 24;
      const tx = bl.dir > 0 ? mobX - 20 : heroX + 20;
      const px = sx + (tx - sx) * u;
      const py = actorY - Math.sin(u * Math.PI) * 18;
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = bl.col;
      ctx.beginPath();
      ctx.arc(px, py, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Arena Sparks
    b.sparks.forEach((sp) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      ctx.fillStyle = sp.col;
      ctx.beginPath();
      ctx.arc(arX + sp.x * arW, arY + sp.y * arH, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // HP Bars inside Arena bottom
    const hpW = arW * 0.38;
    const hpY = arY + arH - 28;
    [
      { x: arX + 12, ratio: b.heroHp, label: this.heroCfg.name, col: '#38bdf8' },
      { x: arX + arW - hpW - 12, ratio: b.mobHp, label: m.name, col: accent },
    ].forEach((bar) => {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bar.x, hpY, hpW, 12, 6);
      ctx.fill();
      ctx.stroke();

      if (bar.ratio > 0) {
        ctx.fillStyle = bar.col;
        ctx.beginPath();
        ctx.roundRect(bar.x + 1.5, hpY + 1.5, Math.max(6, (hpW - 3) * bar.ratio), 9, 4.5);
        ctx.fill();
      }
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(bar.label, bar.x + hpW / 2, hpY - 4, hpW);
    });

    // Damage Floaters
    b.floaters.forEach((f) => {
      const fx = f.side === 'mob' ? mobX : heroX;
      const fy = actorY - 34 + f.dy;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.25));
      drawOutlinedText(ctx, f.text, fx, fy, {
        font: `900 ${Math.round(13 * f.scale)}px ${FONT_NUM}`,
        fill: f.col,
        stroke: '#020617',
        lineWidth: 3.2,
      });
      ctx.restore();
    });

    // Bottom Result / Kinetic Status Box
    const footY = arY + arH + 12;
    const footH = mh - (footY - my) - 14;
    ctx.fillStyle = b.resolved
      ? b.victory
        ? 'rgba(20, 83, 45, 0.55)'
        : 'rgba(127, 29, 29, 0.55)'
      : 'rgba(30, 41, 59, 0.72)';
    ctx.strokeStyle = b.resolved ? (b.victory ? '#4ade80' : '#fb7185') : '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx + 14, footY, mw - 28, footH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!b.resolved) {
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('自动迎战中 · 无需操作', W / 2, footY + footH * 0.36);
      ctx.font = `600 10px ${FONT_STACK}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(
        `依英雄战力自动判定胜负 · 战败将损失 ${m.energyPenalty} 能量`,
        W / 2,
        footY + footH * 0.68,
        mw - 44
      );
    } else if (b.victory) {
      const lootTier = b.lootTier || 'green';
      const matCfg = MATERIAL_TIERS[lootTier];
      drawOutlinedText(
        ctx,
        b.source === 'stairs' ? '守卫强敌击退 · 解锁下一层!' : '惊险获胜 · 拾取普通散落材料!',
        W / 2,
        footY + footH * 0.34,
        {
          font: `900 13.5px ${FONT_STACK}`,
          fill: '#86efac',
          stroke: '#052e16',
          lineWidth: 2.6,
        }
      );
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = '#fde68a';
      ctx.fillText(
        `${(matCfg && matCfg.shortName) || ''} +${b.lootAmt}  ·  金币 +${m.rewardCoins}  ·  勘探点 +${m.rewardPoints}  (点此继续)`,
        W / 2,
        footY + footH * 0.68,
        mw - 42
      );
    } else {
      drawOutlinedText(
        ctx,
        `战力不敌 · 紧急撤退消耗 ${b.energyLost} 点能量`,
        W / 2,
        footY + footH * 0.34,
        {
          font: `900 13.5px ${FONT_STACK}`,
          fill: '#fda4af',
          stroke: '#450a0a',
          lineWidth: 2.6,
        }
      );
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fecdd3';
      ctx.fillText(
        b.source === 'stairs'
          ? '守门强敌已被削弱 15%，可强化装备或消耗能量再战 (点此继续)'
          : '提示：升级家园英雄与武器可大幅提升挖矿胜率 (点此继续)',
        W / 2,
        footY + footH * 0.68,
        mw - 42
      );
    }
  }

  _renderRelicBeltModal(ctx, W, H, hits, topY, botBase) {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      this.showRelicBeltModal = false;
    });

    const rowH = 54;
    const desiredH = Math.min(420, 110 + this.relics.length * rowH);
    const { mx, my, mw, mh } = computeModalBox(W, H, 326, desiredH, {
      minMarginX: 16,
      minTop: topY,
      maxBot: botBase,
    });
    hits.add(mx, my, mw, mh, () => {});

    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.font = `900 16px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`本趟已激活圣物 (${this.relics.length})`, W / 2, my + 30);

    this.relics.forEach((rid, idx) => {
      const cfg = MINE_RELICS.find((r) => r.id === rid);
      if (!cfg) return;
      const ry = my + 46 + idx * rowH;
      ctx.fillStyle = '#faeed6';
      ctx.strokeStyle = cfg.accentColor || '#d97706';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(mx + 14, ry, mw - 28, rowH - 8, 11);
      ctx.fill();
      ctx.stroke();

      drawVectorIcon(ctx, 'star', mx + 34, ry + (rowH - 8) / 2, 18, cfg.accentColor || '#d97706', 2.2);
      ctx.textAlign = 'left';
      ctx.font = `900 12px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.fillText(cfg.name, mx + 52, ry + 18);
      ctx.font = `600 9.8px ${FONT_STACK}`;
      ctx.fillStyle = '#7c4d25';
      ctx.fillText(cfg.desc, mx + 52, ry + 34, mw - 74);
    });

    const btnY = my + mh - 46;
    const py = draw3DButton(ctx, mx + 24, btnY, mw - 48, 34, {
      radius: 11,
      topColor: '#fbbf24',
      bottomColor: '#f59e0b',
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#78350f',
      lipDepth: 2.5,
      gloss: true,
    });
    drawOutlinedText(ctx, '继续挖掘', W / 2, py + 17, {
      font: `800 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#78350f',
      lineWidth: 2.4,
    });
    hits.add(mx + 24, btnY, mw - 48, 37, () => {
      soundFX.playClick();
      this.showRelicBeltModal = false;
    });
  }

  _renderRelicDraftModal(ctx, W, H, hits, topY, botBase) {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.84)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const { mx, my, mw, mh } = computeModalBox(W, H, 348, 412, {
      minMarginX: 14,
      minTop: topY,
      maxBot: botBase,
    });

    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    // Altar Hero Crest
    const altarImg = getMineArt(GAME_IMAGES.mineRelicAltar);
    const crestY = my + 14;
    const crestS = 54;
    if (altarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(W / 2 - crestS / 2, crestY, crestS, crestS, 12);
      ctx.clip();
      drawCoverImage(ctx, altarImg, W / 2 - crestS / 2, crestY, crestS, crestS, 1.12);
      ctx.restore();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(W / 2 - crestS / 2, crestY, crestS, crestS, 12);
      ctx.stroke();
    }

    ctx.font = `900 17px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('发现古代矿工圣物祭坛', W / 2, my + 86);

    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    ctx.fillText('任选 1 件圣物加持本次地脉掘进', W / 2, my + 104);

    const cardH = 84;
    const gap = 10;
    this.relicDraftChoices.forEach((relic, i) => {
      const cy = my + 118 + i * (cardH + gap);
      const cx = mx + 14;
      const cw = mw - 28;
      ctx.fillStyle = '#faeed6';
      ctx.strokeStyle = relic.accentColor || '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, cardH, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2b180c';
      ctx.strokeStyle = relic.accentColor || '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx + 12, cy + 20, 44, 44, 11);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(ctx, 'star', cx + 34, cy + 42, 22, relic.accentColor || '#fde047', 2.4);

      ctx.textAlign = 'left';
      ctx.font = `900 14px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.fillText(relic.name, cx + 66, cy + 32);

      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#7c4d25';
      const descLines = wrapLines(ctx, relic.desc, cw - 82);
      descLines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, cx + 66, cy + 50 + li * 15));

      hits.add(cx, cy, cw, cardH, () => this._pickRelic(relic));
    });
  }

  _renderPauseModal(ctx, W, H, hits, topY, botBase) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const { mx, my, mw, mh } = computeModalBox(W, H, 312, 240, {
      minMarginX: 16,
      minTop: topY,
      maxBot: botBase,
    });
    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.font = `900 19px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('矿脉探索暂停中', W / 2, my + 34);

    ctx.font = `700 11.5px ${FONT_NUM}`;
    ctx.fillStyle = '#7c4d25';
    ctx.fillText(`${this.tier.name} · B${this.floor}F · 能量 ${this.energy}/${this.maxEnergy}`, W / 2, my + 56);

    const btns = [
      { label: '继续挖掘', icon: 'play', top: '#fbbf24', bot: '#f59e0b', stroke: '#78350f', act: () => { this.paused = false; } },
      { label: '安全撤离带回材料', icon: 'home', top: '#4ade80', bot: '#16a34a', stroke: '#14532d', act: () => { this.paused = false; this._finishRun(true); } },
      { label: '直接返回家园', icon: 'arrowLeft', top: '#fb7185', bot: '#e11d48', stroke: '#4c0519', act: () => this.onExitToLobby() },
    ];
    btns.forEach((b, idx) => {
      const by = my + 78 + idx * 48;
      const py = draw3DButton(ctx, mx + 20, by, mw - 40, 40, {
        radius: 12,
        topColor: b.top,
        bottomColor: b.bot,
        borderColor: '#4a2b13',
        borderWidth: 2.2,
        lipColor: '#4a2b13',
        lipDepth: 3,
        gloss: true,
      });
      drawVectorIcon(ctx, b.icon, W / 2 - 58, py + 20, 15, '#ffffff', 2.4);
      drawOutlinedText(ctx, b.label, W / 2 + 8, py + 20.5, {
        font: `800 13px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: b.stroke,
        lineWidth: 2.6,
      });
      hits.add(mx + 20, by, mw - 40, 43, () => {
        soundFX.playClick();
        b.act();
      });
    });
  }

  _renderSettlementModal(ctx, W, H, hits, topY, botBase) {
    const res = this.endResult;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const tierOrder = { gold: 0, purple: 1, blue: 2, green: 3 };
    const matEntries = Object.entries(res.materialDrops || {})
      .filter(([, amt]) => Number(amt) > 0)
      .sort((a, b) => (tierOrder[a[0]] ?? 9) - (tierOrder[b[0]] ?? 9));
    const matRows = Math.max(1, Math.ceil(matEntries.length / 4));
    const desiredH = 290 + matRows * 60;

    const { mx, my, mw, mh } = computeModalBox(W, H, 336, desiredH, {
      minMarginX: 12,
      minTop: topY,
      maxBot: botBase,
    });
    const cx = W / 2;

    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    // Illustrated Banner Header
    const headH = 82;
    const bannerImg = getMineArt(GAME_IMAGES.mineModalBanner);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mx + 12, my + 12, mw - 24, headH, 13);
    ctx.clip();
    if (bannerImg) {
      drawCoverImage(ctx, bannerImg, mx + 12, my + 12, mw - 24, headH, 1.04);
      ctx.fillStyle = res.safeExtract ? 'rgba(28, 18, 10, 0.62)' : 'rgba(56, 14, 18, 0.7)';
      ctx.fillRect(mx + 12, my + 12, mw - 24, headH);
    } else {
      ctx.fillStyle = res.safeExtract ? '#3d2312' : '#431b1b';
      ctx.fillRect(mx + 12, my + 12, mw - 24, headH);
    }
    ctx.restore();

    ctx.strokeStyle = res.safeExtract ? '#d97706' : '#fb7185';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx + 12, my + 12, mw - 24, headH, 13);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 10.5px ${FONT_STACK}`;
    ctx.fillStyle = '#fde68a';
    ctx.fillText(
      res.isNewRecord ? '打破最深下潜纪录' : res.safeExtract ? '满载安全撤离' : '能量耗尽 · 紧急弹射',
      cx,
      my + 29
    );
    drawOutlinedText(ctx, res.safeExtract ? '晶脉采掘满载而归' : '紧急撤离保存矿石', cx, my + 53, {
      font: `900 19px ${FONT_STACK}`,
      fill: res.safeExtract ? '#fcd34d' : '#fda4af',
      stroke: '#1c1008',
      lineWidth: 3.2,
    });
    ctx.font = `700 10px ${FONT_NUM}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(
      `${this.pickaxeCfg.name} · ${res.mineTierName} · 最深 B${res.maxFloorReached}F · 破岩 ${res.kills}`,
      cx,
      my + 76
    );
    if ((res.gemsEarned || 0) > 0) {
      ctx.font = `900 11px ${FONT_NUM}`;
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(`稀有矿藏 · 钻石 +${res.gemsEarned}`, cx, my + 92);
    }

    // Coins + Exploration Points cards
    const rwY = my + 102;
    const rwW = (mw - 38) / 2;
    [
      { label: '金币', val: `+${res.coinsEarned}`, col: '#c2410c', x: mx + 14, icon: 'coin' },
      { label: '勘探点', val: `+${res.pointsEarned}`, col: '#0369a1', x: mx + 14 + rwW + 10, icon: 'compass' },
    ].forEach((rw) => {
      ctx.fillStyle = '#faeed6';
      ctx.strokeStyle = '#dfc39b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(rw.x, rwY, rwW, 42, 12);
      ctx.fill();
      ctx.stroke();
      if (rw.icon === 'coin') drawResourceIcon(ctx, 'coin', rw.x + 22, rwY + 21, 20);
      else drawVectorIcon(ctx, 'compass', rw.x + 22, rwY + 21, 18, '#0284c7', 2.2);
      ctx.font = `800 14px ${FONT_NUM}`;
      ctx.fillStyle = rw.col;
      ctx.textAlign = 'left';
      ctx.fillText(`${rw.label} ${rw.val}`, rw.x + 38, rwY + 21.5);
    });

    // Materials Grid
    const boxY = rwY + 50;
    const boxH = 38 + matRows * 60;
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#b78958';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx + 14, boxY, mw - 28, boxH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.font = `900 11.5px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('收获强化材料', mx + 24, boxY + 20);

    const rarityMap = { green: 'common', blue: 'uncommon', purple: 'epic', gold: 'rare' };
    const cardSize = 52;
    const gridX = mx + 24;
    matEntries.forEach(([tier, amt], idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const bx = gridX + col * (cardSize + 8);
      const by = boxY + 32 + row * (cardSize + 8);
      const [topC, midC, botC] = getRarityColors(rarityMap[tier] || 'common', true);
      const grad = ctx.createLinearGradient(bx, by, bx, by + cardSize);
      grad.addColorStop(0, topC);
      grad.addColorStop(0.5, midC);
      grad.addColorStop(1, botC);
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, cardSize, cardSize, 12);
      ctx.fill();
      ctx.stroke();
      drawMaterialIcon(ctx, tier, bx + cardSize / 2, by + cardSize / 2 - 2, 34);
      ctx.save();
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.textAlign = 'right';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#133942';
      ctx.strokeText(`×${amt}`, bx + cardSize - 4, by + cardSize - 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`×${amt}`, bx + cardSize - 4, by + cardSize - 6);
      ctx.restore();
    });

    // Bottom button: 返回家园
    const btnY = my + mh - 54;
    const fullW = mw - 40;
    const py = draw3DButton(ctx, mx + 20, btnY, fullW, 40, {
      radius: 12,
      topColor: '#fbbf24',
      bottomColor: '#f59e0b',
      borderColor: '#4a2b13',
      borderWidth: 2.2,
      lipColor: '#78350f',
      lipDepth: 3,
      gloss: true,
    });
    drawOutlinedText(ctx, '返回家园', mx + 20 + fullW / 2, py + 20.5, {
      font: `800 13.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#78350f',
      lineWidth: 2.8,
    });
    hits.add(mx + 20, btnY, fullW, 43, () => {
      soundFX.playClick();
      this.onExitToLobby();
    });
  }
}

export { MineExpeditionScreen };
