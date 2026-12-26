import {
  GAME_IMAGES,
  HERO_CLASSES,
  MATERIAL_TIERS,
  MATERIAL_TIER_ORDER,
  MINE_ACTIVITY_TIERS,
  MINE_RELICS,
  MINE_STAMINA_COST,
  MINE_TOOLS,
  MINE_TOOL_ORDER,
  NPCS,
  createMineMonsterEncounter,
  getDailyMineQuotaStatus,
  getHeroActiveLoadout,
  getHeroCombatStats,
  getMineToolUpgradeCost,
  getNextPickaxeTierConfig,
  getPickaxeTierConfig,
} from '../data/gameData';
import { createCanvasElement, getTodayKey } from '../utils/adapter';
import { soundFX } from '../utils/sound';
import { spendBattleStamina } from '../utils/staminaSystem';
import {
  getFlashSprite,
  getHeroClassAvatarImage,
  getHeroClassChibiImage,
  getHeroIcon,
  getImage,
  getNpcHeadIcon,
  getNpcIcon,
  getSprite,
  preloadAsset,
} from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  computeModalBox,
  drawActivityActionButton,
  drawActivityHudBanner,
  drawActivityModalFrame,
  drawActivityPanel,
  drawCoverImage,
  drawMaterialIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawVectorIcon,
  getActivityTheme,
  makeLinearGradient,
  wrapLines,
} from '../utils/canvasUi';
import {
  clampToWalkablePolygons,
  drawClampedChatterBubble,
  pickRandomWalkablePoint,
} from '../utils/walkableArea';

const SHAFT_COLS = 5;
const SHAFT_MAX_ROWS = 48; // 8 strata levels × 6 rows deep per descent!
const ROWS_PER_FLOOR = 6;
const MINE_GEM_DROP_CHANCE = 0.004;

const ORE_COLOR_MAP = {
  green: '#4ade80',
  blue: '#38bdf8',
  purple: '#c084fc',
  gold: '#fbbf24',
  coin: '#facc15',
  gem: '#a5f3fc',
  energy: '#22d3ee',
};

// Surface walkable polygons in map percentage space (hero feet offset ~+2.2%, visitor ~+1.9%).
// Pit opening spans roughly x: 34..66; keep grass patrols strictly outside the dark shaft hole.
const MINE_LEFT_LAWN = [
  [10, 24.4],
  [32, 24.4],
  [32, 26.8],
  [10, 26.8],
];
const MINE_RIGHT_LAWN = [
  [68, 24.4],
  [90, 24.4],
  [90, 26.8],
  [68, 26.8],
];
const MINE_SURFACE_ZONES = [MINE_LEFT_LAWN, MINE_RIGHT_LAWN];
const MINE_BRIDGE_Y = 27.2;

const LANDMARKS = [
  {
    id: 'forge',
    name: '矿具锻坊',
    tag: '升阶装备',
    xPct: 16,
    yPct: 20,
    standXPct: 24,
    standYPct: 25.4,
    accent: '#fb923c',
    icon: 'hammer',
  },
  {
    id: 'lift',
    name: '竖井升降梯',
    tag: '下井掘进',
    xPct: 50,
    yPct: 21,
    standXPct: 31,
    standYPct: 25.6,
    accent: '#4ade80',
    icon: 'compass',
  },
  {
    id: 'camp',
    name: '营火仓库',
    tag: '矿藏清点',
    xPct: 82,
    yPct: 22,
    standXPct: 72,
    standYPct: 25.4,
    accent: '#facc15',
    icon: 'flame',
  },
];

const requestedArtPaths = new Set();

function getArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img && !requestedArtPaths.has(path)) {
    requestedArtPaths.add(path);
    preloadAsset(path).then((loaded) => {
      if (!loaded) requestedArtPaths.delete(path);
    }).catch(() => {
      requestedArtPaths.delete(path);
    });
  }
  return img;
}

function pickWeightedTier(tierCfg, floorNum, radarLv, pickaxeCfg) {
  const rawPool = (tierCfg && tierCfg.dropPool) || [{ tier: 'green', min: 1, max: 2, weight: 100 }];
  const caps = (pickaxeCfg && pickaxeCfg.dropCaps) || null;
  const filteredPool = caps ? rawPool.filter((e) => (caps[e.tier] || 0) > 0) : rawPool;
  const pool = filteredPool.length > 0 ? filteredPool : [{ tier: 'green', min: 1, max: 2, weight: 100 }];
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

class MineVerticalMapScreen {
  constructor(save, onUpdateSave, onExitToHomeland) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onExitToHomeland = onExitToHomeland;
    this.animTime = 0;
    this.toastMsg = null;
    this.toastTimer = 0;

    // On-map surface stations & active vertical digging run (ZERO popup modals!)
    this.activeStation = null; // null | 'forge' | 'lift' | 'camp'
    this.selectedTierId = (save && save.mineActivitySelectedTier) || 1;
    this.digRun = null;
    this.extractSummary = null;

    this.pan = {
      x: 0,
      y: 0,
      zoom: 1,
      zoomFloor: 0.65,
      baseMapW: 540,
      baseMapH: 720,
      totalWorldH: 720,
      viewW: 390,
      viewH: 780,
      initialized: false,
      zoomDefaulted: false,
    };

    this.heroPos = {
      xPct: 30,
      yPct: 25.6,
      targetX: 30,
      targetY: 25.6,
      waypoints: [],
      facing: 1,
      walking: false,
      pendingAction: null,
      rippleTimer: 0,
      rippleX: 30,
      rippleY: 25.6,
      swingTimer: 0,
    };

    this.visitors = this._buildVisitors();
    this.floaters = [];
    this.sparks = [];
    this.shockRings = [];
    this.flyLoot = [];
    this.hudSlots = {};
    this.hudPulse = { green: 0, blue: 0, purple: 0, gold: 0, coin: 0, gem: 0, energy: 0 };
    this._tileTexCache = new Map();
    this._bakedTileCache = new Map();
    this.viewportW = 390;
    this.viewportH = 780;

    [
      GAME_IMAGES.mineVerticalMap,
      GAME_IMAGES.mineCavernBackdrop,
      GAME_IMAGES.mineTileSoil,
      GAME_IMAGES.mineTileStone,
      GAME_IMAGES.mineTileIronstone,
      GAME_IMAGES.mineTileObsidian,
      GAME_IMAGES.mineTileBedrock,
      GAME_IMAGES.mineCrackOverlay,
      GAME_IMAGES.mineRelicAltar,
      GAME_IMAGES.mineMobMole,
      GAME_IMAGES.mineMobSpore,
      GAME_IMAGES.mineMobCrystal,
      GAME_IMAGES.mineMobGolem,
      GAME_IMAGES.activityModalMine,
    ].forEach((p) => getArt(p));
  }

  get todayKey() {
    return getTodayKey();
  }

  setSave(nextSave) {
    this.save = nextSave;
  }

  setViewport(w, h) {
    this.viewportW = w;
    this.viewportH = h;
  }

  showToast(msg) {
    this.toastMsg = msg;
    this.toastTimer = 2.6;
  }

  hasBlockingModal() {
    return Boolean(
      this.extractSummary ||
        (!this.digRun && Boolean(this.activeStation)) ||
        (this.digRun &&
          (this.digRun.battleModal ||
            this.digRun.relicDraftChoices ||
            this.digRun.exhaustModal ||
            this.digRun.exhaustPendingTimer > 0))
    );
  }

  handleBack() {
    if (this.extractSummary) {
      this.extractSummary = null;
      return true;
    }
    if (this.digRun) {
      if (this.digRun.battleModal) {
        if (this.digRun.battleModal.resolved) {
          this._finishBattleModal();
        }
        return true;
      }
      if (this.digRun.exhaustModal) {
        this._extractShaftRun('矿灯能量耗尽，安全升井结算全部收获！');
        return true;
      }
      if (this.digRun.relicDraftChoices) {
        this.digRun.relicDraftChoices = null;
        if (this.digRun.energy <= 0) {
          this._beginEnergyExhaustion(0.35);
        }
        return true;
      }
      this._extractShaftRun('已乘坐升降篮安全撤离，矿石与积分全部入库！');
      return true;
    }
    if (this.activeStation) {
      this.activeStation = null;
      return true;
    }
    return false;
  }

  _buildVisitors() {
    const unlocked = Array.isArray(this.save?.unlockedNpcs) ? this.save.unlockedNpcs : [];
    const pool = unlocked.filter((id) => id in NPCS).slice(0, 2);
    return pool.map((id, i) => {
      const side = i === 0 ? 'left' : 'right';
      const sx = side === 'left' ? 20 : 79;
      const sy = 25.6;
      return {
        id,
        side,
        xPct: sx,
        yPct: sy,
        tx: side === 'left' ? 28 : 72,
        ty: 25.8,
        wait: 1.5 + i * 2,
        chatterTimer: 3 + i * 4.5,
        chatter: '',
      };
    });
  }

  _getTeamCombat() {
    const classId = (this.save && this.save.activeHeroClass) || 'gun';
    const heroLv = (this.save && this.save.heroCharacterLevels && this.save.heroCharacterLevels[classId]) || 1;
    const heroBt =
      (this.save && this.save.heroCharacterBreakthroughs && this.save.heroCharacterBreakthroughs[classId]) || 0;
    return getHeroCombatStats(
      classId,
      heroLv,
      heroBt,
      getHeroActiveLoadout(this.save || {}),
      (this.save && this.save.heroLevels) || {},
      (this.save && this.save.weaponBreakthroughs) || {},
      this.save
    );
  }

  _emitWorldSparks(wx, wy, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 40 + Math.random() * 65;
      this.sparks.push({
        wx,
        wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        color,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  }

  _getShaftLayout() {
    const zoom = this.pan.zoom || 1;
    const mapW = Math.round((this.pan.baseMapW || 540) * zoom);
    const mapH = Math.round((this.pan.baseMapH || 720) * zoom);
    const tileSz = Math.round((mapW * 0.35) / SHAFT_COLS);
    const shaftStartY = Math.round(mapH * 0.32);
    const shaftW = tileSz * SHAFT_COLS;
    const shaftRelX = Math.round((mapW - shaftW) / 2);
    return {
      ox: this.pan.x,
      oy: this.pan.y,
      mapW,
      mapH,
      tileSz,
      shaftStartY,
      shaftW,
      shaftRelX,
      shaftX: this.pan.x + shaftRelX,
      startY: this.pan.y + shaftStartY,
    };
  }

  _getTileWorldCenter(r, c) {
    const { tileSz, shaftStartY, shaftRelX } = this._getShaftLayout();
    return {
      wx: shaftRelX + c * tileSz + tileSz / 2,
      wy: shaftStartY + r * tileSz + tileSz / 2,
      tileSz,
    };
  }

  _addWorldFloater(wx, wy, text, color = '#fde68a', scale = 1.05) {
    if (this.floaters.length > 26) this.floaters.shift();
    this.floaters.push({ wx, wy, text, color, life: 0.95, dur: 0.95, scale });
  }

  _spawnShockRing(wx, wy, color = '#22d3ee', maxR = 46) {
    this.shockRings.push({ wx, wy, color, maxR, life: 0.48, dur: 0.48 });
  }

  _spawnFlyLootScreen(sx, sy, key, count = 1) {
    const dst = this.hudSlots[key];
    if (!dst) return;
    const total = Math.max(1, Math.min(4, count));
    for (let i = 0; i < total; i++) {
      const jitterX = (Math.random() - 0.5) * 18;
      const jitterY = (Math.random() - 0.5) * 12;
      this.flyLoot.push({
        sx: sx + jitterX,
        sy: sy + jitterY,
        tx: dst.x,
        ty: dst.y,
        cx: (sx + dst.x) / 2 + (Math.random() - 0.5) * 76,
        cy: Math.min(sy, dst.y) - 42 - Math.random() * 24,
        t: -i * 0.055,
        dur: 0.46 + i * 0.04,
        key,
        color: ORE_COLOR_MAP[key] || '#fde047',
      });
    }
  }

  _spawnFlyLootFromTile(r, c, key, count = 1) {
    const { wx, wy } = this._getTileWorldCenter(r, c);
    this._spawnFlyLootScreen(this.pan.x + wx, this.pan.y + wy, key, count);
  }

  _calcWinRate(monsterPower) {
    const combat = this._getTeamCombat();
    const power = (this.digRun && this.digRun.teamPower) || combat.combatPower || 1000;
    const ratio = power / Math.max(1, monsterPower || 100);
    return Math.round(Math.max(12, Math.min(96, 50 + (ratio - 1) * 65)));
  }

  _startBattleModal(r, c, enc) {
    const run = this.digRun;
    if (!run || run.battleModal) return;
    const winRate = this._calcWinRate(enc.power);
    const victory = Math.random() * 100 < winRate;
    const heroEndHp = victory ? Math.max(0.24, Math.min(0.84, winRate / 115)) : 0;
    const mobEndHp = victory ? 0 : Math.max(0.16, Math.min(0.56, (100 - winRate) / 110));
    const dmgScale = Math.max(40, Math.round(run.teamPower * 0.44));
    const mobDmgScale = Math.max(30, Math.round(enc.power * 0.36));

    const beats = [
      {
        t: 0.36,
        attacker: 'hero',
        crit: false,
        dmg: Math.round(dmgScale * (0.9 + Math.random() * 0.22)),
        heroHp: 1,
        mobHp: 1 - (1 - mobEndHp) * 0.32,
        fired: false,
      },
      {
        t: 0.82,
        attacker: 'mob',
        crit: false,
        dmg: Math.round(mobDmgScale * (0.85 + Math.random() * 0.22)),
        heroHp: 1 - (1 - heroEndHp) * 0.44,
        mobHp: 1 - (1 - mobEndHp) * 0.32,
        fired: false,
      },
      {
        t: 1.30,
        attacker: 'hero',
        crit: victory,
        dmg: Math.round(dmgScale * (victory ? 1.55 : 0.96)),
        heroHp: 1 - (1 - heroEndHp) * 0.44,
        mobHp: 1 - (1 - mobEndHp) * 0.72,
        fired: false,
      },
      {
        t: 1.80,
        attacker: victory ? 'hero' : 'mob',
        crit: true,
        dmg: victory ? Math.round(dmgScale * 1.95) : Math.round(mobDmgScale * 1.85),
        heroHp: heroEndHp,
        mobHp: mobEndHp,
        fired: false,
      },
    ];

    soundFX.playBossWarning?.() || soundFX.playPop?.() || soundFX.playClick();
    run.battleModal = {
      r,
      c,
      encounter: enc,
      winRate,
      victory,
      t: 0,
      battleDur: 2.15,
      totalDur: 3.75,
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
      lootTier: enc.dropTier || 'green',
      lootAmt: 0,
      energyLost: 0,
    };
  }

  _resolveBattleModal(b) {
    const run = this.digRun;
    if (!run || !b || b.resolved) return;
    b.resolved = true;
    const enc = b.encounter;
    if (b.victory) {
      const matTier = enc.dropTier || 'green';
      const baseAmt = Math.max(1, enc.dropAmount || 1);
      const bonus = this._hasRelic('greed_pick') ? 1 : 0;
      this._awardMat(matTier, baseAmt);
      b.lootTier = matTier;
      b.lootAmt = baseAmt + bonus;
      run.coinsEarned += enc.rewardCoins || 14;
      run.pointsEarned += enc.rewardPoints || 3;
      soundFX.playChestUnlock?.() || soundFX.playClick();
    } else {
      const loss = Math.max(1, enc.energyPenalty || 6);
      b.energyLost = loss;
      run.energy = Math.max(0, run.energy - loss);
      soundFX.playDefeat?.() || soundFX.playDamage?.() || soundFX.playClick();
    }
  }

  _finishBattleModal() {
    const run = this.digRun;
    if (!run || !run.battleModal) return;
    const b = run.battleModal;
    if (!b.resolved) this._resolveBattleModal(b);
    run.battleModal = null;

    const enc = b.encounter;
    const cx = (this.viewportW || 390) / 2;
    const cy = (this.viewportH || 780) * 0.44;
    const { wx, wy } = this._getTileWorldCenter(b.r, b.c);

    if (b.victory) {
      this._spawnFlyLootScreen(cx - 18, cy, b.lootTier || 'green', 2);
      this._spawnFlyLootScreen(cx + 18, cy, 'coin', 2);
      this._addWorldFloater(wx, wy - 8, `击败 ${enc.name}！+${enc.rewardCoins}金`, '#86efac', 1.12);
      this.showToast(`击败【${enc.displayName}】！金币+${enc.rewardCoins} · 材料+${b.lootAmt}`);
    } else {
      this._spawnShockRing(wx, wy, '#fb7185', 42);
      this._addWorldFloater(wx, wy - 8, `撤退 -${b.energyLost} 能量`, '#fda4af', 1.12);
      this.showToast(`不敌【${enc.displayName}】，紧急撤退损失 ${b.energyLost} 点能量`);
      if (run.energy <= 0) {
        this._beginEnergyExhaustion(0.9);
      }
    }
  }

  _focusSurface(xPct, yPct, minZoom = 0.85) {
    const W = this.pan.viewW || this.viewportW || 390;
    const H = this.pan.viewH || this.viewportH || 780;
    const nextZoom = Math.max(this.pan.zoomFloor || 0.65, Math.min(1, Math.max(this.pan.zoom, minZoom)));
    this.pan.zoom = nextZoom;
    const mapW = Math.round(this.pan.baseMapW * nextZoom);
    const mapH = Math.round(this.pan.baseMapH * nextZoom);
    const totalH = this.digRun ? Math.max(mapH, this.pan.totalWorldH || mapH) : mapH;
    const minX = W - mapW;
    const minY = H - totalH;
    this.pan.x = Math.max(minX, Math.min(0, Math.round(W / 2 - (xPct / 100) * mapW)));
    this.pan.y = Math.max(minY, Math.min(0, Math.round(H / 2 - (yPct / 100) * mapH)));
  }

  _walkHeroTo(xPct, yPct, pendingAction = null) {
    const clamped = clampToWalkablePolygons(xPct, yPct, MINE_SURFACE_ZONES);
    const destX = clamped.x;
    const destY = clamped.y;
    const curX = this.heroPos.xPct;
    const waypoints = [];
    // When crossing between left and right grass lawns, walk across the timber crossbeam bridge.
    if (curX <= 33 && destX >= 67) {
      waypoints.push({ x: 31.5, y: MINE_BRIDGE_Y }, { x: 68.5, y: MINE_BRIDGE_Y });
    } else if (curX >= 67 && destX <= 33) {
      waypoints.push({ x: 68.5, y: MINE_BRIDGE_Y }, { x: 31.5, y: MINE_BRIDGE_Y });
    }
    waypoints.push({ x: destX, y: destY });
    const first = waypoints.shift();
    this.heroPos.waypoints = waypoints;
    this.heroPos.targetX = first.x;
    this.heroPos.targetY = first.y;
    if (Math.abs(this.heroPos.targetX - curX) > 0.5) {
      this.heroPos.facing = this.heroPos.targetX >= curX ? 1 : -1;
    }
    this.heroPos.walking = true;
    this.heroPos.pendingAction = pendingAction;
    this.heroPos.rippleX = destX;
    this.heroPos.rippleY = destY;
    this.heroPos.rippleTimer = 0.65;
  }

  _upgradePickaxe() {
    const curTier = (this.save && this.save.minePickaxeTier) || 1;
    const nextCfg = getNextPickaxeTierConfig(curTier);
    if (!nextCfg) {
      this.showToast('当前主力矿具已锻造至最高神阶！');
      return;
    }
    const cores = (this.save && this.save.mineBossCores) || {};
    const coreId = nextCfg.unlockBossCoreId;
    const coreName = nextCfg.unlockBossCoreName || '首领核心';
    if (coreId && (cores[coreId] || 0) < 1) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`缺少「${coreName}」· 通关第 ${nextCfg.unlockBossStage} 关 Boss 后自动掉落！`);
      return;
    }
    const matTier = nextCfg.upgradeMatTier || 'green';
    const matAmt = nextCfg.upgradeMatAmount || 0;
    const haveMat = (this.save.materials && this.save.materials[matTier]) || 0;
    if (haveMat < matAmt) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`${(MATERIAL_TIERS[matTier] && MATERIAL_TIERS[matTier].shortName) || matTier}不足（需 ${matAmt}）`);
      return;
    }
    const ptsCost = nextCfg.upgradePoints || 0;
    if ((this.save.minePoints || 0) < ptsCost) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`矿脉点不足（需 ${ptsCost} 点）`);
      return;
    }
    soundFX.playChestUnlock?.() || soundFX.playClick();
    this.onUpdateSave((prev) => ({
      ...prev,
      minePickaxeTier: nextCfg.tier,
      minePoints: Math.max(0, (prev.minePoints || 0) - ptsCost),
      materials: {
        ...(prev.materials || {}),
        [matTier]: Math.max(0, ((prev.materials && prev.materials[matTier]) || 0) - matAmt),
      },
    }));
    this.showToast(`主力矿具升阶为「${nextCfg.name}」（每日配额提升至 ${nextCfg.dailyLimit} 次）！`);
  }

  _upgradeTool(toolId) {
    const cfg = MINE_TOOLS[toolId];
    const tools = (this.save && this.save.mineToolLevels) || { drill: 1, lamp: 1, radar: 1 };
    const lv = Math.max(1, tools[toolId] || 1);
    if (lv >= cfg.maxLevel) {
      this.showToast(`「${cfg.name}」已满级！`);
      return;
    }
    const cost = getMineToolUpgradeCost(toolId, lv);
    if ((this.save.minePoints || 0) < cost) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`矿脉点不足（需 ${cost} 点）`);
      return;
    }
    soundFX.playUpgrade?.() || soundFX.playClick();
    this.onUpdateSave((prev) => ({
      ...prev,
      minePoints: Math.max(0, (prev.minePoints || 0) - cost),
      mineToolLevels: {
        ...(prev.mineToolLevels || { drill: 1, lamp: 1, radar: 1 }),
        [toolId]: lv + 1,
      },
    }));
    this.showToast(`「${cfg.name}」升至 Lv.${lv + 1}！`);
  }

  _startVerticalShaftRun(tier) {
    const today = this.todayKey;
    const quota = getDailyMineQuotaStatus(this.save, today);
    if (!quota.canEnter) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`今日采掘次数已满 (${quota.used}/${quota.limit})，明日再来！`);
      return;
    }
    const curGems = Number.isFinite(Number(this.save.gems)) ? Number(this.save.gems) : 0;
    if (quota.staminaCost > 0 && (this.save.stamina || 0) < quota.staminaCost) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`下井掘进需要 ${quota.staminaCost} 点体力！`);
      return;
    }
    if (quota.gemCost > 0 && curGems < quota.gemCost) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`下井掘进需要 ${quota.gemCost} 钻石！`);
      return;
    }

    this.onUpdateSave((prev) => {
      const sameDay = prev.dailyDate === today;
      const prevQuota = getDailyMineQuotaStatus(prev, today);
      const nextBase = prevQuota.staminaCost > 0 ? spendBattleStamina(prev, prevQuota.staminaCost) : prev;
      const prevGems = Number.isFinite(Number(nextBase.gems)) ? Number(nextBase.gems) : 0;
      return {
        ...nextBase,
        gems: prevQuota.gemCost > 0 ? Math.max(0, prevGems - prevQuota.gemCost) : prevGems,
        dailyDate: today,
        mineDailyRunsUsed: (sameDay ? Math.max(0, prev.mineDailyRunsUsed || 0) : 0) + 1,
        mineActivityGuidePending: false,
        mineActivitySelectedTier: tier.id,
      };
    });

    const tools = (this.save && this.save.mineToolLevels) || { drill: 1, lamp: 1, radar: 1 };
    const drillLv = Math.max(1, tools.drill || 1);
    const lampLv = Math.max(1, tools.lamp || 1);
    const radarLv = Math.max(1, tools.radar || 1);
    const pickaxeCfg = getPickaxeTierConfig(this.save && this.save.minePickaxeTier);
    const maxEnergy = 46 + (lampLv - 1) * 7 + (tier.id - 1) * 6;
    const startFloor = tier.startFloor || 1;

    // Build deep continuous vertical shaft grid!
    const grid = [];
    for (let r = 0; r < SHAFT_MAX_ROWS; r++) {
      const row = [];
      const floorAtRow = startFloor + Math.floor(r / ROWS_PER_FLOOR);
      for (let c = 0; c < SHAFT_COLS; c++) {
        const isEntry = r === 0 && c === 2;
        if (isEntry) {
          row.push({ r, c, kind: 'empty', dug: true, revealed: true, hp: 0, maxHp: 1, hitFlash: 0 });
          continue;
        }
        const roll = Math.random();
        let kind = 'soil';
        let hp = 1;
        let oreTier = null;
        let oreAmount = 0;

        if (r > 0 && roll < 0.24) {
          const drop = pickWeightedTier(tier, floorAtRow, radarLv, pickaxeCfg);
          kind = 'ore';
          oreTier = drop.tier;
          oreAmount = drop.amount;
          hp = oreTier === 'gold' ? 3 : oreTier === 'purple' ? 2 : 1;
        } else if (r >= 2 && roll < 0.34) {
          kind = 'monster';
          hp = 1;
        } else if (r >= 3 && roll < 0.40) {
          kind = Math.random() < 0.55 ? 'chest' : 'relic';
          hp = 2;
        } else if (r >= 2 && roll < 0.45) {
          kind = 'battery';
          hp = 1;
        } else if (r >= 4 && roll < 0.56) {
          kind = 'granite';
          hp = floorAtRow >= 10 ? 4 : floorAtRow >= 6 ? 3 : 2;
        } else if (r >= 1 && roll < 0.72) {
          kind = 'rock';
          hp = 2;
        }

        row.push({
          r,
          c,
          kind,
          hp,
          maxHp: hp,
          dug: false,
          revealed: r <= 2 || (radarLv >= 3 && r <= 3 + Math.floor(radarLv / 3) && Math.random() < 0.5),
          hitFlash: 0,
          oreTier,
          oreAmount,
        });
      }
      grid.push(row);
    }

    // Also pre-dig adjacent top pockets slightly on row 0 cols 1 & 3 as revealed soil so entry is obvious!
    grid[0][1].revealed = true;
    grid[0][3].revealed = true;
    grid[1][2].revealed = true;

    const combat = this._getTeamCombat();
    this.activeStation = null;
    this.extractSummary = null;
    this.digRun = {
      tier,
      drillLv,
      lampLv,
      radarLv,
      pickaxeCfg,
      teamPower: combat.combatPower,
      energy: maxEnergy,
      maxEnergy,
      grid,
      minerR: 0,
      minerC: 2,
      minerVisR: 0,
      minerVisC: 2,
      swingTargetR: 0,
      swingTargetC: 2,
      maxRowReached: 0,
      maxFloorReached: startFloor,
      coinsEarned: 0,
      gemsEarned: 0,
      pointsEarned: 0,
      materialDrops: { green: 0, blue: 0, purple: 0, gold: 0 },
      relics: [],
      relicDraftChoices: null,
      activeMonster: null,
      battleModal: null,
      exhaustPendingTimer: 0,
      exhaustModal: false,
      rechargesUsed: 0,
      maxRecharges: 2,
      lowWarn3: false,
      lowWarn1: false,
    };

    soundFX.playChestUnlock?.() || soundFX.playClick();
    this.pan.zoom = Math.max(this.pan.zoomFloor, 0.85);
    this._focusShaftOnRow(0);
    this.showToast(`乘升降梯深入「${tier.name}」！点击高亮相邻岩块垂直向下挖掘！`);
  }

  _focusShaftOnRow(row) {
    const W = this.pan.viewW || this.viewportW || 390;
    const H = this.pan.viewH || this.viewportH || 780;
    const zoom = this.pan.zoom;
    const mapW = Math.round(this.pan.baseMapW * zoom);
    const mapH = Math.round(this.pan.baseMapH * zoom);
    const tileSz = Math.round((mapW * 0.35) / SHAFT_COLS);
    const shaftStartY = Math.round(mapH * 0.32);
    const rowWorldY = shaftStartY + row * tileSz + tileSz * 0.5;
    const totalH = Math.max(mapH, shaftStartY + SHAFT_MAX_ROWS * tileSz + 110);
    this.pan.x = Math.round((W - mapW) / 2);
    this.pan.y = Math.max(H - totalH, Math.min(0, Math.round(H * 0.44 - rowWorldY)));
  }

  _isTileReachable(r, c) {
    const run = this.digRun;
    if (!run) return false;
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    return dirs.some(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= SHAFT_MAX_ROWS || nc < 0 || nc >= SHAFT_COLS) return false;
      return run.grid[nr][nc].dug;
    });
  }

  _hasRelic(id) {
    return Boolean(this.digRun && this.digRun.relics.includes(id));
  }

  _revealAround(r, c, rad = 1) {
    const run = this.digRun;
    if (!run) return;
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < SHAFT_MAX_ROWS && nc >= 0 && nc < SHAFT_COLS) {
          run.grid[nr][nc].revealed = true;
        }
      }
    }
  }

  _awardMat(tier, amount) {
    const run = this.digRun;
    if (!run) return;
    const bonus = this._hasRelic('greed_pick') ? 1 : 0;
    const caps = run.pickaxeCfg && run.pickaxeCfg.dropCaps;
    const safeTier = caps && !caps[tier] ? 'green' : tier;
    run.materialDrops[safeTier] = (run.materialDrops[safeTier] || 0) + amount + bonus;
  }

  _getAdjacentDugTile(r, c) {
    const run = this.digRun;
    if (!run) return null;
    const curCell = run.grid[run.minerR]?.[run.minerC];
    if (
      curCell &&
      curCell.dug &&
      Math.abs(run.minerR - r) + Math.abs(run.minerC - c) === 1
    ) {
      return { r: run.minerR, c: run.minerC };
    }
    const dirs = [
      [-1, 0],
      [0, -1],
      [0, 1],
      [1, 0],
    ];
    let best = null;
    let bestDist = Infinity;
    dirs.forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      const adj = run.grid[nr]?.[nc];
      if (adj && adj.dug) {
        const d = Math.abs(nr - run.minerR) + Math.abs(nc - run.minerC);
        if (d < bestDist) {
          bestDist = d;
          best = { r: nr, c: nc };
        }
      }
    });
    return best;
  }

  _beginEnergyExhaustion(delaySec = 0.95) {
    const run = this.digRun;
    if (!run || run.exhaustModal || run.exhaustPendingTimer > 0) return;
    if (run.energy > 0) return;
    if (run.battleModal || run.relicDraftChoices) return;
    run.exhaustPendingTimer = Math.max(0.15, delaySec);
    const { wx, wy, tileSz } = this._getTileWorldCenter(run.minerR, run.minerC);
    this._spawnShockRing(wx, wy, '#fb7185', tileSz * 1.4);
    this._addWorldFloater(wx, wy - 18, '矿灯能量耗尽', '#fda4af', 1.18);
    soundFX.playDamage?.() || soundFX.playClick();
  }

  _emergencyRechargeRun() {
    const run = this.digRun;
    if (!run) return;
    const cost = 20;
    const gain = 15;
    if ((run.rechargesUsed || 0) >= (run.maxRecharges || 2)) {
      this.showToast('本趟紧急充能次数已达上限');
      return;
    }
    if ((this.save.gems || 0) < cost) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`钻石不足（需要 ${cost} 钻石）`);
      return;
    }
    this.onUpdateSave((prev) => ({
      ...prev,
      gems: Math.max(0, (prev.gems || 0) - cost),
    }));
    run.rechargesUsed = (run.rechargesUsed || 0) + 1;
    run.energy = Math.min(run.maxEnergy, run.energy + gain);
    run.exhaustPendingTimer = 0;
    run.exhaustModal = false;
    run.lowWarn3 = run.energy <= 3;
    run.lowWarn1 = run.energy <= 1;
    const { wx, wy, tileSz } = this._getTileWorldCenter(run.minerR, run.minerC);
    this._spawnShockRing(wx, wy, '#22d3ee', tileSz * 1.65);
    this._emitWorldSparks(wx, wy, '#22d3ee', 20);
    this._emitWorldSparks(wx, wy, '#4ade80', 10);
    this._addWorldFloater(wx, wy - 18, `紧急充能 +${gain}!`, '#67e8f9', 1.24);
    this._spawnFlyLootFromTile(run.minerR, run.minerC, 'energy', 3);
    soundFX.playGateBuff?.() || soundFX.playChestUnlock?.() || soundFX.playClick();
    this.showToast(`矿灯紧急充能 +${gain} 能量！继续深入掘进！`);
  }

  _hitTile(r, c, freeHit = false) {
    const run = this.digRun;
    if (
      !run ||
      run.activeMonster ||
      run.battleModal ||
      run.relicDraftChoices ||
      run.exhaustModal ||
      (run.exhaustPendingTimer > 0 && !freeHit)
    ) {
      return;
    }
    const cell = run.grid[r]?.[c];
    if (!cell || cell.dug) return;

    if (!freeHit) {
      if (run.energy <= 0) {
        this._beginEnergyExhaustion(0.2);
        return;
      }
      const saveEnergy = this._hasRelic('free_swing') && Math.random() < 0.3;
      if (!saveEnergy) {
        run.energy = Math.max(0, run.energy - 1);
      }
      const { wx: mwx, wy: mwy } = this._getTileWorldCenter(run.minerR, run.minerC);
      if (run.energy === 3 && !run.lowWarn3) {
        run.lowWarn3 = true;
        this._addWorldFloater(mwx, mwy - 22, '剩余 3 点能量！', '#fde047', 1.12);
        this.showToast('矿灯电量偏低（剩 3 点），准备收尾升井');
      } else if (run.energy === 1 && !run.lowWarn1) {
        run.lowWarn1 = true;
        this._addWorldFloater(mwx, mwy - 22, '最后 1 点能量！', '#fda4af', 1.16);
      }
      const stand = this._getAdjacentDugTile(r, c);
      if (stand) {
        run.minerR = stand.r;
        run.minerC = stand.c;
      }
      run.swingTargetR = r;
      run.swingTargetC = c;
      this.heroPos.swingTimer = 0.25;
    }

    let power = 1 + Math.floor((run.drillLv - 1) / 3);
    if (this._hasRelic('armor_breaker') && (cell.kind === 'granite' || cell.kind === 'chest')) {
      power *= 2;
    }
    cell.hp = Math.max(0, cell.hp - power);
    cell.hitFlash = 0.16;
    cell.revealed = true;
    soundFX.playClick();

    const { wx, wy, tileSz } = this._getTileWorldCenter(r, c);

    if (cell.hp > 0) {
      soundFX.playHit?.() || soundFX.playClick();
      this._emitWorldSparks(wx, wy, cell.kind === 'granite' ? '#cbd5e1' : '#d6b38b', 7);
      if (run.energy <= 0 && !freeHit) {
        this._beginEnergyExhaustion(0.95);
      }
      return;
    }

    // Tile broken open! Only now can the miner walk onto (r, c)!
    cell.dug = true;
    this._revealAround(r, c, 1);
    if (!freeHit) {
      run.minerR = r;
      run.minerC = c;
    }
    run.pointsEarned += 2;
    this._emitWorldSparks(wx, wy, cell.kind === 'granite' ? '#94a3b8' : '#b45309', 8);

    if (r > run.maxRowReached) {
      run.maxRowReached = r;
      const curFloor = (run.tier.startFloor || 1) + Math.floor(r / ROWS_PER_FLOOR);
      if (curFloor > run.maxFloorReached) {
        run.maxFloorReached = curFloor;
        this.showToast(`突破垂直深度 B${curFloor}F！高阶晶矿爆率提高！`);
      }
    }

    if (Math.random() < MINE_GEM_DROP_CHANCE) {
      run.gemsEarned += 1;
      this._emitWorldSparks(wx, wy, '#a5f3fc', 18);
      this._spawnShockRing(wx, wy, '#a5f3fc', tileSz * 1.3);
      this._addWorldFloater(wx, wy - 22, '稀有发现！钻石 +1', '#a5f3fc', 1.25);
      this._spawnFlyLootFromTile(r, c, 'gem', 2);
      soundFX.playChestUnlock?.() || soundFX.playClick();
    }

    const rowY = r;
    if (cell.kind === 'ore' && cell.oreTier) {
      const gainedAmt = (cell.oreAmount || 1) + (this._hasRelic('greed_pick') ? 1 : 0);
      this._awardMat(cell.oreTier, cell.oreAmount || 1);
      run.coinsEarned += 8;
      run.pointsEarned += 3;
      const cfg = MATERIAL_TIERS[cell.oreTier];
      const oreCol = ORE_COLOR_MAP[cell.oreTier] || '#fde047';
      this._emitWorldSparks(wx, wy, oreCol, 14);
      this._addWorldFloater(wx, wy - 8, `${cfg.shortName} +${gainedAmt}`, oreCol, 1.14);
      this._spawnFlyLootFromTile(r, c, cell.oreTier, Math.min(3, gainedAmt));
      this._spawnFlyLootFromTile(r, c, 'coin', 1);
      this.showToast(`采得 ${cfg.shortName} ×${gainedAmt}`);
      soundFX.playUpgrade?.() || soundFX.playClick();
      if (this._hasRelic('crystal_magnet')) {
        [[0, 1], [0, -1], [1, 0]].forEach(([dr, dc]) => {
          const adj = run.grid[r + dr]?.[c + dc];
          if (adj && !adj.dug && adj.kind === 'soil') {
            adj.dug = true;
            this._revealAround(r + dr, c + dc, 1);
          }
        });
      }
    } else if (cell.kind === 'battery') {
      run.energy = Math.min(run.maxEnergy, run.energy + 6);
      run.pointsEarned += 3;
      soundFX.playGateBuff?.() || soundFX.playChestUnlock?.() || soundFX.playClick();
      this._spawnShockRing(wx, wy, '#22d3ee', tileSz * 1.45);
      this._emitWorldSparks(wx, wy, '#22d3ee', 18);
      this._emitWorldSparks(wx, wy, '#4ade80', 8);
      this._addWorldFloater(wx, wy - 10, '+6 掘进能量!', '#67e8f9', 1.2);
      this._spawnFlyLootFromTile(r, c, 'energy', 2);
      this.showToast('拾获高能矿灯芯！掘进能量 +6！');
    } else if (cell.kind === 'chest') {
      const floorAt = (run.tier.startFloor || 1) + Math.floor(r / ROWS_PER_FLOOR);
      const drop = pickWeightedTier(run.tier, floorAt, run.radarLv + 2, run.pickaxeCfg);
      const chestMatAmt = drop.amount + 1 + (this._hasRelic('greed_pick') ? 1 : 0);
      this._awardMat(drop.tier, drop.amount + 1);
      run.coinsEarned += 28;
      run.pointsEarned += 6;
      const cfg = MATERIAL_TIERS[drop.tier];
      this._emitWorldSparks(wx, wy, '#fde047', 18);
      this._spawnShockRing(wx, wy, '#fde047', tileSz * 1.3);
      this._addWorldFloater(wx, wy - 10, `${cfg.shortName}+${chestMatAmt} · +28金`, '#fde047', 1.15);
      this._spawnFlyLootFromTile(r, c, drop.tier, 2);
      this._spawnFlyLootFromTile(r, c, 'coin', 2);
      soundFX.playChestUnlock?.() || soundFX.playClick();
      this.showToast(`开启地脉宝匣！得矿材、金币+28！`);
    } else if (cell.kind === 'relic') {
      const avail = MINE_RELICS.filter((rl) => !run.relics.includes(rl.id));
      if (avail.length > 0) {
        const shuffled = [...avail].sort(() => Math.random() - 0.5).slice(0, 3);
        run.relicDraftChoices = shuffled;
        this._emitWorldSparks(wx, wy, '#c084fc', 18);
        this._spawnShockRing(wx, wy, '#c084fc', tileSz * 1.35);
        soundFX.playChestUnlock?.() || soundFX.playClick();
        this.showToast('发掘矿洞圣物坛！点选 1 件圣物赋能本趟掘进！');
      } else {
        run.coinsEarned += 35;
        this._emitWorldSparks(wx, wy, '#fde047', 14);
        this._addWorldFloater(wx, wy - 8, '圣物余辉 +35金', '#fde047', 1.12);
        this._spawnFlyLootFromTile(r, c, 'coin', 2);
        this.showToast('圣物余辉：金币+35！');
      }
    } else if (cell.kind === 'monster') {
      const floorAt = (run.tier.startFloor || 1) + Math.floor(r / ROWS_PER_FLOOR);
      const enc = createMineMonsterEncounter(floorAt, false);
      this._emitWorldSparks(wx, wy, enc.accentColor || '#fb7185', 16);
      this._spawnShockRing(wx, wy, enc.accentColor || '#fb7185', tileSz * 1.35);
      this._startBattleModal(r, c, enc);
      this.showToast(`遭遇地穴【${enc.displayName}】· 进入自动迎战！`);
    }

    this._focusShaftOnRow(Math.min(SHAFT_MAX_ROWS - 3, rowY + 1));

    if (!run.activeMonster && !run.battleModal && !run.relicDraftChoices && run.energy <= 0 && !freeHit) {
      this._beginEnergyExhaustion(1.0);
    }
  }

  _extractShaftRun(reasonMsg) {
    const run = this.digRun;
    if (!run) return;
    const guaranteed = run.tier.guaranteedMaterials || {};
    const finalMats = { ...(run.materialDrops || {}) };
    MATERIAL_TIER_ORDER.forEach((m) => {
      if (guaranteed[m]) finalMats[m] = (finalMats[m] || 0) + Number(guaranteed[m] || 0);
    });
    const totalCoins = run.coinsEarned + (run.maxRowReached >= 4 ? run.tier.rewardCoins || 0 : 0);
    const totalPts = run.pointsEarned + Math.max(6, Math.floor(run.maxRowReached * 2));
    const prevDeepest = (this.save && this.save.mineDeepestFloor) || 0;
    const maxFloor = run.maxFloorReached || 1;
    const isNewRecord = maxFloor > prevDeepest;

    this.onUpdateSave((prev) => {
      const nextMats = { ...(prev.materials || { green: 0, blue: 0, purple: 0, gold: 0 }) };
      MATERIAL_TIER_ORDER.forEach((m) => {
        nextMats[m] = (nextMats[m] || 0) + Number(finalMats[m] || 0);
      });
      return {
        ...prev,
        coins: (prev.coins || 0) + totalCoins,
        gems: (prev.gems || 0) + (run.gemsEarned || 0),
        materials: nextMats,
        minePoints: (prev.minePoints || 0) + totalPts,
        mineDeepestFloor: Math.max(prev.mineDeepestFloor || 0, maxFloor),
        mineActivityClears: (prev.mineActivityClears || 0) + 1,
      };
    });

    this.extractSummary = {
      tier: run.tier,
      reasonMsg: reasonMsg || '已安全回到营地，收获全额入库！',
      maxFloor,
      isNewRecord,
      totalCoins,
      totalGems: run.gemsEarned || 0,
      totalPts,
      materials: finalMats,
      rechargesUsed: run.rechargesUsed || 0,
    };
    this.digRun = null;
    this.flyLoot = [];
    this.shockRings = [];
    this.activeStation = null;
    this.pan.zoom = Math.max(this.pan.zoomFloor, 0.84);
    this._focusSurface(50, 22, 0.84);
    soundFX.playChestUnlock?.() || soundFX.playClick();
  }

  update(dt) {
    const step = Math.min(0.1, Math.max(0.001, dt || 0.016));
    this.animTime += step;

    if (this.toastTimer > 0) {
      this.toastTimer -= step;
      if (this.toastTimer <= 0) this.toastMsg = null;
    }

    const hp = this.heroPos;
    if (hp.rippleTimer > 0) hp.rippleTimer = Math.max(0, hp.rippleTimer - step);
    if (hp.swingTimer > 0) hp.swingTimer = Math.max(0, hp.swingTimer - step);
    if (hp.walking && !this.digRun) {
      const dx = hp.targetX - hp.xPct;
      const dy = hp.targetY - hp.yPct;
      const dist = Math.hypot(dx, dy);
      const speed = 28 * step;
      if (dist <= speed || dist < 0.8) {
        hp.xPct = hp.targetX;
        hp.yPct = hp.targetY;
        if (Array.isArray(hp.waypoints) && hp.waypoints.length > 0) {
          const next = hp.waypoints.shift();
          hp.targetX = next.x;
          hp.targetY = next.y;
          if (Math.abs(hp.targetX - hp.xPct) > 0.5) {
            hp.facing = hp.targetX >= hp.xPct ? 1 : -1;
          }
        } else {
          hp.walking = false;
          const act = hp.pendingAction;
          hp.pendingAction = null;
          if (act) act();
        }
      } else {
        hp.xPct += (dx / dist) * speed;
        hp.yPct += (dy / dist) * speed;
      }
    }

    this.visitors.forEach((v) => {
      if (v.chatterTimer > 0) v.chatterTimer -= step;
      if (v.wait > 0) {
        v.wait -= step;
        if (v.wait <= 0) {
          const zones = v.side === 'right' ? [MINE_RIGHT_LAWN] : [MINE_LEFT_LAWN];
          const pt = pickRandomWalkablePoint(zones, {
            x: v.side === 'right' ? 79 : 20,
            y: 25.6,
          });
          v.tx = pt.x;
          v.ty = pt.y;
        }
      } else {
        const dx = v.tx - v.xPct;
        const dy = v.ty - v.yPct;
        const d = Math.hypot(dx, dy);
        if (d < 1.0) {
          v.wait = 2.4 + Math.random() * 3;
          const otherTalking = this.visitors.some((o) => o !== v && o.chatter && o.chatterTimer > 1.8);
          if (v.chatterTimer <= 0 && !otherTalking) {
            const tips = [
              '矿井垂直越往下挖，高等级星辉矿越多！',
              '去左边矿具锻坊升级矿灯和钻头吧！',
              '遇到地穴巨兽时记得快速点红光破绽！',
            ];
            v.chatter = tips[Math.floor(Math.random() * tips.length)];
            v.chatterTimer = 5.5;
          }
        } else {
          v.xPct += (dx / d) * step * 5;
          v.yPct += (dy / d) * step * 5;
        }
      }
    });

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= step;
      s.wx += s.vx * step;
      s.wy += s.vy * step;
      s.vy += 90 * step;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.shockRings.length - 1; i >= 0; i--) {
      this.shockRings[i].life -= step;
      if (this.shockRings[i].life <= 0) this.shockRings.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].life -= step;
      this.floaters[i].wy -= step * 28;
      if (this.floaters[i].life <= 0) this.floaters.splice(i, 1);
    }
    Object.keys(this.hudPulse).forEach((k) => {
      if (this.hudPulse[k] > 0) this.hudPulse[k] = Math.max(0, this.hudPulse[k] - step * 3.8);
    });
    for (let i = this.flyLoot.length - 1; i >= 0; i--) {
      const fl = this.flyLoot[i];
      fl.t += step;
      if (fl.t >= fl.dur) {
        this.hudPulse[fl.key] = 1;
        this.flyLoot.splice(i, 1);
      }
    }

    // Active Shaft Monster Auto-Battle Modal & Tile Flash
    const run = this.digRun;
    if (!run) return;
    if (typeof run.minerVisR !== 'number') run.minerVisR = run.minerR;
    if (typeof run.minerVisC !== 'number') run.minerVisC = run.minerC;
    const minerLerp = Math.min(1, step * 18);
    run.minerVisR += (run.minerR - run.minerVisR) * minerLerp;
    run.minerVisC += (run.minerC - run.minerVisC) * minerLerp;
    if (Math.abs(run.minerR - run.minerVisR) < 0.01) run.minerVisR = run.minerR;
    if (Math.abs(run.minerC - run.minerVisC) < 0.01) run.minerVisC = run.minerC;

    run.grid.forEach((row) =>
      row.forEach((cell) => {
        if (cell.hitFlash > 0) cell.hitFlash = Math.max(0, cell.hitFlash - step);
      })
    );

    const b = run.battleModal;
    if (b) {
      b.t += step;
      if (b.heroFlash > 0) b.heroFlash = Math.max(0, b.heroFlash - step * 5.2);
      if (b.mobFlash > 0) b.mobFlash = Math.max(0, b.mobFlash - step * 5.2);
      if (b.heroLunge > 0) b.heroLunge = Math.max(0, b.heroLunge - step * 4.5);
      if (b.mobLunge > 0) b.mobLunge = Math.max(0, b.mobLunge - step * 4.5);

      b.beats.forEach((beat) => {
        if (!beat.fired && b.t >= beat.t) {
          beat.fired = true;
          if (beat.attacker === 'hero') {
            b.heroLunge = 1;
            b.mobFlash = 1;
            soundFX.playShoot?.() || soundFX.playClick();
            if (beat.crit) soundFX.playExplosion?.(false);
            else soundFX.playHit?.();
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
            soundFX.playDamage?.() || soundFX.playClick();
            b.bolts.push({ t: 0, dur: 0.16, dir: -1, col: b.encounter.accentColor || '#fb7185' });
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
        b.bolts[i].t += step;
        if (b.bolts[i].t >= b.bolts[i].dur) b.bolts.splice(i, 1);
      }
      for (let i = b.sparks.length - 1; i >= 0; i--) {
        const s = b.sparks[i];
        s.life -= step;
        s.x += (s.vx * step) / 310;
        s.y += (s.vy * step) / 170;
        if (s.life <= 0) b.sparks.splice(i, 1);
      }
      for (let i = b.floaters.length - 1; i >= 0; i--) {
        const f = b.floaters[i];
        f.life -= step;
        f.dy -= step * 32;
        if (f.life <= 0) b.floaters.splice(i, 1);
      }

      if (!b.resolved && b.t >= b.battleDur) {
        this._resolveBattleModal(b);
      }
      if (b.t >= b.totalDur) {
        this._finishBattleModal();
      }
    }

    // Graceful energy-exhaustion beat before opening decision modal (lets final sparks & fly-loot land!)
    if (run.exhaustPendingTimer > 0 && !run.battleModal && !run.relicDraftChoices) {
      run.exhaustPendingTimer = Math.max(0, run.exhaustPendingTimer - step);
      if (run.exhaustPendingTimer === 0 && run.energy <= 0 && !run.exhaustModal) {
        run.exhaustModal = true;
      }
    }
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();
    this.setViewport(W, H);

    // 3:4 pannable/zoomable Vertical Mine Map geometry (plus deep shaft extension when digging!)
    const baseMapW = Math.max(Math.round(W * 1.75), Math.round(H * 1.42 * 0.75));
    const baseMapH = Math.round((baseMapW * 4) / 3);
    const zoomFloor = Math.min(1, Math.max(W / baseMapW, H / baseMapH));
    const defaultZoom = (zoomFloor + 1) / 2;
    if (!this.pan.zoomDefaulted) {
      this.pan.zoom = defaultZoom;
      this.pan.zoomDefaulted = true;
    }
    this.pan.zoom = Math.max(zoomFloor, Math.min(1, this.pan.zoom || defaultZoom));
    this.pan.zoomFloor = zoomFloor;
    this.pan.baseMapW = baseMapW;
    this.pan.baseMapH = baseMapH;
    this.pan.viewW = W;
    this.pan.viewH = H;

    const zoom = this.pan.zoom;
    const mapW = Math.round(baseMapW * zoom);
    const mapH = Math.round(baseMapH * zoom);
    const tileSz = Math.round((mapW * 0.35) / SHAFT_COLS);
    const shaftStartY = Math.round(mapH * 0.32);
    const totalWorldH = this.digRun ? Math.max(mapH, shaftStartY + SHAFT_MAX_ROWS * tileSz + 110) : mapH;
    this.pan.totalWorldH = totalWorldH;

    const minX = W - mapW;
    const maxX = 0;
    const minY = H - totalWorldH;
    const maxY = 0;

    if (!this.pan.initialized) {
      this.pan.x = Math.round((W - mapW) / 2);
      this.pan.y = 0;
      this.pan.initialized = true;
    }
    this.pan.x = Math.max(minX, Math.min(maxX, this.pan.x));
    this.pan.y = Math.max(minY, Math.min(maxY, this.pan.y));
    const ox = this.pan.x;
    const oy = this.pan.y;

    // 1. Background Surface + Deep Stratified Vertical Bedrock Extension
    ctx.fillStyle = '#1b1109';
    ctx.fillRect(0, 0, W, H);
    const mapImg = getArt(GAME_IMAGES.mineVerticalMap);
    if (oy + mapH < H + 40) {
      this._renderDeepBedrockContinuation(ctx, ox, oy + mapH, mapW, oy + totalWorldH, tileSz, mapImg);
    }
    if (mapImg) {
      ctx.drawImage(mapImg, ox, oy, mapW, mapH);
    }

    // 2. Surface Tap-to-Walk Ledge (disabled during active underground digging)
    if (!this.digRun) {
      hits.add(0, safeTop + 76, W, Math.max(120, H - safeTop - safeBottom - 86), (pt) => {
        if (!pt) return;
        const tapXPct = ((pt.x - ox) / mapW) * 100;
        const tapYPct = ((pt.y - oy) / mapH) * 100;
        this._walkHeroTo(tapXPct, tapYPct, null);
      });
    }

    // 3. Either Live Vertical Digging Shaft OR Surface Camp Landmarks
    if (this.digRun) {
      this._renderVerticalShaftOnMap(ctx, ox, oy, mapW, mapH, tileSz, shaftStartY, hits);
    } else {
      if (this.heroPos.rippleTimer > 0) {
        const rx = ox + (this.heroPos.rippleX / 100) * mapW;
        const ry = oy + (this.heroPos.rippleY / 100) * mapH;
        const p = 1 - this.heroPos.rippleTimer / 0.65;
        ctx.save();
        ctx.strokeStyle = `rgba(251, 146, 60, ${1 - p})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(rx, ry, 8 + p * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      this._renderVisitors(ctx, ox, oy, mapW, mapH, zoom, W);
      this._renderSurfaceHero(ctx, ox, oy, mapW, mapH, zoom);
      this._renderSurfaceShaftPreview(ctx, ox, oy, mapW, mapH, hits);
      this._renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits);
    }

    // 4. World shockwaves, sparks & floaters
    this.shockRings.forEach((sr) => {
      const p = 1 - Math.max(0, sr.life / sr.dur);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = sr.color;
      ctx.lineWidth = 3.2 * (1 - p * 0.55);
      ctx.beginPath();
      ctx.arc(ox + sr.wx, oy + sr.wy, 10 + p * sr.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    this.sparks.forEach((s) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.8));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(ox + s.wx, oy + s.wy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    this.floaters.forEach((f) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.35));
      drawOutlinedText(ctx, f.text, ox + f.wx, oy + f.wy, {
        font: `900 ${Math.round(12 * (f.scale || 1))}px ${FONT_STACK}`,
        fill: f.color || '#fde68a',
        stroke: '#1c1008',
        lineWidth: 3.2,
      });
      ctx.restore();
    });

    // 5. Top Bar & Bottom Vertical Shaft / Surface Controls
    this._renderMapHud(ctx, W, H, safeTop, safeBottom, hits);

    // 6. Fly-to-HUD glowing orbs (rendered above HUD so they visibly land into the counters!)
    this.flyLoot.forEach((fl) => {
      if (fl.t < 0) return;
      const u = Math.min(1, fl.t / fl.dur);
      const inv = 1 - u;
      const px = inv * inv * fl.sx + 2 * inv * u * fl.cx + u * u * fl.tx;
      const py = inv * inv * fl.sy + 2 * inv * u * fl.cy + u * u * fl.ty;
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = fl.color;
      ctx.beginPath();
      ctx.arc(px, py, (fl.key === 'energy' ? 11.5 : 10.5) - u * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(px, py, (fl.key === 'energy' ? 6.5 : 5.8) - u * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 1, py - 1, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 6.5 Subtle warm lamp-dimming vignette when energy is critically low or exhausted
    if (this.digRun && (this.digRun.energy <= 3 || this.digRun.exhaustPendingTimer > 0 || this.digRun.exhaustModal)) {
      const pulse = 0.55 + 0.45 * Math.sin(this.animTime * 5.2);
      const vAlpha = this.digRun.energy <= 0 ? 0.42 : 0.14 + pulse * 0.12;
      const vig = ctx.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.24, W / 2, H * 0.48, Math.max(W, H) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, this.digRun.energy <= 0 ? `rgba(15, 8, 12, ${vAlpha})` : `rgba(120, 24, 34, ${vAlpha})`);
      ctx.save();
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 7. Vertical & Horizontal Panning (disabled while a modal is open)
    if (!this.hasBlockingModal()) {
      hits.addPan(0, 0, W, H, this.pan, minX, maxX, minY, maxY);
    }

    // 8. Auto-Battle Monster Popup Modal, Relic Altar Draft Modal, Out-of-Energy Choice Modal, Harvest Summary Card, and Forge Modal
    if (this.digRun && this.digRun.battleModal) {
      this._renderShaftBattleModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    } else if (this.digRun && this.digRun.relicDraftChoices) {
      this._renderRelicDraftModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    } else if (this.digRun && this.digRun.exhaustModal) {
      this._renderExhaustModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    } else if (this.extractSummary) {
      this._renderExtractSummaryModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    } else if (!this.digRun && this.activeStation === 'forge') {
      this._renderForgeModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    } else if (!this.digRun && this.activeStation === 'lift') {
      this._renderLiftModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    } else if (!this.digRun && this.activeStation === 'camp') {
      this._renderCampModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    }

    if (this.toastMsg) {
      ctx.save();
      ctx.font = `800 11.5px ${FONT_STACK}`;
      const tw = Math.min(W - 32, Math.max(180, ctx.measureText(this.toastMsg).width + 32));
      const tx = (W - tw) / 2;
      const ty = safeTop + 80;
      drawActivityPanel(ctx, 'mine', tx, ty, tw, 34, {
        radius: 10,
        variant: 'dark',
        borderWidth: 1.8,
      });
      drawOutlinedText(ctx, this.toastMsg, W / 2, ty + 17, {
        font: `800 11.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#0f172a',
        lineWidth: 2.2,
        maxWidth: tw - 18,
      });
      ctx.restore();
    }
  }

  _renderDeepBedrockContinuation(ctx, ox, startY, mapW, endY, tileSz, mapImg) {
    const h = Math.max(0, endY - startY + 60);
    if (h <= 0) return;

    if (mapImg && mapImg.naturalWidth > 0 && mapImg.naturalHeight > 0) {
      // Seamlessly tile the straight-on lower stone-strata + vertical ladder slice downward
      const srcW = mapImg.naturalWidth;
      const srcH = mapImg.naturalHeight;
      const sliceSrcY = Math.round(srcH * 0.66);
      const sliceSrcH = Math.round(srcH * 0.3);
      const sliceDestH = Math.max(120, Math.round((sliceSrcH / srcW) * mapW));
      const viewH = this.pan.viewH || 840;
      let curY = startY - 2;
      let band = 0;
      while (curY < endY + 40 && curY <= viewH + 40) {
        if (curY + sliceDestH >= -40) {
          ctx.drawImage(mapImg, 0, sliceSrcY, srcW, sliceSrcH, ox, curY, mapW, sliceDestH + 2);
          const shadeAlpha = Math.min(0.45, 0.1 + band * 0.08);
          ctx.fillStyle = `rgba(14, 10, 18, ${shadeAlpha})`;
          ctx.fillRect(ox, curY, mapW, sliceDestH + 2);
        }
        curY += sliceDestH;
        band++;
      }
      return;
    }

    const grad = ctx.createLinearGradient(0, startY, 0, startY + h);
    grad.addColorStop(0, '#3a2214');
    grad.addColorStop(0.4, '#24191e');
    grad.addColorStop(1, '#150d18');
    ctx.fillStyle = grad;
    ctx.fillRect(ox, startY, mapW, h);

    const shaftW = tileSz * SHAFT_COLS;
    const shaftX = ox + Math.round((mapW - shaftW) / 2);
    ctx.fillStyle = '#6b3e1b';
    ctx.strokeStyle = '#291708';
    ctx.lineWidth = 2;
    ctx.fillRect(shaftX - 16, startY - 10, 14, h + 10);
    ctx.strokeRect(shaftX - 16, startY - 10, 14, h + 10);
    ctx.fillRect(shaftX + shaftW + 2, startY - 10, 14, h + 10);
    ctx.strokeRect(shaftX + shaftW + 2, startY - 10, 14, h + 10);
  }

  _renderSurfaceShaftPreview(ctx, ox, oy, mapW, mapH, hits) {
    const px = ox + 0.50 * mapW;
    const py = oy + 0.39 * mapH;
    const btnW = 166;
    const btnH = 42;
    drawActivityActionButton(ctx, px - btnW / 2, py - btnH / 2, btnW, btnH, {
      radius: 12,
      tone: 'emerald',
      active: true,
    });
    const selTier = MINE_ACTIVITY_TIERS.find((t) => t.id === this.selectedTierId) || MINE_ACTIVITY_TIERS[0];
    drawVectorIcon(ctx, 'compass', px - btnW / 2 + 20, py, 14, '#fef08a', 2.2);
    drawOutlinedText(ctx, `垂直下井 · ${selTier.name.slice(0, 4)}`, px + 10, py, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#064e3b',
      lineWidth: 2.4,
      maxWidth: btnW - 34,
    });
    hits.add(px - btnW / 2 - 4, py - btnH / 2 - 4, btnW + 8, btnH + 8, () => {
      soundFX.playClick();
      this._focusSurface(50, 22, 0.86);
      this._walkHeroTo(31, 25.6, () => {
        this._startVerticalShaftRun(selTier);
      });
    });
  }

  _getDownscaledTileTex(img) {
    if (!img) return null;
    let cached = this._tileTexCache.get(img);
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

  _getBakedTileCanvas(img, r, c, radiusRatio = 0.09) {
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
    const outRad = Math.max(4, Math.min(18, Math.round(outSize * radiusRatio)));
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

  _fillSeamlessTileTexture(ctx, img, tx, ty, w, h, _ox, _oy, tileSz, radius = 6, r = 0, c = 0) {
    if (!img) return false;
    const baked = this._getBakedTileCanvas(img, r, c, radius / Math.max(1, tileSz));
    if (!baked) return false;
    ctx.drawImage(baked, tx, ty, w, h);
    return true;
  }

  _drawCrackOverlay(ctx, cell, tx, ty, w, h) {
    if (!cell || cell.hp >= cell.maxHp || cell.dug) return;
    const crackImg = getSprite('mine_crack_overlay') || getArt(GAME_IMAGES.mineCrackOverlay);
    if (!crackImg) return;
    const dmgRatio = Math.max(0.3, Math.min(1, (cell.maxHp - cell.hp) / Math.max(1, cell.maxHp)));
    const rotSteps = (cell.r * 7 + cell.c * 13) % 4;
    const cx = tx + w / 2;
    const cy = ty + h / 2;
    const drawW = w * 0.92;
    const drawH = h * 0.92;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotSteps * (Math.PI / 2));
    ctx.globalAlpha = 0.58 + dmgRatio * 0.4;
    ctx.drawImage(crackImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    if (dmgRatio >= 0.65) {
      ctx.rotate(Math.PI / 2);
      ctx.globalAlpha = 0.48;
      ctx.drawImage(crackImg, -drawW * 0.48, -drawH * 0.48, drawW * 0.96, drawH * 0.96);
    }
    ctx.restore();
  }

  _renderVerticalShaftOnMap(ctx, ox, oy, mapW, mapH, tileSz, shaftStartY, hits) {
    const run = this.digRun;
    const shaftW = tileSz * SHAFT_COLS;
    const shaftX = ox + Math.round((mapW - shaftW) / 2);
    const startY = oy + shaftStartY;

    const texSoil = getArt(GAME_IMAGES.mineTileSoil);
    const texStone = getArt(GAME_IMAGES.mineTileStone);
    const texIronstone = getArt(GAME_IMAGES.mineTileIronstone);
    const texObsidian = getArt(GAME_IMAGES.mineTileObsidian);
    const texBedrock = getArt(GAME_IMAGES.mineTileBedrock);

    // Straight vertical Hoist Elevator Cable from top pulley wheel down into the shaft!
    const visR = typeof run.minerVisR === 'number' ? run.minerVisR : run.minerR;
    const visC = typeof run.minerVisC === 'number' ? run.minerVisC : run.minerC;
    const minerX = shaftX + visC * tileSz + tileSz / 2;
    const minerY = startY + visR * tileSz + tileSz / 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ox + 0.5 * mapW, oy + 0.115 * mapH);
    ctx.lineTo(shaftX + 2.5 * tileSz, startY - 2);
    ctx.stroke();
    ctx.restore();

    // Vertical Depth Strata Markers along left timber ladder every 6 rows!
    for (let fl = 0; fl < Math.ceil(SHAFT_MAX_ROWS / ROWS_PER_FLOOR); fl++) {
      const rIdx = fl * ROWS_PER_FLOOR;
      const ly = startY + rIdx * tileSz;
      if (ly < -40 || ly > (this.pan.viewH || 800) + 40) continue;
      const floorNum = (run.tier.startFloor || 1) + fl;
      drawOutlinedText(ctx, `B${floorNum}F`, shaftX - 30, ly + tileSz * 0.45, {
        font: `900 10px ${FONT_NUM}`,
        fill: fl === 0 ? '#fde047' : '#fed7aa',
        stroke: '#1c1008',
        lineWidth: 2.5,
      });
    }

    // Excavated Shaft & Interactive Textured Tiles
    for (let r = 0; r < SHAFT_MAX_ROWS; r++) {
      const ty = startY + r * tileSz;
      if (ty + tileSz < -20 || ty > (this.pan.viewH || 820) + 20) continue;

      for (let c = 0; c < SHAFT_COLS; c++) {
        const tx = shaftX + c * tileSz;
        const cell = run.grid[r][c];
        if (cell.dug) {
          ctx.fillStyle = 'rgba(18, 11, 7, 0.72)';
          ctx.fillRect(tx + 1, ty + 1, tileSz - 2, tileSz - 2);
          ctx.strokeStyle = 'rgba(120, 80, 40, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(tx + 1, ty + 1, tileSz - 2, tileSz - 2);
          continue;
        }

        const reach = this._isTileReachable(r, c);
        const isDark = !cell.revealed && !reach;
        const depthIdx = Math.floor(r / ROWS_PER_FLOOR);

        const bx = tx + 2;
        const by = ty + 2;
        const bw = tileSz - 4;
        const bh = tileSz - 4;

        const effHp = Math.max(1, cell.maxHp || 1);
        const isHardBlock = effHp >= 2;
        let texImg = texSoil;
        let topCol = '#a95e34';
        let botCol = '#7d3e20';
        // Strict durability-to-material mapping: 1=soil, 2=blue-grey stone, 3=purple ironstone, 4+=teal-gold obsidian
        if (effHp >= 4) {
          texImg = texObsidian || texIronstone || texStone || texBedrock || texSoil;
          topCol = '#2f5b63';
          botCol = '#172b32';
        } else if (effHp === 3) {
          texImg = texIronstone || texStone || texBedrock || texSoil;
          topCol = '#625884';
          botCol = '#342e4b';
        } else if (effHp === 2) {
          texImg = texStone || texBedrock || texSoil;
          if (cell.kind === 'chest') {
            topCol = '#6b5344';
            botCol = '#3b2b20';
          } else if (cell.kind === 'relic') {
            topCol = '#53466d';
            botCol = '#2a223b';
          } else {
            topCol = '#64748b';
            botCol = '#334155';
          }
        } else if (depthIdx >= 4) {
          // Keep 1-hit soil unmistakably warm dirt even in deep strata
          texImg = texSoil;
          topCol = '#7d462e';
          botCol = '#4f291c';
        }

        const usedTex = this._fillSeamlessTileTexture(ctx, texImg, bx, by, bw, bh, ox, oy, tileSz, 6, r, c);
        if (!usedTex) {
          ctx.fillStyle = isDark
            ? 'rgba(28, 18, 12, 0.94)'
            : makeLinearGradient(ctx, tx, ty, tx, ty + tileSz, [
                [0, topCol],
                [1, botCol],
              ]);
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 6);
          ctx.fill();
        } else {
          // Atmospheric depth / material contrast tint / tactile inner bevel without per-tile clip()
          if (isDark) {
            ctx.fillStyle =
              texImg === texSoil
                ? 'rgba(18, 9, 4, 0.64)'
                : effHp >= 4
                  ? 'rgba(6, 18, 20, 0.62)'
                  : effHp === 3
                    ? 'rgba(14, 10, 24, 0.62)'
                    : 'rgba(10, 14, 22, 0.64)';
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 6);
            ctx.fill();
          } else {
            let tintFill = null;
            if (effHp >= 4) tintFill = 'rgba(13, 42, 46, 0.14)';
            else if (effHp === 3) tintFill = 'rgba(56, 36, 92, 0.14)';
            else if (cell.kind === 'granite' || cell.kind === 'rock') tintFill = 'rgba(51, 65, 85, 0.14)';
            else if (cell.kind === 'battery') tintFill = 'rgba(8, 145, 178, 0.22)';
            else if (cell.kind === 'chest') tintFill = 'rgba(146, 64, 14, 0.22)';
            else if (cell.kind === 'relic') tintFill = 'rgba(88, 28, 135, 0.30)';
            else if (depthIdx >= 4 && texImg === texSoil) tintFill = 'rgba(88, 36, 22, 0.22)';

            if (tintFill) {
              ctx.fillStyle = tintFill;
              ctx.beginPath();
              ctx.roundRect(bx, by, bw, bh, 6);
              ctx.fill();
            }
            // Subtle inset top highlight + bottom shade for tactile 3D block depth
            ctx.fillStyle = isHardBlock ? 'rgba(226, 232, 240, 0.22)' : 'rgba(255, 228, 185, 0.14)';
            ctx.fillRect(bx + 4, by + 1, Math.max(0, bw - 8), 2.5);
            ctx.fillStyle = isHardBlock ? 'rgba(15, 23, 42, 0.34)' : 'rgba(48, 22, 8, 0.22)';
            ctx.fillRect(bx + 4, by + bh - 4, Math.max(0, bw - 8), 3);
            // Subtle corner rivets on ultra-hard granite
            if (cell.kind === 'granite') {
              ctx.fillStyle = effHp >= 4 ? 'rgba(252, 211, 77, 0.45)' : 'rgba(203, 213, 225, 0.32)';
              const rPts = [
                [bx + 5, by + 5],
                [bx + bw - 5, by + 5],
                [bx + 5, by + bh - 5],
                [bx + bw - 5, by + bh - 5],
              ];
              for (let ri = 0; ri < 4; ri++) {
                ctx.beginPath();
                ctx.arc(rPts[ri][0], rPts[ri][1], 1.35, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            // Revealed-but-unreachable tiles (e.g. diagonal neighbors) MUST look clearly dimmed!
            if (!reach) {
              ctx.fillStyle =
                texImg === texSoil
                  ? 'rgba(18, 9, 4, 0.46)'
                  : effHp >= 4
                    ? 'rgba(6, 18, 20, 0.44)'
                    : effHp === 3
                      ? 'rgba(14, 10, 24, 0.44)'
                      : 'rgba(10, 14, 22, 0.46)';
              ctx.beginPath();
              ctx.roundRect(bx, by, bw, bh, 6);
              ctx.fill();
            }
          }
        }

        // Progressive Crack Texture on damaged multi-hit blocks!
        if (!isDark && cell.hp < cell.maxHp) {
          this._drawCrackOverlay(ctx, cell, bx, by, bw, bh);
        }

        ctx.strokeStyle = reach
          ? '#fde047'
          : !isDark && cell.kind === 'ore' && cell.oreTier
            ? ORE_COLOR_MAP[cell.oreTier] || '#291708'
            : !isDark && cell.kind === 'battery'
              ? '#22d3ee'
              : !isDark && cell.kind === 'relic'
                ? '#c084fc'
                : !isDark && cell.kind === 'chest'
                  ? '#f59e0b'
                  : !isDark && effHp >= 4
                    ? reach
                      ? '#fcd34d'
                      : '#0d9488'
                    : !isDark && effHp === 3
                      ? reach
                        ? '#c4b5fd'
                        : '#6d28d9'
                      : !isDark && reach && (cell.kind === 'rock' || cell.kind === 'granite')
                        ? '#94a3b8'
                        : !isDark && (cell.kind === 'rock' || cell.kind === 'granite')
                          ? '#475569'
                          : !isDark && reach && texImg === texSoil
                            ? '#5c3018'
                            : !isDark && texImg === texSoil
                              ? '#381e10'
                              : texImg === texSoil
                                ? '#26140b'
                                : effHp >= 4
                                  ? '#134e4a'
                                  : effHp === 3
                                    ? '#3b245c'
                                    : '#1e293b';
        ctx.lineWidth = reach ? 2.1 : !isDark && isHardBlock ? 1.55 : 1.15;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 6);
        ctx.stroke();

        if (cell.hitFlash > 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 6);
          ctx.fill();
        }

        // Visual Emblem for Revealed / Reachable Specials
        if (!isDark) {
          const cx = tx + tileSz / 2;
          const cy = ty + tileSz / 2;
          if (cell.kind === 'ore' && cell.oreTier) {
            drawMaterialIcon(ctx, cell.oreTier, cx, cy, tileSz * 0.54);
          } else if (cell.kind === 'chest') {
            drawVectorIcon(ctx, 'gift', cx, cy, tileSz * 0.44, '#fde047', 2.2);
          } else if (cell.kind === 'relic') {
            drawVectorIcon(ctx, 'sparkles', cx, cy, tileSz * 0.44, '#c084fc', 2.2);
          } else if (cell.kind === 'battery') {
            const pulse = 0.75 + 0.25 * Math.sin(this.animTime * 6);
            ctx.save();
            ctx.fillStyle = `rgba(34, 211, 238, ${(0.24 * pulse).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, tileSz * 0.28 * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            drawVectorIcon(ctx, 'zap', cx, cy, tileSz * 0.46, '#67e8f9', 2.4);
          } else if (cell.kind === 'monster') {
            drawVectorIcon(ctx, 'skull', cx, cy, tileSz * 0.42, '#fb7185', 2);
          }

          // Always show subtle durability badge on every multi-hit block (rock, granite, chest, relic, purple/gold ore)
          if (cell.hp > 0 && cell.maxHp > 1) {
            const badgeX = tx + tileSz - 10;
            const badgeY = ty + tileSz - 10;
            const isDamaged = cell.hp < cell.maxHp;
            const bFill = isDamaged
              ? 'rgba(120, 53, 15, 0.90)'
              : effHp >= 4
                ? 'rgba(17, 46, 48, 0.88)'
                : effHp === 3
                  ? 'rgba(46, 26, 74, 0.88)'
                  : 'rgba(15, 23, 42, 0.82)';
            const bStroke = isDamaged
              ? '#fde047'
              : effHp >= 4
                ? '#fcd34d'
                : effHp === 3
                  ? '#c4b5fd'
                  : 'rgba(148, 163, 184, 0.78)';
            const bText = isDamaged
              ? '#fde047'
              : effHp >= 4
                ? '#fde68a'
                : effHp === 3
                  ? '#ddd6fe'
                  : '#e2e8f0';
            ctx.save();
            ctx.fillStyle = bFill;
            ctx.strokeStyle = bStroke;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.roundRect(badgeX - 6.5, badgeY - 6.5, 13, 13, 4);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            drawOutlinedText(ctx, `${cell.hp}`, badgeX, badgeY + 0.5, {
              font: `900 8.5px ${FONT_NUM}`,
              fill: bText,
              stroke: '#0f172a',
              lineWidth: 1.8,
            });
          }
        }

        if (
          reach &&
          !run.activeMonster &&
          !run.battleModal &&
          !run.relicDraftChoices &&
          !run.exhaustModal &&
          run.exhaustPendingTimer <= 0
        ) {
          hits.add(tx, ty, tileSz, tileSz, () => {
            this._hitTile(r, c, false);
          });
        }
      }
    }

    // Miner Hero Chibi standing right inside the excavated vertical shaft!
    const classId = this.save.activeHeroClass || 'gun';
    const chibi = getHeroClassChibiImage(classId);
    const avatar = !chibi ? getHeroClassAvatarImage(classId) : null;
    const mr = Math.min(18, tileSz * 0.38);
    const minerBob = Math.sin(this.animTime * 4.5) * 1.4;
    const minerFootY = minerY + tileSz * 0.38;
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
    ctx.beginPath();
    ctx.ellipse(minerX, minerFootY, mr * 0.96, mr * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.beginPath();
    ctx.ellipse(minerX, minerFootY, mr * 0.78, mr * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    if (chibi) {
      const mSz = Math.min(54, tileSz * 0.94);
      const swingTilt = this.heroPos.swingTimer > 0 ? Math.sin(this.heroPos.swingTimer * 28) * 0.16 : 0;
      const faceDir =
        run.swingTargetC !== undefined && run.swingTargetC !== null && run.swingTargetC < run.minerC ? -1 : 1;
      ctx.save();
      ctx.translate(minerX, minerFootY - minerBob);
      ctx.rotate(swingTilt);
      ctx.scale(faceDir, 1);
      ctx.drawImage(chibi, -mSz / 2, -mSz, mSz, mSz);
      ctx.restore();
    } else if (avatar) {
      ctx.beginPath();
      ctx.arc(minerX, minerY, mr, 0, Math.PI * 2);
      ctx.clip();
      drawCoverImage(ctx, avatar, minerX - mr, minerY - mr, mr * 2, mr * 2, 1.06);
      ctx.restore();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(minerX, minerY, mr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
    } else {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(minerX, minerY, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Pickaxe swing spark indicator aimed toward the struck block
    if (this.heroPos.swingTimer > 0) {
      const dx = (run.swingTargetC ?? run.minerC) - run.minerC;
      const dy = (run.swingTargetR ?? run.minerR) - run.minerR;
      const sx = minerX + (dx !== 0 ? dx * mr * 1.1 : mr * 0.9);
      const sy = minerY + (dy !== 0 ? dy * mr * 1.05 : -mr * 0.5);
      drawVectorIcon(ctx, 'hammer', sx, sy, 16, '#fde047', 2.4);
    }
  }

  _getRelicMeta(id) {
    const map = {
      greed_pick: { icon: 'hammer', tag: '矿材 +1' },
      free_swing: { icon: 'zap', tag: '30% 免能' },
      crystal_magnet: { icon: 'sparkles', tag: '震开岩土' },
      armor_breaker: { icon: 'swords', tag: '破岩 ×2' },
    };
    return map[id] || { icon: 'star', tag: '圣物赋能' };
  }

  _renderRelicDraftModal(ctx, W, H, hits, topY, botBase) {
    const run = this.digRun;
    const choices = run && run.relicDraftChoices;
    if (!run || !choices || !choices.length) return;
    const modalSprite = getSprite('activity_modal_mine');
    if (!modalSprite) getArt(GAME_IMAGES.activityModalMine);
    const altarImg = getArt(GAME_IMAGES.mineRelicAltar);
    const th = getActivityTheme('mine');

    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    const aura = ctx.createRadialGradient(W / 2, H * 0.44, 18, W / 2, H * 0.44, Math.max(W, H) * 0.56);
    aura.addColorStop(0, 'rgba(168, 85, 247, 0.24)');
    aura.addColorStop(0.5, 'rgba(245, 158, 11, 0.10)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    hits.add(0, 0, W, H, () => {});

    const modalW = Math.min(346, W - 36);
    const cardH = 80;
    const cardGap = 9;
    const headerH = 122;
    const footerH = 38;
    const modalH = headerH + choices.length * cardH + Math.max(0, choices.length - 1) * cardGap + footerH;
    const mx = Math.round((W - modalW) / 2);
    const my = Math.max(topY + 34, Math.min(botBase - modalH - 22, Math.round((H - modalH) / 2)));
    const cx = mx + modalW / 2;

    const inner = drawActivityModalFrame(ctx, modalSprite, 'mine', mx, my, modalW, modalH, { radius: 18 });

    // Altar Hero Crest Emblem
    const pulse = 0.7 + 0.3 * Math.sin(this.animTime * 4.2);
    const crestS = 50;
    const crestX = Math.round(cx - crestS / 2);
    const crestY = inner.y + 12;
    ctx.save();
    ctx.fillStyle = `rgba(168, 85, 247, ${(0.22 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(crestX - 4, crestY - 4, crestS + 8, crestS + 8, 16);
    ctx.fill();
    ctx.fillStyle = '#1f2430';
    ctx.beginPath();
    ctx.roundRect(crestX, crestY, crestS, crestS, 12);
    ctx.fill();
    ctx.restore();
    if (altarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(crestX, crestY, crestS, crestS, 12);
      ctx.clip();
      drawCoverImage(ctx, altarImg, crestX, crestY, crestS, crestS, 1.12);
      ctx.restore();
    } else {
      drawVectorIcon(ctx, 'sparkles', cx, crestY + crestS / 2, 24, '#e9d5ff', 2.4);
    }
    ctx.save();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(crestX, crestY, crestS, crestS, 12);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.font = `900 17px ${FONT_STACK}`;
    ctx.fillStyle = th.textDark;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('发掘古代矿洞圣物坛', cx, inner.y + 79);
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = '#6d28d9';
    ctx.fillText('任选 1 件圣物赋能 · 本趟掘进全程生效', cx, inner.y + 98);
    ctx.strokeStyle = 'rgba(141, 117, 74, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(inner.x + 14, inner.y + 111);
    ctx.lineTo(inner.x + inner.w - 14, inner.y + 111);
    ctx.stroke();
    ctx.restore();

    choices.forEach((rl, i) => {
      const meta = this._getRelicMeta(rl.id);
      const accent = rl.accentColor || '#7c3aed';
      const cardX = inner.x + 10;
      const cardY = my + headerH + i * (cardH + cardGap);
      const cardW = inner.w - 20;

      drawActivityPanel(ctx, 'mine', cardX, cardY, cardW, cardH, {
        radius: 12,
        variant: 'card',
        borderColor: accent,
        borderWidth: 1.8,
        shadow: true,
      });

      const medS = 46;
      const medX = cardX + 12;
      const medY = Math.round(cardY + (cardH - medS) / 2);
      ctx.save();
      ctx.fillStyle = '#242b35';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(medX, medY, medS, medS, 11);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawVectorIcon(ctx, meta.icon, medX + medS / 2, medY + medS / 2, 22, accent, 2.3);

      const textX = medX + medS + 10;
      const textMaxW = cardW - (textX - cardX) - 14;

      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 13.5px ${FONT_STACK}`;
      ctx.fillStyle = th.textDark;
      ctx.fillText(rl.name, textX, cardY + 25, textMaxW);

      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = th.textMuted;
      const lines = wrapLines(ctx, `${meta.tag} · ${rl.desc || ''}`, textMaxW);
      lines.slice(0, 2).forEach((ln, li) => {
        ctx.fillText(ln, textX, cardY + 46 + li * 15);
      });
      ctx.restore();

      hits.add(cardX, cardY, cardW, cardH, () => {
        soundFX.playChestUnlock?.() || soundFX.playClick();
        run.relics.push(rl.id);
        run.relicDraftChoices = null;
        const { wx, wy, tileSz } = this._getTileWorldCenter(run.minerR, run.minerC);
        this._spawnShockRing(wx, wy, accent, tileSz * 1.65);
        this._emitWorldSparks(wx, wy, accent, 20);
        this._addWorldFloater(wx, wy - 18, `获得圣物·${rl.name}`, accent, 1.18);
        this.showToast(`圣物生效：${rl.name}（${rl.desc}）`);
        if (run.energy <= 0) {
          this._beginEnergyExhaustion(0.6);
        }
      });
    });

    ctx.save();
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = th.textMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`已赋能圣物 ${run.relics.length}/${MINE_RELICS.length} · 点击任意卡片立即生效`, cx, my + modalH - 22);
    ctx.restore();
  }

  _renderExhaustModal(ctx, W, H, hits, topY, botBase) {
    const run = this.digRun;
    if (!run) return;
    const modalSprite = getSprite('activity_modal_mine');
    if (!modalSprite) getArt(GAME_IMAGES.activityModalMine);
    const th = getActivityTheme('mine');

    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const modalW = Math.min(340, W - 36);
    const modalH = 316;
    const mx = Math.round((W - modalW) / 2);
    const my = Math.max(topY + 34, Math.min(botBase - modalH - 22, Math.round((H - modalH) / 2)));

    hits.add(0, 0, W, H, () => {});
    const inner = drawActivityModalFrame(ctx, modalSprite, 'mine', mx, my, modalW, modalH, { radius: 18 });
    const cx = mx + modalW / 2;

    ctx.save();
    ctx.fillStyle = '#fee2e2';
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, inner.y + 30, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, 'zap', cx, inner.y + 30, 18, '#be123c', 2.4);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 17px ${FONT_STACK}`;
    ctx.fillStyle = th.textDark;
    ctx.fillText('矿灯能量耗尽', cx, inner.y + 64);
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = th.textMuted;
    ctx.fillText(`当前深度 B${run.maxFloorReached}F · 本趟收获已全部暂存`, cx, inner.y + 84);
    ctx.restore();

    const boxX = inner.x + 12;
    const boxY = inner.y + 100;
    const boxW = inner.w - 24;
    const boxH = 74;
    drawActivityPanel(ctx, 'mine', boxX, boxY, boxW, boxH, {
      radius: 12,
      variant: 'card',
      shadow: false,
    });

    const dm = run.materialDrops || {};
    const mRow = MATERIAL_TIER_ORDER.map((t) => ({ key: t, val: dm[t] || 0, col: ORE_COLOR_MAP[t] }));
    const mW = (boxW - 12) / mRow.length;
    mRow.forEach((it, i) => {
      const ix = boxX + 6 + i * mW + mW / 2;
      drawMaterialIcon(ctx, it.key, ix - 12, boxY + 25, 19);
      ctx.save();
      ctx.font = `900 12px ${FONT_NUM}`;
      ctx.fillStyle = it.val > 0 ? th.textDark : '#94a3b8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${it.val}`, ix + 2, boxY + 25.5);
      ctx.restore();
    });
    const extraPts = run.pointsEarned + Math.max(6, Math.floor(run.maxRowReached * 2));
    const estCoins = run.coinsEarned + (run.maxRowReached >= 4 ? run.tier.rewardCoins || 0 : 0);
    const subStats = [
      { type: 'coin', val: `+${estCoins}`, col: '#b45309' },
      { type: 'gem', val: `+${run.gemsEarned || 0}`, col: '#0284c7' },
      { type: 'pts', val: `矿点+${extraPts}`, col: '#7c2d12' },
    ];
    subStats.forEach((st, i) => {
      const sx = boxX + (i + 0.5) * (boxW / subStats.length);
      if (st.type === 'coin' || st.type === 'gem') {
        drawResourceIcon(ctx, st.type, sx - 18, boxY + 54, 15);
        ctx.save();
        ctx.font = `900 11.5px ${FONT_NUM}`;
        ctx.fillStyle = st.col;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.val, sx - 6, boxY + 54.5);
        ctx.restore();
      } else {
        ctx.save();
        ctx.font = `900 10.5px ${FONT_STACK}`;
        ctx.fillStyle = st.col;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.val, sx, boxY + 54.5);
        ctx.restore();
      }
    });

    let curY = boxY + boxH + 14;
    const btnW = inner.w - 24;
    const btnX = inner.x + 12;
    const btnH = 40;

    const rCost = 20;
    const rGain = 15;
    const leftRecharges = Math.max(0, (run.maxRecharges || 2) - (run.rechargesUsed || 0));
    const canRecharge = leftRecharges > 0 && (this.save.gems || 0) >= rCost;
    drawActivityActionButton(ctx, btnX, curY, btnW, btnH, {
      radius: 10,
      tone: 'blue',
      disabled: !canRecharge,
    });
    const rLabel =
      leftRecharges <= 0
        ? '本趟紧急充能已用完'
        : canRecharge
          ? `紧急充能 +${rGain} 能量 (${rCost}钻 · 剩${leftRecharges}次)`
          : `紧急充能 +${rGain} 能量 (需${rCost}钻)`;
    drawOutlinedText(ctx, rLabel, cx, curY + btnH / 2, {
      font: `900 11.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: canRecharge ? '#082f49' : '#334155',
      lineWidth: 2.2,
      maxWidth: btnW - 14,
    });
    hits.add(btnX, curY, btnW, btnH + 2, () => {
      if (!canRecharge) {
        soundFX.playDamage?.() || soundFX.playClick();
        this.showToast(leftRecharges <= 0 ? '本趟紧急充能次数已用完' : `钻石不足，需要 ${rCost} 钻石`);
        return;
      }
      this._emergencyRechargeRun();
    });
    curY += btnH + 10;

    drawActivityActionButton(ctx, btnX, curY, btnW, btnH + 2, {
      radius: 10,
      tone: 'emerald',
    });
    drawOutlinedText(ctx, '安全升井 · 结算收获', cx, curY + (btnH + 2) / 2, {
      font: `900 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#064e3b',
      lineWidth: 2.4,
    });
    hits.add(btnX, curY, btnW, btnH + 4, () => {
      soundFX.playClick();
      this._extractShaftRun('矿灯能量耗尽，安全升井结算全部收获！');
    });
  }

  _renderExtractSummaryModal(ctx, W, H, hits, topY, botBase) {
    const sum = this.extractSummary;
    if (!sum) return;
    const modalSprite = getSprite('activity_modal_mine');
    if (!modalSprite) getArt(GAME_IMAGES.activityModalMine);
    const th = getActivityTheme('mine');

    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const modalW = Math.min(340, W - 36);
    const modalH = sum.totalGems > 0 ? 350 : 332;
    const mx = Math.round((W - modalW) / 2);
    const my = Math.max(topY + 34, Math.min(botBase - modalH - 22, Math.round((H - modalH) / 2)));
    const cx = mx + modalW / 2;

    hits.add(0, 0, W, H, () => {});
    const inner = drawActivityModalFrame(ctx, modalSprite, 'mine', mx, my, modalW, modalH, { radius: 18 });

    ctx.save();
    ctx.fillStyle = sum.isNewRecord ? '#fef3c7' : '#d1fae5';
    ctx.strokeStyle = sum.isNewRecord ? '#d97706' : '#059669';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, inner.y + 30, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, sum.isNewRecord ? 'crown' : 'gift', cx, inner.y + 30, 19, sum.isNewRecord ? '#b45309' : '#047857', 2.2);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 17px ${FONT_STACK}`;
    ctx.fillStyle = sum.isNewRecord ? '#92400e' : th.textDark;
    ctx.fillText(sum.isNewRecord ? '新纪录 · 满载升井！' : '安全升井 · 收获入库', cx, inner.y + 64);
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = th.textMuted;
    ctx.fillText(`${sum.tier.name} · ${sum.reasonMsg}`, cx, inner.y + 83, inner.w - 24);
    ctx.restore();

    const kpiY = inner.y + 98;
    const kpiGap = 6;
    const kpiW = (inner.w - 24 - kpiGap * 2) / 3;
    const kpis = [
      { label: '最深深度', val: `B${sum.maxFloor}F`, col: '#b45309' },
      { label: '总矿点', val: `+${sum.totalPts}`, col: '#047857' },
      { label: '金币入库', val: `+${sum.totalCoins}`, col: '#d97706' },
    ];
    kpis.forEach((k, i) => {
      const kx = inner.x + 12 + i * (kpiW + kpiGap);
      drawActivityPanel(ctx, 'mine', kx, kpiY, kpiW, 50, {
        radius: 10,
        variant: 'card',
        shadow: false,
      });
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = th.textMuted;
      ctx.fillText(k.label, kx + kpiW / 2, kpiY + 16);
      ctx.font = `900 14.5px ${FONT_NUM}`;
      ctx.fillStyle = k.col;
      ctx.fillText(k.val, kx + kpiW / 2, kpiY + 35);
      ctx.restore();
    });

    const mBoxX = inner.x + 12;
    const mBoxY = kpiY + 60;
    const mBoxW = inner.w - 24;
    const mBoxH = sum.totalGems > 0 ? 84 : 66;
    drawActivityPanel(ctx, 'mine', mBoxX, mBoxY, mBoxW, mBoxH, {
      radius: 10,
      variant: 'card',
      shadow: false,
    });
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 10.5px ${FONT_STACK}`;
    ctx.fillStyle = th.textDark;
    ctx.fillText('本趟入库矿材（含保底奖励）', cx, mBoxY + 16);
    ctx.restore();
    const mW = (mBoxW - 12) / MATERIAL_TIER_ORDER.length;
    MATERIAL_TIER_ORDER.forEach((tier, i) => {
      const amt = sum.materials[tier] || 0;
      const ix = mBoxX + 6 + i * mW + mW / 2;
      drawMaterialIcon(ctx, tier, ix - 12, mBoxY + 43, 20);
      ctx.save();
      ctx.font = `900 11.5px ${FONT_NUM}`;
      ctx.fillStyle = amt > 0 ? th.textDark : '#94a3b8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${amt}`, ix + 1, mBoxY + 43.5);
      ctx.restore();
    });
    if (sum.totalGems > 0) {
      drawResourceIcon(ctx, 'gem', cx - 32, mBoxY + 68, 15);
      ctx.save();
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = '#0284c7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`稀有钻石 +${sum.totalGems}`, cx - 20, mBoxY + 68.5);
      ctx.restore();
    }

    const btnY = inner.y + inner.h - 56;
    const gap = 10;
    const btnW = (inner.w - 24 - gap) / 2;
    const againX = inner.x + 12;
    const campX = againX + btnW + gap;

    drawActivityActionButton(ctx, againX, btnY, btnW, 42, {
      radius: 10,
      tone: 'blue',
    });
    drawOutlinedText(ctx, '再次下潜', againX + btnW / 2, btnY + 21, {
      font: `900 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#082f49',
      lineWidth: 2.3,
    });
    hits.add(againX, btnY, btnW, 44, () => {
      soundFX.playClick();
      const targetTier = sum.tier;
      this.extractSummary = null;
      this._startVerticalShaftRun(targetTier);
    });

    drawActivityActionButton(ctx, campX, btnY, btnW, 42, {
      radius: 10,
      tone: 'amber',
    });
    drawOutlinedText(ctx, '返回营地', campX + btnW / 2, btnY + 21, {
      font: `900 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#7c2d12',
      lineWidth: 2.3,
    });
    hits.add(campX, btnY, btnW, 44, () => {
      soundFX.playClick();
      this.extractSummary = null;
    });
  }

  _renderShaftBattleModal(ctx, W, H, hits, topY, botBase) {
    const run = this.digRun;
    const b = run && run.battleModal;
    if (!b) return;
    const m = b.encounter;
    const accent = m.accentColor || '#fbbf24';
    const classId = (this.save && this.save.activeHeroClass) || 'gun';
    const heroCfg = HERO_CLASSES[classId] || HERO_CLASSES.gun;
    const activeLoadout = this.save ? getHeroActiveLoadout(this.save) : [];

    ctx.fillStyle = 'rgba(18, 11, 5, 0.84)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      if (b.resolved) {
        soundFX.playClick();
        this._finishBattleModal();
      } else {
        b.t = Math.max(b.t, b.battleDur);
        b.beats.forEach((beat) => {
          beat.fired = true;
          b.heroHp = beat.heroHp;
          b.mobHp = beat.mobHp;
        });
        this._resolveBattleModal(b);
      }
    });

    const { mx, my, mw, mh } = computeModalBox(W, H, 344, 378, {
      minMarginX: 12,
      minTop: topY,
      maxBot: botBase,
    });

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    // Header Row
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = accent;
    ctx.fillText('岩壁暗藏怪物 · 自动迎战', mx + 16, my + 24);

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
    const totalP = Math.max(1, run.teamPower + m.power);
    const heroShare = Math.max(0.18, Math.min(0.82, run.teamPower / totalP));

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
    ctx.fillText(`我方战力 ${run.teamPower}`, pwX, pwY + 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.fillText(`敌方战力 ${m.power}`, pwX + pwW, pwY + 23);

    // Arena Cavern Stage
    const arX = mx + 14;
    const arY = my + 90;
    const arW = mw - 28;
    const arH = 180;
    const bgImg = getArt(GAME_IMAGES.mineCavernBackdrop);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(arX, arY, arW, arH, 14);
    ctx.clip();
    if (bgImg) {
      drawCoverImage(ctx, bgImg, arX, arY, arW, arH, 1.06);
      ctx.fillStyle = 'rgba(10, 15, 30, 0.54)';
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

    const heroBaseX = arX + arW * 0.26;
    const mobBaseX = arX + arW * 0.74;
    const actorY = arY + arH * 0.5;
    const heroX = heroBaseX + b.heroLunge * 28 - b.heroFlash * 7;
    const mobX = mobBaseX - b.mobLunge * 28 + b.mobFlash * 8;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
    ctx.beginPath();
    ctx.ellipse(heroX, actorY + 38, 34, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(mobX, actorY + 38, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    drawOutlinedText(ctx, 'VS', arX + arW / 2, actorY - 6, {
      font: `900 18px ${FONT_NUM}`,
      fill: 'rgba(253, 224, 71, 0.55)',
      stroke: '#020617',
      lineWidth: 3,
    });

    // Left: Hero Chibi + Weapons
    const heroBob = Math.sin(this.animTime * 6) * 2.5;
    const heroChibi = getHeroClassChibiImage(classId);
    const heroAvatar = !heroChibi ? getHeroClassAvatarImage(classId) : null;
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
        drawCoverImage(ctx, heroAvatar, heroX - heroR, actorY + heroBob - heroR, heroR * 2, heroR * 2, 1.05);
        ctx.restore();
      } else {
        drawVectorIcon(ctx, 'shield', heroX, actorY + heroBob, 28, '#38bdf8', 2.4);
      }
      ctx.stroke();
    }

    activeLoadout.slice(0, 3).forEach((wid, wi) => {
      const wImg = getHeroIcon(wid);
      if (!wImg) return;
      const wx = heroX - 24 + wi * 22;
      const wy = actorY - 38 + Math.sin(this.animTime * 5 + wi * 1.4) * 2.5;
      ctx.drawImage(wImg, wx - 10, wy - 10, 20, 20);
    });
    ctx.restore();

    // Right: Q-style Mine Monster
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

    // Projectiles & Arena Sparks
    b.bolts.forEach((bl) => {
      const u = Math.min(1, bl.t / bl.dur);
      const sx = bl.dir > 0 ? heroX + 24 : mobX - 24;
      const tx = bl.dir > 0 ? mobX - 20 : heroX + 20;
      const px = sx + (tx - sx) * u;
      const py = actorY - Math.sin(u * Math.PI) * 18;
      ctx.save();
      ctx.globalAlpha = 0.34;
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

    b.sparks.forEach((sp) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      ctx.fillStyle = sp.col;
      ctx.beginPath();
      ctx.arc(arX + sp.x * arW, arY + sp.y * arH, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // HP Bars
    const hpW = arW * 0.38;
    const hpY = arY + arH - 28;
    [
      { x: arX + 12, ratio: b.heroHp, label: heroCfg.name, col: '#38bdf8' },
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

    // Bottom Status Strip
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
      ctx.fillText('自动迎战中 · 点击画面可加速结算', W / 2, footY + footH * 0.36);
      ctx.font = `600 10px ${FONT_STACK}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(
        `依英雄战力自动判定胜负 · 战败将损失 ${m.energyPenalty} 能量`,
        W / 2,
        footY + footH * 0.68,
        mw - 44
      );
    } else if (b.victory) {
      const matCfg = MATERIAL_TIERS[b.lootTier || 'green'];
      drawOutlinedText(ctx, '战斗胜利 · 缴获地脉战利品!', W / 2, footY + footH * 0.34, {
        font: `900 13.5px ${FONT_STACK}`,
        fill: '#86efac',
        stroke: '#052e16',
        lineWidth: 2.6,
      });
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = '#fde68a';
      ctx.fillText(
        `${(matCfg && matCfg.shortName) || ''} +${b.lootAmt}  ·  金币 +${m.rewardCoins}  ·  矿点 +${m.rewardPoints}  (点此继续)`,
        W / 2,
        footY + footH * 0.68,
        mw - 42
      );
    } else {
      drawOutlinedText(ctx, `战力不敌 · 撤退损失 ${b.energyLost} 点能量`, W / 2, footY + footH * 0.34, {
        font: `900 13.5px ${FONT_STACK}`,
        fill: '#fda4af',
        stroke: '#450a0a',
        lineWidth: 2.6,
      });
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fecdd3';
      ctx.fillText('提示：提升家园英雄与武器战力可提高胜率 (点此继续)', W / 2, footY + footH * 0.68, mw - 42);
    }
  }

  _renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits) {
    LANDMARKS.forEach((lm) => {
      const lx = ox + (lm.xPct / 100) * mapW;
      const ly = oy + (lm.yPct / 100) * mapH;
      const isAct = this.activeStation === lm.id;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4 + lm.xPct);

      ctx.save();
      ctx.strokeStyle = lm.accent;
      ctx.globalAlpha = isAct ? 0.92 : 0.46 + pulse * 0.28;
      ctx.lineWidth = isAct ? 2.8 : 1.8;
      ctx.beginPath();
      ctx.arc(lx, ly + 8, (22 + pulse * 6) * zoom, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const labelText = `${lm.name} · ${lm.tag}`;
      ctx.font = `900 11px ${FONT_STACK}`;
      const pillW = Math.max(114, Math.round(ctx.measureText(labelText).width + 32));
      const pillH = 28;
      const px = lx - pillW / 2;
      const py = ly - 28;

      drawActivityPanel(ctx, 'mine', px, py, pillW, pillH, {
        radius: 9,
        variant: 'dark',
        borderColor: isAct ? '#fde047' : lm.accent,
        borderWidth: isAct ? 2.2 : 1.6,
      });
      drawVectorIcon(ctx, lm.icon, px + 14, py + pillH / 2, 13, lm.accent, 2.2);
      drawOutlinedText(ctx, labelText, px + 26, py + pillH / 2 + 0.5, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#0f172a',
        lineWidth: 2,
        align: 'left',
      });

      hits.add(px - 6, py - 6, pillW + 12, pillH + 22, () => {
        soundFX.playClick();
        this._focusSurface(lm.xPct, lm.yPct, 0.88);
        this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
          this.activeStation = lm.id;
        });
      });
    });
  }

  _renderForgeModal(ctx, W, H, hits, topY, botBase) {
    const quota = getDailyMineQuotaStatus(this.save, this.todayKey);
    const curPick = quota.pickaxe;
    const nextPick = getNextPickaxeTierConfig(curPick.tier);
    const tools = (this.save && this.save.mineToolLevels) || { drill: 1, lamp: 1, radar: 1 };
    const pts = Math.max(0, this.save.minePoints || 0);
    const mats = (this.save && this.save.materials) || {};
    const cores = (this.save && this.save.mineBossCores) || {};
    const modalSprite = getSprite('activity_modal_mine');
    if (!modalSprite) getArt(GAME_IMAGES.activityModalMine);
    const th = getActivityTheme('mine');

    const maxAvailH = Math.max(410, botBase - topY - 46);
    const compact = maxAvailH < 520;
    const modalW = Math.min(352, W - 36);
    const padX = 12;
    const headerH = compact ? 52 : 58;
    const resH = compact ? 30 : 34;
    const secH = 18;
    const pickH = nextPick ? (compact ? 114 : 124) : (compact ? 88 : 98);
    const toolH = compact ? 66 : 72;
    const toolGap = compact ? 6 : 8;
    const gap = compact ? 7 : 9;
    const modalH = Math.min(
      maxAvailH,
      26 + headerH + 6 + resH + gap + secH + 4 + pickH + gap + secH + 4 + toolH * 3 + toolGap * 2 + 18
    );
    const mx = Math.round((W - modalW) / 2);
    const my = Math.max(topY + 34, Math.min(botBase - modalH - 18, Math.round((topY + botBase - modalH) / 2)));

    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(mx + modalW / 2, my + modalH * 0.25, 20, mx + modalW / 2, my + modalH * 0.25, Math.max(modalW, modalH) * 0.75);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this.activeStation = null;
    });
    hits.add(mx, my, modalW, modalH, () => {});

    const inner = drawActivityModalFrame(ctx, modalSprite, 'mine', mx, my, modalW, modalH, { radius: 18 });
    const innerW = inner.w - padX * 2;
    const resX = inner.x + padX;

    let curY = inner.y + 10;
    const pulse = 0.72 + 0.28 * Math.sin(this.animTime * 4.2);
    const crestS = compact ? 40 : 46;
    const crestX = resX;
    const crestY = curY + Math.round((headerH - 8 - crestS) / 2);
    ctx.save();
    ctx.fillStyle = `rgba(217, 119, 6, ${(0.18 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(crestX - 3, crestY - 3, crestS + 6, crestS + 6, 14);
    ctx.fill();
    ctx.fillStyle = makeLinearGradient(ctx, crestX, crestY, crestX, crestY + crestS, [
      [0, '#4d2e14'],
      [1, '#241508'],
    ]);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(crestX, crestY, crestS, crestS, 11);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, 'anvil', crestX + crestS / 2, crestY + crestS / 2, compact ? 22 : 24, '#fde68a', 2.1);

    const titleX = crestX + crestS + 11;
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${compact ? 17 : 19}px ${FONT_STACK}`;
    ctx.fillStyle = th.textDark;
    ctx.fillText('矿具锻坊', titleX, curY + (compact ? 16 : 19));
    ctx.font = `700 ${compact ? 10 : 10.5}px ${FONT_STACK}`;
    ctx.fillStyle = th.textMuted;
    ctx.fillText('升阶主力矿镐 · 强化永久掘进工具', titleX, curY + (compact ? 34 : 38), innerW - crestS - 54);
    ctx.restore();

    const closeR = 15;
    const closeX = inner.x + inner.w - padX - closeR;
    const closeY = curY + (compact ? 17 : 19);
    drawActivityActionButton(ctx, closeX - closeR, closeY - closeR, closeR * 2, closeR * 2, {
      radius: closeR,
      tone: 'dark',
      lipDepth: 1.6,
    });
    drawVectorIcon(ctx, 'close', closeX, closeY, 13, '#ffffff', 2.4);
    hits.add(closeX - closeR - 6, closeY - closeR - 6, closeR * 2 + 12, closeR * 2 + 12, () => {
      soundFX.playClick();
      this.activeStation = null;
    });

    curY += headerH;

    // Resource strip (sleek dark forged slate)
    drawActivityPanel(ctx, 'mine', resX, curY, innerW, resH, {
      radius: 9,
      variant: 'dark',
      borderWidth: 1.4,
      shadow: false,
    });
    const segW = innerW / 5;
    const ptCx = resX + segW * 0.5;
    drawVectorIcon(ctx, 'zap', ptCx - 16, curY + resH / 2, 12, '#fde047', 2.1);
    drawOutlinedText(ctx, `${pts}`, ptCx + 5, curY + resH / 2 + 0.5, {
      font: `900 ${compact ? 10.5 : 11.5}px ${FONT_NUM}`,
      fill: '#fde68a',
      stroke: '#0f172a',
      lineWidth: 1.8,
      maxWidth: segW - 20,
    });
    ctx.save();
    ctx.strokeStyle = 'rgba(201, 160, 86, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(resX + segW, curY + 6);
    ctx.lineTo(resX + segW, curY + resH - 6);
    ctx.stroke();
    ctx.restore();
    MATERIAL_TIER_ORDER.forEach((tier, idx) => {
      const mCx = resX + segW * (idx + 1.5);
      const amt = mats[tier] || 0;
      drawMaterialIcon(ctx, tier, mCx - 13, curY + resH / 2, compact ? 15 : 17);
      drawOutlinedText(ctx, `${amt}`, mCx + 7, curY + resH / 2 + 0.5, {
        font: `900 ${compact ? 10.5 : 11.5}px ${FONT_NUM}`,
        fill: amt > 0 ? ORE_COLOR_MAP[tier] : '#94a3b8',
        stroke: '#0f172a',
        lineWidth: 1.8,
        maxWidth: segW - 20,
      });
    });

    curY += resH + gap;

    this._drawForgeSectionLabel(ctx, resX, curY, innerW, '主力矿具 · 升阶配额', '#92400e');
    curY += secH + 4;

    const pickAccent = (nextPick && nextPick.accentColor) || curPick.accentColor || '#0284c7';
    drawActivityPanel(ctx, 'mine', resX, curY, innerW, pickH, {
      radius: 12,
      variant: 'card',
      borderColor: '#0284c7',
      borderWidth: 1.8,
      shadow: true,
    });

    const pMedS = compact ? 36 : 40;
    const pMedX = resX + 10;
    const pMedY = curY + 10;
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = pickAccent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(pMedX, pMedY, pMedS, pMedS, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, nextPick ? 'hammer' : 'crown', pMedX + pMedS / 2, pMedY + pMedS / 2, compact ? 18 : 20, pickAccent, 2.2);

    const pInfoX = pMedX + pMedS + 10;
    const pInfoW = innerW - (pInfoX - resX) - 10;
    if (nextPick) {
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${compact ? 11.5 : 12.5}px ${FONT_STACK}`;
      ctx.fillStyle = th.textDark;
      ctx.fillText(`T${curPick.tier} ${curPick.name} → T${nextPick.tier} ${nextPick.name}`, pInfoX, pMedY + 12, pInfoW);
      ctx.font = `800 ${compact ? 10 : 10.5}px ${FONT_STACK}`;
      ctx.fillStyle = '#047857';
      ctx.fillText(`每日掘进配额：${curPick.dailyLimit}次 → ${nextPick.dailyLimit}次`, pInfoX, pMedY + (compact ? 28 : 30), pInfoW);
      ctx.restore();

      const coreId = nextPick.unlockBossCoreId;
      const coreOk = !coreId || (cores[coreId] || 0) >= 1;
      const matTier = nextPick.upgradeMatTier || 'green';
      const matAmt = nextPick.upgradeMatAmount || 0;
      const haveMat = mats[matTier] || 0;
      const matOk = haveMat >= matAmt;
      const ptsCost = nextPick.upgradePoints || 0;
      const ptsOk = pts >= ptsCost;
      const allOk = coreOk && matOk && ptsOk;

      const chipY = curY + (compact ? 52 : 57);
      const chipH = compact ? 21 : 23;
      const chipGap = 5;
      const chips = [];
      if (coreId) {
        chips.push({
          type: 'core',
          ok: coreOk,
          label: coreOk ? `${nextPick.unlockBossCoreName || '首领核心'} ✓` : `${nextPick.unlockBossCoreName || '首领核心'}`,
        });
      }
      chips.push({ type: 'mat', matTier, ok: matOk, label: `${haveMat}/${matAmt}` });
      chips.push({ type: 'pts', ok: ptsOk, label: `${pts}/${ptsCost}点` });
      const chipW = (innerW - 20 - chipGap * (chips.length - 1)) / chips.length;
      chips.forEach((ch, ci) => {
        const cx = resX + 10 + ci * (chipW + chipGap);
        ctx.save();
        ctx.fillStyle = ch.ok ? '#dcfce7' : '#fee2e2';
        ctx.strokeStyle = ch.ok ? '#16a34a' : '#dc2626';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(cx, chipY, chipW, chipH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        const midY = chipY + chipH / 2;
        if (ch.type === 'core') {
          drawVectorIcon(ctx, ch.ok ? 'check' : 'lock', cx + 10, midY, 10, ch.ok ? '#15803d' : '#b91c1c', 2.2);
          ctx.save();
          ctx.font = `800 9.5px ${FONT_STACK}`;
          ctx.fillStyle = ch.ok ? '#14532d' : '#7f1d1d';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch.label, cx + 19, midY + 0.5, chipW - 22);
          ctx.restore();
        } else if (ch.type === 'mat') {
          drawMaterialIcon(ctx, ch.matTier, cx + 12, midY, 13);
          ctx.save();
          ctx.font = `900 9.5px ${FONT_NUM}`;
          ctx.fillStyle = ch.ok ? '#14532d' : '#7f1d1d';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch.label, cx + chipW / 2 + 7, midY + 0.5, chipW - 22);
          ctx.restore();
        } else {
          drawVectorIcon(ctx, 'zap', cx + 10, midY, 10, ch.ok ? '#b45309' : '#b91c1c', 2);
          ctx.save();
          ctx.font = `900 9.5px ${FONT_NUM}`;
          ctx.fillStyle = ch.ok ? '#14532d' : '#7f1d1d';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch.label, cx + chipW / 2 + 6, midY + 0.5, chipW - 20);
          ctx.restore();
        }
      });

      const pBtnX = resX + 10;
      const pBtnY = curY + pickH - (compact ? 34 : 38);
      const pBtnW = innerW - 20;
      const pBtnH = compact ? 27 : 30;
      drawActivityActionButton(ctx, pBtnX, pBtnY, pBtnW, pBtnH, {
        radius: 8,
        tone: 'amber',
        active: allOk,
        disabled: !allOk,
      });
      drawOutlinedText(
        ctx,
        allOk
          ? `立即升阶「${nextPick.name}」`
          : !coreOk
            ? `通关第 ${nextPick.unlockBossStage} 关首领解锁核心`
            : '升阶材料或矿点不足',
        pBtnX + pBtnW / 2,
        pBtnY + pBtnH / 2 + 0.5,
        {
          font: `900 ${compact ? 11 : 11.5}px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: allOk ? '#7c2d12' : '#334155',
          lineWidth: 2.1,
          maxWidth: pBtnW - 12,
        }
      );
      hits.add(pBtnX, pBtnY, pBtnW, pBtnH, () => {
        this._upgradePickaxe();
      });
    } else {
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 12.5px ${FONT_STACK}`;
      ctx.fillStyle = '#92400e';
      ctx.fillText(`T${curPick.tier} ${curPick.name} · 已达最高神阶`, pInfoX, pMedY + 12, pInfoW);
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = th.textMuted;
      ctx.fillText(`每日掘进配额：${curPick.dailyLimit} 次 · 解锁全阶紫金矿脉`, pInfoX, pMedY + 30, pInfoW);
      ctx.restore();
      const badgeY = curY + pickH - 28;
      ctx.save();
      ctx.fillStyle = '#dcfce7';
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(resX + 10, badgeY, innerW - 20, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 10px ${FONT_STACK}`;
      ctx.fillStyle = '#14532d';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓ 主力矿具已完成全部升阶', resX + innerW / 2, badgeY + 10);
      ctx.restore();
    }

    curY += pickH + gap;

    this._drawForgeSectionLabel(ctx, resX, curY, innerW, '专业工具 · 永久强化', '#0369a1');
    curY += secH + 4;

    const toolIcons = { drill: 'hammer', lamp: 'flame', radar: 'compass' };
    const toolStatText = {
      drill: (lv) => `破岩威力 +${lv - 1} · 击碎硬岩更省力`,
      lamp: (lv) => `初始能量 +${(lv - 1) * 3} · 每级额外 +3`,
      radar: (lv) => `勘探显露 Lv.${lv} · 提升高阶晶矿率`,
    };

    MINE_TOOL_ORDER.forEach((tid, i) => {
      const cfg = MINE_TOOLS[tid];
      if (!cfg) return;
      const lv = Math.max(1, tools[tid] || 1);
      const isMax = lv >= cfg.maxLevel;
      const cost = getMineToolUpgradeCost(tid, lv);
      const canBuy = !isMax && pts >= cost;
      const accent = cfg.accentColor || '#0284c7';
      const cardY = curY + i * (toolH + toolGap);

      drawActivityPanel(ctx, 'mine', resX, cardY, innerW, toolH, {
        radius: 12,
        variant: 'card',
        borderColor: canBuy ? accent : th.cardBorder,
        borderWidth: canBuy ? 1.8 : 1.3,
        shadow: false,
      });

      const mS = compact ? 38 : 42;
      const mX = resX + 10;
      const mY = Math.round(cardY + (toolH - mS) / 2);
      ctx.save();
      ctx.fillStyle = '#1f2937';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(mX, mY, mS, mS, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawVectorIcon(ctx, toolIcons[tid] || 'hammer', mX + mS / 2, mY + mS / 2, compact ? 19 : 21, accent, 2.2);

      const uBtnW = 70;
      const uBtnH = compact ? 40 : 44;
      const uBtnX = resX + innerW - uBtnW - 9;
      const uBtnY = Math.round(cardY + (toolH - uBtnH) / 2);

      const tx = mX + mS + 9;
      const tw = uBtnX - tx - 7;
      const lvLabel = `Lv.${lv}/${cfg.maxLevel}`;
      ctx.save();
      ctx.font = `900 12.5px ${FONT_STACK}`;
      ctx.fillStyle = th.textDark;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.name, tx, cardY + (compact ? 17 : 19), Math.max(48, tw - 48));

      ctx.font = `800 9.5px ${FONT_NUM}`;
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'right';
      ctx.fillText(lvLabel, tx + tw, cardY + (compact ? 17 : 19));

      const statLine = toolStatText[tid] ? toolStatText[tid](lv) : cfg.shortName;
      ctx.font = `700 ${compact ? 9.5 : 10}px ${FONT_STACK}`;
      ctx.fillStyle = th.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText(statLine, tx, cardY + (compact ? 33 : 36), tw);
      ctx.restore();

      const barY = cardY + toolH - (compact ? 16 : 18);
      const barH = 6;
      const pct = Math.min(1, lv / Math.max(1, cfg.maxLevel));
      ctx.save();
      ctx.fillStyle = '#e2d9c8';
      ctx.beginPath();
      ctx.roundRect(tx, barY, tw, barH, 3);
      ctx.fill();
      ctx.fillStyle = isMax ? '#d97706' : accent;
      ctx.beginPath();
      ctx.roundRect(tx, barY, Math.max(6, tw * pct), barH, 3);
      ctx.fill();
      ctx.restore();

      drawActivityActionButton(ctx, uBtnX, uBtnY, uBtnW, uBtnH, {
        radius: 9,
        tone: isMax ? 'gold' : 'blue',
        active: canBuy,
        disabled: !canBuy && !isMax,
      });
      if (isMax) {
        drawOutlinedText(ctx, '已满级', uBtnX + uBtnW / 2, uBtnY + uBtnH / 2 + 0.5, {
          font: `900 11px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#78350f',
          lineWidth: 2,
        });
      } else {
        drawOutlinedText(ctx, '升级', uBtnX + uBtnW / 2, uBtnY + uBtnH * 0.34, {
          font: `900 11.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: canBuy ? '#0c4a6e' : '#334155',
          lineWidth: 2,
        });
        drawOutlinedText(ctx, `${cost}点`, uBtnX + uBtnW / 2, uBtnY + uBtnH * 0.71, {
          font: `900 10px ${FONT_NUM}`,
          fill: canBuy ? '#fef08a' : '#f1f5f9',
          stroke: canBuy ? '#0c4a6e' : '#334155',
          lineWidth: 1.8,
        });
      }
      hits.add(uBtnX - 2, uBtnY - 2, uBtnW + 4, uBtnH + 4, () => {
        this._upgradeTool(tid);
      });
    });
  }

  _drawForgeSectionLabel(ctx, x, y, w, text, color) {
    ctx.save();
    ctx.font = `900 10.5px ${FONT_STACK}`;
    const textW = ctx.measureText(text).width;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 2, y + 8);
    const lineStart = x + textW + 10;
    if (lineStart < x + w - 4) {
      ctx.strokeStyle = `${color}40`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lineStart, y + 8);
      ctx.lineTo(x + w, y + 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderLiftModal(ctx, W, H, hits, topY, botBase) {
    const clears = this.save.mineActivityClears || 0;
    const deepest = this.save.mineDeepestFloor || 0;
    const quota = getDailyMineQuotaStatus(this.save, this.todayKey);
    const modalSprite = getSprite('activity_modal_mine');
    if (!modalSprite) getArt(GAME_IMAGES.activityModalMine);
    const th = getActivityTheme('mine');

    const modalW = Math.min(346, W - 36);
    const padX = 12;
    const headerH = 58;
    const quotaH = 34;
    const tierCardH = 72;
    const tierGap = 9;
    const footerBtnH = 44;
    const modalH = 26 + headerH + 6 + quotaH + 10 + 22 + MINE_ACTIVITY_TIERS.length * tierCardH + (MINE_ACTIVITY_TIERS.length - 1) * tierGap + 14 + footerBtnH + 18;
    const mx = Math.round((W - modalW) / 2);
    const my = Math.max(topY + 34, Math.min(botBase - modalH - 18, Math.round((topY + botBase - modalH) / 2)));

    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this.activeStation = null;
    });
    hits.add(mx, my, modalW, modalH, () => {});

    const inner = drawActivityModalFrame(ctx, modalSprite, 'mine', mx, my, modalW, modalH, { radius: 18 });
    const innerW = inner.w - padX * 2;
    const lx = inner.x + padX;
    let curY = inner.y + 10;

    // Header crest + title + close
    const crestS = 44;
    ctx.save();
    ctx.fillStyle = '#1f2937';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx, curY + 2, crestS, crestS, 11);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, 'compass', lx + crestS / 2, curY + 2 + crestS / 2, 22, '#7dd3fc', 2.2);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 18px ${FONT_STACK}`;
    ctx.fillStyle = th.textDark;
    ctx.fillText('竖井升降梯', lx + crestS + 11, curY + 17);
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = th.textMuted;
    ctx.fillText('选择目标矿层 · 乘梯下井掘进', lx + crestS + 11, curY + 36);
    ctx.restore();

    const closeR = 15;
    const closeX = inner.x + inner.w - padX - closeR;
    const closeY = curY + 19;
    drawActivityActionButton(ctx, closeX - closeR, closeY - closeR, closeR * 2, closeR * 2, {
      radius: closeR,
      tone: 'dark',
      lipDepth: 1.6,
    });
    drawVectorIcon(ctx, 'close', closeX, closeY, 13, '#ffffff', 2.4);
    hits.add(closeX - closeR - 6, closeY - closeR - 6, closeR * 2 + 12, closeR * 2 + 12, () => {
      soundFX.playClick();
      this.activeStation = null;
    });

    curY += headerH;

    // Quota & depth status strip
    drawActivityPanel(ctx, 'mine', lx, curY, innerW, quotaH, {
      radius: 9,
      variant: 'dark',
      borderWidth: 1.4,
      shadow: false,
    });
    const curGems = Number.isFinite(Number(this.save.gems)) ? Number(this.save.gems) : 0;
    const costText = quota.gemCost > 0 ? `本趟 ${quota.gemCost}钻石` : `本趟 ${quota.staminaCost}体力`;
    drawOutlinedText(ctx, `今日配额 ${quota.remaining}/${quota.limit}  ·  ${costText}  ·  最深 B${deepest}F`, lx + innerW / 2, curY + quotaH / 2 + 0.5, {
      font: `800 10.5px ${FONT_NUM}`,
      fill: '#fef3c7',
      stroke: '#0f172a',
      lineWidth: 1.8,
      maxWidth: innerW - 14,
    });
    curY += quotaH + 10;

    this._drawForgeSectionLabel(ctx, lx, curY, innerW, '选择下潜矿层', '#0f4c5c');
    curY += 22;

    const tierDropIcons = [
      ['green', 'blue'],
      ['blue', 'purple'],
      ['purple', 'gold'],
    ];

    MINE_ACTIVITY_TIERS.forEach((tier, i) => {
      const reqDeep = tier.unlockDeepestFloor || 0;
      const unl = clears >= tier.unlockClears || (reqDeep > 0 && deepest >= reqDeep);
      const sel = this.selectedTierId === tier.id;
      const cardY = curY + i * (tierCardH + tierGap);
      const accent = tier.accentColor || '#0284c7';

      drawActivityPanel(ctx, 'mine', lx, cardY, innerW, tierCardH, {
        radius: 12,
        variant: sel ? 'card' : 'soft',
        borderColor: sel ? '#059669' : unl ? accent : '#cbd5e1',
        borderWidth: sel ? 2.4 : 1.4,
        shadow: sel,
        tintColor: !unl ? '#64748b' : null,
        tintAlpha: !unl ? 0.14 : 0,
      });

      const iconS = 44;
      const iconX = lx + 11;
      const iconY = cardY + Math.round((tierCardH - iconS) / 2);
      ctx.save();
      ctx.fillStyle = unl ? '#1e293b' : '#475569';
      ctx.strokeStyle = sel ? '#10b981' : unl ? accent : '#94a3b8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(iconX, iconY, iconS, iconS, 11);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawVectorIcon(ctx, unl ? 'arrowDown' : 'lock', iconX + iconS / 2, iconY + iconS / 2, 20, unl ? (sel ? '#6ee7b7' : accent) : '#cbd5e1', 2.3);

      const tx = iconX + iconS + 10;
      const tw = innerW - (tx - lx) - 74;
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 13.5px ${FONT_STACK}`;
      ctx.fillStyle = unl ? th.textDark : '#64748b';
      ctx.fillText(tier.name, tx, cardY + 23, tw);
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = unl ? th.textMuted : '#64748b';
      ctx.fillText(
        unl ? `推荐战力 · 主产矿材` : `达 B${reqDeep}F 或撤离${tier.unlockClears}次解锁`,
        tx,
        cardY + 41,
        tw + 14
      );
      ctx.restore();

      const icons = tierDropIcons[i] || ['green'];
      icons.forEach((mk, mi) => {
        drawMaterialIcon(ctx, mk, tx + 9 + mi * 22, cardY + 57, 16);
      });

      const badgeW = 62;
      const badgeH = 26;
      const badgeX = lx + innerW - badgeW - 10;
      const badgeY = cardY + Math.round((tierCardH - badgeH) / 2);
      if (sel && unl) {
        drawActivityActionButton(ctx, badgeX, badgeY, badgeW, badgeH, {
          radius: 8,
          tone: 'emerald',
          lipDepth: 1.4,
        });
        drawOutlinedText(ctx, '已选', badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#064e3b',
          lineWidth: 2,
        });
      } else {
        drawActivityPanel(ctx, 'mine', badgeX, badgeY, badgeW, badgeH, {
          radius: 8,
          variant: 'light',
          borderColor: unl ? '#94a3b8' : '#cbd5e1',
          borderWidth: 1.2,
          shadow: false,
        });
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.fillStyle = unl ? th.textDark : '#64748b';
        ctx.fillText(unl ? '点击选择' : '未解锁', badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5);
        ctx.restore();
      }

      hits.add(lx, cardY, innerW, tierCardH, () => {
        soundFX.playClick();
        if (!unl) {
          this.showToast(`下潜至 B${reqDeep}F 或撤离 ${tier.unlockClears} 次解锁「${tier.name}」`);
          return;
        }
        this.selectedTierId = tier.id;
        this.onUpdateSave((prev) => ({ ...prev, mineActivitySelectedTier: tier.id }));
      });
    });

    const activeTier = MINE_ACTIVITY_TIERS.find((t) => t.id === this.selectedTierId) || MINE_ACTIVITY_TIERS[0];
    const costOk = quota.staminaCost > 0 ? (this.save.stamina || 0) >= quota.staminaCost : curGems >= quota.gemCost;
    const ok = quota.canEnter && costOk;
    const ctaY = curY + MINE_ACTIVITY_TIERS.length * tierCardH + (MINE_ACTIVITY_TIERS.length - 1) * tierGap + 14;
    drawActivityActionButton(ctx, lx, ctaY, innerW, footerBtnH, {
      radius: 12,
      tone: quota.gemCost > 0 ? 'purple' : 'emerald',
      active: ok,
      disabled: !ok,
    });
    drawOutlinedText(
      ctx,
      !quota.canEnter
        ? `今日配额已满 (0/${quota.limit})`
        : quota.gemCost > 0
          ? `乘梯下井 · ${activeTier.name.slice(0, 4)} (${quota.gemCost}钻)`
          : `乘梯下井 · ${activeTier.name.slice(0, 4)} (${quota.staminaCost}体力)`,
      lx + innerW / 2,
      ctaY + footerBtnH / 2 + 0.5,
      {
        font: `900 13px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: ok ? (quota.gemCost > 0 ? '#4c1d95' : '#064e3b') : '#334155',
        lineWidth: 2.5,
        maxWidth: innerW - 18,
      }
    );
    hits.add(lx, ctaY, innerW, footerBtnH + 2, () => {
      soundFX.playClick();
      this._startVerticalShaftRun(activeTier);
    });
  }

  _renderCampModal(ctx, W, H, hits, topY, botBase) {
    const mats = this.save.materials || {};
    const deepest = this.save.mineDeepestFloor || 0;
    const pts = Math.max(0, this.save.minePoints || 0);
    const clears = this.save.mineActivityClears || 0;
    const modalSprite = getSprite('activity_modal_mine');
    if (!modalSprite) getArt(GAME_IMAGES.activityModalMine);
    const th = getActivityTheme('mine');

    const modalW = Math.min(346, W - 36);
    const padX = 12;
    const headerH = 58;
    const kpiH = 54;
    const gridCellH = 74;
    const gridGap = 9;
    const btnH = 42;
    const modalH = 26 + headerH + 6 + kpiH + 10 + 22 + gridCellH * 2 + gridGap + 14 + btnH + 18;
    const mx = Math.round((W - modalW) / 2);
    const my = Math.max(topY + 34, Math.min(botBase - modalH - 18, Math.round((topY + botBase - modalH) / 2)));

    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this.activeStation = null;
    });
    hits.add(mx, my, modalW, modalH, () => {});

    const inner = drawActivityModalFrame(ctx, modalSprite, 'mine', mx, my, modalW, modalH, { radius: 18 });
    const innerW = inner.w - padX * 2;
    const lx = inner.x + padX;
    let curY = inner.y + 10;

    // Header crest + title + close
    const crestS = 44;
    ctx.save();
    ctx.fillStyle = '#1f2937';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx, curY + 2, crestS, crestS, 11);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, 'flame', lx + crestS / 2, curY + 2 + crestS / 2, 22, '#fbbf24', 2.2);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 18px ${FONT_STACK}`;
    ctx.fillStyle = th.textDark;
    ctx.fillText('营火仓库', lx + crestS + 11, curY + 17);
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = th.textMuted;
    ctx.fillText('清点矿藏库存 · 战绩与强化矿点', lx + crestS + 11, curY + 36);
    ctx.restore();

    const closeR = 15;
    const closeX = inner.x + inner.w - padX - closeR;
    const closeY = curY + 19;
    drawActivityActionButton(ctx, closeX - closeR, closeY - closeR, closeR * 2, closeR * 2, {
      radius: closeR,
      tone: 'dark',
      lipDepth: 1.6,
    });
    drawVectorIcon(ctx, 'close', closeX, closeY, 13, '#ffffff', 2.4);
    hits.add(closeX - closeR - 6, closeY - closeR - 6, closeR * 2 + 12, closeR * 2 + 12, () => {
      soundFX.playClick();
      this.activeStation = null;
    });

    curY += headerH;

    // 3 KPI tiles
    const kpiGap = 6;
    const kpiW = (innerW - kpiGap * 2) / 3;
    [
      { label: '最深记录', val: `B${deepest}F`, col: '#b45309' },
      { label: '强化矿点', val: `${pts}`, col: '#0284c7' },
      { label: '安全撤离', val: `${clears}次`, col: '#047857' },
    ].forEach((k, i) => {
      const kx = lx + i * (kpiW + kpiGap);
      drawActivityPanel(ctx, 'mine', kx, curY, kpiW, kpiH, {
        radius: 10,
        variant: 'card',
        shadow: false,
      });
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = th.textMuted;
      ctx.fillText(k.label, kx + kpiW / 2, curY + 18);
      ctx.font = `900 16px ${FONT_NUM}`;
      ctx.fillStyle = k.col;
      ctx.fillText(k.val, kx + kpiW / 2, curY + 38);
      ctx.restore();
    });

    curY += kpiH + 10;
    this._drawForgeSectionLabel(ctx, lx, curY, innerW, '当前矿藏库存', '#92400e');
    curY += 22;

    const cellW = (innerW - gridGap) / 2;
    MATERIAL_TIER_ORDER.forEach((tier, idx) => {
      const row = Math.floor(idx / 2);
      const col = idx % 2;
      const cx = lx + col * (cellW + gridGap);
      const cy = curY + row * (gridCellH + gridGap);
      const amt = mats[tier] || 0;
      const cfg = MATERIAL_TIERS[tier] || {};
      const accent = ORE_COLOR_MAP[tier] || '#94a3b8';

      drawActivityPanel(ctx, 'mine', cx, cy, cellW, gridCellH, {
        radius: 12,
        variant: 'card',
        borderColor: amt > 0 ? accent : th.cardBorder,
        borderWidth: amt > 0 ? 1.8 : 1.3,
        shadow: false,
      });
      ctx.save();
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.roundRect(cx + 10, cy + 15, 44, 44, 11);
      ctx.fill();
      ctx.restore();
      drawMaterialIcon(ctx, tier, cx + 32, cy + 37, 28);

      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = th.textMuted;
      ctx.fillText(cfg.name || tier, cx + 62, cy + 25, cellW - 70);
      ctx.font = `900 20px ${FONT_NUM}`;
      ctx.fillStyle = amt > 0 ? th.textDark : '#94a3b8';
      ctx.fillText(`${amt}`, cx + 62, cy + 48, cellW - 70);
      ctx.restore();
    });

    const btnY = curY + gridCellH * 2 + gridGap + 14;
    const btnGap = 10;
    const btnW = (innerW - btnGap) / 2;
    drawActivityActionButton(ctx, lx, btnY, btnW, btnH, {
      radius: 10,
      tone: 'amber',
    });
    drawOutlinedText(ctx, '前往矿具锻坊', lx + btnW / 2, btnY + btnH / 2 + 0.5, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#7c2d12',
      lineWidth: 2.2,
    });
    hits.add(lx, btnY, btnW, btnH + 2, () => {
      soundFX.playClick();
      this.activeStation = 'forge';
    });

    drawActivityActionButton(ctx, lx + btnW + btnGap, btnY, btnW, btnH, {
      radius: 10,
      tone: 'slate',
    });
    drawOutlinedText(ctx, '关闭仓库', lx + btnW + btnGap + btnW / 2, btnY + btnH / 2 + 0.5, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#1e293b',
      lineWidth: 2.2,
    });
    hits.add(lx + btnW + btnGap, btnY, btnW, btnH + 2, () => {
      soundFX.playClick();
      this.activeStation = null;
    });
  }

  _renderVisitors(ctx, ox, oy, mapW, mapH, zoom, viewW) {
    const boundsLeft = Math.max(ox, 0);
    const boundsRight = Math.min(ox + mapW, viewW || this.viewportW || mapW);
    this.visitors.forEach((v, idx) => {
      const vx = ox + (v.xPct / 100) * mapW;
      const footY = oy + (v.yPct / 100) * mapH + 14 * zoom;
      const bodySz = 52 * zoom;
      const bob = Math.sin(this.animTime * 4 + idx * 1.3) * 1.6 * zoom;
      const body = getNpcIcon(v.id);
      const head = !body ? getNpcHeadIcon(v.id) : null;

      ctx.fillStyle = 'rgba(20, 11, 5, 0.36)';
      ctx.beginPath();
      ctx.ellipse(vx, footY, 15 * zoom, 4.5 * zoom, 0, 0, Math.PI * 2);
      ctx.fill();

      if (body) {
        ctx.save();
        ctx.translate(vx, footY - bob);
        ctx.rotate(Math.sin(this.animTime * 2.5 + idx) * 0.03);
        ctx.drawImage(body, -bodySz / 2, -bodySz, bodySz, bodySz);
        ctx.restore();
      } else if (head) {
        const vy = footY - 14 * zoom - bob;
        ctx.save();
        ctx.beginPath();
        ctx.arc(vx, vy, 13 * zoom, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(ctx, head, vx - 13 * zoom, vy - 13 * zoom, 26 * zoom, 26 * zoom, 1.05);
        ctx.restore();
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(vx, vy, 13 * zoom, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (v.chatter && v.chatterTimer > 1.8) {
        drawClampedChatterBubble(ctx, v.chatter, vx, footY - bodySz - 20, boundsLeft, boundsRight, {
          font: `700 9px ${FONT_STACK}`,
          maxWidth: 160,
          height: 18,
        });
      }
    });
  }

  _renderSurfaceHero(ctx, ox, oy, mapW, mapH, zoom) {
    const hx = ox + (this.heroPos.xPct / 100) * mapW;
    const footY = oy + (this.heroPos.yPct / 100) * mapH + 16 * zoom;
    const walking = this.heroPos.walking;
    const bob = walking
      ? Math.abs(Math.sin(this.animTime * 14)) * 5 * zoom
      : Math.sin(this.animTime * 3.2) * 1.8 * zoom;
    const tilt = walking ? Math.sin(this.animTime * 14) * 0.08 : 0;
    const classId = this.save.activeHeroClass || 'gun';
    const chibi = getHeroClassChibiImage(classId);
    const bodySz = 52 * zoom;
    const faceDir = this.heroPos.facing < 0 ? -1 : 1;

    // Ground highlight ring + soft shadow (homeland style)
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
    ctx.beginPath();
    ctx.ellipse(hx, footY, 19 * zoom, 6.2 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(20, 11, 5, 0.44)';
    ctx.beginPath();
    ctx.ellipse(hx, footY, 15 * zoom * (walking ? 0.88 : 1), 4.6 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (chibi) {
      ctx.save();
      ctx.translate(hx, footY - bob);
      ctx.rotate(tilt);
      ctx.scale(faceDir, 1);
      ctx.drawImage(chibi, -bodySz / 2, -bodySz, bodySz, bodySz);
      ctx.restore();
    } else {
      const avatar = getHeroClassAvatarImage(classId);
      const r = 17 * zoom;
      const hy = footY - r - bob;
      if (avatar) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(ctx, avatar, hx - r, hy - r, r * 2, r * 2, 1.06);
        ctx.restore();
      } else {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawOutlinedText(ctx, '我', hx, footY - bodySz - bob - 6, {
      font: `900 10px ${FONT_STACK}`,
      fill: '#fde047',
      stroke: '#291708',
      lineWidth: 2.5,
    });
  }

  _renderMapHud(ctx, W, H, safeTop, safeBottom, hits) {
    const quota = getDailyMineQuotaStatus(this.save, this.todayKey);
    const mineHudSprite = getSprite('activity_hud_mine');
    if (!mineHudSprite) getArt(GAME_IMAGES.activityHudMine);

    const barX = 16;
    const barY = safeTop + 18;
    const barW = W - 32;
    const barH = this.digRun ? 64 : 56;
    drawActivityHudBanner(ctx, mineHudSprite, 'mine', barX, barY, barW, barH);

    const exitBtnW = this.digRun ? 58 : 68;
    const exitBtnH = this.digRun ? 42 : 34;
    const exitBtnX = barX + 10;
    const exitBtnY = barY + Math.round((barH - exitBtnH) / 2);
    drawActivityActionButton(ctx, exitBtnX, exitBtnY, exitBtnW, exitBtnH, {
      radius: 9,
      tone: 'bronze',
      faceted: true,
      lipDepth: 1.5,
    });
    drawVectorIcon(ctx, 'arrowLeft', exitBtnX + 14, exitBtnY + exitBtnH / 2, 12, '#fef3c7', 2.4);
    drawOutlinedText(ctx, this.digRun ? '撤离' : '回村', exitBtnX + 25, exitBtnY + exitBtnH / 2, {
      font: `900 11px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1b1006',
      lineWidth: 2.2,
      align: 'left',
    });
    hits.add(exitBtnX, exitBtnY, exitBtnW, exitBtnH + 2, () => {
      soundFX.playClick();
      if (this.digRun) {
        this._extractShaftRun('已乘坐升降篮安全回到营地，收获全部入库！');
        return;
      }
      if (this.onExitToHomeland) this.onExitToHomeland();
    });

    if (this.digRun) {
      const run = this.digRun;
      const hudX = exitBtnX + exitBtnW + 8;
      const hudW = barX + barW - 10 - hudX;

      // Top Row: Tier + Depth on left, Energy Bar + Bolt on right (tracked in hudSlots.energy)
      drawOutlinedText(ctx, `${run.tier.name.slice(0, 4)} · B${run.maxFloorReached}F`, hudX, barY + 20, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#1b1006',
        lineWidth: 2.4,
        align: 'left',
        maxWidth: Math.max(82, hudW - 122),
      });

      const ePulse = this.hudPulse.energy || 0;
      const eBarW = Math.min(126, Math.max(88, hudW * 0.46));
      const eBarX = hudX + hudW - eBarW;
      const eBarY = barY + 11;
      const eBarH = 18;
      this.hudSlots.energy = { x: eBarX + 12, y: eBarY + eBarH / 2 };

      const isLowE = run.energy <= 5 && run.energy > 0;
      const isCritE = run.energy <= 2;
      const lowPulse = isLowE || isCritE ? 0.5 + 0.5 * Math.sin(this.animTime * (isCritE ? 9 : 5.5)) : 0;
      ctx.save();
      if (ePulse > 0 || lowPulse > 0) {
        const sc = 1 + ePulse * 0.08 + lowPulse * (isCritE ? 0.04 : 0.02);
        ctx.translate(eBarX + eBarW / 2, eBarY + eBarH / 2);
        ctx.scale(sc, sc);
        ctx.translate(-(eBarX + eBarW / 2), -(eBarY + eBarH / 2));
      }
      ctx.fillStyle = '#140c06';
      ctx.strokeStyle = ePulse > 0 ? '#67e8f9' : isCritE ? '#fb7185' : isLowE ? '#f59e0b' : '#d9a441';
      ctx.lineWidth = ePulse > 0 || isCritE ? 2.0 : 1.5;
      ctx.beginPath();
      ctx.roundRect(eBarX, eBarY, eBarW, eBarH, 9);
      ctx.fill();
      ctx.stroke();

      const eRatio = Math.max(0, Math.min(1, run.energy / Math.max(1, run.maxEnergy)));
      if (eRatio > 0) {
        ctx.fillStyle = makeLinearGradient(ctx, eBarX, eBarY, eBarX + eBarW, eBarY, [
          [0, run.energy <= 6 ? '#f43f5e' : ePulse > 0 ? '#22d3ee' : '#0284c7'],
          [1, run.energy <= 6 ? '#fb7185' : ePulse > 0 ? '#4ade80' : '#38bdf8'],
        ]);
        ctx.beginPath();
        ctx.roundRect(eBarX + 1.5, eBarY + 1.5, Math.max(8, (eBarW - 3) * eRatio), eBarH - 3, 7.5);
        ctx.fill();
      }
      drawVectorIcon(
        ctx,
        'zap',
        eBarX + 10,
        eBarY + eBarH / 2,
        11 * (1 + ePulse * 0.2 + lowPulse * 0.14),
        isCritE ? '#fda4af' : '#bae6fd',
        2.2
      );
      drawOutlinedText(ctx, `${run.energy}/${run.maxEnergy}`, eBarX + eBarW / 2 + 6, eBarY + eBarH / 2 + 0.5, {
        font: `900 10px ${FONT_NUM}`,
        fill: isCritE ? '#fecdd3' : '#fef3c7',
        stroke: '#1b1006',
        lineWidth: 2.4,
      });
      ctx.restore();

      const dm = run.materialDrops;
      const slotY = barY + 45;
      const slots = [
        { key: 'green', type: 'mat', val: dm.green || 0, col: '#86efac' },
        { key: 'blue', type: 'mat', val: dm.blue || 0, col: '#7dd3fc' },
        { key: 'purple', type: 'mat', val: dm.purple || 0, col: '#d8b4fe' },
        { key: 'gold', type: 'mat', val: dm.gold || 0, col: '#fde047' },
        { key: 'coin', type: 'res', val: run.coinsEarned || 0, col: '#fef08a' },
        { key: 'gem', type: 'res', val: run.gemsEarned || 0, col: '#5eead4' },
      ];
      const slotW = hudW / slots.length;
      slots.forEach((sl, idx) => {
        const sx = hudX + idx * slotW;
        const p = this.hudPulse[sl.key] || 0;
        const sc = 1 + p * 0.26;
        const iconCx = sx + 8;
        this.hudSlots[sl.key] = { x: iconCx, y: slotY };
        if (sl.type === 'mat') {
          drawMaterialIcon(ctx, sl.key, iconCx, slotY, Math.round(14 * sc));
        } else {
          drawResourceIcon(ctx, sl.key, iconCx, slotY, Math.round(14 * sc));
        }
        drawOutlinedText(ctx, `${sl.val}`, sx + 17, slotY + 0.5, {
          font: `900 ${Math.round(10 * (1 + p * 0.14))}px ${FONT_NUM}`,
          fill: sl.val > 0 ? sl.col : '#a89274',
          stroke: '#1b1006',
          lineWidth: 2.2,
          align: 'left',
          maxWidth: Math.max(18, slotW - 18),
        });
      });
    } else {
      const hudX = exitBtnX + exitBtnW + 8;
      const maxHudW = barX + barW - 12 - hudX;
      drawOutlinedText(ctx, '垂直矿井 · 地表工坊与竖井', hudX, barY + 20, {
        font: `900 12px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#1b1006',
        lineWidth: 2.5,
        align: 'left',
        maxWidth: maxHudW,
      });
      drawOutlinedText(
        ctx,
        `${quota.pickaxe.name} · 今日${quota.remaining}/${quota.limit}次 · 深B${this.save.mineDeepestFloor || 0}F · 矿点${this.save.minePoints || 0}`,
        hudX,
        barY + 38,
        {
          font: `800 10px ${FONT_NUM}`,
          fill: '#fde68a',
          stroke: '#1b1006',
          lineWidth: 2.2,
          align: 'left',
          maxWidth: maxHudW,
        }
      );
    }

    if (this.digRun) {
      const botY = H - safeBottom - 62;
      const botW = W - 20;
      drawActivityPanel(ctx, 'mine', 10, botY - 4, botW, 58, {
        radius: 14,
        variant: 'dark',
        borderWidth: 2.2,
      });

      const bw = botW - 16;
      const sx = 18;
      const sy = botY + 5;
      drawActivityActionButton(ctx, sx, sy, bw, 40, {
        radius: 10,
        tone: 'emerald',
        faceted: true,
        lipDepth: 2.0,
      });
      drawOutlinedText(ctx, '拉篮安全撤离 · 全额带回收获', sx + bw / 2, sy + 20, {
        font: `900 12.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#064e3b',
        lineWidth: 2.4,
        maxWidth: bw - 12,
      });
      hits.add(sx, sy, bw, 42, () => this._extractShaftRun('主动收工返回地面，战利品全额入袋！'));
    }
  }
}

export { MineVerticalMapScreen };
