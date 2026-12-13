import {
  BATTLE_STAMINA_COST,
  DEFAULT_SAVE,
  EQUIPPABLE_WEAPON_ORDER,
  FEATURE_UNLOCK_CONFIGS,
  FEATURE_UNLOCK_ORDER,
  GAME_IMAGES,
  HEROES,
  HERO_CLASSES,
  HERO_CLASS_ORDER,
  MAPS,
  MAX_DAILY_QUICK_IDLE,
  MAX_WEAPON_LEVEL,
  MATERIAL_TIER_ORDER,
  NPCS,
  NPC_MAX_LEVEL,
  STAGES,
  getHeroActiveLoadout,
  getHeroDefaultWeapon,
  getWeaponBreakthroughCost,
  getWeaponMaxLevelForBreakthrough,
  getWeaponShardsRequired,
  getWeaponUpgradeCost,
  hasStage5FailUpgradeAvailable,
  isDefaultHeroWeapon,
} from './data/gameData';
import { getMiniGameApi, isMiniGameRuntime, registerAndroidBackHandler } from './platform';
import {
  computeViewport,
  ensureRoundRectPolyfill,
  getStorage,
  removeStorage,
  setStorage,
} from './utils/adapter';
import { soundFX } from './utils/sound';
import { makeHitRegistry } from './utils/canvasUi';
import { applyTimedStaminaRegen, spendBattleStamina } from './utils/staminaSystem';
import { SplashScreen } from './screens/splashScreen';
import { LoadingScreen } from './screens/loadingScreen';
import { ComicScreen } from './screens/comicScreen';
import { LobbyScreen } from './screens/lobbyScreen';
import { BattleArena } from './screens/battleArena';

const SAVE_KEY = 'home_defense_save_v2';
const SAVE_RESET_TOKEN = 'home_defense_reset_20261207_fresh_v5';

const VALID_TUTORIAL_STEPS = [
  'INTRO_COMIC',
  'STAGE_1',
  'POST_1_RESCUE_COMIC',
  'HOMELAND_1',
  'STAGE_2',
  'HOMELAND_2',
  'HOMELAND_2_EQUIP',
  'STAGE_3_LOSS',
  'HOMELAND_3_ENCOURAGE',
  'FORCE_UPGRADE',
  'STAGE_3_REMATCH',
  'DONE',
];

const VALID_STAGE5_GUIDE_PHASES = [
  'NONE',
  'PRE_UPGRADE_DIALOGUE',
  'GUIDING_UPGRADES',
  'POST_UPGRADE_DIALOGUE',
  'READY_TO_CHALLENGE',
  'NO_UPGRADE_DIALOGUE',
  'COMPLETED',
];

function sanitizeStage5FailGuidePhase(raw: unknown): string {
  if (typeof raw === 'string' && VALID_STAGE5_GUIDE_PHASES.includes(raw)) return raw;
  return 'NONE';
}

function sanitizeTutorialStep(raw: unknown, clearedStages: number[], unlockedHeroes: string[]): string {
  if (typeof raw === 'string' && VALID_TUTORIAL_STEPS.includes(raw)) return raw;
  return clearedStages.length > 0 || unlockedHeroes.length > 1 ? 'DONE' : 'INTRO_COMIC';
}

function cloneObj<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

function sanitizeHeroId(id: string): string | null {
  return id && Object.prototype.hasOwnProperty.call(HEROES, id) ? id : null;
}

function sanitizeNpcId(id: string): string | null {
  return id && Object.prototype.hasOwnProperty.call(NPCS, id) ? id : null;
}

function syncHeroClassLoadouts(save: any): any {
  const unlockedClasses = Array.from(
    new Set([
      'gun',
      ...(save.unlockedHeroClasses || []).filter((cid: string) => cid in HERO_CLASSES),
    ])
  );
  const activeHeroClass =
    save.activeHeroClass && unlockedClasses.includes(save.activeHeroClass)
      ? save.activeHeroClass
      : 'gun';
  const unlockedHeroes = Array.from(
    new Set((save.unlockedHeroes || []).filter((id: any) => !isDefaultHeroWeapon(id)))
  );
  const heroCharacterLevels: Record<string, number> = { ...(save.heroCharacterLevels || {}) };
  const heroCharacterBreakthroughs: Record<string, number> = {
    ...(save.heroCharacterBreakthroughs || {}),
  };
  const heroLevels: Record<string, number> = { ...(save.heroLevels || {}) };
  const weaponBreakthroughs: Record<string, number> = { ...(save.weaponBreakthroughs || {}) };
  let heroMetaChanged = false;
  unlockedClasses.forEach((cid: any) => {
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
    unlockedHeroes: unlockedHeroes as any,
    clearedStages: save.clearedStages || [],
    maxUnlockedStage: save.maxUnlockedStage || 1,
    weaponBreakthroughs,
    heroCharacterBreakthroughs,
  });
  const avatarHeroClass =
    save.avatarHeroClass && unlockedClasses.includes(save.avatarHeroClass)
      ? save.avatarHeroClass
      : undefined;
  const rawAvatarId = save.avatarId;
  const avatarId =
    rawAvatarId &&
    ((rawAvatarId in HERO_CLASSES && unlockedClasses.includes(rawAvatarId)) ||
      (rawAvatarId in NPCS && (save.unlockedNpcs || []).includes(rawAvatarId)))
      ? rawAvatarId
      : avatarHeroClass;
  const slotsChanged =
    equippedSlots.length !== (save.equippedSlots || []).length ||
    equippedSlots.some((id: any, idx: number) => save.equippedSlots?.[idx] !== id);
  const classesChanged =
    activeHeroClass !== save.activeHeroClass ||
    avatarHeroClass !== save.avatarHeroClass ||
    avatarId !== save.avatarId ||
    unlockedClasses.length !== (save.unlockedHeroClasses || []).length;
  const unlockedChanged = unlockedHeroes.length !== (save.unlockedHeroes || []).length;
  if (!slotsChanged && !classesChanged && !unlockedChanged && !heroMetaChanged) return save;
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

function sanitizeFeatureId(id: string): string | null {
  return FEATURE_UNLOCK_ORDER.includes(id as any) ? id : null;
}

function checkFeatureQualified(
  featureId: string,
  clearedStages: number[],
  unlockedNpcs: string[]
): boolean {
  const cleared = Array.isArray(clearedStages) ? clearedStages : [];
  const npcs = Array.isArray(unlockedNpcs) ? unlockedNpcs : [];
  const maxCleared = cleared.length > 0 ? Math.max(...cleared) : 0;
  switch (featureId) {
    case 'checkin':
      return cleared.includes(4) || maxCleared >= 4 || npcs.includes('npc_medic');
    case 'shop':
      return cleared.includes(5) || maxCleared >= 5 || npcs.includes('npc_pearl');
    default:
      return false;
  }
}

function applyShardUnlocks(save: any): any {
  if (save.tutorialStep && save.tutorialStep !== 'DONE') {
    return syncHeroClassLoadouts(save);
  }
  const unlockReq = getWeaponShardsRequired(1);
  let changed = false;
  const unlockedHeroes = [...(save.unlockedHeroes || [])];
  const heroLevels = { ...(save.heroLevels || {}) };
  const weaponShards = { ...(save.weaponShards || {}) };
  const unlockedHeroClasses = Array.from(new Set(['gun', ...(save.unlockedHeroClasses || [])]));
  const heroCharacterLevels = { ...(save.heroCharacterLevels || {}) };
  const heroCharacterBreakthroughs = { ...(save.heroCharacterBreakthroughs || {}) };
  const cleared = save.clearedStages || [];
  const maxCleared = cleared.length > 0 ? Math.max(...cleared) : 0;

  HERO_CLASS_ORDER.forEach((cid) => {
    const reqStage = HERO_CLASSES[cid].unlockStage;
    if (
      reqStage > 0 &&
      !unlockedHeroClasses.includes(cid) &&
      (cleared.includes(reqStage) || maxCleared >= reqStage)
    ) {
      unlockedHeroClasses.push(cid);
      heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
      heroCharacterBreakthroughs[cid] = heroCharacterBreakthroughs[cid] ?? 0;
      changed = true;
    }
  });
  EQUIPPABLE_WEAPON_ORDER.forEach((heroId) => {
    if (unlockedHeroes.includes(heroId)) return;
    const shards = weaponShards[heroId] || 0;
    if (shards >= unlockReq) {
      unlockedHeroes.push(heroId);
      heroLevels[heroId] = heroLevels[heroId] || 1;
      weaponShards[heroId] = shards - unlockReq;
      changed = true;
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

// 与 heroDeployPanel.ensureState 的选中武器保持一致：优先已装备的非默认武器。
// 用于给「FORCE_UPGRADE 未完成」的存档兜底补足刚好一次武器强化所需材料。
function getForceUpgradeWeaponCost(save: any) {
  const equipped = Array.isArray(save.equippedSlots) ? save.equippedSlots : [];
  const unlocked = Array.isArray(save.unlockedHeroes) ? save.unlockedHeroes : [];
  const isKnownWeapon = (id: any) =>
    Boolean(id) && !isDefaultHeroWeapon(id) && Object.prototype.hasOwnProperty.call(HEROES, id);
  const weaponId =
    equipped.find((id: any) => isKnownWeapon(id)) ||
    unlocked.find((id: any) => isKnownWeapon(id)) ||
    EQUIPPABLE_WEAPON_ORDER[0] ||
    'wukong';
  const lv = Math.max(1, Math.floor(save.heroLevels?.[weaponId] || 1));
  const bt = Math.max(0, Math.floor(save.weaponBreakthroughs?.[weaponId] || 0));
  const atWall = lv >= getWeaponMaxLevelForBreakthrough(bt) && lv < MAX_WEAPON_LEVEL && bt < 3;
  return atWall ? getWeaponBreakthroughCost(weaponId, bt) : getWeaponUpgradeCost(weaponId, lv);
}

function repairTutorialProgress(save: any): any {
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
    return { ...save, tutorialSubStep, tutorialComicPage, tutorialRewardClaimedSteps };
  }
  const unlockedHeroes = (save.unlockedHeroes || []).filter((id: any) => !isDefaultHeroWeapon(id));
  const heroLevels = { ...(save.heroLevels || {}) };
  const weaponShards = { ...(save.weaponShards || {}) };
  const gunLoadout: string[] = [];
  const materials = {
    green: save.materials?.green ?? 0,
    blue: save.materials?.blue ?? 0,
    purple: save.materials?.purple ?? 0,
    gold: save.materials?.gold ?? 0,
  };
  const unlockedNpcs = [...(save.unlockedNpcs || [])];
  const npcLevels = { ...(save.npcLevels || {}) };
  const ensureGunWeapon = (hid: string, equip: boolean) => {
    if (isDefaultHeroWeapon(hid as any)) return;
    if (!unlockedHeroes.includes(hid)) unlockedHeroes.push(hid);
    heroLevels[hid] = heroLevels[hid] || 1;
    if (equip && !gunLoadout.includes(hid) && gunLoadout.length < 2) gunLoadout.push(hid);
  };
  const ensureNpc = (nid: string) => {
    if (!unlockedNpcs.includes(nid)) unlockedNpcs.push(nid);
    npcLevels[nid] = npcLevels[nid] || 1;
  };
  let selectedStage = save.selectedStage;
  let maxUnlockedStage = Math.max(1, save.maxUnlockedStage);
  let coins = save.coins;
  let tutorialUpgradedInForce = Boolean(save.tutorialUpgradedInForce);

  if (step === 'INTRO_COMIC' || step === 'STAGE_1') {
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
    if (tutorialRewardClaimedSteps.includes('HOMELAND_2')) ensureGunWeapon('sausage', false);
  } else if (step === 'HOMELAND_2_EQUIP') {
    selectedStage = 3;
    maxUnlockedStage = Math.max(3, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', false);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
  } else if (step === 'STAGE_3_LOSS') {
    selectedStage = 3;
    maxUnlockedStage = Math.max(3, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', false);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
  } else if (step === 'HOMELAND_3_ENCOURAGE') {
    selectedStage = Math.max(4, save.selectedStage);
    maxUnlockedStage = Math.max(4, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', true);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
    ensureNpc('npc_cook');
  } else if (step === 'FORCE_UPGRADE') {
    selectedStage = Math.max(4, save.selectedStage);
    maxUnlockedStage = Math.max(4, maxUnlockedStage);
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', true);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
    ensureNpc('npc_cook');
    // 强化材料只在第三关回家园的 NPC 对话里按成本发放。
    // 兜底：未完成武器强化引导时，若材料被挪去做英雄升级，补足刚好一次武器强化的缺口，避免引导卡死。
    coins = Math.max(coins, 240);
    if (!tutorialUpgradedInForce) {
      const forcedCost = getForceUpgradeWeaponCost({
        ...save,
        heroLevels,
        weaponBreakthroughs: save.weaponBreakthroughs || {},
        unlockedHeroes,
        equippedSlots: gunLoadout,
      });
      const have = materials[forcedCost.tier] || 0;
      if (have < forcedCost.amount) materials[forcedCost.tier] = forcedCost.amount;
      coins = Math.max(coins, forcedCost.coins);
    }
  } else if (step === 'STAGE_3_REMATCH') {
    selectedStage = Math.max(4, save.selectedStage);
    maxUnlockedStage = Math.max(4, maxUnlockedStage);
    tutorialUpgradedInForce = true;
    ensureGunWeapon('flashlight', true);
    ensureGunWeapon('sausage', true);
    ensureNpc('npc_scout');
    ensureNpc('npc_forager');
    ensureNpc('npc_cook');
  }
  if (!['INTRO_COMIC', 'STAGE_1', 'POST_1_RESCUE_COMIC'].includes(step)) {
    const existingSlots = Array.isArray(save.equippedSlots) ? save.equippedSlots : [];
    existingSlots.forEach((id: string) => {
      if (
        id &&
        !isDefaultHeroWeapon(id as any) &&
        (HEROES as any)[id] &&
        unlockedHeroes.includes(id) &&
        !gunLoadout.includes(id) &&
        gunLoadout.length < 2
      ) {
        gunLoadout.push(id);
      }
    });
  }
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
    equippedSlots: step === 'INTRO_COMIC' || step === 'STAGE_1' ? [] : gunLoadout.slice(0, 2),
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

function sanitizeSaveObject(parsed: any): any {
  if (!parsed || typeof parsed !== 'object') {
    const def = cloneObj(DEFAULT_SAVE);
    def.idleLastClaimAt = Date.now();
    return applyTimedStaminaRegen(syncHeroClassLoadouts(def));
  }
  const heroLevels: Record<string, number> = { ...(DEFAULT_SAVE.heroLevels as any) };
  Object.entries(parsed.heroLevels || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v > 0) {
      heroLevels[mapped] = Math.max(heroLevels[mapped] || 1, v);
    }
  });
  const weaponShards: Record<string, number> = { ...(DEFAULT_SAVE.weaponShards as any) };
  Object.entries(parsed.weaponShards || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v >= 0) weaponShards[mapped] = v;
  });
  const unlockedList = Array.isArray(parsed.unlockedHeroes)
    ? parsed.unlockedHeroes
        .map((id: any) => sanitizeHeroId(String(id)))
        .filter((id: any) => id !== null && !isDefaultHeroWeapon(id))
    : DEFAULT_SAVE.unlockedHeroes;
  const unlockedHeroes = Array.from(new Set([...DEFAULT_SAVE.unlockedHeroes, ...unlockedList]));

  const rawUnlockedClasses = Array.isArray(parsed.unlockedHeroClasses)
    ? parsed.unlockedHeroClasses.filter((id: string) => id in HERO_CLASSES)
    : [];
  const clearedList = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
  const maxCleared = clearedList.length > 0 ? Math.max(...clearedList) : 0;
  const unlockedHeroClasses = Array.from(
    new Set([
      'gun',
      ...rawUnlockedClasses,
      ...HERO_CLASS_ORDER.filter((cid) => {
        const req = HERO_CLASSES[cid].unlockStage;
        return req > 0 && (clearedList.includes(req) || maxCleared >= req);
      }),
    ])
  );
  const activeHeroClass =
    parsed.activeHeroClass &&
    parsed.activeHeroClass in HERO_CLASSES &&
    unlockedHeroClasses.includes(parsed.activeHeroClass)
      ? parsed.activeHeroClass
      : 'gun';
  const heroCharacterLevels: Record<string, number> = { gun: 1 };
  Object.entries(parsed.heroCharacterLevels || {}).forEach(([k, v]) => {
    if (k in HERO_CLASSES && typeof v === 'number' && v >= 1) {
      heroCharacterLevels[k] = Math.min(25, Math.floor(v));
    }
  });
  unlockedHeroClasses.forEach((cid) => {
    heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
  });
  const heroCharacterBreakthroughs: Record<string, number> = { gun: 0 };
  Object.entries(parsed.heroCharacterBreakthroughs || {}).forEach(([k, v]) => {
    if (k in HERO_CLASSES && typeof v === 'number' && v >= 0) {
      heroCharacterBreakthroughs[k] = Math.min(3, Math.floor(v));
    }
  });
  unlockedHeroClasses.forEach((cid) => {
    heroCharacterBreakthroughs[cid] = heroCharacterBreakthroughs[cid] ?? 0;
  });
  const weaponBreakthroughs: Record<string, number> = {};
  Object.entries(parsed.weaponBreakthroughs || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v >= 0) {
      weaponBreakthroughs[mapped] = Math.min(3, Math.floor(v));
    }
  });
  const materials: Record<string, number> = { ...(DEFAULT_SAVE.materials as any) };
  const rawMats = parsed.materials || {};
  MATERIAL_TIER_ORDER.forEach((tier) => {
    const val = rawMats[tier];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      materials[tier] = Math.floor(val);
    }
  });
  const rawEquipped = Array.isArray(parsed.equippedSlots)
    ? parsed.equippedSlots
        .map((id: any) => sanitizeHeroId(String(id)))
        .filter((id: any) => id !== null && !isDefaultHeroWeapon(id) && unlockedHeroes.includes(id))
    : [];
  const maxUnlockedStage = typeof parsed.maxUnlockedStage === 'number' ? parsed.maxUnlockedStage : 1;
  const equippedSlots = getHeroActiveLoadout({
    equippedSlots: rawEquipped,
    unlockedHeroes: unlockedHeroes as any,
    clearedStages: clearedList,
    maxUnlockedStage,
    weaponBreakthroughs,
    heroCharacterBreakthroughs,
  });

  const unlockedNpcs = Array.from(
    new Set(
      Array.isArray(parsed.unlockedNpcs)
        ? parsed.unlockedNpcs.map((id: any) => sanitizeNpcId(String(id))).filter(Boolean)
        : []
    )
  ) as string[];
  const npcLevels: Record<string, number> = {};
  Object.entries(parsed.npcLevels || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 1) {
      npcLevels[mapped] = Math.min(NPC_MAX_LEVEL, Math.floor(v));
    }
  });
  unlockedNpcs.forEach((id) => {
    npcLevels[id] = npcLevels[id] || 1;
  });
  const npcShards: Record<string, number> = {};
  Object.entries(parsed.npcShards || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 0) npcShards[mapped] = Math.floor(v);
  });
  const npcRescuedByHero: Record<string, string> = {};
  Object.entries(parsed.npcRescuedByHero || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'string' && v in HERO_CLASSES) npcRescuedByHero[mapped] = v;
  });
  const idleAssignedNpcs = [...unlockedNpcs];
  const idleLastClaimAt =
    typeof parsed.idleLastClaimAt === 'number' && parsed.idleLastClaimAt > 0
      ? parsed.idleLastClaimAt
      : Date.now();
  const idleQuickUsedToday =
    typeof parsed.idleQuickUsedToday === 'number' && parsed.idleQuickUsedToday >= 0
      ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday))
      : 0;
  const migratedTutorialStep = sanitizeTutorialStep(parsed.tutorialStep, clearedList, unlockedHeroes);
  const unlockedFeatures = Array.isArray(parsed.unlockedFeatures)
    ? Array.from(
        new Set(parsed.unlockedFeatures.map((id: any) => sanitizeFeatureId(String(id))).filter(Boolean))
      )
    : FEATURE_UNLOCK_ORDER.filter((fid) => checkFeatureQualified(fid, clearedList, unlockedNpcs));
  const pendingFeatureUnlocks = Array.isArray(parsed.pendingFeatureUnlocks)
    ? Array.from(
        new Set(
          parsed.pendingFeatureUnlocks
            .map((id: any) => sanitizeFeatureId(String(id)))
            .filter((id: any) => id && unlockedFeatures.includes(id))
        )
      )
    : [];
  const guidedFeature =
    parsed.guidedFeature && sanitizeFeatureId(String(parsed.guidedFeature))
      ? sanitizeFeatureId(String(parsed.guidedFeature))
      : null;
  const pendingNpcWelcomes = Array.isArray(parsed.pendingNpcWelcomes)
    ? Array.from(
        new Set(
          parsed.pendingNpcWelcomes
            .map((id: any) => sanitizeNpcId(String(id)))
            .filter((id: any) => id && unlockedNpcs.includes(id))
        )
      )
    : [];

  const rawStage5Phase = sanitizeStage5FailGuidePhase(parsed.stage5FailGuidePhase);
  const prelimSave = applyTimedStaminaRegen(
    repairTutorialProgress(
      applyShardUnlocks({
        ...cloneObj(DEFAULT_SAVE),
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
        stage2LaunchGuidePending: Boolean(parsed.stage2LaunchGuidePending),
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
    stage2LaunchGuidePending:
      Boolean(prelimSave.stage2LaunchGuidePending) &&
      prelimSave.tutorialStep === 'STAGE_2' &&
      !prelimSave.clearedStages.includes(2),
  };
}

function loadSaveData(): any {
  try {
    if (!getStorage(SAVE_RESET_TOKEN)) {
      removeStorage(SAVE_KEY);
      setStorage(SAVE_RESET_TOKEN, '1');
      return syncHeroClassLoadouts({ ...cloneObj(DEFAULT_SAVE), idleLastClaimAt: Date.now() });
    }
    const raw = getStorage(SAVE_KEY);
    if (!raw) {
      return syncHeroClassLoadouts({ ...cloneObj(DEFAULT_SAVE), idleLastClaimAt: Date.now() });
    }
    return sanitizeSaveObject(JSON.parse(raw));
  } catch {
    return syncHeroClassLoadouts({ ...cloneObj(DEFAULT_SAVE), idleLastClaimAt: Date.now() });
  }
}

export interface UnifiedGameHandle {
  destroy: () => void;
}

export function startUnifiedGame(container?: HTMLElement | null): UnifiedGameHandle {
  const mg = getMiniGameApi();
  const isMiniGame = isMiniGameRuntime();

  const canvas: HTMLCanvasElement =
    isMiniGame && mg && mg.createCanvas
      ? mg.createCanvas()
      : document.createElement('canvas');

  if (!isMiniGame && typeof document !== 'undefined') {
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    canvas.style.userSelect = 'none';
    if (container) {
      container.innerHTML = '';
      container.appendChild(canvas);
    } else if (!canvas.parentElement) {
      document.body.appendChild(canvas);
    }
  }

  const ctx = canvas.getContext('2d')!;
  ensureRoundRectPolyfill(ctx);

  let viewport = computeViewport(container?.clientWidth, container?.clientHeight);
  let screenState = 'SPLASH';
  let loadingTarget = 'LOBBY';
  let lobbyForcedTab: string | null = null;
  let battleMode: 'normal' | 'dungeon' = 'normal';
  let activeScreen: any = null;
  const hits = makeHitRegistry();

  function applyCanvasSize() {
    viewport = computeViewport(container?.clientWidth, container?.clientHeight);
    canvas.width = Math.max(1, Math.round(viewport.screenW * viewport.dpr));
    canvas.height = Math.max(1, Math.round(viewport.screenH * viewport.dpr));
    if (canvas.style) {
      canvas.style.width = `${viewport.screenW}px`;
      canvas.style.height = `${viewport.screenH}px`;
    }
    if (screenState === 'BATTLE' && activeScreen && activeScreen.setViewport) {
      activeScreen.setViewport(viewport.logicalW, viewport.logicalH);
    }
  }
  applyCanvasSize();

  let save = loadSaveData();
  soundFX.setSoundEnabled(save.soundEnabled !== false);
  soundFX.setSoundVolume(typeof save.soundVolume === 'number' ? save.soundVolume : 0.85);
  soundFX.setMusicEnabled(save.musicEnabled !== false);
  soundFX.setMusicVolume(typeof save.musicVolume === 'number' ? save.musicVolume : 0.78);

  function persistSave(nextSave: any) {
    save = applyTimedStaminaRegen(applyShardUnlocks(nextSave));
    soundFX.setSoundEnabled(save.soundEnabled !== false);
    soundFX.setSoundVolume(typeof save.soundVolume === 'number' ? save.soundVolume : 0.85);
    soundFX.setMusicEnabled(save.musicEnabled !== false);
    soundFX.setMusicVolume(typeof save.musicVolume === 'number' ? save.musicVolume : 0.78);
    try {
      setStorage(SAVE_KEY, JSON.stringify(save));
    } catch {
      // ignore storage errors
    }
    if (screenState === 'LOBBY' && activeScreen && activeScreen.setSave) {
      activeScreen.setSave(save);
    } else if (screenState === 'BATTLE' && activeScreen) {
      activeScreen.save = save;
    }
  }

  function updateSave(updater: (prev: any) => any) {
    const next = updater(save);
    persistSave(next);
  }

  function resetSave() {
    removeStorage(SAVE_KEY);
    const fresh = syncHeroClassLoadouts({
      ...cloneObj(DEFAULT_SAVE),
      idleLastClaimAt: Date.now(),
    });
    lobbyForcedTab = null;
    persistSave(fresh);
    enterScreen('SPLASH');
  }

  function replaceSaveFromCloud(rawCloudSave: any) {
    const sanitized = sanitizeSaveObject(rawCloudSave);
    persistSave(sanitized);
    return sanitized;
  }

  function launchTutorialStage(stageNum: number) {
    const clampedStage = Math.min(30, Math.max(1, stageNum));
    updateSave((prev) => ({
      ...prev,
      selectedStage: clampedStage,
      maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage),
      stamina:
        prev.stamina >= BATTLE_STAMINA_COST ? prev.stamina - BATTLE_STAMINA_COST : prev.stamina,
    }));
    battleMode = 'normal';
    loadingTarget = 'BATTLE';
    enterScreen('LOADING');
  }

  function enterScreen(nextState: string) {
    screenState = nextState;
    hits.clear();

    if (nextState === 'SPLASH') {
      soundFX.setBgmDucked(false);
      soundFX.playBgm('lobby');
      activeScreen = new SplashScreen(
        () => {
          if (save.tutorialStep === 'INTRO_COMIC' || save.tutorialStep === 'POST_1_RESCUE_COMIC') {
            enterScreen('COMIC');
            return;
          }
          lobbyForcedTab =
            save.tutorialStep !== 'DONE' ||
            (save.stage5LostPending && !(save.clearedStages || []).includes(5))
              ? 'IDLE'
              : null;
          loadingTarget = 'LOBBY';
          enterScreen('LOADING');
        },
        { selectedStage: save.selectedStage }
      );
      return;
    }

    if (nextState === 'LOADING') {
      soundFX.setBgmDucked(false);
      soundFX.playBgm(loadingTarget === 'BATTLE' ? 'battle' : 'lobby');
      const targetStage = STAGES.find((s) => s.globalStage === save.selectedStage) || STAGES[0];
      const targetMap = MAPS.find((m) => m.id === targetStage.mapId) || MAPS[0];
      activeScreen = new LoadingScreen({
        label:
          loadingTarget === 'BATTLE'
            ? `正在部署第 ${save.selectedStage} 关英雄与怪潮`
            : '正在进入游戏主界面',
        durationMs: loadingTarget === 'BATTLE' ? 950 : 1100,
        preloadUrls: [loadingTarget === 'BATTLE' ? targetMap.battleBg : GAME_IMAGES.campWorldMap],
        biomeType: loadingTarget === 'BATTLE' ? targetMap.bossType : undefined,
        onComplete: () => {
          enterScreen(loadingTarget);
        },
      });
      return;
    }

    if (nextState === 'COMIC') {
      soundFX.setBgmDucked(false);
      soundFX.playBgm('lobby');
      const storyId = save.tutorialStep === 'POST_1_RESCUE_COMIC' ? 'rescue' : 'intro';
      activeScreen = new ComicScreen(
        storyId,
        () => {
          if (save.tutorialStep === 'POST_1_RESCUE_COMIC') {
            updateSave((prev) => ({
              ...prev,
              tutorialStep: 'HOMELAND_1',
              tutorialSubStep: 0,
              tutorialComicPage: 0,
            }));
            lobbyForcedTab = 'IDLE';
            enterScreen('LOBBY');
            return;
          }
          updateSave((prev) =>
            syncHeroClassLoadouts({
              ...prev,
              tutorialStep: 'STAGE_1',
              tutorialSubStep: 0,
              tutorialComicPage: 0,
              selectedStage: 1,
              maxUnlockedStage: Math.max(1, prev.maxUnlockedStage),
              unlockedHeroes: [],
              equippedSlots: [],
              stamina: Math.max(BATTLE_STAMINA_COST, prev.stamina) - BATTLE_STAMINA_COST,
            })
          );
          battleMode = 'normal';
          loadingTarget = 'BATTLE';
          enterScreen('LOADING');
        },
        {
          initialPage: save.tutorialComicPage || 0,
          onPageChange: (pageIdx: number) => {
            updateSave((prev) => ({
              ...prev,
              tutorialComicPage: pageIdx,
            }));
          },
        }
      );
      return;
    }

    if (nextState === 'LOBBY') {
      soundFX.setBgmDucked(false);
      soundFX.playBgm('lobby');
      const initialTab = lobbyForcedTab || 'IDLE';
      lobbyForcedTab = null;
      activeScreen = new LobbyScreen(
        save,
        updateSave,
        (mode?: 'normal' | 'dungeon') => {
          battleMode = mode || 'normal';
          loadingTarget = 'BATTLE';
          enterScreen('LOADING');
        },
        resetSave,
        replaceSaveFromCloud,
        {
          forcedTab: initialTab,
          onLaunchTutorialStage: launchTutorialStage,
        }
      );
      return;
    }

    if (nextState === 'BATTLE') {
      soundFX.setBgmDucked(false);
      soundFX.playBgm('battle');
      activeScreen = new BattleArena(
        save,
        battleMode,
        (result: any) => {
          updateSave((prev) => {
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

            // 关卡不再掉落武器碎片与强化材料，存档中的 weaponShards/materials 由 ...prev 原样保留。

            const prevUnlockedSet = new Set(prev.unlockedNpcs || []);
            const nextUnlockedNpcs = [...(prev.unlockedNpcs || [])];
            const nextNpcLevels = { ...(prev.npcLevels || {}) };
            const nextNpcRescuedByHero = { ...(prev.npcRescuedByHero || {}) };
            const rescuingHeroClass = prev.activeHeroClass || 'gun';
            const newlyRescuedNpcs: string[] = [];
            if (result.rescuedNpcs) {
              result.rescuedNpcs.forEach((npcId: string) => {
                if ((NPCS as any)[npcId] && !nextUnlockedNpcs.includes(npcId)) {
                  nextUnlockedNpcs.push(npcId);
                  nextNpcLevels[npcId] = nextNpcLevels[npcId] || 1;
                  nextNpcRescuedByHero[npcId] = rescuingHeroClass;
                  if (!prevUnlockedSet.has(npcId)) {
                    newlyRescuedNpcs.push(npcId);
                  }
                }
              });
            }

            const nextNpcShards = { ...(prev.npcShards || {}) };
            if (result.npcShardDrops) {
              Object.entries(result.npcShardDrops).forEach(([id, amt]: [string, any]) => {
                if ((NPCS as any)[id] && amt > 0) {
                  nextNpcShards[id] = (nextNpcShards[id] || 0) + amt;
                }
              });
            }

            let nextTutorialStep = prev.tutorialStep || 'DONE';
            if (nextTutorialStep === 'STAGE_1' && result.victory && result.globalStage === 1) {
              nextTutorialStep = 'POST_1_RESCUE_COMIC';
            } else if (
              nextTutorialStep === 'STAGE_2' &&
              result.victory &&
              result.globalStage === 2
            ) {
              nextTutorialStep = 'HOMELAND_2';
            } else if (
              nextTutorialStep === 'STAGE_3_LOSS' &&
              result.victory &&
              result.globalStage === 3
            ) {
              nextTutorialStep = 'HOMELAND_3_ENCOURAGE';
            } else if (
              nextTutorialStep === 'STAGE_3_REMATCH' &&
              (result.globalStage >= 4 || (result.victory && result.globalStage === 3))
            ) {
              nextTutorialStep = 'DONE';
            }

            const nextUnlockedFeatures = [...(prev.unlockedFeatures || [])];
            const nextPendingUnlocks = [...(prev.pendingFeatureUnlocks || [])];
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

            const nextPendingNpcWelcomes = [...(prev.pendingNpcWelcomes || [])];
            newlyRescuedNpcs.forEach((npcId) => {
              const coveredByTutorial =
                (nextTutorialStep === 'POST_1_RESCUE_COMIC' && npcId === 'npc_scout') ||
                (nextTutorialStep === 'HOMELAND_2' &&
                  npcId === nextUnlockedNpcs[nextUnlockedNpcs.length - 1]);
              const coveredByFeatureUnlock = nextPendingUnlocks.some(
                (fid) =>
                  (FEATURE_UNLOCK_CONFIGS as any)[fid] &&
                  (FEATURE_UNLOCK_CONFIGS as any)[fid].npcId === npcId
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
            const tutorialSelectedStage = nextSelected;

            const nextBaseSave = applyTimedStaminaRegen(
              applyShardUnlocks({
                ...prev,
                coins: prev.coins + result.coinsEarned,
                gems: prev.gems + result.gemsEarned,
                totalKills: prev.totalKills + result.kills,
                clearedStages: cleared,
                maxUnlockedStage: nextUnlock,
                selectedStage: tutorialSelectedStage,
                unlockedNpcs: nextUnlockedNpcs,
                npcLevels: nextNpcLevels,
                npcRescuedByHero: nextNpcRescuedByHero,
                npcShards: nextNpcShards,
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
            let nextStage5FailGuidePhase = prev.stage5FailGuidePhase || 'NONE';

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
        (nextStageNum: number) => {
          const clampedStage = Math.min(30, Math.max(1, nextStageNum));
          updateSave((prev) => ({
            ...spendBattleStamina(prev, BATTLE_STAMINA_COST),
            selectedStage: clampedStage,
            maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage),
          }));
          battleMode = 'normal';
          loadingTarget = 'BATTLE';
          enterScreen('LOADING');
        },
        () => {
          if (save.tutorialStep === 'POST_1_RESCUE_COMIC') {
            enterScreen('COMIC');
            return;
          }
          lobbyForcedTab = 'IDLE';
          enterScreen('LOBBY');
        }
      );
      if (activeScreen && activeScreen.setViewport) {
        activeScreen.setViewport(viewport.logicalW, viewport.logicalH);
      }
    }
  }

  enterScreen('SPLASH');

  const touchState: any = {
    active: false,
    touchId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
    sliderTarget: null,
    scrollTarget: null,
    scrollStartOffset: 0,
    panTarget: null,
    panStartX: 0,
    panStartY: 0,
    draggingBattle: false,
    pinch: {
      active: false,
      startDist: 0,
      startZoom: 1,
      centerX: 0,
      centerY: 0,
      panX: 0,
      panY: 0,
      target: null,
    },
  };

  function getCanvasClientOffset(clientX: number, clientY: number) {
    if (!isMiniGame && canvas.getBoundingClientRect) {
      const rect = canvas.getBoundingClientRect();
      return {
        cx: clientX - rect.left,
        cy: clientY - rect.top,
      };
    }
    return { cx: clientX, cy: clientY };
  }

  function toLogical(clientX: number, clientY: number) {
    const { cx, cy } = getCanvasClientOffset(clientX, clientY);
    return {
      x: (cx - viewport.offsetX) / viewport.scale,
      y: (cy - viewport.offsetY) / viewport.scale,
    };
  }

  function extractTouchCoords(t: any) {
    if (!t) return null;
    const x =
      typeof t.clientX === 'number'
        ? t.clientX
        : typeof t.x === 'number'
          ? t.x
          : t.pageX;
    const y =
      typeof t.clientY === 'number'
        ? t.clientY
        : typeof t.y === 'number'
          ? t.y
          : t.pageY;
    if (typeof x !== 'number' || typeof y !== 'number') return null;
    return { x, y };
  }

  function touchDistanceAndCenter(a: any, b: any) {
    const ca = extractTouchCoords(a);
    const cb = extractTouchCoords(b);
    if (!ca || !cb) return { dist: 0, cx: 0, cy: 0 };
    const pa = toLogical(ca.x, ca.y);
    const pb = toLogical(cb.x, cb.y);
    return {
      dist: Math.hypot(pa.x - pb.x, pa.y - pb.y),
      cx: (pa.x + pb.x) / 2,
      cy: (pa.y + pb.y) / 2,
    };
  }

  function beginPinch(touches: any) {
    if (!touches || touches.length < 2) return false;
    const panTarget = touchState.panTarget;
    if (!panTarget || !panTarget.state || !Number.isFinite(panTarget.state.zoomFloor)) return false;
    const info = touchDistanceAndCenter(touches[0], touches[1]);
    const st = panTarget.state;
    const pinch = touchState.pinch;
    pinch.active = true;
    pinch.target = panTarget;
    pinch.startDist = info.dist;
    pinch.startZoom = Number.isFinite(st.zoom) ? st.zoom : 1;
    pinch.centerX = info.cx;
    pinch.centerY = info.cy;
    pinch.panX = Number.isFinite(st.x) ? st.x : 0;
    pinch.panY = Number.isFinite(st.y) ? st.y : 0;
    touchState.sliderTarget = null;
    touchState.scrollTarget = null;
    touchState.draggingBattle = false;
    touchState.moved = true;
    return true;
  }

  function movePinch(touches: any) {
    const pinch = touchState.pinch;
    if (!pinch.active || !pinch.target || !touches || touches.length < 2) return false;
    const info = touchDistanceAndCenter(touches[0], touches[1]);
    if (pinch.startDist <= 0) return true;
    const st = pinch.target.state;
    const floor = st.zoomFloor || 1;
    const nextZoom = Math.max(floor, Math.min(1, pinch.startZoom * (info.dist / pinch.startDist)));
    const mapX = (pinch.centerX - pinch.panX) / pinch.startZoom;
    const mapY = (pinch.centerY - pinch.panY) / pinch.startZoom;
    st.zoom = nextZoom;
    const sw = (st.baseMapW || 0) * nextZoom;
    const sh = (st.baseMapH || 0) * nextZoom;
    const minX = viewport.logicalW - sw;
    const minY = viewport.logicalH - sh;
    st.x = Math.max(Math.min(0, minX), Math.min(0, pinch.centerX - mapX * nextZoom));
    st.y = Math.max(Math.min(0, minY), Math.min(0, pinch.centerY - mapY * nextZoom));
    return true;
  }

  function endPinch() {
    const pinch = touchState.pinch;
    if (!pinch.active) return;
    pinch.active = false;
    pinch.target = null;
    touchState.moved = true;
    touchState.active = false;
    touchState.touchId = null;
    touchState.sliderTarget = null;
    touchState.scrollTarget = null;
    touchState.panTarget = null;
  }

  function onPointerDown(clientX: number, clientY: number) {
    soundFX.unlock();
    const pt = toLogical(clientX, clientY);
    touchState.active = true;
    touchState.startX = pt.x;
    touchState.startY = pt.y;
    touchState.lastX = pt.x;
    touchState.lastY = pt.y;
    touchState.moved = false;

    const slider = hits.findSlider(pt.x, pt.y);
    if (slider) {
      touchState.sliderTarget = slider;
      touchState.scrollTarget = null;
      touchState.panTarget = null;
      touchState.draggingBattle = false;
      if (slider.onDrag) slider.onDrag(pt.x);
      return;
    }

    touchState.sliderTarget = null;
    touchState.scrollTarget = hits.findScroll(pt.x, pt.y);
    touchState.scrollStartOffset = touchState.scrollTarget ? touchState.scrollTarget.state.offset : 0;
    // 按在地图热区（NPC / 探索入口 / 按钮）上同样允许拖动平移。
    // 点击与拖动的区分交给 onPointerUp 的 moved 判定：轻点触发 onTap，滑动只平移不误触。
    touchState.panTarget = touchState.scrollTarget ? null : hits.findPan(pt.x, pt.y);
    touchState.panStartX =
      touchState.panTarget && Number.isFinite(touchState.panTarget.state.x)
        ? touchState.panTarget.state.x
        : 0;
    touchState.panStartY =
      touchState.panTarget && Number.isFinite(touchState.panTarget.state.y)
        ? touchState.panTarget.state.y
        : 0;

    if (screenState === 'BATTLE' && activeScreen && !activeScreen.paused && !activeScreen.endResult) {
      const hitBtn = hits.hitTest(pt.x, pt.y);
      if (!hitBtn) {
        touchState.draggingBattle = true;
        activeScreen.handlePointerX(pt.x, viewport.logicalW, viewport.logicalH);
      } else {
        touchState.draggingBattle = false;
      }
    } else {
      touchState.draggingBattle = false;
    }
  }

  function onPointerMove(clientX: number, clientY: number) {
    if (!touchState.active) return;
    const pt = toLogical(clientX, clientY);
    touchState.lastX = pt.x;
    touchState.lastY = pt.y;
    const dist = Math.hypot(pt.x - touchState.startX, pt.y - touchState.startY);
    if (dist > 6) touchState.moved = true;

    if (touchState.sliderTarget) {
      if (touchState.sliderTarget.onDrag) {
        touchState.sliderTarget.onDrag(pt.x);
      }
      return;
    }

    if (touchState.draggingBattle && screenState === 'BATTLE' && activeScreen) {
      activeScreen.handlePointerX(pt.x, viewport.logicalW, viewport.logicalH);
      return;
    }

    if (touchState.scrollTarget && Math.abs(pt.y - touchState.startY) > 6) {
      const sc = touchState.scrollTarget;
      const dy = pt.y - touchState.startY;
      const scale = sc.state._popupScrollScale || 1;
      sc.state.offset = Math.max(
        0,
        Math.min(sc.state.maxScroll || 0, touchState.scrollStartOffset - dy / scale)
      );
      return;
    }

    if (touchState.panTarget && dist > 6) {
      touchState.moved = true;
      const pn = touchState.panTarget;
      const minX = Number.isFinite(pn.minX)
        ? pn.minX
        : Number.isFinite(pn.state && pn.state.minX)
          ? pn.state.minX
          : 0;
      const maxX = Number.isFinite(pn.maxX)
        ? pn.maxX
        : Number.isFinite(pn.state && pn.state.maxX)
          ? pn.state.maxX
          : 0;
      const minY = Number.isFinite(pn.minY)
        ? pn.minY
        : Number.isFinite(pn.state && pn.state.minY)
          ? pn.state.minY
          : 0;
      const maxY = Number.isFinite(pn.maxY)
        ? pn.maxY
        : Number.isFinite(pn.state && pn.state.maxY)
          ? pn.state.maxY
          : 0;
      const dx = pt.x - touchState.startX;
      const dy = pt.y - touchState.startY;
      pn.state.x = Math.max(minX, Math.min(maxX, touchState.panStartX + dx));
      pn.state.y = Math.max(minY, Math.min(maxY, touchState.panStartY + dy));
    }
  }

  function onPointerUp(clientX: number, clientY: number) {
    if (!touchState.active) return;
    const pt = toLogical(clientX, clientY);
    const wasSlider = Boolean(touchState.sliderTarget);
    const wasTap =
      !wasSlider &&
      !touchState.moved &&
      Math.hypot(pt.x - touchState.startX, pt.y - touchState.startY) <= 10;

    touchState.active = false;
    touchState.touchId = null;
    touchState.sliderTarget = null;
    touchState.draggingBattle = false;
    touchState.scrollTarget = null;
    touchState.panTarget = null;

    if (wasTap) {
      const hit = hits.hitTest(pt.x, pt.y);
      if (hit && hit.onTap) {
        hit.onTap();
      }
    }
  }

  function findTouchById(list: any, touchId: number | null) {
    if (!list || !list.length) return null;
    if (touchId === null || touchId === undefined) return list[0];
    for (let i = 0; i < list.length; i++) {
      if (list[i] && list[i].identifier === touchId) return list[i];
    }
    return null;
  }

  function refreshStaminaOnResume() {
    if (save.stamina < save.maxStamina) {
      const refreshed = applyTimedStaminaRegen(save, Date.now());
      if (refreshed !== save) persistSave(refreshed);
    }
  }

  const cleanups: Array<() => void> = [];

  if (isMiniGame && mg && mg.onTouchStart) {
    mg.onTouchStart((e: any) => {
      const touches = e && e.touches;
      if (touches && touches.length >= 2) {
        beginPinch(touches);
        return;
      }
      const t = (e && e.changedTouches && e.changedTouches[0]) || (touches && touches[0]);
      const coords = extractTouchCoords(t);
      if (coords) {
        touchState.touchId = t && typeof t.identifier === 'number' ? t.identifier : null;
        onPointerDown(coords.x, coords.y);
      }
    });
    mg.onTouchMove((e: any) => {
      if (touchState.pinch.active) {
        movePinch(e && e.touches);
        return;
      }
      const t =
        findTouchById(e && e.touches, touchState.touchId) ||
        findTouchById(e && e.changedTouches, touchState.touchId) ||
        (touchState.touchId === null && e && e.touches && e.touches[0]);
      const coords = extractTouchCoords(t);
      if (coords) onPointerMove(coords.x, coords.y);
    });
    mg.onTouchEnd((e: any) => {
      if (touchState.pinch.active) {
        if (!e || !e.touches || e.touches.length < 2) endPinch();
        return;
      }
      const t =
        findTouchById(e && e.changedTouches, touchState.touchId) ||
        findTouchById(e && e.touches, touchState.touchId) ||
        (touchState.touchId === null &&
          ((e && e.changedTouches && e.changedTouches[0]) || (e && e.touches && e.touches[0])));
      if (!t) {
        if (e && e.touches && e.touches.length === 0) {
          onPointerUp(
            touchState.lastX * viewport.scale + viewport.offsetX,
            touchState.lastY * viewport.scale + viewport.offsetY
          );
        }
        return;
      }
      const coords = extractTouchCoords(t);
      if (coords) onPointerUp(coords.x, coords.y);
    });
    mg.onTouchCancel?.(() => {
      endPinch();
      touchState.active = false;
      touchState.touchId = null;
      touchState.sliderTarget = null;
      touchState.draggingBattle = false;
      touchState.scrollTarget = null;
      touchState.panTarget = null;
    });
    mg.onHide?.(() => {
      soundFX.handleAppHide();
      if (screenState === 'BATTLE' && activeScreen && !activeScreen.endResult) {
        activeScreen.setPaused(true);
      }
    });
    mg.onShow?.(() => {
      soundFX.handleAppShow();
      refreshStaminaOnResume();
    });
    mg.onAudioInterruptionBegin?.(() => {
      soundFX.handleAppHide();
    });
    mg.onAudioInterruptionEnd?.(() => {
      soundFX.handleAppShow();
    });
    mg.onWindowResize?.(() => {
      applyCanvasSize();
    });
  } else if (typeof window !== 'undefined') {
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && touchState.pinch.active) return;
      onPointerDown(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && touchState.pinch.active) return;
      onPointerMove(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && touchState.pinch.active) return;
      onPointerUp(e.clientX, e.clientY);
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches && e.touches.length >= 2) {
        if (!touchState.panTarget) {
          const coords = extractTouchCoords(e.touches[0]);
          if (coords) {
            const pt = toLogical(coords.x, coords.y);
            touchState.panTarget = hits.findPan(pt.x, pt.y);
          }
        }
        beginPinch(e.touches);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchState.pinch.active) {
        movePinch(e.touches);
        e.preventDefault();
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchState.pinch.active && (!e.touches || e.touches.length < 2)) {
        endPinch();
      }
    };
    const onWheel = (e: WheelEvent) => {
      const pt = toLogical(e.clientX, e.clientY);
      const sc = hits.findScroll(pt.x, pt.y);
      if (sc) {
        e.preventDefault();
        const scale = sc.state._popupScrollScale || 1;
        sc.state.offset = Math.max(
          0,
          Math.min(sc.state.maxScroll || 0, (sc.state.offset || 0) + e.deltaY / scale)
        );
        return;
      }
      const pn = hits.findPan(pt.x, pt.y);
      if (pn && pn.state && Number.isFinite(pn.state.zoomFloor)) {
        e.preventDefault();
        const st = pn.state;
        const floor = st.zoomFloor || 1;
        const curZoom = Number.isFinite(st.zoom) ? st.zoom : 1;
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        const nextZoom = Math.max(floor, Math.min(1, curZoom * factor));
        const mapX = (pt.x - (st.x || 0)) / curZoom;
        const mapY = (pt.y - (st.y || 0)) / curZoom;
        st.zoom = nextZoom;
        const sw = (st.baseMapW || 0) * nextZoom;
        const sh = (st.baseMapH || 0) * nextZoom;
        const minX = viewport.logicalW - sw;
        const minY = viewport.logicalH - sh;
        st.x = Math.max(Math.min(0, minX), Math.min(0, pt.x - mapX * nextZoom));
        st.y = Math.max(Math.min(0, minY), Math.min(0, pt.y - mapY * nextZoom));
      }
    };
    const onVisChange = () => {
      if (document.hidden) {
        soundFX.handleAppHide();
        if (screenState === 'BATTLE' && activeScreen && !activeScreen.endResult) {
          activeScreen.setPaused(true);
        }
      } else {
        soundFX.handleAppShow();
        refreshStaminaOnResume();
      }
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: true });
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', applyCanvasSize);
    document.addEventListener('visibilitychange', onVisChange);

    let ro: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => applyCanvasSize());
      ro.observe(container);
    }

    const unsubBack = registerAndroidBackHandler(() => {
      if (screenState === 'BATTLE' && activeScreen && !activeScreen.endResult) {
        activeScreen.setPaused(!activeScreen.paused);
        return true;
      }
      if (screenState === 'LOBBY' && activeScreen) {
        if (activeScreen.modal && activeScreen.modal !== 'NONE') {
          activeScreen.modal = 'NONE';
          return true;
        }
        if (activeScreen.activeTab !== 'IDLE') {
          activeScreen.activeTab = 'IDLE';
          return true;
        }
      }
      return false;
    });

    cleanups.push(() => {
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', applyCanvasSize);
      document.removeEventListener('visibilitychange', onVisChange);
      ro?.disconnect();
      unsubBack();
    });
  }

  let destroyed = false;
  let rafId = 0;
  let timeoutId: any = 0;
  let lastTime = Date.now();
  let staminaCheckAccum = 0;

  function tick() {
    if (destroyed) return;
    const now = Date.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    staminaCheckAccum += dt;
    if (staminaCheckAccum >= 1) {
      staminaCheckAccum = 0;
      if (save.stamina < save.maxStamina) {
        const refreshed = applyTimedStaminaRegen(save, now);
        if (refreshed !== save) {
          persistSave(refreshed);
        }
      }
    }

    if (activeScreen && activeScreen.update) {
      activeScreen.update(dt);
    }

    ctx.save();
    ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, viewport.screenW, viewport.screenH);

    ctx.beginPath();
    ctx.rect(viewport.offsetX, viewport.offsetY, viewport.frameW, viewport.frameH);
    ctx.clip();

    ctx.translate(viewport.offsetX, viewport.offsetY);
    ctx.scale(viewport.scale, viewport.scale);

    if (activeScreen && activeScreen.render) {
      activeScreen.render(
        ctx,
        viewport.logicalW,
        viewport.logicalH,
        hits,
        viewport.safeTopLogical,
        viewport.safeBottomLogical,
        Math.max(1, Math.min(3, viewport.dpr * viewport.scale))
      );
    }
    ctx.restore();

    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick);
    } else {
      timeoutId = setTimeout(tick, 16);
    }
  }

  if (typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(tick);
  } else {
    timeoutId = setTimeout(tick, 16);
  }

  return {
    destroy() {
      destroyed = true;
      if (rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      if (timeoutId) clearTimeout(timeoutId);
      soundFX.stopBgm();
      cleanups.forEach((fn) => fn());
      if (!isMiniGame && canvas.parentElement) {
        canvas.parentElement.removeChild(canvas);
      }
    },
  };
}
