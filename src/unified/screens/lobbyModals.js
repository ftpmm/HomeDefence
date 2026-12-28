import { ADS_ENABLED, EQUIPPABLE_WEAPON_ORDER, GAME_IMAGES, HEROES, HERO_ORDER, HERO_CLASSES, HERO_CLASS_ORDER, HERO_DEFAULT_WEAPONS, MATERIAL_TIERS, MAX_HERO_LEVEL, MAX_WEAPON_LEVEL, NPCS, NPC_ORDER, STAMINA_REGEN_MINUTES, getCheckInRewardForCycle, getChestTierInfo, getHeroActiveLoadout, getHeroBreakthroughCost, getHeroCombatStats, getHeroDefaultWeapon, getHeroMaxLevelForBreakthrough, getHeroMaxSlotCount, getHeroUpgradeCost, getWeaponBreakthroughCost, getWeaponMaxLevelForBreakthrough, getWeaponShardsRequired, getWeaponUpgradeCoins, getWeaponUpgradeCost, isDefaultHeroWeapon } from "../data/gameData";
import { getStaminaRegenStatus } from "../utils/staminaSystem";
import { soundFX } from "../utils/sound";
import { getImage, getHeroClassAvatarImage, getHeroClassPoseImage, getNpcHeadIcon, getShopGraphic, getSprite } from "../utils/spriteLoader";
import { FONT_NUM, FONT_STACK, draw3DButton, drawCoverImage, drawChestGraphic, drawHeroIcon, drawNpcIcon, drawNpcHeadIcon, drawOutlinedText, drawResourceIcon, drawShardIcon, drawMaterialIcon, drawVectorIcon, makeLinearGradient, wrapLines, getLobbyModalBounds, computeModalBox, drawTutorialGuideArrow } from "../utils/canvasUi";
import { formatCloudTime } from "../utils/cloudSave";
import { renderHomelandModals } from "./idleModal";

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
    hits.clearGestures?.();
    renderHeroInspectModal(ctx, W, H, hits, lobby);
  }

  // 2. Utility Modal (SETTINGS / CHECKIN / CHAPTER_INFO / CODEX / PROFILE / SHOP_HELP / WEAPON_HELP)
  if (lobby.modal && lobby.modal !== 'NONE' && lobby.modal !== 'HERO_CLASS') {
    hits.clearGestures?.();
    renderUtilityModal(ctx, W, H, hits, lobby);
  }

  // 2a. Hero class / loadout modal (H5 parity)
  if (lobby.modal === 'HERO_CLASS') {
    hits.clearGestures?.();
    renderHeroClassModal(ctx, W, H, hits, lobby);
  }

  // 2b. Homeland Modals (Roster / Inspect NPC / Landmark / Rules)
  if (lobby.activeTab === 'IDLE') {
    renderHomelandModals(ctx, W, H, hits, lobby);
  }

  // 3. Diamond Pack Confirm Modal
  if (lobby.pendingDiamondPack) {
    hits.clearGestures?.();
    renderDiamondConfirmModal(ctx, W, H, hits, lobby);
  }

  // 4. Rewarded Ad Modal
  if (ADS_ENABLED && lobby.pendingAdAction) {
    hits.clearGestures?.();
    renderAdModal(ctx, W, H, hits, lobby);
  }

  // 5. Reward Showcase Modal
  if (lobby.rewardShowcase) {
    hits.clearGestures?.();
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

function renderHeroClassModal(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const classId = HERO_CLASS_ORDER.includes(lobby.classModalClass)
    ? lobby.classModalClass
    : (save.activeHeroClass || 'gun');
  const cfg = HERO_CLASSES[classId];
  const unlockedClasses = save.unlockedHeroClasses || ['gun'];
  const classLv = (save.heroCharacterLevels && save.heroCharacterLevels[classId]) || 1;
  const classBt = (save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[classId]) || 0;
  const loadout = getHeroActiveLoadout(save);
  const maxSlots = getHeroMaxSlotCount(save);
  const defaultWeapon = getHeroDefaultWeapon(classId);
  const stats = getHeroCombatStats(
    classId,
    classLv,
    classBt,
    loadout,
    save.heroLevels || {},
    save.weaponBreakthroughs || {},
    save
  );
  const atWall =
    classLv >= getHeroMaxLevelForBreakthrough(classBt) && classLv < MAX_HERO_LEVEL && classBt < 3;
  const upCost = atWall
    ? getHeroBreakthroughCost(classId, classBt)
    : getHeroUpgradeCost(classId, classLv);

  ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => { lobby.modal = 'NONE'; });

  const { minTop, maxBot } = getLobbyModalBounds(W, H, lobby);
  const desiredH = Math.min(606, Math.max(420, maxBot - minTop - 8));
  const { mx, my, mw, mh } = computeModalBox(W, H, Math.min(390, W - 20), desiredH, {
    minMarginX: 10,
    minTop,
    maxBot,
  });
  hits.add(mx, my, mw, mh, () => {});
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 18);
  ctx.clip();
  const stageBg = getImage(GAME_IMAGES.armoryStageBackdrop);
  if (stageBg) {
    ctx.globalAlpha = 0.5;
    drawCoverImage(ctx, stageBg, mx, my, mw, mh, 1.02);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = makeLinearGradient(ctx, mx, my, mx, my + mh, [
    [0, 'rgba(30, 41, 59, 0.84)'],
    [1, 'rgba(15, 23, 42, 0.94)'],
  ]);
  ctx.fillRect(mx, my, mw, mh);
  ctx.restore();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 18);
  ctx.stroke();

  drawOutlinedText(ctx, '英雄出阵 · 职业与配装', mx + mw / 2, my + 24, {
    font: `800 15px ${FONT_STACK}`,
    fill: '#fcd34d',
  });
  const closeX = mx + mw - 42;
  const closeY = my + 9;
  draw3DButton(ctx, closeX, closeY, 28, 28, {
    radius: 9,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#0b0d14',
    lipDepth: 2.5,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', closeX + 14, closeY + 14, 14, '#ffffff', 2.4);
  hits.add(closeX - 4, closeY - 4, 36, 36, () => { lobby.modal = 'NONE'; });

  // 4 class tabs
  const tabY = my + 48;
  const tabW = (mw - 32 - 18) / 4;
  HERO_CLASS_ORDER.forEach((cid, idx) => {
    const c = HERO_CLASSES[cid];
    const isUnlocked = unlockedClasses.includes(cid);
    const isActive = cid === classId;
    const tx = mx + 16 + idx * (tabW + 6);
    const ty = tabY;
    const tPy = draw3DButton(ctx, tx, ty, tabW, 38, {
      radius: 10,
      topColor: isActive ? '#fde047' : isUnlocked ? '#64748b' : '#475569',
      midColor: isActive ? '#fbbf24' : isUnlocked ? '#475569' : '#334155',
      bottomColor: isActive ? '#f59e0b' : isUnlocked ? '#334155' : '#1e293b',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: '#0b0d14',
      lipDepth: 2.5,
      gloss: true,
    });
    const tabAvatar = getHeroClassAvatarImage(cid);
    if (tabAvatar) drawCoverImage(ctx, tabAvatar, tx + 4, tPy + 9, 20, 20);
    drawOutlinedText(ctx, c.name, tx + tabW / 2 + 8, tPy + 14, {
      font: `800 12px ${FONT_STACK}`,
      fill: isUnlocked ? '#ffffff' : '#cbd5e1',
      stroke: isActive ? '#78350f' : '#0f172a',
      lineWidth: 2.5,
    });
    drawOutlinedText(ctx, isUnlocked ? `Lv.${(save.heroCharacterLevels && save.heroCharacterLevels[cid]) || 1}` : `${c.unlockStage}关`,
      tx + tabW / 2 + 8, tPy + 30, {
        font: `700 10px ${FONT_NUM}`,
        fill: isUnlocked ? '#fef08a' : '#94a3b8',
        stroke: isActive ? '#78350f' : '#0f172a',
        lineWidth: 2.2,
      });
    hits.add(tx, ty, tabW, 38, () => {
      soundFX.playClick();
      lobby.classModalClass = cid;
      lobby.classModalPage = 0;
      lobby.classSlotIdx = 0;
      if (isUnlocked) lobby.handleSwitchHeroClass?.(cid);
    });
  });

  // Selected class summary
  const sumY = tabY + 48;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx + 16, sumY, mw - 32, 92, 12);
  ctx.clip();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(mx + 16, sumY, mw - 32, 92);
  const woodPanel = getImage(GAME_IMAGES.uiWoodFramePanel);
  if (woodPanel) {
    ctx.globalAlpha = 0.16;
    drawCoverImage(ctx, woodPanel, mx + 16, sumY, mw - 32, 92);
    ctx.globalAlpha = 1;
  }
  const poseImg = getHeroClassPoseImage(classId);
  if (poseImg) {
    const poseW = Math.min(mw * 0.42, 150);
    drawCoverImage(ctx, poseImg, mx + mw - 16 - poseW, sumY, poseW, 92);
    const fade = ctx.createLinearGradient(mx + mw - 16 - poseW - 36, 0, mx + mw - 16 - poseW, 0);
    fade.addColorStop(0, 'rgba(15, 23, 42, 1)');
    fade.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = fade;
    ctx.fillRect(mx + mw - 16 - poseW - 36, sumY, 36, 92);
  }
  ctx.restore();
  ctx.strokeStyle = cfg.accentColor || '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(mx + 16, sumY, mw - 32, 92, 12);
  ctx.stroke();
  drawOutlinedText(ctx, `${cfg.title}`, mx + 28, sumY + 18, {
    font: `800 13px ${FONT_STACK}`, fill: '#e2e8f0', align: 'left', maxWidth: mw - 165,
  });
  ctx.font = `600 10px ${FONT_STACK}`;
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  const desc = wrapLines(ctx, cfg.description, mw - 170).slice(0, 3);
  desc.forEach((line, i) => ctx.fillText(line, mx + 28, sumY + 36 + i * 14));
  ctx.font = `800 11px ${FONT_NUM}`;
  ctx.fillStyle = '#fcd34d';
  ctx.fillText(`战力 ${stats.combatPower}  攻击 ${stats.atk}  耐久 ${stats.hp}`,
    mx + 28, sumY + 84, mw - 170);

  // Upgrade / breakthrough button
  const btnY = sumY + 100;
  const btnW = mw - 32;
  const enough = (save.materials?.[upCost.tier] || 0) >= upCost.amount && save.coins >= upCost.coins;
  const upPy = draw3DButton(ctx, mx + 16, btnY, btnW, 34, {
    radius: 11,
    topColor: enough ? '#fde047' : '#64748b',
    midColor: enough ? '#fbbf24' : '#475569',
    bottomColor: enough ? '#f59e0b' : '#334155',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#0b0d14',
    lipDepth: 3,
    gloss: true,
  });
  drawOutlinedText(ctx,
    atWall
      ? `极限突破 ${classBt}→${classBt + 1} · ${MATERIAL_TIERS[upCost.tier].shortName}×${upCost.amount} / ${upCost.coins}金币`
      : `升级 Lv.${classLv}→${classLv + 1} · ${MATERIAL_TIERS[upCost.tier].shortName}×${upCost.amount} / ${upCost.coins}金币`,
    mx + mw / 2, upPy + 17, {
      font: `800 12px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: enough ? '#78350f' : '#0f172a',
      lineWidth: 2.8,
    });
  hits.add(mx + 16, btnY, btnW, 37, () => lobby.handleUpgradeHeroClass?.(classId));

  // Loadout slots
  const slotLabelY = btnY + 48;
  drawOutlinedText(ctx, `装备槽（${maxSlots}/4）· 点击选中后从下方选择武器`, mx + 22, slotLabelY, {
    font: `700 11px ${FONT_STACK}`, fill: '#cbd5e1', align: 'left',
  });
  const slotY = slotLabelY + 10;
  const slotW = (mw - 32 - 18) / 4;
  for (let i = 0; i < 4; i++) {
    const sx = mx + 16 + i * (slotW + 6);
    const wid = loadout[i];
    const locked = i >= maxSlots;
    const selected = i === (lobby.classSlotIdx || 0);
    const sPy = draw3DButton(ctx, sx, slotY, slotW, 62, {
      radius: 10,
      topColor: selected ? '#fde047' : locked ? '#475569' : '#64748b',
      midColor: selected ? '#fbbf24' : locked ? '#334155' : '#475569',
      bottomColor: selected ? '#f59e0b' : locked ? '#1e293b' : '#334155',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: '#0b0d14',
      lipDepth: 2.5,
      gloss: true,
    });
    if (locked) {
      drawOutlinedText(ctx, i === 2 ? '4关/破I' : '6关/破II', sx + slotW / 2, sPy + 31, {
        font: `700 10px ${FONT_NUM}`, fill: '#cbd5e1', stroke: '#0f172a', lineWidth: 2.2,
      });
    } else if (wid && HEROES[wid]) {
      drawHeroIcon(ctx, wid, sx + slotW / 2, sPy + 25, 30);
      drawOutlinedText(ctx, HEROES[wid].name, sx + slotW / 2, sPy + 51, {
        font: `700 10px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: selected ? '#78350f' : '#0f172a',
        lineWidth: 2.2,
      });
    } else {
      drawOutlinedText(ctx, '空', sx + slotW / 2, sPy + 31, {
        font: `800 12px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: selected ? '#78350f' : '#0f172a',
        lineWidth: 2.4,
      });
    }
    hits.add(sx, slotY, slotW, 62, () => {
      soundFX.playClick();
      lobby.classSlotIdx = i;
      if (wid && HEROES[wid]) {
        lobby.selectedHeroInspect = wid;
        lobby.modal = 'NONE';
      }
    });
  }

  // Weapon picker (paged)
  const owned = EQUIPPABLE_WEAPON_ORDER.filter((id) => (save.unlockedHeroes || []).includes(id));
  const page = Math.max(0, lobby.classModalPage || 0);
  const perPage = 8;
  const pageCount = Math.max(1, Math.ceil(owned.length / perPage));
  const listY = slotY + 72;
  const rowH = 34;
  const colW = (mw - 32 - 8) / 2;
  owned.slice(page * perPage, page * perPage + perPage).forEach((wid, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = mx + 16 + col * (colW + 8);
    const by = listY + row * rowH;
    const equippedIdx = loadout.indexOf(wid);
    ctx.fillStyle = equippedIdx >= 0 ? 'rgba(251, 191, 36, 0.18)' : 'rgba(15, 23, 42, 0.65)';
    ctx.strokeStyle = equippedIdx >= 0 ? '#fbbf24' : '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, colW, 30, 8);
    ctx.fill();
    ctx.stroke();
    drawHeroIcon(ctx, wid, bx + 17, by + 15, 22);
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = equippedIdx >= 0 ? '#fde68a' : '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${HEROES[wid].name}${equippedIdx >= 0 ? ` · ${equippedIdx + 1}号` : ''}`,
      bx + 32, by + 15, colW - 38);
    hits.add(bx, by, colW, 30, () => lobby.handleEquipClassWeapon?.(wid, lobby.classSlotIdx || 0));
  });
  if (owned.length === 0) {
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('暂无可装备武器，通关或开箱解锁后再来配置', mx + mw / 2, listY + 20);
  }
  const pageY = listY + perPage / 2 * rowH + 6;
  drawOutlinedText(ctx, `${page + 1}/${pageCount}`, mx + mw / 2, pageY + 12, {
    font: `800 11px ${FONT_NUM}`, fill: '#fcd34d',
  });
  const prevPy = draw3DButton(ctx, mx + 20, pageY, 58, 24, {
    radius: 9,
    topColor: page > 0 ? '#64748b' : '#475569',
    bottomColor: page > 0 ? '#334155' : '#1e293b',
    borderColor: '#0b0d14',
    borderWidth: 1.8,
    lipColor: '#0b0d14',
    lipDepth: 2,
    gloss: true,
  });
  drawOutlinedText(ctx, '上一页', mx + 49, prevPy + 12, {
    font: `800 10px ${FONT_STACK}`, fill: '#ffffff', stroke: '#0f172a', lineWidth: 2.2,
  });
  hits.add(mx + 20, pageY, 58, 26, () => {
    lobby.classModalPage = Math.max(0, page - 1);
  });
  const nextPy = draw3DButton(ctx, mx + mw - 78, pageY, 58, 24, {
    radius: 9,
    topColor: page < pageCount - 1 ? '#64748b' : '#475569',
    bottomColor: page < pageCount - 1 ? '#334155' : '#1e293b',
    borderColor: '#0b0d14',
    borderWidth: 1.8,
    lipColor: '#0b0d14',
    lipDepth: 2,
    gloss: true,
  });
  drawOutlinedText(ctx, '下一页', mx + mw - 49, nextPy + 12, {
    font: `800 10px ${FONT_STACK}`, fill: '#ffffff', stroke: '#0f172a', lineWidth: 2.2,
  });
  hits.add(mx + mw - 78, pageY, 58, 26, () => {
    lobby.classModalPage = Math.min(pageCount - 1, page + 1);
  });

  // Default weapon hint
  drawOutlinedText(ctx, `当前英雄默认武器：${HEROES[defaultWeapon].name}（自动出阵，不占装备槽）`,
    mx + mw / 2, my + mh - 14, { font: `600 10px ${FONT_STACK}`, fill: '#94a3b8' });
}

function renderHeroInspectModal(ctx, W, H, hits, lobby) {
  const { save } = lobby;
  const heroId = lobby.selectedHeroInspect;
  const hero = HEROES[heroId];
  const unlocked = save.unlockedHeroes.includes(heroId);
  const lv = (save.heroLevels && save.heroLevels[heroId]) || 1;
  const shards = (save.weaponShards && save.weaponShards[heroId]) || 0;
  const reqShards = getWeaponShardsRequired(1);
  const isDefault = isDefaultHeroWeapon(heroId);
  const bt = (save.weaponBreakthroughs && save.weaponBreakthroughs[heroId]) || 0;
  const atWall = lv >= getWeaponMaxLevelForBreakthrough(bt) && lv < MAX_WEAPON_LEVEL && bt < 3;
  const atMax = lv >= MAX_WEAPON_LEVEL;
  const upCost = isDefault || atMax
    ? null
    : atWall
      ? getWeaponBreakthroughCost(heroId, bt)
      : getWeaponUpgradeCost(heroId, lv);
  const coinCost = upCost ? upCost.coins : 0;
  const curSlotIdx = save.equippedSlots.indexOf(heroId);
  const canUpgrade = Boolean(
    unlocked && !isDefault && !atMax && upCost &&
    (save.materials?.[upCost.tier] || 0) >= upCost.amount &&
    save.coins >= upCost.coins &&
    (!atWall || shards >= (upCost.shards || 0))
  );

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
    const closePy = draw3DButton(ctx, cx, cy, 28, 28, {
      radius: 9,
      topColor: '#fb7185',
      bottomColor: '#e11d48',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: '#0b0d14',
      lipDepth: 2.5,
      gloss: true,
    });
    drawVectorIcon(ctx, 'close', cx + 14, closePy + 14, 14, '#ffffff', 2.4);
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
  ctx.fillText('突破阶数', mx + 34 + statW, y + 14);
  ctx.font = `800 15px ${FONT_NUM}`;
  ctx.fillStyle = '#bef264';
  ctx.fillText(`${bt}/3`, mx + 42 + statW, y + 33);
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

      const slotPy = draw3DButton(ctx, sx, y, slotW, 28, {
        radius: 9,
        topColor: isHere ? '#34d399' : isBlocked ? '#334155' : '#64748b',
        bottomColor: isHere ? '#059669' : isBlocked ? '#1e293b' : '#334155',
        borderColor: '#0b0d14',
        borderWidth: 1.8,
        lipColor: '#0b0d14',
        lipDepth: 2.5,
        gloss: true,
      });

      drawOutlinedText(
        ctx,
        blockedStarter ? '不可首发' : sIdx === 0 ? '1号首发' : `${sIdx + 1}号位`,
        sx + slotW / 2,
        slotPy + 14.5,
        {
          font: `800 11px ${FONT_STACK}`,
          fill: isBlocked ? '#94a3b8' : '#ffffff',
          stroke: isHere ? '#064e3b' : '#0f172a',
          lineWidth: 2.4,
        }
      );
      hitIfBodyVisible(sx, y, slotW, 30, () => lobby.handleEquipToSlot(heroId, sIdx));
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
      borderColor: '#0b0d14',
      borderWidth: 2.2,
      lipColor: '#0b0d14',
      lipDepth: 3,
      gloss: true,
    });

    drawOutlinedText(
      ctx,
      atWall && upCost
        ? `极限突破 (${MATERIAL_TIERS[upCost.tier].shortName}×${upCost.amount} / 碎片${shards}/${upCost.shards} / ${coinCost}币)`
        : `升级武器  (${upCost ? MATERIAL_TIERS[upCost.tier].shortName + '×' + upCost.amount : '已满级'} / ${coinCost}金币)`,
      btnX + btnW / 2,
      py + btnH / 2 + 0.5,
      {
        font: `800 ${atWall ? 11.5 : 13}px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: canUpgrade ? '#14532d' : '#78350f',
        lineWidth: 2.8,
      }
    );
    hitIfBodyVisible(btnX, y, btnW, btnH + 3, () => lobby.handleUpgradeHero(heroId));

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
        borderWidth: 2.2,
        lipColor: '#0b0d14',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(ctx, `消耗 ${reqShards} 碎片立即解锁`, btnX + btnW / 2, py + btnH / 2 + 0.5, {
        font: `800 14px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#14532d',
        lineWidth: 2.8,
      });
      hitIfBodyVisible(btnX, y, btnW, btnH + 3, () => lobby.handleUnlockByShards(heroId));
    } else {
      const py = draw3DButton(ctx, btnX, y, btnW, btnH, {
        radius: 12,
        topColor: '#38bdf8',
        bottomColor: '#2563eb',
        borderColor: '#0b0d14',
        borderWidth: 2.2,
        lipColor: '#0b0d14',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(
        ctx,
        lobby.hasShopUnlocked ? '前往宝箱商店抽卡解锁' : '通关第 5 关解锁珍宝商店抽卡',
        btnX + btnW / 2,
        py + btnH / 2 + 0.5,
        {
          font: `800 13px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#1e3a8a',
          lineWidth: 2.8,
        }
      );
      hitIfBodyVisible(btnX, y, btnW, btnH, () => {
        if (!lobby.hasShopUnlocked) {
          soundFX.playDamage();
          lobby.showToast('通关第 5 关解锁珍宝商店后即可抽卡获取');
          return;
        }
        soundFX.playClick();
        lobby.selectedHeroInspect = null;
        lobby.activeTab = 'SHOP';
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

  ctx.fillStyle = 'rgba(36, 21, 12, 0.7)';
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
  // H5 签到弹窗高度由内容撑开（max-w-xs + p-4 + space-y-3），不占满可用高度
  else if (modal === 'CHECKIN') desiredH = 420;
  else if (modal === 'CODEX') desiredH = Math.max(260, Math.round(availH * 0.94));
  // 头部设置按钮承接原底部按钮 + 删除「操作方式」行，整体少约 100px
  else if (modal === 'PROFILE') desiredH = Math.max(340, Math.round(availH * 0.96) - 100);
  else if (modal === 'CHAPTER_INFO') {
    ctx.font = `600 12px ${FONT_STACK}`;
    chapterLines = wrapLines(ctx, mapCfg.description, preBw - 24);
    chapterBoxH = Math.max(40, chapterLines.length * 18 + 20);
    desiredH = 72 + chapterBoxH + 12 + 118 + 18;
  } else if (modal === 'SHOP_HELP') {
    desiredH = 396;
  } else if (modal === 'WEAPON_HELP') {
    const rawBlocks = [
      {
        title: '上阵槽位与「首发」规则',
        text: '英雄共可配置 4 把上阵武器。开局进入战斗时，系统会优先派出 1 号位（首发）武器作战；只有稳定直射型武器可担任首发，召唤、光束、横扫与控场类武器需配置在 2~4 号位，局内击碎黄金宝箱即可陆续召唤助战！',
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

  // H5 LobbyScreen 1922: rounded-2xl bg-[#fff8ea]/95 border-2 border-[#5c3618]
  //   shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)]
  ctx.fillStyle = 'rgba(74, 43, 19, 0.55)';
  ctx.beginPath();
  ctx.roundRect(mx, my + 6, mw, mh, 22);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 234, 0.96)';
  ctx.strokeStyle = '#5c3618';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 22);
  ctx.fill();
  ctx.stroke();

  // Header 图标框 H5: w-8 h-8 rounded-xl bg-[#3d2312] border-2 border-[#8b5a2b]
  ctx.fillStyle = '#3d2312';
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 2;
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
  drawVectorIcon(ctx, hIcon, mx + 32, my + 32, 16, '#fcd34d', 2);

  const titles = {
    SETTINGS: '游戏设置',
    CHECKIN: '七日签到好礼',
    CHAPTER_INFO: `${mapCfg.name} · 第 ${currentStage.globalStage} 关`,
    CODEX: `全${HERO_ORDER.length}款武器图鉴`,
    PROFILE: '指挥官战绩',
    SHOP_HELP: '宝箱产出概率',
    WEAPON_HELP: '上阵武器与伤害增强说明',
  };
  ctx.font = `900 16px ${FONT_STACK}`;
  ctx.fillStyle = '#4a2b13';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(titles[modal] || '', mx + 58, modal === 'CHECKIN' ? my + 26 : my + 32, mw - (modal === 'PROFILE' ? 148 : 110));

  if (modal === 'CHECKIN') {
    const cnt = save.checkInCount % 7 === 0 && !canCheckIn ? 7 : save.checkInCount % 7;
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    ctx.fillText(`每日登录领补给 · 已累计签到 ${cnt}/7 天`, mx + 58, my + 43);
  }

  // Close Button H5: rose→red 渐变 + border-[#4a2b13] + 白 X
  const closeX = mx + mw - 46;
  const closeY = my + 16;

  // PROFILE 头部设置按钮（H5: w-8 h-8 rounded-xl bg-[#faeed6] border-2 border-[#5c3618]
  // text-[#4a2b13] shadow-[0_2px_0_#5c3618]），与关闭按钮间隔 8px
  if (modal === 'PROFILE') {
    const setIconX = closeX - 38;
    const setPy = draw3DButton(ctx, setIconX, closeY, 30, 30, {
      radius: 10,
      topColor: '#fffdf7',
      bottomColor: '#f5e3c3',
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#4a2b13',
      lipDepth: 2.5,
      gloss: true,
    });
    drawVectorIcon(ctx, 'settings', setIconX + 15, setPy + 15, 16, '#4a2b13', 2);
    hits.add(setIconX - 4, closeY - 4, 38, 40, () => {
      soundFX.playClick();
      lobby.modal = 'SETTINGS';
      lobby.refreshCloudMeta && lobby.refreshCloudMeta();
    });
  }
  const utilClosePy = draw3DButton(ctx, closeX, closeY, 30, 30, {
    radius: 10,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#4a2b13',
    borderWidth: 2,
    lipColor: '#4a2b13',
    lipDepth: 2.5,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', closeX + 15, utilClosePy + 15, 15, '#ffffff', 2.4);
  hits.add(closeX - 4, closeY - 4, 38, 40, () => {
    lobby.modal = 'NONE';
  });

  // Divider H5: border-b-2 border-[#dfc39b]
  ctx.fillStyle = '#dfc39b';
  ctx.fillRect(mx + 16, my + 60, mw - 32, 2);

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
      const togglePy = draw3DButton(ctx, tX, tY, 60, tH, {
        radius: 10,
        topColor: active ? '#34d399' : '#64748b',
        bottomColor: active ? '#059669' : '#334155',
        borderColor: '#0b0d14',
        borderWidth: 2,
        lipColor: '#0b0d14',
        lipDepth: 2.5,
        gloss: true,
      });
      drawOutlinedText(ctx, active ? '开启' : '关闭', tX + 30, togglePy + tH / 2 + 0.5, {
        font: `800 12px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: active ? '#064e3b' : '#0f172a',
        lineWidth: 2.5,
      });
      hits.add(tX, tY, 60, tH + 3, onToggle);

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

    const upPy = draw3DButton(ctx, upX, cBtnY, halfW, cBtnH, {
      radius: 12,
      topColor: upBusy ? '#64748b' : '#38bdf8',
      bottomColor: upBusy ? '#475569' : '#0284c7',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: '#0b0d14',
      lipDepth: 3,
      gloss: true,
    });
    drawOutlinedText(ctx, upBusy ? '上传中...' : '上传至云端', upX + halfW / 2, upPy + cBtnH / 2 + 0.5, {
      font: `800 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: upBusy ? '#1e293b' : '#0c4a6e',
      lineWidth: 2.8,
    });
    hits.add(upX, cBtnY, halfW, cBtnH + 3, () => {
      if (lobby.syncUploadCloud) lobby.syncUploadCloud();
    });

    const dlPy = draw3DButton(ctx, dlX, cBtnY, halfW, cBtnH, {
      radius: 12,
      topColor: dlBusy ? '#64748b' : '#fcd34d',
      bottomColor: dlBusy ? '#475569' : '#f59e0b',
      borderColor: '#0b0d14',
      borderWidth: 2,
      lipColor: '#0b0d14',
      lipDepth: 3,
      gloss: true,
    });
    drawOutlinedText(ctx, dlBusy ? '拉取中...' : '从云端拉取', dlX + halfW / 2, dlPy + cBtnH / 2 + 0.5, {
      font: `800 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: dlBusy ? '#1e293b' : '#78350f',
      lineWidth: 2.8,
    });
    hits.add(dlX, cBtnY, halfW, cBtnH + 3, () => {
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
    const resetPy = draw3DButton(ctx, bx, by, bw, resetH, {
      radius: 14,
      topColor: '#fb7185',
      bottomColor: '#e11d48',
      borderColor: '#4a2b13',
      borderWidth: 2.2,
      lipColor: '#4a2b13',
      lipDepth: 3,
      gloss: true,
    });
    drawOutlinedText(ctx, '重置本地存档进度', bx + bw / 2, resetPy + resetH / 2 + 0.5, {
      font: `800 12.5px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#4c0519',
      lineWidth: 2.8,
    });
    hits.add(bx, by, bw, resetH + 3, () => {
      lobby.onResetSave();
    });
  } else if (modal === 'CHECKIN') {
    // H5 LobbyScreen.tsx 2195-2429：七日签到好礼
    const cycleCount =
      save.checkInCount > 0 && save.checkInCount % 7 === 0 && !canCheckIn
        ? 7
        : save.checkInCount % 7;
    const isFirstCycle =
      (save.checkInCount || 0) < 7 || (save.checkInCount === 7 && !canCheckIn);

    // H5 2201: 7-day cycle progress dots
    const dotH = 20;
    ctx.fillStyle = '#faeed6';
    ctx.strokeStyle = '#dfc39b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, dotH, 10);
    ctx.fill();
    ctx.stroke();
    const segGap = 6;
    const segW = (bw - 20 - segGap * 6) / 7;
    for (let i = 0; i < 7; i++) {
      const done = i < cycleCount;
      const active = i === cycleCount && canCheckIn;
      ctx.fillStyle = done ? '#059669' : active ? '#f59e0b' : '#dfc39b';
      ctx.beginPath();
      ctx.roundRect(bx + 10 + i * (segW + segGap), by + 7, segW, 6, 3);
      ctx.fill();
    }
    by += dotH + 10;

    // 紧凑版前 6 天卡片（86px 高）+ 放大突出的第 7 天终极大奖（116px 高）
    const cardGap = 6;
    const cw = (bw - cardGap * 2) / 3;
    const ch = 86;
    const iconTypeOf = (t) => t === 'coins' ? 'coin' : t === 'stamina' ? 'meat' : t === 'gems' ? 'gem' : 'ticket';
    const typeNameOf = (t) => t === 'coins' ? '金币' : t === 'stamina' ? '体力' : t === 'gems' ? '钻石' : '入场券';
    const accentOf = (t) => t === 'coins' ? '#c2410c' : t === 'stamina' ? '#b45309' : t === 'gems' ? '#047857' : '#b45309';
    const glowOf = (t) =>
      t === 'coins' ? ['#fef3c7', '#fcd34d'] :
      t === 'stamina' ? ['#ffedd5', '#fdba74'] :
      t === 'gems' ? ['#d1fae5', '#6ee7b7'] : ['#fef9c3', '#fde047'];
    const drawDayPill = (cx, cy, label, isToday, claimed) => {
      ctx.font = `900 9.5px ${FONT_STACK}`;
      const pw = ctx.measureText(label).width + 10;
      ctx.fillStyle = isToday ? '#fbbf24' : claimed ? '#d1fae5' : '#faeed6';
      ctx.beginPath();
      ctx.roundRect(cx + 7, cy + 6, pw, 13, 4);
      ctx.fill();
      ctx.fillStyle = isToday ? '#2b180c' : claimed ? '#047857' : '#7c4d25';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx + 12, cy + 12.5);
      return pw;
    };

    let todayGuideTarget = null;
    for (let idx = 0; idx < 6; idx++) {
      const item = getCheckInRewardForCycle(idx, isFirstCycle);
      const isWeapon = item.type === 'weapon';
      const claimed = idx < cycleCount;
      const isToday = idx === cycleCount && canCheckIn;
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = bx + col * (cw + cardGap);
      const cy = by + row * (ch + cardGap);

      ctx.fillStyle = isToday ? '#3d2312' : claimed ? '#e8f5e9' : isWeapon ? '#f0f9ff' : '#fffdf7';
      ctx.strokeStyle = isToday
        ? isWeapon
          ? '#22d3ee'
          : '#f59e0b'
        : claimed
          ? 'rgba(16,185,129,0.6)'
          : isWeapon
            ? '#0ea5e9'
            : '#b78958';
      ctx.lineWidth = isToday ? 2 : isWeapon ? 1.8 : 1.5;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 11);
      ctx.fill();
      ctx.stroke();

      drawDayPill(cx, cy, isToday ? '今日' : `第${item.day}天`, isToday, claimed);
      if (claimed) {
        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.arc(cx + cw - 13, cy + 12.5, 6.5, 0, Math.PI * 2);
        ctx.fill();
        drawVectorIcon(ctx, 'check', cx + cw - 13, cy + 12.5, 9, '#ffffff', 2.6);
      }

      const pedS = 34;
      const pedX = cx + (cw - pedS) / 2;
      const pedY = cy + 23;
      if (isWeapon) {
        ctx.fillStyle = isToday ? 'rgba(34,211,238,0.22)' : '#e0f2fe';
        ctx.strokeStyle = isToday ? 'rgba(103,232,249,0.78)' : '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(pedX, pedY, pedS, pedS, 9);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        if (claimed) ctx.globalAlpha = 0.72;
        drawHeroIcon(ctx, item.heroId, pedX + pedS / 2, pedY + pedS / 2, 26);
        ctx.restore();
        if (!claimed) {
          drawVectorIcon(ctx, 'sparkles', pedX + pedS - 1, pedY, 10, '#0ea5e9', 2);
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.font = `900 12px ${FONT_STACK}`;
        ctx.fillStyle = isToday ? '#67e8f9' : claimed ? '#7c5e3c' : '#0369a1';
        ctx.fillText((HEROES[item.heroId] && HEROES[item.heroId].name) || item.label, cx + cw / 2, cy + 70);
        ctx.font = `700 9.5px ${FONT_STACK}`;
        ctx.fillStyle = isToday ? 'rgba(207,250,254,0.9)' : '#0284c7';
        ctx.fillText(claimed ? '已领取' : '限定武器', cx + cw / 2, cy + 81);
      } else {
        const iconType = iconTypeOf(item.type);
        const typeName = typeNameOf(item.type);
        const glow = glowOf(item.type);
        ctx.fillStyle = isToday ? 'rgba(251,191,36,0.2)' : glow[0];
        ctx.strokeStyle = isToday ? 'rgba(251,191,36,0.6)' : glow[1];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(pedX, pedY, pedS, pedS, 9);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        if (claimed) ctx.globalAlpha = 0.7;
        drawResourceIcon(ctx, iconType, pedX + pedS / 2, pedY + pedS / 2, 22);
        ctx.restore();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.font = `900 12.5px ${FONT_NUM}`;
        ctx.fillStyle = isToday ? '#fcd34d' : claimed ? '#7c5e3c' : accentOf(item.type);
        ctx.fillText(`×${item.amount}`, cx + cw / 2, cy + 70);
        ctx.font = `700 9.5px ${FONT_STACK}`;
        ctx.fillStyle = isToday ? 'rgba(254,243,199,0.8)' : '#7c4d25';
        ctx.fillText(claimed ? '已领取' : typeName, cx + cw / 2, cy + 81);
      }

      if (isToday) {
        todayGuideTarget = { x: cx + cw / 2, y: cy + 2 };
        hits.add(cx, cy, cw, ch, () => lobby.handleCheckIn());
      }
    }

    by += 2 * ch + cardGap + 8;
    // 第 7 天终极大奖卡片：高度大于上方 6 格卡片（116px > 86px），视觉更大更突出
    const d7 = getCheckInRewardForCycle(6, isFirstCycle);
    const d7IsWeapon = d7.type === 'weapon';
    const d7WeaponName = d7IsWeapon ? ((HEROES[d7.heroId] && HEROES[d7.heroId].name) || d7.label) : '';
    const d7Claimed = 6 < cycleCount;
    const d7Today = cycleCount === 6 && canCheckIn;
    const d7H = 116;
    if (!d7Today && !d7Claimed) {
      ctx.fillStyle = d7IsWeapon ? 'rgba(2, 132, 199, 0.22)' : 'rgba(180, 83, 9, 0.2)';
      ctx.beginPath();
      ctx.roundRect(bx, by + 3, bw, d7H, 16);
      ctx.fill();
      ctx.fillStyle = d7IsWeapon
        ? makeLinearGradient(ctx, bx, by, bx + bw, by + d7H, [
            [0, '#f0f9ff'],
            [0.55, '#e0f2fe'],
            [1, '#bae6fd'],
          ])
        : makeLinearGradient(ctx, bx, by, bx + bw, by + d7H, [
            [0, '#fffdf7'],
            [0.55, '#fff6e0'],
            [1, '#fde8bd'],
          ]);
    } else {
      ctx.fillStyle = d7Today ? (d7IsWeapon ? '#0c3b4e' : '#3d2312') : '#e8f5e9';
    }
    ctx.strokeStyle = d7Today
      ? d7IsWeapon
        ? '#22d3ee'
        : '#f59e0b'
      : d7Claimed
        ? 'rgba(16,185,129,0.7)'
        : d7IsWeapon
          ? '#0284c7'
          : '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, d7H, 16);
    ctx.fill();
    ctx.stroke();

    const d7IconS = 66;
    const d7IconX = bx + 14;
    const d7IconY = by + (d7H - d7IconS) / 2;
    ctx.fillStyle = d7IsWeapon
      ? d7Today
        ? 'rgba(34,211,238,0.2)'
        : '#f0f9ff'
      : d7Today
        ? 'rgba(251,191,36,0.2)'
        : '#fff8ea';
    ctx.strokeStyle = d7IsWeapon
      ? d7Today
        ? 'rgba(103,232,249,0.78)'
        : '#38bdf8'
      : d7Today
        ? 'rgba(251,191,36,0.7)'
        : '#e5b869';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(d7IconX, d7IconY, d7IconS, d7IconS, 14);
    ctx.fill();
    ctx.stroke();
    if (d7IsWeapon) {
      ctx.save();
      if (d7Claimed) ctx.globalAlpha = 0.72;
      drawHeroIcon(ctx, d7.heroId, d7IconX + d7IconS / 2, d7IconY + d7IconS / 2, 50);
      ctx.restore();
      if (!d7Claimed) {
        drawVectorIcon(ctx, 'sparkles', d7IconX + d7IconS - 1, d7IconY - 1, 14, '#38bdf8', 2.2);
      }
    } else {
      drawResourceIcon(ctx, iconTypeOf(d7.type), d7IconX + d7IconS / 2, d7IconY + d7IconS / 2, 46);
      drawVectorIcon(ctx, 'sparkles', d7IconX + d7IconS - 1, d7IconY - 1, 14, '#fbbf24', 2.2);
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const d7Tx = d7IconX + d7IconS + 14;
    ctx.font = `900 14px ${FONT_STACK}`;
    ctx.fillStyle = d7IsWeapon
      ? d7Today
        ? '#67e8f9'
        : '#0c4a6e'
      : d7Today
        ? '#fcd34d'
        : '#4a2b13';
    ctx.fillText('第 7 天', d7Tx, by + 40);
    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = d7IsWeapon
      ? d7Today
        ? 'rgba(207,250,254,0.95)'
        : '#0369a1'
      : d7Today
        ? 'rgba(254,243,199,0.95)'
        : '#5c3618';
    ctx.fillText(
      d7IsWeapon ? '限定武器 · 助战冲关' : `海量${typeNameOf(d7.type)}补给 · 助战冲关`,
      d7Tx,
      by + 64
    );
    ctx.font = `600 10.5px ${FONT_STACK}`;
    ctx.fillStyle = d7IsWeapon
      ? d7Today
        ? 'rgba(165,243,252,0.82)'
        : '#0284c7'
      : d7Today
        ? 'rgba(253,230,138,0.75)'
        : '#8b5a2b';
    ctx.fillText(d7IsWeapon ? '首周压轴 · 重复得10碎片' : '连续签到压轴豪礼', d7Tx, by + 84);

    ctx.textAlign = 'right';
    if (d7IsWeapon) {
      ctx.font = `900 20px ${FONT_STACK}`;
      ctx.fillStyle = d7Today ? '#67e8f9' : d7Claimed ? '#047857' : '#0369a1';
      ctx.fillText(d7WeaponName, bx + bw - 14, by + 54);
    } else {
      ctx.font = `900 22px ${FONT_NUM}`;
      ctx.fillStyle = d7Today ? '#fcd34d' : '#c2410c';
      ctx.fillText(`×${d7.amount}`, bx + bw - 14, by + 54);
    }
    const tagTxt = d7Claimed ? '已领取' : d7Today ? '今日可领' : d7IsWeapon ? '限定武器' : typeNameOf(d7.type);
    ctx.font = `700 10px ${FONT_STACK}`;
    const tagW = Math.max(42, ctx.measureText(tagTxt).width + 16);
    const tagX = bx + bw - 14 - tagW;
    const tagY = by + 66;
    ctx.fillStyle = d7Claimed
      ? '#d1fae5'
      : d7Today
        ? d7IsWeapon
          ? '#22d3ee'
          : '#fbbf24'
        : d7IsWeapon
          ? '#e0f2fe'
          : '#faeed6';
    ctx.strokeStyle = d7Claimed
      ? '#34d399'
      : d7Today
        ? d7IsWeapon
          ? '#22d3ee'
          : '#fbbf24'
        : d7IsWeapon
          ? '#38bdf8'
          : '#dfc39b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, tagW, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = d7Claimed
      ? '#047857'
      : d7Today
        ? d7IsWeapon
          ? '#083344'
          : '#2b180c'
        : d7IsWeapon
          ? '#0369a1'
          : '#7c4d25';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagTxt, tagX + tagW / 2, tagY + 9);
    ctx.textBaseline = 'alphabetic';
    if (d7Today) {
      todayGuideTarget = { x: bx + bw - 54, y: by + 2 };
      hits.add(bx, by, bw, d7H, () => lobby.handleCheckIn());
    }

    if (todayGuideTarget) {
      drawTutorialGuideArrow(
        ctx,
        todayGuideTarget.x,
        todayGuideTarget.y,
        '点击领取',
        lobby.animTime,
        { maxW: W, direction: 'down' }
      );
    }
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
    // H5 LobbyScreen.tsx 2518-2683：指挥官战绩
    const bodyAvail = Math.max(280, my + mh - by - 14);
    const unlockedClasses = save.unlockedHeroClasses || ['gun'];
    const unlockedNpcs = save.unlockedNpcs || [];
    const avatarId = save.avatarId || save.avatarHeroClass || save.activeHeroClass;

    // 统一头像列表：H5 先英雄职业，后 NPC
    const avatars = [
      ...HERO_CLASS_ORDER.map((cid) => ({
        id: cid, kind: 'hero', name: (HERO_CLASSES[cid] && HERO_CLASSES[cid].name) || cid,
        unlocked: unlockedClasses.includes(cid),
        condition: (HERO_CLASSES[cid] && HERO_CLASSES[cid].unlockStage) > 0
          ? `通关第 ${HERO_CLASSES[cid].unlockStage} 关解锁英雄「${(HERO_CLASSES[cid] && HERO_CLASSES[cid].name) || cid}」`
          : `初始解锁英雄「${(HERO_CLASSES[cid] && HERO_CLASSES[cid].name) || cid}」`,
      })),
      ...NPC_ORDER.filter((nid) => NPCS[nid]).map((nid) => ({
        id: nid, kind: 'npc', name: NPCS[nid].name,
        unlocked: unlockedNpcs.includes(nid),
        condition: `前往第 ${NPCS[nid].unlockStage} 关击败守卫并击破魔笼，成功解救「${NPCS[nid].name}」即可解锁`,
      })),
    ];
    const unlockedAvatarCount = avatars.filter((a) => a.unlocked).length;

    // 头像面板 H5: p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958]
    const panelPad = 12;
    const avatarPanelH = Math.min(232, Math.max(160, Math.round(bodyAvail * 0.46)));
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#b78958';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, avatarPanelH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('头像', bx + panelPad, by + 14);
    ctx.font = `700 10px ${FONT_NUM}`;
    ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'right';
    ctx.fillText(`${unlockedAvatarCount}/${avatars.length}`, bx + bw - panelPad, by + 14);

    // 5 列头像网格，max-h-[216px] overflow-y-auto
    const gridX = bx + panelPad;
    const gridY = by + 28;
    const gridW = bw - panelPad * 2;
    const gridH = avatarPanelH - 38;
    const cellGap = 8;
    const cell = (gridW - cellGap * 4) / 5;
    const cols = 5;
    const rows = Math.ceil(avatars.length / cols);
    const totalGridH = rows * (cell + cellGap);
    if (!lobby.profileAvatarScroll) lobby.profileAvatarScroll = { offset: 0, maxScroll: 0 };
    const scrollOff = totalGridH > gridH ? lobby.profileAvatarScroll.offset : 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(gridX, gridY, gridW, gridH);
    ctx.clip();
    avatars.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const ax = gridX + col * (cell + cellGap);
      const ay = gridY + row * (cell + cellGap) - scrollOff;
      if (ay + cell < gridY || ay > gridY + gridH) return;
      const selected = avatarId === item.id;

      // H5: selected bg-amber-200 border-[#f59e0b] ring-2 ring-amber-400；unlocked bg-[#faeed6] border-[#b78958]；locked bg-[#e6d5bc] border-[#b99c74] opacity-70
      ctx.fillStyle = selected ? '#fde68a' : item.unlocked ? '#faeed6' : '#e6d5bc';
      ctx.strokeStyle = selected ? '#f59e0b' : item.unlocked ? '#b78958' : '#b99c74';
      ctx.lineWidth = selected ? 2 : 2;
      ctx.beginPath();
      ctx.roundRect(ax, ay, cell, cell, 11);
      ctx.fill();
      ctx.stroke();

      // 内部渐变底 from-amber-100 to-amber-300 border-amber-800/80
      const innerPad = 3;
      const ix = ax + innerPad, iy = ay + innerPad, is = cell - innerPad * 2;
      ctx.fillStyle = makeLinearGradient(ctx, ix, iy, ix, iy + is, [[0, '#fef3c7'], [1, '#fcd34d']]);
      ctx.strokeStyle = 'rgba(146, 64, 14, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(ix, iy, is, is, 9);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      if (!item.unlocked) ctx.globalAlpha = 0.65;
      if (item.kind === 'hero') {
        const img = getHeroClassAvatarImage(item.id);
        if (img) ctx.drawImage(img, ix + 2, iy + 2, is - 4, is - 4);
        else drawHeroIcon(ctx, 'bullet', ix + is / 2, iy + is / 2, is - 8);
      } else {
        const img = getNpcHeadIcon(item.id);
        if (img) ctx.drawImage(img, ix + 2, iy + 2, is - 4, is - 4);
        else drawNpcHeadIcon(ctx, item.id, ix + is / 2, iy + is / 2, is - 8);
      }
      ctx.restore();

      if (!item.unlocked) {
        ctx.fillStyle = 'rgba(36, 21, 12, 0.55)';
        ctx.beginPath();
        ctx.roundRect(ix, iy, is, is, 9);
        ctx.fill();
        drawVectorIcon(ctx, 'lock', ix + is / 2, iy + is / 2, 15, '#fcd34d', 2);
      }

      if (selected) {
        // 勾选角标 w-4 h-4 rounded-full bg-emerald-600 border-[1.5px] border-white
        const bx2 = ax + cell - 4, by2 = ay + cell - 2;
        ctx.fillStyle = '#059669';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx2, by2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawVectorIcon(ctx, 'check', bx2, by2, 10, '#ffffff', 2.8);
      }

      const tapTop = Math.max(gridY, ay), tapBot = Math.min(gridY + gridH, ay + cell);
      if (tapBot > tapTop) {
        hits.add(ax, tapTop, cell, tapBot - tapTop, () => {
          soundFX.playClick();
          if (!item.unlocked) {
            if (lobby.showToast) lobby.showToast(item.condition);
            return;
          }
          lobby.onUpdateSave && lobby.onUpdateSave((prev) => ({
            ...prev,
            avatarId: item.id,
            ...(item.kind === 'hero' ? { avatarHeroClass: item.id } : {}),
          }));
        });
      }
    });
    ctx.restore();
    if (totalGridH > gridH) {
      hits.addScroll(gridX, gridY, gridW, gridH, lobby.profileAvatarScroll, totalGridH - gridH);
    }

    let cy = by + avatarPanelH + 10;
    const rowGap = 10;

    // 2 列统计卡 H5: p-3 rounded-xl bg-[#faeed6] border border-[#dfc39b]
    const statColW = (bw - 8) / 2;
    const statH = 62;
    [
      { label: '已解锁关卡', value: `${save.maxUnlockedStage || 1} / 30` },
      { label: '累计击退怪物', value: `${save.totalKills || 0} 只` },
    ].forEach((s, i) => {
      const sx = bx + i * (statColW + 8);
      ctx.fillStyle = '#faeed6';
      ctx.strokeStyle = '#dfc39b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(sx, cy, statColW, statH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#7c4d25';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.label, sx + 12, cy + 20);
      ctx.font = `900 18px ${FONT_NUM}`;
      ctx.fillStyle = i === 0 ? '#c2410c' : '#2b180c';
      ctx.fillText(s.value, sx + 12, cy + 43);
    });
    cy += statH + rowGap;

    // 4 列资源 H5: p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] grid-cols-4
    const resH = 66;
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#b78958';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, cy, bw, resH, 12);
    ctx.fill();
    ctx.stroke();
    const resItems = [
      { t: 'meat', v: save.stamina || 0, c: '#b45309' },
      { t: 'coin', v: save.coins || 0, c: '#c2410c' },
      { t: 'gem', v: save.gems || 0, c: '#047857' },
      { t: 'ticket', v: save.tickets || 0, c: '#b45309' },
    ];
    resItems.forEach((r, idx) => {
      const rx = bx + ((idx + 0.5) * bw) / 4;
      drawResourceIcon(ctx, r.t, rx, cy + 21, 22);
      ctx.font = `900 12px ${FONT_NUM}`;
      ctx.fillStyle = r.c;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${r.v}`, rx, cy + 48);
    });
    cy += resH + rowGap;

    // 信息行 H5: p-3 rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] flex justify-between
    const infoH = 44;
    const infoRows = [
      {
        left: '体力定时回复',
        right: (() => {
          const st = getStaminaRegenStatus(save, Date.now());
          return st.isFullOrOver
            ? `已满 ${save.stamina}/${save.maxStamina}（暂停）`
            : `每 ${STAMINA_REGEN_MINUTES} 分钟 +1（${st.nextLabel}）`;
        })(),
      },
    ];
    infoRows.forEach((row) => {
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = '#b78958';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, cy, bw, infoH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#7c4d25';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.left, bx + 12, cy + infoH / 2);
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.textAlign = 'right';
      ctx.fillText(row.right, bx + bw - 12, cy + infoH / 2, bw - 100);
      cy += infoH + rowGap;
    });

  } else if (modal === 'SHOP_HELP') {
    const activeTab = lobby.shopHelpTab === 'epic' ? 'epic' : 'normal';
    const tier = getChestTierInfo(activeTab, shopLevel);

    // 1. Segmented tabs: 普通宝箱 / 史诗宝箱
    const tabGap = 8;
    const tabW = (bw - tabGap) / 2;
    const tabH = 38;
    const tabY = by;
    [
      {
        id: 'normal',
        label: '普通宝箱',
        activeBg: '#0284c7',
        activeBorder: '#38bdf8',
      },
      {
        id: 'epic',
        label: '史诗宝箱',
        activeBg: '#9333ea',
        activeBorder: '#c084fc',
      },
    ].forEach((tab, idx) => {
      const tx = bx + idx * (tabW + tabGap);
      const isActive = activeTab === tab.id;
      ctx.fillStyle = isActive ? tab.activeBg : '#efe2c6';
      ctx.strokeStyle = isActive ? '#3d2312' : '#c9ad82';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tx, tabY, tabW, tabH, 12);
      ctx.fill();
      ctx.stroke();

      if (isActive) {
        ctx.strokeStyle = tab.activeBorder;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(tx + 2, tabY + 2, tabW - 4, tabH - 4, 10);
        ctx.stroke();
      }

      ctx.font = `900 13px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (isActive) {
        drawOutlinedText(ctx, tab.label, tx + tabW / 2, tabY + tabH / 2 + 0.5, '#ffffff', '#2b180c', 3);
      } else {
        ctx.fillStyle = '#6b4226';
        ctx.fillText(tab.label, tx + tabW / 2, tabY + tabH / 2 + 0.5);
      }

      hits.add(tx, tabY, tabW, tabH, () => {
        if (lobby.shopHelpTab !== tab.id) {
          soundFX.playClick();
          lobby.shopHelpTab = tab.id;
        }
      });
    });

    // 2. Compact shop level bar row
    const infoY = tabY + tabH + 10;
    const infoH = 30;
    ctx.fillStyle = '#efe2c6';
    ctx.strokeStyle = '#c9ad82';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, infoY, bw, infoH, 9);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`当前商店 Lv.${shopLevel}（${tier.tierLabel}）`, bx + 11, infoY + infoH / 2);
    ctx.font = `700 11px ${FONT_NUM}`;
    ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'right';
    ctx.fillText(`经验 ${shopExp}/${shopExpMax}`, bx + bw - 11, infoY + infoH / 2);

    // 3. Vertical rarity probability list
    const rarityMeta = {
      common: { badge: '#57534e', bar: '#84cc16', text: '#ffffff' },
      uncommon: { badge: '#059669', bar: '#0ea5e9', text: '#ffffff' },
      epic: { badge: '#9333ea', bar: '#a855f7', text: '#ffffff' },
      rare: { badge: '#d97706', bar: '#f59e0b', text: '#ffffff' },
      mythic: { badge: '#e11d48', bar: '#f43f5e', text: '#ffffff' },
    };
    let rowY = infoY + infoH + 12;
    const availListH = Math.max(200, my + mh - rowY - 14);
    const rowGap = 8;
    const rowH = Math.min(44, Math.floor((availListH - rowGap * 4) / 5));

    tier.rows.forEach((row) => {
      const meta = rarityMeta[row.rarity] || rarityMeta.common;
      const isZero = row.pct <= 0;

      ctx.fillStyle = isZero ? '#e9dec7' : '#fffdf7';
      ctx.strokeStyle = isZero ? '#ccb899' : '#b79263';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, rowY, bw, rowH, 11);
      ctx.fill();
      ctx.stroke();

      // Rarity badge
      const badgeW = 54;
      const badgeH = Math.min(26, rowH - 12);
      const badgeX = bx + 10;
      const badgeY = rowY + (rowH - badgeH) / 2;
      ctx.fillStyle = isZero ? '#a8a29e' : meta.badge;
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 7);
      ctx.fill();
      ctx.font = `900 11px ${FONT_STACK}`;
      ctx.fillStyle = meta.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.label, badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5);

      // Middle bar or lock label
      const barX = badgeX + badgeW + 12;
      const pctReserveW = 54;
      const barW = Math.max(60, bx + bw - 12 - pctReserveW - barX);
      const barH = 12;
      const barY = rowY + (rowH - barH) / 2;

      if (row.locked) {
        ctx.fillStyle = 'rgba(120, 113, 108, 0.22)';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 6);
        ctx.fill();
        ctx.font = `800 11px ${FONT_STACK}`;
        ctx.fillStyle = '#78716c';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Lv.${row.unlockLevel} 解锁`, barX + barW / 2, rowY + rowH / 2 + 0.5);
      } else {
        ctx.fillStyle = 'rgba(92, 54, 24, 0.14)';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 6);
        ctx.fill();
        const fillRatio = Math.max(0, Math.min(1, row.pct / 100));
        if (fillRatio > 0) {
          ctx.fillStyle = meta.bar;
          ctx.beginPath();
          ctx.roundRect(barX, barY, Math.max(8, barW * fillRatio), barH, 6);
          ctx.fill();
        }
      }

      // Right percentage
      const pctStr = Number.isInteger(row.pct) ? `${row.pct}%` : `${row.pct.toFixed(1)}%`;
      ctx.font = `900 13px ${FONT_NUM}`;
      ctx.fillStyle = isZero ? '#78716c' : '#3d2312';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(pctStr, bx + bw - 12, rowY + rowH / 2 + 0.5);

      rowY += rowH + rowGap;
    });
  } else if (modal === 'WEAPON_HELP' && helpBlocksMeasured) {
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
  const cancelPy = draw3DButton(ctx, mx + 20, by, bw, 38, {
    radius: 12,
    topColor: '#64748b',
    bottomColor: '#334155',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#0b0d14',
    lipDepth: 3,
    gloss: true,
  });
  drawOutlinedText(ctx, '取消', mx + 20 + bw / 2, cancelPy + 19.5, {
    font: `800 12.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#0f172a',
    lineWidth: 2.8,
  });
  hits.add(mx + 20, by, bw, 41, () => {
    lobby.pendingDiamondPack = null;
  });

  const bx2 = mx + 30 + bw;
  const py = draw3DButton(ctx, bx2, by, bw, 38, {
    radius: 12,
    topColor: '#4ade80',
    bottomColor: '#16a34a',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#0b0d14',
    lipDepth: 3,
    gloss: true,
  });
  drawOutlinedText(ctx, `${pack.priceYuan}元 · 立即领取`, bx2 + bw / 2, py + 19.5, {
    font: `800 12.5px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: '#14532d',
    lineWidth: 2.8,
  });
  hits.add(bx2, by, bw, 41, () => lobby.handleConfirmDiamondPack(pack));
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

  const adCloseX = mx + mw - 40;
  const adCloseY = my + 10;
  const adClosePy = draw3DButton(ctx, adCloseX, adCloseY, 26, 26, {
    radius: 8,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#0b0d14',
    borderWidth: 2,
    lipColor: '#0b0d14',
    lipDepth: 2,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', adCloseX + 13, adClosePy + 13, 13, '#ffffff', 2.4);
  hits.add(adCloseX - 4, adCloseY - 4, 34, 36, () => {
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
  const adBtnPy = draw3DButton(ctx, mx + 16, by, mw - 32, 42, {
    radius: 12,
    topColor: finished ? '#fcd34d' : '#64748b',
    bottomColor: finished ? '#f59e0b' : '#334155',
    borderColor: '#0b0d14',
    borderWidth: 2.2,
    lipColor: '#0b0d14',
    lipDepth: 3,
    gloss: true,
  });
  drawOutlinedText(
    ctx,
    finished ? `立即领取（${ad.rewardText}）` : `请等待 ${secLeft}s`,
    W / 2,
    adBtnPy + 21.5,
    {
      font: `800 13px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: finished ? '#78350f' : '#0f172a',
      lineWidth: 2.8,
      maxWidth: mw - 48,
    }
  );
  if (finished) {
    hits.add(mx + 16, by, mw - 32, 45, () => {
      soundFX.playChestUnlock();
      const fn = ad.onClaim;
      lobby.pendingAdAction = null;
      fn();
    });
  }
}

function renderRewardShowcaseModal(ctx, W, H, hits, lobby) {
  const rs = lobby.rewardShowcase;
  const safeTop = (lobby._layoutBounds && lobby._layoutBounds.safeTop) || 0;
  const safeBottom = (lobby._layoutBounds && lobby._layoutBounds.safeBottom) || 0;
  const giverCfg = rs.giverNpcId ? NPCS[rs.giverNpcId] : null;
  const items = Array.isArray(rs.items) ? rs.items : [];
  const itemCount = items.length;
  const t = lobby.animTime || 0;
  if (typeof rs._openTime !== 'number') rs._openTime = t;
  const age = Math.max(0, t - rs._openTime);

  // Warm cozy dark scrim — tap anywhere to close
  ctx.fillStyle = 'rgba(24, 13, 6, 0.62)';
  ctx.fillRect(0, 0, W, H);
  hits.add(0, 0, W, H, () => {
    soundFX.playClick();
    lobby.dismissRewardShowcase();
  });

  // Grid geometry tailored so prizes stay HUGE and front-and-center
  const isCompactGrid = itemCount >= 5;
  const perRowMax = itemCount <= 3 ? Math.max(1, itemCount) : isCompactGrid ? 4 : 3;
  const rows = Math.max(1, Math.ceil(itemCount / perRowMax));

  // Header chest+ribbon dimensions (16:9 sprite)
  const headerW = Math.min(338, Math.round(W * 0.88));
  const headerH = Math.round((headerW * 9) / 16);

  // Carved oak & sunlit sunburst plaque dimensions
  const stageW = Math.min(360, W - 12);
  const innerPadX = Math.round(stageW * 0.13);
  const innerW = stageW - innerPadX * 2;
  const gapX = isCompactGrid ? 6 : 10;
  const gapY = isCompactGrid ? 8 : 10;
  const maxSlotByRow = Math.floor((innerW - gapX * (perRowMax - 1)) / perRowMax);
  const slotSize = isCompactGrid
    ? Math.min(60, Math.max(46, maxSlotByRow))
    : itemCount === 1
      ? 94
      : itemCount === 2
        ? 82
        : Math.min(72, Math.max(58, maxSlotByRow));
  const labelH = isCompactGrid ? 16 : 18;
  const cellH = slotSize + labelH;
  const totalGridH = rows * cellH + Math.max(0, rows - 1) * gapY;
  const subRowH = rs.subtitle ? 22 : 0;

  // Give stage generous height so the 4:3 oak scroll plaque stays beautifully proportioned
  const minStageH = Math.round(stageW * 0.56);
  const contentNeededH = Math.round((totalGridH + subRowH + 22) / 0.62);
  const bottomReserve = giverCfg ? 132 + safeBottom + 34 : 26 + safeBottom + 34;
  const topReserve = safeTop + 10;
  const maxTotalH = Math.max(260, H - topReserve - bottomReserve);
  const overlapY = Math.round(headerH * 0.24);
  const maxStageH = Math.max(175, maxTotalH - headerH + overlapY);
  const stageH = Math.min(maxStageH, Math.max(minStageH, contentNeededH));

  const stackH = headerH - overlapY + stageH;
  const availMidY = topReserve + (H - topReserve - bottomReserve) / 2;
  const headerY = Math.max(topReserve, Math.round(availMidY - stackH / 2));
  const stageX = Math.round((W - stageW) / 2);
  const stageY = headerY + headerH - overlapY;

  // 1. Soft rotating golden sunburst celebration aura behind the entire reward display
  const auraCx = W / 2;
  const auraCy = stageY + stageH * 0.34;
  const auraR = Math.min(W, H) * 0.58;
  ctx.save();
  ctx.translate(auraCx, auraCy);
  const glowGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, auraR * 0.92);
  glowGrad.addColorStop(0, 'rgba(253, 224, 71, 0.44)');
  glowGrad.addColorStop(0.45, 'rgba(251, 191, 36, 0.16)');
  glowGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(0, 0, auraR * 0.92, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(t * 0.18);
  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    const a0 = (i / rayCount) * Math.PI * 2;
    const a1 = a0 + Math.PI / (rayCount * 1.45);
    const rg = ctx.createRadialGradient(0, 0, 14, 0, 0, auraR);
    rg.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
    rg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, auraR, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. AI-generated carved oak & sunlit sunburst plaque (main prize stage)
  const stageImg = getSprite('reward_stage_scroll');
  const stagePop = Math.min(1, age / 0.18);
  const stageEase = 1 - Math.pow(1 - stagePop, 3);
  ctx.save();
  ctx.translate(W / 2, stageY + stageH / 2);
  ctx.scale(0.92 + 0.08 * stageEase, 0.92 + 0.08 * stageEase);
  if (stageImg) {
    ctx.shadowColor = 'rgba(20, 10, 4, 0.48)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(stageImg, -stageW / 2, -stageH / 2, stageW, stageH);
  } else {
    ctx.fillStyle = '#fff3d1';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-stageW / 2 + 12, -stageH / 2 + 12, stageW - 24, stageH - 24, 22);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 3. AI-generated open treasure chest & amber-gold curved ribbon banner floating over the top edge
  const headerBob = Math.sin(t * 2.6) * 2.2;
  const headerPop = Math.min(1, age / 0.22);
  const hScale = 0.85 + 0.15 * (1 - Math.pow(1 - headerPop, 3));
  const headerImg = getSprite('reward_showcase_header');
  ctx.save();
  ctx.translate(W / 2, headerY + headerH * 0.55 + headerBob);
  ctx.scale(hScale, hScale);
  if (headerImg) {
    ctx.shadowColor = 'rgba(20, 10, 4, 0.42)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.drawImage(headerImg, -headerW / 2, -headerH * 0.55, headerW, headerH);
  } else {
    draw3DButton(ctx, -headerW * 0.42, headerH * 0.12, headerW * 0.84, headerH * 0.28, {
      radius: 14,
      topColor: '#fde68a',
      bottomColor: '#f59e0b',
      borderColor: '#4a2b13',
      borderWidth: 2.5,
      lipColor: '#92400e',
      lipDepth: 4,
    });
  }
  ctx.restore();

  // Title centered strictly inside the curved blank cream parchment ribbon
  drawOutlinedText(ctx, rs.title || '获得奖励', W / 2, headerY + headerH * 0.77 + headerBob, {
    font: `900 ${headerW >= 310 ? 18 : 16}px ${FONT_STACK}`,
    fill: '#4a2b13',
    stroke: '#fffbeb',
    lineWidth: 2.8,
    maxWidth: headerW * 0.52,
  });

  // 4. Inner prize showcase area strictly inside the oak scroll sunburst window
  const innerX = stageX + innerPadX;
  const innerTop = stageY + Math.round(stageH * 0.2);
  const innerBot = stageY + Math.round(stageH * 0.81);

  let curY = innerTop;
  if (rs.subtitle) {
    ctx.save();
    ctx.font = `800 10.5px ${FONT_STACK}`;
    const pillW = Math.min(innerW + 18, Math.round(ctx.measureText(rs.subtitle).width + 20));
    ctx.fillStyle = 'rgba(124, 77, 37, 0.14)';
    ctx.strokeStyle = 'rgba(124, 77, 37, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(W / 2 - pillW / 2, curY + 1, pillW, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5c3618';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rs.subtitle, W / 2, curY + 10.5, pillW - 12);
    ctx.restore();
    curY += subRowH;
  }

  const gridAreaH = Math.max(cellH, innerBot - curY);
  if (!lobby.rewardScroll) lobby.rewardScroll = { offset: 0, maxScroll: 0 };
  const maxScroll = Math.max(0, totalGridH - gridAreaH);
  const scrollOff = maxScroll > 0 ? Math.max(0, Math.min(maxScroll, lobby.rewardScroll.offset || 0)) : 0;
  lobby.rewardScroll.offset = scrollOff;
  lobby.rewardScroll.maxScroll = maxScroll;

  const pedestalImg = getSprite('reward_prize_pedestal');
  const gridStartY =
    curY + (maxScroll === 0 ? Math.max(0, Math.floor((gridAreaH - totalGridH) / 2)) : 0) - scrollOff;

  const amountColors = {
    coin: { fill: '#fef08a', stroke: '#4a2b13' },
    gem: { fill: '#a7f3d0', stroke: '#064e3b' },
    meat: { fill: '#fed7aa', stroke: '#7c2d12' },
    ticket: { fill: '#fef9c3', stroke: '#713f12' },
    hero: { fill: '#f5d0fe', stroke: '#4c1d95' },
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX - 10, curY - 8, innerW + 20, gridAreaH + 16);
  ctx.clip();

  for (let row = 0; row < rows; row++) {
    const startIdx = row * perRowMax;
    const rowItems = items.slice(startIdx, startIdx + perRowMax);
    const rowW = rowItems.length * slotSize + Math.max(0, rowItems.length - 1) * gapX;
    const rowStartX = Math.round(W / 2 - rowW / 2);
    const iy = gridStartY + row * (cellH + gapY);

    rowItems.forEach((it, col) => {
      const idx = startIdx + col;
      const ix = rowStartX + col * (slotSize + gapX);
      const cx = ix + slotSize / 2;
      const cy = iy + slotSize / 2;

      // Staggered spring pop-in for each prize
      const itemAge = Math.max(0, age - 0.08 - idx * 0.055);
      const p = Math.min(1, itemAge / 0.24);
      const bounceScale = p >= 1 ? 1 : 0.4 + 0.6 * (1 - Math.pow(1 - p, 3)) + Math.sin(p * Math.PI) * 0.14;

      const isUnlock = it.type === 'hero' && (it.amountText || '').includes('解锁');
      const shardReward =
        it.type === 'hero' &&
        !isUnlock &&
        ((it.label || '').includes('碎片') ||
          (it.amountText || '').includes('碎片') ||
          /^\+/.test(it.amountText || ''));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(bounceScale, bounceScale);

      // Extra golden celebration halo for newly unlocked weapons
      if (isUnlock) {
        const uPulse = 0.6 + 0.4 * Math.sin(t * 5 + idx);
        const ug = ctx.createRadialGradient(0, 0, slotSize * 0.18, 0, 0, slotSize * 0.78);
        ug.addColorStop(0, `rgba(253, 224, 71, ${0.55 * uPulse})`);
        ug.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = ug;
        ctx.beginPath();
        ctx.arc(0, 0, slotSize * 0.78, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft contact shadow directly under the pedestal
      ctx.fillStyle = 'rgba(74, 43, 19, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, slotSize * 0.48, slotSize * 0.42, slotSize * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();

      // AI-generated golden riveted loot pedestal frame
      if (pedestalImg) {
        const drawSz = Math.round(slotSize / 0.75);
        ctx.drawImage(pedestalImg, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
      } else {
        ctx.fillStyle = '#fff8db';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-slotSize / 2, -slotSize / 2, slotSize, slotSize, 14);
        ctx.fill();
        ctx.stroke();
      }

      // HERO PRIZE ICON (large, crisp, slightly lifted for maximum visual impact)
      const iconY = -Math.round(slotSize * 0.04);
      if (shardReward) {
        ctx.save();
        ctx.shadowColor = 'rgba(59, 30, 10, 0.35)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 2;
        drawShardIcon(ctx, 0, iconY, Math.round(slotSize * 0.72));
        ctx.restore();
        if (it.heroId) {
          drawHeroIcon(ctx, it.heroId, 0, iconY, Math.round(slotSize * 0.42));
        }
      } else if (it.type === 'material') {
        drawMaterialIcon(ctx, it.tier || 'green', 0, iconY, Math.round(slotSize * 0.56));
      } else if (it.type === 'hero' && it.heroId) {
        drawHeroIcon(ctx, it.heroId, 0, iconY, Math.round(slotSize * 0.62));
      } else if (it.type !== 'hero') {
        drawResourceIcon(ctx, it.type, 0, iconY, Math.round(slotSize * 0.56));
      }

      // Outlined bold quantity text perched across bottom rim of the pedestal
      const ac = isUnlock
        ? { fill: '#fef08a', stroke: '#7c2d12' }
        : it.type === 'material'
          ? { fill: '#ffffff', stroke: '#3b1e0a' }
          : amountColors[it.type] || amountColors.coin;
      drawOutlinedText(ctx, it.amountText || '', 0, Math.round(slotSize * 0.36), {
        font: `900 ${isCompactGrid ? 11.5 : slotSize >= 80 ? 15 : 13}px ${isUnlock ? FONT_STACK : FONT_NUM}`,
        fill: ac.fill,
        stroke: ac.stroke,
        lineWidth: 3.4,
        maxWidth: slotSize + 8,
      });

      // Tiny corner sparkle on newly unlocked weapons or rare items
      if (isUnlock || idx === 0) {
        const sp = 0.5 + 0.5 * Math.sin(t * 5.2 + idx * 1.7);
        const sr = 3.5 + sp * 3.5;
        ctx.save();
        ctx.translate(slotSize * 0.36, -slotSize * 0.34);
        ctx.fillStyle = '#fef9c3';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -sr);
        ctx.lineTo(sr * 0.32, -sr * 0.32);
        ctx.lineTo(sr, 0);
        ctx.lineTo(sr * 0.32, sr * 0.32);
        ctx.lineTo(0, sr);
        ctx.lineTo(-sr * 0.32, sr * 0.32);
        ctx.lineTo(-sr, 0);
        ctx.lineTo(-sr * 0.32, -sr * 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // Clean dark-ink prize name below pedestal
      if (it.label) {
        ctx.font = `800 ${isCompactGrid ? 9.5 : 10.5}px ${FONT_STACK}`;
        ctx.fillStyle = '#4a2b13';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.label, cx, iy + slotSize + labelH * 0.52, slotSize + (isCompactGrid ? 6 : 12));
      }
    });
  }
  ctx.restore();

  if (maxScroll > 0) {
    hits.addScroll(innerX, curY, innerW, gridAreaH, lobby.rewardScroll, maxScroll);
  }

  // 5. Floating golden four-point celebration sparkles around the frame
  [
    { x: stageX + 26, y: headerY + headerH * 0.38, s: 5.5, ph: 0.2 },
    { x: stageX + stageW - 28, y: headerY + headerH * 0.44, s: 6.2, ph: 1.9 },
    { x: stageX + 16, y: stageY + stageH * 0.46, s: 4.5, ph: 3.1 },
    { x: stageX + stageW - 18, y: stageY + stageH * 0.52, s: 4.8, ph: 4.4 },
  ].forEach((sp) => {
    const twinkle = 0.45 + 0.55 * Math.sin(t * 4.2 + sp.ph);
    const r = sp.s * twinkle;
    const dy = Math.sin(t * 2.2 + sp.ph) * 4;
    ctx.save();
    ctx.translate(sp.x, sp.y + dy);
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.3, -r * 0.3);
    ctx.lineTo(r, 0);
    ctx.lineTo(r * 0.3, r * 0.3);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.3, r * 0.3);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-r * 0.3, -r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // 6. Zero buttons — gentle pulsing tap-anywhere-to-close hint tucked cleanly below the oak frame
  const hintY = stageY + Math.round(stageH * 0.94);
  const hintAlpha = 0.65 + Math.sin(t * 4) * 0.35;
  ctx.save();
  ctx.globalAlpha = hintAlpha;
  drawOutlinedText(ctx, '点击任意位置关闭', W / 2, hintY, {
    font: `800 12.5px ${FONT_STACK}`,
    fill: '#fef3c7',
    stroke: '#3b1e0a',
    lineWidth: 3.2,
  });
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
    drawNpcHeadIcon(ctx, rs.giverNpcId, nx + 27, ny + 27, 44);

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

export {
  renderLobbyModals
};
