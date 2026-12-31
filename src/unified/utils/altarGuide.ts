import { getHeroActiveLoadout, getHeroCombatStats } from '../data/gameData';
import type { AltarRuneItem, PlayerSaveData } from '../../types/game';

export const ALTAR_STARTER_FLAME_RUNE_ID = 'rune_starter_flame_dot';
export const ALTAR_TUTORIAL_FORGED_RUNE_ID = 'rune_tutorial_flame_h2';

export function getTeamCombatFromSave(save: Partial<PlayerSaveData> | null | undefined) {
  const s = (save || {}) as any;
  const classId = s.activeHeroClass || 'gun';
  const heroLv = (s.heroCharacterLevels && s.heroCharacterLevels[classId]) || 1;
  const heroBt = (s.heroCharacterBreakthroughs && s.heroCharacterBreakthroughs[classId]) || 0;
  return getHeroCombatStats(
    classId,
    heroLv,
    heroBt,
    getHeroActiveLoadout(s),
    s.heroLevels || {},
    s.weaponBreakthroughs || {},
    s
  );
}

export function createStarterFlameRune(): AltarRuneItem {
  return {
    id: ALTAR_STARTER_FLAME_RUNE_ID,
    name: '微光炎印',
    color: 'red',
    setId: 'fentian',
    rarity: 'uncommon',
    level: 1,
    stars: 1,
    dmgPct: 10,
    shieldDmgPct: 6,
    pierce: 0,
    maxHp: 75,
    critPct: 3,
    affixType: 'boss_dmg',
    affixValue: 6,
  };
}

export function createTutorialFlameRune(): AltarRuneItem {
  return {
    id: ALTAR_TUTORIAL_FORGED_RUNE_ID,
    name: '炽纹炎印',
    color: 'red',
    setId: 'fentian',
    rarity: 'epic',
    level: 1,
    stars: 1,
    dmgPct: 12,
    shieldDmgPct: 8,
    pierce: 0,
    maxHp: 98,
    critPct: 3,
    affixType: 'fire_rate',
    affixValue: 5,
  };
}

export function applyAltarStarterGift(prev: PlayerSaveData): PlayerSaveData {
  if (!prev || prev.altarStarterGranted) {
    return prev;
  }
  const basePower =
    prev.altarGuideBasePower && prev.altarGuideBasePower > 0
      ? prev.altarGuideBasePower
      : getTeamCombatFromSave(prev).combatPower;
  const prevRunes = Array.isArray(prev.altarRunes) ? prev.altarRunes : [];
  const hasStarter = prevRunes.some((r) => r.id === ALTAR_STARTER_FLAME_RUNE_ID);
  const nextRunes = hasStarter ? prevRunes : [...prevRunes, createStarterFlameRune()];
  const prevShards = prev.altarShards || { red: 0, blue: 0, gold: 0 };

  return {
    ...prev,
    altarStarterGranted: true,
    altarGuidePending: false,
    altarGuideStep: prev.altarGuideStep && prev.altarGuideStep > 0 ? prev.altarGuideStep : 1,
    altarGuideBasePower: basePower,
    altarDust: (prev.altarDust || 0) + 50,
    altarCores: (prev.altarCores || 0) + 1,
    coins: (prev.coins || 0) + 200,
    altarShards: {
      red: (prevShards.red || 0) + 16,
      blue: (prevShards.blue || 0) + 6,
      gold: (prevShards.gold || 0) + 6,
    },
    altarRunes: nextRunes,
  };
}

export function isAltarStageUnlocked(save: Partial<PlayerSaveData> | null | undefined): boolean {
  const cleared = Array.isArray(save?.clearedStages) ? save!.clearedStages : [];
  const maxSt = save?.maxUnlockedStage || 1;
  return cleared.includes(7) || maxSt >= 8;
}
