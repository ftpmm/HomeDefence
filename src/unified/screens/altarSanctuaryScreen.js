import {
  ALTAR_AFFIX_META,
  ALTAR_COLOR_META,
  ALTAR_CONSTELLATION_EDGES,
  ALTAR_CONSTELLATION_NODES,
  ALTAR_CORE_SET_CONFIG,
  ALTAR_DAILY_EXPLORE_LIMIT,
  ALTAR_FORGE_RECIPES,
  ALTAR_RUNE_SETS,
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
import { drawHomelandTopBar } from '../utils/homelandTopBar';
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
  drawResourceIcon,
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
    tag: '每日祈福',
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
  [19, 43], [28, 43], [28, 51], [19, 51],
];
const ALTAR_SW_STONES = [
  [26, 54], [40, 54], [39, 65], [25, 65],
];
const ALTAR_SOUTH_ROAD = [
  [41, 61], [54, 61], [51, 74], [38, 76], [30, 74], [34, 68],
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
  { xPct: 45, yPct: 70, label: '古碑封印匣' },
  { xPct: 83, yPct: 49, label: '石林密藏匣' },
];

const BLOCKED_EXITS = [
  {
    id: 'west_exit',
    spritePath: 'assets/ruins/altar_roadblock_west.png',
    xPct: 13.4,
    yPct: 48.2,
    drawWPct: 11.8,
    rotationDeg: -10,
    wPct: 17,
    hPct: 14,
    labelYOffset: -26,
    warnings: [
      '⚠ 前方黑雾翻涌，魔气肆虐，过于危险暂无法前往！',
      '⚠ 断林禁地已被封锁，暗藏强敌，请勿贸然靠近！',
      '⚠ 此处道路崩塌且凶险万分，暂不可通行！',
    ],
  },
  {
    id: 'south_exit',
    spritePath: 'assets/ruins/altar_roadblock_south.png',
    xPct: 46.3,
    yPct: 86.3,
    drawWPct: 15.8,
    rotationDeg: 24,
    wPct: 21,
    hPct: 14,
    labelYOffset: -28,
    warnings: [
      '⚠ 深渊荒谷魔物盘踞，极其危险，无法前往！',
      '⚠ 前方已被紧急封锁，传出低沉嘶吼，请原路返回！',
      '⚠ 此处妖雾弥漫，凶险异常，暂未开放通行！',
    ],
  },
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
  const radius = Math.min(h / 2, opts.radius ?? 16);
  const borderColor = opts.borderColor || '#e8b658';
  const borderWidth = opts.borderWidth ?? 2.4;
  const innerLine = opts.innerLine !== false;
  const showGems = Boolean(opts.cornerGems || opts.cornerDiamonds);
  ctx.save();

  // Soft warm cartoon drop shadow
  ctx.fillStyle = 'rgba(42, 22, 10, 0.28)';
  ctx.beginPath();
  ctx.roundRect(x, y + 3.5, w, h, radius);
  ctx.fill();

  // Warm chocolate outer cartoon ink outline
  ctx.fillStyle = '#4a2810';
  ctx.beginPath();
  ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, radius + 1.5);
  ctx.fill();

  // Bright honey-gold plump outer bezel
  const frameGrad = ctx.createLinearGradient(x, y, x, y + h);
  frameGrad.addColorStop(0, opts.frameTop || '#ffe999');
  frameGrad.addColorStop(0.5, borderColor);
  frameGrad.addColorStop(1, opts.frameBot || '#c98524');
  ctx.fillStyle = frameGrad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();

  // Cozy plump warm caramel-mocha inner cushion panel
  const inset = Math.max(2.6, Math.min(4.2, borderWidth + 1.1));
  const innerR = Math.max(4, radius - inset);
  const ix = x + inset;
  const iy = y + inset;
  const iw = Math.max(0, w - inset * 2);
  const ih = Math.max(0, h - inset * 2);
  const grad = ctx.createLinearGradient(ix, iy, ix, iy + ih);
  grad.addColorStop(0, opts.bgTop || '#6f4526');
  grad.addColorStop(0.55, opts.bgMid || '#52311a');
  grad.addColorStop(1, opts.bgBot || '#402412');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, ih, innerR);
  ctx.fill();

  // Subtle soft inner lip
  ctx.strokeStyle = 'rgba(56, 28, 12, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, ih, innerR);
  ctx.stroke();

  // Cute jelly-cream glossy top cushion highlight
  if (iw > 16 && ih > 12) {
    ctx.fillStyle = 'rgba(255, 248, 220, 0.18)';
    ctx.beginPath();
    ctx.roundRect(ix + 4, iy + 2, iw - 8, Math.max(4, ih * 0.3), Math.max(3, innerR - 2));
    ctx.fill();
  }

  // Optional delicate cream inner highlight line
  if (innerLine && iw > 24 && ih > 18) {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(ix + 2, iy + 2, iw - 4, ih - 4, Math.max(3, innerR - 2));
    ctx.stroke();
  }

  // Cute round amber & sapphire cabochon gems (matching altar_rune_arch_bg.jpg!)
  if (showGems && w >= 48 && h >= 28) {
    const gOff = Math.max(7.5, Math.min(11, radius * 0.48));
    const gr = Math.min(3.5, Math.max(2.6, h * 0.065));
    const gems = [
      { gx: x + gOff, gy: y + gOff, top: '#93c5fd', mid: '#3b82f6', bot: '#1e40af' },
      { gx: x + w - gOff, gy: y + gOff, top: '#fde68a', mid: '#f59e0b', bot: '#92400e' },
      { gx: x + gOff, gy: y + h - gOff, top: '#fde68a', mid: '#f59e0b', bot: '#92400e' },
      { gx: x + w - gOff, gy: y + h - gOff, top: '#93c5fd', mid: '#3b82f6', bot: '#1e40af' },
    ];
    gems.forEach((g) => {
      ctx.beginPath();
      ctx.arc(g.gx, g.gy, gr + 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#3b2110';
      ctx.fill();
      const gg = ctx.createRadialGradient(g.gx - gr * 0.3, g.gy - gr * 0.35, 0.4, g.gx, g.gy, gr);
      gg.addColorStop(0, g.top);
      gg.addColorStop(0.55, g.mid);
      gg.addColorStop(1, g.bot);
      ctx.beginPath();
      ctx.arc(g.gx, g.gy, gr, 0, Math.PI * 2);
      ctx.fillStyle = gg;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(g.gx - gr * 0.32, g.gy - gr * 0.32, gr * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
    });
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
  // Always use plump Q-style rounded corners (never sharp gothic hexagons)
  const radius = Math.min(h / 2, opts.radius ?? Math.round(h * 0.44));

  const palette = disabled
    ? { top: '#94a3b8', mid: '#64748b', bot: '#475569', border: '#cbd5e1', lip: '#334155', ink: '#1e293b' }
    : tone === 'cyan' || tone === 'blue'
      ? { top: '#93e1ff', mid: '#22a6e8', bot: '#0b6da6', border: active ? '#fef08a' : '#d8f4ff', lip: '#084e78', ink: '#1d3247' }
      : tone === 'emerald'
        ? { top: '#86efac', mid: '#16b981', bot: '#058458', border: active ? '#fef08a' : '#d1fae5', lip: '#06573b', ink: '#12382b' }
        : tone === 'crimson'
          ? { top: '#ff9696', mid: '#e2433d', bot: '#a8221e', border: active ? '#fffbeb' : '#ffe4e6', lip: '#711412', ink: '#3d1512' }
          : tone === 'rose'
            ? { top: '#fdb5a0', mid: '#dc5d3a', bot: '#9e3319', border: active ? '#fef08a' : '#ffedd5', lip: '#6c2010', ink: '#3b1810' }
            : tone === 'bronze'
              ? { top: '#b8844c', mid: '#80532c', bot: '#56341a', border: active ? '#fde047' : '#f4cf7a', lip: '#3b2110', ink: '#2c1709' }
              : tone === 'gold'
                ? { top: '#fef08a', mid: '#f5b82e', bot: '#c57f14', border: active ? '#fffbeb' : '#fef3c7', lip: '#8a530b', ink: '#3b2110' }
                : { top: '#fdd876', mid: '#ec9c2c', bot: '#bc6d12', border: active ? '#fffbeb' : '#fef08a', lip: '#84490a', ink: '#3b2110' };

  ctx.save();
  // Soft drop shadow
  ctx.fillStyle = 'rgba(28, 15, 6, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x, y + 3.5, w, h, radius);
  ctx.fill();

  // Chunky warm dark-brown outer cartoon outline
  ctx.fillStyle = palette.ink;
  ctx.beginPath();
  ctx.roundRect(x - 1.4, y - 1.4, w + 2.8, h + 4.4, radius + 1.4);
  ctx.fill();

  // Plump 3D cushion bottom lip
  ctx.fillStyle = palette.lip;
  ctx.beginPath();
  ctx.roundRect(x, y + 2.2, w, h, radius);
  ctx.fill();

  // Main glossy rounded body
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, palette.top);
  grad.addColorStop(0.52, palette.mid);
  grad.addColorStop(1, palette.bot);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h - 1, radius);
  ctx.fill();

  // Cute top jelly-cream specular highlight arc
  if (!disabled && w > 22 && h > 16) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h - 1, radius);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 2, w - 8, Math.max(5, h * 0.36), Math.max(4, radius - 3));
    ctx.fill();
    ctx.restore();
  }

  // Warm rounded rim highlight
  ctx.strokeStyle = opts.borderColor || palette.border;
  ctx.lineWidth = active ? 2.0 : 1.3;
  ctx.beginPath();
  ctx.roundRect(x + 0.6, y + 0.6, w - 1.2, h - 2.2, Math.max(3, radius - 0.6));
  ctx.stroke();
  ctx.restore();
}

function drawFourPointStar(ctx, cx, cy, r, fill = '#fef08a') {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAltarQMedallionBtn(ctx, img, cx, cy, r, opts = {}) {
  const pulse = opts.pulse ?? 0;
  const isActive = Boolean(opts.active);
  const isGuide = Boolean(opts.guideTarget);
  const accent = opts.accent || '#fde047';
  const time = opts.time || 0;
  const bob = opts.bob ?? 0;
  const cyDraw = cy + bob;
  const scale = isGuide ? 1.07 + pulse * 0.06 : isActive ? 1.05 : 1;
  const rr = r * scale;

  ctx.save();
  // Soft cute ground shadow ellipse
  ctx.fillStyle = 'rgba(38, 20, 8, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.96, rr * 0.72, rr * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft luminous halo behind button
  const haloR = rr + (isGuide ? 8 + pulse * 6 : isActive ? 6 + pulse * 3 : 3.5 + pulse * 2);
  const halo = ctx.createRadialGradient(cx, cyDraw, rr * 0.75, cx, cyDraw, haloR + 5);
  if (isGuide) {
    halo.addColorStop(0, 'rgba(254, 240, 138, 0.78)');
    halo.addColorStop(0.65, 'rgba(250, 204, 21, 0.38)');
    halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  } else if (isActive) {
    halo.addColorStop(0, 'rgba(254, 240, 138, 0.58)');
    halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  } else {
    halo.addColorStop(0, 'rgba(255, 250, 224, 0.34)');
    halo.addColorStop(1, 'rgba(255, 250, 224, 0)');
  }
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cyDraw, haloR + 5, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing guide/active ring
  if (isGuide || isActive) {
    ctx.strokeStyle = isGuide ? '#fef08a' : accent;
    ctx.lineWidth = isGuide ? 2.6 : 2.0;
    ctx.globalAlpha = 0.8 + pulse * 0.2;
    ctx.beginPath();
    ctx.arc(cx, cyDraw, rr + 4 + pulse * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Cute chunky chocolate cartoon outer outline
  ctx.beginPath();
  ctx.arc(cx, cyDraw, rr + 3.6, 0, Math.PI * 2);
  ctx.fillStyle = '#4a2810';
  ctx.fill();

  // Plump glossy honey-cream button bezel (uniform crisp roundness across all buttons!)
  const rimGrad = ctx.createLinearGradient(cx, cyDraw - rr - 2, cx, cyDraw + rr + 2);
  rimGrad.addColorStop(0, '#fff7d6');
  rimGrad.addColorStop(0.42, isGuide || isActive ? '#fde047' : '#f7c552');
  rimGrad.addColorStop(1, '#c87e22');
  ctx.beginPath();
  ctx.arc(cx, cyDraw, rr + 2.1, 0, Math.PI * 2);
  ctx.fillStyle = rimGrad;
  ctx.fill();

  // Inner subtle chocolate divider ring
  ctx.beginPath();
  ctx.arc(cx, cyDraw, rr - 0.5, 0, Math.PI * 2);
  ctx.fillStyle = '#5c3317';
  ctx.fill();

  // Full-bleed adorable Q-style chibi icon clipped cleanly into a crisp circle
  const innerR = rr - 1.5;
  if (img && img.width && img.height) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cyDraw, innerR, 0, Math.PI * 2);
    ctx.clip();
    const drawSz = innerR * 2.04;
    ctx.drawImage(img, cx - drawSz / 2, cyDraw - drawSz / 2, drawSz, drawSz);

    // Cute bubbly jelly glass highlight arc across upper curve
    const shine = ctx.createLinearGradient(cx, cyDraw - innerR, cx, cyDraw - innerR * 0.22);
    shine.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.ellipse(cx, cyDraw - innerR * 0.58, innerR * 0.62, innerR * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (opts.fallbackIcon) {
    drawVectorIcon(ctx, opts.fallbackIcon, cx, cyDraw, innerR * 0.9, accent, 2.4);
  }

  // Tiny crisp white specular sparkle dot on top-left bezel
  ctx.beginPath();
  ctx.arc(cx - rr * 0.58, cyDraw - rr * 0.62, Math.max(1.3, rr * 0.08), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();

  // Tiny twinkling cartoon stars when guide target or active
  if (isGuide || isActive) {
    for (let s = 0; s < 3; s++) {
      const ang = time * 1.5 + (s * Math.PI * 2) / 3;
      const sx = cx + Math.cos(ang) * (rr + 6);
      const sy = cyDraw + Math.sin(ang) * (rr + 6);
      const sr = (isGuide ? 3.8 : 2.8) * (0.75 + 0.25 * Math.sin(time * 5 + s * 2));
      drawFourPointStar(ctx, sx, sy, sr, '#fef08a');
    }
  }
  ctx.restore();
}

function getAltarRuneArtKey(color, rarity, tier) {
  if (rarity === 'crimson' || tier === 4) {
    if (color === 'blue') return 'altar_rune_art_crimson_blue';
    if (color === 'gold') return 'altar_rune_art_crimson_gold';
    return 'altar_rune_art_crimson';
  }
  if (color === 'blue') return 'altar_rune_art_blue';
  if (color === 'gold') return 'altar_rune_art_gold';
  return 'altar_rune_art_red';
}

function getAltarRarityPower(rarity) {
  if (rarity === 'crimson') return 5;
  if (rarity === 'mythic') return 4;
  if (rarity === 'rare') return 3;
  if (rarity === 'epic') return 2;
  if (rarity === 'uncommon') return 1;
  return 0;
}

function drawAltarMedallion(ctx, color, cx, cy, r, opts = {}) {
  const setDef = opts.setId && ALTAR_RUNE_SETS[opts.setId] ? ALTAR_RUNE_SETS[opts.setId] : null;
  const colMeta = ALTAR_COLOR_META[color] || ALTAR_COLOR_META.gold;
  const accent =
    opts.rarity === 'crimson' || opts.tier === 4
      ? '#ff3b3b'
      : opts.ringColor || (setDef ? setDef.accent : colMeta.color);
  const iconKey = setDef ? setDef.icon : getRuneColorIcon(color);
  const alpha = opts.alpha ?? 1;
  const spriteKey = getAltarRuneArtKey(color, opts.rarity, opts.tier);
  const art = getSprite(spriteKey);

  ctx.save();
  ctx.globalAlpha = alpha;
  // Frameless bespoke AI rune artwork (zero circular brown background!)
  if (art) {
    const auraR = r * (opts.auraScale || 1.48);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aura = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, auraR);
    aura.addColorStop(0, `${accent}70`);
    aura.addColorStop(0.55, `${accent}24`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawSz = r * (opts.artScale || 2.38);
    const iw = art.naturalWidth || art.width || 1;
    const ih = art.naturalHeight || art.height || 1;
    const sc = drawSz / Math.max(iw, ih);
    const dw = iw * sc;
    const dh = ih * sc;
    ctx.drawImage(art, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
    return;
  }

  // Sleek shimmering crystal placeholder during the brief load frame (no crude flat vector icon)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const aura = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r * 1.35);
  aura.addColorStop(0, `${accent}aa`);
  aura.addColorStop(0.55, `${accent}33`);
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = `${accent}cc`;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.55);
  ctx.lineTo(cx + r * 0.36, cy);
  ctx.lineTo(cx, cy + r * 0.55);
  ctx.lineTo(cx - r * 0.36, cy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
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
  if (kind === 'coin') {
    drawResourceIcon(ctx, 'coin', cx, cy, size);
    return;
  }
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

function drawAltarCostButtonContent(ctx, label, costs, x, y, w, h, opts = {}) {
  const fill = opts.fill || '#ffffff';
  const stroke = opts.stroke || '#0b3c5d';
  const labelSize = opts.labelSize || 12.5;
  const costSize = opts.costSize || 10.5;
  const iconSz = opts.iconSz || 13.5;
  const costGap = opts.costGap ?? 6;
  const midGap = opts.midGap ?? 8;
  const cy = y + h / 2;

  ctx.save();
  ctx.font = `900 ${labelSize}px ${FONT_STACK}`;
  const labelW = ctx.measureText(label).width;

  ctx.font = `900 ${costSize}px ${FONT_NUM}`;
  const itemWidths = costs.map((c) => iconSz + 2.5 + ctx.measureText(String(c.amount)).width);
  const costsW = itemWidths.reduce((a, b) => a + b, 0) + costGap * Math.max(0, costs.length - 1);

  const rawTotalW = labelW + (costs.length > 0 ? midGap + costsW : 0);
  const maxContentW = Math.max(40, w - 18);
  const scale = rawTotalW > maxContentW ? maxContentW / rawTotalW : 1;

  ctx.translate(x + w / 2, cy);
  if (scale < 1) ctx.scale(scale, scale);

  let curX = -rawTotalW / 2;
  drawOutlinedText(ctx, label, curX, 0.5, {
    font: `900 ${labelSize}px ${FONT_STACK}`,
    fill,
    stroke,
    lineWidth: 2.2,
    align: 'left',
  });
  curX += labelW + midGap;

  costs.forEach((c, idx) => {
    drawAltarIcon(ctx, c.kind, curX + iconSz / 2, 0, iconSz);
    drawOutlinedText(ctx, `${c.amount}`, curX + iconSz + 2.5, 0.5, {
      font: `900 ${costSize}px ${FONT_NUM}`,
      fill: c.color || fill,
      stroke,
      lineWidth: 2.0,
      align: 'left',
    });
    curX += itemWidths[idx] + costGap;
  });
  ctx.restore();
}

function drawAltarItemPill(ctx, kind, text, x, y, w, h, opts = {}) {
  const bg = opts.bg || 'rgba(42, 23, 11, 0.86)';
  const border = opts.border || 'rgba(232, 182, 88, 0.78)';
  const textColor = opts.textColor || '#fffbeb';
  const strokeColor = opts.strokeColor || '#261408';
  const iconSz = opts.iconSz || Math.min(h - 4, 20);
  const fontSize = opts.fontSize || 10.5;
  const r = Math.min(h / 2, opts.radius ?? Math.round(h / 2));
  ctx.save();
  // Soft plump recessed well
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  // Subtle top glossy curve inside well
  if (w > 18 && h > 14) {
    ctx.fillStyle = 'rgba(255, 244, 204, 0.1)';
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 1.5, w - 6, Math.max(4, h * 0.34), Math.max(2, r - 2));
    ctx.fill();
  }

  ctx.strokeStyle = border;
  ctx.lineWidth = opts.borderWidth || 1.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  const iconX = x + 5.5 + iconSz / 2;
  const cy = y + h / 2;
  drawAltarIcon(ctx, kind, iconX, cy, iconSz);
  drawOutlinedText(ctx, text, iconX + iconSz / 2 + 4.5, cy + 0.5, {
    font: `900 ${fontSize}px ${FONT_NUM}`,
    fill: textColor,
    stroke: strokeColor,
    lineWidth: 2.3,
    align: 'left',
    maxWidth: Math.max(18, w - iconSz - 13),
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
  /**
   * @param {any} save
   * @param {any} onUpdateSave
   * @param {any} onExitToHomeland
   * @param {((floorCfg: any, costStamina: number, costGems: number) => void) | null} [onStartTrial]
   */
  constructor(save, onUpdateSave, onExitToHomeland, onStartTrial = null) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onExitToHomeland = onExitToHomeland;
    this.onStartTrial = onStartTrial;
    this.animTime = 0;
    this.toastMsg = null;
    this.toastTimer = 0;
    this.toastTone = 'default';
    this.showStaminaCountdown = false;
    this._blockedPulse = {};
    this._blockedWarnIdx = {};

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
    this.forgePrevColor = 'red';
    this.forgeColorFade = 1;
    this.forgeSelectedTier = 1; // 1 | 2 | 3
    this.forgeHammering = null; // { tier, color, strikes, maxStrikes, perfectCount }
    this.forgeHammerAnim = 0;
    this.forgeFx = {
      phase: 'idle', // 'idle' | 'infusing' | 'hammering' | 'revealing'
      timer: 0,
      infuseDur: 0.65,
      swingTimer: 0,
      swingDur: 0.36,
      swingHitDone: false,
      flash: 0,
      flashColor: '#fef08a',
      shake: 0,
      errorShake: 0,
      temperPhase: 0,
      lastCallout: null,
      revealTime: 0,
      particles: [],
      rings: [],
      bolts: [],
      orbs: [],
      ambients: [],
      ambientColor: null,
    };
    this.lastForgedRune = null;
    this.wellFx = {
      ripples: [],
      particles: [],
      ambients: [],
      wisps: [],
      coin: null,
      bloom: 0,
      flash: 0,
      callout: null,
      idleRippleTimer: 0.4,
      lastDragAt: 0,
      lastDragPt: null,
      attract: null, // { x, y, timer }
      pool: null,    // { cx, cy, rx, ry, cardX, cardY, cardW, cardH }
      petalRotation: 0,
    };
    this.matrixFx = {
      rings: [],
      particles: [],
      bolts: [],
      beams: [],
      callouts: [],
      nodePop: {},
      ambients: [],
      flash: 0,
      flashColor: '#fde047',
      shake: 0,
      thunderTick: 0.9,
      elementTick: 0.2,
      prevKey: null,
      lastGeom: null,
    };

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
    this._panTarget = null;
    this._lastAppliedPan = null;
    this._lastGuideFocusKey = null;
    this._topResOffset = 0;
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
      GAME_IMAGES.altarBtnMatrix,
      GAME_IMAGES.altarBtnForge,
      GAME_IMAGES.altarBtnTrial,
      GAME_IMAGES.altarBtnWell,
      GAME_IMAGES.altarBtnSearch,
      GAME_IMAGES.forgeChamberRed,
      GAME_IMAGES.forgeChamberBlue,
      GAME_IMAGES.forgeChamberGold,
      GAME_IMAGES.altarRuneArchBg,
      GAME_IMAGES.altarRuneMandala,
      'assets/ruins/altar_rune_art_red.jpg',
      'assets/ruins/altar_rune_art_blue.jpg',
      'assets/ruins/altar_rune_art_gold.jpg',
      'assets/ruins/altar_rune_art_crimson.jpg',
      'assets/ruins/altar_rune_art_crimson_blue.jpg',
      'assets/ruins/altar_rune_art_crimson_gold.jpg',
    ].forEach((p) => getArt(p));
    [
      'altar_rune_art_red',
      'altar_rune_art_blue',
      'altar_rune_art_gold',
      'altar_rune_art_crimson',
      'altar_rune_art_crimson_blue',
      'altar_rune_art_crimson_gold',
    ].forEach((k) => getSprite(k));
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

  showToast(msg, tone = 'default') {
    this.toastMsg = msg;
    this.toastTimer = tone === 'danger' ? 2.8 : 2.4;
    this.toastTone = tone;
  }

  /** 判断被封锁的祭坛路口是否已解锁（解锁后独立路障物件会自动清除） */
  isExitUnlocked(exitId) {
    return Array.isArray(this.save?.altarUnlockedExits) && this.save.altarUnlockedExits.includes(exitId);
  }

  /** 解锁指定祭坛路口并移除对应独立路障物件 */
  unlockExit(exitId) {
    if (!exitId || this.isExitUnlocked(exitId)) return false;
    const prev = Array.isArray(this.save?.altarUnlockedExits) ? this.save.altarUnlockedExits : [];
    const next = [...prev, exitId];
    this.save = { ...this.save, altarUnlockedExits: next };
    if (this.onUpdateSave) {
      this.onUpdateSave((cur) => ({
        ...cur,
        altarUnlockedExits: Array.from(new Set([...(cur.altarUnlockedExits || []), exitId])),
      }));
    }
    return true;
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
      this._resetForgeSession();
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

  _focusCameraOn(xPct, yPct, minZoom = 0.85, instant = false) {
    const W = this.pan.viewW || this.viewportW || 390;
    const H = this.pan.viewH || this.viewportH || 780;
    const nextZoom = Math.max(this.pan.zoomFloor || 0.6, Math.min(1, Math.max(this.pan.zoom, minZoom)));
    const mapW = Math.round(this.pan.baseMapW * nextZoom);
    const mapH = Math.round(this.pan.baseMapH * nextZoom);
    const minX = W - mapW;
    const minY = H - mapH;
    const targetX = Math.max(minX, Math.min(0, Math.round(W / 2 - (xPct / 100) * mapW)));
    const targetY = Math.max(minY, Math.min(0, Math.round(H / 2 - (yPct / 100) * mapH)));
    if (instant || !this.pan.initialized) {
      this.pan.zoom = nextZoom;
      this.pan.x = targetX;
      this.pan.y = targetY;
      this._panTarget = null;
      this._lastAppliedPan = { x: targetX, y: targetY, zoom: nextZoom };
    } else {
      this._panTarget = { x: targetX, y: targetY, zoom: nextZoom };
      this._lastAppliedPan = { x: this.pan.x, y: this.pan.y, zoom: this.pan.zoom };
    }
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
      if (this.toastTimer <= 0) {
        this.toastMsg = null;
        this.toastTone = 'default';
      }
    }
    if (this._blockedPulse) {
      for (const k of Object.keys(this._blockedPulse)) {
        if (this._blockedPulse[k] > 0) {
          this._blockedPulse[k] = Math.max(0, this._blockedPulse[k] - step);
        }
      }
    }
    this._updateWellFx(step);
    if (this.forgeHammerAnim > 0) this.forgeHammerAnim = Math.max(0, this.forgeHammerAnim - step);
    this._updateForgeFx(step);
    this._updateMatrixFx(step);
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

    // Smooth camera focus interpolation (cancels immediately if user drags/pinches map)
    if (this._panTarget && this.pan.initialized) {
      if (
        this._lastAppliedPan &&
        (Math.abs(this.pan.x - this._lastAppliedPan.x) > 2 ||
          Math.abs(this.pan.y - this._lastAppliedPan.y) > 2 ||
          Math.abs(this.pan.zoom - this._lastAppliedPan.zoom) > 0.01)
      ) {
        this._panTarget = null;
        this._lastAppliedPan = null;
      } else {
        const k = Math.min(1, step * 7.5);
        const dz = this._panTarget.zoom - this.pan.zoom;
        const dx = this._panTarget.x - this.pan.x;
        const dy = this._panTarget.y - this.pan.y;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(dz) < 0.004) {
          this.pan.zoom = this._panTarget.zoom;
          this.pan.x = this._panTarget.x;
          this.pan.y = this._panTarget.y;
          this._panTarget = null;
          this._lastAppliedPan = null;
        } else {
          this.pan.zoom += dz * k;
          this.pan.x += dx * k;
          this.pan.y += dy * k;
          this._lastAppliedPan = { x: this.pan.x, y: this.pan.y, zoom: this.pan.zoom };
        }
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
    if (!node) {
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
          sx: node.xPct,
          sy: Math.min(94, node.yPct + 12),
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

    // 1. Base tap-to-walk terrain layer (only active during on-map Trial Boss dodge phase)
    if (this.trialBoss) {
      hits.add(0, safeTop + 62, W, Math.max(0, H - safeTop - safeBottom - 124), (pt) => {
        if (!pt) return;
        const tapXPct = ((pt.x - ox) / mapW) * 100;
        const tapYPct = ((pt.y - oy) / mapH) * 100;
        this._walkHeroTo(tapXPct, tapYPct, null);
      });
    }

    // 2. Hero destination ripple (only during Trial Boss) & Boss ground-slam telegraph hazard right on terrain!
    if (this.trialBoss && this.heroPos.rippleTimer > 0) {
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
    const deferredEncounterOverlays = [];
    this._renderMapNodes(ctx, ox, oy, mapW, mapH, zoom, hits, W, H, safeTop, safeBottom, deferredEncounterOverlays);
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
    if (this.trialBoss) {
      this._renderHeroOnMap(ctx, ox, oy, mapW, mapH, zoom);
    }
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

    // 9.5 Engaged encounter UI overlays (coffer rune-memory panel, crystal resonance prompt, golem weak-spots)
    // drawn strictly above the hero, floaters, landmarks, and map layer so the character never stands on top of UI.
    if (deferredEncounterOverlays.length > 0) {
      deferredEncounterOverlays.forEach((drawOverlay) => drawOverlay());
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
      const isDanger = this.toastTone === 'danger';
      ctx.save();
      ctx.font = `800 12px ${FONT_STACK}`;
      const tw = Math.min(W - 32, Math.max(180, ctx.measureText(this.toastMsg).width + 36));
      const tx = (W - tw) / 2;
      const guideOpen = this._getGuideStep() > 0 && !this.trialBoss && !this.activeEncounter;
      const ty = safeTop + (guideOpen ? 112 : 66) + (this.powerGainBanner ? 38 : 0);
      drawAltarBarPanel(ctx, tx, ty, tw, 34, isDanger
        ? {
            radius: 12,
            borderColor: '#f87171',
            frameTop: '#fecaca',
            frameBot: '#b91c1c',
            borderWidth: 2,
            cornerDiamonds: false,
          }
        : {
            radius: 10,
            borderColor: '#f5d07a',
            borderWidth: 1.7,
            cornerDiamonds: true,
          });
      drawOutlinedText(ctx, this.toastMsg, W / 2, ty + 17, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: isDanger ? '#ffe4e6' : '#fef3c7',
        stroke: isDanger ? '#450a0a' : '#1b1006',
        lineWidth: 2.6,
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

  _updateMatrixFx(dt) {
    const fx = this.matrixFx;
    if (!fx) return;
    if (this.activeStation !== 'matrix') {
      fx.prevKey = null;
      return;
    }
    if (fx.flash > 0) fx.flash = Math.max(0, fx.flash - dt * 2.2);
    if (fx.shake > 0) fx.shake = Math.max(0, fx.shake - dt * 28);

    // Decay socket pop spring impulses
    Object.keys(fx.nodePop).forEach((k) => {
      fx.nodePop[k] = Math.max(0, fx.nodePop[k] - dt * 3.2);
      if (fx.nodePop[k] <= 0) delete fx.nodePop[k];
    });

    // Update rings
    for (let i = fx.rings.length - 1; i >= 0; i--) {
      const r = fx.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        fx.rings.splice(i, 1);
        continue;
      }
      const p = 1 - r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - p, 2.4);
      r.r = r.startR + (r.maxR - r.startR) * ease;
      r.rot += (r.vRot || 0) * dt;
    }

    // Update beams
    for (let i = fx.beams.length - 1; i >= 0; i--) {
      const b = fx.beams[i];
      b.life -= dt;
      if (b.life <= 0) fx.beams.splice(i, 1);
    }

    // Update bolts
    for (let i = fx.bolts.length - 1; i >= 0; i--) {
      const b = fx.bolts[i];
      b.life -= dt;
      if (b.life <= 0) fx.bolts.splice(i, 1);
    }

    // Update particles
    for (let i = fx.particles.length - 1; i >= 0; i--) {
      const pt = fx.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        fx.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += (pt.gravity || 0) * dt;
      pt.vx *= Math.pow(pt.drag || 0.92, dt * 60);
      pt.rot += (pt.vRot || 0) * dt;
    }

    // Update floating artistic callout banners
    for (let i = fx.callouts.length - 1; i >= 0; i--) {
      const c = fx.callouts[i];
      c.life -= dt;
      c.y -= (c.rise || 18) * dt;
      if (c.life <= 0) fx.callouts.splice(i, 1);
    }

    // Spawn & drift cozy floating starlight motes inside the arched sanctuary
    const g = fx.lastGeom;
    if (g) {
      while (fx.ambients.length < 22) {
        const edgeSide = Math.random() < 0.5 ? 0 : 1;
        fx.ambients.push({
          x: g.cardX + 36 + Math.random() * Math.max(40, g.cardW - 72),
          y: g.cardY + 46 + Math.random() * Math.max(60, g.archH - 96),
          vx: (Math.random() - 0.5) * 10,
          vy: -6 - Math.random() * 14,
          size: 1.5 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
          color: edgeSide === 0 ? '#fde68a' : '#e0f2fe',
          alpha: 0.25 + Math.random() * 0.45,
        });
      }
      for (let i = 0; i < fx.ambients.length; i++) {
        const a = fx.ambients[i];
        a.phase += dt * 2.4;
        a.x += (a.vx + Math.sin(a.phase * 0.8) * 6) * dt;
        a.y += a.vy * dt;
        if (a.y < g.cardY + 34 || a.x < g.cardX + 20 || a.x > g.cardX + g.cardW - 20) {
          a.x = g.cardX + 36 + Math.random() * Math.max(40, g.cardW - 72);
          a.y = g.cardY + g.archH - 42;
          const activeColors = g.activeElementColors || [];
          a.color = activeColors.length > 0 && Math.random() < 0.55
            ? activeColors[Math.floor(Math.random() * activeColors.length)]
            : Math.random() < 0.72
              ? '#fde68a'
              : '#bae6fd';
        }
      }

      // Live persistent elemental wisps rising around active set runes
      fx.elementTick -= dt;
      if (fx.elementTick <= 0 && g.activeSetNodes && g.activeSetNodes.length > 0) {
        fx.elementTick = 0.26;
        const pick = g.activeSetNodes[Math.floor(Math.random() * g.activeSetNodes.length)];
        const ang = Math.random() * Math.PI * 2;
        if (pick.color === 'red') {
          fx.particles.push({
            x: pick.cx + Math.cos(ang) * pick.r * 0.82,
            y: pick.cy + Math.sin(ang) * pick.r * 0.65,
            vx: (Math.random() - 0.5) * 14,
            vy: -24 - Math.random() * 20,
            size: 2.8 + Math.random() * 2.4,
            color: Math.random() < 0.5 ? '#fb923c' : '#fde047',
            life: 0.72,
            maxLife: 0.72,
            kind: 'ember',
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 4,
            gravity: -12,
          });
        } else if (pick.color === 'blue') {
          fx.particles.push({
            x: pick.cx + Math.cos(ang) * pick.r * 0.92,
            y: pick.cy + Math.sin(ang) * pick.r * 0.92,
            vx: Math.cos(ang) * 8,
            vy: -12 - Math.random() * 14,
            size: 3.2 + Math.random() * 2.2,
            color: Math.random() < 0.5 ? '#7dd3fc' : '#e0f2fe',
            life: 0.92,
            maxLife: 0.92,
            kind: 'crystal',
            rot: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 2.5,
            gravity: 6,
          });
        } else {
          fx.particles.push({
            x: pick.cx + Math.cos(ang) * pick.r * 0.95,
            y: pick.cy + Math.sin(ang) * pick.r * 0.95,
            vx: Math.cos(ang) * 20,
            vy: Math.sin(ang) * 20,
            size: 3.0 + Math.random() * 2.0,
            color: Math.random() < 0.5 ? '#fef08a' : '#facc15',
            life: 0.48,
            maxLife: 0.48,
            kind: 'star',
            rot: Math.random() * Math.PI,
            vRot: 5,
            gravity: 0,
          });
        }
      }

      // Periodic brief golden micro-lightning arcing between active Thunder set runes
      fx.thunderTick -= dt;
      if (fx.thunderTick <= 0) {
        fx.thunderTick = 1.35 + Math.random() * 1.1;
        const goldNodes = (g.activeSetNodes || []).filter((n) => n.color === 'gold');
        if (goldNodes.length >= 2) {
          const a = goldNodes[Math.floor(Math.random() * goldNodes.length)];
          const others = goldNodes.filter((o) => o !== a);
          const b = others[Math.floor(Math.random() * others.length)];
          if (a && b) {
            fx.bolts.push({
              x1: a.cx,
              y1: a.cy,
              x2: b.cx,
              y2: b.cy,
              color: '#fef08a',
              life: 0.28,
              maxLife: 0.28,
              width: 2.2,
              seed: Math.random() * 99,
            });
          }
        }
      }
    }
  }

  _spawnMatrixNodeBurst(cx, cy, color, elementKind = 'star', scale = 1) {
    const fx = this.matrixFx;
    if (!fx) return;
    if (elementKind === 'blue') {
      fx.rings.push({
        x: cx, y: cy, r: 10, startR: 10, maxR: 78 * scale,
        color: '#7dd3fc', life: 0.88, maxLife: 0.88, kind: 'snowflake', rot: Math.random() * Math.PI, vRot: 1.4, width: 2.4,
      });
      fx.rings.push({
        x: cx, y: cy, r: 8, startR: 8, maxR: 56 * scale,
        color: '#e0f2fe', life: 0.64, maxLife: 0.64, kind: 'shock', rot: 0, vRot: 0, width: 3.0,
      });
    } else if (elementKind === 'red') {
      fx.rings.push({
        x: cx, y: cy, r: 10, startR: 10, maxR: 72 * scale,
        color: '#fb923c', life: 0.72, maxLife: 0.72, kind: 'double', rot: 0, vRot: 0, width: 3.4,
      });
      fx.rings.push({
        x: cx, y: cy, r: 8, startR: 8, maxR: 92 * scale,
        color: '#f43f5e', life: 0.84, maxLife: 0.84, kind: 'shock', rot: 0, vRot: 0, width: 2.2,
      });
    } else if (elementKind === 'gold') {
      fx.rings.push({
        x: cx, y: cy, r: 10, startR: 10, maxR: 84 * scale,
        color: '#fde047', life: 0.68, maxLife: 0.68, kind: 'mandala', rot: Math.random(), vRot: -2.2, width: 2.6,
      });
    } else if (elementKind === 'affix') {
      fx.rings.push({
        x: cx, y: cy, r: 10, startR: 10, maxR: 74 * scale,
        color: '#c4b5fd', life: 0.76, maxLife: 0.76, kind: 'mandala', rot: 0, vRot: 3.2, width: 2.4,
      });
      fx.rings.push({
        x: cx, y: cy, r: 12, startR: 12, maxR: 92 * scale,
        color: '#67e8f9', life: 0.88, maxLife: 0.88, kind: 'double', rot: 0, vRot: 0, width: 2.0,
      });
    } else {
      fx.rings.push({
        x: cx, y: cy, r: 12, startR: 12, maxR: 88 * scale,
        color: color || '#fde047', life: 0.82, maxLife: 0.82, kind: 'mandala', rot: 0, vRot: 1.6, width: 2.6,
      });
    }
    const count = Math.round(16 * scale);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = (55 + Math.random() * 95) * scale;
      const kind = elementKind === 'red'
        ? Math.random() < 0.6 ? 'ember' : 'petal'
        : elementKind === 'blue'
          ? 'crystal'
          : elementKind === 'gold'
            ? 'star'
            : Math.random() < 0.5 ? 'star' : 'crystal';
      fx.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (elementKind === 'red' ? 28 : 10),
        size: (3.2 + Math.random() * 3.4) * Math.min(1.25, scale),
        color: i % 3 === 0 ? '#fffbeb' : color || '#fde047',
        life: 0.56 + Math.random() * 0.42,
        maxLife: 0.98,
        kind,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        gravity: elementKind === 'red' ? -36 : elementKind === 'blue' ? 14 : 8,
        drag: 0.91,
      });
    }
  }

  _spawnMatrixSetBanner(x, y, text, sub = '', color = '#fde047', stroke = '#4a1d08') {
    const fx = this.matrixFx;
    if (!fx) return;
    fx.callouts.push({
      x,
      y,
      text,
      sub,
      color,
      stroke,
      life: 1.85,
      maxLife: 1.85,
      rise: 16,
    });
  }

  _triggerMatrixInlayFx(nodeId, rune) {
    const fx = this.matrixFx;
    if (!fx) return;
    fx.nodePop[nodeId] = 1;
    const g = fx.lastGeom;
    const pos = g && g.nodePos ? g.nodePos[nodeId] : null;
    if (!pos) return;
    const colHex = ALTAR_COLOR_META[rune.color]?.color || '#fde047';
    this._spawnMatrixNodeBurst(pos.cx, pos.cy, colHex, rune.color, 0.92);
    fx.flash = Math.max(fx.flash, 0.2);
    fx.flashColor = colHex;
    // Snap energy pulse beams toward all connected lit neighbors
    const nodeMap = this._getConstellationMap(this.save.altarRunes || [], this.save.altarPlacements || []);
    CONSTELLATION_EDGES.forEach(([aId, bId]) => {
      const otherId = aId === nodeId ? bId : bId === nodeId ? aId : null;
      if (!otherId || !nodeMap[otherId] || !g.nodePos[otherId]) return;
      const np = g.nodePos[otherId];
      fx.beams.push({
        x1: pos.cx, y1: pos.cy, x2: np.cx, y2: np.cy,
        color: colHex, life: 0.45, maxLife: 0.45,
      });
    });
  }

  _triggerMatrixActionFx(kind, nodeId, color, title, sub = '') {
    const fx = this.matrixFx;
    if (!fx) return;
    if (nodeId) fx.nodePop[nodeId] = 1;
    const g = fx.lastGeom;
    const pos = nodeId && g && g.nodePos ? g.nodePos[nodeId] : null;
    const cx = pos ? pos.cx : g ? g.triCx : 200;
    const cy = pos ? pos.cy : g ? g.triCy : 260;
    if (kind === 'starup') {
      this._spawnMatrixNodeBurst(cx, cy, '#fde047', 'star', 1.38);
      fx.flash = Math.max(fx.flash, 0.34);
      fx.flashColor = '#fde047';
      fx.shake = Math.max(fx.shake, 4.5);
    } else if (kind === 'reforge') {
      this._spawnMatrixNodeBurst(cx, cy, color || '#c4b5fd', 'affix', 1.2);
      fx.flash = Math.max(fx.flash, 0.26);
      fx.flashColor = '#c4b5fd';
      fx.shake = Math.max(fx.shake, 2.5);
    } else {
      this._spawnMatrixNodeBurst(cx, cy, color || '#38bdf8', 'star', 1.0);
      fx.flash = Math.max(fx.flash, 0.18);
      fx.flashColor = color || '#38bdf8';
    }
    if (title) {
      this._spawnMatrixSetBanner(cx, Math.max(84, cy - 38), title, sub, kind === 'reforge' ? '#e9d5ff' : '#fef08a', '#2e1606');
    }
  }

  _detectMatrixStateTransitions(matrix, nodePos, nodeMap, triCx, triCy) {
    const fx = this.matrixFx;
    if (!fx) return;
    const namedMap = {};
    (matrix.activeNamedSets || []).forEach((ns) => {
      namedMap[ns.def.id] = ns.tier;
    });
    const coreMap = {};
    Object.entries(matrix.coreSets || {}).forEach(([cid, cs]) => {
      if (cs && cs.active) coreMap[cid] = cs.tier;
    });
    const starKey = (matrix.centerStarSet && matrix.centerStarSet.key) || 'none';
    const nextSnap = { namedMap, coreMap, starKey };

    if (!fx.prevKey) {
      fx.prevKey = nextSnap;
      return;
    }

    const prev = fx.prevKey;
    fx.prevKey = nextSnap;

    // 1. Newly activated or upgraded Named Set (2pc / 4pc)!
    (matrix.activeNamedSets || []).forEach((ns) => {
      const prevTier = prev.namedMap[ns.def.id] || 0;
      if (ns.tier > prevTier) {
        const elColor = ns.def.color;
        const accent = ns.def.accent || ALTAR_COLOR_META[elColor]?.color || '#fde047';
        const matchNodes = RUNE_CONSTELLATION_NODES
          .filter((n) => {
            const e = nodeMap[n.id];
            const def = e ? getRuneSetDefFromItem(e.rune) : null;
            return def && def.id === ns.def.id && nodePos[n.id];
          })
          .map((n) => ({ id: n.id, ...nodePos[n.id] }));

        matchNodes.forEach((mn) => {
          fx.nodePop[mn.id] = 1;
          this._spawnMatrixNodeBurst(mn.cx, mn.cy, accent, elColor, ns.tier >= 4 ? 1.38 : 1.15);
        });
        // Arc lightning / energy beams connecting every matching set rune!
        for (let i = 0; i < matchNodes.length; i++) {
          const a = matchNodes[i];
          const b = matchNodes[(i + 1) % matchNodes.length];
          if (a && b && a !== b) {
            if (elColor === 'gold') {
              fx.bolts.push({ x1: a.cx, y1: a.cy, x2: b.cx, y2: b.cy, color: '#fef08a', life: 0.65, maxLife: 0.65, width: 3.2, seed: Math.random() * 99 });
            } else {
              fx.beams.push({ x1: a.cx, y1: a.cy, x2: b.cx, y2: b.cy, color: accent, life: 0.72, maxLife: 0.72 });
            }
          }
        }
        fx.flash = Math.max(fx.flash, ns.tier >= 4 ? 0.36 : 0.24);
        fx.flashColor = accent;
        fx.shake = Math.max(fx.shake, ns.tier >= 4 ? 6.5 : 3.8);
        const iconMark = elColor === 'red' ? '✦' : elColor === 'blue' ? '❄' : '⚡';
        this._spawnMatrixSetBanner(
          triCx,
          triCy - 46,
          `${iconMark} ${ns.def.shortName} · ${ns.tier}件${ns.tier >= 4 ? '圆满' : '激活'} ${iconMark}`,
          ns.tier >= 4 ? '四件套装共鸣已开启！' : '独立套装词条已生效',
          elColor === 'blue' ? '#bae6fd' : elColor === 'red' ? '#fed7aa' : '#fef08a',
          '#291205'
        );
      }
    });

    // 2. Newly activated or upgraded Core Set (tier 1 / tier 2)!
    Object.entries(matrix.coreSets || {}).forEach(([cid, cs]) => {
      if (!cs || !cs.active) return;
      const prevTier = prev.coreMap[cid] || 0;
      if (cs.tier > prevTier && nodePos[cid]) {
        const cp = nodePos[cid];
        const col = cs.def.edgeColor || '#fde047';
        fx.nodePop[cid] = 1;
        this._spawnMatrixNodeBurst(cp.cx, cp.cy, col, cs.def.color || 'star', cs.tier === 2 ? 1.48 : 1.2);
        (cs.def.neighbors || []).forEach((nid) => {
          if (nodePos[nid] && nodeMap[nid]) {
            fx.beams.push({ x1: cp.cx, y1: cp.cy, x2: nodePos[nid].cx, y2: nodePos[nid].cy, color: col, life: 0.78, maxLife: 0.78 });
          }
        });
        fx.beams.push({ x1: cp.cx, y1: cp.cy, x2: triCx, y2: triCy, color: '#fef08a', life: 0.85, maxLife: 0.85 });
        fx.shake = Math.max(fx.shake, cs.tier === 2 ? 6.0 : 3.5);
        this._spawnMatrixSetBanner(
          cp.cx,
          Math.max(82, cp.cy - 44),
          `❖ ${cs.def.shortName}核心 · ${cs.tier === 2 ? '圆满' : '启灵'} ❖`,
          cs.matchedPipIds && cs.matchedPipIds.length >= 2 ? '同套共鸣额外 +15%!' : '',
          '#fef08a',
          '#2b1506'
        );
      }
    });

    // 3. Central 8-Pointed Star transformation!
    if (starKey !== 'none' && starKey !== prev.starKey) {
      const sCol = (matrix.centerStarSet && matrix.centerStarSet.haloColor) || '#fde047';
      this._spawnMatrixNodeBurst(triCx, triCy, sCol, 'star', 1.85);
      fx.rings.push({
        x: triCx, y: triCy, r: 18, startR: 18, maxR: 190,
        color: '#fef08a', life: 1.05, maxLife: 1.05, kind: 'mandala', rot: 0, vRot: -1.1, width: 3.0,
      });
      fx.flash = Math.max(fx.flash, 0.42);
      fx.flashColor = sCol;
      fx.shake = Math.max(fx.shake, 7.5);
      this._spawnMatrixSetBanner(
        triCx,
        triCy - 68,
        `★ 中枢「${matrix.centerStarSet.name}」觉醒 ★`,
        matrix.centerStarSet.summary || '',
        '#fffbeb',
        '#3b1b06'
      );
    }
  }

  _renderMatrixFxOverlay(ctx, cardX, cardY, cardW, archH) {
    const fx = this.matrixFx;
    if (!fx) return;

    // Gentle soft screen flash glow on activations
    if (fx.flash > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fx.flash * 0.34;
      ctx.fillStyle = fx.flashColor || '#fde047';
      ctx.fillRect(cardX, cardY, cardW, archH);
      ctx.restore();
    }

    // Energy pulse beams
    for (let i = 0; i < fx.beams.length; i++) {
      const b = fx.beams[i];
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 10 * alpha + 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3 * alpha + 0.8;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Jagged electric lightning bolts
    for (let i = 0; i < fx.bolts.length; i++) {
      const b = fx.bolts[i];
      const alpha = Math.max(0, b.life / b.maxLife);
      const segs = 7;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const drawPath = () => {
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        for (let s = 1; s < segs; s++) {
          const t = s / segs;
          const jitter = Math.sin(s * 12.7 + b.seed + this.animTime * 45) * 10 * alpha;
          const dx = b.x2 - b.x1;
          const dy = b.y2 - b.y1;
          const len = Math.max(1, Math.hypot(dx, dy));
          ctx.lineTo(b.x1 + dx * t - (dy / len) * jitter, b.y1 + dy * t + (dx / len) * jitter);
        }
        ctx.lineTo(b.x2, b.y2);
      };
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = alpha * 0.72;
      ctx.lineWidth = (b.width || 2.5) * 3.1;
      drawPath();
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = alpha;
      ctx.lineWidth = b.width || 2.2;
      drawPath();
      ctx.stroke();
      ctx.restore();
    }

    // Expanding artistic shock / snowflake / mandala / ripple rings
    for (let i = 0; i < fx.rings.length; i++) {
      const rg = fx.rings[i];
      const p = 1 - rg.life / rg.maxLife;
      const alpha = Math.max(0, (1 - p) * (1 - p * 0.25));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.translate(rg.x, rg.y);
      ctx.rotate(rg.rot || 0);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = Math.max(0.8, (rg.width || 2.4) * (1 - p * 0.55));
      if (rg.kind === 'snowflake') {
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * rg.r * 0.3, Math.sin(ang) * rg.r * 0.3);
          ctx.lineTo(Math.cos(ang) * rg.r, Math.sin(ang) * rg.r);
          ctx.stroke();
        }
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          const px = Math.cos(ang) * rg.r * 0.72;
          const py = Math.sin(ang) * rg.r * 0.72;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (rg.kind === 'mandala') {
        ctx.beginPath();
        ctx.arc(0, 0, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4;
          const rr = k % 2 === 0 ? rg.r * 1.08 : rg.r * 0.68;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
          else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (rg.kind === 'double') {
        ctx.beginPath();
        ctx.arc(0, 0, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, rg.r * 0.76, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, rg.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Multi-shape artistic particles (embers, frost crystals, 4-point sparkles, flame petals)
    for (let i = 0; i < fx.particles.length; i++) {
      const pt = fx.particles[i];
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, alpha * 1.2);
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot || 0);
      ctx.fillStyle = pt.color;
      const sz = pt.size * (0.45 + alpha * 0.7);
      if (pt.kind === 'crystal') {
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.35);
        ctx.lineTo(sz * 0.72, 0);
        ctx.lineTo(0, sz * 1.35);
        ctx.lineTo(-sz * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else if (pt.kind === 'star') {
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4;
          const rr = k % 2 === 0 ? sz * 1.5 : sz * 0.42;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
          else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        }
        ctx.closePath();
        ctx.fill();
      } else if (pt.kind === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, sz * 0.58, sz * 1.28, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, sz, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating calligraphic activation banners
    for (let i = 0; i < fx.callouts.length; i++) {
      const c = fx.callouts[i];
      const p = 1 - c.life / c.maxLife;
      const alpha = p < 0.14 ? p / 0.14 : Math.max(0, 1 - (p - 0.14) / 0.86);
      const pop = p < 0.16 ? 0.72 + (p / 0.16) * 0.36 : 1.08 - Math.min(0.08, (p - 0.16) * 0.3);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(c.x, c.y);
      ctx.scale(pop, pop);
      ctx.font = `900 13px ${FONT_STACK}`;
      const bw = Math.min(cardW - 36, Math.max(128, Math.round(ctx.measureText(c.text).width + 32)));
      const bh = c.sub ? 36 : 26;
      ctx.fillStyle = 'rgba(28, 16, 8, 0.88)';
      ctx.strokeStyle = c.color || '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
      ctx.fill();
      ctx.stroke();
      drawOutlinedText(ctx, c.text, 0, c.sub ? -5 : 0.5, {
        font: `900 12px ${FONT_STACK}`,
        fill: c.color || '#fef08a',
        stroke: c.stroke || '#241206',
        lineWidth: 2.6,
        maxWidth: bw - 14,
      });
      if (c.sub) {
        drawOutlinedText(ctx, c.sub, 0, 9.5, {
          font: `800 8.8px ${FONT_STACK}`,
          fill: '#fffbeb',
          stroke: '#160b04',
          lineWidth: 1.8,
          maxWidth: bw - 16,
        });
      }
      ctx.restore();
    }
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
    this._triggerMatrixInlayFx(node.id, rune);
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
      rarity: rune.rarity,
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
    const coins = this.save.coins || 0;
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

    // Tapping any non-slot area on the Q-style sanctuary arch spawns an artistic starlight ripple & returns to Overview
    hits.add(cardX, cardY, cardW, archH, (pt) => {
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
      if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
        const fx = this.matrixFx;
        fx.rings.push({
          x: pt.x, y: pt.y, r: 4, startR: 4, maxR: 52,
          color: '#fde68a', life: 0.56, maxLife: 0.56, kind: 'double', rot: 0, vRot: 0, width: 1.8,
        });
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + Math.random() * 0.4;
          fx.particles.push({
            x: pt.x, y: pt.y, vx: Math.cos(ang) * (24 + Math.random() * 24), vy: Math.sin(ang) * (24 + Math.random() * 24) - 8,
            size: 2.6 + Math.random() * 1.6, color: k % 2 === 0 ? '#fef08a' : '#bae6fd',
            life: 0.52, maxLife: 0.52, kind: 'star', rot: Math.random() * Math.PI, vRot: 4, gravity: -8,
          });
        }
      }
      if (this.selectedNodeId !== null) {
        soundFX.playClick();
        this.selectedNodeId = null;
        this.matrixSubTab = 'stats';
      }
    });

    // Subtle celebration shake inside arch when sets / core / star awaken
    const archShakeX = this.matrixFx.shake > 0.1 ? Math.sin(this.animTime * 68) * this.matrixFx.shake : 0;
    const archShakeY = this.matrixFx.shake > 0.1 ? Math.cos(this.animTime * 57) * this.matrixFx.shake * 0.65 : 0;
    ctx.save();
    ctx.translate(archShakeX, archShakeY);

    // 1. Q-Style Rounded Stone Sanctuary Arch Background (matching Rune Forge aesthetic!)
    if (archImg && archImg.width && archImg.height) {
      drawCoverImage(ctx, archImg, cardX, cardY, cardW, archH + 14, 1.0);
    } else {
      const bgGrad = ctx.createLinearGradient(0, cardY, 0, parchY);
      bgGrad.addColorStop(0, '#3a220e');
      bgGrad.addColorStop(0.55, '#464160');
      bgGrad.addColorStop(1, '#2a1809');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(cardX, cardY, cardW, archH);
    }

    // Gentle living breathing glow over upper-left & upper-right golden pedestal braziers
    const bPulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.1);
    const bLeftX = cardX + cardW * 0.085;
    const bRightX = cardX + cardW * 0.915;
    const bY = cardY + archH * 0.24;
    [bLeftX, bRightX].forEach((bx) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const br = 36 + bPulse * 14;
      const bg = ctx.createRadialGradient(bx, bY, 2, bx, bY, br);
      bg.addColorStop(0, 'rgba(255, 245, 180, 0.55)');
      bg.addColorStop(0.5, 'rgba(251, 191, 36, 0.22)');
      bg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, bY, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Soft top & bottom gradient scrims so header, base text, and node labels pop without hiding the stone art
    const topScrim = ctx.createLinearGradient(0, cardY, 0, cardY + 54);
    topScrim.addColorStop(0, 'rgba(20, 12, 6, 0.68)');
    topScrim.addColorStop(1, 'rgba(20, 12, 6, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(cardX, cardY, cardW, 54);

    const botScrim = ctx.createLinearGradient(0, parchY - 64, 0, parchY);
    botScrim.addColorStop(0, 'rgba(24, 15, 8, 0)');
    botScrim.addColorStop(0.5, 'rgba(28, 17, 9, 0.58)');
    botScrim.addColorStop(1, 'rgba(28, 17, 9, 0.84)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(cardX, parchY - 64, cardW, 64);

    // Ambient drifting firefly / elemental starlight motes behind the constellation
    for (let ai = 0; ai < (this.matrixFx.ambients || []).length; ai++) {
      const a = this.matrixFx.ambients[ai];
      const tw = 0.45 + 0.55 * Math.sin(a.phase);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a.alpha * tw;
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Spacious Enlarged Triangle Constellation Stage + Rotating Golden Astrolabe Ring
    const triX = cardX + cardW * 0.075;
    const triW = cardW * 0.85;
    const triY = cardY + (guideStep > 0 ? 100 : 54);
    const triH = Math.max(230, parchY - 52 - triY);
    const triCx = triX + triW * CONSTELLATION_CENTER_STAR.nx;
    const triCy = triY + triH * CONSTELLATION_CENTER_STAR.ny;

    // Gentle glowing center halo tinted subtly by Central Star Set color!
    const coreSets = matrix.coreSets || {};
    const centerStarSet = matrix.centerStarSet || { key: 'none', name: '星坛待启', shortName: '待启', haloColor: '#facc15', starFill: '#fef08a', starStroke: '#7c4314', coreFill: '#ffffff', summary: '点亮任意圣核 + 2颗邻位灵珠激活套装' };
    const auraR = Math.max(triW, triH) * 0.54;
    const backVig = ctx.createRadialGradient(triCx, triCy, auraR * 0.08, triCx, triCy, auraR);
    backVig.addColorStop(0, centerStarSet.key !== 'none' ? `${centerStarSet.haloColor}38` : 'rgba(253, 224, 71, 0.16)');
    backVig.addColorStop(0.55, 'rgba(30, 22, 48, 0.24)');
    backVig.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = backVig;
    ctx.beginPath();
    ctx.arc(triCx, triCy, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Softly rotating golden astrolabe rune mandala (additive blend over indigo sanctuary dome!)
    if (mandalaImg && mandalaImg.width && mandalaImg.height) {
      const mSz = Math.min(cardW * 0.90, triH * 1.12);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = centerStarSet.key !== 'none' ? 0.42 : 0.28;
      ctx.translate(triCx, triCy);
      ctx.rotate(this.animTime * (centerStarSet.key !== 'none' ? 0.09 : 0.055));
      ctx.drawImage(mandalaImg, -mSz / 2, -mSz / 2, mSz, mSz);
      ctx.restore();
    }

    // Compute pixel coordinates for all 9 ENLARGED constellation sockets
    const nodePos = {};
    const nodeRects = [];
    RUNE_CONSTELLATION_NODES.forEach((n) => {
      const cx = Math.round(triX + n.nx * triW);
      const cy = Math.round(triY + n.ny * triH);
      const r = n.kind === 'major'
        ? Math.min(34, Math.max(27, Math.round(triH * 0.108)))
        : Math.min(26, Math.max(21, Math.round(triH * 0.082)));
      nodePos[n.id] = { cx, cy, r, node: n };
      nodeRects.push({ node: n, cx, cy, r, hitR: r + 18 });
    });
    this.constellationNodeRects = nodeRects;

    // Cache live geometry & active set nodes for continuous artistic VFX
    const activeSetNodes = [];
    const activeElementColorSet = new Set();
    const activeNamedIdSet = new Set((matrix.activeNamedSets || []).map((ns) => ns.def.id));
    RUNE_CONSTELLATION_NODES.forEach((n) => {
      const entry = nodeMap[n.id];
      if (!entry) return;
      const def = getRuneSetDefFromItem(entry.rune);
      const cSet = n.kind === 'major' ? coreSets[n.id] : null;
      if ((def && activeNamedIdSet.has(def.id)) || (cSet && cSet.active)) {
        activeSetNodes.push({ id: n.id, cx: nodePos[n.id].cx, cy: nodePos[n.id].cy, r: nodePos[n.id].r, color: entry.rune.color });
        activeElementColorSet.add(ALTAR_COLOR_META[entry.rune.color]?.color || '#fde047');
      }
    });
    this.matrixFx.lastGeom = {
      cardX, cardY, cardW, archH, triCx, triCy, nodePos,
      activeSetNodes,
      activeElementColors: Array.from(activeElementColorSet),
    };
    this._detectMatrixStateTransitions(matrix, nodePos, nodeMap, triCx, triCy);

    // Draw Energy Edges connecting the 9 nodes (with interactive drag-hover & selection spotlight!)
    const dragInfo = this.dragRune && this.dragRune.active ? this.dragRune : null;
    CONSTELLATION_EDGES.forEach(([aId, bId], edgeIdx) => {
      const a = nodePos[aId];
      const b = nodePos[bId];
      if (!a || !b) return;
      const eA = nodeMap[aId];
      const eB = nodeMap[bId];
      const bothLit = Boolean(eA && eB);
      const oneLit = Boolean(eA || eB);
      const isHoverEdge = Boolean(dragInfo && (dragInfo.hoverNodeId === aId || dragInfo.hoverNodeId === bId));
      const isSelEdge = Boolean(this.selectedNodeId && (this.selectedNodeId === aId || this.selectedNodeId === bId));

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
      const beamColor = isHoverEdge
        ? '#4ade80'
        : setEdgeColor
          ? setEdgeColor
          : sameColor
            ? ALTAR_COLOR_META[eA.rune.color].color
            : bothLit
              ? '#fde047'
              : '#f5d07a';

      ctx.save();
      if (bothLit || isHoverEdge) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = beamColor;
        ctx.globalAlpha = isHoverEdge ? 0.65 : setEdgeColor ? (isFullSetEdge ? 0.60 : 0.48) : isSelEdge ? 0.46 : 0.34;
        ctx.lineWidth = isHoverEdge ? 8.5 : setEdgeColor ? (isFullSetEdge ? 9.5 : 8.0) : 6.5;
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();

        ctx.globalAlpha = 0.96;
        ctx.lineWidth = isHoverEdge ? 2.8 : setEdgeColor ? 3.0 : 2.3;
        ctx.strokeStyle = '#fffbeb';
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();

        // Travelling light pearls along energized constellation edges
        const speed = isHoverEdge ? 1.15 : isFullSetEdge ? 0.92 : setEdgeColor ? 0.72 : 0.52;
        const t = (this.animTime * speed + edgeIdx * 0.17) % 1;
        ctx.fillStyle = beamColor;
        ctx.beginPath();
        ctx.arc(a.cx + (b.cx - a.cx) * t, a.cy + (b.cy - a.cy) * t, setEdgeColor || isHoverEdge ? 4.4 : 3.3, 0, Math.PI * 2);
        ctx.fill();
        if (isFullSetEdge || isHoverEdge) {
          const t2 = (t + 0.5) % 1;
          ctx.beginPath();
          ctx.arc(a.cx + (b.cx - a.cx) * t2, a.cy + (b.cy - a.cy) * t2, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.strokeStyle = isSelEdge
          ? 'rgba(253, 224, 71, 0.72)'
          : oneLit
            ? 'rgba(253, 224, 71, 0.54)'
            : 'rgba(235, 210, 152, 0.28)';
        ctx.lineWidth = isSelEdge ? 2.2 : oneLit ? 1.8 : 1.3;
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Center 8-Pointed Sacred Star — enlarged, rotating filigree reticle & reactive set aura!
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
    const haloR = (hasAnySet ? 52 : 42) + starPulse * (isAllActive ? 13 : 9);
    const sGlow = ctx.createRadialGradient(triCx, triCy, 4, triCx, triCy, haloR);
    sGlow.addColorStop(0, 'rgba(255, 255, 240, 0.96)');
    sGlow.addColorStop(0.42, dynamicHaloColor);
    sGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = hasAnySet ? 0.85 : 0.65;
    ctx.fillStyle = sGlow;
    ctx.beginPath();
    ctx.arc(triCx, triCy, haloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (starSelected || hasAnySet) {
      ctx.save();
      ctx.translate(triCx, triCy);
      ctx.rotate(this.animTime * (hasAnySet ? 0.45 : 0.25));
      ctx.strokeStyle = hasAnySet ? centerStarSet.starFill : '#fef08a';
      ctx.lineWidth = hasAnySet ? 2.2 : 1.8;
      if (starSelected) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 31 + starPulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawEightPointStar(ctx, triCx, triCy, hasAnySet ? 26 : 23, hasAnySet ? 15.5 : 13.8, centerStarSet.starFill, centerStarSet.starStroke);
    drawEightPointStar(ctx, triCx, triCy, 14, 8.5, centerStarSet.coreFill, null);

    // Compact level + active Central Set plaque right below center star!
    const lvTag = hasAnySet ? `${totalLv}级·${centerStarSet.shortName}` : `${totalLv}级`;
    ctx.font = `900 9.5px ${FONT_STACK}`;
    const tagW = Math.max(44, Math.round(ctx.measureText(lvTag).width + 16));
    ctx.fillStyle = hasAnySet ? 'rgba(32, 18, 8, 0.94)' : 'rgba(28, 17, 8, 0.90)';
    ctx.strokeStyle = starSelected ? '#fde047' : hasAnySet ? centerStarSet.haloColor : '#d4a346';
    ctx.lineWidth = hasAnySet ? 1.8 : 1.5;
    ctx.beginPath();
    ctx.roundRect(triCx - tagW / 2, triCy + 22, tagW, 17, 8.5);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, lvTag, triCx, triCy + 30.5, {
      font: `900 9.5px ${FONT_STACK}`,
      fill: hasAnySet ? centerStarSet.starFill : '#fef3c7',
      stroke: '#120a04',
      lineWidth: 2,
    });
    hits.add(triCx - 32, triCy - 30, 64, 68, () => {
      if (this.selectedNodeId !== null) {
        soundFX.playClick();
        this.selectedNodeId = null;
        this.matrixSubTab = 'stats';
      }
    });

    // Draw the 9 Enlarged Constellation Nodes (3 Major Glowing Shield Cores + 6 Outer Circular Runes)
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
      const inNamedSet = Boolean(runeSetDef && activeNamedIdSet.has(runeSetDef.id));
      const popAmt = this.matrixFx.nodePop[n.id] || 0;
      const popScale = popAmt > 0 ? 1 + Math.sin(popAmt * Math.PI) * 0.16 : 1;

      // Colored ambient halo behind lit / hovered / selected / set-activated node
      if (rune || isSel || isHover || setActive || (guideStep === 4 && !rune && unlocked && n.id === this.selectedNodeId)) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gr = r * (isHover ? 2.25 : setFull ? 2.3 : setActive || inNamedSet ? 2.05 : rune ? 1.85 : 1.65);
        const halo = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, gr);
        const colHex = isHover ? '#4ade80' : setActive ? cSet.def.edgeColor : rune ? runeAccent : '#fde047';
        halo.addColorStop(0, colHex);
        halo.addColorStop(0.5, setActive ? `${cSet.def.glowColor}88` : rune ? `${runeAccent}66` : 'rgba(253, 224, 71, 0.25)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = setFull ? 0.78 + pulse * 0.18 : setActive || inNamedSet ? 0.68 + pulse * 0.16 : rune ? 0.58 + pulse * 0.16 : 0.48 + pulse * 0.20;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, gr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Live rotating filigree / crystalline frost / thunder orbit ring around active Named Set runes!
      if (inNamedSet && rune) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.animTime * (rune.color === 'blue' ? 0.55 : rune.color === 'gold' ? 1.2 : -0.7));
        if (rune.color === 'blue') {
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
          ctx.lineWidth = 1.6;
          for (let k = 0; k < 6; k++) {
            const ang = (k * Math.PI) / 3;
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * (r + 5), Math.sin(ang) * (r + 5), 2.1, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = rune.color === 'gold' ? 'rgba(254, 240, 138, 0.85)' : 'rgba(251, 146, 60, 0.82)';
          ctx.lineWidth = 1.7;
          ctx.setLineDash(rune.color === 'gold' ? [6, 5] : [10, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(popScale, popScale);
      ctx.translate(-cx, -cy);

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
        if (rune) {
          drawAltarMedallion(ctx, rune.color, cx, cy - 1, r * 0.85, {
            setId: runeSetDef ? runeSetDef.id : null,
            rarity: rune.rarity,
            artScale: 2.35,
            auraScale: 1.5,
          });
        } else if (unlocked) {
          drawVectorIcon(ctx, 'plus', cx, cy - 1, r * 0.72, '#fde68a', 2.4);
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
            ctx.fillStyle = runeAccent;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(px, py, 4.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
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
          drawAltarMedallion(ctx, rune.color, cx, cy, r * 0.9, {
            setId: runeSetDef ? runeSetDef.id : null,
            rarity: rune.rarity,
            artScale: 2.3,
            auraScale: 1.45,
          });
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
      ctx.font = `800 9px ${FONT_STACK}`;
      const lw = Math.min(82, Math.max(48, Math.round(ctx.measureText(lbl).width + 13)));
      const lh = 16.5;
      const lx = Math.round(cx - lw / 2);
      const ly = n.kind === 'major' ? cy + r + 11 : cy + r + 4;
      ctx.fillStyle = isSel ? 'rgba(66, 38, 12, 0.96)' : 'rgba(22, 14, 8, 0.88)';
      ctx.strokeStyle = isSel ? '#fde047' : rune ? runeAccent : 'rgba(217, 169, 108, 0.68)';
      ctx.lineWidth = isSel ? 1.6 : 1.2;
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, lh, 6);
      ctx.fill();
      ctx.stroke();
      drawOutlinedText(ctx, lbl, cx, ly + lh / 2, {
        font: `800 8.8px ${FONT_STACK}`,
        fill: rune ? '#fffbeb' : unlocked ? '#f5e1b8' : '#cbd5e1',
        stroke: '#100904',
        lineWidth: 1.8,
        maxWidth: lw - 6,
      });
      ctx.restore();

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
      { kind: 'coin', text: `${coins}`, color: '#fef08a' },
    ];
    drawIconValueRow(ctx, resItems, centerX, parchY - 14, {
      iconSz: 13.5,
      gap: 7,
      fontSize: 9.5,
    });

    // Artistic set-activation / extra-affix / inlay FX overlay rendered crisply over the sanctuary arch
    this._renderMatrixFxOverlay(ctx, cardX, cardY, cardW, archH);
    ctx.restore();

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
      const drawSmallDot = (dx, dy) => {
        ctx.save();
        ctx.fillStyle = activeCount > 0 ? centerStarSet.haloColor : '#d9a441';
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawSmallDot(ribX + 11, parchY + 21);
      drawSmallDot(ribX + ribW - 11, parchY + 21);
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
      this._drawCuteCandyPill(ctx, sbX, sbY, sbW, sbH, {
        tone: this.showSetStatusModal ? 'gold' : hasAnyActiveSet ? 'amber' : 'bronze',
      });
      drawOutlinedText(ctx, '套装', sbX + sbW / 2 - (hasAnyActiveSet ? 3 : 0), sbY + sbH / 2 + 0.5, {
        font: `900 9.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#5c2d08',
        lineWidth: 1.9,
      });
      if (hasAnyActiveSet) {
        ctx.save();
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(sbX + sbW - 9, sbY + sbH / 2, 3.0, 0, Math.PI * 2);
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
            this._triggerMatrixActionFx('starup', selNode.id, '#fde047', `★ 晋升 ${stars + 1}★ ★`, selRune.name);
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
            const affixLabel = ALTAR_AFFIX_META[nextAffix.affixType].format(nextAffix.affixValue);
            this._triggerMatrixActionFx('reforge', selNode.id, '#c4b5fd', '✦ 词条重铸 ✦', affixLabel);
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
            this.showToast(`新词条：${affixLabel}`);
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
        this._drawCuteCandyPill(ctx, ax, ay, aw, 21, {
          tone: act.tone === 'blue' ? 'cyan' : act.tone,
          disabled: act.tone === 'slate',
        });
        drawOutlinedText(ctx, act.label, ax + aw / 2, ay + 10.5, {
          font: `900 9px ${FONT_STACK}`,
          fill: act.tone === 'slate' ? '#f1f5f9' : '#fffbeb',
          stroke: act.tone === 'slate' ? '#475569' : '#5c2d08',
          lineWidth: 1.7,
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

            // Frameless artistic rune icon matching rarity
            drawAltarMedallion(ctx, r.color, rx + 18, ry + 26, 13.5, {
              setId: rSetDef ? rSetDef.id : null,
              rarity: r.rarity,
              artScale: 2.35,
            });

            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.font = `900 9.6px ${FONT_STACK}`;
            ctx.fillStyle = r.rarity === 'crimson' ? '#dc2626' : r.rarity === 'mythic' ? '#be123c' : rar[2] || '#3a200d';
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

    // Left Return Round Button
    const retCx = cardX + 34;
    const retCy = bottomBarY + bottomBarH / 2;
    this._drawCuteRoundIconBtn(ctx, retCx, retCy, 19, { tone: 'gold' });
    ctx.save();
    ctx.strokeStyle = '#633712';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(retCx + 5, retCy);
    ctx.lineTo(retCx - 5, retCy);
    ctx.moveTo(retCx - 1, retCy - 4.5);
    ctx.lineTo(retCx - 5.5, retCy);
    ctx.lineTo(retCx - 1, retCy + 4.5);
    ctx.stroke();
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(retCx + 5, retCy);
    ctx.lineTo(retCx - 5, retCy);
    ctx.moveTo(retCx - 1, retCy - 4.5);
    ctx.lineTo(retCx - 5.5, retCy);
    ctx.lineTo(retCx - 1, retCy + 4.5);
    ctx.stroke();
    ctx.restore();
    hits.add(retCx - 24, retCy - 24, 48, 48, () => {
      soundFX.playClick();
      this.activeStation = null;
      this.showMatrixInfo = false;
      this.showSetStatusModal = false;
    });

    // Center Iconic Cyan-Turquoise Cushion Button (`强化` / `升级` with inline icon+number costs!)
    const upW = Math.min(224, cardW - 118);
    const upH = 38;
    const upX = Math.round(centerX - upW / 2);
    const upY = Math.round(bottomBarY + (bottomBarH - upH) / 2);

    const unplaced = runes.filter((r) => !placements.some((p) => p.runeId === r.id));
    let upText = '升级';
    let upCosts = null;
    let upDisabled = false;
    let upAlert = false;
    let upAmber = false;
    let upAction = () => {};

    if (selRune) {
      const lv = Math.max(1, selRune.level || 1);
      const upCost = 18 * lv;
      const upCoinCost = 60 * lv;
      if (lv >= 8) {
        upText = '已满级 L8';
        upDisabled = true;
      } else {
        const canAfford = dust >= upCost && coins >= upCoinCost;
        upText = '升级';
        upCosts = [
          { kind: 'dust', amount: upCost, color: dust >= upCost ? '#fffbeb' : '#fca5a5' },
          { kind: 'coin', amount: upCoinCost, color: coins >= upCoinCost ? '#fef08a' : '#fca5a5' },
        ];
        upDisabled = !canAfford;
        upAlert = canAfford;
        upAction = () => {
          if (dust < upCost) {
            this.showToast(`星纹粉尘不足（需 ${upCost}）`);
            return;
          }
          if (coins < upCoinCost) {
            this.showToast(`金币不足（需 ${upCoinCost}）`);
            return;
          }
          soundFX.playUpgrade?.() || soundFX.playClick();
          this._emitSparks(21, 66, '#38bdf8', 12);
          this._triggerMatrixActionFx('upgrade', selNode.id, '#38bdf8', `✦ 升级至 L${lv + 1}`, selRune.name);
          this.onUpdateSave((prev) => ({
            ...prev,
            altarDust: (prev.altarDust || 0) - upCost,
            coins: Math.max(0, (prev.coins || 0) - upCoinCost),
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
        const lCoinCost = 60 * lLv;
        const canAfford = lLv < 8 && dust >= lCost && coins >= lCoinCost;
        upText = lLv >= 8 ? '全坛满级' : '强化';
        upCosts =
          lLv >= 8
            ? null
            : [
                { kind: 'dust', amount: lCost, color: dust >= lCost ? '#fffbeb' : '#fca5a5' },
                { kind: 'coin', amount: lCoinCost, color: coins >= lCoinCost ? '#fef08a' : '#fca5a5' },
              ];
        upDisabled = !canAfford;
        upAlert = canAfford;
        upAction = () => {
          if (lLv >= 8) {
            this.showToast('全坛符文已达满级 L8');
            return;
          }
          if (dust < lCost) {
            this.showToast(`星纹粉尘不足（需 ${lCost}）`);
            return;
          }
          if (coins < lCoinCost) {
            this.showToast(`金币不足（需 ${lCoinCost}）`);
            return;
          }
          const hitNode = RUNE_CONSTELLATION_NODES.find((n) => nodeMap[n.id]?.rune.id === lowestEntry.rune.id);
          soundFX.playUpgrade?.() || soundFX.playClick();
          this._emitSparks(21, 66, '#38bdf8', 12);
          this._triggerMatrixActionFx('upgrade', hitNode ? hitNode.id : null, '#38bdf8', `✦ 强化至 L${lLv + 1}`, lowestEntry.rune.name);
          this.onUpdateSave((prev) => ({
            ...prev,
            altarDust: (prev.altarDust || 0) - lCost,
            coins: Math.max(0, (prev.coins || 0) - lCoinCost),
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

    this._drawCuteCandyPill(ctx, upX, upY + 1, upW, upH - 2, {
      disabled: upDisabled,
      tone: upAmber ? 'amber' : 'cyan',
    });
    if (upCosts && upCosts.length > 0) {
      drawAltarCostButtonContent(ctx, upText, upCosts, upX, upY, upW, upH, {
        fill: upDisabled ? '#f1f5f9' : '#ffffff',
        stroke: upDisabled ? '#475569' : upAmber ? '#633712' : '#0b3c5d',
        labelSize: 13,
        costSize: 11,
        iconSz: 14.5,
        costGap: 7,
        midGap: 9,
      });
    } else {
      drawOutlinedText(ctx, upText, upX + upW / 2, upY + upH / 2, {
        font: `900 12.5px ${FONT_STACK}`,
        fill: upDisabled ? '#f1f5f9' : '#ffffff',
        stroke: upDisabled ? '#475569' : upAmber ? '#633712' : '#0b3c5d',
        lineWidth: 2.1,
      });
    }
    if (upAlert && !upDisabled) {
      ctx.save();
      ctx.fillStyle = '#f87171';
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(upX + upW - 9, upY + 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    hits.add(upX, upY, upW, upH, upAction);
    this._guideTargets.matrix_upgrade = { x: upX, y: upY, w: upW, h: upH };

    // Right Shortcut Round Button (`总览` when node selected, `铸炉` when in overview)
    const rCx = cardX + cardW - 34;
    const rCy = bottomBarY + bottomBarH / 2;
    this._drawCuteRoundIconBtn(ctx, rCx, rCy, 19, { tone: 'gold' });
    drawOutlinedText(ctx, selNode ? '总览' : '铸炉', rCx, rCy + 0.5, {
      font: `900 10px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#5c2d08',
      lineWidth: 2.0,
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

    // 6. Top Header Bar (Centered title + Round Info & Close on Right)
    const hdrY = cardY + 26;
    drawOutlinedText(ctx, '共鸣圣坛', centerX, hdrY, {
      font: `900 15px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#241407',
      lineWidth: 3.4,
    });

    // Top-right Close Round Coral Button
    const closeCx = cardX + cardW - 28;
    const infoCx = closeCx - 38;
    this._drawCuteRoundIconBtn(ctx, closeCx, hdrY, 14.5, { tone: 'coral' });
    ctx.save();
    ctx.strokeStyle = '#fff8f6';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(closeCx - 4.6, hdrY - 4.6);
    ctx.lineTo(closeCx + 4.6, hdrY + 4.6);
    ctx.moveTo(closeCx + 4.6, hdrY - 4.6);
    ctx.lineTo(closeCx - 4.6, hdrY + 4.6);
    ctx.stroke();
    ctx.restore();
    hits.add(closeCx - 18, hdrY - 20, 38, 40, () => {
      soundFX.playClick();
      this.activeStation = null;
      this.showMatrixInfo = false;
      this.showSetStatusModal = false;
    });

    // Info Round Button (`i`) placed directly to the left of Close
    this._drawCuteRoundIconBtn(ctx, infoCx, hdrY, 14.5, {
      tone: this.showMatrixInfo ? 'amber' : 'gold',
    });
    drawOutlinedText(ctx, 'i', infoCx, hdrY + 0.5, {
      font: `900 12.5px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#5c2d08',
      lineWidth: 1.9,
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
      this._drawCuteRoundIconBtn(ctx, mcX, mcY, 12, { tone: 'coral' });
      ctx.save();
      ctx.strokeStyle = '#fff8f6';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mcX - 3.8, mcY - 3.8);
      ctx.lineTo(mcX + 3.8, mcY + 3.8);
      ctx.moveTo(mcX + 3.8, mcY - 3.8);
      ctx.lineTo(mcX - 3.8, mcY + 3.8);
      ctx.stroke();
      ctx.restore();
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
    const guideStep = !this.trialBoss && !this.activeEncounter ? this._getGuideStep() : 0;
    let guideFocusLmId = null;
    if ((guideStep === 1 || guideStep === 2) && this.activeStation !== 'forge') {
      guideFocusLmId = 'forge';
    } else if (guideStep === 3 && this.activeStation !== 'forge' && this.activeStation !== 'matrix') {
      guideFocusLmId = 'matrix';
    } else if ((guideStep === 4 || guideStep === 5) && this.activeStation !== 'matrix') {
      guideFocusLmId = 'matrix';
    }

    LANDMARKS.forEach((lm) => {
      const lx = ox + (lm.xPct / 100) * mapW;
      const ly = oy + (lm.yPct / 100) * mapH;
      if (lx < -120 || lx > (this.pan.viewW || 420) + 120 || ly < -120 || ly > (this.pan.viewH || 820) + 120) {
        return;
      }

      const isActive = this.activeStation === lm.id;
      const isGuideTarget = guideFocusLmId === lm.id;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.8 + lm.xPct);
      const bob = Math.sin(this.animTime * 2.4 + lm.yPct * 0.15) * 2.2;
      const btnImgKey =
        lm.id === 'matrix'
          ? GAME_IMAGES.altarBtnMatrix
          : lm.id === 'forge'
            ? GAME_IMAGES.altarBtnForge
            : lm.id === 'trial'
              ? GAME_IMAGES.altarBtnTrial
              : GAME_IMAGES.altarBtnWell;
      const btnR = 22;
      const btnCy = ly - 2;

      drawAltarQMedallionBtn(ctx, getArt(btnImgKey), lx, btnCy, btnR, {
        pulse,
        active: isActive,
        guideTarget: isGuideTarget,
        accent: lm.accent,
        time: this.animTime,
        bob,
        fallbackIcon: lm.icon,
      });

      const hitBox = { x: lx - btnR, y: btnCy - btnR, w: btnR * 2, h: btnR * 2 };
      if (lm.id === 'forge') this._guideTargets.map_forge = hitBox;
      if (lm.id === 'matrix') this._guideTargets.map_matrix = hitBox;

      if (!this.trialBoss) {
        hits.add(lx - btnR - 9, btnCy - btnR - 9, btnR * 2 + 18, btnR * 2 + 18, () => {
          soundFX.playClick();
          this._resetForgeSession();
          this.lastForgedRune = null;
          if (lm.id === 'forge' && this._getGuideStep() === 1) {
            this.forgeColor = 'red';
            this._setGuideStep(2);
          } else if (lm.id === 'matrix' && this._getGuideStep() === 3) {
            this._setGuideStep(4);
          }
          this._focusCameraOn(lm.xPct, lm.yPct, lm.id === 'matrix' ? 0.9 : 0.88);
          this.activeStation = lm.id;
          if (lm.id === 'forge' && this._getGuideStep() <= 2 && this._getGuideStep() > 0) {
            this.forgeColor = 'red';
            this._setGuideStep(2);
          } else if (lm.id === 'matrix' && this._getGuideStep() === 3) {
            this._setGuideStep(4);
          }
        });
      }
    });

    // Q-Style Rounded Return-to-Village (回村) button placed right on the east entrance stepping-stone trail
    if (!this.trialBoss) {
      const ex = ox + 0.89 * mapW;
      const ey = oy + 0.465 * mapH;
      const viewW = this.pan.viewW || 420;
      const viewH = this.pan.viewH || 820;
      if (ex > -80 && ex < viewW + 80 && ey > -60 && ey < viewH + 60) {
        const bob = Math.sin(this.animTime * 2.5 + 1.2) * 1.6;
        const ew = 58;
        const eh = 28;
        const bx = ex - ew / 2;
        const by = ey - eh / 2 + bob;

        // Soft ground shadow directly on the sandy road
        ctx.save();
        ctx.fillStyle = 'rgba(38, 20, 8, 0.28)';
        ctx.beginPath();
        ctx.ellipse(ex, ey + eh * 0.56, ew * 0.44, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawAltarCrystalPill(ctx, bx, by, ew, eh, {
          tone: 'amber',
          radius: 14,
        });
        drawOutlinedText(ctx, '回村', bx + 11, by + eh / 2 + 0.5, {
          font: `900 11px ${FONT_STACK}`,
          fill: '#fffbeb',
          stroke: '#3b2110',
          lineWidth: 2.5,
          align: 'left',
        });
        drawVectorIcon(ctx, 'arrowRight', bx + ew - 13, by + eh / 2, 12, '#fffbeb', 2.6);

        hits.add(bx - 8, by - 8, ew + 16, eh + 16, () => {
          soundFX.playClick();
          if (this.onExitToHomeland) this.onExitToHomeland();
        });
      }

      // Independent removable roadblock barricade objects (cleared automatically once unlocked via save.altarUnlockedExits)
      BLOCKED_EXITS.forEach((exit) => {
        if (this.isExitUnlocked(exit.id)) return;
        const ex = ox + (exit.xPct / 100) * mapW;
        const ey = oy + (exit.yPct / 100) * mapH;
        const hw = (exit.wPct / 100) * mapW;
        const hh = (exit.hPct / 100) * mapH;
        if (ex + hw < -60 || ex - hw > viewW + 60 || ey + hh < -60 || ey - hh > viewH + 60) return;

        const pulse = this._blockedPulse?.[exit.id] || 0;
        const shakeX = pulse > 0 ? Math.sin(pulse * 48) * 5.2 * (pulse / 0.7) : 0;
        const shakeRot = pulse > 0 ? Math.sin(pulse * 42) * 0.06 * (pulse / 0.7) : 0;

        const spr = getImage(exit.spritePath);
        const drawW = (exit.drawWPct / 100) * mapW;
        const drawH = spr && spr.width > 0 ? drawW * (spr.height / spr.width) : drawW * 0.72;

        ctx.save();
        // Soft grounded contact shadow directly on the sandy dirt road
        ctx.fillStyle = 'rgba(38, 20, 8, 0.30)';
        ctx.beginPath();
        ctx.ellipse(ex + shakeX * 0.5, ey + drawH * 0.36, drawW * 0.44, Math.max(5, drawH * 0.14), (exit.rotationDeg * Math.PI) / 180, 0, Math.PI * 2);
        ctx.fill();

        if (spr && spr.complete && spr.width > 0) {
          ctx.translate(ex + shakeX, ey);
          ctx.rotate((exit.rotationDeg * Math.PI) / 180 + shakeRot);
          ctx.drawImage(spr, -drawW / 2, -drawH / 2, drawW, drawH);
        }
        ctx.restore();

        if (pulse > 0) {
          const p = 1 - pulse / 0.7;
          ctx.save();
          ctx.strokeStyle = `rgba(248, 113, 113, ${(1 - p) * 0.95})`;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(ex, ey, (18 + p * 34) * zoom, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `rgba(220, 38, 38, ${(1 - p) * 0.20})`;
          ctx.beginPath();
          ctx.arc(ex, ey, (18 + p * 26) * zoom, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        hits.add(ex - hw / 2, ey - hh / 2, hw, hh, () => {
          soundFX.playDamage?.() || soundFX.playClick();
          const idx = this._blockedWarnIdx[exit.id] || 0;
          const msg = exit.warnings[idx % exit.warnings.length];
          this._blockedWarnIdx[exit.id] = (idx + 1) % exit.warnings.length;
          this._blockedPulse[exit.id] = 0.7;
          this.showToast(msg, 'danger');
          this.floaters.push({
            text: '危险 · 无法前往',
            color: '#fca5a5',
            xPct: exit.xPct,
            yPct: exit.yPct - 4,
            life: 1.35,
          });
        });
      });
    }
  }

  _renderActiveStationWorkbench(ctx, W, H, safeTop, safeBottom, hits, matrix) {
    const station = this.activeStation;
    if (station === 'matrix') {
      this._renderMatrixSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits, matrix);
      return;
    }
    if (station === 'forge') {
      this._renderForgeSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits);
      return;
    }
    if (station === 'well') {
      this._renderWellSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits);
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
    };
    const hdrY = cardY + 25;
    drawOutlinedText(ctx, titleMap[station] || '古迹工坊', cardX + cardW / 2, hdrY, {
      font: `900 14.5px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#241407',
      lineWidth: 3.2,
    });

    // Close round coral button (top-right, matching 符文铸炉 & 共鸣圣坛)
    const closeCx = cardX + cardW - 28;
    this._drawCuteRoundIconBtn(ctx, closeCx, hdrY, 14.5, { tone: 'coral' });
    ctx.save();
    ctx.strokeStyle = '#fff8f6';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(closeCx - 4.6, hdrY - 4.6);
    ctx.lineTo(closeCx + 4.6, hdrY + 4.6);
    ctx.moveTo(closeCx + 4.6, hdrY - 4.6);
    ctx.lineTo(closeCx - 4.6, hdrY + 4.6);
    ctx.stroke();
    ctx.restore();
    hits.add(closeCx - 20, hdrY - 20, 40, 40, () => {
      soundFX.playClick();
      this.forgeHammering = null;
      this.activeStation = null;
    });

    if (station === 'forge') {
      this._renderForgeWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits);
    } else if (station === 'trial') {
      this._renderTrialWorkbenchBody(ctx, cardX, cardY, cardW, cardH, hits);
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

  _resetForgeSession() {
    this.forgeHammering = null;
    this.forgeHammerAnim = 0;
    const fx = this.forgeFx;
    if (!fx) return;
    fx.phase = 'idle';
    fx.timer = 0;
    fx.swingTimer = 0;
    fx.swingHitDone = false;
    fx.flash = 0;
    fx.shake = 0;
    fx.errorShake = 0;
    fx.lastCallout = null;
    fx.revealTime = 0;
    fx.particles = [];
    fx.rings = [];
    fx.bolts = [];
    fx.orbs = [];
  }

  _buildForgeBolt(x0, y0, x1, y1, jitter = 18, segs = 7) {
    const pts = [{ x: x0, y: y0 }];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const off = (Math.random() - 0.5) * 2 * jitter * (1 - Math.abs(t - 0.5) * 0.7);
      pts.push({ x: x0 + dx * t + nx * off, y: y0 + dy * t + ny * off });
    }
    pts.push({ x: x1, y: y1 });
    return pts;
  }

  _ensureForgeAmbients(color) {
    const fx = this.forgeFx;
    if (!fx) return;
    if (fx.ambientColor === color && fx.ambients.length > 0) return;
    fx.ambientColor = color;
    const count = color === 'blue' ? 24 : color === 'gold' ? 20 : 26;
    fx.ambients = Array.from({ length: count }, () => ({
      nx: Math.random(),
      ny: Math.random(),
      vx: color === 'blue' ? (Math.random() - 0.5) * 0.04 : (Math.random() - 0.5) * 0.03,
      vy: color === 'blue' ? 0.03 + Math.random() * 0.05 : -(0.045 + Math.random() * 0.09),
      size: color === 'blue' ? 2.4 + Math.random() * 3.4 : 1.8 + Math.random() * 3.0,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55,
    }));
  }

  _spawnElementalBurst(color, intensity = 1, isFinal = false) {
    const fx = this.forgeFx;
    if (!fx) return;
    const count = Math.round((isFinal ? 26 : 18) * intensity);

    if (color === 'red') {
      fx.flash = Math.max(fx.flash, isFinal ? 0.65 : 0.42);
      fx.flashColor = '#fb923c';
      fx.rings.push({
        r: 14,
        maxR: (isFinal ? 132 : 96) * Math.sqrt(intensity),
        color: '#f97316',
        width: isFinal ? 5 : 3.5,
        life: 0.46,
        maxLife: 0.46,
        tilt: 0,
      });
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * 0.9 + Math.random() * Math.PI * 1.8;
        const spd = (90 + Math.random() * 195) * intensity;
        fx.particles.push({
          x: (Math.random() - 0.5) * 14,
          y: (Math.random() - 0.5) * 8,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 65,
          size: 2.8 + Math.random() * 4.2,
          color: i % 3 === 0 ? '#fef08a' : i % 2 === 0 ? '#fb923c' : '#ef4444',
          life: 0.42 + Math.random() * 0.45,
          maxLife: 0.87,
          shape: i % 4 === 0 ? 'diamond' : 'ember',
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 8,
          grav: 260,
        });
      }
    } else if (color === 'blue') {
      fx.flash = Math.max(fx.flash, isFinal ? 0.62 : 0.38);
      fx.flashColor = '#bae6fd';
      fx.rings.push({
        r: 10,
        maxR: (isFinal ? 128 : 94) * Math.sqrt(intensity),
        color: '#38bdf8',
        width: isFinal ? 4.5 : 3.2,
        life: 0.52,
        maxLife: 0.52,
        tilt: 0,
        hex: true,
      });
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const spd = (80 + Math.random() * 170) * intensity;
        fx.particles.push({
          x: Math.cos(ang) * 8,
          y: Math.sin(ang) * 8,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 12,
          size: 4 + Math.random() * 5,
          color: i % 3 === 0 ? '#f0f9ff' : i % 2 === 0 ? '#7dd3fc' : '#0ea5e9',
          life: 0.48 + Math.random() * 0.42,
          maxLife: 0.9,
          shape: i % 3 === 0 ? 'snow' : 'shard',
          rot: ang,
          vrot: (Math.random() - 0.5) * 6,
          grav: 42,
        });
      }
    } else {
      fx.flash = Math.max(fx.flash, isFinal ? 0.72 : 0.48);
      fx.flashColor = '#fef08a';
      fx.rings.push({
        r: 12,
        maxR: (isFinal ? 138 : 98) * Math.sqrt(intensity),
        color: '#facc15',
        width: isFinal ? 4.5 : 3.2,
        life: 0.4,
        maxLife: 0.4,
        tilt: 0,
      });
      // Vertical lightning sky-bolt plunging onto the anvil
      fx.bolts.push({
        pts: this._buildForgeBolt((Math.random() - 0.5) * 26, -185, 0, -4, 22, 8),
        color: '#fef08a',
        width: isFinal ? 4.2 : 3.0,
        life: 0.24,
        maxLife: 0.24,
      });
      const arcCount = isFinal ? 5 : 3;
      for (let b = 0; b < arcCount; b++) {
        const ang = (Math.PI * 2 * b) / arcCount + (Math.random() - 0.5) * 0.5;
        const len = 58 + Math.random() * 44;
        fx.bolts.push({
          pts: this._buildForgeBolt(0, 0, Math.cos(ang) * len, Math.sin(ang) * len, 13, 5),
          color: b % 2 === 0 ? '#ffffff' : '#fde047',
          width: 2.0,
          life: 0.22 + Math.random() * 0.1,
          maxLife: 0.32,
        });
      }
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (110 + Math.random() * 210) * intensity;
        fx.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 3 + Math.random() * 3.8,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fde047' : '#f59e0b',
          life: 0.32 + Math.random() * 0.32,
          maxLife: 0.64,
          shape: 'spark',
          rot: ang,
          vrot: 0,
          grav: 60,
        });
      }
    }
  }

  _spawnRarityRevealFx(rarity, elemColor) {
    const fx = this.forgeFx;
    if (!fx) return;
    const rPow = getAltarRarityPower(rarity);
    const raritySpec = {
      common: { count: 14, shake: 3, flash: 0.32, color: '#9ef01a', alt: '#ecfccb', rings: 1, beam: 0.25 },
      uncommon: { count: 22, shake: 4.5, flash: 0.44, color: '#22d3ee', alt: '#bae6fd', rings: 1, beam: 0.38 },
      epic: { count: 38, shake: 6.8, flash: 0.6, color: '#c084fc', alt: '#f5d0fe', rings: 2, beam: 0.56 },
      rare: { count: 56, shake: 9.2, flash: 0.78, color: '#fde047', alt: '#f59e0b', rings: 3, beam: 0.74 },
      mythic: { count: 80, shake: 12.8, flash: 0.94, color: '#fb7185', alt: '#fde047', rings: 4, beam: 0.92 },
      crimson: { count: 112, shake: 16.0, flash: 1.0, color: '#ff3b3b', alt: '#fde047', rings: 5, beam: 1.0 },
    };
    const sp = raritySpec[rarity] || raritySpec.uncommon;

    fx.shake = Math.max(fx.shake, sp.shake);
    fx.flash = Math.max(fx.flash, sp.flash);
    fx.flashColor = rarity === 'crimson' ? '#fee2e2' : rarity === 'mythic' ? '#fff1f2' : sp.alt;

    for (let r = 0; r < sp.rings; r++) {
      fx.rings.push({
        r: 10 + r * 6,
        maxR: 108 + r * (rPow >= 5 ? 44 : 38),
        color: r % 2 === 0 ? sp.color : sp.alt,
        width: (rPow >= 5 ? 6.0 : rarity === 'mythic' ? 5.2 : 4.2) - r * 0.6,
        life: 0.58 + r * 0.14,
        maxLife: 0.58 + r * 0.14,
        tilt: rPow >= 4 && r >= 2 ? (r % 2 === 0 ? 0.52 : -0.52) : 0,
        hex: elemColor === 'blue' && r === 0,
      });
    }

    if (rPow >= 3) {
      const boltTotal = rPow >= 5 ? 10 : rPow >= 4 ? 6 : 3;
      for (let b = 0; b < boltTotal; b++) {
        const ang = (Math.PI * 2 * b) / boltTotal + Math.random() * 0.35;
        const reach = rPow >= 5 ? 160 : 125;
        fx.bolts.push({
          pts: this._buildForgeBolt(0, 0, Math.cos(ang) * reach, Math.sin(ang) * reach, rPow >= 5 ? 20 : 16, 6),
          color: b % 3 === 0 ? '#ffffff' : b % 2 === 0 ? sp.color : sp.alt,
          width: rPow >= 5 ? 3.2 : rPow >= 4 ? 2.6 : 1.9,
          life: rPow >= 5 ? 0.48 : 0.36,
          maxLife: rPow >= 5 ? 0.48 : 0.36,
        });
      }
    }

    for (let i = 0; i < sp.count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 75 + Math.random() * (rPow >= 5 ? 320 : rPow >= 4 ? 260 : rPow >= 3 ? 215 : 160);
      const isStar = rPow >= 5 ? i % 2 === 0 : rPow >= 4 ? i % 2 === 0 : rPow >= 3 ? i % 3 === 0 : i % 5 === 0;
      fx.particles.push({
        x: 0,
        y: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (rPow >= 5 ? 55 : rPow >= 4 ? 40 : 25),
        size: isStar ? 5 + Math.random() * (rPow >= 5 ? 6.5 : 5) : 2.6 + Math.random() * (rPow >= 5 ? 4.8 : 3.8),
        color: i % 4 === 0 ? '#ffffff' : i % 2 === 0 ? sp.color : sp.alt,
        life: 0.58 + Math.random() * (rPow >= 5 ? 0.92 : rPow >= 4 ? 0.72 : 0.45),
        maxLife: 1.5,
        shape: isStar ? 'star' : i % 3 === 0 ? 'diamond' : 'ember',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * (rPow >= 5 ? 11 : 9),
        grav: isStar ? 42 : 132,
      });
    }
  }

  _startForgeRitual(tier, color) {
    const rec = ALTAR_FORGE_RECIPES[tier - 1];
    if (!rec) return;
    const fx = this.forgeFx;
    this.lastForgedRune = null;
    this.forgeHammering = {
      tier,
      color,
      strikes: 0,
      maxStrikes: 3,
      perfectCount: 0,
    };
    fx.phase = 'infusing';
    fx.timer = 0;
    fx.revealTime = 0;
    fx.swingTimer = 0;
    fx.swingHitDone = false;
    fx.lastCallout = null;
    fx.orbs = [];

    const colMeta = ALTAR_COLOR_META[color];
    const orbDefs = [
      { kind: color, sx: -92, sy: 122, color: colMeta.color, delay: 0 },
      { kind: color, sx: -68, sy: 132, color: colMeta.color, delay: 0.08 },
      { kind: 'dust', sx: 0, sy: 142, color: '#c084fc', delay: 0.12 },
      { kind: 'dust', sx: 22, sy: 138, color: '#e879f9', delay: 0.2 },
    ];
    if (rec.coreCost > 0) {
      orbDefs.push({ kind: 'core', sx: 88, sy: 126, color: '#2dd4bf', delay: 0.18 });
    }
    orbDefs.forEach((od, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      fx.orbs.push({
        kind: od.kind,
        sx: od.sx,
        sy: od.sy,
        cx: od.sx * 0.45 + side * 46,
        cy: 30 - idx * 8,
        tx: 0,
        ty: 0,
        t: -od.delay,
        dur: 0.44,
        color: od.color,
        arrived: false,
      });
    });
    soundFX.playClick();
  }

  _triggerForgeHammerSwing() {
    const fx = this.forgeFx;
    const fh = this.forgeHammering;
    if (!fh || fx.phase !== 'hammering' || fx.swingTimer > 0.06) return;
    fx.swingTimer = fx.swingDur;
    fx.swingHitDone = false;
    this.forgeHammerAnim = 0.28;
    // Check if player hit near the golden sweet spot (temperPhase near 0.72..0.96)
    const ph = fx.temperPhase % 1;
    const isPerfect = ph >= 0.66 && ph <= 0.96;
    fx.pendingPerfect = isPerfect;
    soundFX.playClick();
  }

  _completeForgeStrike() {
    const fx = this.forgeFx;
    const fh = this.forgeHammering;
    if (!fh) return;
    const rec = ALTAR_FORGE_RECIPES[fh.tier - 1];
    const isPerfect = Boolean(fx.pendingPerfect);
    fx.pendingPerfect = false;
    fh.strikes += 1;
    if (isPerfect) fh.perfectCount += 1;

    const isFinal = fh.strikes >= fh.maxStrikes;
    soundFX.playUpgrade?.() || soundFX.playClick();
    this._emitSparks(28, 25, ALTAR_COLOR_META[fh.color].color, isFinal ? 18 : 12);

    if (!isFinal) {
      fx.shake = Math.max(fx.shake, isPerfect ? 7.5 : 5.5);
      this._spawnElementalBurst(fh.color, isPerfect ? 1.25 : 0.95, false);
      fx.lastCallout = {
        text: isPerfect ? '完美淬火！' : fh.strikes === 1 ? '塑形初成' : '灵纹共鸣',
        color: isPerfect ? '#fde047' : '#fef3c7',
        life: 0.78,
        maxLife: 0.78,
        yOff: -52,
      };
      return;
    }

    // Final strike: roll real rune, deduct materials, trigger combined Elemental + Rarity spectacle!
    const isGuideForge =
      this._getGuideStep() === 2 &&
      !(this.save.altarRunes || []).some((r) => r.id === ALTAR_TUTORIAL_FORGED_RUNE_ID);
    const newRune = isGuideForge
      ? createTutorialFlameRune()
      : forgeAltarRune(fh.color, fh.tier);
    this.onUpdateSave((prev) => {
      const ps = prev.altarShards || { red: 0, blue: 0, gold: 0 };
      return {
        ...prev,
        altarDust: Math.max(0, (prev.altarDust || 0) - rec.dustCost),
        altarCores: Math.max(0, (prev.altarCores || 0) - rec.coreCost),
        coins: Math.max(0, (prev.coins || 0) - (rec.coinCost || 0)),
        altarShards: { ...ps, [fh.color]: Math.max(0, (ps[fh.color] || 0) - rec.shardCost) },
        altarRunes: [...(prev.altarRunes || []), newRune],
      };
    });
    this.selectedRuneId = newRune.id;
    this.lastForgedRune = newRune;
    this.forgeHammering = null;
    fx.phase = 'revealing';
    fx.revealTime = 0;

    this._spawnElementalBurst(newRune.color, 1.25, true);
    this._spawnRarityRevealFx(newRune.rarity, newRune.color);

    const rarityLabelMap = {
      common: '普通',
      uncommon: '精良',
      epic: '史诗',
      rare: '传说',
      mythic: '神话',
      crimson: '赤霄',
    };
    const rColors = getRarityColors(newRune.rarity, true);
    fx.lastCallout = {
      text: `${rarityLabelMap[newRune.rarity] || '精良'} · 铸成！`,
      color: rColors[0],
      life: 1.25,
      maxLife: 1.25,
      yOff: -68,
    };

    if (isGuideForge) {
      this._setGuideStep(3);
    }
    this.floaters.push({ text: `锻成「${newRune.name}」!`, color: rColors[0], xPct: 28, yPct: 22, life: 1.8 });
    this.showToast(`锻造成功！「${newRune.name}」已入匣`);
    soundFX.playChestUnlock?.() || soundFX.playClick();
  }

  _updateForgeFx(step) {
    if (this.forgeColorFade < 1) {
      this.forgeColorFade = Math.min(1, this.forgeColorFade + step * 3.1);
    }
    const fx = this.forgeFx;
    if (!fx) return;

    if (fx.flash > 0) fx.flash = Math.max(0, fx.flash - step * 2.4);
    if (fx.shake > 0) fx.shake = Math.max(0, fx.shake - step * 28);
    if (fx.errorShake > 0) fx.errorShake = Math.max(0, fx.errorShake - step * 4.5);
    if (fx.lastCallout) {
      fx.lastCallout.life -= step;
      if (fx.lastCallout.life <= 0) fx.lastCallout = null;
    }

    // Only simulate chamber particles heavily when forge modal is open
    if (this.activeStation === 'forge') {
      this._ensureForgeAmbients(this.forgeColor);
      fx.ambients.forEach((m) => {
        m.nx += (m.vx + Math.sin(this.animTime * 2 + m.phase) * 0.012) * step;
        m.ny += m.vy * step;
        if (m.ny < -0.05) { m.ny = 1.04; m.nx = Math.random(); }
        if (m.ny > 1.06) { m.ny = -0.04; m.nx = Math.random(); }
        if (m.nx < -0.04) m.nx = 1.03;
        if (m.nx > 1.04) m.nx = -0.03;
      });
      // Ambient lightning crackle inside Thunder chamber
      if (this.forgeColor === 'gold' && fx.phase !== 'revealing' && Math.random() < step * 1.1) {
        const side = Math.random() < 0.5 ? -1 : 1;
        fx.bolts.push({
          pts: this._buildForgeBolt(side * 128, -96 + Math.random() * 24, side * (22 + Math.random() * 24), -10 + Math.random() * 20, 14, 5),
          color: '#fde047',
          width: 1.6,
          life: 0.16,
          maxLife: 0.16,
        });
      }
    }

    if (fx.phase === 'infusing') {
      fx.timer += step;
      let allArrived = true;
      fx.orbs.forEach((orb) => {
        orb.t += step;
        const p = Math.min(1, orb.t / orb.dur);
        if (p < 1) allArrived = false;
        if (p >= 1 && !orb.arrived) {
          orb.arrived = true;
          fx.flash = Math.max(fx.flash, 0.24);
          fx.flashColor = orb.color;
          fx.rings.push({
            r: 8,
            maxR: 48,
            color: orb.color,
            width: 2.5,
            life: 0.26,
            maxLife: 0.26,
            tilt: 0,
          });
        } else if (p > 0 && p < 1 && Math.random() < 0.65) {
          const u = 1 - p;
          const x = u * u * orb.sx + 2 * u * p * orb.cx + p * p * orb.tx;
          const y = u * u * orb.sy + 2 * u * p * orb.cy + p * p * orb.ty;
          fx.particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 26,
            vy: (Math.random() - 0.5) * 26,
            size: 2.4 + Math.random() * 2,
            color: orb.color,
            life: 0.26,
            maxLife: 0.26,
            shape: 'ember',
            rot: 0,
            vrot: 0,
            grav: 0,
          });
        }
      });
      if (allArrived || fx.timer >= fx.infuseDur + 0.18) {
        fx.orbs = [];
        fx.phase = 'hammering';
        fx.temperPhase = 0.1;
        fx.rings.push({
          r: 12,
          maxR: 86,
          color: ALTAR_COLOR_META[this.forgeColor].color,
          width: 3,
          life: 0.35,
          maxLife: 0.35,
          tilt: 0,
        });
      }
    } else if (fx.phase === 'hammering') {
      fx.temperPhase = (fx.temperPhase + step * 0.92) % 1;
      if (fx.swingTimer > 0) {
        fx.swingTimer = Math.max(0, fx.swingTimer - step);
        const progress = 1 - fx.swingTimer / fx.swingDur;
        if (progress >= 0.42 && !fx.swingHitDone) {
          fx.swingHitDone = true;
          this._completeForgeStrike();
        }
      }
    } else if (fx.phase === 'revealing') {
      fx.revealTime += step;
    }

    for (let i = fx.particles.length - 1; i >= 0; i--) {
      const p = fx.particles[i];
      p.life -= step;
      if (p.life <= 0) {
        fx.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy += (p.grav || 0) * step;
      p.vx *= 0.975;
      p.rot += p.vrot * step;
    }
    for (let i = fx.rings.length - 1; i >= 0; i--) {
      const rg = fx.rings[i];
      rg.life -= step;
      if (rg.life <= 0) {
        fx.rings.splice(i, 1);
        continue;
      }
      const p = 1 - rg.life / rg.maxLife;
      const eased = 1 - Math.pow(1 - p, 3);
      rg.r = 10 + (rg.maxR - 10) * eased;
    }
    for (let i = fx.bolts.length - 1; i >= 0; i--) {
      fx.bolts[i].life -= step;
      if (fx.bolts[i].life <= 0) fx.bolts.splice(i, 1);
    }
  }

  _drawForgeShapeParticle(ctx, p) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    const s = p.size * (0.45 + 0.55 * a);
    if (p.shape === 'star') {
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2;
        ctx.lineTo(Math.cos(ang) * s * 1.4, Math.sin(ang) * s * 1.4);
        ctx.lineTo(Math.cos(ang + Math.PI / 4) * s * 0.36, Math.sin(ang + Math.PI / 4) * s * 0.36);
      }
      ctx.closePath();
      ctx.fill();
    } else if (p.shape === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.25);
      ctx.lineTo(s * 0.72, 0);
      ctx.lineTo(0, s * 1.25);
      ctx.lineTo(-s * 0.72, 0);
      ctx.closePath();
      ctx.fill();
    } else if (p.shape === 'shard') {
      ctx.beginPath();
      ctx.moveTo(s * 1.6, 0);
      ctx.lineTo(-s * 0.5, s * 0.48);
      ctx.lineTo(-s * 1.1, 0);
      ctx.lineTo(-s * 0.5, -s * 0.48);
      ctx.closePath();
      ctx.fill();
    } else if (p.shape === 'snow') {
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 3; k++) {
        const ang = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * -s, Math.sin(ang) * -s);
        ctx.lineTo(Math.cos(ang) * s, Math.sin(ang) * s);
        ctx.stroke();
      }
    } else if (p.shape === 'spark') {
      ctx.lineWidth = Math.max(1.5, s * 0.45);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 1.4, 0);
      ctx.lineTo(s * 1.6, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawCuteCandyPill(ctx, x, y, w, h, opts = {}) {
    const tone = opts.tone || 'amber';
    const disabled = Boolean(opts.disabled);
    const radius = opts.radius ?? Math.round(h / 2);
    const alpha = opts.alpha ?? 1;
    const pal = disabled
      ? { top: '#cbd5e1', mid: '#9aa8bc', bot: '#7e8da3', rim: '#f8fafc', outline: '#475569' }
      : tone === 'crimson' || tone === 'rose'
        ? { top: '#ff9696', mid: '#ef4d4d', bot: '#cc2e2e', rim: '#fff0f0', outline: '#691c1c' }
        : tone === 'cyan'
          ? { top: '#8ee3ff', mid: '#29b6f6', bot: '#0c8fd1', rim: '#e0f7ff', outline: '#144466' }
          : tone === 'bronze'
            ? { top: '#dfbd82', mid: '#c49650', bot: '#a17335', rim: '#fff6de', outline: '#5c3c16' }
            : tone === 'gold'
              ? { top: '#fff09c', mid: '#ffc436', bot: '#eb9a14', rim: '#fffbeb', outline: '#633712' }
              : { top: '#ffd87e', mid: '#ffa733', bot: '#e87e12', rim: '#fff7e0', outline: '#633712' };

    ctx.save();
    ctx.globalAlpha = alpha;
    // Subtle soft drop shadow (no thick 3D side lip)
    ctx.fillStyle = 'rgba(26, 12, 4, 0.2)';
    ctx.beginPath();
    ctx.roundRect(x, y + 1.8, w, h, radius);
    ctx.fill();

    // Sleek glossy candy pill body
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
    bodyGrad.addColorStop(0, pal.top);
    bodyGrad.addColorStop(0.55, pal.mid);
    bodyGrad.addColorStop(1, pal.bot);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();

    // Subtle soft top shine
    if (!disabled) {
      ctx.globalAlpha = alpha * 0.34;
      ctx.fillStyle = '#ffffff';
      const shineW = Math.max(14, w - radius * 1.15);
      ctx.beginPath();
      ctx.roundRect(x + (w - shineW) / 2, y + 3, shineW, Math.max(3, h * 0.16), 4);
      ctx.fill();
      ctx.globalAlpha = alpha;
    }

    // Fine inner highlight rim
    ctx.strokeStyle = opts.active ? '#fffbeb' : pal.rim;
    ctx.globalAlpha = alpha * (disabled ? 0.32 : opts.active ? 0.72 : 0.44);
    ctx.lineWidth = opts.active ? 1.2 : 1;
    ctx.beginPath();
    ctx.roundRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4, Math.max(4, radius - 1.2));
    ctx.stroke();

    // Crisp thin warm-dark outline (or bright cream outline when active tab)
    ctx.globalAlpha = alpha * (disabled ? 0.65 : 0.9);
    ctx.strokeStyle = opts.active ? '#fffbeb' : pal.outline;
    ctx.lineWidth = opts.active ? 1.7 : 1.45;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }

  _drawCuteRoundIconBtn(ctx, cx, cy, r, opts = {}) {
    const pal = opts.tone === 'coral'
      ? { top: '#ff9e9e', mid: '#f25c54', bot: '#d43535', rim: '#ffe3e3', outline: '#611f1f' }
      : { top: '#fff2b2', mid: '#ffc94d', bot: '#e6981e', rim: '#fffbeb', outline: '#633712' };
    const a = opts.alpha ?? 1;
    ctx.save();
    ctx.globalAlpha = a;
    // Soft shadow only (flat-cute, no thick puck extrusion)
    ctx.fillStyle = 'rgba(26, 12, 4, 0.2)';
    ctx.beginPath();
    ctx.arc(cx, cy + 1.8, r, 0, Math.PI * 2);
    ctx.fill();
    // Clean circular gradient face
    const grad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.55, pal.mid);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // Subtle top-left candy shine
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = a * 0.45;
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.22, cy - r * 0.44, r * 0.3, r * 0.13, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Fine inner cream rim
    ctx.strokeStyle = pal.rim;
    ctx.globalAlpha = a * 0.48;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1.2, 0, Math.PI * 2);
    ctx.stroke();
    // Crisp thin outline
    ctx.strokeStyle = pal.outline;
    ctx.globalAlpha = a * 0.88;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _renderForgeSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits) {
    const shards = this.save.altarShards || { red: 0, blue: 0, gold: 0 };
    const dust = this.save.altarDust || 0;
    const cores = this.save.altarCores || 0;
    const coins = this.save.coins || 0;
    const curShards = shards[this.forgeColor] || 0;
    const activeColMeta = ALTAR_COLOR_META[this.forgeColor];
    const hammerSpr = getSprite('ruins_forge_hammer');
    const fx = this.forgeFx;

    // Sync reveal state if user reopened forge after forging
    if (this.lastForgedRune && fx.phase === 'idle' && !this.forgeHammering) {
      fx.phase = 'revealing';
      fx.revealTime = Math.max(fx.revealTime, 0.9);
    }

    // Full-screen atmospheric scrim
    ctx.save();
    ctx.fillStyle = 'rgba(12, 7, 4, 0.84)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const guideOpen = this._getGuideStep() > 0 && !this.trialBoss && !this.activeEncounter;
    const topReserve = guideOpen ? 50 : 13;
    const cardW = Math.min(W - 14, 384);
    const availH = Math.max(440, H - safeTop - safeBottom - topReserve - 13);
    const cardH = Math.min(Math.round(cardW * 1.5), availH);
    const cardX = Math.round((W - cardW) / 2);
    const cardY = Math.round(safeTop + topReserve + Math.max(0, (availH - cardH) / 2));

    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this._resetForgeSession();
      this.activeStation = null;
    });
    hits.add(cardX, cardY, cardW, cardH, () => {});

    // Compute subtle micro-shake offset during hammering & mythic reveals
    const shakeX = fx.shake > 0.1 ? (Math.random() - 0.5) * 2 * fx.shake : 0;
    const shakeY = fx.shake > 0.1 ? (Math.random() - 0.5) * 1.5 * fx.shake : 0;
    const cx = cardX + cardW / 2;
    const chamberMap = {
      red: getArt(GAME_IMAGES.forgeChamberRed),
      blue: getArt(GAME_IMAGES.forgeChamberBlue),
      gold: getArt(GAME_IMAGES.forgeChamberGold),
    };
    const curImg = chamberMap[this.forgeColor];
    const prevImg = chamberMap[this.forgePrevColor];

    // Map normalized image Y (0..1) into exact drawn canvas Y accounting for drawCoverImage
    const imgRatio = curImg && curImg.width && curImg.height ? curImg.width / curImg.height : 896 / 1200;
    const targetRatio = cardW / cardH;
    const drawnH = imgRatio > targetRatio ? cardH : cardW / imgRatio;
    const drawnOy = cardY + (cardH - drawnH) / 2;
    const chamberY = (ny) => drawnOy + ny * drawnH;

    // Exact surface Y anchors measured on forge_chamber_{red,blue,gold}.jpg (896x1200):
    // - red: flat top of the iron blacksmith anvil (打造台) -> float rune cleanly ABOVE it!
    // - blue: center of the glowing frost pedestal disc
    // - gold: center of the glowing solar pedestal disc
    const tierPreview = this.forgeHammering ? this.forgeHammering.tier : this.forgeSelectedTier || 1;
    const activeRuneR =
      fx.phase === 'revealing' && this.lastForgedRune
        ? getAltarRarityPower(this.lastForgedRune.rarity) >= 5
          ? 60
          : getAltarRarityPower(this.lastForgedRune.rarity) >= 4
            ? 54
            : 46
        : 44 + tierPreview * 4.5;
    // Sprite art fills ~88% vertically of drawSz = activeRuneR * 2.38 -> half visible height ≈ activeRuneR * 1.05
    const runeHalfH = Math.round(activeRuneR * 1.02);
    const surfaceNormY =
      this.forgeColor === 'red' ? 0.432 : this.forgeColor === 'blue' ? 0.460 : 0.502;
    const hoverClearance = this.forgeColor === 'red' ? 12 : 16;
    const surfaceY = Math.round(chamberY(surfaceNormY));
    const anvilY = Math.round(surfaceY - runeHalfH - hoverClearance);

    // 1. Full-Bleed Illustrated Sanctuary Chamber (clipped with antique bronze frame)
    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.clip();

    if (prevImg && this.forgeColorFade < 1) {
      drawCoverImage(ctx, prevImg, cardX, cardY, cardW, cardH, 1.0);
    } else if (!curImg) {
      ctx.fillStyle = '#1b1008';
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }
    if (curImg) {
      ctx.globalAlpha = this.forgeColorFade;
      drawCoverImage(ctx, curImg, cardX, cardY, cardW, cardH, 1.0);
      ctx.globalAlpha = 1;
    }

    // Subtle top & bottom gradient scrims so floating typography & carved stone ledge read effortlessly
    const topVig = ctx.createLinearGradient(0, cardY, 0, cardY + 92);
    topVig.addColorStop(0, 'rgba(10, 6, 3, 0.78)');
    topVig.addColorStop(1, 'rgba(10, 6, 3, 0)');
    ctx.fillStyle = topVig;
    ctx.fillRect(cardX, cardY, cardW, 92);

    const botVig = ctx.createLinearGradient(0, cardY + cardH * 0.66, 0, cardY + cardH);
    botVig.addColorStop(0, 'rgba(10, 6, 3, 0)');
    botVig.addColorStop(0.55, 'rgba(10, 6, 3, 0.68)');
    botVig.addColorStop(1, 'rgba(10, 6, 3, 0.92)');
    ctx.fillStyle = botVig;
    ctx.fillRect(cardX, cardY + cardH * 0.66, cardW, cardH * 0.34);

    // Atmospheric element-specific chamber motes
    this._ensureForgeAmbients(this.forgeColor);
    fx.ambients.forEach((m) => {
      const mx = cardX + m.nx * cardW;
      const my = cardY + m.ny * cardH;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4 + m.phase);
      ctx.save();
      ctx.globalAlpha = m.alpha * (0.45 + pulse * 0.55);
      if (this.forgeColor === 'blue') {
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.2;
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3 + this.animTime * 0.6 + m.phase;
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(a) * -m.size, my + Math.sin(a) * -m.size);
          ctx.lineTo(mx + Math.cos(a) * m.size, my + Math.sin(a) * m.size);
          ctx.stroke();
        }
      } else if (this.forgeColor === 'gold') {
        ctx.fillStyle = pulse > 0.6 ? '#ffffff' : '#fde047';
        ctx.translate(mx, my);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-m.size * 0.6, -m.size * 0.6, m.size * 1.2, m.size * 1.2);
      } else {
        ctx.fillStyle = pulse > 0.55 ? '#fef08a' : '#fb923c';
        ctx.beginPath();
        ctx.arc(mx, my, m.size * (0.65 + pulse * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Flash bloom inside chamber on strikes / elemental shift / rarity reveal
    if (fx.flash > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.85, fx.flash);
      const fl = ctx.createRadialGradient(cx, anvilY, 8, cx, anvilY, cardW * 0.72);
      fl.addColorStop(0, '#ffffff');
      fl.addColorStop(0.28, fx.flashColor);
      fl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fl;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();
    }

    // 2. Central Anvil Visual Stage (local origin at cx, anvilY)
    ctx.save();
    ctx.translate(cx, anvilY);

    // Phase-specific background skybeam & god rays behind rune (strictly escalating by rarity!)
    const tierNow = this.forgeHammering ? this.forgeHammering.tier : this.forgeSelectedTier || 1;
    const elemCol = activeColMeta.color;
    const tierColors = ['#38bdf8', '#c084fc', '#fde047', '#ff3b3b'];
    const tierHalo = tierColors[Math.max(0, Math.min(3, tierNow - 1))];

    if (fx.phase === 'revealing' && this.lastForgedRune) {
      const lr = this.lastForgedRune;
      const rPow = getAltarRarityPower(lr.rarity);
      const rt = fx.revealTime;
      const rColors = getRarityColors(lr.rarity, true);
      const beamStrength =
        rPow >= 5 ? 1.0 : rPow >= 4 ? 0.9 : rPow >= 3 ? 0.72 : rPow >= 2 ? 0.54 : rPow >= 1 ? 0.34 : 0.22;
      const beamW = rPow >= 5 ? 186 : rPow >= 4 ? 148 : rPow >= 3 ? 116 : rPow >= 2 ? 92 : 68;
      const pulse = 0.86 + 0.14 * Math.sin(rt * (rPow >= 5 ? 7 : 5));

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Rising vertical skybeam pillar
      const beamGrad = ctx.createLinearGradient(0, -anvilY + cardY, 0, 82);
      beamGrad.addColorStop(0, 'rgba(0,0,0,0)');
      beamGrad.addColorStop(0.45, `${rColors[0]}${Math.round(beamStrength * 0.58 * 255).toString(16).padStart(2, '0')}`);
      beamGrad.addColorStop(0.85, `${rColors[1]}${Math.round(beamStrength * 0.8 * 255).toString(16).padStart(2, '0')}`);
      beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = beamGrad;
      ctx.globalAlpha = pulse * Math.min(1, rt * 4);
      ctx.fillRect(-beamW / 2, -anvilY + cardY, beamW, anvilY - cardY + 82);

      // Sweeping rotating god-rays for Epic / Rare / Mythic / Crimson!
      if (rPow >= 2) {
        const rayCount = rPow >= 5 ? 16 : rPow >= 4 ? 12 : rPow >= 3 ? 8 : 6;
        const rayLen = rPow >= 5 ? 230 : rPow >= 4 ? 195 : rPow >= 3 ? 162 : 122;
        ctx.save();
        ctx.rotate(this.animTime * (rPow >= 5 ? 0.72 : rPow >= 4 ? 0.55 : 0.32));
        for (let i = 0; i < rayCount; i++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * i) / rayCount);
          const rg = ctx.createLinearGradient(0, 0, rayLen, 0);
          rg.addColorStop(0, i % 2 === 0 ? rColors[0] : rPow >= 4 ? '#fde047' : rColors[1]);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.globalAlpha = (rPow >= 5 ? 0.52 : rPow >= 4 ? 0.42 : rPow >= 3 ? 0.32 : 0.22) * pulse;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(rayLen, rPow >= 5 ? -18 : -14);
          ctx.lineTo(rayLen, rPow >= 5 ? 18 : 14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    } else if (fx.phase === 'idle' && tierNow >= 2) {
      // Live chamber preview energy escalating with selected quality tier!
      const pStrength = tierNow === 4 ? 0.62 : tierNow === 3 ? 0.38 : 0.2;
      const pBeamW = tierNow === 4 ? 136 : tierNow === 3 ? 98 : 68;
      const pulse = 0.85 + 0.15 * Math.sin(this.animTime * (tierNow === 4 ? 4.8 : 3.2));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bg = ctx.createLinearGradient(0, -anvilY + cardY, 0, 72);
      bg.addColorStop(0, 'rgba(0,0,0,0)');
      bg.addColorStop(0.55, `${tierHalo}${Math.round(pStrength * 0.55 * 255).toString(16).padStart(2, '0')}`);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.globalAlpha = pulse;
      ctx.fillRect(-pBeamW / 2, -anvilY + cardY, pBeamW, anvilY - cardY + 72);

      if (tierNow >= 3) {
        const rays = tierNow === 4 ? 12 : 8;
        const rLen = tierNow === 4 ? 172 : 126;
        ctx.save();
        ctx.rotate(this.animTime * (tierNow === 4 ? 0.42 : 0.24));
        for (let i = 0; i < rays; i++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * i) / rays);
          const rg = ctx.createLinearGradient(0, 0, rLen, 0);
          rg.addColorStop(0, i % 2 === 0 ? tierHalo : '#fde047');
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.globalAlpha = (tierNow === 4 ? 0.28 : 0.16) * pulse;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(rLen, tierNow === 4 ? -13 : -9);
          ctx.lineTo(rLen, tierNow === 4 ? 13 : 9);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Engraved concentric elemental rings over anvil (escalating with tier!)
    const baseRingR = 62;
    if (fx.phase !== 'revealing') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ringCount = fx.phase === 'hammering' || fx.phase === 'infusing' ? Math.max(2, tierNow) : tierNow;
      for (let ri = 0; ri < ringCount; ri++) {
        const rr = baseRingR + ri * 14 + Math.sin(this.animTime * 2.5 + ri) * 2.2;
        const ringColor = ri === 0 ? (tierNow === 4 ? '#ff3b3b' : elemCol) : tierHalo;
        ctx.save();
        ctx.rotate(this.animTime * (ri % 2 === 0 ? 0.45 : -0.62) * (fx.phase === 'infusing' ? 2.4 : 1 + (tierNow - 1) * 0.25));
        ctx.strokeStyle = ringColor;
        ctx.globalAlpha = fx.phase === 'infusing' ? 0.72 : 0.34 + (ri === 0 ? 0.24 : 0) + (tierNow === 4 ? 0.12 : 0);
        ctx.lineWidth = ri === 0 ? 2.2 + (tierNow === 4 ? 0.6 : 0) : 1.5;
        ctx.setLineDash(this.forgeColor === 'blue' ? [12, 6] : this.forgeColor === 'gold' ? [5, 8] : [18, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (ri === 0) {
          const tickN = tierNow === 4 ? 10 : this.forgeColor === 'gold' ? 8 : 6;
          for (let t = 0; t < tickN; t++) {
            const a = (Math.PI * 2 * t) / tickN;
            const px = Math.cos(a) * rr;
            const py = Math.sin(a) * rr;
            ctx.fillStyle = tierNow === 4 ? '#fde047' : this.forgeColor === 'blue' ? '#e0f2fe' : '#ffffff';
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (rr + (tierNow === 4 ? 9 : 6.5)), Math.sin(a) * (rr + (tierNow === 4 ? 9 : 6.5)));
            ctx.lineTo(px + Math.cos(a + 1.5) * 3.5, py + Math.sin(a + 1.5) * 3.5);
            ctx.lineTo(px + Math.cos(a - 1.5) * 3.5, py + Math.sin(a - 1.5) * 3.5);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }
      // Tilted sovereign orbit ring on tier 4 crimson preview!
      if (tierNow === 4 && fx.phase === 'idle') {
        ctx.save();
        ctx.rotate(-this.animTime * 0.55);
        ctx.scale(1, 0.42);
        ctx.strokeStyle = '#ff3b3b';
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 94, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.rotate(this.animTime * 0.55 + Math.PI / 3);
        ctx.scale(1, 0.42);
        ctx.strokeStyle = '#fde047';
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 94, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Grounded elliptical bounce-light glow directly on the pedestal / anvil top surface!
    const bobY = Math.sin(this.animTime * 3.1) * 5;
    {
      const localSurfaceY = surfaceY - anvilY;
      const bounceScale = 1 - bobY * 0.025;
      const glowW = (54 + tierNow * 8) * bounceScale;
      const glowH = (12 + tierNow * 2) * bounceScale;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(0, localSurfaceY);
      ctx.scale(1, glowH / Math.max(1, glowW));
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, glowW);
      sg.addColorStop(0, `${tierNow === 4 ? '#ff6b6b' : elemCol}cc`);
      sg.addColorStop(0.45, `${tierHalo}55`);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, glowW, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Center Piece depending on forge phase (FRAMELESS floating bespoke AI rune art!)
    if (fx.phase === 'idle') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowR = 54 + tierNow * 14;
      const glow = ctx.createRadialGradient(0, bobY, 8, 0, bobY, glowR);
      glow.addColorStop(0, `${tierHalo}${tierNow === 4 ? 'cc' : '88'}`);
      glow.addColorStop(0.5, `${elemCol}44`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, bobY, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const previewRarity = tierNow === 4 ? 'crimson' : tierNow === 3 ? 'mythic' : tierNow === 2 ? 'rare' : 'uncommon';
      drawAltarMedallion(ctx, this.forgeColor, 0, bobY, 44 + tierNow * 4.5, {
        rarity: previewRarity,
        tier: tierNow,
        artScale: 2.38,
        auraScale: 1.55,
        alpha: 0.99,
      });

      // Orbiting floating sparks/shards escalating with tier!
      const orbitN = tierNow === 4 ? 8 : tierNow === 3 ? 5 : tierNow === 2 ? 3 : 2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < orbitN; k++) {
        const ang = this.animTime * (0.9 + tierNow * 0.22) + (Math.PI * 2 * k) / orbitN;
        const ox = Math.cos(ang) * (58 + tierNow * 8);
        const oy = Math.sin(ang) * (24 + tierNow * 4) + bobY * 0.6;
        const sz = k % 2 === 0 ? 4 + tierNow * 0.6 : 2.8;
        ctx.fillStyle = k % 2 === 0 ? '#fde047' : tierHalo;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.4);
        ctx.lineTo(sz * 0.75, 0);
        ctx.lineTo(0, sz * 1.4);
        ctx.lineTo(-sz * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (fx.phase === 'infusing') {
      const infP = Math.min(1, fx.timer / fx.infuseDur);
      const sz = 36 + infP * 18;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 48 + infP * 40);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, tierNow === 4 ? '#ff3b3b' : elemCol);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 48 + infP * 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawAltarMedallion(ctx, this.forgeColor, 0, 0, sz, {
        tier: tierNow,
        rarity: tierNow === 4 ? 'crimson' : undefined,
        artScale: 2.38,
        alpha: 0.96,
      });

      // Draw curved flying resource orbs
      fx.orbs.forEach((orb) => {
        if (orb.t < 0 || orb.arrived) return;
        const p = Math.min(1, orb.t / orb.dur);
        const e = p * p;
        const u = 1 - e;
        const ox = u * u * orb.sx + 2 * u * e * orb.cx + e * e * orb.tx;
        const oy = u * u * orb.sy + 2 * u * e * orb.cy + e * e * orb.ty;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = orb.color;
        ctx.beginPath();
        ctx.arc(ox, oy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawAltarIcon(ctx, orb.kind, ox, oy, 18);
      });
    } else if (fx.phase === 'hammering' && this.forgeHammering) {
      const fh = this.forgeHammering;
      const heatRatio = fh.strikes / fh.maxStrikes;
      const squash = fx.swingTimer > 0 && fx.swingHitDone ? 1 + Math.sin((fx.swingTimer / fx.swingDur) * Math.PI) * 0.22 : 1;

      // Golden Contracting Temper Sweet-Spot Ring!
      const ph = fx.temperPhase % 1;
      const tRadius = 86 - ph * 50;
      const inSweet = ph >= 0.66 && ph <= 0.96;
      ctx.save();
      ctx.strokeStyle = inSweet ? '#fef08a' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = inSweet ? 3.2 : 1.8;
      ctx.setLineDash(inSweet ? [] : [6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = inSweet ? 0.95 : 0.7;
      ctx.lineWidth = inSweet ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, tRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Heated Rune Core growing brighter each strike
      ctx.save();
      ctx.scale(squash, 1 / squash);
      ctx.globalCompositeOperation = 'lighter';
      const coreGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46 + heatRatio * 32);
      coreGlow.addColorStop(0, '#ffffff');
      coreGlow.addColorStop(0.4, fh.tier === 4 ? '#ff3b3b' : elemCol);
      coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 46 + heatRatio * 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.scale(squash, 1 / squash);
      drawAltarMedallion(ctx, fh.color, 0, 0, 42 + heatRatio * 7, {
        tier: fh.tier,
        rarity: fh.tier === 4 ? 'crimson' : undefined,
        artScale: 2.38,
        alpha: 0.99,
      });
      ctx.restore();

      // Physical swinging Runesmith Hammer!
      if (hammerSpr) {
        let ang = -0.35 + Math.sin(this.animTime * 4.6) * 0.08;
        let hx = 56;
        let hy = -30;
        if (fx.swingTimer > 0) {
          const p = 1 - fx.swingTimer / fx.swingDur;
          if (p < 0.24) {
            const k = p / 0.24;
            ang = -0.35 + k * 0.85;
            hx = 56 + k * 14;
            hy = -30 - k * 20;
          } else if (p < 0.44) {
            const k = (p - 0.24) / 0.2;
            const e = k * k;
            ang = 0.5 - e * 1.48;
            hx = 70 - e * 38;
            hy = -50 + e * 46;
          } else {
            const k = (p - 0.44) / 0.56;
            const e = 1 - Math.pow(1 - k, 3);
            ang = -0.98 + e * 0.63;
            hx = 32 + e * 24;
            hy = -4 - e * 26;
          }
        }
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(ang);
        ctx.drawImage(hammerSpr, -52, -48, 86, 86);
        ctx.restore();
      }
    } else if (fx.phase === 'revealing' && this.lastForgedRune) {
      const lr = this.lastForgedRune;
      const lrSet = getRuneSetDefFromItem(lr);
      const rColors = getRarityColors(lr.rarity, true);
      const rPow = getAltarRarityPower(lr.rarity);
      const rt = fx.revealTime;
      const popScale =
        rt < 0.45
          ? 0.25 + (1 - Math.pow(1 - rt / 0.45, 3)) * 0.75 + Math.sin((rt / 0.45) * Math.PI) * 0.26
          : 1 + Math.sin(this.animTime * 3.5) * 0.035;

      // Persistent rarity halos (TRIPLE tilted sovereign rings for Crimson Red!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (rPow >= 3) {
        ctx.save();
        ctx.rotate(this.animTime * (rPow >= 5 ? 1.25 : 0.9));
        ctx.strokeStyle = rPow >= 5 ? '#fde047' : rPow >= 4 ? '#fde047' : rColors[0];
        ctx.lineWidth = rPow >= 5 ? 3.2 : rPow >= 4 ? 2.6 : 2;
        ctx.setLineDash([14, 8]);
        ctx.beginPath();
        ctx.arc(0, bobY * 0.6, rPow >= 5 ? 76 : 64, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (rPow >= 4) {
        ctx.save();
        ctx.rotate(-this.animTime * 0.75);
        ctx.scale(1, 0.44);
        ctx.strokeStyle = rPow >= 5 ? '#ff3b3b' : '#fb7185';
        ctx.lineWidth = rPow >= 5 ? 3.6 : 3;
        ctx.beginPath();
        ctx.arc(0, 0, rPow >= 5 ? 92 : 78, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.rotate(this.animTime * 0.75 + Math.PI / 3);
        ctx.scale(1, 0.44);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = rPow >= 5 ? 2.8 : 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, rPow >= 5 ? 92 : 78, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (rPow >= 5) {
        ctx.save();
        ctx.rotate(this.animTime * 0.95 - Math.PI / 3);
        ctx.scale(1, 0.44);
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 102, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.setLineDash([]);
      const glowRadius = rPow >= 5 ? 104 : rPow >= 4 ? 86 : rPow >= 3 ? 72 : 58;
      const rGlow = ctx.createRadialGradient(0, bobY * 0.6, 8, 0, bobY * 0.6, glowRadius);
      rGlow.addColorStop(0, `${rColors[0]}dd`);
      rGlow.addColorStop(0.45, `${rColors[1]}66`);
      rGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rGlow;
      ctx.beginPath();
      ctx.arc(0, bobY * 0.6, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(0, bobY * 0.6);
      ctx.scale(popScale, popScale);
      drawAltarMedallion(ctx, lr.color, 0, 0, rPow >= 5 ? 60 : rPow >= 4 ? 54 : 46, {
        setId: lrSet ? lrSet.id : null,
        rarity: lr.rarity,
        artScale: 2.38,
        auraScale: 1.65,
        alpha: 1,
      });
      ctx.restore();
    }

    // Expanding shockwave rings
    fx.rings.forEach((rg) => {
      const a = Math.max(0, rg.life / rg.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = rg.width * (0.4 + 0.6 * a);
      if (rg.tilt) ctx.scale(1, Math.abs(Math.cos(rg.tilt)));
      ctx.beginPath();
      if (rg.hex) {
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI * k) / 3 + 0.2;
          const x = Math.cos(ang) * rg.r;
          const y = Math.sin(ang) * rg.r;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      } else {
        ctx.arc(0, 0, rg.r, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
    });

    // Forked lightning bolts
    fx.bolts.forEach((bt) => {
      const a = Math.max(0, bt.life / bt.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a;
      ctx.strokeStyle = bt.color;
      ctx.lineWidth = bt.width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      bt.pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    });

    // Elemental & Rarity particles
    fx.particles.forEach((p) => this._drawForgeShapeParticle(ctx, p));

    // Floating impact callout (`完美淬火！` / `赤霄 · 铸成！`)
    if (fx.lastCallout) {
      const lc = fx.lastCallout;
      const p = 1 - lc.life / lc.maxLife;
      const alpha = p < 0.15 ? p / 0.15 : p > 0.7 ? (1 - p) / 0.3 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      drawOutlinedText(ctx, lc.text, 0, lc.yOff - p * 18, {
        font: `900 16px ${FONT_STACK}`,
        fill: lc.color,
        stroke: '#160c05',
        lineWidth: 3.6,
      });
      ctx.restore();
    }

    ctx.restore(); // end anvil local origin

    // 3. Clean Floating Header, Element Dots & Close Button
    const hdrY = cardY + 26;
    drawOutlinedText(ctx, '符文铸炉', cx, hdrY, {
      font: `900 16px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1b1006',
      lineWidth: 3.4,
    });
    const closeCx = cardX + cardW - 28;
    this._drawCuteRoundIconBtn(ctx, closeCx, hdrY - 1, 14.5, { tone: 'coral' });
    ctx.save();
    ctx.strokeStyle = '#fff8f6';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(closeCx - 4.8, hdrY - 5.8);
    ctx.lineTo(closeCx + 4.8, hdrY + 3.8);
    ctx.moveTo(closeCx + 4.8, hdrY - 5.8);
    ctx.lineTo(closeCx - 4.8, hdrY + 3.8);
    ctx.stroke();
    ctx.restore();
    hits.add(closeCx - 22, hdrY - 22, 44, 44, () => {
      soundFX.playClick();
      this._resetForgeSession();
      this.activeStation = null;
    });

    // Subtle floating element indicator directly beneath title (replaces bulky top button bar)
    const elemOrder = ['red', 'blue', 'gold'];
    const dotY = cardY + 50;
    elemOrder.forEach((cid, i) => {
      const dx = cx + (i - 1) * 18;
      const isCur = this.forgeColor === cid;
      ctx.save();
      ctx.fillStyle = isCur ? ALTAR_COLOR_META[cid].color : 'rgba(255,255,255,0.28)';
      ctx.strokeStyle = isCur ? '#fef3c7' : 'rgba(0,0,0,0.45)';
      ctx.lineWidth = isCur ? 1.6 : 1;
      ctx.beginPath();
      ctx.arc(dx, dotY, isCur ? 4.4 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    drawOutlinedText(ctx, `${activeColMeta.name.slice(0, 2)}符文  ·  碎片 ${curShards}`, cx, dotY + 16, {
      font: `900 11px ${FONT_NUM}`,
      fill: '#fef08a',
      stroke: '#160c05',
      lineWidth: 2.5,
    });

    // 4. Vertically Centered Left / Right Switch Arrows Flanking the Anvil Stage!
    const canSwitch = fx.phase === 'idle' || fx.phase === 'revealing';
    const switchElement = (dir) => {
      if (!canSwitch) return;
      const idx = elemOrder.indexOf(this.forgeColor);
      const nextCid = elemOrder[(idx + dir + elemOrder.length) % elemOrder.length];
      soundFX.playClick();
      this.forgePrevColor = this.forgeColor;
      this.forgeColor = nextCid;
      this.forgeColorFade = 0;
      this.lastForgedRune = null;
      fx.phase = 'idle';
      fx.flash = 0.25;
      fx.flashColor = ALTAR_COLOR_META[nextCid].color;
      this._ensureForgeAmbients(nextCid);
    };
    const arrowY = cardY + Math.round(cardH * 0.415);
    const arrowOffset = Math.min(Math.round(cardW * 0.42), Math.floor(cardW / 2 - 26));
    const drawForgeArrow = (ax, dir) => {
      const a = canSwitch ? 1 : 0.45;
      this._drawCuteRoundIconBtn(ctx, ax, arrowY, 18.5, { tone: 'gold', alpha: a });
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#633712';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ax - dir * 3.4, arrowY - 6.2);
      ctx.lineTo(ax + dir * 4.2, arrowY);
      ctx.lineTo(ax - dir * 3.4, arrowY + 6.2);
      ctx.stroke();
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(ax - dir * 3.4, arrowY - 6.2);
      ctx.lineTo(ax + dir * 4.2, arrowY);
      ctx.lineTo(ax - dir * 3.4, arrowY + 6.2);
      ctx.stroke();
      ctx.restore();
    };
    drawForgeArrow(cx - arrowOffset, -1);
    drawForgeArrow(cx + arrowOffset, 1);
    hits.add(cx - arrowOffset - 24, arrowY - 24, 48, 48, () => switchElement(-1));
    hits.add(cx + arrowOffset - 24, arrowY - 24, 48, 48, () => switchElement(1));

    // 5. Lower Carved Stone Ledge Controls (Unboxed typography + sculpted ritual seals)
    const ledgeTopY = cardY + Math.round(cardH * 0.65);
    const errOff = fx.errorShake > 0 ? Math.sin(this.animTime * 52) * 8 * fx.errorShake : 0;

    if (fx.phase === 'revealing' && this.lastForgedRune) {
      const lr = this.lastForgedRune;
      const lrSet = getRuneSetDefFromItem(lr);
      const rColors = getRarityColors(lr.rarity, true);
      const rarityNameMap = {
        common: '普通',
        uncommon: '精良',
        epic: '史诗',
        rare: '传说',
        mythic: '神话',
        crimson: '赤霄',
      };
      const rName = rarityNameMap[lr.rarity] || '精良';
      const affixStr = ALTAR_AFFIX_META[lr.affixType]?.format(lr.affixValue) || '';

      drawOutlinedText(ctx, `${rName}  ·  ${lr.name}`, cx, ledgeTopY - 8, {
        font: `900 16px ${FONT_STACK}`,
        fill: rColors[0],
        stroke: '#160c05',
        lineWidth: 3.2,
      });
      drawOutlinedText(ctx, `${lrSet ? `${lrSet.name}  ·  ` : ''}${affixStr}`, cx, ledgeTopY + 15, {
        font: `800 12px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#160c05',
        lineWidth: 2.6,
      });

      const btnY = cardY + cardH - 64;
      const btnW = Math.min(138, Math.floor((cardW - 56) / 2));
      const againX = cx - btnW - 8;
      const inlayX = cx + 8;

      this._drawCuteCandyPill(ctx, againX, btnY, btnW, 38, { tone: 'amber' });
      drawOutlinedText(ctx, '再铸一枚', againX + btnW / 2, btnY + 19, {
        font: `900 13.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#5c2800',
        lineWidth: 2.3,
      });
      hits.add(againX, btnY - 2, btnW, 44, () => {
        soundFX.playClick();
        this.lastForgedRune = null;
        fx.phase = 'idle';
        fx.revealTime = 0;
      });

      this._drawCuteCandyPill(ctx, inlayX, btnY, btnW, 38, { tone: 'cyan' });
      drawOutlinedText(ctx, '去镶嵌', inlayX + btnW / 2, btnY + 19, {
        font: `900 13.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#0b3c5d',
        lineWidth: 2.3,
      });
      this._guideTargets.forge_go_matrix = { x: inlayX, y: btnY, w: btnW, h: 42 };
      hits.add(inlayX, btnY, btnW, 48, () => {
        soundFX.playClick();
        const lm = LANDMARKS[0];
        this._resetForgeSession();
        this.activeStation = 'matrix';
        if (this._getGuideStep() === 3) this._setGuideStep(4);
        this._focusCameraOn(lm.xPct, lm.yPct, 0.9);
      });
    } else if (fx.phase === 'infusing' || (fx.phase === 'hammering' && this.forgeHammering)) {
      const fh = this.forgeHammering;
      const isInf = fx.phase === 'infusing';
      const label = isInf ? '元素灌注中...' : `敲击铁砧 · 淬火塑形 (${fh.strikes}/${fh.maxStrikes})`;
      drawOutlinedText(ctx, label, cx, ledgeTopY - 8, {
        font: `900 12.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#160c05',
        lineWidth: 2.8,
      });

      // 3 Glowing Engraved Temper Gems
      for (let s = 0; s < 3; s++) {
        const px = cx + (s - 1) * 42;
        const py = ledgeTopY + 22;
        const lit = fh && s < fh.strikes;
        ctx.save();
        if (lit) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `${elemCol}77`;
          ctx.beginPath();
          ctx.arc(px, py, 16, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.save();
        ctx.fillStyle = lit ? elemCol : 'rgba(20, 12, 6, 0.78)';
        ctx.strokeStyle = lit ? '#fef08a' : 'rgba(217, 164, 65, 0.55)';
        ctx.lineWidth = lit ? 2.2 : 1.5;
        ctx.translate(px, py);
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.roundRect(-8, -8, 16, 16, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (!isInf) {
        const strikeW = Math.min(220, cardW - 60);
        const strikeX = Math.round(cx - strikeW / 2);
        const strikeY = cardY + cardH - 62;
        this._drawCuteCandyPill(ctx, strikeX, strikeY, strikeW, 38, {
          tone: fh.tier === 4 ? 'crimson' : 'gold',
        });
        drawOutlinedText(ctx, `挥锤淬火 (${fh.strikes}/${fh.maxStrikes})`, cx, strikeY + 19, {
          font: `900 14px ${FONT_STACK}`,
          fill: '#fffbeb',
          stroke: fh.tier === 4 ? '#5a1010' : '#5c2d08',
          lineWidth: 2.3,
        });
        this._guideTargets.forge_strike = { x: strikeX, y: strikeY, w: strikeW, h: 44 };
        hits.add(cx - 88, anvilY - 76, 176, 152, () => this._triggerForgeHammerSwing());
        hits.add(strikeX, strikeY - 2, strikeW, 44, () => this._triggerForgeHammerSwing());
      }
    } else {
      // Idle State: Quality Hint + Material Row + 4 Sculpted Floating Crystal Tier Seals + Ritual Trigger
      const selTier = this.forgeSelectedTier || 1;
      const selRec = ALTAR_FORGE_RECIPES[selTier - 1] || ALTAR_FORGE_RECIPES[0];
      const tierOddsLabel = ['精良 ~ 史诗', '史诗 ~ 传说', '传说 ~ 神话', '神话 ~ 赤霄红品'];
      const tierShort = ['初阶', '古韵', '神铸', '赤霄'];
      const tierGemPal = [
        { top: '#bae6fd', mid: '#38bdf8', bot: '#0369a1', glow: '#38bdf8' },
        { top: '#f5d0fe', mid: '#c084fc', bot: '#6b21a8', glow: '#c084fc' },
        { top: '#fef9c3', mid: '#facc15', bot: '#a16207', glow: '#fde047' },
        { top: '#fecaca', mid: '#ef4444', bot: '#7f1d1d', glow: '#ff3b3b' },
      ];
      const ok =
        curShards >= selRec.shardCost &&
        dust >= selRec.dustCost &&
        cores >= selRec.coreCost &&
        coins >= (selRec.coinCost || 0);

      drawOutlinedText(ctx, `${selRec.name.slice(0, 4)}  ·  ${tierOddsLabel[selTier - 1]}`, cx, ledgeTopY - 26, {
        font: `900 ${selTier === 4 ? 13 : 12}px ${FONT_STACK}`,
        fill: selTier === 4 ? '#ff6b6b' : tierGemPal[selTier - 1].mid,
        stroke: '#160c05',
        lineWidth: 2.8,
      });

      // Unboxed Material Balance Line directly on top of stone ledge
      drawIconValueRow(
        ctx,
        [
          { kind: this.forgeColor, text: `${curShards}`, color: '#fef3c7', stroke: '#160c05' },
          { kind: 'dust', text: `${dust}`, color: '#e9d5ff', stroke: '#160c05' },
          { kind: 'core', text: `${cores}`, color: '#99f6e4', stroke: '#160c05' },
          { kind: 'coin', text: `${coins}`, color: '#fef08a', stroke: '#160c05' },
        ],
        cx,
        ledgeTopY - 4,
        { iconSz: 15, gap: 11, fontSize: 10.2 }
      );

      // Subtle engraved luminous groove across the carved stone ledge uniting all 4 gemstone seals
      const sigilY = ledgeTopY + 34;
      const sigilGap = Math.min(82, Math.round((cardW - 56) / 4));
      const grooveHalf = sigilGap * 1.68;
      ctx.save();
      const grooveGrad = ctx.createLinearGradient(cx - grooveHalf, sigilY, cx + grooveHalf, sigilY);
      grooveGrad.addColorStop(0, 'rgba(217, 164, 65, 0)');
      grooveGrad.addColorStop(0.25, 'rgba(217, 164, 65, 0.45)');
      grooveGrad.addColorStop(0.5, `${tierGemPal[selTier - 1].glow}88`);
      grooveGrad.addColorStop(0.75, 'rgba(217, 164, 65, 0.45)');
      grooveGrad.addColorStop(1, 'rgba(217, 164, 65, 0)');
      ctx.strokeStyle = grooveGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - grooveHalf, sigilY + 4);
      ctx.lineTo(cx + grooveHalf, sigilY + 4);
      ctx.stroke();
      ctx.restore();

      // 4 Sleek Rounded Q-Style Tier Pill Badges (light, clean, zero thick extrusion!)
      ALTAR_FORGE_RECIPES.forEach((rec, idx) => {
        const sx = cx + (idx - 1.5) * sigilGap;
        const isSel = selTier === rec.tier;
        const pal = tierGemPal[idx];
        const mutedPal = [
          { top: '#b8dcf0', mid: '#7cb7d9', bot: '#5a97ba' },
          { top: '#dfd0f0', mid: '#a78bc9', bot: '#8569a8' },
          { top: '#f0dfae', mid: '#d1b05e', bot: '#b38d3c' },
          { top: '#f0c0be', mid: '#cc7c78', bot: '#a85a56' },
        ][idx];
        const outlinePal = ['#164b6e', '#4c2473', '#6e4710', '#691919'][idx];
        const canRec =
          curShards >= rec.shardCost &&
          dust >= rec.dustCost &&
          cores >= rec.coreCost &&
          coins >= (rec.coinCost || 0);
        const floatY = isSel ? -3 + Math.sin(this.animTime * 4.2 + idx) * 1.8 : 0;
        const bw = isSel ? 50 : 44;
        const bh = isSel ? 28 : 24;
        const bx = sx - bw / 2;
        const by = sigilY + floatY - bh / 2;
        const br = Math.round(bh / 2);

        // Soft aura behind selected badge
        if (isSel) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const sg = ctx.createRadialGradient(sx, by + bh / 2, 4, sx, by + bh / 2, idx === 3 ? 36 : 30);
          sg.addColorStop(0, `${pal.glow}77`);
          sg.addColorStop(0.55, `${pal.mid}2a`);
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, by + bh / 2, idx === 3 ? 36 : 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        const cTop = isSel ? pal.top : canRec ? pal.top : mutedPal.top;
        const cMid = isSel ? pal.mid : canRec ? pal.mid : mutedPal.mid;
        const cBot = isSel ? pal.bot : canRec ? pal.bot : mutedPal.bot;

        ctx.save();
        // Subtle shadow
        ctx.fillStyle = 'rgba(26, 12, 4, 0.2)';
        ctx.beginPath();
        ctx.roundRect(bx, by + 1.6, bw, bh, br);
        ctx.fill();
        // Sleek gradient pill body
        const gg = ctx.createLinearGradient(sx, by, sx, by + bh);
        gg.addColorStop(0, cTop);
        gg.addColorStop(0.55, cMid);
        gg.addColorStop(1, cBot);
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, br);
        ctx.fill();
        // Soft top highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
        ctx.beginPath();
        ctx.roundRect(bx + 8, by + 3, bw - 16, Math.max(3, bh * 0.18), 4);
        ctx.fill();
        // Fine inner cream rim on active badge
        if (isSel) {
          ctx.strokeStyle = 'rgba(255, 251, 235, 0.65)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(bx + 1.2, by + 1.2, bw - 2.4, bh - 2.4, Math.max(4, br - 1.2));
          ctx.stroke();
        }
        // Crisp thin outline
        ctx.strokeStyle = isSel ? '#fffbeb' : outlinePal;
        ctx.globalAlpha = isSel ? 0.92 : 0.72;
        ctx.lineWidth = isSel ? 1.5 : 1.15;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, br);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Cute light mini golden 3-bump crown perched on top of Tier 4 Crimson badge
        if (idx === 3) {
          const cyC = by - 2.5;
          const bumps = [
            [sx - 5, cyC - 1.2, 2.3],
            [sx, cyC - 3.2, 2.7],
            [sx + 5, cyC - 1.2, 2.3],
          ];
          ctx.fillStyle = '#633712';
          for (const [bxC, byC, brC] of bumps) {
            ctx.beginPath();
            ctx.arc(bxC, byC, brC + 1, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.beginPath();
          ctx.roundRect(sx - 7.8, cyC - 1.8, 15.6, 5.6, 2.6);
          ctx.fill();

          ctx.fillStyle = '#fde047';
          for (const [bxC, byC, brC] of bumps) {
            ctx.beginPath();
            ctx.arc(bxC, byC, brC, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.beginPath();
          ctx.roundRect(sx - 6.8, cyC - 0.8, 13.6, 3.6, 1.8);
          ctx.fill();
        }
        ctx.restore();

        // Crisp rounded label centered on badge
        drawOutlinedText(ctx, tierShort[idx], sx, by + bh / 2 + 0.5, {
          font: `900 ${isSel ? 11.5 : 10.2}px ${FONT_STACK}`,
          fill: '#fffbeb',
          stroke: '#3f200c',
          lineWidth: 2.1,
        });

        // Compact icon-only cost rows underneath tier badge (no crowding!)
        const row1 = [
          { kind: this.forgeColor, text: `${rec.shardCost}`, color: curShards >= rec.shardCost ? '#fef3c7' : '#f87171', stroke: '#160c05' },
          { kind: 'dust', text: `${rec.dustCost}`, color: dust >= rec.dustCost ? '#e9d5ff' : '#f87171', stroke: '#160c05' },
        ];
        const row2 = [];
        if (rec.coreCost > 0) {
          row2.push({ kind: 'core', text: `${rec.coreCost}`, color: cores >= rec.coreCost ? '#99f6e4' : '#f87171', stroke: '#160c05' });
        }
        if ((rec.coinCost || 0) > 0) {
          row2.push({ kind: 'coin', text: `${rec.coinCost}`, color: coins >= rec.coinCost ? '#fef08a' : '#f87171', stroke: '#160c05' });
        }
        drawIconValueRow(ctx, row1, sx, sigilY + 23, {
          iconSz: 10.5,
          gap: 3.5,
          fontSize: 8.2,
        });
        if (row2.length > 0) {
          drawIconValueRow(ctx, row2, sx, sigilY + 35, {
            iconSz: 10.5,
            gap: 3.5,
            fontSize: 8.2,
          });
        }

        hits.add(sx - sigilGap * 0.48, sigilY - 28, sigilGap * 0.96, 76, () => {
          soundFX.playClick();
          this.forgeSelectedTier = rec.tier;
          fx.rings.push({
            r: 10,
            maxR: 68 + idx * 18,
            color: pal.glow,
            width: idx === 3 ? 3.8 : 2.5,
            life: 0.34,
            maxLife: 0.34,
            tilt: idx === 3 ? 0.35 : 0,
          });
          if (idx === 3) {
            fx.flash = Math.max(fx.flash, 0.24);
            fx.flashColor = '#ff3b3b';
            for (let b = 0; b < 3; b++) {
              const ang = (Math.PI * 2 * b) / 3 + Math.random() * 0.4;
              fx.bolts.push({
                pts: this._buildForgeBolt(0, 0, Math.cos(ang) * 95, Math.sin(ang) * 95, 14, 5),
                color: b === 0 ? '#fde047' : '#ff3b3b',
                width: 2.2,
                life: 0.26,
                maxLife: 0.26,
              });
            }
          }
        });
      });

      // Dominant Sleek Rounded Q-Style Ritual Forge Trigger with inline icon+number costs (zero text names!)
      const forgeBtnW = Math.min(cardW - 36, 304);
      const forgeBtnX = Math.round(cx - forgeBtnW / 2 + errOff);
      const forgeBtnY = cardY + cardH - 56;
      const forgeCosts = [
        { kind: this.forgeColor, amount: selRec.shardCost, color: curShards >= selRec.shardCost ? '#fffbeb' : '#fca5a5' },
        { kind: 'dust', amount: selRec.dustCost, color: dust >= selRec.dustCost ? '#f3e8ff' : '#fca5a5' },
      ];
      if (selRec.coreCost > 0) {
        forgeCosts.push({ kind: 'core', amount: selRec.coreCost, color: cores >= selRec.coreCost ? '#99f6e4' : '#fca5a5' });
      }
      if ((selRec.coinCost || 0) > 0) {
        forgeCosts.push({ kind: 'coin', amount: selRec.coinCost, color: coins >= selRec.coinCost ? '#fef08a' : '#fca5a5' });
      }
      this._drawCuteCandyPill(ctx, forgeBtnX, forgeBtnY, forgeBtnW, 38, {
        tone: selTier === 4 ? 'crimson' : selTier === 3 ? 'gold' : selTier === 2 ? 'cyan' : 'amber',
        disabled: !ok,
      });
      drawAltarCostButtonContent(
        ctx,
        selTier === 4 ? '赤霄开炉' : '开炉锻造',
        forgeCosts,
        forgeBtnX,
        forgeBtnY,
        forgeBtnW,
        38,
        {
          fill: ok ? '#fffbeb' : '#f1f5f9',
          stroke: !ok ? '#334155' : selTier === 4 ? '#5a1010' : selTier === 2 ? '#0b3c5d' : '#5c2d08',
          labelSize: 13,
          costSize: 10.5,
          iconSz: 14,
          costGap: 5.5,
          midGap: 8,
        }
      );

      const tryForge = () => {
        if (!ok) {
          fx.errorShake = 1.0;
          const miss = [];
          if (curShards < selRec.shardCost) miss.push(`${activeColMeta.name.slice(0, 2)}碎片${selRec.shardCost}`);
          if (dust < selRec.dustCost) miss.push(`星纹粉尘${selRec.dustCost}`);
          if (selRec.coreCost > 0 && cores < selRec.coreCost) miss.push(`星刻古石${selRec.coreCost}`);
          if ((selRec.coinCost || 0) > 0 && coins < selRec.coinCost) miss.push(`金币${selRec.coinCost}`);
          this.showToast(`材料不足：需 ${miss.join(' · ')}`);
          return;
        }
        this._startForgeRitual(selTier, this.forgeColor);
      };

      this._guideTargets.forge_tier1 = { x: forgeBtnX, y: forgeBtnY, w: forgeBtnW, h: 44 };
      hits.add(forgeBtnX, forgeBtnY, forgeBtnW, 46, tryForge);
      hits.add(cx - 72, anvilY - 64, 144, 124, tryForge);
    }

    ctx.restore(); // end clip

    // Antique inlaid gold outer border around chamber (blazing crimson-gold on tier 4!)
    const borderGlow = tierNow === 4 ? '#ff3b3b' : activeColMeta.color;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.strokeStyle = borderGlow;
    ctx.globalAlpha = tierNow === 4 ? 0.55 : 0.35;
    ctx.lineWidth = tierNow === 4 ? 8 : 6;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = tierNow === 4 ? '#ff6b6b' : '#d9a441';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.stroke();
    ctx.restore();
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

    // Floating rounded Q-style Stone Guardian Boss preview
    const bossSpr = getSprite('guardian_boss_stone');
    if (bossSpr) {
      const bob = Math.sin(this.animTime * 2.4) * 3.5;
      const bSz = Math.min(138, stageH * 0.78);
      const bx = stageX + innerW / 2;
      const by = stageY + stageH * 0.56 + bob;
      ctx.save();
      const aura = ctx.createRadialGradient(bx, by, 10, bx, by, bSz * 0.62);
      aura.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
      aura.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(bx, by, bSz * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(bossSpr, bx - bSz / 2, by - bSz / 2, bSz, bSz);
      ctx.restore();
    }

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

    const btnH = 42;
    const btnY = Math.max(rCardY + rCardH + 8, Math.min(deckY + deckH - btnH - 8, deckY + deckH - 50));
    const sumOk = isUnlocked && dailyLeft > 0;
    const launchTrial = () => {
      if (typeof this.onStartTrial === 'function') {
        this.activeStation = null;
        this.onStartTrial(floorCfg, costStamina, costGems);
      } else {
        this._summonTrialBoss(floorCfg);
      }
    };
    if (isCleared) {
      const gap = 10;
      const bw = (innerW - 24 - gap) / 2;
      const bx1 = stageX + 12;
      const bx2 = bx1 + bw + gap;
      this._drawCuteCandyPill(ctx, bx1, btnY, bw, btnH, {
        tone: 'amber',
        disabled: !sumOk,
      });
      drawOutlinedText(
        ctx,
        !dailyLeft
          ? '今日已满(0/4)'
          : costGems > 0
            ? `挑战(${costGems}钻)`
            : `挑战(${costStamina}体)`,
        bx1 + bw / 2,
        btnY + btnH / 2 + 0.5,
        { font: `900 12px ${FONT_STACK}`, fill: '#fffbeb', stroke: sumOk ? '#633712' : '#475569', lineWidth: 2.2 }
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
        launchTrial();
      });

      this._drawCuteCandyPill(ctx, bx2, btnY, bw, btnH, {
        tone: 'cyan',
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
        btnY + btnH / 2 + 0.5,
        { font: `900 12px ${FONT_STACK}`, fill: '#fffbeb', stroke: dailyLeft > 0 ? '#144466' : '#475569', lineWidth: 2.2 }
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
      this._drawCuteCandyPill(ctx, bx1, btnY, bw, btnH, {
        tone: 'amber',
        disabled: !sumOk,
      });
      drawOutlinedText(
        ctx,
        !dailyLeft
          ? '今日已满(0/4)'
          : costGems > 0
            ? `开始挑战(${costGems}钻)`
            : `开始挑战(${costStamina}体)`,
        bx1 + bw / 2,
        btnY + btnH / 2 + 0.5,
        { font: `900 12.5px ${FONT_STACK}`, fill: '#fffbeb', stroke: sumOk ? '#633712' : '#475569', lineWidth: 2.3 }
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
        launchTrial();
      });
    }
  }

  _ensureWellAmbients() {
    const wf = this.wellFx;
    if (wf.ambients.length === 0) {
      for (let i = 0; i < 24; i++) {
        wf.ambients.push({
          nx: 0.14 + Math.random() * 0.72,
          ny: 0.12 + Math.random() * 0.62,
          vy: 0.025 + Math.random() * 0.045,
          swayAmp: 0.012 + Math.random() * 0.02,
          swayFreq: 0.8 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          r: 1.4 + Math.random() * 2.4,
          alpha: 0.35 + Math.random() * 0.5,
          kind: i % 5 === 0 ? 'petal' : i % 3 === 0 ? 'gold' : 'aqua',
        });
      }
    }
    if (wf.wisps.length === 0) {
      wf.wisps = [
        { ang: 0.3, speed: 0.72, radScale: 0.52, color: '#67e8f9', core: '#ffffff', trail: [], curNx: 0.5, curNy: 0 },
        { ang: 3.4, speed: -0.58, radScale: 0.68, color: '#fde68a', core: '#fffbeb', trail: [], curNx: 0.5, curNy: 0 },
      ];
    }
  }

  _spawnWellRipple(px, py, { color = '#b5f7ff', maxR = 48, life = 1.05, lineWidth = 2.0, droplets = 0, attract = false } = {}) {
    const wf = this.wellFx;
    const pool = wf.pool;
    // Gently clamp ripple center inside the elliptical water surface if near it
    let rx = px;
    let ry = py;
    if (pool) {
      const dx = (px - pool.cx) / pool.rx;
      const dy = (py - pool.cy) / pool.ry;
      const d = Math.hypot(dx, dy);
      if (d > 0.86) {
        const s = 0.86 / d;
        rx = pool.cx + dx * s * pool.rx;
        ry = pool.cy + dy * s * pool.ry;
      }
    }
    wf.ripples.push({
      x: rx,
      y: ry,
      r: 4,
      maxR,
      life,
      maxLife: life,
      color,
      lineWidth,
    });
    if (wf.ripples.length > 26) wf.ripples.shift();

    if (droplets > 0) {
      const colors = ['#e0faff', '#7eeeff', '#fef3c7', '#fbcfe8'];
      for (let i = 0; i < droplets; i++) {
        const ang = -Math.PI * (0.12 + Math.random() * 0.76);
        const spd = 48 + Math.random() * 88;
        const isPetal = i % 4 === 0;
        wf.particles.push({
          x: rx + (Math.random() - 0.5) * 14,
          y: ry + (Math.random() - 0.5) * 5,
          vx: Math.cos(ang) * spd * 0.65,
          vy: Math.sin(ang) * spd - 12,
          gravity: isPetal ? 28 : 165,
          r: isPetal ? 3.2 + Math.random() * 1.8 : 1.6 + Math.random() * 2.2,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 4,
          color: colors[i % colors.length],
          life: isPetal ? 1.15 + Math.random() * 0.45 : 0.45 + Math.random() * 0.35,
          maxLife: isPetal ? 1.6 : 0.8,
          kind: isPetal ? 'petal' : 'drop',
        });
      }
      if (wf.particles.length > 120) wf.particles.splice(0, wf.particles.length - 120);
    }

    if (attract && pool) {
      wf.attract = { x: rx, y: ry, timer: 2.2 };
    }
  }

  _startWellBlessRitual(startX, startY) {
    const wf = this.wellFx;
    const pool = wf.pool;
    const tx = pool ? pool.cx : startX;
    const ty = pool ? pool.cy : startY - 120;
    const colors = ['red', 'blue', 'gold'];
    const pick = colors[Math.floor(Math.random() * 3)];

    // Commit reward immediately so closing modal mid-animation never loses daily rewards
    this.onUpdateSave((prev) => {
      const ps = prev.altarShards || { red: 0, blue: 0, gold: 0 };
      return {
        ...prev,
        altarWellBlessedDate: this.todayKey,
        altarDust: (prev.altarDust || 0) + 18,
        altarShards: { ...ps, [pick]: (ps[pick] || 0) + 3 },
      };
    });

    this._emitSparks(81, 73, '#2dd4bf', 12);
    soundFX.playClick();
    wf.coin = {
      sx: startX,
      sy: startY,
      tx,
      ty,
      t: 0,
      dur: 0.52,
      pick,
      trail: [],
    };
  }

  _updateWellFx(dt) {
    if (this.activeStation !== 'well') return;
    const wf = this.wellFx;
    const pool = wf.pool;
    wf.petalRotation += dt * 0.45;
    if (wf.bloom > 0) wf.bloom = Math.max(0, wf.bloom - dt * 0.55);
    if (wf.flash > 0) wf.flash = Math.max(0, wf.flash - dt * 1.6);
    if (wf.attract) {
      wf.attract.timer -= dt;
      if (wf.attract.timer <= 0) wf.attract = null;
    }

    // Idle gentle breathing ripple inside the pool
    wf.idleRippleTimer -= dt;
    if (wf.idleRippleTimer <= 0 && pool) {
      wf.idleRippleTimer = 1.65 + Math.random() * 0.9;
      this._spawnWellRipple(
        pool.cx + (Math.random() - 0.5) * pool.rx * 0.5,
        pool.cy + (Math.random() - 0.5) * pool.ry * 0.35,
        { color: Math.random() < 0.5 ? '#c8fbff' : '#fef3c7', maxR: pool.rx * (0.42 + Math.random() * 0.28), life: 1.85, lineWidth: 1.3 }
      );
    }

    // Update ambient drifting motes & petals
    for (const a of wf.ambients) {
      a.ny -= a.vy * dt;
      a.phase += a.swayFreq * dt;
      if (a.ny < 0.08) {
        a.ny = 0.63 + Math.random() * 0.06;
        a.nx = 0.2 + Math.random() * 0.6;
      }
    }

    // Update spirit wisps gliding inside the pool ellipse
    if (pool) {
      for (const w of wf.wisps) {
        w.ang += w.speed * dt;
        let targetX = pool.cx + Math.cos(w.ang) * pool.rx * w.radScale;
        let targetY = pool.cy + Math.sin(w.ang) * pool.ry * w.radScale;
        if (wf.attract) {
          const pull = Math.min(0.62, wf.attract.timer * 0.4);
          targetX += (wf.attract.x - targetX) * pull;
          targetY += (wf.attract.y - targetY) * pull;
        }
        const curX = w.curX ?? targetX;
        const curY = w.curY ?? targetY;
        const lerp = Math.min(1, dt * (wf.attract ? 3.8 : 2.2));
        w.curX = curX + (targetX - curX) * lerp;
        w.curY = curY + (targetY - curY) * lerp;
        w.trail.unshift({ x: w.curX, y: w.curY });
        if (w.trail.length > 9) w.trail.pop();
      }
    }

    // Update coin parabola flight & grand splashdown bloom
    if (wf.coin) {
      const c = wf.coin;
      c.t += dt;
      const p = Math.min(1, c.t / c.dur);
      const arcH = 128;
      const x = c.sx + (c.tx - c.sx) * p;
      const y = c.sy + (c.ty - c.sy) * p - Math.sin(p * Math.PI) * arcH;
      c.curX = x;
      c.curY = y;
      c.trail.unshift({ x, y });
      if (c.trail.length > 10) c.trail.pop();
      if (Math.random() < 0.75) {
        wf.particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 28,
          vy: 15 + Math.random() * 25,
          gravity: 35,
          r: 1.5 + Math.random() * 2,
          rot: 0,
          vrot: 0,
          color: Math.random() < 0.6 ? '#fef08a' : '#a5f3fc',
          life: 0.42,
          maxLife: 0.42,
          kind: 'spark',
        });
      }
      if (p >= 1) {
        const pickMeta = ALTAR_COLOR_META[c.pick];
        soundFX.playChestUnlock?.() || soundFX.playClick();
        wf.bloom = 1.0;
        wf.flash = 0.55;
        wf.callout = {
          text: '祈福灵泽！',
          sub: `粉尘 +18  ·  ${pickMeta.name.slice(0, 2)}碎片 +3`,
          color: pickMeta.color,
          life: 2.3,
          maxLife: 2.3,
          y: c.ty - 32,
        };
        const rBase = pool ? pool.rx : 90;
        this._spawnWellRipple(c.tx, c.ty, { color: '#fef08a', maxR: rBase * 1.08, life: 1.45, lineWidth: 3.2 });
        this._spawnWellRipple(c.tx, c.ty, { color: '#7eeeff', maxR: rBase * 0.92, life: 1.25, lineWidth: 2.6, droplets: 28, attract: true });
        this._spawnWellRipple(c.tx, c.ty, { color: '#ffffff', maxR: rBase * 0.64, life: 0.9, lineWidth: 2.2 });

        // Floating reward spirit orbs & pastel blossom fountain
        const orbCols = ['#e9d5ff', '#fef08a', pickMeta.color, '#99f6e4'];
        for (let i = 0; i < 16; i++) {
          const ang = -Math.PI * (0.1 + Math.random() * 0.8);
          const spd = 85 + Math.random() * 125;
          wf.particles.push({
            x: c.tx + (Math.random() - 0.5) * 18,
            y: c.ty,
            vx: Math.cos(ang) * spd * 0.55,
            vy: Math.sin(ang) * spd - 20,
            gravity: i < 4 ? 18 : 65,
            r: i < 4 ? 5.2 : 2.8 + Math.random() * 2.2,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 5,
            color: i < 4 ? orbCols[i] : i % 2 === 0 ? '#fef3c7' : '#fbcfe8',
            life: i < 4 ? 1.55 : 1.2 + Math.random() * 0.5,
            maxLife: 1.65,
            kind: i < 4 ? 'orb' : 'petal',
          });
        }
        wf.coin = null;
      }
    }

    // Update water ripples
    for (let i = wf.ripples.length - 1; i >= 0; i--) {
      const rg = wf.ripples[i];
      rg.life -= dt;
      if (rg.life <= 0) {
        wf.ripples.splice(i, 1);
        continue;
      }
      const p = 1 - rg.life / rg.maxLife;
      rg.r = 4 + (rg.maxR - 4) * (1 - Math.pow(1 - p, 2.2));
    }

    // Update burst particles
    for (let i = wf.particles.length - 1; i >= 0; i--) {
      const pt = wf.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        wf.particles.splice(i, 1);
        continue;
      }
      pt.vy += (pt.gravity ?? 80) * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += (pt.vrot || 0) * dt;
      if (pt.kind === 'petal') pt.vx += Math.sin(this.animTime * 4 + pt.rot) * 18 * dt;
    }

    if (wf.callout) {
      wf.callout.life -= dt;
      wf.callout.y -= dt * 24;
      if (wf.callout.life <= 0) wf.callout = null;
    }
  }

  _renderWellSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits) {
    const shards = this.save.altarShards || { red: 0, blue: 0, gold: 0 };
    const dust = this.save.altarDust || 0;
    const blessedToday = this.save.altarWellBlessedDate === this.todayKey;
    const wellBg = getArt(GAME_IMAGES.ruinsWellSpring);
    const wf = this.wellFx;
    this._ensureWellAmbients();

    // Full-screen atmospheric scrim
    ctx.save();
    ctx.fillStyle = 'rgba(10, 20, 22, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const cardW = Math.min(W - 14, 384);
    const availH = Math.max(440, H - safeTop - safeBottom - 26);
    const cardH = Math.min(Math.round(cardW * 1.46), availH);
    const cardX = Math.round((W - cardW) / 2);
    const cardY = Math.round(safeTop + 13 + Math.max(0, (availH - cardH) / 2));
    const cx = cardX + cardW / 2;

    // Outside tap closes modal
    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this.activeStation = null;
    });
    // Swallow taps inside modal body
    hits.add(cardX, cardY, cardW, cardH, () => {});

    // Compute exact image-to-canvas coordinate map (matches drawCoverImage)
    const imgRatio = wellBg && wellBg.width && wellBg.height ? wellBg.width / wellBg.height : 896 / 1200;
    const targetRatio = cardW / cardH;
    const drawnW = imgRatio > targetRatio ? cardH * imgRatio : cardW;
    const drawnH = imgRatio > targetRatio ? cardH : cardW / imgRatio;
    const drawnOx = cardX + (cardW - drawnW) / 2;
    const drawnOy = cardY + (cardH - drawnH) / 2;
    const imgX = (nx) => drawnOx + nx * drawnW;
    const imgY = (ny) => drawnOy + ny * drawnH;

    // Exact turquoise water ellipse measured on wishing_spring_bg (896x1200)
    const poolCx = imgX(0.5);
    const poolCy = imgY(0.618);
    const poolRx = drawnW * 0.325;
    const poolRy = drawnH * 0.088;
    wf.pool = { cx: poolCx, cy: poolCy, rx: poolRx, ry: poolRy, cardX, cardY, cardW, cardH };

    // 1. Full-Bleed Wishing Spring Artwork (rounded card clip)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.clip();

    if (wellBg && wellBg.width && wellBg.height) {
      drawCoverImage(ctx, wellBg, cardX, cardY, cardW, cardH, 1.0);
    } else {
      const bgGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
      bgGrad.addColorStop(0, '#c8f5ea');
      bgGrad.addColorStop(0.6, '#38bdf8');
      bgGrad.addColorStop(1, '#1e3a3a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }

    // 2. Gentle Volumetric Golden Sunbeams slanting down to the fountain
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(this.animTime * (0.45 + i * 0.12) + i * 1.9) * 14;
      const topX = cardX + cardW * (0.16 + i * 0.18) + sway * 0.4;
      const beamW = 48 + i * 16;
      const botX = poolCx + (i - 1) * 44 + sway;
      const pulse = 0.065 + 0.03 * Math.sin(this.animTime * 1.1 + i * 2.1);
      const bGrad = ctx.createLinearGradient(topX, cardY, botX, poolCy + 20);
      bGrad.addColorStop(0, `rgba(255, 249, 204, ${pulse * 1.5})`);
      bGrad.addColorStop(0.55, `rgba(186, 255, 242, ${pulse})`);
      bGrad.addColorStop(1, 'rgba(186, 255, 242, 0)');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.moveTo(topX, cardY);
      ctx.lineTo(topX + beamW, cardY);
      ctx.lineTo(botX + beamW * 1.25, poolCy + 16);
      ctx.lineTo(botX - beamW * 0.35, poolCy + 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Soft Water Surface Caustic Breathing Glow + Clipped Pool VFX
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(poolCx, poolCy, poolRx * 1.03, poolRy * 1.04, 0, 0, Math.PI * 2);
    ctx.clip();

    // Breathing turquoise-gold caustic shimmer
    const causticAlpha = 0.16 + 0.09 * Math.sin(this.animTime * 2.2) + wf.bloom * 0.35;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cGrad = ctx.createRadialGradient(poolCx, poolCy, 6, poolCx, poolCy, poolRx * 0.92);
    cGrad.addColorStop(0, `rgba(255, 253, 219, ${causticAlpha})`);
    cGrad.addColorStop(0.45, `rgba(103, 232, 249, ${causticAlpha * 0.85})`);
    cGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(poolCx, poolCy, poolRx, poolRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Graceful glowing spirit wisps swimming inside the pool
    for (const w of wf.wisps) {
      if (w.trail.length > 1) {
        for (let ti = w.trail.length - 1; ti >= 1; ti--) {
          const tp = w.trail[ti];
          const frac = 1 - ti / w.trail.length;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = frac * 0.48;
          ctx.fillStyle = w.color;
          ctx.beginPath();
          ctx.ellipse(tp.x, tp.y, 4.2 * frac + 1, 2.3 * frac + 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      if (w.curX !== undefined) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = w.color;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(w.curX, w.curY, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = w.core;
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(w.curX, w.curY, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Expanding elliptical perspective water ripples
    const aspectY = poolRy / Math.max(1, poolRx);
    for (const rg of wf.ripples) {
      const a = Math.max(0, rg.life / rg.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = rg.lineWidth * (0.4 + 0.6 * a);
      ctx.beginPath();
      ctx.ellipse(rg.x, rg.y, rg.r, rg.r * aspectY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Sacred blooming water-lotus ring during daily blessing!
    if (wf.bloom > 0.02) {
      const bp = wf.bloom;
      const lotusR = poolRx * (0.36 + (1 - bp) * 0.45);
      ctx.save();
      ctx.translate(poolCx, poolCy);
      ctx.scale(1, aspectY * 1.15);
      ctx.rotate(wf.petalRotation);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = bp * 0.85;
      for (let k = 0; k < 8; k++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * k) / 8);
        ctx.fillStyle = k % 2 === 0 ? '#fef08a' : '#a5f3fc';
        ctx.beginPath();
        ctx.ellipse(lotusR * 0.56, 0, lotusR * 0.42, lotusR * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore(); // end pool clip

    // 4. Grand Blessing Aurora Mist Pillar rising from pool center
    if (wf.bloom > 0.02) {
      const bp = wf.bloom;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pillarW = poolRx * (0.58 + (1 - bp) * 0.25);
      const pGrad = ctx.createLinearGradient(poolCx, poolCy + 8, poolCx, cardY + 56);
      pGrad.addColorStop(0, `rgba(186, 255, 245, ${bp * 0.68})`);
      pGrad.addColorStop(0.42, `rgba(254, 240, 138, ${bp * 0.36})`);
      pGrad.addColorStop(1, 'rgba(186, 255, 245, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(poolCx - pillarW * 0.55, poolCy + 8);
      ctx.lineTo(poolCx + pillarW * 0.55, poolCy + 8);
      ctx.lineTo(poolCx + pillarW * 0.9, cardY + 52);
      ctx.lineTo(poolCx - pillarW * 0.9, cardY + 52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 5. Ambient Floating Starlight Motes & Pastel Petals
    for (const a of wf.ambients) {
      const px = imgX(a.nx + Math.sin(a.phase) * a.swayAmp);
      const py = imgY(a.ny);
      const twinkle = 0.6 + 0.4 * Math.sin(this.animTime * 3 + a.phase);
      ctx.save();
      if (a.kind === 'petal') {
        ctx.translate(px, py);
        ctx.rotate(a.phase * 0.9);
        ctx.globalAlpha = a.alpha * twinkle;
        ctx.fillStyle = '#fde2e4';
        ctx.beginPath();
        ctx.ellipse(0, 0, a.r * 1.65, a.r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a.alpha * twinkle;
        ctx.fillStyle = a.kind === 'gold' ? '#fef08a' : '#a5f3fc';
        ctx.beginPath();
        ctx.arc(px, py, a.r * 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, a.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Interactive Burst Droplets, Sparks, Petals & Floating Reward Orbs
    for (const pt of wf.particles) {
      const a = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      if (pt.kind === 'petal') {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.r * 1.45, pt.r * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'orb') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.95;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.45 + 0.55 * a), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Arcing Golden Wish Coin with Sparkling Ribbon Trail
    if (wf.coin && wf.coin.curX !== undefined) {
      const c = wf.coin;
      if (c.trail.length > 1) {
        for (let ti = c.trail.length - 1; ti >= 1; ti--) {
          const tp = c.trail[ti];
          const frac = 1 - ti / c.trail.length;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = frac * 0.65;
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, 4.5 * frac + 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.save();
      ctx.translate(c.curX, c.curY);
      ctx.rotate(this.animTime * 11);
      ctx.fillStyle = '#633712';
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.fill();
      const cGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9.5);
      cGrad.addColorStop(0, '#fffbeb');
      cGrad.addColorStop(0.55, '#fde047');
      cGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft aqua bloom flash on splashdown
    if (wf.flash > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(186, 255, 245, ${wf.flash * 0.45})`;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();
    }

    // Floating artistic reward callout
    if (wf.callout) {
      const ca = wf.callout;
      const alpha = Math.min(1, ca.life / 0.5, (ca.maxLife - ca.life + 0.1) / 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      drawOutlinedText(ctx, ca.text, poolCx, ca.y - 16, {
        font: `900 18px ${FONT_STACK}`,
        fill: '#fef08a',
        stroke: '#1e3a3a',
        lineWidth: 3.4,
      });
      drawOutlinedText(ctx, ca.sub, poolCx, ca.y + 9, {
        font: `900 12.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#16354d',
        lineWidth: 2.6,
      });
      ctx.restore();
    }

    // Soft subtle top & bottom scrims so title & bottom button read effortlessly
    const topScrim = ctx.createLinearGradient(0, cardY, 0, cardY + 88);
    topScrim.addColorStop(0, 'rgba(18, 42, 46, 0.48)');
    topScrim.addColorStop(1, 'rgba(18, 42, 46, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(cardX, cardY, cardW, 88);

    const botScrim = ctx.createLinearGradient(0, cardY + cardH - 102, 0, cardY + cardH);
    botScrim.addColorStop(0, 'rgba(20, 36, 28, 0)');
    botScrim.addColorStop(1, 'rgba(18, 32, 24, 0.52)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(cardX, cardY + cardH - 102, cardW, 102);

    // 8. Top Header: Title + Unboxed Resource Row + Light Coral Round Close Button
    const hdrY = cardY + 29;
    drawOutlinedText(ctx, '祈愿圣泉', cx, hdrY, {
      font: `900 17px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#1d3c40',
      lineWidth: 3.0,
    });
    const closeCx = cardX + cardW - 28;
    this._drawCuteRoundIconBtn(ctx, closeCx, hdrY - 1, 14.5, { tone: 'coral' });
    ctx.save();
    ctx.strokeStyle = '#fff8f6';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(closeCx - 4.6, hdrY - 5.6);
    ctx.lineTo(closeCx + 4.6, hdrY + 3.6);
    ctx.moveTo(closeCx + 4.6, hdrY - 5.6);
    ctx.lineTo(closeCx - 4.6, hdrY + 3.6);
    ctx.stroke();
    ctx.restore();
    hits.add(closeCx - 22, hdrY - 22, 44, 44, () => {
      soundFX.playClick();
      this.activeStation = null;
    });

    // Clean translucent unboxed material balance strip below title
    drawIconValueRow(
      ctx,
      [
        { kind: 'dust', text: `${dust}`, color: '#f5f3ff', stroke: '#1d3c40' },
        { kind: 'red', text: `${shards.red || 0}`, color: '#ffe4e6', stroke: '#1d3c40' },
        { kind: 'blue', text: `${shards.blue || 0}`, color: '#e0f2fe', stroke: '#1d3c40' },
        { kind: 'gold', text: `${shards.gold || 0}`, color: '#fef9c3', stroke: '#1d3c40' },
      ],
      cx,
      cardY + 56,
      { iconSz: 15, gap: 11, fontSize: 10.5 }
    );

    // Subtle poetic interaction hint floating gently just beneath the pool rim
    const hintAlpha = 0.62 + 0.25 * Math.sin(this.animTime * 2.1);
    ctx.save();
    ctx.globalAlpha = hintAlpha;
    drawOutlinedText(ctx, '轻触或滑动泉面 · 泛起星澜', cx, Math.min(cardY + cardH - 86, poolCy + poolRy + 32), {
      font: `800 10.5px ${FONT_STACK}`,
      fill: '#ecfeff',
      stroke: '#163d42',
      lineWidth: 2.2,
    });
    ctx.restore();

    // Interactive touch & drag zone over the arch & wishing pool (excludes top header & bottom button)
    const zoneY = cardY + 74;
    const zoneH = Math.max(120, cardH - 160);
    hits.addDrag(cardX + 8, zoneY, cardW - 16, zoneH, {
      onStart: (pt) => {
        wf.lastDragAt = this.animTime;
        wf.lastDragPt = { x: pt.x, y: pt.y };
        soundFX.playClick();
        this._spawnWellRipple(pt.x, pt.y, {
          color: '#b5f7ff',
          maxR: poolRx * 0.62,
          life: 1.1,
          lineWidth: 2.4,
          droplets: 9,
          attract: true,
        });
      },
      onMove: (pt) => {
        const last = wf.lastDragPt;
        const dist = last ? Math.hypot(pt.x - last.x, pt.y - last.y) : 99;
        if (this.animTime - wf.lastDragAt > 0.085 && dist > 10) {
          wf.lastDragAt = this.animTime;
          wf.lastDragPt = { x: pt.x, y: pt.y };
          this._spawnWellRipple(pt.x, pt.y, {
            color: Math.random() < 0.45 ? '#fef08a' : '#a5f3fc',
            maxR: poolRx * 0.34,
            life: 0.78,
            lineWidth: 1.6,
            droplets: 2,
            attract: true,
          });
        }
      },
      onEnd: () => {
        wf.lastDragPt = null;
      },
    });

    // 9. Bottom Sleek Flat-Cute Rounded Blessing Button resting on the mossy stone path
    const blessW = Math.min(238, cardW - 64);
    const blessH = 40;
    const blessX = Math.round(cx - blessW / 2);
    const blessY = cardY + cardH - 60;
    const isCasting = Boolean(wf.coin);

    this._drawCuteCandyPill(ctx, blessX, blessY, blessW, blessH, {
      tone: 'cyan',
      disabled: blessedToday && !isCasting,
    });
    if (isCasting) {
      drawOutlinedText(ctx, '星愿升腾中...', cx, blessY + blessH / 2 + 0.5, {
        font: `900 12.5px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#0b3c5d',
        lineWidth: 2.2,
      });
    } else if (blessedToday) {
      drawOutlinedText(ctx, '今日已祈福 · 明日重置', cx, blessY + blessH / 2 + 0.5, {
        font: `900 12px ${FONT_STACK}`,
        fill: '#f1f5f9',
        stroke: '#475569',
        lineWidth: 2.0,
      });
    } else {
      drawIconValueRow(
        ctx,
        [
          { prefix: '投泉祈福', kind: 'dust', text: '+18', color: '#fef08a', stroke: '#0b3c5d' },
          { kind: 'gold', text: '+3随机', color: '#fffbeb', stroke: '#0b3c5d' },
        ],
        cx,
        blessY + blessH / 2 + 0.5,
        { iconSz: 16, gap: 6, fontSize: 11.5 }
      );
    }

    hits.add(blessX, blessY - 2, blessW, blessH + 4, () => {
      if (isCasting) return;
      if (blessedToday) {
        soundFX.playClick();
        this._spawnWellRipple(poolCx, poolCy, {
          color: '#b5f7ff',
          maxR: poolRx * 0.72,
          life: 1.15,
          lineWidth: 2.2,
          droplets: 10,
          attract: true,
        });
        this.showToast('今日已祈福，明日再来！轻触泉面可泛起星澜');
        return;
      }
      this._startWellBlessRitual(cx, blessY + 8);
    });

    ctx.restore(); // end rounded card clip

    // Soft light rounded outer border matching Forge Sanctuary
    ctx.save();
    ctx.strokeStyle = '#7eeeff';
    ctx.globalAlpha = 0.28 + wf.bloom * 0.45;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.stroke();
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = '#e5c176';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.stroke();
    ctx.restore();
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

  _renderMapNodes(ctx, ox, oy, mapW, mapH, zoom, hits, viewW, viewH, safeTop = 0, safeBottom = 0, deferredOverlays = null) {
    const pushOverlay = (fn) => {
      if (Array.isArray(deferredOverlays)) {
        deferredOverlays.push(fn);
      } else {
        fn();
      }
    };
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
          pushOverlay(() => {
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
          pushOverlay(() => {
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
          pushOverlay(() => {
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
          });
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
          this._beginNodeEncounter(node);
        });
      }
    });
  }

  _renderMapHud(ctx, W, H, safeTop, safeBottom, hits, mapW, mapH, matrix) {
    const expLeft = Math.max(0, ALTAR_DAILY_EXPLORE_LIMIT - (this.save.altarExploreUsedToday || 0));
    this._topResOffset = 0;

    // Unified Homeland Top Bar (Avatar + Stamina / Coins / Gems / Tickets)
    const { topBarY, bottomY } = drawHomelandTopBar(ctx, W, safeTop, hits, this.save, {
      showStaminaCountdown: this.showStaminaCountdown,
      blockPopover: this.hasBlockingModal(),
      onSetStaminaCountdown: (val) => { this.showStaminaCountdown = val; },
      onToast: (msg) => this.showToast(msg),
      onTapCoin: () => {
        soundFX.playClick();
        this.showStaminaCountdown = false;
        this.showToast('当前金币 · 用于符文锻造、强化与家园升级');
      },
    });

    const aliveCount = this.mapNodes.filter((n) => !n.cleared).length;
    if (aliveCount < 3 && expLeft > 0 && !this.activeEncounter && !this.trialBoss && !this.activeStation) {
      const guideOpen = this._getGuideStep() > 0;
      const rfR = 16;
      const rfCx = W - 14 - rfR - 4;
      const rfCy = (guideOpen ? safeTop + 112 : bottomY + 10) + rfR * 0.65;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.6);
      drawAltarQMedallionBtn(ctx, getArt(GAME_IMAGES.altarBtnSearch), rfCx, rfCy, rfR, {
        pulse,
        accent: '#38bdf8',
        time: this.animTime,
        bob: Math.sin(this.animTime * 2.8) * 1.4,
        fallbackIcon: 'compass',
      });
      hits.add(rfCx - rfR - 10, rfCy - rfR - 10, rfR * 2 + 20, rfR * 2 + 20, () => {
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
  }

  _renderPowerGainBanner(ctx, W, safeTop) {
    const pg = this.powerGainBanner;
    if (!pg) return;
    const progress = 1 - pg.timer / pg.maxTimer;
    const alpha = progress < 0.14 ? progress / 0.14 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
    const guideOpen = this._getGuideStep() > 0 && !this.trialBoss && !this.activeEncounter;
    const y = safeTop + (guideOpen ? 106 : 58) - Math.min(1, progress * 6) * 2;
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
    let focusLmId = null;

    if (step === 1) {
      msg = '1/5 · 先点地图上的「符文铸炉」，亲手打造炎印符文！';
      if (this.activeStation === 'forge') {
        this.forgeColor = 'red';
        this._setGuideStep(2);
      } else {
        focusLmId = 'forge';
        arrowTarget = this._guideTargets.map_forge;
        arrowLabel = '点这里打开铸炉';
      }
    } else if (step === 2) {
      if (this.activeStation !== 'forge') {
        msg = '2/5 · 点地图上的「符文铸炉」，锻造第一枚炎印！';
        focusLmId = 'forge';
        arrowTarget = this._guideTargets.map_forge;
        arrowLabel = '打开符文铸炉';
      } else if (this.forgeHammering) {
        msg =
          this.forgeFx?.phase === 'infusing'
            ? '2/5 · 元素灌注中，准备敲击铁砧！'
            : `2/5 · 挥锤淬火 (${this.forgeHammering.strikes}/${this.forgeHammering.maxStrikes}) 完成锻造！`;
        arrowTarget = this._guideTargets.forge_strike;
        arrowLabel = '点击挥锤！';
      } else if (this.lastForgedRune) {
        this._setGuideStep(3);
      } else {
        msg = '2/5 · 已备齐火焰碎片！点击「开炉锻造」打造炎印';
        arrowTarget = this._guideTargets.forge_tier1;
        arrowLabel = '点此开炉！';
      }
    } else if (step === 3) {
      msg = '3/5 · 锻造完成！点地图上的「共鸣石坛」镶嵌符文';
      if (this.activeStation === 'forge' && this._guideTargets.forge_go_matrix) {
        arrowTarget = this._guideTargets.forge_go_matrix;
        arrowLabel = '点击去镶嵌！';
      } else if (this.activeStation !== 'matrix') {
        focusLmId = 'matrix';
        arrowTarget = this._guideTargets.map_matrix;
        arrowLabel = '打开共鸣石坛';
      }
    } else if (step === 4) {
      if (this.activeStation !== 'matrix') {
        msg = '4/5 · 点开地图上的「共鸣石坛」，把符文拖入星阵激活套装！';
        focusLmId = 'matrix';
        arrowTarget = this._guideTargets.map_matrix;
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
        msg = '5/5 · 点开地图上的「共鸣石坛」，升级符文让战力再飙升！';
        focusLmId = 'matrix';
        arrowTarget = this._guideTargets.map_matrix;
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

    // One-shot smooth camera focus onto the guided landmark on step/target change
    const focusKey = focusLmId ? `${step}_${focusLmId}` : `${step}_none`;
    if (focusKey !== this._lastGuideFocusKey) {
      this._lastGuideFocusKey = focusKey;
      if (focusLmId) {
        const targetLm = LANDMARKS.find((l) => l.id === focusLmId);
        if (targetLm) {
          this._focusCameraOn(targetLm.xPct, targetLm.yPct, targetLm.id === 'matrix' ? 0.9 : 0.88);
        }
      }
    }

    // Compact carved Guide Banner cleanly below Top HUD (or neatly above modal when in Forge/Matrix)
    const inMatrixModal = this.activeStation === 'matrix';
    const inForgeModal = this.activeStation === 'forge';
    const bx = inMatrixModal || inForgeModal ? 18 : 12;
    const by = inForgeModal ? safeTop + 10 : inMatrixModal ? safeTop + 56 : safeTop + 58;
    const bw = inMatrixModal || inForgeModal ? W - 36 : W - 24;
    const bh = inMatrixModal || inForgeModal ? 34 : 42;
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

    if (focusLmId) {
      hits.add(bx, by, skipX - bx - 4, bh, () => {
        const targetLm = LANDMARKS.find((l) => l.id === focusLmId);
        if (targetLm) {
          soundFX.playClick();
          this._focusCameraOn(targetLm.xPct, targetLm.yPct, targetLm.id === 'matrix' ? 0.9 : 0.88);
        }
      });
    }

    if (arrowTarget) {
      const cx = arrowTarget.x + arrowTarget.w / 2;
      const onScreen =
        cx >= 10 &&
        cx <= W - 10 &&
        arrowTarget.y + arrowTarget.h >= by + bh - 8 &&
        arrowTarget.y <= H - safeBottom - 8;
      if (onScreen) {
        const isTooHigh = arrowTarget.y < by + bh + 34;
        const tipY = isTooHigh ? arrowTarget.y + arrowTarget.h + 4 : arrowTarget.y - 4;
        arrowDir = isTooHigh ? 'up' : 'down';
        drawTutorialGuideArrow(ctx, cx, tipY, arrowLabel, this.animTime, {
          maxW: W,
          direction: arrowDir,
        });
      }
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
      { icon: 'gem', color: '#0f766e', text: '祈愿圣泉：每日投泉祈福，领粉尘与随机元素碎片' },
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
