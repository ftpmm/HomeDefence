const {
  BATTLE_STAMINA_COST,
  DEFAULT_SAVE,
  EQUIPPABLE_WEAPON_ORDER,
  FEATURE_UNLOCK_CONFIGS,
  FEATURE_UNLOCK_ORDER,
  GAME_IMAGES,
  HEROES,
  HERO_ORDER,
  HERO_CLASSES,
  HERO_CLASS_ORDER,
  HERO_DEFAULT_WEAPONS,
  MAPS,
  MAX_DAILY_QUICK_IDLE,
  MATERIAL_TIER_ORDER,
  NPCS,
  NPC_MAX_LEVEL,
  STAGES,
  getHeroActiveLoadout,
  getHeroDefaultWeapon,
  getHeroMaxLevelForBreakthrough,
  getWeaponMaxLevelForBreakthrough,
  getWeaponShardsRequired,
  hasStage5FailUpgradeAvailable,
  isDefaultHeroWeapon,
} = require('./js/data/gameData');
const {
  computeViewport,
  ensureRoundRectPolyfill,
  getStorage,
  removeStorage,
  setStorage,
} = require('./js/utils/adapter');
const { soundFX } = require('./js/utils/sound');
const { makeHitRegistry } = require('./js/utils/canvasUi');
const {
  applyTimedStaminaRegen,
  spendBattleStamina,
} = require('./js/utils/staminaSystem');
const { SplashScreen } = require('./js/screens/splashScreen');
const { LoadingScreen } = require('./js/screens/loadingScreen');
const { ComicScreen } = require('./js/screens/comicScreen');
const { LobbyScreen } = require('./js/screens/lobbyScreen');
const { BattleArena } = require('./js/screens/battleArena');

const SAVE_KEY = 'home_defense_save_v2';
const SAVE_RESET_TOKEN = 'home_defense_reset_20261207_fresh_v5';

const VALID_TUTORIAL_STEPS = [
  'INTRO_COMIC', 'STAGE_1', 'POST_1_RESCUE_COMIC', 'HOMELAND_1',
  'STAGE_2', 'HOMELAND_2', 'STAGE_3_LOSS', 'HOMELAND_3_ENCOURAGE',
  'FORCE_UPGRADE', 'STAGE_3_REMATCH', 'DONE',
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

function sanitizeStage5FailGuidePhase(raw) {
  if (typeof raw === 'string' && VALID_STAGE5_GUIDE_PHASES.includes(raw)) return raw;
  return 'NONE';
}

function sanitizeTutorialStep(raw, clearedStages, unlockedHeroes) {
  if (typeof raw === 'string' && VALID_TUTORIAL_STEPS.includes(raw)) return raw;
  return clearedStages.length > 0 || unlockedHeroes.length > 1 ? 'DONE' : 'INTRO_COMIC';
}

function cloneObj(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function sanitizeHeroId(id) {
  return id && Object.prototype.hasOwnProperty.call(HEROES, id) ? id : null;
}

function sanitizeNpcId(id) {
  return id && Object.prototype.hasOwnProperty.call(NPCS, id) ? id : null;
}

function normalizeEquippedSlots(save) {
  return getHeroActiveLoadout(save);
}

function syncHeroClassLoadouts(save) {
  const unlockedClasses = Array.from(new Set([
    'gun',
    ...(save.unlockedHeroClasses || []).filter((cid) => cid in HERO_CLASSES),
  ]));
  const activeHeroClass =
    save.activeHeroClass && unlockedClasses.includes(save.activeHeroClass)
      ? save.activeHeroClass
      : 'gun';
  const unlockedHeroes = Array.from(new Set(
    (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id))
  ));
  const heroCharacterLevels = { ...(save.heroCharacterLevels || {}) };
  const heroCharacterBreakthroughs = { ...(save.heroCharacterBreakthroughs || {}) };
  const heroLevels = { ...(save.heroLevels || {}) };
  const weaponBreakthroughs = { ...(save.weaponBreakthroughs || {}) };
  let heroMetaChanged = false;
  unlockedClasses.forEach((cid) => {
    if (!heroCharacterLevels[cid]) { heroCharacterLevels[cid] = 1; heroMetaChanged = true; }
    if (heroCharacterBreakthroughs[cid] === undefined) {
      heroCharacterBreakthroughs[cid] = 0; heroMetaChanged = true;
    }
    const defWep = getHeroDefaultWeapon(cid);
    const targetLv = heroCharacterLevels[cid] || 1;
    const targetBt = heroCharacterBreakthroughs[cid] ?? 0;
    if (heroLevels[defWep] !== targetLv) { heroLevels[defWep] = targetLv; heroMetaChanged = true; }
    if (weaponBreakthroughs[defWep] !== targetBt) {
      weaponBreakthroughs[defWep] = targetBt; heroMetaChanged = true;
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
    equippedSlots.some((id, idx) => save.equippedSlots?.[idx] !== id);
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
function sanitizeFeatureId(id) {
  return FEATURE_UNLOCK_ORDER.includes(id) ? id : null;
}

function checkFeatureQualified(featureId, clearedStages, unlockedNpcs) {
  const cleared = Array.isArray(clearedStages) ? clearedStages : [];
  const npcs = Array.isArray(unlockedNpcs) ? unlockedNpcs : [];
  const maxCleared = cleared.length > 0 ? Math.max(...cleared) : 0;
  switch (featureId) {
    case 'checkin':
      return cleared.includes(4) || maxCleared >= 4 || npcs.includes('npc_medic');
    case 'shop':
      return cleared.includes(5) || maxCleared >= 5 || npcs.includes('npc_pearl');
    case 'roster':
      return cleared.includes(6) || maxCleared >= 6 || npcs.includes('npc_diver');
    case 'codex':
      return cleared.includes(7) || maxCleared >= 7 || npcs.includes('npc_sentry');
    default:
      return false;
  }
}

function applyShardUnlocks(save) {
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
    if (reqStage > 0 && !unlockedHeroClasses.includes(cid) &&
        (cleared.includes(reqStage) || maxCleared >= reqStage)) {
      unlockedHeroClasses.push(cid);
      heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1;
      heroCharacterBreakthroughs[cid] = heroCharacterBreakthroughs[cid] ?? 0;
      changed = true;
    }
  });
  EQUIPPABLE_WEAPON_ORDER.forEach((heroId) => {
    if (unlockedHeroes.includes(heroId)) return;
    const cfg = HEROES[heroId];
    const stageReached = typeof cfg?.unlockStage === 'number' &&
      (cleared.includes(cfg.unlockStage) || maxCleared >= cfg.unlockStage);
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

function sanitizeSaveObject(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    const def = cloneObj(DEFAULT_SAVE);
    def.idleLastClaimAt = Date.now();
    return applyTimedStaminaRegen(syncHeroClassLoadouts(def));
  }
  const heroLevels = { ...DEFAULT_SAVE.heroLevels };
  Object.entries(parsed.heroLevels || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v > 0) {
      heroLevels[mapped] = Math.max(heroLevels[mapped] || 1, v);
    }
  });
  const weaponShards = { ...DEFAULT_SAVE.weaponShards };
  Object.entries(parsed.weaponShards || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v >= 0) weaponShards[mapped] = v;
  });
  const unlockedList = Array.isArray(parsed.unlockedHeroes)
    ? parsed.unlockedHeroes
        .map((id) => sanitizeHeroId(String(id)))
        .filter((id) => id !== null && !isDefaultHeroWeapon(id))
    : DEFAULT_SAVE.unlockedHeroes;
  const unlockedHeroes = Array.from(new Set([...DEFAULT_SAVE.unlockedHeroes, ...unlockedList]));

  const rawUnlockedClasses = Array.isArray(parsed.unlockedHeroClasses)
    ? parsed.unlockedHeroClasses.filter((id) => id in HERO_CLASSES) : [];
  const clearedList = Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [];
  const maxCleared = clearedList.length > 0 ? Math.max(...clearedList) : 0;
  const unlockedHeroClasses = Array.from(new Set([
    'gun',
    ...rawUnlockedClasses,
    ...HERO_CLASS_ORDER.filter((cid) => {
      const req = HERO_CLASSES[cid].unlockStage;
      return req > 0 && (clearedList.includes(req) || maxCleared >= req);
    }),
  ]));
  const activeHeroClass =
    parsed.activeHeroClass && parsed.activeHeroClass in HERO_CLASSES &&
    unlockedHeroClasses.includes(parsed.activeHeroClass)
      ? parsed.activeHeroClass : 'gun';
  const heroCharacterLevels = { gun: 1 };
  Object.entries(parsed.heroCharacterLevels || {}).forEach(([k, v]) => {
    if (k in HERO_CLASSES && typeof v === 'number' && v >= 1) {
      heroCharacterLevels[k] = Math.min(25, Math.floor(v));
    }
  });
  unlockedHeroClasses.forEach((cid) => { heroCharacterLevels[cid] = heroCharacterLevels[cid] || 1; });
  const heroCharacterBreakthroughs = { gun: 0 };
  Object.entries(parsed.heroCharacterBreakthroughs || {}).forEach(([k, v]) => {
    if (k in HERO_CLASSES && typeof v === 'number' && v >= 0) {
      heroCharacterBreakthroughs[k] = Math.min(3, Math.floor(v));
    }
  });
  unlockedHeroClasses.forEach((cid) => {
    heroCharacterBreakthroughs[cid] = heroCharacterBreakthroughs[cid] ?? 0;
  });
  const weaponBreakthroughs = {};
  Object.entries(parsed.weaponBreakthroughs || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v >= 0) {
      weaponBreakthroughs[mapped] = Math.min(3, Math.floor(v));
    }
  });
  const materials = { ...DEFAULT_SAVE.materials };
  const rawMats = parsed.materials || {};
  MATERIAL_TIER_ORDER.forEach((tier) => {
    const val = rawMats[tier];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) materials[tier] = Math.floor(val);
  });
  const rawEquipped = Array.isArray(parsed.equippedSlots)
    ? parsed.equippedSlots
        .map((id) => sanitizeHeroId(String(id)))
        .filter((id) => id !== null && !isDefaultHeroWeapon(id) && unlockedHeroes.includes(id))
    : [];
  const maxUnlockedStage = typeof parsed.maxUnlockedStage === 'number' ? parsed.maxUnlockedStage : 1;
  const equippedSlots = getHeroActiveLoadout({
    equippedSlots: rawEquipped,
    unlockedHeroes,
    clearedStages: clearedList,
    maxUnlockedStage,
    weaponBreakthroughs,
    heroCharacterBreakthroughs,
  });

  const unlockedNpcs = Array.from(new Set(
    (Array.isArray(parsed.unlockedNpcs)
      ? parsed.unlockedNpcs.map((id) => sanitizeNpcId(String(id))).filter(Boolean)
      : [])
  ));
  const npcLevels = {};
  Object.entries(parsed.npcLevels || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 1) npcLevels[mapped] = Math.min(NPC_MAX_LEVEL, Math.floor(v));
  });
  unlockedNpcs.forEach((id) => { npcLevels[id] = npcLevels[id] || 1; });
  const npcShards = {};
  Object.entries(parsed.npcShards || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 0) npcShards[mapped] = Math.floor(v);
  });
  const npcRescuedByHero = {};
  Object.entries(parsed.npcRescuedByHero || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'string' && v in HERO_CLASSES) npcRescuedByHero[mapped] = v;
  });
  const idleAssignedNpcs = [...unlockedNpcs];
  const idleLastClaimAt = typeof parsed.idleLastClaimAt === 'number' && parsed.idleLastClaimAt > 0
    ? parsed.idleLastClaimAt : Date.now();
  const idleQuickUsedToday = typeof parsed.idleQuickUsedToday === 'number' && parsed.idleQuickUsedToday >= 0
    ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday)) : 0;
  const migratedTutorialStep = sanitizeTutorialStep(parsed.tutorialStep, clearedList, unlockedHeroes);
  const unlockedFeatures = Array.isArray(parsed.unlockedFeatures)
    ? Array.from(new Set(parsed.unlockedFeatures.map((id) => sanitizeFeatureId(String(id))).filter(Boolean)))
    : FEATURE_UNLOCK_ORDER.filter((fid) => checkFeatureQualified(fid, clearedList, unlockedNpcs));
  const pendingFeatureUnlocks = Array.isArray(parsed.pendingFeatureUnlocks)
    ? Array.from(new Set(parsed.pendingFeatureUnlocks
        .map((id) => sanitizeFeatureId(String(id)))
        .filter((id) => id && unlockedFeatures.includes(id))))
    : [];
  const guidedFeature = parsed.guidedFeature && sanitizeFeatureId(String(parsed.guidedFeature))
    ? sanitizeFeatureId(String(parsed.guidedFeature)) : null;
  const pendingNpcWelcomes = Array.isArray(parsed.pendingNpcWelcomes)
    ? Array.from(new Set(parsed.pendingNpcWelcomes
        .map((id) => sanitizeNpcId(String(id)))
        .filter((id) => id && unlockedNpcs.includes(id))))
    : [];

  const rawStage5Phase = sanitizeStage5FailGuidePhase(parsed.stage5FailGuidePhase);
  const prelimSave = applyTimedStaminaRegen(repairTutorialProgress(applyShardUnlocks({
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
    staminaLastRegenAt:
      typeof parsed.staminaLastRegenAt === 'number' && parsed.staminaLastRegenAt > 0
        ? parsed.staminaLastRegenAt : 0,
    idleLastClaimAt,
    idleQuickUsedToday,
    claimedMapMilestones: { ...DEFAULT_SAVE.claimedMapMilestones, ...(parsed.claimedMapMilestones || {}) },
    dailyShopBought: parsed.dailyShopBought || {},
    firstRechargeClaimed: parsed.firstRechargeClaimed || {},
  })));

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
}

function repairTutorialProgress(save) {
  const step = save.tutorialStep || 'DONE';
  const tutorialSubStep = typeof save.tutorialSubStep === 'number'
    ? Math.max(0, Math.min(3, Math.floor(save.tutorialSubStep))) : 0;
  const tutorialComicPage = typeof save.tutorialComicPage === 'number'
    ? Math.max(0, Math.floor(save.tutorialComicPage)) : 0;
  const tutorialRewardClaimedSteps = Array.isArray(save.tutorialRewardClaimedSteps)
    ? Array.from(new Set(save.tutorialRewardClaimedSteps.map(String))) : [];
  if (step === 'DONE') {
    return { ...save, tutorialSubStep, tutorialComicPage, tutorialRewardClaimedSteps };
  }
  const unlockedHeroes = (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
  const heroLevels = { ...(save.heroLevels || {}) };
  const weaponShards = { ...(save.weaponShards || {}) };
  const gunLoadout = [];
  const materials = {
    green: save.materials?.green ?? 4,
    blue: save.materials?.blue ?? 0,
    purple: save.materials?.purple ?? 0,
    gold: save.materials?.gold ?? 0,
  };
  const unlockedNpcs = [...(save.unlockedNpcs || [])];
  const npcLevels = { ...(save.npcLevels || {}) };
  const ensureGunWeapon = (hid, equip) => {
    if (isDefaultHeroWeapon(hid)) return;
    if (!unlockedHeroes.includes(hid)) unlockedHeroes.push(hid);
    heroLevels[hid] = heroLevels[hid] || 1;
    if (equip && !gunLoadout.includes(hid) && gunLoadout.length < 2) gunLoadout.push(hid);
  };
  const ensureNpc = (nid) => {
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
  const existingSlot0 = (save.equippedSlots || [])[0];
  if (!['INTRO_COMIC','STAGE_1','POST_1_RESCUE_COMIC'].includes(step) &&
      existingSlot0 && !isDefaultHeroWeapon(existingSlot0) &&
      HEROES[existingSlot0] && unlockedHeroes.includes(existingSlot0)) {
    gunLoadout[0] = existingSlot0;
  }
  return {
    ...save,
    selectedStage,
    maxUnlockedStage,
    coins,
    materials,
    activeHeroClass: 'gun',
    unlockedHeroClasses: ['gun'],
    heroCharacterLevels: { ...(save.heroCharacterLevels || {}), gun: save.heroCharacterLevels?.gun || 1 },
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

function loadSaveData() {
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

// Create main canvas
const canvas =
  typeof wx !== 'undefined' && wx.createCanvas
    ? wx.createCanvas()
    : document.createElement('canvas');
const ctx = canvas.getContext('2d');
ensureRoundRectPolyfill(ctx);

let viewport = computeViewport();
function applyCanvasSize() {
  viewport = computeViewport();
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

// Persistent state & screen router
let save = loadSaveData();
soundFX.setSoundEnabled(save.soundEnabled !== false);
soundFX.setSoundVolume(typeof save.soundVolume === 'number' ? save.soundVolume : 0.85);
soundFX.setMusicEnabled(save.musicEnabled !== false);
soundFX.setMusicVolume(typeof save.musicVolume === 'number' ? save.musicVolume : 0.78);

let screenState = 'SPLASH';
let loadingTarget = 'LOBBY';
let lobbyForcedTab = null;
let battleMode = 'normal';
let activeScreen = null;
const hits = makeHitRegistry();

function persistSave(nextSave) {
  save = applyTimedStaminaRegen(applyShardUnlocks(nextSave));
  soundFX.setSoundEnabled(save.soundEnabled !== false);
  soundFX.setSoundVolume(typeof save.soundVolume === 'number' ? save.soundVolume : 0.85);
  soundFX.setMusicEnabled(save.musicEnabled !== false);
  soundFX.setMusicVolume(typeof save.musicVolume === 'number' ? save.musicVolume : 0.78);
  try {
    setStorage(SAVE_KEY, JSON.stringify(save));
  } catch (e) {
    // ignore storage errors
  }
  if (screenState === 'LOBBY' && activeScreen && activeScreen.setSave) {
    activeScreen.setSave(save);
  } else if (screenState === 'BATTLE' && activeScreen) {
    activeScreen.save = save;
  }
}

function updateSave(updater) {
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

function replaceSaveFromCloud(rawCloudSave) {
  const sanitized = sanitizeSaveObject(rawCloudSave);
  persistSave(sanitized);
  return sanitized;
}

function launchTutorialStage(stageNum) {
  const clampedStage = Math.min(30, Math.max(1, stageNum));
  updateSave((prev) => ({
    ...prev,
    selectedStage: clampedStage,
    maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage),
    stamina:
      prev.stamina >= BATTLE_STAMINA_COST
        ? prev.stamina - BATTLE_STAMINA_COST
        : prev.stamina,
  }));
  battleMode = 'normal';
  loadingTarget = 'BATTLE';
  enterScreen('LOADING');
}

function enterScreen(nextState) {
  screenState = nextState;
  hits.clear();

  if (nextState === 'SPLASH') {
    soundFX.setBgmDucked(false);
    soundFX.playBgm('lobby');
    activeScreen = new SplashScreen(
      () => {
        if (
          save.tutorialStep === 'INTRO_COMIC' ||
          save.tutorialStep === 'POST_1_RESCUE_COMIC'
        ) {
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
      preloadUrls: [
        loadingTarget === 'BATTLE' ? targetMap.battleBg : GAME_IMAGES.campWorldMap,
      ],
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
        // INTRO_COMIC -> launch Stage 1 directly with only starter bullet
        updateSave((prev) => syncHeroClassLoadouts({
          ...prev,
          tutorialStep: 'STAGE_1',
          tutorialSubStep: 0,
          tutorialComicPage: 0,
          selectedStage: 1,
          maxUnlockedStage: Math.max(1, prev.maxUnlockedStage),
          unlockedHeroes: [],
          equippedSlots: [],
          stamina: Math.max(BATTLE_STAMINA_COST, prev.stamina) - BATTLE_STAMINA_COST,
        }));
        battleMode = 'normal';
        loadingTarget = 'BATTLE';
        enterScreen('LOADING');
      },
      {
        initialPage: save.tutorialComicPage || 0,
        onPageChange: (pageIdx) => {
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
      (mode) => {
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
      (result) => {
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

          const nextShards = { ...(prev.weaponShards || {}) };
          if (result.shardDrops) {
            Object.entries(result.shardDrops).forEach(([id, amt]) => {
              if (amt > 0) {
                nextShards[id] = (nextShards[id] || 0) + amt;
              }
            });
          }

          const nextMaterials = {
            green: prev.materials?.green ?? 0,
            blue: prev.materials?.blue ?? 0,
            purple: prev.materials?.purple ?? 0,
            gold: prev.materials?.gold ?? 0,
          };
          if (result.materialDrops) {
            Object.entries(result.materialDrops).forEach(([tier, amt]) => {
              if (amt > 0 && tier in nextMaterials) nextMaterials[tier] += amt;
            });
          }

          const prevUnlockedSet = new Set(prev.unlockedNpcs || []);
          const nextUnlockedNpcs = [...(prev.unlockedNpcs || [])];
          const nextNpcLevels = { ...(prev.npcLevels || {}) };
          const nextNpcRescuedByHero = { ...(prev.npcRescuedByHero || {}) };
          const rescuingHeroClass = prev.activeHeroClass || 'gun';
          const newlyRescuedNpcs = [];
          if (result.rescuedNpcs) {
            result.rescuedNpcs.forEach((npcId) => {
              if (NPCS[npcId] && !nextUnlockedNpcs.includes(npcId)) {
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
            Object.entries(result.npcShardDrops).forEach(([id, amt]) => {
              if (NPCS[id] && amt > 0) {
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
              (fid) => FEATURE_UNLOCK_CONFIGS[fid] && FEATURE_UNLOCK_CONFIGS[fid].npcId === npcId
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

          const nextBaseSave = applyTimedStaminaRegen(applyShardUnlocks({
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
          }));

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
      (nextStageNum) => {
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

// Touch / Pointer handling
const touchState = {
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
  // True when the gesture started on a tappable button. Suppresses single-finger
  // map panning so button taps aren't hijacked by a few pixels of finger drift.
  downOnButton: false,
  draggingBattle: false,
  // Two-finger pinch zoom (homeland map only). Pan state carries zoomFloor/baseMapW/baseMapH.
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

function touchDistanceAndCenter(a, b) {
  const pa = toLogical(a.clientX, a.clientY);
  const pb = toLogical(b.clientX, b.clientY);
  return {
    dist: Math.hypot(pa.x - pb.x, pa.y - pb.y),
    cx: (pa.x + pb.x) / 2,
    cy: (pa.y + pb.y) / 2,
  };
}

function beginPinch(touches) {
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
  // Cancel any single-finger drag so the pinch gesture owns the pan.
  touchState.sliderTarget = null;
  touchState.scrollTarget = null;
  touchState.draggingBattle = false;
  touchState.moved = true;
  return true;
}

function movePinch(touches) {
  const pinch = touchState.pinch;
  if (!pinch.active || !pinch.target || !touches || touches.length < 2) return false;
  const info = touchDistanceAndCenter(touches[0], touches[1]);
  if (pinch.startDist <= 0) return true;
  const st = pinch.target.state;
  const floor = st.zoomFloor || 1;
  const nextZoom = Math.max(floor, Math.min(1, pinch.startZoom * (info.dist / pinch.startDist)));
  // Keep the pinch-start map point anchored under the gesture center.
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
  // Pinch consumes the gesture; suppress the trailing tap.
  touchState.moved = true;
  touchState.active = false;
  touchState.touchId = null;
  touchState.sliderTarget = null;
  touchState.scrollTarget = null;
  touchState.panTarget = null;
}

function toLogical(clientX, clientY) {
  return {
    x: (clientX - viewport.offsetX) / viewport.scale,
    y: (clientY - viewport.offsetY) / viewport.scale,
  };
}

function onPointerDown(clientX, clientY) {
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
  touchState.scrollStartOffset = touchState.scrollTarget
    ? touchState.scrollTarget.state.offset
    : 0;
  // 起点落在可点击按钮上时，不启动地图拖动（与 H5 一致：按钮不该被当成拖动）。
  // 双指缩放仍需 panTarget，故不在 down 阶段清空，仅在单指 move 时跳过。
  touchState.downOnButton = Boolean(hits.hitTest(pt.x, pt.y));
  touchState.panTarget = touchState.scrollTarget ? null : hits.findPan(pt.x, pt.y);
  touchState.panStartX =
    touchState.panTarget && Number.isFinite(touchState.panTarget.state.x)
      ? touchState.panTarget.state.x
      : 0;
  touchState.panStartY =
    touchState.panTarget && Number.isFinite(touchState.panTarget.state.y)
      ? touchState.panTarget.state.y
      : 0;

  if (
    screenState === 'BATTLE' &&
    activeScreen &&
    !activeScreen.paused &&
    !activeScreen.endResult
  ) {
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

function onPointerMove(clientX, clientY) {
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
    // 上阵/商店弹出式面板内容做了缩放，滚动位移需换算回内容坐标系
    const scale = sc.state._popupScrollScale || 1;
    sc.state.offset = Math.max(
      0,
      Math.min(sc.state.maxScroll || 0, touchState.scrollStartOffset - dy / scale)
    );
    return;
  }

  if (touchState.panTarget && !touchState.downOnButton && dist > 4) {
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

function onPointerUp(clientX, clientY) {
  if (!touchState.active) return;
  const pt = toLogical(clientX, clientY);
  const wasSlider = Boolean(touchState.sliderTarget);
  const wasTap = !wasSlider && !touchState.moved && Math.hypot(pt.x - touchState.startX, pt.y - touchState.startY) <= 10;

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

function extractTouchCoords(t) {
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

function findTouchById(list, touchId) {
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

if (typeof wx !== 'undefined' && wx.onTouchStart) {
  wx.onTouchStart((e) => {
    const touches = e && e.touches;
    if (touches && touches.length >= 2) {
      // Second finger down over the homeland pan -> begin pinch zoom.
      beginPinch(touches);
      return;
    }
    const t =
      (e && e.changedTouches && e.changedTouches[0]) ||
      (touches && touches[0]);
    const coords = extractTouchCoords(t);
    if (coords) {
      touchState.touchId = t && typeof t.identifier === 'number' ? t.identifier : null;
      onPointerDown(coords.x, coords.y);
    }
  });
  wx.onTouchMove((e) => {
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
  wx.onTouchEnd((e) => {
    if (touchState.pinch.active) {
      // End pinch only once fewer than two fingers remain.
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
        onPointerUp(touchState.lastX * viewport.scale + viewport.offsetX, touchState.lastY * viewport.scale + viewport.offsetY);
      }
      return;
    }
    const coords = extractTouchCoords(t);
    if (coords) onPointerUp(coords.x, coords.y);
  });
  wx.onTouchCancel(() => {
    endPinch();
    touchState.active = false;
    touchState.touchId = null;
    touchState.sliderTarget = null;
    touchState.draggingBattle = false;
    touchState.scrollTarget = null;
    touchState.panTarget = null;
  });

  if (wx.onHide) {
    wx.onHide(() => {
      soundFX.handleAppHide();
      if (screenState === 'BATTLE' && activeScreen && !activeScreen.endResult) {
        activeScreen.setPaused(true);
      }
    });
  }
  if (wx.onShow) {
    wx.onShow(() => {
      soundFX.handleAppShow();
      refreshStaminaOnResume();
    });
  }
  if (wx.onAudioInterruptionBegin) {
    wx.onAudioInterruptionBegin(() => {
      soundFX.handleAppHide();
    });
  }
  if (wx.onAudioInterruptionEnd) {
    wx.onAudioInterruptionEnd(() => {
      soundFX.handleAppShow();
    });
  }
  if (wx.onWindowResize) {
    wx.onWindowResize(() => {
      applyCanvasSize();
    });
  }
} else if (typeof window !== 'undefined') {
  canvas.addEventListener('pointerdown', (e) => onPointerDown(e.clientX, e.clientY));
  window.addEventListener('pointermove', (e) => onPointerMove(e.clientX, e.clientY));
  window.addEventListener('pointerup', (e) => onPointerUp(e.clientX, e.clientY));
  window.addEventListener('resize', applyCanvasSize);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) soundFX.handleAppHide();
      else {
        soundFX.handleAppShow();
        refreshStaminaOnResume();
      }
    });
  }
}

// Main Frame Loop
let lastTime = Date.now();
let staminaCheckAccum = 0;
function tick() {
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
      // 离屏画布（大厅弹窗）必须按物理像素渲染，否则 1x 位图被 dpr 放大后文字/描边发虚
      Math.max(1, Math.min(3, viewport.dpr * viewport.scale))
    );
  }
  ctx.restore();

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(tick);
  } else {
    setTimeout(tick, 16);
  }
}

if (typeof requestAnimationFrame === 'function') {
  requestAnimationFrame(tick);
} else {
  setTimeout(tick, 16);
}
