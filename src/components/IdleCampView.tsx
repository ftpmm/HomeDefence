import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  Briefcase,
  Check,
  Clock,
  Coins,
  Compass,
  Eye,
  Flame,
  FlaskConical,
  Hammer,
  HeartPulse,
  HelpCircle,
  Lock,
  MapPin,
  Sparkles,
  Swords,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import {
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
} from '../data/gameData';
import {
  CampLandmarkConfig,
  CampStationId,
  NpcId,
  NpcRarity,
  PlayerSaveData,
} from '../types/game';
import {
  calculateAccumulatedIdleRewards,
  formatIdleDuration,
  getNpcRarityLabel,
} from '../utils/idleSystem';
import { soundFX } from '../utils/sound';
import { HeroAvatar, ResourceIcon, ShardIcon } from './HeroAvatar';
import { NpcAvatar } from './NpcAvatar';

interface IdleCampViewProps {
  save: PlayerSaveData;
  onClaimIdle: () => void;
  onToggleAssignNpc: (npcId: NpcId) => void;
  onAutoAssignNpcs: () => void;
  onUpgradeNpc: (npcId: NpcId) => void;
  onGoToBattle: () => void;
  onTutorialHomelandAction?: (
    phase: 'HOMELAND_1' | 'HOMELAND_2' | 'HOMELAND_3_ENCOURAGE'
  ) => void;
}

type RoadNodeId =
  | 'lane_nw_mine'
  | 'lane_n_gate'
  | 'lane_n_mid'
  | 'lane_ne_curve'
  | 'lane_ne_wood'
  | 'street_forge_door'
  | 'street_upper_w'
  | 'street_upper_mid'
  | 'street_upper_e'
  | 'street_med_front'
  | 'street_west_bend'
  | 'street_west_stone'
  | 'street_west_bench'
  | 'street_sw_curve'
  | 'street_sw_fork'
  | 'street_sw_south'
  | 'street_east_bend'
  | 'street_east_lamp'
  | 'street_east_herb'
  | 'street_se_curve'
  | 'street_se_fork'
  | 'plaza_w'
  | 'plaza_sw'
  | 'plaza_s'
  | 'plaza_se'
  | 'plaza_e'
  | 'plaza_lane_w'
  | 'plaza_lane_e'
  | 'market_apron_w'
  | 'market_apron_mid'
  | 'market_apron_e'
  | 'pier_approach';

interface RoadNode {
  x: number;
  y: number;
  neighbors: RoadNodeId[];
}

// Connected natural village lanes & town-square cobblestone paths strictly avoiding fences, flower boxes, crates, buildings & water
const CAMP_ROAD_GRAPH: Record<RoadNodeId, RoadNode> = {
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

const START_ROAD_NODES: RoadNodeId[] = [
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

interface RoamState {
  nodeId: RoadNodeId;
  x: number;
  y: number;
  facingLeft: boolean;
  moving: boolean;
  moveDurationMs: number;
  nextActionAt: number;
  chatter: string | null;
}

// Compact side-by-side standing offsets inside each building's open front yard
const STATION_MULTI_OFFSETS: Array<{ dx: number; dy: number }> = [
  { dx: 0, dy: 0 },
  { dx: -4.4, dy: 1.0 },
  { dx: 4.4, dy: 1.0 },
  { dx: 0, dy: 2.5 },
];

const RARITY_STYLES: Record<
  NpcRarity,
  { border: string; bg: string; badge: string }
> = {
  common: {
    border: 'border-lime-500/60',
    bg: 'bg-lime-950/35',
    badge: 'text-lime-300',
  },
  uncommon: {
    border: 'border-sky-400/60',
    bg: 'bg-sky-950/35',
    badge: 'text-sky-300',
  },
  epic: {
    border: 'border-purple-400/65',
    bg: 'bg-purple-950/35',
    badge: 'text-purple-300',
  },
  rare: {
    border: 'border-amber-400/70',
    bg: 'bg-amber-950/35',
    badge: 'text-amber-300',
  },
  mythic: {
    border: 'border-rose-400/75',
    bg: 'bg-rose-950/40',
    badge: 'text-rose-300',
  },
};

function getStationName(stationId: CampStationId): string {
  return CAMP_STATIONS.find((s) => s.id === stationId)?.name || '家园岗位';
}

function renderStationWorkTool(stationId: CampStationId) {
  switch (stationId) {
    case 'forge':
      return <Hammer className="w-3 h-3 text-amber-300" />;
    case 'watchtower':
      return <Eye className="w-3 h-3 text-sky-300" />;
    case 'medical':
      return <HeartPulse className="w-3 h-3 text-cyan-300" />;
    case 'kitchen':
      return <Flame className="w-3 h-3 text-orange-300" />;
    case 'alchemy':
      return <FlaskConical className="w-3 h-3 text-purple-300" />;
    case 'market':
    default:
      return <Coins className="w-3 h-3 text-yellow-300" />;
  }
}

export const IdleCampView: React.FC<IdleCampViewProps> = ({
  save,
  onClaimIdle,
  onToggleAssignNpc,
  onAutoAssignNpcs,
  onUpgradeNpc,
  onGoToBattle,
  onTutorialHomelandAction,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked' | 'assigned' | 'locked'>('all');
  const [inspectNpc, setInspectNpc] = useState<NpcId | null>(null);
  const [inspectLandmark, setInspectLandmark] = useState<CampLandmarkConfig | null>(null);
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [roamPositions, setRoamPositions] = useState<Partial<Record<NpcId, RoamState>>>({});

  // Viewport & spacious pannable 3:4 village map sizing (185% width, >=155% height & 3:4 aspect-safe)
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({ w: 420, h: 680 });
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const hasCenteredRef = useRef(false);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    movedDist: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    movedDist: 0,
  });
  const suppressClickRef = useRef(false);

  const mapW = useMemo(() => Math.round(viewportSize.w * 1.85), [viewportSize.w]);
  const mapH = useMemo(
    () => Math.max(Math.round(viewportSize.h * 1.55), Math.round(mapW * (4 / 3))),
    [viewportSize.h, mapW]
  );

  const clampPan = useCallback(
    (x: number, y: number, vw: number, vh: number, mw: number, mh: number) => {
      const minX = Math.min(0, vw - mw);
      const minY = Math.min(0, vh - mh);
      return {
        x: Math.max(minX, Math.min(0, x)),
        y: Math.max(minY, Math.min(0, y)),
      };
    },
    []
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateDims = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const vw = Math.round(rect.width);
      const vh = Math.round(rect.height);
      const nextMapW = Math.round(vw * 1.85);
      const nextMapH = Math.max(Math.round(vh * 1.55), Math.round(nextMapW * (4 / 3)));
      setViewportSize({ w: vw, h: vh });
      setPan((prev) => {
        if (!hasCenteredRef.current) {
          hasCenteredRef.current = true;
          return clampPan((vw - nextMapW) / 2, (vh - nextMapH) / 2, vw, vh, nextMapW, nextMapH);
        }
        return clampPan(prev.x, prev.y, vw, vh, nextMapW, nextMapH);
      });
    };

    updateDims();
    const observer = new ResizeObserver(updateDims);
    observer.observe(el);
    return () => observer.disconnect();
  }, [clampPan]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      movedDist: 0,
    };
    suppressClickRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const dist = Math.hypot(dx, dy);
    if (dist > dragRef.current.movedDist) {
      dragRef.current.movedDist = dist;
    }
    if (dist > 6) {
      suppressClickRef.current = true;
    }
    const clamped = clampPan(
      dragRef.current.origPanX + dx,
      dragRef.current.origPanY + dy,
      viewportSize.w,
      viewportSize.h,
      mapW,
      mapH
    );
    setPan(clamped);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (dragRef.current.movedDist > 6) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const unlockedSet = useMemo(() => new Set(save.unlockedNpcs || []), [save.unlockedNpcs]);
  const assignedList = useMemo(
    () => (save.idleAssignedNpcs || []).filter((id) => unlockedSet.has(id) && id in NPCS),
    [save.idleAssignedNpcs, unlockedSet]
  );
  const assignedSet = useMemo(() => new Set(assignedList), [assignedList]);

  // Rescued NPCs who are NOT assigned to a workstation stroll freely along cobblestone roads
  const roamingNpcs = useMemo(
    () => (save.unlockedNpcs || []).filter((id) => id in NPCS && !assignedSet.has(id)),
    [save.unlockedNpcs, assignedSet]
  );

  // Connected road-graph movement for free-roaming NPCs (strictly confined to cobblestone paths & plaza)
  useEffect(() => {
    if (roamingNpcs.length === 0) return;

    const initNow = Date.now();
    setRoamPositions((prev) => {
      const next = { ...prev };
      roamingNpcs.forEach((id, idx) => {
        if (!next[id]) {
          const startId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
          const node = CAMP_ROAD_GRAPH[startId];
          next[id] = {
            nodeId: startId,
            x: node.x,
            y: node.y,
            facingLeft: idx % 2 === 1,
            moving: false,
            moveDurationMs: 1200,
            nextActionAt: initNow + 450 + idx * 350,
            chatter: null,
          };
        }
      });
      return next;
    });

    const tickId = window.setInterval(() => {
      const now = Date.now();
      setRoamPositions((prev) => {
        let changed = false;
        const next: Partial<Record<NpcId, RoamState>> = { ...prev };

        roamingNpcs.forEach((id, idx) => {
          const fallbackId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
          const fallbackNode = CAMP_ROAD_GRAPH[fallbackId];
          const cur = next[id] || {
            nodeId: fallbackId,
            x: fallbackNode.x,
            y: fallbackNode.y,
            facingLeft: false,
            moving: false,
            moveDurationMs: 1200,
            nextActionAt: now + 600,
            chatter: null,
          };

          if (now < cur.nextActionAt) return;
          changed = true;

          // If just arrived from a walk, settle into grounded idle & pause briefly
          if (cur.moving) {
            const wantChatter = Math.random() < 0.36;
            const lines = NPCS[id]?.idleChatter || ['家园真热闹~'];
            next[id] = {
              ...cur,
              moving: false,
              nextActionAt: now + 1100 + Math.floor(Math.random() * 1300),
              chatter: wantChatter ? lines[Math.floor(Math.random() * lines.length)] : null,
            };
            return;
          }

          // Choose a directly connected cobblestone neighbor node
          const curNode = CAMP_ROAD_GRAPH[cur.nodeId] || fallbackNode;
          const neighbors = curNode.neighbors;
          const targetId = neighbors[Math.floor(Math.random() * neighbors.length)];
          const targetNode = CAMP_ROAD_GRAPH[targetId];

          // Tiny local cobblestone offset within road width (+/- 1.2%) so characters don't stack identically
          const tx = targetNode.x + (Math.random() - 0.5) * 1.8;
          const ty = targetNode.y + (Math.random() - 0.5) * 1.4;
          const dist = Math.hypot(tx - cur.x, (ty - cur.y) * 1.33);
          const durationMs = Math.max(950, Math.min(2600, Math.round(dist * 135)));

          next[id] = {
            nodeId: targetId,
            x: tx,
            y: ty,
            facingLeft: Math.abs(tx - cur.x) > 0.6 ? tx < cur.x : cur.facingLeft,
            moving: true,
            moveDurationMs: durationMs,
            nextActionAt: now + durationMs,
            chatter: null,
          };
        });

        return changed ? next : prev;
      });
    }, 220);

    return () => window.clearInterval(tickId);
  }, [roamingNpcs]);

  // Exact workstation pad placements for deployed NPCs (standing firmly on reserved flat pads)
  const workingPlacements = useMemo(() => {
    const stationCounts: Partial<Record<CampStationId, number>> = {};
    return assignedList.map((npcId) => {
      const cfg = NPCS[npcId];
      const stCfg = CAMP_STATIONS.find((s) => s.id === cfg.stationId) || CAMP_STATIONS[0];
      const countAtStation = stationCounts[stCfg.id] || 0;
      stationCounts[stCfg.id] = countAtStation + 1;
      const offset = STATION_MULTI_OFFSETS[countAtStation % STATION_MULTI_OFFSETS.length];
      return {
        npcId,
        cfg,
        station: stCfg,
        xPct: Math.max(10, Math.min(90, stCfg.xPct + offset.dx)),
        yPct: Math.max(18, Math.min(90, stCfg.yPct + offset.dy)),
      };
    });
  }, [assignedList]);

  const summary = calculateAccumulatedIdleRewards(save, nowMs);
  const { rates, rewards, cappedSec, isFull } = summary;
  const { teamStats } = rates;

  const hasClaimable =
    rewards.coins > 0 ||
    rewards.gems > 0 ||
    rewards.weaponShards > 0 ||
    rewards.stamina > 0 ||
    rewards.tickets > 0;

  const maxAllowedSharePct = (teamStats.chapter1Coeff * 40).toFixed(1);

  const sortedNpcs = useMemo(() => {
    const list = [...NPC_ORDER].filter((id) => {
      const unlocked = unlockedSet.has(id);
      const assigned = assignedSet.has(id);
      if (filterMode === 'unlocked') return unlocked;
      if (filterMode === 'assigned') return assigned;
      if (filterMode === 'locked') return !unlocked;
      return true;
    });
    return list.sort((a, b) => {
      const au = unlockedSet.has(a) ? 0 : 1;
      const bu = unlockedSet.has(b) ? 0 : 1;
      if (au !== bu) return au - bu;
      const aa = assignedSet.has(a) ? 0 : 1;
      const ba = assignedSet.has(b) ? 0 : 1;
      if (aa !== ba) return aa - ba;
      return NPCS[b].unlockStage - NPCS[a].unlockStage;
    });
  }, [filterMode, unlockedSet, assignedSet]);

  const inspectedCfg = inspectNpc ? NPCS[inspectNpc] : null;
  const inspectedUnlocked = inspectNpc ? unlockedSet.has(inspectNpc) : false;
  const inspectedAssigned = inspectNpc ? assignedSet.has(inspectNpc) : false;
  const inspectedLv = inspectNpc ? save.npcLevels?.[inspectNpc] || 1 : 1;
  const inspectedShards = inspectNpc ? save.npcShards?.[inspectNpc] || 0 : 0;
  const inspectedReq = getNpcShardsRequired(inspectedLv);

  const handleMapNpcClick = (npcId: NpcId) => {
    if (suppressClickRef.current) return;
    soundFX.playClick();
    setInspectNpc(npcId);
  };

  const handleMapLandmarkClick = (landmark: CampLandmarkConfig) => {
    if (suppressClickRef.current) return;
    soundFX.playClick();
    setInspectLandmark(landmark);
  };

  const handleMapClaimClick = () => {
    if (suppressClickRef.current) return;
    onClaimIdle();
  };

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className="relative flex-1 h-full w-full overflow-hidden bg-[#1e311c] text-white select-none touch-none cursor-grab active:cursor-grabbing"
    >
      {/* 1. Full-Bleed Pannable World Map (160% width, >=138% height & 3:4 aspect-safe) */}
      <div
        style={{
          width: `${mapW}px`,
          height: `${mapH}px`,
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
        }}
        className={`relative origin-top-left will-change-transform ${
          isDragging ? '' : 'transition-transform duration-150 ease-out'
        }`}
      >
        <img
          src={GAME_IMAGES.campWorldMap}
          alt="家园探索大地图"
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-cover pointer-events-none select-none"
        />

        {/* Exploration Landmarks in Outer Corners (positioning wrapper separated from button transform) */}
        {EXPLORATION_LANDMARKS.map((lm) => (
          <div
            key={lm.id}
            style={{ left: `${lm.xPct}%`, top: `${lm.yPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleMapLandmarkClick(lm);
              }}
              className="group flex flex-col items-center focus:outline-none transition-transform duration-100 active:translate-y-[1.5px]"
              title={`${lm.name} · ${lm.subtitle}`}
            >
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-[#2a170b]/92 border-2 border-amber-300/80 shadow-[0_2px_6px_rgba(0,0,0,0.55)] group-hover:brightness-110">
                <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="text-[11px] font-extrabold text-amber-100 whitespace-nowrap">
                  {lm.name}
                </span>
              </div>
              <span className="mt-0.5 px-1.5 py-0.5 rounded-md bg-slate-950/80 border border-cyan-400/45 text-[9px] font-bold text-cyan-200 whitespace-nowrap shadow">
                点击探索
              </span>
            </button>
          </div>
        ))}

        {/* Workstation Building Name Tags (pinned cleanly over building roofs, never overlapping pad NPCs) */}
        {CAMP_STATIONS.map((station) => (
          <div
            key={station.id}
            style={{
              left: `${station.labelXPct}%`,
              top: `${station.labelYPct}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (suppressClickRef.current) return;
                soundFX.playClick();
                setFilterMode('all');
                setShowRosterModal(true);
              }}
              className="px-2 py-0.5 rounded-lg bg-[#2b180c]/88 border border-amber-200/55 text-[10px] font-extrabold text-amber-100 whitespace-nowrap shadow-sm hover:brightness-110 active:translate-y-[1px] transition-transform duration-100 focus:outline-none"
            >
              {station.name}
            </button>
          </div>
        ))}

        {/* Central Village Wishing Well (at 51.5%, 54%) — Normal Tactile Map-Styled Button */}
        <div
          style={{ left: '51.5%', top: '54%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-25"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleMapClaimClick();
            }}
            className={`flex items-center gap-1 px-3 py-1 rounded-xl border-[2.5px] border-[#3b1e0a] font-extrabold text-[11px] whitespace-nowrap transition-transform duration-100 active:translate-y-[1.5px] focus:outline-none ${
              hasClaimable
                ? 'bg-gradient-to-b from-[#fef08a] via-[#fbbf24] to-[#d97706] text-[#3b1e0a] shadow-[0_2px_0_#3b1e0a,0_5px_12px_rgba(0,0,0,0.45)] active:shadow-[0_0.5px_0_#3b1e0a] hover:brightness-105'
                : 'bg-gradient-to-b from-[#f5e6c8] to-[#d6b888] text-[#4a2810] shadow-[0_2px_0_#3b1e0a,0_4px_10px_rgba(0,0,0,0.35)] active:shadow-[0_0.5px_0_#3b1e0a] hover:brightness-105'
            }`}
            title="点击领取家园累积收益"
          >
            <Sparkles
              className={`w-3.5 h-3.5 shrink-0 ${
                hasClaimable ? 'text-[#9a3412]' : 'text-[#78350f]'
              }`}
            />
            <span>领取收益</span>
          </button>
        </div>

        {/* Deployed NPCs Standing Grounded on Reserved Workstation Pads (Icon-Only Status Marker) */}
        {workingPlacements.map(({ npcId, cfg, station, xPct, yPct }) => {
          const lv = save.npcLevels?.[npcId] || 1;
          const shards = save.npcShards?.[npcId] || 0;
          const req = getNpcShardsRequired(lv);
          const canUpgrade = lv < NPC_MAX_LEVEL && shards >= req;

          return (
            <div
              key={`work-${npcId}`}
              style={{ left: `${xPct}%`, top: `${yPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMapNpcClick(npcId);
                }}
                className="group flex flex-col items-center focus:outline-none active:scale-95 transition-transform duration-100"
                title={`${cfg.name} (${station.name} · 点击升级或调整)`}
              >
                {/* Icon-Only Deployed Marker (Zero Text) */}
                <div
                  className="mb-0.5 w-5 h-5 rounded-full bg-gradient-to-b from-emerald-300 to-emerald-600 border-2 border-[#2b180c] flex items-center justify-center text-slate-950 shadow-md"
                  aria-label="在岗中"
                >
                  <Briefcase className="w-2.5 h-2.5 stroke-[2.7]" />
                </div>

                <div className="relative flex flex-col items-center">
                  {/* Ground Contact Shadow anchoring character squarely on the stone/dirt pad */}
                  <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-10 h-2.5 rounded-full bg-[#1a0f07]/45" />

                  <div className="relative animate-npc-work group-hover:scale-105 transition-transform">
                    <NpcAvatar
                      npcId={npcId}
                      size={52}
                      className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]"
                    />
                  </div>

                  {/* Animated Station Work Tool Accent at Hands */}
                  <span className="pointer-events-none absolute -right-2 bottom-1.5 w-5 h-5 rounded-full bg-[#24140a]/90 border border-amber-300/75 flex items-center justify-center shadow animate-work-tool">
                    {renderStationWorkTool(station.id)}
                  </span>

                  {canUpgrade && (
                    <span className="absolute -top-0.5 -right-1 w-4 h-4 rounded-full bg-amber-400 border-2 border-[#3b1e0a] flex items-center justify-center text-[9px] font-black text-slate-950 shadow">
                      ↑
                    </span>
                  )}
                </div>

                <span className="mt-0.5 px-1.5 py-0.5 rounded-lg bg-[#1c120b]/90 border border-amber-400/70 text-[10px] font-extrabold text-white whitespace-nowrap shadow">
                  {cfg.name} <span className="text-amber-300 font-num">Lv.{lv}</span>
                </span>
              </button>
            </div>
          );
        })}

        {/* Free-Roaming Unassigned NPCs Walking Strictly Along Connected Cobblestone Roads */}
        {roamingNpcs.map((npcId, idx) => {
          const cfg = NPCS[npcId];
          const lv = save.npcLevels?.[npcId] || 1;
          const shards = save.npcShards?.[npcId] || 0;
          const canUpgrade = lv < NPC_MAX_LEVEL && shards >= getNpcShardsRequired(lv);
          const fallbackId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
          const fallbackNode = CAMP_ROAD_GRAPH[fallbackId];
          const pos = roamPositions[npcId] || {
            nodeId: fallbackId,
            x: fallbackNode.x,
            y: fallbackNode.y,
            facingLeft: false,
            moving: false,
            moveDurationMs: 1200,
            nextActionAt: 0,
            chatter: null,
          };

          return (
            <div
              key={`roam-${npcId}`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transitionProperty: 'left, top',
                transitionDuration: `${pos.moveDurationMs}ms`,
                transitionTimingFunction: 'linear',
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-15"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMapNpcClick(npcId);
                }}
                className="group flex flex-col items-center focus:outline-none active:scale-95 transition-transform duration-100"
                title={`${cfg.name} · 广场小道活动 (点击安排上岗/升级)`}
              >
                {pos.chatter && (
                  <div className="mb-0.5 px-2 py-0.5 rounded-lg bg-white/95 border-[1.5px] border-[#3b1e0a] text-[9px] font-extrabold text-slate-900 whitespace-nowrap shadow-md">
                    {pos.chatter}
                  </div>
                )}

                <div className="relative flex flex-col items-center">
                  {/* Ground Contact Shadow */}
                  <div
                    className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-8 h-2 rounded-full bg-[#1a0f07]/42 ${
                      pos.moving ? 'animate-npc-walk-shadow' : ''
                    }`}
                  />

                  <div
                    className={`relative group-hover:scale-105 transition-transform ${
                      pos.moving ? 'animate-npc-walk' : 'animate-npc-idle'
                    }`}
                  >
                    <div className={pos.facingLeft ? '-scale-x-100' : ''}>
                      <NpcAvatar
                        npcId={npcId}
                        size={46}
                        className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.38)]"
                      />
                    </div>
                  </div>

                  {canUpgrade && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-400 border-2 border-[#3b1e0a] flex items-center justify-center text-[9px] font-black text-slate-950 shadow">
                      ↑
                    </span>
                  )}
                </div>

                <span className="mt-0.5 px-1.5 py-0.5 rounded-md bg-slate-950/80 border border-slate-400/60 text-[9px] font-bold text-slate-100 whitespace-nowrap">
                  {cfg.name}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Top Canopy Scrim for Overlaid Resource Header & HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-slate-950/70 via-slate-950/25 to-transparent z-20" />

      {/* 2. Floating Top Homeland HUD (positioned cleanly beneath overlaid resource header) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute top-[66px] inset-x-2.5 z-30 space-y-1.5 pointer-events-none"
      >
        <div className="flex items-center justify-between gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-1.5 bg-slate-950/85 border border-amber-400/55 rounded-xl px-2.5 py-1 backdrop-blur-[2px] shadow">
            <Clock className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span
              className={`font-num text-xs font-extrabold tabular-nums ${
                isFull ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {formatIdleDuration(cappedSec)}
            </span>
            <span className="text-[10px] text-slate-400 font-num">/ {MAX_IDLE_HOURS}h</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="bg-slate-950/85 border border-cyan-400/45 rounded-xl px-2 py-1 backdrop-blur-[2px] shadow flex items-center gap-1 text-[11px] font-extrabold tabular-nums">
              <span className="text-cyan-300">队效 {Math.round(teamStats.efficiency * 100)}%</span>
              <span className="text-slate-500">·</span>
              <span className="text-amber-300">
                {teamStats.dailyPowerSharePct}%/{maxAllowedSharePct}%
              </span>
            </div>
            {(!save.tutorialStep || save.tutorialStep === 'DONE') && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowRulesModal(true);
                }}
                className="w-7 h-7 rounded-xl bg-slate-950/85 hover:bg-slate-800 border border-slate-500/70 flex items-center justify-center text-amber-300 transition shadow"
                aria-label="家园系统规则说明"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Second Row: Icon-only Partner Roster (Left) & Icon-only Auto-Assign (Right) */}
        {(!save.tutorialStep || save.tutorialStep === 'DONE') && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setShowRosterModal(true);
              }}
              aria-label="伙伴名录"
              title="伙伴名录"
              className="pointer-events-auto w-9 h-9 rounded-xl bg-[#2a170b]/90 hover:bg-[#3a2110] border-2 border-amber-400/75 flex items-center justify-center text-amber-300 shadow-[0_2px_0_#1e0e04] active:translate-y-0.5 transition"
            >
              <Users className="w-4.5 h-4.5" />
            </button>

            <button
              type="button"
              onClick={onAutoAssignNpcs}
              aria-label="一键上岗"
              title="一键上岗"
              className="pointer-events-auto w-9 h-9 rounded-xl bg-[#0e2a38]/90 hover:bg-[#133b4e] border-2 border-cyan-400/75 flex items-center justify-center text-cyan-300 shadow-[0_2px_0_#071720] active:translate-y-0.5 transition"
            >
              <Wand2 className="w-4.5 h-4.5" />
            </button>
          </div>
        )}
      </div>

      {/* Optional Rescue Callout Banner when 0 NPCs rescued (tucked on bottom-right, hidden during tutorial story bubbles) */}
      {save.unlockedNpcs.length === 0 &&
        save.tutorialStep !== 'HOMELAND_1' &&
        save.tutorialStep !== 'HOMELAND_2' &&
        save.tutorialStep !== 'HOMELAND_3_ENCOURAGE' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-2.5 right-2.5 z-30 flex items-center gap-2 rounded-xl bg-[#231409]/90 border-2 border-[#3b1e0a] px-2.5 py-1.5 shadow-lg backdrop-blur-[2px]"
        >
          <span className="text-[10px] font-bold text-amber-100 whitespace-nowrap">
            暂无获救伙伴
          </span>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onGoToBattle();
            }}
            className="px-2 py-1 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 border border-[#3b1e0a] text-[10px] font-extrabold text-[#3b1e0a] flex items-center gap-1 shrink-0 active:translate-y-0.5 transition"
          >
            <Swords className="w-3 h-3" />
            <span>去营救</span>
          </button>
        </div>
      )}

      {/* 3. Compact Vertical Yield Column (Bottom-Left, zero backdrop panel, zero hourly rates) */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-30 flex flex-col gap-0.5">
        <div className="flex items-center gap-1">
          <ResourceIcon type="coin" size={14} />
          <span className="font-num text-[11px] font-extrabold text-amber-300 tabular-nums text-stroke-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
            {rewards.coins}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <ResourceIcon type="gem" size={14} />
          <span className="font-num text-[11px] font-extrabold text-emerald-300 tabular-nums text-stroke-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
            {rewards.gems}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <ShardIcon size={14} />
          <span className="font-num text-[11px] font-extrabold text-cyan-300 tabular-nums text-stroke-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
            {rewards.weaponShards}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <ResourceIcon type="meat" size={14} />
          <span className="font-num text-[11px] font-extrabold text-orange-300 tabular-nums text-stroke-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
            {rewards.stamina}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <ResourceIcon type="ticket" size={14} />
          <span className="font-num text-[11px] font-extrabold text-yellow-200 tabular-nums text-stroke-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
            {rewards.tickets}
          </span>
        </div>
      </div>

      {/* Partner Roster & Workstation Slots Drawer Modal */}
      {showRosterModal && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setShowRosterModal(false)}
          className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center px-2.5 pt-[70px] pb-2.5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-full rounded-3xl bg-[#1e2332] border-2 border-amber-400/70 p-3 flex flex-col gap-2.5 text-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-2 shrink-0">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-300" />
                <h3 className="font-display text-sm font-extrabold text-amber-300">
                  家园伙伴名录 ({save.unlockedNpcs.length}/{NPC_ORDER.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRosterModal(false)}
                className="w-7 h-7 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 6 Workstation Slots */}
            <div className="rounded-2xl bg-[#252a3a] border border-slate-700 p-2 space-y-1.5 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-cyan-200">
                  在岗编制 ({assignedList.length}/{MAX_IDLE_SLOTS})
                </span>
                <button
                  type="button"
                  onClick={onAutoAssignNpcs}
                  className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-[10px] font-extrabold flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>一键最优</span>
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {Array.from({ length: MAX_IDLE_SLOTS }).map((_, slotIdx) => {
                  const npcId = assignedList[slotIdx];
                  if (!npcId) {
                    return (
                      <div
                        key={slotIdx}
                        className="h-[62px] rounded-xl border border-dashed border-slate-600 bg-[#141722] flex flex-col items-center justify-center text-slate-500"
                      >
                        <span className="text-xs font-bold">+</span>
                        <span className="text-[8px]">空岗位</span>
                      </div>
                    );
                  }
                  const cfg = NPCS[npcId];
                  const lv = save.npcLevels?.[npcId] || 1;
                  const st = RARITY_STYLES[cfg.rarity];
                  return (
                    <button
                      key={npcId}
                      type="button"
                      onClick={() => onToggleAssignNpc(npcId)}
                      title={`点击撤回广场：${cfg.name}`}
                      className={`h-[62px] rounded-xl border ${st.border} ${st.bg} flex flex-col items-center justify-center p-0.5 hover:brightness-110 active:scale-95 transition`}
                    >
                      <NpcAvatar npcId={npcId} size={32} />
                      <span className="text-[9px] font-extrabold text-white leading-none truncate w-full text-center mt-0.5">
                        {cfg.name}
                      </span>
                      <span className="font-num text-[8px] font-bold text-amber-300 leading-none mt-0.5">
                        Lv.{lv}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] font-bold text-slate-300">点击伙伴可查看或调整</span>
              <div className="flex items-center gap-1 p-0.5 bg-[#141722] border border-slate-700/80 rounded-lg">
                {(
                  [
                    { id: 'all' as const, label: '全部' },
                    { id: 'unlocked' as const, label: '已获救' },
                    { id: 'assigned' as const, label: '在岗中' },
                    { id: 'locked' as const, label: '待营救' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setFilterMode(tab.id);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition whitespace-nowrap ${
                      filterMode === tab.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable NPC List */}
            <div className="flex-1 overflow-y-auto game-scroll space-y-2 pr-0.5">
              {sortedNpcs.length === 0 ? (
                <div className="rounded-2xl bg-[#252a3a] border border-slate-700/80 p-4 text-center text-xs text-slate-400">
                  当前筛选下暂无伙伴
                </div>
              ) : (
                sortedNpcs.map((npcId) => {
                  const cfg = NPCS[npcId];
                  const unlocked = unlockedSet.has(npcId);
                  const isAssigned = assignedSet.has(npcId);
                  const lv = save.npcLevels?.[npcId] || 1;
                  const shards = save.npcShards?.[npcId] || 0;
                  const isMaxLv = lv >= NPC_MAX_LEVEL;
                  const reqShards = getNpcShardsRequired(lv);
                  const canUpgrade = unlocked && !isMaxLv && shards >= reqShards;
                  const st = RARITY_STYLES[cfg.rarity];
                  const stationName = getStationName(cfg.stationId);

                  return (
                    <div
                      key={npcId}
                      onClick={() => {
                        soundFX.playClick();
                        setInspectNpc(npcId);
                      }}
                      className={`rounded-2xl border-2 p-2 flex items-center gap-2.5 cursor-pointer transition hover:brightness-105 ${
                        unlocked
                          ? `${st.border} ${st.bg}`
                          : 'border-slate-800 bg-[#191d29] opacity-80'
                      }`}
                    >
                      <div className="relative w-13 h-13 rounded-xl bg-[#11141e] border border-slate-700/80 flex items-center justify-center shrink-0">
                        <div className={!unlocked ? 'grayscale opacity-50' : ''}>
                          <NpcAvatar npcId={npcId} size={46} />
                        </div>
                        {!unlocked && (
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-600 flex items-center justify-center text-slate-400">
                            <Lock className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-extrabold text-white">{cfg.name}</span>
                          <span className={`text-[10px] font-extrabold ${st.badge}`}>
                            {getNpcRarityLabel(cfg.rarity)} · {cfg.roleCategory}
                          </span>
                          {unlocked && (
                            <span className="font-num text-[10px] font-extrabold text-amber-300">
                              Lv.{lv}/{NPC_MAX_LEVEL}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-300 truncate mt-0.5">
                          {cfg.title} · 「{stationName}」 · {cfg.specialty}
                        </div>
                        {unlocked ? (
                          <div className="text-[10px] font-bold mt-0.5 flex items-center gap-2 tabular-nums">
                            <span className={isAssigned ? 'text-emerald-300' : 'text-sky-300'}>
                              {isAssigned ? `在岗 · ${cfg.workVerb}` : '广场自由活动'}
                            </span>
                            <span className="text-slate-500">·</span>
                            <span className="font-num text-amber-200">
                              {isMaxLv ? '已满级' : `碎片 ${shards}/${reqShards}`}
                            </span>
                          </div>
                        ) : (
                          <div className="text-[10px] font-bold text-amber-300/90 mt-0.5">
                            第 {cfg.unlockStage} 关起击碎囚笼营救{shards > 0 ? ` · 碎片 ${shards}` : ''}
                          </div>
                        )}
                      </div>

                      {unlocked && (
                        <div
                          className="flex flex-col gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onToggleAssignNpc(npcId)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1 border transition whitespace-nowrap ${
                              isAssigned
                                ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                                : 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border-sky-400/50'
                            }`}
                          >
                            {isAssigned ? (
                              <>
                                <Check className="w-3 h-3 stroke-[3]" />
                                <span>在岗</span>
                              </>
                            ) : (
                              <span>上岗</span>
                            )}
                          </button>

                          {!isMaxLv && (
                            <button
                              type="button"
                              onClick={() => onUpgradeNpc(npcId)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1 border transition whitespace-nowrap ${
                                canUpgrade
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200'
                                  : 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}
                            >
                              <ArrowUpCircle className="w-3 h-3" />
                              <span>升级</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inspect Partner Modal (Direct Map Click Interaction: 上岗/下岗 & 升级) */}
      {inspectNpc && inspectedCfg && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setInspectNpc(null)}
          className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center px-4 pt-[70px] pb-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-3xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-amber-400/75 p-4 text-white shadow-2xl space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-950/85 border border-slate-700 flex items-center justify-center shrink-0">
                  <div className={!inspectedUnlocked ? 'grayscale opacity-50' : ''}>
                    <NpcAvatar npcId={inspectNpc} size={60} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-base font-extrabold text-amber-300">
                      {inspectedCfg.name}
                    </h3>
                    <span className="text-[11px] font-bold text-slate-300">
                      {inspectedCfg.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-300 font-bold mt-0.5">
                    {getNpcRarityLabel(inspectedCfg.rarity)} · {inspectedCfg.roleCategory} · 岗位「
                    {getStationName(inspectedCfg.stationId)}」
                  </div>
                  {inspectedUnlocked ? (
                    <div className="font-num text-[11px] text-cyan-300 font-extrabold mt-0.5">
                      Lv.{inspectedLv}/{NPC_MAX_LEVEL} ·{' '}
                      {inspectedAssigned
                        ? `在岗 · ${inspectedCfg.workVerb} (100%产出)`
                        : assignedList.length < MAX_IDLE_SLOTS
                          ? '自由活动中 (空位50%产出)'
                          : '广场自由活动'}
                    </div>
                  ) : (
                    <div className="text-[11px] text-amber-200 font-bold mt-0.5">
                      第 {inspectedCfg.unlockStage} 关起击碎囚笼营救
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectNpc(null)}
                className="w-7 h-7 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 border border-slate-800 rounded-xl p-2.5">
              {inspectedCfg.description}
            </p>

            <div className="flex items-center justify-between text-[11px] px-1">
              <span className="text-slate-400">专长：{inspectedCfg.specialty}</span>
              <span className="font-num font-bold text-amber-300">
                {inspectedLv >= NPC_MAX_LEVEL
                  ? '已达满级'
                  : `升级碎片：${inspectedShards}/${inspectedReq}`}
              </span>
            </div>

            {inspectedUnlocked ? (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onToggleAssignNpc(inspectNpc);
                  }}
                  className={`py-2 rounded-xl text-xs font-extrabold border-2 transition ${
                    inspectedAssigned
                      ? 'bg-slate-700 hover:bg-slate-600 border-slate-500 text-white'
                      : 'bg-gradient-to-b from-emerald-400 to-teal-600 border-[#0b0d14] text-slate-950'
                  }`}
                >
                  {inspectedAssigned ? '撤回广场休息' : '派遣到岗工作'}
                </button>
                <button
                  type="button"
                  disabled={inspectedLv >= NPC_MAX_LEVEL}
                  onClick={() => onUpgradeNpc(inspectNpc)}
                  className={`py-2 rounded-xl text-xs font-extrabold border-2 transition ${
                    inspectedLv >= NPC_MAX_LEVEL
                      ? 'bg-slate-800 border-slate-700 text-slate-500'
                      : inspectedShards >= inspectedReq
                        ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-[#0b0d14] text-slate-950'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {inspectedLv >= NPC_MAX_LEVEL ? '已满级' : '碎片升级'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setInspectNpc(null);
                  setShowRosterModal(false);
                  onGoToBattle();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-[#0b0d14] text-slate-950 text-xs font-extrabold"
              >
                前往关卡营救
              </button>
            )}
          </div>
        </div>
      )}

      {/* Exploration Landmark Preview Modal */}
      {inspectLandmark && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setInspectLandmark(null)}
          className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center px-4 pt-[70px] pb-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-3xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-cyan-400/70 p-4 text-white shadow-2xl space-y-3"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-700/80 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-amber-300">
                    {inspectLandmark.name}
                  </h3>
                  <p className="text-[11px] font-bold text-cyan-300">{inspectLandmark.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectLandmark(null)}
                className="w-7 h-7 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 border border-slate-800 rounded-xl p-2.5">
              {inspectLandmark.description}
            </p>

            <div className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-2.5 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400 shrink-0">规划玩法</span>
                <span className="font-bold text-emerald-300 text-right">
                  {inspectLandmark.futureGameplay}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400 shrink-0">预期掉落</span>
                <span className="font-bold text-amber-200 text-right">
                  {inspectLandmark.previewRewards}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setInspectLandmark(null)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-b from-cyan-400 to-sky-600 border-2 border-[#0b0d14] text-slate-950 text-xs font-extrabold"
            >
              探索区域即将开放 · 敬请期待
            </button>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {showRulesModal && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setShowRulesModal(false)}
          className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center px-4 pt-[70px] pb-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-3xl bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-slate-600 p-4 text-white space-y-2.5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <h3 className="font-display text-sm font-extrabold text-amber-300">
                家园系统规则说明
              </h3>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="w-7 h-7 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <p>
                • 自由拖动宽幅家园地图可查看 6 处职业工作台与 4 处探索秘境（废弃矿洞、迷雾深林、古老祭坛、隐秘码头）。
              </p>
              <p>
                • 直接点击地图上的伙伴即可升级、上岗或撤回休息；已上岗的伙伴将在建筑前专属工位站立劳作并显示工作图标标记，享有 100% 产出。若仍有空余岗位，石道上漫步的空闲伙伴也会自动补位并产生 50% 减半收益！
              </p>
              <p>
                • 当前阶段最高可产出「{getNpcRarityLabel(teamStats.maxAttainableRarity)}」品质伙伴，最多累计 {MAX_IDLE_HOURS} 小时，24h 满配产出不超过免费玩家日产的 40%。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Story-Driven Rescued Villager Speech Bubble Tutorial Overlay */}
      {(save.tutorialStep === 'HOMELAND_1' ||
        save.tutorialStep === 'HOMELAND_2' ||
        save.tutorialStep === 'HOMELAND_3_ENCOURAGE') &&
        onTutorialHomelandAction && (() => {
          const isH1 = save.tutorialStep === 'HOMELAND_1';
          const isH2 = save.tutorialStep === 'HOMELAND_2';
          const rescuedPrimaryNpc: NpcId =
            isH1
              ? save.unlockedNpcs[0] || 'npc_scout'
              : isH2
                ? save.unlockedNpcs[save.unlockedNpcs.length - 1] || 'npc_forager'
                : save.unlockedNpcs[0] || 'npc_scout';
          const speakerCfg = NPCS[rescuedPrimaryNpc] || NPCS.npc_scout;
          const giftHeroId = isH1 ? 'needle' : isH2 ? 'pea' : null;
          const giftHero = giftHeroId ? HEROES[giftHeroId] : null;

          return (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-2.5 z-40 px-3 flex justify-center pointer-events-auto"
            >
              <div className="relative w-full max-w-[392px] rounded-[24px] bg-[#fff7e2] border-[3px] border-[#3b1e0a] shadow-[0_10px_28px_rgba(0,0,0,0.55)] p-3.5 text-[#3b1e0a]">
                {/* Comic Bubble Tail */}
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-[#fef0c7] border-[2.5px] border-[#3b1e0a] flex items-center justify-center shadow-inner">
                      <NpcAvatar npcId={rescuedPrimaryNpc} size={52} />
                    </div>
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-[#3b1e0a] text-[#fde047] text-[10px] font-extrabold leading-none">
                      {speakerCfg.name}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-200/80 border border-amber-700/25 text-[10px] font-extrabold text-amber-900 mb-1">
                      <Sparkles className="w-3 h-3 text-amber-700" />
                      <span>
                        {isH1
                          ? '劫后重逢 · 小镇守望'
                          : isH2
                            ? '老街回暖 · 新的援手'
                            : '别气馁 · 工坊点火'}
                      </span>
                    </div>

                    {isH1 && (
                      <p className="text-[12px] font-bold leading-relaxed text-[#3b1e0a]">
                        「恩人，总算活着回到镇口了！以后我就在哨塔和石道边帮您看着镇子——哪怕您出门清剿怪物或歇息时，我们获救的街坊也会默默守望、烧火攒补给，把攒下的金币、宝石、武器碎片与体力打包好等您来取！
                        可前边镇里还有好几位老邻居被怪物抓着，您能继续去救救大家吗？临行前请收下我藏在塔楼里的第二枚<span className="text-sky-700 font-extrabold">「红线银针」</span>子弹！」
                      </p>
                    )}

                    {isH2 && (
                      <p className="text-[12px] font-bold leading-relaxed text-[#3b1e0a]">
                        「风车街口又听见大家的笑声啦！多亏您一路杀穿林道，我们刚凑回来的伙伴已经在镇上生火铺摊子、替战车打磨补给了。
                        听逃出来的猎户说，前面关卡的领主披了厚甲，把另一位村民困在法阵里！这枚压箱底的第三种<span className="text-emerald-700 font-extrabold">「连发豌豆炮」</span>请您带上，快去迎战第 3 关吧！」
                      </p>
                    )}

                    {!isH1 && !isH2 && (
                      <p className="text-[12px] font-bold leading-relaxed text-[#3b1e0a]">
                        「快扶住！刚才第 3 关那头领主的硬甲太邪门，差点把战车撞散……但千万别放弃！
                        您护住镇子的恩情我们都记在心里——刚才我和街坊们连夜把镇东的<span className="text-amber-700 font-extrabold">「武器强化与上阵台」</span>修通了，还从废墟里翻出了够升级这三种子弹的全部碎片和金币，快跟我去把子弹强化起来再杀回去救人！」
                      </p>
                    )}
                  </div>
                </div>

                {/* Gift Showcase Strip */}
                {giftHero ? (
                  <div className="mt-2.5 flex items-center gap-2.5 px-2.5 py-2 rounded-2xl bg-[#fde68a]/55 border-2 border-[#b45309]/40">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 border-2 border-[#3b1e0a] flex items-center justify-center shrink-0">
                      <HeroAvatar heroId={giftHero.id} size={34} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-extrabold text-[#78350f]">
                        获赠新子弹：{giftHero.name}（自动上阵）
                      </div>
                      <div className="text-[10px] font-bold text-[#92400e] truncate">
                        {giftHero.attackSummary}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-2xl bg-[#fde68a]/55 border-2 border-[#b45309]/40">
                    <div className="flex items-center gap-1.5">
                      {(['bullet', 'needle', 'pea'] as const).map((hid) => (
                        <div
                          key={hid}
                          className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-slate-900 border border-[#3b1e0a]"
                        >
                          <HeroAvatar heroId={hid} size={20} />
                          <span className="text-[10px] font-extrabold text-amber-200">碎片足额</span>
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] font-extrabold text-[#78350f] shrink-0">
                      解锁「上阵强化」
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playChestUnlock();
                    onTutorialHomelandAction(
                      isH1
                        ? 'HOMELAND_1'
                        : isH2
                          ? 'HOMELAND_2'
                          : 'HOMELAND_3_ENCOURAGE'
                    );
                  }}
                  className="mt-3 w-full py-2.5 rounded-2xl bg-gradient-to-b from-[#4ade80] via-[#22c55e] to-[#15803d] hover:brightness-105 border-[2.5px] border-[#3b1e0a] shadow-[0_3px_0_#14532d] active:translate-y-0.5 text-white font-display font-extrabold text-sm text-stroke-dark transition"
                >
                  {isH1
                    ? '收下「红线银针」· 前往第 2 关'
                    : isH2
                      ? '收下「连发豌豆炮」· 迎战第 3 关'
                      : '打开「上阵强化」升级子弹'}
                </button>
              </div>
            </div>
          );
        })()}
    </div>
  );
};
