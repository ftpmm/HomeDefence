import {
  ACTIVITY_DAILY_LIMIT,
  ACTIVITY_GEM_COST,
  ACTIVITY_STAMINA_COST,
  ACTIVITY_STAMINA_LIMIT,
  PIER_FISH_SPECIES,
  PIER_RELICS,
  PIER_VOYAGE_ROUTES,
  getActivityEntryCost,
} from '../data/gameData';
import { soundFX } from '../utils/sound';
import { spendBattleStamina } from '../utils/staminaSystem';
import {
  FONT_NUM,
  FONT_STACK,
  computeModalBox,
  draw3DButton,
  drawOutlinedText,
  drawVectorIcon,
  getLobbyModalBounds,
  getRarityColors,
  makeLinearGradient,
} from '../utils/canvasUi';

function pickFishSpecies() {
  const r = Math.random();
  if (r < 0.38) return PIER_FISH_SPECIES[0];
  if (r < 0.66) return PIER_FISH_SPECIES[1];
  if (r < 0.84) return PIER_FISH_SPECIES[2];
  if (r < 0.95) return PIER_FISH_SPECIES[3];
  return PIER_FISH_SPECIES[4];
}

function grantOrUpgradeRelic(prev, chance) {
  if (Math.random() >= chance) return { nextSave: prev, relicText: '' };
  const picked = PIER_RELICS[Math.floor(Math.random() * PIER_RELICS.length)];
  const curRelics = { ...(prev.pierRelics || {}) };
  const curStar = Number(curRelics[picked.id] || 0);
  if (curStar >= 5) {
    return {
      nextSave: { ...prev, pierSeaCoins: (prev.pierSeaCoins || 0) + 45 },
      relicText: `藏品「${picked.name}」已满星，转化为 +45 海币`,
    };
  }
  const nextStar = curStar + 1;
  curRelics[picked.id] = nextStar;
  const equipped = Array.isArray(prev.pierEquippedRelics) ? [...prev.pierEquippedRelics] : [];
  if (curStar === 0 && equipped.length < 4 && !equipped.includes(picked.id)) {
    equipped.push(picked.id);
  }
  return {
    nextSave: {
      ...prev,
      pierRelics: curRelics,
      pierEquippedRelics: equipped,
    },
    relicText:
      curStar === 0
        ? `发现传家宝「${picked.name}」★1！`
        : `藏品「${picked.name}」共鸣升至 ★${nextStar}！`,
  };
}

export function renderCreekPierModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const activeTab = hs.pierModalTab || 'fish';
  if (!hs.pierRelicScroll) hs.pierRelicScroll = { offset: 0, maxScroll: 0 };

  const seaCoins = save.pierSeaCoins || 0;
  const bait = save.pierBaitCount ?? 5;
  const fishUsedToday = save.pierDailyFishFreeUsed || 0;
  const fishQuota = getActivityEntryCost(fishUsedToday);
  const fishMaxDaily = fishQuota.limit;
  const fishLeftToday = fishQuota.remaining;
  const curGems = Number.isFinite(Number(save.gems)) ? Number(save.gems) : 0;

  const dailyBought = lobby.dailyBought || {};
  const voyagesUsedToday = dailyBought.pier_voyage || 0;
  const voyageMaxDaily = 3;

  const relicsMap = save.pierRelics || {};
  const equippedRelics = Array.isArray(save.pierEquippedRelics) ? save.pierEquippedRelics : [];
  const discoveredCount = Object.keys(relicsMap).filter((k) => Number(relicsMap[k]) > 0).length;

  hits.pans.length = 0;
  ctx.fillStyle = 'rgba(6, 20, 36, 0.84)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    hs.inspectLandmark = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 366, 550, {
    minMarginX: 12,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  // Maritime frame
  ctx.fillStyle = 'rgba(8, 47, 73, 0.65)';
  ctx.beginPath();
  ctx.roundRect(mx, my + 6, mw, mh, 20);
  ctx.fill();
  ctx.fillStyle = '#f0f9ff';
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 18);
  ctx.fill();
  ctx.stroke();

  const bx = mx + 14;
  const bw = mw - 28;
  let by = my + 12;

  // Header
  const headH = 74;
  ctx.fillStyle = makeLinearGradient(ctx, bx, by, bx + bw, by + headH, [
    [0, '#0c4a6e'],
    [0.55, '#0369a1'],
    [1, '#082f49'],
  ]);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, headH, 13);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 10px ${FONT_STACK}`;
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('张力垂钓 · 远航贸易 · 传家宝藏品柜', bx + 12, by + 20, bw - 56);

  drawOutlinedText(ctx, '隐秘码头 · 碧海湾', bx + 12, by + 42, {
    font: `900 16.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#082f49',
    lineWidth: 3.2,
    align: 'left',
    maxWidth: bw - 56,
  });

  ctx.font = `700 10px ${FONT_NUM}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText(
    `海币 ${seaCoins}  ·  鱼饵 ${bait}  ·  今日垂钓 ${fishUsedToday}/${fishMaxDaily} · 藏品 ${discoveredCount}/6`,
    bx + 12,
    by + 62,
    bw - 24
  );

  const closeX = bx + bw - 34;
  const closeY = by + 8;
  const closePy = draw3DButton(ctx, closeX, closeY, 26, 26, {
    radius: 8,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#082f49',
    borderWidth: 1.8,
    lipColor: '#082f49',
    lipDepth: 2,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', closeX + 13, closePy + 13, 12, '#ffffff', 2.4);
  hits.add(closeX - 4, closeY - 4, 34, 34, () => {
    soundFX.playClick();
    hs.inspectLandmark = null;
  });
  by += headH + 8;

  // 3 Tabs
  const tabH = 32;
  ctx.fillStyle = '#e0f2fe';
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, tabH, 10);
  ctx.fill();
  ctx.stroke();

  const segPad = 3;
  const segW = (bw - segPad * 4) / 3;
  const tabs = [
    { id: 'fish', label: '溪海垂钓', icon: 'sparkles' },
    { id: 'voyage', label: '远航贸易', icon: 'compass' },
    { id: 'relics', label: `藏品 (${equippedRelics.length}/4)`, icon: 'crown' },
  ];
  tabs.forEach((t, ti) => {
    const tx = bx + segPad + ti * (segW + segPad);
    const ty = by + segPad;
    const th = tabH - segPad * 2;
    const isAct = activeTab === t.id;
    if (isAct) {
      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.roundRect(tx, ty, segW, th, 8);
      ctx.fill();
    }
    drawVectorIcon(ctx, t.icon, tx + 13, ty + th / 2, 12, isAct ? '#fde047' : '#0369a1', 2);
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = isAct ? '#f0f9ff' : '#0c4a6e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + 24, ty + th / 2 + 0.5, segW - 26);
    hits.add(tx, ty, segW, th, () => {
      soundFX.playClick();
      hs.pierModalTab = t.id;
    });
  });
  by += tabH + 8;

  const contentBottom = my + mh - 12;

  if (activeTab === 'fish') {
    const fs = hs.pierFishState;
    const now = Date.now();
    // Advance fishing simulation if active
    if (fs && fs.phase === 'waiting' && now >= fs.biteAt) {
      fs.phase = 'reeling';
      fs.lastTick = now;
    } else if (fs && fs.phase === 'reeling') {
      const dt = Math.min(0.05, Math.max(0.001, (now - (fs.lastTick || now)) / 1000));
      fs.lastTick = now;
      // Update fish target movement
      fs.fishTimer -= dt;
      if (fs.fishTimer <= 0) {
        fs.fishTimer = 0.6 + Math.random() * 0.9;
        fs.fishTarget = 16 + Math.random() * 68;
      }
      const speed = fs.species.rarity === 'mythic' ? 38 : fs.species.rarity === 'rare' ? 32 : 24;
      const diff = fs.fishTarget - fs.fishPos;
      fs.fishPos += Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
      // Gravity pulls hook left
      fs.hookVel -= 62 * dt;
      fs.hookPos += fs.hookVel * dt;
      if (fs.hookPos < 6) {
        fs.hookPos = 6;
        fs.hookVel = Math.max(0, fs.hookVel);
      }
      if (fs.hookPos > 94) {
        fs.hookPos = 94;
        fs.hookVel = Math.min(0, fs.hookVel);
      }
      const inZone = Math.abs(fs.hookPos - fs.fishPos) <= fs.zoneWidth / 2;
      fs.progress = Math.max(
        0,
        Math.min(100, fs.progress + (inZone ? 31 : -15) * dt)
      );
      if (fs.progress >= 100) {
        // Caught!
        const sp = fs.species;
        const w = Number(
          (sp.minWeight + Math.random() * (sp.maxWeight - sp.minWeight)).toFixed(1)
        );
        let toastText = `钓获 ${w}斤「${sp.name}」！海币 +${sp.seaCoins}`;
        lobby.onUpdateSave((prev) => {
          const prevCaught = { ...(prev.pierFishCaught || {}) };
          const oldEntry = prevCaught[sp.id] || { count: 0, maxWeight: 0 };
          prevCaught[sp.id] = {
            count: oldEntry.count + 1,
            maxWeight: Math.max(oldEntry.maxWeight || 0, w),
          };
          let nextSave = {
            ...prev,
            pierSeaCoins: (prev.pierSeaCoins || 0) + sp.seaCoins,
            pierFishCaught: prevCaught,
          };
          const relicRes = grantOrUpgradeRelic(nextSave, sp.relicDropChance);
          nextSave = relicRes.nextSave;
          if (relicRes.relicText) toastText += ` · ${relicRes.relicText}`;
          return nextSave;
        });
        fs.phase = 'caught';
        fs.resultText = toastText;
        lobby.showToast(toastText);
      }
    }

    // Water pond visual box
    const pondH = 220;
    ctx.fillStyle = makeLinearGradient(ctx, bx, by, bx, by + pondH, [
      [0, '#0284c7'],
      [0.6, '#0369a1'],
      [1, '#082f49'],
    ]);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, pondH, 14);
    ctx.fill();
    ctx.stroke();

    // Water waves
    const t = lobby.animTime || 0;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
    ctx.lineWidth = 1.6;
    for (let wi = 0; wi < 4; wi++) {
      const wy = by + 48 + wi * 38;
      ctx.beginPath();
      for (let wx = bx + 12; wx <= bx + bw - 12; wx += 14) {
        const dy = Math.sin(wx * 0.05 + t * 2.4 + wi) * 3;
        if (wx === bx + 12) ctx.moveTo(wx, wy + dy);
        else ctx.lineTo(wx, wy + dy);
      }
      ctx.stroke();
    }

    if (!fs || fs.phase === 'idle' || fs.phase === 'caught') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      drawVectorIcon(ctx, 'sparkles', bx + bw / 2, by + 56, 32, '#fde047', 2.2);
      ctx.font = `900 14px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(
        fs && fs.phase === 'caught' ? fs.resultText : '抛出鱼竿 · 掌控张力收线钓奇鱼',
        bx + bw / 2,
        by + 98,
        bw - 20
      );
      ctx.font = `600 11px ${FONT_STACK}`;
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(
        `每日垂钓 ${fishUsedToday}/${fishMaxDaily}（前${ACTIVITY_STAMINA_LIMIT}次${ACTIVITY_STAMINA_COST}体，后${ACTIVITY_DAILY_LIMIT - ACTIVITY_STAMINA_LIMIT}次${ACTIVITY_GEM_COST}钻）`,
        bx + bw / 2,
        by + 122,
        bw - 20
      );

      // Buy bait micro button
      const buyW = 148;
      const buyX = bx + (bw - buyW) / 2;
      const buyY = by + 136;
      const buyPy = draw3DButton(ctx, buyX, buyY, buyW, 28, {
        radius: 8,
        topColor: seaCoins >= 35 ? '#fbbf24' : '#64748b',
        bottomColor: seaCoins >= 35 ? '#d97706' : '#475569',
        borderColor: '#082f49',
        borderWidth: 1.5,
        lipColor: '#082f49',
        lipDepth: 2,
        gloss: seaCoins >= 35,
      });
      ctx.font = `800 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText('35海币 购置 3 枚鱼饵', bx + bw / 2, buyPy + 18);
      hits.add(buyX, buyY, buyW, 30, () => {
        if (seaCoins < 35) {
          lobby.showToast('海币不足（需 35 海币）');
          return;
        }
        soundFX.playClick();
        lobby.onUpdateSave((prev) => ({
          ...prev,
          pierSeaCoins: (prev.pierSeaCoins || 0) - 35,
          pierBaitCount: (prev.pierBaitCount ?? 5) + 3,
        }));
        lobby.showToast('购入 3 枚深海鱼饵！');
      });

      const hasEnoughCost =
        fishQuota.staminaCost > 0
          ? (save.stamina || 0) >= fishQuota.staminaCost
          : curGems >= fishQuota.gemCost;
      const canCast = fishQuota.canEnter && hasEnoughCost;
      const castY = by + pondH - 46;
      const castPy = draw3DButton(ctx, bx + 16, castY, bw - 32, 36, {
        radius: 10,
        topColor: !canCast ? '#64748b' : fishQuota.gemCost > 0 ? '#8b5cf6' : '#22d3ee',
        bottomColor: !canCast ? '#475569' : fishQuota.gemCost > 0 ? '#6d28d9' : '#0284c7',
        borderColor: '#082f49',
        borderWidth: 2,
        lipColor: '#082f49',
        lipDepth: 2,
        gloss: canCast,
      });
      drawOutlinedText(
        ctx,
        !fishQuota.canEnter
          ? `今日垂钓已达上限 (${fishUsedToday}/${fishMaxDaily})`
          : fishQuota.gemCost > 0
            ? `消耗 ${fishQuota.gemCost} 钻石抛竿（余 ${fishLeftToday}/${fishMaxDaily}）`
            : `消耗 ${fishQuota.staminaCost} 体力抛竿（余 ${fishLeftToday}/${fishMaxDaily}）`,
        bx + bw / 2,
        castPy + 20,
        {
          font: `800 12px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#082f49',
          lineWidth: 2.5,
        }
      );
      hits.add(bx + 16, castY, bw - 32, 38, () => {
        if (!fishQuota.canEnter) {
          lobby.showToast(`今日垂钓次数已满 (${fishUsedToday}/${fishMaxDaily})，明日再来碧海湾！`);
          return;
        }
        if (fishQuota.staminaCost > 0 && (save.stamina || 0) < fishQuota.staminaCost) {
          lobby.showToast(`体力不足（本次抛竿需 ${fishQuota.staminaCost} 点体力）`);
          return;
        }
        if (fishQuota.gemCost > 0 && curGems < fishQuota.gemCost) {
          lobby.showToast(`钻石不足（本次抛竿需 ${fishQuota.gemCost} 钻石）`);
          return;
        }
        soundFX.playClick();
        const sp = pickFishSpecies();
        hs.pierFishState = {
          phase: 'waiting',
          biteAt: Date.now() + 900 + Math.random() * 900,
          species: sp,
          fishPos: 50,
          fishTarget: 58,
          fishTimer: 0.8,
          zoneWidth: sp.rarity === 'mythic' ? 24 : sp.rarity === 'rare' ? 28 : 34,
          hookPos: 45,
          hookVel: 0,
          progress: 26,
          lastTick: Date.now(),
          resultText: '',
        };
        lobby.onUpdateSave((prev) => {
          const prevQuota = getActivityEntryCost(prev.pierDailyFishFreeUsed || 0);
          const nextBase = prevQuota.staminaCost > 0 ? spendBattleStamina(prev, prevQuota.staminaCost) : prev;
          const prevGems = Number.isFinite(Number(nextBase.gems)) ? Number(nextBase.gems) : 0;
          return {
            ...nextBase,
            gems: prevQuota.gemCost > 0 ? Math.max(0, prevGems - prevQuota.gemCost) : prevGems,
            pierDailyFishFreeUsed: (prev.pierDailyFishFreeUsed || 0) + 1,
          };
        });
      });
    } else if (fs.phase === 'waiting') {
      ctx.textAlign = 'center';
      ctx.font = `900 15px ${FONT_STACK}`;
      ctx.fillStyle = '#fde68a';
      ctx.fillText('鱼漂晃动中……静候大鱼咬钩！', bx + bw / 2, by + 110);
    } else if (fs.phase === 'reeling') {
      const rar = getRarityColors(fs.species.rarity);
      ctx.textAlign = 'center';
      ctx.font = `900 13.5px ${FONT_STACK}`;
      ctx.fillStyle = '#fde047';
      ctx.fillText(`上钩目标：${fs.species.name}（${rar.label || '奇鱼'}）`, bx + bw / 2, by + 30);

      // Tension bar
      const barX = bx + 16;
      const barW = bw - 32;
      const barY = by + 54;
      const barH = 30;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 10);
      ctx.fill();
      ctx.stroke();

      // Green target zone
      const zW = (fs.zoneWidth / 100) * barW;
      const zX = Math.max(barX + 2, Math.min(barX + barW - zW - 2, barX + (fs.fishPos / 100) * barW - zW / 2));
      ctx.fillStyle = 'rgba(34, 197, 94, 0.72)';
      ctx.beginPath();
      ctx.roundRect(zX, barY + 3, zW, barH - 6, 7);
      ctx.fill();

      // Player hook marker
      const hX = barX + (fs.hookPos / 100) * barW;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(hX - 5, barY - 2, 10, barH + 4, 4);
      ctx.fill();
      ctx.stroke();

      // Slider drag also works directly on tension bar!
      hits.addSlider(barX, barY - 6, barW, barH + 12, (px) => {
        const pct = Math.max(6, Math.min(94, ((px - barX) / barW) * 100));
        fs.hookPos = pct;
        fs.hookVel = 0;
      });

      // Progress bar
      const pY = by + 102;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(barX, pY, barW, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.roundRect(barX + 2, pY + 2, Math.max(8, ((barW - 4) * fs.progress) / 100), 10, 5);
      ctx.fill();
      ctx.font = `800 10px ${FONT_NUM}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`收线进度 ${Math.round(fs.progress)}%（连续点击收线 或 拖动黄条）`, bx + bw / 2, pY + 30);

      const pullY = by + pondH - 52;
      const pullPy = draw3DButton(ctx, bx + 20, pullY, bw - 40, 40, {
        radius: 11,
        topColor: '#f59e0b',
        bottomColor: '#d97706',
        borderColor: '#451a03',
        borderWidth: 2,
        lipColor: '#451a03',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(ctx, '收线拉竿！', bx + bw / 2, pullPy + 22, {
        font: `900 14px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#451a03',
        lineWidth: 2.8,
      });
      hits.add(bx + 20, pullY, bw - 40, 43, () => {
        soundFX.playClick();
        fs.hookVel = Math.min(55, Math.max(26, fs.hookVel + 36));
      });
    }

    // Fish collection encyclopedia below pond
    const dexY = by + pondH + 10;
    const dexH = Math.max(86, contentBottom - dexY);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(bx, dexY, bw, dexH, 11);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#0c4a6e';
    ctx.fillText('溪海渔获图鉴（高阶奇鱼有极高概率携带传家宝藏品！）', bx + 10, dexY + 18);

    const caught = save.pierFishCaught || {};
    PIER_FISH_SPECIES.forEach((sp, i) => {
      const fy = dexY + 34 + i * 18;
      if (fy > dexY + dexH - 8) return;
      const info = caught[sp.id];
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = info ? sp.color : '#94a3b8';
      ctx.fillText(info ? `● ${sp.name}` : `○ ???（未钓获）`, bx + 12, fy);
      ctx.textAlign = 'right';
      ctx.font = `700 10px ${FONT_NUM}`;
      ctx.fillStyle = '#475569';
      ctx.fillText(
        info
          ? `${info.count}尾 · 最重 ${info.maxWeight}斤 · 藏品率${Math.round(sp.relicDropChance * 100)}%`
          : `悬赏 ${sp.seaCoins}海币`,
        bx + bw - 12,
        fy
      );
      ctx.textAlign = 'left';
    });
  } else if (activeTab === 'voyage') {
    const endAt = save.pierVoyageEndAt || 0;
    const activeRouteId = save.pierVoyageRouteId || null;
    const now = Date.now();
    const activeRoute = PIER_VOYAGE_ROUTES.find((r) => r.id === activeRouteId) || null;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#0369a1';
    ctx.fillText(
      `每日商船远航次数: ${voyagesUsedToday}/${voyageMaxDaily} 次（航行完成可获海量海币、鱼饵与藏品）`,
      bx + 4,
      by + 15,
      bw - 8
    );
    by += 24;

    if (activeRoute && endAt > 0) {
      const remSec = Math.max(0, Math.ceil((endAt - now) / 1000));
      const done = remSec <= 0;
      const cardH = 176;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = done ? '#22c55e' : '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, cardH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      drawVectorIcon(ctx, 'compass', bx + bw / 2, by + 40, 30, done ? '#16a34a' : '#0284c7', 2.2);
      ctx.font = `900 15px ${FONT_STACK}`;
      ctx.fillStyle = '#0c4a6e';
      ctx.fillText(
        done ? `「${activeRoute.name}」满载归港！` : `商船航行中 · ${activeRoute.name}`,
        bx + bw / 2,
        by + 78
      );
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = done ? '#15803d' : '#0369a1';
      ctx.fillText(
        done
          ? `可领取 ${activeRoute.rewardSeaCoins[0]}~${activeRoute.rewardSeaCoins[1]} 海币 + ${activeRoute.baitGain} 鱼饵`
          : `预计返航倒计时：${remSec} 秒`,
        bx + bw / 2,
        by + 102
      );

      if (done) {
        const claimY = by + cardH - 50;
        const cPy = draw3DButton(ctx, bx + 18, claimY, bw - 36, 38, {
          radius: 10,
          topColor: '#22c55e',
          bottomColor: '#15803d',
          borderColor: '#14532d',
          borderWidth: 2,
          lipColor: '#14532d',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, '验收远航货舱并领取奖励', bx + bw / 2, cPy + 20, {
          font: `800 13px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#14532d',
          lineWidth: 2.5,
        });
        hits.add(bx + 18, claimY, bw - 36, 41, () => {
          soundFX.playUpgrade?.() || soundFX.playClick();
          const [minC, maxC] = activeRoute.rewardSeaCoins;
          const gainC = minC + Math.floor(Math.random() * (maxC - minC + 1));
          let msg = `远航归来！海币 +${gainC}，鱼饵 +${activeRoute.baitGain}`;
          lobby.onUpdateSave((prev) => {
            let nextSave = {
              ...prev,
              pierSeaCoins: (prev.pierSeaCoins || 0) + gainC,
              pierBaitCount: (prev.pierBaitCount ?? 5) + activeRoute.baitGain,
              pierVoyageEndAt: 0,
              pierVoyageRouteId: null,
            };
            const rel = grantOrUpgradeRelic(nextSave, activeRoute.relicChance);
            nextSave = rel.nextSave;
            if (rel.relicText) msg += ` · ${rel.relicText}`;
            return nextSave;
          });
          lobby.showToast(msg);
        });
      }
    } else {
      PIER_VOYAGE_ROUTES.forEach((route, idx) => {
        const cardH = 96;
        const cy = by + idx * (cardH + 8);
        const canVoyage = voyagesUsedToday < voyageMaxDaily && seaCoins >= route.costSeaCoins;

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, cy, bw, cardH, 12);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.font = `900 13px ${FONT_STACK}`;
        ctx.fillStyle = '#0c4a6e';
        ctx.fillText(route.name, bx + 12, cy + 22);

        ctx.font = `700 10.5px ${FONT_NUM}`;
        ctx.fillStyle = '#0369a1';
        ctx.fillText(
          `耗时 ${route.durationSec}秒 · 回报 ${route.rewardSeaCoins[0]}~${route.rewardSeaCoins[1]}海币 + ${route.baitGain}鱼饵`,
          bx + 12,
          cy + 42,
          bw - 108
        );
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = '#7e22ce';
        ctx.fillText(
          `藏品掉落率 ${Math.round(route.relicChance * 100)}% · 需补给 ${route.costSeaCoins}海币`,
          bx + 12,
          cy + 62,
          bw - 108
        );

        const bW = 86;
        const bH = 36;
        const bX = bx + bw - bW - 10;
        const bY = cy + (cardH - bH) / 2;
        const bPy = draw3DButton(ctx, bX, bY, bW, bH, {
          radius: 9,
          topColor: canVoyage ? '#0ea5e9' : '#cbd5e1',
          bottomColor: canVoyage ? '#0369a1' : '#94a3b8',
          borderColor: '#082f49',
          borderWidth: 1.6,
          lipColor: '#082f49',
          lipDepth: 2,
          gloss: canVoyage,
        });
        ctx.font = `800 11.5px ${FONT_STACK}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(voyagesUsedToday >= voyageMaxDaily ? '今日已满' : '起航', bX + bW / 2, bPy + 22);
        hits.add(bX, bY, bW, bH + 2, () => {
          if (voyagesUsedToday >= voyageMaxDaily) {
            lobby.showToast('今日远航次数已达上限 (3/3)，明日刷新！');
            return;
          }
          if (seaCoins < route.costSeaCoins) {
            lobby.showToast(`海币不足（需 ${route.costSeaCoins}，先去垂钓攒海币！）`);
            return;
          }
          soundFX.playClick();
          lobby.onUpdateSave((prev) => ({
            ...prev,
            pierSeaCoins: (prev.pierSeaCoins || 0) - route.costSeaCoins,
            pierVoyageEndAt: Date.now() + route.durationSec * 1000,
            pierVoyageRouteId: route.id,
            dailyShopBought: {
              ...(prev.dailyShopBought || {}),
              pier_voyage: ((prev.dailyShopBought && prev.dailyShopBought.pier_voyage) || 0) + 1,
            },
          }));
          lobby.showToast(`商船「${route.name}」已扬帆起航！`);
        });
      });
    }
  } else {
    // Tab 3: Heirloom Relics
    const listY = by;
    const listH = Math.max(120, contentBottom - listY);
    const cardH = 82;
    const gap = 8;
    const totalH = PIER_RELICS.length * (cardH + gap);
    hs.pierRelicScroll.maxScroll = Math.max(0, totalH - listH);
    hs.pierRelicScroll.offset = Math.min(hs.pierRelicScroll.offset, hs.pierRelicScroll.maxScroll);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, listY, bw, listH, 10);
    ctx.clip();

    PIER_RELICS.forEach((rel, idx) => {
      const cy = listY + idx * (cardH + gap) - hs.pierRelicScroll.offset;
      if (cy + cardH < listY || cy > listY + listH) return;

      const star = Number(relicsMap[rel.id] || 0);
      const isOwned = star > 0;
      const isEq = equippedRelics.includes(rel.id);
      const upCost = 80 * star;
      const canUp = isOwned && star < 5 && seaCoins >= upCost;

      ctx.fillStyle = isEq ? '#e0f2fe' : '#ffffff';
      ctx.strokeStyle = isEq ? '#0284c7' : isOwned ? rel.accentColor : '#cbd5e1';
      ctx.lineWidth = isEq ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, cardH, 11);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 12.5px ${FONT_STACK}`;
      ctx.fillStyle = isOwned ? '#0c4a6e' : '#64748b';
      ctx.fillText(
        isOwned ? `${rel.name}  ★${star}/5` : `${rel.name}（未获得）`,
        bx + 12,
        cy + 21,
        bw - 154
      );

      ctx.font = `600 10px ${FONT_STACK}`;
      ctx.fillStyle = isOwned ? '#0369a1' : '#94a3b8';
      ctx.fillText(rel.effectDesc(Math.max(1, star)), bx + 12, cy + 43, bw - 154);

      ctx.font = `700 9.5px ${FONT_STACK}`;
      ctx.fillStyle = isEq ? '#15803d' : '#64748b';
      ctx.fillText(
        !isOwned
          ? '来源：溪海垂钓 / 远航贸易'
          : isEq
            ? '● 已放入传家宝展柜（生效中）'
            : '○ 可装备（最多携带 4 件）',
        bx + 12,
        cy + 65,
        bw - 154
      );

      if (isOwned && cy >= listY - 20 && cy + cardH <= listY + listH + 20) {
        const bW = 62;
        const bH = 30;
        const eqX = bx + bw - bW * 2 - 14;
        const upX = bx + bw - bW - 8;
        const bY = cy + (cardH - bH) / 2;

        const eqPy = draw3DButton(ctx, eqX, bY, bW, bH, {
          radius: 8,
          topColor: isEq ? '#fbbf24' : '#38bdf8',
          bottomColor: isEq ? '#d97706' : '#0284c7',
          borderColor: '#082f49',
          borderWidth: 1.4,
          lipColor: '#082f49',
          lipDepth: 2,
          gloss: true,
        });
        ctx.font = `800 10.5px ${FONT_STACK}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(isEq ? '卸下' : '装备', eqX + bW / 2, eqPy + 18);
        hits.add(eqX, Math.max(listY, bY), bW, bH + 2, () => {
          soundFX.playClick();
          if (isEq) {
            lobby.onUpdateSave((prev) => ({
              ...prev,
              pierEquippedRelics: (prev.pierEquippedRelics || []).filter((id) => id !== rel.id),
            }));
          } else {
            if (equippedRelics.length >= 4) {
              lobby.showToast('藏品展柜最多同时装备 4 件，请先卸下一件');
              return;
            }
            lobby.onUpdateSave((prev) => ({
              ...prev,
              pierEquippedRelics: [...(prev.pierEquippedRelics || []), rel.id],
            }));
          }
        });

        const upPy = draw3DButton(ctx, upX, bY, bW, bH, {
          radius: 8,
          topColor: star >= 5 ? '#94a3b8' : canUp ? '#22c55e' : '#cbd5e1',
          bottomColor: star >= 5 ? '#64748b' : canUp ? '#15803d' : '#94a3b8',
          borderColor: '#082f49',
          borderWidth: 1.4,
          lipColor: '#082f49',
          lipDepth: 2,
          gloss: canUp,
        });
        ctx.fillStyle = '#ffffff';
        ctx.fillText(star >= 5 ? '满星' : `${upCost}币升`, upX + bW / 2, upPy + 18);
        hits.add(upX, Math.max(listY, bY), bW, bH + 2, () => {
          if (star >= 5) return;
          if (seaCoins < upCost) {
            lobby.showToast(`海币不足（升星需 ${upCost} 海币）`);
            return;
          }
          soundFX.playUpgrade?.() || soundFX.playClick();
          lobby.onUpdateSave((prev) => ({
            ...prev,
            pierSeaCoins: (prev.pierSeaCoins || 0) - upCost,
            pierRelics: {
              ...(prev.pierRelics || {}),
              [rel.id]: Math.min(5, star + 1),
            },
          }));
          lobby.showToast(`「${rel.name}」抛光升至 ★${star + 1}！`);
        });
      }
    });
    ctx.restore();
    hits.addScroll(bx, listY, bw, listH, hs.pierRelicScroll);
  }
}
