import { STAMINA_REGEN_MINUTES, getHeroDefaultWeapon } from '../data/gameData';
import { soundFX } from './sound';
import { getStaminaRegenStatus } from './staminaSystem';
import { getHeroClassAvatarImage } from './spriteLoader';
import {
  FONT_NUM,
  FONT_STACK,
  drawCoverImage,
  drawHeroIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawVectorIcon,
} from './canvasUi';

/**
 * 统一的「家园顶部 UI」组件（除战斗场景外所有地图共享复用）。
 * 包含：左侧 48x48 头像框 + 右侧 4 枚深可可色资源胶囊（体力 / 金币 / 钻石 / 探索券，无加号角标），
 * 并可选支持体力回复倒计时小浮窗。
 */
export function drawHomelandTopBar(ctx, W, safeTop, hits, save, opts = {}) {
  const topBarY = opts.topBarY ?? 10 + (safeTop || 0);
  const avatarSz = 48;
  const pillsX = 68;
  const pillsW = W - pillsX - 12;
  const gap = 5;
  const pillW = (pillsW - gap * 3) / 4;
  const pillY = topBarY + 10;
  const pillH = 28;
  const staminaRegenStatus = getStaminaRegenStatus(save, Date.now());
  const toast = typeof opts.onToast === 'function' ? opts.onToast : null;
  const setCountdown = typeof opts.onSetStaminaCountdown === 'function' ? opts.onSetStaminaCountdown : null;
  const showCountdown = Boolean(opts.showStaminaCountdown);
  const blockPopover = Boolean(opts.blockPopover);

  // Avatar square button (48x48)
  ctx.save();
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(12, topBarY, avatarSz, avatarSz, 12);
  ctx.fill();
  ctx.stroke();
  const avatarClassId = save?.avatarHeroClass || save?.activeHeroClass || 'gun';
  const classAvatar = getHeroClassAvatarImage(avatarClassId);
  if (classAvatar) {
    drawCoverImage(ctx, classAvatar, 14, topBarY + 2, 44, 44);
  } else {
    drawHeroIcon(ctx, getHeroDefaultWeapon(save?.activeHeroClass || 'gun'), 36, topBarY + 24, 36);
  }
  ctx.restore();

  if (hits) {
    hits.add(12, topBarY, avatarSz, avatarSz, () => {
      if (opts.onTapAvatar) {
        opts.onTapAvatar();
        return;
      }
      soundFX.playClick();
      if (setCountdown) setCountdown(false);
    });
  }

  const defs = [
    {
      type: 'meat',
      text: `${save?.stamina ?? 0}/${save?.maxStamina ?? 0}`,
      isStamina: true,
      onTapIcon: () => {
        if (opts.onTapMeatIcon) {
          opts.onTapMeatIcon(staminaRegenStatus);
          return;
        }
        soundFX.playClick();
        if (setCountdown) setCountdown(false);
        if (!toast) return;
        if (staminaRegenStatus.isFullOrOver) {
          toast(`体力已满（${save?.stamina ?? 0}/${save?.maxStamina ?? 0}），定时回复已暂停`);
        } else {
          toast(`每 ${STAMINA_REGEN_MINUTES} 分钟回复 1 点体力（${staminaRegenStatus.nextLabel} 后 +1）`);
        }
      },
      onTapText: () => {
        if (opts.onTapMeatText) {
          opts.onTapMeatText(staminaRegenStatus);
          return;
        }
        soundFX.playClick();
        if (setCountdown) setCountdown(!showCountdown);
        else if (toast) {
          if (staminaRegenStatus.isFullOrOver) {
            toast(`体力已满（${save?.stamina ?? 0}/${save?.maxStamina ?? 0}）`);
          } else {
            toast(`每 ${STAMINA_REGEN_MINUTES} 分钟回复 1 点体力（${staminaRegenStatus.nextLabel} 后 +1）`);
          }
        }
      },
    },
    {
      type: 'coin',
      text: `${Math.floor(save?.coins ?? 0)}`,
      onTap: () => {
        if (opts.onTapCoin) {
          opts.onTapCoin();
          return;
        }
        soundFX.playClick();
        if (setCountdown) setCountdown(false);
        if (toast) toast('当前金币 · 用于强化、锻造与家园升级');
      },
    },
    {
      type: 'gem',
      text: `${Math.floor(save?.gems ?? 0)}`,
      onTap: () => {
        if (opts.onTapGem) {
          opts.onTapGem();
          return;
        }
        soundFX.playClick();
        if (setCountdown) setCountdown(false);
        if (toast) toast('当前钻石 · 可在家园商店与试炼中使用');
      },
    },
    {
      type: 'ticket',
      text: `${Math.floor(save?.tickets ?? 0)}`,
      onTap: () => {
        if (opts.onTapTicket) {
          opts.onTapTicket();
          return;
        }
        soundFX.playClick();
        if (setCountdown) setCountdown(false);
        if (toast) toast('探索券已存入背包，可用于家园探险玩法');
      },
    },
  ];

  const iconCenters = {};
  defs.forEach((p, idx) => {
    const px = pillsX + idx * (pillW + gap);
    ctx.save();
    ctx.fillStyle = 'rgba(58, 37, 29, 0.82)';
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px, pillY, pillW, pillH, 14);
    ctx.fill();
    ctx.stroke();

    const icx = px + 14;
    const icy = pillY + 14;
    iconCenters[p.type] = { x: icx, y: icy };
    drawResourceIcon(ctx, p.type, icx, icy, 18);

    drawOutlinedText(ctx, p.text, px + 27, pillY + 14.5, {
      font: `800 10.5px ${FONT_NUM}`,
      fill: '#ffffff',
      stroke: '#0f172a',
      lineWidth: 2.2,
      align: 'left',
      maxWidth: pillW - 31,
    });
    ctx.restore();

    if (hits) {
      if (p.isStamina) {
        hits.add(px, pillY, 26, pillH, p.onTapIcon);
        hits.add(px + 26, pillY, Math.max(18, pillW - 26), pillH, p.onTapText);
      } else {
        hits.add(px, pillY, pillW, pillH, p.onTap);
      }
    }
  });

  if (showCountdown && !blockPopover) {
    const popText = staminaRegenStatus.isFullOrOver
      ? '体力已满 · 暂停回复'
      : `+1 ${staminaRegenStatus.nextLabel}`;
    ctx.save();
    ctx.font = `800 11px ${FONT_NUM}`;
    const popW = Math.max(76, Math.round(ctx.measureText(popText).width + 20));
    const popH = 24;
    const staminaCenterX = pillsX + pillW / 2;
    const popX = Math.max(8, Math.min(W - popW - 8, Math.round(staminaCenterX - popW / 2)));
    const popY = pillY + pillH + 6;

    ctx.fillStyle = 'rgba(58, 37, 29, 0.96)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(popX, popY, popW, popH, 10);
    ctx.fill();
    ctx.stroke();

    if (staminaRegenStatus.isFullOrOver) {
      ctx.font = `800 10.5px ${FONT_STACK}`;
      ctx.fillStyle = '#6ee7b7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(popText, popX + popW / 2, popY + popH / 2);
    } else {
      drawOutlinedText(ctx, '+1', popX + popW / 2 - 18, popY + popH / 2 + 0.5, {
        font: `800 11px ${FONT_NUM}`,
        fill: '#6ee7b7',
        stroke: '#020617',
        lineWidth: 2,
        align: 'center',
      });
      drawOutlinedText(ctx, staminaRegenStatus.nextLabel, popX + popW / 2 + 12, popY + popH / 2 + 0.5, {
        font: `800 11px ${FONT_NUM}`,
        fill: '#fde047',
        stroke: '#020617',
        lineWidth: 2,
        align: 'center',
      });
    }
    ctx.restore();

    if (hits && setCountdown) {
      hits.add(popX, popY, popW, popH, () => {
        setCountdown(false);
      });
    }
  }

  return {
    topBarY,
    bottomY: topBarY + avatarSz,
    pillsX,
    pillY,
    pillH,
    pillW,
    gap,
    iconCenters,
  };
}

/**
 * 与家园顶栏风格一致的紧凑「← 回村」悬浮胶囊按钮（供子地图使用）。
 */
export function drawHomelandBackPill(ctx, x, y, label, hits, onTap, opts = {}) {
  const h = opts.height ?? 28;
  const w = opts.width ?? 64;
  ctx.save();
  ctx.fillStyle = 'rgba(58, 37, 29, 0.88)';
  ctx.strokeStyle = 'rgba(232, 182, 88, 0.82)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  drawVectorIcon(ctx, 'arrowLeft', x + 13, y + h / 2, 12, '#fef3c7', 2.4);
  drawOutlinedText(ctx, label || '回村', x + 23, y + h / 2 + 0.5, {
    font: `900 10.5px ${FONT_STACK}`,
    fill: '#fef3c7',
    stroke: '#1b1006',
    lineWidth: 2.3,
    align: 'left',
  });
  ctx.restore();

  if (hits && onTap) {
    hits.add(x - 4, y - 4, w + 8, h + 8, onTap);
  }
  return { x, y, w, h };
}
