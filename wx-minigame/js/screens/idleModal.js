const {
  MAX_DAILY_QUICK_IDLE,
  MAX_IDLE_HOURS,
  MAX_IDLE_SLOTS,
  NPCS,
  NPC_MAX_LEVEL,
  NPC_ORDER,
  getNpcShardsRequired,
} = require('../data/gameData');
const { soundFX } = require('../utils/sound');
const {
  FONT_NUM,
  FONT_STACK,
  draw3DButton,
  drawNpcIcon,
  drawResourceIcon,
  drawShardIcon,
  drawVectorIcon,
  makeLinearGradient,
  wrapLines,
} = require('../utils/canvasUi');
const {
  calculateAccumulatedIdleRewards,
  calculateQuickIdleRewards,
  formatIdleDuration,
  getNpcRarityLabel,
  getRemainingQuickIdle,
} = require('../utils/idleSystem');

const RARITY_STYLE = {
  common: {
    border: 'rgba(132, 204, 22, 0.55)',
    bg: 'rgba(26, 46, 5, 0.42)',
    badgeText: '#bef264',
    badgeBg: 'rgba(132, 204, 22, 0.2)',
  },
  uncommon: {
    border: 'rgba(56, 189, 248, 0.55)',
    bg: 'rgba(8, 47, 73, 0.42)',
    badgeText: '#7dd3fc',
    badgeBg: 'rgba(14, 165, 233, 0.22)',
  },
  epic: {
    border: 'rgba(192, 132, 252, 0.6)',
    bg: 'rgba(59, 7, 100, 0.42)',
    badgeText: '#d8b4fe',
    badgeBg: 'rgba(168, 85, 247, 0.22)',
  },
  rare: {
    border: 'rgba(251, 191, 36, 0.65)',
    bg: 'rgba(69, 26, 3, 0.42)',
    badgeText: '#fcd34d',
    badgeBg: 'rgba(245, 158, 11, 0.22)',
  },
  mythic: {
    border: 'rgba(251, 113, 133, 0.7)',
    bg: 'rgba(76, 5, 25, 0.45)',
    badgeText: '#fda4af',
    badgeBg: 'rgba(244, 63, 94, 0.25)',
  },
};

function renderIdleModal(ctx, W, H, hits, lobby) {
  const { save, todayKey } = lobby;
  const nowMs = Date.now();
  const summary = calculateAccumulatedIdleRewards(save, nowMs);
  const { rates, rewards, cappedSec, isFull } = summary;
  const { teamStats } = rates;
  const quickSummary = calculateQuickIdleRewards(save);
  const quickLeft = getRemainingQuickIdle(save, todayKey);
  const assigned = save.idleAssignedNpcs || [];
  const unlockedSet = new Set(save.unlockedNpcs || []);

  const hasClaimable =
    rewards.coins > 0 ||
    rewards.gems > 0 ||
    rewards.weaponShards > 0 ||
    rewards.stamina > 0 ||
    rewards.tickets > 0;
  const maxAllowedSharePct = (teamStats.chapter1Coeff * 40).toFixed(1);

  ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    lobby.modal = 'NONE';
  });

  const mw = Math.min(368, W - 24);
  const mh = Math.min(H - 36, Math.round(H * 0.86));
  const mx = (W - mw) / 2;
  const my = Math.round((H - mh) / 2);
  hits.add(mx, my, mw, mh, () => {});

  // Modal background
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

  // Top emerald-gold bar
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 24);
  ctx.clip();
  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx + mw, my, [
    [0, '#34d399'],
    [0.5, '#fde047'],
    [1, '#22d3ee'],
  ]);
  ctx.fillRect(mx, my, mw, 4);
  ctx.restore();

  // Header Icon + Title + Power Share Pill
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx + 14, my + 14, 34, 34, 10);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'clock', mx + 31, my + 31, 18, '#6ee7b7', 2.2);

  ctx.font = `800 15px ${FONT_STACK}`;
  ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('营地挂机派遣', mx + 56, my + 24);

  const shareText = `${teamStats.dailyPowerSharePct}% / ${maxAllowedSharePct}%`;
  const sharePillX = mx + 152;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(sharePillX, my + 15, 76, 18, 6);
  ctx.fill();
  ctx.stroke();
  ctx.font = `800 9.5px ${FONT_NUM}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.textAlign = 'center';
  ctx.fillText(shareText, sharePillX + 38, my + 24.5);

  ctx.font = `600 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText(
    teamStats.clearedCount < 5
      ? `第一章系数 ×${teamStats.chapter1Coeff.toFixed(2)} · 上限不超免费日产 40%`
      : '高阶巡逻开启 · 满配严格封顶免费日产 40%',
    mx + 56,
    my + 41,
    mw - 106
  );

  // Close Button
  const closeX = mx + mw - 44;
  const closeY = my + 15;
  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(closeX, closeY, 30, 30, 10);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, 'close', closeX + 15, closeY + 15, 16, '#cbd5e1', 2.2);
  hits.add(closeX - 4, closeY - 4, 38, 38, () => {
    soundFX.playClick();
    lobby.modal = 'NONE';
  });

  // Divider
  ctx.fillStyle = 'rgba(51, 65, 85, 0.8)';
  ctx.fillRect(mx + 14, my + 56, mw - 28, 1);

  const bx = mx + 14;
  const bw = mw - 28;
  let y = my + 64;

  // Fixed Summary Card (Timer + 5 resources + Claim/Quick buttons)
  const sumH = 158;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, y, bw, sumH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.fillText('累计挂机', bx + 12, y + 17);

  ctx.font = `800 13px ${FONT_NUM}`;
  ctx.fillStyle = isFull ? '#fcd34d' : '#6ee7b7';
  ctx.fillText(formatIdleDuration(cappedSec), bx + 64, y + 17);

  ctx.font = `600 10px ${FONT_NUM}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText(`/ ${MAX_IDLE_HOURS}h`, bx + 126, y + 17);

  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillStyle = '#67e8f9';
  ctx.textAlign = 'right';
  ctx.fillText(`队效 ${Math.round(teamStats.efficiency * 100)}%`, bx + bw - 12, y + 17);

  // 5-Resource Grid
  const resList = [
    { type: 'coin', val: rewards.coins, rate: `${rates.coinsPerHour}/h`, color: '#fcd34d', border: 'rgba(251, 191, 36, 0.35)' },
    { type: 'gem', val: rewards.gems, rate: `${rates.gemsPerHour}/h`, color: '#6ee7b7', border: 'rgba(52, 211, 153, 0.35)' },
    { type: 'shard', val: rewards.weaponShards, rate: `${rates.shardsPerHour}/h`, color: '#67e8f9', border: 'rgba(34, 211, 238, 0.35)' },
    { type: 'meat', val: rewards.stamina, rate: `${rates.staminaPerHour}/h`, color: '#fdba74', border: 'rgba(251, 146, 60, 0.35)' },
    { type: 'ticket', val: rewards.tickets, rate: `${rates.ticketsPerHour}/h`, color: '#fef08a', border: 'rgba(253, 224, 71, 0.35)' },
  ];
  const rGap = 5;
  const rCardW = (bw - 20 - rGap * 4) / 5;
  const ry = y + 30;
  const rH = 56;
  resList.forEach((it, idx) => {
    const rx = bx + 10 + idx * (rCardW + rGap);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.strokeStyle = it.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rCardW, rH, 10);
    ctx.fill();
    ctx.stroke();

    if (it.type === 'shard') {
      drawShardIcon(ctx, rx + rCardW / 2, ry + 15, 18);
    } else {
      drawResourceIcon(ctx, it.type, rx + rCardW / 2, ry + 15, 18);
    }
    ctx.font = `800 11px ${FONT_NUM}`;
    ctx.fillStyle = it.color;
    ctx.textAlign = 'center';
    ctx.fillText(`${it.val}`, rx + rCardW / 2, ry + 34);
    ctx.font = `600 8.5px ${FONT_NUM}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(it.rate, rx + rCardW / 2, ry + 47, rCardW - 4);
  });

  // Action Buttons: Claim + Quick Idle
  const btnY = ry + rH + 9;
  const halfW = (bw - 26) / 2;
  const btnH = 38;

  const claimPy = draw3DButton(ctx, bx + 10, btnY, halfW, btnH, {
    radius: 11,
    topColor: hasClaimable ? '#fcd34d' : '#1e293b',
    bottomColor: hasClaimable ? '#f97316' : '#1e293b',
    borderColor: hasClaimable ? '#451a03' : '#334155',
    borderWidth: hasClaimable ? 2 : 1,
    lipColor: hasClaimable ? '#78350f' : null,
    lipDepth: hasClaimable ? 3 : 0,
  });
  ctx.font = `800 12px ${FONT_STACK}`;
  ctx.fillStyle = hasClaimable ? '#020617' : '#94a3b8';
  ctx.textAlign = 'center';
  ctx.fillText('领取收益', bx + 10 + halfW / 2, claimPy + btnH / 2);
  hits.add(bx + 10, btnY, halfW, btnH, () => lobby.handleClaimIdle());

  const quickEnabled = quickLeft > 0 && teamStats.assignedCount > 0;
  const quickPy = draw3DButton(ctx, bx + 16 + halfW, btnY, halfW, btnH, {
    radius: 11,
    topColor: quickEnabled ? '#34d399' : '#1e293b',
    bottomColor: quickEnabled ? '#0d9488' : '#1e293b',
    borderColor: quickEnabled ? '#064e3b' : '#334155',
    borderWidth: quickEnabled ? 2 : 1,
    lipColor: quickEnabled ? '#064e3b' : null,
    lipDepth: quickEnabled ? 3 : 0,
  });
  ctx.font = `800 12px ${FONT_STACK}`;
  ctx.fillStyle = quickEnabled ? '#020617' : '#94a3b8';
  ctx.textAlign = 'center';
  ctx.fillText(
    `快速挂机 (${quickLeft}/${MAX_DAILY_QUICK_IDLE})`,
    bx + 16 + halfW + halfW / 2,
    quickPy + btnH / 2
  );
  hits.add(bx + 16 + halfW, btnY, halfW, btnH, () => lobby.handleQuickIdle());

  ctx.font = `600 9.5px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'center';
  ctx.fillText(
    `快速挂机立得2小时收益（约 ${quickSummary.rewards.coins}金币 · ${quickSummary.rewards.gems}钻石 · ${quickSummary.rewards.weaponShards}碎片）`,
    bx + bw / 2,
    y + sumH - 11,
    bw - 16
  );

  // Scrollable Lower Viewport: 6 Slots + 14 NPC Roster + Rules
  const viewX = bx;
  const viewY = y + sumH + 10;
  const viewW = bw;
  const viewH = my + mh - viewY - 12;

  const hitIfVisible = (hx, hy, hw, hh, fn) => {
    const t = Math.max(viewY, hy);
    const b = Math.min(viewY + viewH, hy + hh);
    if (b > t) hits.add(hx, t, hw, b - t, fn);
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(viewX - 2, viewY, viewW + 4, viewH);
  ctx.clip();

  const offset = lobby.idleScroll ? lobby.idleScroll.offset : 0;
  let cy = viewY - offset;

  // Section 1: 6-slot Dispatch Grid
  const teamBoxH = 104;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(viewX, cy, viewW, teamBoxH, 16);
  ctx.fill();
  ctx.stroke();

  drawVectorIcon(ctx, 'users', viewX + 18, cy + 18, 15, '#67e8f9', 2);
  ctx.font = `800 12px ${FONT_STACK}`;
  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'left';
  ctx.fillText(`巡逻编制 (${assigned.length}/${MAX_IDLE_SLOTS})`, viewX + 32, cy + 18);

  const autoW = 72;
  const autoH = 22;
  const autoX = viewX + viewW - autoW - 10;
  const autoY = cy + 7;
  ctx.fillStyle = 'rgba(6, 182, 212, 0.22)';
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(autoX, autoY, autoW, autoH, 7);
  ctx.fill();
  ctx.stroke();
  ctx.font = `800 10.5px ${FONT_STACK}`;
  ctx.fillStyle = '#a5f3fc';
  ctx.textAlign = 'center';
  ctx.fillText('一键最优', autoX + autoW / 2, autoY + autoH / 2);
  hitIfVisible(autoX, autoY, autoW, autoH, () => lobby.handleAutoAssignNpcs());

  const sGap = 5;
  const slotW = (viewW - 20 - sGap * 5) / 6;
  const slotY = cy + 34;
  const slotH = 60;
  for (let i = 0; i < MAX_IDLE_SLOTS; i++) {
    const sx = viewX + 10 + i * (slotW + sGap);
    const npcId = assigned[i];
    if (!npcId) {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.roundRect(sx, slotY, slotW, slotH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText('+', sx + slotW / 2, slotY + 23);
      ctx.font = `600 9px ${FONT_STACK}`;
      ctx.fillText('空位', sx + slotW / 2, slotY + 42);
    } else {
      const cfg = NPCS[npcId];
      const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
      const st = RARITY_STYLE[cfg.rarity] || RARITY_STYLE.common;
      ctx.fillStyle = st.bg;
      ctx.strokeStyle = st.border;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(sx, slotY, slotW, slotH, 10);
      ctx.fill();
      ctx.stroke();
      drawNpcIcon(ctx, npcId, sx + slotW / 2, slotY + 20, 30);
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(cfg.name, sx + slotW / 2, slotY + 41, slotW - 4);
      ctx.font = `800 8.5px ${FONT_NUM}`;
      ctx.fillStyle = '#fcd34d';
      ctx.fillText(`Lv.${lv}`, sx + slotW / 2, slotY + 52);
      hitIfVisible(sx, slotY, slotW, slotH, () => lobby.handleToggleAssignNpc(npcId));
    }
  }
  cy += teamBoxH + 12;

  // Section 2: NPC Roster Header
  ctx.font = `800 12px ${FONT_STACK}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.fillText(
    `可营救 NPC 名录 (${(save.unlockedNpcs || []).length}/${NPC_ORDER.length})`,
    viewX + 2,
    cy + 8
  );
  ctx.font = `600 10px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  ctx.fillText('击碎绿囚笼营救 · 重复得碎片', viewX + viewW - 2, cy + 8);
  cy += 22;

  const sortedNpcs = [...NPC_ORDER].sort((a, b) => {
    const au = unlockedSet.has(a) ? 0 : 1;
    const bu = unlockedSet.has(b) ? 0 : 1;
    if (au !== bu) return au - bu;
    const aa = assigned.includes(a) ? 0 : 1;
    const ba = assigned.includes(b) ? 0 : 1;
    if (aa !== ba) return aa - ba;
    return NPCS[b].unlockStage - NPCS[a].unlockStage;
  });

  const rowH = 68;
  sortedNpcs.forEach((npcId) => {
    const cfg = NPCS[npcId];
    const unlocked = unlockedSet.has(npcId);
    const isAssigned = assigned.includes(npcId);
    const lv = (save.npcLevels && save.npcLevels[npcId]) || 1;
    const shards = (save.npcShards && save.npcShards[npcId]) || 0;
    const isMaxLv = lv >= NPC_MAX_LEVEL;
    const reqShards = getNpcShardsRequired(lv);
    const canUpgrade = unlocked && !isMaxLv && shards >= reqShards;
    const st = RARITY_STYLE[cfg.rarity] || RARITY_STYLE.common;

    if (cy + rowH >= viewY - 20 && cy <= viewY + viewH + 20) {
      ctx.fillStyle = unlocked ? st.bg : 'rgba(15, 23, 42, 0.6)';
      ctx.strokeStyle = unlocked ? st.border : 'rgba(30, 41, 59, 0.9)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(viewX, cy, viewW, rowH - 6, 14);
      ctx.fill();
      ctx.stroke();

      // Portrait frame
      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(viewX + 8, cy + 7, 48, 48, 12);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      if (!unlocked) ctx.globalAlpha = 0.45;
      drawNpcIcon(ctx, npcId, viewX + 32, cy + 31, 40);
      ctx.restore();
      if (!unlocked) {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(viewX + 52, cy + 51, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'lock', viewX + 52, cy + 51, 10, '#94a3b8', 2);
      }

      // Name + Rarity badge + Level
      const infoX = viewX + 64;
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.fillStyle = unlocked ? '#ffffff' : '#94a3b8';
      ctx.textAlign = 'left';
      ctx.fillText(cfg.name, infoX, cy + 17);

      const nw = ctx.measureText(cfg.name).width;
      const bX = infoX + nw + 6;
      ctx.fillStyle = st.badgeBg;
      ctx.strokeStyle = st.border;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.roundRect(bX, cy + 9, 32, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 9px ${FONT_STACK}`;
      ctx.fillStyle = st.badgeText;
      ctx.textAlign = 'center';
      ctx.fillText(getNpcRarityLabel(cfg.rarity), bX + 16, cy + 17);

      if (unlocked) {
        ctx.font = `800 10px ${FONT_NUM}`;
        ctx.fillStyle = '#fcd34d';
        ctx.textAlign = 'left';
        ctx.fillText(`Lv.${lv}/${NPC_MAX_LEVEL}`, bX + 38, cy + 17);
      }

      ctx.font = `600 10px ${FONT_STACK}`;
      ctx.fillStyle = '#cbd5e1';
      ctx.textAlign = 'left';
      ctx.fillText(`${cfg.title} · ${cfg.specialty}`, infoX, cy + 33, viewW - 150);

      if (unlocked) {
        ctx.font = `700 10px ${FONT_NUM}`;
        ctx.fillStyle = '#6ee7b7';
        ctx.fillText(
          isMaxLv ? '已满级（产出巅峰）' : `碎片 ${shards}/${reqShards}`,
          infoX,
          cy + 48
        );

        // Action buttons on right
        const actW = 58;
        const actX = viewX + viewW - actW - 10;
        const topBtnY = cy + (isMaxLv ? 19 : 8);

        ctx.fillStyle = isAssigned ? '#10b981' : 'rgba(14, 165, 233, 0.22)';
        ctx.strokeStyle = isAssigned ? '#6ee7b7' : 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(actX, topBtnY, actW, 21, 7);
        ctx.fill();
        ctx.stroke();
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.fillStyle = isAssigned ? '#020617' : '#bae6fd';
        ctx.textAlign = 'center';
        ctx.fillText(isAssigned ? '已上阵' : '上阵', actX + actW / 2, topBtnY + 10.5);
        hitIfVisible(actX, topBtnY, actW, 21, () => lobby.handleToggleAssignNpc(npcId));

        if (!isMaxLv) {
          const botBtnY = cy + 33;
          ctx.fillStyle = canUpgrade ? '#fbbf24' : '#1e293b';
          ctx.strokeStyle = canUpgrade ? '#fde68a' : '#334155';
          ctx.beginPath();
          ctx.roundRect(actX, botBtnY, actW, 21, 7);
          ctx.fill();
          ctx.stroke();
          ctx.font = `800 10px ${FONT_STACK}`;
          ctx.fillStyle = canUpgrade ? '#020617' : '#94a3b8';
          ctx.fillText('升级', actX + actW / 2, botBtnY + 10.5);
          hitIfVisible(actX, botBtnY, actW, 21, () => lobby.handleUpgradeNpc(npcId));
        }
      } else {
        ctx.font = `700 10px ${FONT_STACK}`;
        ctx.fillStyle = 'rgba(252, 211, 77, 0.9)';
        ctx.fillText(
          `第 ${cfg.unlockStage} 关起可营救${shards > 0 ? ` · 碎片 ${shards}` : ''}`,
          infoX,
          cy + 48,
          viewW - 80
        );
      }
    }

    cy += rowH;
  });

  // Section 3: Transparent Cap Explanation
  cy += 4;
  const ruleText = `• 战内绿色囚笼可营救新 NPC，重复获碎片用于升级（满级 Lv.${NPC_MAX_LEVEL}）。最多上阵 ${MAX_IDLE_SLOTS} 人，当前最高可产出「${getNpcRarityLabel(teamStats.maxAttainableRarity)}」NPC；24小时满配产出与每日2次快速挂机，折算战力严格不超免费日产 40%。`;
  ctx.font = `500 10px ${FONT_STACK}`;
  const rLines = wrapLines(ctx, ruleText, viewW - 22);
  const ruleH = 28 + rLines.length * 14;
  if (cy + ruleH >= viewY - 10 && cy <= viewY + viewH + 10) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(viewX, cy, viewW, ruleH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText('挂机规则说明', viewX + 11, cy + 14);
    ctx.font = `500 10px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    rLines.forEach((ln, li) => ctx.fillText(ln, viewX + 11, cy + 29 + li * 14));
  }
  cy += ruleH + 8;

  ctx.restore();

  const totalH = cy - (viewY - offset);
  hits.addScroll(viewX, viewY, viewW, viewH, lobby.idleScroll, totalH - viewH);
}

module.exports = { renderIdleModal };
