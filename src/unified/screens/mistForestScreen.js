import {
  FOREST_POTIONS,
  GAME_IMAGES,
  MIST_HERB_META,
  MIST_RESEARCH_CONFIGS,
  NPCS,
} from '../data/gameData';
import { soundFX } from '../utils/sound';
import { spendBattleStamina } from '../utils/staminaSystem';
import {
  getHeroClassAvatarImage,
  getHeroClassChibiImage,
  getImage,
  getNpcHeadIcon,
  getNpcIcon,
  preloadAsset,
} from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  draw3DButton,
  drawCoverImage,
  drawImagePanel,
  drawImagePlankButton,
  drawOutlinedText,
  drawVectorIcon,
} from '../utils/canvasUi';
import {
  clampToWalkablePolygons,
  drawClampedChatterBubble,
  pickRandomWalkablePoint,
} from '../utils/walkableArea';

const DAILY_MIST_LIMIT = 4;
const DAILY_MIST_FREE = 3;
const MIST_STAMINA_COST = 3;

const LANDMARKS = [
  {
    id: 'camp',
    name: '雾境营火',
    tag: '探索迷雾',
    xPct: 24,
    yPct: 25,
    standXPct: 35,
    standYPct: 34,
    accent: '#fb923c',
    icon: 'flame',
  },
  {
    id: 'tree',
    name: '生态古树',
    tag: '解析图鉴',
    xPct: 68,
    yPct: 33,
    standXPct: 59,
    standYPct: 38,
    accent: '#38bdf8',
    icon: 'book',
  },
  {
    id: 'cauldron',
    name: '炼金坩埚',
    tag: '调配灵液',
    xPct: 26,
    yPct: 77,
    standXPct: 41,
    standYPct: 62,
    accent: '#4ade80',
    icon: 'flask',
  },
];

// Walkable polygons aligned to dirt paths, bridge & meadow in mist_world_map.jpg (shifted up ~2% for footY)
const MIST_NORTH_ROAD = [
  [27, 34], [43, 30], [70, 31], [75, 41], [24, 41],
];
const MIST_WEST_ROAD = [
  [18, 38], [29, 38], [31, 57], [19, 57],
];
const MIST_CAULDRON_ROAD = [
  [21, 54], [52, 56], [52, 65], [34, 65], [22, 60],
];
const MIST_EAST_ROAD_BRIDGE = [
  [63, 38], [81, 38], [83, 55], [73, 62], [61, 61], [60, 53], [72, 48],
];
const MIST_SOUTH_ROAD = [
  [48, 58], [62, 58], [76, 72], [68, 79], [51, 78], [46, 67],
];
const MIST_MEADOW = [
  [33, 40], [62, 40], [60, 51], [34, 51],
];
const MIST_WALK_ZONES = [
  MIST_NORTH_ROAD,
  MIST_WEST_ROAD,
  MIST_CAULDRON_ROAD,
  MIST_EAST_ROAD_BRIDGE,
  MIST_SOUTH_ROAD,
  MIST_MEADOW,
];
const MIST_NPC_ZONES = [
  MIST_NORTH_ROAD,
  MIST_WEST_ROAD,
  MIST_CAULDRON_ROAD,
  MIST_SOUTH_ROAD,
  MIST_MEADOW,
];

// Coordinates aligned onto clearings, dirt paths, meadow & stream bridge of mist_world_map.jpg
const FOG_CLEARINGS = [
  { xPct: 48, yPct: 42 },
  { xPct: 55, yPct: 50 },
  { xPct: 31, yPct: 48 },
  { xPct: 24, yPct: 57 },
  { xPct: 44, yPct: 63 },
  { xPct: 63, yPct: 64 },
  { xPct: 76, yPct: 53 },
  { xPct: 68, yPct: 75 },
  { xPct: 51, yPct: 77 },
];

// Research totems positioned around Ancient Hollow Tree Library
const TREE_TOTEM_OFFSETS = [
  { key: 'map2', dx: -68, dy: -66, short: 'M2海底' },
  { key: 'map3', dx: 64, dy: -66, short: 'M3沙漠' },
  { key: 'map4', dx: -82, dy: -16, short: 'M4古林' },
  { key: 'map5', dx: 78, dy: -16, short: 'M5深渊' },
  { key: 'map6', dx: 0, dy: 24, short: 'M6王陵' },
];

// Potion stumps positioned around Witch Alchemy Cauldron
const POTION_STUMP_OFFSETS = [
  { id: 'thorns', dx: -76, dy: -56, short: '荆棘' },
  { id: 'frenzy', dx: 68, dy: -56, short: '狂热' },
  { id: 'aegis', dx: -76, dy: 16, short: '月光' },
  { id: 'acid', dx: 68, dy: 16, short: '强酸' },
];

function getArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img) preloadAsset(path);
  return img;
}

class MistForestScreen {
  constructor(save, onUpdateSave, onExitToHomeland) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onExitToHomeland = onExitToHomeland;
    this.animTime = 0;
    this.toastMsg = null;
    this.toastTimer = 0;

    // On-map interactive station states (ZERO popup modals!)
    this.activeStation = null; // null | 'camp' | 'tree' | 'cauldron'
    this.selectedResearchKey = 'map2';
    this.selectedPotionId = 'thorns';
    this.brewing = null; // { potionId, stirs, maxStirs }

    // On-map fog expedition state
    this.expedition = null;
    this.activeSpot = null; // { spotId, kind, ... }

    this.pan = {
      x: 0,
      y: 0,
      zoom: 1,
      zoomFloor: 0.6,
      baseMapW: 540,
      baseMapH: 720,
      viewW: 390,
      viewH: 780,
      initialized: false,
      zoomDefaulted: false,
    };

    this.heroPos = {
      xPct: 35,
      yPct: 36,
      targetX: 35,
      targetY: 36,
      facing: 1,
      walking: false,
      pendingAction: null,
      rippleTimer: 0,
      rippleX: 35,
      rippleY: 36,
    };

    this.visitors = this._buildVisitors();
    this.ambientHerbs = this._spawnAmbientHerbs();
    this.floaters = [];
    this.sparks = [];
    this.viewportW = 390;
    this.viewportH = 780;

    getArt(GAME_IMAGES.mistWorldMap);
  }

  setSave(nextSave) {
    this.save = nextSave;
  }

  setViewport(w, h) {
    this.viewportW = w;
    this.viewportH = h;
  }

  showToast(msg) {
    this.toastMsg = msg;
    this.toastTimer = 2.5;
  }

  hasBlockingModal() {
    return false;
  }

  handleBack() {
    if (this.activeSpot || this.brewing || this.activeStation) {
      this.activeSpot = null;
      this.brewing = null;
      this.activeStation = null;
      return true;
    }
    if (this.expedition) {
      this._finishExpedition(true, '已安全撤离，行囊草药与样本全额入袋！');
      return true;
    }
    return false;
  }

  _buildVisitors() {
    const unlocked = Array.isArray(this.save?.unlockedNpcs) ? this.save.unlockedNpcs : [];
    const pool = unlocked.filter((id) => id in NPCS).slice(0, 2);
    return pool.map((id, i) => ({
      id,
      xPct: i === 0 ? 50 : 41,
      yPct: i === 0 ? 44 : 61,
      tx: i === 0 ? 56 : 49,
      ty: i === 0 ? 47 : 62,
      wait: 1.5 + i * 2,
      chatterTimer: 3 + i * 4.5,
      chatter: '',
    }));
  }

  _spawnAmbientHerbs() {
    return [
      { id: 'amb_1', xPct: 48, yPct: 43, kind: 'moonleaf', claimed: false },
      { id: 'amb_2', xPct: 64, yPct: 64, kind: 'sunspore', claimed: false },
    ];
  }

  _emitSparks(xPct, yPct, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 7 + Math.random() * 13;
      this.sparks.push({
        xPct,
        yPct,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3,
        color,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  }

  _focusCameraOn(xPct, yPct, minZoom = 0.85) {
    const W = this.pan.viewW || this.viewportW || 390;
    const H = this.pan.viewH || this.viewportH || 780;
    const nextZoom = Math.max(this.pan.zoomFloor || 0.6, Math.min(1, Math.max(this.pan.zoom, minZoom)));
    this.pan.zoom = nextZoom;
    const mapW = Math.round(this.pan.baseMapW * nextZoom);
    const mapH = Math.round(this.pan.baseMapH * nextZoom);
    const minX = W - mapW;
    const minY = H - mapH;
    this.pan.x = Math.max(minX, Math.min(0, Math.round(W / 2 - (xPct / 100) * mapW)));
    this.pan.y = Math.max(minY, Math.min(0, Math.round(H / 2 - (yPct / 100) * mapH)));
  }

  _walkHeroTo(xPct, yPct, pendingAction = null) {
    if (pendingAction) this.activeSpot = null;
    const clamped = clampToWalkablePolygons(
      Math.max(10, Math.min(90, xPct)),
      Math.max(14, Math.min(89, yPct)),
      MIST_WALK_ZONES
    );
    this.heroPos.targetX = clamped.x;
    this.heroPos.targetY = clamped.y;
    this.heroPos.walking = true;
    this.heroPos.pendingAction = pendingAction;
    this.heroPos.rippleX = this.heroPos.targetX;
    this.heroPos.rippleY = this.heroPos.targetY;
    this.heroPos.rippleTimer = 0.68;
    if (Math.abs(this.heroPos.targetX - this.heroPos.xPct) > 0.5) {
      this.heroPos.facing = this.heroPos.targetX >= this.heroPos.xPct ? 1 : -1;
    }
  }

  _getUnlockedChapters() {
    const maxStage = this.save?.maxUnlockedStage || 1;
    const list = ['map2'];
    if (maxStage >= 11) list.push('map3');
    if (maxStage >= 16) list.push('map4');
    if (maxStage >= 21) list.push('map5');
    if (maxStage >= 26) list.push('map6');
    return list;
  }

  _startExpedition() {
    const used = this.save.mistDailyFreeUsed || 0;
    if (used >= DAILY_MIST_LIMIT) {
      this.showToast(`今日深林探索次数已满 (${used}/${DAILY_MIST_LIMIT})，明日刷新！`);
      return;
    }
    const needStamina = used >= DAILY_MIST_FREE ? MIST_STAMINA_COST : 0;
    if (needStamina > 0 && (this.save.stamina || 0) < needStamina) {
      this.showToast(`第 4 次探索需要 ${needStamina} 点体力！`);
      return;
    }
    if (this.expedition) {
      this.showToast('迷雾探索正在进行中，直接点击林间迷雾团！');
      return;
    }

    const spots = FOG_CLEARINGS.map((pos, idx) => {
      const r = Math.random();
      let kind = 'herb';
      if (idx === 0) kind = 'herb';
      else if (idx === 1) kind = 'beast';
      else if (r < 0.36) kind = 'herb';
      else if (r < 0.68) kind = 'beast';
      else if (r < 0.84) kind = 'thorn';
      else if (r < 0.94) kind = 'bonfire';
      else kind = 'chest';
      return {
        id: `fog_${Date.now()}_${idx}`,
        xPct: pos.xPct,
        yPct: pos.yPct,
        kind,
        cleared: false,
      };
    });

    this.onUpdateSave((prev) => {
      const next = needStamina > 0 ? spendBattleStamina(prev, needStamina) : { ...prev };
      next.mistDailyFreeUsed = (prev.mistDailyFreeUsed || 0) + 1;
      return next;
    });

    this.expedition = {
      lantern: 12,
      maxLantern: 12,
      hp: 3,
      maxHp: 3,
      spots,
      herbs: { moonleaf: 0, sunspore: 0, abyssmoss: 0 },
      samples: { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 },
    };
    this.activeStation = null;
    this.activeSpot = null;
    this._focusCameraOn(50, 56, 0.78);
    this.showToast('火把已点燃！点击林中【迷雾团】步行探索收集草药与样本！');
  }

  _beginFogSpot(spot) {
    const exp = this.expedition;
    if (!exp || spot.cleared) return;

    exp.lantern = Math.max(0, exp.lantern - 1);
    const unlockedCh = this._getUnlockedChapters();

    if (spot.kind === 'bonfire') {
      spot.cleared = true;
      exp.lantern = Math.min(exp.maxLantern, exp.lantern + 3);
      exp.hp = Math.min(exp.maxHp, exp.hp + 1);
      this._emitSparks(spot.xPct, spot.yPct, '#fb923c', 12);
      this.floaters.push({ text: '林间暖炉 火把+3 · 心+1!', color: '#fde047', xPct: spot.xPct, yPct: spot.yPct - 4, life: 1.5 });
      soundFX.playChestUnlock?.() || soundFX.playClick();
      this._checkExpeditionProgress();
      return;
    }

    if (spot.kind === 'chest') {
      spot.cleared = true;
      const herbK = this.save.maxUnlockedStage >= 18 && Math.random() < 0.45 ? 'abyssmoss' : 'sunspore';
      const sampK = unlockedCh[Math.floor(Math.random() * unlockedCh.length)];
      exp.herbs.moonleaf += 2;
      exp.herbs[herbK] += 2;
      exp.samples[sampK] += 2;
      this._emitSparks(spot.xPct, spot.yPct, '#fde047', 16);
      this.floaters.push({
        text: `古林秘箱！+2月叶 +2${MIST_HERB_META[herbK].name.slice(0, 2)} +2样本!`,
        color: '#fde047',
        xPct: spot.xPct,
        yPct: spot.yPct - 4,
        life: 1.8,
      });
      soundFX.playChestUnlock?.() || soundFX.playClick();
      this._checkExpeditionProgress();
      return;
    }

    if (spot.kind === 'herb') {
      const tier =
        this.save.maxUnlockedStage >= 16 && Math.random() < 0.28
          ? 'abyssmoss'
          : Math.random() < 0.46
            ? 'sunspore'
            : 'moonleaf';
      this.activeSpot = {
        spotId: spot.id,
        kind: 'herb',
        tier,
        taps: 0,
        needTaps: 3,
      };
      return;
    }

    if (spot.kind === 'beast') {
      const mapKey = unlockedCh[Math.floor(Math.random() * unlockedCh.length)];
      this.activeSpot = {
        spotId: spot.id,
        kind: 'beast',
        mapKey,
        ringPhase: 0,
        captures: 0,
        needCaptures: 2,
      };
      return;
    }

    if (spot.kind === 'thorn') {
      this.activeSpot = {
        spotId: spot.id,
        kind: 'thorn',
        timer: 2.2,
        maxTimer: 2.2,
      };
    }
  }

  _checkExpeditionProgress() {
    const exp = this.expedition;
    if (!exp) return;
    if (exp.hp <= 0) {
      this._finishExpedition(false, '被深林毒棘耗尽护体心盾，抢救回 60% 采集物！');
      return;
    }
    const leftFog = exp.spots.filter((s) => !s.cleared).length;
    if (exp.lantern <= 0 || leftFog === 0) {
      this._finishExpedition(true, leftFog === 0 ? '林间迷雾全数驱散！全额满载归来！' : '火把燃尽前已打包稳妥，100% 收获入库！');
    }
  }

  _finishExpedition(fullLoot, msg) {
    const exp = this.expedition;
    if (!exp) return;
    const rate = fullLoot ? 1.0 : 0.6;
    const gainHerbs = {
      moonleaf: Math.max(exp.herbs.moonleaf > 0 ? 1 : 0, Math.round(exp.herbs.moonleaf * rate)),
      sunspore: Math.max(exp.herbs.sunspore > 0 ? 1 : 0, Math.round(exp.herbs.sunspore * rate)),
      abyssmoss: Math.max(exp.herbs.abyssmoss > 0 ? 1 : 0, Math.round(exp.herbs.abyssmoss * rate)),
    };
    const gainSamples = {};
    Object.keys(exp.samples).forEach((k) => {
      const val = exp.samples[k] || 0;
      if (val > 0) gainSamples[k] = Math.max(1, Math.round(val * rate));
    });

    this.onUpdateSave((prev) => {
      const nh = { ...(prev.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 }) };
      nh.moonleaf = (nh.moonleaf || 0) + gainHerbs.moonleaf;
      nh.sunspore = (nh.sunspore || 0) + gainHerbs.sunspore;
      nh.abyssmoss = (nh.abyssmoss || 0) + gainHerbs.abyssmoss;

      const ns = { ...(prev.mistSamples || { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 }) };
      Object.keys(gainSamples).forEach((k) => {
        ns[k] = (ns[k] || 0) + (gainSamples[k] || 0);
      });
      return {
        ...prev,
        mistHerbs: nh,
        mistSamples: ns,
        mistExpeditionsCleared: (prev.mistExpeditionsCleared || 0) + (fullLoot ? 1 : 0),
      };
    });

    this.expedition = null;
    this.activeSpot = null;
    this._emitSparks(this.heroPos.xPct, this.heroPos.yPct, fullLoot ? '#4ade80' : '#fb923c', 16);
    this.showToast(msg);
  }

  update(dt) {
    const step = Math.min(0.1, Math.max(0.001, dt || 0.016));
    this.animTime += step;

    if (this.toastTimer > 0) {
      this.toastTimer -= step;
      if (this.toastTimer <= 0) this.toastMsg = null;
    }

    const hp = this.heroPos;
    if (hp.rippleTimer > 0) hp.rippleTimer = Math.max(0, hp.rippleTimer - step);
    if (hp.walking) {
      const dx = hp.targetX - hp.xPct;
      const dy = hp.targetY - hp.yPct;
      const dist = Math.hypot(dx, dy);
      const speed = 28 * step;
      if (dist <= speed || dist < 0.8) {
        hp.xPct = hp.targetX;
        hp.yPct = hp.targetY;
        hp.walking = false;
        const act = hp.pendingAction;
        hp.pendingAction = null;
        if (act) act();
      } else {
        hp.xPct += (dx / dist) * speed;
        hp.yPct += (dy / dist) * speed;
      }
    }

    this.visitors.forEach((v) => {
      if (v.chatterTimer > 0) v.chatterTimer -= step;
      if (v.wait > 0) {
        v.wait -= step;
        if (v.wait <= 0) {
          const nextPt = pickRandomWalkablePoint(MIST_NPC_ZONES, { x: v.xPct, y: v.yPct });
          v.tx = nextPt.x;
          v.ty = nextPt.y;
        }
      } else {
        const dx = v.tx - v.xPct;
        const dy = v.ty - v.yPct;
        const d = Math.hypot(dx, dy);
        if (d < 1.2) {
          v.wait = 2.2 + Math.random() * 3;
          const someoneTalking = this.visitors.some((o) => o !== v && o.chatter && o.chatterTimer > 1.8);
          if (v.chatterTimer <= 0 && !someoneTalking) {
            const tips = [
              '生态古树解析样本能大增对应章节伤害！',
              '别忘了去西南坩埚熬炼战前灵液！',
              '林中毒棘趁红圈没满快点净化！',
              '荧光孢子和月光苔叶越多越能升满图鉴！',
            ];
            v.chatter = tips[Math.floor(Math.random() * tips.length)];
            v.chatterTimer = 5.5;
          }
        } else {
          v.xPct += (dx / d) * step * 5.4;
          v.yPct += (dy / d) * step * 5.4;
        }
      }
    });

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= step;
      s.xPct += s.vx * step;
      s.yPct += s.vy * step;
      s.vy += 16 * step;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].life -= step;
      this.floaters[i].yPct -= step * 3.8;
      if (this.floaters[i].life <= 0) this.floaters.splice(i, 1);
    }

    // Active fog spot physics
    const act = this.activeSpot;
    if (act && this.expedition) {
      const spot = this.expedition.spots.find((s) => s.id === act.spotId && !s.cleared);
      if (!spot) {
        this.activeSpot = null;
        return;
      }
      if (act.kind === 'beast') {
        act.ringPhase = (act.ringPhase + step * 0.8) % 1.05;
      } else if (act.kind === 'thorn') {
        act.timer -= step;
        if (act.timer <= 0) {
          spot.cleared = true;
          this.activeSpot = null;
          this.expedition.hp = Math.max(0, this.expedition.hp - 1);
          this._emitSparks(spot.xPct, spot.yPct, '#ef4444', 12);
          soundFX.playDamage?.() || soundFX.playClick();
          this.floaters.push({ text: '毒棘爆发！护体心-1', color: '#fca5a5', xPct: spot.xPct, yPct: spot.yPct - 4, life: 1.3 });
          this._checkExpeditionProgress();
        }
      }
    }
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();
    this.setViewport(W, H);

    // 3:4 pannable/zoomable Mist World Map geometry
    const baseMapW = Math.max(Math.round(W * 1.85), Math.round(H * 1.55 * 0.75));
    const baseMapH = Math.round((baseMapW * 4) / 3);
    const zoomFloor = Math.min(1, Math.max(W / baseMapW, H / baseMapH));
    const defaultZoom = (zoomFloor + 1) / 2;
    if (!this.pan.zoomDefaulted) {
      this.pan.zoom = defaultZoom;
      this.pan.zoomDefaulted = true;
    }
    this.pan.zoom = Math.max(zoomFloor, Math.min(1, this.pan.zoom || defaultZoom));
    this.pan.zoomFloor = zoomFloor;
    this.pan.baseMapW = baseMapW;
    this.pan.baseMapH = baseMapH;
    this.pan.viewW = W;
    this.pan.viewH = H;

    const zoom = this.pan.zoom;
    const mapW = Math.round(baseMapW * zoom);
    const mapH = Math.round(baseMapH * zoom);
    const minX = W - mapW;
    const maxX = 0;
    const minY = H - mapH;
    const maxY = 0;

    if (!this.pan.initialized) {
      this.pan.x = Math.round((W - mapW) / 2);
      this.pan.y = Math.round((H - mapH) / 2);
      this.pan.initialized = true;
    }
    this.pan.x = Math.max(minX, Math.min(maxX, this.pan.x));
    this.pan.y = Math.max(minY, Math.min(maxY, this.pan.y));
    const ox = this.pan.x;
    const oy = this.pan.y;

    const mapImg = getArt(GAME_IMAGES.mistWorldMap);
    if (mapImg) {
      ctx.drawImage(mapImg, ox, oy, mapW, mapH);
    } else {
      ctx.fillStyle = '#143326';
      ctx.fillRect(0, 0, W, H);
      drawOutlinedText(ctx, '迷雾深林加载中...', W / 2, H / 2, {
        font: `800 14px ${FONT_STACK}`,
      });
    }

    // 1. Base tap-to-walk terrain layer
    hits.add(0, safeTop + 58, W, H - safeTop - safeBottom - 102, (pt) => {
      if (!pt) return;
      const tapXPct = ((pt.x - ox) / mapW) * 100;
      const tapYPct = ((pt.y - oy) / mapH) * 100;
      this._walkHeroTo(tapXPct, tapYPct, null);
    });

    // 2. Hero destination ripple
    if (this.heroPos.rippleTimer > 0) {
      const rx = ox + (this.heroPos.rippleX / 100) * mapW;
      const ry = oy + (this.heroPos.rippleY / 100) * mapH;
      const p = 1 - this.heroPos.rippleTimer / 0.68;
      ctx.save();
      ctx.strokeStyle = `rgba(74, 222, 128, ${1 - p})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rx, ry, 8 + p * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Ambient herbs (when not in active expedition) & Active Fog Clouds (when exploring)
    if (!this.expedition) {
      this._renderAmbientHerbs(ctx, ox, oy, mapW, mapH, zoom, hits);
    } else {
      this._renderExpeditionFogOnMap(ctx, ox, oy, mapW, mapH, zoom, hits);
    }

    // 4. Landmark In-World Beacons & World-Space Station Controls (NO POPUPS!)
    this._renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits);

    // 5. Visitors, Sparks, Hero & Floaters
    this._renderVisitors(ctx, ox, oy, mapW, mapH, zoom);
    this.sparks.forEach((s) => {
      const sx = ox + (s.xPct / 100) * mapW;
      const sy = oy + (s.yPct / 100) * mapH;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.8));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    this._renderHeroOnMap(ctx, ox, oy, mapW, mapH, zoom);
    this.floaters.forEach((ft) => {
      const fx = ox + (ft.xPct / 100) * mapW;
      const fy = oy + (ft.yPct / 100) * mapH;
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
      drawOutlinedText(ctx, ft.text, fx, fy, {
        font: `900 11px ${FONT_STACK}`,
        fill: ft.color,
        stroke: '#16281e',
        lineWidth: 2.8,
      });
      ctx.globalAlpha = 1;
    });

    // 6. Top Resource Bar & Bottom Dock
    this._renderMapHud(ctx, W, H, safeTop, safeBottom, hits);

    // 7. Full-screen Pan / Pinch-Zoom
    hits.addPan(0, 0, W, H, this.pan, minX, maxX, minY, maxY);

    if (this.toastMsg) {
      ctx.save();
      ctx.font = `800 11px ${FONT_STACK}`;
      const tw = Math.min(W - 32, Math.max(168, ctx.measureText(this.toastMsg).width + 28));
      const tx = (W - tw) / 2;
      const ty = safeTop + 66;
      ctx.fillStyle = 'rgba(18, 36, 26, 0.94)';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, 30, 10);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#dcfce7';
      ctx.fillText(this.toastMsg, W / 2, ty + 15, tw - 16);
      ctx.restore();
    }
  }

  _renderAmbientHerbs(ctx, ox, oy, mapW, mapH, zoom, hits) {
    this.ambientHerbs.forEach((h) => {
      if (h.claimed) return;
      const hx = ox + (h.xPct / 100) * mapW;
      const hy = oy + (h.yPct / 100) * mapH;
      const meta = MIST_HERB_META[h.kind];
      const bob = Math.sin(this.animTime * 4 + h.xPct) * 2.5;

      ctx.fillStyle = 'rgba(20, 42, 28, 0.72)';
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(hx, hy - bob, 14 * zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(ctx, 'leaf', hx, hy - bob, 13 * zoom, meta.color, 2);
      drawOutlinedText(ctx, `林间${meta.name.slice(0, 2)}`, hx, hy - 18 * zoom, {
        font: `800 9.5px ${FONT_STACK}`,
        fill: '#dcfce7',
        stroke: '#16281e',
        lineWidth: 2.4,
      });

      hits.add(hx - 24, hy - 24, 48, 48, () => {
        soundFX.playClick();
        this._walkHeroTo(h.xPct, h.yPct + 3, () => {
          h.claimed = true;
          this._emitSparks(h.xPct, h.yPct, meta.color, 10);
          this.onUpdateSave((prev) => {
            const nh = { ...(prev.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 }) };
            nh[h.kind] = (nh[h.kind] || 0) + 1;
            return { ...prev, mistHerbs: nh };
          });
          this.floaters.push({ text: `+1 ${meta.name}`, color: meta.color, xPct: h.xPct, yPct: h.yPct - 4, life: 1.4 });
          this.showToast(`采集了林边${meta.name} +1`);
        });
      });
    });
  }

  _renderExpeditionFogOnMap(ctx, ox, oy, mapW, mapH, zoom, hits) {
    const exp = this.expedition;
    const act = this.activeSpot;

    exp.spots.forEach((spot) => {
      if (spot.cleared) return;
      const sx = ox + (spot.xPct / 100) * mapW;
      const sy = oy + (spot.yPct / 100) * mapH;
      const isEngaged = act && act.spotId === spot.id;
      const drift = Math.sin(this.animTime * 2.5 + spot.xPct) * 3;

      if (!isEngaged) {
        // Swirling tactile mist cloud directly on the forest floor!
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.8 + spot.yPct);
        ctx.save();
        ctx.fillStyle = 'rgba(167, 243, 208, 0.34)';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(sx + drift, sy, 23 * zoom, 15 * zoom, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(236, 253, 245, 0.42)';
        ctx.beginPath();
        ctx.arc(sx - 9 * zoom + drift, sy - 4 * zoom, 11 * zoom + pulse * 1.5, 0, Math.PI * 2);
        ctx.arc(sx + 8 * zoom + drift, sy - 3 * zoom, 10 * zoom + pulse * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawOutlinedText(ctx, '拨开迷雾', sx, sy - 20 * zoom, {
          font: `800 9.5px ${FONT_STACK}`,
          fill: '#a7f3d0',
          stroke: '#064e3b',
          lineWidth: 2.4,
        });

        hits.add(sx - 26, sy - 26, 52, 52, () => {
          soundFX.playClick();
          this.activeStation = null;
          this._walkHeroTo(spot.xPct, spot.yPct + 3, () => {
            this._beginFogSpot(spot);
          });
        });
        return;
      }

      // Engaged on-map interactive fog encounter!
      if (act.kind === 'herb') {
        const meta = MIST_HERB_META[act.tier];
        const left = act.needTaps - act.taps;
        ctx.fillStyle = 'rgba(18, 36, 26, 0.9)';
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(sx, sy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'leaf', sx, sy, 18, meta.color, 2.2);
        drawOutlinedText(ctx, `快点采摘 ${meta.name.slice(0, 4)} (${left}次)`, sx, sy - 30, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fde047',
          stroke: '#064e3b',
          lineWidth: 2.6,
        });

        hits.add(sx - 30, sy - 30, 60, 60, () => {
          act.taps += 1;
          soundFX.playClick();
          this._emitSparks(spot.xPct, spot.yPct, meta.color, 6);
          if (act.taps >= act.needTaps) {
            const amt = act.tier === 'abyssmoss' ? 2 : 3;
            exp.herbs[act.tier] = (exp.herbs[act.tier] || 0) + amt;
            spot.cleared = true;
            this.activeSpot = null;
            this.floaters.push({ text: `+${amt} ${meta.name}!`, color: meta.color, xPct: spot.xPct, yPct: spot.yPct - 4, life: 1.5 });
            soundFX.playChestUnlock?.() || soundFX.playClick();
            this._checkExpeditionProgress();
          }
        });
      } else if (act.kind === 'beast') {
        const cfg = MIST_RESEARCH_CONFIGS.find((c) => c.key === act.mapKey) || MIST_RESEARCH_CONFIGS[0];
        const targetR = 24;
        const shrinkR = Math.max(8, 60 - act.ringPhase * 48);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = cfg.accentColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(sx, sy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'ghost', sx, sy, 16, cfg.accentColor, 2);

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(sx, sy, targetR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = Math.abs(shrinkR - targetR) <= 9 ? '#4ade80' : '#ffffff';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(sx, sy, shrinkR, 0, Math.PI * 2);
        ctx.stroke();

        drawOutlinedText(ctx, `封印异兽 (${act.captures}/${act.needCaptures}) · 点光环!`, sx, sy - 38, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fde047',
          stroke: '#064e3b',
          lineWidth: 2.6,
        });

        hits.add(sx - 50, sy - 50, 100, 100, () => {
          const perfect = Math.abs(shrinkR - targetR) <= 9;
          act.captures += 1;
          act.ringPhase = 0;
          soundFX.playUpgrade?.() || soundFX.playClick();
          this._emitSparks(spot.xPct, spot.yPct, cfg.accentColor, 8);
          if (perfect) exp.samples[act.mapKey] = (exp.samples[act.mapKey] || 0) + 1;
          this.floaters.push({
            text: perfect ? '完美封印 样本+1!' : '封印推进!',
            color: perfect ? '#4ade80' : '#fde047',
            xPct: spot.xPct,
            yPct: spot.yPct - 4,
            life: 0.9,
          });
          if (act.captures >= act.needCaptures) {
            exp.samples[act.mapKey] = (exp.samples[act.mapKey] || 0) + 2;
            spot.cleared = true;
            this.activeSpot = null;
            this.floaters.push({
              text: `${cfg.targetChapter.slice(0, 4)}样本收集完成!`,
              color: cfg.accentColor,
              xPct: spot.xPct,
              yPct: spot.yPct - 6,
              life: 1.5,
            });
            soundFX.playChestUnlock?.() || soundFX.playClick();
            this._checkExpeditionProgress();
          }
        });
      } else if (act.kind === 'thorn') {
        const prog = Math.max(0, Math.min(1, 1 - act.timer / act.maxTimer));
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(sx, sy, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
        ctx.beginPath();
        ctx.arc(sx, sy, 36 * prog, 0, Math.PI * 2);
        ctx.fill();

        const btnPy = draw3DButton(ctx, sx - 44, sy - 16, 88, 32, {
          radius: 9,
          topColor: '#22c55e',
          bottomColor: '#15803d',
          borderColor: '#052e16',
          borderWidth: 1.6,
          lipColor: '#052e16',
          lipDepth: 2,
        });
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 10.5px ${FONT_STACK}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('点我净化毒棘!', sx, btnPy + 16);

        hits.add(sx - 50, sy - 30, 100, 60, () => {
          soundFX.playUpgrade?.() || soundFX.playClick();
          spot.cleared = true;
          this.activeSpot = null;
          exp.herbs.moonleaf += 2;
          this._emitSparks(spot.xPct, spot.yPct, '#4ade80', 12);
          this.floaters.push({ text: '净化成功！月光苔叶+2!', color: '#4ade80', xPct: spot.xPct, yPct: spot.yPct - 4, life: 1.4 });
          this._checkExpeditionProgress();
        });
      }
    });
  }

  _renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits) {
    LANDMARKS.forEach((lm) => {
      const lx = ox + (lm.xPct / 100) * mapW;
      const ly = oy + (lm.yPct / 100) * mapH;
      const isAct = this.activeStation === lm.id;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4 + lm.xPct);

      ctx.save();
      ctx.strokeStyle = lm.accent;
      ctx.globalAlpha = isAct ? 0.92 : 0.42 + pulse * 0.28;
      ctx.lineWidth = isAct ? 2.8 : 1.8;
      ctx.beginPath();
      ctx.arc(lx, ly + 8, (22 + pulse * 6) * zoom, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const labelText = `${lm.name} · ${lm.tag}`;
      ctx.font = `800 10px ${FONT_STACK}`;
      const pillW = Math.max(94, Math.round(ctx.measureText(labelText).width + 28));
      const pillH = 22;
      const px = lx - pillW / 2;
      const py = ly - 24;

      ctx.fillStyle = isAct ? 'rgba(20, 56, 36, 0.96)' : 'rgba(18, 36, 26, 0.88)';
      ctx.strokeStyle = lm.accent;
      ctx.lineWidth = isAct ? 2 : 1.4;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 8);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(ctx, lm.icon, px + 12, py + pillH / 2, 11.5, lm.accent, 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ecfdf5';
      ctx.fillText(labelText, px + 22, py + pillH / 2 + 0.5);

      hits.add(px - 6, py - 6, pillW + 12, pillH + 22, () => {
        soundFX.playClick();
        this._focusCameraOn(lm.xPct, lm.yPct, 0.88);
        this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
          this.activeStation = lm.id;
        });
      });

      if (isAct) {
        if (lm.id === 'camp') {
          this._renderCampStationOnMap(ctx, lx, ly, hits);
        } else if (lm.id === 'tree') {
          this._renderTreeStationOnMap(ctx, lx, ly, hits);
        } else if (lm.id === 'cauldron') {
          this._renderCauldronStationOnMap(ctx, lx, ly, hits);
        }
      }
    });
  }

  _renderCampStationOnMap(ctx, lx, ly, hits) {
    const used = this.save.mistDailyFreeUsed || 0;
    const left = Math.max(0, DAILY_MIST_LIMIT - used);
    const needStamina = used >= DAILY_MIST_FREE ? MIST_STAMINA_COST : 0;

    if (this.expedition) {
      const py = draw3DButton(ctx, lx - 56, ly + 10, 112, 34, {
        radius: 9,
        topColor: '#22c55e',
        bottomColor: '#15803d',
        borderColor: '#052e16',
        borderWidth: 1.6,
        lipColor: '#052e16',
        lipDepth: 2,
      });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText('安全撤离入袋', lx, py + 17);
      hits.add(lx - 58, ly + 8, 116, 38, () => {
        soundFX.playChestUnlock?.() || soundFX.playClick();
        this._finishExpedition(true, '已安全返回营火，采集物 100% 存入行囊！');
      });
      return;
    }

    const ok = left > 0;
    const py = draw3DButton(ctx, lx - 66, ly + 10, 132, 38, {
      radius: 10,
      topColor: ok ? '#f97316' : '#64748b',
      bottomColor: ok ? '#c2410c' : '#475569',
      borderColor: '#431407',
      borderWidth: 1.8,
      lipColor: '#431407',
      lipDepth: 2,
      gloss: ok,
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      !ok ? `今日探索已满(0/${DAILY_MIST_LIMIT})` : needStamina > 0 ? `深入迷雾(${needStamina}体)` : `点燃火把(${left}/${DAILY_MIST_LIMIT})`,
      lx,
      py + 19,
      122
    );
    hits.add(lx - 68, ly + 8, 136, 42, () => {
      soundFX.playClick();
      this._startExpedition();
    });
  }

  _renderTreeStationOnMap(ctx, lx, ly, hits) {
    const levels = this.save.mistResearchLevels || {};
    const samples = this.save.mistSamples || {};
    const herbs = this.save.mistHerbs || {};
    const maxStage = this.save.maxUnlockedStage || 1;

    // 5 Chapter Totem Planks hanging physically around the Ancient Tree Library!
    TREE_TOTEM_OFFSETS.forEach((off) => {
      const cfg = MIST_RESEARCH_CONFIGS.find((c) => c.key === off.key);
      if (!cfg) return;
      const reqStage = (cfg.mapId - 1) * 5 + 1;
      const unlocked = cfg.mapId <= 2 || maxStage >= reqStage;
      const lv = Math.max(0, Math.min(5, levels[cfg.key] || 0));
      const tx = lx + off.dx - 34;
      const ty = ly + off.dy;
      const isSel = this.selectedResearchKey === cfg.key;

      ctx.fillStyle = !unlocked ? 'rgba(30, 41, 59, 0.88)' : isSel ? '#0f766e' : 'rgba(18, 36, 26, 0.92)';
      ctx.strokeStyle = !unlocked ? '#64748b' : isSel ? '#fde047' : cfg.accentColor;
      ctx.lineWidth = isSel ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(tx, ty, 68, 28, 7);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = unlocked ? '#ecfdf5' : '#94a3b8';
      ctx.fillText(unlocked ? `${off.short} L${lv}/5` : `${reqStage}关解锁`, tx + 34, ty + 14);

      hits.add(tx - 2, ty - 2, 72, 32, () => {
        soundFX.playClick();
        if (!unlocked) {
          this.showToast(`通关第 ${reqStage - 1} 关后解锁「${cfg.title}」`);
          return;
        }
        this.selectedResearchKey = cfg.key;
      });
    });

    // Selected Research Action Plank right at Tree Root Doorway
    const selCfg = MIST_RESEARCH_CONFIGS.find((c) => c.key === this.selectedResearchKey) || MIST_RESEARCH_CONFIGS[0];
    const curLv = Math.max(0, Math.min(5, levels[selCfg.key] || 0));
    const sampleNeed = 3 + curLv * 2;
    const herbType = curLv >= 3 ? 'sunspore' : 'moonleaf';
    const herbNeed = 3 + curLv * 2;
    const haveS = samples[selCfg.key] || 0;
    const haveH = herbs[herbType] || 0;
    const canUp = curLv < 5 && haveS >= sampleNeed && haveH >= herbNeed;

    const btnPy = draw3DButton(ctx, lx - 72, ly + 56, 144, 42, {
      radius: 9,
      topColor: curLv >= 5 ? '#f59e0b' : canUp ? '#0ea5e9' : '#64748b',
      bottomColor: curLv >= 5 ? '#b45309' : canUp ? '#0369a1' : '#475569',
      borderColor: '#0c2320',
      borderWidth: 1.6,
      lipColor: '#0c2320',
      lipDepth: 2,
      gloss: canUp,
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 10px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      curLv >= 5 ? `${selCfg.title.slice(0, 4)} 已满级 (+50%)` : `解析升级 L${curLv + 1} (+${(curLv + 1) * 10}%伤)`,
      lx,
      btnPy + 16,
      136
    );
    ctx.font = `700 8.5px ${FONT_NUM}`;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(
      curLv >= 5 ? '图鉴生态已完全解析' : `样本${haveS}/${sampleNeed} · ${MIST_HERB_META[herbType].name.slice(0, 2)}${haveH}/${herbNeed}`,
      lx,
      btnPy + 31,
      136
    );

    hits.add(lx - 74, ly + 54, 148, 46, () => {
      if (curLv >= 5) {
        this.showToast('该章生态已达满级！');
        return;
      }
      if (!canUp) {
        this.showToast(`材料不足：需本区样本${sampleNeed} + ${MIST_HERB_META[herbType].name}${herbNeed}`);
        return;
      }
      soundFX.playUpgrade?.() || soundFX.playClick();
      this._emitSparks(68, 33, selCfg.accentColor, 14);
      this.onUpdateSave((prev) => {
        const ns = { ...(prev.mistSamples || {}) };
        const nh = { ...(prev.mistHerbs || {}) };
        const nl = { ...(prev.mistResearchLevels || {}) };
        ns[selCfg.key] = Math.max(0, (ns[selCfg.key] || 0) - sampleNeed);
        nh[herbType] = Math.max(0, (nh[herbType] || 0) - herbNeed);
        nl[selCfg.key] = Math.min(5, curLv + 1);
        return { ...prev, mistSamples: ns, mistHerbs: nh, mistResearchLevels: nl };
      });
      this.floaters.push({ text: `${selCfg.title.slice(0, 4)} Lv.${curLv + 1}!`, color: '#fde047', xPct: 68, yPct: 30, life: 1.6 });
      this.showToast(`解析成功！${selCfg.effectDesc(curLv + 1)}`);
    });
  }

  _renderCauldronStationOnMap(ctx, lx, ly, hits) {
    const unlocked = Array.isArray(this.save.mistUnlockedPotions) ? this.save.mistUnlockedPotions : [];
    const equipped = this.save.mistEquippedPotion || null;
    const herbs = this.save.mistHerbs || {};

    // Active Cauldron Stirring Brewing mini-interaction!
    if (this.brewing) {
      const pot = FOREST_POTIONS.find((p) => p.id === this.brewing.potionId);
      const py = draw3DButton(ctx, lx - 62, ly - 16, 124, 42, {
        radius: 11,
        topColor: pot ? pot.accentColor : '#4ade80',
        bottomColor: '#15803d',
        borderColor: '#052e16',
        borderWidth: 2,
        lipColor: '#052e16',
        lipDepth: 3,
        gloss: true,
      });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 11.5px ${FONT_STACK}`;
      ctx.fillStyle = '#052e16';
      ctx.fillText(`搅拌熬炼 (${this.brewing.stirs}/${this.brewing.maxStirs})`, lx, py + 21);
      hits.add(lx - 66, ly - 20, 132, 50, () => {
        this.brewing.stirs += 1;
        soundFX.playUpgrade?.() || soundFX.playClick();
        this._emitSparks(26, 77, pot?.accentColor || '#4ade80', 10);
        if (this.brewing.stirs >= this.brewing.maxStirs) {
          this.onUpdateSave((prev) => {
            const nh = { ...(prev.mistHerbs || {}) };
            Object.entries(pot.craftCost || {}).forEach(([k, v]) => {
              nh[k] = Math.max(0, (nh[k] || 0) - Number(v || 0));
            });
            const nextUnl = Array.from(new Set([...(prev.mistUnlockedPotions || []), pot.id]));
            return { ...prev, mistHerbs: nh, mistUnlockedPotions: nextUnl, mistEquippedPotion: pot.id };
          });
          this.brewing = null;
          soundFX.playChestUnlock?.() || soundFX.playClick();
          this.floaters.push({ text: `炼成「${pot.name}」并携带!`, color: '#fde047', xPct: 26, yPct: 72, life: 1.8 });
          this.showToast(`炼成并自动携带「${pot.name}」：${pot.effectDesc}`);
        }
      });
      return;
    }

    // 4 Stump Potion Flasks orbiting the Witch Cauldron!
    POTION_STUMP_OFFSETS.forEach((off) => {
      const pot = FOREST_POTIONS.find((p) => p.id === off.id);
      if (!pot) return;
      const isUnl = unlocked.includes(pot.id);
      const isEq = equipped === pot.id;
      const isSel = this.selectedPotionId === pot.id;
      const fx = lx + off.dx - 32;
      const fy = ly + off.dy;

      ctx.fillStyle = isEq ? '#15803d' : isSel ? '#365314' : 'rgba(20, 42, 28, 0.92)';
      ctx.strokeStyle = isEq ? '#fde047' : pot.accentColor;
      ctx.lineWidth = isEq || isSel ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.roundRect(fx, fy, 64, 28, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#ecfdf5';
      ctx.fillText(isEq ? `${off.short}✓` : isUnl ? off.short : `${off.short}(待炼)`, fx + 32, fy + 14);

      hits.add(fx - 2, fy - 2, 68, 32, () => {
        soundFX.playClick();
        this.selectedPotionId = pot.id;
        if (isUnl) {
          const nextEq = isEq ? null : pot.id;
          this.onUpdateSave((prev) => ({ ...prev, mistEquippedPotion: nextEq }));
          this.showToast(nextEq ? `已携带战前灵液「${pot.name}」` : '已卸下战前灵液');
        }
      });
    });

    const selPot = FOREST_POTIONS.find((p) => p.id === this.selectedPotionId) || FOREST_POTIONS[0];
    const selUnl = unlocked.includes(selPot.id);
    const selEq = equipped === selPot.id;
    const costStr = Object.entries(selPot.craftCost || {})
      .map(([k, v]) => `${MIST_HERB_META[k].name.slice(0, 2)}${herbs[k] || 0}/${v}`)
      .join(' ');
    const canCraft = Object.entries(selPot.craftCost || {}).every(([k, v]) => (herbs[k] || 0) >= Number(v || 0));

    const bPy = draw3DButton(ctx, lx - 72, ly + 48, 144, 42, {
      radius: 9,
      topColor: selUnl ? (selEq ? '#fb923c' : '#22c55e') : canCraft ? '#10b981' : '#64748b',
      bottomColor: selUnl ? (selEq ? '#c2410c' : '#15803d') : canCraft ? '#047857' : '#475569',
      borderColor: '#052e16',
      borderWidth: 1.6,
      lipColor: '#052e16',
      lipDepth: 2,
      gloss: selUnl || canCraft,
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 10px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      selUnl ? (selEq ? `卸下「${selPot.name.slice(0, 4)}」` : `携带「${selPot.name.slice(0, 4)}」`) : `开炉炼制「${selPot.name.slice(0, 4)}」`,
      lx,
      bPy + 16,
      136
    );
    ctx.font = `700 8px ${FONT_NUM}`;
    ctx.fillStyle = '#dcfce7';
    ctx.fillText(selUnl ? selPot.effectDesc.slice(0, 18) : costStr, lx, bPy + 31, 136);

    hits.add(lx - 74, ly + 46, 148, 46, () => {
      if (selUnl) {
        soundFX.playClick();
        this.onUpdateSave((prev) => ({ ...prev, mistEquippedPotion: selEq ? null : selPot.id }));
        this.showToast(selEq ? '已卸下战前灵液' : `已携带「${selPot.name}」`);
        return;
      }
      if (!canCraft) {
        this.showToast(`草药不足，需 ${costStr}`);
        return;
      }
      soundFX.playClick();
      this.brewing = { potionId: selPot.id, stirs: 0, maxStirs: 3 };
    });
  }

  _renderVisitors(ctx, ox, oy, mapW, mapH, zoom) {
    this.visitors.forEach((v, idx) => {
      const vx = ox + (v.xPct / 100) * mapW;
      const footY = oy + (v.yPct / 100) * mapH + 14 * zoom;
      const bodySz = 52 * zoom;
      const bob = Math.sin(this.animTime * 4 + idx * 1.3) * 1.6 * zoom;
      const body = getNpcIcon(v.id);
      const head = !body ? getNpcHeadIcon(v.id) : null;

      ctx.fillStyle = 'rgba(10, 25, 15, 0.36)';
      ctx.beginPath();
      ctx.ellipse(vx, footY, 15 * zoom, 4.5 * zoom, 0, 0, Math.PI * 2);
      ctx.fill();

      if (body) {
        ctx.save();
        ctx.translate(vx, footY - bob);
        ctx.rotate(Math.sin(this.animTime * 2.5 + idx) * 0.03);
        ctx.drawImage(body, -bodySz / 2, -bodySz, bodySz, bodySz);
        ctx.restore();
      } else if (head) {
        const vy = footY - 14 * zoom - bob;
        ctx.save();
        ctx.beginPath();
        ctx.arc(vx, vy, 13 * zoom, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(ctx, head, vx - 13 * zoom, vy - 13 * zoom, 26 * zoom, 26 * zoom, 1.05);
        ctx.restore();
        ctx.strokeStyle = '#bbf7d0';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(vx, vy, 13 * zoom, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (v.chatter && v.chatterTimer > 1.8) {
        const viewW = this.pan.viewW || this.viewportW || mapW;
        drawClampedChatterBubble(
          ctx,
          v.chatter,
          vx,
          footY - bodySz - 20,
          Math.max(ox, 0),
          Math.min(ox + mapW, viewW),
          {
            font: `700 9px ${FONT_STACK}`,
            fill: 'rgba(236, 253, 245, 0.94)',
            stroke: '#15803d',
            textColor: '#064e3b',
            maxWidth: 160,
          }
        );
      }
    });
  }

  _renderHeroOnMap(ctx, ox, oy, mapW, mapH, zoom) {
    const hx = ox + (this.heroPos.xPct / 100) * mapW;
    const footY = oy + (this.heroPos.yPct / 100) * mapH + 16 * zoom;
    const walking = this.heroPos.walking;
    const bob = walking
      ? Math.abs(Math.sin(this.animTime * 14)) * 5 * zoom
      : Math.sin(this.animTime * 3.2) * 1.8 * zoom;
    const tilt = walking ? Math.sin(this.animTime * 14) * 0.08 : 0;
    const classId = this.save.activeHeroClass || 'gun';
    const chibi = getHeroClassChibiImage(classId);
    const bodySz = 52 * zoom;
    const faceDir = this.heroPos.facing < 0 ? -1 : 1;

    // Ground highlight ring + soft shadow (homeland style)
    ctx.save();
    ctx.fillStyle = this.expedition ? 'rgba(251, 146, 60, 0.24)' : 'rgba(250, 204, 21, 0.22)';
    ctx.beginPath();
    ctx.ellipse(hx, footY, 19 * zoom, 6.2 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.expedition ? '#fb923c' : '#fde047';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(10, 25, 15, 0.44)';
    ctx.beginPath();
    ctx.ellipse(hx, footY, 15 * zoom * (walking ? 0.88 : 1), 4.6 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (chibi) {
      ctx.save();
      ctx.translate(hx, footY - bob);
      ctx.rotate(tilt);
      ctx.scale(faceDir, 1);
      ctx.drawImage(chibi, -bodySz / 2, -bodySz, bodySz, bodySz);
      ctx.restore();
    } else {
      const avatar = getHeroClassAvatarImage(classId);
      const r = 18 * zoom;
      const hy = footY - r - bob;
      if (avatar) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(ctx, avatar, hx - r, hy - r, r * 2, r * 2, 1.06);
        ctx.restore();
      } else {
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = this.expedition ? '#fb923c' : '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawOutlinedText(ctx, this.expedition ? '持灯中' : '我', hx, footY - bodySz - bob - 6, {
      font: `900 10px ${FONT_STACK}`,
      fill: this.expedition ? '#fb923c' : '#fde047',
      stroke: '#064e3b',
      lineWidth: 2.5,
    });
  }

  _renderMapHud(ctx, W, H, safeTop, safeBottom, hits) {
    const herbs = this.save.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 };
    const samples = this.save.mistSamples || {};
    const sampleSum = Object.values(samples).reduce((s, v) => s + Number(v || 0), 0);
    const expLeft = Math.max(0, DAILY_MIST_LIMIT - (this.save.mistDailyFreeUsed || 0));
    const trayImg = getArt(GAME_IMAGES.uiStoneTrayPanel);
    const plankImg = getArt(GAME_IMAGES.uiCarvedPlankBtn);

    const barY = safeTop + 8;
    const barW = W - 20;
    drawImagePanel(ctx, trayImg, 10, barY, barW, 56, {
      radius: 13,
      tintColor: '#064e3b',
      tintAlpha: 0.22,
      borderColor: '#14532d',
    });

    drawImagePlankButton(ctx, plankImg, 18, barY + 9, 76, 36, {
      radius: 9,
      tintColor: '#ea580c',
      tintAlpha: 0.28,
    });
    drawVectorIcon(ctx, 'arrowLeft', 33, barY + 27, 13.5, '#fffbeb', 2.4);
    drawOutlinedText(ctx, '回村', 44, barY + 27, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fffbeb',
      stroke: '#291708',
      lineWidth: 2.5,
      align: 'left',
    });
    hits.add(18, barY + 9, 76, 38, () => {
      soundFX.playClick();
      if (this.expedition) {
        this._finishExpedition(true, '已携带收获安全回到村庄！');
      }
      if (this.onExitToHomeland) this.onExitToHomeland();
    });

    drawOutlinedText(ctx, '迷雾深林 · 实景秘境', 102, barY + 20, {
      font: `900 12.5px ${FONT_STACK}`,
      fill: '#bbf7d0',
      stroke: '#052e16',
      lineWidth: 2.5,
      align: 'left',
      maxWidth: barW - 110,
    });
    drawOutlinedText(
      ctx,
      `探索${expLeft}/${DAILY_MIST_LIMIT} · 月叶${herbs.moonleaf || 0} 孢${herbs.sunspore || 0} 芝${herbs.abyssmoss || 0} · 样本${sampleSum}`,
      102,
      barY + 39,
      {
        font: `800 10.5px ${FONT_NUM}`,
        fill: '#ecfdf5',
        stroke: '#052e16',
        lineWidth: 2.3,
        align: 'left',
        maxWidth: barW - 110,
      }
    );

    const botY = H - safeBottom - 62;
    if (this.expedition) {
      const exp = this.expedition;
      const fogLeft = exp.spots.filter((s) => !s.cleared).length;
      const sackCount =
        (exp.herbs.moonleaf || 0) +
        (exp.herbs.sunspore || 0) +
        (exp.herbs.abyssmoss || 0) +
        Object.values(exp.samples).reduce((a, b) => a + (b || 0), 0);

      drawImagePanel(ctx, trayImg, 10, botY - 4, barW, 58, {
        radius: 13,
        tintColor: '#064e3b',
        tintAlpha: 0.24,
        borderColor: '#ea580c',
      });

      drawOutlinedText(ctx, `火把 ${exp.lantern}/${exp.maxLantern} · 心盾 ${exp.hp}♥ · 迷雾 ${fogLeft}`, 20, botY + 14, {
        font: `900 11.5px ${FONT_NUM}`,
        fill: '#fde047',
        stroke: '#291708',
        lineWidth: 2.4,
        align: 'left',
      });
      drawOutlinedText(ctx, `行囊已获战利品：${sackCount} 份 (点击林间迷雾团推进)`, 20, botY + 35, {
        font: `800 10px ${FONT_STACK}`,
        fill: '#ecfdf5',
        stroke: '#052e16',
        lineWidth: 2.2,
        align: 'left',
        maxWidth: barW - 134,
      });

      const retX = W - 114;
      drawImagePlankButton(ctx, plankImg, retX, botY + 7, 96, 38, {
        radius: 9,
        tintColor: '#16a34a',
        tintAlpha: 0.32,
      });
      drawOutlinedText(ctx, '安全撤离入袋', retX + 48, botY + 26, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.4,
      });
      hits.add(retX, botY + 5, 96, 42, () => {
        soundFX.playChestUnlock?.() || soundFX.playClick();
        this._finishExpedition(true, '已安全撤离，战利品 100% 存入行囊！');
      });
      return;
    }

    drawImagePanel(ctx, trayImg, 10, botY + 2, barW, 54, {
      radius: 13,
      tintColor: '#064e3b',
      tintAlpha: 0.22,
      borderColor: '#14532d',
    });

    const slotGap = 6;
    const slotW = (barW - 16 - slotGap * 2) / 3;
    LANDMARKS.forEach((lm, li) => {
      const sx = 18 + li * (slotW + slotGap);
      const sy = botY + 10;
      const isAct = this.activeStation === lm.id;
      drawImagePlankButton(ctx, plankImg, sx, sy, slotW, 38, {
        radius: 9,
        tintColor: lm.accent,
        tintAlpha: isAct ? 0.38 : 0.16,
        active: isAct,
      });
      drawVectorIcon(ctx, lm.icon, sx + 15, sy + 19, 13, lm.accent, 2.2);
      drawOutlinedText(ctx, lm.name, sx + 26, sy + 19, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fffbeb',
        stroke: '#291708',
        lineWidth: 2.4,
        align: 'left',
        maxWidth: slotW - 30,
      });

      hits.add(sx, sy, slotW, 40, () => {
        soundFX.playClick();
        this._focusCameraOn(lm.xPct, lm.yPct, 0.88);
        this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
          this.activeStation = lm.id;
        });
      });
    });

    const eqPot = this.save.mistEquippedPotion
      ? FOREST_POTIONS.find((p) => p.id === this.save.mistEquippedPotion)
      : null;
    if (eqPot) {
      drawOutlinedText(ctx, `当前携行灵液：${eqPot.name}`, W / 2, botY - 8, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#a7f3d0',
        stroke: '#064e3b',
        lineWidth: 2.6,
      });
    }
  }
}

export { MistForestScreen };
