import { ADS_ENABLED, BATTLE_STAMINA_COST, CHECK_IN_REWARDS, COIN_PACKS, DAILY_SHOP_ITEMS, DIAMOND_PACKS, EQUIPPABLE_WEAPON_ORDER, EXPLORATION_LANDMARKS, HEROES, HERO_ORDER, HERO_CLASSES, HERO_CLASS_ORDER, HERO_DEFAULT_WEAPONS, MAPS, MATERIAL_ECONOMY_MULTIPLIER, MATERIAL_TIERS, MATERIAL_TIER_ORDER, MAX_HERO_LEVEL, MAX_WEAPON_LEVEL, MINE_ACTIVITY_TIERS, MINE_BOSS_CORES, MINE_PICKAXE_TIERS, MINE_STAMINA_COST, MINE_TOOL_ORDER, MINE_TOOLS, NPCS, NPC_MAX_LEVEL, STAGES, STAMINA_REGEN_MINUTES, getCheckInRewardForCycle, getChestAllowedWeaponPool, getDailyMineQuotaStatus, getHeroActiveLoadout, getHeroBreakthroughCost, getHeroCombatStats, getHeroDefaultWeapon, getHeroMaxLevelForBreakthrough, getHeroMaxSlotCount, getHeroUpgradeCost, getMineToolUpgradeCost, getNextPickaxeTierConfig, getNpcShardsRequired, getPickaxeTierConfig, getTutorialUiFlags, getWeaponBreakthroughCost, getWeaponMaxLevelForBreakthrough, getWeaponShardsRequired, getWeaponUpgradeCoins, getWeaponUpgradeCost, isDefaultHeroWeapon, isMineTierUnlocked, pickWeaponByChestOdds } from "../data/gameData";
import { getTodayKey, createCanvasElement } from "../utils/adapter";
import { soundFX } from "../utils/sound";
import * as cloudSave from "../utils/cloudSave";
import { calculateAccumulatedIdleRewards, rollWeaponShardDistribution } from "../utils/idleSystem";
import { getStaminaRegenStatus, spendBattleStamina } from "../utils/staminaSystem";
import { getHeroClassAvatarImage, getImage, getShopGraphic } from "../utils/spriteLoader";
import { FONT_NUM, FONT_STACK, draw3DButton, drawCoverImage, drawHeroIcon, drawLockBadgeIcon, drawOutlinedText, drawResourceIcon, drawShardIcon, drawTutorialGuideArrow, drawVectorIcon, getRarityColors, makeLinearGradient } from "../utils/canvasUi";
import { renderLobbyModals } from "./lobbyModals";
import { renderHomelandTab, updateHomelandState } from "./idleModal";
import { renderHeroDeployPanel } from "./heroDeployPanel";
import { applyAltarStarterGift } from "../utils/altarGuide";
import { drawHomelandTopBar } from "../utils/homelandTopBar";

class LobbyScreen {
  constructor(save, onUpdateSave, onStartBattle, onResetSave, onReplaceSave, options = {}) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onStartBattle = onStartBattle;
    this.onResetSave = onResetSave;
    this.onReplaceSave = onReplaceSave;
    this.onLaunchTutorialStage = options.onLaunchTutorialStage || null;
    this.onEnterAltarMap = options.onEnterAltarMap || null;
    this.onEnterMistMap = options.onEnterMistMap || null;
    this.onEnterPierMap = options.onEnterPierMap || null;
    this.onEnterMineMap = options.onEnterMineMap || null;

    const forcedTab = options.forcedTab;
    this.activeTab = forcedTab === 'UPGRADE' || forcedTab === 'SHOP' ? forcedTab : 'IDLE';
    this.modal = 'NONE';
    this.selectedHeroInspect = null;
    this.pendingAdAction = null;
    this.pendingDiamondPack = null;
    this.rewardShowcase = null;
    this.showStaminaCountdown = false;
    this.showShopGuideHint = false;
    this.toastMsg = options.initialToast || null;
    this.toastTimer = options.initialToast ? 3.2 : 0;
    this.animTime = 0;

    this.cloudBusy = null;
    this.cloudMeta = null;
    this.cloudNotice = null;

    const currentStage = STAGES.find((s) => s.globalStage === save.selectedStage) || STAGES[0];
    this.viewingMapId = currentStage.mapId;

    this.arsenalScroll = { offset: 0, maxScroll: 0 };
    this.shopScroll = { offset: 0, maxScroll: 0 };
    this.codexScroll = { offset: 0, maxScroll: 0 };
    this.idleScroll = { offset: 0, maxScroll: 0 };
    this.heroInspectScroll = { offset: 0, maxScroll: 0 };
    this.helpModalScroll = { offset: 0, maxScroll: 0 };
    this.rewardScroll = { offset: 0, maxScroll: 0 };
    this._lastModalKey = '';

    this.homelandState = {
      pan: { x: 0, y: 0, zoom: 1, zoomDefaulted: false, initialized: false, minX: 0, maxX: 0, minY: 0, maxY: 0 },
      simPositions: {},
      simClockMs: 0,
      nextSurpriseRollMs: 30000 + Math.floor(Math.random() * 20000),
      floatingPopups: [],
      unlockAnim: null,
      featureCutscene: null,
      npcWelcomeCutscene: null,
      mineIntroCutscene: null,
      ruinsIntroCutscene: null,
      mistIntroCutscene: null,
      mineGuideStep: null,
      mineSelectedTierId: null,
      mineModalTab: 'explore',
      tutorialBubbleStep: 0,
      lastTutorialStep: null,
      awaitingTutorialReward: false,
      earlyEncourageBeat: 0,
      earlyEncourageDismissed: false,
      hudAnchors: {},
      filterMode: 'all',
      inspectNpc: null,
      inspectLandmark: null,
      showRosterModal: false,
      rosterScroll: { offset: 0, maxScroll: 0 },
      mistModalTab: 'explore',
      mistExpedition: null,
      mistResearchScroll: { offset: 0, maxScroll: 0 },
      pierModalTab: 'fish',
      pierFishState: null,
      pierRelicScroll: { offset: 0, maxScroll: 0 },
    };
  }

  hasBlockingModal() {
    const hs = this.homelandState;
    return Boolean(
      this.selectedHeroInspect ||
        (this.modal && this.modal !== 'NONE') ||
        this.pendingDiamondPack ||
        this.pendingAdAction ||
        this.rewardShowcase ||
        (this.activeTab === 'IDLE' &&
          hs &&
          (hs.showRosterModal ||
            hs.inspectNpc ||
            hs.inspectLandmark ||
            hs.featureCutscene ||
            hs.npcWelcomeCutscene ||
            hs.mineIntroCutscene ||
            hs.ruinsIntroCutscene ||
            hs.mistIntroCutscene ||
            (hs.unlockAnim &&
              (hs.unlockAnim.phase === 'POPUP' || hs.unlockAnim.phase === 'FLYING'))))
    );
  }

  setSave(nextSave) {
    this.save = nextSave;
    if (
      nextSave &&
      (nextSave.tutorialStep === 'HOMELAND_1' ||
        nextSave.tutorialStep === 'HOMELAND_2' ||
        nextSave.tutorialStep === 'HOMELAND_3_ENCOURAGE')
    ) {
      this.activeTab = 'IDLE';
    }
  }

  get todayKey() {
    return getTodayKey();
  }

  get uiFlags() {
    return getTutorialUiFlags(this.save.tutorialStep);
  }

  get isTutorialDone() {
    return this.save.tutorialStep === 'DONE';
  }

  get hasShopUnlocked() {
    return this.isTutorialDone && (this.save.unlockedFeatures || []).includes('shop');
  }

  get hasCheckinUnlocked() {
    return this.isTutorialDone && (this.save.unlockedFeatures || []).includes('checkin');
  }

  get canSpawnSurprise() {
    return (this.dailyBought.town_surprise || 0) < 6;
  }

  get currentStage() {
    return STAGES.find((s) => s.globalStage === this.save.selectedStage) || STAGES[0];
  }

  get mapCfg() {
    return MAPS.find((m) => m.id === this.viewingMapId) || MAPS[0];
  }

  get mapStages() {
    return STAGES.filter((s) => s.mapId === this.mapCfg.id);
  }

  get mapClearedCount() {
    return this.mapStages.filter((s) => this.save.clearedStages.includes(s.globalStage)).length;
  }

  get mapProgressPct() {
    return Math.round((this.mapClearedCount / 5) * 100);
  }

  get canCheckIn() {
    return this.save.lastCheckInDate !== this.todayKey;
  }

  get dailyBought() {
    return this.save.dailyDate === this.todayKey ? this.save.dailyShopBought || {} : {};
  }

  get hasFreeShopClaims() {
    if (!this.hasShopUnlocked) return false;
    const bought = this.dailyBought;
    if ((bought.chest_normal_free || 0) < 1) return true;
    return DAILY_SHOP_ITEMS.some((item) => {
      if (
        item.id === 'ad_gems_pack' ||
        item.id === 'ad_coins_pack' ||
        item.id === 'gem_coins_chest' ||
        (!ADS_ENABLED && item.currency === 'ad')
      ) {
        return false;
      }
      const freeLimit = item.freeDailyLimit || 0;
      return freeLimit > 0 && (bought[item.id] || 0) < Math.min(freeLimit, item.dailyLimit);
    });
  }

  get shopLevel() {
    return this.save.shopLevel || 1;
  }

  get shopExp() {
    return this.save.shopExp || 0;
  }

  get shopExpMax() {
    return this.shopLevel * 400;
  }

  showToast(msg) {
    this.toastMsg = msg;
    this.toastTimer = 2.4;
  }

  refreshCloudMeta() {
    cloudSave.getCloudMeta().then((res) => {
      if (res && res.ok && res.data) {
        this.cloudMeta = res.data;
        if (!res.data.exists) {
          this.cloudNotice = '云端暂无存档，可点击上传同步当前进度';
        }
      } else if (res && res.message) {
        this.cloudNotice = res.message;
      }
    });
  }

  syncUploadCloud() {
    if (this.cloudBusy) return;
    soundFX.playClick();
    this.cloudBusy = 'upload';
    this.cloudNotice = '正在上传存档到微信云端...';
    cloudSave.uploadSave(this.save).then((res) => {
      this.cloudBusy = null;
      this.cloudNotice = res.message;
      if (res.ok) {
        this.cloudMeta = {
          exists: true,
          updatedAt: res.updatedAt,
          stage: res.stage || this.save.selectedStage,
          unlockedCount: res.unlockedCount || this.save.unlockedHeroes.length,
        };
      }
      this.showToast(res.message);
    });
  }

  syncDownloadCloud() {
    if (this.cloudBusy) return;
    soundFX.playClick();
    this.cloudBusy = 'download';
    this.cloudNotice = '正在从微信云端拉取存档...';
    cloudSave.downloadSave().then((res) => {
      this.cloudBusy = null;
      this.cloudNotice = res.message;
      if (res.ok && res.data) {
        let nextSave = res.data;
        if (this.onReplaceSave) {
          nextSave = this.onReplaceSave(res.data);
        } else {
          this.onUpdateSave((prev) => ({ ...prev, ...res.data }));
        }
        const restoredStage = STAGES.find((s) => s.globalStage === nextSave.selectedStage) || STAGES[0];
        this.viewingMapId = restoredStage.mapId;
        this.cloudMeta = {
          exists: true,
          updatedAt: res.updatedAt,
          stage: restoredStage.globalStage,
          unlockedCount: (nextSave.unlockedHeroes || []).length,
        };
        soundFX.playPop();
      }
      this.showToast(res.message);
    });
  }

  update(dt) {
    this.animTime += dt;
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastMsg = null;
    }
    if (this.pendingAdAction && this.pendingAdAction.secondsLeft > 0) {
      this.pendingAdAction.secondsLeft = Math.max(0, this.pendingAdAction.secondsLeft - dt);
    }
    if (this.activeTab === 'IDLE') {
      updateHomelandState(this, dt);
    }
  }

  handleSelectStage(globalStage) {
    if (globalStage > this.save.maxUnlockedStage) {
      soundFX.playDamage();
      this.showToast(`请先通关第 ${globalStage - 1} 关解锁`);
      return;
    }
    soundFX.playClick();
    this.onUpdateSave((prev) => ({ ...prev, selectedStage: globalStage }));
  }

  handleCheckIn() {
    if (!this.canCheckIn) {
      this.showToast('今日已完成签到');
      return;
    }
    const rewardIdx = this.save.checkInCount % CHECK_IN_REWARDS.length;
    const isFirstCycle = (this.save.checkInCount || 0) < CHECK_IN_REWARDS.length;
    const reward = getCheckInRewardForCycle(rewardIdx, isFirstCycle);
    const today = this.todayKey;
    soundFX.playChestUnlock();

    if (reward.type === 'weapon') {
      const heroId = reward.heroId;
      const alreadyOwned = (this.save.unlockedHeroes || []).includes(heroId);
      const shardBonus = reward.shardFallback || 10;
      this.onUpdateSave((prev) => {
        const next = {
          ...prev,
          checkInCount: prev.checkInCount + 1,
          lastCheckInDate: today,
        };
        if (!(prev.unlockedHeroes || []).includes(heroId)) {
          next.unlockedHeroes = [...(prev.unlockedHeroes || []), heroId];
          next.heroLevels = { ...(prev.heroLevels || {}), [heroId]: 1 };
        } else {
          next.weaponShards = {
            ...(prev.weaponShards || {}),
            [heroId]: ((prev.weaponShards && prev.weaponShards[heroId]) || 0) + shardBonus,
          };
        }
        return next;
      });
      this.rewardShowcase = {
        title: '签到奖励已到账',
        subtitle: `七日签到 · 第 ${reward.day} 天武器奖励`,
        items: [
          {
            type: 'hero',
            heroId,
            label: (HEROES[heroId] && HEROES[heroId].name) || reward.label,
            amountText: alreadyOwned ? `碎片 +${shardBonus}` : '新武器解锁',
          },
        ],
      };
      return;
    }

    this.onUpdateSave((prev) => ({
      ...prev,
      checkInCount: prev.checkInCount + 1,
      lastCheckInDate: today,
      coins: reward.type === 'coins' ? prev.coins + reward.amount : prev.coins,
      gems: reward.type === 'gems' ? prev.gems + reward.amount : prev.gems,
      stamina:
        reward.type === 'stamina'
          ? Math.min(prev.maxStamina + 20, prev.stamina + reward.amount)
          : prev.stamina,
      tickets: reward.type === 'tickets' ? prev.tickets + reward.amount : prev.tickets,
    }));

    const iconType =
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

    this.rewardShowcase = {
      title: '签到奖励已到账',
      subtitle: `七日签到 · 第 ${reward.day} 天补给`,
      items: [{ type: iconType, label: unitLabel, amountText: `+${reward.amount}` }],
    };
  }

  _applyIdleRewardBundle(rewards, title, subtitle, extraUpdate) {
    const shardDist = rollWeaponShardDistribution(
      rewards.weaponShards,
      this.save.unlockedHeroes,
      this.shopLevel
    );
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => {
      const nextShards = { ...(prev.weaponShards || {}) };
      Object.keys(shardDist).forEach((hid) => {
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

    const items = [];
    if (rewards.coins > 0) items.push({ type: 'coin', label: '金币', amountText: `+${rewards.coins}` });
    if (rewards.gems > 0) items.push({ type: 'gem', label: '钻石', amountText: `+${rewards.gems}` });
    Object.keys(shardDist).forEach((hid) => {
      const amt = shardDist[hid] || 0;
      if (amt > 0 && HEROES[hid]) {
        items.push({ type: 'hero', heroId: hid, label: `${HEROES[hid].name}碎片`, amountText: `+${amt}` });
      }
    });
    if (rewards.stamina > 0) items.push({ type: 'meat', label: '体力', amountText: `+${rewards.stamina}` });
    if (rewards.tickets > 0) items.push({ type: 'ticket', label: '试炼券', amountText: `+${rewards.tickets}` });

    this.rewardShowcase = { title, subtitle, items };
  }

  handleClaimIdle() {
    const now = Date.now();
    const summary = calculateAccumulatedIdleRewards(this.save, now);
    const { rewards } = summary;
    const activeCount = (this.save.unlockedNpcs || []).length;
    const totalRes =
      rewards.coins + rewards.gems + rewards.weaponShards + rewards.stamina + rewards.tickets;
    if (activeCount === 0) {
      soundFX.playDamage();
      this.showToast('营地暂无获救伙伴，请先前往关卡营救！');
      return;
    }
    if (totalRes <= 0) {
      soundFX.playClick();
      this.showToast('家园积累时间较短，暂未产出整份资源');
      return;
    }
    this._applyIdleRewardBundle(
      rewards,
      '家园收益已到账',
      `已有 ${activeCount} 名城镇伙伴自动产出`,
      () => ({ idleLastClaimAt: now })
    );
  }

  handleClaimSurpriseBonus(npcId, bonus) {
    soundFX.playChestUnlock();
    const today = this.todayKey;
    this.onUpdateSave((prev) => {
      const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
      const nextShards = { ...(prev.weaponShards || {}) };
      if (bonus.type === 'weaponShard' && bonus.heroId) {
        nextShards[bonus.heroId] = (nextShards[bonus.heroId] || 0) + bonus.amount;
      }
      return {
        ...prev,
        dailyDate: today,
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
    this.showToast(`「${NPCS[npcId].name}」带来惊喜：${bonus.label}`);
  }

  handleCompleteFeatureUnlock(featureId) {
    this.onUpdateSave((prev) => ({
      ...prev,
      pendingFeatureUnlocks: (prev.pendingFeatureUnlocks || []).filter((id) => id !== featureId),
      guidedFeature: featureId,
    }));
  }

  handleCompleteNpcWelcome(npcId) {
    this.onUpdateSave((prev) => ({
      ...prev,
      pendingNpcWelcomes: (prev.pendingNpcWelcomes || []).filter((id) => id !== npcId),
    }));
  }

  handleDismissFeatureGuide(featureId) {
    if (featureId === 'shop') {
      this.showShopGuideHint = true;
    }
    this.onUpdateSave((prev) =>
      prev.guidedFeature === featureId ? { ...prev, guidedFeature: null } : prev
    );
  }

  handleTutorialSubStepChange(subStep) {
    this.onUpdateSave((prev) =>
      prev.tutorialSubStep === subStep ? prev : { ...prev, tutorialSubStep: subStep }
    );
  }

  dismissRewardShowcase() {
    const cb = this.rewardShowcase && this.rewardShowcase.onClose;
    this.rewardShowcase = null;
    if (cb) cb();
  }

  handleTriggerTutorialRewardShowcase(phase, onClosed) {
    soundFX.playChestUnlock();
    if (phase === 'HOMELAND_1') {
      this.onUpdateSave((prev) => {
        const claimed = prev.tutorialRewardClaimedSteps || [];
        const alreadyClaimed = claimed.includes('HOMELAND_1');
        const unlocked = prev.unlockedHeroes.includes('needle')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'needle'];
        const equipped = prev.equippedSlots.includes('needle')
          ? prev.equippedSlots
          : [...prev.equippedSlots, 'needle'].slice(0, 4);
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
      this.rewardShowcase = {
        title: '获得家园谢礼',
        subtitle: '阿木递上塔楼珍藏的新武器与金币',
        giverNpcId: (this.save.unlockedNpcs && this.save.unlockedNpcs[0]) || 'npc_scout',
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
      };
      return;
    }

    if (phase === 'HOMELAND_2') {
      this.onUpdateSave((prev) => {
        const claimed = prev.tutorialRewardClaimedSteps || [];
        const alreadyClaimed = claimed.includes('HOMELAND_2');
        const unlocked = prev.unlockedHeroes.includes('sausage')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'sausage'];
        return {
          ...prev,
          coins: alreadyClaimed ? prev.coins : prev.coins + 180,
          unlockedHeroes: unlocked,
          heroLevels: { ...prev.heroLevels, sausage: prev.heroLevels.sausage || 1 },
          tutorialSubStep: 3,
          tutorialRewardClaimedSteps: alreadyClaimed ? claimed : [...claimed, 'HOMELAND_2'],
        };
      });
      this.rewardShowcase = {
        title: '获得风车镇谢礼',
        subtitle: '小艾送来全新穿刺武器与巡逻补给',
        giverNpcId:
          (this.save.unlockedNpcs &&
            this.save.unlockedNpcs[this.save.unlockedNpcs.length - 1]) ||
          'npc_forager',
        items: [
          {
            type: 'hero',
            heroId: 'sausage',
            label: HEROES.sausage.name,
            amountText: '解锁新武器',
          },
          { type: 'coin', label: '金币', amountText: '+180' },
        ],
        onClose: onClosed,
      };
      return;
    }

    // HOMELAND_3_ENCOURAGE：NPC 恰好给够「强化武器一次」所需的材料（按当前装备武器的实际成本计算），
    // 不在引导之外的任何阶段提前发放强化材料。
    const equippedWeapons = (this.save.equippedSlots || []).filter(
      (id) => id && !isDefaultHeroWeapon(id)
    );
    const upgradeTargets = equippedWeapons.length ? equippedWeapons : ['sausage'];
    let materialNeed = { tier: 'green', amount: 2 * MATERIAL_ECONOMY_MULTIPLIER };
    upgradeTargets.forEach((wid) => {
      const lv = (this.save.heroLevels && this.save.heroLevels[wid]) || 1;
      const bt = (this.save.weaponBreakthroughs && this.save.weaponBreakthroughs[wid]) || 0;
      const wall = lv >= getWeaponMaxLevelForBreakthrough(bt) && lv < MAX_WEAPON_LEVEL && bt < 3;
      const c = wall ? getWeaponBreakthroughCost(wid, bt) : getWeaponUpgradeCost(wid, lv);
      const needIdx = (MATERIAL_TIERS[c.tier] && MATERIAL_TIERS[c.tier].tierIndex) || 1;
      const curIdx = (MATERIAL_TIERS[materialNeed.tier] && MATERIAL_TIERS[materialNeed.tier].tierIndex) || 1;
      if (needIdx > curIdx || (needIdx === curIdx && c.amount > materialNeed.amount)) {
        materialNeed = { tier: c.tier, amount: c.amount };
      }
    });
    const materialName = (MATERIAL_TIERS[materialNeed.tier] && MATERIAL_TIERS[materialNeed.tier].name) || '强化材料';

    this.onUpdateSave((prev) => {
      const claimed = prev.tutorialRewardClaimedSteps || [];
      const alreadyClaimed = claimed.includes('HOMELAND_3_ENCOURAGE');
      const trio = ['bullet', 'needle', 'sausage'];
      const unlocked = [...prev.unlockedHeroes];
      const levels = { ...prev.heroLevels };
      const equipped = [...prev.equippedSlots];
      const materials = { ...(prev.materials || {}) };
      trio.forEach((hid) => {
        if (!unlocked.includes(hid)) unlocked.push(hid);
        levels[hid] = levels[hid] || 1;
        if (!equipped.includes(hid) && equipped.length < 4) equipped.push(hid);
      });
      if (!alreadyClaimed) {
        materials[materialNeed.tier] = (materials[materialNeed.tier] || 0) + materialNeed.amount;
      }
      return {
        ...prev,
        unlockedHeroes: unlocked,
        heroLevels: levels,
        materials,
        equippedSlots: equipped.slice(0, 4),
        coins: Math.max(prev.coins, 240),
        tutorialSubStep: 3,
        tutorialRewardClaimedSteps: alreadyClaimed
          ? claimed
          : [...claimed, 'HOMELAND_3_ENCOURAGE'],
      };
    });
    this.rewardShowcase = {
      title: '获得工坊支援',
      subtitle: '乡亲们凑齐了刚好够强化一次的材料与金币！',
      giverNpcId: (this.save.unlockedNpcs && this.save.unlockedNpcs[0]) || 'npc_scout',
      items: [
        {
          type: 'material',
          tier: materialNeed.tier,
          label: materialName,
          amountText: `+${materialNeed.amount}`,
        },
        { type: 'coin', label: '强化金币', amountText: '+240' },
      ],
      onClose: onClosed,
    };
  }

  handleTutorialHomelandAction(phase) {
    if (phase === 'HOMELAND_1') {
      // 对话结束后不直接进战斗：标记待引导出击，由底部「出击」按钮上的箭头+提示强制引导玩家点击。
      this.onUpdateSave((prev) => {
        const unlocked = prev.unlockedHeroes.includes('needle')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'needle'];
        const equipped = prev.equippedSlots.includes('needle')
          ? prev.equippedSlots
          : [...prev.equippedSlots, 'needle'].slice(0, 4);
        return {
          ...prev,
          tutorialStep: 'STAGE_2',
          tutorialSubStep: 0,
          selectedStage: 2,
          maxUnlockedStage: Math.max(2, prev.maxUnlockedStage),
          unlockedHeroes: unlocked,
          equippedSlots: equipped,
          heroLevels: { ...prev.heroLevels, needle: prev.heroLevels.needle || 1 },
          stage2LaunchGuidePending: true,
        };
      });
      return;
    }

    if (phase === 'HOMELAND_2') {
      this.onUpdateSave((prev) => {
        const unlocked = prev.unlockedHeroes.includes('sausage')
          ? prev.unlockedHeroes
          : [...prev.unlockedHeroes, 'sausage'];
        return {
          ...prev,
          tutorialStep: 'HOMELAND_2_EQUIP',
          tutorialSubStep: 0,
          selectedStage: 3,
          maxUnlockedStage: Math.max(3, prev.maxUnlockedStage),
          unlockedHeroes: unlocked,
          heroLevels: { ...prev.heroLevels, sausage: prev.heroLevels.sausage || 1 },
        };
      });
      this.activeTab = 'IDLE';
      this.showToast('请点击左上角强化入口，将「香肠」装备上阵！');
      return;
    }

    // HOMELAND_3_ENCOURAGE -> unlock UPGRADE；材料已在收下奖励时按成本发放，这里只解锁武器与装备。
    this.onUpdateSave((prev) => {
      const trio = ['bullet', 'needle', 'sausage'];
      const unlocked = [...prev.unlockedHeroes];
      const levels = { ...prev.heroLevels };
      const equipped = [...prev.equippedSlots];
      trio.forEach((hid) => {
        if (!unlocked.includes(hid)) unlocked.push(hid);
        levels[hid] = levels[hid] || 1;
        if (!equipped.includes(hid) && equipped.length < 4) equipped.push(hid);
      });
      return {
        ...prev,
        unlockedHeroes: unlocked,
        heroLevels: levels,
        equippedSlots: equipped.slice(0, 4),
        coins: Math.max(prev.coins, 240),
        selectedStage: Math.max(4, prev.selectedStage),
        maxUnlockedStage: Math.max(4, prev.maxUnlockedStage),
        tutorialStep: 'FORCE_UPGRADE',
        tutorialSubStep: 0,
        tutorialUpgradedInForce: false,
      };
    });
    this.activeTab = 'IDLE';
    this.showToast('请点击左上角高亮入口，强化武器后再迎战第 4 关！');
  }

  handleSwitchHeroClass(classId) {
    if (!HERO_CLASSES[classId]) return;
    const unlocked = this.save.unlockedHeroClasses || ['gun'];
    if (!unlocked.includes(classId)) {
      const cfg = HERO_CLASSES[classId];
      this.showToast(`通关第 ${cfg.unlockStage} 关剧情解锁英雄「${cfg.name}」`);
      return;
    }
    soundFX.playClick();
    this.onUpdateSave((prev) => {
      const def = getHeroDefaultWeapon(classId);
      const heroLevels = { ...(prev.heroLevels || {}) };
      const weaponBreakthroughs = { ...(prev.weaponBreakthroughs || {}) };
      const hLv = (prev.heroCharacterLevels && prev.heroCharacterLevels[classId]) || 1;
      const hBt = (prev.heroCharacterBreakthroughs && prev.heroCharacterBreakthroughs[classId]) || 0;
      heroLevels[def] = hLv;
      weaponBreakthroughs[def] = hBt;
      return {
        ...prev,
        activeHeroClass: classId,
        avatarHeroClass: classId,
        avatarId: classId,
        heroLevels,
        weaponBreakthroughs,
        equippedSlots: getHeroActiveLoadout(prev),
      };
    });
  }

  handleUpgradeHeroClass(classId) {
    if (!HERO_CLASSES[classId]) return;
    const unlocked = this.save.unlockedHeroClasses || ['gun'];
    if (!unlocked.includes(classId)) {
      const cfg = HERO_CLASSES[classId];
      this.showToast(`通关第 ${cfg.unlockStage} 关剧情解锁「${cfg.name}」后方可强化`);
      return;
    }
    // FORCE_UPGRADE 的材料是定向发放给武器强化引导的：此时禁止挪去升英雄，
    // 否则 tutorialUpgradedInForce 永远不会置位，引导会卡死。
    if (this.save.tutorialStep === 'FORCE_UPGRADE' && !this.save.tutorialUpgradedInForce) {
      soundFX.playDamage();
      this.showToast('请先按引导完成武器强化，再强化英雄');
      return;
    }
    const lv = (this.save.heroCharacterLevels && this.save.heroCharacterLevels[classId]) || 1;
    const bt = (this.save.heroCharacterBreakthroughs && this.save.heroCharacterBreakthroughs[classId]) || 0;
    const atWall = lv >= getHeroMaxLevelForBreakthrough(bt) && lv < MAX_HERO_LEVEL && bt < 3;
    const cost = atWall
      ? getHeroBreakthroughCost(classId, bt)
      : getHeroUpgradeCost(classId, lv);
    if ((this.save.materials?.[cost.tier] || 0) < cost.amount) {
      this.showToast(`${MATERIAL_TIERS[cost.tier].name}不足！`);
      return;
    }
    if (this.save.coins < cost.coins) {
      this.showToast('金币不足！');
      return;
    }
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => {
      const curLv = (prev.heroCharacterLevels && prev.heroCharacterLevels[classId]) || 1;
      const curBt = (prev.heroCharacterBreakthroughs && prev.heroCharacterBreakthroughs[classId]) || 0;
      const wall = curLv >= getHeroMaxLevelForBreakthrough(curBt) && curLv < MAX_HERO_LEVEL && curBt < 3;
      const c = wall
        ? getHeroBreakthroughCost(classId, curBt)
        : getHeroUpgradeCost(classId, curLv);
      if ((prev.materials?.[c.tier] || 0) < c.amount || prev.coins < c.coins) return prev;
      const nextLv = wall ? curLv : curLv + 1;
      const nextBt = wall ? curBt + 1 : curBt;
      const def = getHeroDefaultWeapon(classId);
      return {
        ...prev,
        coins: prev.coins - c.coins,
        materials: { ...(prev.materials || {}), [c.tier]: (prev.materials?.[c.tier] || 0) - c.amount },
        heroCharacterLevels: { ...(prev.heroCharacterLevels || {}), [classId]: nextLv },
        heroCharacterBreakthroughs: { ...(prev.heroCharacterBreakthroughs || {}), [classId]: nextBt },
        heroLevels: { ...(prev.heroLevels || {}), [def]: nextLv },
        weaponBreakthroughs: { ...(prev.weaponBreakthroughs || {}), [def]: nextBt },
      };
    });
    this.showToast(atWall ? `突破至 ${bt + 1} 阶！` : `${HERO_CLASSES[classId].name} 升至 Lv.${lv + 1}！`);
  }

  handleEquipClassWeapon(weaponId, slotIdx) {
    if (isDefaultHeroWeapon(weaponId)) return;
    const cap = getHeroMaxSlotCount(this.save);
    if (slotIdx >= cap) {
      this.showToast(slotIdx === 2 ? '3号槽：通关第4关或突破 I 阶解锁' : '4号槽：通关第6关或突破 II 阶解锁');
      return;
    }
    if (!(this.save.unlockedHeroes || []).includes(weaponId)) {
      this.showToast(`请先解锁「${HEROES[weaponId].name}」`);
      return;
    }
    soundFX.playClick();
    this.onUpdateSave((prev) => {
      const realCap = getHeroMaxSlotCount(prev);
      const cur = [...getHeroActiveLoadout(prev)];
      const existingIdx = cur.indexOf(weaponId);
      if (existingIdx >= 0 && existingIdx !== slotIdx) {
        const displaced = cur[slotIdx];
        cur[slotIdx] = weaponId;
        if (displaced) cur[existingIdx] = displaced;
        else cur.splice(existingIdx, 1);
      } else {
        while (cur.length <= slotIdx && cur.length < realCap) cur.push(weaponId);
        cur[slotIdx] = weaponId;
      }
      const deduped = [];
      cur.forEach((id) => {
        if (HEROES[id] && !isDefaultHeroWeapon(id) && !deduped.includes(id)) deduped.push(id);
      });
      return { ...prev, equippedSlots: deduped.slice(0, realCap) };
    });
  }

  // 对齐 H5 HeroDeployModal handleUnequipSlot：卸下指定槽位的武器
  handleUnequipClassSlot(slotIdx) {
    const loadout = getHeroActiveLoadout(this.save);
    const removed = loadout[slotIdx];
    if (!removed) return;
    soundFX.playClick();
    this.onUpdateSave((prev) => {
      const cur = [...getHeroActiveLoadout(prev)];
      cur.splice(slotIdx, 1);
      return { ...prev, equippedSlots: cur };
    });
    this.showToast(`已卸下「${HEROES[removed].name}」`);
  }

  handleUpgradeNpc(npcId) {
    const cfg = NPCS[npcId];
    if (!(this.save.unlockedNpcs || []).includes(npcId)) {
      soundFX.playDamage();
      this.showToast(`尚未营救「${cfg.name}」`);
      return;
    }
    const lv = (this.save.npcLevels && this.save.npcLevels[npcId]) || 1;
    if (lv >= NPC_MAX_LEVEL) {
      soundFX.playClick();
      this.showToast(`「${cfg.name}」已达最高等级 Lv.${NPC_MAX_LEVEL}`);
      return;
    }
    const req = getNpcShardsRequired(lv);
    const cur = (this.save.npcShards && this.save.npcShards[npcId]) || 0;
    if (cur < req) {
      soundFX.playDamage();
      this.showToast(`碎片不足（需要 ${req} 个「${cfg.name}」碎片，重复营救可获得）`);
      return;
    }
    soundFX.playGateBuff();
    this.onUpdateSave((prev) => {
      const prevLv = (prev.npcLevels && prev.npcLevels[npcId]) || 1;
      const prevShards = (prev.npcShards && prev.npcShards[npcId]) || 0;
      const need = getNpcShardsRequired(prevLv);
      if (prevLv >= NPC_MAX_LEVEL || prevShards < need) return prev;
      return {
        ...prev,
        npcLevels: { ...(prev.npcLevels || {}), [npcId]: prevLv + 1 },
        npcShards: { ...(prev.npcShards || {}), [npcId]: prevShards - need },
      };
    });
    this.showToast(`「${cfg.name}」升至 Lv.${lv + 1}，家园产出效率提升！`);
  }

  handleUpgradeHero(heroId) {
    const hero = HEROES[heroId];
    if (isDefaultHeroWeapon(heroId)) {
      this.showToast('默认武器请通过英雄升级与突破成长');
      return;
    }
    if (!this.save.unlockedHeroes.includes(heroId)) return;
    const lv = (this.save.heroLevels && this.save.heroLevels[heroId]) || 1;
    const bt = (this.save.weaponBreakthroughs && this.save.weaponBreakthroughs[heroId]) || 0;
    const atWall = lv >= getWeaponMaxLevelForBreakthrough(bt) && lv < MAX_WEAPON_LEVEL && bt < 3;
    const cost = atWall
      ? getWeaponBreakthroughCost(heroId, bt)
      : getWeaponUpgradeCost(heroId, lv);
    if ((this.save.materials?.[cost.tier] || 0) < cost.amount) {
      this.showToast(`${MATERIAL_TIERS[cost.tier].name}不足！`);
      return;
    }
    if (atWall && ((this.save.weaponShards && this.save.weaponShards[heroId]) || 0) < (cost.shards || 0)) {
      this.showToast(`${hero.name}碎片不足（需要 ${cost.shards}）！`);
      return;
    }
    if (this.save.coins < cost.coins) {
      this.showToast('金币不足！');
      return;
    }
    soundFX.playGateBuff();
    this.onUpdateSave((prev) => {
      const curLv = (prev.heroLevels && prev.heroLevels[heroId]) || 1;
      const curBt = (prev.weaponBreakthroughs && prev.weaponBreakthroughs[heroId]) || 0;
      const wall = curLv >= getWeaponMaxLevelForBreakthrough(curBt) && curLv < MAX_WEAPON_LEVEL && curBt < 3;
      const c = wall ? getWeaponBreakthroughCost(heroId, curBt) : getWeaponUpgradeCost(heroId, curLv);
      const curShards = (prev.weaponShards && prev.weaponShards[heroId]) || 0;
      if ((prev.materials?.[c.tier] || 0) < c.amount || prev.coins < c.coins) return prev;
      if (wall && curShards < (c.shards || 0)) return prev;
      const forceTutorial = prev.tutorialStep === 'FORCE_UPGRADE' && !wall;
      return {
        ...prev,
        coins: prev.coins - c.coins,
        materials: { ...(prev.materials || {}), [c.tier]: (prev.materials?.[c.tier] || 0) - c.amount },
        weaponShards: wall
          ? { ...(prev.weaponShards || {}), [heroId]: curShards - (c.shards || 0) }
          : prev.weaponShards,
        heroLevels: { ...(prev.heroLevels || {}), [heroId]: wall ? curLv : curLv + 1 },
        weaponBreakthroughs: { ...(prev.weaponBreakthroughs || {}), [heroId]: wall ? curBt + 1 : curBt },
        tutorialUpgradedInForce: forceTutorial ? true : prev.tutorialUpgradedInForce,
        tutorialSubStep: forceTutorial ? 0 : prev.tutorialSubStep,
      };
    });
  }

  handleUnlockByShards(heroId) {
    const hero = HEROES[heroId];
    if (this.save.unlockedHeroes.includes(heroId)) return;
    const reqShards = getWeaponShardsRequired(1);
    const curShards = (this.save.weaponShards && this.save.weaponShards[heroId]) || 0;
    if (curShards < reqShards) {
      soundFX.playDamage();
      this.showToast(`需要 ${reqShards} 个碎片才能合成解锁`);
      return;
    }
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => {
      if (prev.unlockedHeroes.includes(heroId)) return prev;
      return {
        ...prev,
        unlockedHeroes: [...prev.unlockedHeroes, heroId],
        heroLevels: { ...prev.heroLevels, [heroId]: prev.heroLevels[heroId] || 1 },
        weaponShards: {
          ...(prev.weaponShards || {}),
          [heroId]: Math.max(0, ((prev.weaponShards && prev.weaponShards[heroId]) || 0) - reqShards),
        },
      };
    });
    this.showToast(`恭喜解锁新武器「${hero.name}」！`);
  }

  handleEquipToSlot(heroId, targetIdx) {
    this.handleEquipClassWeapon(heroId, targetIdx);
  }

  openAdShopItem(item) {
    if (!ADS_ENABLED) {
      this.showToast('广告功能暂未开放');
      return;
    }
    this.pendingAdAction = {
      title: item.title,
      rewardText: item.subtitle,
      secondsLeft: 3,
      onClaim: () => this.applyShopReward(item),
    };
  }

  applyShopReward(item) {
    const pickedHero =
      this.save.unlockedHeroes[Math.floor(Math.random() * this.save.unlockedHeroes.length)] || 'needle';
    const alreadyHasCaishen = this.save.unlockedHeroes.includes('caishen');
    const alreadyHasIcetea = this.save.unlockedHeroes.includes('icetea');
    const today = this.todayKey;

    this.onUpdateSave((prev) => {
      const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
      const freeLimit = item.freeDailyLimit || 0;
      const isFreeClaim = freeLimit > 0 && (prevBought[item.id] || 0) < freeLimit;
      const nextBought = {
        ...prevBought,
        [item.id]: (prevBought[item.id] || 0) + 1,
      };
      const next = {
        ...prev,
        dailyDate: today,
        dailyShopBought: nextBought,
      };
      if (!isFreeClaim && item.currency === 'coins') next.coins -= item.price;
      if (!isFreeClaim && item.currency === 'gems') next.gems -= item.price;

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
            icetea: ((next.weaponShards && next.weaponShards.icetea) || 0) + 10,
          };
        }
      } else if (item.rewardType === 'caishen_hero') {
        if (!next.unlockedHeroes.includes('caishen')) {
          next.unlockedHeroes = [...next.unlockedHeroes, 'caishen'];
          next.heroLevels = { ...next.heroLevels, caishen: 1 };
        } else {
          next.weaponShards = {
            ...(next.weaponShards || {}),
            caishen: ((next.weaponShards && next.weaponShards.caishen) || 0) + 10,
          };
        }
      }
      return next;
    });

    const showcaseItems =
      item.rewardType === 'icetea_hero'
        ? [{ type: 'hero', heroId: 'icetea', label: HEROES.icetea.name, amountText: alreadyHasIcetea ? '碎片 +10' : '新武器解锁' }]
        : item.rewardType === 'caishen_hero'
          ? [{ type: 'hero', heroId: 'caishen', label: HEROES.caishen.name, amountText: alreadyHasCaishen ? '碎片 +10' : '新武器解锁' }]
          : item.rewardType === 'hero_upgrade'
            ? [{ type: 'hero', heroId: pickedHero, label: HEROES[pickedHero].name, amountText: '等级 +1' }]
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

    this.rewardShowcase = {
      title: '恭喜获得补给',
      subtitle: item.title,
      items: showcaseItems,
    };
  }

  handleBuyDailyItem(item) {
    this.showShopGuideHint = false;
    const bought = this.dailyBought[item.id] || 0;
    const freeLimit = item.freeDailyLimit || 0;
    const isFreeClaim = freeLimit > 0 && bought < freeLimit;
    if (bought >= item.dailyLimit) {
      soundFX.playDamage();
      this.showToast('今日限购次数已用完');
      return;
    }
    if (!isFreeClaim && item.currency === 'ad') {
      if (!ADS_ENABLED) return;
      soundFX.playClick();
      this.openAdShopItem(item);
      return;
    }
    if (!isFreeClaim && item.currency === 'coins' && this.save.coins < item.price) {
      soundFX.playDamage();
      this.showToast(`金币不足（需要 ${item.price}）`);
      return;
    }
    if (!isFreeClaim && item.currency === 'gems' && this.save.gems < item.price) {
      soundFX.playDamage();
      this.showToast(
        ADS_ENABLED
          ? `钻石不足（需要 ${item.price}，可看广告免费领）`
          : `钻石不足（需要 ${item.price}）`
      );
      return;
    }
    soundFX.playChestUnlock();
    this.applyShopReward(item);
  }

  executeOpenChest(variant, viaAd, viaFree = false) {
    const gemCost = variant === 'normal' ? 100 : 300;
    const expGain = variant === 'normal' ? 100 : 300;
    const adKey = variant === 'normal' ? 'chest_normal_ad' : 'chest_epic_ad';
    const freeKey = 'chest_normal_free';
    const coinBonus = variant === 'normal' ? 220 + this.shopLevel * 40 : 520 + this.shopLevel * 80;
    const ticketBonus = variant === 'normal' ? 1 : 3;

    const shopLv = this.shopLevel;
    const lockedPool = EQUIPPABLE_WEAPON_ORDER.filter(
      (id) => !this.save.unlockedHeroes.includes(id)
    );
    const allowedLockedPool = getChestAllowedWeaponPool(variant, shopLv, lockedPool);

    let unlockedWeapon = null;
    const directUnlockChance = variant === 'normal' ? 0.35 : 0.65;
    if (allowedLockedPool.length > 0 && Math.random() < directUnlockChance) {
      unlockedWeapon = pickWeaponByChestOdds(variant, shopLv, allowedLockedPool);
    }

    const equippablePool = (this.save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id));
    const allowedUnlockedPool = getChestAllowedWeaponPool(variant, shopLv, equippablePool);
    const allowedAllPool = getChestAllowedWeaponPool(variant, shopLv, EQUIPPABLE_WEAPON_ORDER);
    const shardPool =
      allowedUnlockedPool.length > 0
        ? allowedUnlockedPool
        : allowedAllPool.length > 0
          ? allowedAllPool
          : ['needle', 'wukong'];
    const shardPick1 = pickWeaponByChestOdds(variant, shopLv, shardPool) || shardPool[0];
    const shardAmt1 = variant === 'epic' ? 12 + Math.floor(Math.random() * 8) : 5 + Math.floor(Math.random() * 5);
    const shardPick2 =
      unlockedWeapon ||
      pickWeaponByChestOdds(variant, shopLv, allowedAllPool.length > 0 ? allowedAllPool : shardPool) ||
      shardPick1;
    const shardAmt2 = variant === 'epic' ? 8 + Math.floor(Math.random() * 6) : 3 + Math.floor(Math.random() * 4);
    const today = this.todayKey;

    this.onUpdateSave((prev) => {
      const prevLv = prev.shopLevel || 1;
      let nextLv = prevLv;
      let nextExp = (prev.shopExp || 0) + expGain;
      while (nextExp >= nextLv * 400) {
        nextExp -= nextLv * 400;
        nextLv += 1;
      }
      const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
      const nextBought = viaAd
        ? { ...prevBought, [adKey]: (prevBought[adKey] || 0) + 1 }
        : viaFree
          ? { ...prevBought, [freeKey]: (prevBought[freeKey] || 0) + 1 }
          : prevBought;
      const nextShards = { ...(prev.weaponShards || {}) };
      nextShards[shardPick1] = (nextShards[shardPick1] || 0) + shardAmt1;
      if (!unlockedWeapon) {
        nextShards[shardPick2] = (nextShards[shardPick2] || 0) + shardAmt2;
      }
      const next = {
        ...prev,
        gems: viaAd || viaFree ? prev.gems : Math.max(0, prev.gems - gemCost),
        coins: prev.coins + coinBonus,
        tickets: prev.tickets + ticketBonus,
        dailyDate: today,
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
      !this.save.unlockedHeroes.includes(shardPick2) &&
      (((this.save.weaponShards && this.save.weaponShards[shardPick2]) || 0) + shardAmt2 >=
        getWeaponShardsRequired(1));

    soundFX.playChestUnlock();
    const items = [
      { type: 'coin', label: '金币', amountText: `+${coinBonus}` },
      unlockedWeapon
        ? { type: 'hero', heroId: unlockedWeapon, label: HEROES[unlockedWeapon].name, amountText: '新武器解锁!' }
        : { type: 'hero', heroId: shardPick1, label: `${HEROES[shardPick1].name}碎片`, amountText: `+${shardAmt1}` },
      unlockedWeapon
        ? { type: 'hero', heroId: shardPick1, label: `${HEROES[shardPick1].name}碎片`, amountText: `+${shardAmt1}` }
        : {
            type: 'hero',
            heroId: shardPick2,
            label: unlockedByShards ? `${HEROES[shardPick2].name} (集齐解锁)` : `${HEROES[shardPick2].name}碎片`,
            amountText: `+${shardAmt2}`,
          },
      { type: 'ticket', label: '试炼券', amountText: `+${ticketBonus}` },
    ];

    this.rewardShowcase = {
      title: variant === 'normal' ? '开启普通宝箱' : '开启史诗宝箱',
      subtitle: `${variant === 'normal' ? '优秀武器补给' : '精良/传说武器抽卡'} · 商店经验 +${expGain}`,
      chestTier: variant === 'normal' ? 'wood' : 'diamond',
      items,
    };
  }

  handleOpenChest(variant, viaAd) {
    this.showShopGuideHint = false;
    const adKey = variant === 'normal' ? 'chest_normal_ad' : 'chest_epic_ad';
    const adLimit = variant === 'normal' ? 3 : 2;
    const gemCost = variant === 'normal' ? 100 : 300;
    if (viaAd) {
      if (!ADS_ENABLED) return;
      const used = this.dailyBought[adKey] || 0;
      if (used >= adLimit) {
        soundFX.playDamage();
        this.showToast(`今日免费广告开启次数已达上限 (${adLimit}/${adLimit})`);
        return;
      }
      soundFX.playClick();
      this.pendingAdAction = {
        title: variant === 'normal' ? '免费开启普通宝箱' : '免费开启史诗宝箱',
        rewardText:
          variant === 'normal'
            ? '观看视频即可免费开启普通宝箱，必得金币与武器碎片，有概率解锁稀有武器'
            : '观看视频即可免费开启史诗宝箱，高概率解锁稀有/神话武器与海量碎片',
        secondsLeft: 3,
        onClaim: () => this.executeOpenChest(variant, true),
      };
      return;
    }

    if (!viaAd && variant === 'normal' && (this.dailyBought.chest_normal_free || 0) < 1) {
      this.executeOpenChest('normal', false, true);
      return;
    }

    if (this.save.gems < gemCost) {
      soundFX.playDamage();
      this.showToast(`钻石不足（需要 ${gemCost} 钻石）`);
      return;
    }
    this.executeOpenChest(variant, false);
  }

  handleConfirmDiamondPack(pack) {
    this.showShopGuideHint = false;
    const isFirstBonus = !((this.save.firstRechargeClaimed || {})[pack.id]);
    const totalGems = pack.amount + (isFirstBonus ? pack.bonusAmount : 0);
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => ({
      ...prev,
      gems: prev.gems + totalGems,
      firstRechargeClaimed: {
        ...(prev.firstRechargeClaimed || {}),
        [pack.id]: true,
      },
    }));
    this.pendingDiamondPack = null;
    this.rewardShowcase = {
      title: '钻石补给到账',
      subtitle: isFirstBonus
        ? `首充双倍 · 获得 ${pack.amountLabel} + 赠送 ${pack.bonusLabel} 钻石`
        : `获得 ${pack.amountLabel} 钻石`,
      items: [{ type: 'gem', label: '钻石', amountText: `+${totalGems}` }],
    };
  }

  handleBuyCoinPack(pack) {
    this.showShopGuideHint = false;
    const today = this.todayKey;
    if (pack.currency === 'ad') {
      if (!ADS_ENABLED) return;
      const used = this.dailyBought[pack.id] || 0;
      const limit = pack.dailyLimit || 5;
      if (used >= limit) {
        soundFX.playDamage();
        this.showToast(`今日广告金币次数已用完 (${limit}/${limit})`);
        return;
      }
      soundFX.playClick();
      this.pendingAdAction = {
        title: `看广告领 ${pack.amountLabel} 金币`,
        rewardText: `观看简短视频立即领取 ${pack.amount} 金币`,
        secondsLeft: 3,
        onClaim: () => {
          soundFX.playChestUnlock();
          this.onUpdateSave((prev) => {
            const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
            return {
              ...prev,
              coins: prev.coins + pack.amount,
              dailyDate: today,
              dailyShopBought: { ...prevBought, [pack.id]: (prevBought[pack.id] || 0) + 1 },
            };
          });
          this.rewardShowcase = {
            title: '恭喜获得金币',
            subtitle: '金币商店补给',
            items: [{ type: 'coin', label: '金币', amountText: `+${pack.amount}` }],
          };
        },
      };
      return;
    }

    if (this.save.gems < pack.price) {
      soundFX.playDamage();
      this.showToast(`钻石不足（需要 ${pack.price} 钻石）`);
      return;
    }
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => ({
      ...prev,
      gems: Math.max(0, prev.gems - pack.price),
      coins: prev.coins + pack.amount,
    }));
    this.rewardShowcase = {
      title: '恭喜获得金币',
      subtitle: '金币商店兑换成功',
      items: [{ type: 'coin', label: '金币', amountText: `+${pack.amount}` }],
    };
  }

  handleLaunchGame(mode = 'normal') {
    this.showStaminaCountdown = false;
    if (mode === 'normal') {
      if (
        this.save.tutorialStep === 'HOMELAND_2_EQUIP' &&
        !getHeroActiveLoadout(this.save).includes('sausage')
      ) {
        soundFX.playDamage();
        this.showToast('请先前往「强化/上阵」装备「香肠」后再出战！');
        this._heroDeploy = null;
        this.activeTab = 'UPGRADE';
        return;
      }
      if (this.save.tutorialStep === 'FORCE_UPGRADE' && !this.save.tutorialUpgradedInForce) {
        soundFX.playDamage();
        this.showToast('请先前往「上阵」升级子弹后再出战！');
        this._heroDeploy = null; // 对齐 H5：重新进入时重建 state（force → ENHANCE）
        this.activeTab = 'UPGRADE';
        return;
      }
      if (this.save.selectedStage > this.save.maxUnlockedStage) {
        soundFX.playDamage();
        this.showToast(`请先通关前置关卡解锁第 ${this.save.selectedStage} 关`);
        return;
      }
      if (this.save.stamina < BATTLE_STAMINA_COST && this.save.tutorialStep === 'DONE') {
        soundFX.playDamage();
        const regen = getStaminaRegenStatus(this.save, Date.now());
        this.showToast(
          regen.isFullOrOver
            ? `体力不足（每次挑战需 ${BATTLE_STAMINA_COST} 点体力）`
            : `体力不足（需 ${BATTLE_STAMINA_COST} 点）· ${regen.nextLabel} 后回复 +1`
        );
        return;
      }
      soundFX.playClick();
      const staminaCharged =
        this.save.stamina >= BATTLE_STAMINA_COST ? BATTLE_STAMINA_COST : 0;
      this.onUpdateSave((prev) => ({
        ...spendBattleStamina(
          prev,
          prev.stamina >= BATTLE_STAMINA_COST ? BATTLE_STAMINA_COST : 0
        ),
        tutorialStep:
          prev.tutorialStep === 'HOMELAND_2_EQUIP'
            ? 'STAGE_3_LOSS'
            : prev.tutorialStep === 'FORCE_UPGRADE' && prev.tutorialUpgradedInForce
              ? 'STAGE_3_REMATCH'
              : prev.tutorialStep,
        stage3VictoryGuidePending:
          prev.selectedStage >= 4 ? false : prev.stage3VictoryGuidePending,
        stage2LaunchGuidePending: false,
      }));
      this.onStartBattle('normal', { staminaCharged });
    } else {
      if (!this.uiFlags.allowDungeonTab) return;
      if (this.save.tickets < 1) {
        soundFX.playDamage();
        this.showToast('入场券不足，可在每日商店购买');
        return;
      }
      soundFX.playClick();
      this.onUpdateSave((prev) => ({ ...prev, tickets: Math.max(0, prev.tickets - 1) }));
      this.onStartBattle('dungeon');
    }
  }

  handleCompleteMineIntroDialogue() {
    const mineLm = EXPLORATION_LANDMARKS.find((l) => l.id === 'mine') || EXPLORATION_LANDMARKS[0];
    const hs = this.homelandState;
    const tinkerPos = hs && hs.simPositions && hs.simPositions.npc_tinker;
    if (tinkerPos) {
      tinkerPos.mode = 'STROLLING';
      tinkerPos.moving = false;
      tinkerPos.chatter = null;
      tinkerPos.nextActionMs = (hs.simClockMs || 0) + 1200;
    }
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => {
      const grantStamina = prev.mineActivityGuidePending ? MINE_STAMINA_COST : 0;
      return {
        ...prev,
        mineActivityUnlocked: true,
        mineActivityGuidePending: false,
        stamina:
          grantStamina > 0
            ? Math.min((prev.maxStamina || 30) + 30, (prev.stamina || 0) + grantStamina)
            : prev.stamina,
      };
    });
    if (hs) {
      hs.mineIntroCutscene = null;
      hs.mineGuideStep = null;
      hs.inspectLandmark = null;
    }
    this.showToast(`收到铁锤的烤肉补给 +${MINE_STAMINA_COST} 体力！`);
    if (this.onEnterMineMap) {
      this.onEnterMineMap();
    } else if (hs) {
      hs.inspectLandmark = mineLm;
      hs.mineSelectedTierId = this.save.mineActivitySelectedTier || 1;
      hs.mineModalTab = 'explore';
    }
  }

  handleCompleteAltarIntroDialogue() {
    const hs = this.homelandState;
    const wasPendingGift = !this.save.altarStarterGranted;
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => applyAltarStarterGift(prev));
    if (hs) {
      hs.ruinsIntroCutscene = null;
      hs.inspectLandmark = null;
    }
    if (wasPendingGift) {
      this.showToast('获赠「微光炎印」+ 火焰碎片×16 + 粉尘×50！');
    }
    if (this.onEnterAltarMap) {
      this.onEnterAltarMap();
    }
  }

  handleCompleteMistIntroDialogue() {
    const hs = this.homelandState;
    const wasPendingGift = !this.save.mistStarterGranted;
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => {
      const herbs = { ...(prev.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 }) };
      if (!prev.mistStarterGranted) {
        herbs.moonleaf = (herbs.moonleaf || 0) + 6;
        herbs.sunspore = (herbs.sunspore || 0) + 2;
      }
      return {
        ...prev,
        mistHerbs: herbs,
        mistEssence: (prev.mistEssence || 0) + (prev.mistStarterGranted ? 0 : 30),
        mistGuidePending: false,
        mistGuideCompleted: true,
        mistStarterGranted: true,
      };
    });
    if (hs) {
      hs.mistIntroCutscene = null;
      hs.inspectLandmark = null;
    }
    if (wasPendingGift) {
      this.showToast('获赠月光叶×6 + 耀阳菇×2 + 迷雾精华×30！');
    }
    if (this.onEnterMistMap) {
      this.onEnterMistMap();
    }
  }

  handleSelectMineTier(tierId) {
    const tier = MINE_ACTIVITY_TIERS.find((t) => t.id === tierId);
    if (!tier) return;
    const reqStage = tier.unlockStage || 0;
    const unlocked = isMineTierUnlocked(tier, this.save.clearedStages);
    if (!unlocked) {
      soundFX.playDamage();
      this.showToast(`需通关主线第 ${reqStage} 关解锁「${tier.name}」`);
      return;
    }
    soundFX.playClick();
    if (this.homelandState) {
      this.homelandState.mineSelectedTierId = tier.id;
    }
    this.onUpdateSave((prev) => ({
      ...prev,
      mineActivitySelectedTier: tier.id,
    }));
  }

  handleStartMineActivity(tierId) {
    const tier =
      MINE_ACTIVITY_TIERS.find((t) => t.id === tierId) || MINE_ACTIVITY_TIERS[0];
    if (!this.save.mineActivityUnlocked) {
      soundFX.playDamage();
      this.showToast('推进至第 5 关后即可开启废弃矿洞探险');
      return;
    }
    const reqStage = tier.unlockStage || 0;
    const unlocked = isMineTierUnlocked(tier, this.save.clearedStages);
    if (!unlocked) {
      soundFX.playDamage();
      this.showToast(`需通关主线第 ${reqStage} 关解锁「${tier.name}」`);
      return;
    }
    const today = this.todayKey;
    const quota = getDailyMineQuotaStatus(this.save, today);
    if (!quota.canEnter) {
      soundFX.playDamage();
      if (this.homelandState) this.homelandState.mineGuideStep = null;
      this.showToast(`今日采掘次数已满 (${quota.used}/${quota.limit})，请明日重置后再来！`);
      return;
    }
    const curGems = Number.isFinite(Number(this.save.gems)) ? Number(this.save.gems) : 0;
    if (quota.staminaCost > 0 && this.save.stamina < quota.staminaCost) {
      soundFX.playDamage();
      if (this.homelandState) this.homelandState.mineGuideStep = null;
      const regen = getStaminaRegenStatus(this.save, Date.now());
      this.showToast(
        regen.isFullOrOver
          ? `体力不足（下矿探险需 ${quota.staminaCost} 点体力）`
          : `体力不足（需 ${quota.staminaCost} 点）· ${regen.nextLabel} 后回复 +1`
      );
      return;
    }
    if (quota.gemCost > 0 && curGems < quota.gemCost) {
      soundFX.playDamage();
      if (this.homelandState) this.homelandState.mineGuideStep = null;
      this.showToast(`钻石不足（下矿探险需 ${quota.gemCost} 钻石）`);
      return;
    }
    soundFX.playChestUnlock();
    if (this.homelandState) {
      this.homelandState.mineGuideStep = null;
      this.homelandState.mineIntroCutscene = null;
      this.homelandState.inspectLandmark = null;
    }
    this.onUpdateSave((prev) => {
      const sameDay = prev.dailyDate === today;
      const usedToday = sameDay ? Math.max(0, prev.mineDailyRunsUsed || 0) : 0;
      const prevQuota = getDailyMineQuotaStatus(prev, today);
      const nextBase = prevQuota.staminaCost > 0 ? spendBattleStamina(prev, prevQuota.staminaCost) : prev;
      const prevGems = Number.isFinite(Number(nextBase.gems)) ? Number(nextBase.gems) : 0;
      return {
        ...nextBase,
        gems: prevQuota.gemCost > 0 ? Math.max(0, prevGems - prevQuota.gemCost) : prevGems,
        dailyDate: today,
        dailyShopBought: sameDay ? prev.dailyShopBought || {} : {},
        idleQuickUsedToday: sameDay ? prev.idleQuickUsedToday || 0 : 0,
        mineDailyRunsUsed: usedToday + 1,
        mineActivityGuidePending: false,
        mineActivitySelectedTier: tier.id,
      };
    });
    this.onStartBattle('mine', { mineTierId: tier.id });
  }

  handleUpgradePickaxeTier() {
    const curTier = (this.save && this.save.minePickaxeTier) || 1;
    const nextCfg = getNextPickaxeTierConfig(curTier);
    if (!nextCfg) {
      soundFX.playClick();
      this.showToast('当前主力矿具已锻造至最高神阶！');
      return;
    }
    const cores = (this.save && this.save.mineBossCores) || {};
    const coreId = nextCfg.unlockBossCoreId;
    const coreName = nextCfg.unlockBossCoreName || '首领核心';
    if (coreId && (cores[coreId] || 0) < 1) {
      soundFX.playDamage();
      this.showToast(`缺少「${coreName}」· 通关第 ${nextCfg.unlockBossStage} 关 Boss 后自动掉落！`);
      return;
    }
    const matTier = nextCfg.upgradeMatTier || 'green';
    const matAmt = nextCfg.upgradeMatAmount || 0;
    const matCfg = MATERIAL_TIERS[matTier];
    const haveMat = (this.save.materials && this.save.materials[matTier]) || 0;
    if (haveMat < matAmt) {
      soundFX.playDamage();
      this.showToast(`${(matCfg && matCfg.shortName) || matTier}不足（需要 ${matAmt}，当前 ${haveMat}）`);
      return;
    }
    const ptsCost = nextCfg.upgradePoints || 0;
    const havePts = this.save.minePoints || 0;
    if (havePts < ptsCost) {
      soundFX.playDamage();
      this.showToast(`勘探点不足（需要 ${ptsCost} 点，当前 ${havePts} 点）`);
      return;
    }
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => {
      const pTier = prev.minePickaxeTier || 1;
      const target = getNextPickaxeTierConfig(pTier);
      if (!target) return prev;
      const prevCores = { ...(prev.mineBossCores || {}) };
      if (target.unlockBossCoreId) {
        if ((prevCores[target.unlockBossCoreId] || 0) < 1) return prev;
        prevCores[target.unlockBossCoreId] -= 1;
      }
      const mTier = target.upgradeMatTier || 'green';
      const mAmt = target.upgradeMatAmount || 0;
      const prevMats = { ...(prev.materials || { green: 0, blue: 0, purple: 0, gold: 0 }) };
      if ((prevMats[mTier] || 0) < mAmt) return prev;
      const pCost = target.upgradePoints || 0;
      if ((prev.minePoints || 0) < pCost) return prev;
      prevMats[mTier] -= mAmt;
      return {
        ...prev,
        minePickaxeTier: target.tier,
        mineBossCores: prevCores,
        materials: prevMats,
        minePoints: (prev.minePoints || 0) - pCost,
      };
    });
    this.showToast(`「${nextCfg.name}」锻造成功！每日下矿配额升至 ${nextCfg.dailyLimit} 次！`);
  }

  handleUpgradeMineTool(toolId) {
    if (!MINE_TOOL_ORDER.includes(toolId)) return;
    const cfg = MINE_TOOLS[toolId];
    if (!cfg) return;
    const levels = this.save.mineToolLevels || { drill: 1, lamp: 1, radar: 1 };
    const curLv = levels[toolId] || 1;
    if (curLv >= cfg.maxLevel) {
      soundFX.playClick();
      this.showToast(`「${cfg.name}」已升至满级 Lv.${cfg.maxLevel}`);
      return;
    }
    const cost = getMineToolUpgradeCost(toolId, curLv);
    const curPts = this.save.minePoints || 0;
    if (curPts < cost) {
      soundFX.playDamage();
      this.showToast(`勘探点不足（需要 ${cost} 点，进入矿洞掘进即可获取）`);
      return;
    }
    soundFX.playChestUnlock();
    this.onUpdateSave((prev) => {
      const prevLevels = prev.mineToolLevels || { drill: 1, lamp: 1, radar: 1 };
      const lv = prevLevels[toolId] || 1;
      const realCost = getMineToolUpgradeCost(toolId, lv);
      if (lv >= cfg.maxLevel || (prev.minePoints || 0) < realCost) return prev;
      return {
        ...prev,
        minePoints: (prev.minePoints || 0) - realCost,
        mineToolLevels: {
          ...prevLevels,
          [toolId]: lv + 1,
        },
      };
    });
    this.showToast(`「${cfg.name}」升至 Lv.${curLv + 1}！`);
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0, renderScale = 1) {
    hits.clear();

    // Tapping empty space dismisses stamina countdown popover without blocking other buttons
    if (this.showStaminaCountdown) {
      hits.add(0, 0, W, H, () => {
        this.showStaminaCountdown = false;
      });
    }

    const mapCfg = this.mapCfg;
    const isUpgrade = this.activeTab === 'UPGRADE';
    const isShop = this.activeTab === 'SHOP';
    const navH = isUpgrade ? 54 + safeBottom : 0;
    const topBarY = 10 + safeTop;
    const topHeaderH = isShop ? topBarY + 42 : topBarY + 56;
    this._layoutBounds = {
      safeTop,
      safeBottom,
      topBarY,
      topHeaderH,
      navH,
      modalMinTop: topHeaderH + 8,
      modalMaxBot: H - (navH > 0 ? navH + 8 : 12 + safeBottom),
    };

    // H5 中上阵/商店是「弹出式」：底层始终是家园页，弹窗覆盖其上。
    // 微信端用离屏画布把 tab 内容渲染到居中面板，命中坐标随之缩放映射。
    const isPopup = isUpgrade || isShop;

    // 1. 底层背景 + 家园页（弹窗时作为被遮罩的底层）
    ctx.fillStyle = '#1e311c';
    ctx.fillRect(0, 0, W, H);
    if (!isPopup) {
      // IDLE 时的 Top Header（头像 + 资源条）作为回调交给家园渲染：
      // 让它在聚光灯遮罩之前绘制/注册命中，避免顶栏浮在遮罩上且仍可点击。
      renderHomelandTab(ctx, W, H, safeTop, safeBottom, hits, this, () => {
        this._renderTopBar(ctx, W, topBarY, hits, false);
      });
      renderLobbyModals(ctx, W, H, hits, this);
      return;
    }

    // 2. 弹窗底层：家园页 + 半透明遮罩（H5 bg-[#24150c]/70）
    renderHomelandTab(ctx, W, H, safeTop, safeBottom, hits, this);
    ctx.fillStyle = 'rgba(36, 21, 12, 0.7)';
    ctx.fillRect(0, 0, W, H);
    // 遮罩命中：先注册，后续面板内命中会覆盖它（hitTest 后注册优先）。
    // 上阵界面（fixed inset-0 全屏弹窗）与商店居中弹窗都只通过各自的关闭按钮关闭；
    // 这里用空命中吞掉点击，防止穿透到底层家园命中，也避免误触关闭 UI。
    hits.add(0, 0, W, H, () => {});
    // H5 上阵界面是全屏弹窗（fixed inset-0），弹窗自带顶栏，不叠加家园资源条；
    // 商店弹窗仍保留顶部资源条。
    if (!isUpgrade) this._renderTopBar(ctx, W, topBarY, hits, true);

    // 3. 面板区域：上阵界面从安全区顶部铺满到屏幕底（对齐 H5 全屏），无左右留白；
    //    商店保持居中圆角面板。
    const panelW = isUpgrade ? W : Math.min(410, W - 20);
    const panelX = isUpgrade ? 0 : Math.round((W - panelW) / 2);
    // 上阵界面全屏铺满（含状态栏/胶囊区），背景从 y=0 开始；内容自身按 safeTop 下移，避免顶部留白露出底层大厅
    // 商店对齐 H5 overlay pt-[62px]：topBarY(10+safeTop) + 48px 头像栏 + 4px pb
    const panelY = isUpgrade ? 0 : topBarY + 52;
    const panelH = isUpgrade ? H : H - panelY - 12 - safeBottom;
    // 离屏画布直接按面板尺寸创建：商店不再把 390 wide 的内容压进 370x770 面板
    // （原来是 sx≈0.95/sy≈0.91 的非等比缩放，卡片和文字看起来被压扁）；
    // 现在 sx=sy=1，H5 的 px 尺寸 1:1 落到屏幕，命中与滚动也无需再缩放。
    const offW = panelW;
    const offH = panelH;
    const sx = 1;
    const sy = 1;

    // 离屏画布按 dpr*scale 的物理分辨率创建，绘制指令仍用逻辑坐标（via setTransform），
    // 贴回主画布时以 off.width/off.height 为源尺寸 1:1 还原，避免 1x 位图被放大导致模糊。
    const off = this._getPopupCanvas(offW, offH, renderScale);
    const octx = off.getContext('2d');
    octx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    octx.clearRect(0, 0, offW, offH);

    // 命中代理：把离屏坐标映射到面板屏幕坐标；滚动记录缩放系数供触摸处理修正
    // 上阵界面内容整体下移 safeTop（背景仍从 y=0），命中区同步下移，商店不动
    const hitYOff = isUpgrade ? safeTop : 0;
    const popupHits = {
      add: (x, y, w, h, fn, z = 0) =>
        hits.add(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, fn, z),
      addScroll: (x, y, w, h, state, max) => {
        state._popupScrollScale = sy;
        hits.addScroll(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, state, max);
      },
      addSlider: (x, y, w, h, fn) =>
        hits.addSlider(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, fn),
      addPan: (x, y, w, h, state, minX, maxX, minY, maxY) =>
        hits.addPan(panelX + x * sx, panelY + (y + hitYOff) * sy, w * sx, h * sy, state, minX, maxX, minY, maxY),
    };

    if (isUpgrade) {
      // 新版全屏上阵界面覆盖整个离屏画布（含顶部资源栏），与 H5 HeroDeployModal 一致
      this._renderUpgradeTab(octx, offW, 0, offH, popupHits, safeTop);
    } else {
      this._renderShopTab(octx, offW, offH, safeTop, popupHits);
    }

    // 4. 贴入面板内容：上阵界面全屏铺满（对齐 H5 fixed inset-0，无边框/阴影）；
    //    商店保留居中圆角面板 + 边框。
    if (isUpgrade) {
      ctx.drawImage(off, 0, 0, off.width, off.height, panelX, panelY, panelW, panelH);
    } else {
      // H5: rounded-2xl border-2 border-[#5c3618] bg-[#fff8ea]/95
      //     shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)]
      ctx.save();
      ctx.fillStyle = 'rgba(74, 43, 19, 0.55)';
      ctx.beginPath();
      ctx.roundRect(panelX, panelY + 6, panelW, panelH, 16);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 50;
      ctx.shadowOffsetY = 20;
      ctx.fillStyle = '#fff8ea';
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, panelW, panelH, 16);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, panelW, panelH, 16);
      ctx.clip();
      ctx.drawImage(off, 0, 0, off.width, off.height, panelX, panelY, panelW, panelH);
      ctx.restore();
      ctx.strokeStyle = '#5c3618';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, panelW, panelH, 16);
      ctx.stroke();
    }

    // 5. 关闭按钮：上阵界面由 heroDeployPanel 内部顶栏绘制红色圆角 X（对齐 H5
    //    header 的 from-#fb7185 to-#e11d48 按钮）；这里只负责商店弹窗的外层 X。
    if (!isUpgrade) {
      const closeSize = 32;
      const closeX = panelX + panelW - 10 - closeSize;
      const closeY = panelY + 10;
      const closePy = draw3DButton(ctx, closeX, closeY, closeSize, closeSize, {
        radius: 10,
        topColor: '#fb7185',
        bottomColor: '#e11d48',
        borderColor: '#4a2b13',
        borderWidth: 2,
        lipColor: '#4a2b13',
        lipDepth: 2.5,
        gloss: true,
      });
      drawVectorIcon(ctx, 'close', closeX + closeSize / 2, closePy + closeSize / 2, 15, '#ffffff', 2.4);
      hits.add(closeX - 4, closeY - 4, closeSize + 8, closeSize + 10, () => {
        soundFX.playClick();
        if (this.save.tutorialStep === 'FORCE_UPGRADE' && this.save.tutorialUpgradedInForce) {
          this.onUpdateSave((prev) =>
            prev.tutorialStep === 'FORCE_UPGRADE' && prev.tutorialUpgradedInForce
              ? { ...prev, tutorialStep: 'STAGE_3_REMATCH', tutorialSubStep: 0 }
              : prev
          );
        }
        this.showStaminaCountdown = false;
        this.activeTab = 'IDLE';
      });
    }

    // 6. 新手引导完成装备/强化后，引导箭头指向上阵弹窗右上角红色 X 关闭按钮。
    //    heroDeployPanel 内关闭按钮位于 (W - 44, topInset + 38, 32x32)，底边在 safeTop + 70，中心 X 为 W - 28。
    const showForceUpgradeCloseArrow =
      isUpgrade &&
      this.save.tutorialStep === 'FORCE_UPGRADE' &&
      this.save.tutorialUpgradedInForce &&
      !(this._heroDeploy && this._heroDeploy.pickingSlotIdx !== null) &&
      !this.hasBlockingModal();
    const showSausageEquipCloseArrow =
      isUpgrade &&
      this.save.tutorialStep === 'HOMELAND_2_EQUIP' &&
      getHeroActiveLoadout(this.save).includes('sausage') &&
      !(this._heroDeploy && this._heroDeploy.pickingSlotIdx !== null) &&
      !this.hasBlockingModal();
    if (showForceUpgradeCloseArrow || showSausageEquipCloseArrow) {
      drawTutorialGuideArrow(
        ctx,
        W - 28,
        safeTop + 74,
        showSausageEquipCloseArrow ? '已装备香肠！点击关闭返回家园' : '武器已强化！点击关闭返回家园',
        this.animTime,
        { maxW: W, direction: 'up' }
      );
    }

    // 7. Modals & Toasts
    renderLobbyModals(ctx, W, H, hits, this);
  }

  _getPopupCanvas(w, h, res = 1) {
    if (!this._popupCanvas) {
      this._popupCanvas = createCanvasElement();
    }
    const physW = Math.max(1, Math.round(w * res));
    const physH = Math.max(1, Math.round(h * res));
    if (this._popupCanvas.width !== physW || this._popupCanvas.height !== physH) {
      this._popupCanvas.width = physW;
      this._popupCanvas.height = physH;
    }
    return this._popupCanvas;
  }

  _renderTopBar(ctx, W, topBarY, hits, popupMode = false) {
    // H5 弹窗模式：顶部仍是家园资源条（头像 + 体力/金币/钻石），没有「← 家园」返回按钮。
    const isShop = this.activeTab === 'SHOP' && !popupMode;
    const uiFlags = this.uiFlags;
    let pillsX = 12;

    if (!isShop) {
      drawHomelandTopBar(ctx, W, 0, hits, this.save, {
        topBarY,
        showStaminaCountdown: this.showStaminaCountdown,
        blockPopover: this.hasBlockingModal(),
        onSetStaminaCountdown: (val) => { this.showStaminaCountdown = val; },
        onToast: (msg) => this.showToast(msg),
        onTapAvatar: () => {
          if (!uiFlags.showSideRails) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          this.modal = 'PROFILE';
        },
        onTapMeatIcon: (staminaRegenStatus) => {
          if (!uiFlags.showTopResourceAddBtns) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (this.hasShopUnlocked) {
            this.activeTab = 'SHOP';
          } else if (staminaRegenStatus.isFullOrOver) {
            this.showToast(`体力已满（${this.save.stamina}/${this.save.maxStamina}）`);
          } else {
            this.showToast(`每 ${STAMINA_REGEN_MINUTES} 分钟回复 1 点体力（${staminaRegenStatus.nextLabel} 后 +1）`);
          }
        },
        onTapMeatText: () => {
          soundFX.playClick();
          this.showStaminaCountdown = !this.showStaminaCountdown;
        },
        onTapCoin: () => {
          if (!uiFlags.showShopTab) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (!this.hasShopUnlocked) {
            this.showToast('通关第 5 关解锁珍宝商店后可兑换金币');
            return;
          }
          this.activeTab = 'SHOP';
        },
        onTapGem: () => {
          if (!uiFlags.showShopTab) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (!this.hasShopUnlocked) {
            this.showToast('通关第 5 关解锁珍宝商店后可使用钻石');
            return;
          }
          if (ADS_ENABLED) this.openAdShopItem(DAILY_SHOP_ITEMS[0]);
          else this.activeTab = 'SHOP';
        },
        onTapTicket: () => {
          if (!uiFlags.showIdleTab) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          this.activeTab = 'IDLE';
          this.showToast('探索券已存入背包，可用于后续家园探险玩法');
        },
      });
      return;
    }

    // Shop mode keeps the "← 家园" back button on top-left
    const backW = 72;
    const backH = 38;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(12, topBarY, backW, backH, 11);
    ctx.fill();
    ctx.stroke();

    drawVectorIcon(ctx, 'arrowLeft', 26, topBarY + backH / 2, 16, '#fde68a', 2.4);
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('家园', 39, topBarY + backH / 2 + 0.5);

    hits.add(12, topBarY, backW, backH, () => {
      soundFX.playClick();
      this.showStaminaCountdown = false;
      this.activeTab = 'IDLE';
    });
    pillsX = 90;

    const pillsW = W - pillsX - 12;
    const gap = 5;
    const pillW = (pillsW - gap * 3) / 4;
    const pillY = isShop ? topBarY + 5 : topBarY + 10;
    const pillH = 28;
    const staminaRegenStatus = getStaminaRegenStatus(this.save, Date.now());
    const showPlusShop = uiFlags.showTopResourceAddBtns && this.hasShopUnlocked;

    const defs = [
      {
        type: 'meat',
        text: `${this.save.stamina}/${this.save.maxStamina}`,
        plus: showPlusShop,
        isStamina: true,
        onTapIcon: () => {
          if (!uiFlags.showTopResourceAddBtns) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (this.activeTab === 'SHOP') {
            if (ADS_ENABLED) {
              this.openAdShopItem(DAILY_SHOP_ITEMS[1]);
            } else if (staminaRegenStatus.isFullOrOver) {
              this.showToast(`体力已满（${this.save.stamina}/${this.save.maxStamina}），定时回复已暂停`);
            } else {
              this.showToast(
                `每 ${STAMINA_REGEN_MINUTES} 分钟回复 1 点体力（${staminaRegenStatus.nextLabel} 后 +1）`
              );
            }
          } else if (this.hasShopUnlocked) {
            this.activeTab = 'SHOP';
          } else if (staminaRegenStatus.isFullOrOver) {
            this.showToast(`体力已满（${this.save.stamina}/${this.save.maxStamina}）`);
          } else {
            this.showToast(
              `每 ${STAMINA_REGEN_MINUTES} 分钟回复 1 点体力（${staminaRegenStatus.nextLabel} 后 +1）`
            );
          }
        },
        onTapText: () => {
          soundFX.playClick();
          this.showStaminaCountdown = !this.showStaminaCountdown;
        },
      },
      {
        type: 'coin',
        text: `${this.save.coins}`,
        plus: showPlusShop,
        onTap: () => {
          if (!uiFlags.showShopTab) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (!this.hasShopUnlocked) {
            this.showToast('通关第 5 关解锁珍宝商店后可兑换金币');
            return;
          }
          this.activeTab = 'SHOP';
        },
      },
      {
        type: 'gem',
        text: `${this.save.gems}`,
        plus: showPlusShop,
        onTap: () => {
          if (!uiFlags.showShopTab) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (!this.hasShopUnlocked) {
            this.showToast('通关第 5 关解锁珍宝商店后可使用钻石');
            return;
          }
          if (ADS_ENABLED) this.openAdShopItem(DAILY_SHOP_ITEMS[0]);
          else this.activeTab = 'SHOP';
        },
      },
      {
        type: 'ticket',
        text: `${this.save.tickets}`,
        plus: false,
        onTap: () => {
          if (!uiFlags.showIdleTab) return;
          soundFX.playClick();
          this.showStaminaCountdown = false;
          this.activeTab = 'IDLE';
          this.showToast('探索券已存入背包，可用于后续家园探险玩法');
        },
      },
    ];

    defs.forEach((p, idx) => {
      const px = pillsX + idx * (pillW + gap);
      ctx.fillStyle = 'rgba(58, 37, 29, 0.82)';
      ctx.strokeStyle = 'rgba(69, 26, 3, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(px, pillY, pillW, pillH, 14);
      ctx.fill();
      ctx.stroke();

      drawResourceIcon(ctx, p.type, px + 14, pillY + 14, 18);

      drawOutlinedText(ctx, p.text, px + 27, pillY + 14.5, {
        font: `800 10.5px ${FONT_NUM}`,
        fill: '#ffffff',
        stroke: '#0f172a',
        lineWidth: 2.2,
        align: 'left',
        maxWidth: pillW - 31,
      });

      if (p.isStamina) {
        hits.add(px, pillY, 26, pillH, p.onTapIcon);
        hits.add(px + 26, pillY, Math.max(18, pillW - 26), pillH, p.onTapText);
      } else {
        hits.add(px, pillY, pillW, pillH, p.onTap);
      }
    });

    if (this.showStaminaCountdown && !this.hasBlockingModal()) {
      const popText = staminaRegenStatus.isFullOrOver
        ? '体力已满 · 暂停回复'
        : `+1 ${staminaRegenStatus.nextLabel}`;
      ctx.font = `800 11px ${FONT_NUM}`;
      const popW = Math.max(76, Math.round(ctx.measureText(popText).width + 20));
      const popH = 24;
      const staminaCenterX = pillsX + pillW / 2;
      const popX = Math.max(8, Math.min(W - popW - 8, Math.round(staminaCenterX - popW / 2)));
      const popY = pillY + pillH + 6;

      ctx.save();
      ctx.fillStyle = 'rgba(58, 37, 29, 0.96)';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(popX, popY, popW, popH, 10);
      ctx.fill();
      ctx.stroke();

      if (staminaRegenStatus.isFullOrOver) {
        ctx.font = `800 10.5px ${FONT_STACK}`;
        ctx.fillStyle = '#6ee7b7';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(popText, popX + popW / 2, popY + popH / 2);
      } else {
        drawOutlinedText(ctx, '+1', popX + popW / 2 - 18, popY + popH / 2 + 0.5, {
          font: `800 11px ${FONT_NUM}`,
          fill: '#6ee7b7',
          stroke: '#020617',
          lineWidth: 2,
          align: 'center',
        });
        drawOutlinedText(ctx, staminaRegenStatus.nextLabel, popX + popW / 2 + 12, popY + popH / 2 + 0.5, {
          font: `800 11px ${FONT_NUM}`,
          fill: '#fde047',
          stroke: '#020617',
          lineWidth: 2,
          align: 'center',
        });
      }
      ctx.restore();
      hits.add(popX, popY, popW, popH, () => {
        this.showStaminaCountdown = false;
      });
    }
  }

  _renderUpgradeTab(ctx, W, topY, H, hits, topInset = 0) {
    // 对齐 H5 HeroDeployModal 全屏新版上阵界面（工坊背景 + 立绘 + 战斗力卡 + 装备/强化面板）。
    // topY 为 0 时 H 即整个离屏画布高度；渲染器按 0..W / 0..H 全屏布局绘制并注册命中。
    // topInset = 安全区高度：背景从 y=0 铺满，内容整体下移该值。
    renderHeroDeployPanel(ctx, W, H, hits, this, topInset);
  }

  _drawWeaponCard(ctx, x, y, w, h, heroId, isSlot, isStarter) {
    const hero = HEROES[heroId];
    const unlocked = this.save.unlockedHeroes.includes(heroId);
    const lv = this.save.heroLevels[heroId] || 1;
    const shards = (this.save.weaponShards && this.save.weaponShards[heroId]) || 0;
    const reqShards = getWeaponShardsRequired(lv);
    const pct = Math.min(100, Math.round((shards / reqShards) * 100));
    const [c0, c1, c2] = getRarityColors(hero.rarity, unlocked);

    draw3DButton(ctx, x, y, w, h, {
      radius: 12,
      topColor: c0,
      midColor: c1,
      bottomColor: c2,
      borderColor: '#0b0d14',
      borderWidth: 2.5,
      lipColor: '#0b0d14',
      lipDepth: 3,
    });

    // Subtle radial shine
    ctx.save();
    const rg = ctx.createRadialGradient(x + w / 2, y + h * 0.46, 4, x + w / 2, y + h * 0.46, w * 0.6);
    rg.addColorStop(0, 'rgba(255,255,255,0.22)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 10);
    ctx.fill();
    ctx.restore();

    // Name
    drawOutlinedText(ctx, hero.name, x + w / 2, y + 12, {
      font: `800 11px ${FONT_STACK}`,
      lineWidth: 2.5,
      maxWidth: w - 8,
    });

    // Hero Icon
    drawHeroIcon(ctx, heroId, x + w / 2, y + 46, 46, unlocked ? 1 : 0.75);
    if (!unlocked) {
      drawLockBadgeIcon(ctx, x + w / 2, y + 46, 30);
    }

    if (unlocked) {
      drawOutlinedText(ctx, `Lv.${lv}`, x + w / 2, y + h - 28, {
        font: `800 11px ${FONT_NUM}`,
        lineWidth: 2.5,
      });
      const barX = x + 11;
      const barW = w - 16;
      const barY = y + h - 19;
      ctx.fillStyle = '#1a1d2b';
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 13, 6.5);
      ctx.fill();
      ctx.stroke();

      if (pct > 0) {
        ctx.fillStyle = shards >= reqShards ? '#22c55e' : '#4ade80';
        ctx.beginPath();
        ctx.roundRect(barX + 1.5, barY + 1.5, Math.max(4, ((barW - 3) * pct) / 100), 10, 5);
        ctx.fill();
      }
      drawShardIcon(ctx, x + 10, barY + 6.5, 14);
      drawOutlinedText(ctx, `${shards}/${reqShards}`, barX + barW / 2 + 2, barY + 6.8, {
        font: `800 9px ${FONT_NUM}`,
        lineWidth: 2,
      });
    } else if (shards > 0) {
      const barX = x + 11;
      const barW = w - 16;
      const barY = y + h - 19;
      ctx.fillStyle = '#1a1d2b';
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 13, 6.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(barX + 1.5, barY + 1.5, Math.max(4, ((barW - 3) * pct) / 100), 10, 5);
      ctx.fill();
      drawShardIcon(ctx, x + 10, barY + 6.5, 14);
      drawOutlinedText(ctx, `${shards}/${reqShards}`, barX + barW / 2 + 2, barY + 6.8, {
        font: `800 9px ${FONT_NUM}`,
        lineWidth: 2,
      });
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.beginPath();
      ctx.roundRect(x + 4, y + h - 22, w - 8, 17, 4);
      ctx.fill();
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(hero.unlockNote, x + w / 2, y + h - 13, w - 12);
    }

    // Slot 1 首发 Badge + corner clamp pins
    if (isSlot && isStarter) {
      draw3DButton(ctx, x - 6, y - 8, 30, 17, {
        radius: 8.5,
        topColor: '#fb923c',
        bottomColor: '#e11d48',
        borderColor: '#0b0d14',
        borderWidth: 1.8,
        lipColor: null,
        lipDepth: 0,
      });
      drawOutlinedText(ctx, '首发', x + 9, y + 0.8, {
        font: `800 10px ${FONT_STACK}`,
        lineWidth: 2.2,
      });
      const pins = [
        [x + w - 2, y + 2],
        [x + 2, y + h - 2],
        [x + w - 2, y + h - 2],
      ];
      pins.forEach(([px, py]) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0b0d14';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
  }

  _renderShopTab(ctx, W, bottomLimitY, safeTop, hits) {
    // H5: 面板底色 bg-[#fff8ea]/95，内容区从横幅下方开始
    const CREAM = '#fff8ea';
    const CREAM_DEEP = '#faeed6';
    const BROWN = '#3d2312';
    const BROWN_LIGHT = '#5c3618';
    const AMBER = '#fde68a';
    const DARK_STROKE = '#133942'; // text-stroke-dark: 3.5px #133942
    const SMALL_STROKE = '#1e293b'; // text-stroke-sm: 1.5px #1e293b
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, bottomLimitY);

    // 顶部横幅：h-[116px] object-cover object-center，border-b-[3px] #2b180c
    const bannerH = 116;
    // H5 ShopSunsetBanner 外层是 overflow-hidden：cover 图必须裁在 116px 横幅内，
    // 否则 1376x768 的图按宽度铺满后高约 207px，上下各溢出 45px 盖住顶栏和内容区。
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, bannerH);
    ctx.clip();
    const sunset = getShopGraphic('sunset_banner');
    if (sunset) {
      drawCoverImage(ctx, sunset, 0, 0, W, bannerH, 1);
    } else {
      ctx.fillStyle = '#ef7e4d';
      ctx.fillRect(0, 0, W, bannerH);
    }
    // bg-gradient-to-t from-[#1f1209]/85 via-[#1f1209]/15 to-black/25
    const shade = ctx.createLinearGradient(0, bannerH, 0, 0);
    shade.addColorStop(0, 'rgba(31, 18, 9, 0.85)');
    shade.addColorStop(0.5, 'rgba(31, 18, 9, 0.15)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, bannerH);
    ctx.restore();

    // 居中标题徽章：px-5 py-0.5 rounded-full bg-[#2b180c]/75 border-2 border-amber-300/80
    // flex items-end justify-center pb-2.5，text-xl font-extrabold text-white text-stroke-dark
    const titleText = '珍宝商店';
    ctx.font = `800 20px ${FONT_STACK}`;
    const titleW = Math.min(W - 20, Math.ceil(ctx.measureText(titleText).width + 40));
    const titleH = 30;
    const titleX = (W - titleW) / 2;
    const titleY = bannerH - 10 - titleH;
    ctx.fillStyle = 'rgba(43, 24, 12, 0.75)';
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(titleX, titleY, titleW, titleH, titleH / 2);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, titleText, W / 2, titleY + titleH / 2, {
      font: `800 20px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: DARK_STROKE,
      lineWidth: 3.5,
    });
    ctx.fillStyle = '#2b180c';
    ctx.fillRect(0, bannerH - 3, W, 3);

    // 可滚动商品区
    const viewY = bannerH;
    const viewH = bottomLimitY - bannerH;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, viewY, W, viewH);
    ctx.clip();

    const sy0 = viewY - this.shopScroll.offset;
    let y = sy0 + 10;

    // 分区标题：py-1.5 bg-[#3d2312] border-y-2 border-[#5c3618]
    // text-sm font-black text-amber-200 tracking-wider（无描边）
    const addSectionHeader = (title, topMargin = 16, bottomMargin = 12) => {
      y += topMargin;
      const headerY = y;
      const headerH = 36;
      ctx.fillStyle = BROWN;
      ctx.fillRect(0, headerY, W, headerH);
      ctx.fillStyle = BROWN_LIGHT;
      ctx.fillRect(0, headerY, W, 2);
      ctx.fillRect(0, headerY + headerH - 2, W, 2);
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = AMBER;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, W / 2, headerY + headerH / 2 + 1);
      y = headerY + headerH + bottomMargin;
    };

    const hitIfVisible = (hx, hy, hw, hh, fn) => {
      const t = Math.max(viewY, hy);
      const b = Math.min(viewY + viewH, hy + hh);
      if (b > t) hits.add(hx, t, hw, b - t, fn);
    };

    // 宝箱商店
    addSectionHeader('宝箱商店', 0, 8);

    // 商店等级行：px-3 pt-1 pb-2.5，gap-2
    const lvText = `Lv.${this.shopLevel}`;
    ctx.font = `800 12px ${FONT_NUM}`;
    const lvW = Math.max(44, Math.ceil(ctx.measureText(lvText).width + 16));
    const lvH = 22;
    draw3DButton(ctx, 12, y, lvW, lvH, {
      radius: 8,
      topColor: '#4ade80',
      bottomColor: '#16a34a',
      borderColor: BROWN,
      borderWidth: 2,
      lipColor: null,
      lipDepth: 0,
    });
    drawOutlinedText(ctx, lvText, 12 + lvW / 2, y + lvH / 2, {
      font: `800 12px ${FONT_NUM}`,
      fill: '#ffffff',
      stroke: DARK_STROKE,
      lineWidth: 2.5,
    });

    const expX = 12 + lvW + 8;
    const expW = W - 12 - expX - 24 - 8;
    ctx.fillStyle = CREAM_DEEP;
    ctx.strokeStyle = BROWN_LIGHT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(expX, y + 3, expW, 16, 8);
    ctx.fill();
    ctx.stroke();
    const expPct = Math.min(100, Math.round((this.shopExp / this.shopExpMax) * 100));
    if (expPct > 0) {
      ctx.fillStyle = makeLinearGradient(ctx, expX, y + 5, expX + expW, y + 5, [
        [0, '#22c55e'],
        [1, '#4ade80'],
      ]);
      ctx.beginPath();
      ctx.roundRect(expX + 2, y + 5, Math.max(6, ((expW - 4) * expPct) / 100), 12, 6);
      ctx.fill();
    }
    drawOutlinedText(ctx, `${this.shopExp}/${this.shopExpMax}`, expX + expW / 2, y + 11, {
      font: `800 11px ${FONT_NUM}`,
      fill: '#ffffff',
      stroke: SMALL_STROKE,
      lineWidth: 2,
    });

    // 商店等级说明按钮：w-6 h-6 rounded-full bg-[#faeed6] border-2 border-[#5c3618]
    ctx.fillStyle = CREAM_DEEP;
    ctx.strokeStyle = BROWN_LIGHT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W - 24, y + 11, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 13px ${FONT_NUM}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', W - 24, y + 11.5);
    hitIfVisible(W - 36, y - 1, 26, 26, () => {
      soundFX.playClick();
      if (this.shopHelpTab !== 'epic') this.shopHelpTab = 'normal';
      this.modal = 'SHOP_HELP';
    });
    y += lvH + 10;

    // 双宝箱卡片：grid-cols-2 gap-2.5 px-3，p-2.5 border-2 border-[#3d2312]
    const chestCardW = (W - 34) / 2;
    const chestCardH = 224;
    [
      {
        variant: 'normal',
        title: '普通宝箱',
        tagPrefix: '必出 ',
        tagHigh: '优秀',
        tagHighColor: '#a3e635',
        tagSuffix: ' 补给',
        tagBg: 'rgba(21, 45, 72, 0.9)',
        topC: '#0ea5e9',
        midC: '#0284c7',
        botC: '#0369a1',
        cost: 100,
        freeUsed: this.dailyBought.chest_normal_free || 0,
        freeMax: 1,
        adUsed: this.dailyBought.chest_normal_ad || 0,
        adMax: 3,
        graphic: 'chest_normal',
      },
      {
        variant: 'epic',
        title: '史诗宝箱',
        tagPrefix: '必出 ',
        tagHigh: '精良',
        tagHighColor: '#7dd3fc',
        tagSuffix: ' 强化',
        tagBg: 'rgba(52, 23, 84, 0.9)',
        topC: '#a855f7',
        midC: '#9333ea',
        botC: '#6b21a8',
        cost: 300,
        freeUsed: 0,
        freeMax: 0,
        adUsed: this.dailyBought.chest_epic_ad || 0,
        adMax: 2,
        graphic: 'chest_epic',
      },
    ].forEach((c, idx) => {
      const cx = 12 + idx * (chestCardW + 10);
      draw3DButton(ctx, cx, y, chestCardW, chestCardH, {
        radius: 12,
        topColor: c.topC,
        midColor: c.midC,
        bottomColor: c.botC,
        borderColor: BROWN,
        borderWidth: 2,
        lipColor: BROWN,
        lipDepth: 4,
      });

      // 漫画放射线 opacity-20
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx + 2, y + 2, chestCardW - 4, chestCardH - 4, 10);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      const rcx = cx + chestCardW / 2;
      const rcy = y + chestCardH * 0.58;
      for (let ri = 0; ri < 14; ri++) {
        const a0 = (ri * Math.PI) / 7;
        const a1 = a0 + Math.PI / 14;
        ctx.beginPath();
        ctx.moveTo(rcx, rcy);
        ctx.lineTo(rcx + Math.cos(a0) * 180, rcy + Math.sin(a0) * 180);
        ctx.lineTo(rcx + Math.cos(a1) * 180, rcy + Math.sin(a1) * 180);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      drawOutlinedText(ctx, c.title, cx + chestCardW / 2, y + 20, {
        font: `800 16px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: DARK_STROKE,
        lineWidth: 3.5,
      });

      if (this.showShopGuideHint && c.variant === 'normal') {
        const pulse = 0.75 + Math.sin(this.animTime * 6) * 0.25;
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(cx - 2, y - 2, chestCardW + 4, chestCardH + 4, 14);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = BROWN;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx + chestCardW - 58, y + 4, 54, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 9px ${FONT_STACK}`;
        ctx.fillStyle = '#2b180c';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('推荐尝试', cx + chestCardW - 31, y + 13.5);
        ctx.restore();
      }

      // 提示气泡 + 下三角（absolute -bottom-1.5 border-t-6）
      const tagY = y + 38;
      ctx.fillStyle = c.tagBg;
      ctx.beginPath();
      ctx.roundRect(cx + 12, tagY, chestCardW - 24, 24, 8);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + chestCardW / 2 - 6, tagY + 24);
      ctx.lineTo(cx + chestCardW / 2 + 6, tagY + 24);
      ctx.lineTo(cx + chestCardW / 2, tagY + 30);
      ctx.closePath();
      ctx.fill();
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tagText = `${c.tagPrefix}${c.tagHigh}${c.tagSuffix}`;
      const parts = [
        [c.tagPrefix, '#ffffff'],
        [c.tagHigh, c.tagHighColor],
        [c.tagSuffix, '#ffffff'],
      ];
      ctx.font = `800 11px ${FONT_STACK}`;
      const totalW = parts.reduce((sum, p) => sum + ctx.measureText(p[0]).width, 0);
      let tagX = cx + chestCardW / 2 - totalW / 2;
      ctx.textAlign = 'left';
      parts.forEach(([txt, color]) => {
        ctx.fillStyle = color;
        ctx.fillText(txt, tagX, tagY + 12.5);
        tagX += ctx.measureText(txt).width;
      });

      const cg = getShopGraphic(c.graphic);
      if (cg) ctx.drawImage(cg, cx + chestCardW / 2 - 46, y + 74, 92, 92);

      // 购买按钮：统一 3D 光泽描边风格
      const btnY = y + chestCardH - 46;
      const gemBtnW = ADS_ENABLED ? chestCardW - 70 : chestCardW - 20;
      const hasFreeChest = c.freeMax > 0 && c.freeUsed < c.freeMax;
      if (hasFreeChest) {
        const freeRemain = c.freeMax - c.freeUsed;
        draw3DButton(ctx, cx + 10, btnY, gemBtnW, 36, {
          radius: 10,
          topColor: '#4ade80',
          bottomColor: '#16a34a',
          borderColor: '#4a2b13',
          borderWidth: 2,
          lipColor: '#4a2b13',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, `免费开启 (${freeRemain}/${c.freeMax})`, cx + 10 + gemBtnW / 2, btnY + 18.5, {
          font: `800 13px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#14532d',
          lineWidth: 2.8,
          maxWidth: gemBtnW - 10,
        });
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx + 10 + gemBtnW - 3, btnY + 3, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
      } else {
        draw3DButton(ctx, cx + 10, btnY, gemBtnW, 36, {
          radius: 10,
          topColor: '#fde047',
          bottomColor: '#eab308',
          borderColor: '#4a2b13',
          borderWidth: 2,
          lipColor: '#4a2b13',
          lipDepth: 3,
          gloss: true,
        });
        drawResourceIcon(ctx, 'gem', ADS_ENABLED ? cx + 28 : cx + chestCardW / 2 - 22, btnY + 18, 18);
        drawOutlinedText(ctx, `${c.cost}`, ADS_ENABLED ? cx + gemBtnW / 2 + 16 : cx + chestCardW / 2 + 12, btnY + 18.5, {
          font: `800 14px ${FONT_NUM}`,
          fill: '#ffffff',
          stroke: '#78350f',
          lineWidth: 2.8,
        });
      }
      hitIfVisible(cx + 10, btnY, gemBtnW, 39, () => this.handleOpenChest(c.variant, false));

      if (ADS_ENABLED) {
        const adX = cx + 16 + gemBtnW;
        const adExhausted = c.adUsed >= c.adMax;
        draw3DButton(ctx, adX, btnY, 44, 36, {
          radius: 10,
          topColor: adExhausted ? '#9ca3af' : '#4ade80',
          bottomColor: adExhausted ? '#6b7280' : '#16a34a',
          borderColor: '#4a2b13',
          borderWidth: 2,
          lipColor: '#4a2b13',
          lipDepth: 3,
          gloss: true,
        });
        drawVectorIcon(ctx, 'video', adX + 22, btnY + 18, 20, '#ffffff', 2.2);
        hitIfVisible(adX, btnY, 44, 39, () => this.handleOpenChest(c.variant, true));
      }
    });
    y += chestCardH + 10;

    const col3W = (W - 44) / 3;
    const col3H = 122;
    const SHOW_DIAMOND_SHOP = false;

    // 每日特惠（置顶至宝箱商店后方）
    addSectionHeader('每日特惠', 16, 12);
    const dailySpecials = DAILY_SHOP_ITEMS.filter(
      (i) =>
        i.id !== 'ad_gems_pack' &&
        i.id !== 'ad_coins_pack' &&
        i.id !== 'gem_coins_chest' &&
        (ADS_ENABLED || i.currency !== 'ad')
    );
    dailySpecials.forEach((item, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const px = 12 + col * (col3W + 10);
      const py = y + row * (col3H + 10);
      const bought = this.dailyBought[item.id] || 0;
      const soldOut = bought >= item.dailyLimit;
      const freeLimit = item.freeDailyLimit || 0;
      const freeRemaining = Math.max(0, freeLimit - bought);
      const isFreeNow = !soldOut && freeRemaining > 0;

      const cardColor = soldOut
        ? '#e6d5bc'
        : isFreeNow
          ? '#10b981'
          : item.currency === 'ad'
            ? '#10b981'
            : item.currency === 'gems'
              ? '#0ea5e9'
              : '#fbbf24';

      ctx.save();
      if (soldOut) ctx.globalAlpha = 0.75;
      draw3DButton(ctx, px, py, col3W, col3H, {
        radius: 12,
        topColor: cardColor,
        bottomColor: cardColor,
        borderColor: BROWN,
        borderWidth: 2,
        lipColor: BROWN,
        lipDepth: 4,
      });

      const titleLabel =
        item.rewardType === 'icetea_hero'
          ? '冰茶武器'
          : item.rewardType === 'caishen_hero'
            ? '财神武器'
            : item.rewardType === 'hero_upgrade'
              ? '武器晋升'
              : item.rewardType === 'tickets'
                ? '试炼入场券'
                : '体力补给';
      drawOutlinedText(ctx, titleLabel, px + col3W / 2, py + 14, {
        font: `800 11px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: DARK_STROKE,
        lineWidth: 2.5,
        maxWidth: col3W - 8,
      });

      const boxY = py + 27;
      ctx.fillStyle = 'rgba(61, 35, 18, 0.9)';
      ctx.strokeStyle = BROWN;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px + col3W / 2 - 32, boxY, 64, 64, 12);
      ctx.fill();
      ctx.stroke();
      const iconY = boxY + 32;
      if (item.rewardType === 'icetea_hero') drawHeroIcon(ctx, 'icetea', px + col3W / 2, iconY, 44);
      else if (item.rewardType === 'caishen_hero') drawHeroIcon(ctx, 'caishen', px + col3W / 2, iconY, 44);
      else if (item.rewardType === 'hero_upgrade') drawVectorIcon(ctx, 'book', px + col3W / 2, iconY, 32, '#fcd34d', 2.2);
      else if (item.rewardType === 'stamina') drawResourceIcon(ctx, 'meat', px + col3W / 2, iconY, 38);
      else drawResourceIcon(ctx, 'ticket', px + col3W / 2, iconY, 38);

      const amtTag =
        item.rewardType === 'icetea_hero'
          ? this.save.unlockedHeroes.includes('icetea')
            ? 'x20片'
            : '好礼1'
          : item.rewardType === 'caishen_hero'
            ? this.save.unlockedHeroes.includes('caishen')
              ? 'x20片'
              : '好礼2'
            : `+${item.rewardAmount}`;
      drawOutlinedText(ctx, amtTag, px + col3W / 2 + 27, boxY + 60, {
        font: `800 11px ${FONT_NUM}`,
        fill: '#ffffff',
        stroke: DARK_STROKE,
        lineWidth: 2.2,
        align: 'right',
      });

      ctx.fillStyle = soldOut ? '#cbb38e' : 'rgba(61, 35, 18, 0.9)';
      ctx.fillRect(px + 2, py + col3H - 26, col3W - 4, 2);
      ctx.beginPath();
      ctx.roundRect(px + 2, py + col3H - 24, col3W - 4, 24, [0, 0, 10, 10]);
      ctx.fill();
      if (soldOut) {
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = '#5c3618';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('已售罄', px + col3W / 2, py + col3H - 12);
      } else if (isFreeNow) {
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = '#bef264';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`免费 (${freeRemaining}/${freeLimit})`, px + col3W / 2, py + col3H - 12);
      } else if (item.currency === 'ad') {
        drawVectorIcon(ctx, 'video', px + col3W / 2 - 20, py + col3H - 12, 14, '#bef264', 2);
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('看广告', px + col3W / 2 + 8, py + col3H - 12);
      } else {
        drawResourceIcon(ctx, item.currency === 'coins' ? 'coin' : 'gem', px + col3W / 2 - 14, py + col3H - 12, 13);
        ctx.font = `800 12px ${FONT_NUM}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${item.price}`, px + col3W / 2 + 9, py + col3H - 12);
      }
      ctx.restore();
      if (isFreeNow) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px + col3W - 3, py + 3, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
      }
      if (!soldOut) {
        hitIfVisible(px, py, col3W, col3H, () => this.handleBuyDailyItem(item));
      }
    });
    y += Math.ceil(dailySpecials.length / 3) * (col3H + 10) + 6;

    // 钻石商店（暂时隐藏）
    if (SHOW_DIAMOND_SHOP) {
      addSectionHeader('钻石商店', 16, 12);
      y += 4; // grid pt-1
      const packGemImg = getShopGraphic('pack_gem');

      for (let i = 0; i < DIAMOND_PACKS.length; i++) {
        const pack = DIAMOND_PACKS[i];
        const col = i % 3;
        const row = Math.floor(i / 3);
        const px = 12 + col * (col3W + 10);
        const py = y + row * (col3H + 10);
        const hasBonus = !((this.save.firstRechargeClaimed || {})[pack.id]);

        draw3DButton(ctx, px, py, col3W, col3H, {
          radius: 12,
          topColor: '#4cd964',
          bottomColor: '#4cd964',
          borderColor: BROWN,
          borderWidth: 2,
          lipColor: BROWN,
          lipDepth: 4,
        });

        drawOutlinedText(ctx, '钻石', px + col3W / 2, py + 14, {
          font: `800 12px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: DARK_STROKE,
          lineWidth: 2.5,
        });

        const boxY = py + 27;
        ctx.fillStyle = makeLinearGradient(ctx, px + col3W / 2 - 32, boxY, px + col3W / 2 + 32, boxY + 64, [
          [0, '#c084fc'],
          [0.5, '#a855f7'],
          [1, '#7e22ce'],
        ]);
        ctx.strokeStyle = BROWN;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px + col3W / 2 - 32, boxY, 64, 64, 12);
        ctx.fill();
        ctx.stroke();
        if (packGemImg) ctx.drawImage(packGemImg, px + col3W / 2 - 22, boxY + 10, 44, 44);
        drawOutlinedText(ctx, pack.amountLabel, px + col3W / 2 + 27, boxY + 60, {
          font: `800 12px ${FONT_NUM}`,
          fill: '#ffffff',
          stroke: DARK_STROKE,
          lineWidth: 2.5,
          align: 'right',
        });

        ctx.fillStyle = '#1e8e4e';
        ctx.fillRect(px + 2, py + col3H - 26, col3W - 4, 2);
        ctx.beginPath();
        ctx.roundRect(px + 2, py + col3H - 24, col3W - 4, 24, [0, 0, 10, 10]);
        ctx.fill();
        drawOutlinedText(ctx, `${pack.priceYuan}元`, px + col3W / 2, py + col3H - 12, {
          font: `800 14px ${FONT_NUM}`,
          fill: '#ffffff',
          stroke: DARK_STROKE,
          lineWidth: 3,
        });

        if (hasBonus) {
          ctx.fillStyle = '#f43f5e';
          ctx.strokeStyle = BROWN;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(px + col3W - 36, py - 10, 42, 28, 12);
          ctx.fill();
          ctx.stroke();
          drawOutlinedText(ctx, '再送', px + col3W - 15, py - 1, {
            font: `800 9px ${FONT_STACK}`,
            fill: '#ffffff',
            stroke: SMALL_STROKE,
            lineWidth: 1.5,
          });
          drawOutlinedText(ctx, pack.bonusLabel, px + col3W - 15, py + 9, {
            font: `800 10px ${FONT_NUM}`,
            fill: AMBER,
            stroke: SMALL_STROKE,
            lineWidth: 1.5,
          });
        }

        hitIfVisible(px, py, col3W, col3H, () => {
          soundFX.playClick();
          this.pendingDiamondPack = pack;
        });
      }
      y += Math.ceil(DIAMOND_PACKS.length / 3) * (col3H + 10) + 6;
    }

    // 金币商店
    addSectionHeader('金币商店', 16, 12);
    const packCoinImg = getShopGraphic('pack_coin');
    const visibleCoinPacks = COIN_PACKS.filter((p) => ADS_ENABLED || p.currency !== 'ad');
    visibleCoinPacks.forEach((pack, i) => {
      const px = 12 + i * (col3W + 10);
      const py = y;
      const used = this.dailyBought[pack.id] || 0;
      const adExhausted = pack.currency === 'ad' && used >= (pack.dailyLimit || 5);

      ctx.save();
      if (adExhausted) ctx.globalAlpha = 0.6;
      draw3DButton(ctx, px, py, col3W, col3H, {
        radius: 12,
        topColor: '#f5b041',
        bottomColor: '#f5b041',
        borderColor: BROWN,
        borderWidth: 2,
        lipColor: BROWN,
        lipDepth: 4,
      });
      drawOutlinedText(ctx, '金币', px + col3W / 2, py + 14, {
        font: `800 12px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: DARK_STROKE,
        lineWidth: 2.5,
      });
      const boxY = py + 27;
      ctx.fillStyle = makeLinearGradient(ctx, px + col3W / 2 - 32, boxY, px + col3W / 2 + 32, boxY + 64, [
        [0, '#38bdf8'],
        [1, '#0284c7'],
      ]);
      ctx.strokeStyle = BROWN;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px + col3W / 2 - 32, boxY, 64, 64, 12);
      ctx.fill();
      ctx.stroke();
      if (packCoinImg) ctx.drawImage(packCoinImg, px + col3W / 2 - 22, boxY + 10, 44, 44);
      drawOutlinedText(ctx, pack.amountLabel, px + col3W / 2 + 27, boxY + 60, {
        font: `800 12px ${FONT_NUM}`,
        fill: '#ffffff',
        stroke: DARK_STROKE,
        lineWidth: 2.5,
        align: 'right',
      });

      ctx.fillStyle = '#c27803';
      ctx.fillRect(px + 2, py + col3H - 26, col3W - 4, 2);
      ctx.beginPath();
      ctx.roundRect(px + 2, py + col3H - 24, col3W - 4, 24, [0, 0, 10, 10]);
      ctx.fill();
      if (pack.currency === 'ad') {
        drawVectorIcon(ctx, 'video', px + col3W / 2 - 20, py + col3H - 12, 14, '#bef264', 2);
        drawOutlinedText(ctx, adExhausted ? '已领完' : '看广告', px + col3W / 2 + 8, py + col3H - 12, {
          font: `800 12px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: DARK_STROKE,
          lineWidth: 2,
        });
      } else {
        drawResourceIcon(ctx, 'gem', px + col3W / 2 - 14, py + col3H - 12, 14);
        drawOutlinedText(ctx, `${pack.price}`, px + col3W / 2 + 10, py + col3H - 12, {
          font: `800 12px ${FONT_NUM}`,
          fill: '#ffffff',
          stroke: DARK_STROKE,
          lineWidth: 2,
        });
      }
      ctx.restore();
      if (!adExhausted) {
        hitIfVisible(px, py, col3W, col3H, () => this.handleBuyCoinPack(pack));
      }
    });

    y += col3H + 20;
    const totalContentH = y - sy0;
    ctx.restore();

    hits.addScroll(0, viewY, W, viewH, this.shopScroll, totalContentH - viewH);
  }

  _renderUpgradeReturnBar(ctx, W, H, navH, safeBottom, hits) {
    const barY = H - navH;
    ctx.fillStyle = '#161923';
    ctx.fillRect(0, barY, W, navH);
    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, barY, W, 2);

    const isReadyRematch =
      this.save.tutorialStep === 'FORCE_UPGRADE' && Boolean(this.save.tutorialUpgradedInForce);
    const btnX = 10;
    const btnY = barY + 8;
    const btnW = W - 20;
    const btnH = 38;

    const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
      radius: 12,
      topColor: isReadyRematch ? '#fde047' : '#64748b',
      midColor: isReadyRematch ? '#fbbf24' : null,
      bottomColor: isReadyRematch ? '#f59e0b' : '#334155',
      borderColor: '#0b0d14',
      borderWidth: 2.2,
      lipColor: '#0b0d14',
      lipDepth: 3,
      gloss: true,
    });

    const label = isReadyRematch ? '强化完成 · 返回家园去出击 →' : '返回家园';
    drawVectorIcon(
      ctx,
      'arrowLeft',
      W / 2 - (isReadyRematch ? 104 : 38),
      py + btnH / 2,
      16,
      '#ffffff',
      2.5
    );
    drawOutlinedText(ctx, label, W / 2 + 10, py + btnH / 2 + 0.5, {
      font: `800 14px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: isReadyRematch ? '#78350f' : '#0f172a',
      lineWidth: 2.8,
    });

    hits.add(btnX, btnY, btnW, btnH + 4, () => {
      soundFX.playClick();
      if (this.save.tutorialStep === 'FORCE_UPGRADE' && this.save.tutorialUpgradedInForce) {
        this.onUpdateSave((prev) =>
          prev.tutorialStep === 'FORCE_UPGRADE' && prev.tutorialUpgradedInForce
            ? { ...prev, tutorialStep: 'STAGE_3_REMATCH', tutorialSubStep: 0 }
            : prev
        );
      }
      this.activeTab = 'IDLE';
    });

    if (isReadyRematch && !this.hasBlockingModal()) {
      drawTutorialGuideArrow(ctx, btnX + btnW / 2, btnY - 4, '点击返回家园去出击', this.animTime, {
        maxW: W,
      });
    }
  }
}

export {
  LobbyScreen
};
