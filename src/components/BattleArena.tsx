import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, BarChart3, Heart, Home, Pause, Play, RotateCcw } from 'lucide-react';
import {
  GAME_IMAGES,
  HEROES,
  MAPS,
  MATERIAL_TIERS,
  MATERIAL_TIER_ORDER,
  NPCS,
  STAGES,
  getHeroActiveLoadout,
  getHeroAffixEffects,
  getHeroClassForDefaultWeapon,
  getHeroDefaultWeapon,
  getHeroMaxSlotCount,
  getStageMaterialDrops,
  getTutorialUiFlags,
  getWeaponDamageAtLevel,
  isDefaultHeroWeapon,
} from '../data/gameData';
import {
  BattleModifiers,
  HeroAffixEffects,
  HeroDamageStat,
  HeroId,
  MaterialTier,
  NpcId,
  PlayerSaveData,
  WeaponRarity,
} from '../types/game';
import { pickStageRescueNpc } from '../utils/idleSystem';
import { drawNpcCanvasIcon } from '../utils/npcCanvasIcon';
import { soundFX } from '../utils/sound';
import {
  getCachedBossWarningBanner,
  getCachedHeroIcon,
  getCachedSprite,
  isImageDecoded,
  loadBossWarningBanner,
  preloadAllSprites,
  SpriteKey,
} from '../utils/spriteLoader';
import { HeroAvatar, MaterialIcon, ResourceIcon, ShardIcon } from './HeroAvatar';
import { NpcAvatar } from './NpcAvatar';

interface BattleArenaProps {
  save: PlayerSaveData;
  mode: 'normal' | 'dungeon';
  onFinish: (result: {
    victory: boolean;
    globalStage: number;
    progressPct: number;
    coinsEarned: number;
    gemsEarned: number;
    kills: number;
    shardDrops?: Partial<Record<HeroId, number>>;
    materialDrops?: Partial<Record<MaterialTier, number>>;
    rescuedNpcs?: NpcId[];
    npcShardDrops?: Partial<Record<NpcId, number>>;
  }) => void;
  onNextStage: (nextStage: number) => void;
  onExitToLobby: () => void;
}

type ProjectileBehavior =
  | 'normal'
  | 'needle'
  | 'poop'
  | 'fireman'
  | 'pea'
  | 'sausage'
  | 'fan'
  | 'icicle'
  | 'icetea'
  | 'paperplane'
  | 'battery'
  | 'banana'
  | 'tianlong'
  | 'basketball'
  | 'monstereye'
  | 'trieye'
  | 'caishen'
  | 'sword'
  | 'icepalm'
  | 'wheel'
  | 'boomerang'
  | 'cleaver'
  | 'droplet'
  | 'droplet_mini'
  | 'fist'
  | 'capsule'
  | 'plug'
  | 'wanbing'
  | 'luckycat';

interface BulletEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  heroId: HeroId;
  pierceLeft: number;
  isCrit: boolean;
  hitIds: Set<number>;
  behavior: ProjectileBehavior;
  radius: number;
  spin: number;
  bouncesLeft?: number;
  returning?: boolean;
  traveled?: number;
  maxDist?: number;
  knockback?: number;
  slowSec?: number;
  slowMult?: number;
  burnDps?: number;
  burnSec?: number;
  coinDropChance?: number;
  chainCount?: number;
  splitCount?: number;
  age?: number;
  wavePhase?: number;
}

interface CudgelEntity {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  arrived: boolean;
  radius: number;
  damage: number;
  heroId: HeroId;
  life: number;
  tickTimer: number;
  spin: number;
}

interface TornadoEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  heroId: HeroId;
  life: number;
  maxLife: number;
  tickTimer: number;
  spin: number;
}

interface BeamEntity {
  x: number;
  y: number;
  range: number;
  halfAngle: number;
  life: number;
  maxLife: number;
  kind?: 'cone' | 'laser';
  width?: number;
}

interface PuddleEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  damage: number;
  heroId: HeroId;
  life: number;
  maxLife: number;
  tickTimer: number;
  kind?: 'acid' | 'poop' | 'icetea';
  slowMult?: number;
}

interface SlashEntity {
  kind: 'vine' | 'dragon' | 'battery';
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

interface LightningArc {
  points: { x: number; y: number }[];
  life: number;
  maxLife: number;
}

interface JudgementBeam {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface EnemyEntity {
  id: number;
  kind: 'puffer' | 'crab' | 'miniboss' | 'boss';
  species?: 'primary' | 'agile' | 'armored';
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  hitFlash: number;
  wobbleOffset: number;
  coinValue: number;
  age: number;
  nextActionAt: number;
  lane?: 0 | 1;
  vx?: number;
  targetX?: number;
  targetY?: number;
  stepDustTimer?: number;
  bossState?: 'patrol' | 'sieging' | 'returning';
  siegeElapsed?: number;
  siegeStrikesDone?: number;
  siegeAnchorY?: number;
  returnElapsed?: number;
  returnStartX?: number;
  returnStartY?: number;
  returnEndX?: number;
  returnEndY?: number;
  spawnAnimTimer?: number;
  spawnAnimDuration?: number;
  spawnOriginX?: number;
  spawnOriginY?: number;
  spawnLandX?: number;
  spawnLandY?: number;
  slowUntil?: number;
  slowMult?: number;
  burnUntil?: number;
  burnDps?: number;
  burnHeroId?: HeroId;
  // ===== 七日新鲜感：关卡机制状态 =====
  trait?: import('../types/game').MinionMechanic; // 该小怪携带的行为（mixed 时随机分配）
  shieldHp?: number; // 护盾值（举盾/钻地/分身用）
  isPhantom?: boolean; // 是否 Boss 分身
  isSplit?: boolean; // 是否分裂产物
  burrowUntil?: number; // 钻地免伤截止时间
  fuseUntil?: number; // 自爆引信截止时间
  traitAnnouncedAt?: number; // 行为提示节流
  isTotem?: boolean; // 回血图腾：固定位置，持续给 Boss 回血，须走位打掉
  isRusher?: boolean; // 分路冲锋怪：高速直冲防线，须左右走位拦截
  healPhase?: number; // 图腾/激光动画相位
  channelProgress?: number; // 图腾引导驱散进度 0..1
}

type CrateBuffType =
  | 'hero'
  | 'stream'
  | 'firerate'
  | 'damage'
  | 'pierce'
  | 'crit'
  | 'spread'
  | 'spread'
  | 'heal'
  | 'npc_rescue';

interface CrateEntity {
  id: number;
  lane: 0 | 1;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  speed: number;
  hitFlash: number;
  isGolden: boolean;
  isRescueCage?: boolean;
  rescueNpcId?: NpcId;
  rewardHero?: HeroId;
  rewardType: CrateBuffType;
  badgeLabel: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  scale: number;
}

interface DeathShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

interface DeathDebris {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  color: string;
  stroke: string;
  life: number;
  maxLife: number;
  shape: 'shard' | 'wheel' | 'bolt' | 'coin' | 'star';
  gravity: number;
  bounceY?: number;
}

interface EjectedHero {
  heroId: HeroId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  age: number;
}

interface EndingAnimState {
  type: 'boss_death' | 'player_death';
  elapsed: number;
  duration: number;
  modalTriggerAt: number;
  resultShown: boolean;
  bossX: number;
  bossY: number;
  bossRadius: number;
  bossIsMajor: boolean;
  beatIndex: number;
  shockwaves: DeathShockwave[];
  debris: DeathDebris[];
  ejectedHeroes: EjectedHero[];
  flashAlpha: number;
  flashColor: string;
  vignetteAlpha: number;
}

interface BossVillagerDustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
}

interface BossVillagerGroundRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
}

interface BossVillagerState {
  npcId: NpcId;
  phase: 'running' | 'casting' | 'trapped' | 'rescued';
  x: number;
  y: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  facingDir: 1 | -1;
  moveSpeed: number;
  stepPhase: number;
  age: number;
  spellProgress: number;
  slamProgress: number;
  dustTimer: number;
  shatterProgress: number;
  rescueGranted: boolean;
  scriptedLossTriggered?: boolean;
  dustPuffs: BossVillagerDustPuff[];
  groundRings: BossVillagerGroundRing[];
}

// ===== 七日新鲜感：机制辅助函数（H5 与微信端保持同一套规则）=====
type TraitLike = import('../types/game').MinionMechanic;

// 根据地图机制给一只小怪分配行为。mixed 地图随机轮换；教学地图返回 undefined。
function pickMinionTrait(mech: import('../types/game').MapMechanic | undefined): TraitLike | undefined {
  if (!mech) return undefined;
  switch (mech.minionMechanic) {
    case 'exploder':
    case 'burrower':
    case 'splitter':
    case 'armor':
      return mech.minionMechanic;
    case 'mixed': {
      const pool: TraitLike[] = ['exploder', 'burrower', 'splitter', 'armor'];
      return pool[Math.floor(Math.random() * pool.length)];
    }
    default:
      return undefined;
  }
}

// 举盾小怪的护盾值（按血量比例），穿透火力可无视
function traitShieldHp(trait: TraitLike | undefined, maxHp: number): number | undefined {
  return trait === 'armor' ? Math.round(maxHp * 1.2) : undefined;
}

// 关卡修饰系数：让每张地图的小怪节奏不同（教学地图 1 全为 none）
function stageModifiers(mech: import('../types/game').MapMechanic | undefined) {
  const m = mech?.stageModifier;
  return {
    speed: m === 'swift' ? 1.25 : 1,
    hp: m === 'armored' ? 1.3 : 1,
    count: m === 'swarm' ? 1.35 : m === 'elite' ? 1.15 : 1,
    bossLead: m === 'bossrush' ? 6 : 0, // Boss 提前登场秒数
  };
}

const LOGICAL_W = 420;
const LOGICAL_H = 780;
const ROAD_LEFT = 46;
const ROAD_RIGHT = 374;
const DIVIDER_HALF = 11;
const LEFT_LANE_CENTER = ROAD_LEFT + (LOGICAL_W / 2 - DIVIDER_HALF - ROAD_LEFT) / 2;
const RIGHT_LANE_CENTER = LOGICAL_W / 2 + DIVIDER_HALF + (ROAD_RIGHT - (LOGICAL_W / 2 + DIVIDER_HALF)) / 2;
const VEHICLE_Y = 656;
const HERO_DRAW_SIZE = 69;
const BARRICADE_Y = 618;

type SolidObstacleBox = {
  x: number;
  y: number;
  halfW: number;
  halfH: number;
};

function getBossVillagerSolidObstacle(bv: BossVillagerState | null): SolidObstacleBox | null {
  if (!bv || bv.phase === 'running' || bv.phase === 'rescued') return null;
  // 用木笼最终落点作为固定碰撞盒，避免 casting 阶段插值导致宝箱被反复吸附而抖动
  return { x: bv.targetX, y: bv.targetY, halfW: 42, halfH: 42 };
}

function separateCrates(crates: CrateEntity[]) {
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (let i = 0; i < crates.length; i++) {
      for (let j = i + 1; j < crates.length; j++) {
        const a = crates[i];
        const b = crates[j];
        if (Math.abs(a.x - b.x) >= (a.w + b.w) * 0.5 - 4) continue;

        const minGap = (a.h + b.h) * 0.5 + 2;
        const dy = b.y - a.y;
        if (Math.abs(dy) >= minGap) continue;

        // 只把后方（更靠上）的宝箱往上推，前方宝箱保持被牢笼/前车挡住的位置
        if (dy >= 0) {
          a.y = b.y - minGap;
        } else {
          b.y = a.y - minGap;
        }
        changed = true;
      }
    }
    if (!changed) break;
  }
}

function pushEnemyOutOfSolidObstacle(
  e: EnemyEntity,
  box: SolidObstacleBox,
  laneMin: number,
  laneMax: number,
  slowFactor: number,
  dt: number
) {
  const top = box.y - box.halfH;
  const bot = box.y + box.halfH;

  // 与宝箱一致的提前侧移，让小怪能自然绕过木笼而不是直接穿过
  if (
    e.y < bot &&
    top - e.y < e.radius + 52 &&
    Math.abs(e.x - box.x) < box.halfW + e.radius + 8
  ) {
    const leftRoom = box.x - box.halfW - e.radius - 2 >= laneMin;
    const rightRoom = box.x + box.halfW + e.radius + 2 <= laneMax;
    let dir = e.x < box.x ? -1 : 1;
    if (dir === -1 && !leftRoom && rightRoom) dir = 1;
    if (dir === 1 && !rightRoom && leftRoom) dir = -1;
    e.x += dir * 95 * slowFactor * dt;
  }

  // 硬碰撞兜底：即使来不及侧移，也不能穿进木笼
  const closestX = Math.max(box.x - box.halfW, Math.min(box.x + box.halfW, e.x));
  const closestY = Math.max(top, Math.min(bot, e.y));
  const dx = e.x - closestX;
  const dy = e.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq < e.radius * e.radius) {
    const dist = Math.sqrt(distSq);
    if (dist < 0.001) {
      e.y = top - e.radius;
    } else {
      const overlap = e.radius - dist;
      e.x += (dx / dist) * overlap;
      e.y += (dy / dist) * overlap;
    }
  }
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  save,
  mode,
  onFinish,
  onNextStage,
  onExitToLobby,
}) => {
  const [lockedStageNum] = useState(save.selectedStage);
  const stage = STAGES.find((s) => s.globalStage === lockedStageNum) || STAGES[0];
  const mapCfg = MAPS.find((m) => m.id === stage.mapId) || MAPS[0];

  const [maxBarricadeHp] = useState(() => {
    const hid = save.activeHeroClass || 'gun';
    const hLv = save.heroCharacterLevels?.[hid] || 1;
    const hBt = save.heroCharacterBreakthroughs?.[hid] || 0;
    return 1000 + getHeroAffixEffects(hid, hLv, hBt).maxHpBonus;
  });
  const saveRef = useRef(save);
  saveRef.current = save;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const didInitRef = useRef(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const initialBgReady = isImageDecoded(mapCfg.battleBg);
  const bgReadyRef = useRef<boolean>(initialBgReady);
  const [bgReady, setBgReady] = useState(initialBgReady);
  const [paused, setPaused] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [barricadeHp, setBarricadeHp] = useState(maxBarricadeHp);
  const [progressPct, setProgressPct] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [equippedLoadout, setEquippedLoadout] = useState<HeroId[]>(() =>
    getHeroActiveLoadout(save)
  );
  const [overdriveSec, setOverdriveSec] = useState(0);
  const [liveDps, setLiveDps] = useState(0);
  const [damageStats, setDamageStats] = useState<HeroDamageStat[]>([]);
  const [bossWarningActive, setBossWarningActive] = useState(false);
  const [bossWarningUrl, setBossWarningUrl] = useState<string | null>(() =>
    getCachedBossWarningBanner()
  );
  const [bannerNotice, setBannerNotice] = useState<string | null>(
    mode === 'dungeon'
      ? `首领悬赏试炼 · ${stage.bossName}`
      : `第 ${stage.globalStage} 关 (${stage.mapId}-${stage.stageInMap}) · ${
          stage.isMajorBoss ? '大Boss决战' : '前哨突围'
        }`
  );
  const [endResult, setEndResult] = useState<{
    victory: boolean;
    globalStage: number;
    progressPct: number;
    coinsEarned: number;
    gemsEarned: number;
    kills: number;
    shardDrops?: Partial<Record<HeroId, number>>;
    materialDrops?: Partial<Record<MaterialTier, number>>;
    rescuedNpcs?: NpcId[];
    npcShardDrops?: Partial<Record<NpcId, number>>;
  } | null>(null);

  const simRef = useRef<{
    vehicleX: number;
    targetX: number;
    keys: { left: boolean; right: boolean };
    barricadeHp: number;
    maxBarricadeHp: number;
    elapsed: number;
    battleActiveSec: number;
    totalDuration: number;
    bossWarningShown: boolean;
    bossWarningUntil: number;
    bossSpawnAt: number;
    bossSpawned: boolean;
    bossDefeated: boolean;
    kills: number;
    coins: number;
    overdriveUntil: number;
    muzzleFlash: number;
    screenShake: number;
    squad: HeroId[];
    equippedLoadout: HeroId[];
    affixFx: HeroAffixEffects;
    heroLastFire: Record<string, number>;
    heroDamage: Partial<Record<HeroId, number>>;
    lastSampledHeroDamage: Partial<Record<HeroId, number>>;
    dpsSamples: { t: number; total: number; perHero: Partial<Record<HeroId, number>> }[];
    heroKills: Partial<Record<HeroId, number>>;
    modifiers: BattleModifiers;
    bullets: BulletEntity[];
    cudgels: CudgelEntity[];
    tornados: TornadoEntity[];
    beams: BeamEntity[];
    puddles: PuddleEntity[];
    slashes: SlashEntity[];
    lightningArcs: LightningArc[];
    judgements: JudgementBeam[];
    enemies: EnemyEntity[];
    crates: CrateEntity[];
    particles: Particle[];
    floaters: FloatingText[];
    nextId: number;
    waveTimer: number;
    bossSummonTimer: number;
    crateTimer: number;
    rescueSpawnedCount: number;
    spawnedRescueNpcs: NpcId[];
    rescuedNpcs: NpcId[];
    npcShardDrops: Partial<Record<NpcId, number>>;
    paused: boolean;
    ended: boolean;
    endingAnim: EndingAnimState | null;
    bossVillager: BossVillagerState | null;
    scriptedLossPhase: number;
    scriptedLossTimer: number;
    scriptedLossSlamIndex: number;
    scriptedLossImmuneHintAt: number;
    // ===== 七日新鲜感：机制运行时状态 =====
    mech: {
      bossShieldHp: number; // Boss 护盾剩余（shield/gauntlet）
      bossShieldMax: number;
      shieldSkillTimer: number; // 下次展开护盾倒计时
      reflectUntil: number; // 弹反窗口截止（毫秒时间戳）
      reflectTimer: number; // 下次弹反倒计时
      phantomAlive: boolean; // 真身是否受分身庇护
      gauntletPhase: number; // 车轮战当前阶段 0/1/2/3
      lastPhaseAnnouncedAt: number;
      modifierAnnounced: boolean;
      // ===== 第6关走位样板：绑定战车 x 的三大威胁 =====
      laserPhase: 'idle' | 'warn' | 'fire'; // 激光：蓄力预警→扫射
      laserTimer: number; // 当前阶段剩余时间
      laserX: number; // 锁定的战车 x（预警时确定，玩家须走开）
      laserCycle: number; // 距下次激光的倒计时
      rushCycle: number; // 距下次分路冲锋的倒计时
      totemId: number; // 当前回血图腾 id（-1 表示无）
      totemTimer: number; // 距下次召唤图腾的倒计时
    };
  } | null>(null);

  const initSimulation = useCallback(() => {
    const curSave = saveRef.current;
    const activeHeroId = curSave.activeHeroClass || 'gun';
    const heroLv = curSave.heroCharacterLevels?.[activeHeroId] || 1;
    const heroBt = curSave.heroCharacterBreakthroughs?.[activeHeroId] || 0;
    const affixFx = getHeroAffixEffects(activeHeroId, heroLv, heroBt);
    const defaultWeapon = getHeroDefaultWeapon(activeHeroId);
    const loadout = getHeroActiveLoadout(curSave);
    const squad: HeroId[] = [defaultWeapon, ...loadout.filter((id) => id !== defaultWeapon)];
    const isStage3LossTutorial =
      stage.globalStage === 3 && curSave.tutorialStep === 'STAGE_3_LOSS';
    const duration = Math.max(
      20,
      (mode === 'dungeon' ? 62 : isStage3LossTutorial ? 13 : stage.durationSec) -
        stageModifiers(stage.mechanic).bossLead
    );

    const initialModifiers: BattleModifiers = {
      damageMult: affixFx.damageMult,
      fireRateMult: affixFx.fireRateMult,
      extraStreams: affixFx.extraStreamsBonus,
      pierceCount: affixFx.pierceBonus,
      critChance: 0.08 + affixFx.critChanceBonus,
      critDamageMult: 1.75 + affixFx.critDamageBonus,
      crateDamageMult: affixFx.crateDamageMult,
      spreadShot: false,
    };

    const initDmg: Partial<Record<HeroId, number>> = {};
    const initKills: Partial<Record<HeroId, number>> = {};
    squad.forEach((wid) => {
      initDmg[wid] = 0;
      initKills[wid] = 0;
    });

    simRef.current = {
      vehicleX: LOGICAL_W / 2,
      targetX: LOGICAL_W / 2,
      keys: { left: false, right: false },
      barricadeHp: maxBarricadeHp,
      maxBarricadeHp,
      elapsed: 0,
      battleActiveSec: 0,
      totalDuration: duration,
      bossWarningShown: false,
      bossWarningUntil: 0,
      bossSpawnAt: 0,
      bossSpawned: false,
      bossDefeated: false,
      kills: 0,
      coins: 0,
      overdriveUntil: 0,
      muzzleFlash: 0,
      screenShake: 0,
      squad,
      equippedLoadout: loadout,
      affixFx,
      heroLastFire: {},
      heroDamage: { ...initDmg },
      lastSampledHeroDamage: { ...initDmg },
      dpsSamples: [],
      heroKills: initKills,
      modifiers: initialModifiers,
      bullets: [],
      cudgels: [],
      tornados: [],
      beams: [],
      puddles: [],
      slashes: [],
      lightningArcs: [],
      judgements: [],
      enemies: [],
      crates: [],
      particles: [],
      floaters: [],
      nextId: 1,
      waveTimer: 0.5,
      bossSummonTimer: 4.5,
      crateTimer: 1.0,
      rescueSpawnedCount: 0,
      spawnedRescueNpcs: [],
      rescuedNpcs: [],
      npcShardDrops: {},
      paused: false,
      ended: false,
      endingAnim: null,
      bossVillager: null,
      scriptedLossPhase: 0,
      scriptedLossTimer: 0,
      scriptedLossSlamIndex: 0,
      scriptedLossImmuneHintAt: 0,
      mech: {
        bossShieldHp: 0,
        bossShieldMax: 0,
        shieldSkillTimer: 9,
        reflectUntil: 0,
        reflectTimer: 7,
        phantomAlive: false,
        gauntletPhase: 0,
        lastPhaseAnnouncedAt: 0,
        modifierAnnounced: false,
        laserPhase: 'idle',
        laserTimer: 0,
        laserX: LOGICAL_W / 2,
        laserCycle: 6.5,
        rushCycle: 5.0,
        totemId: -1,
        totemTimer: 3.0,
      },
    };

    const s = simRef.current;
    const leftCenter = LEFT_LANE_CENTER;
    const rightCenter = RIGHT_LANE_CENTER;
    const sm = stageModifiers(stage.mechanic);

    // Opening monster formation mixing primary and agile biome species
    const openRows = stage.globalStage <= 2 ? 2 : 3;
    for (let row = 0; row < openRows; row++) {
      for (let col = 0; col < 3; col++) {
        const species: 'primary' | 'agile' = row === 0 && col !== 1 ? 'agile' : 'primary';
        const openTrait = stage.globalStage >= 4 ? pickMinionTrait(stage.mechanic) : undefined;
        const openMaxHp = Math.round((species === 'agile' ? 38 : 44) * stage.mobHpMult * sm.hp);
        s.enemies.push({
          id: s.nextId++,
          kind: 'puffer',
          species,
          lane: 0,
          x: leftCenter + (col - 1) * 42,
          y: 36 + row * 40,
          radius: 17,
          hp: openMaxHp,
          maxHp: openMaxHp,
          speed: (species === 'agile' ? 42 : 36) * stage.mobSpeedMult * sm.speed,
          hitFlash: 0,
          wobbleOffset: row * 0.7 + col * 0.5,
          coinValue: 4,
          age: 0,
          nextActionAt: 0,
          vx: 0,
          stepDustTimer: 0.25 + (row + col) * 0.14,
          trait: openTrait,
          shieldHp: traitShieldHp(openTrait, openMaxHp),
        });
      }
    }

    // Opening tactical crates on right lane
    s.crates.push({
      id: s.nextId++,
      lane: 1,
      x: rightCenter,
      y: 255,
      w: 68,
      h: 46,
      hp: Math.round(160 * stage.crateHpMult),
      maxHp: Math.round(160 * stage.crateHpMult),
      speed: 24,
      hitFlash: 0,
      isGolden: false,
      rewardType: 'stream',
      badgeLabel: '弹道+1',
    });

    s.crates.push({
      id: s.nextId++,
      lane: 1,
      x: rightCenter,
      y: 145,
      w: 68,
      h: 46,
      hp: Math.round(170 * stage.crateHpMult),
      maxHp: Math.round(170 * stage.crateHpMult),
      speed: 24,
      hitFlash: 0,
      isGolden: false,
      rewardType: 'damage',
      badgeLabel: '火力+12%',
    });

    setBarricadeHp(maxBarricadeHp);
    setProgressPct(0);
    setCoinsEarned(0);
    setEquippedLoadout(loadout);
    setOverdriveSec(0);
    setLiveDps(0);
    setBossWarningActive(false);
    setEndResult(null);
    setPaused(false);
  }, [maxBarricadeHp, mode, stage]);

  useEffect(() => {
    preloadAllSprites();
    loadBossWarningBanner().then((url) => {
      if (url) setBossWarningUrl(url);
    });
    if (!didInitRef.current) {
      didInitRef.current = true;
      initSimulation();
    }
  }, [initSimulation]);

  useEffect(() => {
    const img = bgImgRef.current;
    if (isImageDecoded(mapCfg.battleBg) || (img && img.complete && img.naturalWidth > 0)) {
      bgReadyRef.current = true;
      setBgReady(true);
    } else {
      bgReadyRef.current = false;
      setBgReady(false);
    }
  }, [mapCfg.battleBg]);

  useEffect(() => {
    if (!bannerNotice) return;
    const t = setTimeout(() => setBannerNotice(null), 2400);
    return () => clearTimeout(t);
  }, [bannerNotice]);

  useEffect(() => {
    if (simRef.current) {
      simRef.current.paused =
        paused || (endResult !== null && !simRef.current.endingAnim);
    }
    soundFX.setBgmDucked(paused || endResult !== null);
  }, [paused, endResult]);

  useEffect(() => {
    return () => {
      soundFX.setBgmDucked(false);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!simRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        simRef.current.keys.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        simRef.current.keys.right = true;
      }
      if (e.key === 'Escape') {
        setPaused((p) => !p);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (!simRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        simRef.current.keys.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        simRef.current.keys.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudTick = 0;

    const addFloatingText = (
      s: NonNullable<typeof simRef.current>,
      x: number,
      y: number,
      text: string,
      color: string,
      scale = 1
    ) => {
      if (s.floaters.length > 36) s.floaters.shift();
      s.floaters.push({ x, y, text, color, life: 0.72, scale });
    };

    const spawnParticles = (
      s: NonNullable<typeof simRef.current>,
      x: number,
      y: number,
      color: string,
      count = 8
    ) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 130;
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 3 + Math.random() * 3.5,
        });
      }
    };

    const finishBattle = (s: NonNullable<typeof simRef.current>, victory: boolean) => {
      if (s.ended) return;
      const pct = victory
        ? 100
        : Math.min(99, Math.round((s.elapsed / s.totalDuration) * 100));
      const curSave = saveRef.current;
      const luckyCatBonus = s.squad.includes('luckycat') ? 1.2 : 1;
      const lootMult = luckyCatBonus * s.affixFx.lootMult;
      const baseWinCoins = Math.round(stage.rewardCoins * (mode === 'dungeon' ? 1.6 : 1));
      const totalCoins = Math.round(
        (victory ? s.coins + baseWinCoins : Math.round(s.coins * 0.65)) * lootMult
      );
      const gems = victory
        ? Math.round(stage.rewardGems * (mode === 'dungeon' ? 1.4 : 1))
        : 0;

      const shardDrops: Partial<Record<HeroId, number>> = {};
      if (victory) {
        const dropCount = (mode === 'dungeon' ? 5 : 3) + stage.mapId;
        const equippableOwned = curSave.unlockedHeroes.filter((id) => !isDefaultHeroWeapon(id));
        const pool =
          equippableOwned.length > 0
            ? equippableOwned
            : (['flashlight', 'sausage', 'wukong', 'pea'] as HeroId[]);
        for (let i = 0; i < dropCount; i++) {
          const pick = pool[Math.floor(Math.random() * pool.length)];
          shardDrops[pick] = (shardDrops[pick] || 0) + 1;
        }
      }

      const rawMaterialDrops = getStageMaterialDrops(
        stage.globalStage,
        mode === 'dungeon' ? 'boss_dungeon' : 'campaign',
        victory
      );
      const materialDrops: Partial<Record<MaterialTier, number>> = {};
      (Object.entries(rawMaterialDrops) as [MaterialTier, number][]).forEach(([t, amt]) => {
        if (amt > 0) {
          materialDrops[t] = Math.max(1, Math.round(amt * s.affixFx.lootMult));
        }
      });

      if (victory) soundFX.playVictory();
      else soundFX.playDefeat();

      const summary = {
        victory,
        globalStage: stage.globalStage,
        progressPct: pct,
        coinsEarned: totalCoins,
        gemsEarned: gems,
        kills: s.kills,
        shardDrops: victory ? shardDrops : undefined,
        materialDrops,
        rescuedNpcs: s.rescuedNpcs.length > 0 ? [...s.rescuedNpcs] : undefined,
        npcShardDrops:
          Object.keys(s.npcShardDrops).length > 0 ? { ...s.npcShardDrops } : undefined,
      };
      setEndResult(summary);
      onFinishRef.current(summary);
    };

    const startBossDeathAnimation = (
      s: NonNullable<typeof simRef.current>,
      boss: EnemyEntity
    ) => {
      if (s.endingAnim || s.ended) return;
      s.bossDefeated = true;
      s.screenShake = 14;
      soundFX.playExplosion(false);

      // Blow away remaining regular mobs into pop particles
      for (const mob of s.enemies) {
        if (mob.id !== boss.id) {
          spawnParticles(s, mob.x, mob.y, '#fde047', 6);
        }
      }
      s.enemies = [];
      s.bullets = [];

      const debris: DeathDebris[] = [];
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.3;
        const spd = 90 + Math.random() * 140;
        debris.push({
          x: boss.x,
          y: boss.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 12,
          size: 6 + Math.random() * 5,
          color: i % 2 === 0 ? '#fde047' : '#fb7185',
          stroke: '#0f172a',
          life: 1.4,
          maxLife: 1.4,
          shape: 'shard',
          gravity: 260,
        });
      }

      s.endingAnim = {
        type: 'boss_death',
        elapsed: 0,
        duration: 5.2,
        modalTriggerAt: 4.85,
        resultShown: false,
        bossX: boss.x,
        bossY: boss.y,
        bossRadius: boss.radius,
        bossIsMajor: boss.kind === 'boss',
        beatIndex: 0,
        shockwaves: [
          {
            x: boss.x,
            y: boss.y,
            radius: 12,
            maxRadius: 150,
            life: 0.45,
            maxLife: 0.45,
            color: '#fde047',
            lineWidth: 6,
          },
        ],
        debris,
        ejectedHeroes: [],
        flashAlpha: 0.72,
        flashColor: '#fffbeb',
        vignetteAlpha: 0,
      };
    };

    const startPlayerDeathAnimation = (s: NonNullable<typeof simRef.current>) => {
      if (s.endingAnim || s.ended) return;
      s.barricadeHp = 0;
      setBarricadeHp(0);
      s.screenShake = 16;
      s.bullets = [];
      soundFX.playExplosion(true);

      const debris: DeathDebris[] = [];
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI * (0.1 + Math.random() * 0.8);
        const spd = 80 + Math.random() * 170;
        debris.push({
          x: s.vehicleX + (Math.random() - 0.5) * 50,
          y: BARRICADE_Y + Math.random() * 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
          size: 5 + Math.random() * 5,
          color: i % 2 === 0 ? '#94a3b8' : '#b45309',
          stroke: '#0f172a',
          life: 1.8,
          maxLife: 1.8,
          shape: i % 3 === 0 ? 'bolt' : 'shard',
          gravity: 340,
          bounceY: VEHICLE_Y + 34,
        });
      }

      s.endingAnim = {
        type: 'player_death',
        elapsed: 0,
        duration: 3.0,
        modalTriggerAt: 3.0,
        resultShown: false,
        bossX: LOGICAL_W / 2,
        bossY: 160,
        bossRadius: 48,
        bossIsMajor: false,
        beatIndex: 0,
        shockwaves: [
          {
            x: s.vehicleX,
            y: BARRICADE_Y,
            radius: 14,
            maxRadius: 175,
            life: 0.5,
            maxLife: 0.5,
            color: '#ef4444',
            lineWidth: 6,
          },
        ],
        debris,
        ejectedHeroes: [],
        flashAlpha: 0.62,
        flashColor: '#ef4444',
        vignetteAlpha: 0.15,
      };
    };

    const updateEndingAnimation = (
      s: NonNullable<typeof simRef.current>,
      dt: number
    ) => {
      const anim = s.endingAnim;
      if (!anim) return;

      anim.elapsed += dt;
      if (s.screenShake > 0) s.screenShake = Math.max(0, s.screenShake - dt * 22);
      if (anim.flashAlpha > 0) anim.flashAlpha = Math.max(0, anim.flashAlpha - dt * 1.9);

      // Update lingering effects
      s.particles = s.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });
      s.floaters = s.floaters.filter((f) => {
        f.y -= 34 * dt;
        f.life -= dt;
        return f.life > 0;
      });
      anim.shockwaves = anim.shockwaves.filter((sw) => {
        sw.life -= dt;
        const progress = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.radius = 10 + (sw.maxRadius - 10) * (1 - Math.pow(1 - progress, 2.2));
        return sw.life > 0;
      });
      anim.debris = anim.debris.filter((d) => {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += d.gravity * dt;
        d.rot += d.vRot * dt;
        if (d.bounceY && d.y > d.bounceY && d.vy > 0) {
          d.y = d.bounceY;
          d.vy = -d.vy * 0.42;
          d.vx *= 0.78;
        }
        d.life -= dt;
        return d.life > 0;
      });
      for (const eh of anim.ejectedHeroes) {
        eh.age += dt;
        eh.x += eh.vx * dt;
        eh.y += eh.vy * dt;
        // Parachute opens after 0.35s, slowing descent smoothly
        if (eh.age < 0.35) {
          eh.vy += 460 * dt;
        } else {
          eh.vy = Math.min(48, eh.vy + 140 * dt);
          eh.vx *= Math.pow(0.25, dt);
          eh.x += Math.sin(eh.age * 5.5) * 26 * dt;
        }
        eh.rot = Math.sin(eh.age * 5) * 0.22;
      }

      if (anim.type === 'boss_death') {
        const t = anim.elapsed;
        // Gently center the Boss during Acts 1-2 for full showcase framing
        if (t < 2.85) {
          anim.bossX += (LOGICAL_W / 2 - anim.bossX) * Math.min(1, dt * 3.2);
          anim.bossY += (205 - anim.bossY) * Math.min(1, dt * 3.2);
        }
        anim.vignetteAlpha =
          t < 3.12
            ? Math.min(0.58, t * 0.32)
            : Math.max(0, 0.58 * (1 - (t - 3.12) / 1.2));

        // Staggered internal chain explosions (Beats 1..7)
        const beatTimes = [0.42, 0.82, 1.22, 1.62, 1.98, 2.34, 2.66];
        while (anim.beatIndex < beatTimes.length && t >= beatTimes[anim.beatIndex]) {
          const bIdx = anim.beatIndex++;
          const ang = bIdx * 2.25 + 0.4;
          const dist = anim.bossRadius * (0.28 + (bIdx % 3) * 0.22);
          const bx = anim.bossX + Math.cos(ang) * dist;
          const by = anim.bossY + Math.sin(ang) * dist;
          const ringColors = ['#fde047', '#fb7185', '#38bdf8', '#f97316'];
          const col = ringColors[bIdx % ringColors.length];

          soundFX.playExplosion(bIdx >= 4);
          s.screenShake = Math.max(s.screenShake, 7 + bIdx * 1.1);
          spawnParticles(s, bx, by, col, 14);
          anim.shockwaves.push({
            x: bx,
            y: by,
            radius: 8,
            maxRadius: 72 + bIdx * 8,
            life: 0.38,
            maxLife: 0.38,
            color: col,
            lineWidth: 4.5,
          });
          for (let k = 0; k < 6; k++) {
            const sa = Math.random() * Math.PI * 2;
            const ss = 95 + Math.random() * 145;
            anim.debris.push({
              x: bx,
              y: by,
              vx: Math.cos(sa) * ss,
              vy: Math.sin(sa) * ss - 35,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 14,
              size: 5 + Math.random() * 4.5,
              color: k % 2 === 0 ? '#fde047' : col,
              stroke: '#0f172a',
              life: 1.1,
              maxLife: 1.1,
              shape: k % 3 === 0 ? 'star' : 'shard',
              gravity: 220,
            });
          }
        }

        // Beat 8 (2.85s): Core Implosion inward pulse
        if (anim.beatIndex === 7 && t >= 2.85) {
          anim.beatIndex = 8;
          soundFX.playGateBuff();
          anim.shockwaves.push({
            x: anim.bossX,
            y: anim.bossY,
            radius: 10,
            maxRadius: 95,
            life: 0.26,
            maxLife: 0.26,
            color: '#e0f2fe',
            lineWidth: 5,
          });
        }

        // Beat 9 (3.12s): Supernova Detonation + Coin/Star Shower
        if (anim.beatIndex === 8 && t >= 3.12) {
          anim.beatIndex = 9;
          soundFX.playBossShatter();
          s.screenShake = 20;
          anim.flashAlpha = 0.92;
          anim.flashColor = '#ffffff';
          spawnParticles(s, anim.bossX, anim.bossY, '#fde047', 40);
          spawnParticles(s, anim.bossX, anim.bossY, '#f97316', 24);

          const superRings = [
            { maxRadius: 260, life: 0.72, color: '#ffffff', lineWidth: 9 },
            { maxRadius: 210, life: 0.62, color: '#fde047', lineWidth: 7 },
            { maxRadius: 150, life: 0.5, color: '#f97316', lineWidth: 5 },
          ];
          for (const sr of superRings) {
            anim.shockwaves.push({
              x: anim.bossX,
              y: anim.bossY,
              radius: 14,
              maxRadius: sr.maxRadius,
              life: sr.life,
              maxLife: sr.life,
              color: sr.color,
              lineWidth: sr.lineWidth,
            });
          }

          for (let i = 0; i < 32; i++) {
            const ang = -Math.PI + Math.random() * Math.PI * 2;
            const spd = 80 + Math.random() * 210;
            const isCoin = i < 18;
            anim.debris.push({
              x: anim.bossX + (Math.random() - 0.5) * 28,
              y: anim.bossY + (Math.random() - 0.5) * 28,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 110,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 12,
              size: isCoin ? 8 : 6 + Math.random() * 4,
              color: isCoin ? '#facc15' : i % 2 === 0 ? '#fde047' : '#38bdf8',
              stroke: '#0f172a',
              life: 2.2,
              maxLife: 2.2,
              shape: isCoin ? 'coin' : 'star',
              gravity: 250,
              bounceY: VEHICLE_Y + 32,
            });
          }
        }

        // Beat 10 (3.85s): Chariot celebratory starburst
        if (anim.beatIndex === 9 && t >= 3.85) {
          anim.beatIndex = 10;
          soundFX.playChestUnlock();
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y - 12,
            radius: 10,
            maxRadius: 120,
            life: 0.55,
            maxLife: 0.55,
            color: '#4ade80',
            lineWidth: 4,
          });
          for (let i = 0; i < 16; i++) {
            const ang = -Math.PI * (0.15 + Math.random() * 0.7);
            const spd = 120 + Math.random() * 140;
            anim.debris.push({
              x: s.vehicleX + (Math.random() - 0.5) * 32,
              y: VEHICLE_Y - 24,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 10,
              size: 6.5,
              color: i % 2 === 0 ? '#fde047' : '#4ade80',
              stroke: '#0f172a',
              life: 1.6,
              maxLife: 1.6,
              shape: 'star',
              gravity: 220,
            });
          }
        }

        // Beat 8.5 (2.95s): Break purple Boss magic seal & celebrate rescued villager
        if (t >= 2.95 && s.bossVillager && s.bossVillager.phase !== 'rescued') {
          const bv = s.bossVillager;
          bv.phase = 'rescued';
          bv.shatterProgress = 0;
          soundFX.playChestUnlock();
          spawnParticles(s, bv.x, bv.y, '#4ade80', 22);
          spawnParticles(s, bv.x, bv.y, '#fbbf24', 16);
          anim.shockwaves.push({
            x: bv.x,
            y: bv.y,
            radius: 10,
            maxRadius: 96,
            life: 0.45,
            maxLife: 0.45,
            color: '#4ade80',
            lineWidth: 4.5,
          });
          if (!bv.rescueGranted) {
            bv.rescueGranted = true;
            const npcId = bv.npcId;
            const npcCfg = NPCS[npcId];
            const alreadyOwned =
              (saveRef.current.unlockedNpcs || []).includes(npcId) ||
              s.rescuedNpcs.includes(npcId);
            if (!alreadyOwned) {
              s.rescuedNpcs.push(npcId);
              s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + 100);
              addFloatingText(
                s,
                bv.x,
                bv.y - 38,
                `成功营救 ${npcCfg?.name || '村民'}！`,
                '#4ade80',
                1.3
              );
            } else {
              const shardGain = stage.isMajorBoss ? 3 : 2;
              s.npcShardDrops[npcId] = (s.npcShardDrops[npcId] || 0) + shardGain;
              addFloatingText(
                s,
                bv.x,
                bv.y - 38,
                `${npcCfg?.name || '村民'} 碎片 +${shardGain}！`,
                '#38bdf8',
                1.2
              );
            }
          }
        }
        if (s.bossVillager && s.bossVillager.phase === 'rescued') {
          s.bossVillager.shatterProgress = Math.min(1, s.bossVillager.shatterProgress + dt * 2.1);
        }

        if (t >= anim.modalTriggerAt && !anim.resultShown) {
          anim.resultShown = true;
          finishBattle(s, true);
        }
        if (t >= anim.duration) {
          s.ended = true;
        }
      } else {
        // Player Death Choreography (3.0s)
        const t = anim.elapsed;
        anim.vignetteAlpha = Math.min(0.68, 0.18 + (t / 2.2) * 0.5);

        // Continuous rising smoke & sputtering engine sparks
        if (Math.random() < 0.55) {
          s.particles.push({
            x: s.vehicleX + (Math.random() - 0.5) * 44,
            y: VEHICLE_Y - 8 + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 28,
            vy: -35 - Math.random() * 48,
            life: 0.65 + Math.random() * 0.35,
            maxLife: 1.0,
            color: Math.random() < 0.6 ? '#475569' : '#1e293b',
            size: 6 + Math.random() * 6,
          });
        }
        if (t < 2.2 && Math.random() < 0.38) {
          s.particles.push({
            x: s.vehicleX + (Math.random() - 0.5) * 48,
            y: VEHICLE_Y + (Math.random() - 0.5) * 16,
            vx: (Math.random() - 0.5) * 120,
            vy: -50 - Math.random() * 90,
            life: 0.32,
            maxLife: 0.32,
            color: Math.random() < 0.5 ? '#fb923c' : '#38bdf8',
            size: 2.8 + Math.random() * 2.2,
          });
        }

        // Beat 1 (0.55s): Wheel & side armor blowout
        if (anim.beatIndex === 0 && t >= 0.55) {
          anim.beatIndex = 1;
          soundFX.playExplosion(false);
          s.screenShake = 13;
          spawnParticles(s, s.vehicleX - 32, VEHICLE_Y + 8, '#f97316', 16);
          spawnParticles(s, s.vehicleX + 32, VEHICLE_Y + 8, '#38bdf8', 12);
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y + 6,
            radius: 12,
            maxRadius: 110,
            life: 0.4,
            maxLife: 0.4,
            color: '#fb923c',
            lineWidth: 5,
          });
          [-1, 1].forEach((dir) => {
            anim.debris.push({
              x: s.vehicleX + dir * 36,
              y: VEHICLE_Y - 10,
              vx: dir * (120 + Math.random() * 65),
              vy: -140 - Math.random() * 60,
              rot: 0,
              vRot: dir * 11,
              size: 10,
              color: '#1e293b',
              stroke: '#0f172a',
              life: 2.4,
              maxLife: 2.4,
              shape: 'wheel',
              gravity: 420,
              bounceY: VEHICLE_Y + 34,
            });
          });
        }

        // Beat 2 (1.15s): Turret blowout & Hero parachute ejection
        if (anim.beatIndex === 1 && t >= 1.15) {
          anim.beatIndex = 2;
          soundFX.playExplosion(true);
          s.screenShake = 18;
          anim.flashAlpha = 0.58;
          anim.flashColor = '#fb923c';
          spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, '#ef4444', 24);
          spawnParticles(s, s.vehicleX, VEHICLE_Y - 12, '#fde047', 16);
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y - 12,
            radius: 14,
            maxRadius: 165,
            life: 0.5,
            maxLife: 0.5,
            color: '#ef4444',
            lineWidth: 6.5,
          });
          for (let i = 0; i < 12; i++) {
            const ang = -Math.PI * (0.08 + Math.random() * 0.84);
            const spd = 110 + Math.random() * 170;
            anim.debris.push({
              x: s.vehicleX,
              y: VEHICLE_Y - 16,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 14,
              size: 6 + Math.random() * 4.5,
              color: i % 2 === 0 ? '#64748b' : '#f97316',
              stroke: '#0f172a',
              life: 1.8,
              maxLife: 1.8,
              shape: i % 3 === 0 ? 'bolt' : 'shard',
              gravity: 340,
              bounceY: VEHICLE_Y + 36,
            });
          }
          // Eject seated squad heroes with mini parachutes
          s.squad.forEach((heroId, idx) => {
            const spread = (idx - (s.squad.length - 1) / 2) * 58;
            anim.ejectedHeroes.push({
              heroId,
              x: s.vehicleX + (idx % 2 === 0 ? -14 : 14),
              y: VEHICLE_Y - 16,
              vx: spread + (Math.random() - 0.5) * 28,
              vy: -220 - idx * 22,
              rot: 0,
              vRot: 0,
              age: 0,
            });
          });
        }

        // Beat 3 (1.85s): Final engine burnout & slumped chassis spark
        if (anim.beatIndex === 2 && t >= 1.85) {
          anim.beatIndex = 3;
          soundFX.playExplosion(false);
          s.screenShake = 9;
          spawnParticles(s, s.vehicleX, VEHICLE_Y, '#f97316', 14);
          anim.shockwaves.push({
            x: s.vehicleX,
            y: VEHICLE_Y,
            radius: 10,
            maxRadius: 95,
            life: 0.4,
            maxLife: 0.4,
            color: '#f59e0b',
            lineWidth: 4,
          });
        }

        if (t >= anim.modalTriggerAt && !anim.resultShown) {
          anim.resultShown = true;
          finishBattle(s, false);
          s.ended = true;
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = simRef.current;
      const canvas = canvasRef.current;
      if (s && canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (!s.paused && !s.ended && bgReadyRef.current) {
            if (s.endingAnim) {
              updateEndingAnimation(s, dt);
            } else {
              updateSimulation(
                s,
                dt,
                now,
                addFloatingText,
                spawnParticles,
                startBossDeathAnimation,
                startPlayerDeathAnimation
              );
            }
          }
          renderSimulation(ctx, s, now);

          hudTick += dt;
          if (hudTick > 0.12) {
            hudTick = 0;
            const pct = s.bossDefeated
              ? 100
              : Math.min(99, Math.round((s.elapsed / s.totalDuration) * 100));
            setProgressPct(pct);
            setBarricadeHp(Math.max(0, Math.round(s.barricadeHp)));
            setCoinsEarned(s.coins);
            setOverdriveSec(Math.max(0, Math.ceil((s.overdriveUntil - now) / 1000)));

            // Compute 2.5s rolling window total & per-weapon DPS across all damage sources
            let deltaTotal = 0;
            const deltaByHero: Partial<Record<HeroId, number>> = {};
            for (const heroId of Object.keys(s.heroDamage) as HeroId[]) {
              const cur = s.heroDamage[heroId] || 0;
              const prev = s.lastSampledHeroDamage[heroId] || 0;
              const diff = Math.max(0, cur - prev);
              if (diff > 0) {
                deltaByHero[heroId] = diff;
                deltaTotal += diff;
              }
              s.lastSampledHeroDamage[heroId] = cur;
            }
            s.dpsSamples.push({
              t: s.battleActiveSec,
              total: deltaTotal,
              perHero: deltaByHero,
            });
            const cutoff = s.battleActiveSec - 2.5;
            while (s.dpsSamples.length > 0 && s.dpsSamples[0].t < cutoff) {
              s.dpsSamples.shift();
            }
            const windowSpan = Math.min(2.5, Math.max(0.5, s.battleActiveSec));
            let windowTotal = 0;
            const windowPerHero: Partial<Record<HeroId, number>> = {};
            for (const sample of s.dpsSamples) {
              windowTotal += sample.total;
              for (const heroId of Object.keys(sample.perHero) as HeroId[]) {
                windowPerHero[heroId] =
                  (windowPerHero[heroId] || 0) + (sample.perHero[heroId] || 0);
              }
            }
            setLiveDps(Math.round(windowTotal / windowSpan));
            setDamageStats(
              s.squad.map((id) => ({
                heroId: id,
                damage: Math.round(s.heroDamage[id] || 0),
                kills: s.heroKills[id] || 0,
                dps: Math.round((windowPerHero[id] || 0) / windowSpan),
              }))
            );
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    const updateSimulation = (
      s: NonNullable<typeof simRef.current>,
      dt: number,
      now: number,
      addFloatingText: (
        s: NonNullable<typeof simRef.current>,
        x: number,
        y: number,
        text: string,
        color: string,
        scale?: number
      ) => void,
      spawnParticles: (
        s: NonNullable<typeof simRef.current>,
        x: number,
        y: number,
        color: string,
        count?: number
      ) => void,
      startBossDeathAnimation: (
        s: NonNullable<typeof simRef.current>,
        boss: EnemyEntity
      ) => void,
      startPlayerDeathAnimation: (s: NonNullable<typeof simRef.current>) => void
    ) => {
      const leftLaneX = LEFT_LANE_CENTER;
      const rightLaneX = RIGHT_LANE_CENTER;

      s.battleActiveSec += dt;
      if (!s.bossSpawned) {
        s.elapsed += dt;
      }

      const moveSpeed = 350;
      if (s.keys.left) s.targetX -= moveSpeed * dt;
      if (s.keys.right) s.targetX += moveSpeed * dt;
      s.targetX = Math.max(ROAD_LEFT + 16, Math.min(ROAD_RIGHT - 16, s.targetX));
      s.vehicleX += (s.targetX - s.vehicleX) * Math.min(1, dt * 16);

      if (s.muzzleFlash > 0) s.muzzleFlash = Math.max(0, s.muzzleFlash - dt * 8);
      if (s.screenShake > 0) s.screenShake = Math.max(0, s.screenShake - dt * 28);

      // ===== 第6关走位样板：三大"绑定战车 x"的威胁（站着不动必吃亏）=====
      if (stage.globalStage === 6 && !s.scriptedLossPhase && !s.endingAnim) {
        const m = s.mech;

        // ① 治疗图腾：Boss 登场后每 12s 召唤，固定某一路，持续给 Boss 回血；
        //    子弹只沿战车所在列直线飞，必须走位到图腾那一路才能打掉。
        const totemEnemy = s.enemies.find((en) => en.isTotem && en.hp > 0);
        if (s.bossSpawned && !totemEnemy) {
          m.totemTimer -= dt;
          if (m.totemTimer <= 0) {
            m.totemTimer = 12;
            const lane: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
            const cx = lane === 0 ? leftLaneX : rightLaneX;
            const hpVal = Math.round(420 * stage.mobHpMult);
            s.enemies.push({
              id: s.nextId++,
              kind: 'puffer',
              species: 'armored',
              lane,
              x: cx,
              y: 300,
              radius: 24,
              hp: hpVal,
              maxHp: hpVal,
              speed: 0,
              hitFlash: 0,
              wobbleOffset: 0,
              coinValue: 12,
              age: 0,
              nextActionAt: 0,
              isTotem: true,
            });
            addFloatingText(s, cx, 268, '治疗图腾！对齐引导驱散', '#4ade80', 1.15);
            spawnParticles(s, cx, 300, '#4ade80', 16);
          }
        }
        if (totemEnemy && s.bossSpawned) {
          const boss = s.enemies.find(
            (en) => (en.kind === 'boss' || en.kind === 'miniboss') && !en.isPhantom
          );
          // 引导驱散：战车对齐图腾列并停留 1.5s。远程打不掉，必须走位。
          if (Math.abs(s.vehicleX - totemEnemy.x) < 44) {
            totemEnemy.channelProgress = Math.min(1, (totemEnemy.channelProgress ?? 0) + dt / 1.5);
            if (Math.random() < 0.3) {
              spawnParticles(s, totemEnemy.x, totemEnemy.y, '#86efac', 1);
            }
          } else {
            totemEnemy.channelProgress = Math.max(0, (totemEnemy.channelProgress ?? 0) - dt / 2.2);
          }
          if ((totemEnemy.channelProgress ?? 0) >= 1) {
            addFloatingText(s, totemEnemy.x, totemEnemy.y - 20, '图腾驱散！', '#86efac', 1.2);
            spawnParticles(s, totemEnemy.x, totemEnemy.y, '#4ade80', 20);
            const tidx = s.enemies.findIndex((en) => en.id === totemEnemy.id);
            if (tidx >= 0) s.enemies.splice(tidx, 1);
            m.totemTimer = 12;
          } else if (boss && boss.hp < boss.maxHp) {
            boss.hp = Math.min(boss.maxHp, boss.hp + boss.maxHp * 0.012 * dt);
            totemEnemy.healPhase = (totemEnemy.healPhase ?? 0) + dt;
          }
        }

        // ② 分路冲锋：左右两路同时刷高速冲锋怪，一发子弹只能顾一路，须来回走位拦截。
        m.rushCycle -= dt;
        if (m.rushCycle <= 0) {
          m.rushCycle = 7.5;
          [leftLaneX, rightLaneX].forEach((cx) => {
            const hpVal = Math.round(70 * stage.mobHpMult);
            s.enemies.push({
              id: s.nextId++,
              kind: 'crab',
              species: 'agile',
              x: cx,
              y: -30,
              radius: 15,
              hp: hpVal,
              maxHp: hpVal,
              speed: 118 * stage.mobSpeedMult,
              hitFlash: 0,
              wobbleOffset: 0,
              coinValue: 4,
              age: 0,
              nextActionAt: 0,
              isRusher: true,
            });
          });
          addFloatingText(s, LOGICAL_W / 2, 92, '两路冲锋 · 左右拦截！', '#fb923c', 1.1);
        }

        // ③ 激光锁定：预警 1.7s 锁定"此刻"战车 x → 扫射，站着不动吃满 190 伤害。
        if (m.laserPhase === 'idle') {
          m.laserCycle -= dt;
          if (m.laserCycle <= 0) {
            m.laserPhase = 'warn';
            m.laserTimer = 1.7;
            m.laserX = s.vehicleX;
            addFloatingText(s, s.vehicleX, 236, '激光锁定 · 快闪开！', '#ef4444', 1.2);
          }
        } else if (m.laserPhase === 'warn') {
          m.laserTimer -= dt;
          if (m.laserTimer <= 0) {
            m.laserPhase = 'fire';
            m.laserTimer = 0.45;
            if (Math.abs(s.vehicleX - m.laserX) < 46) {
              const dmg = 190;
              s.barricadeHp = Math.max(0, s.barricadeHp - dmg);
              s.screenShake = 16;
              soundFX.playDamage();
              spawnParticles(s, m.laserX, BARRICADE_Y - 10, '#ef4444', 24);
              addFloatingText(s, m.laserX, 470, `激光命中 -${dmg}`, '#fca5a5', 1.3);
              if (s.barricadeHp <= 0) startPlayerDeathAnimation(s);
            } else {
              addFloatingText(s, s.vehicleX, 470, '完美闪避！', '#86efac', 1.15);
            }
          }
        } else if (m.laserPhase === 'fire') {
          m.laserTimer -= dt;
          if (m.laserTimer <= 0) {
            m.laserPhase = 'idle';
            m.laserCycle = 7.0;
          }
        }
      }

      const isOverdrive = now < s.overdriveUntil;
      const overdriveBonus = isOverdrive ? 1.45 : 1;

      const slotOffsets = [
        { dx: 0, dy: -22 },
        { dx: 10, dy: -16 },
        { dx: -10, dy: 6 },
        { dx: 10, dy: 6 },
        { dx: 0, dy: -8 },
      ];

      const applyCrateHit = (
        crateIdx: number,
        rawDamage: number,
        heroId: HeroId
      ) => {
        const c = s.crates[crateIdx];
        if (!c) return;
        const crateDmg = rawDamage * s.modifiers.crateDamageMult;
        c.hp -= crateDmg;
        c.hitFlash = 1;
        s.heroDamage[heroId] = (s.heroDamage[heroId] || 0) + crateDmg;
        soundFX.playHit();

        if (c.hp <= 0) {
          s.crates.splice(crateIdx, 1);
          s.coins += c.isRescueCage ? 24 : c.isGolden ? 32 : 16;
          spawnParticles(
            s,
            c.x,
            c.y,
            c.isRescueCage ? '#4ade80' : c.isGolden ? '#facc15' : '#d97706',
            16
          );

          if (c.isRescueCage && c.rescueNpcId) {
            soundFX.playChestUnlock();
            const npcId = c.rescueNpcId;
            const npcCfg = NPCS[npcId];
            const alreadyOwned =
              (saveRef.current.unlockedNpcs || []).includes(npcId) ||
              s.rescuedNpcs.includes(npcId);
            if (!alreadyOwned) {
              s.rescuedNpcs.push(npcId);
              s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + 60);
              addFloatingText(
                s,
                c.x,
                c.y,
                `成功解救 ${npcCfg?.name || 'NPC'}！`,
                '#4ade80',
                1.35
              );
            } else {
              const shardGain = stage.isMajorBoss ? 3 : 2;
              s.npcShardDrops[npcId] = (s.npcShardDrops[npcId] || 0) + shardGain;
              addFloatingText(
                s,
                c.x,
                c.y,
                `${npcCfg?.name || 'NPC'} 碎片 +${shardGain}！`,
                '#38bdf8',
                1.25
              );
            }
          } else {
            soundFX.playCrateBreak();
            switch (c.rewardType) {
              case 'stream':
                s.modifiers.extraStreams = Math.min(2, s.modifiers.extraStreams + 1);
                addFloatingText(s, c.x, c.y, '宝箱强化：主炮弹道 +1！', '#38bdf8', 1.25);
                break;
              case 'firerate':
                s.modifiers.fireRateMult = Number((s.modifiers.fireRateMult * 1.12).toFixed(2));
                addFloatingText(s, c.x, c.y, '宝箱强化：射速 +12%！', '#fde047', 1.25);
                break;
              case 'damage':
                s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.12).toFixed(2));
                addFloatingText(s, c.x, c.y, '宝箱强化：攻击 +12%！', '#fca5a5', 1.25);
                break;
              case 'pierce':
                s.modifiers.pierceCount += 1;
                addFloatingText(s, c.x, c.y, '宝箱强化：穿透 +1！', '#c4b5fd', 1.25);
                break;
              case 'crit':
                s.modifiers.critChance = Math.min(0.75, s.modifiers.critChance + 0.1);
                addFloatingText(s, c.x, c.y, '宝箱强化：暴击 +10%！', '#fde047', 1.25);
                break;
              case 'spread':
                s.modifiers.spreadShot = true;
                s.modifiers.damageMult = Number((s.modifiers.damageMult + 0.08).toFixed(2));
                addFloatingText(s, c.x, c.y, '宝箱强化：双翼散射！', '#6ee7b7', 1.25);
                break;
              case 'heal': {
                const healVal = Math.round(s.maxBarricadeHp * 0.25);
                s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + healVal);
                addFloatingText(s, c.x, c.y, `防线修复 +${healVal}！`, '#fda4af', 1.25);
                break;
              }
              default:
                addFloatingText(s, c.x, c.y, '金币 +16', '#fbbf24', 1.15);
            }
          }
        }
      };

      const applyEnemyHit = (
        enemyIdx: number,
        damage: number,
        heroId: HeroId,
        isCrit: boolean,
        opts?: { knockback?: number; slowSec?: number; slowMult?: number; burnDps?: number; burnSec?: number }
      ): { killed: boolean; bossDefeated: boolean } => {
        const e = s.enemies[enemyIdx];
        if (!e) return { killed: false, bossDefeated: false };
        const isBoss = e.kind === 'boss' || e.kind === 'miniboss';
        if (isBoss && e.y < 36) return { killed: false, bossDefeated: false };

        if (isBoss && s.scriptedLossPhase >= 1) {
          e.hitFlash = 0.65;
          spawnParticles(s, e.x + (Math.random() - 0.5) * 28, e.y + 12, '#fde047', 3);
          if (now - s.scriptedLossImmuneHintAt > 650) {
            s.scriptedLossImmuneHintAt = now;
            addFloatingText(s, e.x, e.y - 36, '狂暴铁甲 · 免疫！', '#fde047', 1.05);
          }
          return { killed: false, bossDefeated: false };
        }

        // ===== 第6关走位样板：冲锋怪/图腾的"非数值"免伤 =====
        // 冲锋铠甲：逼近防线(y<480)前完全免疫，且只有战车开到同列才能破甲。
        if (e.isRusher && (e.y < 480 || Math.abs(s.vehicleX - e.x) > 44)) {
          e.hitFlash = 0.35;
          if (Math.random() < 0.12) {
            addFloatingText(s, e.x, e.y - 20, '冲锋铠甲！', '#fb923c', 0.9);
          }
          return { killed: false, bossDefeated: false };
        }
        // 治疗图腾：免疫一切远程伤害，只能靠"战车对齐 + 停留引导"驱散。
        if (e.isTotem) {
          e.hitFlash = 0.35;
          if (Math.random() < 0.1) {
            addFloatingText(s, e.x, e.y - 24, '需引导驱散！', '#4ade80', 0.9);
          }
          return { killed: false, bossDefeated: false };
        }

        // ===== 七日新鲜感：机制免伤判定 =====
        let actualDamage = damage;
        // Boss 护盾（潮汐护盾 / 车轮战阶段一）：先扣护盾，护盾未破时本体只受少量伤害
        if (isBoss && s.mech.bossShieldHp > 0) {
          const absorb = Math.min(s.mech.bossShieldHp, damage * 0.85);
          s.mech.bossShieldHp -= absorb;
          actualDamage = damage - absorb;
          if (s.mech.bossShieldHp <= 0 && now - s.mech.lastPhaseAnnouncedAt > 400) {
            s.mech.lastPhaseAnnouncedAt = now;
            addFloatingText(s, e.x, e.y - 40, '护盾击破！', '#38bdf8', 1.2);
            spawnParticles(s, e.x, e.y, '#38bdf8', 16);
          }
        }
        // Boss 弹反窗口（晶壳弹反 / 车轮战阶段三）：大幅减伤
        if (isBoss && s.mech.reflectUntil > now && s.mech.bossShieldHp <= 0) {
          actualDamage *= 0.18;
          if (Math.random() < 0.22) {
            addFloatingText(s, e.x, e.y - 30, '弹反！', '#fde047', 1.05);
          }
        }
        // Boss 分身庇护（毒雾分身 / 车轮战阶段二）：分身存活时本体减伤
        if (isBoss && s.mech.phantomAlive && s.mech.bossShieldHp <= 0) {
          actualDamage *= 0.4;
        }
        // 钻地小怪：潜地期间完全免伤
        if (!isBoss && e.burrowUntil && e.burrowUntil > now) {
          actualDamage = 0;
        }
        // 举盾小怪（重甲蟹卫）：正面减伤，穿透火力可无视
        if (!isBoss && (e.shieldHp ?? 0) > 0) {
          const pierceBypass = Math.min(1, (s.modifiers.pierceCount || 0) * 0.34);
          actualDamage *= 0.25 + pierceBypass * 0.75;
          e.shieldHp = Math.max(0, (e.shieldHp ?? 0) - damage * (0.3 + pierceBypass));
        }
        // 分身本体：分身很脆，直接承受全额伤害
        if (e.isPhantom) actualDamage = damage;

        e.hp -= actualDamage;
        e.hitFlash = 1;
        s.heroDamage[heroId] = (s.heroDamage[heroId] || 0) + actualDamage;
        soundFX.playHit();

        if (isCrit) {
          addFloatingText(s, e.x, e.y - 14, `${Math.round(damage)}!`, '#fde047', 1.15);
        }
        if (opts?.knockback && !isBoss) {
          e.y = Math.max(24, e.y - opts.knockback * s.affixFx.knockbackMult);
        }
        if (opts?.slowSec) {
          e.slowUntil = Math.max(e.slowUntil || 0, now + opts.slowSec * 1000);
          e.slowMult = Math.min(e.slowMult || 1, opts.slowMult || 0.62);
        } else if (s.affixFx.slowPct > 0) {
          e.slowUntil = Math.max(e.slowUntil || 0, now + 2200);
          e.slowMult = Math.min(e.slowMult || 1, 1 - s.affixFx.slowPct);
        }
        if (opts?.burnDps && opts?.burnSec) {
          e.burnUntil = Math.max(e.burnUntil || 0, now + opts.burnSec * 1000);
          e.burnDps = Math.max(e.burnDps || 0, opts.burnDps);
          e.burnHeroId = heroId;
        } else if (s.affixFx.burnRatio > 0) {
          e.burnUntil = Math.max(e.burnUntil || 0, now + 2500);
          e.burnDps = Math.max(e.burnDps || 0, damage * s.affixFx.burnRatio);
          e.burnHeroId = heroId;
        }

        if (e.hp <= 0) {
          s.kills += 1;
          s.heroKills[heroId] = (s.heroKills[heroId] || 0) + 1;
          s.coins += e.coinValue;
          if (s.affixFx.killHeal > 0) {
            s.barricadeHp = Math.min(s.maxBarricadeHp, s.barricadeHp + s.affixFx.killHeal);
          }
          soundFX.playPop();
          spawnParticles(
            s,
            e.x,
            e.y,
            isBoss ? '#f59e0b' : '#4ade80',
            isBoss ? 30 : 8
          );
          s.enemies.splice(enemyIdx, 1);
          if (isBoss) {
            startBossDeathAnimation(s, e);
            return { killed: true, bossDefeated: true };
          }
          // 分身被击破：清除该分身的庇护标识
          if (e.isPhantom) {
            const phantomsLeft = s.enemies.some((x) => x.isPhantom);
            if (!phantomsLeft) {
              s.mech.phantomAlive = false;
              addFloatingText(s, e.x, e.y - 30, '分身消散！真身暴露', '#c084fc', 1.15);
            }
          } else if (e.trait === 'splitter' && !e.isSplit && s.enemies.length < 30) {
            // 分裂毒蜂：死亡时分裂出两只更小更快的小怪
            for (let k = 0; k < 2; k++) {
              const childLane = (k === 0 ? 0 : 1) as 0 | 1;
              const childCenter = childLane === 0 ? LEFT_LANE_CENTER : RIGHT_LANE_CENTER;
              s.enemies.push({
                id: s.nextId++,
                kind: 'puffer',
                species: 'agile',
                x: e.x + (k === 0 ? -16 : 16),
                y: e.y - 8,
                radius: 12,
                hp: Math.max(12, Math.round(e.maxHp * 0.22)),
                maxHp: Math.max(12, Math.round(e.maxHp * 0.22)),
                speed: e.speed * 1.35,
                hitFlash: 0,
                wobbleOffset: Math.random() * 6,
                coinValue: 2,
                age: 0,
                nextActionAt: 0,
                lane: childLane,
                isSplit: true,
              });
            }
            addFloatingText(s, e.x, e.y - 12, '分裂！', '#a3e635', 0.95);
          } else if (e.trait === 'exploder' && !e.isSplit) {
            // 自爆刺豚：被玩家击破是"自保"，不扣防线；自爆伤害只在漏怪抵达防线时结算。
            // （此前版本在击杀时扣防线，导致越会打越早死，属于机制写反。）
            spawnParticles(s, e.x, e.y, '#fb923c', 12);
            addFloatingText(s, e.x, e.y - 18, '刺豚击破！', '#fdba74', 0.95);
          }
          return { killed: true, bossDefeated: false };
        }
        return { killed: false, bossDefeated: false };
      };

      const fireWeapon = (heroId: HeroId, slotIdx: number) => {
        const cfg = HEROES[heroId];
        if (!cfg) return;
        const activeHeroClass = saveRef.current.activeHeroClass || 'gun';
        const ownerHeroClass = isDefaultHeroWeapon(heroId)
          ? getHeroClassForDefaultWeapon(heroId) || activeHeroClass
          : null;
        const lv = ownerHeroClass
          ? saveRef.current.heroCharacterLevels?.[ownerHeroClass] || 1
          : saveRef.current.heroLevels[heroId] || 1;
        const btRank = ownerHeroClass
          ? saveRef.current.heroCharacterBreakthroughs?.[ownerHeroClass] || 0
          : saveRef.current.weaponBreakthroughs?.[heroId] || 0;
        const origin = slotOffsets[slotIdx] || slotOffsets[0];
        const baseX = s.vehicleX + origin.dx;
        const baseY = VEHICLE_Y + origin.dy - 18;
        const lowHpBonus =
          s.affixFx.lowHpDamageBonus > 0 && s.barricadeHp <= s.maxBarricadeHp * 0.65
            ? 1 + s.affixFx.lowHpDamageBonus
            : 1;
        const heroBaseDmg =
          getWeaponDamageAtLevel(heroId, lv, btRank) *
          s.modifiers.damageMult *
          lowHpBonus;
        const extraTurretStreams = slotIdx === 0 ? Math.min(3, s.modifiers.extraStreams) : 0;

        const makeBullet = (
          overrides: Partial<BulletEntity> & { x: number; y: number; vx: number; vy: number }
        ) => {
          const critChance = Math.min(
            0.9,
            s.modifiers.critChance + (heroId === 'cleaver' ? 0.35 + (lv - 1) * 0.03 : 0)
          );
          const isCrit = Math.random() < critChance;
          const critMult =
            heroId === 'cleaver'
              ? s.modifiers.critDamageMult + 0.45
              : s.modifiers.critDamageMult;
          const dmg = (overrides.damage ?? heroBaseDmg) * (isCrit ? critMult : 1);
          const spdMult = s.affixFx.projSpeedMult;
          s.bullets.push({
            id: s.nextId++,
            damage: dmg,
            heroId,
            isCrit,
            hitIds: new Set(),
            behavior: 'normal',
            radius: 7,
            spin: 0,
            ...overrides,
            vx: overrides.vx * spdMult,
            vy: overrides.vy * spdMult,
            pierceLeft: overrides.pierceLeft ?? s.modifiers.pierceCount,
          });
        };

        switch (heroId) {
          case 'bullet': {
            // Straight single bullet, NO pierce (unless crate pierce buff grants extra)
            const count = 1 + extraTurretStreams;
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 11;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: s.modifiers.pierceCount,
                behavior: 'normal',
                radius: 6,
              });
            }
            break;
          }

          case 'wukong': {
            if (s.cudgels.length > 0) break;
            // Launches a spinning Golden Cudgel to a target position ahead, hovers & deals circular AoE ticks
            const nearest = s.enemies
              .filter((e) => e.y > 40 && e.y < BARRICADE_Y - 40)
              .sort((a, b) => b.y - a.y)[0];
            const targetX = nearest
              ? Math.max(ROAD_LEFT + 36, Math.min(ROAD_RIGHT - 36, nearest.x))
              : Math.max(ROAD_LEFT + 44, Math.min(ROAD_RIGHT - 44, baseX));
            const targetY = nearest
              ? Math.max(110, Math.min(440, nearest.y))
              : 240 + Math.random() * 90;
            s.cudgels.push({
              id: s.nextId++,
              x: baseX,
              y: baseY,
              targetX,
              targetY,
              speed: cfg.projectileSpeed,
              arrived: false,
              radius: 46 + Math.min(28, (lv - 1) * 4),
              damage: heroBaseDmg * 0.85,
              heroId,
              life: 2.5 + Math.min(1.5, (lv - 1) * 0.22),
              tickTimer: 0,
              spin: 0,
            });
            break;
          }

          case 'needle': {
            // Fast piercing silver needles; leveling increases needle count & pierce cap!
            const needleCount =
              1 + Math.floor((lv - 1) / 2) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            const needlePierce = 2 + Math.floor(lv / 2) + s.modifiers.pierceCount;
            for (let i = 0; i < needleCount; i++) {
              const ox = (i - (needleCount - 1) / 2) * 12;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: (i - (needleCount - 1) / 2) * 18,
                vy: -cfg.projectileSpeed,
                pierceLeft: needlePierce,
                behavior: 'needle',
                radius: 6,
              });
            }
            break;
          }

          case 'flashlight': {
            // Illuminates forward conical fan area, hitting all enemies inside cone
            const range = 255 + Math.min(110, (lv - 1) * 15);
            const halfAngle = 0.44 + Math.min(0.24, (lv - 1) * 0.03);
            s.beams.push({
              x: baseX,
              y: baseY + 4,
              range,
              halfAngle,
              life: 0.24,
              maxLife: 0.24,
            });
            for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
              const e = s.enemies[ei];
              const dy = baseY - e.y;
              if (dy > 0 && dy <= range + e.radius) {
                const maxHalfW = Math.tan(halfAngle) * dy + e.radius;
                if (Math.abs(e.x - baseX) <= maxHalfW) {
                  const res = applyEnemyHit(ei, heroBaseDmg, heroId, false);
                  if (res.bossDefeated) return;
                }
              }
            }
            for (let ci = s.crates.length - 1; ci >= 0; ci--) {
              const c = s.crates[ci];
              const dy = baseY - c.y;
              if (dy > 0 && dy <= range + c.h / 2) {
                const maxHalfW = Math.tan(halfAngle) * dy + c.w * 0.42;
                if (Math.abs(c.x - baseX) <= maxHalfW) {
                  applyCrateHit(ci, heroBaseDmg, heroId);
                }
              }
            }
            break;
          }

          case 'caishen': {
            // Fan spread of golden ingots; hits have chance to drop extra coins
            const ingots = 3 + Math.floor((lv - 1) / 3) + extraTurretStreams;
            for (let i = 0; i < ingots; i++) {
              const angleOffset = (i - (ingots - 1) / 2) * 0.16;
              makeBullet({
                x: baseX,
                y: baseY,
                vx: Math.sin(angleOffset) * cfg.projectileSpeed,
                vy: -Math.cos(angleOffset) * cfg.projectileSpeed,
                pierceLeft: 0 + s.modifiers.pierceCount,
                behavior: 'caishen',
                radius: 8,
                coinDropChance: 0.22 + (lv - 1) * 0.02,
              });
            }
            break;
          }

          case 'sword': {
            // Homing spirit swords that steer toward nearest/highest enemy & pierce
            const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 18;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: ox * 2.5,
                vy: -cfg.projectileSpeed,
                pierceLeft: 2 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
                behavior: 'sword',
                radius: 7,
              });
            }
            break;
          }

          case 'icepalm': {
            // Wide icy palm wave piercing & applying 38% slow
            const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 38;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 4 + lv + s.modifiers.pierceCount,
                behavior: 'icepalm',
                radius: 24 + Math.min(10, (lv - 1) * 2),
                slowSec: 2.4 + (lv - 1) * 0.2,
              });
            }
            break;
          }

          case 'wheel': {
            // Blazing Wind-Fire Wheel launched diagonally, bounces off left/right walls & pierces
            const count = 1 + Math.floor((lv - 1) / 4);
            for (let i = 0; i < count; i++) {
              const dir = i % 2 === 0 ? (Math.random() < 0.5 ? -1 : 1) : -1;
              makeBullet({
                x: baseX,
                y: baseY,
                vx: dir * (220 + i * 40),
                vy: -cfg.projectileSpeed * 0.85,
                pierceLeft: 6 + lv + s.modifiers.pierceCount,
                bouncesLeft: 3 + Math.floor(lv / 2),
                behavior: 'wheel',
                radius: 13,
              });
            }
            break;
          }

          case 'boomerang': {
            // Throws spinning 4-blade boomerang upward, reaches apex and returns to vehicle!
            const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const vx = (i - (count - 1) / 2) * 70;
              makeBullet({
                x: baseX,
                y: baseY,
                vx,
                vy: -cfg.projectileSpeed,
                pierceLeft: 10 + lv + s.modifiers.pierceCount,
                behavior: 'boomerang',
                radius: 13,
                traveled: 0,
                maxDist: 430 + Math.min(90, (lv - 1) * 15),
                returning: false,
              });
            }
            break;
          }

          case 'cleaver': {
            // Heavy cleaver with high crit & light knockback
            const count = 1 + extraTurretStreams;
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 18;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 1 + s.modifiers.pierceCount,
                behavior: 'cleaver',
                radius: 12,
                knockback: 10,
              });
            }
            break;
          }

          case 'droplet': {
            // Water droplet splits into 4 mini-droplets on first impact!
            const count = 1 + extraTurretStreams;
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 14;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: s.modifiers.pierceCount,
                behavior: 'droplet',
                radius: 8,
                splitCount: 4 + Math.floor((lv - 1) / 2),
              });
            }
            break;
          }

          case 'fist': {
            // Heavy flaming fist dealing burst + strong knockback
            const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 20;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 1 + s.modifiers.pierceCount,
                behavior: 'fist',
                radius: 14,
                knockback: 34 + Math.min(20, (lv - 1) * 3),
              });
            }
            break;
          }

          case 'capsule': {
            // Shatters on impact into lingering acid puddle DoT zone
            makeBullet({
              x: baseX,
              y: baseY,
              vx: (Math.random() - 0.5) * 35,
              vy: -cfg.projectileSpeed,
              pierceLeft: 0,
              behavior: 'capsule',
              radius: 9,
            });
            break;
          }

          case 'plug': {
            // Electric bolt that jumps across nearby enemies via chain lightning on hit
            const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 14;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 0,
                behavior: 'plug',
                radius: 8,
                chainCount: 3 + Math.floor((lv - 1) / 2),
              });
            }
            break;
          }

          case 'wanbing': {
            // T0 rapid multi-sword barrage piercing all targets along trajectories
            const streams = 3 + Math.floor((lv - 1) / 2) + extraTurretStreams;
            for (let i = 0; i < streams; i++) {
              const spread = (i - (streams - 1) / 2) * 0.085;
              makeBullet({
                x: baseX + (i - (streams - 1) / 2) * 8,
                y: baseY,
                vx: Math.sin(spread) * cfg.projectileSpeed,
                vy: -Math.cos(spread) * cfg.projectileSpeed,
                pierceLeft: 3 + Math.floor(lv / 2) + s.modifiers.pierceCount,
                behavior: 'wanbing',
                radius: 7,
              });
            }
            break;
          }

          case 'relic': {
            // Targets highest-HP enemy (or Boss) with a top-down Holy Judgement beam + %HP dmg
            const target = [...s.enemies]
              .filter((e) => e.y >= 36 && e.y <= BARRICADE_Y)
              .sort((a, b) => b.hp - a.hp)[0];
            if (target) {
              const idx = s.enemies.findIndex((e) => e.id === target.id);
              const pctDmg = Math.min(heroBaseDmg * 3.2, target.maxHp * (0.04 + (lv - 1) * 0.005));
              const totalDmg = heroBaseDmg + pctDmg;
              s.judgements.push({
                x: target.x,
                y: target.y,
                life: 0.42,
                maxLife: 0.42,
              });
              spawnParticles(s, target.x, target.y, '#60a5fa', 12);
              if (idx !== -1) {
                const res = applyEnemyHit(idx, totalDmg, heroId, true);
                if (res.bossDefeated) return;
              }
            } else if (s.crates.length > 0) {
              const ci = 0;
              const c = s.crates[ci];
              s.judgements.push({ x: c.x, y: c.y, life: 0.42, maxLife: 0.42 });
              applyCrateHit(ci, heroBaseDmg * 1.4, heroId);
            }
            break;
          }

          case 'vine': {
            // Wide horizontal thorny vine sweep: knocks back + 45% slow
            const radius = 128 + Math.min(45, (lv - 1) * 7);
            const sweepY = Math.max(220, VEHICLE_Y - 135);
            s.slashes.push({
              kind: 'vine',
              x: baseX,
              y: sweepY,
              radius,
              life: 0.34,
              maxLife: 0.34,
            });
            for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
              const e = s.enemies[ei];
              const dx = e.x - baseX;
              const dy = e.y - sweepY;
              if (dx * dx + dy * dy <= (radius + e.radius) * (radius + e.radius)) {
                const res = applyEnemyHit(ei, heroBaseDmg, heroId, false, {
                  knockback: 26,
                  slowSec: 2.5,
                  slowMult: 0.55,
                });
                if (res.bossDefeated) return;
              }
            }
            for (let ci = s.crates.length - 1; ci >= 0; ci--) {
              const c = s.crates[ci];
              if (Math.abs(c.x - baseX) <= radius && Math.abs(c.y - sweepY) <= 85) {
                applyCrateHit(ci, heroBaseDmg, heroId);
              }
            }
            break;
          }

          case 'dragon': {
            // Wide crimson dragon breath sweep: AoE damage + burn DoT
            const radius = 148 + Math.min(50, (lv - 1) * 8);
            const sweepY = Math.max(180, VEHICLE_Y - 170);
            s.slashes.push({
              kind: 'dragon',
              x: baseX,
              y: sweepY,
              radius,
              life: 0.36,
              maxLife: 0.36,
            });
            for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
              const e = s.enemies[ei];
              const dx = e.x - baseX;
              const dy = e.y - sweepY;
              if (dx * dx + dy * dy <= (radius + e.radius) * (radius + e.radius)) {
                const res = applyEnemyHit(ei, heroBaseDmg, heroId, false, {
                  burnDps: heroBaseDmg * 0.45,
                  burnSec: 2.6,
                });
                if (res.bossDefeated) return;
              }
            }
            for (let ci = s.crates.length - 1; ci >= 0; ci--) {
              const c = s.crates[ci];
              if (Math.abs(c.x - baseX) <= radius && Math.abs(c.y - sweepY) <= 105) {
                applyCrateHit(ci, heroBaseDmg, heroId);
              }
            }
            break;
          }

          case 'luckycat': {
            // High single-target burst golden coin orbs (no pierce) + passive global coin boost
            const count = 1 + extraTurretStreams;
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 14;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: s.modifiers.pierceCount,
                behavior: 'luckycat',
                radius: 10,
              });
            }
            break;
          }

          case 'poop': {
            // Sticky poop bomb that splashes into a smelly slowing/corrosive puddle
            makeBullet({
              x: baseX,
              y: baseY,
              vx: (Math.random() - 0.5) * 30,
              vy: -cfg.projectileSpeed,
              pierceLeft: 0,
              behavior: 'poop',
              radius: 9,
              slowSec: 2.2,
              slowMult: 0.65,
            });
            break;
          }

          case 'fireman': {
            // Dashing flame sprite that ignites enemies with burning DoT
            const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 16;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: (i - (count - 1) / 2) * 28,
                vy: -cfg.projectileSpeed,
                pierceLeft: 1 + s.modifiers.pierceCount,
                behavior: 'fireman',
                radius: 10,
                burnDps: heroBaseDmg * (0.42 + (lv - 1) * 0.06),
                burnSec: 2.6 + (lv - 1) * 0.25,
              });
            }
            break;
          }

          case 'pea': {
            // Rapid-fire twin/triple pea burst
            const count = 2 + Math.floor((lv - 1) / 2) + extraTurretStreams;
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 10;
              makeBullet({
                x: baseX + ox,
                y: baseY - (i % 2) * 8,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: s.modifiers.pierceCount,
                behavior: 'pea',
                radius: 6.5,
              });
            }
            break;
          }

          case 'sausage': {
            // Heavy piercing grilled sausage with front-row knockback
            const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 16;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 2 + Math.floor(lv / 2) + s.modifiers.pierceCount,
                behavior: 'sausage',
                radius: 10,
                knockback: 18 + Math.min(14, (lv - 1) * 2),
              });
            }
            break;
          }

          case 'laserbeam': {
            // Instant full-column cyan laser piercing every enemy & crate in front
            const halfW = 14 + Math.min(12, (lv - 1) * 2);
            const range = baseY - 20;
            s.beams.push({
              kind: 'laser',
              x: baseX,
              y: baseY,
              range,
              halfAngle: 0,
              width: halfW * 2,
              life: 0.22,
              maxLife: 0.22,
            });
            for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
              const e = s.enemies[ei];
              if (e.y < baseY && Math.abs(e.x - baseX) <= halfW + e.radius) {
                const res = applyEnemyHit(ei, heroBaseDmg, heroId, false);
                if (res.bossDefeated) return;
              }
            }
            for (let ci = s.crates.length - 1; ci >= 0; ci--) {
              const c = s.crates[ci];
              if (c.y < baseY && Math.abs(c.x - baseX) <= halfW + c.w * 0.45) {
                applyCrateHit(ci, heroBaseDmg, heroId);
              }
            }
            break;
          }

          case 'fan': {
            // Wide wind wave pushing back & slowing enemy crowds
            const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 34;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 6 + lv + s.modifiers.pierceCount,
                behavior: 'fan',
                radius: 26 + Math.min(14, (lv - 1) * 2),
                knockback: 26 + Math.min(16, (lv - 1) * 2.5),
                slowSec: 1.4,
                slowMult: 0.72,
              });
            }
            break;
          }

          case 'icicle': {
            // Fan volley of sharp frost icicles piercing & applying 45% slow
            const count = 3 + Math.floor((lv - 1) / 2) + extraTurretStreams;
            for (let i = 0; i < count; i++) {
              const spread = (i - (count - 1) / 2) * 0.14;
              makeBullet({
                x: baseX,
                y: baseY,
                vx: Math.sin(spread) * cfg.projectileSpeed,
                vy: -Math.cos(spread) * cfg.projectileSpeed,
                pierceLeft: 2 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
                behavior: 'icicle',
                radius: 7,
                slowSec: 2.2 + (lv - 1) * 0.2,
                slowMult: 0.55,
              });
            }
            break;
          }

          case 'tornado': {
            // Roaming vortex tornado drifting across road, pulling & shredding enemies
            const dir = Math.random() < 0.5 ? -1 : 1;
            s.tornados.push({
              id: s.nextId++,
              x: baseX,
              y: baseY - 26,
              vx: dir * (72 + Math.random() * 25),
              vy: -135,
              radius: 42 + Math.min(20, (lv - 1) * 3),
              damage: heroBaseDmg * 0.8,
              heroId,
              life: 3.4 + Math.min(1.4, (lv - 1) * 0.2),
              maxLife: 3.4 + Math.min(1.4, (lv - 1) * 0.2),
              tickTimer: 0,
              spin: 0,
            });
            break;
          }

          case 'icetea': {
            // Long-range iced tea bottle bursting into huge frost slow & DoT pool
            makeBullet({
              x: baseX,
              y: baseY,
              vx: (Math.random() - 0.5) * 24,
              vy: -cfg.projectileSpeed,
              pierceLeft: 0,
              behavior: 'icetea',
              radius: 10,
              slowSec: 3.2,
              slowMult: 0.5,
            });
            break;
          }

          case 'paperplane': {
            // Swooping paper planes gliding in S-curve with multi-pierce
            const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              makeBullet({
                x: baseX + (i - (count - 1) / 2) * 18,
                y: baseY,
                vx: (i % 2 === 0 ? 1 : -1) * 90,
                vy: -cfg.projectileSpeed,
                pierceLeft: 4 + Math.floor(lv / 2) + s.modifiers.pierceCount,
                behavior: 'paperplane',
                radius: 9,
                age: 0,
                wavePhase: i * Math.PI,
              });
            }
            break;
          }

          case 'battery': {
            // Overcharged battery releasing radial EMP shockwave on hit
            const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              makeBullet({
                x: baseX + (i - (count - 1) / 2) * 16,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 0,
                behavior: 'battery',
                radius: 9,
              });
            }
            break;
          }

          case 'banana': {
            // Spinning banana boomerangs curving out and returning, applying slip slow
            const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const vx = (i - (count - 1) / 2) * 85 + (i % 2 === 0 ? 45 : -45);
              makeBullet({
                x: baseX,
                y: baseY,
                vx,
                vy: -cfg.projectileSpeed,
                pierceLeft: 8 + lv + s.modifiers.pierceCount,
                behavior: 'banana',
                radius: 12,
                traveled: 0,
                maxDist: 410 + Math.min(80, (lv - 1) * 14),
                returning: false,
                slowSec: 1.6,
                slowMult: 0.65,
              });
            }
            break;
          }

          case 'tianlong': {
            // Golden Sacred Dragon wave roaring straight up with wide full-column pierce
            const count = 1 + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              makeBullet({
                x: baseX + (i - (count - 1) / 2) * 32,
                y: baseY,
                vx: 0,
                vy: -cfg.projectileSpeed,
                pierceLeft: 12 + lv * 2 + s.modifiers.pierceCount,
                behavior: 'tianlong',
                radius: 22 + Math.min(10, (lv - 1) * 2),
                knockback: 14,
              });
            }
            break;
          }

          case 'basketball': {
            // High-speed bouncing basketball ricocheting off walls & enemies
            const count = 1 + Math.floor((lv - 1) / 4) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const dir = i % 2 === 0 ? (Math.random() < 0.5 ? -1 : 1) : -1;
              makeBullet({
                x: baseX,
                y: baseY,
                vx: dir * (210 + i * 35),
                vy: -cfg.projectileSpeed * 0.9,
                pierceLeft: 5 + lv + s.modifiers.pierceCount,
                bouncesLeft: 4 + Math.floor(lv / 2),
                behavior: 'basketball',
                radius: 11,
              });
            }
            break;
          }

          case 'monstereye': {
            // Homing purple monster eyeball that detonates in a psychic AoE burst
            const count = 1 + Math.floor((lv - 1) / 3) + (slotIdx === 0 ? Math.min(1, extraTurretStreams) : 0);
            for (let i = 0; i < count; i++) {
              const ox = (i - (count - 1) / 2) * 18;
              makeBullet({
                x: baseX + ox,
                y: baseY,
                vx: ox * 2.5,
                vy: -cfg.projectileSpeed,
                pierceLeft: 0,
                behavior: 'monstereye',
                radius: 10,
              });
            }
            break;
          }

          case 'trieye': {
            // Synchronized 3-way violet/cyan tri-beam spread piercing enemies
            const angles = [-0.26, 0, 0.26];
            angles.forEach((ang) => {
              makeBullet({
                x: baseX,
                y: baseY,
                vx: Math.sin(ang) * cfg.projectileSpeed,
                vy: -Math.cos(ang) * cfg.projectileSpeed,
                pierceLeft: 3 + Math.floor((lv - 1) / 2) + s.modifiers.pierceCount,
                behavior: 'trieye',
                radius: 8,
              });
            });
            break;
          }
        }

        if (
          s.modifiers.spreadShot &&
          slotIdx === 0 &&
          heroId !== 'wukong' &&
          heroId !== 'flashlight' &&
          heroId !== 'laserbeam' &&
          heroId !== 'tornado' &&
          heroId !== 'relic' &&
          heroId !== 'vine' &&
          heroId !== 'dragon'
        ) {
          [-115, 115].forEach((vx) => {
            makeBullet({
              x: baseX,
              y: baseY,
              vx,
              vy: -cfg.projectileSpeed * 0.92,
              damage: heroBaseDmg * 0.72,
              pierceLeft: s.modifiers.pierceCount,
              behavior: 'normal',
              radius: 5.5,
            });
          });
        }
      };

      s.squad.forEach((heroId, slotIdx) => {
        const cfg = HEROES[heroId];
        if (!cfg) return;
        if (heroId === 'wukong' && s.cudgels.length > 0) return;
        const interval =
          cfg.fireIntervalMs / (s.modifiers.fireRateMult * overdriveBonus);
        const lastFire = s.heroLastFire[heroId] || 0;
        if (now - lastFire >= interval) {
          s.heroLastFire[heroId] = now;
          s.muzzleFlash = 1;
          if (slotIdx === 0) soundFX.playShoot();
          fireWeapon(heroId, slotIdx);
        }
      });

      // Estimate live squad DPS so monster wave count adapts smoothly ("challenging but fair")
      let estimatedDps = 0;
      const activeHeroClassDps = saveRef.current.activeHeroClass || 'gun';
      s.squad.forEach((heroId, slotIdx) => {
        const cfg = HEROES[heroId];
        if (!cfg) return;
        const ownerHeroClass = isDefaultHeroWeapon(heroId)
          ? getHeroClassForDefaultWeapon(heroId) || activeHeroClassDps
          : null;
        const lv = ownerHeroClass
          ? saveRef.current.heroCharacterLevels?.[ownerHeroClass] || 1
          : saveRef.current.heroLevels[heroId] || 1;
        const btRank = ownerHeroClass
          ? saveRef.current.heroCharacterBreakthroughs?.[ownerHeroClass] || 0
          : saveRef.current.weaponBreakthroughs?.[heroId] || 0;
        const intervalSec =
          cfg.fireIntervalMs / 1000 / Math.max(0.5, s.modifiers.fireRateMult);
        const baseDmg =
          getWeaponDamageAtLevel(heroId, lv, btRank) * s.modifiers.damageMult;
        const critFactor =
          1 +
          Math.min(0.9, s.modifiers.critChance) * (s.modifiers.critDamageMult - 1);
        const streams = slotIdx === 0 ? Math.min(3, 1 + s.modifiers.extraStreams) : 1;
        const spreadFactor = slotIdx === 0 && s.modifiers.spreadShot ? 1.35 : 1;
        const pierceFactor =
          1 + Math.min(0.55, s.modifiers.pierceCount * 0.12);
        estimatedDps +=
          (baseDmg * streams * spreadFactor * critFactor * pierceFactor) /
          Math.max(0.08, intervalSec);
      });
      const baselineDps = Math.max(85, 130 * stage.mobHpMult);
      const dpsRatio = estimatedDps / baselineDps;
      const dpsCountScale = Math.min(2.35, Math.max(0.75, 0.55 + Math.sqrt(dpsRatio) * 0.5));
      const dpsHpScale = Math.min(1.75, Math.max(0.85, 0.72 + Math.sqrt(dpsRatio) * 0.32));
      const progress = Math.min(1, s.elapsed / Math.max(1, s.totalDuration));
      const activeMobsNow = s.enemies.length;
      if (
        !s.bossSpawned &&
        !s.bossWarningShown &&
        s.elapsed >= s.totalDuration &&
        activeMobsNow === 0
      ) {
        s.bossWarningShown = true;
        s.bossSpawnAt = s.battleActiveSec + 2.8;
        s.bossWarningUntil = s.battleActiveSec + 2.5;
        soundFX.playBossWarning();
        setBossWarningActive(true);
        s.screenShake = Math.max(s.screenShake, 5);

        // Spawn frightened villager running from the top shouting for help
        if (mode === 'normal' && !s.bossVillager) {
          const knownOwned = [
            ...(saveRef.current.unlockedNpcs || []),
            ...s.rescuedNpcs,
          ];
          const pickedNpc = pickStageRescueNpc(stage.globalStage, knownOwned, []);
          s.bossVillager = {
            npcId: pickedNpc,
            phase: 'running',
            x: ROAD_LEFT + 28,
            y: -22,
            startX: ROAD_LEFT + 28,
            startY: -22,
            ctrlX: LOGICAL_W * 0.42,
            ctrlY: 220,
            targetX: ROAD_RIGHT - 62,
            targetY: 312,
            facingDir: 1,
            moveSpeed: 180,
            stepPhase: 0,
            age: 0,
            spellProgress: 0,
            slamProgress: 0,
            dustTimer: 0.07,
            shatterProgress: 0,
            rescueGranted: false,
            dustPuffs: [],
            groundRings: [],
          };
          addFloatingText(s, ROAD_LEFT + 64, 52, '⚠ 发现受困村民！', '#fef08a', 1.15);
        }
      }
      if (s.bossWarningUntil > 0 && s.battleActiveSec >= s.bossWarningUntil) {
        s.bossWarningUntil = 0;
        setBossWarningActive(false);
      }

      if (!s.bossSpawned && s.bossWarningShown && s.battleActiveSec >= s.bossSpawnAt) {
        s.bossSpawned = true;
        s.bossSummonTimer = 3.8;
        const bossHp = Math.round(stage.bossHp * (mode === 'dungeon' ? 1.35 : 1));
        const initLane: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
        const startLaneX =
          mapCfg.bossType === 'bee'
            ? LOGICAL_W / 2
            : initLane === 0
              ? leftLaneX
              : rightLaneX;
        s.enemies.push({
          id: s.nextId++,
          kind: stage.isMajorBoss ? 'boss' : 'miniboss',
          lane: initLane,
          x: startLaneX,
          y: -70,
          radius: stage.isMajorBoss ? 48 : 36,
          hp: bossHp,
          maxHp: bossHp,
          speed: (stage.isMajorBoss ? 14 : 18) * Math.min(1.25, stage.mobSpeedMult),
          hitFlash: 0,
          wobbleOffset: 0,
          coinValue: stage.isMajorBoss ? 140 : 60,
          age: 0,
          nextActionAt: 3.6,
          vx: 0,
          targetX: startLaneX,
          targetY: 162,
          stepDustTimer: 0.35,
          bossState: 'patrol',
        });
        // ===== 七日新鲜感：Boss 登场时初始化机制 =====
        if (stage.globalStage >= 4 && stage.mechanic) {
          const bm = stage.mechanic.bossMechanic;
          s.mech.gauntletPhase = 0;
          s.mech.shieldSkillTimer = 6.5;
          s.mech.reflectTimer = 5.5;
          s.mech.reflectUntil = 0;
          s.mech.bossShieldHp = 0;
          s.mech.bossShieldMax = 0;
          s.mech.phantomAlive = false;
          // 分身机制：生成两只分身，真身在其存活期间减伤
          if (bm === 'phantom') {
            s.mech.phantomAlive = true;
            for (let k = 0; k < 2; k++) {
              const phantomLane: 0 | 1 = k === 0 ? 0 : 1;
              const px = phantomLane === 0 ? leftLaneX : rightLaneX;
              s.enemies.push({
                id: s.nextId++,
                kind: 'miniboss',
                x: px,
                y: 150,
                radius: 30,
                hp: Math.round(bossHp * 0.16),
                maxHp: Math.round(bossHp * 0.16),
                speed: 0,
                hitFlash: 0,
                wobbleOffset: k * 2,
                coinValue: 20,
                age: 0,
                nextActionAt: 0,
                lane: phantomLane,
                isPhantom: true,
                bossState: 'patrol',
              });
            }
            addFloatingText(s, startLaneX, 120, '毒雾分身 · 击中真身！', '#c084fc', 1.2);
          }
          if (bm === 'shield' || bm === 'gauntlet') {
            s.mech.bossShieldMax = Math.round(bossHp * 0.14);
            s.mech.bossShieldHp = s.mech.bossShieldMax;
            addFloatingText(s, startLaneX, 120, '潮汐护盾展开！', '#38bdf8', 1.15);
          }
        }
        if (s.bossVillager) {
          s.bossVillager.phase = 'casting';
          s.bossVillager.spellProgress = 0;
        }
      } else if (s.bossSpawned) {
        // After Boss appears, normal monster waves STOP completely.
        // Instead, the Boss periodically summons the OTHER monster species of this map
        // (pauses while sieging the barricade, resumes as soon as Boss begins returning upward).
        const activeBoss = s.enemies.find((e) => e.kind === 'boss' || e.kind === 'miniboss');
        // Stage 3 Scripted Tutorial Loss: multi-beat armor shield + crimson charge + 3 heavy barricade slams
        if (
          activeBoss &&
          saveRef.current.tutorialStep === 'STAGE_3_LOSS' &&
          stage.globalStage === 3 &&
          activeBoss.y >= 36
        ) {
          if (s.scriptedLossPhase === 0) {
            s.scriptedLossPhase = 1;
            s.scriptedLossTimer = 0;
            s.scriptedLossSlamIndex = 0;
            soundFX.playBossWarning();
            setBannerNotice('⚠ 领主开启狂暴铁甲！武器火力无法击穿！');
            addFloatingText(s, activeBoss.x, activeBoss.y - 44, '狂暴铁甲启动！', '#fde047', 1.3);
            spawnParticles(s, activeBoss.x, activeBoss.y, '#fbbf24', 20);
          } else {
            s.scriptedLossTimer += dt;
            const st = s.scriptedLossTimer;

            if (s.scriptedLossPhase === 1) {
              // Phase 1 (0 -> 1.75s): Boss hovers imperviously while bullets bounce off iron armor
              activeBoss.x += (LOGICAL_W / 2 - activeBoss.x) * Math.min(1, dt * 4);
              activeBoss.y += (156 - activeBoss.y) * Math.min(1, dt * 4);
              if (st >= 1.75) {
                s.scriptedLossPhase = 2;
                activeBoss.bossState = 'sieging';
                soundFX.playBossWarning();
                s.screenShake = 6;
                setBannerNotice('⚠ 领主进入狂暴碾压冲锋！');
                addFloatingText(s, activeBoss.x, activeBoss.y - 44, '狂暴碾压姿态！', '#fb7185', 1.35);
                spawnParticles(s, activeBoss.x, activeBoss.y, '#ef4444', 22);
              }
            } else if (s.scriptedLossPhase === 2) {
              // Phase 2 (1.75 -> 2.65s): Crimson charge down to barricade
              const chargeAnchorY = BARRICADE_Y - activeBoss.radius - 14;
              activeBoss.x += (s.vehicleX - activeBoss.x) * Math.min(1, dt * 4.5);
              activeBoss.y += (chargeAnchorY - activeBoss.y) * Math.min(1, dt * 5.2);
              if (Math.random() < 0.7) {
                s.particles.push({
                  x: activeBoss.x + (Math.random() - 0.5) * 44,
                  y: activeBoss.y - 12,
                  vx: (Math.random() - 0.5) * 40,
                  vy: -75 - Math.random() * 60,
                  life: 0.4,
                  maxLife: 0.4,
                  color: Math.random() < 0.5 ? '#ef4444' : '#fde047',
                  size: 4.5,
                });
              }
              if (st >= 2.65) {
                s.scriptedLossPhase = 3;
              }
            } else if (s.scriptedLossPhase === 3) {
              // Phase 3 (2.65 -> 4.4s): 3 unmistakable heavy slams that visibly shatter the barricade
              const chargeAnchorY = BARRICADE_Y - activeBoss.radius - 14;
              const localT = st - 2.65;
              const slamOffset =
                Math.sin((localT / 0.55) * Math.PI * 2) * (localT < 1.6 ? 12 : 0);
              activeBoss.y = chargeAnchorY + Math.max(-18, slamOffset);
              activeBoss.x += (s.vehicleX - activeBoss.x) * Math.min(1, dt * 3);

              if (s.scriptedLossSlamIndex === 0 && st >= 2.8) {
                s.scriptedLossSlamIndex = 1;
                s.barricadeHp = Math.round(s.maxBarricadeHp * 0.62);
                setBarricadeHp(s.barricadeHp);
                s.screenShake = 11;
                soundFX.playDamage();
                spawnParticles(s, activeBoss.x, BARRICADE_Y, '#ef4444', 20);
                addFloatingText(s, activeBoss.x, BARRICADE_Y - 34, '重甲猛击！-380', '#fca5a5', 1.3);
              } else if (s.scriptedLossSlamIndex === 1 && st >= 3.55) {
                s.scriptedLossSlamIndex = 2;
                s.barricadeHp = Math.round(s.maxBarricadeHp * 0.24);
                setBarricadeHp(s.barricadeHp);
                s.screenShake = 13;
                soundFX.playDamage();
                spawnParticles(s, activeBoss.x, BARRICADE_Y, '#f97316', 24);
                addFloatingText(s, activeBoss.x, BARRICADE_Y - 34, '火力不足以抵挡！-380', '#fda4af', 1.3);
              } else if (s.scriptedLossSlamIndex === 2 && st >= 4.25) {
                s.scriptedLossSlamIndex = 3;
                setBannerNotice(null);
                addFloatingText(s, activeBoss.x, activeBoss.y - 40, '狂暴铁甲碾压！', '#ef4444', 1.4);
                s.barricadeHp = 0;
                startPlayerDeathAnimation(s);
                return;
              }
            }
          }
        }
        const bossCanSummon = Boolean(
          activeBoss &&
            s.scriptedLossPhase === 0 &&
            (activeBoss.bossState ?? 'patrol') !== 'sieging'
        );
        if (bossCanSummon) {
          s.bossSummonTimer -= dt;
        }
        const activeMinionCount = s.enemies.filter(
          (e) => e.kind !== 'boss' && e.kind !== 'miniboss'
        ).length;

        if (bossCanSummon && s.bossSummonTimer <= 0 && activeBoss && activeBoss.y >= 45) {
          // 亡灵复生：召唤更快、数量更多（车轮战第二阶段同样生效）
          const reviving =
            stage.mechanic?.bossMechanic === 'revive' ||
            (stage.mechanic?.bossMechanic === 'gauntlet' && s.mech.gauntletPhase === 1);
          s.bossSummonTimer = reviving ? 4.4 : stage.isMajorBoss ? 6.4 : 8.0;
          if (activeMinionCount < (reviving ? 18 : 14)) {
            const summonCount = Math.min(reviving ? 8 : 6, Math.max(3, Math.round((reviving ? 4.5 : 3) * dpsCountScale)));
            const summonBaseHp = Math.round(92 * stage.mobHpMult * dpsHpScale);
            spawnParticles(s, activeBoss.x, activeBoss.y + 18, reviving ? '#a78bfa' : '#fbbf24', 16);
            addFloatingText(
              s,
              activeBoss.x,
              activeBoss.y - 36,
              reviving ? '亡灵复生！' : '首领召唤增援！',
              reviving ? '#c084fc' : '#fde047',
              1.15
            );

            for (let idx = 0; idx < summonCount; idx++) {
              // Summon ONLY the other species of the same biome ('agile' or 'armored')
              const isArmored = idx % 3 === 1;
              const species: 'agile' | 'armored' = isArmored ? 'armored' : 'agile';
              const lane: 0 | 1 = idx % 2 === 0 ? 0 : 1;
              const laneCenter = lane === 0 ? leftLaneX : rightLaneX;
              const colShift = (Math.floor(idx / 2) - 0.5) * 42;
              const landX = Math.max(
                lane === 0 ? ROAD_LEFT + 22 : LOGICAL_W / 2 + DIVIDER_HALF + 18,
                Math.min(
                  lane === 0 ? LOGICAL_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22,
                  laneCenter + colShift
                )
              );
              const landY = Math.min(BARRICADE_Y - 56, activeBoss.y + 34 + (idx % 2) * 28);
              const originX = activeBoss.x + (Math.random() - 0.5) * 16;
              const originY = activeBoss.y + 10;
              const spawnDur = 0.44 + (idx % 3) * 0.06;
              const hpVal = Math.round(summonBaseHp * (isArmored ? 1.85 : 0.92));
              const summonTrait = stage.globalStage >= 4 ? pickMinionTrait(stage.mechanic) : undefined;

              spawnParticles(s, originX, originY, '#fde047', 4);

              s.enemies.push({
                id: s.nextId++,
                kind: isArmored ? 'crab' : 'puffer',
                species,
                lane,
                x: originX,
                y: originY,
                radius: isArmored ? 21 : 17,
                hp: hpVal,
                maxHp: hpVal,
                speed: (isArmored ? 33 : 48) * stage.mobSpeedMult,
                hitFlash: 0,
                wobbleOffset: idx * 0.75,
                coinValue: isArmored ? 9 : 5,
                age: 0,
                nextActionAt: 0,
                vx: 0,
                stepDustTimer: 0.3 + idx * 0.12,
                spawnAnimTimer: spawnDur,
                spawnAnimDuration: spawnDur,
                spawnOriginX: originX,
                spawnOriginY: originY,
                spawnLandX: landX,
                spawnLandY: landY,
                trait: summonTrait,
                shieldHp: traitShieldHp(summonTrait, hpVal),
              });
            }
          }
        }
      } else if (!s.bossSpawned && !s.bossWarningShown && s.elapsed < s.totalDuration - 2.0) {
        // Pre-Boss regular monster waves scaled to player DPS (stops 2s before half ends so remaining mobs can be cleared)
        s.waveTimer -= dt;
        const activeMobs = s.enemies.length;
        if (s.waveTimer <= 0 && activeMobs < 28) {
          s.waveTimer =
            Math.max(1.75, 3.05 - progress * 0.95) / (mode === 'dungeon' ? 1.15 : 1);

          const wm = stageModifiers(stage.mechanic);
          const baseCount = progress > 0.45 ? 7 : 5;
          const spawnCount = Math.min(16, Math.max(4, Math.round(baseCount * dpsCountScale * wm.count)));
          const mobHp = Math.round(
            (70 + progress * 85) *
              stage.mobHpMult *
              dpsHpScale *
              wm.hp *
              (mode === 'dungeon' ? 1.25 : 1)
          );

          const splitLanes = spawnCount >= 9;
          const primaryLane: 0 | 1 = Math.random() < 0.5 ? 0 : 1;

          for (let idx = 0; idx < spawnCount; idx++) {
            const lane: 0 | 1 = splitLanes ? (idx % 2 === 0 ? 0 : 1) : primaryLane;
            const center = lane === 0 ? leftLaneX : rightLaneX;
            const localIdx = splitLanes ? Math.floor(idx / 2) : idx;
            const col = localIdx % 3;
            const row = Math.floor(localIdx / 3);

            const isArmored =
              (stage.globalStage >= 2 || progress > 0.35) && row === 0 && col === 1;
            const isAgile = !isArmored && (row > 0 || col !== 1) && (idx + row) % 3 === 0;
            const species: 'primary' | 'agile' | 'armored' = isArmored
              ? 'armored'
              : isAgile
                ? 'agile'
                : 'primary';
            const hpVal = isArmored
              ? Math.round(mobHp * 1.95)
              : isAgile
                ? Math.round(mobHp * 0.85)
                : mobHp;
            const waveTrait = stage.globalStage >= 4 ? pickMinionTrait(stage.mechanic) : undefined;

            s.enemies.push({
              id: s.nextId++,
              kind: isArmored ? 'crab' : 'puffer',
              species,
              lane,
              x: center + (col - 1) * 42,
              y: -32 - row * 40,
              radius: isArmored ? 21 : 17,
              hp: hpVal,
              maxHp: hpVal,
              speed: (isArmored ? 33 : isAgile ? 49 : 42) * stage.mobSpeedMult * wm.speed,
              hitFlash: 0,
              wobbleOffset: Math.random() * 4,
              coinValue: isArmored ? 9 : 4,
              age: 0,
              nextActionAt: 0,
              vx: 0,
              stepDustTimer: 0.25 + Math.random() * 0.35,
              trait: waveTrait,
              shieldHp: traitShieldHp(waveTrait, hpVal),
            });
          }
        }
      }

      // Spawn Power-up Crates (pause during pre-boss warning banner)
      const isLaneTopBusy = (checkLane: 0 | 1) =>
        s.crates.some((c) => c.lane === checkLane && c.y < 105);

      if (!s.bossWarningShown || s.bossSpawned) {
        s.crateTimer -= dt;
      }
      if ((!s.bossWarningShown || s.bossSpawned) && s.crateTimer <= 0) {
        let lane: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
        if (isLaneTopBusy(lane)) {
          const alt: 0 | 1 = lane === 0 ? 1 : 0;
          if (!isLaneTopBusy(alt)) {
            lane = alt;
          } else {
            s.crateTimer = 1.4;
          }
        }
        if (s.crateTimer <= 0) {
          s.crateTimer = s.bossSpawned
            ? 8.5
            : mode === 'dungeon'
              ? 4.4
              : 5.4;
          const center = lane === 0 ? leftLaneX : rightLaneX;
          const hp = Math.round((210 + progress * 240) * stage.crateHpMult);

          const crateBuffPool: { type: CrateBuffType; label: string }[] = [
            { type: 'stream', label: '弹道+1' },
            { type: 'firerate', label: '攻速+12%' },
            { type: 'damage', label: '火力+12%' },
            { type: 'pierce', label: '穿透+1' },
            { type: 'crit', label: '暴击+10%' },
            { type: 'spread', label: '散射阵型' },
          ];
          const chosen =
            s.barricadeHp < s.maxBarricadeHp * 0.75 && Math.random() < 0.25
              ? { type: 'heal' as const, label: '防线修复' }
              : crateBuffPool[Math.floor(Math.random() * crateBuffPool.length)];

          s.crates.push({
            id: s.nextId++,
            lane,
            x: center,
            y: -45,
            w: 68,
            h: 46,
            hp,
            maxHp: hp,
            speed: 25,
            hitFlash: 0,
            isGolden: false,
            rewardType: chosen.type,
            badgeLabel: chosen.label,
          });
        }
      }

      // Advance Boss-phase villager rescue sprint -> sky-drop wooden cage -> slam dust clouds
      if (s.bossVillager) {
        const bv = s.bossVillager;
        bv.age += dt;
        if (bv.phase === 'running') {
          const prevX = bv.x;
          const prevY = bv.y;
          const runDur = 2.35;
          const u = Math.min(1, bv.age / runDur);
          const easeT = 1 - Math.pow(1 - u, 1.55);
          const oneMinus = 1 - easeT;
          // Smooth quadratic Bezier sprint curve with subtle decaying panic weave
          const weave = Math.sin(u * Math.PI * 2.2) * 16 * (1 - u);
          bv.x =
            oneMinus * oneMinus * bv.startX +
            2 * oneMinus * easeT * bv.ctrlX +
            easeT * easeT * bv.targetX +
            weave;
          bv.y =
            oneMinus * oneMinus * bv.startY +
            2 * oneMinus * easeT * bv.ctrlY +
            easeT * easeT * bv.targetY;

          const dx = bv.x - prevX;
          const dy = bv.y - prevY;
          bv.moveSpeed = dt > 0.0001 ? Math.hypot(dx, dy) / dt : 0;

          if (u < 0.995) {
            if (Math.abs(dx) > 0.15) {
              bv.facingDir = dx >= 0 ? 1 : -1;
            }
            bv.stepPhase += Math.min(24, Math.max(9, bv.moveSpeed * 0.12)) * dt;
            bv.dustTimer -= dt;
            if (bv.dustTimer <= 0 && bv.y > 16) {
              bv.dustTimer = 0.085;
              const backDirX = bv.moveSpeed > 1 ? -dx / Math.max(1, Math.hypot(dx, dy)) : -bv.facingDir;
              bv.dustPuffs.push({
                x: bv.x + backDirX * 10 + (Math.random() - 0.5) * 8,
                y: bv.y + 19,
                vx: backDirX * (22 + Math.random() * 18),
                vy: -10 - Math.random() * 12,
                r: 4,
                maxR: 10 + Math.random() * 4.5,
                life: 0.4,
                maxLife: 0.4,
                color: 'rgba(254, 243, 199, 0.78)',
              });
            }
          } else {
            // Arrived briefly before cage drops: look around nervously
            bv.moveSpeed = 0;
            bv.facingDir = Math.sin((bv.age - runDur) * 10) >= 0 ? -1 : 1;
          }
        } else if (bv.phase === 'casting') {
          bv.moveSpeed = 0;
          bv.x += (bv.targetX - bv.x) * Math.min(1, dt * 8);
          bv.y += (bv.targetY - bv.y) * Math.min(1, dt * 8);
          bv.spellProgress = Math.min(1, bv.spellProgress + dt * 1.45);
          if (bv.spellProgress >= 1) {
            bv.phase = 'trapped';
            bv.slamProgress = 0;
            s.screenShake = Math.max(s.screenShake, 10);
            soundFX.playCrateBreak();

            // Ground shockwave dust rings
            bv.groundRings.push(
              { x: bv.x, y: bv.y + 24, r: 14, maxR: 86, life: 0.48, maxLife: 0.48 },
              { x: bv.x, y: bv.y + 24, r: 10, maxR: 62, life: 0.36, maxLife: 0.36 }
            );

            // Billowing cartoon dust clouds bursting left, right, and upward from the wooden cage slam
            const dustPalette = [
              'rgba(254, 243, 199, 0.92)',
              'rgba(241, 245, 249, 0.88)',
              'rgba(226, 232, 240, 0.86)',
              'rgba(253, 230, 138, 0.84)',
            ];
            for (let di = 0; di < 18; di++) {
              const side = di % 2 === 0 ? -1 : 1;
              const spreadX = (0.35 + Math.random() * 0.65) * side;
              const speed = 55 + Math.random() * 115;
              bv.dustPuffs.push({
                x: bv.x + spreadX * 18,
                y: bv.y + 20 + (Math.random() - 0.5) * 10,
                vx: spreadX * speed,
                vy: -12 - Math.random() * 44,
                r: 7 + Math.random() * 5,
                maxR: 18 + Math.random() * 13,
                life: 0.55 + Math.random() * 0.38,
                maxLife: 0.9,
                color: dustPalette[di % dustPalette.length],
              });
            }

            spawnParticles(s, bv.x, bv.y + 14, '#fde68a', 14);
            addFloatingText(s, bv.x - 16, bv.y - 54, '木笼砸落！击败首领营救', '#fef08a', 1.05);
          }
        } else if (bv.phase === 'trapped') {
          bv.slamProgress = Math.min(1, bv.slamProgress + dt * 3.4);
          if (bv.slamProgress < 0.45 && Math.random() < 0.4) {
            const side = Math.random() < 0.5 ? -1 : 1;
            bv.dustPuffs.push({
              x: bv.x + side * (20 + Math.random() * 14),
              y: bv.y + 22,
              vx: side * (28 + Math.random() * 36),
              vy: -14 - Math.random() * 20,
              r: 6,
              maxR: 16 + Math.random() * 7,
              life: 0.48,
              maxLife: 0.48,
              color: 'rgba(241, 245, 249, 0.78)',
            });
          }
        }

        // Update billowing dust puffs & ground rings
        for (let i = bv.dustPuffs.length - 1; i >= 0; i--) {
          const dp = bv.dustPuffs[i];
          dp.life -= dt;
          if (dp.life <= 0) {
            bv.dustPuffs.splice(i, 1);
            continue;
          }
          dp.x += dp.vx * dt;
          dp.y += dp.vy * dt;
          dp.vx *= Math.pow(0.12, dt);
          dp.vy *= Math.pow(0.28, dt);
          const p = 1 - dp.life / dp.maxLife;
          dp.r = dp.r + (dp.maxR - dp.r) * Math.min(1, dt * 6 * (0.4 + p));
        }
        for (let i = bv.groundRings.length - 1; i >= 0; i--) {
          const gr = bv.groundRings[i];
          gr.life -= dt;
          if (gr.life <= 0) {
            bv.groundRings.splice(i, 1);
            continue;
          }
          const p = 1 - gr.life / gr.maxLife;
          gr.r = 12 + (gr.maxR - 12) * (1 - Math.pow(1 - p, 2.2));
        }
      }

      // Bullets movement & special projectile hits
      const survivingBullets: BulletEntity[] = [];
      const spawnedSplitBullets: BulletEntity[] = [];

      for (const b of s.bullets) {
        b.spin += dt * 14;

        // Homing behavior for 飞剑 (sword) & 怪兽之眼 (monstereye)
        if ((b.behavior === 'sword' || b.behavior === 'monstereye') && s.enemies.length > 0) {
          const target = s.enemies.find((e) => !b.hitIds.has(e.id) && e.y >= 20);
          if (target) {
            const dx = target.x - b.x;
            const dy = target.y - b.y;
            const dist = Math.hypot(dx, dy) || 1;
            const spd = Math.hypot(b.vx, b.vy) || 680;
            const desiredVx = (dx / dist) * spd;
            const desiredVy = (dy / dist) * spd;
            b.vx += (desiredVx - b.vx) * Math.min(1, dt * 8.5);
            b.vy += (desiredVy - b.vy) * Math.min(1, dt * 8.5);
          }
        }

        // S-curve glide for 纸飞机 (paperplane)
        if (b.behavior === 'paperplane') {
          b.age = (b.age || 0) + dt;
          b.vx = Math.sin((b.age || 0) * 9 + (b.wavePhase || 0)) * 220;
        }

        // Return-trip behavior for 回旋镖 (boomerang) & 香蕉 (banana)
        if (b.behavior === 'boomerang' || b.behavior === 'banana') {
          const stepDist = Math.hypot(b.vx * dt, b.vy * dt);
          b.traveled = (b.traveled || 0) + stepDist;
          if (!b.returning && (b.traveled >= (b.maxDist || 440) || b.y <= 55)) {
            b.returning = true;
            b.hitIds.clear(); // Hit enemies a second time on return trip!
          }
          if (b.returning) {
            const dx = s.vehicleX - b.x;
            const dy = VEHICLE_Y - b.y;
            const dist = Math.hypot(dx, dy) || 1;
            if (dist < 28) continue;
            const spd = 640;
            b.vx = (dx / dist) * spd;
            b.vy = (dy / dist) * spd;
          }
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // Wall-bounce behavior for 风火轮 (wheel) & 篮球 (basketball)
        if ((b.behavior === 'wheel' || b.behavior === 'basketball') && (b.bouncesLeft || 0) > 0) {
          if (b.x < ROAD_LEFT + b.radius) {
            b.x = ROAD_LEFT + b.radius;
            b.vx = Math.abs(b.vx);
            b.bouncesLeft = (b.bouncesLeft || 1) - 1;
            b.hitIds.clear();
          } else if (b.x > ROAD_RIGHT - b.radius) {
            b.x = ROAD_RIGHT - b.radius;
            b.vx = -Math.abs(b.vx);
            b.bouncesLeft = (b.bouncesLeft || 1) - 1;
            b.hitIds.clear();
          }
          if (b.y < 32 && (b.bouncesLeft || 0) > 0) {
            b.y = 32;
            b.vy = Math.abs(b.vy);
            b.bouncesLeft = (b.bouncesLeft || 1) - 1;
            b.hitIds.clear();
          }
        }

        if (
          b.y < -35 ||
          b.y > LOGICAL_H + 30 ||
          b.x < ROAD_LEFT - 16 ||
          b.x > ROAD_RIGHT + 16
        ) {
          continue;
        }

        let consumed = false;

        for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
          const e = s.enemies[ei];
          if (b.hitIds.has(e.id)) continue;
          const isBossUnit = e.kind === 'boss' || e.kind === 'miniboss';
          if (isBossUnit && e.y < 36) continue;
          const dx = b.x - e.x;
          const dy = b.y - e.y;
          const hitRad = e.radius + b.radius;
          if (dx * dx + dy * dy <= hitRad * hitRad) {
            b.hitIds.add(e.id);
            const res = applyEnemyHit(ei, b.damage, b.heroId, b.isCrit, {
              knockback: b.knockback,
              slowSec: b.slowSec,
              slowMult: b.slowMult ?? 0.62,
              burnDps: b.burnDps,
              burnSec: b.burnSec,
            });
            if (res.bossDefeated) return;

            // 财神 bonus coin drop
            if (b.coinDropChance && Math.random() < b.coinDropChance) {
              s.coins += 2;
              addFloatingText(s, e.x, e.y - 10, '+2 金币', '#facc15', 0.95);
            }

            // 水滴 split into 4 mini-droplets
            if (b.behavior === 'droplet') {
              const splitCount = b.splitCount || 4;
              for (let si = 0; si < splitCount; si++) {
                const ang = (si / splitCount) * Math.PI * 2 + Math.PI / 4;
                spawnedSplitBullets.push({
                  id: s.nextId++,
                  x: b.x,
                  y: b.y,
                  vx: Math.cos(ang) * 420,
                  vy: Math.sin(ang) * 420,
                  damage: b.damage * 0.48,
                  heroId: b.heroId,
                  pierceLeft: 0,
                  isCrit: false,
                  hitIds: new Set([e.id]),
                  behavior: 'droplet_mini',
                  radius: 4.5,
                  spin: 0,
                  slowSec: 1.0,
                });
              }
              spawnParticles(s, b.x, b.y, '#38bdf8', 6);
            }

            // 胶囊 / 便便 / 冰茶 shatter into lingering area puddle
            if (b.behavior === 'capsule' || b.behavior === 'poop' || b.behavior === 'icetea') {
              const pKind = b.behavior === 'poop' ? 'poop' : b.behavior === 'icetea' ? 'icetea' : 'acid';
              const pRadius =
                pKind === 'icetea'
                  ? 72 + ((saveRef.current.heroLevels.icetea || 1) - 1) * 6
                  : pKind === 'poop'
                    ? 46 + ((saveRef.current.heroLevels.poop || 1) - 1) * 4
                    : 44 + ((saveRef.current.heroLevels.capsule || 1) - 1) * 4;
              const pLife = pKind === 'icetea' ? 3.8 : pKind === 'poop' ? 3.0 : 3.1;
              s.puddles.push({
                id: s.nextId++,
                kind: pKind,
                x: b.x,
                y: b.y,
                radius: pRadius,
                damage: b.damage * (pKind === 'icetea' ? 0.36 : 0.42),
                heroId: b.heroId,
                life: pLife,
                maxLife: pLife,
                tickTimer: 0.1,
                slowMult: pKind === 'icetea' ? 0.5 : pKind === 'poop' ? 0.65 : undefined,
              });
              spawnParticles(
                s,
                b.x,
                b.y,
                pKind === 'icetea' ? '#38bdf8' : pKind === 'poop' ? '#92400e' : '#4ade80',
                10
              );
            }

            // 电池 EMP radial shockwave burst
            if (b.behavior === 'battery') {
              const empRad = 68 + ((saveRef.current.heroLevels.battery || 1) - 1) * 6;
              s.slashes.push({ kind: 'battery', x: b.x, y: b.y, radius: empRad, life: 0.24, maxLife: 0.24 });
              spawnParticles(s, b.x, b.y, '#facc15', 10);
              for (let k = s.enemies.length - 1; k >= 0; k--) {
                const cand = s.enemies[k];
                if (cand.id === e.id) continue;
                if ((cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= (empRad + cand.radius) ** 2) {
                  const empRes = applyEnemyHit(k, b.damage * 0.65, b.heroId, false);
                  if (empRes.bossDefeated) return;
                }
              }
            }

            // 怪兽之眼 psychic AoE burst on hit
            if (b.behavior === 'monstereye') {
              const psiRad = 56 + ((saveRef.current.heroLevels.monstereye || 1) - 1) * 5;
              spawnParticles(s, b.x, b.y, '#a855f7', 12);
              for (let k = s.enemies.length - 1; k >= 0; k--) {
                const cand = s.enemies[k];
                if (cand.id === e.id) continue;
                if ((cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= (psiRad + cand.radius) ** 2) {
                  const psiRes = applyEnemyHit(k, b.damage * 0.6, b.heroId, false);
                  if (psiRes.bossDefeated) return;
                }
              }
            }

            // 篮球 bounce between enemies
            if (b.behavior === 'basketball' && (b.bouncesLeft || 0) > 0 && s.enemies.length > 1) {
              const nextTarget = s.enemies.find(
                (cand) => !b.hitIds.has(cand.id) && (cand.x - b.x) ** 2 + (cand.y - b.y) ** 2 <= 165 * 165
              );
              if (nextTarget) {
                const dxB = nextTarget.x - b.x;
                const dyB = nextTarget.y - b.y;
                const dB = Math.hypot(dxB, dyB) || 1;
                const spdB = Math.hypot(b.vx, b.vy) || 640;
                b.vx = (dxB / dB) * spdB;
                b.vy = (dyB / dB) * spdB;
                b.bouncesLeft = (b.bouncesLeft || 1) - 1;
              }
            }

            // 插头 chain lightning jumps
            if (b.behavior === 'plug' && (b.chainCount || 0) > 0) {
              const arcPts = [{ x: b.x, y: b.y }];
              const jumpedIds = new Set<number>([e.id]);
              let curX = e.x;
              let curY = e.y;
              for (let ci = 0; ci < (b.chainCount || 3); ci++) {
                let bestIdx = -1;
                let bestDist = 145 * 145;
                for (let k = 0; k < s.enemies.length; k++) {
                  const cand = s.enemies[k];
                  if (jumpedIds.has(cand.id)) continue;
                  const d2 = (cand.x - curX) ** 2 + (cand.y - curY) ** 2;
                  if (d2 < bestDist) {
                    bestDist = d2;
                    bestIdx = k;
                  }
                }
                if (bestIdx === -1) break;
                const jumpTarget = s.enemies[bestIdx];
                jumpedIds.add(jumpTarget.id);
                arcPts.push({ x: jumpTarget.x, y: jumpTarget.y });
                curX = jumpTarget.x;
                curY = jumpTarget.y;
                const chainRes = applyEnemyHit(bestIdx, b.damage * 0.65, b.heroId, false);
                if (chainRes.bossDefeated) return;
              }
              if (arcPts.length > 1) {
                s.lightningArcs.push({ points: arcPts, life: 0.22, maxLife: 0.22 });
              }
            }

            if (b.pierceLeft > 0) {
              b.pierceLeft -= 1;
            } else {
              consumed = true;
              break;
            }
          }
        }
        if (consumed) continue;

        for (let ci = s.crates.length - 1; ci >= 0; ci--) {
          const c = s.crates[ci];
          if (b.hitIds.has(c.id)) continue;
          if (
            b.x > c.x - c.w / 2 - b.radius * 0.4 &&
            b.x < c.x + c.w / 2 + b.radius * 0.4 &&
            b.y > c.y - c.h / 2 - b.radius * 0.4 &&
            b.y < c.y + c.h / 2 + b.radius * 0.4
          ) {
            b.hitIds.add(c.id);
            applyCrateHit(ci, b.damage, b.heroId);
            if (b.behavior === 'capsule') {
              s.puddles.push({
                id: s.nextId++,
                x: b.x,
                y: b.y,
                radius: 42,
                damage: b.damage * 0.42,
                heroId: b.heroId,
                life: 3.0,
                maxLife: 3.0,
                tickTimer: 0.1,
              });
            }
            consumed = true;
            break;
          }
        }

        if (!consumed) {
          survivingBullets.push(b);
        }
      }
      s.bullets = [...survivingBullets, ...spawnedSplitBullets];

      // Update 金箍棒 (wukong) hovering spinning cudgels
      const nextCudgels: CudgelEntity[] = [];
      for (const cud of s.cudgels) {
        cud.spin += dt * 16;
        if (!cud.arrived) {
          const dx = cud.targetX - cud.x;
          const dy = cud.targetY - cud.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= cud.speed * dt + 8) {
            cud.x = cud.targetX;
            cud.y = cud.targetY;
            cud.arrived = true;
            cud.tickTimer = 0;
          } else {
            cud.x += (dx / dist) * cud.speed * dt;
            cud.y += (dy / dist) * cud.speed * dt;
          }
        } else {
          cud.life -= dt;
          cud.tickTimer -= dt;
          if (cud.tickTimer <= 0) {
            cud.tickTimer = 0.28;
            for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
              const e = s.enemies[ei];
              const dx = e.x - cud.x;
              const dy = e.y - cud.y;
              if (dx * dx + dy * dy <= (cud.radius + e.radius) ** 2) {
                const res = applyEnemyHit(ei, cud.damage, cud.heroId, false);
                if (res.bossDefeated) return;
              }
            }
            for (let ci = s.crates.length - 1; ci >= 0; ci--) {
              const c = s.crates[ci];
              if (
                Math.abs(c.x - cud.x) <= cud.radius + c.w * 0.4 &&
                Math.abs(c.y - cud.y) <= cud.radius + c.h * 0.4
              ) {
                applyCrateHit(ci, cud.damage, cud.heroId);
              }
            }
          }
        }
        if (cud.life > 0) nextCudgels.push(cud);
      }
      s.cudgels = nextCudgels;

      // Update 龙卷风 (tornado) roaming vortexes
      const nextTornados: TornadoEntity[] = [];
      for (const td of s.tornados) {
        td.life -= dt;
        td.spin += dt * 18;
        td.x += td.vx * dt;
        td.y += td.vy * dt;
        if (td.x < ROAD_LEFT + td.radius * 0.6) {
          td.x = ROAD_LEFT + td.radius * 0.6;
          td.vx = Math.abs(td.vx);
        } else if (td.x > ROAD_RIGHT - td.radius * 0.6) {
          td.x = ROAD_RIGHT - td.radius * 0.6;
          td.vx = -Math.abs(td.vx);
        }
        if (td.y < 110) {
          td.y = 110;
          td.vy = Math.abs(td.vy) * 0.7;
        } else if (td.y > BARRICADE_Y - 70) {
          td.y = BARRICADE_Y - 70;
          td.vy = -Math.abs(td.vy);
        }
        td.tickTimer -= dt;
        if (td.tickTimer <= 0) {
          td.tickTimer = 0.26;
          for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
            const e = s.enemies[ei];
            const dx = td.x - e.x;
            const dy = td.y - e.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= td.radius + e.radius + 14) {
              if (e.kind !== 'boss' && dist > 6) {
                e.x += (dx / dist) * 12;
                e.y += (dy / dist) * 8;
              }
              const res = applyEnemyHit(ei, td.damage, td.heroId, false);
              if (res.bossDefeated) return;
            }
          }
          for (let ci = s.crates.length - 1; ci >= 0; ci--) {
            const c = s.crates[ci];
            if (Math.abs(c.x - td.x) <= td.radius + c.w * 0.4 && Math.abs(c.y - td.y) <= td.radius + c.h * 0.4) {
              applyCrateHit(ci, td.damage, td.heroId);
            }
          }
        }
        if (td.life > 0) nextTornados.push(td);
      }
      s.tornados = nextTornados;

      // Update lingering puddles (胶囊 / 便便 / 冰茶)
      const nextPuddles: PuddleEntity[] = [];
      for (const p of s.puddles) {
        p.life -= dt;
        p.tickTimer -= dt;
        if (p.tickTimer <= 0) {
          p.tickTimer = 0.3;
          for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
            const e = s.enemies[ei];
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            if (dx * dx + dy * dy <= (p.radius + e.radius) ** 2) {
              const res = applyEnemyHit(
                ei,
                p.damage,
                p.heroId,
                false,
                p.slowMult ? { slowSec: 0.7, slowMult: p.slowMult } : undefined
              );
              if (res.bossDefeated) return;
            }
          }
          for (let ci = s.crates.length - 1; ci >= 0; ci--) {
            const c = s.crates[ci];
            if (
              Math.abs(c.x - p.x) <= p.radius + c.w * 0.35 &&
              Math.abs(c.y - p.y) <= p.radius + c.h * 0.35
            ) {
              applyCrateHit(ci, p.damage, p.heroId);
            }
          }
        }
        if (p.life > 0) nextPuddles.push(p);
      }
      s.puddles = nextPuddles;

      // Decay visual beams, slashes, lightning arcs, and judgements
      s.beams = s.beams.filter((bm) => {
        bm.life -= dt;
        return bm.life > 0;
      });
      s.slashes = s.slashes.filter((sl) => {
        sl.life -= dt;
        return sl.life > 0;
      });
      s.lightningArcs = s.lightningArcs.filter((arc) => {
        arc.life -= dt;
        return arc.life > 0;
      });
      s.judgements = s.judgements.filter((jb) => {
        jb.life -= dt;
        return jb.life > 0;
      });

      // Move Enemies, Apply Slow/Burn DoT & Boss Patterns
      for (let i = s.enemies.length - 1; i >= 0; i--) {
        const e = s.enemies[i];
        e.age += dt;
        const isBossUnit = e.kind === 'boss' || e.kind === 'miniboss';

        // Apply Dragon Burn DoT
        if (e.burnUntil && e.burnUntil > now && e.burnDps && e.burnHeroId) {
          const burnDmg = e.burnDps * dt;
          e.hp -= burnDmg;
          s.heroDamage[e.burnHeroId] = (s.heroDamage[e.burnHeroId] || 0) + burnDmg;
          if (e.hp <= 0) {
            s.kills += 1;
            s.heroKills[e.burnHeroId] = (s.heroKills[e.burnHeroId] || 0) + 1;
            s.coins += e.coinValue;
            soundFX.playPop();
            spawnParticles(s, e.x, e.y, '#ef4444', isBossUnit ? 30 : 8);
            s.enemies.splice(i, 1);
            if (isBossUnit) {
              startBossDeathAnimation(s, e);
              return;
            }
            continue;
          }
        }

        const slowFactor = e.slowUntil && e.slowUntil > now ? e.slowMult || 0.62 : 1;

        if (isBossUnit) {
          if (s.scriptedLossPhase >= 1) {
            e.vx = 0;
            if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
            continue;
          }
          // ===== 七日新鲜感：Boss 机制每帧 tick（仅真身，分身不触发）=====
          if (!e.isPhantom && stage.globalStage >= 4 && stage.mechanic) {
            const bm = stage.mechanic.bossMechanic;
            const hpRatio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
            // 车轮战：按血量切换 护盾→复生→弹反
            let activeSkill = bm;
            if (bm === 'gauntlet') {
              const phase = hpRatio > 0.66 ? 0 : hpRatio > 0.33 ? 1 : 2;
              if (phase !== s.mech.gauntletPhase && now - s.mech.lastPhaseAnnouncedAt > 600) {
                s.mech.gauntletPhase = phase;
                s.mech.lastPhaseAnnouncedAt = now;
                s.mech.bossShieldHp = 0;
                s.mech.reflectUntil = 0;
                const phaseName = phase === 0 ? '潮汐护盾' : phase === 1 ? '亡灵复生' : '晶壳弹反';
                addFloatingText(s, e.x, e.y - 46, `车轮战 · ${phaseName}！`, '#fbbf24', 1.2);
                setBannerNotice(`⚠ ${mapCfg.majorBossName} 切换权能：${phaseName}`);
                window.setTimeout(() => setBannerNotice(null), 1600);
              }
              activeSkill = phase === 0 ? 'shield' : phase === 1 ? 'revive' : 'reflect';
            }
            // 护盾：周期性重新展开
            if (activeSkill === 'shield') {
              if (s.mech.bossShieldHp <= 0) {
                s.mech.shieldSkillTimer -= dt;
                if (s.mech.shieldSkillTimer <= 0) {
                  s.mech.shieldSkillTimer = 11;
                  s.mech.bossShieldMax = Math.round(e.maxHp * 0.14);
                  s.mech.bossShieldHp = s.mech.bossShieldMax;
                  addFloatingText(s, e.x, e.y - 40, '护盾重开！', '#38bdf8', 1.1);
                  spawnParticles(s, e.x, e.y, '#38bdf8', 12);
                }
              }
            }
            // 弹反：周期性进入 3 秒反弹窗口
            if (activeSkill === 'reflect') {
              if (s.mech.reflectUntil <= now) {
                s.mech.reflectTimer -= dt;
                if (s.mech.reflectTimer <= 0) {
                  s.mech.reflectTimer = 8;
                  s.mech.reflectUntil = now + 3000;
                  addFloatingText(s, e.x, e.y - 42, '晶壳弹反 · 暂停输出！', '#fde047', 1.15);
                  spawnParticles(s, e.x, e.y, '#fde047', 12);
                }
              }
            }
          }
          const prevX = e.x;
          const bossState = e.bossState ?? 'patrol';
          const trailColor =
            mapCfg.bossType === 'bee'
              ? '#fde047'
              : mapCfg.bossType === 'puffer'
                ? '#67e8f9'
                : '#fef08a';

          if (bossState === 'sieging') {
            e.siegeElapsed = (e.siegeElapsed ?? 0) + dt;
            const se = e.siegeElapsed;
            const anchorY = e.siegeAnchorY ?? (BARRICADE_Y - e.radius - 16);
            const strikesDone = e.siegeStrikesDone ?? 0;

            // Smooth automatic close-in surge from approach zone to barricade strike distance
            const approachT = Math.min(1, se / 0.65);
            const approachEase = 1 - Math.pow(1 - approachT, 2);
            const entryY = e.returnStartY ?? anchorY;
            const baseAnchorY = entryY + (anchorY - entryY) * approachEase;

            // 2 heavy strikes (damage increased by 1/3: 227 for major boss, 153 for mini-boss)
            if (strikesDone === 0 && se >= 2.0) {
              e.siegeStrikesDone = 1;
              const strikeDmg = e.kind === 'boss' ? 227 : 153;
              s.barricadeHp = Math.max(0, s.barricadeHp - strikeDmg);
              s.screenShake = 10.5;
              soundFX.playDamage();
              spawnParticles(s, e.x, BARRICADE_Y - 2, '#ef4444', 18);
              spawnParticles(s, e.x, BARRICADE_Y - 4, '#fde047', 10);
              addFloatingText(s, e.x, BARRICADE_Y - 28, `防线 -${strikeDmg}`, '#fca5a5', 1.25);
              if (s.barricadeHp <= 0) {
                startPlayerDeathAnimation(s);
                return;
              }
            } else if (strikesDone === 1 && se >= 5.6) {
              e.siegeStrikesDone = 2;
              const strikeDmg = e.kind === 'boss' ? 227 : 153;
              s.barricadeHp = Math.max(0, s.barricadeHp - strikeDmg);
              s.screenShake = 10.5;
              soundFX.playDamage();
              spawnParticles(s, e.x, BARRICADE_Y - 2, '#ef4444', 18);
              spawnParticles(s, e.x, BARRICADE_Y - 4, '#fde047', 10);
              addFloatingText(s, e.x, BARRICADE_Y - 28, `防线 -${strikeDmg}`, '#fca5a5', 1.25);
              if (s.barricadeHp <= 0) {
                startPlayerDeathAnimation(s);
                return;
              }
            }

            // Wind-up pull back + forward slam + recoil
            let slamOffsetY = 0;
            if (se >= 1.3 && se < 2.0) {
              slamOffsetY = -14 * Math.sin(((se - 1.3) / 0.7) * Math.PI * 0.5);
            } else if (se >= 2.0 && se < 2.38) {
              slamOffsetY = 16 * (1 - (se - 2.0) / 0.38);
            } else if (se >= 4.9 && se < 5.6) {
              slamOffsetY = -14 * Math.sin(((se - 4.9) / 0.7) * Math.PI * 0.5);
            } else if (se >= 5.6 && se < 5.98) {
              slamOffsetY = 16 * (1 - (se - 5.6) / 0.38);
            }

            e.y = baseAnchorY + slamOffsetY;
            e.x += Math.sin(se * 3.4) * 14 * dt;
            e.x = Math.max(ROAD_LEFT + 34, Math.min(ROAD_RIGHT - 34, e.x));

            if (se >= 7.6) {
              e.bossState = 'returning';
              e.returnElapsed = 0;
              e.returnStartX = e.x;
              e.returnStartY = e.y;
              e.lane = e.lane === 0 ? 1 : 0;
              e.returnEndX =
                mapCfg.bossType === 'bee'
                  ? LOGICAL_W / 2
                  : e.lane === 0
                    ? leftLaneX
                    : rightLaneX;
              e.returnEndY = 152;
              // Resume Boss minion summoning promptly as Boss ascends
              s.bossSummonTimer = Math.min(s.bossSummonTimer, 0.8);
              const returnCallout =
                mapCfg.bossType === 'bee'
                  ? '蜂王振翅升空！'
                  : mapCfg.bossType === 'puffer'
                    ? '喷流跃回上路！'
                    : '沙暴腾空归位！';
              addFloatingText(s, e.x, e.y - 44, returnCallout, '#7dd3fc', 1.15);
              spawnParticles(s, e.x, e.y + 18, trailColor, 18);
            }
          } else if (bossState === 'returning') {
            const returnDur = 1.65;
            e.returnElapsed = (e.returnElapsed ?? 0) + dt;
            const rawT = Math.min(1, e.returnElapsed / returnDur);
            const ease =
              rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
            const startX = e.returnStartX ?? e.x;
            const startY = e.returnStartY ?? e.y;
            const endX = e.returnEndX ?? LOGICAL_W / 2;
            const endY = e.returnEndY ?? 152;
            const arcDir = startX < LOGICAL_W / 2 ? 1 : -1;
            const curveOffset = Math.sin(rawT * Math.PI) * arcDir * 36;

            e.x = Math.max(
              ROAD_LEFT + 34,
              Math.min(ROAD_RIGHT - 34, startX + (endX - startX) * ease + curveOffset)
            );
            e.y = startY + (endY - startY) * ease;

            // Scenic biome ascending trail
            e.stepDustTimer = (e.stepDustTimer ?? 0) - dt;
            if (e.stepDustTimer <= 0) {
              e.stepDustTimer = 0.045;
              s.particles.push({
                x: e.x + (Math.random() - 0.5) * 32,
                y: e.y + 22 + Math.random() * 14,
                vx: (Math.random() - 0.5) * 34,
                vy: 38 + Math.random() * 34,
                life: 0.45,
                maxLife: 0.45,
                color: trailColor,
                size: 4.4,
              });
            }

            if (rawT >= 1) {
              e.bossState = 'patrol';
              e.age = 2;
              e.nextActionAt = e.age + 3.2;
              e.targetX = endX;
              spawnParticles(s, e.x, e.y + 18, trailColor, 18);
            }
          } else {
            if (e.y < 116 && e.age < 1.6) {
              e.y += 120 * dt;
              e.vx = 0;
            } else {
              const t = Math.max(0, e.age - 1.2);
              if (mapCfg.bossType === 'bee') {
                // Forest Bee Queen glides smoothly across the two forest lanes in a graceful figure-8 patrol
                const desiredX =
                  LOGICAL_W / 2 + Math.sin(t * 1.28) * (RIGHT_LANE_CENTER - LOGICAL_W / 2 + 8);
                e.x += (desiredX - e.x) * Math.min(1, dt * 4.2 * slowFactor);
                if (e.age < 10) {
                  const desiredY = 160 + Math.sin(t * 2.4) * 38;
                  e.y += (desiredY - e.y) * Math.min(1, dt * 3.4 * slowFactor);
                } else {
                  e.y += (21 * dt + Math.sin(t * 2.2) * 12 * dt) * slowFactor;
                }
              } else if (mapCfg.bossType === 'puffer') {
                // Ocean Kraken-Puffer marches lane-by-lane on the bridge tiles, switching lanes every ~4.2s
                if (e.age >= e.nextActionAt) {
                  e.nextActionAt = e.age + 4.2;
                  e.lane = e.lane === 0 ? 1 : 0;
                  spawnParticles(s, e.x, e.y + 22, '#67e8f9', 12);
                }
                const activeLaneCenter = (e.lane ?? 0) === 0 ? leftLaneX : rightLaneX;
                const desiredX = activeLaneCenter + Math.sin(t * 2.0) * 14;
                e.x += (desiredX - e.x) * Math.min(1, dt * 3.4 * slowFactor);
                if (e.age < 10) {
                  const desiredY = 166 + Math.sin(t * 1.05) * 36;
                  e.y += (desiredY - e.y) * Math.min(1, dt * 2.8 * slowFactor);
                } else {
                  e.y += (22 * dt + Math.cos(t * 1.8) * 10 * dt) * slowFactor;
                }
              } else {
                // Desert Pharaoh marches steadily down a sandstone lane, performing sandstorm lane dashes
                if (e.age >= e.nextActionAt) {
                  e.nextActionAt = e.age + 4.0;
                  spawnParticles(s, e.x, e.y + 18, '#fcd34d', 16);
                  e.lane = e.lane === 0 ? 1 : 0;
                  const nextCenter = e.lane === 0 ? leftLaneX : rightLaneX;
                  e.targetX = nextCenter;
                  addFloatingText(s, e.x, e.y - 42, '沙暴横移！', '#fde047', 1.15);
                }
                const laneCenter = (e.lane ?? 0) === 0 ? leftLaneX : rightLaneX;
                const desiredX = (e.targetX ?? laneCenter) + Math.sin(t * 2.6) * 12;
                e.x += (desiredX - e.x) * Math.min(1, dt * 7.5 * slowFactor);
                if (e.age < 10) {
                  const desiredY = 162 + Math.sin(t * 1.45) * 32;
                  e.y += (desiredY - e.y) * Math.min(1, dt * 2.8 * slowFactor);
                } else {
                  e.y += 23 * dt * slowFactor;
                }
              }
              e.x = Math.max(ROAD_LEFT + 34, Math.min(ROAD_RIGHT - 34, e.x));
            }

            // Automatically rush in and attack when approaching the defense barricade (no need to reach the very bottom!)
            if (e.y + e.radius >= BARRICADE_Y - 125) {
              e.bossState = 'sieging';
              e.siegeElapsed = 0;
              e.siegeStrikesDone = 0;
              e.returnStartY = e.y;
              e.siegeAnchorY = BARRICADE_Y - e.radius - 16;
              addFloatingText(s, e.x, e.y - 44, '迫近强攻！', '#fb923c', 1.15);
              spawnParticles(s, e.x, e.y + e.radius * 0.5, '#fb923c', 14);
            }
          }
          e.vx = (e.x - prevX) / Math.max(0.001, dt);

          // Ground contact trail particles matching the current map terrain (during patrol)
          if ((e.bossState ?? 'patrol') === 'patrol') {
            e.stepDustTimer = (e.stepDustTimer ?? 0.35) - dt;
            if (e.stepDustTimer <= 0 && e.y > 40) {
              e.stepDustTimer = mapCfg.bossType === 'bee' ? 0.24 : 0.36;
              s.particles.push({
                x: e.x + (Math.random() - 0.5) * 26,
                y: e.y + (mapCfg.bossType === 'bee' ? 38 : 28),
                vx: -e.vx * 0.12 + (Math.random() - 0.5) * 14,
                vy: -10 - Math.random() * 14,
                life: 0.42,
                maxLife: 0.42,
                color: trailColor,
                size: mapCfg.bossType === 'bee' ? 3.2 : 4.2,
              });
            }
          }
        } else {
          const prevX = e.x;
          const mobLane: 0 | 1 = e.lane ?? (e.x < LOGICAL_W / 2 ? 0 : 1);
          const laneMin = mobLane === 0 ? ROAD_LEFT + 22 : LOGICAL_W / 2 + DIVIDER_HALF + 18;
          const laneMax = mobLane === 0 ? LOGICAL_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;

          if ((e.spawnAnimTimer ?? 0) > 0 && e.spawnAnimDuration) {
            // Summoned minion parabolic leap from Boss to landing lane position
            e.spawnAnimTimer = Math.max(0, (e.spawnAnimTimer ?? 0) - dt);
            const p = 1 - e.spawnAnimTimer / e.spawnAnimDuration;
            const easeOut = 1 - Math.pow(1 - p, 2);
            const sx = e.spawnOriginX ?? e.x;
            const sy = e.spawnOriginY ?? e.y;
            const lx = e.spawnLandX ?? e.x;
            const ly = e.spawnLandY ?? e.y;
            e.x = sx + (lx - sx) * easeOut;
            e.y = sy + (ly - sy) * easeOut;
            if (e.spawnAnimTimer <= 0) {
              spawnParticles(s, e.x, e.y + 12, '#fde047', 6);
            }
          } else {
            // 钻地行为：周期性潜地 1.4 秒（免伤且加速），随后浮出
            let burrowSpeedMult = 1;
            if (e.trait === 'burrower' && !e.isSplit) {
              const cycle = (e.age + e.wobbleOffset) % 5.2;
              const wasBurrowed = (e.burrowUntil ?? 0) > now;
              const isBurrowed = cycle >= 2.4 && cycle < 3.8;
              if (isBurrowed && !wasBurrowed) {
                e.burrowUntil = now + 1400;
                if (now - (e.traitAnnouncedAt ?? 0) > 900) {
                  e.traitAnnouncedAt = now;
                  addFloatingText(s, e.x, e.y - 12, '钻地！', '#a78bfa', 0.9);
                }
              } else if (!isBurrowed) {
                e.burrowUntil = 0;
              }
              burrowSpeedMult = (e.burrowUntil ?? 0) > now ? 1.9 : 1;
            }
            e.y += e.speed * slowFactor * burrowSpeedMult * dt;
            if (e.kind === 'crab') {
              e.x += Math.sin(e.age * 3.4 + e.wobbleOffset) * 24 * slowFactor * dt;
            } else if (e.species === 'agile') {
              e.x += Math.sin(e.age * 4.4 + e.wobbleOffset) * 14 * slowFactor * dt;
            }

            // Steer cleanly around chests ahead in the same lane & enforce solid obstacle collision
            for (const c of s.crates) {
              const halfW = c.w * 0.48;
              const halfH = c.h * 0.46;
              const cTop = c.y - halfH;
              const cBot = c.y + halfH;

              // Predictive side-steering when approaching behind a chest
              if (
                e.y < cBot &&
                cTop - e.y < e.radius + 52 &&
                Math.abs(e.x - c.x) < halfW + e.radius + 8
              ) {
                const leftRoom = c.x - halfW - e.radius - 2 >= laneMin;
                const rightRoom = c.x + halfW + e.radius + 2 <= laneMax;
                let dir = e.x < c.x ? -1 : 1;
                if (dir === -1 && !leftRoom && rightRoom) dir = 1;
                if (dir === 1 && !rightRoom && leftRoom) dir = -1;
                e.x += dir * 95 * slowFactor * dt;
              }

              // Hard Circle-vs-Box push-out so monsters never pass through chests
              const closestX = Math.max(c.x - halfW, Math.min(c.x + halfW, e.x));
              const closestY = Math.max(cTop, Math.min(cBot, e.y));
              const dx = e.x - closestX;
              const dy = e.y - closestY;
              const distSq = dx * dx + dy * dy;
              if (distSq < e.radius * e.radius) {
                const dist = Math.sqrt(distSq);
                if (dist < 0.001) {
                  e.y = cTop - e.radius;
                } else {
                  const overlap = e.radius - dist;
                  e.x += (dx / dist) * overlap;
                  e.y += (dy / dist) * overlap;
                }
              }
            }

            const villagerObstacle = getBossVillagerSolidObstacle(s.bossVillager);
            if (villagerObstacle) {
              pushEnemyOutOfSolidObstacle(
                e,
                villagerObstacle,
                laneMin,
                laneMax,
                slowFactor,
                dt
              );
            }
          }

          e.x = Math.max(laneMin, Math.min(laneMax, e.x));
          e.vx = (e.x - prevX) / Math.max(0.001, dt);

          e.stepDustTimer = (e.stepDustTimer ?? 0.5) - dt;
          if (e.stepDustTimer <= 0 && e.y > 24 && e.y < BARRICADE_Y - 12 && (e.spawnAnimTimer ?? 0) <= 0) {
            e.stepDustTimer = e.species === 'agile' ? 0.55 : 0.72;
            const dustColor =
              mapCfg.bossType === 'puffer'
                ? 'rgba(186, 230, 253, 0.75)'
                : mapCfg.bossType === 'pharaoh'
                  ? 'rgba(253, 230, 138, 0.72)'
                  : 'rgba(217, 198, 152, 0.7)';
            s.particles.push({
              x: e.x + (Math.random() - 0.5) * 10,
              y: e.y + 18,
              vx: (Math.random() - 0.5) * 10,
              vy: -12,
              life: 0.32,
              maxLife: 0.32,
              color: dustColor,
              size: 2.6,
            });
          }
        }

        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 8);

        if (!isBossUnit && e.y + e.radius >= BARRICADE_Y) {
          const isExploder = e.trait === 'exploder' && !e.isSplit;
          const dmg =
            e.kind === 'crab'
              ? Math.round(120 * stage.mobHpMult)
              : isExploder
                ? Math.round(120 * stage.mobHpMult) // 自爆刺豚漏怪惩罚翻倍
                : Math.round(60 * stage.mobHpMult);
          s.barricadeHp = Math.max(0, s.barricadeHp - dmg);
          s.screenShake = isExploder ? 12 : 8;
          soundFX.playDamage();
          spawnParticles(s, e.x, BARRICADE_Y, isExploder ? '#fb923c' : '#ef4444', isExploder ? 20 : 12);
          addFloatingText(
            s,
            e.x,
            BARRICADE_Y - 22,
            isExploder ? `自爆 -${dmg}` : `防线 -${dmg}`,
            isExploder ? '#fdba74' : '#fca5a5',
            1.15
          );
          s.enemies.splice(i, 1);

          if (s.barricadeHp <= 0) {
            startPlayerDeathAnimation(s);
            return;
          }
        }
      }

      // Soft mob-to-mob separation so units routing around chests keep natural spacing
      for (let i = 0; i < s.enemies.length; i++) {
        const a = s.enemies[i];
        if (a.kind === 'boss' || a.kind === 'miniboss' || (a.spawnAnimTimer ?? 0) > 0) continue;
        for (let j = i + 1; j < s.enemies.length; j++) {
          const b = s.enemies[j];
          if (b.kind === 'boss' || b.kind === 'miniboss' || (b.spawnAnimTimer ?? 0) > 0) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = (a.radius + b.radius) * 0.92;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.001 && distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const push = (minDist - dist) * 0.42;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;

            const laneA: 0 | 1 = a.lane ?? (a.x < LOGICAL_W / 2 ? 0 : 1);
            const minA = laneA === 0 ? ROAD_LEFT + 22 : LOGICAL_W / 2 + DIVIDER_HALF + 18;
            const maxA = laneA === 0 ? LOGICAL_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;
            a.x = Math.max(minA, Math.min(maxA, a.x));

            const laneB: 0 | 1 = b.lane ?? (b.x < LOGICAL_W / 2 ? 0 : 1);
            const minB = laneB === 0 ? ROAD_LEFT + 22 : LOGICAL_W / 2 + DIVIDER_HALF + 18;
            const maxB = laneB === 0 ? LOGICAL_W / 2 - DIVIDER_HALF - 18 : ROAD_RIGHT - 22;
            b.x = Math.max(minB, Math.min(maxB, b.x));
          }
        }
      }

      // Move Crates - front crates move first; cage and other crates are solid blockers
      const villagerCrateBlocker = getBossVillagerSolidObstacle(s.bossVillager);
      const orderedCrates = [...s.crates].sort((a, b) => b.y - a.y);
      for (const c of orderedCrates) {
        if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt * 8);

        const nextY = c.y + c.speed * dt;
        let stopY = Number.POSITIVE_INFINITY;

        if (
          villagerCrateBlocker &&
          c.y < villagerCrateBlocker.y &&
          Math.abs(c.x - villagerCrateBlocker.x) <
            c.w * 0.5 + villagerCrateBlocker.halfW
        ) {
          const blockerTop = villagerCrateBlocker.y - villagerCrateBlocker.halfH;
          stopY = Math.min(stopY, blockerTop - c.h / 2 - 2);
        }

        for (const other of orderedCrates) {
          if (other === c || other.y <= c.y) continue;
          if (Math.abs(c.x - other.x) >= (c.w + other.w) * 0.5 - 4) continue;
          stopY = Math.min(stopY, other.y - (c.h + other.h) * 0.5 - 2);
        }

        // 容差 1px：到站后保持在精确停止点，不再出现“前进一步又被拉回”的抖动
        c.y = Number.isFinite(stopY) && nextY >= stopY - 1 ? stopY : nextY;
      }

      separateCrates(s.crates);
      for (let i = s.crates.length - 1; i >= 0; i--) {
        if (s.crates[i].y - s.crates[i].h / 2 > BARRICADE_Y + 20) {
          s.crates.splice(i, 1);
        }
      }

      s.particles = s.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });
      s.floaters = s.floaters.filter((f) => {
        f.y -= 38 * dt;
        f.life -= dt;
        return f.life > 0;
      });
    };

    const renderSimulation = (
      ctx: CanvasRenderingContext2D,
      s: NonNullable<typeof simRef.current>,
      now: number
    ) => {
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.save();

      const shakeX = s.screenShake > 0 ? (Math.random() - 0.5) * s.screenShake : 0;
      const shakeY = s.screenShake > 0 ? (Math.random() - 0.5) * s.screenShake : 0;
      ctx.translate(shakeX, shakeY);

      // Keep the DOM background in lockstep with the canvas objects so the
      // whole battlefield shakes together instead of only the sprites.
      const bgImg = bgImgRef.current;
      const bgCanvas = canvasRef.current;
      if (bgImg && bgCanvas) {
        const cssScaleX = (bgCanvas.clientWidth || LOGICAL_W) / LOGICAL_W;
        const cssScaleY = (bgCanvas.clientHeight || LOGICAL_H) / LOGICAL_H;
        const stretchX =
          mapCfg.bossType === 'bee' ? 1.68 : mapCfg.bossType === 'pharaoh' ? 1.36 : 1.24;
        bgImg.style.transform = `translate(${shakeX * cssScaleX}px, ${shakeY * cssScaleY}px) scaleX(${stretchX}) scale(1.03)`;
      }

      // Enemies & Crates helpers
      const getBiomeMobSpriteKey = (
        species: 'primary' | 'agile' | 'armored'
      ): SpriteKey => {
        if (mapCfg.bossType === 'bee') {
          if (species === 'agile') return 'monster_forest_wasp';
          if (species === 'armored') return 'monster_forest_beetle';
          return 'monster_forest';
        }
        if (mapCfg.bossType === 'pharaoh') {
          if (species === 'agile') return 'monster_desert_scorpion';
          if (species === 'armored') return 'monster_desert_scarab';
          return 'monster_desert';
        }
        if (species === 'agile') return 'monster_ocean_jelly';
        if (species === 'armored') return 'monster_ocean_crab';
        return 'monster_ocean';
      };

      const bossSpriteKey: SpriteKey =
        mapCfg.bossType === 'bee'
          ? 'boss_forest'
          : mapCfg.bossType === 'pharaoh'
            ? 'boss_desert'
            : 'boss_ocean';
      const bossSprite = getCachedSprite(bossSpriteKey);

      // Unified Y-depth sorted list so foreground units & chests always draw cleanly in front of background ones
      type DepthItem =
        | { kind: 'crate'; sortY: number; id: number; crate: CrateEntity }
        | { kind: 'enemy'; sortY: number; id: number; enemy: EnemyEntity }
        | { kind: 'villager'; sortY: number; id: number };

      const depthItems: DepthItem[] = [];
      for (const c of s.crates) {
        depthItems.push({ kind: 'crate', sortY: c.y + c.h * 0.42, id: c.id, crate: c });
      }
      for (const e of s.enemies) {
        const isBoss = e.kind === 'boss' || e.kind === 'miniboss';
        const bossReturning = isBoss && (e.bossState ?? 'patrol') === 'returning';
        const sortY = bossReturning ? 9999 : e.y + e.radius * 0.45;
        depthItems.push({ kind: 'enemy', sortY, id: e.id, enemy: e });
      }
      if (s.bossVillager) {
        depthItems.push({ kind: 'villager', sortY: s.bossVillager.y + 34, id: -1 });
      }
      depthItems.sort((a, b) => a.sortY - b.sortY || a.id - b.id);

      // Pass 1: Ground shadows, halos, elite rings, spawn portals & telegraphs (flat on the road surface)
      for (const item of depthItems) {
        if (item.kind === 'villager') continue;
        if (item.kind === 'crate') {
          const c = item.crate;
          const drawW = c.isGolden ? 78 : 74;
          const drawH = c.isGolden ? 76 : 72;
          const chestY = c.y + 4;
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
          ctx.beginPath();
          ctx.ellipse(c.x, chestY + drawH * 0.36, drawW * 0.42, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          if (c.isRescueCage) {
            const haloAlpha = 0.28 + Math.sin(now * 0.008 + c.id) * 0.1;
            const haloGrad = ctx.createRadialGradient(c.x, chestY, 12, c.x, chestY, 56);
            haloGrad.addColorStop(0, `rgba(74, 222, 128, ${haloAlpha})`);
            haloGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.arc(c.x, chestY, 56, 0, Math.PI * 2);
            ctx.fill();
          } else if (c.isGolden) {
            const haloAlpha = 0.28 + Math.sin(now * 0.007 + c.id) * 0.1;
            const haloGrad = ctx.createRadialGradient(c.x, chestY, 12, c.x, chestY, 58);
            haloGrad.addColorStop(0, `rgba(253, 224, 71, ${haloAlpha})`);
            haloGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.arc(c.x, chestY, 58, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          continue;
        }

        const e = item.enemy;
        ctx.save();
        if (e.kind === 'boss' || e.kind === 'miniboss') {
          const isMajor = e.kind === 'boss';
          const drawSize = isMajor ? 124 : 90;
          const isFlyingBoss = mapCfg.bossType === 'bee';
          const bossState = e.bossState ?? 'patrol';
          const stepPhase = e.age * (isFlyingBoss ? 9 : 6) + e.wobbleOffset;
          const hoverBob =
            bossState === 'sieging'
              ? Math.sin(stepPhase * 0.7) * 2
              : bossState === 'returning'
                ? Math.sin(stepPhase * 1.4) * 3
                : isFlyingBoss
                  ? Math.sin(stepPhase) * 4.5
                  : -Math.abs(Math.sin(stepPhase)) * 4.5;
          const retP = bossState === 'returning' ? Math.min(1, (e.returnElapsed ?? 0) / 1.65) : 0;
          const altArc = bossState === 'returning' ? Math.sin(retP * Math.PI) : 0;

          const shadowOffsetY =
            (isFlyingBoss ? drawSize * 0.48 - hoverBob * 0.7 : drawSize * 0.36) + altArc * 44;
          const shadowScale =
            (isFlyingBoss ? 0.88 - hoverBob * 0.012 : 1.0 - Math.abs(hoverBob) * 0.015) *
            (1 - altArc * 0.34);

          ctx.translate(e.x, e.y + hoverBob - altArc * 16);
          ctx.fillStyle = `rgba(15, 23, 42, ${(0.34 * (1 - altArc * 0.35)).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(
            0,
            shadowOffsetY,
            e.radius * 0.92 * shadowScale,
            e.radius * 0.30 * shadowScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();

          if (bossState === 'sieging') {
            const se = e.siegeElapsed ?? 0;
            if ((se >= 1.3 && se < 2.0) || (se >= 4.9 && se < 5.6)) {
              const pulse = 0.5 + 0.5 * Math.sin(s.battleActiveSec * 22);
              ctx.strokeStyle = `rgba(249, 115, 22, ${(0.55 + pulse * 0.4).toFixed(2)})`;
              ctx.fillStyle = `rgba(239, 68, 68, ${(0.12 + pulse * 0.14).toFixed(2)})`;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.ellipse(
                0,
                BARRICADE_Y - e.y - hoverBob,
                e.radius * (1.1 + pulse * 0.14),
                16,
                0,
                0,
                Math.PI * 2
              );
              ctx.fill();
              ctx.stroke();
            }
          }

          ctx.strokeStyle =
            e.y < 36
              ? 'rgba(56, 189, 248, 0.85)'
              : bossState === 'returning'
                ? 'rgba(56, 189, 248, 0.72)'
                : bossState === 'sieging'
                  ? 'rgba(249, 115, 22, 0.85)'
                  : isMajor
                    ? 'rgba(239, 68, 68, 0.75)'
                    : 'rgba(250, 204, 21, 0.65)';
          ctx.lineWidth = isMajor ? 4 : 3;
          ctx.beginPath();
          ctx.ellipse(
            0,
            shadowOffsetY,
            e.radius * 1.05 * shadowScale,
            e.radius * 0.36 * shadowScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        } else {
          const species: 'primary' | 'agile' | 'armored' =
            e.species || (e.kind === 'crab' ? 'armored' : 'primary');
          const isElite = species === 'armored' || e.kind === 'crab';
          const drawSize = isElite ? 58 : species === 'agile' ? 50 : 48;
          const isSpawning = (e.spawnAnimTimer ?? 0) > 0 && (e.spawnAnimDuration ?? 0) > 0;
          const spawnP = isSpawning ? 1 - (e.spawnAnimTimer ?? 0) / (e.spawnAnimDuration ?? 0.45) : 1;
          const spawnArcY = isSpawning ? -Math.sin(spawnP * Math.PI) * 34 : 0;
          const stepPhase = e.age * (species === 'agile' ? 11 : 7.5) + e.wobbleOffset;
          const hopY = isSpawning ? spawnArcY : -Math.abs(Math.sin(stepPhase)) * (species === 'agile' ? 3.5 : 2.2);

          ctx.translate(e.x, e.y + hopY);
          const shadowAlpha = isSpawning ? 0.16 + 0.14 * spawnP : 0.30;
          const shadowScale = isSpawning ? 0.45 + 0.55 * spawnP : 1;
          ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(
            0,
            drawSize * 0.34 - hopY * 0.65,
            drawSize * 0.34 * shadowScale,
            drawSize * 0.11 * shadowScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();

          if (isSpawning) {
            ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - spawnP * 0.55).toFixed(2)})`;
            ctx.fillStyle = `rgba(253, 224, 71, ${(0.28 * (1 - spawnP)).toFixed(2)})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(
              0,
              drawSize * 0.34 - hopY * 0.65,
              drawSize * (0.3 + spawnP * 0.24),
              drawSize * (0.1 + spawnP * 0.08),
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.stroke();
          }

          if (isElite) {
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.78)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(
              0,
              drawSize * 0.32 - hopY * 0.65,
              drawSize * 0.40 * shadowScale,
              drawSize * 0.14 * shadowScale,
              0,
              0,
              Math.PI * 2
            );
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Boss-Phase Villager Abduction & Post-Boss Rescue Sequence (Rounded Q-Style Wooden Cage)
      // 作为独立的深度参与单位，在 Pass 2 中按 Y 排序绘制，避免怪物无条件盖住被困村民/牢笼
      const drawBossVillagerSequence = () => {
        if (!s.bossVillager) return;
        const bv = s.bossVillager;
        const woodenCageSprite = getCachedSprite('magic_trap_cage') || getCachedSprite('rescue_cage');
        ctx.save();

        if (bv.phase === 'running') {
          const isMoving = bv.moveSpeed > 8;
          const hop = isMoving
            ? -Math.abs(Math.sin(bv.stepPhase)) * 7
            : -Math.abs(Math.sin(bv.age * 8)) * 2.5;
          const leanAngle = isMoving
            ? bv.facingDir * 0.1 + Math.sin(bv.stepPhase * 2) * 0.05
            : Math.sin(bv.age * 14) * 0.04;
          const shadowScale = 1 - Math.min(0.24, Math.abs(hop) * 0.03);

          ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
          ctx.beginPath();
          ctx.ellipse(bv.x, bv.y + 21, 16 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.translate(bv.x, bv.y + hop);
          ctx.rotate(leanAngle);
          ctx.scale(bv.facingDir, 1);
          drawNpcCanvasIcon(ctx, bv.npcId, 0, 0, HERO_DRAW_SIZE);
          ctx.restore();

          // Cartoon sweat droplets popping from head
          for (const dropSide of [-1, 1]) {
            const dOff = ((bv.age * 3 + (dropSide > 0 ? 0.5 : 0)) % 1);
            ctx.save();
            ctx.globalAlpha = 1 - dOff;
            ctx.fillStyle = '#38bdf8';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(bv.x + dropSide * (18 + dOff * 9), bv.y + hop - 14 - dOff * 8, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Comic exclamation bubble: 救命啊！
          const bx = bv.x - 4;
          const by = bv.y + hop - 38;
          ctx.fillStyle = '#fffbeb';
          ctx.strokeStyle = '#3b1e0a';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(bx - 36, by - 13, 72, 24, 10);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(bx - 4, by + 11);
          ctx.lineTo(bx + 2, by + 17);
          ctx.lineTo(bx + 6, by + 11);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('救命啊！', bx, by - 0.5);
        } else if (bv.phase === 'casting' || bv.phase === 'trapped') {
          const vx = bv.x;
          const vy = bv.y;
          const sp = bv.phase === 'casting' ? bv.spellProgress : 1;
          const fallP = bv.phase === 'trapped' ? 1 : Math.max(0, Math.min(1, sp));

          // Ground shadow growing as the sky-drop wooden cage plummets toward the villager
          const shadowScale = bv.phase === 'trapped' ? 1 : 0.28 + fallP * 0.72;
          const shadowAlpha = bv.phase === 'trapped' ? 0.38 : 0.14 + fallP * 0.24;
          ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
          ctx.beginPath();
          ctx.ellipse(vx, vy + 24, 37 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
          ctx.fill();

          // Ground shockwave dust rings expanding outward on cage slam
          for (const gr of bv.groundRings) {
            const gAlpha = Math.max(0, gr.life / gr.maxLife);
            ctx.save();
            ctx.strokeStyle = `rgba(254, 243, 199, ${gAlpha * 0.85})`;
            ctx.lineWidth = 3.5 * gAlpha + 1;
            ctx.beginPath();
            ctx.ellipse(gr.x, gr.y, gr.r, gr.r * 0.38, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Caged villager uses the hero idle breathing: lower body stays planted,
          // no vertical floating bob.
          const villagerBreathe = 0.5 - 0.5 * Math.cos((now / 2600) * Math.PI * 2);
          const villagerIdleSx = 1 + villagerBreathe * 0.025;
          const villagerIdleSy = 1 - villagerBreathe * 0.025;
          ctx.save();
          ctx.translate(vx, vy + 4 + HERO_DRAW_SIZE / 2);
          ctx.scale(villagerIdleSx, villagerIdleSy);
          ctx.translate(0, -HERO_DRAW_SIZE / 2);
          drawNpcCanvasIcon(ctx, bv.npcId, 0, 0, HERO_DRAW_SIZE);
          ctx.restore();

          // Sky-drop Q-style wooden cage animation: drops swiftly from above, then squashes & rebounds on slam
          const dropY = bv.phase === 'casting' ? -460 * Math.pow(1 - fallP, 2.15) : 0;

          let bounceY = 0;
          let scaleX = 1;
          let scaleY = 1;
          let tilt = 0;
          if (bv.phase === 'casting') {
            scaleX = 0.9 + fallP * 0.1;
            scaleY = 1.12 - fallP * 0.12;
            tilt = (1 - fallP) * -0.08;
          } else if (bv.phase === 'trapped' && bv.slamProgress < 1) {
            if (bv.slamProgress < 0.34) {
              const sq = Math.sin((bv.slamProgress / 0.34) * Math.PI);
              scaleX = 1 + sq * 0.2;
              scaleY = 1 - sq * 0.18;
              bounceY = sq * 5;
            } else {
              const rb = Math.sin(((bv.slamProgress - 0.34) / 0.66) * Math.PI);
              scaleX = 1 - rb * 0.05;
              scaleY = 1 + rb * 0.05;
              bounceY = -rb * 8;
            }
          }

          const cageSize = 92;
          ctx.save();
          ctx.translate(vx, vy + dropY + bounceY);
          ctx.rotate(tilt);
          ctx.scale(scaleX, scaleY);
          ctx.globalAlpha = bv.phase === 'casting' ? Math.min(1, 0.72 + fallP * 0.28) : 1;
          if (woodenCageSprite) {
            ctx.drawImage(woodenCageSprite, -cageSize / 2, -cageSize / 2, cageSize, cageSize);
          } else {
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(-32, -34, 64, 68, 21);
            ctx.stroke();
          }
          ctx.restore();

          // Compact status badge cleanly below the top bar
          const badgeY = vy - 52;
          ctx.fillStyle = '#451a03';
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(vx - 46, badgeY - 10, 92, 20, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            bv.phase === 'casting' ? '小心头顶！' : '击退首领营救',
            vx,
            badgeY + 0.5
          );
        } else if (bv.phase === 'rescued') {
          const jumpY = -Math.abs(Math.sin(now * 0.012)) * 12;
          if (bv.shatterProgress < 1) {
            ctx.strokeStyle = `rgba(74, 222, 128, ${1 - bv.shatterProgress})`;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(bv.x, bv.y, 26 + bv.shatterProgress * 54, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(251, 191, 36, ${1 - bv.shatterProgress})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(bv.x, bv.y, 16 + bv.shatterProgress * 42, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
          ctx.beginPath();
          ctx.ellipse(bv.x, bv.y + 22, 18, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          drawNpcCanvasIcon(ctx, bv.npcId, bv.x, bv.y + jumpY, HERO_DRAW_SIZE);

          const bx = bv.x - 6;
          const by = bv.y + jumpY - 40;
          ctx.fillStyle = '#ecfdf5';
          ctx.strokeStyle = '#065f46';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(bx - 52, by - 12, 104, 24, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#047857';
          ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('太感谢你救了我！', bx, by + 0.5);
        }

        // Render billowing cartoon dust clouds across phases (sprint dust + slam dust)
        for (const dp of bv.dustPuffs) {
          const alpha = Math.max(0, Math.min(1, dp.life / dp.maxLife));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = dp.color;
          ctx.strokeStyle = 'rgba(71, 85, 105, 0.38)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(dp.x, dp.y, dp.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      };

      // Pass 2: Sprites & per-unit HUD sorted strictly from back (small Y) to front (large Y)
      for (const item of depthItems) {
        if (item.kind === 'villager') {
          drawBossVillagerSequence();
          continue;
        }
        if (item.kind === 'crate') {
          const c = item.crate;
          const chestY = c.y + 4;
          ctx.save();
          if (c.isRescueCage && c.rescueNpcId) {
            // Render AI-Generated Q-Style Wooden Rescue Cage + Cute Q-Chibi NPC Inside
            const cageSprite = getCachedSprite('rescue_cage');
            const cageSize = 88;
            ctx.save();
            ctx.translate(c.x, chestY);
            if (c.hitFlash > 0) {
              ctx.scale(1 + c.hitFlash * 0.06, 1 - c.hitFlash * 0.05);
            }

            // Soft ground shadow beneath cage
            ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
            ctx.beginPath();
            ctx.ellipse(0, 32, 34, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            if (cageSprite) {
              if (c.hitFlash > 0) {
                ctx.filter = 'brightness(1.42) saturate(1.15)';
              }
              ctx.drawImage(cageSprite, -cageSize / 2, -cageSize / 2 - 2, cageSize, cageSize);
              ctx.filter = 'none';
            } else {
              ctx.fillStyle = c.hitFlash > 0 ? '#92400e' : '#78350f';
              ctx.strokeStyle = '#3b1e0a';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.roundRect(-34, -27, 68, 54, 18);
              ctx.fill();
              ctx.stroke();
            }

            // Cute NPC peeking cheerfully inside the arched doorway
            const bob = Math.sin(now * 0.0085 + c.id) * 1.9;
            drawNpcCanvasIcon(ctx, c.rescueNpcId, 0, 12 + bob, 40);

            // Two subtle brass/wood cage bars framing the sides so NPC face stays clear
            [-13, 13].forEach((bx) => {
              ctx.strokeStyle = 'rgba(59, 30, 10, 0.85)';
              ctx.lineWidth = 4.2;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(bx, -2);
              ctx.lineTo(bx, 28);
              ctx.stroke();

              ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
              ctx.lineWidth = 2.0;
              ctx.beginPath();
              ctx.moveTo(bx, -2);
              ctx.lineTo(bx, 28);
              ctx.stroke();
            });
            ctx.restore();

            // Top Rescue Tag above the padlock arch
            const tagW = 82;
            const tagY = chestY - 47;
            ctx.fillStyle = '#064e3b';
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(c.x - tagW / 2, tagY - 10, tagW, 20, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#bbf7d0';
            ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(c.badgeLabel, c.x, tagY + 0.5);

            // HP label & bar cleanly below cage base so NPC portrait is unobstructed
            const hpStr = `${Math.max(0, Math.ceil(c.hp))}`;
            ctx.font = '800 16px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 4.5;
            ctx.strokeStyle = '#1c1917';
            ctx.fillStyle = '#fef3c7';
            ctx.strokeText(hpStr, c.x, chestY + 33);
            ctx.fillText(hpStr, c.x, chestY + 33);

            const barW = 54;
            const barX = c.x - barW / 2;
            const barY = chestY + 44;
            const hpRatio = Math.max(0, Math.min(1, c.hp / Math.max(1, c.maxHp)));
            ctx.fillStyle = '#1c1917';
            ctx.beginPath();
            ctx.roundRect(barX, barY, barW, 6, 3);
            ctx.fill();
            ctx.fillStyle = '#4ade80';
            if (hpRatio > 0) {
              ctx.beginPath();
              ctx.roundRect(barX + 1, barY + 1, (barW - 2) * hpRatio, 4, 2);
              ctx.fill();
            }
            ctx.restore();
            continue;
          }

          const chestSprite = getCachedSprite(c.isGolden ? 'chest_gold' : 'chest_wood');
          const drawW = c.isGolden ? 78 : 74;
          const drawH = c.isGolden ? 76 : 72;

          ctx.save();
          ctx.translate(c.x, chestY);
          if (c.hitFlash > 0) {
            ctx.scale(1 + c.hitFlash * 0.06, 1 - c.hitFlash * 0.05);
          }
          if (chestSprite) {
            if (c.hitFlash > 0) {
              ctx.filter = 'brightness(1.65) saturate(1.15)';
            }
            ctx.drawImage(chestSprite, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.filter = 'none';
          } else {
            ctx.fillStyle = c.hitFlash > 0 ? '#fef08a' : c.isGolden ? '#eab308' : '#b45309';
            ctx.strokeStyle = '#291509';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, 8);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();

          // Top Buff Tag Pill
          const tagW = c.isGolden && c.rewardHero ? 82 : 68;
          const tagY = chestY - drawH * 0.48;
          ctx.fillStyle = c.isGolden ? '#0f172a' : '#1e293b';
          ctx.strokeStyle = c.isGolden ? '#fde047' : '#fbbf24';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(c.x - tagW / 2, tagY - 10, tagW, 20, 7);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = c.isGolden ? '#fde047' : '#fef3c7';
          ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(c.badgeLabel, c.x, tagY + 0.5);

          // Front HP Readout + Compact Progress Bar
          const hpStr = `${Math.max(0, Math.ceil(c.hp))}`;
          ctx.font = '800 20px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#0f172a';
          ctx.fillStyle = '#ffffff';
          ctx.strokeText(hpStr, c.x, chestY + 14);
          ctx.fillText(hpStr, c.x, chestY + 14);

          const barW = 54;
          const barX = c.x - barW / 2;
          const barY = chestY + 26;
          const hpRatio = Math.max(0, Math.min(1, c.hp / Math.max(1, c.maxHp)));
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, 6, 3);
          ctx.fill();
          ctx.fillStyle = c.isGolden ? '#fde047' : '#fb923c';
          if (hpRatio > 0) {
            ctx.beginPath();
            ctx.roundRect(barX + 1, barY + 1, (barW - 2) * hpRatio, 4, 2);
            ctx.fill();
          }
          ctx.restore();
          continue;
        }

        const e = item.enemy;
        ctx.save();
        if (e.kind === 'boss' || e.kind === 'miniboss') {
          const isMajor = e.kind === 'boss';
          const drawSize = isMajor ? 124 : 90;
          const isFlyingBoss = mapCfg.bossType === 'bee';
          const bossState = e.bossState ?? 'patrol';
          const stepPhase = e.age * (isFlyingBoss ? 9 : 6) + e.wobbleOffset;
          const hoverBob =
            bossState === 'sieging'
              ? Math.sin(stepPhase * 0.7) * 2
              : bossState === 'returning'
                ? Math.sin(stepPhase * 1.4) * 3
                : isFlyingBoss
                  ? Math.sin(stepPhase) * 4.5
                  : -Math.abs(Math.sin(stepPhase)) * 4.5;

          const retP = bossState === 'returning' ? Math.min(1, (e.returnElapsed ?? 0) / 1.65) : 0;
          const altArc = bossState === 'returning' ? Math.sin(retP * Math.PI) : 0;
          const returnScale = 1 + altArc * 0.24;

          let siegeStretchX = 1;
          let siegeStretchY = 1;
          if (bossState === 'sieging') {
            const se = e.siegeElapsed ?? 0;
            if ((se >= 1.3 && se < 2.0) || (se >= 4.9 && se < 5.6)) {
              siegeStretchX = 0.94;
              siegeStretchY = 1.07;
            } else if ((se >= 2.0 && se < 2.38) || (se >= 5.6 && se < 5.98)) {
              siegeStretchX = 1.09;
              siegeStretchY = 0.91;
            }
          }

          const leanTilt = Math.max(
            -0.18,
            Math.min(
              0.18,
              (e.vx || 0) * 0.0018 + Math.sin(stepPhase) * (isFlyingBoss ? 0.03 : 0.05)
            )
          );
          const stretchY = (isFlyingBoss ? 1 : 1 + Math.sin(stepPhase * 2) * 0.035) * siegeStretchY * returnScale;
          const stretchX = (isFlyingBoss ? 1 : 1 - Math.sin(stepPhase * 2) * 0.035) * siegeStretchX * returnScale;

          ctx.translate(e.x, e.y + hoverBob - altArc * 16);

          // Translucent motion afterimages during scenic return ascent
          if (bossState === 'returning' && bossSprite) {
            for (const ghostIdx of [2, 1]) {
              ctx.save();
              ctx.globalAlpha = ghostIdx === 2 ? 0.16 : 0.28;
              ctx.translate(0, ghostIdx * 16);
              ctx.rotate(leanTilt * 0.8);
              ctx.scale(stretchX * 0.94, stretchY * 0.94);
              ctx.drawImage(bossSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
              ctx.restore();
            }
          }

          ctx.save();
          ctx.rotate(leanTilt);
          ctx.scale(stretchX, stretchY);
          if (bossSprite) {
            if (e.hitFlash > 0) {
              ctx.filter = 'brightness(1.65) contrast(1.1)';
            }
            ctx.drawImage(bossSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            ctx.filter = 'none';
          } else {
            ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : isMajor ? '#ef4444' : '#f59e0b';
            ctx.strokeStyle = '#3d2314';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();

          // Stage 3 Scripted Enraged Iron-Armor Shield Aura
          if (s.scriptedLossPhase >= 1) {
            const shieldPulse = 0.72 + Math.sin(now * 0.018) * 0.25;
            ctx.save();
            ctx.strokeStyle = s.scriptedLossPhase >= 2 ? '#ef4444' : '#facc15';
            ctx.lineWidth = 4.5;
            ctx.globalAlpha = shieldPulse;
            ctx.beginPath();
            ctx.arc(0, 0, drawSize * 0.48, 0, Math.PI * 2);
            ctx.stroke();

            ctx.rotate(now * 0.004);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 2.4;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.arc(0, 0, drawSize * 0.54, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }

          // Following Boss HP bar + Role Tag directly above the Boss unit (top HUD overlay stays removed)
          const bossBarW = isMajor ? 76 : 64;
          const bossBarH = 7;
          const bossBarY = Math.max(-e.y + 18, -drawSize / 2 - 11);
          const hpRatio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));

          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-bossBarW / 2, bossBarY, bossBarW, bossBarH, 3.5);
          ctx.fill();
          ctx.stroke();

          if (hpRatio > 0) {
            const fillW = Math.max(3, (bossBarW - 2) * hpRatio);
            const barGrad = ctx.createLinearGradient(-bossBarW / 2, 0, bossBarW / 2, 0);
            if (s.scriptedLossPhase >= 1) {
              barGrad.addColorStop(0, '#f59e0b');
              barGrad.addColorStop(1, '#fef08a');
            } else if (isMajor) {
              barGrad.addColorStop(0, '#ef4444');
              barGrad.addColorStop(0.55, '#f97316');
              barGrad.addColorStop(1, '#facc15');
            } else {
              barGrad.addColorStop(0, '#0284c7');
              barGrad.addColorStop(1, '#38bdf8');
            }
            ctx.fillStyle = barGrad;
            ctx.beginPath();
            ctx.roundRect(-bossBarW / 2 + 1, bossBarY + 1, fillW, bossBarH - 2, 2.5);
            ctx.fill();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
            ctx.fillRect(-bossBarW / 2 + 2, bossBarY + 1.2, Math.max(0, fillW - 2), 1.6);
          }

          ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#0f172a';
          ctx.fillStyle =
            s.scriptedLossPhase >= 1
              ? '#fda4af'
              : bossState === 'sieging'
                ? '#fb923c'
                : bossState === 'returning'
                  ? '#7dd3fc'
                  : isMajor
                    ? '#fde047'
                    : '#7dd3fc';
          const roleTag =
            s.scriptedLossPhase >= 2
              ? '狂暴碾压'
              : s.scriptedLossPhase === 1
                ? '狂暴护甲 · 免疫'
                : e.y < 36
                  ? '登场护盾'
                  : bossState === 'sieging'
                    ? '强攻防线'
                    : bossState === 'returning'
                      ? '升空归位'
                      : isMajor
                        ? '大Boss'
                        : '小Boss';
          ctx.strokeText(roleTag, 0, bossBarY - 4);
          ctx.fillText(roleTag, 0, bossBarY - 4);
        } else {
          const species: 'primary' | 'agile' | 'armored' =
            e.species || (e.kind === 'crab' ? 'armored' : 'primary');
          const isElite = species === 'armored' || e.kind === 'crab';
          const drawSize = isElite ? 58 : species === 'agile' ? 50 : 48;
          const mobSprite = getCachedSprite(getBiomeMobSpriteKey(species));
          const isSpawning = (e.spawnAnimTimer ?? 0) > 0 && (e.spawnAnimDuration ?? 0) > 0;
          const spawnP = isSpawning ? 1 - (e.spawnAnimTimer ?? 0) / (e.spawnAnimDuration ?? 0.45) : 1;
          const spawnArcY = isSpawning ? -Math.sin(spawnP * Math.PI) * 34 : 0;
          const spawnScale = isSpawning
            ? spawnP < 0.72
              ? 0.25 + (spawnP / 0.72) * 0.92
              : 1.17 - ((spawnP - 0.72) / 0.28) * 0.17
            : 1;

          const stepPhase = e.age * (species === 'agile' ? 11 : 7.5) + e.wobbleOffset;
          const hopY = isSpawning ? spawnArcY : -Math.abs(Math.sin(stepPhase)) * (species === 'agile' ? 3.5 : 2.2);
          const walkTilt = isSpawning
            ? (1 - spawnP) * (e.wobbleOffset % 2 === 0 ? -0.35 : 0.35)
            : Math.max(
                -0.12,
                Math.min(0.12, Math.sin(stepPhase) * 0.07 + (e.vx || 0) * 0.0018)
              );
          const squashY = (1 + Math.sin(stepPhase * 2) * 0.045) * spawnScale;
          const squashX = (1 - Math.sin(stepPhase * 2) * 0.045) * spawnScale;

          ctx.translate(e.x, e.y + hopY);

          ctx.save();
          if (isSpawning) {
            ctx.globalAlpha = Math.min(1, 0.25 + spawnP * 1.4);
          }
          ctx.rotate(walkTilt);
          ctx.scale(squashX, squashY);
          if (mobSprite) {
            if (e.hitFlash > 0) {
              ctx.filter = 'brightness(1.7)';
            }
            ctx.drawImage(mobSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            ctx.filter = 'none';
          } else {
            ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : isElite ? '#a855f7' : '#4ade80';
            ctx.strokeStyle = '#3d2314';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();

          if (e.hp < e.maxHp) {
            const barW = isElite ? 34 : 30;
            const barY = drawSize * 0.45 + 2;
            ctx.fillStyle = 'rgba(15,23,42,0.88)';
            ctx.beginPath();
            ctx.roundRect(-barW / 2, barY, barW, 5, 2.5);
            ctx.fill();
            ctx.fillStyle = isElite ? '#c084fc' : '#22c55e';
            ctx.beginPath();
            ctx.roundRect(
              -barW / 2 + 1,
              barY + 1,
              Math.max(0, (barW - 2) * Math.max(0, e.hp / e.maxHp)),
              3,
              1.5
            );
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Lingering puddles (胶囊毒雾 / 便便臭沼 / 冰茶冰域)
      for (const p of s.puddles) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.7, p.life / p.maxLife);
        if (p.kind === 'icetea') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
          ctx.strokeStyle = '#7dd3fc';
        } else if (p.kind === 'poop') {
          ctx.fillStyle = 'rgba(146, 64, 14, 0.42)';
          ctx.strokeStyle = '#a16207';
        } else {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
          ctx.strokeStyle = '#4ade80';
        }
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Roaming Tornados (龙卷风)
      for (const td of s.tornados) {
        ctx.save();
        ctx.translate(td.x, td.y);
        ctx.globalAlpha = Math.min(0.88, td.life / 0.5);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, td.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let ring = 0; ring < 3; ring++) {
          ctx.rotate(td.spin * (ring % 2 === 0 ? 0.6 : -0.6));
          ctx.strokeStyle = ring === 0 ? '#f8fafc' : '#94a3b8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, td.radius * (0.35 + ring * 0.24), 0, Math.PI * 1.4);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Flashlight illuminated cones & Laserbeam columns
      for (const bm of s.beams) {
        ctx.save();
        const alpha = Math.max(0, bm.life / bm.maxLife);
        if (bm.kind === 'laser') {
          const halfW = (bm.width || 28) / 2;
          const grad = ctx.createLinearGradient(bm.x - halfW, 0, bm.x + halfW, 0);
          grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
          grad.addColorStop(0.5, `rgba(165, 243, 252, ${0.9 * alpha})`);
          grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(bm.x - halfW, bm.y - bm.range, halfW * 2, bm.range);
          ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * alpha})`;
          ctx.fillRect(bm.x - 3, bm.y - bm.range, 6, bm.range);
        } else {
          const topHalfW = Math.tan(bm.halfAngle) * bm.range;
          const grad = ctx.createLinearGradient(bm.x, bm.y, bm.x, bm.y - bm.range);
          grad.addColorStop(0, `rgba(254, 240, 138, ${0.55 * alpha})`);
          grad.addColorStop(1, `rgba(56, 189, 248, ${0.06 * alpha})`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(bm.x, bm.y);
          ctx.lineTo(bm.x - topHalfW, bm.y - bm.range);
          ctx.lineTo(bm.x + topHalfW, bm.y - bm.range);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Vine, Dragon & Battery EMP Sweeps
      for (const sl of s.slashes) {
        ctx.save();
        const alpha = Math.max(0, sl.life / sl.maxLife);
        ctx.globalAlpha = alpha;
        if (sl.kind === 'battery') {
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(sl.x, sl.y, sl.radius * (1.05 - alpha * 0.45), 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sl.x, sl.y, sl.radius * (0.7 - alpha * 0.2), 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = sl.kind === 'vine' ? '#22c55e' : '#ef4444';
          ctx.lineWidth = sl.kind === 'vine' ? 10 : 16;
          ctx.beginPath();
          ctx.arc(sl.x, sl.y + 40, sl.radius, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          ctx.strokeStyle = sl.kind === 'vine' ? '#bbf7d0' : '#fde047';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(sl.x, sl.y + 36, sl.radius - 6, Math.PI * 1.2, Math.PI * 1.8);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Holy Judgement Pillars (圣器裁决光柱)
      for (const jb of s.judgements) {
        ctx.save();
        const alpha = Math.max(0, jb.life / jb.maxLife);
        const grad = ctx.createLinearGradient(jb.x - 18, 0, jb.x + 18, 0);
        grad.addColorStop(0, 'rgba(96, 165, 250, 0)');
        grad.addColorStop(0.5, `rgba(224, 242, 254, ${0.85 * alpha})`);
        grad.addColorStop(1, 'rgba(96, 165, 250, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(jb.x - 20, 0, 40, jb.y + 12);
        ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(jb.x, jb.y, 26 * (1 - alpha * 0.4), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Chain Lightning Arcs (插头连锁闪电)
      for (const arc of s.lightningArcs) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, arc.life / arc.maxLife);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        arc.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else {
            const mx = (arc.points[idx - 1].x + pt.x) / 2 + (Math.random() - 0.5) * 14;
            const my = (arc.points[idx - 1].y + pt.y) / 2 + (Math.random() - 0.5) * 14;
            ctx.lineTo(mx, my);
            ctx.lineTo(pt.x, pt.y);
          }
        });
        ctx.stroke();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // Hovering Spinning 金箍棒 Cudgels
      for (const cud of s.cudgels) {
        ctx.save();
        ctx.translate(cud.x, cud.y);
        const halfLen = cud.arrived ? cud.radius : Math.max(24, cud.radius * 0.65);
        const staffH = Math.max(9, Math.round(halfLen * 0.2));
        const capW = Math.max(10, Math.round(halfLen * 0.24));

        if (cud.arrived) {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, cud.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.rotate(cud.spin);
        // Cudgel staff sized to match AoE diameter (2 * cud.radius when arrived)
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-halfLen, -staffH / 2, halfLen * 2, staffH, staffH / 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-halfLen, -staffH / 2 - 1.5, capW, staffH + 3);
        ctx.strokeRect(-halfLen, -staffH / 2 - 1.5, capW, staffH + 3);
        ctx.fillRect(halfLen - capW, -staffH / 2 - 1.5, capW, staffH + 3);
        ctx.strokeRect(halfLen - capW, -staffH / 2 - 1.5, capW, staffH + 3);
        ctx.restore();
      }

      // Q-Style Biome Defense Barricade at BARRICADE_Y
      // Draw it before projectiles so bullets stay visible while passing the line.
      {
        ctx.save();
        const barLeft = ROAD_LEFT - 14;
        const barW = ROAD_RIGHT - ROAD_LEFT + 28;
        const barY = BARRICADE_Y - 12;
        const hpRatio = Math.max(0, s.barricadeHp / Math.max(1, s.maxBarricadeHp));
        const isDamaged = hpRatio < 0.45;
        const mainFill =
          mapCfg.bossType === 'puffer'
            ? '#0e7490'
            : mapCfg.bossType === 'pharaoh'
              ? '#d97706'
              : '#b45309';
        const topHighlight =
          mapCfg.bossType === 'puffer'
            ? '#22d3ee'
            : mapCfg.bossType === 'pharaoh'
              ? '#fcd34d'
              : '#f59e0b';

        // Ground shadow under barricade
        ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
        ctx.beginPath();
        ctx.roundRect(barLeft + 2, barY + 11, barW - 4, 16, 8);
        ctx.fill();

        // Main plump rounded barrier beams
        ctx.fillStyle = mainFill;
        ctx.strokeStyle = '#3d2314';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(barLeft, barY + 3, barW, 18, 9);
        ctx.fill();
        ctx.stroke();

        // Soft glossy highlight strip
        ctx.fillStyle = topHighlight;
        ctx.globalAlpha = isDamaged ? 0.32 : 0.48;
        ctx.beginPath();
        ctx.roundRect(barLeft + 10, barY + 6, barW - 20, 5, 2.5);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Cute rounded defense posts & caps along the bridge
        const postCount = 5;
        for (let pi = 0; pi < postCount; pi++) {
          const px = barLeft + 10 + ((barW - 20) * pi) / (postCount - 1);
          ctx.fillStyle =
            mapCfg.bossType === 'puffer'
              ? '#155e75'
              : mapCfg.bossType === 'pharaoh'
                ? '#b45309'
                : '#92400e';
          ctx.strokeStyle = '#3d2314';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.roundRect(px - 8, barY - 6, 16, 28, 7);
          ctx.fill();
          ctx.stroke();

          // Cute rounded cap stud
          ctx.fillStyle = topHighlight;
          ctx.beginPath();
          ctx.arc(px, barY - 1, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Distinct Projectile Visuals per Weapon
      for (const b of s.bullets) {
        ctx.save();
        ctx.translate(b.x, b.y);
        switch (b.behavior) {
          case 'needle': {
            const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
            ctx.rotate(ang);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, 8);
            ctx.quadraticCurveTo(5, 16, -2, 22);
            ctx.stroke();
            ctx.fillStyle = '#f8fafc';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(3, 8);
            ctx.lineTo(-3, 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          }
          case 'caishen':
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-7, -5, 14, 10, 4);
            ctx.fill();
            ctx.stroke();
            break;
          case 'sword':
          case 'wanbing': {
            const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
            ctx.rotate(ang);
            ctx.fillStyle = b.behavior === 'wanbing' ? '#fde047' : '#38bdf8';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -13);
            ctx.lineTo(4.5, 6);
            ctx.lineTo(-4.5, 6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(-6, 5, 12, 3);
            break;
          }
          case 'icepalm':
            ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
            ctx.strokeStyle = '#ecfeff';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, b.radius * 0.78, Math.PI * 0.9, Math.PI * 2.1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          case 'wheel':
            ctx.rotate(b.spin);
            ctx.fillStyle = '#ef4444';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(0, 0, b.radius * 0.55, 0, Math.PI * 2);
            ctx.fill();
            break;
          case 'boomerang':
            ctx.rotate(b.spin);
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(4, -4);
            ctx.lineTo(12, 0);
            ctx.lineTo(4, 4);
            ctx.lineTo(0, 12);
            ctx.lineTo(-4, 4);
            ctx.lineTo(-12, 0);
            ctx.lineTo(-4, -4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          case 'cleaver':
            ctx.rotate(b.spin);
            ctx.fillStyle = '#cbd5e1';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.fillRect(-8, -10, 16, 13);
            ctx.strokeRect(-8, -10, 16, 13);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-3, 3, 6, 8);
            break;
          case 'droplet':
          case 'droplet_mini':
            ctx.fillStyle = '#38bdf8';
            ctx.strokeStyle = '#0369a1';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          case 'fist':
            ctx.fillStyle = '#ea580c';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(-11, -11, 22, 22, 6);
            ctx.fill();
            ctx.stroke();
            break;
          case 'capsule':
            ctx.rotate(b.spin * 0.5);
            ctx.fillStyle = '#22c55e';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-5, -9, 10, 18, 5);
            ctx.fill();
            ctx.stroke();
            break;
          case 'plug':
            ctx.fillStyle = '#60a5fa';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.fillRect(-6, -7, 12, 14);
            ctx.strokeRect(-6, -7, 12, 14);
            ctx.fillStyle = '#fde047';
            ctx.fillRect(-4, -12, 2.5, 5);
            ctx.fillRect(1.5, -12, 2.5, 5);
            break;
          case 'luckycat':
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          case 'poop':
            ctx.rotate(b.spin * 0.4);
            ctx.fillStyle = '#92400e';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          case 'fireman':
            ctx.fillStyle = '#f97316';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(0, 1, 4.5, 0, Math.PI * 2);
            ctx.fill();
            break;
          case 'pea':
            ctx.fillStyle = '#84cc16';
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          case 'sausage':
            ctx.fillStyle = '#dc2626';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(-5, -11, 10, 22, 5);
            ctx.fill();
            ctx.stroke();
            break;
          case 'fan':
            ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, b.radius * 0.85, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
            break;
          case 'icicle': {
            const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
            ctx.rotate(ang);
            ctx.fillStyle = '#7dd3fc';
            ctx.strokeStyle = '#0369a1';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, -13);
            ctx.lineTo(4.5, 8);
            ctx.lineTo(-4.5, 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          }
          case 'icetea':
            ctx.rotate(b.spin * 0.6);
            ctx.fillStyle = '#b45309';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-5, -9, 10, 18, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(-4, -3, 8, 6);
            break;
          case 'paperplane': {
            const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
            ctx.rotate(ang);
            ctx.fillStyle = '#f8fafc';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(9, 8);
            ctx.lineTo(0, 4);
            ctx.lineTo(-9, 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          }
          case 'battery':
            ctx.rotate(b.spin * 0.5);
            ctx.fillStyle = '#2563eb';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.fillRect(-5, -8, 10, 16);
            ctx.strokeRect(-5, -8, 10, 16);
            ctx.fillStyle = '#fde047';
            ctx.fillRect(-5, -8, 10, 5);
            break;
          case 'banana':
            ctx.rotate(b.spin);
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0.2, Math.PI * 1.15);
            ctx.lineTo(-2, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          case 'tianlong':
            ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.arc(0, 0, b.radius * 0.72, Math.PI, Math.PI * 2);
            ctx.lineTo(b.radius * 0.45, 16);
            ctx.lineTo(-b.radius * 0.45, 16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          case 'basketball':
            ctx.rotate(b.spin);
            ctx.fillStyle = '#ea580c';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-b.radius, 0);
            ctx.lineTo(b.radius, 0);
            ctx.stroke();
            break;
          case 'monstereye':
            ctx.fillStyle = '#9333ea';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fef2f2';
            ctx.beginPath();
            ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
            ctx.fill();
            break;
          case 'trieye': {
            const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
            ctx.rotate(ang);
            ctx.fillStyle = '#c084fc';
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(-3, -12, 6, 24, 3);
            ctx.fill();
            ctx.stroke();
            break;
          }
          default:
            ctx.fillStyle = b.isCrit ? '#fef08a' : '#eab308';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-4, -9, 8, 17, 4);
            ctx.fill();
            ctx.stroke();
            break;
        }
        ctx.restore();
      }

      // Boss Death Cinematic Body & Light Rays (before vehicle so confetti/rays layer naturally)
      if (s.endingAnim?.type === 'boss_death') {
        const anim = s.endingAnim;
        const t = anim.elapsed;
        const drawSize = anim.bossIsMajor ? 128 : 92;

        // Victory Sunburst / Overload Rays
        if (t < 4.8) {
          const rayAlpha =
            t < 3.12
              ? Math.min(0.85, t / 2.2)
              : Math.max(0, 0.85 * (1 - (t - 3.12) / 1.5));
          const rayLen = t < 3.12 ? 95 + t * 58 : 260 + (t - 3.12) * 40;
          ctx.save();
          ctx.translate(anim.bossX, anim.bossY);
          ctx.rotate(t * (t < 3.12 ? 1.1 : 0.4));
          const rayCount = 12;
          for (let ri = 0; ri < rayCount; ri++) {
            const ang = (Math.PI * 2 * ri) / rayCount;
            const spread = ri % 2 === 0 ? 0.11 : 0.06;
            ctx.fillStyle =
              ri % 2 === 0
                ? `rgba(253, 224, 71, ${rayAlpha * 0.42})`
                : `rgba(251, 113, 133, ${rayAlpha * 0.28})`;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(ang - spread) * rayLen, Math.sin(ang - spread) * rayLen);
            ctx.lineTo(Math.cos(ang + spread) * rayLen, Math.sin(ang + spread) * rayLen);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // Boss Sprite Distress, Fractures & Implosion -> Dissolution
        if (t < 3.5) {
          ctx.save();
          const jitterAmp = t < 2.85 ? 2.5 + t * 2.2 : 1.5;
          const jx = Math.sin(t * 92) * jitterAmp;
          const jy = Math.cos(t * 78) * jitterAmp;
          let scale = 1;
          let alpha = 1;
          if (t < 2.85) {
            scale = 1 + 0.16 * (t / 2.85) + Math.sin(t * 24) * 0.03;
          } else if (t < 3.12) {
            const p = (t - 2.85) / 0.27;
            scale = 1.16 * (1 - p * 0.64);
          } else {
            const p = (t - 3.12) / 0.38;
            scale = 0.42 + p * 1.4;
            alpha = Math.max(0, 1 - p);
          }

          ctx.translate(anim.bossX + jx, anim.bossY + jy);
          ctx.rotate(Math.sin(t * 19) * (t < 2.85 ? 0.12 : 0.35));
          ctx.scale(scale, scale);
          ctx.globalAlpha = alpha;

          // Bright overheat flash & sprite
          const strobe = Math.sin(t * 36) > 0.35 || t > 2.65;
          if (bossSprite) {
            if (strobe) {
              ctx.filter = 'brightness(2.1) saturate(1.4)';
            }
            ctx.drawImage(bossSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            ctx.filter = 'none';
          } else {
            ctx.fillStyle = strobe ? '#fffbeb' : '#ef4444';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, anim.bossRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // Internal glowing energy cracks across Boss silhouette
          if (t > 0.35 && t < 3.15) {
            const crackCount = Math.min(8, 2 + Math.floor(t * 2.4));
            ctx.strokeStyle = '#fffbeb';
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 10;
            ctx.lineWidth = 2.6;
            for (let ci = 0; ci < crackCount; ci++) {
              const ca = ci * 0.85 + 0.3;
              const rMid = anim.bossRadius * 0.42;
              const rEnd = anim.bossRadius * 0.88;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(
                Math.cos(ca + 0.18) * rMid,
                Math.sin(ca + 0.18) * rMid
              );
              ctx.lineTo(Math.cos(ca) * rEnd, Math.sin(ca) * rEnd);
              ctx.stroke();
            }
            ctx.shadowBlur = 0;
          }

          // Implosion inward ring (2.85s -> 3.12s)
          if (t >= 2.85 && t < 3.12) {
            const p = (t - 2.85) / 0.27;
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 5 * (1 - p * 0.4);
            ctx.beginPath();
            ctx.arc(0, 0, anim.bossRadius * (1.7 - p * 1.45), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Breached Barricade Hazard Glow during Player Death
      if (s.endingAnim?.type === 'player_death') {
        const t = s.endingAnim.elapsed;
        const breachAlpha = 0.45 + Math.sin(t * 14) * 0.2;
        ctx.save();
        const grad = ctx.createLinearGradient(ROAD_LEFT, BARRICADE_Y - 12, ROAD_LEFT, BARRICADE_Y + 18);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        grad.addColorStop(0.5, `rgba(239, 68, 68, ${breachAlpha})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(ROAD_LEFT, BARRICADE_Y - 12, ROAD_RIGHT - ROAD_LEFT, 30);
        ctx.restore();
      }

      // Player Battle Hero
      ctx.save();
      const playerAnim = s.endingAnim?.type === 'player_death' ? s.endingAnim : null;
      const bossWinBounce =
        s.endingAnim?.type === 'boss_death' && s.endingAnim.elapsed >= 3.5
          ? -Math.abs(Math.sin((s.endingAnim.elapsed - 3.5) * 6.5)) * 9
          : 0;
      const vShakeX = playerAnim && playerAnim.elapsed < 1.3 ? Math.sin(playerAnim.elapsed * 85) * 3.5 : 0;
      const vTilt =
        playerAnim && playerAnim.elapsed >= 1.15
          ? -0.14 * Math.min(1, (playerAnim.elapsed - 1.15) / 0.45)
          : playerAnim
            ? Math.sin(playerAnim.elapsed * 32) * 0.05
            : 0;
      const vDrop =
        playerAnim && playerAnim.elapsed >= 1.15
          ? 6 * Math.min(1, (playerAnim.elapsed - 1.15) / 0.45)
          : 0;

      // Movement sway: no foot animation, just a gentle lean + squash/lift.
      // Idle uses the same breathing track as the homeland NPC idle animation.
      const moveDelta = s.targetX - s.vehicleX;
      const isHeroMoving = !playerAnim && Math.abs(moveDelta) > 1.2;
      const moveDir = moveDelta < 0 ? -1 : 1;
      const walkPhase = Math.sin(now * 0.022);
      const breathe = 0.5 - 0.5 * Math.cos((now / 2600) * Math.PI * 2);
      const poseRot = isHeroMoving ? moveDir * (0.055 + walkPhase * 0.035) : 0;
      const poseSx = isHeroMoving ? 1.01 - Math.abs(walkPhase) * 0.03 : 1 + breathe * 0.025;
      const poseSy = isHeroMoving ? 0.97 + Math.abs(walkPhase) * 0.06 : 1 - breathe * 0.025;
      const poseTy = isHeroMoving ? -Math.abs(walkPhase) * 2.5 : 0;

      ctx.translate(s.vehicleX + vShakeX, VEHICLE_Y + bossWinBounce + vDrop + poseTy);
      if (vTilt !== 0) ctx.rotate(vTilt);

      // Celebratory golden spotlight behind chariot after Boss supernova
      if (s.endingAnim?.type === 'boss_death' && s.endingAnim.elapsed >= 3.4) {
        ctx.save();
        ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
        ctx.beginPath();
        ctx.ellipse(0, HERO_DRAW_SIZE * 0.2, HERO_DRAW_SIZE * 0.56, HERO_DRAW_SIZE * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Ground contact shadow under hero's feet
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, HERO_DRAW_SIZE / 2 - 2, HERO_DRAW_SIZE * 0.28, HERO_DRAW_SIZE * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();

      // Battle hero sprite (falls back cleanly if still decoding)
      const heroSprite = getCachedSprite('hero_battle');
      ctx.save();
      ctx.translate(0, HERO_DRAW_SIZE / 2);
      ctx.rotate(poseRot);
      ctx.scale(poseSx, poseSy);
      ctx.translate(0, -HERO_DRAW_SIZE / 2);
      if (heroSprite) {
        if (playerAnim && playerAnim.elapsed >= 1.15) {
          ctx.filter = 'brightness(0.55) contrast(1.18) saturate(0.42)';
        } else if (playerAnim && Math.sin(playerAnim.elapsed * 32) > 0.4) {
          ctx.filter = 'brightness(1.35)';
        }
        ctx.drawImage(
          heroSprite,
          -HERO_DRAW_SIZE / 2,
          -HERO_DRAW_SIZE / 2,
          HERO_DRAW_SIZE,
          HERO_DRAW_SIZE
        );
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = playerAnim && playerAnim.elapsed >= 1.15 ? '#64748b' : '#93c5fd';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -18, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-16, 8, 32, 42, 12);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Scorched blast crater & glowing ember cracks during Player Death
      if (playerAnim && playerAnim.elapsed >= 1.15) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, -18, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-20, -16);
        ctx.lineTo(-4, -2);
        ctx.lineTo(14, -12);
        ctx.moveTo(-8, 12);
        ctx.lineTo(16, 20);
        ctx.stroke();
      }
      ctx.restore();

      for (const p of s.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const f of s.floaters) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life * 2);
        ctx.font = `800 ${Math.round(15 * f.scale)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0f172a';
        ctx.fillStyle = f.color;
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      // Ending Animation Overlay: Vignette, Shockwaves, Physical Debris, Parachute Heroes, Flash & Banner
      if (s.endingAnim) {
        const anim = s.endingAnim;

        // Cinematic Radial Vignette
        if (anim.vignetteAlpha > 0) {
          ctx.save();
          const vGrad = ctx.createRadialGradient(
            LOGICAL_W / 2,
            anim.type === 'boss_death' ? anim.bossY : VEHICLE_Y,
            70,
            LOGICAL_W / 2,
            LOGICAL_H / 2,
            460
          );
          vGrad.addColorStop(0, 'rgba(0,0,0,0)');
          vGrad.addColorStop(
            1,
            anim.type === 'boss_death'
              ? `rgba(15, 23, 42, ${anim.vignetteAlpha})`
              : `rgba(45, 8, 16, ${anim.vignetteAlpha})`
          );
          ctx.fillStyle = vGrad;
          ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
          ctx.restore();
        }

        // Expanding Shockwave Rings
        for (const sw of anim.shockwaves) {
          const alpha = Math.max(0, sw.life / sw.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = sw.lineWidth * (0.4 + alpha * 0.6);
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Physical Debris: Wheels, Shards, Bolts, Spinning Coins & Stars
        for (const d of anim.debris) {
          const alpha = Math.min(1, (d.life / d.maxLife) * 2.2);
          ctx.save();
          ctx.translate(d.x, d.y);
          ctx.globalAlpha = alpha;
          if (d.shape === 'coin') {
            const spinScale = Math.max(0.25, Math.abs(Math.cos(d.rot)));
            ctx.scale(spinScale, 1);
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, d.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(-d.size * 0.25, -d.size * 0.25, d.size * 0.35, 0, Math.PI * 2);
            ctx.fill();
          } else if (d.shape === 'wheel') {
            ctx.rotate(d.rot);
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(-6, -9, 12, 18, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fb923c';
            ctx.beginPath();
            ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (d.shape === 'star') {
            ctx.rotate(d.rot);
            ctx.fillStyle = d.color;
            ctx.strokeStyle = d.stroke;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            for (let si = 0; si < 8; si++) {
              const r = si % 2 === 0 ? d.size * 1.25 : d.size * 0.48;
              const sa = (Math.PI * si) / 4;
              if (si === 0) ctx.moveTo(Math.cos(sa) * r, Math.sin(sa) * r);
              else ctx.lineTo(Math.cos(sa) * r, Math.sin(sa) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (d.shape === 'bolt') {
            ctx.rotate(d.rot);
            ctx.fillStyle = d.color;
            ctx.strokeStyle = d.stroke;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-d.size * 0.7, -d.size * 0.4, d.size * 1.4, d.size * 0.8, 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.rotate(d.rot);
            ctx.fillStyle = d.color;
            ctx.strokeStyle = d.stroke;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-d.size, -d.size * 0.5);
            ctx.lineTo(d.size * 0.9, -d.size * 0.3);
            ctx.lineTo(d.size * 0.3, d.size * 0.9);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }

        // Ejected Heroes with Cute Parachutes during Player Defeat
        for (const eh of anim.ejectedHeroes) {
          const cfg = HEROES[eh.heroId];
          ctx.save();
          ctx.translate(eh.x, eh.y);
          ctx.rotate(eh.rot);
          if (eh.age >= 0.32) {
            // Parachute strings
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-12, -20);
            ctx.lineTo(-4, -4);
            ctx.moveTo(12, -20);
            ctx.lineTo(4, -4);
            ctx.moveTo(0, -22);
            ctx.lineTo(0, -5);
            ctx.stroke();
            // Striped canopy dome
            ctx.fillStyle = '#fef08a';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, -20, 14, Math.PI, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(0, -20, 7, Math.PI, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
          }
          const ehIcon = getCachedHeroIcon(eh.heroId);
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#0b0d14';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (ehIcon) {
            ctx.drawImage(ehIcon, -9.5, -9.5, 19, 19);
          } else {
            ctx.fillStyle = cfg?.accentColor || '#38bdf8';
            ctx.beginPath();
            ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Screen Impact Flash
        if (anim.flashAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = anim.flashAlpha;
          ctx.fillStyle = anim.flashColor;
          ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
          ctx.restore();
        }

        // Dramatic Comic Callout Banner
        const t = anim.elapsed;
        if (anim.type === 'boss_death') {
          let label = '';
          let bannerColor = '#fde047';
          let bannerScale = 1;
          let bannerAlpha = 1;
          if (t >= 0.12 && t < 2.2) {
            label = '首领击破！';
            const p = Math.min(1, (t - 0.12) / 0.25);
            bannerScale = p < 1 ? 0.6 + Math.sin(p * Math.PI * 0.7) * 0.52 : 1;
            if (t > 1.8) bannerAlpha = Math.max(0, 1 - (t - 1.8) / 0.4);
          } else if (t >= 3.35 && t < 4.75) {
            label = '防线大捷 · 胜利！';
            bannerColor = '#4ade80';
            const p = Math.min(1, (t - 3.35) / 0.28);
            bannerScale = p < 1 ? 0.5 + Math.sin(p * Math.PI * 0.72) * 0.62 : 1;
            if (t > 4.45) bannerAlpha = Math.max(0, 1 - (t - 4.45) / 0.3);
          }
          if (label) {
            ctx.save();
            ctx.translate(LOGICAL_W / 2, 345);
            ctx.scale(bannerScale, bannerScale);
            ctx.globalAlpha = bannerAlpha;
            ctx.font = '800 28px Fredoka, "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 7;
            ctx.strokeStyle = '#0b0d14';
            ctx.strokeText(label, 0, 0);
            ctx.fillStyle = bannerColor;
            ctx.fillText(label, 0, 0);
            ctx.restore();
          }
        } else {
          let label = '';
          let bannerAlpha = 1;
          if (t >= 0.15 && t < 1.25) {
            label = '⚠ 防线被攻破！';
            bannerAlpha = 0.7 + Math.sin(t * 18) * 0.3;
          } else if (t >= 1.55 && t < 2.95) {
            label = '战车损毁 · 紧急撤离';
            bannerAlpha = Math.min(1, (t - 1.55) / 0.3) * (t > 2.65 ? (2.95 - t) / 0.3 : 1);
          }
          if (label) {
            ctx.save();
            ctx.translate(LOGICAL_W / 2, 370);
            ctx.globalAlpha = Math.max(0, bannerAlpha);
            ctx.font = '800 24px Fredoka, "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 7;
            ctx.strokeStyle = '#0b0d14';
            ctx.strokeText(label, 0, 0);
            ctx.fillStyle = '#fda4af';
            ctx.fillText(label, 0, 0);
            ctx.restore();
          }
        }
      }

      // ===== 七日新鲜感：机制视觉光环（画在实体之上，提供清晰反馈）=====
      if (stage.globalStage >= 4 && stage.mechanic) {
        for (const e of s.enemies) {
          const isBoss = e.kind === 'boss' || e.kind === 'miniboss';
          if (isBoss && !e.isPhantom && s.mech.bossShieldHp > 0) {
            const pulse = 0.55 + 0.25 * Math.sin(now * 0.006);
            ctx.save();
            ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius + 12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = `rgba(125, 211, 252, ${(pulse * 0.5).toFixed(2)})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius + 20, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          if (isBoss && !e.isPhantom && s.mech.reflectUntil > now) {
            ctx.save();
            ctx.translate(e.x, e.y);
            ctx.rotate(now * 0.002);
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
            ctx.lineWidth = 3;
            for (let k = 0; k < 6; k++) {
              ctx.beginPath();
              ctx.arc(0, 0, e.radius + 16, (k * Math.PI) / 3, (k * Math.PI) / 3 + 0.34);
              ctx.stroke();
            }
            ctx.restore();
          }
          if (e.isPhantom) {
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.8)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius + 8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          if (!isBoss && (e.shieldHp ?? 0) > 0) {
            ctx.save();
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.9)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.radius + 6, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
            ctx.restore();
          }
          if (!isBoss && e.burrowUntil && e.burrowUntil > now) {
            ctx.save();
            ctx.strokeStyle = 'rgba(167, 139, 250, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(e.x, e.y + 14, e.radius * 1.2, e.radius * 0.45, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          if (!isBoss && e.trait === 'exploder' && e.y > BARRICADE_Y - 150) {
            const blink = 0.5 + 0.5 * Math.sin(now * 0.03);
            ctx.save();
            ctx.fillStyle = `rgba(251, 146, 60, ${(0.35 + blink * 0.5).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(e.x, e.y - e.radius, 4 + blink * 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          // 第6关：治疗图腾——绿色水晶光环 + 引导进度环 + 向上飘的回血十字
          if (e.isTotem) {
            const ph = e.healPhase ?? 0;
            const pulse = 0.6 + 0.3 * Math.sin(ph * 5);
            ctx.save();
            ctx.strokeStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
            ctx.lineWidth = 3;
            for (let k = 0; k < 3; k++) {
              ctx.beginPath();
              ctx.arc(e.x, e.y, e.radius + 6 + k * 6, ph * 1.5 + k * 2, ph * 1.5 + k * 2 + 1.5);
              ctx.stroke();
            }
            // 引导进度环（对齐战车时填充）
            const cp = e.channelProgress ?? 0;
            if (cp > 0) {
              ctx.strokeStyle = '#86efac';
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.arc(e.x, e.y, e.radius + 4, -Math.PI / 2, -Math.PI / 2 + cp * Math.PI * 2);
              ctx.stroke();
            }
            // 回血十字
            ctx.fillStyle = '#86efac';
            for (let k = 0; k < 2; k++) {
              const fy = e.y - ((ph * 40 + k * 30) % 60);
              ctx.fillRect(e.x - 2, fy - 6, 4, 12);
              ctx.fillRect(e.x - 6, fy - 2, 12, 4);
            }
            ctx.restore();
          }
          // 第6关：冲锋怪——橙色速度拖尾
          if (e.isRusher) {
            ctx.save();
            ctx.strokeStyle = 'rgba(251, 146, 60, 0.7)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(e.x - 7, e.y - e.radius);
            ctx.lineTo(e.x - 7, e.y - e.radius - 18);
            ctx.moveTo(e.x + 7, e.y - e.radius);
            ctx.lineTo(e.x + 7, e.y - e.radius - 18);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // ===== 第6关：激光锁定（蓄力预警红柱 / 扫射红激光）=====
      if (stage.globalStage === 6 && s.mech.laserPhase !== 'idle') {
        const m = s.mech;
        // 激光上下各留一个画布高度的余量：从 -LOGICAL_H 到 2*LOGICAL_H，
        // 这样分辨率/缩放比例/顶部溢出怎么变，激光都贯穿全屏不会断在半空
        const beamTop = -LOGICAL_H;
        const beamH = LOGICAL_H * 3;
        const beamBottom = beamTop + beamH;
        ctx.save();
        if (m.laserPhase === 'warn') {
          const blink = 0.35 + 0.35 * Math.sin(now * 0.018);
          const grad = ctx.createLinearGradient(m.laserX - 26, 0, m.laserX + 26, 0);
          grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
          grad.addColorStop(0.5, `rgba(239, 68, 68, ${blink.toFixed(2)})`);
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(m.laserX - 26, beamTop, 52, beamH);
          ctx.strokeStyle = `rgba(254, 202, 202, ${(blink + 0.25).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(m.laserX, beamTop);
          ctx.lineTo(m.laserX, beamBottom);
          ctx.stroke();
        } else {
          // fire：亮红贯穿激光（穿透全屏直到战车脚下，让玩家清楚看到激光会扫过自己）
          const grad = ctx.createLinearGradient(m.laserX - 22, 0, m.laserX + 22, 0);
          grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
          grad.addColorStop(0.5, 'rgba(254, 226, 226, 0.95)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(m.laserX - 22, beamTop, 44, beamH);
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.fillRect(m.laserX - 3, beamTop, 6, beamH);
        }
        ctx.restore();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [mapCfg.bossType, maxBarricadeHp, mode, stage]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!simRef.current || simRef.current.paused || simRef.current.endingAnim) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    simRef.current.targetX = Math.max(ROAD_LEFT + 16, Math.min(ROAD_RIGHT - 16, relX));
  };

  const maxDmg = Math.max(1, ...damageStats.map((d) => d.damage));

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      <img
        ref={bgImgRef}
        src={mapCfg.battleBg}
        alt={mapCfg.name}
        referrerPolicy="no-referrer"
        onLoad={() => {
          bgReadyRef.current = true;
          setBgReady(true);
        }}
        onError={() => {
          bgReadyRef.current = true;
          setBgReady(true);
        }}
        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-200 ${bgReady ? 'opacity-100' : 'opacity-0'} ${mapCfg.bgFilterClass}`}
      />

      <canvas
        ref={canvasRef}
        width={LOGICAL_W}
        height={LOGICAL_H}
        onPointerDown={handlePointerMove}
        onPointerMove={handlePointerMove}
        className="relative z-10 w-full h-full touch-none cursor-crosshair"
      />

      {/* Top-Left Pause */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            setPaused((p) => !p);
          }}
          className="w-11 h-11 rounded-xl bg-slate-700/90 hover:bg-slate-600 border-[2.5px] border-slate-900 shadow-md flex items-center justify-center text-white active:scale-95 transition"
          aria-label="暂停游戏"
        >
          {paused ? <Play className="w-5 h-5 fill-white" /> : <Pause className="w-5 h-5 fill-white" />}
        </button>
      </div>

      {/* Right HUD: Active Hero Class Portrait + 3 Loadout Slots */}
      <div className="absolute top-14 right-3 z-20 flex flex-col items-center gap-2">
        {getTutorialUiFlags(save.tutorialStep).showBattleStatsBtn && (
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setShowStats((v) => !v);
            }}
            className="w-12 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border-2 border-slate-600 flex flex-col items-center text-white shadow"
          >
            <BarChart3 className="w-4 h-4 text-cyan-300" />
            <span className="text-[10px] font-bold mt-0.5">统计</span>
          </button>
        )}

        {/* Equipped Loadout Slots (up to 4) */}
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: getHeroMaxSlotCount(save) }).map((_, slotIdx) => {
            const heroId = equippedLoadout[slotIdx];
            if (!heroId) {
              return (
                <div
                  key={`empty-${slotIdx}`}
                  className="w-11 h-11 rounded-xl bg-slate-900/60 border-2 border-dashed border-slate-600 flex items-center justify-center text-[9px] font-bold text-slate-400"
                >
                  空位
                </div>
              );
            }
            return (
              <div
                key={`${heroId}-${slotIdx}`}
                className="relative w-11 h-11 rounded-xl bg-slate-900/90 border-2 border-amber-400 ring-1 ring-amber-400/35 flex items-center justify-center shadow"
                title={`${HEROES[heroId]?.name || heroId}（出战中）`}
              >
                <HeroAvatar heroId={heroId} size={30} />
                <span className="absolute -bottom-1 px-1 rounded text-[8px] font-extrabold leading-tight border bg-emerald-500 border-slate-950 text-slate-950">
                  {slotIdx + 1}号
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Center Stage + Coins HUD */}
      <div className="absolute top-3 inset-x-0 z-20 flex flex-col items-center gap-1.5 pointer-events-none px-14">
        <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-slate-950/75 border border-slate-700 text-white">
          <span className="text-xs font-extrabold text-cyan-300">
            第{stage.globalStage}关 {stage.isMajorBoss ? '· 大Boss' : ''}
          </span>
          <div className="flex items-center gap-1 text-xs font-bold">
            <ResourceIcon type="coin" size={16} />
            <span className="font-num text-amber-300">{coinsEarned}</span>
          </div>
          {overdriveSec > 0 && (
            <span className="font-num text-xs font-extrabold text-rose-300">
              狂暴 {overdriveSec}s
            </span>
          )}
        </div>
      </div>

      {/* Bottom-Left Barricade Hearts & Numeric HP Bar */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-col gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950/65 border border-slate-700/70 pointer-events-none">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => {
            const filledHearts = Math.ceil((barricadeHp / maxBarricadeHp) * 5);
            return (
              <Heart
                key={i}
                className={`w-4 h-4 transition-transform ${
                  i < filledHearts
                    ? 'text-rose-500 fill-rose-500 drop-shadow'
                    : 'text-slate-600 fill-slate-800 scale-90'
                }`}
              />
            );
          })}
          <span className="font-num text-[11px] font-extrabold text-white ml-1">
            {barricadeHp}/{maxBarricadeHp}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-emerald-400 transition-all duration-150"
            style={{
              width: `${Math.max(0, Math.min(100, (barricadeHp / maxBarricadeHp) * 100))}%`,
            }}
          />
        </div>
      </div>

      {/* Wave Notice */}
      {bannerNotice && !bossWarningActive && (
        <div className="absolute top-28 inset-x-0 z-20 flex justify-center pointer-events-none px-4">
          <div className="px-5 py-2 rounded-xl bg-slate-950/85 border-2 border-amber-400 text-amber-300 font-extrabold text-sm shadow-xl">
            {bannerNotice}
          </div>
        </div>
      )}

      {/* AI-Generated Artistic Boss Warning Banner */}
      {bossWarningActive && !endResult && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 animate-danger-vignette"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, transparent 52%, rgba(220, 38, 38, 0.42) 100%)',
            }}
          />
          <div className="pointer-events-none absolute top-[21%] inset-x-0 z-30 flex items-center justify-center px-4">
            <img
              src={bossWarningUrl || GAME_IMAGES.bossWarningArt}
              alt="BOSS来袭警示"
              referrerPolicy="no-referrer"
              className="w-[84%] max-w-[330px] h-auto object-contain animate-boss-warning drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
            />
          </div>
        </>
      )}

      {/* Live Damage Stats */}
      {showStats && (
        <div className="absolute top-16 right-16 z-30 w-56 rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-3 text-[#2b180c] shadow-[0_6px_0_rgba(74,43,19,0.55),0_16px_40px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between pb-1.5 border-b-2 border-[#dfc39b]">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-[#4a2b13]">实时伤害统计</span>
              <span className="font-num text-[10px] font-extrabold text-amber-300 bg-[#3d2312] border border-[#8b5a2b] px-1.5 py-0.5 rounded tabular-nums">
                {liveDps.toLocaleString()}/s
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowStats(false)}
              className="text-[11px] font-bold text-[#7c4d25] hover:text-[#2b180c] cursor-pointer"
            >
              关闭
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {damageStats.map((st) => (
              <div key={st.heroId} className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-[#2b180c]">{HEROES[st.heroId].name}</span>
                  <span className="font-num text-[#c2410c] font-extrabold tabular-nums">
                    {st.damage.toLocaleString()} · {(st.dps || 0).toLocaleString()}/s
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#faeed6] border border-[#dfc39b] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#fbbf24] to-[#d97706]"
                    style={{ width: `${Math.round((st.damage / maxDmg) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {paused && !endResult && (
        <div className="absolute inset-0 z-40 bg-[#24150c]/70 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-5 text-[#2b180c] text-center space-y-3 shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)]">
            <h3 className="font-display text-xl font-black text-[#4a2b13]">战斗已暂停</h3>
            <p className="text-xs font-bold text-[#7c4d25] bg-[#faeed6] border border-[#dfc39b] rounded-xl px-3 py-1.5 font-num tabular-nums">
              第 {stage.globalStage} 关 · 进度 {progressPct}% · 防线耐久 {barricadeHp}/{maxBarricadeHp}
            </p>
            <div className="pt-1 space-y-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setPaused(false);
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-[#2b180c]" />
                <span>继续战斗</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  initSimulation();
                }}
                className="w-full py-2.5 rounded-xl bg-[#4a2b13] hover:bg-[#5e381b] text-amber-100 border-2 border-[#3d2312] shadow-[0_3px_0_#2b180c] active:translate-y-0.5 font-black text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重新开始</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onExitToLobby();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 text-white border-2 border-[#4a2b13] shadow-[0_3px_0_#4a2b13] active:translate-y-0.5 font-black text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>撤退返回主界面</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory / Defeat Settlement Modal */}
      {endResult && (
        <div className="absolute inset-0 z-40 bg-[#24150c]/75 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-4 text-[#2b180c] text-center space-y-3 shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)]">
            <div
              className={`rounded-xl px-3 py-2.5 border-2 ${
                endResult.victory
                  ? 'bg-[#3d2312] border-[#8b5a2b]'
                  : 'bg-[#431b1b] border-[#8b3a3a]'
              }`}
            >
              <div className="inline-block px-2 py-0.5 rounded bg-black/25 text-[10px] font-black tracking-wider text-amber-200/90">
                {endResult.victory ? '胜利结算' : '失败结算'}
              </div>
              <h3
                className={`font-display text-2xl font-black mt-0.5 ${
                  endResult.victory ? 'text-amber-300' : 'text-rose-300'
                }`}
              >
                {endResult.victory ? '防线守护成功！' : '防线被攻破了'}
              </h3>
              <p className="text-[11px] font-semibold text-amber-100/85 mt-0.5 font-num tabular-nums">
                第 {stage.globalStage} 关（{mapCfg.name}）· 进度 {endResult.progressPct}% · 击退 {endResult.kills} 怪
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-[#faeed6] border-[1.5px] border-[#dfc39b] flex items-center justify-center gap-2">
                <ResourceIcon type="coin" size={22} />
                <span className="font-num font-black text-[#c2410c] tabular-nums">
                  +{endResult.coinsEarned}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#faeed6] border-[1.5px] border-[#dfc39b] flex items-center justify-center gap-2">
                <ResourceIcon type="gem" size={22} />
                <span className="font-num font-black text-emerald-700 tabular-nums">
                  +{endResult.gemsEarned}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-1.5 text-left">
              <div className="text-[11px] font-black text-[#4a2b13]">武器输出贡献</div>
              {damageStats.map((st) => (
                <div key={st.heroId} className="flex justify-between text-xs font-bold">
                  <span className="text-[#2b180c]">{HEROES[st.heroId]?.name || st.heroId}</span>
                  <span className="font-num font-extrabold text-[#c2410c] tabular-nums">
                    {st.damage} 伤害
                  </span>
                </div>
              ))}
            </div>

            {(() => {
              const materialEntries = endResult.materialDrops
                ? MATERIAL_TIER_ORDER.filter((tier) => (endResult.materialDrops?.[tier] || 0) > 0)
                : [];
              const weaponShardEntries =
                endResult.victory && endResult.shardDrops
                  ? (Object.entries(endResult.shardDrops) as [HeroId, number][]).filter(
                      ([, amt]) => amt > 0
                    )
                  : [];
              const rescuedNpcEntries = endResult.rescuedNpcs || [];
              const npcShardEntries = endResult.npcShardDrops
                ? (Object.entries(endResult.npcShardDrops) as [NpcId, number][]).filter(
                    ([, amt]) => amt > 0
                  )
                : [];

              const hasAnyItemDrops =
                materialEntries.length > 0 ||
                weaponShardEntries.length > 0 ||
                rescuedNpcEntries.length > 0 ||
                npcShardEntries.length > 0;

              if (!hasAnyItemDrops) return null;

              const getRarityBg = (rarity?: WeaponRarity) =>
                rarity === 'mythic'
                  ? 'bg-gradient-to-b from-[#fb7185] via-[#e11d48] to-[#9f1239]'
                  : rarity === 'rare'
                    ? 'bg-gradient-to-b from-[#fde047] via-[#eab308] to-[#b45309]'
                    : rarity === 'epic'
                      ? 'bg-gradient-to-b from-[#c084fc] via-[#a855f7] to-[#7e22ce]'
                      : rarity === 'uncommon'
                        ? 'bg-gradient-to-b from-[#22d3ee] via-[#0ea5e9] to-[#0284c7]'
                        : 'bg-gradient-to-b from-[#9ef01a] via-[#70e000] to-[#38b000]';

              const materialRarityMap: Record<MaterialTier, WeaponRarity> = {
                green: 'common',
                blue: 'uncommon',
                purple: 'epic',
                gold: 'rare',
              };

              return (
                <div className="p-2.5 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] text-left">
                  <div className="text-[11px] font-black text-[#4a2b13] mb-2">
                    获得物品
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {rescuedNpcEntries.map((npcId) => {
                      const npc = NPCS[npcId];
                      return (
                        <div
                          key={`rescue-${npcId}`}
                          title={`${npc?.name || npcId}（新获取）`}
                          aria-label={`${npc?.name || npcId}（新获取）`}
                          className={`relative w-13 h-13 rounded-xl border-2 border-[#0b0d14] ${getRarityBg(npc?.rarity)} shadow-[0_2px_0_#0b0d14] flex items-center justify-center overflow-hidden`}
                        >
                          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.28)_0%,transparent_68%)]" />
                          <NpcAvatar npcId={npcId} size={40} className="relative z-10" />
                          <span className="absolute top-0 right-0 z-20 pointer-events-none px-1 py-[1.5px] rounded-bl-md bg-gradient-to-b from-rose-400 to-red-600 border-b border-l border-[#0b0d14] font-display text-[8px] font-black tracking-tight text-white leading-none shadow-sm">
                            NEW
                          </span>
                        </div>
                      );
                    })}

                    {weaponShardEntries.map(([id, amt]) => {
                      const hero = HEROES[id];
                      return (
                        <div
                          key={`wshard-${id}`}
                          title={`${hero?.name || id}碎片 ×${amt}`}
                          aria-label={`${hero?.name || id}碎片 ×${amt}`}
                          className={`relative w-13 h-13 rounded-xl border-2 border-[#0b0d14] ${getRarityBg(hero?.rarity)} shadow-[0_2px_0_#0b0d14] flex items-center justify-center overflow-hidden`}
                        >
                          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.28)_0%,transparent_68%)]" />
                          <HeroAvatar heroId={id} size={36} className="relative z-10" />
                          <span className="absolute top-0.5 left-0.5 z-20 pointer-events-none">
                            <ShardIcon size={13} />
                          </span>
                          <span className="absolute bottom-0.5 right-1 z-20 font-num text-[11px] font-extrabold text-white text-stroke-dark leading-none tabular-nums">
                            ×{amt}
                          </span>
                        </div>
                      );
                    })}

                    {npcShardEntries.map(([npcId, amt]) => {
                      const npc = NPCS[npcId];
                      return (
                        <div
                          key={`nshard-${npcId}`}
                          title={`${npc?.name || npcId}碎片 ×${amt}`}
                          aria-label={`${npc?.name || npcId}碎片 ×${amt}`}
                          className={`relative w-13 h-13 rounded-xl border-2 border-[#0b0d14] ${getRarityBg(npc?.rarity)} shadow-[0_2px_0_#0b0d14] flex items-center justify-center overflow-hidden`}
                        >
                          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.28)_0%,transparent_68%)]" />
                          <NpcAvatar npcId={npcId} size={40} className="relative z-10" />
                          <span className="absolute top-0.5 left-0.5 z-20 pointer-events-none">
                            <ShardIcon size={13} />
                          </span>
                          <span className="absolute bottom-0.5 right-1 z-20 font-num text-[11px] font-extrabold text-white text-stroke-dark leading-none tabular-nums">
                            ×{amt}
                          </span>
                        </div>
                      );
                    })}

                    {materialEntries.map((tier) => {
                      const amt = endResult.materialDrops?.[tier] || 0;
                      const mat = MATERIAL_TIERS[tier];
                      return (
                        <div
                          key={`mat-${tier}`}
                          title={`${mat.name} ×${amt}`}
                          aria-label={`${mat.name} ×${amt}`}
                          className={`relative w-13 h-13 rounded-xl border-2 border-[#0b0d14] ${getRarityBg(materialRarityMap[tier])} shadow-[0_2px_0_#0b0d14] flex items-center justify-center overflow-hidden`}
                        >
                          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.28)_0%,transparent_68%)]" />
                          <div className="relative z-10 flex items-center justify-center">
                            <MaterialIcon tier={tier} size={34} />
                          </div>
                          <span className="absolute bottom-0.5 right-1 z-20 font-num text-[11px] font-extrabold text-white text-stroke-dark leading-none tabular-nums">
                            ×{amt}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            <div className="pt-1 flex gap-2">
              {save.tutorialStep === 'POST_1_RESCUE_COMIC' ||
              (save.tutorialStep === 'STAGE_1' && endResult.victory) ? (
                <div className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="flex flex-col items-center animate-bounce pointer-events-none">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-300 border-2 border-[#3d2312] text-[11px] font-black text-[#2b180c] shadow">
                      胜利！点击按钮回到家园
                    </span>
                    <ArrowDown className="w-5 h-5 text-amber-500 stroke-[3] -mt-0.5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onExitToLobby();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-2 border-[#3d2312] ring-2 ring-amber-300 shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm transition cursor-pointer animate-pulse"
                  >
                    回到家园（继续剧情）
                  </button>
                </div>
              ) : save.tutorialStep === 'HOMELAND_2' ||
                (save.tutorialStep === 'STAGE_2' && endResult.victory) ? (
                <div className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="flex flex-col items-center animate-bounce pointer-events-none">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-300 border-2 border-[#14532d] text-[11px] font-black text-[#052e16] shadow">
                      胜利！点击按钮回到家园
                    </span>
                    <ArrowDown className="w-5 h-5 text-emerald-500 stroke-[3] -mt-0.5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onExitToLobby();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 text-white border-2 border-[#3d2312] ring-2 ring-emerald-300 shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm transition cursor-pointer animate-pulse"
                  >
                    回到家园小镇
                  </button>
                </div>
              ) : (save.tutorialStep === 'STAGE_1' || save.tutorialStep === 'STAGE_2') &&
                !endResult.victory ? (
                <div className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="flex flex-col items-center animate-bounce pointer-events-none">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-300 border-2 border-[#3d2312] text-[11px] font-black text-[#2b180c] shadow">
                      别灰心！点击按钮回到家园
                    </span>
                    <ArrowDown className="w-5 h-5 text-amber-500 stroke-[3] -mt-0.5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onExitToLobby();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-2 border-[#3d2312] ring-2 ring-amber-300 shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm transition cursor-pointer animate-pulse"
                  >
                    回到家园
                  </button>
                </div>
              ) : save.tutorialStep === 'HOMELAND_3_ENCOURAGE' ||
                (save.tutorialStep === 'STAGE_3_LOSS' && !endResult.victory) ? (
                <div className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="flex flex-col items-center animate-bounce pointer-events-none">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-300 border-2 border-[#3d2312] text-[11px] font-black text-[#2b180c] shadow">
                      点击按钮回到家园重整防线
                    </span>
                    <ArrowDown className="w-5 h-5 text-amber-500 stroke-[3] -mt-0.5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onExitToLobby();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-2 border-[#3d2312] ring-2 ring-amber-300 shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm transition cursor-pointer animate-pulse"
                  >
                    回镇重整防线
                  </button>
                </div>
              ) : (endResult.rescuedNpcs && endResult.rescuedNpcs.length > 0) ||
                (save.pendingNpcWelcomes && save.pendingNpcWelcomes.length > 0) ||
                (save.pendingFeatureUnlocks && save.pendingFeatureUnlocks.length > 0) ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onExitToLobby();
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 text-white border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm transition cursor-pointer"
                >
                  护送新伙伴回镇
                </button>
              ) : (
                <>
                  {endResult.victory && mode === 'normal' && stage.globalStage < 30 ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        onNextStage(stage.globalStage + 1);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm transition cursor-pointer"
                    >
                      下一关
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        initSimulation();
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-sm transition cursor-pointer"
                    >
                      再来一局
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onExitToLobby();
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#4a2b13] hover:bg-[#5e381b] text-amber-100 border-2 border-[#3d2312] shadow-[0_3px_0_#2b180c] active:translate-y-0.5 font-black text-sm transition cursor-pointer"
                  >
                    返回主界面
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
