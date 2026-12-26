import {
  ALTAR_AFFIX_META,
  ALTAR_COLOR_META,
  ALTAR_CONSTELLATION_EDGES,
  ALTAR_CONSTELLATION_NODES,
  ALTAR_CORE_SET_CONFIG,
  ALTAR_DAILY_EXPLORE_LIMIT,
  ALTAR_FORGE_RECIPES,
  ALTAR_RUNE_SETS,
  ALTAR_SET_IDS_BY_COLOR,
  ALTAR_TRIAL_FLOORS,
  GAME_IMAGES,
  NPCS,
  computeAltarMatrixBonuses,
  forgeAltarRune,
  getHeroActiveLoadout,
  getHeroCombatStats,
  isAltarNodeUnlocked,
  mapAltarPlacementsToConstellation,
  resolveAltarRuneSetId,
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
  createTutorialFlameRune,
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
    tag: '山体镶嵌',
    xPct: 21,
    yPct: 66,
    standXPct: 33,
    standYPct: 62,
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

// Reuse single source of truth 9-node triangular rune constellation from gameData
const RUNE_CONSTELLATION_NODES = ALTAR_CONSTELLATION_NODES;
const CONSTELLATION_EDGES = ALTAR_CONSTELLATION_EDGES;
const CONSTELLATION_CENTER_STAR = { nx: 0.50, ny: 0.56 };

function drawDiamondBtn(ctx, cx, cy, r, { fill = '#4e2e14', stroke = '#f5d07a', strokeWidth = 2 } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawEightPointStar(ctx, cx, cy, outerR, innerR, fill = '#fef08a', stroke = '#7c4314') {
  ctx.save();
  const points = 8;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawShieldFrame(ctx, cx, cy, r, fill, stroke, lineWidth = 2.2) {
  ctx.save();
  const w = r * 0.92;
  const topY = cy - r * 0.88;
  const shoulderY = cy - r * 0.42;
  const midY = cy + r * 0.25;
  const tipY = cy + r * 1.02;
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + w, shoulderY);
  ctx.lineTo(cx + w * 0.92, midY);
  ctx.quadraticCurveTo(cx + w * 0.56, cy + r * 0.80, cx, tipY);
  ctx.quadraticCurveTo(cx - w * 0.56, cy + r * 0.80, cx - w * 0.92, midY);
  ctx.lineTo(cx - w, shoulderY);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFacetedCyanButton(ctx, x, y, w, h, { disabled = false, alertDot = false, amber = false } = {}) {
  const cut = Math.min(14, h * 0.36);
  const pathBtn = () => {
    ctx.beginPath();
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x + cut, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
  };

  ctx.save();
  // Outer bronze bevel shadow
  pathBtn();
  ctx.fillStyle = disabled ? '#334155' : amber ? '#78350f' : '#0b4a5e';
  ctx.fill();

  // Inner faceted crystal fill
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (disabled) {
    grad.addColorStop(0, '#64748b');
    grad.addColorStop(0.5, '#475569');
    grad.addColorStop(1, '#334155');
  } else if (amber) {
    grad.addColorStop(0, '#fde68a');
    grad.addColorStop(0.45, '#f59e0b');
    grad.addColorStop(1, '#b45309');
  } else {
    grad.addColorStop(0, '#a5f3fc');
    grad.addColorStop(0.42, '#22d3ee');
    grad.addColorStop(1, '#0891b2');
  }
  pathBtn();
  ctx.fillStyle = grad;
  ctx.fill();

  // Top crystalline facet highlight
  if (!disabled) {
    ctx.save();
    pathBtn();
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - cut * 0.7, y + h * 0.46);
    ctx.lineTo(x + cut * 0.7, y + h * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Faceted side notches
  pathBtn();
  ctx.strokeStyle = disabled ? '#94a3b8' : amber ? '#fef3c7' : '#e0f2fe';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = disabled ? '#1e293b' : amber ? '#78350f' : '#155e75';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + cut + 3, y + 3.5);
  ctx.lineTo(x + w - cut - 3, y + 3.5);
  ctx.lineTo(x + w - 4, y + h / 2);
  ctx.lineTo(x + w - cut - 3, y + h - 3.5);
  ctx.lineTo(x + cut + 3, y + h - 3.5);
  ctx.lineTo(x + 4, y + h / 2);
  ctx.closePath();
  ctx.stroke();

  // Crisp red `!` notification badge on upper-right edge
  if (alertDot && !disabled) {
    const bx = x + w - cut * 0.85;
    const by = y + 3;
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 10px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', bx, by + 0.5);
  }
  ctx.restore();
}

function getArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img) preloadAsset(path);
  return img;
}

function getRuneSetDefFromItem(rune) {
  if (!rune) return null;
  const sid = resolveAltarRuneSetId(rune);
  return ALTAR_RUNE_SETS[sid] || null;
}

function getRuneColorIcon(color) {
  if (color === 'red') return 'flame';
  if (color === 'blue') return 'shield';
  return 'zap';
}

function drawAltarBarPanel(ctx, x, y, w, h, opts = {}) {
  const radius = opts.radius ?? 12;
  const borderColor = opts.borderColor || '#d9a441';
  const borderWidth = opts.borderWidth ?? 2;
  const innerLine = opts.innerLine !== false;
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, opts.bgTop || '#3c2410');
  grad.addColorStop(0.55, opts.bgMid || '#2b180b');
  grad.addColorStop(1, opts.bgBot || '#1b0f06');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();

  // Subtle top gilded sheen
  ctx.fillStyle = 'rgba(253, 224, 71, 0.08)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, Math.max(0, w - 4), Math.max(4, h * 0.34), Math.max(2, radius - 2));
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = borderWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();

  if (innerLine && w > 18 && h > 16) {
    ctx.strokeStyle = 'rgba(245, 208, 122, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, w - 6, h - 6, Math.max(2, radius - 3));
    ctx.stroke();
  }

  if (opts.cornerDiamonds) {
    const dOff = Math.max(7, radius * 0.65);
    const dr = 3.6;
    drawDiamondBtn(ctx, x + dOff, y + dOff, dr, { fill: '#f5d07a', stroke: '#4e2e14', strokeWidth: 0.9 });
    drawDiamondBtn(ctx, x + w - dOff, y + dOff, dr, { fill: '#f5d07a', stroke: '#4e2e14', strokeWidth: 0.9 });
    drawDiamondBtn(ctx, x + dOff, y + h - dOff, dr, { fill: '#f5d07a', stroke: '#4e2e14', strokeWidth: 0.9 });
    drawDiamondBtn(ctx, x + w - dOff, y + h - dOff, dr, { fill: '#f5d07a', stroke: '#4e2e14', strokeWidth: 0.9 });
  }
  ctx.restore();
}

function drawAltarParchmentCard(ctx, x, y, w, h, opts = {}) {
  const radius = opts.radius ?? 12;
  const borderColor = opts.borderColor || '#a87834';
  const borderWidth = opts.borderWidth ?? 1.6;
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, opts.bgTop || '#f5e8c9');
  grad.addColorStop(1, opts.bgBot || '#dfc690');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = borderWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();

  if (w > 20 && h > 20) {
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, w - 4, h - 4, Math.max(2, radius - 2));
    ctx.stroke();
  }
  ctx.restore();
}

function drawAltarCrystalPill(ctx, x, y, w, h, opts = {}) {
  const tone = opts.tone || 'amber';
  const disabled = Boolean(opts.disabled);
  const active = Boolean(opts.active);
  const radius = opts.radius ?? 8;
  const cut = opts.faceted ? Math.min(10, h * 0.34) : 0;

  const palette = disabled
    ? { top: '#64748b', mid: '#475569', bot: '#334155', border: '#94a3b8', inner: '#1e293b' }
    : tone === 'cyan' || tone === 'blue'
      ? { top: '#7dd3fc', mid: '#0ea5e9', bot: '#0369a1', border: active ? '#fef08a' : '#bae6fd', inner: '#0c4a6e' }
      : tone === 'emerald'
        ? { top: '#6ee7b7', mid: '#10b981', bot: '#047857', border: active ? '#fef08a' : '#a7f3d0', inner: '#064e3b' }
        : tone === 'rose'
          ? { top: '#fca5a5', mid: '#c2410c', bot: '#7f1d1d', border: active ? '#fef08a' : '#fed7aa', inner: '#450a0a' }
          : tone === 'bronze'
            ? { top: '#5a391b', mid: '#3b2410', bot: '#241508', border: active ? '#fde047' : '#d4a346', inner: '#1b0f06' }
            : tone === 'gold'
              ? { top: '#fef08a', mid: '#eab308', bot: '#a16207', border: active ? '#fffbeb' : '#fde68a', inner: '#713f12' }
              : { top: '#fcd34d', mid: '#d97706', bot: '#92400e', border: active ? '#fffbeb' : '#fde68a', inner: '#451a03' };

  const makePath = () => {
    ctx.beginPath();
    if (cut > 0) {
      ctx.moveTo(x + cut, y);
      ctx.lineTo(x + w - cut, y);
      ctx.lineTo(x + w, y + h / 2);
      ctx.lineTo(x + w - cut, y + h);
      ctx.lineTo(x + cut, y + h);
      ctx.lineTo(x, y + h / 2);
      ctx.closePath();
    } else {
      ctx.roundRect(x, y, w, h, radius);
    }
  };

  ctx.save();
  // Slight recessed bevel underneath
  ctx.fillStyle = palette.inner;
  ctx.beginPath();
  if (cut > 0) {
    ctx.moveTo(x + cut, y + 1.5);
    ctx.lineTo(x + w - cut, y + 1.5);
    ctx.lineTo(x + w, y + h / 2 + 1.5);
    ctx.lineTo(x + w - cut, y + h + 1.5);
    ctx.lineTo(x + cut, y + h + 1.5);
    ctx.lineTo(x, y + h / 2 + 1.5);
    ctx.closePath();
  } else {
    ctx.roundRect(x, y + 1.5, w, h, radius);
  }
  ctx.fill();

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, palette.top);
  grad.addColorStop(0.46, palette.mid);
  grad.addColorStop(1, palette.bot);
  makePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Top crystalline highlight facet
  if (!disabled) {
    ctx.save();
    makePath();
    ctx.clip();
    ctx.fillStyle = tone === 'bronze' ? 'rgba(253, 224, 71, 0.14)' : 'rgba(255, 255, 255, 0.24)';
    ctx.fillRect(x, y, w, h * 0.44);
    ctx.restore();
  }

  makePath();
  ctx.strokeStyle = opts.borderColor || palette.border;
  ctx.lineWidth = active ? 2.1 : 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawAltarMedallion(ctx, color, cx, cy, r, opts = {}) {
  const setDef = opts.setId && ALTAR_RUNE_SETS[opts.setId] ? ALTAR_RUNE_SETS[opts.setId] : null;
  const colMeta = ALTAR_COLOR_META[color] || ALTAR_COLOR_META.gold;
  const accent = setDef ? setDef.accent : colMeta.color;
  const iconKey = setDef ? setDef.icon : getRuneColorIcon(color);
  const alpha = opts.alpha ?? 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  // Soft inner radial aura
  const aura = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.18);
  aura.addColorStop(0, `${accent}55`);
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  // Dark bronze medallion body
  ctx.fillStyle = opts.bg || '#241509';
  ctx.strokeStyle = opts.ringColor || accent;
  ctx.lineWidth = opts.lineWidth ?? 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner antique gold ring
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.52)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(4, r - 3.2), 0, Math.PI * 2);
  ctx.stroke();

  drawVectorIcon(ctx, iconKey, cx, cy, r * (opts.iconScale || 0.92), accent, 2.2);
  ctx.restore();
}

function drawAltarSetBadge(ctx, setDef, x, y, h, opts = {}) {
  if (!setDef) return 0;
  const fontSize = opts.fontSize || 8.2;
  ctx.save();
  ctx.font = `900 ${fontSize}px ${FONT_STACK}`;
  const label = opts.label || setDef.shortName;
  const w = opts.width || Math.max(24, Math.ceil(ctx.measureText(label).width + 10));
  ctx.fillStyle = opts.bg || setDef.strokeColor || '#2c180a';
  ctx.strokeStyle = opts.border || setDef.accent;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(5, h / 2));
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = opts.textColor || '#fffbeb';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5, Math.max(8, w - 6));
  ctx.restore();
  return w;
}

function drawAltarModalFrame(ctx, x, y, w, h, opts = {}) {
  const radius = opts.radius ?? 20;
  const archImg = getArt(GAME_IMAGES.altarRuneArchBg);
  const splitRatio = opts.splitRatio ?? 0.52;
  const parchY = opts.parchY ?? Math.round(y + h * splitRatio);
  const parchH = Math.max(0, y + h - parchY);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = '#24160a';
  ctx.fill();
  ctx.clip();

  // Upper stained-glass golden arch backdrop
  if (archImg && archImg.width && archImg.height) {
    drawCoverImage(ctx, archImg, x, y, w, Math.max(80, parchY - y + 18), 1.0);
  } else {
    const bgGrad = ctx.createLinearGradient(0, y, 0, parchY);
    bgGrad.addColorStop(0, '#3a220e');
    bgGrad.addColorStop(0.55, '#8c561e');
    bgGrad.addColorStop(1, '#2a1809');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, parchY - y);
  }

  // Dark amber atmospheric scrims for contrast
  const topScrim = ctx.createLinearGradient(0, y, 0, y + 58);
  topScrim.addColorStop(0, 'rgba(18, 10, 4, 0.88)');
  topScrim.addColorStop(1, 'rgba(18, 10, 4, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(x, y, w, 58);

  if (parchH > 0) {
    const botScrim = ctx.createLinearGradient(0, parchY - 40, 0, parchY);
    botScrim.addColorStop(0, 'rgba(20, 12, 5, 0)');
    botScrim.addColorStop(1, 'rgba(24, 14, 6, 0.82)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(x, parchY - 40, w, 40);

    // Lower sunlit warm ivory parchment section
    const pGrad = ctx.createLinearGradient(0, parchY, 0, y + h);
    pGrad.addColorStop(0, '#f3e5c3');
    pGrad.addColorStop(1, '#dfc896');
    ctx.fillStyle = pGrad;
    ctx.fillRect(x, parchY, w, parchH);

    // Antique gold divider bars separating arch and parchment
    ctx.fillStyle = '#8b5e2a';
    ctx.fillRect(x, parchY, w, 3);
    ctx.fillStyle = '#f5d07a';
    ctx.fillRect(x, parchY + 3, w, 1.4);
  }
  ctx.restore();

  // Outer antique gold double bezel
  ctx.save();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(254, 243, 199, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, Math.max(4, radius - 3));
  ctx.stroke();
  ctx.restore();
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
    this.selectedNodeId = null; // null = Center Star overview mode, else one of RUNE_CONSTELLATION_NODES ids
    this.matrixSubTab = 'stats'; // 'stats' | 'inlay'
    this.showMatrixInfo = false;
    this.showSetStatusModal = false;
    this.constellationNodeRects = [];
    this.bagPage = 0;
    this.boardRect = null;
    this.dragRune = null; // { runeId, source, rot, px, py, active, hoverNodeId }
    this.forgeColor = 'red';
    this.forgeTargetSetId = null; // null = random within color, else specific AltarRuneSetId
    this.forgeHammering = null; // { tier, color, targetSetId, strikes, maxStrikes }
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
      GAME_IMAGES.ruinsWellSpring,
      GAME_IMAGES.ruinsForgeHammer,
      GAME_IMAGES.altarRuneArchBg,
      GAME_IMAGES.altarRuneMandala,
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
        xPct: 21,
        yPct: 59,
        life: 1.7,
      });
      this._emitSparks(21, 66, '#fde047', 12);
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
      matrix.resonanceCounts.red + matrix.resonanceCounts.blue + matrix.resonanceCounts.gold > 0 ||
      (matrix.activeNamedSets || []).length > 0;
    if (step === 4 && (hasResonance || placements.length >= 2)) {
      const targetRune =
        runes.find((r) => r.id === ALTAR_TUTORIAL_FORGED_RUNE_ID) ||
        runes.find((r) => placements.some((p) => p.runeId === r.id)) ||
        runes[0];
      if (targetRune) this.selectedRuneId = targetRune.id;
      this._setGuideStep(5);
      if (hasResonance) {
        const cs = matrix.centerStarSet;
        const ns = (matrix.activeNamedSets || [])[0];
        const msg = cs && cs.key !== 'none'
          ? `激活「${cs.name}」！${cs.summary}`
          : ns
            ? `激活「${ns.def.name}${ns.tier}件」！${ns.tier >= 4 ? ns.def.bonus4.summary : ns.def.bonus2.summary}`
            : '九星符文套装已激活！';
        this.floaters.push({
          text: `✦ ${msg}`,
          color: (cs && cs.key !== 'none' && cs.starFill) || (ns && ns.def.accent) || '#fde047',
          xPct: 49.5,
          yPct: 41,
          life: 2.3,
        });
        this.showToast(msg);
      }
    }
  }

  _autoPlaceGuideResonance() {
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const starter = runes.find((r) => r.id === ALTAR_STARTER_FLAME_RUNE_ID);
    const h2 = runes.find((r) => r.id === ALTAR_TUTORIAL_FORGED_RUNE_ID);
    if (starter && h2) {
      soundFX.playChestUnlock?.() || soundFX.playUpgrade?.() || soundFX.playClick();
      this._emitSparks(21, 66, '#f87171', 18);
      this.onUpdateSave((prev) => {
        const curPlacements = (prev.altarPlacements || []).filter(
          (p) => p.runeId !== starter.id && p.runeId !== h2.id
        );
        return {
          ...prev,
          altarPlacements: [
            ...curPlacements,
            { runeId: starter.id, x: 2, y: 1, rot: 0, nodeId: 'm_top' },
            { runeId: h2.id, x: 1, y: 1, rot: 0, nodeId: 'core_red' },
          ],
        };
      });
      this.selectedNodeId = 'core_red';
      this.selectedRuneId = h2.id;
      this.matrixSubTab = 'stats';
      this.activeStation = 'matrix';
      return;
    }
    const unplaced = runes.filter(
      (r) => !(this.save.altarPlacements || []).some((p) => p.runeId === r.id)
    );
    if (unplaced.length === 0) return;
    soundFX.playChestUnlock?.() || soundFX.playClick();
    this.onUpdateSave((prev) => {
      const nextPlacements = [...(prev.altarPlacements || [])];
      const existingMap = this._getConstellationMap(prev.altarRunes || [], nextPlacements);
      unplaced.slice(0, 2).forEach((rune) => {
        const openNode =
          RUNE_CONSTELLATION_NODES.find(
            (n) => !existingMap[n.id] && isAltarNodeUnlocked(n, prev) && n.colorHint === rune.color
          ) ||
          RUNE_CONSTELLATION_NODES.find((n) => !existingMap[n.id] && isAltarNodeUnlocked(n, prev));
        if (openNode) {
          existingMap[openNode.id] = { rune, placement: { runeId: rune.id, x: openNode.gx, y: openNode.gy, rot: 0, nodeId: openNode.id } };
          nextPlacements.push({ runeId: rune.id, x: openNode.gx, y: openNode.gy, rot: 0, nodeId: openNode.id });
        }
      });
      return { ...prev, altarPlacements: nextPlacements };
    });
    this.selectedRuneId = unplaced[0].id;
    this.matrixSubTab = 'stats';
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
    return Boolean(this.showGuideCompleteCard || (!this.trialBoss && this.activeStation));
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
              '点击左下石山即可打开共鸣圣坛！',
              '镶嵌不同颜色符文会让石山发出对应辉光！',
              '躲开守卫红圈会加速充能圣印！',
              '凑齐同名2/4件套装与核心邻珠，加成超级强！',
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
    hits.add(0, safeTop + 76, W, Math.max(0, H - safeTop - safeBottom - 138), (pt) => {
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

    // 3. Dynamic Colored Rune Glow emitted by the bottom-left carved stone monoliths (world layer under characters)
    this._renderRuneMonolithGlow(ctx, ox, oy, mapW, mapH, zoom, matrix);

    // 4. Ambient NPC Scholars walking around
    this._renderVisitors(ctx, ox, oy, mapW, mapH, zoom);

    // 5. Dynamic Exploration Nodes (Patrolling Golems, Crystals, Coffers) + On-Map Guardian Boss
    this._renderMapNodes(ctx, ox, oy, mapW, mapH, zoom, hits, W, H, safeTop);
    if (this.trialBoss) {
      this._renderTrialBossOnMap(ctx, ox, oy, mapW, mapH, zoom);
    }

    // 6. Bolts, Sparks, Hero Explorer & Floating World Text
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

    // 7. Landmark UI Buttons strictly above map objects, monsters, NPCs & hero!
    this._renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits, matrix);

    // 8. Top Resource Bar + Bottom Station Dock / Boss Skill Seals
    this._renderMapHud(ctx, W, H, safeTop, safeBottom, hits, mapW, mapH, matrix);

    // 9. Pan / Pinch-Zoom across whole map (disabled while a station modal is open so rune dragging never pans!)
    if (!this.hasBlockingModal()) {
      hits.addPan(0, 0, W, H, this.pan, minX, maxX, minY, maxY);
    }

    // 10. Unified Ornate Non-Wooden Station Modal (Matrix / Forge / Trial / Well) cleanly above all world & HUD layers
    if (!this.trialBoss && this.activeStation) {
      this._renderActiveStationWorkbench(ctx, W, H, safeTop, safeBottom, hits, matrix);
    }

    // 11. Floating dragged rune ghost preview above modal so dragging feels snappy!
    if (this.dragRune && this.dragRune.active) {
      this._renderDraggedRuneGhost(ctx);
    }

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
      const ty = safeTop + (guideOpen ? 128 : 80) + (this.powerGainBanner ? 38 : 0);
      drawAltarBarPanel(ctx, tx, ty, tw, 34, {
        radius: 10,
        borderColor: '#f5d07a',
        borderWidth: 1.7,
        cornerDiamonds: true,
      });
      drawOutlinedText(ctx, this.toastMsg, W / 2, ty + 17, {
        font: `800 11.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#1b1006',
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

  _getConstellationMap(runes, placements) {
    return mapAltarPlacementsToConstellation(runes, placements);
  }

  _inlayRuneAtNode(rune, node) {
    if (!rune || !node) return;
    const curMap = this._getConstellationMap(this.save.altarRunes || [], this.save.altarPlacements || []);
    const isOccupied = Boolean(curMap[node.id]);
    if (!isOccupied && !isAltarNodeUnlocked(node, this.save)) {
      this.showToast(`需通关主线第 ${node.reqStage} 关解锁「${node.name}」`);
      return;
    }
    soundFX.playChestUnlock?.() || soundFX.playUpgrade?.() || soundFX.playClick();
    this._emitSparks(21, 66, ALTAR_COLOR_META[rune.color]?.color || '#fde047', 12);
    this.onUpdateSave((prev) => {
      const prevRunes = prev.altarRunes || [];
      const prevPlacements = prev.altarPlacements || [];
      const prevMap = this._getConstellationMap(prevRunes, prevPlacements);
      const displaced = prevMap[node.id] ? prevMap[node.id].rune.id : null;
      const nextPlacements = prevPlacements.filter(
        (p) => p.runeId !== rune.id && (displaced === null || p.runeId !== displaced)
      );
      nextPlacements.push({
        runeId: rune.id,
        x: node.gx,
        y: node.gy,
        rot: 0,
        nodeId: node.id,
      });
      return { ...prev, altarPlacements: nextPlacements };
    });
    this.selectedNodeId = node.id;
    this.selectedRuneId = rune.id;
    this.matrixSubTab = 'stats';
    this.showToast(`已将「${rune.name}」镶嵌至「${node.name}」！`);
  }

  _computeNearestConstellationNode(pt) {
    const rects = this.constellationNodeRects || [];
    let best = null;
    let bestDist = Infinity;
    rects.forEach((nr) => {
      const d = Math.hypot(pt.x - nr.cx, pt.y - nr.cy);
      if (d <= nr.hitR && d < bestDist) {
        best = nr.node;
        bestDist = d;
      }
    });
    return best;
  }

  _beginRuneDrag(rune, source, rot, pt) {
    const node = this._computeNearestConstellationNode(pt);
    this.dragRune = {
      runeId: rune.id,
      source,
      rot,
      px: pt.x,
      py: pt.y,
      active: false,
      hoverNodeId: node ? node.id : null,
    };
  }

  _moveRuneDrag(pt, dist) {
    const dr = this.dragRune;
    if (!dr) return;
    if (dist > 6) dr.active = true;
    dr.px = pt.x;
    dr.py = pt.y;
    const node = this._computeNearestConstellationNode(pt);
    dr.hoverNodeId = node ? node.id : null;
  }

  _endRuneDrag(pt, moved) {
    const dr = this.dragRune;
    this.dragRune = null;
    if (!dr) return;
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const rune = runes.find((r) => r.id === dr.runeId);
    if (!rune) return;

    if (!moved && !dr.active) {
      soundFX.playClick();
      if (dr.source === 'tray' && this.selectedNodeId) {
        const targetNode = RUNE_CONSTELLATION_NODES.find((n) => n.id === this.selectedNodeId);
        if (targetNode) {
          this._inlayRuneAtNode(rune, targetNode);
          return;
        }
      }
      this.selectedRuneId = rune.id;
      return;
    }

    const targetNode = this._computeNearestConstellationNode(pt);
    if (targetNode) {
      this._inlayRuneAtNode(rune, targetNode);
      return;
    }

    if (dr.source === 'node') {
      soundFX.playClick();
      this.onUpdateSave((prev) => ({
        ...prev,
        altarPlacements: (prev.altarPlacements || []).filter((p) => p.runeId !== rune.id),
      }));
      this.selectedRuneId = rune.id;
      this.showToast(`已将「${rune.name}」从圣坛卸下`);
    }
  }

  _renderDraggedRuneGhost(ctx) {
    const dr = this.dragRune;
    if (!dr || !dr.active) return;
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const rune = runes.find((r) => r.id === dr.runeId);
    if (!rune) return;
    const setDef = getRuneSetDefFromItem(rune);
    const colMeta = ALTAR_COLOR_META[rune.color] || ALTAR_COLOR_META.gold;
    const accent = setDef ? setDef.accent : colMeta.color;
    const gx = dr.px;
    const gy = dr.py - 18;
    const r = 22;

    ctx.save();
    const glow = ctx.createRadialGradient(gx, gy, 4, gx, gy, r * 1.8);
    glow.addColorStop(0, accent);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, gy, r * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.96;

    drawAltarMedallion(ctx, rune.color, gx, gy, r, {
      setId: setDef ? setDef.id : null,
      ringColor: dr.hoverNodeId ? '#4ade80' : '#fef08a',
      lineWidth: 2.6,
    });
    ctx.restore();
  }

  _renderRuneMonolithGlow(ctx, ox, oy, mapW, mapH, zoom, matrix) {
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const placements = Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : [];
    if (placements.length === 0) return;

    // Collect inlaid rune colors (weighted so dominant & multi-color inlays light up all 3 monoliths!)
    const colorCounts = { red: 0, blue: 0, gold: 0 };
    const colorOrder = [];
    placements.forEach((p) => {
      const r = runes.find((it) => it.id === p.runeId);
      if (!r || !ALTAR_COLOR_META[r.color]) return;
      if (colorCounts[r.color] === 0) colorOrder.push(r.color);
      colorCounts[r.color]++;
    });
    if (colorOrder.length === 0) return;

    const paletteHex = {
      red: { outer: '255, 72, 66', core: '255, 196, 150', spark: '#ff6b6b' },
      blue: { outer: '56, 189, 248', core: '224, 242, 254', spark: '#38bdf8' },
      gold: { outer: '250, 204, 21', core: '255, 251, 210', spark: '#fde047' },
    };

    // Exact positions of the 3 bottom-left carved rune standing stone monoliths in ruins_world_map.jpg
    const monoliths = [
      { xPct: 9.5, yPct: 68, rX: 48, rY: 78, w: 28, h: 92, phase: 0.0 },
      { xPct: 21.0, yPct: 65, rX: 58, rY: 92, w: 34, h: 112, phase: 1.7 },
      { xPct: 33.0, yPct: 73, rX: 40, rY: 58, w: 24, h: 66, phase: 3.1 },
    ];

    // Sort present colors by count desc, then assign cleanly across the 3 peaks
    const sortedColors = [...colorOrder].sort((a, b) => colorCounts[b] - colorCounts[a]);
    const hasResonance = Array.isArray(matrix?.resonances)
      ? matrix.resonances.length > 0
      : (matrix?.dmgPct || 0) >= 12 || placements.length >= 2;
    const strengthBoost = hasResonance ? 1.18 : 0.92;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    monoliths.forEach((m, idx) => {
      const colorKey = sortedColors[idx % sortedColors.length];
      const pal = paletteHex[colorKey] || paletteHex.gold;
      const mx = ox + (m.xPct / 100) * mapW;
      const my = oy + (m.yPct / 100) * mapH;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 2.6 + m.phase);
      const rad = Math.max(m.rX, m.rY) * zoom * (0.94 + pulse * 0.14);

      // Wide ambient mountain aura (zero shadowBlur!)
      const outerGrad = ctx.createRadialGradient(mx, my, rad * 0.06, mx, my, rad);
      outerGrad.addColorStop(0, `rgba(${pal.core}, ${Math.min(0.62, (0.36 + pulse * 0.18) * strengthBoost)})`);
      outerGrad.addColorStop(0.38, `rgba(${pal.outer}, ${Math.min(0.46, (0.24 + pulse * 0.14) * strengthBoost)})`);
      outerGrad.addColorStop(1, `rgba(${pal.outer}, 0)`);
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.ellipse(mx, my, m.rX * zoom * 1.18, m.rY * zoom * 1.06, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carved vertical rune-vein sheen running down the monolith face
      const veinH = m.h * zoom * 0.76;
      const veinW = m.w * zoom * 0.34;
      const veinGrad = ctx.createLinearGradient(mx, my - veinH * 0.5, mx, my + veinH * 0.5);
      veinGrad.addColorStop(0, `rgba(${pal.outer}, 0)`);
      veinGrad.addColorStop(0.32, `rgba(${pal.core}, ${(0.28 + pulse * 0.22) * strengthBoost})`);
      veinGrad.addColorStop(0.65, `rgba(${pal.outer}, ${(0.24 + pulse * 0.18) * strengthBoost})`);
      veinGrad.addColorStop(1, `rgba(${pal.outer}, 0)`);
      ctx.fillStyle = veinGrad;
      ctx.beginPath();
      ctx.roundRect(mx - veinW / 2, my - veinH * 0.5, veinW, veinH, veinW / 2);
      ctx.fill();

      // Rising glowing rune motes drifting upward from each lit standing stone
      for (let k = 0; k < 3; k++) {
        const cycle = (this.animTime * (0.36 + k * 0.08) + m.phase * 0.4 + k * 0.33) % 1;
        const px = mx + Math.sin(this.animTime * 2.1 + k * 2.4 + idx) * (m.w * 0.52 * zoom);
        const py = my + (0.28 - cycle) * m.h * 0.92 * zoom;
        const alpha = Math.sin(cycle * Math.PI) * (0.55 + pulse * 0.3);
        ctx.fillStyle = `rgba(${pal.core}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, (2.2 + (k === 0 ? 1.1 : 0)) * zoom, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.restore();
  }

  _renderMatrixSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits, matrix) {
    const runes = Array.isArray(this.save.altarRunes) ? this.save.altarRunes : [];
    const placements = Array.isArray(this.save.altarPlacements) ? this.save.altarPlacements : [];
    const dust = this.save.altarDust || 0;
    const cores = this.save.altarCores || 0;
    const shards = this.save.altarShards || { red: 0, blue: 0, gold: 0 };
    const guideStep = this._getGuideStep();
    const nodeMap = this._getConstellationMap(runes, placements);

    // Helpful automatic guide selection so tutorial arrows land on real targets immediately
    if (guideStep === 4 && (!this.selectedNodeId || nodeMap[this.selectedNodeId])) {
      const targetEmpty =
        (!nodeMap.core_red && RUNE_CONSTELLATION_NODES.find((n) => n.id === 'core_red')) ||
        RUNE_CONSTELLATION_NODES.find((n) => !nodeMap[n.id] && isAltarNodeUnlocked(n, this.save));
      if (targetEmpty) {
        this.selectedNodeId = targetEmpty.id;
        this.matrixSubTab = 'inlay';
      }
    } else if (guideStep === 5 && (!this.selectedNodeId || !nodeMap[this.selectedNodeId])) {
      const firstPlaced = RUNE_CONSTELLATION_NODES.find((n) => nodeMap[n.id]);
      if (firstPlaced) {
        this.selectedNodeId = firstPlaced.id;
        this.selectedRuneId = nodeMap[firstPlaced.id].rune.id;
        this.matrixSubTab = 'stats';
      }
    }

    const selNode = this.selectedNodeId
      ? RUNE_CONSTELLATION_NODES.find((n) => n.id === this.selectedNodeId) || null
      : null;
    const selEntry = selNode ? nodeMap[selNode.id] || null : null;
    const selRune = selEntry ? selEntry.rune : null;
    if (selRune) this.selectedRuneId = selRune.id;

    // Preload stained-glass arch & rotating golden astrolabe
    const archImg = getArt(GAME_IMAGES.altarRuneArchBg);
    const mandalaImg = getArt(GAME_IMAGES.altarRuneMandala);

    // Full-screen warm bronze sanctuary scrim (blocks map taps behind modal!)
    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.82)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    hits.add(0, 0, W, H, () => {});

    // Full-height gothic stained-glass sanctuary card
    const cardW = Math.min(W - 10, 398);
    const cardH = Math.min(H - safeTop - safeBottom - 10, 740);
    const cardX = Math.round((W - cardW) / 2);
    const cardY = Math.round(safeTop + (H - safeTop - safeBottom - cardH) / 2);
    const centerX = cardX + cardW / 2;

    // Outer bronze-stone panel shell
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 20);
    ctx.fillStyle = '#24160a';
    ctx.fill();
    ctx.clip();

    // Vertical split: Upper Stained-Glass Arch Hero + Lower Parchment Card + Bottom Bar
    const bottomBarH = 56;
    const bottomBarY = cardY + cardH - bottomBarH;
    const parchH = 140;
    const parchY = bottomBarY - parchH;
    const archH = parchY - cardY;

    // Tapping any non-slot area on the stained-glass arch acts like tapping the center star (returns to Overview!)
    hits.add(cardX, cardY, cardW, archH, () => {
      if (this.showSetStatusModal) {
        soundFX.playClick();
        this.showSetStatusModal = false;
        return;
      }
      if (this.showMatrixInfo) {
        soundFX.playClick();
        this.showMatrixInfo = false;
        return;
      }
      if (this.selectedNodeId !== null) {
        soundFX.playClick();
        this.selectedNodeId = null;
        this.matrixSubTab = 'stats';
      }
    });

    // 1. Stained-Glass Sacred Tree Arch Artwork (Screenshot 1 + Game Style hybrid!)
    if (archImg && archImg.width && archImg.height) {
      drawCoverImage(ctx, archImg, cardX, cardY, cardW, archH + 22, 1.0);
    } else {
      const bgGrad = ctx.createLinearGradient(0, cardY, 0, parchY);
      bgGrad.addColorStop(0, '#3a220e');
      bgGrad.addColorStop(0.55, '#8c561e');
      bgGrad.addColorStop(1, '#2a1809');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(cardX, cardY, cardW, archH);
    }

    // Soft top & bottom gradient scrims so header, base text, and node labels read razor-sharp
    const topScrim = ctx.createLinearGradient(0, cardY, 0, cardY + 62);
    topScrim.addColorStop(0, 'rgba(20, 11, 4, 0.86)');
    topScrim.addColorStop(1, 'rgba(20, 11, 4, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(cardX, cardY, cardW, 62);

    const botScrim = ctx.createLinearGradient(0, parchY - 72, 0, parchY);
    botScrim.addColorStop(0, 'rgba(20, 11, 4, 0)');
    botScrim.addColorStop(0.45, 'rgba(24, 14, 6, 0.72)');
    botScrim.addColorStop(1, 'rgba(24, 14, 6, 0.94)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(cardX, parchY - 72, cardW, 72);

    // 2. Triangle Constellation Stage + Rotating Golden Astrolabe Ring (Screenshot 2 fused in!)
    const triX = cardX + cardW * 0.10;
    const triW = cardW * 0.80;
    const triY = cardY + (guideStep > 0 ? 106 : 62);
    const triH = Math.max(210, parchY - 58 - triY);
    const triCx = triX + triW * CONSTELLATION_CENTER_STAR.nx;
    const triCy = triY + triH * CONSTELLATION_CENTER_STAR.ny;

    // Gentle dark amber circular halo behind the astrolabe so glowing runes pop against golden glass!
    const auraR = Math.max(triW, triH) * 0.56;
    const backVig = ctx.createRadialGradient(triCx, triCy, auraR * 0.12, triCx, triCy, auraR);
    backVig.addColorStop(0, 'rgba(34, 18, 6, 0.52)');
    backVig.addColorStop(0.65, 'rgba(34, 18, 6, 0.28)');
    backVig.addColorStop(1, 'rgba(34, 18, 6, 0)');
    ctx.fillStyle = backVig;
    ctx.beginPath();
    ctx.arc(triCx, triCy, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Softly rotating golden astrolabe rune mandala (additive blend over stained glass!)
    if (mandalaImg && mandalaImg.width && mandalaImg.height) {
      const mSz = Math.min(cardW * 0.94, triH * 1.18);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.34;
      ctx.translate(triCx, triCy);
      ctx.rotate(this.animTime * 0.06);
      ctx.drawImage(mandalaImg, -mSz / 2, -mSz / 2, mSz, mSz);
      ctx.restore();
    }

    // Compute pixel coordinates for all 9 constellation nodes
    const nodePos = {};
    const nodeRects = [];
    RUNE_CONSTELLATION_NODES.forEach((n) => {
      const cx = Math.round(triX + n.nx * triW);
      const cy = Math.round(triY + n.ny * triH);
      const r = n.kind === 'major' ? Math.min(25, Math.max(20, Math.round(triH * 0.088))) : Math.min(18, Math.max(15, Math.round(triH * 0.064)));
      nodePos[n.id] = { cx, cy, r, node: n };
      nodeRects.push({ node: n, cx, cy, r, hitR: r + 18 });
    });
    this.constellationNodeRects = nodeRects;

    // Draw Energy Edges connecting the 9 nodes (linked directly to Core Set activation!)
    const coreSets = matrix.coreSets || {};
    const centerStarSet = matrix.centerStarSet || { key: 'none', name: '星坛待启', shortName: '待启', haloColor: '#facc15', starFill: '#fef08a', starStroke: '#7c4314', coreFill: '#ffffff', summary: '点亮任意圣核 + 2颗邻位灵珠激活套装' };
    CONSTELLATION_EDGES.forEach(([aId, bId], edgeIdx) => {
      const a = nodePos[aId];
      const b = nodePos[bId];
      if (!a || !b) return;
      const eA = nodeMap[aId];
      const eB = nodeMap[bId];
      const bothLit = Boolean(eA && eB);
      const oneLit = Boolean(eA || eB);
      // Detect whether this edge powers an active Core Set or links two active Cores
      let setEdgeColor = null;
      let isFullSetEdge = false;
      const aSet = coreSets[aId];
      const bSet = coreSets[bId];
      if (aSet && aSet.active && aSet.def.neighbors.includes(bId) && eB) {
        setEdgeColor = aSet.def.edgeColor;
        isFullSetEdge = aSet.tier === 2;
      } else if (bSet && bSet.active && bSet.def.neighbors.includes(aId) && eA) {
        setEdgeColor = bSet.def.edgeColor;
        isFullSetEdge = bSet.tier === 2;
      } else if (aSet && bSet && aSet.active && bSet.active) {
        setEdgeColor = centerStarSet.haloColor;
        isFullSetEdge = aSet.tier === 2 && bSet.tier === 2;
      }
      const sameColor = bothLit && eA.rune.color === eB.rune.color;
      const beamColor = setEdgeColor
        ? setEdgeColor
        : sameColor
          ? ALTAR_COLOR_META[eA.rune.color].color
          : bothLit
            ? '#fde047'
            : '#f5d07a';

      ctx.save();
      if (bothLit) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = beamColor;
        ctx.globalAlpha = setEdgeColor ? (isFullSetEdge ? 0.56 : 0.44) : 0.34;
        ctx.lineWidth = setEdgeColor ? (isFullSetEdge ? 8.2 : 7.0) : 6.0;
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();

        ctx.globalAlpha = 0.96;
        ctx.lineWidth = setEdgeColor ? 2.7 : 2.2;
        ctx.strokeStyle = '#fffbeb';
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();

        // Travelling light pulse along energized constellation edge
        const speed = isFullSetEdge ? 0.85 : setEdgeColor ? 0.68 : 0.50;
        const t = (this.animTime * speed + edgeIdx * 0.17) % 1;
        const px = a.cx + (b.cx - a.cx) * t;
        const py = a.cy + (b.cy - a.cy) * t;
        ctx.fillStyle = beamColor;
        ctx.beginPath();
        ctx.arc(px, py, setEdgeColor ? 3.8 : 3.0, 0, Math.PI * 2);
        ctx.fill();
        if (isFullSetEdge) {
          const t2 = (t + 0.5) % 1;
          ctx.beginPath();
          ctx.arc(a.cx + (b.cx - a.cx) * t2, a.cy + (b.cy - a.cy) * t2, 3.0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.strokeStyle = oneLit ? 'rgba(253, 224, 71, 0.58)' : 'rgba(245, 208, 122, 0.34)';
        ctx.lineWidth = oneLit ? 1.8 : 1.3;
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Center 8-Pointed Sacred Star — transforms color, halo & bonus tag based on activated Core Sets!
    const totalLv = Object.values(nodeMap).reduce((sum, it) => sum + (it.rune.level || 1), 0);
    const starSelected = this.selectedNodeId === null;
    const starPulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.2);
    const isAllActive = centerStarSet.key === 'all';
    const dynamicHaloColor = isAllActive
      ? ['#fde047', '#f472b6', '#38bdf8'][Math.floor(this.animTime * 1.4) % 3]
      : centerStarSet.haloColor;
    const hasAnySet = centerStarSet.key !== 'none';

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const haloR = (hasAnySet ? 40 : 33) + starPulse * (isAllActive ? 11 : 8);
    const sGlow = ctx.createRadialGradient(triCx, triCy, 3, triCx, triCy, haloR);
    sGlow.addColorStop(0, 'rgba(255, 255, 240, 0.96)');
    sGlow.addColorStop(0.42, dynamicHaloColor);
    sGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = hasAnySet ? 0.82 : 0.62;
    ctx.fillStyle = sGlow;
    ctx.beginPath();
    ctx.arc(triCx, triCy, haloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (starSelected || hasAnySet) {
      ctx.save();
      ctx.strokeStyle = hasAnySet ? centerStarSet.starFill : '#fef08a';
      ctx.lineWidth = hasAnySet ? 2.2 : 1.8;
      if (starSelected) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(triCx, triCy, 24 + starPulse * 2.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawEightPointStar(ctx, triCx, triCy, hasAnySet ? 21 : 19, hasAnySet ? 12.5 : 11.5, centerStarSet.starFill, centerStarSet.starStroke);
    drawEightPointStar(ctx, triCx, triCy, 11.5, 7, centerStarSet.coreFill, null);

    // Compact level + active Central Set plaque right below center star!
    const lvTag = hasAnySet ? `${totalLv}级·${centerStarSet.shortName}` : `${totalLv}级`;
    ctx.font = `900 9px ${FONT_STACK}`;
    const tagW = Math.max(38, Math.round(ctx.measureText(lvTag).width + 14));
    ctx.fillStyle = hasAnySet ? 'rgba(32, 18, 8, 0.94)' : 'rgba(28, 17, 8, 0.90)';
    ctx.strokeStyle = starSelected ? '#fde047' : hasAnySet ? centerStarSet.haloColor : '#d4a346';
    ctx.lineWidth = hasAnySet ? 1.7 : 1.4;
    ctx.beginPath();
    ctx.roundRect(triCx - tagW / 2, triCy + 17, tagW, 16, 6);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, lvTag, triCx, triCy + 25, {
      font: `900 9px ${FONT_STACK}`,
      fill: hasAnySet ? centerStarSet.starFill : '#fef3c7',
      stroke: '#120a04',
      lineWidth: 2,
    });
    hits.add(triCx - 28, triCy - 24, 56, 58, () => {
      if (this.selectedNodeId !== null) {
        soundFX.playClick();
        this.selectedNodeId = null;
        this.matrixSubTab = 'stats';
      }
    });

    // Draw the 9 Constellation Nodes (3 Major Glowing Shield Cores + 6 Outer Circular Runes)
    const dragInfo = this.dragRune && this.dragRune.active ? this.dragRune : null;
    RUNE_CONSTELLATION_NODES.forEach((n) => {
      const { cx, cy, r } = nodePos[n.id];
      const entry = nodeMap[n.id];
      const rune = entry ? entry.rune : null;
      const isSel = this.selectedNodeId === n.id;
      const isHover = dragInfo && dragInfo.hoverNodeId === n.id;
      const unlocked = Boolean(rune) || isAltarNodeUnlocked(n, this.save);
      const colorKey = rune ? rune.color : n.colorHint;
      const colMeta = ALTAR_COLOR_META[colorKey] || ALTAR_COLOR_META.gold;
      const runeSetDef = rune ? getRuneSetDefFromItem(rune) : null;
      const runeAccent = runeSetDef ? runeSetDef.accent : colMeta.color;
      const runeIcon = runeSetDef ? runeSetDef.icon : getRuneColorIcon(colorKey);
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.5 + n.nx * 5 + n.ny * 3);
      const cSet = n.kind === 'major' ? coreSets[n.id] : null;
      const setActive = Boolean(cSet && cSet.active);
      const setFull = Boolean(cSet && cSet.tier === 2);

      // Colored ambient halo behind lit / hovered / selected / set-activated node
      if (rune || isSel || isHover || setActive || (guideStep === 4 && !rune && unlocked && n.id === this.selectedNodeId)) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gr = r * (isHover ? 2.25 : setFull ? 2.4 : setActive ? 2.15 : rune ? 1.95 : 1.7);
        const halo = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, gr);
        const colHex = isHover ? '#4ade80' : setActive ? cSet.def.edgeColor : rune ? runeAccent : '#fde047';
        halo.addColorStop(0, colHex);
        halo.addColorStop(0.5, setActive ? `${cSet.def.glowColor}88` : rune ? `${runeAccent}66` : 'rgba(253, 224, 71, 0.25)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = setFull ? 0.78 + pulse * 0.18 : setActive ? 0.68 + pulse * 0.16 : rune ? 0.60 + pulse * 0.16 : 0.48 + pulse * 0.20;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, gr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (n.kind === 'major') {
        // Set Active Crown Ring behind shield core
        if (setActive) {
          ctx.save();
          ctx.strokeStyle = setFull ? '#fef08a' : cSet.def.glowColor;
          ctx.lineWidth = setFull ? 2.4 : 1.6;
          if (!setFull) ctx.setLineDash([5, 3]);
          ctx.beginPath();
          ctx.arc(cx, cy, r + 5 + pulse * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        // Major Glowing Shield / Crest Core
        const fillCol = rune
          ? '#2c180a'
          : unlocked
            ? 'rgba(38, 24, 12, 0.86)'
            : 'rgba(24, 24, 34, 0.82)';
        const strokeCol = isHover
          ? '#4ade80'
          : isSel
            ? '#fef08a'
            : setFull
              ? '#fef08a'
              : setActive
                ? cSet.def.edgeColor
                : rune
                  ? runeAccent
                  : '#c9a155';
        drawShieldFrame(ctx, cx, cy, r, fillCol, strokeCol, isSel || isHover || setActive ? 3.2 : 2.3);
        drawShieldFrame(
          ctx,
          cx,
          cy,
          r * 0.78,
          setActive ? `${cSet.def.edgeColor}48` : rune ? `${runeAccent}38` : 'rgba(255, 245, 220, 0.08)',
          setFull ? '#fef08a' : rune ? '#fef3c7' : 'rgba(217, 169, 108, 0.42)',
          1.2
        );
        if (rune || unlocked) {
          drawVectorIcon(ctx, rune ? runeIcon : 'plus', cx, cy - 1, r * 0.72, rune ? runeAccent : '#fde68a', 2.4);
        } else {
          drawVectorIcon(ctx, 'lock', cx, cy - 5, r * 0.48, '#cbd5e1', 2.1);
          drawOutlinedText(ctx, `${n.reqStage}关`, cx, cy + 7, {
            font: `900 8px ${FONT_NUM}`,
            fill: '#e2e8f0',
            stroke: '#0f172a',
            lineWidth: 1.9,
          });
        }

        // 3 Iconic Socket Pips directly under each Major Core — diamond glint when neighbor shares the EXACT same named set!
        const pipNeighbors = n.neighbors || [];
        const matchedPipIds = (cSet && cSet.matchedPipIds) || [];
        const pipColor = cSet ? cSet.def.glowColor : runeAccent;
        for (let pi = 0; pi < 3; pi++) {
          const px = cx + (pi - 1) * 10;
          const py = cy + r + 5;
          const neighborId = pipNeighbors[pi];
          const pipLit = Boolean(neighborId && nodeMap[neighborId]);
          const pipMatched = pipLit && matchedPipIds.includes(neighborId);
          if (pipMatched) {
            drawDiamondBtn(ctx, px, py, 4.9, {
              fill: runeAccent,
              stroke: '#fef08a',
              strokeWidth: 1.5,
            });
          } else {
            const nSetDef = pipLit ? getRuneSetDefFromItem(nodeMap[neighborId].rune) : null;
            ctx.fillStyle = pipLit ? (nSetDef ? nSetDef.accent : pipColor) : 'rgba(30, 22, 16, 0.86)';
            ctx.strokeStyle = pipLit ? (setFull ? '#fef08a' : '#fffbeb') : '#a88a54';
            ctx.lineWidth = pipLit ? 1.5 : 1.1;
            ctx.beginPath();
            ctx.arc(px, py, pipLit ? 3.8 : 3.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      } else {
        // Minor Circular Rune Medallion
        ctx.fillStyle = rune
          ? '#26170b'
          : unlocked
            ? 'rgba(34, 22, 12, 0.84)'
            : 'rgba(22, 26, 36, 0.84)';
        ctx.strokeStyle = isHover
          ? '#4ade80'
          : isSel
            ? '#fef08a'
            : rune
              ? runeAccent
              : unlocked
                ? '#d4a652'
                : '#64748b';
        ctx.lineWidth = isSel || isHover ? 3 : 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner medallion bezel
        ctx.strokeStyle = rune ? 'rgba(255, 251, 235, 0.65)' : 'rgba(217, 169, 108, 0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 3.5, 0, Math.PI * 2);
        ctx.stroke();

        if (rune) {
          drawVectorIcon(ctx, runeIcon, cx, cy, r * 0.88, runeAccent, 2.2);
        } else if (!unlocked) {
          drawOutlinedText(ctx, `${n.reqStage}关`, cx, cy, {
            font: `900 8px ${FONT_NUM}`,
            fill: '#e2e8f0',
            stroke: '#0f172a',
            lineWidth: 2,
          });
        } else {
          drawVectorIcon(ctx, 'plus', cx, cy, r * 0.68, '#fde68a', 2.2);
        }
      }

      // Level pill tucked neatly at upper-right rim when occupied
      if (rune) {
        const bx = cx + r * 0.72;
        const by = cy - r * 0.68;
        ctx.fillStyle = '#1b1108';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx - 11, by - 7, 22, 14, 5);
        ctx.fill();
        ctx.stroke();
        drawOutlinedText(ctx, `L${rune.level || 1}`, bx, by, {
          font: `900 8px ${FONT_NUM}`,
          fill: '#fef08a',
          stroke: '#120a04',
          lineWidth: 1.5,
        });
      }

      // Crisp Dark-Bronze Floating Node Label Plaque (shows set short name when inlaid!)
      const lbl = rune && runeSetDef ? `${runeSetDef.shortName}·${rune.name.slice(-2)}` : rune ? rune.name.slice(0, 4) : n.name;
      ctx.font = `800 8.6px ${FONT_STACK}`;
      const lw = Math.min(78, Math.max(46, Math.round(ctx.measureText(lbl).width + 12)));
      const lh = 16;
      const lx = Math.round(cx - lw / 2);
      const ly = n.kind === 'major' ? cy + r + 11 : cy + r + 4;
      ctx.fillStyle = isSel ? 'rgba(66, 38, 12, 0.96)' : 'rgba(22, 14, 8, 0.88)';
      ctx.strokeStyle = isSel ? '#fde047' : rune ? runeAccent : 'rgba(217, 169, 108, 0.62)';
      ctx.lineWidth = isSel ? 1.5 : 1.1;
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, lh, 5);
      ctx.fill();
      ctx.stroke();
      drawOutlinedText(ctx, lbl, cx, ly + lh / 2, {
        font: `800 8.4px ${FONT_STACK}`,
        fill: rune ? '#fffbeb' : unlocked ? '#f5e1b8' : '#cbd5e1',
        stroke: '#100904',
        lineWidth: 1.8,
        maxWidth: lw - 6,
      });

      // Interaction: drag inlaid rune off/onto another node OR tap to select!
      if (rune) {
        hits.addDrag(cx - r - 6, cy - r - 6, (r + 6) * 2, (r + 6) * 2, {
          onStart: (pt) => {
            this.selectedNodeId = n.id;
            this.selectedRuneId = rune.id;
            this._beginRuneDrag(rune, 'node', 0, pt);
          },
          onMove: (pt, dist) => this._moveRuneDrag(pt, dist),
          onEnd: (pt, moved) => {
            if (!moved) {
              this.dragRune = null;
              soundFX.playClick();
              this.selectedNodeId = n.id;
              this.selectedRuneId = rune.id;
              this.matrixSubTab = 'stats';
              return;
            }
            this._endRuneDrag(pt, moved);
          },
        });
      } else {
        hits.add(cx - r - 8, cy - r - 8, (r + 8) * 2, (r + 8) * 2 + 14, () => {
          soundFX.playClick();
          if (!unlocked) {
            this.showToast(`需通关主线第 ${n.reqStage} 关解锁「${n.name}」`);
            return;
          }
          this.selectedNodeId = n.id;
          this.matrixSubTab = 'inlay';
        });
      }
    });

    // 3. Lower Arch Flavor Prompt + Compact Resource Counter Row (Screenshot 1!)
    const flavorText = selRune
      ? `${selRune.name} · ${ALTAR_AFFIX_META[selRune.affixType]?.format(selRune.affixValue) || '点亮圣坛共鸣'}`
      : selNode
        ? selNode.kind === 'major' && coreSets[selNode.id]
          ? `${coreSets[selNode.id].def.name} · 镶嵌核心并点亮邻位灵珠激活套装`
          : (() => {
              const pSets = Object.values(coreSets)
                .filter((cs) => cs.def.neighbors.includes(selNode.id))
                .map((cs) => cs.def.shortName);
              return pSets.length > 0
                ? `${selNode.name} · 属于「${pSets.join('/')}」灵珠位`
                : `${selNode.name} · 点击或拖拽下方符文即可镶嵌`;
            })()
        : centerStarSet.key !== 'none'
          ? `✦ 中枢「${centerStarSet.name}」已启 · ${centerStarSet.summary}`
          : '点亮圣核与邻位灵珠激活套装，组合点亮中央圣星';
    drawOutlinedText(ctx, flavorText, centerX, parchY - 36, {
      font: `800 10px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#160c05',
      lineWidth: 2.2,
      maxWidth: cardW - 28,
    });

    const resItems = [
      { kind: 'red', text: `${shards.red || 0}`, color: '#fca5a5' },
      { kind: 'blue', text: `${shards.blue || 0}`, color: '#7dd3fc' },
      { kind: 'gold', text: `${shards.gold || 0}`, color: '#fde047' },
      { kind: 'dust', text: `${dust}`, color: '#e9d5ff' },
      { kind: 'core', text: `${cores}`, color: '#5eead4' },
    ];
    drawIconValueRow(ctx, resItems, centerX, parchY - 14, {
      iconSz: 14,
      gap: 10,
      fontSize: 10,
    });

    // 4. Warm Sunlit Ivory Parchment Attribute Panel (Screenshot 1 exact parchment aesthetic!)
    const pGrad = ctx.createLinearGradient(0, parchY, 0, parchY + parchH);
    pGrad.addColorStop(0, '#f3e5c3');
    pGrad.addColorStop(1, '#dfc896');
    ctx.fillStyle = pGrad;
    ctx.fillRect(cardX, parchY, cardW, parchH);

    // Antique gold divider bars top & bottom of parchment
    ctx.fillStyle = '#8b5e2a';
    ctx.fillRect(cardX, parchY, cardW, 3);
    ctx.fillStyle = '#f5d07a';
    ctx.fillRect(cardX, parchY + 3, cardW, 1.4);
    ctx.fillStyle = '#8b5e2a';
    ctx.fillRect(cardX, parchY + parchH - 2, cardW, 2);

    const equipCount = Object.keys(nodeMap).length;
    if (!selNode) {
      // Overview Mode: Central Star Set Header + Top-right Set Status Button + Clean 2×2 Attributes
      const activeCount = (matrix.activeSetKeys || []).length;
      const ribW = Math.min(cardW - 152, 224);
      const ribX = Math.round(centerX - ribW / 2);
      ctx.fillStyle = activeCount > 0 ? 'rgba(120, 62, 18, 0.24)' : 'rgba(139, 94, 42, 0.18)';
      ctx.beginPath();
      ctx.roundRect(ribX, parchY + 10, ribW, 22, 11);
      ctx.fill();
      drawDiamondBtn(ctx, ribX + 10, parchY + 21, 4.5, { fill: activeCount > 0 ? centerStarSet.haloColor : '#b47b34', stroke: '#fef08a', strokeWidth: 1 });
      drawDiamondBtn(ctx, ribX + ribW - 10, parchY + 21, 4.5, { fill: activeCount > 0 ? centerStarSet.haloColor : '#b47b34', stroke: '#fef08a', strokeWidth: 1 });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#4a2b10';
      const ribTitle = activeCount > 0
        ? `${centerStarSet.name} · ${activeCount}/3核激活`
        : '所有英雄属性加成';
      ctx.fillText(ribTitle, centerX, parchY + 21.5, ribW - 28);

      // Top-right Set Status Expand Button inside Parchment Card
      const sbW = 54;
      const sbH = 22;
      const sbX = cardX + cardW - sbW - 12;
      const sbY = parchY + 10;
      const hasAnyActiveSet = activeCount > 0 || (matrix.activeNamedSets || []).length > 0;
      drawAltarCrystalPill(ctx, sbX, sbY, sbW, sbH, {
        radius: 7,
        tone: this.showSetStatusModal ? 'gold' : hasAnyActiveSet ? 'amber' : 'bronze',
      });
      drawOutlinedText(ctx, '套装', sbX + sbW / 2 - (hasAnyActiveSet ? 3 : 0), sbY + sbH / 2 + 0.5, {
        font: `900 9.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#241407',
        lineWidth: 2,
      });
      if (hasAnyActiveSet) {
        ctx.save();
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sbX + sbW - 9, sbY + sbH / 2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      hits.add(sbX - 2, sbY - 2, sbW + 4, sbH + 4, () => {
        soundFX.playClick();
        this.showMatrixInfo = false;
        this.showSetStatusModal = !this.showSetStatusModal;
      });

      // Clean, spacious 2×2 tabular readout
      const rows = [
        [
          { label: '伤害加成', val: `+${matrix.dmgPct}%`, col: '#b91c1c' },
          { label: '破盾伤害', val: `+${matrix.shieldDmgPct}%`, col: '#b45309' },
        ],
        [
          { label: '暴击概率', val: `+${matrix.critPct || 0}%`, col: '#7c2d12' },
          { label: '防线生命', val: `+${matrix.maxHp}`, col: '#1d4ed8' },
        ],
      ];
      rows.forEach((pair, ri) => {
        pair.forEach((st, ci) => {
          const sx = cardX + 24 + ci * (cardW / 2 - 14);
          const sy = parchY + 54 + ri * 28;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = `800 11px ${FONT_STACK}`;
          ctx.fillStyle = '#6b451c';
          ctx.fillText(st.label, sx, sy);
          ctx.textAlign = 'right';
          ctx.font = `900 12.8px ${FONT_NUM}`;
          ctx.fillStyle = st.col;
          ctx.fillText(st.val, sx + (cardW / 2 - 42), sy);
        });
      });

      ctx.textAlign = 'center';
      ctx.font = `800 9.1px ${FONT_STACK}`;
      ctx.fillStyle = activeCount > 0 || (matrix.activeNamedSets || []).length > 0 ? '#92400e' : '#785028';
      const namedActiveTxt = (matrix.activeNamedSets || [])
        .slice(0, 2)
        .map((ns) => `${ns.def.shortName}${ns.tier}件`)
        .join(' · ');
      const bottomHint = activeCount > 0
        ? `中枢「${centerStarSet.name}」：${centerStarSet.summary}`
        : namedActiveTxt
          ? `已激活套装：${namedActiveTxt} · 同色亦可凑不同套`
          : `已镶嵌 ${equipCount}/9 · 同色符文亦有不同套装(2/4件)`;
      ctx.fillText(bottomHint, centerX, parchY + 116, cardW - 22);
    } else {
      // Selected Node Mode (shows compact tab bar + either Rune Stats or Inlay Bag!)
      const showInlay = !selRune || this.matrixSubTab === 'inlay';
      const headY = parchY + 18;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = '#4a2b10';
      const headLabel = selRune
        ? `${selNode.name} · ${selRune.name} L${selRune.level || 1} ${selRune.stars || 1}★`
        : `${selNode.name} · 待镶嵌`;
      ctx.fillText(headLabel, cardX + 14, headY, cardW - 180);

      // Compact inline action pills on right edge of parchment header
      const actions = [];
      if (selRune) {
        actions.push({
          label: showInlay ? '属性' : '更换',
          tone: 'amber',
          fn: () => {
            soundFX.playClick();
            this.matrixSubTab = showInlay ? 'stats' : 'inlay';
          },
        });
        const stars = Math.max(1, selRune.stars || 1);
        const dupeFodder = runes.find((r) => r.id !== selRune.id && r.color === selRune.color && !placements.some((p) => p.runeId === r.id));
        const starDustCost = 25 * stars;
        const starCoreCost = stars >= 3 ? 2 : 1;
        const canStarUp = stars < 5 && dust >= starDustCost && (Boolean(dupeFodder) || cores >= starCoreCost);
        actions.push({
          label: '升星',
          tone: canStarUp ? 'emerald' : 'slate',
          fn: () => {
            if (stars >= 5) return this.showToast('已达满星 5★');
            if (!canStarUp) return this.showToast(`升星需同色闲置符文或${starCoreCost}古石 + ${starDustCost}粉尘`);
            soundFX.playChestUnlock?.() || soundFX.playClick();
            this._emitSparks(21, 66, '#fde047', 12);
            this.onUpdateSave((prev) => ({
              ...prev,
              altarDust: Math.max(0, (prev.altarDust || 0) - starDustCost),
              altarCores: dupeFodder ? prev.altarCores || 0 : Math.max(0, (prev.altarCores || 0) - starCoreCost),
              altarRunes: (prev.altarRunes || [])
                .filter((r) => !dupeFodder || r.id !== dupeFodder.id)
                .map((r) => (r.id === selRune.id ? { ...r, stars: Math.min(5, (r.stars || 1) + 1) } : r)),
            }));
            this.showToast(`「${selRune.name}」晋升至 ${stars + 1}★！`);
          },
        });
        const canReforge = (shards[selRune.color] || 0) >= 8 && dust >= 20;
        actions.push({
          label: '洗炼',
          tone: canReforge ? 'blue' : 'slate',
          fn: () => {
            if (!canReforge) return this.showToast(`洗炼需同色碎片8 + 粉尘20`);
            soundFX.playUpgrade?.() || soundFX.playClick();
            const nextAffix = rollAltarAffix(selRune.rarity);
            this.onUpdateSave((prev) => {
              const ps = prev.altarShards || { red: 0, blue: 0, gold: 0 };
              return {
                ...prev,
                altarDust: Math.max(0, (prev.altarDust || 0) - 20),
                altarShards: { ...ps, [selRune.color]: Math.max(0, (ps[selRune.color] || 0) - 8) },
                altarRunes: (prev.altarRunes || []).map((r) =>
                  r.id === selRune.id ? { ...r, ...nextAffix } : r
                ),
              };
            });
            this.showToast(`新词条：${ALTAR_AFFIX_META[nextAffix.affixType].format(nextAffix.affixValue)}`);
          },
        });
        actions.push({
          label: '卸下',
          tone: 'rose',
          fn: () => {
            soundFX.playClick();
            this.onUpdateSave((prev) => ({
              ...prev,
              altarPlacements: (prev.altarPlacements || []).filter((p) => p.runeId !== selRune.id),
            }));
            this.matrixSubTab = 'inlay';
            this.showToast(`已卸下「${selRune.name}」`);
          },
        });
      }
      let ax = cardX + cardW - 12;
      for (let ai = actions.length - 1; ai >= 0; ai--) {
        const act = actions[ai];
        const aw = 39;
        ax -= aw;
        const ay = parchY + 8;
        drawAltarCrystalPill(ctx, ax, ay, aw, 21, {
          radius: 6,
          tone: act.tone,
          disabled: act.tone === 'slate',
        });
        drawOutlinedText(ctx, act.label, ax + aw / 2, ay + 10.5, {
          font: `900 9px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#1f160a',
          lineWidth: 1.8,
        });
        hits.add(ax - 1, ay - 2, aw + 2, 25, act.fn);
        ax -= 4;
      }

      if (showInlay) {
        // Inline Paged Rune Tray inside parchment panel (tap OR drag straight onto constellation nodes!)
        const trayY = parchY + 36;
        const trayH = 74;
        if (runes.length === 0) {
          ctx.textAlign = 'center';
          ctx.font = `800 10.5px ${FONT_STACK}`;
          ctx.fillStyle = '#6b451c';
          ctx.fillText('暂无符文，请前往「符文铸炉」打造！', centerX, trayY + trayH / 2);
        } else {
          const perPage = 3;
          const totalPages = Math.max(1, Math.ceil(runes.length / perPage));
          this.bagPage = Math.max(0, Math.min(totalPages - 1, this.bagPage));

          const navW = 24;
          const prevX = cardX + 8;
          const nextX = cardX + cardW - navW - 8;
          drawOutlinedText(ctx, '‹', prevX + navW / 2, trayY + trayH / 2, {
            font: `900 24px ${FONT_STACK}`,
            fill: totalPages > 1 ? '#7c4314' : '#a8a29e',
            stroke: '#fffbeb',
            lineWidth: 2,
          });
          if (totalPages > 1) {
            hits.add(prevX, trayY, navW, trayH, () => {
              soundFX.playClick();
              this.bagPage = (this.bagPage - 1 + totalPages) % totalPages;
            });
          }

          drawOutlinedText(ctx, '›', nextX + navW / 2, trayY + trayH / 2, {
            font: `900 24px ${FONT_STACK}`,
            fill: totalPages > 1 ? '#7c4314' : '#a8a29e',
            stroke: '#fffbeb',
            lineWidth: 2,
          });
          if (totalPages > 1) {
            hits.add(nextX, trayY, navW, trayH, () => {
              soundFX.playClick();
              this.bagPage = (this.bagPage + 1) % totalPages;
            });
          }

          const cardsX = prevX + navW + 4;
          const cGap = 6;
          const rCardW = (nextX - cardsX - 4 - cGap * (perPage - 1)) / perPage;
          const rCardH = 74;
          const slice = runes.slice(this.bagPage * perPage, (this.bagPage + 1) * perPage);
          this._guideTargets.belt_rune = null;

          slice.forEach((r, idx) => {
            const rx = cardsX + idx * (rCardW + cGap);
            const ry = trayY + 6;
            const placedHere = selRune && selRune.id === r.id;
            const placedAnywhere = placements.some((p) => p.runeId === r.id);
            const rar = getRarityColors(r.rarity);
            const rSetDef = getRuneSetDefFromItem(r);

            ctx.fillStyle = placedHere ? '#fef3c7' : '#fffaf0';
            ctx.strokeStyle = placedHere ? '#d97706' : placedAnywhere ? '#16a34a' : (rSetDef ? rSetDef.accent : '#bfa065');
            ctx.lineWidth = placedHere ? 2.2 : 1.5;
            ctx.beginPath();
            ctx.roundRect(rx, ry, rCardW, rCardH, 9);
            ctx.fill();
            ctx.stroke();

            // Medallion swatch with set icon & accent ring
            drawAltarMedallion(ctx, r.color, rx + 18, ry + 26, 12.5, {
              setId: rSetDef ? rSetDef.id : null,
              lineWidth: 1.7,
              iconScale: 0.9,
            });

            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.font = `900 9.6px ${FONT_STACK}`;
            ctx.fillStyle = rar.badge || '#3a200d';
            ctx.fillText(r.name.slice(0, 4), rx + 34, ry + 21, rCardW - 38);
            ctx.font = `800 8.5px ${FONT_NUM}`;
            ctx.fillStyle = placedAnywhere ? '#15803d' : '#6b451c';
            ctx.fillText(
              placedAnywhere ? `L${r.level || 1} 已嵌` : `L${r.level || 1} ${r.stars || 1}★`,
              rx + 34,
              ry + 35,
              rCardW - 38
            );
            // Colored named-set badge right on every tray card!
            if (rSetDef) {
              drawAltarSetBadge(ctx, rSetDef, rx + 7, ry + 48, 15, {
                label: rSetDef.shortName,
                fontSize: 7.8,
              });
            }
            ctx.font = `800 7.8px ${FONT_STACK}`;
            ctx.fillStyle = '#92400e';
            ctx.textAlign = 'right';
            ctx.fillText(placedHere ? '当前' : '镶嵌', rx + rCardW - 6, ry + 58, rCardW - 40);
            ctx.textAlign = 'left';

            if (!placedAnywhere && !this._guideTargets.belt_rune) {
              this._guideTargets.belt_rune = { x: rx, y: ry, w: rCardW, h: rCardH };
            }
            hits.addDrag(rx, ry, rCardW, rCardH, {
              onStart: (pt) => this._beginRuneDrag(r, 'tray', 0, pt),
              onMove: (pt, dist) => this._moveRuneDrag(pt, dist),
              onEnd: (pt, moved) => this._endRuneDrag(pt, moved),
            });
          });
        }
      } else {
        // Occupied Rune Stats Readout inside Parchment Panel
        const lvMult = 1 + Math.max(0, (selRune.level || 1) - 1) * 0.22;
        const starMult = 1 + Math.max(0, (selRune.stars || 1) - 1) * 0.22;
        const totM = lvMult * starMult;
        const affixTxt = ALTAR_AFFIX_META[selRune.affixType]?.format(selRune.affixValue) || '无副词条';
        const nodeStats = [
          [
            { label: '伤害加成', val: `+${Math.round(selRune.dmgPct * totM)}%`, col: '#b91c1c' },
            { label: '破盾伤害', val: `+${Math.round(selRune.shieldDmgPct * totM)}%`, col: '#b45309' },
          ],
          [
            { label: '生命提升', val: `+${Math.round(selRune.maxHp * totM)}`, col: '#1d4ed8' },
            { label: '暴击概率', val: `+${Math.round(selRune.critPct * totM)}%`, col: '#7c2d12' },
          ],
        ];
        nodeStats.forEach((pair, ri) => {
          pair.forEach((st, ci) => {
            const sx = cardX + 24 + ci * (cardW / 2 - 14);
            const sy = parchY + 52 + ri * 26;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.font = `800 10.5px ${FONT_STACK}`;
            ctx.fillStyle = '#6b451c';
            ctx.fillText(st.label, sx, sy);
            ctx.textAlign = 'right';
            ctx.font = `900 12px ${FONT_NUM}`;
            ctx.fillStyle = st.col;
            ctx.fillText(st.val, sx + (cardW / 2 - 42), sy);
          });
        });
        ctx.textAlign = 'center';
        ctx.font = `800 9.1px ${FONT_STACK}`;
        const selSetDef = getRuneSetDefFromItem(selRune);
        const selNamedStatus = selSetDef
          ? (matrix.namedSets || []).find((ns) => ns.def.id === selSetDef.id)
          : null;
        if (selSetDef && selNamedStatus) {
          const cnt = selNamedStatus.count;
          const bTxt = selNamedStatus.tier === 4
            ? selSetDef.bonus4.summary
            : selSetDef.bonus2.summary;
          const setBadgeTxt = cnt >= 4
            ? `${selSetDef.name}(${cnt}/4满)：${bTxt}`
            : cnt >= 2
              ? `${selSetDef.name}(${cnt}/4已启)：${bTxt}`
              : `${selSetDef.name}(${cnt}/4)：再嵌${Math.max(1, 2 - cnt)}枚激活 ${bTxt}`;
          ctx.fillStyle = cnt >= 2 ? '#15803d' : '#92400e';
          ctx.fillText(setBadgeTxt, centerX, parchY + 104, cardW - 22);
        }
        let setLine = `附带词条：${affixTxt}`;
        if (selNode.kind === 'major' && coreSets[selNode.id]) {
          const cs = coreSets[selNode.id];
          const b = cs.tier === 2 ? cs.def.tier2 : cs.def.tier1;
          const matchBoost = cs.matchedPipIds && cs.matchedPipIds.length >= 2 ? ' · 同套共鸣+15%' : '';
          setLine = cs.active
            ? `${cs.def.name}(${cs.litPips}/3${cs.tier === 2 ? '圆满' : '启灵'})：${b.summary}${matchBoost}`
            : `${cs.def.name}(${cs.litPips}/3)：再亮${Math.max(1, 2 - cs.litPips)}颗邻珠激活`;
        } else {
          const parentSets = Object.values(coreSets)
            .filter((cs) => cs.def.neighbors.includes(selNode.id))
            .map((cs) => cs.def.shortName);
          if (parentSets.length > 0) {
            setLine = `灵珠归属：${parentSets.join('/')}核 · ${affixTxt}`;
          }
        }
        ctx.fillStyle = '#6b451c';
        ctx.fillText(setLine, centerX, parchY + 123, cardW - 22);
      }
    }

    // 5. Bottom Ornate Action Bar (Screenshot 1: Return Diamond | Glowing Cyan Faceted Upgrade | Shortcut)
    const barGrad = ctx.createLinearGradient(0, bottomBarY, 0, bottomBarY + bottomBarH);
    barGrad.addColorStop(0, '#3a220e');
    barGrad.addColorStop(1, '#1f1208');
    ctx.fillStyle = barGrad;
    ctx.fillRect(cardX, bottomBarY, cardW, bottomBarH);

    // Left Return Diamond Button
    const retCx = cardX + 34;
    const retCy = bottomBarY + bottomBarH / 2;
    drawDiamondBtn(ctx, retCx, retCy, 20, { fill: '#4e2e14', stroke: '#f5d07a', strokeWidth: 2 });
    drawVectorIcon(ctx, 'arrowLeft', retCx, retCy, 15, '#fef3c7', 2.4);
    hits.add(retCx - 24, retCy - 24, 48, 48, () => {
      soundFX.playClick();
      this.activeStation = null;
      this.showMatrixInfo = false;
      this.showSetStatusModal = false;
    });

    // Center Iconic Cyan-Turquoise Faceted Crystal Button (`升级`!)
    const upW = Math.min(182, cardW - 144);
    const upH = 38;
    const upX = Math.round(centerX - upW / 2);
    const upY = Math.round(bottomBarY + (bottomBarH - upH) / 2);

    const unplaced = runes.filter((r) => !placements.some((p) => p.runeId === r.id));
    let upText = '升级';
    let upDisabled = false;
    let upAlert = false;
    let upAmber = false;
    let upAction = () => {};

    if (selRune) {
      const lv = Math.max(1, selRune.level || 1);
      const upCost = 18 * lv;
      if (lv >= 8) {
        upText = '已满级 L8';
        upDisabled = true;
      } else {
        upText = `升级 (${upCost}粉尘)`;
        upDisabled = dust < upCost;
        upAlert = dust >= upCost;
        upAction = () => {
          if (dust < upCost) {
            this.showToast(`粉尘不足（需 ${upCost}）`);
            return;
          }
          soundFX.playUpgrade?.() || soundFX.playClick();
          this._emitSparks(21, 66, '#38bdf8', 12);
          this.onUpdateSave((prev) => ({
            ...prev,
            altarDust: (prev.altarDust || 0) - upCost,
            altarRunes: (prev.altarRunes || []).map((r) =>
              r.id === selRune.id ? { ...r, level: Math.min(8, (r.level || 1) + 1) } : r
            ),
          }));
          this.showToast(`「${selRune.name}」升至 L${lv + 1}`);
          if (this._getGuideStep() === 5 && this._pendingCompleteTimer <= 0) {
            this._pendingCompleteTimer = 0.55;
          }
        };
      }
    } else if (selNode) {
      upAmber = true;
      if (unplaced.length > 0) {
        upText = '镶嵌符文';
        upAlert = true;
        upAction = () => {
          this._inlayRuneAtNode(unplaced[0], selNode);
        };
      } else {
        upText = '去锻造符文';
        upAction = () => {
          soundFX.playClick();
          this.activeStation = 'forge';
        };
      }
    } else {
      if (unplaced.length > 0) {
        upAmber = true;
        upText = '一键镶嵌';
        upAlert = true;
        upAction = () => {
          this._autoPlaceGuideResonance();
        };
      } else if (equipCount > 0) {
        const lowestEntry = Object.values(nodeMap).sort((a, b) => (a.rune.level || 1) - (b.rune.level || 1))[0];
        const lLv = lowestEntry ? Math.max(1, lowestEntry.rune.level || 1) : 1;
        const lCost = 18 * lLv;
        upText = lLv >= 8 ? '全坛满级' : `强化 (${lCost}粉尘)`;
        upDisabled = lLv >= 8 || dust < lCost;
        upAlert = lLv < 8 && dust >= lCost;
        upAction = () => {
          if (lLv >= 8) {
            this.showToast('全坛符文已达满级 L8');
            return;
          }
          if (dust < lCost) {
            this.showToast(`粉尘不足（强化「${lowestEntry.rune.name}」需 ${lCost} 粉尘）`);
            return;
          }
          const hitNode = RUNE_CONSTELLATION_NODES.find((n) => nodeMap[n.id]?.rune.id === lowestEntry.rune.id);
          soundFX.playUpgrade?.() || soundFX.playClick();
          this._emitSparks(21, 66, '#38bdf8', 12);
          this.onUpdateSave((prev) => ({
            ...prev,
            altarDust: (prev.altarDust || 0) - lCost,
            altarRunes: (prev.altarRunes || []).map((r) =>
              r.id === lowestEntry.rune.id ? { ...r, level: Math.min(8, (r.level || 1) + 1) } : r
            ),
          }));
          if (hitNode) {
            this.selectedNodeId = hitNode.id;
            this.selectedRuneId = lowestEntry.rune.id;
            this.matrixSubTab = 'stats';
          }
          this.showToast(`「${lowestEntry.rune.name}」强化至 L${lLv + 1}`);
          if (this._getGuideStep() === 5 && this._pendingCompleteTimer <= 0) {
            this._pendingCompleteTimer = 0.55;
          }
        };
      } else {
        upAmber = true;
        upText = '去铸炉锻造';
        upAction = () => {
          soundFX.playClick();
          this.activeStation = 'forge';
        };
      }
    }

    drawFacetedCyanButton(ctx, upX, upY, upW, upH, {
      disabled: upDisabled,
      alertDot: upAlert,
      amber: upAmber,
    });
    drawOutlinedText(ctx, upText, upX + upW / 2, upY + upH / 2, {
      font: `900 12.5px ${FONT_STACK}`,
      fill: upDisabled ? '#e5e7eb' : '#ffffff',
      stroke: upAmber ? '#78350f' : '#083344',
      lineWidth: 2.6,
    });
    hits.add(upX, upY, upW, upH, upAction);
    this._guideTargets.matrix_upgrade = { x: upX, y: upY, w: upW, h: upH };

    // Right Shortcut Diamond Button (`总览` when node selected, `铸炉` when in overview!)
    const rCx = cardX + cardW - 34;
    const rCy = bottomBarY + bottomBarH / 2;
    drawDiamondBtn(ctx, rCx, rCy, 20, { fill: '#4e2e14', stroke: '#f5d07a', strokeWidth: 2 });
    drawOutlinedText(ctx, selNode ? '总览' : '铸炉', rCx, rCy + 0.5, {
      font: `900 9.5px ${FONT_STACK}`,
      fill: '#fef08a',
      stroke: '#1b1006',
      lineWidth: 2,
    });
    hits.add(rCx - 24, rCy - 24, 48, 48, () => {
      soundFX.playClick();
      if (selNode) {
        this.selectedNodeId = null;
        this.matrixSubTab = 'stats';
      } else {
        this.activeStation = 'forge';
      }
    });

    // 6. Top Header Bar (Centered title + Diamond Info & Diamond Close on Right!)
    const hdrY = cardY + 26;
    drawOutlinedText(ctx, '共鸣圣坛', centerX, hdrY, {
      font: `900 15px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#241407',
      lineWidth: 3.4,
    });

    // Top-right Close Diamond Button
    const closeCx = cardX + cardW - 28;
    const infoCx = closeCx - 38;
    drawDiamondBtn(ctx, closeCx, hdrY, 15, { fill: 'rgba(42, 26, 14, 0.88)', stroke: '#e5b869', strokeWidth: 1.7 });
    drawVectorIcon(ctx, 'close', closeCx, hdrY, 10, '#fef3c7', 2.2);
    hits.add(closeCx - 18, hdrY - 20, 38, 40, () => {
      soundFX.playClick();
      this.activeStation = null;
      this.showMatrixInfo = false;
      this.showSetStatusModal = false;
    });

    // Info Diamond Button (`i`) placed directly to the left of Close
    drawDiamondBtn(ctx, infoCx, hdrY, 15, {
      fill: this.showMatrixInfo ? '#b47b34' : 'rgba(42, 26, 14, 0.88)',
      stroke: '#f5d07a',
      strokeWidth: 1.7,
    });
    drawOutlinedText(ctx, 'i', infoCx, hdrY + 0.5, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1b1006',
      lineWidth: 1.8,
    });
    hits.add(infoCx - 18, hdrY - 20, 36, 40, () => {
      soundFX.playClick();
      this.showSetStatusModal = false;
      this.showMatrixInfo = !this.showMatrixInfo;
    });

    // Info Tooltip Overlay (when `i` is toggled)
    if (this.showMatrixInfo) {
      const iw = Math.min(cardW - 40, 290);
      const ih = 112;
      const ix = Math.round(centerX - iw / 2);
      const iy = cardY + 52;
      ctx.fillStyle = 'rgba(24, 15, 7, 0.94)';
      ctx.strokeStyle = '#f5d07a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(ix, iy, iw, ih, 12);
      ctx.fill();
      ctx.stroke();
      const lines = [
        '共鸣圣坛 · 每色四套与九星共鸣',
        '• 炎:焚天/狂战/赤炎/猎首 · 霜:极寒/神佑/冰心/沧澜',
        '• 雷:圣雷/星曜/雷殛/天辉（同名套2/4件激活独立加成）',
        '• 圣核+2颗邻珠激活核套；同套邻珠≥2再享符文+15%共鸣',
        '• 多核激活将在中央八角星点亮「冰火/雷炎/霜雷/万象」加成',
      ];
      lines.forEach((line, li) => {
        ctx.textAlign = li === 0 ? 'center' : 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `${li === 0 ? '900 11' : '700 9.2'}px ${FONT_STACK}`;
        ctx.fillStyle = li === 0 ? '#fde047' : '#fef3c7';
        ctx.fillText(line, li === 0 ? centerX : ix + 14, iy + 18 + li * 19, iw - 24);
      });
      hits.add(ix, iy, iw, ih, () => {
        soundFX.playClick();
        this.showMatrixInfo = false;
      });
    }

    // Expandable Current Set Status Modal (opened by top-right `套装` button on parchment card)
    if (this.showSetStatusModal) {
      const coreChipIds = ['core_red', 'core_blue', 'core_gold'];
      const activeNamed = (matrix.namedSets || [])
        .filter((ns) => ns.count > 0)
        .sort((a, b) => b.tier - a.tier || b.count - a.count)
        .slice(0, 6);

      ctx.save();
      ctx.fillStyle = 'rgba(16, 10, 4, 0.72)';
      ctx.fillRect(cardX, cardY, cardW, cardH);
      hits.add(cardX, cardY, cardW, cardH, () => {
        soundFX.playClick();
        this.showSetStatusModal = false;
      });

      const mw = Math.min(cardW - 28, 336);
      const namedSectionH = activeNamed.length > 0 ? activeNamed.length * 28 + 26 : 52;
      const mh = Math.min(cardH - 76, 44 + 44 + 126 + namedSectionH + 14);
      const mx = Math.round(centerX - mw / 2);
      const my = Math.round(cardY + (cardH - mh) / 2);

      // Card shell
      const mGrad = ctx.createLinearGradient(0, my, 0, my + mh);
      mGrad.addColorStop(0, '#36200d');
      mGrad.addColorStop(1, '#1e1107');
      ctx.fillStyle = mGrad;
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(mx, my, mw, mh, 16);
      ctx.fill();
      ctx.stroke();

      // Swallow taps inside card body
      hits.add(mx, my, mw, mh, () => {});

      // Header bar
      drawOutlinedText(ctx, '当前套装详情', mx + mw / 2, my + 22, {
        font: `900 13.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#160c04',
        lineWidth: 2.8,
      });
      const mcX = mx + mw - 24;
      const mcY = my + 22;
      drawDiamondBtn(ctx, mcX, mcY, 12, { fill: 'rgba(42, 26, 14, 0.92)', stroke: '#e5b869', strokeWidth: 1.5 });
      drawVectorIcon(ctx, 'close', mcX, mcY, 8.5, '#fef3c7', 2);
      hits.add(mcX - 18, mcY - 18, 36, 36, () => {
        soundFX.playClick();
        this.showSetStatusModal = false;
      });

      let cy = my + 42;
      ctx.fillStyle = 'rgba(245, 208, 122, 0.25)';
      ctx.fillRect(mx + 14, cy, mw - 28, 1);
      cy += 8;

      // Section 1: Central Star Combo
      const hasCenter = centerStarSet.key !== 'none';
      ctx.fillStyle = hasCenter ? 'rgba(180, 83, 9, 0.26)' : 'rgba(255, 248, 225, 0.06)';
      ctx.strokeStyle = hasCenter ? centerStarSet.haloColor : 'rgba(217, 164, 65, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(mx + 12, cy, mw - 24, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hasCenter ? centerStarSet.haloColor : '#8b5e2a';
      ctx.beginPath();
      ctx.arc(mx + 24, cy + 17, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 10px ${FONT_STACK}`;
      ctx.fillStyle = hasCenter ? '#fef08a' : '#d6c3a1';
      ctx.fillText(`中枢 · ${centerStarSet.name}`, mx + 34, cy + 11.5);
      ctx.font = `700 8.5px ${FONT_STACK}`;
      ctx.fillStyle = '#f3e5c3';
      ctx.fillText(centerStarSet.summary, mx + 34, cy + 24.5, mw - 56);
      cy += 42;

      // Section 2: 3 Core Sets
      ctx.font = `900 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.fillText(`核心套装（${(matrix.activeSetKeys || []).length}/3 已激活）`, mx + 14, cy + 7);
      cy += 18;

      coreChipIds.forEach((cid) => {
        const cs = coreSets[cid];
        const def = cs ? cs.def : ALTAR_CORE_SET_CONFIG[cid];
        const litPips = cs ? cs.litPips : 0;
        const active = Boolean(cs && cs.active);
        const full = Boolean(cs && cs.tier === 2);
        const rH = 31;

        ctx.fillStyle = full
          ? 'rgba(180, 83, 9, 0.30)'
          : active
            ? 'rgba(255, 251, 235, 0.14)'
            : 'rgba(255, 245, 220, 0.05)';
        ctx.strokeStyle = full ? '#fbbf24' : active ? def.edgeColor : 'rgba(217, 164, 65, 0.28)';
        ctx.lineWidth = active ? 1.3 : 1;
        ctx.beginPath();
        ctx.roundRect(mx + 12, cy, mw - 24, rH, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? def.edgeColor : 'rgba(217, 164, 65, 0.34)';
        ctx.beginPath();
        ctx.arc(mx + 23, cy + rH / 2, 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.font = `900 9.8px ${FONT_STACK}`;
        ctx.fillStyle = active ? '#fef3c7' : '#d6c3a1';
        ctx.fillText(def.name, mx + 33, cy + 10.5);

        ctx.textAlign = 'right';
        ctx.font = `900 9px ${FONT_NUM}`;
        ctx.fillStyle = full ? '#fde047' : active ? '#86efac' : '#c2a67d';
        const pipTxt = !cs || !cs.coreLit ? `缺核 ${litPips}/3` : `${litPips}/3${full ? '★' : active ? '✓' : ''}`;
        ctx.fillText(pipTxt, mx + mw - 20, cy + 10.5);

        const bSummary = full ? def.tier2.summary : def.tier1.summary;
        ctx.textAlign = 'left';
        ctx.font = `700 8.2px ${FONT_STACK}`;
        ctx.fillStyle = active ? '#bbf7d0' : '#a89272';
        ctx.fillText(`${full ? '圆满' : active ? '1阶' : '激活可得'}：${bSummary}`, mx + 33, cy + 22.5, mw - 56);

        hits.add(mx + 12, cy, mw - 24, rH, () => {
          soundFX.playClick();
          this.showSetStatusModal = false;
          this.selectedNodeId = cid;
          const hitRune = nodeMap[cid] ? nodeMap[cid].rune : null;
          this.selectedRuneId = hitRune ? hitRune.id : null;
          this.matrixSubTab = hitRune ? 'stats' : 'inlay';
        });
        cy += rH + 5;
      });

      // Section 3: Named Rune Sets (2pc / 4pc)
      cy += 4;
      ctx.font = `900 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.fillText(`同名独立套装（2/4件生效）`, mx + 14, cy + 7);
      cy += 18;

      if (activeNamed.length === 0) {
        ctx.fillStyle = 'rgba(255, 245, 220, 0.04)';
        ctx.beginPath();
        ctx.roundRect(mx + 12, cy, mw - 24, 28, 7);
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = `700 8.8px ${FONT_STACK}`;
        ctx.fillStyle = '#a89272';
        ctx.fillText('镶嵌符文后在此显示同名套装进度', mx + mw / 2, cy + 14.5);
      } else {
        activeNamed.forEach((ns) => {
          const isOn = ns.tier >= 2;
          const isFull = ns.tier >= 4;
          const bonusObj = isFull ? ns.def.bonus4 : ns.def.bonus2;
          const rH = 24;

          ctx.fillStyle = isFull
            ? 'rgba(180, 83, 9, 0.28)'
            : isOn
              ? 'rgba(20, 83, 45, 0.34)'
              : 'rgba(255, 245, 220, 0.05)';
          ctx.strokeStyle = isFull ? '#fde047' : isOn ? '#4ade80' : `${ns.def.accent}99`;
          ctx.lineWidth = isOn ? 1.2 : 0.9;
          ctx.beginPath();
          ctx.roundRect(mx + 12, cy, mw - 24, rH, 6);
          ctx.fill();
          ctx.stroke();

          drawAltarSetBadge(ctx, ns.def, mx + 17, cy + 4, 16, {
            label: ns.def.shortName,
            width: 38,
            fontSize: 7.8,
            bg: isOn ? ns.def.strokeColor : 'rgba(255, 248, 225, 0.12)',
            border: isOn ? '#fde047' : ns.def.accent,
            textColor: '#fffbeb',
          });

          ctx.textAlign = 'left';
          ctx.font = `700 8.3px ${FONT_STACK}`;
          ctx.fillStyle = isOn ? '#fef3c7' : '#d6c3a1';
          ctx.fillText(`${isFull ? '4件' : isOn ? '2件' : '2件可得'}：${bonusObj.summary}`, mx + 61, cy + 12.5, mw - 116);

          ctx.textAlign = 'right';
          ctx.font = `900 8.8px ${FONT_NUM}`;
          ctx.fillStyle = isFull ? '#fde047' : isOn ? '#86efac' : '#c2a67d';
          ctx.fillText(`${ns.count}/${isOn ? 4 : 2}${isFull ? '★' : isOn ? '✓' : ''}`, mx + mw - 19, cy + 12.5);

          cy += rH + 4;
        });
      }
      ctx.restore();
    }

    // Outer antique gold frame border
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 20);
    ctx.stroke();
    ctx.restore();
  }

  _renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits, matrix) {
    LANDMARKS.forEach((lm) => {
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

      const labelText =
        lm.id === 'matrix' && matrix?.dmgPct > 0
          ? `${lm.name} · 伤+${matrix.dmgPct}%`
          : `${lm.name} · ${lm.tag}`;
      ctx.font = `900 11px ${FONT_STACK}`;
      const pillW = Math.max(106, Math.round(ctx.measureText(labelText).width + 34));
      const pillH = 28;
      const px = lx - pillW / 2;
      const py = ly - 28;

      drawAltarBarPanel(ctx, px, py, pillW, pillH, {
        radius: 9,
        borderColor: isActive ? '#fde047' : lm.accent,
        borderWidth: isActive ? 2.2 : 1.5,
      });
      drawVectorIcon(ctx, lm.icon, px + 16, py + pillH / 2, 12.5, lm.accent, 2.2);
      drawOutlinedText(ctx, labelText, px + 26, py + pillH / 2, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#1b1006',
        lineWidth: 2.3,
        align: 'left',
      });

      if (!this.trialBoss) {
        hits.add(px - 6, py - 6, pillW + 12, pillH + 24, () => {
          soundFX.playClick();
          this.forgeHammering = null;
          this.lastForgedRune = null;
          if (lm.id === 'matrix' && this._getGuideStep() === 3) this._setGuideStep(4);
          this._focusCameraOn(lm.xPct, lm.yPct, 0.9);
          this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
            this.activeStation = lm.id;
            if (lm.id === 'matrix' && this._getGuideStep() === 3) this._setGuideStep(4);
          });
        });
      }
    });
  }

  _renderActiveStationWorkbench(ctx, W, H, safeTop, safeBottom, hits, matrix) {
    const station = this.activeStation;
    if (station === 'matrix') {
      this._renderMatrixSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits, matrix);
      return;
    }

    // Full-screen warm bronze scrim so top/bottom HUD & map edges are completely masked
    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const cardW = Math.min(W - 18, 376);
    const availH = Math.max(330, H - safeTop - safeBottom - 36);
    const cardH = Math.min(452, availH);
    const cardX = Math.round((W - cardW) / 2);
    const cardY = Math.round(safeTop + 18 + Math.max(0, (availH - cardH) / 2));

    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this.forgeHammering = null;
      this.activeStation = null;
    });

    // Block taps inside card body from falling through to outside scrim
    hits.add(cardX, cardY, cardW, cardH, () => {});

    drawAltarModalFrame(ctx, cardX, cardY, cardW, cardH, {
      radius: 20,
      parchY: cardY + Math.min(234, Math.round(cardH * 0.54)),
    });

    const titleMap = {
      forge: '符文铸炉 · 灵纹锻造',
      trial: '守卫圣门 · 试炼挑战',
      well: '祈愿圣泉 · 涌泉炼化',
    };
    const hdrY = cardY + 25;
    drawOutlinedText(ctx, titleMap[station] || '古迹工坊', cardX + cardW / 2, hdrY, {
      font: `900 14.5px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#241407',
      lineWidth: 3.2,
    });

    // Close diamond button (top-right, matching 共鸣圣坛!)
    const closeCx = cardX + cardW - 28;
    drawDiamondBtn(ctx, closeCx, hdrY, 14.5, {
      fill: 'rgba(42, 26, 14, 0.9)',
      stroke: '#f5d07a',
      strokeWidth: 1.7,
    });
    drawVectorIcon(ctx, 'close', closeCx, hdrY, 10, '#fef3c7', 2.2);
    hits.add(closeCx - 20, hdrY - 20, 40, 40, () => {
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
    const forgeBg = getArt(GAME_IMAGES.altarRuneArchBg);
    const hammerSpr = getSprite('ruins_forge_hammer');

    const padX = 14;
    const innerW = cardW - padX * 2;
    const stageX = cardX + padX;
    const stageY = cardY + 48;
    const stageH = Math.min(182, Math.round(cardH * 0.42));
    const activeColMeta = ALTAR_COLOR_META[this.forgeColor];

    // 1. Stained-Glass Arch Forge Stage with color tint vignette
    this._renderWorkbenchScenicBackdrop(ctx, forgeBg, stageX, stageY, innerW, stageH, activeColMeta.color);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fGlow = ctx.createRadialGradient(stageX + innerW / 2, stageY + stageH * 0.56, 10, stageX + innerW / 2, stageY + stageH * 0.56, innerW * 0.42);
    fGlow.addColorStop(0, `${activeColMeta.color}44`);
    fGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fGlow;
    ctx.beginPath();
    ctx.arc(stageX + innerW / 2, stageY + stageH * 0.56, innerW * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Element Affinity Selector Row along top of Forge Stage
    const tabW = Math.min(96, Math.floor((innerW - 24) / 3));
    const tabH = 28;
    const tabGap = 8;
    const tabsStartX = stageX + Math.round((innerW - (tabW * 3 + tabGap * 2)) / 2);
    ['red', 'blue', 'gold'].forEach((cid, i) => {
      const tx = tabsStartX + i * (tabW + tabGap);
      const ty = stageY + 8;
      const act = this.forgeColor === cid;
      const meta = ALTAR_COLOR_META[cid];
      ctx.fillStyle = act ? 'rgba(42, 24, 10, 0.94)' : 'rgba(20, 12, 6, 0.72)';
      ctx.strokeStyle = act ? '#fde047' : meta.color;
      ctx.lineWidth = act ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tabW, tabH, 8);
      ctx.fill();
      ctx.stroke();

      drawAltarIcon(ctx, cid, tx + 15, ty + tabH / 2, 19);
      drawOutlinedText(ctx, `${shards[cid] || 0}`, tx + 29, ty + tabH / 2 + 0.5, {
        font: `900 11.5px ${FONT_NUM}`,
        fill: act ? '#fef08a' : '#e2e8f0',
        stroke: '#1c1008',
        lineWidth: 2.3,
        align: 'left',
      });
      drawOutlinedText(ctx, meta.name.slice(0, 2), tx + tabW - 7, ty + tabH / 2 + 0.5, {
        font: `800 9.5px ${FONT_STACK}`,
        fill: act ? '#fde68a' : 'rgba(226, 232, 240, 0.78)',
        stroke: '#1c1008',
        lineWidth: 2,
        align: 'right',
      });
      hits.add(tx, ty, tabW, tabH + 2, () => {
        soundFX.playClick();
        if (this.forgeColor !== cid) {
          this.forgeColor = cid;
          this.forgeTargetSetId = null;
          this.lastForgedRune = null;
        }
      });
    });

    // Named-Set Sub-Selector (4 distinct sets per color + Random/Bonus preview bar!)
    const colorSets = ALTAR_SET_IDS_BY_COLOR[this.forgeColor] || ALTAR_SET_IDS_BY_COLOR.red;
    if (this.forgeTargetSetId && !colorSets.includes(this.forgeTargetSetId)) {
      this.forgeTargetSetId = null;
    }
    const sGap = 5;
    const sPad = 10;
    const sChipW = Math.floor((innerW - sPad * 2 - sGap * 3) / 4);
    const sChipH = 22;
    const sStartX = stageX + Math.round((innerW - (sChipW * 4 + sGap * 3)) / 2);
    const sChipY = stageY + 41;
    colorSets.forEach((sid, si) => {
      const sDef = ALTAR_RUNE_SETS[sid];
      const sx = sStartX + si * (sChipW + sGap);
      const isAct = this.forgeTargetSetId === sid;
      ctx.fillStyle = isAct ? 'rgba(54, 30, 12, 0.96)' : 'rgba(18, 11, 5, 0.76)';
      ctx.strokeStyle = isAct ? '#fef08a' : sDef.accent;
      ctx.lineWidth = isAct ? 1.9 : 1.1;
      ctx.beginPath();
      ctx.roundRect(sx, sChipY, sChipW, sChipH, 6);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(ctx, sDef.icon, sx + 12, sChipY + sChipH / 2, 10, isAct ? '#fef08a' : sDef.accent, 2.0);
      drawOutlinedText(ctx, sDef.name, sx + 22, sChipY + sChipH / 2 + 0.5, {
        font: `800 8.6px ${FONT_STACK}`,
        fill: isAct ? '#fef08a' : '#f5e1b8',
        stroke: '#160c05',
        lineWidth: 2,
        align: 'left',
        maxWidth: sChipW - 25,
      });
      hits.add(sx, sChipY - 1, sChipW, sChipH + 2, () => {
        soundFX.playClick();
        this.forgeTargetSetId = this.forgeTargetSetId === sid ? null : sid;
      });
    });

    // Compact row directly below: Random toggle chip + Selected Set 2pc/4pc bonus preview
    const previewY = sChipY + sChipH + 5;
    const previewH = 19;
    const randW = 54;
    const isRand = this.forgeTargetSetId === null;
    ctx.fillStyle = isRand ? 'rgba(66, 38, 12, 0.95)' : 'rgba(18, 11, 5, 0.72)';
    ctx.strokeStyle = isRand ? '#fde047' : 'rgba(217, 169, 108, 0.55)';
    ctx.lineWidth = isRand ? 1.6 : 1;
    ctx.beginPath();
    ctx.roundRect(sStartX, previewY, randW, previewH, 5);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'sparkles', sStartX + 10, previewY + previewH / 2, 8.8, isRand ? '#fde047' : '#d6c19e', 1.9);
    drawOutlinedText(ctx, '随机4套', sStartX + 17, previewY + previewH / 2 + 0.5, {
      font: `800 7.6px ${FONT_STACK}`,
      fill: isRand ? '#fef08a' : '#e7d5b6',
      stroke: '#160c05',
      lineWidth: 1.7,
      align: 'left',
      maxWidth: randW - 20,
    });
    hits.add(sStartX, previewY - 1, randW, previewH + 2, () => {
      soundFX.playClick();
      this.forgeTargetSetId = null;
    });

    const pBoxX = sStartX + randW + 5;
    const pBoxW = sChipW * 4 + sGap * 3 - randW - 5;
    const selDef = this.forgeTargetSetId ? ALTAR_RUNE_SETS[this.forgeTargetSetId] : null;
    ctx.fillStyle = 'rgba(18, 11, 5, 0.72)';
    ctx.strokeStyle = selDef ? selDef.accent : 'rgba(217, 169, 108, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pBoxX, previewY, pBoxW, previewH, 5);
    ctx.fill();
    ctx.stroke();
    const previewTxt = selDef
      ? `2件:${selDef.bonus2.summary} · 4件:${selDef.bonus4.summary}`
      : '点选上方套装可定向打造，默认随机本色4套';
    drawOutlinedText(ctx, previewTxt, pBoxX + pBoxW / 2, previewY + previewH / 2 + 0.5, {
      font: `800 7.7px ${FONT_STACK}`,
      fill: selDef ? '#fef3c7' : '#d6c19e',
      stroke: '#160c05',
      lineWidth: 1.6,
      maxWidth: pBoxW - 10,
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

      const stoneSz = 24 + (this.forgeHammerAnim > 0 ? 3 : 0);
      drawAltarMedallion(ctx, fh.color, cx, cy + 6, stoneSz, {
        setId: fh.targetSetId || null,
        ringColor: '#fde047',
        lineWidth: 2.6,
        alpha: 0.98,
      });

      // Animated Runesmith Hammer sprite poised to strike!
      const strikeSwing = this.forgeHammerAnim > 0 ? -0.45 : Math.sin(this.animTime * 6) * 0.14;
      if (hammerSpr) {
        ctx.save();
        ctx.translate(cx + 42, cy - 6);
        ctx.rotate(strikeSwing);
        ctx.drawImage(hammerSpr, -26, -34, 54, 54);
        ctx.restore();
      }

      // Bottom Dock inside Forge: Temper Progress Meter + Faceted Amber Strike Button
      drawAltarParchmentCard(ctx, stageX, deckY, innerW, deckH, {
        radius: 12,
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
      drawFacetedCyanButton(ctx, strikeBtnX, strikeBtnY, strikeBtnW, 44, {
        amber: true,
      });
      drawOutlinedText(ctx, `挥锤锻打 (${fh.strikes}/${fh.maxStrikes})`, cx, strikeBtnY + 22, {
        font: `900 13.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#78350f',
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
            ? createTutorialFlameRune()
            : forgeAltarRune(fh.color, fh.tier, fh.targetSetId || undefined);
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
      this._guideTargets.forge_strike = { x: strikeBtnX, y: strikeBtnY, w: strikeBtnW, h: 46 };
      hits.add(stageX, stageY, innerW, stageH, doStrike);
      hits.add(strikeBtnX, strikeBtnY, strikeBtnW, 46, doStrike);
      return;
    }

    // Showcase newly forged rune banner right inside stage if one was just forged
    if (this.lastForgedRune) {
      const lr = this.lastForgedRune;
      const lrSet = getRuneSetDefFromItem(lr);
      const rar = getRarityColors(lr.rarity);
      const bx = stageX + 10;
      const by = stageY + stageH - 74;
      const bw = innerW - 20;
      ctx.fillStyle = 'rgba(24, 13, 5, 0.92)';
      ctx.strokeStyle = lrSet ? lrSet.accent : rar.badge || '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 40, 9);
      ctx.fill();
      ctx.stroke();
      drawAltarMedallion(ctx, lr.color, bx + 20, by + 20, 14, {
        setId: lrSet ? lrSet.id : null,
        lineWidth: 1.8,
        iconScale: 0.9,
      });
      drawOutlinedText(
        ctx,
        `新锻「${lr.name}」· ${ALTAR_AFFIX_META[lr.affixType]?.format(lr.affixValue) || ''}`,
        bx + 39,
        by + 20,
        {
          font: `900 10px ${FONT_STACK}`,
          fill: '#fef08a',
          stroke: '#1c1008',
          lineWidth: 2.2,
          align: 'left',
          maxWidth: bw - 112,
        }
      );
      drawAltarCrystalPill(ctx, bx + bw - 68, by + 6, 62, 28, {
        tone: 'cyan',
        faceted: true,
      });
      drawOutlinedText(ctx, '去镶嵌', bx + bw - 37, by + 20, {
        font: `900 10px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#083344',
        lineWidth: 2.2,
      });
      this._guideTargets.forge_go_matrix = { x: bx + bw - 68, y: by + 6, w: 62, h: 28 };
      hits.add(bx + bw - 68, by + 4, 64, 32, () => {
        soundFX.playClick();
        const lm = LANDMARKS[0];
        this.activeStation = 'matrix';
        if (this._getGuideStep() === 3) this._setGuideStep(4);
        this._focusCameraOn(lm.xPct, lm.yPct, 0.9);
        this._walkHeroTo(lm.standXPct, lm.standYPct, null);
      });
    }

    // 3 Clean Parchment Forge Recipe Cards side by side
    const cGap = 8;
    const cW = (innerW - cGap * 2) / 3;
    const tierQualityLabel = ['普通 ~ 精良', '精良 ~ 史诗', '史诗 ~ 传说'];
    const tierBorder = ['#a87834', '#0284c7', '#d97706'];

    ALTAR_FORGE_RECIPES.forEach((rec, i) => {
      const rx = stageX + i * (cW + cGap);
      const ry = deckY;
      const ok = curShards >= rec.shardCost && dust >= rec.dustCost && cores >= rec.coreCost;

      drawAltarParchmentCard(ctx, rx, ry, cW, deckH, {
        radius: 11,
        borderColor: ok ? tierBorder[i] : '#bfa77a',
        borderWidth: ok ? 1.8 : 1.3,
      });

      drawOutlinedText(ctx, rec.name.slice(0, 4), rx + cW / 2, ry + 16, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: '#43240e',
        stroke: '#fffbeb',
        lineWidth: 2.2,
      });
      drawOutlinedText(ctx, tierQualityLabel[i] || '', rx + cW / 2, ry + 31, {
        font: `800 8.8px ${FONT_STACK}`,
        fill: i === 2 ? '#b45309' : i === 1 ? '#0369a1' : '#57534e',
        stroke: '#fffbeb',
        lineWidth: 1.8,
      });

      // Carved Rune Medallion Preview reflecting selected named set!
      drawAltarMedallion(ctx, this.forgeColor, rx + cW / 2, ry + 58, 17.5, {
        setId: this.forgeTargetSetId || null,
        lineWidth: 2.0,
        iconScale: 0.9,
      });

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
        ry + 91,
        { iconSz: 15, gap: 6, fontSize: 10 }
      );
      if (rec.coreCost > 0) {
        drawIconValueRow(
          ctx,
          [{ kind: 'core', text: `${rec.coreCost}`, color: coOk ? '#0f766e' : '#b91c1c', stroke: '#fffbeb' }],
          rx + cW / 2,
          ry + 108,
          { iconSz: 15, gap: 4, fontSize: 10 }
        );
      }

      const bH = 34;
      const bY = ry + deckH - bH - 8;
      drawAltarCrystalPill(ctx, rx + 6, bY, cW - 12, bH, {
        tone: i === 2 ? 'gold' : i === 1 ? 'cyan' : 'amber',
        disabled: !ok,
        faceted: true,
      });
      drawOutlinedText(ctx, '铸造', rx + cW / 2, bY + bH / 2, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: ok ? '#fffbeb' : '#cbd5e1',
        stroke: !ok ? '#1e293b' : (i === 1 ? '#083344' : '#451a03'),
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
          targetSetId: this.forgeTargetSetId || null,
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
    const colMeta = ALTAR_COLOR_META[floorCfg.guardianColor];

    const padX = 16;
    const innerW = cardW - padX * 2;
    const stageX = cardX + padX;
    const stageY = cardY + 48;
    const stageH = Math.min(182, Math.round(cardH * 0.42));

    // Scenic Guardian Arch Artwork Backdrop
    this._renderWorkbenchScenicBackdrop(ctx, guardianImg, stageX, stageY, innerW, stageH, colMeta.color);

    // Floor Selector Bar cleanly across top of scenic showcase
    const navH = 34;
    drawAltarBarPanel(ctx, stageX + 8, stageY + 8, innerW - 16, navH, {
      radius: 9,
      borderColor: colMeta.color,
      borderWidth: 1.6,
      cornerDiamonds: true,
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
    drawVectorIcon(ctx, 'swords', stX + stW1 + stGap + 13, stPillY + stPillH / 2, 12, '#fde047', 2.2);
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
    drawAltarParchmentCard(ctx, stageX, deckY, innerW, deckH, {
      radius: 12,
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
      drawFacetedCyanButton(ctx, bx1, btnY, bw, btnH, {
        amber: true,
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
        { font: `900 12px ${FONT_STACK}`, fill: '#fffbeb', stroke: '#78350f', lineWidth: 2.5 }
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

      drawFacetedCyanButton(ctx, bx2, btnY, bw, btnH, {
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
        { font: `900 12px ${FONT_STACK}`, fill: '#fffbeb', stroke: '#083344', lineWidth: 2.5 }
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
      drawFacetedCyanButton(ctx, bx1, btnY, bw, btnH, {
        amber: true,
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
        { font: `900 12.5px ${FONT_STACK}`, fill: '#fffbeb', stroke: '#78350f', lineWidth: 2.6 }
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

    const padX = 16;
    const innerW = cardW - padX * 2;
    const stageX = cardX + padX;
    const stageY = cardY + 48;
    const stageH = Math.min(182, Math.round(cardH * 0.42));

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
    drawFacetedCyanButton(ctx, blessX, blessY, blessW, 36, {
      disabled: blessedToday,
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
    drawAltarParchmentCard(ctx, stageX, deckY, innerW, deckH, {
      radius: 12,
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
      drawAltarCrystalPill(ctx, px, py, tgtW, 30, {
        tone: cid === 'red' ? 'rose' : cid === 'blue' ? 'cyan' : 'gold',
        active: act,
        faceted: true,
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

      drawAltarParchmentCard(ctx, cx, cvY, cvW, cvH, {
        radius: 10,
        borderColor: ok ? '#d97706' : '#bfa77a',
        borderWidth: 1.5,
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
      drawAltarCrystalPill(ctx, cx + 10, btnY, cvW - 20, btnH, {
        tone: 'amber',
        disabled: !ok,
        faceted: true,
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
    this.visitors.forEach((v, idx) => {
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
    const enc = this.activeEncounter;

    this.mapNodes.forEach((node) => {
      if (node.cleared) return;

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
          trayY = Math.max(safeTop + 92, Math.min(Math.max(safeTop + 92, screenH - safeBottom - trayH - 72), trayY));
          trayX += wrongShake;

          // Subtle drop shadow + carved timber/bronze AI panel backdrop
          ctx.save();
          ctx.fillStyle = 'rgba(22, 11, 4, 0.42)';
          ctx.beginPath();
          ctx.roundRect(trayX + 2, trayY + 5, trayW, trayH, 14);
          ctx.fill();
          drawAltarParchmentCard(ctx, trayX, trayY, trayW, trayH, {
            radius: 14,
            borderColor: enc.wrongTimer > 0 ? '#f87171' : '#d9a441',
            borderWidth: enc.wrongTimer > 0 ? 2.4 : 2,
          });

          // Sunlit gold-leaf ribbon header plaque
          const headW = trayW - 30;
          const headH = 26;
          const headX = trayX + (trayW - headW) / 2;
          const headY = trayY - 12;
          drawAltarBarPanel(ctx, headX, headY, headW, headH, {
            radius: 8,
            borderColor: revealing ? '#7dd3fc' : '#f5d07a',
            borderWidth: 1.6,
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
              drawAltarMedallion(ctx, enc.pattern[si], sx + sockSz / 2, sockY + sockSz / 2, sockSz * 0.44, {
                lineWidth: 1.2,
                iconScale: 0.9,
              });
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

            // Unified dark-bronze rune medallion matching the altar sanctuary
            drawAltarMedallion(ctx, cid, 0, 0, tileSz * 0.44, {
              ringColor: isLit || isTapped ? '#fef08a' : cMeta.color,
              lineWidth: isLit || isTapped ? 2.8 : 2,
              alpha: tileAlpha,
            });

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
    // Top Unified Dark-Bronze & Antique Gold Altar HUD Bar
    const barX = 14;
    const barY = safeTop + 14;
    const barW = W - 28;
    const barH = 60;
    drawAltarBarPanel(ctx, barX, barY, barW, barH, {
      radius: 14,
      borderColor: '#d9a441',
      borderWidth: 2,
      cornerDiamonds: true,
    });

    const exitX = barX + 10;
    const exitW = 64;
    drawAltarCrystalPill(ctx, exitX, barY + 13, exitW, 34, {
      tone: 'bronze',
      faceted: true,
    });
    drawVectorIcon(ctx, 'arrowLeft', exitX + 14, barY + 30, 12.5, '#fef3c7', 2.4);
    drawOutlinedText(ctx, '回村', exitX + 24, barY + 30, {
      font: `900 11.5px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1b1006',
      lineWidth: 2.5,
      align: 'left',
    });
    hits.add(exitX, barY + 12, exitW, 36, () => {
      soundFX.playClick();
      if (this.onExitToHomeland) this.onExitToHomeland();
    });

    // Top HUD: Title + Live Combat Power Pill + Explore Counter
    const contentX = exitX + exitW + 8;
    const contentRight = barX + barW - 10;
    const curPow = Math.round(
      this._displayPower !== null ? this._displayPower : getTeamCombatFromSave(this.save).combatPower
    );
    const powTxt = `${curPow.toLocaleString()}`;
    const powGlow = this._powerPulse > 0;
    drawOutlinedText(ctx, '古老祭坛', contentX, barY + 21, {
      font: `900 11.5px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1b1006',
      lineWidth: 2.4,
      align: 'left',
    });

    const expW = 46;
    const expX = contentRight - expW;
    const powX = contentX + 52;
    const powW = Math.max(60, expX - powX - 6);
    ctx.save();
    ctx.fillStyle = powGlow ? 'rgba(20, 83, 45, 0.92)' : 'rgba(52, 30, 12, 0.86)';
    ctx.strokeStyle = powGlow ? '#4ade80' : 'rgba(245, 198, 92, 0.9)';
    ctx.lineWidth = powGlow ? 2.0 : 1.2;
    ctx.beginPath();
    ctx.roundRect(powX, barY + 11, powW, 19, 9.5);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'swords', powX + 11, barY + 20.5, 11, powGlow ? '#86efac' : '#fde047', 2.1);
    drawOutlinedText(ctx, powGlow ? `${powTxt}▲` : powTxt, powX + 21, barY + 21, {
      font: `900 9.5px ${FONT_NUM}`,
      fill: powGlow ? '#86efac' : '#fef08a',
      stroke: '#1c1008',
      lineWidth: 2.1,
      align: 'left',
      maxWidth: Math.max(24, powW - 24),
    });
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(42, 24, 10, 0.84)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(expX, barY + 11, expW, 19, 9.5);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'compass', expX + 10, barY + 20.5, 10.5, '#7dd3fc', 2);
    drawOutlinedText(ctx, `${expLeft}/${ALTAR_DAILY_EXPLORE_LIMIT}`, expX + 20, barY + 21, {
      font: `900 9.2px ${FONT_NUM}`,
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
    const availW = contentRight - contentX;
    const hGap = 4;
    const hPillW = Math.floor((availW - hGap * 4) / 5);
    hudItems.forEach((hi, idx) => {
      drawAltarItemPill(
        ctx,
        hi.kind,
        `${hi.val}`,
        contentX + idx * (hPillW + hGap),
        barY + 34,
        hPillW,
        18,
        {
          iconSz: 13.5,
          fontSize: 9.2,
          bg: 'rgba(42, 24, 10, 0.78)',
          borderWidth: 1.0,
        }
      );
    });

    const aliveCount = this.mapNodes.filter((n) => !n.cleared).length;
    if (aliveCount < 3 && expLeft > 0 && !this.activeEncounter && !this.trialBoss && !this.activeStation) {
      const guideOpen = this._getGuideStep() > 0;
      const rfW = 56;
      const rfH = 26;
      const rfX = barX + barW - rfW;
      const rfY = guideOpen ? safeTop + 128 : barY + barH + 6;
      drawAltarCrystalPill(ctx, rfX, rfY, rfW, rfH, {
        tone: 'cyan',
        faceted: true,
      });
      drawOutlinedText(ctx, '搜寻', rfX + rfW / 2, rfY + rfH / 2, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.3,
      });
      hits.add(rfX, rfY, rfW, rfH + 2, () => {
        soundFX.playClick();
        this._spawnMapNodes();
        this.showToast('重新搜寻遗迹，发现新探索点！');
      });
    }

    // Mode 1: On-Map Boss Skill Seals along bottom when fighting Trial Boss!
    const botY = H - safeBottom - 62;
    const botW = W - 20;
    if (this.trialBoss) {
      const boss = this.trialBoss;
      drawAltarBarPanel(ctx, 10, botY - 8, botW, 64, {
        radius: 14,
        borderColor: '#d9a441',
        borderWidth: 2,
        cornerDiamonds: true,
      });

      ctx.fillStyle = '#3b1e0a';
      ctx.beginPath();
      ctx.roundRect(18, botY - 1, botW - 16, 8, 4);
      ctx.fill();
      ctx.fillStyle = boss.sealCharge >= 60 ? '#facc15' : '#84cc16';
      ctx.beginPath();
      ctx.roundRect(18, botY - 1, (botW - 16) * (boss.sealCharge / 100), 8, 4);
      ctx.fill();

      const skList = [
        { id: 'shatter', name: '震石破盾', cost: 55, tint: '#0284c7' },
        { id: 'overload', name: '元素过载', cost: 70, tint: '#ea580c' },
        { id: 'haste', name: '圣光延展', cost: 60, tint: '#d97706' },
      ];
      const skGap = 6;
      const retW = 60;
      const skW = (botW - 20 - retW - skGap * 3) / 3;
      skList.forEach((sk, si) => {
        const sx = 18 + si * (skW + skGap);
        const sy = botY + 12;
        const ready = boss.sealCharge >= sk.cost;
        drawAltarCrystalPill(ctx, sx, sy, skW, 38, {
          tone: sk.id === 'shatter' ? 'cyan' : sk.id === 'overload' ? 'amber' : 'gold',
          disabled: !ready,
          faceted: true,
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
      drawAltarCrystalPill(ctx, rx, botY + 12, retW, 38, {
        tone: 'rose',
        faceted: true,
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

    // Mode 2: Bottom Compass Dock (Rune inlay & bag now live inside the single unified popup modal!)
    drawAltarBarPanel(ctx, 10, botY + 2, botW, 54, {
      radius: 14,
      borderColor: '#d9a441',
      borderWidth: 2,
      cornerDiamonds: true,
    });

    const slotGap = 6;
    const slotW = (botW - 16 - slotGap * 3) / 4;
    LANDMARKS.forEach((lm, li) => {
      const sx = 18 + li * (slotW + slotGap);
      const sy = botY + 10;
      const isAct = this.activeStation === lm.id;
      const tone = lm.id === 'trial' ? 'cyan' : lm.id === 'matrix' ? 'gold' : isAct ? 'amber' : 'bronze';
      drawAltarCrystalPill(ctx, sx, sy, slotW, 38, {
        tone,
        active: isAct,
        faceted: true,
      });
      drawVectorIcon(ctx, lm.icon, sx + 15, sy + 19, 13, '#fef3c7', 2.2);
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
        this._focusCameraOn(lm.xPct, lm.yPct, lm.id === 'matrix' ? 0.9 : 0.88);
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

    if (matrix.equippedCount > 0 && !this.activeStation && !this.trialBoss) {
      const resTxt = `石坛共鸣：伤+${matrix.dmgPct}% · 盾+${matrix.shieldDmgPct}% · 血+${matrix.maxHp}`;
      ctx.save();
      ctx.font = `900 10.5px ${FONT_NUM}`;
      const resW = Math.min(W - 32, Math.ceil(ctx.measureText(resTxt).width + 24));
      const resH = 22;
      const resX = Math.round((W - resW) / 2);
      const resY = botY - 26;
      ctx.fillStyle = 'rgba(27, 15, 6, 0.9)';
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(resX, resY, resW, resH, 11);
      ctx.fill();
      ctx.stroke();
      drawOutlinedText(ctx, resTxt, W / 2, resY + resH / 2 + 0.5, {
        font: `900 10.5px ${FONT_NUM}`,
        fill: '#fef3c7',
        stroke: '#1b1006',
        lineWidth: 2.2,
        maxWidth: resW - 14,
      });
      ctx.restore();
    }
  }

  _renderPowerGainBanner(ctx, W, safeTop) {
    const pg = this.powerGainBanner;
    if (!pg) return;
    const progress = 1 - pg.timer / pg.maxTimer;
    const alpha = progress < 0.14 ? progress / 0.14 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
    const guideOpen = this._getGuideStep() > 0 && !this.trialBoss && !this.activeEncounter;
    const y = safeTop + (guideOpen ? 128 : 80) - Math.min(1, progress * 6) * 2;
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
      msg = '3/5 · 锻造完成！前往「共鸣圣坛」镶嵌符文';
      if (this.activeStation === 'forge' && this._guideTargets.forge_go_matrix) {
        arrowTarget = this._guideTargets.forge_go_matrix;
        arrowLabel = '点击去镶嵌！';
      } else {
        arrowTarget = this._guideTargets.dock_matrix;
        arrowLabel = '打开共鸣石坛';
      }
    } else if (step === 4) {
      if (this.activeStation !== 'matrix') {
        msg = '4/5 · 点开「共鸣石坛」，把符文拖入星阵激活套装！';
        arrowTarget = this._guideTargets.dock_matrix;
        arrowLabel = '打开共鸣石坛';
      } else {
        msg = '4/5 · 把 2 枚炎印拖入炽炎核心与穹顶，激活焚天2件套！';
        helperBtn = {
          label: '一键镶嵌',
          tint: '#16a34a',
          fn: () => this._autoPlaceGuideResonance(),
        };
        arrowTarget = this._guideTargets.belt_rune;
        arrowLabel = '拖入高亮星位';
      }
    } else if (step === 5) {
      if (this.activeStation !== 'matrix') {
        msg = '5/5 · 打开「共鸣石坛」，升级符文让战力再飙升！';
        arrowTarget = this._guideTargets.dock_matrix;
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

    // Compact carved Guide Banner cleanly below Top HUD (or neatly under the arch header when in sanctuary modal)
    const inMatrixModal = this.activeStation === 'matrix';
    const bx = inMatrixModal ? 18 : 12;
    const by = inMatrixModal ? safeTop + 56 : safeTop + 80;
    const bw = inMatrixModal ? W - 36 : W - 24;
    const bh = inMatrixModal ? 36 : 42;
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
      drawAltarCrystalPill(ctx, hx, hy, hw, 28, {
        tone: 'cyan',
        faceted: true,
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
    ctx.save();
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    hits.add(0, 0, W, H, () => {});

    const mw = Math.min(W - 24, 356);
    const mh = 360;
    const mx = Math.round((W - mw) / 2);
    const my = Math.round(
      Math.max(safeTop + 54, Math.min(H - safeBottom - mh - 24, (H - mh) / 2 + 8))
    );

    drawAltarModalFrame(ctx, mx, my, mw, mh, {
      radius: 20,
      parchY: my + 148,
    });

    drawOutlinedText(ctx, '祭坛掌握 · 战力蜕变！', W / 2, my + 24, {
      font: `900 14.5px ${FONT_STACK}`,
      fill: '#fef08a',
      stroke: '#241407',
      lineWidth: 3.2,
    });

    // Combat Power Before → After Showcase Card
    const pcX = mx + 14;
    const pcY = my + 48;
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

    // Active Matrix Bonuses Summary (Central Star + Named Sets!)
    const m = data.matrix;
    const statItems = [
      `伤害 +${m.dmgPct}%`,
      `破盾 +${m.shieldDmgPct}%`,
      `防线 +${m.maxHp}`,
      `暴击 +${m.critPct || 0}%`,
    ];
    drawOutlinedText(ctx, statItems.join('  ·  '), W / 2, pcY + pcH + 34, {
      font: `900 11px ${FONT_NUM}`,
      fill: '#43240e',
      stroke: '#fffbeb',
      lineWidth: 2.2,
      maxWidth: mw - 24,
    });
    const cs = m.centerStarSet;
    const namedActive = (m.activeNamedSets || [])
      .map((ns) => `${ns.def.shortName}${ns.tier}件`)
      .join(' · ');
    const setRecap =
      cs && cs.key !== 'none'
        ? `已启中枢「${cs.name}」：${cs.summary}`
        : namedActive
          ? `已启套装：${namedActive}`
          : '每色含4套独立符文套装（共12套 · 2/4件激活）';
    drawOutlinedText(ctx, setRecap, W / 2, pcY + pcH + 54, {
      font: `900 10px ${FONT_STACK}`,
      fill: '#92400e',
      stroke: '#fffbeb',
      lineWidth: 2,
      maxWidth: mw - 24,
    });

    // Concise 3-line Daily Loop Recap
    const loopY = pcY + pcH + 74;
    const loops = [
      { icon: 'swords', color: '#0284c7', text: '守卫圣门：刷碎片与古石（主线关卡解锁星阵槽位）' },
      { icon: 'gem', color: '#0f766e', text: '祈愿圣泉：每日领粉尘，可将多余碎片炼化转换' },
      { icon: 'compass', color: '#b45309', text: '遗迹探索：击退巡逻傀儡、晶脉与铭文匣拿材料' },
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
    drawFacetedCyanButton(ctx, mx + 14, btnY, bW, 38, {});
    drawOutlinedText(ctx, '挑战守卫', mx + 14 + bW / 2, btnY + 19, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#083344',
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

    drawFacetedCyanButton(ctx, mx + 14 + bW + bGap, btnY, bW, 38, {
      amber: true,
    });
    drawOutlinedText(ctx, '回村出战', mx + 14 + bW + bGap + bW / 2, btnY + 19, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#78350f',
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
