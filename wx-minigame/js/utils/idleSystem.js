const {
  HEROES,
  HERO_ORDER,
  MAX_DAILY_QUICK_IDLE,
  MAX_IDLE_FREE_CAP_RATIO,
  MAX_IDLE_HOURS,
  MAX_IDLE_SLOTS,
  NPCS,
  NPC_MAX_LEVEL,
  NPC_ORDER,
  NPC_RARITY_LABELS,
  NPC_RARITY_WEIGHTS,
} = require('../data/gameData');

function getDailyFreeBaseline(clearedCountInput) {
  const clearedCount = Math.max(0, Math.min(30, clearedCountInput || 0));
  const refStage = Math.max(1, clearedCount);
  const mapId = Math.min(6, Math.floor((refStage - 1) / 5) + 1);
  const stageRewardCoins = Math.round(95 + refStage * 20);
  const stageRewardGems = 3 + Math.floor(mapId / 2);

  const coins = Math.round(10 * (stageRewardCoins + 35) + 2 * 1.6 * stageRewardCoins + 150);
  const gems = Math.round(10 * stageRewardGems + 2 * 1.4 * stageRewardGems + 10);
  const weaponShards = Math.round(6 * (3 + mapId) + 2 * (5 + mapId));

  return {
    coins,
    gems,
    weaponShards,
    stamina: 32,
    tickets: 2,
  };
}

function computeCombatPowerRatio(bundle, clearedCountInput) {
  const baseline = getDailyFreeBaseline(clearedCountInput);
  const coinValue = 1;
  const shardValue = 65;
  const gemValue = 20;

  const basePower =
    baseline.coins * coinValue +
    baseline.weaponShards * shardValue +
    baseline.gems * gemValue;

  if (basePower <= 0) return 0;

  const runPowerPerStamina = (basePower * 0.68) / Math.max(1, baseline.stamina);
  const powerPerTicket = (basePower * 0.14) / Math.max(1, baseline.tickets);

  const bundlePower =
    bundle.coins * coinValue +
    bundle.weaponShards * shardValue +
    bundle.gems * gemValue +
    bundle.stamina * runPowerPerStamina +
    bundle.tickets * powerPerTicket;

  return bundlePower / basePower;
}

function getMaxDailyIdleOutput(clearedCountInput) {
  const clearedCount = Math.max(0, Math.min(30, clearedCountInput || 0));
  const baseline = getDailyFreeBaseline(clearedCount);
  const chapter1Coeff =
    clearedCount >= 5 ? 1 : clearedCount === 0 ? 0.3 : 0.35 + clearedCount * 0.13;

  const hasDungeonUnlock = clearedCount >= 5;
  const rawTickets = hasDungeonUnlock ? 1 : 0;
  const rawStamina = Math.max(1, Math.round(3 * chapter1Coeff));

  const directShare = 0.28 * chapter1Coeff;
  const shardShare = 0.3 * chapter1Coeff;

  const candidate = {
    coins: Math.max(20, Math.round(baseline.coins * directShare)),
    gems: Math.max(1, Math.round(baseline.gems * directShare)),
    weaponShards: Math.max(1, Math.round(baseline.weaponShards * shardShare)),
    stamina: rawStamina,
    tickets: rawTickets,
  };

  const ratio = computeCombatPowerRatio(candidate, clearedCount);
  const maxAllowed = MAX_IDLE_FREE_CAP_RATIO * chapter1Coeff;
  if (ratio > maxAllowed && ratio > 0) {
    const clampScale = (maxAllowed * 0.985) / ratio;
    candidate.coins = Math.max(1, Math.floor(candidate.coins * clampScale));
    candidate.gems = Math.max(1, Math.floor(candidate.gems * clampScale));
    candidate.weaponShards = Math.max(1, Math.floor(candidate.weaponShards * clampScale));
    candidate.stamina = Math.floor(candidate.stamina * clampScale);
    if (computeCombatPowerRatio(candidate, clearedCount) > maxAllowed) {
      candidate.tickets = 0;
    }
  }

  return candidate;
}

function getMaxAttainableNpcRarity(maxUnlockedStage) {
  const stage = Math.max(1, maxUnlockedStage || 1);
  let bestRarity = 'common';
  let bestWeight = 0;
  for (let i = 0; i < NPC_ORDER.length; i++) {
    const cfg = NPCS[NPC_ORDER[i]];
    if (cfg && cfg.unlockStage <= stage) {
      const w = NPC_RARITY_WEIGHTS[cfg.rarity] || 1;
      if (w >= bestWeight) {
        bestWeight = w;
        bestRarity = cfg.rarity;
      }
    }
  }
  return bestRarity;
}

function calculateIdleTeamStats(save) {
  const clearedCount = Math.max(0, Math.min(30, (save.clearedStages || []).length));
  const chapter1Coeff =
    clearedCount >= 5 ? 1 : clearedCount === 0 ? 0.3 : 0.35 + clearedCount * 0.13;
  const maxUnlockedStage = Math.max(1, save.maxUnlockedStage || 1);
  const maxAttainableRarity = getMaxAttainableNpcRarity(maxUnlockedStage);
  const maxAttainableQualityWeight = NPC_RARITY_WEIGHTS[maxAttainableRarity] || 1;

  const unlockedSet = new Set(save.unlockedNpcs || []);
  const assigned = [];
  (save.idleAssignedNpcs || []).forEach((id) => {
    if (unlockedSet.has(id) && NPCS[id] && !assigned.includes(id) && assigned.length < MAX_IDLE_SLOTS) {
      assigned.push(id);
    }
  });
  const assignedSet = new Set(assigned);

  const openSlotCount = Math.max(0, MAX_IDLE_SLOTS - assigned.length);
  const idlePool = Array.from(unlockedSet)
    .filter((id) => NPCS[id] && !assignedSet.has(id))
    .sort((a, b) => {
      const wa = NPC_RARITY_WEIGHTS[NPCS[a].rarity] || 1;
      const wb = NPC_RARITY_WEIGHTS[NPCS[b].rarity] || 1;
      if (wb !== wa) return wb - wa;
      const la = (save.npcLevels && save.npcLevels[a]) || 1;
      const lb = (save.npcLevels && save.npcLevels[b]) || 1;
      if (lb !== la) return lb - la;
      return NPCS[b].unlockStage - NPCS[a].unlockStage;
    });
  const halfDutyNpcs = idlePool.slice(0, openSlotCount);

  const attainableWeights = NPC_ORDER.filter((id) => NPCS[id] && NPCS[id].unlockStage <= maxUnlockedStage)
    .map((id) => NPC_RARITY_WEIGHTS[NPCS[id].rarity] || 1)
    .sort((a, b) => b - a)
    .slice(0, MAX_IDLE_SLOTS);
  let optimalQualitySum = attainableWeights.reduce((acc, w) => acc + w, 0);
  for (let i = attainableWeights.length; i < MAX_IDLE_SLOTS; i++) {
    optimalQualitySum += NPC_RARITY_WEIGHTS.common || 1;
  }
  const safeOptimalQualitySum = Math.max(MAX_IDLE_SLOTS, optimalQualitySum);

  const maxLevelFactor = 0.55 + 0.05 * NPC_MAX_LEVEL;
  const slotScores = [];
  let sumWeightedScore = 0;

  for (let i = 0; i < MAX_IDLE_SLOTS; i++) {
    const isFullDuty = i < assigned.length;
    const npcId = isFullDuty ? assigned[i] : halfDutyNpcs[i - assigned.length];
    if (!npcId) {
      slotScores.push(0);
      continue;
    }
    const cfg = NPCS[npcId];
    const lv = Math.max(1, Math.min(NPC_MAX_LEVEL, (save.npcLevels && save.npcLevels[npcId]) || 1));
    const qualityWeight = NPC_RARITY_WEIGHTS[cfg.rarity] || 1;
    const levelRatio = Math.min(1, (0.55 + 0.05 * lv) / maxLevelFactor);
    const dutyFactor = isFullDuty ? 1 : 0.5;
    const slotVisualScore = Math.max(
      0,
      Math.min(1, (qualityWeight / maxAttainableQualityWeight) * levelRatio * dutyFactor)
    );
    slotScores.push(slotVisualScore);
    sumWeightedScore += qualityWeight * levelRatio * dutyFactor;
  }

  const efficiency = Math.max(0, Math.min(1, sumWeightedScore / safeOptimalQualitySum));
  const dailyPowerSharePct = Number(
    (efficiency * chapter1Coeff * MAX_IDLE_FREE_CAP_RATIO * 100).toFixed(1)
  );

  return {
    assignedCount: assigned.length,
    halfDutyCount: halfDutyNpcs.length,
    maxSlots: MAX_IDLE_SLOTS,
    efficiency,
    maxAttainableRarity,
    maxAttainableQualityWeight,
    slotScores,
    clearedCount,
    chapter1Coeff,
    dailyPowerSharePct,
  };
}

function calculateIdleRates(save) {
  const teamStats = calculateIdleTeamStats(save);
  const freeDailyBaseline = getDailyFreeBaseline(teamStats.clearedCount);
  const maxDailyBundle = getMaxDailyIdleOutput(teamStats.clearedCount);
  const eff = teamStats.efficiency;

  const currentDailyBundle = {
    coins: Math.round(maxDailyBundle.coins * eff),
    gems: Math.round(maxDailyBundle.gems * eff),
    weaponShards: Math.round(maxDailyBundle.weaponShards * eff),
    stamina: Math.round(maxDailyBundle.stamina * eff),
    tickets: Math.round(maxDailyBundle.tickets * eff),
  };

  return {
    coinsPerHour: Number((currentDailyBundle.coins / 24).toFixed(2)),
    gemsPerHour: Number((currentDailyBundle.gems / 24).toFixed(2)),
    shardsPerHour: Number((currentDailyBundle.weaponShards / 24).toFixed(2)),
    staminaPerHour: Number((currentDailyBundle.stamina / 24).toFixed(3)),
    ticketsPerHour: Number((currentDailyBundle.tickets / 24).toFixed(3)),
    currentDailyBundle,
    maxDailyBundle,
    freeDailyBaseline,
    teamStats,
  };
}

function calculateAccumulatedIdleRewards(save, nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const rates = calculateIdleRates(save);
  const lastClaim = save.idleLastClaimAt > 0 ? save.idleLastClaimAt : now;
  const elapsedSec = Math.max(0, Math.floor((now - lastClaim) / 1000));
  const maxSec = MAX_IDLE_HOURS * 3600;
  const cappedSec = Math.min(maxSec, elapsedSec);
  const isFull = elapsedSec >= maxSec;
  const hours = cappedSec / 3600;

  const rewards = {
    coins: Math.floor(rates.coinsPerHour * hours),
    gems: Math.floor(rates.gemsPerHour * hours),
    weaponShards: Math.floor(rates.shardsPerHour * hours),
    stamina: Math.floor(rates.staminaPerHour * hours),
    tickets: Math.floor(rates.ticketsPerHour * hours),
  };

  return {
    elapsedSec,
    cappedSec,
    isFull,
    rewards,
    rates,
  };
}

function calculateQuickIdleRewards(save) {
  const rates = calculateIdleRates(save);
  const hours = 2;
  const eff = rates.teamStats.efficiency;

  const rewards =
    eff <= 0
      ? { coins: 0, gems: 0, weaponShards: 0, stamina: 0, tickets: 0 }
      : {
          coins: Math.max(1, Math.round(rates.coinsPerHour * hours)),
          gems: Math.round(rates.gemsPerHour * hours),
          weaponShards: Math.round(rates.shardsPerHour * hours),
          stamina: Math.floor(rates.staminaPerHour * hours),
          tickets: Math.floor(rates.ticketsPerHour * hours),
        };

  return { rewards, rates };
}

function pickBestIdleLineup(save) {
  const unlocked = Array.from(new Set(save.unlockedNpcs || [])).filter((id) => Boolean(NPCS[id]));
  unlocked.sort((a, b) => {
    const wa = NPC_RARITY_WEIGHTS[NPCS[a].rarity] || 1;
    const wb = NPC_RARITY_WEIGHTS[NPCS[b].rarity] || 1;
    if (wb !== wa) return wb - wa;
    const la = (save.npcLevels && save.npcLevels[a]) || 1;
    const lb = (save.npcLevels && save.npcLevels[b]) || 1;
    if (lb !== la) return lb - la;
    return NPCS[b].unlockStage - NPCS[a].unlockStage;
  });
  return unlocked.slice(0, MAX_IDLE_SLOTS);
}

function pickStageRescueNpc(globalStage, unlockedNpcs, excludeIds) {
  const unlockedSet = new Set(unlockedNpcs || []);
  const excludedSet = new Set(excludeIds || []);
  const eligible = NPC_ORDER.filter(
    (id) => NPCS[id].unlockStage <= globalStage && !excludedSet.has(id)
  );
  const pool =
    eligible.length > 0
      ? eligible
      : NPC_ORDER.filter((id) => NPCS[id].unlockStage <= globalStage);
  const safePool = pool.length > 0 ? pool : ['npc_scout'];

  const unrescued = safePool.filter((id) => !unlockedSet.has(id));
  if (unrescued.length > 0) {
    unrescued.sort((a, b) => NPCS[b].unlockStage - NPCS[a].unlockStage);
    return unrescued[0];
  }

  const mapStartStage = Math.floor((Math.max(1, globalStage) - 1) / 5) * 5 + 1;
  const chapterPool = safePool.filter((id) => NPCS[id].unlockStage >= mapStartStage);
  const finalPool = chapterPool.length > 0 ? chapterPool : safePool;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

function rollWeaponShardDistribution(totalShards, unlockedHeroes) {
  const out = {};
  if (totalShards <= 0) return out;
  const pool =
    unlockedHeroes && unlockedHeroes.length > 0
      ? unlockedHeroes.filter((id) => Boolean(HEROES[id]))
      : HERO_ORDER.slice(0, 4);
  const safePool = pool.length > 0 ? pool : ['bullet', 'wukong', 'needle', 'flashlight'];

  for (let i = 0; i < totalShards; i++) {
    const pick = safePool[Math.floor(Math.random() * safePool.length)];
    out[pick] = (out[pick] || 0) + 1;
  }
  return out;
}

function formatIdleDuration(totalSeconds) {
  const clamped = Math.max(0, Math.min(MAX_IDLE_HOURS * 3600, Math.floor(totalSeconds || 0)));
  const hh = String(Math.floor(clamped / 3600)).padStart(2, '0');
  const mm = String(Math.floor((clamped % 3600) / 60)).padStart(2, '0');
  const ss = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function getRemainingQuickIdle(save, todayKey) {
  const used = save.dailyDate === todayKey ? save.idleQuickUsedToday || 0 : 0;
  return Math.max(0, MAX_DAILY_QUICK_IDLE - used);
}

function getNpcRarityLabel(rarity) {
  return NPC_RARITY_LABELS[rarity] || '普通';
}

module.exports = {
  getDailyFreeBaseline,
  computeCombatPowerRatio,
  getMaxDailyIdleOutput,
  getMaxAttainableNpcRarity,
  calculateIdleTeamStats,
  calculateIdleRates,
  calculateAccumulatedIdleRewards,
  calculateQuickIdleRewards,
  pickBestIdleLineup,
  pickStageRescueNpc,
  rollWeaponShardDistribution,
  formatIdleDuration,
  getRemainingQuickIdle,
  getNpcRarityLabel,
};
