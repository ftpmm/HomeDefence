import { STAMINA_REGEN_MS } from '../data/gameData';
import { PlayerSaveData } from '../types/game';

/**
 * 根据游戏体力消耗与资源产出测算：每 8 分钟自动回复 1 点体力（最小单位 1 分钟）。
 * 若当前体力已满或已超过上限（如领取签到/商店/家园体力后），定时回复立即暂停（staminaLastRegenAt = 0），
 * 不累计任何溢出或提前计时。
 */
export function applyTimedStaminaRegen(
  save: PlayerSaveData,
  nowMs: number = Date.now()
): PlayerSaveData {
  const maxStamina = Math.max(1, save.maxStamina || 30);
  const currentStamina = Math.max(0, save.stamina || 0);

  // 已满或超过上限：停止定时回复，清空基准时间戳（0 表示暂停中）
  if (currentStamina >= maxStamina) {
    if (save.staminaLastRegenAt === 0) {
      return save;
    }
    return {
      ...save,
      staminaLastRegenAt: 0,
    };
  }

  // 体力低于上限：若尚未启动计时锚点，从此刻开始计时
  if (typeof save.staminaLastRegenAt !== 'number' || save.staminaLastRegenAt <= 0) {
    return {
      ...save,
      staminaLastRegenAt: nowMs,
    };
  }

  const anchor = Math.min(nowMs, save.staminaLastRegenAt);
  const elapsedMs = Math.max(0, nowMs - anchor);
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
export function spendBattleStamina(
  save: PlayerSaveData,
  cost: number,
  nowMs: number = Date.now()
): PlayerSaveData {
  const refreshed = applyTimedStaminaRegen(save, nowMs);
  const nextStamina = Math.max(0, refreshed.stamina - Math.max(0, cost));
  const nextAnchor =
    nextStamina >= refreshed.maxStamina
      ? 0
      : refreshed.staminaLastRegenAt > 0
        ? refreshed.staminaLastRegenAt
        : nowMs;

  return {
    ...refreshed,
    stamina: nextStamina,
    staminaLastRegenAt: nextAnchor,
  };
}

export interface StaminaRegenStatus {
  isFullOrOver: boolean;
  remainingSecToNext: number;
  totalRemainingSecToFull: number;
  nextLabel: string;
}

export function getStaminaRegenStatus(
  save: PlayerSaveData,
  nowMs: number = Date.now()
): StaminaRegenStatus {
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
      ? Math.min(nowMs, save.staminaLastRegenAt)
      : nowMs;
  const elapsedInCycleMs = Math.max(0, nowMs - anchor) % STAMINA_REGEN_MS;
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
