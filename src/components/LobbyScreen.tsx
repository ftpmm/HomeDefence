import React, { useEffect, useState } from 'react';
import {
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
  Trophy,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ADS_ENABLED,
  BATTLE_STAMINA_COST,
  CHECK_IN_REWARDS,
  COIN_PACKS,
  DAILY_SHOP_ITEMS,
  DIAMOND_PACKS,
  EQUIPPABLE_WEAPON_ORDER,
  GAME_IMAGES,
  HEROES,
  HERO_CLASSES,
  HERO_CLASS_ORDER,
  HERO_ORDER,
  MAPS,
  NPCS,
  NPC_MAX_LEVEL,
  NPC_ORDER,
  STAGES,
  STAMINA_REGEN_MINUTES,
  getHeroDefaultWeapon,
  getNpcShardsRequired,
  getTutorialUiFlags,
  getWeaponShardsRequired,
  isDefaultHeroWeapon,
} from '../data/gameData';
import {
  CoinPack,
  DailyShopItem,
  DiamondPack,
  HeroClassId,
  HeroId,
  LobbyTab,
  NpcId,
  NpcSurpriseBonus,
  PlayerSaveData,
  UnlockableFeatureId,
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
  getCachedHeroAvatarUrl,
  getCachedNpcHeadAvatarUrl,
  getCachedRewardRibbonHeaderUrl,
  loadHeroAvatarUrl,
  loadNpcHeadAvatarUrl,
  loadRewardRibbonHeaderUrl,
  preloadAndDecodeImage,
  preloadNpcIcons,
} from '../utils/spriteLoader';
import { getStaminaRegenStatus, spendBattleStamina } from '../utils/staminaSystem';
import { AdModal } from './AdModal';
import { ChestIcon, HeroAvatar, ResourceIcon, ShardIcon } from './HeroAvatar';
import { HeroDeployModal } from './HeroDeployModal';
import { IdleCampView } from './IdleCampView';
import { NpcAvatar, NpcHeadAvatar } from './NpcAvatar';
import {
  ShopChestGraphic,
  ShopPackCoinGraphic,
  ShopPackGemGraphic,
  ShopSunsetBanner,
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
  const unlockedHeroClasses = save.unlockedHeroClasses || ['gun'];
  const unlockedNpcs = save.unlockedNpcs || [];
  const rawAvatarId = save.avatarId || save.avatarHeroClass;
  const activeProfileAvatarId: HeroClassId | NpcId =
    rawAvatarId &&
    ((rawAvatarId in HERO_CLASSES &&
      unlockedHeroClasses.includes(rawAvatarId as HeroClassId)) ||
      (rawAvatarId in NPCS && unlockedNpcs.includes(rawAvatarId as NpcId)))
      ? rawAvatarId
      : save.activeHeroClass || 'gun';

  const [heroAvatarUrls, setHeroAvatarUrls] = useState<Partial<Record<HeroClassId, string>>>(() => {
    const init: Partial<Record<HeroClassId, string>> = {};
    HERO_CLASS_ORDER.forEach((cid) => {
      const cached = getCachedHeroAvatarUrl(cid);
      if (cached) init[cid] = cached;
    });
    return init;
  });
  const [npcHeadAvatarUrls, setNpcHeadAvatarUrls] = useState<Partial<Record<NpcId, string>>>(() => {
    const init: Partial<Record<NpcId, string>> = {};
    NPC_ORDER.forEach((nid) => {
      const cached = getCachedNpcHeadAvatarUrl(nid);
      if (cached) init[nid] = cached;
    });
    return init;
  });

  const activeAvatarLabel =
    activeProfileAvatarId in HERO_CLASSES
      ? HERO_CLASSES[activeProfileAvatarId as HeroClassId].name
      : NPCS[activeProfileAvatarId as NpcId]?.name || '艾琳';
  const activeAvatarUrl =
    activeProfileAvatarId in HERO_CLASSES
      ? heroAvatarUrls[activeProfileAvatarId as HeroClassId] || null
      : npcHeadAvatarUrls[activeProfileAvatarId as NpcId] || null;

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
  const [lockedAvatarHint, setLockedAvatarHint] = useState<{
    id: HeroClassId | NpcId;
    kind: 'hero' | 'npc';
    name: string;
    condition: string;
    avatarSrc: string | null;
  } | null>(null);

  useEffect(() => {
    let alive = true;
    HERO_CLASS_ORDER.forEach((cid) => {
      void loadHeroAvatarUrl(cid).then((url) => {
        if (alive && url) {
          setHeroAvatarUrls((prev) => ({ ...prev, [cid]: url }));
        }
      });
    });
    NPC_ORDER.forEach((nid) => {
      void loadNpcHeadAvatarUrl(nid).then((url) => {
        if (alive && url) {
          setNpcHeadAvatarUrls((prev) => ({ ...prev, [nid]: url }));
        }
      });
    });
    return () => {
      alive = false;
    };
  }, []);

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
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('flashlight')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'flashlight'];
        const nextLoadout: HeroId[] = ['flashlight'];
        return {
          ...prev,
          coins: alreadyClaimed ? prev.coins : prev.coins + 120,
          unlockedHeroes: unlocked,
          equippedSlots: nextLoadout,
          heroLevels: { ...prev.heroLevels, flashlight: prev.heroLevels.flashlight || 1 },
          tutorialSubStep: 3,
          tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, 'HOMELAND_1'],
        };
      });
      setRewardShowcase({
        title: '获得家园谢礼',
        subtitle: '阿木递上副武器「强光手电」与巡逻金币',
        giverNpcId: save.unlockedNpcs[0] || 'npc_scout',
        items: [
          {
            type: 'hero',
            heroId: 'flashlight',
            label: `${HEROES.flashlight.name}（1号槽）`,
            amountText: '副武器解锁',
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
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('sausage')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'sausage'];
        return {
          ...prev,
          coins: alreadyClaimed ? prev.coins : prev.coins + 180,
          materials: alreadyClaimed
            ? prev.materials
            : {
                ...prev.materials,
                green: (prev.materials?.green || 0) + 6,
              },
          unlockedHeroes: unlocked,
          heroLevels: { ...prev.heroLevels, sausage: prev.heroLevels.sausage || 1 },
          tutorialSubStep: 3,
          tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, 'HOMELAND_2'],
        };
      });
      setRewardShowcase({
        title: '获得风车镇谢礼',
        subtitle: '小艾送来新武器「霸王烤肠」、精铁零件与巡逻金币',
        giverNpcId: save.unlockedNpcs[save.unlockedNpcs.length - 1] || 'npc_forager',
        items: [
          {
            type: 'hero',
            heroId: 'sausage',
            label: HEROES.sausage.name,
            amountText: '武器库解锁',
          },
          { type: 'coin', label: '金币 + 精铁x6', amountText: '+180' },
        ],
        onClose: onClosed,
      });
      return;
    }

    // HOMELAND_3_ENCOURAGE
    onUpdateSave((prev) => {
      const claimed = prev.tutorialRewardClaimedSteps || [];
      const alreadyClaimed = claimed.includes('HOMELAND_3_ENCOURAGE');
      return {
        ...prev,
        materials: {
          ...prev.materials,
          green: Math.max(prev.materials?.green || 0, 8),
        },
        coins: Math.max(prev.coins, 240),
        tutorialSubStep: 3,
        tutorialRewardClaimedSteps: alreadyClaimed
          ? claimed
          : [...claimed, 'HOMELAND_3_ENCOURAGE'],
      };
    });
    setRewardShowcase({
      title: '获得工坊材料支援',
      subtitle: '乡亲们凑齐了武器升级所需的精铁零件与金币！',
      giverNpcId: save.unlockedNpcs[0] || 'npc_scout',
      items: [
        { type: 'hero', heroId: 'bullet', label: '精铁零件', amountText: '+8' },
        { type: 'coin', label: '强化金币', amountText: '+240' },
      ],
      onClose: onClosed,
    });
  };

  const handleTutorialHomelandAction = (
    phase: 'HOMELAND_1' | 'HOMELAND_2' | 'HOMELAND_3_ENCOURAGE'
  ) => {
    if (phase === 'HOMELAND_1') {
      onUpdateSave((prev) => {
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('flashlight')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'flashlight'];
        const nextLoadout: HeroId[] = ['flashlight'];
        return {
          ...prev,
          tutorialStep: 'STAGE_2',
          tutorialSubStep: 0,
          selectedStage: 2,
          maxUnlockedStage: Math.max(2, prev.maxUnlockedStage),
          unlockedHeroes: unlocked,
          equippedSlots: nextLoadout,
          heroLevels: { ...prev.heroLevels, flashlight: prev.heroLevels.flashlight || 1 },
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
        const unlocked: HeroId[] = prev.unlockedHeroes.includes('sausage')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'sausage'];
        return {
          ...prev,
          tutorialStep: 'STAGE_3_LOSS',
          tutorialSubStep: 0,
          selectedStage: 3,
          maxUnlockedStage: Math.max(3, prev.maxUnlockedStage),
          unlockedHeroes: unlocked,
          heroLevels: { ...prev.heroLevels, sausage: prev.heroLevels.sausage || 1 },
        };
      });
      if (onLaunchTutorialStage) {
        onLaunchTutorialStage(3);
      } else {
        onStartBattle('normal');
      }
      return;
    }

    // HOMELAND_3_ENCOURAGE -> unlock Hero Deploy Armory, guarantee sufficient materials & coins
    onUpdateSave((prev) => ({
      ...prev,
      materials: {
        ...prev.materials,
        green: Math.max(prev.materials?.green || 0, 8),
      },
      coins: Math.max(prev.coins, 240),
      selectedStage: 3,
      maxUnlockedStage: Math.max(3, prev.maxUnlockedStage),
      tutorialStep: 'FORCE_UPGRADE',
      tutorialSubStep: 0,
      tutorialUpgradedInForce: false,
    }));
    setActivePopup('NONE');
    showToast('「英雄出阵」已开放！请点击左上角高亮按钮升级武器');
  };

  const applyShopReward = (item: DailyShopItem) => {
    const equippableUnlocked = save.unlockedHeroes.filter((id) => !isDefaultHeroWeapon(id));
    const pickedHero: HeroId =
      equippableUnlocked[Math.floor(Math.random() * equippableUnlocked.length)] || 'flashlight';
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

    const lockedPool = EQUIPPABLE_WEAPON_ORDER.filter((id) => !save.unlockedHeroes.includes(id));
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

    const equippableUnlockedShards = save.unlockedHeroes.filter((id) => !isDefaultHeroWeapon(id));
    const shardPool =
      equippableUnlockedShards.length > 0
        ? equippableUnlockedShards
        : (['flashlight', 'sausage', 'wukong', 'pea'] as HeroId[]);
    const shardPick1 = shardPool[Math.floor(Math.random() * shardPool.length)];
    const shardAmt1 = variant === 'epic' ? 12 + Math.floor(Math.random() * 8) : 5 + Math.floor(Math.random() * 5);
    const shardPick2Pool = EQUIPPABLE_WEAPON_ORDER.filter((id) =>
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
        showToast('请先前往「英雄出阵」升级武器后再出战！');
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
          className="w-12 h-12 rounded-xl bg-gradient-to-b from-amber-100 to-amber-300 border-[2.5px] border-amber-800 shadow-md flex items-center justify-center shrink-0 hover:brightness-105 active:scale-95 transition overflow-hidden"
          title={`个人头像：${activeAvatarLabel}（点击更换头像）`}
        >
          {activeAvatarUrl ? (
            <img
              src={activeAvatarUrl}
              alt={activeAvatarLabel}
              referrerPolicy="no-referrer"
              className="w-11 h-11 object-contain"
            />
          ) : (
            <HeroAvatar
              heroId={save.equippedSlots[0] || getHeroDefaultWeapon(save.activeHeroClass || 'gun')}
              size={36}
            />
          )}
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
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-50 px-2.5 py-1 rounded-xl bg-[#3d2312]/95 border-2 border-[#8b5a2b] shadow-[0_4px_12px_rgba(0,0,0,0.45)] whitespace-nowrap flex items-center gap-1.5 pointer-events-auto">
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

        {/* SHOP POPUP MODAL: 珍宝商店 */}
        {activePopup === 'SHOP' && (
          <div
            onClick={() => {
              soundFX.playClick();
              setActivePopup('NONE');
            }}
            className="absolute inset-0 z-40 pt-[62px] pb-3 px-2.5 bg-[#24150c]/70 backdrop-blur-[2px] flex items-center justify-center"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[410px] max-h-full rounded-2xl border-2 border-[#5c3618] bg-[#fff8ea]/95 backdrop-blur-md text-[#2b180c] shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden animate-comic-bubble"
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
                <div className="mx-3 mt-2.5 rounded-xl border-2 border-[#b78958] bg-[#faeed6] px-3 py-2.5 shadow-sm flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[#9a3412] font-black text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-[#c2410c] shrink-0" />
                      <span>珍宝商铺初次开张！</span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#5c3618] mt-0.5 leading-snug">
                      点击下方「普通宝箱」可用钻石抽取武器碎片与金币，还可前往每日特惠兑换补给。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setShowShopGuideHint(false);
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] font-black text-[11px] border-2 border-[#3d2312] shadow-[0_2px_0_#3d2312] active:translate-y-0.5 transition cursor-pointer"
                  >
                    知道了
                  </button>
                </div>
              )}

              {/* 宝箱商店 Section */}
              <div className="mt-2.5 mb-2 py-1.5 bg-[#3d2312] border-y-2 border-[#5c3618] text-center shadow-sm">
                <h2 className="font-display text-sm font-black text-amber-200 tracking-wider">
                  宝箱商店
                </h2>
              </div>

              {/* Shop Level Progress Row */}
              <div className="flex items-center gap-2 px-3 pt-1 pb-2.5">
                <div className="px-2.5 py-0.5 rounded-lg bg-gradient-to-b from-[#4ade80] to-[#16a34a] border-2 border-[#3d2312] shadow-sm shrink-0">
                  <span className="font-num text-xs font-extrabold text-white text-stroke-dark tabular-nums">
                    Lv.{shopLevel}
                  </span>
                </div>

                <div className="flex-1 h-4 rounded-full bg-[#faeed6] border-2 border-[#5c3618] relative overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#22c55e] to-[#4ade80] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((shopExp / shopExpMax) * 100))}%`,
                    }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center font-num text-[11px] font-extrabold text-white text-stroke-sm tabular-nums">
                    {shopExp}/{shopExpMax}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setModal('SHOP_HELP');
                  }}
                  className="w-6 h-6 rounded-full bg-[#faeed6] hover:bg-[#f2dfb8] border-2 border-[#5c3618] flex items-center justify-center text-[#4a2b13] shadow-sm shrink-0 transition cursor-pointer"
                  aria-label="商店等级说明"
                >
                  <HelpCircle className="w-4 h-4 text-[#4a2b13] stroke-[2.5]" />
                </button>
              </div>

              {/* Dual Chest Gacha Showcase (普通宝箱 + 史诗宝箱) */}
              <div className="grid grid-cols-2 gap-2.5 px-3">
                {/* Normal Chest */}
                <div
                  className={`relative rounded-xl border-2 border-[#3d2312] bg-gradient-to-b from-[#0ea5e9] via-[#0284c7] to-[#0369a1] p-2.5 flex flex-col items-center shadow-[0_4px_0_#3d2312] overflow-hidden ${
                    showShopGuideHint ? 'ring-3 ring-amber-300 animate-pulse' : ''
                  }`}
                >
                  {showShopGuideHint && (
                    <div className="absolute top-1 right-1 z-20 px-1.5 py-0.5 rounded-full bg-amber-400 border border-[#3d2312] text-[9px] font-extrabold text-[#2b180c] shadow">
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
                      className="flex-1 h-9 rounded-lg bg-gradient-to-b from-[#fde047] to-[#eab308] hover:brightness-105 border-2 border-[#3d2312] shadow-[0_3px_0_#78350f] active:translate-y-0.5 flex items-center justify-center gap-1 transition cursor-pointer"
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
                        className="w-11 h-9 rounded-lg bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 disabled:from-stone-400 disabled:to-stone-500 border-2 border-[#3d2312] shadow-[0_3px_0_#14532d] active:translate-y-0.5 flex items-center justify-center transition shrink-0 cursor-pointer"
                      >
                        <Video className="w-5 h-5 text-white fill-white" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Epic Chest */}
                <div className="relative rounded-xl border-2 border-[#3d2312] bg-gradient-to-b from-[#a855f7] via-[#9333ea] to-[#6b21a8] p-2.5 flex flex-col items-center shadow-[0_4px_0_#3d2312] overflow-hidden">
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
                      className="flex-1 h-9 rounded-lg bg-gradient-to-b from-[#fde047] to-[#eab308] hover:brightness-105 border-2 border-[#3d2312] shadow-[0_3px_0_#78350f] active:translate-y-0.5 flex items-center justify-center gap-1 transition cursor-pointer"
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
                        className="w-11 h-9 rounded-lg bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 disabled:from-stone-400 disabled:to-stone-500 border-2 border-[#3d2312] shadow-[0_3px_0_#14532d] active:translate-y-0.5 flex items-center justify-center transition shrink-0 cursor-pointer"
                      >
                        <Video className="w-5 h-5 text-white fill-white" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 钻石商店 Section */}
              <div className="mt-4 mb-3 py-1.5 bg-[#3d2312] border-y-2 border-[#5c3618] text-center shadow-sm">
                <h2 className="font-display text-sm font-black text-amber-200 tracking-wider">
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
                      className="relative rounded-xl border-2 border-[#3d2312] bg-[#4cd964] hover:brightness-105 pt-1.5 flex flex-col items-center shadow-[0_4px_0_#3d2312] active:translate-y-0.5 transition text-left cursor-pointer"
                    >
                      {hasFirstBonus && (
                        <div className="absolute -top-2.5 -right-1.5 z-10 px-1.5 py-0.5 rounded-full bg-rose-500 border-2 border-[#3d2312] shadow-sm flex flex-col items-center leading-none">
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

                      <div className="relative w-16 h-16 my-1.5 rounded-xl bg-gradient-to-br from-[#c084fc] via-[#a855f7] to-[#7e22ce] border-2 border-[#3d2312] flex items-center justify-center shadow-inner">
                        <ShopPackGemGraphic size={44} />
                        <span className="font-num absolute bottom-0.5 right-1 text-xs font-extrabold text-white text-stroke-dark">
                          {pack.amountLabel}
                        </span>
                      </div>

                      <div className="w-full py-1 bg-[#1e8e4e] border-t-2 border-[#3d2312] rounded-b-[9px] text-center font-num text-sm font-extrabold text-white text-stroke-dark">
                        {pack.priceYuan}元
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 金币商店 Section */}
              <div className="mt-4 mb-3 py-1.5 bg-[#3d2312] border-y-2 border-[#5c3618] text-center shadow-sm">
                <h2 className="font-display text-sm font-black text-amber-200 tracking-wider">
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
                      className="relative rounded-xl border-2 border-[#3d2312] bg-[#f5b041] hover:brightness-105 disabled:opacity-60 pt-1.5 flex flex-col items-center shadow-[0_4px_0_#3d2312] active:translate-y-0.5 transition cursor-pointer"
                    >
                      <span className="text-xs font-extrabold text-white text-stroke-dark">
                        金币
                      </span>

                      <div className="relative w-16 h-16 my-1.5 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#0284c7] border-2 border-[#3d2312] flex items-center justify-center shadow-inner">
                        <ShopPackCoinGraphic size={44} />
                        <span className="font-num absolute bottom-0.5 right-1 text-xs font-extrabold text-white text-stroke-dark">
                          {pack.amountLabel}
                        </span>
                      </div>

                      <div className="w-full py-1 bg-[#c27803] border-t-2 border-[#3d2312] rounded-b-[9px] flex items-center justify-center gap-1 font-num text-xs font-extrabold text-white text-stroke-dark">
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
              <div className="mt-4 mb-3 py-1.5 bg-[#3d2312] border-y-2 border-[#5c3618] text-center shadow-sm">
                <h2 className="font-display text-sm font-black text-amber-200 tracking-wider">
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
                      className={`relative rounded-xl border-2 border-[#3d2312] pt-1.5 flex flex-col items-center shadow-[0_4px_0_#3d2312] active:translate-y-0.5 transition ${
                        soldOut
                          ? 'bg-[#e6d5bc] opacity-75 cursor-not-allowed'
                          : item.currency === 'ad'
                            ? 'bg-emerald-500 hover:brightness-105 cursor-pointer'
                            : item.currency === 'gems'
                              ? 'bg-sky-500 hover:brightness-105 cursor-pointer'
                              : 'bg-amber-400 hover:brightness-105 cursor-pointer'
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

                      <div className="relative w-16 h-16 my-1.5 rounded-xl bg-[#3d2312]/90 border-2 border-[#3d2312] flex items-center justify-center shadow-inner">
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

                      <div
                        className={`w-full py-1 border-t-2 border-[#3d2312] rounded-b-[9px] flex items-center justify-center gap-1 font-num text-xs font-extrabold ${
                          soldOut
                            ? 'bg-[#cbb38e] text-[#5c3618]'
                            : 'bg-[#3d2312]/90 text-white'
                        }`}
                      >
                        {soldOut ? (
                          <span>已售罄</span>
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

      {/* UPGRADE FULLSCREEN VIEW: 英雄装备与强化工坊 (Placed outside z-10 <main> so it cleanly covers top header) */}
      {activePopup === 'UPGRADE' && (
        <HeroDeployModal
          save={save}
          isForceUpgradeTutorial={
            save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce
          }
          onUpdateSave={onUpdateSave}
          onClose={() => setActivePopup('NONE')}
          onForceUpgradeComplete={() => {
            setActivePopup('NONE');
            showToast('武器已强化！点击底部「出击」杀回第 3 关！');
          }}
        />
      )}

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
          className="absolute inset-0 z-50 bg-[#24150c]/70 backdrop-blur-[2px] flex items-center justify-center px-4 pt-[70px] pb-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs max-h-full overflow-y-auto game-scroll rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-5 text-[#2b180c] text-center shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)]"
          >
            <h3 className="font-display text-lg font-black text-[#4a2b13]">
              钻石商店补给确认
            </h3>
            <p className="text-xs font-semibold text-[#7c4d25] mt-1">
              单机体验版可直接领取对应钻石礼包
            </p>
            <div className="my-4 p-4 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#c084fc] to-[#7e22ce] border-2 border-[#3d2312] flex items-center justify-center shadow-sm">
                <ShopPackGemGraphic size={44} />
              </div>
              <div className="font-num text-xl font-black text-emerald-700">
                {pendingDiamondPack.amountLabel} 钻石
              </div>
              {!(save.firstRechargeClaimed || {})[pendingDiamondPack.id] && (
                <div className="px-2.5 py-1 rounded-full bg-rose-100 border border-rose-300 text-xs font-extrabold text-rose-700">
                  首充特惠 · 额外赠送 {pendingDiamondPack.bonusLabel} 钻石
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPendingDiamondPack(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#4a2b13] hover:bg-[#5e381b] border-2 border-[#3d2312] shadow-[0_3px_0_#2b180c] active:translate-y-0.5 text-xs font-black text-amber-100 transition cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDiamondPack(pendingDiamondPack)}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:brightness-105 border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 text-xs font-black text-white transition cursor-pointer"
              >
                {pendingDiamondPack.priceYuan}元 · 立即领取
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Utility Modals */}
      {modal !== 'NONE' && (
        <div className="absolute inset-0 z-50 bg-[#24150c]/70 backdrop-blur-[2px] flex items-center justify-center px-4 pt-[70px] pb-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-4 text-[#2b180c] shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)] max-h-full flex flex-col relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[#dfc39b]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#3d2312] border-2 border-[#8b5a2b] flex items-center justify-center text-amber-300 shrink-0 shadow-sm">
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
                  <h3 className="font-display font-black text-base text-[#4a2b13] leading-tight">
                    {modal === 'SETTINGS' && '游戏设置'}
                    {modal === 'CHECKIN' && '七日签到好礼'}
                    {modal === 'CHAPTER_INFO' && `${mapCfg.name} · 第 ${currentStage.globalStage} 关`}
                    {modal === 'CODEX' && `全${HERO_ORDER.length}款专属武器图鉴`}
                    {modal === 'PROFILE' && '指挥官战绩'}
                    {modal === 'SHOP_HELP' && '宝箱与商店等级说明'}
                    {modal === 'WEAPON_HELP' && '出阵英雄与武装突破说明'}
                  </h3>
                  {modal === 'CHECKIN' && (
                    <p className="text-[11px] font-semibold text-[#7c4d25]">
                      每日登录领补给 · 已累计签到{' '}
                      <span className="font-num font-black text-[#c2410c]">
                        {save.checkInCount % 7 === 0 && !canCheckIn ? 7 : save.checkInCount % 7}/7
                      </span>{' '}
                      天
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLockedAvatarHint(null);
                  setModal('NONE');
                }}
                className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] text-white flex items-center justify-center shadow-[0_2px_0_#4a2b13] active:translate-y-0.5 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 stroke-[2.6]" />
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
                    <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          {soundActive ? (
                            <Volume2 className="w-5 h-5 text-[#c2410c]" />
                          ) : (
                            <VolumeX className="w-5 h-5 text-[#9c7b56]" />
                          )}
                          <span className="text-sm font-black text-[#2b180c]">战斗音效</span>
                          <span className="text-xs font-extrabold text-[#c2410c] tabular-nums">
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
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-black border-2 transition cursor-pointer ${
                            soundActive
                              ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                              : 'bg-[#e6d5bc] text-[#7c5e3c] border-[#b99c74]'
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
                          className="w-full h-2 rounded-lg bg-[#faeed6] border border-[#dfc39b] appearance-none cursor-pointer accent-[#d97706]"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Music
                            className={`w-5 h-5 ${
                              musicActive ? 'text-emerald-700' : 'text-[#9c7b56]'
                            }`}
                          />
                          <span className="text-sm font-black text-[#2b180c]">背景音乐</span>
                          <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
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
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-black border-2 transition cursor-pointer ${
                            musicActive
                              ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white border-[#3d2312] shadow-[0_2px_0_#3d2312]'
                              : 'bg-[#e6d5bc] text-[#7c5e3c] border-[#b99c74]'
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
                          className="w-full h-2 rounded-lg bg-[#faeed6] border border-[#dfc39b] appearance-none cursor-pointer accent-emerald-600"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Cloud className="w-5 h-5 text-sky-700 shrink-0" />
                          <span className="text-sm font-black text-[#2b180c]">云端存档同步</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#7c4d25] truncate">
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
                          className="py-2 px-2.5 rounded-xl bg-[#4a2b13] hover:bg-[#5e381b] text-amber-100 border-2 border-[#3d2312] shadow-[0_3px_0_#2b180c] active:translate-y-0.5 font-black text-xs flex items-center justify-center gap-1.5 disabled:opacity-60 transition cursor-pointer"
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
                          className="py-2 px-2.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 font-black text-xs flex items-center justify-center gap-1.5 disabled:opacity-60 transition cursor-pointer"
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
                        <p className="text-[11px] font-semibold text-[#7c4d25] leading-snug">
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
                      className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] shadow-[0_3px_0_#4a2b13] active:translate-y-0.5 text-white text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer"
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
                  <div className="px-2.5 py-2 rounded-xl bg-[#faeed6] border border-[#dfc39b] flex items-center justify-between gap-1.5">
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
                                ? 'bg-emerald-600'
                                : active
                                  ? 'bg-[#f59e0b] animate-pulse'
                                  : 'bg-[#dfc39b]'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Reward Grid: Days 1-6 (3x2) + Day 7 Grand Prize Banner (col-span-3) */}
                  <div className="grid grid-cols-3 gap-2">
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
                          ? 'text-[#c2410c]'
                          : item.type === 'stamina'
                            ? 'text-orange-700'
                            : item.type === 'gems'
                              ? 'text-emerald-700'
                              : 'text-amber-700';
                      const glowBg =
                        item.type === 'coins'
                          ? 'bg-amber-100 border-amber-300'
                          : item.type === 'stamina'
                            ? 'bg-orange-100 border-orange-300'
                            : item.type === 'gems'
                              ? 'bg-emerald-100 border-emerald-300'
                              : 'bg-yellow-100 border-yellow-300';

                      if (isDay7) {
                        return (
                          <div
                            key={item.day}
                            onClick={isToday ? handleCheckIn : undefined}
                            className={`col-span-3 relative overflow-hidden rounded-xl border-2 p-3 flex items-center justify-between gap-3 transition ${
                              isToday
                                ? 'bg-[#3d2312] border-[#f59e0b] text-white shadow-[0_3px_0_#2b180c] cursor-pointer hover:brightness-105'
                                : claimed
                                  ? 'bg-[#e8f5e9] border-emerald-500/60 text-[#2b180c]'
                                  : 'bg-[#fffdf7] border-[#b78958] text-[#2b180c]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`relative w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                                  isToday
                                    ? 'bg-amber-400/20 border-amber-400/60'
                                    : 'bg-[#faeed6] border-[#dfc39b]'
                                }`}
                              >
                                <ResourceIcon type={iconType} size={34} />
                                <Sparkles className="w-3.5 h-3.5 text-amber-400 absolute -top-1 -right-1" />
                              </div>
                              <div className="text-left">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`text-xs font-black ${
                                      isToday ? 'text-amber-300' : 'text-[#4a2b13]'
                                    }`}
                                  >
                                    第 7 天
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[10px] font-black text-[#2b180c]">
                                    终极大奖
                                  </span>
                                </div>
                                <div
                                  className={`text-[11px] mt-0.5 font-semibold ${
                                    isToday ? 'text-amber-100/85' : 'text-[#7c4d25]'
                                  }`}
                                >
                                  海量{typeName}补给 · 助战冲关
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end shrink-0">
                              <span
                                className={`font-num text-lg font-black leading-none tabular-nums ${
                                  isToday ? 'text-amber-300' : 'text-[#c2410c]'
                                }`}
                              >
                                ×{item.amount}
                              </span>
                              {claimed ? (
                                <span className="mt-1 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-[10px] font-bold text-emerald-700">
                                  <Check className="w-3 h-3" />
                                  已领取
                                </span>
                              ) : isToday ? (
                                <span className="mt-1 px-2 py-0.5 rounded-full bg-amber-400 text-[10px] font-black text-[#2b180c] animate-pulse">
                                  今日可领
                                </span>
                              ) : (
                                <span className="mt-1 text-[10px] font-bold text-[#7c4d25]">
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
                          className={`relative rounded-xl border-[1.5px] p-2.5 flex flex-col items-center justify-between transition ${
                            isToday
                              ? 'bg-[#3d2312] border-[#f59e0b] text-white shadow-[0_3px_0_#2b180c] cursor-pointer hover:brightness-105'
                              : claimed
                                ? 'bg-[#e8f5e9] border-emerald-500/60 text-[#2b180c]'
                                : 'bg-[#fffdf7] border-[#b78958] text-[#2b180c]'
                          }`}
                        >
                          {/* Top Day Tag or Today Badge */}
                          <div className="w-full flex items-center justify-between">
                            <span
                              className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                                isToday
                                  ? 'bg-amber-400 text-[#2b180c]'
                                  : claimed
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-[#faeed6] text-[#7c4d25]'
                              }`}
                            >
                              {isToday ? '今日' : `第${item.day}天`}
                            </span>
                            {claimed && (
                              <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </span>
                            )}
                          </div>

                          {/* Resource Icon Pedestal */}
                          <div
                            className={`my-2 w-12 h-12 rounded-xl border flex items-center justify-center ${
                              claimed ? 'opacity-70 grayscale-[15%]' : ''
                            } ${isToday ? 'bg-amber-400/20 border-amber-400/60' : glowBg}`}
                          >
                            <ResourceIcon type={iconType} size={32} />
                          </div>

                          {/* Amount + Unit */}
                          <div className="text-center leading-tight">
                            <div
                              className={`font-num text-sm font-black tabular-nums ${
                                isToday
                                  ? 'text-amber-300'
                                  : claimed
                                    ? 'text-[#7c5e3c]'
                                    : accentColor
                              }`}
                            >
                              ×{item.amount}
                            </div>
                            <div
                              className={`text-[10px] font-bold mt-0.5 ${
                                isToday ? 'text-amber-100/80' : 'text-[#7c4d25]'
                              }`}
                            >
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
                    className={`w-full py-2.5 rounded-xl border-2 font-display font-black text-sm flex items-center justify-center gap-2 transition ${
                      canCheckIn
                        ? 'bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 cursor-pointer'
                        : 'bg-[#e6d5bc] border-[#b99c74] text-[#7c5e3c] cursor-default'
                    }`}
                  >
                    {canCheckIn ? (
                      <>
                        <Gift className="w-4 h-4" />
                        <span>立即领取今日签到好礼</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" />
                        <span>今日已签到 · 明日可领下一档奖励</span>
                      </>
                    )}
                  </button>
                </>
              )}

              {modal === 'CHAPTER_INFO' && (
                <div className="space-y-3 text-xs">
                  <p className="text-[#4a2b13] font-semibold leading-relaxed bg-[#faeed6] p-3 rounded-xl border border-[#dfc39b]">
                    {mapCfg.description}
                  </p>
                  <div className="p-3.5 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#7c4d25]">本关首领</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-[#2b180c]">{currentStage.bossName}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                            currentStage.isMajorBoss
                              ? 'bg-rose-100 text-rose-700 border border-rose-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {currentStage.isMajorBoss ? '大Boss' : '小Boss'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="font-bold text-[#7c4d25]">地图进度</span>
                        <span className="font-num font-black text-[#c2410c] tabular-nums">
                          {mapClearedCount}/5 关 ({mapProgressPct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#faeed6] overflow-hidden border border-[#dfc39b]">
                        <div
                          className="h-full bg-gradient-to-r from-[#fbbf24] to-[#d97706]"
                          style={{ width: `${mapProgressPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#dfc39b]">
                      <span className="font-bold text-[#7c4d25]">通关奖励</span>
                      <div className="flex items-center gap-2.5">
                        <span className="flex items-center gap-1 font-num font-black text-[#c2410c] tabular-nums">
                          <ResourceIcon type="coin" size={16} />
                          {currentStage.rewardCoins}
                        </span>
                        <span className="flex items-center gap-1 font-num font-black text-emerald-700 tabular-nums">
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
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958]"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#3d2312] border-2 border-[#8b5a2b] flex items-center justify-center shrink-0">
                        <HeroAvatar heroId={id} size={40} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-black text-[#2b180c]">
                            {HEROES[id].name} ·{' '}
                            <span className="text-[#c2410c]">{HEROES[id].weaponName}</span>
                          </p>
                          <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded border bg-sky-100 text-sky-800 border-sky-300">
                            {HEROES[id].role}
                          </span>
                          {isDefaultHeroWeapon(id) && (
                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded border bg-amber-100 text-amber-800 border-amber-300">
                              英雄默认
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-medium text-[#5c3618] leading-snug mt-0.5">
                          {HEROES[id].description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {modal === 'PROFILE' && (() => {
                const unifiedAvatars = [
                  ...HERO_CLASS_ORDER.map((cid) => {
                    const cfg = HERO_CLASSES[cid];
                    return {
                      id: cid as HeroClassId | NpcId,
                      kind: 'hero' as const,
                      name: cfg.name,
                      unlocked: unlockedHeroClasses.includes(cid),
                      avatarSrc: heroAvatarUrls[cid] || null,
                      condition:
                        cfg.unlockStage > 0
                          ? `通关第 ${cfg.unlockStage} 关解锁英雄「${cfg.name}」（或前往英雄出阵界面消耗 ${cfg.unlockGems} 钻石提前解锁）`
                          : `初始解锁英雄「${cfg.name}」`,
                    };
                  }),
                  ...NPC_ORDER.map((nid) => {
                    const cfg = NPCS[nid];
                    const stageCfg = STAGES.find((s) => s.globalStage === cfg.unlockStage);
                    const mapCfg = stageCfg ? MAPS.find((m) => m.id === stageCfg.mapId) : null;
                    return {
                      id: nid as HeroClassId | NpcId,
                      kind: 'npc' as const,
                      name: cfg.name,
                      unlocked: unlockedNpcs.includes(nid),
                      avatarSrc: npcHeadAvatarUrls[nid] || null,
                      condition: `前往第 ${cfg.unlockStage} 关${mapCfg ? `「${mapCfg.name}」` : ''}击败守卫并击破魔笼，成功解救「${cfg.name}」即可解锁`,
                    };
                  }),
                ];
                const unlockedAvatarCount = unifiedAvatars.filter((a) => a.unlocked).length;

                return (
                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-[#4a2b13]">
                          头像
                        </span>
                        <span className="text-[10px] font-num font-bold text-[#7c4d25] tabular-nums">
                          {unlockedAvatarCount}/{unifiedAvatars.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-2 max-h-[216px] overflow-y-auto pr-0.5 game-scroll">
                        {unifiedAvatars.map((item) => {
                          const selected = activeProfileAvatarId === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-label={item.name}
                              onClick={() => {
                                soundFX.playClick();
                                if (!item.unlocked) {
                                  setLockedAvatarHint({
                                    id: item.id,
                                    kind: item.kind,
                                    name: item.name,
                                    condition: item.condition,
                                    avatarSrc: item.avatarSrc,
                                  });
                                  return;
                                }
                                onUpdateSave((prev) => ({
                                  ...prev,
                                  avatarId: item.id,
                                  ...(item.kind === 'hero'
                                    ? { avatarHeroClass: item.id as HeroClassId }
                                    : {}),
                                }));
                              }}
                              className={`relative aspect-square rounded-xl p-0.5 border-2 flex items-center justify-center transition cursor-pointer ${
                                selected
                                  ? 'bg-amber-200 border-[#f59e0b] ring-2 ring-amber-400 shadow-sm'
                                  : item.unlocked
                                    ? 'bg-[#faeed6] border-[#b78958] hover:border-[#5c3618]'
                                    : 'bg-[#e6d5bc] border-[#b99c74] opacity-70 hover:opacity-90'
                              }`}
                            >
                              <div className="w-full h-full rounded-[9px] bg-gradient-to-b from-amber-100 to-amber-300 border border-amber-800/80 flex items-center justify-center overflow-hidden relative">
                                {item.avatarSrc ? (
                                  <img
                                    src={item.avatarSrc}
                                    alt={item.name}
                                    referrerPolicy="no-referrer"
                                    className={`w-full h-full object-contain ${!item.unlocked ? 'grayscale opacity-65' : ''}`}
                                  />
                                ) : item.kind === 'hero' ? (
                                  <HeroAvatar heroId="bullet" size={28} />
                                ) : (
                                  <NpcAvatar npcId={item.id as NpcId} size={34} />
                                )}
                                {!item.unlocked && (
                                  <div className="absolute inset-0 bg-[#24150c]/55 flex items-center justify-center">
                                    <Lock className="w-3.5 h-3.5 text-amber-300" />
                                  </div>
                                )}
                              </div>
                              {selected && (
                                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 border-[1.5px] border-white flex items-center justify-center shadow-md">
                                  <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 rounded-xl bg-[#faeed6] border border-[#dfc39b]">
                      <div className="text-[11px] font-bold text-[#7c4d25]">已解锁关卡</div>
                      <div className="font-num text-lg font-black text-[#c2410c] mt-0.5 tabular-nums">
                        {save.maxUnlockedStage} / 30
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#faeed6] border border-[#dfc39b]">
                      <div className="text-[11px] font-bold text-[#7c4d25]">累计击退怪物</div>
                      <div className="font-num text-lg font-black text-[#2b180c] mt-0.5 tabular-nums">
                        {save.totalKills} 只
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] grid grid-cols-4 gap-2 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="meat" size={20} />
                      <span className="font-num font-black text-orange-700 tabular-nums">{save.stamina}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="coin" size={20} />
                      <span className="font-num font-black text-[#c2410c] tabular-nums">{save.coins}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="gem" size={20} />
                      <span className="font-num font-black text-emerald-700 tabular-nums">{save.gems}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ResourceIcon type="ticket" size={20} />
                      <span className="font-num font-black text-amber-700 tabular-nums">{save.tickets}</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] flex justify-between items-center">
                    <span className="font-bold text-[#7c4d25]">体力定时回复</span>
                    <span className="font-num font-extrabold text-[#c2410c] tabular-nums">
                      {staminaRegenStatus.isFullOrOver
                        ? `已满 ${save.stamina}/${save.maxStamina}（暂停）`
                        : `每 ${STAMINA_REGEN_MINUTES} 分钟 +1（${staminaRegenStatus.nextLabel}）`}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] flex justify-between items-center">
                    <span className="font-bold text-[#7c4d25]">操作方式</span>
                    <span className="font-extrabold text-[#2b180c]">拖拽/鼠标滑移 或 A/D 方向键</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setModal('SETTINGS');
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#4a2b13] hover:bg-[#5e381b] border-2 border-[#3d2312] shadow-[0_3px_0_#2b180c] active:translate-y-0.5 text-amber-100 font-black flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Settings className="w-4 h-4" />
                    <span>音频与存档设置</span>
                  </button>
                </div>
                );
              })()}

              {modal === 'SHOP_HELP' && (
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-1.5">
                    <div className="font-black text-emerald-700">
                      当前商店等级：Lv.{shopLevel}（{shopExp}/{shopExpMax}）
                    </div>
                    <p className="text-[#4a2b13] font-medium leading-relaxed">
                      每次开启普通宝箱可获得 <span className="text-[#c2410c] font-bold">+100</span> 商店经验，开启史诗宝箱可获得 <span className="text-purple-700 font-bold">+300</span> 商店经验。商店等级越高，宝箱内开出的金币数量越多！
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faeed6] border border-sky-400/60 space-y-1">
                    <div className="font-black text-sky-800">普通宝箱 · 必出优秀补给</div>
                    <p className="text-[#4a2b13] font-medium">
                      开启可得金币、试炼入场券及多款武器碎片，并有概率直接解锁稀有金色武器
                      {ADS_ENABLED ? '（每日可免费看广告开启 3 次）。' : '。'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faeed6] border border-purple-400/60 space-y-1">
                    <div className="font-black text-purple-800">史诗宝箱 · 必出精良强化</div>
                    <p className="text-[#4a2b13] font-medium">
                      开启可得海量金币、试炼券与高阶武器碎片，并有高概率直接解锁稀有或神话红色武器
                      {ADS_ENABLED ? '（每日可免费看广告开启 2 次）。' : '。'}
                    </p>
                  </div>
                </div>
              )}

              {modal === 'WEAPON_HELP' && (
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] space-y-1.5">
                    <div className="font-black text-[#4a2b13]">英雄专属词条与自由装备</div>
                    <p className="text-[#5c3618] font-medium leading-relaxed">
                      四大英雄不再受武器系别限制，可自由混搭任意已解锁武器出战（最多 <span className="text-[#c2410c] font-bold">4 个槽位</span>）！每名英雄拥有 <span className="text-sky-700 font-bold">3 条专属词条</span>，随英雄升级增强数值，并在英雄极限突破 I/II 阶时逐步解锁新词条。
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faeed6] border border-[#dfc39b] space-y-1.5">
                    <div className="font-black text-purple-800">多阶材料强化与极限突破</div>
                    <p className="text-[#5c3618] font-medium leading-relaxed">
                      已装备的武器入场即全员同步开火！战斗掉落绿/蓝/紫/金四阶材料用于升级英雄与武器伤害；达到等级上限后进行极限突破即可继续提升属性上限。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Locked Avatar Unlock Condition Popup */}
      {lockedAvatarHint && (
        <div
          onClick={() => setLockedAvatarHint(null)}
          className="absolute inset-0 z-[65] bg-[#24150c]/70 backdrop-blur-[2px] flex items-center justify-center px-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[300px] rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-4 text-[#2b180c] text-center shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)] animate-comic-bubble"
          >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-b from-amber-100 to-amber-300 border-2 border-[#5c3618] flex items-center justify-center overflow-hidden relative shadow-md">
              {lockedAvatarHint.avatarSrc ? (
                <img
                  src={lockedAvatarHint.avatarSrc}
                  alt={lockedAvatarHint.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain grayscale opacity-75"
                />
              ) : lockedAvatarHint.kind === 'hero' ? (
                <HeroAvatar heroId="bullet" size={38} />
              ) : (
                <NpcAvatar npcId={lockedAvatarHint.id as NpcId} size={46} />
              )}
              <div className="absolute inset-0 bg-[#24150c]/50 flex items-center justify-center">
                <Lock className="w-5 h-5 text-amber-300 drop-shadow" />
              </div>
            </div>
            <h4 className="font-display text-base font-black text-[#4a2b13] mt-2.5">
              {lockedAvatarHint.name}
            </h4>
            <div className="mt-2 p-2.5 rounded-xl bg-[#faeed6] border border-[#dfc39b] text-xs font-semibold text-[#5c3618] leading-relaxed">
              <div className="text-[10px] font-black text-[#c2410c] mb-1">
                解锁条件
              </div>
              {lockedAvatarHint.condition}
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setLockedAvatarHint(null);
              }}
              className="mt-3 w-full py-2 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 border-2 border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 text-xs font-black text-[#2b180c] transition cursor-pointer"
            >
              知道了
            </button>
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
                  <div className="w-14 h-14 rounded-2xl border-[3px] border-[#3b1e0a] bg-gradient-to-b from-[#fef3c7] to-[#fde68a] flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.55)] overflow-hidden">
                    <NpcHeadAvatar npcId={rewardShowcase.giverNpcId} size={48} />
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
