import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpCircle,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crosshair,
  Eye,
  EyeOff,
  Flame,
  Hammer,
  Heart,
  Lock,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
  Target,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  canHeroClassUpgradeOrBreakthrough,
  canWeaponUpgradeOrBreakthrough,
  EQUIPPABLE_WEAPON_ORDER,
  GAME_IMAGES,
  getHeroActiveLoadout,
  getHeroBreakthroughCost,
  getHeroCombatStats,
  getHeroDefaultWeapon,
  getHeroMaxLevelForBreakthrough,
  getHeroMaxSlotCount,
  getHeroUpgradeCost,
  getWeaponBreakthroughCost,
  getWeaponDamageAtLevel,
  getWeaponMaxLevelForBreakthrough,
  getWeaponUpgradeCost,
  hasAnyWeaponUpgradeAvailable,
  hasStage5FailUpgradeAvailable,
  HERO_CLASS_ORDER,
  HERO_CLASSES,
  HEROES,
  isDefaultHeroWeapon,
  MATERIAL_TIER_ORDER,
  MATERIAL_TIERS,
  MAX_HERO_LEVEL,
  MAX_WEAPON_LEVEL,
} from '../data/gameData';
import {
  HeroClassId,
  HeroId,
  PlayerSaveData,
  WeaponRarity,
} from '../types/game';
import { soundFX } from '../utils/sound';
import {
  getCachedHeroUiPoseUrl,
  loadHeroUiPoseUrl,
} from '../utils/spriteLoader';
import { HeroAvatar, LockBadgeIcon, MaterialIcon, ResourceIcon } from './HeroAvatar';

interface HeroDeployModalProps {
  save: PlayerSaveData;
  isForceUpgradeTutorial?: boolean;
  onUpdateSave: (updater: (prev: PlayerSaveData) => PlayerSaveData) => void;
  onClose: () => void;
  onForceUpgradeComplete?: () => void;
  onStage5AllUpgradesComplete?: () => void;
}

type SideTab = 'EQUIP' | 'ENHANCE';

const WEAPON_RARITY_META: Record<
  WeaponRarity,
  { label: string; badgeBg: string; border: string; glow: string }
> = {
  common: {
    label: '普通',
    badgeBg: 'bg-stone-600 text-white',
    border: 'border-[#8a6a4b]',
    glow: 'from-[#4a3728] to-[#2e2016]',
  },
  uncommon: {
    label: '精良',
    badgeBg: 'bg-emerald-600 text-white',
    border: 'border-emerald-500',
    glow: 'from-emerald-900 to-emerald-950',
  },
  epic: {
    label: '史诗',
    badgeBg: 'bg-purple-600 text-white',
    border: 'border-purple-400',
    glow: 'from-purple-900 to-purple-950',
  },
  rare: {
    label: '稀有',
    badgeBg: 'bg-amber-500 text-[#2b180c]',
    border: 'border-amber-400',
    glow: 'from-amber-800 to-amber-950',
  },
  mythic: {
    label: '神话',
    badgeBg: 'bg-rose-600 text-white',
    border: 'border-rose-400',
    glow: 'from-rose-900 to-rose-950',
  },
};

const ROMAN_RANK = ['I', 'II', 'III', 'IV'] as const;

function renderAffixIcon(affixId: string, unlocked: boolean) {
  const cls = `w-5 h-5 ${unlocked ? 'text-white' : 'text-[#7c5e3c]'}`;
  switch (affixId) {
    case 'gun_firepower':
      return <Swords className={cls} />;
    case 'gun_crit':
      return <Crosshair className={cls} />;
    case 'gun_volley':
      return <Zap className={cls} />;
    case 'magic_arcane':
      return <Sparkles className={cls} />;
    case 'magic_frost':
      return <Snowflake className={cls} />;
    case 'magic_burn':
      return <Flame className={cls} />;
    case 'bow_pierce':
      return <Wind className={cls} />;
    case 'bow_siphon':
      return <Heart className={cls} />;
    case 'bow_berserk':
      return <Target className={cls} />;
    case 'cannon_fortify':
      return <Shield className={cls} />;
    case 'cannon_impact':
      return <Hammer className={cls} />;
    case 'cannon_bounty':
      return <Coins className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export const HeroDeployModal: React.FC<HeroDeployModalProps> = ({
  save,
  isForceUpgradeTutorial = false,
  onUpdateSave,
  onClose,
  onForceUpgradeComplete,
  onStage5AllUpgradesComplete,
}) => {
  const activeClass = save.activeHeroClass || 'gun';
  const [viewingClass, setViewingClass] = useState<HeroClassId>(activeClass);
  const [activeTab, setActiveTab] = useState<SideTab>(
    isForceUpgradeTutorial ? 'ENHANCE' : 'EQUIP'
  );
  const modalRef = useRef<HTMLDivElement>(null);
  const [portraitOnly, setPortraitOnly] = useState(false);
  const [pickingSlotIdx, setPickingSlotIdx] = useState<number | null>(null);
  const [focusedAffixIdx, setFocusedAffixIdx] = useState<number | null>(null);
  const [affixTipAnchor, setAffixTipAnchor] = useState<{
    iconCenterX: number;
    iconTop: number;
    iconBottom: number;
    modalWidth: number;
  } | null>(null);
  const [weaponFilter, setWeaponFilter] = useState<'all' | 'owned' | 'equipped'>('all');
  const [selectedWeaponId, setSelectedWeaponId] = useState<HeroId>(() => {
    const firstEquipped = (save.equippedSlots || []).find((id) => !isDefaultHeroWeapon(id));
    if (firstEquipped) return firstEquipped;
    const firstOwned = (save.unlockedHeroes || []).find((id) => !isDefaultHeroWeapon(id));
    return firstOwned || EQUIPPABLE_WEAPON_ORDER[0] || 'wukong';
  });
  const [heroPoseUrls, setHeroPoseUrls] = useState<Partial<Record<HeroClassId, string>>>(() => {
    const init: Partial<Record<HeroClassId, string>> = {};
    HERO_CLASS_ORDER.forEach((cid) => {
      const cached = getCachedHeroUiPoseUrl(cid);
      if (cached) init[cid] = cached;
    });
    return init;
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    HERO_CLASS_ORDER.forEach((cid) => {
      void loadHeroUiPoseUrl(cid).then((url) => {
        if (alive && url) {
          setHeroPoseUrls((prev) => ({ ...prev, [cid]: url }));
        }
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    if (focusedAffixIdx === null) {
      setAffixTipAnchor(null);
      return;
    }
    const t = window.setTimeout(() => {
      setFocusedAffixIdx(null);
      setAffixTipAnchor(null);
    }, 6000);
    return () => window.clearTimeout(t);
  }, [focusedAffixIdx, viewingClass]);

  const classConfig = HERO_CLASSES[viewingClass];
  const isViewingClassUnlocked = (save.unlockedHeroClasses || ['gun']).includes(viewingClass);
  const isViewingClassActive = activeClass === viewingClass;
  const maxSlotCount = getHeroMaxSlotCount(save);
  const loadout = useMemo(() => getHeroActiveLoadout(save), [save]);

  const heroLevel = save.heroCharacterLevels?.[viewingClass] || 1;
  const heroBt = save.heroCharacterBreakthroughs?.[viewingClass] || 0;
  const heroCap = getHeroMaxLevelForBreakthrough(heroBt);
  const heroAtBtWall = heroLevel >= heroCap && heroLevel < MAX_HERO_LEVEL && heroBt < 3;
  const heroMaxed = heroLevel >= MAX_HERO_LEVEL;
  const heroUpCost = getHeroUpgradeCost(viewingClass, heroLevel);
  const heroBtCost = getHeroBreakthroughCost(viewingClass, heroBt);

  const heroCombat = useMemo(
    () =>
      getHeroCombatStats(
        viewingClass,
        heroLevel,
        heroBt,
        loadout,
        save.heroLevels,
        save.weaponBreakthroughs
      ),
    [viewingClass, heroLevel, heroBt, loadout, save.heroLevels, save.weaponBreakthroughs]
  );

  // Selected weapon for ENHANCE tab
  const selectedWeapon = HEROES[selectedWeaponId] || HEROES.bullet;
  const selectedUnlocked = (save.unlockedHeroes || []).includes(selectedWeapon.id);
  const selectedLevel = save.heroLevels[selectedWeapon.id] || 1;
  const selectedBt = save.weaponBreakthroughs?.[selectedWeapon.id] || 0;
  const selectedCap = getWeaponMaxLevelForBreakthrough(selectedBt);
  const isAtBreakthroughWall =
    selectedLevel >= selectedCap && selectedLevel < MAX_WEAPON_LEVEL && selectedBt < 3;
  const isMaxedOut = selectedLevel >= MAX_WEAPON_LEVEL;

  const upgradeCost = getWeaponUpgradeCost(selectedWeapon.id, selectedLevel);
  const btCost = getWeaponBreakthroughCost(selectedWeapon.id, selectedBt);
  const currentDamage = getWeaponDamageAtLevel(selectedWeapon.id, selectedLevel, selectedBt);
  const nextDamage = isAtBreakthroughWall
    ? getWeaponDamageAtLevel(selectedWeapon.id, selectedLevel, selectedBt + 1)
    : getWeaponDamageAtLevel(selectedWeapon.id, selectedLevel + 1, selectedBt);

  const canAffordHeroUp =
    isViewingClassUnlocked &&
    !heroAtBtWall &&
    !heroMaxed &&
    (save.materials?.[heroUpCost.tier] || 0) >= heroUpCost.amount &&
    save.coins >= heroUpCost.coins;

  const canAffordHeroBt =
    isViewingClassUnlocked &&
    heroAtBtWall &&
    (save.materials?.[heroBtCost.tier] || 0) >= heroBtCost.amount &&
    save.coins >= heroBtCost.coins;

  const canAffordUpgrade =
    selectedUnlocked &&
    !isAtBreakthroughWall &&
    !isMaxedOut &&
    (save.materials?.[upgradeCost.tier] || 0) >= upgradeCost.amount &&
    save.coins >= upgradeCost.coins;

  const canAffordBreakthrough =
    selectedUnlocked &&
    isAtBreakthroughWall &&
    (save.materials?.[btCost.tier] || 0) >= btCost.amount &&
    save.coins >= btCost.coins;

  const anyWeaponCanUpgrade = hasAnyWeaponUpgradeAvailable(save);
  const otherHeroCanUpgrade = (save.unlockedHeroClasses || ['gun']).some(
    (cid) => cid !== viewingClass && canHeroClassUpgradeOrBreakthrough(save, cid)
  );
  const heroCanUpgradeOrBt = canAffordHeroUp || canAffordHeroBt;
  const activeHeroClassId: HeroClassId = save.activeHeroClass || 'gun';
  const isViewingActiveHero = viewingClass === activeHeroClassId;
  const activeHeroCanUpgrade = canHeroClassUpgradeOrBreakthrough(save, activeHeroClassId);
  const activeHeroConfig = HERO_CLASSES[activeHeroClassId];
  const isStage5UpgradeGuide =
    !isForceUpgradeTutorial && save.stage5FailGuidePhase === 'GUIDING_UPGRADES';
  const showRightArrowDot = isStage5UpgradeGuide
    ? !isViewingActiveHero && activeHeroCanUpgrade
    : otherHeroCanUpgrade;
  const prevStage5PhaseRef = useRef(save.stage5FailGuidePhase);

  useEffect(() => {
    const prevPhase = prevStage5PhaseRef.current;
    prevStage5PhaseRef.current = save.stage5FailGuidePhase;
    if (
      prevPhase === 'GUIDING_UPGRADES' &&
      save.stage5FailGuidePhase === 'POST_UPGRADE_DIALOGUE'
    ) {
      setToastMsg('全部可强化项已完成！返回家园继续对话');
      const timer = window.setTimeout(() => {
        onStage5AllUpgradesComplete?.();
      }, 480);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [save.stage5FailGuidePhase, onStage5AllUpgradesComplete]);

  const applyStage5UpgradeCheck = (
    prev: PlayerSaveData,
    next: PlayerSaveData
  ): PlayerSaveData => {
    if (
      prev.stage5FailGuidePhase === 'GUIDING_UPGRADES' &&
      !hasStage5FailUpgradeAvailable(next)
    ) {
      return {
        ...next,
        stage5FailGuidePhase: 'POST_UPGRADE_DIALOGUE',
      };
    }
    return next;
  };

  const filteredWeapons = useMemo(() => {
    const unlockedSet = new Set(
      (save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id))
    );
    const all = EQUIPPABLE_WEAPON_ORDER.map((id) => HEROES[id]).filter((w) => {
      if (weaponFilter === 'owned') return unlockedSet.has(w.id);
      if (weaponFilter === 'equipped') return loadout.includes(w.id);
      return true;
    });
    return all.sort((a, b) => {
      const aEq = loadout.includes(a.id) ? -5 : 0;
      const bEq = loadout.includes(b.id) ? -5 : 0;
      if (aEq !== bEq) return aEq - bEq;
      const aUnl = unlockedSet.has(a.id) ? -2 : 0;
      const bUnl = unlockedSet.has(b.id) ? -2 : 0;
      return aUnl - bUnl;
    });
  }, [weaponFilter, loadout, save.unlockedHeroes]);

  const handleCycleHero = (dir: -1 | 1) => {
    soundFX.playClick();
    const curIdx = HERO_CLASS_ORDER.indexOf(viewingClass);
    const nextIdx = (curIdx + dir + HERO_CLASS_ORDER.length) % HERO_CLASS_ORDER.length;
    setViewingClass(HERO_CLASS_ORDER[nextIdx]);
    setFocusedAffixIdx(null);
    setPickingSlotIdx(null);
  };

  const handleDeployOrUnlockHero = () => {
    if (!isViewingClassUnlocked) {
      if (classConfig.unlockGems > 0 && save.gems >= classConfig.unlockGems) {
        soundFX.playChestUnlock();
        onUpdateSave((prev) => {
          const nextClasses = Array.from(
            new Set<HeroClassId>([...(prev.unlockedHeroClasses || ['gun']), viewingClass])
          );
          return applyStage5UpgradeCheck(prev, {
            ...prev,
            gems: prev.gems - classConfig.unlockGems,
            unlockedHeroClasses: nextClasses,
            activeHeroClass: viewingClass,
            heroCharacterLevels: {
              ...(prev.heroCharacterLevels || {}),
              [viewingClass]: prev.heroCharacterLevels?.[viewingClass] || 1,
            },
            heroCharacterBreakthroughs: {
              ...(prev.heroCharacterBreakthroughs || {}),
              [viewingClass]: prev.heroCharacterBreakthroughs?.[viewingClass] ?? 0,
            },
          });
        });
        setToastMsg(`已招募「${classConfig.name}」，解锁对应头像并设为主力出阵！`);
      } else {
        soundFX.playClick();
        setToastMsg(`通关第 ${classConfig.unlockStage} 关或消耗 ${classConfig.unlockGems} 钻石解锁！`);
      }
      return;
    }

    if (isViewingClassActive) return;
    soundFX.playGateBuff();
    onUpdateSave((prev) =>
      applyStage5UpgradeCheck(prev, {
        ...prev,
        activeHeroClass: viewingClass,
      })
    );
    setToastMsg(`已切换出阵英雄：${classConfig.name}`);
  };

  const handleUpgradeHero = () => {
    if (!isViewingClassUnlocked) {
      setToastMsg(`请先解锁英雄「${classConfig.name}」`);
      return;
    }
    if (heroMaxed) {
      setToastMsg(`${classConfig.name} 已达满级 Lv.${MAX_HERO_LEVEL}`);
      return;
    }
    if ((save.materials?.[heroUpCost.tier] || 0) < heroUpCost.amount) {
      setToastMsg(`${MATERIAL_TIERS[heroUpCost.tier].name}不足！`);
      return;
    }
    if (save.coins < heroUpCost.coins) {
      setToastMsg('金币不足！');
      return;
    }

    soundFX.playGateBuff();
    const defaultWepId = getHeroDefaultWeapon(viewingClass);
    onUpdateSave((prev) => {
      const curLv = prev.heroCharacterLevels?.[viewingClass] || 1;
      const curMats = prev.materials?.[heroUpCost.tier] || 0;
      if (curMats < heroUpCost.amount || prev.coins < heroUpCost.coins) return prev;
      return applyStage5UpgradeCheck(prev, {
        ...prev,
        coins: prev.coins - heroUpCost.coins,
        materials: {
          ...prev.materials,
          [heroUpCost.tier]: curMats - heroUpCost.amount,
        },
        heroCharacterLevels: {
          ...(prev.heroCharacterLevels || {}),
          [viewingClass]: curLv + 1,
        },
        heroLevels: {
          ...prev.heroLevels,
          [defaultWepId]: curLv + 1,
        },
      });
    });
    setToastMsg(
      `${classConfig.name} 升至 Lv.${heroLevel + 1}！默认武器「${HEROES[defaultWepId].name}」与词条同步增强`
    );
  };

  const handleBreakthroughHero = () => {
    if (!isViewingClassUnlocked) {
      setToastMsg(`请先解锁英雄「${classConfig.name}」`);
      return;
    }
    if (heroBt >= 3) {
      setToastMsg('已达最高极限突破等级！');
      return;
    }
    if ((save.materials?.[heroBtCost.tier] || 0) < heroBtCost.amount) {
      setToastMsg(`需要 ${heroBtCost.amount} 个${MATERIAL_TIERS[heroBtCost.tier].name}突破！`);
      return;
    }
    if (save.coins < heroBtCost.coins) {
      setToastMsg('金币不足以完成极限突破！');
      return;
    }

    soundFX.playChestUnlock();
    const nextRank = heroBt + 1;
    const defaultWepId = getHeroDefaultWeapon(viewingClass);
    onUpdateSave((prev) => {
      const curMats = prev.materials?.[heroBtCost.tier] || 0;
      if (curMats < heroBtCost.amount || prev.coins < heroBtCost.coins) return prev;
      return applyStage5UpgradeCheck(prev, {
        ...prev,
        coins: prev.coins - heroBtCost.coins,
        materials: {
          ...prev.materials,
          [heroBtCost.tier]: curMats - heroBtCost.amount,
        },
        heroCharacterBreakthroughs: {
          ...(prev.heroCharacterBreakthroughs || {}),
          [viewingClass]: nextRank,
        },
        weaponBreakthroughs: {
          ...(prev.weaponBreakthroughs || {}),
          [defaultWepId]: nextRank,
        },
      });
    });
    const newlyUnlockedAffix = classConfig.affixes.find((a) => a.unlockBreakthrough === nextRank);
    setToastMsg(
      newlyUnlockedAffix
        ? `${classConfig.name} 突破 ${ROMAN_RANK[nextRank]} 阶！解锁词条「${newlyUnlockedAffix.name}」！`
        : `${classConfig.name} 极限突破至 ${ROMAN_RANK[nextRank]} 阶！`
    );
  };

  const handleUpgradeWeapon = () => {
    if (!selectedUnlocked || isAtBreakthroughWall || isMaxedOut) return;
    if ((save.materials?.[upgradeCost.tier] || 0) < upgradeCost.amount) {
      setToastMsg(`${MATERIAL_TIERS[upgradeCost.tier].name}不足！`);
      return;
    }
    if (save.coins < upgradeCost.coins) {
      setToastMsg('金币不足！');
      return;
    }

    soundFX.playGateBuff();
    const shouldFinishTutorialUpgrade = isForceUpgradeTutorial;
    onUpdateSave((prev) => {
      const curLv = prev.heroLevels[selectedWeapon.id] || 1;
      const curMats = prev.materials?.[upgradeCost.tier] || 0;
      if (curMats < upgradeCost.amount || prev.coins < upgradeCost.coins) return prev;
      return applyStage5UpgradeCheck(prev, {
        ...prev,
        coins: prev.coins - upgradeCost.coins,
        materials: {
          ...prev.materials,
          [upgradeCost.tier]: curMats - upgradeCost.amount,
        },
        heroLevels: {
          ...prev.heroLevels,
          [selectedWeapon.id]: curLv + 1,
        },
        tutorialUpgradedInForce: shouldFinishTutorialUpgrade ? true : prev.tutorialUpgradedInForce,
        tutorialStep:
          shouldFinishTutorialUpgrade && prev.tutorialStep === 'FORCE_UPGRADE'
            ? 'STAGE_3_REMATCH'
            : prev.tutorialStep,
        tutorialSubStep:
          shouldFinishTutorialUpgrade && prev.tutorialStep === 'FORCE_UPGRADE'
            ? 0
            : prev.tutorialSubStep,
      });
    });
    setToastMsg(`${selectedWeapon.name} 升至 Lv.${selectedLevel + 1}！单发伤害 ${nextDamage}`);
    if (shouldFinishTutorialUpgrade) {
      window.setTimeout(() => {
        onForceUpgradeComplete?.();
      }, 420);
    }
  };

  const handleBreakthroughWeapon = () => {
    if (!selectedUnlocked || !isAtBreakthroughWall) return;
    if ((save.materials?.[btCost.tier] || 0) < btCost.amount) {
      setToastMsg(`需要 ${btCost.amount} 个${MATERIAL_TIERS[btCost.tier].name}突破！`);
      return;
    }
    if (save.coins < btCost.coins) {
      setToastMsg('金币不足以完成突破！');
      return;
    }
    soundFX.playChestUnlock();
    const nextRank = selectedBt + 1;
    onUpdateSave((prev) => {
      const curMats = prev.materials?.[btCost.tier] || 0;
      if (curMats < btCost.amount || prev.coins < btCost.coins) return prev;
      return applyStage5UpgradeCheck(prev, {
        ...prev,
        coins: prev.coins - btCost.coins,
        materials: {
          ...prev.materials,
          [btCost.tier]: curMats - btCost.amount,
        },
        weaponBreakthroughs: {
          ...(prev.weaponBreakthroughs || {}),
          [selectedWeapon.id]: nextRank,
        },
      });
    });
    setToastMsg(`${selectedWeapon.name} 突破至 ${nextRank} 阶！上限提升至 Lv.${btCost.nextCap}`);
  };

  const handleEquipWeaponToSlot = (weaponId: HeroId, slotIdx: number) => {
    if (isDefaultHeroWeapon(weaponId)) {
      setToastMsg(`「${HEROES[weaponId].name}」为英雄默认武器，无需占用装备格`);
      return;
    }
    if (slotIdx >= maxSlotCount) {
      setToastMsg(
        slotIdx === 2
          ? '3号装备槽：通关第4关或任意突破 I 阶解锁'
          : '4号装备槽：通关第6关或任意突破 II 阶解锁'
      );
      return;
    }
    if (!(save.unlockedHeroes || []).includes(weaponId)) {
      setToastMsg(`请先解锁「${HEROES[weaponId].name}」`);
      return;
    }

    soundFX.playClick();
    onUpdateSave((prev) => {
      const cap = getHeroMaxSlotCount(prev);
      const cur = [...getHeroActiveLoadout(prev)];
      const existingIdx = cur.indexOf(weaponId);

      if (existingIdx >= 0 && existingIdx !== slotIdx) {
        const displaced = cur[slotIdx];
        cur[slotIdx] = weaponId;
        if (displaced) {
          cur[existingIdx] = displaced;
        } else {
          cur.splice(existingIdx, 1);
        }
      } else {
        while (cur.length <= slotIdx && cur.length < cap) {
          cur.push(weaponId);
        }
        cur[slotIdx] = weaponId;
      }

      const deduped: HeroId[] = [];
      for (const id of cur) {
        if (HEROES[id] && !isDefaultHeroWeapon(id) && !deduped.includes(id)) {
          deduped.push(id);
        }
      }
      return {
        ...prev,
        equippedSlots: deduped.slice(0, cap),
      };
    });
    setPickingSlotIdx(null);
    setToastMsg(`已将「${HEROES[weaponId].name}」装配至 ${slotIdx + 1} 号位`);
  };

  const handleUnequipSlot = (slotIdx: number) => {
    soundFX.playClick();
    const removed = loadout[slotIdx];
    if (!removed) return;
    onUpdateSave((prev) => {
      const cur = [...getHeroActiveLoadout(prev)];
      cur.splice(slotIdx, 1);
      return {
        ...prev,
        equippedSlots: cur,
      };
    });
    setPickingSlotIdx(null);
    setToastMsg(`已卸下「${HEROES[removed].name}」`);
  };

  const heroUiImg = heroPoseUrls[viewingClass];
  const heroRankRoman = ROMAN_RANK[Math.min(3, Math.max(0, heroBt))];
  const focusedAffix =
    focusedAffixIdx !== null ? classConfig.affixes[focusedAffixIdx] : null;

  return (
    <div
      ref={modalRef}
      className="absolute inset-0 z-[55] flex flex-col bg-[#24150c] text-[#2b180c] overflow-hidden select-none"
    >
      {/* Rich Warm Anime Guild Armory Backdrop (Zero White Haze) */}
      <div
        className="absolute inset-0 bg-cover bg-bottom pointer-events-none"
        style={{ backgroundImage: `url(${GAME_IMAGES.armoryStageBackdrop})` }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(20,11,5,0.22) 0%, rgba(20,11,5,0.02) 45%, rgba(20,11,5,0.16) 100%)',
        }}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-[90] w-[86%] max-w-[350px] px-3.5 py-2 rounded-2xl bg-[#3b2110]/95 border-2 border-amber-400 text-amber-100 text-xs font-extrabold text-center shadow-[0_10px_25px_rgba(0,0,0,0.45)]">
          {toastMsg}
        </div>
      )}

      {/* Standalone Floating Affix Tip Anchored Above/Below Clicked Icon (6s Auto-Dismiss or Click Again to Close) */}
      {focusedAffix && focusedAffixIdx !== null && (() => {
        const tipWidth = affixTipAnchor
          ? Math.min(248, Math.max(196, affixTipAnchor.modalWidth - 24))
          : 248;
        const clampedLeft = affixTipAnchor
          ? Math.min(
              Math.max(12, affixTipAnchor.iconCenterX - tipWidth / 2),
              affixTipAnchor.modalWidth - tipWidth - 12
            )
          : 0;
        const arrowOffset = affixTipAnchor
          ? Math.min(Math.max(18, affixTipAnchor.iconCenterX - clampedLeft), tipWidth - 18)
          : tipWidth / 2;
        const placeBelow = affixTipAnchor ? affixTipAnchor.iconTop < 120 : false;

        return (
          <div
            className={`absolute z-[85] ${
              affixTipAnchor
                ? placeBelow
                  ? ''
                  : '-translate-y-full'
                : 'top-13 left-1/2 -translate-x-1/2 w-[88%] max-w-[330px]'
            }`}
            style={
              affixTipAnchor
                ? {
                    left: `${clampedLeft}px`,
                    top: `${placeBelow ? affixTipAnchor.iconBottom + 8 : affixTipAnchor.iconTop - 8}px`,
                    width: `${tipWidth}px`,
                  }
                : undefined
            }
          >
            <div
              onClick={() => {
                soundFX.playClick();
                setFocusedAffixIdx(null);
              }}
              className="relative p-2.5 rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#4a2b13] text-[11px] text-[#4a2b13] leading-snug shadow-[0_10px_28px_rgba(0,0,0,0.5)] animate-comic-bubble cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <span className="font-black text-xs text-[#2b180c] flex items-center gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: focusedAffix.color }}
                  />
                  {focusedAffix.name}
                </span>
                <span
                  className={`text-[10px] font-black shrink-0 ${
                    heroBt >= focusedAffix.unlockBreakthrough
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {heroBt >= focusedAffix.unlockBreakthrough
                    ? focusedAffix.effectTag(heroLevel, heroBt)
                    : `突破 ${ROMAN_RANK[focusedAffix.unlockBreakthrough]} 解锁`}
                </span>
              </div>
              <div className="font-bold text-[#4a2b13]">
                {focusedAffix.describe(heroLevel, heroBt)}
              </div>
              {affixTipAnchor && (
                <span
                  className={`absolute w-3 h-3 bg-[#fff8ea] border-[#4a2b13] rotate-45 -translate-x-1/2 pointer-events-none ${
                    placeBelow
                      ? '-top-[7px] border-t-2 border-l-2'
                      : '-bottom-[7px] border-b-2 border-r-2'
                  }`}
                  style={{ left: `${arrowOffset}px` }}
                />
              )}
            </div>
          </div>
        );
      })()}

      {/* Top Currency Bar — 4 材料 + gem + coin 合并为同一行，水平居中 */}
      <div className="relative z-30 flex items-center justify-center gap-1.5 px-2 pt-2 pb-0.5 shrink-0">
        {MATERIAL_TIER_ORDER.map((tier) => {
          const cfg = MATERIAL_TIERS[tier];
          return (
            <div
              key={tier}
              title={`${cfg.name}：${cfg.dropDesc}`}
              aria-label={`${cfg.name} ${save.materials?.[tier] || 0}`}
              className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#3d2312]/90 border-[1.5px] border-[#8b5a2b] text-white text-[11px] font-black font-num tabular-nums shrink-0 shadow-sm"
            >
              <MaterialIcon tier={tier} size={14} />
              <span>{save.materials?.[tier] || 0}</span>
            </div>
          );
        })}
        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#3d2312]/90 border-[1.5px] border-[#8b5a2b] text-white text-[11px] font-black font-num tabular-nums shrink-0 shadow-sm">
          <ResourceIcon type="gem" size={14} />
          <span className="text-emerald-300">{save.gems}</span>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#3d2312]/90 border-[1.5px] border-[#8b5a2b] text-white text-[11px] font-black font-num tabular-nums shrink-0 shadow-sm">
          <ResourceIcon type="coin" size={14} />
          <span className="text-amber-300">{save.coins}</span>
        </div>
      </div>

      {/* Second Row: Stage 5 Upgrade Guide Banner (if active) + Close (right) */}
      <header className="relative z-30 flex items-center justify-between gap-2 px-3 pt-1 pb-1.5 shrink-0">
        {isStage5UpgradeGuide ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/95 border-2 border-[#3b1e0a] text-[#2b180c] text-[10.5px] font-black shadow-md">
            <Hammer className="w-3.5 h-3.5 shrink-0 text-[#7c2d12]" />
            <span>
              {!isViewingActiveHero && activeHeroCanUpgrade
                ? anyWeaponCanUpgrade
                  ? `工匠指引：请切回出战英雄「${activeHeroConfig.name}」并完成英雄与武器强化`
                  : `工匠指引：请切回出战英雄「${activeHeroConfig.name}」完成强化`
                : activeHeroCanUpgrade && anyWeaponCanUpgrade
                  ? '工匠指引：请完成当前出战英雄与所有带红点武器强化'
                  : activeHeroCanUpgrade
                    ? '工匠指引：请升级或突破当前出战英雄（带红点）'
                    : '工匠指引：请点击「强化」完成所有带红点武器'}
            </span>
          </div>
        ) : (
          <div />
        )}
        {!isForceUpgradeTutorial ? (
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            aria-label="关闭界面"
            className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] text-white flex items-center justify-center shadow-[0_2px_0_#4a2b13] cursor-pointer shrink-0 active:translate-y-0.5 transition"
          >
            <X className="w-4 h-4 stroke-[3]" />
          </button>
        ) : (
          <div className="w-8 shrink-0" />
        )}
      </header>

      {/* Main Showcase Stage */}
      <div className="relative flex-1 overflow-hidden">
        {/* Portrait Preview Toggle — 主舞台左上方（避开手机底部触控区） */}
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            setPortraitOnly((v) => !v);
            setFocusedAffixIdx(null);
          }}
          className="absolute left-2 top-3 z-40 h-8 px-2.5 rounded-xl bg-[#4a2b13] hover:bg-[#5e381b] border-2 border-[#fbbf24] text-amber-100 text-[11px] font-black flex items-center gap-1 shadow-[0_2px_0_#2b180c] cursor-pointer whitespace-nowrap active:translate-y-0.5 transition"
        >
          {portraitOnly ? (
            <Eye className="w-3.5 h-3.5 text-amber-300" />
          ) : (
            <EyeOff className="w-3.5 h-3.5 text-amber-300" />
          )}
          <span>{portraitOnly ? '显示面板' : '立绘预览'}</span>
        </button>

        {/* Large Genshin-Style Anime Hero Portrait — Over 2/3 Screen Height, Centered in Preview */}
        <div
          className={`pointer-events-none absolute -translate-x-1/2 transition-all duration-300 flex items-end justify-center ${
            portraitOnly
              ? 'left-1/2 bottom-[16%] h-[82%]'
              : 'left-[32%] bottom-[17%] h-[76%]'
          }`}
        >
          {/* Grounded Floor Contact Shadow & Warm Sunlit Floor Bounce Directly Under Boots */}
          <div
            className="absolute bottom-0 translate-y-[42%] w-[180px] h-[32px] rounded-full blur-[5px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(22,11,4,0.72) 0%, rgba(36,19,8,0.38) 50%, transparent 78%)',
            }}
          />
          <div
            className="absolute bottom-0 translate-y-[25%] w-[112px] h-[16px] rounded-full blur-[2px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(16,8,3,0.78) 0%, rgba(16,8,3,0.28) 60%, transparent 85%)',
            }}
          />
          <div
            className="absolute bottom-[1%] translate-y-[45%] w-[210px] h-[38px] rounded-full blur-xl opacity-35"
            style={{ backgroundColor: classConfig.accentColor }}
          />
          {heroUiImg ? (
            <img
              src={heroUiImg}
              alt={classConfig.name}
              referrerPolicy="no-referrer"
              className={`relative z-10 h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_6px_12px_rgba(28,15,6,0.32)] transition-all duration-300 ${
                !isViewingClassUnlocked ? 'grayscale opacity-75' : ''
              }`}
            />
          ) : (
            <HeroAvatar heroId="bullet" size={160} />
          )}
        </div>

        {/* Left & Right Edge Arrows to Switch Heroes */}
        {!isForceUpgradeTutorial && (
          <>
            <button
              type="button"
              onClick={() => handleCycleHero(-1)}
              aria-label="上一位英雄"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 z-40 w-8 h-12 rounded-xl bg-[#4a2b13]/85 hover:bg-[#5e381b] border-2 border-amber-300/80 text-amber-100 flex items-center justify-center shadow-[0_3px_0_#2b180c] active:scale-95 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.8]" />
            </button>
            <button
              type="button"
              onClick={() => handleCycleHero(1)}
              aria-label="下一位英雄"
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 z-40 w-8 h-12 rounded-xl bg-[#4a2b13]/85 hover:bg-[#5e381b] border-2 border-amber-300/80 text-amber-100 flex items-center justify-center shadow-[0_3px_0_#2b180c] active:scale-95 transition cursor-pointer ${
                isStage5UpgradeGuide && !isViewingActiveHero && activeHeroCanUpgrade
                  ? 'ring-3 ring-amber-300 animate-pulse'
                  : ''
              }`}
            >
              <ChevronRight className="w-5 h-5 stroke-[2.8]" />
              {showRightArrowDot && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
              )}
            </button>
          </>
        )}

        {/* Portrait-Only Hero Banner */}
        {portraitOnly && (
          <div className="absolute bottom-4 inset-x-10 z-30 rounded-2xl bg-[#fff8ea]/85 backdrop-blur-md border-2 border-[#5c3618] px-4 py-2.5 text-center shadow-[0_4px_0_#4a2b13]">
            <div className="text-sm font-black text-[#2b180c]">
              {classConfig.title} · <span className="text-[#c2410c] font-num">LV.{heroLevel}</span>
            </div>
            <div className="text-[11px] font-bold text-[#6b4423] mt-0.5">{classConfig.chibiQuote}</div>
          </div>
        )}

        {/* Right HUD Stack — Vertically Centered So Upper & Lower Margins Stay Balanced */}
        {!portraitOnly && (
          <div className="relative z-20 h-full flex flex-col items-end justify-center pl-[95px] pr-10 py-2 pointer-events-none">
            {/* Upper-Right Cartoon Hero Combat Power Block */}
            <div className="w-full max-w-[195px] pointer-events-auto space-y-1 shrink-0 -translate-y-2">
              {/* Semi-Transparent Cartoon Combat Power Card */}
              <div className="flex items-center justify-between gap-1.5 bg-[#fff8ea]/70 backdrop-blur-md rounded-2xl border-2 border-[#5c3618] px-2.5 py-1.5 shadow-[0_3px_0_rgba(74,43,19,0.65)]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-b from-[#6b4423] to-[#3d2312] border-2 border-amber-300 flex items-center justify-center text-amber-200 font-black text-xs shadow-inner shrink-0">
                    {heroRankRoman}
                  </div>
                  <span className="text-[15px] font-black text-[#2b180c] tracking-wide whitespace-nowrap shrink-0">
                    {classConfig.name}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[9px] font-extrabold text-[#7c4d25] leading-none">
                      战斗力
                    </div>
                    <div className="text-base font-black text-[#2b180c] font-num tabular-nums leading-tight">
                      {heroCombat.combatPower.toLocaleString()}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDeployOrUnlockHero}
                  className={`px-2 py-1 rounded-xl border-2 border-[#3d2312] text-[10px] font-black transition whitespace-nowrap shrink-0 shadow-[0_2px_0_#3d2312] active:translate-y-0.5 cursor-pointer ${
                    isViewingClassActive
                      ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white'
                      : isViewingClassUnlocked
                        ? 'bg-gradient-to-b from-[#38bdf8] to-[#0284c7] text-white'
                        : 'bg-gradient-to-b from-[#a855f7] to-[#7e22ce] text-white'
                  }`}
                >
                  {isViewingClassActive
                    ? '✓ 出阵中'
                    : isViewingClassUnlocked
                      ? '设为出阵'
                      : `💎${classConfig.unlockGems}`}
                </button>
              </div>
            </div>

            {/* Semi-Transparent Cartoon Main Panel WITH Vertical Lower-Left Tabs (装备 / 强化) */}
            <div className="relative w-full max-w-[285px] h-[376px] max-h-[calc(100%-54px)] min-h-0 mt-1.5 pointer-events-auto flex flex-col">
              {/* Vertical 2-Tab Bar Attached to Lower-Left Edge of Main Panel */}
              <div className="absolute right-full -mr-[2px] bottom-4 z-30 flex flex-col items-end gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setActiveTab('EQUIP');
                    setPickingSlotIdx(null);
                    setFocusedAffixIdx(null);
                  }}
                  className={`relative py-2.5 pl-1.5 pr-[3px] rounded-l-xl border-y-2 border-l-2 border-[#5c3618] flex flex-col items-center justify-center gap-0.5 shadow-[0_3px_0_rgba(43,24,12,0.7)] transition-all cursor-pointer ${
                    activeTab === 'EQUIP'
                      ? 'w-[46px] bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] text-[#2b180c]'
                      : 'w-[41px] bg-[#4a2b13] text-amber-100 hover:bg-[#5e381b]'
                  } ${
                    isStage5UpgradeGuide && isViewingActiveHero && activeHeroCanUpgrade && activeTab !== 'EQUIP'
                      ? 'ring-2 ring-amber-300 animate-pulse'
                      : ''
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span className="text-[10px] font-black leading-none whitespace-nowrap">装备</span>
                  {heroCanUpgradeOrBt && (!isStage5UpgradeGuide || isViewingActiveHero) && (
                    <span className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setActiveTab('ENHANCE');
                    setPickingSlotIdx(null);
                    setFocusedAffixIdx(null);
                  }}
                  className={`relative py-2.5 pl-1.5 pr-[3px] rounded-l-xl border-y-2 border-l-2 border-[#5c3618] flex flex-col items-center justify-center gap-0.5 shadow-[0_3px_0_rgba(43,24,12,0.7)] transition-all cursor-pointer ${
                    activeTab === 'ENHANCE'
                      ? 'w-[46px] bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] text-[#2b180c]'
                      : 'w-[41px] bg-[#4a2b13] text-amber-100 hover:bg-[#5e381b]'
                  } ${
                    isStage5UpgradeGuide && anyWeaponCanUpgrade && activeTab !== 'ENHANCE'
                      ? 'ring-2 ring-amber-300 animate-pulse'
                      : ''
                  }`}
                >
                  <Hammer className="w-4 h-4" />
                  <span className="text-[10px] font-black leading-none whitespace-nowrap">强化</span>
                  {anyWeaponCanUpgrade && (
                    <span className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
                  )}
                </button>
              </div>

              {/* Panel Body */}
              <div className="relative flex-1 min-h-0 h-full w-full rounded-2xl bg-[#fff8ea]/70 backdrop-blur-md border-2 border-[#5c3618] shadow-[0_5px_0_rgba(74,43,19,0.5)] p-2 flex flex-col overflow-hidden">
                {/* TAB 1: ROLE EQUIPMENT UI (装备) */}
                {activeTab === 'EQUIP' && (
                  <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-1.5 game-scroll">
                    {/* STATUS Block */}
                    <div className="rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] p-1.5">
                      <div className="flex items-center justify-between border-b border-[#e5cfa9] pb-0.5 mb-1">
                        <span className="text-[10px] font-black tracking-wider text-[#7c4d25] font-num tabular-nums">
                          LV.{heroLevel}/{heroCap}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-center">
                        <div className="rounded-lg bg-[#faeed6] py-1 px-0.5">
                          <div className="text-[8px] font-bold text-[#7c4d25]">攻击</div>
                          <div className="text-[11px] font-black text-[#2b180c] font-num tabular-nums">
                            {heroCombat.atk.toLocaleString()}
                          </div>
                        </div>
                        <div className="rounded-lg bg-[#faeed6] py-1 px-0.5">
                          <div className="text-[8px] font-bold text-[#7c4d25]">防线</div>
                          <div className="text-[11px] font-black text-[#2b180c] font-num tabular-nums">
                            {heroCombat.hp.toLocaleString()}
                          </div>
                        </div>
                        <div className="rounded-lg bg-[#faeed6] py-1 px-0.5">
                          <div className="text-[8px] font-bold text-[#7c4d25]">暴击</div>
                          <div className="text-[11px] font-black text-[#2b180c] font-num tabular-nums">
                            {heroCombat.critPct}%
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SINGLE MERGED UPGRADE / BREAKTHROUGH BUTTON */}
                    <button
                      type="button"
                      onClick={heroAtBtWall ? handleBreakthroughHero : handleUpgradeHero}
                      className={`relative w-full py-1.5 px-2.5 rounded-xl border-2 border-[#3d2312] font-black text-[11px] flex items-center justify-between gap-2 shadow-[0_2px_0_#3d2312] active:translate-y-0.5 transition cursor-pointer ${
                        heroMaxed
                          ? 'bg-[#8d7964] text-amber-100'
                          : heroAtBtWall
                            ? canAffordHeroBt
                              ? 'bg-gradient-to-r from-[#38bdf8] via-[#6366f1] to-[#8b5cf6] text-white animate-pulse'
                              : 'bg-gradient-to-r from-[#6366f1] to-[#4f46e5] text-white'
                            : canAffordHeroUp
                              ? 'bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] text-[#2b180c]'
                              : 'bg-[#6b523e] text-amber-100'
                      }`}
                    >
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {heroMaxed
                            ? `已满级 LV.${MAX_HERO_LEVEL}`
                            : heroAtBtWall
                              ? `极限突破 · ${ROMAN_RANK[heroBt + 1]}阶`
                              : `LV. 升级`}
                        </span>
                      </span>

                      {!heroMaxed && (
                        <span className="text-[11px] font-extrabold flex items-center gap-1 font-num shrink-0">
                          <MaterialIcon
                            tier={heroAtBtWall ? heroBtCost.tier : heroUpCost.tier}
                            size={13}
                          />
                          <span>
                            {save.materials?.[heroAtBtWall ? heroBtCost.tier : heroUpCost.tier] || 0}/
                            {heroAtBtWall ? heroBtCost.amount : heroUpCost.amount}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <ResourceIcon type="coin" size={13} />
                            {heroAtBtWall ? heroBtCost.coins : heroUpCost.coins}
                          </span>
                        </span>
                      )}

                      {heroCanUpgradeOrBt && (!isStage5UpgradeGuide || isViewingActiveHero) && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
                      )}
                    </button>

                    {/* SQUAD Bar + 3 Affix Icons (Tap Icon to Reveal Description!) */}
                    <div className="rounded-xl border-[1.5px] border-[#b78958] bg-[#fffdf7] overflow-hidden">
                      <div className="bg-[#4a2b13] text-amber-100 px-2 py-1 flex items-center justify-center text-[9px] font-black">
                        <span className="text-amber-300 shrink-0">点击词条图标</span>
                      </div>

                      <div className="p-1.5 flex items-center justify-around gap-2">
                        {classConfig.affixes.map((affix, idx) => {
                          const unlocked = heroBt >= affix.unlockBreakthrough;
                          const isFocused = focusedAffixIdx === idx;
                          return (
                            <button
                              key={affix.id}
                              type="button"
                              aria-label={affix.name}
                              onClick={(e) => {
                                soundFX.playClick();
                                if (focusedAffixIdx === idx) {
                                  setFocusedAffixIdx(null);
                                  setAffixTipAnchor(null);
                                  return;
                                }
                                const btnRect = e.currentTarget.getBoundingClientRect();
                                const modalRect = modalRef.current?.getBoundingClientRect();
                                if (modalRect) {
                                  setAffixTipAnchor({
                                    iconCenterX: btnRect.left - modalRect.left + btnRect.width / 2,
                                    iconTop: btnRect.top - modalRect.top,
                                    iconBottom: btnRect.bottom - modalRect.top,
                                    modalWidth: modalRect.width,
                                  });
                                }
                                setFocusedAffixIdx(idx);
                              }}
                              className={`relative w-11 h-11 rounded-xl border-2 flex items-center justify-center transition cursor-pointer active:scale-95 ${
                                isFocused
                                  ? 'ring-2 ring-amber-400 border-[#2b180c] scale-105 shadow-md'
                                  : unlocked
                                    ? 'border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                                    : 'bg-[#e6d5bc] border-[#a88e6d]'
                              }`}
                              style={
                                unlocked
                                  ? {
                                      background: `linear-gradient(155deg, ${affix.color}, #3d2312)`,
                                    }
                                  : undefined
                              }
                            >
                              {renderAffixIcon(affix.id, unlocked)}
                              {!unlocked ? (
                                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#4a2b13] border border-amber-300 flex items-center justify-center">
                                  <Lock className="w-2.5 h-2.5 text-amber-300" />
                                </span>
                              ) : (
                                <span className="absolute -top-1 -right-1 px-1 rounded-full bg-amber-300 border border-[#3d2312] text-[7px] font-black text-[#2b180c] leading-tight">
                                  {idx + 1}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* EQUIP 2x2 4-Slot Weapon Grid */}
                    <div className="rounded-xl border-[1.5px] border-[#b78958] bg-[#fffdf7] p-1.5">
                      <div className="flex items-center justify-between mb-1 px-0.5">
                        <span className="text-[10px] font-black text-[#4a2b13]">
                          EQUIP · 武器 ({loadout.length}/{maxSlotCount})
                        </span>
                        <span className="text-[9px] font-bold text-[#9a6332]">自由混搭</span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {[0, 1, 2, 3].map((slotIdx) => {
                          const isLocked = slotIdx >= maxSlotCount;
                          const weaponId = !isLocked ? loadout[slotIdx] : undefined;
                          const weaponCfg = weaponId ? HEROES[weaponId] : undefined;
                          const wLv = weaponId ? save.heroLevels[weaponId] || 1 : 1;
                          const wBt = weaponId ? save.weaponBreakthroughs?.[weaponId] || 0 : 0;

                          return (
                            <button
                              key={slotIdx}
                              type="button"
                              onClick={() => {
                                soundFX.playClick();
                                if (isLocked) {
                                  setToastMsg(
                                    slotIdx === 2
                                      ? '第3装备槽：通关第4关或任意突破 I 阶解锁'
                                      : '第4装备槽：通关第6关或任意突破 II 阶解锁'
                                  );
                                  return;
                                }
                                setPickingSlotIdx(slotIdx);
                              }}
                              className={`relative h-[56px] rounded-xl border-2 px-1.5 py-1 flex items-center gap-1.5 transition cursor-pointer text-left ${
                                isLocked
                                  ? 'bg-[#e6d5bc] border-[#b99c74] text-[#7c5e3c]'
                                  : weaponCfg
                                    ? 'bg-white border-[#d97706] hover:border-[#b45309] shadow-sm'
                                    : 'bg-[#f8ebd5] border-dashed border-[#b78958] hover:border-[#d97706]'
                              }`}
                            >
                              <span className="absolute top-0.5 right-1 px-1 rounded bg-[#f5e3c3] text-[7px] font-black text-[#7c4d25]">
                                0{slotIdx + 1}
                              </span>
                              {isLocked ? (
                                <div className="w-full flex flex-col items-center justify-center text-center">
                                  <LockBadgeIcon size={15} />
                                  <span className="text-[8px] font-black text-[#6b4423] mt-0.5">
                                    {slotIdx === 2 ? '4关/破I' : '6关/破II'}
                                  </span>
                                </div>
                              ) : weaponCfg ? (
                                <>
                                  <div className="w-8 h-8 rounded-lg bg-[#3d2312] border border-amber-300/60 flex items-center justify-center shrink-0">
                                    <HeroAvatar heroId={weaponCfg.id} size={24} />
                                  </div>
                                  <div className="min-w-0 flex-1 pr-2">
                                    <div className="text-[10px] font-black text-[#2b180c] truncate leading-tight">
                                      {weaponCfg.name}
                                    </div>
                                    <div className="text-[8px] font-extrabold text-[#c2410c] font-num leading-tight mt-0.5">
                                      Lv.{wLv}
                                      {wBt > 0 ? `·破${wBt}` : ''}
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <div className="w-full text-center text-[10px] font-black text-[#7c4d25]">
                                  + 装配
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: EQUIPMENT ENHANCE UI (强化) */}
                {activeTab === 'ENHANCE' && (
                  <div className="flex-1 flex flex-col min-h-0 space-y-1.5">
                    {/* Material Pouch Strip 已移至顶部货币栏，此处不再重复 */}

                    {/* Selected Weapon Upgrade / Breakthrough Card — 浅米色羊皮纸，与面板统一 */}
                    <div className="rounded-xl bg-[#fffdf7] border-2 border-[#b78958] text-[#4a2b13] p-2 space-y-1.5 shrink-0 shadow-sm">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-10 h-10 rounded-xl border-2 ${
                            WEAPON_RARITY_META[selectedWeapon.rarity].border
                          } bg-gradient-to-b ${
                            WEAPON_RARITY_META[selectedWeapon.rarity].glow
                          } flex items-center justify-center shrink-0 relative`}
                        >
                          <HeroAvatar heroId={selectedWeapon.id} size={28} />
                          {selectedBt > 0 && (
                            <span className="absolute -bottom-1 px-1 rounded bg-amber-400 text-[#2b180c] text-[8px] font-black">
                              破{selectedBt}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-black truncate">{selectedWeapon.name}</span>
                            <span
                              className={`px-1 py-0 rounded text-[7px] font-black ${
                                WEAPON_RARITY_META[selectedWeapon.rarity].badgeBg
                              }`}
                            >
                              {WEAPON_RARITY_META[selectedWeapon.rarity].label}
                            </span>
                            {selectedUnlocked && (
                              <span className="ml-auto text-[9px] font-black text-[#b45309] font-num">
                                Lv.{selectedLevel}/{selectedCap}
                              </span>
                            )}
                          </div>
                          <div className="text-[9px] text-[#7c4d25] mt-0.5 flex items-center gap-1.5 font-num">
                            <span>
                              伤害 <b className="text-rose-600">{currentDamage}</b>
                              {!isMaxedOut && <b className="text-emerald-600"> → {nextDamage}</b>}
                            </span>
                            <span className="text-[#9a6332]">破{selectedBt}/3</span>
                          </div>
                        </div>
                      </div>

                      {!selectedUnlocked ? (
                        <div className="rounded-lg bg-[#faeed6] border border-[#dfc39b] px-2 py-1 text-[9px] font-bold text-[#7c4d25] text-center">
                          解锁：{selectedWeapon.unlockNote}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          {isMaxedOut ? (
                            <div className="flex-1 py-1.5 rounded-lg bg-[#faeed6] border border-[#dfc39b] text-center text-[10px] font-black text-[#9a6332]">
                              已满级 Lv.{MAX_WEAPON_LEVEL}
                            </div>
                          ) : isAtBreakthroughWall ? (
                            <button
                              type="button"
                              onClick={handleBreakthroughWeapon}
                              className={`relative flex-1 py-1.5 px-2 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                                canAffordBreakthrough
                                  ? 'bg-gradient-to-b from-amber-300 to-orange-500 text-[#2b180c] border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                                  : 'bg-[#e6d5bc] text-[#7c5e3c] border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                              }`}
                            >
                              <span>突破{selectedBt + 1}阶</span>
                              <span className="inline-flex items-center gap-0.5 text-[11px]">
                                <MaterialIcon tier={btCost.tier} size={13} />
                                {btCost.amount}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-num">
                                <ResourceIcon type="coin" size={13} />
                                {btCost.coins}
                              </span>
                              {canAffordBreakthrough && (
                                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
                              )}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleUpgradeWeapon}
                              className={`relative flex-1 py-1.5 px-2 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                                isForceUpgradeTutorial
                                  ? 'bg-gradient-to-b from-emerald-400 to-green-500 text-slate-950 animate-pulse ring-2 ring-white border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                                  : canAffordUpgrade
                                    ? 'bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] text-[#2b180c] border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                                    : 'bg-[#e6d5bc] text-[#7c5e3c] border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                              }`}
                            >
                              <span>{isForceUpgradeTutorial ? '点击强化！' : '强化'}</span>
                              <span className="inline-flex items-center gap-0.5 font-num text-[11px]">
                                <MaterialIcon tier={upgradeCost.tier} size={13} />
                                {save.materials?.[upgradeCost.tier] || 0}/{upgradeCost.amount}
                              </span>
                              <span className="inline-flex items-center gap-0.5 font-num text-[11px]">
                                <ResourceIcon type="coin" size={13} />
                                {upgradeCost.coins}
                              </span>
                              {canAffordUpgrade && (
                                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white pointer-events-none" />
                              )}
                              {isForceUpgradeTutorial && (
                                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 z-50 flex flex-col items-center animate-bounce">
                                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[10px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                                    点击这里强化武器！
                                  </span>
                                  <ArrowDown className="w-5 h-5 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] stroke-[3]" />
                                </span>
                              )}
                            </button>
                          )}

                          {!isForceUpgradeTutorial && (
                            <button
                              type="button"
                              onClick={() => {
                                const eqIdx = loadout.indexOf(selectedWeapon.id);
                                if (eqIdx >= 0) {
                                  handleUnequipSlot(eqIdx);
                                } else {
                                  const nextSlot =
                                    loadout.length < maxSlotCount
                                      ? loadout.length
                                      : Math.min(1, maxSlotCount - 1);
                                  handleEquipWeaponToSlot(selectedWeapon.id, nextSlot);
                                }
                              }}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-black whitespace-nowrap shrink-0 cursor-pointer border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312] ${
                                loadout.includes(selectedWeapon.id)
                                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              }`}
                            >
                              {loadout.includes(selectedWeapon.id) ? '卸下' : '装备'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Weapon Filter Chips */}
                    <div className="flex items-center gap-1 shrink-0">
                      {(['all', 'owned', 'equipped'] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            setWeaponFilter(f);
                          }}
                          className={`flex-1 py-1 rounded-lg text-[9px] font-black transition cursor-pointer whitespace-nowrap border ${
                            weaponFilter === f
                              ? 'bg-[#4a2b13] border-[#4a2b13] text-amber-200'
                              : 'bg-[#fffdf7] border-[#cfa97c] text-[#6b4423] hover:bg-amber-50'
                          }`}
                        >
                          {f === 'all' ? `全部 (${EQUIPPABLE_WEAPON_ORDER.length})` : f === 'owned' ? '已拥有' : '已装备'}
                        </button>
                      ))}
                    </div>

                    {/* Scrollable All-Weapons Grid — 米白背板 rounded-xl border-[1.5px] border-[#b78958] bg-[#fffdf7] p-1.5 */}
                    <div className="flex-1 min-h-0 overflow-hidden rounded-xl border-[1.5px] border-[#b78958] bg-[#fffdf7] p-1.5">
                      <div className="h-full overflow-y-auto pr-0.5 game-scroll">
                      {filteredWeapons.length === 0 ? (
                        <div className="h-full min-h-[110px] flex items-center justify-center text-center px-3 text-[11px] font-bold text-[#7c4d25]">
                          {weaponFilter === 'equipped'
                            ? '暂未装备额外武器，请在左侧装备栏装配已解锁武器'
                            : '暂未解锁额外武器，推进关卡或开启宝箱即可解锁'}
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 gap-1">
                          {filteredWeapons.map((w) => {
                            const unlocked = (save.unlockedHeroes || []).includes(w.id);
                            const lv = save.heroLevels[w.id] || 1;
                            const bt = save.weaponBreakthroughs?.[w.id] || 0;
                            const slotIdx = loadout.indexOf(w.id);
                            const isSelected = selectedWeapon.id === w.id;
                            const meta = WEAPON_RARITY_META[w.rarity];
                            const weaponCanUp = canWeaponUpgradeOrBreakthrough(save, w.id);

                            return (
                              <button
                                key={w.id}
                                type="button"
                                onClick={() => {
                                  soundFX.playClick();
                                  setSelectedWeaponId(w.id);
                                }}
                                className={`relative rounded-xl p-1 border-2 flex flex-col items-center transition cursor-pointer ${
                                  isSelected
                                    ? 'bg-amber-100 border-[#d97706] ring-1 ring-amber-400'
                                    : unlocked
                                      ? `bg-white ${meta.border} hover:bg-amber-50`
                                      : 'bg-[#e6d5bc] border-[#b99c74]'
                                }`}
                              >
                                {slotIdx >= 0 && (
                                  <span className="absolute top-0.5 left-0.5 px-1 rounded bg-emerald-600 text-white text-[7px] font-black">
                                    {slotIdx + 1}
                                  </span>
                                )}
                                <span
                                  className={`absolute top-0.5 right-0.5 px-1 rounded text-[7px] font-black ${meta.badgeBg}`}
                                >
                                  {meta.label}
                                </span>
                                {weaponCanUp && (
                                  <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-red-500 border border-white pointer-events-none" />
                                )}
                                <div className="mt-2.5">
                                  <HeroAvatar heroId={w.id} size={26} />
                                </div>
                                <div className="text-[9px] font-black text-[#2b180c] truncate max-w-full mt-0.5">
                                  {w.name}
                                </div>
                                <div className="text-[8px] font-extrabold text-[#7c4d25] font-num">
                                  {unlocked ? `Lv.${lv}${bt > 0 ? `·破${bt}` : ''}` : '未解锁'}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Weapon Equip / Swap Drawer when clicking any slot in EQUIP 2x2 grid */}
      {pickingSlotIdx !== null && (
        <div
          onClick={() => setPickingSlotIdx(null)}
          className="absolute inset-0 z-[70] bg-[#2b180c]/65 backdrop-blur-[2px] flex items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[410px] max-h-[72%] rounded-2xl bg-[#fff8ea] border-[2.5px] border-[#4a2b13] shadow-[0_12px_30px_rgba(0,0,0,0.5)] p-3 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#dfc39b]">
              <div>
                <h4 className="text-sm font-black text-[#2b180c]">
                  装配 0{pickingSlotIdx + 1} 号位武器
                </h4>
              </div>
              <div className="flex items-center gap-1.5">
                {loadout[pickingSlotIdx] && (
                  <button
                    type="button"
                    onClick={() => handleUnequipSlot(pickingSlotIdx)}
                    className="px-2.5 py-1 rounded-lg bg-rose-100 border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312] text-rose-700 text-[10px] font-black cursor-pointer active:translate-y-0.5 active:shadow-none"
                  >
                    卸下当前
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPickingSlotIdx(null)}
                  className="w-7 h-7 rounded-lg bg-[#faeed6] border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312] text-[#4a2b13] flex items-center justify-center cursor-pointer active:translate-y-0.5 active:shadow-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pt-2 grid grid-cols-3 gap-2 game-scroll">
              {(() => {
                const ownedExtraWeapons = EQUIPPABLE_WEAPON_ORDER.filter((id) =>
                  (save.unlockedHeroes || []).includes(id)
                );
                if (ownedExtraWeapons.length === 0) {
                  return (
                    <div className="col-span-3 py-8 text-center text-xs font-bold text-[#7c4d25]">
                      暂无可装配的额外武器，推进关卡或开启宝箱即可解锁更多武器！
                    </div>
                  );
                }
                return ownedExtraWeapons.map((id) => {
                const w = HEROES[id];
                const lv = save.heroLevels[id] || 1;
                const bt = save.weaponBreakthroughs?.[id] || 0;
                const curSlot = loadout.indexOf(id);
                const meta = WEAPON_RARITY_META[w.rarity];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleEquipWeaponToSlot(id, pickingSlotIdx)}
                    className={`relative rounded-xl p-2 border-2 flex flex-col items-center transition cursor-pointer ${
                      curSlot === pickingSlotIdx
                        ? 'bg-amber-100 border-[#d97706] ring-1 ring-amber-400'
                        : `bg-white ${meta.border} hover:bg-amber-50`
                    }`}
                  >
                    {curSlot >= 0 && (
                      <span className="absolute top-1 left-1 px-1 rounded bg-emerald-600 text-white text-[8px] font-black whitespace-nowrap">
                        已装配 {curSlot + 1}号
                      </span>
                    )}
                    <span
                      className={`absolute top-1 right-1 px-1 rounded text-[7px] font-black ${meta.badgeBg}`}
                    >
                      {meta.label}
                    </span>
                    <div className="mt-3">
                      <HeroAvatar heroId={id} size={34} />
                    </div>
                    <div className="text-[11px] font-black text-[#2b180c] truncate max-w-full mt-1">
                      {w.name}
                    </div>
                    <div className="text-[9px] font-bold text-[#7c4d25] font-num">
                      Lv.{lv}
                      {bt > 0 ? ` · 破${bt}` : ''}
                    </div>
                    </button>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
