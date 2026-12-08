import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpCircle,
  BookOpen,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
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
  Settings,
  Shield,
  ShoppingBag,
  Skull,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  CAMP_STATIONS,
  EXPLORATION_LANDMARKS,
  FEATURE_UNLOCK_CONFIGS,
  GAME_IMAGES,
  HERO_CLASSES,
  HEROES,
  MAX_IDLE_HOURS,
  NPCS,
  NPC_MAX_LEVEL,
  NPC_ORDER,
  NPC_WELCOME_DIALOGUES,
  getHeroDefaultWeapon,
  getNpcShardsRequired,
  hasAnyHeroUpgradeAvailable,
  hasAnyWeaponUpgradeAvailable,
  hasStage5FailUpgradeAvailable,
  isDefaultHeroWeapon,
} from '../data/gameData';
import {
  CampLandmarkConfig,
  CampStationId,
  HeroClassId,
  HeroId,
  NpcId,
  NpcRarity,
  NpcSurpriseBonus,
  PlayerSaveData,
  Stage5FailGuidePhase,
  StageConfig,
  UnlockableFeatureId,
} from '../types/game';
import {
  calculateAccumulatedIdleRewards,
  getNpcRarityLabel,
} from '../utils/idleSystem';
import { soundFX } from '../utils/sound';
import {
  getCachedHomelandYieldBtnUrl,
  loadHomelandYieldBtnUrl,
} from '../utils/spriteLoader';
import { ChestIcon, HeroAvatar, HeroClassHeadAvatar, ResourceIcon, ShardIcon } from './HeroAvatar';
import { NpcAvatar, NpcHeadAvatar } from './NpcAvatar';

interface IdleCampViewProps {
  save: PlayerSaveData;
  currentStage: StageConfig;
  hasShopUnlocked: boolean;
  hasCheckinUnlocked: boolean;
  hasRosterUnlocked: boolean;
  hasCodexUnlocked: boolean;
  canCheckIn?: boolean;
  canSpawnSurprise?: boolean;
  hasOverlayOpen?: boolean;
  onSelectStage?: (stageNum: number) => void;
  onClaimIdle: () => void;
  onClaimSurpriseBonus: (npcId: NpcId, bonus: NpcSurpriseBonus) => void;
  onUpgradeNpc: (npcId: NpcId) => void;
  onGoToBattle: () => void;
  onOpenUpgrade?: () => void;
  onOpenShop?: () => void;
  onOpenSettings?: () => void;
  onOpenCodex?: () => void;
  onOpenCheckIn?: () => void;
  onCompleteFeatureUnlock: (featureId: UnlockableFeatureId) => void;
  onCompleteNpcWelcome?: (npcId: NpcId) => void;
  onDismissFeatureGuide: (featureId: UnlockableFeatureId) => void;
  onShowToast?: (msg: string) => void;
  onTriggerTutorialRewardShowcase?: (
    phase: 'HOMELAND_1' | 'HOMELAND_2' | 'HOMELAND_3_ENCOURAGE',
    onClosed: () => void
  ) => void;
  onCutsceneActiveChange?: (active: boolean) => void;
  onTutorialSubStepChange?: (subStep: 0 | 1 | 2 | 3) => void;
  onTutorialHomelandAction?: (
    phase: 'HOMELAND_1' | 'HOMELAND_2' | 'HOMELAND_3_ENCOURAGE'
  ) => void;
  onStage5GuideAction?: (
    phase: Stage5FailGuidePhase,
    opts?: { clearPending?: boolean }
  ) => void;
}

type RoadNodeId =
  | 'lane_nw_mine'
  | 'lane_nw_mid'
  | 'lane_n_gate'
  | 'lane_ne_curve'
  | 'lane_ne_wood'
  | 'street_forge_door'
  | 'street_upper_w'
  | 'street_upper_mid'
  | 'street_upper_e'
  | 'street_med_front'
  | 'street_west_bend'
  | 'street_west_stone'
  | 'street_west_far'
  | 'street_west_gap'
  | 'street_west_eastlane'
  | 'street_sw_curve'
  | 'street_sw_corner'
  | 'street_sw_fork'
  | 'street_sw_lane'
  | 'street_sw_tavern'
  | 'street_sw_south'
  | 'street_east_bend'
  | 'street_east_lamp'
  | 'street_east_lane'
  | 'street_se_turn'
  | 'street_herb_door'
  | 'street_se_wagon'
  | 'street_se_fork'
  | 'plaza_w'
  | 'plaza_sw'
  | 'plaza_s'
  | 'plaza_se'
  | 'plaza_e'
  | 'market_apron_w'
  | 'market_apron_mid'
  | 'market_apron_e'
  | 'pier_approach';

interface RoadNode {
  x: number;
  y: number;
  neighbors: RoadNodeId[];
}

// Connected cobblestone & sandy village lanes strictly mapped around fences, benches, flowerbeds, crates, buildings & water
const CAMP_ROAD_GRAPH: Record<RoadNodeId, RoadNode> = {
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

const START_ROAD_NODES: RoadNodeId[] = [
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

type NpcSimMode = 'WORKING' | 'TO_ROAD' | 'STROLLING' | 'RESTING' | 'TO_WORK' | 'WALK_PAD';

interface SimNpcState {
  mode: NpcSimMode;
  nodeId: RoadNodeId;
  pathQueue: RoadNodeId[];
  x: number;
  y: number;
  facingLeft: boolean;
  moving: boolean;
  moveDurationMs: number;
  nextActionAt: number;
  chatter: string | null;
  restEmoji: string | null;
  surprise: NpcSurpriseBonus | null;
  slotIndexAtStation: number;
}

interface FloatingSurprisePopup {
  id: number;
  x: number;
  y: number;
  text: string;
  type: NpcSurpriseBonus['type'];
}

const STATION_ANCHORS: Record<
  CampStationId,
  { x: number; y: number; gateNode: RoadNodeId }
> = {
  forge: { x: 31.5, y: 38.5, gateNode: 'street_forge_door' },
  watchtower: { x: 56.5, y: 29.5, gateNode: 'lane_n_gate' },
  medical: { x: 76, y: 39.5, gateNode: 'street_med_front' },
  kitchen: { x: 25.5, y: 71.5, gateNode: 'street_sw_fork' },
  alchemy: { x: 79, y: 63, gateNode: 'street_herb_door' },
  market: { x: 49.5, y: 80, gateNode: 'market_apron_mid' },
};

const REST_EMOJIS = ['☕', '💤', '🌿'];
const REST_CHATTER_LINES = [
  '歇一会儿~',
  '吹吹微风好舒服',
  '喝口热茶再干活',
  '小镇越来越热闹啦',
  '晒晒太阳真惬意~',
];

function findRoadPath(start: RoadNodeId, goal: RoadNodeId): RoadNodeId[] {
  if (start === goal) return [];
  const queue: RoadNodeId[] = [start];
  const visited = new Set<RoadNodeId>([start]);
  const parent = new Map<RoadNodeId, RoadNodeId>();

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const neighbors = CAMP_ROAD_GRAPH[cur]?.neighbors || [];
    for (const next of neighbors) {
      if (visited.has(next)) continue;
      visited.add(next);
      parent.set(next, cur);
      if (next === goal) {
        const path: RoadNodeId[] = [];
        let trace: RoadNodeId | undefined = goal;
        while (trace && trace !== start) {
          path.unshift(trace);
          trace = parent.get(trace);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return [];
}

function createSurpriseBonus(
  npcId: NpcId,
  save: PlayerSaveData
): NpcSurpriseBonus {
  const lv = save.npcLevels?.[npcId] || 1;
  const stageScale = Math.max(1, save.maxUnlockedStage || 1);
  const now = Date.now();
  const roll = Math.random();

  // Rare low-volume surprise rewards so overall idle balance stays tight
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
    const equippablePool = (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
    const pool =
      equippablePool.length > 0 ? equippablePool : (['flashlight', 'sausage', 'wukong'] as HeroId[]);
    const heroId = pool[Math.floor(Math.random() * pool.length)];
    const heroName = HEROES[heroId]?.name || '武器';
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

// Compact standing offsets strictly inside each station's obstacle-free courtyard
const STATION_MULTI_OFFSETS: Array<{ dx: number; dy: number }> = [
  { dx: 0, dy: 0 },
  { dx: -2.2, dy: 0.6 },
  { dx: 2.2, dy: 0.6 },
  { dx: 0, dy: 1.4 },
];

function createInitialSimEntry(
  npcId: NpcId,
  idx: number,
  stIdx: number,
  now: number
): SimNpcState {
  const cfg = NPCS[npcId];
  const anchor = STATION_ANCHORS[cfg.stationId] || STATION_ANCHORS.market;
  const offset = STATION_MULTI_OFFSETS[stIdx % STATION_MULTI_OFFSETS.length];

  if (idx % 2 === 0) {
    return {
      mode: 'WORKING',
      nodeId: anchor.gateNode,
      pathQueue: [],
      x: Math.max(10, Math.min(90, anchor.x + offset.dx)),
      y: Math.max(18, Math.min(90, anchor.y + offset.dy)),
      facingLeft: false,
      moving: false,
      moveDurationMs: 0,
      nextActionAt: now + 5200 + idx * 1400,
      chatter: null,
      restEmoji: null,
      surprise: null,
      slotIndexAtStation: stIdx,
    };
  }

  const startId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
  const node = CAMP_ROAD_GRAPH[startId];
  return {
    mode: 'STROLLING',
    nodeId: startId,
    pathQueue: [],
    x: node.x,
    y: node.y,
    facingLeft: idx % 2 === 1,
    moving: false,
    moveDurationMs: 0,
    nextActionAt: now + 1800 + idx * 700,
    chatter: null,
    restEmoji: null,
    surprise: null,
    slotIndexAtStation: stIdx,
  };
}

function buildInitialSimPositions(unlockedNpcs: NpcId[] | undefined): Partial<Record<NpcId, SimNpcState>> {
  const now = Date.now();
  const stationCountMap: Partial<Record<CampStationId, number>> = {};
  const result: Partial<Record<NpcId, SimNpcState>> = {};
  (unlockedNpcs || [])
    .filter((id) => id in NPCS)
    .forEach((id, idx) => {
      const cfg = NPCS[id];
      const stIdx = stationCountMap[cfg.stationId] || 0;
      stationCountMap[cfg.stationId] = stIdx + 1;
      result[id] = createInitialSimEntry(id, idx, stIdx, now);
    });
  return result;
}

const RARITY_STYLES: Record<
  NpcRarity,
  { label: string; border: string; badgeBg: string; glow: string }
> = {
  common: {
    label: '普通',
    border: 'border-[#8a6a4b]',
    badgeBg: 'bg-stone-600 text-white',
    glow: 'from-[#4a3728] to-[#2e2016]',
  },
  uncommon: {
    label: '精良',
    border: 'border-emerald-500',
    badgeBg: 'bg-emerald-600 text-white',
    glow: 'from-emerald-900 to-emerald-950',
  },
  epic: {
    label: '史诗',
    border: 'border-purple-400',
    badgeBg: 'bg-purple-600 text-white',
    glow: 'from-purple-900 to-purple-950',
  },
  rare: {
    label: '稀有',
    border: 'border-amber-400',
    badgeBg: 'bg-amber-500 text-[#2b180c]',
    glow: 'from-amber-800 to-amber-950',
  },
  mythic: {
    label: '神话',
    border: 'border-rose-400',
    badgeBg: 'bg-rose-600 text-white',
    glow: 'from-rose-900 to-rose-950',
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
  currentStage,
  hasShopUnlocked,
  hasCheckinUnlocked,
  hasRosterUnlocked,
  hasCodexUnlocked,
  canCheckIn = false,
  canSpawnSurprise = true,
  hasOverlayOpen = false,
  onSelectStage,
  onClaimIdle,
  onClaimSurpriseBonus,
  onUpgradeNpc,
  onGoToBattle,
  onOpenUpgrade,
  onOpenShop,
  onOpenSettings,
  onOpenCodex,
  onOpenCheckIn,
  onCompleteFeatureUnlock,
  onCompleteNpcWelcome,
  onDismissFeatureGuide,
  onShowToast,
  onTriggerTutorialRewardShowcase,
  onCutsceneActiveChange,
  onTutorialSubStepChange,
  onTutorialHomelandAction,
  onStage5GuideAction,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [inspectNpc, setInspectNpc] = useState<NpcId | null>(null);
  const [inspectLandmark, setInspectLandmark] = useState<CampLandmarkConfig | null>(null);
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [yieldBtnUrl, setYieldBtnUrl] = useState<string | null>(() =>
    getCachedHomelandYieldBtnUrl()
  );
  const [simPositions, setSimPositions] = useState<Partial<Record<NpcId, SimNpcState>>>(() =>
    buildInitialSimPositions(save.unlockedNpcs)
  );
  const [floatingPopups, setFloatingPopups] = useState<FloatingSurprisePopup[]>([]);
  const nextSurpriseRollAtRef = useRef<number>(
    Date.now() + 30000 + Math.floor(Math.random() * 20000)
  );
  const canSpawnSurpriseRef = useRef<boolean>(canSpawnSurprise);
  canSpawnSurpriseRef.current = canSpawnSurprise;
  const saveRef = useRef(save);
  saveRef.current = save;

  const resolveBubbleStep = useCallback((s: PlayerSaveData): 0 | 1 | 2 | 3 => {
    const step = s.tutorialStep;
    if (
      step !== 'HOMELAND_1' &&
      step !== 'HOMELAND_2' &&
      step !== 'HOMELAND_3_ENCOURAGE'
    ) {
      return 0;
    }
    if (s.tutorialRewardClaimedSteps?.includes(step)) {
      return 3;
    }
    const sub = typeof s.tutorialSubStep === 'number' ? Math.floor(s.tutorialSubStep) : 0;
    if (sub <= 0) return 0;
    if (sub === 1) return 1;
    if (sub === 2) return 2;
    return 3;
  }, []);

  // Tutorial speech-bubble & post-tutorial feature-unlock dialogue choreography
  const [tutorialBubbleStep, setTutorialBubbleStep] = useState<0 | 1 | 2 | 3>(() =>
    resolveBubbleStep(save)
  );
  const [awaitingTutorialReward, setAwaitingTutorialReward] = useState(false);
  const [earlyEncourageBeat, setEarlyEncourageBeat] = useState<0 | 1 | 2>(0);
  const [earlyEncourageDismissed, setEarlyEncourageDismissed] = useState(false);
  const [stage5DialogueBeat, setStage5DialogueBeat] = useState<0 | 1 | 2>(0);
  const activeHeroClassId: HeroClassId = save.activeHeroClass || 'gun';
  const prevTutorialStepRef = useRef(save.tutorialStep);
  const [featureCutscene, setFeatureCutscene] = useState<{
    featureId: UnlockableFeatureId | 'upgrade';
    stage: 'PRE_BUBBLE' | 'UNLOCK_ANIM' | 'POST_BUBBLE';
    bubbleIdx: number;
  } | null>(null);
  const [npcWelcomeCutscene, setNpcWelcomeCutscene] = useState<{
    npcId: NpcId;
    bubbleIdx: number;
  } | null>(null);

  // Feature unlock animation choreography
  const upgradeIconRef = useRef<HTMLDivElement | null>(null);
  const shopIconRef = useRef<HTMLDivElement | null>(null);
  const rosterIconRef = useRef<HTMLDivElement | null>(null);
  const checkinIconRef = useRef<HTMLDivElement | null>(null);
  const codexIconRef = useRef<HTMLDivElement | null>(null);

  const [unlockAnim, setUnlockAnim] = useState<{
    featureId: UnlockableFeatureId | 'upgrade';
    phase: 'POPUP' | 'FLYING' | 'EMERGING';
    dx: number;
    dy: number;
    flyActive: boolean;
  } | null>(null);

  useEffect(() => {
    if (!yieldBtnUrl) {
      void loadHomelandYieldBtnUrl().then((url) => {
        if (url) setYieldBtnUrl(url);
      });
    }
  }, [yieldBtnUrl]);

  useEffect(() => {
    if (prevTutorialStepRef.current !== save.tutorialStep) {
      prevTutorialStepRef.current = save.tutorialStep;
      setTutorialBubbleStep(resolveBubbleStep(saveRef.current));
      setAwaitingTutorialReward(false);
      setEarlyEncourageBeat(0);
      setEarlyEncourageDismissed(false);
    }
  }, [save.tutorialStep, resolveBubbleStep]);

  const hasAnyUpgradeNow = hasStage5FailUpgradeAvailable(save);
  const stage5Phase: Stage5FailGuidePhase = save.stage5FailGuidePhase || 'NONE';

  useEffect(() => {
    setStage5DialogueBeat(0);
  }, [stage5Phase]);

  useEffect(() => {
    if (!onStage5GuideAction) return;
    if (save.clearedStages.includes(5)) {
      if (save.stage5LostPending || (stage5Phase !== 'NONE' && stage5Phase !== 'COMPLETED')) {
        onStage5GuideAction('COMPLETED', { clearPending: true });
      }
      return;
    }
    if (stage5Phase === 'GUIDING_UPGRADES' && !hasAnyUpgradeNow) {
      onStage5GuideAction('POST_UPGRADE_DIALOGUE');
      return;
    }
    if (stage5Phase === 'PRE_UPGRADE_DIALOGUE' && !hasAnyUpgradeNow) {
      onStage5GuideAction('NO_UPGRADE_DIALOGUE');
      return;
    }
    if (save.stage5LostPending && stage5Phase === 'NONE') {
      onStage5GuideAction(hasAnyUpgradeNow ? 'PRE_UPGRADE_DIALOGUE' : 'NO_UPGRADE_DIALOGUE');
    }
  }, [
    save.clearedStages,
    save.stage5LostPending,
    stage5Phase,
    hasAnyUpgradeNow,
    onStage5GuideAction,
  ]);

  // Viewport & spacious pannable 3:4 village map sizing (185% width, >=155% height & 3:4 aspect-safe)
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({ w: 420, h: 680 });
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  // Default zoom is the midpoint of the allowed range, so the village isn't
  // overly close on entry. The exact midpoint is computed once the viewport is
  // measured; this is just a sensible first-paint placeholder.
  const [zoom, setZoom] = useState(0.82);
  const hasCenteredRef = useRef(false);
  // Map zoom: current size is the MAX (1); pinch/wheel may only zoom out down to
  // a floor where the map still covers the viewport (no empty gaps).
  const zoomRef = useRef(0.82);
  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    centerX: number;
    centerY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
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

  const mapW = useMemo(
    () =>
      Math.max(
        Math.round(viewportSize.w * 1.85),
        Math.round(viewportSize.h * 1.55 * 0.75)
      ),
    [viewportSize.h, viewportSize.w]
  );
  const mapH = useMemo(() => Math.round(mapW * (4 / 3)), [mapW]);

  // Minimum zoom keeps the scaled map at least as large as the viewport on both
  // axes, so zooming out never reveals empty background. Current size (1) is max.
  const minZoomFor = useCallback((vw: number, vh: number, mw: number, mh: number) => {
    // floor is exactly the scale where the map still fully covers the viewport.
    // Never go below it, otherwise empty background would show through.
    const floor = Math.max(vw / mw, vh / mh);
    return Math.min(1, floor);
  }, []);

  // Default zoom sits exactly in the middle of [floor, 1].
  const defaultZoomFor = useCallback((vw: number, vh: number, mw: number, mh: number) => {
    const floor = minZoomFor(vw, vh, mw, mh);
    return (floor + 1) / 2;
  }, [minZoomFor]);

  const clampPanForZoom = useCallback(
    (x: number, y: number, vw: number, vh: number, mw: number, mh: number, z: number) => {
      const sw = mw * z;
      const sh = mh * z;
      const minX = Math.min(0, vw - sw);
      const minY = Math.min(0, vh - sh);
      return {
        x: Math.max(minX, Math.min(0, x)),
        y: Math.max(minY, Math.min(0, y)),
      };
    },
    []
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
      const nextMapW = Math.max(
        Math.round(vw * 1.85),
        Math.round(vh * 1.55 * 0.75)
      );
      const nextMapH = Math.round(nextMapW * (4 / 3));
      setViewportSize({ w: vw, h: vh });
      const floor = minZoomFor(vw, vh, nextMapW, nextMapH);
      setPan((prev) => {
        if (!hasCenteredRef.current) {
          hasCenteredRef.current = true;
          // First measurement: center the map at the midpoint default zoom.
          const initialZoom = defaultZoomFor(vw, vh, nextMapW, nextMapH);
          zoomRef.current = initialZoom;
          setZoom(initialZoom);
          return clampPanForZoom(
            (vw - nextMapW * initialZoom) / 2,
            (vh - nextMapH * initialZoom) / 2,
            vw,
            vh,
            nextMapW,
            nextMapH,
            initialZoom
          );
        }
        if (zoomRef.current < floor) {
          zoomRef.current = floor;
          setZoom(floor);
        }
        return clampPanForZoom(prev.x, prev.y, vw, vh, nextMapW, nextMapH, zoomRef.current);
      });
    };

    updateDims();
    const observer = new ResizeObserver(updateDims);
    observer.observe(el);
    return () => observer.disconnect();
  }, [clampPan, clampPanForZoom, defaultZoomFor, minZoomFor]);

  // Apply a zoom anchored at a viewport-local point, keeping that point's map
  // location fixed under the cursor/pinch center.
  const applyZoom = useCallback(
    (nextZoomRaw: number, anchorX: number, anchorY: number) => {
      const prevZoom = zoomRef.current;
      const floor = minZoomFor(viewportSize.w, viewportSize.h, mapW, mapH);
      const nextZoom = Math.max(floor, Math.min(1, nextZoomRaw));
      if (Math.abs(nextZoom - prevZoom) < 0.0001) return;
      // Map point under anchor before zoom (container is translated by pan, then scaled).
      const mapX = (anchorX - pan.x) / prevZoom;
      const mapY = (anchorY - pan.y) / prevZoom;
      const newPan = clampPanForZoom(
        anchorX - mapX * nextZoom,
        anchorY - mapY * nextZoom,
        viewportSize.w,
        viewportSize.h,
        mapW,
        mapH,
        nextZoom
      );
      zoomRef.current = nextZoom;
      setZoom(nextZoom);
      setPan(newPan);
    },
    [clampPanForZoom, mapW, mapH, minZoomFor, pan.x, pan.y, viewportSize.h, viewportSize.w]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Taps on interactive map controls (NPC / landmark / well / station buttons)
    // must not start a map drag or pinch. Capturing the pointer here would
    // redirect the following pointerup/click to this viewport, making every
    // button appear unresponsive ("everything becomes a drag").
    if ((e.target as Element | null)?.closest?.('button')) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const rect = e.currentTarget.getBoundingClientRect();
      pinchRef.current = {
        active: true,
        startDist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        startZoom: zoomRef.current,
        centerX: (pts[0].x + pts[1].x) / 2 - rect.left,
        centerY: (pts[0].y + pts[1].y) / 2 - rect.top,
        panX: pan.x,
        panY: pan.y,
      };
      dragRef.current.active = false;
      suppressClickRef.current = true;
      setIsDragging(false);
      return;
    }
    if (pointersRef.current.size === 1) {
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
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pinchRef.current?.active && pointersRef.current.size >= 2) {
      const pinch = pinchRef.current;
      const pts = Array.from(pointersRef.current.values());
      const rect = e.currentTarget.getBoundingClientRect();
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinch.startDist > 0) {
        const nextZoom = pinch.startZoom * (dist / pinch.startDist);
        // Anchor is fixed to the pinch-start map point, so repeated move frames
        // never drift (ratio is always relative to the start, not the last frame).
        const floor = minZoomFor(viewportSize.w, viewportSize.h, mapW, mapH);
        const bounded = Math.max(floor, Math.min(1, nextZoom));
        const mapX = (pinch.centerX - pinch.panX) / pinch.startZoom;
        const mapY = (pinch.centerY - pinch.panY) / pinch.startZoom;
        const newPan = clampPanForZoom(
          pinch.centerX - mapX * bounded,
          pinch.centerY - mapY * bounded,
          viewportSize.w,
          viewportSize.h,
          mapW,
          mapH,
          bounded
        );
        zoomRef.current = bounded;
        setZoom(bounded);
        setPan(newPan);
      }
      return;
    }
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
    const clamped = clampPanForZoom(
      dragRef.current.origPanX + dx,
      dragRef.current.origPanY + dy,
      viewportSize.w,
      viewportSize.h,
      mapW,
      mapH,
      zoomRef.current
    );
    setPan(clamped);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (pinchRef.current?.active) {
      if (pointersRef.current.size < 2) {
        pinchRef.current = null;
        // Re-anchor a remaining finger for smooth one-finger pan after pinch.
        const rest = Array.from(pointersRef.current.entries())[0];
        if (rest) {
          dragRef.current = {
            active: true,
            pointerId: rest[0],
            startX: rest[1].x,
            startY: rest[1].y,
            origPanX: pan.x,
            origPanY: pan.y,
            movedDist: 7,
          };
          setIsDragging(true);
        } else {
          dragRef.current.active = false;
          setIsDragging(false);
        }
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
      }
      return;
    }
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (dragRef.current.movedDist > 6) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  // Mouse wheel zoom (desktop). Wheel over the map zooms out only, bounded to
  // the same floor; current size stays the maximum.
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (pointersRef.current.size > 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const anchorX = e.clientX - rect.left;
    const anchorY = e.clientY - rect.top;
    // deltaY > 0 (scroll down) -> zoom out; scroll up -> zoom back toward max
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    applyZoom(zoomRef.current * factor, anchorX, anchorY);
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Trigger NPC rescue speech-bubble cutscene -> feature unlock animation -> post-unlock guidance
  const pendingUnlockHead =
    save.tutorialStep === 'DONE' &&
    !hasOverlayOpen &&
    !showRosterModal &&
    !showRulesModal &&
    !inspectNpc &&
    !inspectLandmark &&
    !npcWelcomeCutscene
      ? save.pendingFeatureUnlocks?.[0] || null
      : null;

  useEffect(() => {
    if (!pendingUnlockHead) return;
    if (featureCutscene || unlockAnim || npcWelcomeCutscene) return;
    soundFX.playPop();
    setFeatureCutscene({
      featureId: pendingUnlockHead,
      stage: 'PRE_BUBBLE',
      bubbleIdx: 0,
    });
  }, [pendingUnlockHead, featureCutscene, unlockAnim, npcWelcomeCutscene]);

  // Trigger multi-turn gratitude & chatter dialogue for newly rescued NPCs without a feature-unlock guide
  const pendingNpcWelcomeHead =
    save.tutorialStep === 'DONE' &&
    !pendingUnlockHead &&
    !featureCutscene &&
    !unlockAnim &&
    !hasOverlayOpen &&
    !showRosterModal &&
    !showRulesModal &&
    !inspectNpc &&
    !inspectLandmark
      ? (save.pendingNpcWelcomes || []).find((id) => id in NPCS) || null
      : null;

  useEffect(() => {
    if (!pendingNpcWelcomeHead) return;
    if (npcWelcomeCutscene || featureCutscene || unlockAnim) return;
    soundFX.playPop();
    setNpcWelcomeCutscene({
      npcId: pendingNpcWelcomeHead,
      bubbleIdx: 0,
    });
  }, [pendingNpcWelcomeHead, npcWelcomeCutscene, featureCutscene, unlockAnim]);

  const isTutorialHomeland =
    save.tutorialStep === 'HOMELAND_1' ||
    save.tutorialStep === 'HOMELAND_2' ||
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE';
  const isEarlyStageHeroEncourage =
    (save.tutorialStep === 'STAGE_1' || save.tutorialStep === 'STAGE_2') &&
    !earlyEncourageDismissed;
  const isHomelandUpgradeUnlocking =
    save.tutorialStep === 'HOMELAND_3_ENCOURAGE' &&
    Boolean(featureCutscene?.featureId === 'upgrade' || unlockAnim?.featureId === 'upgrade');
  const isStage5DialogueActive =
    !isTutorialHomeland &&
    !isEarlyStageHeroEncourage &&
    !pendingUnlockHead &&
    !pendingNpcWelcomeHead &&
    !featureCutscene &&
    !npcWelcomeCutscene &&
    !unlockAnim &&
    !hasOverlayOpen &&
    !showRosterModal &&
    !showRulesModal &&
    !inspectNpc &&
    !inspectLandmark &&
    (stage5Phase === 'PRE_UPGRADE_DIALOGUE' ||
      stage5Phase === 'POST_UPGRADE_DIALOGUE' ||
      stage5Phase === 'NO_UPGRADE_DIALOGUE');
  const isAnyCutsceneActive =
    isTutorialHomeland ||
    isEarlyStageHeroEncourage ||
    isStage5DialogueActive ||
    Boolean(featureCutscene) ||
    Boolean(npcWelcomeCutscene);

  // Reveal Top HUD during FLYING/EMERGING and POST_BUBBLE so player clearly sees where the unlocked icon appeared
  const showTopHudBar =
    (!isTutorialHomeland || isHomelandUpgradeUnlocking) &&
    (!featureCutscene ||
      featureCutscene.stage === 'POST_BUBBLE' ||
      (featureCutscene.stage === 'UNLOCK_ANIM' &&
        Boolean(unlockAnim && unlockAnim.phase !== 'POPUP')));
  const showBottomActionAndYield = !isAnyCutsceneActive;
  const showMapLabelsAndWell = !isAnyCutsceneActive;

  // Interactive spotlight guide after unlock cutscene (or guiding upgrade/battle during FORCE_UPGRADE or Stage 5 upgrade guide)
  const activeSpotlightTarget: UnlockableFeatureId | 'upgrade' | 'battle' | null =
    !hasOverlayOpen &&
    !isAnyCutsceneActive &&
    !unlockAnim &&
    !npcWelcomeCutscene &&
    !showRosterModal &&
    !showRulesModal &&
    !inspectNpc &&
    !inspectLandmark
      ? save.guidedFeature
        ? save.guidedFeature
        : save.tutorialStep === 'FORCE_UPGRADE'
          ? save.tutorialUpgradedInForce
            ? 'battle'
            : 'upgrade'
          : stage5Phase === 'GUIDING_UPGRADES' && hasAnyUpgradeNow
            ? 'upgrade'
            : null
      : null;

  useEffect(() => {
    onCutsceneActiveChange?.(isAnyCutsceneActive);
  }, [isAnyCutsceneActive, onCutsceneActiveChange]);

  const unlockAnimFeatureId = unlockAnim?.featureId || null;
  const unlockAnimPhase = unlockAnim?.phase || null;

  // Auto-play feature unlock animation without requiring user click:
  // POPUP (reveal) -> FLYING (fly to HUD icon) -> EMERGING (sparks) -> POST_BUBBLE / guide
  useEffect(() => {
    if (unlockAnimPhase !== 'POPUP' || !unlockAnimFeatureId) return;
    const timer = window.setTimeout(() => {
      soundFX.playGateBuff();
      setUnlockAnim((curr) =>
        curr && curr.featureId === unlockAnimFeatureId && curr.phase === 'POPUP'
          ? {
              featureId: unlockAnimFeatureId,
              phase: 'FLYING',
              dx: 0,
              dy: -220,
              flyActive: false,
            }
          : curr
      );
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [unlockAnimPhase, unlockAnimFeatureId]);

  useEffect(() => {
    if (unlockAnimPhase !== 'FLYING' || !unlockAnimFeatureId) return;
    const refMap: Record<
      UnlockableFeatureId | 'upgrade',
      React.RefObject<HTMLDivElement | null>
    > = {
      upgrade: upgradeIconRef,
      shop: shopIconRef,
      roster: rosterIconRef,
      checkin: checkinIconRef,
      codex: codexIconRef,
    };

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const vpEl = viewportRef.current;
        const targetEl = refMap[unlockAnimFeatureId]?.current;
        let dx = 0;
        let dy = -220;
        if (vpEl && targetEl) {
          const vpRect = vpEl.getBoundingClientRect();
          const targetRect = targetEl.getBoundingClientRect();
          dx = targetRect.left + targetRect.width / 2 - (vpRect.left + vpRect.width / 2);
          dy = targetRect.top + targetRect.height / 2 - (vpRect.top + vpRect.height / 2);
        }
        setUnlockAnim((curr) =>
          curr && curr.featureId === unlockAnimFeatureId && curr.phase === 'FLYING'
            ? { ...curr, dx, dy, flyActive: true }
            : curr
        );
      });
    });

    const timer = window.setTimeout(() => {
      soundFX.playPop();
      setUnlockAnim((curr) =>
        curr && curr.featureId === unlockAnimFeatureId && curr.phase === 'FLYING'
          ? { ...curr, phase: 'EMERGING' }
          : curr
      );
    }, 540);

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [unlockAnimPhase, unlockAnimFeatureId]);

  useEffect(() => {
    if (unlockAnimPhase !== 'EMERGING' || !unlockAnimFeatureId) return;
    const timer = window.setTimeout(() => {
      setUnlockAnim((curr) => (curr && curr.featureId === unlockAnimFeatureId ? null : curr));
      setFeatureCutscene((curr) =>
        curr && curr.featureId === unlockAnimFeatureId
          ? { featureId: unlockAnimFeatureId, stage: 'POST_BUBBLE', bubbleIdx: 0 }
          : curr
      );
    }, 820);
    return () => window.clearTimeout(timer);
  }, [unlockAnimPhase, unlockAnimFeatureId]);

  const unlockedSet = useMemo(() => new Set(save.unlockedNpcs || []), [save.unlockedNpcs]);
  const activeTownNpcs = useMemo(
    () => (save.unlockedNpcs || []).filter((id) => id in NPCS),
    [save.unlockedNpcs]
  );

  // Autonomous villager simulation: work at stations -> walk cobblestone roads -> rest -> repeat + surprise signals
  useEffect(() => {
    if (activeTownNpcs.length === 0) return;

    const initNow = Date.now();
    const stationCountMap: Partial<Record<CampStationId, number>> = {};

    setSimPositions((prev) => {
      let added = false;
      const next: Partial<Record<NpcId, SimNpcState>> = { ...prev };
      activeTownNpcs.forEach((id, idx) => {
        const cfg = NPCS[id];
        const stIdx = stationCountMap[cfg.stationId] || 0;
        stationCountMap[cfg.stationId] = stIdx + 1;
        if (!next[id]) {
          added = true;
          next[id] = createInitialSimEntry(id, idx, stIdx, initNow);
        }
      });
      return added ? next : prev;
    });

    const tickId = window.setInterval(() => {
      const now = Date.now();
      const curSave = saveRef.current;
      const inTutorialModal =
        curSave.tutorialStep === 'HOMELAND_1' ||
        curSave.tutorialStep === 'HOMELAND_2' ||
        curSave.tutorialStep === 'HOMELAND_3_ENCOURAGE';

      setSimPositions((prev) => {
        let changed = false;
        const next: Partial<Record<NpcId, SimNpcState>> = { ...prev };

        // Rarely generate a small surprise bonus on one town NPC (low rate, max 1 active, daily capped)
        if (!inTutorialModal && now >= nextSurpriseRollAtRef.current) {
          const currentSurprises = activeTownNpcs.filter((id) => Boolean(next[id]?.surprise)).length;
          if (
            canSpawnSurpriseRef.current &&
            currentSurprises === 0 &&
            Math.random() < 0.2
          ) {
            const candidates = activeTownNpcs.filter((id) => next[id] && !next[id]!.surprise);
            if (candidates.length > 0) {
              const preferred = candidates.filter(
                (id) => next[id]!.mode === 'WORKING' || next[id]!.mode === 'RESTING'
              );
              const pool = preferred.length > 0 ? preferred : candidates;
              const pickedId = pool[Math.floor(Math.random() * pool.length)];
              const curEntry = next[pickedId];
              if (curEntry) {
                next[pickedId] = {
                  ...curEntry,
                  surprise: createSurpriseBonus(pickedId, curSave),
                };
                changed = true;
              }
            }
          }
          nextSurpriseRollAtRef.current = now + 40000 + Math.floor(Math.random() * 25000);
        }

        activeTownNpcs.forEach((id, idx) => {
          const cur = next[id];
          if (!cur) return;
          if (now < cur.nextActionAt) return;
          changed = true;

          const cfg = NPCS[id];
          const anchor = STATION_ANCHORS[cfg.stationId] || STATION_ANCHORS.market;
          const offset = STATION_MULTI_OFFSETS[cur.slotIndexAtStation % STATION_MULTI_OFFSETS.length];
          const padX = Math.max(10, Math.min(90, anchor.x + offset.dx));
          const padY = Math.max(18, Math.min(90, anchor.y + offset.dy));

          // 1. Finished a work shift -> walk out to nearby cobblestone gate node
          if (cur.mode === 'WORKING') {
            const gate = CAMP_ROAD_GRAPH[anchor.gateNode];
            const dist = Math.hypot(gate.x - cur.x, (gate.y - cur.y) * 1.33);
            const dur = Math.max(650, Math.min(1800, Math.round(dist * 135)));
            next[id] = {
              ...cur,
              mode: 'TO_ROAD',
              nodeId: anchor.gateNode,
              pathQueue: [],
              x: gate.x,
              y: gate.y,
              facingLeft: Math.abs(gate.x - cur.x) > 0.4 ? gate.x < cur.x : cur.facingLeft,
              moving: true,
              moveDurationMs: dur,
              nextActionAt: now + dur,
              chatter: null,
              restEmoji: null,
            };
            return;
          }

          // 2. Stepped from workstation onto road -> start strolling
          if (cur.mode === 'TO_ROAD') {
            next[id] = {
              ...cur,
              mode: 'STROLLING',
              moving: false,
              nextActionAt: now + 350,
              chatter: null,
              restEmoji: null,
            };
            return;
          }

          // 3. Arrived on station pad -> start working!
          if (cur.mode === 'WALK_PAD') {
            const lines = cfg.idleChatter || ['开始干活啦!'];
            next[id] = {
              ...cur,
              mode: 'WORKING',
              moving: false,
              nextActionAt: now + 6500 + Math.floor(Math.random() * 4000),
              chatter: Math.random() < 0.45 ? lines[Math.floor(Math.random() * lines.length)] : null,
              restEmoji: null,
            };
            return;
          }

          // 4. Walking back toward workstation along cobblestone path
          if (cur.mode === 'TO_WORK') {
            if (cur.pathQueue.length > 0) {
              const [nextNodeId, ...restQueue] = cur.pathQueue;
              const targetNode = CAMP_ROAD_GRAPH[nextNodeId];
              const tx = targetNode.x + (Math.random() - 0.5) * 0.8;
              const ty = targetNode.y + (Math.random() - 0.5) * 0.7;
              const dist = Math.hypot(tx - cur.x, (ty - cur.y) * 1.33);
              const dur = Math.max(850, Math.min(2400, Math.round(dist * 130)));
              next[id] = {
                ...cur,
                nodeId: nextNodeId,
                pathQueue: restQueue,
                x: tx,
                y: ty,
                facingLeft: Math.abs(tx - cur.x) > 0.5 ? tx < cur.x : cur.facingLeft,
                moving: true,
                moveDurationMs: dur,
                nextActionAt: now + dur,
                chatter: null,
                restEmoji: null,
              };
              return;
            }
            // Reached gateNode -> walk onto workstation pad
            const dist = Math.hypot(padX - cur.x, (padY - cur.y) * 1.33);
            const dur = Math.max(650, Math.min(1800, Math.round(dist * 135)));
            next[id] = {
              ...cur,
              mode: 'WALK_PAD',
              x: padX,
              y: padY,
              facingLeft: Math.abs(padX - cur.x) > 0.4 ? padX < cur.x : cur.facingLeft,
              moving: true,
              moveDurationMs: dur,
              nextActionAt: now + dur,
              chatter: null,
              restEmoji: null,
            };
            return;
          }

          // 5. Finished resting -> either return to work (65%) or stroll again (35%)
          if (cur.mode === 'RESTING') {
            if (Math.random() < 0.65) {
              const path = findRoadPath(cur.nodeId, anchor.gateNode);
              next[id] = {
                ...cur,
                mode: 'TO_WORK',
                pathQueue: path,
                moving: false,
                nextActionAt: now + 200,
                chatter: null,
                restEmoji: null,
              };
            } else {
              next[id] = {
                ...cur,
                mode: 'STROLLING',
                moving: false,
                nextActionAt: now + 200,
                chatter: null,
                restEmoji: null,
              };
            }
            return;
          }

          // 6. STROLLING state: if just arrived from a step, decide to rest, return to work, or walk another hop
          if (cur.moving) {
            const actionRoll = Math.random();
            if (actionRoll < 0.42) {
              // Stop and take a cozy rest
              const emoji = REST_EMOJIS[Math.floor(Math.random() * REST_EMOJIS.length)];
              const restLine =
                Math.random() < 0.55
                  ? REST_CHATTER_LINES[Math.floor(Math.random() * REST_CHATTER_LINES.length)]
                  : null;
              next[id] = {
                ...cur,
                mode: 'RESTING',
                moving: false,
                nextActionAt: now + 3800 + Math.floor(Math.random() * 2600),
                chatter: restLine,
                restEmoji: emoji,
              };
              return;
            }
            if (actionRoll < 0.7) {
              // Head back to workstation
              const path = findRoadPath(cur.nodeId, anchor.gateNode);
              next[id] = {
                ...cur,
                mode: 'TO_WORK',
                pathQueue: path,
                moving: false,
                nextActionAt: now + 300,
                chatter: null,
                restEmoji: null,
              };
              return;
            }
            // Brief idle pause before next stroll step
            const lines = cfg.idleChatter || ['家园真热闹~'];
            next[id] = {
              ...cur,
              moving: false,
              nextActionAt: now + 900 + Math.floor(Math.random() * 1100),
              chatter: Math.random() < 0.35 ? lines[Math.floor(Math.random() * lines.length)] : null,
              restEmoji: null,
            };
            return;
          }

          // Pick a connected road neighbor to walk to
          const fallbackId = START_ROAD_NODES[(idx * 3) % START_ROAD_NODES.length];
          const curNode = CAMP_ROAD_GRAPH[cur.nodeId] || CAMP_ROAD_GRAPH[fallbackId];
          const neighbors = curNode.neighbors;
          const targetId = neighbors[Math.floor(Math.random() * neighbors.length)];
          const targetNode = CAMP_ROAD_GRAPH[targetId];
          const tx = targetNode.x + (Math.random() - 0.5) * 0.9;
          const ty = targetNode.y + (Math.random() - 0.5) * 0.8;
          const dist = Math.hypot(tx - cur.x, (ty - cur.y) * 1.33);
          const dur = Math.max(950, Math.min(2600, Math.round(dist * 135)));

          next[id] = {
            ...cur,
            mode: 'STROLLING',
            nodeId: targetId,
            x: tx,
            y: ty,
            facingLeft: Math.abs(tx - cur.x) > 0.6 ? tx < cur.x : cur.facingLeft,
            moving: true,
            moveDurationMs: dur,
            nextActionAt: now + dur,
            chatter: null,
            restEmoji: null,
          };
        });

        return changed ? next : prev;
      });
    }, 240);

    return () => window.clearInterval(tickId);
  }, [activeTownNpcs]);

  const summary = calculateAccumulatedIdleRewards(save, nowMs);
  const { rates, rewards } = summary;
  const { teamStats } = rates;

  const hasClaimable =
    rewards.coins > 0 ||
    rewards.gems > 0 ||
    rewards.weaponShards > 0 ||
    rewards.stamina > 0 ||
    rewards.tickets > 0;

  const sortedNpcs = useMemo(() => {
    const list = [...NPC_ORDER].filter((id) => {
      const unlocked = unlockedSet.has(id);
      if (filterMode === 'unlocked') return unlocked;
      if (filterMode === 'locked') return !unlocked;
      return true;
    });
    return list.sort((a, b) => {
      const au = unlockedSet.has(a) ? 0 : 1;
      const bu = unlockedSet.has(b) ? 0 : 1;
      if (au !== bu) return au - bu;
      return NPCS[b].unlockStage - NPCS[a].unlockStage;
    });
  }, [filterMode, unlockedSet]);

  const inspectedCfg = inspectNpc ? NPCS[inspectNpc] : null;
  const inspectedUnlocked = inspectNpc ? unlockedSet.has(inspectNpc) : false;
  const inspectedLv = inspectNpc ? save.npcLevels?.[inspectNpc] || 1 : 1;
  const inspectedShards = inspectNpc ? save.npcShards?.[inspectNpc] || 0 : 0;
  const inspectedReq = getNpcShardsRequired(inspectedLv);

  const handleCollectSurprise = (npcId: NpcId, pos: SimNpcState) => {
    if (!pos.surprise) return;
    const bonus = pos.surprise;
    soundFX.playChestUnlock();
    setSimPositions((prev) => {
      const cur = prev[npcId];
      if (!cur) return prev;
      return { ...prev, [npcId]: { ...cur, surprise: null } };
    });
    const popupId = Date.now() + Math.floor(Math.random() * 1000);
    setFloatingPopups((prev) => [
      ...prev,
      { id: popupId, x: pos.x, y: pos.y - 6, text: bonus.label, type: bonus.type },
    ]);
    window.setTimeout(() => {
      setFloatingPopups((prev) => prev.filter((p) => p.id !== popupId));
    }, 1250);
    onClaimSurpriseBonus(npcId, bonus);
  };

  const handleMapNpcClick = (npcId: NpcId) => {
    if (suppressClickRef.current) return;
    const pos = simPositions[npcId];
    if (pos?.surprise) {
      handleCollectSurprise(npcId, pos);
      return;
    }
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
      onWheel={handleWheel}
      className="relative flex-1 h-full w-full overflow-hidden bg-[#1e311c] text-white select-none touch-none cursor-grab active:cursor-grabbing"
    >
      {/* 1. Full-Bleed Pannable/Zoomable World Map (current size = max zoom) */}
      <div
        style={{
          width: `${mapW}px`,
          height: `${mapH}px`,
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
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

        {/* Exploration Landmarks in Outer Corners (hidden during dialogue cutscenes) */}
        {showMapLabelsAndWell &&
          EXPLORATION_LANDMARKS.map((lm) => (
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

        {/* Workstation Building Name Tags (hidden during dialogue cutscenes) */}
        {showMapLabelsAndWell &&
          CAMP_STATIONS.map((station) => (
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
                  if (save.tutorialStep === 'DONE') {
                    setFilterMode('all');
                    setShowRosterModal(true);
                  } else {
                    onShowToast?.(`${station.name} · 伙伴们会自动前往劳作`);
                  }
                }}
                className="px-2 py-0.5 rounded-lg bg-[#2b180c]/88 border border-amber-200/55 text-[10px] font-extrabold text-amber-100 whitespace-nowrap shadow-sm hover:brightness-110 active:translate-y-[1px] transition-transform duration-100 focus:outline-none"
              >
                {station.name}
              </button>
            </div>
          ))}

        {/* Central Village Wishing Well (at 51.5%, 54%) — Icon-Only Chest Button */}
        {showMapLabelsAndWell && (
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
              aria-label="领取家园累积收益"
              title="点击领取家园累积收益"
              className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none ${
                hasClaimable ? 'animate-bounce' : ''
              }`}
            >
              {hasClaimable && (
                <span className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/55 blur-[7px] animate-pulse" />
              )}
              <img
                src={yieldBtnUrl || GAME_IMAGES.homelandYieldBtn}
                alt="家园收益"
                referrerPolicy="no-referrer"
                draggable={false}
                className={`relative w-14 h-14 rounded-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.72)] ${
                  hasClaimable ? 'brightness-110' : 'opacity-95 saturate-85'
                }`}
              />
              <span className="pointer-events-none absolute -bottom-1.5 px-2 py-[1px] rounded-full bg-[#3b1e0a] border-[1.5px] border-amber-300/90 text-[9px] font-extrabold text-amber-200 leading-none shadow">
                收益
              </span>
              {hasClaimable && (
                <span className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-amber-400 border-2 border-[#3b1e0a] shadow-[0_0_8px_#fde047]" />
              )}
            </button>
          </div>
        )}

        {/* Autonomous Simulated Town Villagers (Work <-> Stroll <-> Rest + Surprise Signals) */}
        {activeTownNpcs.map((npcId, idx) => {
          const cfg = NPCS[npcId];
          const lv = save.npcLevels?.[npcId] || 1;
          const shards = save.npcShards?.[npcId] || 0;
          const canUpgrade = lv < NPC_MAX_LEVEL && shards >= getNpcShardsRequired(lv);
          const pos: SimNpcState =
            simPositions[npcId] || createInitialSimEntry(npcId, idx, 0, nowMs);

          const isWorking = pos.mode === 'WORKING' && !pos.moving;
          const isResting = pos.mode === 'RESTING' && !pos.moving;
          const surprise = pos.surprise;

          return (
            <div
              key={`sim-${npcId}`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transitionProperty: pos.moving ? 'left, top' : 'none',
                transitionDuration: pos.moving ? `${pos.moveDurationMs}ms` : '0ms',
                transitionTimingFunction: 'linear',
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                surprise ? 'z-30' : isWorking ? 'z-20' : 'z-15'
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMapNpcClick(npcId);
                }}
                className="group flex flex-col items-center focus:outline-none active:scale-95 transition-transform duration-100"
                title={
                  surprise
                    ? `${cfg.name} · 点击领取：${surprise.label}`
                    : `${cfg.name} · ${isWorking ? cfg.workVerb : isResting ? '小憩中' : '城镇漫步'}`
                }
              >
                {/* Overhead Surprise Signal Bubble (Icon Only, No Text) */}
                {surprise ? (
                  <div className="relative mb-1 flex flex-col items-center animate-bounce">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#fef08a] via-[#facc15] to-[#f59e0b] border-2 border-[#3b1e0a] shadow-[0_2px_10px_rgba(250,204,21,0.85)] ring-2 ring-white/80 flex items-center justify-center">
                      {surprise.type === 'coins' && <ResourceIcon type="coin" size={18} />}
                      {surprise.type === 'gems' && <ResourceIcon type="gem" size={18} />}
                      {surprise.type === 'stamina' && <ResourceIcon type="meat" size={18} />}
                      {surprise.type === 'weaponShard' && <ShardIcon size={18} />}
                    </div>
                    <div className="w-2 h-2 rotate-45 bg-[#f59e0b] border-r-2 border-b-2 border-[#3b1e0a] -mt-1" />
                  </div>
                ) : pos.chatter ? (
                  <div className="mb-0.5 px-2 py-0.5 rounded-lg bg-white/95 border-[1.5px] border-[#3b1e0a] text-[9px] font-extrabold text-slate-900 whitespace-nowrap shadow-md">
                    {pos.chatter}
                  </div>
                ) : isResting && pos.restEmoji ? (
                  <div className="mb-0.5 px-1.5 py-0.5 rounded-full bg-[#1e293b]/85 border border-sky-300/60 text-[10px] leading-none shadow">
                    {pos.restEmoji}
                  </div>
                ) : null}

                <div className="relative flex flex-col items-center">
                  {/* Surprise Glow Ring Under Feet */}
                  {surprise && (
                    <div className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-4 rounded-full bg-amber-400/55 blur-[2px] animate-pulse" />
                  )}

                  {/* Ground Contact Shadow */}
                  <div
                    className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-9 h-2 rounded-full bg-[#1a0f07]/45 ${
                      pos.moving ? 'animate-npc-walk-shadow' : ''
                    }`}
                  />

                  <div
                    className={`relative group-hover:scale-105 transition-transform ${
                      pos.moving
                        ? 'animate-npc-walk'
                        : isWorking
                          ? 'animate-npc-work'
                          : isResting
                            ? 'animate-npc-rest'
                            : 'animate-npc-idle'
                    }`}
                  >
                    <div className={pos.facingLeft && pos.moving ? '-scale-x-100' : ''}>
                      <NpcAvatar
                        npcId={npcId}
                        size={isWorking ? 56 : 52}
                        className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]"
                      />
                    </div>
                  </div>

                  {/* Station Work Tool Accent when actively working */}
                  {isWorking && (
                    <span className="pointer-events-none absolute -right-2 bottom-1.5 w-5 h-5 rounded-full bg-[#24140a]/90 border border-amber-300/75 flex items-center justify-center shadow animate-work-tool">
                      {renderStationWorkTool(cfg.stationId)}
                    </span>
                  )}

                  {canUpgrade && !surprise && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-400 border-2 border-[#3b1e0a] flex items-center justify-center text-[9px] font-black text-slate-950 shadow">
                      ↑
                    </span>
                  )}
                </div>

                <span
                  className={`mt-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold whitespace-nowrap shadow ${
                    surprise
                      ? 'bg-amber-400 border border-[#3b1e0a] text-[#3b1e0a] font-extrabold'
                      : isWorking
                        ? 'bg-[#1c120b]/90 border border-amber-400/70 text-white'
                        : 'bg-slate-950/80 border border-slate-400/60 text-slate-100'
                  }`}
                >
                  {cfg.name}
                  {isWorking && (
                    <span className="text-amber-300 font-num ml-1">Lv.{lv}</span>
                  )}
                </span>
              </button>
            </div>
          );
        })}

        {/* Floating Surprise Reward Popups */}
        {floatingPopups.map((pop) => (
          <div
            key={pop.id}
            style={{ left: `${pop.x}%`, top: `${pop.y}%` }}
            className="pointer-events-none absolute z-40 animate-surprise-float"
          >
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/92 border-2 border-amber-300 text-xs font-extrabold text-amber-200 shadow-lg whitespace-nowrap">
              {pop.type === 'coins' && <ResourceIcon type="coin" size={14} />}
              {pop.type === 'gems' && <ResourceIcon type="gem" size={14} />}
              {pop.type === 'stamina' && <ResourceIcon type="meat" size={14} />}
              {pop.type === 'weaponShard' && <ShardIcon size={14} />}
              <span>{pop.text}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Top Canopy Scrim for Overlaid Resource Header & HUD */}
      {showTopHudBar && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-slate-950/70 via-slate-950/25 to-transparent z-20" />
      )}

      {/* Post-Unlock Spotlight Backdrop — dims Homeland so player taps the exact unlocked HUD or Battle button */}
      {activeSpotlightTarget && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            soundFX.playClick();
            if (activeSpotlightTarget === 'battle') {
              onShowToast?.('请点击下方高亮的「出击」按钮前往第 3 关');
              return;
            }
            const label =
              activeSpotlightTarget === 'upgrade'
                ? '英雄出阵'
                : FEATURE_UNLOCK_CONFIGS[activeSpotlightTarget].title;
            onShowToast?.(
              stage5Phase === 'GUIDING_UPGRADES'
                ? '请先点击上方高亮的「英雄出阵」完成所有可强化项目'
                : `请点击上方高亮的「${label}」图标前往使用`
            );
          }}
          className="absolute inset-0 z-35 bg-slate-950/60"
        />
      )}

      {/* 2. Floating Top Homeland HUD (elevates above spotlight scrim when guiding player to a top button) */}
      {showTopHudBar && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute top-[66px] inset-x-2.5 pointer-events-none ${
            activeSpotlightTarget && activeSpotlightTarget !== 'battle' ? 'z-45' : 'z-30'
          }`}
        >
          <div className="flex items-center justify-between">
            {/* Left HUD Group: Upgrade (FORCE_UPGRADE+) -> Shop (Stage 5) -> Partner Roster */}
            <div className="flex items-center gap-1.5 pointer-events-auto">
              {(save.tutorialStep === 'FORCE_UPGRADE' ||
                save.tutorialStep === 'STAGE_3_REMATCH' ||
                save.tutorialStep === 'DONE' ||
                unlockAnim?.featureId === 'upgrade' ||
                featureCutscene?.featureId === 'upgrade') &&
                onOpenUpgrade && (() => {
                  const isUnlocking = unlockAnim?.featureId === 'upgrade';
                  const hideButton =
                    isUnlocking && (unlockAnim.phase === 'POPUP' || unlockAnim.phase === 'FLYING');
                  const isEmerging = isUnlocking && unlockAnim.phase === 'EMERGING';
                  const isPostBubbleGlow =
                    featureCutscene?.stage === 'POST_BUBBLE' &&
                    featureCutscene.featureId === 'upgrade';
                  const isGuidedUpgrade = !isUnlocking && activeSpotlightTarget === 'upgrade';
                  const dimmed = Boolean(activeSpotlightTarget && !isGuidedUpgrade);
                  const showUpgradeRedDot =
                    !hideButton &&
                    (stage5Phase === 'GUIDING_UPGRADES'
                      ? hasStage5FailUpgradeAvailable(save)
                      : hasAnyHeroUpgradeAvailable(save) || hasAnyWeaponUpgradeAvailable(save));
                  return (
                    <div
                      ref={upgradeIconRef}
                      className={`relative w-9 h-9 ${dimmed ? 'opacity-25 pointer-events-none' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (hideButton) return;
                          soundFX.playClick();
                          onOpenUpgrade();
                        }}
                        aria-label="英雄出阵"
                        title="英雄出阵"
                        className={`relative w-9 h-9 rounded-xl bg-[#2b1b47]/90 hover:bg-[#3b2563] border-2 flex items-center justify-center text-amber-300 shadow-[0_2px_0_#160b29] active:translate-y-0.5 transition ${
                          hideButton ? 'opacity-0 pointer-events-none' : 'opacity-100'
                        } ${
                          isEmerging
                            ? 'animate-feature-emerge border-amber-300'
                            : isGuidedUpgrade || isPostBubbleGlow
                              ? 'border-amber-300 ring-3 ring-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.9)] animate-pulse'
                              : 'border-violet-300/75'
                        }`}
                      >
                        <Shield className="w-4.5 h-4.5" />
                        {showUpgradeRedDot && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
                        )}
                      </button>

                      {isEmerging && (
                        <div className="pointer-events-none absolute inset-0 overflow-visible">
                          <span className="absolute left-1/2 top-1/2 w-9 h-9 rounded-full border-2 border-amber-300 animate-feature-ring" />
                          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                            <span
                              key={deg}
                              style={{ '--spark-angle': `${deg}deg` } as React.CSSProperties}
                              className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047] animate-feature-spark"
                            />
                          ))}
                        </div>
                      )}

                      {isGuidedUpgrade && (
                        <div className="pointer-events-none absolute left-0 top-full mt-1 z-50 flex flex-col items-start animate-bounce">
                          <ArrowUp className="w-5 h-5 ml-2 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] stroke-[3]" />
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[11px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                            {stage5Phase === 'GUIDING_UPGRADES'
                              ? '点击前往完成全部强化'
                              : '点击进入「英雄出阵」'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })()}

              {(hasShopUnlocked || unlockAnim?.featureId === 'shop' || featureCutscene?.featureId === 'shop') && onOpenShop && (() => {
                const isUnlocking = unlockAnim?.featureId === 'shop';
                const hideButton = isUnlocking && (unlockAnim.phase === 'POPUP' || unlockAnim.phase === 'FLYING');
                const isEmerging = isUnlocking && unlockAnim.phase === 'EMERGING';
                const isPostBubbleGlow = featureCutscene?.stage === 'POST_BUBBLE' && featureCutscene.featureId === 'shop';
                const isGuided = !isUnlocking && save.guidedFeature === 'shop';
                const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'shop');

                return (
                  <div ref={shopIconRef} className={`relative w-9 h-9 ${dimmed ? 'opacity-25 pointer-events-none' : ''}`}>
                    <button
                      type="button"
                      onClick={() => {
                        if (hideButton) return;
                        soundFX.playClick();
                        if (isGuided) onDismissFeatureGuide('shop');
                        onOpenShop();
                      }}
                      aria-label="珍宝商店"
                      title="珍宝商店"
                      className={`w-9 h-9 rounded-xl bg-[#381822]/90 hover:bg-[#4f212f] border-2 flex items-center justify-center text-rose-300 shadow-[0_2px_0_#1f0a11] active:translate-y-0.5 transition ${
                        hideButton ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      } ${
                        isEmerging
                          ? 'animate-feature-emerge border-amber-300'
                          : isGuided || isPostBubbleGlow
                            ? 'border-amber-300 ring-3 ring-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.9)] animate-pulse'
                            : 'border-rose-300/75'
                      }`}
                    >
                      <ShoppingBag className="w-4.5 h-4.5" />
                    </button>

                    {isEmerging && (
                      <div className="pointer-events-none absolute inset-0 overflow-visible">
                        <span className="absolute left-1/2 top-1/2 w-9 h-9 rounded-full border-2 border-amber-300 animate-feature-ring" />
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                          <span
                            key={deg}
                            style={{ '--spark-angle': `${deg}deg` } as React.CSSProperties}
                            className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047] animate-feature-spark"
                          />
                        ))}
                      </div>
                    )}

                    {isGuided && activeSpotlightTarget === 'shop' && (
                      <div className="pointer-events-none absolute left-0 top-full mt-1 z-50 flex flex-col items-start animate-bounce">
                        <ArrowUp className="w-5 h-5 ml-2 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] stroke-[3]" />
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[11px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                          {FEATURE_UNLOCK_CONFIGS.shop.guideText}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {save.tutorialStep === 'DONE' && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setShowRosterModal(true);
                  }}
                  aria-label="伙伴名录"
                  title="伙伴名录"
                  className={`w-9 h-9 rounded-xl bg-[#2a170b]/90 hover:bg-[#3a2110] border-2 border-amber-400/75 flex items-center justify-center text-amber-300 shadow-[0_2px_0_#1e0e04] active:translate-y-0.5 transition ${
                    activeSpotlightTarget ? 'opacity-25 pointer-events-none' : ''
                  }`}
                >
                  <Users className="w-4.5 h-4.5" />
                </button>
              )}
            </div>

            {/* Right HUD Group: Check-in (Stage 4) -> Codex (Stage 7) -> Settings & Rules (Stage 6) */}
            <div className="flex items-center gap-1.5 pointer-events-auto">
              {(hasCheckinUnlocked || unlockAnim?.featureId === 'checkin' || featureCutscene?.featureId === 'checkin') && onOpenCheckIn && (() => {
                const isUnlocking = unlockAnim?.featureId === 'checkin';
                const hideButton = isUnlocking && (unlockAnim.phase === 'POPUP' || unlockAnim.phase === 'FLYING');
                const isEmerging = isUnlocking && unlockAnim.phase === 'EMERGING';
                const isPostBubbleGlow = featureCutscene?.stage === 'POST_BUBBLE' && featureCutscene.featureId === 'checkin';
                const isGuided = !isUnlocking && save.guidedFeature === 'checkin';
                const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'checkin');

                return (
                  <div ref={checkinIconRef} className={`relative w-9 h-9 ${dimmed ? 'opacity-25 pointer-events-none' : ''}`}>
                    <button
                      type="button"
                      onClick={() => {
                        if (hideButton) return;
                        soundFX.playClick();
                        if (isGuided) onDismissFeatureGuide('checkin');
                        onOpenCheckIn();
                      }}
                      aria-label="七日签到"
                      title="七日签到"
                      className={`relative w-9 h-9 rounded-xl bg-slate-950/85 hover:bg-slate-800 border-2 flex items-center justify-center text-rose-300 shadow transition ${
                        hideButton ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      } ${
                        isEmerging
                          ? 'animate-feature-emerge border-amber-300'
                          : isGuided || isPostBubbleGlow
                            ? 'border-amber-300 ring-3 ring-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.9)] animate-pulse'
                            : 'border-rose-400/65'
                      }`}
                    >
                      <CalendarCheck className="w-4.5 h-4.5" />
                      {canCheckIn && !hideButton && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
                      )}
                    </button>

                    {isEmerging && (
                      <div className="pointer-events-none absolute inset-0 overflow-visible">
                        <span className="absolute left-1/2 top-1/2 w-9 h-9 rounded-full border-2 border-rose-300 animate-feature-ring" />
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                          <span
                            key={deg}
                            style={{ '--spark-angle': `${deg}deg` } as React.CSSProperties}
                            className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-rose-300 shadow-[0_0_6px_#fda4af] animate-feature-spark"
                          />
                        ))}
                      </div>
                    )}

                    {isGuided && activeSpotlightTarget === 'checkin' && (
                      <div className="pointer-events-none absolute right-0 top-full mt-1 z-50 flex flex-col items-end animate-bounce">
                        <ArrowUp className="w-5 h-5 mr-2 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] stroke-[3]" />
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[11px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                          {FEATURE_UNLOCK_CONFIGS.checkin.guideText}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {(hasCodexUnlocked || unlockAnim?.featureId === 'codex' || featureCutscene?.featureId === 'codex') && onOpenCodex && (() => {
                const isUnlocking = unlockAnim?.featureId === 'codex';
                const hideButton = isUnlocking && (unlockAnim.phase === 'POPUP' || unlockAnim.phase === 'FLYING');
                const isEmerging = isUnlocking && unlockAnim.phase === 'EMERGING';
                const isPostBubbleGlow = featureCutscene?.stage === 'POST_BUBBLE' && featureCutscene.featureId === 'codex';
                const isGuided = !isUnlocking && save.guidedFeature === 'codex';
                const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'codex');

                return (
                  <div ref={codexIconRef} className={`relative w-9 h-9 ${dimmed ? 'opacity-25 pointer-events-none' : ''}`}>
                    <button
                      type="button"
                      onClick={() => {
                        if (hideButton) return;
                        soundFX.playClick();
                        if (isGuided) onDismissFeatureGuide('codex');
                        onOpenCodex();
                      }}
                      aria-label="武器图鉴"
                      title="武器图鉴"
                      className={`w-9 h-9 rounded-xl bg-slate-950/85 hover:bg-slate-800 border-2 flex items-center justify-center text-amber-300 shadow transition ${
                        hideButton ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      } ${
                        isEmerging
                          ? 'animate-feature-emerge border-amber-300'
                          : isGuided || isPostBubbleGlow
                            ? 'border-amber-300 ring-3 ring-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.9)] animate-pulse'
                            : 'border-amber-400/60'
                      }`}
                    >
                      <BookOpen className="w-4.5 h-4.5" />
                    </button>

                    {isEmerging && (
                      <div className="pointer-events-none absolute inset-0 overflow-visible">
                        <span className="absolute left-1/2 top-1/2 w-9 h-9 rounded-full border-2 border-sky-300 animate-feature-ring" />
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                          <span
                            key={deg}
                            style={{ '--spark-angle': `${deg}deg` } as React.CSSProperties}
                            className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-sky-300 shadow-[0_0_6px_#7dd3fc] animate-feature-spark"
                          />
                        ))}
                      </div>
                    )}

                    {isGuided && activeSpotlightTarget === 'codex' && (
                      <div className="pointer-events-none absolute right-0 top-full mt-1 z-50 flex flex-col items-end animate-bounce">
                        <ArrowUp className="w-5 h-5 mr-2 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] stroke-[3]" />
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[11px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                          {FEATURE_UNLOCK_CONFIGS.codex.guideText}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {(hasRosterUnlocked || unlockAnim?.featureId === 'roster' || featureCutscene?.featureId === 'roster') && onOpenSettings && (() => {
                const isUnlocking = unlockAnim?.featureId === 'roster';
                const hideButton = isUnlocking && (unlockAnim.phase === 'POPUP' || unlockAnim.phase === 'FLYING');
                const isEmerging = isUnlocking && unlockAnim.phase === 'EMERGING';
                const isPostBubbleGlow = featureCutscene?.stage === 'POST_BUBBLE' && featureCutscene.featureId === 'roster';
                const isGuided = !isUnlocking && save.guidedFeature === 'roster';
                const dimmed = Boolean(activeSpotlightTarget && activeSpotlightTarget !== 'roster');

                return (
                  <div ref={rosterIconRef} className={`relative w-9 h-9 ${dimmed ? 'opacity-25 pointer-events-none' : ''}`}>
                    <button
                      type="button"
                      onClick={() => {
                        if (hideButton) return;
                        soundFX.playClick();
                        if (isGuided) onDismissFeatureGuide('roster');
                        onOpenSettings();
                      }}
                      aria-label="设置"
                      title="设置"
                      className={`w-9 h-9 rounded-xl bg-slate-950/85 hover:bg-slate-800 border-2 flex items-center justify-center text-slate-200 shadow transition ${
                        hideButton ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      } ${
                        isEmerging
                          ? 'animate-feature-emerge border-sky-300'
                          : isGuided || isPostBubbleGlow
                            ? 'border-sky-300 ring-3 ring-sky-300 shadow-[0_0_22px_rgba(56,189,248,0.9)] animate-pulse'
                            : 'border-slate-500/70'
                      }`}
                    >
                      <Settings className="w-4.5 h-4.5" />
                    </button>

                    {isEmerging && (
                      <div className="pointer-events-none absolute inset-0 overflow-visible">
                        <span className="absolute left-1/2 top-1/2 w-9 h-9 rounded-full border-2 border-sky-300 animate-feature-ring" />
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                          <span
                            key={deg}
                            style={{ '--spark-angle': `${deg}deg` } as React.CSSProperties}
                            className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-sky-300 shadow-[0_0_6px_#7dd3fc] animate-feature-spark"
                          />
                        ))}
                      </div>
                    )}

                    {isGuided && activeSpotlightTarget === 'roster' && (
                      <div className="pointer-events-none absolute right-0 top-full mt-1 z-50 flex flex-col items-end animate-bounce">
                        <ArrowUp className="w-5 h-5 mr-2 text-sky-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] stroke-[3]" />
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-400 border-2 border-[#082f49] text-[11px] font-extrabold text-[#082f49] shadow-lg whitespace-nowrap">
                          {FEATURE_UNLOCK_CONFIGS.roster.guideText}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {hasRosterUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setShowRulesModal(true);
                  }}
                  className={`w-9 h-9 rounded-xl bg-slate-950/85 hover:bg-slate-800 border-2 border-slate-500/70 flex items-center justify-center text-amber-300 shadow transition ${
                    activeSpotlightTarget ? 'opacity-25 pointer-events-none' : ''
                  }`}
                  aria-label="家园系统规则说明"
                >
                  <HelpCircle className="w-4.5 h-4.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom-Center 出击 (Launch Battle) Button & Stage Arrows on Homeland */}
      {showBottomActionAndYield && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute bottom-24 inset-x-0 flex items-end justify-center gap-2 px-3 pointer-events-none ${
            activeSpotlightTarget === 'battle' ? 'z-45' : 'z-30'
          }`}
        >
          {/* Left Prev Stage Arrow (keeps symmetric w-9 spacer when stage arrows active) */}
          {save.tutorialStep === 'DONE' && onSelectStage && save.maxUnlockedStage > 1 && (
            <div className="w-9 h-9 mb-1 flex items-center justify-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  const prevStage = Math.max(1, save.selectedStage - 1);
                  onSelectStage(prevStage);
                }}
                disabled={save.selectedStage <= 1}
                aria-label="上一关"
                className="pointer-events-auto w-9 h-9 rounded-xl bg-amber-400/95 hover:bg-amber-300 disabled:opacity-40 border-[2.5px] border-amber-950 shadow-[0_3px_0_#451a03] flex items-center justify-center text-amber-950 active:translate-y-0.5 transition"
              >
                <ChevronLeft className="w-5 h-5 stroke-[3]" />
              </button>
            </div>
          )}

          <div className="relative flex flex-col items-center pointer-events-auto">
            {(() => {
              const guideLabel =
                save.tutorialStep === 'STAGE_1'
                  ? '点击继续闯关 · 第 1 关'
                  : save.tutorialStep === 'STAGE_2'
                    ? '点击继续闯关 · 第 2 关'
                    : save.tutorialStep === 'STAGE_3_LOSS'
                      ? '继续引导 · 点击出击迎战第 3 关'
                      : save.tutorialStep === 'FORCE_UPGRADE' && save.tutorialUpgradedInForce
                        ? '战力提升！点击出击第 3 关救回村民'
                        : save.tutorialStep === 'STAGE_3_REMATCH'
                          ? '火力已强化！点击出击第 3 关救回村民'
                          : stage5Phase === 'READY_TO_CHALLENGE' &&
                              save.selectedStage === 5 &&
                              !save.clearedStages.includes(5)
                            ? '战力已强化！点击出击再战第 5 关 Boss'
                            : save.stage3VictoryGuidePending &&
                                save.selectedStage === 4 &&
                                !save.clearedStages.includes(4)
                              ? '再接再厉！点击出击继续挑战第 4 关'
                              : null;

              return (
                <>
                  {guideLabel && (
                    <div className="pointer-events-none absolute -top-12 z-30 flex flex-col items-center animate-bounce">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[11px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                        {guideLabel}
                      </span>
                      <ArrowDown className="w-5 h-5 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] stroke-[3]" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onGoToBattle}
                    className={`relative min-w-[164px] px-5 py-2 rounded-2xl border-[3px] active:translate-y-1 transition-all flex flex-col items-center justify-center overflow-visible ${
                      currentStage.isMajorBoss
                        ? 'bg-gradient-to-b from-orange-400 via-red-600 to-rose-800 hover:brightness-110 border-rose-950 shadow-[0_5px_0_#4c0519,0_0_24px_rgba(239,68,68,0.55)] active:shadow-[0_2px_0_#4c0519]'
                        : 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 hover:brightness-105 border-amber-950 shadow-[0_5px_0_#451a03] active:shadow-[0_2px_0_#451a03]'
                    } ${guideLabel ? 'ring-4 ring-amber-300/90 animate-pulse' : ''}`}
                  >
              {currentStage.isMajorBoss && (
                <span className="pointer-events-none absolute inset-x-1 top-0.5 h-3 rounded-t-xl bg-gradient-to-b from-white/30 to-transparent" />
              )}

              <span className="relative flex items-center justify-center gap-1.5 font-display text-xl font-extrabold text-white text-stroke-dark leading-tight">
                {currentStage.isMajorBoss && (
                  <Skull className="w-5 h-5 text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]" />
                )}
                <span>出击</span>
                {currentStage.isMajorBoss && (
                  <Swords className="w-4 h-4 text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]" />
                )}
              </span>

              <span
                className={`relative flex items-center gap-1 text-xs font-extrabold mt-0.5 px-2.5 py-0.5 rounded-full ${
                  currentStage.isMajorBoss
                    ? 'bg-black/30 text-amber-200 border border-amber-300/30'
                    : 'bg-amber-950/65 text-amber-100 border border-amber-200/35'
                }`}
              >
                <span>第{currentStage.globalStage}关</span>
                <span>·</span>
                <ResourceIcon type="meat" size={13} />
                <span className="font-num">x3</span>
              </span>
                  </button>
                </>
              );
            })()}
          </div>

          {/* Right Next Stage Arrow — hidden completely when next stage is not yet unlocked */}
          {save.tutorialStep === 'DONE' && onSelectStage && save.maxUnlockedStage > 1 && (
            <div className="w-9 h-9 mb-1 flex items-center justify-center shrink-0">
              {save.selectedStage < save.maxUnlockedStage && (
                <button
                  type="button"
                  onClick={() => {
                    const nextStage = Math.min(save.maxUnlockedStage, save.selectedStage + 1);
                    onSelectStage(nextStage);
                  }}
                  aria-label="下一关"
                  className="pointer-events-auto w-9 h-9 rounded-xl bg-amber-400/95 hover:bg-amber-300 border-[2.5px] border-amber-950 shadow-[0_3px_0_#451a03] flex items-center justify-center text-amber-950 active:translate-y-0.5 transition"
                >
                  <ChevronRight className="w-5 h-5 stroke-[3]" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Compact Vertical Yield Column (Bottom-Left, hidden during cutscenes) */}
      {showBottomActionAndYield && (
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
      )}

      {/* Partner Roster & Workstation Slots Drawer Modal */}
      {showRosterModal && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setShowRosterModal(false)}
          className="absolute inset-0 z-40 bg-[#24150c]/70 backdrop-blur-[2px] flex items-end sm:items-center justify-center px-2.5 pt-[70px] pb-2.5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-full rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-3 flex flex-col gap-2.5 text-[#2b180c] shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)] overflow-hidden"
          >
            <div className="flex items-center justify-between border-b-2 border-[#dfc39b] pb-2 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-b from-[#6b4423] to-[#3d2312] border-2 border-amber-300 flex items-center justify-center text-amber-200 shadow-inner shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-black text-[#2b180c] leading-tight">
                    家园伙伴名录 ({save.unlockedNpcs.length}/{NPC_ORDER.length})
                  </h3>
                  <p className="text-[10px] font-bold text-[#7c4d25] leading-none mt-0.5">
                    点击卡片查看详情或碎片升级
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRosterModal(false)}
                aria-label="关闭伙伴名录"
                className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] text-white flex items-center justify-center shadow-[0_2px_0_#4a2b13] cursor-pointer shrink-0 active:translate-y-0.5 transition"
              >
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 shrink-0">
              {(
                [
                  { id: 'all' as const, label: `全部 (${NPC_ORDER.length})` },
                  { id: 'unlocked' as const, label: `已获救 (${save.unlockedNpcs.length})` },
                  { id: 'locked' as const, label: `待营救 (${NPC_ORDER.length - save.unlockedNpcs.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setFilterMode(tab.id);
                  }}
                  className={`flex-1 py-1.5 rounded-xl text-[11px] font-black transition cursor-pointer whitespace-nowrap border-2 ${
                    filterMode === tab.id
                      ? 'bg-[#4a2b13] border-[#4a2b13] text-amber-200 shadow-[0_2px_0_#2b180c]'
                      : 'bg-[#fffdf7] border-[#cfa97c] text-[#6b4423] hover:bg-amber-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Scrollable NPC Card Grid */}
            <div className="flex-1 min-h-0 overflow-y-auto game-scroll pr-0.5">
              {sortedNpcs.length === 0 ? (
                <div className="rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] p-6 text-center text-xs font-bold text-[#7c4d25]">
                  当前筛选下暂无伙伴
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {sortedNpcs.map((npcId) => {
                    const cfg = NPCS[npcId];
                    const unlocked = unlockedSet.has(npcId);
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
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          soundFX.playClick();
                          setInspectNpc(npcId);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            soundFX.playClick();
                            setInspectNpc(npcId);
                          }
                        }}
                        className={`relative rounded-xl border-2 p-1.5 flex flex-col items-center text-center cursor-pointer transition ${
                          unlocked
                            ? `bg-[#fffdf7] ${st.border} hover:bg-amber-50 shadow-[0_2px_0_rgba(74,43,19,0.2)]`
                            : 'bg-[#e6d5bc] border-[#b99c74] opacity-90 hover:brightness-105'
                        }`}
                      >
                        {unlocked ? (
                          <span className="absolute top-1 left-1 px-1 rounded bg-emerald-600 text-white text-[8px] font-black font-num leading-tight">
                            Lv.{lv}
                          </span>
                        ) : (
                          <span className="absolute top-1 left-1 px-1 rounded bg-[#7c5e3c] text-amber-100 text-[8px] font-black font-num leading-tight">
                            {cfg.unlockStage}关
                          </span>
                        )}

                        <span
                          className={`absolute top-1 right-1 px-1 rounded text-[8px] font-black leading-tight ${st.badgeBg}`}
                        >
                          {st.label}
                        </span>

                        {canUpgrade && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
                        )}

                        <div
                          className={`relative mt-4 w-13 h-13 rounded-xl border-2 flex items-center justify-center overflow-hidden ${
                            unlocked
                              ? `${st.border} bg-gradient-to-b ${st.glow}`
                              : 'border-[#a88e6d] bg-[#d2bc9a]'
                          }`}
                        >
                          <div className={!unlocked ? 'grayscale opacity-60' : ''}>
                            <NpcAvatar npcId={npcId} size={44} />
                          </div>
                          {!unlocked && (
                            <span className="absolute bottom-0.5 right-0.5 w-4.5 h-4.5 rounded-full bg-[#4a2b13] border border-amber-300 flex items-center justify-center text-amber-200">
                              <Lock className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>

                        <div className="mt-1 text-[11px] font-black text-[#2b180c] truncate max-w-full leading-tight">
                          {cfg.name}
                        </div>
                        <div className="text-[9px] font-bold text-[#7c4d25] truncate max-w-full leading-tight mt-0.5">
                          {stationName} · {cfg.roleCategory}
                        </div>

                        {unlocked ? (
                          isMaxLv ? (
                            <div className="mt-1.5 w-full py-0.5 rounded-lg bg-[#faeed6] border border-[#cfa97c] text-[9px] font-black text-emerald-700">
                              已满级
                            </div>
                          ) : canUpgrade ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpgradeNpc(npcId);
                              }}
                              className="mt-1.5 w-full py-0.5 rounded-lg bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] border border-[#3d2312] text-[9px] font-black text-[#2b180c] shadow-[0_1.5px_0_#3d2312] active:translate-y-0.5 flex items-center justify-center gap-0.5 cursor-pointer"
                            >
                              <ArrowUpCircle className="w-2.5 h-2.5" />
                              <span className="font-num">升级 {shards}/{reqShards}</span>
                            </button>
                          ) : (
                            <div className="mt-1.5 w-full py-0.5 rounded-lg bg-[#faeed6] border border-[#dfc39b] text-[9px] font-extrabold text-[#7c4d25] font-num">
                              碎片 {shards}/{reqShards}
                            </div>
                          )
                        ) : (
                          <div className="mt-1.5 w-full py-0.5 rounded-lg bg-[#d9c4a3] text-[9px] font-extrabold text-[#5c3618] truncate px-1">
                            {shards > 0 ? `碎片 ${shards}` : '击碎囚笼营救'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inspect Partner Modal (Details & Shard Upgrade Only) */}
      {inspectNpc && inspectedCfg && (() => {
        const inspectedRarity = RARITY_STYLES[inspectedCfg.rarity];
        return (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setInspectNpc(null)}
            className="absolute inset-0 z-50 bg-[#24150c]/75 backdrop-blur-[2px] flex items-center justify-center px-4 pt-[70px] pb-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-4 text-[#2b180c] shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_48px_rgba(0,0,0,0.55)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2 border-b-2 border-[#dfc39b] pb-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-15 h-15 rounded-xl border-2 flex items-center justify-center shrink-0 ${
                      inspectedUnlocked
                        ? `${inspectedRarity.border} bg-gradient-to-b ${inspectedRarity.glow}`
                        : 'border-[#a88e6d] bg-[#d2bc9a]'
                    }`}
                  >
                    <div className={!inspectedUnlocked ? 'grayscale opacity-55' : ''}>
                      <NpcAvatar npcId={inspectNpc} size={52} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-display text-base font-black text-[#2b180c]">
                        {inspectedCfg.name}
                      </h3>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-black ${inspectedRarity.badgeBg}`}
                      >
                        {inspectedRarity.label}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-[#7c4d25] mt-0.5">
                      {inspectedCfg.title} · 「{getStationName(inspectedCfg.stationId)}」
                    </div>
                    {inspectedUnlocked ? (
                      <div className="font-num text-[11px] text-emerald-700 font-black mt-0.5">
                        Lv.{inspectedLv}/{NPC_MAX_LEVEL} · 已驻留城镇产出
                      </div>
                    ) : (
                      <div className="text-[11px] text-[#c2410c] font-black mt-0.5">
                        第 {inspectedCfg.unlockStage} 关起击碎囚笼营救
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectNpc(null)}
                  className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] text-white flex items-center justify-center shadow-[0_2px_0_#4a2b13] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                </button>
              </div>

              <p className="text-xs font-bold text-[#4a2b13] leading-relaxed bg-[#fffdf7] border-[1.5px] border-[#b78958] rounded-xl p-2.5">
                {inspectedCfg.description}
              </p>

              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <div className="rounded-lg bg-[#faeed6] border border-[#dfc39b] px-2.5 py-1.5">
                  <div className="text-[9px] font-bold text-[#7c4d25]">岗位专长</div>
                  <div className="font-black text-[#2b180c] truncate">{inspectedCfg.specialty}</div>
                </div>
                <div className="rounded-lg bg-[#faeed6] border border-[#dfc39b] px-2.5 py-1.5">
                  <div className="text-[9px] font-bold text-[#7c4d25]">升级进度</div>
                  <div className="font-num font-black text-[#c2410c]">
                    {inspectedLv >= NPC_MAX_LEVEL
                      ? '已达满级'
                      : `碎片 ${inspectedShards}/${inspectedReq}`}
                  </div>
                </div>
              </div>

              {inspectedUnlocked ? (
                <button
                  type="button"
                  disabled={inspectedLv >= NPC_MAX_LEVEL}
                  onClick={() => onUpgradeNpc(inspectNpc)}
                  className={`w-full py-2.5 rounded-xl text-xs font-black border-2 border-[#3d2312] transition cursor-pointer ${
                    inspectedLv >= NPC_MAX_LEVEL
                      ? 'bg-[#8d7964] text-amber-100 cursor-default'
                      : inspectedShards >= inspectedReq
                        ? 'bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] text-[#2b180c] shadow-[0_3px_0_#3d2312] active:translate-y-0.5'
                        : 'bg-[#6b523e] text-amber-100'
                  }`}
                >
                  {inspectedLv >= NPC_MAX_LEVEL ? '已满级' : `消耗 ${inspectedReq} 碎片升级`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setInspectNpc(null);
                    setShowRosterModal(false);
                    onGoToBattle();
                  }}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] text-[#2b180c] text-xs font-black active:translate-y-0.5 transition cursor-pointer"
                >
                  前往关卡营救
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Exploration Landmark Preview Modal */}
      {inspectLandmark && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setInspectLandmark(null)}
          className="absolute inset-0 z-50 bg-[#24150c]/75 backdrop-blur-[2px] flex items-center justify-center px-4 pt-[70px] pb-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-4 text-[#2b180c] shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_48px_rgba(0,0,0,0.55)] space-y-3"
          >
            <div className="flex items-start justify-between gap-2 border-b-2 border-[#dfc39b] pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#6b4423] to-[#3d2312] border-2 border-amber-300 flex items-center justify-center text-amber-200 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-black text-[#2b180c]">
                    {inspectLandmark.name}
                  </h3>
                  <p className="text-[11px] font-bold text-[#7c4d25]">{inspectLandmark.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectLandmark(null)}
                className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] text-white flex items-center justify-center shadow-[0_2px_0_#4a2b13] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            </div>

            <p className="text-xs font-bold text-[#4a2b13] leading-relaxed bg-[#fffdf7] border-[1.5px] border-[#b78958] rounded-xl p-2.5">
              {inspectLandmark.description}
            </p>

            <div className="rounded-xl bg-[#faeed6] border-[1.5px] border-[#dfc39b] p-2.5 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#7c4d25] shrink-0">规划玩法</span>
                <span className="font-black text-emerald-700 text-right">
                  {inspectLandmark.futureGameplay}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#7c4d25] shrink-0">预期掉落</span>
                <span className="font-black text-[#c2410c] text-right">
                  {inspectLandmark.previewRewards}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setInspectLandmark(null)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] text-[#2b180c] text-xs font-black active:translate-y-0.5 transition cursor-pointer"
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
          className="absolute inset-0 z-50 bg-[#24150c]/75 backdrop-blur-[2px] flex items-center justify-center px-4 pt-[70px] pb-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-4 text-[#2b180c] space-y-2.5 shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_48px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-center justify-between border-b-2 border-[#dfc39b] pb-2">
              <h3 className="font-display text-sm font-black text-[#2b180c]">
                家园系统规则说明
              </h3>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] text-white flex items-center justify-center shadow-[0_2px_0_#4a2b13] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
            <div className="rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] p-2.5 text-xs font-bold text-[#4a2b13] space-y-2 leading-relaxed">
              <p>
                • 自由拖动宽幅家园地图可查看 6 处职业工作台与 4 处探索秘境（废弃矿洞、迷雾深林、古老祭坛、隐秘码头）。
              </p>
              <p>
                • 只要在关卡中救出伙伴并带回城镇，大家就会自动在工坊劳作、在石道散步与歇息，无需手动上岗即可 100% 产生收益！
              </p>
              <p>
                • 城镇伙伴在生活劳作时还会偶尔发现「意外收获」并在头顶冒出提示信号，点击即可直接领取金币、钻石、烤肉或碎片奖励。
              </p>
              <p>
                • 当前阶段最高可产出「{getNpcRarityLabel(teamStats.maxAttainableRarity)}」品质伙伴，最多累计 {MAX_IDLE_HOURS} 小时，24h 满配产出不超过免费玩家日产的 40%。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Progressive Feature Unlock Popup & Fly-to-Icon Animation Overlay */}
      {unlockAnim && unlockAnim.phase !== 'EMERGING' && (() => {
        const meta =
          unlockAnim.featureId === 'upgrade'
            ? {
                title: '上阵武器',
                subtitle: '武器店修复完毕 · 强化子弹开放',
                npcId: (save.unlockedNpcs[0] || 'npc_scout') as NpcId,
              }
            : FEATURE_UNLOCK_CONFIGS[unlockAnim.featureId];
        const FeatureIcon =
          unlockAnim.featureId === 'upgrade'
            ? Shield
            : unlockAnim.featureId === 'shop'
              ? ShoppingBag
              : unlockAnim.featureId === 'checkin'
                ? CalendarCheck
                : unlockAnim.featureId === 'roster'
                  ? Settings
                  : BookOpen;

        if (unlockAnim.phase === 'POPUP') {
          return (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-0 z-50 bg-slate-950/38 flex flex-col items-center justify-center px-6"
            >
              <div className="relative flex flex-col items-center text-center max-w-[310px] animate-comic-bubble">
                <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-60 h-60 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.36)_0%,rgba(251,191,36,0.1)_52%,transparent_74%)]" />

                <span className="relative text-xs font-extrabold text-amber-200 text-stroke-sm drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] tracking-wide">
                  解锁新功能
                </span>

                <div className="relative mt-3 flex items-center justify-center animate-float-slow">
                  <div className="w-22 h-22 rounded-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-[3px] border-[#3b1e0a] shadow-[0_6px_0_#78350f,0_0_32px_rgba(251,191,36,0.75)] flex items-center justify-center">
                    <FeatureIcon className="w-11 h-11 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" />
                  </div>
                  <div className="absolute -bottom-2 -right-4 w-11 h-11 rounded-2xl bg-[#fef3c7] border-[2.5px] border-[#3b1e0a] flex items-center justify-center shadow-lg overflow-hidden">
                    <NpcHeadAvatar npcId={meta.npcId} size={38} />
                  </div>
                </div>

                <h3 className="relative font-display text-2xl font-extrabold text-amber-300 text-stroke-dark drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)] mt-4">
                  {meta.title}
                </h3>
                <p className="relative text-xs font-extrabold text-cyan-200 text-stroke-sm drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] mt-1">
                  {meta.subtitle}
                </p>
              </div>
            </div>
          );
        }

        // Phase: FLYING -> flies directly to HUD icon coordinates and vanishes into it
        return (
          <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden">
            <div
              style={{
                left: '50%',
                top: '50%',
                transform: unlockAnim.flyActive
                  ? `translate(calc(-50% + ${unlockAnim.dx}px), calc(-50% + ${unlockAnim.dy}px)) scale(0.26)`
                  : 'translate(-50%, -50%) scale(1.25)',
                opacity: unlockAnim.flyActive ? 0.05 : 1,
                transition:
                  'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease-in',
              }}
              className="absolute w-16 h-16 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-[3px] border-[#3b1e0a] shadow-[0_0_28px_rgba(251,191,36,0.9)] flex items-center justify-center"
            >
              <FeatureIcon className="w-8 h-8 text-white drop-shadow" />
            </div>
          </div>
        );
      })()}

      {/* Tutorial Rescued Villager Multi-Turn Comic Speech Bubbles + Reward Showcase */}
      {isTutorialHomeland &&
        !awaitingTutorialReward &&
        !featureCutscene &&
        !unlockAnim &&
        onTutorialHomelandAction && (() => {
          const phase = save.tutorialStep as 'HOMELAND_1' | 'HOMELAND_2' | 'HOMELAND_3_ENCOURAGE';
          const isH1 = phase === 'HOMELAND_1';
          const isH2 = phase === 'HOMELAND_2';
          const rescuedPrimaryNpc: NpcId =
            isH1
              ? save.unlockedNpcs[0] || 'npc_scout'
              : isH2
                ? save.unlockedNpcs[save.unlockedNpcs.length - 1] || 'npc_forager'
                : save.unlockedNpcs[0] || 'npc_scout';
          const speakerCfg = NPCS[rescuedPrimaryNpc] || NPCS.npc_scout;
          const rescuingHeroClass: HeroClassId =
            save.npcRescuedByHero?.[rescuedPrimaryNpc] || save.activeHeroClass || 'gun';
          const playerStarterId =
            save.equippedSlots[0] || getHeroDefaultWeapon(rescuingHeroClass);
          const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;

          const dialogueBeats: Array<{
            speaker: 'npc' | 'player';
            text: string;
            btnLabel: string;
          }> = isH1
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
                  text: '那请您务必带上这件谢礼！我把藏在哨塔暗格里的副武器「强光手电筒」和巡逻金币整理好了，已替您装入第 2 槽位！',
                  btnLabel: '打开谢礼',
                },
                {
                  speaker: 'npc',
                  text: '这把强光手电已直接随队出战，进入第 2 关即可和铜弹同步开火，对扇形范围内的怪群一齐照射！快出发救回更多伙伴吧！',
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
                    text: '您快等等！这是大伙凑出来的压箱底谢礼——强力穿刺武器「霸王烤肠」、精铁零件和金币，赶紧收好！',
                    btnLabel: '打开谢礼',
                  },
                  {
                    speaker: 'npc',
                    text: '「霸王烤肠」能穿透击退前排怪潮！之后通关第4关或英雄突破就能解锁更多装备槽位啦，我们等您凯旋！',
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
                    text: '战车挡板被撞碎了，现在的武器火力还穿不透它的重甲……得用强化材料升级武器！',
                    btnLabel: '点击继续',
                  },
                  {
                    speaker: 'npc',
                    text: '别灰心！我已经把工坊修缮好了，还从废墟翻出了一批「精铁零件」与金币，快收下强化武器和英雄吧！',
                    btnLabel: '收下强化补给',
                  },
                  {
                    speaker: 'npc',
                    text: '装备工坊已经准备完毕啦！我现在就把「英雄装备」的入口放到左上角，待会升级伤害后杀回第 3 关！',
                    btnLabel: '点击继续',
                  },
                ];

          const beat = dialogueBeats[tutorialBubbleStep] || dialogueBeats[0];
          const isPlayerBeat = beat.speaker === 'player';

          const handleAdvanceTutorialBeat = () => {
            if (tutorialBubbleStep === 0 || tutorialBubbleStep === 1) {
              soundFX.playClick();
              const nextStep = (tutorialBubbleStep + 1) as 0 | 1 | 2 | 3;
              setTutorialBubbleStep(nextStep);
              onTutorialSubStepChange?.(nextStep);
              return;
            }
            if (tutorialBubbleStep === 2) {
              soundFX.playChestUnlock();
              if (onTriggerTutorialRewardShowcase) {
                setAwaitingTutorialReward(true);
                onTriggerTutorialRewardShowcase(phase, () => {
                  setAwaitingTutorialReward(false);
                  setTutorialBubbleStep(3);
                  onTutorialSubStepChange?.(3);
                });
              } else {
                setTutorialBubbleStep(3);
                onTutorialSubStepChange?.(3);
              }
              return;
            }
            if (phase === 'HOMELAND_3_ENCOURAGE') {
              soundFX.playChestUnlock();
              setFeatureCutscene({
                featureId: 'upgrade',
                stage: 'UNLOCK_ANIM',
                bubbleIdx: 0,
              });
              setUnlockAnim({
                featureId: 'upgrade',
                phase: 'POPUP',
                dx: 0,
                dy: 0,
                flyActive: false,
              });
              return;
            }
            soundFX.playChestUnlock();
            onTutorialHomelandAction(phase);
          };

          return (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute inset-0 z-45 bg-slate-950/35 flex items-end justify-center px-3 pb-32"
            >
              <div className="w-full max-w-[392px] flex flex-col gap-2.5 animate-comic-bubble">
                <div
                  className={`flex items-end gap-2.5 ${
                    isPlayerBeat ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Speaker Portrait Card */}
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className={`w-16 h-16 rounded-2xl border-[3px] border-[#3b1e0a] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.45)] overflow-hidden ${
                        isPlayerBeat
                          ? 'bg-gradient-to-b from-sky-200 to-cyan-300'
                          : 'bg-gradient-to-b from-[#fef3c7] to-[#fde68a]'
                      }`}
                    >
                      {isPlayerBeat ? (
                        <HeroClassHeadAvatar
                          classId={rescuingHeroClass}
                          fallbackHeroId={playerStarterId}
                          size={56}
                        />
                      ) : (
                        <NpcHeadAvatar npcId={rescuedPrimaryNpc} size={56} />
                      )}
                    </div>
                    <span
                      className={`mt-1 px-2 py-0.5 rounded-full border-[1.5px] border-[#3b1e0a] text-[10px] font-extrabold leading-none shadow ${
                        isPlayerBeat
                          ? 'bg-sky-700 text-white'
                          : 'bg-[#3b1e0a] text-[#fde047]'
                      }`}
                    >
                      {isPlayerBeat ? rescuingHeroCfg.name : speakerCfg.name}
                    </span>
                  </div>

                  {/* Comic Speech Bubble with Side Pointer Tail */}
                  <div
                    onClick={handleAdvanceTutorialBeat}
                    className={`relative flex-1 rounded-[22px] border-[3px] border-[#3b1e0a] p-3.5 shadow-[0_8px_22px_rgba(0,0,0,0.5)] cursor-pointer ${
                      isPlayerBeat
                        ? 'bg-[#e0f2fe] text-[#0c4a6e]'
                        : 'bg-[#fffbeb] text-[#3b1e0a]'
                    }`}
                  >
                    <span
                      className={`absolute bottom-5 w-3.5 h-3.5 rotate-45 border-[#3b1e0a] ${
                        isPlayerBeat
                          ? '-right-2 bg-[#e0f2fe] border-t-[3px] border-r-[3px]'
                          : '-left-2 bg-[#fffbeb] border-b-[3px] border-l-[3px]'
                      }`}
                    />
                    <p className="relative text-[12.5px] font-extrabold leading-relaxed">
                      「{beat.text}」
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold opacity-60">
                        {tutorialBubbleStep + 1} / {dialogueBeats.length}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdvanceTutorialBeat();
                        }}
                        className={`px-3.5 py-1.5 rounded-xl border-2 border-[#3b1e0a] font-display text-xs font-extrabold shadow-[0_2px_0_#3b1e0a] active:translate-y-0.5 transition ${
                          tutorialBubbleStep >= 2
                            ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white text-stroke-sm'
                            : 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#3b1e0a]'
                        }`}
                      >
                        {beat.btnLabel}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Early-Stage (Stage 1 & 2) Defeat / Re-Login Hero Encouragement Dialogue */}
      {isEarlyStageHeroEncourage &&
        !isTutorialHomeland &&
        !featureCutscene &&
        !npcWelcomeCutscene &&
        !unlockAnim && (() => {
          const isStage1 = save.tutorialStep === 'STAGE_1';
          const stageNum = isStage1 ? 1 : 2;
          const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
          const fallbackWeaponId =
            save.equippedSlots[0] || getHeroDefaultWeapon(activeHeroClassId);

          const encourageBeats: Array<{ text: string; btnLabel: string }> = isStage1
            ? [
                {
                  text: '指挥官，别气馁！刚才第 1 关的虫群只是突然袭来打了个措手不及，先回到家园喘口气，我一直都在您身边！',
                  btnLabel: '点击继续',
                },
                {
                  text: '左右滑动战车灵活走位，优先把火力集中在怪物最密集的一侧并击碎补给木箱，我们很快就能冲破防线救回村民！',
                  btnLabel: '点击继续',
                },
                {
                  text: '战车和弹药我已经替您重新校准完毕啦！准备好了就点击「继续闯关」，这次我们一定拿下第 1 关！',
                  btnLabel: `继续闯关 · 第 ${stageNum} 关`,
                },
              ]
            : [
                {
                  text: '辛苦啦指挥官！第 2 关的怪潮比之前更密集一些，回营地休整片刻调整好状态，我们随时都能再出发！',
                  btnLabel: '点击继续',
                },
                {
                  text: '别忘了我们现在已有「强光手电筒」协同开火，记得多用战车正面迎敌，让扇形光束横扫成群怪物！',
                  btnLabel: '点击继续',
                },
                {
                  text: '「阿木」也在营地后方为我们加油打气呢！点击「继续闯关」，一起突破第 2 关吧！',
                  btnLabel: `继续闯关 · 第 ${stageNum} 关`,
                },
              ];

          const beat = encourageBeats[earlyEncourageBeat] || encourageBeats[0];
          const isLastBeat = earlyEncourageBeat >= encourageBeats.length - 1;

          const handleAdvanceEncourage = () => {
            if (!isLastBeat) {
              soundFX.playClick();
              setEarlyEncourageBeat((prev) => Math.min(2, prev + 1) as 0 | 1 | 2);
              return;
            }
            soundFX.playChestUnlock();
            setEarlyEncourageDismissed(true);
            onGoToBattle();
          };

          return (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute inset-0 z-45 bg-slate-950/42 flex items-end justify-center px-3 pb-24"
            >
              <div className="relative w-full max-w-[392px] flex flex-col gap-2 animate-comic-bubble">
                <div className="flex items-end gap-2.5">
                  {/* Hero Head Badge */}
                  <div className="flex flex-col items-center shrink-0">
                    <div className="w-14 h-14 rounded-2xl border-[3px] border-[#3b1e0a] bg-gradient-to-b from-sky-200 to-cyan-300 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.45)] overflow-hidden">
                      <HeroClassHeadAvatar
                        classId={activeHeroClassId}
                        fallbackHeroId={fallbackWeaponId}
                        size={48}
                      />
                    </div>
                    <span className="mt-1 px-2 py-0.5 rounded-full border-[1.5px] border-[#3b1e0a] bg-sky-700 text-white text-[10px] font-extrabold leading-none shadow whitespace-nowrap">
                      {heroCfg.name}
                    </span>
                  </div>

                  {/* Hero Encouraging Speech Bubble */}
                  <div
                    onClick={handleAdvanceEncourage}
                    className="relative flex-1 rounded-[22px] border-[3px] border-[#3b1e0a] bg-[#fffbeb] text-[#3b1e0a] p-3.5 shadow-[0_8px_22px_rgba(0,0,0,0.5)] cursor-pointer"
                  >
                    <span className="absolute bottom-5 -left-2 w-3.5 h-3.5 rotate-45 bg-[#fffbeb] border-b-[3px] border-l-[3px] border-[#3b1e0a]" />
                    <p className="relative text-[12.5px] font-extrabold leading-relaxed">
                      「{beat.text}」
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold opacity-60">
                        {earlyEncourageBeat + 1} / {encourageBeats.length}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdvanceEncourage();
                        }}
                        className={`px-3.5 py-1.5 rounded-xl border-2 border-[#3b1e0a] font-display text-xs font-extrabold shadow-[0_2px_0_#3b1e0a] active:translate-y-0.5 transition cursor-pointer ${
                          isLastBeat
                            ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white text-stroke-sm ring-2 ring-amber-300 animate-pulse'
                            : 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#3b1e0a]'
                        }`}
                      >
                        {beat.btnLabel}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Post-Tutorial NPC Rescue Feature-Unlock Speech Bubbles (Pre-Unlock -> Unlock Anim -> Post-Unlock) */}
      {featureCutscene &&
        featureCutscene.stage !== 'UNLOCK_ANIM' &&
        !unlockAnim && (() => {
          const fid = featureCutscene.featureId;
          const npcIdForFeature: NpcId =
            fid === 'upgrade'
              ? save.unlockedNpcs[0] || 'npc_scout'
              : FEATURE_UNLOCK_CONFIGS[fid].npcId;
          const npcCfg = NPCS[npcIdForFeature] || NPCS.npc_scout;
          const rescuingHeroClass: HeroClassId =
            save.npcRescuedByHero?.[npcIdForFeature] || save.activeHeroClass || 'gun';
          const playerStarterId =
            save.equippedSlots[0] || getHeroDefaultWeapon(rescuingHeroClass);
          const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;

          const FEATURE_SCRIPTS: Record<
            UnlockableFeatureId | 'upgrade',
            {
              pre: Array<{ speaker: 'npc' | 'player'; text: string }>;
              post: Array<{ speaker: 'npc' | 'player'; text: string }>;
              unlockBtn: string;
              finishBtn: string;
            }
          > = {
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

          const script = FEATURE_SCRIPTS[fid];
          const isPre = featureCutscene.stage === 'PRE_BUBBLE';
          const list = isPre ? script.pre : script.post;
          const idx = Math.min(featureCutscene.bubbleIdx, list.length - 1);
          const beat = list[idx];
          const isLast = idx >= list.length - 1;
          const isPlayerBeat = beat.speaker === 'player';

          const handleAdvanceFeatureDialogue = () => {
            if (!isLast) {
              soundFX.playClick();
              setFeatureCutscene({
                featureId: fid,
                stage: featureCutscene.stage,
                bubbleIdx: idx + 1,
              });
              return;
            }
            if (isPre) {
              soundFX.playChestUnlock();
              setFeatureCutscene({
                featureId: fid,
                stage: 'UNLOCK_ANIM',
                bubbleIdx: 0,
              });
              setUnlockAnim({
                featureId: fid,
                phase: 'POPUP',
                dx: 0,
                dy: 0,
                flyActive: false,
              });
              return;
            }
            // Post-unlock dialogue finished -> hand control back with HUD guide arrow active
            soundFX.playClick();
            setFeatureCutscene(null);
            if (fid === 'upgrade') {
              onTutorialHomelandAction?.('HOMELAND_3_ENCOURAGE');
            } else {
              onCompleteFeatureUnlock(fid);
            }
          };

          return (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute inset-0 z-45 bg-slate-950/35 flex items-end justify-center px-3 pb-32"
            >
              <div className="w-full max-w-[392px] flex flex-col gap-2.5 animate-comic-bubble">
                <div
                  className={`flex items-end gap-2.5 ${
                    isPlayerBeat ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className={`w-16 h-16 rounded-2xl border-[3px] border-[#3b1e0a] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.45)] overflow-hidden ${
                        isPlayerBeat
                          ? 'bg-gradient-to-b from-sky-200 to-cyan-300'
                          : 'bg-gradient-to-b from-[#fef3c7] to-[#fde68a]'
                      }`}
                    >
                      {isPlayerBeat ? (
                        <HeroClassHeadAvatar
                          classId={rescuingHeroClass}
                          fallbackHeroId={playerStarterId}
                          size={56}
                        />
                      ) : (
                        <NpcHeadAvatar npcId={npcIdForFeature} size={56} />
                      )}
                    </div>
                    <span
                      className={`mt-1 px-2 py-0.5 rounded-full border-[1.5px] border-[#3b1e0a] text-[10px] font-extrabold leading-none shadow ${
                        isPlayerBeat
                          ? 'bg-sky-700 text-white'
                          : 'bg-[#3b1e0a] text-[#fde047]'
                      }`}
                    >
                      {isPlayerBeat ? rescuingHeroCfg.name : npcCfg.name}
                    </span>
                  </div>

                  <div
                    onClick={handleAdvanceFeatureDialogue}
                    className={`relative flex-1 rounded-[22px] border-[3px] border-[#3b1e0a] p-3.5 shadow-[0_8px_22px_rgba(0,0,0,0.5)] cursor-pointer ${
                      isPlayerBeat
                        ? 'bg-[#e0f2fe] text-[#0c4a6e]'
                        : 'bg-[#fffbeb] text-[#3b1e0a]'
                    }`}
                  >
                    <span
                      className={`absolute bottom-5 w-3.5 h-3.5 rotate-45 border-[#3b1e0a] ${
                        isPlayerBeat
                          ? '-right-2 bg-[#e0f2fe] border-t-[3px] border-r-[3px]'
                          : '-left-2 bg-[#fffbeb] border-b-[3px] border-l-[3px]'
                      }`}
                    />
                    <p className="relative text-[12.5px] font-extrabold leading-relaxed">
                      「{beat.text}」
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold opacity-60">
                        {isPre ? '归乡对话' : '指引说明'} · {idx + 1}/{list.length}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdvanceFeatureDialogue();
                        }}
                        className={`px-3.5 py-1.5 rounded-xl border-2 border-[#3b1e0a] font-display text-xs font-extrabold shadow-[0_2px_0_#3b1e0a] active:translate-y-0.5 transition ${
                          isLast
                            ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white text-stroke-sm'
                            : 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#3b1e0a]'
                        }`}
                      >
                        {isLast ? (isPre ? script.unlockBtn : script.finishBtn) : '点击继续'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Newly Rescued NPC Multi-Turn Gratitude & Welcome Speech Bubbles */}
      {npcWelcomeCutscene &&
        !featureCutscene &&
        !unlockAnim && (() => {
          const npcId = npcWelcomeCutscene.npcId;
          const npcCfg = NPCS[npcId] || NPCS.npc_scout;
          const rescuingHeroClass: HeroClassId =
            save.npcRescuedByHero?.[npcId] || save.activeHeroClass || 'gun';
          const playerStarterId =
            save.equippedSlots[0] || getHeroDefaultWeapon(rescuingHeroClass);
          const rescuingHeroCfg = HERO_CLASSES[rescuingHeroClass] || HERO_CLASSES.gun;
          const list = NPC_WELCOME_DIALOGUES[npcId] || NPC_WELCOME_DIALOGUES.npc_scout;
          const idx = Math.min(npcWelcomeCutscene.bubbleIdx, list.length - 1);
          const beat = list[idx];
          const isLast = idx >= list.length - 1;
          const isPlayerBeat = beat.speaker === 'player';

          const handleAdvanceNpcWelcome = () => {
            if (!isLast) {
              soundFX.playClick();
              setNpcWelcomeCutscene({
                npcId,
                bubbleIdx: idx + 1,
              });
              return;
            }
            soundFX.playChestUnlock();
            setNpcWelcomeCutscene(null);
            onCompleteNpcWelcome?.(npcId);
          };

          return (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute inset-0 z-45 bg-slate-950/38 flex flex-col items-center justify-end px-3 pb-32"
            >
              <div className="mb-auto mt-16 px-3.5 py-1 rounded-full bg-[#3b1e0a]/90 border-2 border-amber-300/85 text-amber-200 text-[11px] font-extrabold shadow-lg animate-comic-bubble">
                新伙伴加入家园 · {npcCfg.name}（{npcCfg.title}）
              </div>

              <div className="w-full max-w-[392px] flex flex-col gap-2.5 animate-comic-bubble">
                <div
                  className={`flex items-end gap-2.5 ${
                    isPlayerBeat ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className={`w-16 h-16 rounded-2xl border-[3px] border-[#3b1e0a] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.45)] overflow-hidden ${
                        isPlayerBeat
                          ? 'bg-gradient-to-b from-sky-200 to-cyan-300'
                          : 'bg-gradient-to-b from-[#fef3c7] to-[#fde68a]'
                      }`}
                    >
                      {isPlayerBeat ? (
                        <HeroClassHeadAvatar
                          classId={rescuingHeroClass}
                          fallbackHeroId={playerStarterId}
                          size={56}
                        />
                      ) : (
                        <NpcHeadAvatar npcId={npcId} size={56} />
                      )}
                    </div>
                    <span
                      className={`mt-1 px-2 py-0.5 rounded-full border-[1.5px] border-[#3b1e0a] text-[10px] font-extrabold leading-none shadow ${
                        isPlayerBeat
                          ? 'bg-sky-700 text-white'
                          : 'bg-[#3b1e0a] text-[#fde047]'
                      }`}
                    >
                      {isPlayerBeat ? rescuingHeroCfg.name : npcCfg.name}
                    </span>
                  </div>

                  <div
                    onClick={handleAdvanceNpcWelcome}
                    className={`relative flex-1 rounded-[22px] border-[3px] border-[#3b1e0a] p-3.5 shadow-[0_8px_22px_rgba(0,0,0,0.5)] cursor-pointer ${
                      isPlayerBeat
                        ? 'bg-[#e0f2fe] text-[#0c4a6e]'
                        : 'bg-[#fffbeb] text-[#3b1e0a]'
                    }`}
                  >
                    <span
                      className={`absolute bottom-5 w-3.5 h-3.5 rotate-45 border-[#3b1e0a] ${
                        isPlayerBeat
                          ? '-right-2 bg-[#e0f2fe] border-t-[3px] border-r-[3px]'
                          : '-left-2 bg-[#fffbeb] border-b-[3px] border-l-[3px]'
                      }`}
                    />
                    <p className="relative text-[12.5px] font-extrabold leading-relaxed">
                      「{beat.text}」
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold opacity-60">
                        伙伴归乡 · {idx + 1}/{list.length}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdvanceNpcWelcome();
                        }}
                        className={`px-3.5 py-1.5 rounded-xl border-2 border-[#3b1e0a] font-display text-xs font-extrabold shadow-[0_2px_0_#3b1e0a] active:translate-y-0.5 transition ${
                          isLast
                            ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white text-stroke-sm'
                            : 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#3b1e0a]'
                        }`}
                      >
                        {isLast ? '欢迎回家！' : '点击继续'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Stage 5 Boss Defeat / Re-Login Guided Multi-Turn Dialogues */}
      {isStage5DialogueActive && (() => {
        const stage5GuideNpcId: NpcId = (save.unlockedNpcs || []).includes('npc_tinker')
          ? 'npc_tinker'
          : (save.unlockedNpcs || [])[0] || 'npc_scout';
        const npcCfg = NPCS[stage5GuideNpcId] || NPCS.npc_scout;
        const heroCfg = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
        const fallbackWeaponId =
          save.equippedSlots[0] || getHeroDefaultWeapon(activeHeroClassId);

        const stage5Beats: Array<{
          speaker: 'npc' | 'player';
          text: string;
          btnLabel: string;
        }> =
          stage5Phase === 'PRE_UPGRADE_DIALOGUE'
            ? [
                {
                  speaker: 'npc',
                  text: `指挥官、${heroCfg.name}，你们平安撤回来了！第 5 关的「蜂王柴犬领主」护甲厚实、攻势凶猛，硬拼确实太吃亏了。`,
                  btnLabel: '点击继续',
                },
                {
                  speaker: 'player',
                  text: '确实如此！不过我刚核对了营地库存，咱们手头的金币和强化材料足够让当前出战英雄与装备再提升一截！',
                  btnLabel: '点击继续',
                },
                {
                  speaker: 'npc',
                  text: '那正好！先去「英雄出阵」把当前出战英雄与所有带红点武器强化全部点满，筑牢战力后咱们再谈下一步！',
                  btnLabel: '前往完成强化',
                },
              ]
            : stage5Phase === 'POST_UPGRADE_DIALOGUE'
              ? [
                  {
                    speaker: 'npc',
                    text: '太棒了！当前出战英雄和能强化的武器都已经锤炼到位，这股火力提升简直脱胎换骨！',
                    btnLabel: '点击继续',
                  },
                  {
                    speaker: 'player',
                    text: '不仅武器威力大涨，防线耐久也充实了许多！现在再碰上第 5 关的「蜂王柴犬领主」，我们一定能稳稳压制它！',
                    btnLabel: '点击继续',
                  },
                  {
                    speaker: 'npc',
                    text: '我已在「出击」按钮旁为您做好标记啦！随时准备好了就可以出战第 5 关，或者先在家园转转，全凭指挥官决定！',
                    btnLabel: '结束对话',
                  },
                ]
              : [
                  {
                    speaker: 'npc',
                    text: '指挥官辛苦了！第 5 关的「蜂王柴犬领主」确实很强，我查过工坊库存，目前暂时没有可强化的出战英雄或武器了。',
                    btnLabel: '点击继续',
                  },
                  {
                    speaker: 'npc',
                    text: '建议您多去挑战前面已解锁的关卡，多收集一些金币、精铁零件与秘银核心，逐步把自身和武器等级养起来。',
                    btnLabel: '点击继续',
                  },
                  {
                    speaker: 'npc',
                    text: '等攒够材料完成升级强化，再去挑战第 5 关 Boss 就能顺利攻克啦！随时挑喜欢的关卡出发积攒资源吧！',
                    btnLabel: '知道了',
                  },
                ];

        const beat = stage5Beats[stage5DialogueBeat] || stage5Beats[0];
        const isLastBeat = stage5DialogueBeat >= stage5Beats.length - 1;
        const isPlayerBeat = beat.speaker === 'player';

        const handleAdvanceStage5Dialogue = () => {
          if (!isLastBeat) {
            soundFX.playClick();
            setStage5DialogueBeat((prev) => Math.min(2, prev + 1) as 0 | 1 | 2);
            return;
          }
          soundFX.playChestUnlock();
          if (stage5Phase === 'PRE_UPGRADE_DIALOGUE') {
            onStage5GuideAction?.('GUIDING_UPGRADES');
          } else if (stage5Phase === 'POST_UPGRADE_DIALOGUE') {
            onStage5GuideAction?.('READY_TO_CHALLENGE', { clearPending: true });
          } else {
            onStage5GuideAction?.('COMPLETED', { clearPending: true });
          }
        };

        const bannerLabel =
          stage5Phase === 'PRE_UPGRADE_DIALOGUE'
            ? `战后整备 · ${npcCfg.name} × ${heroCfg.name}`
            : stage5Phase === 'POST_UPGRADE_DIALOGUE'
              ? `强化达成 · ${npcCfg.name} × ${heroCfg.name}`
              : `工坊建议 · ${npcCfg.name}`;

        return (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-auto absolute inset-0 z-45 bg-slate-950/42 flex flex-col items-center justify-end px-3 pb-28"
          >
            <div className="mb-auto mt-16 px-3.5 py-1 rounded-full bg-[#3b1e0a]/90 border-2 border-amber-300/85 text-amber-200 text-[11px] font-extrabold shadow-lg animate-comic-bubble">
              {bannerLabel}
            </div>

            <div className="relative w-full max-w-[392px] flex flex-col gap-2 animate-comic-bubble">
              <div
                className={`flex items-end gap-2.5 ${
                  isPlayerBeat ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={`w-16 h-16 rounded-2xl border-[3px] border-[#3b1e0a] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.45)] overflow-hidden ${
                      isPlayerBeat
                        ? 'bg-gradient-to-b from-sky-200 to-cyan-300'
                        : 'bg-gradient-to-b from-[#fef3c7] to-[#fde68a]'
                    }`}
                  >
                    {isPlayerBeat ? (
                      <HeroClassHeadAvatar
                        classId={activeHeroClassId}
                        fallbackHeroId={fallbackWeaponId}
                        size={56}
                      />
                    ) : (
                      <NpcHeadAvatar npcId={stage5GuideNpcId} size={56} />
                    )}
                  </div>
                  <span
                    className={`mt-1 px-2 py-0.5 rounded-full border-[1.5px] border-[#3b1e0a] text-[10px] font-extrabold leading-none shadow whitespace-nowrap ${
                      isPlayerBeat
                        ? 'bg-sky-700 text-white'
                        : 'bg-[#3b1e0a] text-[#fde047]'
                    }`}
                  >
                    {isPlayerBeat ? heroCfg.name : npcCfg.name}
                  </span>
                </div>

                <div
                  onClick={handleAdvanceStage5Dialogue}
                  className={`relative flex-1 rounded-[22px] border-[3px] border-[#3b1e0a] p-3.5 shadow-[0_8px_22px_rgba(0,0,0,0.5)] cursor-pointer ${
                    isPlayerBeat
                      ? 'bg-[#e0f2fe] text-[#0c4a6e]'
                      : 'bg-[#fffbeb] text-[#3b1e0a]'
                  }`}
                >
                  <span
                    className={`absolute bottom-5 w-3.5 h-3.5 rotate-45 border-[#3b1e0a] ${
                      isPlayerBeat
                        ? '-right-2 bg-[#e0f2fe] border-t-[3px] border-r-[3px]'
                        : '-left-2 bg-[#fffbeb] border-b-[3px] border-l-[3px]'
                    }`}
                  />
                  <p className="relative text-[12.5px] font-extrabold leading-relaxed">
                    「{beat.text}」
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold opacity-60">
                      {stage5DialogueBeat + 1} / {stage5Beats.length}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceStage5Dialogue();
                      }}
                      className={`px-3.5 py-1.5 rounded-xl border-2 border-[#3b1e0a] font-display text-xs font-extrabold shadow-[0_2px_0_#3b1e0a] active:translate-y-0.5 transition cursor-pointer ${
                        isLastBeat
                          ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white text-stroke-sm ring-2 ring-amber-300 animate-pulse'
                          : 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#3b1e0a]'
                      }`}
                    >
                      {beat.btnLabel}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
