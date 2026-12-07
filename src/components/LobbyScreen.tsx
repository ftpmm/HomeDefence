import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  Cloud,
  CloudDownload,
  CloudUpload,
  Gift,
  HelpCircle,
  Info,
  Loader2,
  Lock,
  Music,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Swords,
  Trophy,
  Video,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ADS_ENABLED,
  BATTLE_STAMINA_COST,
  CHECK_IN_REWARDS,
  COIN_PACKS,
  DAILY_SHOP_ITEMS,
  DIAMOND_PACKS,
  GAME_IMAGES,
  HEROES,
  HERO_ORDER,
  MAPS,
  NPCS,
  NPC_MAX_LEVEL,
  STAGES,
  STAMINA_REGEN_MINUTES,
  getNpcShardsRequired,
  getTutorialUiFlags,
  getWeaponShardsRequired,
  getWeaponUpgradeCoins,
} from '../data/gameData';
import {
  CoinPack,
  DailyShopItem,
  DiamondPack,
  HeroId,
  LobbyTab,
  NpcId,
  NpcSurpriseBonus,
  PlayerSaveData,
  UnlockableFeatureId,
  WeaponRarity,
} from '../types/game';
import { soundFX } from '../utils/sound';
import {
  CloudSaveMeta,
  downloadSaveFromCloud,
  formatCloudSyncTime,
  getCloudSaveMeta,
  normalizeCloudSaveData,
  uploadSaveToCloud,
} from '../utils/cloudSave';
import {
  calculateAccumulatedIdleRewards,
  rollWeaponShardDistribution,
} from '../utils/idleSystem';
import {
  getCachedRewardRibbonHeaderUrl,
  loadRewardRibbonHeaderUrl,
  preloadAndDecodeImage,
  preloadNpcIcons,
} from '../utils/spriteLoader';
import { getStaminaRegenStatus, spendBattleStamina } from '../utils/staminaSystem';
import { AdModal } from './AdModal';
import { ChestIcon, HeroAvatar, LockBadgeIcon, ResourceIcon, ShardIcon } from './HeroAvatar';
import { IdleCampView } from './IdleCampView';
import { NpcAvatar } from './NpcAvatar';
import {
  ShopChestGraphic,
  ShopPackCoinGraphic,
  ShopPackGemGraphic,
  ShopSunsetBanner,
  UpgradeWorkshopBanner,
} from './ShopVisuals';

interface LobbyScreenProps {
  save: PlayerSaveData;
  forcedTab?: LobbyTab;
  onUpdateSave: (updater: (prev: PlayerSaveData) => PlayerSaveData) => void;
  onStartBattle: (mode: 'normal' | 'dungeon') => void;
  onLaunchTutorialStage?: (stageNum: number) => void;
}

interface RewardShowcaseItem {
  type: 'coin' | 'gem' | 'meat' | 'ticket' | 'hero';
  label: string;
  amountText: string;
  heroId?: HeroId;
}

interface RewardShowcaseState {
  title: string;
  subtitle: string;
  chestTier?: 'wood' | 'gold' | 'diamond';
  giverNpcId?: NpcId;
  items: RewardShowcaseItem[];
  onClose?: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  save,
  forcedTab,
  onUpdateSave,
  onStartBattle,
  onLaunchTutorialStage,
}) => {
  const uiFlags = getTutorialUiFlags(save.tutorialStep);
  const [activePopup, setActivePopup] = useState<'NONE' | 'UPGRADE' | 'SHOP'>(() => {
    if (forcedTab === 'UPGRADE' || forcedTab === 'SHOP') return forcedTab;
    return 'NONE';
  });
  const [isHomelandCutscene, setIsHomelandCutscene] = useState(false);
  const [modal, setModal] = useState<
    | 'NONE'
    | 'SETTINGS'
    | 'CODEX'
    | 'CHECKIN'
    | 'CHAPTER_INFO'
    | 'PROFILE'
    | 'SHOP_HELP'
    | 'WEAPON_HELP'
  >('NONE');
  const [selectedHeroInspect, setSelectedHeroInspect] = useState<HeroId | null>(null);
  const [pendingAdAction, setPendingAdAction] = useState<{
    title: string;
    rewardText: string;
    onClaim: () => void;
  } | null>(null);
  const [pendingDiamondPack, setPendingDiamondPack] = useState<DiamondPack | null>(null);
  const [rewardShowcase, setRewardShowcase] = useState<RewardShowcaseState | null>(null);
  const [rewardHeaderUrl, setRewardHeaderUrl] = useState<string | null>(() =>
    getCachedRewardRibbonHeaderUrl()
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!rewardHeaderUrl) {
      void loadRewardRibbonHeaderUrl().then((url) => {
        if (url) setRewardHeaderUrl(url);
      });
    }
  }, [rewardHeaderUrl]);
  const [cloudBusy, setCloudBusy] = useState<'upload' | 'download' | null>(null);
  const [cloudMeta, setCloudMeta] = useState<CloudSaveMeta | null>(null);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const [staminaNowMs, setStaminaNowMs] = useState<number>(() => Date.now());
  const [showStaminaPopover, setShowStaminaPopover] = useState(false);
  const [showShopGuideHint, setShowShopGuideHint] = useState(false);
  const staminaPillRef = React.useRef<HTMLDivElement | null>(null);

  const unlockedFeatureSet = new Set(save.unlockedFeatures || []);
  const isTutorialDone = save.tutorialStep === 'DONE';
  const hasShopUnlocked = isTutorialDone && unlockedFeatureSet.has('shop');
  const hasCheckinUnlocked = isTutorialDone && unlockedFeatureSet.has('checkin');
  const hasRosterUnlocked = isTutorialDone && unlockedFeatureSet.has('roster');
  const hasCodexUnlocked = isTutorialDone && unlockedFeatureSet.has('codex');

  const currentStage =
    STAGES.find((s) => s.globalStage === save.selectedStage) || STAGES[0];
  const mapCfg = MAPS.find((m) => m.id === currentStage.mapId) || MAPS[0];

  useEffect(() => {
    if (forcedTab) {
      setActivePopup(
        forcedTab === 'UPGRADE' || forcedTab === 'SHOP' ? forcedTab : 'NONE'
      );
    }
  }, [forcedTab]);

  useEffect(() => {
    if (
      save.tutorialStep === 'HOMELAND_1' ||
      save.tutorialStep === 'HOMELAND_2' ||
      save.tutorialStep === 'HOMELAND_3_ENCOURAGE'
    ) {
      setActivePopup('NONE');
    }
  }, [save.tutorialStep]);

  useEffect(() => {
    preloadAndDecodeImage(GAME_IMAGES.campWorldMap);
    void preloadNpcIcons();
    MAPS.forEach((m) => {
      preloadAndDecodeImage(m.lobbyBg);
      preloadAndDecodeImage(m.battleBg);
    });
  }, []);

  useEffect(() => {
    if (save.stamina >= save.maxStamina) return;
    setStaminaNowMs(Date.now());
    const id = window.setInterval(() => setStaminaNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [save.stamina, save.maxStamina]);

  useEffect(() => {
    if (!showStaminaPopover) return;
    const handleOutside = (e: PointerEvent) => {
      if (staminaPillRef.current && !staminaPillRef.current.contains(e.target as Node)) {
        setShowStaminaPopover(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [showStaminaPopover]);

  const staminaRegenStatus = getStaminaRegenStatus(save, staminaNowMs);

  useEffect(() => {
    if (modal !== 'SETTINGS') return;
    let cancelled = false;
    getCloudSaveMeta().then((res) => {
      if (cancelled) return;
      if (res.ok && res.data) {
        setCloudMeta(res.data);
        setCloudNotice(null);
      } else if (res.notConfigured) {
        setCloudNotice('接口已预留，微信小游戏端已接入微信云开发');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [modal]);

  const mapStages = STAGES.filter((s) => s.mapId === mapCfg.id);
  const mapClearedCount = mapStages.filter((s) =>
    save.clearedStages.includes(s.globalStage)
  ).length;
  const mapProgressPct = Math.round((mapClearedCount / 5) * 100);

  const todayKey = new Date().toISOString().slice(0, 10);
  const canCheckIn = save.lastCheckInDate !== todayKey;
  const dailyBought = save.dailyDate === todayKey ? save.dailyShopBought : {};
  const shopLevel = save.shopLevel || 1;
  const shopExp = save.shopExp || 0;
  const shopExpMax = shopLevel * 400;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const handleSelectStage = (globalStage: number) => {
    if (globalStage > save.maxUnlockedStage) {
      soundFX.playDamage();
      showToast(`请先通关第 ${globalStage - 1} 关解锁`);
      return;
    }
    soundFX.playClick();
    onUpdateSave((prev) => ({ ...prev, selectedStage: globalStage }));
  };

  const handleCheckIn = () => {
    if (!canCheckIn) {
      showToast('今日已完成签到');
      return;
    }
    const rewardIdx = save.checkInCount % CHECK_IN_REWARDS.length;
    const reward = CHECK_IN_REWARDS[rewardIdx];
    soundFX.playChestUnlock();
    onUpdateSave((prev) => ({
      ...prev,
      checkInCount: prev.checkInCount + 1,
      lastCheckInDate: todayKey,
      coins: reward.type === 'coins' ? prev.coins + reward.amount : prev.coins,
      gems: reward.type === 'gems' ? prev.gems + reward.amount : prev.gems,
      stamina:
        reward.type === 'stamina'
          ? Math.min(prev.maxStamina + 20, prev.stamina + reward.amount)
          : prev.stamina,
      tickets: reward.type === 'tickets' ? prev.tickets + reward.amount : prev.tickets,
    }));
    const iconType: RewardShowcaseItem['type'] =
      reward.type === 'coins'
        ? 'coin'
        : reward.type === 'gems'
          ? 'gem'
          : reward.type === 'stamina'
            ? 'meat'
            : 'ticket';
    const unitLabel =
      reward.type === 'coins'
        ? '金币'
        : reward.type === 'gems'
          ? '钻石'
          : reward.type === 'stamina'
            ? '体力'
            : '入场券';
    setRewardShowcase({
      title: '签到奖励已到账',
      subtitle: `七日签到 · 第 ${reward.day} 天补给`,
      items: [
        {
          type: iconType,
          label: unitLabel,
          amountText: `+${reward.amount}`,
        },
      ],
    });
  };

  // Idle preview calculation kept for reward bundle helpers

  const applyIdleRewardBundle = (
    rewards: { coins: number; gems: number; weaponShards: number; stamina: number; tickets: number },
    title: string,
    subtitle: string,
    extraUpdate?: (prev: PlayerSaveData) => Partial<PlayerSaveData>
  ) => {
    const shardDist = rollWeaponShardDistribution(rewards.weaponShards, save.unlockedHeroes);
    soundFX.playChestUnlock();
    onUpdateSave((prev) => {
      const nextShards: Partial<Record<HeroId, number>> = { ...(prev.weaponShards || {}) };
      (Object.keys(shardDist) as HeroId[]).forEach((hid) => {
        nextShards[hid] = (nextShards[hid] || 0) + (shardDist[hid] || 0);
      });
      return {
        ...prev,
        coins: prev.coins + rewards.coins,
        gems: prev.gems + rewards.gems,
        stamina: Math.min(prev.maxStamina + 50, prev.stamina + rewards.stamina),
        tickets: prev.tickets + rewards.tickets,
        weaponShards: nextShards,
        ...(extraUpdate ? extraUpdate(prev) : {}),
      };
    });

    const items: RewardShowcaseItem[] = [];
    if (rewards.coins > 0) items.push({ type: 'coin', label: '金币', amountText: `+${rewards.coins}` });
    if (rewards.gems > 0) items.push({ type: 'gem', label: '钻石', amountText: `+${rewards.gems}` });
    (Object.keys(shardDist) as HeroId[]).forEach((hid) => {
      const amt = shardDist[hid] || 0;
      if (amt > 0) {
        items.push({
          type: 'hero',
          heroId: hid,
          label: `${HEROES[hid].name}碎片`,
          amountText: `+${amt}`,
        });
      }
    });
    if (rewards.stamina > 0) items.push({ type: 'meat', label: '体力', amountText: `+${rewards.stamina}` });
    if (rewards.tickets > 0) items.push({ type: 'ticket', label: '试炼券', amountText: `+${rewards.tickets}` });

    setRewardShowcase({
      title,
      subtitle,
      items,
    });
  };

  const handleClaimIdle = () => {
    const now = Date.now();
    const summary = calculateAccumulatedIdleRewards(save, now);
    const { rewards } = summary;
    const activeCount = (save.unlockedNpcs || []).length;
    const totalRes =
      rewards.coins + rewards.gems + rewards.weaponShards + rewards.stamina + rewards.tickets;
    if (activeCount === 0) {
      soundFX.playDamage();
      showToast('营地暂无获救伙伴，请先前往关卡营救！');
      return;
    }
    if (totalRes <= 0) {
      soundFX.playClick();
      showToast('家园积累时间较短，暂未产出整份资源');
      return;
    }
    applyIdleRewardBundle(
      rewards,
      '家园收益已到账',
      `已有 ${activeCount} 名城镇伙伴自动产出`,
      () => ({ idleLastClaimAt: now })
    );
  };

  const handleClaimSurpriseBonus = (npcId: NpcId, bonus: NpcSurpriseBonus) => {
    soundFX.playChestUnlock();
    onUpdateSave((prev) => {
      const prevBought = prev.dailyDate === todayKey ? prev.dailyShopBought : {};
      const nextShards: Partial<Record<HeroId, number>> = { ...(prev.weaponShards || {}) };
      if (bonus.type === 'weaponShard' && bonus.heroId) {
        nextShards[bonus.heroId] = (nextShards[bonus.heroId] || 0) + bonus.amount;
      }
      return {
        ...prev,
        dailyDate: todayKey,
        dailyShopBought: {
          ...prevBought,
          town_surprise: (prevBought.town_surprise || 0) + 1,
        },
        coins: bonus.type === 'coins' ? prev.coins + bonus.amount : prev.coins,
        gems: bonus.type === 'gems' ? prev.gems + bonus.amount : prev.gems,
        stamina:
          bonus.type === 'stamina'
            ? Math.min(prev.maxStamina + 50, prev.stamina + bonus.amount)
            : prev.stamina,
        weaponShards: nextShards,
      };
    });
    showToast(`「${NPCS[npcId].name}」带来惊喜：${bonus.label}`);
  };

  const handleCompleteFeatureUnlock = (featureId: UnlockableFeatureId) => {
    onUpdateSave((prev) => ({
      ...prev,
      pendingFeatureUnlocks: (prev.pendingFeatureUnlocks || []).filter((id) => id !== featureId),
      guidedFeature: featureId,
    }));
  };

  const handleCompleteNpcWelcome = (npcId: NpcId) => {
    onUpdateSave((prev) => ({
      ...prev,
      pendingNpcWelcomes: (prev.pendingNpcWelcomes || []).filter((id) => id !== npcId),
    }));
  };

  const handleDismissFeatureGuide = (featureId: UnlockableFeatureId) => {
    if (featureId === 'shop') {
      setShowShopGuideHint(true);
    }
    onUpdateSave((prev) =>
      prev.guidedFeature === featureId ? { ...prev, guidedFeature: null } : prev
    );
  };

  const handleUpgradeNpc = (npcId: NpcId) => {
    const cfg = NPCS[npcId];
    if (!(save.unlockedNpcs || []).includes(npcId)) {
      soundFX.playDamage();
      showToast(`尚未营救「${cfg.name}」`);
      return;
    }
    const lv = save.npcLevels?.[npcId] || 1;
    if (lv >= NPC_MAX_LEVEL) {
      soundFX.playClick();
      showToast(`「${cfg.name}」已达最高等级 Lv.${NPC_MAX_LEVEL}`);
      return;
    }
    const req = getNpcShardsRequired(lv);
    const cur = save.npcShards?.[npcId] || 0;
    if (cur < req) {
      soundFX.playDamage();
      showToast(`碎片不足（需要 ${req} 个「${cfg.name}」碎片，重复营救可获得）`);
      return;
    }
    soundFX.playGateBuff();
    onUpdateSave((prev) => {
      const prevLv = prev.npcLevels?.[npcId] || 1;
      const prevShards = prev.npcShards?.[npcId] || 0;
      const need = getNpcShardsRequired(prevLv);
      if (prevLv >= NPC_MAX_LEVEL || prevShards < need) return prev;
      return {
        ...prev,
        npcLevels: { ...(prev.npcLevels || {}), [npcId]: prevLv + 1 },
        npcShards: { ...(prev.npcShards || {}), [npcId]: prevShards - need },
      };
    });
    showToast(`「${cfg.name}」升至 Lv.${lv + 1}，家园产出效率提升！`);
  };

  const handleUpgradeHero = (heroId: HeroId) => {
    const hero = HEROES[heroId];
    if (!save.unlockedHeroes.includes(heroId)) {
      soundFX.playDamage();
      showToast(`请先解锁武器「${hero.name}」`);
      return;
    }
    const lv = save.heroLevels[heroId] || 1;
    const reqShards = getWeaponShardsRequired(lv);
    const curShards = save.weaponShards?.[heroId] || 0;
    const cost = getWeaponUpgradeCoins(heroId, lv);

    if (curShards < reqShards) {
      soundFX.playDamage();
      showToast(`碎片不足（需要 ${reqShards} 碎片，可通过宝箱或关卡通关获取）`);
      return;
    }
    if (save.coins < cost) {
      soundFX.playDamage();
      showToast(`金币不足，升级需要 ${cost} 金币`);
      return;
    }
    soundFX.playGateBuff();
    onUpdateSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      weaponShards: {
        ...(prev.weaponShards || {}),
        [heroId]: Math.max(0, (prev.weaponShards?.[heroId] || 0) - reqShards),
      },
      heroLevels: {
        ...prev.heroLevels,
        [heroId]: lv + 1,
      },
      tutorialUpgradedInForce:
        prev.tutorialStep === 'FORCE_UPGRADE' ? true : prev.tutorialUpgradedInForce,
    }));
    showToast(`${hero.name} 升至 Lv.${lv + 1}！`);
  };

  const dismissRewardShowcase = () => {
    const cb = rewardShowcase?.onClose;
    setRewardShowcase(null);
    cb?.();
  };

  const handleTriggerTutorialRewardShowcase = (
    phase: 'HOMELAND_1' | 'HOMELAND_2' | 'HOMELAND_3_ENCOURAGE',
    onClosed: () => void
  ) => {
    soundFX.playChestUnlock();
    if (phase === 'HOMELAND_1') {
      onUpdateSave((prev) => {
        const claimed = prev.tutorialRewardClaimedSteps || [];
        const alreadyClaimed = claimed.includes('HOMELAND_1');
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('needle')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'needle'];
        const equipped: HeroId[] = prev.equippedSlots.includes('needle')
          ? prev.equippedSlots
          : [...prev.equippedSlots, 'needle' as HeroId].slice(0, 4);
        return {
          ...prev,
          coins: alreadyClaimed ? prev.coins : prev.coins + 120,
          unlockedHeroes: unlocked,
          equippedSlots: equipped,
          heroLevels: { ...prev.heroLevels, needle: prev.heroLevels.needle || 1 },
          tutorialSubStep: 3,
          tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, 'HOMELAND_1'],
        };
      });
      setRewardShowcase({
        title: '获得家园谢礼',
        subtitle: '阿木递上塔楼珍藏的新子弹与金币',
        giverNpcId: save.unlockedNpcs[0] || 'npc_scout',
        items: [
          {
            type: 'hero',
            heroId: 'needle',
            label: HEROES.needle.name,
            amountText: '新武器上阵',
          },
          { type: 'coin', label: '金币', amountText: '+120' },
        ],
        onClose: onClosed,
      });
      return;
    }

    if (phase === 'HOMELAND_2') {
      onUpdateSave((prev) => {
        const claimed = prev.tutorialRewardClaimedSteps || [];
        const alreadyClaimed = claimed.includes('HOMELAND_2');
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('pea')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'pea'];
        const equipped: HeroId[] = prev.equippedSlots.includes('pea')
          ? prev.equippedSlots
          : [...prev.equippedSlots, 'pea' as HeroId].slice(0, 4);
        return {
          ...prev,
          coins: alreadyClaimed ? prev.coins : prev.coins + 180,
          unlockedHeroes: unlocked,
          equippedSlots: equipped,
          heroLevels: { ...prev.heroLevels, pea: prev.heroLevels.pea || 1 },
          tutorialSubStep: 3,
          tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, 'HOMELAND_2'],
        };
      });
      setRewardShowcase({
        title: '获得风车镇谢礼',
        subtitle: '朵拉送来连发武器与巡逻补给',
        giverNpcId: save.unlockedNpcs[save.unlockedNpcs.length - 1] || 'npc_forager',
        items: [
          {
            type: 'hero',
            heroId: 'pea',
            label: HEROES.pea.name,
            amountText: '新武器上阵',
          },
          { type: 'coin', label: '金币', amountText: '+180' },
        ],
        onClose: onClosed,
      });
      return;
    }

    // HOMELAND_3_ENCOURAGE
    onUpdateSave((prev) => {
      const claimed = prev.tutorialRewardClaimedSteps || [];
      const alreadyClaimed = claimed.includes('HOMELAND_3_ENCOURAGE');
      const trio: HeroId[] = ['bullet', 'needle', 'pea'];
      const unlocked = [...prev.unlockedHeroes];
      const levels = { ...prev.heroLevels };
      const shards = { ...(prev.weaponShards || {}) };
      const equipped = [...prev.equippedSlots];
      trio.forEach((hid) => {
        if (!unlocked.includes(hid)) unlocked.push(hid);
        const lv = levels[hid] || 1;
        levels[hid] = lv;
        const req = getWeaponShardsRequired(lv);
        shards[hid] = Math.max(shards[hid] || 0, req, 6);
        if (!equipped.includes(hid) && equipped.length < 4) {
          equipped.push(hid);
        }
      });
      return {
        ...prev,
        unlockedHeroes: unlocked,
        heroLevels: levels,
        weaponShards: shards,
        equippedSlots: equipped.slice(0, 4),
        coins: Math.max(prev.coins, 260),
        tutorialSubStep: 3,
        tutorialRewardClaimedSteps: alreadyClaimed
          ? claimed
          : [...claimed, 'HOMELAND_3_ENCOURAGE'],
      };
    });
    setRewardShowcase({
      title: '获得工坊支援',
      subtitle: '乡亲们凑齐了三款武器的升级碎片与金币！',
      giverNpcId: save.unlockedNpcs[0] || 'npc_scout',
      items: [
        { type: 'hero', heroId: 'bullet', label: '武器碎片组', amountText: '+6' },
        { type: 'coin', label: '强化金币', amountText: '+260' },
      ],
      onClose: onClosed,
    });
  };

  const handleTutorialHomelandAction = (
    phase: 'HOMELAND_1' | 'HOMELAND_2' | 'HOMELAND_3_ENCOURAGE'
  ) => {
    if (phase === 'HOMELAND_1') {
      onUpdateSave((prev) => {
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('needle')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'needle'];
        const equipped: HeroId[] = prev.equippedSlots.includes('needle')
          ? prev.equippedSlots
          : [...prev.equippedSlots, 'needle' as HeroId].slice(0, 4);
        return {
          ...prev,
          tutorialStep: 'STAGE_2',
          tutorialSubStep: 0,
          selectedStage: 2,
          maxUnlockedStage: Math.max(2, prev.maxUnlockedStage),
          unlockedHeroes: unlocked,
          equippedSlots: equipped,
          heroLevels: { ...prev.heroLevels, needle: prev.heroLevels.needle || 1 },
        };
      });
      if (onLaunchTutorialStage) {
        onLaunchTutorialStage(2);
      } else {
        onStartBattle('normal');
      }
      return;
    }

    if (phase === 'HOMELAND_2') {
      onUpdateSave((prev) => {
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('pea')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'pea'];
        const equipped: HeroId[] = prev.equippedSlots.includes('pea')
          ? prev.equippedSlots
          : [...prev.equippedSlots, 'pea' as HeroId].slice(0, 4);
        return {
          ...prev,
          tutorialStep: 'STAGE_3_LOSS',
          tutorialSubStep: 0,
          selectedStage: 3,
          maxUnlockedStage: Math.max(3, prev.maxUnlockedStage),
          unlockedHeroes: unlocked,
          equippedSlots: equipped,
          heroLevels: { ...prev.heroLevels, pea: prev.heroLevels.pea || 1 },
        };
      });
      if (onLaunchTutorialStage) {
        onLaunchTutorialStage(3);
      } else {
        onStartBattle('normal');
      }
      return;
    }

    // HOMELAND_3_ENCOURAGE -> unlock UPGRADE, guarantee sufficient shards & coins, open UPGRADE popup
    onUpdateSave((prev) => {
      const trio: HeroId[] = ['bullet', 'needle', 'pea'];
      const unlocked = [...prev.unlockedHeroes];
      const levels = { ...prev.heroLevels };
      const shards = { ...(prev.weaponShards || {}) };
      const equipped = [...prev.equippedSlots];
      trio.forEach((hid) => {
        if (!unlocked.includes(hid)) unlocked.push(hid);
        const lv = levels[hid] || 1;
        levels[hid] = lv;
        const req = getWeaponShardsRequired(lv);
        shards[hid] = Math.max(shards[hid] || 0, req, 6);
        if (!equipped.includes(hid) && equipped.length < 4) {
          equipped.push(hid);
        }
      });
      return {
        ...prev,
        unlockedHeroes: unlocked,
        heroLevels: levels,
        weaponShards: shards,
        equippedSlots: equipped.slice(0, 4),
        coins: Math.max(prev.coins, 260),
        selectedStage: 3,
        maxUnlockedStage: Math.max(3, prev.maxUnlockedStage),
        tutorialStep: 'FORCE_UPGRADE',
        tutorialSubStep: 0,
        tutorialUpgradedInForce: false,
      };
    });
    setActivePopup('NONE');
    showToast('「上阵武器」已开放！请点击左上角高亮按钮进入');
  };

  const handleUnlockByShards = (heroId: HeroId) => {
    const hero = HEROES[heroId];
    if (save.unlockedHeroes.includes(heroId)) return;
    const reqShards = getWeaponShardsRequired(1);
    const curShards = save.weaponShards?.[heroId] || 0;
    if (curShards < reqShards) {
      soundFX.playDamage();
      showToast(`需要 ${reqShards} 个碎片才能合成解锁`);
      return;
    }
    soundFX.playChestUnlock();
    onUpdateSave((prev) => {
      if (prev.unlockedHeroes.includes(heroId)) return prev;
      return {
        ...prev,
        unlockedHeroes: [...prev.unlockedHeroes, heroId],
        heroLevels: { ...prev.heroLevels, [heroId]: prev.heroLevels[heroId] || 1 },
        weaponShards: {
          ...(prev.weaponShards || {}),
          [heroId]: Math.max(0, (prev.weaponShards?.[heroId] || 0) - reqShards),
        },
      };
    });
    showToast(`恭喜解锁新武器「${hero.name}」！`);
  };

  const handleEquipToSlot = (heroId: HeroId, targetIdx: number) => {
    if (!save.unlockedHeroes.includes(heroId)) return;
    const hero = HEROES[heroId];
    if (targetIdx === 0 && !hero.canStarter) {
      soundFX.playDamage();
      showToast(`「${hero.name}」为辅助/技能型武器，不可作为首发，请配置到 2~4 号位！`);
      return;
    }
    const currentSlots = save.equippedSlots;
    const currentExistingIdx = currentSlots.indexOf(heroId);
    if (
      currentExistingIdx === 0 &&
      targetIdx > 0 &&
      currentSlots[targetIdx] &&
      !HEROES[currentSlots[targetIdx]].canStarter
    ) {
      soundFX.playDamage();
      showToast(
        `「${HEROES[currentSlots[targetIdx]].name}」不可作为首发武器，无法与 1 号首发位互换！`
      );
      return;
    }
    if (currentExistingIdx === targetIdx) return;

    soundFX.playClick();
    onUpdateSave((prev) => {
      const next = [...prev.equippedSlots];
      const existingIdx = next.indexOf(heroId);
      if (existingIdx === targetIdx) return prev;
      if (targetIdx === 0 && !HEROES[heroId].canStarter) return prev;
      if (existingIdx !== -1) {
        if (targetIdx < next.length) {
          const temp = next[targetIdx];
          if (existingIdx === 0 && temp && !HEROES[temp].canStarter) return prev;
          next[targetIdx] = heroId;
          next[existingIdx] = temp;
        }
      } else if (targetIdx < next.length) {
        next[targetIdx] = heroId;
      } else if (next.length < 4) {
        next.push(heroId);
      } else {
        next[targetIdx] = heroId;
      }
      return { ...prev, equippedSlots: next.slice(0, 4) };
    });
    showToast(
      `已将「${hero.name}」配置到 ${targetIdx + 1} 号位${targetIdx === 0 ? '（首发）' : ''}`
    );
  };

  const applyShopReward = (item: DailyShopItem) => {
    const pickedHero: HeroId =
      save.unlockedHeroes[Math.floor(Math.random() * save.unlockedHeroes.length)] || 'bullet';
    const alreadyHasCaishen = save.unlockedHeroes.includes('caishen');
    const alreadyHasIcetea = save.unlockedHeroes.includes('icetea');

    onUpdateSave((prev) => {
      const prevBought = prev.dailyDate === todayKey ? prev.dailyShopBought : {};
      const nextBought = {
        ...prevBought,
        [item.id]: (prevBought[item.id] || 0) + 1,
      };
      const next: PlayerSaveData = {
        ...prev,
        dailyDate: todayKey,
        dailyShopBought: nextBought,
      };
      if (item.currency === 'coins') next.coins -= item.price;
      if (item.currency === 'gems') next.gems -= item.price;

      if (item.rewardType === 'coins') {
        next.coins += item.rewardAmount;
      } else if (item.rewardType === 'gems') {
        next.gems += item.rewardAmount;
      } else if (item.rewardType === 'stamina') {
        next.stamina = Math.min(next.maxStamina + 30, next.stamina + item.rewardAmount);
      } else if (item.rewardType === 'tickets') {
        next.tickets += item.rewardAmount;
      } else if (item.rewardType === 'hero_upgrade') {
        next.heroLevels = {
          ...next.heroLevels,
          [pickedHero]: (next.heroLevels[pickedHero] || 1) + 1,
        };
      } else if (item.rewardType === 'icetea_hero') {
        if (!next.unlockedHeroes.includes('icetea')) {
          next.unlockedHeroes = [...next.unlockedHeroes, 'icetea'];
          next.heroLevels = { ...next.heroLevels, icetea: 1 };
        } else {
          next.weaponShards = {
            ...(next.weaponShards || {}),
            icetea: (next.weaponShards?.icetea || 0) + 20,
          };
        }
      } else if (item.rewardType === 'caishen_hero') {
        if (!next.unlockedHeroes.includes('caishen')) {
          next.unlockedHeroes = [...next.unlockedHeroes, 'caishen'];
          next.heroLevels = { ...next.heroLevels, caishen: 1 };
        } else {
          next.weaponShards = {
            ...(next.weaponShards || {}),
            caishen: (next.weaponShards?.caishen || 0) + 20,
          };
        }
      }
      return next;
    });

    const showcaseItems: RewardShowcaseItem[] =
      item.rewardType === 'icetea_hero'
        ? [
            {
              type: 'hero',
              heroId: 'icetea',
              label: HEROES.icetea.name,
              amountText: alreadyHasIcetea ? '碎片 +20' : '新武器解锁',
            },
          ]
        : item.rewardType === 'caishen_hero'
        ? [
            {
              type: 'hero',
              heroId: 'caishen',
              label: HEROES.caishen.name,
              amountText: alreadyHasCaishen ? '碎片 +20' : '新武器解锁',
            },
          ]
        : item.rewardType === 'hero_upgrade'
          ? [
              {
                type: 'hero',
                heroId: pickedHero,
                label: HEROES[pickedHero].name,
                amountText: '等级 +1',
              },
            ]
          : [
              {
                type:
                  item.rewardType === 'coins'
                    ? 'coin'
                    : item.rewardType === 'gems'
                      ? 'gem'
                      : item.rewardType === 'stamina'
                        ? 'meat'
                        : 'ticket',
                label:
                  item.rewardType === 'coins'
                    ? '金币'
                    : item.rewardType === 'gems'
                      ? '钻石'
                      : item.rewardType === 'stamina'
                        ? '体力'
                        : '入场券',
                amountText: `+${item.rewardAmount}`,
              },
            ];

    setRewardShowcase({
      title: '恭喜获得补给',
      subtitle: item.title,
      items: showcaseItems,
    });
  };

  const openAdShopItem = (item: DailyShopItem) => {
    if (!ADS_ENABLED) {
      showToast('广告功能暂未开放');
      return;
    }
    setPendingAdAction({
      title: item.title,
      rewardText: item.subtitle,
      onClaim: () => applyShopReward(item),
    });
  };

  const handleBuyDailyItem = (item: DailyShopItem) => {
    setShowShopGuideHint(false);
    const bought = dailyBought[item.id] || 0;
    if (bought >= item.dailyLimit) {
      soundFX.playDamage();
      showToast('今日限购次数已用完');
      return;
    }
    if (item.currency === 'ad') {
      if (!ADS_ENABLED) return;
      soundFX.playClick();
      openAdShopItem(item);
      return;
    }
    if (item.currency === 'coins' && save.coins < item.price) {
      soundFX.playDamage();
      showToast(`金币不足（需要 ${item.price}）`);
      return;
    }
    if (item.currency === 'gems' && save.gems < item.price) {
      soundFX.playDamage();
      showToast(
        ADS_ENABLED
          ? `钻石不足（需要 ${item.price}，可看广告免费领）`
          : `钻石不足（需要 ${item.price}）`
      );
      return;
    }
    soundFX.playChestUnlock();
    applyShopReward(item);
  };

  const executeOpenChest = (variant: 'normal' | 'epic', viaAd: boolean) => {
    const gemCost = variant === 'normal' ? 100 : 300;
    const expGain = variant === 'normal' ? 100 : 300;
    const adKey = variant === 'normal' ? 'chest_normal_ad' : 'chest_epic_ad';
    const coinBonus =
      variant === 'normal' ? 220 + shopLevel * 40 : 520 + shopLevel * 80;
    const ticketBonus = variant === 'normal' ? 1 : 3;

    const lockedPool = HERO_ORDER.filter((id) => !save.unlockedHeroes.includes(id));
    const lockedBluePurplePool = lockedPool.filter(
      (id) => HEROES[id].rarity === 'uncommon' || HEROES[id].rarity === 'epic'
    );
    const lockedRarePool = lockedPool.filter((id) => HEROES[id].rarity === 'rare');
    const lockedMythicPool = lockedPool.filter((id) => HEROES[id].rarity === 'mythic');

    let unlockedWeapon: HeroId | null = null;
    if (variant === 'normal' && Math.random() < 0.35) {
      const normalDropPool =
        lockedBluePurplePool.length > 0 ? lockedBluePurplePool : lockedRarePool;
      if (normalDropPool.length > 0) {
        unlockedWeapon =
          normalDropPool[Math.floor(Math.random() * normalDropPool.length)];
      }
    } else if (variant === 'epic' && lockedPool.length > 0) {
      const wantMythic = lockedMythicPool.length > 0 && Math.random() < 0.35;
      const pool = wantMythic
        ? lockedMythicPool
        : lockedRarePool.length > 0
          ? lockedRarePool
          : lockedBluePurplePool.length > 0
            ? lockedBluePurplePool
            : lockedPool;
      if (Math.random() < 0.65) {
        unlockedWeapon = pool[Math.floor(Math.random() * pool.length)];
      }
    }

    const shardPool = save.unlockedHeroes.length > 0 ? save.unlockedHeroes : (['bullet'] as HeroId[]);
    const shardPick1 = shardPool[Math.floor(Math.random() * shardPool.length)];
    const shardAmt1 = variant === 'epic' ? 12 + Math.floor(Math.random() * 8) : 5 + Math.floor(Math.random() * 5);
    const shardPick2Pool = HERO_ORDER.filter((id) =>
      variant === 'epic' ? HEROES[id].rarity !== 'common' : HEROES[id].rarity !== 'mythic'
    );
    const shardPick2 =
      unlockedWeapon ||
      shardPick2Pool[Math.floor(Math.random() * shardPick2Pool.length)] ||
      'wukong';
    const shardAmt2 = variant === 'epic' ? 8 + Math.floor(Math.random() * 6) : 3 + Math.floor(Math.random() * 4);

    onUpdateSave((prev) => {
      const prevLv = prev.shopLevel || 1;
      let nextLv = prevLv;
      let nextExp = (prev.shopExp || 0) + expGain;
      while (nextExp >= nextLv * 400) {
        nextExp -= nextLv * 400;
        nextLv += 1;
      }
      const prevBought = prev.dailyDate === todayKey ? prev.dailyShopBought : {};
      const nextBought = viaAd
        ? { ...prevBought, [adKey]: (prevBought[adKey] || 0) + 1 }
        : prevBought;

      const nextShards: Partial<Record<HeroId, number>> = { ...(prev.weaponShards || {}) };
      nextShards[shardPick1] = (nextShards[shardPick1] || 0) + shardAmt1;
      if (!unlockedWeapon) {
        nextShards[shardPick2] = (nextShards[shardPick2] || 0) + shardAmt2;
      }

      const next: PlayerSaveData = {
        ...prev,
        gems: viaAd ? prev.gems : Math.max(0, prev.gems - gemCost),
        coins: prev.coins + coinBonus,
        tickets: prev.tickets + ticketBonus,
        dailyDate: todayKey,
        dailyShopBought: nextBought,
        shopLevel: nextLv,
        shopExp: nextExp,
        weaponShards: nextShards,
      };

      if (unlockedWeapon && !prev.unlockedHeroes.includes(unlockedWeapon)) {
        next.unlockedHeroes = [...prev.unlockedHeroes, unlockedWeapon];
        next.heroLevels = { ...prev.heroLevels, [unlockedWeapon]: 1 };
      }
      return next;
    });

    const unlockedByShards =
      !unlockedWeapon &&
      !save.unlockedHeroes.includes(shardPick2) &&
      (save.weaponShards?.[shardPick2] || 0) + shardAmt2 >= getWeaponShardsRequired(1);

    soundFX.playChestUnlock();
    const items: RewardShowcaseItem[] = [
      { type: 'coin', label: '金币', amountText: `+${coinBonus}` },
      unlockedWeapon
        ? {
            type: 'hero',
            heroId: unlockedWeapon,
            label: HEROES[unlockedWeapon].name,
            amountText: '新武器解锁!',
          }
        : {
            type: 'hero',
            heroId: shardPick1,
            label: `${HEROES[shardPick1].name}碎片`,
            amountText: `+${shardAmt1}`,
          },
      unlockedWeapon
        ? {
            type: 'hero',
            heroId: shardPick1,
            label: `${HEROES[shardPick1].name}碎片`,
            amountText: `+${shardAmt1}`,
          }
        : {
            type: 'hero',
            heroId: shardPick2,
            label: unlockedByShards
              ? `${HEROES[shardPick2].name} (集齐解锁)`
              : `${HEROES[shardPick2].name}碎片`,
            amountText: `+${shardAmt2}`,
          },
      { type: 'ticket', label: '试炼券', amountText: `+${ticketBonus}` },
    ];

    setRewardShowcase({
      title: variant === 'normal' ? '开启普通宝箱' : '开启史诗宝箱',
      subtitle: `${variant === 'normal' ? '优秀武器补给' : '精良/传说武器抽卡'} · 商店经验 +${expGain}`,
      chestTier: variant === 'normal' ? 'wood' : 'diamond',
      items,
    });
  };

  const handleOpenChest = (variant: 'normal' | 'epic', viaAd: boolean) => {
    setShowShopGuideHint(false);
    const adKey = variant === 'normal' ? 'chest_normal_ad' : 'chest_epic_ad';
    const adLimit = variant === 'normal' ? 3 : 2;
    const gemCost = variant === 'normal' ? 100 : 300;
    if (viaAd) {
      if (!ADS_ENABLED) return;
      const used = dailyBought[adKey] || 0;
      if (used >= adLimit) {
        soundFX.playDamage();
        showToast(`今日免费广告开启次数已达上限 (${adLimit}/${adLimit})`);
        return;
      }
      soundFX.playClick();
      setPendingAdAction({
        title: variant === 'normal' ? '免费开启普通宝箱' : '免费开启史诗宝箱',
        rewardText:
          variant === 'normal'
            ? '观看视频即可免费开启普通宝箱，必得金币与武器碎片，有概率解锁稀有武器'
            : '观看视频即可免费开启史诗宝箱，高概率解锁稀有/神话武器与海量碎片',
        onClaim: () => executeOpenChest(variant, true),
      });
      return;
    }

    if (save.gems < gemCost) {
      soundFX.playDamage();
      showToast(`钻石不足（需要 ${gemCost} 钻石）`);
      return;
    }
    executeOpenChest(variant, false);
  };

  const handleConfirmDiamondPack = (pack: DiamondPack) => {
    setShowShopGuideHint(false);
    const isFirstBonus = !(save.firstRechargeClaimed || {})[pack.id];
    const totalGems = pack.amount + (isFirstBonus ? pack.bonusAmount : 0);
    soundFX.playChestUnlock();
    onUpdateSave((prev) => ({
      ...prev,
      gems: prev.gems + totalGems,
      firstRechargeClaimed: {
        ...(prev.firstRechargeClaimed || {}),
        [pack.id]: true,
      },
    }));
    setPendingDiamondPack(null);
    setRewardShowcase({
      title: '钻石补给到账',
      subtitle: isFirstBonus
        ? `首充双倍 · 获得 ${pack.amountLabel} + 赠送 ${pack.bonusLabel} 钻石`
        : `获得 ${pack.amountLabel} 钻石`,
      items: [{ type: 'gem', label: '钻石', amountText: `+${totalGems}` }],
    });
  };

  const handleBuyCoinPack = (pack: CoinPack) => {
    setShowShopGuideHint(false);
    if (pack.currency === 'ad') {
      if (!ADS_ENABLED) return;
      const used = dailyBought[pack.id] || 0;
      const limit = pack.dailyLimit || 5;
      if (used >= limit) {
        soundFX.playDamage();
        showToast(`今日广告金币次数已用完 (${limit}/${limit})`);
        return;
      }
      soundFX.playClick();
      setPendingAdAction({
        title: `看广告领 ${pack.amountLabel} 金币`,
        rewardText: `观看简短视频立即领取 ${pack.amount} 金币`,
        onClaim: () => {
          soundFX.playChestUnlock();
          onUpdateSave((prev) => {
            const prevBought = prev.dailyDate === todayKey ? prev.dailyShopBought : {};
            return {
              ...prev,
              coins: prev.coins + pack.amount,
              dailyDate: todayKey,
              dailyShopBought: {
                ...prevBought,
                [pack.id]: (prevBought[pack.id] || 0) + 1,
              },
            };
          });
          setRewardShowcase({
            title: '恭喜获得金币',
            subtitle: '金币商店补给',
            items: [{ type: 'coin', label: '金币', amountText: `+${pack.amount}` }],
          });
        },
      });
      return;
    }

    if (save.gems < pack.price) {
      soundFX.playDamage();
      showToast(`钻石不足（需要 ${pack.price} 钻石）`);
      return;
    }
    soundFX.playChestUnlock();
    onUpdateSave((prev) => ({
      ...prev,
      gems: Math.max(0, prev.gems - pack.price),
      coins: prev.coins + pack.amount,
    }));
    setRewardShowcase({
      title: '恭喜获得金币',
      subtitle: '金币商店兑换成功',
      items: [{ type: 'coin', label: '金币', amountText: `+${pack.amount}` }],
    });
  };

  const handleLaunchGame = (mode: 'normal' | 'dungeon') => {
    if (mode === 'normal') {
      if (save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce) {
        soundFX.playDamage();
        showToast('请先前往「上阵」升级子弹后再出战！');
        setActivePopup('UPGRADE');
        return;
      }
      if (save.selectedStage > save.maxUnlockedStage) {
        soundFX.playDamage();
        showToast(`请先通关前置关卡解锁第 ${save.selectedStage} 关`);
        return;
      }
      if (save.stamina < BATTLE_STAMINA_COST && save.tutorialStep === 'DONE') {
        soundFX.playDamage();
        const regen = getStaminaRegenStatus(save, Date.now());
        showToast(
          regen.isFullOrOver
            ? `体力不足（每次挑战需 ${BATTLE_STAMINA_COST} 点体力）`
            : `体力不足（需 ${BATTLE_STAMINA_COST} 点）· ${regen.nextLabel} 后回复 +1`
        );
        return;
      }
      soundFX.playClick();
      onUpdateSave((prev) => ({
        ...spendBattleStamina(prev, prev.stamina >= BATTLE_STAMINA_COST ? BATTLE_STAMINA_COST : 0),
        tutorialStep:
          prev.tutorialStep === 'FORCE_UPGRADE' && prev.tutorialUpgradedInForce
            ? 'STAGE_3_REMATCH'
            : prev.tutorialStep,
      }));
      onStartBattle('normal');
    } else {
      if (!uiFlags.allowDungeonTab) return;
      if (save.tickets < 1) {
        soundFX.playDamage();
        showToast('入场券不足，可在每日商店购买');
        return;
      }
      soundFX.playClick();
      onUpdateSave((prev) => ({ ...prev, tickets: Math.max(0, prev.tickets - 1) }));
      onStartBattle('dungeon');
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden select-none bg-[#1e311c]">
      {/* Top Resource & Avatar Bar (hides smoothly during Homeland cutscenes) */}
      <header
        className={`absolute top-0 inset-x-0 z-45 flex items-center justify-between gap-2 px-3 pt-2.5 pb-1 transition-opacity duration-200 ${
          isHomelandCutscene ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            if (!uiFlags.showSideRails) return;
            soundFX.playClick();
            setModal('PROFILE');
          }}
          className="w-12 h-12 rounded-xl bg-slate-200 border-[2.5px] border-slate-700 shadow-md flex items-center justify-center shrink-0 hover:brightness-105 active:scale-95 transition"
          title="指挥官档案"
        >
          <HeroAvatar heroId={save.equippedSlots[0] || 'bullet'} size={36} />
        </button>

        <div className="flex-1 grid grid-cols-4 gap-1.5">
          <div
            ref={staminaPillRef}
            className="relative flex items-center bg-[#3a251d]/85 border border-amber-950/90 rounded-full px-2 py-1 text-white shadow-sm"
          >
            <button
              type="button"
              onClick={() => {
                if (!uiFlags.showTopResourceAddBtns) return;
                soundFX.playClick();
                setShowStaminaPopover(false);
                if (activePopup === 'SHOP') {
                  if (ADS_ENABLED) {
                    openAdShopItem(DAILY_SHOP_ITEMS[1]);
                  } else if (staminaRegenStatus.isFullOrOver) {
                    showToast(`体力已满（${save.stamina}/${save.maxStamina}），定时回复已暂停`);
                  } else {
                    showToast(
                      `每 ${STAMINA_REGEN_MINUTES} 分钟回复 1 点体力（${staminaRegenStatus.nextLabel} 后 +1）`
                    );
                  }
                } else if (hasShopUnlocked) {
                  setActivePopup('SHOP');
                } else if (staminaRegenStatus.isFullOrOver) {
                  showToast(`体力已满（${save.stamina}/${save.maxStamina}）`);
                } else {
                  showToast(
                    `每 ${STAMINA_REGEN_MINUTES} 分钟回复 1 点体力（${staminaRegenStatus.nextLabel} 后 +1）`
                  );
                }
              }}
              title="补充体力"
              className="relative shrink-0 flex items-center justify-center active:scale-95 transition"
            >
              <ResourceIcon type="meat" size={18} />
              {uiFlags.showTopResourceAddBtns && hasShopUnlocked && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border border-slate-950 flex items-center justify-center">
                  <Plus className="w-2 h-2 text-white stroke-[3.5]" />
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setStaminaNowMs(Date.now());
                setShowStaminaPopover((v) => !v);
              }}
              title="查看体力回复倒计时"
              className="ml-1.5 flex-1 min-w-0 text-left leading-none active:opacity-80"
            >
              <span className="font-num text-[11px] font-extrabold truncate text-stroke-sm block">
                {save.stamina}/{save.maxStamina}
              </span>
            </button>

            {showStaminaPopover && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-50 px-2.5 py-1 rounded-xl bg-[#1f130d]/95 border border-amber-400/75 shadow-lg whitespace-nowrap flex items-center gap-1.5 pointer-events-auto">
                {staminaRegenStatus.isFullOrOver ? (
                  <span className="text-[10px] font-extrabold text-emerald-300">
                    体力已满 · 暂停回复
                  </span>
                ) : (
                  <>
                    <span className="font-num text-[10px] font-extrabold text-amber-300">
                      +1
                    </span>
                    <span className="font-num text-[11px] font-extrabold text-white tabular-nums">
                      {staminaRegenStatus.nextLabel}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!uiFlags.showShopTab) return;
              soundFX.playClick();
              if (!hasShopUnlocked) {
                showToast('通关第 5 关解锁珍宝商店后可兑换金币');
                return;
              }
              setActivePopup('SHOP');
            }}
            className="relative flex items-center bg-[#3a251d]/85 border border-amber-950/90 rounded-full px-2 py-1 text-white shadow-sm"
          >
            <div className="relative shrink-0">
              <ResourceIcon type="coin" size={18} />
              {uiFlags.showTopResourceAddBtns && hasShopUnlocked && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border border-slate-950 flex items-center justify-center">
                  <Plus className="w-2 h-2 text-white stroke-[3.5]" />
                </span>
              )}
            </div>
            <span className="font-num text-[11px] font-extrabold ml-1.5 truncate text-stroke-sm">
              {save.coins}
            </span>
          </button>

          {/* Gems button triggers quick Watch-Ad-for-Diamonds when enabled, otherwise opens Shop popup */}
          <button
            type="button"
            onClick={() => {
              if (!uiFlags.showShopTab) return;
              soundFX.playClick();
              if (!hasShopUnlocked) {
                showToast('通关第 5 关解锁珍宝商店后可使用钻石');
                return;
              }
              if (ADS_ENABLED) {
                openAdShopItem(DAILY_SHOP_ITEMS[0]);
              } else {
                setActivePopup('SHOP');
              }
            }}
            className="relative flex items-center bg-[#3a251d]/85 border border-amber-950/90 rounded-full px-2 py-1 text-white shadow-sm"
            title={hasShopUnlocked ? (ADS_ENABLED ? '点击看广告领取钻石' : '前往钻石商店') : '钻石'}
          >
            <div className="relative shrink-0">
              <ResourceIcon type="gem" size={18} />
              {uiFlags.showTopResourceAddBtns && hasShopUnlocked && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border border-slate-950 flex items-center justify-center">
                  <Plus className="w-2 h-2 text-white stroke-[3.5]" />
                </span>
              )}
            </div>
            <span className="font-num text-[11px] font-extrabold ml-1.5 truncate text-stroke-sm">
              {save.gems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!uiFlags.showIdleTab) return;
              soundFX.playClick();
              setActivePopup('NONE');
              showToast('探索券已存入背包，可用于后续家园探险玩法');
            }}
            className="flex items-center bg-[#3a251d]/85 border border-amber-950/90 rounded-full px-2 py-1 text-white shadow-sm"
            title="探索券"
          >
            <ResourceIcon type="ticket" size={18} />
            <span className="font-num text-[11px] font-extrabold ml-1.5 truncate text-stroke-sm">
              {save.tickets}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content: Homeland Base Always Mounted Underneath */}
      <main className="relative z-10 flex-1 flex flex-col overflow-hidden">
        <IdleCampView
          save={save}
          currentStage={currentStage}
          hasShopUnlocked={hasShopUnlocked}
          hasCheckinUnlocked={hasCheckinUnlocked}
          hasRosterUnlocked={hasRosterUnlocked}
          hasCodexUnlocked={hasCodexUnlocked}
          canCheckIn={canCheckIn}
          canSpawnSurprise={(dailyBought['town_surprise'] || 0) < 6}
          hasOverlayOpen={
            activePopup !== 'NONE' || modal !== 'NONE' || Boolean(rewardShowcase)
          }
          onSelectStage={handleSelectStage}
          onClaimIdle={handleClaimIdle}
          onClaimSurpriseBonus={handleClaimSurpriseBonus}
          onUpgradeNpc={handleUpgradeNpc}
          onGoToBattle={() => handleLaunchGame('normal')}
          onOpenUpgrade={() => setActivePopup('UPGRADE')}
          onOpenShop={() => {
            if (!hasShopUnlocked) {
              showToast('通关第 5 关解锁珍宝商店');
              return;
            }
            if (save.guidedFeature === 'shop') {
              setShowShopGuideHint(true);
            }
            setActivePopup('SHOP');
          }}
          onOpenSettings={() => setModal('SETTINGS')}
          onOpenCodex={() => setModal('CODEX')}
          onOpenCheckIn={() => setModal('CHECKIN')}
          onCompleteFeatureUnlock={handleCompleteFeatureUnlock}
          onCompleteNpcWelcome={handleCompleteNpcWelcome}
          onDismissFeatureGuide={handleDismissFeatureGuide}
          onShowToast={showToast}
          onTriggerTutorialRewardShowcase={handleTriggerTutorialRewardShowcase}
          onCutsceneActiveChange={setIsHomelandCutscene}
          onTutorialSubStepChange={(subStep) =>
            onUpdateSave((prev) => ({ ...prev, tutorialSubStep: subStep }))
          }
          onTutorialHomelandAction={handleTutorialHomelandAction}
        />

        {/* UPGRADE POPUP MODAL: 上阵武器 */}
        {activePopup === 'UPGRADE' && (() => {
          const totalWeaponLv = HERO_ORDER.reduce(
            (acc, id) => acc + (save.unlockedHeroes.includes(id) ? save.heroLevels[id] || 1 : 0),
            0
          );
          const damageEnhancePct = (
            Math.max(0, totalWeaponLv - 4) * 0.35 +
            Math.max(0, save.unlockedHeroes.length - 4) * 0.5
          ).toFixed(2);

          const getRarityCardBg = (rarity: WeaponRarity, unlocked: boolean) => {
            if (rarity === 'common') {
              return unlocked
                ? 'bg-gradient-to-b from-[#9ef01a] via-[#70e000] to-[#38b000]'
                : 'bg-[#608c38]';
            }
            if (rarity === 'uncommon') {
              return unlocked
                ? 'bg-gradient-to-b from-[#22d3ee] via-[#0ea5e9] to-[#0284c7]'
                : 'bg-gradient-to-b from-[#1e9ab8] via-[#177e9e] to-[#0f5c78]';
            }
            if (rarity === 'epic') {
              return unlocked
                ? 'bg-gradient-to-b from-[#c084fc] via-[#a855f7] to-[#7e22ce]'
                : 'bg-gradient-to-b from-[#a882c9] via-[#8b64ad] to-[#68458a]';
            }
            if (rarity === 'rare') {
              return unlocked
                ? 'bg-gradient-to-b from-[#fde047] via-[#eab308] to-[#b45309]'
                : 'bg-gradient-to-b from-[#d9be63] via-[#bda14b] to-[#8a7230]';
            }
            return unlocked
              ? 'bg-gradient-to-b from-[#fb7185] via-[#e11d48] to-[#9f1239]'
              : 'bg-gradient-to-b from-[#c76a74] via-[#a7525c] to-[#7c3740]';
          };

          const remainingWeapons = HERO_ORDER.filter(
            (id) => !save.equippedSlots.includes(id)
          ).sort((a, b) => {
            const aUnlocked = save.unlockedHeroes.includes(a) ? 0 : 1;
            const bUnlocked = save.unlockedHeroes.includes(b) ? 0 : 1;
            if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
            return HERO_ORDER.indexOf(a) - HERO_ORDER.indexOf(b);
          });

          return (
            <div
              onClick={() => {
                soundFX.playClick();
                setActivePopup('NONE');
              }}
              className="absolute inset-0 z-40 pt-[62px] pb-3 px-2.5 bg-slate-950/72 backdrop-blur-[3px] flex items-center justify-center"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[410px] max-h-full rounded-[26px] border-[3px] border-[#2b180c] bg-[#1e212d] text-white shadow-[0_24px_60px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden animate-comic-bubble"
              >
                <UpgradeWorkshopBanner
                  title="上阵武器"
                  pulseClose={
                    save.tutorialStep === 'FORCE_UPGRADE' &&
                    Boolean(save.tutorialUpgradedInForce) &&
                    !selectedHeroInspect
                  }
                  onClose={() => {
                    soundFX.playClick();
                    setActivePopup('NONE');
                  }}
                />

                <div className="flex-1 flex flex-col overflow-hidden px-2 pt-2.5 pb-2.5">
                  {/* Compact Lavender Deployed Slots Panel */}
                  <div className="relative rounded-2xl border-[2.5px] border-[#0b0d14] bg-[#8e78d4] px-2 pt-2 pb-1.5 shadow-[0_4px_0_#0b0d14] shrink-0">

                {/* Damage Enhancement Row */}
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#6957a3] border border-[#3e316b] shadow-inner">
                    <Swords className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="font-num text-[11px] font-extrabold text-white text-stroke-sm">
                      伤害增强: {damageEnhancePct}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setModal('WEAPON_HELP');
                    }}
                    className="w-6 h-6 rounded-full bg-gradient-to-b from-[#fbbf24] to-[#ea580c] border-2 border-[#0b0d14] flex items-center justify-center text-white font-extrabold text-xs shadow-sm active:scale-95 transition shrink-0"
                    aria-label="武器说明"
                  >
                    ?
                  </button>
                </div>

                {/* 4 Equipped Weapon Slots */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const heroId = save.equippedSlots[slotIdx];
                    if (!heroId) {
                      return (
                        <div key={slotIdx} className="flex flex-col items-center">
                          <div className="w-full h-[116px] rounded-xl border-2 border-dashed border-[#4c3b80] bg-[#7863b8]/60 flex items-center justify-center text-xs font-bold text-purple-200">
                            空位
                          </div>
                          <span className="font-num text-xs font-extrabold text-[#3c2d6e] mt-1">
                            {slotIdx + 1}
                          </span>
                        </div>
                      );
                    }
                    const hero = HEROES[heroId];
                    const lv = save.heroLevels[heroId] || 1;
                    const shards = save.weaponShards?.[heroId] || 0;
                    const reqShards = getWeaponShardsRequired(lv);
                    const pct = Math.min(100, Math.round((shards / reqShards) * 100));
                    const canUp = shards >= reqShards;

                    return (
                      <div key={`${heroId}-${slotIdx}`} className="relative flex flex-col items-center">
                        {save.tutorialStep === 'FORCE_UPGRADE' &&
                          !save.tutorialUpgradedInForce &&
                          !selectedHeroInspect &&
                          heroId === 'bullet' && (
                            <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center animate-bounce">
                              <span className="px-2 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[10px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                                点此升级子弹
                              </span>
                              <ArrowDown className="w-4 h-4 text-amber-300 stroke-[3] drop-shadow" />
                            </div>
                          )}
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            setSelectedHeroInspect(heroId);
                          }}
                          className={`relative w-full rounded-xl border-[2.5px] border-[#0b0d14] ${getRarityCardBg(
                            hero.rarity,
                            true
                          )} pt-1 pb-1.5 px-1 flex flex-col items-center shadow-[0_3px_0_#0b0d14] hover:brightness-105 active:translate-y-0.5 transition ${
                            save.tutorialStep === 'FORCE_UPGRADE' &&
                            !save.tutorialUpgradedInForce &&
                            heroId === 'bullet'
                              ? 'ring-3 ring-amber-300'
                              : ''
                          }`}
                        >
                          {/* Slot 1 首发 Badge */}
                          {slotIdx === 0 && (
                            <span className="absolute -top-2.5 -left-2 z-10 px-1.5 py-0.5 rounded-full bg-gradient-to-b from-orange-400 to-rose-600 border-2 border-[#0b0d14] text-[10px] font-extrabold text-white text-stroke-dark leading-none shadow-sm">
                              首发
                            </span>
                          )}

                          {/* Slot 1 corner clamp pins */}
                          {slotIdx === 0 && (
                            <>
                              <span className="pointer-events-none absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-slate-300 border border-[#0b0d14]" />
                              <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-2 h-2 rounded-full bg-slate-300 border border-[#0b0d14]" />
                              <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-slate-300 border border-[#0b0d14]" />
                            </>
                          )}

                          <span className="text-[11px] font-extrabold text-white text-stroke-dark truncate max-w-full leading-tight">
                            {hero.name}
                          </span>

                          <div className="my-0.5 flex items-center justify-center">
                            <HeroAvatar heroId={heroId} size={46} />
                          </div>

                          <span className="font-num text-xs font-extrabold text-white text-stroke-dark leading-none mb-1">
                            Lv.{lv}
                          </span>

                          {/* Shard Progress Bar */}
                          <div className="relative w-full flex items-center pl-2">
                            <span className="absolute left-0 z-10 flex items-center">
                              <ShardIcon size={15} />
                            </span>
                            <div className="w-full h-3.5 rounded-full bg-[#1a1d2b] border-[1.5px] border-[#0b0d14] relative overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  canUp ? 'bg-[#22c55e]' : 'bg-[#4ade80]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                              <span className="absolute inset-0 flex items-center justify-center font-num text-[9px] font-extrabold text-white text-stroke-sm pl-1.5">
                                {shards}/{reqShards}
                              </span>
                            </div>
                          </div>
                        </button>
                        <span className="font-num text-xs font-extrabold text-[#3c2d6e] mt-0.5 leading-none">
                          {slotIdx + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Lower Scrollable 4-Column Arsenal Grid */}
              <div className="flex-1 overflow-y-auto game-scroll pt-2.5 pb-4 px-0.5">
                <div className="grid grid-cols-4 gap-2">
                  {remainingWeapons.map((heroId) => {
                    const hero = HEROES[heroId];
                    const unlocked = save.unlockedHeroes.includes(heroId);
                    const lv = save.heroLevels[heroId] || 1;
                    const shards = save.weaponShards?.[heroId] || 0;
                    const reqShards = getWeaponShardsRequired(lv);
                    const pct = Math.min(100, Math.round((shards / reqShards) * 100));

                    return (
                      <button
                        key={heroId}
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setSelectedHeroInspect(heroId);
                        }}
                        className={`relative rounded-xl border-[2.5px] border-[#0b0d14] ${getRarityCardBg(
                          hero.rarity,
                          unlocked
                        )} pt-1 pb-1.5 px-1 flex flex-col items-center justify-between min-h-[112px] shadow-[0_3px_0_#0b0d14] hover:brightness-105 active:translate-y-0.5 transition overflow-hidden`}
                      >
                        {/* Subtle radial shine behind weapon */}
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,255,255,0.22)_0%,transparent_65%)]" />

                        <span className="relative z-10 text-[11px] font-extrabold text-white text-stroke-dark truncate max-w-full leading-tight">
                          {hero.name}
                        </span>

                        <div className="relative z-10 my-1 flex items-center justify-center">
                          <div className={unlocked ? '' : 'opacity-75 saturate-75'}>
                            <HeroAvatar heroId={heroId} size={46} />
                          </div>
                          {!unlocked && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
                                <LockBadgeIcon size={30} />
                              </div>
                            </div>
                          )}
                        </div>

                        {unlocked ? (
                          <div className="relative z-10 w-full flex flex-col items-center">
                            <span className="font-num text-[11px] font-extrabold text-white text-stroke-dark leading-none mb-1">
                              Lv.{lv}
                            </span>
                            <div className="relative w-full flex items-center pl-2">
                              <span className="absolute left-0 z-10 flex items-center">
                                <ShardIcon size={14} />
                              </span>
                              <div className="w-full h-3.5 rounded-full bg-[#1a1d2b] border-[1.5px] border-[#0b0d14] relative overflow-hidden">
                                <div
                                  className="h-full bg-[#4ade80]"
                                  style={{ width: `${pct}%` }}
                                />
                                <span className="absolute inset-0 flex items-center justify-center font-num text-[9px] font-extrabold text-white text-stroke-sm pl-1.5">
                                  {shards}/{reqShards}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : shards > 0 ? (
                          <div className="relative z-10 w-full flex flex-col items-center">
                            <div className="relative w-full flex items-center pl-2">
                              <span className="absolute left-0 z-10 flex items-center">
                                <ShardIcon size={14} />
                              </span>
                              <div className="w-full h-3.5 rounded-full bg-[#1a1d2b] border-[1.5px] border-[#0b0d14] relative overflow-hidden">
                                <div
                                  className="h-full bg-[#facc15]"
                                  style={{ width: `${pct}%` }}
                                />
                                <span className="absolute inset-0 flex items-center justify-center font-num text-[9px] font-extrabold text-white text-stroke-sm pl-1.5">
                                  {shards}/{reqShards}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="relative z-10 w-full px-1 py-0.5 rounded bg-black/55 text-center leading-tight">
                            <span className="text-[9px] font-extrabold text-white">
                              {hero.unlockNote}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

        {/* SHOP POPUP MODAL: 珍宝商店 */}
        {activePopup === 'SHOP' && (
          <div
            onClick={() => {
              soundFX.playClick();
              setActivePopup('NONE');
            }}
            className="absolute inset-0 z-40 pt-[62px] pb-3 px-2.5 bg-slate-950/72 backdrop-blur-[3px] flex items-center justify-center"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[410px] max-h-full rounded-[26px] border-[3px] border-[#2b180c] bg-[#222531] text-white shadow-[0_24px_60px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden animate-comic-bubble"
            >
              {/* Illustrated Sunset Beach & Treasure Counter Top Header Banner */}
              <ShopSunsetBanner
                title="珍宝商店"
                onClose={() => {
                  soundFX.playClick();
                  setActivePopup('NONE');
                }}
              />

              {/* Scrollable Shop Shelves */}
              <div className="flex-1 overflow-y-auto game-scroll pb-5">
              {/* Post-Unlock Shop Usage Guide */}
              {showShopGuideHint && (
                <div className="mx-3 mt-2.5 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-amber-500/20 px-3 py-2.5 shadow-[0_0_20px_rgba(251,191,36,0.2)] flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-amber-200 font-extrabold text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span>珍宝商铺初次开张！</span>
                    </div>
                    <p className="text-[11px] text-amber-100/90 mt-0.5 leading-snug">
                      点击下方「普通宝箱」可用钻石抽取武器碎片与金币，还可前往每日特惠兑换补给。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setShowShopGuideHint(false);
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] border border-amber-950 shadow-sm active:scale-95 transition"
                  >
                    知道了
                  </button>
                </div>
              )}

              {/* 宝箱商店 Section */}
              <div className="mt-2.5 mb-2 py-1.5 bg-[#313646] border-y-2 border-[#0b0d14] text-center shadow-sm">
                <h2 className="font-display text-sm font-extrabold text-white tracking-wider text-stroke-dark">
                  宝箱商店
                </h2>
              </div>

              {/* Shop Level Progress Row */}
              <div className="flex items-center gap-2 px-3 pt-1 pb-2.5">
                <div className="px-2.5 py-0.5 rounded-lg bg-gradient-to-b from-[#4ade80] to-[#16a34a] border-2 border-[#0b0d14] shadow-sm shrink-0">
                  <span className="font-num text-xs font-extrabold text-white text-stroke-dark">
                    Lv.{shopLevel}
                  </span>
                </div>

                <div className="flex-1 h-4 rounded-full bg-[#12141c] border-2 border-[#0b0d14] relative overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#22c55e] to-[#4ade80] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((shopExp / shopExpMax) * 100))}%`,
                    }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center font-num text-[11px] font-extrabold text-white text-stroke-sm">
                    {shopExp}/{shopExpMax}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setModal('SHOP_HELP');
                  }}
                  className="w-6 h-6 rounded-full bg-slate-400 hover:bg-slate-300 border-2 border-[#0b0d14] flex items-center justify-center text-white shadow-sm shrink-0 transition"
                  aria-label="商店等级说明"
                >
                  <HelpCircle className="w-4 h-4 text-slate-900 stroke-[2.5]" />
                </button>
              </div>

              {/* Dual Chest Gacha Showcase (普通宝箱 + 史诗宝箱) */}
              <div className="grid grid-cols-2 gap-2.5 px-3">
                {/* Normal Chest */}
                <div
                  className={`relative rounded-xl border-[2.5px] border-[#0b0d14] bg-gradient-to-b from-[#0ea5e9] via-[#0284c7] to-[#0369a1] p-2.5 flex flex-col items-center shadow-[0_4px_0_#0b0d14] overflow-hidden ${
                    showShopGuideHint ? 'ring-3 ring-amber-300 animate-pulse' : ''
                  }`}
                >
                  {showShopGuideHint && (
                    <div className="absolute top-1 right-1 z-20 px-1.5 py-0.5 rounded-full bg-amber-400 border border-amber-950 text-[9px] font-extrabold text-slate-950 shadow">
                      推荐尝试
                    </div>
                  )}
                  {/* Comic Burst Rays */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      background:
                        'repeating-conic-gradient(from 0deg at 50% 58%, rgba(255,255,255,0.45) 0deg 14deg, transparent 14deg 28deg)',
                    }}
                  />
                  <h3 className="relative z-10 font-display text-base font-extrabold text-white text-stroke-dark">
                    普通宝箱
                  </h3>

                  <div className="relative z-10 w-full mt-1.5 rounded-lg bg-[#152d48]/90 px-2 py-1.5 text-center">
                    <span className="text-[11px] font-extrabold text-white">
                      必出 <span className="text-lime-400">优秀</span> 补给
                    </span>
                    <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#152d48]/90" />
                  </div>

                  <div className="relative z-10 my-1.5">
                    <ShopChestGraphic variant="normal" size={92} />
                  </div>

                  <div className="relative z-10 w-full flex items-center gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenChest('normal', false)}
                      className="flex-1 h-9 rounded-lg bg-gradient-to-b from-[#fde047] to-[#eab308] hover:brightness-105 border-2 border-[#0b0d14] shadow-[0_3px_0_#78350f] active:translate-y-0.5 flex items-center justify-center gap-1 transition"
                    >
                      <ResourceIcon type="gem" size={18} />
                      <span className="font-num text-sm font-extrabold text-white text-stroke-dark">
                        100
                      </span>
                    </button>
                    {ADS_ENABLED && (
                      <button
                        type="button"
                        onClick={() => handleOpenChest('normal', true)}
                        disabled={(dailyBought['chest_normal_ad'] || 0) >= 3}
                        title="看广告免费开启"
                        className="w-11 h-9 rounded-lg bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 disabled:from-slate-600 disabled:to-slate-700 border-2 border-[#0b0d14] shadow-[0_3px_0_#14532d] active:translate-y-0.5 flex items-center justify-center transition shrink-0"
                      >
                        <Video className="w-5 h-5 text-white fill-white" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Epic Chest */}
                <div className="relative rounded-xl border-[2.5px] border-[#0b0d14] bg-gradient-to-b from-[#a855f7] via-[#9333ea] to-[#6b21a8] p-2.5 flex flex-col items-center shadow-[0_4px_0_#0b0d14] overflow-hidden">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      background:
                        'repeating-conic-gradient(from 0deg at 50% 58%, rgba(255,255,255,0.45) 0deg 14deg, transparent 14deg 28deg)',
                    }}
                  />
                  <h3 className="relative z-10 font-display text-base font-extrabold text-white text-stroke-dark">
                    史诗宝箱
                  </h3>

                  <div className="relative z-10 w-full mt-1.5 rounded-lg bg-[#341754]/90 px-2 py-1.5 text-center">
                    <span className="text-[11px] font-extrabold text-white">
                      必出 <span className="text-sky-300">精良</span> 强化
                    </span>
                    <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#341754]/90" />
                  </div>

                  <div className="relative z-10 my-1.5">
                    <ShopChestGraphic variant="epic" size={92} />
                  </div>

                  <div className="relative z-10 w-full flex items-center gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenChest('epic', false)}
                      className="flex-1 h-9 rounded-lg bg-gradient-to-b from-[#fde047] to-[#eab308] hover:brightness-105 border-2 border-[#0b0d14] shadow-[0_3px_0_#78350f] active:translate-y-0.5 flex items-center justify-center gap-1 transition"
                    >
                      <ResourceIcon type="gem" size={18} />
                      <span className="font-num text-sm font-extrabold text-white text-stroke-dark">
                        300
                      </span>
                    </button>
                    {ADS_ENABLED && (
                      <button
                        type="button"
                        onClick={() => handleOpenChest('epic', true)}
                        disabled={(dailyBought['chest_epic_ad'] || 0) >= 2}
                        title="看广告免费开启"
                        className="w-11 h-9 rounded-lg bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 disabled:from-slate-600 disabled:to-slate-700 border-2 border-[#0b0d14] shadow-[0_3px_0_#14532d] active:translate-y-0.5 flex items-center justify-center transition shrink-0"
                      >
                        <Video className="w-5 h-5 text-white fill-white" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 钻石商店 Section */}
              <div className="mt-4 mb-3 py-1.5 bg-[#313646] border-y-2 border-[#0b0d14] text-center shadow-sm">
                <h2 className="font-display text-sm font-extrabold text-white tracking-wider text-stroke-dark">
                  钻石商店
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2.5 px-3 pt-1">
                {DIAMOND_PACKS.map((pack) => {
                  const hasFirstBonus = !(save.firstRechargeClaimed || {})[pack.id];
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        setPendingDiamondPack(pack);
                      }}
                      className="relative rounded-xl border-[2.5px] border-[#0b0d14] bg-[#4cd964] hover:brightness-105 pt-1.5 flex flex-col items-center shadow-[0_4px_0_#0b0d14] active:translate-y-0.5 transition text-left"
                    >
                      {hasFirstBonus && (
                        <div className="absolute -top-2.5 -right-1.5 z-10 px-1.5 py-0.5 rounded-full bg-rose-500 border-2 border-[#0b0d14] shadow-sm flex flex-col items-center leading-none">
                          <span className="text-[9px] font-extrabold text-white text-stroke-sm">
                            再送
                          </span>
                          <span className="flex items-center gap-0.5 font-num text-[10px] font-extrabold text-amber-200 text-stroke-sm">
                            {pack.bonusLabel}
                            <ResourceIcon type="gem" size={10} />
                          </span>
                        </div>
                      )}

                      <span className="text-xs font-extrabold text-white text-stroke-dark">
                        钻石
                      </span>

                      <div className="relative w-16 h-16 my-1.5 rounded-xl bg-gradient-to-br from-[#c084fc] via-[#a855f7] to-[#7e22ce] border-[2.5px] border-[#0b0d14] flex items-center justify-center shadow-inner">
                        <ShopPackGemGraphic size={44} />
                        <span className="font-num absolute bottom-0.5 right-1 text-xs font-extrabold text-white text-stroke-dark">
                          {pack.amountLabel}
                        </span>
                      </div>

                      <div className="w-full py-1 bg-[#1e8e4e] border-t-2 border-[#0b0d14] rounded-b-[9px] text-center font-num text-sm font-extrabold text-white text-stroke-dark">
                        {pack.priceYuan}元
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 金币商店 Section */}
              <div className="mt-4 mb-3 py-1.5 bg-[#313646] border-y-2 border-[#0b0d14] text-center shadow-sm">
                <h2 className="font-display text-sm font-extrabold text-white tracking-wider text-stroke-dark">
                  金币商店
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2.5 px-3">
                {COIN_PACKS.filter((p) => ADS_ENABLED || p.currency !== 'ad').map((pack) => {
                  const used = dailyBought[pack.id] || 0;
                  const adExhausted = pack.currency === 'ad' && used >= (pack.dailyLimit || 5);
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      disabled={adExhausted}
                      onClick={() => handleBuyCoinPack(pack)}
                      className="relative rounded-xl border-[2.5px] border-[#0b0d14] bg-[#f5b041] hover:brightness-105 disabled:opacity-60 pt-1.5 flex flex-col items-center shadow-[0_4px_0_#0b0d14] active:translate-y-0.5 transition"
                    >
                      <span className="text-xs font-extrabold text-white text-stroke-dark">
                        金币
                      </span>

                      <div className="relative w-16 h-16 my-1.5 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#0284c7] border-[2.5px] border-[#0b0d14] flex items-center justify-center shadow-inner">
                        <ShopPackCoinGraphic size={44} />
                        <span className="font-num absolute bottom-0.5 right-1 text-xs font-extrabold text-white text-stroke-dark">
                          {pack.amountLabel}
                        </span>
                      </div>

                      <div className="w-full py-1 bg-[#c27803] border-t-2 border-[#0b0d14] rounded-b-[9px] flex items-center justify-center gap-1 font-num text-xs font-extrabold text-white text-stroke-dark">
                        {pack.currency === 'ad' ? (
                          <>
                            <Video className="w-3.5 h-3.5 text-lime-300 fill-lime-300" />
                            <span>{adExhausted ? '已领完' : '看广告'}</span>
                          </>
                        ) : (
                          <>
                            <ResourceIcon type="gem" size={14} />
                            <span>{pack.price}</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 每日特惠 Section (Keeps Stamina, Tickets, Hero XP & Caishen Weapon) */}
              <div className="mt-4 mb-3 py-1.5 bg-[#313646] border-y-2 border-[#0b0d14] text-center shadow-sm">
                <h2 className="font-display text-sm font-extrabold text-white tracking-wider text-stroke-dark">
                  每日特惠
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2.5 px-3">
                {DAILY_SHOP_ITEMS.filter(
                  (i) =>
                    i.id !== 'ad_gems_pack' &&
                    i.id !== 'ad_coins_pack' &&
                    i.id !== 'gem_coins_chest' &&
                    (ADS_ENABLED || i.currency !== 'ad')
                ).map((item) => {
                  const bought = dailyBought[item.id] || 0;
                  const soldOut = bought >= item.dailyLimit;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={soldOut}
                      onClick={() => handleBuyDailyItem(item)}
                      className={`relative rounded-xl border-[2.5px] border-[#0b0d14] pt-1.5 flex flex-col items-center shadow-[0_4px_0_#0b0d14] active:translate-y-0.5 transition ${
                        soldOut
                          ? 'bg-slate-600 opacity-70'
                          : item.currency === 'ad'
                            ? 'bg-emerald-500 hover:brightness-105'
                            : item.currency === 'gems'
                              ? 'bg-sky-500 hover:brightness-105'
                              : 'bg-amber-400 hover:brightness-105'
                      }`}
                    >
                      <span className="text-[11px] font-extrabold text-white text-stroke-dark px-1 truncate max-w-full">
                        {item.rewardType === 'icetea_hero'
                          ? '冰茶武器'
                          : item.rewardType === 'caishen_hero'
                            ? '财神武器'
                            : item.rewardType === 'hero_upgrade'
                              ? '武器晋升'
                              : item.rewardType === 'tickets'
                                ? '试炼入场券'
                                : '体力补给'}
                      </span>

                      <div className="relative w-16 h-16 my-1.5 rounded-xl bg-slate-900/75 border-[2px] border-[#0b0d14] flex items-center justify-center shadow-inner">
                        {item.rewardType === 'icetea_hero' ? (
                          <HeroAvatar heroId="icetea" size={44} />
                        ) : item.rewardType === 'caishen_hero' ? (
                          <HeroAvatar heroId="caishen" size={44} />
                        ) : item.rewardType === 'hero_upgrade' ? (
                          <BookOpen className="w-8 h-8 text-amber-300" />
                        ) : item.rewardType === 'stamina' ? (
                          <ResourceIcon type="meat" size={38} />
                        ) : (
                          <ResourceIcon type="ticket" size={38} />
                        )}
                        <span className="font-num absolute bottom-0.5 right-1 text-[11px] font-extrabold text-white text-stroke-dark">
                          {item.rewardType === 'icetea_hero'
                            ? save.unlockedHeroes.includes('icetea')
                              ? 'x20片'
                              : '好礼1'
                            : item.rewardType === 'caishen_hero'
                              ? save.unlockedHeroes.includes('caishen')
                                ? 'x20片'
                                : '好礼2'
                              : `+${item.rewardAmount}`}
                        </span>
                      </div>

                      <div className="w-full py-1 bg-slate-950/65 border-t-2 border-[#0b0d14] rounded-b-[9px] flex items-center justify-center gap-1 font-num text-xs font-extrabold text-white">
                        {soldOut ? (
                          <span className="text-slate-300">已售罄</span>
                        ) : item.currency === 'ad' ? (
                          <>
                            <Video className="w-3.5 h-3.5 text-lime-300 fill-lime-300" />
                            <span>看广告</span>
                          </>
                        ) : (
                          <>
                            <ResourceIcon
                              type={item.currency === 'coins' ? 'coin' : 'gem'}
                              size={13}
                            />
                            <span>{item.price}</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            </div>
          </div>
        )}
      </main>

      {/* Toast */}
      {toastMsg && (
        <div className="absolute top-20 inset-x-0 z-[60] flex justify-center pointer-events-none px-4">
          <div className="px-4 py-2 rounded-xl bg-slate-950/90 border border-amber-400/70 text-amber-200 text-xs font-bold shadow-lg">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Rewarded Ad Modal */}
      {ADS_ENABLED && pendingAdAction && (
        <AdModal
          title={pendingAdAction.title}
          rewardText={pendingAdAction.rewardText}
          onClaim={() => {
            const action = pendingAdAction;
            setPendingAdAction(null);
            action.onClaim();
          }}
          onClose={() => setPendingAdAction(null)}
        />
      )}

      {/* Diamond Pack Confirm Modal */}
      {pendingDiamondPack && (
        <div
          onClick={() => setPendingDiamondPack(null)}
          className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center px-4 pt-[70px] pb-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-3xl bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-emerald-400/75 p-5 text-white text-center shadow-2xl"
          >
            <h3 className="font-display text-lg font-extrabold text-emerald-300">
              钻石商店补给确认
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              单机体验版可直接领取对应钻石礼包
            </p>
            <div className="my-4 p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/40 flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#c084fc] to-[#7e22ce] border-2 border-[#0b0d14] flex items-center justify-center">
                <ShopPackGemGraphic size={44} />
              </div>
              <div className="font-num text-xl font-extrabold text-emerald-300">
                {pendingDiamondPack.amountLabel} 钻石
              </div>
              {!(save.firstRechargeClaimed || {})[pendingDiamondPack.id] && (
                <div className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/45 text-xs font-extrabold text-rose-200">
                  首充特惠 · 额外赠送 {pendingDiamondPack.bonusLabel} 钻石
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPendingDiamondPack(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-extrabold text-slate-200 transition"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDiamondPack(pendingDiamondPack)}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 border-2 border-[#0b0d14] shadow-[0_3px_0_#14532d] text-xs font-extrabold text-white text-stroke-dark transition"
              >
                {pendingDiamondPack.priceYuan}元 · 立即领取
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Weapon Detail / Upgrade / Deploy Modal */}
      {selectedHeroInspect && (() => {
        const hero = HEROES[selectedHeroInspect];
        const unlocked = save.unlockedHeroes.includes(selectedHeroInspect);
        const lv = save.heroLevels[selectedHeroInspect] || 1;
        const shards = save.weaponShards?.[selectedHeroInspect] || 0;
        const reqShards = getWeaponShardsRequired(lv);
        const coinCost = getWeaponUpgradeCoins(selectedHeroInspect, lv);
        const curSlotIdx = save.equippedSlots.indexOf(selectedHeroInspect);
        const canUpgrade = unlocked && shards >= reqShards && save.coins >= coinCost;
        const rarityLabel =
          hero.rarity === 'mythic'
            ? '神话红卡'
            : hero.rarity === 'rare'
              ? '稀有金卡'
              : hero.rarity === 'epic'
                ? '史诗紫卡'
                : hero.rarity === 'uncommon'
                  ? '精良蓝卡'
                  : '普通绿卡';
        const rarityBadge =
          hero.rarity === 'mythic'
            ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
            : hero.rarity === 'rare'
              ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
              : hero.rarity === 'epic'
                ? 'bg-purple-500/20 text-purple-300 border-purple-400/40'
                : hero.rarity === 'uncommon'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                  : 'bg-lime-500/20 text-lime-300 border-lime-400/40';

        return (
          <div
            onClick={() => setSelectedHeroInspect(null)}
            className="absolute inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center px-4 pt-[70px] pb-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-amber-400/80 p-4 text-white shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-950/70 border border-amber-400/40 flex items-center justify-center shadow-inner">
                    <HeroAvatar heroId={selectedHeroInspect} size={46} />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-extrabold text-base text-amber-300">{hero.name}</h3>
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border ${rarityBadge}`}>
                        {rarityLabel}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border ${
                          hero.canStarter
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                            : 'bg-slate-700/80 text-slate-300 border-slate-500/50'
                        }`}
                      >
                        {hero.canStarter ? '可首发' : '非首发·2~4号位'}
                      </span>
                      {unlocked && (
                        <span className="font-num text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-slate-700 text-white">
                          Lv.{lv}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-cyan-300 font-bold mt-0.5">{hero.role}</p>
                  </div>
                </div>
                <div className="relative flex items-center gap-1.5 shrink-0">
                  {save.tutorialStep === 'FORCE_UPGRADE' && save.tutorialUpgradedInForce && (
                    <span className="pointer-events-none px-2 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[10px] font-extrabold text-[#3b1e0a] shadow-lg animate-bounce whitespace-nowrap">
                      点此关闭 →
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedHeroInspect(null)}
                    aria-label="关闭武器详情"
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${
                      save.tutorialStep === 'FORCE_UPGRADE' && save.tutorialUpgradedInForce
                        ? 'bg-amber-500/25 border-2 border-amber-300 ring-3 ring-amber-300 text-amber-200 animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-200 leading-relaxed bg-slate-950/50 p-2.5 rounded-xl border border-slate-700/60">
                {hero.description}
              </p>

              <div className="mt-2.5 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-950/60 border border-slate-700/70">
                  <span className="text-slate-400">攻击机制</span>
                  <span className="font-bold text-amber-200">{hero.attackSummary}</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-950/60 border border-slate-700/70">
                  <span className="text-slate-400">升级成长</span>
                  <span className="font-bold text-emerald-300">{hero.upgradeSummary}</span>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-950/60 border border-slate-700/80 rounded-xl px-3 py-2">
                  <div className="text-[10px] text-slate-400">单发面板伤害</div>
                  <div className="font-num text-sm font-extrabold text-amber-300">
                    {Math.round(hero.baseDamage * (1 + (lv - 1) * 0.22))}
                  </div>
                </div>
                <div className="bg-slate-950/60 border border-slate-700/80 rounded-xl px-3 py-2">
                  <div className="text-[10px] text-slate-400">当前碎片进度</div>
                  <div className="flex items-center gap-1 font-num text-sm font-extrabold text-lime-300">
                    <ShardIcon size={14} />
                    <span>
                      {shards}/{reqShards}
                    </span>
                  </div>
                </div>
              </div>

              {unlocked ? (
                <>
                  {/* Slot Deployment Picker */}
                  <div className="mt-3">
                    <div className="text-[11px] font-bold text-slate-400 mb-1.5">
                      {hero.canStarter
                        ? '上阵位部署（1号位为局内首发武器）'
                        : '上阵位部署（辅助/技能型武器不可担任1号首发）'}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[0, 1, 2, 3].map((slotIdx) => {
                        const isHere = curSlotIdx === slotIdx;
                        const blockedStarter = slotIdx === 0 && !hero.canStarter;
                        const targetId = save.equippedSlots[slotIdx];
                        const blockedSwapToStarter =
                          curSlotIdx === 0 &&
                          slotIdx > 0 &&
                          !!targetId &&
                          !HEROES[targetId].canStarter;
                        const isBlocked = blockedStarter || blockedSwapToStarter;
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() => handleEquipToSlot(selectedHeroInspect, slotIdx)}
                            className={`py-1.5 rounded-lg text-[11px] font-extrabold border transition ${
                              isHere
                                ? 'bg-emerald-500 border-emerald-300 text-slate-950 shadow-sm'
                                : isBlocked
                                  ? 'bg-slate-900/75 border-slate-700/80 text-slate-500 cursor-not-allowed'
                                  : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                            }`}
                          >
                            {blockedStarter
                              ? '不可首发'
                              : slotIdx === 0
                                ? '1号首发'
                                : `${slotIdx + 1}号位`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Upgrade Button */}
                  <div className="relative mt-3">
                    {save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce && canUpgrade && (
                      <div className="pointer-events-none -top-10 left-1/2 -translate-x-1/2 absolute z-30 flex flex-col items-center animate-bounce">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[11px] font-extrabold text-[#3b1e0a] shadow-lg whitespace-nowrap">
                          点击升级武器！
                        </span>
                        <ArrowDown className="w-4 h-4 text-amber-300 stroke-[3] drop-shadow" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleUpgradeHero(selectedHeroInspect)}
                      className={`w-full py-2.5 rounded-xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition ${
                        canUpgrade
                          ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 border-[#0b0d14] shadow-[0_3px_0_#14532d] text-white text-stroke-dark active:translate-y-0.5'
                          : 'bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 border-amber-950 shadow-[0_3px_0_#78350f] text-slate-950 active:translate-y-0.5'
                      } ${
                        save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce && canUpgrade
                          ? 'ring-3 ring-amber-300'
                          : ''
                      }`}
                    >
                      <span>升级武器</span>
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/20 font-num text-xs">
                        <ShardIcon size={13} />
                        <span>{reqShards}</span>
                        <span>+</span>
                        <ResourceIcon type="coin" size={14} />
                        <span>{coinCost}</span>
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="mt-3 space-y-2">
                  <div className="text-center text-xs font-bold text-amber-300">
                    解锁方式：{hero.unlockNote}（或集齐 {reqShards} 碎片解锁）
                  </div>
                  {shards >= reqShards ? (
                    <button
                      type="button"
                      onClick={() => handleUnlockByShards(selectedHeroInspect)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 border-2 border-[#0b0d14] shadow-[0_3px_0_#14532d] text-white text-stroke-dark font-extrabold text-sm flex items-center justify-center gap-2 transition active:translate-y-0.5"
                    >
                      <ShardIcon size={15} />
                      <span>消耗 {reqShards} 碎片立即解锁</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        if (!hero.unlockStage && !hasShopUnlocked) {
                          showToast('通关第 5 关解锁珍宝商店后即可抽卡获取');
                          return;
                        }
                        setSelectedHeroInspect(null);
                        setActivePopup(hero.unlockStage ? 'NONE' : 'SHOP');
                      }}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 hover:brightness-105 border-2 border-[#0b0d14] shadow-[0_3px_0_#1e3a8a] text-white font-extrabold text-sm transition"
                    >
                      {hero.unlockStage
                        ? `返回家园出击第 ${hero.unlockStage} 关`
                        : hasShopUnlocked
                          ? '前往宝箱商店抽卡解锁'
                          : '通关第 5 关解锁珍宝商店抽卡'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Utility Modals */}
      {modal !== 'NONE' && (
        <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center px-4 pt-[70px] pb-4">
          <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-slate-600/80 p-4 text-white shadow-[0_24px_60px_rgba(0,0,0,0.75)] max-h-full flex flex-col relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400" />
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
                  {modal === 'SETTINGS' && <Settings className="w-4 h-4" />}
                  {modal === 'CHECKIN' && <Gift className="w-4 h-4" />}
                  {modal === 'CHAPTER_INFO' && <Info className="w-4 h-4" />}
                  {modal === 'CODEX' && <BookOpen className="w-4 h-4" />}
                  {modal === 'PROFILE' && <Trophy className="w-4 h-4" />}
                  {(modal === 'SHOP_HELP' || modal === 'WEAPON_HELP') && (
                    <HelpCircle className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-amber-300 leading-tight">
                    {modal === 'SETTINGS' && '游戏设置'}
                    {modal === 'CHECKIN' && '七日签到好礼'}
                    {modal === 'CHAPTER_INFO' && `${mapCfg.name} · 第 ${currentStage.globalStage} 关`}
                    {modal === 'CODEX' && `全${HERO_ORDER.length}款武器图鉴`}
                    {modal === 'PROFILE' && '指挥官战绩'}
                    {modal === 'SHOP_HELP' && '宝箱与商店等级说明'}
                    {modal === 'WEAPON_HELP' && '上阵武器与伤害增强说明'}
                  </h3>
                  {modal === 'CHECKIN' && (
                    <p className="text-[11px] text-slate-400">
                      每日登录领补给 · 已累计签到{' '}
                      <span className="font-num font-bold text-amber-300">
                        {save.checkInCount % 7 === 0 && !canCheckIn ? 7 : save.checkInCount % 7}/7
                      </span>{' '}
                      天
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModal('NONE')}
                className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 overflow-y-auto game-scroll space-y-3">
              {modal === 'SETTINGS' && (() => {
                const soundVol = typeof save.soundVolume === 'number' ? save.soundVolume : 0.85;
                const musicVol = typeof save.musicVolume === 'number' ? save.musicVolume : 0.78;
                const soundActive = save.soundEnabled && soundVol > 0.001;
                const musicActive = save.musicEnabled !== false && musicVol > 0.001;
                const soundPct = Math.round((save.soundEnabled ? soundVol : 0) * 100);
                const musicPct = Math.round((save.musicEnabled !== false ? musicVol : 0) * 100);
                return (
                  <>
                    <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          {soundActive ? (
                            <Volume2 className="w-5 h-5 text-cyan-400" />
                          ) : (
                            <VolumeX className="w-5 h-5 text-slate-400" />
                          )}
                          <span className="text-sm font-bold">战斗音效</span>
                          <span className="text-xs font-extrabold text-cyan-300 tabular-nums">
                            {soundPct}%
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !save.soundEnabled;
                            const nextVol = next && soundVol <= 0.01 ? 0.85 : soundVol;
                            soundFX.setSoundVolume(nextVol);
                            soundFX.setSoundEnabled(next);
                            if (next) soundFX.playClick();
                            onUpdateSave((prev) => ({
                              ...prev,
                              soundEnabled: next,
                              soundVolume: nextVol,
                            }));
                          }}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                            soundActive
                              ? 'bg-emerald-500 text-slate-950 shadow-[0_2px_0_#065f46]'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {soundActive ? '开启' : '关闭'}
                        </button>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          aria-label="战斗音效音量"
                          value={soundPct}
                          onChange={(e) => {
                            const pct = Number(e.target.value);
                            const vol = Math.max(0, Math.min(1, pct / 100));
                            const enabled = pct > 0;
                            soundFX.setSoundVolume(vol);
                            soundFX.setSoundEnabled(enabled);
                            onUpdateSave((prev) => ({
                              ...prev,
                              soundVolume: vol,
                              soundEnabled: enabled,
                            }));
                          }}
                          className="w-full h-2 rounded-lg bg-slate-700 appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Music
                            className={`w-5 h-5 ${
                              musicActive ? 'text-emerald-400' : 'text-slate-400'
                            }`}
                          />
                          <span className="text-sm font-bold">背景音乐</span>
                          <span className="text-xs font-extrabold text-emerald-300 tabular-nums">
                            {musicPct}%
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !(save.musicEnabled !== false);
                            const nextVol = next && musicVol <= 0.01 ? 0.78 : musicVol;
                            soundFX.setMusicVolume(nextVol);
                            soundFX.setMusicEnabled(next);
                            soundFX.playClick();
                            onUpdateSave((prev) => ({
                              ...prev,
                              musicEnabled: next,
                              musicVolume: nextVol,
                            }));
                          }}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                            musicActive
                              ? 'bg-emerald-500 text-slate-950 shadow-[0_2px_0_#065f46]'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {musicActive ? '开启' : '关闭'}
                        </button>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          aria-label="背景音乐音量"
                          value={musicPct}
                          onChange={(e) => {
                            const pct = Number(e.target.value);
                            const vol = Math.max(0, Math.min(1, pct / 100));
                            const enabled = pct > 0;
                            soundFX.setMusicVolume(vol);
                            soundFX.setMusicEnabled(enabled);
                            onUpdateSave((prev) => ({
                              ...prev,
                              musicVolume: vol,
                              musicEnabled: enabled,
                            }));
                          }}
                          className="w-full h-2 rounded-lg bg-slate-700 appearance-none cursor-pointer accent-emerald-400"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Cloud className="w-5 h-5 text-sky-400 shrink-0" />
                          <span className="text-sm font-bold">云端存档同步</span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400 truncate">
                          {cloudMeta?.exists
                            ? `第${cloudMeta.stage || 1}关 · ${formatCloudSyncTime(cloudMeta.updatedAt)}`
                            : '接口已预留'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={cloudBusy !== null}
                          onClick={async () => {
                            soundFX.playClick();
                            setCloudBusy('upload');
                            const res = await uploadSaveToCloud(save);
                            setCloudBusy(null);
                            setCloudNotice(res.message);
                            if (res.ok && res.data) {
                              setCloudMeta({
                                exists: true,
                                updatedAt: res.data.updatedAt,
                                stage: save.selectedStage,
                                unlockedCount: save.unlockedHeroes.length,
                              });
                            }
                            showToast(res.message);
                          }}
                          className="py-2 px-2.5 rounded-xl bg-gradient-to-b from-sky-400 to-cyan-600 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-[0_2px_0_#0e7490] active:translate-y-0.5 disabled:opacity-60 transition"
                        >
                          {cloudBusy === 'upload' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CloudUpload className="w-3.5 h-3.5" />
                          )}
                          <span>上传至云端</span>
                        </button>
                        <button
                          type="button"
                          disabled={cloudBusy !== null}
                          onClick={async () => {
                            soundFX.playClick();
                            setCloudBusy('download');
                            const res = await downloadSaveFromCloud();
                            setCloudBusy(null);
                            setCloudNotice(res.message);
                            if (res.ok && res.data?.saveData) {
                              const nextSave = normalizeCloudSaveData(res.data.saveData);
                              onUpdateSave(() => nextSave);
                              setCloudMeta({
                                exists: true,
                                updatedAt: res.data.updatedAt,
                                stage: nextSave.selectedStage,
                                unlockedCount: nextSave.unlockedHeroes.length,
                              });
                              soundFX.playPop();
                            }
                            showToast(res.message);
                          }}
                          className="py-2 px-2.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-[0_2px_0_#b45309] active:translate-y-0.5 disabled:opacity-60 transition"
                        >
                          {cloudBusy === 'download' ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CloudDownload className="w-3.5 h-3.5" />
                          )}
                          <span>从云端拉取</span>
                        </button>
                      </div>
                      {cloudNotice && (
                        <p className="text-[11px] text-slate-300/90 leading-snug">
                          {cloudNotice}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem('home_defense_save_v2');
                        window.location.reload();
                      }}
                      className="w-full py-2.5 rounded-2xl bg-rose-900/60 hover:bg-rose-800 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>重置本地存档进度</span>
                    </button>
                  </>
                );
              })()}

              {modal === 'CHECKIN' && (
                <>
                  {/* 7-day cycle progress dots */}
                  <div className="px-2 py-2 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-1.5">
                    {CHECK_IN_REWARDS.map((item, idx) => {
                      const cycleCount =
                        save.checkInCount > 0 && save.checkInCount % 7 === 0 && !canCheckIn
                          ? 7
                          : save.checkInCount % 7;
                      const done = idx < cycleCount;
                      const active = idx === cycleCount && canCheckIn;
                      return (
                        <div key={item.day} className="flex-1 flex flex-col items-center gap-1">
                          <div
                            className={`h-1.5 w-full rounded-full transition-all ${
                              done
                                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                                : active
                                  ? 'bg-amber-400 animate-pulse'
                                  : 'bg-slate-800'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Reward Grid: Days 1-6 (3x2) + Day 7 Grand Prize Banner (col-span-3) */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {CHECK_IN_REWARDS.map((item, idx) => {
                      const cycleCount =
                        save.checkInCount > 0 && save.checkInCount % 7 === 0 && !canCheckIn
                          ? 7
                          : save.checkInCount % 7;
                      const claimed = idx < cycleCount;
                      const isToday = idx === cycleCount && canCheckIn;
                      const isDay7 = item.day === 7;

                      const iconType =
                        item.type === 'coins'
                          ? 'coin'
                          : item.type === 'stamina'
                            ? 'meat'
                            : item.type === 'gems'
                              ? 'gem'
                              : 'ticket';
                      const typeName =
                        item.type === 'coins'
                          ? '金币'
                          : item.type === 'stamina'
                            ? '体力'
                            : item.type === 'gems'
                              ? '钻石'
                              : '入场券';
                      const accentColor =
                        item.type === 'coins'
                          ? 'text-amber-300'
                          : item.type === 'stamina'
                            ? 'text-orange-300'
                            : item.type === 'gems'
                              ? 'text-emerald-300'
                              : 'text-yellow-200';
                      const glowBg =
                        item.type === 'coins'
                          ? 'bg-amber-400/15 border-amber-400/30'
                          : item.type === 'stamina'
                            ? 'bg-orange-400/15 border-orange-400/30'
                            : item.type === 'gems'
                              ? 'bg-emerald-400/15 border-emerald-400/30'
                              : 'bg-yellow-300/15 border-yellow-300/30';

                      if (isDay7) {
                        return (
                          <div
                            key={item.day}
                            onClick={isToday ? handleCheckIn : undefined}
                            className={`col-span-3 relative overflow-hidden rounded-2xl border-2 p-3 flex items-center justify-between gap-3 transition ${
                              isToday
                                ? 'bg-gradient-to-r from-amber-500/30 via-yellow-500/20 to-orange-500/30 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.28)] cursor-pointer hover:brightness-110'
                                : claimed
                                  ? 'bg-emerald-950/35 border-emerald-500/45'
                                  : 'bg-gradient-to-r from-slate-800/95 via-amber-950/25 to-slate-800/95 border-amber-500/40'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-b from-amber-300/25 to-amber-500/10 border border-amber-400/50 flex items-center justify-center shrink-0">
                                <ResourceIcon type={iconType} size={34} />
                                <Sparkles className="w-3.5 h-3.5 text-yellow-200 absolute -top-1 -right-1" />
                              </div>
                              <div className="text-left">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-extrabold text-amber-200">
                                    第 7 天
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-orange-400 text-[10px] font-extrabold text-slate-950">
                                    终极大奖
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-300 mt-0.5">
                                  海量{typeName}补给 · 助战冲关
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end shrink-0">
                              <span className="font-num text-lg font-extrabold text-amber-300 leading-none">
                                ×{item.amount}
                              </span>
                              {claimed ? (
                                <span className="mt-1 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300">
                                  <Check className="w-3 h-3" />
                                  已领取
                                </span>
                              ) : isToday ? (
                                <span className="mt-1 px-2 py-0.5 rounded-full bg-amber-400 text-[10px] font-extrabold text-slate-950 animate-pulse">
                                  今日可领
                                </span>
                              ) : (
                                <span className="mt-1 text-[10px] font-bold text-slate-400">
                                  {typeName}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={item.day}
                          onClick={isToday ? handleCheckIn : undefined}
                          className={`relative rounded-2xl border-2 p-2.5 flex flex-col items-center justify-between transition ${
                            isToday
                              ? 'bg-gradient-to-b from-amber-500/25 to-amber-600/15 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.28)] cursor-pointer hover:brightness-110'
                              : claimed
                                ? 'bg-emerald-950/30 border-emerald-500/45'
                                : 'bg-slate-800/85 border-slate-700/80'
                          }`}
                        >
                          {/* Top Day Tag or Today Badge */}
                          <div className="w-full flex items-center justify-between">
                            <span
                              className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                                isToday
                                  ? 'bg-amber-400 text-slate-950'
                                  : claimed
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-slate-900/80 text-slate-400'
                              }`}
                            >
                              {isToday ? '今日' : `第${item.day}天`}
                            </span>
                            {claimed && (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </span>
                            )}
                          </div>

                          {/* Resource Icon Pedestal */}
                          <div
                            className={`my-2 w-12 h-12 rounded-2xl border flex items-center justify-center ${
                              claimed ? 'opacity-65 grayscale-[20%]' : ''
                            } ${glowBg}`}
                          >
                            <ResourceIcon type={iconType} size={32} />
                          </div>

                          {/* Amount + Unit */}
                          <div className="text-center leading-tight">
                            <div
                              className={`font-num text-sm font-extrabold ${
                                claimed ? 'text-slate-300' : accentColor
                              }`}
                            >
                              ×{item.amount}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                              {claimed ? '已领取' : typeName}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckIn}
                    disabled={!canCheckIn}
                    className={`w-full py-3 rounded-2xl font-display font-extrabold text-sm flex items-center justify-center gap-2 transition ${
                      canCheckIn
                        ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:brightness-105 text-slate-950 border-2 border-amber-950 shadow-[0_4px_0_#78350f] active:translate-y-0.5'
                        : 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-default'
                    }`}
                  >
                    {canCheckIn ? (
                      <>
                        <Gift className="w-4 h-4" />
                        <span>立即领取今日签到好礼</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>今日已签到 · 明日可领下一档奖励</span>
                      </>
                    )}
                  </button>
                </>
              )}

              {modal === 'CHAPTER_INFO' && (
                <div className="space-y-3 text-xs">
                  <p className="text-slate-300 leading-relaxed bg-slate-800/60 p-3 rounded-2xl border border-slate-700/70">
                    {mapCfg.description}
                  </p>
                  <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">本关首领</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-rose-300">{currentStage.bossName}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                            currentStage.isMajorBoss
                              ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40'
                              : 'bg-amber-500/20 text-amber-200 border border-amber-400/35'
                          }`}
                        >
                          {currentStage.isMajorBoss ? '大Boss' : '小Boss'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-400">地图进度</span>
                        <span className="font-num font-bold text-amber-300">
                          {mapClearedCount}/5 关 ({mapProgressPct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-700">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-yellow-300"
                          style={{ width: `${mapProgressPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-700/70">
                      <span className="text-slate-400">通关奖励</span>
                      <div className="flex items-center gap-2.5">
                        <span className="flex items-center gap-1 font-num font-extrabold text-amber-300">
                          <ResourceIcon type="coin" size={16} />
                          {currentStage.rewardCoins}
                        </span>
                        <span className="flex items-center gap-1 font-num font-extrabold text-emerald-300">
                          <ResourceIcon type="gem" size={16} />
                          {currentStage.rewardGems}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {modal === 'CODEX' && (
                <div className="space-y-2">
                  {HERO_ORDER.map((id) => (
                    <div
                      key={id}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-800/90 border border-slate-700/80"
                    >
                      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-600/80 flex items-center justify-center shrink-0">
                        <HeroAvatar heroId={id} size={40} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-extrabold text-amber-300">
                            {HEROES[id].name} ·{' '}
                            <span className="text-cyan-300">{HEROES[id].weaponName}</span>
                          </p>
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${
                              HEROES[id].canStarter
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                                : 'bg-slate-700/70 text-slate-300 border-slate-500/40'
                            }`}
                          >
                            {HEROES[id].canStarter ? '可首发' : '2~4号位'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                          {HEROES[id].description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {modal === 'PROFILE' && (
                <div className="space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80">
                      <div className="text-[11px] text-slate-400">已解锁关卡</div>
                      <div className="font-num text-lg font-extrabold text-amber-300 mt-0.5">
                        {save.maxUnlockedStage} / 30
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80">
                      <div className="text-[11px] text-slate-400">累计击退怪物</div>
                      <div className="font-num text-lg font-extrabold text-cyan-300 mt-0.5">
                        {save.totalKills} 只
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 grid grid-cols-4 gap-2 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="meat" size={20} />
                      <span className="font-num font-bold text-orange-300">{save.stamina}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="coin" size={20} />
                      <span className="font-num font-bold text-amber-300">{save.coins}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="gem" size={20} />
                      <span className="font-num font-bold text-emerald-300">{save.gems}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="ticket" size={20} />
                      <span className="font-num font-bold text-yellow-200">{save.tickets}</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 flex justify-between items-center">
                    <span className="text-slate-400">体力定时回复</span>
                    <span className="font-num font-bold text-amber-300">
                      {staminaRegenStatus.isFullOrOver
                        ? `已满 ${save.stamina}/${save.maxStamina}（暂停）`
                        : `每 ${STAMINA_REGEN_MINUTES} 分钟 +1（${staminaRegenStatus.nextLabel}）`}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 flex justify-between items-center">
                    <span className="text-slate-400">操作方式</span>
                    <span className="font-bold text-slate-200">拖拽/鼠标滑移 或 A/D 方向键</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setModal('SETTINGS');
                    }}
                    className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-200 font-bold flex items-center justify-center gap-2 transition"
                  >
                    <Settings className="w-4 h-4" />
                    <span>音频与存档设置</span>
                  </button>
                </div>
              )}

              {modal === 'SHOP_HELP' && (
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1.5">
                    <div className="font-extrabold text-emerald-300">
                      当前商店等级：Lv.{shopLevel}（{shopExp}/{shopExpMax}）
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      每次开启普通宝箱可获得 <span className="text-amber-300 font-bold">+100</span> 商店经验，开启史诗宝箱可获得 <span className="text-purple-300 font-bold">+300</span> 商店经验。商店等级越高，宝箱内开出的金币数量越多！
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-sky-950/50 border border-sky-500/40 space-y-1">
                    <div className="font-extrabold text-sky-300">普通宝箱 · 必出优秀补给</div>
                    <p className="text-slate-300">
                      开启可得金币、试炼入场券及多款武器碎片，并有概率直接解锁稀有金色武器
                      {ADS_ENABLED ? '（每日可免费看广告开启 3 次）。' : '。'}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-purple-950/50 border border-purple-500/40 space-y-1">
                    <div className="font-extrabold text-purple-300">史诗宝箱 · 必出精良强化</div>
                    <p className="text-slate-300">
                      开启可得海量金币、试炼券与高阶武器碎片，并有高概率直接解锁稀有或神话红色武器
                      {ADS_ENABLED ? '（每日可免费看广告开启 2 次）。' : '。'}
                    </p>
                  </div>
                </div>
              )}

              {modal === 'WEAPON_HELP' && (
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1.5">
                    <div className="font-extrabold text-amber-300">上阵槽位与「首发」规则</div>
                    <p className="text-slate-300 leading-relaxed">
                      战车共可配置 4 把上阵武器。开局进入战斗时，系统会优先派出 <span className="text-orange-300 font-bold">1 号位（首发）</span> 武器作战；只有稳定直射型武器可担任首发，召唤、光束、横扫与控场类武器需配置在 2~4 号位，局内击碎黄金宝箱即可陆续召唤助战！
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-purple-950/45 border border-purple-400/40 space-y-1.5">
                    <div className="font-extrabold text-purple-300">伤害增强加成来源</div>
                    <p className="text-slate-300 leading-relaxed">
                      解锁更多武器图鉴与提升武器等级都会永久提升全队 <span className="text-amber-300 font-bold">伤害增强%</span>。点击任意武器卡即可使用武器碎片 + 金币升级，提升穿透数、范围或并发弹幕数量。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Q-Style Transparent-Backplate Reward Showcase with AI Gift Ribbon Header */}
      {rewardShowcase && (() => {
        const giverCfg = rewardShowcase.giverNpcId
          ? NPCS[rewardShowcase.giverNpcId]
          : null;
        const itemCount = rewardShowcase.items.length;
        const isCompactGrid = itemCount >= 5;

        return (
          <div
            onClick={() => {
              soundFX.playClick();
              dismissRewardShowcase();
            }}
            className="absolute inset-0 z-[60] bg-slate-950/38 backdrop-blur-[1.5px] flex flex-col items-center justify-center px-4 cursor-pointer select-none"
          >
            {/* Soft Warm Ambient Glow Directly Over Scene (Transparent Backplate) */}
            <div className="pointer-events-none relative flex flex-col items-center justify-center w-full max-w-[350px] pb-8 animate-comic-bubble">
              <div className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[250px] rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.28)_0%,rgba(251,191,36,0.08)_50%,transparent_74%)]" />

              {/* AI-Generated Q-Style Gift Box + Plump Coral-Red Ribbon Header */}
              <div className="relative w-[304px] max-w-[88vw] aspect-[16/9] shrink-0">
                <img
                  src={rewardHeaderUrl || GAME_IMAGES.rewardRibbonHeader}
                  alt={rewardShowcase.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
                />
                <div className="absolute top-[52.5%] left-[20%] right-[20%] h-[23.5%] flex items-center justify-center px-2">
                  <h3 className="font-display text-[18px] font-extrabold tracking-wide text-[#fef08a] text-stroke-dark drop-shadow-[0_2px_3px_rgba(124,45,18,0.85)] truncate">
                    {rewardShowcase.title}
                  </h3>
                </div>
              </div>

              {/* Transparent Display Area Directly Under Ribbon */}
              <div className="relative -mt-1 flex flex-col items-center justify-center gap-2.5 w-full">
                {rewardShowcase.subtitle && (
                  <div className="px-3 py-0.5 rounded-full bg-slate-900/45 border border-amber-200/35 backdrop-blur-[2px] text-[11px] font-extrabold text-amber-100 leading-tight text-center max-w-[92%] truncate shadow">
                    {rewardShowcase.subtitle}
                  </div>
                )}

                {rewardShowcase.chestTier && (
                  <div className="flex justify-center animate-float-slow drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]">
                    <ChestIcon tier={rewardShowcase.chestTier} size={42} />
                  </div>
                )}

                {/* Rounded Q-Style Translucent Reward Item Bubbles */}
                <div
                  className={`flex flex-wrap items-center justify-center w-full mt-1 ${
                    isCompactGrid ? 'gap-2' : 'gap-3'
                  }`}
                >
                  {rewardShowcase.items.map((item, idx) => {
                    const amountColor =
                      item.type === 'coin'
                        ? 'text-amber-300'
                        : item.type === 'gem'
                          ? 'text-emerald-300'
                          : item.type === 'meat'
                            ? 'text-orange-300'
                            : item.type === 'ticket'
                              ? 'text-yellow-200'
                              : 'text-cyan-300';
                    const isShard =
                      item.type === 'hero' &&
                      (item.label.includes('碎片') ||
                        item.amountText.includes('碎片') ||
                        /^\+/.test(item.amountText));

                    return (
                      <div
                        key={`${item.label}-${idx}`}
                        className={`flex flex-col items-center text-center rounded-[22px] bg-slate-950/30 border-2 border-amber-200/50 backdrop-blur-[2px] shadow-[0_6px_16px_rgba(0,0,0,0.35)] ${
                          isCompactGrid
                            ? 'w-[66px] px-1.5 py-1.5'
                            : itemCount <= 2
                              ? 'w-[86px] px-2 py-2'
                              : 'w-[74px] px-1.5 py-2'
                        }`}
                      >
                        <div
                          className={`relative flex items-center justify-center ${
                            isCompactGrid ? 'w-10 h-10' : 'w-12 h-12'
                          }`}
                        >
                          {isShard ? (
                            <>
                              <div className="absolute inset-0 flex items-center justify-center drop-shadow-[0_3px_6px_rgba(0,0,0,0.55)]">
                                <ShardIcon size={isCompactGrid ? 38 : 46} />
                              </div>
                              <div className="relative flex items-center justify-center">
                                {item.heroId ? (
                                  <HeroAvatar
                                    heroId={item.heroId}
                                    size={isCompactGrid ? 24 : 28}
                                  />
                                ) : null}
                              </div>
                            </>
                          ) : (
                            <div className="relative drop-shadow-[0_3px_6px_rgba(0,0,0,0.55)]">
                              {item.type === 'hero' && item.heroId ? (
                                <HeroAvatar
                                  heroId={item.heroId}
                                  size={isCompactGrid ? 32 : 38}
                                />
                              ) : item.type !== 'hero' ? (
                                <ResourceIcon
                                  type={item.type}
                                  size={isCompactGrid ? 28 : 34}
                                />
                              ) : null}
                            </div>
                          )}
                        </div>

                        <div
                          className={`mt-1 font-num font-extrabold leading-none text-stroke-dark drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${
                            isCompactGrid ? 'text-xs' : 'text-sm'
                          } ${amountColor}`}
                        >
                          {item.amountText}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 px-4 py-1 rounded-full bg-slate-900/50 border border-amber-200/35 backdrop-blur-[2px] text-[11px] font-extrabold text-amber-200 tracking-wide shadow animate-pulse">
                轻触任意位置收下
              </div>
            </div>

            {/* Persistent NPC Presenter Anchored at Bottom-Left When Gift Comes From Villager */}
            {rewardShowcase.giverNpcId && giverCfg && (
              <div className="pointer-events-none absolute bottom-32 left-3 right-3 flex items-end gap-2 animate-comic-bubble">
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-14 h-14 rounded-2xl border-[3px] border-[#3b1e0a] bg-gradient-to-b from-[#fef3c7] to-[#fde68a] flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.55)]">
                    <NpcAvatar npcId={rewardShowcase.giverNpcId} size={44} />
                  </div>
                  <span className="mt-1 px-2 py-0.5 rounded-full border-[1.5px] border-[#3b1e0a] bg-[#3b1e0a] text-[#fde047] text-[10px] font-extrabold leading-none shadow">
                    {giverCfg.name}
                  </span>
                </div>
                <div className="mb-2.5 px-3 py-1.5 rounded-2xl border-[2.5px] border-[#3b1e0a] bg-[#fffbeb]/95 text-[#3b1e0a] text-xs font-extrabold shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
                  「请您一定收下！」
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
