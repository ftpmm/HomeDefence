// H5 HeroDeployModal 的微信端全屏复刻：
// 工坊背景 + 左侧大立绘 + 右侧战斗力卡片 + 装备/强化双标签面板 + 引导。
// 逻辑全部复用 gameData 的权威函数与 LobbyScreen 的 handler，仅负责 canvas 绘制与命中注册。
import { EQUIPPABLE_WEAPON_ORDER, HEROES, HERO_CLASSES, HERO_CLASS_ORDER, MATERIAL_TIER_ORDER, MAX_HERO_LEVEL, MAX_WEAPON_LEVEL, canHeroClassUpgradeOrBreakthrough, canWeaponUpgradeOrBreakthrough, getHeroActiveLoadout, getHeroBreakthroughCost, getHeroCombatStats, getHeroDefaultWeapon, getHeroMaxLevelForBreakthrough, getHeroMaxSlotCount, getHeroUpgradeCost, getWeaponBreakthroughCost, getWeaponDamageAtLevel, getWeaponMaxLevelForBreakthrough, getWeaponUpgradeCost, hasAnyWeaponUpgradeAvailable, isDefaultHeroWeapon } from "../data/gameData";
import { soundFX } from "../utils/sound";
import { getHeroClassAvatarImage, getHeroClassPoseImage, getImage, getShopGraphic } from "../utils/spriteLoader";
import { FONT_NUM, FONT_STACK, draw3DButton, drawCoverImage, drawMaterialIcon, drawHeroIcon, drawLockBadgeIcon, drawOutlinedText, drawResourceIcon, drawVectorIcon, drawTutorialGuideArrow, makeLinearGradient } from "../utils/canvasUi";
import { GAME_IMAGES } from "../data/gameData";

const STATE_KEY = '_heroDeploy';
const ROMAN = ['I', 'II', 'III', 'IV'];

function ensureState(lobby) {
  if (!lobby[STATE_KEY]) {
    const activeClass = lobby.save.activeHeroClass || 'gun';
    const force = lobby.save.tutorialStep === 'FORCE_UPGRADE' && !lobby.save.tutorialUpgradedInForce;
    const firstEquipped = (lobby.save.equippedSlots || []).find((id) => !isDefaultHeroWeapon(id));
    const firstOwned = (lobby.save.unlockedHeroes || []).find((id) => !isDefaultHeroWeapon(id));
    lobby[STATE_KEY] = {
      viewingClass: activeClass,
      sideTab: force ? 'ENHANCE' : 'EQUIP',
      portraitOnly: false,
      pickingSlotIdx: null,
      selectedWeaponId: firstEquipped || firstOwned || EQUIPPABLE_WEAPON_ORDER[0] || 'wukong',
      weaponFilter: 'all',
      focusedAffixIdx: null,
      affixTipAnchor: null,
      scrollY: 0,
    };
  }
  return lobby[STATE_KEY];
}

function fmtCoin(n) {
  return String(n == null ? 0 : n);
}

// H5 战力/攻击/防线用 toLocaleString()（如 1,258），资源数字不加千分位
function fmtStat(n) {
  return Number(n == null ? 0 : n).toLocaleString('en-US');
}

// H5 切换职业/标签/关闭抽屉时同时清掉词条焦点与锚点
function clearAffixTip(st) {
  st.focusedAffixIdx = null;
  st.affixTipAnchor = null;
}

// 小尺寸资源条（宝石/金币），对齐 H5 顶部胶囊
function drawTopResourcePill(ctx, type, value, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(61,35,18,0.92)';
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
  drawResourceIcon(ctx, type, x + 12, y + h / 2, 14);
  ctx.font = `800 11px ${FONT_NUM}`;
  ctx.fillStyle = type === 'gem' ? '#6ee7b7' : '#fcd34d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(fmtCoin(value), x + 23, y + h / 2 + 0.5);
  ctx.restore();
}

// 严格按 H5 renderAffixIcon 的 switch（HeroDeployModal.tsx 110-140），未命中一律 Sparkles
function drawAffixIcon(ctx, affixId, unlocked, cx, cy, size) {
  const color = unlocked ? '#ffffff' : '#7c5e3c';
  switch (affixId) {
    case 'gun_firepower': drawVectorIcon(ctx, 'swords', cx, cy, size, color, 2); return;
    case 'gun_crit': {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(size / 24, size / 24);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
      ctx.restore(); return;
    }
    case 'gun_volley': drawVectorIcon(ctx, 'zap', cx, cy, size, color, 2); return;
    case 'magic_arcane': drawVectorIcon(ctx, 'sparkles', cx, cy, size, color, 2); return;
    case 'magic_frost': {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(size / 24, size / 24);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * 10, -Math.sin(a) * 10);
        ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.stroke();
      }
      ctx.restore(); return;
    }
    case 'magic_burn': drawVectorIcon(ctx, 'flame', cx, cy, size, color, 2); return;
    case 'bow_pierce': {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(size / 24, size / 24);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
      [-6, 0, 6].forEach((dy, i) => {
        ctx.beginPath(); ctx.moveTo(-10, dy); ctx.lineTo(7 - i * 2, dy); ctx.stroke();
      });
      ctx.restore(); return;
    }
    case 'bow_siphon': drawVectorIcon(ctx, 'heart', cx, cy, size, color, 2); return;
    case 'bow_berserk': {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(size / 24, size / 24);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -9); ctx.moveTo(0, 9); ctx.lineTo(0, 12);
      ctx.moveTo(-12, 0); ctx.lineTo(-9, 0); ctx.moveTo(9, 0); ctx.lineTo(12, 0); ctx.stroke();
      ctx.restore(); return;
    }
    case 'cannon_fortify': drawVectorIcon(ctx, 'shield', cx, cy, size, color, 2); return;
    case 'cannon_impact': drawVectorIcon(ctx, 'hammer', cx, cy, size, color, 2); return;
    case 'cannon_bounty': drawVectorIcon(ctx, 'coins', cx, cy, size, color, 2); return;
    default: drawVectorIcon(ctx, 'sparkles', cx, cy, size, color, 2);
  }
}

// H5 MaterialIcon（HeroAvatar.tsx 843-899）：模型生成 PNG（H5/微信共用同一套）
function drawMaterialChip(ctx, tier, cx, cy, size) {
  drawMaterialIcon(ctx, tier, cx, cy, size);
}

// H5 ArrowUpCircle（升级按钮左侧 14px 图标）
function drawArrowUpCircle(ctx, cx, cy, size, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, -6); ctx.moveTo(-4, -2); ctx.lineTo(0, -6); ctx.lineTo(4, -2); ctx.stroke();
  ctx.restore();
}

// H5 词条锁定徽章：absolute -bottom-1 -right-1 w-4 h-4 bg-[#4a2b13] border-amber-300
function drawAffixLockBadge(ctx, cx, cy, size) {
  const r = size / 2;
  ctx.save();
  ctx.fillStyle = '#4a2b13'; ctx.strokeStyle = '#fcd34d'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fcd34d'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(cx, cy - size * 0.08, size * 0.17, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#fcd34d';
  ctx.fillRect(cx - size * 0.22, cy - size * 0.06, size * 0.44, size * 0.3);
  ctx.restore();
}

// 主渲染：在离屏画布上按 H5 HeroDeployModal 全屏布局绘制（坐标 0..W, 0..H）
// hits 是 popupHits（会做离屏->屏幕映射）
// topInset：顶部安全区内边距；背景从 y=0 铺满全屏，所有内容整体下移该值（对齐 H5 fixed inset-0 铺底）
function renderHeroDeployPanel(ctx, W, H, hits, lobby, topInset = 0) {
  const save = lobby.save;
  const st = ensureState(lobby);
  const force = save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce;
  const isSausageEquipGuide = save.tutorialStep === 'HOMELAND_2_EQUIP';
  const currentLoadoutForGuide = getHeroActiveLoadout(save);
  const sausageEquipped = currentLoadoutForGuide.includes('sausage');
  const needsEquipSausage = isSausageEquipGuide && !sausageEquipped;
  const finishedEquipSausage = isSausageEquipGuide && sausageEquipped;
  const finishedForceUpgrade =
    save.tutorialStep === 'FORCE_UPGRADE' && Boolean(save.tutorialUpgradedInForce);
  if (force || isSausageEquipGuide) {
    st.portraitOnly = false;
    st.viewingClass = 'gun';
  }
  if (needsEquipSausage) {
    st.sideTab = 'EQUIP';
  }
  st._guideEquipSlotAnchor = null;
  const isStage5UpgradeGuide = !force && !isSausageEquipGuide && save.stage5FailGuidePhase === 'GUIDING_UPGRADES';

  if (st._prevStage5Phase === undefined) {
    st._prevStage5Phase = save.stage5FailGuidePhase;
  } else {
    const prevPhase = st._prevStage5Phase;
    st._prevStage5Phase = save.stage5FailGuidePhase;
    if (
      prevPhase === 'GUIDING_UPGRADES' &&
      save.stage5FailGuidePhase === 'POST_UPGRADE_DIALOGUE' &&
      !st._stage5CloseScheduled
    ) {
      st._stage5CloseScheduled = true;
      lobby.showToast && lobby.showToast('全部可强化项已完成！返回家园继续对话');
      const finishStage5 = () => {
        st._stage5CloseScheduled = false;
        if (lobby.activeTab === 'UPGRADE') {
          lobby.activeTab = 'IDLE';
        }
      };
      if (typeof setTimeout !== 'undefined') setTimeout(finishStage5, 480);
      else finishStage5();
    }
  }

  // 1) 工坊背景（对齐 H5: absolute inset-0 + bg-cover bg-bottom）
  //    从 y=0 铺满整屏（含状态栏/胶囊区）；严格等比放大，绝不拉伸/非等比缩放。
  ctx.fillStyle = '#24150c';
  ctx.fillRect(0, 0, W, H);
  const backdrop = getImage(GAME_IMAGES.armoryStageBackdrop) || getShopGraphic('workshop_banner');
  if (backdrop && backdrop.width && backdrop.height) {
    const ir = backdrop.width / backdrop.height; // 图宽高比
    const tr = W / H;                            // 目标宽高比
    let bw, bh;
    if (ir > tr) {
      // 图更宽：高度铺满，宽度按比例外溢，水平居中裁切（等比，不拉伸）
      bh = H; bw = H * ir;
    } else {
      // 图更高：宽度铺满，高度按比例外溢，垂直贴底裁切（bg-bottom，等比，不拉伸）
      bw = W; bh = W / ir;
    }
    const bx = (W - bw) / 2;
    const by = Math.min(0, H - bh); // 贴底：bh>H 时顶部外溢被裁，底边对齐屏幕底
    ctx.drawImage(backdrop, bx, by, bw, bh);
  }
  ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, H, [
    [0, 'rgba(20,11,5,0.22)'],
    [0.45, 'rgba(20,11,5,0.02)'],
    [1, 'rgba(20,11,5,0.16)'],
  ]);
  ctx.fillRect(0, 0, W, H);

  // 内容整体下移安全区：用 translate 包住除背景外的全部绘制；命中坐标在 popupHits 代理里同样下移
  ctx.save();
  ctx.translate(0, topInset);

  // 命中代理「不下移组」：popupHits 会对所有命中统一 +safeTop（= topInset）。
  // 该组元素绘制时用 translate(-topInset) 抵消了全局下移，命中也要 -topInset 抵消代理偏移才能对上。
  // 跟随组（货币栏/关闭按钮/立绘预览按钮）没有命中或仍用原 hits，保持下移。
  const hitsNoInset = {
    add: (x, y, w, h, fn, z = 0) => hits.add(x, y - topInset, w, h, fn, z),
    addScroll: (x, y, w, h, state, max) => hits.addScroll(x, y - topInset, w, h, state, max),
    addSlider: (x, y, w, h, fn) => hits.addSlider(x, y - topInset, w, h, fn),
    addPan: (x, y, w, h, state, minX, maxX, minY, maxY) =>
      hits.addPan(x, y - topInset, w, h, state, minX, maxX, minY, maxY),
  };

  // 2a) 顶部货币栏：4 材料 + gem + coin 合并为同一行，水平居中（H5 HeroDeployModal 顶部条）
  const barY = 8;
  const barH = 24;
  const chipGap = 4;
  const chipW = Math.min(60, Math.floor((W - 16 - 5 * chipGap) / 6));
  const allChipsW = 6 * chipW + 5 * chipGap;
  const barX = (W - allChipsW) / 2;
  MATERIAL_TIER_ORDER.forEach((tier, i) => {
    const mx = barX + i * (chipW + chipGap);
    ctx.save();
    ctx.fillStyle = 'rgba(61,35,18,0.92)'; ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(mx, barY, chipW, barH, barH / 2); ctx.fill(); ctx.stroke();
    drawMaterialChip(ctx, tier, mx + 12, barY + barH / 2, 14);
    ctx.font = `800 11px ${FONT_NUM}`; ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(fmtCoin(save.materials?.[tier] || 0), mx + 22, barY + barH / 2 + 0.5);
    ctx.restore();
  });
  drawTopResourcePill(ctx, 'gem', save.gems, barX + 4 * (chipW + chipGap), barY, chipW, barH);
  drawTopResourcePill(ctx, 'coin', save.coins, barX + 5 * (chipW + chipGap), barY, chipW, barH);

  // 3) 职业数据（提前计算以便第二行 header 显示 Stage 5 工匠指引横幅）
  const classId = HERO_CLASS_ORDER.includes(st.viewingClass) ? st.viewingClass : (save.activeHeroClass || 'gun');
  const cfg = HERO_CLASSES[classId] || HERO_CLASSES.gun;
  const unlockedClasses = save.unlockedHeroClasses || ['gun'];
  const isUnlocked = unlockedClasses.includes(classId);
  const isActive = (save.activeHeroClass || 'gun') === classId;
  const heroLv = (save.heroCharacterLevels && save.heroCharacterLevels[classId]) || 1;
  const heroBt = (save.heroCharacterBreakthroughs && save.heroCharacterBreakthroughs[classId]) || 0;
  const loadout = getHeroActiveLoadout(save);
  const maxSlots = getHeroMaxSlotCount(save);
  const combat = getHeroCombatStats(
    classId, heroLv, heroBt, loadout,
    save.heroLevels || {}, save.weaponBreakthroughs || {}
  );
  const heroCanUpgradeOrBt = canHeroClassUpgradeOrBreakthrough(save, classId);
  const anyWeaponCanUpgrade = hasAnyWeaponUpgradeAvailable(save);
  const otherHeroCanUpgrade = unlockedClasses.some(
    (cid) => cid !== classId && canHeroClassUpgradeOrBreakthrough(save, cid)
  );
  const activeHeroClassId = save.activeHeroClass || 'gun';
  const isViewingActiveHero = classId === activeHeroClassId;
  const activeHeroCanUpgrade = canHeroClassUpgradeOrBreakthrough(save, activeHeroClassId);
  const activeHeroConfig = HERO_CLASSES[activeHeroClassId] || HERO_CLASSES.gun;
  const showRightArrowDot = isStage5UpgradeGuide
    ? !isViewingActiveHero && activeHeroCanUpgrade
    : otherHeroCanUpgrade;

  // 2b) 第二行 header：Stage 5 指引横幅（若激活） + 右侧红色 X
  const topY = barY + barH + 6; // 38
  const headerH = 32;
  const closeSize = 32;
  const closeX = W - 12 - closeSize;

  if (isStage5UpgradeGuide) {
    const guideText =
      !isViewingActiveHero && activeHeroCanUpgrade
        ? anyWeaponCanUpgrade
          ? `工匠指引：请切回出战英雄「${activeHeroConfig.name}」并完成英雄与武器强化`
          : `工匠指引：请切回出战英雄「${activeHeroConfig.name}」完成强化`
        : activeHeroCanUpgrade && anyWeaponCanUpgrade
          ? '工匠指引：请完成当前出战英雄与所有带红点武器强化'
          : activeHeroCanUpgrade
            ? '工匠指引：请升级或突破当前出战英雄（带红点）'
            : '工匠指引：请点击「强化」完成所有带红点武器';
    const maxPillW = Math.max(120, closeX - 20);
    ctx.font = `900 10.5px ${FONT_STACK}`;
    const pillW = Math.min(maxPillW, Math.round(ctx.measureText(guideText).width + 32));
    const pillH = 26;
    const pillX = 12;
    const pillY = topY + 3;
    ctx.save();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.96)';
    ctx.strokeStyle = '#3b1e0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.stroke();
    drawVectorIcon(ctx, 'hammer', pillX + 14, pillY + pillH / 2, 13, '#7c2d12', 2);
    ctx.fillStyle = '#2b180c';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(guideText, pillX + 24, pillY + pillH / 2 + 0.5, pillW - 32);
    ctx.restore();
  }

  // 红色圆角 X（统一 3D 光泽描边风格）
  if (!force) {
    if ((finishedEquipSausage || finishedForceUpgrade) && st.pickingSlotIdx === null) {
      const pulseClose = 0.55 + 0.45 * Math.sin((lobby.animTime || 0) * 6);
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulseClose.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(closeX - 3, topY - 3, closeSize + 6, closeSize + 6, 13);
      ctx.stroke();
      ctx.restore();
    }
    const closePy = draw3DButton(ctx, closeX, topY, closeSize, closeSize, {
      radius: 11,
      topColor: '#fb7185',
      bottomColor: '#e11d48',
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#4a2b13',
      lipDepth: 2.5,
      gloss: true,
    });
    drawVectorIcon(ctx, 'close', closeX + closeSize / 2, closePy + closeSize / 2, 15, '#ffffff', 2.6);
    hits.add(closeX - 2, topY - 2, closeSize + 4, closeSize + 6, () => {
      soundFX.playClick();
      if (save.tutorialStep === 'FORCE_UPGRADE' && save.tutorialUpgradedInForce) {
        lobby.onUpdateSave((prev) =>
          prev.tutorialStep === 'FORCE_UPGRADE' && prev.tutorialUpgradedInForce
            ? { ...prev, tutorialStep: 'STAGE_3_REMATCH', tutorialSubStep: 0 }
            : prev
        );
      }
      lobby.activeTab = 'IDLE';
    });
  }

  // 「不下移组」从这里开始：立绘、左右箭头、战斗力卡片、面板、tab、抽屉均不跟随安全区下移。
  // （货币栏、关闭按钮在上方保持下移；立绘预览按钮在其后单独切回跟随）
  ctx.translate(0, -topInset);

  const stageTop = topY + headerH + 6;
  const stageBottom = H - 8;
  const stageH = stageBottom - stageTop;

  // 4) 左侧大立绘（对齐 H5：非预览 left-[32%] bottom-[17%] h-[76%]；预览 left-1/2 bottom-[16%] h-[82%]）
  //    立绘底部距舞台底部留出 16~17% 悬空，与 H5 一致（非贴底）。
  const pose = getHeroClassPoseImage(classId);
  if (pose) {
    const ph = st.portraitOnly ? stageH * 0.82 : stageH * 0.76;
    const pw = ph * 0.72;
    const pxc = st.portraitOnly ? W / 2 : W * 0.32;
    const px = pxc - pw / 2;
    const bottomRatio = st.portraitOnly ? 0.16 : 0.17;
    const py = stageBottom - stageH * bottomRatio - ph;
    ctx.save();
    if (!isUnlocked) ctx.globalAlpha = 0.75;
    // 地面接触阴影（H5 三层：主阴影 + 副阴影 + accentColor 光晕）
    ctx.fillStyle = 'rgba(22,11,4,0.62)';
    ctx.beginPath();
    ctx.ellipse(pxc, py + ph * 0.98, pw * 0.46, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(16,8,3,0.6)';
    ctx.beginPath();
    ctx.ellipse(pxc, py + ph * 0.97, pw * 0.28, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (cfg.accentColor) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = cfg.accentColor;
      ctx.beginPath();
      ctx.ellipse(pxc, py + ph * 0.97, pw * 0.52, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.drawImage(pose, px, py, pw, ph);
    ctx.restore();
  }

  // 5) 左右切换箭头（对齐 H5：w-8 h-12，top-1/2 垂直居中；非强制引导时显示）
  if (!force && !isSausageEquipGuide) {
    const arrowW = 32, arrowH = 48;
    const arrowY = stageTop + stageH / 2 - arrowH / 2;
    const pulseAlpha = 0.55 + 0.45 * Math.sin((lobby.animTime || 0) * 6);
    [-1, 1].forEach((dir) => {
      const ax = dir < 0 ? 6 : W - 6 - arrowW;
      if (dir > 0 && isStage5UpgradeGuide && !isViewingActiveHero && activeHeroCanUpgrade) {
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${pulseAlpha.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ax - 3, arrowY - 3, arrowW + 6, arrowH + 6, 13);
        ctx.stroke();
        ctx.restore();
      }
      const arrPy = draw3DButton(ctx, ax, arrowY, arrowW, arrowH, {
        radius: 11,
        topColor: '#784824',
        bottomColor: '#4a2b13',
        borderColor: '#4a2b13',
        borderWidth: 2,
        lipColor: '#2b180c',
        lipDepth: 2.5,
        gloss: true,
      });
      drawOutlinedText(ctx, dir < 0 ? '‹' : '›', ax + arrowW / 2, arrPy + arrowH / 2, {
        font: `800 22px ${FONT_NUM}`,
        fill: '#ffffff',
        stroke: '#2b180c',
        lineWidth: 2.6,
      });
      if (dir > 0 && showRightArrowDot) {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ax + arrowW, arrowY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      hitsNoInset.add(ax - 2, arrowY - 2, arrowW + 4, arrowH + 6, () => {
        soundFX.playClick();
        const idx = HERO_CLASS_ORDER.indexOf(classId);
        st.viewingClass = HERO_CLASS_ORDER[(idx + dir + HERO_CLASS_ORDER.length) % HERO_CLASS_ORDER.length];
        clearAffixTip(st);
        st.pickingSlotIdx = null;
      });
    });
  }

  // 立绘预览按钮属于「跟随组」：临时切回下移状态绘制，命中仍用原 hits（+safeTop）
  ctx.translate(0, topInset);

  // 5b) 立绘预览切换按钮（主舞台左上方，避开手机底部触控区；对齐 H5 absolute left-2 top-3）
  if (!force && !isSausageEquipGuide) {
    const previewW = 92, previewH = 32;
    const previewX = 8;
    const previewY = stageTop + 12;
    const prePy = draw3DButton(ctx, previewX, previewY, previewW, previewH, {
      radius: 11,
      topColor: '#784824',
      bottomColor: '#4a2b13',
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#2b180c',
      lipDepth: 2.5,
      gloss: true,
    });
    drawVectorIcon(ctx, st.portraitOnly ? 'eye' : 'eyeOff', previewX + 14, prePy + previewH / 2, 13, '#ffffff', 2.2);
    drawOutlinedText(ctx, st.portraitOnly ? '显示面板' : '立绘预览', previewX + 24, prePy + previewH / 2 + 0.5, {
      font: `800 11px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#2b180c',
      lineWidth: 2.4,
      align: 'left',
    });
    hits.add(previewX, previewY, previewW, previewH + 3, () => {
      soundFX.playClick();
      st.portraitOnly = !st.portraitOnly;
      clearAffixTip(st);
    });
  }

  // 立绘预览按钮绘制完毕，切回「不下移组」：后续面板/tab/抽屉都不跟随顶部下移，命中用 hitsNoInset
  ctx.translate(0, -topInset);

  // 6) 右侧面板区域（战斗力卡片 + 装备/强化面板）
  if (!st.portraitOnly) {
    // H5: right HUD pl-[95px] pr-10（左边距缩小以容纳拓宽），主面板 max-w-[285px]（244 拓宽 1/6）；战斗力卡片 max-w-[195px]（244 缩 1/5，保持不变）
    const panelRight = W - 40;
    const panelW = Math.min(285, W - 95 - 40);
    const px = panelRight - panelW;
    // 上方英雄名称/战斗力卡片：右边界与主面板对齐，宽度独立缩窄
    const cardW = Math.min(195, panelW);
    const cardX = panelRight - cardW;

    // 6a) 战斗力卡片（对齐 H5：bg-[#fff8ea]/70 rounded-2xl border-2 border-[#5c3618]）
    // H5: right HUD = py-2 + justify-center，主面板 h-[376px] max-h-[calc(100%-54px)]，
    // 战斗力卡与面板之间 mt-1.5(6px)。整组在舞台中垂直居中，不拉伸到屏幕底部。
    // H5: px-2.5 py-1.5 + 28px 徽章 => 卡片高约 40px（不是旧版的 50px）
    const cardH = 40;
    const cardPanelGap = 6;
    const hudInnerTop = stageTop + 8;
    const hudInnerH = Math.max(0, stageH - 16);
    const panelH = Math.min(376, Math.max(120, hudInnerH - 54));
    const stackH = cardH + cardPanelGap + panelH;
    const cardY = hudInnerTop + Math.max(0, (hudInnerH - stackH) / 2);
    // 战斗力卡片单独上移 8px（对齐 H5 -translate-y-2），面板起点仍用 cardY 保持不变
    const cardDrawY = cardY - 8;
    // H5: shadow-[0_3px_0_rgba(74,43,19,0.65)] + bg-[#fff8ea]/70 rounded-2xl border-2
    ctx.save();
    ctx.fillStyle = 'rgba(74,43,19,0.65)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardDrawY + 3, cardW, cardH, 16);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,234,0.70)';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardDrawY, cardW, cardH, 16);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // H5: w-7 h-7 rounded-xl bg-gradient(#6b4423→#3d2312) border-2 border-amber-300 text-amber-200
    const badgeX = cardX + 10, badgeY = cardDrawY + 6;
    ctx.fillStyle = makeLinearGradient(ctx, badgeX, badgeY, badgeX, badgeY + 28, [
      [0, '#6b4423'], [1, '#3d2312'],
    ]);
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, 28, 28, 12);
    ctx.fill();
    ctx.stroke();
    ctx.font = `900 12px ${FONT_NUM}`;
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ROMAN[heroBt] || 'I', badgeX + 14, badgeY + 15);

    // 出阵/解锁按钮（H5: px-2 py-1 rounded-xl border-2 text-[10px] shrink-0）
    const depText = isActive ? '✓ 出阵中' : isUnlocked ? '设为出阵' : `💎${cfg.unlockGems}`;
    ctx.font = `900 10px ${FONT_STACK}`;
    const depW = Math.max(58, Math.min(78, Math.round(ctx.measureText(depText).width + 20)));
    const depH = 24;
    const depX = cardX + cardW - depW - 10;
    const depY = cardDrawY + (cardH - depH) / 2;

    // H5 同一行：职业名 + 战斗力列（战斗力标签在上、数字在下），不是上下两行
    const nameX = badgeX + 28 + 6;
    ctx.font = `900 15px ${FONT_STACK}`;
    const nameMaxW = Math.max(24, depX - 6 - nameX - 32);
    ctx.fillStyle = '#2b180c';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.name, nameX, cardDrawY + cardH / 2, nameMaxW);
    const nameW = Math.min(ctx.measureText(cfg.name).width, nameMaxW);
    const statX = nameX + nameW + 6;
    const statMaxW = Math.max(20, depX - statX - 6);
    ctx.font = `800 9px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    ctx.fillText('战斗力', statX, cardDrawY + 13, statMaxW);
    ctx.font = `900 16px ${FONT_NUM}`;
    ctx.fillStyle = '#2b180c';
    ctx.fillText(fmtStat(combat.combatPower), statX, cardDrawY + 28, statMaxW);

    const depPy = draw3DButton(ctx, depX, depY, depW, depH, {
      radius: 10,
      topColor: isActive ? '#4ade80' : isUnlocked ? '#38bdf8' : (save.gems >= (cfg.unlockGems || 0) ? '#c084fc' : '#8b6239'),
      bottomColor: isActive ? '#16a34a' : isUnlocked ? '#0284c7' : (save.gems >= (cfg.unlockGems || 0) ? '#7e22ce' : '#5c3618'),
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#4a2b13',
      lipDepth: 2.5,
      gloss: true,
    });
    drawOutlinedText(ctx, depText, depX + depW / 2, depPy + depH / 2 + 0.5, {
      font: `900 10px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: isActive ? '#14532d' : isUnlocked ? '#0c4a6e' : '#3b1e0a',
      lineWidth: 2.4,
      maxWidth: depW - 8,
    });
    hitsNoInset.add(depX, depY, depW, depH, () => {
      if (isActive) return;
      if (!isUnlocked) {
        // 钻石解锁（对齐 H5 handleDeployOrUnlockHero）
        if (cfg.unlockGems > 0 && save.gems >= cfg.unlockGems) {
          soundFX.playChestUnlock();
          lobby.onUpdateSave((prev) => {
            const next = {
              ...prev,
              gems: prev.gems - cfg.unlockGems,
              unlockedHeroClasses: [...new Set([...(prev.unlockedHeroClasses || ['gun']), classId])],
              activeHeroClass: classId,
              avatarHeroClass: classId,
              heroCharacterLevels: { ...(prev.heroCharacterLevels || {}), [classId]: prev.heroCharacterLevels?.[classId] || 1 },
              heroCharacterBreakthroughs: { ...(prev.heroCharacterBreakthroughs || {}), [classId]: prev.heroCharacterBreakthroughs?.[classId] ?? 0 },
            };
            return lobby._applyStage5UpgradeCheck ? lobby._applyStage5UpgradeCheck(prev, next) : next;
          });
          lobby.showToast(`已招募「${cfg.name}」！`);
        } else {
          lobby.showToast(`通关第 ${cfg.unlockStage} 关或消耗 ${cfg.unlockGems} 钻石解锁`);
        }
        return;
      }
      lobby.handleSwitchHeroClass(classId);
    });

    // 6b) 装备/强化 竖排 tab（对齐 H5：absolute right-full bottom-4，选中 w46 黄渐变 / 未选中 w41 深色）
    const contentTop = cardY + cardH + cardPanelGap;
    const contentBottom = contentTop + panelH;
    const contentH = panelH;
    // H5 882-924：竖排标签 rounded-l-xl（仅左侧圆角，右侧贴合面板）
    // 尺寸由内容撑开：py-2.5(10+10) + icon16 + gap-0.5(2) + 文字10 = 48px
    const tabH = 48, tabGap = 6;
    const tabBottom = contentBottom - 16; // bottom-4
    const tabs = [
      { id: 'EQUIP', label: '装备', icon: 'shield', dot: isStage5UpgradeGuide ? (isViewingActiveHero && activeHeroCanUpgrade) : heroCanUpgradeOrBt },
      { id: 'ENHANCE', label: '强化', icon: 'hammer', dot: anyWeaponCanUpgrade },
    ];
    const tabPulseAlpha = 0.55 + 0.45 * Math.sin((lobby.animTime || 0) * 6);
    tabs.forEach((t, i) => {
      const active = st.sideTab === t.id;
      const tabW = active ? 46 : 41;
      const tabX = px - tabW + 2; // right-full + -mr-[2px]
      const ty = tabBottom - (tabs.length - i) * (tabH + tabGap) + tabGap;
      const lr = [12, 0, 0, 12]; // rounded-l-xl：左上/左下圆角 12，右侧直角
      if (isStage5UpgradeGuide && t.dot && !active) {
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${tabPulseAlpha.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(tabX - 2, ty - 2, tabW + 2, tabH + 4, lr);
        ctx.stroke();
        ctx.restore();
      }
      // shadow-[0_3px_0_rgba(43,24,12,0.7)]：底部 3px 硬阴影（非 3D 唇边）
      ctx.fillStyle = 'rgba(43,24,12,0.7)';
      ctx.beginPath(); ctx.roundRect(tabX, ty + 3, tabW, tabH, lr); ctx.fill();
      // border-y-2 border-l-2 border-[#5c3618]：先铺边框底色
      ctx.fillStyle = '#5c3618';
      ctx.beginPath(); ctx.roundRect(tabX, ty, tabW, tabH, lr); ctx.fill();
      // 渐变填充：缩进左2/上2/下2，右侧不缩（右边框由面板遮挡）
      const grad = ctx.createLinearGradient(tabX, ty, tabX, ty + tabH);
      if (active) { grad.addColorStop(0, '#fbbf24'); grad.addColorStop(1, '#f59e0b'); }
      else { grad.addColorStop(0, '#4a2b13'); grad.addColorStop(1, '#3d2312'); }
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(tabX + 2, ty + 2, tabW - 2, tabH - 4, [10, 0, 0, 10]); ctx.fill();
      // 图标 w-4 h-4=16：内容起点 ty+2(border)+10(py)，图标中心 +8
      drawVectorIcon(ctx, t.icon, tabX + 2 + tabW / 2 - 1, ty + 12 + 8, 16, active ? '#2b180c' : '#fde68a', 2.2);
      // 文字 text-[10px] leading-none：图标下方 gap-0.5(2)
      ctx.font = `900 10px ${FONT_STACK}`;
      ctx.fillStyle = active ? '#2b180c' : '#fef3c7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.label, tabX + 2 + tabW / 2 - 1, ty + 12 + 16 + 2 + 5);
      // 红点 absolute -top-1 -left-1 w-2.5 h-2.5：圆心 (tabX+1, ty+1)
      if (t.dot) {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(tabX + 1, ty + 1, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      hitsNoInset.add(tabX - 2, ty - 2, tabW + 4, tabH + 4, () => {
        soundFX.playClick();
        if (needsEquipSausage && t.id !== 'EQUIP') {
          lobby.showToast('请先点击右侧空装备槽，装配新获得的「香肠」！');
          return;
        }
        st.sideTab = t.id;
        st.pickingSlotIdx = null;
        clearAffixTip(st);
      });
    });

    // 6c) 主面板体
    const bodyX = px, bodyY = contentTop, bodyW = panelW, bodyH = contentH;
    ctx.save();
    ctx.fillStyle = 'rgba(255,248,234,0.72)';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 16);
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    if (st.sideTab === 'EQUIP') {
      renderEquipTab(ctx, bodyX, bodyY, bodyW, bodyH, hitsNoInset, lobby, st, {
        classId, cfg, isUnlocked, isActive, heroLv, heroBt,
        loadout, maxSlots, combat, force, isStage5UpgradeGuide, needsEquipSausage,
      });
    } else {
      renderEnhanceTab(ctx, bodyX, bodyY, bodyW, bodyH, hitsNoInset, lobby, st, { force, canvasW: W });
    }
    ctx.restore();

    // H5 词条说明浮层：在面板 clip 之外绘制，锚定点击图标，不挤动布局
    if (st.sideTab === 'EQUIP' && st.focusedAffixIdx !== null) {
      renderAffixTip(ctx, W, H, hitsNoInset, lobby, st, cfg, heroLv, heroBt);
    }

    // 立绘预览模式下的底部横幅
    if (st.portraitOnly) {
      const bw = Math.min(W - 60, 320), bx = (W - bw) / 2, by = stageBottom - 60;
      draw3DButton(ctx, bx, by, bw, 48, {
        radius: 14, topColor: 'rgba(255,248,234,0.92)', midColor: 'rgba(255,248,234,0.86)', bottomColor: 'rgba(250,238,214,0.9)',
        borderColor: '#5c3618', borderWidth: 2, lipDepth: 2,
      });
      ctx.font = `900 14px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.textAlign = 'center';
      ctx.fillText(`${cfg.title} · LV.${heroLv}`, W / 2, by + 20);
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = '#6b4423';
      ctx.fillText(cfg.chibiQuote || '', W / 2, by + 36);
    }
  }

  // 7) 装配抽屉（点击装备槽后弹出）
  if (st.pickingSlotIdx !== null) {
    renderPickDrawer(ctx, W, H, hitsNoInset, lobby, st, { needsEquipSausage });
  } else if (needsEquipSausage && st._guideEquipSlotAnchor) {
    drawTutorialGuideArrow(
      ctx,
      st._guideEquipSlotAnchor.x,
      st._guideEquipSlotAnchor.y,
      '点击空装备槽装配武器',
      lobby.animTime || 0,
      { maxW: W }
    );
  }

  // 8) 完成强化/装备引导箭头由 lobbyScreen 主流程统一绘制（指向面板右上角 X），此处不重复。

  ctx.restore(); // 结束 topInset 内容下移（背景不参与）
}

// H5 词条浮层：absolute 气泡锚定到被点击图标上方/下方，不参与面板布局。
function renderAffixTip(ctx, W, H, hits, lobby, st, cfg, heroLv, heroBt) {
  const af = (cfg.affixes || [])[st.focusedAffixIdx];
  if (!af) return;
  const anchor = st.affixTipAnchor;
  const tipW = Math.min(248, Math.max(196, W - 24));
  const tipH = 56;
  const left = anchor
    ? Math.min(Math.max(12, anchor.iconCenterX - tipW / 2), Math.max(12, W - tipW - 12))
    : (W - tipW) / 2;
  const placeBelow = anchor ? anchor.iconTop < 120 : false;
  let top = anchor
    ? (placeBelow ? anchor.iconBottom + 8 : anchor.iconTop - 8 - tipH)
    : 56;
  top = Math.min(Math.max(8, top), Math.max(8, H - tipH - 8));

  ctx.save();
  ctx.fillStyle = 'rgba(255,248,234,0.97)';
  ctx.strokeStyle = '#4a2b13';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, top, tipW, tipH, 12);
  ctx.fill();
  ctx.stroke();

  // 指向图标的小箭头（对齐 H5 rotate-45 方块 + border-t/l 或 border-b/r）
  // H5: placeBelow ? '-top-[7px] border-t-2 border-l-2'
  //                 : '-bottom-[7px] border-b-2 border-r-2'
  if (anchor) {
    const arrowX = Math.min(Math.max(18, anchor.iconCenterX - left), tipW - 18);
    ctx.save();
    // 12px 方块（H5 w-3 h-3），中心落在气泡边缘外 1px（H5 -top/-bottom-[7px]）
    ctx.translate(left + arrowX, placeBelow ? top - 1 : top + tipH + 1);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = 'rgba(255,248,234,0.97)';
    ctx.strokeStyle = '#4a2b13';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(-6, -6, 12, 12);
    ctx.fill();
    ctx.beginPath();
    if (placeBelow) {
      // 气泡在图标下方 -> 箭头指向上方：保留方块上边 + 左边（旋转 45° 后尖端朝上）
      ctx.moveTo(-6, -6); ctx.lineTo(6, -6);
      ctx.moveTo(-6, -6); ctx.lineTo(-6, 6);
    } else {
      // 气泡在图标上方 -> 箭头指向下方：保留方块下边 + 右边（旋转 45° 后尖端朝下）
      ctx.moveTo(-6, 6); ctx.lineTo(6, 6);
      ctx.moveTo(6, -6); ctx.lineTo(6, 6);
    }
    ctx.stroke();
    ctx.restore();
  }

  const unlocked = heroBt >= af.unlockBreakthrough;
  ctx.fillStyle = af.color || '#38bdf8';
  ctx.beginPath();
  ctx.arc(left + 13, top + 16, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `900 11px ${FONT_STACK}`;
  ctx.fillStyle = '#2b180c';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(af.name || '', left + 22, top + 16, tipW - 100);
  ctx.font = `800 9px ${FONT_STACK}`;
  ctx.fillStyle = unlocked ? '#15803d' : '#b45309';
  ctx.textAlign = 'right';
  const tag = unlocked && typeof af.effectTag === 'function'
    ? af.effectTag(heroLv, heroBt)
    : `突破 ${ROMAN[af.unlockBreakthrough] || 'I'} 解锁`;
  ctx.fillText(String(tag), left + tipW - 10, top + 16, 82);
  ctx.font = `700 9px ${FONT_STACK}`;
  ctx.fillStyle = '#4a2b13';
  ctx.textAlign = 'left';
  const desc = typeof af.describe === 'function'
    ? af.describe(heroLv, heroBt)
    : (af.shortTag || '');
  ctx.fillText(String(desc), left + 10, top + 37, tipW - 20);
  ctx.restore();

  hits.add(left, top, tipW, tipH, () => {
    soundFX.playClick();
    clearAffixTip(st);
  });
}

// 装备 tab：严格对齐 H5 HeroDeployModal.tsx 931-1147（p-2 / space-y-1.5）
function renderEquipTab(ctx, x, y, w, h, hits, lobby, st, info) {
  const { cfg, isUnlocked, heroLv, heroBt, loadout, maxSlots, combat } = info;
  const save = lobby.save;
  const pad = 8; // H5 Panel Body p-2
  const innerW = w - pad * 2;
  let cy = y + pad;

  // STATUS：rounded-xl bg-[#fffdf7] border-[1.5px] border-[#b78958] p-1.5
  const statusX = x + pad;
  const statusPad = 6;
  const lvRowH = 14 + 2; // 文字行 + pb-0.5
  const lvGap = 4; // mb-1
  const attrH = 32;
  const statusH = statusPad + lvRowH + lvGap + attrH + statusPad;
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#b78958'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(statusX, cy, innerW, statusH, 10); ctx.fill(); ctx.stroke();
  ctx.font = `800 10px ${FONT_NUM}`; ctx.fillStyle = '#7c4d25';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`LV.${heroLv}/${getHeroMaxLevelForBreakthrough(heroBt)}`, statusX + statusPad, cy + statusPad + 7);
  ctx.strokeStyle = '#e5cfa9'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(statusX + statusPad, cy + statusPad + lvRowH);
  ctx.lineTo(statusX + innerW - statusPad, cy + statusPad + lvRowH);
  ctx.stroke();
  const attrTop = cy + statusPad + lvRowH + lvGap;
  const attrGap = 4;
  const attrW = (innerW - statusPad * 2 - attrGap * 2) / 3;
  [
    { label: '攻击', value: fmtStat(combat.atk) },
    { label: '防线', value: fmtStat(combat.hp) },
    { label: '暴击', value: `${combat.critPct}%` },
  ].forEach((a, i) => {
    const ax = statusX + statusPad + i * (attrW + attrGap);
    ctx.fillStyle = '#faeed6'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(ax, attrTop, attrW, attrH, 8); ctx.fill();
    ctx.font = `700 8px ${FONT_STACK}`; ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(a.label, ax + attrW / 2, attrTop + 9);
    ctx.font = `900 11px ${FONT_NUM}`; ctx.fillStyle = '#2b180c';
    ctx.fillText(a.value, ax + attrW / 2, attrTop + 22);
  });
  cy += statusH + 6;

  // 合并升级/突破按钮（H5 960-1004）
  const heroCap = getHeroMaxLevelForBreakthrough(heroBt);
  const atWall = heroLv >= heroCap && heroLv < MAX_HERO_LEVEL && heroBt < 3;
  const maxed = heroLv >= MAX_HERO_LEVEL;
  const cost = atWall ? getHeroBreakthroughCost(info.classId, heroBt) : getHeroUpgradeCost(info.classId, heroLv);
  const canAfford = isUnlocked && (save.materials?.[cost.tier] || 0) >= cost.amount && save.coins >= cost.coins;
  const canUp = isUnlocked && !atWall && !maxed && canAfford;
  const canBt = isUnlocked && atWall && canAfford;
  const rainbow = atWall && canBt;
  const btnX = x + pad, btnH = 30;
  const heroBtnPy = draw3DButton(ctx, btnX, cy, innerW, btnH, {
    radius: 10,
    topColor: maxed ? '#9ca3af' : atWall ? (canBt ? '#38bdf8' : '#818cf8') : canUp ? '#fbbf24' : '#8b6239',
    bottomColor: maxed ? '#6b7280' : atWall ? (canBt ? '#7c3aed' : '#4338ca') : canUp ? '#f59e0b' : '#5c3618',
    borderColor: '#4a2b13',
    borderWidth: 2,
    lipColor: '#4a2b13',
    lipDepth: 2.5,
    gloss: true,
  });
  const btnStroke = maxed ? '#374151' : atWall ? '#1e1b4b' : canUp ? '#78350f' : '#3b1e0a';
  const btnLabel = maxed ? `已满级 LV.${MAX_HERO_LEVEL}`
    : atWall ? `极限突破 · ${ROMAN[Math.min(3, heroBt + 1)]}阶` : 'LV. 升级';
  drawArrowUpCircle(ctx, btnX + 17, heroBtnPy + btnH / 2, 14, '#ffffff');
  drawOutlinedText(ctx, btnLabel, btnX + 28, heroBtnPy + btnH / 2 + 0.5, {
    font: `900 11px ${FONT_STACK}`,
    fill: '#ffffff',
    stroke: btnStroke,
    lineWidth: 2.5,
    align: 'left',
  });
  if (!maxed) {
    // H5: 材料icon + 数量 + 金币icon + 金币数（去掉中间的点，统一金币图标，放大号）
    const matStr = `${save.materials?.[cost.tier] || 0}/${cost.amount}`;
    const coinStr = `${cost.coins}`;
    ctx.font = `800 11px ${FONT_NUM}`;
    const matW = ctx.measureText(matStr).width;
    const coinW = ctx.measureText(coinStr).width;
    const iconS = 13;
    // 总宽 = 材料icon + 材料字 + 金币icon + 金币字（两段间距各按 H5 gap-1 / gap-0.5）
    const totalW = iconS + 3 + matW + 4 + iconS + 2 + coinW;
    const startX = btnX + innerW - 10 - totalW;
    const midY = heroBtnPy + btnH / 2;
    drawMaterialChip(ctx, cost.tier, startX + iconS / 2, midY, iconS);
    drawOutlinedText(ctx, matStr, startX + iconS + 3, midY + 0.5, {
      font: `800 11px ${FONT_NUM}`, fill: '#ffffff', stroke: btnStroke, lineWidth: 2.2, align: 'left',
    });
    drawResourceIcon(ctx, 'coin', startX + iconS + 3 + matW + 4 + iconS / 2, midY, iconS);
    drawOutlinedText(ctx, coinStr, startX + iconS + 3 + matW + 4 + iconS + 2, midY + 0.5, {
      font: `800 11px ${FONT_NUM}`, fill: '#ffffff', stroke: btnStroke, lineWidth: 2.2, align: 'left',
    });
  }
  if ((canUp || canBt) && (!info.isStage5UpgradeGuide || info.isActive)) {
    ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(btnX + innerW, cy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  hits.add(btnX, cy, innerW, btnH + 3, () => {
    soundFX.playClick();
    lobby.handleUpgradeHeroClass(info.classId);
  });
  cy += btnH + 6;

  // 词条条（H5 1006-1069）：rounded-xl border-[1.5px] bg-[#fffdf7] overflow-hidden
  // 标题栏 py-1(4+4) + text-[9px]≈13 → 约 21px；容器高 = border*2 + 标题 + p-1.5 + 图标44 + p-1.5 ≈ 80px
  const affixBorder = 1.5; // border-[1.5px]
  const affixTitleH = 21;
  const iconSize = 44;
  const affixInnerPad = 6; // p-1.5
  const affixH = affixBorder * 2 + affixTitleH + affixInnerPad + iconSize + affixInnerPad;
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#b78958'; ctx.lineWidth = affixBorder;
  ctx.beginPath(); ctx.roundRect(x + pad, cy, innerW, affixH, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a2b13';
  ctx.beginPath(); ctx.roundRect(x + pad + affixBorder, cy + affixBorder, innerW - affixBorder * 2, affixTitleH, [10, 10, 0, 0]); ctx.fill();
  ctx.font = `800 9px ${FONT_STACK}`; ctx.fillStyle = '#fcd34d';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('点击词条图标', x + pad + innerW / 2, cy + affixBorder + affixTitleH / 2);
  // H5 1012: <div className="p-1.5 flex items-center justify-around gap-2">
  // justify-around：剩余空间按图标数均分，每个图标左右各占半份；
  // 因此首/尾留白 = 份额/2，图标间距 = gap + 份额（不是居中紧凑排列）。
  const affixes = cfg.affixes || [];
  const affixGap = 8;
  const flexInnerW = innerW - affixInnerPad * 2 - affixBorder * 2;
  const totalIconsW = affixes.length * iconSize + Math.max(0, affixes.length - 1) * affixGap;
  const freeW = Math.max(0, flexInnerW - totalIconsW);
  const aroundShare = affixes.length ? freeW / affixes.length : 0;
  const affixStartX = x + pad + affixBorder + affixInnerPad + aroundShare / 2;
  const iconsTop = cy + affixBorder + affixTitleH + affixInnerPad;
  affixes.forEach((af, i) => {
    const unlocked = heroBt >= af.unlockBreakthrough;
    const ix = affixStartX + i * (iconSize + affixGap + aroundShare);
    const iy = iconsTop;
    const focused = st.focusedAffixIdx === i;
    ctx.save();
    ctx.fillStyle = unlocked ? makeLinearGradient(ctx, ix, iy, ix + iconSize, iy + iconSize, [
      [0, af.color || '#38bdf8'], [1, '#3d2312'],
    ]) : '#e6d5bc';
    ctx.strokeStyle = unlocked ? '#3d2312' : '#a88e6d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(ix, iy, iconSize, iconSize, 11); ctx.fill(); ctx.stroke();
    if (focused) {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ix - 2, iy - 2, iconSize + 4, iconSize + 4, 13); ctx.stroke();
    }
    ctx.restore();
    drawAffixIcon(ctx, af.id, unlocked, ix + iconSize / 2, iy + iconSize / 2, 22);
    if (unlocked) {
      ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#3d2312'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(ix + iconSize - 16, iy - 5, 16, 12, 6); ctx.fill(); ctx.stroke();
      ctx.font = `900 7px ${FONT_NUM}`; ctx.fillStyle = '#2b180c';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), ix + iconSize - 8, iy + 1);
    } else {
      // H5 1057: absolute -bottom-1 -right-1 w-4 h-4 → 徽章中心距图标右/下各 4px（图标内缩）
      drawAffixLockBadge(ctx, ix + iconSize - 4, iy + iconSize - 4, 16);
    }
    hits.add(ix, iy, iconSize, iconSize, () => {
      soundFX.playClick();
      if (st.focusedAffixIdx === i) { clearAffixTip(st); return; }
      st.focusedAffixIdx = i;
      st.affixTipAnchor = { iconCenterX: ix + iconSize / 2, iconTop: iy, iconBottom: iy + iconSize };
    });
  });
  cy += affixH + 6;

  // EQUIP 2x2 武器槽（H5 1071-1146）
  // H5 1072: rounded-xl border-[1.5px] border-[#b78958] bg-[#fffdf7] p-1.5
  // H5 1073: flex items-center justify-between mb-1 px-0.5 → 标题行也在容器内
  const slotH = 56, slotGap = 6;
  const equipInset = 1.5 + 6; // border 1.5 + p-1.5(6)
  const equipInnerW = innerW - equipInset * 2;
  const headerH = 14, headerMb = 4; // mb-1
  const equipH = equipInset * 2 + headerH + headerMb + slotH * 2 + slotGap;
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#b78958'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x + pad, cy, innerW, equipH, 12); ctx.fill(); ctx.stroke();
  ctx.font = `900 10px ${FONT_STACK}`; ctx.fillStyle = '#4a2b13';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`EQUIP · 武器 (${loadout.length}/${maxSlots})`, x + pad + equipInset + 2, cy + equipInset + headerH / 2);
  ctx.font = `700 9px ${FONT_STACK}`; ctx.fillStyle = '#9a6332';
  ctx.textAlign = 'right'; ctx.fillText('自由混搭', x + pad + equipInset + equipInnerW - 2, cy + equipInset + headerH / 2);

  const equipGridTop = cy + equipInset + headerH + headerMb;
  const slotW = (equipInnerW - slotGap) / 2;
  const needsEquipSausage = Boolean(info && info.needsEquipSausage);
  const foundEmptyIdx = [0, 1, 2, 3].find((idx) => idx < maxSlots && !loadout[idx]);
  const targetGuideSlotIdx = foundEmptyIdx !== undefined ? foundEmptyIdx : Math.min(1, maxSlots - 1);
  const guidePulse = 0.55 + 0.45 * Math.sin((lobby.animTime || 0) * 6);
  for (let i = 0; i < 4; i++) {
    const isLocked = i >= maxSlots;
    const sx = x + pad + equipInset + (i % 2) * (slotW + slotGap);
    const sy = equipGridTop + Math.floor(i / 2) * (slotH + slotGap);
    const weaponId = !isLocked ? loadout[i] : undefined;
    const wcfg = weaponId ? HEROES[weaponId] : null;
    const isGuideEmptySlot = needsEquipSausage && i === targetGuideSlotIdx;
    if (isGuideEmptySlot) {
      st._guideEquipSlotAnchor = { x: sx + slotW / 2, y: sy - 4 };
    }
    ctx.save();
    ctx.fillStyle = isLocked ? '#e6d5bc' : wcfg ? '#ffffff' : isGuideEmptySlot ? '#fef9c3' : '#f8ebd5';
    ctx.strokeStyle = isLocked ? '#b99c74' : isGuideEmptySlot ? '#f59e0b' : wcfg ? '#d97706' : '#b78958';
    ctx.lineWidth = isGuideEmptySlot ? 2.5 : 2;
    if (!wcfg && !isLocked && !isGuideEmptySlot) ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.roundRect(sx, sy, slotW, slotH, 12); ctx.fill(); ctx.stroke();
    if (isGuideEmptySlot) {
      ctx.strokeStyle = `rgba(253, 224, 71, ${guidePulse.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(sx - 2, sy - 2, slotW + 4, slotH + 4, 14); ctx.stroke();
    }
    ctx.restore();
    // H5 1112: absolute top-0.5 right-1 px-1 rounded bg-[#f5e3c3] text-[7px]
    // 距槽位顶 2px / 右 4px，宽度 = 文字宽 + px-1*2，圆角 4px（rounded）
    const badgeText = `0${i + 1}`;
    ctx.font = `900 7px ${FONT_NUM}`;
    const badgeW = Math.ceil(ctx.measureText(badgeText).width) + 8;
    const badgeH = 11, badgeX = sx + slotW - 4 - badgeW, badgeY = sy + 2;
    ctx.fillStyle = '#f5e3c3';
    ctx.beginPath(); ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4); ctx.fill();
    ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2);
    if (isLocked) {
      drawLockBadgeIcon(ctx, sx + slotW / 2, sy + 22, 18);
      ctx.font = `900 8px ${FONT_STACK}`; ctx.fillStyle = '#6b4423';
      ctx.fillText(i === 2 ? '4关/破I' : '6关/破II', sx + slotW / 2, sy + 43);
    } else if (wcfg) {
      const iconX = sx + 6, iconY = sy + 12;
      ctx.fillStyle = '#3d2312'; ctx.strokeStyle = 'rgba(252,211,77,0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(iconX, iconY, 32, 32, 8); ctx.fill(); ctx.stroke();
      drawHeroIcon(ctx, weaponId, iconX + 16, iconY + 16, 24);
      ctx.font = `900 10px ${FONT_STACK}`; ctx.fillStyle = '#2b180c';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(wcfg.name, iconX + 38, sy + 23, slotW - 50);
      const wLv = save.heroLevels[weaponId] || 1;
      const wBt = save.weaponBreakthroughs?.[weaponId] || 0;
      ctx.font = `900 8px ${FONT_NUM}`; ctx.fillStyle = '#c2410c';
      ctx.fillText(`Lv.${wLv}${wBt > 0 ? `·破${wBt}` : ''}`, iconX + 38, sy + 38, slotW - 50);
    } else {
      ctx.font = `900 10px ${FONT_STACK}`; ctx.fillStyle = isGuideEmptySlot ? '#b45309' : '#7c4d25';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('+ 装配', sx + slotW / 2, sy + slotH / 2);
    }
    hits.add(sx, sy, slotW, slotH, () => {
      soundFX.playClick();
      if (isLocked) {
        lobby.showToast(i === 2 ? '第3装备槽：通关第4关或任意突破 I 阶解锁' : '第4装备槽：通关第6关或任意突破 II 阶解锁');
        return;
      }
      if (needsEquipSausage && i !== targetGuideSlotIdx) {
        lobby.showToast('请点击闪烁的空装备槽装配「香肠」！');
        return;
      }
      st.pickingSlotIdx = i;
    });
  }
}

// H5 WEAPON_RARITY_META（HeroDeployModal.tsx 72-106）
function rarityMeta(rarity) {
  const map = {
    common: { label: '普通', border: '#8a6a4b', glow0: '#4a3728', glow1: '#2e2016', badgeBg: '#57534e', badgeText: '#ffffff' },
    uncommon: { label: '精良', border: '#10b981', glow0: '#064e3b', glow1: '#022c22', badgeBg: '#059669', badgeText: '#ffffff' },
    epic: { label: '史诗', border: '#c084fc', glow0: '#581c87', glow1: '#3b0764', badgeBg: '#9333ea', badgeText: '#ffffff' },
    rare: { label: '稀有', border: '#fbbf24', glow0: '#92400e', glow1: '#451a03', badgeBg: '#f59e0b', badgeText: '#2b180c' },
    mythic: { label: '神话', border: '#fb7185', glow0: '#881337', glow1: '#4c0519', badgeBg: '#e11d48', badgeText: '#ffffff' },
  };
  return map[rarity] || map.common;
}

// 强化 tab：材料条 + 选中武器升级卡 + 筛选 + 武器网格（H5 1150-1380）
function renderEnhanceTab(ctx, x, y, w, h, hits, lobby, st, opts) {
  const { force, canvasW } = opts;
  const save = lobby.save;
  const pad = 8;
  const innerW = w - pad * 2;
  let cy = y + pad;

  // 材料条已移至顶部货币栏（与 H5 HeroDeployModal 一致），强化页签不再重复绘制。

  // 选中武器升级卡（H5 1171-1294）
  const sel = HEROES[st.selectedWeaponId] || HEROES.bullet;
  const meta = rarityMeta(sel.rarity);
  const unlocked = (save.unlockedHeroes || []).includes(sel.id);
  const lv = save.heroLevels[sel.id] || 1;
  const bt = save.weaponBreakthroughs?.[sel.id] || 0;
  const cap = getWeaponMaxLevelForBreakthrough(bt);
  const atWall = lv >= cap && lv < MAX_WEAPON_LEVEL && bt < 3;
  const maxed = lv >= MAX_WEAPON_LEVEL;
  const cost = atWall ? getWeaponBreakthroughCost(sel.id, bt) : getWeaponUpgradeCost(sel.id, lv);
  const canUp = unlocked && !atWall && !maxed && (save.materials?.[cost.tier] || 0) >= cost.amount && save.coins >= cost.coins;
  const canBt = unlocked && atWall && (save.materials?.[cost.tier] || 0) >= cost.amount && save.coins >= cost.coins;
  const curDmg = getWeaponDamageAtLevel(sel.id, lv, bt);
  const nextDmg = maxed ? curDmg : getWeaponDamageAtLevel(sel.id, atWall ? lv : lv + 1, atWall ? bt + 1 : bt);
  const cardX = x + pad, cardY = cy, cardH = 94;
  // H5: bg-[#fffdf7] border-2 border-[#b78958] 浅米色羊皮纸，与面板统一
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#b78958'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(cardX, cardY, innerW, cardH, 12); ctx.fill(); ctx.stroke();

  const ix = cardX + 8, iy = cardY + 8;
  ctx.fillStyle = makeLinearGradient(ctx, ix, iy, ix, iy + 40, [[0, meta.glow0], [1, meta.glow1]]);
  ctx.strokeStyle = meta.border; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ix, iy, 40, 40, 10); ctx.fill(); ctx.stroke();
  drawHeroIcon(ctx, sel.id, ix + 20, iy + 20, 28, unlocked ? 1 : 0.75);
  if (bt > 0) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.roundRect(ix + 5, iy + 34, 30, 12, 4); ctx.fill();
    ctx.font = `900 8px ${FONT_NUM}`; ctx.fillStyle = '#2b180c';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`破${bt}`, ix + 20, iy + 41);
  }
  const textX = cardX + 54;
  ctx.font = `900 11px ${FONT_STACK}`; ctx.fillStyle = '#4a2b13';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const nameW = Math.min(ctx.measureText(sel.name).width, innerW - 150);
  ctx.fillText(sel.name, textX, cardY + 18, nameW);
  ctx.font = `900 7px ${FONT_STACK}`;
  const badgeW = ctx.measureText(meta.label).width + 8;
  ctx.fillStyle = meta.badgeBg;
  ctx.beginPath(); ctx.roundRect(textX + nameW + 4, cardY + 12, badgeW, 12, 3); ctx.fill();
  ctx.fillStyle = meta.badgeText; ctx.textAlign = 'center';
  ctx.fillText(meta.label, textX + nameW + 4 + badgeW / 2, cardY + 18);
  ctx.font = `900 9px ${FONT_NUM}`; ctx.fillStyle = '#b45309';
  ctx.textAlign = 'right'; ctx.fillText(unlocked ? `Lv.${lv}/${cap}` : '未解锁', cardX + innerW - 8, cardY + 18);
  // 伤害行（rose / emerald / amber 三段）
  let dx = textX;
  ctx.font = `700 9px ${FONT_NUM}`; ctx.textAlign = 'left';
  ctx.fillStyle = '#7c4d25';
  const dmgText = `伤害 ${curDmg}`;
  ctx.fillText(dmgText, dx, cardY + 36); dx += ctx.measureText(dmgText).width;
  if (!maxed) {
    ctx.fillStyle = '#059669';
    const arrowText = ` → ${nextDmg}`;
    ctx.fillText(arrowText, dx, cardY + 36); dx += ctx.measureText(arrowText).width;
  }
  ctx.fillStyle = '#9a6332';
  ctx.fillText(`破${bt}/3`, dx + 6, cardY + 36);

  const uBtnY = cardY + 54, uBtnH = 28, btnGap = 6, eqBtnW = 44;
  const showEquipBtn = !force;
  if (!unlocked) {
    ctx.fillStyle = '#faeed6'; ctx.strokeStyle = '#dfc39b'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(cardX + 8, uBtnY, innerW - 16, uBtnH, 8); ctx.fill(); ctx.stroke();
    ctx.font = `700 9px ${FONT_STACK}`; ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`解锁：${sel.unlockNote || '推进关卡或开启宝箱解锁'}`, cardX + innerW / 2, uBtnY + uBtnH / 2, innerW - 24);
  } else {
    const uBtnX = cardX + 8;
    const uBtnW = innerW - 16 - (showEquipBtn ? eqBtnW + btnGap : 0);
    let c0, c1, uStroke;
    if (force) { c0 = '#4ade80'; c1 = '#16a34a'; uStroke = '#14532d'; }
    else if (maxed) { c0 = '#9ca3af'; c1 = '#6b7280'; uStroke = '#374151'; }
    else if (atWall) {
      c0 = canBt ? '#fbbf24' : '#8b6239'; c1 = canBt ? '#f97316' : '#5c3618';
      uStroke = canBt ? '#7c2d12' : '#3b1e0a';
    } else {
      c0 = canUp ? '#fbbf24' : '#8b6239'; c1 = canUp ? '#f59e0b' : '#5c3618';
      uStroke = canUp ? '#78350f' : '#3b1e0a';
    }
    const uBtnPy = draw3DButton(ctx, uBtnX, uBtnY, uBtnW, uBtnH, {
      radius: 9,
      topColor: c0,
      bottomColor: c1,
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#4a2b13',
      lipDepth: 2.5,
      gloss: true,
    });
    const label = force ? '点击强化！' : maxed ? `已满级 Lv.${MAX_WEAPON_LEVEL}` : atWall ? `突破${bt + 1}阶` : '强化';
    const matStr = maxed ? '' : `${save.materials?.[cost.tier] || 0}/${cost.amount}`;
    const coinStr = maxed ? '' : `${cost.coins}`;
    const iconS = 13;
    ctx.font = `900 10px ${FONT_STACK}`;
    const labelW = ctx.measureText(label).width;
    ctx.font = `800 11px ${FONT_NUM}`;
    const matW = ctx.measureText(matStr).width;
    const coinW = ctx.measureText(coinStr).width;
    const costW = maxed ? 0 : iconS + 3 + matW + 6 + iconS + 2 + coinW;
    const totalW = labelW + (maxed ? 0 : 8 + costW);
    let tx = uBtnX + Math.max(4, (uBtnW - totalW) / 2);
    const midY = uBtnPy + uBtnH / 2;
    drawOutlinedText(ctx, label, tx, midY + 0.5, {
      font: `900 10px ${FONT_STACK}`, fill: '#ffffff', stroke: uStroke, lineWidth: 2.3, align: 'left',
    });
    tx += labelW + 8;
    if (!maxed) {
      drawMaterialChip(ctx, cost.tier, tx + iconS / 2, midY, iconS);
      drawOutlinedText(ctx, matStr, tx + iconS + 3, midY + 0.5, {
        font: `800 11px ${FONT_NUM}`, fill: '#ffffff', stroke: uStroke, lineWidth: 2.2, align: 'left',
      });
      tx += iconS + 3 + matW + 6;
      drawResourceIcon(ctx, 'coin', tx + iconS / 2, midY, iconS);
      drawOutlinedText(ctx, coinStr, tx + iconS + 2, midY + 0.5, {
        font: `800 11px ${FONT_NUM}`, fill: '#ffffff', stroke: uStroke, lineWidth: 2.2, align: 'left',
      });
    }
    if (force) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(uBtnX - 2, uBtnY - 2, uBtnW + 4, uBtnH + 4, 10); ctx.stroke();
      // 新手引导：跳动箭头 + 提示语气泡，指向强化按钮（对齐家园引导的 animate-bounce 风格）
      drawTutorialGuideArrow(ctx, uBtnX + uBtnW / 2, uBtnY - 4, '点击这里强化武器！', lobby.animTime || 0, { maxW: canvasW || 420 });
    }
    if (canUp || canBt) {
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(uBtnX + uBtnW, uBtnY, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (!maxed) {
      hits.add(uBtnX, uBtnY, uBtnW, uBtnH + 3, () => {
        soundFX.playClick();
        const wasForce = save.tutorialStep === 'FORCE_UPGRADE' && !save.tutorialUpgradedInForce;
        lobby.handleUpgradeHero(sel.id);
        if (wasForce && !atWall && canUp) {
          lobby.showToast && lobby.showToast('武器已强化！请点击右上角关闭返回家园');
        }
      });
    }
    if (showEquipBtn) {
      const curLoadout = getHeroActiveLoadout(save);
      const isEquipped = curLoadout.includes(sel.id);
      const ebX = uBtnX + uBtnW + btnGap;
      const ebPy = draw3DButton(ctx, ebX, uBtnY, eqBtnW, uBtnH, {
        radius: 9,
        topColor: isEquipped ? '#fb7185' : '#34d399',
        bottomColor: isEquipped ? '#e11d48' : '#059669',
        borderColor: '#4a2b13',
        borderWidth: 2,
        lipColor: '#4a2b13',
        lipDepth: 2.5,
        gloss: true,
      });
      drawOutlinedText(ctx, isEquipped ? '卸下' : '装备', ebX + eqBtnW / 2, ebPy + uBtnH / 2 + 0.5, {
        font: `900 10px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: isEquipped ? '#4c0519' : '#064e3b',
        lineWidth: 2.3,
      });
      hits.add(ebX, uBtnY, eqBtnW, uBtnH + 3, () => {
        soundFX.playClick();
        const eqIdx = curLoadout.indexOf(sel.id);
        if (eqIdx >= 0) {
          lobby.handleUnequipClassSlot(eqIdx);
        } else {
          const maxSlots = getHeroMaxSlotCount(save);
          const nextSlot = curLoadout.length < maxSlots ? curLoadout.length : Math.min(1, maxSlots - 1);
          lobby.handleEquipClassWeapon(sel.id, nextSlot);
        }
      });
    }
  }
  cy += cardH + 6;

  // 筛选 chips（H5 1296-1315）
  const filters = [
    { id: 'all', label: `全部 (${EQUIPPABLE_WEAPON_ORDER.length})` },
    { id: 'owned', label: '已拥有' },
    { id: 'equipped', label: '已装备' },
  ];
  const fGap = 4, fH = 22, fW = (innerW - fGap * 2) / 3;
  filters.forEach((f, i) => {
    const fx = x + pad + i * (fW + fGap);
    const active = st.weaponFilter === f.id;
    ctx.fillStyle = active ? '#4a2b13' : '#fffdf7';
    ctx.strokeStyle = active ? '#4a2b13' : '#cfa97c'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(fx, cy, fW, fH, 8); ctx.fill(); ctx.stroke();
    ctx.font = `900 9px ${FONT_STACK}`; ctx.fillStyle = active ? '#fde68a' : '#6b4423';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(f.label, fx + fW / 2, cy + fH / 2);
    hits.add(fx, cy, fW, fH, () => { soundFX.playClick(); st.weaponFilter = f.id; });
  });
  cy += fH + 6;

  // 武器网格（H5 1317-1379）
  const loadout = getHeroActiveLoadout(save);
  const ownedSet = new Set((save.unlockedHeroes || []).filter((id) => !isDefaultHeroWeapon(id)));
  let list = EQUIPPABLE_WEAPON_ORDER.filter((id) => {
    if (st.weaponFilter === 'owned') return ownedSet.has(id);
    if (st.weaponFilter === 'equipped') return loadout.includes(id);
    return true;
  });
  list = list.slice().sort((a, b) => {
    const aEq = loadout.includes(a) ? -2 : 0, bEq = loadout.includes(b) ? -2 : 0;
    if (aEq !== bEq) return aEq - bEq;
    const aUn = ownedSet.has(a) ? -1 : 0, bUn = ownedSet.has(b) ? -1 : 0;
    return aUn - bUn;
  });
  // H5 1318: 武器网格外层 rounded-xl border-[1.5px] border-[#b78958] bg-[#fffdf7] p-1.5 背板
  const gridPad = 1.5 + 6; // border 1.5 + p-1.5(6)
  const gridTop = cy, gridBot = y + h - pad, gridH = Math.max(30, gridBot - gridTop);
  ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#b78958'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x + pad, gridTop, innerW, gridH, 12); ctx.fill(); ctx.stroke();
  const gridInnerX = x + pad + gridPad;
  const gridInnerW = innerW - gridPad * 2;
  const gridInnerTop = gridTop + gridPad;
  const gridInnerBot = gridBot - gridPad;
  const gridInnerH = Math.max(30, gridInnerBot - gridInnerTop);
  const colW = (gridInnerW - 8) / 3, cellH = 70, gap = 4;
  const rows = Math.ceil(list.length / 3);
  const maxScroll = Math.max(0, rows * (cellH + gap) - gridInnerH);
  if (!lobby._heroDeployGridScroll) lobby._heroDeployGridScroll = { offset: 0, maxScroll: 0 };
  const scrollState = lobby._heroDeployGridScroll;
  scrollState.offset = Math.max(0, Math.min(maxScroll, scrollState.offset || 0));
  const scrollY = scrollState.offset;

  ctx.save();
  ctx.beginPath(); ctx.rect(gridInnerX, gridInnerTop, gridInnerW, gridInnerH); ctx.clip();
  list.forEach((id, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = gridInnerX + col * (colW + gap);
    const by = gridInnerTop + row * (cellH + gap) - scrollY;
    if (by + cellH < gridInnerTop || by > gridInnerBot) return;
    const wcfg = HEROES[id];
    const isSel = id === sel.id;
    const isUnl = ownedSet.has(id);
    const slotIdx = loadout.indexOf(id);
    const wm = rarityMeta(wcfg.rarity);
    ctx.fillStyle = isSel ? '#fef3c7' : isUnl ? '#ffffff' : '#e6d5bc';
    ctx.strokeStyle = isSel ? '#d97706' : (isUnl ? wm.border : '#b99c74');
    ctx.lineWidth = isSel ? 2 : 1.5;
    ctx.beginPath(); ctx.roundRect(bx, by, colW, cellH, 10); ctx.fill(); ctx.stroke();
    if (isSel) {
      ctx.strokeStyle = '#fcd34d'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(bx - 1, by - 1, colW + 2, cellH + 2, 11); ctx.stroke();
    }
    // 稀有度徽章（右上）
    ctx.font = `900 7px ${FONT_STACK}`;
    const rw = ctx.measureText(wm.label).width + 6;
    ctx.fillStyle = wm.badgeBg;
    ctx.beginPath(); ctx.roundRect(bx + colW - rw - 2, by + 2, rw, 11, 2); ctx.fill();
    ctx.fillStyle = wm.badgeText; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(wm.label, bx + colW - rw / 2 - 2, by + 8);
    if (slotIdx >= 0) {
      ctx.fillStyle = '#059669';
      ctx.beginPath(); ctx.roundRect(bx + 2, by + 2, 12, 11, 2); ctx.fill();
      ctx.font = `900 7px ${FONT_NUM}`; ctx.fillStyle = '#ffffff';
      ctx.fillText(String(slotIdx + 1), bx + 8, by + 8);
    }
    drawHeroIcon(ctx, id, bx + colW / 2, by + 23, 26, isUnl ? 1 : 0.7);
    ctx.font = `900 9px ${FONT_STACK}`; ctx.fillStyle = '#2b180c';
    ctx.fillText(wcfg.name, bx + colW / 2, by + 44, colW - 4);
    ctx.font = `900 8px ${FONT_NUM}`; ctx.fillStyle = '#7c4d25';
    const wl = save.heroLevels[id] || 1, wb = save.weaponBreakthroughs?.[id] || 0;
    ctx.fillText(isUnl ? `Lv.${wl}${wb > 0 ? `·破${wb}` : ''}` : '未解锁', bx + colW / 2, by + 57);
    if (canWeaponUpgradeOrBreakthrough(save, id)) {
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx + colW - 5, by + cellH - 5, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const tapTop = Math.max(gridInnerTop, by), tapBot = Math.min(gridInnerBot, by + cellH);
    if (tapBot > tapTop) {
      hits.add(bx, tapTop, colW, tapBot - tapTop, () => {
        soundFX.playClick();
        st.selectedWeaponId = id;
      });
    }
  });
  ctx.restore();
  if (maxScroll > 0) hits.addScroll(gridInnerX, gridInnerTop, gridInnerW, gridInnerH, scrollState, maxScroll);
  if (list.length === 0) {
    ctx.font = `700 11px ${FONT_STACK}`; ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(
      st.weaponFilter === 'equipped'
        ? '暂未装备额外武器，请在左侧装备栏装配已解锁武器'
        : '暂未解锁额外武器，推进关卡或开启宝箱即可解锁',
      gridInnerX + gridInnerW / 2, gridInnerTop + 40, gridInnerW - 12
    );
  }
}

// 武器装配弹窗：点击装备槽后居中弹出（对齐 H5 items-center），选择已解锁武器装配到该槽
function renderPickDrawer(ctx, W, H, hits, lobby, st, opts = {}) {
  const save = lobby.save;
  const idx = st.pickingSlotIdx;
  const needsEquipSausage = Boolean(opts && opts.needsEquipSausage);
  const loadout = getHeroActiveLoadout(save);
  hits.add(0, 0, W, H, () => { st.pickingSlotIdx = null; });
  // H5 1408-1416：居中弹窗 max-w-[390px] max-h-[72%] p-3，bg-[#fff8ea] border-[2.5px]
  // 高度按内容自适应（header + pt-2 + grid + 底部 p-3 + border），上限 72% 屏高
  const owned = EQUIPPABLE_WEAPON_ORDER.filter((id) => (save.unlockedHeroes || []).includes(id));
  const dw = Math.min(410, W - 16);
  // H5 header: p-3(12) + flex items-center(按钮 h-7=28) + pb-2(8) => 分隔线在顶部下方 48px
  const pad = 12;
  const headerH = pad + 28 + 8;
  const cellH = 92, gap = 8;
  const rows = Math.max(1, Math.ceil(owned.length / 3));
  const gridH = owned.length === 0 ? 80 : rows * cellH + (rows - 1) * gap;
  const drawerH = Math.min(Math.round(H * 0.72), headerH + 8 + gridH + 12 + 5);
  const dx = (W - dw) / 2, dy = (H - drawerH) / 2;

  ctx.fillStyle = 'rgba(43,24,12,0.65)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8ea'; ctx.strokeStyle = '#4a2b13'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(dx, dy, dw, drawerH, 16); ctx.fill(); ctx.stroke();
  hits.add(dx, dy, dw, drawerH, () => {});

  ctx.font = `900 14px ${FONT_STACK}`; ctx.fillStyle = '#2b180c';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  // H5 items-center：标题与按钮同一条垂直中线 dy+12+14=dy+26
  ctx.fillText(`装配 0${idx + 1} 号位武器`, dx + pad, dy + pad + 14);
  ctx.strokeStyle = '#dfc39b'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(dx + pad, dy + headerH); ctx.lineTo(dx + dw - pad, dy + headerH); ctx.stroke();

  // 统一 3D 光泽描边关闭/卸下按钮
  const cS = 28, cx = dx + dw - pad - cS, cy = dy + pad;
  const pickClosePy = draw3DButton(ctx, cx, cy, cS, cS, {
    radius: 9,
    topColor: '#fb7185',
    bottomColor: '#e11d48',
    borderColor: '#4a2b13',
    borderWidth: 2,
    lipColor: '#4a2b13',
    lipDepth: 2,
    gloss: true,
  });
  drawVectorIcon(ctx, 'close', cx + cS / 2, pickClosePy + cS / 2, 13, '#ffffff', 2.4);
  hits.add(cx - 2, cy - 2, cS + 4, cS + 6, () => { st.pickingSlotIdx = null; });
  if (loadout[idx]) {
    const uW = 62, ux = cx - 6 - uW;
    const uPy = draw3DButton(ctx, ux, cy, uW, cS, {
      radius: 9,
      topColor: '#fb7185',
      bottomColor: '#e11d48',
      borderColor: '#4a2b13',
      borderWidth: 2,
      lipColor: '#4a2b13',
      lipDepth: 2,
      gloss: true,
    });
    drawOutlinedText(ctx, '卸下当前', ux + uW / 2, uPy + cS / 2 + 0.5, {
      font: `800 10px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#4c0519',
      lineWidth: 2.3,
    });
    hits.add(ux, cy, uW, cS + 3, () => {
      soundFX.playClick();
      lobby.handleUnequipClassSlot(idx);
      st.pickingSlotIdx = null;
    });
  }

  const gx = dx + 12, gy = dy + headerH + 8, gw = dw - 24;
  const viewH = Math.max(30, dy + drawerH - 12 - gy);
  const colW = (gw - 16) / 3;
  if (owned.length === 0) {
    ctx.font = `700 12px ${FONT_STACK}`; ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('暂无可装配的额外武器，推进关卡或开启宝箱即可解锁更多武器！', dx + dw / 2, gy + 30, dw - 24);
    return;
  }
  const maxScroll = Math.max(0, rows * (cellH + gap) - viewH);
  if (!lobby._heroDeployDrawerScroll) lobby._heroDeployDrawerScroll = { offset: 0, maxScroll: 0 };
  const scrollState = lobby._heroDeployDrawerScroll;
  scrollState.offset = Math.max(0, Math.min(maxScroll, scrollState.offset || 0));

  let sausageGuideAnchor = null;
  const pulseDrawer = 0.55 + 0.45 * Math.sin((lobby.animTime || 0) * 6);
  ctx.save();
  ctx.beginPath(); ctx.rect(gx, gy, gw, viewH); ctx.clip();
  owned.forEach((id, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = gx + col * (colW + gap);
    const by = gy + row * (cellH + gap) - scrollState.offset;
    if (by + cellH < gy || by > gy + viewH) return;
    const wcfg = HEROES[id];
    const curSlot = loadout.indexOf(id);
    const wm = rarityMeta(wcfg.rarity);
    const isSausageGuideCard = needsEquipSausage && id === 'sausage';
    if (isSausageGuideCard) {
      sausageGuideAnchor = { x: bx + colW / 2, y: by - 4 };
    }
    ctx.fillStyle = isSausageGuideCard ? '#fef9c3' : curSlot === idx ? '#fef3c7' : '#ffffff';
    ctx.strokeStyle = isSausageGuideCard ? '#f59e0b' : curSlot === idx ? '#d97706' : wm.border;
    ctx.lineWidth = isSausageGuideCard || curSlot === idx ? 2.5 : 1.5;
    ctx.beginPath(); ctx.roundRect(bx, by, colW, cellH, 10); ctx.fill(); ctx.stroke();
    if (isSausageGuideCard) {
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulseDrawer.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bx - 2, by - 2, colW + 4, cellH + 4, 12); ctx.stroke();
      ctx.restore();
    }
    if (curSlot >= 0) {
      // 已装配提示：文字改为「已装配 X号」，角标宽度按文字自适应
      const eqTag = `已装配 ${curSlot + 1}号`;
      ctx.font = `900 8px ${FONT_STACK}`;
      const eqW = ctx.measureText(eqTag).width + 8;
      ctx.fillStyle = '#059669';
      ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, eqW, 12, 3); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(eqTag, bx + 4 + eqW / 2, by + 10);
    }
    ctx.font = `900 7px ${FONT_STACK}`;
    const rw = ctx.measureText(wm.label).width + 6;
    ctx.fillStyle = wm.badgeBg;
    ctx.beginPath(); ctx.roundRect(bx + colW - rw - 4, by + 4, rw, 12, 3); ctx.fill();
    ctx.fillStyle = wm.badgeText;
    ctx.fillText(wm.label, bx + colW - rw / 2 - 4, by + 10);
    drawHeroIcon(ctx, id, bx + colW / 2, by + 12 + 17, 34);
    ctx.font = `900 11px ${FONT_STACK}`; ctx.fillStyle = '#2b180c';
    ctx.fillText(wcfg.name, bx + colW / 2, by + 61, colW - 6);
    const wl = save.heroLevels[id] || 1, wb = save.weaponBreakthroughs?.[id] || 0;
    ctx.font = `700 9px ${FONT_NUM}`; ctx.fillStyle = '#7c4d25';
    ctx.fillText(`Lv.${wl}${wb > 0 ? ` · 破${wb}` : ''}`, bx + colW / 2, by + 78);
    const tapTop = Math.max(gy, by), tapBot = Math.min(gy + viewH, by + cellH);
    if (tapBot > tapTop) {
      hits.add(bx, tapTop, colW, tapBot - tapTop, () => {
        if (needsEquipSausage && id !== 'sausage') {
          soundFX.playDamage();
          lobby.showToast('请先选择「香肠」装备到空槽位！');
          return;
        }
        soundFX.playClick();
        lobby.handleEquipClassWeapon(id, idx);
        st.pickingSlotIdx = null;
      });
    }
  });
  ctx.restore();
  if (maxScroll > 0) hits.addScroll(gx, gy, gw, viewH, scrollState, maxScroll);
  if (needsEquipSausage && sausageGuideAnchor) {
    drawTutorialGuideArrow(
      ctx,
      sausageGuideAnchor.x,
      sausageGuideAnchor.y,
      '选择「香肠」装备上！',
      lobby.animTime || 0,
      { maxW: W }
    );
  }
}

export {
  ensureState,
  renderHeroDeployPanel
};
