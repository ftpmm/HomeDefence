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
  GAME_IMAGES,
  getWeaponShardsRequired,
  HERO_ORDER,
  HEROES,
  MAPS,
  MAX_DAILY_QUICK_IDLE,
  MAX_IDLE_SLOTS,
  NPC_MAX_LEVEL,
  NPCS,
  STAGES,
} from './data/gameData';
import { HeroId, NpcId, PlayerSaveData, ScreenState } from './types/game';
import { soundFX } from './utils/sound';
import {
  loadComicCtaButtonUrl,
  preloadAllSprites,
  preloadAndDecodeImage,
} from './utils/spriteLoader';
import { applyTimedStaminaRegen, spendBattleStamina } from './utils/staminaSystem';

const SAVE_KEY = 'home_defense_save_v2';
const SAVE_RESET_TOKEN = 'home_defense_reset_20261205_comic_v4';

function sanitizeHeroId(id: string): HeroId | null {
  return id in HEROES ? (id as HeroId) : null;
}

function normalizeEquippedSlots(slots: HeroId[], unlockedHeroes: HeroId[]): HeroId[] {
  const unique = Array.from(
    new Set<HeroId>(slots.filter((id) => id in HEROES && unlockedHeroes.includes(id)))
  );
  if (unique.length === 0 || !HEROES[unique[0]]?.canStarter) {
    const starterIdx = unique.findIndex((id) => HEROES[id]?.canStarter);
    if (starterIdx > 0) {
      const [starter] = unique.splice(starterIdx, 1);
      unique.unshift(starter);
    } else if (starterIdx === -1) {
      const fallbackStarter =
        unlockedHeroes.find((id) => HEROES[id]?.canStarter) || 'bullet';
      unique.unshift(fallbackStarter);
    }
  }
  return unique.slice(0, 4);
}

function applyShardUnlocks(save: PlayerSaveData): PlayerSaveData {
  // During the story tutorial, weapon unlocks are strictly scripted (bullet -> needle -> pea).
  if (save.tutorialStep && save.tutorialStep !== 'DONE') {
    const normalizedSlots = normalizeEquippedSlots(save.equippedSlots, save.unlockedHeroes);
    const slotsChanged =
      normalizedSlots.length !== save.equippedSlots.length ||
      normalizedSlots.some((id, idx) => save.equippedSlots[idx] !== id);
    return slotsChanged ? { ...save, equippedSlots: normalizedSlots } : save;
  }

  const unlockReq = getWeaponShardsRequired(1);
  let changed = false;
  const unlockedHeroes = [...save.unlockedHeroes];
  const heroLevels: Partial<Record<HeroId, number>> = { ...save.heroLevels };
  const weaponShards: Partial<Record<HeroId, number>> = { ...(save.weaponShards || {}) };
  const maxCleared =
    save.clearedStages.length > 0 ? Math.max(...save.clearedStages) : 0;

  HERO_ORDER.forEach((heroId) => {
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

  const normalizedSlots = normalizeEquippedSlots(save.equippedSlots, unlockedHeroes);
  const slotsChanged =
    normalizedSlots.length !== save.equippedSlots.length ||
    normalizedSlots.some((id, idx) => save.equippedSlots[idx] !== id);

  if (!changed && !slotsChanged) return save;
  return {
    ...save,
    unlockedHeroes,
    heroLevels,
    weaponShards,
    equippedSlots: slotsChanged ? normalizedSlots : save.equippedSlots,
  };
}

function sanitizeNpcId(id: string): NpcId | null {
  return id in NPCS ? (id as NpcId) : null;
}

function loadSaveData(): PlayerSaveData {
  try {
    if (!localStorage.getItem(SAVE_RESET_TOKEN)) {
      localStorage.removeItem(SAVE_KEY);
      localStorage.setItem(SAVE_RESET_TOKEN, '1');
      return {
        ...DEFAULT_SAVE,
        idleLastClaimAt: Date.now(),
      };
    }
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SAVE,
        idleLastClaimAt: Date.now(),
      };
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
          .filter((id): id is HeroId => id !== null)
      : DEFAULT_SAVE.unlockedHeroes;
    const unlockedHeroes = Array.from(
      new Set<HeroId>([...DEFAULT_SAVE.unlockedHeroes, ...unlockedList])
    );

    const equippedList = Array.isArray(parsed.equippedSlots)
      ? parsed.equippedSlots
          .map((id) => sanitizeHeroId(String(id)))
          .filter((id): id is HeroId => id !== null && unlockedHeroes.includes(id))
      : DEFAULT_SAVE.equippedSlots;
    const equippedSlots = normalizeEquippedSlots(equippedList, unlockedHeroes);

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

    const idleAssignedNpcs = Array.from(
      new Set<NpcId>(
        Array.isArray(parsed.idleAssignedNpcs)
          ? parsed.idleAssignedNpcs
              .map((id) => sanitizeNpcId(String(id)))
              .filter((id): id is NpcId => id !== null && unlockedNpcs.includes(id))
          : []
      )
    ).slice(0, MAX_IDLE_SLOTS);

    const idleLastClaimAt =
      typeof parsed.idleLastClaimAt === 'number' && parsed.idleLastClaimAt > 0
        ? parsed.idleLastClaimAt
        : Date.now();
    const idleQuickUsedToday =
      typeof parsed.idleQuickUsedToday === 'number' && parsed.idleQuickUsedToday >= 0
        ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday))
        : 0;

    const migratedTutorialStep =
      parsed.tutorialStep ||
      ((Array.isArray(parsed.clearedStages) && parsed.clearedStages.length > 0) ||
      unlockedHeroes.length > 1
        ? 'DONE'
        : 'INTRO_COMIC');

    return applyTimedStaminaRegen(
      applyShardUnlocks({
        ...DEFAULT_SAVE,
        ...parsed,
        tutorialStep: migratedTutorialStep,
        tutorialUpgradedInForce: Boolean(parsed.tutorialUpgradedInForce),
        heroLevels,
        weaponShards,
        unlockedHeroes,
        equippedSlots,
        unlockedNpcs,
        npcLevels,
        npcShards,
        idleAssignedNpcs,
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
    );
  } catch {
    return {
      ...DEFAULT_SAVE,
      idleLastClaimAt: Date.now(),
    };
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
    if (save.tutorialStep === 'INTRO_COMIC') {
      setScreen('COMIC');
      return;
    }
    if (save.tutorialStep === 'POST_1_RESCUE_COMIC') {
      setScreen('COMIC');
      return;
    }
    if (
      save.tutorialStep === 'HOMELAND_1' ||
      save.tutorialStep === 'HOMELAND_2' ||
      save.tutorialStep === 'HOMELAND_3_ENCOURAGE'
    ) {
      setLobbyForcedTab('IDLE');
    } else if (save.tutorialStep === 'FORCE_UPGRADE') {
      setLobbyForcedTab('UPGRADE');
    } else {
      setLobbyForcedTab(undefined);
    }
    setLoadingTarget('LOBBY');
    setScreen('LOADING');
  }, [save.tutorialStep]);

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
      }));
      setLobbyForcedTab('IDLE');
      setScreen('LOBBY');
      return;
    }
    // INTRO_COMIC -> launch Stage 1 directly with only starter bullet
    setSave((prev) => ({
      ...prev,
      tutorialStep: 'STAGE_1',
      selectedStage: 1,
      maxUnlockedStage: Math.max(1, prev.maxUnlockedStage),
      unlockedHeroes: ['bullet'],
      equippedSlots: ['bullet'],
      heroLevels: { ...prev.heroLevels, bullet: prev.heroLevels.bullet || 1 },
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

        const nextUnlockedNpcs = [...(prev.unlockedNpcs || [])];
        const nextNpcLevels: Partial<Record<NpcId, number>> = { ...(prev.npcLevels || {}) };
        const nextAssignedNpcs = [...(prev.idleAssignedNpcs || [])];
        if (result.rescuedNpcs) {
          result.rescuedNpcs.forEach((npcId) => {
            if (npcId in NPCS && !nextUnlockedNpcs.includes(npcId)) {
              nextUnlockedNpcs.push(npcId);
              nextNpcLevels[npcId] = nextNpcLevels[npcId] || 1;
              if (nextAssignedNpcs.length < MAX_IDLE_SLOTS && !nextAssignedNpcs.includes(npcId)) {
                nextAssignedNpcs.push(npcId);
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

        const tutorialSelectedStage =
          nextTutorialStep === 'HOMELAND_3_ENCOURAGE'
            ? 3
            : nextSelected;

        return applyTimedStaminaRegen(
          applyShardUnlocks({
            ...prev,
            coins: prev.coins + result.coinsEarned,
            gems: prev.gems + result.gemsEarned,
            totalKills: prev.totalKills + result.kills,
            clearedStages: cleared,
            maxUnlockedStage: nextUnlock,
            selectedStage: tutorialSelectedStage,
            weaponShards: nextShards,
            unlockedNpcs: nextUnlockedNpcs,
            npcLevels: nextNpcLevels,
            npcShards: nextNpcShards,
            idleAssignedNpcs: nextAssignedNpcs.slice(0, MAX_IDLE_SLOTS),
            idleLastClaimAt: prev.idleLastClaimAt > 0 ? prev.idleLastClaimAt : Date.now(),
            tutorialStep: nextTutorialStep,
          })
        );
      });
    },
    [battleMode]
  );

  const handleExitBattleToLobby = useCallback(() => {
    if (save.tutorialStep === 'POST_1_RESCUE_COMIC') {
      setScreen('COMIC');
      return;
    }
    if (
      save.tutorialStep === 'HOMELAND_1' ||
      save.tutorialStep === 'HOMELAND_2' ||
      save.tutorialStep === 'HOMELAND_3_ENCOURAGE'
    ) {
      setLobbyForcedTab('IDLE');
      setScreen('LOBBY');
      return;
    }
    setLobbyForcedTab('BATTLE');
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
            <span className="text-white font-bold">← / →</span> 移动战车。
          </p>
          <p className="text-slate-400 leading-relaxed">
            战局内击碎木箱与黄金宝箱即可直接获取弹道、攻速、火力与新英雄强化；通关后前往「上阵」培养武器并搭配阵容，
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
              setSave({ ...DEFAULT_SAVE, idleLastClaimAt: Date.now() });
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
                  ? `正在部署第 ${save.selectedStage} 关战车与怪潮`
                  : '正在进入游戏主界面'
              }
              durationMs={loadingTarget === 'BATTLE' ? 950 : 1100}
              preloadUrls={
                loadingTarget === 'BATTLE' ? [targetMap.battleBg] : [targetMap.lobbyBg]
              }
              biomeType={loadingTarget === 'BATTLE' ? targetMap.bossType : undefined}
              onComplete={handleLoadingComplete}
            />
          );
        })()}

        {screen === 'COMIC' && (
          <ComicStoryModal
            storyId={save.tutorialStep === 'POST_1_RESCUE_COMIC' ? 'rescue' : 'intro'}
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
