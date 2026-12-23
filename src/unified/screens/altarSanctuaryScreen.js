import {
  ALTAR_AFFIX_META,
  ALTAR_COLOR_META,
  ALTAR_DAILY_EXPLORE_LIMIT,
  ALTAR_FORGE_RECIPES,
  ALTAR_SLAB_CORNER_UNLOCKS,
  ALTAR_TRIAL_FLOORS,
  GAME_IMAGES,
  NPCS,
  canPlaceAltarRune,
  computeAltarMatrixBonuses,
  forgeAltarRune,
  getAltarRuneCells,
  getHeroActiveLoadout,
  getHeroCombatStats,
  isAltarCellUnlocked,
  rollAltarAffix,
} from '../data/gameData';
import { soundFX } from '../utils/sound';
import { getTodayKey } from '../utils/adapter';
import { spendBattleStamina } from '../utils/staminaSystem';
import {
  getHeroClassAvatarImage,
  getHeroClassChibiImage,
  getImage,
  getNpcHeadIcon,
  getNpcIcon,
  getSprite,
  preloadAsset,
} from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  drawCoverImage,
  drawImageHeaderPlank,
  drawImagePanel,
  drawImagePlankButton,
  drawOutlinedText,
  drawTutorialGuideArrow,
  drawVectorIcon,
  getRarityColors,
} from '../utils/canvasUi';
import {
  clampToWalkablePolygons,
  drawClampedChatterBubble,
  makeEllipsePolygon,
  pickRandomWalkablePoint,
} from '../utils/walkableArea';
import {
  ALTAR_STARTER_FLAME_RUNE_ID,
  ALTAR_TUTORIAL_FORGED_RUNE_ID,
  applyAltarStarterGift,
  createTutorialFlameH2Rune,
  getTeamCombatFromSave,
  isAltarStageUnlocked,
} from '../utils/altarGuide';

const DAILY_TRIAL_LIMIT = 4;
const DAILY_STAMINA_LIMIT = 2;
const TRIAL_STAMINA_COST = 3;
const TRIAL_GEM_COST = 20;

const LANDMARKS = [
  {
    id: 'matrix',
    name: '共鸣石坛',
    tag: '地面镶嵌',
    xPct: 49.5,
    yPct: 51.8,
    standXPct: 49.5,
    standYPct: 62.5,
    accent: '#f59e0b',
    icon: 'sparkles',
  },
  {
    id: 'forge',
    name: '符文铸炉',
    tag: '敲击锻造',
    xPct: 28,
    yPct: 25,
    standXPct: 33,
    standYPct: 32,
    accent: '#fb923c',
    icon: 'anvil',
  },
  {
    id: 'trial',
    name: '守卫圣门',
    tag: '召唤首领',
    xPct: 75,
    yPct: 27,
    standXPct: 67,
    standYPct: 34,
    accent: '#38bdf8',
    icon: 'swords',
  },
  {
    id: 'well',
    name: '祈愿圣泉',
    tag: '涌泉炼化',
    xPct: 81,
    yPct: 73,
    standXPct: 51,
    standYPct: 70,
    accent: '#2dd4bf',
    icon: 'gem',
  },
];

// Walkable polygons matching ruins_world_map.jpg (shifted up ~2% for footY)
const ALTAR_PLAZA_AND_RING = makeEllipsePolygon(50, 47.5, 24.5, 16.5, 18);
const ALTAR_FORGE_STEPS = [
  [26, 26], [42, 26], [44, 34], [26, 34],
];
const ALTAR_ARCH_PATH = [
  [60, 26], [76, 26], [77, 38], [59, 38],
];
const ALTAR_WEST_PATH = [
  [10, 43], [28, 43], [28, 51], [10, 51],
];
const ALTAR_SW_STONES = [
  [26, 54], [40, 54], [39, 65], [25, 65],
];
const ALTAR_SOUTH_ROAD = [
  [41, 61], [54, 61], [50, 77], [38, 86], [24, 86], [34, 74],
];
const ALTAR_EAST_PATH = [
  [72, 42], [90, 42], [90, 49], [72, 50],
];
const ALTAR_WALK_ZONES = [
  ALTAR_PLAZA_AND_RING,
  ALTAR_FORGE_STEPS,
  ALTAR_ARCH_PATH,
  ALTAR_WEST_PATH,
  ALTAR_SW_STONES,
  ALTAR_SOUTH_ROAD,
  ALTAR_EAST_PATH,
];
const ALTAR_NPC_ZONES = [ALTAR_PLAZA_AND_RING, ALTAR_SOUTH_ROAD];

const GOLEM_PATROL_ANCHORS = [
  { xPct: 33, yPct: 44, rX: 5.5, rY: 4, color: 'red', title: '巡逻炎傀' },
  { xPct: 65, yPct: 46, rX: 5, rY: 4.5, color: 'gold', title: '巡逻雷傀' },
  { xPct: 50, yPct: 33, rX: 7.5, rY: 3, color: 'blue', title: '巡逻霜傀' },
];

const CRYSTAL_SPOTS = [
  { xPct: 19, yPct: 65, color: 'red', label: '炽炎晶脉' },
  { xPct: 26, yPct: 79, color: 'gold', label: '圣雷晶脉' },
  { xPct: 58, yPct: 76, color: 'blue', label: '寒霜晶脉' },
  { xPct: 63, yPct: 61, color: 'red', label: '古道晶脉' },
];

const COFFER_SPOTS = [
  { xPct: 71, yPct: 65, label: '溪畔铭文匣' },
  { xPct: 40, yPct: 81, label: '古碑封印匣' },
  { xPct: 83, yPct: 49, label: '石林密藏匣' },
];

function randInt(min, max) {
  return min + Math.floor(Math.random() * Math.max(1, max - min + 1));
}

function getSecondaryColors(primary) {
  if (primary === 'red') return ['blue', 'gold'];
  if (primary === 'blue') return ['gold', 'red'];
  return ['red', 'blue'];
}

function getArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img) preloadAsset(path);
  return img;
}

const RUNE_TILE_CROP = {
  red: [0.105, 0.105, 0.79, 0.79],
  blue: [0.035, 0.035, 0.93, 0.93],
  gold: [0.085, 0.085, 0.83, 0.83],
};

function getRuneTileArt(color) {
  if (color === 'red') return getArt(GAME_IMAGES.ruinsRuneTileRed);
  if (color === 'blue') return getArt(GAME_IMAGES.ruinsRuneTileBlue);
  return getArt(GAME_IMAGES.ruinsRuneTileGold);
}

function getAltarItemIcon(kind) {
  if (kind === 'red') return getSprite('altar_shard_red');
  if (kind === 'blue') return getSprite('altar_shard_blue');
  if (kind === 'gold') return getSprite('altar_shard_gold');
  if (kind === 'dust') return getSprite('altar_dust');
  if (kind === 'core') return getSprite('altar_core');
  return null;
}

function drawAltarIcon(ctx, kind, cx, cy, size) {
  const spr = getAltarItemIcon(kind);
  if (spr) {
    ctx.drawImage(spr, cx - size / 2, cy - size / 2, size, size);
  } else {
    ctx.fillStyle =
      kind === 'dust'
        ? '#a855f7'
        : kind === 'core'
          ? '#14b8a6'
          : (ALTAR_COLOR_META[kind]?.color || '#facc15');
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAltarItemPill(ctx, kind, text, x, y, w, h, opts = {}) {
  const bg = opts.bg || 'rgba(32, 17, 7, 0.72)';
  const border = opts.border || 'rgba(217, 169, 108, 0.65)';
  const textColor = opts.textColor || '#fffbeb';
  const strokeColor = opts.strokeColor || '#1c1008';
  const iconSz = opts.iconSz || Math.min(h - 6, 20);
  const fontSize = opts.fontSize || 10.5;
  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = opts.borderWidth || 1.3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, opts.radius || Math.round(h / 2));
  ctx.fill();
  ctx.stroke();

  const iconX = x + 6 + iconSz / 2;
  const cy = y + h / 2;
  drawAltarIcon(ctx, kind, iconX, cy, iconSz);
  drawOutlinedText(ctx, text, iconX + iconSz / 2 + 5, cy + 0.5, {
    font: `900 ${fontSize}px ${FONT_NUM}`,
    fill: textColor,
    stroke: strokeColor,
    lineWidth: 2.3,
    align: 'left',
    maxWidth: Math.max(20, w - iconSz - 16),
  });
  ctx.restore();
}

function drawIconValueRow(ctx, items, cx, cy, opts = {}) {
  const iconSz = opts.iconSz || 15;
  const gap = opts.gap || 8;
  const fontSize = opts.fontSize || 10;
  const font = `900 ${fontSize}px ${FONT_NUM}`;
  ctx.save();
  ctx.font = font;
  const widths = items.map((it) => {
    if (it.prefix) {
      return ctx.measureText(it.prefix).width + 3 + iconSz + 2 + ctx.measureText(it.text).width;
    }
    return iconSz + 2 + ctx.measureText(it.text).width;
  });
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1);
  let curX = cx - totalW / 2;
  items.forEach((it, idx) => {
    if (it.prefix) {
      drawOutlinedText(ctx, it.prefix, curX, cy + 0.5, {
        font,
        fill: it.color || '#fffbeb',
        stroke: it.stroke || '#291708',
        lineWidth: 2.2,
        align: 'left',
      });
      curX += ctx.measureText(it.prefix).width + 3;
    }
    drawAltarIcon(ctx, it.kind, curX + iconSz / 2, cy, iconSz);
    curX += iconSz + 2;
    drawOutlinedText(ctx, it.text, curX, cy + 0.5, {
      font,
      fill: it.color || '#fffbeb',
      stroke: it.stroke || '#291708',
      lineWidth: 2.2,
      align: 'left',
    });
    curX += ctx.measureText(it.text).width + gap;
    void idx;
  });
  ctx.restore();
}

function drawRuneTileSquare(ctx, color, x, y, size, radius = 6, alpha = 1) {
  const tileImg = getRuneTileArt(color);
  const crop = RUNE_TILE_CROP[color] || RUNE_TILE_CROP.gold;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
  ctx.clip();
  if (tileImg && tileImg.width && tileImg.height) {
    ctx.drawImage(
      tileImg,
      tileImg.width * crop[0],
      tileImg.height * crop[1],
      tileImg.width * crop[2],
      tileImg.height * crop[3],
      x,
      y,
      size,
      size
    );
  } else {
    ctx.fillStyle = ALTAR_COLOR_META[color]?.color || '#f59e0b';
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();
}

function drawMiniShape(ctx, shape, rot, cx, cy, cellSize, fill) {
  const cells = getAltarRuneCells({ shape }, 0, 0, rot || 0);
  let maxX = 0;
  let maxY = 0;
  cells.forEach(([x, y]) => {
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  });
  const ox = cx - ((maxX + 1) * cellSize) / 2;
  const oy = cy - ((maxY + 1) * cellSize) / 2;
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#291708';
  ctx.lineWidth = 1.4;
  cells.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.roundRect(ox + x * cellSize + 0.5, oy + y * cellSize + 0.5, cellSize - 1.2, cellSize - 1.2, 2.5);
    ctx.fill();
    ctx.stroke();
  });
}

class AltarSanctuaryScreen {
  constructor(save, onUpdateSave, onExitToHomeland) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onExitToHomeland = onExitToHomeland;
    this.animTime = 0;
    this.toastMsg = null;
    this.toastTimer = 0;

    // On-map tactile station states (ZERO popup modals!)
    this.activeStation = null; // null | 'matrix' | 'forge' | 'trial' | 'well'
    this.selectedRuneId = null;
    this.rotatePending = 0;
    this.bagPage = 0;
    this.boardRect = null;
    this.dragRune = null; // { runeId, source, rot, px, py, active, hoverX, hoverY, canPlace }
    this.forgeColor = 'red';
    this.forgeHammering = null; // { tier, color, strikes, maxStrikes }
    this.forgeHammerAnim = 0;
    this.lastForgedRune = null;
    this.wellConvertTarget = 'red';
    this.wellRipple = 0;

    // On-map Trial Guardian Siege
    this.trialBoss = null;

    this.pan = {
      x: 0,
      y: 0,
      zoom: 1,
      zoomFloor: 0.6,
      baseMapW: 540,
      baseMapH: 720,
      viewW: 390,
      viewH: 780,
      initialized: false,
      zoomDefaulted: false,
    };

    this.heroPos = {
      xPct: 49.5,
      yPct: 62.5,
      targetX: 49.5,
      targetY: 62.5,
      facing: 1,
      walking: false,
      pendingAction: null,
      rippleTimer: 0,
      rippleX: 49.5,
      rippleY: 62.5,
    };

    this.visitors = this._buildVisitors();
    this.mapNodes = [];
    this.activeEncounter = null;
    this.floaters = []; // { text, color, xPct, yPct, life }
    this.bolts = []; // { sx, sy, tx, ty, t, color, crit }
    this.sparks = []; // { xPct, yPct, vx, vy, color, life }
    this.respawnTimer = 0;
    this.viewportW = 390;
    this.viewportH = 780;

    // Live combat power tracking & interactive Stage-7 altar guide
    const initialCombat = getTeamCombatFromSave(save);
    this._lastCombatPower = initialCombat.combatPower;
    this._displayPower = initialCombat.combatPower;
    this._powerPulse = 0;
    this.powerGainBanner = null;
    this._guideTargets = {};
    this._didAutoGift = false;
    this._pendingCompleteTimer = 0;
    this._pendingCompleteData = null;
    this.showGuideCompleteCard = false;
    this.guideCompleteData = null;

    this._spawnMapNodes();

    [
      GAME_IMAGES.ruinsWorldMap,
      GAME_IMAGES.ruinsGuardianEmblem,
      GAME_IMAGES.ruinsForgePedestal,
      GAME_IMAGES.ruinsWellSpring,
      GAME_IMAGES.ruinsForgeHammer,
      GAME_IMAGES.ruinsSlabBoard,
      GAME_IMAGES.ruinsHudPlank,
      GAME_IMAGES.ruinsRuneTileRed,
      GAME_IMAGES.ruinsRuneTileBlue,
      GAME_IMAGES.ruinsRuneTileGold,
      GAME_IMAGES.uiCarvedPlankBtn,
      GAME_IMAGES.uiStoneTrayPanel,
    ].forEach((p) => getArt(p));
  }

  get todayKey() {
    return getTodayKey();
  }

  setSave(nextSave) {
    const prevPower = this._lastCombatPower;
    this.save = nextSave;
    const nextPower = getTeamCombatFromSave(nextSave).combatPower;
    if (prevPower !== null && nextPower > prevPower) {
      const delta = nextPower - prevPower;
      this._powerPulse = 1.0;
      this.powerGainBanner = {
        from: prevPower,
        to: nextPower,
        delta,
        timer: 2.8,
        maxTimer: 2.8,
      };
      this.floaters.push({
        text: `战力 +${delta} ▲`,
        color: '#86efac',
        xPct: 49.5,
        yPct: 46,
        life: 1.7,
      });
      this._emitSparks(49.5, 51.8, '#fde047', 12);
    }
    this._lastCombatPower = nextPower;
    if (this._displayPower === null || nextPower < this._displayPower) {
      this._displayPower = nextPower;
    }
    // Check live resonance/placement step transitions
    this._checkGuideProgress();
  }

  _getGuideStep() {
    if (!this.save || this.save.altarGuideCompleted || this.showGuideCompleteCard) return 0;
    const step = this.save.altarGuideStep || 0;
    if (step >= 99) return 0;
    if (step > 0) return step;
    if (
      isAltarStageUnlocked(this.save) &&
      (!this.save.altarStarterGranted || (this.save.altarRunes || []).length === 0)
    ) {
      return 1;
    }
    return 0;
  }

  _setGuideStep(step) {
    if (!this.save || this.save.altarGuideCompleted) return;
    const cur = this.save.altarGuideStep || 0;
    if (cur >= 99 || step <= cur) return;
    this.onUpdateSave((prev) => {
      if (prev.altarGuideCompleted || (prev.altarGuideStep || 0) >= 99) return prev;
      if ((prev.altarGuideStep || 0) >= step) return prev;
      return { ...prev, altarGuideStep: step };
    });
  }

  _finishAltarGuide(withSummary = true) {
    const afterCombat = getTeamCombatFromSave(this.save);
    const beforePower =
      this.save.altarGuideBasePower && this.save.altarGuideBasePower > 0
        ? this.save.altarGuideBasePower
        : Math.max(0, afterCombat.combatPower - 100);
    const matrix = computeAltarMatrixBonuses(
      this.save.altarRunes || [],
      this.save.altarPlacements || [],
      this.save.altarDeepestFloor || 0
    );
    this.onUpdateSave((prev) => ({
      ...prev,
      altarGuidePending: false,
      altarGuideCompleted: true,
      altarGuideStep: 99,
    }));
    if (withSummary) {
      const delta = Math.max(0, afterCombat.combatPower - beforePower);
      const pct = beforePower > 0 ? Math.round((delta / beforePower) * 1000) / 10 : 0;
      this.guideCompleteData = {
        before: beforePower,
        after: afterCombat.combatPower,
        delta,
        pct,
        matrix,
      };
      this.showGuideCompleteCard = true;
      soundFX.playChestUnlock?.() || soundFX.playUpgrade?.() || soundFX.playClick();
    }
  }

  _checkGuideProgress() {
    const step = this._getGuideStep();
    if (!step) return;
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const placements = Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : [];
    const matrix = computeAltarMatrixBonuses(runes, placements, this.save.altarDeepestFloor || 0);
    const hasResonance =
      matrix.resonanceCounts.red + matrix.resonanceCounts.blue + matrix.resonanceCounts.gold > 0;
    if (step === 4 && (hasResonance || placements.length >= 2)) {
      const targetRune =
        runes.find((r) => r.id === ALTAR_TUTORIAL_FORGED_RUNE_ID) ||
        runes.find((r) => placements.some((p) => p.runeId === r.id)) ||
        runes[0];
      if (targetRune) this.selectedRuneId = targetRune.id;
      this._setGuideStep(5);
      if (hasResonance) {
        this.floaters.push({
          text: '🔥 炽炎共鸣激活！全队伤害+14%',
          color: '#fca5a5',
          xPct: 49.5,
          yPct: 41,
          life: 2.3,
        });
        this.showToast('成功拼成 3 连线！「炽炎破甲连线」已激活！');
      }
    }
  }

  _autoPlaceGuideResonance() {
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const starter = runes.find((r) => r.id === ALTAR_STARTER_FLAME_RUNE_ID);
    const h2 = runes.find((r) => r.id === ALTAR_TUTORIAL_FORGED_RUNE_ID);
    const deepest = this.save.altarDeepestFloor || 0;
    if (starter && h2) {
      soundFX.playChestUnlock?.() || soundFX.playUpgrade?.() || soundFX.playClick();
      this._emitSparks(49.5, 51.8, '#f87171', 18);
      this.onUpdateSave((prev) => {
        const curPlacements = (prev.altarPlacements || []).filter(
          (p) => p.runeId !== starter.id && p.runeId !== h2.id
        );
        const nextPlacements = [...curPlacements];
        if (canPlaceAltarRune(prev.altarRunes || [], nextPlacements, starter.id, 0, 1, 0, deepest)) {
          nextPlacements.push({ runeId: starter.id, x: 0, y: 1, rot: 0 });
        }
        if (canPlaceAltarRune(prev.altarRunes || [], nextPlacements, h2.id, 1, 1, 0, deepest)) {
          nextPlacements.push({ runeId: h2.id, x: 1, y: 1, rot: 0 });
        }
        return {
          ...prev,
          altarPlacements: nextPlacements,
        };
      });
      this.selectedRuneId = h2.id;
      this.rotatePending = 0;
      this.activeStation = 'matrix';
      return;
    }
    // Fallback: auto-place up to 2 unplaced runes into any open unlocked cells
    const unplaced = runes.filter(
      (r) => !(this.save.altarPlacements || []).some((p) => p.runeId === r.id)
    );
    if (unplaced.length === 0) return;
    soundFX.playChestUnlock?.() || soundFX.playClick();
    this.onUpdateSave((prev) => {
      const nextPlacements = [...(prev.altarPlacements || [])];
      const allRunes = prev.altarRunes || [];
      unplaced.slice(0, 2).forEach((rune) => {
        let placed = false;
        for (let y = 0; y < 4 && !placed; y++) {
          for (let x = 0; x < 4 && !placed; x++) {
            for (let rot = 0; rot < 4 && !placed; rot++) {
              if (canPlaceAltarRune(allRunes, nextPlacements, rune.id, x, y, rot, deepest)) {
                nextPlacements.push({ runeId: rune.id, x, y, rot });
                placed = true;
              }
            }
          }
        }
      });
      return { ...prev, altarPlacements: nextPlacements };
    });
    this.selectedRuneId = unplaced[0].id;
    this.activeStation = 'matrix';
  }

  setViewport(w, h) {
    this.viewportW = w;
    this.viewportH = h;
  }

  showToast(msg) {
    this.toastMsg = msg;
    this.toastTimer = 2.4;
  }

  hasBlockingModal() {
    return Boolean(this.showGuideCompleteCard);
  }

  handleBack() {
    if (this.showGuideCompleteCard) {
      this.showGuideCompleteCard = false;
      return true;
    }
    if (this.trialBoss) {
      this.trialBoss = null;
      this.showToast('已撤退，未消耗今日试炼次数');
      return true;
    }
    if (this.activeEncounter || this.forgeHammering || this.activeStation) {
      this.activeEncounter = null;
      this.forgeHammering = null;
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
      xPct: i === 0 ? 41 : 58,
      yPct: i === 0 ? 40 : 57,
      tx: i === 0 ? 46 : 53,
      ty: i === 0 ? 45 : 54,
      wait: 1.5 + i * 1.8,
      chatterTimer: 3 + i * 4.5,
      chatter: '',
    }));
  }

  _spawnMapNodes() {
    const nodes = [];
    let seq = 1;
    const gPicks = [...GOLEM_PATROL_ANCHORS].sort(() => Math.random() - 0.5).slice(0, 2);
    gPicks.forEach((g) => {
      nodes.push({
        id: `golem_${Date.now()}_${seq++}`,
        kind: 'golem',
        color: g.color,
        title: g.title,
        anchorX: g.xPct,
        anchorY: g.yPct,
        xPct: g.xPct,
        yPct: g.yPct,
        rX: g.rX,
        rY: g.rY,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
      });
    });

    const cPicks = [...CRYSTAL_SPOTS].sort(() => Math.random() - 0.5).slice(0, 2);
    cPicks.forEach((c) => {
      nodes.push({
        id: `crystal_${Date.now()}_${seq++}`,
        kind: 'crystal',
        color: c.color,
        title: c.label,
        xPct: c.xPct,
        yPct: c.yPct,
        cleared: false,
      });
    });

    const bPicks = [...COFFER_SPOTS].sort(() => Math.random() - 0.5).slice(0, 2);
    bPicks.forEach((b) => {
      nodes.push({
        id: `coffer_${Date.now()}_${seq++}`,
        kind: 'coffer',
        color: 'gold',
        title: b.label,
        xPct: b.xPct,
        yPct: b.yPct,
        cleared: false,
      });
    });

    this.mapNodes = nodes;
  }

  _emitSparks(xPct, yPct, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 8 + Math.random() * 14;
      this.sparks.push({
        xPct,
        yPct,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 4,
        color,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  }

  _focusCameraOn(xPct, yPct, minZoom = 0.85) {
    const W = this.pan.viewW || this.viewportW || 390;
    const H = this.pan.viewH || this.viewportH || 780;
    const nextZoom = Math.max(this.pan.zoomFloor || 0.6, Math.min(1, Math.max(this.pan.zoom, minZoom)));
    this.pan.zoom = nextZoom;
    const mapW = Math.round(this.pan.baseMapW * nextZoom);
    const mapH = Math.round(this.pan.baseMapH * nextZoom);
    const minX = W - mapW;
    const minY = H - mapH;
    this.pan.x = Math.max(minX, Math.min(0, Math.round(W / 2 - (xPct / 100) * mapW)));
    this.pan.y = Math.max(minY, Math.min(0, Math.round(H / 2 - (yPct / 100) * mapH)));
  }

  _walkHeroTo(xPct, yPct, pendingAction = null) {
    if (pendingAction) this.activeEncounter = null;
    const clamped = clampToWalkablePolygons(
      Math.max(10, Math.min(90, xPct)),
      Math.max(14, Math.min(88, yPct)),
      ALTAR_WALK_ZONES
    );
    this.heroPos.targetX = clamped.x;
    this.heroPos.targetY = clamped.y;
    this.heroPos.walking = true;
    this.heroPos.pendingAction = pendingAction;
    this.heroPos.rippleX = this.heroPos.targetX;
    this.heroPos.rippleY = this.heroPos.targetY;
    this.heroPos.rippleTimer = 0.7;
    if (Math.abs(this.heroPos.targetX - this.heroPos.xPct) > 0.5) {
      this.heroPos.facing = this.heroPos.targetX >= this.heroPos.xPct ? 1 : -1;
    }
  }

  _getTeamCombat() {
    const classId = this.save.activeHeroClass || 'gun';
    const heroLv = (this.save.heroCharacterLevels && this.save.heroCharacterLevels[classId]) || 1;
    const heroBt =
      (this.save.heroCharacterBreakthroughs && this.save.heroCharacterBreakthroughs[classId]) || 0;
    return getHeroCombatStats(
      classId,
      heroLv,
      heroBt,
      getHeroActiveLoadout(this.save),
      this.save.heroLevels || {},
      this.save.weaponBreakthroughs || {},
      this.save
    );
  }

  _beginNodeEncounter(node) {
    const used = this.save.altarExploreUsedToday || 0;
    if (used >= ALTAR_DAILY_EXPLORE_LIMIT) {
      this.showToast(`今日遗迹地图探索次数已满 (${used}/${ALTAR_DAILY_EXPLORE_LIMIT})，明日刷新！`);
      return;
    }
    const costStamina = used < DAILY_STAMINA_LIMIT ? TRIAL_STAMINA_COST : 0;
    const costGems = used >= DAILY_STAMINA_LIMIT ? TRIAL_GEM_COST : 0;
    if (costStamina > 0 && (this.save.stamina || 0) < costStamina) {
      this.showToast(`第 ${used + 1} 次遗迹探索需要 ${costStamina} 点体力！`);
      return;
    }
    if (costGems > 0 && (this.save.gems || 0) < costGems) {
      this.showToast(`第 ${used + 1} 次遗迹探索需要 ${costGems} 钻石！`);
      return;
    }
    if (this.trialBoss) {
      this.showToast('请先击败或撤退当前守卫首领');
      return;
    }
    const deepest = this.save.altarDeepestFloor || 0;
    const scale = 1 + deepest * 0.25;
    if (node.kind === 'golem') {
      const combat = this._getTeamCombat();
      const maxHp = Math.round((900 + combat.combatPower * 2.1) * scale * 0.55);
      this.activeEncounter = {
        nodeId: node.id,
        kind: 'golem',
        color: node.color,
        hp: maxHp,
        maxHp,
        atkTimer: 0.45,
        weakTimer: 0.7,
        weakSpots: [],
        stunTimer: 0,
        bonusShards: 0,
        dps: Math.max(120, combat.combatPower * 0.34),
      };
    } else if (node.kind === 'crystal') {
      this.activeEncounter = {
        nodeId: node.id,
        kind: 'crystal',
        color: node.color,
        beat: 0,
        totalBeats: 3,
        ringProgress: 0,
        perfectCount: 0,
      };
    } else if (node.kind === 'coffer') {
      const colors = ['red', 'blue', 'gold'];
      const pattern = [
        colors[Math.floor(Math.random() * 3)],
        colors[Math.floor(Math.random() * 3)],
        colors[Math.floor(Math.random() * 3)],
      ];
      this.activeEncounter = {
        nodeId: node.id,
        kind: 'coffer',
        pattern,
        revealTimer: 2.1,
        inputIdx: 0,
      };
    }
  }

  _completeEncounter(node, rewardSpec) {
    node.cleared = true;
    this.activeEncounter = null;
    const { shardColor, shardAmt, dustAmt, coreAmt, label } = rewardSpec;
    this._emitSparks(node.xPct, node.yPct, ALTAR_COLOR_META[shardColor].color, 14);
    this.floaters.push({
      text: label,
      color: '#fde047',
      xPct: node.xPct,
      yPct: node.yPct - 4,
      life: 1.9,
    });
    soundFX.playChestUnlock?.() || soundFX.playClick();

    this.onUpdateSave((prev) => {
      const usedNow = prev.altarExploreUsedToday || 0;
      const stCost = usedNow < DAILY_STAMINA_LIMIT ? TRIAL_STAMINA_COST : 0;
      const gmCost = usedNow >= DAILY_STAMINA_LIMIT ? TRIAL_GEM_COST : 0;
      const base = stCost > 0 ? spendBattleStamina(prev, stCost) : { ...prev };
      const prevShards = prev.altarShards || { red: 0, blue: 0, gold: 0 };
      return {
        ...base,
        gems: gmCost > 0 ? Math.max(0, (Number.isFinite(Number(prev.gems)) ? Number(prev.gems) : 0) - gmCost) : base.gems,
        altarExploreUsedToday: usedNow + 1,
        altarDust: (prev.altarDust || 0) + dustAmt,
        altarCores: (prev.altarCores || 0) + (coreAmt || 0),
        altarShards: {
          ...prevShards,
          [shardColor]: (prevShards[shardColor] || 0) + shardAmt,
        },
      };
    });
    this.showToast(label);

    const alive = this.mapNodes.filter((n) => !n.cleared);
    if (alive.length === 0) {
      this.respawnTimer = 2.0;
    }
  }

  _grantTrialRewards(floorCfg, isFirstClear, deductQuota, costStamina, costGems = 0) {
    const dustGain =
      randInt(floorCfg.rewardDust[0], floorCfg.rewardDust[1]) +
      (isFirstClear ? floorCfg.firstClearDust : 0);
    const mainShards =
      randInt(floorCfg.rewardShards[0], floorCfg.rewardShards[1]) +
      (isFirstClear ? floorCfg.firstClearShards : 0);
    const secColors = getSecondaryColors(floorCfg.guardianColor);
    const sideColor = secColors[Math.floor(Math.random() * secColors.length)];
    const sideShards = Math.max(2, Math.floor(mainShards * 0.45));
    const rolledCore = Math.random() < floorCfg.coreChance ? 1 : 0;
    const coreGain = rolledCore + (isFirstClear ? floorCfg.firstClearCores : 0);

    this.onUpdateSave((prev) => {
      const next = deductQuota && costStamina > 0 ? spendBattleStamina(prev, costStamina) : { ...prev };
      if (deductQuota && costGems > 0) {
        next.gems = Math.max(0, (Number.isFinite(Number(prev.gems)) ? Number(prev.gems) : 0) - costGems);
      }
      const prevShards = prev.altarShards || { red: 0, blue: 0, gold: 0 };
      const nextShards = {
        red: Math.max(0, Math.floor(prevShards.red || 0)),
        blue: Math.max(0, Math.floor(prevShards.blue || 0)),
        gold: Math.max(0, Math.floor(prevShards.gold || 0)),
      };
      nextShards[floorCfg.guardianColor] += mainShards;
      nextShards[sideColor] += sideShards;

      next.altarDust = (prev.altarDust || 0) + dustGain;
      next.altarShards = nextShards;
      next.altarCores = (prev.altarCores || 0) + coreGain;
      next.altarDeepestFloor = Math.max(prev.altarDeepestFloor || 0, floorCfg.floor);
      next.altarSelectedFloor = Math.min(20, Math.max(prev.altarSelectedFloor || 1, floorCfg.floor));
      next.altarPuzzlesCleared = (prev.altarPuzzlesCleared || 0) + 1;
      if (deductQuota) {
        next.altarDailyFreeUsed = (prev.altarDailyFreeUsed || 0) + 1;
      }
      return next;
    });

    return { dustGain, mainColor: floorCfg.guardianColor, mainShards, sideColor, sideShards, coreGain };
  }

  _summonTrialBoss(floorCfg) {
    const combat = this._getTeamCombat();
    const matrix = computeAltarMatrixBonuses(
      this.save.altarRunes || [],
      this.save.altarPlacements || [],
      this.save.altarDeepestFloor || 0
    );
    const hasCounterResonance = (matrix.resonanceCounts[floorCfg.guardianColor] || 0) > 0;
    const counterMult = hasCounterResonance ? 1.35 : 1.0;
    const baseDps = Math.max(95, combat.combatPower * 0.42 * (1 + (matrix.bossDmgPct || 0) / 100) * counterMult);

    this.activeEncounter = null;
    this.trialBoss = {
      floor: floorCfg.floor,
      floorCfg,
      xPct: 72,
      yPct: 35,
      hp: floorCfg.hp,
      maxHp: floorCfg.hp,
      shield: 0,
      maxShield: floorCfg.shieldAmount,
      shieldTriggered: false,
      stunTimer: 0,
      timeLeft: 24,
      maxTime: 24,
      baseDps,
      critChance: Math.min(0.65, 0.12 + (matrix.critPct || 0) / 100),
      critMult: 1.65 + (matrix.critDmgBonus || 0),
      shieldMult: 1 + (matrix.shieldDmgPct || 0) / 100,
      hasCounterResonance,
      atkTimer: 0.35,
      sealCharge: 45,
      slamTimer: 2.6,
      slamHazard: null, // { xPct, yPct, rPct, timer, maxTimer }
      hitFlash: 0,
    };
    this._focusCameraOn(68, 36, 0.86);
    this.showToast(`${floorCfg.name} 现身遗迹广场！点地面躲避红圈震击！`);
  }

  update(dt) {
    const step = Math.min(0.1, Math.max(0.001, dt || 0.016));
    this.animTime += step;

    if (this.toastTimer > 0) {
      this.toastTimer -= step;
      if (this.toastTimer <= 0) this.toastMsg = null;
    }
    if (this.wellRipple > 0) this.wellRipple = Math.max(0, this.wellRipple - step);
    if (this.forgeHammerAnim > 0) this.forgeHammerAnim = Math.max(0, this.forgeHammerAnim - step);
    if (this._powerPulse > 0) this._powerPulse = Math.max(0, this._powerPulse - step * 1.15);
    if (this.powerGainBanner) {
      this.powerGainBanner.timer -= step;
      if (this.powerGainBanner.timer <= 0) this.powerGainBanner = null;
    }
    if (this._lastCombatPower !== null && this._displayPower !== null) {
      const diff = this._lastCombatPower - this._displayPower;
      if (Math.abs(diff) < 1) {
        this._displayPower = this._lastCombatPower;
      } else {
        this._displayPower += diff * Math.min(1, step * 8.5);
      }
    }
    if (this._pendingCompleteTimer > 0) {
      this._pendingCompleteTimer -= step;
      if (this._pendingCompleteTimer <= 0) {
        this._finishAltarGuide(true);
      }
    }
    if (!this._didAutoGift) {
      this._didAutoGift = true;
      if (
        isAltarStageUnlocked(this.save) &&
        !this.save.altarGuideCompleted &&
        !this.save.altarStarterGranted &&
        (this.save.altarRunes || []).length === 0
      ) {
        this.onUpdateSave((prev) => applyAltarStarterGift(prev));
        this.showToast('获赠「微光炎印」+ 火焰碎片×16 + 粉尘×50！');
      }
    }

    // Hero movement toward target
    const hp = this.heroPos;
    if (hp.rippleTimer > 0) hp.rippleTimer = Math.max(0, hp.rippleTimer - step);
    if (hp.walking) {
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

    // Patrolling golems walk smoothly unless engaged
    this.mapNodes.forEach((node) => {
      if (node.cleared || node.kind !== 'golem') return;
      if (this.activeEncounter && this.activeEncounter.nodeId === node.id) return;
      node.phase += step * 0.75;
      node.facing = -Math.sin(node.phase) >= 0 ? 1 : -1;
      node.xPct = node.anchorX + Math.cos(node.phase) * node.rX;
      node.yPct = node.anchorY + Math.sin(node.phase) * node.rY;
    });

    // Ambient scholar NPCs strolling strictly on walkable plaza & south path
    this.visitors.forEach((v) => {
      if (v.chatterTimer > 0) v.chatterTimer -= step;
      if (v.wait > 0) {
        v.wait -= step;
        if (v.wait <= 0) {
          const nextPt = pickRandomWalkablePoint(ALTAR_NPC_ZONES, { x: v.xPct, y: v.yPct });
          v.tx = nextPt.x;
          v.ty = nextPt.y;
        }
      } else {
        const dx = v.tx - v.xPct;
        const dy = v.ty - v.yPct;
        const d = Math.hypot(dx, dy);
        if (d < 1.2) {
          v.wait = 2 + Math.random() * 3;
          const someoneTalking = this.visitors.some((o) => o !== v && o.chatter && o.chatterTimer > 1.8);
          if (v.chatterTimer <= 0 && !someoneTalking) {
            const tips = [
              '石坛四角灵脉可增幅+20%！',
              '直接点击广场石砖就能嵌符文！',
              '躲开守卫红圈会加速充能圣印！',
              '三色连线共鸣加成超级强！',
            ];
            v.chatter = tips[Math.floor(Math.random() * tips.length)];
            v.chatterTimer = 5.5;
          }
        } else {
          v.xPct += (dx / d) * step * 5.4;
          v.yPct += (dy / d) * step * 5.4;
        }
      }
    });

    // Bolts, sparks & floaters
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].t += step * 4.2;
      if (this.bolts[i].t >= 1) this.bolts.splice(i, 1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= step;
      s.xPct += s.vx * step;
      s.yPct += s.vy * step;
      s.vy += 18 * step;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].life -= step;
      this.floaters[i].yPct -= step * 3.8;
      if (this.floaters[i].life <= 0) this.floaters.splice(i, 1);
    }

    if (this.respawnTimer > 0) {
      this.respawnTimer -= step;
      if (this.respawnTimer <= 0) {
        this._spawnMapNodes();
        this.showToast('遗迹灵脉涌动，刷新了新巡逻点！');
      }
    }

    // Active On-Map Trial Boss Siege
    if (this.trialBoss) {
      this._updateTrialBoss(step);
      return;
    }

    // Active On-Map Exploration Node
    const enc = this.activeEncounter;
    if (!enc) return;
    const node = this.mapNodes.find((n) => n.id === enc.nodeId && !n.cleared);
    if (!node || Math.hypot(this.heroPos.xPct - node.xPct, this.heroPos.yPct - node.yPct) > 22) {
      this.activeEncounter = null;
      return;
    }

    if (enc.kind === 'golem') {
      if (enc.stunTimer > 0) enc.stunTimer = Math.max(0, enc.stunTimer - step);
      enc.atkTimer -= step;
      if (enc.atkTimer <= 0) {
        enc.atkTimer = 0.45;
        const dmg = Math.round(enc.dps * 0.45);
        enc.hp = Math.max(0, enc.hp - dmg);
        this.bolts.push({
          sx: this.heroPos.xPct,
          sy: this.heroPos.yPct,
          tx: node.xPct,
          ty: node.yPct,
          t: 0,
          color: ALTAR_COLOR_META[enc.color].color,
        });
        this.floaters.push({
          text: `-${dmg}`,
          color: '#ffffff',
          xPct: node.xPct + (Math.random() - 0.5) * 3,
          yPct: node.yPct - 3,
          life: 0.6,
        });
      }

      enc.weakTimer -= step;
      if (enc.weakTimer <= 0 && enc.weakSpots.length < 2) {
        enc.weakTimer = 1.9;
        const ang = Math.random() * Math.PI * 2;
        enc.weakSpots.push({
          id: `ws_${Date.now()}_${Math.random()}`,
          angle: ang,
          dist: 36,
          life: 2.3,
          maxLife: 2.3,
          color: ALTAR_COLOR_META[enc.color].color,
        });
      }
      for (let i = enc.weakSpots.length - 1; i >= 0; i--) {
        enc.weakSpots[i].life -= step;
        if (enc.weakSpots[i].life <= 0) enc.weakSpots.splice(i, 1);
      }

      if (enc.hp <= 0) {
        const baseSh = 3 + enc.bonusShards;
        const dustGain = 14 + enc.bonusShards * 4;
        const coreGain = Math.random() < 0.22 ? 1 : 0;
        this._completeEncounter(node, {
          shardColor: enc.color,
          shardAmt: baseSh,
          dustAmt: dustGain,
          coreAmt: coreGain,
          label: `击破${node.title}！碎+${baseSh} · 尘+${dustGain}${coreGain ? ' · 古石+1' : ''}`,
        });
      }
    } else if (enc.kind === 'crystal') {
      enc.ringProgress += step * 0.68;
      if (enc.ringProgress >= 1.05) {
        enc.beat += 1;
        enc.ringProgress = 0;
        if (enc.beat >= enc.totalBeats) {
          const sh = 3 + enc.perfectCount * 2;
          const du = 10 + enc.perfectCount * 5;
          this._completeEncounter(node, {
            shardColor: enc.color,
            shardAmt: sh,
            dustAmt: du,
            coreAmt: 0,
            label: `采掘${node.title}！碎+${sh} · 尘+${du}`,
          });
        }
      }
    } else if (enc.kind === 'coffer') {
      if (enc.revealTimer > 0) {
        enc.revealTimer = Math.max(0, enc.revealTimer - step);
      }
      if (enc.lastTapTimer > 0) {
        enc.lastTapTimer = Math.max(0, enc.lastTapTimer - step);
      }
      if (enc.wrongTimer > 0) {
        enc.wrongTimer = Math.max(0, enc.wrongTimer - step);
      }
    }
  }

  _updateTrialBoss(step) {
    const boss = this.trialBoss;
    if (!boss) return;
    boss.timeLeft = Math.max(0, boss.timeLeft - step);
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - step);
    if (boss.stunTimer > 0) boss.stunTimer = Math.max(0, boss.stunTimer - step);

    // Shield trigger at HP threshold
    const hpPct = boss.hp / Math.max(1, boss.maxHp);
    if (!boss.shieldTriggered && hpPct <= boss.floorCfg.shieldTriggerHpPct && boss.hp > 0) {
      boss.shieldTriggered = true;
      boss.shield = boss.maxShield;
      this.floaters.push({
        text: '石卫张开古代护盾！点破盾符！',
        color: '#38bdf8',
        xPct: boss.xPct,
        yPct: boss.yPct - 8,
        life: 1.6,
      });
    }

    // Telegraph ground slam directly on the map around Hero!
    if (boss.stunTimer <= 0) {
      if (boss.slamHazard) {
        boss.slamHazard.timer -= step;
        if (boss.slamHazard.timer <= 0) {
          const haz = boss.slamHazard;
          boss.slamHazard = null;
          this._emitSparks(haz.xPct, haz.yPct, '#ef4444', 12);
          const dist = Math.hypot(this.heroPos.xPct - haz.xPct, this.heroPos.yPct - haz.yPct);
          if (dist <= haz.rPct) {
            soundFX.playDamage?.() || soundFX.playClick();
            const shieldBoost = Math.round(boss.maxShield * 0.35);
            boss.shield = Math.min(boss.maxShield, boss.shield + shieldBoost);
            this.floaters.push({
              text: '被震波击中！Boss获得护盾',
              color: '#fca5a5',
              xPct: this.heroPos.xPct,
              yPct: this.heroPos.yPct - 5,
              life: 1.2,
            });
          } else {
            boss.sealCharge = Math.min(100, boss.sealCharge + 22);
            this.floaters.push({
              text: '极限闪避！圣印充能+22%',
              color: '#4ade80',
              xPct: this.heroPos.xPct,
              yPct: this.heroPos.yPct - 5,
              life: 1.1,
            });
          }
        }
      } else {
        boss.slamTimer -= step;
        if (boss.slamTimer <= 0) {
          boss.slamTimer = 3.2;
          boss.slamHazard = {
            xPct: this.heroPos.xPct,
            yPct: this.heroPos.yPct,
            rPct: 8.5,
            timer: 1.45,
            maxTimer: 1.45,
          };
        }
      }
    }

    // Hero auto-attacks Boss across the courtyard
    boss.atkTimer -= step;
    if (boss.atkTimer <= 0) {
      boss.atkTimer = 0.42;
      const isCrit = Math.random() < boss.critChance;
      const dmg = boss.baseDps * 0.42 * (isCrit ? boss.critMult : 1);
      boss.hitFlash = 0.14;
      boss.sealCharge = Math.min(100, boss.sealCharge + (isCrit ? 15 : 10));
      this.bolts.push({
        sx: this.heroPos.xPct,
        sy: this.heroPos.yPct,
        tx: boss.xPct,
        ty: boss.yPct,
        t: 0,
        color: isCrit ? '#fde047' : ALTAR_COLOR_META[boss.floorCfg.guardianColor].color,
      });

      if (boss.shield > 0) {
        const shDmg = Math.round(dmg * 0.55 * boss.shieldMult);
        const absorbed = Math.min(boss.shield, shDmg);
        boss.shield -= absorbed;
        const overflow = Math.max(0, Math.round((shDmg - absorbed) * 0.8));
        boss.hp = Math.max(0, boss.hp - overflow);
        this.floaters.push({
          text: boss.shield <= 0 ? '破盾成功!' : `盾-${absorbed}`,
          color: boss.shield <= 0 ? '#fde047' : '#93c5fd',
          xPct: boss.xPct + (Math.random() - 0.5) * 4,
          yPct: boss.yPct - 6,
          life: 0.75,
        });
      } else {
        const realDmg = Math.round(dmg * (boss.stunTimer > 0 ? 1.25 : 1));
        boss.hp = Math.max(0, boss.hp - realDmg);
        this.floaters.push({
          text: isCrit ? `暴击-${realDmg}` : `-${realDmg}`,
          color: isCrit ? '#facc15' : '#ffffff',
          xPct: boss.xPct + (Math.random() - 0.5) * 4,
          yPct: boss.yPct - 6,
          life: 0.7,
        });
      }
    }

    if (boss.hp <= 0) {
      const dailyUsed = this.save.altarDailyFreeUsed || 0;
      const costStamina = dailyUsed < DAILY_STAMINA_LIMIT ? TRIAL_STAMINA_COST : 0;
      const costGems = dailyUsed >= DAILY_STAMINA_LIMIT ? TRIAL_GEM_COST : 0;
      const isFirst = boss.floor > (this.save.altarDeepestFloor || 0);
      const rw = this._grantTrialRewards(boss.floorCfg, isFirst, true, costStamina, costGems);
      this._emitSparks(boss.xPct, boss.yPct, '#fde047', 18);
      const msg = `击破第${boss.floor}层${isFirst ? '（首通!）' : ''}！碎+${rw.mainShards + rw.sideShards} · 尘+${rw.dustGain}${rw.coreGain ? ` · 古石+${rw.coreGain}` : ''}`;
      this.floaters.push({ text: msg, color: '#fde047', xPct: boss.xPct, yPct: boss.yPct - 6, life: 2.2 });
      this.showToast(msg);
      soundFX.playChestUnlock?.() || soundFX.playClick();
      this.trialBoss = null;
    } else if (boss.timeLeft <= 0) {
      soundFX.playDamage?.() || soundFX.playClick();
      this.onUpdateSave((prev) => ({ ...prev, altarDust: (prev.altarDust || 0) + 5 }));
      this.showToast('试炼超时（未扣次数），慰问+5粉尘 · 请强化石坛符文再战！');
      this.trialBoss = null;
    }
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();
    this._guideTargets = {};
    this.setViewport(W, H);

    // 3:4 pannable/zoomable Ruins World Map geometry
    const baseMapW = Math.max(Math.round(W * 1.85), Math.round(H * 1.55 * 0.75));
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
    const minX = W - mapW;
    const maxX = 0;
    const minY = H - mapH;
    const maxY = 0;

    if (!this.pan.initialized) {
      this.pan.x = Math.round((W - mapW) / 2);
      this.pan.y = Math.round((H - mapH) / 2);
      this.pan.initialized = true;
    }
    this.pan.x = Math.max(minX, Math.min(maxX, this.pan.x));
    this.pan.y = Math.max(minY, Math.min(maxY, this.pan.y));
    const ox = this.pan.x;
    const oy = this.pan.y;

    const mapImg = getArt(GAME_IMAGES.ruinsWorldMap);
    if (mapImg) {
      ctx.drawImage(mapImg, ox, oy, mapW, mapH);
    } else {
      ctx.fillStyle = '#334d2b';
      ctx.fillRect(0, 0, W, H);
      drawOutlinedText(ctx, '遗迹地图加载中...', W / 2, H / 2, {
        font: `800 14px ${FONT_STACK}`,
      });
    }

    const matrix = computeAltarMatrixBonuses(
      this.save.altarRunes || [],
      this.save.altarPlacements || [],
      this.save.altarDeepestFloor || 0
    );

    // 1. Base tap-to-walk terrain layer (added first so every map element on top takes priority)
    hits.add(0, safeTop + 58, W, H - safeTop - safeBottom - 108, (pt) => {
      if (!pt) return;
      const tapXPct = ((pt.x - ox) / mapW) * 100;
      const tapYPct = ((pt.y - oy) / mapH) * 100;
      this._walkHeroTo(tapXPct, tapYPct, null);
    });

    // 2. Hero destination ripple & Boss ground-slam telegraph hazard right on terrain!
    if (this.heroPos.rippleTimer > 0) {
      const rx = ox + (this.heroPos.rippleX / 100) * mapW;
      const ry = oy + (this.heroPos.rippleY / 100) * mapH;
      const p = 1 - this.heroPos.rippleTimer / 0.7;
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${1 - p})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rx, ry, 8 + p * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.trialBoss && this.trialBoss.slamHazard) {
      const haz = this.trialBoss.slamHazard;
      const hx = ox + (haz.xPct / 100) * mapW;
      const hy = oy + (haz.yPct / 100) * mapH;
      const hr = (haz.rPct / 100) * mapW;
      const prog = 1 - haz.timer / haz.maxTimer;
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
      ctx.beginPath();
      ctx.arc(hx, hy, hr * prog, 0, Math.PI * 2);
      ctx.fill();
      drawOutlinedText(ctx, '快跑出红圈!', hx, hy - hr - 8, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#fecaca',
        stroke: '#450a0a',
        lineWidth: 2.5,
      });
      ctx.restore();
    }

    // 3. Central 4×4 Stone Slab directly inlaid into the sandstone courtyard floor (always live & interactive!)
    this._renderPlazaSlabOnMap(ctx, ox, oy, mapW, mapH, zoom, hits, matrix);

    // 4. Landmark In-World Beacons & World-Space Station Controls (NO POPUP MODALS!)
    this._renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits, matrix);

    // 5. Ambient NPC Scholars walking around
    this._renderVisitors(ctx, ox, oy, mapW, mapH, zoom);

    // 6. Dynamic Exploration Nodes (Patrolling Golems, Crystals, Coffers) + On-Map Guardian Boss
    this._renderMapNodes(ctx, ox, oy, mapW, mapH, zoom, hits, W, H, safeTop);
    if (this.trialBoss) {
      this._renderTrialBossOnMap(ctx, ox, oy, mapW, mapH, zoom);
    }

    // 7. Bolts, Sparks, Hero Explorer & Floating World Text
    this.bolts.forEach((b) => {
      const bx = ox + ((b.sx + (b.tx - b.sx) * b.t) / 100) * mapW;
      const by = oy + ((b.sy + (b.ty - b.sy) * b.t) / 100) * mapH - Math.sin(b.t * Math.PI) * 16;
      ctx.fillStyle = b.color || '#fde047';
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    this.sparks.forEach((s) => {
      const sx = ox + (s.xPct / 100) * mapW;
      const sy = oy + (s.yPct / 100) * mapH;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.8));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    this._renderHeroOnMap(ctx, ox, oy, mapW, mapH, zoom);
    this.floaters.forEach((ft) => {
      const fx = ox + (ft.xPct / 100) * mapW;
      const fy = oy + (ft.yPct / 100) * mapH;
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
      drawOutlinedText(ctx, ft.text, fx, fy, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: ft.color,
        stroke: '#291708',
        lineWidth: 2.8,
      });
      ctx.globalAlpha = 1;
    });

    // 8. Top Resource Bar + Bottom Map Compass / Contextual Rune Belt / Boss Skill Seals
    this._renderMapHud(ctx, W, H, safeTop, safeBottom, hits, mapW, mapH, matrix);

    // 9. Scenic Carved Wood-Stone Station Workbench (Forge / Trial / Well) cleanly layered above world entities
    if (!this.trialBoss && (this.activeStation === 'forge' || this.activeStation === 'trial' || this.activeStation === 'well')) {
      this._renderActiveStationWorkbench(ctx, W, H, safeTop, safeBottom, hits);
    }

    // 10. Floating dragged rune ghost preview above HUD & tray so dragging feels snappy!
    if (this.dragRune && this.dragRune.active) {
      this._renderDraggedRuneGhost(ctx);
    }

    // 11. Pan / Pinch-Zoom across whole map (taps on buttons/tiles resolve via hits.hitTest cleanly!)
    hits.addPan(0, 0, W, H, this.pan, minX, maxX, minY, maxY);

    // 12. Interactive Stage-7 Guide Overlay (Banner + Bouncing Target Arrow)
    if (!this.trialBoss && !this.activeEncounter) {
      this._renderAltarGuideOverlay(ctx, W, H, safeTop, safeBottom, hits);
    }

    // 13. Celebratory Live Combat Power Gain Banner
    if (this.powerGainBanner) {
      this._renderPowerGainBanner(ctx, W, safeTop);
    }

    if (this.toastMsg) {
      ctx.save();
      ctx.font = `800 12px ${FONT_STACK}`;
      const tw = Math.min(W - 32, Math.max(180, ctx.measureText(this.toastMsg).width + 36));
      const tx = (W - tw) / 2;
      const guideOpen = this._getGuideStep() > 0 && !this.trialBoss && !this.activeEncounter;
      const ty = safeTop + (guideOpen ? 120 : 72) + (this.powerGainBanner ? 38 : 0);
      drawImageHeaderPlank(ctx, getArt(GAME_IMAGES.ruinsHudPlank), tx, ty, tw, 34, { radius: 10 });
      ctx.fillStyle = 'rgba(28, 15, 6, 0.55)';
      ctx.beginPath();
      ctx.roundRect(tx + 8, ty + 4, tw - 16, 26, 6);
      ctx.fill();
      drawOutlinedText(ctx, this.toastMsg, W / 2, ty + 17, {
        font: `800 11.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#291708',
        lineWidth: 2.5,
        maxWidth: tw - 24,
      });
      ctx.restore();
    }

    // 14. Guide Complete Power Comparison Summary Card
    if (this.showGuideCompleteCard && this.guideCompleteData) {
      this._renderGuideCompleteModal(ctx, W, H, safeTop, safeBottom, hits);
    }
  }

  _computeDragGridTarget(pt, rune, rot) {
    const br = this.boardRect;
    if (!br) return { hoverX: -1, hoverY: -1, canPlace: false, insideBoard: false };
    const cells = getAltarRuneCells(rune, 0, 0, rot || 0);
    let maxCX = 0;
    let maxCY = 0;
    cells.forEach(([cx, cy]) => {
      if (cx > maxCX) maxCX = cx;
      if (cy > maxCY) maxCY = cy;
    });
    const liftY = pt.y - 26;
    const step = br.cellSz + br.gap;
    const insideBoard =
      pt.x >= br.gx - 22 &&
      pt.x <= br.gx + br.innerW + 22 &&
      liftY >= br.gy - 22 &&
      liftY <= br.gy + br.innerW + 22;
    if (!insideBoard) {
      return { hoverX: -1, hoverY: -1, canPlace: false, insideBoard: false };
    }
    const anchorPx = pt.x - ((maxCX + 1) * step) / 2 + step / 2;
    const anchorPy = liftY - ((maxCY + 1) * step) / 2 + step / 2;
    const hoverX = Math.max(0, Math.min(3, Math.round((anchorPx - br.gx - br.cellSz / 2) / step)));
    const hoverY = Math.max(0, Math.min(3, Math.round((anchorPy - br.gy - br.cellSz / 2) / step)));
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const placements = (Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : []).filter(
      (p) => p.runeId !== rune.id
    );
    const deepest = this.save.altarDeepestFloor || 0;
    const canPlace = canPlaceAltarRune(runes, placements, rune.id, hoverX, hoverY, rot || 0, deepest);
    return { hoverX, hoverY, canPlace, insideBoard: true };
  }

  _beginRuneDrag(rune, source, rot, pt) {
    const t = this._computeDragGridTarget(pt, rune, rot);
    this.dragRune = {
      runeId: rune.id,
      source,
      rot,
      px: pt.x,
      py: pt.y,
      active: false,
      hoverX: t.hoverX,
      hoverY: t.hoverY,
      canPlace: t.canPlace,
      insideBoard: t.insideBoard,
    };
  }

  _moveRuneDrag(pt, dist) {
    const dr = this.dragRune;
    if (!dr) return;
    if (dist > 6) dr.active = true;
    dr.px = pt.x;
    dr.py = pt.y;
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const rune = runes.find((r) => r.id === dr.runeId);
    if (!rune) return;
    const t = this._computeDragGridTarget(pt, rune, dr.rot);
    dr.hoverX = t.hoverX;
    dr.hoverY = t.hoverY;
    dr.canPlace = t.canPlace;
    dr.insideBoard = t.insideBoard;
  }

  _endRuneDrag(pt, moved) {
    const dr = this.dragRune;
    this.dragRune = null;
    if (!dr) return;
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const placements = Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : [];
    const rune = runes.find((r) => r.id === dr.runeId);
    if (!rune) return;

    if (!moved && !dr.active) {
      soundFX.playClick();
      this.selectedRuneId = rune.id;
      this.rotatePending = 0;
      if (this.activeStation !== 'matrix') {
        const lm = LANDMARKS[0];
        this.activeStation = 'matrix';
        this._focusCameraOn(lm.xPct, 54, 0.92);
        this._walkHeroTo(lm.standXPct, lm.standYPct, null);
      }
      return;
    }

    const t = this._computeDragGridTarget(pt, rune, dr.rot);
    if (!t.insideBoard) {
      if (dr.source === 'board') {
        soundFX.playClick();
        this.onUpdateSave((prev) => ({
          ...prev,
          altarPlacements: (prev.altarPlacements || []).filter((p) => p.runeId !== rune.id),
        }));
        this.selectedRuneId = rune.id;
        this.showToast(`已将「${rune.name}」从石坛取下`);
      }
      return;
    }

    if (t.canPlace) {
      soundFX.playChestUnlock?.() || soundFX.playUpgrade?.() || soundFX.playClick();
      this._emitSparks(49.5, 51.8, ALTAR_COLOR_META[rune.color].color, 12);
      this.selectedRuneId = rune.id;
      this.rotatePending = 0;
      this.onUpdateSave((prev) => ({
        ...prev,
        altarPlacements: [
          ...(prev.altarPlacements || []).filter((p) => p.runeId !== rune.id),
          { runeId: rune.id, x: t.hoverX, y: t.hoverY, rot: dr.rot },
        ],
      }));
      if (this.activeStation !== 'matrix') this.activeStation = 'matrix';
      this.showToast(`已将「${rune.name}」镶嵌至石坛！`);
    } else {
      const deepest = this.save.altarDeepestFloor || 0;
      const cells = getAltarRuneCells(rune, t.hoverX, t.hoverY, dr.rot);
      const lockedHit = cells.find(([cx, cy]) => {
        if (cx < 0 || cx >= 4 || cy < 0 || cy >= 4) return false;
        return !isAltarCellUnlocked(cx, cy, deepest) && ALTAR_SLAB_CORNER_UNLOCKS[`${cx},${cy}`];
      });
      if (lockedHit) {
        const vein = ALTAR_SLAB_CORNER_UNLOCKS[`${lockedHit[0]},${lockedHit[1]}`];
        this.showToast(`需通关守卫第 ${vein.reqFloor} 层解锁「${vein.name}」`);
      } else {
        this.showToast('空位不足或与其他符文重叠，可点击「旋转90°」后再拖入');
      }
    }
  }

  _renderDraggedRuneGhost(ctx) {
    const dr = this.dragRune;
    if (!dr || !dr.active) return;
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const rune = runes.find((r) => r.id === dr.runeId);
    if (!rune) return;
    const cells = getAltarRuneCells(rune, 0, 0, dr.rot || 0);
    let maxCX = 0;
    let maxCY = 0;
    cells.forEach(([cx, cy]) => {
      if (cx > maxCX) maxCX = cx;
      if (cy > maxCY) maxCY = cy;
    });
    const br = this.boardRect;
    const cellSz = br ? br.cellSz : 36;
    const liftY = dr.py - 26;
    const ox = dr.px - ((maxCX + 1) * cellSz) / 2;
    const oy = liftY - ((maxCY + 1) * cellSz) / 2;

    ctx.save();
    cells.forEach(([cx, cy]) => {
      const x = ox + cx * (cellSz + 3);
      const y = oy + cy * (cellSz + 3);
      drawRuneTileSquare(ctx, rune.color, x, y, cellSz, 7, 0.92);
      ctx.strokeStyle = dr.insideBoard ? (dr.canPlace ? '#4ade80' : '#ef4444') : '#fef08a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(x, y, cellSz, cellSz, 7);
      ctx.stroke();
    });
    ctx.restore();
  }

  _renderPlazaSlabOnMap(ctx, ox, oy, mapW, mapH, zoom, hits, matrix) {
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const placements = Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : [];
    const deepest = this.save.altarDeepestFloor || 0;
    const isEditing = this.activeStation === 'matrix';
    const W = this.viewportW || 390;

    // Larger, legible cell geometry when editing vs resting cleanly in the stone courtyard
    const maxEditCell = Math.floor((W - 86) / 4.25);
    const cellSz = isEditing
      ? Math.max(36, Math.min(44, maxEditCell))
      : Math.max(22, Math.round(25 * zoom));
    const gap = isEditing ? 4 : Math.max(2, Math.round(3 * zoom));
    const innerW = cellSz * 4 + gap * 3;
    const boardW = Math.round(innerW / 0.808);
    const frameMargin = Math.round((boardW - innerW) / 2);

    const centerX = ox + 0.495 * mapW;
    const centerY = oy + (isEditing ? 0.475 * mapH : 0.518 * mapH);
    const gx = Math.round(centerX - innerW / 2);
    const gy = Math.round(centerY - innerW / 2);
    const bx = gx - frameMargin;
    const by = gy - frameMargin;

    this.boardRect = { gx, gy, cellSz, gap, innerW };

    // Draw AI-illustrated wooden & bronze 4×4 slab frame (cropped cleanly inside ruins_slab_board.jpg!)
    const slabImg = getArt(GAME_IMAGES.ruinsSlabBoard);
    ctx.save();
    ctx.fillStyle = 'rgba(22, 12, 5, 0.36)';
    ctx.beginPath();
    ctx.roundRect(bx + 2, by + 5, boardW, boardW, 14);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, by, boardW, boardW, 12);
    ctx.clip();
    if (slabImg && slabImg.width && slabImg.height) {
      ctx.drawImage(
        slabImg,
        slabImg.width * 0.085,
        slabImg.height * 0.082,
        slabImg.width * 0.83,
        slabImg.height * 0.833,
        bx,
        by,
        boardW,
        boardW
      );
    } else {
      ctx.fillStyle = '#5c3618';
      ctx.fillRect(bx, by, boardW, boardW);
    }
    ctx.restore();

    ctx.strokeStyle = isEditing ? '#fbbf24' : '#3a200d';
    ctx.lineWidth = isEditing ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, boardW, boardW, 12);
    ctx.stroke();
    ctx.restore();

    // Header plaque cleanly above top wooden rim (ZERO overlap with row 0!)
    const selRune = runes.find((r) => r.id === this.selectedRuneId) || runes[0] || null;
    if (isEditing && selRune && !this.selectedRuneId) this.selectedRuneId = selRune.id;
    const hudPlankImg = getArt(GAME_IMAGES.ruinsHudPlank);
    const headerText = isEditing
      ? `共鸣石坛 · 伤+${matrix.dmgPct}% · 爆+${matrix.critPct || 0}%`
      : `共鸣石坛 · 伤+${matrix.dmgPct}%`;
    ctx.font = `900 ${isEditing ? 11.5 : 10.5}px ${FONT_STACK}`;
    const hW = Math.min(W - 24, Math.max(156, Math.round(ctx.measureText(headerText).width + 38)));
    const hH = isEditing ? 32 : 26;
    const hX = Math.round(centerX - hW / 2);
    const hY = by - hH - 6;
    drawImageHeaderPlank(ctx, hudPlankImg, hX, hY, hW, hH, { radius: 9 });
    ctx.fillStyle = 'rgba(28, 15, 6, 0.56)';
    ctx.beginPath();
    ctx.roundRect(hX + 10, hY + 4, hW - 20, hH - 8, 5);
    ctx.fill();
    drawOutlinedText(ctx, headerText, centerX, hY + hH / 2, {
      font: `900 ${isEditing ? 11 : 10}px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#291708',
      lineWidth: 2.5,
      maxWidth: hW - 24,
    });
    if (!this.trialBoss) {
      hits.add(hX, hY, hW, hH, () => {
        soundFX.playClick();
        const lm = LANDMARKS[0];
        this.activeStation = 'matrix';
        if (this._getGuideStep() === 3) this._setGuideStep(4);
        this._focusCameraOn(lm.xPct, 54, 0.92);
        this._walkHeroTo(lm.standXPct, lm.standYPct, null);
      });
    }
    this._guideTargets.slab_header = { x: hX, y: hY, w: hW, h: hH };

    // Build cell owner map & drag hover preview set
    const dragHoverSet = new Set();
    const dragInfo = this.dragRune && this.dragRune.active ? this.dragRune : null;
    if (dragInfo && dragInfo.insideBoard && dragInfo.hoverX >= 0) {
      const drRune = runes.find((r) => r.id === dragInfo.runeId);
      if (drRune) {
        getAltarRuneCells(drRune, dragInfo.hoverX, dragInfo.hoverY, dragInfo.rot || 0).forEach(([cx, cy]) => {
          if (cx >= 0 && cx < 4 && cy >= 0 && cy < 4) dragHoverSet.add(`${cx},${cy}`);
        });
      }
    }

    const cellOwner = {};
    placements.forEach((p) => {
      if (dragInfo && p.runeId === dragInfo.runeId) return; // lift while dragging
      const r = runes.find((it) => it.id === p.runeId);
      if (!r) return;
      getAltarRuneCells(r, p.x, p.y, p.rot || 0).forEach(([cx, cy]) => {
        if (cx >= 0 && cx < 4 && cy >= 0 && cy < 4) cellOwner[`${cx},${cy}`] = { rune: r, placement: p };
      });
    });

    for (let ry = 0; ry < 4; ry++) {
      for (let rx = 0; rx < 4; rx++) {
        const cx = gx + rx * (cellSz + gap);
        const cy = gy + ry * (cellSz + gap);
        const entry = cellOwner[`${rx},${ry}`];
        const owner = entry ? entry.rune : null;
        const ownerPlacement = entry ? entry.placement : null;
        const vein = ALTAR_SLAB_CORNER_UNLOCKS[`${rx},${ry}`];
        const unlocked = isAltarCellUnlocked(rx, ry, deepest);
        const isHoverTarget = dragHoverSet.has(`${rx},${ry}`);

        if (owner) {
          drawRuneTileSquare(ctx, owner.color, cx, cy, cellSz, 6, 1);
          ctx.strokeStyle = owner.id === this.selectedRuneId ? '#fef08a' : '#291708';
          ctx.lineWidth = owner.id === this.selectedRuneId ? 2.5 : 1.3;
          ctx.beginPath();
          ctx.roundRect(cx, cy, cellSz, cellSz, 6);
          ctx.stroke();

          ctx.fillStyle = 'rgba(28, 15, 6, 0.72)';
          ctx.beginPath();
          ctx.roundRect(cx + 2, cy + cellSz - 13, cellSz - 4, 11, 3);
          ctx.fill();
          drawOutlinedText(ctx, `L${owner.level || 1}`, cx + cellSz / 2, cy + cellSz - 7.5, {
            font: `900 ${isEditing ? 9.5 : 8}px ${FONT_NUM}`,
            fill: '#fef3c7',
            stroke: '#1c1008',
            lineWidth: 2,
          });
        } else if (!unlocked) {
          ctx.fillStyle = 'rgba(28, 16, 8, 0.80)';
          ctx.strokeStyle = '#785028';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(cx, cy, cellSz, cellSz, 6);
          ctx.fill();
          ctx.stroke();
          if (vein) {
            drawOutlinedText(ctx, `${vein.reqFloor}F`, cx + cellSz / 2, cy + cellSz / 2, {
              font: `900 ${isEditing ? 10.5 : 8.5}px ${FONT_NUM}`,
              fill: '#fde68a',
              stroke: '#1c1008',
              lineWidth: 2,
            });
          }
        } else if (vein) {
          ctx.fillStyle = 'rgba(132, 204, 22, 0.24)';
          ctx.strokeStyle = '#84cc16';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(cx, cy, cellSz, cellSz, 6);
          ctx.fill();
          ctx.stroke();
        }

        if (isHoverTarget) {
          ctx.save();
          ctx.fillStyle = dragInfo.canPlace ? 'rgba(74, 222, 128, 0.45)' : 'rgba(239, 68, 68, 0.48)';
          ctx.strokeStyle = dragInfo.canPlace ? '#4ade80' : '#ef4444';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.roundRect(cx, cy, cellSz, cellSz, 6);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (
          this._getGuideStep() === 4 &&
          isEditing &&
          !owner &&
          unlocked &&
          ry === 1 &&
          rx >= 0 &&
          rx <= 2
        ) {
          const gp = 0.5 + 0.5 * Math.sin(this.animTime * 6 + rx);
          ctx.save();
          ctx.fillStyle = `rgba(251, 146, 60, ${0.2 + gp * 0.25})`;
          ctx.strokeStyle = `rgba(254, 240, 138, ${0.7 + gp * 0.3})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(cx + 1, cy + 1, cellSz - 2, cellSz - 2, 6);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        const workbenchOpen =
          this.activeStation === 'forge' || this.activeStation === 'trial' || this.activeStation === 'well';
        if (!this.trialBoss && !workbenchOpen) {
          if (owner && ownerPlacement) {
            hits.addDrag(cx, cy, cellSz, cellSz, {
              onStart: (pt) => {
                if (this.activeStation !== 'matrix') {
                  const lm = LANDMARKS[0];
                  this.activeStation = 'matrix';
                  this._focusCameraOn(lm.xPct, 54, 0.92);
                  this._walkHeroTo(lm.standXPct, lm.standYPct, null);
                }
                this._beginRuneDrag(owner, 'board', ownerPlacement.rot || 0, pt);
              },
              onMove: (pt, dist) => this._moveRuneDrag(pt, dist),
              onEnd: (pt, moved) => this._endRuneDrag(pt, moved),
            });
          } else {
            hits.add(cx - 2, cy - 2, cellSz + 4, cellSz + 4, () => {
              soundFX.playClick();
              const lm = LANDMARKS[0];
              if (this.activeStation !== 'matrix') {
                this.activeStation = 'matrix';
                this._focusCameraOn(lm.xPct, 54, 0.92);
                this._walkHeroTo(lm.standXPct, lm.standYPct, null);
                return;
              }
              if (!unlocked && vein) {
                this.showToast(`需通关守卫第 ${vein.reqFloor} 层解锁「${vein.name}」`);
              } else {
                this.showToast('请从下方符文匣按住符文拖到此处石格内！');
              }
            });
          }
        }
      }
    }

    // Glowing horizontal & vertical resonance laser beams directly across the stone slab
    for (let r = 0; r < 4; r++) {
      ['red', 'blue', 'gold'].forEach((c) => {
        let s = 0;
        let ms = 0;
        for (let col = 0; col < 4; col++) {
          if (matrix.grid[r][col] === c) {
            s++;
            if (s > ms) ms = s;
          } else s = 0;
        }
        if (ms >= 3) {
          const ly = gy + r * (cellSz + gap) + cellSz / 2;
          ctx.strokeStyle = ALTAR_COLOR_META[c].color;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(gx + 4, ly);
          ctx.lineTo(gx + innerW - 4, ly);
          ctx.stroke();
        }
      });
    }
    for (let col = 0; col < 4; col++) {
      ['red', 'blue', 'gold'].forEach((c) => {
        let s = 0;
        let ms = 0;
        for (let r = 0; r < 4; r++) {
          if (matrix.grid[r][col] === c) {
            s++;
            if (s > ms) ms = s;
          } else s = 0;
        }
        if (ms >= 3) {
          const lx = gx + col * (cellSz + gap) + cellSz / 2;
          ctx.strokeStyle = ALTAR_COLOR_META[c].color;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(lx, gy + 4);
          ctx.lineTo(lx, gy + innerW - 4);
          ctx.stroke();
        }
      });
    }

    // Selected Rune Inspector + 2×2 AI Wooden Action Plaques cleanly BELOW the 4×4 slab frame
    if (isEditing && !this.trialBoss) {
      const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
      const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
      const sel = runes.find((r) => r.id === this.selectedRuneId) || runes[0] || null;
      const selPlacement = sel ? placements.find((p) => p.runeId === sel.id) || null : null;

      const dockW = Math.min(W - 24, Math.max(boardW + 46, 290));
      const infoStripH = sel ? 28 : 0;
      const dockH = (sel ? 118 : 88);
      const dockX = Math.round(centerX - dockW / 2);
      const dockY = by + boardW + 8;
      drawImagePanel(ctx, trayImg, dockX, dockY, dockW, dockH, {
        radius: 12,
        tintColor: '#43240e',
        tintAlpha: 0.14,
      });

      if (sel) {
        drawRuneTileSquare(ctx, sel.color, dockX + 12, dockY + 8, 22, 5, 1);
        const affixTxt = ALTAR_AFFIX_META[sel.affixType]?.format(sel.affixValue) || '';
        const rar = getRarityColors(sel.rarity);
        drawOutlinedText(
          ctx,
          `${sel.name} · L${sel.level || 1} ${sel.stars || 1}★ · ${affixTxt}`,
          dockX + 40,
          dockY + 19,
          {
            font: `900 10.5px ${FONT_STACK}`,
            fill: rar.badge || '#3a200d',
            stroke: '#fffbeb',
            lineWidth: 2.2,
            align: 'left',
            maxWidth: dockW - 52,
          }
        );
      }

      const bGap = 8;
      const btnW = (dockW - 20 - bGap) / 2;
      const btnH = 34;

      const lv = sel ? Math.max(1, sel.level || 1) : 1;
      const stars = sel ? Math.max(1, sel.stars || 1) : 1;
      const dust = this.save.altarDust || 0;
      const cores = this.save.altarCores || 0;
      const shards = this.save.altarShards || { red: 0, blue: 0, gold: 0 };
      const upCost = 18 * lv;
      const dupeFodder = sel
        ? runes.find((r) => r.id !== sel.id && r.color === sel.color && !placements.some((p) => p.runeId === r.id))
        : null;
      const starDustCost = 25 * stars;
      const starCoreCost = stars >= 3 ? 2 : 1;
      const canStarUp = sel && stars < 5 && dust >= starDustCost && (Boolean(dupeFodder) || cores >= starCoreCost);
      const canReforge = sel && (shards[sel.color] || 0) >= 8 && dust >= 20;

      const gridBtns = [
        {
          label: `旋转90° (${(selPlacement ? selPlacement.rot || 0 : this.rotatePending) * 90}°)`,
          iconItems: null,
          tint: '#0ea5e9',
          ok: Boolean(sel),
          fn: () => {
            soundFX.playClick();
            if (sel && selPlacement) {
              const nextRot = ((selPlacement.rot || 0) + 1) % 4;
              if (canPlaceAltarRune(runes, placements, sel.id, selPlacement.x, selPlacement.y, nextRot, deepest)) {
                this.onUpdateSave((prev) => ({
                  ...prev,
                  altarPlacements: (prev.altarPlacements || []).map((p) =>
                    p.runeId === sel.id ? { ...p, rot: nextRot } : p
                  ),
                }));
              } else {
                this.showToast('旋转后出界或重叠，可拖出再调整角度');
              }
            } else {
              this.rotatePending = (this.rotatePending + 1) % 4;
              this.showToast(`待拖入符文方向已转至 ${this.rotatePending * 90}°`);
            }
          },
        },
        {
          label: lv >= 8 ? '已满级' : null,
          iconItems:
            lv >= 8
              ? null
              : [{ prefix: '升级', kind: 'dust', text: `${upCost}`, color: dust >= upCost ? '#fffbeb' : '#fecaca' }],
          tint: '#9333ea',
          ok: Boolean(sel) && lv < 8 && dust >= upCost,
          fn: () => {
            if (!sel || lv >= 8) return;
            if (dust < upCost) {
              this.showToast(`粉尘不足（需 ${upCost}）`);
              return;
            }
            soundFX.playUpgrade?.() || soundFX.playClick();
            this._emitSparks(49.5, 51.8, '#c084fc', 8);
            this.onUpdateSave((prev) => ({
              ...prev,
              altarDust: (prev.altarDust || 0) - upCost,
              altarRunes: (prev.altarRunes || []).map((r) =>
                r.id === sel.id ? { ...r, level: Math.min(8, (r.level || 1) + 1) } : r
              ),
            }));
            this.showToast(`「${sel.name}」升至 L${lv + 1}`);
            if (this._getGuideStep() === 5 && this._pendingCompleteTimer <= 0) {
              this._pendingCompleteTimer = 0.55;
            }
          },
        },
        {
          label: stars >= 5 ? '满星 5★' : null,
          iconItems:
            stars >= 5
              ? null
              : dupeFodder
                ? [{ prefix: '升星 同色+', kind: 'dust', text: `${starDustCost}`, color: canStarUp ? '#fffbeb' : '#fecaca' }]
                : [
                    { prefix: '升星', kind: 'core', text: `${starCoreCost}`, color: cores >= starCoreCost ? '#fffbeb' : '#fecaca' },
                    { kind: 'dust', text: `${starDustCost}`, color: dust >= starDustCost ? '#fffbeb' : '#fecaca' },
                  ],
          tint: '#d97706',
          ok: Boolean(canStarUp),
          fn: () => {
            if (!sel || stars >= 5) return;
            if (!canStarUp) {
              this.showToast(`升星需闲置同色符文或${starCoreCost}古石 + ${starDustCost}粉尘`);
              return;
            }
            soundFX.playChestUnlock?.() || soundFX.playClick();
            this._emitSparks(49.5, 51.8, '#fde047', 12);
            this.onUpdateSave((prev) => ({
              ...prev,
              altarDust: Math.max(0, (prev.altarDust || 0) - starDustCost),
              altarCores: dupeFodder ? prev.altarCores || 0 : Math.max(0, (prev.altarCores || 0) - starCoreCost),
              altarRunes: (prev.altarRunes || [])
                .filter((r) => !dupeFodder || r.id !== dupeFodder.id)
                .map((r) => (r.id === sel.id ? { ...r, stars: Math.min(5, (r.stars || 1) + 1) } : r)),
            }));
            this.showToast(`「${sel.name}」晋升至 ${stars + 1}★！`);
          },
        },
        {
          label: null,
          iconItems: sel
            ? [
                { prefix: '洗炼', kind: sel.color, text: '8', color: (shards[sel.color] || 0) >= 8 ? '#fffbeb' : '#fecaca' },
                { kind: 'dust', text: '20', color: dust >= 20 ? '#fffbeb' : '#fecaca' },
              ]
            : [{ prefix: '洗炼', kind: 'dust', text: '20', color: '#cbd5e1' }],
          tint: '#0d9488',
          ok: Boolean(canReforge),
          fn: () => {
            if (!sel || !canReforge) {
              this.showToast(sel ? `洗炼需 ${ALTAR_COLOR_META[sel.color].name.slice(0, 2)}碎8 + 粉尘20` : '请先选中符文');
              return;
            }
            soundFX.playUpgrade?.() || soundFX.playClick();
            const nextAffix = rollAltarAffix(sel.rarity);
            this.onUpdateSave((prev) => {
              const ps = prev.altarShards || { red: 0, blue: 0, gold: 0 };
              return {
                ...prev,
                altarDust: Math.max(0, (prev.altarDust || 0) - 20),
                altarShards: { ...ps, [sel.color]: Math.max(0, (ps[sel.color] || 0) - 8) },
                altarRunes: (prev.altarRunes || []).map((r) =>
                  r.id === sel.id ? { ...r, ...nextAffix } : r
                ),
              };
            });
            this.showToast(`新词条：${ALTAR_AFFIX_META[nextAffix.affixType].format(nextAffix.affixValue)}`);
          },
        },
      ];

      gridBtns.forEach((b, bi) => {
        const col = bi % 2;
        const row = Math.floor(bi / 2);
        const bxBtn = dockX + 10 + col * (btnW + bGap);
        const byBtn = dockY + 8 + infoStripH + row * (btnH + 6);
        drawImagePlankButton(ctx, plankImg, bxBtn, byBtn, btnW, btnH, {
          radius: 9,
          tintColor: b.tint,
          tintAlpha: b.ok ? 0.28 : 0.1,
          disabled: !b.ok,
        });
        if (b.iconItems) {
          drawIconValueRow(ctx, b.iconItems, bxBtn + btnW / 2, byBtn + btnH / 2, {
            iconSz: 15,
            gap: 6,
            fontSize: 10.2,
          });
        } else {
          drawOutlinedText(ctx, b.label || '', bxBtn + btnW / 2, byBtn + btnH / 2, {
            font: `900 11px ${FONT_STACK}`,
            fill: b.ok ? '#fffbeb' : '#cbd5e1',
            stroke: '#291708',
            lineWidth: 2.6,
            maxWidth: btnW - 10,
          });
        }
        hits.add(bxBtn, byBtn, btnW, btnH, b.fn);
        if (bi === 1) {
          this._guideTargets.matrix_upgrade = { x: bxBtn, y: byBtn, w: btnW, h: btnH };
        }
      });
    }
  }

  _renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits, matrix) {
    const hudPlankImg = getArt(GAME_IMAGES.ruinsHudPlank);
    LANDMARKS.forEach((lm) => {
      if (lm.id === 'matrix') return; // Handled directly by _renderPlazaSlabOnMap with zero overlap!
      const lx = ox + (lm.xPct / 100) * mapW;
      const ly = oy + (lm.yPct / 100) * mapH;
      if (lx < -120 || lx > (this.pan.viewW || 420) + 120 || ly < -120 || ly > (this.pan.viewH || 820) + 120) {
        return;
      }

      const isActive = this.activeStation === lm.id;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4 + lm.xPct);
      ctx.save();
      ctx.strokeStyle = lm.accent;
      ctx.globalAlpha = isActive ? 0.9 : 0.4 + pulse * 0.3;
      ctx.lineWidth = isActive ? 2.8 : 1.8;
      ctx.beginPath();
      ctx.arc(lx, ly + 8, (24 + pulse * 6) * zoom, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const labelText = `${lm.name} · ${lm.tag}`;
      ctx.font = `900 11px ${FONT_STACK}`;
      const pillW = Math.max(106, Math.round(ctx.measureText(labelText).width + 34));
      const pillH = 28;
      const px = lx - pillW / 2;
      const py = ly - 28;

      drawImageHeaderPlank(ctx, hudPlankImg, px, py, pillW, pillH, {
        radius: 9,
        borderColor: isActive ? '#fde047' : lm.accent,
        borderWidth: isActive ? 2.2 : 1.5,
      });
      ctx.fillStyle = 'rgba(28, 15, 6, 0.55)';
      ctx.beginPath();
      ctx.roundRect(px + 8, py + 4, pillW - 16, pillH - 8, 5);
      ctx.fill();
      drawVectorIcon(ctx, lm.icon, px + 16, py + pillH / 2, 12.5, lm.accent, 2.2);
      drawOutlinedText(ctx, labelText, px + 26, py + pillH / 2, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#291708',
        lineWidth: 2.3,
        align: 'left',
      });

      if (!this.trialBoss) {
        hits.add(px - 6, py - 6, pillW + 12, pillH + 24, () => {
          soundFX.playClick();
          this.forgeHammering = null;
          this.lastForgedRune = null;
          this._focusCameraOn(lm.xPct, lm.yPct, 0.9);
          this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
            this.activeStation = lm.id;
          });
        });
      }
    });
  }

  _renderActiveStationWorkbench(ctx, W, H, safeTop, safeBottom, hits) {
    const station = this.activeStation;
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    const hudPlankImg = getArt(GAME_IMAGES.ruinsHudPlank);

    // Subtle map-framing scrim between top bar & bottom dock (tapping outside closes workbench)
    const scrimTop = safeTop + 66;
    const scrimBot = H - safeBottom - 66;
    ctx.save();
    ctx.fillStyle = 'rgba(18, 10, 4, 0.44)';
    ctx.fillRect(0, scrimTop, W, Math.max(0, scrimBot - scrimTop));
    ctx.restore();

    const cardW = Math.min(W - 20, 368);
    const availH = Math.max(320, scrimBot - scrimTop - 16);
    const cardH = Math.min(416, availH);
    const cardX = Math.round((W - cardW) / 2);
    const cardY = Math.round(scrimTop + 8 + Math.max(0, (availH - cardH) / 2));

    hits.add(0, scrimTop, W, Math.max(0, scrimBot - scrimTop), () => {
      soundFX.playClick();
      this.forgeHammering = null;
      this.activeStation = null;
    });

    // Block taps inside card body from falling through to outside scrim
    hits.add(cardX, cardY, cardW, cardH, () => {});

    drawImagePanel(ctx, trayImg, cardX, cardY, cardW, cardH, {
      radius: 16,
      tintColor: '#43240e',
      tintAlpha: 0.14,
      borderColor: '#f59e0b',
      borderWidth: 2,
    });

    const titleMap = {
      forge: '符文铸炉 · 灵纹锻造',
      trial: '守卫圣门 · 试炼挑战',
      well: '祈愿圣泉 · 涌泉炼化',
    };
    const headerW = Math.min(cardW - 56, 224);
    const headerH = 34;
    const headerX = Math.round(cardX + (cardW - headerW) / 2);
    const headerY = cardY - 11;
    drawImageHeaderPlank(ctx, hudPlankImg, headerX, headerY, headerW, headerH, {
      radius: 10,
      borderColor: '#fde047',
      borderWidth: 1.8,
    });
    ctx.fillStyle = 'rgba(28, 15, 6, 0.58)';
    ctx.beginPath();
    ctx.roundRect(headerX + 10, headerY + 4, headerW - 20, headerH - 8, 5);
    ctx.fill();
    drawOutlinedText(ctx, titleMap[station] || '古迹工坊', cardX + cardW / 2, headerY + headerH / 2, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#291708',
      lineWidth: 2.6,
    });

    // Close plaque (top-right)
    const closeSz = 30;
    const closeX = cardX + cardW - closeSz - 10;
    const closeY = cardY + 8;
    drawImagePlankButton(ctx, plankImg, closeX, closeY, closeSz, closeSz, {
      radius: 8,
      tintColor: '#e11d48',
      tintAlpha: 0.28,
    });
    drawOutlinedText(ctx, '×', closeX + closeSz / 2, closeY + closeSz / 2, {
      font: `900 16px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#291708',
      lineWidth: 2.4,
    });
    hits.add(closeX - 4, closeY - 4, closeSz + 8, closeSz + 8, () => {
      soundFX.playClick();
      this.forgeHammering = null;
      this.activeStation = null;
    });

    if (station === 'forge') {
      this._renderForgeWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits);
    } else if (station === 'trial') {
      this._renderTrialWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits);
    } else if (station === 'well') {
      this._renderWellWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits);
    }
  }

  _renderWorkbenchScenicBackdrop(ctx, img, x, y, w, h, borderColor = '#785028') {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 11);
    ctx.clip();
    if (img && img.width && img.height) {
      drawCoverImage(ctx, img, x, y, w, h, 1.02);
    } else {
      ctx.fillStyle = '#291708';
      ctx.fillRect(x, y, w, h);
    }
    const topGrad = ctx.createLinearGradient(0, y, 0, y + 48);
    topGrad.addColorStop(0, 'rgba(20, 10, 4, 0.72)');
    topGrad.addColorStop(1, 'rgba(20, 10, 4, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(x, y, w, 48);

    const botGrad = ctx.createLinearGradient(0, y + h - 56, 0, y + h);
    botGrad.addColorStop(0, 'rgba(20, 10, 4, 0)');
    botGrad.addColorStop(1, 'rgba(20, 10, 4, 0.84)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(x, y + h - 56, w, 56);
    ctx.restore();

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 11);
    ctx.stroke();
  }

  _renderForgeWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits) {
    const shards = this.save.altarShards || { red: 0, blue: 0, gold: 0 };
    const dust = this.save.altarDust || 0;
    const cores = this.save.altarCores || 0;
    const curShards = shards[this.forgeColor] || 0;
    const forgeBg = getArt(GAME_IMAGES.ruinsForgePedestal);
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    const hammerSpr = getSprite('ruins_forge_hammer');

    const padX = 12;
    const innerW = cardW - padX * 2;
    const stageX = cardX + padX;
    const stageY = cardY + 34;
    const stageH = Math.min(182, Math.round(cardH * 0.45));
    const activeColMeta = ALTAR_COLOR_META[this.forgeColor];

    // 1. Scenic Forge Pedestal Stage
    this._renderWorkbenchScenicBackdrop(ctx, forgeBg, stageX, stageY, innerW, stageH, activeColMeta.color);

    // Element Affinity Selector Row along top of Forge Stage (with real AI rune tiles!)
    const tabW = 94;
    const tabH = 28;
    const tabGap = 8;
    const tabsStartX = stageX + Math.round((innerW - (tabW * 3 + tabGap * 2)) / 2);
    ['red', 'blue', 'gold'].forEach((cid, i) => {
      const tx = tabsStartX + i * (tabW + tabGap);
      const ty = stageY + 8;
      const act = this.forgeColor === cid;
      const meta = ALTAR_COLOR_META[cid];
      ctx.fillStyle = act ? 'rgba(34, 19, 8, 0.9)' : 'rgba(20, 12, 6, 0.68)';
      ctx.strokeStyle = act ? '#fde047' : meta.color;
      ctx.lineWidth = act ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tabW, tabH, 8);
      ctx.fill();
      ctx.stroke();

      drawAltarIcon(ctx, cid, tx + 15, ty + tabH / 2, 20);
      drawOutlinedText(ctx, `${shards[cid] || 0}`, tx + 30, ty + tabH / 2 + 0.5, {
        font: `900 12px ${FONT_NUM}`,
        fill: act ? '#fef08a' : '#e2e8f0',
        stroke: '#1c1008',
        lineWidth: 2.4,
        align: 'left',
      });
      drawOutlinedText(ctx, meta.name.slice(0, 2), tx + tabW - 8, ty + tabH / 2 + 0.5, {
        font: `800 9.5px ${FONT_STACK}`,
        fill: act ? '#fde68a' : 'rgba(226, 232, 240, 0.78)',
        stroke: '#1c1008',
        lineWidth: 2,
        align: 'right',
      });
      hits.add(tx, ty, tabW, tabH + 2, () => {
        soundFX.playClick();
        this.forgeColor = cid;
        this.lastForgedRune = null;
      });
    });

    // Forge Material Balance Icon Pills along bottom of stage
    const pillH = 24;
    const pillW = Math.min(82, Math.floor((innerW - 28) / 3));
    const pillGap = 8;
    const pillTotalW = pillW * 3 + pillGap * 2;
    const pillStartX = stageX + Math.round((innerW - pillTotalW) / 2);
    const pillY = stageY + stageH - pillH - 6;
    drawAltarItemPill(ctx, this.forgeColor, `${curShards}`, pillStartX, pillY, pillW, pillH, {
      iconSz: 17,
      border: activeColMeta.color,
    });
    drawAltarItemPill(ctx, 'dust', `${dust}`, pillStartX + pillW + pillGap, pillY, pillW, pillH, {
      iconSz: 17,
      border: '#c084fc',
    });
    drawAltarItemPill(ctx, 'core', `${cores}`, pillStartX + (pillW + pillGap) * 2, pillY, pillW, pillH, {
      iconSz: 17,
      border: '#2dd4bf',
    });

    // 2. Interactive Hammering Mode (or Forged Result Banner + 3 Recipe Cards)
    const deckY = stageY + stageH + 10;
    const deckH = cardY + cardH - deckY - 12;

    if (this.forgeHammering) {
      const fh = this.forgeHammering;
      const colMeta = ALTAR_COLOR_META[fh.color];
      const rec = ALTAR_FORGE_RECIPES[fh.tier - 1];
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 8);
      const cx = stageX + innerW / 2;
      const cy = stageY + stageH * 0.52;

      // Glowing aura & rune core over the anvil
      ctx.save();
      ctx.strokeStyle = colMeta.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.65 + pulse * 0.35;
      ctx.beginPath();
      ctx.arc(cx, cy, 34 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const stoneSz = 44 + (this.forgeHammerAnim > 0 ? 4 : 0);
      drawRuneTileSquare(ctx, fh.color, cx - stoneSz / 2, cy - stoneSz / 2, stoneSz, 10, 0.96);

      // Animated Runesmith Hammer sprite poised to strike!
      const strikeSwing = this.forgeHammerAnim > 0 ? -0.45 : Math.sin(this.animTime * 6) * 0.14;
      if (hammerSpr) {
        ctx.save();
        ctx.translate(cx + 42, cy - 10);
        ctx.rotate(strikeSwing);
        ctx.drawImage(hammerSpr, -26, -34, 54, 54);
        ctx.restore();
      }

      // Bottom Dock inside Forge: Temper Progress Meter + Tap-to-Strike Plank Button
      drawImagePanel(ctx, trayImg, stageX, deckY, innerW, deckH, {
        radius: 12,
        tintColor: '#291708',
        tintAlpha: 0.12,
        shadow: false,
      });

      drawOutlinedText(ctx, `正在锻铸「${rec.name}」· 敲击铁砧完成塑形`, cx, deckY + 22, {
        font: `900 12px ${FONT_STACK}`,
        fill: '#43240e',
        stroke: '#fffbeb',
        lineWidth: 2.2,
      });

      // 3 Engraved Temper Pips
      for (let s = 0; s < fh.maxStrikes; s++) {
        const px = cx + (s - 1) * 44;
        const py = deckY + 52;
        const lit = s < fh.strikes;
        ctx.fillStyle = lit ? colMeta.color : 'rgba(67, 36, 14, 0.25)';
        ctx.strokeStyle = lit ? '#fde047' : '#785028';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px - 15, py - 10, 30, 20, 6);
        ctx.fill();
        ctx.stroke();
        drawOutlinedText(ctx, `${s + 1}`, px, py, {
          font: `900 11px ${FONT_NUM}`,
          fill: lit ? '#fffbeb' : '#5c3618',
          stroke: lit ? '#291708' : '#fffbeb',
          lineWidth: 2,
        });
      }

      const strikeBtnW = Math.min(220, innerW - 24);
      const strikeBtnX = Math.round(cx - strikeBtnW / 2);
      const strikeBtnY = deckY + Math.max(76, deckH - 56);
      drawImagePlankButton(ctx, plankImg, strikeBtnX, strikeBtnY, strikeBtnW, 46, {
        radius: 11,
        tintColor: colMeta.color,
        tintAlpha: 0.36,
        active: true,
      });
      drawOutlinedText(ctx, `挥锤锻打 (${fh.strikes}/${fh.maxStrikes})`, cx, strikeBtnY + 23, {
        font: `900 13.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.8,
      });

      const doStrike = () => {
        fh.strikes += 1;
        this.forgeHammerAnim = 0.22;
        soundFX.playUpgrade?.() || soundFX.playClick();
        this._emitSparks(28, 25, colMeta.color, 12);
        if (fh.strikes >= fh.maxStrikes) {
          const isGuideForge =
            this._getGuideStep() === 2 &&
            !(this.save.altarRunes || []).some((r) => r.id === ALTAR_TUTORIAL_FORGED_RUNE_ID);
          const newRune = isGuideForge
            ? createTutorialFlameH2Rune()
            : forgeAltarRune(fh.color, fh.tier);
          this.onUpdateSave((prev) => {
            const ps = prev.altarShards || { red: 0, blue: 0, gold: 0 };
            return {
              ...prev,
              altarDust: Math.max(0, (prev.altarDust || 0) - rec.dustCost),
              altarCores: Math.max(0, (prev.altarCores || 0) - rec.coreCost),
              altarShards: { ...ps, [fh.color]: Math.max(0, (ps[fh.color] || 0) - rec.shardCost) },
              altarRunes: [...(prev.altarRunes || []), newRune],
            };
          });
          this.selectedRuneId = newRune.id;
          this.lastForgedRune = newRune;
          this.forgeHammering = null;
          if (isGuideForge) {
            this._setGuideStep(3);
          }
          this.floaters.push({ text: `锻成「${newRune.name}」!`, color: '#fde047', xPct: 28, yPct: 22, life: 1.8 });
          this.showToast(`锻造成功！「${newRune.name}」已入匣，点击「去镶嵌」`);
          soundFX.playChestUnlock?.() || soundFX.playClick();
        }
      };
      this._guideTargets.forge_strike = { x: strikeBtnX, y: strikeBtnY, w: strikeBtnW, h: 48 };
      hits.add(stageX, stageY, innerW, stageH, doStrike);
      hits.add(strikeBtnX, strikeBtnY, strikeBtnW, 48, doStrike);
      return;
    }

    // Showcase newly forged rune banner right inside stage if one was just forged
    if (this.lastForgedRune) {
      const lr = this.lastForgedRune;
      const rar = getRarityColors(lr.rarity);
      const bx = stageX + 12;
      const by = stageY + stageH - 72;
      const bw = innerW - 24;
      ctx.fillStyle = 'rgba(24, 13, 5, 0.88)';
      ctx.strokeStyle = rar.badge || '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 40, 9);
      ctx.fill();
      ctx.stroke();
      drawMiniShape(ctx, lr.shape, 0, bx + 20, by + 20, 7, ALTAR_COLOR_META[lr.color].color);
      drawOutlinedText(
        ctx,
        `新锻「${lr.name}」· ${ALTAR_AFFIX_META[lr.affixType]?.format(lr.affixValue) || ''}`,
        bx + 38,
        by + 20,
        {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fef08a',
          stroke: '#1c1008',
          lineWidth: 2.3,
          align: 'left',
          maxWidth: bw - 110,
        }
      );
      drawImagePlankButton(ctx, plankImg, bx + bw - 68, by + 6, 62, 28, {
        radius: 7,
        tintColor: '#16a34a',
        tintAlpha: 0.34,
      });
      drawOutlinedText(ctx, '去镶嵌', bx + bw - 37, by + 20, {
        font: `900 10px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.2,
      });
      this._guideTargets.forge_go_matrix = { x: bx + bw - 68, y: by + 6, w: 62, h: 28 };
      hits.add(bx + bw - 68, by + 4, 64, 32, () => {
        soundFX.playClick();
        const lm = LANDMARKS[0];
        this.activeStation = 'matrix';
        if (this._getGuideStep() === 3) this._setGuideStep(4);
        this._focusCameraOn(lm.xPct, 54, 0.92);
        this._walkHeroTo(lm.standXPct, lm.standYPct, null);
      });
    }

    // 3 Clean Forge Recipe Cards side by side
    const cGap = 8;
    const cW = (innerW - cGap * 2) / 3;
    const tierQualityLabel = ['普通 ~ 精良', '精良 ~ 史诗', '史诗 ~ 传说'];
    const tierBorder = ['#a8a29e', '#38bdf8', '#f59e0b'];

    ALTAR_FORGE_RECIPES.forEach((rec, i) => {
      const rx = stageX + i * (cW + cGap);
      const ry = deckY;
      const ok = curShards >= rec.shardCost && dust >= rec.dustCost && cores >= rec.coreCost;

      drawImagePanel(ctx, trayImg, rx, ry, cW, deckH, {
        radius: 11,
        tintColor: ok ? tierBorder[i] : '#475569',
        tintAlpha: ok ? 0.14 : 0.1,
        borderColor: ok ? tierBorder[i] : '#785028',
        borderWidth: ok ? 1.8 : 1.3,
        shadow: false,
      });

      drawOutlinedText(ctx, rec.name.slice(0, 4), rx + cW / 2, ry + 16, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: '#43240e',
        stroke: '#fffbeb',
        lineWidth: 2.2,
      });
      drawOutlinedText(ctx, tierQualityLabel[i] || '', rx + cW / 2, ry + 31, {
        font: `800 9px ${FONT_STACK}`,
        fill: i === 2 ? '#b45309' : i === 1 ? '#0369a1' : '#57534e',
        stroke: '#fffbeb',
        lineWidth: 1.8,
      });

      // Carved Rune Emblem Preview
      const tileSz = 34;
      drawRuneTileSquare(ctx, this.forgeColor, rx + (cW - tileSz) / 2, ry + 41, tileSz, 7, 1);

      // Clean Icon-Based Cost Chips
      const shOk = curShards >= rec.shardCost;
      const duOk = dust >= rec.dustCost;
      const coOk = cores >= rec.coreCost;
      drawIconValueRow(
        ctx,
        [
          { kind: this.forgeColor, text: `${rec.shardCost}`, color: shOk ? '#43240e' : '#b91c1c', stroke: '#fffbeb' },
          { kind: 'dust', text: `${rec.dustCost}`, color: duOk ? '#43240e' : '#b91c1c', stroke: '#fffbeb' },
        ],
        rx + cW / 2,
        ry + 89,
        { iconSz: 15, gap: 6, fontSize: 10 }
      );
      if (rec.coreCost > 0) {
        drawIconValueRow(
          ctx,
          [{ kind: 'core', text: `${rec.coreCost}`, color: coOk ? '#0f766e' : '#b91c1c', stroke: '#fffbeb' }],
          rx + cW / 2,
          ry + 106,
          { iconSz: 15, gap: 4, fontSize: 10 }
        );
      }

      const bH = 34;
      const bY = ry + deckH - bH - 8;
      drawImagePlankButton(ctx, plankImg, rx + 6, bY, cW - 12, bH, {
        radius: 8,
        tintColor: ok ? '#f59e0b' : '#475569',
        tintAlpha: ok ? 0.34 : 0.12,
        disabled: !ok,
      });
      drawOutlinedText(ctx, '铸造', rx + cW / 2, bY + bH / 2, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: ok ? '#fffbeb' : '#cbd5e1',
        stroke: '#291708',
        lineWidth: 2.5,
      });

      if (i === 0) {
        this._guideTargets.forge_tier1 = { x: rx + 6, y: bY, w: cW - 12, h: bH };
      }

      hits.add(rx, ry, cW, deckH, () => {
        if (!ok) {
          this.showToast(
            `材料不足：需 ${activeColMeta.name.slice(0, 2)}碎${rec.shardCost} · 尘${rec.dustCost}${rec.coreCost ? ` · 古石${rec.coreCost}` : ''}`
          );
          return;
        }
        soundFX.playClick();
        this.lastForgedRune = null;
        this.forgeHammering = {
          tier: rec.tier,
          color: this.forgeColor,
          strikes: 0,
          maxStrikes: 3,
        };
      });
    });
  }

  _renderTrialWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits) {
    const deepest = this.save.altarDeepestFloor || 0;
    const selFloorNum = Math.max(1, Math.min(20, this.save.altarSelectedFloor || Math.min(20, deepest + 1)));
    const floorCfg = ALTAR_TRIAL_FLOORS[selFloorNum - 1] || ALTAR_TRIAL_FLOORS[0];
    const dailyUsed = this.save.altarDailyFreeUsed || 0;
    const dailyLeft = Math.max(0, DAILY_TRIAL_LIMIT - dailyUsed);
    const costStamina = dailyUsed < DAILY_STAMINA_LIMIT ? TRIAL_STAMINA_COST : 0;
    const costGems = dailyUsed >= DAILY_STAMINA_LIMIT ? TRIAL_GEM_COST : 0;
    const isCleared = selFloorNum <= deepest;
    const isUnlocked = selFloorNum <= deepest + 1;
    const guardianImg = getArt(GAME_IMAGES.ruinsGuardianEmblem);
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    const colMeta = ALTAR_COLOR_META[floorCfg.guardianColor];

    const padX = 12;
    const innerW = cardW - padX * 2;
    const stageX = cardX + padX;
    const stageY = cardY + 34;
    const stageH = Math.min(192, Math.round(cardH * 0.46));

    // Scenic Guardian Arch Artwork Backdrop
    this._renderWorkbenchScenicBackdrop(ctx, guardianImg, stageX, stageY, innerW, stageH, colMeta.color);

    // Floor Selector Bar cleanly across top of scenic showcase
    const navH = 34;
    drawImagePanel(ctx, trayImg, stageX + 8, stageY + 8, innerW - 16, navH, {
      radius: 9,
      tintColor: '#291708',
      tintAlpha: 0.72,
      borderColor: colMeta.color,
      borderWidth: 1.6,
      shadow: false,
    });
    drawOutlinedText(ctx, `第 ${selFloorNum} 层 · ${floorCfg.guardianTitle}`, stageX + innerW / 2, stageY + 8 + navH / 2, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1c1008',
      lineWidth: 2.5,
      maxWidth: innerW - 96,
    });
    drawOutlinedText(ctx, '◀', stageX + 26, stageY + 8 + navH / 2, {
      font: `900 16px ${FONT_STACK}`,
      fill: '#fde047',
      stroke: '#1c1008',
      lineWidth: 2.5,
    });
    drawOutlinedText(ctx, '▶', stageX + innerW - 26, stageY + 8 + navH / 2, {
      font: `900 16px ${FONT_STACK}`,
      fill: '#fde047',
      stroke: '#1c1008',
      lineWidth: 2.5,
    });
    hits.add(stageX + 6, stageY + 4, 46, navH + 8, () => {
      soundFX.playClick();
      this.onUpdateSave((prev) => ({ ...prev, altarSelectedFloor: Math.max(1, selFloorNum - 1) }));
    });
    hits.add(stageX + innerW - 52, stageY + 4, 46, navH + 8, () => {
      soundFX.playClick();
      const maxReach = Math.min(20, deepest + 1);
      this.onUpdateSave((prev) => ({ ...prev, altarSelectedFloor: Math.min(maxReach, selFloorNum + 1) }));
    });

    // Guardian Weak-Attribute + Stats Icon Pill Strip along bottom scrim of stage
    const stPillH = 24;
    const stPillY = stageY + stageH - stPillH - 6;
    const stGap = 6;
    const stW1 = Math.round((innerW - 20 - stGap * 2) * 0.36);
    const stW2 = Math.round((innerW - 20 - stGap * 2) * 0.35);
    const stW3 = innerW - 20 - stGap * 2 - stW1 - stW2;
    const stX = stageX + 10;

    drawAltarItemPill(ctx, floorCfg.guardianColor, `弱点·${colMeta.name.slice(0, 2)}`, stX, stPillY, stW1, stPillH, {
      iconSz: 16,
      fontSize: 9.8,
      border: colMeta.color,
    });
    ctx.save();
    ctx.fillStyle = 'rgba(32, 17, 7, 0.72)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(stX + stW1 + stGap, stPillY, stW2, stPillH, 12);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'sword', stX + stW1 + stGap + 13, stPillY + stPillH / 2, 12, '#fde047', 2.2);
    drawOutlinedText(ctx, `${floorCfg.hp}`, stX + stW1 + stGap + 24, stPillY + stPillH / 2 + 0.5, {
      font: `900 10.5px ${FONT_NUM}`,
      fill: '#fef3c7',
      stroke: '#1c1008',
      lineWidth: 2.3,
      align: 'left',
    });

    ctx.fillStyle = 'rgba(32, 17, 7, 0.72)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(stX + stW1 + stW2 + stGap * 2, stPillY, stW3, stPillH, 12);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'compass', stX + stW1 + stW2 + stGap * 2 + 12, stPillY + stPillH / 2, 12, '#7dd3fc', 2.1);
    drawOutlinedText(ctx, `${dailyLeft}/${DAILY_TRIAL_LIMIT}`, stX + stW1 + stW2 + stGap * 2 + 23, stPillY + stPillH / 2 + 0.5, {
      font: `900 10.5px ${FONT_NUM}`,
      fill: '#e0f2fe',
      stroke: '#1c1008',
      lineWidth: 2.3,
      align: 'left',
    });
    ctx.restore();

    // Bottom Reward Preview Icon Cards & Challenge Actions
    const deckY = stageY + stageH + 10;
    const deckH = cardY + cardH - deckY - 12;
    drawImagePanel(ctx, trayImg, stageX, deckY, innerW, deckH, {
      radius: 12,
      tintColor: '#291708',
      tintAlpha: 0.12,
      shadow: false,
    });

    drawOutlinedText(ctx, '掉落预览', stageX + 14, deckY + 17, {
      font: `900 10.5px ${FONT_STACK}`,
      fill: '#43240e',
      stroke: '#fffbeb',
      lineWidth: 2.1,
      align: 'left',
    });
    if (isCleared) {
      drawOutlinedText(ctx, '已通关 · 可扫荡', stageX + innerW - 14, deckY + 17, {
        font: `900 9.5px ${FONT_STACK}`,
        fill: '#0369a1',
        stroke: '#fffbeb',
        lineWidth: 2,
        align: 'right',
      });
    }

    const rGap = 8;
    const rCardW = Math.floor((innerW - 24 - rGap * 2) / 3);
    const rCardH = 44;
    const rCardY = deckY + 28;
    const rCards = [
      {
        kind: floorCfg.guardianColor,
        label: `+${floorCfg.rewardShards[0]}~${floorCfg.rewardShards[1]}`,
        sub: colMeta.name.slice(0, 2),
        border: colMeta.color,
      },
      {
        kind: 'dust',
        label: `+${floorCfg.rewardDust[0]}~${floorCfg.rewardDust[1]}`,
        sub: '星纹粉尘',
        border: '#c084fc',
      },
      {
        kind: 'core',
        label: isCleared ? '概率+1' : '首通+1',
        sub: '星刻古石',
        border: '#2dd4bf',
      },
    ];
    rCards.forEach((rc, idx) => {
      const rx = stageX + 12 + idx * (rCardW + rGap);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 248, 234, 0.88)';
      ctx.strokeStyle = rc.border;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(rx, rCardY, rCardW, rCardH, 9);
      ctx.fill();
      ctx.stroke();
      drawAltarIcon(ctx, rc.kind, rx + 20, rCardY + rCardH / 2, 28);
      drawOutlinedText(ctx, rc.label, rx + 39, rCardY + 16, {
        font: `900 11px ${FONT_NUM}`,
        fill: '#43240e',
        stroke: '#fffbeb',
        lineWidth: 2,
        align: 'left',
        maxWidth: rCardW - 43,
      });
      drawOutlinedText(ctx, rc.sub, rx + 39, rCardY + 31, {
        font: `800 8.5px ${FONT_STACK}`,
        fill: '#785028',
        stroke: '#fffbeb',
        lineWidth: 1.6,
        align: 'left',
        maxWidth: rCardW - 43,
      });
      ctx.restore();
    });

    const btnH = 44;
    const btnY = Math.max(rCardY + rCardH + 8, Math.min(deckY + deckH - btnH - 8, deckY + deckH - 52));
    const sumOk = isUnlocked && dailyLeft > 0;
    if (isCleared) {
      const gap = 10;
      const bw = (innerW - 24 - gap) / 2;
      const bx1 = stageX + 12;
      const bx2 = bx1 + bw + gap;
      drawImagePlankButton(ctx, plankImg, bx1, btnY, bw, btnH, {
        radius: 10,
        tintColor: sumOk ? '#16a34a' : '#475569',
        tintAlpha: sumOk ? 0.34 : 0.12,
        disabled: !sumOk,
      });
      drawOutlinedText(
        ctx,
        !dailyLeft
          ? '今日已满(0/4)'
          : costGems > 0
            ? `召唤(${costGems}钻)`
            : `召唤(${costStamina}体)`,
        bx1 + bw / 2,
        btnY + btnH / 2,
        { font: `900 12px ${FONT_STACK}`, fill: '#fffbeb', stroke: '#291708', lineWidth: 2.5 }
      );
      hits.add(bx1, btnY, bw, btnH + 2, () => {
        if (!sumOk) {
          this.showToast('今日试炼次数已用完，明日刷新！');
          return;
        }
        if (costStamina > 0 && (this.save.stamina || 0) < costStamina) {
          this.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costStamina} 点体力！`);
          return;
        }
        if (costGems > 0 && (this.save.gems || 0) < costGems) {
          this.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costGems} 钻石！`);
          return;
        }
        soundFX.playClick();
        this._summonTrialBoss(floorCfg);
      });

      drawImagePlankButton(ctx, plankImg, bx2, btnY, bw, btnH, {
        radius: 10,
        tintColor: dailyLeft > 0 ? '#0284c7' : '#475569',
        tintAlpha: dailyLeft > 0 ? 0.32 : 0.12,
        disabled: dailyLeft <= 0,
      });
      drawOutlinedText(
        ctx,
        !dailyLeft
          ? '今日已满'
          : costGems > 0
            ? `圣门扫荡(${costGems}钻)`
            : `圣门扫荡(${costStamina}体)`,
        bx2 + bw / 2,
        btnY + btnH / 2,
        { font: `900 12px ${FONT_STACK}`, fill: '#fffbeb', stroke: '#291708', lineWidth: 2.5 }
      );
      hits.add(bx2, btnY, bw, btnH + 2, () => {
        if (dailyLeft <= 0) {
          this.showToast('今日试炼次数已用完');
          return;
        }
        if (costStamina > 0 && (this.save.stamina || 0) < costStamina) {
          this.showToast(`第 ${dailyUsed + 1} 次扫荡需要 ${costStamina} 点体力！`);
          return;
        }
        if (costGems > 0 && (this.save.gems || 0) < costGems) {
          this.showToast(`第 ${dailyUsed + 1} 次扫荡需要 ${costGems} 钻石！`);
          return;
        }
        soundFX.playChestUnlock?.() || soundFX.playClick();
        const rw = this._grantTrialRewards(floorCfg, false, true, costStamina, costGems);
        this._emitSparks(75, 27, '#38bdf8', 12);
        this.showToast(
          `扫荡第${floorCfg.floor}层：碎+${rw.mainShards + rw.sideShards} · 尘+${rw.dustGain}${rw.coreGain ? ` · 古石+${rw.coreGain}` : ''}`
        );
      });
    } else {
      const bw = Math.min(220, innerW - 24);
      const bx1 = stageX + Math.round((innerW - bw) / 2);
      drawImagePlankButton(ctx, plankImg, bx1, btnY, bw, btnH, {
        radius: 10,
        tintColor: sumOk ? '#16a34a' : '#475569',
        tintAlpha: sumOk ? 0.34 : 0.12,
        disabled: !sumOk,
      });
      drawOutlinedText(
        ctx,
        !dailyLeft
          ? '今日已满(0/4)'
          : costGems > 0
            ? `召唤守卫(${costGems}钻)`
            : `召唤守卫(${costStamina}体)`,
        bx1 + bw / 2,
        btnY + btnH / 2,
        { font: `900 12.5px ${FONT_STACK}`, fill: '#fffbeb', stroke: '#291708', lineWidth: 2.6 }
      );
      hits.add(bx1, btnY, bw, btnH + 2, () => {
        if (!sumOk) {
          this.showToast('今日试炼次数已用完，明日刷新！');
          return;
        }
        if (costStamina > 0 && (this.save.stamina || 0) < costStamina) {
          this.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costStamina} 点体力！`);
          return;
        }
        if (costGems > 0 && (this.save.gems || 0) < costGems) {
          this.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costGems} 钻石！`);
          return;
        }
        soundFX.playClick();
        this._summonTrialBoss(floorCfg);
      });
    }
  }

  _renderWellWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits) {
    const shards = this.save.altarShards || { red: 0, blue: 0, gold: 0 };
    const blessedToday = this.save.altarWellBlessedDate === this.todayKey;
    const wellBg = getArt(GAME_IMAGES.ruinsWellSpring);
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);

    const padX = 12;
    const innerW = cardW - padX * 2;
    const stageX = cardX + padX;
    const stageY = cardY + 34;
    const stageH = Math.min(182, Math.round(cardH * 0.45));

    // Scenic Wishing Fountain Artwork Backdrop
    this._renderWorkbenchScenicBackdrop(ctx, wellBg, stageX, stageY, innerW, stageH, '#2dd4bf');

    if (this.wellRipple > 0) {
      const p = 1 - this.wellRipple / 0.9;
      ctx.save();
      ctx.strokeStyle = `rgba(45, 212, 191, ${1 - p})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(stageX + innerW / 2, stageY + stageH * 0.54, 18 + p * 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Daily Blessing Button integrated cleanly at bottom of Wishing Fountain stage
    const blessW = Math.min(230, innerW - 28);
    const blessX = Math.round(stageX + (innerW - blessW) / 2);
    const blessY = stageY + stageH - 46;
    drawImagePlankButton(ctx, plankImg, blessX, blessY, blessW, 36, {
      radius: 9,
      tintColor: blessedToday ? '#475569' : '#0d9488',
      tintAlpha: blessedToday ? 0.14 : 0.36,
      disabled: blessedToday,
      active: !blessedToday,
    });
    if (blessedToday) {
      drawOutlinedText(ctx, '今日已祈福 · 明日重置', stageX + innerW / 2, blessY + 18, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.5,
        maxWidth: blessW - 14,
      });
    } else {
      drawIconValueRow(
        ctx,
        [
          { prefix: '投泉祈福', kind: 'dust', text: '+18', color: '#fef08a' },
          { kind: 'gold', text: '+3随机', color: '#fffbeb' },
        ],
        stageX + innerW / 2,
        blessY + 18,
        { iconSz: 16, gap: 6, fontSize: 10.5 }
      );
    }
    hits.add(blessX, blessY, blessW, 38, () => {
      if (blessedToday) {
        this.showToast('今日已祈福，明日再来！');
        return;
      }
      const colors = ['red', 'blue', 'gold'];
      const pick = colors[Math.floor(Math.random() * 3)];
      this.wellRipple = 0.9;
      this._emitSparks(81, 73, '#2dd4bf', 12);
      soundFX.playChestUnlock?.() || soundFX.playClick();
      this.onUpdateSave((prev) => {
        const ps = prev.altarShards || { red: 0, blue: 0, gold: 0 };
        return {
          ...prev,
          altarWellBlessedDate: this.todayKey,
          altarDust: (prev.altarDust || 0) + 18,
          altarShards: { ...ps, [pick]: (ps[pick] || 0) + 3 },
        };
      });
      this.showToast(`圣泉祈福：粉尘+18 · ${ALTAR_COLOR_META[pick].name.slice(0, 2)}碎+3`);
    });

    // Bottom Transmutation Deck: Target Element Selector + 2 Conversion Cards
    const deckY = stageY + stageH + 10;
    const deckH = cardY + cardH - deckY - 12;
    drawImagePanel(ctx, trayImg, stageX, deckY, innerW, deckH, {
      radius: 12,
      tintColor: '#291708',
      tintAlpha: 0.12,
      shadow: false,
    });

    drawOutlinedText(ctx, '碎片等价炼化 · 选择目标属性', stageX + innerW / 2, deckY + 17, {
      font: `900 11px ${FONT_STACK}`,
      fill: '#43240e',
      stroke: '#fffbeb',
      lineWidth: 2.1,
    });

    const tgtW = 94;
    const tgtGap = 8;
    const tgtStartX = stageX + Math.round((innerW - (tgtW * 3 + tgtGap * 2)) / 2);
    ['red', 'blue', 'gold'].forEach((cid, i) => {
      const px = tgtStartX + i * (tgtW + tgtGap);
      const py = deckY + 30;
      const act = this.wellConvertTarget === cid;
      const meta = ALTAR_COLOR_META[cid];
      drawImagePlankButton(ctx, plankImg, px, py, tgtW, 30, {
        radius: 8,
        tintColor: meta.color,
        tintAlpha: act ? 0.42 : 0.14,
        active: act,
      });
      drawAltarIcon(ctx, cid, px + 16, py + 15, 20);
      drawOutlinedText(ctx, `${shards[cid] || 0}`, px + 31, py + 15.5, {
        font: `900 11.5px ${FONT_NUM}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.3,
        align: 'left',
      });
      drawOutlinedText(ctx, meta.name.slice(0, 2), px + tgtW - 8, py + 15.5, {
        font: `800 9.5px ${FONT_STACK}`,
        fill: act ? '#fef08a' : '#e2e8f0',
        stroke: '#291708',
        lineWidth: 2,
        align: 'right',
      });
      hits.add(px, py, tgtW, 32, () => {
        soundFX.playClick();
        this.wellConvertTarget = cid;
      });
    });

    const others = ['red', 'blue', 'gold'].filter((c) => c !== this.wellConvertTarget);
    const cvGap = 10;
    const cvW = (innerW - 24 - cvGap) / 2;
    const cvY = deckY + 68;
    const cvH = Math.max(54, deckH - 76);

    others.forEach((src, i) => {
      const cx = stageX + 12 + i * (cvW + cvGap);
      const ok = (shards[src] || 0) >= 6;
      const srcMeta = ALTAR_COLOR_META[src];
      const tgtMeta = ALTAR_COLOR_META[this.wellConvertTarget];

      drawImagePanel(ctx, trayImg, cx, cvY, cvW, cvH, {
        radius: 10,
        tintColor: ok ? '#f59e0b' : '#475569',
        tintAlpha: ok ? 0.14 : 0.1,
        borderColor: ok ? '#d97706' : '#785028',
        borderWidth: 1.5,
        shadow: false,
      });

      const midY = cvY + Math.round(cvH * 0.36);
      drawAltarIcon(ctx, src, cx + cvW / 2 - 34, midY, 24);
      drawOutlinedText(ctx, '6', cx + cvW / 2 - 17, midY + 0.5, {
        font: `900 11px ${FONT_NUM}`,
        fill: ok ? '#43240e' : '#b91c1c',
        stroke: '#fffbeb',
        lineWidth: 2,
      });
      drawOutlinedText(ctx, '→', cx + cvW / 2, midY + 0.5, {
        font: `900 12px ${FONT_STACK}`,
        fill: ok ? '#92400e' : '#b91c1c',
        stroke: '#fffbeb',
        lineWidth: 2,
      });
      drawAltarIcon(ctx, this.wellConvertTarget, cx + cvW / 2 + 19, midY, 24);
      drawOutlinedText(ctx, '4', cx + cvW / 2 + 36, midY + 0.5, {
        font: `900 11px ${FONT_NUM}`,
        fill: '#15803d',
        stroke: '#fffbeb',
        lineWidth: 2,
      });

      const btnH = 26;
      const btnY = cvY + cvH - btnH - 6;
      drawImagePlankButton(ctx, plankImg, cx + 10, btnY, cvW - 20, btnH, {
        radius: 7,
        tintColor: ok ? '#f59e0b' : '#475569',
        tintAlpha: ok ? 0.34 : 0.12,
        disabled: !ok,
      });
      drawOutlinedText(ctx, `${srcMeta.name.slice(0, 1)}炼${tgtMeta.name.slice(0, 1)}`, cx + cvW / 2, btnY + btnH / 2, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: ok ? '#fffbeb' : '#cbd5e1',
        stroke: '#291708',
        lineWidth: 2.3,
      });

      hits.add(cx, cvY, cvW, cvH, () => {
        if (!ok) {
          this.showToast(`${srcMeta.name.slice(0, 2)}碎片不足（需 6 枚）`);
          return;
        }
        this.wellRipple = 0.9;
        soundFX.playUpgrade?.() || soundFX.playClick();
        this.onUpdateSave((prev) => {
          const ps = prev.altarShards || { red: 0, blue: 0, gold: 0 };
          return {
            ...prev,
            altarShards: {
              ...ps,
              [src]: Math.max(0, (ps[src] || 0) - 6),
              [this.wellConvertTarget]: (ps[this.wellConvertTarget] || 0) + 4,
            },
          };
        });
        this.showToast(`炼化成功：+4 枚${tgtMeta.name.slice(0, 2)}碎片`);
      });
    });
  }

  _renderTrialBossOnMap(ctx, ox, oy, mapW, mapH, zoom) {
    const boss = this.trialBoss;
    const golemImg = getArt(GAME_IMAGES.ruinsGuardianEmblem);
    const bx = ox + (boss.xPct / 100) * mapW;
    const by = oy + (boss.yPct / 100) * mapH + (boss.stunTimer > 0 ? Math.sin(this.animTime * 34) * 3 : 0);
    const r = 32 * zoom;
    const meta = ALTAR_COLOR_META[boss.floorCfg.guardianColor];

    ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
    ctx.beginPath();
    ctx.ellipse(bx, by + r * 0.95, r * 0.95, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    if (golemImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.clip();
      drawCoverImage(ctx, golemImg, bx - r, by - r, r * 2, r * 2, 1.15);
      if (boss.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(bx - r, by - r, r * 2, r * 2);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = boss.shield > 0 ? '#38bdf8' : meta.color;
    ctx.lineWidth = boss.shield > 0 ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.stroke();

    // HP & Shield bars directly above Boss head on map
    const barW = 94;
    const barY = by - r - 20;
    ctx.fillStyle = 'rgba(20, 10, 4, 0.88)';
    ctx.beginPath();
    ctx.roundRect(bx - barW / 2, barY, barW, 11, 5);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(bx - barW / 2 + 1.5, barY + 1.5, (barW - 3) * (boss.hp / Math.max(1, boss.maxHp)), 8, 4);
    ctx.fill();
    if (boss.shield > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(
        bx - barW / 2 + 1.5,
        barY + 1.5,
        (barW - 3) * Math.min(1, boss.shield / Math.max(1, boss.maxShield)),
        3.5,
        2
      );
      ctx.fill();
    }

    drawOutlinedText(ctx, `${boss.floorCfg.guardianTitle} · ${boss.timeLeft.toFixed(1)}s`, bx, barY - 7, {
      font: `900 10.5px ${FONT_STACK}`,
      fill: boss.timeLeft <= 6 ? '#fda4af' : '#fde047',
      stroke: '#291708',
      lineWidth: 2.6,
    });
  }

  _renderVisitors(ctx, ox, oy, mapW, mapH, zoom) {
    const isEditing = this.activeStation === 'matrix';
    this.visitors.forEach((v, idx) => {
      if (isEditing && Math.hypot(v.xPct - 49.5, v.yPct - 51.8) < 26) return;
      const vx = ox + (v.xPct / 100) * mapW;
      const footY = oy + (v.yPct / 100) * mapH + 14 * zoom;
      const bodySz = 54 * zoom;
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
        ctx.arc(vx, vy, 14 * zoom, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(ctx, head, vx - 14 * zoom, vy - 14 * zoom, 28 * zoom, 28 * zoom, 1.05);
        ctx.restore();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(vx, vy, 14 * zoom, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (v.chatter && v.chatterTimer > 1.8) {
        const viewW = this.pan.viewW || this.viewportW || mapW;
        drawClampedChatterBubble(
          ctx,
          v.chatter,
          vx,
          footY - bodySz - 22,
          Math.max(ox, 0),
          Math.min(ox + mapW, viewW),
          {
            font: `700 9.5px ${FONT_STACK}`,
            fill: 'rgba(255, 248, 234, 0.95)',
            stroke: '#8b5a2b',
            textColor: '#43240e',
            maxWidth: 168,
            height: 20,
            lineWidth: 1.3,
          }
        );
      }
    });
  }

  _renderHeroOnMap(ctx, ox, oy, mapW, mapH, zoom) {
    const hx = ox + (this.heroPos.xPct / 100) * mapW;
    const footY = oy + (this.heroPos.yPct / 100) * mapH + 17 * zoom;
    const walking = this.heroPos.walking;
    const bob = walking
      ? Math.abs(Math.sin(this.animTime * 14)) * 5 * zoom
      : Math.sin(this.animTime * 3.2) * 1.8 * zoom;
    const tilt = walking ? Math.sin(this.animTime * 14) * 0.08 : 0;
    const classId = this.save.activeHeroClass || 'gun';
    const chibi = getHeroClassChibiImage(classId);
    const bodySz = 54 * zoom;
    const faceDir = this.heroPos.facing < 0 ? -1 : 1;

    // Ground highlight ring + soft shadow (homeland style)
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
    ctx.beginPath();
    ctx.ellipse(hx, footY, 20 * zoom, 6.4 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(20, 11, 5, 0.44)';
    ctx.beginPath();
    ctx.ellipse(hx, footY, 15.5 * zoom * (walking ? 0.88 : 1), 4.6 * zoom, 0, 0, Math.PI * 2);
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
      const r = 19 * zoom;
      const hy = footY - r - bob;
      if (avatar) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(ctx, avatar, hx - r, hy - r, r * 2, r * 2, 1.06);
        ctx.restore();
      } else {
        ctx.fillStyle = '#f59e0b';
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
      font: `900 11px ${FONT_STACK}`,
      fill: '#fde047',
      stroke: '#291708',
      lineWidth: 2.5,
    });
  }

  _renderMapNodes(ctx, ox, oy, mapW, mapH, zoom, hits, viewW, viewH, safeTop = 0) {
    const golemImg = getArt(GAME_IMAGES.ruinsGuardianEmblem);
    const crystalSprite = getSprite('ruins_crystal_node');
    const cofferSprite = getSprite('ruins_coffer_node');
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    const enc = this.activeEncounter;
    const isEditing = this.activeStation === 'matrix';

    this.mapNodes.forEach((node) => {
      if (node.cleared) return;
      // Keep courtyard clear when editing 4×4 slab so patrolling golems never overlap plaques/tiles
      if (isEditing && Math.hypot(node.xPct - 49.5, node.yPct - 51.8) < 26) return;

      const nx = ox + (node.xPct / 100) * mapW;
      const ny = oy + (node.yPct / 100) * mapH;
      const meta = ALTAR_COLOR_META[node.color || 'gold'];
      const isEngaged = enc && enc.nodeId === node.id;
      const bob = Math.sin(this.animTime * 4 + node.xPct) * 3;

      ctx.fillStyle = 'rgba(20, 11, 5, 0.36)';
      ctx.beginPath();
      ctx.ellipse(nx, ny + 20 * zoom, 18 * zoom, 6 * zoom, 0, 0, Math.PI * 2);
      ctx.fill();

      if (node.kind === 'golem') {
        const golemSpriteKey =
          node.color === 'red'
            ? 'ruins_golem_red'
            : node.color === 'blue'
              ? 'ruins_golem_blue'
              : 'ruins_golem_gold';
        const golemSprite = getSprite(golemSpriteKey);
        const bodySz = 56 * zoom;
        const footY = ny + 21 * zoom;
        const walkBob = isEngaged
          ? Math.sin(this.animTime * 10 + node.xPct) * 2.2 * zoom
          : Math.abs(Math.sin(this.animTime * 4.5 + node.xPct)) * 3.2 * zoom;
        const tilt = isEngaged
          ? Math.sin(this.animTime * 12) * 0.04
          : Math.sin(this.animTime * 4.5 + node.xPct) * 0.05;
        const facing = node.facing || 1;
        const sz = bodySz * 0.56;

        if (isEngaged) {
          ctx.save();
          ctx.strokeStyle = meta.color;
          ctx.lineWidth = 2.4;
          ctx.globalAlpha = 0.72 + Math.sin(this.animTime * 8) * 0.2;
          ctx.beginPath();
          ctx.ellipse(nx, footY - 1 * zoom, 22 * zoom, 7.5 * zoom, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (golemSprite) {
          ctx.save();
          ctx.translate(nx, footY - walkBob);
          ctx.rotate(tilt);
          ctx.scale(facing, 1);
          ctx.drawImage(golemSprite, -bodySz / 2, -bodySz, bodySz, bodySz);
          ctx.restore();
        } else if (golemImg) {
          const fallbackR = 23 * zoom;
          ctx.save();
          ctx.beginPath();
          ctx.arc(nx, ny - bob, fallbackR, 0, Math.PI * 2);
          ctx.clip();
          drawCoverImage(ctx, golemImg, nx - fallbackR, ny - bob - fallbackR, fallbackR * 2, fallbackR * 2, 1.15);
          ctx.restore();
          ctx.strokeStyle = meta.color;
          ctx.lineWidth = isEngaged ? 3 : 2.2;
          ctx.beginPath();
          ctx.arc(nx, ny - bob, fallbackR, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#78716c';
          ctx.beginPath();
          ctx.arc(nx, ny - bob, 22 * zoom, 0, Math.PI * 2);
          ctx.fill();
        }

        const headTopY = footY - bodySz;
        if (isEngaged) {
          const bw = 64;
          ctx.fillStyle = 'rgba(20,10,4,0.85)';
          ctx.beginPath();
          ctx.roundRect(nx - bw / 2, headTopY - 14, bw, 9, 4);
          ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.roundRect(nx - bw / 2 + 1, headTopY - 13, (bw - 2) * (enc.hp / enc.maxHp), 7, 3);
          ctx.fill();

          drawOutlinedText(ctx, '快点亮破绽符印!', nx, headTopY - 22, {
            font: `900 11px ${FONT_STACK}`,
            fill: '#fde047',
            stroke: '#291708',
            lineWidth: 2.6,
          });

          enc.weakSpots.forEach((ws) => {
            const wx = nx + Math.cos(ws.angle) * ws.dist;
            const wy = ny + Math.sin(ws.angle) * ws.dist;
            const ratio = Math.max(0, ws.life / ws.maxLife);
            ctx.fillStyle = ws.color;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(wx, wy, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(wx, wy, 18 + ratio * 7, 0, Math.PI * 2 * ratio);
            ctx.stroke();
            drawVectorIcon(ctx, 'zap', wx, wy, 14, '#ffffff', 2.2);

            hits.add(wx - 24, wy - 24, 48, 48, () => {
              soundFX.playUpgrade?.() || soundFX.playClick();
              const burst = Math.round(enc.dps * 2.8);
              enc.hp = Math.max(0, enc.hp - burst);
              enc.bonusShards = Math.min(4, enc.bonusShards + 1);
              enc.weakSpots = enc.weakSpots.filter((item) => item.id !== ws.id);
              this.floaters.push({
                text: `破绽碎击 -${burst}!`,
                color: '#fde047',
                xPct: node.xPct,
                yPct: node.yPct - 5,
                life: 0.9,
              });
            });
          });
        } else {
          drawOutlinedText(ctx, node.title, nx, ny - sz - 8, {
            font: `900 10.5px ${FONT_STACK}`,
            fill: '#fef3c7',
            stroke: '#291708',
            lineWidth: 2.5,
          });
        }
      } else if (node.kind === 'crystal') {
        const cSz = 44 * zoom;
        ctx.save();
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.ellipse(nx, ny + 14 * zoom, 18 * zoom, 7 * zoom, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (crystalSprite) {
          ctx.drawImage(crystalSprite, nx - cSz / 2, ny - cSz / 2 - bob, cSz, cSz);
        } else {
          const cr = 18 * zoom;
          ctx.fillStyle = meta.color;
          ctx.strokeStyle = '#291708';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(nx, ny - cr * 1.4 - bob);
          ctx.lineTo(nx + cr * 0.85, ny - bob);
          ctx.lineTo(nx + cr * 0.45, ny + cr * 0.85 - bob);
          ctx.lineTo(nx - cr * 0.45, ny + cr * 0.85 - bob);
          ctx.lineTo(nx - cr * 0.85, ny - bob);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        if (isEngaged) {
          const targetR = 26;
          const shrinkR = Math.max(8, 66 - enc.ringProgress * 54);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(nx, ny, targetR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = Math.abs(shrinkR - targetR) <= 10 ? '#4ade80' : '#ffffff';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(nx, ny, shrinkR, 0, Math.PI * 2);
          ctx.stroke();

          drawOutlinedText(ctx, `共鸣(${enc.beat + 1}/3) · 点晶柱!`, nx, ny - 40, {
            font: `900 11px ${FONT_STACK}`,
            fill: '#fef08a',
            stroke: '#291708',
            lineWidth: 2.6,
          });

          hits.add(nx - 58, ny - 58, 116, 116, () => {
            const diff = Math.abs(shrinkR - targetR);
            if (diff <= 10) {
              enc.perfectCount += 1;
              soundFX.playChestUnlock?.() || soundFX.playClick();
              this.floaters.push({ text: '完美共鸣！', color: '#4ade80', xPct: node.xPct, yPct: node.yPct - 4, life: 0.8 });
            } else {
              soundFX.playClick();
              this.floaters.push({ text: '共鸣成功', color: '#fde047', xPct: node.xPct, yPct: node.yPct - 4, life: 0.7 });
            }
            enc.beat += 1;
            enc.ringProgress = 0;
            if (enc.beat >= enc.totalBeats) {
              const sh = 3 + enc.perfectCount * 2;
              const du = 10 + enc.perfectCount * 6;
              this._completeEncounter(node, {
                shardColor: enc.color,
                shardAmt: sh,
                dustAmt: du,
                coreAmt: enc.perfectCount >= 3 ? 1 : 0,
                label: `采掘${node.title}！碎+${sh} · 尘+${du}${enc.perfectCount >= 3 ? ' · 完美送古石!' : ''}`,
              });
            }
          });
        } else {
          drawOutlinedText(ctx, node.title, nx, ny - 26 * zoom, {
            font: `900 10.5px ${FONT_STACK}`,
            fill: '#fef3c7',
            stroke: '#291708',
            lineWidth: 2.5,
          });
        }
      } else if (node.kind === 'coffer') {
        const bSz = 42 * zoom;
        if (cofferSprite) {
          ctx.drawImage(cofferSprite, nx - bSz / 2, ny - bSz / 2 - bob, bSz, bSz);
        } else {
          const bw = 30 * zoom;
          const bh = 24 * zoom;
          ctx.fillStyle = '#92400e';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(nx - bw / 2, ny - bh / 2 - bob, bw, bh, 5);
          ctx.fill();
          ctx.stroke();
          drawVectorIcon(ctx, 'lock', nx, ny - bob, 14 * zoom, '#fef08a', 2);
        }

        if (isEngaged) {
          const btns = ['red', 'blue', 'gold'];
          const revealing = enc.revealTimer > 0;
          const activeStepIdx = revealing
            ? Math.min(2, Math.floor(((2.1 - enc.revealTimer) / 2.1) * 3))
            : -1;
          const activeLitColor = revealing ? enc.pattern[activeStepIdx] : null;
          const wrongShake = enc.wrongTimer > 0 ? Math.sin(this.animTime * 55) * 4.5 : 0;

          const trayW = 218;
          const trayH = 128;
          const screenW = viewW || 390;
          const screenH = viewH || 780;
          let trayX = Math.round(nx - trayW / 2);
          let trayY = Math.round(ny - trayH - 26 * zoom);
          trayX = Math.max(8, Math.min(screenW - trayW - 8, trayX));
          trayY = Math.max(safeTop + 62, Math.min(screenH - trayH - 18, trayY));
          trayX += wrongShake;

          // Subtle drop shadow + carved timber/bronze AI panel backdrop
          ctx.save();
          ctx.fillStyle = 'rgba(22, 11, 4, 0.42)';
          ctx.beginPath();
          ctx.roundRect(trayX + 2, trayY + 5, trayW, trayH, 14);
          ctx.fill();
          drawImagePanel(ctx, trayImg, trayX, trayY, trayW, trayH, {
            radius: 14,
            borderColor: enc.wrongTimer > 0 ? '#f87171' : '#f59e0b',
            borderWidth: enc.wrongTimer > 0 ? 2.4 : 1.8,
            tintColor: enc.wrongTimer > 0 ? '#991b1b' : '#451a03',
            tintAlpha: enc.wrongTimer > 0 ? 0.24 : 0.08,
          });

          // Carved wood ribbon header plaque
          const headW = trayW - 30;
          const headH = 26;
          const headX = trayX + (trayW - headW) / 2;
          const headY = trayY - 12;
          drawImagePlankButton(ctx, plankImg, headX, headY, headW, headH, {
            radius: 8,
            tintColor: revealing ? '#0369a1' : '#92400e',
            tintAlpha: revealing ? 0.26 : 0.2,
            active: revealing,
          });
          drawOutlinedText(
            ctx,
            revealing ? `记住符印顺序 · ${activeStepIdx + 1}/3` : `按记忆点亮符印 (${enc.inputIdx}/3)`,
            trayX + trayW / 2,
            headY + headH / 2 + 0.5,
            {
              font: `900 11px ${FONT_STACK}`,
              fill: '#fffbeb',
              stroke: '#291708',
              lineWidth: 2.6,
            }
          );

          // 3 recessed sequence progress sockets showing unlocked order
          const sockSz = 16;
          const sockGap = 10;
          const sockTotalW = sockSz * 3 + sockGap * 2;
          const sockStartX = trayX + (trayW - sockTotalW) / 2;
          const sockY = trayY + 21;
          for (let si = 0; si < 3; si++) {
            const sx = sockStartX + si * (sockSz + sockGap);
            const unlocked = si < enc.inputIdx;
            const revealNow = revealing && si === activeStepIdx;
            ctx.fillStyle = 'rgba(41, 23, 8, 0.72)';
            ctx.strokeStyle = revealNow ? '#fde047' : unlocked ? '#4ade80' : 'rgba(180, 130, 74, 0.65)';
            ctx.lineWidth = revealNow || unlocked ? 1.8 : 1.1;
            ctx.beginPath();
            ctx.roundRect(sx, sockY, sockSz, sockSz, 4);
            ctx.fill();
            ctx.stroke();
            if (unlocked || revealNow) {
              drawRuneTileSquare(ctx, enc.pattern[si], sx + 1.5, sockY + 1.5, sockSz - 3, 3, 1);
            } else {
              drawOutlinedText(ctx, `${si + 1}`, sx + sockSz / 2, sockY + sockSz / 2 + 0.5, {
                font: `800 8.5px ${FONT_NUM}`,
                fill: 'rgba(254, 243, 199, 0.55)',
                stroke: 'rgba(41, 23, 8, 0.9)',
                lineWidth: 1.4,
              });
            }
          }

          // 3 hand-painted carved stone rune tablet buttons (炎 / 霜 / 雷)
          const tileSz = 52;
          const tileGap = 14;
          const rowTotalW = tileSz * 3 + tileGap * 2;
          const rowStartX = trayX + (trayW - rowTotalW) / 2;
          const rowY = trayY + 46;

          btns.forEach((cid, bi) => {
            const bx = rowStartX + bi * (tileSz + tileGap);
            const cxTile = bx + tileSz / 2;
            const cyTile = rowY + tileSz / 2;
            const isLit = revealing && activeLitColor === cid;
            const isTapped = !revealing && enc.lastTapTimer > 0 && enc.lastTapColor === cid;
            const tileAlpha = revealing ? (isLit ? 1 : 0.48) : 1;
            const scale = isLit ? 1.12 : isTapped ? 1.1 : 1;
            const liftY = isLit ? -5 : isTapped ? -3 : 0;
            const cMeta = ALTAR_COLOR_META[cid];

            ctx.save();
            ctx.translate(cxTile, cyTile + liftY);
            ctx.scale(scale, scale);

            // Elemental aura glow behind active stone tablet
            if (isLit || isTapped) {
              const gRad = ctx.createRadialGradient(0, 0, 10, 0, 0, tileSz * 0.85);
              gRad.addColorStop(0, cMeta.color);
              gRad.addColorStop(1, 'rgba(255, 255, 255, 0)');
              ctx.fillStyle = gRad;
              ctx.beginPath();
              ctx.arc(0, 0, tileSz * 0.85, 0, Math.PI * 2);
              ctx.fill();
            }

            // Recessed shadow seat
            ctx.fillStyle = 'rgba(28, 15, 6, 0.52)';
            ctx.beginPath();
            ctx.roundRect(-tileSz / 2 - 1, -tileSz / 2 + 2, tileSz + 2, tileSz + 2, 10);
            ctx.fill();

            // Hand-painted AI stone rune tile artwork
            drawRuneTileSquare(ctx, cid, -tileSz / 2, -tileSz / 2, tileSz, 9, tileAlpha);

            // Crisp bevel border highlight
            ctx.strokeStyle = isLit || isTapped ? '#fef08a' : cMeta.color;
            ctx.lineWidth = isLit || isTapped ? 3 : 1.9;
            ctx.beginPath();
            ctx.roundRect(-tileSz / 2, -tileSz / 2, tileSz, tileSz, 9);
            ctx.stroke();

            if (isLit) {
              ctx.fillStyle = '#78350f';
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(tileSz / 2 - 4, -tileSz / 2 + 4, 9, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              drawOutlinedText(ctx, `${activeStepIdx + 1}`, tileSz / 2 - 4, -tileSz / 2 + 4.5, {
                font: `900 10px ${FONT_NUM}`,
                fill: '#fef08a',
                stroke: '#291708',
                lineWidth: 2,
              });
            }
            ctx.restore();

            // Crisp stone rune label beneath each tablet
            drawOutlinedText(ctx, cid === 'red' ? '炎符' : cid === 'blue' ? '霜符' : '雷符', cxTile, rowY + tileSz + 15, {
              font: `900 10.5px ${FONT_STACK}`,
              fill: isLit ? '#fef08a' : '#fffbeb',
              stroke: '#291708',
              lineWidth: 2.5,
            });

            if (!revealing) {
              hits.add(bx - 6, rowY - 6, tileSz + 12, tileSz + 26, () => {
                if (cid === enc.pattern[enc.inputIdx]) {
                  soundFX.playClick();
                  enc.lastTapColor = cid;
                  enc.lastTapTimer = 0.28;
                  enc.inputIdx += 1;
                  if (enc.inputIdx >= 3) {
                    const dropColor = enc.pattern[2];
                    this._completeEncounter(node, {
                      shardColor: dropColor,
                      shardAmt: 5,
                      dustAmt: 18,
                      coreAmt: 1,
                      label: `解封${node.title}！碎+5 · 尘+18 · 星刻古石+1!`,
                    });
                  }
                } else {
                  soundFX.playDamage?.() || soundFX.playClick();
                  enc.wrongTimer = 0.45;
                  enc.inputIdx = 0;
                  enc.revealTimer = 2.1;
                  this.showToast('符印顺序不对，再记一遍！');
                }
              });
            }
          });
          ctx.restore();
        } else {
          drawOutlinedText(ctx, node.title, nx, ny - 24 * zoom, {
            font: `900 10.5px ${FONT_STACK}`,
            fill: '#fde047',
            stroke: '#291708',
            lineWidth: 2.5,
          });
        }
      }

      if (!isEngaged && !this.trialBoss) {
        hits.add(nx - 28, ny - 30, 56, 58, () => {
          soundFX.playClick();
          this.activeStation = null;
          this.forgeHammering = null;
          this._walkHeroTo(node.xPct, node.yPct + 4, () => {
            this._beginNodeEncounter(node);
          });
        });
      }
    });
  }

  _renderMapHud(ctx, W, H, safeTop, safeBottom, hits, mapW, mapH, matrix) {
    const shards = this.save.altarShards || { red: 0, blue: 0, gold: 0 };
    const dust = this.save.altarDust || 0;
    const cores = this.save.altarCores || 0;
    const expLeft = Math.max(0, ALTAR_DAILY_EXPLORE_LIMIT - (this.save.altarExploreUsedToday || 0));
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);

    // Top AI Carved Stone HUD Bar
    const barY = safeTop + 8;
    const barW = W - 20;
    const barH = 56;
    drawImagePanel(ctx, trayImg, 10, barY, barW, barH, {
      radius: 13,
      tintColor: '#43240e',
      tintAlpha: 0.14,
    });

    drawImagePlankButton(ctx, plankImg, 18, barY + 9, 76, 36, {
      radius: 9,
      tintColor: '#ea580c',
      tintAlpha: 0.28,
    });
    drawVectorIcon(ctx, 'arrowLeft', 33, barY + 27, 13.5, '#fffbeb', 2.4);
    drawOutlinedText(ctx, '回村', 44, barY + 27, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#291708',
      lineWidth: 2.5,
      align: 'left',
    });
    hits.add(18, barY + 9, 76, 38, () => {
      soundFX.playClick();
      if (this.onExitToHomeland) this.onExitToHomeland();
    });

    // Top HUD: Title + Live Combat Power Pill + Explore Counter
    const curPow = Math.round(
      this._displayPower !== null ? this._displayPower : getTeamCombatFromSave(this.save).combatPower
    );
    const powTxt = `${curPow.toLocaleString()}`;
    const powGlow = this._powerPulse > 0;
    drawOutlinedText(ctx, '古老祭坛', 100, barY + 18, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fde68a',
      stroke: '#291708',
      lineWidth: 2.5,
      align: 'left',
    });

    const expW = 46;
    const expX = 10 + barW - 8 - expW;
    const powX = 152;
    const powW = Math.max(66, expX - powX - 6);
    ctx.save();
    ctx.fillStyle = powGlow ? 'rgba(20, 83, 45, 0.92)' : 'rgba(28, 16, 7, 0.72)';
    ctx.strokeStyle = powGlow ? '#4ade80' : 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = powGlow ? 2.0 : 1.2;
    ctx.beginPath();
    ctx.roundRect(powX, barY + 8, powW, 20, 10);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'swords', powX + 12, barY + 18, 11.5, powGlow ? '#86efac' : '#fde047', 2.1);
    drawOutlinedText(ctx, powGlow ? `${powTxt}▲` : powTxt, powX + 22, barY + 18.5, {
      font: `900 10px ${FONT_NUM}`,
      fill: powGlow ? '#86efac' : '#fef08a',
      stroke: '#1c1008',
      lineWidth: 2.1,
      align: 'left',
      maxWidth: Math.max(24, powW - 26),
    });
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(28, 16, 7, 0.65)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(expX, barY + 9, expW, 18, 9);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'compass', expX + 10, barY + 18, 11, '#7dd3fc', 2);
    drawOutlinedText(ctx, `${expLeft}/${ALTAR_DAILY_EXPLORE_LIMIT}`, expX + 20, barY + 18.5, {
      font: `900 9.5px ${FONT_NUM}`,
      fill: '#e0f2fe',
      stroke: '#1c1008',
      lineWidth: 2,
      align: 'left',
    });
    ctx.restore();

    // 5 crisp glossy item icons with numeric counts along bottom row of HUD bar
    const hudItems = [
      { kind: 'dust', val: dust },
      { kind: 'core', val: cores },
      { kind: 'red', val: shards.red || 0 },
      { kind: 'blue', val: shards.blue || 0 },
      { kind: 'gold', val: shards.gold || 0 },
    ];
    const availW = barW - 96;
    const hGap = 4;
    const hPillW = Math.floor((availW - hGap * 4) / 5);
    hudItems.forEach((hi, idx) => {
      drawAltarItemPill(
        ctx,
        hi.kind,
        `${hi.val}`,
        100 + idx * (hPillW + hGap),
        barY + 31,
        hPillW,
        19,
        {
          iconSz: 14,
          fontSize: 9.5,
          bg: 'rgba(28, 16, 7, 0.66)',
          borderWidth: 1.0,
        }
      );
    });

    const aliveCount = this.mapNodes.filter((n) => !n.cleared).length;
    if (aliveCount < 3 && expLeft > 0 && !this.activeEncounter && !this.trialBoss) {
      const rfX = W - 70;
      drawImagePlankButton(ctx, plankImg, rfX, barY + 8, 54, 28, {
        radius: 8,
        tintColor: '#16a34a',
        tintAlpha: 0.3,
      });
      drawOutlinedText(ctx, '搜寻', rfX + 27, barY + 22, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.3,
      });
      hits.add(rfX, barY + 8, 54, 30, () => {
        soundFX.playClick();
        this._spawnMapNodes();
        this.showToast('重新搜寻遗迹，发现新探索点！');
      });
    }

    // Mode 1: On-Map Boss Skill Seals along bottom when fighting Trial Boss!
    const botY = H - safeBottom - 62;
    if (this.trialBoss) {
      const boss = this.trialBoss;
      drawImagePanel(ctx, trayImg, 10, botY - 8, barW, 64, {
        radius: 13,
        tintColor: '#43240e',
        tintAlpha: 0.16,
      });

      ctx.fillStyle = '#3b1e0a';
      ctx.beginPath();
      ctx.roundRect(18, botY - 1, barW - 16, 8, 4);
      ctx.fill();
      ctx.fillStyle = boss.sealCharge >= 60 ? '#facc15' : '#84cc16';
      ctx.beginPath();
      ctx.roundRect(18, botY - 1, (barW - 16) * (boss.sealCharge / 100), 8, 4);
      ctx.fill();

      const skList = [
        { id: 'shatter', name: '震石破盾', cost: 55, tint: '#0284c7' },
        { id: 'overload', name: '元素过载', cost: 70, tint: '#ea580c' },
        { id: 'haste', name: '圣光延展', cost: 60, tint: '#d97706' },
      ];
      const skGap = 6;
      const retW = 60;
      const skW = (barW - 20 - retW - skGap * 3) / 3;
      skList.forEach((sk, si) => {
        const sx = 18 + si * (skW + skGap);
        const sy = botY + 12;
        const ready = boss.sealCharge >= sk.cost;
        drawImagePlankButton(ctx, plankImg, sx, sy, skW, 38, {
          radius: 9,
          tintColor: ready ? sk.tint : '#475569',
          tintAlpha: ready ? 0.3 : 0.12,
          disabled: !ready,
        });
        drawOutlinedText(ctx, `${sk.name}(${sk.cost}%)`, sx + skW / 2, sy + 19, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fffbeb',
          stroke: '#291708',
          lineWidth: 2.4,
          maxWidth: skW - 8,
        });
        hits.add(sx, sy, skW, 40, () => {
          if (!ready) {
            this.showToast(`圣印充能不足（需 ${sk.cost}%）`);
            return;
          }
          soundFX.playUpgrade?.() || soundFX.playClick();
          boss.sealCharge -= sk.cost;
          if (sk.id === 'shatter') {
            boss.shield = Math.max(0, boss.shield - Math.round(boss.maxShield * 1.4 + boss.baseDps * 1.8));
            boss.hp = Math.max(0, boss.hp - Math.round(boss.baseDps * 1.9));
            boss.stunTimer = 2.4;
            this.floaters.push({ text: '震石碎盾！眩晕！', color: '#38bdf8', xPct: boss.xPct, yPct: boss.yPct - 8, life: 1.2 });
          } else if (sk.id === 'overload') {
            const burst = Math.round(boss.baseDps * 3.5);
            boss.hp = Math.max(0, boss.hp - burst);
            this.floaters.push({ text: `过载爆发 -${burst}!`, color: '#fb923c', xPct: boss.xPct, yPct: boss.yPct - 8, life: 1.2 });
          } else {
            boss.timeLeft = Math.min(boss.maxTime, boss.timeLeft + 2.5);
            boss.hp = Math.max(0, boss.hp - Math.round(boss.baseDps * 2.1));
            this.floaters.push({ text: '圣光延展 +2.5s', color: '#fde047', xPct: boss.xPct, yPct: boss.yPct - 8, life: 1.2 });
          }
        });
      });

      const rx = 18 + 3 * (skW + skGap);
      drawImagePlankButton(ctx, plankImg, rx, botY + 12, retW, 38, {
        radius: 9,
        tintColor: '#e11d48',
        tintAlpha: 0.32,
      });
      drawOutlinedText(ctx, '撤退', rx + retW / 2, botY + 31, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.4,
      });
      hits.add(rx, botY + 12, retW, 40, () => {
        soundFX.playClick();
        this.trialBoss = null;
        this.showToast('已撤退，未消耗今日挑战次数');
      });
      return;
    }

    // Mode 2: Large Enlarged AI-Styled Drag-and-Drop Rune Belt when editing Central Plaza Matrix!
    if (this.activeStation === 'matrix') {
      const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
      const placements = Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : [];
      const beltH = 92;
      const beltY = H - safeBottom - beltH - 8;

      drawImagePanel(ctx, trayImg, 10, beltY, barW, beltH, {
        radius: 14,
        tintColor: '#43240e',
        tintAlpha: 0.14,
      });

      // Top helper prompt line inside tray
      drawOutlinedText(ctx, '按住符文拖入石坛格子 · 拖出石格可卸下', 20, beltY + 12, {
        font: `800 10px ${FONT_STACK}`,
        fill: '#5c3618',
        stroke: '#fffbeb',
        lineWidth: 2.2,
        align: 'left',
      });

      // Close belt plaque on right
      const doneW = 56;
      const doneX = W - 16 - doneW;
      drawImagePlankButton(ctx, plankImg, doneX, beltY + 20, doneW, 56, {
        radius: 10,
        tintColor: '#ea580c',
        tintAlpha: 0.28,
      });
      drawOutlinedText(ctx, '收起', doneX + doneW / 2, beltY + 48, {
        font: `900 12px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.6,
      });
      hits.add(doneX, beltY + 18, doneW, 60, () => {
        soundFX.playClick();
        this.activeStation = null;
      });

      if (runes.length === 0) {
        drawOutlinedText(ctx, '暂无符文：去敲「符文铸炉」或探索遗迹收集碎片！', (20 + doneX) / 2, beltY + 50, {
          font: `900 11.5px ${FONT_STACK}`,
          fill: '#43240e',
          stroke: '#fffbeb',
          lineWidth: 2.2,
          maxWidth: doneX - 28,
        });
        return;
      }

      const perPage = 3;
      const totalPages = Math.max(1, Math.ceil(runes.length / perPage));
      this.bagPage = Math.max(0, Math.min(totalPages - 1, this.bagPage));

      const navW = 26;
      drawOutlinedText(ctx, '‹', 24, beltY + 50, { font: `900 22px ${FONT_STACK}`, fill: '#fde047', stroke: '#291708', lineWidth: 2.8 });
      hits.add(10, beltY + 18, navW + 4, 68, () => {
        soundFX.playClick();
        this.bagPage = (this.bagPage - 1 + totalPages) % totalPages;
      });

      const nextX = doneX - navW - 4;
      drawOutlinedText(ctx, '›', nextX + navW / 2, beltY + 50, { font: `900 22px ${FONT_STACK}`, fill: '#fde047', stroke: '#291708', lineWidth: 2.8 });
      hits.add(nextX - 2, beltY + 18, navW + 4, 68, () => {
        soundFX.playClick();
        this.bagPage = (this.bagPage + 1) % totalPages;
      });

      const cardsX = 38;
      const cardsAvailW = nextX - cardsX - 4;
      const cGap = 6;
      const cardW = (cardsAvailW - cGap * (perPage - 1)) / perPage;
      const cardH = 62;
      const slice = runes.slice(this.bagPage * perPage, (this.bagPage + 1) * perPage);

      slice.forEach((rune, idx) => {
        const rx = cardsX + idx * (cardW + cGap);
        const ry = beltY + 22;
        const isSel = this.selectedRuneId === rune.id;
        const placed = placements.find((p) => p.runeId === rune.id);
        const rar = getRarityColors(rune.rarity);
        const rot = placed ? placed.rot || 0 : isSel ? this.rotatePending : 0;

        drawImagePanel(ctx, trayImg, rx, ry, cardW, cardH, {
          radius: 10,
          tintColor: isSel ? '#f59e0b' : placed ? '#16a34a' : '#fffbeb',
          tintAlpha: isSel ? 0.24 : placed ? 0.14 : 0.08,
          borderColor: isSel ? '#f59e0b' : placed ? '#16a34a' : '#785028',
          borderWidth: isSel ? 2.4 : 1.5,
          shadow: false,
        });

        // Subtle AI stone emblem thumbnail behind clear enlarged polyomino shape
        const thumbSz = 30;
        drawRuneTileSquare(ctx, rune.color, rx + 5, ry + 16, thumbSz, 6, 0.36);
        drawMiniShape(
          ctx,
          rune.shape,
          rot,
          rx + 20,
          ry + 31,
          9.5,
          ALTAR_COLOR_META[rune.color].color
        );

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.font = `900 11px ${FONT_STACK}`;
        ctx.fillStyle = rar.badge || '#3a200d';
        ctx.fillText(rune.name.slice(0, 4), rx + 38, ry + 24, cardW - 42);
        ctx.font = `800 10px ${FONT_NUM}`;
        ctx.fillStyle = placed ? '#15803d' : '#5c3618';
        ctx.fillText(
          placed ? `L${rune.level || 1} 已嵌` : `L${rune.level || 1} ${rune.stars || 1}★`,
          rx + 38,
          ry + 43,
          cardW - 42
        );

        if (!placed && !this._guideTargets.belt_rune) {
          this._guideTargets.belt_rune = { x: rx, y: ry, w: cardW, h: cardH };
        }
        hits.addDrag(rx, ry, cardW, cardH, {
          onStart: (pt) => this._beginRuneDrag(rune, 'tray', rot, pt),
          onMove: (pt, dist) => this._moveRuneDrag(pt, dist),
          onEnd: (pt, moved) => this._endRuneDrag(pt, moved),
        });
      });
      return;
    }

    // Mode 3: Default Bottom Compass Dock using AI Stone Tray + Carved Plank Buttons
    drawImagePanel(ctx, trayImg, 10, botY + 2, barW, 54, {
      radius: 13,
      tintColor: '#43240e',
      tintAlpha: 0.14,
    });

    const slotGap = 6;
    const slotW = (barW - 16 - slotGap * 3) / 4;
    LANDMARKS.forEach((lm, li) => {
      const sx = 18 + li * (slotW + slotGap);
      const sy = botY + 10;
      const isAct = this.activeStation === lm.id;
      drawImagePlankButton(ctx, plankImg, sx, sy, slotW, 38, {
        radius: 9,
        tintColor: lm.accent,
        tintAlpha: isAct ? 0.36 : 0.14,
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

      if (lm.id === 'forge') this._guideTargets.dock_forge = { x: sx, y: sy, w: slotW, h: 38 };
      if (lm.id === 'matrix') this._guideTargets.dock_matrix = { x: sx, y: sy, w: slotW, h: 38 };

      hits.add(sx, sy, slotW, 40, () => {
        soundFX.playClick();
        if (lm.id === 'forge' && this._getGuideStep() === 1) {
          this.forgeColor = 'red';
          this._setGuideStep(2);
        } else if (lm.id === 'matrix' && this._getGuideStep() === 3) {
          this._setGuideStep(4);
        }
        this._focusCameraOn(lm.xPct, lm.id === 'matrix' ? 54 : lm.yPct, lm.id === 'matrix' ? 0.92 : 0.88);
        this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
          this.activeStation = lm.id;
          if (lm.id === 'forge' && this._getGuideStep() <= 2 && this._getGuideStep() > 0) {
            this.forgeColor = 'red';
            this._setGuideStep(2);
          } else if (lm.id === 'matrix' && this._getGuideStep() === 3) {
            this._setGuideStep(4);
          }
        });
      });
    });

    if (matrix.equippedCells > 0) {
      drawOutlinedText(
        ctx,
        `石坛共鸣：伤+${matrix.dmgPct}% · 盾+${matrix.shieldDmgPct}% · 血+${matrix.maxHp}`,
        W / 2,
        botY - 8,
        {
          font: `900 10.5px ${FONT_NUM}`,
          fill: '#fef3c7',
          stroke: '#291708',
          lineWidth: 2.6,
        }
      );
    }
  }

  _renderPowerGainBanner(ctx, W, safeTop) {
    const pg = this.powerGainBanner;
    if (!pg) return;
    const progress = 1 - pg.timer / pg.maxTimer;
    const alpha = progress < 0.14 ? progress / 0.14 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
    const guideOpen = this._getGuideStep() > 0 && !this.trialBoss && !this.activeEncounter;
    const y = safeTop + (guideOpen ? 118 : 70) - Math.min(1, progress * 6) * 2;
    const txt = `战力飙升！ ${pg.from.toLocaleString()} → ${pg.to.toLocaleString()}  (+${pg.delta} ▲)`;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `900 12px ${FONT_NUM}`;
    const bw = Math.min(W - 24, Math.max(210, Math.round(ctx.measureText(txt).width + 36)));
    const bx = Math.round((W - bw) / 2);
    ctx.fillStyle = 'rgba(20, 83, 45, 0.94)';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bx, y, bw, 32, 16);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, txt, W / 2, y + 16.5, {
      font: `900 11.5px ${FONT_NUM}`,
      fill: '#fef08a',
      stroke: '#052e16',
      lineWidth: 2.6,
      maxWidth: bw - 18,
    });
    ctx.restore();
  }

  _renderAltarGuideOverlay(ctx, W, H, safeTop, safeBottom, hits) {
    const step = this._getGuideStep();
    if (!step) return;

    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const placements = Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : [];
    const dust = this.save.altarDust || 0;
    const sel = runes.find((r) => r.id === this.selectedRuneId) || runes[0] || null;
    const upCost = 18 * (sel ? Math.max(1, sel.level || 1) : 1);

    let msg = '';
    let arrowTarget = null;
    let arrowLabel = '';
    let arrowDir = 'down';
    let helperBtn = null;

    if (step === 1) {
      msg = '1/5 · 先点下方「符文铸炉」，亲手打造炎印符文！';
      if (this.activeStation === 'forge') {
        this.forgeColor = 'red';
        this._setGuideStep(2);
      } else {
        arrowTarget = this._guideTargets.dock_forge;
        arrowLabel = '点这里打开铸炉';
      }
    } else if (step === 2) {
      if (this.activeStation !== 'forge') {
        msg = '2/5 · 点下方「符文铸炉」，锻造第一枚炎印！';
        arrowTarget = this._guideTargets.dock_forge;
        arrowLabel = '打开符文铸炉';
      } else if (this.forgeHammering) {
        msg = `2/5 · 挥锤锻打 (${this.forgeHammering.strikes}/${this.forgeHammering.maxStrikes}) 完成锻造！`;
        arrowTarget = this._guideTargets.forge_strike;
        arrowLabel = '点击挥锤！';
      } else if (this.lastForgedRune) {
        this._setGuideStep(3);
      } else {
        msg = '2/5 · 已备齐火焰碎片！点击「铸造」初阶石刻';
        arrowTarget = this._guideTargets.forge_tier1;
        arrowLabel = '点此铸造！';
      }
    } else if (step === 3) {
      msg = '3/5 · 锻造完成！前往「共鸣石坛」镶嵌符文';
      if (this.activeStation === 'forge' && this._guideTargets.forge_go_matrix) {
        arrowTarget = this._guideTargets.forge_go_matrix;
        arrowLabel = '点击去镶嵌！';
      } else {
        arrowTarget = this._guideTargets.dock_matrix || this._guideTargets.slab_header;
        arrowLabel = '打开共鸣石坛';
      }
    } else if (step === 4) {
      if (this.activeStation !== 'matrix') {
        msg = '4/5 · 点开「共鸣石坛」，把符文拖进石板连成 3 格！';
        arrowTarget = this._guideTargets.dock_matrix || this._guideTargets.slab_header;
        arrowLabel = '打开共鸣石坛';
      } else {
        msg = '4/5 · 把 2 枚炎印拖入高亮格，激爆 3 连线共鸣！';
        helperBtn = {
          label: '一键连线',
          tint: '#16a34a',
          fn: () => this._autoPlaceGuideResonance(),
        };
        arrowTarget = this._guideTargets.belt_rune;
        arrowLabel = '拖入高亮石格';
      }
    } else if (step === 5) {
      if (this.activeStation !== 'matrix') {
        msg = '5/5 · 打开「共鸣石坛」，升级符文让战力再飙升！';
        arrowTarget = this._guideTargets.dock_matrix || this._guideTargets.slab_header;
        arrowLabel = '打开共鸣石坛';
      } else if (dust >= upCost && sel && (sel.level || 1) < 8) {
        msg = '5/5 · 点击「升级」提升符文等级，见证战力飞跃！';
        arrowTarget = this._guideTargets.matrix_upgrade;
        arrowLabel = '点击升级！';
      } else {
        msg = '5/5 · 符文已就绪！点击「完成」查看战力蜕变！';
        helperBtn = {
          label: '完成指引',
          tint: '#16a34a',
          fn: () => this._finishAltarGuide(true),
        };
      }
    }

    // Compact carved Guide Banner cleanly below Top HUD
    const bx = 12;
    const by = safeTop + 69;
    const bw = W - 24;
    const bh = 42;
    ctx.save();
    ctx.fillStyle = 'rgba(41, 23, 8, 0.94)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 11);
    ctx.fill();
    ctx.stroke();

    const rightReserve = helperBtn ? 114 : 48;
    drawOutlinedText(ctx, msg, bx + 12, by + bh / 2, {
      font: `900 10.5px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1c1008',
      lineWidth: 2.2,
      align: 'left',
      maxWidth: bw - rightReserve - 12,
    });

    if (helperBtn) {
      const hw = 64;
      const hx = bx + bw - hw - 44;
      const hy = by + 7;
      drawImagePlankButton(ctx, plankImg, hx, hy, hw, 28, {
        radius: 7,
        tintColor: helperBtn.tint,
        tintAlpha: 0.36,
      });
      drawOutlinedText(ctx, helperBtn.label, hx + hw / 2, hy + 14, {
        font: `900 10px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#1c1008',
        lineWidth: 2.2,
      });
      hits.add(hx, hy, hw, 30, () => {
        soundFX.playClick();
        helperBtn.fn();
      });
    }

    const skipX = bx + bw - 38;
    const skipY = by + 8;
    ctx.fillStyle = 'rgba(120, 53, 15, 0.72)';
    ctx.beginPath();
    ctx.roundRect(skipX, skipY, 32, 26, 7);
    ctx.fill();
    drawOutlinedText(ctx, '跳过', skipX + 16, skipY + 13, {
      font: `800 9.5px ${FONT_STACK}`,
      fill: '#fed7aa',
      stroke: '#1c1008',
      lineWidth: 1.8,
    });
    hits.add(skipX - 2, skipY - 2, 36, 30, () => {
      soundFX.playClick();
      this._finishAltarGuide(placements.length > 0);
    });
    ctx.restore();

    if (arrowTarget) {
      const cx = arrowTarget.x + arrowTarget.w / 2;
      const isTooHigh = arrowTarget.y < by + bh + 34;
      const tipY = isTooHigh ? arrowTarget.y + arrowTarget.h + 4 : arrowTarget.y - 4;
      arrowDir = isTooHigh ? 'up' : 'down';
      drawTutorialGuideArrow(ctx, cx, tipY, arrowLabel, this.animTime, {
        maxW: W,
        direction: arrowDir,
      });
    }
  }

  _renderGuideCompleteModal(ctx, W, H, safeTop, safeBottom, hits) {
    hits.clearGestures?.();
    const data = this.guideCompleteData;
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);
    const hudPlankImg = getArt(GAME_IMAGES.ruinsHudPlank);

    ctx.save();
    ctx.fillStyle = 'rgba(18, 10, 4, 0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    hits.add(0, 0, W, H, () => {});

    const mw = Math.min(W - 28, 344);
    const mh = 330;
    const mx = Math.round((W - mw) / 2);
    const my = Math.round(
      Math.max(safeTop + 26, Math.min(H - safeBottom - mh - 20, (H - mh) / 2))
    );

    drawImagePanel(ctx, trayImg, mx, my, mw, mh, {
      radius: 16,
      tintColor: '#43240e',
      tintAlpha: 0.16,
      borderColor: '#fde047',
      borderWidth: 2.4,
    });

    const hw = Math.min(mw - 36, 236);
    const hh = 36;
    const hx = mx + Math.round((mw - hw) / 2);
    const hy = my - 13;
    drawImageHeaderPlank(ctx, hudPlankImg, hx, hy, hw, hh, {
      radius: 10,
      borderColor: '#fde047',
      borderWidth: 1.8,
    });
    drawOutlinedText(ctx, '祭坛掌握 · 战力蜕变！', W / 2, hy + hh / 2, {
      font: `900 13px ${FONT_STACK}`,
      fill: '#fef08a',
      stroke: '#291708',
      lineWidth: 2.8,
    });

    // Combat Power Before → After Showcase Card
    const pcX = mx + 14;
    const pcY = my + 38;
    const pcW = mw - 28;
    const pcH = 82;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 83, 45, 0.88)';
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pcX, pcY, pcW, pcH, 12);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, '全队战力对比', W / 2, pcY + 17, {
      font: `800 10.5px ${FONT_STACK}`,
      fill: '#bbf7d0',
      stroke: '#052e16',
      lineWidth: 2.2,
    });
    drawOutlinedText(ctx, `${data.before.toLocaleString()}`, pcX + pcW * 0.24, pcY + 46, {
      font: `900 17px ${FONT_NUM}`,
      fill: '#e2e8f0',
      stroke: '#052e16',
      lineWidth: 2.6,
    });
    drawOutlinedText(ctx, '➔', W / 2, pcY + 46, {
      font: `900 18px ${FONT_STACK}`,
      fill: '#fde047',
      stroke: '#052e16',
      lineWidth: 2.6,
    });
    drawOutlinedText(ctx, `${data.after.toLocaleString()}`, pcX + pcW * 0.76, pcY + 46, {
      font: `900 20px ${FONT_NUM}`,
      fill: '#fde047',
      stroke: '#052e16',
      lineWidth: 2.8,
    });
    drawOutlinedText(
      ctx,
      `战力提升 +${data.delta.toLocaleString()} ▲ (+${data.pct}%)`,
      W / 2,
      pcY + 69,
      {
        font: `900 11.5px ${FONT_NUM}`,
        fill: '#86efac',
        stroke: '#052e16',
        lineWidth: 2.3,
      }
    );
    ctx.restore();

    // Active Matrix Bonuses Summary
    const m = data.matrix;
    const redLines = m.resonanceCounts?.red || 0;
    const statItems = [
      `伤害 +${m.dmgPct}%`,
      `破盾 +${m.shieldDmgPct}%`,
      `防线 +${m.maxHp}`,
      `暴击 +${m.critPct || 0}%`,
    ];
    drawOutlinedText(ctx, statItems.join('  ·  '), W / 2, pcY + pcH + 22, {
      font: `900 11px ${FONT_NUM}`,
      fill: '#43240e',
      stroke: '#fffbeb',
      lineWidth: 2.2,
      maxWidth: mw - 24,
    });
    if (redLines > 0) {
      drawOutlinedText(ctx, `已激活「炽炎破甲连线」×${redLines} · 附带爆炎溅射！`, W / 2, pcY + pcH + 41, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#b91c1c',
        stroke: '#fffbeb',
        lineWidth: 2.2,
        maxWidth: mw - 24,
      });
    }

    // Concise 3-line Daily Loop Recap
    const loopY = pcY + pcH + 58;
    const loops = [
      { icon: 'swords', color: '#38bdf8', text: '守卫圣门：刷碎片与古石，解锁四角灵脉槽' },
      { icon: 'gem', color: '#2dd4bf', text: '祈愿圣泉：每日领粉尘，可将多余碎片炼化转换' },
      { icon: 'compass', color: '#f59e0b', text: '遗迹探索：击退巡逻傀儡、晶脉与铭文匣拿材料' },
    ];
    loops.forEach((lp, i) => {
      const ly = loopY + i * 26;
      ctx.save();
      ctx.fillStyle = 'rgba(41, 23, 8, 0.14)';
      ctx.beginPath();
      ctx.roundRect(mx + 14, ly, mw - 28, 22, 7);
      ctx.fill();
      drawVectorIcon(ctx, lp.icon, mx + 26, ly + 11, 12, lp.color, 2.2);
      drawOutlinedText(ctx, lp.text, mx + 38, ly + 11.5, {
        font: `800 10px ${FONT_STACK}`,
        fill: '#43240e',
        stroke: '#fffbeb',
        lineWidth: 2,
        align: 'left',
        maxWidth: mw - 56,
      });
      ctx.restore();
    });

    // Bottom Actions
    const btnY = my + mh - 50;
    const bGap = 10;
    const bW = (mw - 28 - bGap) / 2;
    drawImagePlankButton(ctx, plankImg, mx + 14, btnY, bW, 38, {
      radius: 9,
      tintColor: '#0284c7',
      tintAlpha: 0.34,
    });
    drawOutlinedText(ctx, '挑战守卫', mx + 14 + bW / 2, btnY + 19, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#291708',
      lineWidth: 2.5,
    });
    hits.add(mx + 14, btnY, bW, 40, () => {
      soundFX.playClick();
      this.showGuideCompleteCard = false;
      const lm = LANDMARKS[2];
      this.activeStation = 'trial';
      this._focusCameraOn(lm.xPct, lm.yPct, 0.9);
      this._walkHeroTo(lm.standXPct, lm.standYPct, null);
    });

    drawImagePlankButton(ctx, plankImg, mx + 14 + bW + bGap, btnY, bW, 38, {
      radius: 9,
      tintColor: '#16a34a',
      tintAlpha: 0.36,
    });
    drawOutlinedText(ctx, '回村出战', mx + 14 + bW + bGap + bW / 2, btnY + 19, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#291708',
      lineWidth: 2.5,
    });
    hits.add(mx + 14 + bW + bGap, btnY, bW, 40, () => {
      soundFX.playClick();
      this.showGuideCompleteCard = false;
      if (this.onExitToHomeland) this.onExitToHomeland();
    });
  }
}

export { AltarSanctuaryScreen };
