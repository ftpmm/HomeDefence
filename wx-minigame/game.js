const {
  BATTLE_STAMINA_COST,
  DEFAULT_SAVE,
  HEROES,
  HERO_ORDER,
  MAPS,
  MAX_DAILY_QUICK_IDLE,
  MAX_IDLE_SLOTS,
  NPCS,
  NPC_MAX_LEVEL,
  STAGES,
  getWeaponShardsRequired,
} = require('./js/data/gameData');
const {
  computeViewport,
  ensureRoundRectPolyfill,
  getStorage,
  removeStorage,
  setStorage,
} = require('./js/utils/adapter');
const { soundFX } = require('./js/utils/sound');
const { makeHitRegistry } = require('./js/utils/canvasUi');
const {
  applyTimedStaminaRegen,
  spendBattleStamina,
} = require('./js/utils/staminaSystem');
const { SplashScreen } = require('./js/screens/splashScreen');
const { LoadingScreen } = require('./js/screens/loadingScreen');
const { LobbyScreen } = require('./js/screens/lobbyScreen');
const { BattleArena } = require('./js/screens/battleArena');

const SAVE_KEY = 'home_defense_save_v2';

function cloneObj(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function sanitizeHeroId(id) {
  return id && Object.prototype.hasOwnProperty.call(HEROES, id) ? id : null;
}

function sanitizeNpcId(id) {
  return id && Object.prototype.hasOwnProperty.call(NPCS, id) ? id : null;
}

function normalizeEquippedSlots(slots, unlockedHeroes) {
  const unique = [];
  (slots || []).forEach((id) => {
    if (HEROES[id] && unlockedHeroes.includes(id) && !unique.includes(id)) {
      unique.push(id);
    }
  });
  if (unique.length === 0 || !(HEROES[unique[0]] && HEROES[unique[0]].canStarter)) {
    const starterIdx = unique.findIndex((id) => HEROES[id] && HEROES[id].canStarter);
    if (starterIdx > 0) {
      const starter = unique.splice(starterIdx, 1)[0];
      unique.unshift(starter);
    } else if (starterIdx === -1) {
      const fallbackStarter =
        unlockedHeroes.find((id) => HEROES[id] && HEROES[id].canStarter) || 'bullet';
      unique.unshift(fallbackStarter);
    }
  }
  return unique.slice(0, 4);
}

function applyShardUnlocks(save) {
  const unlockReq = getWeaponShardsRequired(1);
  let changed = false;
  const unlockedHeroes = [...(save.unlockedHeroes || [])];
  const heroLevels = { ...(save.heroLevels || {}) };
  const weaponShards = { ...(save.weaponShards || {}) };
  const maxCleared =
    save.clearedStages && save.clearedStages.length > 0
      ? Math.max(...save.clearedStages)
      : 0;

  HERO_ORDER.forEach((heroId) => {
    if (!unlockedHeroes.includes(heroId)) {
      const cfg = HEROES[heroId];
      const stageReached =
        cfg &&
        typeof cfg.unlockStage === 'number' &&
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
    normalizedSlots.length !== (save.equippedSlots || []).length ||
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

function sanitizeSaveObject(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    const def = cloneObj(DEFAULT_SAVE);
    def.idleLastClaimAt = Date.now();
    return applyTimedStaminaRegen(applyShardUnlocks(def));
  }
  const heroLevels = { ...DEFAULT_SAVE.heroLevels };
  Object.entries(parsed.heroLevels || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v > 0) {
      heroLevels[mapped] = Math.max(heroLevels[mapped] || 1, v);
    }
  });

  const weaponShards = { ...DEFAULT_SAVE.weaponShards };
  Object.entries(parsed.weaponShards || {}).forEach(([k, v]) => {
    const mapped = sanitizeHeroId(k);
    if (mapped && typeof v === 'number' && v >= 0) {
      weaponShards[mapped] = v;
    }
  });

  const unlockedList = Array.isArray(parsed.unlockedHeroes)
    ? parsed.unlockedHeroes.map((id) => sanitizeHeroId(String(id))).filter(Boolean)
    : DEFAULT_SAVE.unlockedHeroes;
  const unlockedHeroes = Array.from(
    new Set([...DEFAULT_SAVE.unlockedHeroes, ...unlockedList])
  );

  const equippedList = Array.isArray(parsed.equippedSlots)
    ? parsed.equippedSlots
        .map((id) => sanitizeHeroId(String(id)))
        .filter((id) => id && unlockedHeroes.includes(id))
    : DEFAULT_SAVE.equippedSlots;
  const equippedSlots = normalizeEquippedSlots(equippedList, unlockedHeroes);

  const unlockedNpcs = Array.from(
    new Set(
      (Array.isArray(parsed.unlockedNpcs) ? parsed.unlockedNpcs : [])
        .map((id) => sanitizeNpcId(String(id)))
        .filter(Boolean)
    )
  );
  const npcLevels = {};
  Object.entries(parsed.npcLevels || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 1) {
      npcLevels[mapped] = Math.min(NPC_MAX_LEVEL, Math.floor(v));
    }
  });
  unlockedNpcs.forEach((id) => {
    npcLevels[id] = npcLevels[id] || 1;
  });

  const npcShards = {};
  Object.entries(parsed.npcShards || {}).forEach(([k, v]) => {
    const mapped = sanitizeNpcId(k);
    if (mapped && typeof v === 'number' && v >= 0) {
      npcShards[mapped] = Math.floor(v);
    }
  });

  const idleAssignedNpcs = Array.from(
    new Set(
      (Array.isArray(parsed.idleAssignedNpcs) ? parsed.idleAssignedNpcs : [])
        .map((id) => sanitizeNpcId(String(id)))
        .filter((id) => id && unlockedNpcs.includes(id))
    )
  ).slice(0, MAX_IDLE_SLOTS);

  return applyTimedStaminaRegen(applyShardUnlocks({
    ...cloneObj(DEFAULT_SAVE),
    ...parsed,
    heroLevels,
    weaponShards,
    unlockedHeroes,
    equippedSlots,
    unlockedNpcs,
    npcLevels,
    npcShards,
    idleAssignedNpcs,
    idleLastClaimAt:
      typeof parsed.idleLastClaimAt === 'number' && parsed.idleLastClaimAt > 0
        ? parsed.idleLastClaimAt
        : Date.now(),
    staminaLastRegenAt:
      typeof parsed.staminaLastRegenAt === 'number' && parsed.staminaLastRegenAt > 0
        ? parsed.staminaLastRegenAt
        : 0,
    idleQuickUsedToday:
      typeof parsed.idleQuickUsedToday === 'number' && parsed.idleQuickUsedToday >= 0
        ? Math.min(MAX_DAILY_QUICK_IDLE, Math.floor(parsed.idleQuickUsedToday))
        : 0,
    soundVolume:
      typeof parsed.soundVolume === 'number'
        ? Math.max(0, Math.min(1, parsed.soundVolume))
        : DEFAULT_SAVE.soundVolume,
    musicVolume:
      typeof parsed.musicVolume === 'number'
        ? Math.max(0, Math.min(1, parsed.musicVolume))
        : DEFAULT_SAVE.musicVolume,
    claimedMapMilestones: {
      ...DEFAULT_SAVE.claimedMapMilestones,
      ...(parsed.claimedMapMilestones || {}),
    },
    dailyShopBought: parsed.dailyShopBought || {},
    firstRechargeClaimed: parsed.firstRechargeClaimed || {},
  }));
}

function loadSaveData() {
  try {
    const raw = getStorage(SAVE_KEY);
    if (!raw) {
      const def = cloneObj(DEFAULT_SAVE);
      def.idleLastClaimAt = Date.now();
      return applyTimedStaminaRegen(applyShardUnlocks(def));
    }
    return sanitizeSaveObject(JSON.parse(raw));
  } catch (e) {
    const def = cloneObj(DEFAULT_SAVE);
    def.idleLastClaimAt = Date.now();
    return applyTimedStaminaRegen(applyShardUnlocks(def));
  }
}

// Create main canvas
const canvas =
  typeof wx !== 'undefined' && wx.createCanvas
    ? wx.createCanvas()
    : document.createElement('canvas');
const ctx = canvas.getContext('2d');
ensureRoundRectPolyfill(ctx);

let viewport = computeViewport();
function applyCanvasSize() {
  viewport = computeViewport();
  canvas.width = Math.max(1, Math.round(viewport.screenW * viewport.dpr));
  canvas.height = Math.max(1, Math.round(viewport.screenH * viewport.dpr));
  if (canvas.style) {
    canvas.style.width = `${viewport.screenW}px`;
    canvas.style.height = `${viewport.screenH}px`;
  }
  if (screenState === 'BATTLE' && activeScreen && activeScreen.setViewport) {
    activeScreen.setViewport(viewport.logicalW, viewport.logicalH);
  }
}
applyCanvasSize();

// Persistent state & screen router
let save = loadSaveData();
soundFX.setSoundEnabled(save.soundEnabled !== false);
soundFX.setSoundVolume(typeof save.soundVolume === 'number' ? save.soundVolume : 0.85);
soundFX.setMusicEnabled(save.musicEnabled !== false);
soundFX.setMusicVolume(typeof save.musicVolume === 'number' ? save.musicVolume : 0.78);

let screenState = 'SPLASH';
let loadingTarget = 'LOBBY';
let battleMode = 'normal';
let activeScreen = null;
const hits = makeHitRegistry();

function persistSave(nextSave) {
  save = applyTimedStaminaRegen(applyShardUnlocks(nextSave));
  soundFX.setSoundEnabled(save.soundEnabled !== false);
  soundFX.setSoundVolume(typeof save.soundVolume === 'number' ? save.soundVolume : 0.85);
  soundFX.setMusicEnabled(save.musicEnabled !== false);
  soundFX.setMusicVolume(typeof save.musicVolume === 'number' ? save.musicVolume : 0.78);
  try {
    setStorage(SAVE_KEY, JSON.stringify(save));
  } catch (e) {
    // ignore storage errors
  }
  if (screenState === 'LOBBY' && activeScreen && activeScreen.setSave) {
    activeScreen.setSave(save);
  }
}

function updateSave(updater) {
  const next = updater(save);
  persistSave(next);
}

function resetSave() {
  removeStorage(SAVE_KEY);
  persistSave(cloneObj(DEFAULT_SAVE));
}

function replaceSaveFromCloud(rawCloudSave) {
  const sanitized = sanitizeSaveObject(rawCloudSave);
  persistSave(sanitized);
  return sanitized;
}

function enterScreen(nextState) {
  screenState = nextState;
  hits.clear();

  if (nextState === 'SPLASH') {
    soundFX.setBgmDucked(false);
    soundFX.playBgm('lobby');
    activeScreen = new SplashScreen(
      () => {
        loadingTarget = 'LOBBY';
        enterScreen('LOADING');
      },
      { selectedStage: save.selectedStage }
    );
    return;
  }

  if (nextState === 'LOADING') {
    soundFX.setBgmDucked(false);
    soundFX.playBgm(loadingTarget === 'BATTLE' ? 'battle' : 'lobby');
    const targetStage = STAGES.find((s) => s.globalStage === save.selectedStage) || STAGES[0];
    const targetMap = MAPS.find((m) => m.id === targetStage.mapId) || MAPS[0];
    activeScreen = new LoadingScreen({
      label:
        loadingTarget === 'BATTLE'
          ? `正在部署第 ${save.selectedStage} 关战车与怪潮`
          : '正在进入游戏主界面',
      durationMs: loadingTarget === 'BATTLE' ? 950 : 1100,
      preloadUrls: [loadingTarget === 'BATTLE' ? targetMap.battleBg : targetMap.lobbyBg],
      biomeType: loadingTarget === 'BATTLE' ? targetMap.bossType : undefined,
      onComplete: () => {
        enterScreen(loadingTarget);
      },
    });
    return;
  }

  if (nextState === 'LOBBY') {
    soundFX.setBgmDucked(false);
    soundFX.playBgm('lobby');
    activeScreen = new LobbyScreen(
      save,
      updateSave,
      (mode) => {
        battleMode = mode || 'normal';
        loadingTarget = 'BATTLE';
        enterScreen('LOADING');
      },
      resetSave,
      replaceSaveFromCloud
    );
    return;
  }

  if (nextState === 'BATTLE') {
    soundFX.setBgmDucked(false);
    soundFX.playBgm('battle');
    activeScreen = new BattleArena(
      save,
      battleMode,
      (result) => {
        updateSave((prev) => {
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

          const nextShards = { ...(prev.weaponShards || {}) };
          if (result.shardDrops) {
            Object.entries(result.shardDrops).forEach(([id, amt]) => {
              if (amt > 0) {
                nextShards[id] = (nextShards[id] || 0) + amt;
              }
            });
          }

          const nextUnlockedNpcs = [...(prev.unlockedNpcs || [])];
          const nextNpcLevels = { ...(prev.npcLevels || {}) };
          const nextAssignedNpcs = [...(prev.idleAssignedNpcs || [])];
          if (result.rescuedNpcs) {
            result.rescuedNpcs.forEach((npcId) => {
              if (NPCS[npcId] && !nextUnlockedNpcs.includes(npcId)) {
                nextUnlockedNpcs.push(npcId);
                nextNpcLevels[npcId] = nextNpcLevels[npcId] || 1;
                if (nextAssignedNpcs.length < MAX_IDLE_SLOTS && !nextAssignedNpcs.includes(npcId)) {
                  nextAssignedNpcs.push(npcId);
                }
              }
            });
          }

          const nextNpcShards = { ...(prev.npcShards || {}) };
          if (result.npcShardDrops) {
            Object.entries(result.npcShardDrops).forEach(([id, amt]) => {
              if (NPCS[id] && amt > 0) {
                nextNpcShards[id] = (nextNpcShards[id] || 0) + amt;
              }
            });
          }

          return {
            ...prev,
            coins: prev.coins + result.coinsEarned,
            gems: prev.gems + result.gemsEarned,
            totalKills: prev.totalKills + result.kills,
            clearedStages: cleared,
            maxUnlockedStage: nextUnlock,
            selectedStage: nextSelected,
            weaponShards: nextShards,
            unlockedNpcs: nextUnlockedNpcs,
            npcLevels: nextNpcLevels,
            npcShards: nextNpcShards,
            idleAssignedNpcs: nextAssignedNpcs.slice(0, MAX_IDLE_SLOTS),
            idleLastClaimAt: prev.idleLastClaimAt > 0 ? prev.idleLastClaimAt : Date.now(),
          };
        });
      },
      (nextStageNum) => {
        const clampedStage = Math.min(30, Math.max(1, nextStageNum));
        updateSave((prev) => ({
          ...spendBattleStamina(prev, BATTLE_STAMINA_COST),
          selectedStage: clampedStage,
          maxUnlockedStage: Math.max(prev.maxUnlockedStage, clampedStage),
        }));
        battleMode = 'normal';
        loadingTarget = 'BATTLE';
        enterScreen('LOADING');
      },
      () => {
        enterScreen('LOBBY');
      }
    );
    if (activeScreen && activeScreen.setViewport) {
      activeScreen.setViewport(viewport.logicalW, viewport.logicalH);
    }
  }
}

enterScreen('SPLASH');

// Touch / Pointer handling
const touchState = {
  active: false,
  touchId: null,
  startX: 0,
  startY: 0,
  lastX: 0,
  lastY: 0,
  moved: false,
  sliderTarget: null,
  scrollTarget: null,
  scrollStartOffset: 0,
  panTarget: null,
  panStartX: 0,
  panStartY: 0,
  draggingBattle: false,
};

function toLogical(clientX, clientY) {
  return {
    x: (clientX - viewport.offsetX) / viewport.scale,
    y: (clientY - viewport.offsetY) / viewport.scale,
  };
}

function onPointerDown(clientX, clientY) {
  soundFX.unlock();
  const pt = toLogical(clientX, clientY);
  touchState.active = true;
  touchState.startX = pt.x;
  touchState.startY = pt.y;
  touchState.lastX = pt.x;
  touchState.lastY = pt.y;
  touchState.moved = false;

  const slider = hits.findSlider(pt.x, pt.y);
  if (slider) {
    touchState.sliderTarget = slider;
    touchState.scrollTarget = null;
    touchState.panTarget = null;
    touchState.draggingBattle = false;
    if (slider.onDrag) slider.onDrag(pt.x);
    return;
  }

  touchState.sliderTarget = null;
  touchState.scrollTarget = hits.findScroll(pt.x, pt.y);
  touchState.scrollStartOffset = touchState.scrollTarget
    ? touchState.scrollTarget.state.offset
    : 0;
  touchState.panTarget = touchState.scrollTarget ? null : hits.findPan(pt.x, pt.y);
  touchState.panStartX =
    touchState.panTarget && Number.isFinite(touchState.panTarget.state.x)
      ? touchState.panTarget.state.x
      : 0;
  touchState.panStartY =
    touchState.panTarget && Number.isFinite(touchState.panTarget.state.y)
      ? touchState.panTarget.state.y
      : 0;

  if (
    screenState === 'BATTLE' &&
    activeScreen &&
    !activeScreen.paused &&
    !activeScreen.endResult
  ) {
    const hitBtn = hits.hitTest(pt.x, pt.y);
    if (!hitBtn) {
      touchState.draggingBattle = true;
      activeScreen.handlePointerX(pt.x, viewport.logicalW, viewport.logicalH);
    } else {
      touchState.draggingBattle = false;
    }
  } else {
    touchState.draggingBattle = false;
  }
}

function onPointerMove(clientX, clientY) {
  if (!touchState.active) return;
  const pt = toLogical(clientX, clientY);
  touchState.lastX = pt.x;
  touchState.lastY = pt.y;
  const dist = Math.hypot(pt.x - touchState.startX, pt.y - touchState.startY);
  if (dist > 6) touchState.moved = true;

  if (touchState.sliderTarget) {
    if (touchState.sliderTarget.onDrag) {
      touchState.sliderTarget.onDrag(pt.x);
    }
    return;
  }

  if (touchState.draggingBattle && screenState === 'BATTLE' && activeScreen) {
    activeScreen.handlePointerX(pt.x, viewport.logicalW, viewport.logicalH);
    return;
  }

  if (touchState.scrollTarget && Math.abs(pt.y - touchState.startY) > 6) {
    const sc = touchState.scrollTarget;
    const dy = pt.y - touchState.startY;
    sc.state.offset = Math.max(
      0,
      Math.min(sc.state.maxScroll || 0, touchState.scrollStartOffset - dy)
    );
    return;
  }

  if (touchState.panTarget && dist > 4) {
    touchState.moved = true;
    const pn = touchState.panTarget;
    const minX = Number.isFinite(pn.minX)
      ? pn.minX
      : Number.isFinite(pn.state && pn.state.minX)
        ? pn.state.minX
        : 0;
    const maxX = Number.isFinite(pn.maxX)
      ? pn.maxX
      : Number.isFinite(pn.state && pn.state.maxX)
        ? pn.state.maxX
        : 0;
    const minY = Number.isFinite(pn.minY)
      ? pn.minY
      : Number.isFinite(pn.state && pn.state.minY)
        ? pn.state.minY
        : 0;
    const maxY = Number.isFinite(pn.maxY)
      ? pn.maxY
      : Number.isFinite(pn.state && pn.state.maxY)
        ? pn.state.maxY
        : 0;
    const dx = pt.x - touchState.startX;
    const dy = pt.y - touchState.startY;
    pn.state.x = Math.max(minX, Math.min(maxX, touchState.panStartX + dx));
    pn.state.y = Math.max(minY, Math.min(maxY, touchState.panStartY + dy));
  }
}

function onPointerUp(clientX, clientY) {
  if (!touchState.active) return;
  const pt = toLogical(clientX, clientY);
  const wasSlider = Boolean(touchState.sliderTarget);
  const wasTap = !wasSlider && !touchState.moved && Math.hypot(pt.x - touchState.startX, pt.y - touchState.startY) <= 10;

  touchState.active = false;
  touchState.touchId = null;
  touchState.sliderTarget = null;
  touchState.draggingBattle = false;
  touchState.scrollTarget = null;
  touchState.panTarget = null;

  if (wasTap) {
    const hit = hits.hitTest(pt.x, pt.y);
    if (hit && hit.onTap) {
      hit.onTap();
    }
  }
}

function extractTouchCoords(t) {
  if (!t) return null;
  const x =
    typeof t.clientX === 'number'
      ? t.clientX
      : typeof t.x === 'number'
        ? t.x
        : t.pageX;
  const y =
    typeof t.clientY === 'number'
      ? t.clientY
      : typeof t.y === 'number'
        ? t.y
        : t.pageY;
  if (typeof x !== 'number' || typeof y !== 'number') return null;
  return { x, y };
}

function findTouchById(list, touchId) {
  if (!list || !list.length) return null;
  if (touchId === null || touchId === undefined) return list[0];
  for (let i = 0; i < list.length; i++) {
    if (list[i] && list[i].identifier === touchId) return list[i];
  }
  return null;
}

function refreshStaminaOnResume() {
  if (save.stamina < save.maxStamina) {
    const refreshed = applyTimedStaminaRegen(save, Date.now());
    if (refreshed !== save) persistSave(refreshed);
  }
}

if (typeof wx !== 'undefined' && wx.onTouchStart) {
  wx.onTouchStart((e) => {
    const t =
      (e && e.changedTouches && e.changedTouches[0]) ||
      (e && e.touches && e.touches[0]);
    const coords = extractTouchCoords(t);
    if (coords) {
      touchState.touchId = t && typeof t.identifier === 'number' ? t.identifier : null;
      onPointerDown(coords.x, coords.y);
    }
  });
  wx.onTouchMove((e) => {
    const t =
      findTouchById(e && e.touches, touchState.touchId) ||
      findTouchById(e && e.changedTouches, touchState.touchId) ||
      (touchState.touchId === null && e && e.touches && e.touches[0]);
    const coords = extractTouchCoords(t);
    if (coords) onPointerMove(coords.x, coords.y);
  });
  wx.onTouchEnd((e) => {
    const t =
      findTouchById(e && e.changedTouches, touchState.touchId) ||
      findTouchById(e && e.touches, touchState.touchId) ||
      (touchState.touchId === null &&
        ((e && e.changedTouches && e.changedTouches[0]) || (e && e.touches && e.touches[0])));
    if (!t) {
      if (e && e.touches && e.touches.length === 0) {
        onPointerUp(touchState.lastX * viewport.scale + viewport.offsetX, touchState.lastY * viewport.scale + viewport.offsetY);
      }
      return;
    }
    const coords = extractTouchCoords(t);
    if (coords) onPointerUp(coords.x, coords.y);
  });
  wx.onTouchCancel(() => {
    touchState.active = false;
    touchState.touchId = null;
    touchState.sliderTarget = null;
    touchState.draggingBattle = false;
    touchState.scrollTarget = null;
    touchState.panTarget = null;
  });

  if (wx.onHide) {
    wx.onHide(() => {
      soundFX.handleAppHide();
      if (screenState === 'BATTLE' && activeScreen && !activeScreen.endResult) {
        activeScreen.setPaused(true);
      }
    });
  }
  if (wx.onShow) {
    wx.onShow(() => {
      soundFX.handleAppShow();
      refreshStaminaOnResume();
    });
  }
  if (wx.onAudioInterruptionBegin) {
    wx.onAudioInterruptionBegin(() => {
      soundFX.handleAppHide();
    });
  }
  if (wx.onAudioInterruptionEnd) {
    wx.onAudioInterruptionEnd(() => {
      soundFX.handleAppShow();
    });
  }
  if (wx.onWindowResize) {
    wx.onWindowResize(() => {
      applyCanvasSize();
    });
  }
} else if (typeof window !== 'undefined') {
  canvas.addEventListener('pointerdown', (e) => onPointerDown(e.clientX, e.clientY));
  window.addEventListener('pointermove', (e) => onPointerMove(e.clientX, e.clientY));
  window.addEventListener('pointerup', (e) => onPointerUp(e.clientX, e.clientY));
  window.addEventListener('resize', applyCanvasSize);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) soundFX.handleAppHide();
      else {
        soundFX.handleAppShow();
        refreshStaminaOnResume();
      }
    });
  }
}

// Main Frame Loop
let lastTime = Date.now();
let staminaCheckAccum = 0;
function tick() {
  const now = Date.now();
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  staminaCheckAccum += dt;
  if (staminaCheckAccum >= 1) {
    staminaCheckAccum = 0;
    if (save.stamina < save.maxStamina) {
      const refreshed = applyTimedStaminaRegen(save, now);
      if (refreshed !== save) {
        persistSave(refreshed);
      }
    }
  }

  if (activeScreen && activeScreen.update) {
    activeScreen.update(dt);
  }

  ctx.save();
  ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, viewport.screenW, viewport.screenH);

  ctx.beginPath();
  ctx.rect(viewport.offsetX, viewport.offsetY, viewport.frameW, viewport.frameH);
  ctx.clip();

  ctx.translate(viewport.offsetX, viewport.offsetY);
  ctx.scale(viewport.scale, viewport.scale);

  if (activeScreen && activeScreen.render) {
    activeScreen.render(
      ctx,
      viewport.logicalW,
      viewport.logicalH,
      hits,
      viewport.safeTopLogical,
      viewport.safeBottomLogical
    );
  }
  ctx.restore();

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(tick);
  } else {
    setTimeout(tick, 16);
  }
}

if (typeof requestAnimationFrame === 'function') {
  requestAnimationFrame(tick);
} else {
  setTimeout(tick, 16);
}
