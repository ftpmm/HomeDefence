import { useCallback, useEffect, useState } from 'react';
import { BattleArena } from './components/BattleArena';
import { ComicStoryModal } from './components/ComicStoryModal';
import { LoadingScreen } from './components/LoadingScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { SplashScreen } from './components/SplashScreen';
import {
  ADS_ENABLED,
  BATTLE_STAMINA_COST,
  DEFAULT_SAVE,
  EQUIPPABLE_WEAPON_ORDER,
  FEATURE_UNLOCK_CONFIGS,
  FEATURE_UNLOCK_ORDER,
  GAME_IMAGES,
  getHeroActiveLoadout,
  getHeroDefaultWeapon,
  getWeaponShardsRequired,
  hasStage5FailUpgradeAvailable,
  HERO_CLASS_ORDER,
  HERO_CLASSES,
  HERO_ORDER,
  HEROES,
  isDefaultHeroWeapon,
  MAPS,
  MATERIAL_TIER_ORDER,
  MAX_DAILY_QUICK_IDLE,
  NPC_MAX_LEVEL,
  NPCS,
  STAGES,
} from './data/gameData';
import {
  HeroClassId,
  HeroId,
  MaterialTier,
  NpcId,
  PlayerSaveData,
  ScreenState,
  Stage5FailGuidePhase,
  TutorialStep,
  UnlockableFeatureId,
} from './types/game';
import { soundFX } from './utils/sound';
import {
  loadComicCtaButtonUrl,
  preloadAllSprites,
  preloadAndDecodeImage,
} from './utils/spriteLoader';
import { applyTimedStaminaRegen, spendBattleStamina } from './utils/staminaSystem';

const SAVE_KEY = 'home_defense_save_v2';
const SAVE_RESET_TOKEN = 'home_defense_reset_20261207_fresh_v5';

function sanitizeHeroId(id: string): HeroId | null {
  return id in HEROES ? (id as HeroId) : null;
}

const VALID_STAGE5_GUIDE_PHASES: readonly Stage5FailGuidePhase[] = [
  'NONE',
  'PRE_UPGRADE_DIALOGUE',
  'GUIDING_UPGRADES',
  'POST_UPGRADE_DIALOGUE',
  'READY_TO_CHALLENGE',
  'NO_UPGRADE_DIALOGUE',
  'COMPLETED',
];

function sanitizeStage5FailGuidePhase(val: unknown): Stage5FailGuidePhase {
  return VALID_STAGE5_GUIDE_PHASES.includes(val as Stage5FailGuidePhase)
    ? (val as Stage5FailGuidePhase)
    : 'NONE';
}

function syncHeroClassLoadouts(save: PlayerSaveData): PlayerSaveData {
  const unlockedClasses = Array.from(
    new Set<HeroClassId>([
      'gun',
      ...(save.unlockedHeroClasses || []).filter((cid) => cid in HERO_CLASSES),
    ])
  );
  const activeHeroClass: HeroClassId =
    save.activeHeroClass && unlockedClasses.includes(save.activeHeroClass)
      ? save.activeHeroClass
      : 'gun';

  const unlockedHeroes = Array.from(
    new Set<HeroId>((save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id)))
  );

  const heroCharacterLevels: Partial<Record<HeroClassId, number>> = {
    ...(save.heroCharacterLevels || {}),
  };
  const heroCharacterBreakthroughs: Partial<Record<HeroClassId, number>> = {
    ...(save.heroCharacterBreakthroughs || {}),
  };
  const heroLevels: Partial<Record<HeroId, number>> = {
    ...(save.heroLevels || {}),
  };
  const weaponBreakthroughs: Partial<Record<HeroId, number>> = {
    ...(save.weaponBreakthroughs || {}),
  };
  let heroMetaChanged = false;
  unlockedClasses.forEach((cid) => {
    if (!heroCharacterLevels[cid]) {
      heroCharacterLevels[cid] = 1;
      heroMetaChanged = true;
    }
    if (heroCharacterBreakthroughs[cid] === undefined) {
      heroCharacterBreakthroughs[cid] = 0;
      heroMetaChanged = true;
    }
    const defWep = getHeroDefaultWeapon(cid);
    const targetLv = heroCharacterLevels[cid] || 1;
    const targetBt = heroCharacterBreakthroughs[cid] ?? 0;
    if (heroLevels[defWep] !== targetLv) {
      heroLevels[defWep] = targetLv;
      heroMetaChanged = true;
    }
    if (weaponBreakthroughs[defWep] !== targetBt) {
      weaponBreakthroughs[defWep] = targetBt;
      heroMetaChanged = true;
    }
  });

  const equippedSlots = getHeroActiveLoadout({
    equippedSlots: save.equippedSlots || [],
    unlockedHeroes,
    clearedStages: save.clearedStages || [],
    maxUnlockedStage: save.maxUnlockedStage || 1,
    weaponBreakthroughs,
    heroCharacterBreakthroughs,
  });

  const avatarHeroClass: HeroClassId | undefined =
    save.avatarHeroClass && unlockedClasses.includes(save.avatarHeroClass)
      ? save.avatarHeroClass
      : undefined;

  const rawAvatarId = save.avatarId;
  const avatarId: HeroClassId | NpcId | undefined =
    rawAvatarId &&
    ((rawAvatarId in HERO_CLASSES &&
      unlockedClasses.includes(rawAvatarId as HeroClassId)) ||
      (rawAvatarId in NPCS &&
        (save.unlockedNpcs || []).includes(rawAvatarId as NpcId)))
      ? rawAvatarId
      : avatarHeroClass;

  const slotsChanged =
    equippedSlots.length !== (save.equippedSlots || []).length ||
    equippedSlots.some((id, idx) => save.equippedSlots?.[idx] !== id);

  const classesChanged =
    activeHeroClass !== save.activeHeroClass ||
    avatarHeroClass !== save.avatarHeroClass ||
    avatarId !== save.avatarId ||
    unlockedClasses.length !== (save.unlockedHeroClasses || []).length;

  const unlockedChanged = unlockedHeroes.length !== (save.unlockedHeroes || []).length;

  if (!slotsChanged && !classesChanged && !unlockedChanged && !heroMetaChanged) {
    return save;
  }

  return {
    ...save,
    activeHeroClass,
    unlockedHeroClasses: unlockedClasses,
    avatarHeroClass,
    avatarId,
    heroCharacterLevels,
    heroCharacterBreakthroughs,
    heroLevels,
    weaponBreakthroughs,
    unlockedHeroes,
    equippedSlots,
  };
}

function applyShardUnlocks(save: PlayerSaveData): PlayerSaveData {
  // During the story tutorial, hero & weapon unlocks follow scripted tutorial beats.
  if (save.tutorialStep && save.tutorialStep !== 'DONE') {
    return syncHeroClassLoadouts(save);
  }

  const unlockReq = getWeaponShardsRequired(1);
  let changed = false;
  const unlockedHeroes = [...save.unlockedHeroes];
  const heroLevels: Partial<Record<HeroId, number>> = { ...save.heroLevels };
  const weaponShards: Partial<Record<HeroId, number>> = { ...(save.weaponShards || {}) };
  const unlockedHeroClasses = Array.from(
    new Set<HeroClassId>(['gun', ...(save.unlockedHeroClasses || [])])
  );
  const heroCharacterLevels: Partial<Record<HeroClassId, number>> = {
    ...(save.heroCharacterLevels || {}),
  };
  const heroCharacterBreakthroughs: Partial<Record<HeroClassId, number>> = {
    ...(save.heroCharacterBreakthroughs || {}),
  };
  const maxCleared =
    save.clearedStages.length > 0 ? Math.max(...save.clearedStages) : 0;

  HERO_CLASS_ORDER.forEach((cid) => {
    const reqStage = HERO_CLASSES[cid].unlockStage;
    if (
      reqStage > 0 &&
      !unlockedHeroClasses.includes(cid) &&
      (save.clearedStages.includes(reqStage) || maxCleared >= reqStage)
    ) {
      unlockedHeroClasses.push(cid);
      heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
      heroCharacterBreakthroughs[cid] = heroCharacterBreakthroughs[cid] ?? 0;
      changed = true;
    }
  });

  EQUIPPABLE_WEAPON_ORDER.forEach((heroId) => {
    if (!unlockedHeroes.includes(heroId)) {
      const cfg = HEROES[heroId];
      const stageReached =
        typeof cfg?.unlockStage === 'number' &&
        (save.clearedStages.includes(cfg.unlockStage) || maxCleared >= cfg.unlockStage);
      const shards = weaponShards[heroId] || 0;
      if (stageReached) {
        unlockedHeroes.push(heroId);
        heroLevels[heroId] = heroLevels[heroId] || 1;
        changed = true;
      } else if (shards >= unlockReq) {
        unlockedHeroes.push(heroId);
        heroLevels[heroId] = heroLevels[heroId] || 1;
        weaponShards[heroId] = shards - unlockReq;
        changed = true;
      }
    }
  });

  const nextSave = syncHeroClassLoadouts({
    ...save,
    unlockedHeroClasses,
    heroCharacterLevels,
    heroCharacterBreakthroughs,
    unlockedHeroes,
    heroLevels,
    weaponShards,
  });

  if (!changed && nextSave === save) return save;
  return nextSave;
}

function sanitizeNpcId(id: string): NpcId | null {
  return id in NPCS ? (id as NpcId) : null;
}

function sanitizeFeatureId(id: string): UnlockableFeatureId | null {
  return (FEATURE_UNLOCK_ORDER as string[]).includes(id)
    ? (id as UnlockableFeatureId)
    : null;
}

function checkFeatureQualified(
  featureId: UnlockableFeatureId,
  clearedStages: number[],
  unlockedNpcs: NpcId[]
): boolean {
  const maxCleared = clearedStages.length > 0 ? Math.max(...clearedStages) : 0;
  switch (featureId) {
    case 'checkin':
      return clearedStages.includes(4) || maxCleared >= 4 || unlockedNpcs.includes('npc_medic');
    case 'shop':
      return clearedStages.includes(5) || maxCleared >= 5 || unlockedNpcs.includes('npc_pearl');
    case 'roster':
      return clearedStages.includes(6) || maxCleared >= 6 || unlockedNpcs.includes('npc_diver');
    case 'codex':
      return clearedStages.includes(7) || maxCleared >= 7 || unlockedNpcs.includes('npc_sentry');
    default:
      return false;
  }
}

const VALID_TUTORIAL_STEPS: TutorialStep[] = [
  'INTRO_COMIC',
  'STAGE_1',
  'POST_1_RESCUE_COMIC',
  'HOMELAND_1',
  'STAGE_2',
  'HOMELAND_2',
  'STAGE_3_LOSS',
  'HOMELAND_3_ENCOURAGE',
  'FORCE_UPGRADE',
  'STAGE_3_REMATCH',
  'DONE',
];

function sanitizeTutorialStep(raw: unknown, clearedStages: number[], unlockedHeroes: HeroId[]): TutorialStep {
  if (typeof raw === 'string' && (VALID_TUTORIAL_STEPS as string[]).includes(raw)) {
    return raw as TutorialStep;
  }
  return clearedStages.length > 0 || unlockedHeroes.length > 1 ? 'DONE' : 'INTRO_COMIC';
}

function repairTutorialProgress(save: PlayerSaveData): PlayerSaveData {
  const step = save.tutorialStep || 'DONE';
  const tutorialSubStep =
    typeof save.tutorialSubStep === 'number'
      ? Math.max(0, Math.min(3, Math.floor(save.tutorialSubStep)))
      : 0;
  const tutorialComicPage =
    typeof save.tutorialComicPage === 'number'
      ? Math.max(0, Math.floor(save.tutorialComicPage))
      : 0;
  const tutorialRewardClaimedSteps = Array.isArray(save.tutorialRewardClaimedSteps)
    ? Array.from(new Set(save.tutorialRewardClaimedSteps.map(String)))
    : [];

  if (step === 'DONE') {
    return {
      ...save,
      tutorialSubStep,
      tutorialComicPage,
      tutorialRewardClaimedSteps,
    };
  }

  const unlockedHeroes = (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
  const heroLevels: Partial<Record<HeroId, number>> = { ...save.heroLevels };
  const weaponShards: Partial<Record<HeroId, number>> = { ...(save.weaponShards || {}) };
  const gunLoadout: HeroId[] = [];
  const materials: Record<MaterialTier, number> = {
    green: save.materials?.green ?? 4,
    blue: save.materials?.blue ?? 0,
    purple: save.materials?.purple ?? 0,
    gold: save.materials?.gold ?? 0,
  };
  const unlockedNpcs = [...(save.unlockedNpcs || [])];
  const npcLevels: Partial<Record<NpcId, number>> = { ...(save.npcLevels || {}) };

  const ensureGunWeapon = (hid: HeroId, equip: boolean) => {
    if (isDefaultHeroWeapon(hid)) return;
    if (!unlockedHeroes.includes(hid)) unlockedHeroes.push(hid);
    heroLevels[hid] = heroLevels[hid] || 1;
    if (equip && !gunLoadout.includes(hid) && gunLoadout.length < 2) {
      gunLoadout.push(hid);
    }
  };
  const ensureNpc = (nid: NpcId) => {
    if (!unlockedNpcs.includes(nid)) unlockedNpcs.push(nid);
    npcLevels[nid] = npcLevels[nid] || 1;
  };

  let selectedStage = save.selectedStage;
  let maxUnlockedStage = Math.max(1, save.maxUnlockedStage);
  let coins = save.coins;
  let tutorialUpgradedInForce = Boolean(save.tutorialUpgradedInForce);

  if (step === 'INTRO_COMIC') {
    selectedStage = 1;
    unlockedHeroes.length = 0;
  } else if (step === 'STAGE_1') {
    selectedStage = 1;
    unlockedHeroes.length = 0;
  } else if (step === 'POST_1_RESCUE_COMIC' || step === 'HOMELAND_1') {
    selectedStage = 2;
    maxUnlockedStage = Math.max(2, maxUnlockedStage);
    ensureNpc('npc_scout');
    if (step === 'HOMELAND_1' && tutorialRewardClaimedSteps.includes('HOMELAND_1')) {
      ensureGunWeapon('flashlight', true);
    }
  } else if (step === 'STAGE_2') {
    selectedStage = 2;
    maxUnlockedStage = Math.max(2, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureNpc('npc_scout');
  } else if (step === 'HOMELAND_2') {
    selectedStage = 3;
    maxUnlockedStage = Math.max(3, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
    if (tutorialRewardClaimedSteps.includes('HOMELAND_2')) {
      ensureGunWeapon('sausage', false);
    }
  } else if (step === 'STAGE_3_LOSS' || step === 'HOMELAND_3_ENCOURAGE') {
    selectedStage = 3;
    maxUnlockedStage = Math.max(3, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', false);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
  } else if (step === 'FORCE_UPGRADE') {
    selectedStage = 3;
    maxUnlockedStage = Math.max(3, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', false);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
    if (!tutorialUpgradedInForce) {
      materials.green = Math.max(materials.green, 8);
      coins = Math.max(coins, 240);
    }
  } else if (step === 'STAGE_3_REMATCH') {
    selectedStage = 3;
    maxUnlockedStage = Math.max(3, maxUnlockedStage);
    tutorialUpgradedInForce = true;
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', false);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
  }

  // Keep player's manual loadout swap during STAGE_3_REMATCH / FORCE_UPGRADE if valid unlocked weapons
  const existingSlot0 = (save.equippedSlots || [])[0];
  if (
    step !== 'INTRO_COMIC' &&
    step !== 'STAGE_1' &&
    step !== 'POST_1_RESCUE_COMIC' &&
    existingSlot0 &&
    !isDefaultHeroWeapon(existingSlot0) &&
    HEROES[existingSlot0] &&
    unlockedHeroes.includes(existingSlot0)
  ) {
    gunLoadout[0] = existingSlot0;
  }

  const finalEquippedSlots =
    step === 'INTRO_COMIC' || step === 'STAGE_1' ? [] : gunLoadout.slice(0, 2);

  return {
    ...save,
    selectedStage,
    maxUnlockedStage,
    coins,
    materials,
    activeHeroClass: 'gun',
    unlockedHeroClasses: ['gun'],
    heroCharacterLevels: {
      ...(save.heroCharacterLevels || {}),
      gun: save.heroCharacterLevels?.gun || 1,
    },
    heroCharacterBreakthroughs: {
      ...(save.heroCharacterBreakthroughs || {}),
      gun: save.heroCharacterBreakthroughs?.gun ?? 0,
    },
    unlockedHeroes,
    heroLevels,
    weaponShards,
    equippedSlots: finalEquippedSlots,
    unlockedNpcs,
    npcLevels,
    idleAssignedNpcs: [...unlockedNpcs],
    tutorialStep: step,
    tutorialUpgradedInForce,
    tutorialSubStep,
    tutorialComicPage,
    tutorialRewardClaimedSteps,
  };
}

function loadSaveData(): PlayerSaveData {
  try {
    if (!localStorage.getItem(SAVE_RESET_TOKEN)) {
      localStorage.removeItem(SAVE_KEY);
      localStorage.setItem(SAVE_RESET_TOKEN, '1');
      return syncHeroClassLoadouts({
        ...DEFAULT_SAVE,
        idleLastClaimAt: Date.now(),
      });
    }
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return syncHeroClassLoadouts({
        ...DEFAULT_SAVE,
        idleLastClaimAt: Date.now(),
      });
    }
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;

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
    const unlockedHeroes = Array.from(
      new Set<HeroId>([...DEFAULT_SAVE.unlockedHeroes, ...unlockedList])
    );

    const rawUnlockedClasses = Array.isArray(parsed.unlockedHeroClasses)
      ? parsed.unlockedHeroClasses.filter((id): id is HeroClassId => id in HERO_CLASSES)
      : [];
    const clearedList = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
    const maxCleared = clearedList.length > 0 ? Math.max(...clearedList) : 0;
    const unlockedHeroClasses = Array.from(
      new Set<HeroClassId>([
        'gun',
        ...rawUnlockedClasses,
        ...HERO_CLASS_ORDER.filter((cid) => {
          const req = HERO_CLASSES[cid].unlockStage;
          return req > 0 && (clearedList.includes(req) || maxCleared >= req);
        }),
      ])
    );

    const activeHeroClass: HeroClassId =
      parsed.activeHeroClass &&
      parsed.activeHeroClass in HERO_CLASSES &&
      unlockedHeroClasses.includes(parsed.activeHeroClass)
        ? parsed.activeHeroClass
        : 'gun';

    const heroCharacterLevels: Partial<Record<HeroClassId, number>> = {
      gun: 1,
    };
    Object.entries((parsed.heroCharacterLevels || {}) as Record<string, number>).forEach(
      ([k, v]) => {
        if (k in HERO_CLASSES && typeof v === 'number' && v >= 1) {
          heroCharacterLevels[k as HeroClassId] = Math.min(25, Math.floor(v));
        }
      }
    );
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
    const equippedSlots = getHeroActiveLoadout({
      equippedSlots: rawEquipped,
      unlockedHeroes,
      clearedStages: clearedList,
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

    const idleLastClaimAt =
      typeof parsed.idleLastClaimAt === 'number' && parsed.idleLastClaimAt > 0
        ? parsed.idleLastClaimAt
        : Date.now();
    const idleQuickUsedToday =
      typeof parsed.idleQuickUsedToday === 'number' && parsed.idleQuickUsedToday >= 0
        ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday))
        : 0;

    const migratedTutorialStep = sanitizeTutorialStep(
      parsed.tutorialStep,
      clearedList,
      unlockedHeroes
    );
    const unlockedFeatures: UnlockableFeatureId[] = Array.isArray(parsed.unlockedFeatures)
      ? Array.from(
          new Set(
            parsed.unlockedFeatures
              .map((id) => sanitizeFeatureId(String(id)))
              .filter((id): id is UnlockableFeatureId => id !== null)
          )
        )
      : FEATURE_UNLOCK_ORDER.filter((fid) =>
          checkFeatureQualified(fid, clearedList, unlockedNpcs)
        );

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

    const rawStage5Phase = sanitizeStage5FailGuidePhase(parsed.stage5FailGuidePhase);
    const prelimSave = applyTimedStaminaRegen(
      repairTutorialProgress(
        applyShardUnlocks({
          ...DEFAULT_SAVE,
          ...parsed,
          tutorialStep: migratedTutorialStep,
          tutorialUpgradedInForce: Boolean(parsed.tutorialUpgradedInForce),
          heroLevels,
          weaponShards,
          unlockedHeroes,
          equippedSlots,
          activeHeroClass,
          unlockedHeroClasses,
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
          stage5FailGuidePhase: rawStage5Phase,
          stage3VictoryGuidePending: Boolean(parsed.stage3VictoryGuidePending),
          staminaLastRegenAt:
            typeof parsed.staminaLastRegenAt === 'number' && parsed.staminaLastRegenAt > 0
              ? parsed.staminaLastRegenAt
              : 0,
          idleLastClaimAt,
          idleQuickUsedToday,
          claimedMapMilestones: {
            ...DEFAULT_SAVE.claimedMapMilestones,
            ...(parsed.claimedMapMilestones || {}),
          },
          dailyShopBought: parsed.dailyShopBought || {},
          firstRechargeClaimed: parsed.firstRechargeClaimed || {},
        })
      )
    );

    const hasClearedStage5 = prelimSave.clearedStages.includes(5);
    let reconciledStage5Pending = Boolean(prelimSave.stage5LostPending) && !hasClearedStage5;
    let reconciledStage5Phase = prelimSave.stage5FailGuidePhase || 'NONE';
    if (hasClearedStage5) {
      reconciledStage5Pending = false;
      reconciledStage5Phase =
        reconciledStage5Phase === 'NONE' || reconciledStage5Phase === 'COMPLETED'
          ? reconciledStage5Phase
          : 'COMPLETED';
    } else if (reconciledStage5Pending) {
      const hasUpgradesNow = hasStage5FailUpgradeAvailable(prelimSave);
      if (
        reconciledStage5Phase !== 'POST_UPGRADE_DIALOGUE' &&
        reconciledStage5Phase !== 'READY_TO_CHALLENGE'
      ) {
        if (hasUpgradesNow) {
          reconciledStage5Phase = 'PRE_UPGRADE_DIALOGUE';
        } else if (reconciledStage5Phase === 'GUIDING_UPGRADES') {
          reconciledStage5Phase = 'POST_UPGRADE_DIALOGUE';
        } else {
          reconciledStage5Phase = 'NO_UPGRADE_DIALOGUE';
        }
      }
    }

    return {
      ...prelimSave,
      stage5LostPending: reconciledStage5Pending,
      stage5FailGuidePhase: reconciledStage5Phase,
      stage3VictoryGuidePending:
        Boolean(prelimSave.stage3VictoryGuidePending) && !prelimSave.clearedStages.includes(4),
    };
  } catch {
    return syncHeroClassLoadouts({
      ...DEFAULT_SAVE,
      idleLastClaimAt: Date.now(),
    });
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('SPLASH');
  const [loadingTarget, setLoadingTarget] = useState<'LOBBY' | 'BATTLE' | 'COMIC'>('LOBBY');
  const [lobbyForcedTab, setLobbyForcedTab] = useState<'BATTLE' | 'IDLE' | 'UPGRADE' | undefined>(
    undefined
  );
  const [battleMode, setBattleMode] = useState<'normal' | 'dungeon'>('normal');
  const [save, setSave] = useState<PlayerSaveData>(loadSaveData);

  useEffect(() => {
    preloadAllSprites();
    void preloadAndDecodeImage(GAME_IMAGES.comicIntroPage);
    void preloadAndDecodeImage(GAME_IMAGES.comicIntroPage2);
    void preloadAndDecodeImage(GAME_IMAGES.comicRescuePage);
    void loadComicCtaButtonUrl();
    setSave((prev) => applyShardUnlocks(prev));
  }, []);

  useEffect(() => {
    soundFX.setSoundEnabled(save.soundEnabled);
    soundFX.setSoundVolume(typeof save.soundVolume === 'number' ? save.soundVolume : 0.85);
    soundFX.setMusicEnabled(save.musicEnabled !== false);
    soundFX.setMusicVolume(typeof save.musicVolume === 'number' ? save.musicVolume : 0.78);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
  }, [save]);

  useEffect(() => {
    const targetBgm =
      screen === 'BATTLE' || (screen === 'LOADING' && loadingTarget === 'BATTLE')
        ? 'battle'
        : 'lobby';
    soundFX.setBgmDucked(false);
    soundFX.playBgm(targetBgm);
  }, [screen, loadingTarget]);

  useEffect(() => {
    const onUnlock = () => soundFX.unlock();
    const onVisibility = () => {
      if (document.hidden) {
        soundFX.handleAppHide();
      } else {
        soundFX.handleAppShow();
        setSave((prev) => applyTimedStaminaRegen(prev, Date.now()));
      }
    };
    const regenTimer = window.setInterval(() => {
      setSave((prev) => applyTimedStaminaRegen(prev, Date.now()));
    }, 1000);
    window.addEventListener('pointerdown', onUnlock, true);
    window.addEventListener('keydown', onUnlock, true);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(regenTimer);
      window.removeEventListener('pointerdown', onUnlock, true);
      window.removeEventListener('keydown', onUnlock, true);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleUpdateSave = useCallback(
    (updater: (prev: PlayerSaveData) => PlayerSaveData) => {
      setSave((prev) =>
        applyTimedStaminaRegen(applyShardUnlocks(updater(prev)), Date.now())
      );
    },
    []
  );

  const handleSplashContinue = useCallback(() => {
    if (save.tutorialStep === 'INTRO_COMIC' || save.tutorialStep === 'POST_1_RESCUE_COMIC') {
      setScreen('COMIC');
      return;
    }
    if (
      save.tutorialStep !== 'DONE' ||
      (save.stage5LostPending && !save.clearedStages.includes(5))
    ) {
      setLobbyForcedTab('IDLE');
    } else {
      setLobbyForcedTab(undefined);
    }
    setLoadingTarget('LOBBY');
    setScreen('LOADING');
  }, [save.tutorialStep, save.stage5LostPending, save.clearedStages]);

  const handleLoadingComplete = useCallback(() => {
    setScreen(loadingTarget);
  }, [loadingTarget]);

  const handleStartBattle = useCallback((mode: 'normal' | 'dungeon') => {
    setBattleMode(mode);
    setLoadingTarget('BATTLE');
    setScreen('LOADING');
  }, []);

  const handleLaunchTutorialStage = useCallback((stageNum: number) => {
    const clampedStage = Math.min(30, Math.max(1, stageNum));
    setSave((prev) => ({
      ...prev,
      selectedStage: clampedStage,
      maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage),
      stamina: prev.stamina >= BATTLE_STAMINA_COST ? prev.stamina - BATTLE_STAMINA_COST : prev.stamina,
    }));
    setBattleMode('normal');
    setLoadingTarget('BATTLE');
    setScreen('LOADING');
  }, []);

  const handleComicComplete = useCallback(() => {
    if (save.tutorialStep === 'POST_1_RESCUE_COMIC') {
      setSave((prev) => ({
        ...prev,
        tutorialStep: 'HOMELAND_1',
        tutorialSubStep: 0,
        tutorialComicPage: 0,
      }));
      setLobbyForcedTab('IDLE');
      setScreen('LOBBY');
      return;
    }
    // INTRO_COMIC -> launch Stage 1 directly with Gunner hero & initial bullet weapon
    setSave((prev) => ({
      ...prev,
      tutorialStep: 'STAGE_1',
      tutorialSubStep: 0,
      tutorialComicPage: 0,
      selectedStage: 1,
      maxUnlockedStage: Math.max(1, prev.maxUnlockedStage),
      activeHeroClass: 'gun',
      unlockedHeroClasses: ['gun'],
      heroCharacterLevels: {
        ...prev.heroCharacterLevels,
        gun: prev.heroCharacterLevels?.gun || 1,
      },
      heroCharacterBreakthroughs: {
        ...prev.heroCharacterBreakthroughs,
        gun: prev.heroCharacterBreakthroughs?.gun ?? 0,
      },
      unlockedHeroes: [],
      equippedSlots: [],
      heroLevels: { bullet: prev.heroCharacterLevels?.gun || 1 },
      stamina: Math.max(BATTLE_STAMINA_COST, prev.stamina) - BATTLE_STAMINA_COST,
    }));
    setBattleMode('normal');
    setLoadingTarget('BATTLE');
    setScreen('LOADING');
  }, [save.tutorialStep]);

  const handleNextStage = useCallback((nextStageNum: number) => {
    const clampedStage = Math.min(30, Math.max(1, nextStageNum));
    setSave((prev) =>
      spendBattleStamina(
        {
          ...prev,
          selectedStage: clampedStage,
          maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage),
        },
        BATTLE_STAMINA_COST
      )
    );
    setBattleMode('normal');
    setLoadingTarget('BATTLE');
    setScreen('LOADING');
  }, []);

  const handleBattleFinish = useCallback(
    (result: {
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
    }) => {
      setSave((prev) => {
        const cleared =
          result.victory && !prev.clearedStages.includes(result.globalStage)
            ? [...prev.clearedStages, result.globalStage]
            : prev.clearedStages;
        const nextUnlock = result.victory
          ? Math.min(30, Math.max(prev.maxUnlockedStage, result.globalStage + 1))
          : prev.maxUnlockedStage;
        const nextSelected =
          result.victory && battleMode === 'normal'
            ? Math.min(30, result.globalStage + 1)
            : prev.selectedStage;

        const nextShards: Partial<Record<HeroId, number>> = { ...(prev.weaponShards || {}) };
        if (result.shardDrops) {
          (Object.entries(result.shardDrops) as [HeroId, number][]).forEach(([id, amt]) => {
            if (amt > 0) {
              nextShards[id] = (nextShards[id] || 0) + amt;
            }
          });
        }

        const nextMaterials: Record<MaterialTier, number> = {
          green: prev.materials?.green ?? 0,
          blue: prev.materials?.blue ?? 0,
          purple: prev.materials?.purple ?? 0,
          gold: prev.materials?.gold ?? 0,
        };
        if (result.materialDrops) {
          (Object.entries(result.materialDrops) as [MaterialTier, number][]).forEach(([tier, amt]) => {
            if (amt > 0 && tier in nextMaterials) {
              nextMaterials[tier] += amt;
            }
          });
        }

        const prevUnlockedSet = new Set(prev.unlockedNpcs || []);
        const nextUnlockedNpcs = [...(prev.unlockedNpcs || [])];
        const nextNpcLevels: Partial<Record<NpcId, number>> = { ...(prev.npcLevels || {}) };
        const rescuingHeroClass = prev.activeHeroClass || 'gun';
        const nextNpcRescuedByHero: Partial<Record<NpcId, HeroClassId>> = {
          ...(prev.npcRescuedByHero || {}),
        };
        const newlyRescuedNpcs: NpcId[] = [];
        if (result.rescuedNpcs) {
          result.rescuedNpcs.forEach((npcId) => {
            if (npcId in NPCS && !nextUnlockedNpcs.includes(npcId)) {
              nextUnlockedNpcs.push(npcId);
              nextNpcLevels[npcId] = nextNpcLevels[npcId] || 1;
              if (!prevUnlockedSet.has(npcId)) {
                newlyRescuedNpcs.push(npcId);
                nextNpcRescuedByHero[npcId] = rescuingHeroClass;
              }
            }
          });
        }

        const nextNpcShards: Partial<Record<NpcId, number>> = { ...(prev.npcShards || {}) };
        if (result.npcShardDrops) {
          (Object.entries(result.npcShardDrops) as [NpcId, number][]).forEach(([id, amt]) => {
            if (id in NPCS && amt > 0) {
              nextNpcShards[id] = (nextNpcShards[id] || 0) + amt;
            }
          });
        }

        let nextTutorialStep = prev.tutorialStep || 'DONE';
        if (nextTutorialStep === 'STAGE_1' && result.victory && result.globalStage === 1) {
          nextTutorialStep = 'POST_1_RESCUE_COMIC';
        } else if (nextTutorialStep === 'STAGE_2' && result.victory && result.globalStage === 2) {
          nextTutorialStep = 'HOMELAND_2';
        } else if (nextTutorialStep === 'STAGE_3_LOSS' && !result.victory && result.globalStage === 3) {
          nextTutorialStep = 'HOMELAND_3_ENCOURAGE';
        } else if (nextTutorialStep === 'STAGE_3_REMATCH' && result.victory && result.globalStage === 3) {
          nextTutorialStep = 'DONE';
        }

        const nextUnlockedFeatures: UnlockableFeatureId[] = [...(prev.unlockedFeatures || [])];
        const nextPendingUnlocks: UnlockableFeatureId[] = [...(prev.pendingFeatureUnlocks || [])];
        if (nextTutorialStep === 'DONE') {
          FEATURE_UNLOCK_ORDER.forEach((fid) => {
            if (
              !nextUnlockedFeatures.includes(fid) &&
              checkFeatureQualified(fid, cleared, nextUnlockedNpcs)
            ) {
              nextUnlockedFeatures.push(fid);
              if (!nextPendingUnlocks.includes(fid)) {
                nextPendingUnlocks.push(fid);
              }
            }
          });
        }

        const nextPendingNpcWelcomes: NpcId[] = [...(prev.pendingNpcWelcomes || [])];
        newlyRescuedNpcs.forEach((npcId) => {
          const coveredByTutorial =
            (nextTutorialStep === 'POST_1_RESCUE_COMIC' && npcId === 'npc_scout') ||
            (nextTutorialStep === 'HOMELAND_2' &&
              npcId === nextUnlockedNpcs[nextUnlockedNpcs.length - 1]);
          const coveredByFeatureUnlock = nextPendingUnlocks.some(
            (fid) => FEATURE_UNLOCK_CONFIGS[fid].npcId === npcId
          );
          if (
            !coveredByTutorial &&
            !coveredByFeatureUnlock &&
            !nextPendingNpcWelcomes.includes(npcId)
          ) {
            nextPendingNpcWelcomes.push(npcId);
          }
        });

        const tutorialStepChanged = nextTutorialStep !== (prev.tutorialStep || 'DONE');
        const tutorialSelectedStage =
          nextTutorialStep === 'HOMELAND_3_ENCOURAGE'
            ? 3
            : nextSelected;

        const nextBaseSave = applyTimedStaminaRegen(
          applyShardUnlocks({
            ...prev,
            coins: prev.coins + result.coinsEarned,
            gems: prev.gems + result.gemsEarned,
            totalKills: prev.totalKills + result.kills,
            clearedStages: cleared,
            maxUnlockedStage: nextUnlock,
            selectedStage: tutorialSelectedStage,
            weaponShards: nextShards,
            materials: nextMaterials,
            unlockedNpcs: nextUnlockedNpcs,
            npcLevels: nextNpcLevels,
            npcShards: nextNpcShards,
            npcRescuedByHero: nextNpcRescuedByHero,
            idleAssignedNpcs: nextUnlockedNpcs,
            idleLastClaimAt: prev.idleLastClaimAt > 0 ? prev.idleLastClaimAt : Date.now(),
            tutorialStep: nextTutorialStep,
            tutorialSubStep: tutorialStepChanged ? 0 : prev.tutorialSubStep,
            tutorialComicPage: tutorialStepChanged ? 0 : prev.tutorialComicPage,
            unlockedFeatures: nextUnlockedFeatures,
            pendingFeatureUnlocks: nextPendingUnlocks,
            pendingNpcWelcomes: nextPendingNpcWelcomes,
          })
        );

        let nextStage5LostPending = Boolean(prev.stage5LostPending);
        let nextStage5FailGuidePhase: Stage5FailGuidePhase = prev.stage5FailGuidePhase || 'NONE';

        if (result.globalStage === 5 && result.victory) {
          nextStage5LostPending = false;
          nextStage5FailGuidePhase = 'COMPLETED';
        } else if (result.globalStage === 5 && !result.victory && !cleared.includes(5)) {
          const hasUpgradesNow = hasStage5FailUpgradeAvailable(nextBaseSave);
          nextStage5LostPending = true;
          nextStage5FailGuidePhase = hasUpgradesNow
            ? 'PRE_UPGRADE_DIALOGUE'
            : 'NO_UPGRADE_DIALOGUE';
        }

        let nextStage3VictoryGuidePending = Boolean(prev.stage3VictoryGuidePending);
        if (result.globalStage === 3 && result.victory && !cleared.includes(4)) {
          nextStage3VictoryGuidePending = true;
        } else if (result.globalStage >= 4 && result.victory) {
          nextStage3VictoryGuidePending = false;
        }

        return {
          ...nextBaseSave,
          stage5LostPending: nextStage5LostPending,
          stage5FailGuidePhase: nextStage5FailGuidePhase,
          stage3VictoryGuidePending: nextStage3VictoryGuidePending,
        };
      });
    },
    [battleMode]
  );

  const handleExitBattleToLobby = useCallback(() => {
    if (save.tutorialStep === 'POST_1_RESCUE_COMIC') {
      setScreen('COMIC');
      return;
    }
    setLobbyForcedTab('IDLE');
    setScreen('LOBBY');
  }, [save.tutorialStep]);

  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col lg:flex-row items-center justify-center gap-8 md:p-4 overflow-hidden">
      <aside className="hidden lg:flex flex-col gap-5 w-72 text-slate-200">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-amber-300 tracking-wide">
            怪物别想靠近
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
            6 张主题地图共 30 关 · 每张地图前 4 关为小 Boss，第 5 关迎战大 Boss！
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 text-xs">
          <div className="font-bold text-cyan-300 text-sm">玩法与强化说明</div>
          <p className="text-slate-300 leading-relaxed">
            使用鼠标/触摸滑动或 <span className="text-white font-bold">A / D</span> /{' '}
            <span className="text-white font-bold">← / →</span> 移动英雄。
          </p>
          <p className="text-slate-400 leading-relaxed">
            每位出阵英雄拥有 3 条随成长与突破解锁的专属词条，且可自由搭配最多 4 把装备武器直接上阵！通关收集各品阶材料前往「英雄装备」升级突破，
            {ADS_ENABLED
              ? '或在「商店」通过每日商品与广告补充钻石和体力。'
              : '或在「商店」通过每日商品与补给礼包补充钻石和体力。'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
          <div className="font-bold text-amber-300 text-sm">界面快速切换</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setScreen('SPLASH')}
              className={`px-3 py-2 rounded-xl font-bold transition ${
                screen === 'SPLASH'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              启动界面
            </button>
            <button
              type="button"
              onClick={() => {
                setLoadingTarget('LOBBY');
                setScreen('LOADING');
              }}
              className={`px-3 py-2 rounded-xl font-bold transition ${
                screen === 'LOADING'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              加载界面
            </button>
            <button
              type="button"
              onClick={() => {
                setLoadingTarget('LOBBY');
                setScreen('LOADING');
              }}
              className={`px-3 py-2 rounded-xl font-bold transition ${
                screen === 'LOBBY'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              主界面
            </button>
            <button
              type="button"
              onClick={() => handleStartBattle('normal')}
              className={`px-3 py-2 rounded-xl font-bold transition ${
                screen === 'BATTLE'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              核心战斗
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(SAVE_KEY);
              setSave(
                syncHeroClassLoadouts({
                  ...DEFAULT_SAVE,
                  idleLastClaimAt: Date.now(),
                })
              );
              setLobbyForcedTab(undefined);
              setScreen('SPLASH');
            }}
            className="w-full px-3 py-2 rounded-xl font-bold bg-rose-900/60 hover:bg-rose-800 border border-rose-500/40 text-rose-200 transition"
          >
            重置存档 · 从开场重测
          </button>
        </div>
      </aside>

      <div className="relative w-full h-[100dvh] md:w-[420px] md:h-[min(92dvh,820px)] md:rounded-[28px] md:border-[4px] md:border-slate-800 md:shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden bg-slate-900 shrink-0">
        {screen === 'SPLASH' && <SplashScreen onContinue={handleSplashContinue} />}

        {screen === 'LOADING' && (() => {
          const targetStage =
            STAGES.find((s) => s.globalStage === save.selectedStage) || STAGES[0];
          const targetMap = MAPS.find((m) => m.id === targetStage.mapId) || MAPS[0];
          return (
            <LoadingScreen
              label={
                loadingTarget === 'BATTLE'
                  ? `正在部署第 ${save.selectedStage} 关英雄与怪潮`
                  : '正在进入游戏主界面'
              }
              durationMs={loadingTarget === 'BATTLE' ? 950 : 1100}
              preloadUrls={
                loadingTarget === 'BATTLE' ? [targetMap.battleBg] : [GAME_IMAGES.campWorldMap]
              }
              biomeType={loadingTarget === 'BATTLE' ? targetMap.bossType : undefined}
              onComplete={handleLoadingComplete}
            />
          );
        })()}

        {screen === 'COMIC' && (
          <ComicStoryModal
            storyId={save.tutorialStep === 'POST_1_RESCUE_COMIC' ? 'rescue' : 'intro'}
            initialPage={save.tutorialComicPage || 0}
            onPageChange={(page) =>
              setSave((prev) => ({
                ...prev,
                tutorialComicPage: page,
              }))
            }
            onComplete={handleComicComplete}
          />
        )}

        {screen === 'LOBBY' && (
          <LobbyScreen
            save={save}
            forcedTab={lobbyForcedTab}
            onUpdateSave={handleUpdateSave}
            onStartBattle={handleStartBattle}
            onLaunchTutorialStage={handleLaunchTutorialStage}
          />
        )}

        {screen === 'BATTLE' && (
          <BattleArena
            save={save}
            mode={battleMode}
            onFinish={handleBattleFinish}
            onNextStage={handleNextStage}
            onExitToLobby={handleExitBattleToLobby}
          />
        )}
      </div>
    </div>
  );
}
