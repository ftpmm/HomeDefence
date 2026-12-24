import {
  DEFAULT_SAVE,
  FEATURE_UNLOCK_CONFIGS,
  FEATURE_UNLOCK_ORDER,
  getHeroActiveLoadout,
  getHeroDefaultWeapon,
  HERO_CLASS_ORDER,
  HERO_CLASSES,
  HEROES,
  isDefaultHeroWeapon,
  MATERIAL_TIER_ORDER,
  MAX_DAILY_QUICK_IDLE,
  NPC_MAX_LEVEL,
  NPCS,
} from '../data/gameData';
import {
  HeroClassId,
  HeroId,
  MaterialTier,
  NpcId,
  PlayerSaveData,
  UnlockableFeatureId,
} from '../types/game';
import { applyTimedStaminaRegen } from './staminaSystem';

export interface CloudSavePayload {
  version: number;
  updatedAt: number;
  saveData: PlayerSaveData;
  stage?: number;
  unlockedCount?: number;
}

export interface CloudSaveMeta {
  exists: boolean;
  updatedAt?: number;
  stage?: number;
  unlockedCount?: number;
}

export interface CloudSaveResult<T = void> {
  ok: boolean;
  message: string;
  data?: T;
  updatedAt?: number;
  notConfigured?: boolean;
}

/**
 * 云存档服务接口定义：
 * 业务方或打包端可通过 registerCloudSaveProvider() 注入微信云开发 / 自建服务端 / Firebase 等实现。
 */
export interface CloudSaveProvider {
  readonly name: string;
  isConfigured(): boolean;
  uploadSave(save: PlayerSaveData): Promise<CloudSaveResult<CloudSavePayload>>;
  downloadSave(): Promise<CloudSaveResult<CloudSavePayload>>;
  getCloudMeta(): Promise<CloudSaveResult<CloudSaveMeta>>;
}

function sanitizeHeroId(id: string): HeroId | null {
  return id in HEROES ? (id as HeroId) : null;
}

function sanitizeNpcId(id: string): NpcId | null {
  return id in NPCS ? (id as NpcId) : null;
}

function sanitizeFeatureId(id: string): UnlockableFeatureId | null {
  return id in FEATURE_UNLOCK_CONFIGS ? (id as UnlockableFeatureId) : null;
}

export function normalizeCloudSaveData(
  parsed: Partial<PlayerSaveData> | null | undefined
): PlayerSaveData {
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_SAVE, idleLastClaimAt: Date.now() };
  }

  const rawLevels = (parsed.heroLevels || {}) as Record<string, number>;
  const heroLevels: Partial<Record<HeroId, number>> = { ...DEFAULT_SAVE.heroLevels };
  Object.entries(rawLevels).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v > 0) {
      heroLevels[mapped] = Math.max(heroLevels[mapped] || 1, v);
    }
  });

  const rawShards = (parsed.weaponShards || {}) as Record<string, number>;
  const weaponShards: Partial<Record<HeroId, number>> = { ...DEFAULT_SAVE.weaponShards };
  Object.entries(rawShards).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v >= 0) {
      weaponShards[mapped] = v;
    }
  });

  const unlockedList = Array.isArray(parsed.unlockedHeroes)
    ? parsed.unlockedHeroes
        .map((id) => sanitizeHeroId(String(id)))
        .filter((id): id is HeroId => id !== null && !isDefaultHeroWeapon(id))
    : DEFAULT_SAVE.unlockedHeroes;

  const clearedListPre = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
  const maxClearedPre = clearedListPre.length > 0 ? Math.max(...clearedListPre) : 0;

  const rawUnlockedClasses = Array.isArray(parsed.unlockedHeroClasses)
    ? parsed.unlockedHeroClasses.filter((id): id is HeroClassId => id in HERO_CLASSES)
    : [];
  const unlockedHeroClasses = Array.from(
    new Set<HeroClassId>([
      'gun',
      ...rawUnlockedClasses,
      ...HERO_CLASS_ORDER.filter((cid) => {
        const req = HERO_CLASSES[cid].unlockStage;
        return req > 0 && (clearedListPre.includes(req) || maxClearedPre >= req);
      }),
    ])
  );

  const activeHeroClass: HeroClassId =
    parsed.activeHeroClass &&
    parsed.activeHeroClass in HERO_CLASSES &&
    unlockedHeroClasses.includes(parsed.activeHeroClass)
      ? parsed.activeHeroClass
      : 'gun';

  const avatarHeroClass: HeroClassId | undefined =
    parsed.avatarHeroClass &&
    parsed.avatarHeroClass in HERO_CLASSES &&
    unlockedHeroClasses.includes(parsed.avatarHeroClass)
      ? parsed.avatarHeroClass
      : undefined;

  const rawAvatarId = parsed.avatarId;
  const avatarId: HeroClassId | NpcId | undefined =
    rawAvatarId &&
    ((rawAvatarId in HERO_CLASSES &&
      unlockedHeroClasses.includes(rawAvatarId as HeroClassId)) ||
      (rawAvatarId in NPCS &&
        Array.isArray(parsed.unlockedNpcs) &&
        parsed.unlockedNpcs.includes(rawAvatarId as NpcId)))
      ? (rawAvatarId as HeroClassId | NpcId)
      : avatarHeroClass;

  const unlockedHeroes = Array.from(
    new Set<HeroId>([
      ...DEFAULT_SAVE.unlockedHeroes,
      ...unlockedList,
    ])
  );

  const heroCharacterLevels: Partial<Record<HeroClassId, number>> = {
    gun: 1,
  };
  Object.entries((parsed.heroCharacterLevels || {}) as Record<string, number>).forEach(([k, v]) => {
    if (k in HERO_CLASSES && typeof v === 'number' && v >= 1) {
      heroCharacterLevels[k as HeroClassId] = Math.min(25, Math.floor(v));
    }
  });
  unlockedHeroClasses.forEach((cid) => {
    heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
  });

  const heroCharacterBreakthroughs: Partial<Record<HeroClassId, number>> = {
    gun: 0,
  };
  Object.entries((parsed.heroCharacterBreakthroughs || {}) as Record<string, number>).forEach(
    ([k, v]) => {
      if (k in HERO_CLASSES && typeof v === 'number' && v >= 0) {
        heroCharacterBreakthroughs[k as HeroClassId] = Math.min(3, Math.floor(v));
      }
    }
  );
  unlockedHeroClasses.forEach((cid) => {
    heroCharacterBreakthroughs[cid] = heroCharacterBreakthroughs[cid] ?? 0;
  });

  const weaponBreakthroughs: Partial<Record<HeroId, number>> = {};
  Object.entries((parsed.weaponBreakthroughs || {}) as Record<string, number>).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v >= 0) {
      weaponBreakthroughs[mapped] = Math.min(3, Math.floor(v));
    }
  });

  unlockedHeroClasses.forEach((cid) => {
    const defWep = getHeroDefaultWeapon(cid);
    heroLevels[defWep] = heroCharacterLevels[cid] || 1;
    weaponBreakthroughs[defWep] = heroCharacterBreakthroughs[cid] ?? 0;
  });

  const materials: Record<MaterialTier, number> = { ...DEFAULT_SAVE.materials };
  const rawMats = (parsed.materials || {}) as Record<string, number>;
  MATERIAL_TIER_ORDER.forEach((tier) => {
    const val = rawMats[tier];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      materials[tier] = Math.floor(val);
    }
  });

  const rawEquipped = Array.isArray(parsed.equippedSlots)
    ? parsed.equippedSlots
        .map((id) => sanitizeHeroId(String(id)))
        .filter(
          (id): id is HeroId =>
            id !== null && !isDefaultHeroWeapon(id) && unlockedHeroes.includes(id)
        )
    : [];

  const maxUnlockedStage =
    typeof parsed.maxUnlockedStage === 'number' ? parsed.maxUnlockedStage : 1;
  const uniqueSlots = getHeroActiveLoadout({
    equippedSlots: rawEquipped,
    unlockedHeroes,
    clearedStages: clearedListPre,
    maxUnlockedStage,
    weaponBreakthroughs,
    heroCharacterBreakthroughs,
  });

  const unlockedNpcs = Array.from(
    new Set<NpcId>(
      Array.isArray(parsed.unlockedNpcs)
        ? parsed.unlockedNpcs
            .map((id) => sanitizeNpcId(String(id)))
            .filter((id): id is NpcId => id !== null)
        : []
    )
  );
  const npcLevels: Partial<Record<NpcId, number>> = {};
  Object.entries((parsed.npcLevels || {}) as Record<string, number>).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 1) {
      npcLevels[mapped] = Math.min(NPC_MAX_LEVEL, Math.floor(v));
    }
  });
  unlockedNpcs.forEach((id) => {
    npcLevels[id] = npcLevels[id] || 1;
  });

  const npcShards: Partial<Record<NpcId, number>> = {};
  Object.entries((parsed.npcShards || {}) as Record<string, number>).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 0) {
      npcShards[mapped] = Math.floor(v);
    }
  });

  const npcRescuedByHero: Partial<Record<NpcId, HeroClassId>> = {};
  Object.entries((parsed.npcRescuedByHero || {}) as Record<string, string>).forEach(
    ([k, v]) => {
      const mapped = sanitizeNpcId(k);
      if (mapped && typeof v === 'string' && v in HERO_CLASSES) {
        npcRescuedByHero[mapped] = v as HeroClassId;
      }
    }
  );

  const idleAssignedNpcs = [...unlockedNpcs];

  const clearedList = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
  const maxCleared = clearedList.length > 0 ? Math.max(...clearedList) : 0;
  const unlockedFeatures: UnlockableFeatureId[] = Array.isArray(parsed.unlockedFeatures)
    ? Array.from(
        new Set(
          parsed.unlockedFeatures
            .map((id) => sanitizeFeatureId(String(id)))
            .filter((id): id is UnlockableFeatureId => id !== null)
        )
      )
    : FEATURE_UNLOCK_ORDER.filter((fid) => {
        const cfg = FEATURE_UNLOCK_CONFIGS[fid];
        return (
          clearedList.includes(cfg.unlockStage) ||
          maxCleared >= cfg.unlockStage ||
          unlockedNpcs.includes(cfg.npcId)
        );
      });

  const pendingFeatureUnlocks: UnlockableFeatureId[] = Array.isArray(
    parsed.pendingFeatureUnlocks
  )
    ? Array.from(
        new Set(
          parsed.pendingFeatureUnlocks
            .map((id) => sanitizeFeatureId(String(id)))
            .filter(
              (id): id is UnlockableFeatureId =>
                id !== null && unlockedFeatures.includes(id)
            )
        )
      )
    : [];

  const guidedFeature =
    parsed.guidedFeature && sanitizeFeatureId(String(parsed.guidedFeature))
      ? sanitizeFeatureId(String(parsed.guidedFeature))
      : null;

  const pendingNpcWelcomes: NpcId[] = Array.isArray(parsed.pendingNpcWelcomes)
    ? Array.from(
        new Set(
          parsed.pendingNpcWelcomes
            .map((id) => sanitizeNpcId(String(id)))
            .filter((id): id is NpcId => id !== null && unlockedNpcs.includes(id))
        )
      )
    : [];

  return applyTimedStaminaRegen({
    ...DEFAULT_SAVE,
    ...parsed,
    tutorialStep: (parsed.tutorialStep as PlayerSaveData['tutorialStep']) || DEFAULT_SAVE.tutorialStep,
    tutorialUpgradedInForce: Boolean(parsed.tutorialUpgradedInForce),
    tutorialSubStep:
      typeof parsed.tutorialSubStep === 'number'
        ? Math.max(0, Math.min(3, Math.floor(parsed.tutorialSubStep)))
        : 0,
    tutorialComicPage:
      typeof parsed.tutorialComicPage === 'number'
        ? Math.max(0, Math.floor(parsed.tutorialComicPage))
        : 0,
    tutorialRewardClaimedSteps: Array.isArray(parsed.tutorialRewardClaimedSteps)
      ? Array.from(new Set(parsed.tutorialRewardClaimedSteps.map(String)))
      : [],
    heroLevels,
    weaponShards,
    unlockedHeroes,
    equippedSlots: uniqueSlots.slice(0, 4),
    activeHeroClass,
    unlockedHeroClasses,
    avatarHeroClass,
    avatarId,
    heroCharacterLevels,
    heroCharacterBreakthroughs,
    weaponBreakthroughs,
    materials,
    unlockedNpcs,
    npcLevels,
    npcShards,
    npcRescuedByHero,
    idleAssignedNpcs,
    unlockedFeatures,
    pendingFeatureUnlocks,
    guidedFeature,
    pendingNpcWelcomes,
    stage5LostPending: Boolean(parsed.stage5LostPending),
    stage3VictoryGuidePending: Boolean(parsed.stage3VictoryGuidePending),
    stage2LaunchGuidePending: Boolean(parsed.stage2LaunchGuidePending),
    mineActivityUnlocked: Boolean(
      parsed.mineActivityUnlocked ||
        parsed.stage5LostPending ||
        clearedList.includes(5) ||
        Number(parsed.mineActivityClears || 0) > 0
    ),
    mineActivityGuidePending: Boolean(parsed.mineActivityGuidePending),
    mineActivityClears:
      typeof parsed.mineActivityClears === 'number' && parsed.mineActivityClears >= 0
        ? Math.floor(parsed.mineActivityClears)
        : 0,
    mineActivitySelectedTier:
      typeof parsed.mineActivitySelectedTier === 'number' && parsed.mineActivitySelectedTier >= 1
        ? Math.min(3, Math.floor(parsed.mineActivitySelectedTier))
        : 1,
    minePoints:
      typeof parsed.minePoints === 'number' && parsed.minePoints >= 0
        ? Math.floor(parsed.minePoints)
        : 0,
    mineDeepestFloor:
      typeof parsed.mineDeepestFloor === 'number' && parsed.mineDeepestFloor >= 0
        ? Math.floor(parsed.mineDeepestFloor)
        : 0,
    mineToolLevels: {
      drill: Math.max(1, Math.min(10, Math.floor((parsed.mineToolLevels && parsed.mineToolLevels.drill) || 1))),
      lamp: Math.max(1, Math.min(10, Math.floor((parsed.mineToolLevels && parsed.mineToolLevels.lamp) || 1))),
      radar: Math.max(1, Math.min(10, Math.floor((parsed.mineToolLevels && parsed.mineToolLevels.radar) || 1))),
    },
    minePickaxeTier: (
      typeof parsed.minePickaxeTier === 'number'
        ? Math.max(1, Math.min(3, Math.floor(parsed.minePickaxeTier)))
        : 1
    ) as 1 | 2 | 3,
    mineDailyRunsUsed:
      typeof parsed.mineDailyRunsUsed === 'number' && parsed.mineDailyRunsUsed >= 0
        ? Math.floor(parsed.mineDailyRunsUsed)
        : 0,
    mineBossCores: (() => {
      const cores: Record<string, number> = {};
      if (parsed.mineBossCores && typeof parsed.mineBossCores === 'object') {
        Object.entries(parsed.mineBossCores).forEach(([k, v]) => {
          if (typeof v === 'number' && v >= 0) cores[k] = Math.floor(v);
        });
      }
      const pTier =
        typeof parsed.minePickaxeTier === 'number'
          ? Math.max(1, Math.min(3, Math.floor(parsed.minePickaxeTier)))
          : 1;
      if (clearedList.includes(5) && pTier < 2 && !(cores.stage5_bee > 0)) {
        cores.stage5_bee = 1;
      }
      if (clearedList.includes(10) && pTier < 3 && !(cores.stage10_puffer > 0)) {
        cores.stage10_puffer = 1;
      }
      return cores;
    })(),
    staminaLastRegenAt:
      typeof parsed.staminaLastRegenAt === 'number' && parsed.staminaLastRegenAt > 0
        ? parsed.staminaLastRegenAt
        : 0,
    idleLastClaimAt:
      typeof parsed.idleLastClaimAt === 'number' && parsed.idleLastClaimAt > 0
        ? parsed.idleLastClaimAt
        : Date.now(),
    idleQuickUsedToday:
      typeof parsed.idleQuickUsedToday === 'number' && parsed.idleQuickUsedToday >= 0
        ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday))
        : 0,
    soundVolume:
      typeof parsed.soundVolume === 'number'
        ? Math.max(0, Math.min(1, parsed.soundVolume))
        : DEFAULT_SAVE.soundVolume,
    musicVolume:
      typeof parsed.musicVolume === 'number'
        ? Math.max(0, Math.min(1, parsed.musicVolume))
        : DEFAULT_SAVE.musicVolume,
    claimedMapMilestones: {
      ...DEFAULT_SAVE.claimedMapMilestones,
      ...(parsed.claimedMapMilestones || {}),
    },
    dailyShopBought: parsed.dailyShopBought || {},
    firstRechargeClaimed: parsed.firstRechargeClaimed || {},
    altarDust:
      typeof parsed.altarDust === 'number' && parsed.altarDust >= 0 ? Math.floor(parsed.altarDust) : 0,
    altarDailyFreeUsed:
      typeof parsed.altarDailyFreeUsed === 'number' && parsed.altarDailyFreeUsed >= 0
        ? Math.floor(parsed.altarDailyFreeUsed)
        : 0,
    altarExploreUsedToday:
      typeof parsed.altarExploreUsedToday === 'number' && parsed.altarExploreUsedToday >= 0
        ? Math.floor(parsed.altarExploreUsedToday)
        : 0,
    altarWellBlessedDate:
      typeof parsed.altarWellBlessedDate === 'string' ? parsed.altarWellBlessedDate : '',
    altarPuzzlesCleared:
      typeof parsed.altarPuzzlesCleared === 'number' && parsed.altarPuzzlesCleared >= 0
        ? Math.floor(parsed.altarPuzzlesCleared)
        : 0,
    altarShards: {
      red: Math.max(0, Math.floor((parsed.altarShards && parsed.altarShards.red) || 0)),
      blue: Math.max(0, Math.floor((parsed.altarShards && parsed.altarShards.blue) || 0)),
      gold: Math.max(0, Math.floor((parsed.altarShards && parsed.altarShards.gold) || 0)),
    },
    altarCores:
      typeof parsed.altarCores === 'number' && parsed.altarCores >= 0
        ? Math.floor(parsed.altarCores)
        : 0,
    altarDeepestFloor:
      typeof parsed.altarDeepestFloor === 'number' && parsed.altarDeepestFloor >= 0
        ? Math.min(20, Math.floor(parsed.altarDeepestFloor))
        : 0,
    altarSelectedFloor:
      typeof parsed.altarSelectedFloor === 'number' && parsed.altarSelectedFloor >= 1
        ? Math.min(20, Math.floor(parsed.altarSelectedFloor))
        : 1,
    altarRunes: Array.isArray(parsed.altarRunes)
      ? parsed.altarRunes
          .filter((r) => r && typeof r.id === 'string' && ['red', 'blue', 'gold'].includes(r.color))
          .map((r) => ({
            ...r,
            level: Math.max(1, Math.min(8, Math.floor(r.level || 1))),
            stars: Math.max(1, Math.min(5, Math.floor(r.stars || 1))),
          }))
      : [],
    altarPlacements: Array.isArray(parsed.altarPlacements)
      ? parsed.altarPlacements
          .filter(
            (p) =>
              p &&
              typeof p.runeId === 'string' &&
              typeof p.x === 'number' &&
              typeof p.y === 'number' &&
              p.x >= 0 &&
              p.x <= 3 &&
              p.y >= 0 &&
              p.y <= 3
          )
          .map((p) => ({
            ...p,
            rot: (Math.max(0, Math.min(3, Math.floor(p.rot || 0))) as 0 | 1 | 2 | 3),
          }))
      : [],
    mistHerbs: {
      moonleaf: Math.max(0, Math.floor(parsed.mistHerbs?.moonleaf || 0)),
      sunspore: Math.max(0, Math.floor(parsed.mistHerbs?.sunspore || 0)),
      abyssmoss: Math.max(0, Math.floor(parsed.mistHerbs?.abyssmoss || 0)),
    },
    mistSamples: {
      map2: Math.max(0, Math.floor(parsed.mistSamples?.map2 || 0)),
      map3: Math.max(0, Math.floor(parsed.mistSamples?.map3 || 0)),
      map4: Math.max(0, Math.floor(parsed.mistSamples?.map4 || 0)),
      map5: Math.max(0, Math.floor(parsed.mistSamples?.map5 || 0)),
      map6: Math.max(0, Math.floor(parsed.mistSamples?.map6 || 0)),
    },
    mistResearchLevels: {
      map2: Math.max(0, Math.min(10, Math.floor(parsed.mistResearchLevels?.map2 || 0))),
      map3: Math.max(0, Math.min(10, Math.floor(parsed.mistResearchLevels?.map3 || 0))),
      map4: Math.max(0, Math.min(10, Math.floor(parsed.mistResearchLevels?.map4 || 0))),
      map5: Math.max(0, Math.min(10, Math.floor(parsed.mistResearchLevels?.map5 || 0))),
      map6: Math.max(0, Math.min(10, Math.floor(parsed.mistResearchLevels?.map6 || 0))),
    },
    mistUnlockedPotions: Array.isArray(parsed.mistUnlockedPotions)
      ? Array.from(
          new Set(
            parsed.mistUnlockedPotions.filter((id) =>
              ['thorns', 'frenzy', 'aegis', 'acid'].includes(String(id))
            )
          )
        )
      : [],
    mistEquippedPotion:
      parsed.mistEquippedPotion &&
      ['thorns', 'frenzy', 'aegis', 'acid'].includes(String(parsed.mistEquippedPotion))
        ? parsed.mistEquippedPotion
        : null,
    mistExpeditionsCleared: Math.max(0, Math.floor(parsed.mistExpeditionsCleared || 0)),
    mistDailyFreeUsed: Math.max(0, Math.floor(parsed.mistDailyFreeUsed || 0)),
    mistGuidePending: Boolean(parsed.mistGuidePending),
    mistGuideCompleted: Boolean(parsed.mistGuideCompleted),
    mistStarterGranted: Boolean(parsed.mistStarterGranted),
    mistEssence: Math.max(0, Math.floor(parsed.mistEssence || 0)),
    mistDepthUnlocked: Math.max(1, Math.floor(parsed.mistDepthUnlocked || 1)),
    mistDepthSelected: Math.max(
      1,
      Math.min(
        Math.max(1, Math.floor(parsed.mistDepthUnlocked || 1)),
        Math.floor(parsed.mistDepthSelected || 1)
      )
    ),
    mistPotionLevels:
      parsed.mistPotionLevels && typeof parsed.mistPotionLevels === 'object'
        ? parsed.mistPotionLevels
        : {},
    mistTreePerks: {
      root: Math.max(0, Math.min(10, Math.floor(parsed.mistTreePerks?.root || 0))),
      leaf: Math.max(0, Math.min(10, Math.floor(parsed.mistTreePerks?.leaf || 0))),
      spore: Math.max(0, Math.min(10, Math.floor(parsed.mistTreePerks?.spore || 0))),
      bloom: Math.max(0, Math.min(10, Math.floor(parsed.mistTreePerks?.bloom || 0))),
    },
    mistNpcAssign: {
      camp: parsed.mistNpcAssign?.camp || null,
      tree: parsed.mistNpcAssign?.tree || null,
      cauldron: parsed.mistNpcAssign?.cauldron || null,
      buddy: parsed.mistNpcAssign?.buddy || null,
    },
    mistNpcExp:
      parsed.mistNpcExp && typeof parsed.mistNpcExp === 'object'
        ? parsed.mistNpcExp
        : {},
    mistStationCollectedAt:
      parsed.mistStationCollectedAt && typeof parsed.mistStationCollectedAt === 'object'
        ? parsed.mistStationCollectedAt
        : {},
    pierSeaCoins: Math.max(0, Math.floor(parsed.pierSeaCoins || 0)),
    pierBaitCount:
      typeof parsed.pierBaitCount === 'number' && parsed.pierBaitCount >= 0
        ? Math.floor(parsed.pierBaitCount)
        : 5,
    pierDailyFishFreeUsed: Math.max(0, Math.floor(parsed.pierDailyFishFreeUsed || 0)),
    pierFishCaught: parsed.pierFishCaught && typeof parsed.pierFishCaught === 'object' ? parsed.pierFishCaught : {},
    pierRelics: parsed.pierRelics && typeof parsed.pierRelics === 'object' ? parsed.pierRelics : {},
    pierEquippedRelics: Array.isArray(parsed.pierEquippedRelics)
      ? Array.from(new Set(parsed.pierEquippedRelics)).slice(0, 4)
      : [],
    pierVoyageEndAt:
      typeof parsed.pierVoyageEndAt === 'number' && parsed.pierVoyageEndAt > 0
        ? parsed.pierVoyageEndAt
        : 0,
    pierVoyageRouteId: typeof parsed.pierVoyageRouteId === 'string' ? parsed.pierVoyageRouteId : null,
  });
}

function getEndpoint(): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return (env?.VITE_CLOUD_SAVE_ENDPOINT || '').trim();
  } catch {
    return '';
  }
}

class DefaultCloudSaveProvider implements CloudSaveProvider {
  public readonly name = 'default-http-interface';

  isConfigured(): boolean {
    return getEndpoint().length > 0;
  }

  async getCloudMeta(): Promise<CloudSaveResult<CloudSaveMeta>> {
    const endpoint = getEndpoint();
    if (!endpoint) {
      return {
        ok: false,
        notConfigured: true,
        message: '已预留云存档接口（wx-minigame 目录已内置微信云开发实现）',
      };
    }
    try {
      const res = await fetch(`${endpoint}?action=meta`, { method: 'GET' });
      if (!res.ok) {
        return { ok: false, message: `查询云端存档失败 (${res.status})` };
      }
      const json = (await res.json()) as CloudSaveMeta;
      return { ok: true, message: '查询成功', data: json, updatedAt: json.updatedAt };
    } catch {
      return { ok: false, message: '网络异常，无法连接云存档接口' };
    }
  }

  async uploadSave(save: PlayerSaveData): Promise<CloudSaveResult<CloudSavePayload>> {
    const endpoint = getEndpoint();
    if (!endpoint) {
      return {
        ok: false,
        notConfigured: true,
        message: '当前为接口预留模式：请配置 VITE_CLOUD_SAVE_ENDPOINT 或注入 CloudSaveProvider',
      };
    }
    try {
      const payload: CloudSavePayload = {
        version: 2,
        updatedAt: Date.now(),
        saveData: save,
        stage: save.selectedStage,
        unlockedCount: save.unlockedHeroes.length,
      };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'upload', ...payload }),
      });
      if (!res.ok) {
        return { ok: false, message: `上传云存档失败 (${res.status})` };
      }
      return {
        ok: true,
        message: '已同步存档到云端',
        data: payload,
        updatedAt: payload.updatedAt,
      };
    } catch {
      return { ok: false, message: '上传失败，请检查网络连接' };
    }
  }

  async downloadSave(): Promise<CloudSaveResult<CloudSavePayload>> {
    const endpoint = getEndpoint();
    if (!endpoint) {
      return {
        ok: false,
        notConfigured: true,
        message: '当前为接口预留模式：请配置 VITE_CLOUD_SAVE_ENDPOINT 或注入 CloudSaveProvider',
      };
    }
    try {
      const res = await fetch(`${endpoint}?action=download`, { method: 'GET' });
      if (!res.ok) {
        return { ok: false, message: `拉取云存档失败 (${res.status})` };
      }
      const json = (await res.json()) as Partial<CloudSavePayload>;
      if (!json || !json.saveData) {
        return { ok: false, message: '云端暂无可恢复的存档数据' };
      }
      const normalized = normalizeCloudSaveData(json.saveData);
      const updatedAt = typeof json.updatedAt === 'number' ? json.updatedAt : Date.now();
      return {
        ok: true,
        message: '已从云端同步存档',
        updatedAt,
        data: {
          version: json.version || 2,
          updatedAt,
          saveData: normalized,
          stage: normalized.selectedStage,
          unlockedCount: normalized.unlockedHeroes.length,
        },
      };
    } catch {
      return { ok: false, message: '拉取失败，请检查网络连接' };
    }
  }
}

let activeProvider: CloudSaveProvider = new DefaultCloudSaveProvider();

export function registerCloudSaveProvider(provider: CloudSaveProvider): void {
  activeProvider = provider;
}

export function getCloudSaveProvider(): CloudSaveProvider {
  return activeProvider;
}

export async function getCloudSaveMeta(): Promise<CloudSaveResult<CloudSaveMeta>> {
  return activeProvider.getCloudMeta();
}

export async function uploadSaveToCloud(
  save: PlayerSaveData
): Promise<CloudSaveResult<CloudSavePayload>> {
  return activeProvider.uploadSave(save);
}

export async function downloadSaveFromCloud(): Promise<CloudSaveResult<CloudSavePayload>> {
  return activeProvider.downloadSave();
}

export function formatCloudSyncTime(ts?: number): string {
  if (!ts || !Number.isFinite(ts)) return '';
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}
