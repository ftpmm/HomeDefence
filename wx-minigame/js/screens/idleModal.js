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
  getNpcShardsRequired,
} = require('../data/gameData');
const { soundFX } = require('../utils/sound');
const {
  calculateAccumulatedIdleRewards,
  getNpcRarityLabel,
} = require('../utils/idleSystem');
const { getImage } = require('../utils/spriteLoader');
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

function updateHomelandState(lobby, dt) {
  const hs = lobby.homelandState;
  if (!hs) return;
  const save = lobby.save;
  const dtMs = dt * 1000;
  hs.simClockMs = (hs.simClockMs || 0) + dtMs;

  // Floating popups update
  if (hs.floatingPopups && hs.floatingPopups.length > 0) {
    for (let i = hs.floatingPopups.length - 1; i >= 0; i--) {
      const p = hs.floatingPopups[i];
      p.life -= dt;
      p.y -= dt * 6;
      if (p.life <= 0) hs.floatingPopups.splice(i, 1);
    }
  }

  // Progressive feature unlock queue & animation progression
  const pendingHead =
    save.tutorialStep === 'DONE' &&
    !lobby.hasBlockingModal() &&
    !hs.unlockAnim &&
    save.pendingFeatureUnlocks &&
    save.pendingFeatureUnlocks[0];
  if (pendingHead && FEATURE_UNLOCK_CONFIGS[pendingHead]) {
    soundFX.playChestUnlock();
    hs.unlockAnim = {
      featureId: pendingHead,
      phase: 'POPUP',
      elapsed: 0,
      targetX: 28,
      targetY: 82,
    };
  }

  if (hs.unlockAnim) {
    hs.unlockAnim.elapsed += dt;
    if (hs.unlockAnim.phase === 'FLYING' && hs.unlockAnim.elapsed >= 0.54) {
      soundFX.playPop();
      hs.unlockAnim.phase = 'EMERGING';
      hs.unlockAnim.elapsed = 0;
    } else if (hs.unlockAnim.phase === 'EMERGING' && hs.unlockAnim.elapsed >= 0.82) {
      const fid = hs.unlockAnim.featureId;
      hs.unlockAnim = null;
      lobby.handleCompleteFeatureUnlock(fid);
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
  if (fid === 'shop') {
    drawVectorIcon(ctx, 'shop', cx, cy, size, color, 2.1);
  } else if (fid === 'checkin') {
    drawVectorIcon(ctx, 'calendar', cx, cy, size, color, 2.1);
  } else if (fid === 'roster') {
    drawVectorIcon(ctx, 'mapPin', cx, cy, size, color, 2.1);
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

  // Full-bleed pannable 3:4 world map
  const mapW = Math.max(Math.round(W * 1.85), Math.round(H * 1.55 * 0.75));
  const mapH = Math.round((mapW * 4) / 3);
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

  const hudTop = 10 + safeTop + 56;
  const hudMinSafeY = hudTop + 44;
  const hudMaxSafeY = H - safeBottom - 76;

  const addMapHit = (hx, hy, hw, hh, fn) => {
    if (isBlocking) return;
    // Do not intercept touches sitting directly under top header or bottom HUD
    const cy = hy + hh / 2;
    if (cy < 10 + safeTop + 52) return;
    hits.add(hx, hy, hw, hh, fn);
  };

  // Exploration Landmarks in Outer Corners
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

  // Workstation Building Name Tags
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

  // Central Village Wishing Well (51.5%, 54%) -> Claim Accumulated Idle Rewards
  const wellX = ox + 0.515 * mapW;
  const wellY = oy + 0.54 * mapH;
  if (wellX > -70 && wellX < W + 70 && wellY > -40 && wellY < H + 40) {
    const wbW = 86;
    const wbH = 26;
    const wx = wellX - wbW / 2;
    const wy = wellY - wbH / 2;
    const py = draw3DButton(ctx, wx, wy, wbW, wbH, {
      radius: 11,
      topColor: hasClaimable ? '#fef08a' : '#f5e6c8',
      midColor: hasClaimable ? '#fbbf24' : null,
      bottomColor: hasClaimable ? '#d97706' : '#d6b888',
      borderColor: '#3b1e0a',
      borderWidth: 2.2,
      lipColor: '#3b1e0a',
      lipDepth: 2,
    });
    drawVectorIcon(
      ctx,
      'sparkles',
      wx + 15,
      py + wbH / 2,
      13,
      hasClaimable ? '#9a3412' : '#78350f',
      1.8
    );
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = hasClaimable ? '#3b1e0a' : '#4a2810';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('领取收益', wx + 25, py + wbH / 2 + 0.5);

    addMapHit(wx - 4, wy - 4, wbW + 8, wbH + 10, () => lobby.handleClaimIdle());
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

    const bob = pos.moving
      ? Math.abs(Math.sin(hs.simClockMs * 0.012 + idx)) * -3.5
      : isWorking
        ? Math.sin(hs.simClockMs * 0.008 + idx) * 1.8
        : isResting
          ? Math.sin(hs.simClockMs * 0.003 + idx) * 1.2
          : Math.sin(hs.simClockMs * 0.004 + idx) * 1.5;

    const iconSize = isWorking ? 50 : 46;

    // Ground shadow + surprise glow ring
    ctx.save();
    if (surprise) {
      const pulseR = 22 + Math.sin(lobby.animTime * 5) * 3;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.beginPath();
      ctx.ellipse(nx, ny + 18, pulseR, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(26, 15, 7, 0.42)';
    const shScale = pos.moving ? 0.88 + Math.sin(hs.simClockMs * 0.012 + idx) * 0.12 : 1;
    ctx.beginPath();
    ctx.ellipse(nx, ny + 18, 17 * shScale, 4.2 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Character sprite (flip horizontal when moving left)
    ctx.save();
    ctx.translate(nx, ny + bob);
    if (pos.facingLeft && pos.moving) {
      ctx.scale(-1, 1);
    }
    drawNpcIcon(ctx, npcId, 0, 0, iconSize);
    ctx.restore();

    // Station work tool accent
    if (isWorking) {
      drawStationWorkTool(ctx, cfg.stationId, nx + 18, ny + 6 + bob, lobby.animTime + idx);
    }

    // Upgradable badge
    if (canUpgrade && !surprise) {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(nx + 17, ny - 16 + bob, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 10px ${FONT_NUM}`;
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↑', nx + 17, ny - 15.5 + bob);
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
      const cy = ny - 42 + bob;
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
      const cy = ny - 40 + bob;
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

    // Tap NPC -> collect surprise directly OR inspect NPC
    addMapHit(nx - 26, ny - (surprise ? 58 : 30), 52, surprise ? 96 : 68, () => {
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

  // Register Drag Pan on whole map viewport when no blocking modal
  if (!isBlocking) {
    hits.addPan(0, 0, W, H, hs.pan, minX, maxX, minY, maxY);
  }

  // Top Canopy Scrim for Overlaid Resource Header & HUD
  ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, 114 + safeTop, [
    [0, 'rgba(2, 6, 23, 0.72)'],
    [0.65, 'rgba(2, 6, 23, 0.25)'],
    [1, 'rgba(2, 6, 23, 0)'],
  ]);
  ctx.fillRect(0, 0, W, 114 + safeTop);

  // Floating Homeland HUD (hidden during HOMELAND_1/2/3 tutorial speech dialogs)
  if (!inTutorialOverlay) {
    const hudY = 66 + safeTop;
    const btnSize = 36;
    const gap = 6;
    let lx = 10;

    // Left HUD 1: Upgrade Weapons (FORCE_UPGRADE / STAGE_3_REMATCH / DONE)
    if (
      save.tutorialStep === 'FORCE_UPGRADE' ||
      save.tutorialStep === 'STAGE_3_REMATCH' ||
      save.tutorialStep === 'DONE'
    ) {
      const highlightUpg =
        save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce;
      draw3DButton(ctx, lx, hudY, btnSize, btnSize, {
        radius: 10,
        topColor: '#3b2563',
        bottomColor: '#2b1b47',
        borderColor: highlightUpg ? '#fde047' : 'rgba(196, 181, 253, 0.75)',
        borderWidth: 2,
        lipColor: '#160b29',
        lipDepth: 2,
      });
      drawVectorIcon(ctx, 'shield', lx + btnSize / 2, hudY + btnSize / 2, 18, '#fcd34d', 2.2);
      if (highlightUpg && !isBlocking) {
        drawTutorialGuideArrow(ctx, lx + btnSize / 2, hudY + btnSize + 28, '点击进入上阵强化', lobby.animTime, {
          maxW: W,
        });
      }
      if (!isBlocking) {
        hits.add(lx, hudY, btnSize, btnSize, () => {
          soundFX.playClick();
          lobby.activeTab = 'UPGRADE';
        });
      }
      lx += btnSize + gap;
    }

    // Left HUD 2: Shop (unlocked at Stage 5)
    const shopUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'shop';
    if (lobby.hasShopUnlocked || shopUnlocking) {
      hs.hudAnchors.shop = { x: lx + btnSize / 2, y: hudY + btnSize / 2 };
      const hideBtn =
        shopUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = shopUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isGuided = !shopUnlocking && save.guidedFeature === 'shop';

      if (!hideBtn) {
        const sScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        ctx.translate(lx + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(sScale, sScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#4f212f',
          bottomColor: '#381822',
          borderColor: isEmerging || isGuided ? '#fde047' : 'rgba(253, 164, 175, 0.75)',
          borderWidth: 2,
          lipColor: '#1f0a11',
          lipDepth: 2,
        });
        drawVectorIcon(ctx, 'shop', 0, 0, 18, '#fda4af', 2.2);
        ctx.restore();

        if (isEmerging) {
          drawEmergingSparks(ctx, lx + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#fde047');
        }
        if (isGuided && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            lx + btnSize / 2,
            hudY + btnSize + 28,
            FEATURE_UNLOCK_CONFIGS.shop.guideText,
            lobby.animTime,
            { maxW: W }
          );
        }
        if (!isBlocking) {
          hits.add(lx, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            if (isGuided) lobby.handleDismissFeatureGuide('shop');
            lobby.activeTab = 'SHOP';
          });
        }
      }
      lx += btnSize + gap;
    }

    // Left HUD 3: Partner Roster (always visible after tutorial DONE)
    if (save.tutorialStep === 'DONE') {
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
      if (!isBlocking) {
        hits.add(lx, hudY, btnSize, btnSize, () => {
          soundFX.playClick();
          hs.showRosterModal = true;
        });
      }
    }

    // Right HUD Group (from right edge inward): Rules, Settings, Codex, Checkin
    let rx = W - 10 - btnSize;

    // Rules (?) (Stage 7 alongside Codex)
    if (lobby.hasCodexUnlocked) {
      draw3DButton(ctx, rx, hudY, btnSize, btnSize, {
        radius: 10,
        topColor: '#1e293b',
        bottomColor: '#0f172a',
        borderColor: 'rgba(100, 116, 139, 0.75)',
        borderWidth: 2,
        lipColor: null,
        lipDepth: 0,
      });
      drawVectorIcon(ctx, 'helpCircle', rx + btnSize / 2, hudY + btnSize / 2, 18, '#fcd34d', 2.2);
      if (!isBlocking) {
        hits.add(rx, hudY, btnSize, btnSize, () => {
          soundFX.playClick();
          hs.showRulesModal = true;
        });
      }
      rx -= btnSize + gap;

      // Settings
      draw3DButton(ctx, rx, hudY, btnSize, btnSize, {
        radius: 10,
        topColor: '#1e293b',
        bottomColor: '#0f172a',
        borderColor: 'rgba(100, 116, 139, 0.75)',
        borderWidth: 2,
        lipColor: null,
        lipDepth: 0,
      });
      drawVectorIcon(ctx, 'settings', rx + btnSize / 2, hudY + btnSize / 2, 18, '#e2e8f0', 2.2);
      if (!isBlocking) {
        hits.add(rx, hudY, btnSize, btnSize, () => {
          soundFX.playClick();
          lobby.modal = 'SETTINGS';
          lobby.refreshCloudMeta();
        });
      }
      rx -= btnSize + gap;
    }

    // Codex (Stage 7)
    const codexUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'codex';
    if (lobby.hasCodexUnlocked || codexUnlocking) {
      hs.hudAnchors.codex = { x: rx + btnSize / 2, y: hudY + btnSize / 2 };
      const hideBtn =
        codexUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = codexUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isGuided = !codexUnlocking && save.guidedFeature === 'codex';

      if (!hideBtn) {
        const cScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        ctx.translate(rx + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(cScale, cScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#1e293b',
          bottomColor: '#0f172a',
          borderColor: isEmerging || isGuided ? '#fde047' : 'rgba(251, 191, 36, 0.6)',
          borderWidth: 2,
          lipColor: null,
          lipDepth: 0,
        });
        drawVectorIcon(ctx, 'book', 0, 0, 18, '#fcd34d', 2.2);
        ctx.restore();

        if (isEmerging) {
          drawEmergingSparks(ctx, rx + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#7dd3fc');
        }
        if (isGuided && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            rx + btnSize / 2,
            hudY + btnSize + 28,
            FEATURE_UNLOCK_CONFIGS.codex.guideText,
            lobby.animTime,
            { maxW: W }
          );
        }
        if (!isBlocking) {
          hits.add(rx, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            if (isGuided) lobby.handleDismissFeatureGuide('codex');
            lobby.modal = 'CODEX';
          });
        }
      }
      rx -= btnSize + gap;
    }

    // Check-in (Stage 4)
    const checkinUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'checkin';
    if (lobby.hasCheckinUnlocked || checkinUnlocking) {
      hs.hudAnchors.checkin = { x: rx + btnSize / 2, y: hudY + btnSize / 2 };
      const hideBtn =
        checkinUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = checkinUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isGuided = !checkinUnlocking && save.guidedFeature === 'checkin';

      if (!hideBtn) {
        const chScale = isEmerging ? 0.65 + Math.min(1, hs.unlockAnim.elapsed * 2.5) * 0.38 : 1;
        ctx.save();
        ctx.translate(rx + btnSize / 2, hudY + btnSize / 2);
        ctx.scale(chScale, chScale);
        draw3DButton(ctx, -btnSize / 2, -btnSize / 2, btnSize, btnSize, {
          radius: 10,
          topColor: '#1e293b',
          bottomColor: '#0f172a',
          borderColor: isEmerging || isGuided ? '#fde047' : 'rgba(251, 113, 133, 0.65)',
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
          ctx.arc(rx + btnSize - 2, hudY + 2, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (isEmerging) {
          drawEmergingSparks(ctx, rx + btnSize / 2, hudY + btnSize / 2, hs.unlockAnim.elapsed, '#fda4af');
        }
        if (isGuided && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            rx + btnSize / 2,
            hudY + btnSize + 28,
            FEATURE_UNLOCK_CONFIGS.checkin.guideText,
            lobby.animTime,
            { maxW: W }
          );
        }
        if (!isBlocking) {
          hits.add(rx, hudY, btnSize, btnSize, () => {
            soundFX.playClick();
            if (isGuided) lobby.handleDismissFeatureGuide('checkin');
            lobby.modal = 'CHECKIN';
          });
        }
      }
    }

    // Bottom-Center 出击 (Launch Battle) + Stage < / > Switcher
    const isBoss = currentStage.isMajorBoss;
    const btnW = 164;
    const btnH = 58;
    const btnX = Math.round((W - btnW) / 2);
    const btnY = Math.round(H - safeBottom - 12 - btnH);

    // Stage Switcher Arrows (unlocked at Stage 6 as 'roster')
    const rosterUnlocking = hs.unlockAnim && hs.unlockAnim.featureId === 'roster';
    if ((lobby.hasRosterUnlocked || rosterUnlocking) && save.maxUnlockedStage > 1) {
      const arrowSize = 36;
      const leftArrowX = btnX - 10 - arrowSize;
      const rightArrowX = btnX + btnW + 10;
      const arrowY = btnY + btnH - arrowSize - 4;

      hs.hudAnchors.roster = { x: leftArrowX + arrowSize / 2, y: arrowY + arrowSize / 2 };

      const hideBtn =
        rosterUnlocking &&
        (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING');
      const isEmerging = rosterUnlocking && hs.unlockAnim.phase === 'EMERGING';
      const isGuided = !rosterUnlocking && save.guidedFeature === 'roster';

      if (!hideBtn) {
        const canPrev = save.selectedStage > 1;
        const canNext = save.selectedStage < save.maxUnlockedStage;

        ctx.save();
        if (!canPrev) ctx.globalAlpha = 0.42;
        draw3DButton(ctx, leftArrowX, arrowY, arrowSize, arrowSize, {
          radius: 10,
          topColor: '#fcd34d',
          bottomColor: '#f59e0b',
          borderColor: isEmerging || isGuided ? '#ffffff' : '#451a03',
          borderWidth: 2.2,
          lipColor: '#451a03',
          lipDepth: 3,
        });
        drawVectorIcon(ctx, 'chevronLeft', leftArrowX + arrowSize / 2, arrowY + arrowSize / 2, 18, '#451a03', 3);
        ctx.restore();

        ctx.save();
        if (!canNext) ctx.globalAlpha = 0.42;
        draw3DButton(ctx, rightArrowX, arrowY, arrowSize, arrowSize, {
          radius: 10,
          topColor: '#fcd34d',
          bottomColor: '#f59e0b',
          borderColor: isEmerging ? '#ffffff' : '#451a03',
          borderWidth: 2.2,
          lipColor: '#451a03',
          lipDepth: 3,
        });
        drawVectorIcon(ctx, 'chevronRight', rightArrowX + arrowSize / 2, arrowY + arrowSize / 2, 18, '#451a03', 3);
        ctx.restore();

        if (isEmerging) {
          drawEmergingSparks(ctx, leftArrowX + arrowSize / 2, arrowY + arrowSize / 2, hs.unlockAnim.elapsed, '#fde047');
        }
        if (isGuided && !isBlocking) {
          drawTutorialGuideArrow(
            ctx,
            leftArrowX + arrowSize / 2,
            arrowY - 4,
            FEATURE_UNLOCK_CONFIGS.roster.guideText,
            lobby.animTime,
            { maxW: W }
          );
        }
        if (!isBlocking) {
          if (canPrev) {
            hits.add(leftArrowX, arrowY, arrowSize, arrowSize + 3, () => {
              if (isGuided) lobby.handleDismissFeatureGuide('roster');
              lobby.handleSelectStage(Math.max(1, save.selectedStage - 1));
            });
          }
          if (canNext) {
            hits.add(rightArrowX, arrowY, arrowSize, arrowSize + 3, () => {
              if (isGuided) lobby.handleDismissFeatureGuide('roster');
              lobby.handleSelectStage(Math.min(save.maxUnlockedStage, save.selectedStage + 1));
            });
          }
        }
      }
    }

    // Highlight arrow when Stage 3 Rematch is ready after FORCE_UPGRADE
    if (
      save.tutorialStep === 'FORCE_UPGRADE' &&
      save.tutorialUpgradedInForce &&
      !isBlocking
    ) {
      drawTutorialGuideArrow(
        ctx,
        btnX + btnW / 2,
        btnY - 4,
        '战力提升！点击出击第 3 关救回村民',
        lobby.animTime,
        { maxW: W }
      );
    }

    if (isBoss) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.roundRect(btnX - 4, btnY - 3, btnW + 8, btnH + 9, 18);
      ctx.fill();
      ctx.restore();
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

    if (!isBlocking) {
      hits.add(btnX, btnY, btnW, btnH + 4, () => lobby.handleLaunchGame('normal'));
    }

    // Bottom-Left Compact Vertical Yield Column (no backdrop panel, no hourly rates)
    const yieldRows = [
      { type: 'coin', val: `${rewards.coins}`, color: '#fcd34d' },
      { type: 'gem', val: `${rewards.gems}`, color: '#6ee7b7' },
      { type: 'shard', val: `${rewards.weaponShards}`, color: '#67e8f9' },
      { type: 'meat', val: `${rewards.stamina}`, color: '#fdba74' },
      { type: 'ticket', val: `${rewards.tickets}`, color: '#fef08a' },
    ];
    const startYy = H - safeBottom - 10 - yieldRows.length * 16;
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
  if (isTutOverlay) {
    renderHomelandTutorialBubble(ctx, W, H, hits, lobby);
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
  const meta = FEATURE_UNLOCK_CONFIGS[anim.featureId];
  if (!meta) return;

  if (anim.phase === 'POPUP') {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const { mx, my, mw, mh } = computeModalBox(W, H, 332, 338, {
      minMarginX: 18,
      minTop: 40,
      maxBot: H - 40,
    });

    ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
      [0, '#2b2042'],
      [0.5, '#1d1831'],
      [1, '#131122'],
    ]);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 26);
    ctx.fill();
    ctx.stroke();

    // Rotating subtle sunburst
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mx + 2, my + 2, mw - 4, mh - 4, 24);
    ctx.clip();
    const rcx = W / 2;
    const rcy = my + 78;
    ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
    for (let i = 0; i < 12; i++) {
      const a0 = lobby.animTime * 0.4 + (i * Math.PI) / 6;
      const a1 = a0 + Math.PI / 12;
      ctx.beginPath();
      ctx.moveTo(rcx, rcy);
      ctx.lineTo(rcx + Math.cos(a0) * 180, rcy + Math.sin(a0) * 180);
      ctx.lineTo(rcx + Math.cos(a1) * 180, rcy + Math.sin(a1) * 180);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // "新功能解锁" badge
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 44, my + 16, 88, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('新功能解锁', W / 2, my + 27);

    // Big Golden Icon Tile + NPC Avatar Corner Badge
    const boxSize = 76;
    const bx = W / 2 - boxSize / 2;
    const by = my + 50;
    draw3DButton(ctx, bx, by, boxSize, boxSize, {
      radius: 16,
      topColor: '#fcd34d',
      midColor: '#fbbf24',
      bottomColor: '#f97316',
      borderColor: '#3b1e0a',
      borderWidth: 3,
      lipColor: '#78350f',
      lipDepth: 5,
    });
    drawFeatureHudIcon(ctx, anim.featureId, W / 2, by + boxSize / 2, 38, '#ffffff');

    const npcBx = W / 2 + boxSize / 2 + 8;
    const npcBy = by + boxSize - 10;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(npcBx - 20, npcBy - 20, 40, 40, 10);
    ctx.fill();
    ctx.stroke();
    drawNpcIcon(ctx, meta.npcId, npcBx, npcBy, 34);

    drawOutlinedText(ctx, meta.title, W / 2, by + boxSize + 28, {
      font: `800 22px ${FONT_STACK}`,
      fill: '#fcd34d',
      stroke: '#0b0d14',
      lineWidth: 3.5,
    });
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#67e8f9';
    ctx.fillText(meta.subtitle, W / 2, by + boxSize + 51);

    // Description Card
    const dY = by + boxSize + 68;
    ctx.font = `600 11.5px ${FONT_STACK}`;
    const dLines = wrapLines(ctx, meta.description, mw - 56);
    const dH = Math.max(54, dLines.length * 17 + 16);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(mx + 18, dY, mw - 36, dH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'left';
    dLines.forEach((ln, li) => ctx.fillText(ln, mx + 28, dY + 18 + li * 17));

    // Confirm Button
    const cBtnY = my + mh - 56;
    const cBtnW = mw - 36;
    const py = draw3DButton(ctx, mx + 18, cBtnY, cBtnW, 40, {
      radius: 14,
      topColor: '#4ade80',
      midColor: '#22c55e',
      bottomColor: '#16a34a',
      borderColor: '#0b0d14',
      borderWidth: 2.5,
      lipColor: '#14532d',
      lipDepth: 4,
    });
    drawOutlinedText(ctx, '收下并解锁功能', W / 2, py + 20.5, {
      font: `800 15px ${FONT_STACK}`,
      lineWidth: 3,
    });

    hits.add(mx + 18, cBtnY, cBtnW, 44, () => {
      soundFX.playGateBuff();
      const anchor = (hs.hudAnchors && hs.hudAnchors[anim.featureId]) || {
        x: W / 2,
        y: 80,
      };
      anim.phase = 'FLYING';
      anim.elapsed = 0;
      anim.targetX = anchor.x;
      anim.targetY = anchor.y;
    });
    return;
  }

  // Phase: FLYING -> flies directly to HUD icon coordinates and vanishes into it
  const tRaw = Math.min(1, anim.elapsed / 0.54);
  const easeOut = 1 - Math.pow(1 - tRaw, 3);
  const cx = W / 2 + (anim.targetX - W / 2) * easeOut;
  const cy = H / 2 + (anim.targetY - H / 2) * easeOut;
  const scale = 1.22 + (0.3 - 1.22) * easeOut;
  const alpha = Math.max(0.08, 1 - Math.max(0, (tRaw - 0.15) / 0.85) * 0.9);
  const box = 64;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
  ctx.shadowBlur = 22;
  draw3DButton(ctx, -box / 2, -box / 2, box, box, {
    radius: 15,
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

function renderHomelandTutorialBubble(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const step = save.tutorialStep;
  const isH1 = step === 'HOMELAND_1';
  const isH2 = step === 'HOMELAND_2';
  const unlockedNpcs = save.unlockedNpcs || [];
  const primaryNpc = isH1
    ? unlockedNpcs[0] || 'npc_scout'
    : isH2
      ? unlockedNpcs[unlockedNpcs.length - 1] || 'npc_forager'
      : unlockedNpcs[0] || 'npc_scout';
  const speakerCfg = NPCS[primaryNpc] || NPCS.npc_scout;
  const giftHeroId = isH1 ? 'needle' : isH2 ? 'pea' : null;
  const giftHero = giftHeroId ? HEROES[giftHeroId] : null;
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;

  const badgeText = isH1
    ? '劫后重逢 · 小镇守望'
    : isH2
      ? '老街回暖 · 新的援手'
      : '别气馁 · 工坊点火';
  const storyText = isH1
    ? '「恩人，总算活着回到镇口了！以后我就在哨塔和石道边帮您看着镇子——哪怕您出门清剿怪物或歇息时，我们获救的街坊也会默默守望、烧火攒补给等您来取！临行前请收下第二枚「红线银针」子弹，继续去救救大家吧！」'
    : isH2
      ? '「风车街口又听见大家的笑声啦！多亏您一路杀穿林道，刚凑回来的伙伴已经在镇上替战车打磨补给了。前面关卡的领主披了厚甲，还把另一位村民困在法阵里！这枚「连发豌豆炮」请您带上，快迎战第 3 关吧！」'
      : '「快扶住！刚才第 3 关那头领主的硬甲太邪门，差点把战车撞散……但千万别放弃！我和街坊们连夜修通了「武器强化与上阵台」，还翻出了升级三种子弹的全部碎片和金币，快把子弹强化起来再杀回去救人！」';

  const cardW = Math.min(392, W - 20);
  const textMaxW = cardW - 102;
  ctx.font = `700 11.5px ${FONT_STACK}`;
  const lines = wrapLines(ctx, storyText, textMaxW);
  const textBlockH = Math.max(76, lines.length * 16 + 24);
  const cardH = Math.min(H - 120, textBlockH + 132);
  const cx = Math.round((W - cardW) / 2);
  const cy = Math.round(H - safeBottom - 12 - cardH);

  hits.add(0, 0, W, H, () => {});

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#fff7e2';
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cardW, cardH, 22);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // NPC Portrait Box + Name Pill
  const avX = cx + 14;
  const avY = cy + 14;
  ctx.fillStyle = '#fef0c7';
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(avX, avY, 62, 62, 14);
  ctx.fill();
  ctx.stroke();
  drawNpcIcon(ctx, primaryNpc, avX + 31, avY + 31, 52);

  ctx.fillStyle = '#3b1e0a';
  ctx.beginPath();
  ctx.roundRect(avX + 5, avY + 66, 52, 16, 8);
  ctx.fill();
  ctx.font = `800 10px ${FONT_STACK}`;
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(speakerCfg.name, avX + 31, avY + 74.5);

  // Badge pill + Story paragraph
  const tx = cx + 86;
  ctx.fillStyle = 'rgba(253, 230, 138, 0.85)';
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(tx, avY, 132, 18, 9);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'sparkles', tx + 11, avY + 9, 10, '#b45309', 2);
  ctx.font = `800 10px ${FONT_STACK}`;
  ctx.fillStyle = '#78350f';
  ctx.textAlign = 'left';
  ctx.fillText(badgeText, tx + 20, avY + 9.5);

  ctx.font = `700 11.5px ${FONT_STACK}`;
  ctx.fillStyle = '#3b1e0a';
  lines.forEach((ln, li) => {
    ctx.fillText(ln, tx, avY + 30 + li * 16);
  });

  // Gift Strip
  const stripY = cy + cardH - 102;
  const stripW = cardW - 28;
  ctx.fillStyle = 'rgba(253, 230, 138, 0.58)';
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx + 14, stripY, stripW, 44, 13);
  ctx.fill();
  ctx.stroke();

  if (giftHero) {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx + 22, stripY + 5, 34, 34, 8);
    ctx.fill();
    ctx.stroke();
    drawHeroIcon(ctx, giftHero.id, cx + 39, stripY + 22, 28);

    ctx.textAlign = 'left';
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#78350f';
    ctx.fillText(`获赠新子弹：${giftHero.name}（自动上阵）`, cx + 64, stripY + 15);
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = '#92400e';
    ctx.fillText(giftHero.attackSummary, cx + 64, stripY + 31, stripW - 72);
  } else {
    const trio = ['bullet', 'needle', 'pea'];
    trio.forEach((hid, idx) => {
      const hx = cx + 22 + idx * 72;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(hx, stripY + 10, 66, 24, 6);
      ctx.fill();
      ctx.stroke();
      drawHeroIcon(ctx, hid, hx + 13, stripY + 22, 18);
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.fillText('碎片足额', hx + 24, stripY + 22.5);
    });
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = '#78350f';
    ctx.textAlign = 'right';
    ctx.fillText('解锁「上阵强化」', cx + cardW - 22, stripY + 22.5);
  }

  // CTA Button
  const btnY = cy + cardH - 50;
  const btnW = cardW - 28;
  const py = draw3DButton(ctx, cx + 14, btnY, btnW, 38, {
    radius: 14,
    topColor: '#4ade80',
    midColor: '#22c55e',
    bottomColor: '#15803d',
    borderColor: '#3b1e0a',
    borderWidth: 2.4,
    lipColor: '#14532d',
    lipDepth: 3,
  });
  const btnLabel = isH1
    ? '收下「红线银针」· 前往第 2 关'
    : isH2
      ? '收下「连发豌豆炮」· 迎战第 3 关'
      : '打开「上阵强化」升级子弹';
  drawOutlinedText(ctx, btnLabel, W / 2, py + 19.5, {
    font: `800 13.5px ${FONT_STACK}`,
    stroke: '#14532d',
    lineWidth: 2.8,
  });

  hits.add(cx + 14, btnY, btnW, 42, () => {
    soundFX.playChestUnlock();
    lobby.handleTutorialHomelandAction(step);
  });
}

module.exports = {
  CAMP_ROAD_GRAPH,
  STATION_ANCHORS,
  updateHomelandState,
  renderHomelandTab,
  renderHomelandModals,
};
