import { CAMP_STATIONS, EQUIPPABLE_WEAPON_ORDER, EXPLORATION_LANDMARKS, FEATURE_UNLOCK_CONFIGS, GAME_IMAGES, HERO_CLASSES, HEROES, MATERIAL_TIERS, MATERIAL_TIER_ORDER, MAX_IDLE_HOURS, MINE_ACTIVITY_TIERS, MINE_RELICS, MINE_STAMINA_COST, MINE_TOOL_ORDER, MINE_TOOLS, NPCS, NPC_MAX_LEVEL, NPC_ORDER, NPC_WELCOME_DIALOGUES, getChestAllowedWeaponPool, getDailyMineQuotaStatus, getHeroActiveLoadout, getHeroCombatStats, getMineToolUpgradeCost, getNextPickaxeTierConfig, getNpcShardsRequired, getHeroDefaultWeapon, hasAnyHeroUpgradeAvailable, hasAnyWeaponUpgradeAvailable, isDefaultHeroWeapon, pickWeaponByChestOdds } from "../data/gameData";
import { getTodayKey } from "../utils/adapter";
import { soundFX } from "../utils/sound";
import { calculateAccumulatedIdleRewards, getNpcRarityLabel } from "../utils/idleSystem";
import { getImage, getSprite, getHeroClassAvatarImage, preloadAsset } from "../utils/spriteLoader";
import { FONT_NUM, FONT_STACK, computeModalBox, draw3DButton, drawCoverImage, drawHeroIcon, drawMaterialIcon, drawNpcIcon, drawNpcHeadIcon, drawOutlinedText, drawResourceIcon, drawShardIcon, drawTutorialGuideArrow, drawVectorIcon, getLobbyModalBounds, getRarityColors, makeLinearGradient, wrapLines } from "../utils/canvasUi";
import { advanceTypewriter, completeTypewriter, createTypewriterState, sliceQuotedWrappedLines } from "../utils/typewriter";
import { renderAltarModal, updateAltarTrial } from "./altarModal";
import { renderMistForestModal } from "./mistForestModal";
import { renderCreekPierModal } from "./creekPierModal";

function getLandmarkUnlockInfo(lmId, save) {
  const cleared = Array.isArray(save?.clearedStages) ? save.clearedStages : [];
  const maxSt = save?.maxUnlockedStage || 1;
  if (lmId === 'mine') {
    return {
      unlocked: Boolean(save?.mineActivityUnlocked),
      reqStage: 5,
      actionTag: '采掘',
      icon: 'hammer',
      lockHint: '第5关解锁',
    };
  }
  if (lmId === 'ruins') {
    return {
      unlocked: cleared.includes(7) || maxSt >= 8,
      reqStage: 7,
      actionTag: '符文',
      icon: 'sparkles',
      lockHint: '通关第7关解锁',
    };
  }
  if (lmId === 'mist_forest') {
    return {
      unlocked: cleared.includes(10) || maxSt >= 11,
      reqStage: 10,
      actionTag: '探险',
      icon: 'leaf',
      lockHint: '通关第10关解锁',
    };
  }
  if (lmId === 'creek_pier') {
    return {
      unlocked: cleared.includes(15) || maxSt >= 16,
      reqStage: 15,
      actionTag: '垂钓',
      icon: 'compass',
      lockHint: '通关第15关解锁',
    };
  }
  return { unlocked: false, reqStage: 99, actionTag: '', icon: 'compass', lockHint: '敬请期待' };
}

// Connected cobblestone & sandy village lanes — 适配新家园地图（homeland_village_map_v5_outpaint）
// 坐标按整图百分比标注，全部沿石板路/门前空地分布，右下河流区域（紫线以下）不布点，避免 NPC 走进水里穿帮。
const CAMP_ROAD_GRAPH = {
  lane_nw_mine: { x: 28, y: 22, neighbors: ['lane_nw_mid'] },
  lane_nw_mid: { x: 45, y: 30, neighbors: ['lane_nw_mine', 'lane_n_gate'] },
  lane_n_gate: {
    x: 52,
    y: 42,
    neighbors: ['lane_nw_mid', 'lane_ne_curve', 'street_upper_mid'],
  },
  lane_ne_curve: {
    x: 64,
    y: 40,
    neighbors: ['lane_n_gate', 'lane_ne_wood', 'street_upper_e'],
  },
  lane_ne_wood: { x: 70, y: 28, neighbors: ['lane_ne_curve'] },

  street_forge_door: { x: 34, y: 46, neighbors: ['street_upper_w'] },
  street_upper_w: {
    x: 40,
    y: 46,
    neighbors: ['street_forge_door', 'street_upper_mid', 'street_west_bend'],
  },
  street_upper_mid: {
    x: 50,
    y: 44,
    neighbors: ['lane_n_gate', 'street_upper_w', 'street_upper_e'],
  },
  street_upper_e: {
    x: 62,
    y: 45,
    neighbors: ['lane_ne_curve', 'street_upper_mid', 'street_med_front'],
  },
  street_med_front: {
    x: 72,
    y: 47,
    neighbors: ['street_upper_e', 'street_east_bend'],
  },

  street_west_bend: {
    x: 32,
    y: 49,
    neighbors: ['street_upper_w', 'street_west_stone', 'street_west_gap'],
  },
  street_west_stone: {
    x: 27,
    y: 50,
    neighbors: ['street_west_bend', 'street_west_far'],
  },
  street_west_far: {
    x: 9,
    y: 48,
    neighbors: ['street_west_stone'],
  },
  street_west_gap: {
    x: 38,
    y: 52,
    neighbors: ['street_west_bend', 'plaza_w', 'street_west_eastlane'],
  },
  street_west_eastlane: {
    x: 40,
    y: 57,
    neighbors: ['street_west_gap', 'plaza_sw', 'street_sw_curve'],
  },
  street_sw_curve: {
    x: 36,
    y: 62,
    neighbors: ['street_west_eastlane', 'street_sw_corner'],
  },
  street_sw_corner: {
    x: 28,
    y: 66,
    neighbors: ['street_sw_curve', 'street_sw_fork'],
  },
  street_sw_fork: {
    x: 22,
    y: 66,
    neighbors: ['street_sw_corner', 'street_sw_lane', 'street_sw_south'],
  },
  street_sw_lane: {
    x: 13,
    y: 65,
    neighbors: ['street_sw_fork', 'street_sw_tavern'],
  },
  street_sw_tavern: {
    x: 8,
    y: 65,
    neighbors: ['street_sw_lane'],
  },
  street_sw_south: {
    x: 33,
    y: 73,
    neighbors: ['street_sw_fork', 'market_apron_w'],
  },

  street_east_bend: {
    x: 68,
    y: 50,
    neighbors: ['street_med_front', 'street_east_lamp'],
  },
  street_east_lamp: {
    x: 65,
    y: 54,
    neighbors: ['street_east_bend', 'plaza_e', 'street_east_lane'],
  },
  street_east_lane: {
    x: 63,
    y: 59,
    neighbors: ['street_east_lamp', 'plaza_se', 'street_se_turn'],
  },
  street_se_turn: {
    x: 65,
    y: 67,
    neighbors: ['street_east_lane', 'street_herb_door', 'street_se_wagon'],
  },
  street_herb_door: {
    x: 80,
    y: 66,
    neighbors: ['street_se_turn'],
  },
  street_se_wagon: {
    x: 66,
    y: 68,
    neighbors: ['street_se_turn', 'street_se_fork'],
  },
  street_se_fork: {
    x: 66,
    y: 71,
    neighbors: ['street_se_wagon', 'market_apron_e', 'pier_approach'],
  },

  plaza_w: {
    x: 44,
    y: 52,
    neighbors: ['street_west_gap', 'plaza_sw'],
  },
  plaza_sw: {
    x: 46,
    y: 57,
    neighbors: ['plaza_w', 'street_west_eastlane', 'plaza_s'],
  },
  plaza_s: {
    x: 52,
    y: 58,
    neighbors: ['plaza_sw', 'plaza_se'],
  },
  plaza_se: {
    x: 57,
    y: 57,
    neighbors: ['plaza_s', 'plaza_e', 'street_east_lane'],
  },
  plaza_e: {
    x: 59,
    y: 52,
    neighbors: ['plaza_se', 'street_east_lamp'],
  },

  market_apron_w: {
    x: 38,
    y: 72,
    neighbors: ['street_sw_south', 'market_apron_mid'],
  },
  market_apron_mid: {
    x: 51,
    y: 74,
    neighbors: ['market_apron_w', 'market_apron_e'],
  },
  market_apron_e: {
    x: 64,
    y: 72,
    neighbors: ['market_apron_mid', 'street_se_fork'],
  },
  pier_approach: {
    x: 68,
    y: 74,
    neighbors: ['street_se_fork'],
  },
};

const START_ROAD_NODES = [
  'plaza_s',
  'plaza_sw',
  'plaza_se',
  'street_west_eastlane',
  'street_east_lane',
  'street_upper_mid',
  'street_se_turn',
  'market_apron_mid',
  'market_apron_w',
  'street_sw_fork',
];

// 新家园地图（homeland_village_map）劳作落点：站在建筑门前的可站立路面，不压在建筑/菜地上
const STATION_ANCHORS = {
  forge: { x: 24, y: 46, gateNode: 'street_forge_door' },
  watchtower: { x: 53, y: 34, gateNode: 'lane_n_gate' },
  medical: { x: 72, y: 47, gateNode: 'street_med_front' },
  kitchen: { x: 18, y: 63, gateNode: 'street_sw_fork' },
  alchemy: { x: 80, y: 66, gateNode: 'street_herb_door' },
  market: { x: 51, y: 74, gateNode: 'market_apron_mid' },
};

// 四大核心功能对应的家园地图建筑按钮与 NPC 引导落点（与新生成地图地标一一对应）
const VILLAGE_HUBS = [
  {
    id: 'upgrade',
    label: '武装工坊',
    icon: 'shield',
    xPct: 26.5,
    yPct: 33.0,
    focusXPct: 28,
    focusYPct: 40,
    roadNode: 'street_forge_door',
    stopX: 33.5,
    stopY: 45.5,
    facingLeft: true,
    npcId: 'npc_tinker',
    topColor: '#3b2563',
    bottomColor: '#2b1b47',
    borderColor: 'rgba(196, 181, 253, 0.85)',
    lipColor: '#160b29',
    iconColor: '#fcd34d',
    sparkColor: '#fde047',
    chatter: '指挥官，武装工坊准备好了！',
    arriveChatter: '就是这里！',
  },
  {
    id: 'checkin',
    label: '每日签到',
    icon: 'calendar',
    xPct: 76.5,
    yPct: 31.5,
    focusXPct: 74,
    focusYPct: 39,
    roadNode: 'street_med_front',
    stopX: 70.5,
    stopY: 47.0,
    facingLeft: false,
    npcId: 'npc_medic',
    topColor: '#1e293b',
    bottomColor: '#0f172a',
    borderColor: 'rgba(251, 113, 133, 0.85)',
    lipColor: '#020617',
    iconColor: '#fda4af',
    sparkColor: '#fda4af',
    chatter: '指挥官，签到亭整理好啦！',
    arriveChatter: '来这儿领补给！',
  },
  {
    id: 'roster',
    label: '家园伙伴',
    icon: 'users',
    xPct: 80.5,
    yPct: 51.0,
    focusXPct: 79,
    focusYPct: 58,
    roadNode: 'street_herb_door',
    stopX: 79.0,
    stopY: 66.0,
    facingLeft: false,
    npcId: 'npc_scout',
    topColor: '#3a2110',
    bottomColor: '#2a170b',
    borderColor: 'rgba(251, 191, 36, 0.85)',
    lipColor: '#1e0e04',
    iconColor: '#fcd34d',
    sparkColor: '#fcd34d',
    chatter: '大伙都在营地等您呢！',
    arriveChatter: '伙伴都在这里！',
  },
  {
    id: 'shop',
    label: '珍宝商店',
    icon: 'shop',
    xPct: 50.5,
    yPct: 62.5,
    focusXPct: 50,
    focusYPct: 69,
    roadNode: 'market_apron_mid',
    stopX: 50.5,
    stopY: 74.5,
    facingLeft: false,
    npcId: 'npc_pearl',
    topColor: '#4f212f',
    bottomColor: '#381822',
    borderColor: 'rgba(253, 164, 175, 0.85)',
    lipColor: '#1f0a11',
    iconColor: '#fda4af',
    sparkColor: '#fde047',
    chatter: '指挥官，商铺开张啦！',
    arriveChatter: '快进来看看！',
  },
];

function getVillageHub(id) {
  return VILLAGE_HUBS.find((h) => h.id === id) || null;
}

function getCutsceneRunnerNpcIds(hs) {
  const extras = [];
  if (hs.mineIntroCutscene) extras.push('npc_tinker');
  if (hs.ruinsIntroCutscene && hs.ruinsIntroCutscene.npcId) extras.push(hs.ruinsIntroCutscene.npcId);
  if (hs.mistIntroCutscene && hs.mistIntroCutscene.npcId) extras.push(hs.mistIntroCutscene.npcId);
  if (hs.featureCutscene && hs.featureCutscene.npcId) extras.push(hs.featureCutscene.npcId);
  if (hs.hubFocusGuide && hs.hubFocusGuide.npcId) extras.push(hs.hubFocusGuide.npcId);
  return extras;
}

function panCameraTowardMapPoint(hs, focusXPct, focusYPct, dt, opts = {}) {
  const viewW = hs.pan.viewW || 390;
  const viewH = hs.pan.viewH || 844;
  const baseW =
    hs.pan.baseMapW || Math.max(Math.round(viewW * 1.85), Math.round(viewH * 1.55 * 0.75));
  const baseH = hs.pan.baseMapH || Math.round((baseW * 4) / 3);
  const floorZ = hs.pan.zoomFloor || Math.min(1, Math.max(viewW / baseW, viewH / baseH));
  const targetZoom = Math.min(1, Math.max(floorZ, opts.targetZoom || 0.9));
  if (!hs.pan.initialized) {
    const curZoom = hs.pan.zoom || floorZ;
    const curMapW = Math.round(baseW * curZoom);
    const curMapH = Math.round(baseH * curZoom);
    hs.pan.x = Math.round((viewW - curMapW) / 2);
    hs.pan.y = Math.round((viewH - curMapH) / 2);
    hs.pan.zoomDefaulted = true;
    hs.pan.initialized = true;
  }
  const lerpK = Math.min(1, dt * (opts.speed || 4.8));
  const curZoom = typeof hs.pan.zoom === 'number' ? hs.pan.zoom : targetZoom;
  hs.pan.zoom = curZoom + (targetZoom - curZoom) * lerpK;
  const mapW = Math.round(baseW * hs.pan.zoom);
  const mapH = Math.round(baseH * hs.pan.zoom);
  const sx = typeof opts.screenXRatio === 'number' ? opts.screenXRatio : 0.5;
  const sy = typeof opts.screenYRatio === 'number' ? opts.screenYRatio : 0.36;
  const targetX = Math.max(viewW - mapW, Math.min(0, Math.round(viewW * sx - (focusXPct / 100) * mapW)));
  const targetY = Math.max(viewH - mapH, Math.min(0, Math.round(viewH * sy - (focusYPct / 100) * mapH)));
  hs.pan.x += (targetX - hs.pan.x) * lerpK;
  hs.pan.y += (targetY - hs.pan.y) * lerpK;
  const settled =
    Math.hypot(hs.pan.x - targetX, hs.pan.y - targetY) < 7 &&
    Math.abs(hs.pan.zoom - targetZoom) < 0.015;
  return { settled, targetX, targetY, targetZoom };
}

function stepNpcSprintToPoint(hs, npcId, targetCfg, dtMs, modeKey) {
  const npc = npcId && hs.simPositions && hs.simPositions[npcId];
  if (!npc) return true;
  const runMode = `${modeKey}_RUN`;
  const waitMode = `${modeKey}_WAIT`;
  if (npc.mode !== runMode && npc.mode !== waitMode) {
    const startNode = findNearestRoadNode(npc.x, npc.y);
    const roadPath = findRoadPath(startNode, targetCfg.roadNode);
    npc.mode = runMode;
    npc.nodeId = startNode;
    npc.pathQueue = [...roadPath, { x: targetCfg.stopX, y: targetCfg.stopY }];
    npc.moving = false;
    npc.nextActionMs = hs.simClockMs;
    npc.surprise = null;
    npc.restEmoji = null;
    npc.chatter = targetCfg.chatter || '跟我来！';
  }
  if (npc.mode === waitMode) return true;
  if (npc.moving && npc.moveDurationMs > 0) {
    npc.moveElapsedMs = Math.min(npc.moveDurationMs, (npc.moveElapsedMs || 0) + dtMs);
    const prog = Math.min(1, npc.moveElapsedMs / npc.moveDurationMs);
    npc.x = npc.fromX + (npc.toX - npc.fromX) * prog;
    npc.y = npc.fromY + (npc.toY - npc.fromY) * prog;
  }
  if (hs.simClockMs >= npc.nextActionMs) {
    if (npc.moving) {
      npc.x = npc.toX;
      npc.y = npc.toY;
      npc.fromX = npc.toX;
      npc.fromY = npc.toY;
    }
    if (npc.pathQueue && npc.pathQueue.length > 0) {
      const nextStep = npc.pathQueue.shift();
      const targetPt = typeof nextStep === 'string' ? CAMP_ROAD_GRAPH[nextStep] : nextStep;
      if (typeof nextStep === 'string') npc.nodeId = nextStep;
      const tx = targetPt.x;
      const ty = targetPt.y;
      const dist = Math.hypot(tx - npc.x, (ty - npc.y) * 1.33);
      const dur = Math.max(170, Math.min(460, Math.round(dist * 28)));
      npc.fromX = npc.x;
      npc.fromY = npc.y;
      npc.toX = tx;
      npc.toY = ty;
      npc.facingLeft = Math.abs(tx - npc.x) > 0.3 ? tx < npc.x : Boolean(targetCfg.facingLeft);
      npc.moving = true;
      npc.moveElapsedMs = 0;
      npc.moveDurationMs = dur;
      npc.nextActionMs = hs.simClockMs + dur;
    } else {
      npc.moving = false;
      npc.facingLeft = Boolean(targetCfg.facingLeft);
      npc.mode = waitMode;
      npc.chatter = targetCfg.arriveChatter || '就是这里！';
      return true;
    }
  }
  return false;
}

function snapNpcToHub(hs, npcId, targetCfg, keepChatter = false) {
  const npc = npcId && hs.simPositions && hs.simPositions[npcId];
  if (!npc) return;
  npc.x = targetCfg.stopX;
  npc.y = targetCfg.stopY;
  npc.fromX = targetCfg.stopX;
  npc.fromY = targetCfg.stopY;
  npc.toX = targetCfg.stopX;
  npc.toY = targetCfg.stopY;
  npc.moving = false;
  npc.facingLeft = Boolean(targetCfg.facingLeft);
  if (!keepChatter) npc.chatter = null;
}

const STATION_MULTI_OFFSETS = [
  { dx: 0, dy: 0 },
  { dx: -2.2, dy: 0.6 },
  { dx: 2.2, dy: 0.6 },
  { dx: 0, dy: 1.4 },
];

const REST_EMOJIS = ['☕', '💤', '🌿'];
const REST_CHATTER_LINES = [
  '歇一会儿~',
  '吹吹微风好舒服',
  '喝口热茶再干活',
  '小镇越来越热闹啦',
  '晒晒太阳真惬意~',
];

// H5 CSS keyframes mirrored from src/index.css (transform-origin: bottom center).
// Each frame: p=phase(0..1), tx/ty=pixel offset, rot=degrees, sx/sy=scale, opacity.
const NPC_POSE_ANIMS = {
  walk: {
    durationMs: 440,
    eased: false,
    frames: [
      { p: 0, tx: 0, ty: 0, rot: -3.5, sx: 1.01, sy: 0.97, opacity: 1 },
      { p: 0.25, tx: 0, ty: -2.5, rot: 0, sx: 0.98, sy: 1.03, opacity: 1 },
      { p: 0.5, tx: 0, ty: 0, rot: 3.5, sx: 1.01, sy: 0.97, opacity: 1 },
      { p: 0.75, tx: 0, ty: -2.5, rot: 0, sx: 0.98, sy: 1.03, opacity: 1 },
      { p: 1, tx: 0, ty: 0, rot: -3.5, sx: 1.01, sy: 0.97, opacity: 1 },
    ],
  },
  idle: {
    durationMs: 2600,
    eased: true,
    frames: [
      { p: 0, tx: 0, ty: 0, rot: 0, sx: 1, sy: 1, opacity: 1 },
      { p: 0.5, tx: 0, ty: 0, rot: 0, sx: 1.025, sy: 0.975, opacity: 1 },
      { p: 1, tx: 0, ty: 0, rot: 0, sx: 1, sy: 1, opacity: 1 },
    ],
  },
  work: {
    durationMs: 1150,
    eased: true,
    frames: [
      { p: 0, tx: 0, ty: 0, rot: -1.5, sx: 1, sy: 1, opacity: 1 },
      { p: 0.24, tx: 0, ty: 0, rot: 3.5, sx: 1.05, sy: 0.93, opacity: 1 },
      { p: 0.48, tx: 0, ty: 0, rot: -1.5, sx: 0.98, sy: 1.03, opacity: 1 },
      { p: 0.72, tx: 0, ty: 0, rot: 2.8, sx: 1.04, sy: 0.94, opacity: 1 },
      { p: 1, tx: 0, ty: 0, rot: -1.5, sx: 1, sy: 1, opacity: 1 },
    ],
  },
  rest: {
    durationMs: 3100,
    eased: true,
    frames: [
      { p: 0, tx: 0, ty: 1, rot: 0, sx: 1.03, sy: 0.96, opacity: 1 },
      { p: 0.5, tx: 0, ty: 2, rot: 0, sx: 1.05, sy: 0.93, opacity: 1 },
      { p: 1, tx: 0, ty: 1, rot: 0, sx: 1.03, sy: 0.96, opacity: 1 },
    ],
  },
};

const NPC_WALK_SHADOW_ANIM = {
  durationMs: 440,
  frames: [
    { p: 0, sx: 1, sy: 1, opacity: 0.42 },
    { p: 0.25, sx: 0.86, sy: 0.86, opacity: 0.28 },
    { p: 0.5, sx: 1, sy: 1, opacity: 0.42 },
    { p: 0.75, sx: 0.86, sy: 0.86, opacity: 0.28 },
    { p: 1, sx: 1, sy: 1, opacity: 0.42 },
  ],
};

const NPC_WORK_TOOL_ANIM = {
  durationMs: 1150,
  frames: [
    { p: 0, tx: 0, ty: 0, rot: -14, sx: 0.92, opacity: 0.8 },
    { p: 0.28, tx: 2, ty: 2, rot: 18, sx: 1.08, opacity: 1 },
    { p: 0.55, tx: 0, ty: -1, rot: -8, sx: 0.95, opacity: 0.85 },
    { p: 1, tx: 0, ty: 0, rot: -14, sx: 0.92, opacity: 0.8 },
  ],
};

// Sample a CSS-style keyframe track at a 0..1 phase. Between frames the CSS
// timing function is applied per-segment: linear for walk, ease-in-out otherwise.
function sampleNpcKeyframes(frames, phase, eased) {
  let i = 0;
  while (i < frames.length - 1 && phase > frames[i + 1].p) i++;
  const a = frames[i];
  const b = frames[Math.min(i + 1, frames.length - 1)];
  let t = b.p > a.p ? (phase - a.p) / (b.p - a.p) : 0;
  t = Math.max(0, Math.min(1, t));
  if (eased) t = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const lerp = (key, fallback) => {
    const av = typeof a[key] === 'number' ? a[key] : fallback;
    const bv = typeof b[key] === 'number' ? b[key] : fallback;
    return av + (bv - av) * t;
  };
  return {
    tx: lerp('tx', 0),
    ty: lerp('ty', 0),
    rot: lerp('rot', 0),
    sx: lerp('sx', 1),
    sy: lerp('sy', 1),
    opacity: lerp('opacity', 1),
  };
}

const RARITY_STYLES = {
  common: { badgeColor: '#4ade80', border: '#16a34a', bg: 'rgba(20, 83, 45, 0.35)' },
  uncommon: { badgeColor: '#38bdf8', border: '#0284c7', bg: 'rgba(12, 74, 110, 0.35)' },
  epic: { badgeColor: '#c084fc', border: '#9333ea', bg: 'rgba(88, 28, 135, 0.35)' },
  rare: { badgeColor: '#facc15', border: '#eab308', bg: 'rgba(113, 63, 18, 0.35)' },
  mythic: { badgeColor: '#fb7185', border: '#e11d48', bg: 'rgba(136, 19, 55, 0.35)' },
};

function getStationName(stationId) {
  const found = CAMP_STATIONS.find((s) => s.id === stationId);
  return found ? found.name : '中央广场';
}

function findRoadPath(start, goal) {
  if (start === goal) return [];
  const queue = [start];
  const visited = new Set([start]);
  const parent = {};

  while (queue.length > 0) {
    const cur = queue.shift();
    const neighbors = (CAMP_ROAD_GRAPH[cur] && CAMP_ROAD_GRAPH[cur].neighbors) || [];
    for (let i = 0; i < neighbors.length; i++) {
      const next = neighbors[i];
      if (visited.has(next)) continue;
      visited.add(next);
      parent[next] = cur;
      if (next === goal) {
        const path = [];
        let trace = goal;
        while (trace && trace !== start) {
          path.unshift(trace);
          trace = parent[trace];
        }
        return path;
      }
      queue.push(next);
    }
  }
  return [];
}

function findNearestRoadNode(x, y) {
  let bestId = 'street_forge_door';
  let bestDist = Infinity;
  Object.entries(CAMP_ROAD_GRAPH).forEach(([id, node]) => {
    const d = Math.hypot((node.x || 0) - x, ((node.y || 0) - y) * 1.33);
    if (d < bestDist) {
      bestDist = d;
      bestId = id;
    }
  });
  return bestId;
}

function createSurpriseBonus(npcId, save) {
  const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
  const stageScale = Math.max(1, save.maxUnlockedStage || 1);
  const now = Date.now();
  const roll = Math.random();

  if (roll < 0.13) {
    const amt = lv >= 6 ? 2 : 1;
    return {
      type: 'gems',
      amount: amt,
      label: `发现宝石 +${amt}`,
      createdAt: now,
    };
  }
  if (roll < 0.28) {
    return {
      type: 'stamina',
      amount: 1,
      label: '备好烤肉 +1',
      createdAt: now,
    };
  }
  if (roll < 0.36) {
    // 武器碎片严格跟随普通宝箱商店等级与品质概率限制
    const shopLevel = Math.max(1, Math.floor((save && save.shopLevel) || 1));
    const equippablePool = (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
    const allowedUnlocked = getChestAllowedWeaponPool('normal', shopLevel, equippablePool);
    const allowedFallback = getChestAllowedWeaponPool('normal', shopLevel, EQUIPPABLE_WEAPON_ORDER);
    const pool =
      allowedUnlocked.length > 0
        ? allowedUnlocked
        : allowedFallback.length > 0
          ? allowedFallback
          : ['needle', 'wukong'];
    const heroId = pickWeaponByChestOdds('normal', shopLevel, pool) || pool[0];
    const heroName = (HEROES[heroId] && HEROES[heroId].name) || '武器';
    return {
      type: 'weaponShard',
      amount: 1,
      heroId,
      label: `${heroName}碎片 +1`,
      createdAt: now,
    };
  }

  const coinAmt = 8 + lv * 2 + Math.floor(stageScale * 0.8);
  return {
    type: 'coins',
    amount: coinAmt,
    label: `意外金币 +${coinAmt}`,
    createdAt: now,
  };
}

function createInitialSimEntry(npcId, idx, stIdx, simClockMs) {
  const cfg = NPCS[npcId] || NPCS.npc_scout;
  const anchor = STATION_ANCHORS[cfg.stationId] || STATION_ANCHORS.market;
  const offset = STATION_MULTI_OFFSETS[stIdx % STATION_MULTI_OFFSETS.length];

  if (idx % 2 === 0) {
    const x = Math.max(10, Math.min(90, anchor.x + offset.dx));
    const y = Math.max(18, Math.min(90, anchor.y + offset.dy));
    return {
      mode: 'WORKING',
      nodeId: anchor.gateNode,
      pathQueue: [],
      x,
      y,
      fromX: x,
      fromY: y,
      toX: x,
      toY: y,
      facingLeft: false,
      moving: false,
      moveElapsedMs: 0,
      moveDurationMs: 0,
      nextActionMs: simClockMs + 5200 + idx * 1400,
      chatter: null,
      restEmoji: null,
      surprise: null,
      slotIndexAtStation: stIdx,
    };
  }

  const startId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
  const node = CAMP_ROAD_GRAPH[startId] || CAMP_ROAD_GRAPH.plaza_s;
  return {
    mode: 'STROLLING',
    nodeId: startId,
    pathQueue: [],
    x: node.x,
    y: node.y,
    fromX: node.x,
    fromY: node.y,
    toX: node.x,
    toY: node.y,
    facingLeft: idx % 2 === 1,
    moving: false,
    moveElapsedMs: 0,
    moveDurationMs: 0,
    nextActionMs: simClockMs + 1800 + idx * 700,
    chatter: null,
    restEmoji: null,
    surprise: null,
    slotIndexAtStation: stIdx,
  };
}

function ensureSimPositions(hs, unlockedNpcs) {
  if (!hs.simPositions) hs.simPositions = {};
  const list = [...(unlockedNpcs || [])];
  getCutsceneRunnerNpcIds(hs).forEach((runnerId) => {
    if (runnerId && !list.includes(runnerId)) list.push(runnerId);
  });
  const activeTownNpcs = list.filter((id) => id in NPCS);
  const stationCountMap = {};
  const activeSet = new Set(activeTownNpcs);

  Object.keys(hs.simPositions).forEach((id) => {
    if (!activeSet.has(id)) delete hs.simPositions[id];
  });

  activeTownNpcs.forEach((id, idx) => {
    const cfg = NPCS[id];
    const stIdx = stationCountMap[cfg.stationId] || 0;
    stationCountMap[cfg.stationId] = stIdx + 1;
    if (!hs.simPositions[id]) {
      hs.simPositions[id] = createInitialSimEntry(id, idx, stIdx, hs.simClockMs || 0);
    }
  });
  return activeTownNpcs;
}

function resolveTutorialBubbleStep(save) {
  const step = save.tutorialStep;
  const raw = typeof save.tutorialSubStep === 'number' ? save.tutorialSubStep : 0;
  if (
    (step === 'HOMELAND_1' || step === 'HOMELAND_2' || step === 'HOMELAND_3_ENCOURAGE') &&
    Array.isArray(save.tutorialRewardClaimedSteps) &&
    save.tutorialRewardClaimedSteps.includes(step)
  ) {
    return 3;
  }
  return raw >= 0 && raw <= 3 ? raw : 0;
}

// 统一的「强制出击」箭头文案判定：有文案即代表该阶段应锁定聚光灯到出击按钮。
// 箭头与聚光灯共用此函数，避免两套独立判定不同步（曾导致重登后行为不一致）。
function resolveBattleGuideLabel(save, isSausageEquippedInH2) {
  const step = save.tutorialStep;

  // 前置引导未完成时必须继续锁定强化入口：handleLaunchGame 对这些状态会拦截出击并打开上阵界面。
  // 否则会出现「箭头/聚光灯指出击，点了却跳强化」的不一致（例如重登后
  // stage3VictoryGuidePending + FORCE_UPGRADE 未完成同时成立）。
  if (step === 'HOMELAND_2_EQUIP' && !isSausageEquippedInH2) return null;
  if (step === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce) return null;

  if (save.stage2LaunchGuidePending && step === 'STAGE_2') return '点击这里出击 · 第 2 关';
  if (step === 'STAGE_1') return '点击继续闯关 · 第 1 关';
  if (step === 'STAGE_2') return '点击继续闯关 · 第 2 关';
  if (step === 'HOMELAND_2_EQUIP' && isSausageEquippedInH2) return '香肠已上阵！点击出击挑战第 3 关';
  if (step === 'STAGE_3_LOSS') return '点击出击迎战第 3 关';
  if (step === 'FORCE_UPGRADE' && save.tutorialUpgradedInForce) return '战力提升！点击出击挑战第 4 关';
  if (step === 'STAGE_3_REMATCH') return '火力已强化！点击出击挑战第 4 关';
  if (
    save.stage3VictoryGuidePending &&
    save.selectedStage === 4 &&
    !(save.clearedStages || []).includes(4)
  ) {
    return '再接再厉！点击出击继续挑战第 4 关';
  }
  return null;
}

function updateHomelandState(lobby, dt) {
  const hs = lobby.homelandState;
  if (!hs) return;
  const save = lobby.save;
  const dtMs = dt * 1000;
  hs.simClockMs = (hs.simClockMs || 0) + dtMs;
  updateAltarTrial(lobby, dt);

  if (hs._dialogueRenderedThisFrame && hs.dialogueTypewriter && !hs.dialogueTypewriter.completed) {
    advanceTypewriter(hs.dialogueTypewriter, dt, {
      role: hs.dialogueTypewriter.role || 'npc',
      charsPerSec: 34,
    });
  } else if (!hs._dialogueRenderedThisFrame && hs.dialogueTypewriter) {
    hs.dialogueTypewriter = null;
  }

  if (hs.lastTutorialStep !== save.tutorialStep) {
    hs.lastTutorialStep = save.tutorialStep;
    hs.tutorialBubbleStep = resolveTutorialBubbleStep(save);
    hs.awaitingTutorialReward = false;
    hs.earlyEncourageBeat = 0;
    hs.earlyEncourageDismissed = false;
  } else if (
    (save.tutorialStep === 'HOMELAND_1' ||
      save.tutorialStep === 'HOMELAND_2' ||
      save.tutorialStep === 'HOMELAND_3_ENCOURAGE') &&
    Array.isArray(save.tutorialRewardClaimedSteps) &&
    save.tutorialRewardClaimedSteps.includes(save.tutorialStep) &&
    hs.tutorialBubbleStep < 3
  ) {
    hs.tutorialBubbleStep = 3;
  }

  // Floating popups update
  if (hs.floatingPopups && hs.floatingPopups.length > 0) {
    for (let i = hs.floatingPopups.length - 1; i >= 0; i--) {
      const p = hs.floatingPopups[i];
      p.life -= dt;
      p.y -= dt * 6;
      if (p.life <= 0) hs.floatingPopups.splice(i, 1);
    }
  }

  const hasOtherOverlay = Boolean(
    lobby.selectedHeroInspect ||
      (lobby.modal && lobby.modal !== 'NONE') ||
      lobby.pendingDiamondPack ||
      lobby.pendingAdAction ||
      lobby.rewardShowcase ||
      hs.showRosterModal ||
      hs.inspectNpc ||
      hs.inspectLandmark
  );

  // Trigger NPC rescue speech-bubble cutscene -> camera pan & NPC sprint to building -> unlock animation -> guide
  const pendingHead =
    save.tutorialStep === 'DONE' &&
    !hasOtherOverlay &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    save.pendingFeatureUnlocks &&
    save.pendingFeatureUnlocks[0];
  if (pendingHead && FEATURE_UNLOCK_CONFIGS[pendingHead]) {
    soundFX.playPop();
    const hub = getVillageHub(pendingHead);
    const runnerNpcId =
      (FEATURE_UNLOCK_CONFIGS[pendingHead] && FEATURE_UNLOCK_CONFIGS[pendingHead].npcId) ||
      (hub && hub.npcId) ||
      (save.unlockedNpcs && save.unlockedNpcs[0]) ||
      'npc_scout';
    hs.featureCutscene = {
      featureId: pendingHead,
      stage: hub ? 'PAN_TO_HUB' : 'PRE_BUBBLE',
      bubbleIdx: 0,
      elapsed: 0,
      arrived: false,
      npcId: runnerNpcId,
    };
  }

  // Trigger multi-turn gratitude & chatter dialogue for newly rescued NPCs without a feature-unlock guide
  const pendingWelcome =
    save.tutorialStep === 'DONE' &&
    !pendingHead &&
    !hasOtherOverlay &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    save.pendingNpcWelcomes &&
    save.pendingNpcWelcomes.find((id) => id in NPCS);
  if (pendingWelcome) {
    soundFX.playPop();
    hs.npcWelcomeCutscene = {
      npcId: pendingWelcome,
      bubbleIdx: 0,
    };
  }

  // Trigger Mine Activity Intro Cutscene after first Stage 5 defeat:
  // 1) Camera smoothly focuses on the "废弃矿洞" landmark (24%, 20%)
  // 2) Blacksmith NPC "铁锤" (npc_tinker) sprints along the cobblestone road to the mine entrance
  // 3) Multi-turn story dialogue explains materials & stamina cost, then opens the Mine UI walkthrough
  const hasPendingMineGuide =
    save.tutorialStep === 'DONE' &&
    !pendingHead &&
    !pendingWelcome &&
    !hasOtherOverlay &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    !hs.mineIntroCutscene &&
    Boolean(save.mineActivityUnlocked && save.mineActivityGuidePending);
  if (hasPendingMineGuide) {
    soundFX.playPop();
    hs.mineIntroCutscene = {
      phase: 'PAN_TO_MINE',
      elapsed: 0,
      dialogueIdx: 0,
      arrived: false,
    };
  }

  const hasPendingAltarGuide =
    save.tutorialStep === 'DONE' &&
    !pendingHead &&
    !pendingWelcome &&
    !hasOtherOverlay &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    !hs.mineIntroCutscene &&
    !hs.ruinsIntroCutscene &&
    Boolean(getLandmarkUnlockInfo('ruins', save).unlocked && save.altarGuidePending);
  if (hasPendingAltarGuide) {
    soundFX.playPop();
    const unlocked = Array.isArray(save.unlockedNpcs) ? save.unlockedNpcs : [];
    const ruinsNpcId = unlocked.includes('npc_archaeologist')
      ? 'npc_archaeologist'
      : unlocked.includes('npc_scout')
        ? 'npc_scout'
        : unlocked[0] || 'npc_scout';
    hs.ruinsIntroCutscene = {
      phase: 'PAN_TO_RUINS',
      elapsed: 0,
      dialogueIdx: 0,
      arrived: false,
      npcId: ruinsNpcId,
    };
  }

  const hasPendingMistGuide =
    save.tutorialStep === 'DONE' &&
    !pendingHead &&
    !pendingWelcome &&
    !hasOtherOverlay &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    !hs.mineIntroCutscene &&
    !hs.ruinsIntroCutscene &&
    !hs.mistIntroCutscene &&
    Boolean(
      getLandmarkUnlockInfo('mist_forest', save).unlocked &&
        (save.mistGuidePending ||
          (!save.mistGuideCompleted &&
            !save.mistStarterGranted &&
            (save.mistExpeditionsCleared || 0) === 0))
    );
  if (hasPendingMistGuide) {
    soundFX.playPop();
    const unlocked = Array.isArray(save.unlockedNpcs) ? save.unlockedNpcs : [];
    const mistNpcId = unlocked.includes('npc_forager')
      ? 'npc_forager'
      : unlocked.includes('npc_scout')
        ? 'npc_scout'
        : unlocked[0] || 'npc_scout';
    hs.mistIntroCutscene = {
      phase: 'PAN_TO_MIST',
      elapsed: 0,
      dialogueIdx: 0,
      arrived: false,
      npcId: mistNpcId,
    };
  }

  // Hands-free unlock animation: POPUP (1.05s) -> FLYING (0.54s) -> EMERGING (0.82s) -> POST_BUBBLE
  if (hs.unlockAnim) {
    hs.unlockAnim.elapsed += dt;
    if (hs.unlockAnim.phase === 'POPUP' && hs.unlockAnim.elapsed >= 1.05) {
      soundFX.playGateBuff();
      const fid = hs.unlockAnim.featureId;
      const anchor = (hs.hudAnchors && hs.hudAnchors[fid]) || null;
      hs.unlockAnim.phase = 'FLYING';
      hs.unlockAnim.elapsed = 0;
      hs.unlockAnim.targetX = anchor ? anchor.x : null;
      hs.unlockAnim.targetY = anchor ? anchor.y : null;
    } else if (hs.unlockAnim.phase === 'FLYING') {
      const anchor = hs.hudAnchors && hs.hudAnchors[hs.unlockAnim.featureId];
      if (anchor) {
        hs.unlockAnim.targetX = anchor.x;
        hs.unlockAnim.targetY = anchor.y;
      }
      if (hs.unlockAnim.elapsed >= 0.54) {
        soundFX.playPop();
        hs.unlockAnim.phase = 'EMERGING';
        hs.unlockAnim.elapsed = 0;
      }
    } else if (hs.unlockAnim.phase === 'EMERGING' && hs.unlockAnim.elapsed >= 0.82) {
      const fid = hs.unlockAnim.featureId;
      hs.unlockAnim = null;
      if (fid === 'upgrade' && save.tutorialStep === 'HOMELAND_2') {
        hs.featureCutscene = null;
        hs.tutorialBubbleStep = 3;
        lobby.handleTutorialSubStepChange(3);
      } else if (hs.featureCutscene && hs.featureCutscene.featureId === fid) {
        hs.featureCutscene = {
          featureId: fid,
          stage: 'POST_BUBBLE',
          bubbleIdx: 0,
        };
      } else if (fid !== 'upgrade') {
        lobby.handleCompleteFeatureUnlock(fid);
      }
    }
  }

  const activeTownNpcs = ensureSimPositions(hs, save.unlockedNpcs);

  // Advance Mine Intro Cutscene: camera pan/zoom to mine + npc_tinker sprinting to entrance
  if (hs.mineIntroCutscene) {
    const mc = hs.mineIntroCutscene;
    mc.elapsed = (mc.elapsed || 0) + dt;
    const tinker = hs.simPositions && hs.simPositions.npc_tinker;
    if (mc.phase === 'PAN_TO_MINE') {
      const viewW = hs.pan.viewW || 390;
      const viewH = hs.pan.viewH || 844;
      const baseW =
        hs.pan.baseMapW || Math.max(Math.round(viewW * 1.85), Math.round(viewH * 1.55 * 0.75));
      const baseH = hs.pan.baseMapH || Math.round((baseW * 4) / 3);
      const floorZ = hs.pan.zoomFloor || Math.min(1, Math.max(viewW / baseW, viewH / baseH));
      const targetZoom = Math.min(1, Math.max(floorZ, 0.92));
      if (!hs.pan.initialized) {
        const curZoom = hs.pan.zoom || floorZ;
        const curMapW = Math.round(baseW * curZoom);
        const curMapH = Math.round(baseH * curZoom);
        hs.pan.x = Math.round((viewW - curMapW) / 2);
        hs.pan.y = Math.round((viewH - curMapH) / 2);
        hs.pan.zoomDefaulted = true;
        hs.pan.initialized = true;
      }
      const lerpK = Math.min(1, dt * 4.5);
      const curZoom = typeof hs.pan.zoom === 'number' ? hs.pan.zoom : targetZoom;
      hs.pan.zoom = curZoom + (targetZoom - curZoom) * lerpK;
      const mapW = Math.round(baseW * hs.pan.zoom);
      const mapH = Math.round(baseH * hs.pan.zoom);
      // Center mine entrance (24%, 20%) at upper-middle viewport so entrance & NPC are cleanly visible above dialogue
      const targetX = Math.max(viewW - mapW, Math.min(0, Math.round(viewW * 0.46 - 0.24 * mapW)));
      const targetY = Math.max(viewH - mapH, Math.min(0, Math.round(viewH * 0.30 - 0.20 * mapH)));
      hs.pan.x += (targetX - hs.pan.x) * lerpK;
      hs.pan.y += (targetY - hs.pan.y) * lerpK;

      if (tinker) {
        if (tinker.mode !== 'MINE_GUIDE_RUN' && tinker.mode !== 'MINE_GUIDE_WAIT') {
          const startNode = findNearestRoadNode(tinker.x, tinker.y);
          const roadPath = findRoadPath(startNode, 'lane_nw_mine');
          tinker.mode = 'MINE_GUIDE_RUN';
          tinker.nodeId = startNode;
          tinker.pathQueue = [...roadPath, { x: 26.8, y: 22.8 }];
          tinker.moving = false;
          tinker.nextActionMs = hs.simClockMs;
          tinker.surprise = null;
          tinker.restEmoji = null;
          tinker.chatter = '指挥官，矿洞打通了！';
        }
        if (tinker.mode === 'MINE_GUIDE_RUN') {
          if (tinker.moving && tinker.moveDurationMs > 0) {
            tinker.moveElapsedMs = Math.min(tinker.moveDurationMs, (tinker.moveElapsedMs || 0) + dtMs);
            const prog = Math.min(1, tinker.moveElapsedMs / tinker.moveDurationMs);
            tinker.x = tinker.fromX + (tinker.toX - tinker.fromX) * prog;
            tinker.y = tinker.fromY + (tinker.toY - tinker.fromY) * prog;
          }
          if (hs.simClockMs >= tinker.nextActionMs) {
            if (tinker.moving) {
              tinker.x = tinker.toX;
              tinker.y = tinker.toY;
              tinker.fromX = tinker.toX;
              tinker.fromY = tinker.toY;
            }
            if (tinker.pathQueue && tinker.pathQueue.length > 0) {
              const nextStep = tinker.pathQueue.shift();
              const targetPt =
                typeof nextStep === 'string' ? CAMP_ROAD_GRAPH[nextStep] : nextStep;
              if (typeof nextStep === 'string') tinker.nodeId = nextStep;
              const tx = targetPt.x;
              const ty = targetPt.y;
              const dist = Math.hypot(tx - tinker.x, (ty - tinker.y) * 1.33);
              const dur = Math.max(180, Math.min(480, Math.round(dist * 30)));
              tinker.fromX = tinker.x;
              tinker.fromY = tinker.y;
              tinker.toX = tx;
              tinker.toY = ty;
              tinker.facingLeft = Math.abs(tx - tinker.x) > 0.3 ? tx < tinker.x : true;
              tinker.moving = true;
              tinker.moveElapsedMs = 0;
              tinker.moveDurationMs = dur;
              tinker.nextActionMs = hs.simClockMs + dur;
            } else {
              tinker.moving = false;
              tinker.facingLeft = true;
              tinker.mode = 'MINE_GUIDE_WAIT';
              tinker.chatter = '就是这里！';
              mc.arrived = true;
            }
          }
        }
      } else {
        mc.arrived = true;
      }

      const camSettled = Math.hypot(hs.pan.x - targetX, hs.pan.y - targetY) < 6;
      if ((camSettled && mc.arrived) || mc.elapsed >= 2.8) {
        if (tinker) {
          tinker.x = 26.8;
          tinker.y = 22.8;
          tinker.fromX = 26.8;
          tinker.fromY = 22.8;
          tinker.toX = 26.8;
          tinker.toY = 22.8;
          tinker.moving = false;
          tinker.facingLeft = true;
          tinker.mode = 'MINE_GUIDE_WAIT';
          tinker.chatter = null;
        }
        hs.pan.x = targetX;
        hs.pan.y = targetY;
        mc.arrived = true;
        mc.phase = 'DIALOGUE';
        mc.dialogueIdx = 0;
        soundFX.playPop();
      }
    }
  }

  // Advance Feature Unlock Cutscene: camera pan/zoom to village building + NPC sprint to door
  if (hs.featureCutscene && hs.featureCutscene.stage === 'PAN_TO_HUB') {
    const fc = hs.featureCutscene;
    const hub = getVillageHub(fc.featureId);
    if (!hub) {
      fc.stage = fc.skipPreBubble ? 'UNLOCK_ANIM' : 'PRE_BUBBLE';
    } else {
      fc.elapsed = (fc.elapsed || 0) + dt;
      const runnerId = fc.npcId || hub.npcId;
      const cam = panCameraTowardMapPoint(hs, hub.focusXPct, hub.focusYPct, dt, {
        targetZoom: 0.9,
        screenXRatio: 0.5,
        screenYRatio: 0.36,
      });
      const arrived = stepNpcSprintToPoint(hs, runnerId, hub, dtMs, `HUB_${fc.featureId.toUpperCase()}`);
      if (arrived) fc.arrived = true;
      if ((cam.settled && fc.arrived) || fc.elapsed >= 2.8) {
        snapNpcToHub(hs, runnerId, hub, false);
        hs.pan.x = cam.targetX;
        hs.pan.y = cam.targetY;
        fc.arrived = true;
        if (fc.skipPreBubble) {
          fc.stage = 'UNLOCK_ANIM';
          hs.unlockAnim = {
            featureId: fc.featureId,
            phase: 'POPUP',
            elapsed: 0,
            targetX: null,
            targetY: null,
          };
          soundFX.playChestUnlock();
        } else {
          fc.stage = 'PRE_BUBBLE';
          fc.bubbleIdx = 0;
          soundFX.playPop();
        }
      }
    }
  }

  // Advance Ruins Altar Intro Cutscene: camera pan/zoom to southwest ancient altar + NPC run
  if (hs.ruinsIntroCutscene) {
    const rc = hs.ruinsIntroCutscene;
    rc.elapsed = (rc.elapsed || 0) + dt;
    if (rc.phase === 'PAN_TO_RUINS') {
      const ruinsTarget = {
        roadNode: 'street_sw_south',
        stopX: 25.0,
        stopY: 76.5,
        facingLeft: true,
        chatter: '古老祭坛苏醒了！',
        arriveChatter: '快看这边！',
      };
      const cam = panCameraTowardMapPoint(hs, 21, 80, dt, {
        targetZoom: 0.9,
        screenXRatio: 0.38,
        screenYRatio: 0.38,
      });
      const arrived = stepNpcSprintToPoint(hs, rc.npcId, ruinsTarget, dtMs, 'RUINS_GUIDE');
      if (arrived) rc.arrived = true;
      if ((cam.settled && rc.arrived) || rc.elapsed >= 2.7) {
        snapNpcToHub(hs, rc.npcId, ruinsTarget, false);
        hs.pan.x = cam.targetX;
        hs.pan.y = cam.targetY;
        rc.arrived = true;
        rc.phase = 'DIALOGUE';
        rc.dialogueIdx = 0;
        soundFX.playPop();
      }
    }
  }

  // Advance Mist Forest Intro Cutscene: camera pan/zoom to northeast stone arch + NPC sprint
  if (hs.mistIntroCutscene) {
    const mc = hs.mistIntroCutscene;
    mc.elapsed = (mc.elapsed || 0) + dt;
    if (mc.phase === 'PAN_TO_MIST') {
      const mistTarget = {
        roadNode: 'lane_ne_wood',
        stopX: 70.5,
        stopY: 28.5,
        facingLeft: false,
        chatter: '迷雾深林散开了！',
        arriveChatter: '快看这边！',
      };
      const cam = panCameraTowardMapPoint(hs, 75, 24, dt, {
        targetZoom: 0.9,
        screenXRatio: 0.56,
        screenYRatio: 0.34,
      });
      const arrived = stepNpcSprintToPoint(hs, mc.npcId, mistTarget, dtMs, 'MIST_GUIDE');
      if (arrived) mc.arrived = true;
      if ((cam.settled && mc.arrived) || mc.elapsed >= 2.7) {
        snapNpcToHub(hs, mc.npcId, mistTarget, false);
        hs.pan.x = cam.targetX;
        hs.pan.y = cam.targetY;
        mc.arrived = true;
        mc.phase = 'DIALOGUE';
        mc.dialogueIdx = 0;
        soundFX.playPop();
      }
    }
  }

  // Smoothly focus camera onto target map building during spotlight guidance (upgrade / shop / checkin)
  const guideHubId =
    !hasOtherOverlay &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    !hs.mineIntroCutscene &&
    !hs.ruinsIntroCutscene &&
    !hs.mistIntroCutscene
      ? save.guidedFeature && getVillageHub(save.guidedFeature)
        ? save.guidedFeature
        : save.tutorialStep === 'HOMELAND_2_EQUIP' && !(save.equippedSlots || []).includes('sausage')
          ? 'upgrade'
          : save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce
            ? 'upgrade'
            : null
      : null;
  if (guideHubId) {
    const gHub = getVillageHub(guideHubId);
    const guideKey = `${save.tutorialStep}::${guideHubId}`;
    if (!hs.hubFocusGuide || hs.hubFocusGuide.key !== guideKey) {
      const gNpc =
        (FEATURE_UNLOCK_CONFIGS[guideHubId] && FEATURE_UNLOCK_CONFIGS[guideHubId].npcId) ||
        gHub.npcId ||
        (save.unlockedNpcs && save.unlockedNpcs[0]) ||
        'npc_scout';
      hs.hubFocusGuide = {
        key: guideKey,
        hubId: guideHubId,
        npcId: gNpc,
        settled: false,
      };
    }
    if (gHub) {
      const cam = panCameraTowardMapPoint(hs, gHub.focusXPct, gHub.focusYPct, dt, {
        targetZoom: 0.9,
        screenXRatio: 0.5,
        screenYRatio: 0.37,
        speed: 5.5,
      });
      if (cam.settled) hs.hubFocusGuide.settled = true;
      if (!hs.hubFocusGuide.arrived) {
        const arrived = stepNpcSprintToPoint(
          hs,
          hs.hubFocusGuide.npcId,
          gHub,
          dtMs,
          `GUIDE_${guideHubId.toUpperCase()}`
        );
        if (arrived) {
          hs.hubFocusGuide.arrived = true;
          snapNpcToHub(hs, hs.hubFocusGuide.npcId, gHub, false);
        }
      }
    }
  } else if (hs.hubFocusGuide) {
    hs.hubFocusGuide = null;
  }

  if (activeTownNpcs.length === 0) return;

  const inTutorialOverlay =
    save.tutorialStep === 'HOMELAND_1' ||
    save.tutorialStep === 'HOMELAND_2' ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE';

  // Rare icon-only surprise spawn (max 1 active, slow timer, 20% roll, daily capped)
  if (!inTutorialOverlay && hs.simClockMs >= (hs.nextSurpriseRollMs || 0)) {
    const activeSurprises = activeTownNpcs.filter(
      (id) => hs.simPositions[id] && hs.simPositions[id].surprise
    ).length;
    if (lobby.canSpawnSurprise && activeSurprises === 0 && Math.random() < 0.2) {
      const candidates = activeTownNpcs.filter(
        (id) => hs.simPositions[id] && !hs.simPositions[id].surprise
      );
      if (candidates.length > 0) {
        const preferred = candidates.filter(
          (id) =>
            hs.simPositions[id].mode === 'WORKING' ||
            hs.simPositions[id].mode === 'RESTING'
        );
        const pool = preferred.length > 0 ? preferred : candidates;
        const pickedId = pool[Math.floor(Math.random() * pool.length)];
        hs.simPositions[pickedId].surprise = createSurpriseBonus(pickedId, save);
      }
    }
    hs.nextSurpriseRollMs = hs.simClockMs + 40000 + Math.floor(Math.random() * 25000);
  }

  // Smooth linear motion + state machine per villager
  const lockedRunnerId =
    (hs.featureCutscene && hs.featureCutscene.stage === 'PAN_TO_HUB' && hs.featureCutscene.npcId) ||
    (hs.ruinsIntroCutscene && hs.ruinsIntroCutscene.npcId) ||
    (hs.mistIntroCutscene && hs.mistIntroCutscene.npcId) ||
    (hs.hubFocusGuide && !hs.hubFocusGuide.arrived && hs.hubFocusGuide.npcId) ||
    null;
  activeTownNpcs.forEach((id, idx) => {
    const cur = hs.simPositions[id];
    if (!cur) return;
    if (hs.mineIntroCutscene && id === 'npc_tinker') return;
    if (lockedRunnerId && id === lockedRunnerId) return;

    if (cur.moving && cur.moveDurationMs > 0) {
      cur.moveElapsedMs = Math.min(cur.moveDurationMs, (cur.moveElapsedMs || 0) + dtMs);
      const t = Math.min(1, cur.moveElapsedMs / cur.moveDurationMs);
      cur.x = cur.fromX + (cur.toX - cur.fromX) * t;
      cur.y = cur.fromY + (cur.toY - cur.fromY) * t;
    }

    if (hs.simClockMs < cur.nextActionMs) return;

    if (cur.moving) {
      cur.x = cur.toX;
      cur.y = cur.toY;
      cur.fromX = cur.toX;
      cur.fromY = cur.toY;
    }

    const cfg = NPCS[id];
    const anchor = STATION_ANCHORS[cfg.stationId] || STATION_ANCHORS.market;
    const offset = STATION_MULTI_OFFSETS[cur.slotIndexAtStation % STATION_MULTI_OFFSETS.length];
    const padX = Math.max(10, Math.min(90, anchor.x + offset.dx));
    const padY = Math.max(18, Math.min(90, anchor.y + offset.dy));

    const beginMove = (tx, ty, dur, nextMode, nextNodeId, queueOverride) => {
      cur.fromX = cur.x;
      cur.fromY = cur.y;
      cur.toX = tx;
      cur.toY = ty;
      cur.facingLeft = Math.abs(tx - cur.x) > 0.4 ? tx < cur.x : cur.facingLeft;
      cur.moving = true;
      cur.moveElapsedMs = 0;
      cur.moveDurationMs = dur;
      cur.nextActionMs = hs.simClockMs + dur;
      cur.mode = nextMode;
      if (nextNodeId) cur.nodeId = nextNodeId;
      if (queueOverride !== undefined) cur.pathQueue = queueOverride;
      cur.chatter = null;
      cur.restEmoji = null;
    };

    // 1. Finished work shift -> walk to road gate
    if (cur.mode === 'WORKING') {
      const gate = CAMP_ROAD_GRAPH[anchor.gateNode];
      const dist = Math.hypot(gate.x - cur.x, (gate.y - cur.y) * 1.33);
      const dur = Math.max(650, Math.min(1800, Math.round(dist * 135)));
      beginMove(gate.x, gate.y, dur, 'TO_ROAD', anchor.gateNode, []);
      return;
    }

    // 2. Arrived on road -> begin strolling
    if (cur.mode === 'TO_ROAD') {
      cur.mode = 'STROLLING';
      cur.moving = false;
      cur.nextActionMs = hs.simClockMs + 350;
      cur.chatter = null;
      cur.restEmoji = null;
      return;
    }

    // 3. Arrived on station pad -> work shift
    if (cur.mode === 'WALK_PAD') {
      const lines = cfg.idleChatter || ['开始干活啦!'];
      cur.mode = 'WORKING';
      cur.moving = false;
      cur.nextActionMs = hs.simClockMs + 6500 + Math.floor(Math.random() * 4000);
      cur.chatter = Math.random() < 0.45 ? lines[Math.floor(Math.random() * lines.length)] : null;
      cur.restEmoji = null;
      return;
    }

    // 4. Walking back along road path to station
    if (cur.mode === 'TO_WORK') {
      if (cur.pathQueue && cur.pathQueue.length > 0) {
        const nextNodeId = cur.pathQueue[0];
        const restQueue = cur.pathQueue.slice(1);
        const targetNode = CAMP_ROAD_GRAPH[nextNodeId];
        const tx = targetNode.x + (Math.random() - 0.5) * 0.8;
        const ty = targetNode.y + (Math.random() - 0.5) * 0.7;
        const dist = Math.hypot(tx - cur.x, (ty - cur.y) * 1.33);
        const dur = Math.max(850, Math.min(2400, Math.round(dist * 130)));
        beginMove(tx, ty, dur, 'TO_WORK', nextNodeId, restQueue);
        return;
      }
      const dist = Math.hypot(padX - cur.x, (padY - cur.y) * 1.33);
      const dur = Math.max(650, Math.min(1800, Math.round(dist * 135)));
      beginMove(padX, padY, dur, 'WALK_PAD', cur.nodeId, []);
      return;
    }

    // 5. Finished resting -> 65% return to work, 35% continue strolling
    if (cur.mode === 'RESTING') {
      if (Math.random() < 0.65) {
        cur.mode = 'TO_WORK';
        cur.pathQueue = findRoadPath(cur.nodeId, anchor.gateNode);
        cur.moving = false;
        cur.nextActionMs = hs.simClockMs + 200;
        cur.chatter = null;
        cur.restEmoji = null;
      } else {
        cur.mode = 'STROLLING';
        cur.moving = false;
        cur.nextActionMs = hs.simClockMs + 200;
        cur.chatter = null;
        cur.restEmoji = null;
      }
      return;
    }

    // 6. STROLLING decision after completing hop
    if (cur.moving) {
      cur.moving = false;
      const roll = Math.random();
      if (roll < 0.42) {
        cur.mode = 'RESTING';
        cur.nextActionMs = hs.simClockMs + 3800 + Math.floor(Math.random() * 2600);
        cur.restEmoji = REST_EMOJIS[Math.floor(Math.random() * REST_EMOJIS.length)];
        cur.chatter =
          Math.random() < 0.55
            ? REST_CHATTER_LINES[Math.floor(Math.random() * REST_CHATTER_LINES.length)]
            : null;
        return;
      }
      if (roll < 0.7) {
        cur.mode = 'TO_WORK';
        cur.pathQueue = findRoadPath(cur.nodeId, anchor.gateNode);
        cur.nextActionMs = hs.simClockMs + 300;
        cur.chatter = null;
        cur.restEmoji = null;
        return;
      }
      const lines = cfg.idleChatter || ['家园真热闹~'];
      cur.nextActionMs = hs.simClockMs + 900 + Math.floor(Math.random() * 1100);
      cur.chatter = Math.random() < 0.35 ? lines[Math.floor(Math.random() * lines.length)] : null;
      cur.restEmoji = null;
      return;
    }

    // 7. Pick connected neighbor on road graph
    const fallbackId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
    const curNode = CAMP_ROAD_GRAPH[cur.nodeId] || CAMP_ROAD_GRAPH[fallbackId];
    const neighbors = curNode.neighbors;
    const targetId = neighbors[Math.floor(Math.random() * neighbors.length)];
    const targetNode = CAMP_ROAD_GRAPH[targetId];
    const tx = targetNode.x + (Math.random() - 0.5) * 0.9;
    const ty = targetNode.y + (Math.random() - 0.5) * 0.8;
    const dist = Math.hypot(tx - cur.x, (ty - cur.y) * 1.33);
    const dur = Math.max(950, Math.min(2600, Math.round(dist * 135)));
    beginMove(tx, ty, dur, 'STROLLING', targetId, []);
  });
}

function drawFeatureHudIcon(ctx, fid, cx, cy, size, color) {
  if (fid === 'upgrade') {
    drawVectorIcon(ctx, 'shield', cx, cy, size, color, 2.1);
  } else if (fid === 'shop') {
    drawVectorIcon(ctx, 'shop', cx, cy, size, color, 2.1);
  } else {
    drawVectorIcon(ctx, 'calendar', cx, cy, size, color, 2.1);
  }
}

function drawEmergingSparks(ctx, cx, cy, elapsed, color) {
  const progress = Math.min(1, elapsed / 0.82);
  ctx.save();
  // Expanding ring
  ctx.strokeStyle = color;
  ctx.globalAlpha = Math.max(0, 1 - progress);
  ctx.lineWidth = 2.5 * (1 - progress * 0.5);
  ctx.beginPath();
  ctx.arc(cx, cy, 18 + progress * 24, 0, Math.PI * 2);
  ctx.stroke();

  // 8 burst sparks
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const dist = 12 + progress * 26;
    const sx = cx + Math.cos(ang) * dist;
    const sy = cy + Math.sin(ang) * dist;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(1.2, 3.6 * (1 - progress)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStationWorkTool(ctx, stationId, cx, cy, animTime) {
  const wiggle = Math.sin(animTime * 7) * 0.25;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(wiggle);
  ctx.fillStyle = 'rgba(36, 20, 10, 0.92)';
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (stationId === 'forge') drawVectorIcon(ctx, 'hammer', 0, 0, 12, '#fdba74', 2);
  else if (stationId === 'watchtower') drawVectorIcon(ctx, 'eye', 0, 0, 12, '#7dd3fc', 2);
  else if (stationId === 'medical') drawVectorIcon(ctx, 'heartPulse', 0, 0, 12, '#a5f3fc', 2);
  else if (stationId === 'kitchen') drawVectorIcon(ctx, 'flame', 0, 0, 12, '#fcd34d', 2);
  else if (stationId === 'alchemy') drawVectorIcon(ctx, 'flask', 0, 0, 12, '#d8b4fe', 2);
  else drawVectorIcon(ctx, 'coins', 0, 0, 12, '#fde047', 2);
  ctx.restore();
}

function renderHomelandTab(ctx, W, H, safeTop, safeBottom, hits, lobby, renderTopBar = null) {
  const { save, currentStage } = lobby;
  const hs = lobby.homelandState;
  const nowMs = Date.now();
  const isBlocking = lobby.hasBlockingModal();

  const summary = calculateAccumulatedIdleRewards(save, nowMs);
  const { rewards } = summary;
  const hasClaimable =
    rewards.coins > 0 ||
    rewards.gems > 0 ||
    rewards.weaponShards > 0 ||
    rewards.stamina > 0 ||
    rewards.tickets > 0;

  const activeTownNpcs = ensureSimPositions(hs, save.unlockedNpcs);

  // Full-bleed pannable/zoomable 3:4 world map.
  // Base map size is the MAX zoom (1); pinch can only zoom out down to a floor
  // where the scaled map still covers the viewport (no empty background).
  const baseMapW = Math.max(Math.round(W * 1.85), Math.round(H * 1.55 * 0.75));
  const baseMapH = Math.round((baseMapW * 4) / 3);
  const zoomFloor = Math.min(1, Math.max(W / baseMapW, H / baseMapH));
  const defaultZoom = (zoomFloor + 1) / 2;
  if (!hs.pan.zoomDefaulted) {
    // First homeland render: default to the midpoint of [floor, 1].
    hs.pan.zoom = defaultZoom;
    hs.pan.zoomDefaulted = true;
  }
  if (typeof hs.pan.zoom !== 'number' || !isFinite(hs.pan.zoom)) hs.pan.zoom = defaultZoom;
  hs.pan.zoom = Math.max(zoomFloor, Math.min(1, hs.pan.zoom));
  hs.pan.zoomFloor = zoomFloor;
  hs.pan.baseMapW = baseMapW;
  hs.pan.baseMapH = baseMapH;
  hs.pan.viewW = W;
  hs.pan.viewH = H;
  const zoom = hs.pan.zoom;
  const mapW = Math.round(baseMapW * zoom);
  const mapH = Math.round(baseMapH * zoom);
  const minX = W - mapW;
  const maxX = 0;
  const minY = H - mapH;
  const maxY = 0;

  if (!hs.pan.initialized) {
    hs.pan.x = Math.round((W - mapW) / 2);
    hs.pan.y = Math.round((H - mapH) / 2);
    hs.pan.initialized = true;
  }

  // Clamp before drawing so hitboxes align 1:1
  hs.pan.x = Math.max(minX, Math.min(maxX, hs.pan.x));
  hs.pan.y = Math.max(minY, Math.min(maxY, hs.pan.y));
  const ox = hs.pan.x;
  const oy = hs.pan.y;

  // Map backdrop
  const mapImg = getImage(GAME_IMAGES.campWorldMap);
  if (mapImg) {
    ctx.drawImage(mapImg, ox, oy, mapW, mapH);
  } else {
    ctx.fillStyle = '#2c4a26';
    ctx.fillRect(0, 0, W, H);
    drawOutlinedText(ctx, '家园地图加载中...', W / 2, H / 2, {
      font: `800 14px ${FONT_STACK}`,
    });
  }

  const inTutorialOverlay =
    save.tutorialStep === 'HOMELAND_1' ||
    save.tutorialStep === 'HOMELAND_2' ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE';
  const isEarlyStageHeroEncourage =
    (save.tutorialStep === 'STAGE_1' ||
      (save.tutorialStep === 'STAGE_2' && !save.stage2LaunchGuidePending)) &&
    !hs.earlyEncourageDismissed;
  const isHomelandUpgradeUnlocking =
    save.tutorialStep === 'HOMELAND_2' &&
    Boolean(
      (hs.featureCutscene && hs.featureCutscene.featureId === 'upgrade') ||
        (hs.unlockAnim && hs.unlockAnim.featureId === 'upgrade')
    );

  const hasOtherOverlay = Boolean(
    lobby.selectedHeroInspect ||
      (lobby.modal && lobby.modal !== 'NONE') ||
      lobby.pendingDiamondPack ||
      lobby.pendingAdAction ||
      lobby.rewardShowcase ||
      hs.showRosterModal ||
      hs.inspectNpc ||
      hs.inspectLandmark
  );

  const hasPendingFeature =
    save.tutorialStep === 'DONE' &&
    !hasOtherOverlay &&
    !hs.npcWelcomeCutscene &&
    Boolean(save.pendingFeatureUnlocks && save.pendingFeatureUnlocks[0]);
  const hasPendingWelcome =
    save.tutorialStep === 'DONE' &&
    !hasOtherOverlay &&
    !hasPendingFeature &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    Boolean(save.pendingNpcWelcomes && save.pendingNpcWelcomes.find((id) => id in NPCS));

  const isAnyCutsceneActive =
    inTutorialOverlay ||
    isEarlyStageHeroEncourage ||
    Boolean(hs.featureCutscene) ||
    Boolean(hs.npcWelcomeCutscene) ||
    Boolean(hs.mineIntroCutscene) ||
    Boolean(hs.ruinsIntroCutscene) ||
    Boolean(hs.mistIntroCutscene);

  const isHomelandUpgradeRevealed =
    (save.tutorialStep === 'HOMELAND_2' && hs.tutorialBubbleStep >= 3) ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE';
  const showTopHudBar =
    !hs.mineIntroCutscene &&
    !hs.ruinsIntroCutscene &&
    !hs.mistIntroCutscene &&
    !(hs.featureCutscene && hs.featureCutscene.stage === 'PAN_TO_HUB');
  const showBottomActionAndYield = !isAnyCutsceneActive;
  const showMapLabelsAndWell = !isAnyCutsceneActive;

  const isSausageEquippedInH2 =
    save.tutorialStep === 'HOMELAND_2_EQUIP' &&
    (save.equippedSlots || []).includes('sausage');

  // 与箭头提示共用同一判定：只要应显示「强制出击」箭头，就把聚光灯锁定到出击按钮。
  // 这样重登后不会因为两套判定不同而出现「有箭头但能随便点」的情况。
  const battleGuideLabel = resolveBattleGuideLabel(save, isSausageEquippedInH2);

  const activeSpotlightTarget =
    !hasOtherOverlay &&
    !isAnyCutsceneActive &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    !hs.mineIntroCutscene &&
    !hs.ruinsIntroCutscene &&
    !hs.mistIntroCutscene
      ? battleGuideLabel
        ? 'battle'
        : save.guidedFeature
          ? save.guidedFeature
          : save.tutorialStep === 'HOMELAND_2_EQUIP' || save.tutorialStep === 'FORCE_UPGRADE'
            ? 'upgrade'
            : null
      : null;

  const addMapHit = (hx, hy, hw, hh, fn) => {
    if (isBlocking || activeSpotlightTarget) return;
    // Do not intercept touches sitting directly under top header or bottom HUD
    const cy = hy + hh / 2;
    if (cy < 10 + safeTop + 52) return;
    hits.add(hx, hy, hw, hh, fn);
  };

  if (showMapLabelsAndWell || hs.mineIntroCutscene || hs.ruinsIntroCutscene || hs.mistIntroCutscene) {
    // Exploration Landmarks in Outer Corners (only active beacon stays highlighted during intro cutscenes)
    EXPLORATION_LANDMARKS.forEach((lm) => {
      if (hs.mineIntroCutscene && lm.id !== 'mine') return;
      if (hs.ruinsIntroCutscene && lm.id !== 'ruins') return;
      if (hs.mistIntroCutscene && lm.id !== 'mist_forest') return;
      const lx = ox + (lm.xPct / 100) * mapW;
      const ly = oy + (lm.yPct / 100) * mapH;
      if (lx < -90 || lx > W + 90 || ly < -60 || ly > H + 60) return;

      const lmInfo = getLandmarkUnlockInfo(lm.id, save);
      const isLmUnlocked = lmInfo.unlocked;
      const themeMap = {
        mine: {
          topColor: '#5c3415',
          bottomColor: '#3a1f0b',
          borderColor: '#fbbf24',
          lipColor: '#241306',
          iconColor: '#fde047',
        },
        ruins: {
          topColor: '#5b3a12',
          bottomColor: '#362109',
          borderColor: '#f59e0b',
          lipColor: '#211305',
          iconColor: '#fcd34d',
        },
        mist_forest: {
          topColor: '#0f4c3a',
          bottomColor: '#082c22',
          borderColor: '#34d399',
          lipColor: '#041a14',
          iconColor: '#6ee7b7',
        },
        creek_pier: {
          topColor: '#0f4364',
          bottomColor: '#08263b',
          borderColor: '#38bdf8',
          lipColor: '#041624',
          iconColor: '#7dd3fc',
        },
      };
      const theme = themeMap[lm.id] || themeMap.mine;
      const btnSize = Math.round(42 * Math.max(0.88, Math.min(1.08, zoom)));
      const bx = Math.round(lx - btnSize / 2);
      const by = Math.round(ly - btnSize / 2 - 4);
      const isNewGuide =
        (lm.id === 'ruins' && isLmUnlocked && !save.altarGuideCompleted) ||
        (lm.id === 'mist_forest' && isLmUnlocked && !save.mistGuideCompleted);

      ctx.save();
      draw3DButton(ctx, bx, by, btnSize, btnSize, {
        radius: 12,
        topColor: isLmUnlocked ? theme.topColor : '#3c2a1b',
        bottomColor: isLmUnlocked ? theme.bottomColor : '#271a10',
        borderColor: isNewGuide
          ? '#fde047'
          : isLmUnlocked
            ? theme.borderColor
            : 'rgba(252, 211, 77, 0.72)',
        borderWidth: isNewGuide ? 2.6 : 2.1,
        lipColor: isLmUnlocked ? theme.lipColor : '#191009',
        lipDepth: 3,
      });

      drawVectorIcon(
        ctx,
        isLmUnlocked ? lmInfo.icon : 'lock',
        bx + btnSize / 2,
        by + btnSize / 2,
        Math.round(btnSize * 0.48),
        isLmUnlocked ? theme.iconColor : '#fcd34d',
        2.2
      );

      if (isLmUnlocked) {
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx + btnSize - 2, by + 2, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      if (
        lm.id === 'ruins' &&
        isLmUnlocked &&
        !save.altarGuideCompleted &&
        !hs.ruinsIntroCutscene &&
        !hs.mineIntroCutscene &&
        !hs.mistIntroCutscene &&
        !activeSpotlightTarget
      ) {
        drawTutorialGuideArrow(ctx, lx, by - 4, '新解锁 · 符文指引', lobby.animTime || 0, {
          maxW: W,
        });
      }
      if (
        lm.id === 'mist_forest' &&
        isLmUnlocked &&
        !save.mistGuideCompleted &&
        !hs.mistIntroCutscene &&
        !hs.ruinsIntroCutscene &&
        !hs.mineIntroCutscene &&
        !activeSpotlightTarget
      ) {
        drawTutorialGuideArrow(ctx, lx, by - 4, '新解锁 · 迷雾远征', lobby.animTime || 0, {
          maxW: W,
        });
      }

      if (!hs.mineIntroCutscene && !hs.ruinsIntroCutscene && !hs.mistIntroCutscene) {
        addMapHit(bx - 6, by - 6, btnSize + 12, btnSize + 12, () => {
          soundFX.playClick();
          if (lm.id === 'mine' && isLmUnlocked && lobby.onEnterMineMap) {
            lobby.onEnterMineMap();
            return;
          }
          if (lm.id === 'ruins' && isLmUnlocked && lobby.onEnterAltarMap) {
            lobby.onEnterAltarMap();
            return;
          }
          if (lm.id === 'mist_forest' && isLmUnlocked && lobby.onEnterMistMap) {
            lobby.onEnterMistMap();
            return;
          }
          if (lm.id === 'creek_pier' && isLmUnlocked && lobby.onEnterPierMap) {
            lobby.onEnterPierMap();
            return;
          }
          hs.inspectLandmark = lm;
          if (lm.id === 'mine') {
            hs.mineSelectedTierId = save.mineActivitySelectedTier || 1;
            hs.mineModalTab = 'explore';
          } else if (lm.id === 'ruins') {
            hs.altarModalTab = hs.altarModalTab || 'trial';
          } else if (lm.id === 'mist_forest') {
            hs.mistModalTab = hs.mistModalTab || 'explore';
          } else if (lm.id === 'creek_pier') {
            hs.pierModalTab = hs.pierModalTab || 'fish';
          }
        });
      }
    });
  }
  if (showMapLabelsAndWell) {

    // NPC 劳作场地名称标签已按要求隐藏（铁匠工坊/瞭望哨塔等），连点击热区一并去除，避免 invisible 点击区
    // Workstation Building Name Tags (hidden during dialogue cutscenes)
    /* CAMP_STATIONS.forEach((st) => {
      const sx = ox + (st.labelXPct / 100) * mapW;
      const sy = oy + (st.labelYPct / 100) * mapH;
      if (sx < -80 || sx > W + 80 || sy < -40 || sy > H + 40) return;

      ctx.font = `800 10px ${FONT_STACK}`;
      const tagW = Math.max(56, Math.round(ctx.measureText(st.name).width + 16));
      const tagH = 20;
      ctx.save();
      ctx.fillStyle = 'rgba(43, 24, 12, 0.88)';
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx - tagW / 2, sy - tagH / 2, tagW, tagH, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.name, sx, sy + 0.5);
      ctx.restore();

      addMapHit(sx - tagW / 2 - 4, sy - tagH / 2 - 4, tagW + 8, tagH + 8, () => {
        soundFX.playClick();
        if (save.tutorialStep === 'DONE') {
          hs.filterMode = 'all';
          hs.showRosterModal = true;
        } else {
          lobby.showToast(`${st.name} · 伙伴们会自动前往劳作`);
        }
      });
    }); */

    // Central Village Wishing Well (新图水井 51.5%, 51%) -> Stylized Circular Yield Button
    const wellX = ox + 0.515 * mapW;
    const wellY = oy + 0.51 * mapH;
    if (wellX > -70 && wellX < W + 70 && wellY > -40 && wellY < H + 40) {
      const btnSize = 56;
      let ringAngle = 0;
      let ringScale = 1;
      if (hasClaimable) {
        const cycle = (lobby.animTime % 1.9) / 1.9;
        if (cycle < 0.55) {
          const p = cycle / 0.55;
          const decay = Math.sin(p * Math.PI);
          ringAngle = Math.sin(p * Math.PI * 6) * decay * ((15 * Math.PI) / 180);
          ringScale = 1 + decay * 0.04;
        }
      }
      const cy = wellY;
      const pivotY = wellY - btnSize * 0.32;
      const yieldImg = getSprite('homeland_yield_btn');

      ctx.save();
      ctx.translate(wellX, pivotY);
      if (ringAngle !== 0) ctx.rotate(ringAngle);
      if (ringScale !== 1) ctx.scale(ringScale, ringScale);
      ctx.translate(-wellX, -pivotY);

      if (hasClaimable) {
        const pulse = 0.45 + Math.sin(lobby.animTime * 5) * 0.2;
        const glow = ctx.createRadialGradient(wellX, cy, 8, wellX, cy, 36);
        glow.addColorStop(0, `rgba(251, 191, 36, ${pulse})`);
        glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(wellX, cy, 36, 0, Math.PI * 2);
        ctx.fill();
      }

      if (yieldImg) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.beginPath();
        ctx.arc(wellX, cy, btnSize / 2, 0, Math.PI * 2);
        ctx.clip();
        if (!hasClaimable) ctx.globalAlpha = 0.92;
        const drawSize = btnSize * 1.18;
        ctx.drawImage(yieldImg, wellX - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
        ctx.restore();
      } else {
        draw3DButton(ctx, wellX - 26, cy - 26, 52, 52, {
          radius: 26,
          topColor: hasClaimable ? '#fef08a' : '#f5e6c8',
          midColor: hasClaimable ? '#fbbf24' : null,
          bottomColor: hasClaimable ? '#d97706' : '#d6b888',
          borderColor: '#3b1e0a',
          borderWidth: 2.4,
          lipColor: '#3b1e0a',
          lipDepth: 2,
        });
        drawVectorIcon(ctx, 'sparkles', wellX, cy, 22, '#9a3412', 2.1);
      }

      // Bottom "收益" pill badge
      ctx.fillStyle = '#3b1e0a';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(wellX - 18, cy + 19, 36, 14, 7);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('收益', wellX, cy + 26.2);

      // Pulsing top-right amber dot when claimable
      if (hasClaimable) {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#3b1e0a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(wellX + 20, cy - 20, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      addMapHit(wellX - 32, wellY - 34, 64, 70, () => lobby.handleClaimIdle());
    }
  }

  // Autonomous Simulated Town Villagers (Depth sorted by yPct)
  const sortedTownNpcs = [...activeTownNpcs].sort((a, b) => {
    const pa = hs.simPositions[a];
    const pb = hs.simPositions[b];
    return (pa ? pa.y : 50) - (pb ? pb.y : 50);
  });

  sortedTownNpcs.forEach((npcId, idx) => {
    const pos = hs.simPositions[npcId];
    if (!pos) return;
    const cfg = NPCS[npcId];
    const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
    const shards = (save.npcShards && save.npcShards[npcId]) || 0;
    const canUpgrade = lv < NPC_MAX_LEVEL && shards >= getNpcShardsRequired(lv);
    const isWorking = pos.mode === 'WORKING' && !pos.moving;
    const isResting = pos.mode === 'RESTING' && !pos.moving;
    const surprise = pos.surprise;

    const nx = ox + (pos.x / 100) * mapW;
    const ny = oy + (pos.y / 100) * mapH;
    if (nx < -60 || nx > W + 60 || ny < -80 || ny > H + 60) return;

    // H5-compatible per-state keyframe pose (walk / work / rest / idle),
    // applied around the sprite's bottom-center transform origin.
    const poseName = pos.moving ? 'walk' : isWorking ? 'work' : isResting ? 'rest' : 'idle';
    const poseAnim = NPC_POSE_ANIMS[poseName];
    const posePhase =
      (((hs.simClockMs % poseAnim.durationMs) + poseAnim.durationMs) % poseAnim.durationMs) /
      poseAnim.durationMs;
    const pose = sampleNpcKeyframes(poseAnim.frames, posePhase, poseAnim.eased);
    const poseTy = pose.ty;

    // NPC size scales together with the map zoom (current size = max zoom)
    const iconSize = (isWorking ? 56 : 52) * zoom;

    // Ground shadow + surprise glow ring
    ctx.save();
    if (surprise) {
      const pulseR = 22 + Math.sin(lobby.animTime * 5) * 3;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.beginPath();
      ctx.ellipse(nx, ny + 18, pulseR, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (pos.moving) {
      const shPhase =
        (hs.simClockMs % NPC_WALK_SHADOW_ANIM.durationMs) / NPC_WALK_SHADOW_ANIM.durationMs;
      const shPose = sampleNpcKeyframes(NPC_WALK_SHADOW_ANIM.frames, shPhase, false);
      ctx.fillStyle = `rgba(26, 15, 7, ${shPose.opacity})`;
      ctx.beginPath();
      ctx.ellipse(nx, ny + 18, 17 * shPose.sx, 4.2 * shPose.sy, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(26, 15, 7, 0.42)';
      ctx.beginPath();
      ctx.ellipse(nx, ny + 18, 17, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Character sprite: bottom-center origin + keyframe translate/rotate/scale
    ctx.save();
    ctx.translate(nx + pose.tx, ny + poseTy + iconSize / 2);
    ctx.rotate((pose.rot * Math.PI) / 180);
    ctx.scale(pose.sx, pose.sy);
    if (pos.facingLeft && pos.moving) {
      ctx.scale(-1, 1);
    }
    // H5 IdleCampView 1774: <NpcAvatar> 全身立绘（非 NpcHeadAvatar 头像）
    drawNpcIcon(ctx, npcId, 0, -iconSize / 2, iconSize);
    ctx.restore();

    // Station work tool accent (H5 workToolTap keyframes)
    if (isWorking) {
      const toolPhase =
        (hs.simClockMs % NPC_WORK_TOOL_ANIM.durationMs) / NPC_WORK_TOOL_ANIM.durationMs;
      const toolPose = sampleNpcKeyframes(NPC_WORK_TOOL_ANIM.frames, toolPhase, true);
      ctx.save();
      ctx.translate(nx + 18 + toolPose.tx, ny + 6 + toolPose.ty);
      ctx.rotate((toolPose.rot * Math.PI) / 180);
      ctx.scale(toolPose.sx, toolPose.sx);
      ctx.globalAlpha = toolPose.opacity;
      drawStationWorkTool(ctx, cfg.stationId, 0, 0, 0);
      ctx.restore();
    }

    // Upgradable badge
    if (canUpgrade && !surprise) {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(nx + 17, ny - 16 + poseTy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 10px ${FONT_NUM}`;
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↑', nx + 17, ny - 15.5 + poseTy);
    }

    // Name pill below NPC
    const nameText = isWorking ? `${cfg.name} Lv.${lv}` : cfg.name;
    ctx.font = `800 9px ${FONT_STACK}`;
    const nameW = Math.max(36, Math.round(ctx.measureText(nameText).width + 10));
    const nameY = ny + 25;
    ctx.fillStyle = surprise
      ? '#fbbf24'
      : isWorking
        ? 'rgba(28, 18, 11, 0.9)'
        : 'rgba(2, 6, 23, 0.82)';
    ctx.strokeStyle = surprise
      ? '#3b1e0a'
      : isWorking
        ? 'rgba(251, 191, 36, 0.7)'
        : 'rgba(148, 163, 184, 0.6)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(nx - nameW / 2, nameY, nameW, 14, 4);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isWorking && !surprise) {
      const lvLabel = ` Lv.${lv}`;
      const nmW = ctx.measureText(cfg.name).width;
      const lvW = ctx.measureText(lvLabel).width;
      const startTx = nx - (nmW + lvW) / 2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(cfg.name, startTx, nameY + 7.5);
      ctx.fillStyle = '#fcd34d';
      ctx.fillText(lvLabel, startTx + nmW, nameY + 7.5);
    } else {
      ctx.fillStyle = surprise ? '#3b1e0a' : '#f1f5f9';
      ctx.fillText(cfg.name, nx, nameY + 7.5);
    }

    // Overhead Signal: 1) Icon-only Surprise Badge, 2) Chatter Bubble, 3) Rest Emoji
    if (surprise) {
      const sbBounce = Math.abs(Math.sin(lobby.animTime * 5.2 + idx)) * -5;
      const sbY = ny - 42 + sbBounce;
      ctx.save();
      ctx.shadowColor = 'rgba(250, 204, 21, 0.85)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = makeLinearGradient(ctx, nx, sbY - 16, nx, sbY + 16, [
        [0, '#fef08a'],
        [0.5, '#facc15'],
        [1, '#f59e0b'],
      ]);
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(nx, sbY, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // White outer halo ring
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(nx, sbY, 17, 0, Math.PI * 2);
      ctx.stroke();

      // Downward pointer diamond
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(nx - 4, sbY + 14);
      ctx.lineTo(nx, sbY + 20);
      ctx.lineTo(nx + 4, sbY + 14);
      ctx.stroke();
      ctx.fill();

      // Icon ONLY inside badge (no text)
      if (surprise.type === 'coins') drawResourceIcon(ctx, 'coin', nx, sbY, 18);
      else if (surprise.type === 'gems') drawResourceIcon(ctx, 'gem', nx, sbY, 18);
      else if (surprise.type === 'stamina') drawResourceIcon(ctx, 'meat', nx, sbY, 18);
      else drawShardIcon(ctx, nx, sbY, 18);
    } else if (pos.chatter) {
      ctx.font = `800 9px ${FONT_STACK}`;
      const cw = Math.min(130, Math.max(44, Math.round(ctx.measureText(pos.chatter).width + 12)));
      const cy = ny - 42 + poseTy;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(nx - cw / 2, cy, cw, 18, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pos.chatter, nx, cy + 9.5, cw - 8);
    } else if (isResting && pos.restEmoji) {
      const cy = ny - 40 + poseTy;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(nx - 12, cy, 24, 17, 8.5);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pos.restEmoji, nx, cy + 9);
    }
    ctx.restore();

    // Tap NPC -> collect surprise directly OR inspect NPC (hitbox scales with map)
    addMapHit(
      nx - 26 * zoom,
      ny - (surprise ? 58 : 30) * zoom,
      52 * zoom,
      (surprise ? 96 : 68) * zoom,
      () => {
      if (pos.surprise) {
        const bonus = pos.surprise;
        pos.surprise = null;
        soundFX.playChestUnlock();
        hs.floatingPopups.push({
          id: Date.now() + Math.random(),
          x: pos.x,
          y: pos.y - 6,
          text: bonus.label,
          type: bonus.type,
          life: 1.25,
        });
        lobby.handleClaimSurpriseBonus(npcId, bonus);
        return;
      }
      soundFX.playClick();
      hs.inspectNpc = npcId;
    });
  });

  // Floating Surprise Reward Popups
  (hs.floatingPopups || []).forEach((pop) => {
    const px = ox + (pop.x / 100) * mapW;
    const py = oy + (pop.y / 100) * mapH;
    const alpha = Math.max(0, Math.min(1, pop.life / 0.35));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 11.5px ${FONT_STACK}`;
    const pw = Math.round(ctx.measureText(pop.text).width + 34);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px - pw / 2, py - 13, pw, 26, 13);
    ctx.fill();
    ctx.stroke();

    if (pop.type === 'coins') drawResourceIcon(ctx, 'coin', px - pw / 2 + 14, py, 14);
    else if (pop.type === 'gems') drawResourceIcon(ctx, 'gem', px - pw / 2 + 14, py, 14);
    else if (pop.type === 'stamina') drawResourceIcon(ctx, 'meat', px - pw / 2 + 14, py, 14);
    else drawShardIcon(ctx, px - pw / 2 + 14, py, 14);

    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(pop.text, px - pw / 2 + 24, py + 0.5);
    ctx.restore();
  });

  // Register Drag Pan on whole map viewport when no blocking modal or spotlight guide
  if (!isBlocking && !activeSpotlightTarget) {
    hits.addPan(0, 0, W, H, hs.pan, minX, maxX, minY, maxY);
  }

  // Top Canopy Scrim for Overlaid Resource Header & HUD
  if (showTopHudBar) {
    ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, 114 + safeTop, [
      [0, 'rgba(2, 6, 23, 0.72)'],
      [0.65, 'rgba(2, 6, 23, 0.25)'],
      [1, 'rgba(2, 6, 23, 0)'],
    ]);
    ctx.fillRect(0, 0, W, 114 + safeTop);
  }

  // 顶部资源栏必须在聚光灯遮罩之前绘制：否则头像/体力/金币/钻石会浮在遮罩之上，
  // 且命中区后注册会盖掉遮罩的全屏拦截，导致强制引导期间仍可点击顶部资源入口。
  if (typeof renderTopBar === 'function') renderTopBar();

  // Post-Unlock / Tutorial Spotlight Backdrop (dims map so player taps the exact highlighted icon)
  const renderSpotlightOverlay = () => {
    if (!activeSpotlightTarget) return;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      if (activeSpotlightTarget === 'battle') {
        lobby.showToast(`请点击下方高亮的「出击」按钮前往第 ${save.selectedStage} 关`);
        return;
      }
      const label =
        activeSpotlightTarget === 'upgrade'
          ? '武装工坊'
          : (getVillageHub(activeSpotlightTarget) && getVillageHub(activeSpotlightTarget).label) ||
            (FEATURE_UNLOCK_CONFIGS[activeSpotlightTarget] &&
              FEATURE_UNLOCK_CONFIGS[activeSpotlightTarget].title) ||
            '功能';
      lobby.showToast(
        save.tutorialStep === 'HOMELAND_2_EQUIP'
          ? '请点击地图上高亮的「武装工坊」装备「香肠」'
          : `请点击地图上高亮的「${label}」按钮前往使用`
      );
    });
  };

  let spotlightDrawFn = null;

  // On-map Village Hub Buttons (replaces the 4 floating top-corner HUD buttons)
  // Positioned directly over their corresponding buildings on the regenerated homeland map.
  const canShowUpgradeHub =
    (save.tutorialStep === 'HOMELAND_2' && hs.tutorialBubbleStep >= 3) ||
    save.tutorialStep === 'HOMELAND_2_EQUIP' ||
    save.tutorialStep === 'STAGE_3_LOSS' ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE' ||
    save.tutorialStep === 'FORCE_UPGRADE' ||
    save.tutorialStep === 'STAGE_3_REMATCH' ||
    save.tutorialStep === 'DONE' ||
    Boolean(hs.unlockAnim && hs.unlockAnim.featureId === 'upgrade') ||
    Boolean(hs.featureCutscene && hs.featureCutscene.featureId === 'upgrade');
  const canShowShopHub =
    lobby.hasShopUnlocked ||
    Boolean(hs.unlockAnim && hs.unlockAnim.featureId === 'shop') ||
    Boolean(hs.featureCutscene && hs.featureCutscene.featureId === 'shop');
  const canShowCheckinHub =
    lobby.hasCheckinUnlocked ||
    Boolean(hs.unlockAnim && hs.unlockAnim.featureId === 'checkin') ||
    Boolean(hs.featureCutscene && hs.featureCutscene.featureId === 'checkin');
  const canShowRosterHub = save.tutorialStep === 'DONE';

  const hubVisibility = {
    upgrade: canShowUpgradeHub,
    shop: canShowShopHub,
    checkin: canShowCheckinHub,
    roster: canShowRosterHub,
  };

  VILLAGE_HUBS.forEach((hub) => {
    const bx = Math.round(ox + (hub.xPct / 100) * mapW);
    const by = Math.round(oy + (hub.yPct / 100) * mapH);
    // Always publish live screen anchor so flying unlock animations hit the exact building spot
    hs.hudAnchors[hub.id] = { x: bx, y: by };

    if (!hubVisibility[hub.id]) return;
    if (hs.mineIntroCutscene || hs.ruinsIntroCutscene || hs.mistIntroCutscene) return;
    if (hs.featureCutscene && hs.featureCutscene.featureId !== hub.id) return;
    if (inTutorialOverlay && !isHomelandUpgradeUnlocking && !isHomelandUpgradeRevealed) return;
    if (inTutorialOverlay && hub.id !== 'upgrade') return;

    const isUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === hub.id;
    const hideBtn =
      isUnlocking && (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
    const isEmerging = isUnlocking && hs.unlockAnim.phase === 'EMERGING';
    const isPanningToThis =
      hs.featureCutscene &&
      hs.featureCutscene.stage === 'PAN_TO_HUB' &&
      hs.featureCutscene.featureId === hub.id;
    const isPostBubbleGlow =
      hs.featureCutscene &&
      hs.featureCutscene.stage === 'POST_BUBBLE' &&
      hs.featureCutscene.featureId === hub.id;
    const isGuided =
      !isUnlocking &&
      (activeSpotlightTarget === hub.id ||
        (hub.id !== 'upgrade' && save.guidedFeature === hub.id));
    const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== hub.id);

    let showRedDot = false;
    if (hub.id === 'upgrade') {
      showRedDot =
        (save.tutorialStep === 'HOMELAND_2_EQUIP' && !isSausageEquippedInH2) ||
        hasAnyHeroUpgradeAvailable(save) ||
        hasAnyWeaponUpgradeAvailable(save);
    } else if (hub.id === 'shop') {
      showRedDot = Boolean(lobby.hasFreeShopClaims) && !isUnlocking && !(hs.featureCutscene && hs.featureCutscene.featureId === 'shop');
    } else if (hub.id === 'checkin') {
      showRedDot = Boolean(lobby.canCheckIn);
    }

    const btnSize = Math.round(42 * Math.max(0.88, Math.min(1.08, zoom)));
    const drawHubBtn = () => {
      if (hideBtn || isPanningToThis) return;
      if (bx < -60 || bx > W + 60 || by < -60 || by > H + 60) return;

      const pulse = 0.5 + 0.5 * Math.sin(lobby.animTime * 4.2 + hub.xPct * 0.1);
      const bobY = isGuided || isPostBubbleGlow ? -pulse * 4 : Math.sin(lobby.animTime * 2.2 + hub.yPct) * 1.4;
      const bScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
      const highlight =
        isEmerging ||
        isPostBubbleGlow ||
        isGuided ||
        (hub.id === 'upgrade' && save.tutorialStep === 'HOMELAND_2' && hs.tutorialBubbleStep >= 3);

      ctx.save();
      if (dimmed) ctx.globalAlpha = 0.25;
      ctx.translate(bx, by + bobY);
      ctx.scale(bScale, bScale);

      // Soft ambient ground/glow halo so button pops naturally off the building artwork
      if (highlight) {
        const rg = ctx.createRadialGradient(0, 0, btnSize * 0.2, 0, 0, btnSize * 1.15);
        rg.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
        rg.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, btnSize * 1.15, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(15, 10, 6, 0.38)';
        ctx.beginPath();
        ctx.ellipse(0, btnSize / 2 + 12, btnSize * 0.56, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
        radius: 12,
        topColor: hub.topColor,
        bottomColor: hub.bottomColor,
        borderColor: highlight ? '#fde047' : hub.borderColor,
        borderWidth: highlight ? 2.6 : 2.1,
        lipColor: hub.lipColor,
        lipDepth: 3,
      });
      drawVectorIcon(ctx, hub.icon, 0, 0, Math.round(btnSize * 0.48), hub.iconColor, 2.2);

      if (showRedDot) {
        ctx.beginPath();
        ctx.arc(btnSize / 2 - 2, -btnSize / 2 + 2, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }

      // Small crisp building nameplate directly underneath button
      ctx.font = `800 9.5px ${FONT_STACK}`;
      const lw = Math.round(ctx.measureText(hub.label).width + 12);
      const lh = 16;
      const ly = btnSize / 2 + 2;
      ctx.fillStyle = highlight ? 'rgba(59, 30, 10, 0.96)' : 'rgba(24, 16, 10, 0.88)';
      ctx.strokeStyle = highlight ? '#fde047' : hub.borderColor;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-lw / 2, ly, lw, lh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = highlight ? '#fef08a' : '#fef9c3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hub.label, 0, ly + lh / 2 + 0.5);

      ctx.restore();

      if (isEmerging) {
        drawEmergingSparks(ctx, bx, by, hs.unlockAnim.elapsed, hub.sparkColor);
      }
      if (isGuided && activeSpotlightTarget === hub.id && !isBlocking) {
        const arrowTipY = by + bobY - btnSize / 2 - 6;
        const guideLabel =
          hub.id === 'upgrade'
            ? save.tutorialStep === 'HOMELAND_2_EQUIP'
              ? '点击「武装工坊」装备香肠'
              : '点击「武装工坊」强化战力'
            : (FEATURE_UNLOCK_CONFIGS[hub.id] && FEATURE_UNLOCK_CONFIGS[hub.id].guideText) ||
              `点击打开「${hub.label}」`;
        drawTutorialGuideArrow(ctx, bx, arrowTipY, guideLabel, lobby.animTime, {
          maxW: W,
          direction: arrowTipY < 96 + safeTop ? 'up' : 'down',
        });
      }
      if (!isBlocking && !dimmed && !isAnyCutsceneActive && (isGuided || by >= 64 + safeTop)) {
        hits.add(bx - btnSize / 2 - 6, by - btnSize / 2 - 6, btnSize + 12, btnSize + 28, () => {
          soundFX.playClick();
          if (hub.id === 'upgrade') {
            lobby._heroDeploy = null;
            lobby.activeTab = 'UPGRADE';
          } else if (hub.id === 'shop') {
            if (save.guidedFeature === 'shop') lobby.handleDismissFeatureGuide('shop');
            lobby.activeTab = 'SHOP';
          } else if (hub.id === 'checkin') {
            if (save.guidedFeature === 'checkin') lobby.handleDismissFeatureGuide('checkin');
            lobby.modal = 'CHECKIN';
          } else if (hub.id === 'roster') {
            hs.showRosterModal = true;
          }
        });
      }
    };

    if (isGuided && activeSpotlightTarget === hub.id) spotlightDrawFn = drawHubBtn;
    else drawHubBtn();
  });

  // Bottom-Center 出击 (Launch Battle) + Stage < / > Switcher + Bottom-Left Yield Column (hidden during cutscenes)
  if (showBottomActionAndYield) {
    const isBoss = currentStage.isMajorBoss;
    const btnW = 164;
    const btnH = 58;
    const btnX = Math.round((W - btnW) / 2);
    const btnY = Math.round(H - safeBottom - 96 - btnH);

    // Stage Switcher Arrows (available once tutorial DONE & maxUnlockedStage > 1)
    if (save.tutorialStep === 'DONE' && save.maxUnlockedStage > 1) {
      const arrowSize = 36;
      const leftArrowX = btnX - 10 - arrowSize;
      const rightArrowX = btnX + btnW + 10;
      const arrowY = btnY + btnH - arrowSize - 4;
      const canPrev = save.selectedStage > 1;
      const canNext = save.selectedStage < save.maxUnlockedStage;
      const dimmedArrow = Boolean(activeSpotlightTarget);

      ctx.save();
      if (dimmedArrow) ctx.globalAlpha = 0.25;
      else if (!canPrev) ctx.globalAlpha = 0.42;
      draw3DButton(ctx, leftArrowX, arrowY, arrowSize, arrowSize, {
        radius: 10,
        topColor: '#fcd34d',
        bottomColor: '#f59e0b',
        borderColor: '#451a03',
        borderWidth: 2.2,
        lipColor: '#451a03',
        lipDepth: 3,
      });
      drawVectorIcon(ctx, 'chevronLeft', leftArrowX + arrowSize / 2, arrowY + arrowSize / 2, 18, '#451a03', 3);
      ctx.restore();

      if (canNext) {
        ctx.save();
        if (dimmedArrow) ctx.globalAlpha = 0.25;
        draw3DButton(ctx, rightArrowX, arrowY, arrowSize, arrowSize, {
          radius: 10,
          topColor: '#fcd34d',
          bottomColor: '#f59e0b',
          borderColor: '#451a03',
          borderWidth: 2.2,
          lipColor: '#451a03',
          lipDepth: 3,
        });
        drawVectorIcon(ctx, 'chevronRight', rightArrowX + arrowSize / 2, arrowY + arrowSize / 2, 18, '#451a03', 3);
        ctx.restore();
      }

      if (!isBlocking && !dimmedArrow) {
        if (canPrev) {
          hits.add(leftArrowX, arrowY, arrowSize, arrowSize + 3, () => {
            lobby.handleSelectStage(Math.max(1, save.selectedStage - 1));
          });
        }
        if (canNext) {
          hits.add(rightArrowX, arrowY, arrowSize, arrowSize + 3, () => {
            lobby.handleSelectStage(Math.min(save.maxUnlockedStage, save.selectedStage + 1));
          });
        }
      }
    }

    // Bottom-Left Compact Vertical Yield Column (hidden/dimmed cleanly behind spotlight if active)
    const yieldRows = [
      { type: 'coin', val: `${rewards.coins}`, color: '#fcd34d' },
      { type: 'gem', val: `${rewards.gems}`, color: '#6ee7b7' },
      { type: 'shard', val: `${rewards.weaponShards}`, color: '#67e8f9' },
      { type: 'meat', val: `${rewards.stamina}`, color: '#fdba74' },
      { type: 'ticket', val: `${rewards.tickets}`, color: '#fef08a' },
    ];
    const startYy = H - safeBottom - 10 - yieldRows.length * 16;
    ctx.save();
    if (activeSpotlightTarget) ctx.globalAlpha = 0.25;
    yieldRows.forEach((r, idx) => {
      const ry = startYy + idx * 16 + 7;
      if (r.type === 'shard') drawShardIcon(ctx, 16, ry, 13);
      else drawResourceIcon(ctx, r.type, 16, ry, 13);
      drawOutlinedText(ctx, r.val, 26, ry + 0.5, {
        font: `800 11px ${FONT_NUM}`,
        fill: r.color,
        stroke: '#020617',
        lineWidth: 2.2,
        align: 'left',
      });
    });
    ctx.restore();

    const drawBattleBtn = () => {
      const dimmedBattle = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'battle');

      ctx.save();
      if (dimmedBattle) ctx.globalAlpha = 0.25;
      if (isBoss) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.beginPath();
        ctx.roundRect(btnX - 4, btnY - 3, btnW + 8, btnH + 9, 18);
        ctx.fill();
      }

      const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
        radius: 15,
        topColor: isBoss ? '#fb923c' : '#fcd34d',
        midColor: isBoss ? '#dc2626' : '#fbbf24',
        bottomColor: isBoss ? '#9f1239' : '#f59e0b',
        borderColor: isBoss ? '#4c0519' : '#451a03',
        borderWidth: 2.8,
        lipColor: isBoss ? '#4c0519' : '#451a03',
        lipDepth: 4,
        gloss: true,
      });

      if (isBoss) {
        drawVectorIcon(ctx, 'skull', W / 2 - 40, py + 21, 17, '#fde68a', 2);
        drawVectorIcon(ctx, 'swords', W / 2 + 40, py + 21, 16, '#fde68a', 2);
      }
      drawOutlinedText(ctx, '出击', W / 2, py + 21, {
        font: `800 20px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#0b0d14',
        lineWidth: 3.8,
      });

      // Bottom pill: 第X关 · meat x3
      ctx.fillStyle = isBoss ? 'rgba(0, 0, 0, 0.32)' : 'rgba(69, 26, 3, 0.68)';
      ctx.strokeStyle = isBoss ? 'rgba(252, 211, 77, 0.35)' : 'rgba(253, 230, 138, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 48, py + 36, 96, 17, 8.5);
      ctx.fill();
      ctx.stroke();

      ctx.font = `800 10.5px ${FONT_STACK}`;
      ctx.fillStyle = isBoss ? '#fde68a' : '#fef3c7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`第${currentStage.globalStage}关 ·`, W / 2 - 14, py + 45);
      drawResourceIcon(ctx, 'meat', W / 2 + 19, py + 44.5, 13);
      ctx.font = `800 10.5px ${FONT_NUM}`;
      ctx.fillText('x3', W / 2 + 33, py + 45);
      ctx.restore();

      if (battleGuideLabel && !isBlocking && !dimmedBattle) {
        drawTutorialGuideArrow(ctx, btnX + btnW / 2, btnY - 4, battleGuideLabel, lobby.animTime, {
          maxW: W,
        });
      }
      if (!isBlocking && !dimmedBattle) {
        hits.add(btnX, btnY, btnW, btnH + 4, () => lobby.handleLaunchGame('normal'));
      }
    };

    if (activeSpotlightTarget === 'battle') {
      spotlightDrawFn = drawBattleBtn;
    } else {
      drawBattleBtn();
    }
  }

  // Render spotlight scrim and re-draw target widget on top so only target is clickable
  if (activeSpotlightTarget) {
    renderSpotlightOverlay();
    if (spotlightDrawFn) spotlightDrawFn();
  }
}

function renderHomelandModals(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const save = lobby.save;
  if (!hs) return;
  hs._dialogueRenderedThisFrame = false;

  const isTutOverlay =
    save.tutorialStep === 'HOMELAND_1' ||
    save.tutorialStep === 'HOMELAND_2' ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE';

  const isEarlyStageHeroEncourage =
    (save.tutorialStep === 'STAGE_1' ||
      (save.tutorialStep === 'STAGE_2' && !save.stage2LaunchGuidePending)) &&
    !hs.earlyEncourageDismissed;

  const hasOtherOverlay = Boolean(
    lobby.selectedHeroInspect ||
      (lobby.modal && lobby.modal !== 'NONE') ||
      lobby.pendingDiamondPack ||
      lobby.pendingAdAction ||
      lobby.rewardShowcase ||
      hs.showRosterModal ||
      hs.inspectNpc ||
      hs.inspectLandmark
  );
  const hasPendingFeature =
    save.tutorialStep === 'DONE' &&
    !hasOtherOverlay &&
    !hs.npcWelcomeCutscene &&
    Boolean(save.pendingFeatureUnlocks && save.pendingFeatureUnlocks[0]);
  const hasPendingWelcome =
    save.tutorialStep === 'DONE' &&
    !hasOtherOverlay &&
    !hasPendingFeature &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    Boolean(save.pendingNpcWelcomes && save.pendingNpcWelcomes.find((id) => id in NPCS));
  if (hs.showRosterModal) {
    renderRosterModal(ctx, W, H, hits, lobby);
  }
  if (hs.inspectNpc) {
    renderInspectNpcModal(ctx, W, H, hits, lobby);
  }
  if (hs.inspectLandmark) {
    renderInspectLandmarkModal(ctx, W, H, hits, lobby);
  }
  if (hs.unlockAnim && hs.unlockAnim.phase !== 'EMERGING') {
    renderFeatureUnlockOverlay(ctx, W, H, hits, lobby);
  }
  if (isTutOverlay && !hs.awaitingTutorialReward && !hs.featureCutscene && !hs.unlockAnim) {
    renderHomelandTutorialBubble(ctx, W, H, hits, lobby);
  }
  if (
    isEarlyStageHeroEncourage &&
    !isTutOverlay &&
    !hs.featureCutscene &&
    !hs.npcWelcomeCutscene &&
    !hs.unlockAnim
  ) {
    renderEarlyStageHeroEncourageBubble(ctx, W, H, hits, lobby);
  }
  if (hs.featureCutscene && hs.featureCutscene.stage === 'PAN_TO_HUB' && !hs.unlockAnim) {
    hits.pans.length = 0;
    hits.add(0, 0, W, H, () => {});
    const fc = hs.featureCutscene;
    const hub = getVillageHub(fc.featureId);
    const npcCfg = NPCS[fc.npcId] || NPCS.npc_scout;
    const bannerTxt = `镜头聚焦中 · ${npcCfg.name}正赶往${hub ? hub.label : '目标地点'}...`;
    ctx.save();
    ctx.font = `800 12px ${FONT_STACK}`;
    const bw = Math.min(W - 28, Math.round(ctx.measureText(bannerTxt).width + 32));
    const bx = Math.round((W - bw) / 2);
    const by = Math.round(H * 0.12);
    ctx.fillStyle = 'rgba(59, 30, 10, 0.92)';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 32, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bannerTxt, W / 2, by + 16.5, bw - 16);
    ctx.restore();
  } else if (hs.featureCutscene && hs.featureCutscene.stage !== 'UNLOCK_ANIM' && !hs.unlockAnim) {
    renderFeatureCutsceneBubble(ctx, W, H, hits, lobby);
  }
  if (hs.npcWelcomeCutscene && !hs.featureCutscene && !hs.unlockAnim) {
    renderNpcWelcomeCutsceneBubble(ctx, W, H, hits, lobby);
  }
  if (hs.mineIntroCutscene && !hs.featureCutscene && !hs.unlockAnim && !hs.npcWelcomeCutscene) {
    if (hs.mineIntroCutscene.phase === 'PAN_TO_MINE') {
      hits.pans.length = 0;
      hits.add(0, 0, W, H, () => {});
      const bannerTxt = '镜头聚焦中 · 铁锤正赶往废弃矿洞入口...';
      ctx.save();
      ctx.font = `800 12px ${FONT_STACK}`;
      const bw = Math.min(W - 28, Math.round(ctx.measureText(bannerTxt).width + 32));
      const bx = Math.round((W - bw) / 2);
      const by = Math.round(H * 0.12);
      ctx.fillStyle = 'rgba(59, 30, 10, 0.92)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 32, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bannerTxt, W / 2, by + 16.5, bw - 16);
      ctx.restore();
    } else if (hs.mineIntroCutscene.phase === 'DIALOGUE') {
      renderMineIntroDialogueBubble(ctx, W, H, hits, lobby);
    }
  }
  if (
    hs.ruinsIntroCutscene &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    !hs.mineIntroCutscene
  ) {
    if (hs.ruinsIntroCutscene.phase === 'PAN_TO_RUINS') {
      hits.pans.length = 0;
      hits.add(0, 0, W, H, () => {});
      const rNpc = NPCS[hs.ruinsIntroCutscene.npcId] || NPCS.npc_scout;
      const bannerTxt = `镜头聚焦中 · ${rNpc.name}正赶往古老祭坛...`;
      ctx.save();
      ctx.font = `800 12px ${FONT_STACK}`;
      const bw = Math.min(W - 28, Math.round(ctx.measureText(bannerTxt).width + 32));
      const bx = Math.round((W - bw) / 2);
      const by = Math.round(H * 0.12);
      ctx.fillStyle = 'rgba(59, 30, 10, 0.92)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 32, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bannerTxt, W / 2, by + 16.5, bw - 16);
      ctx.restore();
    } else if (hs.ruinsIntroCutscene.phase === 'DIALOGUE') {
      renderRuinsIntroDialogueBubble(ctx, W, H, hits, lobby);
    }
  }
  if (
    hs.mistIntroCutscene &&
    !hs.featureCutscene &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene &&
    !hs.mineIntroCutscene &&
    !hs.ruinsIntroCutscene
  ) {
    if (hs.mistIntroCutscene.phase === 'PAN_TO_MIST') {
      hits.pans.length = 0;
      hits.add(0, 0, W, H, () => {});
      const mNpc = NPCS[hs.mistIntroCutscene.npcId] || NPCS.npc_scout;
      const bannerTxt = `镜头聚焦中 · ${mNpc.name}正赶往迷雾深林...`;
      ctx.save();
      ctx.font = `800 12px ${FONT_STACK}`;
      const bw = Math.min(W - 28, Math.round(ctx.measureText(bannerTxt).width + 32));
      const bx = Math.round((W - bw) / 2);
      const by = Math.round(H * 0.12);
      ctx.fillStyle = 'rgba(59, 30, 10, 0.92)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 32, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bannerTxt, W / 2, by + 16.5, bw - 16);
      ctx.restore();
    } else if (hs.mistIntroCutscene.phase === 'DIALOGUE') {
      renderMistIntroDialogueBubble(ctx, W, H, hits, lobby);
    }
  }
}

// H5 IdleCampView.tsx 2367-2549：家园伙伴名录弹窗
// 暖色羊皮纸 + 3 列 NPC 卡片网格 + 全身像 + 稀有度徽章
function renderRosterModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const unlockedSet = new Set(save.unlockedNpcs || []);

  ctx.fillStyle = 'rgba(36, 21, 12, 0.7)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.showRosterModal = false;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 376, Math.round((maxBot - minTop) * 0.96), {
    minMarginX: 10,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  // H5: rounded-2xl bg-[#fff8ea]/95 border-2 border-[#5c3618] p-3 + 双层阴影
  ctx.fillStyle = 'rgba(74, 43, 19, 0.55)';
  ctx.beginPath();
  ctx.roundRect(mx, my + 6, mw, mh, 20);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 234, 0.96)';
  ctx.strokeStyle = '#5c3618';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 20);
  ctx.fill();
  ctx.stroke();

  const pad = 12; // H5 p-3
  // Header: border-b-2 border-[#dfc39b] pb-2
  const headerY = my + pad;
  const iconS = 28; // w-7 h-7 rounded-xl
  ctx.fillStyle = makeLinearGradient(ctx, mx + pad, headerY, mx + pad, headerY + iconS, [
    [0, '#6b4423'], [1, '#3d2312'],
  ]);
  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx + pad, headerY, iconS, iconS, 11);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'users', mx + pad + iconS / 2, headerY + iconS / 2, 16, '#fde68a', 2);

  ctx.font = `900 14px ${FONT_STACK}`;
  ctx.fillStyle = '#2b180c';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `家园伙伴名录 (${(save.unlockedNpcs || []).length}/${NPC_ORDER.length})`,
    mx + pad + iconS + 8,
    headerY + 10
  );
  ctx.font = `700 10px ${FONT_STACK}`;
  ctx.fillStyle = '#7c4d25';
  ctx.fillText('点击卡片查看详情或碎片升级', mx + pad + iconS + 8, headerY + 23);

  // 关闭按钮：统一 3D 光泽红粉描边 X
  const closeS = 32;
  const closeX = mx + mw - pad - closeS;
  const closeY = headerY;
  const rClosePy = draw3DButton(ctx, closeX, closeY, closeS, closeS, {
    radius: 11,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#4a2b13',
    borderWidth: 2,
    lipColor: '#4a2b13',
    lipDepth: 2.5,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', closeX + closeS / 2, rClosePy + closeS / 2, 15, '#ffffff', 2.6);
  hits.add(closeX - 4, closeY - 4, closeS + 8, closeS + 10, () => {
    hs.showRosterModal = false;
  });

  ctx.strokeStyle = '#dfc39b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mx + pad, headerY + iconS + 8);
  ctx.lineTo(mx + mw - pad, headerY + iconS + 8);
  ctx.stroke();

  // Filter tabs: flex gap-1.5，每项 flex-1
  const tabY = headerY + iconS + 16;
  const tabH = 30;
  const tabGap = 6;
  const tabs = [
    { id: 'all', label: `全部 (${NPC_ORDER.length})` },
    { id: 'unlocked', label: `已获救 (${(save.unlockedNpcs || []).length})` },
    { id: 'locked', label: `待营救 (${NPC_ORDER.length - (save.unlockedNpcs || []).length})` },
  ];
  const tabW = (mw - pad * 2 - tabGap * 2) / 3;
  tabs.forEach((t, ti) => {
    const tx = mx + pad + ti * (tabW + tabGap);
    const active = hs.filterMode === t.id;
    const tPy = draw3DButton(ctx, tx, tabY, tabW, tabH, {
      radius: 11,
      topColor: active ? '#fbbf24' : '#a8845c',
      bottomColor: active ? '#d97706' : '#7c5836',
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#4a2b13',
      lipDepth: 2.5,
      gloss: true,
    });
    drawOutlinedText(ctx, t.label, tx + tabW / 2, tPy + tabH / 2 + 0.5, {
      font: `900 11px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: active ? '#78350f' : '#3b1e0a',
      lineWidth: 2.5,
      maxWidth: tabW - 6,
    });
    hits.add(tx, tabY, tabW, tabH + 3, () => {
      soundFX.playClick();
      hs.filterMode = t.id;
      hs.rosterScroll.offset = 0;
    });
  });

  // Scrollable 3-col grid
  const viewX = mx + pad;
  const viewY = tabY + tabH + 10;
  const viewW = mw - pad * 2;
  const viewH = Math.max(80, my + mh - viewY - pad);

  const list = NPC_ORDER.filter((id) => {
    const un = unlockedSet.has(id);
    if (hs.filterMode === 'unlocked') return un;
    if (hs.filterMode === 'locked') return !un;
    return true;
  }).sort((a, b) => {
    const au = unlockedSet.has(a) ? 0 : 1;
    const bu = unlockedSet.has(b) ? 0 : 1;
    if (au !== bu) return au - bu;
    return NPCS[b].unlockStage - NPCS[a].unlockStage;
  });

  const cardGap = 8; // H5 gap-2
  const cardW = (viewW - cardGap * 2) / 3;
  const cardH = 168;
  const rowH = cardH + cardGap;
  const totalH = Math.max(80, Math.ceil(list.length / 3) * rowH);
  const offset = hs.rosterScroll.offset;

  ctx.save();
  ctx.beginPath();
  ctx.rect(viewX, viewY, viewW, viewH);
  ctx.clip();

  if (list.length === 0) {
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#b78958';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(viewX, viewY + 8, viewW, 50, 11);
    ctx.fill();
    ctx.stroke();
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'center';
    ctx.fillText('当前筛选下暂无伙伴', viewX + viewW / 2, viewY + 33);
  } else {
    const hitIfVisible = (hx, hy, hw, hh, fn) => {
      const t = Math.max(viewY, hy);
      const b = Math.min(viewY + viewH, hy + hh);
      if (b > t) hits.add(hx, t, hw, b - t, fn);
    };

    // H5 RARITY_STYLES：徽章色 + 边框色 + 图标底色渐变
    const rarityStyle = (rarity) => {
      if (rarity === 'uncommon') return { badge: '#059669', border: '#10b981', glow: ['#064e3b', '#022c22'], label: '精良' };
      if (rarity === 'epic') return { badge: '#9333ea', border: '#c084fc', glow: ['#581c87', '#3b0764'], label: '史诗' };
      if (rarity === 'rare') return { badge: '#f59e0b', border: '#fbbf24', glow: ['#92400e', '#451a03'], label: '稀有' };
      if (rarity === 'mythic') return { badge: '#e11d48', border: '#fb7185', glow: ['#881337', '#4c0519'], label: '神话' };
      return { badge: '#57534e', border: '#8a6a4b', glow: ['#4a3728', '#2e2016'], label: '普通' };
    };

    for (let i = 0; i < list.length; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx = viewX + col * (cardW + cardGap);
      const cy = viewY + row * rowH - offset;
      if (cy + cardH < viewY || cy > viewY + viewH) continue;
      const npcId = list[i];
      const cfg = NPCS[npcId];
      const unlocked = unlockedSet.has(npcId);
      const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
      const shards = (save.npcShards && save.npcShards[npcId]) || 0;
      const isMax = lv >= NPC_MAX_LEVEL;
      const req = getNpcShardsRequired(lv);
      const canUpgrade = unlocked && !isMax && shards >= req;
      const st = rarityStyle(cfg.rarity);
      const stName = getStationName(cfg.stationId);

      // H5: rounded-xl border-2 p-1.5，已获救 bg-[#fffdf7]，未解锁 bg-[#e6d5bc] border-[#b99c74]
      ctx.fillStyle = unlocked ? '#fffdf7' : '#e6d5bc';
      ctx.strokeStyle = unlocked ? st.border : '#b99c74';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      // 左上等级/关卡徽章
      const tagFont = `900 8px ${FONT_NUM}`;
      ctx.font = tagFont;
      const lvText = unlocked ? `Lv.${lv}` : `${cfg.unlockStage}关`;
      ctx.fillStyle = unlocked ? '#059669' : '#7c5e3c';
      ctx.beginPath();
      ctx.roundRect(cx + 4, cy + 4, ctx.measureText(lvText).width + 8, 13, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(lvText, cx + 8, cy + 10.5);

      // 右上稀有度徽章
      ctx.font = `900 8px ${FONT_STACK}`;
      const badgeW = ctx.measureText(st.label).width + 8;
      ctx.fillStyle = st.badge;
      ctx.beginPath();
      ctx.roundRect(cx + cardW - badgeW - 4, cy + 4, badgeW, 13, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(st.label, cx + cardW - badgeW / 2 - 4, cy + 10.5);

      // 可升级红点
      if (canUpgrade) {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx + cardW - 3, cy + 1, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 头像框：w-13 h-13(52px) rounded-xl，H5 已解锁 border 稀有度色 + 渐变，未解锁灰底
      const avS = 52;
      const avX = cx + (cardW - avS) / 2;
      const avY = cy + 26;
      ctx.fillStyle = unlocked
        ? makeLinearGradient(ctx, avX, avY, avX, avY + avS, [[0, st.glow[0]], [1, st.glow[1]]])
        : '#d2bc9a';
      ctx.strokeStyle = unlocked ? st.border : '#a88e6d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(avX, avY, avS, avS, 11);
      ctx.fill();
      ctx.stroke();
      if (!unlocked) ctx.globalAlpha = 0.6;
      // H5: <NpcAvatar size={44}> 全身像
      drawNpcIcon(ctx, npcId, avX + avS / 2, avY + avS / 2, 44);
      ctx.globalAlpha = 1;
      if (!unlocked) {
        // 锁定徽章：w-4.5 h-4.5 rounded-full bg-[#4a2b13] border-amber-300
        const lk = 18;
        ctx.fillStyle = '#4a2b13';
        ctx.strokeStyle = '#fcd34d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(avX + avS - 2, avY + avS - 2, lk / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'lock', avX + avS - 2, avY + avS - 2, 10, '#fde68a', 2);
      }

      // 名字 + 岗位·角色
      ctx.textAlign = 'center';
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.fillText(cfg.name, cx + cardW / 2, cy + 91, cardW - 6);
      ctx.font = `700 9px ${FONT_STACK}`;
      ctx.fillStyle = '#7c4d25';
      ctx.fillText(`${stName} · ${cfg.roleCategory}`, cx + cardW / 2, cy + 104, cardW - 6);

      // 底部状态条
      const barY = cy + cardH - 26;
      const barH = 20;
      const barX = cx + 5;
      const barW = cardW - 10;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (!unlocked) {
        ctx.fillStyle = '#d9c4a3';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 7);
        ctx.fill();
        ctx.font = `800 9px ${FONT_STACK}`;
        ctx.fillStyle = '#5c3618';
        ctx.fillText(shards > 0 ? `碎片 ${shards}` : '击碎囚笼营救', cx + cardW / 2, barY + barH / 2, barW - 4);
      } else if (isMax) {
        ctx.fillStyle = '#faeed6';
        ctx.strokeStyle = '#cfa97c';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 7);
        ctx.fill();
        ctx.stroke();
        ctx.font = `900 9px ${FONT_STACK}`;
        ctx.fillStyle = '#059669';
        ctx.fillText('已满级', cx + cardW / 2, barY + barH / 2);
      } else {
        ctx.fillStyle = canUpgrade
          ? makeLinearGradient(ctx, barX, barY, barX, barY + barH, [[0, '#fbbf24'], [1, '#f59e0b']])
          : '#faeed6';
        ctx.strokeStyle = canUpgrade ? '#3d2312' : '#dfc39b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 7);
        ctx.fill();
        ctx.stroke();
        ctx.font = `900 9px ${FONT_NUM}`;
        ctx.fillStyle = canUpgrade ? '#2b180c' : '#7c4d25';
        ctx.fillText(`碎片 ${shards}/${req}`, cx + cardW / 2, barY + barH / 2, barW - 4);
        if (canUpgrade) {
          hitIfVisible(barX, barY, barW, barH, () => lobby.handleUpgradeNpc(npcId));
        }
      }
      ctx.textBaseline = 'alphabetic';

      hitIfVisible(cx, cy, cardW, cardH, () => {
        soundFX.playClick();
        hs.inspectNpc = npcId;
      });
    }
  }
  ctx.restore();
  hits.addScroll(viewX, viewY, viewW, viewH, hs.rosterScroll, totalH - viewH);
}

function renderInspectNpcModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const npcId = hs.inspectNpc;
  const cfg = NPCS[npcId];
  if (!cfg) return;
  const unlocked = (save.unlockedNpcs || []).includes(npcId);
  const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
  const shards = (save.npcShards && save.npcShards[npcId]) || 0;
  const req = getNpcShardsRequired(lv);

  const isMax = lv >= NPC_MAX_LEVEL;

  // H5 RARITY_STYLES（IdleCampView.tsx 538-572）
  const inspectRarity = (r) => {
    if (r === 'common') return { label: '普通', border: '#8a6a4b', badge: '#57534e', badgeText: '#ffffff', glow: ['#4a3728', '#2e2016'] };
    if (r === 'uncommon') return { label: '精良', border: '#10b981', badge: '#059669', badgeText: '#ffffff', glow: ['#064e3b', '#022c22'] };
    if (r === 'epic') return { label: '史诗', border: '#c084fc', badge: '#9333ea', badgeText: '#ffffff', glow: ['#581c87', '#3b0764'] };
    if (r === 'rare') return { label: '稀有', border: '#fbbf24', badge: '#f59e0b', badgeText: '#2b180c', glow: ['#92400e', '#451a03'] };
    return { label: '神话', border: '#fb7185', badge: '#e11d48', badgeText: '#ffffff', glow: ['#881337', '#4c0519'] };
  };
  const rst = inspectRarity(cfg.rarity);

  ctx.fillStyle = 'rgba(36, 21, 12, 0.75)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.inspectNpc = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const preMw = Math.min(320, Math.max(200, W - 32));
  const preBw = preMw - 32;
  ctx.font = `500 12px ${FONT_STACK}`;
  const preLines = wrapLines(ctx, cfg.description, preBw - 20);
  const descH = 20 + preLines.length * 19 + 3;
  const desiredH = 16 + 72 + 12 + descH + 12 + 44 + 12 + 44 + 16;
  const { mx, my, mw, mh } = computeModalBox(W, H, 320, desiredH, {
    minMarginX: 16,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  // H5 IdleCampView 2562: rounded-2xl bg-[#fff8ea]/95 border-2 border-[#5c3618] p-4
  //   shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_48px_rgba(0,0,0,0.55)]
  ctx.fillStyle = 'rgba(74, 43, 19, 0.55)';
  ctx.beginPath();
  ctx.roundRect(mx, my + 6, mw, mh, 18);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 234, 0.96)';
  ctx.strokeStyle = '#5c3618';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 16);
  ctx.fill();
  ctx.stroke();

  const bx = mx + 16;
  const bw = mw - 32;
  let by = my + 16;

  // H5 2567: w-15 h-15(60px) rounded-xl border-2 + <NpcAvatar size={52}> 全身像
  const avS = 60;
  ctx.fillStyle = unlocked
    ? makeLinearGradient(ctx, bx, by, bx, by + avS, [[0, rst.glow[0]], [1, rst.glow[1]]])
    : '#d2bc9a';
  ctx.strokeStyle = unlocked ? rst.border : '#a88e6d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, avS, avS, 12);
  ctx.fill();
  ctx.stroke();
  if (!unlocked) ctx.globalAlpha = 0.55;
  drawNpcIcon(ctx, npcId, bx + avS / 2, by + avS / 2, 52);
  ctx.globalAlpha = 1;

  const tx = bx + avS + 10;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // H5 2579: text-base font-black text-[#2b180c] + 稀有度徽章
  ctx.font = `900 16px ${FONT_STACK}`;
  ctx.fillStyle = '#2b180c';
  ctx.fillText(cfg.name, tx, by + 19, bw - avS - 50);
  const nameW = ctx.measureText(cfg.name).width;
  ctx.font = `900 9px ${FONT_STACK}`;
  const badgeW = ctx.measureText(rst.label).width + 12;
  const badgeX = Math.min(tx + nameW + 6, bx + bw - 38 - badgeW);
  ctx.fillStyle = rst.badge;
  ctx.beginPath();
  ctx.roundRect(badgeX, by + 5, badgeW, 14, 4);
  ctx.fill();
  ctx.fillStyle = rst.badgeText;
  ctx.textAlign = 'center';
  ctx.fillText(rst.label, badgeX + badgeW / 2, by + 15.5);
  ctx.textAlign = 'left';
  // H5 2588: text-[11px] font-bold text-[#7c4d25] mt-0.5
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#7c4d25';
  ctx.fillText(`${cfg.title} · 「${getStationName(cfg.stationId)}」`, tx, by + 38, bw - avS - 10);
  // H5 2592/2596: text-[11px] font-black
  ctx.font = `900 11px ${FONT_NUM}`;
  ctx.fillStyle = unlocked ? '#059669' : '#c2410c';
  ctx.fillText(
    unlocked ? `Lv.${lv}/${NPC_MAX_LEVEL} · 已驻留城镇产出` : `第 ${cfg.unlockStage} 关起击碎囚笼营救`,
    tx,
    by + 56,
    bw - avS - 10
  );

  // 关闭按钮：统一 3D 光泽红粉描边 X
  const closeX = mx + mw - 16 - 32;
  const npcClosePy = draw3DButton(ctx, closeX, by, 32, 32, {
    radius: 10,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#4a2b13',
    borderWidth: 2,
    lipColor: '#4a2b13',
    lipDepth: 2.5,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', closeX + 16, npcClosePy + 16, 15, '#ffffff', 2.4);
  hits.add(closeX - 4, by - 4, 40, 42, () => {
    hs.inspectNpc = null;
  });

  // H5 2564: border-b-2 border-[#dfc39b] pb-2.5
  const headLineY = by + 60 + 10;
  ctx.fillStyle = '#dfc39b';
  ctx.fillRect(bx, headLineY, bw, 2);
  by = headLineY + 2 + 12; // space-y-3

  // H5 2611: text-xs font-bold text-[#4a2b13] bg-[#fffdf7] border-[1.5px] border-[#b78958] rounded-xl p-2.5
  ctx.font = `700 12px ${FONT_STACK}`;
  const descLines = wrapLines(ctx, cfg.description, bw - 20);
  ctx.fillStyle = '#fffdf7';
  ctx.strokeStyle = '#b78958';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, descH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a2b13';
  ctx.textAlign = 'left';
  descLines.forEach((ln, li) => ctx.fillText(ln, bx + 10, by + 10 + 12 + li * 19));
  by += descH + 12;

  // H5 2615: grid grid-cols-2 gap-1.5 text-[11px]
  const statGap = 6;
  const statW = (bw - statGap) / 2;
  const statH = 44;
  const drawStatCard = (sx, label, value, valueColor, valueNum) => {
    ctx.fillStyle = '#faeed6';
    ctx.strokeStyle = '#dfc39b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(sx, by, statW, statH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    ctx.fillText(label, sx + 10, by + 16);
    ctx.font = `900 11px ${valueNum ? FONT_NUM : FONT_STACK}`;
    ctx.fillStyle = valueColor;
    ctx.fillText(value, sx + 10, by + 34, statW - 16);
  };
  drawStatCard(bx, '岗位专长', cfg.specialty, '#2b180c', false);
  drawStatCard(bx + statW + statGap, '升级进度',
    isMax ? '已达满级' : `碎片 ${shards}/${req}`, '#c2410c', true);
  by += statH + 12;

  // H5 2631/2646: w-full py-2.5 rounded-xl text-xs font-black border-2 border-[#3d2312]
  const btnH = 44;
  if (unlocked) {
    const canUp = !isMax && shards >= req;
    const py = draw3DButton(ctx, bx, by, bw, btnH, {
      radius: 12,
      topColor: isMax ? '#9ca3af' : canUp ? '#fbbf24' : '#8b6239',
      bottomColor: isMax ? '#6b7280' : canUp ? '#f59e0b' : '#5c3618',
      borderColor: '#4a2b13',
      borderWidth: 2.2,
      lipColor: '#4a2b13',
      lipDepth: 3,
      gloss: true,
    });
    drawOutlinedText(
      ctx,
      isMax ? '已满级' : `消耗 ${req} 碎片升级`,
      bx + bw / 2,
      py + btnH / 2 + 0.5,
      {
        font: `800 13px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: canUp ? '#78350f' : '#3b1e0a',
        lineWidth: 2.8,
      }
    );
    if (!isMax) hits.add(bx, by, bw, btnH + 3, () => lobby.handleUpgradeNpc(npcId));
  } else {
    const py = draw3DButton(ctx, bx, by, bw, btnH, {
      radius: 12,
      topColor: '#fbbf24',
      bottomColor: '#f59e0b',
      borderColor: '#4a2b13',
      borderWidth: 2.2,
      lipColor: '#4a2b13',
      lipDepth: 3,
      gloss: true,
    });
    drawOutlinedText(ctx, '前往关卡营救', bx + bw / 2, py + btnH / 2 + 0.5, {
      font: `800 13px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#78350f',
      lineWidth: 2.8,
    });
    hits.add(bx, by, bw, btnH + 3, () => {
      hs.inspectNpc = null;
      hs.showRosterModal = false;
      lobby.handleLaunchGame('normal');
    });
  }
}

function renderInspectLandmarkModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const lm = hs.inspectLandmark;
  if (!lm) return;

  const lmInfo = getLandmarkUnlockInfo(lm.id, lobby.save);
  if (lm.id === 'mine' && lmInfo.unlocked) {
    renderMineActivityModal(ctx, W, H, hits, lobby);
    return;
  }
  if (lm.id === 'ruins' && lmInfo.unlocked) {
    renderAltarModal(ctx, W, H, hits, lobby);
    return;
  }
  if (lm.id === 'mist_forest' && lmInfo.unlocked) {
    renderMistForestModal(ctx, W, H, hits, lobby);
    return;
  }
  if (lm.id === 'creek_pier' && lmInfo.unlocked) {
    renderCreekPierModal(ctx, W, H, hits, lobby);
    return;
  }

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.inspectLandmark = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 326, 294, {
    minMarginX: 16,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, '#1e293b'],
    [0.5, '#0f172a'],
    [1, '#020617'],
  ]);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(6, 182, 212, 0.16)';
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 16, my + 16, 42, 42, 12);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'mapPin', mx + 37, my + 37, 20, '#67e8f9', 2);

  ctx.textAlign = 'left';
  ctx.font = `800 15px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.fillText(lm.name, mx + 68, my + 27);
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#67e8f9';
  ctx.fillText(lm.subtitle, mx + 68, my + 45);

  const cx = mx + mw - 42;
  const cy = my + 12;
  const lmClosePy = draw3DButton(ctx, cx, cy, 28, 28, {
    radius: 9,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#0b0d14',
    lipDepth: 2,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', cx + 14, lmClosePy + 14, 14, '#ffffff', 2.4);
  hits.add(cx - 4, cy - 4, 36, 38, () => {
    hs.inspectLandmark = null;
  });

  ctx.fillStyle = 'rgba(51, 65, 85, 0.8)';
  ctx.fillRect(mx + 16, my + 68, mw - 32, 1);

  ctx.font = `500 11.5px ${FONT_STACK}`;
  const descLines = wrapLines(ctx, lm.description, mw - 52);
  const descH = Math.max(48, descLines.length * 17 + 16);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(mx + 16, my + 78, mw - 32, descH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  descLines.forEach((ln, li) => ctx.fillText(ln, mx + 26, my + 92 + li * 17));

  const infoY = my + 78 + descH + 10;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(mx + 16, infoY, mw - 32, 52, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = `600 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('特色玩法', mx + 26, infoY + 17);
  ctx.fillText('战力产出', mx + 26, infoY + 37);
  ctx.textAlign = 'right';
  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText(lm.futureGameplay, mx + mw - 26, infoY + 17, mw - 108);
  ctx.fillStyle = '#fde68a';
  ctx.fillText(lm.previewRewards, mx + mw - 26, infoY + 37, mw - 108);

  const btnY = my + mh - 48;
  const py = draw3DButton(ctx, mx + 16, btnY, mw - 32, 36, {
    radius: 12,
    topColor: '#64748b',
    bottomColor: '#334155',
    borderColor: '#0b0d14',
    borderWidth: 2.2,
    lipColor: '#0b0d14',
    lipDepth: 3,
    gloss: false,
  });
  drawOutlinedText(ctx, `暂未开放 · ${lmInfo.lockHint}`, mx + mw / 2, py + 18.5, {
    font: `800 12.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#0f172a',
    lineWidth: 2.8,
  });
  hits.add(mx + 16, btnY, mw - 32, 39, () => {
    hs.inspectLandmark = null;
  });
}

function renderMineActivityModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const guideStep =
    typeof hs.mineGuideStep === 'number' && hs.mineGuideStep >= 0 ? hs.mineGuideStep : null;
  const clears = save.mineActivityClears || 0;
  const deepest = save.mineDeepestFloor || 0;
  const minePoints = save.minePoints || 0;
  const toolLevels = save.mineToolLevels || { drill: 1, lamp: 1, radar: 1 };
  const classId = save.activeHeroClass || 'gun';
  const heroLv = (save.heroCharacterLevels && save.heroCharacterLevels[classId]) || 1;
  const heroBt = (save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[classId]) || 0;
  const teamLoadout = getHeroActiveLoadout(save);
  const teamPower = getHeroCombatStats(
    classId,
    heroLv,
    heroBt,
    teamLoadout,
    save.heroLevels || {},
    save.weaponBreakthroughs || {},
    save
  ).combatPower;
  const activeTab = guideStep !== null ? 'explore' : hs.mineModalTab || 'explore';
  const selectedId = hs.mineSelectedTierId || save.mineActivitySelectedTier || 1;
  const selectedTier =
    MINE_ACTIVITY_TIERS.find((t) => t.id === selectedId) || MINE_ACTIVITY_TIERS[0];

  const bannerImg = getImage(GAME_IMAGES.mineModalBanner);
  if (!bannerImg) preloadAsset(GAME_IMAGES.mineModalBanner);
  const altarImg = getImage(GAME_IMAGES.mineRelicAltar);
  if (!altarImg) preloadAsset(GAME_IMAGES.mineRelicAltar);

  hits.pans.length = 0;
  ctx.fillStyle = 'rgba(20, 12, 8, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    if (guideStep === null) hs.inspectLandmark = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 366, 544, {
    minMarginX: 12,
    minTop,
    maxBot,
  });
  const quota = getDailyMineQuotaStatus(save, lobby.todayKey || getTodayKey());
  hits.add(mx, my, mw, mh, () => {});

  // Warm parchment frame
  ctx.fillStyle = 'rgba(43, 24, 12, 0.58)';
  ctx.beginPath();
  ctx.roundRect(mx, my + 6, mw, mh, 20);
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.strokeStyle = '#5c3618';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 18);
  ctx.fill();
  ctx.stroke();

  const bx = mx + 14;
  const bw = mw - 28;
  let by = my + 12;

  // Illustrated Mine Entrance Banner Header
  const headH = 82;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, headH, 13);
  ctx.clip();
  if (bannerImg) {
    drawCoverImage(ctx, bannerImg, bx, by, bw, headH, 1.04);
    const scrim = ctx.createLinearGradient(bx, by, bx + bw, by);
    scrim.addColorStop(0, 'rgba(20, 12, 8, 0.88)');
    scrim.addColorStop(0.62, 'rgba(20, 12, 8, 0.45)');
    scrim.addColorStop(1, 'rgba(20, 12, 8, 0.62)');
    ctx.fillStyle = scrim;
    ctx.fillRect(bx, by, bw, headH);
  } else {
    ctx.fillStyle = makeLinearGradient(ctx, bx, by, bx, by + headH, [
      [0, '#4a2b13'],
      [1, '#2b180c'],
    ]);
    ctx.fillRect(bx, by, bw, headH);
  }
  ctx.restore();

  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, headH, 13);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 10px ${FONT_STACK}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('地脉掘进 · 自动迎战地下怪物 · 圣物奇遇', bx + 12, by + 22, bw - 56);

  drawOutlinedText(ctx, '废弃矿洞 · 深脉探险', bx + 12, by + 44, {
    font: `900 16.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#1c1008',
    lineWidth: 3.2,
    align: 'left',
    maxWidth: bw - 56,
  });

  // Unboxed clean typographic metadata
  ctx.font = `700 10px ${FONT_NUM}`;
  ctx.fillStyle = '#fed7aa';
  ctx.fillText(
    `最深 B${deepest}F  ·  战力 ${teamPower}  ·  ${quota.pickaxe.name} 今日 ${quota.remaining}/${quota.limit} 次`,
    bx + 12,
    by + 68,
    bw - 24
  );

  const closeX = bx + bw - 34;
  const closeY = by + 8;
  const closePy = draw3DButton(ctx, closeX, closeY, 26, 26, {
    radius: 8,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#3b1e0a',
    borderWidth: 1.8,
    lipColor: '#3b1e0a',
    lipDepth: 2,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', closeX + 13, closePy + 13, 12, '#ffffff', 2.4);
  if (guideStep === null) {
    hits.add(closeX - 4, closeY - 4, 34, 34, () => {
      soundFX.playClick();
      hs.inspectLandmark = null;
    });
  }
  by += headH + 8;

  // Segmented Control Tabs: 晶脉探险 | 工具工坊
  const tabH = 32;
  ctx.fillStyle = '#ebd6b8';
  ctx.strokeStyle = '#d1b38a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, tabH, 10);
  ctx.fill();
  ctx.stroke();

  const segPad = 3;
  const segW = (bw - segPad * 3) / 2;
  const tabs = [
    { id: 'explore', label: '晶脉探险', icon: 'compass' },
    { id: 'workshop', label: `工具工坊 · ${minePoints}点`, icon: 'hammer' },
  ];
  tabs.forEach((t, ti) => {
    const tx = bx + segPad + ti * (segW + segPad);
    const ty = by + segPad;
    const th = tabH - segPad * 2;
    const isAct = activeTab === t.id;
    if (isAct) {
      ctx.fillStyle = '#4a2b13';
      ctx.beginPath();
      ctx.roundRect(tx, ty, segW, th, 8);
      ctx.fill();
    }
    drawVectorIcon(ctx, t.icon, tx + 18, ty + th / 2, 13, isAct ? '#fde047' : '#7c4d25', 2);
    ctx.font = `800 11.5px ${FONT_STACK}`;
    ctx.fillStyle = isAct ? '#fef3c7' : '#5c3618';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + 30, ty + th / 2 + 0.5, segW - 34);

    if (guideStep === null) {
      hits.add(tx, by, segW, tabH, () => {
        soundFX.playClick();
        hs.mineModalTab = t.id;
      });
    }
  });
  by += tabH + 8;

  // Material Inventory Strip
  const invBox = { x: bx, y: by, w: bw, h: 36 };
  ctx.fillStyle = '#faeed6';
  ctx.strokeStyle = '#dfc39b';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(invBox.x, invBox.y, invBox.w, invBox.h, 10);
  ctx.fill();
  ctx.stroke();

  const matSlotW = (bw - 12) / 4;
  MATERIAL_TIER_ORDER.forEach((tier, i) => {
    const sx = bx + 6 + i * matSlotW;
    const count = (save.materials && save.materials[tier]) || 0;
    const cfg = MATERIAL_TIERS[tier];
    drawMaterialIcon(ctx, tier, sx + 14, by + 18, 20);
    ctx.font = `800 9.8px ${FONT_STACK}`;
    ctx.fillStyle = '#5c3618';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.shortName, sx + 26, by + 12, matSlotW - 28);
    ctx.font = `900 11px ${FONT_NUM}`;
    ctx.fillStyle = '#c2410c';
    ctx.fillText(`×${count}`, sx + 26, by + 25.5);
  });
  by += invBox.h + 8;

  const ctaY = my + mh - 54;
  const ctaH = 42;
  const curGems = Number.isFinite(Number(save.gems)) ? Number(save.gems) : 0;
  const canAffordMineCost =
    quota.staminaCost > 0 ? (save.stamina || 0) >= quota.staminaCost : curGems >= quota.gemCost;
  const canLaunchMine = canAffordMineCost && quota.canEnter;
  const drawLaunchBtn = () => {
    const py = draw3DButton(ctx, bx, ctaY, bw, ctaH, {
      radius: 13,
      topColor: !canLaunchMine ? '#fbbf24' : quota.gemCost > 0 ? '#a78bfa' : '#4ade80',
      bottomColor: !canLaunchMine ? '#d97706' : quota.gemCost > 0 ? '#6d28d9' : '#16a34a',
      borderColor: '#3b1e0a',
      borderWidth: 2.4,
      lipColor: '#3b1e0a',
      lipDepth: 3.5,
      gloss: true,
    });
    const ctaText = !quota.canEnter
      ? `今日采掘已达上限 (${quota.used}/${quota.limit}) · 明日再来`
      : quota.gemCost > 0
        ? `消耗 ${quota.gemCost} 钻石 · 深入「${selectedTier.name}」（余${quota.remaining}/${quota.limit}）`
        : `消耗 ${quota.staminaCost} 体力 · 深入「${selectedTier.name}」（余${quota.remaining}/${quota.limit}）`;
    drawResourceIcon(ctx, quota.gemCost > 0 ? 'gem' : 'meat', bx + 24, py + ctaH / 2, 19);
    drawOutlinedText(ctx, ctaText, bx + bw / 2 + 8, py + ctaH / 2 + 0.5, {
      font: `800 12px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: !canLaunchMine ? '#78350f' : quota.gemCost > 0 ? '#4c1d95' : '#14532d',
      lineWidth: 2.8,
      maxWidth: bw - 44,
    });
    hits.add(bx, ctaY, bw, ctaH + 4, () => {
      lobby.handleStartMineActivity(selectedTier.id);
    });
  };

  let listRect = { x: bx, y: by, w: bw, h: 0 };
  let cardH = 68;

  if (activeTab === 'explore') {
    const ctaAreaH = 60;
    const availCardH = my + mh - 12 - ctaAreaH - by;
    const cardGap = 6;
    cardH = Math.max(62, Math.min(76, Math.floor((availCardH - cardGap * 2) / 3)));

    MINE_ACTIVITY_TIERS.forEach((tier, tIdx) => {
      const cy = by + tIdx * (cardH + cardGap);
      const reqDeep = tier.unlockDeepestFloor || 0;
      const unlocked = clears >= tier.unlockClears || (reqDeep > 0 && deepest >= reqDeep);
      const isSelected = selectedTier.id === tier.id;

      ctx.fillStyle = !unlocked ? '#e7d7bd' : isSelected ? '#fffdf7' : '#f7ead3';
      ctx.strokeStyle = !unlocked ? '#bfa582' : isSelected ? '#d97706' : '#d4b488';
      ctx.lineWidth = isSelected ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, cardH, 12);
      ctx.fill();
      ctx.stroke();

      // Title row (clean hierarchy, no left accent stripe)
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 13px ${FONT_STACK}`;
      ctx.fillStyle = unlocked ? '#2b180c' : '#785a3a';
      ctx.fillText(tier.name, bx + 12, cy + 19);

      if (!unlocked) {
        ctx.font = `800 9.5px ${FONT_STACK}`;
        ctx.fillStyle = '#9a3412';
        ctx.textAlign = 'right';
        const lockLabel =
          reqDeep > 0
            ? `潜至 B${reqDeep}F 或撤离 ${tier.unlockClears} 次解锁`
            : `探索 ${tier.unlockClears} 次解锁`;
        ctx.fillText(lockLabel, bx + bw - 10, cy + 18.5);
      } else {
        // Right stamina cost indicator (clean inline meter)
        drawResourceIcon(ctx, 'meat', bx + bw - 54, cy + 15, 13);
        ctx.font = `900 10.5px ${FONT_NUM}`;
        ctx.fillStyle = isSelected ? '#b45309' : '#7c4d25';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`-${tier.staminaCost} 体力`, bx + bw - 10, cy + 15.5);
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `600 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#7c4d25';
      ctx.fillText(`${tier.subtitle} · 推荐战力 ${tier.recommendedPower}`, bx + 12, cy + 33, bw - 22);

      // Material drop strip (clean inline icon + count pairs)
      let chipX = bx + 12;
      const chipY = cy + cardH - 14;
      MATERIAL_TIER_ORDER.forEach((mTier) => {
        const baseAmt = tier.guaranteedMaterials[mTier] || 0;
        const hasRandom = tier.dropPool.some((d) => d.tier === mTier);
        if (!baseAmt && !hasRandom) return;
        const amtLabel = baseAmt > 0 ? `${baseAmt}+` : '概率';
        drawMaterialIcon(ctx, mTier, chipX + 7, chipY, 15);
        ctx.font = `800 9.5px ${FONT_NUM}`;
        ctx.fillStyle = '#3b1e0a';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(amtLabel, chipX + 16, chipY + 0.5);
        chipX += Math.round(18 + ctx.measureText(amtLabel).width + 10);
      });

      const coinLabel = `+${tier.rewardCoins}`;
      if (chipX + 46 <= bx + bw - 8) {
        drawResourceIcon(ctx, 'coin', chipX + 7, chipY, 14);
        ctx.font = `800 9.5px ${FONT_NUM}`;
        ctx.fillStyle = '#b45309';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(coinLabel, chipX + 16, chipY + 0.5);
      }

      if (guideStep === null) {
        hits.add(bx, cy, bw, cardH, () => lobby.handleSelectMineTier(tier.id));
      }
    });
    listRect.h = MINE_ACTIVITY_TIERS.length * (cardH + cardGap) - cardGap;
    drawLaunchBtn();
  } else {
    // 工具工坊 Tab：顶部主力矿具 Boss 核心升阶卡 + 3 件勘探点工具 + 圣物池
    const nextPick = getNextPickaxeTierConfig(quota.pickaxe.tier);
    const pickCardH = 78;
    const pickGap = 7;
    const cores = save.mineBossCores || {};
    const hasCore = nextPick && nextPick.unlockBossCoreId ? (cores[nextPick.unlockBossCoreId] || 0) >= 1 : true;
    const matTier = (nextPick && nextPick.upgradeMatTier) || 'green';
    const matAmt = (nextPick && nextPick.upgradeMatAmount) || 0;
    const haveMat = (save.materials && save.materials[matTier]) || 0;
    const ptsNeed = (nextPick && nextPick.upgradePoints) || 0;
    const canUpgradePick = Boolean(
      nextPick && hasCore && haveMat >= matAmt && minePoints >= ptsNeed
    );

    ctx.fillStyle = '#fff9ec';
    ctx.strokeStyle = quota.pickaxe.accentColor;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, pickCardH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3b1e0a';
    ctx.strokeStyle = quota.pickaxe.accentColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx + 10, by + 10, 40, 40, 10);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'hammer', bx + 30, by + 30, 19, quota.pickaxe.accentColor, 2.2);

    const pBtnW = 86;
    const pTextX = bx + 58;
    const pTextW = bw - 58 - pBtnW - 14;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 12px ${FONT_STACK}`;
    ctx.fillStyle = '#2b180c';
    ctx.fillText(
      `主力矿具：${quota.pickaxe.name} (${quota.pickaxe.tier}/3阶)`,
      pTextX,
      by + 21,
      pTextW
    );
    ctx.font = `700 9.4px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    ctx.fillText(quota.pickaxe.subtitle, pTextX, by + 36, pTextW);

    if (nextPick) {
      const mShort = (MATERIAL_TIERS[matTier] && MATERIAL_TIERS[matTier].shortName) || matTier;
      ctx.font = `700 9px ${FONT_STACK}`;
      ctx.fillStyle = hasCore ? '#0f766e' : '#9a3412';
      const reqStr = `升阶「${nextPick.name}」需 ${nextPick.unlockBossCoreName}${hasCore ? '✓' : `(第${nextPick.unlockBossStage}关)`} · ${mShort}${haveMat}/${matAmt} · ${ptsNeed}点`;
      ctx.fillText(reqStr, bx + 10, by + 68, bw - pBtnW - 22);
    } else {
      ctx.font = `800 9.2px ${FONT_STACK}`;
      ctx.fillStyle = '#7e22ce';
      ctx.fillText('已锻造至终极神阶 · 享每日 8 次配额与全阶晶矿产出', bx + 10, by + 68, bw - pBtnW - 22);
    }

    const pBtnX = bx + bw - pBtnW - 10;
    const pBtnY = by + 18;
    const pBtnPy = draw3DButton(ctx, pBtnX, pBtnY, pBtnW, 38, {
      radius: 10,
      topColor: !nextPick ? '#cbd5e1' : canUpgradePick ? '#4ade80' : '#e5c9a6',
      bottomColor: !nextPick ? '#94a3b8' : canUpgradePick ? '#16a34a' : '#caa67a',
      borderColor: '#3b1e0a',
      borderWidth: 1.8,
      lipColor: '#3b1e0a',
      lipDepth: 2.5,
      gloss: canUpgradePick,
    });
    drawOutlinedText(
      ctx,
      nextPick ? `升阶(${nextPick.dailyLimit}次)` : '已满阶',
      pBtnX + pBtnW / 2,
      pBtnPy + 19,
      {
        font: `800 10.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: !nextPick ? '#475569' : canUpgradePick ? '#14532d' : '#6b4226',
        lineWidth: 2.3,
        maxWidth: pBtnW - 8,
      }
    );
    if (nextPick) {
      hits.add(pBtnX, pBtnY, pBtnW, 41, () => {
        lobby.handleUpgradePickaxeTier();
      });
    }

    const toolsStartY = by + pickCardH + pickGap;
    const toolIconMap = { drill: 'hammer', lamp: 'flame', radar: 'compass' };
    const availH = my + mh - 12 - toolsStartY;
    const relicPreviewH = 48;
    const toolsAreaH = availH - relicPreviewH - 7;
    const toolGap = 6;
    const toolCardH = Math.max(52, Math.floor((toolsAreaH - toolGap * 2) / 3));

    MINE_TOOL_ORDER.forEach((toolId, idx) => {
      const cfg = MINE_TOOLS[toolId];
      const cy = toolsStartY + idx * (toolCardH + toolGap);
      const lv = Math.max(1, toolLevels[toolId] || 1);
      const isMax = lv >= cfg.maxLevel;
      const cost = getMineToolUpgradeCost(toolId, lv);
      const canAfford = !isMax && minePoints >= cost;

      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = '#d4b488';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, toolCardH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#3b1e0a';
      ctx.strokeStyle = cfg.accentColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx + 10, cy + Math.round((toolCardH - 36) / 2), 36, 36, 9);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(
        ctx,
        toolIconMap[toolId] || 'hammer',
        bx + 28,
        cy + toolCardH / 2,
        17,
        cfg.accentColor,
        2.1
      );

      const textX = bx + 54;
      const btnW = 86;
      const maxTextW = bw - 54 - btnW - 14;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 11.5px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.fillText(`${cfg.name}  Lv.${lv}/${cfg.maxLevel}`, textX, cy + 17, maxTextW);

      // Level Progress Bar
      const progW = maxTextW - 4;
      const progY = cy + 21;
      ctx.fillStyle = '#ebd6b8';
      ctx.beginPath();
      ctx.roundRect(textX, progY, progW, 4.5, 2.2);
      ctx.fill();
      ctx.fillStyle = cfg.accentColor;
      ctx.beginPath();
      ctx.roundRect(textX, progY, Math.max(6, progW * (lv / cfg.maxLevel)), 4.5, 2.2);
      ctx.fill();

      ctx.font = `600 9px ${FONT_STACK}`;
      ctx.fillStyle = '#7c4d25';
      const descLines = wrapLines(ctx, cfg.desc, maxTextW).slice(0, 2);
      descLines.forEach((ln, li) => {
        ctx.fillText(ln, textX, cy + 36 + li * 10.5);
      });

      const uBtnX = bx + bw - btnW - 10;
      const uBtnY = cy + Math.round((toolCardH - 32) / 2);
      const uPy = draw3DButton(ctx, uBtnX, uBtnY, btnW, 32, {
        radius: 10,
        topColor: isMax ? '#cbd5e1' : canAfford ? '#38bdf8' : '#e5c9a6',
        bottomColor: isMax ? '#94a3b8' : canAfford ? '#0284c7' : '#caa67a',
        borderColor: '#3b1e0a',
        borderWidth: 1.8,
        lipColor: '#3b1e0a',
        lipDepth: 2.5,
        gloss: canAfford,
      });
      drawOutlinedText(ctx, isMax ? '已满级' : `升级 · ${cost}点`, uBtnX + btnW / 2, uPy + 16, {
        font: `800 10.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: isMax ? '#475569' : canAfford ? '#075985' : '#6b4226',
        lineWidth: 2.3,
        maxWidth: btnW - 8,
      });
      if (!isMax) {
        hits.add(uBtnX, uBtnY, btnW, 35, () => {
          lobby.handleUpgradeMineTool(toolId);
        });
      }
    });

    // Bottom Relic Encyclopedia Strip with Altar Icon
    const relY = toolsStartY + 3 * (toolCardH + toolGap);
    ctx.fillStyle = '#f5e4c8';
    ctx.strokeStyle = '#d4b488';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(bx, relY, bw, relicPreviewH, 11);
    ctx.fill();
    ctx.stroke();

    if (altarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx + 7, relY + 6, 36, 36, 8);
      ctx.clip();
      drawCoverImage(ctx, altarImg, bx + 7, relY + 6, 36, 36, 1.12);
      ctx.restore();
    }
    const rTextX = altarImg ? bx + 50 : bx + 10;
    const rTextW = altarImg ? bw - 60 : bw - 20;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 10px ${FONT_STACK}`;
    ctx.fillStyle = '#5c3618';
    ctx.fillText(`局内奇遇圣物池 · 共 ${MINE_RELICS.length} 种`, rTextX, relY + 16);
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    const relicLine = MINE_RELICS.map((r) => r.name).join(' · ');
    const rLines = wrapLines(ctx, relicLine, rTextW).slice(0, 2);
    rLines.forEach((ln, li) => {
      ctx.fillText(ln, rTextX, relY + 28 + li * 11.5);
    });
  }

  // Interactive UI Walkthrough Overlay (3 steps explaining non-combat excavation, stamina/extract, and launch CTA)
  if (guideStep !== null) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
    ctx.fillRect(0, 0, W, H);

    const pulse = 0.5 + 0.5 * Math.sin(lobby.animTime * 6);
    const drawHighlightBox = (rect) => {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3 + pulse * 1.2;
      ctx.shadowColor = 'rgba(253, 224, 71, 0.85)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 14);
      ctx.stroke();
      ctx.restore();
    };

    if (guideStep === 0 || guideStep === 1) {
      const targetRect =
        guideStep === 0
          ? { x: bx, y: invBox.y, w: bw, h: invBox.h + 8 + Math.min(listRect.h, cardH + 6) }
          : {
              x: bx + bw - 74,
              y: listRect.y + 3,
              w: 68,
              h: 24,
            };
      drawHighlightBox(targetRect);

      const tipW = Math.min(320, W - 28);
      const tipTitle =
        guideStep === 0
          ? '玩法引导 1/3 · 地脉挖宝产出'
          : '玩法引导 2/3 · 配额与矿具升阶';
      const tipBody =
        guideStep === 0
          ? '你将在地下岩层用矿镐逐格掘进；岩壁间暗藏高危地底怪物，踏中便会自动交锋，英雄战力越高胜率越高！'
          : `每日限 ${quota.limit} 次（前 2 次各耗 ${MINE_STAMINA_COST} 体力，后 2 次各耗 20 钻石，当前余 ${quota.remaining}/${quota.limit} 次）。击败大 Boss 掉落晶核即可升阶矿具，解锁高阶矿产！`;

      ctx.font = `700 11.5px ${FONT_STACK}`;
      const tipLines = wrapLines(ctx, tipBody, tipW - 28);
      const tipH = 74 + tipLines.length * 17;
      const tipX = Math.round((W - tipW) / 2);
      const tipY = Math.min(
        H - tipH - 24,
        Math.max(targetRect.y + targetRect.h + 16, my + mh - tipH - 58)
      );

      const advanceTip = () => {
        soundFX.playClick();
        hs.mineGuideStep = guideStep + 1;
      };
      hits.add(0, 0, W, H, advanceTip);

      ctx.save();
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(tipX, tipY, tipW, tipH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.font = `900 12.5px ${FONT_STACK}`;
      ctx.fillStyle = '#9a3412';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(tipTitle, tipX + 14, tipY + 23);

      ctx.font = `700 11.5px ${FONT_STACK}`;
      ctx.fillStyle = '#3b1e0a';
      tipLines.forEach((ln, li) => ctx.fillText(ln, tipX + 14, tipY + 43 + li * 17));

      const nbW = 88;
      const nbH = 26;
      const nbX = tipX + tipW - nbW - 12;
      const nbY = tipY + tipH - 34;
      const nbPy = draw3DButton(ctx, nbX, nbY, nbW, nbH, {
        radius: 9,
        topColor: '#fcd34d',
        bottomColor: '#f59e0b',
        borderColor: '#4a2b13',
        borderWidth: 2,
        lipColor: '#4a2b13',
        lipDepth: 2,
        gloss: true,
      });
      drawOutlinedText(ctx, '下一步', nbX + nbW / 2, nbPy + nbH / 2 + 0.5, {
        font: `800 11.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#78350f',
        lineWidth: 2.4,
      });
      ctx.restore();
    } else {
      hits.add(0, 0, W, H, () => {
        soundFX.playClick();
        lobby.showToast('请点击下方高亮按钮开启首次地脉掘进！');
      });
      drawHighlightBox({ x: bx, y: ctaY, w: bw, h: ctaH });
      drawLaunchBtn();
      drawTutorialGuideArrow(
        ctx,
        bx + bw / 2,
        ctaY - 6,
        '玩法引导 3/3 · 点击消耗体力进入地脉矿洞！',
        lobby.animTime,
        {
          maxW: W,
          bgColor: '#6ee7b7',
          textColor: '#052e16',
        }
      );
    }
  }
}

function renderFeatureUnlockOverlay(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const anim = hs.unlockAnim;
  if (!anim) return;
  const save = lobby.save;
  const meta =
    anim.featureId === 'upgrade'
      ? save.tutorialStep === 'HOMELAND_2'
        ? {
            title: '强化入口',
            subtitle: '英雄装配与武器强化开放',
            npcId:
              (save.unlockedNpcs && save.unlockedNpcs[save.unlockedNpcs.length - 1]) ||
              'npc_forager',
          }
        : {
            title: '上阵武器',
            subtitle: '武器店修复完毕 · 强化子弹开放',
            npcId: (save.unlockedNpcs && save.unlockedNpcs[0]) || 'npc_scout',
          }
      : FEATURE_UNLOCK_CONFIGS[anim.featureId];
  if (!meta) return;

  if (anim.phase === 'POPUP') {
    // Transparent scrim without card panel or button; auto-flies to HUD after 1.05s
    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const centerY = Math.round(H * 0.46);
    const tileCenterY = centerY - 12;

    // Warm radial golden halo
    ctx.save();
    const rg = ctx.createRadialGradient(W / 2, tileCenterY, 12, W / 2, tileCenterY, 130);
    rg.addColorStop(0, 'rgba(253, 224, 71, 0.38)');
    rg.addColorStop(0.55, 'rgba(251, 191, 36, 0.12)');
    rg.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(W / 2, tileCenterY, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawOutlinedText(ctx, '解锁新功能', W / 2, tileCenterY - 62, {
      font: `800 13px ${FONT_STACK}`,
      fill: '#fde68a',
      stroke: '#0b0d14',
      lineWidth: 3,
    });

    const floatY = Math.sin(lobby.animTime * 4) * 3;
    const boxSize = 86;
    const bx = W / 2 - boxSize / 2;
    const by = tileCenterY - boxSize / 2 + floatY;
    ctx.save();
    ctx.shadowColor = 'rgba(251, 191, 36, 0.75)';
    ctx.shadowBlur = 24;
    draw3DButton(ctx, bx, by, boxSize, boxSize, {
      radius: 22,
      topColor: '#fcd34d',
      midColor: '#fbbf24',
      bottomColor: '#f97316',
      borderColor: '#3b1e0a',
      borderWidth: 3,
      lipColor: '#78350f',
      lipDepth: 5,
    });
    ctx.restore();
    drawFeatureHudIcon(ctx, anim.featureId, W / 2, by + boxSize / 2, 42, '#ffffff');

    // Overlapping cream NPC badge at bottom-right
    const npcBx = W / 2 + boxSize / 2 + 4;
    const npcBy = by + boxSize - 6;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(npcBx - 22, npcBy - 22, 44, 44, 13);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawNpcHeadIcon(ctx, meta.npcId, npcBx, npcBy, 36);

    drawOutlinedText(ctx, meta.title, W / 2, by + boxSize + 30, {
      font: `800 24px ${FONT_STACK}`,
      fill: '#fcd34d',
      stroke: '#0b0d14',
      lineWidth: 4,
    });
    drawOutlinedText(ctx, meta.subtitle, W / 2, by + boxSize + 54, {
      font: `800 12px ${FONT_STACK}`,
      fill: '#a5f3fc',
      stroke: '#020617',
      lineWidth: 2.8,
    });
    return;
  }

  // Phase: FLYING -> flies directly to HUD icon coordinates and vanishes into it
  const anchor = (hs.hudAnchors && hs.hudAnchors[anim.featureId]) || null;
  const targetX = anchor ? anchor.x : Number.isFinite(anim.targetX) ? anim.targetX : W / 2;
  const targetY = anchor ? anchor.y : Number.isFinite(anim.targetY) ? anim.targetY : 80;
  const tRaw = Math.min(1, anim.elapsed / 0.54);
  const easeOut = 1 - Math.pow(1 - tRaw, 3);
  const cx = W / 2 + (targetX - W / 2) * easeOut;
  const cy = H / 2 + (targetY - H / 2) * easeOut;
  const scale = 1.25 + (0.26 - 1.25) * easeOut;
  const alpha = Math.max(0.05, 1 - Math.max(0, (tRaw - 0.12) / 0.88) * 0.92);
  const box = 64;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(251, 191, 36, 0.9)';
  ctx.shadowBlur = 24;
  draw3DButton(ctx, -box / 2, -box / 2, box, box, {
    radius: 16,
    topColor: '#fcd34d',
    midColor: '#fbbf24',
    bottomColor: '#f97316',
    borderColor: '#3b1e0a',
    borderWidth: 3,
    lipColor: null,
    lipDepth: 0,
  });
  drawFeatureHudIcon(ctx, anim.featureId, 0, 0, 32, '#ffffff');
  ctx.restore();
}

function renderComicDialogueBubbleCard(ctx, W, H, hits, opts) {
  const {
    hs,
    topPillText,
    isPlayerBeat,
    speakerName,
    playerStarterId,
    heroClassId,
    npcId,
    text,
    progressLabel,
    btnLabel,
    isActionBtnGreen,
    safeBottom,
    scrimAlpha = 0.36,
    onAdvance,
  } = opts;

  const dialogueKey = `${isPlayerBeat ? 'player' : 'npc'}::${speakerName || ''}::${progressLabel || ''}::${text || ''}`;
  let tw = null;
  if (hs) {
    hs._dialogueRenderedThisFrame = true;
    if (!hs.dialogueTypewriter || hs.dialogueTypewriter.key !== dialogueKey) {
      hs.dialogueTypewriter = createTypewriterState(dialogueKey, text || '', false);
      hs.dialogueTypewriter.role = isPlayerBeat ? 'hero' : 'npc';
    }
    tw = hs.dialogueTypewriter;
  }

  // 对话期间像聚光灯一样锁住底层交互：清掉地图拖动命中（pan 是独立命中列表，
  // 全屏点击拦截挡不住拖动），并让点击对话框外的任意位置也能推进对话。
  hits.pans.length = 0;
  const advanceDialogue = () => {
    if (tw && !tw.completed) {
      completeTypewriter(tw);
      soundFX.playClick();
      return;
    }
    if (onAdvance) onAdvance();
  };
  hits.add(0, 0, W, H, advanceDialogue);
  ctx.fillStyle = `rgba(2, 6, 23, ${scrimAlpha})`;
  ctx.fillRect(0, 0, W, H);

  if (topPillText) {
    ctx.save();
    ctx.font = `800 11.5px ${FONT_STACK}`;
    const pillW = Math.min(W - 28, Math.round(ctx.measureText(topPillText).width + 28));
    const pillX = Math.round((W - pillW) / 2);
    const pillY = Math.round(H * 0.14);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(59, 30, 10, 0.92)';
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(topPillText, W / 2, pillY + 14.5, pillW - 16);
    ctx.restore();
  }

  const cardW = Math.min(392, W - 20);
  const avatarW = 64;
  const gap = 10;
  const bubbleW = cardW - avatarW - gap;
  const lineText = `「${text}」`;
  ctx.font = `800 12.5px ${FONT_STACK}`;
  const lines = wrapLines(ctx, lineText, bubbleW - 28);
  const bubbleH = Math.max(92, lines.length * 19 + 58);

  const groupX = Math.round((W - cardW) / 2);
  const bottomY = Math.round(H - safeBottom - 128);
  const bubbleY = bottomY - bubbleH;

  const avX = isPlayerBeat ? groupX + cardW - avatarW : groupX;
  const avY = bottomY - 82;
  const bubbleX = isPlayerBeat ? groupX : groupX + avatarW + gap;

  // Portrait Box
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = makeLinearGradient(
    ctx,
    avX,
    avY,
    avX,
    avY + avatarW,
    isPlayerBeat
      ? [
          [0, '#bae6fd'],
          [1, '#67e8f9'],
        ]
      : [
          [0, '#fef3c7'],
          [1, '#fde68a'],
        ]
  );
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(avX, avY, avatarW, avatarW, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (isPlayerBeat) {
    // 与 H5 HeroClassHeadAvatar 一致：优先当前上阵职业头像，加载失败回退默认英雄头像
    const classAvatar = heroClassId ? getHeroClassAvatarImage(heroClassId) : null;
    if (classAvatar) {
      ctx.drawImage(classAvatar, avX + avatarW / 2 - 28, avY + avatarW / 2 - 28, 56, 56);
    } else {
      drawHeroIcon(ctx, playerStarterId, avX + avatarW / 2, avY + avatarW / 2, 48);
    }
  } else {
    drawNpcHeadIcon(ctx, npcId, avX + avatarW / 2, avY + avatarW / 2, 52);
  }

  // Name badge pill
  ctx.fillStyle = isPlayerBeat ? '#0369a1' : '#3b1e0a';
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(avX + 2, avY + avatarW + 4, avatarW - 4, 16, 8);
  ctx.fill();
  ctx.stroke();
  ctx.font = `800 9.5px ${FONT_STACK}`;
  ctx.fillStyle = isPlayerBeat ? '#ffffff' : '#fde047';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(speakerName, avX + avatarW / 2, avY + avatarW + 12.2, avatarW - 10);

  // Comic Speech Bubble Body
  const bubbleBg = isPlayerBeat ? '#e0f2fe' : '#fffbeb';
  const bubbleTextColor = isPlayerBeat ? '#0c4a6e' : '#3b1e0a';
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = bubbleBg;
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 20);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pointer tail triangle
  const tailY = bottomY - 30;
  ctx.save();
  ctx.fillStyle = bubbleBg;
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (isPlayerBeat) {
    ctx.moveTo(bubbleX + bubbleW - 1, tailY - 7);
    ctx.lineTo(bubbleX + bubbleW + 9, tailY);
    ctx.lineTo(bubbleX + bubbleW - 1, tailY + 7);
  } else {
    ctx.moveTo(bubbleX + 1, tailY - 7);
    ctx.lineTo(bubbleX - 9, tailY);
    ctx.lineTo(bubbleX + 1, tailY + 7);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Dialogue Lines (typewriter reveal within pre-wrapped full bubble height)
  const visibleLines =
    tw && !tw.completed
      ? sliceQuotedWrappedLines(lines, tw.revealedCount, tw.chars.length)
      : lines;

  ctx.font = `800 12.5px ${FONT_STACK}`;
  ctx.fillStyle = bubbleTextColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  visibleLines.forEach((ln, li) => {
    ctx.fillText(ln, bubbleX + 14, bubbleY + 13 + li * 19);
  });

  if (tw && !tw.completed && visibleLines.length > 0 && ((hs && hs.simClockMs) || 0) % 480 < 260) {
    const lastIdx = visibleLines.length - 1;
    const caretX = bubbleX + 14 + ctx.measureText(visibleLines[lastIdx]).width + 1.5;
    const caretY = bubbleY + 13 + lastIdx * 19 + 1;
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = bubbleTextColor;
    ctx.fillRect(Math.min(bubbleX + bubbleW - 14, caretX), caretY, 2, 12.5);
    ctx.restore();
  }

  // Footer: Step indicator + Action button
  ctx.font = `700 10px ${FONT_STACK}`;
  ctx.fillStyle = isPlayerBeat ? 'rgba(12, 74, 110, 0.65)' : 'rgba(59, 30, 10, 0.6)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(progressLabel, bubbleX + 14, bottomY - 22);

  ctx.font = `800 12px ${FONT_STACK}`;
  const btnW = Math.min(bubbleW - 92, Math.max(92, Math.round(ctx.measureText(btnLabel).width + 26)));
  const btnH = 28;
  const btnX = bubbleX + bubbleW - 12 - btnW;
  const btnY = bottomY - 36;

  const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
    radius: 10,
    topColor: isActionBtnGreen ? '#4ade80' : '#fcd34d',
    bottomColor: isActionBtnGreen ? '#16a34a' : '#f59e0b',
    borderColor: '#4a2b13',
    borderWidth: 2,
    lipColor: '#4a2b13',
    lipDepth: 2.5,
    gloss: true,
  });
  drawOutlinedText(ctx, btnLabel, btnX + btnW / 2, py + btnH / 2 + 0.5, {
    font: `800 11.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: isActionBtnGreen ? '#14532d' : '#78350f',
    lineWidth: 2.5,
    maxWidth: btnW - 10,
  });

  // 点气泡仍走同一套推进逻辑（打字中先补完，完成则进入下一步）
  hits.add(bubbleX, bubbleY, bubbleW, bubbleH, advanceDialogue);
}

function renderHomelandTutorialBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const hs = lobby.homelandState;
  const phase = save.tutorialStep;
  const isH1 = phase === 'HOMELAND_1';
  const isH2 = phase === 'HOMELAND_2';
  const unlockedNpcs = save.unlockedNpcs || [];
  const primaryNpc = isH1
    ? unlockedNpcs[0] || 'npc_scout'
    : isH2
      ? unlockedNpcs[unlockedNpcs.length - 1] || 'npc_forager'
      : unlockedNpcs[0] || 'npc_scout';
  const speakerCfg = NPCS[primaryNpc] || NPCS.npc_scout;
  // 与 H5 一致：玩家头像用「救下该 NPC 的英雄职业」，回退当前职业，再回退 gun
  const rescuingHeroClass =
    (save.npcRescuedByHero && save.npcRescuedByHero[primaryNpc]) ||
    save.activeHeroClass ||
    'gun';
  const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;
  const playerStarterId = save.equippedSlots && save.equippedSlots[0]
      ? save.equippedSlots[0]
      : getHeroDefaultWeapon(rescuingHeroClass);
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const dialogueBeats = isH1
    ? [
        {
          speaker: 'npc',
          text: '恩人！终于平安回到小镇了……刚刚森林里的虫群差点把我吓坏了！以后我会在哨塔和石道上帮您盯着家园，产出金币和资源等您回来拿！',
          btnLabel: '点击继续',
        },
        {
          speaker: 'player',
          text: '大家都平平安安就好！前面镇里肯定还有乡亲被困着，我这就整顿装备再出发！',
          btnLabel: '点击继续',
        },
        {
          speaker: 'npc',
          text: '那请您务必带上这件谢礼！我把藏在哨塔暗格里的「红线银针」和新攒的金币整理好了，请恩人收下！',
          btnLabel: '打开谢礼',
        },
        {
          speaker: 'npc',
          text: '这枚银针能连环穿透一整排怪物！有它上阵助战，第 2 关一定顺风顺水，快出发救回更多伙伴吧！',
          btnLabel: '结束对话',
        },
      ]
    : isH2
      ? [
          {
            speaker: 'npc',
            text: '风车街口又听见乡亲的笑声啦！大家已经把街边的摊位和炉灶点亮了，都会乖乖替英雄攒补给呢！',
            btnLabel: '点击继续',
          },
          {
            speaker: 'player',
            text: '太好了！听说前面第 3 关出现了一个身披重甲的怪头领，我得抓紧整备迎战！',
            btnLabel: '点击继续',
          },
          {
            speaker: 'npc',
            text: '您快等等！这是大伙凑出来的压箱底谢礼——「霸王烤肠」和巡逻攒下的金币，赶紧收好！',
            btnLabel: '打开谢礼',
          },
          {
            speaker: 'npc',
            text: '烤肠飞弹自带穿刺与易伤叠加效果，打中越多伤害越高！我已经为您开放地图上的「武装工坊」，快把「香肠」装进空槽位吧！',
            btnLabel: '去装备香肠',
          },
        ]
      : [
          {
            speaker: 'npc',
            text: '太棒了！您竟然正面击溃了第 3 关的重甲头领，还平安带回了被困的乡亲，大家都在为您欢呼呢！',
            btnLabel: '点击继续',
          },
          {
            speaker: 'player',
            text: '多亏了大伙帮忙备齐的新武器！不过前面第 4 关一定还有更棘手的怪物，英雄火力还得继续提升才行！',
            btnLabel: '点击继续',
          },
          {
            speaker: 'npc',
            text: '正好！趁您出战的这段时间，我已经把之前破损的武器店修好了，现在可以帮您强化武器啦！还从工坊翻出了强化碎片与金币，快收下吧！',
            btnLabel: '收下强化补给',
          },
          {
            speaker: 'npc',
            text: '武装工坊和强化台都已经修缮完毕啦！快点开地图上的「武装工坊」按钮，先强化一下火力再去迎战第 4 关吧！',
            btnLabel: '去强化武器！',
          },
        ];

  const stepIdx = Math.max(0, Math.min(dialogueBeats.length - 1, hs.tutorialBubbleStep || 0));
  const beat = dialogueBeats[stepIdx];
  const isPlayerBeat = beat.speaker === 'player';

  const handleAdvance = () => {
    if (stepIdx === 0 || stepIdx === 1) {
      soundFX.playClick();
      const nextStep = stepIdx + 1;
      hs.tutorialBubbleStep = nextStep;
      lobby.handleTutorialSubStepChange(nextStep);
      return;
    }
    if (stepIdx === 2) {
      soundFX.playChestUnlock();
      hs.awaitingTutorialReward = true;
      lobby.handleTriggerTutorialRewardShowcase(phase, () => {
        hs.awaitingTutorialReward = false;
        if (phase === 'HOMELAND_2') {
          soundFX.playChestUnlock();
          hs.featureCutscene = {
            featureId: 'upgrade',
            stage: 'PAN_TO_HUB',
            bubbleIdx: 0,
            elapsed: 0,
            arrived: false,
            skipPreBubble: true,
            npcId: (save.unlockedNpcs && save.unlockedNpcs[0]) || 'npc_tinker',
          };
          return;
        }
        hs.tutorialBubbleStep = 3;
        lobby.handleTutorialSubStepChange(3);
      });
      return;
    }
    if (phase === 'HOMELAND_1') soundFX.playClick();
    else soundFX.playChestUnlock();
    lobby.handleTutorialHomelandAction(phase);
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    hs,
    isPlayerBeat,
    speakerName: isPlayerBeat ? rescuingHeroCfg.name : speakerCfg.name,
    playerStarterId,
    heroClassId: rescuingHeroClass,
    npcId: primaryNpc,
    text: beat.text,
    progressLabel: `${stepIdx + 1} / ${dialogueBeats.length}`,
    btnLabel: beat.btnLabel,
    isActionBtnGreen: stepIdx >= 2,
    safeBottom,
    scrimAlpha: 0.35,
    onAdvance: handleAdvance,
  });
}

function renderFeatureCutsceneBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const hs = lobby.homelandState;
  const fc = hs.featureCutscene;
  if (!fc) return;
  const fid = fc.featureId;
  const npcIdForFeature =
    fid === 'upgrade'
      ? (save.unlockedNpcs && save.unlockedNpcs[0]) || 'npc_scout'
      : (FEATURE_UNLOCK_CONFIGS[fid] && FEATURE_UNLOCK_CONFIGS[fid].npcId) || 'npc_scout';
  const npcCfg = NPCS[npcIdForFeature] || NPCS.npc_scout;
  const rescuingHeroClass =
    (save.npcRescuedByHero && save.npcRescuedByHero[npcIdForFeature]) ||
    save.activeHeroClass ||
    'gun';
  const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;
  const playerStarterId = save.equippedSlots && save.equippedSlots[0]
      ? save.equippedSlots[0]
      : getHeroDefaultWeapon(rescuingHeroClass);
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const FEATURE_SCRIPTS = {
    upgrade: {
      pre: [
        {
          speaker: 'npc',
          text: '趁您出战的这段时间，我已经把之前破损的武器店修好了，现在可以帮您强化武器了！',
        },
      ],
      post: [
        {
          speaker: 'npc',
          text: '「武装工坊」已经在地图上亮起啦！材料全都备齐了，快点开它把武器升一级再去迎战第 4 关吧！',
        },
      ],
      unlockBtn: '点击继续',
      finishBtn: '去强化武器！',
    },
    checkin: {
      pre: [
        {
          speaker: 'npc',
          text: '多亏您把大伙从森林救回营地！我刚清点完医疗站和粮仓，每天都能稳定拨出一份补给呢！',
        },
        {
          speaker: 'player',
          text: '辛苦你啦「雪梨」！有固定补给，后续推关会踏实很多。',
        },
        {
          speaker: 'npc',
          text: '嘻嘻，我把物资都记在了「每日签到」本上，这就帮您挂到签到亭的牌子上！',
        },
      ],
      post: [
        {
          speaker: 'npc',
          text: '诺，「每日签到」按钮已经在签到亭亮起啦！每天点开都能白领金币、钻石和体力，记得常来哦！',
        },
      ],
      unlockBtn: '点击继续',
      finishBtn: '去看看签到礼！',
    },
    shop: {
      pre: [
        {
          speaker: 'npc',
          text: '哇，镇上总算恢复生气了！我一路把抢救出来的宝箱、宝石和货架都擦得亮晶晶的！',
        },
        {
          speaker: 'player',
          text: '太及时了「贝拉」！大家正好急需武器碎片和额外补给呢！',
        },
        {
          speaker: 'npc',
          text: '本姑娘的「珍宝商店」正式开张！我这就把商铺招牌挂起来！',
        },
      ],
      post: [
        {
          speaker: 'npc',
          text: '「珍宝商店」按钮已在集市商铺亮起啦！里面有普通宝箱、史诗宝箱和每日特惠，快去逛逛挑好货吧！',
        },
      ],
      unlockBtn: '点击继续',
      finishBtn: '逛逛珍宝商店！',
    },
  };

  const script = FEATURE_SCRIPTS[fid] || FEATURE_SCRIPTS.checkin;
  const isPre = fc.stage === 'PRE_BUBBLE';
  const list = isPre ? script.pre : script.post;
  const idx = Math.min(fc.bubbleIdx || 0, list.length - 1);
  const beat = list[idx];
  const isLast = idx >= list.length - 1;
  const isPlayerBeat = beat.speaker === 'player';

  const handleAdvance = () => {
    if (!isLast) {
      soundFX.playClick();
      hs.featureCutscene = {
        featureId: fid,
        stage: fc.stage,
        bubbleIdx: idx + 1,
      };
      return;
    }
    if (isPre) {
      soundFX.playChestUnlock();
      hs.featureCutscene = {
        featureId: fid,
        stage: 'UNLOCK_ANIM',
        bubbleIdx: 0,
      };
      hs.unlockAnim = {
        featureId: fid,
        phase: 'POPUP',
        elapsed: 0,
        targetX: null,
        targetY: null,
      };
      return;
    }
    soundFX.playClick();
    hs.featureCutscene = null;
    if (fid === 'upgrade') {
      lobby.handleTutorialHomelandAction('HOMELAND_3_ENCOURAGE');
    } else {
      lobby.handleCompleteFeatureUnlock(fid);
    }
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    hs,
    isPlayerBeat,
    speakerName: isPlayerBeat ? rescuingHeroCfg.name : npcCfg.name,
    playerStarterId,
    heroClassId: rescuingHeroClass,
    npcId: npcIdForFeature,
    text: beat.text,
    progressLabel: `${isPre ? '归乡对话' : '指引说明'} · ${idx + 1}/${list.length}`,
    btnLabel: isLast ? (isPre ? script.unlockBtn : script.finishBtn) : '点击继续',
    isActionBtnGreen: isLast,
    safeBottom,
    scrimAlpha: 0.35,
    onAdvance: handleAdvance,
  });
}

function renderNpcWelcomeCutsceneBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const hs = lobby.homelandState;
  const wc = hs.npcWelcomeCutscene;
  if (!wc) return;
  const npcId = wc.npcId;
  const npcCfg = NPCS[npcId] || NPCS.npc_scout;
  // 战斗结束回家园的欢迎对话：玩家头像用救下该 NPC 的英雄职业
  const rescuingHeroClass =
    (save.npcRescuedByHero && save.npcRescuedByHero[npcId]) ||
    save.activeHeroClass ||
    'gun';
  const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;
  const playerStarterId = save.equippedSlots && save.equippedSlots[0]
      ? save.equippedSlots[0]
      : getHeroDefaultWeapon(rescuingHeroClass);
  const list = NPC_WELCOME_DIALOGUES[npcId] || NPC_WELCOME_DIALOGUES.npc_scout;
  const idx = Math.min(wc.bubbleIdx || 0, list.length - 1);
  const beat = list[idx];
  const isLast = idx >= list.length - 1;
  const isPlayerBeat = beat.speaker === 'player';
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const handleAdvance = () => {
    if (!isLast) {
      soundFX.playClick();
      hs.npcWelcomeCutscene = {
        npcId,
        bubbleIdx: idx + 1,
      };
      return;
    }
    soundFX.playChestUnlock();
    hs.npcWelcomeCutscene = null;
    lobby.handleCompleteNpcWelcome(npcId);
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    hs,
    topPillText: `新伙伴加入家园 · ${npcCfg.name}（${npcCfg.title}）`,
    isPlayerBeat,
    speakerName: isPlayerBeat ? rescuingHeroCfg.name : npcCfg.name,
    playerStarterId,
    heroClassId: rescuingHeroClass,
    npcId,
    text: beat.text,
    progressLabel: `伙伴归乡 · ${idx + 1}/${list.length}`,
    btnLabel: isLast ? '欢迎回家！' : '点击继续',
    isActionBtnGreen: isLast,
    safeBottom,
    scrimAlpha: 0.38,
    onAdvance: handleAdvance,
  });
}

function renderEarlyStageHeroEncourageBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const hs = lobby.homelandState;
  const isStage1 = save.tutorialStep === 'STAGE_1';
  const stageNum = isStage1 ? 1 : 2;
  const activeHeroClassId = save.activeHeroClass || 'gun';
  const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
  const fallbackWeaponId =
    (save.equippedSlots && save.equippedSlots[0]) || getHeroDefaultWeapon(activeHeroClassId);
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const encourageBeats = isStage1
    ? [
        {
          text: '指挥官，别气馁！刚才第 1 关的虫群只是突然袭来打了个措手不及，先回到家园喘口气，我一直都在您身边！',
          btnLabel: '点击继续',
        },
        {
          text: '左右滑动英雄灵活走位，优先把火力集中在怪物最密集的一侧并击碎补给木箱，我们很快就能冲破防线救回村民！',
          btnLabel: '点击继续',
        },
        {
          text: '武器和弹药我已经替您重新校准完毕啦！准备好了就点击「继续闯关」，这次我们一定拿下第 1 关！',
          btnLabel: `继续闯关 · 第 ${stageNum} 关`,
        },
      ]
    : [
        {
          text: '辛苦啦指挥官！第 2 关的怪潮比之前更密集一些，回营地休整片刻调整好状态，我们随时都能再出发！',
          btnLabel: '点击继续',
        },
        {
          text: '别忘了我们现在已有「红线银针」协同开火，它能高速直线穿刺一整排敌军，记得多用英雄正面迎敌！',
          btnLabel: '点击继续',
        },
        {
          text: '「阿木」也在营地后方为我们加油打气呢！点击「继续闯关」，一起突破第 2 关吧！',
          btnLabel: `继续闯关 · 第 ${stageNum} 关`,
        },
      ];

  const idx = Math.min(hs.earlyEncourageBeat || 0, encourageBeats.length - 1);
  const beat = encourageBeats[idx] || encourageBeats[0];
  const isLastBeat = idx >= encourageBeats.length - 1;

  const handleAdvanceEncourage = () => {
    if (!isLastBeat) {
      soundFX.playClick();
      hs.earlyEncourageBeat = Math.min(2, idx + 1);
      return;
    }
    soundFX.playChestUnlock();
    hs.earlyEncourageDismissed = true;
    lobby.handleLaunchGame('normal');
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    hs,
    isPlayerBeat: true,
    speakerName: heroCfg.name,
    playerStarterId: fallbackWeaponId,
    heroClassId: activeHeroClassId,
    npcId: 'npc_scout',
    text: beat.text,
    progressLabel: `${idx + 1} / ${encourageBeats.length}`,
    btnLabel: beat.btnLabel,
    isActionBtnGreen: isLastBeat,
    safeBottom,
    scrimAlpha: 0.42,
    onAdvance: handleAdvanceEncourage,
  });
}


function renderMineIntroDialogueBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const hs = lobby.homelandState;
  const mc = hs.mineIntroCutscene;
  if (!mc) return;

  const npcId = 'npc_tinker';
  const npcCfg = NPCS[npcId] || NPCS.npc_scout;
  const activeHeroClassId = save.activeHeroClass || 'gun';
  const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
  const playerStarterId =
    (save.equippedSlots && save.equippedSlots[0]) || getHeroDefaultWeapon(activeHeroClassId);
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const storyBeats = [
    {
      speaker: 'npc',
      text: '指挥官！第 5 关蜂王领主的重甲太厚了，光靠现有的基础武器还差一口气……怪不得正面强攻吃了亏！',
    },
    {
      speaker: 'player',
      text: '我也感觉到了，现在英雄与武器都卡在突破进阶上，急需大批强化材料提升战力。',
    },
    {
      speaker: 'npc',
      text: '快看我身后这座「废弃矿洞」！刚才炮火震开了古老的晶脉地道，里面层层埋藏着精铁零件、秘银核心与上古矿工圣物！',
    },
    {
      speaker: 'npc',
      text: '进洞后全靠矿镐破岩向地心掘进，暗藏在岩壁中的怪物格外凶险！每次下矿消耗 3 点体力，我刚多烤了 3 份肉补给您，咱们去入口看看！',
    },
  ];

  const idx = Math.min(mc.dialogueIdx || 0, storyBeats.length - 1);
  const beat = storyBeats[idx];
  const isLast = idx >= storyBeats.length - 1;
  const isPlayerBeat = beat.speaker === 'player';

  const handleAdvance = () => {
    if (!isLast) {
      soundFX.playClick();
      mc.dialogueIdx = idx + 1;
      return;
    }
    lobby.handleCompleteMineIntroDialogue();
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    hs,
    topPillText: '新玩法开启 · 废弃矿洞探索',
    isPlayerBeat,
    speakerName: isPlayerBeat ? heroCfg.name : `${npcCfg.name}（${npcCfg.title}）`,
    playerStarterId,
    heroClassId: activeHeroClassId,
    npcId,
    text: beat.text,
    progressLabel: `矿洞探索剧情 · ${idx + 1}/${storyBeats.length}`,
    btnLabel: isLast ? '进入矿洞界面' : '点击继续',
    isActionBtnGreen: isLast,
    safeBottom,
    scrimAlpha: 0.32,
    onAdvance: handleAdvance,
  });
}

function renderRuinsIntroDialogueBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const hs = lobby.homelandState;
  const rc = hs.ruinsIntroCutscene;
  if (!rc) return;

  const unlocked = Array.isArray(save.unlockedNpcs) ? save.unlockedNpcs : [];
  const npcId = unlocked.includes('npc_archaeologist')
    ? 'npc_archaeologist'
    : unlocked.includes('npc_scout')
      ? 'npc_scout'
      : unlocked[0] || 'npc_scout';
  const npcCfg = NPCS[npcId] || NPCS.npc_scout;
  const activeHeroClassId = save.activeHeroClass || 'gun';
  const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
  const playerStarterId =
    (save.equippedSlots && save.equippedSlots[0]) || getHeroDefaultWeapon(activeHeroClassId);
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const storyBeats = [
    {
      speaker: 'npc',
      text: '太好了指挥官！随着第 7 关告捷，营地西南方的「古老祭坛」感应到胜势，封印已经正式苏醒！',
    },
    {
      speaker: 'player',
      text: '那就是传说中的符文遗迹吗？听起来能大幅强化我们全队的战斗力！',
    },
    {
      speaker: 'npc',
      text: '没错！祭坛里能「铸造符文」、在 4×4 石板「连线共鸣」，还能挑战守卫刷碎片。先送您一枚【微光炎印】和锻造材料，快进去体验战力飙升吧！',
    },
  ];

  const idx = Math.min(rc.dialogueIdx || 0, storyBeats.length - 1);
  const beat = storyBeats[idx];
  const isLast = idx >= storyBeats.length - 1;
  const isPlayerBeat = beat.speaker === 'player';

  const handleAdvance = () => {
    if (!isLast) {
      soundFX.playClick();
      rc.dialogueIdx = idx + 1;
      return;
    }
    lobby.handleCompleteAltarIntroDialogue();
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    hs,
    topPillText: '第 7 关解锁 · 古老祭坛开启',
    isPlayerBeat,
    speakerName: isPlayerBeat ? heroCfg.name : `${npcCfg.name}（${npcCfg.title}）`,
    playerStarterId,
    heroClassId: activeHeroClassId,
    npcId,
    text: beat.text,
    progressLabel: `祭坛启蒙 · ${idx + 1}/${storyBeats.length}`,
    btnLabel: isLast ? '前往古老祭坛' : '点击继续',
    isActionBtnGreen: isLast,
    safeBottom,
    scrimAlpha: 0.3,
    onAdvance: handleAdvance,
  });
}

function renderMistIntroDialogueBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const hs = lobby.homelandState;
  const mc = hs.mistIntroCutscene;
  if (!mc) return;

  const unlocked = Array.isArray(save.unlockedNpcs) ? save.unlockedNpcs : [];
  const npcId = mc.npcId || (unlocked.includes('npc_forager') ? 'npc_forager' : 'npc_scout');
  const npcCfg = NPCS[npcId] || NPCS.npc_scout;
  const activeHeroClassId = save.activeHeroClass || 'gun';
  const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
  const playerStarterId =
    (save.equippedSlots && save.equippedSlots[0]) || getHeroDefaultWeapon(activeHeroClassId);
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const storyBeats = [
    {
      speaker: 'npc',
      text: '指挥官！恭喜突破第 10 关！您看营地东北方的石拱门——「迷雾深林」的荧光结界已经正式开启啦！',
    },
    {
      speaker: 'player',
      text: '那片荧光森林看起来神秘极了，里面有什么能帮我们迎战后续强敌的秘宝吗？',
    },
    {
      speaker: 'npc',
      text: '深林里盛产稀有的荧光草药与魔物生态样本！既能熬制强力炼金魔药，还能研习各章克制专精。先送您一份月光叶、耀阳菇和迷雾精华，快进去一探究竟吧！',
    },
  ];

  const idx = Math.min(mc.dialogueIdx || 0, storyBeats.length - 1);
  const beat = storyBeats[idx];
  const isLast = idx >= storyBeats.length - 1;
  const isPlayerBeat = beat.speaker === 'player';

  const handleAdvance = () => {
    if (!isLast) {
      soundFX.playClick();
      mc.dialogueIdx = idx + 1;
      return;
    }
    lobby.handleCompleteMistIntroDialogue();
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    hs,
    topPillText: '第 10 关解锁 · 迷雾深林开启',
    isPlayerBeat,
    speakerName: isPlayerBeat ? heroCfg.name : `${npcCfg.name}（${npcCfg.title}）`,
    playerStarterId,
    heroClassId: activeHeroClassId,
    npcId,
    text: beat.text,
    progressLabel: `迷雾启蒙 · ${idx + 1}/${storyBeats.length}`,
    btnLabel: isLast ? '前往迷雾深林' : '点击继续',
    isActionBtnGreen: isLast,
    safeBottom,
    scrimAlpha: 0.3,
    onAdvance: handleAdvance,
  });
}

export {
  CAMP_ROAD_GRAPH,
  STATION_ANCHORS,
  updateHomelandState,
  renderHomelandTab,
  renderHomelandModals
};
