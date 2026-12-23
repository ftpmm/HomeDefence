import {
  ALTAR_AFFIX_META,
  ALTAR_COLOR_META,
  ALTAR_FORGE_RECIPES,
  ALTAR_SHAPE_CELLS,
  ALTAR_SLAB_CORNER_UNLOCKS,
  ALTAR_TRIAL_FLOORS,
  GAME_IMAGES,
  canPlaceAltarRune,
  computeAltarMatrixBonuses,
  forgeAltarRune,
  getAltarRuneCells,
  getHeroActiveLoadout,
  getHeroCombatStats,
  isAltarCellUnlocked,
  rollAltarAffix,
} from '../data/gameData';
import { soundFX } from '../utils/sound';
import { spendBattleStamina } from '../utils/staminaSystem';
import { getHeroClassAvatarImage, getImage, preloadAsset } from '../utils/spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  computeModalBox,
  draw3DButton,
  drawCoverImage,
  drawOutlinedText,
  drawVectorIcon,
  getLobbyModalBounds,
  getRarityColors,
  makeLinearGradient,
} from '../utils/canvasUi';

const DAILY_TRIAL_LIMIT = 4;
const DAILY_STAMINA_LIMIT = 2;
const TRIAL_STAMINA_COST = 3;
const TRIAL_GEM_COST = 20;

function randInt(min, max) {
  return min + Math.floor(Math.random() * Math.max(1, max - min + 1));
}

function getSecondaryColors(primary) {
  if (primary === 'red') return ['blue', 'gold'];
  if (primary === 'blue') return ['gold', 'red'];
  return ['red', 'blue'];
}

function getTeamCombatSummary(save) {
  const classId = save.activeHeroClass || 'gun';
  const heroLv = (save.heroCharacterLevels && save.heroCharacterLevels[classId]) || 1;
  const heroBt = (save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[classId]) || 0;
  const loadout = getHeroActiveLoadout(save);
  return getHeroCombatStats(
    classId,
    heroLv,
    heroBt,
    loadout,
    save.heroLevels || {},
    save.weaponBreakthroughs || {},
    save
  );
}

function grantFloorRewards(lobby, floorCfg, isFirstClear, deductQuota, costStamina, costGems = 0) {
  const dustGain =
    randInt(floorCfg.rewardDust[0], floorCfg.rewardDust[1]) +
    (isFirstClear ? floorCfg.firstClearDust : 0);
  const mainShards =
    randInt(floorCfg.rewardShards[0], floorCfg.rewardShards[1]) +
    (isFirstClear ? floorCfg.firstClearShards : 0);
  const secColors = getSecondaryColors(floorCfg.guardianColor);
  const sideColor = secColors[Math.floor(Math.random() * secColors.length)];
  const sideShards = Math.max(2, Math.floor(mainShards * 0.45));
  const rolledCore = Math.random() < floorCfg.coreChance ? 1 : 0;
  const coreGain = rolledCore + (isFirstClear ? floorCfg.firstClearCores : 0);

  lobby.onUpdateSave((prev) => {
    const next = deductQuota && costStamina > 0 ? spendBattleStamina(prev, costStamina) : { ...prev };
    if (deductQuota && costGems > 0) {
      next.gems = Math.max(0, (Number.isFinite(Number(prev.gems)) ? Number(prev.gems) : 0) - costGems);
    }
    const prevShards = prev.altarShards || { red: 0, blue: 0, gold: 0 };
    const nextShards = {
      red: Math.max(0, Math.floor(prevShards.red || 0)),
      blue: Math.max(0, Math.floor(prevShards.blue || 0)),
      gold: Math.max(0, Math.floor(prevShards.gold || 0)),
    };
    nextShards[floorCfg.guardianColor] += mainShards;
    nextShards[sideColor] += sideShards;

    next.altarDust = (prev.altarDust || 0) + dustGain;
    next.altarShards = nextShards;
    next.altarCores = (prev.altarCores || 0) + coreGain;
    next.altarDeepestFloor = Math.max(prev.altarDeepestFloor || 0, floorCfg.floor);
    next.altarSelectedFloor = Math.min(20, Math.max(prev.altarSelectedFloor || 1, floorCfg.floor));
    next.altarPuzzlesCleared = (prev.altarPuzzlesCleared || 0) + 1;
    if (deductQuota) {
      next.altarDailyFreeUsed = (prev.altarDailyFreeUsed || 0) + 1;
    }
    return next;
  });

  return {
    dustGain,
    mainColor: floorCfg.guardianColor,
    mainShards,
    sideColor,
    sideShards,
    coreGain,
  };
}

function createTrialRunState(floorCfg, save) {
  const combat = getTeamCombatSummary(save);
  const matrix = computeAltarMatrixBonuses(
    save.altarRunes || [],
    save.altarPlacements || [],
    save.altarDeepestFloor || 0
  );
  const hasCounterResonance = (matrix.resonanceCounts[floorCfg.guardianColor] || 0) > 0;
  const counterMult = hasCounterResonance ? 1.35 : 1.0;
  const baseDps = Math.max(90, combat.combatPower * 0.42 * (1 + (matrix.bossDmgPct || 0) / 100) * counterMult);
  return {
    floor: floorCfg.floor,
    floorCfg,
    hp: floorCfg.hp,
    maxHp: floorCfg.hp,
    shield: 0,
    maxShield: floorCfg.shieldAmount,
    shieldTriggered: false,
    shieldCycleTimer: 6.8,
    stunTimer: 0,
    timeLeft: 20,
    maxTime: 20,
    baseDps,
    critChance: Math.min(0.65, 0.12 + (matrix.critPct || 0) / 100),
    critMult: 1.65 + (matrix.critDmgBonus || 0),
    shieldMult: 1 + (matrix.shieldDmgPct || 0) / 100,
    hasCounterResonance,
    attackTimer: 0.25,
    sealCharge: 35, // 0..100
    status: 'fighting', // 'fighting' | 'victory' | 'defeat'
    claimed: false,
    bolts: [], // { t, crit }
    floatTexts: [], // { text, color, xOff, yOff, life }
    hitFlash: 0,
    resultSummary: null,
  };
}

export function updateAltarTrial(lobby, dt) {
  const hs = lobby && lobby.homelandState;
  const run = hs && hs.altarTrialRun;
  if (!run || run.status !== 'fighting') return;

  const step = Math.min(0.1, Math.max(0.001, dt || 0.016));
  run.timeLeft = Math.max(0, run.timeLeft - step);
  if (run.hitFlash > 0) run.hitFlash = Math.max(0, run.hitFlash - step);
  if (run.stunTimer > 0) run.stunTimer = Math.max(0, run.stunTimer - step);

  for (let i = run.bolts.length - 1; i >= 0; i--) {
    run.bolts[i].t += step * 3.8;
    if (run.bolts[i].t >= 1) run.bolts.splice(i, 1);
  }
  for (let i = run.floatTexts.length - 1; i >= 0; i--) {
    run.floatTexts[i].life -= step;
    run.floatTexts[i].yOff -= step * 26;
    if (run.floatTexts[i].life <= 0) run.floatTexts.splice(i, 1);
  }

  // Trigger Guardian Ancient Shield at HP threshold & periodic cycle
  const hpPct = run.hp / Math.max(1, run.maxHp);
  if (!run.shieldTriggered && hpPct <= run.floorCfg.shieldTriggerHpPct && run.hp > 0) {
    run.shieldTriggered = true;
    run.shield = run.maxShield;
    run.floatTexts.push({
      text: '守卫张开古代石盾！',
      color: '#fde047',
      xOff: 0,
      yOff: -12,
      life: 1.5,
    });
  } else if (run.stunTimer <= 0 && run.shield <= 0) {
    run.shieldCycleTimer -= step;
    if (run.shieldCycleTimer <= 0) {
      run.shieldCycleTimer = 7.5;
      run.shield = Math.round(run.maxShield * 0.72);
      run.floatTexts.push({
        text: '护盾再生！请点「震石破盾」',
        color: '#fb923c',
        xOff: 0,
        yOff: -12,
        life: 1.4,
      });
    }
  }

  // Hero auto-attacks
  run.attackTimer -= step;
  if (run.attackTimer <= 0) {
    run.attackTimer = 0.42;
    const isCrit = Math.random() < run.critChance;
    let dmg = run.baseDps * 0.42 * (isCrit ? run.critMult : 1);
    run.bolts.push({ t: 0, crit: isCrit });
    run.hitFlash = 0.14;
    run.sealCharge = Math.min(100, run.sealCharge + (isCrit ? 15 : 10));

    if (run.shield > 0) {
      const shDmg = Math.round(dmg * 0.55 * run.shieldMult);
      const absorbed = Math.min(run.shield, shDmg);
      run.shield -= absorbed;
      const overflow = Math.max(0, Math.round((shDmg - absorbed) * 0.8));
      run.hp = Math.max(0, run.hp - overflow);
      run.floatTexts.push({
        text: run.shield <= 0 ? '破盾！' : `盾-${absorbed}`,
        color: run.shield <= 0 ? '#fde047' : '#93c5fd',
        xOff: randInt(-22, 22),
        yOff: randInt(-8, 8),
        life: 0.75,
      });
    } else {
      const realDmg = Math.round(dmg * (run.stunTimer > 0 ? 1.25 : 1));
      run.hp = Math.max(0, run.hp - realDmg);
      run.floatTexts.push({
        text: isCrit ? `暴击-${realDmg}` : `-${realDmg}`,
        color: isCrit ? '#facc15' : '#ffffff',
        xOff: randInt(-26, 26),
        yOff: randInt(-10, 8),
        life: 0.7,
      });
    }
  }

  if (run.hp <= 0) {
    run.status = 'victory';
    if (!run.claimed) {
      run.claimed = true;
      const save = lobby.save;
      const dailyUsed = save.altarDailyFreeUsed || 0;
      const costStamina = dailyUsed < DAILY_STAMINA_LIMIT ? TRIAL_STAMINA_COST : 0;
      const costGems = dailyUsed >= DAILY_STAMINA_LIMIT ? TRIAL_GEM_COST : 0;
      const isFirst = run.floor > (save.altarDeepestFloor || 0);
      const rw = grantFloorRewards(lobby, run.floorCfg, isFirst, true, costStamina, costGems);
      run.resultSummary = { ...rw, isFirst };
      soundFX.playChestUnlock?.() || soundFX.playVictory?.() || soundFX.playClick();
    }
  } else if (run.timeLeft <= 0) {
    run.status = 'defeat';
    if (!run.claimed) {
      run.claimed = true;
      soundFX.playDamage?.() || soundFX.playClick();
      lobby.onUpdateSave((prev) => ({
        ...prev,
        altarDust: (prev.altarDust || 0) + 5,
      }));
    }
  }
}

function drawMiniShape(ctx, shape, rot, cx, cy, cellSize, fill) {
  const cells = getAltarRuneCells({ shape }, 0, 0, rot || 0);
  let maxX = 0;
  let maxY = 0;
  cells.forEach(([x, y]) => {
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  });
  const ox = cx - ((maxX + 1) * cellSize) / 2;
  const oy = cy - ((maxY + 1) * cellSize) / 2;
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(67, 36, 14, 0.85)';
  ctx.lineWidth = 1.1;
  cells.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.roundRect(ox + x * cellSize + 0.5, oy + y * cellSize + 0.5, cellSize - 1.5, cellSize - 1.5, 2.5);
    ctx.fill();
    ctx.stroke();
  });
}

function drawStarRow(ctx, stars, x, y, color = '#f59e0b') {
  const s = Math.max(1, Math.min(5, stars || 1));
  ctx.font = `900 9.5px ${FONT_NUM}`;
  ctx.fillStyle = color;
  ctx.fillText('★'.repeat(s), x, y);
}

function renderRuinsHeader(ctx, bx, by, bw, headH, save, hits, hs, deepestFloor) {
  const bannerImg = getImage(GAME_IMAGES.ruinsBannerArt);
  if (!bannerImg) preloadAsset(GAME_IMAGES.ruinsBannerArt);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, headH, 13);
  ctx.clip();
  if (bannerImg) {
    drawCoverImage(ctx, bannerImg, bx, by, bw, headH, 1.04);
    const scrim = ctx.createLinearGradient(bx, by, bx + bw, by);
    scrim.addColorStop(0, 'rgba(36, 20, 10, 0.90)');
    scrim.addColorStop(0.58, 'rgba(36, 20, 10, 0.52)');
    scrim.addColorStop(1, 'rgba(36, 20, 10, 0.68)');
    ctx.fillStyle = scrim;
    ctx.fillRect(bx, by, bw, headH);
  } else {
    ctx.fillStyle = makeLinearGradient(ctx, bx, by, bx, by + headH, [
      [0, '#4a3219'],
      [1, '#2b1b0c'],
    ]);
    ctx.fillRect(bx, by, bw, headH);
  }
  ctx.restore();

  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, headH, 13);
  ctx.stroke();

  const shards = save.altarShards || { red: 0, blue: 0, gold: 0 };
  const dust = save.altarDust || 0;
  const cores = save.altarCores || 0;
  const dailyUsed = save.altarDailyFreeUsed || 0;
  const dailyLeft = Math.max(0, DAILY_TRIAL_LIMIT - dailyUsed);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 9.5px ${FONT_STACK}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('守护村落古迹 · 试炼集碎 × 铸造升星 × 石板共鸣', bx + 12, by + 20, bw - 56);

  drawOutlinedText(ctx, '古老祭坛 · 符文圣殿', bx + 12, by + 42, {
    font: `900 16.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#291708',
    lineWidth: 3.2,
    align: 'left',
    maxWidth: bw - 56,
  });

  ctx.font = `700 10px ${FONT_NUM}`;
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(
    `最高 ${deepestFloor}/20层 · 尘${dust} · 核${cores} · 碎 红${shards.red || 0}/蓝${shards.blue || 0}/金${shards.gold || 0} · 今日${dailyLeft}/${DAILY_TRIAL_LIMIT}`,
    bx + 12,
    by + 68,
    bw - 24
  );

  const closeX = bx + bw - 34;
  const closeY = by + 8;
  const closePy = draw3DButton(ctx, closeX, closeY, 26, 26, {
    radius: 8,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#3b1e0a',
    borderWidth: 1.8,
    lipColor: '#3b1e0a',
    lipDepth: 2,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', closeX + 13, closePy + 13, 12, '#ffffff', 2.4);
  hits.add(closeX - 4, closeY - 4, 34, 34, () => {
    soundFX.playClick();
    hs.altarTrialRun = null;
    hs.inspectLandmark = null;
  });
}

function renderTrialLiveBattle(ctx, bx, by, bw, contentBottom, hits, lobby, run) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const sanctumImg = getImage(GAME_IMAGES.ruinsSanctumBackdrop);
  const golemImg = getImage(GAME_IMAGES.ruinsGuardianEmblem);
  const heroAvatarImg = getHeroClassAvatarImage(save.activeHeroClass || 'gun');
  if (!sanctumImg) preloadAsset(GAME_IMAGES.ruinsSanctumBackdrop);
  if (!golemImg) preloadAsset(GAME_IMAGES.ruinsGuardianEmblem);

  const stageH = Math.min(225, contentBottom - by - 118);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, stageH, 14);
  ctx.clip();
  if (sanctumImg) {
    drawCoverImage(ctx, sanctumImg, bx, by, bw, stageH, 1.04);
    ctx.fillStyle = 'rgba(24, 16, 8, 0.24)';
    ctx.fillRect(bx, by, bw, stageH);
  } else {
    ctx.fillStyle = '#3b2c1d';
    ctx.fillRect(bx, by, bw, stageH);
  }
  ctx.restore();

  ctx.strokeStyle = '#784820';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, stageH, 14);
  ctx.stroke();

  // Top HUD overlay: floor title + countdown
  ctx.fillStyle = 'rgba(34, 19, 8, 0.84)';
  ctx.beginPath();
  ctx.roundRect(bx + 10, by + 8, bw - 20, 28, 8);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 11px ${FONT_STACK}`;
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(
    `${run.floorCfg.name}${run.hasCounterResonance ? ' · 元素克制+35%' : ''}`,
    bx + 18,
    by + 22,
    bw - 90
  );
  ctx.textAlign = 'right';
  ctx.font = `900 11.5px ${FONT_NUM}`;
  ctx.fillStyle = run.timeLeft <= 5 ? '#fda4af' : '#fde047';
  ctx.fillText(`${run.timeLeft.toFixed(1)}s`, bx + bw - 18, by + 22);

  // Hero unit on left side of courtyard
  const heroCx = bx + 54;
  const heroCy = by + stageH * 0.62;
  ctx.fillStyle = 'rgba(20, 12, 6, 0.42)';
  ctx.beginPath();
  ctx.ellipse(heroCx, heroCy + 28, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (heroAvatarImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(heroCx, heroCy, 26, 0, Math.PI * 2);
    ctx.clip();
    drawCoverImage(ctx, heroAvatarImg, heroCx - 26, heroCy - 26, 52, 52, 1.05);
    ctx.restore();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(heroCx, heroCy, 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Guardian unit on right side of courtyard
  const bossCx = bx + bw - 74;
  const bossCy = by + stageH * 0.56 + (run.stunTimer > 0 ? Math.sin((lobby.animTime || 0) * 32) * 2.5 : 0);
  ctx.fillStyle = 'rgba(20, 12, 6, 0.48)';
  ctx.beginPath();
  ctx.ellipse(bossCx, bossCy + 42, 36, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const colorMeta = ALTAR_COLOR_META[run.floorCfg.guardianColor];
  if (golemImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bossCx - 42, bossCy - 42, 84, 84, 16);
    ctx.clip();
    drawCoverImage(ctx, golemImg, bossCx - 42, bossCy - 42, 84, 84, 1.12);
    if (run.hitFlash > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(bossCx - 42, bossCy - 42, 84, 84);
    }
    ctx.restore();
    ctx.strokeStyle = run.shield > 0 ? '#38bdf8' : colorMeta.color;
    ctx.lineWidth = run.shield > 0 ? 3 : 2.2;
    ctx.beginPath();
    ctx.roundRect(bossCx - 42, bossCy - 42, 84, 84, 16);
    ctx.stroke();
  }
  if (run.shield > 0) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(bossCx, bossCy, 49, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bolts & floating numbers
  run.bolts.forEach((b) => {
    const px = heroCx + 24 + (bossCx - 38 - (heroCx + 24)) * b.t;
    const py = heroCy - Math.sin(b.t * Math.PI) * 18;
    ctx.fillStyle = b.crit ? '#fde047' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(px, py, b.crit ? 5.5 : 4, 0, Math.PI * 2);
    ctx.fill();
  });
  run.floatTexts.forEach((ft) => {
    ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
    drawOutlinedText(ctx, ft.text, bossCx + ft.xOff, bossCy - 48 + ft.yOff, {
      font: `900 11.5px ${FONT_NUM}`,
      fill: ft.color,
      stroke: '#1e1005',
      lineWidth: 2.5,
    });
    ctx.globalAlpha = 1;
  });

  // Guardian HP + Shield Bars below arena
  const barY = by + stageH - 28;
  const barW = bw - 24;
  const hpRatio = Math.max(0, Math.min(1, run.hp / Math.max(1, run.maxHp)));
  ctx.fillStyle = 'rgba(20, 11, 5, 0.85)';
  ctx.beginPath();
  ctx.roundRect(bx + 12, barY, barW, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.roundRect(bx + 14, barY + 2, Math.max(0, (barW - 4) * hpRatio), 14, 5);
  ctx.fill();
  if (run.shield > 0) {
    const shRatio = Math.max(0, Math.min(1, run.shield / Math.max(1, run.maxShield)));
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(bx + 14, barY + 2, Math.max(0, (barW - 4) * shRatio), 5, 3);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 9.5px ${FONT_NUM}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(
    run.shield > 0 ? `HP ${run.hp}/${run.maxHp} · 护盾 ${run.shield}` : `HP ${run.hp}/${run.maxHp}`,
    bx + bw / 2,
    barY + 9
  );

  // Bottom controls or result card
  const ctrlY = by + stageH + 10;
  if (run.status === 'fighting') {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#5c3618';
    ctx.fillText(`圣印充能 ${Math.floor(run.sealCharge)}%（蓄满可释放秘术破防）`, bx + 2, ctrlY + 14);

    // Charge gauge
    ctx.fillStyle = '#e7d5bc';
    ctx.beginPath();
    ctx.roundRect(bx, ctrlY + 20, bw, 10, 5);
    ctx.fill();
    ctx.fillStyle = run.sealCharge >= 60 ? '#f59e0b' : '#84cc16';
    ctx.beginPath();
    ctx.roundRect(bx, ctrlY + 20, bw * (run.sealCharge / 100), 10, 5);
    ctx.fill();

    const skillBtnY = ctrlY + 38;
    const gap = 8;
    const skW = (bw - gap * 2) / 3;
    const skills = [
      {
        id: 'shatter',
        name: '震石破盾',
        cost: 55,
        desc: '碎盾+眩晕2s',
        top: '#38bdf8',
        bot: '#0284c7',
      },
      {
        id: 'overload',
        name: '元素过载',
        cost: 70,
        desc: '3.2倍爆发击',
        top: '#fb923c',
        bot: '#ea580c',
      },
      {
        id: 'haste',
        name: '圣光庇护',
        cost: 60,
        desc: '+2.5s与重击',
        top: '#facc15',
        bot: '#d97706',
      },
    ];
    skills.forEach((sk, si) => {
      const sx = bx + si * (skW + gap);
      const ready = run.sealCharge >= sk.cost;
      const py = draw3DButton(ctx, sx, skillBtnY, skW, 46, {
        radius: 10,
        topColor: ready ? sk.top : '#cbd5e1',
        bottomColor: ready ? sk.bot : '#94a3b8',
        borderColor: '#43240e',
        borderWidth: 1.8,
        lipColor: '#43240e',
        lipDepth: 2,
        gloss: ready,
      });
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = ready ? '#ffffff' : '#475569';
      ctx.fillText(sk.name, sx + skW / 2, py + 19);
      ctx.font = `700 9px ${FONT_NUM}`;
      ctx.fillText(`${sk.desc} (${sk.cost}%)`, sx + skW / 2, py + 34);
      hits.add(sx, skillBtnY, skW, 48, () => {
        if (!ready) {
          lobby.showToast(`圣印充能不足（需 ${sk.cost}%）`);
          return;
        }
        soundFX.playUpgrade?.() || soundFX.playClick();
        run.sealCharge -= sk.cost;
        if (sk.id === 'shatter') {
          const shBreak = Math.round(run.maxShield * 1.35 + run.baseDps * 1.8);
          run.shield = Math.max(0, run.shield - shBreak);
          run.hp = Math.max(0, run.hp - Math.round(run.baseDps * 1.9));
          run.stunTimer = 2.2;
          run.floatTexts.push({ text: '震石碎盾！眩晕！', color: '#38bdf8', xOff: 0, yOff: -16, life: 1.2 });
        } else if (sk.id === 'overload') {
          const burst = Math.round(run.baseDps * 3.4);
          run.hp = Math.max(0, run.hp - burst);
          run.floatTexts.push({ text: `元素过载 -${burst}!`, color: '#fb923c', xOff: 0, yOff: -16, life: 1.2 });
        } else {
          run.timeLeft = Math.min(run.maxTime, run.timeLeft + 2.5);
          const smite = Math.round(run.baseDps * 2.1);
          run.hp = Math.max(0, run.hp - smite);
          run.floatTexts.push({ text: `时空延展 +2.5s`, color: '#fde047', xOff: 0, yOff: -16, life: 1.2 });
        }
      });
    });

    const retreatY = skillBtnY + 54;
    if (retreatY + 26 <= contentBottom) {
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#785028';
      ctx.textAlign = 'center';
      ctx.fillText('撤退（不消耗今日挑战次数）', bx + bw / 2, retreatY + 14);
      hits.add(bx + bw / 2 - 90, retreatY, 180, 24, () => {
        soundFX.playClick();
        hs.altarTrialRun = null;
      });
    }
  } else {
    const isWin = run.status === 'victory';
    ctx.fillStyle = isWin ? '#fef3c7' : '#fee2e2';
    ctx.strokeStyle = isWin ? '#d97706' : '#dc2626';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, ctrlY, bw, 68, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 13.5px ${FONT_STACK}`;
    ctx.fillStyle = isWin ? '#92400e' : '#991b1b';
    ctx.fillText(
      isWin ? `试炼通关！${run.resultSummary?.isFirst ? '（首通双倍奖励！）' : ''}` : '时间耗尽 · 守卫未破防（未扣除今日次数）',
      bx + bw / 2,
      ctrlY + 24
    );

    ctx.font = `700 10.5px ${FONT_NUM}`;
    ctx.fillStyle = '#5c3618';
    if (isWin && run.resultSummary) {
      const rs = run.resultSummary;
      ctx.fillText(
        `获得：${ALTAR_COLOR_META[rs.mainColor].name.slice(0, 2)}碎×${rs.mainShards} · ${ALTAR_COLOR_META[rs.sideColor].name.slice(0, 2)}碎×${rs.sideShards} · 粉尘+${rs.dustGain}${rs.coreGain > 0 ? ` · 古石+${rs.coreGain}` : ''}`,
        bx + bw / 2,
        ctrlY + 48,
        bw - 16
      );
    } else {
      ctx.fillText(
        `安慰获得 +5 粉尘 · 建议升级「${ALTAR_COLOR_META[run.floorCfg.guardianColor].name}」连线再战！`,
        bx + bw / 2,
        ctrlY + 48,
        bw - 16
      );
    }

    const backY = ctrlY + 76;
    const backPy = draw3DButton(ctx, bx + 16, backY, bw - 32, 36, {
      radius: 10,
      topColor: isWin ? '#22c55e' : '#f59e0b',
      bottomColor: isWin ? '#15803d' : '#b45309',
      borderColor: '#43240e',
      borderWidth: 1.8,
      lipColor: '#43240e',
      lipDepth: 2,
      gloss: true,
    });
    drawOutlinedText(ctx, isWin ? '收下战利品并返回' : '返回调整符文阵容', bx + bw / 2, backPy + 20, {
      font: `800 12px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#3b1e0a',
      lineWidth: 2.5,
    });
    hits.add(bx + 16, backY, bw - 32, 38, () => {
      soundFX.playClick();
      hs.altarTrialRun = null;
    });
  }
}

function renderTrialSelectTab(ctx, bx, by, bw, contentBottom, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  if (!hs.altarTrialScroll) hs.altarTrialScroll = { offset: 0, maxScroll: 0 };

  if (hs.altarTrialRun) {
    renderTrialLiveBattle(ctx, bx, by, bw, contentBottom, hits, lobby, hs.altarTrialRun);
    return;
  }

  const deepest = save.altarDeepestFloor || 0;
  const selFloorNum = Math.max(1, Math.min(20, save.altarSelectedFloor || Math.min(20, deepest + 1)));
  const floorCfg = ALTAR_TRIAL_FLOORS[selFloorNum - 1] || ALTAR_TRIAL_FLOORS[0];
  const combat = getTeamCombatSummary(save);
  const dailyUsed = save.altarDailyFreeUsed || 0;
  const dailyLeft = Math.max(0, DAILY_TRIAL_LIMIT - dailyUsed);
  const costStamina = dailyUsed < DAILY_STAMINA_LIMIT ? TRIAL_STAMINA_COST : 0;
  const costGems = dailyUsed >= DAILY_STAMINA_LIMIT ? TRIAL_GEM_COST : 0;
  const isFloorUnlocked = selFloorNum <= deepest + 1;
  const isFloorCleared = selFloorNum <= deepest;

  const golemImg = getImage(GAME_IMAGES.ruinsGuardianEmblem);
  if (!golemImg) preloadAsset(GAME_IMAGES.ruinsGuardianEmblem);

  // Selected Guardian Hero Card
  const cardH = 122;
  ctx.fillStyle = '#fef6e4';
  ctx.strokeStyle = '#c49a6c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, cardH, 12);
  ctx.fill();
  ctx.stroke();

  if (golemImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx + 10, by + 10, 74, 74, 11);
    ctx.clip();
    drawCoverImage(ctx, golemImg, bx + 10, by + 10, 74, 74, 1.08);
    ctx.restore();
    ctx.strokeStyle = ALTAR_COLOR_META[floorCfg.guardianColor].color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx + 10, by + 10, 74, 74, 11);
    ctx.stroke();
  }

  const infoX = bx + 94;
  const infoW = bw - 104;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 13px ${FONT_STACK}`;
  ctx.fillStyle = '#43240e';
  ctx.fillText(floorCfg.name, infoX, by + 23, infoW);

  ctx.font = `700 10px ${FONT_STACK}`;
  ctx.fillStyle = '#785028';
  ctx.fillText(floorCfg.weaknessDesc, infoX, by + 40, infoW);

  ctx.font = `800 10px ${FONT_NUM}`;
  ctx.fillStyle = combat.combatPower >= floorCfg.recommendedPower ? '#15803d' : '#b45309';
  ctx.fillText(
    `推荐战力 ${floorCfg.recommendedPower}（当前 ${combat.combatPower}）`,
    infoX,
    by + 57,
    infoW
  );

  ctx.font = `700 9.5px ${FONT_NUM}`;
  ctx.fillStyle = '#5c3618';
  ctx.fillText(
    `掉落：${ALTAR_COLOR_META[floorCfg.guardianColor].name.slice(0, 2)}碎片 ${floorCfg.rewardShards[0]}~${floorCfg.rewardShards[1]} · 粉尘 ${floorCfg.rewardDust[0]}~${floorCfg.rewardDust[1]} · 古石 ${Math.round(floorCfg.coreChance * 100)}%`,
    infoX,
    by + 74,
    infoW
  );

  // Action buttons inside card bottom
  const btnY = by + 86;
  const btnH = 29;
  const canSweep = isFloorCleared && dailyLeft > 0;
  const canFight = isFloorUnlocked && dailyLeft > 0;

  if (isFloorCleared) {
    const halfW = (bw - 26) / 2;
    const swPy = draw3DButton(ctx, bx + 10, btnY, halfW, btnH, {
      radius: 8,
      topColor: canSweep ? '#38bdf8' : '#cbd5e1',
      bottomColor: canSweep ? '#0284c7' : '#94a3b8',
      borderColor: '#3b1e0a',
      borderWidth: 1.5,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: canSweep,
    });
    ctx.textAlign = 'center';
    ctx.font = `800 10.5px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      !dailyLeft
        ? '今日已满'
        : costGems > 0
          ? `扫荡 (${costGems}钻)`
          : `扫荡 (${costStamina}体)`,
      bx + 10 + halfW / 2,
      swPy + 18
    );
    hits.add(bx + 10, btnY, halfW, btnH + 2, () => {
      if (!canSweep) {
        lobby.showToast('今日试炼次数已用完，明日刷新！');
        return;
      }
      if (costStamina > 0 && (save.stamina || 0) < costStamina) {
        lobby.showToast(`第 ${dailyUsed + 1} 次扫荡需要 ${costStamina} 点体力！`);
        return;
      }
      if (costGems > 0 && (save.gems || 0) < costGems) {
        lobby.showToast(`第 ${dailyUsed + 1} 次扫荡需要 ${costGems} 钻石！`);
        return;
      }
      soundFX.playChestUnlock?.() || soundFX.playClick();
      const rw = grantFloorRewards(lobby, floorCfg, false, true, costStamina, costGems);
      lobby.showToast(
        `扫荡第${floorCfg.floor}层：碎+${rw.mainShards + rw.sideShards} · 粉尘+${rw.dustGain}${rw.coreGain > 0 ? ` · 古石+${rw.coreGain}` : ''}`
      );
    });

    const fgX = bx + 16 + halfW;
    const fgPy = draw3DButton(ctx, fgX, btnY, halfW, btnH, {
      radius: 8,
      topColor: canFight ? '#f59e0b' : '#cbd5e1',
      bottomColor: canFight ? '#b45309' : '#94a3b8',
      borderColor: '#3b1e0a',
      borderWidth: 1.5,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: canFight,
    });
    ctx.fillStyle = '#ffffff';
    ctx.fillText('重温守卫战', fgX + halfW / 2, fgPy + 18);
    hits.add(fgX, btnY, halfW, btnH + 2, () => {
      if (!canFight) {
        lobby.showToast('今日试炼次数已用完');
        return;
      }
      if (costStamina > 0 && (save.stamina || 0) < costStamina) {
        lobby.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costStamina} 点体力！`);
        return;
      }
      if (costGems > 0 && (save.gems || 0) < costGems) {
        lobby.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costGems} 钻石！`);
        return;
      }
      soundFX.playClick();
      hs.altarTrialRun = createTrialRunState(floorCfg, save);
    });
  } else {
    const chPy = draw3DButton(ctx, bx + 10, btnY, bw - 20, btnH, {
      radius: 8,
      topColor: canFight ? '#22c55e' : '#cbd5e1',
      bottomColor: canFight ? '#15803d' : '#94a3b8',
      borderColor: '#3b1e0a',
      borderWidth: 1.5,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: canFight,
    });
    ctx.textAlign = 'center';
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      !isFloorUnlocked
        ? `请先通关第 ${selFloorNum - 1} 层解锁`
        : !dailyLeft
          ? `今日试炼已满 (${dailyUsed}/${DAILY_TRIAL_LIMIT})`
          : costGems > 0
            ? `消耗 ${costGems} 钻石挑战守卫（余 ${dailyLeft}/${DAILY_TRIAL_LIMIT}）`
            : `消耗 ${costStamina} 体力挑战守卫（余 ${dailyLeft}/${DAILY_TRIAL_LIMIT}）`,
      bx + bw / 2,
      chPy + 18
    );
    hits.add(bx + 10, btnY, bw - 20, btnH + 2, () => {
      if (!isFloorUnlocked) {
        lobby.showToast(`请先征服第 ${selFloorNum - 1} 层守卫`);
        return;
      }
      if (!dailyLeft) {
        lobby.showToast('今日祭坛试炼次数已用尽，明日刷新！');
        return;
      }
      if (costStamina > 0 && (save.stamina || 0) < costStamina) {
        lobby.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costStamina} 点体力！`);
        return;
      }
      if (costGems > 0 && (save.gems || 0) < costGems) {
        lobby.showToast(`第 ${dailyUsed + 1} 次试炼需要 ${costGems} 钻石！`);
        return;
      }
      soundFX.playClick();
      hs.altarTrialRun = createTrialRunState(floorCfg, save);
    });
  }

  // Floor Grid List (1..20)
  const listTitleY = by + cardH + 14;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 11px ${FONT_STACK}`;
  ctx.fillStyle = '#5c3618';
  ctx.fillText('选择遗迹层数（通关每 3 层必得星刻古石，2/5/9/14 层解锁石板灵脉）', bx + 2, listTitleY, bw - 4);

  const listY = listTitleY + 8;
  const listH = Math.max(80, contentBottom - listY);
  const cols = 4;
  const gap = 6;
  const tileW = (bw - gap * (cols - 1)) / cols;
  const tileH = 44;
  const totalRows = Math.ceil(ALTAR_TRIAL_FLOORS.length / cols);
  hs.altarTrialScroll.maxScroll = Math.max(0, totalRows * (tileH + gap) - listH);
  hs.altarTrialScroll.offset = Math.min(hs.altarTrialScroll.offset, hs.altarTrialScroll.maxScroll);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, listY, bw, listH, 10);
  ctx.clip();

  ALTAR_TRIAL_FLOORS.forEach((fl, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const tx = bx + col * (tileW + gap);
    const ty = listY + row * (tileH + gap) - hs.altarTrialScroll.offset;
    if (ty + tileH < listY || ty > listY + listH) return;

    const unlocked = fl.floor <= deepest + 1;
    const cleared = fl.floor <= deepest;
    const isSel = fl.floor === selFloorNum;

    ctx.fillStyle = isSel
      ? '#fde68a'
      : cleared
        ? '#ecfdf5'
        : unlocked
          ? '#fffbeb'
          : '#e7e0d6';
    ctx.strokeStyle = isSel
      ? '#d97706'
      : cleared
        ? '#16a34a'
        : unlocked
          ? '#d6b488'
          : '#a89f91';
    ctx.lineWidth = isSel ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tileW, tileH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 11.5px ${FONT_NUM}`;
    ctx.fillStyle = unlocked ? '#43240e' : '#78716c';
    ctx.fillText(`${fl.floor}F`, tx + tileW / 2, ty + 18);

    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillStyle = cleared ? '#15803d' : unlocked ? '#92400e' : '#78716c';
    ctx.fillText(cleared ? '已通' : unlocked ? '可战' : '未开', tx + tileW / 2, ty + 34);

    // Guardian element dot
    ctx.fillStyle = ALTAR_COLOR_META[fl.guardianColor].color;
    ctx.beginPath();
    ctx.arc(tx + tileW - 9, ty + 9, 3.5, 0, Math.PI * 2);
    ctx.fill();

    hits.add(tx, Math.max(listY, ty), tileW, Math.min(tileH, listY + listH - ty), () => {
      soundFX.playClick();
      lobby.onUpdateSave((prev) => ({
        ...prev,
        altarSelectedFloor: fl.floor,
      }));
    });
  });
  ctx.restore();
  hits.addScroll(bx, listY, bw, listH, hs.altarTrialScroll, hs.altarTrialScroll.maxScroll);
}

function renderForgeTab(ctx, bx, by, bw, contentBottom, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const forgeImg = getImage(GAME_IMAGES.ruinsForgePedestal);
  if (!forgeImg) preloadAsset(GAME_IMAGES.ruinsForgePedestal);

  const selColor = hs.altarForgeColor || 'red';
  const shards = save.altarShards || { red: 0, blue: 0, gold: 0 };
  const dust = save.altarDust || 0;
  const cores = save.altarCores || 0;
  const curShardAmt = shards[selColor] || 0;
  const runes = Array.isArray(save.altarRunes) ? save.altarRunes : [];
  const placements = Array.isArray(save.altarPlacements) ? save.altarPlacements : [];

  // Top Forge Showcase Card
  const topH = 92;
  ctx.fillStyle = '#fef6e4';
  ctx.strokeStyle = '#c49a6c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, topH, 12);
  ctx.fill();
  ctx.stroke();

  if (forgeImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx + 8, by + 8, 76, 76, 10);
    ctx.clip();
    drawCoverImage(ctx, forgeImg, bx + 8, by + 8, 76, 76, 1.06);
    ctx.restore();
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx + 8, by + 8, 76, 76, 10);
    ctx.stroke();
  }

  const rx = bx + 94;
  const rw = bw - 102;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 12px ${FONT_STACK}`;
  ctx.fillStyle = '#43240e';
  ctx.fillText('圣殿符文铸造炉 · 选择目标元素', rx, by + 20, rw);

  ctx.font = `700 9.5px ${FONT_NUM}`;
  ctx.fillStyle = '#785028';
  ctx.fillText(`粉尘 ${dust}  ·  星刻古石 ${cores}  ·  对应碎片 ${curShardAmt}`, rx, by + 37, rw);

  const colorList = ['red', 'blue', 'gold'];
  const cW = (rw - 12) / 3;
  colorList.forEach((cid, ci) => {
    const cx = rx + ci * (cW + 6);
    const cy = by + 48;
    const isAct = selColor === cid;
    const meta = ALTAR_COLOR_META[cid];
    ctx.fillStyle = isAct ? '#43240e' : '#f3e5cb';
    ctx.strokeStyle = isAct ? meta.color : '#c49a6c';
    ctx.lineWidth = isAct ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cW, 32, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.arc(cx + 12, cy + 16, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = isAct ? '#fef3c7' : '#5c3618';
    ctx.fillText(`${meta.name.slice(0, 2)} ${shards[cid] || 0}`, cx + 21, cy + 20, cW - 24);
    hits.add(cx, cy, cW, 32, () => {
      soundFX.playClick();
      hs.altarForgeColor = cid;
    });
  });

  // 3 Forge Recipe Cards
  let ry = by + topH + 8;
  ALTAR_FORGE_RECIPES.forEach((rec) => {
    const cardH = 52;
    const canForge =
      curShardAmt >= rec.shardCost && dust >= rec.dustCost && cores >= rec.coreCost;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = canForge ? ALTAR_COLOR_META[selColor].color : '#d6c1a5';
    ctx.lineWidth = canForge ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, ry, bw, cardH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 11.5px ${FONT_STACK}`;
    ctx.fillStyle = '#43240e';
    ctx.fillText(`${rec.name}（${rec.rarityDesc}）`, bx + 10, ry + 18, bw - 108);

    ctx.font = `700 9.5px ${FONT_NUM}`;
    ctx.fillStyle = '#785028';
    ctx.fillText(
      `消耗：碎${rec.shardCost} · 粉尘${rec.dustCost}${rec.coreCost > 0 ? ` · 古石${rec.coreCost}` : ''}`,
      bx + 10,
      ry + 36,
      bw - 108
    );

    const fBtnX = bx + bw - 88;
    const fBtnY = ry + 10;
    const fPy = draw3DButton(ctx, fBtnX, fBtnY, 78, 32, {
      radius: 8,
      topColor: canForge ? '#f59e0b' : '#cbd5e1',
      bottomColor: canForge ? '#b45309' : '#94a3b8',
      borderColor: '#3b1e0a',
      borderWidth: 1.5,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: canForge,
    });
    ctx.textAlign = 'center';
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('锻造', fBtnX + 39, fPy + 20);
    hits.add(fBtnX, fBtnY, 78, 34, () => {
      if (!canForge) {
        lobby.showToast(
          `材料不足：需 ${ALTAR_COLOR_META[selColor].name.slice(0, 2)}碎${rec.shardCost}、尘${rec.dustCost}${rec.coreCost ? `、古石${rec.coreCost}` : ''}`
        );
        return;
      }
      soundFX.playChestUnlock?.() || soundFX.playClick();
      const newRune = forgeAltarRune(selColor, rec.tier);
      lobby.onUpdateSave((prev) => {
        const prevS = prev.altarShards || { red: 0, blue: 0, gold: 0 };
        return {
          ...prev,
          altarDust: Math.max(0, (prev.altarDust || 0) - rec.dustCost),
          altarCores: Math.max(0, (prev.altarCores || 0) - rec.coreCost),
          altarShards: {
            ...prevS,
            [selColor]: Math.max(0, (prevS[selColor] || 0) - rec.shardCost),
          },
          altarRunes: [...(prev.altarRunes || []), newRune],
        };
      });
      hs.altarSelectedRuneId = newRune.id;
      lobby.showToast(`锻造成功！「${newRune.name}」已入匣！`);
    });
    ry += cardH + 6;
  });

  // Bottom Rune Refinement Workshop (Upgrade / Ascend Star / Reforge Affix)
  const refH = Math.max(92, contentBottom - ry);
  ctx.fillStyle = '#fef6e4';
  ctx.strokeStyle = '#c49a6c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, ry, bw, refH, 12);
  ctx.fill();
  ctx.stroke();

  const selectedRune =
    runes.find((r) => r.id === hs.altarSelectedRuneId) || runes[0] || null;
  if (!selectedRune) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 11.5px ${FONT_STACK}`;
    ctx.fillStyle = '#785028';
    ctx.fillText('先完成守卫试炼攒碎片，铸造你的第一枚古代符文！', bx + bw / 2, ry + refH / 2);
    return;
  }

  const rar = getRarityColors(selectedRune.rarity);
  const lv = Math.max(1, selectedRune.level || 1);
  const stars = Math.max(1, selectedRune.stars || 1);
  const affixText =
    selectedRune.affixType && selectedRune.affixValue && ALTAR_AFFIX_META[selectedRune.affixType]
      ? ALTAR_AFFIX_META[selectedRune.affixType].format(
          Math.round(selectedRune.affixValue * (1 + Math.max(0, stars - 1) * 0.25))
        )
      : '尚无副词条（洗炼可激活）';

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 11.5px ${FONT_STACK}`;
  ctx.fillStyle = rar.badge || '#92400e';
  ctx.fillText(`淬炼选中：${selectedRune.name} · L${lv}/8`, bx + 12, ry + 20, bw - 90);
  drawStarRow(ctx, stars, bx + bw - 68, ry + 20);

  ctx.font = `700 9.5px ${FONT_NUM}`;
  ctx.fillStyle = '#5c3618';
  ctx.fillText(`词条：${affixText}`, bx + 12, ry + 36, bw - 24);

  // Switch selected rune quickly
  if (runes.length > 1) {
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = '#b45309';
    ctx.textAlign = 'right';
    ctx.fillText('切换下一枚 ▸', bx + bw - 12, ry + 36);
    hits.add(bx + bw - 88, ry + 22, 80, 20, () => {
      soundFX.playClick();
      const idx = runes.findIndex((r) => r.id === selectedRune.id);
      hs.altarSelectedRuneId = runes[(idx + 1) % runes.length].id;
    });
  }

  // 3 Refinement Actions: 升级 | 同源升星 | 词条洗炼
  const upCost = 18 * lv;
  const dupeFodder = runes.find(
    (r) =>
      r.id !== selectedRune.id &&
      r.color === selectedRune.color &&
      !placements.some((p) => p.runeId === r.id)
  );
  const starDustCost = 25 * stars;
  const starCoreCost = stars >= 3 ? 2 : 1;
  const canStarUp = stars < 5 && dust >= starDustCost && (Boolean(dupeFodder) || cores >= starCoreCost);
  const reforgeShardCost = 8;
  const reforgeDustCost = 20;
  const runeColorShards = shards[selectedRune.color] || 0;
  const canReforge = runeColorShards >= reforgeShardCost && dust >= reforgeDustCost;

  const actY = ry + refH - 42;
  const actGap = 6;
  const actW = (bw - 20 - actGap * 2) / 3;
  const actions = [
    {
      label: lv >= 8 ? '已满级' : `升级(${upCost}尘)`,
      ok: lv < 8 && dust >= upCost,
      top: '#a855f7',
      bot: '#7e22ce',
      onClick: () => {
        if (lv >= 8) return;
        if (dust < upCost) {
          lobby.showToast(`粉尘不足（需 ${upCost}）`);
          return;
        }
        soundFX.playUpgrade?.() || soundFX.playClick();
        lobby.onUpdateSave((prev) => ({
          ...prev,
          altarDust: (prev.altarDust || 0) - upCost,
          altarRunes: (prev.altarRunes || []).map((r) =>
            r.id === selectedRune.id ? { ...r, level: Math.min(8, (r.level || 1) + 1) } : r
          ),
        }));
      },
    },
    {
      label:
        stars >= 5
          ? '满星5★'
          : dupeFodder
            ? `升星(耗同色+${starDustCost}尘)`
            : `升星(${starCoreCost}核+${starDustCost}尘)`,
      ok: canStarUp,
      top: '#f59e0b',
      bot: '#b45309',
      onClick: () => {
        if (stars >= 5) return;
        if (!canStarUp) {
          lobby.showToast(
            `升星需：闲置同色符文或${starCoreCost}颗古石 + ${starDustCost}粉尘`
          );
          return;
        }
        soundFX.playChestUnlock?.() || soundFX.playClick();
        lobby.onUpdateSave((prev) => ({
          ...prev,
          altarDust: Math.max(0, (prev.altarDust || 0) - starDustCost),
          altarCores: dupeFodder ? prev.altarCores || 0 : Math.max(0, (prev.altarCores || 0) - starCoreCost),
          altarRunes: (prev.altarRunes || [])
            .filter((r) => !dupeFodder || r.id !== dupeFodder.id)
            .map((r) =>
              r.id === selectedRune.id ? { ...r, stars: Math.min(5, (r.stars || 1) + 1) } : r
            ),
        }));
        lobby.showToast(`「${selectedRune.name}」晋升至 ${stars + 1}★！`);
      },
    },
    {
      label: `洗炼(${reforgeShardCost}碎+${reforgeDustCost}尘)`,
      ok: canReforge,
      top: '#14b8a6',
      bot: '#0f766e',
      onClick: () => {
        if (!canReforge) {
          lobby.showToast(
            `洗炼需 ${ALTAR_COLOR_META[selectedRune.color].name.slice(0, 2)}碎${reforgeShardCost} + 粉尘${reforgeDustCost}`
          );
          return;
        }
        soundFX.playUpgrade?.() || soundFX.playClick();
        const nextAffix = rollAltarAffix(selectedRune.rarity);
        lobby.onUpdateSave((prev) => {
          const prevS = prev.altarShards || { red: 0, blue: 0, gold: 0 };
          return {
            ...prev,
            altarDust: Math.max(0, (prev.altarDust || 0) - reforgeDustCost),
            altarShards: {
              ...prevS,
              [selectedRune.color]: Math.max(0, (prevS[selectedRune.color] || 0) - reforgeShardCost),
            },
            altarRunes: (prev.altarRunes || []).map((r) =>
              r.id === selectedRune.id ? { ...r, ...nextAffix } : r
            ),
          };
        });
        lobby.showToast(`新词条：${ALTAR_AFFIX_META[nextAffix.affixType].format(nextAffix.affixValue)}`);
      },
    },
  ];
  actions.forEach((ac, ai) => {
    const ax = bx + 10 + ai * (actW + actGap);
    const apy = draw3DButton(ctx, ax, actY, actW, 32, {
      radius: 8,
      topColor: ac.ok ? ac.top : '#cbd5e1',
      bottomColor: ac.ok ? ac.bot : '#94a3b8',
      borderColor: '#3b1e0a',
      borderWidth: 1.4,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: ac.ok,
    });
    ctx.textAlign = 'center';
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(ac.label, ax + actW / 2, apy + 19, actW - 6);
    hits.add(ax, actY, actW, 34, ac.onClick);
  });
}

function renderMatrixTab(ctx, bx, by, bw, contentBottom, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  if (!hs.altarBagScroll) hs.altarBagScroll = { offset: 0, maxScroll: 0 };

  const slabImg = getImage(GAME_IMAGES.ruinsSlabBoard);
  if (!slabImg) preloadAsset(GAME_IMAGES.ruinsSlabBoard);

  const dust = save.altarDust || 0;
  const deepest = save.altarDeepestFloor || 0;
  const runes = Array.isArray(save.altarRunes) ? save.altarRunes : [];
  const placements = Array.isArray(save.altarPlacements) ? save.altarPlacements : [];
  const matrixStats = computeAltarMatrixBonuses(runes, placements, deepest);

  // Summary bar
  ctx.fillStyle = '#fef6e4';
  ctx.strokeStyle = '#c49a6c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 36, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = `800 10px ${FONT_NUM}`;
  ctx.fillStyle = '#43240e';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(
    `加成：伤+${matrixStats.dmgPct}% · 破盾+${matrixStats.shieldDmgPct}% · 穿透+${matrixStats.pierce} · 血+${matrixStats.maxHp}`,
    bx + 10,
    by + 15,
    bw - 20
  );
  ctx.font = `700 9.5px ${FONT_STACK}`;
  ctx.fillStyle = '#785028';
  ctx.fillText(
    `3+同色共鸣：炽炎×${matrixStats.resonanceCounts.red}  寒霜×${matrixStats.resonanceCounts.blue}  圣雷×${matrixStats.resonanceCounts.gold}${matrixStats.veinBonusCount > 0 ? ` · 灵脉增幅×${matrixStats.veinBonusCount}` : ''}`,
    bx + 10,
    by + 30,
    bw - 20
  );
  by += 42;

  // 4x4 Interactive Carved Stone Slab
  const boardPad = 10;
  const cellSz = 36;
  const gridGap = 4;
  const innerW = cellSz * 4 + gridGap * 3;
  const boardW = innerW + boardPad * 2;
  const boardX = bx + 2;
  const boardY = by;
  const gridX = boardX + boardPad;
  const gridY = boardY + boardPad;

  if (slabImg) {
    const iw = slabImg.naturalWidth || slabImg.width || 512;
    const ih = slabImg.naturalHeight || slabImg.height || 512;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(boardX, boardY, boardW, boardW, 12);
    ctx.clip();
    ctx.drawImage(
      slabImg,
      iw * 0.085,
      ih * 0.085,
      iw * 0.83,
      ih * 0.83,
      boardX,
      boardY,
      boardW,
      boardW
    );
    ctx.restore();
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boardX, boardY, boardW, boardW, 12);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#d6c1a5';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boardX, boardY, boardW, boardW, 12);
    ctx.fill();
    ctx.stroke();
  }

  const selectedRune = runes.find((r) => r.id === hs.altarSelectedRuneId) || null;
  const selectedPlacement = selectedRune
    ? placements.find((p) => p.runeId === selectedRune.id) || null
    : null;
  const pendingRot = hs.altarRotatePending || 0;

  const cellOwner = {};
  placements.forEach((p) => {
    const r = runes.find((it) => it.id === p.runeId);
    if (!r) return;
    getAltarRuneCells(r, p.x, p.y, p.rot || 0).forEach(([cx, cy]) => {
      if (cx >= 0 && cx < 4 && cy >= 0 && cy < 4) cellOwner[`${cx},${cy}`] = r;
    });
  });

  for (let ry = 0; ry < 4; ry++) {
    for (let rx = 0; rx < 4; rx++) {
      const cx = gridX + rx * (cellSz + gridGap);
      const cy = gridY + ry * (cellSz + gridGap);
      const owner = cellOwner[`${rx},${ry}`];
      const vein = ALTAR_SLAB_CORNER_UNLOCKS[`${rx},${ry}`];
      const unlocked = isAltarCellUnlocked(rx, ry, deepest);
      const canFitSelected =
        selectedRune &&
        !selectedPlacement &&
        canPlaceAltarRune(runes, placements, selectedRune.id, rx, ry, pendingRot, deepest);

      if (owner) {
        const meta = ALTAR_COLOR_META[owner.color];
        ctx.fillStyle = meta.color;
        ctx.strokeStyle = owner.id === hs.altarSelectedRuneId ? '#ffffff' : '#3b1e0a';
        ctx.lineWidth = owner.id === hs.altarSelectedRuneId ? 2.4 : 1.5;
      } else if (!unlocked) {
        ctx.fillStyle = 'rgba(41, 28, 16, 0.72)';
        ctx.strokeStyle = '#785028';
        ctx.lineWidth = 1.2;
      } else {
        ctx.fillStyle = canFitSelected
          ? 'rgba(250, 204, 21, 0.34)'
          : vein
            ? 'rgba(132, 204, 22, 0.22)'
            : 'rgba(255, 248, 234, 0.28)';
        ctx.strokeStyle = canFitSelected ? '#f59e0b' : vein ? '#65a30d' : 'rgba(92, 54, 24, 0.45)';
        ctx.lineWidth = canFitSelected ? 2 : 1.2;
      }
      ctx.beginPath();
      ctx.roundRect(cx, cy, cellSz, cellSz, 7);
      ctx.fill();
      ctx.stroke();

      if (owner) {
        ctx.font = `900 9.5px ${FONT_NUM}`;
        ctx.fillStyle = '#1c1008';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`L${owner.level || 1}`, cx + cellSz / 2, cy + cellSz / 2 - 4);
        ctx.font = `800 7.5px ${FONT_NUM}`;
        ctx.fillStyle = '#fef3c7';
        ctx.fillText(`${owner.stars || 1}★`, cx + cellSz / 2, cy + cellSz / 2 + 8);
      } else if (!unlocked && vein) {
        drawVectorIcon(ctx, 'lock', cx + cellSz / 2, cy + cellSz / 2 - 4, 11, '#fde68a', 1.8);
        ctx.font = `800 8px ${FONT_NUM}`;
        ctx.fillStyle = '#fef3c7';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${vein.reqFloor}F`, cx + cellSz / 2, cy + cellSz / 2 + 10);
      } else if (vein) {
        ctx.font = `800 8px ${FONT_STACK}`;
        ctx.fillStyle = '#365314';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+20%', cx + cellSz / 2, cy + cellSz / 2);
      }

      hits.add(cx, cy, cellSz, cellSz, () => {
        soundFX.playClick();
        if (owner) {
          hs.altarSelectedRuneId = owner.id;
          const nextPlace = placements.filter((p) => p.runeId !== owner.id);
          lobby.onUpdateSave((prev) => ({
            ...prev,
            altarPlacements: nextPlace,
          }));
          lobby.showToast(`已卸下「${owner.name}」`);
          return;
        }
        if (!unlocked && vein) {
          lobby.showToast(`需通关遗迹试炼第 ${vein.reqFloor} 层解锁「${vein.name}」`);
          return;
        }
        if (selectedRune && !selectedPlacement) {
          if (!canPlaceAltarRune(runes, placements, selectedRune.id, rx, ry, pendingRot, deepest)) {
            lobby.showToast('空间不足或与已有符文重叠，可点右侧「旋转」调整方向');
            return;
          }
          const nextPlace = [
            ...placements,
            { runeId: selectedRune.id, x: rx, y: ry, rot: pendingRot },
          ];
          lobby.onUpdateSave((prev) => ({
            ...prev,
            altarPlacements: nextPlace,
          }));
          lobby.showToast(`已镶嵌「${selectedRune.name}」`);
        }
      });
    }
  }

  // Highlight resonance lines across 4x4 grid
  for (let r = 0; r < 4; r++) {
    ['red', 'blue', 'gold'].forEach((c) => {
      let streak = 0;
      let maxS = 0;
      for (let col = 0; col < 4; col++) {
        if (matrixStats.grid[r][col] === c) {
          streak++;
          if (streak > maxS) maxS = streak;
        } else streak = 0;
      }
      if (maxS >= 3) {
        const ly = gridY + r * (cellSz + gridGap) + cellSz / 2;
        ctx.strokeStyle = ALTAR_COLOR_META[c].color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(gridX + 6, ly);
        ctx.lineTo(gridX + innerW - 6, ly);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });
  }
  for (let col = 0; col < 4; col++) {
    ['red', 'blue', 'gold'].forEach((c) => {
      let streak = 0;
      let maxS = 0;
      for (let r = 0; r < 4; r++) {
        if (matrixStats.grid[r][col] === c) {
          streak++;
          if (streak > maxS) maxS = streak;
        } else streak = 0;
      }
      if (maxS >= 3) {
        const lx = gridX + col * (cellSz + gridGap) + cellSz / 2;
        ctx.strokeStyle = ALTAR_COLOR_META[c].color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(lx, gridY + 6);
        ctx.lineTo(lx, gridY + innerW - 6);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });
  }

  // Right inspector panel
  const rxPanel = boardX + boardW + 8;
  const rwPanel = bx + bw - rxPanel;
  const rhPanel = boardW;
  ctx.fillStyle = '#fef6e4';
  ctx.strokeStyle = '#c49a6c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(rxPanel, boardY, rwPanel, rhPanel, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (selectedRune) {
    const rar = getRarityColors(selectedRune.rarity);
    const lv = Math.max(1, selectedRune.level || 1);
    const stars = Math.max(1, selectedRune.stars || 1);
    const lvMult = (1 + (lv - 1) * 0.22) * (1 + (stars - 1) * 0.22);

    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = rar.badge || '#92400e';
    ctx.fillText(`${selectedRune.name}`, rxPanel + 8, boardY + 17, rwPanel - 16);
    ctx.font = `800 9.5px ${FONT_NUM}`;
    ctx.fillStyle = '#d97706';
    ctx.fillText(`L${lv}/8 · ${'★'.repeat(stars)}`, rxPanel + 8, boardY + 31, rwPanel - 16);

    ctx.font = `700 9.5px ${FONT_NUM}`;
    ctx.fillStyle = '#5c3618';
    ctx.fillText(
      `伤+${Math.round(selectedRune.dmgPct * lvMult)}% 盾+${Math.round(selectedRune.shieldDmgPct * lvMult)}%`,
      rxPanel + 8,
      boardY + 46,
      rwPanel - 16
    );
    ctx.fillText(
      `血+${Math.round(selectedRune.maxHp * lvMult)} 暴+${Math.round(selectedRune.critPct * lvMult)}%`,
      rxPanel + 8,
      boardY + 59,
      rwPanel - 16
    );

    const previewRot = selectedPlacement ? selectedPlacement.rot || 0 : pendingRot;
    drawMiniShape(
      ctx,
      selectedRune.shape,
      previewRot,
      rxPanel + 26,
      boardY + 86,
      10,
      ALTAR_COLOR_META[selectedRune.color].color
    );

    // Rotate 90° button
    const rotBtnX = rxPanel + 48;
    const rotBtnY = boardY + 72;
    const rotBtnW = rwPanel - 56;
    const rotPy = draw3DButton(ctx, rotBtnX, rotBtnY, rotBtnW, 26, {
      radius: 7,
      topColor: '#38bdf8',
      bottomColor: '#0284c7',
      borderColor: '#3b1e0a',
      borderWidth: 1.4,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: true,
    });
    ctx.textAlign = 'center';
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('旋转90°', rotBtnX + rotBtnW / 2, rotPy + 16);
    hits.add(rotBtnX, rotBtnY, rotBtnW, 28, () => {
      soundFX.playClick();
      if (selectedPlacement) {
        const nextRot = ((selectedPlacement.rot || 0) + 1) % 4;
        if (
          canPlaceAltarRune(
            runes,
            placements,
            selectedRune.id,
            selectedPlacement.x,
            selectedPlacement.y,
            nextRot,
            deepest
          )
        ) {
          lobby.onUpdateSave((prev) => ({
            ...prev,
            altarPlacements: (prev.altarPlacements || []).map((p) =>
              p.runeId === selectedRune.id ? { ...p, rot: nextRot } : p
            ),
          }));
        } else {
          lobby.showToast('当前位置旋转后会出界或重叠，请先卸下再旋转');
        }
      } else {
        hs.altarRotatePending = (pendingRot + 1) % 4;
      }
    });

    // Quick Upgrade button
    const upCost = 18 * lv;
    const canUp = lv < 8 && dust >= upCost;
    const upY = boardY + rhPanel - 62;
    const upPy = draw3DButton(ctx, rxPanel + 8, upY, rwPanel - 16, 25, {
      radius: 7,
      topColor: lv >= 8 ? '#94a3b8' : canUp ? '#f59e0b' : '#cbd5e1',
      bottomColor: lv >= 8 ? '#64748b' : canUp ? '#b45309' : '#94a3b8',
      borderColor: '#3b1e0a',
      borderWidth: 1.4,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: canUp,
    });
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(lv >= 8 ? '已满级' : `升级 (${upCost}尘)`, rxPanel + rwPanel / 2, upPy + 15.5);
    hits.add(rxPanel + 8, upY, rwPanel - 16, 27, () => {
      if (lv >= 8) return;
      if (dust < upCost) {
        lobby.showToast(`粉尘不足（需 ${upCost}）`);
        return;
      }
      soundFX.playUpgrade?.() || soundFX.playClick();
      lobby.onUpdateSave((prev) => ({
        ...prev,
        altarDust: (prev.altarDust || 0) - upCost,
        altarRunes: (prev.altarRunes || []).map((r) =>
          r.id === selectedRune.id ? { ...r, level: Math.min(8, (r.level || 1) + 1) } : r
        ),
      }));
    });

    // Unplace or Salvage button
    const salY = boardY + rhPanel - 32;
    const salPy = draw3DButton(ctx, rxPanel + 8, salY, rwPanel - 16, 25, {
      radius: 7,
      topColor: selectedPlacement ? '#fbbf24' : '#fb7185',
      bottomColor: selectedPlacement ? '#d97706' : '#e11d48',
      borderColor: '#3b1e0a',
      borderWidth: 1.4,
      lipColor: '#3b1e0a',
      lipDepth: 2,
      gloss: true,
    });
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      selectedPlacement ? '卸下符文' : `分解 (+${10 * lv}尘/3碎)`,
      rxPanel + rwPanel / 2,
      salPy + 15.5
    );
    hits.add(rxPanel + 8, salY, rwPanel - 16, 27, () => {
      soundFX.playClick();
      if (selectedPlacement) {
        lobby.onUpdateSave((prev) => ({
          ...prev,
          altarPlacements: (prev.altarPlacements || []).filter((p) => p.runeId !== selectedRune.id),
        }));
      } else {
        lobby.onUpdateSave((prev) => {
          const prevS = prev.altarShards || { red: 0, blue: 0, gold: 0 };
          return {
            ...prev,
            altarDust: (prev.altarDust || 0) + 10 * lv,
            altarShards: {
              ...prevS,
              [selectedRune.color]: (prevS[selectedRune.color] || 0) + 3,
            },
            altarRunes: (prev.altarRunes || []).filter((r) => r.id !== selectedRune.id),
          };
        });
        hs.altarSelectedRuneId = null;
        lobby.showToast(`分解获 ${10 * lv} 粉尘与 3 碎片`);
      }
    });
  } else {
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = '#5c3618';
    ctx.fillText('1. 点下方符文匣选中', rxPanel + 8, boardY + 26, rwPanel - 16);
    ctx.fillText('2. 可旋转 90° 找空位', rxPanel + 8, boardY + 48, rwPanel - 16);
    ctx.fillText('3. 同色 3 连激活共鸣', rxPanel + 8, boardY + 70, rwPanel - 16);
    ctx.fillText('4. 角位灵脉享+20%增幅', rxPanel + 8, boardY + 92, rwPanel - 16);
    ctx.fillStyle = '#b45309';
    ctx.fillText('去「铸造」合成新符文！', rxPanel + 8, boardY + 124, rwPanel - 16);
  }

  // Bag list below slab
  const listY = boardY + boardW + 8;
  const listH = Math.max(70, contentBottom - listY);
  const cols = 3;
  const cardGap = 6;
  const cardW = (bw - cardGap * (cols - 1)) / cols;
  const cardH = 54;
  const rows = Math.max(1, Math.ceil(runes.length / cols));
  hs.altarBagScroll.maxScroll = Math.max(0, rows * (cardH + cardGap) - listH);
  hs.altarBagScroll.offset = Math.min(hs.altarBagScroll.offset, hs.altarBagScroll.maxScroll);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, listY, bw, listH, 10);
  ctx.clip();

  if (runes.length === 0) {
    ctx.fillStyle = '#f3e5cb';
    ctx.fillRect(bx, listY, bw, listH);
    ctx.font = `800 11.5px ${FONT_STACK}`;
    ctx.fillStyle = '#785028';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('符文匣暂空，先打「守卫试炼」攒碎片再去「铸造」！', bx + bw / 2, listY + listH / 2);
  } else {
    runes.forEach((rune, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const rx = bx + col * (cardW + cardGap);
      const ry = listY + row * (cardH + cardGap) - hs.altarBagScroll.offset;
      if (ry + cardH < listY || ry > listY + listH) return;

      const isSel = hs.altarSelectedRuneId === rune.id;
      const placed = placements.find((p) => p.runeId === rune.id);
      const meta = ALTAR_COLOR_META[rune.color];

      ctx.fillStyle = isSel ? '#fef3c7' : '#ffffff';
      ctx.strokeStyle = isSel ? '#d97706' : placed ? '#16a34a' : '#d6b488';
      ctx.lineWidth = isSel ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.roundRect(rx, ry, cardW, cardH, 8);
      ctx.fill();
      ctx.stroke();

      drawMiniShape(ctx, rune.shape, placed ? placed.rot || 0 : 0, rx + 19, ry + 27, 9.5, meta.color);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `800 9.5px ${FONT_STACK}`;
      ctx.fillStyle = '#43240e';
      ctx.fillText(`${rune.name}`, rx + 34, ry + 19, cardW - 38);
      ctx.font = `700 9px ${FONT_NUM}`;
      ctx.fillStyle = placed ? '#15803d' : '#785028';
      ctx.fillText(
        placed ? `L${rune.level || 1} ${rune.stars || 1}★ · 已嵌` : `L${rune.level || 1} ${rune.stars || 1}★`,
        rx + 34,
        ry + 33,
        cardW - 38
      );
      if (rune.affixType && ALTAR_AFFIX_META[rune.affixType]) {
        ctx.font = `700 8px ${FONT_STACK}`;
        ctx.fillStyle = '#b45309';
        ctx.fillText(ALTAR_AFFIX_META[rune.affixType].name, rx + 34, ry + 45, cardW - 38);
      }

      hits.add(rx, Math.max(listY, ry), cardW, Math.min(cardH, listY + listH - ry), () => {
        soundFX.playClick();
        hs.altarSelectedRuneId = rune.id;
        hs.altarRotatePending = 0;
      });
    });
  }
  ctx.restore();
  hits.addScroll(bx, listY, bw, listH, hs.altarBagScroll, hs.altarBagScroll.maxScroll);
}

export function renderAltarModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const activeTab = hs.altarModalTab || 'trial';
  const runes = Array.isArray(save.altarRunes) ? save.altarRunes : [];
  const deepestFloor = save.altarDeepestFloor || 0;

  hits.pans.length = 0;
  ctx.fillStyle = 'rgba(20, 12, 8, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    if (!hs.altarTrialRun || hs.altarTrialRun.status !== 'fighting') {
      hs.altarTrialRun = null;
      hs.inspectLandmark = null;
    }
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 366, 554, {
    minMarginX: 12,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  // Homeland warm wood & cream parchment frame
  ctx.fillStyle = 'rgba(43, 24, 12, 0.58)';
  ctx.beginPath();
  ctx.roundRect(mx, my + 6, mw, mh, 20);
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.strokeStyle = '#5c3618';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 18);
  ctx.fill();
  ctx.stroke();

  const bx = mx + 14;
  const bw = mw - 28;
  let by = my + 12;

  const headH = 82;
  renderRuinsHeader(ctx, bx, by, bw, headH, save, hits, hs, deepestFloor);
  by += headH + 8;

  // 3 Segmented Homeland Tabs: 守卫试炼 | 符文铸造 | 共鸣石板
  const tabH = 32;
  ctx.fillStyle = '#ebd6b8';
  ctx.strokeStyle = '#d1b38a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, tabH, 10);
  ctx.fill();
  ctx.stroke();

  const segPad = 3;
  const segW = (bw - segPad * 4) / 3;
  const tabs = [
    { id: 'trial', label: '守卫试炼', icon: 'swords' },
    { id: 'forge', label: '铸造淬炼', icon: 'anvil' },
    { id: 'matrix', label: `石板(${runes.length})`, icon: 'sparkles' },
  ];
  tabs.forEach((t, ti) => {
    const tx = bx + segPad + ti * (segW + segPad);
    const ty = by + segPad;
    const th = tabH - segPad * 2;
    const isAct = activeTab === t.id;
    if (isAct) {
      ctx.fillStyle = '#5c3618';
      ctx.beginPath();
      ctx.roundRect(tx, ty, segW, th, 8);
      ctx.fill();
    }
    drawVectorIcon(ctx, t.icon, tx + 14, ty + th / 2, 12.5, isAct ? '#fde047' : '#5c3618', 2);
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = isAct ? '#fef3c7' : '#43240e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + 24, ty + th / 2 + 0.5, segW - 28);
    hits.add(tx, ty, segW, th, () => {
      if (hs.altarTrialRun && hs.altarTrialRun.status === 'fighting') {
        lobby.showToast('试炼战斗进行中，请先完成或撤退');
        return;
      }
      soundFX.playClick();
      hs.altarTrialRun = null;
      hs.altarModalTab = t.id;
    });
  });
  by += tabH + 8;

  const contentBottom = my + mh - 12;
  if (activeTab === 'trial') {
    renderTrialSelectTab(ctx, bx, by, bw, contentBottom, hits, lobby);
  } else if (activeTab === 'forge') {
    renderForgeTab(ctx, bx, by, bw, contentBottom, hits, lobby);
  } else {
    renderMatrixTab(ctx, bx, by, bw, contentBottom, hits, lobby);
  }
}
