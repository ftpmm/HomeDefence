const {
  ADS_ENABLED,
  BATTLE_STAMINA_COST,
  CHECK_IN_REWARDS,
  COIN_PACKS,
  DAILY_SHOP_ITEMS,
  DIAMOND_PACKS,
  HEROES,
  HERO_ORDER,
  MAPS,
  MAX_IDLE_SLOTS,
  NPCS,
  NPC_MAX_LEVEL,
  STAGES,
  STAMINA_REGEN_MINUTES,
  getNpcShardsRequired,
  getWeaponShardsRequired,
} = require('../data/gameData');
const { getTodayKey } = require('../utils/adapter');
const { soundFX } = require('../utils/sound');
const cloudSave = require('../utils/cloudSave');
const {
  calculateAccumulatedIdleRewards,
  pickBestIdleLineup,
  rollWeaponShardDistribution,
} = require('../utils/idleSystem');
const {
  getStaminaRegenStatus,
  spendBattleStamina,
} = require('../utils/staminaSystem');
const { getImage, getShopGraphic } = require('../utils/spriteLoader');
const {
  FONT_NUM,
  FONT_STACK,
  draw3DButton,
  drawChestGraphic,
  drawCoverImage,
  drawHeroIcon,
  drawLockBadgeIcon,
  drawOutlinedText,
  drawPlusBadge,
  drawResourceIcon,
  drawShardIcon,
  drawVectorIcon,
  getRarityColors,
  makeLinearGradient,
} = require('../utils/canvasUi');
const { renderLobbyModals } = require('./lobbyModals');
const { renderHomelandTab, updateHomelandState } = require('./idleModal');

class LobbyScreen {
  constructor(save, onUpdateSave, onStartBattle, onResetSave, onReplaceSave) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onStartBattle = onStartBattle;
    this.onResetSave = onResetSave;
    this.onReplaceSave = onReplaceSave;

    this.activeTab = 'BATTLE';
    this.leftRailOpen = true;
    this.rightRailOpen = true;
    this.modal = 'NONE';
    this.selectedHeroInspect = null;
    this.pendingAdAction = null;
    this.pendingDiamondPack = null;
    this.rewardShowcase = null;
    this.showStaminaCountdown = false;
    this.toastMsg = null;
    this.toastTimer = 0;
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
      pan: { x: 0, y: 0, initialized: false, minX: 0, maxX: 0, minY: 0, maxY: 0 },
      roamPositions: {},
      filterMode: 'all',
      inspectNpc: null,
      inspectLandmark: null,
      showRosterModal: false,
      showRulesModal: false,
      rosterScroll: { offset: 0, maxScroll: 0 },
      rulesScroll: { offset: 0, maxScroll: 0 },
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
          (hs.showRosterModal || hs.inspectNpc || hs.inspectLandmark || hs.showRulesModal))
    );
  }

  setSave(nextSave) {
    this.save = nextSave;
  }

  get todayKey() {
    return getTodayKey();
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

  handleSwitchMap(dir) {
    soundFX.playClick();
    const nextMapId = ((this.viewingMapId - 1 + dir + MAPS.length) % MAPS.length) + 1;
    this.viewingMapId = nextMapId;
    const stagesInNext = STAGES.filter((s) => s.mapId === nextMapId);
    const unlockedInNext = stagesInNext.filter((s) => s.globalStage <= this.save.maxUnlockedStage);
    if (unlockedInNext.length > 0) {
      const pick = unlockedInNext[unlockedInNext.length - 1];
      this.onUpdateSave((prev) => ({ ...prev, selectedStage: pick.globalStage }));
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

  handleClaimMilestone(pct) {
    const claimedList = (this.save.claimedMapMilestones || {})[this.mapCfg.id] || [];
    if (this.mapProgressPct < pct) {
      soundFX.playClick();
      this.showToast(`通关本地图更多关卡至 ${pct}% 即可领取`);
      return;
    }
    if (claimedList.includes(pct)) {
      soundFX.playClick();
      this.showToast('该地图宝箱已领取');
      return;
    }
    soundFX.playChestUnlock();
    const coinBonus = pct === 40 ? 120 : pct === 60 ? 220 : 450;
    const gemBonus = pct === 40 ? 8 : pct === 60 ? 15 : 35;
    const chestTier = pct === 40 ? 'wood' : pct === 60 ? 'gold' : 'diamond';
    const chestName = pct === 40 ? '青铜木箱' : pct === 60 ? '黄金宝箱' : '钻石秘宝';
    const mapId = this.mapCfg.id;

    this.onUpdateSave((prev) => ({
      ...prev,
      coins: prev.coins + coinBonus,
      gems: prev.gems + gemBonus,
      claimedMapMilestones: {
        ...(prev.claimedMapMilestones || {}),
        [mapId]: [...((prev.claimedMapMilestones || {})[mapId] || []), pct],
      },
    }));

    this.rewardShowcase = {
      title: '开启地图宝箱',
      subtitle: `${this.mapCfg.name} · 进度 ${pct}% ${chestName}`,
      chestTier,
      items: [
        { type: 'coin', label: '金币', amountText: `+${coinBonus}` },
        { type: 'gem', label: '钻石', amountText: `+${gemBonus}` },
      ],
    };
  }

  handleCheckIn() {
    if (!this.canCheckIn) {
      this.showToast('今日已完成签到');
      return;
    }
    const rewardIdx = this.save.checkInCount % CHECK_IN_REWARDS.length;
    const reward = CHECK_IN_REWARDS[rewardIdx];
    const today = this.todayKey;
    soundFX.playChestUnlock();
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
    const shardDist = rollWeaponShardDistribution(rewards.weaponShards, this.save.unlockedHeroes);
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
    const { rewards, rates } = summary;
    const { assignedCount, halfDutyCount } = rates.teamStats;
    const totalRes =
      rewards.coins + rewards.gems + rewards.weaponShards + rewards.stamina + rewards.tickets;
    if (assignedCount === 0 && halfDutyCount === 0) {
      soundFX.playDamage();
      this.showToast('营地暂无获救伙伴，请先前往关卡营救！');
      return;
    }
    if (totalRes <= 0) {
      soundFX.playClick();
      this.showToast('家园积累时间较短，暂未产出整份资源');
      return;
    }
    const sub =
      halfDutyCount > 0
        ? `在岗 ${assignedCount}/${MAX_IDLE_SLOTS} · ${halfDutyCount} 名空闲减半产出`
        : `已有 ${assignedCount}/${MAX_IDLE_SLOTS} 名伙伴在岗产出`;
    this._applyIdleRewardBundle(
      rewards,
      '家园收益已到账',
      sub,
      () => ({ idleLastClaimAt: now })
    );
  }

  handleToggleAssignNpc(npcId) {
    if (!(this.save.unlockedNpcs || []).includes(npcId)) {
      soundFX.playDamage();
      this.showToast(`请先在第 ${NPCS[npcId].unlockStage} 关起击碎囚笼营救该伙伴`);
      return;
    }
    const cur = this.save.idleAssignedNpcs || [];
    if (cur.includes(npcId)) {
      soundFX.playClick();
      this.onUpdateSave((prev) => ({
        ...prev,
        idleAssignedNpcs: (prev.idleAssignedNpcs || []).filter((id) => id !== npcId),
      }));
      this.showToast(`已让「${NPCS[npcId].name}」回广场自由活动`);
    } else {
      if (cur.length >= MAX_IDLE_SLOTS) {
        soundFX.playDamage();
        this.showToast(`岗位编制已满 (${MAX_IDLE_SLOTS}/${MAX_IDLE_SLOTS})，请先撤回一名伙伴`);
        return;
      }
      soundFX.playPop();
      this.onUpdateSave((prev) => ({
        ...prev,
        idleAssignedNpcs: [...(prev.idleAssignedNpcs || []), npcId].slice(0, MAX_IDLE_SLOTS),
      }));
      this.showToast(`已安排「${NPCS[npcId].name}」到岗工作`);
    }
  }

  handleAutoAssignNpcs() {
    const best = pickBestIdleLineup(this.save);
    if (best.length === 0) {
      soundFX.playDamage();
      this.showToast('暂未营救任何伙伴，请在战斗关卡击碎绿色囚笼营救！');
      return;
    }
    soundFX.playGateBuff();
    this.onUpdateSave((prev) => ({
      ...prev,
      idleAssignedNpcs: pickBestIdleLineup(prev),
    }));
    this.showToast(`已自动配置最优 ${best.length} 名在岗伙伴！`);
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
    this.showToast(`「${cfg.name}」升至 Lv.${lv + 1}，挂机效率提升！`);
  }

  handleUpgradeHero(heroId) {
    const hero = HEROES[heroId];
    if (!this.save.unlockedHeroes.includes(heroId)) {
      soundFX.playDamage();
      this.showToast(`请先解锁武器「${hero.name}」`);
      return;
    }
    const lv = this.save.heroLevels[heroId] || 1;
    const reqShards = getWeaponShardsRequired(lv);
    const curShards = (this.save.weaponShards && this.save.weaponShards[heroId]) || 0;
    const cost = Math.round((hero.upgradeBaseCoins || 50) * (1 + (lv - 1) * 0.65));

    if (curShards < reqShards) {
      soundFX.playDamage();
      this.showToast(`碎片不足（需要 ${reqShards} 碎片，可通过宝箱或关卡通关获取）`);
      return;
    }
    if (this.save.coins < cost) {
      soundFX.playDamage();
      this.showToast(`金币不足，升级需要 ${cost} 金币`);
      return;
    }
    soundFX.playGateBuff();
    this.onUpdateSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      weaponShards: {
        ...(prev.weaponShards || {}),
        [heroId]: Math.max(0, ((prev.weaponShards && prev.weaponShards[heroId]) || 0) - reqShards),
      },
      heroLevels: {
        ...prev.heroLevels,
        [heroId]: lv + 1,
      },
    }));
    this.showToast(`${hero.name} 升至 Lv.${lv + 1}！`);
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
    if (!this.save.unlockedHeroes.includes(heroId)) return;
    const hero = HEROES[heroId];
    if (targetIdx === 0 && !hero.canStarter) {
      soundFX.playDamage();
      this.showToast(`「${hero.name}」为辅助/技能型武器，不可作为首发，请配置到 2~4 号位！`);
      return;
    }
    const currentSlots = this.save.equippedSlots;
    const currentExistingIdx = currentSlots.indexOf(heroId);
    if (
      currentExistingIdx === 0 &&
      targetIdx > 0 &&
      currentSlots[targetIdx] &&
      !HEROES[currentSlots[targetIdx]].canStarter
    ) {
      soundFX.playDamage();
      this.showToast(
        `「${HEROES[currentSlots[targetIdx]].name}」不可作为首发武器，无法与 1 号首发位互换！`
      );
      return;
    }
    if (currentExistingIdx === targetIdx) return;

    soundFX.playClick();
    this.onUpdateSave((prev) => {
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
    this.showToast(`已将「${hero.name}」配置到 ${targetIdx + 1} 号位${targetIdx === 0 ? '（首发）' : ''}`);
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
      this.save.unlockedHeroes[Math.floor(Math.random() * this.save.unlockedHeroes.length)] || 'bullet';
    const alreadyHasCaishen = this.save.unlockedHeroes.includes('caishen');
    const alreadyHasIcetea = this.save.unlockedHeroes.includes('icetea');
    const today = this.todayKey;

    this.onUpdateSave((prev) => {
      const prevBought = prev.dailyDate === today ? prev.dailyShopBought || {} : {};
      const nextBought = {
        ...prevBought,
        [item.id]: (prevBought[item.id] || 0) + 1,
      };
      const next = {
        ...prev,
        dailyDate: today,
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
            icetea: ((next.weaponShards && next.weaponShards.icetea) || 0) + 20,
          };
        }
      } else if (item.rewardType === 'caishen_hero') {
        if (!next.unlockedHeroes.includes('caishen')) {
          next.unlockedHeroes = [...next.unlockedHeroes, 'caishen'];
          next.heroLevels = { ...next.heroLevels, caishen: 1 };
        } else {
          next.weaponShards = {
            ...(next.weaponShards || {}),
            caishen: ((next.weaponShards && next.weaponShards.caishen) || 0) + 20,
          };
        }
      }
      return next;
    });

    const showcaseItems =
      item.rewardType === 'icetea_hero'
        ? [{ type: 'hero', heroId: 'icetea', label: HEROES.icetea.name, amountText: alreadyHasIcetea ? '碎片 +20' : '新武器解锁' }]
        : item.rewardType === 'caishen_hero'
          ? [{ type: 'hero', heroId: 'caishen', label: HEROES.caishen.name, amountText: alreadyHasCaishen ? '碎片 +20' : '新武器解锁' }]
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
    const bought = this.dailyBought[item.id] || 0;
    if (bought >= item.dailyLimit) {
      soundFX.playDamage();
      this.showToast('今日限购次数已用完');
      return;
    }
    if (item.currency === 'ad') {
      if (!ADS_ENABLED) return;
      soundFX.playClick();
      this.openAdShopItem(item);
      return;
    }
    if (item.currency === 'coins' && this.save.coins < item.price) {
      soundFX.playDamage();
      this.showToast(`金币不足（需要 ${item.price}）`);
      return;
    }
    if (item.currency === 'gems' && this.save.gems < item.price) {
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

  executeOpenChest(variant, viaAd) {
    const gemCost = variant === 'normal' ? 100 : 300;
    const expGain = variant === 'normal' ? 100 : 300;
    const adKey = variant === 'normal' ? 'chest_normal_ad' : 'chest_epic_ad';
    const coinBonus = variant === 'normal' ? 220 + this.shopLevel * 40 : 520 + this.shopLevel * 80;
    const ticketBonus = variant === 'normal' ? 1 : 3;

    const lockedPool = HERO_ORDER.filter((id) => !this.save.unlockedHeroes.includes(id));
    const lockedBluePurplePool = lockedPool.filter(
      (id) => HEROES[id].rarity === 'uncommon' || HEROES[id].rarity === 'epic'
    );
    const lockedRarePool = lockedPool.filter((id) => HEROES[id].rarity === 'rare');
    const lockedMythicPool = lockedPool.filter((id) => HEROES[id].rarity === 'mythic');

    let unlockedWeapon = null;
    if (variant === 'normal' && Math.random() < 0.35) {
      const pool = lockedBluePurplePool.length > 0 ? lockedBluePurplePool : lockedRarePool;
      if (pool.length > 0) unlockedWeapon = pool[Math.floor(Math.random() * pool.length)];
    } else if (variant === 'epic' && lockedPool.length > 0) {
      const wantMythic = lockedMythicPool.length > 0 && Math.random() < 0.35;
      const pool = wantMythic
        ? lockedMythicPool
        : lockedRarePool.length > 0
          ? lockedRarePool
          : lockedBluePurplePool.length > 0
            ? lockedBluePurplePool
            : lockedPool;
      if (Math.random() < 0.65) unlockedWeapon = pool[Math.floor(Math.random() * pool.length)];
    }

    const shardPool = this.save.unlockedHeroes.length > 0 ? this.save.unlockedHeroes : ['bullet'];
    const shardPick1 = shardPool[Math.floor(Math.random() * shardPool.length)];
    const shardAmt1 = variant === 'epic' ? 12 + Math.floor(Math.random() * 8) : 5 + Math.floor(Math.random() * 5);
    const shardPick2Pool = HERO_ORDER.filter((id) =>
      variant === 'epic' ? HEROES[id].rarity !== 'common' : HEROES[id].rarity !== 'mythic'
    );
    const shardPick2 =
      unlockedWeapon || shardPick2Pool[Math.floor(Math.random() * shardPick2Pool.length)] || 'wukong';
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
      const nextBought = viaAd ? { ...prevBought, [adKey]: (prevBought[adKey] || 0) + 1 } : prevBought;
      const nextShards = { ...(prev.weaponShards || {}) };
      nextShards[shardPick1] = (nextShards[shardPick1] || 0) + shardAmt1;
      if (!unlockedWeapon) {
        nextShards[shardPick2] = (nextShards[shardPick2] || 0) + shardAmt2;
      }
      const next = {
        ...prev,
        gems: viaAd ? prev.gems : Math.max(0, prev.gems - gemCost),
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

    if (this.save.gems < gemCost) {
      soundFX.playDamage();
      this.showToast(`钻石不足（需要 ${gemCost} 钻石）`);
      return;
    }
    this.executeOpenChest(variant, false);
  }

  handleConfirmDiamondPack(pack) {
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

  handleLaunchGame(mode) {
    this.showStaminaCountdown = false;
    if (mode === 'normal') {
      if (this.save.selectedStage > this.save.maxUnlockedStage) {
        soundFX.playDamage();
        this.showToast(`请先通关前置关卡解锁第 ${this.save.selectedStage} 关`);
        return;
      }
      if (this.save.stamina < BATTLE_STAMINA_COST) {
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
      this.onUpdateSave((prev) => spendBattleStamina(prev, BATTLE_STAMINA_COST));
      this.onStartBattle('normal');
    } else {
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

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();

    // Tapping empty space dismisses stamina countdown popover without blocking other buttons
    if (this.showStaminaCountdown) {
      hits.add(0, 0, W, H, () => {
        this.showStaminaCountdown = false;
      });
    }

    const mapCfg = this.mapCfg;
    const navH = 66 + safeBottom;
    const topBarY = 10 + safeTop;
    const topHeaderH = this.activeTab === 'SHOP' ? topBarY + 34 : topBarY + 56;
    this._layoutBounds = {
      safeTop,
      safeBottom,
      topBarY,
      topHeaderH,
      navH,
      modalMinTop: topHeaderH + 8,
      modalMaxBot: H - navH - 12,
    };

    // 1. Background image + biome scale & scrim (Battle & Upgrade only)
    ctx.fillStyle = this.activeTab === 'IDLE' ? '#1e311c' : '#0f172a';
    ctx.fillRect(0, 0, W, H);
    if (this.activeTab !== 'IDLE' && this.activeTab !== 'SHOP') {
      const bgImg = getImage(mapCfg.lobbyBg);
      if (bgImg) {
        const zoom = mapCfg.bossType === 'bee' ? 1.25 : mapCfg.bossType === 'pharaoh' ? 1.16 : 1.1;
        drawCoverImage(ctx, bgImg, 0, 0, W, H, zoom);
      }
      ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, H, [
        [0, 'rgba(12, 74, 110, 0.20)'],
        [0.5, 'rgba(0, 0, 0, 0)'],
        [1, 'rgba(2, 6, 23, 0.40)'],
      ]);
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Main Tab Content (SHOP & IDLE render underneath transparent top resource pills)
    const contentTop = this.activeTab === 'SHOP' || this.activeTab === 'IDLE' ? 0 : topHeaderH;
    const contentH = H - navH - contentTop;

    if (this.activeTab === 'BATTLE') {
      this._renderBattleTab(ctx, W, contentTop, contentH, hits);
    } else if (this.activeTab === 'UPGRADE') {
      this._renderUpgradeTab(ctx, W, contentTop, contentH, hits);
    } else if (this.activeTab === 'SHOP') {
      this._renderShopTab(ctx, W, H - navH, safeTop, hits);
    } else if (this.activeTab === 'IDLE') {
      renderHomelandTab(ctx, W, H - navH, safeTop, hits, this);
    }

    // 3. Top Header Resource & Avatar Bar
    this._renderTopBar(ctx, W, topBarY, hits);

    // 4. Bottom 4-Tab Dock
    this._renderBottomNav(ctx, W, H, navH, safeBottom, hits);

    // 5. Modals & Toasts
    renderLobbyModals(ctx, W, H, hits, this);
  }

  _renderTopBar(ctx, W, topBarY, hits) {
    const isShop = this.activeTab === 'SHOP';
    let pillsX = 12;
    if (!isShop) {
      // Avatar square button (48x48)
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(12, topBarY, 48, 48, 12);
      ctx.fill();
      ctx.stroke();
      drawHeroIcon(ctx, this.save.equippedSlots[0] || 'bullet', 36, topBarY + 24, 36);
      hits.add(12, topBarY, 48, 48, () => {
        soundFX.playClick();
        this.showStaminaCountdown = false;
        this.modal = 'PROFILE';
      });
      pillsX = 68;
    }

    const pillsW = W - pillsX - 12;
    const gap = 6;
    const pillW = (pillsW - gap * 3) / 4;
    const pillY = isShop ? topBarY : topBarY + 10;
    const pillH = 28;
    const staminaRegenStatus = getStaminaRegenStatus(this.save, Date.now());

    const defs = [
      {
        type: 'meat',
        text: `${this.save.stamina}/${this.save.maxStamina}`,
        plus: true,
        isStamina: true,
        onTapIcon: () => {
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (this.activeTab === 'SHOP') {
            if (ADS_ENABLED) this.openAdShopItem(DAILY_SHOP_ITEMS[1]);
            else this.showToast('体力不足时可通过定时回复、签到或补给恢复');
          } else {
            this.activeTab = 'SHOP';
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
        plus: true,
        onTap: () => {
          soundFX.playClick();
          this.showStaminaCountdown = false;
          this.activeTab = 'SHOP';
        },
      },
      {
        type: 'gem',
        text: `${this.save.gems}`,
        plus: true,
        onTap: () => {
          soundFX.playClick();
          this.showStaminaCountdown = false;
          if (ADS_ENABLED) this.openAdShopItem(DAILY_SHOP_ITEMS[0]);
          else this.activeTab = 'SHOP';
        },
      },
      {
        type: 'ticket',
        text: `${this.save.tickets}`,
        plus: false,
        onTap: () => {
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

      drawResourceIcon(ctx, p.type, px + 15, pillY + 14, 18);
      if (p.plus) drawPlusBadge(ctx, px + 21, pillY + 21, 5.2);

      drawOutlinedText(ctx, p.text, px + 30, pillY + 14.5, {
        font: `800 11px ${FONT_NUM}`,
        fill: '#ffffff',
        stroke: '#0f172a',
        lineWidth: 2.2,
        align: 'left',
        maxWidth: pillW - 34,
      });

      if (p.isStamina) {
        // Left icon hitbox: original stamina add / Shop logic
        hits.add(px, pillY, 27, pillH, p.onTapIcon);
        // Right text hitbox: toggles countdown popover directly under stamina pill
        hits.add(px + 27, pillY, Math.max(18, pillW - 27), pillH, p.onTapText);
      } else {
        hits.add(px, pillY, pillW, pillH, p.onTap);
      }
    });

    // Countdown Popover directly underneath stamina pill when right text tapped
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

  _renderBattleTab(ctx, W, topY, H, hits) {
    const mapCfg = this.mapCfg;
    const currentStage = this.currentStage;
    const mapStages = this.mapStages;
    const mapProgressPct = this.mapProgressPct;
    const claimedList = (this.save.claimedMapMilestones || {})[mapCfg.id] || [];

    // Left Floating Dock
    const dockY = topY + 8;
    const leftItemsH = this.leftRailOpen ? 106 : 0;
    const leftDockH = 30 + leftItemsH;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(10, dockY, 54, leftDockH, 12);
    ctx.fill();
    ctx.stroke();

    if (this.leftRailOpen) {
      drawVectorIcon(ctx, 'settings', 37, dockY + 22, 22, '#e2e8f0', 2);
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('设置', 37, dockY + 42);
      hits.add(10, dockY + 4, 54, 46, () => {
        soundFX.playClick();
        this.modal = 'SETTINGS';
        this.refreshCloudMeta();
      });

      drawVectorIcon(ctx, 'book', 37, dockY + 70, 22, '#fcd34d', 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('图鉴', 37, dockY + 90);
      hits.add(10, dockY + 52, 54, 46, () => {
        soundFX.playClick();
        this.modal = 'CODEX';
      });
    }
    const lToggleY = dockY + leftDockH - 25;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.65)';
    ctx.beginPath();
    ctx.roundRect(16, lToggleY, 42, 19, 5);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, this.leftRailOpen ? 'chevronUp' : 'chevronDown', 37, lToggleY + 9.5, 14, '#a3e635', 2.5);
    hits.add(12, lToggleY - 4, 50, 26, () => {
      soundFX.playClick();
      this.leftRailOpen = !this.leftRailOpen;
    });

    // Right Floating Dock (Check-in + optional Watch Ad for Gems; Idle is now Homeland bottom tab)
    const rightItemsH = this.rightRailOpen ? (ADS_ENABLED ? 106 : 56) : 0;
    const rightDockH = 30 + rightItemsH;
    const rDockX = W - 64;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.65)';
    ctx.beginPath();
    ctx.roundRect(rDockX, dockY, 54, rightDockH, 12);
    ctx.fill();
    ctx.stroke();

    if (this.rightRailOpen) {
      drawVectorIcon(ctx, 'calendar', rDockX + 27, dockY + 22, 22, '#fda4af', 2);
      if (this.canCheckIn) {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rDockX + 41, dockY + 12, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('签到', rDockX + 27, dockY + 42);
      hits.add(rDockX, dockY + 4, 54, 46, () => {
        soundFX.playClick();
        this.modal = 'CHECKIN';
      });

      if (ADS_ENABLED) {
        drawVectorIcon(ctx, 'playCircle', rDockX + 27, dockY + 70, 22, '#6ee7b7', 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('领钻石', rDockX + 27, dockY + 90);
        hits.add(rDockX, dockY + 52, 54, 46, () => {
          soundFX.playClick();
          this.openAdShopItem(DAILY_SHOP_ITEMS[0]);
        });
      }
    }
    const rToggleY = dockY + rightDockH - 25;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.65)';
    ctx.beginPath();
    ctx.roundRect(rDockX + 6, rToggleY, 42, 19, 5);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, this.rightRailOpen ? 'chevronUp' : 'chevronDown', rDockX + 27, rToggleY + 9.5, 14, '#a3e635', 2.5);
    hits.add(rDockX + 2, rToggleY - 4, 50, 26, () => {
      soundFX.playClick();
      this.rightRailOpen = !this.rightRailOpen;
    });

    // Map Banner + Crown Notch + Lime Stage Pill
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 16, topY + 2, 32, 16, [6, 6, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, topY + 9);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();

    const bannerW = 166;
    const bannerH = 40;
    const bannerX = (W - bannerW) / 2;
    const bannerY = topY + 14;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(bannerX, bannerY + 4, bannerW, bannerH, 16);
    ctx.fill();
    ctx.fillStyle = '#344966';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bannerX, bannerY, bannerW, bannerH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 18px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mapCfg.name, W / 2, bannerY + 20);

    // Lime Chapter Info Pill
    const chipW = 112;
    const chipH = 22;
    const chipX = (W - chipW) / 2;
    const chipY = bannerY + bannerH - 5;
    ctx.fillStyle = '#84cc16';
    ctx.strokeStyle = '#365314';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(chipX, chipY, chipW, chipH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#020617';
    ctx.textAlign = 'center';
    ctx.fillText(`第 ${currentStage.globalStage}/30 关`, W / 2 - 8, chipY + 11.5);
    drawVectorIcon(ctx, 'info', chipX + chipW - 14, chipY + 11, 13, '#020617', 2.2);
    hits.add(chipX, chipY, chipW, chipH, () => {
      soundFX.playClick();
      this.modal = 'CHAPTER_INFO';
    });

    // 5 Stage Selector Pills
    const stageBarY = chipY + chipH + 10;
    const stageBarW = 224;
    const stageBarX = (W - stageBarW) / 2;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(stageBarX, stageBarY, stageBarW, 34, 12);
    ctx.fill();
    ctx.stroke();

    const sBtnW = (stageBarW - 8 - 24) / 5;
    mapStages.forEach((st, idx) => {
      const unlocked = st.globalStage <= this.save.maxUnlockedStage;
      const cleared = this.save.clearedStages.includes(st.globalStage);
      const selected = this.save.selectedStage === st.globalStage;
      const sx = stageBarX + 4 + idx * (sBtnW + 6);
      const sy = stageBarY + 4;
      ctx.fillStyle = selected
        ? '#fbbf24'
        : cleared
          ? 'rgba(5, 150, 105, 0.85)'
          : unlocked
            ? '#1e293b'
            : 'rgba(15, 23, 42, 0.7)';
      ctx.beginPath();
      ctx.roundRect(sx, sy, sBtnW, 26, 8);
      ctx.fill();

      const labelColor = selected ? '#020617' : cleared ? '#ffffff' : unlocked ? '#e2e8f0' : '#64748b';
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = labelColor;
      ctx.textAlign = 'center';
      if (!unlocked || st.isMajorBoss) {
        if (!unlocked) drawVectorIcon(ctx, 'lock', sx + sBtnW / 2 - 7, sy + 13, 12, labelColor, 2.2);
        else drawVectorIcon(ctx, 'crown', sx + sBtnW / 2 - 7, sy + 13, 13, '#f43f5e', 2.2);
        ctx.fillText(`${st.stageInMap}`, sx + sBtnW / 2 + 6, sy + 13.5);
      } else {
        ctx.fillText(`${st.stageInMap}`, sx + sBtnW / 2, sy + 13.5);
      }
      hits.add(sx, sy, sBtnW, 26, () => this.handleSelectStage(st.globalStage));
    });

    // Bottom Action Zone positions
    const startBtnW = 232;
    const startBtnH = currentStage.isMajorBoss ? 68 : 66;
    const startBtnX = (W - startBtnW) / 2;
    const startBtnY = topY + H - startBtnH - 14;
    const switcherY = startBtnY - 56;

    // Stone Pedestal + 4 Floating Equipped Heroes centered vertically between stage bar and switcher
    const pedCenterY = Math.round((stageBarY + 44 + switcherY) / 2) + 22;
    const pedW = 256;
    const pedH = 32;
    const pedX = (W - pedW) / 2;
    const pedY = pedCenterY;

    // Pedestal drop shadow
    ctx.fillStyle = 'rgba(30, 58, 138, 0.45)';
    ctx.beginPath();
    ctx.roundRect(pedX, pedY + 6, pedW, pedH, 12);
    ctx.fill();

    // Stone Pedestal body
    ctx.fillStyle = makeLinearGradient(ctx, pedX, pedY, pedX, pedY + pedH, [
      [0, '#e0f2fe'],
      [0.5, '#bae6fd'],
      [1, '#38bdf8'],
    ]);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(pedX, pedY, pedW, pedH, 12);
    ctx.fill();
    ctx.stroke();

    const equipped = this.save.equippedSlots.slice(0, 4);
    const totalHeroesW = equipped.length * 62 - 8;
    const hStartX = (W - totalHeroesW) / 2;
    equipped.forEach((heroId, idx) => {
      const floatY = Math.sin(this.animTime * 2.5 + idx * 0.65) * 4;
      const hx = hStartX + idx * 62 + 27;
      const hy = pedY - 14 + floatY;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(hx, pedY + 3, 20, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHeroIcon(ctx, heroId, hx, hy, 54);
      hits.add(hx - 27, hy - 27, 54, 54, () => {
        soundFX.playClick();
        this.selectedHeroInspect = heroId;
      });
    });

    // Map Switcher (< / Progress Bar + 3 Milestone Chests / >)
    draw3DButton(ctx, 16, switcherY + 4, 40, 40, {
      radius: 12,
      topColor: '#fbbf24',
      bottomColor: '#f59e0b',
      borderColor: '#451a03',
      borderWidth: 2.5,
      lipColor: '#451a03',
      lipDepth: 3,
    });
    drawVectorIcon(ctx, 'chevronLeft', 36, switcherY + 24, 22, '#451a03', 3);
    hits.add(16, switcherY + 4, 40, 40, () => this.handleSwitchMap(-1));

    draw3DButton(ctx, W - 56, switcherY + 4, 40, 40, {
      radius: 12,
      topColor: '#fbbf24',
      bottomColor: '#f59e0b',
      borderColor: '#451a03',
      borderWidth: 2.5,
      lipColor: '#451a03',
      lipDepth: 3,
    });
    drawVectorIcon(ctx, 'chevronRight', W - 36, switcherY + 24, 22, '#451a03', 3);
    hits.add(W - 56, switcherY + 4, 40, 40, () => this.handleSwitchMap(1));

    const trackX = 76;
    const trackW = W - 152;
    const trackY = switcherY + 18;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(trackX, trackY, trackW, 14, 7);
    ctx.fill();
    ctx.stroke();

    if (mapProgressPct > 0) {
      ctx.fillStyle = makeLinearGradient(ctx, trackX, trackY, trackX + trackW, trackY, [
        [0, '#fbbf24'],
        [1, '#fde047'],
      ]);
      ctx.beginPath();
      ctx.roundRect(trackX + 2, trackY + 2, ((trackW - 4) * mapProgressPct) / 100, 10, 5);
      ctx.fill();
    }

    const milestones = [
      { pct: 40, tier: 'wood' },
      { pct: 60, tier: 'gold' },
      { pct: 100, tier: 'diamond' },
    ];
    milestones.forEach((m) => {
      const mx = trackX + (trackW * m.pct) / 100;
      const my = trackY + 1;
      const unlocked = mapProgressPct >= m.pct;
      const claimed = claimedList.includes(m.pct);
      const pulseScale = unlocked && !claimed ? 1 + Math.sin(this.animTime * 5) * 0.08 : 1;

      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(pulseScale, pulseScale);
      drawChestGraphic(ctx, m.tier, 0, 0, 32);
      ctx.restore();

      if (claimed) {
        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(mx + 12, my - 10, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'check', mx + 12, my - 10, 10, '#020617', 2.8);
      }

      drawOutlinedText(ctx, claimed ? '已领' : `${m.pct}%`, mx, my + 21, {
        font: `800 11px ${FONT_NUM}`,
        fill: claimed ? '#6ee7b7' : unlocked ? '#fcd34d' : '#ffffff',
        stroke: '#0f172a',
        lineWidth: 2.5,
      });

      hits.add(mx - 20, my - 20, 40, 48, () => this.handleClaimMilestone(m.pct));
    });

    // Main Start / Boss Battle Button
    const isBossStage = currentStage.isMajorBoss;
    if (isBossStage) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.roundRect(startBtnX - 5, startBtnY - 3, startBtnW + 10, startBtnH + 10, 20);
      ctx.fill();
      ctx.restore();
    }
    const py = draw3DButton(ctx, startBtnX, startBtnY, startBtnW, startBtnH, {
      radius: 16,
      topColor: isBossStage ? '#fb923c' : '#fcd34d',
      midColor: isBossStage ? '#dc2626' : '#fbbf24',
      bottomColor: isBossStage ? '#9f1239' : '#f59e0b',
      borderColor: isBossStage ? '#4c0519' : '#451a03',
      borderWidth: 3,
      lipColor: isBossStage ? '#4c0519' : '#451a03',
      lipDepth: 5,
      gloss: isBossStage,
    });

    if (isBossStage) {
      drawVectorIcon(ctx, 'skull', W / 2 - 64, py + 23, 18, '#fde68a', 2);
      drawVectorIcon(ctx, 'swords', W / 2 + 64, py + 23, 17, '#fde68a', 2);
    }
    drawOutlinedText(ctx, isBossStage ? '挑战Boss关' : '开始游戏', W / 2, py + 24, {
      font: `800 20px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#0b0d14',
      lineWidth: 4,
    });

    // Bottom pill: 第X关 · meat x3
    ctx.fillStyle = isBossStage ? 'rgba(0, 0, 0, 0.32)' : 'rgba(69, 26, 3, 0.65)';
    ctx.strokeStyle = isBossStage ? 'rgba(252, 211, 77, 0.35)' : 'rgba(253, 230, 138, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 54, py + 41, 108, 20, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = isBossStage ? '#fde68a' : '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText(`第${currentStage.globalStage}关 ·`, W / 2 - 14, py + 51.5);
    drawResourceIcon(ctx, 'meat', W / 2 + 22, py + 51, 14);
    ctx.font = `800 11px ${FONT_NUM}`;
    ctx.fillText('x3', W / 2 + 37, py + 51.5);

    hits.add(startBtnX, startBtnY, startBtnW, startBtnH + 5, () => this.handleLaunchGame('normal'));
  }

  _renderUpgradeTab(ctx, W, topY, H, hits) {
    // HEROES VIEW (exact dark #1e212d bg + lavender #957fd8 showcase + 4-col grid)
    ctx.fillStyle = '#1e212d';
    ctx.fillRect(0, topY, W, H);

    const panelX = 8;
    const panelY = topY + 12;
    const panelW = W - 16;
    const panelH = 198;

    // Lavender Panel Shadow + Body
    ctx.fillStyle = '#0b0d14';
    ctx.beginPath();
    ctx.roundRect(panelX, panelY + 4, panelW, panelH, 16);
    ctx.fill();
    ctx.fillStyle = '#957fd8';
    ctx.strokeStyle = '#0b0d14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(panelX, panelY, panelW, panelH, 16);
    ctx.fill();
    ctx.stroke();

    // Floating Gold Ribbon Banner: 上阵武器
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#0b0d14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 74, panelY - 8, 18, 24, 5);
    ctx.roundRect(W / 2 + 56, panelY - 8, 18, 24, 5);
    ctx.fill();
    ctx.stroke();

    draw3DButton(ctx, W / 2 - 64, panelY - 12, 128, 28, {
      radius: 11,
      topColor: '#fde047',
      midColor: '#fbbf24',
      bottomColor: '#f59e0b',
      borderColor: '#0b0d14',
      borderWidth: 2.5,
      lipColor: '#78350f',
      lipDepth: 2,
    });
    drawOutlinedText(ctx, '上阵武器', W / 2, panelY + 2.5, {
      font: `800 14px ${FONT_STACK}`,
      stroke: '#0b0d14',
      lineWidth: 3.5,
    });

    // Centered Damage Enhance Pill + (?) Help
    const totalWeaponLv = HERO_ORDER.reduce(
      (acc, id) => acc + (this.save.unlockedHeroes.includes(id) ? this.save.heroLevels[id] || 1 : 0),
      0
    );
    const damageEnhancePct = (
      Math.max(0, totalWeaponLv - 4) * 0.35 +
      Math.max(0, this.save.unlockedHeroes.length - 4) * 0.5
    ).toFixed(2);

    const rowY = panelY + 24;
    const enhPillW = 128;
    const enhGroupW = enhPillW + 8 + 24;
    const enhX = Math.round(W / 2 - enhGroupW / 2);
    ctx.fillStyle = '#6957a3';
    ctx.strokeStyle = '#3e316b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(enhX, rowY, enhPillW, 22, 8);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'swords', enhX + 12, rowY + 11, 13, '#fcd34d', 2.2);
    drawOutlinedText(ctx, `伤害增强: ${damageEnhancePct}%`, enhX + enhPillW / 2 + 7, rowY + 11.5, {
      font: `800 11px ${FONT_NUM}`,
      lineWidth: 2.2,
    });

    // (?) Circle button
    const helpCx = enhX + enhPillW + 20;
    ctx.fillStyle = makeLinearGradient(ctx, helpCx - 12, rowY - 1, helpCx - 12, rowY + 23, [
      [0, '#fbbf24'],
      [1, '#ea580c'],
    ]);
    ctx.strokeStyle = '#0b0d14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(helpCx, rowY + 11, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 12px ${FONT_NUM}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('?', helpCx, rowY + 11.5);
    hits.add(helpCx - 14, rowY - 2, 28, 26, () => {
      soundFX.playClick();
      this.modal = 'WEAPON_HELP';
    });

    // 4 Equipped Slots
    const slotGap = 6;
    const slotW = (panelW - 16 - slotGap * 3) / 4;
    const slotH = 114;
    const slotY = panelY + 55;

    for (let slotIdx = 0; slotIdx < 4; slotIdx++) {
      const sx = panelX + 8 + slotIdx * (slotW + slotGap);
      const heroId = this.save.equippedSlots[slotIdx];
      if (!heroId) {
        ctx.save();
        ctx.fillStyle = 'rgba(120, 99, 184, 0.6)';
        ctx.strokeStyle = '#4c3b80';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.roundRect(sx, slotY, slotW, slotH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.font = `700 12px ${FONT_STACK}`;
        ctx.fillStyle = '#e9d5ff';
        ctx.textAlign = 'center';
        ctx.fillText('空位', sx + slotW / 2, slotY + slotH / 2);
      } else {
        this._drawWeaponCard(ctx, sx, slotY, slotW, slotH, heroId, true, slotIdx === 0);
        hits.add(sx, slotY, slotW, slotH, () => {
          soundFX.playClick();
          this.selectedHeroInspect = heroId;
        });
      }
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = '#3c2d6e';
      ctx.textAlign = 'center';
      ctx.fillText(`${slotIdx + 1}`, sx + slotW / 2, slotY + slotH + 14);
    }

    // Lower Scrollable 4-Column Arsenal Grid
    const remaining = HERO_ORDER.filter((id) => !this.save.equippedSlots.includes(id)).sort((a, b) => {
      const au = this.save.unlockedHeroes.includes(a) ? 0 : 1;
      const bu = this.save.unlockedHeroes.includes(b) ? 0 : 1;
      if (au !== bu) return au - bu;
      return HERO_ORDER.indexOf(a) - HERO_ORDER.indexOf(b);
    });

    const gridX = 10;
    const gridY = panelY + panelH + 12;
    const gridW = W - 20;
    const gridH = topY + H - gridY;
    const cGap = 8;
    const cardW = (gridW - cGap * 3) / 4;
    const cardH = 114;
    const rows = Math.ceil(remaining.length / 4);
    const totalH = rows * (cardH + 10) + 16;

    ctx.save();
    ctx.beginPath();
    ctx.rect(gridX - 4, gridY, gridW + 8, gridH);
    ctx.clip();

    for (let i = 0; i < remaining.length; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const cx = gridX + col * (cardW + cGap);
      const cy = gridY + 4 + row * (cardH + 10) - this.arsenalScroll.offset;
      if (cy + cardH < gridY || cy > gridY + gridH) continue;

      const heroId = remaining[i];
      this._drawWeaponCard(ctx, cx, cy, cardW, cardH, heroId, false, false);
      const tapTop = Math.max(gridY, cy);
      const tapBot = Math.min(gridY + gridH, cy + cardH);
      if (tapBot > tapTop) {
        hits.add(cx, tapTop, cardW, tapBot - tapTop, () => {
          soundFX.playClick();
          this.selectedHeroInspect = heroId;
        });
      }
    }
    ctx.restore();

    hits.addScroll(gridX, gridY, gridW, gridH, this.arsenalScroll, totalH - gridH);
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
    ctx.fillStyle = '#222531';
    ctx.fillRect(0, 0, W, bottomLimitY);

    // Top Sunset Banner (146px)
    const bannerH = 146 + Math.round(safeTop * 0.4);
    const sunset = getShopGraphic('sunset_banner');
    if (sunset) {
      drawCoverImage(ctx, sunset, 0, 0, W, bannerH, 1);
    } else {
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, 0, W, bannerH);
      drawOutlinedText(ctx, '普通商店', W / 2, bannerH - 36, {
        font: `800 28px ${FONT_STACK}`,
        lineWidth: 5,
      });
    }
    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, bannerH - 3, W, 3);

    // Scrollable shelves viewport
    const viewY = bannerH;
    const viewH = bottomLimitY - bannerH;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, viewY, W, viewH);
    ctx.clip();

    const sy0 = viewY - this.shopScroll.offset;
    let y = sy0 + 10;

    const addSectionHeader = (title) => {
      ctx.fillStyle = '#313646';
      ctx.fillRect(0, y, W, 30);
      ctx.fillStyle = '#0b0d14';
      ctx.fillRect(0, y, W, 2);
      ctx.fillRect(0, y + 28, W, 2);
      drawOutlinedText(ctx, title, W / 2, y + 15.5, {
        font: `800 14px ${FONT_STACK}`,
        lineWidth: 3,
      });
      y += 38;
    };

    const hitIfVisible = (hx, hy, hw, hh, fn) => {
      const t = Math.max(viewY, hy);
      const b = Math.min(viewY + viewH, hy + hh);
      if (b > t) hits.add(hx, t, hw, b - t, fn);
    };

    // 宝箱商店 Section
    addSectionHeader('宝箱商店');

    // Shop Level Progress Row
    draw3DButton(ctx, 12, y, 48, 22, {
      radius: 8,
      topColor: '#4ade80',
      bottomColor: '#16a34a',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: null,
      lipDepth: 0,
    });
    drawOutlinedText(ctx, `Lv.${this.shopLevel}`, 36, y + 11.5, {
      font: `800 12px ${FONT_NUM}`,
      lineWidth: 2.5,
    });

    const expX = 68;
    const expW = W - 108;
    ctx.fillStyle = '#12141c';
    ctx.strokeStyle = '#0b0d14';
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
    drawOutlinedText(ctx, `${this.shopExp}/${this.shopExpMax}`, expX + expW / 2, y + 11.5, {
      font: `800 11px ${FONT_NUM}`,
      lineWidth: 2.2,
    });

    // Help circle button
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#0b0d14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W - 22, y + 11, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 13px ${FONT_NUM}`;
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.fillText('?', W - 22, y + 11.5);
    hitIfVisible(W - 36, y - 2, 28, 28, () => {
      soundFX.playClick();
      this.modal = 'SHOP_HELP';
    });
    y += 32;

    // Dual Chest Gacha Cards
    const chestCardW = (W - 34) / 2;
    const chestCardH = 216;
    [
      {
        variant: 'normal',
        title: '普通宝箱',
        tagPrefix: '必出 ',
        tagHigh: '优秀',
        tagHighColor: '#a3e635',
        tagSuffix: ' 补给',
        tagBg: 'rgba(21, 45, 72, 0.92)',
        topC: '#0ea5e9',
        midC: '#0284c7',
        botC: '#0369a1',
        cost: 100,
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
        tagBg: 'rgba(52, 23, 84, 0.92)',
        topC: '#a855f7',
        midC: '#9333ea',
        botC: '#6b21a8',
        cost: 300,
        adUsed: this.dailyBought.chest_epic_ad || 0,
        adMax: 2,
        graphic: 'chest_epic',
      },
    ].forEach((c, idx) => {
      const cx = 12 + idx * (chestCardW + 10);
      draw3DButton(ctx, cx, y, chestCardW, chestCardH, {
        radius: 14,
        topColor: c.topC,
        midColor: c.midC,
        bottomColor: c.botC,
        borderColor: '#0b0d14',
        borderWidth: 2.5,
        lipColor: '#0b0d14',
        lipDepth: 4,
      });

      // Comic sunburst rays clipped inside card
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx + 2, y + 2, chestCardW - 4, chestCardH - 4, 12);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      const rcx = cx + chestCardW / 2;
      const rcy = y + chestCardH * 0.56;
      for (let ri = 0; ri < 12; ri++) {
        const a0 = (ri * Math.PI) / 6;
        const a1 = a0 + Math.PI / 12;
        ctx.beginPath();
        ctx.moveTo(rcx, rcy);
        ctx.lineTo(rcx + Math.cos(a0) * 180, rcy + Math.sin(a0) * 180);
        ctx.lineTo(rcx + Math.cos(a1) * 180, rcy + Math.sin(a1) * 180);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      drawOutlinedText(ctx, c.title, cx + chestCardW / 2, y + 19, {
        font: `800 16px ${FONT_STACK}`,
        lineWidth: 3.5,
      });

      // Speech tag
      ctx.fillStyle = c.tagBg;
      ctx.beginPath();
      ctx.roundRect(cx + 12, y + 36, chestCardW - 24, 24, 8);
      ctx.fill();
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(`${c.tagPrefix}${c.tagHigh}${c.tagSuffix}`, cx + chestCardW / 2, y + 48.5);

      const cg = getShopGraphic(c.graphic);
      if (cg) ctx.drawImage(cg, cx + chestCardW / 2 - 46, y + 66, 92, 92);

      // Gem + Video Ad buttons
      const btnY = y + chestCardH - 46;
      const gemBtnW = ADS_ENABLED ? chestCardW - 68 : chestCardW - 20;
      draw3DButton(ctx, cx + 10, btnY, gemBtnW, 34, {
        radius: 9,
        topColor: '#fde047',
        bottomColor: '#eab308',
        borderColor: '#0b0d14',
        borderWidth: 2,
        lipColor: '#78350f',
        lipDepth: 3,
      });
      drawResourceIcon(ctx, 'gem', ADS_ENABLED ? cx + 28 : cx + chestCardW / 2 - 22, btnY + 17, 17);
      drawOutlinedText(
        ctx,
        `${c.cost}`,
        ADS_ENABLED ? cx + gemBtnW / 2 + 16 : cx + chestCardW / 2 + 12,
        btnY + 17.5,
        {
          font: `800 14px ${FONT_NUM}`,
          lineWidth: 3,
        }
      );
      hitIfVisible(cx + 10, btnY, gemBtnW, 36, () => this.handleOpenChest(c.variant, false));

      if (ADS_ENABLED) {
        const adX = cx + 16 + gemBtnW;
        const adExhausted = c.adUsed >= c.adMax;
        draw3DButton(ctx, adX, btnY, 42, 34, {
          radius: 9,
          topColor: adExhausted ? '#475569' : '#4ade80',
          bottomColor: adExhausted ? '#334155' : '#16a34a',
          borderColor: '#0b0d14',
          borderWidth: 2,
          lipColor: adExhausted ? '#1e293b' : '#14532d',
          lipDepth: 3,
        });
        drawVectorIcon(ctx, 'video', adX + 21, btnY + 17, 19, '#ffffff', 2);
        hitIfVisible(adX, btnY, 42, 36, () => this.handleOpenChest(c.variant, true));
      }
    });
    y += chestCardH + 14;

    // 钻石商店 Section
    addSectionHeader('钻石商店');
    const col3W = (W - 44) / 3;
    const col3H = 118;
    const packGemImg = getShopGraphic('pack_gem');

    for (let i = 0; i < DIAMOND_PACKS.length; i++) {
      const pack = DIAMOND_PACKS[i];
      const col = i % 3;
      const row = Math.floor(i / 3);
      const px = 12 + col * (col3W + 10);
      const py = y + row * (col3H + 12);
      const hasBonus = !((this.save.firstRechargeClaimed || {})[pack.id]);

      draw3DButton(ctx, px, py, col3W, col3H, {
        radius: 12,
        topColor: '#4cd964',
        bottomColor: '#4cd964',
        borderColor: '#0b0d14',
        borderWidth: 2.5,
        lipColor: '#0b0d14',
        lipDepth: 4,
      });

      drawOutlinedText(ctx, '钻石', px + col3W / 2, py + 12, {
        font: `800 12px ${FONT_STACK}`,
        lineWidth: 2.5,
      });

      ctx.fillStyle = makeLinearGradient(ctx, px + col3W / 2 - 32, py + 24, px + col3W / 2 + 32, py + 86, [
        [0, '#c084fc'],
        [0.5, '#a855f7'],
        [1, '#7e22ce'],
      ]);
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(px + col3W / 2 - 31, py + 23, 62, 62, 12);
      ctx.fill();
      ctx.stroke();
      if (packGemImg) ctx.drawImage(packGemImg, px + col3W / 2 - 22, py + 31, 44, 44);
      drawOutlinedText(ctx, pack.amountLabel, px + col3W / 2 + 27, py + 76, {
        font: `800 11px ${FONT_NUM}`,
        align: 'right',
        lineWidth: 2.5,
      });

      ctx.fillStyle = '#1e8e4e';
      ctx.beginPath();
      ctx.roundRect(px + 2, py + col3H - 27, col3W - 4, 25, [0, 0, 9, 9]);
      ctx.fill();
      ctx.fillStyle = '#0b0d14';
      ctx.fillRect(px + 1, py + col3H - 28, col3W - 2, 2);
      drawOutlinedText(ctx, `${pack.priceYuan}元`, px + col3W / 2, py + col3H - 14, {
        font: `800 13px ${FONT_NUM}`,
        lineWidth: 2.5,
      });

      if (hasBonus) {
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#0b0d14';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(px + col3W - 42, py - 9, 46, 26, 12);
        ctx.fill();
        ctx.stroke();
        drawOutlinedText(ctx, '再送', px + col3W - 19, py - 1, {
          font: `800 8.5px ${FONT_STACK}`,
          lineWidth: 1.8,
        });
        drawOutlinedText(ctx, pack.bonusLabel, px + col3W - 19, py + 9.5, {
          font: `800 9.5px ${FONT_NUM}`,
          fill: '#fde68a',
          lineWidth: 1.8,
        });
      }

      hitIfVisible(px, py, col3W, col3H, () => {
        soundFX.playClick();
        this.pendingDiamondPack = pack;
      });
    }
    y += Math.ceil(DIAMOND_PACKS.length / 3) * (col3H + 12) + 6;

    // 金币商店 Section
    addSectionHeader('金币商店');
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
        borderColor: '#0b0d14',
        borderWidth: 2.5,
        lipColor: '#0b0d14',
        lipDepth: 4,
      });
      drawOutlinedText(ctx, '金币', px + col3W / 2, py + 12, {
        font: `800 12px ${FONT_STACK}`,
        lineWidth: 2.5,
      });
      ctx.fillStyle = makeLinearGradient(ctx, px + col3W / 2 - 31, py + 23, px + col3W / 2 + 31, py + 85, [
        [0, '#38bdf8'],
        [1, '#0284c7'],
      ]);
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(px + col3W / 2 - 31, py + 23, 62, 62, 12);
      ctx.fill();
      ctx.stroke();
      if (packCoinImg) ctx.drawImage(packCoinImg, px + col3W / 2 - 22, py + 31, 44, 44);
      drawOutlinedText(ctx, pack.amountLabel, px + col3W / 2 + 27, py + 76, {
        font: `800 11px ${FONT_NUM}`,
        align: 'right',
        lineWidth: 2.5,
      });

      ctx.fillStyle = '#c27803';
      ctx.beginPath();
      ctx.roundRect(px + 2, py + col3H - 27, col3W - 4, 25, [0, 0, 9, 9]);
      ctx.fill();
      ctx.fillStyle = '#0b0d14';
      ctx.fillRect(px + 1, py + col3H - 28, col3W - 2, 2);

      if (pack.currency === 'ad') {
        drawVectorIcon(ctx, 'video', px + col3W / 2 - 20, py + col3H - 14.5, 14, '#bef264', 2);
        drawOutlinedText(ctx, adExhausted ? '已领完' : '看广告', px + col3W / 2 + 8, py + col3H - 14, {
          font: `800 11px ${FONT_STACK}`,
          lineWidth: 2.2,
        });
      } else {
        drawResourceIcon(ctx, 'gem', px + col3W / 2 - 14, py + col3H - 14.5, 14);
        drawOutlinedText(ctx, `${pack.price}`, px + col3W / 2 + 10, py + col3H - 14, {
          font: `800 12px ${FONT_NUM}`,
          lineWidth: 2.2,
        });
      }
      ctx.restore();
      if (!adExhausted) {
        hitIfVisible(px, py, col3W, col3H, () => this.handleBuyCoinPack(pack));
      }
    });
    y += col3H + 18;

    // 每日特惠 Section
    addSectionHeader('每日特惠');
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
      const py = y + row * (col3H + 12);
      const bought = this.dailyBought[item.id] || 0;
      const soldOut = bought >= item.dailyLimit;

      const cardColor = soldOut
        ? '#475569'
        : item.currency === 'ad'
          ? '#10b981'
          : item.currency === 'gems'
            ? '#0ea5e9'
            : '#fbbf24';

      ctx.save();
      if (soldOut) ctx.globalAlpha = 0.7;
      draw3DButton(ctx, px, py, col3W, col3H, {
        radius: 12,
        topColor: cardColor,
        bottomColor: cardColor,
        borderColor: '#0b0d14',
        borderWidth: 2.5,
        lipColor: '#0b0d14',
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
      drawOutlinedText(ctx, titleLabel, px + col3W / 2, py + 12, {
        font: `800 11px ${FONT_STACK}`,
        lineWidth: 2.4,
        maxWidth: col3W - 8,
      });

      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px + col3W / 2 - 31, py + 23, 62, 62, 12);
      ctx.fill();
      ctx.stroke();

      if (item.rewardType === 'icetea_hero') drawHeroIcon(ctx, 'icetea', px + col3W / 2, py + 53, 44);
      else if (item.rewardType === 'caishen_hero') drawHeroIcon(ctx, 'caishen', px + col3W / 2, py + 53, 44);
      else if (item.rewardType === 'hero_upgrade') drawVectorIcon(ctx, 'book', px + col3W / 2, py + 53, 30, '#fcd34d', 2.2);
      else if (item.rewardType === 'stamina') drawResourceIcon(ctx, 'meat', px + col3W / 2, py + 53, 38);
      else drawResourceIcon(ctx, 'ticket', px + col3W / 2, py + 53, 38);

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
      drawOutlinedText(ctx, amtTag, px + col3W / 2 + 27, py + 76, {
        font: `800 10.5px ${FONT_NUM}`,
        align: 'right',
        lineWidth: 2.2,
      });

      ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
      ctx.beginPath();
      ctx.roundRect(px + 2, py + col3H - 27, col3W - 4, 25, [0, 0, 9, 9]);
      ctx.fill();
      ctx.fillStyle = '#0b0d14';
      ctx.fillRect(px + 1, py + col3H - 28, col3W - 2, 2);

      if (soldOut) {
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText('已售罄', px + col3W / 2, py + col3H - 14);
      } else if (item.currency === 'ad') {
        drawVectorIcon(ctx, 'video', px + col3W / 2 - 20, py + col3H - 14.5, 14, '#bef264', 2);
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('看广告', px + col3W / 2 + 8, py + col3H - 14);
      } else {
        drawResourceIcon(ctx, item.currency === 'coins' ? 'coin' : 'gem', px + col3W / 2 - 14, py + col3H - 14.5, 13);
        ctx.font = `800 12px ${FONT_NUM}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`${item.price}`, px + col3W / 2 + 9, py + col3H - 14);
      }
      ctx.restore();
      if (!soldOut) {
        hitIfVisible(px, py, col3W, col3H, () => this.handleBuyDailyItem(item));
      }
    });

    y += Math.ceil(dailySpecials.length / 3) * (col3H + 12) + 20;
    const totalContentH = y - sy0;
    ctx.restore();

    hits.addScroll(0, viewY, W, viewH, this.shopScroll, totalContentH - viewH);
  }

  _renderDungeonTab(ctx, W, topY, H, hits) {
    const px = 12;
    const py = topY + 8;
    const pw = W - 24;
    const ph = H - 16;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 18);
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px + 16, py + 16, 28, 28, 8);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'swords', px + 30, py + 30, 16, '#fda4af', 2);

    ctx.font = `800 16px ${FONT_STACK}`;
    ctx.fillStyle = '#fda4af';
    ctx.textAlign = 'left';
    ctx.fillText('首领悬赏试炼', px + 52, py + 30.5);

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(px + pw - 74, py + 17, 58, 26, 13);
    ctx.fill();
    ctx.stroke();
    drawResourceIcon(ctx, 'ticket', px + pw - 57, py + 30, 15);
    ctx.font = `800 12px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.save.tickets}`, px + pw - 34, py + 30.5);

    ctx.fillStyle = 'rgba(51, 65, 85, 0.8)';
    ctx.fillRect(px + 16, py + 54, pw - 32, 1);

    // Info Card
    const cardY = py + 70;
    ctx.fillStyle = makeLinearGradient(ctx, px + 16, cardY, px + 16, cardY + 176, [
      [0, 'rgba(30, 41, 59, 0.95)'],
      [1, 'rgba(15, 23, 42, 0.92)'],
    ]);
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.9)';
    ctx.beginPath();
    ctx.roundRect(px + 16, cardY, pw - 32, 176, 16);
    ctx.fill();
    ctx.stroke();

    const st = this.currentStage;
    ctx.font = `800 14px ${FONT_STACK}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'left';
    ctx.fillText(`第 ${st.globalStage} 关试炼 · ${st.bossName}`, px + 30, cardY + 26, pw - 135);

    ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.4)';
    ctx.beginPath();
    ctx.roundRect(px + pw - 96, cardY + 15, 64, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = '#fda4af';
    ctx.textAlign = 'center';
    ctx.fillText('高收益模式', px + pw - 64, cardY + 25.5);

    ctx.font = `500 12px ${FONT_STACK}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText('挑战模式将以更快节奏刷新黄金宝箱与精英敌潮，', px + 30, cardY + 58);
    ctx.fillText('击破关底首领可获得丰厚额外赏金。', px + 30, cardY + 78);

    const bGap = 8;
    const bw = (pw - 60 - bGap * 2) / 3;
    const by = cardY + 106;
    [
      { icon: 'coin', label: '1.6x', c: '#fcd34d', b: 'rgba(245, 158, 11, 0.3)', isChest: false },
      { icon: 'gem', label: '1.4x', c: '#6ee7b7', b: 'rgba(16, 185, 129, 0.3)', isChest: false },
      { icon: 'gold', label: '高频宝箱', c: '#67e8f9', b: 'rgba(6, 182, 212, 0.3)', isChest: true },
    ].forEach((b, idx) => {
      const bx = px + 30 + idx * (bw + bGap);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.strokeStyle = b.b;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 46, 12);
      ctx.fill();
      ctx.stroke();
      if (b.isChest) drawChestGraphic(ctx, 'gold', bx + bw / 2 - 22, by + 23, 20);
      else drawResourceIcon(ctx, b.icon, bx + bw / 2 - 16, by + 23, 17);
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = b.c;
      ctx.textAlign = 'left';
      ctx.fillText(b.label, bx + bw / 2 - (b.isChest ? 8 : 2), by + 23.5);
    });

    // Launch Trial Button
    const btnX = px + 16;
    const btnW = pw - 32;
    const btnH = 52;
    const btnY = py + ph - btnH - 18;
    const pY = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
      radius: 16,
      topColor: '#f43f5e',
      bottomColor: '#be123c',
      borderColor: '#4c0519',
      borderWidth: 3,
      lipColor: '#4c0519',
      lipDepth: 4,
    });
    drawVectorIcon(ctx, 'zap', W / 2 - 64, pY + 26, 20, '#ffffff', 2.2);
    ctx.font = `800 18px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('开启试炼', W / 2 - 6, pY + 26.5);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.roundRect(W / 2 + 42, pY + 14, 48, 24, 8);
    ctx.fill();
    drawResourceIcon(ctx, 'ticket', W / 2 + 54, pY + 26, 14);
    ctx.font = `800 12px ${FONT_NUM}`;
    ctx.fillStyle = '#fde68a';
    ctx.fillText('×1', W / 2 + 74, pY + 26.5);

    hits.add(btnX, btnY, btnW, btnH, () => this.handleLaunchGame('dungeon'));
  }

  _renderBottomNav(ctx, W, H, navH, safeBottom, hits) {
    const navY = H - navH;

    // Translucent dark navy bar matching screenshot over background pebbles
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(0, navY, W, navH);

    // Subtle slate top divider line
    ctx.fillStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.fillRect(0, navY, W, 1.5);

    const tabs = [
      { id: 'SHOP', label: '商店', icon: 'shop', color: '#fb7185' },
      { id: 'UPGRADE', label: '上阵', icon: 'shield', color: '#fbbf24' },
      { id: 'BATTLE', label: '战斗', icon: 'swords', color: '#67e8f9' },
      { id: 'IDLE', label: '家园', icon: 'home', color: '#34d399' },
    ];
    const padX = 6;
    const tabW = (W - padX * 2) / 4;

    tabs.forEach((t, idx) => {
      const active = this.activeTab === t.id;
      const colX = padX + idx * tabW;
      const cx = colX + tabW / 2;

      if (active) {
        const cardX = colX + 2;
        const cardW = tabW - 4;
        const cardY = navY - 8;
        const cardH = 67;
        const radius = 16;

        ctx.save();
        // Translucent deep teal-cyan gradient fill
        ctx.fillStyle = makeLinearGradient(ctx, cardX, cardY, cardX, cardY + cardH, [
          [0, 'rgba(14, 116, 144, 0.74)'],
          [1, 'rgba(11, 79, 108, 0.84)'],
        ]);
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, radius);
        ctx.fill();

        // Outer dark hairline for crisp separation
        ctx.strokeStyle = 'rgba(11, 13, 20, 0.9)';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, radius);
        ctx.stroke();

        // Crisp pure white border matching screenshot
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, radius);
        ctx.stroke();
        ctx.restore();
      }

      const iconY = active ? navY + 14 : navY + 21;
      const labelY = active ? navY + 43 : navY + 48;
      const iconSize = active ? 26 : 25;

      drawVectorIcon(ctx, t.icon, cx, iconY, iconSize, active ? '#67e8f9' : t.color, 2.3);

      ctx.save();
      ctx.font = `800 13px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.label, cx, labelY);
      ctx.restore();

      hits.add(colX, navY - 8, tabW, navH + 8, () => {
        soundFX.playClick();
        this.showStaminaCountdown = false;
        this.activeTab = t.id;
      });
    });
  }
}

module.exports = { LobbyScreen };
