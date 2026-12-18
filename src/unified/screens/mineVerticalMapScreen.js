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
import { getTodayKey } from '../utils/adapter';
import { soundFX } from '../utils/sound';
import { spendBattleStamina } from '../utils/staminaSystem';
import {
  getFlashSprite,
  getHeroClassAvatarImage,
  getHeroIcon,
  getImage,
  getNpcHeadIcon,
  getSprite,
  preloadAsset,
} from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  computeModalBox,
  drawCoverImage,
  drawImagePanel,
  drawImagePlankButton,
  drawMaterialIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawVectorIcon,
  makeLinearGradient,
  wrapLines,
} from '../utils/canvasUi';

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

const LANDMARKS = [
  {
    id: 'forge',
    name: '矿具锻坊',
    tag: '升阶装备',
    xPct: 16,
    yPct: 20,
    standXPct: 24,
    standYPct: 26,
    accent: '#fb923c',
    icon: 'hammer',
  },
  {
    id: 'lift',
    name: '竖井升降梯',
    tag: '下井掘进',
    xPct: 50,
    yPct: 21,
    standXPct: 40,
    standYPct: 26,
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
    standYPct: 26,
    accent: '#facc15',
    icon: 'flame',
  },
];

function getArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img) preloadAsset(path);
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
    this.bombArmed = false;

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
      xPct: 40,
      yPct: 26,
      targetX: 40,
      targetY: 26,
      walking: false,
      pendingAction: null,
      rippleTimer: 0,
      rippleX: 40,
      rippleY: 26,
      swingTimer: 0,
    };

    this.visitors = this._buildVisitors();
    this.floaters = [];
    this.sparks = [];
    this.shockRings = [];
    this.flyLoot = [];
    this.hudSlots = {};
    this.hudPulse = { green: 0, blue: 0, purple: 0, gold: 0, coin: 0, gem: 0, energy: 0 };
    this._tilePatternCache = new Map();
    this.viewportW = 390;
    this.viewportH = 780;

    [
      GAME_IMAGES.mineVerticalMap,
      GAME_IMAGES.mineCavernBackdrop,
      GAME_IMAGES.mineTileSoil,
      GAME_IMAGES.mineTileStone,
      GAME_IMAGES.mineTileBedrock,
      GAME_IMAGES.mineCrackOverlay,
      GAME_IMAGES.mineMobMole,
      GAME_IMAGES.mineMobSpore,
      GAME_IMAGES.mineMobCrystal,
      GAME_IMAGES.mineMobGolem,
      GAME_IMAGES.uiCarvedPlankBtn,
      GAME_IMAGES.uiStoneTrayPanel,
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
    return Boolean(this.digRun && (this.digRun.battleModal || this.digRun.relicDraftChoices));
  }

  handleBack() {
    if (this.digRun) {
      if (this.digRun.battleModal) {
        if (this.digRun.battleModal.resolved) {
          this._finishBattleModal();
        }
        return true;
      }
      if (this.bombArmed) {
        this.bombArmed = false;
        return true;
      }
      if (this.digRun.relicDraftChoices) {
        this.digRun.relicDraftChoices = null;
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
    return pool.map((id, i) => ({
      id,
      xPct: i === 0 ? 31 : 65,
      yPct: 26,
      tx: i === 0 ? 37 : 74,
      ty: 26.2,
      wait: 1.5 + i * 2,
      chatterTimer: 3 + i * 2.5,
      chatter: '',
    }));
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
        this._extractShaftRun('矿灯能量已耗尽，升降篮安全收回地表并入库！');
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
    this.heroPos.targetX = Math.max(10, Math.min(90, xPct));
    this.heroPos.targetY = Math.max(23.5, Math.min(27.2, yPct));
    this.heroPos.walking = true;
    this.heroPos.pendingAction = pendingAction;
    this.heroPos.rippleX = this.heroPos.targetX;
    this.heroPos.rippleY = this.heroPos.targetY;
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
      this.showToast(`今日矿具配额已满 (${quota.used}/${quota.limit})，升阶矿镐或明日再来！`);
      return;
    }
    const cost = tier.staminaCost || MINE_STAMINA_COST;
    if ((this.save.stamina || 0) < cost) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.showToast(`下井掘进需要 ${cost} 点体力！`);
      return;
    }

    this.onUpdateSave((prev) => {
      const sameDay = prev.dailyDate === today;
      return {
        ...spendBattleStamina(prev, cost),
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
          hp = floorAtRow >= 6 ? 3 : 2;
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
    this.bombArmed = false;
    this.digRun = {
      tier,
      drillLv,
      lampLv,
      radarLv,
      pickaxeCfg,
      teamPower: combat.combatPower,
      energy: maxEnergy,
      maxEnergy,
      bombs: 1 + (drillLv >= 4 ? 1 : 0),
      sonars: 1 + (radarLv >= 4 ? 1 : 0),
      grid,
      minerR: 0,
      minerC: 2,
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

  _hitTile(r, c, freeHit = false) {
    const run = this.digRun;
    if (!run || run.activeMonster || run.battleModal || run.relicDraftChoices) return;
    const cell = run.grid[r]?.[c];
    if (!cell || cell.dug) return;

    if (!freeHit) {
      if (run.energy <= 0) {
        this._extractShaftRun('矿灯能量耗尽，升降篮已自动将你连带全额矿产拉回地面！');
        return;
      }
      const saveEnergy = this._hasRelic('free_swing') && Math.random() < 0.3;
      if (!saveEnergy) {
        run.energy = Math.max(0, run.energy - 1);
      }
      run.minerR = r;
      run.minerC = c;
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
        this._extractShaftRun('矿灯能量耗尽，升降篮已自动拉回地面并入库！');
      }
      return;
    }

    // Tile broken open!
    cell.dug = true;
    this._revealAround(r, c, 1);
    run.minerR = r;
    run.minerC = c;
    run.pointsEarned += 2;
    this._emitWorldSparks(wx, wy, cell.kind === 'granite' ? '#94a3b8' : '#b45309', 8);

    if (r > run.maxRowReached) {
      run.maxRowReached = r;
      const curFloor = (run.tier.startFloor || 1) + Math.floor(r / ROWS_PER_FLOOR);
      if (curFloor > run.maxFloorReached) {
        run.maxFloorReached = curFloor;
        if (this._hasRelic('warm_stove')) {
          run.energy = Math.min(run.maxEnergy, run.energy + 4);
          this._spawnShockRing(wx, wy, '#22d3ee', tileSz * 1.2);
          this._addWorldFloater(wx, wy - 20, '暖炉能量 +4!', '#67e8f9', 1.1);
          this._spawnFlyLootFromTile(r, c, 'energy', 2);
        }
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
      run.bombs += Math.random() < 0.55 ? 1 : 0;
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
      this._extractShaftRun('矿灯能量已耗尽，升降篮安全收回地表并入库全额收获！');
    }
  }

  _detonateBombAt(r, c) {
    const run = this.digRun;
    if (!run || run.bombs <= 0) return;
    run.bombs -= 1;
    this.bombArmed = false;
    soundFX.playUpgrade?.() || soundFX.playClick();
    const rad = this._hasRelic('chain_boom') ? 2 : 1;
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= SHAFT_MAX_ROWS || nc < 0 || nc >= SHAFT_COLS) continue;
        const cell = run.grid[nr][nc];
        cell.revealed = true;
        if (!cell.dug && cell.kind !== 'monster' && cell.kind !== 'relic') {
          cell.hp = 1;
          this._hitTile(nr, nc, true);
        }
      }
    }
    this.showToast('爆破筒震碎周边岩层，所有晶矿已自动入囊！');
  }

  _useSonarWave() {
    const run = this.digRun;
    if (!run || run.sonars <= 0) {
      this.showToast('当前已无地脉声呐');
      return;
    }
    run.sonars -= 1;
    const minR = Math.max(0, run.maxRowReached);
    const maxR = Math.min(SHAFT_MAX_ROWS - 1, minR + 12);
    let found = 0;
    for (let r = minR; r <= maxR; r++) {
      for (let c = 0; c < SHAFT_COLS; c++) {
        const cell = run.grid[r][c];
        cell.revealed = true;
        if (!cell.dug && (cell.kind === 'ore' || cell.kind === 'chest' || cell.kind === 'relic')) {
          found++;
        }
      }
    }
    soundFX.playUpgrade?.() || soundFX.playClick();
    this.showToast(`声呐向下透视 12 层岩壁，显露 ${found} 处稀有矿藏！`);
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
        mineDeepestFloor: Math.max(prev.mineDeepestFloor || 0, run.maxFloorReached || 1),
        mineActivityClears: (prev.mineActivityClears || 0) + 1,
      };
    });

    this.digRun = null;
    this.bombArmed = false;
    this.flyLoot = [];
    this.shockRings = [];
    this.activeStation = 'camp';
    this.pan.zoom = Math.max(this.pan.zoomFloor, 0.84);
    this._focusSurface(50, 22, 0.84);
    soundFX.playChestUnlock?.() || soundFX.playClick();
    this.showToast(
      `${reasonMsg} 金币+${totalCoins} · 矿点+${totalPts} · 最深B${run.maxFloorReached}F`
    );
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
        hp.walking = false;
        const act = hp.pendingAction;
        hp.pendingAction = null;
        if (act) act();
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
          v.tx = 20 + Math.random() * 58;
          v.ty = 25.2 + Math.random() * 2;
        }
      } else {
        const dx = v.tx - v.xPct;
        const dy = v.ty - v.yPct;
        const d = Math.hypot(dx, dy);
        if (d < 1.0) {
          v.wait = 2.4 + Math.random() * 3;
          if (v.chatterTimer <= 0) {
            const tips = [
              '矿井垂直越往下挖，高等级星辉矿越多！',
              '去左边矿具锻坊升级矿灯和钻头吧！',
              '遇到地穴巨兽时记得快速点红光破绽！',
              '手里炸药能一次性轰开 3×3 垂直岩壁！',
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
      hits.add(0, safeTop + 58, W, H - safeTop - safeBottom - 102, (pt) => {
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
      this._renderSurfaceShaftPreview(ctx, ox, oy, mapW, mapH, hits);
      this._renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits);
      this._renderVisitors(ctx, ox, oy, mapW, mapH, zoom);
      this._renderSurfaceHero(ctx, ox, oy, mapW, mapH, zoom);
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
      ctx.shadowColor = fl.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = fl.color;
      ctx.beginPath();
      ctx.arc(px, py, (fl.key === 'energy' ? 6.5 : 5.8) - u * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 1, py - 1, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 7. Vertical & Horizontal Panning (disabled while battle modal is open)
    if (!this.digRun || !this.digRun.battleModal) {
      hits.addPan(0, 0, W, H, this.pan, minX, maxX, minY, maxY);
    }

    // 8. Auto-Battle Monster Popup Modal
    if (this.digRun && this.digRun.battleModal) {
      this._renderShaftBattleModal(ctx, W, H, hits, safeTop + 10, H - safeBottom - 10);
    }

    if (this.toastMsg) {
      ctx.save();
      ctx.font = `800 11.5px ${FONT_STACK}`;
      const tw = Math.min(W - 32, Math.max(180, ctx.measureText(this.toastMsg).width + 32));
      const tx = (W - tw) / 2;
      const ty = safeTop + 80;
      drawImagePanel(ctx, getArt(GAME_IMAGES.uiStoneTrayPanel), tx, ty, tw, 34, {
        radius: 10,
        tintColor: '#291708',
        tintAlpha: 0.25,
      });
      drawOutlinedText(ctx, this.toastMsg, W / 2, ty + 17, {
        font: `800 11.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.4,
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
      let curY = startY - 2;
      let band = 0;
      while (curY < endY + 40) {
        ctx.drawImage(mapImg, 0, sliceSrcY, srcW, sliceSrcH, ox, curY, mapW, sliceDestH + 2);
        const shadeAlpha = Math.min(0.45, 0.1 + band * 0.08);
        ctx.fillStyle = `rgba(14, 10, 18, ${shadeAlpha})`;
        ctx.fillRect(ox, curY, mapW, sliceDestH + 2);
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
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    const btnW = 166;
    const btnH = 42;
    drawImagePlankButton(ctx, plankImg, px - btnW / 2, py - btnH / 2, btnW, btnH, {
      radius: 10,
      tintColor: '#16a34a',
      tintAlpha: 0.34,
      active: true,
    });
    const selTier = MINE_ACTIVITY_TIERS.find((t) => t.id === this.selectedTierId) || MINE_ACTIVITY_TIERS[0];
    drawVectorIcon(ctx, 'compass', px - btnW / 2 + 20, py, 14, '#fde047', 2.2);
    drawOutlinedText(ctx, `垂直下井 · ${selTier.name.slice(0, 4)}`, px + 10, py, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#291708',
      lineWidth: 2.6,
      maxWidth: btnW - 34,
    });
    hits.add(px - btnW / 2 - 4, py - btnH / 2 - 4, btnW + 8, btnH + 8, () => {
      soundFX.playClick();
      this._focusSurface(50, 22, 0.86);
      this._walkHeroTo(40, 26, () => {
        this._startVerticalShaftRun(selTier);
      });
    });
  }

  _fillSeamlessTileTexture(ctx, img, tx, ty, w, h, ox, oy, tileSz, radius = 6) {
    if (!img) return false;
    const iw = img.naturalWidth || img.width || 0;
    if (!iw) return false;
    const patSpan = Math.max(96, tileSz * 2.55);
    const scale = patSpan / iw;
    let pat = this._tilePatternCache.get(img);
    if (!pat) {
      try {
        pat = ctx.createPattern(img, 'repeat');
      } catch (e) {
        pat = null;
      }
      if (!pat) return false;
      this._tilePatternCache.set(img, pat);
    }
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(tx, ty, w, h, radius);
    ctx.clip();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.fillStyle = pat;
    ctx.fillRect((tx - ox) / scale - 2, (ty - oy) / scale - 2, w / scale + 4, h / scale + 4);
    ctx.restore();
    return true;
  }

  _drawCrackOverlay(ctx, cell, tx, ty, w, h, radius = 6) {
    if (!cell || cell.hp >= cell.maxHp || cell.dug) return;
    const crackImg = getSprite('mine_crack_overlay') || getArt(GAME_IMAGES.mineCrackOverlay);
    if (!crackImg) return;
    const dmgRatio = Math.max(0.3, Math.min(1, (cell.maxHp - cell.hp) / Math.max(1, cell.maxHp)));
    const rotSteps = (cell.r * 7 + cell.c * 13) % 4;
    const cx = tx + w / 2;
    const cy = ty + h / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(tx, ty, w, h, radius);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.rotate(rotSteps * (Math.PI / 2));
    ctx.globalAlpha = 0.58 + dmgRatio * 0.4;
    ctx.drawImage(crackImg, -w * 0.54, -h * 0.54, w * 1.08, h * 1.08);
    if (dmgRatio >= 0.65) {
      ctx.rotate(Math.PI / 2);
      ctx.globalAlpha = 0.48;
      ctx.drawImage(crackImg, -w * 0.5, -h * 0.5, w, h);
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
    const texBedrock = getArt(GAME_IMAGES.mineTileBedrock);

    // Straight vertical Hoist Elevator Cable from top pulley wheel down into the shaft!
    const minerX = shaftX + run.minerC * tileSz + tileSz / 2;
    const minerY = startY + run.minerR * tileSz + tileSz / 2;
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

        let texImg = texSoil;
        let topCol = '#8c5a32';
        let botCol = '#5c3618';
        if (isDark) {
          texImg = texBedrock || texStone || texSoil;
        } else if (cell.kind === 'granite') {
          texImg = texBedrock || texStone || texSoil;
          topCol = '#475569';
          botCol = '#1e293b';
        } else if (cell.kind === 'rock') {
          texImg = texStone || texSoil;
          topCol = '#78716c';
          botCol = '#44403c';
        } else if (cell.kind === 'ore' && (cell.revealed || reach)) {
          texImg = depthIdx >= 3 ? texStone || texSoil : texSoil;
          topCol = '#6b4423';
          botCol = '#3b2410';
        } else if (depthIdx >= 4) {
          texImg = texStone || texSoil;
          topCol = '#583b4f';
          botCol = '#2d1c2b';
        }

        const usedTex = this._fillSeamlessTileTexture(ctx, texImg, bx, by, bw, bh, ox, oy, tileSz, 6);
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
          // Atmospheric depth / darkness / tactile inner bevel over seamless texture
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 6);
          ctx.clip();
          if (isDark) {
            ctx.fillStyle = 'rgba(14, 9, 12, 0.64)';
            ctx.fillRect(bx, by, bw, bh);
          } else {
            if (depthIdx >= 4) {
              ctx.fillStyle = 'rgba(54, 24, 62, 0.22)';
              ctx.fillRect(bx, by, bw, bh);
            }
            if (cell.kind === 'granite') {
              ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
              ctx.fillRect(bx, by, bw, bh);
            } else if (cell.kind === 'battery') {
              ctx.fillStyle = 'rgba(8, 145, 178, 0.22)';
              ctx.fillRect(bx, by, bw, bh);
            } else if (cell.kind === 'chest') {
              ctx.fillStyle = 'rgba(180, 83, 9, 0.18)';
              ctx.fillRect(bx, by, bw, bh);
            } else if (cell.kind === 'relic') {
              ctx.fillStyle = 'rgba(126, 34, 206, 0.20)';
              ctx.fillRect(bx, by, bw, bh);
            }
            // Subtle top highlight + bottom shade for tactile 3D block depth
            ctx.fillStyle = 'rgba(255, 248, 225, 0.16)';
            ctx.fillRect(bx, by, bw, 3);
            ctx.fillStyle = 'rgba(15, 8, 4, 0.26)';
            ctx.fillRect(bx, by + bh - 4, bw, 4);
          }
          ctx.restore();
        }

        // Progressive Crack Texture on damaged multi-hit blocks!
        if (!isDark && cell.hp < cell.maxHp) {
          this._drawCrackOverlay(ctx, cell, bx, by, bw, bh, 6);
        }

        ctx.strokeStyle = this.bombArmed
          ? '#fb7185'
          : reach
            ? '#fde047'
            : !isDark && cell.kind === 'ore' && cell.oreTier
              ? ORE_COLOR_MAP[cell.oreTier] || '#291708'
              : !isDark && cell.kind === 'battery'
                ? '#22d3ee'
                : '#291708';
        ctx.lineWidth = reach || this.bombArmed ? 2.1 : 1.3;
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
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 8 * pulse;
            drawVectorIcon(ctx, 'zap', cx, cy, tileSz * 0.46, '#67e8f9', 2.4);
            ctx.restore();
          } else if (cell.kind === 'monster') {
            drawVectorIcon(ctx, 'skull', cx, cy, tileSz * 0.42, '#fb7185', 2);
          }

          if (cell.hp > 0 && cell.maxHp > 1 && cell.hp < cell.maxHp) {
            drawOutlinedText(ctx, `${cell.hp}`, tx + tileSz - 10, ty + tileSz - 9, {
              font: `900 9.5px ${FONT_NUM}`,
              fill: '#fde047',
              stroke: '#1c1008',
              lineWidth: 2.3,
            });
          }
        }

        if ((reach || this.bombArmed) && !run.activeMonster && !run.battleModal && !run.relicDraftChoices) {
          hits.add(tx, ty, tileSz, tileSz, () => {
            if (this.bombArmed) {
              this._detonateBombAt(r, c);
            } else {
              this._hitTile(r, c, false);
            }
          });
        }
      }
    }

    // Miner Hero standing right inside the excavated vertical shaft!
    const avatar = getHeroClassAvatarImage(this.save.activeHeroClass || 'gun');
    const mr = Math.min(18, tileSz * 0.38);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(minerX, minerY + mr * 0.9, mr * 0.85, mr * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    if (avatar) {
      ctx.beginPath();
      ctx.arc(minerX, minerY, mr, 0, Math.PI * 2);
      ctx.clip();
      drawCoverImage(ctx, avatar, minerX - mr, minerY - mr, mr * 2, mr * 2, 1.06);
    } else {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(minerX, minerY, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(minerX, minerY, mr, 0, Math.PI * 2);
    ctx.stroke();

    // Pickaxe swing spark indicator
    if (this.heroPos.swingTimer > 0) {
      drawVectorIcon(ctx, 'hammer', minerX + mr * 0.9, minerY - mr * 0.5, 16, '#fde047', 2.4);
    }

    // Active On-Map Relic Choice Tablets floating inside the excavated alcove!
    if (run.relicDraftChoices) {
      const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
      const baseY = minerY - 56;
      drawOutlinedText(ctx, '点选 1 枚矿洞圣物赋能:', minerX, baseY - 14, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: '#fde047',
        stroke: '#1c1008',
        lineWidth: 2.6,
      });
      run.relicDraftChoices.forEach((rl, i) => {
        const rx = minerX + (i - 1) * 90 - 42;
        drawImagePlankButton(ctx, plankImg, rx, baseY, 84, 42, {
          radius: 9,
          tintColor: rl.accentColor || '#7e22ce',
          tintAlpha: 0.34,
          active: true,
        });
        drawOutlinedText(ctx, rl.name, rx + 42, baseY + 21, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fffbeb',
          stroke: '#1c1008',
          lineWidth: 2.4,
          maxWidth: 74,
        });
        hits.add(rx, baseY, 84, 44, () => {
          soundFX.playChestUnlock?.() || soundFX.playClick();
          run.relics.push(rl.id);
          run.relicDraftChoices = null;
          this.showToast(`圣物生效：${rl.name}（${rl.desc}）`);
        });
      });
    }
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

    ctx.fillStyle = 'rgba(4, 7, 16, 0.84)';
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

    // Left: Hero + Weapons
    const heroBob = Math.sin(this.animTime * 6) * 2.5;
    const heroAvatar = getHeroClassAvatarImage(classId);
    const heroR = 31;
    ctx.save();
    if (b.resolved && !b.victory) ctx.globalAlpha = 0.48;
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
      ctx.shadowColor = bl.col;
      ctx.shadowBlur = 10;
      ctx.fillStyle = bl.col;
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
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    LANDMARKS.forEach((lm) => {
      const lx = ox + (lm.xPct / 100) * mapW;
      const ly = oy + (lm.yPct / 100) * mapH;
      const isAct = this.activeStation === lm.id;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4 + lm.xPct);

      ctx.save();
      ctx.strokeStyle = lm.accent;
      ctx.globalAlpha = isAct ? 0.92 : 0.42 + pulse * 0.28;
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

      drawImagePlankButton(ctx, plankImg, px, py, pillW, pillH, {
        radius: 8,
        tintColor: lm.accent,
        tintAlpha: isAct ? 0.36 : 0.16,
        active: isAct,
      });
      drawVectorIcon(ctx, lm.icon, px + 14, py + pillH / 2, 13, lm.accent, 2.1);
      drawOutlinedText(ctx, labelText, px + 26, py + pillH / 2 + 0.5, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.3,
        align: 'left',
      });

      hits.add(px - 6, py - 6, pillW + 12, pillH + 22, () => {
        soundFX.playClick();
        this._focusSurface(lm.xPct, lm.yPct, 0.88);
        this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
          this.activeStation = lm.id;
        });
      });

      if (isAct) {
        if (lm.id === 'forge') {
          this._renderForgeStationOnMap(ctx, lx, ly, hits);
        } else if (lm.id === 'lift') {
          this._renderLiftStationOnMap(ctx, lx, ly, hits);
        } else if (lm.id === 'camp') {
          this._renderCampStationOnMap(ctx, lx, ly, hits);
        }
      }
    });
  }

  _renderForgeStationOnMap(ctx, lx, ly, hits) {
    const quota = getDailyMineQuotaStatus(this.save, this.todayKey);
    const nextPick = getNextPickaxeTierConfig(quota.pickaxe.tier);
    const tools = (this.save && this.save.mineToolLevels) || { drill: 1, lamp: 1, radar: 1 };
    const pts = this.save.minePoints || 0;
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);

    const pickW = 148;
    drawImagePlankButton(ctx, plankImg, lx - pickW / 2, ly - 66, pickW, 34, {
      radius: 9,
      tintColor: nextPick ? '#f59e0b' : '#475569',
      tintAlpha: 0.34,
      active: Boolean(nextPick),
    });
    drawOutlinedText(
      ctx,
      nextPick ? `升阶「${nextPick.name.slice(0, 4)}」(${nextPick.dailyLimit}次)` : `${quota.pickaxe.name} 已满阶`,
      lx,
      ly - 49,
      {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.4,
        maxWidth: pickW - 10,
      }
    );
    hits.add(lx - pickW / 2 - 2, ly - 68, pickW + 4, 38, () => {
      this._upgradePickaxe();
    });

    MINE_TOOL_ORDER.forEach((tid, i) => {
      const cfg = MINE_TOOLS[tid];
      const lv = Math.max(1, tools[tid] || 1);
      const cost = getMineToolUpgradeCost(tid, lv);
      const ok = lv < cfg.maxLevel && pts >= cost;
      const gx = lx - 86 + i * 60;
      const gy = ly + 12;
      drawImagePlankButton(ctx, plankImg, gx, gy, 56, 38, {
        radius: 8,
        tintColor: ok ? '#0284c7' : '#475569',
        tintAlpha: ok ? 0.32 : 0.14,
        active: ok,
      });
      drawOutlinedText(ctx, `${cfg.shortName.slice(0, 2)}L${lv}`, gx + 28, gy + 12, {
        font: `900 9.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.1,
      });
      drawOutlinedText(ctx, lv >= cfg.maxLevel ? 'MAX' : `${cost}点`, gx + 28, gy + 26, {
        font: `800 9px ${FONT_NUM}`,
        fill: '#fde68a',
        stroke: '#291708',
        lineWidth: 2.1,
      });
      hits.add(gx, gy, 56, 40, () => {
        this._upgradeTool(tid);
      });
    });
  }

  _renderLiftStationOnMap(ctx, lx, ly, hits) {
    const clears = this.save.mineActivityClears || 0;
    const deepest = this.save.mineDeepestFloor || 0;
    const quota = getDailyMineQuotaStatus(this.save, this.todayKey);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);

    MINE_ACTIVITY_TIERS.forEach((tier, i) => {
      const reqDeep = tier.unlockDeepestFloor || 0;
      const unl = clears >= tier.unlockClears || (reqDeep > 0 && deepest >= reqDeep);
      const sel = this.selectedTierId === tier.id;
      const px = lx - 102 + i * 70;
      const py = ly - 66;
      drawImagePlankButton(ctx, plankImg, px, py, 66, 32, {
        radius: 8,
        tintColor: !unl ? '#334155' : sel ? '#16a34a' : tier.accentColor,
        tintAlpha: sel ? 0.38 : unl ? 0.2 : 0.1,
        active: sel,
        disabled: !unl,
      });
      drawOutlinedText(
        ctx,
        unl ? `${tier.name.slice(0, 4)}` : `${reqDeep || tier.unlockClears}层解`,
        px + 33,
        py + 16,
        {
          font: `900 10px ${FONT_STACK}`,
          fill: unl ? '#fffbeb' : '#cbd5e1',
          stroke: '#291708',
          lineWidth: 2.2,
          maxWidth: 60,
        }
      );
      hits.add(px - 2, py - 2, 70, 36, () => {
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
    const ok = quota.canEnter && (this.save.stamina || 0) >= activeTier.staminaCost;
    const btnW = 158;
    drawImagePlankButton(ctx, plankImg, lx - btnW / 2, ly + 12, btnW, 40, {
      radius: 10,
      tintColor: ok ? '#16a34a' : '#d97706',
      tintAlpha: 0.36,
      active: ok,
    });
    drawOutlinedText(
      ctx,
      !quota.canEnter
        ? `今日配额已满(0/${quota.limit})`
        : `乘梯下井(${activeTier.staminaCost}体 · ${quota.remaining}/${quota.limit})`,
      lx,
      ly + 32,
      {
        font: `900 11.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.5,
        maxWidth: btnW - 12,
      }
    );
    hits.add(lx - btnW / 2 - 2, ly + 10, btnW + 4, 44, () => {
      soundFX.playClick();
      this._startVerticalShaftRun(activeTier);
    });
  }

  _renderCampStationOnMap(ctx, lx, ly, hits) {
    const mats = this.save.materials || {};
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    drawImagePanel(ctx, trayImg, lx - 96, ly + 10, 192, 46, {
      radius: 10,
      tintColor: '#43240e',
      tintAlpha: 0.2,
    });

    MATERIAL_TIER_ORDER.forEach((tier, i) => {
      const mx = lx - 72 + i * 48;
      drawMaterialIcon(ctx, tier, mx, ly + 25, 18);
      drawOutlinedText(ctx, `${mats[tier] || 0}`, mx, ly + 44, {
        font: `900 10px ${FONT_NUM}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.3,
      });
    });

    hits.add(lx - 96, ly + 10, 192, 46, () => {
      soundFX.playClick();
      this.showToast(`当前拥有强化矿点 ${this.save.minePoints || 0}，最深 B${this.save.mineDeepestFloor || 0}F`);
    });
  }

  _renderVisitors(ctx, ox, oy, mapW, mapH, zoom) {
    this.visitors.forEach((v) => {
      const vx = ox + (v.xPct / 100) * mapW;
      const vy = oy + (v.yPct / 100) * mapH;
      const head = getNpcHeadIcon(v.id);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(vx, vy + 14 * zoom, 10 * zoom, 4 * zoom, 0, 0, Math.PI * 2);
      ctx.fill();
      if (head) {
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
        ctx.font = `700 9px ${FONT_STACK}`;
        const bw = Math.min(160, ctx.measureText(v.chatter).width + 14);
        ctx.fillStyle = 'rgba(255, 248, 234, 0.94)';
        ctx.strokeStyle = '#8b5a2b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(vx - bw / 2, vy - 34 * zoom, bw, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#43240e';
        ctx.fillText(v.chatter, vx, vy - 34 * zoom + 9, bw - 8);
      }
    });
  }

  _renderSurfaceHero(ctx, ox, oy, mapW, mapH, zoom) {
    const hx = ox + (this.heroPos.xPct / 100) * mapW;
    const bob = this.heroPos.walking
      ? Math.abs(Math.sin(this.animTime * 14)) * 4
      : Math.sin(this.animTime * 3) * 1.5;
    const hy = oy + (this.heroPos.yPct / 100) * mapH - bob;
    const avatar = getHeroClassAvatarImage(this.save.activeHeroClass || 'gun');
    const r = 17 * zoom;

    ctx.fillStyle = 'rgba(20, 11, 5, 0.42)';
    ctx.beginPath();
    ctx.ellipse(hx, oy + (this.heroPos.yPct / 100) * mapH + r * 0.9, r * 0.85, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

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

    drawOutlinedText(ctx, '我', hx, hy - r - 6, {
      font: `900 10px ${FONT_STACK}`,
      fill: '#fde047',
      stroke: '#291708',
      lineWidth: 2.5,
    });
  }

  _renderMapHud(ctx, W, H, safeTop, safeBottom, hits) {
    const quota = getDailyMineQuotaStatus(this.save, this.todayKey);
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);

    const barY = safeTop + 8;
    const barW = W - 20;
    const barH = this.digRun ? 66 : 56;
    drawImagePanel(ctx, trayImg, 10, barY, barW, barH, {
      radius: 13,
      tintColor: '#43240e',
      tintAlpha: 0.16,
    });

    const exitBtnW = this.digRun ? 64 : 76;
    const exitBtnH = this.digRun ? 48 : 36;
    drawImagePlankButton(ctx, plankImg, 16, barY + 9, exitBtnW, exitBtnH, {
      radius: 9,
      tintColor: '#ea580c',
      tintAlpha: 0.28,
    });
    drawVectorIcon(ctx, 'arrowLeft', 29, barY + 9 + exitBtnH / 2, 13, '#fffbeb', 2.4);
    drawOutlinedText(ctx, this.digRun ? '撤离' : '回村', 39, barY + 9 + exitBtnH / 2, {
      font: `900 11.5px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#291708',
      lineWidth: 2.5,
      align: 'left',
    });
    hits.add(16, barY + 9, exitBtnW, exitBtnH + 2, () => {
      soundFX.playClick();
      if (this.digRun) {
        this._extractShaftRun('已乘坐升降篮安全回到营地，收获全部入库！');
        return;
      }
      if (this.onExitToHomeland) this.onExitToHomeland();
    });

    if (this.digRun) {
      const run = this.digRun;
      const hudX = 16 + exitBtnW + 8;
      const hudW = barW - (hudX - 10) - 8;

      // Top Row: Tier + Depth on left, Energy Bar + Bolt on right (tracked in hudSlots.energy)
      drawOutlinedText(ctx, `${run.tier.name.slice(0, 4)} · B${run.maxFloorReached}F`, hudX, barY + 20, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: '#fde68a',
        stroke: '#291708',
        lineWidth: 2.4,
        align: 'left',
        maxWidth: Math.max(84, hudW - 142),
      });

      const ePulse = this.hudPulse.energy || 0;
      const eBarW = Math.min(136, Math.max(96, hudW * 0.48));
      const eBarX = hudX + hudW - eBarW;
      const eBarY = barY + 11;
      const eBarH = 18;
      this.hudSlots.energy = { x: eBarX + 12, y: eBarY + eBarH / 2 };

      ctx.save();
      if (ePulse > 0) {
        const sc = 1 + ePulse * 0.08;
        ctx.translate(eBarX + eBarW / 2, eBarY + eBarH / 2);
        ctx.scale(sc, sc);
        ctx.translate(-(eBarX + eBarW / 2), -(eBarY + eBarH / 2));
      }
      ctx.fillStyle = '#0c1322';
      ctx.strokeStyle = ePulse > 0 ? '#67e8f9' : '#1e293b';
      ctx.lineWidth = ePulse > 0 ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.roundRect(eBarX, eBarY, eBarW, eBarH, 9);
      ctx.fill();
      ctx.stroke();

      const eRatio = Math.max(0, Math.min(1, run.energy / Math.max(1, run.maxEnergy)));
      if (eRatio > 0) {
        ctx.fillStyle = makeLinearGradient(ctx, eBarX, eBarY, eBarX + eBarW, eBarY, [
          [0, run.energy <= 6 ? '#f43f5e' : ePulse > 0 ? '#22d3ee' : '#0ea5e9'],
          [1, run.energy <= 6 ? '#fb7185' : ePulse > 0 ? '#4ade80' : '#38bdf8'],
        ]);
        ctx.beginPath();
        ctx.roundRect(eBarX + 1.5, eBarY + 1.5, Math.max(8, (eBarW - 3) * eRatio), eBarH - 3, 7.5);
        ctx.fill();
      }
      drawVectorIcon(ctx, 'zap', eBarX + 10, eBarY + eBarH / 2, 11 * (1 + ePulse * 0.2), '#67e8f9', 2.2);
      drawOutlinedText(ctx, `${run.energy}/${run.maxEnergy}`, eBarX + eBarW / 2 + 6, eBarY + eBarH / 2 + 0.5, {
        font: `900 10px ${FONT_NUM}`,
        fill: '#ffffff',
        stroke: '#020617',
        lineWidth: 2.5,
      });
      ctx.restore();

      // Bottom Row: 4 Material Icons + Coin + Gem slots (each tracked in this.hudSlots!)
      const dm = run.materialDrops;
      const slotY = barY + 48;
      const slots = [
        { key: 'green', type: 'mat', val: dm.green || 0, col: ORE_COLOR_MAP.green },
        { key: 'blue', type: 'mat', val: dm.blue || 0, col: ORE_COLOR_MAP.blue },
        { key: 'purple', type: 'mat', val: dm.purple || 0, col: ORE_COLOR_MAP.purple },
        { key: 'gold', type: 'mat', val: dm.gold || 0, col: ORE_COLOR_MAP.gold },
        { key: 'coin', type: 'res', val: run.coinsEarned || 0, col: '#fcd34d' },
        { key: 'gem', type: 'res', val: run.gemsEarned || 0, col: '#a5f3fc' },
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
        drawOutlinedText(ctx, `${sl.val}`, sx + 18, slotY + 0.5, {
          font: `900 ${Math.round(10 * (1 + p * 0.14))}px ${FONT_NUM}`,
          fill: sl.val > 0 ? sl.col : '#e2e8f0',
          stroke: '#1c1008',
          lineWidth: 2.2,
          align: 'left',
          maxWidth: Math.max(18, slotW - 19),
        });
      });
    } else {
      drawOutlinedText(ctx, '垂直矿井 · 地表工坊与竖井', 102, barY + 20, {
        font: `900 12.5px ${FONT_STACK}`,
        fill: '#fde68a',
        stroke: '#291708',
        lineWidth: 2.5,
        align: 'left',
        maxWidth: barW - 110,
      });
      drawOutlinedText(
        ctx,
        `${quota.pickaxe.name} · 今日${quota.remaining}/${quota.limit}次 · 深B${this.save.mineDeepestFloor || 0}F · 矿点${this.save.minePoints || 0}`,
        102,
        barY + 39,
        {
          font: `800 10.5px ${FONT_NUM}`,
          fill: '#fffbeb',
          stroke: '#291708',
          lineWidth: 2.3,
          align: 'left',
          maxWidth: barW - 110,
        }
      );
    }

    const botY = H - safeBottom - 62;
    if (this.digRun) {
      const run = this.digRun;
      drawImagePanel(ctx, trayImg, 10, botY - 4, barW, 58, {
        radius: 13,
        tintColor: '#43240e',
        tintAlpha: 0.16,
      });

      const gap = 6;
      const bw = (barW - 16 - gap * 2) / 3;
      const btns = [
        {
          label: this.bombArmed ? '点岩块引爆!' : `爆破炸药(${run.bombs})`,
          tint: this.bombArmed ? '#ef4444' : run.bombs > 0 ? '#e11d48' : '#475569',
          ok: run.bombs > 0,
          fn: () => {
            if (run.bombs <= 0) {
              this.showToast('当前已无炸药');
              return;
            }
            soundFX.playClick();
            this.bombArmed = !this.bombArmed;
          },
        },
        {
          label: `地脉声呐(${run.sonars})`,
          tint: run.sonars > 0 ? '#0ea5e9' : '#475569',
          ok: run.sonars > 0,
          fn: () => this._useSonarWave(),
        },
        {
          label: '拉篮安全撤离',
          tint: '#16a34a',
          ok: true,
          fn: () => this._extractShaftRun('主动收工返回地面，战利品全额入袋！'),
        },
      ];
      btns.forEach((b, bi) => {
        const sx = 18 + bi * (bw + gap);
        const sy = botY + 6;
        drawImagePlankButton(ctx, plankImg, sx, sy, bw, 40, {
          radius: 9,
          tintColor: b.tint,
          tintAlpha: b.ok ? 0.3 : 0.12,
          disabled: !b.ok,
        });
        drawOutlinedText(ctx, b.label, sx + bw / 2, sy + 20, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fffbeb',
          stroke: '#291708',
          lineWidth: 2.5,
          maxWidth: bw - 8,
        });
        hits.add(sx, sy, bw, 42, b.fn);
      });
      return;
    }

    drawImagePanel(ctx, trayImg, 10, botY + 2, barW, 54, {
      radius: 13,
      tintColor: '#43240e',
      tintAlpha: 0.16,
    });

    const slotGap = 6;
    const slotW = (barW - 16 - slotGap * 2) / 3;
    LANDMARKS.forEach((lm, li) => {
      const sx = 18 + li * (slotW + slotGap);
      const sy = botY + 10;
      const isAct = this.activeStation === lm.id;
      drawImagePlankButton(ctx, plankImg, sx, sy, slotW, 38, {
        radius: 9,
        tintColor: lm.accent,
        tintAlpha: isAct ? 0.38 : 0.16,
        active: isAct,
      });
      drawVectorIcon(ctx, lm.icon, sx + 15, sy + 19, 13, lm.accent, 2.2);
      drawOutlinedText(ctx, lm.name, sx + 26, sy + 19, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.4,
        align: 'left',
        maxWidth: slotW - 30,
      });

      hits.add(sx, sy, slotW, 40, () => {
        soundFX.playClick();
        this._focusSurface(lm.xPct, lm.yPct, 0.88);
        this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
          this.activeStation = lm.id;
        });
      });
    });
  }
}

export { MineVerticalMapScreen };
