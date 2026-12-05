const { STAMINA_REGEN_MS } = require('../data/gameData');

/**
 * 根据游戏体力消耗与资源产出测算：每 8 分钟自动回复 1 点体力（最小单位 1 分钟）。
 * 若当前体力已满或已超过上限（如领取签到/商店/家园体力后），定时回复立即暂停（staminaLastRegenAt = 0），
 * 不累计任何溢出或提前计时。
 */
function applyTimedStaminaRegen(save, nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const maxStamina = Math.max(1, save.maxStamina || 30);
  const currentStamina = Math.max(0, save.stamina || 0);

  if (currentStamina >= maxStamina) {
    if (save.staminaLastRegenAt === 0) {
      return save;
    }
    return {
      ...save,
      staminaLastRegenAt: 0,
    };
  }

  if (typeof save.staminaLastRegenAt !== 'number' || save.staminaLastRegenAt <= 0) {
    return {
      ...save,
      staminaLastRegenAt: now,
    };
  }

  const anchor = Math.min(now, save.staminaLastRegenAt);
  const elapsedMs = Math.max(0, now - anchor);
  const gained = Math.floor(elapsedMs / STAMINA_REGEN_MS);
  if (gained <= 0) {
    return save;
  }

  const nextStamina = Math.min(maxStamina, currentStamina + gained);
  const nextAnchor =
    nextStamina >= maxStamina ? 0 : anchor + gained * STAMINA_REGEN_MS;

  return {
    ...save,
    stamina: nextStamina,
    staminaLastRegenAt: nextAnchor,
  };
}

/**
 * 扣除战斗体力；若扣除前处于满体力/超上限状态且扣除后低于上限，立即从当前时刻开启 8 分钟倒计时。
 */
function spendBattleStamina(save, cost, nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const refreshed = applyTimedStaminaRegen(save, now);
  const nextStamina = Math.max(0, refreshed.stamina - Math.max(0, cost));
  const nextAnchor =
    nextStamina >= refreshed.maxStamina
      ? 0
      : refreshed.staminaLastRegenAt > 0
        ? refreshed.staminaLastRegenAt
        : now;

  return {
    ...refreshed,
    stamina: nextStamina,
    staminaLastRegenAt: nextAnchor,
  };
}

function getStaminaRegenStatus(save, nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const maxStamina = Math.max(1, save.maxStamina || 30);
  const currentStamina = Math.max(0, save.stamina || 0);

  if (currentStamina >= maxStamina) {
    return {
      isFullOrOver: true,
      remainingSecToNext: 0,
      totalRemainingSecToFull: 0,
      nextLabel: '已满',
    };
  }

  const anchor =
    typeof save.staminaLastRegenAt === 'number' && save.staminaLastRegenAt > 0
      ? Math.min(now, save.staminaLastRegenAt)
      : now;
  const elapsedInCycleMs = Math.max(0, now - anchor) % STAMINA_REGEN_MS;
  const remainingMs = Math.max(1000, STAMINA_REGEN_MS - elapsedInCycleMs);
  const remainingSecToNext = Math.ceil(remainingMs / 1000);
  const missingAfterNext = Math.max(0, maxStamina - currentStamina - 1);
  const totalRemainingSecToFull =
    remainingSecToNext + missingAfterNext * Math.round(STAMINA_REGEN_MS / 1000);

  const mm = String(Math.floor(remainingSecToNext / 60)).padStart(2, '0');
  const ss = String(remainingSecToNext % 60).padStart(2, '0');

  return {
    isFullOrOver: false,
    remainingSecToNext,
    totalRemainingSecToFull,
    nextLabel: `${mm}:${ss}`,
  };
}

module.exports = {
  applyTimedStaminaRegen,
  spendBattleStamina,
  getStaminaRegenStatus,
};
