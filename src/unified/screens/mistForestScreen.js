import {
  FOREST_POTIONS,
  GAME_IMAGES,
  MIST_POTION_MAX_LEVEL,
  MIST_RESEARCH_CONFIGS,
  MIST_RESEARCH_MAX_LEVEL,
  MIST_TREE_PERKS,
  NPCS,
  getMistNpcLevel,
  getMistPotionRefineCost,
  getMistPotionStats,
  getMistResearchUpgradeCost,
  getNpcMistAffinity,
} from '../data/gameData';
import { soundFX } from '../utils/sound';
import { spendBattleStamina } from '../utils/staminaSystem';
import {
  getHeroClassChibiImage,
  getImage,
  getMistCampPropCutout,
  getMistItemIcon,
  getMistMidTreesCutout,
  getMistParallaxFgCutout,
  getMistPotionIcon,
  getMistRoadArchCutout,
  getMistRoadPropIcon,
  getNpcHeadIcon,
  getNpcIcon,
  getSprite,
  getUiIcon,
  preloadAsset,
} from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  drawActivityActionButton,
  drawActivityHeaderPlaque,
  drawActivityHudBanner,
  drawActivityModalFrame,
  drawActivityPanel,
  drawCoverImage,
  drawOutlinedText,
  drawVectorIcon,
} from '../utils/canvasUi';

const DAILY_MIST_LIMIT = 4;
const DAILY_MIST_STAMINA_LIMIT = 2; // First 2 runs cost stamina, last 2 runs cost gems
const MIST_STAMINA_COST = 3;
const MIST_GEM_COST = 20;
const MAX_OFFLINE_SEC = 8 * 3600;
const FIRST_EVENT_DIST = 230; // Distance from camp to the first road encounter (was 100m)
const EVENT_GAP_MIN = 215; // Minimum distance between consecutive road encounters (was ~79m, avg 95m)
const EVENT_GAP_RANGE = 40; // Random extra meters per gap (215..255m, avg 235m)
const BOSS_GAP_DIST = 280; // Extra approach stretch before the Boss (was ~130m)
const ROAD_LENGTH = FIRST_EVENT_DIST + 6 * (EVENT_GAP_MIN + EVENT_GAP_RANGE / 2) + BOSS_GAP_DIST;
const PX_PER_METER = 2.65; // Single source of truth locking road background, props, monsters & dust puffs

// Road squad maps directly onto existing persistent save.mistNpcAssign fields (no schema break)
const ROAD_SQUAD_SLOTS = [
  { id: 'buddy', label: '前锋同伴', short: '前锋', desc: '领队贴身协战·高触发拾取', accent: '#fde047' },
  { id: 'camp', label: '斥候同伴', short: '斥候', desc: '沿途探路避险·火把+补给', accent: '#fb923c' },
  { id: 'tree', label: '支援同伴', short: '支援', desc: '解谜疗愈支援·样本+秘宝', accent: '#38bdf8' },
  { id: 'cauldron', label: '后勤炼金', short: '炼金', desc: '驻守坩埚提纯·双倍暴击', accent: '#4ade80' },
];

// Each NPC has a distinct scavenging probability & weighted item tendency on the horizontal road!
const NPC_LOOT_PROFILES = {
  npc_scout: {
    baseChance: 0.56,
    tag: '寻金斥候',
    table: [
      { key: 'coins', w: 40, min: 14, max: 32 },
      { key: 'moonleaf', w: 28, min: 1, max: 2 },
      { key: 'sample', w: 20, min: 1, max: 2 },
      { key: 'essence', w: 12, min: 1, max: 1 },
    ],
  },
  npc_forager: {
    baseChance: 0.62,
    tag: '灵草学徒',
    table: [
      { key: 'moonleaf', w: 45, min: 1, max: 3 },
      { key: 'sunspore', w: 32, min: 1, max: 2 },
      { key: 'abyssmoss', w: 13, min: 1, max: 1 },
      { key: 'lantern', w: 10, min: 1, max: 1 },
    ],
  },
  npc_cook: {
    baseChance: 0.54,
    tag: '暖炉炊事',
    table: [
      { key: 'lantern', w: 36, min: 1, max: 2 },
      { key: 'coins', w: 28, min: 12, max: 26 },
      { key: 'sunspore', w: 24, min: 1, max: 2 },
      { key: 'hp', w: 12, min: 1, max: 1 },
    ],
  },
  npc_tinker: {
    baseChance: 0.52,
    tag: '齿轮拾荒',
    table: [
      { key: 'sample', w: 44, min: 1, max: 2 },
      { key: 'coins', w: 34, min: 15, max: 35 },
      { key: 'sunspore', w: 14, min: 1, max: 2 },
      { key: 'essence', w: 8, min: 1, max: 1 },
    ],
  },
  npc_medic: {
    baseChance: 0.55,
    tag: '随行医护',
    table: [
      { key: 'hp', w: 30, min: 1, max: 1 },
      { key: 'moonleaf', w: 34, min: 1, max: 2 },
      { key: 'lantern', w: 20, min: 1, max: 1 },
      { key: 'essence', w: 16, min: 1, max: 1 },
    ],
  },
  npc_sentry: {
    baseChance: 0.50,
    tag: '悬赏狙手',
    table: [
      { key: 'tickets', w: 28, min: 1, max: 1 },
      { key: 'gems', w: 30, min: 1, max: 2 },
      { key: 'coins', w: 24, min: 18, max: 36 },
      { key: 'essence', w: 18, min: 1, max: 1 },
    ],
  },
  npc_diver: {
    baseChance: 0.54,
    tag: '沉船寻宝',
    table: [
      { key: 'coins', w: 38, min: 20, max: 45 },
      { key: 'abyssmoss', w: 26, min: 1, max: 2 },
      { key: 'sunspore', w: 24, min: 1, max: 2 },
      { key: 'gems', w: 12, min: 1, max: 2 },
    ],
  },
  npc_pearl: {
    baseChance: 0.56,
    tag: '鉴宝商贩',
    table: [
      { key: 'gems', w: 34, min: 1, max: 3 },
      { key: 'coins', w: 40, min: 25, max: 55 },
      { key: 'essence', w: 16, min: 1, max: 1 },
      { key: 'tickets', w: 10, min: 1, max: 1 },
    ],
  },
  npc_archaeologist: {
    baseChance: 0.58,
    tag: '古纹学者',
    table: [
      { key: 'sample', w: 42, min: 1, max: 3 },
      { key: 'essence', w: 26, min: 1, max: 2 },
      { key: 'abyssmoss', w: 20, min: 1, max: 2 },
      { key: 'moonleaf', w: 12, min: 1, max: 2 },
    ],
  },
  npc_guardian: {
    baseChance: 0.52,
    tag: '铁壁卫士',
    table: [
      { key: 'hp', w: 28, min: 1, max: 1 },
      { key: 'lantern', w: 32, min: 1, max: 1 },
      { key: 'essence', w: 24, min: 1, max: 2 },
      { key: 'coins', w: 16, min: 20, max: 40 },
    ],
  },
  npc_alchemist: {
    baseChance: 0.62,
    tag: '秘药炼金',
    table: [
      { key: 'essence', w: 34, min: 1, max: 2 },
      { key: 'abyssmoss', w: 30, min: 1, max: 2 },
      { key: 'sunspore', w: 22, min: 1, max: 3 },
      { key: 'gems', w: 14, min: 1, max: 2 },
    ],
  },
  npc_artisan: {
    baseChance: 0.56,
    tag: '神兵匠师',
    table: [
      { key: 'abyssmoss', w: 42, min: 1, max: 2 },
      { key: 'essence', w: 24, min: 1, max: 2 },
      { key: 'gems', w: 18, min: 1, max: 2 },
      { key: 'coins', w: 16, min: 25, max: 50 },
    ],
  },
  npc_oracle: {
    baseChance: 0.68,
    tag: '星海先知',
    table: [
      { key: 'gems', w: 30, min: 2, max: 4 },
      { key: 'essence', w: 32, min: 1, max: 2 },
      { key: 'sample', w: 24, min: 2, max: 3 },
      { key: 'hp', w: 14, min: 1, max: 1 },
    ],
  },
  npc_pharaoh: {
    baseChance: 0.66,
    tag: '黄金守秘',
    table: [
      { key: 'coins', w: 34, min: 35, max: 75 },
      { key: 'gems', w: 30, min: 2, max: 4 },
      { key: 'essence', w: 24, min: 1, max: 2 },
      { key: 'tickets', w: 12, min: 1, max: 1 },
    ],
  },
};

const LOOT_META = {
  moonleaf: { label: '月光草', color: '#86efac', mistIcon: 'moonleaf' },
  sunspore: { label: '荧光孢子', color: '#7dd3fc', mistIcon: 'sunspore' },
  abyssmoss: { label: '幽渊灵芝', color: '#d8b4fe', mistIcon: 'abyssmoss' },
  essence: { label: '林灵精华', color: '#fde047', mistIcon: 'essence' },
  sample: { label: '生态样本', color: '#67e8f9', vector: 'book' },
  coins: { label: '金币', color: '#facc15', uiIcon: 'res_coin' },
  gems: { label: '钻石', color: '#60a5fa', uiIcon: 'res_gem' },
  tickets: { label: '挑战券', color: '#f472b6', uiIcon: 'res_ticket' },
  hp: { label: '护体心盾', color: '#f87171', vector: 'shield' },
  lantern: { label: '行军火把', color: '#fdba74', vector: 'flame' },
};

const CAULDRON_CHAMBER_META = {
  thorns: {
    chamberKey: 'mistCauldronChamberEmerald',
    accent: '#4ade80',
    glow: 'rgba(74, 222, 128, 0.55)',
    rim: '#86efac',
    dark: '#052e16',
    title: '荆棘草庐',
    orbColor: '#22c55e',
    skillName: '荆棘震爆',
    skillDesc: '反震眩晕',
  },
  frenzy: {
    chamberKey: 'mistCauldronChamberAmber',
    accent: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.58)',
    rim: '#fde047',
    dark: '#431407',
    title: '琥珀火窟',
    orbColor: '#f59e0b',
    skillName: '狂热连斩',
    skillDesc: '疾风充能',
  },
  aegis: {
    chamberKey: 'mistCauldronChamberMoon',
    accent: '#38bdf8',
    glow: 'rgba(125, 211, 252, 0.58)',
    rim: '#e0f2fe',
    dark: '#082f49',
    title: '月辉圣龛',
    orbColor: '#38bdf8',
    skillName: '月光护盾',
    skillDesc: '回盾守御',
  },
  acid: {
    chamberKey: 'mistCauldronChamberViolet',
    accent: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.58)',
    rim: '#f3e8ff',
    dark: '#2e1065',
    title: '幽渊秘室',
    orbColor: '#a855f7',
    skillName: '强酸蚀甲',
    skillDesc: '破甲增伤',
  },
};

const FOREST_ANOMALIES = [
  {
    id: 'moon_tide',
    name: '月华潮汐',
    shortDesc: '草药与精华+35%',
    color: '#7dd3fc',
    tint: 'rgba(56, 189, 248, 0.08)',
    lootMult: 1.15,
    herbBonus: 0.35,
    chargeMult: 1.0,
    enemyIntervalMult: 1.0,
    wispInterval: 4.8,
  },
  {
    id: 'shadow_miasma',
    name: '暗影瘴气',
    shortDesc: '险境倍增 · 收益+40%',
    color: '#c084fc',
    tint: 'rgba(139, 92, 246, 0.10)',
    lootMult: 1.4,
    herbBonus: 0.15,
    chargeMult: 1.05,
    enemyIntervalMult: 0.86,
    wispInterval: 5.5,
  },
  {
    id: 'firefly_frenzy',
    name: '萤火狂欢',
    shortDesc: '合击充能×1.6',
    color: '#fde047',
    tint: 'rgba(250, 204, 21, 0.07)',
    lootMult: 1.1,
    herbBonus: 0.0,
    chargeMult: 1.6,
    enemyIntervalMult: 1.0,
    wispInterval: 4.2,
  },
  {
    id: 'ancient_blessing',
    name: '古树赐福',
    shortDesc: '护盾上限+1 · 火把+2',
    color: '#4ade80',
    tint: 'rgba(74, 222, 128, 0.07)',
    lootMult: 1.1,
    herbBonus: 0.15,
    chargeMult: 1.1,
    enemyIntervalMult: 1.05,
    wispInterval: 5.0,
  },
];

function getNpcLootProfile(npcId) {
  return NPC_LOOT_PROFILES[npcId] || NPC_LOOT_PROFILES.npc_scout;
}

function getTopLootText(npcId, count = 2) {
  const prof = getNpcLootProfile(npcId);
  return prof.table
    .slice()
    .sort((a, b) => b.w - a.w)
    .slice(0, count)
    .map((e) => `${LOOT_META[e.key]?.label || e.key}${e.w}%`)
    .join(' · ');
}

function getArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img) preloadAsset(path);
  return img;
}

function drawMistPanel(ctx, x, y, w, h, opts = {}) {
  const { radius = 16, shadow = true, ornate = true } = opts;
  if (ornate && h >= 180) {
    const mistModalSprite = getSprite('activity_modal_mist');
    if (!mistModalSprite) getArt(GAME_IMAGES.activityModalMist);
    drawActivityModalFrame(ctx, mistModalSprite, 'mist', x, y, w, h, { radius });
    return;
  }
  drawActivityPanel(ctx, 'mist', x, y, w, h, {
    radius,
    variant: 'light',
    borderWidth: 2,
    shadow,
  });
}

function drawParchmentCard(ctx, x, y, w, h, opts = {}) {
  const { radius = 10, fill = '#fbf4e2', border = '#c09c5a', active = false } = opts;
  ctx.save();
  ctx.fillStyle = active ? '#fef3c7' : fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = active ? '#d9a441' : border;
  ctx.lineWidth = active ? 2.2 : 1.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

function drawMistBanner(ctx, x, y, w, h, title, subtitle) {
  drawActivityHeaderPlaque(ctx, 'mist', x, y, w, h, { radius: 11, borderWidth: 1.8 });

  drawOutlinedText(ctx, title, x + 14, y + h * (subtitle ? 0.39 : 0.5), {
    font: `900 13.5px ${FONT_STACK}`,
    fill: '#fef3c7',
    stroke: '#1b1006',
    lineWidth: 2.8,
    align: 'left',
    maxWidth: w - 58,
  });
  if (subtitle) {
    drawOutlinedText(ctx, subtitle, x + 14, y + h * 0.74, {
      font: `700 9.5px ${FONT_STACK}`,
      fill: '#fde68a',
      stroke: '#1b1006',
      lineWidth: 2.1,
      align: 'left',
      maxWidth: w - 58,
    });
  }
}

function drawLootIcon(ctx, key, cx, cy, size) {
  const meta = LOOT_META[key];
  if (meta?.mistIcon) {
    const ic = getMistItemIcon(meta.mistIcon);
    if (ic) {
      ctx.drawImage(ic, cx - size / 2, cy - size / 2, size, size);
      return;
    }
  }
  if (meta?.uiIcon) {
    const ic = getUiIcon(meta.uiIcon);
    if (ic) {
      ctx.drawImage(ic, cx - size / 2, cy - size / 2, size, size);
      return;
    }
  }
  const vec = meta?.vector || (key === 'essence' ? 'gem' : 'star');
  drawVectorIcon(ctx, vec, cx, cy, size * 0.78, meta?.color || '#4ade80', 2.2);
}

function drawPotionIcon(ctx, potionId, cx, cy, size) {
  const icon = getMistPotionIcon(potionId);
  if (icon) {
    ctx.drawImage(icon, cx - size / 2, cy - size / 2, size, size);
    return;
  }
  drawVectorIcon(ctx, 'flask', cx, cy, size * 0.7, '#4ade80', 2);
}

function drawNpcAvatarCircle(ctx, npcId, cx, cy, r, ringColor = '#fde047') {
  const head = npcId ? getNpcHeadIcon(npcId) : null;
  const body = npcId && !head ? getNpcIcon(npcId) : null;
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  if (head || body) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
    ctx.clip();
    drawCoverImage(ctx, head || body, cx - r, cy - r, r * 2, r * 2, head ? 1.06 : 1.0);
    ctx.restore();
  } else {
    drawVectorIcon(ctx, 'users', cx, cy, r * 1.1, '#fde047', 1.8);
  }
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function getMistNpcAssign(save) {
  const a = save?.mistNpcAssign || {};
  return {
    camp: a.camp && a.camp in NPCS ? a.camp : null,
    tree: a.tree && a.tree in NPCS ? a.tree : null,
    cauldron: a.cauldron && a.cauldron in NPCS ? a.cauldron : null,
    buddy: a.buddy && a.buddy in NPCS ? a.buddy : null,
  };
}

function getRoadSquadIds(save) {
  const assign = getMistNpcAssign(save);
  const picked = [];
  ['buddy', 'camp', 'tree', 'cauldron'].forEach((slot) => {
    const id = assign[slot];
    if (id && !picked.includes(id) && picked.length < 3) picked.push(id);
  });
  return picked;
}

const ROAD_EVENT_DEFS = {
  monster: {
    kind: 'monster',
    title: '怪物伏击',
    short: '怪',
    badgeColor: '#fca5a5',
    npcCheck: ['npc_scout', 'npc_sentry', 'npc_guardian', 'npc_pharaoh'],
    npcLabel: '★哨卫突袭',
    desc: '一头躁动的迷雾魔物横拦在公路中央，低吼着露出獠牙！',
    options: [
      { id: 'fight', label: '迎面开战', costText: '即时战斗', rewardText: '战利品+精华+样本（有受伤风险）', type: 'fight' },
      { id: 'bribe', label: '丢饵绕行', costText: '火把-1', rewardText: '避开战斗，稳获金币+月光草', type: 'standard' },
      { id: 'npc', label: '★精准制敌', costText: '斥候/卫士', rewardText: '无伤直胜 · 精华+2 · 样本+2', type: 'npc' },
    ],
  },
  chest: {
    kind: 'chest',
    title: '神秘宝箱',
    short: '箱',
    badgeColor: '#fde047',
    npcCheck: ['npc_tinker', 'npc_artisan', 'npc_scout'],
    npcLabel: '★巧手开锁',
    desc: '路旁青苔下露出一口金光微闪的古老木箱，但锁扣旁隐约有细针……',
    options: [
      { id: 'force', label: '直接撬开', costText: '35%毒针', rewardText: '65%获钻石+3/金币+50 · 35%心盾-1', type: 'standard' },
      { id: 'careful', label: '火烤排雷', costText: '火把-1', rewardText: '100%安全获样本+2 · 孢子+2', type: 'standard' },
      { id: 'npc', label: '★巧手开锁', costText: '工匠/斥候', rewardText: '100%暴击 双倍宝石+样本+精华!', type: 'npc' },
    ],
  },
  rescue: {
    kind: 'rescue',
    title: '藤笼求救',
    short: '救',
    badgeColor: '#4ade80',
    npcCheck: ['npc_medic', 'npc_oracle', 'npc_forager', 'npc_pharaoh'],
    npcLabel: '★温柔施救',
    desc: '藤蔓吊笼里的小森灵正挥手呼救：“救救我，怪物快回来了！”',
    options: [
      { id: 'save', label: '劈笼救人', costText: '35%擦伤', rewardText: '获精华+3 · 样本+3 · 钻石+2', type: 'standard' },
      { id: 'supply', label: '投喂补给', costText: '火把-1', rewardText: '平安获月光草+3 · 拾取率+15%', type: 'standard' },
      { id: 'skip', label: '捡袋离开', costText: '士气-1', rewardText: '金币+30，但战利品倍率-10%', type: 'standard' },
      { id: 'npc', label: '★温柔施救', costText: '医护/先知', rewardText: '零损耗 · 精华+3 · 心盾+1 · 钻+3', type: 'npc' },
    ],
  },
  merchant: {
    kind: 'merchant',
    title: '迷途星商',
    short: '商',
    badgeColor: '#fb923c',
    npcCheck: ['npc_pearl', 'npc_pharaoh', 'npc_alchemist'],
    npcLabel: '★行商砍价',
    desc: '背着满包卷轴与药瓶的旅商挥动风灯：“路过的朋友，来做笔交易吗？”',
    options: [
      { id: 'buy', label: '换取精华', costText: '金币-35', rewardText: '林灵精华+3 · 生态样本+2', type: 'standard' },
      { id: 'mystery', label: '盲盒赌宝', costText: '50%风险', rewardText: '胜获钻石+4 & 精华+2 / 败失20金', type: 'standard' },
      { id: 'trade_light', label: '分火换药', costText: '火把-1', rewardText: '月光草+2 · 荧光孢子+2', type: 'standard' },
      { id: 'npc', label: '★老友赊账', costText: '贝拉/阿努', rewardText: '免耗直领 精华+2 · 钻石+3!', type: 'npc' },
    ],
  },
  shrine: {
    kind: 'shrine',
    title: '古树神龛',
    short: '碑',
    badgeColor: '#38bdf8',
    npcCheck: ['npc_archaeologist', 'npc_oracle'],
    npcLabel: '★破译古纹',
    desc: '石台上的青色符石轻轻悬浮鸣响，似乎能赐予力量，也藏着试炼……',
    options: [
      { id: 'oath', label: '献盾祈福', costText: '心盾-1', rewardText: '全队伤害+1 · 总战利品+30%', type: 'standard' },
      { id: 'pray', label: '静心共鸣', costText: '无消耗', rewardText: '生态样本+3 · 同伴拾取率+15%', type: 'standard' },
      { id: 'steal', label: '强取符石', costText: '45%反噬', rewardText: '成获精华+4 / 败心盾-1', type: 'standard' },
      { id: 'npc', label: '★破译古纹', costText: '沙罗/汐月', rewardText: '无伤直得 精华+3 · 样本+4!', type: 'npc' },
    ],
  },
  mushroom: {
    kind: 'mushroom',
    title: '毒菇瘴林',
    short: '菇',
    badgeColor: '#c084fc',
    npcCheck: ['npc_alchemist', 'npc_forager', 'npc_cook'],
    npcLabel: '★解毒提纯',
    desc: '硕大的紫蓝荧光蘑菇挡在路中，空气里弥漫着甜香又眩晕的孢雾！',
    options: [
      { id: 'rush', label: '屏息冲刺', costText: '45%中毒', rewardText: '获灵芝+2 & 孢子+3 / 中毒心盾-1', type: 'standard' },
      { id: 'burn', label: '火把驱散', costText: '火把-1', rewardText: '稳妥获孢子+2 · 样本+2', type: 'standard' },
      { id: 'npc', label: '★解毒提纯', costText: '炼金/学徒', rewardText: '零损耗 精华+2 · 灵芝+2 · 孢子+3', type: 'npc' },
    ],
  },
  campfire: {
    kind: 'campfire',
    title: '暖意篝火',
    short: '火',
    badgeColor: '#fb923c',
    npcCheck: ['npc_cook', 'npc_medic'],
    npcLabel: '★秘制盛宴',
    desc: '前人留下的篝火石圈仍在噼啪燃烧，铁锅里飘出温暖的浓汤香气。',
    options: [
      { id: 'rest', label: '安营小憩', costText: '无消耗', rewardText: '护体心盾+1 · 火把+3', type: 'standard' },
      { id: 'feast', label: '烤肉鼓舞', costText: '金币-20', rewardText: '伤害+1 · 同伴拾取率+20%', type: 'standard' },
      { id: 'npc', label: '★秘制盛宴', costText: '胖虎/雪梨', rewardText: '心盾回满 · 火把+3 · 拾取率+25%', type: 'npc' },
    ],
  },
  well: {
    kind: 'well',
    title: '许愿古泉',
    short: '泉',
    badgeColor: '#22d3ee',
    npcCheck: ['npc_diver', 'npc_oracle', 'npc_alchemist'],
    npcLabel: '★灵泉汲取',
    desc: '清澈见底的古石井泛着星光波纹，井底闪烁着历代旅人投下的硬币。',
    options: [
      { id: 'toss', label: '投币许愿', costText: '金币-20', rewardText: '60%获钻石+4 & 精华+2', type: 'standard' },
      { id: 'drink', label: '畅饮井水', costText: '35%微眩', rewardText: '65%心盾+1 & 火把+2 / 眩晕-1火', type: 'standard' },
      { id: 'npc', label: '★灵泉汲取', costText: '潜手/先知', rewardText: '精华+3 · 钻石+2 · 心盾+1!', type: 'npc' },
    ],
  },
  signpost: {
    kind: 'signpost',
    title: '林间岔路',
    short: '路',
    badgeColor: '#fde047',
    npcCheck: ['npc_scout', 'npc_archaeologist'],
    npcLabel: '★识破捷径',
    desc: '十字木牌挂着摇晃的风灯：左路幽暗阴森，右路阳光斑驳洒满野花。',
    options: [
      { id: 'dark', label: '走幽暗险径', costText: '风险↑', rewardText: '总战利品+30%，获精华+2', type: 'standard' },
      { id: 'sunny', label: '走阳光大道', costText: '无消耗', rewardText: '火把+2 · 同伴立刻搜刮 1 次！', type: 'standard' },
      { id: 'npc', label: '★老练抄近', costText: '斥候/学者', rewardText: '战利品+30% · 火把+2 · 全员搜刮!', type: 'npc' },
    ],
  },
  boss: {
    kind: 'boss',
    title: '迷雾守林灵',
    short: '王',
    badgeColor: '#fbbf24',
    npcCheck: [],
    desc: '古林深处的木面守林灵现身挡住去路，准备好迎战关底首领吧！',
    options: [],
  },
};

class MistForestScreen {
  constructor(save, onUpdateSave, onExitToHomeland) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onExitToHomeland = onExitToHomeland;
    this.animTime = 0;
    this.toastMsg = null;
    this.toastTimer = 0;

    // Bottom drawers: null | 'tree' | 'cauldron' | 'npc'
    this.activeDrawer = null;
    this.treeSubTab = 'research';
    this.npcSubTab = 'assign';
    this.selectedPotionId = 'thorns';
    this.selectedNpcSlot = 'buddy';
    this.brewing = null;
    this.cauldronPrevPotionId = 'thorns';
    this.cauldronFade = 1;
    this.cauldronFx = {
      flash: 0,
      flashColor: '#4ade80',
      shake: 0,
      revealTimer: 0,
      revealBadge: '',
      revealCrit: false,
      ambients: Array.from({ length: 24 }, (_, i) => ({
        nx: Math.random(),
        ny: 0.12 + Math.random() * 0.72,
        vy: 0.04 + Math.random() * 0.06,
        size: 2 + Math.random() * 3.4,
        phase: i * 0.85,
        alpha: 0.35 + Math.random() * 0.45,
      })),
      bursts: [],
    };
    this.treeScroll = { offset: 0, maxScroll: 0 };
    this.npcScroll = { offset: 0, maxScroll: 0 };
    this.npcTrayScroll = { offset: 0, maxScroll: 0 };
    this.draggingNpc = null;
    this.campPopAnim = {};
    this.lastNpcTrayBottom = 260;

    // Side-scrolling horizontal road state
    this.roadScrollX = 0;
    this.marchSpeed = 1; // 1 | 2
    this.run = null; // Active horizontal road-trip expedition!
    this.activeEvent = null; // Current choice event halted on road
    this.activeBattle = null; // Live on-road skirmish / boss duel
    this.riskChoice = null; // Push-your-luck after beating Boss!
    this.expeditionResult = null;
    this.roadWisps = []; // Interactive drifting collectible forest wisps during marching
    this.wispSpawnTimer = 4.2;
    this.wispStreak = 0;
    this.ambientFireflies = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random(),
      y: 0.12 + Math.random() * 0.68,
      spd: 0.015 + Math.random() * 0.025,
      phase: i * 1.1,
    }));
    // Near out-of-focus foreground bokeh pollen drifting faster across the lens
    this.fgBokehOrbs = Array.from({ length: 12 }, (_, i) => ({
      seedX: (i / 12) * 1.15 + Math.random() * 0.08,
      yFrac: 0.12 + Math.random() * 0.82,
      r: 4 + (i % 4) * 2.6,
      cyan: i % 2 === 0,
      phase: i * 0.95,
    }));

    // Floating pickups/damage, dust puffs & flying loot-to-HUD-icon VFX
    this.roadFloaters = [];
    this.dustPuffs = [];
    this.npcPopups = {}; // npcId -> { timer, maxTimer, itemKey, text }
    this.flyingLoots = []; // { key, amt, startX, startY, ctrlX, ctrlY, delay, t, dur, size }
    this.hudIconTargets = {}; // lootKey -> { x, y }
    this.hudIconPulses = {}; // lootKey -> { timer, maxTimer, delta }
    this.hudSparks = []; // { x, y, vx, vy, color, life, maxLife, r }
    this.lootBanners = []; // [{ id, key, amt, whoLabel, npcId, sourceType, timer, maxTimer }]
    this.lastGroundY = 600;
    this.lastTopBarBottom = 64;
    this.lootSeq = 0;
    this.combatFormationT = 0; // 0 = road march line, 1 = spread RPG battle stance
    this.regroupTimer = 0; // brief post-battle regroup pause before squad marches again
    this.battleVfx = []; // slashes, bolts, shockwaves, shield ripples & sparks

    this.viewportW = 390;
    this.viewportH = 780;

    // Preload all illustrated Mist Forest assets
    getArt(GAME_IMAGES.mistRoadBg);
    getArt(GAME_IMAGES.mistMidTrees);
    getArt(GAME_IMAGES.mistParallaxFar);
    getArt(GAME_IMAGES.mistParallaxFgBot);
    getArt(GAME_IMAGES.mistParallaxFgTop);
    getArt(GAME_IMAGES.mistSpiritGuide);
    getArt(GAME_IMAGES.mistRoadEventsSheet);
    getArt(GAME_IMAGES.mistRoadHazardsSheet);
    getArt(GAME_IMAGES.mistCauldronChamberEmerald);
    getArt(GAME_IMAGES.mistCauldronChamberAmber);
    getArt(GAME_IMAGES.mistCauldronChamberMoon);
    getArt(GAME_IMAGES.mistCauldronChamberViolet);
    getArt(GAME_IMAGES.mistAlchemyCauldronHero);
    getArt(GAME_IMAGES.activityModalMist);
    getArt(GAME_IMAGES.activityHudMist);
    preloadAsset('assets/sprites/monster_forest.png');
    preloadAsset('assets/sprites/monster_forest_wasp.png');
    preloadAsset('assets/sprites/monster_forest_beetle.png');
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
    // Keep camp live & interactive beneath the top NPC tray so players can drag NPCs straight onto camp seats!
    const drawerBlocking = this.activeDrawer && this.activeDrawer !== 'npc';
    return Boolean(drawerBlocking || this.brewing || this.riskChoice || this.expeditionResult);
  }

  handleBack() {
    if (this.activeBattle || this.activeEvent || this.riskChoice) return true;
    if (this.expeditionResult) {
      this.expeditionResult = null;
      return true;
    }
    if (this.brewing) {
      this.brewing = null;
      return true;
    }
    if (this.activeDrawer) {
      this.activeDrawer = null;
      this.draggingNpc = null;
      return true;
    }
    if (this.run) {
      this._finishRun(true, '已安全撤离，沿途所有收获全额入袋！', false);
      return true;
    }
    return false;
  }

  _getUnlockedChapters() {
    const maxStage = this.save?.maxUnlockedStage || 1;
    const list = ['map2'];
    if (maxStage >= 11) list.push('map3');
    if (maxStage >= 16) list.push('map4');
    if (maxStage >= 21) list.push('map5');
    if (maxStage >= 26) list.push('map6');
    return list;
  }

  _getBloomYieldMult() {
    const lv = Math.max(0, Math.min(10, Number(this.save?.mistTreePerks?.bloom || 0)));
    return 1 + lv * 0.1;
  }

  _getRunLootMult() {
    if (!this.run) return 1;
    const anomMult = this.run.anomaly?.lootMult || 1;
    return (1 + (this.run.depth - 1) * 0.25) * this.run.lootMult * anomMult * this._getBloomYieldMult();
  }

  _pushLog(text, color = '#3b2410', iconKey = null) {
    if (!this.run) return;
    this.run.logs.unshift({ text, color, iconKey, t: Math.round(this.run.dist) });
    if (this.run.logs.length > 18) this.run.logs.pop();
  }

  _addFloater(xFrac, yFrac, text, color = '#fde047', itemKey = null) {
    this.roadFloaters.push({ xFrac, yFrac, text, color, itemKey, life: 1.45, maxLife: 1.45 });
  }

  _getLootTarget(key) {
    const t = this.hudIconTargets[key];
    if (t) return t;
    // Fallback toward top bar area if rendered for first time
    const W = this.viewportW || 390;
    const fallbacks = {
      moonleaf: { x: 112, y: 24 },
      sunspore: { x: 180, y: 24 },
      abyssmoss: { x: 248, y: 24 },
      essence: { x: 316, y: 24 },
      coins: { x: 112, y: 46 },
      gems: { x: 180, y: 46 },
      sample: { x: 248, y: 46 },
      tickets: { x: 316, y: 46 },
      hp: { x: 38, y: 108 },
      lantern: { x: 96, y: 108 },
    };
    return fallbacks[key] || { x: W * 0.5, y: 28 };
  }

  _spawnHudSparks(x, y, color = '#fde047', count = 6) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 28 + Math.random() * 44;
      this.hudSparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        life: 0.36 + Math.random() * 0.16,
        maxLife: 0.52,
        r: 1.8 + Math.random() * 1.6,
      });
    }
  }

  _spawnLootFeedback(key, amt, sourceInfo = {}) {
    const W = this.viewportW || 390;
    const groundY = this.lastGroundY || 600;
    const meta = LOOT_META[key] || { label: key, color: '#fde047' };
    const xFrac = typeof sourceInfo.xFrac === 'number' ? sourceInfo.xFrac : sourceInfo.npcId ? 0.3 : 0.42;
    const startX = xFrac * W;
    const startY = groundY - (sourceInfo.yOffset ?? 68);
    const target = this._getLootTarget(key);

    // 1. Spawn 1-3 staggered flying item icons arcing up to the matching top HUD icon
    const iconCount = amt >= 20 ? 3 : amt >= 3 ? 2 : 1;
    const baseDelay = Number(sourceInfo.delay || 0);
    for (let i = 0; i < iconCount; i++) {
      const spreadX = (i - (iconCount - 1) / 2) * 18;
      const sx = startX + spreadX;
      const sy = startY + (i % 2) * -8;
      const midX = (sx + target.x) * 0.5 + (sx < target.x ? -28 : 28) + spreadX * 0.9;
      const midY = Math.min(sy, target.y) - 42 - i * 16;
      this.flyingLoots.push({
        key,
        amt: i === iconCount - 1 ? amt : 0, // Apply pulse bump with final arriving icon
        startX: sx,
        startY: sy,
        ctrlX: midX,
        ctrlY: Math.max(20, midY),
        delay: baseDelay + i * 0.085,
        t: 0,
        dur: 0.62 + i * 0.05,
        size: key === 'coins' ? 18 : 21,
      });
    }

    // 2. Attribution banner chip ("WHO obtained WHAT") — auto-fading, no prose log!
    const whoLabel = sourceInfo.label || (sourceInfo.npcId ? NPCS[sourceInfo.npcId]?.name : '领队') || '小队';
    const mergeMatch = this.lootBanners.find(
      (b) => b.key === key && b.whoLabel === whoLabel && b.npcId === (sourceInfo.npcId || null) && b.timer > b.maxTimer - 0.65
    );
    if (mergeMatch) {
      mergeMatch.amt += amt;
      mergeMatch.timer = mergeMatch.maxTimer;
    } else {
      this.lootSeq += 1;
      this.lootBanners.unshift({
        id: this.lootSeq,
        key,
        amt,
        whoLabel,
        npcId: sourceInfo.npcId || null,
        sourceType: sourceInfo.sourceType || (sourceInfo.npcId ? 'npc' : 'hero'),
        timer: 2.6,
        maxTimer: 2.6,
      });
      if (this.lootBanners.length > 3) this.lootBanners.pop();
    }

    // 3. Highlight NPC overhead if an NPC obtained it
    if (sourceInfo.npcId) {
      this.npcPopups[sourceInfo.npcId] = {
        timer: 1.7,
        maxTimer: 1.7,
        itemKey: key,
        text: `${meta.label} +${amt}`,
      };
    }

    // 4. Crisp world floater directly above the source character / prop
    if (!sourceInfo.skipFloater) {
      this._addFloater(xFrac, sourceInfo.floatYFrac ?? 0.44, `+${amt} ${meta.label}`, meta.color || '#fde047', key);
    }
  }

  _grantRunLoot(key, rawAmt, sourceName = '', sourceInfo = null) {
    const run = this.run;
    if (!run || rawAmt <= 0) return 0;
    let amt = Math.max(1, Math.round(rawAmt));
    const meta = LOOT_META[key];
    if (key === 'moonleaf' || key === 'sunspore' || key === 'abyssmoss') {
      run.bag.herbs[key] = (run.bag.herbs[key] || 0) + amt;
    } else if (key === 'essence') {
      run.bag.essence = (run.bag.essence || 0) + amt;
    } else if (key === 'sample') {
      const ch = this._getUnlockedChapters();
      const sk = ch[ch.length - 1] || 'map2';
      run.bag.samples[sk] = (run.bag.samples[sk] || 0) + amt;
    } else if (key === 'coins') {
      run.bag.coins = (run.bag.coins || 0) + amt;
    } else if (key === 'gems') {
      run.bag.gems = (run.bag.gems || 0) + amt;
    } else if (key === 'tickets') {
      run.bag.tickets = (run.bag.tickets || 0) + amt;
    } else if (key === 'hp') {
      run.hp = Math.min(run.maxHp, run.hp + amt);
    } else if (key === 'lantern') {
      run.lantern = Math.min(run.maxLantern, run.lantern + amt);
    }

    const inferredLabel = sourceInfo?.label || (sourceName ? sourceName.replace(/捡到$/, '').slice(0, 6) : '领队');
    const resolvedSource = {
      label: inferredLabel,
      npcId: sourceInfo?.npcId || null,
      sourceType: sourceInfo?.sourceType || (sourceInfo?.npcId ? 'npc' : 'hero'),
      xFrac: typeof sourceInfo?.xFrac === 'number' ? sourceInfo.xFrac : 0.42,
      yOffset: sourceInfo?.yOffset,
      floatYFrac: sourceInfo?.floatYFrac,
      delay: sourceInfo?.delay || 0,
      skipFloater: Boolean(sourceInfo?.skipFloater),
    };
    this._spawnLootFeedback(key, amt, resolvedSource);

    if (sourceName) {
      this._pushLog(`${sourceName}：${meta?.label || key} +${amt}`, '#14532d', key);
    }
    return amt;
  }

  _triggerNpcScavenge(forceAll = false) {
    const run = this.run;
    if (!run || run.squadIds.length === 0) return;
    let triggerIdx = 0;
    run.squadIds.forEach((npcId, idx) => {
      const prof = getNpcLootProfile(npcId);
      const npc = NPCS[npcId];
      const npcLv = getMistNpcLevel(this.save?.mistNpcExp?.[npcId] || 0).lv;
      const chance = Math.min(0.95, prof.baseChance + (npcLv - 1) * 0.03 + run.pickupBonus);
      if (!forceAll && Math.random() > chance) return;

      // Weighted random pick from this NPC's personal item tendency table
      const totalW = prof.table.reduce((s, e) => s + e.w, 0);
      let roll = Math.random() * totalW;
      let picked = prof.table[0];
      for (const e of prof.table) {
        roll -= e.w;
        if (roll <= 0) {
          picked = e;
          break;
        }
      }
      const baseQty = picked.min + Math.floor(Math.random() * (picked.max - picked.min + 1));
      const lvScale = picked.key === 'coins' ? 1 + (npcLv - 1) * 0.12 + (run.depth - 1) * 0.15 : 1 + Math.floor((npcLv - 1) / 4) * 0.35;
      const qty = Math.max(1, Math.round(baseQty * lvScale));
      const xFrac = Math.max(0.08, 0.3 - idx * 0.105);
      this._grantRunLoot(picked.key, qty, `${npc?.name || '同伴'}捡到`, {
        npcId,
        label: npc?.name || '同伴',
        sourceType: 'npc',
        xFrac,
        yOffset: 62,
        floatYFrac: 0.48 - idx * 0.03,
        delay: triggerIdx * 0.14,
      });
      triggerIdx += 1;
      soundFX.playClick();
    });
  }

  _startRoadTrip() {
    const used = this.save.mistDailyFreeUsed || 0;
    if (used >= DAILY_MIST_LIMIT) {
      this.showToast(`今日远征次数已满 (${used}/${DAILY_MIST_LIMIT})，明日刷新！`);
      return;
    }
    const needStamina = used < DAILY_MIST_STAMINA_LIMIT ? MIST_STAMINA_COST : 0;
    const needGems = used >= DAILY_MIST_STAMINA_LIMIT ? MIST_GEM_COST : 0;
    if (needStamina > 0 && (this.save.stamina || 0) < needStamina) {
      this.showToast(`第 ${used + 1} 次冒险需要 ${needStamina} 点体力！`);
      return;
    }
    if (needGems > 0 && (this.save.gems || 0) < needGems) {
      this.showToast(`第 ${used + 1} 次冒险需要 ${needGems} 钻石！`);
      return;
    }
    const depthMax = Math.max(1, Number(this.save.mistDepthUnlocked || 1));
    const depth = Math.max(1, Math.min(depthMax, Number(this.save.mistDepthSelected || 1)));
    const squadIds = getRoadSquadIds(this.save);
    const assign = getMistNpcAssign(this.save);
    const campBonus = assign.camp ? Math.round(getNpcMistAffinity(assign.camp, 'camp').affinityMult * 2) : 0;
    const maxLantern = 8 + Math.min(4, Math.floor(depth / 2)) + campBonus;

    // Build an exciting 7-event + Boss horizontal road sequence!
    const pool = ['chest', 'rescue', 'monster', 'merchant', 'shrine', 'mushroom', 'campfire', 'well', 'signpost'];
    const events = [];
    const mandatory = ['monster', 'chest', 'rescue'];
    const extras = pool.filter((k) => !mandatory.includes(k)).sort(() => Math.random() - 0.5).slice(0, 4);
    const chosen = [...mandatory, ...extras].sort(() => Math.random() - 0.5);
    const mobKeys = ['monster_forest', 'monster_forest_wasp', 'monster_forest_beetle'];

    // Roll a unique Forest Anomaly for this expedition so every run looks & plays differently!
    const anomaly = FOREST_ANOMALIES[Math.floor(Math.random() * FOREST_ANOMALIES.length)];
    const hiddenCount = anomaly.id === 'shadow_miasma' ? 3 : 2;
    const hiddenIndices = new Set(
      [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, hiddenCount)
    );

    let cursor = FIRST_EVENT_DIST + Math.round(Math.random() * 20);
    chosen.forEach((kind, i) => {
      if (i > 0) {
        cursor += EVENT_GAP_MIN + Math.round(Math.random() * EVENT_GAP_RANGE);
      }
      const isHidden = hiddenIndices.has(i);
      const rareTwist = isHidden && Math.random() < 0.35 ? (kind === 'monster' ? 'elite' : 'treasure') : null;
      events.push({
        id: `ev_${i}`,
        kind,
        dist: cursor,
        spriteKey: kind === 'monster' ? mobKeys[i % mobKeys.length] : kind,
        triggered: false,
        resolved: false,
        hidden: isHidden,
        revealed: !isHidden,
        rareTwist,
      });
    });
    const bossDist = cursor + BOSS_GAP_DIST;
    events.push({
      id: 'ev_boss',
      kind: 'boss',
      dist: bossDist,
      spriteKey: 'mist_boss_wisp',
      triggered: false,
      resolved: false,
      hidden: false,
      revealed: true,
    });

    this.onUpdateSave((prev) => {
      const next = needStamina > 0 ? spendBattleStamina(prev, needStamina) : { ...prev };
      if (needGems > 0) {
        next.gems = Math.max(0, (Number.isFinite(Number(prev.gems)) ? Number(prev.gems) : 0) - needGems);
      }
      next.mistDailyFreeUsed = (prev.mistDailyFreeUsed || 0) + 1;
      return next;
    });

    // Capture exact current camp coordinates so departure is a seamless single-take camera shot (no jump/refresh!)
    const W = this.viewportW || 390;
    const groundY = this.lastGroundY || 600;
    const seatMap = this._getCampSeatMap(this.save);
    const campSeats = this._getCampSeats(W, groundY);
    const npcStartPos = {};
    squadIds.forEach((npcId) => {
      const seatEntry = Object.entries(seatMap).find(([, entry]) => entry.npcId === npcId);
      const seat = seatEntry ? campSeats.find((s) => s.slot === seatEntry[0]) : null;
      npcStartPos[npcId] = seat ? { x: seat.x, y: seat.y } : { x: W * 0.28, y: groundY };
    });
    const emptySeatPos = campSeats
      .filter((s) => !seatMap[s.slot]?.npcId)
      .map((s) => ({ x: s.x, y: s.y }));

    this.activeDrawer = null;
    this.draggingNpc = null;
    this.activeEvent = null;
    this.activeBattle = null;
    this.riskChoice = null;
    this.expeditionResult = null;
    this.roadFloaters = [];
    this.npcPopups = {};
    this.flyingLoots = [];
    this.hudIconPulses = {};
    this.hudSparks = [];
    this.lootBanners = [];
    this.roadWisps = [];
    this.wispSpawnTimer = 2.8;
    this.wispStreak = 0;

    const bonusHp = anomaly.id === 'ancient_blessing' ? 1 : 0;
    const bonusLantern = anomaly.id === 'ancient_blessing' ? 2 : 0;
    const startHp = 3 + bonusHp;
    const startLantern = maxLantern + bonusLantern;

    this.run = {
      depth,
      anomaly,
      dist: 0,
      length: bossDist,
      startScrollX: this.roadScrollX,
      departT: 0,
      departFrom: {
        hero: { x: W * 0.34, y: groundY + 11 },
        spirit: { x: W * 0.16, y: groundY - 24 },
        caul: { x: W * 0.50, y: groundY + 6 },
        npcs: npcStartPos,
        emptySeats: emptySeatPos,
        deployedCount: Object.values(seatMap).filter((s) => Boolean(s.npcId)).length,
      },
      squadIds,
      lantern: startLantern,
      maxLantern: startLantern,
      hp: startHp,
      maxHp: startHp,
      atkBonus: 0,
      lootMult: 1,
      pickupBonus: anomaly.herbBonus || 0,
      scavengeTimer: 2.6,
      events,
      bossDefeated: false,
      bag: {
        herbs: { moonleaf: 0, sunspore: 0, abyssmoss: 0 },
        samples: { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 },
        essence: 0,
        coins: 0,
        gems: 0,
        tickets: 0,
      },
      logs: [{ text: `今日天象「${anomaly.name}」· ${anomaly.shortDesc}`, color: '#14532d', t: 0 }],
    };
    this.showToast(`迷雾天象「${anomaly.name}」· ${anomaly.shortDesc}`);
    soundFX.playUpgrade?.() || soundFX.playClick();
  }

  _getMatchingNpcForEvent(evDef) {
    if (!this.run || !evDef.npcCheck || evDef.npcCheck.length === 0) return null;
    return this.run.squadIds.find((id) => evDef.npcCheck.includes(id)) || null;
  }

  _resolveEventChoice(opt) {
    const run = this.run;
    const ev = this.activeEvent;
    if (!run || !ev) return;
    const def = ROAD_EVENT_DEFS[ev.kind];
    const mult = this._getRunLootMult();
    const matchedNpc = this._getMatchingNpcForEvent(def);
    const matchedIdx = matchedNpc ? run.squadIds.indexOf(matchedNpc) : -1;
    const npcXFrac = matchedIdx >= 0 ? Math.max(0.08, 0.3 - matchedIdx * 0.105) : 0.42;
    let grantSeq = 0;
    const propSrc = (label) => ({
      label: label || def.title,
      sourceType: 'prop',
      xFrac: 0.72,
      yOffset: ev.kind === 'rescue' ? 105 : 70,
      floatYFrac: 0.46 - (grantSeq % 3) * 0.08,
      delay: (grantSeq++) * 0.11,
    });
    const npcSrc = (label) => ({
      npcId: matchedNpc,
      label: matchedNpc ? (NPCS[matchedNpc]?.name || label) : '领队',
      sourceType: matchedNpc ? 'npc' : 'hero',
      xFrac: npcXFrac,
      yOffset: 66,
      floatYFrac: 0.48 - (grantSeq % 3) * 0.08,
      delay: (grantSeq++) * 0.11,
    });
    const heroSrc = (label) => ({
      label: label || '领队',
      sourceType: 'hero',
      xFrac: 0.42,
      yOffset: 70,
      floatYFrac: 0.46 - (grantSeq % 3) * 0.08,
      delay: (grantSeq++) * 0.11,
    });

    if (opt.type === 'fight') {
      // Launch snappy on-road skirmish!
      this.activeEvent = null;
      this._startOnRoadBattle(ev, false, false);
      return;
    }

    ev.resolved = true;
    this.activeEvent = null;

    const failHp = (msg) => {
      run.hp = Math.max(0, run.hp - 1);
      this._pushLog(msg, '#b91c1c', 'hp');
      this._addFloater(0.42, 0.38, '心盾 -1', '#fca5a5', 'hp');
      soundFX.playDamage?.() || soundFX.playClick();
    };

    if (ev.kind === 'monster') {
      if (opt.id === 'bribe') {
        run.lantern = Math.max(0, run.lantern - 1);
        this._grantRunLoot('coins', Math.round(24 * mult), '绕行拾获', heroSrc('领队绕行'));
        this._grantRunLoot('moonleaf', 1, '沿途顺手', heroSrc('领队顺手'));
      } else {
        this._grantRunLoot('essence', 2, `${NPCS[matchedNpc]?.name || '同伴'}制敌`, npcSrc('同伴制敌'));
        this._grantRunLoot('sample', Math.max(2, Math.round(2 * mult)), '战斗情报', npcSrc('同伴制敌'));
        this._grantRunLoot('coins', Math.round(32 * mult), '战利品', npcSrc('同伴制敌'));
      }
    } else if (ev.kind === 'chest') {
      if (opt.id === 'force') {
        if (Math.random() < 0.65) {
          this._grantRunLoot('gems', 3, '开启宝箱', propSrc('神秘宝箱'));
          this._grantRunLoot('coins', Math.round(50 * mult), '宝箱金币', propSrc('神秘宝箱'));
          this._grantRunLoot('essence', 1, '箱底惊喜', propSrc('神秘宝箱'));
        } else {
          failHp('触发宝箱毒针！护体心盾 -1');
          this._grantRunLoot('coins', Math.round(20 * mult), '仓促抓起', propSrc('神秘宝箱'));
        }
      } else if (opt.id === 'careful') {
        run.lantern = Math.max(0, run.lantern - 1);
        this._grantRunLoot('sample', 2, '安全排雷', propSrc('领队排雷'));
        this._grantRunLoot('sunspore', 2, '箱内素材', propSrc('领队排雷'));
      } else {
        this._grantRunLoot('gems', 4, `${NPCS[matchedNpc]?.name || '同伴'}暴击开锁`, npcSrc('巧手开锁'));
        this._grantRunLoot('sample', 3, '宝箱秘录', npcSrc('巧手开锁'));
        this._grantRunLoot('essence', 2, '秘宝核心', npcSrc('巧手开锁'));
      }
    } else if (ev.kind === 'rescue') {
      if (opt.id === 'save') {
        this._grantRunLoot('essence', 3, '森灵谢礼', propSrc('森灵谢礼'));
        this._grantRunLoot('sample', 3, '林间秘录', propSrc('森灵谢礼'));
        this._grantRunLoot('gems', 2, '感恩宝石', propSrc('森灵谢礼'));
        if (Math.random() < 0.35) failHp('劈开藤笼时遭藤刺划伤，心盾 -1');
      } else if (opt.id === 'supply') {
        run.lantern = Math.max(0, run.lantern - 1);
        run.pickupBonus += 0.15;
        this._grantRunLoot('moonleaf', 3, '受助赠礼', propSrc('森灵赠礼'));
        this._pushLog('受救森灵祝福：全队同伴拾取率 +15%', '#15803d', 'lantern');
      } else if (opt.id === 'skip') {
        run.lootMult = Math.max(0.7, +(run.lootMult - 0.1).toFixed(2));
        this._grantRunLoot('coins', 30, '捡走掉落袋', propSrc('掉落钱袋'));
        this._pushLog('冷漠离开，全队士气低落（收益倍率 -10%）', '#b45309');
      } else {
        this._grantRunLoot('essence', 3, `${NPCS[matchedNpc]?.name || '同伴'}施救`, npcSrc('温柔施救'));
        this._grantRunLoot('gems', 3, '感恩珍宝', npcSrc('温柔施救'));
        this._grantRunLoot('hp', 1, '森灵治愈', npcSrc('温柔施救'));
      }
    } else if (ev.kind === 'merchant') {
      if (opt.id === 'buy') {
        run.bag.coins = Math.max(0, run.bag.coins - 35);
        this._grantRunLoot('essence', 3, '星商交易', propSrc('星商交易'));
        this._grantRunLoot('sample', 2, '星商古卷', propSrc('星商交易'));
      } else if (opt.id === 'mystery') {
        if (Math.random() < 0.5) {
          this._grantRunLoot('gems', 4, '盲盒大吉', propSrc('星商盲盒'));
          this._grantRunLoot('essence', 2, '盲盒精华', propSrc('星商盲盒'));
        } else {
          run.bag.coins = Math.max(0, run.bag.coins - 20);
          this._addFloater(0.72, 0.44, '金币 -20', '#fca5a5', 'coins');
          this._pushLog('盲盒开了个空瓶！损失金币 20', '#b91c1c', 'coins');
        }
      } else if (opt.id === 'trade_light') {
        run.lantern = Math.max(0, run.lantern - 1);
        this._grantRunLoot('moonleaf', 2, '分火交换', propSrc('星商换药'));
        this._grantRunLoot('sunspore', 2, '分火交换', propSrc('星商换药'));
      } else {
        this._grantRunLoot('essence', 2, `${NPCS[matchedNpc]?.name || '同伴'}砍价`, npcSrc('老友赊账'));
        this._grantRunLoot('gems', 3, '老友附赠', npcSrc('老友赊账'));
      }
    } else if (ev.kind === 'shrine') {
      if (opt.id === 'oath') {
        run.hp = Math.max(1, run.hp - 1);
        run.atkBonus += 1;
        run.lootMult = +(run.lootMult + 0.3).toFixed(2);
        this._addFloater(0.42, 0.42, '伤害+1 收益+30%', '#fde047');
        this._pushLog('献盾立誓：全队伤害+1，总战利品+30%！', '#1d4ed8', 'hp');
      } else if (opt.id === 'pray') {
        run.pickupBonus += 0.15;
        this._grantRunLoot('sample', 3, '古树共鸣', propSrc('古树神龛'));
        this._pushLog('静心祈福：同伴沿途拾取率 +15%！', '#15803d', 'sample');
      } else if (opt.id === 'steal') {
        if (Math.random() < 0.55) {
          this._grantRunLoot('essence', 4, '夺得符石', propSrc('古树符石'));
        } else {
          failHp('神龛雷光反噬！护体心盾 -1');
        }
      } else {
        this._grantRunLoot('essence', 3, `${NPCS[matchedNpc]?.name || '同伴'}破译`, npcSrc('破译古纹'));
        this._grantRunLoot('sample', 4, '古纹秘识', npcSrc('破译古纹'));
      }
    } else if (ev.kind === 'mushroom') {
      if (opt.id === 'rush') {
        this._grantRunLoot('abyssmoss', 2, '冲刺采获', propSrc('毒菇瘴林'));
        this._grantRunLoot('sunspore', 3, '冲刺采获', propSrc('毒菇瘴林'));
        if (Math.random() < 0.45) failHp('吸入过量孢雾！护体心盾 -1');
      } else if (opt.id === 'burn') {
        run.lantern = Math.max(0, run.lantern - 1);
        this._grantRunLoot('sunspore', 2, '驱瘴收获', propSrc('领队驱瘴'));
        this._grantRunLoot('sample', 2, '驱瘴记录', propSrc('领队驱瘴'));
      } else {
        this._grantRunLoot('essence', 2, `${NPCS[matchedNpc]?.name || '同伴'}提纯`, npcSrc('解毒提纯'));
        this._grantRunLoot('abyssmoss', 2, '纯净灵芝', npcSrc('解毒提纯'));
        this._grantRunLoot('sunspore', 3, '纯净孢子', npcSrc('解毒提纯'));
      }
    } else if (ev.kind === 'campfire') {
      if (opt.id === 'rest') {
        this._grantRunLoot('hp', 1, '篝火休整', heroSrc('篝火休整'));
        this._grantRunLoot('lantern', 3, '添柴续航', heroSrc('篝火休整'));
      } else if (opt.id === 'feast') {
        run.bag.coins = Math.max(0, run.bag.coins - 20);
        run.atkBonus += 1;
        run.pickupBonus += 0.2;
        this._addFloater(0.42, 0.42, '伤害+1 拾取+20%', '#fdba74');
        this._pushLog('热汤盛宴：伤害+1 · 同伴拾取率+20%！', '#c2410c', 'lantern');
      } else {
        run.hp = run.maxHp;
        this._grantRunLoot('lantern', 3, `${NPCS[matchedNpc]?.name || '同伴'}盛宴`, npcSrc('秘制盛宴'));
        this._grantRunLoot('hp', 1, `${NPCS[matchedNpc]?.name || '同伴'}治愈`, npcSrc('秘制盛宴'));
        run.pickupBonus += 0.25;
        this._pushLog('秘制大餐：心盾回满 · 同伴拾取率+25%！', '#15803d', 'hp');
      }
    } else if (ev.kind === 'well') {
      if (opt.id === 'toss') {
        run.bag.coins = Math.max(0, run.bag.coins - 20);
        if (Math.random() < 0.6) {
          this._grantRunLoot('gems', 4, '古泉回响', propSrc('许愿古泉'));
          this._grantRunLoot('essence', 2, '古泉赠礼', propSrc('许愿古泉'));
        } else {
          this._addFloater(0.72, 0.44, '无事发生', '#cbd5e1');
          this._pushLog('硬币沉入井底，只泛起一圈涟漪…', '#6b7280', 'coins');
        }
      } else if (opt.id === 'drink') {
        if (Math.random() < 0.65) {
          this._grantRunLoot('hp', 1, '清泉润体', heroSrc('清泉润体'));
          this._grantRunLoot('lantern', 2, '精神振奋', heroSrc('清泉润体'));
        } else {
          run.lantern = Math.max(0, run.lantern - 1);
          this._addFloater(0.42, 0.42, '火把 -1', '#fca5a5', 'lantern');
          this._pushLog('井水微寒犯晕，多耗 1 格火把休息', '#b45309', 'lantern');
        }
      } else {
        this._grantRunLoot('essence', 3, `${NPCS[matchedNpc]?.name || '同伴'}汲泉`, npcSrc('灵泉汲取'));
        this._grantRunLoot('gems', 2, '井底宝珠', npcSrc('灵泉汲取'));
        this._grantRunLoot('hp', 1, '甘露护盾', npcSrc('灵泉汲取'));
      }
    } else if (ev.kind === 'signpost') {
      if (opt.id === 'dark') {
        run.lootMult = +(run.lootMult + 0.3).toFixed(2);
        this._grantRunLoot('essence', 2, '幽暗捷径', heroSrc('幽暗捷径'));
        if (Math.random() < 0.3) failHp('幽暗小径遇伏，护体心盾 -1');
      } else if (opt.id === 'sunny') {
        this._grantRunLoot('lantern', 2, '阳光大道', heroSrc('阳光大道'));
        this._pushLog('阳光明媚，全队同伴额外搜刮一次！', '#15803d');
        this._triggerNpcScavenge(true);
      } else {
        run.lootMult = +(run.lootMult + 0.3).toFixed(2);
        this._grantRunLoot('lantern', 2, `${NPCS[matchedNpc]?.name || '同伴'}带路`, npcSrc('老练抄近'));
        this._triggerNpcScavenge(true);
      }
    }

    if (run.hp <= 0) {
      this._finishRun(false, '护体心盾耗尽！已紧急带回 70% 沿途收获', false);
      return;
    }
    soundFX.playChestUnlock?.() || soundFX.playClick();
  }

  _startOnRoadBattle(ev, isBoss, isFrenzy = false) {
    const run = this.run;
    if (!run) return;
    const eqPot = this.save.mistEquippedPotion || null;
    const isElite = Boolean(!isBoss && ev?.rareTwist === 'elite');
    const hpBase = isBoss ? (isFrenzy ? 28 : 18) + run.depth * 3 : (isElite ? 13 : 9) + run.depth * 2;
    const intervalMult = run.anomaly?.enemyIntervalMult || 1;
    const enemyInterval = +((isFrenzy ? 2.1 : isBoss ? 2.6 : isElite ? 2.5 : 3.0) * intervalMult).toFixed(2);
    this.activeBattle = {
      ev,
      isBoss,
      isFrenzy,
      isElite,
      name: isFrenzy ? `狂潮守林灵 L${run.depth}` : isBoss ? `迷雾守林灵 L${run.depth}` : isElite ? `秘雾精英 L${run.depth}` : '迷雾魔物',
      spriteKey: ev?.spriteKey || 'mist_boss_wisp',
      enemyHp: hpBase,
      enemyMaxHp: hpBase,
      enemyHpTrail: hpBase,
      heroHpTrail: run.hp,
      heroHitTimer: 0,
      charge: eqPot === 'frenzy' ? 45 : 15,
      comboGraceTimer: 0,
      autoAtkTimer: 0.75,
      enemyTimer: Math.max(1.7, enemyInterval - 0.3),
      enemyInterval,
      warnPhase: 0,
      stunTimer: 0,
      shakeTimer: 0,
      heroLunge: null,
      npcLunges: {},
      enemyLunge: null,
      nextNpcIdx: 0,
      heroFlash: 0,
      enemyFlash: 0,
      eqPot,
      tapCooldown: 0,
      parryCount: 0,
      potionSkillCd: eqPot ? 1.5 : 0,
      potionSkillMaxCd: 7.5,
      armorShredTimer: 0,
      aegisWard: false,
    };
    this._pushLog(isBoss ? `迎战关底首领「${this.activeBattle.name}」！` : isElite ? '秘雾中现出精英魔物！点击红环格挡!' : '拔刀迎战！点击红环可完美格挡！', '#b91c1c');
    soundFX.playUpgrade?.() || soundFX.playClick();
  }

  _dealBattleDamage(rawDmg, isCrit = false, sourceXFrac = 0.74, sourceYFrac = 0.40) {
    const b = this.activeBattle;
    if (!b || !this.run) return 0;
    const shredMult = b.armorShredTimer > 0 ? 1.5 : 1;
    const dmg = Math.max(1, Math.round(rawDmg * shredMult));
    b.enemyHp = Math.max(0, b.enemyHp - dmg);
    b.shakeTimer = Math.max(b.shakeTimer, isCrit ? 0.24 : 0.12);
    b.enemyFlash = Math.max(b.enemyFlash, isCrit ? 0.22 : 0.14);
    this._addFloater(
      sourceXFrac + (Math.random() - 0.5) * 0.08,
      sourceYFrac,
      isCrit ? `暴击 -${dmg}!` : b.armorShredTimer > 0 ? `破甲 -${dmg}` : `-${dmg}`,
      isCrit ? '#fde047' : b.armorShredTimer > 0 ? '#e879f9' : '#fef3c7',
    );
    if (b.enemyHp <= 0) this._winBattle();
    return dmg;
  }

  _triggerTeamCombo(manual = false) {
    const b = this.activeBattle;
    if (!b || !this.run || b.charge < 100) return;
    const vW = this.viewportW || 390;
    const vGY = this.lastGroundY || 600;
    const enemyHitX = vW * 0.74;
    const enemyHitY = vGY - (b.isBoss ? 52 : 38);
    const sqIds = this.run.squadIds || [];
    b.charge = 0;
    b.comboGraceTimer = 0;
    const acidBonus = b.eqPot === 'acid' ? 2 : 0;
    const manualBonus = manual ? 2 : 0;
    const comboDmg = 5 + this.run.atkBonus + sqIds.length + acidBonus + manualBonus;
    b.stunTimer = Math.max(b.stunTimer, 1.5);
    b.warnPhase = 0;
    b.heroLunge = { t: 0, dur: 0.40, style: 'combo' };
    sqIds.forEach((id, i) => {
      b.npcLunges[id] = { t: 0, dur: 0.38 };
      const nPos = this._getBattleNpcSlotPos(i, vW, vGY);
      const boltCols = ['#4ade80', '#fde047', '#38bdf8'];
      this._spawnNpcBolt(nPos.x + 16, nPos.y - 26, enemyHitX, enemyHitY, boltCols[i % boltCols.length]);
    });
    this._spawnComboVfx(enemyHitX, enemyHitY);
    this._addFloater(0.74, 0.25, manual ? `完美合击 -${comboDmg}!` : `全队合击 -${comboDmg}!`, '#fde047');
    this._pushLog(`小队齐心释放合击技！重创 -${comboDmg}`, '#1d4ed8');
    soundFX.playChestUnlock?.() || soundFX.playClick();
    this._dealBattleDamage(comboDmg, manual, 0.74, 0.34);
  }

  _triggerBattleParry() {
    const b = this.activeBattle;
    if (!b || !this.run || b.warnPhase !== 1) return false;
    const vW = this.viewportW || 390;
    const vGY = this.lastGroundY || 600;
    const enemyHitX = vW * 0.74;
    const enemyHitY = vGY - (b.isBoss ? 52 : 38);
    const heroHitX = vW * 0.45;
    const heroHitY = vGY - 34;
    const chargeMult = this.run.anomaly?.chargeMult || 1;

    b.warnPhase = 0;
    b.stunTimer = 1.35;
    b.enemyTimer = b.enemyInterval;
    b.parryCount = (b.parryCount || 0) + 1;
    b.charge = Math.min(100, b.charge + Math.round(28 * chargeMult));
    b.potionSkillCd = Math.max(0, (b.potionSkillCd || 0) - 1.5);
    b.heroLunge = { t: 0, dur: 0.32, style: 'combo' };
    this._spawnShieldVfx(heroHitX + 18, heroHitY, true);
    this._spawnSlashVfx(enemyHitX - 4, enemyHitY, '#67e8f9', 1.35, -0.45);
    this._addFloater(0.45, 0.30, '完美格挡!', '#67e8f9');
    this._pushLog('完美格挡反击！敌方眩晕 1.3s', '#0284c7');
    soundFX.playUpgrade?.() || soundFX.playClick();
    const counterDmg = 2 + (b.eqPot === 'thorns' ? 2 : 0) + (this.run.atkBonus > 0 ? 1 : 0);
    this._dealBattleDamage(counterDmg, true, 0.74, 0.36);
    return true;
  }

  _triggerBattleSlash() {
    const b = this.activeBattle;
    if (!b || !this.run || b.tapCooldown > 0) return;
    if (b.warnPhase === 1) {
      this._triggerBattleParry();
      return;
    }
    const vW = this.viewportW || 390;
    const vGY = this.lastGroundY || 600;
    const enemyHitX = vW * 0.74;
    const enemyHitY = vGY - (b.isBoss ? 52 : 38);
    const chargeMult = this.run.anomaly?.chargeMult || 1;
    const isCrit = Math.random() < (this.run.anomaly?.id === 'firefly_frenzy' ? 0.35 : 0.2);

    b.tapCooldown = 0.26;
    b.charge = Math.min(100, b.charge + Math.round(9 * chargeMult));
    b.potionSkillCd = Math.max(0, (b.potionSkillCd || 0) - 0.35);
    b.heroLunge = { t: 0, dur: 0.24, style: 'normal' };
    this._spawnSlashVfx(enemyHitX - 10 + (Math.random() - 0.5) * 14, enemyHitY + (Math.random() - 0.5) * 10, isCrit ? '#fde047' : '#fef3c7', isCrit ? 1.2 : 0.9, (Math.random() - 0.5) * 1.1);
    soundFX.playClick();
    this._dealBattleDamage(isCrit ? 2 : 1, isCrit, 0.74, 0.42);
  }

  _triggerPotionSkill() {
    const b = this.activeBattle;
    if (!b || !this.run || !b.eqPot || (b.potionSkillCd || 0) > 0) return;
    const vW = this.viewportW || 390;
    const vGY = this.lastGroundY || 600;
    const enemyHitX = vW * 0.74;
    const enemyHitY = vGY - (b.isBoss ? 52 : 38);
    const heroHitX = vW * 0.45;
    const heroHitY = vGY - 34;
    const lv = Math.max(1, Number(this.save.mistPotionLevels?.[b.eqPot] || 1));
    const meta = CAULDRON_CHAMBER_META[b.eqPot] || CAULDRON_CHAMBER_META.thorns;

    b.potionSkillCd = b.potionSkillMaxCd;
    if (b.eqPot === 'thorns') {
      const dmg = 4 + lv;
      b.stunTimer = Math.max(b.stunTimer, 1.1);
      b.warnPhase = 0;
      this._spawnComboVfx(enemyHitX, enemyHitY);
      this._addFloater(0.72, 0.24, `荆棘震爆 -${dmg}!`, meta.accent);
      soundFX.playChestUnlock?.() || soundFX.playClick();
      this._dealBattleDamage(dmg, true, 0.74, 0.34);
    } else if (b.eqPot === 'frenzy') {
      const dmg = 3 + Math.ceil(lv * 0.8);
      b.charge = Math.min(100, b.charge + 38);
      this._spawnSlashVfx(enemyHitX - 12, enemyHitY - 6, '#fde047', 1.35, -0.5);
      this._spawnSlashVfx(enemyHitX + 4, enemyHitY + 8, '#fb923c', 1.35, 0.5);
      this._addFloater(0.72, 0.24, `狂热连斩 -${dmg}!`, meta.accent);
      soundFX.playUpgrade?.() || soundFX.playClick();
      this._dealBattleDamage(dmg, true, 0.74, 0.34);
    } else if (b.eqPot === 'aegis') {
      if (this.run.hp < this.run.maxHp) {
        this.run.hp += 1;
        this._addFloater(0.45, 0.26, '月光回盾 +1!', '#7dd3fc', 'hp');
      } else {
        b.aegisWard = true;
        this._addFloater(0.45, 0.26, '月光圣盾护体!', '#7dd3fc');
      }
      this._spawnShieldVfx(heroHitX + 12, heroHitY, true);
      soundFX.playUpgrade?.() || soundFX.playClick();
    } else if (b.eqPot === 'acid') {
      const dmg = 3 + lv;
      b.armorShredTimer = 6.5;
      this._spawnComboVfx(enemyHitX, enemyHitY);
      this._addFloater(0.72, 0.24, `强酸蚀甲 +50%易伤!`, meta.accent);
      soundFX.playUpgrade?.() || soundFX.playClick();
      this._dealBattleDamage(dmg, false, 0.74, 0.34);
    }
  }

  _catchRoadWisp(wisp) {
    if (!this.run || wisp.caught) return;
    wisp.caught = true;
    this.wispStreak = (this.wispStreak || 0) + 1;
    const bonusEss = this.wispStreak >= 3;
    if (bonusEss) {
      this.wispStreak = 0;
      this._grantRunLoot('essence', 1, '三连灵萤', { xFrac: wisp.xFrac, yOffset: 90, label: '灵萤连击' });
      this._addFloater(wisp.xFrac, 0.30, '三连捕获! +1精华', '#fde047', 'essence');
    } else {
      const key = wisp.itemKey;
      const amt = key === 'coins' ? 18 + this.run.depth * 4 : 1;
      this._grantRunLoot(key, amt, '捕捉灵萤', { xFrac: wisp.xFrac, yOffset: 90, label: '捕捉灵萤' });
      this._addFloater(wisp.xFrac, 0.34, `连拾×${this.wispStreak}`, '#bbf7d0');
    }
    this._spawnHudSparks(wisp.xFrac * (this.viewportW || 390), wisp.y, LOOT_META[wisp.itemKey]?.color || '#fde047', 10);
    soundFX.playUpgrade?.() || soundFX.playClick();
  }

  // Staggered RPG combat stance slots behind the leading hero (idx 0 = upper flank, 1 = lower flank, 2 = rear guard)
  _getBattleNpcSlotPos(idx, W, groundY) {
    if (idx === 0) return { x: W * 0.30, y: groundY - 12 };
    if (idx === 1) return { x: W * 0.24, y: groundY + 13 };
    return { x: W * 0.14, y: groundY - 8 };
  }

  _spawnBattleSparks(x, y, color, count = 10, speed = 155) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.battleVfx.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        color,
        r: 2.2 + Math.random() * 2.6,
        t: 0,
        dur: 0.34 + Math.random() * 0.22,
      });
    }
  }

  _spawnSlashVfx(x, y, color = '#fde047', scale = 1, angle = -0.35) {
    this.battleVfx.push({ kind: 'slash', x, y, color, scale, angle, t: 0, dur: 0.28 });
    this.battleVfx.push({ kind: 'star', x, y, color: '#fffbeb', scale: scale * 0.9, t: 0, dur: 0.24 });
    this._spawnBattleSparks(x, y, color, 8, 150);
  }

  _spawnComboVfx(x, y) {
    this.battleVfx.push({ kind: 'ring', x, y, color: '#fde047', maxR: 78, t: 0, dur: 0.48 });
    this.battleVfx.push({ kind: 'ring', x, y, color: '#4ade80', maxR: 56, t: 0, dur: 0.38 });
    this.battleVfx.push({ kind: 'slash', x, y: y - 6, color: '#fde047', scale: 1.45, angle: -0.5, t: 0, dur: 0.34 });
    this.battleVfx.push({ kind: 'slash', x, y: y + 6, color: '#67e8f9', scale: 1.35, angle: 0.45, t: 0, dur: 0.34 });
    this.battleVfx.push({ kind: 'star', x, y, color: '#fffbeb', scale: 1.5, t: 0, dur: 0.32 });
    this._spawnBattleSparks(x, y, '#fde047', 16, 220);
    this._spawnBattleSparks(x, y, '#67e8f9', 10, 175);
  }

  _spawnShieldVfx(x, y, blocked = false) {
    const color = blocked ? '#38bdf8' : '#f87171';
    this.battleVfx.push({ kind: 'shield', x, y, color, maxR: 46, t: 0, dur: 0.36 });
    this._spawnBattleSparks(x + 8, y, blocked ? '#67e8f9' : '#fca5a5', 10, 145);
  }

  _spawnNpcBolt(fromX, fromY, toX, toY, color) {
    this.battleVfx.push({
      kind: 'bolt',
      fromX,
      fromY,
      toX,
      toY,
      ctrlX: (fromX + toX) / 2,
      ctrlY: Math.min(fromY, toY) - 34,
      color,
      t: 0,
      dur: 0.28,
    });
  }

  _renderBattleVfx(ctx) {
    if (!this.battleVfx.length) return;
    this.battleVfx.forEach((v) => {
      const p = Math.min(1, v.t / Math.max(0.01, v.dur));
      const inv = 1 - p;
      ctx.save();
      if (v.kind === 'slash') {
        ctx.translate(v.x, v.y);
        ctx.rotate(v.angle);
        ctx.globalAlpha = inv * inv;
        const r = (34 + p * 22) * v.scale;
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = (9 - p * 6) * v.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-10 * v.scale, 0, r, -0.95 + p * 0.3, 0.72 + p * 0.45);
        ctx.stroke();
        ctx.strokeStyle = v.color;
        ctx.lineWidth = (15 - p * 11) * v.scale;
        ctx.globalAlpha = inv * 0.65;
        ctx.beginPath();
        ctx.arc(-10 * v.scale, 0, r, -1.05 + p * 0.35, 0.8 + p * 0.4);
        ctx.stroke();
      } else if (v.kind === 'star') {
        ctx.translate(v.x, v.y);
        ctx.globalAlpha = inv;
        const len = (22 + p * 28) * v.scale;
        ctx.fillStyle = v.color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? len : len * 0.22;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else if (v.kind === 'ring') {
        ctx.globalAlpha = inv * 0.9;
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 6 * inv + 1;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 12 + (1 - Math.pow(inv, 2.2)) * v.maxR, 0, Math.PI * 2);
        ctx.stroke();
      } else if (v.kind === 'shield') {
        ctx.globalAlpha = inv;
        const r = 18 + (1 - inv * inv) * (v.maxR - 14);
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 5 * inv + 1.5;
        ctx.beginPath();
        ctx.arc(v.x, v.y, r, -1.1, 1.1);
        ctx.stroke();
        ctx.globalAlpha = inv * 0.32;
        ctx.fillStyle = v.color;
        ctx.beginPath();
        ctx.arc(v.x, v.y, r * 0.88, -1.05, 1.05);
        ctx.lineTo(v.x + 2, v.y);
        ctx.closePath();
        ctx.fill();
      } else if (v.kind === 'bolt') {
        const u = 1 - p;
        const bx = u * u * v.fromX + 2 * u * p * v.ctrlX + p * p * v.toX;
        const by = u * u * v.fromY + 2 * u * p * v.ctrlY + p * p * v.toY;
        const pt = Math.max(0, p - 0.16);
        const pu = 1 - pt;
        const tx = pu * pu * v.fromX + 2 * pu * pt * v.ctrlX + pt * pt * v.toX;
        const ty = pu * pu * v.fromY + 2 * pu * pt * v.ctrlY + pt * pt * v.toY;
        ctx.strokeStyle = v.color;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (v.kind === 'spark') {
        ctx.globalAlpha = inv;
        ctx.fillStyle = v.color;
        ctx.beginPath();
        ctx.arc(v.x, v.y, v.r * (0.4 + inv * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  _winBattle() {
    const b = this.activeBattle;
    const run = this.run;
    const W = this.viewportW || 390;
    const gY = this.lastGroundY || 600;
    this.activeBattle = null;
    if (!run || !b) return;
    if (b.ev) b.ev.resolved = true;
    this.regroupTimer = 0.72; // Pause briefly so squad celebrates & reforms into marching order before advancing!
    this._spawnComboVfx(W * 0.74, gY - 38);
    const mult = this._getRunLootMult();

    let dropIdx = 0;
    const enemySrc = (label) => ({
      label,
      sourceType: 'battle',
      xFrac: 0.72,
      yOffset: b.isBoss ? 86 : 68,
      floatYFrac: 0.48 - (dropIdx % 3) * 0.08,
      delay: (dropIdx++) * 0.1,
    });

    if (b.isFrenzy) {
      run.lootMult = +(run.lootMult * 1.6).toFixed(2);
      this._grantRunLoot('essence', 4 + run.depth, '狂潮大捷', enemySrc('狂潮首领'));
      this._grantRunLoot('gems', 4, '狂潮宝石', enemySrc('狂潮首领'));
      this._grantRunLoot('sample', Math.max(3, Math.round(3 * mult)), '狂潮样本', enemySrc('狂潮首领'));
      this._finishRun(true, '深雾狂潮大捷！全部战利品 ×1.6 满载而归！', true);
      return;
    }

    if (b.isBoss) {
      run.bossDefeated = true;
      this._grantRunLoot('essence', 3 + run.depth, '击破首领', enemySrc('首领掉落'));
      this._grantRunLoot('sample', Math.max(3, Math.round(2.5 * mult)), '首领图鉴', enemySrc('首领掉落'));
      this._grantRunLoot('gems', 3, '首领宝库', enemySrc('首领掉落'));
      this._grantRunLoot('coins', Math.round(60 * mult), '首领赏金', enemySrc('首领掉落'));
      soundFX.playChestUnlock?.() || soundFX.playClick();
      this.riskChoice = { depth: run.depth };
    } else if (b.isElite) {
      this._grantRunLoot('essence', 2 + (b.parryCount >= 2 ? 1 : 0), '精英首级', enemySrc('精英掉落'));
      this._grantRunLoot('gems', 2, '精英宝石', enemySrc('精英掉落'));
      this._grantRunLoot('coins', Math.round(48 * mult), '精英赏金', enemySrc('精英掉落'));
      this._grantRunLoot('sample', Math.max(2, Math.round(2 * mult)), '稀有生态', enemySrc('精英掉落'));
      soundFX.playChestUnlock?.() || soundFX.playClick();
    } else {
      const parryBonus = b.parryCount >= 2 ? 1 : 0;
      this._grantRunLoot('essence', 1 + parryBonus, parryBonus ? '格挡嘉奖' : '击退魔物', enemySrc('击退魔物'));
      this._grantRunLoot('coins', Math.round(28 * mult), '魔物掉落', enemySrc('击退魔物'));
      this._grantRunLoot('sample', Math.max(1, Math.round(1.5 * mult)), '生态记录', enemySrc('击退魔物'));
      soundFX.playChestUnlock?.() || soundFX.playClick();
    }
  }

  _finishRun(fullLoot, msg, beatBoss = false) {
    const run = this.run;
    if (!run) return;
    const rate = fullLoot ? 1.0 : 0.7;
    const gain = {
      herbs: {
        moonleaf: Math.round((run.bag.herbs.moonleaf || 0) * rate),
        sunspore: Math.round((run.bag.herbs.sunspore || 0) * rate),
        abyssmoss: Math.round((run.bag.herbs.abyssmoss || 0) * rate),
      },
      samples: {},
      essence: Math.max(beatBoss ? 2 : fullLoot ? 1 : 0, Math.round((run.bag.essence || 0) * rate)),
      coins: Math.round((run.bag.coins || 0) * rate),
      gems: Math.round((run.bag.gems || 0) * rate),
      tickets: Math.round((run.bag.tickets || 0) * rate),
    };
    Object.keys(run.bag.samples).forEach((k) => {
      const v = run.bag.samples[k] || 0;
      if (v > 0) gain.samples[k] = Math.max(1, Math.round(v * rate));
    });

    const prevUnlocked = Math.max(1, Number(this.save.mistDepthUnlocked || 1));
    const unlockedNewDepth = Boolean(beatBoss && run.depth >= prevUnlocked);
    const npcExpGain = beatBoss ? 40 : fullLoot ? 24 : 12;

    this.onUpdateSave((prev) => {
      const nh = { ...(prev.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 }) };
      nh.moonleaf = (nh.moonleaf || 0) + gain.herbs.moonleaf;
      nh.sunspore = (nh.sunspore || 0) + gain.herbs.sunspore;
      nh.abyssmoss = (nh.abyssmoss || 0) + gain.herbs.abyssmoss;
      const ns = { ...(prev.mistSamples || { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 }) };
      Object.keys(gain.samples).forEach((k) => { ns[k] = (ns[k] || 0) + gain.samples[k]; });
      const nExp = { ...(prev.mistNpcExp || {}) };
      run.squadIds.forEach((nid) => { nExp[nid] = (nExp[nid] || 0) + npcExpGain; });
      const nextDepthUnl = unlockedNewDepth ? prevUnlocked + 1 : prevUnlocked;
      return {
        ...prev,
        coins: (prev.coins || 0) + gain.coins,
        gems: (prev.gems || 0) + gain.gems,
        tickets: (prev.tickets || 0) + gain.tickets,
        mistHerbs: nh,
        mistSamples: ns,
        mistEssence: (prev.mistEssence || 0) + gain.essence,
        mistDepthUnlocked: nextDepthUnl,
        mistDepthSelected: unlockedNewDepth ? nextDepthUnl : prev.mistDepthSelected || 1,
        mistNpcExp: nExp,
        mistExpeditionsCleared: (prev.mistExpeditionsCleared || 0) + (fullLoot ? 1 : 0),
      };
    });

    this.expeditionResult = { fullLoot, beatBoss, depth: run.depth, unlockedNewDepth, gain, npcExpGain, msg };
    this.run = null;
    this.activeEvent = null;
    this.activeBattle = null;
    this.riskChoice = null;
  }

  _assignNpcToSlot(slot, npcId) {
    const now = Date.now();
    this.onUpdateSave((prev) => {
      const next = { ...getMistNpcAssign(prev) };
      if (npcId && next[slot] !== npcId) {
        ['camp', 'tree', 'cauldron', 'buddy'].forEach((k) => {
          if (k !== slot && next[k] === npcId) next[k] = null;
        });
      }
      next[slot] = npcId || null;
      const nCol = { ...(prev.mistStationCollectedAt || {}) };
      if (slot !== 'buddy' && npcId && !nCol[slot]) nCol[slot] = now - 180 * 1000;
      return { ...prev, mistNpcAssign: next, mistStationCollectedAt: nCol };
    });
    soundFX.playUpgrade?.() || soundFX.playClick();
    if (npcId) {
      const prof = getNpcLootProfile(npcId);
      this.showToast(`已派「${NPCS[npcId]?.name}」上阵 · ${prof.tag} (${Math.round(prof.baseChance * 100)}%拾取率)`);
    }
  }

  update(dt) {
    const step = Math.min(0.1, Math.max(0.001, dt || 0.016));
    this.animTime += step;

    // Animate Alchemy Cauldron Sanctuary chamber fade, motes, flashes, shake & bursts
    if (this.cauldronFade < 1) {
      this.cauldronFade = Math.min(1, this.cauldronFade + step * 3.6);
    }
    const cfx = this.cauldronFx;
    if (cfx) {
      if (cfx.flash > 0) cfx.flash = Math.max(0, cfx.flash - step * 2.2);
      if (cfx.shake > 0) cfx.shake = Math.max(0, cfx.shake - step * 18);
      if (cfx.revealTimer > 0) cfx.revealTimer = Math.max(0, cfx.revealTimer - step);
      cfx.ambients.forEach((m) => {
        m.ny -= m.vy * step;
        m.nx += Math.sin(this.animTime * 1.4 + m.phase) * 0.012 * step;
        if (m.ny < 0.06) {
          m.ny = 0.80 + Math.random() * 0.14;
          m.nx = 0.12 + Math.random() * 0.76;
        }
      });
      for (let i = cfx.bursts.length - 1; i >= 0; i--) {
        const pt = cfx.bursts[i];
        pt.t += step;
        pt.x += pt.vx * step;
        pt.y += pt.vy * step;
        pt.vy += 120 * step;
        if (pt.t >= pt.dur) cfx.bursts.splice(i, 1);
      }
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= step;
      if (this.toastTimer <= 0) this.toastMsg = null;
    }

    // Update smooth battle formation transition & post-victory regroup pause
    if (this.regroupTimer > 0) {
      this.regroupTimer = Math.max(0, this.regroupTimer - step);
    }
    const targetForm = this.activeBattle ? 1 : 0;
    const formRate = this.activeBattle ? 3.4 : 2.1;
    this.combatFormationT += (targetForm - this.combatFormationT) * Math.min(1, step * formRate);
    if (Math.abs(targetForm - this.combatFormationT) < 0.004) this.combatFormationT = targetForm;

    // Update battle VFX particles, bolts, slashes & shockwaves
    for (let i = this.battleVfx.length - 1; i >= 0; i--) {
      const v = this.battleVfx[i];
      v.t += step;
      if (v.kind === 'spark') {
        v.x += v.vx * step;
        v.y += v.vy * step;
        v.vy += 260 * step;
      }
      if (v.t >= v.dur) {
        if (v.kind === 'bolt') {
          this._spawnBattleSparks(v.toX, v.toY, v.color, 6, 110);
        }
        this.battleVfx.splice(i, 1);
      }
    }

    // Drifting ambient fireflies across the enchanted forest road (pause while in battle, event, or reforming!)
    const marching = Boolean(this.run && !this.activeEvent && !this.activeBattle && !this.riskChoice && this.regroupTimer <= 0);
    const speedFactor = marching ? this.marchSpeed : 0.08;
    this.ambientFireflies.forEach((f) => {
      f.x -= f.spd * step * (marching ? 2.4 * this.marchSpeed : 0.5);
      if (f.x < -0.05) { f.x = 1.05; f.y = 0.1 + Math.random() * 0.68; }
    });

    if (marching) {
      if ((this.run.departT ?? 1) < 1) {
        this.run.departT = Math.min(1, (this.run.departT || 0) + step / 1.05);
      }
      const dep = this.run.departT ?? 1;
      const departRamp = dep < 1 ? 0.16 + 0.84 * dep * dep : 1;
      this.run.dist = Math.min(this.run.length, this.run.dist + 34 * speedFactor * departRamp * step);
      this.roadScrollX = (this.run.startScrollX || 0) + this.run.dist * PX_PER_METER;

      // Spawn cozy dust puffs locked in world meters behind marching feet
      if (dep > 0.12 && Math.random() < step * 10 * this.marchSpeed * departRamp) {
        const footWorldDist = this.run.dist - (Math.random() * 48) / PX_PER_METER;
        this.dustPuffs.push({ worldDist: footWorldDist, r: 3 + Math.random() * 2.5, life: 0.45 });
      }

      // Passive NPC road scavenging loop!
      this.run.scavengeTimer -= step * this.marchSpeed;
      if (this.run.scavengeTimer <= 0) {
        this.run.scavengeTimer = 2.6 + Math.random() * 1.4;
        this._triggerNpcScavenge(false);
      }

      // Spawn collectible drifting forest wisps along the road!
      this.wispSpawnTimer -= step;
      if (this.wispSpawnTimer <= 0 && this.roadWisps.length < 2) {
        const wInterval = this.run.anomaly?.wispInterval || 5.0;
        this.wispSpawnTimer = wInterval + Math.random() * 2.4;
        const pool = ['moonleaf', 'sunspore', 'coins', 'abyssmoss'];
        const itemKey = pool[Math.floor(Math.random() * pool.length)];
        const vGY = this.lastGroundY || 600;
        this.roadWisps.push({
          id: Math.random(),
          itemKey,
          xFrac: 1.08,
          y: vGY - 115 - Math.random() * 95,
          phase: Math.random() * Math.PI * 2,
          spd: 0.14 + Math.random() * 0.05,
          caught: false,
        });
      }
      for (let i = this.roadWisps.length - 1; i >= 0; i--) {
        const w = this.roadWisps[i];
        w.xFrac -= w.spd * step * (this.marchSpeed === 2 ? 1.25 : 1);
        if (w.caught || w.xFrac < -0.1) {
          if (!w.caught && w.xFrac < -0.1) this.wispStreak = 0;
          this.roadWisps.splice(i, 1);
        }
      }

      // Reveal shrouded '?' mystery nodes as the party nears them!
      this.run.events.forEach((ev) => {
        if (ev.hidden && !ev.revealed && ev.dist - this.run.dist <= 82) {
          ev.revealed = true;
          const evTitle = ev.rareTwist === 'elite' ? '秘雾精英伏击!' : ev.rareTwist === 'treasure' ? '奇遇秘藏!' : ROAD_EVENT_DEFS[ev.kind]?.title || '未知奇遇';
          this._addFloater(0.72, 0.24, `迷雾散去 · ${evTitle}`, ev.rareTwist ? '#fde047' : '#7dd3fc');
          soundFX.playUpgrade?.() || soundFX.playClick();
        }
      });

      // Trigger next road encounter when reached
      const nextEv = this.run.events.find((e) => !e.triggered && !e.resolved);
      if (nextEv && this.run.dist >= nextEv.dist) {
        nextEv.triggered = true;
        this.run.dist = nextEv.dist;
        nextEv.revealed = true;
        if (nextEv.kind === 'boss') {
          this._startOnRoadBattle(nextEv, true, false);
        } else if (nextEv.rareTwist === 'elite') {
          this._startOnRoadBattle(nextEv, false, false);
        } else {
          if (nextEv.rareTwist === 'treasure') {
            this._grantRunLoot('gems', 2, '秘藏惊喜', { xFrac: 0.72, yOffset: 90, label: '秘藏惊喜' });
            this._grantRunLoot('essence', 1, '秘藏惊喜', { xFrac: 0.72, yOffset: 76, label: '秘藏惊喜' });
          }
          this.activeEvent = nextEv;
          soundFX.playClick();
        }
      }
    }

    // Live on-road battle loop (auto hero + NPC attacks + interactive parry / quick-slash / combo / potion skill!)
    const b = this.activeBattle;
    if (b && this.run) {
      const vW = this.viewportW || 390;
      const vGY = this.lastGroundY || 600;
      const enemyHitX = vW * 0.74;
      const enemyHitY = vGY - (b.isBoss ? 52 : 38);
      const heroHitX = vW * 0.45;
      const heroHitY = vGY - 34;
      const chargeMult = this.run.anomaly?.chargeMult || 1;

      if (b.shakeTimer > 0) b.shakeTimer = Math.max(0, b.shakeTimer - step);
      if (b.heroHitTimer > 0) b.heroHitTimer = Math.max(0, b.heroHitTimer - step);
      if (b.heroFlash > 0) b.heroFlash = Math.max(0, b.heroFlash - step);
      if (b.enemyFlash > 0) b.enemyFlash = Math.max(0, b.enemyFlash - step);
      if (b.tapCooldown > 0) b.tapCooldown = Math.max(0, b.tapCooldown - step);
      if (b.potionSkillCd > 0) b.potionSkillCd = Math.max(0, b.potionSkillCd - step);
      if (b.armorShredTimer > 0) b.armorShredTimer = Math.max(0, b.armorShredTimer - step);

      // Advance lunge dash timers
      if (b.heroLunge) {
        b.heroLunge.t += step;
        if (b.heroLunge.t >= b.heroLunge.dur) b.heroLunge = null;
      }
      if (b.enemyLunge) {
        b.enemyLunge.t += step;
        if (b.enemyLunge.t >= b.enemyLunge.dur) b.enemyLunge = null;
      }
      if (b.npcLunges) {
        Object.keys(b.npcLunges).forEach((k) => {
          b.npcLunges[k].t += step;
          if (b.npcLunges[k].t >= b.npcLunges[k].dur) delete b.npcLunges[k];
        });
      }

      // Smoothly decay trailing damage bars so every hit/shield break is unmistakably visible
      b.enemyHpTrail = Math.max(b.enemyHp, (b.enemyHpTrail ?? b.enemyHp) - Math.max(b.enemyMaxHp * 0.42, 2) * step);
      if (this.run.hp > (b.heroHpTrail ?? this.run.hp)) {
        b.heroHpTrail = this.run.hp;
      } else {
        b.heroHpTrail = Math.max(this.run.hp, (b.heroHpTrail ?? this.run.hp) - Math.max(this.run.maxHp * 0.45, 0.9) * step);
      }
      if (b.stunTimer > 0) {
        b.stunTimer = Math.max(0, b.stunTimer - step);
      } else {
        b.enemyTimer -= step;
        if (b.enemyTimer <= 0.95 && b.enemyTimer > 0) b.warnPhase = 1;
        else if (b.enemyTimer <= 0) {
          b.warnPhase = 0;
          b.enemyTimer = b.enemyInterval;
          b.enemyLunge = { t: 0, dur: 0.38 };
          if (b.aegisWard) {
            b.aegisWard = false;
            this._spawnShieldVfx(heroHitX + 12, heroHitY, true);
            this._addFloater(0.45, 0.34, '月光圣盾抵挡!', '#7dd3fc');
          } else if (b.eqPot === 'aegis' && Math.random() < 0.35) {
            this._spawnShieldVfx(heroHitX + 12, heroHitY, true);
            this._addFloater(0.45, 0.34, '圣盾格挡!', '#38bdf8');
          } else {
            this.run.hp = Math.max(0, this.run.hp - 1);
            b.heroHitTimer = 0.34;
            b.heroFlash = 0.22;
            this._spawnShieldVfx(heroHitX + 12, heroHitY, false);
            this._addFloater(0.45, 0.34, '心盾 -1', '#fca5a5', 'hp');
            this._pushLog('受到敌袭！心盾 -1', '#b91c1c', 'hp');
            soundFX.playDamage?.() || soundFX.playClick();
            if (this.run.hp <= 0) {
              this.activeBattle = null;
              this._finishRun(false, '激战中心盾耗尽，已带回 70% 战利品！', false);
            }
          }
        }
      }

      // If team combo reaches 100%, allow 2.2s window for player to manually tap it before auto-firing!
      if (this.activeBattle && b.charge >= 100) {
        b.comboGraceTimer = (b.comboGraceTimer || 0) + step;
        if (b.comboGraceTimer >= 2.2) {
          this._triggerTeamCombo(false);
        }
      }

      // Hero + NPC squad auto-fire with forward lunges, bolts & crescent slashes!
      b.autoAtkTimer -= step;
      if (b.autoAtkTimer <= 0 && this.activeBattle) {
        b.autoAtkTimer = b.eqPot === 'frenzy' ? 0.65 : 0.88;
        const sqIds = this.run.squadIds || [];
        if (b.charge < 100) {
          const sqDmg = Math.max(1, 1 + Math.floor(sqIds.length / 2) + (this.run.atkBonus > 0 ? 1 : 0));
          b.charge = Math.min(100, b.charge + Math.round(14 * chargeMult));
          b.heroLunge = { t: 0, dur: 0.32, style: 'normal' };
          this._spawnSlashVfx(enemyHitX - 6, enemyHitY, '#fde047', 1.0, (Math.random() - 0.5) * 0.7);
          if (sqIds.length > 0) {
            const pickIdx = (b.nextNpcIdx || 0) % sqIds.length;
            b.nextNpcIdx = pickIdx + 1;
            const pickId = sqIds[pickIdx];
            b.npcLunges[pickId] = { t: 0, dur: 0.34 };
            const nPos = this._getBattleNpcSlotPos(pickIdx, vW, vGY);
            const boltCols = ['#4ade80', '#38bdf8', '#fbbf24'];
            this._spawnNpcBolt(nPos.x + 14, nPos.y - 26, enemyHitX, enemyHitY, boltCols[pickIdx % boltCols.length]);
          }
          this._dealBattleDamage(sqDmg, false, 0.74, 0.42);
        }
      }
    }

    // Update floaters, popups, dust puffs
    Object.keys(this.npcPopups).forEach((k) => {
      this.npcPopups[k].timer -= step;
      if (this.npcPopups[k].timer <= 0) delete this.npcPopups[k];
    });
    for (let i = this.roadFloaters.length - 1; i >= 0; i--) {
      const f = this.roadFloaters[i];
      f.life -= step;
      f.yFrac -= step * 0.14;
      if (f.life <= 0) this.roadFloaters.splice(i, 1);
    }
    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const p = this.dustPuffs[i];
      p.life -= step;
      p.r += step * 8;
      if (p.life <= 0) this.dustPuffs.splice(i, 1);
    }

    // Update flying loot icons arcing to top HUD targets
    for (let i = this.flyingLoots.length - 1; i >= 0; i--) {
      const fl = this.flyingLoots[i];
      if (fl.delay > 0) {
        fl.delay -= step;
        continue;
      }
      fl.t += step / fl.dur;
      if (fl.t >= 1) {
        const dst = this._getLootTarget(fl.key);
        const meta = LOOT_META[fl.key];
        this.hudIconPulses[fl.key] = {
          timer: 0.45,
          maxTimer: 0.45,
          delta: fl.amt > 0 ? fl.amt : (this.hudIconPulses[fl.key]?.delta || 0),
        };
        this._spawnHudSparks(dst.x, dst.y, meta?.color || '#fde047', fl.amt > 0 ? 7 : 4);
        this.flyingLoots.splice(i, 1);
      }
    }

    // Decay HUD icon arrival pulses
    Object.keys(this.hudIconPulses).forEach((k) => {
      this.hudIconPulses[k].timer -= step;
      if (this.hudIconPulses[k].timer <= 0) delete this.hudIconPulses[k];
    });

    // Update HUD sparkle bursts
    for (let i = this.hudSparks.length - 1; i >= 0; i--) {
      const sp = this.hudSparks[i];
      sp.x += sp.vx * step;
      sp.y += sp.vy * step;
      sp.vx *= 0.92;
      sp.vy *= 0.92;
      sp.life -= step;
      if (sp.life <= 0) this.hudSparks.splice(i, 1);
    }

    // Update auto-fading WHO-got-WHAT chips
    for (let i = this.lootBanners.length - 1; i >= 0; i--) {
      this.lootBanners[i].timer -= step;
      if (this.lootBanners[i].timer <= 0) this.lootBanners.splice(i, 1);
    }

    // Decay celebratory pop rings on camp seats after dropping an NPC
    Object.keys(this.campPopAnim).forEach((k) => {
      this.campPopAnim[k] -= step;
      if (this.campPopAnim[k] <= 0) delete this.campPopAnim[k];
    });
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();
    this.setViewport(W, H);

    // Full-screen seamless golden lantern road strip anchored at H * 0.76
    const roadLineFrac = 0.55;
    const bgH = Math.round(H * 1.40);
    const bgY = Math.min(0, Math.max(H - bgH, Math.round(H * 0.76 - roadLineFrac * bgH)));
    const groundY = Math.round(bgY + roadLineFrac * bgH);
    this.lastGroundY = groundY;

    const topBarY = safeTop + 14;
    const topBarH = 58;
    this.lastTopBarBottom = topBarY + topBarH;
    const bottomPad = safeBottom + 12;
    const blocked = this.hasBlockingModal();

    // 1. Full-Screen Horizontal Side-Scrolling Forest Road World (with live interactive camp before departure!)
    this._renderFullScreenRoad(ctx, W, H, bgY, bgH, groundY, topBarY + topBarH + 8, blocked ? null : hits);

    // 2. Two-row Top Resource Bar (exact landing targets for flying loot icons!)
    this._renderTopBar(ctx, W, topBarY, topBarH, hits);

    // 3. Minimal Context Overlays (bottom 4-tab nav, old idle setup card, bottom bag dock & battle dock removed!)
    const departT = this.run ? (this.run.departT ?? 1) : 0;
    if (this.run && this.activeEvent && !this.activeBattle) {
      // Float below the road when there's comfortable room, otherwise cleanly above the party in the misty canopy!
      const belowTop = groundY + 18;
      const belowSpace = H - bottomPad - belowTop;
      const useBelow = belowSpace >= 174;
      const cardTop = useBelow ? belowTop : topBarY + topBarH + 64;
      const maxCardH = useBelow ? belowSpace : Math.max(175, groundY - 118 - cardTop);
      this._renderFloatingEventCard(ctx, W, cardTop, maxCardH, blocked ? null : hits);
    } else if (this.run) {
      if (departT < 0.36) {
        const btnFade = Math.max(0, 1 - departT / 0.36);
        ctx.save();
        ctx.globalAlpha = btnFade;
        ctx.translate(0, (1 - btnFade) * 16);
        this._renderIdleStartButton(ctx, W, H, groundY, safeBottom, null);
        ctx.restore();
      }
    } else {
      // Only a single primary Start Expedition button placed cleanly below the road!
      this._renderIdleStartButton(ctx, W, H, groundY, safeBottom, blocked ? null : hits);
    }

    // 4. Loot Attribution Chips + Flying Icons arcing right to top HUD icons + Landing Sparks
    this._renderLootFeedbackLayer(ctx, W, topBarY + topBarH + (this.run ? 66 : 12));

    // 5. System Drawers & Result Modals
    if (this.activeDrawer === 'npc') {
      hits.clearGestures?.();
      this._renderTopNpcTray(ctx, W, H, topBarY + topBarH + 8, hits);
    } else if (this.activeDrawer === 'cauldron') {
      hits.clearGestures?.();
      this._renderCauldronSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits);
    } else if (this.activeDrawer) {
      hits.clearGestures?.();
      this._renderActiveDrawer(ctx, W, H, safeTop, safeBottom, hits);
    }
    if (this.brewing && this.activeDrawer !== 'cauldron') {
      hits.clearGestures?.();
      this._renderBrewingOverlay(ctx, W, H, hits);
    }
    if (this.riskChoice) {
      hits.clearGestures?.();
      this._renderRiskChoiceModal(ctx, W, H, hits);
    }
    if (this.expeditionResult) {
      hits.clearGestures?.();
      this._renderResultCard(ctx, W, H, hits);
    }

    // 6. Floating NPC Drag Ghost (always topmost when dragging out of the top NPC tray!)
    if (this.draggingNpc && this.draggingNpc.mode === 'drag') {
      this._renderDraggingNpcGhost(ctx, W, groundY);
    }

    if (this.toastMsg) {
      ctx.save();
      ctx.font = `800 10.5px ${FONT_STACK}`;
      const tw = Math.min(W - 24, Math.max(160, ctx.measureText(this.toastMsg).width + 30));
      const ty = this.activeDrawer === 'npc'
        ? this.lastNpcTrayBottom + 8
        : this.run ? topBarY + topBarH + 66 : topBarY + topBarH + 14;
      drawActivityHeaderPlaque(ctx, 'mist', (W - tw) / 2, ty, tw, 30, {
        radius: 10, borderWidth: 1.6,
      });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(this.toastMsg, W / 2, ty + 15, tw - 16);
      ctx.restore();
    }
  }

  _drawTopResourceCell(ctx, key, val, runAdd, color, ix, iy, iconSz) {
    this.hudIconTargets[key] = { x: ix, y: iy };
    const pulse = this.hudIconPulses[key];
    const pRatio = pulse ? Math.max(0, pulse.timer / pulse.maxTimer) : 0;
    const scale = 1 + Math.sin(pRatio * Math.PI) * 0.45;
    const meta = LOOT_META[key];

    if (pRatio > 0) {
      ctx.save();
      ctx.strokeStyle = meta?.color || '#fde047';
      ctx.globalAlpha = pRatio * 0.9;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ix, iy, iconSz * 0.58 + (1 - pRatio) * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(scale, scale);
    drawLootIcon(ctx, key, 0, 0, iconSz);
    ctx.restore();

    const numText = val >= 10000 ? `${(val / 1000).toFixed(1)}k` : `${val}`;
    drawOutlinedText(ctx, numText, ix + iconSz * 0.5 + 2, iy, {
      font: `900 10px ${FONT_NUM}`, fill: pRatio > 0 ? '#fef08a' : color, stroke: '#1b1006', lineWidth: 2.3, align: 'left',
    });

    if (runAdd > 0) {
      const addLabel = `+${runAdd}`;
      const numW = Math.min(28, numText.length * 6.2);
      drawOutlinedText(ctx, addLabel, ix + iconSz * 0.5 + 3 + numW, iy - 6.5, {
        font: `900 7.5px ${FONT_NUM}`, fill: '#fde047', stroke: '#1b1006', lineWidth: 2.1, align: 'left',
      });
    }
  }

  _renderTopBar(ctx, W, y, h, hits) {
    const herbs = this.save.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 };
    const essence = this.save.mistEssence || 0;
    const sampleSum = Object.values(this.save.mistSamples || {}).reduce((s, v) => s + Number(v || 0), 0);
    const runBag = this.run?.bag;
    const runSampleSum = runBag ? Object.values(runBag.samples || {}).reduce((s, v) => s + Number(v || 0), 0) : 0;
    const barX = 16;
    const barW = W - 32;
    const mistHudSprite = getSprite('activity_hud_mist');
    if (!mistHudSprite) getArt(GAME_IMAGES.activityHudMist);

    drawActivityHudBanner(ctx, mistHudSprite, 'mist', barX, y, barW, h);
    const btnX = barX + 10;
    const btnW = 54;
    drawActivityActionButton(ctx, btnX, y + 10, btnW, h - 20, { radius: 9, tone: 'bronze', faceted: true, lipDepth: 1.5 });
    drawVectorIcon(ctx, 'arrowLeft', btnX + 12, y + h / 2, 11.5, '#fef3c7', 2.4);
    drawOutlinedText(ctx, '回村', btnX + 21, y + h / 2, { font: `900 10px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#1b1006', lineWidth: 2.3, align: 'left' });
    hits.add(btnX - 2, y + 6, btnW + 4, h - 12, () => {
      soundFX.playClick();
      if (this.run) this._finishRun(true, '已携带沿途收获回到村庄！', false);
      if (this.onExitToHomeland) this.onExitToHomeland();
    });

    const row1 = [
      { key: 'moonleaf', val: herbs.moonleaf || 0, add: runBag?.herbs?.moonleaf || 0, color: '#86efac' },
      { key: 'sunspore', val: herbs.sunspore || 0, add: runBag?.herbs?.sunspore || 0, color: '#7dd3fc' },
      { key: 'abyssmoss', val: herbs.abyssmoss || 0, add: runBag?.herbs?.abyssmoss || 0, color: '#d8b4fe' },
      { key: 'essence', val: essence, add: runBag?.essence || 0, color: '#fde047' },
    ];
    const row2 = [
      { key: 'coins', val: Math.floor(this.save.coins || 0), add: runBag?.coins || 0, color: '#fef08a' },
      { key: 'gems', val: Math.floor(this.save.gems || 0), add: runBag?.gems || 0, color: '#93c5fd' },
      { key: 'sample', val: sampleSum, add: runSampleSum, color: '#5eead4' },
      { key: 'tickets', val: Math.floor(this.save.tickets || 0), add: runBag?.tickets || 0, color: '#fda4af' },
    ];

    const startX = btnX + btnW + 8;
    const sw = (barX + barW - 10 - startX) / 4;
    row1.forEach((it, idx) => {
      const ix = startX + idx * sw + 10;
      this._drawTopResourceCell(ctx, it.key, it.val, it.add, it.color, ix, y + 19, 15.5);
    });
    row2.forEach((it, idx) => {
      const ix = startX + idx * sw + 10;
      this._drawTopResourceCell(ctx, it.key, it.val, it.add, it.color, ix, y + 40, 14.5);
    });
  }

  _renderLootFeedbackLayer(ctx, W, bannerStartY) {
    // 1. Compact auto-fading WHO-got-WHAT chips (max 3, slides softly from left, zero prose!)
    const activeEventBlocking = Boolean(this.run && this.activeEvent);
    if (!activeEventBlocking && this.lootBanners.length > 0) {
      this.lootBanners.forEach((b, idx) => {
        const age = b.maxTimer - b.timer;
        const enter = Math.min(1, age / 0.18);
        const exit = Math.min(1, b.timer / 0.35);
        const alpha = Math.max(0, Math.min(1, enter * exit));
        const meta = LOOT_META[b.key] || { label: b.key, color: '#fde047' };
        const text = `${b.whoLabel} 获得 ${meta.label} +${b.amt}`;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 9.5px ${FONT_STACK}`;
        const pillW = Math.min(W - 28, Math.max(152, ctx.measureText(text).width + 58));
        const px = 12 - (1 - enter) * 18;
        const py = bannerStartY + idx * 27;

        ctx.fillStyle = 'rgba(36, 21, 9, 0.90)';
        ctx.strokeStyle = meta.color || '#d9a441';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(px, py, pillW, 23, 11.5);
        ctx.fill();
        ctx.stroke();

        // Source avatar (exact NPC portrait or hero/prop badge)
        if (b.npcId) {
          drawNpcAvatarCircle(ctx, b.npcId, px + 13, py + 11.5, 9, meta.color || '#fde047');
        } else {
          ctx.fillStyle = b.sourceType === 'battle' ? '#7f1d1d' : b.sourceType === 'prop' ? '#78350f' : '#14532d';
          ctx.beginPath();
          ctx.arc(px + 13, py + 11.5, 8.5, 0, Math.PI * 2);
          ctx.fill();
          drawVectorIcon(ctx, b.sourceType === 'battle' ? 'flame' : b.sourceType === 'prop' ? 'gem' : 'star', px + 13, py + 11.5, 10, '#fde047', 2);
        }

        // Item icon
        drawLootIcon(ctx, b.key, px + pillW - 14, py + 11.5, 15);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef3c7';
        ctx.fillText(text, px + 26, py + 12, pillW - 46);
        ctx.restore();
      });
    }

    // 2. Flying item icons arcing smoothly into their exact matching top HUD icon!
    this.flyingLoots.forEach((fl) => {
      if (fl.delay > 0) return;
      const p = Math.max(0, Math.min(1, fl.t));
      // Smooth easeInOut cubic
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const inv = 1 - e;
      const dst = this._getLootTarget(fl.key);
      const x = inv * inv * fl.startX + 2 * inv * e * fl.ctrlX + e * e * dst.x;
      const y = inv * inv * fl.startY + 2 * inv * e * fl.ctrlY + e * e * dst.y;
      const meta = LOOT_META[fl.key];
      const sz = fl.size * (0.95 + Math.sin(p * Math.PI) * 0.32 - p * 0.16);

      ctx.save();
      // Subtle glow halo trailing behind the flying item
      ctx.fillStyle = meta?.color || '#fde047';
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(x, y, sz * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      drawLootIcon(ctx, fl.key, x, y, sz);
      ctx.restore();
    });

    // 3. Sparkle burst particles when items arrive at top HUD icons
    this.hudSparks.forEach((sp) => {
      const a = Math.max(0, sp.life / sp.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * (0.5 + a * 0.7), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // World-locked alternating mirror-tiling so non-seamless parallax edges connect with zero vertical seams
  _drawMirroredTiledStrip(ctx, img, scrollDist, y, tileW, tileH, W) {
    const startIdx = Math.floor(scrollDist / tileW);
    const offset = scrollDist - startIdx * tileW;
    for (let i = 0; i * tileW - offset < W + tileW; i++) {
      const tileIdx = startIdx + i;
      const tx = Math.floor(i * tileW - offset);
      const flip = ((tileIdx % 2) + 2) % 2 === 1;
      if (flip) {
        ctx.save();
        ctx.translate(tx + tileW + 1, y);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, tileW + 1, tileH);
        ctx.restore();
      } else {
        ctx.drawImage(img, tx, y, tileW + 1, tileH);
      }
    }
  }

  _renderFullScreenRoad(ctx, W, H, bgY, bgH, groundY, progY, hits) {
    const roadBg = getArt(GAME_IMAGES.mistRoadBg);

    const farBg = getArt(GAME_IMAGES.mistParallaxFar);
    const roadArch = getMistRoadArchCutout() || roadBg;

    // 0. Far Misty Forest Valley (slow 0.18× parallax behind main archway!)
    if (farBg && farBg.width && farBg.height) {
      const farH = Math.max(Math.round(groundY * 1.06), Math.round(H * 0.6));
      const farW = Math.round((farBg.width / farBg.height) * farH);
      this._drawMirroredTiledStrip(ctx, farBg, this.roadScrollX * 0.18, 0, farW, farH, W);
    } else {
      ctx.fillStyle = '#154434';
      ctx.fillRect(0, 0, W, H);
    }

    // 0.5. Softly drifting diagonal emerald-gold mist beams (0.28× parallax depth!)
    ctx.save();
    const beamTileW = 260;
    const beamOff = ((this.roadScrollX * 0.28 + this.animTime * 4) % beamTileW + beamTileW) % beamTileW;
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = '#a7f3d0';
    for (let bx = -beamOff - 120; bx < W + beamTileW; bx += beamTileW) {
      ctx.beginPath();
      ctx.moveTo(bx + 60, 0);
      ctx.lineTo(bx + 115, 0);
      ctx.lineTo(bx + 15, groundY * 0.98);
      ctx.lineTo(bx - 52, groundY * 0.98);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 0.8. Low Drifting Valley Mist Veil (0.46× parallax!)
    const mistTileW = 300;
    const mistOff = ((this.roadScrollX * 0.46 + this.animTime * 8) % mistTileW + mistTileW) % mistTileW;
    ctx.save();
    for (let mx = -mistOff - 80; mx < W + mistTileW; mx += mistTileW) {
      const mg = ctx.createRadialGradient(mx + 140, groundY * 0.72, 10, mx + 140, groundY * 0.72, 120);
      mg.addColorStop(0, 'rgba(167, 243, 208, 0.22)');
      mg.addColorStop(1, 'rgba(167, 243, 208, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(mx, groundY * 0.35, 280, groundY * 0.65);
    }
    ctx.restore();

    // 0.9. Intact Towering Midground Storybook Trees (0.58× parallax cleanly behind the golden lantern road!)
    const midTrees = getMistMidTreesCutout();
    if (midTrees && midTrees.width && midTrees.height) {
      const midH = Math.round(H * 0.90);
      const midW = Math.round((midTrees.width / midTrees.height) * midH);
      const midY = Math.round(groundY - 0.87 * midH);
      this._drawMirroredTiledStrip(ctx, midTrees, this.roadScrollX * 0.58, midY, midW, midH, W);
    }

    // 1. Midground Playable Horizontal Enchanted Lantern Road (1.00× PIXEL-LOCKED, open grassy seams!)
    if (roadArch && roadArch.width && roadArch.height) {
      const tileW = Math.round((roadArch.width / roadArch.height) * bgH);
      this._drawMirroredTiledStrip(ctx, roadArch, this.roadScrollX, bgY, tileW, bgH, W);
    } else {
      ctx.fillStyle = '#154434';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#b5925d';
      ctx.fillRect(0, groundY - 22, W, 52);
    }

    // Subtle twilight gradient along top/bottom for crisp HUD legibility
    const topV = ctx.createLinearGradient(0, 0, 0, progY + 46);
    topV.addColorStop(0, 'rgba(6, 18, 12, 0.56)');
    topV.addColorStop(1, 'rgba(6, 18, 12, 0)');
    ctx.fillStyle = topV;
    ctx.fillRect(0, 0, W, progY + 46);

    const botV = ctx.createLinearGradient(0, H - 140, 0, H);
    botV.addColorStop(0, 'rgba(6, 18, 12, 0)');
    botV.addColorStop(1, 'rgba(6, 18, 12, 0.55)');
    ctx.fillStyle = botV;
    ctx.fillRect(0, H - 140, W, 140);

    // Floating enchanted fireflies across full sky/canopy
    this.ambientFireflies.forEach((f) => {
      const fx = f.x * W;
      const fy = 70 + f.y * (groundY - 120) + Math.sin(this.animTime * 2.5 + f.phase) * 5;
      const a = 0.35 + Math.sin(this.animTime * 4 + f.phase) * 0.35;
      ctx.fillStyle = `rgba(254, 240, 138, ${a})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const haltX = W * 0.72;
    const heroAnchorX = (this.run ? 0.42 : 0.44) * W;

    // World-locked dust puffs right under marching boots
    if (this.run) {
      this.dustPuffs.forEach((p) => {
        const px = heroAnchorX + (p.worldDist - this.run.dist) * PX_PER_METER;
        if (px < -16 || px > W + 16) return;
        ctx.fillStyle = `rgba(245, 222, 179, ${Math.max(0, p.life * 0.9)})`;
        ctx.beginPath();
        ctx.arc(px, groundY + 1, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Pre-departure interactive camp scene: Hero & NPCs gathered around the camping cauldron, flanked by Ancient Tree & Tent!
    if (!this.run) {
      this._renderCampScene(ctx, W, groundY, hits);
    }

    // World-locked approaching / active / passed road props & monsters
    if (this.run) {
      this.run.events.forEach((ev) => {
        if (ev.resolved && (ev.kind === 'monster' || ev.kind === 'boss')) return;
        const ex = haltX + (ev.dist - this.run.dist) * PX_PER_METER;
        if (ex < -110 || ex > W + 120) return;

        const b = this.activeBattle && this.activeBattle.ev?.id === ev.id ? this.activeBattle : null;
        const jitterX = b && b.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
        const isWasp = ev.spriteKey === 'monster_forest_wasp';
        const isHangingCage = ev.kind === 'rescue';
        const bob = isWasp
          ? Math.sin(this.animTime * 6) * 5
          : isHangingCage
            ? Math.sin(this.animTime * 2.2) * 2
            : ev.kind === 'monster' || ev.kind === 'boss'
              ? Math.sin(this.animTime * 4.5) * 1.5
              : 0;

        // Enemy coil-back anticipation, forward lunge dash & hit knockback
        const enemyCoil = b && b.warnPhase === 1 ? Math.sin(this.animTime * 14) * 3 + 10 : 0;
        const eLungeProg = b?.enemyLunge ? Math.min(1, b.enemyLunge.t / Math.max(0.01, b.enemyLunge.dur)) : 0;
        const eLungeArc = eLungeProg > 0 ? Math.sin(eLungeProg * Math.PI) : 0;
        const eLungeOffsetX = b?.enemyLunge ? -eLungeArc * (W * 0.22) : 0;
        const eLungeHopY = b?.enemyLunge ? -eLungeArc * 16 : 0;
        const eRecoilX = b && b.shakeTimer > 0 ? Math.min(1, b.shakeTimer / 0.2) * 8 : 0;
        const exDraw = ex + enemyCoil + eLungeOffsetX + eRecoilX + jitterX;

        const sz = ev.kind === 'boss' ? 104 : ev.kind === 'monster' ? 84 : 80;
        const drawY = (isHangingCage
          ? groundY - sz - 30 + bob
          : isWasp
            ? groundY - sz - 20 + bob
            : groundY - sz + 4 + bob) + eLungeHopY;

        ctx.save();
        if (ev.resolved) ctx.globalAlpha = 0.72;
        ctx.fillStyle = 'rgba(10, 22, 14, 0.38)';
        ctx.beginPath();
        ctx.ellipse(
          ex + enemyCoil + eLungeOffsetX + jitterX,
          ev.kind === 'campfire' ? groundY - 7 : groundY,
          ev.kind === 'boss' ? 32 : ev.kind === 'campfire' ? 26 : 24,
          ev.kind === 'campfire' ? 8 : 6,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        if (isHangingCage) {
          ctx.strokeStyle = '#5c3a1a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ex, 0);
          ctx.lineTo(ex, drawY + 12);
          ctx.stroke();
        }

        if (b && b.enemyLunge && eLungeArc > 0.25) {
          ctx.save();
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.65)';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          for (let li = 0; li < 3; li++) {
            const ly = drawY + sz * (0.3 + li * 0.2);
            ctx.beginPath();
            ctx.moveTo(exDraw + sz * 0.35, ly);
            ctx.lineTo(exDraw + sz * 0.35 + 26 + li * 8, ly);
            ctx.stroke();
          }
          ctx.restore();
        }

        const isMysteryFog = Boolean(!ev.resolved && ev.hidden && !ev.revealed);
        if (b && b.warnPhase === 1) {
          const wProg = Math.max(0, Math.min(1, b.enemyTimer / 0.95));
          ctx.save();
          // Outer target golden ring
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(exDraw, drawY + sz * 0.5, 40, 0, Math.PI * 2);
          ctx.stroke();
          // Shrinking crimson parry ring
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(exDraw, drawY + sz * 0.5, 38 + wProg * 36, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (isMysteryFog) {
          // Swirling shrouded mystery fog silhouette until approached!
          ctx.save();
          const pulse = 0.85 + 0.15 * Math.sin(this.animTime * 4.5);
          const fogG = ctx.createRadialGradient(exDraw, drawY + sz * 0.5, 6, exDraw, drawY + sz * 0.5, sz * 0.58 * pulse);
          fogG.addColorStop(0, 'rgba(167, 243, 208, 0.72)');
          fogG.addColorStop(0.55, 'rgba(56, 189, 248, 0.34)');
          fogG.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = fogG;
          ctx.beginPath();
          ctx.arc(exDraw, drawY + sz * 0.5, sz * 0.58 * pulse, 0, Math.PI * 2);
          ctx.fill();
          drawOutlinedText(ctx, '?', exDraw, drawY + sz * 0.48, {
            font: `900 32px ${FONT_NUM}`, fill: '#e0f2fe', stroke: '#082f49', lineWidth: 4,
          });
          drawOutlinedText(ctx, '迷雾奇遇', exDraw, drawY - 8, {
            font: `900 10px ${FONT_STACK}`, fill: '#7dd3fc', stroke: '#082f49', lineWidth: 2.6,
          });
          ctx.restore();
        } else {
          const sp = ev.kind === 'monster' || ev.kind === 'boss' ? getSprite(ev.spriteKey) : getMistRoadPropIcon(ev.spriteKey);
          if (sp) {
            ctx.drawImage(sp, exDraw - sz / 2, drawY, sz, sz);
            if (b && b.enemyFlash > 0) {
              ctx.save();
              ctx.globalAlpha = Math.min(0.65, (b.enemyFlash / 0.22) * 0.65);
              ctx.fillStyle = '#fffbeb';
              ctx.beginPath();
              ctx.arc(exDraw, drawY + sz * 0.5, sz * 0.36, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          } else {
            drawVectorIcon(ctx, ev.kind === 'chest' ? 'gem' : 'flame', ex, groundY - 34, 30, '#fde047', 2.5);
          }

          const def = ROAD_EVENT_DEFS[ev.kind];
          if (b) {
            const bw = 82;
            const eRatio = Math.max(0, Math.min(1, b.enemyHp / Math.max(1, b.enemyMaxHp)));
            const eTrail = Math.max(eRatio, Math.min(1, (b.enemyHpTrail ?? b.enemyHp) / Math.max(1, b.enemyMaxHp)));
            ctx.fillStyle = '#291708';
            ctx.beginPath(); ctx.roundRect(ex + jitterX - bw / 2, drawY - 14, bw, 11, 5.5); ctx.fill();
            if (eTrail > eRatio) {
              ctx.fillStyle = '#fde68a';
              ctx.beginPath(); ctx.roundRect(ex + jitterX - bw / 2 + 1.5, drawY - 12.5, (bw - 3) * eTrail, 8, 4); ctx.fill();
            }
            ctx.fillStyle = b.armorShredTimer > 0 ? '#c084fc' : b.isFrenzy ? '#a855f7' : b.isElite ? '#f59e0b' : '#ef4444';
            if (eRatio > 0) {
              ctx.beginPath(); ctx.roundRect(ex + jitterX - bw / 2 + 1.5, drawY - 12.5, (bw - 3) * eRatio, 8, 4); ctx.fill();
            }
            drawOutlinedText(ctx, `${b.enemyHp}/${b.enemyMaxHp}`, ex + jitterX, drawY - 24, {
              font: `900 10.5px ${FONT_NUM}`, fill: b.warnPhase === 1 ? '#fca5a5' : '#fef3c7', stroke: '#1c1208', lineWidth: 2.6,
            });
            if (b.warnPhase === 1) {
              drawOutlinedText(ctx, '点击格挡!', exDraw, drawY + sz + 12, {
                font: `900 12px ${FONT_STACK}`, fill: '#fde047', stroke: '#7f1d1d', lineWidth: 3.2,
              });
            }
            if (hits) {
              hits.add(exDraw - sz * 0.65, drawY - 16, sz * 1.3, sz + 36, () => {
                this._triggerBattleSlash();
              });
            }
          } else if (!ev.resolved && def) {
            drawOutlinedText(ctx, ev.rareTwist === 'treasure' ? '秘藏·' + def.title : ev.rareTwist === 'elite' ? '精英·' + def.title : def.title, ex, drawY - 8, {
              font: `900 10px ${FONT_STACK}`, fill: ev.rareTwist ? '#fde047' : def.badgeColor, stroke: '#052e16', lineWidth: 2.6,
            });
          }
        }
        ctx.restore();
      });

      const depT = Math.min(1, this.run.departT ?? 1);
      const depFrom = this.run.departFrom;
      const runScrollDelta = this.roadScrollX - (this.run.startScrollX || 0);
      const easeOut = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

      // Keep the camping cauldron anchored in world space so it scrolls naturally off the left as the squad leaves!
      if (depFrom?.caul) {
        const caulWorldX = depFrom.caul.x - runScrollDelta;
        if (caulWorldX > -140) {
          const caulBaseY = depFrom.caul.y;
          const flicker = 0.92 + 0.08 * Math.sin(this.animTime * 11) + 0.04 * Math.cos(this.animTime * 19);
          ctx.save();
          const glow = ctx.createRadialGradient(caulWorldX, caulBaseY - 10, 6, caulWorldX, caulBaseY - 4, 128 * flicker);
          glow.addColorStop(0, 'rgba(251, 146, 60, 0.38)');
          glow.addColorStop(0.45, 'rgba(74, 222, 128, 0.14)');
          glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.ellipse(caulWorldX, caulBaseY - 4, 132 * flicker, 36 * flicker, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          const caulImg = getMistRoadPropIcon('campfire');
          ctx.fillStyle = 'rgba(10, 22, 14, 0.40)';
          ctx.beginPath();
          ctx.ellipse(caulWorldX, caulBaseY - 9, 31, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          const caulBox = this._drawPropFitted(ctx, caulImg, caulWorldX, caulBaseY + 1, 88);

          ctx.save();
          for (let i = 0; i < 4; i++) {
            const p = (this.animTime * 0.72 + i * 0.25) % 1;
            const sx = caulWorldX + Math.sin(this.animTime * 3 + i * 2.1) * 11;
            const sy = caulBox.y + 24 - p * 30;
            ctx.globalAlpha = (1 - p) * 0.85;
            ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#fde047';
            ctx.beginPath();
            ctx.arc(sx, sy, 2 + (1 - p) * 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          // Fade out camp sign badges & empty seat cushions right as the squad sets off
          if (depT < 0.36) {
            const bFade = Math.max(0, 1 - depT / 0.36);
            ctx.save();
            ctx.globalAlpha = bFade;
            (depFrom.emptySeats || []).forEach((es) => {
              const ex = es.x - runScrollDelta;
              ctx.fillStyle = 'rgba(16, 36, 22, 0.48)';
              ctx.strokeStyle = 'rgba(254, 243, 199, 0.72)';
              ctx.lineWidth = 1.7;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.ellipse(ex, es.y + 1, 18, 6.8, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.setLineDash([]);
            });
            this._drawCampSignBadge(ctx, caulWorldX, caulBox.y + 2, '炼金', 'flask', '#4ade80', {});
            if (depFrom.spirit) {
              this._drawCampSignBadge(ctx, depFrom.spirit.x - runScrollDelta, depFrom.spirit.y - 78, '林灵', 'book', '#38bdf8', {});
            }
            this._drawCampSignBadge(ctx, W * 0.78 - runScrollDelta, caulBox.y + 2, `同伴 ${depFrom.deployedCount ?? 0}/3`, 'users', '#fde047', {});
            ctx.restore();
          }
        }
      }

      // Floating Forest Spirit Guide (林灵) glides cleanly above NPC backline during combat (zero overlap with Hero shield bar!)
      const marching = !this.activeEvent && !this.activeBattle && !this.riskChoice && this.regroupTimer <= 0;
      const formEase = easeOut(this.combatFormationT);
      const spEase = easeOut(depT / 0.9);
      const spMarchX = heroAnchorX + 26;
      const spMarchY = groundY - 88;
      const spTargetX = spMarchX + (W * 0.25 - spMarchX) * formEase;
      const spTargetY = spMarchY + (groundY - 96 - spMarchY) * formEase;
      const spX = depFrom?.spirit ? depFrom.spirit.x + (spTargetX - depFrom.spirit.x) * spEase : spTargetX;
      const spY = depFrom?.spirit
        ? depFrom.spirit.y + (spTargetY - depFrom.spirit.y) * spEase - Math.sin(spEase * Math.PI) * 32
        : spTargetY;
      const spH = 68 + (48 - 68) * spEase;
      this._drawSpiritGuideCompanion(ctx, spX, spY, spH, {
        trailing: marching && depT > 0.25,
        bobAmp: marching ? 4.5 : 3.2,
      });

      // Marching Companion NPC Formation smoothly easing into staggered RPG battle flanks during combat!
      const squadIds = this.run.squadIds;
      const npcEase = easeOut(depT / 0.85);
      const npcOverheadQueue = [];
      squadIds.slice().reverse().forEach((npcId, revIdx) => {
        const idx = squadIds.length - 1 - revIdx;
        const marchX = (0.3 - idx * 0.105) * W;
        const battleSlot = this._getBattleNpcSlotPos(idx, W, groundY);
        const targetX = marchX + (battleSlot.x - marchX) * formEase;
        const targetY = groundY + (battleSlot.y - groundY) * formEase;
        const fromNpc = depFrom?.npcs?.[npcId];
        const nLunge = this.activeBattle?.npcLunges?.[npcId];
        const nLungeArc = nLunge ? Math.sin(Math.min(1, nLunge.t / Math.max(0.01, nLunge.dur)) * Math.PI) : 0;
        const nx = (fromNpc ? fromNpc.x + (targetX - fromNpc.x) * npcEase : targetX) + nLungeArc * 40;
        const ny = fromNpc ? fromNpc.y + (targetY - fromNpc.y) * npcEase : targetY;
        const pop = this.npcPopups[npcId];
        const popRatio = pop ? Math.max(0, pop.timer / (pop.maxTimer || 1.7)) : 0;
        const readyHop = depT < 0.24 ? Math.sin((depT / 0.24) * Math.PI) * 9 : 0;
        const victoryHop = this.regroupTimer > 0 ? Math.abs(Math.sin(this.animTime * 15 + idx * 1.1)) * 7 : 0;
        const hop = pop
          ? Math.abs(Math.sin(this.animTime * 16)) * 10
          : nLungeArc > 0
            ? nLungeArc * 12
            : marching
              ? readyHop + Math.abs(Math.sin(this.animTime * 11 * this.marchSpeed + idx * 1.4)) * (depT < 0.2 ? 2 : 5)
              : victoryHop + Math.sin(this.animTime * 2.8 + idx) * 1.8;
        const bodySz = 56 + 2 * npcEase;
        const body = getNpcIcon(npcId);

        if (pop) {
          const pMeta = LOOT_META[pop.itemKey];
          ctx.save();
          ctx.strokeStyle = pMeta?.color || '#fde047';
          ctx.globalAlpha = 0.45 + popRatio * 0.55;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.ellipse(nx, ny + 2, 22 + (1 - popRatio) * 8, 7.5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = 'rgba(10, 22, 14, 0.38)';
        ctx.beginPath();
        ctx.ellipse(nx, ny + 2, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (nLungeArc > 0.25) {
          ctx.save();
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.65)';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(nx - 22, ny - 26 - hop);
          ctx.lineTo(nx - 42, ny - 26 - hop);
          ctx.stroke();
          ctx.restore();
        }
        if (body) ctx.drawImage(body, nx - bodySz / 2, ny - bodySz * 0.94 - hop, bodySz, bodySz);
        else drawNpcAvatarCircle(ctx, npcId, nx, ny - 26 - hop, 17, '#fde047');

        drawOutlinedText(ctx, NPCS[npcId]?.name || '', nx, ny + 13, {
          font: `800 9px ${FONT_STACK}`, fill: pop ? '#fde047' : '#ecfdf5', stroke: '#052e16', lineWidth: 2.5,
        });

        if (pop) {
          npcOverheadQueue.push({ pop, popRatio, nx, ny, bodySz, hop });
        }
      });

      // Leading Hero Chibi smoothly stepping into frontline battle stance + forward lunge dashes!
      const heroEase = easeOut(depT / 0.82);
      const hBattleX = W * 0.45;
      const hBattleY = groundY + 4;
      const hTargetX = heroAnchorX + (hBattleX - heroAnchorX) * formEase;
      const hTargetY = groundY + (hBattleY - groundY) * formEase;
      const hLunge = this.activeBattle?.heroLunge;
      const hLungeArc = hLunge ? Math.sin(Math.min(1, hLunge.t / Math.max(0.01, hLunge.dur)) * Math.PI) : 0;
      const hDashX = hLunge ? hLungeArc * (W * (hLunge.style === 'combo' ? 0.22 : 0.16)) : 0;
      const hRecoilX = this.activeBattle && this.activeBattle.heroHitTimer > 0
        ? -Math.min(1, this.activeBattle.heroHitTimer / 0.26) * 9
        : 0;
      const hxBase = depFrom?.hero ? depFrom.hero.x + (hTargetX - depFrom.hero.x) * heroEase : hTargetX;
      const hy = depFrom?.hero ? depFrom.hero.y + (hTargetY - depFrom.hero.y) * heroEase : hTargetY;
      const hx = hxBase + hDashX + hRecoilX;
      const heroReadyHop = depT < 0.24 ? Math.sin((depT / 0.24) * Math.PI) * 11 : 0;
      const heroVictoryHop = this.regroupTimer > 0 ? Math.abs(Math.sin(this.animTime * 16)) * 9 : 0;
      const heroHop = hLungeArc > 0
        ? hLungeArc * (hLunge.style === 'combo' ? 22 : 13)
        : marching
          ? heroReadyHop + Math.abs(Math.sin(this.animTime * 12 * this.marchSpeed)) * (depT < 0.2 ? 2.5 : 6.5)
          : heroVictoryHop + Math.sin(this.animTime * 3) * 2;
      const heroSz = 68 + 2 * heroEase;
      const heroImg = getHeroClassChibiImage(this.save.activeHeroClass || 'gun');
      ctx.fillStyle = 'rgba(10, 22, 14, 0.38)';
      ctx.beginPath();
      ctx.ellipse(hx, hy + 2, 19, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (hLungeArc > 0.2) {
        ctx.save();
        ctx.strokeStyle = hLunge.style === 'combo' ? 'rgba(250, 204, 21, 0.82)' : 'rgba(254, 240, 138, 0.65)';
        ctx.lineWidth = hLunge.style === 'combo' ? 4 : 2.8;
        ctx.lineCap = 'round';
        for (let li = 0; li < 3; li++) {
          const ly = hy - 20 - li * 12 - heroHop * 0.6;
          ctx.beginPath();
          ctx.moveTo(hx - 24, ly);
          ctx.lineTo(hx - 54 - li * 10, ly);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (heroImg) {
        ctx.drawImage(heroImg, hx - heroSz / 2, hy - heroSz * 0.94 - heroHop, heroSz, heroSz);
        if (this.activeBattle && this.activeBattle.heroFlash > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(0.6, (this.activeBattle.heroFlash / 0.22) * 0.6);
          ctx.fillStyle = '#fca5a5';
          ctx.beginPath();
          ctx.arc(hx, hy - heroSz * 0.45 - heroHop, heroSz * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Foreground overhead UI pass: draw Hero shield/badge & ALL NPC overhead loot bubbles on top of every character sprite
      if (this.activeBattle) {
        const b = this.activeBattle;
        const hitJitter = b.heroHitTimer > 0 ? Math.sin(this.animTime * 60) * 3 : 0;
        const hbw = 62;
        const hbx = hxBase + hitJitter - hbw / 2;
        const hby = hy - heroSz - 24;
        ctx.fillStyle = '#1f2937';
        ctx.beginPath(); ctx.roundRect(hbx, hby, hbw, 10, 5); ctx.fill();
        const trailFrac = Math.max(0, Math.min(1, (b.heroHpTrail ?? this.run.hp) / Math.max(1, this.run.maxHp)));
        const hpFrac = Math.max(0, Math.min(1, this.run.hp / Math.max(1, this.run.maxHp)));
        if (trailFrac > hpFrac) {
          ctx.fillStyle = '#fca5a5';
          ctx.beginPath(); ctx.roundRect(hbx + 1.5, hby + 1.5, (hbw - 3) * trailFrac, 7, 3.5); ctx.fill();
        }
        ctx.fillStyle = b.heroHitTimer > 0 ? '#ef4444' : hpFrac <= 0.34 ? '#f97316' : '#22c55e';
        ctx.beginPath(); ctx.roundRect(hbx + 1.5, hby + 1.5, (hbw - 3) * hpFrac, 7, 3.5); ctx.fill();
        drawOutlinedText(ctx, `护盾 ${this.run.hp}/${this.run.maxHp}`, hxBase + hitJitter, hby - 7, {
          font: `900 9.5px ${FONT_NUM}`, fill: b.heroHitTimer > 0 ? '#fca5a5' : '#86efac', stroke: '#052e16', lineWidth: 2.5,
        });

        // Floating compact momentum badge between hero and enemy overhead bars (zero bottom UI!)
        const heroRatio = Math.max(0, Math.min(1, this.run.hp / Math.max(1, this.run.maxHp)));
        const enemyRatio = Math.max(0, Math.min(1, b.enemyHp / Math.max(1, b.enemyMaxHp)));
        const diff = heroRatio - enemyRatio;
        let mLabel = '势均力敌';
        let mColor = '#fde047';
        let mBg = 'rgba(113, 63, 18, 0.88)';
        if (b.stunTimer > 0) {
          mLabel = '敌方眩晕';
          mColor = '#bbf7d0';
          mBg = 'rgba(21, 128, 61, 0.92)';
        } else if (diff >= 0.16) {
          mLabel = '我方占优';
          mColor = '#86efac';
          mBg = 'rgba(20, 83, 45, 0.92)';
        } else if (diff <= -0.16) {
          mLabel = '注意危险';
          mColor = '#fecaca';
          mBg = 'rgba(153, 27, 27, 0.92)';
        }
        const mx = W * 0.57;
        const my = groundY - 134;
        ctx.save();
        ctx.fillStyle = mBg;
        ctx.strokeStyle = mColor;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(mx - 30, my - 10, 60, 20, 10); ctx.fill(); ctx.stroke();
        drawOutlinedText(ctx, mLabel, mx, my + 0.5, {
          font: `900 9.5px ${FONT_STACK}`, fill: mColor, stroke: '#1c1208', lineWidth: 2.2,
        });
        ctx.restore();
      } else {
        drawOutlinedText(ctx, '领队', hx, hy - heroSz - 6 - heroHop * 0.5, {
          font: `900 10px ${FONT_STACK}`, fill: '#fde047', stroke: '#052e16', lineWidth: 2.6,
        });
      }

      npcOverheadQueue.forEach(({ pop, popRatio, nx, ny, bodySz, hop }) => {
        const pMeta = LOOT_META[pop.itemKey];
        const py = ny - bodySz - 16 - hop * 0.5;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, popRatio * 2.2));
        ctx.fillStyle = 'rgba(6, 26, 16, 0.90)';
        ctx.strokeStyle = pMeta?.color || '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(nx - 22, py - 11, 44, 22, 11);
        ctx.fill();
        ctx.stroke();
        drawLootIcon(ctx, pop.itemKey, nx - 10, py, 16);
        drawOutlinedText(ctx, pop.text.replace(/^[^\+]+/, ''), nx + 2, py, {
          font: `900 9px ${FONT_NUM}`, fill: pMeta?.color || '#fde047', stroke: '#052e16', lineWidth: 2, align: 'left',
        });
        ctx.restore();
      });
      // Render juicy combat slashes, bolts, combo shockwaves, shield ripples & sparks right above fighters!
      this._renderBattleVfx(ctx);
    }

    // Floating loot / combat numbers anchored cleanly near groundY (never way up in the sky!)
    this.roadFloaters.forEach((f) => {
      const fx = f.xFrac * W;
      const fy = groundY - (1 - f.yFrac) * 165;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
      if (f.itemKey) {
        drawLootIcon(ctx, f.itemKey, fx - 14, fy, 19);
        drawOutlinedText(ctx, f.text, fx - 1, fy, { font: `900 12px ${FONT_NUM}`, fill: f.color, stroke: '#052e16', lineWidth: 2.8, align: 'left' });
      } else {
        drawOutlinedText(ctx, f.text, fx, fy, { font: `900 13px ${FONT_STACK}`, fill: f.color, stroke: '#1c1208', lineWidth: 3.2 });
      }
      ctx.restore();
    });

    // 2. Crisp Opaque Foreground Overhanging Canopy & Vines (fast 1.42× parallax!)
    const fgTop = getMistParallaxFgCutout(GAME_IMAGES.mistParallaxFgTop);
    if (fgTop && fgTop.width && fgTop.height) {
      const fgTopH = Math.round(H * 0.30);
      const fgTopW = Math.round((fgTop.width / fgTop.height) * fgTopH);
      this._drawMirroredTiledStrip(ctx, fgTop, this.roadScrollX * 1.42, -6, fgTopW, fgTopH, W);
    }

    // 3. Crisp Opaque Foreground Ferns, Broad Leaves & Glowing Mushrooms (fast 1.54× parallax!)
    const fgBot = getMistParallaxFgCutout(GAME_IMAGES.mistParallaxFgBot);
    if (fgBot && fgBot.width && fgBot.height) {
      const fgBotH = Math.round(H * 0.42);
      const fgBotW = Math.round((fgBot.width / fgBot.height) * fgBotH);
      this._drawMirroredTiledStrip(ctx, fgBot, this.roadScrollX * 1.54, H - fgBotH + 12, fgBotW, fgBotH, W);
    }

    // 4. Near Out-of-Focus Soft Bokeh Pollen Orbs (fastest 1.85× lens parallax!)
    ctx.save();
    this.fgBokehOrbs.forEach((orb) => {
      const span = W + 90;
      const bx = ((orb.seedX * span - this.roadScrollX * 1.85 - this.animTime * 14) % span + span) % span - 45;
      const by = orb.yFrac * H + Math.sin(this.animTime * 1.8 + orb.phase) * 9;
      const pulseA = 0.22 + (0.5 + 0.5 * Math.sin(this.animTime * 2.6 + orb.phase)) * 0.2;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, orb.r);
      if (orb.cyan) {
        g.addColorStop(0, `rgba(167, 243, 208, ${pulseA})`);
        g.addColorStop(1, 'rgba(167, 243, 208, 0)');
      } else {
        g.addColorStop(0, `rgba(254, 240, 138, ${pulseA})`);
        g.addColorStop(1, 'rgba(254, 240, 138, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, orb.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Floating Top Progress Track + Speed / Extract controls during run (smooth fade-in on departure!)
    if (this.run) {
      const depHudA = Math.max(0, Math.min(1, ((this.run.departT ?? 1) - 0.22) / 0.58));
      if (depHudA <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = depHudA;
      ctx.translate(0, (1 - depHudA) * -10);
      const pX = 12;
      const pW = W - 130;
      const pct = Math.max(0, Math.min(1, this.run.dist / this.run.length));
      ctx.fillStyle = 'rgba(36, 21, 9, 0.88)';
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(pX, progY + 2, pW, 22, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.roundRect(pX + 2, progY + 4, (pW - 4) * pct, 18, 9); ctx.fill();

      this.run.events.forEach((ev) => {
        const mx = pX + (ev.dist / this.run.length) * pW;
        const def = ROAD_EVENT_DEFS[ev.kind];
        const isUnrevealed = ev.hidden && !ev.revealed && !ev.resolved;
        ctx.fillStyle = ev.resolved ? '#fde047' : isUnrevealed ? '#7dd3fc' : def?.badgeColor || '#fef08a';
        ctx.beginPath(); ctx.arc(mx, progY + 13, ev.kind === 'boss' ? 5.5 : isUnrevealed ? 4.4 : 3.6, 0, Math.PI * 2); ctx.fill();
        if (isUnrevealed) {
          drawOutlinedText(ctx, '?', mx, progY + 13.5, { font: `900 7.5px ${FONT_NUM}`, fill: '#082f49', stroke: '#e0f2fe', lineWidth: 1.5 });
        }
      });
      drawOutlinedText(ctx, `${Math.round(this.run.dist)}/${this.run.length}m · L${this.run.depth}`, pX + pW / 2, progY + 13, {
        font: `900 9.5px ${FONT_NUM}`, fill: '#fef3c7', stroke: '#1b1006', lineWidth: 2.3,
      });

      const spX = W - 110;
      drawActivityActionButton(ctx, spX, progY, 46, 26, { radius: 8, tone: this.marchSpeed === 2 ? 'gold' : 'bronze', faceted: true, lipDepth: 1.6 });
      drawOutlinedText(ctx, `×${this.marchSpeed}`, spX + 23, progY + 13, { font: `900 10.5px ${FONT_NUM}`, fill: '#fef3c7', stroke: '#1b1006', lineWidth: 2.2 });
      if (hits && depHudA > 0.5) hits.add(spX, progY - 2, 48, 30, () => { soundFX.playClick(); this.marchSpeed = this.marchSpeed === 1 ? 2 : 1; });

      const exX = W - 58;
      drawActivityActionButton(ctx, exX, progY, 46, 26, { radius: 8, tone: 'emerald', faceted: true, lipDepth: 1.6 });
      drawOutlinedText(ctx, '撤离', exX + 23, progY + 13, { font: `900 10px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#052e16', lineWidth: 2.2 });
      if (hits && depHudA > 0.5) hits.add(exX, progY - 2, 48, 30, () => { soundFX.playClick(); this._finishRun(true, '已提前撤离，全部收获安全入库！', this.run.bossDefeated); });

      // Mini top status pill (exact targets for hp & lantern flying icons!)
      const stY = progY + 30;
      const pillW = 112;
      drawActivityHeaderPlaque(ctx, 'mist', 12, stY, pillW, 22, { radius: 11, borderWidth: 1.4 });
      this._drawTopResourceCell(ctx, 'hp', this.run.hp, 0, '#fca5a5', 26, stY + 11, 14);
      this._drawTopResourceCell(ctx, 'lantern', this.run.lantern, 0, '#fdba74', 76, stY + 11, 14);

      // Compact Forest Anomaly indicator pill next to hp/lantern!
      if (this.run.anomaly) {
        const an = this.run.anomaly;
        const ax = 132;
        const aw = Math.min(W - ax - 12, 168);
        ctx.save();
        ctx.fillStyle = 'rgba(10, 20, 16, 0.78)';
        ctx.strokeStyle = an.color;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(ax, stY, aw, 22, 11);
        ctx.fill();
        ctx.stroke();
        drawOutlinedText(ctx, `${an.name} · ${an.shortDesc}`, ax + aw / 2, stY + 11.5, {
          font: `800 8.5px ${FONT_STACK}`, fill: an.color, stroke: '#09090b', lineWidth: 2, maxWidth: aw - 12,
        });
        ctx.restore();
      }
      ctx.restore();

      // Subtle Forest Anomaly atmospheric tint overlay during the run
      if (this.run.anomaly?.tint) {
        ctx.save();
        ctx.fillStyle = this.run.anomaly.tint;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Drifting Collectible Forest Wisps (tap mid-stride for bonus loot & streak!)
      if (!this.activeBattle && !this.activeEvent && this.roadWisps.length > 0) {
        this.roadWisps.forEach((w) => {
          const wx = w.xFrac * W;
          const wy = w.y + Math.sin(this.animTime * 4.5 + w.phase) * 9;
          const meta = LOOT_META[w.itemKey] || { color: '#fde047' };
          ctx.save();
          const wg = ctx.createRadialGradient(wx, wy, 2, wx, wy, 26);
          wg.addColorStop(0, meta.color);
          wg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.65 + 0.25 * Math.sin(this.animTime * 7 + w.phase);
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.arc(wx, wy, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#fffbeb';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(wx, wy, 17, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          drawLootIcon(ctx, w.itemKey, wx, wy, 21);
          if (hits) {
            hits.add(wx - 28, wy - 28, 56, 56, () => this._catchRoadWisp(w));
          }
        });
      }

      // Interactive Combat Controls (Combo Orb + Potion Skill + Parry/Slash!) cleanly placed below the road
      if (this.activeBattle) {
        const b = this.activeBattle;
        const ctrlY = Math.min(H - 62, groundY + 62);
        const cx = W / 2;

        // 1. Team Combo Orb
        const comboX = cx - (b.eqPot ? 92 : 58);
        const comboReady = b.charge >= 100;
        ctx.save();
        ctx.fillStyle = comboReady ? 'rgba(180, 83, 9, 0.94)' : 'rgba(15, 23, 42, 0.84)';
        ctx.strokeStyle = comboReady ? '#fef08a' : 'rgba(250, 204, 21, 0.55)';
        ctx.lineWidth = comboReady ? 3 : 1.8;
        if (comboReady) { ctx.shadowColor = '#fde047'; ctx.shadowBlur = 18; }
        ctx.beginPath();
        ctx.arc(comboX, ctrlY, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Progress arc
        const cFrac = Math.min(1, b.charge / 100);
        ctx.beginPath();
        ctx.strokeStyle = comboReady ? '#fef08a' : '#facc15';
        ctx.lineWidth = 4;
        ctx.arc(comboX, ctrlY, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cFrac);
        ctx.stroke();
        ctx.restore();
        drawOutlinedText(ctx, comboReady ? '合击!' : `${Math.round(b.charge)}%`, comboX, ctrlY, {
          font: `900 11.5px ${FONT_NUM}`, fill: comboReady ? '#fefce8' : '#fde047', stroke: '#1c1208', lineWidth: 2.6,
        });
        drawOutlinedText(ctx, '合击爆发', comboX, ctrlY + 38, {
          font: `800 8.5px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#09090b', lineWidth: 2,
        });
        if (hits && comboReady) {
          hits.add(comboX - 34, ctrlY - 34, 68, 68, () => this._triggerTeamCombo(true));
        }

        // 2. Equipped Potion Active Skill Button
        if (b.eqPot) {
          const pMeta = CAULDRON_CHAMBER_META[b.eqPot] || CAULDRON_CHAMBER_META.thorns;
          const pReady = (b.potionSkillCd || 0) <= 0;
          const potX = cx;
          ctx.save();
          ctx.fillStyle = pReady ? 'rgba(10, 24, 18, 0.90)' : 'rgba(15, 23, 42, 0.80)';
          ctx.strokeStyle = pReady ? pMeta.accent : 'rgba(148, 163, 184, 0.45)';
          ctx.lineWidth = pReady ? 2.8 : 1.6;
          if (pReady) { ctx.shadowColor = pMeta.accent; ctx.shadowBlur = 16; }
          ctx.beginPath();
          ctx.arc(potX, ctrlY, 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (!pReady) {
            ctx.globalAlpha = 0.4;
          }
          drawPotionIcon(ctx, b.eqPot, potX, ctrlY - 1, 36);
          ctx.restore();
          if (!pReady) {
            drawOutlinedText(ctx, `${Math.ceil(b.potionSkillCd)}s`, potX, ctrlY, {
              font: `900 12px ${FONT_NUM}`, fill: '#ffffff', stroke: '#09090b', lineWidth: 2.8,
            });
          }
          drawOutlinedText(ctx, pMeta.skillName, potX, ctrlY + 38, {
            font: `800 8.5px ${FONT_STACK}`, fill: pReady ? pMeta.rim : '#94a3b8', stroke: '#09090b', lineWidth: 2,
          });
          if (hits && pReady) {
            hits.add(potX - 34, ctrlY - 34, 68, 68, () => this._triggerPotionSkill());
          }
        }

        // 3. Interactive Parry / Quick-Slash Button
        const actX = cx + (b.eqPot ? 92 : 58);
        const isWarn = b.warnPhase === 1;
        const pulseR = isWarn ? 32 + Math.sin(this.animTime * 22) * 3 : 30;
        ctx.save();
        ctx.fillStyle = isWarn ? 'rgba(185, 28, 28, 0.94)' : 'rgba(15, 23, 42, 0.84)';
        ctx.strokeStyle = isWarn ? '#fde047' : '#38bdf8';
        ctx.lineWidth = isWarn ? 3.2 : 2;
        if (isWarn) { ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 22; }
        ctx.beginPath();
        ctx.arc(actX, ctrlY, pulseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawVectorIcon(ctx, isWarn ? 'shield' : 'flame', actX, ctrlY - 2, 22, isWarn ? '#fde047' : '#7dd3fc', 2.4);
        drawOutlinedText(ctx, isWarn ? '立即格挡!' : '点击斩击', actX, ctrlY + 38, {
          font: `900 9px ${FONT_STACK}`, fill: isWarn ? '#fde047' : '#e0f2fe', stroke: isWarn ? '#7f1d1d' : '#082f49', lineWidth: 2.3,
        });
        if (hits) {
          hits.add(actX - 36, ctrlY - 36, 72, 72, () => this._triggerBattleSlash());
        }
      }
    }
  }

  _getCampSeats(W, groundY) {
    return [
      { slot: 'camp', x: W * 0.28, y: groundY - 14, row: 'back' },
      { slot: 'tree', x: W * 0.72, y: groundY - 14, row: 'back' },
      { slot: 'buddy', x: W * 0.66, y: groundY + 11, row: 'front' },
    ];
  }

  _getCampSeatMap(save) {
    const assign = getMistNpcAssign(save);
    const map = {
      buddy: { npcId: assign.buddy || null, saveSlot: 'buddy' },
      camp: { npcId: assign.camp || null, saveSlot: 'camp' },
      tree: { npcId: assign.tree || null, saveSlot: 'tree' },
    };
    // Preserve any legacy NPC previously parked in 'cauldron' slot by showing them in an empty camp seat
    if (assign.cauldron && !['buddy', 'camp', 'tree'].some((k) => map[k].npcId === assign.cauldron)) {
      const spare = ['buddy', 'camp', 'tree'].find((k) => !map[k].npcId);
      if (spare) map[spare] = { npcId: assign.cauldron, saveSlot: 'cauldron' };
    }
    return map;
  }

  _getDeployedCampNpcCount(save) {
    const seatMap = this._getCampSeatMap(save);
    return Object.values(seatMap).filter((s) => Boolean(s.npcId)).length;
  }

  _pickEmptyCampSlot(dropX, W, groundY) {
    const seatMap = this._getCampSeatMap(this.save);
    const seats = this._getCampSeats(W, groundY).filter((s) => !seatMap[s.slot].npcId);
    if (seats.length === 0) return null;
    if (typeof dropX === 'number' && Number.isFinite(dropX)) {
      seats.sort((a, b) => Math.abs(a.x - dropX) - Math.abs(b.x - dropX));
    }
    return seats[0].slot;
  }

  _drawCampSignBadge(ctx, cx, cy, label, icon, accent, opts = {}) {
    const { hasDot = false, active = false } = opts;
    ctx.save();
    ctx.font = `900 10px ${FONT_STACK}`;
    const tw = Math.max(54, ctx.measureText(label).width + 26);
    const bh = 22;
    const bx = cx - tw / 2;
    const by = cy - bh / 2;
    ctx.fillStyle = active ? 'rgba(18, 52, 34, 0.96)' : 'rgba(28, 17, 8, 0.88)';
    ctx.strokeStyle = active ? '#fde047' : accent;
    ctx.lineWidth = active ? 2 : 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, bh, 11);
    ctx.fill();
    ctx.stroke();

    drawVectorIcon(ctx, icon, bx + 11, cy, 11, accent, 2.2);
    drawOutlinedText(ctx, label, bx + 20, cy + 0.5, {
      font: `900 9.8px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#1c1208', lineWidth: 2, align: 'left',
    });

    if (hasDot) {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx + tw - 3, by + 3, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return { x: bx, y: by, w: tw, h: bh };
  }

  _drawPropFitted(ctx, img, cx, baseY, targetH) {
    if (!img || !img.width || !img.height) return { x: cx - 32, y: baseY - targetH, w: 64, h: targetH };
    const ratio = img.width / img.height;
    const h = targetH;
    const w = Math.round(h * ratio);
    const x = Math.round(cx - w / 2);
    const y = Math.round(baseY - h);
    ctx.drawImage(img, x, y, w, h);
    return { x, y, w, h };
  }

  _drawCampNpcSeat(ctx, seat, entry, targetHighlight, hits) {
    const { x, y, slot } = seat;
    const popTimer = this.campPopAnim[slot] || 0;
    const popRatio = popTimer > 0 ? Math.min(1, popTimer / 0.65) : 0;

    if (targetHighlight) {
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 12);
      ctx.save();
      ctx.fillStyle = `rgba(250, 204, 21, ${0.18 + pulse * 0.22})`;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 22 + pulse * 4, 8 + pulse * 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (entry.npcId) {
      const npcId = entry.npcId;
      const bodySz = 56;
      const body = getNpcIcon(npcId);
      const bounce = popRatio > 0 ? Math.sin(popRatio * Math.PI) * 18 : Math.sin(this.animTime * 2.8 + x * 0.05) * 1.8;

      if (popRatio > 0) {
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.globalAlpha = popRatio;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 20 + (1 - popRatio) * 18, 7 + (1 - popRatio) * 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(10, 22, 14, 0.42)';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (body) ctx.drawImage(body, x - bodySz / 2, y - bodySz * 0.94 - bounce, bodySz, bodySz);
      else drawNpcAvatarCircle(ctx, npcId, x, y - 26 - bounce, 17, '#fde047');

      drawOutlinedText(ctx, NPCS[npcId]?.name || '', x, y + 13, {
        font: `800 8.5px ${FONT_STACK}`, fill: '#fef9c3', stroke: '#052e16', lineWidth: 2.3,
      });

      if (hits) {
        hits.add(x - 24, y - 54, 48, 66, () => {
          soundFX.playClick();
          this.selectedNpcSlot = entry.saveSlot;
          this.activeDrawer = 'npc';
        });
      }
    } else {
      // Cozy empty camp cushion seat inviting player to drag/click an NPC in!
      const isDragging = Boolean(this.draggingNpc && this.draggingNpc.mode === 'drag');
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * (isDragging ? 10 : 3.5));
      ctx.save();
      ctx.fillStyle = targetHighlight ? 'rgba(253, 224, 71, 0.34)' : isDragging ? 'rgba(74, 222, 128, 0.24)' : 'rgba(16, 36, 22, 0.48)';
      ctx.strokeStyle = targetHighlight ? '#fde047' : isDragging ? '#86efac' : 'rgba(254, 243, 199, 0.72)';
      ctx.lineWidth = targetHighlight ? 2.4 : 1.7;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 18, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Floating "+" pill indicator over the empty seat
      const py = y - 18 - pulse * 2.5;
      ctx.fillStyle = targetHighlight ? '#eab308' : isDragging ? '#16a34a' : 'rgba(28, 17, 8, 0.72)';
      ctx.strokeStyle = targetHighlight ? '#fffbeb' : '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, py, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawOutlinedText(ctx, '+', x, py + 0.5, {
        font: `900 14px ${FONT_NUM}`, fill: '#fef3c7', stroke: '#1c1208', lineWidth: 2,
      });

      if (targetHighlight) {
        drawOutlinedText(ctx, '松手入座', x, py - 18, {
          font: `900 9.5px ${FONT_STACK}`, fill: '#fef08a', stroke: '#052e16', lineWidth: 2.4,
        });
      }
      ctx.restore();

      if (hits) {
        hits.add(x - 24, y - 34, 48, 46, () => {
          soundFX.playClick();
          this.selectedNpcSlot = slot;
          this.activeDrawer = 'npc';
        });
      }
    }
  }

  _drawSpiritGuideCompanion(ctx, cx, baseY, targetH, opts = {}) {
    const { trailing = false, bobAmp = 4.2, showShadow = false, shadowY = baseY + 18 } = opts;
    const bob = Math.sin(this.animTime * (trailing ? 4.4 : 2.8)) * bobAmp;
    const img = getMistCampPropCutout(GAME_IMAGES.mistSpiritGuide, false);
    const drawBaseY = baseY + bob;

    ctx.save();
    // Soft glowing cyan-emerald aura floating behind the little spirit guide
    const aura = ctx.createRadialGradient(cx, drawBaseY - targetH * 0.48, 4, cx, drawBaseY - targetH * 0.48, targetH * 0.66);
    aura.addColorStop(0, 'rgba(103, 232, 249, 0.34)');
    aura.addColorStop(0.55, 'rgba(74, 222, 128, 0.14)');
    aura.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, drawBaseY - targetH * 0.48, targetH * 0.66, 0, Math.PI * 2);
    ctx.fill();

    // Optional soft floating shadow on ground while hovering at camp
    if (showShadow) {
      const shScale = Math.max(0.75, 1 - (bob + bobAmp) / 28);
      ctx.fillStyle = 'rgba(8, 22, 14, 0.30)';
      ctx.beginPath();
      ctx.ellipse(cx, shadowY, 18 * shScale, 5 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle trailing spirit sparkles when accompanying the party
    for (let i = 0; i < 3; i++) {
      const p = (this.animTime * 0.9 + i * 0.33) % 1;
      const sx = trailing ? cx - 12 - p * 34 : cx + Math.sin(this.animTime * 2.6 + i * 2.1) * 18;
      const sy = drawBaseY - targetH * 0.25 - (trailing ? Math.sin(p * Math.PI) * 8 : p * 22);
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? '#67e8f9' : '#fde047';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (1 - p) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    return this._drawPropFitted(ctx, img, cx, drawBaseY, targetH);
  }

  _renderCampScene(ctx, W, groundY, hits) {
    const seats = this._getCampSeats(W, groundY);
    const seatMap = this._getCampSeatMap(this.save);
    const deployedCount = Object.values(seatMap).filter((s) => Boolean(s.npcId)).length;
    const isDragging = Boolean(this.draggingNpc && this.draggingNpc.mode === 'drag');
    const highlightSlot = isDragging ? this._pickEmptyCampSlot(this.draggingNpc.x, W, groundY) : null;

    const spiritX = W * 0.16;
    const spiritBaseY = groundY - 24;
    const caulX = W * 0.50;
    const caulBaseY = groundY + 6;
    const heroX = W * 0.34;
    const heroY = groundY + 11;

    // 1. Warm cozy campfire light pool spread across the dirt road beneath the circle
    const flicker = 0.92 + 0.08 * Math.sin(this.animTime * 11) + 0.04 * Math.cos(this.animTime * 19);
    ctx.save();
    const glow = ctx.createRadialGradient(caulX, caulBaseY - 10, 6, caulX, caulBaseY - 4, 128 * flicker);
    glow.addColorStop(0, 'rgba(251, 146, 60, 0.38)');
    glow.addColorStop(0.45, 'rgba(74, 222, 128, 0.14)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(caulX, caulBaseY - 4, 132 * flicker, 36 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Floating Forest Spirit Guide (林灵) hovering beside the squad — travels with the party on expeditions!
    const spiritBox = this._drawSpiritGuideCompanion(ctx, spiritX, spiritBaseY, 68, {
      bobAmp: 4.5,
      showShadow: true,
      shadowY: groundY - 2,
    });

    // 3. Back-row NPC camp seats behind the cauldron
    seats.filter((s) => s.row === 'back').forEach((seat) => {
      this._drawCampNpcSeat(ctx, seat, seatMap[seat.slot], highlightSlot === seat.slot, hits);
    });

    // 4. Center Camping Alchemy Cauldron over crackling fire!
    const caulImg = getMistRoadPropIcon('campfire');
    ctx.fillStyle = 'rgba(10, 22, 14, 0.40)';
    ctx.beginPath();
    ctx.ellipse(caulX, caulBaseY - 9, 31, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    const caulBox = this._drawPropFitted(ctx, caulImg, caulX, caulBaseY + 1, 88);

    // Rising glowing emerald potion bubbles / warm fire sparks above the cauldron
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const p = (this.animTime * 0.72 + i * 0.25) % 1;
      const sx = caulX + Math.sin(this.animTime * 3 + i * 2.1) * 11;
      const sy = caulBox.y + 24 - p * 30;
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#fde047';
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (1 - p) * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Front row: Leading Hero + Front-right NPC seat around the fire
    const heroHop = Math.sin(this.animTime * 3) * 2;
    const heroSz = 68;
    const heroImg = getHeroClassChibiImage(this.save.activeHeroClass || 'gun');
    ctx.fillStyle = 'rgba(10, 22, 14, 0.38)';
    ctx.beginPath();
    ctx.ellipse(heroX, heroY + 2, 19, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (heroImg) ctx.drawImage(heroImg, heroX - heroSz / 2, heroY - heroSz * 0.94 - heroHop, heroSz, heroSz);
    drawOutlinedText(ctx, '领队', heroX, heroY + 13, {
      font: `900 8.5px ${FONT_STACK}`, fill: '#fde047', stroke: '#052e16', lineWidth: 2.4,
    });

    seats.filter((s) => s.row === 'front').forEach((seat) => {
      this._drawCampNpcSeat(ctx, seat, seatMap[seat.slot], highlightSlot === seat.slot, hits);
    });

    // 6. Crisp Interactive Sign Badges hovering neatly on each camp area
    const spiritBadge = this._drawCampSignBadge(ctx, spiritX, spiritBox.y - 10, '林灵', 'book', '#38bdf8', {
      hasDot: this._canAnyTreeUpgrade(),
      active: this.activeDrawer === 'tree',
    });
    const caulBadge = this._drawCampSignBadge(ctx, caulX, caulBox.y + 2, '炼金', 'flask', '#4ade80', {
      hasDot: this._canAnyPotionAction(),
      active: this.activeDrawer === 'cauldron',
    });
    const npcBadge = this._drawCampSignBadge(ctx, W * 0.78, caulBox.y + 2, `同伴 ${deployedCount}/3`, 'users', '#fde047', {
      active: this.activeDrawer === 'npc',
    });

    if (hits) {
      // Floating Spirit Guide hit area
      const tx0 = Math.min(spiritBox.x, spiritBadge.x) - 6;
      const ty0 = Math.min(spiritBox.y, spiritBadge.y) - 6;
      const tw0 = Math.max(spiritBox.x + spiritBox.w, spiritBadge.x + spiritBadge.w) - tx0 + 12;
      const th0 = spiritBox.y + spiritBox.h - ty0 + 8;
      hits.add(tx0, ty0, tw0, th0, () => {
        soundFX.playClick();
        this.draggingNpc = null;
        this.activeDrawer = this.activeDrawer === 'tree' ? null : 'tree';
      });

      // Camping Cauldron hit area
      const cx0 = Math.min(caulBox.x, caulBadge.x) - 4;
      const cy0 = Math.min(caulBox.y, caulBadge.y) - 6;
      const cw0 = Math.max(caulBox.x + caulBox.w, caulBadge.x + caulBadge.w) - cx0 + 8;
      const ch0 = caulBox.y + caulBox.h - cy0 + 4;
      hits.add(cx0, cy0, cw0, ch0, () => {
        soundFX.playClick();
        this.draggingNpc = null;
        this.activeDrawer = this.activeDrawer === 'cauldron' ? null : 'cauldron';
      });

      // Floating NPC button hit area
      hits.add(npcBadge.x - 6, npcBadge.y - 6, npcBadge.w + 12, npcBadge.h + 12, () => {
        soundFX.playClick();
        this.draggingNpc = null;
        this.activeDrawer = this.activeDrawer === 'npc' ? null : 'npc';
      });
    }
  }

  _renderIdleStartButton(ctx, W, H, groundY, safeBottom, hits) {
    const depthMax = Math.max(1, Number(this.save.mistDepthUnlocked || 1));
    const depthSel = Math.max(1, Math.min(depthMax, Number(this.save.mistDepthSelected || 1)));
    const used = this.save.mistDailyFreeUsed || 0;
    const left = Math.max(0, DAILY_MIST_LIMIT - used);
    const needStamina = used < DAILY_MIST_STAMINA_LIMIT ? MIST_STAMINA_COST : 0;
    const needGems = used >= DAILY_MIST_STAMINA_LIMIT ? MIST_GEM_COST : 0;
    const ok = left > 0;

    const btnW = Math.min(228, W - 72);
    const btnH = 50;
    const bx = Math.round((W - btnW) / 2);
    const belowTop = groundY + 26;
    const maxBot = H - safeBottom - 16;
    const by = Math.round(Math.max(belowTop, Math.min(maxBot - btnH, belowTop + (maxBot - belowTop - btnH) * 0.42)));

    // Soft glowing warm shadow beneath the solo CTA button so it pops crisply over the mossy ground
    ctx.save();
    ctx.fillStyle = ok ? 'rgba(217, 119, 6, 0.28)' : 'rgba(18, 11, 5, 0.35)';
    ctx.beginPath();
    ctx.roundRect(bx - 4, by + 4, btnW + 8, btnH + 2, 16);
    ctx.fill();
    ctx.restore();

    drawActivityActionButton(ctx, bx, by, btnW, btnH, {
      radius: 14,
      tone: ok ? 'amber' : 'slate',
      faceted: true,
      disabled: !ok,
      lipDepth: 2.6,
    });
    drawOutlinedText(
      ctx,
      !ok
        ? '今日次数已满'
        : needGems > 0
          ? `出发冒险 · L${depthSel} (${needGems}钻石)`
          : `出发冒险 · L${depthSel} (${needStamina}体力)`,
      bx + btnW / 2, by + btnH / 2,
      { font: `900 15px ${FONT_STACK}`, fill: '#fef3c7', stroke: ok ? '#451a03' : '#1e293b', lineWidth: 3 }
    );
    if (hits) hits.add(bx, by, btnW, btnH, () => this._startRoadTrip());
  }

  _renderTopNpcTray(ctx, W, H, topY, hits) {
    const unlocked = (Array.isArray(this.save.unlockedNpcs) ? this.save.unlockedNpcs : []).filter((id) => id in NPCS);
    const seatMap = this._getCampSeatMap(this.save);
    const deployedByNpc = {};
    Object.entries(seatMap).forEach(([seatSlot, entry]) => {
      if (entry.npcId) deployedByNpc[entry.npcId] = entry.saveSlot;
    });
    const deployedCount = Object.keys(deployedByNpc).length;

    const tx = 10;
    const tw = W - 20;
    const th = 190;
    this.lastNpcTrayBottom = topY + th;

    ctx.save();
    ctx.globalAlpha = 0.96;
    drawMistPanel(ctx, tx, topY, tw, th, { radius: 15 });
    ctx.restore();

    // Header
    const padX = tx + 14;
    const innerW = tw - 28;
    const headerH = 38;
    drawMistBanner(ctx, padX, topY + 10, innerW, headerH, `营地同伴 (${deployedCount}/3)`, '按住未上阵同伴向下拖出，松手自动入座');

    const closeCx = padX + innerW - 18;
    const closeCy = topY + 29;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 8, 0.76)';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(closeCx, closeCy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, 'close', closeCx, closeCy, 12, '#fef3c7', 2.4);
    hits.add(closeCx - 20, closeCy - 20, 40, 40, () => {
      soundFX.playClick();
      this.draggingNpc = null;
      this.activeDrawer = null;
    });

    // Horizontal strip area
    const stripY = topY + 54;
    const stripH = th - 66;
    const cardW = 80;
    const cardH = Math.min(116, stripH - 4);
    const gap = 8;
    const cardY = stripY + Math.floor((stripH - cardH) / 2);

    if (unlocked.length === 0) {
      drawParchmentCard(ctx, padX, stripY + 10, innerW, stripH - 20, { radius: 10 });
      ctx.font = `800 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#78716c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('通关主线救出村庄同伴后即可拖入营地！', tx + tw / 2, stripY + stripH / 2);
      return;
    }

    const totalW = unlocked.length * cardW + Math.max(0, unlocked.length - 1) * gap;
    const maxScroll = Math.max(0, totalW - innerW);
    this.npcTrayScroll.maxScroll = maxScroll;
    if (this.npcTrayScroll.offset > maxScroll) this.npcTrayScroll.offset = maxScroll;
    if (this.npcTrayScroll.offset < 0) this.npcTrayScroll.offset = 0;

    // Fallback horizontal drag handler on strip background so swiping gaps scrolls smoothly
    hits.addDrag(padX, stripY, innerW, stripH, {
      onStart: (pt) => {
        this.draggingNpc = {
          npcId: null,
          startX: pt.x,
          startY: pt.y,
          x: pt.x,
          y: pt.y,
          mode: 'scroll',
          startScroll: this.npcTrayScroll.offset,
        };
      },
      onMove: (pt) => {
        if (!this.draggingNpc) return;
        this.npcTrayScroll.offset = Math.max(
          0,
          Math.min(this.npcTrayScroll.maxScroll, this.draggingNpc.startScroll - (pt.x - this.draggingNpc.startX))
        );
      },
      onEnd: () => {
        this.draggingNpc = null;
      },
    });

    ctx.save();
    ctx.beginPath();
    ctx.rect(padX, stripY, innerW, stripH);
    ctx.clip();

    unlocked.forEach((npcId, idx) => {
      const cx = padX + idx * (cardW + gap) - this.npcTrayScroll.offset;
      if (cx + cardW < padX - 4 || cx > padX + innerW + 4) return;
      const npc = NPCS[npcId];
      const prof = getNpcLootProfile(npcId);
      const expInfo = getMistNpcLevel(this.save.mistNpcExp?.[npcId] || 0);
      const pickupPct = Math.min(95, Math.round((prof.baseChance + (expInfo.lv - 1) * 0.03) * 100));
      const deployedSlot = deployedByNpc[npcId] || null;
      const isBeingDragged = Boolean(this.draggingNpc && this.draggingNpc.mode === 'drag' && this.draggingNpc.npcId === npcId);

      ctx.save();
      if (isBeingDragged) ctx.globalAlpha = 0.35;
      drawParchmentCard(ctx, cx, cardY, cardW, cardH, {
        radius: 10,
        active: Boolean(deployedSlot),
        fill: deployedSlot ? '#ecfdf5' : '#f6eedb',
        border: deployedSlot ? '#16a34a' : '#a47e50',
      });
      drawNpcAvatarCircle(ctx, npcId, cx + cardW / 2, cardY + 28, 19, deployedSlot ? '#16a34a' : '#facc15');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 10px ${FONT_STACK}`;
      ctx.fillStyle = '#3b2410';
      ctx.fillText(`${npc.name.slice(0, 4)}`, cx + cardW / 2, cardY + 56, cardW - 8);
      ctx.font = `800 8px ${FONT_NUM}`;
      ctx.fillStyle = '#b45309';
      ctx.fillText(`L${expInfo.lv} · ${pickupPct}%`, cx + cardW / 2, cardY + 71, cardW - 8);
      ctx.font = `700 8px ${FONT_STACK}`;
      ctx.fillStyle = '#5c3a1a';
      ctx.fillText(prof.tag.slice(0, 4), cx + cardW / 2, cardY + 84, cardW - 8);

      // Bottom status chip
      const chipW = cardW - 14;
      const chipH = 18;
      const chipY = cardY + cardH - chipH - 6;
      ctx.fillStyle = deployedSlot ? '#16a34a' : '#d97706';
      ctx.beginPath();
      ctx.roundRect(cx + 7, chipY, chipW, chipH, 6);
      ctx.fill();
      ctx.font = `900 8.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fffbeb';
      ctx.fillText(deployedSlot ? '点击撤回' : '拖入营地', cx + cardW / 2, chipY + chipH / 2 + 0.5);
      ctx.restore();

      const visLeft = Math.max(padX, cx);
      const visRight = Math.min(padX + innerW, cx + cardW);
      if (visRight > visLeft) {
        hits.addDrag(visLeft, cardY, visRight - visLeft, cardH, {
          onStart: (pt) => {
            this.draggingNpc = {
              npcId,
              deployedSlot,
              startX: pt.x,
              startY: pt.y,
              x: pt.x,
              y: pt.y,
              mode: null,
              startScroll: this.npcTrayScroll.offset,
            };
          },
          onMove: (pt, dist) => {
            const d = this.draggingNpc;
            if (!d) return;
            d.x = pt.x;
            d.y = pt.y;
            if (!d.mode && dist > 8) {
              const dx = pt.x - d.startX;
              const dy = pt.y - d.startY;
              // Allow undeployed NPCs to be pulled downward cleanly onto the camp map!
              if (!d.deployedSlot && (dy > 8 || Math.abs(dy) >= Math.abs(dx) * 0.72)) {
                d.mode = 'drag';
              } else {
                d.mode = 'scroll';
              }
            }
            if (d.mode === 'scroll') {
              this.npcTrayScroll.offset = Math.max(
                0,
                Math.min(this.npcTrayScroll.maxScroll, d.startScroll - (pt.x - d.startX))
              );
            }
          },
          onEnd: (pt, moved) => {
            const d = this.draggingNpc;
            this.draggingNpc = null;
            if (!d) return;

            if (!moved) {
              // Quick tap toggles recall / auto-deploy
              if (d.deployedSlot) {
                this._assignNpcToSlot(d.deployedSlot, null);
                this.showToast(`已撤回「${NPCS[d.npcId]?.name}」`);
              } else {
                const slot = this._pickEmptyCampSlot(null, this.viewportW, this.lastGroundY);
                if (slot) {
                  this._assignNpcToSlot(slot, d.npcId);
                  this.campPopAnim[slot] = 0.65;
                } else {
                  this.showToast('营地已满（3/3），先点击同伴撤回！');
                }
              }
              return;
            }

            if (d.mode === 'drag' && pt.y > this.lastNpcTrayBottom - 10) {
              const slot = this._pickEmptyCampSlot(pt.x, this.viewportW, this.lastGroundY);
              if (slot) {
                this._assignNpcToSlot(slot, d.npcId);
                this.campPopAnim[slot] = 0.65;
              } else {
                this.showToast('营地已满（3/3），先点击同伴撤回！');
              }
            }
          },
        });
      }
    });
    ctx.restore();

    // Subtle scroll indicator track when horizontally scrollable
    if (maxScroll > 4) {
      const trackW = Math.min(120, innerW - 24);
      const trackX = tx + (tw - trackW) / 2;
      const trackY = topY + th - 8;
      ctx.fillStyle = 'rgba(59, 36, 16, 0.22)';
      ctx.beginPath();
      ctx.roundRect(trackX, trackY, trackW, 3.5, 2);
      ctx.fill();
      const thumbW = Math.max(24, trackW * (innerW / totalW));
      const thumbX = trackX + (trackW - thumbW) * (this.npcTrayScroll.offset / maxScroll);
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.roundRect(thumbX, trackY, thumbW, 3.5, 2);
      ctx.fill();
    }
  }

  _renderDraggingNpcGhost(ctx, W, groundY) {
    const d = this.draggingNpc;
    if (!d || !d.npcId) return;
    const x = d.x;
    const y = d.y;
    const targetSlot = this._pickEmptyCampSlot(x, W, groundY);

    ctx.save();
    // Soft glowing indicator connecting dragged NPC to the empty seat when dragged below the tray
    if (y > this.lastNpcTrayBottom - 10) {
      if (targetSlot) {
        const seat = this._getCampSeats(W, groundY).find((s) => s.slot === targetSlot);
        if (seat) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(x, y + 6);
          ctx.lineTo(seat.x, seat.y - 14);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        drawOutlinedText(ctx, '营地已满 (3/3)', x, y - 48, {
          font: `900 10.5px ${FONT_STACK}`, fill: '#fca5a5', stroke: '#450a0a', lineWidth: 2.6,
        });
      }
    }

    // Golden spotlight halo under dragged chibi sprite
    ctx.fillStyle = 'rgba(253, 224, 71, 0.32)';
    ctx.beginPath();
    ctx.arc(x, y - 16, 30, 0, Math.PI * 2);
    ctx.fill();

    const bodySz = 64;
    const body = getNpcIcon(d.npcId);
    if (body) ctx.drawImage(body, x - bodySz / 2, y - bodySz * 0.78, bodySz, bodySz);
    else drawNpcAvatarCircle(ctx, d.npcId, x, y - 16, 22, '#fde047');

    drawOutlinedText(ctx, NPCS[d.npcId]?.name || '', x, y + 18, {
      font: `900 10px ${FONT_STACK}`, fill: '#fef08a', stroke: '#052e16', lineWidth: 2.6,
    });
    ctx.restore();
  }

  _renderFloatingEventCard(ctx, W, cardTop, maxCardH, hits) {
    const ev = this.activeEvent;
    const def = ROAD_EVENT_DEFS[ev.kind];
    const matchedNpc = this._getMatchingNpcForEvent(def);

    // Gentle bottom-only gradient scrim so the hero, NPCs, and encounter on the road stay crystal clear!
    const scrimG = ctx.createLinearGradient(0, Math.max(0, cardTop - 28), 0, this.viewportH);
    scrimG.addColorStop(0, 'rgba(18, 11, 5, 0)');
    scrimG.addColorStop(0.28, 'rgba(18, 11, 5, 0.36)');
    scrimG.addColorStop(1, 'rgba(18, 11, 5, 0.62)');
    ctx.fillStyle = scrimG;
    ctx.fillRect(0, Math.max(0, cardTop - 28), W, this.viewportH);

    const opts = def.options.filter((o) => o.type !== 'npc' || def.npcCheck.length > 0);
    const gap = maxCardH < 230 ? 6 : 8;
    const bannerH = maxCardH < 230 ? 40 : 46;
    const oh = Math.max(33, Math.min(48, Math.floor((maxCardH - bannerH - 32 - gap * (opts.length - 1)) / opts.length)));
    const ph = bannerH + 30 + opts.length * oh + (opts.length - 1) * gap;
    const pw = Math.min(348, W - 24);
    const px = (W - pw) / 2;
    const py = cardTop + Math.max(0, Math.floor((maxCardH - ph) * 0.35));

    drawMistPanel(ctx, px, py, pw, ph, { radius: 16 });
    drawMistBanner(ctx, px + 12, py + 10, pw - 24, bannerH, `${def.title}`, '选择你的应对方式');

    const listY = py + 10 + bannerH + 8;
    opts.forEach((opt, i) => {
      const oy = listY + i * (oh + gap);
      const isNpc = opt.type === 'npc';
      const locked = isNpc && !matchedNpc;
      drawParchmentCard(ctx, px + 14, oy, pw - 28, oh, {
        radius: 10,
        active: isNpc && Boolean(matchedNpc),
        fill: locked ? '#e5e0d4' : isNpc ? '#fef9c3' : opt.type === 'fight' ? '#fee2e2' : '#f6eedb',
        border: locked ? '#a1a1aa' : isNpc ? '#d97706' : opt.type === 'fight' ? '#dc2626' : '#a47e50',
      });
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 11.5px ${FONT_STACK}`;
      ctx.fillStyle = locked ? '#6b7280' : isNpc ? '#92400e' : opt.type === 'fight' ? '#991b1b' : '#3b2410';
      ctx.fillText(isNpc && matchedNpc ? `★${NPCS[matchedNpc].name} · ${opt.label.replace('★', '')}` : opt.label, px + 24, oy + oh * 0.35);
      ctx.font = `700 9px ${FONT_STACK}`;
      ctx.fillStyle = locked ? '#78716c' : '#15803d';
      ctx.fillText(locked ? `需携带 ${opt.costText} 解锁` : opt.rewardText, px + 24, oy + oh * 0.72, pw - 116);
      ctx.textAlign = 'right';
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = isNpc ? '#b45309' : '#78350f';
      ctx.fillText(opt.costText, px + pw - 24, oy + oh * 0.35);
      if (!locked && hits) {
        hits.add(px + 14, oy, pw - 28, oh, () => this._resolveEventChoice(opt));
      }
    });
  }

  _canAnyTreeUpgrade() {
    const herbs = this.save.mistHerbs || {};
    const samples = this.save.mistSamples || {};
    const levels = this.save.mistResearchLevels || {};
    const ess = this.save.mistEssence || 0;
    const maxStage = this.save.maxUnlockedStage || 1;
    for (const cfg of MIST_RESEARCH_CONFIGS) {
      if (cfg.mapId > 2 && maxStage < (cfg.mapId - 1) * 5 + 1) continue;
      const lv = Math.max(0, Number(levels[cfg.key] || 0));
      if (lv >= MIST_RESEARCH_MAX_LEVEL) continue;
      const c = getMistResearchUpgradeCost(lv + 1);
      if ((samples[cfg.key] || 0) >= c.samples && (herbs[c.herbType] || 0) >= c.herbNeed && ess >= c.essence) return true;
    }
    const perks = this.save.mistTreePerks || {};
    for (const pk of MIST_TREE_PERKS) {
      const lv = Math.max(0, Number(perks[pk.id] || 0));
      if (lv >= pk.maxLv) continue;
      if (ess >= pk.costEssence(lv + 1) && Object.entries(pk.costHerbs(lv + 1)).every(([k, v]) => (herbs[k] || 0) >= Number(v || 0))) return true;
    }
    return false;
  }

  _canAnyPotionAction() {
    const herbs = this.save.mistHerbs || {};
    const unlocked = Array.isArray(this.save.mistUnlockedPotions) ? this.save.mistUnlockedPotions : [];
    const ess = this.save.mistEssence || 0;
    for (const pot of FOREST_POTIONS) {
      if (!unlocked.includes(pot.id)) {
        if (Object.entries(pot.craftCost || {}).every(([k, v]) => (herbs[k] || 0) >= Number(v || 0))) return true;
      } else {
        const lv = Math.max(1, Number(this.save.mistPotionLevels?.[pot.id] || 1));
        if (lv >= MIST_POTION_MAX_LEVEL) continue;
        const c = getMistPotionRefineCost(pot.id, lv + 1);
        if (ess >= c.essence && Object.entries(c.herbs).every(([k, v]) => (herbs[k] || 0) >= Number(v || 0))) return true;
      }
    }
    return false;
  }

  _renderActiveDrawer(ctx, W, H, safeTop, safeBottom, hits) {
    const drawerH = Math.min(500, Math.max(380, Math.round(H * 0.66)));
    const dx = 10;
    const dw = W - 20;
    const dy = H - safeBottom - 16 - drawerH;

    ctx.fillStyle = 'rgba(18, 11, 5, 0.58)';
    ctx.fillRect(0, safeTop + 56, W, Math.max(0, H - safeTop - 56));
    hits.add(0, 0, W, H, () => { soundFX.playClick(); this.activeDrawer = null; });
    hits.add(dx, dy, dw, drawerH, () => {});
    drawMistPanel(ctx, dx, dy, dw, drawerH, { radius: 16 });

    const padX = dx + 16;
    const innerW = dw - 32;
    const bannerY = dy + 14;
    const bannerH = 52;
    const meta = {
      tree: ['林灵 · 图鉴与共鸣', '章节图鉴升至 L10 · 林灵共鸣永久增幅全队'],
      cauldron: ['炼金坩埚 · 灵液与精炼', '出战灵液同步生效于公路激战与主线战斗'],
      npc: ['同伴图鉴 · 物品倾向与掉率', '不同同伴在公路冒险中捡取不同珍稀物品'],
    }[this.activeDrawer];
    drawMistBanner(ctx, padX, bannerY, innerW, bannerH, meta[0], meta[1]);

    const closeCx = padX + innerW - 20;
    const closeCy = bannerY + 26;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 8, 0.78)';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(closeCx, closeCy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawVectorIcon(ctx, 'close', closeCx, closeCy, 13, '#fef3c7', 2.4);
    hits.add(closeCx - 22, closeCy - 22, 44, 44, () => { soundFX.playClick(); this.activeDrawer = null; });

    const bodyY = bannerY + bannerH + 10;
    const bodyH = dy + drawerH - 14 - bodyY;
    if (this.activeDrawer === 'tree') this._renderTreeDrawer(ctx, padX, bodyY, innerW, bodyH, hits);
    else if (this.activeDrawer === 'cauldron') this._renderCauldronDrawer(ctx, padX, bodyY, innerW, bodyH, hits);
    else if (this.activeDrawer === 'npc') this._renderNpcDrawer(ctx, padX, bodyY, innerW, bodyH, hits);
  }

  _renderTreeDrawer(ctx, x, y, w, h, hits) {
    const tabs = [{ id: 'research', label: '章节图鉴 (L10)' }, { id: 'perks', label: '林灵共鸣天赋' }];
    const tabW = (w - 8) / 2;
    tabs.forEach((t, i) => {
      const tx = x + i * (tabW + 8);
      const isAct = this.treeSubTab === t.id;
      drawActivityActionButton(ctx, tx, y, tabW, 32, { radius: 9, tone: isAct ? (i === 0 ? 'blue' : 'emerald') : 'slate', active: isAct, lipDepth: 2 });
      drawOutlinedText(ctx, t.label, tx + tabW / 2, y + 16, { font: `900 10.5px ${FONT_STACK}`, fill: '#ffffff', stroke: '#0f172a', lineWidth: 2.3 });
      hits.add(tx, y, tabW, 34, () => { soundFX.playClick(); this.treeSubTab = t.id; this.treeScroll.offset = 0; });
    });

    const listY = y + 40;
    const listH = h - 42;
    const levels = this.save.mistResearchLevels || {};
    const samples = this.save.mistSamples || {};
    const herbs = this.save.mistHerbs || {};
    const ess = this.save.mistEssence || 0;
    const maxStage = this.save.maxUnlockedStage || 1;

    ctx.save(); ctx.beginPath(); ctx.rect(x, listY, w, listH); ctx.clip();
    if (this.treeSubTab === 'research') {
      const cardH = 78; const gap = 8;
      this.treeScroll.maxScroll = Math.max(0, MIST_RESEARCH_CONFIGS.length * (cardH + gap) - listH);
      this.treeScroll.offset = Math.max(0, Math.min(this.treeScroll.maxScroll, this.treeScroll.offset));
      hits.addScroll(x, listY, w, listH, this.treeScroll, this.treeScroll.maxScroll);
      MIST_RESEARCH_CONFIGS.forEach((cfg, idx) => {
        const cy = listY + idx * (cardH + gap) - this.treeScroll.offset;
        if (cy + cardH < listY || cy > listY + listH) return;
        const reqStage = (cfg.mapId - 1) * 5 + 1;
        const unlocked = cfg.mapId <= 2 || maxStage >= reqStage;
        const lv = Math.max(0, Math.min(MIST_RESEARCH_MAX_LEVEL, Number(levels[cfg.key] || 0)));
        const cost = getMistResearchUpgradeCost(lv + 1);
        const haveS = samples[cfg.key] || 0; const haveH = herbs[cost.herbType] || 0;
        const isMax = lv >= MIST_RESEARCH_MAX_LEVEL;
        const canUp = unlocked && !isMax && haveS >= cost.samples && haveH >= cost.herbNeed && ess >= cost.essence;
        drawParchmentCard(ctx, x, cy, w, cardH, { radius: 10, fill: unlocked ? '#f6eedb' : '#ddd6c7' });
        ctx.font = `900 11.5px ${FONT_STACK}`; ctx.fillStyle = unlocked ? '#3b2410' : '#78716c'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(`${cfg.title.slice(0, 6)}  L${lv}/${MIST_RESEARCH_MAX_LEVEL}`, x + 12, cy + 19);
        ctx.font = `700 9.5px ${FONT_STACK}`; ctx.fillStyle = '#15803d';
        ctx.fillText(unlocked ? cfg.effectDesc(Math.max(1, lv)).slice(0, 26) : `通关第 ${reqStage - 1} 关解锁`, x + 12, cy + 39);
        if (unlocked && !isMax) {
          drawVectorIcon(ctx, 'book', x + 20, cy + 59, 13, cfg.accentColor, 2);
          ctx.font = `800 9.5px ${FONT_NUM}`; ctx.fillStyle = haveS >= cost.samples ? '#15803d' : '#b91c1c';
          ctx.fillText(`${haveS}/${cost.samples}`, x + 31, cy + 59);
          drawLootIcon(ctx, cost.herbType, x + 84, cy + 59, 17);
          ctx.fillStyle = haveH >= cost.herbNeed ? '#15803d' : '#b91c1c';
          ctx.fillText(`${haveH}/${cost.herbNeed}`, x + 97, cy + 59);
          if (cost.essence > 0) {
            drawLootIcon(ctx, 'essence', x + 148, cy + 59, 17);
            ctx.fillStyle = ess >= cost.essence ? '#15803d' : '#b91c1c';
            ctx.fillText(`${ess}/${cost.essence}`, x + 161, cy + 59);
          }
        }
        const bx = x + w - 82; const by = cy + 21;
        drawActivityActionButton(ctx, bx, by, 70, 36, { radius: 9, tone: isMax ? 'gold' : 'blue', disabled: !canUp && !isMax, lipDepth: 2 });
        drawOutlinedText(ctx, isMax ? '已满级' : !unlocked ? '未解锁' : '解析+1', bx + 35, by + 18, { font: `900 10px ${FONT_STACK}`, fill: '#ffffff', stroke: isMax ? '#451a03' : '#082f49', lineWidth: 2.2 });
        hits.add(bx, by, 72, 38, () => {
          if (!unlocked || isMax || !canUp) { this.showToast(!unlocked ? `通关第 ${reqStage - 1} 关解锁！` : isMax ? '已满级！' : '材料不足，出发公路冒险获取！'); return; }
          soundFX.playUpgrade?.() || soundFX.playClick();
          this.onUpdateSave((prev) => {
            const ns = { ...(prev.mistSamples || {}) }; const nh = { ...(prev.mistHerbs || {}) }; const nl = { ...(prev.mistResearchLevels || {}) };
            ns[cfg.key] = Math.max(0, (ns[cfg.key] || 0) - cost.samples);
            nh[cost.herbType] = Math.max(0, (nh[cost.herbType] || 0) - cost.herbNeed);
            nl[cfg.key] = Math.min(MIST_RESEARCH_MAX_LEVEL, lv + 1);
            return { ...prev, mistSamples: ns, mistHerbs: nh, mistEssence: Math.max(0, (prev.mistEssence || 0) - cost.essence), mistResearchLevels: nl };
          });
          this.showToast(`解析成功！${cfg.effectDesc(lv + 1)}`);
        });
      });
    } else {
      const perks = this.save.mistTreePerks || { root: 0, leaf: 0, spore: 0, bloom: 0 };
      const cardH = 74; const gap = 8;
      this.treeScroll.maxScroll = Math.max(0, MIST_TREE_PERKS.length * (cardH + gap) - listH);
      this.treeScroll.offset = Math.max(0, Math.min(this.treeScroll.maxScroll, this.treeScroll.offset));
      hits.addScroll(x, listY, w, listH, this.treeScroll, this.treeScroll.maxScroll);
      MIST_TREE_PERKS.forEach((pk, idx) => {
        const cy = listY + idx * (cardH + gap) - this.treeScroll.offset;
        if (cy + cardH < listY || cy > listY + listH) return;
        const lv = Math.max(0, Math.min(pk.maxLv, Number(perks[pk.id] || 0)));
        const isMax = lv >= pk.maxLv;
        const cEss = pk.costEssence(lv + 1); const cHerbs = pk.costHerbs(lv + 1);
        const canUp = !isMax && ess >= cEss && Object.entries(cHerbs).every(([k, v]) => (herbs[k] || 0) >= Number(v || 0));
        drawParchmentCard(ctx, x, cy, w, cardH, { radius: 10 });
        ctx.font = `900 11.5px ${FONT_STACK}`; ctx.fillStyle = '#3b2410'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(`${pk.name}  Lv.${lv}/${pk.maxLv}`, x + 12, cy + 18);
        ctx.font = `700 9.5px ${FONT_STACK}`; ctx.fillStyle = '#15803d';
        ctx.fillText(pk.effectDesc(Math.max(1, lv)), x + 12, cy + 36);
        if (!isMax) {
          let ix = x + 20;
          drawLootIcon(ctx, 'essence', ix, cy + 56, 17);
          ctx.font = `800 9.5px ${FONT_NUM}`; ctx.fillStyle = ess >= cEss ? '#15803d' : '#b91c1c';
          ctx.fillText(`${ess}/${cEss}`, ix + 12, cy + 56); ix += 62;
          Object.entries(cHerbs).forEach(([hk, hv]) => {
            drawLootIcon(ctx, hk, ix, cy + 56, 17);
            ctx.fillStyle = (herbs[hk] || 0) >= Number(hv) ? '#15803d' : '#b91c1c';
            ctx.fillText(`${herbs[hk] || 0}/${hv}`, ix + 12, cy + 56); ix += 60;
          });
        }
        const bx = x + w - 80; const by = cy + 19;
        drawActivityActionButton(ctx, bx, by, 68, 36, { radius: 9, tone: isMax ? 'gold' : 'emerald', disabled: !canUp && !isMax, lipDepth: 2 });
        drawOutlinedText(ctx, isMax ? '已满级' : '共鸣+1', bx + 34, by + 18, { font: `900 10px ${FONT_STACK}`, fill: '#ffffff', stroke: isMax ? '#451a03' : '#052e16', lineWidth: 2.2 });
        hits.add(bx, by, 70, 38, () => {
          if (isMax || !canUp) { this.showToast(isMax ? '已满级！' : '林灵精华或素材不足！'); return; }
          soundFX.playUpgrade?.() || soundFX.playClick();
          this.onUpdateSave((prev) => {
            const nh = { ...(prev.mistHerbs || {}) };
            Object.entries(cHerbs).forEach(([hk, hv]) => { nh[hk] = Math.max(0, (nh[hk] || 0) - Number(hv || 0)); });
            const np = { ...(prev.mistTreePerks || { root: 0, leaf: 0, spore: 0, bloom: 0 }) };
            np[pk.id] = Math.min(pk.maxLv, lv + 1);
            return { ...prev, mistHerbs: nh, mistEssence: Math.max(0, (prev.mistEssence || 0) - cEss), mistTreePerks: np };
          });
          this.showToast(`「${pk.name}」升至 Lv.${lv + 1}！永久全局战力提升！`);
        });
      });
    }
    ctx.restore();
  }

  _spawnCauldronBurst(x, y, color, count = 18, speed = 130) {
    const cfx = this.cauldronFx;
    if (!cfx) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.8);
      cfx.bursts.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 65,
        r: 2.2 + Math.random() * 3.4,
        color,
        t: 0,
        dur: 0.45 + Math.random() * 0.35,
      });
    }
  }

  _selectCauldronPotion(potionId) {
    if (this.brewing || this.selectedPotionId === potionId) return;
    this.cauldronPrevPotionId = this.selectedPotionId;
    this.selectedPotionId = potionId;
    this.cauldronFade = 0;
    const meta = CAULDRON_CHAMBER_META[potionId] || CAULDRON_CHAMBER_META.thorns;
    this.cauldronFx.flash = 0.28;
    this.cauldronFx.flashColor = meta.accent;
    this.cauldronFx.revealTimer = 0;
    soundFX.playClick();
  }

  _completeCauldronRitual(ritual) {
    const pot = FOREST_POTIONS.find((p) => p.id === ritual.potionId);
    if (!pot) { this.brewing = null; return; }
    const meta = CAULDRON_CHAMBER_META[pot.id] || CAULDRON_CHAMBER_META.thorns;
    const isRefine = ritual.mode === 'refine';
    let lucky = false;
    let nextLevel = 1;

    if (!isRefine) {
      this.onUpdateSave((prev) => {
        const nh = { ...(prev.mistHerbs || {}) };
        Object.entries(pot.craftCost || {}).forEach(([k, v]) => {
          nh[k] = Math.max(0, (nh[k] || 0) - Number(v || 0));
        });
        const nextUnl = Array.from(new Set([...(prev.mistUnlockedPotions || []), pot.id]));
        const nextLv = { ...(prev.mistPotionLevels || {}) };
        if (!nextLv[pot.id]) nextLv[pot.id] = 1;
        return { ...prev, mistHerbs: nh, mistUnlockedPotions: nextUnl, mistPotionLevels: nextLv, mistEquippedPotion: pot.id };
      });
      this.cauldronFx.revealBadge = `炼成「${pot.name.slice(0, 4)}」!`;
      this.cauldronFx.revealCrit = true;
      this.showToast(`炼成并携带「${pot.name}」！`);
    } else {
      const assign = getMistNpcAssign(this.save);
      const curLv = Math.max(1, Number(this.save.mistPotionLevels?.[pot.id] || 1));
      lucky = Boolean(assign.cauldron && Math.random() < (getNpcMistAffinity(assign.cauldron, 'cauldron').isPreferred ? 0.25 : 0.12));
      nextLevel = Math.min(MIST_POTION_MAX_LEVEL, curLv + (lucky ? 2 : 1));
      this.onUpdateSave((prev) => {
        const nh = { ...(prev.mistHerbs || {}) };
        (ritual.costEntries || []).forEach(([hk, hv]) => {
          nh[hk] = Math.max(0, (nh[hk] || 0) - Number(hv || 0));
        });
        const npl = { ...(prev.mistPotionLevels || {}) };
        npl[pot.id] = nextLevel;
        return {
          ...prev,
          mistHerbs: nh,
          mistEssence: Math.max(0, (prev.mistEssence || 0) - Number(ritual.needEss || 0)),
          mistPotionLevels: npl,
        };
      });
      this.cauldronFx.revealBadge = lucky ? `炼金暴击! Lv.${nextLevel}` : `精炼完成 Lv.${nextLevel}`;
      this.cauldronFx.revealCrit = lucky;
      this.showToast(lucky ? `炼金暴击！连升 2 级至 Lv.${nextLevel}!` : `精炼至 Lv.${nextLevel}!`);
    }

    this.cauldronFx.flash = lucky || !isRefine ? 0.92 : 0.65;
    this.cauldronFx.flashColor = lucky ? '#fde047' : meta.accent;
    this.cauldronFx.shake = lucky || !isRefine ? 9 : 6;
    this.cauldronFx.revealTimer = 1.9;
    this._spawnCauldronBurst(0, 0, lucky ? '#fde047' : meta.accent, lucky ? 34 : 24, 175);
    this._spawnCauldronBurst(0, -18, '#fffbeb', 12, 120);
    this.brewing = null;
    soundFX.playChestUnlock?.() || soundFX.playUpgrade?.() || soundFX.playClick();
  }

  _renderCauldronSanctuaryModal(ctx, W, H, safeTop, safeBottom, hits) {
    const unlocked = Array.isArray(this.save.mistUnlockedPotions) ? this.save.mistUnlockedPotions : [];
    const equipped = this.save.mistEquippedPotion || null;
    const potLevels = this.save.mistPotionLevels || {};
    const herbs = this.save.mistHerbs || {};
    const ess = this.save.mistEssence || 0;
    const sel = FOREST_POTIONS.find((p) => p.id === this.selectedPotionId) || FOREST_POTIONS[0];
    const selMeta = CAULDRON_CHAMBER_META[sel.id] || CAULDRON_CHAMBER_META.thorns;
    const prevMeta = CAULDRON_CHAMBER_META[this.cauldronPrevPotionId] || selMeta;
    const selUnl = unlocked.includes(sel.id);
    const selEq = equipped === sel.id;
    const selLv = Math.max(1, Number(potLevels[sel.id] || 1));
    const selStats = getMistPotionStats(sel.id, selLv);
    const fx = this.cauldronFx;

    let totalLv = 0;
    unlocked.forEach((pid) => { totalLv += Math.max(1, Math.min(MIST_POTION_MAX_LEVEL, Number(potLevels[pid] || 1))); });

    // Full-screen atmospheric scrim
    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 9, 0.86)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const cardW = Math.min(W - 14, 384);
    const availH = Math.max(460, H - safeTop - safeBottom - 24);
    const cardH = Math.min(Math.round(cardW * 1.48), availH);
    const cardX = Math.round((W - cardW) / 2);
    const cardY = Math.round(safeTop + 12 + Math.max(0, (availH - cardH) / 2));

    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this.brewing = null;
      this.activeDrawer = null;
    });
    hits.add(cardX, cardY, cardW, cardH, () => {});

    const shakeX = fx.shake > 0.1 ? (Math.random() - 0.5) * 2 * fx.shake : 0;
    const shakeY = fx.shake > 0.1 ? (Math.random() - 0.5) * 1.4 * fx.shake : 0;
    const cx = cardX + cardW / 2;
    const pedestalY = cardY + Math.round(cardH * 0.555);

    const curImg = getArt(GAME_IMAGES[selMeta.chamberKey]);
    const prevImg = getArt(GAME_IMAGES[prevMeta.chamberKey]);
    const cauldronSpr = getSprite('mist_alchemy_cauldron_hero');
    if (!cauldronSpr) getArt(GAME_IMAGES.mistAlchemyCauldronHero);

    // 1. Full-Bleed Illustrated Alchemy Sanctuary Chamber
    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.clip();

    if (prevImg && this.cauldronFade < 1) {
      drawCoverImage(ctx, prevImg, cardX, cardY, cardW, cardH, 1.0);
    } else if (!curImg) {
      ctx.fillStyle = '#0e1f17';
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }
    if (curImg) {
      ctx.globalAlpha = this.cauldronFade;
      drawCoverImage(ctx, curImg, cardX, cardY, cardW, cardH, 1.0);
      ctx.globalAlpha = 1;
    }

    // Top & bottom contrast scrims (zero opaque box framing!)
    const topVig = ctx.createLinearGradient(0, cardY, 0, cardY + 94);
    topVig.addColorStop(0, 'rgba(5, 10, 8, 0.84)');
    topVig.addColorStop(1, 'rgba(5, 10, 8, 0)');
    ctx.fillStyle = topVig;
    ctx.fillRect(cardX, cardY, cardW, 94);

    const botVig = ctx.createLinearGradient(0, cardY + cardH * 0.60, 0, cardY + cardH);
    botVig.addColorStop(0, 'rgba(5, 10, 8, 0)');
    botVig.addColorStop(0.38, 'rgba(5, 10, 8, 0.62)');
    botVig.addColorStop(1, 'rgba(5, 10, 8, 0.94)');
    ctx.fillStyle = botVig;
    ctx.fillRect(cardX, cardY + cardH * 0.60, cardW, cardH * 0.40);

    // Rising elemental chamber motes
    fx.ambients.forEach((m) => {
      const mx = cardX + m.nx * cardW;
      const my = cardY + m.ny * cardH;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.8 + m.phase);
      ctx.save();
      ctx.globalAlpha = m.alpha * (0.4 + pulse * 0.6);
      if (sel.id === 'aegis') {
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(mx, my, m.size * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      } else if (sel.id === 'acid') {
        ctx.fillStyle = pulse > 0.55 ? '#f5d0fe' : '#c084fc';
        ctx.beginPath();
        ctx.arc(mx, my, m.size * (0.65 + pulse * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = pulse > 0.6 ? '#fef9c3' : selMeta.accent;
        ctx.beginPath();
        ctx.arc(mx, my, m.size * (0.6 + pulse * 0.42), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Dramatic god-ray & radial aura flash on brew/refine reveal
    if (fx.revealTimer > 0) {
      const rt = fx.revealTimer;
      const glowA = Math.min(0.85, (rt / 1.9) * 0.85);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, pedestalY - 46);
      const rayGrad = ctx.createLinearGradient(0, -(pedestalY - cardY), 0, 90);
      rayGrad.addColorStop(0, 'rgba(0,0,0,0)');
      rayGrad.addColorStop(0.55, fx.revealCrit ? 'rgba(253, 224, 71, 0.34)' : selMeta.glow);
      rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = glowA;
      ctx.fillStyle = rayGrad;
      ctx.fillRect(-68, -(pedestalY - cardY), 136, pedestalY - cardY + 90);
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate(this.animTime * 0.65 + (i * Math.PI) / 4);
        ctx.fillStyle = fx.revealCrit ? 'rgba(254, 240, 138, 0.22)' : 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -155);
        ctx.lineTo(14, -155);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 2. Central Pedestal Cauldron & Levitating Potion Vessel Stage
    const isRitual = Boolean(this.brewing && this.brewing.potionId === sel.id);
    const ritualProg = isRitual ? this.brewing.stirs / Math.max(1, this.brewing.maxStirs) : 0;

    // Warm ground contact glow beneath the bronze cauldron
    ctx.save();
    const pedGlow = ctx.createRadialGradient(cx, pedestalY + 8, 8, cx, pedestalY + 8, 88);
    pedGlow.addColorStop(0, selMeta.glow);
    pedGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pedGlow;
    ctx.beginPath();
    ctx.ellipse(cx, pedestalY + 12, 92, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle pulsing rune halo behind the cauldron
    ctx.save();
    ctx.translate(cx, pedestalY - 24);
    ctx.strokeStyle = isRitual ? '#fde047' : selMeta.accent;
    ctx.globalAlpha = isRitual ? 0.55 + Math.sin(this.animTime * 10) * 0.25 : 0.28 + Math.sin(this.animTime * 2.5) * 0.08;
    ctx.lineWidth = isRitual ? 2.6 : 1.6;
    ctx.setLineDash([8, 6]);
    ctx.rotate(this.animTime * (isRitual ? 1.4 : 0.35));
    ctx.beginPath();
    ctx.arc(0, 0, isRitual ? 74 - ritualProg * 10 : 66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Ornate Bronze Alchemy Cauldron Sprite resting directly on the stone altar
    const cBounce = isRitual ? Math.sin(this.animTime * 18) * 3 : Math.sin(this.animTime * 2.2) * 1.4;
    const cSz = Math.round(Math.min(138, cardW * 0.37));
    if (cauldronSpr) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath();
      ctx.ellipse(cx, pedestalY + 14, cSz * 0.37, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(cauldronSpr, cx - cSz / 2, pedestalY - cSz * 0.72 + cBounce, cSz, cSz);
      ctx.restore();
    }

    // Color-tinted bubbling glow rising from inside the cauldron mouth
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const mouthY = pedestalY - cSz * 0.44 + cBounce;
    const brewGrad = ctx.createRadialGradient(cx, mouthY, 4, cx, mouthY - 12, isRitual ? 64 : 46);
    brewGrad.addColorStop(0, selMeta.rim);
    brewGrad.addColorStop(0.45, selMeta.glow);
    brewGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = isRitual ? 0.78 + ritualProg * 0.2 : 0.48 + Math.sin(this.animTime * 3.5) * 0.1;
    ctx.fillStyle = brewGrad;
    ctx.beginPath();
    ctx.ellipse(cx, mouthY - 4, isRitual ? 54 : 38, isRitual ? 36 : 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rising boiling bubbles over cauldron mouth
    for (let i = 0; i < (isRitual ? 9 : 5); i++) {
      const sp = isRitual ? 1.15 : 0.55;
      const p = (this.animTime * sp + i * 0.19) % 1;
      const bx = cx + Math.sin(this.animTime * 3.2 + i * 1.9) * (16 + p * 18);
      const by = mouthY - p * (isRitual ? 82 : 52);
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? selMeta.rim : selMeta.accent;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2 + (1 - p) * (isRitual ? 4.4 : 2.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Selected Potion Vessel gently levitating above the cauldron mouth!
    const potHoverY = pedestalY - cSz * 0.76 - 24 + Math.sin(this.animTime * 3.1) * 5;
    const potSz = isRitual ? 74 + ritualProg * 14 : 70;
    ctx.save();
    if (!selUnl && !isRitual) ctx.globalAlpha = 0.62;
    if (selEq || isRitual || fx.revealTimer > 0) {
      ctx.shadowColor = fx.revealCrit && fx.revealTimer > 0 ? '#fde047' : selMeta.accent;
      ctx.shadowBlur = isRitual ? 26 : 18;
    }
    drawPotionIcon(ctx, sel.id, cx, potHoverY, potSz);
    ctx.restore();

    // Floating status tag above the vessel (unboxed crisp typography)
    if (fx.revealTimer > 0 && fx.revealBadge) {
      const popScale = 1 + Math.max(0, (fx.revealTimer - 1.4) * 0.5);
      ctx.save();
      ctx.translate(cx, potHoverY - potSz * 0.66);
      ctx.scale(popScale, popScale);
      drawOutlinedText(ctx, fx.revealBadge, 0, 0, {
        font: `900 14px ${FONT_STACK}`,
        fill: fx.revealCrit ? '#fde047' : '#ffffff',
        stroke: selMeta.dark,
        lineWidth: 3.6,
      });
      ctx.restore();
    } else if (!isRitual) {
      const statusTxt = selEq ? `出战中 · Lv.${selLv}` : selUnl ? `Lv.${selLv}/${MIST_POTION_MAX_LEVEL}` : '待开炉炼制';
      drawOutlinedText(ctx, statusTxt, cx, potHoverY - potSz * 0.58, {
        font: `900 10.5px ${FONT_NUM}`,
        fill: selEq ? '#fde047' : selUnl ? selMeta.rim : '#e7e5e4',
        stroke: '#09090b',
        lineWidth: 2.8,
      });
    }

    // Burst sparks from ritual taps & crit reveals
    fx.bursts.forEach((pt) => {
      const alpha = Math.max(0, 1 - pt.t / pt.dur);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(cx + pt.x, mouthY + pt.y, pt.r * alpha + 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Interactive 3-Orb Ritual Overlay directly inside the sanctuary chamber!
    if (isRitual) {
      const ritual = this.brewing;
      const orbDefs = [
        { ang: -Math.PI * 0.84, label: '月光草', icon: 'moonleaf' },
        { ang: -Math.PI * 0.5, label: '荧光孢', icon: 'sunspore' },
        { ang: -Math.PI * 0.16, label: '精华', icon: 'essence' },
      ];
      // Show glowing progress dots & crisp instruction right beneath cauldron
      drawOutlinedText(ctx, `点击灵材投入坩埚 (${ritual.stirs}/${ritual.maxStirs})`, cx, pedestalY + 38, {
        font: `900 11.5px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#052e16', lineWidth: 3.2,
      });
      orbDefs.forEach((orb, idx) => {
        if (ritual.tapped?.[idx]) return;
        const bob = Math.sin(this.animTime * 4.2 + idx * 1.7) * 6;
        const ox = cx + Math.cos(orb.ang) * 102;
        const oy = pedestalY - 62 + Math.sin(orb.ang) * 64 + bob;
        ctx.save();
        ctx.fillStyle = 'rgba(10, 22, 16, 0.72)';
        ctx.strokeStyle = selMeta.rim;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = selMeta.accent;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(ox, oy, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLootIcon(ctx, orb.icon, ox, oy - 2, 26);
        drawOutlinedText(ctx, orb.label, ox, oy + 20, {
          font: `800 8.5px ${FONT_STACK}`, fill: '#fef9c3', stroke: '#09090b', lineWidth: 2.2,
        });
        hits.add(ox - 30, oy - 30, 60, 60, () => {
          ritual.tapped[idx] = true;
          ritual.stirs += 1;
          fx.flash = 0.42;
          fx.flashColor = selMeta.accent;
          fx.shake = 5.5;
          this._spawnCauldronBurst(ox - cx, oy - mouthY, selMeta.rim, 14, 130);
          soundFX.playUpgrade?.() || soundFX.playClick();
          if (ritual.stirs >= ritual.maxStirs) {
            this._completeCauldronRitual(ritual);
          }
        });
      });
      // Tapping the cauldron directly also plunges the next remaining orb smoothly
      hits.add(cx - 58, pedestalY - 96, 116, 110, () => {
        const nextIdx = [0, 1, 2].find((i) => !ritual.tapped?.[i]);
        if (nextIdx === undefined) return;
        ritual.tapped[nextIdx] = true;
        ritual.stirs += 1;
        fx.flash = 0.45;
        fx.flashColor = selMeta.accent;
        fx.shake = 6;
        this._spawnCauldronBurst(0, -10, selMeta.rim, 16, 135);
        soundFX.playUpgrade?.() || soundFX.playClick();
        if (ritual.stirs >= ritual.maxStirs) {
          this._completeCauldronRitual(ritual);
        }
      });
    }

    // Chamber Flash Bloom
    if (fx.flash > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.82, fx.flash);
      const fl = ctx.createRadialGradient(cx, pedestalY - 40, 10, cx, pedestalY - 40, cardW * 0.72);
      fl.addColorStop(0, '#ffffff');
      fl.addColorStop(0.28, fx.flashColor);
      fl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fl;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();
    }

    // 3. Top Header Overlay (clean, unboxed over dark gradient scrim)
    drawOutlinedText(ctx, `炼金圣殿 · ${selMeta.title}`, cardX + 20, cardY + 30, {
      font: `900 16px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#09090b', lineWidth: 3.4, align: 'left',
    });
    drawOutlinedText(ctx, `共鸣 ${totalLv} · 伤害+${(totalLv * 1.2).toFixed(1)}% · 耐久+${totalLv * 25}`, cardX + 20, cardY + 52, {
      font: `800 10px ${FONT_NUM}`, fill: selMeta.rim, stroke: '#09090b', lineWidth: 2.6, align: 'left',
    });
    const closeCx = cardX + cardW - 30;
    const closeCy = cardY + 32;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 18, 14, 0.78)';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.9;
    ctx.shadowColor = selMeta.accent;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(closeCx, closeCy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(closeCx - 5.2, closeCy - 5.2);
    ctx.lineTo(closeCx + 5.2, closeCy + 5.2);
    ctx.moveTo(closeCx + 5.2, closeCy - 5.2);
    ctx.lineTo(closeCx - 5.2, closeCy + 5.2);
    ctx.stroke();
    ctx.restore();
    hits.add(closeCx - 24, closeCy - 24, 48, 48, () => {
      soundFX.playClick();
      this.brewing = null;
      this.activeDrawer = null;
    });

    // Left/Right Arrow Potion Switcher centered vertically flanking the cauldron stage!
    const selIdx = Math.max(0, FOREST_POTIONS.findIndex((p) => p.id === sel.id));
    const infoY = cardY + cardH - 122;
    if (!isRitual) {
      const arrowY = cardY + Math.round(cardH * 0.43);
      const arrowOffset = Math.min(Math.round(cardW * 0.415), Math.round(cardW / 2) - 30);
      const arrowDirs = [
        { dir: -1, x: cx - arrowOffset },
        { dir: 1, x: cx + arrowOffset },
      ];
      arrowDirs.forEach(({ dir, x: ax }) => {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 18, 14, 0.78)';
        ctx.strokeStyle = '#d9a441';
        ctx.lineWidth = 1.9;
        ctx.shadowColor = selMeta.accent;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(ax, arrowY, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Crisp hand-drawn antique gold chevron arrow
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(ax - dir * 4, arrowY - 7.5);
        ctx.lineTo(ax + dir * 5, arrowY);
        ctx.lineTo(ax - dir * 4, arrowY + 7.5);
        ctx.stroke();
        ctx.restore();
        hits.add(ax - 28, arrowY - 28, 56, 56, () => {
          const nextIdx = (selIdx + dir + FOREST_POTIONS.length) % FOREST_POTIONS.length;
          this._selectCauldronPotion(FOREST_POTIONS[nextIdx].id);
        });
      });

      // Subtle 4-dot progress indicator centered right above the active potion title
      const dotGap = 16;
      const dotStartX = cx - ((FOREST_POTIONS.length - 1) * dotGap) / 2;
      const dotY = infoY - 22;
      FOREST_POTIONS.forEach((pot, idx) => {
        const dx = dotStartX + idx * dotGap;
        const pMeta = CAULDRON_CHAMBER_META[pot.id] || CAULDRON_CHAMBER_META.thorns;
        const isActive = idx === selIdx;
        const isEq = equipped === pot.id;
        const isUnl = unlocked.includes(pot.id);
        ctx.save();
        ctx.fillStyle = isActive ? pMeta.accent : isUnl ? 'rgba(255,255,255,0.58)' : 'rgba(148,163,184,0.34)';
        ctx.beginPath();
        ctx.arc(dx, dotY, isActive ? 4.4 : 2.8, 0, Math.PI * 2);
        ctx.fill();
        if (isEq) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(dx, dotY, isActive ? 6.8 : 5.0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      });

      // Active Potion Title & Effect neatly anchored on lower dark scrim
      drawOutlinedText(ctx, `${sel.name}  ${selUnl ? `Lv.${selLv}` : '待炼制'}`, cx, infoY, {
        font: `900 14.5px ${FONT_STACK}`, fill: '#ffffff', stroke: '#09090b', lineWidth: 3.2,
      });
      drawOutlinedText(ctx, `${selStats.summary} · 主动技【${selMeta.skillName}】`, cx, infoY + 21, {
        font: `800 9.8px ${FONT_STACK}`, fill: selMeta.rim, stroke: '#09090b', lineWidth: 2.6, maxWidth: cardW - 28,
      });
    }

    // 5. Compact Cost Row + Primary Action Button(s)
    const isMax = selUnl && selLv >= MIST_POTION_MAX_LEVEL;
    let costEntries = [];
    let needEss = 0;
    if (!selUnl) costEntries = Object.entries(sel.craftCost || {});
    else if (!isMax) {
      const rc = getMistPotionRefineCost(sel.id, selLv + 1);
      needEss = rc.essence;
      costEntries = Object.entries(rc.herbs);
    }

    const costY = cardY + cardH - 74;
    if (!isRitual && (needEss > 0 || costEntries.length > 0)) {
      const chips = [];
      if (needEss > 0) chips.push({ key: 'essence', have: ess, need: needEss });
      costEntries.forEach(([hk, hv]) => chips.push({ key: hk, have: herbs[hk] || 0, need: Number(hv || 0) }));
      const stepW = Math.min(82, (cardW - 40) / Math.max(1, chips.length));
      const startX = cx - ((chips.length - 1) * stepW) / 2;
      chips.forEach((ch, ci) => {
        const ix = startX + ci * stepW - 14;
        drawLootIcon(ctx, ch.key, ix, costY, 18);
        drawOutlinedText(ctx, `${ch.have}/${ch.need}`, ix + 12, costY, {
          font: `900 10px ${FONT_NUM}`,
          fill: ch.have >= ch.need ? '#86efac' : '#fca5a5',
          stroke: '#09090b',
          lineWidth: 2.6,
          align: 'left',
        });
      });
    }

    const canAct = !isMax && ess >= needEss && costEntries.every(([k, v]) => (herbs[k] || 0) >= Number(v || 0));
    const btnY = cardY + cardH - 50;
    const btnH = 38;
    if (isRitual) {
      drawActivityActionButton(ctx, cardX + 20, btnY, cardW - 40, btnH, { radius: 11, tone: 'slate', lipDepth: 2 });
      drawOutlinedText(ctx, '取消仪式', cx, btnY + btnH / 2, {
        font: `900 11px ${FONT_STACK}`, fill: '#e2e8f0', stroke: '#0f172a', lineWidth: 2.4,
      });
      hits.add(cardX + 20, btnY, cardW - 40, btnH + 4, () => {
        soundFX.playClick();
        this.brewing = null;
      });
    } else if (!selUnl) {
      drawActivityActionButton(ctx, cardX + 20, btnY, cardW - 40, btnH, {
        radius: 11, tone: 'emerald', faceted: true, disabled: !canAct, lipDepth: 2.4,
      });
      drawOutlinedText(ctx, canAct ? `开炉炼制「${sel.name.slice(0, 4)}」` : '灵材不足 · 公路采集', cx, btnY + btnH / 2, {
        font: `900 11.5px ${FONT_STACK}`, fill: '#fefce8', stroke: '#052e16', lineWidth: 2.6,
      });
      hits.add(cardX + 20, btnY, cardW - 40, btnH + 4, () => {
        if (!canAct) { this.showToast('材料不足，出发公路冒险收集！'); return; }
        soundFX.playClick();
        this.brewing = { mode: 'craft', potionId: sel.id, stirs: 0, maxStirs: 3, tapped: {} };
      });
    } else {
      const bw = (cardW - 50) / 2;
      drawActivityActionButton(ctx, cardX + 20, btnY, bw, btnH, {
        radius: 11, tone: selEq ? 'amber' : 'emerald', faceted: true, lipDepth: 2.4,
      });
      drawOutlinedText(ctx, selEq ? '卸下灵液' : '携带出战', cardX + 20 + bw / 2, btnY + btnH / 2, {
        font: `900 11px ${FONT_STACK}`, fill: '#fffbeb', stroke: selEq ? '#451a03' : '#052e16', lineWidth: 2.5,
      });
      hits.add(cardX + 20, btnY, bw, btnH + 4, () => {
        soundFX.playClick();
        this.onUpdateSave((p) => ({ ...p, mistEquippedPotion: selEq ? null : sel.id }));
        this.cauldronFx.flash = 0.25;
        this.cauldronFx.flashColor = selEq ? '#fbbf24' : selMeta.accent;
      });
      drawActivityActionButton(ctx, cardX + 30 + bw, btnY, bw, btnH, {
        radius: 11, tone: isMax ? 'gold' : 'blue', faceted: true, disabled: !canAct && !isMax, lipDepth: 2.4,
      });
      drawOutlinedText(ctx, isMax ? '已达巅峰' : `入炉精炼 Lv.${selLv + 1}`, cardX + 30 + bw + bw / 2, btnY + btnH / 2, {
        font: `900 11px ${FONT_STACK}`, fill: '#ffffff', stroke: isMax ? '#451a03' : '#082f49', lineWidth: 2.5,
      });
      hits.add(cardX + 30 + bw, btnY, bw, btnH + 4, () => {
        if (isMax || !canAct) { this.showToast(isMax ? '已满级！' : '林灵精华或素材不足！'); return; }
        soundFX.playClick();
        this.brewing = { mode: 'refine', potionId: sel.id, stirs: 0, maxStirs: 3, tapped: {}, costEntries, needEss };
      });
    }

    ctx.restore(); // clip

    // Outer antique bronze-and-gold bevel frame
    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 22);
    ctx.stroke();
    ctx.strokeStyle = selMeta.accent;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cardX + 4, cardY + 4, cardW - 8, cardH - 8, 18);
    ctx.stroke();
    ctx.restore();
  }

  _renderCauldronDrawer(ctx, x, y, w, h, hits) {
    // Fallback delegator (actual cauldron now renders via full-bleed _renderCauldronSanctuaryModal)
    this._renderCauldronSanctuaryModal(ctx, this.viewportW || 390, this.viewportH || 780, 0, 0, hits);
  }

  _renderNpcDrawer(ctx, x, y, w, h, hits) {
    const assign = getMistNpcAssign(this.save);
    const unlocked = (Array.isArray(this.save.unlockedNpcs) ? this.save.unlockedNpcs : []).filter((id) => id in NPCS);
    const slotW = (w - 12) / 4;
    ROAD_SQUAD_SLOTS.forEach((sl, idx) => {
      const sx = x + idx * (slotW + 4);
      const isSel = this.selectedNpcSlot === sl.id;
      const assignedId = assign[sl.id];
      drawParchmentCard(ctx, sx, y, slotW, 56, { radius: 9, active: isSel, fill: assignedId ? '#ecfdf5' : '#f6eedb', border: isSel ? '#d97706' : assignedId ? '#16a34a' : '#a47e50' });
      drawNpcAvatarCircle(ctx, assignedId, sx + slotW / 2, y + 21, 14, sl.accent);
      ctx.font = `900 9px ${FONT_STACK}`; ctx.fillStyle = '#3b2410'; ctx.textAlign = 'center';
      ctx.fillText(assignedId ? NPCS[assignedId].name.slice(0, 3) : sl.short, sx + slotW / 2, y + 45);
      hits.add(sx, y, slotW, 58, () => { soundFX.playClick(); this.selectedNpcSlot = sl.id; });
    });

    const curMeta = ROAD_SQUAD_SLOTS.find((s) => s.id === this.selectedNpcSlot) || ROAD_SQUAD_SLOTS[0];
    drawParchmentCard(ctx, x, y + 62, w, 24, { radius: 7, fill: '#fef9e7', border: '#c4a472' });
    ctx.font = `800 9px ${FONT_STACK}`; ctx.fillStyle = '#5c3a1a'; ctx.textAlign = 'center';
    ctx.fillText(`${curMeta.label}：${curMeta.desc}`, x + w / 2, y + 74, w - 12);

    const listY = y + 92;
    const listH = h - 92;
    ctx.save(); ctx.beginPath(); ctx.rect(x, listY, w, listH); ctx.clip();
    if (unlocked.length === 0) {
      drawParchmentCard(ctx, x, listY + 6, w, 62, { radius: 10 });
      ctx.font = `800 10.5px ${FONT_STACK}`; ctx.fillStyle = '#78716c'; ctx.textAlign = 'center';
      ctx.fillText('通关主线救出村庄同伴后即可指派同行！', x + w / 2, listY + 37);
      ctx.restore();
      return;
    }
    const rowH = 66; const gap = 6;
    this.npcScroll.maxScroll = Math.max(0, unlocked.length * (rowH + gap) - listH);
    this.npcScroll.offset = Math.max(0, Math.min(this.npcScroll.maxScroll, this.npcScroll.offset));
    hits.addScroll(x, listY, w, listH, this.npcScroll, this.npcScroll.maxScroll);

    unlocked.forEach((npcId, idx) => {
      const cy = listY + idx * (rowH + gap) - this.npcScroll.offset;
      if (cy + rowH < listY || cy > listY + listH) return;
      const npc = NPCS[npcId];
      const prof = getNpcLootProfile(npcId);
      const expInfo = getMistNpcLevel(this.save.mistNpcExp?.[npcId] || 0);
      const pickupPct = Math.min(95, Math.round((prof.baseChance + (expInfo.lv - 1) * 0.03) * 100));
      const isHere = assign[this.selectedNpcSlot] === npcId;
      drawParchmentCard(ctx, x, cy, w, rowH, { radius: 9, active: isHere, fill: isHere ? '#ecfdf5' : '#f6eedb' });
      drawNpcAvatarCircle(ctx, npcId, x + 28, cy + rowH / 2, 18, isHere ? '#16a34a' : '#facc15');
      ctx.textAlign = 'left'; ctx.font = `900 10.8px ${FONT_STACK}`; ctx.fillStyle = '#3b2410';
      ctx.fillText(`${npc.name} L${expInfo.lv} · ${prof.tag}`, x + 54, cy + 17);
      ctx.font = `800 8.5px ${FONT_NUM}`; ctx.fillStyle = '#b45309';
      ctx.fillText(`拾取概率 ${pickupPct}% · 倾向：${getTopLootText(npcId, 2)}`, x + 54, cy + 36, w - 126);
      const top2 = prof.table.slice().sort((a, b) => b.w - a.w).slice(0, 3);
      top2.forEach((e, ei) => {
        drawLootIcon(ctx, e.key, x + 62 + ei * 52, cy + 53, 15);
        ctx.font = `800 8px ${FONT_NUM}`; ctx.fillStyle = '#15803d';
        ctx.fillText(`${e.w}%`, x + 73 + ei * 52, cy + 53);
      });
      const bx = x + w - 66;
      drawActivityActionButton(ctx, bx, cy + 17, 56, 32, { radius: 8, tone: isHere ? 'amber' : 'emerald', lipDepth: 2 });
      drawOutlinedText(ctx, isHere ? '撤回' : '出战', bx + 28, cy + 33, { font: `900 10px ${FONT_STACK}`, fill: '#ffffff', stroke: isHere ? '#451a03' : '#052e16', lineWidth: 2.2 });
      hits.add(bx, cy + 14, 58, 38, () => this._assignNpcToSlot(this.selectedNpcSlot, isHere ? null : npcId));
    });
    ctx.restore();
  }

  _renderBrewingOverlay(ctx, W, H, hits) {
    // Fallback only; crafting/refining now runs directly inside _renderCauldronSanctuaryModal!
    if (this.activeDrawer !== 'cauldron') this._completeCauldronRitual(this.brewing);
  }

  _renderRiskChoiceModal(ctx, W, H, hits) {
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});
    const pw = Math.min(336, W - 26);
    const ph = 256;
    const px = (W - pw) / 2;
    const py = (H - ph) / 2;
    drawMistPanel(ctx, px, py, pw, ph, { radius: 16 });
    drawMistBanner(ctx, px + 14, py + 14, pw - 28, 56, '守林灵败退！是否乘胜追击？', `已解锁第 ${this.riskChoice.depth + 1} 层！此刻可搏取更高回报`);

    const cw = (pw - 44) / 2;
    const cy = py + 86;
    drawParchmentCard(ctx, px + 16, cy, cw, 146, { radius: 12, fill: '#fbf4e2', border: '#8b5e2a' });
    drawVectorIcon(ctx, 'shield', px + 16 + cw / 2, cy + 36, 26, '#059669', 2.4);
    ctx.font = `900 12px ${FONT_STACK}`; ctx.fillStyle = '#3b2110'; ctx.textAlign = 'center';
    ctx.fillText('见好就收', px + 16 + cw / 2, cy + 72);
    ctx.font = `700 9.5px ${FONT_STACK}`; ctx.fillStyle = '#6b451c';
    ctx.fillText('100% 稳妥带走全部战利品', px + 16 + cw / 2, cy + 95, cw - 12);
    drawActivityActionButton(ctx, px + 28, cy + 108, cw - 24, 28, { radius: 8, tone: 'emerald', faceted: true, lipDepth: 1.8 });
    drawOutlinedText(ctx, '安全结算', px + 16 + cw / 2, cy + 122, { font: `900 10px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#052e16', lineWidth: 2 });
    hits.add(px + 16, cy, cw, 146, () => {
      this.riskChoice = null;
      this._finishRun(true, '稳健凯旋！沿途收获 100% 入库！', true);
    });

    const rx = px + 28 + cw;
    drawParchmentCard(ctx, rx, cy, cw, 146, { radius: 12, fill: '#fef3c7', border: '#d9a441', active: true });
    drawVectorIcon(ctx, 'flame', rx + cw / 2, cy + 36, 26, '#b45309', 2.4);
    ctx.font = `900 12px ${FONT_STACK}`; ctx.fillStyle = '#4a2b10';
    ctx.fillText('深雾狂潮', rx + cw / 2, cy + 72);
    ctx.font = `700 9.5px ${FONT_STACK}`; ctx.fillStyle = '#78350f';
    ctx.fillText('再战狂暴守林灵，全收益×1.6!', rx + cw / 2, cy + 95, cw - 12);
    drawActivityActionButton(ctx, rx + 12, cy + 108, cw - 24, 28, { radius: 8, tone: 'amber', faceted: true, lipDepth: 1.8 });
    drawOutlinedText(ctx, '迎战狂潮!', rx + cw / 2, cy + 122, { font: `900 10px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#451a03', lineWidth: 2 });
    hits.add(rx, cy, cw, 146, () => {
      this.riskChoice = null;
      this._startOnRoadBattle({ id: 'ev_frenzy', kind: 'boss', spriteKey: 'mist_boss_wisp' }, true, true);
    });
  }

  _renderResultCard(ctx, W, H, hits) {
    const r = this.expeditionResult;
    const g = r.gain;
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => { this.expeditionResult = null; });
    const pw = Math.min(340, W - 24);
    const ph = 328;
    const px = (W - pw) / 2;
    const py = (H - ph) / 2;
    drawMistPanel(ctx, px, py, pw, ph, { radius: 16 });
    drawMistBanner(
      ctx, px + 14, py + 14, pw - 28, 56,
      r.beatBoss ? `第 ${r.depth} 层公路大捷！` : r.fullLoot ? `第 ${r.depth} 层平安凯旋` : '撤离救援结算',
      r.unlockedNewDepth ? `恭喜解锁第 ${r.depth + 1} 层迷雾公路！` : r.msg
    );

    const sampleTotal = Object.values(g.samples || {}).reduce((a, b) => a + b, 0);
    const row1 = [
      { key: 'moonleaf', val: g.herbs.moonleaf || 0 },
      { key: 'sunspore', val: g.herbs.sunspore || 0 },
      { key: 'abyssmoss', val: g.herbs.abyssmoss || 0 },
      { key: 'essence', val: g.essence || 0 },
    ];
    const cellW = (pw - 36) / 4;
    row1.forEach((it, idx) => {
      const cx = px + 18 + idx * cellW;
      drawParchmentCard(ctx, cx + 2, py + 82, cellW - 4, 62, { radius: 9 });
      drawLootIcon(ctx, it.key, cx + cellW / 2, py + 106, 30);
      ctx.font = `900 10.5px ${FONT_NUM}`; ctx.fillStyle = '#15803d'; ctx.textAlign = 'center';
      ctx.fillText(`+${it.val}`, cx + cellW / 2, py + 131);
    });

    const row2 = [
      { key: 'coins', val: g.coins || 0 },
      { key: 'gems', val: g.gems || 0 },
      { key: 'sample', val: sampleTotal },
      { key: 'tickets', val: g.tickets || 0 },
    ];
    row2.forEach((it, idx) => {
      const cx = px + 18 + idx * cellW;
      drawParchmentCard(ctx, cx + 2, py + 152, cellW - 4, 62, { radius: 9, fill: '#fefce8' });
      drawLootIcon(ctx, it.key, cx + cellW / 2, py + 176, 26);
      ctx.font = `900 10.5px ${FONT_NUM}`; ctx.fillStyle = '#b45309'; ctx.textAlign = 'center';
      ctx.fillText(`+${it.val}`, cx + cellW / 2, py + 201);
    });

    drawParchmentCard(ctx, px + 18, py + 224, pw - 36, 32, { radius: 9, fill: '#fbf4e2', border: '#d9a441' });
    ctx.font = `900 10px ${FONT_STACK}`; ctx.fillStyle = '#4a2b10'; ctx.textAlign = 'center';
    ctx.fillText(`随行同伴熟稔度 +${r.npcExpGain}`, W / 2, py + 240);

    drawActivityActionButton(ctx, W / 2 - 84, py + 268, 168, 42, { radius: 11, tone: 'amber', faceted: true, lipDepth: 2.2 });
    drawOutlinedText(ctx, '收下全部收获', W / 2, py + 289, { font: `900 12.5px ${FONT_STACK}`, fill: '#fef3c7', stroke: '#451a03', lineWidth: 2.6 });
    hits.add(px + 14, py + 264, pw - 28, 52, () => { soundFX.playClick(); this.expeditionResult = null; });
  }
}

export { MistForestScreen };
