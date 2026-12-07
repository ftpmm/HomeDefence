const {
  CAMP_STATIONS,
  EXPLORATION_LANDMARKS,
  FEATURE_UNLOCK_CONFIGS,
  GAME_IMAGES,
  HEROES,
  MAX_IDLE_HOURS,
  NPCS,
  NPC_MAX_LEVEL,
  NPC_ORDER,
  NPC_WELCOME_DIALOGUES,
  getNpcShardsRequired,
} = require('../data/gameData');
const { soundFX } = require('../utils/sound');
const {
  calculateAccumulatedIdleRewards,
  getNpcRarityLabel,
} = require('../utils/idleSystem');
const { getImage, getSprite } = require('../utils/spriteLoader');
const {
  FONT_NUM,
  FONT_STACK,
  computeModalBox,
  draw3DButton,
  drawHeroIcon,
  drawNpcIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawShardIcon,
  drawTutorialGuideArrow,
  drawVectorIcon,
  getLobbyModalBounds,
  makeLinearGradient,
  wrapLines,
} = require('../utils/canvasUi');

// Connected cobblestone & sandy village lanes strictly mapped around fences, benches, flowerbeds, crates, buildings & water
const CAMP_ROAD_GRAPH = {
  lane_nw_mine: { x: 32, y: 24.5, neighbors: ['lane_nw_mid'] },
  lane_nw_mid: { x: 42, y: 29, neighbors: ['lane_nw_mine', 'lane_n_gate'] },
  lane_n_gate: {
    x: 52.5,
    y: 31,
    neighbors: ['lane_nw_mid', 'lane_ne_curve', 'street_upper_mid'],
  },
  lane_ne_curve: {
    x: 64.5,
    y: 27.5,
    neighbors: ['lane_n_gate', 'lane_ne_wood', 'street_upper_e'],
  },
  lane_ne_wood: { x: 74.5, y: 22, neighbors: ['lane_ne_curve'] },

  street_forge_door: { x: 35.5, y: 40.5, neighbors: ['street_upper_w'] },
  street_upper_w: {
    x: 38,
    y: 42.5,
    neighbors: ['street_forge_door', 'street_upper_mid', 'street_west_bend'],
  },
  street_upper_mid: {
    x: 50,
    y: 38,
    neighbors: ['lane_n_gate', 'street_upper_w', 'street_upper_e'],
  },
  street_upper_e: {
    x: 62.5,
    y: 38.5,
    neighbors: ['lane_ne_curve', 'street_upper_mid', 'street_med_front'],
  },
  street_med_front: {
    x: 71.5,
    y: 41.5,
    neighbors: ['street_upper_e', 'street_east_bend'],
  },

  street_west_bend: {
    x: 33,
    y: 45.5,
    neighbors: ['street_upper_w', 'street_west_stone', 'street_west_gap'],
  },
  street_west_stone: {
    x: 21,
    y: 48,
    neighbors: ['street_west_bend', 'street_west_far'],
  },
  street_west_far: {
    x: 12,
    y: 49.5,
    neighbors: ['street_west_stone'],
  },
  street_west_gap: {
    x: 35.5,
    y: 51,
    neighbors: ['street_west_bend', 'plaza_w', 'street_west_eastlane'],
  },
  street_west_eastlane: {
    x: 38,
    y: 56.5,
    neighbors: ['street_west_gap', 'plaza_sw', 'street_sw_curve'],
  },
  street_sw_curve: {
    x: 37,
    y: 63,
    neighbors: ['street_west_eastlane', 'street_sw_corner'],
  },
  street_sw_corner: {
    x: 33,
    y: 69,
    neighbors: ['street_sw_curve', 'street_sw_fork'],
  },
  street_sw_fork: {
    x: 29,
    y: 73.5,
    neighbors: ['street_sw_corner', 'street_sw_lane', 'street_sw_south'],
  },
  street_sw_lane: {
    x: 21.5,
    y: 75.5,
    neighbors: ['street_sw_fork', 'street_sw_tavern'],
  },
  street_sw_tavern: {
    x: 13.5,
    y: 74.5,
    neighbors: ['street_sw_lane'],
  },
  street_sw_south: {
    x: 33,
    y: 78.5,
    neighbors: ['street_sw_fork', 'market_apron_w'],
  },

  street_east_bend: {
    x: 68.5,
    y: 46,
    neighbors: ['street_med_front', 'street_east_lamp'],
  },
  street_east_lamp: {
    x: 65.5,
    y: 51,
    neighbors: ['street_east_bend', 'plaza_e', 'street_east_lane'],
  },
  street_east_lane: {
    x: 65.5,
    y: 57.5,
    neighbors: ['street_east_lamp', 'plaza_se', 'street_se_turn'],
  },
  street_se_turn: {
    x: 68,
    y: 64,
    neighbors: ['street_east_lane', 'street_herb_door', 'street_se_wagon'],
  },
  street_herb_door: {
    x: 73.5,
    y: 65.5,
    neighbors: ['street_se_turn'],
  },
  street_se_wagon: {
    x: 69,
    y: 71,
    neighbors: ['street_se_turn', 'street_se_fork'],
  },
  street_se_fork: {
    x: 69.5,
    y: 77.5,
    neighbors: ['street_se_wagon', 'market_apron_e', 'pier_approach'],
  },

  plaza_w: {
    x: 42.5,
    y: 53.5,
    neighbors: ['street_west_gap', 'plaza_sw'],
  },
  plaza_sw: {
    x: 44.5,
    y: 57.5,
    neighbors: ['plaza_w', 'street_west_eastlane', 'plaza_s'],
  },
  plaza_s: {
    x: 51.5,
    y: 59,
    neighbors: ['plaza_sw', 'plaza_se'],
  },
  plaza_se: {
    x: 58.5,
    y: 57.5,
    neighbors: ['plaza_s', 'plaza_e', 'street_east_lane'],
  },
  plaza_e: {
    x: 60.5,
    y: 53,
    neighbors: ['plaza_se', 'street_east_lamp'],
  },

  market_apron_w: {
    x: 40.5,
    y: 81.5,
    neighbors: ['street_sw_south', 'market_apron_mid'],
  },
  market_apron_mid: {
    x: 51,
    y: 82,
    neighbors: ['market_apron_w', 'market_apron_e'],
  },
  market_apron_e: {
    x: 62,
    y: 81,
    neighbors: ['market_apron_mid', 'street_se_fork'],
  },
  pier_approach: {
    x: 75,
    y: 80.5,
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

const STATION_ANCHORS = {
  forge: { x: 31.5, y: 38.5, gateNode: 'street_forge_door' },
  watchtower: { x: 56.5, y: 29.5, gateNode: 'lane_n_gate' },
  medical: { x: 76, y: 39.5, gateNode: 'street_med_front' },
  kitchen: { x: 25.5, y: 71.5, gateNode: 'street_sw_fork' },
  alchemy: { x: 79, y: 63, gateNode: 'street_herb_door' },
  market: { x: 49.5, y: 80, gateNode: 'market_apron_mid' },
};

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
    const pool =
      save.unlockedHeroes && save.unlockedHeroes.length > 0
        ? save.unlockedHeroes
        : ['bullet'];
    const heroId = pool[Math.floor(Math.random() * pool.length)];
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
  const activeTownNpcs = (unlockedNpcs || []).filter((id) => id in NPCS);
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

function updateHomelandState(lobby, dt) {
  const hs = lobby.homelandState;
  if (!hs) return;
  const save = lobby.save;
  const dtMs = dt * 1000;
  hs.simClockMs = (hs.simClockMs || 0) + dtMs;

  if (hs.lastTutorialStep !== save.tutorialStep) {
    hs.lastTutorialStep = save.tutorialStep;
    hs.tutorialBubbleStep = resolveTutorialBubbleStep(save);
    hs.awaitingTutorialReward = false;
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
      hs.inspectLandmark ||
      hs.showRulesModal
  );

  // Trigger NPC rescue speech-bubble cutscene -> feature unlock animation -> post-unlock guidance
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
    hs.featureCutscene = {
      featureId: pendingHead,
      stage: 'PRE_BUBBLE',
      bubbleIdx: 0,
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
      if (hs.featureCutscene && hs.featureCutscene.featureId === fid) {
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
  activeTownNpcs.forEach((id, idx) => {
    const cur = hs.simPositions[id];
    if (!cur) return;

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
  } else if (fid === 'checkin') {
    drawVectorIcon(ctx, 'calendar', cx, cy, size, color, 2.1);
  } else if (fid === 'roster') {
    drawVectorIcon(ctx, 'settings', cx, cy, size, color, 2.1);
  } else {
    drawVectorIcon(ctx, 'book', cx, cy, size, color, 2.1);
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

function renderHomelandTab(ctx, W, H, safeTop, safeBottom, hits, lobby) {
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
  const isHomelandUpgradeUnlocking =
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE' &&
    Boolean(
      (hs.featureCutscene && hs.featureCutscene.featureId === 'upgrade') ||
        (hs.unlockAnim && hs.unlockAnim.featureId === 'upgrade')
    );
  const isAnyCutsceneActive =
    inTutorialOverlay || Boolean(hs.featureCutscene) || Boolean(hs.npcWelcomeCutscene);

  const showTopHudBar =
    (!inTutorialOverlay || isHomelandUpgradeUnlocking) &&
    (!hs.featureCutscene ||
      hs.featureCutscene.stage === 'POST_BUBBLE' ||
      (hs.featureCutscene.stage === 'UNLOCK_ANIM' &&
        Boolean(hs.unlockAnim && hs.unlockAnim.phase !== 'POPUP')));
  const showBottomActionAndYield = !isAnyCutsceneActive;
  const showMapLabelsAndWell = !isAnyCutsceneActive;

  const hasOtherOverlay = Boolean(
    lobby.selectedHeroInspect ||
      (lobby.modal && lobby.modal !== 'NONE') ||
      lobby.pendingDiamondPack ||
      lobby.pendingAdAction ||
      lobby.rewardShowcase ||
      hs.showRosterModal ||
      hs.inspectNpc ||
      hs.inspectLandmark ||
      hs.showRulesModal
  );
  const activeSpotlightTarget =
    !hasOtherOverlay &&
    !isAnyCutsceneActive &&
    !hs.unlockAnim &&
    !hs.npcWelcomeCutscene
      ? save.guidedFeature
        ? save.guidedFeature
        : save.tutorialStep === 'FORCE_UPGRADE'
          ? save.tutorialUpgradedInForce
            ? 'battle'
            : 'upgrade'
          : null
      : null;

  const addMapHit = (hx, hy, hw, hh, fn) => {
    if (isBlocking || activeSpotlightTarget) return;
    // Do not intercept touches sitting directly under top header or bottom HUD
    const cy = hy + hh / 2;
    if (cy < 10 + safeTop + 52) return;
    hits.add(hx, hy, hw, hh, fn);
  };

  if (showMapLabelsAndWell) {
    // Exploration Landmarks in Outer Corners (hidden during dialogue cutscenes)
    EXPLORATION_LANDMARKS.forEach((lm) => {
      const lx = ox + (lm.xPct / 100) * mapW;
      const ly = oy + (lm.yPct / 100) * mapH;
      if (lx < -90 || lx > W + 90 || ly < -60 || ly > H + 60) return;

      ctx.font = `800 11px ${FONT_STACK}`;
      const pillW = Math.max(76, Math.round(ctx.measureText(lm.name).width + 32));
      const pillH = 22;
      const px = lx - pillW / 2;
      const py = ly - 17;

      ctx.save();
      ctx.fillStyle = 'rgba(42, 23, 11, 0.92)';
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.8)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 10);
      ctx.fill();
      ctx.stroke();

      drawVectorIcon(ctx, 'compass', px + 13, py + pillH / 2, 13, '#fcd34d', 2);
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(lm.name, px + 23, py + pillH / 2 + 0.5);

      const subW = 48;
      const subY = py + pillH + 3;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(lx - subW / 2, subY, subW, 15, 5);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 9px ${FONT_STACK}`;
      ctx.fillStyle = '#a5f3fc';
      ctx.textAlign = 'center';
      ctx.fillText('点击探索', lx, subY + 7.5);
      ctx.restore();

      addMapHit(px - 4, py - 4, pillW + 8, 46, () => {
        soundFX.playClick();
        hs.inspectLandmark = lm;
      });
    });

    // Workstation Building Name Tags (hidden during dialogue cutscenes)
    CAMP_STATIONS.forEach((st) => {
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
    });

    // Central Village Wishing Well (51.5%, 54%) -> Stylized Circular Yield Button
    const wellX = ox + 0.515 * mapW;
    const wellY = oy + 0.54 * mapH;
    if (wellX > -70 && wellX < W + 70 && wellY > -40 && wellY < H + 40) {
      const btnSize = 56;
      const bounceY = hasClaimable ? Math.abs(Math.sin(lobby.animTime * 4.5)) * -5 : 0;
      const cy = wellY + bounceY;
      const yieldImg = getSprite('homeland_yield_btn');

      ctx.save();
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
        ctx.drawImage(yieldImg, wellX - btnSize / 2, cy - btnSize / 2, btnSize, btnSize);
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

  // Post-Unlock / Tutorial Spotlight Backdrop (dims map so player taps the exact highlighted icon)
  const renderSpotlightOverlay = () => {
    if (!activeSpotlightTarget) return;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      if (activeSpotlightTarget === 'battle') {
        lobby.showToast('请点击下方高亮的「出击」按钮前往第 3 关');
        return;
      }
      const label =
        activeSpotlightTarget === 'upgrade'
          ? '上阵武器'
          : (FEATURE_UNLOCK_CONFIGS[activeSpotlightTarget] &&
              FEATURE_UNLOCK_CONFIGS[activeSpotlightTarget].title) ||
            '功能';
      lobby.showToast(`请点击上方高亮的「${label}」图标前往使用`);
    });
  };

  let spotlightDrawFn = null;

  // Floating Homeland HUD (revealed during gameplay & unlock FLYING/EMERGING/POST_BUBBLE)
  if (showTopHudBar) {
    const hudY = 66 + safeTop;
    const btnSize = 36;
    const gap = 6;
    let lx = 10;

    // Left HUD 1: Upgrade Weapons (FORCE_UPGRADE / STAGE_3_REMATCH / DONE / upgrade unlock)
    const upgradeUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'upgrade';
    const upgradeCutscene = hs.featureCutscene && hs.featureCutscene.featureId === 'upgrade';
    if (
      save.tutorialStep === 'FORCE_UPGRADE' ||
      save.tutorialStep === 'STAGE_3_REMATCH' ||
      save.tutorialStep === 'DONE' ||
      upgradeUnlocking ||
      upgradeCutscene
    ) {
      const ux = lx;
      hs.hudAnchors.upgrade = { x: ux + btnSize / 2, y: hudY + btnSize / 2 };
      const hideBtn =
        upgradeUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = upgradeUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isPostBubbleGlow =
        hs.featureCutscene &&
        hs.featureCutscene.stage === 'POST_BUBBLE' &&
        hs.featureCutscene.featureId === 'upgrade';
      const isGuidedUpg = !upgradeUnlocking && activeSpotlightTarget === 'upgrade';
      const dimmed = Boolean(activeSpotlightTarget && !isGuidedUpg);

      const drawUpgradeBtn = () => {
        if (hideBtn) return;
        const uScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.25;
        ctx.translate(ux + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(uScale, uScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#3b2563',
          bottomColor: '#2b1b47',
          borderColor:
            isEmerging || isPostBubbleGlow || isGuidedUpg
              ? '#fde047'
              : 'rgba(196, 181, 253, 0.75)',
          borderWidth: 2,
          lipColor: '#160b29',
          lipDepth: 2,
        });
        drawVectorIcon(ctx, 'shield', 0, 0, 18, '#fcd34d', 2.2);
        ctx.restore();

        if (isEmerging) {
          drawEmergingSparks(ctx, ux + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#fde047');
        }
        if (isGuidedUpg && !isBlocking) {
          drawTutorialGuideArrow(ctx, ux + btnSize / 2, hudY + btnSize + 4, '点击进入「上阵强化」', lobby.animTime, {
            maxW: W,
            direction: 'up',
          });
        }
        if (!isBlocking && !dimmed) {
          hits.add(ux, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            lobby.activeTab = 'UPGRADE';
          });
        }
      };

      if (isGuidedUpg) spotlightDrawFn = drawUpgradeBtn;
      else drawUpgradeBtn();
      lx += btnSize + gap;
    }

    // Left HUD 2: Shop (unlocked at Stage 5)
    const shopUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'shop';
    const shopCutscene = hs.featureCutscene && hs.featureCutscene.featureId === 'shop';
    if (lobby.hasShopUnlocked || shopUnlocking || shopCutscene) {
      const sx = lx;
      hs.hudAnchors.shop = { x: sx + btnSize / 2, y: hudY + btnSize / 2 };
      const hideBtn =
        shopUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = shopUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isPostBubbleGlow =
        hs.featureCutscene &&
        hs.featureCutscene.stage === 'POST_BUBBLE' &&
        hs.featureCutscene.featureId === 'shop';
      const isGuided = !shopUnlocking && save.guidedFeature === 'shop';
      const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'shop');

      const drawShopBtn = () => {
        if (hideBtn) return;
        const sScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.25;
        ctx.translate(sx + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(sScale, sScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#4f212f',
          bottomColor: '#381822',
          borderColor:
            isEmerging || isPostBubbleGlow || isGuided
              ? '#fde047'
              : 'rgba(253, 164, 175, 0.75)',
          borderWidth: 2,
          lipColor: '#1f0a11',
          lipDepth: 2,
        });
        drawVectorIcon(ctx, 'shop', 0, 0, 18, '#fda4af', 2.2);
        ctx.restore();

        if (isEmerging) {
          drawEmergingSparks(ctx, sx + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#fde047');
        }
        if (isGuided && activeSpotlightTarget === 'shop' && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            sx + btnSize / 2,
            hudY + btnSize + 4,
            FEATURE_UNLOCK_CONFIGS.shop.guideText,
            lobby.animTime,
            { maxW: W, direction: 'up' }
          );
        }
        if (!isBlocking && !dimmed) {
          hits.add(sx, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            if (isGuided) lobby.handleDismissFeatureGuide('shop');
            lobby.activeTab = 'SHOP';
          });
        }
      };

      if (isGuided && activeSpotlightTarget === 'shop') spotlightDrawFn = drawShopBtn;
      else drawShopBtn();
      lx += btnSize + gap;
    }

    // Left HUD 3: Partner Roster (always visible after tutorial DONE)
    if (save.tutorialStep === 'DONE') {
      const dimmed = Boolean(activeSpotlightTarget);
      ctx.save();
      if (dimmed) ctx.globalAlpha = 0.25;
      draw3DButton(ctx, lx, hudY, btnSize, btnSize, {
        radius: 10,
        topColor: '#3a2110',
        bottomColor: '#2a170b',
        borderColor: 'rgba(251, 191, 36, 0.75)',
        borderWidth: 2,
        lipColor: '#1e0e04',
        lipDepth: 2,
      });
      drawVectorIcon(ctx, 'users', lx + btnSize / 2, hudY + btnSize / 2, 18, '#fcd34d', 2.2);
      ctx.restore();
      if (!isBlocking && !dimmed) {
        hits.add(lx, hudY, btnSize, btnSize, () => {
          soundFX.playClick();
          hs.showRosterModal = true;
        });
      }
    }

    // Right HUD Group (from right edge inward): Rules, Settings (Stage 6 'roster'), Codex (Stage 7), Checkin (Stage 4)
    let rx = W - 10 - btnSize;
    const rosterUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'roster';
    const rosterCutscene = hs.featureCutscene && hs.featureCutscene.featureId === 'roster';
    if (lobby.hasRosterUnlocked || rosterUnlocking || rosterCutscene) {
      const rulesX = rx;
      const settingsX = rx - (btnSize + gap);
      hs.hudAnchors.roster = { x: settingsX + btnSize / 2, y: hudY + btnSize / 2 };

      const hideBtn =
        rosterUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = rosterUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isPostBubbleGlow =
        hs.featureCutscene &&
        hs.featureCutscene.stage === 'POST_BUBBLE' &&
        hs.featureCutscene.featureId === 'roster';
      const isGuided = !rosterUnlocking && save.guidedFeature === 'roster';
      const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'roster');

      // Rules (?) button
      if (!hideBtn) {
        ctx.save();
        if (activeSpotlightTarget) ctx.globalAlpha = 0.25;
        draw3DButton(ctx, rulesX, hudY, btnSize, btnSize, {
          radius: 10,
          topColor: '#1e293b',
          bottomColor: '#0f172a',
          borderColor: isEmerging || isPostBubbleGlow ? '#7dd3fc' : 'rgba(100, 116, 139, 0.75)',
          borderWidth: 2,
          lipColor: null,
          lipDepth: 0,
        });
        drawVectorIcon(ctx, 'helpCircle', rulesX + btnSize / 2, hudY + btnSize / 2, 18, '#fcd34d', 2.2);
        ctx.restore();
        if (!isBlocking && !activeSpotlightTarget) {
          hits.add(rulesX, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            hs.showRulesModal = true;
          });
        }
      }

      // Settings button (target for 'roster' Stage 6 unlock animation)
      const drawSettingsBtn = () => {
        if (hideBtn) return;
        const rScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.25;
        ctx.translate(settingsX + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(rScale, rScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#1e293b',
          bottomColor: '#0f172a',
          borderColor:
            isEmerging || isPostBubbleGlow || isGuided
              ? '#7dd3fc'
              : 'rgba(100, 116, 139, 0.75)',
          borderWidth: 2,
          lipColor: null,
          lipDepth: 0,
        });
        drawVectorIcon(ctx, 'settings', 0, 0, 18, '#e2e8f0', 2.2);
        ctx.restore();

        if (isEmerging) {
          drawEmergingSparks(ctx, settingsX + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#7dd3fc');
        }
        if (isGuided && activeSpotlightTarget === 'roster' && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            settingsX + btnSize / 2,
            hudY + btnSize + 4,
            FEATURE_UNLOCK_CONFIGS.roster.guideText,
            lobby.animTime,
            { maxW: W, direction: 'up' }
          );
        }
        if (!isBlocking && !dimmed) {
          hits.add(settingsX, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            if (isGuided) lobby.handleDismissFeatureGuide('roster');
            lobby.modal = 'SETTINGS';
            lobby.refreshCloudMeta();
          });
        }
      };

      if (isGuided && activeSpotlightTarget === 'roster') spotlightDrawFn = drawSettingsBtn;
      else drawSettingsBtn();
      rx -= (btnSize + gap) * 2;
    }

    // Codex (Stage 7)
    const codexUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'codex';
    const codexCutscene = hs.featureCutscene && hs.featureCutscene.featureId === 'codex';
    if (lobby.hasCodexUnlocked || codexUnlocking || codexCutscene) {
      const cxPos = rx;
      hs.hudAnchors.codex = { x: cxPos + btnSize / 2, y: hudY + btnSize / 2 };
      const hideBtn =
        codexUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = codexUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isPostBubbleGlow =
        hs.featureCutscene &&
        hs.featureCutscene.stage === 'POST_BUBBLE' &&
        hs.featureCutscene.featureId === 'codex';
      const isGuided = !codexUnlocking && save.guidedFeature === 'codex';
      const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'codex');

      const drawCodexBtn = () => {
        if (hideBtn) return;
        const cScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.25;
        ctx.translate(cxPos + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(cScale, cScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#1e293b',
          bottomColor: '#0f172a',
          borderColor:
            isEmerging || isPostBubbleGlow || isGuided
              ? '#fde047'
              : 'rgba(251, 191, 36, 0.6)',
          borderWidth: 2,
          lipColor: null,
          lipDepth: 0,
        });
        drawVectorIcon(ctx, 'book', 0, 0, 18, '#fcd34d', 2.2);
        ctx.restore();

        if (isEmerging) {
          drawEmergingSparks(ctx, cxPos + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#7dd3fc');
        }
        if (isGuided && activeSpotlightTarget === 'codex' && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            cxPos + btnSize / 2,
            hudY + btnSize + 4,
            FEATURE_UNLOCK_CONFIGS.codex.guideText,
            lobby.animTime,
            { maxW: W, direction: 'up' }
          );
        }
        if (!isBlocking && !dimmed) {
          hits.add(cxPos, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            if (isGuided) lobby.handleDismissFeatureGuide('codex');
            lobby.modal = 'CODEX';
          });
        }
      };

      if (isGuided && activeSpotlightTarget === 'codex') spotlightDrawFn = drawCodexBtn;
      else drawCodexBtn();
      rx -= btnSize + gap;
    }

    // Check-in (Stage 4)
    const checkinUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'checkin';
    const checkinCutscene = hs.featureCutscene && hs.featureCutscene.featureId === 'checkin';
    if (lobby.hasCheckinUnlocked || checkinUnlocking || checkinCutscene) {
      const chX = rx;
      hs.hudAnchors.checkin = { x: chX + btnSize / 2, y: hudY + btnSize / 2 };
      const hideBtn =
        checkinUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = checkinUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isPostBubbleGlow =
        hs.featureCutscene &&
        hs.featureCutscene.stage === 'POST_BUBBLE' &&
        hs.featureCutscene.featureId === 'checkin';
      const isGuided = !checkinUnlocking && save.guidedFeature === 'checkin';
      const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'checkin');

      const drawCheckinBtn = () => {
        if (hideBtn) return;
        const chScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.25;
        ctx.translate(chX + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(chScale, chScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#1e293b',
          bottomColor: '#0f172a',
          borderColor:
            isEmerging || isPostBubbleGlow || isGuided
              ? '#fde047'
              : 'rgba(251, 113, 133, 0.65)',
          borderWidth: 2,
          lipColor: null,
          lipDepth: 0,
        });
        drawVectorIcon(ctx, 'calendar', 0, 0, 18, '#fda4af', 2.2);
        ctx.restore();

        if (lobby.canCheckIn) {
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(chX + btnSize - 2, hudY + 2, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (isEmerging) {
          drawEmergingSparks(ctx, chX + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#fda4af');
        }
        if (isGuided && activeSpotlightTarget === 'checkin' && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            chX + btnSize / 2,
            hudY + btnSize + 4,
            FEATURE_UNLOCK_CONFIGS.checkin.guideText,
            lobby.animTime,
            { maxW: W, direction: 'up' }
          );
        }
        if (!isBlocking && !dimmed) {
          hits.add(chX, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            if (isGuided) lobby.handleDismissFeatureGuide('checkin');
            lobby.modal = 'CHECKIN';
          });
        }
      };

      if (isGuided && activeSpotlightTarget === 'checkin') spotlightDrawFn = drawCheckinBtn;
      else drawCheckinBtn();
    }
  }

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
      const battleGuideLabel =
        save.tutorialStep === 'STAGE_1'
          ? '点击出击 · 通关第 1 关营救村民'
          : save.tutorialStep === 'STAGE_2'
            ? '继续引导 · 点击出击第 2 关'
            : save.tutorialStep === 'STAGE_3_LOSS'
              ? '继续引导 · 点击出击迎战第 3 关'
              : save.tutorialStep === 'FORCE_UPGRADE' && save.tutorialUpgradedInForce
                ? '战力提升！点击出击第 3 关救回村民'
                : save.tutorialStep === 'STAGE_3_REMATCH'
                  ? '火力已强化！点击出击第 3 关救回村民'
                  : null;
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

  const isTutOverlay =
    save.tutorialStep === 'HOMELAND_1' ||
    save.tutorialStep === 'HOMELAND_2' ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE';

  if (hs.showRosterModal) {
    renderRosterModal(ctx, W, H, hits, lobby);
  }
  if (hs.inspectNpc) {
    renderInspectNpcModal(ctx, W, H, hits, lobby);
  }
  if (hs.inspectLandmark) {
    renderInspectLandmarkModal(ctx, W, H, hits, lobby);
  }
  if (hs.showRulesModal) {
    renderHomelandRulesModal(ctx, W, H, hits, lobby);
  }
  if (hs.unlockAnim && hs.unlockAnim.phase !== 'EMERGING') {
    renderFeatureUnlockOverlay(ctx, W, H, hits, lobby);
  }
  if (isTutOverlay && !hs.awaitingTutorialReward && !hs.featureCutscene && !hs.unlockAnim) {
    renderHomelandTutorialBubble(ctx, W, H, hits, lobby);
  }
  if (hs.featureCutscene && hs.featureCutscene.stage !== 'UNLOCK_ANIM' && !hs.unlockAnim) {
    renderFeatureCutsceneBubble(ctx, W, H, hits, lobby);
  }
  if (hs.npcWelcomeCutscene && !hs.featureCutscene && !hs.unlockAnim) {
    renderNpcWelcomeCutsceneBubble(ctx, W, H, hits, lobby);
  }
}

function renderRosterModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const unlockedSet = new Set(save.unlockedNpcs || []);

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.showRosterModal = false;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 376, Math.round((maxBot - minTop) * 0.94), {
    minMarginX: 10,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = '#1e2332';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 20);
  ctx.fill();
  ctx.stroke();

  // Header
  drawVectorIcon(ctx, 'users', mx + 24, my + 24, 16, '#fcd34d', 2);
  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `家园伙伴名录 (${(save.unlockedNpcs || []).length}/${NPC_ORDER.length})`,
    mx + 38,
    my + 24.5
  );

  const closeX = mx + mw - 40;
  const closeY = my + 10;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(closeX, closeY, 28, 28, 8);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'close', closeX + 14, closeY + 14, 15, '#cbd5e1', 2.2);
  hits.add(closeX - 4, closeY - 4, 36, 36, () => {
    hs.showRosterModal = false;
  });

  ctx.fillStyle = 'rgba(51, 65, 85, 0.8)';
  ctx.fillRect(mx + 12, my + 44, mw - 24, 1);

  // Filter Row
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.fillText('点击伙伴可查看或升级', mx + 14, my + 60);

  const tabs = [
    { id: 'all', label: '全部' },
    { id: 'unlocked', label: '已获救' },
    { id: 'locked', label: '待营救' },
  ];
  const pillW = 132;
  const pillX = mx + mw - 12 - pillW;
  const pillY = my + 50;
  ctx.fillStyle = '#141722';
  ctx.strokeStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, 22, 8);
  ctx.fill();
  ctx.stroke();
  const tw = (pillW - 6) / 3;
  tabs.forEach((t, ti) => {
    const active = hs.filterMode === t.id;
    const tx = pillX + 3 + ti * tw;
    if (active) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(tx, pillY + 2, tw, 18, 6);
      ctx.fill();
    }
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = active ? '#020617' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(t.label, tx + tw / 2, pillY + 11.5);
    hits.add(tx, pillY, tw, 22, () => {
      soundFX.playClick();
      hs.filterMode = t.id;
      hs.rosterScroll.offset = 0;
    });
  });

  // Scrollable NPC cards
  const viewX = mx + 12;
  const viewY = my + 80;
  const viewW = mw - 24;
  const viewH = Math.max(80, my + mh - viewY - 12);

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

  const rowH = 74;
  const totalH = Math.max(80, list.length * rowH);
  const offset = hs.rosterScroll.offset;

  ctx.save();
  ctx.beginPath();
  ctx.rect(viewX, viewY, viewW, viewH);
  ctx.clip();

  if (list.length === 0) {
    ctx.fillStyle = '#252a3a';
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(viewX, viewY + 8, viewW, 50, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('当前筛选下暂无伙伴', viewX + viewW / 2, viewY + 33);
  } else {
    const hitIfVisible = (hx, hy, hw, hh, fn) => {
      const t = Math.max(viewY, hy);
      const b = Math.min(viewY + viewH, hy + hh);
      if (b > t) hits.add(hx, t, hw, b - t, fn);
    };

    for (let i = 0; i < list.length; i++) {
      const ry = viewY + i * rowH - offset;
      if (ry + rowH < viewY || ry > viewY + viewH) continue;
      const npcId = list[i];
      const cfg = NPCS[npcId];
      const unlocked = unlockedSet.has(npcId);
      const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
      const shards = (save.npcShards && save.npcShards[npcId]) || 0;
      const isMax = lv >= NPC_MAX_LEVEL;
      const req = getNpcShardsRequired(lv);
      const canUpgrade = unlocked && !isMax && shards >= req;
      const st = RARITY_STYLES[cfg.rarity] || RARITY_STYLES.common;
      const stName = getStationName(cfg.stationId);

      ctx.save();
      if (!unlocked) ctx.globalAlpha = 0.8;
      ctx.fillStyle = unlocked ? st.bg : '#191d29';
      ctx.strokeStyle = unlocked ? st.border : '#1e293b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(viewX, ry, viewW, rowH - 8, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#11141e';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(viewX + 8, ry + 8, 48, 48, 11);
      ctx.fill();
      ctx.stroke();
      drawNpcIcon(ctx, npcId, viewX + 32, ry + 32, 42, unlocked ? 1 : 0.5);
      if (!unlocked) {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#475569';
        ctx.beginPath();
        ctx.arc(viewX + 51, ry + 51, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'lock', viewX + 51, ry + 51, 9, '#94a3b8', 2);
      }

      const tx = viewX + 64;
      const actW = unlocked && !isMax ? 54 : 0;
      const maxTw = viewW - 72 - actW;
      ctx.textAlign = 'left';
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(cfg.name, tx, ry + 18, maxTw);
      const nw = ctx.measureText(cfg.name).width;
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = st.badgeColor;
      ctx.fillText(
        `${getNpcRarityLabel(cfg.rarity)} · ${cfg.roleCategory}`,
        tx + nw + 6,
        ry + 18,
        maxTw - nw - 6
      );
      if (unlocked) {
        ctx.font = `800 9.5px ${FONT_NUM}`;
        ctx.fillStyle = '#fcd34d';
        ctx.fillText(`Lv.${lv}/${NPC_MAX_LEVEL}`, tx + maxTw - 38, ry + 18);
      }

      ctx.font = `600 10px ${FONT_STACK}`;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`${cfg.title} · 「${stName}」 · ${cfg.specialty}`, tx, ry + 34, maxTw);

      ctx.font = `700 9.5px ${FONT_STACK}`;
      if (unlocked) {
        ctx.fillStyle = '#6ee7b7';
        const statusStr = `城镇生活劳作中 (${cfg.workVerb}) · ${isMax ? '已满级' : `碎片 ${shards}/${req}`}`;
        ctx.fillText(statusStr, tx, ry + 50, maxTw);
      } else {
        ctx.fillStyle = '#fcd34d';
        ctx.fillText(
          `第 ${cfg.unlockStage} 关起击碎囚笼营救${shards > 0 ? ` · 碎片 ${shards}` : ''}`,
          tx,
          ry + 50,
          maxTw
        );
      }

      if (unlocked && !isMax) {
        const upgX = viewX + viewW - 58;
        const upgY = ry + 19;
        draw3DButton(ctx, upgX, upgY, 50, 26, {
          radius: 8,
          topColor: canUpgrade ? '#fbbf24' : '#1e293b',
          bottomColor: canUpgrade ? '#f59e0b' : '#1e293b',
          borderColor: canUpgrade ? '#fef08a' : '#334155',
          borderWidth: 1,
          lipColor: null,
          lipDepth: 0,
        });
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.fillStyle = canUpgrade ? '#020617' : '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText('升级', upgX + 25, upgY + 13.5);
        hitIfVisible(upgX, upgY, 50, 26, () => lobby.handleUpgradeNpc(npcId));
      }
      ctx.restore();

      hitIfVisible(viewX, ry, viewW - (unlocked && !isMax ? 62 : 0), rowH - 8, () => {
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

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.inspectNpc = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 326, 270, {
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
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 14, my + 14, 58, 58, 14);
  ctx.fill();
  ctx.stroke();
  drawNpcIcon(ctx, npcId, mx + 43, my + 43, 52, unlocked ? 1 : 0.5);

  ctx.textAlign = 'left';
  ctx.font = `800 15px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.fillText(cfg.name, mx + 82, my + 24);
  const nw = ctx.measureText(cfg.name).width;
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(cfg.title, mx + 88 + nw, my + 24, mw - 140 - nw);

  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText(
    `${getNpcRarityLabel(cfg.rarity)} · ${cfg.roleCategory} · 「${getStationName(cfg.stationId)}」`,
    mx + 82,
    my + 43,
    mw - 126
  );

  ctx.font = `800 10.5px ${FONT_NUM}`;
  ctx.fillStyle = unlocked ? '#67e8f9' : '#fde68a';
  ctx.fillText(
    unlocked ? `Lv.${lv}/${NPC_MAX_LEVEL} · 已驻留城镇自动产出` : `第 ${cfg.unlockStage} 关起击碎囚笼营救`,
    mx + 82,
    my + 61,
    mw - 102
  );

  const cx = mx + mw - 38;
  const cy = my + 12;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(cx, cy, 26, 26, 8);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'close', cx + 13, cy + 13, 14, '#cbd5e1', 2.2);
  hits.add(cx - 4, cy - 4, 34, 34, () => {
    hs.inspectNpc = null;
  });

  ctx.font = `500 11.5px ${FONT_STACK}`;
  const descLines = wrapLines(ctx, cfg.description, mw - 52);
  const descH = Math.max(46, descLines.length * 17 + 16);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(mx + 14, my + 84, mw - 28, descH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  descLines.forEach((ln, li) => ctx.fillText(ln, mx + 24, my + 98 + li * 17));

  const statY = my + 84 + descH + 14;
  ctx.font = `600 11px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`专长：${cfg.specialty}`, mx + 16, statY);
  ctx.font = `800 11px ${FONT_NUM}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'right';
  ctx.fillText(
    lv >= NPC_MAX_LEVEL ? '已达满级' : `升级碎片：${shards}/${req}`,
    mx + mw - 16,
    statY
  );

  const btnY = my + mh - 50;
  const bw = mw - 28;
  if (unlocked) {
    const canUp = lv < NPC_MAX_LEVEL && shards >= req;
    const py = draw3DButton(ctx, mx + 14, btnY, bw, 38, {
      radius: 12,
      topColor: lv >= NPC_MAX_LEVEL ? '#1e293b' : canUp ? '#fcd34d' : '#1e293b',
      bottomColor: lv >= NPC_MAX_LEVEL ? '#1e293b' : canUp ? '#f59e0b' : '#1e293b',
      borderColor: canUp ? '#0b0d14' : '#334155',
      borderWidth: canUp ? 2 : 1,
      lipColor: canUp ? '#78350f' : null,
      lipDepth: canUp ? 3 : 0,
    });
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = lv >= NPC_MAX_LEVEL ? '#64748b' : canUp ? '#020617' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(
      lv >= NPC_MAX_LEVEL ? '已满级' : `消耗 ${req} 碎片升级`,
      mx + 14 + bw / 2,
      py + 19.5
    );
    if (lv < NPC_MAX_LEVEL) {
      hits.add(mx + 14, btnY, bw, 38, () => lobby.handleUpgradeNpc(npcId));
    }
  } else {
    const py = draw3DButton(ctx, mx + 14, btnY, bw, 38, {
      radius: 12,
      topColor: '#fcd34d',
      bottomColor: '#f59e0b',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: '#78350f',
      lipDepth: 2,
    });
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#020617';
    ctx.textAlign = 'center';
    ctx.fillText('前往关卡营救', mx + 14 + bw / 2, py + 19.5);
    hits.add(mx + 14, btnY, bw, 38, () => {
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

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.inspectLandmark = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 326, 286, {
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

  const cx = mx + mw - 40;
  const cy = my + 14;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(cx, cy, 26, 26, 8);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'close', cx + 13, cy + 13, 14, '#cbd5e1', 2.2);
  hits.add(cx - 4, cy - 4, 34, 34, () => {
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
  ctx.fillText('规划玩法', mx + 26, infoY + 17);
  ctx.fillText('预期掉落', mx + 26, infoY + 37);
  ctx.textAlign = 'right';
  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText(lm.futureGameplay, mx + mw - 26, infoY + 17, mw - 108);
  ctx.fillStyle = '#fde68a';
  ctx.fillText(lm.previewRewards, mx + mw - 26, infoY + 37, mw - 108);

  const btnY = my + mh - 48;
  const py = draw3DButton(ctx, mx + 16, btnY, mw - 32, 36, {
    radius: 12,
    topColor: '#22d3ee',
    bottomColor: '#0284c7',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: null,
    lipDepth: 0,
  });
  ctx.font = `800 12px ${FONT_STACK}`;
  ctx.fillStyle = '#020617';
  ctx.textAlign = 'center';
  ctx.fillText('探索区域即将开放 · 敬请期待', mx + mw / 2, py + 18.5);
  hits.add(mx + 16, btnY, mw - 32, 36, () => {
    hs.inspectLandmark = null;
  });
}

function renderHomelandRulesModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const { rates } = calculateAccumulatedIdleRewards(save, Date.now());
  const { teamStats } = rates;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.showRulesModal = false;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const preMw = Math.min(326, Math.max(200, W - 28));
  const bullets = [
    '• 自由拖动宽幅家园地图可查看 6 处职业工作台与 4 处探索秘境（废弃矿洞、迷雾深林、古老祭坛、隐秘码头）。',
    '• 只要在关卡中救出伙伴并带回城镇，大家就会自动在工坊劳作、在石道散步与歇息，无需手动上岗即可 100% 产生收益！',
    '• 城镇伙伴在生活劳作时还会偶尔发现「意外收获」并在头顶冒出提示信号，点击即可直接领取金币、钻石、烤肉或碎片奖励。',
    `• 当前阶段最高可产出「${getNpcRarityLabel(teamStats.maxAttainableRarity)}」品质伙伴，最多累计 ${MAX_IDLE_HOURS} 小时，24h 满配产出不超过免费玩家日产的 40%。`,
  ];
  ctx.font = `500 11.5px ${FONT_STACK}`;
  const wrappedBullets = bullets.map((b) => wrapLines(ctx, b, preMw - 34));
  const contentH = wrappedBullets.reduce((acc, lines) => acc + lines.length * 17 + 8, 0);
  const desiredH = 64 + contentH + 14;
  const { mx, my, mw, mh } = computeModalBox(W, H, 326, desiredH, {
    minMarginX: 14,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, '#1e293b'],
    [1, '#020617'],
  ]);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 20);
  ctx.fill();
  ctx.stroke();

  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.fillText('家园系统规则说明', mx + 16, my + 24);

  const cx = mx + mw - 40;
  const cy = my + 12;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.beginPath();
  ctx.roundRect(cx, cy, 26, 26, 8);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'close', cx + 13, cy + 13, 14, '#cbd5e1', 2.2);
  hits.add(cx - 4, cy - 4, 34, 34, () => {
    hs.showRulesModal = false;
  });

  ctx.fillStyle = '#334155';
  ctx.fillRect(mx + 16, my + 46, mw - 32, 1);

  const bx = mx + 16;
  const bw = mw - 32;
  const by = my + 56;
  const viewH = Math.max(80, my + mh - by - 14);
  const totalRulesH = wrappedBullets.reduce((acc, lines) => acc + lines.length * 17 + 8, 0);
  if (!hs.rulesScroll) hs.rulesScroll = { offset: 0, maxScroll: 0 };
  const scrollOff = totalRulesH > viewH ? hs.rulesScroll.offset : 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(bx - 2, by - 2, bw + 4, viewH + 2);
  ctx.clip();

  let ry = by - scrollOff;
  ctx.font = `500 11.5px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  wrappedBullets.forEach((lines) => {
    lines.forEach((ln) => {
      ctx.fillText(ln, bx, ry + 10);
      ry += 17;
    });
    ry += 8;
  });
  ctx.restore();

  if (totalRulesH > viewH) {
    hits.addScroll(bx, by, bw, viewH, hs.rulesScroll, totalRulesH - viewH);
  }
}

function renderFeatureUnlockOverlay(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const anim = hs.unlockAnim;
  if (!anim) return;
  const save = lobby.save;
  const meta =
    anim.featureId === 'upgrade'
      ? {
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
    drawNpcIcon(ctx, meta.npcId, npcBx, npcBy, 36);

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
    topPillText,
    isPlayerBeat,
    speakerName,
    playerStarterId,
    npcId,
    text,
    progressLabel,
    btnLabel,
    isActionBtnGreen,
    safeBottom,
    scrimAlpha = 0.36,
    onAdvance,
  } = opts;

  hits.add(0, 0, W, H, () => {});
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
    drawHeroIcon(ctx, playerStarterId, avX + avatarW / 2, avY + avatarW / 2, 48);
  } else {
    drawNpcIcon(ctx, npcId, avX + avatarW / 2, avY + avatarW / 2, 52);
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

  // Dialogue Lines
  ctx.font = `800 12.5px ${FONT_STACK}`;
  ctx.fillStyle = bubbleTextColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((ln, li) => {
    ctx.fillText(ln, bubbleX + 14, bubbleY + 13 + li * 19);
  });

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
    borderColor: '#3b1e0a',
    borderWidth: 2,
    lipColor: '#3b1e0a',
    lipDepth: 2,
  });
  if (isActionBtnGreen) {
    drawOutlinedText(ctx, btnLabel, btnX + btnW / 2, py + btnH / 2 + 0.5, {
      font: `800 11.5px ${FONT_STACK}`,
      stroke: '#14532d',
      lineWidth: 2.5,
      maxWidth: btnW - 10,
    });
  } else {
    ctx.font = `800 11.5px ${FONT_STACK}`;
    ctx.fillStyle = '#3b1e0a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btnLabel, btnX + btnW / 2, py + btnH / 2 + 0.5, btnW - 10);
  }

  // Tapping anywhere on bubble advances dialogue
  hits.add(bubbleX, bubbleY, bubbleW, bubbleH, onAdvance);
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
  const playerStarterId = (save.equippedSlots && save.equippedSlots[0]) || 'bullet';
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
          text: '大家都平平安安就好！前面镇里肯定还有乡亲被困着，我这就整顿战车再出发！',
          btnLabel: '点击继续',
        },
        {
          speaker: 'npc',
          text: '那请您务必带上这件谢礼！我把藏在哨塔暗格里的「红线银针」和新攒的金币整理好了，请恩人收下！',
          btnLabel: '打开谢礼',
        },
        {
          speaker: 'npc',
          text: '这枚银针能连环穿透一整排怪物！有它装在战车上，第 2 关一定顺风顺水，快出发救回更多伙伴吧！',
          btnLabel: '立即出击 · 第 2 关',
        },
      ]
    : isH2
      ? [
          {
            speaker: 'npc',
            text: '风车街口又听见乡亲的笑声啦！大家已经把街边的摊位和炉灶点亮了，都会乖乖替战车攒补给呢！',
            btnLabel: '点击继续',
          },
          {
            speaker: 'player',
            text: '太好了！听说前面第 3 关出现了一个身披重甲的怪头领，我得抓紧前去迎战！',
            btnLabel: '点击继续',
          },
          {
            speaker: 'npc',
            text: '您快等等！这是大伙凑出来的压箱底谢礼——「连发豌豆炮」和巡逻攒下的金币，赶紧收好！',
            btnLabel: '打开谢礼',
          },
          {
            speaker: 'npc',
            text: '豌豆炮可以双发并射压制怪群！先收下上阵，我们就在镇口等您凯旋！',
            btnLabel: '立即迎战 · 第 3 关',
          },
        ]
      : [
          {
            speaker: 'npc',
            text: '快扶住！刚才第 3 关那头领主的硬甲太邪门了，连突击冲撞都这么猛……您没受伤吧？',
            btnLabel: '点击继续',
          },
          {
            speaker: 'player',
            text: '战车挡板被撞碎了，现在的火力还穿不透它的重甲……得想办法强化武器！',
            btnLabel: '点击继续',
          },
          {
            speaker: 'npc',
            text: '别灰心！趁您不在的这段时间，我已经把之前破损的武器店修好了，现在我能帮您强化子弹了！还从废墟翻出了整套子弹碎片与金币，快收下吧！',
            btnLabel: '收下强化补给',
          },
          {
            speaker: 'npc',
            text: '武器店和强化台都已经修缮完毕啦！我现在就把「上阵武器」的入口帮您放到左上角，待会就一起强化子弹去杀回第 3 关！',
            btnLabel: '点击继续',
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
        hs.tutorialBubbleStep = 3;
        lobby.handleTutorialSubStepChange(3);
      });
      return;
    }
    if (phase === 'HOMELAND_3_ENCOURAGE') {
      soundFX.playChestUnlock();
      hs.featureCutscene = {
        featureId: 'upgrade',
        stage: 'UNLOCK_ANIM',
        bubbleIdx: 0,
      };
      hs.unlockAnim = {
        featureId: 'upgrade',
        phase: 'POPUP',
        elapsed: 0,
        targetX: null,
        targetY: null,
      };
      return;
    }
    soundFX.playChestUnlock();
    lobby.handleTutorialHomelandAction(phase);
  };

  renderComicDialogueBubbleCard(ctx, W, H, hits, {
    isPlayerBeat,
    speakerName: isPlayerBeat ? '战车指挥官' : speakerCfg.name,
    playerStarterId,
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
  const playerStarterId = (save.equippedSlots && save.equippedSlots[0]) || 'bullet';
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const FEATURE_SCRIPTS = {
    upgrade: {
      pre: [
        {
          speaker: 'npc',
          text: '趁您不在的这段时间，我已经把之前破损的武器店修好了，现在我能帮您强化子弹了！',
        },
      ],
      post: [
        {
          speaker: 'npc',
          text: '「上阵武器」图标已经在左上角亮起啦！材料全都备齐了，快点开它把子弹升一级再去迎战第 3 关吧！',
        },
      ],
      unlockBtn: '点击继续',
      finishBtn: '去强化子弹！',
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
          text: '嘻嘻，我把物资都记在了「七日签到」本上，这就帮您把入口安放好！',
        },
      ],
      post: [
        {
          speaker: 'npc',
          text: '诺，「七日签到」图标已经挂到右上角啦！每天点开都能白领金币、钻石和体力，记得常来哦！',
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
          text: '商铺图标已在左上角亮起啦！里面有普通宝箱、史诗宝箱和每日特惠，快去逛逛挑好货吧！',
        },
      ],
      unlockBtn: '点击继续',
      finishBtn: '逛逛珍宝商店！',
    },
    roster: {
      pre: [
        {
          speaker: 'npc',
          text: '指挥官！回镇以后我潜进湖底把旧广播和营地总控台重新接通啦！',
        },
        {
          speaker: 'player',
          text: '干得漂亮「阿浪」！这样音效调节和云存档都方便多了。',
        },
        {
          speaker: 'npc',
          text: '没错！我现在就把「系统设置与百科」接入营地控制台！',
        },
      ],
      post: [
        {
          speaker: 'npc',
          text: '「系统设置」和「家园百科」已经就位在右上角，随时可以调音或查看小镇规则哦！',
        },
      ],
      unlockBtn: '点击继续',
      finishBtn: '明白啦！',
    },
    codex: {
      pre: [
        {
          speaker: 'npc',
          text: '报告指挥官！我在哨塔执勤时顺便把所有武器的射速、穿透和联动资料都整理成册了！',
        },
        {
          speaker: 'player',
          text: '不愧是「夜鹰」，这本全套图鉴正适合搭配后续新武器！',
        },
        {
          speaker: 'npc',
          text: '这就把「全武器图鉴」档案挂到营地，以后配阵随时可查！',
        },
      ],
      post: [
        {
          speaker: 'npc',
          text: '「武器图鉴」书本图标已挂在右上角！想看 19 款武器的秘密特性时点它就对了！',
        },
      ],
      unlockBtn: '点击继续',
      finishBtn: '收下档案！',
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
    isPlayerBeat,
    speakerName: isPlayerBeat ? '战车指挥官' : npcCfg.name,
    playerStarterId,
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
  const playerStarterId = (save.equippedSlots && save.equippedSlots[0]) || 'bullet';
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
    topPillText: `新伙伴加入家园 · ${npcCfg.name}（${npcCfg.title}）`,
    isPlayerBeat,
    speakerName: isPlayerBeat ? '战车指挥官' : npcCfg.name,
    playerStarterId,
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

module.exports = {
  CAMP_ROAD_GRAPH,
  STATION_ANCHORS,
  updateHomelandState,
  renderHomelandTab,
  renderHomelandModals,
};
