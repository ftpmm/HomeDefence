const {
  CAMP_STATIONS,
  EXPLORATION_LANDMARKS,
  GAME_IMAGES,
  HEROES,
  MAX_IDLE_HOURS,
  MAX_IDLE_SLOTS,
  NPCS,
  NPC_MAX_LEVEL,
  NPC_ORDER,
  getNpcShardsRequired,
  getTutorialUiFlags,
} = require('../data/gameData');
const { soundFX } = require('../utils/sound');
const { getImage } = require('../utils/spriteLoader');
const {
  FONT_NUM,
  FONT_STACK,
  draw3DButton,
  drawCoverImage,
  drawHeroIcon,
  drawNpcIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawShardIcon,
  drawVectorIcon,
  makeLinearGradient,
  wrapLines,
  getLobbyModalBounds,
  computeModalBox,
} = require('../utils/canvasUi');
const {
  calculateAccumulatedIdleRewards,
  formatIdleDuration,
  getNpcRarityLabel,
} = require('../utils/idleSystem');

const CAMP_ROAD_GRAPH = {
  lane_nw_mine: { x: 35, y: 24, neighbors: ['lane_n_gate'] },
  lane_n_gate: { x: 54, y: 27.5, neighbors: ['lane_nw_mine', 'lane_n_mid', 'lane_ne_curve'] },
  lane_n_mid: { x: 50, y: 32, neighbors: ['lane_n_gate', 'street_upper_mid'] },
  lane_ne_curve: { x: 65, y: 26.5, neighbors: ['lane_n_gate', 'lane_ne_wood', 'street_upper_e'] },
  lane_ne_wood: { x: 75, y: 22.5, neighbors: ['lane_ne_curve'] },

  street_forge_door: { x: 31, y: 38, neighbors: ['street_upper_w'] },
  street_upper_w: {
    x: 35,
    y: 42.5,
    neighbors: ['street_forge_door', 'street_upper_mid', 'street_west_bend'],
  },
  street_upper_mid: {
    x: 49,
    y: 38,
    neighbors: ['lane_n_mid', 'street_upper_w', 'street_upper_e'],
  },
  street_upper_e: {
    x: 62,
    y: 38,
    neighbors: ['lane_ne_curve', 'street_upper_mid', 'street_med_front'],
  },
  street_med_front: {
    x: 72,
    y: 41.5,
    neighbors: ['street_upper_e', 'street_east_bend'],
  },

  street_west_bend: {
    x: 30,
    y: 45,
    neighbors: ['street_upper_w', 'street_west_stone', 'plaza_w'],
  },
  street_west_stone: {
    x: 20,
    y: 47,
    neighbors: ['street_west_bend', 'street_west_bench'],
  },
  street_west_bench: {
    x: 25,
    y: 57,
    neighbors: ['street_west_stone', 'street_sw_fork', 'plaza_lane_w'],
  },
  street_sw_curve: {
    x: 33,
    y: 66,
    neighbors: ['plaza_lane_w', 'street_sw_fork'],
  },
  street_sw_fork: {
    x: 28,
    y: 70,
    neighbors: ['street_west_bench', 'street_sw_curve', 'street_sw_south'],
  },
  street_sw_south: {
    x: 34,
    y: 77,
    neighbors: ['street_sw_fork', 'market_apron_w'],
  },

  street_east_bend: {
    x: 77,
    y: 45,
    neighbors: ['street_med_front', 'street_east_lamp', 'street_east_herb'],
  },
  street_east_lamp: {
    x: 69,
    y: 48.5,
    neighbors: ['street_east_bend', 'plaza_e', 'plaza_lane_e'],
  },
  street_east_herb: {
    x: 76,
    y: 61,
    neighbors: ['street_east_bend', 'street_se_curve'],
  },
  street_se_curve: {
    x: 69,
    y: 65,
    neighbors: ['street_east_herb', 'plaza_lane_e', 'street_se_fork'],
  },
  street_se_fork: {
    x: 72,
    y: 73,
    neighbors: ['street_se_curve', 'market_apron_e', 'pier_approach'],
  },

  plaza_w: {
    x: 41,
    y: 51,
    neighbors: ['street_west_bend', 'plaza_sw', 'plaza_lane_w'],
  },
  plaza_sw: {
    x: 44,
    y: 57,
    neighbors: ['plaza_w', 'plaza_s', 'plaza_lane_w'],
  },
  plaza_s: {
    x: 52,
    y: 58,
    neighbors: ['plaza_sw', 'plaza_se'],
  },
  plaza_se: {
    x: 60,
    y: 56.5,
    neighbors: ['plaza_s', 'plaza_e', 'plaza_lane_e'],
  },
  plaza_e: {
    x: 62,
    y: 51,
    neighbors: ['plaza_se', 'street_east_lamp'],
  },
  plaza_lane_w: {
    x: 37,
    y: 58.5,
    neighbors: ['street_west_bench', 'plaza_w', 'plaza_sw', 'street_sw_curve'],
  },
  plaza_lane_e: {
    x: 65,
    y: 58,
    neighbors: ['street_east_lamp', 'plaza_se', 'street_se_curve'],
  },

  market_apron_w: {
    x: 42,
    y: 81.5,
    neighbors: ['street_sw_south', 'market_apron_mid'],
  },
  market_apron_mid: {
    x: 53,
    y: 82.5,
    neighbors: ['market_apron_w', 'market_apron_e'],
  },
  market_apron_e: {
    x: 64,
    y: 80.5,
    neighbors: ['market_apron_mid', 'street_se_fork', 'pier_approach'],
  },
  pier_approach: {
    x: 74,
    y: 80,
    neighbors: ['market_apron_e', 'street_se_fork'],
  },
};

const START_ROAD_NODES = [
  'plaza_s',
  'plaza_w',
  'plaza_e',
  'plaza_lane_w',
  'plaza_lane_e',
  'street_upper_mid',
  'street_west_bench',
  'street_east_lamp',
  'market_apron_mid',
  'market_apron_w',
];

const STATION_MULTI_OFFSETS = [
  { dx: 0, dy: 0 },
  { dx: -4.4, dy: 1.0 },
  { dx: 4.4, dy: 1.0 },
  { dx: 0, dy: 2.5 },
];

const RARITY_STYLE = {
  common: {
    border: 'rgba(132, 204, 22, 0.6)',
    bg: 'rgba(26, 46, 5, 0.42)',
    badgeText: '#bef264',
    badgeBg: 'rgba(132, 204, 22, 0.2)',
  },
  uncommon: {
    border: 'rgba(56, 189, 248, 0.6)',
    bg: 'rgba(8, 47, 73, 0.42)',
    badgeText: '#7dd3fc',
    badgeBg: 'rgba(14, 165, 233, 0.22)',
  },
  epic: {
    border: 'rgba(192, 132, 252, 0.65)',
    bg: 'rgba(59, 7, 100, 0.42)',
    badgeText: '#d8b4fe',
    badgeBg: 'rgba(168, 85, 247, 0.22)',
  },
  rare: {
    border: 'rgba(251, 191, 36, 0.7)',
    bg: 'rgba(69, 26, 3, 0.42)',
    badgeText: '#fcd34d',
    badgeBg: 'rgba(245, 158, 11, 0.22)',
  },
  mythic: {
    border: 'rgba(251, 113, 133, 0.75)',
    bg: 'rgba(76, 5, 25, 0.45)',
    badgeText: '#fda4af',
    badgeBg: 'rgba(244, 63, 94, 0.25)',
  },
};

function ensureHomelandState(lobby) {
  if (!lobby.homelandState) {
    lobby.homelandState = {
      pan: { x: 0, y: 0, initialized: false, minX: 0, maxX: 0, minY: 0, maxY: 0 },
      roamPositions: {},
      filterMode: 'all',
      inspectNpc: null,
      inspectLandmark: null,
      showRosterModal: false,
      showRulesModal: false,
      rosterScroll: { offset: 0, maxScroll: 0 },
    };
  }
  return lobby.homelandState;
}

function getStationName(stationId) {
  const st = CAMP_STATIONS.find((s) => s.id === stationId);
  return st ? st.name : '家园岗位';
}

function drawStationWorkTool(ctx, stationId, cx, cy, size) {
  if (stationId === 'forge') {
    drawVectorIcon(ctx, 'hammer', cx, cy, size, '#fcd34d', 2);
  } else if (stationId === 'watchtower') {
    drawVectorIcon(ctx, 'eye', cx, cy, size, '#7dd3fc', 2);
  } else if (stationId === 'medical') {
    drawVectorIcon(ctx, 'heartPulse', cx, cy, size, '#67e8f9', 2);
  } else if (stationId === 'kitchen') {
    drawVectorIcon(ctx, 'flame', cx, cy, size, '#fdba74', 2);
  } else if (stationId === 'alchemy') {
    drawVectorIcon(ctx, 'flask', cx, cy, size, '#d8b4fe', 2);
  } else {
    drawVectorIcon(ctx, 'coins', cx, cy, size, '#fef08a', 2);
  }
}

function updateHomelandState(lobby, dt) {
  const hs = ensureHomelandState(lobby);
  const save = lobby.save || {};
  const unlockedSet = new Set(save.unlockedNpcs || []);
  const assignedSet = new Set(
    (save.idleAssignedNpcs || []).filter((id) => unlockedSet.has(id) && NPCS[id])
  );
  const roamingNpcs = (save.unlockedNpcs || []).filter(
    (id) => NPCS[id] && !assignedSet.has(id)
  );

  const roamMap = hs.roamPositions;
  Object.keys(roamMap).forEach((id) => {
    if (!roamingNpcs.includes(id)) {
      delete roamMap[id];
    }
  });

  const dtMs = Math.max(1, Math.min(80, dt * 1000));
  roamingNpcs.forEach((id, idx) => {
    const startId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
    const startNode = CAMP_ROAD_GRAPH[startId];
    let st = roamMap[id];
    if (!st) {
      st = {
        nodeId: startId,
        x: startNode.x,
        y: startNode.y,
        fromX: startNode.x,
        fromY: startNode.y,
        toX: startNode.x,
        toY: startNode.y,
        facingLeft: idx % 2 === 1,
        moving: false,
        elapsedMs: 0,
        moveDurationMs: 1200,
        pauseLeftMs: 450 + idx * 350,
        chatter: null,
      };
      roamMap[id] = st;
    }

    if (st.moving) {
      st.elapsedMs += dtMs;
      const t = Math.min(1, st.elapsedMs / Math.max(1, st.moveDurationMs));
      st.x = st.fromX + (st.toX - st.fromX) * t;
      st.y = st.fromY + (st.toY - st.fromY) * t;
      if (t >= 1) {
        st.moving = false;
        st.pauseLeftMs = 1100 + Math.random() * 1300;
        const lines = (NPCS[id] && NPCS[id].idleChatter) || ['家园真热闹~'];
        st.chatter =
          Math.random() < 0.36
            ? lines[Math.floor(Math.random() * lines.length)]
            : null;
      }
    } else {
      st.pauseLeftMs -= dtMs;
      if (st.pauseLeftMs <= 0) {
        const curNode = CAMP_ROAD_GRAPH[st.nodeId] || startNode;
        const neighbors = curNode.neighbors;
        const targetId = neighbors[Math.floor(Math.random() * neighbors.length)];
        const targetNode = CAMP_ROAD_GRAPH[targetId] || startNode;
        const tx = targetNode.x + (Math.random() - 0.5) * 1.8;
        const ty = targetNode.y + (Math.random() - 0.5) * 1.4;
        const dist = Math.hypot(tx - st.x, (ty - st.y) * 1.33);
        const durationMs = Math.max(950, Math.min(2600, Math.round(dist * 135)));

        st.nodeId = targetId;
        st.fromX = st.x;
        st.fromY = st.y;
        st.toX = tx;
        st.toY = ty;
        st.facingLeft = Math.abs(tx - st.x) > 0.6 ? tx < st.x : st.facingLeft;
        st.moving = true;
        st.elapsedMs = 0;
        st.moveDurationMs = durationMs;
        st.chatter = null;
      }
    }
  });
}

function renderHomelandTab(ctx, W, H, safeTop, hits, lobby) {
  const hs = ensureHomelandState(lobby);
  const { save } = lobby;
  const nowMs = Date.now();
  const summary = calculateAccumulatedIdleRewards(save, nowMs);
  const { rates, rewards, cappedSec, isFull } = summary;
  const { teamStats } = rates;

  const unlockedSet = new Set(save.unlockedNpcs || []);
  const assignedList = (save.idleAssignedNpcs || []).filter(
    (id) => unlockedSet.has(id) && NPCS[id]
  );
  const assignedSet = new Set(assignedList);
  const roamingNpcs = (save.unlockedNpcs || []).filter(
    (id) => NPCS[id] && !assignedSet.has(id)
  );

  const hasClaimable =
    rewards.coins > 0 ||
    rewards.gems > 0 ||
    rewards.weaponShards > 0 ||
    rewards.stamina > 0 ||
    rewards.tickets > 0;
  const maxAllowedSharePct = (teamStats.chapter1Coeff * 40).toFixed(1);

  // Full-bleed pannable 3:4 homeland village map
  ctx.fillStyle = '#1e311c';
  ctx.fillRect(0, 0, W, H);

  const mapW = Math.round(W * 1.85);
  const mapH = Math.max(Math.round(H * 1.55), Math.round((mapW * 4) / 3));
  const minX = Math.min(0, W - mapW);
  const minY = Math.min(0, H - mapH);
  if (!hs.pan.initialized) {
    hs.pan.x = (W - mapW) / 2;
    hs.pan.y = (H - mapH) / 2;
    hs.pan.initialized = true;
  }
  if (!lobby.hasBlockingModal()) {
    hits.addPan(0, 0, W, H, hs.pan, minX, 0, minY, 0);
  }
  const panX = Math.max(minX, Math.min(0, hs.pan.x));
  const panY = Math.max(minY, Math.min(0, hs.pan.y));

  const addClippedHit = (hx, hy, hw, hh, fn) => {
    const l = Math.max(0, hx);
    const t = Math.max(0, hy);
    const r = Math.min(W, hx + hw);
    const b = Math.min(H, hy + hh);
    if (r > l && b > t) {
      hits.add(l, t, r - l, b - t, fn);
    }
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  const mapImg = getImage(GAME_IMAGES.campWorldMap);
  if (mapImg) {
    drawCoverImage(ctx, mapImg, panX, panY, mapW, mapH, 1);
  }

  // 1. Exploration Landmarks
  EXPLORATION_LANDMARKS.forEach((lm) => {
    const lx = panX + (lm.xPct / 100) * mapW;
    const ly = panY + (lm.yPct / 100) * mapH;
    if (lx < -80 || lx > W + 80 || ly < -60 || ly > H + 60) return;

    ctx.font = `800 11px ${FONT_STACK}`;
    const nameW = ctx.measureText(lm.name).width;
    const pillW = Math.max(66, nameW + 26);
    const pillH = 22;

    ctx.fillStyle = 'rgba(42, 23, 11, 0.92)';
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(lx - pillW / 2, ly - 16, pillW, pillH, 9);
    ctx.fill();
    ctx.stroke();

    drawVectorIcon(ctx, 'compass', lx - pillW / 2 + 12, ly - 5, 12, '#fcd34d', 2);
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(lm.name, lx - pillW / 2 + 21, ly - 5);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(lx - 26, ly + 8, 52, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = '#a5f3fc';
    ctx.textAlign = 'center';
    ctx.fillText('点击探索', lx, ly + 16);

    addClippedHit(lx - pillW / 2 - 4, ly - 20, pillW + 8, 48, () => {
      soundFX.playClick();
      hs.inspectLandmark = lm;
    });
  });

  // 2. Building Name Tags
  CAMP_STATIONS.forEach((st) => {
    const sx = panX + (st.labelXPct / 100) * mapW;
    const sy = panY + (st.labelYPct / 100) * mapH;
    if (sx < -60 || sx > W + 60 || sy < -40 || sy > H + 40) return;

    ctx.font = `800 10px ${FONT_STACK}`;
    const tw = Math.max(46, ctx.measureText(st.name).width + 16);
    ctx.fillStyle = 'rgba(43, 24, 12, 0.88)';
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(sx - tw / 2, sy - 10, tw, 20, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.name, sx, sy);

    addClippedHit(sx - tw / 2 - 4, sy - 14, tw + 8, 28, () => {
      soundFX.playClick();
      hs.filterMode = 'all';
      hs.showRosterModal = true;
    });
  });

  // 3. Central Wishing Well Claim Button (at 51.5%, 54%)
  {
    const cx = panX + 0.515 * mapW;
    const cy = panY + 0.54 * mapH;
    const bw = 88;
    const bh = 28;
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    const py = draw3DButton(ctx, bx, by, bw, bh, {
      radius: 11,
      topColor: hasClaimable ? '#fef08a' : '#f5e6c8',
      midColor: hasClaimable ? '#fbbf24' : '#e7cfa2',
      bottomColor: hasClaimable ? '#d97706' : '#d6b888',
      borderColor: '#3b1e0a',
      borderWidth: 2,
      lipColor: '#3b1e0a',
      lipDepth: 2,
    });
    drawVectorIcon(
      ctx,
      'sparkles',
      bx + 16,
      py + bh / 2,
      13,
      hasClaimable ? '#9a3412' : '#78350f',
      2
    );
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = hasClaimable ? '#3b1e0a' : '#4a2810';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('领取收益', bx + bw / 2 + 8, py + bh / 2);

    addClippedHit(bx - 4, by - 4, bw + 8, bh + 10, () => {
      lobby.handleClaimIdle();
    });
  }

  // 4. Deployed Working NPCs at Stations (Icon-Only In-Duty Marker)
  const stationCounts = {};
  assignedList.forEach((npcId, idx) => {
    const cfg = NPCS[npcId];
    const stCfg =
      CAMP_STATIONS.find((s) => s.id === cfg.stationId) || CAMP_STATIONS[0];
    const countAtStation = stationCounts[stCfg.id] || 0;
    stationCounts[stCfg.id] = countAtStation + 1;
    const offset = STATION_MULTI_OFFSETS[countAtStation % STATION_MULTI_OFFSETS.length];
    const xPct = Math.max(10, Math.min(90, stCfg.xPct + offset.dx));
    const yPct = Math.max(18, Math.min(90, stCfg.yPct + offset.dy));

    const wx = panX + (xPct / 100) * mapW;
    const wy = panY + (yPct / 100) * mapH;
    if (wx < -60 || wx > W + 60 || wy < -80 || wy > H + 60) return;

    const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
    const shards = (save.npcShards && save.npcShards[npcId]) || 0;
    const canUpgrade = lv < NPC_MAX_LEVEL && shards >= getNpcShardsRequired(lv);
    const bob = Math.sin(lobby.animTime * 4.4 + idx * 1.1) * 1.4;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(26, 15, 7, 0.45)';
    ctx.beginPath();
    ctx.ellipse(wx, wy + 5, 19, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sprite anchored onto pad
    drawNpcIcon(ctx, npcId, wx, wy - 19 + bob, 50);

    // Icon-only briefcase badge above head (zero text)
    ctx.fillStyle = makeLinearGradient(ctx, wx - 9, wy - 58, wx - 9, wy - 40, [
      [0, '#6ee7b7'],
      [1, '#059669'],
    ]);
    ctx.strokeStyle = '#2b180c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(wx, wy - 49, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'briefcase', wx, wy - 49, 10, '#020617', 2.4);

    // Station work tool badge at hand
    const toolAngle = Math.sin(lobby.animTime * 5 + idx) * 0.16;
    ctx.save();
    ctx.translate(wx + 21, wy - 8 + bob * 0.6);
    ctx.rotate(toolAngle);
    ctx.fillStyle = 'rgba(36, 20, 10, 0.92)';
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawStationWorkTool(ctx, stCfg.id, 0, 0, 11);
    ctx.restore();

    if (canUpgrade) {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(wx + 19, wy - 36, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 9px ${FONT_STACK}`;
      ctx.fillStyle = '#020617';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↑', wx + 19, wy - 36);
    }

    // Name + Level tag
    const tagStr = `${cfg.name} Lv.${lv}`;
    ctx.font = `800 10px ${FONT_STACK}`;
    const tagW = Math.max(54, ctx.measureText(tagStr).width + 12);
    ctx.fillStyle = 'rgba(28, 18, 11, 0.9)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(wx - tagW / 2, wy + 9, tagW, 17, 6);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(cfg.name, wx - 11, wy + 17.5);
    ctx.font = `800 9.5px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.fillText(`Lv.${lv}`, wx + tagW / 2 - 15, wy + 17.5);

    addClippedHit(wx - 28, wy - 58, 56, 86, () => {
      soundFX.playClick();
      hs.inspectNpc = npcId;
    });
  });

  // 5. Free-Roaming Unassigned NPCs Strictly Along Roads
  roamingNpcs.forEach((npcId, idx) => {
    const cfg = NPCS[npcId];
    const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
    const shards = (save.npcShards && save.npcShards[npcId]) || 0;
    const canUpgrade = lv < NPC_MAX_LEVEL && shards >= getNpcShardsRequired(lv);
    const fallbackId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
    const fallbackNode = CAMP_ROAD_GRAPH[fallbackId];
    const pos = hs.roamPositions[npcId] || {
      x: fallbackNode.x,
      y: fallbackNode.y,
      facingLeft: false,
      moving: false,
      chatter: null,
    };

    const rx = panX + (pos.x / 100) * mapW;
    const ry = panY + (pos.y / 100) * mapH;
    if (rx < -60 || rx > W + 60 || ry < -80 || ry > H + 60) return;

    const walkStep = pos.moving
      ? Math.abs(Math.sin(lobby.animTime * 11 + idx * 0.9)) * 3.0
      : Math.sin(lobby.animTime * 2.5 + idx * 1.3) * 1.1;
    const shadowScale = pos.moving
      ? 1 - Math.abs(Math.sin(lobby.animTime * 11 + idx * 0.9)) * 0.14
      : 1;

    // Ground shadow
    ctx.fillStyle = 'rgba(26, 15, 7, 0.42)';
    ctx.beginPath();
    ctx.ellipse(rx, ry + 5, 16 * shadowScale, 4.2 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Character with facing direction
    ctx.save();
    ctx.translate(rx, ry - 18 - walkStep);
    if (pos.facingLeft) ctx.scale(-1, 1);
    drawNpcIcon(ctx, npcId, 0, 0, 44);
    ctx.restore();

    if (canUpgrade) {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rx + 17, ry - 34, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 9px ${FONT_STACK}`;
      ctx.fillStyle = '#020617';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↑', rx + 17, ry - 34);
    }

    if (pos.chatter) {
      ctx.font = `800 9px ${FONT_STACK}`;
      const cw = Math.min(130, Math.max(46, ctx.measureText(pos.chatter).width + 14));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(rx - cw / 2, ry - 64, cw, 18, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pos.chatter, rx, ry - 55, cw - 8);
    }

    // Simple slate name pill
    ctx.font = `700 9px ${FONT_STACK}`;
    const nw = Math.max(38, ctx.measureText(cfg.name).width + 12);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(rx - nw / 2, ry + 8, nw, 15, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f1f5f9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.name, rx, ry + 15.5);

    addClippedHit(rx - 26, ry - 50, 52, 76, () => {
      soundFX.playClick();
      hs.inspectNpc = npcId;
    });
  });

  ctx.restore();

  // Top Canopy Scrim for Header & Homeland HUD readability
  const scrimH = safeTop + 132;
  ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, scrimH, [
    [0, 'rgba(2, 6, 23, 0.72)'],
    [0.55, 'rgba(2, 6, 23, 0.25)'],
    [1, 'rgba(2, 6, 23, 0)'],
  ]);
  ctx.fillRect(0, 0, W, scrimH);

  // Floating Top Homeland HUD (beneath top header)
  const hudY = safeTop + 68;
  // Timer Pill
  ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(10, hudY, 120, 26, 10);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'clock', 22, hudY + 13, 13, '#6ee7b7', 2);
  ctx.font = `800 11.5px ${FONT_NUM}`;
  ctx.fillStyle = isFull ? '#fcd34d' : '#6ee7b7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(formatIdleDuration(cappedSec), 33, hudY + 13);
  ctx.font = `600 9.5px ${FONT_NUM}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`/ ${MAX_IDLE_HOURS}h`, 94, hudY + 13);

  const tutUi = getTutorialUiFlags(save.tutorialStep);
  const showFullHomelandHud = !tutUi.isTutorial;

  // Help `?` Button (hidden during tutorial)
  const helpX = W - 38;
  if (showFullHomelandHud) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(helpX, hudY, 28, 26, 9);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'helpCircle', helpX + 14, hudY + 13, 15, '#fcd34d', 2);
    hits.add(helpX - 2, hudY - 2, 32, 30, () => {
      soundFX.playClick();
      hs.showRulesModal = true;
    });
  }

  // Efficiency Pill
  const effStr = `队效 ${Math.round(teamStats.efficiency * 100)}% · ${teamStats.dailyPowerSharePct}%/${maxAllowedSharePct}%`;
  ctx.font = `800 10.5px ${FONT_NUM}`;
  const effW = Math.min(182, Math.max(128, ctx.measureText(effStr).width + 18));
  const effX = (showFullHomelandHud ? helpX - 6 : W - 10) - effW;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.beginPath();
  ctx.roundRect(effX, hudY, effW, 26, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#67e8f9';
  ctx.textAlign = 'center';
  ctx.fillText(effStr, effX + effW / 2, hudY + 13, effW - 10);

  // Second Row: Left Roster Button & Right Auto-Assign Wand Button (hidden during tutorial)
  if (showFullHomelandHud) {
    const row2Y = hudY + 33;
    draw3DButton(ctx, 10, row2Y, 36, 36, {
      radius: 11,
      topColor: '#3a2110',
      bottomColor: '#241308',
      borderColor: 'rgba(251, 191, 36, 0.75)',
      borderWidth: 1.8,
      lipColor: '#1e0e04',
      lipDepth: 2,
    });
    drawVectorIcon(ctx, 'users', 28, row2Y + 17, 18, '#fcd34d', 2.2);
    hits.add(10, row2Y, 36, 36, () => {
      soundFX.playClick();
      hs.showRosterModal = true;
    });

    const wandX = W - 46;
    draw3DButton(ctx, wandX, row2Y, 36, 36, {
      radius: 11,
      topColor: '#133b4e',
      bottomColor: '#0e2a38',
      borderColor: 'rgba(34, 211, 238, 0.75)',
      borderWidth: 1.8,
      lipColor: '#071720',
      lipDepth: 2,
    });
    drawVectorIcon(ctx, 'wand', wandX + 18, row2Y + 17, 18, '#67e8f9', 2.2);
    hits.add(wandX, row2Y, 36, 36, () => {
      lobby.handleAutoAssignNpcs();
    });
  }

  // Compact Bottom-Left Vertical Yield Column (no box background, no hourly rates)
  const resRows = [
    { type: 'coin', val: rewards.coins, color: '#fcd34d' },
    { type: 'gem', val: rewards.gems, color: '#6ee7b7' },
    { type: 'shard', val: rewards.weaponShards, color: '#67e8f9' },
    { type: 'meat', val: rewards.stamina, color: '#fdba74' },
    { type: 'ticket', val: rewards.tickets, color: '#fef08a' },
  ];
  const baseYieldY = H - 18 - (resRows.length - 1) * 18;
  resRows.forEach((it, idx) => {
    const ry = baseYieldY + idx * 18;
    if (it.type === 'shard') {
      drawShardIcon(ctx, 18, ry, 14);
    } else {
      drawResourceIcon(ctx, it.type, 18, ry, 14);
    }
    drawOutlinedText(ctx, `${it.val}`, 29, ry + 0.5, {
      font: `800 11.5px ${FONT_NUM}`,
      fill: it.color,
      stroke: '#020617',
      lineWidth: 2.6,
      align: 'left',
    });
  });

  // Optional Rescue Callout Banner when 0 NPCs rescued (hidden during tutorial)
  if (showFullHomelandHud && (save.unlockedNpcs || []).length === 0) {
    const callW = 160;
    const callH = 34;
    const callX = W - callW - 10;
    const callY = H - callH - 10;
    ctx.fillStyle = 'rgba(35, 20, 9, 0.92)';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(callX, callY, callW, callH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('暂无获救伙伴', callX + 10, callY + 17);

    const goX = callX + 86;
    const goY = callY + 5;
    const goW = 66;
    const goH = 24;
    ctx.fillStyle = makeLinearGradient(ctx, goX, goY, goX, goY + goH, [
      [0, '#fcd34d'],
      [1, '#f59e0b'],
    ]);
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(goX, goY, goW, goH, 7);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'swords', goX + 14, goY + 12, 11, '#3b1e0a', 2.2);
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = '#3b1e0a';
    ctx.textAlign = 'center';
    ctx.fillText('去营救', goX + 41, goY + 12);
    hits.add(callX, callY, callW, callH, () => {
      soundFX.playClick();
      lobby.activeTab = 'BATTLE';
    });
  }

  // Story-Driven Rescued Villager Speech Bubble Tutorial Overlay
  if (
    save.tutorialStep === 'HOMELAND_1' ||
    save.tutorialStep === 'HOMELAND_2' ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE'
  ) {
    _renderHomelandStoryBubble(ctx, W, H, hits, lobby, save);
  }
}

function _renderHomelandStoryBubble(ctx, W, H, hits, lobby, save) {
  const step = save.tutorialStep;
  const isH1 = step === 'HOMELAND_1';
  const isH2 = step === 'HOMELAND_2';
  const unlockedNpcs = save.unlockedNpcs || [];
  const speakerId = isH1
    ? unlockedNpcs[0] || 'npc_scout'
    : isH2
      ? unlockedNpcs[unlockedNpcs.length - 1] || 'npc_forager'
      : unlockedNpcs[0] || 'npc_scout';
  const speakerCfg = NPCS[speakerId] || NPCS.npc_scout;
  const giftHeroId = isH1 ? 'needle' : isH2 ? 'pea' : null;
  const giftHero = giftHeroId ? HEROES[giftHeroId] : null;

  const badgeText = isH1
    ? '劫后重逢 · 小镇守望'
    : isH2
      ? '老街回暖 · 新的援手'
      : '别气馁 · 工坊点火';
  const storyText = isH1
    ? '「恩人，总算活着回到镇口了！以后我就在哨塔和石道边帮您看着镇子——哪怕您出门清剿怪物或歇息时，我们获救的街坊也会默默守望、烧火攒补给，把攒下的金币、宝石、武器碎片与体力打包好等您来取！可前边镇里还有好几位老邻居被怪物抓着，您能继续去救救大家吗？临行前请收下我藏在塔楼里的第二枚「红线银针」子弹！」'
    : isH2
      ? '「风车街口又听见大家的笑声啦！多亏您一路杀穿林道，我们刚凑回来的伙伴已经在镇上生火铺摊子、替战车打磨补给了。听逃出来的猎户说，前面关卡的领主披了厚甲，把另一位村民困在法阵里！这枚压箱底的第三种「连发豌豆炮」请您带上，快去迎战第 3 关吧！」'
      : '「快扶住！刚才第 3 关那头领主的硬甲太邪门，差点把战车撞散……但千万别放弃！您护住镇子的恩情我们都记在心里——刚才我和街坊们连夜把镇东的「武器强化与上阵台」修通了，还从废墟里翻出了够升级这三种子弹的全部碎片和金币，快跟我去把子弹强化起来再杀回去救人！」';
  const ctaText = isH1
    ? '收下「红线银针」· 前往第 2 关'
    : isH2
      ? '收下「连发豌豆炮」· 迎战第 3 关'
      : '打开「上阵强化」升级子弹';

  // Block background taps/pans behind tutorial dialogue
  hits.add(0, 0, W, H, () => {}, 5);

  const cardW = Math.min(392, W - 20);
  const cardX = Math.round((W - cardW) / 2);
  const pad = 12;
  const avatarBoxSize = 58;
  const textX = cardX + pad + avatarBoxSize + 10;
  const textMaxW = cardW - pad * 2 - avatarBoxSize - 10;

  ctx.save();
  ctx.font = `700 11px ${FONT_STACK}`;
  const storyLines = wrapLines(ctx, storyText, textMaxW);
  const lineH = 15.5;
  const textBlockH = 24 + storyLines.length * lineH;
  const topBlockH = Math.max(76, textBlockH);
  const giftStripH = 48;
  const btnH = 40;
  const cardH = pad * 2 + topBlockH + 8 + giftStripH + 10 + btnH;
  const cardY = Math.max(10, H - cardH - 10);

  // Subtle dark scrim under dialogue card
  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.fillRect(0, 0, W, H);

  // Drop shadow + Parchment bubble body
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY + 5, cardW, cardH, 22);
  ctx.fill();

  ctx.fillStyle = '#fff7e2';
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 22);
  ctx.fill();
  ctx.stroke();

  // Left Speaker Avatar Box
  const avX = cardX + pad;
  const avY = cardY + pad;
  ctx.fillStyle = '#fef0c7';
  ctx.strokeStyle = '#3b1e0a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(avX, avY, avatarBoxSize, avatarBoxSize, 14);
  ctx.fill();
  ctx.stroke();
  drawNpcIcon(ctx, speakerId, avX + avatarBoxSize / 2, avY + avatarBoxSize / 2, 46);

  // Speaker Name Pill
  ctx.fillStyle = '#3b1e0a';
  ctx.beginPath();
  ctx.roundRect(avX + 3, avY + avatarBoxSize + 4, avatarBoxSize - 6, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.font = `800 9.5px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(speakerCfg.name, avX + avatarBoxSize / 2, avY + avatarBoxSize + 12, avatarBoxSize - 10);

  // Badge Pill
  ctx.font = `800 10px ${FONT_STACK}`;
  const badgeW = Math.min(textMaxW, Math.max(106, ctx.measureText(badgeText).width + 20));
  ctx.fillStyle = 'rgba(253, 230, 138, 0.9)';
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(textX, avY, badgeW, 19, 9.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78350f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, textX + badgeW / 2, avY + 9.5);

  // Story Paragraph
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#3b1e0a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  storyLines.forEach((line, idx) => {
    ctx.fillText(line, textX, avY + 24 + idx * lineH);
  });

  // Gift / Unlock Showcase Strip
  const stripX = cardX + pad;
  const stripY = cardY + pad + topBlockH + 8;
  const stripW = cardW - pad * 2;
  ctx.fillStyle = 'rgba(253, 230, 138, 0.6)';
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(stripX, stripY, stripW, giftStripH, 14);
  ctx.fill();
  ctx.stroke();

  if (giftHero) {
    const iconBoxX = stripX + 8;
    const iconBoxY = stripY + 6;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(iconBoxX, iconBoxY, 36, 36, 9);
    ctx.fill();
    ctx.stroke();
    drawHeroIcon(ctx, giftHero.id, iconBoxX + 18, iconBoxY + 18, 28);

    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#78350f';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`获赠新子弹：${giftHero.name}（自动上阵）`, iconBoxX + 44, stripY + 17, stripW - 60);

    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = '#92400e';
    ctx.fillText(giftHero.attackSummary, iconBoxX + 44, stripY + 33, stripW - 60);
  } else {
    const trio = ['bullet', 'needle', 'pea'];
    trio.forEach((hid, idx) => {
      const chipX = stripX + 8 + idx * 72;
      const chipY = stripY + 11;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(chipX, chipY, 66, 26, 7);
      ctx.fill();
      ctx.stroke();
      drawHeroIcon(ctx, hid, chipX + 13, chipY + 13, 18);
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('碎片足额', chipX + 24, chipY + 13.5);
    });
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = '#78350f';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('解锁「上阵强化」', stripX + stripW - 10, stripY + giftStripH / 2);
  }

  // Primary Green CTA Button
  const btnX = cardX + pad;
  const btnY = stripY + giftStripH + 10;
  const btnW = cardW - pad * 2;
  const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
    radius: 14,
    topColor: '#4ade80',
    midColor: '#22c55e',
    bottomColor: '#15803d',
    borderColor: '#3b1e0a',
    borderWidth: 2.5,
    lipColor: '#14532d',
    lipDepth: 3,
    gloss: true,
  });
  drawOutlinedText(ctx, ctaText, btnX + btnW / 2, py + btnH / 2, {
    font: `900 13.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#3b1e0a',
    lineWidth: 3,
    maxWidth: btnW - 14,
  });
  ctx.restore();

  hits.add(btnX, btnY, btnW, btnH, () => {
    soundFX.playChestUnlock();
    if (lobby.handleTutorialHomelandAction) {
      lobby.handleTutorialHomelandAction(step);
    }
  }, 6);
}

function renderHomelandModals(ctx, W, H, hits, lobby) {
  const hs = ensureHomelandState(lobby);

  // Layer 1 (z-40): Partner Roster Modal
  if (hs.showRosterModal) {
    renderRosterModal(ctx, W, H, hits, lobby, hs);
  }

  // Layer 2 (z-50): Inspect NPC / Inspect Landmark / Rules Modal
  if (hs.inspectNpc && NPCS[hs.inspectNpc]) {
    renderInspectNpcModal(ctx, W, H, hits, lobby, hs);
  } else if (hs.inspectLandmark) {
    renderInspectLandmarkModal(ctx, W, H, hits, lobby, hs);
  } else if (hs.showRulesModal) {
    renderRulesModal(ctx, W, H, hits, lobby, hs);
  }
}

function renderRosterModal(ctx, W, H, hits, lobby, hs) {
  const { save } = lobby;
  const unlockedSet = new Set(save.unlockedNpcs || []);
  const assignedList = (save.idleAssignedNpcs || []).filter(
    (id) => unlockedSet.has(id) && NPCS[id]
  );
  const assignedSet = new Set(assignedList);

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.showRosterModal = false;
  });

  const { minTop, maxBot, availH } = getLobbyModalBounds(W, H, lobby);
  const desiredH = Math.min(availH, Math.max(320, Math.round(availH * 0.94)));
  const { mx, my, mw, mh } = computeModalBox(W, H, 372, desiredH, {
    minMarginX: 10,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = '#1e2332';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 24);
  ctx.fill();
  ctx.stroke();

  // Header
  drawVectorIcon(ctx, 'users', mx + 22, my + 24, 16, '#fcd34d', 2.2);
  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `家园伙伴名录 (${(save.unlockedNpcs || []).length}/${NPC_ORDER.length})`,
    mx + 38,
    my + 24
  );

  const cx = mx + mw - 38;
  const cy = my + 10;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cx, cy, 28, 28, 10);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'close', cx + 14, cy + 14, 15, '#cbd5e1', 2.2);
  hits.add(cx - 4, cy - 4, 36, 36, () => {
    soundFX.playClick();
    hs.showRosterModal = false;
  });

  ctx.fillStyle = 'rgba(51, 65, 85, 0.75)';
  ctx.fillRect(mx + 12, my + 46, mw - 24, 1);

  // 6 Workstation Slots Card
  const bx = mx + 12;
  const bw = mw - 24;
  let y = my + 54;
  const slotsH = 98;
  ctx.fillStyle = '#252a3a';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx, y, bw, slotsH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.font = `800 11px ${FONT_STACK}`;
  ctx.fillStyle = '#a5f3fc';
  ctx.textAlign = 'left';
  ctx.fillText(`在岗编制 (${assignedList.length}/${MAX_IDLE_SLOTS})`, bx + 10, y + 16);

  const autoW = 74;
  const autoX = bx + bw - autoW - 8;
  ctx.fillStyle = 'rgba(6, 182, 212, 0.22)';
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
  ctx.beginPath();
  ctx.roundRect(autoX, y + 6, autoW, 20, 7);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'wand', autoX + 12, y + 16, 11, '#a5f3fc', 2);
  ctx.font = `800 10px ${FONT_STACK}`;
  ctx.fillStyle = '#a5f3fc';
  ctx.textAlign = 'center';
  ctx.fillText('一键最优', autoX + 44, y + 16);
  hits.add(autoX, y + 4, autoW, 24, () => lobby.handleAutoAssignNpcs());

  const sGap = 5;
  const slotW = (bw - 16 - sGap * 5) / 6;
  const slotY = y + 30;
  const slotH = 60;
  for (let i = 0; i < MAX_IDLE_SLOTS; i++) {
    const sx = bx + 8 + i * (slotW + sGap);
    const npcId = assignedList[i];
    if (!npcId) {
      ctx.save();
      ctx.fillStyle = '#141722';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.roundRect(sx, slotY, slotW, slotH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText('+', sx + slotW / 2, slotY + 23);
      ctx.font = `600 8.5px ${FONT_STACK}`;
      ctx.fillText('空岗位', sx + slotW / 2, slotY + 41);
    } else {
      const cfg = NPCS[npcId];
      const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
      const st = RARITY_STYLE[cfg.rarity] || RARITY_STYLE.common;
      ctx.fillStyle = st.bg;
      ctx.strokeStyle = st.border;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx, slotY, slotW, slotH, 10);
      ctx.fill();
      ctx.stroke();
      drawNpcIcon(ctx, npcId, sx + slotW / 2, slotY + 19, 30);
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(cfg.name, sx + slotW / 2, slotY + 41, slotW - 4);
      ctx.font = `800 8px ${FONT_NUM}`;
      ctx.fillStyle = '#fcd34d';
      ctx.fillText(`Lv.${lv}`, sx + slotW / 2, slotY + 52);
      hits.add(sx, slotY, slotW, slotH, () => lobby.handleToggleAssignNpc(npcId));
    }
  }
  y += slotsH + 10;

  // Filter Tabs
  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.fillText('点击伙伴查看/调整', bx, y + 12);

  const tabs = [
    { id: 'all', label: '全部' },
    { id: 'unlocked', label: '已获救' },
    { id: 'assigned', label: '在岗中' },
    { id: 'locked', label: '待营救' },
  ];
  const pillBarW = 196;
  const pillBarX = bx + bw - pillBarW;
  ctx.fillStyle = '#141722';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(pillBarX, y, pillBarW, 24, 8);
  ctx.fill();
  ctx.stroke();
  const tw = pillBarW / tabs.length;
  tabs.forEach((tb, idx) => {
    const tx = pillBarX + idx * tw;
    const act = hs.filterMode === tb.id;
    if (act) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(tx + 2, y + 2, tw - 4, 20, 6);
      ctx.fill();
    }
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = act ? '#020617' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(tb.label, tx + tw / 2, y + 12);
    hits.add(tx, y, tw, 24, () => {
      soundFX.playClick();
      hs.filterMode = tb.id;
      hs.rosterScroll.offset = 0;
    });
  });
  y += 32;

  // Scrollable NPC List
  const viewX = bx;
  const viewY = y;
  const viewW = bw;
  const viewH = Math.max(60, my + mh - viewY - 12);

  const sortedNpcs = [...NPC_ORDER]
    .filter((id) => {
      const u = unlockedSet.has(id);
      const a = assignedSet.has(id);
      if (hs.filterMode === 'unlocked') return u;
      if (hs.filterMode === 'assigned') return a;
      if (hs.filterMode === 'locked') return !u;
      return true;
    })
    .sort((a, b) => {
      const au = unlockedSet.has(a) ? 0 : 1;
      const bu = unlockedSet.has(b) ? 0 : 1;
      if (au !== bu) return au - bu;
      const aa = assignedSet.has(a) ? 0 : 1;
      const ba = assignedSet.has(b) ? 0 : 1;
      if (aa !== ba) return aa - ba;
      return NPCS[b].unlockStage - NPCS[a].unlockStage;
    });

  const hitIfVisible = (hx, hy, hw, hh, fn) => {
    const t = Math.max(viewY, hy);
    const b = Math.min(viewY + viewH, hy + hh);
    if (b > t) hits.add(hx, t, hw, b - t, fn);
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(viewX - 2, viewY, viewW + 4, viewH);
  ctx.clip();

  const offset = hs.rosterScroll ? hs.rosterScroll.offset : 0;
  let ry = viewY - offset;
  const rowH = 68;

  if (sortedNpcs.length === 0) {
    ctx.fillStyle = '#252a3a';
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(viewX, ry, viewW, 54, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('当前筛选下暂无伙伴', viewX + viewW / 2, ry + 27);
    ry += 60;
  } else {
    sortedNpcs.forEach((npcId) => {
      const cfg = NPCS[npcId];
      const unlocked = unlockedSet.has(npcId);
      const isAssigned = assignedSet.has(npcId);
      const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
      const shards = (save.npcShards && save.npcShards[npcId]) || 0;
      const isMaxLv = lv >= NPC_MAX_LEVEL;
      const reqShards = getNpcShardsRequired(lv);
      const canUpgrade = unlocked && !isMaxLv && shards >= reqShards;
      const st = RARITY_STYLE[cfg.rarity] || RARITY_STYLE.common;
      const stationName = getStationName(cfg.stationId);

      if (ry + rowH >= viewY - 20 && ry <= viewY + viewH + 20) {
        ctx.fillStyle = unlocked ? st.bg : '#191d29';
        ctx.strokeStyle = unlocked ? st.border : '#1e293b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(viewX, ry, viewW, rowH - 6, 14);
        ctx.fill();
        ctx.stroke();

        // Avatar Box
        ctx.fillStyle = '#11141e';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(viewX + 8, ry + 7, 48, 48, 12);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        if (!unlocked) ctx.globalAlpha = 0.45;
        drawNpcIcon(ctx, npcId, viewX + 32, ry + 31, 42);
        ctx.restore();
        if (!unlocked) {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#475569';
          ctx.beginPath();
          ctx.arc(viewX + 52, ry + 50, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawVectorIcon(ctx, 'lock', viewX + 52, ry + 50, 10, '#94a3b8', 2);
        }

        const infoX = viewX + 64;
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = unlocked ? '#ffffff' : '#94a3b8';
        ctx.textAlign = 'left';
        ctx.fillText(cfg.name, infoX, ry + 16);

        const nw = ctx.measureText(cfg.name).width;
        ctx.font = `800 9.5px ${FONT_STACK}`;
        ctx.fillStyle = st.badgeText;
        ctx.fillText(
          `${getNpcRarityLabel(cfg.rarity)} · ${cfg.roleCategory}`,
          infoX + nw + 6,
          ry + 16
        );
        if (unlocked) {
          ctx.font = `800 10px ${FONT_NUM}`;
          ctx.fillStyle = '#fcd34d';
          ctx.fillText(`Lv.${lv}/${NPC_MAX_LEVEL}`, infoX + nw + 80, ry + 16);
        }

        ctx.font = `600 10px ${FONT_STACK}`;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(
          `${cfg.title} · 「${stationName}」 · ${cfg.specialty}`,
          infoX,
          ry + 32,
          viewW - (unlocked ? 136 : 74)
        );

        if (unlocked) {
          ctx.font = `700 10px ${FONT_STACK}`;
          ctx.fillStyle = isAssigned ? '#6ee7b7' : '#7dd3fc';
          ctx.fillText(
            isAssigned ? `在岗 · ${cfg.workVerb}` : '广场自由活动',
            infoX,
            ry + 48
          );
          ctx.font = `700 10px ${FONT_NUM}`;
          ctx.fillStyle = '#fde68a';
          ctx.fillText(
            isMaxLv ? '已满级' : `碎片 ${shards}/${reqShards}`,
            infoX + 94,
            ry + 48
          );

          const actW = 54;
          const actX = viewX + viewW - actW - 10;
          const topBtnY = ry + (isMaxLv ? 20 : 8);

          ctx.fillStyle = isAssigned ? '#10b981' : 'rgba(14, 165, 233, 0.22)';
          ctx.strokeStyle = isAssigned ? '#6ee7b7' : 'rgba(56, 189, 248, 0.5)';
          ctx.beginPath();
          ctx.roundRect(actX, topBtnY, actW, 21, 7);
          ctx.fill();
          ctx.stroke();
          ctx.font = `800 10px ${FONT_STACK}`;
          ctx.fillStyle = isAssigned ? '#020617' : '#bae6fd';
          ctx.textAlign = 'center';
          ctx.fillText(isAssigned ? '已上阵' : '上阵', actX + actW / 2, topBtnY + 10.5);
          hitIfVisible(actX, topBtnY, actW, 21, () => lobby.handleToggleAssignNpc(npcId));

          if (!isMaxLv) {
            const botBtnY = ry + 33;
            ctx.fillStyle = canUpgrade ? '#fbbf24' : '#1e293b';
            ctx.strokeStyle = canUpgrade ? '#fde68a' : '#334155';
            ctx.beginPath();
            ctx.roundRect(actX, botBtnY, actW, 21, 7);
            ctx.fill();
            ctx.stroke();
            ctx.font = `800 10px ${FONT_STACK}`;
            ctx.fillStyle = canUpgrade ? '#020617' : '#94a3b8';
            ctx.fillText('升级', actX + actW / 2, botBtnY + 10.5);
            hitIfVisible(actX, botBtnY, actW, 21, () => lobby.handleUpgradeNpc(npcId));
          }

          hitIfVisible(viewX, ry, viewW - actW - 14, rowH - 6, () => {
            soundFX.playClick();
            hs.inspectNpc = npcId;
          });
        } else {
          ctx.font = `700 10px ${FONT_STACK}`;
          ctx.fillStyle = 'rgba(252, 211, 77, 0.9)';
          ctx.fillText(
            `第 ${cfg.unlockStage} 关起击碎囚笼营救${shards > 0 ? ` · 碎片 ${shards}` : ''}`,
            infoX,
            ry + 48,
            viewW - 76
          );
          hitIfVisible(viewX, ry, viewW, rowH - 6, () => {
            soundFX.playClick();
            hs.inspectNpc = npcId;
          });
        }
      }

      ry += rowH;
    });
  }

  ctx.restore();
  const totalH = ry - (viewY - offset);
  hits.addScroll(viewX, viewY, viewW, viewH, hs.rosterScroll, totalH - viewH);
}

function renderInspectNpcModal(ctx, W, H, hits, lobby, hs) {
  const { save } = lobby;
  const npcId = hs.inspectNpc;
  const cfg = NPCS[npcId];
  const unlocked = (save.unlockedNpcs || []).includes(npcId);
  const assignedList = (save.idleAssignedNpcs || []).filter((id) => NPCS[id]);
  const isAssigned = assignedList.includes(npcId);
  const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
  const shards = (save.npcShards && save.npcShards[npcId]) || 0;
  const reqShards = getNpcShardsRequired(lv);
  const isMaxLv = lv >= NPC_MAX_LEVEL;
  const canUpgrade = unlocked && !isMaxLv && shards >= reqShards;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.inspectNpc = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const preMw = Math.min(324, Math.max(200, W - 28));
  ctx.font = `500 11.5px ${FONT_STACK}`;
  const descLines = wrapLines(ctx, cfg.description, preMw - 44);
  const rawDescH = Math.max(40, descLines.length * 16 + 16);
  const { mx, my, mw, mh } = computeModalBox(W, H, 324, 210 + rawDescH, {
    minMarginX: 14,
    minTop,
    maxBot,
  });
  const descH = Math.min(rawDescH, Math.max(40, mh - 210));
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, '#1e293b'],
    [1, '#020617'],
  ]);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 22);
  ctx.fill();
  ctx.stroke();

  // Avatar frame
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 16, my + 16, 62, 62, 14);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  if (!unlocked) ctx.globalAlpha = 0.45;
  drawNpcIcon(ctx, npcId, mx + 47, my + 47, 54);
  ctx.restore();

  // Close
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(mx + mw - 40, my + 14, 26, 26, 8);
  ctx.fill();
  drawVectorIcon(ctx, 'close', mx + mw - 27, my + 27, 14, '#cbd5e1', 2.2);
  hits.add(mx + mw - 44, my + 10, 34, 34, () => {
    hs.inspectNpc = null;
  });

  ctx.font = `800 16px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.name, mx + 88, my + 26);
  const nw = ctx.measureText(cfg.name).width;
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(cfg.title, mx + 94 + nw, my + 26, mw - 140 - nw);

  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText(
    `${getNpcRarityLabel(cfg.rarity)} · ${cfg.roleCategory} · 岗位「${getStationName(cfg.stationId)}」`,
    mx + 88,
    my + 47,
    mw - 104
  );

  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillStyle = unlocked ? '#67e8f9' : '#fde68a';
  const statusStr = unlocked
    ? `Lv.${lv}/${NPC_MAX_LEVEL} · ${
        isAssigned
          ? `在岗 · ${cfg.workVerb} (100%产出)`
          : assignedList.length < MAX_IDLE_SLOTS
            ? '自由活动中 (空位50%产出)'
            : '广场自由活动'
      }`
    : `第 ${cfg.unlockStage} 关起击碎囚笼营救`;
  ctx.fillText(statusStr, mx + 88, my + 65, mw - 104);

  // Description box
  const dy = my + 90;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 16, dy, mw - 32, descH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.rect(mx + 16, dy, mw - 32, descH);
  ctx.clip();
  ctx.font = `500 11.5px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  descLines.forEach((ln, i) => ctx.fillText(ln, mx + 24, dy + 15 + i * 16));
  ctx.restore();

  // Specialty & Shards
  const sy = dy + descH + 16;
  ctx.font = `600 11px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText(`专长：${cfg.specialty}`, mx + 18, sy);
  ctx.font = `800 11px ${FONT_NUM}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'right';
  ctx.fillText(
    isMaxLv ? '已达满级' : `升级碎片：${shards}/${reqShards}`,
    mx + mw - 18,
    sy
  );

  const btnY = my + mh - 52;
  if (unlocked) {
    const bw = (mw - 42) / 2;
    draw3DButton(ctx, mx + 16, btnY, bw, 38, {
      radius: 12,
      topColor: isAssigned ? '#475569' : '#34d399',
      bottomColor: isAssigned ? '#334155' : '#0d9488',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: '#0f172a',
      lipDepth: 2,
    });
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = isAssigned ? '#ffffff' : '#020617';
    ctx.textAlign = 'center';
    ctx.fillText(
      isAssigned ? '撤回广场休息' : '派遣到岗工作',
      mx + 16 + bw / 2,
      btnY + 19
    );
    hits.add(mx + 16, btnY, bw, 38, () => lobby.handleToggleAssignNpc(npcId));

    const bx2 = mx + 26 + bw;
    draw3DButton(ctx, bx2, btnY, bw, 38, {
      radius: 12,
      topColor: canUpgrade ? '#fcd34d' : '#1e293b',
      bottomColor: canUpgrade ? '#f59e0b' : '#1e293b',
      borderColor: canUpgrade ? '#0b0d14' : '#334155',
      borderWidth: 2,
      lipColor: canUpgrade ? '#78350f' : null,
      lipDepth: canUpgrade ? 2 : 0,
    });
    ctx.fillStyle = isMaxLv
      ? '#64748b'
      : canUpgrade
        ? '#020617'
        : '#94a3b8';
    ctx.fillText(isMaxLv ? '已满级' : '碎片升级', bx2 + bw / 2, btnY + 19);
    if (!isMaxLv) {
      hits.add(bx2, btnY, bw, 38, () => lobby.handleUpgradeNpc(npcId));
    }
  } else {
    draw3DButton(ctx, mx + 16, btnY, mw - 32, 38, {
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
    ctx.fillText('前往关卡营救', mx + mw / 2, btnY + 19);
    hits.add(mx + 16, btnY, mw - 32, 38, () => {
      soundFX.playClick();
      hs.inspectNpc = null;
      hs.showRosterModal = false;
      lobby.activeTab = 'BATTLE';
    });
  }
}

function renderInspectLandmarkModal(ctx, W, H, hits, lobby, hs) {
  const lm = hs.inspectLandmark;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.inspectLandmark = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const preMw = Math.min(324, Math.max(200, W - 28));
  ctx.font = `500 11.5px ${FONT_STACK}`;
  const descLines = wrapLines(ctx, lm.description, preMw - 44);
  const rawDescH = Math.max(40, descLines.length * 16 + 16);
  const { mx, my, mw, mh } = computeModalBox(W, H, 324, 242 + rawDescH, {
    minMarginX: 14,
    minTop,
    maxBot,
  });
  const descH = Math.min(rawDescH, Math.max(40, mh - 242));
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, '#1e293b'],
    [1, '#020617'],
  ]);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(6, 182, 212, 0.16)';
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(mx + 16, my + 16, 44, 44, 12);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'mapPin', mx + 38, my + 38, 22, '#67e8f9', 2);

  ctx.font = `800 16px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(lm.name, mx + 70, my + 28);
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#67e8f9';
  ctx.fillText(lm.subtitle, mx + 70, my + 48, mw - 114);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(mx + mw - 40, my + 14, 26, 26, 8);
  ctx.fill();
  drawVectorIcon(ctx, 'close', mx + mw - 27, my + 27, 14, '#cbd5e1', 2.2);
  hits.add(mx + mw - 44, my + 10, 34, 34, () => {
    hs.inspectLandmark = null;
  });

  const dy = my + 74;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 16, dy, mw - 32, descH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.rect(mx + 16, dy, mw - 32, descH);
  ctx.clip();
  ctx.font = `500 11.5px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  descLines.forEach((ln, i) => ctx.fillText(ln, mx + 24, dy + 15 + i * 16));
  ctx.restore();

  const iy = dy + descH + 10;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(mx + 16, iy, mw - 32, 54, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = `600 11px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText('规划玩法', mx + 24, iy + 17);
  ctx.fillText('预期掉落', mx + 24, iy + 38);
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.textAlign = 'right';
  ctx.fillText(lm.futureGameplay, mx + mw - 24, iy + 17, mw - 110);
  ctx.fillStyle = '#fde68a';
  ctx.fillText(lm.previewRewards, mx + mw - 24, iy + 38, mw - 110);

  const btnY = my + mh - 52;
  draw3DButton(ctx, mx + 16, btnY, mw - 32, 38, {
    radius: 12,
    topColor: '#22d3ee',
    bottomColor: '#0284c7',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#075985',
    lipDepth: 2,
  });
  ctx.font = `800 12px ${FONT_STACK}`;
  ctx.fillStyle = '#020617';
  ctx.textAlign = 'center';
  ctx.fillText('探索区域即将开放 · 敬请期待', mx + mw / 2, btnY + 19);
  hits.add(mx + 16, btnY, mw - 32, 38, () => {
    hs.inspectLandmark = null;
  });
}

function renderRulesModal(ctx, W, H, hits, lobby, hs) {
  const { teamStats } = calculateAccumulatedIdleRewards(lobby.save, Date.now()).rates;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.showRulesModal = false;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const preMw = Math.min(324, Math.max(200, W - 28));
  const paragraphs = [
    '• 自由拖动宽幅家园地图可查看 6 处职业工作台与 4 处探索秘境（废弃矿洞、迷雾深林、古老祭坛、隐秘码头）。',
    '• 直接点击地图上的伙伴即可升级、上岗或撤回休息；已上岗的伙伴将在建筑前专属工位站立劳作并显示工作图标标记，享有 100% 产出。若仍有空余岗位，石道上漫步的空闲伙伴也会自动补位并产生 50% 减半收益！',
    `• 当前阶段最高可产出「${getNpcRarityLabel(teamStats.maxAttainableRarity)}」品质伙伴，最多累计 ${MAX_IDLE_HOURS} 小时，24h 满配产出不超过免费玩家日产的 40%。`,
  ];

  ctx.font = `500 11.5px ${FONT_STACK}`;
  const wrapped = paragraphs.map((p) => wrapLines(ctx, p, preMw - 36));
  const totalLines = wrapped.reduce((acc, arr) => acc + arr.length, 0);
  const desiredH = 68 + totalLines * 17 + paragraphs.length * 6 + 12;
  const { mx, my, mw, mh } = computeModalBox(W, H, 324, desiredH, {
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
  ctx.roundRect(mx, my, mw, mh, 22);
  ctx.fill();
  ctx.stroke();

  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('家园系统规则说明', mx + 18, my + 24);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(mx + mw - 40, my + 12, 26, 26, 8);
  ctx.fill();
  drawVectorIcon(ctx, 'close', mx + mw - 27, my + 25, 14, '#cbd5e1', 2.2);
  hits.add(mx + mw - 44, my + 8, 34, 34, () => {
    hs.showRulesModal = false;
  });

  ctx.fillStyle = '#334155';
  ctx.fillRect(mx + 16, my + 44, mw - 32, 1);

  if (!hs.rulesScroll) hs.rulesScroll = { offset: 0, maxScroll: 0 };
  const viewY = my + 52;
  const viewH = Math.max(60, my + mh - viewY - 12);
  const contentH = totalLines * 17 + paragraphs.length * 6;
  const offset = contentH > viewH ? hs.rulesScroll.offset : 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(mx + 14, viewY, mw - 28, viewH);
  ctx.clip();
  let ty = viewY + 8 - offset;
  ctx.font = `500 11.5px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  wrapped.forEach((lines) => {
    lines.forEach((ln) => {
      ctx.fillText(ln, mx + 18, ty);
      ty += 17;
    });
    ty += 6;
  });
  ctx.restore();
  if (contentH > viewH) {
    hits.addScroll(mx + 14, viewY, mw - 28, viewH, hs.rulesScroll, contentH - viewH);
  }
}

module.exports = {
  renderHomelandTab,
  renderHomelandModals,
  renderIdleModal: renderHomelandModals,
  updateHomelandState,
};
