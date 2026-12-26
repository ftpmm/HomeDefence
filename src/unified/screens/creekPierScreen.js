import {
  ACTIVITY_DAILY_LIMIT,
  GAME_IMAGES,
  NPCS,
  PIER_FISH_SPECIES,
  PIER_RELICS,
  PIER_VOYAGE_ROUTES,
  getActivityEntryCost,
} from '../data/gameData';
import { soundFX } from '../utils/sound';
import { spendBattleStamina } from '../utils/staminaSystem';
import {
  getHeroClassAvatarImage,
  getHeroClassChibiImage,
  getImage,
  getNpcHeadIcon,
  getNpcIcon,
  getSprite,
  preloadAsset,
} from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  drawActivityActionButton,
  drawActivityHeaderPlaque,
  drawActivityHudBanner,
  drawActivityModalFrame,
  drawActivityPanel,
  drawCoverImage,
  drawOutlinedText,
  drawVectorIcon,
  getActivityTheme,
  getRarityColors,
} from '../utils/canvasUi';
import {
  clampToWalkablePolygons,
  drawClampedChatterBubble,
  pickRandomWalkablePoint,
} from '../utils/walkableArea';

const DAILY_FISH_LIMIT = ACTIVITY_DAILY_LIMIT;
const DAILY_VOYAGE_LIMIT = 3;
const DAILY_BEACH_LIMIT = 3;

const LANDMARKS = [
  {
    id: 'pier',
    name: '栈桥钓台',
    tag: '水纹抛竿',
    xPct: 53,
    yPct: 55,
    standXPct: 52,
    standYPct: 51,
    accent: '#38bdf8',
    icon: 'compass',
  },
  {
    id: 'ship',
    name: '远航帆船',
    tag: '出海寻宝',
    xPct: 77,
    yPct: 50,
    standXPct: 60,
    standYPct: 51,
    accent: '#f59e0b',
    icon: 'ship',
  },
  {
    id: 'lighthouse',
    name: '灯塔藏品台',
    tag: '打磨佩戴',
    xPct: 26,
    yPct: 25,
    standXPct: 37,
    standYPct: 34,
    accent: '#a855f7',
    icon: 'gem',
  },
];

// Walkable polygons matching pier_world_map.jpg (offset slightly up for hero footY = yPct + 2.2%)
const PIER_CLIFF_TERRACE = [
  [16, 30], [38, 29], [44, 34], [46, 40], [24, 39], [16, 35],
];
const PIER_WOOD_STAIRS = [
  [39, 35], [46, 35], [51, 46], [43, 46],
];
const PIER_MAIN_DECK = [
  [41, 44], [63, 44], [65, 55], [41, 55],
];
const PIER_LEFT_BOARDWALK = [
  [21, 64], [43, 51], [47, 55], [25, 68],
];
const PIER_RIGHT_BOARDWALK = [
  [57, 52], [63, 50], [84, 63], [79, 66],
];
const PIER_SANDY_BEACH = [
  [10, 61], [23, 61], [30, 68], [46, 82], [60, 90], [11, 90], [9, 74],
];
const PIER_WALK_ZONES = [
  PIER_CLIFF_TERRACE,
  PIER_WOOD_STAIRS,
  PIER_MAIN_DECK,
  PIER_LEFT_BOARDWALK,
  PIER_RIGHT_BOARDWALK,
  PIER_SANDY_BEACH,
];
const PIER_NPC_DECK_ZONES = [PIER_MAIN_DECK, PIER_LEFT_BOARDWALK, PIER_RIGHT_BOARDWALK];
const PIER_NPC_BEACH_ZONES = [PIER_SANDY_BEACH];

// Turquoise water ripple spots aligned directly onto pier_world_map.jpg bay water + nearest wooden jetty edge
const FISH_RIPPLES = [
  { id: 'r1', xPct: 48, yPct: 70, castX: 46, castY: 57, label: '内湾涟漪' },
  { id: 'r2', xPct: 62, yPct: 69, castX: 60, castY: 57, label: '木桩鱼群' },
  { id: 'r3', xPct: 62, yPct: 78, castX: 66, castY: 61, label: '深蓝涡流' },
  { id: 'r4', xPct: 37, yPct: 63, castX: 38, castY: 61, label: '浅滩银波' },
  { id: 'r5', xPct: 74, yPct: 76, castX: 76, castY: 67, label: '海岬激流' },
];

// Sandy beach tidepool/shell combing spots on bottom-left beach
const BEACH_SPOTS = [
  { id: 'b1', xPct: 18, yPct: 76, title: '贝壳礁池' },
  { id: 'b2', xPct: 33, yPct: 88, title: '潮汐水洼' },
  { id: 'b3', xPct: 12, yPct: 65, title: '漂流瓶滩' },
];

// 6 painted stone pedestals surrounding the Lighthouse on top-left cliff!
const RELIC_PEDESTALS = [
  { id: 'trident', xPct: 18, yPct: 22, short: '三叉戟' },
  { id: 'compass', xPct: 12, yPct: 30, short: '金罗盘' },
  { id: 'coral', xPct: 14, yPct: 39, short: '彩珊瑚' },
  { id: 'scarab', xPct: 26, yPct: 44, short: '圣甲符' },
  { id: 'anchor', xPct: 38, yPct: 24, short: '风铁锚' },
  { id: 'hourglass', xPct: 42, yPct: 34, short: '秘银漏' },
];

function randInt(min, max) {
  return min + Math.floor(Math.random() * Math.max(1, max - min + 1));
}

function getArt(path) {
  if (!path) return null;
  const img = getImage(path);
  if (!img) preloadAsset(path);
  return img;
}

function rollPierRelicId() {
  return PIER_RELICS[Math.floor(Math.random() * PIER_RELICS.length)].id;
}

function rollPierFish(usedBait) {
  const w = Math.random();
  if (usedBait) {
    if (w < 0.14) return PIER_FISH_SPECIES[4];
    if (w < 0.34) return PIER_FISH_SPECIES[3];
    if (w < 0.62) return PIER_FISH_SPECIES[2];
    if (w < 0.85) return PIER_FISH_SPECIES[1];
    return PIER_FISH_SPECIES[0];
  }
  if (w < 0.05) return PIER_FISH_SPECIES[4];
  if (w < 0.18) return PIER_FISH_SPECIES[3];
  if (w < 0.42) return PIER_FISH_SPECIES[2];
  if (w < 0.72) return PIER_FISH_SPECIES[1];
  return PIER_FISH_SPECIES[0];
}

class CreekPierScreen {
  constructor(save, onUpdateSave, onExitToHomeland) {
    this.save = save;
    this.onUpdateSave = onUpdateSave;
    this.onExitToHomeland = onExitToHomeland;
    this.animTime = 0;
    this.toastMsg = null;
    this.toastTimer = 0;

    // On-map interactive states (ZERO popup modals!)
    this.activeStation = null; // null | 'pier' | 'ship' | 'lighthouse'
    this.selectedRelicId = 'trident';
    this.fishState = null; // { ripple, phase:'waiting'|'reeling', waitTimer, species, usedBait, barPos, targetPos, targetWidth, progress, fishVel, holdReel }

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
      xPct: 52,
      yPct: 51,
      targetX: 52,
      targetY: 51,
      facing: 1,
      walking: false,
      pendingAction: null,
      rippleTimer: 0,
      rippleX: 52,
      rippleY: 51,
    };

    this.visitors = this._buildVisitors();
    this.floaters = [];
    this.sparks = [];
    this.viewportW = 390;
    this.viewportH = 780;

    getArt(GAME_IMAGES.pierWorldMap);
    getArt(GAME_IMAGES.activityModalPier);
    getArt(GAME_IMAGES.activityHudPier);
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
    this.toastTimer = 2.6;
  }

  hasBlockingModal() {
    return Boolean(this.activeStation && !this.fishState);
  }

  handleBack() {
    if (this.fishState) {
      this.fishState = null;
      this.showToast('已收回鱼竿');
      return true;
    }
    if (this.activeStation) {
      this.activeStation = null;
      return true;
    }
    return false;
  }

  _buildVisitors() {
    const unlocked = Array.isArray(this.save?.unlockedNpcs) ? this.save.unlockedNpcs : [];
    const pool = unlocked.filter((id) => id in NPCS).slice(0, 2);
    return pool.map((id, i) => ({
      id,
      zone: i === 0 ? 'pier' : 'beach',
      xPct: i === 0 ? 48 : 22,
      yPct: i === 0 ? 50 : 77,
      tx: i === 0 ? 56 : 30,
      ty: i === 0 ? 49 : 79,
      wait: 1.5 + i * 2,
      chatterTimer: 3 + i * 4.5,
      chatter: '',
    }));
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
    if (pendingAction && this.fishState) {
      this.fishState = null;
    }
    const clamped = clampToWalkablePolygons(
      Math.max(9, Math.min(91, xPct)),
      Math.max(12, Math.min(91, yPct)),
      PIER_WALK_ZONES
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

  _castLineAt(ripple) {
    const quota = getActivityEntryCost(this.save.pierDailyFishFreeUsed || 0);
    if (!quota.canEnter) {
      this.showToast(`今日海湾渔汛已尽 (${quota.used}/${quota.limit})，明日涨潮再来！`);
      return;
    }
    if (quota.staminaCost > 0 && (this.save.stamina || 0) < quota.staminaCost) {
      this.showToast(`体力不足（本次抛竿需 ${quota.staminaCost} 点体力）`);
      return;
    }
    const gems = Number.isFinite(Number(this.save.gems)) ? Number(this.save.gems) : 0;
    if (quota.gemCost > 0 && gems < quota.gemCost) {
      this.showToast(`钻石不足（本次抛竿需 ${quota.gemCost} 钻石）`);
      return;
    }
    const sp = rollPierFish(false);
    this.activeStation = null;
    this.fishState = {
      ripple,
      phase: 'waiting',
      waitTimer: 1.2 + Math.random() * 0.9,
      species: sp,
      usedBait: false,
      barPos: 0.48,
      targetPos: 0.5,
      targetWidth: sp.rarity === 'mythic' ? 0.22 : sp.rarity === 'rare' ? 0.27 : 0.34,
      progress: 0.25,
      fishVel: (Math.random() - 0.5) * 0.32,
      pulseHold: 0,
    };
    this._focusCameraOn((ripple.xPct + ripple.castX) / 2, (ripple.yPct + ripple.castY) / 2, 0.88);
    this.showToast(`向「${ripple.label}」抛竿！留意浮漂动静…`);
  }

  _grantFishCatch(sp, usedBait) {
    const weight = Number((sp.minWeight + Math.random() * (sp.maxWeight - sp.minWeight)).toFixed(1));
    const gotRelic = Math.random() < sp.relicDropChance ? rollPierRelicId() : null;
    const relicCfg = gotRelic ? PIER_RELICS.find((r) => r.id === gotRelic) : null;

    this.onUpdateSave((prev) => {
      const quota = getActivityEntryCost(prev.pierDailyFishFreeUsed || 0);
      const nextRelics = { ...(prev.pierRelics || {}) };
      if (gotRelic) {
        nextRelics[gotRelic] = Math.min(5, (nextRelics[gotRelic] || 0) + 1);
      }
      const nextBase = quota.staminaCost > 0 ? spendBattleStamina(prev, quota.staminaCost) : prev;
      const curGems = Number.isFinite(Number(nextBase.gems)) ? Number(nextBase.gems) : 0;
      return {
        ...nextBase,
        gems: quota.gemCost > 0 ? Math.max(0, curGems - quota.gemCost) : curGems,
        pierDailyFishFreeUsed: (prev.pierDailyFishFreeUsed || 0) + 1,
        pierBaitCount: usedBait ? Math.max(0, (prev.pierBaitCount || 0) - 1) : prev.pierBaitCount || 0,
        pierSeaCoins: (prev.pierSeaCoins || 0) + sp.seaCoins,
        pierFishCaught: (prev.pierFishCaught || 0) + 1,
        pierRelics: nextRelics,
      };
    });

    soundFX.playChestUnlock?.() || soundFX.playClick();
    this._emitSparks(this.heroPos.xPct, this.heroPos.yPct, sp.color, 15);
    const msg = `钓获 ${sp.name}(${weight}kg)！海币+${sp.seaCoins}${relicCfg ? ` · 得【${relicCfg.name}】!` : ''}`;
    this.floaters.push({ text: msg, color: '#fde047', xPct: this.heroPos.xPct, yPct: this.heroPos.yPct - 6, life: 2.2 });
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
          const zones = v.zone === 'beach' ? PIER_NPC_BEACH_ZONES : PIER_NPC_DECK_ZONES;
          const nextPt = pickRandomWalkablePoint(zones, { x: v.xPct, y: v.yPct });
          v.tx = nextPt.x;
          v.ty = nextPt.y;
        }
      } else {
        const dx = v.tx - v.xPct;
        const dy = v.ty - v.yPct;
        const d = Math.hypot(dx, dy);
        if (d < 1.2) {
          v.wait = 2.4 + Math.random() * 3;
          const someoneTalking = this.visitors.some((o) => o !== v && o.chatter && o.chatterTimer > 1.8);
          if (v.chatterTimer <= 0 && !someoneTalking) {
            const tips = [
              '点击海面水花直接下竿钓鱼！',
              '灯塔旁边的石台就是传说藏品架！',
              '别忘了派商船出海跑远航拿稀有藏品！',
              '退潮时沙滩贝壳池里也能捡到海币鱼饵！',
            ];
            v.chatter = tips[Math.floor(Math.random() * tips.length)];
            v.chatterTimer = 5.5;
          }
        } else {
          v.xPct += (dx / d) * step * 5.2;
          v.yPct += (dy / d) * step * 5.2;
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

    // Live world-space fishing tension physics!
    const fs = this.fishState;
    if (!fs) return;
    if (fs.phase === 'waiting') {
      fs.waitTimer -= step;
      if (fs.waitTimer <= 0) {
        fs.phase = 'reeling';
        soundFX.playUpgrade?.() || soundFX.playClick();
        this.floaters.push({ text: '咬钩了！点水面或收线钮！', color: '#fde047', xPct: fs.ripple.xPct, yPct: fs.ripple.yPct - 4, life: 1.4 });
      }
    } else if (fs.phase === 'reeling') {
      if (fs.pulseHold > 0) {
        fs.pulseHold = Math.max(0, fs.pulseHold - step);
        fs.barPos = Math.min(0.95, fs.barPos + step * 0.72);
      } else {
        fs.barPos = Math.max(0.05, fs.barPos - step * 0.36);
      }

      fs.targetPos += fs.fishVel * step;
      if (fs.targetPos < fs.targetWidth / 2 + 0.05) {
        fs.targetPos = fs.targetWidth / 2 + 0.05;
        fs.fishVel = Math.abs(fs.fishVel);
      } else if (fs.targetPos > 1 - fs.targetWidth / 2 - 0.05) {
        fs.targetPos = 1 - fs.targetWidth / 2 - 0.05;
        fs.fishVel = -Math.abs(fs.fishVel);
      }
      if (Math.random() < 0.035) {
        fs.fishVel = (Math.random() - 0.5) * (fs.species.rarity === 'mythic' ? 0.58 : 0.38);
      }

      const inZone = Math.abs(fs.barPos - fs.targetPos) <= fs.targetWidth / 2;
      fs.progress = Math.max(0, Math.min(1, fs.progress + (inZone ? step * 0.34 : -step * 0.14)));

      if (fs.progress >= 1) {
        const { species, usedBait } = fs;
        this.fishState = null;
        this._grantFishCatch(species, usedBait);
      } else if (fs.progress <= 0) {
        this.fishState = null;
        soundFX.playDamage?.() || soundFX.playClick();
        this.showToast('鱼儿挣脱鱼线游走了！免费重抛');
      }
    }
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();
    this.setViewport(W, H);

    // 3:4 pannable/zoomable Coastal Pier World Map geometry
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

    const mapImg = getArt(GAME_IMAGES.pierWorldMap);
    if (mapImg) {
      ctx.drawImage(mapImg, ox, oy, mapW, mapH);
    } else {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(0, 0, W, H);
      drawOutlinedText(ctx, '隐秘码头加载中...', W / 2, H / 2, {
        font: `800 14px ${FONT_STACK}`,
      });
    }

    // 1. Base tap-to-walk boardwalk/beach terrain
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
      ctx.strokeStyle = `rgba(56, 189, 248, ${1 - p})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rx, ry, 8 + p * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Water Fish Ripples + Beach Tidepool Shell Spots + Active Fishing Bobber/Line!
    this._renderWaterAndBeachSpots(ctx, ox, oy, mapW, mapH, zoom, hits);

    // 4. Visitors, Sparks, Hero & Floaters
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
        stroke: '#0c273b',
        lineWidth: 2.8,
      });
      ctx.globalAlpha = 1;
    });

    // 5. Coastal Lighthouse Relic Stone Pedestals & Landmark UI Pills (strictly above characters!)
    this._renderLighthousePedestalsOnMap(ctx, ox, oy, mapW, mapH, zoom, hits);
    this._renderLandmarksOnMap(ctx, ox, oy, mapW, mapH, zoom, hits);

    // 7. Top Resource Bar & Bottom Dock / Tension Reel Bar
    this._renderMapHud(ctx, W, H, safeTop, safeBottom, hits);

    // 8. Full-screen Pan / Pinch-Zoom (only when no station modal is open)
    if (!this.activeStation || this.fishState) {
      hits.addPan(0, 0, W, H, this.pan, minX, maxX, minY, maxY);
    }

    // 9. Ornate Nautical Station Popup Modal (Pier / Ship / Lighthouse — NO wood!)
    if (this.activeStation && !this.fishState) {
      this._renderStationModal(ctx, W, H, safeTop, safeBottom, hits);
    }

    if (this.toastMsg) {
      ctx.save();
      ctx.font = `800 11px ${FONT_STACK}`;
      const tw = Math.min(W - 32, Math.max(168, ctx.measureText(this.toastMsg).width + 28));
      const tx = (W - tw) / 2;
      const ty = safeTop + 82;
      drawActivityHeaderPlaque(ctx, 'pier', tx, ty, tw, 30, { radius: 10, borderWidth: 1.6 });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(this.toastMsg, W / 2, ty + 15, tw - 16);
      ctx.restore();
    }
  }

  _renderLighthousePedestalsOnMap(ctx, ox, oy, mapW, mapH, zoom, hits) {
    const ownedRelics = this.save.pierRelics || {};
    const equipped = Array.isArray(this.save.pierEquippedRelics) ? this.save.pierEquippedRelics : [];
    const showControls = this.activeStation === 'lighthouse';

    RELIC_PEDESTALS.forEach((ped) => {
      const relic = PIER_RELICS.find((r) => r.id === ped.id);
      if (!relic) return;
      const px = ox + (ped.xPct / 100) * mapW;
      const py = oy + (ped.yPct / 100) * mapH;
      const star = ownedRelics[relic.id] || 0;
      const isOwned = star > 0;
      const isEq = equipped.includes(relic.id);
      const isSel = showControls && this.selectedRelicId === relic.id;

      ctx.fillStyle = isEq ? 'rgba(88, 28, 135, 0.92)' : isOwned ? 'rgba(30, 41, 59, 0.9)' : 'rgba(15, 23, 42, 0.65)';
      ctx.strokeStyle = isSel ? '#fde047' : isEq ? '#c084fc' : isOwned ? relic.accentColor : '#64748b';
      ctx.lineWidth = isSel || isEq ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.arc(px, py, 14 * zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawVectorIcon(ctx, isOwned ? 'gem' : 'lock', px, py, 12 * zoom, isOwned ? relic.accentColor : '#94a3b8', 2);

      if (isOwned) {
        drawOutlinedText(ctx, `${ped.short}★${star}${isEq ? '✓' : ''}`, px, py - 18 * zoom, {
          font: `800 9px ${FONT_STACK}`,
          fill: isEq ? '#fde047' : '#f1f5f9',
          stroke: '#0f172a',
          lineWidth: 2.3,
        });
      }

      hits.add(px - 20, py - 20, 40, 40, () => {
        soundFX.playClick();
        this.selectedRelicId = relic.id;
        this._focusCameraOn(26, 30, 0.88);
        this._walkHeroTo(34, 41, () => {
          this.activeStation = 'lighthouse';
        });
      });
    });
  }

  _renderWaterAndBeachSpots(ctx, ox, oy, mapW, mapH, zoom, hits) {
    // 1. Shimmering Water Ripples across the Bay (Tap to walk to boardwalk edge & cast rod!)
    FISH_RIPPLES.forEach((rp) => {
      const rx = ox + (rp.xPct / 100) * mapW;
      const ry = oy + (rp.yPct / 100) * mapH;
      const isActive = this.fishState && this.fishState.ripple.id === rp.id;
      const wave = (this.animTime * 0.9 + rp.xPct * 0.1) % 1;

      ctx.save();
      ctx.strokeStyle = isActive ? '#fde047' : `rgba(224, 242, 254, ${0.85 - wave * 0.7})`;
      ctx.lineWidth = isActive ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.ellipse(rx, ry, (10 + wave * 14) * zoom, (5 + wave * 7) * zoom, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (!this.fishState) {
        drawOutlinedText(ctx, '甩竿', rx, ry - 14 * zoom, {
          font: `800 9px ${FONT_STACK}`,
          fill: '#e0f2fe',
          stroke: '#0c4a6e',
          lineWidth: 2.3,
        });
        hits.add(rx - 22, ry - 18, 44, 36, () => {
          soundFX.playClick();
          this._walkHeroTo(rp.castX, rp.castY, () => {
            this._castLineAt(rp);
          });
        });
      }
    });

    // 2. Sandy Beach Driftwood/Shell Combing Spots (3/day quick coins & bait!)
    const beachUsed = Number((this.save.dailyShopBought && this.save.dailyShopBought.pier_beach) || 0);
    if (!this.fishState && beachUsed < DAILY_BEACH_LIMIT) {
      BEACH_SPOTS.forEach((bs, bi) => {
        if (bi < beachUsed) return;
        const bx = ox + (bs.xPct / 100) * mapW;
        const by = oy + (bs.yPct / 100) * mapH;
        const bob = Math.sin(this.animTime * 3.8 + bi) * 2.5;
        ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bx, by - bob, 11 * zoom, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'sparkles', bx, by - bob, 11 * zoom, '#d97706', 2);
        drawOutlinedText(ctx, '捡贝寻宝', bx, by - 16 * zoom, {
          font: `800 9px ${FONT_STACK}`,
          fill: '#fef3c7',
          stroke: '#451a03',
          lineWidth: 2.3,
        });
        hits.add(bx - 22, by - 22, 44, 44, () => {
          soundFX.playClick();
          this._walkHeroTo(bs.xPct, bs.yPct - 3, () => {
            const coins = randInt(10, 18);
            const bonusBait = Math.random() < 0.45 ? 1 : 0;
            this._emitSparks(bs.xPct, bs.yPct, '#fde047', 10);
            soundFX.playChestUnlock?.() || soundFX.playClick();
            this.onUpdateSave((prev) => ({
              ...prev,
              pierSeaCoins: (prev.pierSeaCoins || 0) + coins,
              pierBaitCount: (prev.pierBaitCount || 0) + bonusBait,
              dailyShopBought: {
                ...(prev.dailyShopBought || {}),
                pier_beach: Number((prev.dailyShopBought && prev.dailyShopBought.pier_beach) || 0) + 1,
              },
            }));
            this.floaters.push({
              text: `海币+${coins}${bonusBait ? ' · 鱼饵+1' : ''}`,
              color: '#fde047',
              xPct: bs.xPct,
              yPct: bs.yPct - 4,
              life: 1.5,
            });
            this.showToast(`赶海拾贝：海币+${coins}${bonusBait ? ' · 鲜虾鱼饵+1！' : '！'}`);
          });
        });
      });
    }

    // 3. Active World-Space Fishing Line + Bobber + Tension Bar over Water!
    const fs = this.fishState;
    if (fs) {
      const hx = ox + (this.heroPos.xPct / 100) * mapW;
      const hy = oy + (this.heroPos.yPct / 100) * mapH;
      const bx = ox + (fs.ripple.xPct / 100) * mapW;
      const by = oy + (fs.ripple.yPct / 100) * mapH + (fs.phase === 'reeling' ? Math.sin(this.animTime * 22) * 3 : Math.sin(this.animTime * 5) * 2);

      // Fishing rod line from hero hand to water bobber
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(hx, hy - 8);
      ctx.quadraticCurveTo((hx + bx) / 2, Math.min(hy, by) - 24, bx, by);
      ctx.stroke();

      // Red & white bobber
      ctx.fillStyle = fs.phase === 'reeling' ? '#facc15' : '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (fs.phase === 'waiting') {
        drawOutlinedText(ctx, '静候鱼儿咬钩…', bx, by - 18, {
          font: `900 10px ${FONT_STACK}`,
          fill: '#e0f2fe',
          stroke: '#0c4a6e',
          lineWidth: 2.5,
        });
      } else if (fs.phase === 'reeling') {
        // Horizontal Tension Gauge floating right above the water splash!
        const gw = 148;
        const gx = bx - gw / 2;
        const gy = by - 36;
        ctx.fillStyle = 'rgba(12, 39, 59, 0.92)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(gx, gy, gw, 26, 8);
        ctx.fill();
        ctx.stroke();

        // Catch progress green strip on top
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx + 6, gy + 4, gw - 12, 4);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(gx + 6, gy + 4, (gw - 12) * fs.progress, 4);

        // Tension Track + Target Green Fish Zone + Golden Indicator
        const trX = gx + 6;
        const trW = gw - 12;
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(trX, gy + 11, trW, 10, 4);
        ctx.fill();

        const zStart = (fs.targetPos - fs.targetWidth / 2) * trW;
        const zW = fs.targetWidth * trW;
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.roundRect(trX + zStart, gy + 11, zW, 10, 4);
        ctx.fill();

        const indX = trX + fs.barPos * trW;
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#291708';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(indX - 4, gy + 9, 8, 14, 3);
        ctx.fill();
        ctx.stroke();

        drawOutlinedText(ctx, `拉竿! 点此处或下方收线 (${Math.round(fs.progress * 100)}%)`, bx, gy - 8, {
          font: `900 10px ${FONT_STACK}`,
          fill: '#fde047',
          stroke: '#0c273b',
          lineWidth: 2.5,
        });

        hits.add(bx - 76, by - 50, 152, 92, () => {
          fs.pulseHold = 0.22;
          soundFX.playClick();
        });
      }
    }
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

      ctx.fillStyle = isAct ? 'rgba(12, 54, 82, 0.96)' : 'rgba(12, 39, 59, 0.88)';
      ctx.strokeStyle = lm.accent;
      ctx.lineWidth = isAct ? 2 : 1.4;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 8);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(ctx, lm.icon, px + 12, py + pillH / 2, 11.5, lm.accent, 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(labelText, px + 22, py + pillH / 2 + 0.5);

      if (!this.fishState) {
        hits.add(px - 6, py - 6, pillW + 12, pillH + 22, () => {
          soundFX.playClick();
          this._focusCameraOn(lm.xPct, lm.yPct, 0.88);
          this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
            this.activeStation = lm.id;
          });
        });
      }
    });
  }

  _renderStationModal(ctx, W, H, safeTop, safeBottom, hits) {
    const station = this.activeStation;
    const t = getActivityTheme('pier');
    const modalSprite = getSprite('activity_modal_pier');
    if (!modalSprite) getArt(GAME_IMAGES.activityModalPier);

    // Dim backdrop (click outside to dismiss)
    ctx.fillStyle = 'rgba(18, 11, 5, 0.78)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {
      soundFX.playClick();
      this.activeStation = null;
    });

    const cardW = Math.min(358, W - 26);
    const cardH =
      station === 'lighthouse'
        ? Math.min(488, Math.max(400, H - safeTop - safeBottom - 108))
        : station === 'ship'
          ? Math.min(436, Math.max(360, H - safeTop - safeBottom - 118))
          : Math.min(352, Math.max(300, H - safeTop - safeBottom - 130));
    const cardX = Math.round((W - cardW) / 2);
    const cardY = Math.round(
      Math.max(safeTop + 56, Math.min(H - safeBottom - cardH - 36, (H - cardH) / 2 + 12))
    );

    const inner = drawActivityModalFrame(ctx, modalSprite, 'pier', cardX, cardY, cardW, cardH, {
      radius: 20,
    });
    // Eat taps inside modal card so backdrop doesn't close it
    hits.add(cardX, cardY, cardW, cardH, () => {});

    const padX = inner.x + 12;
    const innerW = inner.w - 24;

    const metaMap = {
      pier: { icon: 'compass', title: '栈桥钓台 · 渔具补给', sub: '选购鲜虾鱼饵 · 提升稀有海鱼咬钩率' },
      ship: { icon: 'anchor', title: '远航帆船 · 出海寻宝', sub: '派遣商船巡航 · 带回海币与传家藏品' },
      lighthouse: { icon: 'gem', title: '海岸灯塔 · 传家藏品', sub: '打磨升星海神信物 · 最多佩戴 4 件' },
    };
    const meta = metaMap[station] || metaMap.pier;

    // Header plaque inside ornate frame
    const hdrY = inner.y + 18;
    const hdrH = 54;
    drawActivityHeaderPlaque(ctx, 'pier', padX, hdrY, innerW, hdrH, { radius: 13 });
    // Crest badge
    drawActivityActionButton(ctx, padX + 8, hdrY + 7, 40, 40, {
      radius: 10,
      tone: station === 'ship' ? 'amber' : station === 'lighthouse' ? 'purple' : 'blue',
      lipDepth: 2,
    });
    drawVectorIcon(ctx, meta.icon === 'anchor' ? 'compass' : meta.icon, padX + 28, hdrY + 27, 20, '#fffbeb', 2.2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    drawOutlinedText(ctx, meta.title, padX + 58, hdrY + 23, {
      font: `900 14px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#0b2538',
      lineWidth: 2.8,
      align: 'left',
      maxWidth: innerW - 102,
    });
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = '#fde68a';
    ctx.fillText(meta.sub, padX + 58, hdrY + 41, innerW - 102);

    // Close button
    const closeSz = 30;
    const closeX = padX + innerW - closeSz - 8;
    const closeY = hdrY + 12;
    drawActivityActionButton(ctx, closeX, closeY, closeSz, closeSz, {
      radius: 9,
      tone: 'rose',
      lipDepth: 2,
    });
    drawVectorIcon(ctx, 'close', closeX + closeSz / 2, closeY + closeSz / 2, 13, '#ffffff', 2.5);
    hits.add(closeX - 4, closeY - 4, closeSz + 8, closeSz + 8, () => {
      soundFX.playClick();
      this.activeStation = null;
    });

    const seaCoins = this.save.pierSeaCoins || 0;
    const bait = this.save.pierBaitCount || 0;
    const fishLeft = Math.max(0, DAILY_FISH_LIMIT - (this.save.pierDailyFishFreeUsed || 0));
    const equipped = Array.isArray(this.save.pierEquippedRelics) ? this.save.pierEquippedRelics : [];

    // Resource summary strip
    const resY = hdrY + hdrH + 10;
    const resH = 34;
    drawActivityPanel(ctx, 'pier', padX, resY, innerW, resH, { radius: 10, variant: 'card', shadow: false });
    const kpis = [
      { label: '海洋币', val: `${seaCoins}`, color: '#b45309' },
      { label: '鲜虾饵', val: `${bait}`, color: '#0369a1' },
      { label: '渔汛', val: `${fishLeft}/${DAILY_FISH_LIMIT}`, color: '#047857' },
      { label: '佩戴', val: `${equipped.length}/4`, color: '#6d28d9' },
    ];
    const kw = innerW / kpis.length;
    kpis.forEach((k, i) => {
      const kx = padX + kw * i + kw / 2;
      if (i > 0) {
        ctx.strokeStyle = t.cardBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX + kw * i, resY + 7);
        ctx.lineTo(padX + kw * i, resY + resH - 7);
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 10.5px ${FONT_NUM}`;
      ctx.fillStyle = k.color;
      ctx.fillText(`${k.label} ${k.val}`, kx, resY + resH / 2 + 0.5, kw - 6);
    });

    const bodyY = resY + resH + 12;
    const bodyH = inner.y + inner.h - 22 - bodyY;

    if (station === 'pier') {
      this._renderPierModalBody(ctx, padX, bodyY, innerW, bodyH, seaCoins, bait, fishLeft, hits);
    } else if (station === 'ship') {
      this._renderShipModalBody(ctx, padX, bodyY, innerW, bodyH, seaCoins, hits);
    } else if (station === 'lighthouse') {
      this._renderLighthouseModalBody(ctx, padX, bodyY, innerW, bodyH, seaCoins, equipped, hits);
    }
  }

  _renderPierModalBody(ctx, x, y, w, h, seaCoins, bait, fishLeft, hits) {
    const t = getActivityTheme('pier');
    drawActivityPanel(ctx, 'pier', x, y, w, Math.min(126, h - 54), { radius: 13, variant: 'card', shadow: false });
    drawActivityActionButton(ctx, x + 12, y + 14, 48, 48, {
      radius: 12,
      tone: 'blue',
      lipDepth: 2,
    });
    drawVectorIcon(ctx, 'sparkles', x + 36, y + 38, 22, '#fef08a', 2.2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 13.5px ${FONT_STACK}`;
    ctx.fillStyle = t.textDark;
    ctx.fillText('鲜虾鱼饵礼袋 ×3', x + 72, y + 30, w - 84);
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = t.textMuted;
    ctx.fillText('垂钓时自动消耗 · 显著提高稀有鱼与海神藏品掉率', x + 72, y + 48, w - 84);
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = '#0369a1';
    ctx.fillText(`当前背包持有鲜虾鱼饵：${bait} 份`, x + 72, y + 66, w - 84);

    const buyOk = seaCoins >= 35;
    const buyY = y + 80;
    drawActivityActionButton(ctx, x + 12, buyY, w - 24, 34, {
      radius: 9,
      tone: 'blue',
      disabled: !buyOk,
      lipDepth: 2.4,
    });
    drawOutlinedText(ctx, buyOk ? '购买鲜虾鱼饵 ×3（消耗 35 海币）' : '海洋币不足（需 35 海币）', x + w / 2, buyY + 17, {
      font: `900 11.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: buyOk ? '#082f49' : '#1e293b',
      lineWidth: 2.4,
    });
    hits.add(x + 10, buyY - 2, w - 20, 38, () => {
      if (!buyOk) {
        this.showToast('海洋币不足 35（先点浅滩水波垂钓或去沙滩捡贝壳）');
        return;
      }
      soundFX.playUpgrade?.() || soundFX.playClick();
      this._emitSparks(53, 55, '#38bdf8', 10);
      this.onUpdateSave((prev) => ({
        ...prev,
        pierSeaCoins: Math.max(0, (prev.pierSeaCoins || 0) - 35),
        pierBaitCount: (prev.pierBaitCount || 0) + 3,
      }));
      this.showToast('购得 3 份高爆率鲜虾鱼饵！去点水花甩竿吧！');
    });

    const castY = y + Math.min(126, h - 54) + 12;
    drawActivityActionButton(ctx, x, castY, w, 40, {
      radius: 11,
      tone: fishLeft > 0 ? 'emerald' : 'slate',
      lipDepth: 2.6,
    });
    drawOutlinedText(ctx, fishLeft > 0 ? '前往水波甩竿垂钓' : '前往海湾查看渔场', x + w / 2, castY + 20, {
      font: `900 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#052e16',
      lineWidth: 2.5,
    });
    hits.add(x, castY, w, 42, () => {
      soundFX.playClick();
      this.activeStation = null;
      const rp = FISH_RIPPLES[0];
      if (rp) {
        this._walkHeroTo(rp.castX, rp.castY, () => {
          this._castLineAt(rp);
        });
      }
    });
  }

  _renderShipModalBody(ctx, x, y, w, h, seaCoins, hits) {
    const t = getActivityTheme('pier');
    const endAt = this.save.pierVoyageEndAt || 0;
    const routeId = this.save.pierVoyageRouteId || null;
    const activeRoute = routeId ? PIER_VOYAGE_ROUTES.find((r) => r.id === routeId) : null;
    const now = Date.now();
    const voyageUsed = Number((this.save.dailyShopBought && this.save.dailyShopBought.pier_voyage) || 0);
    const leftCount = Math.max(0, DAILY_VOYAGE_LIMIT - voyageUsed);

    if (endAt > 0 && activeRoute) {
      const remSec = Math.max(0, Math.ceil((endAt - now) / 1000));
      const ready = remSec <= 0;
      drawActivityPanel(ctx, 'pier', x, y, w, Math.min(168, h), { radius: 13, variant: 'card', shadow: false });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 14px ${FONT_STACK}`;
      ctx.fillStyle = t.textDark;
      ctx.fillText(ready ? `「${activeRoute.name}」满载归港！` : `商船正驶往「${activeRoute.name}」`, x + w / 2, y + 36, w - 24);
      ctx.font = `800 11.5px ${FONT_STACK}`;
      ctx.fillStyle = ready ? '#047857' : '#0369a1';
      ctx.fillText(
        ready
          ? `预计收益：海币 ${activeRoute.rewardSeaCoins[0]}~${activeRoute.rewardSeaCoins[1]} · 鱼饵+${activeRoute.baitGain}`
          : `预计返航倒计时：${remSec} 秒`,
        x + w / 2,
        y + 62,
        w - 24
      );
      const prog = ready ? 1 : Math.max(0.05, Math.min(1, 1 - remSec / Math.max(1, activeRoute.durationSec)));
      ctx.fillStyle = '#dbeafe';
      ctx.beginPath();
      ctx.roundRect(x + 24, y + 80, w - 48, 12, 6);
      ctx.fill();
      ctx.fillStyle = ready ? '#10b981' : '#0284c7';
      ctx.beginPath();
      ctx.roundRect(x + 24, y + 80, (w - 48) * prog, 12, 6);
      ctx.fill();

      drawActivityActionButton(ctx, x + 18, y + 108, w - 36, 40, {
        radius: 10,
        tone: ready ? 'emerald' : 'slate',
        disabled: !ready,
        lipDepth: 2.6,
      });
      drawOutlinedText(ctx, ready ? '验收货舱战利品！' : `航行中（剩 ${remSec}s）`, x + w / 2, y + 128, {
        font: `900 12.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: ready ? '#052e16' : '#1e293b',
        lineWidth: 2.5,
      });
      if (ready) {
        hits.add(x + 18, y + 106, w - 36, 44, () => {
          soundFX.playChestUnlock?.() || soundFX.playClick();
          const coinsGain = randInt(activeRoute.rewardSeaCoins[0], activeRoute.rewardSeaCoins[1]);
          const relicDrop = Math.random() < activeRoute.relicChance ? rollPierRelicId() : null;
          const rCfg = relicDrop ? PIER_RELICS.find((r) => r.id === relicDrop) : null;
          this._emitSparks(77, 50, '#fde047', 16);
          this.onUpdateSave((prev) => {
            const nextR = { ...(prev.pierRelics || {}) };
            if (relicDrop) nextR[relicDrop] = Math.min(5, (nextR[relicDrop] || 0) + 1);
            return {
              ...prev,
              pierSeaCoins: (prev.pierSeaCoins || 0) + coinsGain,
              pierBaitCount: (prev.pierBaitCount || 0) + activeRoute.baitGain,
              pierRelics: nextR,
              pierVoyageEndAt: 0,
              pierVoyageRouteId: null,
            };
          });
          this.showToast(
            `货舱满载！海币+${coinsGain} · 鱼饵+${activeRoute.baitGain}${rCfg ? ` · 获【${rCfg.name}】!` : ''}`
          );
        });
      }
      return;
    }

    // Header info: Daily sailings left
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = t.textMuted;
    ctx.fillText(`今日剩余船期：${leftCount}/${DAILY_VOYAGE_LIMIT} 次`, x + 4, y + 10);

    const cardGap = 9;
    const cardH = Math.min(72, Math.floor((h - 24 - cardGap * 2) / 3));
    PIER_VOYAGE_ROUTES.forEach((rt, idx) => {
      const cy = y + 20 + idx * (cardH + cardGap);
      const ok = leftCount > 0 && seaCoins >= rt.costSeaCoins;
      drawActivityPanel(ctx, 'pier', x, cy, w, cardH, {
        radius: 12,
        variant: 'card',
        borderColor: ok ? '#38bdf8' : t.cardBorder,
        borderWidth: ok ? 1.8 : 1.3,
        shadow: false,
      });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 12.5px ${FONT_STACK}`;
      ctx.fillStyle = t.textDark;
      ctx.fillText(rt.name, x + 12, cy + 23, w - 118);

      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = t.textMuted;
      ctx.fillText(
        `航程 ${rt.durationSec}s · 海币 ${rt.rewardSeaCoins[0]}~${rt.rewardSeaCoins[1]} · 饵+${rt.baitGain}`,
        x + 12,
        cy + 41,
        w - 118
      );
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = '#6d28d9';
      ctx.fillText(`藏品掉率 ${Math.round(rt.relicChance * 100)}%`, x + 12, cy + 57, w - 118);

      const bx = x + w - 96;
      const by = cy + Math.round((cardH - 36) / 2);
      drawActivityActionButton(ctx, bx, by, 86, 36, {
        radius: 9,
        tone: 'amber',
        disabled: !ok,
        lipDepth: 2.2,
      });
      drawOutlinedText(ctx, `${rt.costSeaCoins}币 启航`, bx + 43, by + 18, {
        font: `900 10.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: ok ? '#451a03' : '#1e293b',
        lineWidth: 2.3,
      });
      hits.add(bx - 2, by - 2, 90, 40, () => {
        if (leftCount <= 0) {
          this.showToast('今日远航船期已满（3/3），明日再启航！');
          return;
        }
        if (seaCoins < rt.costSeaCoins) {
          this.showToast(`启航海洋币不足（需 ${rt.costSeaCoins}）`);
          return;
        }
        soundFX.playUpgrade?.() || soundFX.playClick();
        this._emitSparks(77, 50, '#38bdf8', 10);
        this.onUpdateSave((prev) => ({
          ...prev,
          pierSeaCoins: Math.max(0, (prev.pierSeaCoins || 0) - rt.costSeaCoins),
          pierVoyageEndAt: Date.now() + rt.durationSec * 1000,
          pierVoyageRouteId: rt.id,
          dailyShopBought: {
            ...(prev.dailyShopBought || {}),
            pier_voyage: Number((prev.dailyShopBought && prev.dailyShopBought.pier_voyage) || 0) + 1,
          },
        }));
        this.showToast(`商船已驶往「${rt.name}」（${rt.durationSec}秒后回港）`);
      });
    });
  }

  _renderLighthouseModalBody(ctx, x, y, w, h, seaCoins, equipped, hits) {
    const t = getActivityTheme('pier');
    const ownedRelics = this.save.pierRelics || {};

    // 3x2 grid of ornate pearl-marble relic badges
    const cols = 3;
    const gGap = 7;
    const cw = Math.floor((w - gGap * (cols - 1)) / cols);
    const ch = 64;
    PIER_RELICS.slice(0, 6).forEach((r, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const rx = x + col * (cw + gGap);
      const ry = y + row * (ch + gGap);
      const star = ownedRelics[r.id] || 0;
      const isOwned = star > 0;
      const isEq = equipped.includes(r.id);
      const isSel = this.selectedRelicId === r.id;

      drawActivityPanel(ctx, 'pier', rx, ry, cw, ch, {
        radius: 10,
        variant: isSel ? 'soft' : 'card',
        borderColor: isSel ? '#0284c7' : isEq ? '#7c3aed' : t.cardBorder,
        borderWidth: isSel ? 2.2 : isEq ? 1.8 : 1.2,
        shadow: false,
      });
      drawVectorIcon(ctx, isOwned ? 'gem' : 'lock', rx + cw / 2, ry + 21, 18, isOwned ? r.accentColor : '#94a3b8', 2.2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 9.5px ${FONT_STACK}`;
      ctx.fillStyle = isOwned ? t.textDark : '#64748b';
      ctx.fillText(r.name.slice(0, 5), rx + cw / 2, ry + 43, cw - 8);
      ctx.font = `800 8.5px ${FONT_NUM}`;
      ctx.fillStyle = isEq ? '#7c3aed' : isOwned ? '#b45309' : '#94a3b8';
      ctx.fillText(isOwned ? `★${star}${isEq ? ' · 佩戴中' : ''}` : '未获取', rx + cw / 2, ry + 56, cw - 8);

      hits.add(rx, ry, cw, ch, () => {
        soundFX.playClick();
        this.selectedRelicId = r.id;
      });
    });

    // Selected relic detail + action panel
    const selRelic = PIER_RELICS.find((r) => r.id === this.selectedRelicId) || PIER_RELICS[0];
    const star = ownedRelics[selRelic.id] || 0;
    const isEq = equipped.includes(selRelic.id);
    const upgradeCost = 70 + star * 65;
    const detY = y + ch * 2 + gGap * 2 + 6;
    const detH = Math.max(106, h - (detY - y));

    drawActivityPanel(ctx, 'pier', x, detY, w, detH, {
      radius: 13,
      variant: 'card',
      borderColor: star > 0 ? selRelic.accentColor : t.cardBorder,
      borderWidth: 1.8,
      shadow: false,
    });

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 13px ${FONT_STACK}`;
    ctx.fillStyle = t.textDark;
    ctx.fillText(
      star > 0 ? `${selRelic.name} ★${star}` : `${selRelic.name}（未获得）`,
      x + 12,
      detY + 24,
      w - 24
    );
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = t.textMuted;
    ctx.fillText(selRelic.effectDesc(Math.max(1, star)), x + 12, detY + 44, w - 24);

    if (star > 0) {
      const btnY = detY + detH - 46;
      const bw = Math.floor((w - 32) / 2);
      drawActivityActionButton(ctx, x + 12, btnY, bw, 34, {
        radius: 9,
        tone: isEq ? 'amber' : 'emerald',
        lipDepth: 2.2,
      });
      drawOutlinedText(ctx, isEq ? '卸下藏品' : `佩戴 (${equipped.length}/4)`, x + 12 + bw / 2, btnY + 17, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: isEq ? '#451a03' : '#052e16',
        lineWidth: 2.4,
      });
      hits.add(x + 12, btnY, bw, 36, () => {
        soundFX.playClick();
        if (!isEq && equipped.length >= 4) {
          this.showToast('最多佩戴 4 件传家藏品，请先卸下 1 件！');
          return;
        }
        this.onUpdateSave((prev) => {
          const cur = Array.isArray(prev.pierEquippedRelics) ? prev.pierEquippedRelics : [];
          const next = isEq ? cur.filter((id) => id !== selRelic.id) : [...cur, selRelic.id];
          return { ...prev, pierEquippedRelics: next };
        });
        this.showToast(isEq ? `已卸下「${selRelic.name}」` : `已佩戴「${selRelic.name}」`);
      });

      const upOk = star < 5 && seaCoins >= upgradeCost;
      drawActivityActionButton(ctx, x + 20 + bw, btnY, bw, 34, {
        radius: 9,
        tone: star >= 5 ? 'gold' : 'purple',
        disabled: star < 5 && !upOk,
        lipDepth: 2.2,
      });
      drawOutlinedText(ctx, star >= 5 ? '已满星 5★' : `打磨 (${upgradeCost}币)`, x + 20 + bw + bw / 2, btnY + 17, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: star >= 5 ? '#451a03' : upOk ? '#2e1065' : '#1e293b',
        lineWidth: 2.4,
      });
      hits.add(x + 20 + bw, btnY, bw, 36, () => {
        if (star >= 5) return;
        if (seaCoins < upgradeCost) {
          this.showToast(`海洋币不足（需 ${upgradeCost}）`);
          return;
        }
        soundFX.playChestUnlock?.() || soundFX.playClick();
        this._emitSparks(26, 28, selRelic.accentColor, 14);
        this.onUpdateSave((prev) => {
          const nextR = { ...(prev.pierRelics || {}) };
          nextR[selRelic.id] = Math.min(5, (nextR[selRelic.id] || 0) + 1);
          return { ...prev, pierSeaCoins: (prev.pierSeaCoins || 0) - upgradeCost, pierRelics: nextR };
        });
        this.showToast(`「${selRelic.name}」打磨晋升 ★${star + 1}！`);
      });
    } else {
      ctx.font = `800 10px ${FONT_STACK}`;
      ctx.fillStyle = '#0284c7';
      ctx.fillText('可通过「浅滩垂钓」或「远航帆船」随机获取该藏品', x + 12, detY + detH - 22, w - 24);
    }
  }

  _renderVisitors(ctx, ox, oy, mapW, mapH, zoom) {
    this.visitors.forEach((v, idx) => {
      const vx = ox + (v.xPct / 100) * mapW;
      const footY = oy + (v.yPct / 100) * mapH + 14 * zoom;
      const bodySz = 52 * zoom;
      const bob = Math.sin(this.animTime * 4 + idx * 1.3) * 1.6 * zoom;
      const body = getNpcIcon(v.id);
      const head = !body ? getNpcHeadIcon(v.id) : null;

      ctx.fillStyle = 'rgba(12, 39, 59, 0.36)';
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
        ctx.strokeStyle = '#bae6fd';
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
            fill: 'rgba(240, 249, 255, 0.94)',
            stroke: '#0284c7',
            textColor: '#0c4a6e',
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
    ctx.fillStyle = this.fishState ? 'rgba(250, 204, 21, 0.24)' : 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.ellipse(hx, footY, 19 * zoom, 6.2 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.fishState ? '#fde047' : '#7dd3fc';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(12, 39, 59, 0.44)';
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
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = this.fishState ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawOutlinedText(ctx, this.fishState ? '垂钓中' : '我', hx, footY - bodySz - bob - 6, {
      font: `900 10px ${FONT_STACK}`,
      fill: '#fde047',
      stroke: '#0c273b',
      lineWidth: 2.5,
    });
  }

  _renderMapHud(ctx, W, H, safeTop, safeBottom, hits) {
    const seaCoins = this.save.pierSeaCoins || 0;
    const bait = this.save.pierBaitCount || 0;
    const fishLeft = Math.max(0, DAILY_FISH_LIMIT - (this.save.pierDailyFishFreeUsed || 0));
    const equipped = Array.isArray(this.save.pierEquippedRelics) ? this.save.pierEquippedRelics : [];
    const endAt = this.save.pierVoyageEndAt || 0;
    const shipReady = endAt > 0 && Date.now() >= endAt;
    const pierHudSprite = getSprite('activity_hud_pier');
    if (!pierHudSprite) getArt(GAME_IMAGES.activityHudPier);

    const barX = 16;
    const barY = safeTop + 20;
    const barW = W - 32;
    const barH = 56;
    drawActivityHudBanner(ctx, pierHudSprite, 'pier', barX, barY, barW, barH);

    const exitX = barX + 10;
    const exitW = 66;
    drawActivityActionButton(ctx, exitX, barY + 11, exitW, 34, {
      radius: 9,
      tone: 'bronze',
      faceted: true,
      lipDepth: 1.5,
    });
    drawVectorIcon(ctx, 'arrowLeft', exitX + 14, barY + 28, 12, '#fef3c7', 2.4);
    drawOutlinedText(ctx, '回村', exitX + 25, barY + 28, {
      font: `900 11px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1b1006',
      lineWidth: 2.3,
      align: 'left',
    });
    hits.add(exitX, barY + 10, exitW, 36, () => {
      soundFX.playClick();
      if (this.onExitToHomeland) this.onExitToHomeland();
    });

    const hudTextX = exitX + exitW + 8;
    const hudTextW = barX + barW - 10 - hudTextX;
    drawOutlinedText(ctx, '隐秘码头 · 实景海湾', hudTextX, barY + 20, {
      font: `900 12px ${FONT_STACK}`,
      fill: '#fef3c7',
      stroke: '#1b1006',
      lineWidth: 2.4,
      align: 'left',
      maxWidth: hudTextW,
    });
    drawOutlinedText(
      ctx,
      `渔汛${fishLeft}/${DAILY_FISH_LIMIT} · 海币${seaCoins} · 饵${bait} · 佩${equipped.length}/4`,
      hudTextX,
      barY + 38,
      {
        font: `800 10px ${FONT_NUM}`,
        fill: '#fde68a',
        stroke: '#1b1006',
        lineWidth: 2.1,
        align: 'left',
        maxWidth: hudTextW,
      }
    );

    const botY = H - safeBottom - 62;
    const botW = W - 20;
    if (this.fishState) {
      const fs = this.fishState;
      drawActivityPanel(ctx, 'pier', 10, botY - 4, botW, 58, {
        radius: 14,
        variant: 'dark',
        borderWidth: 2.2,
      });

      if (fs.phase === 'reeling') {
        const reelW = botW - 96;
        drawActivityActionButton(ctx, 18, botY + 6, reelW, 40, {
          radius: 10,
          tone: 'emerald',
          faceted: true,
          lipDepth: 2.0,
        });
        drawOutlinedText(ctx, `点击拉竿收线！(${Math.round(fs.progress * 100)}%)`, 18 + reelW / 2, botY + 26, {
          font: `900 12.5px ${FONT_STACK}`,
          fill: '#fef3c7',
          stroke: '#052e16',
          lineWidth: 2.6,
        });
        hits.add(18, botY + 4, reelW, 44, () => {
          fs.pulseHold = 0.24;
          soundFX.playClick();
        });
      } else {
        drawOutlinedText(ctx, '浮漂正在海面晃动，静候鱼儿咬钩…', 22, botY + 25, {
          font: `900 11.5px ${FONT_STACK}`,
          fill: '#fef3c7',
          stroke: '#1b1006',
          lineWidth: 2.2,
          align: 'left',
          maxWidth: botW - 98,
        });
      }

      const cxBtnX = W - 78;
      drawActivityActionButton(ctx, cxBtnX, botY + 6, 60, 40, {
        radius: 10,
        tone: 'rose',
        faceted: true,
        lipDepth: 2.0,
      });
      drawOutlinedText(ctx, '收竿', cxBtnX + 30, botY + 26, {
        font: `900 11.5px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#4c0519',
        lineWidth: 2.5,
      });
      hits.add(cxBtnX, botY + 4, 62, 44, () => {
        soundFX.playClick();
        this.fishState = null;
        this.showToast('已收回鱼竿');
      });
      return;
    }

    drawActivityPanel(ctx, 'pier', 10, botY + 2, botW, 54, {
      radius: 14,
      variant: 'dark',
      borderWidth: 2.2,
    });

    const slotGap = 6;
    const slotW = (botW - 16 - slotGap * 2) / 3;
    LANDMARKS.forEach((lm, li) => {
      const sx = 18 + li * (slotW + slotGap);
      const sy = botY + 10;
      const isAct = this.activeStation === lm.id;
      const tone = lm.id === 'ship' && shipReady ? 'emerald' : isAct ? 'amber' : 'bronze';
      drawActivityActionButton(ctx, sx, sy, slotW, 38, {
        radius: 10,
        tone,
        faceted: true,
        active: isAct || (lm.id === 'ship' && shipReady),
        lipDepth: 1.8,
      });
      drawVectorIcon(ctx, lm.icon, sx + 16, sy + 19, 13, isAct || (lm.id === 'ship' && shipReady) ? '#fef3c7' : '#fde68a', 2.2);
      drawOutlinedText(ctx, lm.id === 'ship' && shipReady ? '商船回港!' : lm.name, sx + 28, sy + 19, {
        font: `900 11px ${FONT_STACK}`,
        fill: '#fef3c7',
        stroke: '#1b1006',
        lineWidth: 2.4,
        align: 'left',
        maxWidth: slotW - 34,
      });

      hits.add(sx, sy, slotW, 40, () => {
        soundFX.playClick();
        this._focusCameraOn(lm.xPct, lm.yPct, 0.88);
        this._walkHeroTo(lm.standXPct, lm.standYPct, () => {
          this.activeStation = lm.id;
        });
      });
    });
  }
}

export { CreekPierScreen };
