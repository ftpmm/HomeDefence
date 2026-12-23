import {
  FOREST_POTIONS,
  MIST_HERB_META,
  MIST_RESEARCH_CONFIGS,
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
  makeLinearGradient,
} from '../utils/canvasUi';

function pickSampleMapKey(maxStage) {
  const pool = ['map2'];
  if (maxStage >= 10) pool.push('map3');
  if (maxStage >= 15) pool.push('map4');
  if (maxStage >= 20) pool.push('map5');
  if (maxStage >= 25) pool.push('map6');
  // Bias toward the highest two unlocked chapters so progress stays relevant
  if (pool.length >= 2 && Math.random() < 0.6) {
    return pool[pool.length - 1 - (Math.random() < 0.35 ? 1 : 0)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function createMistExpedition(maxStage) {
  const N = 6;
  const grid = [];
  for (let y = 0; y < N; y++) {
    const row = [];
    for (let x = 0; x < N; x++) {
      let type = 'empty';
      if (x === 0 && y === N - 1) {
        type = 'camp';
      } else if (x === N - 1 && y === 0) {
        type = 'chest';
      } else {
        const r = Math.random();
        if (r < 0.34) type = 'herb';
        else if (r < 0.58) type = 'sample';
        else if (r < 0.72) type = 'trap';
        else if (r < 0.82) type = 'shrine';
        else type = 'empty';
      }
      const dist = x + (N - 1 - y);
      const herbTier =
        dist >= 7 && Math.random() < 0.55
          ? 'abyssmoss'
          : dist >= 4 && Math.random() < 0.6
            ? 'sunspore'
            : 'moonleaf';
      row.push({
        x,
        y,
        type,
        herbTier,
        sampleKey: pickSampleMapKey(maxStage),
        revealed: x === 0 && y === N - 1,
        cleared: x === 0 && y === N - 1,
      });
    }
    grid.push(row);
  }
  return {
    N,
    grid,
    px: 0,
    py: N - 1,
    torch: 14,
    hp: 3,
    bagHerbs: { moonleaf: 0, sunspore: 0, abyssmoss: 0 },
    bagSamples: { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 },
    logText: '点击相邻荧光格探入迷雾（可随时点击安全撤离）',
    ended: false,
  };
}

function getResearchUpgradeCost(nextLv) {
  return {
    samples: 2 + nextLv * 2,
    moonleaf: 2 + nextLv * 2,
    sunspore: nextLv >= 2 ? nextLv * 2 : 0,
    abyssmoss: nextLv >= 4 ? nextLv : 0,
  };
}

export function renderMistForestModal(ctx, W, H, hits, lobby) {
  const hs = lobby.homelandState;
  const { save } = lobby;
  const activeTab = hs.mistModalTab || 'explore';
  if (!hs.mistResearchScroll) hs.mistResearchScroll = { offset: 0, maxScroll: 0 };

  const herbs = save.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 };
  const samples = save.mistSamples || { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 };
  const research = save.mistResearchLevels || { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 };
  const unlockedPotions = Array.isArray(save.mistUnlockedPotions) ? save.mistUnlockedPotions : [];
  const equippedPotion = save.mistEquippedPotion || null;
  const dailyUsed = save.mistDailyFreeUsed || 0;
  const dailyMax = 4;
  const dailyLeft = Math.max(0, dailyMax - dailyUsed);
  const dailyStaminaLeft = Math.max(0, 2 - dailyUsed);

  hits.pans.length = 0;
  ctx.fillStyle = 'rgba(6, 24, 22, 0.84)';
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

  // Deep forest parchment frame
  ctx.fillStyle = 'rgba(6, 36, 31, 0.68)';
  ctx.beginPath();
  ctx.roundRect(mx, my + 6, mw, mh, 20);
  ctx.fill();
  ctx.fillStyle = '#f0fdf4';
  ctx.strokeStyle = '#15803d';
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
    [0, '#052e16'],
    [0.55, '#065f46'],
    [1, '#0f172a'],
  ]);
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, headH, 13);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 10px ${FONT_STACK}`;
  ctx.fillStyle = '#a7f3d0';
  ctx.fillText('荧光生态探索 · 章节克制解析 · 炼金魔药', bx + 12, by + 20, bw - 56);

  drawOutlinedText(ctx, '迷雾深林 · 生态工坊', bx + 12, by + 42, {
    font: `900 16.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#022c22',
    lineWidth: 3.2,
    align: 'left',
    maxWidth: bw - 56,
  });

  ctx.font = `700 10px ${FONT_NUM}`;
  ctx.fillStyle = '#bbf7d0';
  ctx.fillText(
    `苔叶 ${herbs.moonleaf || 0}  孢子 ${herbs.sunspore || 0}  灵芝 ${herbs.abyssmoss || 0}  ·  今日 ${dailyUsed}/${dailyMax}`,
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
    borderColor: '#052e16',
    borderWidth: 1.8,
    lipColor: '#052e16',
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
  ctx.fillStyle = '#dcfce7';
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, tabH, 10);
  ctx.fill();
  ctx.stroke();

  const segPad = 3;
  const segW = (bw - segPad * 4) / 3;
  const tabs = [
    { id: 'explore', label: '迷雾探险', icon: 'compass' },
    { id: 'research', label: '生态图鉴', icon: 'book' },
    { id: 'alchemy', label: '炼金魔药', icon: 'flask' },
  ];
  tabs.forEach((t, ti) => {
    const tx = bx + segPad + ti * (segW + segPad);
    const ty = by + segPad;
    const th = tabH - segPad * 2;
    const isAct = activeTab === t.id;
    if (isAct) {
      ctx.fillStyle = '#065f46';
      ctx.beginPath();
      ctx.roundRect(tx, ty, segW, th, 8);
      ctx.fill();
    }
    drawVectorIcon(ctx, t.icon, tx + 13, ty + th / 2, 12, isAct ? '#fde047' : '#065f46', 2);
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = isAct ? '#ecfdf5' : '#064e3b';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + 24, ty + th / 2 + 0.5, segW - 26);
    hits.add(tx, ty, segW, th, () => {
      soundFX.playClick();
      hs.mistModalTab = t.id;
    });
  });
  by += tabH + 8;

  const contentBottom = my + mh - 12;

  const bankLoot = (exp, ratio = 1) => {
    const gainedHerbs = {
      moonleaf: Math.round((exp.bagHerbs.moonleaf || 0) * ratio),
      sunspore: Math.round((exp.bagHerbs.sunspore || 0) * ratio),
      abyssmoss: Math.round((exp.bagHerbs.abyssmoss || 0) * ratio),
    };
    const gainedSamples = {};
    Object.keys(exp.bagSamples).forEach((k) => {
      gainedSamples[k] = Math.round((exp.bagSamples[k] || 0) * ratio);
    });
    lobby.onUpdateSave((prev) => {
      const nh = { ...(prev.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 }) };
      Object.keys(gainedHerbs).forEach((k) => {
        nh[k] = (nh[k] || 0) + gainedHerbs[k];
      });
      const ns = { ...(prev.mistSamples || { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 }) };
      Object.keys(gainedSamples).forEach((k) => {
        ns[k] = (ns[k] || 0) + gainedSamples[k];
      });
      return {
        ...prev,
        mistHerbs: nh,
        mistSamples: ns,
        mistExpeditionsCleared: (prev.mistExpeditionsCleared || 0) + 1,
      };
    });
    const totalItems =
      gainedHerbs.moonleaf +
      gainedHerbs.sunspore +
      gainedHerbs.abyssmoss +
      Object.values(gainedSamples).reduce((a, b) => a + b, 0);
    lobby.showToast(
      ratio < 1
        ? `紧急撤离带回 60% 采集物（共 ${totalItems} 份）`
        : `安全撤离成功！带回全部 ${totalItems} 份草药与样本`
    );
    hs.mistExpedition = null;
  };

  if (activeTab === 'explore') {
    const exp = hs.mistExpedition;
    if (!exp) {
      const cardH = Math.min(276, contentBottom - by - 20);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, cardH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      drawVectorIcon(ctx, 'leaf', bx + bw / 2, by + 44, 34, '#059669', 2.4);
      ctx.font = `900 15px ${FONT_STACK}`;
      ctx.fillStyle = '#064e3b';
      ctx.fillText('深入战争迷雾 · 采集样本与灵草', bx + bw / 2, by + 84);

      ctx.font = `600 11px ${FONT_STACK}`;
      ctx.fillStyle = '#475569';
      ctx.fillText('6×6 迷雾格子探险：每步消耗 1 火把并揭开周遭视野', bx + bw / 2, by + 110);
      ctx.fillText('采集草药与各章节怪物样本 · 避开或硬抗毒荆陷阱', bx + bw / 2, by + 130);
      ctx.fillText('可随时「安全撤离」带回 100% 战利品用于研究与炼药', bx + bw / 2, by + 150);

      const costStamina = dailyStaminaLeft > 0 ? 3 : 0;
      const costGems = dailyStaminaLeft > 0 ? 0 : 20;
      const canEnter = dailyLeft > 0;
      const startY = by + cardH - 52;
      const startPy = draw3DButton(ctx, bx + 16, startY, bw - 32, 40, {
        radius: 11,
        topColor: !canEnter ? '#94a3b8' : costGems > 0 ? '#3b82f6' : '#10b981',
        bottomColor: !canEnter ? '#64748b' : costGems > 0 ? '#1d4ed8' : '#047857',
        borderColor: costGems > 0 ? '#1e3a8a' : '#064e3b',
        borderWidth: 2,
        lipColor: costGems > 0 ? '#1e3a8a' : '#064e3b',
        lipDepth: 3,
        gloss: canEnter,
      });
      drawOutlinedText(
        ctx,
        !canEnter
          ? `今日迷雾探险已达上限 (${dailyUsed}/${dailyMax}) · 明日刷新`
          : costStamina > 0
            ? `消耗 ${costStamina} 体力进入迷雾（剩余 ${dailyLeft}/${dailyMax}）`
            : `消耗 ${costGems} 钻石进入迷雾（剩余 ${dailyLeft}/${dailyMax}）`,
        bx + bw / 2,
        startPy + 22,
        {
          font: `800 12px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: costGems > 0 ? '#1e3a8a' : '#064e3b',
          lineWidth: 2.6,
        }
      );
      hits.add(bx + 16, startY, bw - 32, 43, () => {
        if (!canEnter) {
          lobby.showToast('迷雾深林今日探险次数已满，明日刷新！');
          return;
        }
        if (costStamina > 0 && (save.stamina || 0) < costStamina) {
          lobby.showToast(`第 ${dailyUsed + 1} 次冒险需要 ${costStamina} 点体力！`);
          return;
        }
        if (costGems > 0 && (save.gems || 0) < costGems) {
          lobby.showToast(`第 ${dailyUsed + 1} 次冒险需要 ${costGems} 钻石！`);
          return;
        }
        soundFX.playClick();
        hs.mistExpedition = createMistExpedition(save.maxUnlockedStage || 10);
        lobby.onUpdateSave((prev) => {
          const next = costStamina > 0 ? spendBattleStamina(prev, costStamina) : { ...prev };
          if (costGems > 0) {
            next.gems = Math.max(0, (Number.isFinite(Number(prev.gems)) ? Number(prev.gems) : 0) - costGems);
          }
          next.mistDailyFreeUsed = (prev.mistDailyFreeUsed || 0) + 1;
          return next;
        });
      });
    } else {
      // Status bar
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = '#065f46';
      ctx.fillText(
        `火把 ${exp.torch}  ·  生命 ${exp.hp}/3  ·  草药 ${(exp.bagHerbs.moonleaf || 0) + (exp.bagHerbs.sunspore || 0) + (exp.bagHerbs.abyssmoss || 0)}  ·  样本 ${Object.values(exp.bagSamples).reduce((a, b) => a + b, 0)}`,
        bx + 2,
        by + 14,
        bw - 4
      );
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = '#047857';
      ctx.fillText(exp.logText, bx + 2, by + 29, bw - 4);
      by += 36;

      const cellSz = Math.min(46, Math.floor((bw - 18) / 6));
      const gap = 3;
      const gridPx = cellSz * 6 + gap * 5;
      const gx = bx + (bw - gridPx) / 2;
      const gy = by;

      for (let ry = 0; ry < 6; ry++) {
        for (let rx = 0; rx < 6; rx++) {
          const cell = exp.grid[ry][rx];
          const cx = gx + rx * (cellSz + gap);
          const cy = gy + ry * (cellSz + gap);
          const isPlayer = exp.px === rx && exp.py === ry;
          const isAdj = Math.abs(rx - exp.px) + Math.abs(ry - exp.py) === 1;

          if (!cell.revealed) {
            ctx.fillStyle = isAdj ? '#1e3a2f' : '#0f241d';
            ctx.strokeStyle = isAdj ? '#34d399' : '#14532d';
            ctx.lineWidth = isAdj ? 1.8 : 1;
          } else {
            ctx.fillStyle = isPlayer
              ? '#059669'
              : cell.cleared
                ? '#dcfce7'
                : cell.type === 'trap'
                  ? '#fee2e2'
                  : cell.type === 'chest'
                    ? '#fef3c7'
                    : '#ecfdf5';
            ctx.strokeStyle = isPlayer ? '#fde047' : isAdj ? '#10b981' : '#86efac';
            ctx.lineWidth = isPlayer || isAdj ? 2 : 1.1;
          }
          ctx.beginPath();
          ctx.roundRect(cx, cy, cellSz, cellSz, 7);
          ctx.fill();
          ctx.stroke();

          if (isPlayer) {
            drawVectorIcon(ctx, 'compass', cx + cellSz / 2, cy + cellSz / 2, 18, '#fef08a', 2.2);
          } else if (cell.revealed && !cell.cleared) {
            if (cell.type === 'herb') {
              drawVectorIcon(
                ctx,
                'leaf',
                cx + cellSz / 2,
                cy + cellSz / 2,
                16,
                MIST_HERB_META[cell.herbTier].color,
                2
              );
            } else if (cell.type === 'sample') {
              drawVectorIcon(ctx, 'flask', cx + cellSz / 2, cy + cellSz / 2, 16, '#0284c7', 2);
            } else if (cell.type === 'trap') {
              drawVectorIcon(ctx, 'flame', cx + cellSz / 2, cy + cellSz / 2, 16, '#dc2626', 2);
            } else if (cell.type === 'shrine') {
              drawVectorIcon(ctx, 'heart', cx + cellSz / 2, cy + cellSz / 2, 15, '#16a34a', 2);
            } else if (cell.type === 'chest') {
              drawVectorIcon(ctx, 'gem', cx + cellSz / 2, cy + cellSz / 2, 17, '#d97706', 2);
            }
          } else if (!cell.revealed && isAdj) {
            ctx.fillStyle = 'rgba(167, 243, 208, 0.45)';
            ctx.beginPath();
            ctx.arc(cx + cellSz / 2, cy + cellSz / 2, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          if (isAdj && !exp.ended && exp.torch > 0 && exp.hp > 0) {
            hits.add(cx, cy, cellSz, cellSz, () => {
              soundFX.playClick();
              exp.px = rx;
              exp.py = ry;
              exp.torch = Math.max(0, exp.torch - 1);
              cell.revealed = true;
              // Reveal cardinal neighbors slightly if not yet revealed (actually reveal all adjacent to simulate lantern light)
              [
                [rx + 1, ry],
                [rx - 1, ry],
                [rx, ry + 1],
                [rx, ry - 1],
              ].forEach(([nx, ny]) => {
                if (nx >= 0 && nx < 6 && ny >= 0 && ny < 6) exp.grid[ny][nx].revealed = true;
              });

              if (!cell.cleared) {
                cell.cleared = true;
                if (cell.type === 'herb') {
                  const amt = 2 + Math.floor(Math.random() * 2);
                  exp.bagHerbs[cell.herbTier] = (exp.bagHerbs[cell.herbTier] || 0) + amt;
                  exp.logText = `采获 ${MIST_HERB_META[cell.herbTier].name} ×${amt}`;
                } else if (cell.type === 'sample') {
                  const amt = 1 + (Math.random() < 0.35 ? 1 : 0);
                  exp.bagSamples[cell.sampleKey] = (exp.bagSamples[cell.sampleKey] || 0) + amt;
                  const chNum = cell.sampleKey.replace('map', '');
                  exp.logText = `收集 第${chNum}章生态样本 ×${amt}`;
                } else if (cell.type === 'shrine') {
                  exp.torch += 3;
                  exp.hp = Math.min(3, exp.hp + 1);
                  exp.logText = '营火神龛！火把 +3 · 生命 +1';
                } else if (cell.type === 'trap') {
                  exp.hp = Math.max(0, exp.hp - 1);
                  exp.bagSamples[cell.sampleKey] = (exp.bagSamples[cell.sampleKey] || 0) + 1;
                  exp.logText = '遭遇迷雾毒荆 (-1命)，反击夺得生态样本 ×1';
                } else if (cell.type === 'chest') {
                  exp.bagHerbs.sunspore += 3;
                  exp.bagHerbs.abyssmoss += 2;
                  exp.bagSamples[cell.sampleKey] = (exp.bagSamples[cell.sampleKey] || 0) + 2;
                  exp.logText = '开启秘林古箱！荧光孢子+3 幽渊灵芝+2 样本+2';
                } else {
                  exp.logText = '安全的林间空地';
                }
              }

              if (exp.hp <= 0) {
                bankLoot(exp, 0.6);
              } else if (exp.torch <= 0) {
                bankLoot(exp, 1.0);
              }
            });
          }
        }
      }

      const btnY = Math.min(contentBottom - 40, gy + gridPx + 10);
      const exPy = draw3DButton(ctx, bx, btnY, bw, 38, {
        radius: 10,
        topColor: '#f59e0b',
        bottomColor: '#d97706',
        borderColor: '#451a03',
        borderWidth: 2,
        lipColor: '#451a03',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(ctx, '安全撤离 · 全额带回当前采集物', bx + bw / 2, exPy + 20, {
        font: `800 12.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#451a03',
        lineWidth: 2.5,
      });
      hits.add(bx, btnY, bw, 41, () => {
        soundFX.playClick();
        bankLoot(exp, 1.0);
      });
    }
  } else if (activeTab === 'research') {
    const listY = by;
    const listH = Math.max(120, contentBottom - listY);
    const cardH = 82;
    const gap = 8;
    const totalH = MIST_RESEARCH_CONFIGS.length * (cardH + gap);
    hs.mistResearchScroll.maxScroll = Math.max(0, totalH - listH);
    hs.mistResearchScroll.offset = Math.min(
      hs.mistResearchScroll.offset,
      hs.mistResearchScroll.maxScroll
    );

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, listY, bw, listH, 10);
    ctx.clip();

    MIST_RESEARCH_CONFIGS.forEach((cfg, idx) => {
      const cy = listY + idx * (cardH + gap) - hs.mistResearchScroll.offset;
      if (cy + cardH < listY || cy > listY + listH) return;

      const curLv = Math.max(0, Math.min(5, research[cfg.key] || 0));
      const curSamples = samples[cfg.key] || 0;
      const isMax = curLv >= 5;
      const cost = getResearchUpgradeCost(curLv + 1);
      const canUp =
        !isMax &&
        curSamples >= cost.samples &&
        (herbs.moonleaf || 0) >= cost.moonleaf &&
        (herbs.sunspore || 0) >= cost.sunspore &&
        (herbs.abyssmoss || 0) >= cost.abyssmoss;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = cfg.accentColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, cardH, 11);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 12.5px ${FONT_STACK}`;
      ctx.fillStyle = '#064e3b';
      ctx.fillText(`${cfg.title}  Lv.${curLv}/5`, bx + 12, cy + 21, bw - 110);

      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`${cfg.targetChapter} · 样本 ${curSamples}`, bx + 12, cy + 38, bw - 110);

      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#059669';
      ctx.fillText(
        curLv > 0 ? cfg.effectDesc(curLv) : `未解析 · 升至Lv1: ${cfg.effectDesc(1)}`,
        bx + 12,
        cy + 56,
        bw - 110
      );

      if (!isMax) {
        ctx.font = `600 9.5px ${FONT_NUM}`;
        ctx.fillStyle = '#64748b';
        const costTxt = `需 样本${cost.samples} 苔${cost.moonleaf}${cost.sunspore ? ` 孢${cost.sunspore}` : ''}${cost.abyssmoss ? ` 芝${cost.abyssmoss}` : ''}`;
        ctx.fillText(costTxt, bx + 12, cy + 72, bw - 110);
      }

      const bW = 84;
      const bH = 34;
      const bX = bx + bw - bW - 10;
      const bY = cy + (cardH - bH) / 2;
      const bPy = draw3DButton(ctx, bX, bY, bW, bH, {
        radius: 9,
        topColor: isMax ? '#94a3b8' : canUp ? '#10b981' : '#cbd5e1',
        bottomColor: isMax ? '#64748b' : canUp ? '#047857' : '#94a3b8',
        borderColor: '#064e3b',
        borderWidth: 1.5,
        lipColor: '#064e3b',
        lipDepth: 2,
        gloss: canUp,
      });
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(isMax ? '已满级' : '解析升级', bX + bW / 2, bPy + 21);

      if (!isMax && cy >= listY - 20 && cy + cardH <= listY + listH + 20) {
        hits.add(bX, Math.max(listY, bY), bW, bH + 2, () => {
          if (!canUp) {
            lobby.showToast('对应样本或草药不足，先去迷雾探险采集吧！');
            return;
          }
          soundFX.playUpgrade?.() || soundFX.playClick();
          lobby.onUpdateSave((prev) => {
            const ph = { ...(prev.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 }) };
            const ps = { ...(prev.mistSamples || { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 }) };
            const pr = { ...(prev.mistResearchLevels || { map2: 0, map3: 0, map4: 0, map5: 0, map6: 0 }) };
            ph.moonleaf = Math.max(0, (ph.moonleaf || 0) - cost.moonleaf);
            ph.sunspore = Math.max(0, (ph.sunspore || 0) - cost.sunspore);
            ph.abyssmoss = Math.max(0, (ph.abyssmoss || 0) - cost.abyssmoss);
            ps[cfg.key] = Math.max(0, (ps[cfg.key] || 0) - cost.samples);
            pr[cfg.key] = Math.min(5, (pr[cfg.key] || 0) + 1);
            return { ...prev, mistHerbs: ph, mistSamples: ps, mistResearchLevels: pr };
          });
          lobby.showToast(`「${cfg.title}」升至 Lv.${curLv + 1}！`);
        });
      }
    });
    ctx.restore();
    hits.addScroll(bx, listY, bw, listH, hs.mistResearchScroll);
  } else {
    // Tab 3: Alchemy Potions
    const cardH = Math.min(88, Math.floor((contentBottom - by - 24) / FOREST_POTIONS.length));
    const gap = 7;
    FOREST_POTIONS.forEach((pot, idx) => {
      const cy = by + idx * (cardH + gap);
      const isUnlocked = unlockedPotions.includes(pot.id);
      const isEquipped = equippedPotion === pot.id;
      const canCraft =
        !isUnlocked &&
        (herbs.moonleaf || 0) >= (pot.craftCost.moonleaf || 0) &&
        (herbs.sunspore || 0) >= (pot.craftCost.sunspore || 0) &&
        (herbs.abyssmoss || 0) >= (pot.craftCost.abyssmoss || 0);

      ctx.fillStyle = isEquipped ? '#ecfdf5' : '#ffffff';
      ctx.strokeStyle = isEquipped ? '#10b981' : pot.accentColor;
      ctx.lineWidth = isEquipped ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, cardH, 11);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `900 12.5px ${FONT_STACK}`;
      ctx.fillStyle = '#064e3b';
      ctx.fillText(`${pot.name}（${pot.subtitle}）`, bx + 12, cy + 20, bw - 105);

      ctx.font = `600 10px ${FONT_STACK}`;
      ctx.fillStyle = '#334155';
      ctx.fillText(pot.effectDesc, bx + 12, cy + 40, bw - 105);

      if (!isUnlocked) {
        const cTxt = `配方: ${pot.craftCost.moonleaf ? `苔叶${pot.craftCost.moonleaf} ` : ''}${pot.craftCost.sunspore ? `孢子${pot.craftCost.sunspore} ` : ''}${pot.craftCost.abyssmoss ? `灵芝${pot.craftCost.abyssmoss}` : ''}`;
        ctx.font = `700 9.5px ${FONT_NUM}`;
        ctx.fillStyle = '#64748b';
        ctx.fillText(cTxt, bx + 12, cy + 62, bw - 105);
      } else {
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.fillStyle = isEquipped ? '#059669' : '#0284c7';
        ctx.fillText(isEquipped ? '● 当前战前已装备生效' : '○ 已调配 · 点击右侧装备', bx + 12, cy + 62);
      }

      const bW = 80;
      const bH = 34;
      const bX = bx + bw - bW - 10;
      const bY = cy + (cardH - bH) / 2;
      const bPy = draw3DButton(ctx, bX, bY, bW, bH, {
        radius: 9,
        topColor: isEquipped ? '#fbbf24' : isUnlocked ? '#38bdf8' : canCraft ? '#10b981' : '#cbd5e1',
        bottomColor: isEquipped ? '#d97706' : isUnlocked ? '#0284c7' : canCraft ? '#047857' : '#94a3b8',
        borderColor: '#064e3b',
        borderWidth: 1.5,
        lipColor: '#064e3b',
        lipDepth: 2,
        gloss: isUnlocked || canCraft,
      });
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(isEquipped ? '已装备' : isUnlocked ? '装备' : '配制', bX + bW / 2, bPy + 21);

      hits.add(bX, bY, bW, bH + 2, () => {
        if (!isUnlocked) {
          if (!canCraft) {
            lobby.showToast('炼金草药不足，快去迷雾探险采集！');
            return;
          }
          soundFX.playUpgrade?.() || soundFX.playClick();
          lobby.onUpdateSave((prev) => {
            const ph = { ...(prev.mistHerbs || { moonleaf: 0, sunspore: 0, abyssmoss: 0 }) };
            ph.moonleaf = Math.max(0, (ph.moonleaf || 0) - (pot.craftCost.moonleaf || 0));
            ph.sunspore = Math.max(0, (ph.sunspore || 0) - (pot.craftCost.sunspore || 0));
            ph.abyssmoss = Math.max(0, (ph.abyssmoss || 0) - (pot.craftCost.abyssmoss || 0));
            return {
              ...prev,
              mistHerbs: ph,
              mistUnlockedPotions: Array.from(new Set([...(prev.mistUnlockedPotions || []), pot.id])),
              mistEquippedPotion: pot.id,
            };
          });
          lobby.showToast(`调配并装备「${pot.name}」！`);
        } else {
          soundFX.playClick();
          lobby.onUpdateSave((prev) => ({
            ...prev,
            mistEquippedPotion: isEquipped ? null : pot.id,
          }));
          lobby.showToast(isEquipped ? `已卸下「${pot.name}」` : `已装备「${pot.name}」`);
        }
      });
    });
  }
}
