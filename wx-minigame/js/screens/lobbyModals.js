const {
  ADS_ENABLED,
  CHECK_IN_REWARDS,
  HEROES,
  HERO_ORDER,
  NPCS,
  STAMINA_REGEN_MINUTES,
  getWeaponShardsRequired,
  getWeaponUpgradeCoins,
} = require('../data/gameData');
const { getStaminaRegenStatus } = require('../utils/staminaSystem');
const { soundFX } = require('../utils/sound');
const { getShopGraphic, getSprite } = require('../utils/spriteLoader');
const {
  FONT_NUM,
  FONT_STACK,
  draw3DButton,
  drawChestGraphic,
  drawHeroIcon,
  drawNpcIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawShardIcon,
  drawVectorIcon,
  makeLinearGradient,
  wrapLines,
  getLobbyModalBounds,
  computeModalBox,
  drawTutorialGuideArrow,
} = require('../utils/canvasUi');
const { formatCloudTime } = require('../utils/cloudSave');
const { renderHomelandModals } = require('./idleModal');

function renderLobbyModals(ctx, W, H, hits, lobby) {
  const { save, todayKey } = lobby;
  const modalKey = `${lobby.modal || ''}:${lobby.selectedHeroInspect || ''}:${Boolean(lobby.rewardShowcase)}`;
  if (lobby._lastModalKey !== modalKey) {
    lobby._lastModalKey = modalKey;
    if (lobby.heroInspectScroll) lobby.heroInspectScroll.offset = 0;
    if (lobby.helpModalScroll) lobby.helpModalScroll.offset = 0;
    if (lobby.rewardScroll) lobby.rewardScroll.offset = 0;
  }

  // 1. Selected Hero Inspect Modal
  if (lobby.selectedHeroInspect) {
    renderHeroInspectModal(ctx, W, H, hits, lobby);
  }

  // 2. Utility Modal (SETTINGS / CHECKIN / CHAPTER_INFO / CODEX / PROFILE / SHOP_HELP / WEAPON_HELP)
  if (lobby.modal && lobby.modal !== 'NONE') {
    renderUtilityModal(ctx, W, H, hits, lobby);
  }

  // 2b. Homeland Modals (Roster / Inspect NPC / Landmark / Rules)
  if (lobby.activeTab === 'IDLE') {
    renderHomelandModals(ctx, W, H, hits, lobby);
  }

  // 3. Diamond Pack Confirm Modal
  if (lobby.pendingDiamondPack) {
    renderDiamondConfirmModal(ctx, W, H, hits, lobby);
  }

  // 4. Rewarded Ad Modal
  if (ADS_ENABLED && lobby.pendingAdAction) {
    renderAdModal(ctx, W, H, hits, lobby);
  }

  // 5. Reward Showcase Modal
  if (lobby.rewardShowcase) {
    renderRewardShowcaseModal(ctx, W, H, hits, lobby);
  }

  // 6. Floating Toast
  if (lobby.toastMsg && lobby.toastTimer > 0) {
    const { minTop } = getLobbyModalBounds(W, H, lobby);
    ctx.save();
    ctx.font = `700 12px ${FONT_STACK}`;
    const tw = Math.min(W - 36, Math.max(140, ctx.measureText(lobby.toastMsg).width + 32));
    const tx = (W - tw) / 2;
    const ty = minTop + 2;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, 34, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lobby.toastMsg, W / 2, ty + 17, tw - 16);
    ctx.restore();
  }
}

function renderHeroInspectModal(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const heroId = lobby.selectedHeroInspect;
  const hero = HEROES[heroId];
  const unlocked = save.unlockedHeroes.includes(heroId);
  const lv = save.heroLevels[heroId] || 1;
  const shards = (save.weaponShards && save.weaponShards[heroId]) || 0;
  const reqShards = getWeaponShardsRequired(lv);
  const coinCost = getWeaponUpgradeCoins(heroId, lv);
  const curSlotIdx = save.equippedSlots.indexOf(heroId);
  const canUpgrade = unlocked && shards >= reqShards && save.coins >= coinCost;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    lobby.selectedHeroInspect = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const preMw = Math.min(340, Math.max(200, W - 28));
  ctx.font = `600 12px ${FONT_STACK}`;
  const descLines = wrapLines(ctx, hero.description, preMw - 44);
  const descH = Math.max(38, descLines.length * 17 + 16);
  const showCloseGuide =
    save.tutorialStep === 'FORCE_UPGRADE' && Boolean(save.tutorialUpgradedInForce);
  const desiredH = (unlocked ? 388 : 344) + descH - 38;
  const { mx, my, mw, mh } = computeModalBox(W, H, 340, desiredH, {
    minMarginX: 14,
    minTop,
    maxBot,
  });

  // Stop backdrop click inside card
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, '#1e293b'],
    [1, '#0f172a'],
  ]);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 18);
  ctx.fill();
  ctx.stroke();

  // Header icon & info
  ctx.fillStyle = 'rgba(2, 6, 23, 0.7)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(mx + 16, my + 16, 56, 56, 14);
  ctx.fill();
  ctx.stroke();
  drawHeroIcon(ctx, heroId, mx + 44, my + 44, 46);

  ctx.font = `800 16px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(hero.name, mx + 84, my + 27);

  const rarityLabel =
    hero.rarity === 'mythic'
      ? '神话红卡'
      : hero.rarity === 'rare'
        ? '稀有金卡'
        : hero.rarity === 'epic'
          ? '史诗紫卡'
          : hero.rarity === 'uncommon'
            ? '精良蓝卡'
            : '普通绿卡';
  const rarityColor =
    hero.rarity === 'mythic'
      ? '#fda4af'
      : hero.rarity === 'rare'
        ? '#fcd34d'
        : hero.rarity === 'epic'
          ? '#d8b4fe'
          : hero.rarity === 'uncommon'
            ? '#7dd3fc'
            : '#bef264';

  // Close btn position computed before tagX to avoid overlap
  const cx = mx + mw - 42;
  const cy = my + 14;

  const nameW = ctx.measureText(hero.name).width;
  ctx.font = `800 10px ${FONT_STACK}`;
  const tagX = Math.min(mx + 88 + nameW, cx - 56);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = rarityColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(tagX, my + 18, 52, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = rarityColor;
  ctx.textAlign = 'center';
  ctx.fillText(rarityLabel, tagX + 26, my + 27);

  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#67e8f9';
  ctx.textAlign = 'left';
  ctx.fillText(
    `${hero.role}${unlocked ? ` · Lv.${lv}` : ''} (${hero.canStarter ? '可首发' : '非首发·2~4号位'})`,
    mx + 84,
    my + 53,
    mw - 124
  );

  // Close btn
  if (showCloseGuide) {
    const pulse = 0.65 + Math.sin(lobby.animTime * 6) * 0.35;
    ctx.save();
    ctx.fillStyle = `rgba(245, 158, 11, ${0.22 + pulse * 0.14})`;
    ctx.strokeStyle = `rgba(253, 224, 71, ${0.65 + pulse * 0.35})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(cx - 2, cy - 2, 32, 32, 10);
    ctx.fill();
    ctx.stroke();

    const pillBob = Math.sin(lobby.animTime * 6.5) * 3;
    const pillW = 96;
    const pillH = 20;
    const pillX = cx - pillW - 8 + pillBob;
    const pillY = cy + 4;
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 10px ${FONT_STACK}`;
    ctx.fillStyle = '#3b1e0a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('点此关闭回家园 →', pillX + pillW / 2, pillY + pillH / 2 + 0.5);
    ctx.restore();
    drawVectorIcon(ctx, 'close', cx + 14, cy + 14, 15, '#fde68a', 2.4);
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(cx, cy, 28, 28, 8);
    ctx.fill();
    drawVectorIcon(ctx, 'close', cx + 14, cy + 14, 15, '#94a3b8', 2.2);
  }
  hits.add(cx - 4, cy - 4, 36, 36, () => {
    lobby.selectedHeroInspect = null;
  });

  // Scrollable body viewport when modal height is clamped on compact screens
  const bodyViewY = my + 80;
  const bodyViewH = Math.max(80, my + mh - bodyViewY - 12);
  const bodyContentH = desiredH - 92;
  if (!lobby.heroInspectScroll) lobby.heroInspectScroll = { offset: 0, maxScroll: 0 };
  const bodyOffset = bodyContentH > bodyViewH ? lobby.heroInspectScroll.offset : 0;
  const hitIfBodyVisible = (hx, hy, hw, hh, fn) => {
    const t = Math.max(bodyViewY, hy);
    const b = Math.min(bodyViewY + bodyViewH, hy + hh);
    if (b > t) hits.add(hx, t, hw, b - t, fn);
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(mx + 4, bodyViewY, mw - 8, bodyViewH);
  ctx.clip();

  // Description box
  let y = my + 84 - bodyOffset;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.5)';
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 16, y, mw - 32, descH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = `600 12px ${FONT_STACK}`;
  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'left';
  descLines.forEach((ln, idx) => {
    ctx.fillText(ln, mx + 26, y + 15 + idx * 17);
  });
  y += descH + 10;

  // Mechanic & Upgrade rows
  const drawInfoRow = (label, val, valColor) => {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
    ctx.beginPath();
    ctx.roundRect(mx + 16, y, mw - 32, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText(label, mx + 26, y + 14);
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = valColor;
    ctx.textAlign = 'right';
    ctx.fillText(val, mx + mw - 26, y + 14, mw - 110);
    y += 33;
  };
  drawInfoRow('攻击机制', hero.attackSummary, '#fde68a');
  drawInfoRow('升级成长', hero.upgradeSummary, '#6ee7b7');
  y += 4;

  // Stat boxes
  const statW = (mw - 40) / 2;
  const statDmg = Math.round(hero.baseDamage * (1 + (lv - 1) * 0.22));
  ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
  ctx.beginPath();
  ctx.roundRect(mx + 16, y, statW, 46, 12);
  ctx.roundRect(mx + 24 + statW, y, statW, 46, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = `600 10px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText('单发面板伤害', mx + 26, y + 14);
  ctx.font = `800 15px ${FONT_NUM}`;
  ctx.fillStyle = '#fcd34d';
  ctx.fillText(`${statDmg}`, mx + 26, y + 33);

  ctx.font = `600 10px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('当前碎片进度', mx + 34 + statW, y + 14);
  drawShardIcon(ctx, mx + 41 + statW, y + 33, 14);
  ctx.font = `800 15px ${FONT_NUM}`;
  ctx.fillStyle = '#bef264';
  ctx.fillText(`${shards}/${reqShards}`, mx + 52 + statW, y + 33);
  y += 58;

  if (unlocked) {
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText(
      hero.canStarter
        ? '上阵位部署（1号位为局内首发武器）'
        : '上阵位部署（辅助/技能型武器不可担任1号首发）',
      mx + 16,
      y
    );
    y += 14;

    const slotW = (mw - 32 - 18) / 4;
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const sx = mx + 16 + sIdx * (slotW + 6);
      const isHere = curSlotIdx === sIdx;
      const blockedStarter = sIdx === 0 && !hero.canStarter;
      const targetId = save.equippedSlots[sIdx];
      const blockedSwap =
        curSlotIdx === 0 && sIdx > 0 && !!targetId && !HEROES[targetId].canStarter;
      const isBlocked = blockedStarter || blockedSwap;

      ctx.fillStyle = isHere ? '#10b981' : isBlocked ? 'rgba(15,23,42,0.75)' : '#1e293b';
      ctx.strokeStyle = isHere ? '#6ee7b7' : isBlocked ? '#334155' : '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx, y, slotW, 28, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = isHere ? '#020617' : isBlocked ? '#64748b' : '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(
        blockedStarter ? '不可首发' : sIdx === 0 ? '1号首发' : `${sIdx + 1}号位`,
        sx + slotW / 2,
        y + 14
      );
      hitIfBodyVisible(sx, y, slotW, 28, () => lobby.handleEquipToSlot(heroId, sIdx));
    }
    y += 40;

    // Upgrade button
    const btnX = mx + 16;
    const btnW = mw - 32;
    const btnH = 40;
    const py = draw3DButton(ctx, btnX, y, btnW, btnH, {
      radius: 12,
      topColor: canUpgrade ? '#4ade80' : '#fcd34d',
      bottomColor: canUpgrade ? '#16a34a' : '#f59e0b',
      borderColor: canUpgrade ? '#0b0d14' : '#451a03',
      borderWidth: 2,
      lipColor: canUpgrade ? '#14532d' : '#78350f',
      lipDepth: 3,
    });

    if (canUpgrade) {
      drawOutlinedText(
        ctx,
        `升级武器  (碎片 ${reqShards} + 金币 ${coinCost})`,
        btnX + btnW / 2,
        py + btnH / 2,
        { font: `800 13px ${FONT_STACK}`, lineWidth: 3 }
      );
    } else {
      ctx.font = `800 13px ${FONT_STACK}`;
      ctx.fillStyle = '#020617';
      ctx.textAlign = 'center';
      ctx.fillText(`升级武器  (碎片 ${reqShards} + 金币 ${coinCost})`, btnX + btnW / 2, py + btnH / 2);
    }
    hitIfBodyVisible(btnX, y, btnW, btnH, () => lobby.handleUpgradeHero(heroId));

    const showUpgradeArrow =
      save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce && canUpgrade;
    if (showUpgradeArrow) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(btnX - 3, y - 3, btnW + 6, btnH + 6, 14);
      ctx.stroke();
      ctx.restore();
      drawTutorialGuideArrow(ctx, btnX + btnW / 2, y - 4, '点击升级武器！', lobby.animTime, {
        maxW: W,
      });
    }
  } else {
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.fillText(`解锁方式：${hero.unlockNote}（或集齐 ${reqShards} 碎片解锁）`, W / 2, y + 8, mw - 28);
    y += 26;

    const btnX = mx + 16;
    const btnW = mw - 32;
    const btnH = 40;
    if (shards >= reqShards) {
      const py = draw3DButton(ctx, btnX, y, btnW, btnH, {
        radius: 12,
        topColor: '#4ade80',
        bottomColor: '#16a34a',
        borderColor: '#0b0d14',
        borderWidth: 2,
        lipColor: '#14532d',
        lipDepth: 3,
      });
      drawOutlinedText(ctx, `消耗 ${reqShards} 碎片立即解锁`, btnX + btnW / 2, py + btnH / 2, {
        font: `800 14px ${FONT_STACK}`,
      });
      hitIfBodyVisible(btnX, y, btnW, btnH, () => lobby.handleUnlockByShards(heroId));
    } else {
      const py = draw3DButton(ctx, btnX, y, btnW, btnH, {
        radius: 12,
        topColor: '#38bdf8',
        bottomColor: '#2563eb',
        borderColor: '#0b0d14',
        borderWidth: 2,
        lipColor: '#1e3a8a',
        lipDepth: 3,
      });
      drawOutlinedText(
        ctx,
        hero.unlockStage
          ? `返回家园出击第 ${hero.unlockStage} 关`
          : lobby.hasShopUnlocked
            ? '前往宝箱商店抽卡解锁'
            : '通关第 5 关解锁珍宝商店抽卡',
        btnX + btnW / 2,
        py + btnH / 2,
        { font: `800 13px ${FONT_STACK}` }
      );
      hitIfBodyVisible(btnX, y, btnW, btnH, () => {
        if (!hero.unlockStage && !lobby.hasShopUnlocked) {
          soundFX.playDamage();
          lobby.showToast('通关第 5 关解锁珍宝商店后即可抽卡获取');
          return;
        }
        soundFX.playClick();
        lobby.selectedHeroInspect = null;
        lobby.activeTab = hero.unlockStage ? 'IDLE' : 'SHOP';
      });
    }
  }
  ctx.restore();
  if (bodyContentH > bodyViewH) {
    hits.addScroll(mx + 4, bodyViewY, mw - 8, bodyViewH, lobby.heroInspectScroll, bodyContentH - bodyViewH);
  }
}

function renderUtilityModal(ctx, W, H, hits, lobby) {
  const { save, mapCfg, currentStage, canCheckIn, shopLevel, shopExp, shopExpMax, mapClearedCount, mapProgressPct } = lobby;
  const modal = lobby.modal;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    lobby.modal = 'NONE';
  });

  const { minTop, maxBot, availH } = getLobbyModalBounds(W, H, lobby);
  const preMw = Math.min(368, Math.max(200, W - 26));
  const preBw = preMw - 32;

  let chapterLines = null;
  let chapterBoxH = 0;
  let helpBlocksMeasured = null;
  let desiredH = 320;

  if (modal === 'SETTINGS') desiredH = 434;
  else if (modal === 'CHECKIN') desiredH = 445;
  else if (modal === 'CODEX') desiredH = Math.max(260, Math.round(availH * 0.94));
  else if (modal === 'PROFILE') desiredH = 392;
  else if (modal === 'CHAPTER_INFO') {
    ctx.font = `600 12px ${FONT_STACK}`;
    chapterLines = wrapLines(ctx, mapCfg.description, preBw - 24);
    chapterBoxH = Math.max(40, chapterLines.length * 18 + 20);
    desiredH = 72 + chapterBoxH + 12 + 118 + 18;
  } else if (modal === 'SHOP_HELP' || modal === 'WEAPON_HELP') {
    const rawBlocks =
      modal === 'SHOP_HELP'
        ? [
            {
              title: `当前商店等级：Lv.${shopLevel}（${shopExp}/${shopExpMax}）`,
              text: '每次开启普通宝箱可获得 +100 商店经验，开启史诗宝箱可获得 +300 商店经验。商店等级越高，宝箱内开出的金币数量越多！',
              bg: 'rgba(30, 41, 59, 0.9)',
              border: '#475569',
              tc: '#6ee7b7',
              padTop: 32,
            },
            {
              title: '普通宝箱 · 必出优秀补给',
              text: ADS_ENABLED
                ? '开启可得金币、试炼入场券及多款武器碎片，并有概率直接解锁稀有金色武器（每日可免费看广告开启 3 次）。'
                : '开启可得金币、试炼入场券及多款武器碎片，并有概率直接解锁稀有金色武器。',
              bg: 'rgba(8, 47, 73, 0.55)',
              border: 'rgba(14, 165, 233, 0.45)',
              tc: '#7dd3fc',
              padTop: 32,
            },
            {
              title: '史诗宝箱 · 必出精良强化',
              text: ADS_ENABLED
                ? '开启可得海量金币、试炼券与高阶武器碎片，并有高概率直接解锁稀有或神话红色武器（每日可免费看广告开启 2 次）。'
                : '开启可得海量金币、试炼券与高阶武器碎片，并有高概率直接解锁稀有或神话红色武器。',
              bg: 'rgba(59, 7, 100, 0.55)',
              border: 'rgba(168, 85, 247, 0.45)',
              tc: '#d8b4fe',
              padTop: 32,
            },
          ]
        : [
            {
              title: '上阵槽位与「首发」规则',
              text: '战车共可配置 4 把上阵武器。开局进入战斗时，系统会优先派出 1 号位（首发）武器作战；只有稳定直射型武器可担任首发，召唤、光束、横扫与控场类武器需配置在 2~4 号位，局内击碎黄金宝箱即可陆续召唤助战！',
              bg: 'rgba(30, 41, 59, 0.9)',
              border: '#475569',
              tc: '#fcd34d',
              padTop: 34,
            },
            {
              title: '伤害增强加成来源',
              text: '解锁更多武器图鉴与提升武器等级都会永久提升全队 伤害增强%。点击任意武器卡即可使用武器碎片 + 金币升级，提升穿透数、范围或并发弹幕数量。',
              bg: 'rgba(59, 7, 100, 0.48)',
              border: 'rgba(192, 132, 252, 0.45)',
              tc: '#d8b4fe',
              padTop: 34,
            },
          ];
    ctx.font = `500 11px ${FONT_STACK}`;
    let blocksH = 0;
    helpBlocksMeasured = rawBlocks.map((b) => {
      const lines = wrapLines(ctx, b.text, preBw - 24);
      const bh = b.padTop + lines.length * 16;
      blocksH += bh + 10;
      return { ...b, lines, bh };
    });
    desiredH = 72 + blocksH + 6;
  }

  const { mx, my, mw, mh } = computeModalBox(W, H, 368, desiredH, {
    minMarginX: 13,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  // Modal background & gradient border
  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, '#1e293b'],
    [0.5, '#0f172a'],
    [1, '#020617'],
  ]);
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 24);
  ctx.fill();
  ctx.stroke();

  // Top accent bar
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 24);
  ctx.clip();
  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx + mw, my, [
    [0, '#fbbf24'],
    [0.5, '#fde047'],
    [1, '#22d3ee'],
  ]);
  ctx.fillRect(mx, my, mw, 4);
  ctx.restore();

  // Header
  ctx.fillStyle = 'rgba(251, 191, 36, 0.15)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 16, my + 16, 32, 32, 10);
  ctx.fill();
  ctx.stroke();
  const hIcon =
    modal === 'SETTINGS'
      ? 'settings'
      : modal === 'CHECKIN'
        ? 'gift'
        : modal === 'CHAPTER_INFO'
          ? 'info'
          : modal === 'CODEX'
            ? 'book'
            : modal === 'PROFILE'
              ? 'trophy'
              : 'info';
  drawVectorIcon(ctx, hIcon, mx + 32, my + 32, 16, '#fcd34d', 2.2);

  const titles = {
    SETTINGS: '游戏设置',
    CHECKIN: '七日签到好礼',
    CHAPTER_INFO: `${mapCfg.name} · 第 ${currentStage.globalStage} 关`,
    CODEX: `全${HERO_ORDER.length}款武器图鉴`,
    PROFILE: '指挥官战绩',
    SHOP_HELP: '宝箱与商店等级说明',
    WEAPON_HELP: '上阵武器与伤害增强说明',
  };
  ctx.font = `800 16px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(titles[modal] || '', mx + 58, modal === 'CHECKIN' ? my + 26 : my + 32, mw - 110);

  if (modal === 'CHECKIN') {
    const cnt = save.checkInCount % 7 === 0 && !canCheckIn ? 7 : save.checkInCount % 7;
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`每日登录领补给 · 已累计签到 ${cnt}/7 天`, mx + 58, my + 43);
  }

  // Close Button
  const closeX = mx + mw - 46;
  const closeY = my + 16;
  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(closeX, closeY, 30, 30, 10);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'close', closeX + 15, closeY + 15, 16, '#cbd5e1', 2.2);
  hits.add(closeX - 4, closeY - 4, 38, 38, () => {
    lobby.modal = 'NONE';
  });

  // Divider
  ctx.fillStyle = 'rgba(51, 65, 85, 0.8)';
  ctx.fillRect(mx + 16, my + 58, mw - 32, 1);

  const bx = mx + 16;
  const bw = mw - 32;
  let by = my + 72;

  if (modal === 'SETTINGS') {
    const soundVol = typeof save.soundVolume === 'number' ? save.soundVolume : 0.85;
    const musicVol = typeof save.musicVolume === 'number' ? save.musicVolume : 0.78;
    const soundActive = Boolean(save.soundEnabled) && soundVol > 0.001;
    const musicActive = save.musicEnabled !== false && musicVol > 0.001;
    const soundPct = Math.round((save.soundEnabled ? soundVol : 0) * 100);
    const musicPct = Math.round((save.musicEnabled !== false ? musicVol : 0) * 100);

    const bodyAvail = Math.max(240, my + mh - by - 14);
    const k = Math.min(1, bodyAvail / 348);
    const audioCardH = Math.round(84 * k);
    const gap1 = Math.max(4, Math.round(8 * k));
    const gap2 = Math.max(5, Math.round(10 * k));
    const cloudH = Math.round(104 * k);
    const gap3 = Math.max(6, Math.round(12 * k));
    const resetH = Math.max(30, Math.round(40 * k));

    const drawAudioSliderCard = (opts) => {
      const {
        cardY,
        iconName,
        label,
        active,
        pct,
        accentColor,
        onToggle,
        onSlidePct,
      } = opts;

      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, cardY, bw, audioCardH, 16);
      ctx.fill();
      ctx.stroke();

      const headerRowY = cardY + Math.round(25 * k);
      drawVectorIcon(
        ctx,
        iconName,
        bx + 22,
        headerRowY,
        17,
        active ? accentColor : '#64748b',
        2
      );
      ctx.font = `700 14px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(label, bx + 40, headerRowY);

      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = active ? accentColor : '#64748b';
      ctx.fillText(`${pct}%`, bx + 106, headerRowY);

      const tX = bx + bw - 74;
      const tH = Math.max(24, Math.round(28 * k));
      const tY = cardY + Math.round(10 * k);
      draw3DButton(ctx, tX, tY, 60, tH, {
        radius: 10,
        topColor: active ? '#10b981' : '#334155',
        bottomColor: active ? '#059669' : '#334155',
        borderWidth: 0,
        lipColor: active ? '#065f46' : null,
        lipDepth: active ? 2 : 0,
      });
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = active ? '#020617' : '#cbd5e1';
      ctx.textAlign = 'center';
      ctx.fillText(active ? '开启' : '关闭', tX + 30, tY + tH / 2);
      hits.add(tX, tY, 60, tH, onToggle);

      // Slider track + active fill + thumb
      const trackX = bx + 16;
      const trackW = bw - 32;
      const trackY = cardY + Math.round(58 * k);
      const trackH = 8;
      const ratio = Math.max(0, Math.min(1, pct / 100));
      const fillW = Math.max(0, Math.round(trackW * ratio));
      const knobX = trackX + trackW * ratio;

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(trackX, trackY - trackH / 2, trackW, trackH, 4);
      ctx.fill();

      if (fillW > 0) {
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.roundRect(trackX, trackY - trackH / 2, fillW, trackH, 4);
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = active ? accentColor : '#64748b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(knobX, trackY, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      hits.addSlider(trackX - 10, trackY - 14, trackW + 20, 28, (px) => {
        const r = Math.max(0, Math.min(1, (px - trackX) / trackW));
        const nextPct = Math.round(r * 100);
        if (nextPct !== pct) {
          onSlidePct(nextPct);
        }
      });
    };

    drawAudioSliderCard({
      cardY: by,
      iconName: 'volume',
      label: '战斗音效',
      active: soundActive,
      pct: soundPct,
      accentColor: '#22d3ee',
      onToggle: () => {
        const next = !save.soundEnabled;
        const nextVol = next && soundVol <= 0.01 ? 0.85 : soundVol;
        soundFX.setSoundVolume(nextVol);
        soundFX.setSoundEnabled(next);
        if (next) soundFX.playClick();
        lobby.onUpdateSave((prev) => ({
          ...prev,
          soundEnabled: next,
          soundVolume: nextVol,
        }));
      },
      onSlidePct: (nextPct) => {
        const vol = nextPct / 100;
        const enabled = nextPct > 0;
        soundFX.setSoundVolume(vol);
        soundFX.setSoundEnabled(enabled);
        lobby.onUpdateSave((prev) => ({
          ...prev,
          soundVolume: vol,
          soundEnabled: enabled,
        }));
      },
    });

    by += audioCardH + gap1;
    drawAudioSliderCard({
      cardY: by,
      iconName: 'music',
      label: '背景音乐',
      active: musicActive,
      pct: musicPct,
      accentColor: '#34d399',
      onToggle: () => {
        const next = !(save.musicEnabled !== false);
        const nextVol = next && musicVol <= 0.01 ? 0.45 : musicVol;
        soundFX.setMusicVolume(nextVol);
        soundFX.setMusicEnabled(next);
        soundFX.playClick();
        lobby.onUpdateSave((prev) => ({
          ...prev,
          musicEnabled: next,
          musicVolume: nextVol,
        }));
      },
      onSlidePct: (nextPct) => {
        const vol = nextPct / 100;
        const enabled = nextPct > 0;
        soundFX.setMusicVolume(vol);
        soundFX.setMusicEnabled(enabled);
        lobby.onUpdateSave((prev) => ({
          ...prev,
          musicVolume: vol,
          musicEnabled: enabled,
        }));
      },
    });

    by += audioCardH + gap2;
    // Cloud Save Sync Card (微信云开发)
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, cloudH, 16);
    ctx.fill();
    ctx.stroke();

    const cloudTitleY = by + Math.round(22 * k);
    drawVectorIcon(ctx, 'cloud', bx + 22, cloudTitleY, 18, '#38bdf8', 2);
    ctx.font = `700 14px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText('云端存档同步', bx + 40, cloudTitleY);

    const meta = lobby.cloudMeta;
    const statusLabel =
      meta && meta.exists
        ? `第${meta.stage || 1}关 · ${formatCloudTime(meta.updatedAt)}`
        : '微信云开发';
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(statusLabel, bx + bw - 14, cloudTitleY, 145);

    const halfW = Math.floor((bw - 34) / 2);
    const upX = bx + 12;
    const dlX = upX + halfW + 10;
    const cBtnY = by + Math.round(39 * k);
    const cBtnH = Math.max(28, Math.round(34 * k));

    const upBusy = lobby.cloudBusy === 'upload';
    const dlBusy = lobby.cloudBusy === 'download';

    draw3DButton(ctx, upX, cBtnY, halfW, cBtnH, {
      radius: 10,
      topColor: upBusy ? '#64748b' : '#38bdf8',
      bottomColor: upBusy ? '#475569' : '#0891b2',
      borderWidth: 0,
      lipColor: upBusy ? '#334155' : '#0e7490',
      lipDepth: 2,
    });
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#020617';
    ctx.textAlign = 'center';
    ctx.fillText(upBusy ? '上传中...' : '上传至云端', upX + halfW / 2, cBtnY + cBtnH / 2);
    hits.add(upX, cBtnY, halfW, cBtnH, () => {
      if (lobby.syncUploadCloud) lobby.syncUploadCloud();
    });

    draw3DButton(ctx, dlX, cBtnY, halfW, cBtnH, {
      radius: 10,
      topColor: dlBusy ? '#64748b' : '#fcd34d',
      bottomColor: dlBusy ? '#475569' : '#f59e0b',
      borderWidth: 0,
      lipColor: dlBusy ? '#334155' : '#b45309',
      lipDepth: 2,
    });
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#020617';
    ctx.textAlign = 'center';
    ctx.fillText(dlBusy ? '拉取中...' : '从云端拉取', dlX + halfW / 2, cBtnY + cBtnH / 2);
    hits.add(dlX, cBtnY, halfW, cBtnH, () => {
      if (lobby.syncDownloadCloud) lobby.syncDownloadCloud();
    });

    ctx.font = `600 10.5px ${FONT_STACK}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText(
      lobby.cloudNotice || '可随时将进度同步至微信云数据库或从云端恢复',
      bx + 12,
      by + Math.round(90 * k),
      bw - 24
    );

    by += cloudH + gap3;
    ctx.fillStyle = 'rgba(136, 19, 55, 0.55)';
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, resetH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = '#fecdd3';
    ctx.textAlign = 'center';
    ctx.fillText('重置本地存档进度', bx + bw / 2, by + resetH / 2);
    hits.add(bx, by, bw, resetH, () => {
      lobby.onResetSave();
    });
  } else if (modal === 'CHECKIN') {
    const cycleCount =
      save.checkInCount > 0 && save.checkInCount % 7 === 0 && !canCheckIn
        ? 7
        : save.checkInCount % 7;
    const bodyAvail = Math.max(240, my + mh - by - 14);
    const k = Math.min(1, bodyAvail / 356);

    // 7-day progress bar dots
    const dotH = Math.max(16, Math.round(20 * k));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, dotH, 10);
    ctx.fill();
    ctx.stroke();
    const segW = (bw - 44) / 7;
    for (let i = 0; i < 7; i++) {
      const done = i < cycleCount;
      const active = i === cycleCount && canCheckIn;
      ctx.fillStyle = done ? '#34d399' : active ? '#fbbf24' : '#1e293b';
      ctx.beginPath();
      ctx.roundRect(bx + 10 + i * (segW + 4), by + Math.round((dotH - 6) / 2), segW, 6, 3);
      ctx.fill();
    }
    by += dotH + Math.max(5, Math.round(8 * k));

    // 3x2 Days 1..6
    const cw = (bw - 16) / 3;
    const ch = Math.max(66, Math.round(92 * k));
    const rowGap = Math.max(5, Math.round(8 * k));
    for (let idx = 0; idx < 6; idx++) {
      const item = CHECK_IN_REWARDS[idx];
      const claimed = idx < cycleCount;
      const isToday = idx === cycleCount && canCheckIn;
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = bx + col * (cw + 8);
      const cy = by + row * (ch + rowGap);

      ctx.fillStyle = isToday
        ? 'rgba(245, 158, 11, 0.2)'
        : claimed
          ? 'rgba(6, 78, 59, 0.35)'
          : 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = isToday ? '#fcd34d' : claimed ? 'rgba(16, 185, 129, 0.45)' : 'rgba(51, 65, 85, 0.8)';
      ctx.lineWidth = isToday ? 2 : 1.4;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 14);
      ctx.fill();
      ctx.stroke();

      // Day Pill
      ctx.fillStyle = isToday ? '#fbbf24' : claimed ? 'rgba(16, 185, 129, 0.22)' : 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(cx + 8, cy + Math.round(7 * k), 40, 16, 5);
      ctx.fill();
      ctx.font = `800 10px ${FONT_STACK}`;
      ctx.fillStyle = isToday ? '#020617' : claimed ? '#6ee7b7' : '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(isToday ? '今日' : `第${item.day}天`, cx + 28, cy + Math.round(7 * k) + 8);

      if (claimed) {
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(cx + cw - 15, cy + Math.round(7 * k) + 8, 7.5, 0, Math.PI * 2);
        ctx.fill();
        drawVectorIcon(ctx, 'check', cx + cw - 15, cy + Math.round(7 * k) + 8, 11, '#020617', 2.8);
      }

      const iconType =
        item.type === 'coins' ? 'coin' : item.type === 'stamina' ? 'meat' : item.type === 'gems' ? 'gem' : 'ticket';
      const typeName =
        item.type === 'coins' ? '金币' : item.type === 'stamina' ? '体力' : item.type === 'gems' ? '钻石' : '入场券';

      drawResourceIcon(ctx, iconType, cx + cw / 2, cy + Math.round(ch * 0.48), Math.round(30 * Math.max(0.82, k)));

      ctx.font = `800 13px ${FONT_NUM}`;
      ctx.fillStyle = claimed ? '#cbd5e1' : '#fcd34d';
      ctx.fillText(`×${item.amount}`, cx + cw / 2, cy + Math.round(ch * 0.76));
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(claimed ? '已领取' : typeName, cx + cw / 2, cy + ch - 9);

      if (isToday) {
        hits.add(cx, cy, cw, ch, () => lobby.handleCheckIn());
      }
    }

    by += 2 * (ch + rowGap);
    // Day 7 Banner
    const d7 = CHECK_IN_REWARDS[6];
    const d7Claimed = 6 < cycleCount;
    const d7Today = cycleCount === 6 && canCheckIn;
    const d7H = Math.max(48, Math.round(62 * k));
    ctx.fillStyle = d7Today
      ? 'rgba(245, 158, 11, 0.28)'
      : d7Claimed
        ? 'rgba(6, 78, 59, 0.4)'
        : 'rgba(30, 41, 59, 0.9)';
    ctx.strokeStyle = d7Today ? '#fcd34d' : 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, d7H, 16);
    ctx.fill();
    ctx.stroke();

    drawResourceIcon(ctx, 'coin', bx + 32, by + d7H / 2, Math.round(34 * Math.max(0.8, k)));
    ctx.font = `800 13px ${FONT_STACK}`;
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.fillText('第 7 天 · 终极大奖', bx + 58, by + Math.round(d7H * 0.34));
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('海量金币补给 · 助战冲关', bx + 58, by + Math.round(d7H * 0.65));

    ctx.font = `800 17px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'right';
    ctx.fillText(`×${d7.amount}`, bx + bw - 14, by + Math.round(d7H * 0.38));
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillStyle = d7Claimed ? '#6ee7b7' : d7Today ? '#fbbf24' : '#94a3b8';
    ctx.fillText(d7Claimed ? '已领取' : d7Today ? '今日可领' : '金币', bx + bw - 14, by + Math.round(d7H * 0.71));
    if (d7Today) {
      hits.add(bx, by, bw, d7H, () => lobby.handleCheckIn());
    }

    by += d7H + Math.max(6, Math.round(10 * k));
    const btnH = Math.max(34, Math.min(44, my + mh - by - 12));
    const py = draw3DButton(ctx, bx, by, bw, btnH, {
      radius: 14,
      topColor: canCheckIn ? '#fcd34d' : '#1e293b',
      bottomColor: canCheckIn ? '#f97316' : '#1e293b',
      borderColor: canCheckIn ? '#451a03' : '#334155',
      borderWidth: canCheckIn ? 2 : 1,
      lipColor: canCheckIn ? '#78350f' : null,
      lipDepth: canCheckIn ? 4 : 0,
    });
    ctx.font = `800 14px ${FONT_STACK}`;
    ctx.fillStyle = canCheckIn ? '#020617' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(
      canCheckIn ? '立即领取今日签到好礼' : '今日已签到 · 明日可领下一档奖励',
      bx + bw / 2,
      py + btnH / 2
    );
    if (canCheckIn) hits.add(bx, by, bw, btnH, () => lobby.handleCheckIn());
  } else if (modal === 'CHAPTER_INFO') {
    const lines = chapterLines || wrapLines(ctx, mapCfg.description, bw - 24);
    const boxH = chapterBoxH || Math.max(40, lines.length * 18 + 20);
    const bodyAvail = Math.max(120, my + mh - by - 14);
    const totalNeeded = boxH + 12 + 118;
    if (!lobby.helpModalScroll) lobby.helpModalScroll = { offset: 0, maxScroll: 0 };
    const scrollOff = totalNeeded > bodyAvail ? lobby.helpModalScroll.offset : 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(bx - 2, by - 4, bw + 4, bodyAvail + 4);
    ctx.clip();

    let cy = by - scrollOff;
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
    ctx.beginPath();
    ctx.roundRect(bx, cy, bw, boxH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'left';
    lines.forEach((ln, idx) => ctx.fillText(ln, bx + 12, cy + 16 + idx * 18));
    cy += boxH + 12;

    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(bx, cy, bw, 118, 14);
    ctx.fill();
    ctx.stroke();

    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('本关首领', bx + 14, cy + 22);
    ctx.textAlign = 'right';
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#fda4af';
    ctx.fillText(`${currentStage.bossName} (${currentStage.isMajorBoss ? '大Boss' : '小Boss'})`, bx + bw - 14, cy + 22);

    ctx.textAlign = 'left';
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('地图进度', bx + 14, cy + 50);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fcd34d';
    ctx.font = `700 12px ${FONT_NUM}`;
    ctx.fillText(`${mapClearedCount}/5 关 (${mapProgressPct}%)`, bx + bw - 14, cy + 50);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(bx + 14, cy + 64, bw - 28, 8, 4);
    ctx.fill();
    if (mapProgressPct > 0) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(bx + 14, cy + 64, ((bw - 28) * mapProgressPct) / 100, 8, 4);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('通关奖励', bx + 14, cy + 94);
    drawResourceIcon(ctx, 'coin', bx + bw - 102, cy + 94, 16);
    ctx.font = `800 12px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.fillText(`${currentStage.rewardCoins}`, bx + bw - 90, cy + 94);
    drawResourceIcon(ctx, 'gem', bx + bw - 48, cy + 94, 16);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText(`${currentStage.rewardGems}`, bx + bw - 36, cy + 94);
    ctx.restore();

    if (totalNeeded > bodyAvail) {
      hits.addScroll(bx, by, bw, bodyAvail, lobby.helpModalScroll, totalNeeded - bodyAvail);
    }
  } else if (modal === 'CODEX') {
    const viewX = bx;
    const viewY = by;
    const viewW = bw;
    const viewH = Math.max(80, my + mh - by - 14);
    const rowH = 74;
    const totalH = HERO_ORDER.length * rowH;

    ctx.save();
    ctx.beginPath();
    ctx.rect(viewX, viewY, viewW, viewH);
    ctx.clip();

    const offset = lobby.codexScroll.offset;
    for (let i = 0; i < HERO_ORDER.length; i++) {
      const ry = viewY + i * rowH - offset;
      if (ry + rowH < viewY || ry > viewY + viewH) continue;
      const id = HERO_ORDER[i];
      const h = HEROES[id];

      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(viewX, ry, viewW, rowH - 8, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(viewX + 10, ry + 9, 48, 48, 12);
      ctx.fill();
      ctx.stroke();
      drawHeroIcon(ctx, id, viewX + 34, ry + 33, 38);

      ctx.textAlign = 'left';
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = '#fcd34d';
      ctx.fillText(`${h.name} · ${h.weaponName}`, viewX + 68, ry + 20, viewW - 134);

      ctx.fillStyle = h.canStarter ? 'rgba(16,185,129,0.2)' : 'rgba(51,65,85,0.7)';
      ctx.beginPath();
      ctx.roundRect(viewX + viewW - 60, ry + 11, 50, 17, 5);
      ctx.fill();
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = h.canStarter ? '#6ee7b7' : '#cbd5e1';
      ctx.textAlign = 'center';
      ctx.fillText(h.canStarter ? '可首发' : '2~4号位', viewX + viewW - 35, ry + 20);

      ctx.font = `500 11px ${FONT_STACK}`;
      ctx.fillStyle = '#cbd5e1';
      ctx.textAlign = 'left';
      const dl = wrapLines(ctx, h.description, viewW - 80);
      if (dl[0]) ctx.fillText(dl[0], viewX + 68, ry + 38, viewW - 78);
      if (dl[1]) ctx.fillText(dl[1], viewX + 68, ry + 53, viewW - 78);
    }
    ctx.restore();
    hits.addScroll(viewX, viewY, viewW, viewH, lobby.codexScroll, totalH - viewH);
  } else if (modal === 'PROFILE') {
    const colW = (bw - 10) / 2;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
    ctx.beginPath();
    ctx.roundRect(bx, by, colW, 64, 14);
    ctx.roundRect(bx + colW + 10, by, colW, 64, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('已解锁关卡', bx + 14, by + 20);
    ctx.fillText('累计击退怪物', bx + colW + 24, by + 20);
    ctx.font = `800 18px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.fillText(`${save.maxUnlockedStage} / 30`, bx + 14, by + 44);
    ctx.fillStyle = '#67e8f9';
    ctx.fillText(`${save.totalKills} 只`, bx + colW + 24, by + 44);

    by += 76;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 62, 14);
    ctx.fill();
    ctx.stroke();

    const resItems = [
      { t: 'meat', v: save.stamina, c: '#fdba74' },
      { t: 'coin', v: save.coins, c: '#fcd34d' },
      { t: 'gem', v: save.gems, c: '#6ee7b7' },
      { t: 'ticket', v: save.tickets, c: '#fef08a' },
    ];
    resItems.forEach((r, idx) => {
      const rx = bx + ((idx + 0.5) * bw) / 4;
      drawResourceIcon(ctx, r.t, rx, by + 21, 22);
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = r.c;
      ctx.textAlign = 'center';
      ctx.fillText(`${r.v}`, rx, by + 47);
    });

    by += 74;
    const staminaRegenStatus = getStaminaRegenStatus(save, Date.now());
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 42, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText('体力定时回复', bx + 14, by + 21);
    ctx.font = `700 12px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'right';
    ctx.fillText(
      staminaRegenStatus.isFullOrOver
        ? `已满 ${save.stamina}/${save.maxStamina}（暂停）`
        : `每 ${STAMINA_REGEN_MINUTES} 分钟 +1（${staminaRegenStatus.nextLabel}）`,
      bx + bw - 14,
      by + 21,
      bw - 110
    );

    by += 54;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 42, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText('操作方式', bx + 14, by + 21);
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'right';
    ctx.fillText('手指拖拽滑动战车位置', bx + bw - 14, by + 21);

    by += 52;
    const setPy = draw3DButton(ctx, bx, by, bw, 36, {
      radius: 12,
      topColor: '#334155',
      bottomColor: '#1e293b',
      borderColor: '#475569',
      borderWidth: 1.5,
      lipColor: '#0f172a',
      lipDepth: 2,
    });
    drawVectorIcon(ctx, 'settings', bx + bw / 2 - 54, setPy + 18, 16, '#fcd34d', 2);
    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.fillText('音频与存档设置', bx + bw / 2 + 10, setPy + 18.5);
    hits.add(bx, by, bw, 38, () => {
      soundFX.playClick();
      lobby.modal = 'SETTINGS';
      lobby.refreshCloudMeta();
    });
  } else if ((modal === 'SHOP_HELP' || modal === 'WEAPON_HELP') && helpBlocksMeasured) {
    const viewY = by - 2;
    const viewH = Math.max(80, my + mh - by - 12);
    const totalBlocksH = helpBlocksMeasured.reduce((acc, b) => acc + b.bh + 10, 0);
    if (!lobby.helpModalScroll) lobby.helpModalScroll = { offset: 0, maxScroll: 0 };
    const scrollOff = totalBlocksH > viewH ? lobby.helpModalScroll.offset : 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(bx - 2, viewY, bw + 4, viewH);
    ctx.clip();

    let cy = by - scrollOff;
    helpBlocksMeasured.forEach((b) => {
      ctx.fillStyle = b.bg;
      ctx.strokeStyle = b.border;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, b.bh, 14);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = b.tc;
      ctx.textAlign = 'left';
      ctx.fillText(b.title, bx + 12, cy + 16);
      ctx.font = `500 11px ${FONT_STACK}`;
      ctx.fillStyle = '#cbd5e1';
      b.lines.forEach((ln, li) => ctx.fillText(ln, bx + 12, cy + 34 + li * 16));
      cy += b.bh + 10;
    });
    ctx.restore();

    if (totalBlocksH > viewH) {
      hits.addScroll(bx, viewY, bw, viewH, lobby.helpModalScroll, totalBlocksH - viewH);
    }
  }
}

function renderDiamondConfirmModal(ctx, W, H, hits, lobby) {
  const pack = lobby.pendingDiamondPack;
  const hasBonus = !((lobby.save.firstRechargeClaimed || {})[pack.id]);

  ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    lobby.pendingDiamondPack = null;
  });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 316, hasBonus ? 286 : 254, {
    minMarginX: 16,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});

  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, '#1e293b'],
    [1, '#020617'],
  ]);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 24);
  ctx.fill();
  ctx.stroke();

  ctx.font = `800 18px ${FONT_STACK}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.textAlign = 'center';
  ctx.fillText('钻石商店补给确认', W / 2, my + 30);

  ctx.font = `500 12px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('单机体验版可直接领取对应钻石礼包', W / 2, my + 52);

  const boxH = hasBonus ? 142 : 112;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
  ctx.beginPath();
  ctx.roundRect(mx + 20, my + 70, mw - 40, boxH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = makeLinearGradient(ctx, W / 2 - 32, my + 84, W / 2 + 32, my + 148, [
    [0, '#c084fc'],
    [1, '#7e22ce'],
  ]);
  ctx.strokeStyle = '#0b0d14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 32, my + 82, 64, 64, 14);
  ctx.fill();
  ctx.stroke();
  const packGem = getShopGraphic('pack_gem');
  if (packGem) ctx.drawImage(packGem, W / 2 - 22, my + 92, 44, 44);

  ctx.font = `800 20px ${FONT_NUM}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText(`${pack.amountLabel} 钻石`, W / 2, my + 165);

  if (hasBonus) {
    ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 96, my + 181, 192, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#fecdd3';
    ctx.fillText(`首充特惠 · 额外赠送 ${pack.bonusLabel} 钻石`, W / 2, my + 192);
  }

  const by = my + mh - 56;
  const bw = (mw - 50) / 2;
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(mx + 20, by, bw, 38, 12);
  ctx.fill();
  ctx.font = `800 12px ${FONT_STACK}`;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('取消', mx + 20 + bw / 2, by + 19);
  hits.add(mx + 20, by, bw, 38, () => {
    lobby.pendingDiamondPack = null;
  });

  const bx2 = mx + 30 + bw;
  const py = draw3DButton(ctx, bx2, by, bw, 38, {
    radius: 12,
    topColor: '#4ade80',
    bottomColor: '#16a34a',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#14532d',
    lipDepth: 3,
  });
  drawOutlinedText(ctx, `${pack.priceYuan}元 · 立即领取`, bx2 + bw / 2, py + 19, {
    font: `800 12px ${FONT_STACK}`,
  });
  hits.add(bx2, by, bw, 38, () => lobby.handleConfirmDiamondPack(pack));
}

function renderAdModal(ctx, W, H, hits, lobby) {
  const ad = lobby.pendingAdAction;
  const secLeft = Math.max(0, Math.ceil(ad.secondsLeft));
  const finished = secLeft <= 0;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {});

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const { mx, my, mw, mh } = computeModalBox(W, H, 316, 296, {
    minMarginX: 16,
    minTop,
    maxBot,
  });

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 18);
  ctx.fill();
  ctx.stroke();

  ctx.font = `700 12px ${FONT_STACK}`;
  ctx.fillStyle = '#67e8f9';
  ctx.textAlign = 'left';
  ctx.fillText(ad.title, mx + 16, my + 24);

  drawVectorIcon(ctx, 'close', mx + mw - 24, my + 24, 16, '#94a3b8', 2.2);
  hits.add(mx + mw - 42, my + 6, 36, 36, () => {
    lobby.pendingAdAction = null;
  });

  // Video stage
  const stageH = Math.max(96, mh - 134);
  ctx.fillStyle = makeLinearGradient(ctx, mx + 16, my + 44, mx + mw - 16, my + 44 + stageH, [
    [0, '#1e293b'],
    [0.5, '#083344'],
    [1, '#0f172a'],
  ]);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 16, my + 44, mw - 32, stageH, 12);
  ctx.fill();
  ctx.stroke();

  if (!finished) {
    drawVectorIcon(ctx, 'playCircle', W / 2, my + 98, 48, '#67e8f9', 2);
    ctx.font = `800 14px ${FONT_STACK}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('激励视频播放中...', W / 2, my + 144);
    ctx.font = `700 12px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.fillText(`${secLeft} 秒后可领取奖励`, W / 2, my + 168);
  } else {
    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.arc(W / 2, my + 98, 22, 0, Math.PI * 2);
    ctx.fill();
    drawVectorIcon(ctx, 'check', W / 2, my + 98, 26, '#020617', 3);
    ctx.font = `800 15px ${FONT_STACK}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.fillText('观看完成！', W / 2, my + 142);
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText(ad.rewardText, W / 2, my + 168, mw - 52);
  }

  const by = my + mh - 58;
  draw3DButton(ctx, mx + 16, by, mw - 32, 42, {
    radius: 12,
    topColor: finished ? '#fcd34d' : '#334155',
    bottomColor: finished ? '#f59e0b' : '#334155',
    borderWidth: 0,
    lipColor: finished ? '#92400e' : null,
    lipDepth: finished ? 3 : 0,
  });
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillStyle = finished ? '#020617' : '#94a3b8';
  ctx.textAlign = 'center';
  ctx.fillText(
    finished ? `立即领取（${ad.rewardText}）` : `请等待 ${secLeft}s`,
    W / 2,
    by + 21,
    mw - 48
  );
  if (finished) {
    hits.add(mx + 16, by, mw - 32, 42, () => {
      soundFX.playChestUnlock();
      const fn = ad.onClaim;
      lobby.pendingAdAction = null;
      fn();
    });
  }
}

function renderRewardShowcaseModal(ctx, W, H, hits, lobby) {
  const rs = lobby.rewardShowcase;
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;
  const giverCfg = rs.giverNpcId ? NPCS[rs.giverNpcId] : null;
  const itemCount = (rs.items && rs.items.length) || 0;
  const isCompactGrid = itemCount >= 5;

  // Translucent scrim — tap anywhere to dismiss
  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    soundFX.playClick();
    lobby.dismissRewardShowcase();
  });

  // Compute total vertical stack height so showcase stays centered comfortably above NPC presenter
  const bannerW = Math.min(304, Math.round(W * 0.86));
  const bannerH = Math.round((bannerW * 9) / 16);
  const perRowMax = isCompactGrid ? 4 : 3;
  const rows = Math.max(1, Math.ceil(itemCount / perRowMax));
  const cardW = isCompactGrid ? 66 : itemCount <= 2 ? 88 : 74;
  const cardH = isCompactGrid ? 62 : 70;
  const cardGap = isCompactGrid ? 8 : 12;
  const gridH = rows * cardH + Math.max(0, rows - 1) * cardGap;

  const extraSubH = rs.subtitle ? 26 : 0;
  const extraChestH = rs.chestTier ? 54 : 0;
  const stackH = bannerH + extraSubH + extraChestH + gridH + 44;
  const bottomReserve = giverCfg ? 94 + safeBottom : 24 + safeBottom;
  const availCenterY = Math.round((H - bottomReserve) * 0.5);
  const startY = Math.max(24, Math.round(availCenterY - stackH * 0.5));

  // Soft warm golden ambient glow directly over scene
  ctx.save();
  const glowCy = startY + bannerH * 0.56 + extraSubH + gridH * 0.42;
  const rg = ctx.createRadialGradient(W / 2, glowCy, 10, W / 2, glowCy, 155);
  rg.addColorStop(0, 'rgba(253, 224, 71, 0.3)');
  rg.addColorStop(0.5, 'rgba(251, 191, 36, 0.09)');
  rg.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(W / 2, glowCy, 155, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // AI-Generated Q-Style Gift Box + Plump Coral-Red Ribbon Header
  const bannerX = Math.round((W - bannerW) / 2);
  const bannerY = startY;
  const ribbonImg = getSprite('reward_ribbon_header');
  if (ribbonImg) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.drawImage(ribbonImg, bannerX, bannerY, bannerW, bannerH);
    ctx.restore();
  } else {
    draw3DButton(ctx, bannerX + 24, bannerY + bannerH * 0.48, bannerW - 48, bannerH * 0.34, {
      radius: 14,
      topColor: '#fb7185',
      midColor: '#ef4444',
      bottomColor: '#b91c1c',
      borderColor: '#450a0a',
      borderWidth: 2.5,
      lipColor: '#7f1d1d',
      lipDepth: 4,
    });
  }

  // Title centered strictly inside coral-red ribbon band (52.5%..76%)
  drawOutlinedText(ctx, rs.title, W / 2, bannerY + bannerH * 0.642, {
    font: `800 18px ${FONT_STACK}`,
    fill: '#fef08a',
    stroke: '#0b0d14',
    lineWidth: 3.8,
    maxWidth: bannerW * 0.58,
  });

  let cy = bannerY + bannerH - 2;

  // Subtitle translucent dark pill
  if (rs.subtitle) {
    ctx.save();
    ctx.font = `800 11px ${FONT_STACK}`;
    const subW = Math.min(W - 36, Math.round(ctx.measureText(rs.subtitle).width + 24));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.38)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect((W - subW) / 2, cy, subW, 21, 10.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rs.subtitle, W / 2, cy + 10.8, subW - 16);
    ctx.restore();
    cy += 27;
  }

  // Optional animated floating chest icon
  if (rs.chestTier) {
    const floatY = Math.sin(lobby.animTime * 3.5) * 3;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    drawChestGraphic(ctx, rs.chestTier, W / 2, cy + 22 + floatY, 44);
    ctx.restore();
    cy += 52;
  } else {
    cy += 6;
  }

  // Compact Q-style translucent rounded reward item bubbles (centered per row)
  for (let row = 0; row < rows; row++) {
    const startIdx = row * perRowMax;
    const rowItems = rs.items.slice(startIdx, startIdx + perRowMax);
    const rowW = rowItems.length * cardW + Math.max(0, rowItems.length - 1) * cardGap;
    const rowStartX = Math.round((W - rowW) / 2);
    const iy = cy + row * (cardH + cardGap);

    rowItems.forEach((it, col) => {
      const ix = rowStartX + col * (cardW + cardGap);
      const tColor =
        it.type === 'coin'
          ? '#fcd34d'
          : it.type === 'gem'
            ? '#6ee7b7'
            : it.type === 'meat'
              ? '#fdba74'
              : it.type === 'ticket'
                ? '#fef08a'
                : '#67e8f9';

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.52)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(ix, iy, cardW, cardH, 20);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const iconY = iy + (isCompactGrid ? 25 : 29);
      const shardReward =
        it.type === 'hero' &&
        ((it.label || '').includes('碎片') ||
          (it.amountText || '').includes('碎片') ||
          /^\+/.test(it.amountText || ''));

      if (shardReward) {
        // 碎片作为背景底，再叠加对应武器图标
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 6;
        drawShardIcon(ctx, ix + cardW / 2, iconY, isCompactGrid ? 42 : 50);
        ctx.restore();
        if (it.heroId) {
          drawHeroIcon(ctx, it.heroId, ix + cardW / 2, iconY, isCompactGrid ? 24 : 28);
        }
      } else if (it.type === 'hero' && it.heroId) {
        drawHeroIcon(ctx, it.heroId, ix + cardW / 2, iconY, isCompactGrid ? 30 : 36);
      } else if (it.type !== 'hero') {
        drawResourceIcon(ctx, it.type, ix + cardW / 2, iconY, isCompactGrid ? 26 : 32);
      }

      drawOutlinedText(ctx, it.amountText, ix + cardW / 2, iy + cardH - 11, {
        font: `800 ${isCompactGrid ? 12 : 13.5}px ${FONT_NUM}`,
        fill: tColor,
        stroke: '#020617',
        lineWidth: 2.8,
        maxWidth: cardW - 8,
      });
    });
  }

  // "轻触任意位置收下" gentle pulsing pill
  const hintY = cy + gridH + 16;
  const hintAlpha = 0.65 + Math.sin(lobby.animTime * 4) * 0.35;
  ctx.save();
  ctx.globalAlpha = hintAlpha;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.38)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 64, hintY, 128, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.font = `800 11px ${FONT_STACK}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('轻触任意位置收下', W / 2, hintY + 11.5);
  ctx.restore();

  // Persistent NPC Presenter Anchored at Bottom-Left When Gift Comes From Villager
  if (giverCfg) {
    const nx = 14;
    // 与普通剧情对话底部基准一致（128px），头像+姓名牌整体高度约 73px
    const ny = H - safeBottom - 128 - 73;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = makeLinearGradient(ctx, nx, ny, nx, ny + 54, [
      [0, '#fef3c7'],
      [1, '#fde68a'],
    ]);
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(nx, ny, 54, 54, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawNpcIcon(ctx, rs.giverNpcId, nx + 27, ny + 27, 44);

    ctx.fillStyle = '#3b1e0a';
    ctx.beginPath();
    ctx.roundRect(nx + 4, ny + 58, 46, 15, 7.5);
    ctx.fill();
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(giverCfg.name, nx + 27, ny + 65.8);

    // Speech bubble
    const bx = nx + 62;
    const by = ny + 12;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(bx, by, 132, 30, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.font = `800 11.5px ${FONT_STACK}`;
    ctx.fillStyle = '#3b1e0a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('「请您一定收下！」', bx + 66, by + 15.5);
  }
}

module.exports = { renderLobbyModals };
