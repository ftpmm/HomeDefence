const { GAME_IMAGES, HEROES, NPCS, getTutorialUiFlags } = require('../data/gameData');
const { soundFX } = require('../utils/sound');
const {
  getDarkSprite,
  getFlashSprite,
  getHeroIcon,
  getImage,
  getSprite,
} = require('../utils/spriteLoader');
const {
  FONT_NUM,
  FONT_STACK,
  draw3DButton,
  drawCoverImage,
  drawHeroIcon,
  drawNpcIcon,
  drawOutlinedText,
  drawResourceIcon,
  drawShardIcon,
  drawVectorIcon,
  getRarityColors,
  makeLinearGradient,
  wrapLines,
  computeModalBox,
} = require('../utils/canvasUi');
const {
  BARRICADE_Y,
  ROAD_LEFT,
  ROAD_RIGHT,
  VEHICLE_Y,
  WORLD_H,
  WORLD_W,
} = require('./battleWeapons');

function getBiomeMobSpriteKey(bossType, species) {
  if (bossType === 'bee') {
    if (species === 'agile') return 'monster_forest_wasp';
    if (species === 'armored') return 'monster_forest_beetle';
    return 'monster_forest';
  }
  if (bossType === 'pharaoh') {
    if (species === 'agile') return 'monster_desert_scorpion';
    if (species === 'armored') return 'monster_desert_scarab';
    return 'monster_desert';
  }
  if (species === 'agile') return 'monster_ocean_jelly';
  if (species === 'armored') return 'monster_ocean_crab';
  return 'monster_ocean';
}

function drawSpriteWithFlash(ctx, spriteKey, dx, dy, dw, dh, flashAlpha = 0, forceDark = false) {
  const sprite = forceDark ? (getDarkSprite(spriteKey) || getSprite(spriteKey)) : getSprite(spriteKey);
  if (!sprite) return false;
  ctx.drawImage(sprite, dx, dy, dw, dh);
  if (flashAlpha > 0) {
    const flash = getFlashSprite(spriteKey);
    if (flash) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.9, flashAlpha);
      ctx.drawImage(flash, dx, dy, dw, dh);
      ctx.restore();
    }
  }
  return true;
}

// Battle world objects must stay UNIFORM (no stretching). The logical viewport
// may be taller than WORLD_H (e.g. 420x909 on a 390x844 phone), so a plain
// min() would letterbox and make objects small. Use an aspect-preserving cover:
// scale by the larger axis ratio and centre, which fills the screen while
// keeping every sprite perfectly circular/square. The background is drawn
// separately with its own cover + scale-x, so it still fills the viewport.
function getBattleTransform(W, H) {
  const scale = Math.max(W / WORLD_W, H / WORLD_H);
  const offsetX = (W - WORLD_W * scale) / 2;
  const offsetY = (H - WORLD_H * scale) / 2;
  return {
    scale,
    scaleX: scale,
    scaleY: scale,
    offsetX,
    offsetY,
    topOverflow: 0,
    bottomOverflow: 0,
  };
}

// H5 parity: battle background is an <img> with object-cover object-center plus
// a horizontal scale-x (1.68 bee / 1.36 pharaoh / 1.24 default). Reproduce that
// by cover-fitting into W x H then stretching only the width around the centre.
function drawBattleBackground(ctx, img, W, H, stretchX) {
  if (!img || !img.width || !img.height || W <= 0 || H <= 0) return;
  const imgRatio = img.width / img.height;
  const targetRatio = W / H;
  let drawW;
  let drawH;
  if (imgRatio > targetRatio) {
    drawH = H;
    drawW = H * imgRatio;
  } else {
    drawW = W;
    drawH = W / imgRatio;
  }
  drawW *= Math.max(1, stretchX || 1);
  ctx.drawImage(img, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
}

function renderBattleWorld(ctx, s, mapCfg, simNowMs, W, H) {
  // H5 parity: cover + horizontal scale-x (1.68 / 1.36 / 1.24)
  const bgImg = getImage(mapCfg.battleBg);
  if (bgImg) {
    const stretchX =
      mapCfg.bossType === 'bee' ? 1.68 : mapCfg.bossType === 'pharaoh' ? 1.36 : 1.24;
    drawBattleBackground(ctx, bgImg, W, H, stretchX);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);
  }

  // Uniform (aspect-preserving) cover so monsters/chests/vehicle never stretch
  const { scale, offsetX, offsetY } = getBattleTransform(W, H);
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  if (s.screenShake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * s.screenShake,
      (Math.random() - 0.5) * s.screenShake
    );
  }

  const bossSpriteKey =
    mapCfg.bossType === 'bee'
      ? 'boss_forest'
      : mapCfg.bossType === 'pharaoh'
        ? 'boss_desert'
        : 'boss_ocean';
  const bossSprite = getSprite(bossSpriteKey);

  // Depth-sort crates & enemies
  const depthItems = [];
  for (let i = 0; i < s.crates.length; i++) {
    const c = s.crates[i];
    depthItems.push({ kind: 'crate', sortY: c.y + c.h * 0.42, id: c.id, crate: c });
  }
  for (let i = 0; i < s.enemies.length; i++) {
    const e = s.enemies[i];
    const isBoss = e.kind === 'boss' || e.kind === 'miniboss';
    const bossReturning = isBoss && (e.bossState || 'patrol') === 'returning';
    const sortY = bossReturning ? 9999 : e.y + e.radius * 0.45;
    depthItems.push({ kind: 'enemy', sortY, id: e.id, enemy: e });
  }
  if (s.bossVillager) {
    depthItems.push({ kind: 'villager', sortY: s.bossVillager.y + 34, id: -1 });
  }
  depthItems.sort((a, b) => a.sortY - b.sortY || a.id - b.id);

  // Pass 1: Shadows, Halos & Telegraphs
  for (let idx = 0; idx < depthItems.length; idx++) {
    const item = depthItems[idx];
    if (item.kind === 'villager') continue;
    if (item.kind === 'crate') {
      const c = item.crate;
      const drawW = c.isGolden ? 78 : 74;
      const drawH = c.isGolden ? 76 : 72;
      const chestY = c.y + 4;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.beginPath();
      ctx.ellipse(c.x, chestY + drawH * 0.36, drawW * 0.42, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      if (c.isRescueCage) {
        const haloAlpha = 0.28 + Math.sin(simNowMs * 0.008 + c.id) * 0.1;
        const haloGrad = ctx.createRadialGradient(c.x, chestY, 12, c.x, chestY, 56);
        haloGrad.addColorStop(0, `rgba(74, 222, 128, ${haloAlpha})`);
        haloGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(c.x, chestY, 56, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.isGolden) {
        const haloAlpha = 0.28 + Math.sin(simNowMs * 0.007 + c.id) * 0.1;
        const haloGrad = ctx.createRadialGradient(c.x, chestY, 12, c.x, chestY, 58);
        haloGrad.addColorStop(0, `rgba(253, 224, 71, ${haloAlpha})`);
        haloGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(c.x, chestY, 58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }

    const e = item.enemy;
    ctx.save();
    if (e.kind === 'boss' || e.kind === 'miniboss') {
      const isMajor = e.kind === 'boss';
      const drawSize = isMajor ? 124 : 90;
      const isFlyingBoss = mapCfg.bossType === 'bee';
      const bossState = e.bossState || 'patrol';
      const stepPhase = e.age * (isFlyingBoss ? 9 : 6) + e.wobbleOffset;
      const hoverBob =
        bossState === 'sieging'
          ? Math.sin(stepPhase * 0.7) * 2
          : bossState === 'returning'
            ? Math.sin(stepPhase * 1.4) * 3
            : isFlyingBoss
              ? Math.sin(stepPhase) * 4.5
              : -Math.abs(Math.sin(stepPhase)) * 4.5;
      const retP = bossState === 'returning' ? Math.min(1, (e.returnElapsed || 0) / 1.65) : 0;
      const altArc = bossState === 'returning' ? Math.sin(retP * Math.PI) : 0;

      const shadowOffsetY =
        (isFlyingBoss ? drawSize * 0.48 - hoverBob * 0.7 : drawSize * 0.36) + altArc * 44;
      const shadowScale =
        (isFlyingBoss ? 0.88 - hoverBob * 0.012 : 1.0 - Math.abs(hoverBob) * 0.015) *
        (1 - altArc * 0.34);

      ctx.translate(e.x, e.y + hoverBob - altArc * 16);
      ctx.fillStyle = `rgba(15, 23, 42, ${(0.34 * (1 - altArc * 0.35)).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(
        0,
        shadowOffsetY,
        e.radius * 0.92 * shadowScale,
        e.radius * 0.3 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      if (bossState === 'sieging') {
        const se = e.siegeElapsed || 0;
        if ((se >= 1.3 && se < 2.0) || (se >= 4.9 && se < 5.6)) {
          const pulse = 0.5 + 0.5 * Math.sin(s.elapsed * 22);
          ctx.strokeStyle = `rgba(249, 115, 22, ${(0.55 + pulse * 0.4).toFixed(2)})`;
          ctx.fillStyle = `rgba(239, 68, 68, ${(0.12 + pulse * 0.14).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(
            0,
            BARRICADE_Y - e.y - hoverBob,
            e.radius * (1.1 + pulse * 0.14),
            16,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.strokeStyle =
        e.y < 36
          ? 'rgba(56, 189, 248, 0.85)'
          : bossState === 'returning'
            ? 'rgba(56, 189, 248, 0.72)'
            : bossState === 'sieging'
              ? 'rgba(249, 115, 22, 0.85)'
              : isMajor
                ? 'rgba(239, 68, 68, 0.75)'
                : 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = isMajor ? 4 : 3;
      ctx.beginPath();
      ctx.ellipse(
        0,
        shadowOffsetY,
        e.radius * 1.05 * shadowScale,
        e.radius * 0.36 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    } else {
      const species = e.species || (e.kind === 'crab' ? 'armored' : 'primary');
      const isElite = species === 'armored' || e.kind === 'crab';
      const drawSize = isElite ? 58 : species === 'agile' ? 50 : 48;
      const isSpawning = (e.spawnAnimTimer || 0) > 0 && (e.spawnAnimDuration || 0) > 0;
      const spawnP = isSpawning ? 1 - (e.spawnAnimTimer || 0) / (e.spawnAnimDuration || 0.45) : 1;
      const spawnArcY = isSpawning ? -Math.sin(spawnP * Math.PI) * 34 : 0;
      const stepPhase = e.age * (species === 'agile' ? 11 : 7.5) + e.wobbleOffset;
      const hopY = isSpawning ? spawnArcY : -Math.abs(Math.sin(stepPhase)) * (species === 'agile' ? 3.5 : 2.2);

      ctx.translate(e.x, e.y + hopY);
      const shadowAlpha = isSpawning ? 0.16 + 0.14 * spawnP : 0.3;
      const shadowScale = isSpawning ? 0.45 + 0.55 * spawnP : 1;
      ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(
        0,
        drawSize * 0.34 - hopY * 0.65,
        drawSize * 0.34 * shadowScale,
        drawSize * 0.11 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      if (isSpawning) {
        ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - spawnP * 0.55).toFixed(2)})`;
        ctx.fillStyle = `rgba(253, 224, 71, ${(0.28 * (1 - spawnP)).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(
          0,
          drawSize * 0.34 - hopY * 0.65,
          drawSize * (0.3 + spawnP * 0.24),
          drawSize * (0.1 + spawnP * 0.08),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
      }

      if (isElite) {
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.78)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(
          0,
          drawSize * 0.32 - hopY * 0.65,
          drawSize * 0.4 * shadowScale,
          drawSize * 0.14 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Pass 2: Sprites & Unit HP bars
  for (let idx = 0; idx < depthItems.length; idx++) {
    const item = depthItems[idx];
    if (item.kind === 'villager') {
      drawBossVillagerSequence();
      continue;
    }
    if (item.kind === 'crate') {
      const c = item.crate;
      ctx.save();
      const chestY = c.y + 4;
      if (c.isRescueCage && c.rescueNpcId) {
        const cageSize = 76;
        ctx.save();
        ctx.translate(c.x, chestY);
        if (c.hitFlash > 0) {
          ctx.scale(1 + c.hitFlash * 0.06, 1 - c.hitFlash * 0.05);
        }

        // Soft ground shadow beneath cage
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.beginPath();
        ctx.ellipse(0, 32, 34, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        if (!drawSpriteWithFlash(ctx, 'rescue_cage', -cageSize / 2, -cageSize / 2 - 2, cageSize, cageSize, c.hitFlash > 0 ? 0.55 : 0)) {
          ctx.fillStyle = c.hitFlash > 0 ? '#92400e' : '#78350f';
          ctx.strokeStyle = '#3b1e0a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-34, -27, 68, 54, 18);
          ctx.fill();
          ctx.stroke();
        }

        // Cute NPC peeking cheerfully inside the arched doorway
        const bob = Math.sin(simNowMs * 0.0085 + c.id) * 1.9;
        drawNpcIcon(ctx, c.rescueNpcId, 0, 12 + bob, 40);

        // Two subtle brass/wood cage bars framing the sides so NPC face stays clear
        [-13, 13].forEach((bx) => {
          ctx.strokeStyle = 'rgba(59, 30, 10, 0.85)';
          ctx.lineWidth = 4.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx, -2);
          ctx.lineTo(bx, 28);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(bx, -2);
          ctx.lineTo(bx, 28);
          ctx.stroke();
        });
        ctx.restore();

        const tagW = 82;
        const tagY = chestY - 47;
        ctx.fillStyle = '#064e3b';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(c.x - tagW / 2, tagY - 10, tagW, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#bbf7d0';
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.badgeLabel, c.x, tagY + 0.5);

        const hpStr = `${Math.max(0, Math.ceil(c.hp))}`;
        drawOutlinedText(ctx, hpStr, c.x, chestY + 33, {
          font: `800 16px ${FONT_NUM}`,
          fill: '#fef3c7',
          stroke: '#1c1917',
          lineWidth: 4.5,
        });

        const barW = 54;
        const barX = c.x - barW / 2;
        const barY = chestY + 44;
        const hpRatio = Math.max(0, Math.min(1, c.hp / Math.max(1, c.maxHp)));
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, 6, 3);
        ctx.fill();
        ctx.fillStyle = '#4ade80';
        if (hpRatio > 0) {
          ctx.beginPath();
          ctx.roundRect(barX + 1, barY + 1, (barW - 2) * hpRatio, 4, 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      const spriteKey = c.isGolden ? 'chest_gold' : 'chest_wood';
      const drawW = c.isGolden ? 78 : 74;
      const drawH = c.isGolden ? 76 : 72;

      ctx.save();
      ctx.translate(c.x, chestY);
      if (c.hitFlash > 0) {
        ctx.scale(1 + c.hitFlash * 0.06, 1 - c.hitFlash * 0.05);
      }
      if (!drawSpriteWithFlash(ctx, spriteKey, -drawW / 2, -drawH / 2, drawW, drawH, c.hitFlash > 0 ? 0.65 : 0)) {
        ctx.fillStyle = c.hitFlash > 0 ? '#fef08a' : c.isGolden ? '#eab308' : '#b45309';
        ctx.strokeStyle = '#291509';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, 8);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      const tagW = c.isGolden && c.rewardHero ? 82 : 68;
      const tagY = chestY - drawH * 0.48;
      ctx.fillStyle = c.isGolden ? '#0f172a' : '#1e293b';
      ctx.strokeStyle = c.isGolden ? '#fde047' : '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(c.x - tagW / 2, tagY - 10, tagW, 20, 7);
      ctx.fill();
      ctx.stroke();

      const rewardIcon = c.isGolden && c.rewardHero ? getHeroIcon(c.rewardHero) : null;
      if (rewardIcon) {
        ctx.drawImage(rewardIcon, c.x - tagW / 2 + 4, tagY - 8, 16, 16);
        ctx.fillStyle = '#fde047';
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.badgeLabel, c.x + 8, tagY + 0.5);
      } else {
        ctx.fillStyle = c.isGolden ? '#fde047' : '#fef3c7';
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.badgeLabel, c.x, tagY + 0.5);
      }

      const hpStr = `${Math.max(0, Math.ceil(c.hp))}`;
      drawOutlinedText(ctx, hpStr, c.x, chestY + 14, {
        font: `800 20px ${FONT_NUM}`,
        fill: '#ffffff',
        stroke: '#0f172a',
        lineWidth: 5,
      });

      const barW = 54;
      const barX = c.x - barW / 2;
      const barY = chestY + 26;
      const hpRatio = Math.max(0, Math.min(1, c.hp / Math.max(1, c.maxHp)));
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 6, 3);
      ctx.fill();
      ctx.fillStyle = c.isGolden ? '#fde047' : '#fb923c';
      if (hpRatio > 0) {
        ctx.beginPath();
        ctx.roundRect(barX + 1, barY + 1, (barW - 2) * hpRatio, 4, 2);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }

    const e = item.enemy;
    ctx.save();
    if (e.kind === 'boss' || e.kind === 'miniboss') {
      const isMajor = e.kind === 'boss';
      const drawSize = isMajor ? 124 : 90;
      const isFlyingBoss = mapCfg.bossType === 'bee';
      const bossState = e.bossState || 'patrol';
      const stepPhase = e.age * (isFlyingBoss ? 9 : 6) + e.wobbleOffset;
      const hoverBob =
        bossState === 'sieging'
          ? Math.sin(stepPhase * 0.7) * 2
          : bossState === 'returning'
            ? Math.sin(stepPhase * 1.4) * 3
            : isFlyingBoss
              ? Math.sin(stepPhase) * 4.5
              : -Math.abs(Math.sin(stepPhase)) * 4.5;

      const retP = bossState === 'returning' ? Math.min(1, (e.returnElapsed || 0) / 1.65) : 0;
      const altArc = bossState === 'returning' ? Math.sin(retP * Math.PI) : 0;
      const returnScale = 1 + altArc * 0.24;

      let siegeStretchX = 1;
      let siegeStretchY = 1;
      if (bossState === 'sieging') {
        const se = e.siegeElapsed || 0;
        if ((se >= 1.3 && se < 2.0) || (se >= 4.9 && se < 5.6)) {
          siegeStretchX = 0.94;
          siegeStretchY = 1.07;
        } else if ((se >= 2.0 && se < 2.38) || (se >= 5.6 && se < 5.98)) {
          siegeStretchX = 1.09;
          siegeStretchY = 0.91;
        }
      }

      const leanTilt = Math.max(
        -0.18,
        Math.min(
          0.18,
          (e.vx || 0) * 0.0018 + Math.sin(stepPhase) * (isFlyingBoss ? 0.03 : 0.05)
        )
      );
      const stretchY = (isFlyingBoss ? 1 : 1 + Math.sin(stepPhase * 2) * 0.035) * siegeStretchY * returnScale;
      const stretchX = (isFlyingBoss ? 1 : 1 - Math.sin(stepPhase * 2) * 0.035) * siegeStretchX * returnScale;

      ctx.translate(e.x, e.y + hoverBob - altArc * 16);

      if (bossState === 'returning' && bossSprite) {
        for (const ghostIdx of [2, 1]) {
          ctx.save();
          ctx.globalAlpha = ghostIdx === 2 ? 0.16 : 0.28;
          ctx.translate(0, ghostIdx * 16);
          ctx.rotate(leanTilt * 0.8);
          ctx.scale(stretchX * 0.94, stretchY * 0.94);
          ctx.drawImage(bossSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          ctx.restore();
        }
      }

      ctx.save();
      ctx.rotate(leanTilt);
      ctx.scale(stretchX, stretchY);
      if (!drawSpriteWithFlash(ctx, bossSpriteKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, e.hitFlash > 0 ? 0.65 : 0)) {
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : isMajor ? '#ef4444' : '#f59e0b';
        ctx.strokeStyle = '#3d2314';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 第 3 关脚本化失败：狂暴铁甲护盾光环
      if (s.scriptedLossPhase >= 1) {
        const shieldPulse = 0.72 + Math.sin(simNowMs * 0.018) * 0.25;
        ctx.save();
        ctx.strokeStyle = s.scriptedLossPhase >= 2 ? '#ef4444' : '#facc15';
        ctx.lineWidth = 4.5;
        ctx.globalAlpha = shieldPulse;
        ctx.beginPath();
        ctx.arc(0, 0, drawSize * 0.48, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(simNowMs * 0.004);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, drawSize * 0.54, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 与 H5 一致：跟随 Boss 的血条和角色标签放在单位上方，顶部 HUD 不再绘制 Boss 血量
      const bossBarW = isMajor ? 76 : 64;
      const bossBarH = 7;
      const bossBarY = Math.max(-e.y + 18, -drawSize / 2 - 11);
      const hpRatio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));

      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-bossBarW / 2, bossBarY, bossBarW, bossBarH, 3.5);
      ctx.fill();
      ctx.stroke();

      if (hpRatio > 0) {
        const fillW = Math.max(3, (bossBarW - 2) * hpRatio);
        let barFill;
        if (s.scriptedLossPhase >= 1) {
          barFill = makeLinearGradient(ctx, -bossBarW / 2, bossBarY, bossBarW / 2, bossBarY, [
            [0, '#f59e0b'],
            [1, '#fef08a'],
          ]);
        } else if (isMajor) {
          barFill = makeLinearGradient(ctx, -bossBarW / 2, bossBarY, bossBarW / 2, bossBarY, [
            [0, '#ef4444'],
            [0.55, '#f97316'],
            [1, '#facc15'],
          ]);
        } else {
          barFill = makeLinearGradient(ctx, -bossBarW / 2, bossBarY, bossBarW / 2, bossBarY, [
            [0, '#0284c7'],
            [1, '#38bdf8'],
          ]);
        }
        ctx.fillStyle = barFill;
        ctx.beginPath();
        ctx.roundRect(-bossBarW / 2 + 1, bossBarY + 1, fillW, bossBarH - 2, 2.5);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.fillRect(-bossBarW / 2 + 2, bossBarY + 1.2, Math.max(0, fillW - 2), 1.6);
      }

      const roleTag =
        s.scriptedLossPhase >= 2
          ? '狂暴碾压'
          : s.scriptedLossPhase === 1
            ? '狂暴护甲 · 免疫'
            : e.y < 36
              ? '登场护盾'
              : bossState === 'sieging'
                ? '强攻防线'
                : bossState === 'returning'
                  ? '升空归位'
                  : isMajor
                    ? '大Boss'
                    : '小Boss';
      const roleColor =
        s.scriptedLossPhase >= 1
          ? '#fda4af'
          : bossState === 'sieging'
            ? '#fb923c'
            : bossState === 'returning'
              ? '#7dd3fc'
              : isMajor
                ? '#fde047'
                : '#7dd3fc';
      drawOutlinedText(ctx, roleTag, 0, bossBarY - 4, {
        font: `800 10px ${FONT_STACK}`,
        fill: roleColor,
        stroke: '#0f172a',
        lineWidth: 3,
      });
    } else {
      const species = e.species || (e.kind === 'crab' ? 'armored' : 'primary');
      const isElite = species === 'armored' || e.kind === 'crab';
      const drawSize = isElite ? 58 : species === 'agile' ? 50 : 48;
      const mobKey = getBiomeMobSpriteKey(mapCfg.bossType, species);
      const isSpawning = (e.spawnAnimTimer || 0) > 0 && (e.spawnAnimDuration || 0) > 0;
      const spawnP = isSpawning ? 1 - (e.spawnAnimTimer || 0) / (e.spawnAnimDuration || 0.45) : 1;
      const spawnArcY = isSpawning ? -Math.sin(spawnP * Math.PI) * 34 : 0;
      const spawnScale = isSpawning
        ? spawnP < 0.72
          ? 0.25 + (spawnP / 0.72) * 0.92
          : 1.17 - ((spawnP - 0.72) / 0.28) * 0.17
        : 1;

      const stepPhase = e.age * (species === 'agile' ? 11 : 7.5) + e.wobbleOffset;
      const hopY = isSpawning ? spawnArcY : -Math.abs(Math.sin(stepPhase)) * (species === 'agile' ? 3.5 : 2.2);
      const walkTilt = isSpawning
        ? (1 - spawnP) * (e.wobbleOffset % 2 === 0 ? -0.35 : 0.35)
        : Math.max(
            -0.12,
            Math.min(0.12, Math.sin(stepPhase) * 0.07 + (e.vx || 0) * 0.0018)
          );
      const squashY = (1 + Math.sin(stepPhase * 2) * 0.045) * spawnScale;
      const squashX = (1 - Math.sin(stepPhase * 2) * 0.045) * spawnScale;

      ctx.translate(e.x, e.y + hopY);

      ctx.save();
      if (isSpawning) {
        ctx.globalAlpha = Math.min(1, 0.25 + spawnP * 1.4);
      }
      ctx.rotate(walkTilt);
      ctx.scale(squashX, squashY);
      if (!drawSpriteWithFlash(ctx, mobKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, e.hitFlash > 0 ? 0.7 : 0)) {
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : isElite ? '#a855f7' : '#4ade80';
        ctx.strokeStyle = '#3d2314';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      if (e.hp < e.maxHp) {
        const barW = isElite ? 34 : 30;
        const barY = drawSize * 0.45 + 2;
        ctx.fillStyle = 'rgba(15,23,42,0.88)';
        ctx.beginPath();
        ctx.roundRect(-barW / 2, barY, barW, 5, 2.5);
        ctx.fill();
        ctx.fillStyle = isElite ? '#c084fc' : '#22c55e';
        ctx.beginPath();
        ctx.roundRect(
          -barW / 2 + 1,
          barY + 1,
          Math.max(0, (barW - 2) * Math.max(0, e.hp / e.maxHp)),
          3,
          1.5
        );
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Lingering puddles
  for (let i = 0; i < s.puddles.length; i++) {
    const p = s.puddles[i];
    ctx.save();
    ctx.globalAlpha = Math.min(0.7, p.life / p.maxLife);
    if (p.kind === 'icetea') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.strokeStyle = '#7dd3fc';
    } else if (p.kind === 'poop') {
      ctx.fillStyle = 'rgba(146, 64, 14, 0.42)';
      ctx.strokeStyle = '#a16207';
    } else {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
      ctx.strokeStyle = '#4ade80';
    }
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Tornados
  for (let i = 0; i < s.tornados.length; i++) {
    const td = s.tornados[i];
    ctx.save();
    ctx.translate(td.x, td.y);
    ctx.globalAlpha = Math.min(0.88, td.life / 0.5);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, td.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let ring = 0; ring < 3; ring++) {
      ctx.rotate(td.spin * (ring % 2 === 0 ? 0.6 : -0.6));
      ctx.strokeStyle = ring === 0 ? '#f8fafc' : '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, td.radius * (0.35 + ring * 0.24), 0, Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Beams (flashlight + laserbeam)
  for (let i = 0; i < s.beams.length; i++) {
    const bm = s.beams[i];
    ctx.save();
    const alpha = Math.max(0, bm.life / bm.maxLife);
    if (bm.kind === 'laser') {
      const halfW = (bm.width || 28) / 2;
      const grad = ctx.createLinearGradient(bm.x - halfW, 0, bm.x + halfW, 0);
      grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
      grad.addColorStop(0.5, `rgba(165, 243, 252, ${0.9 * alpha})`);
      grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(bm.x - halfW, bm.y - bm.range, halfW * 2, bm.range);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * alpha})`;
      ctx.fillRect(bm.x - 3, bm.y - bm.range, 6, bm.range);
    } else {
      const topHalfW = Math.tan(bm.halfAngle) * bm.range;
      const grad = ctx.createLinearGradient(bm.x, bm.y, bm.x, bm.y - bm.range);
      grad.addColorStop(0, `rgba(254, 240, 138, ${0.55 * alpha})`);
      grad.addColorStop(1, `rgba(56, 189, 248, ${0.06 * alpha})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bm.x, bm.y);
      ctx.lineTo(bm.x - topHalfW, bm.y - bm.range);
      ctx.lineTo(bm.x + topHalfW, bm.y - bm.range);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Slashes (vine, dragon, battery)
  for (let i = 0; i < s.slashes.length; i++) {
    const sl = s.slashes[i];
    ctx.save();
    const alpha = Math.max(0, sl.life / sl.maxLife);
    ctx.globalAlpha = alpha;
    if (sl.kind === 'battery') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.radius * (1.05 - alpha * 0.45), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.radius * (0.7 - alpha * 0.2), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = sl.kind === 'vine' ? '#22c55e' : '#ef4444';
      ctx.lineWidth = sl.kind === 'vine' ? 10 : 16;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y + 40, sl.radius, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.strokeStyle = sl.kind === 'vine' ? '#bbf7d0' : '#fde047';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y + 36, sl.radius - 6, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Judgements (relic)
  for (let i = 0; i < s.judgements.length; i++) {
    const jb = s.judgements[i];
    ctx.save();
    const alpha = Math.max(0, jb.life / jb.maxLife);
    const grad = ctx.createLinearGradient(jb.x - 18, 0, jb.x + 18, 0);
    grad.addColorStop(0, 'rgba(96, 165, 250, 0)');
    grad.addColorStop(0.5, `rgba(224, 242, 254, ${0.85 * alpha})`);
    grad.addColorStop(1, 'rgba(96, 165, 250, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(jb.x - 20, 0, 40, jb.y + 12);
    ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(jb.x, jb.y, 26 * (1 - alpha * 0.4), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Chain Lightning (plug)
  for (let i = 0; i < s.lightningArcs.length; i++) {
    const arc = s.lightningArcs[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, arc.life / arc.maxLife);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    arc.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else {
        const mx = (arc.points[idx - 1].x + pt.x) / 2 + (Math.random() - 0.5) * 14;
        const my = (arc.points[idx - 1].y + pt.y) / 2 + (Math.random() - 0.5) * 14;
        ctx.lineTo(mx, my);
        ctx.lineTo(pt.x, pt.y);
      }
    });
    ctx.stroke();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // Spinning 金箍棒 Cudgels
  for (let i = 0; i < s.cudgels.length; i++) {
    const cud = s.cudgels[i];
    ctx.save();
    ctx.translate(cud.x, cud.y);
    const halfLen = cud.arrived ? cud.radius : Math.max(24, cud.radius * 0.65);
    const staffH = Math.max(9, Math.round(halfLen * 0.2));
    const capW = Math.max(10, Math.round(halfLen * 0.24));

    if (cud.arrived) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, cud.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.rotate(cud.spin);
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-halfLen, -staffH / 2, halfLen * 2, staffH, staffH / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-halfLen, -staffH / 2 - 1.5, capW, staffH + 3);
    ctx.strokeRect(-halfLen, -staffH / 2 - 1.5, capW, staffH + 3);
    ctx.fillRect(halfLen - capW, -staffH / 2 - 1.5, capW, staffH + 3);
    ctx.strokeRect(halfLen - capW, -staffH / 2 - 1.5, capW, staffH + 3);
    ctx.restore();
  }

  // Bullets
  for (let i = 0; i < s.bullets.length; i++) {
    const b = s.bullets[i];
    ctx.save();
    ctx.translate(b.x, b.y);
    switch (b.behavior) {
      case 'needle': {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.rotate(ang);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.quadraticCurveTo(5, 16, -2, 22);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(3, 8);
        ctx.lineTo(-3, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'caishen':
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-7, -5, 14, 10, 4);
        ctx.fill();
        ctx.stroke();
        break;
      case 'sword':
      case 'wanbing': {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.rotate(ang);
        ctx.fillStyle = b.behavior === 'wanbing' ? '#fde047' : '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(4.5, 6);
        ctx.lineTo(-4.5, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-6, 5, 12, 3);
        break;
      }
      case 'icepalm':
        ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
        ctx.strokeStyle = '#ecfeff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.78, Math.PI * 0.9, Math.PI * 2.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case 'wheel':
        ctx.rotate(b.spin);
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'boomerang':
        ctx.rotate(b.spin);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(4, -4);
        ctx.lineTo(12, 0);
        ctx.lineTo(4, 4);
        ctx.lineTo(0, 12);
        ctx.lineTo(-4, 4);
        ctx.lineTo(-12, 0);
        ctx.lineTo(-4, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case 'cleaver':
        ctx.rotate(b.spin);
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.fillRect(-8, -10, 16, 13);
        ctx.strokeRect(-8, -10, 16, 13);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-3, 3, 6, 8);
        break;
      case 'droplet':
      case 'droplet_mini':
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'fist':
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-11, -11, 22, 22, 6);
        ctx.fill();
        ctx.stroke();
        break;
      case 'capsule':
        ctx.rotate(b.spin * 0.5);
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-5, -9, 10, 18, 5);
        ctx.fill();
        ctx.stroke();
        break;
      case 'plug':
        ctx.fillStyle = '#60a5fa';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.fillRect(-6, -7, 12, 14);
        ctx.strokeRect(-6, -7, 12, 14);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-4, -12, 2.5, 5);
        ctx.fillRect(1.5, -12, 2.5, 5);
        break;
      case 'luckycat':
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'poop':
        ctx.rotate(b.spin * 0.4);
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'fireman':
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 1, 4.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'pea':
        ctx.fillStyle = '#84cc16';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'sausage':
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-5, -11, 10, 22, 5);
        ctx.fill();
        ctx.stroke();
        break;
      case 'fan':
        ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.85, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        break;
      case 'icicle': {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.rotate(ang);
        ctx.fillStyle = '#7dd3fc';
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(4.5, 8);
        ctx.lineTo(-4.5, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'icetea':
        ctx.rotate(b.spin * 0.6);
        ctx.fillStyle = '#b45309';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-5, -9, 10, 18, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-4, -3, 8, 6);
        break;
      case 'paperplane': {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.rotate(ang);
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(9, 8);
        ctx.lineTo(0, 4);
        ctx.lineTo(-9, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'battery':
        ctx.rotate(b.spin * 0.5);
        ctx.fillStyle = '#2563eb';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.fillRect(-5, -8, 10, 16);
        ctx.strokeRect(-5, -8, 10, 16);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-5, -8, 10, 5);
        break;
      case 'banana':
        ctx.rotate(b.spin);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0.2, Math.PI * 1.15);
        ctx.lineTo(-2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case 'tianlong':
        ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.72, Math.PI, Math.PI * 2);
        ctx.lineTo(b.radius * 0.45, 16);
        ctx.lineTo(-b.radius * 0.45, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case 'basketball':
        ctx.rotate(b.spin);
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-b.radius, 0);
        ctx.lineTo(b.radius, 0);
        ctx.stroke();
        break;
      case 'monstereye':
        ctx.fillStyle = '#9333ea';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef2f2';
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'trieye': {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.rotate(ang);
        ctx.fillStyle = '#c084fc';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-3, -12, 6, 24, 3);
        ctx.fill();
        ctx.stroke();
        break;
      }
      default:
        ctx.fillStyle = b.isCrit ? '#fef08a' : '#eab308';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-4, -9, 8, 17, 4);
        ctx.fill();
        ctx.stroke();
        break;
    }
    ctx.restore();
  }

  // Boss Death Cinematic Body & Light Rays
  if (s.endingAnim && s.endingAnim.type === 'boss_death') {
    const anim = s.endingAnim;
    const t = anim.elapsed;
    const drawSize = anim.bossIsMajor ? 128 : 92;

    if (t < 4.8) {
      const rayAlpha =
        t < 3.12
          ? Math.min(0.85, t / 2.2)
          : Math.max(0, 0.85 * (1 - (t - 3.12) / 1.5));
      const rayLen = t < 3.12 ? 95 + t * 58 : 260 + (t - 3.12) * 40;
      ctx.save();
      ctx.translate(anim.bossX, anim.bossY);
      ctx.rotate(t * (t < 3.12 ? 1.1 : 0.4));
      const rayCount = 12;
      for (let ri = 0; ri < rayCount; ri++) {
        const ang = (Math.PI * 2 * ri) / rayCount;
        const spread = ri % 2 === 0 ? 0.11 : 0.06;
        ctx.fillStyle =
          ri % 2 === 0
            ? `rgba(253, 224, 71, ${rayAlpha * 0.42})`
            : `rgba(251, 113, 133, ${rayAlpha * 0.28})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang - spread) * rayLen, Math.sin(ang - spread) * rayLen);
        ctx.lineTo(Math.cos(ang + spread) * rayLen, Math.sin(ang + spread) * rayLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (t < 3.5) {
      ctx.save();
      const jitterAmp = t < 2.85 ? 2.5 + t * 2.2 : 1.5;
      const jx = Math.sin(t * 92) * jitterAmp;
      const jy = Math.cos(t * 78) * jitterAmp;
      let scale = 1;
      let alpha = 1;
      if (t < 2.85) {
        scale = 1 + 0.16 * (t / 2.85) + Math.sin(t * 24) * 0.03;
      } else if (t < 3.12) {
        const p = (t - 2.85) / 0.27;
        scale = 1.16 * (1 - p * 0.64);
      } else {
        const p = (t - 3.12) / 0.38;
        scale = 0.42 + p * 1.4;
        alpha = Math.max(0, 1 - p);
      }

      ctx.translate(anim.bossX + jx, anim.bossY + jy);
      ctx.rotate(Math.sin(t * 19) * (t < 2.85 ? 0.12 : 0.35));
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;

      const strobe = Math.sin(t * 36) > 0.35 || t > 2.65;
      if (!drawSpriteWithFlash(ctx, bossSpriteKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, strobe ? 0.85 : 0)) {
        ctx.fillStyle = strobe ? '#fffbeb' : '#ef4444';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, anim.bossRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (t > 0.35 && t < 3.15) {
        const crackCount = Math.min(8, 2 + Math.floor(t * 2.4));
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2.6;
        for (let ci = 0; ci < crackCount; ci++) {
          const ca = ci * 0.85 + 0.3;
          const rMid = anim.bossRadius * 0.42;
          const rEnd = anim.bossRadius * 0.88;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ca + 0.18) * rMid, Math.sin(ca + 0.18) * rMid);
          ctx.lineTo(Math.cos(ca) * rEnd, Math.sin(ca) * rEnd);
          ctx.stroke();
        }
      }

      if (t >= 2.85 && t < 3.12) {
        const p = (t - 2.85) / 0.27;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 5 * (1 - p * 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, anim.bossRadius * (1.7 - p * 1.45), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Boss-Phase Villager Abduction & Post-Boss Rescue Sequence (Rounded Q-Style Wooden Cage)
  // 与 H5 一致：作为深度单位按 Y 排序绘制，避免怪物无条件盖住被困村民/牢笼
  function drawBossVillagerSequence() {
    if (!s.bossVillager) return;
    const bv = s.bossVillager;
    const woodenCageSprite = getSprite('wooden_trap_cage') || getSprite('rescue_cage');
    ctx.save();

    if (bv.phase === 'running') {
      const isMoving = (bv.moveSpeed || 0) > 8;
      const hop = isMoving
        ? -Math.abs(Math.sin(bv.stepPhase || 0)) * 7
        : -Math.abs(Math.sin(bv.age * 8)) * 2.5;
      const leanAngle = isMoving
        ? (bv.facingDir || 1) * 0.1 + Math.sin((bv.stepPhase || 0) * 2) * 0.05
        : Math.sin(bv.age * 14) * 0.04;
      const shadowScale = 1 - Math.min(0.24, Math.abs(hop) * 0.03);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(bv.x, bv.y + 21, 16 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(bv.x, bv.y + hop);
      ctx.rotate(leanAngle);
      ctx.scale(bv.facingDir || 1, 1);
      drawNpcIcon(ctx, bv.npcId, 0, 0, 44);
      ctx.restore();

      [-1, 1].forEach((dropSide) => {
        const dOff = (bv.age * 3 + (dropSide > 0 ? 0.5 : 0)) % 1;
        ctx.save();
        ctx.globalAlpha = 1 - dOff;
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bv.x + dropSide * (18 + dOff * 9), bv.y + hop - 14 - dOff * 8, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      const bx = bv.x - 4;
      const by = bv.y + hop - 38;
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(bx - 36, by - 13, 72, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 4, by + 11);
      ctx.lineTo(bx + 2, by + 17);
      ctx.lineTo(bx + 6, by + 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = `800 12px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('救命啊！', bx, by - 0.5);
    } else if (bv.phase === 'casting' || bv.phase === 'trapped') {
      const vx = bv.x;
      const vy = bv.y;
      const sp = bv.phase === 'casting' ? bv.spellProgress : 1;
      const fallP = bv.phase === 'trapped' ? 1 : Math.max(0, Math.min(1, sp));

      const shadowScale = bv.phase === 'trapped' ? 1 : 0.28 + fallP * 0.72;
      const shadowAlpha = bv.phase === 'trapped' ? 0.38 : 0.14 + fallP * 0.24;
      ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(vx, vy + 24, 34 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      (bv.groundRings || []).forEach((gr) => {
        const gAlpha = Math.max(0, gr.life / gr.maxLife);
        ctx.save();
        ctx.strokeStyle = `rgba(254, 243, 199, ${gAlpha * 0.85})`;
        ctx.lineWidth = 3.5 * gAlpha + 1;
        ctx.beginPath();
        ctx.ellipse(gr.x, gr.y, gr.r, gr.r * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      const bob =
        bv.phase === 'trapped'
          ? Math.sin(simNowMs * 0.0075) * 1.6
          : Math.sin(simNowMs * 0.025) * 2.5;
      drawNpcIcon(ctx, bv.npcId, vx, vy + 4 + bob, 40);

      const dropY = bv.phase === 'casting' ? -460 * Math.pow(1 - fallP, 2.15) : 0;
      let bounceY = 0;
      let scaleX = 1;
      let scaleY = 1;
      let tilt = 0;
      if (bv.phase === 'casting') {
        scaleX = 0.9 + fallP * 0.1;
        scaleY = 1.12 - fallP * 0.12;
        tilt = (1 - fallP) * -0.08;
      } else if (bv.phase === 'trapped' && (bv.slamProgress || 0) < 1) {
        const sl = bv.slamProgress || 0;
        if (sl < 0.34) {
          const sq = Math.sin((sl / 0.34) * Math.PI);
          scaleX = 1 + sq * 0.2;
          scaleY = 1 - sq * 0.18;
          bounceY = sq * 5;
        } else {
          const rb = Math.sin(((sl - 0.34) / 0.66) * Math.PI);
          scaleX = 1 - rb * 0.05;
          scaleY = 1 + rb * 0.05;
          bounceY = -rb * 8;
        }
      }

      const cageSize = 84;
      ctx.save();
      ctx.translate(vx, vy + dropY + bounceY);
      ctx.rotate(tilt);
      ctx.scale(scaleX, scaleY);
      ctx.globalAlpha = bv.phase === 'casting' ? Math.min(1, 0.72 + fallP * 0.28) : 1;
      if (woodenCageSprite) {
        ctx.drawImage(woodenCageSprite, -cageSize / 2, -cageSize / 2, cageSize, cageSize);
      } else {
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-29, -31, 58, 62, 19);
        ctx.stroke();
      }
      ctx.restore();

      const badgeY = vy - 52;
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(vx - 46, badgeY - 10, 92, 20, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = `800 10px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        bv.phase === 'casting' ? '小心头顶！' : '击退首领营救',
        vx,
        badgeY + 0.5
      );
    } else if (bv.phase === 'rescued') {
      const jumpY = -Math.abs(Math.sin(simNowMs * 0.012)) * 12;
      if (bv.shatterProgress < 1) {
        ctx.strokeStyle = `rgba(74, 222, 128, ${1 - bv.shatterProgress})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(bv.x, bv.y, 26 + bv.shatterProgress * 54, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(251, 191, 36, ${1 - bv.shatterProgress})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bv.x, bv.y, 16 + bv.shatterProgress * 42, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
      ctx.beginPath();
      ctx.ellipse(bv.x, bv.y + 22, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      drawNpcIcon(ctx, bv.npcId, bv.x, bv.y + jumpY, 46);

      const bx = bv.x - 6;
      const by = bv.y + jumpY - 40;
      ctx.fillStyle = '#ecfdf5';
      ctx.strokeStyle = '#065f46';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(bx - 52, by - 12, 104, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#047857';
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('太感谢你救了我！', bx, by + 0.5);
    }

    (bv.dustPuffs || []).forEach((dp) => {
      const alpha = Math.max(0, Math.min(1, dp.life / dp.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = dp.color;
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dp.x, dp.y, dp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }
  // End drawBossVillagerSequence

  // Q-Style Biome Defense Barricade
  {
    ctx.save();
    const barLeft = ROAD_LEFT - 14;
    const barW = ROAD_RIGHT - ROAD_LEFT + 28;
    const barY = BARRICADE_Y - 12;
    const hpRatio = Math.max(0, s.barricadeHp / Math.max(1, s.maxBarricadeHp));
    const isDamaged = hpRatio < 0.45;
    const mainFill =
      mapCfg.bossType === 'puffer'
        ? '#0e7490'
        : mapCfg.bossType === 'pharaoh'
          ? '#d97706'
          : '#b45309';
    const topHighlight =
      mapCfg.bossType === 'puffer'
        ? '#22d3ee'
        : mapCfg.bossType === 'pharaoh'
          ? '#fcd34d'
          : '#f59e0b';

    ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
    ctx.beginPath();
    ctx.roundRect(barLeft + 2, barY + 11, barW - 4, 16, 8);
    ctx.fill();

    ctx.fillStyle = mainFill;
    ctx.strokeStyle = '#3d2314';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(barLeft, barY + 3, barW, 18, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = topHighlight;
    ctx.globalAlpha = isDamaged ? 0.32 : 0.48;
    ctx.beginPath();
    ctx.roundRect(barLeft + 10, barY + 6, barW - 20, 5, 2.5);
    ctx.fill();
    ctx.globalAlpha = 1;

    const postCount = 5;
    for (let pi = 0; pi < postCount; pi++) {
      const px = barLeft + 10 + ((barW - 20) * pi) / (postCount - 1);
      ctx.fillStyle =
        mapCfg.bossType === 'puffer'
          ? '#155e75'
          : mapCfg.bossType === 'pharaoh'
            ? '#b45309'
            : '#92400e';
      ctx.strokeStyle = '#3d2314';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(px - 8, barY - 6, 16, 28, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = topHighlight;
      ctx.beginPath();
      ctx.arc(px, barY - 1, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Breached Barricade Hazard Glow during Player Death
  if (s.endingAnim && s.endingAnim.type === 'player_death') {
    const t = s.endingAnim.elapsed;
    const breachAlpha = 0.45 + Math.sin(t * 14) * 0.2;
    ctx.save();
    const grad = ctx.createLinearGradient(ROAD_LEFT, BARRICADE_Y - 12, ROAD_LEFT, BARRICADE_Y + 18);
    grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    grad.addColorStop(0.5, `rgba(239, 68, 68, ${breachAlpha})`);
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(ROAD_LEFT, BARRICADE_Y - 12, ROAD_RIGHT - ROAD_LEFT, 30);
    ctx.restore();
  }

  // Player Armored Chariot
  ctx.save();
  const playerAnim = s.endingAnim && s.endingAnim.type === 'player_death' ? s.endingAnim : null;
  const bossWinBounce =
    s.endingAnim && s.endingAnim.type === 'boss_death' && s.endingAnim.elapsed >= 3.5
      ? -Math.abs(Math.sin((s.endingAnim.elapsed - 3.5) * 6.5)) * 9
      : 0;
  const vShakeX = playerAnim && playerAnim.elapsed < 1.3 ? Math.sin(playerAnim.elapsed * 85) * 3.5 : 0;
  const vTilt =
    playerAnim && playerAnim.elapsed >= 1.15
      ? -0.14 * Math.min(1, (playerAnim.elapsed - 1.15) / 0.45)
      : playerAnim
        ? Math.sin(playerAnim.elapsed * 32) * 0.05
        : 0;
  const vDrop =
    playerAnim && playerAnim.elapsed >= 1.15
      ? 6 * Math.min(1, (playerAnim.elapsed - 1.15) / 0.45)
      : 0;

  ctx.translate(s.vehicleX + vShakeX, VEHICLE_Y + bossWinBounce + vDrop);
  if (vTilt !== 0) ctx.rotate(vTilt);

  if (s.endingAnim && s.endingAnim.type === 'boss_death' && s.endingAnim.elapsed >= 3.4) {
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 66, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 48, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!playerAnim || playerAnim.elapsed < 1.15) {
    const flicker = 0.8 + Math.sin(simNowMs * 0.035) * 0.22;
    const flameLen = 16 * flicker;
    [-8.5, 8.5].forEach((ex) => {
      ctx.fillStyle = playerAnim ? 'rgba(249, 115, 22, 0.72)' : 'rgba(34, 211, 238, 0.72)';
      ctx.beginPath();
      ctx.moveTo(ex - 4.5, 53);
      ctx.lineTo(ex, 53 + flameLen);
      ctx.lineTo(ex + 4.5, 53);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(ex - 2.2, 53);
      ctx.lineTo(ex, 53 + flameLen * 0.58);
      ctx.lineTo(ex + 2.2, 53);
      ctx.closePath();
      ctx.fill();
    });
  }

  if (s.muzzleFlash > 0 && !playerAnim) {
    [-8.5, 8.5].forEach((mx) => {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(mx, -70);
      ctx.lineTo(mx + 6, -52);
      ctx.lineTo(mx - 6, -52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(mx, -64);
      ctx.lineTo(mx + 3, -53);
      ctx.lineTo(mx - 3, -53);
      ctx.closePath();
      ctx.fill();
    });
  }

  const chariotDrawSize = 122;
  const isBurnedChariot = Boolean(playerAnim && playerAnim.elapsed >= 1.15);
  const chariotFlash = playerAnim && !isBurnedChariot && Math.sin(playerAnim.elapsed * 32) > 0.4 ? 0.55 : 0;
  if (!drawSpriteWithFlash(ctx, 'chariot_vehicle', -chariotDrawSize / 2, -chariotDrawSize / 2, chariotDrawSize, chariotDrawSize, chariotFlash, isBurnedChariot)) {
    ctx.fillStyle = isBurnedChariot ? '#475569' : '#94a3b8';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-36, -28, 72, 60, 12);
    ctx.fill();
    ctx.stroke();
  }

  const slots = [
    [-11.5, -7],
    [11.5, -7],
    [-11.5, 14],
    [11.5, 14],
  ];
  slots.forEach(([sx, sy], idx) => {
    const seatedHero = s.squad[idx];
    const seatedCfg = seatedHero ? HEROES[seatedHero] : undefined;
    const firedRecently =
      seatedHero !== undefined && simNowMs - (s.heroLastFire[seatedHero] || -999) < 150;
    const rarityBorder =
      seatedCfg && seatedCfg.rarity === 'mythic'
        ? '#fb7185'
        : seatedCfg && seatedCfg.rarity === 'rare'
          ? '#facc15'
          : seatedCfg && seatedCfg.rarity === 'epic'
            ? '#c084fc'
            : seatedCfg && seatedCfg.rarity === 'uncommon'
              ? '#38bdf8'
              : '#4ade80';

    ctx.save();
    ctx.translate(sx, sy);
    if (firedRecently && !playerAnim) {
      ctx.scale(1.1, 1.1);
    }

    if (seatedCfg && !isBurnedChariot) {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-10, -10, 20, 20, 5);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = firedRecently ? '#ffffff' : rarityBorder;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-8.8, -8.8, 17.6, 17.6, 4);
      ctx.stroke();

      const heroIcon = getHeroIcon(seatedHero);
      if (heroIcon) {
        ctx.drawImage(heroIcon, -8, -8, 16, 16);
      } else {
        ctx.fillStyle = seatedCfg.accentColor;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([2.5, 2]);
      ctx.beginPath();
      ctx.roundRect(-8.5, -8.5, 17, 17, 4);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  if (isBurnedChariot) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, -18, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-20, -16);
    ctx.lineTo(-4, -2);
    ctx.lineTo(14, -12);
    ctx.moveTo(-8, 12);
    ctx.lineTo(16, 20);
    ctx.stroke();
  }
  ctx.restore();

  // Particles
  for (let i = 0; i < s.particles.length; i++) {
    const p = s.particles[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Floaters
  for (let i = 0; i < s.floaters.length; i++) {
    const f = s.floaters[i];
    ctx.save();
    ctx.globalAlpha = Math.min(1, f.life * 2);
    drawOutlinedText(ctx, f.text, f.x, f.y, {
      font: `800 ${Math.round(15 * f.scale)}px ${FONT_STACK}`,
      fill: f.color,
      stroke: '#0f172a',
      lineWidth: 4,
    });
    ctx.restore();
  }

  // Ending Animation Overlay
  if (s.endingAnim) {
    const anim = s.endingAnim;

    if (anim.vignetteAlpha > 0) {
      ctx.save();
      const vGrad = ctx.createRadialGradient(
        WORLD_W / 2,
        anim.type === 'boss_death' ? anim.bossY : VEHICLE_Y,
        70,
        WORLD_W / 2,
        WORLD_H / 2,
        460
      );
      vGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vGrad.addColorStop(
        1,
        anim.type === 'boss_death'
          ? `rgba(15, 23, 42, ${anim.vignetteAlpha})`
          : `rgba(45, 8, 16, ${anim.vignetteAlpha})`
      );
      ctx.fillStyle = vGrad;
      ctx.fillRect(-offsetX / scale, -offsetY / scale, W / scale, H / scale);
      ctx.restore();
    }

    for (let i = 0; i < anim.shockwaves.length; i++) {
      const sw = anim.shockwaves[i];
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth * (0.4 + alpha * 0.6);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < anim.debris.length; i++) {
      const d = anim.debris[i];
      const alpha = Math.min(1, (d.life / d.maxLife) * 2.2);
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.globalAlpha = alpha;
      if (d.shape === 'coin') {
        const spinScale = Math.max(0.25, Math.abs(Math.cos(d.rot)));
        ctx.scale(spinScale, 1);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, d.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-d.size * 0.25, -d.size * 0.25, d.size * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.shape === 'wheel') {
        ctx.rotate(d.rot);
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-6, -9, 12, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.shape === 'star') {
        ctx.rotate(d.rot);
        ctx.fillStyle = d.color;
        ctx.strokeStyle = d.stroke;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let si = 0; si < 8; si++) {
          const r = si % 2 === 0 ? d.size * 1.25 : d.size * 0.48;
          const sa = (Math.PI * si) / 4;
          if (si === 0) ctx.moveTo(Math.cos(sa) * r, Math.sin(sa) * r);
          else ctx.lineTo(Math.cos(sa) * r, Math.sin(sa) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (d.shape === 'bolt') {
        ctx.rotate(d.rot);
        ctx.fillStyle = d.color;
        ctx.strokeStyle = d.stroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-d.size * 0.7, -d.size * 0.4, d.size * 1.4, d.size * 0.8, 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.rotate(d.rot);
        ctx.fillStyle = d.color;
        ctx.strokeStyle = d.stroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-d.size, -d.size * 0.5);
        ctx.lineTo(d.size * 0.9, -d.size * 0.3);
        ctx.lineTo(d.size * 0.3, d.size * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    for (let i = 0; i < anim.ejectedHeroes.length; i++) {
      const eh = anim.ejectedHeroes[i];
      const cfg = HEROES[eh.heroId];
      ctx.save();
      ctx.translate(eh.x, eh.y);
      ctx.rotate(eh.rot);
      if (eh.age >= 0.32) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-12, -20);
        ctx.lineTo(-4, -4);
        ctx.moveTo(12, -20);
        ctx.lineTo(4, -4);
        ctx.moveTo(0, -22);
        ctx.lineTo(0, -5);
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -20, 14, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, -20, 7, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }
      const ehIcon = getHeroIcon(eh.heroId);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#0b0d14';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (ehIcon) {
        ctx.drawImage(ehIcon, -9.5, -9.5, 19, 19);
      } else {
        ctx.fillStyle = (cfg && cfg.accentColor) || '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (anim.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = anim.flashAlpha;
      ctx.fillStyle = anim.flashColor;
      ctx.fillRect(-offsetX / scale, -offsetY / scale, W / scale, H / scale);
      ctx.restore();
    }

    const t = anim.elapsed;
    if (anim.type === 'boss_death') {
      let label = '';
      let bannerColor = '#fde047';
      let bannerScale = 1;
      let bannerAlpha = 1;
      if (t >= 0.12 && t < 2.2) {
        label = '首领击破！';
        const p = Math.min(1, (t - 0.12) / 0.25);
        bannerScale = p < 1 ? 0.6 + Math.sin(p * Math.PI * 0.7) * 0.52 : 1;
        if (t > 1.8) bannerAlpha = Math.max(0, 1 - (t - 1.8) / 0.4);
      } else if (t >= 3.35 && t < 4.75) {
        label = '防线大捷 · 胜利！';
        bannerColor = '#4ade80';
        const p = Math.min(1, (t - 3.35) / 0.28);
        bannerScale = p < 1 ? 0.5 + Math.sin(p * Math.PI * 0.72) * 0.62 : 1;
        if (t > 4.45) bannerAlpha = Math.max(0, 1 - (t - 4.45) / 0.3);
      }
      if (label) {
        ctx.save();
        ctx.translate(WORLD_W / 2, 345);
        ctx.scale(bannerScale, bannerScale);
        ctx.globalAlpha = bannerAlpha;
        drawOutlinedText(ctx, label, 0, 0, {
          font: `800 28px ${FONT_STACK}`,
          fill: bannerColor,
          stroke: '#0b0d14',
          lineWidth: 7,
        });
        ctx.restore();
      }
    } else {
      let label = '';
      let bannerAlpha = 1;
      if (t >= 0.15 && t < 1.25) {
        label = '⚠ 防线被攻破！';
        bannerAlpha = 0.7 + Math.sin(t * 18) * 0.3;
      } else if (t >= 1.55 && t < 2.95) {
        label = '战车损毁 · 紧急撤离';
        bannerAlpha = Math.min(1, (t - 1.55) / 0.3) * (t > 2.65 ? (2.95 - t) / 0.3 : 1);
      }
      if (label) {
        ctx.save();
        ctx.translate(WORLD_W / 2, 370);
        ctx.globalAlpha = Math.max(0, bannerAlpha);
        drawOutlinedText(ctx, label, 0, 0, {
          font: `800 24px ${FONT_STACK}`,
          fill: '#fda4af',
          stroke: '#0b0d14',
          lineWidth: 7,
        });
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

function renderBattleHud(arena, ctx, W, H, safeTop, safeBottom, hits) {
  hits.clear();

  const topY = Math.max(12, safeTop);
  const botBase = H - Math.max(12, safeBottom);
  const { stage, mapCfg } = arena;

  // Top-Left Pause button
  ctx.save();
  ctx.fillStyle = 'rgba(51, 65, 85, 0.92)';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(12, topY, 44, 44, 12);
  ctx.fill();
  ctx.stroke();
  drawVectorIcon(ctx, arena.paused ? 'play' : 'pause', 34, topY + 22, 20, '#ffffff', 2.2);
  ctx.restore();
  hits.add(12, topY, 44, 44, () => {
    soundFX.playClick();
    arena.togglePause();
  });

  // Top-Center Stage + Coins（与 H5 一致，不额外展示 Boss 血量）
  {
    const stageStr = `第${stage.globalStage}关${stage.isMajorBoss ? ' · 大Boss' : ''}`;
    const coinStr = String(arena.coinsEarned);
    // H5 顶部胶囊按内容自适应（px-3.5 / gap-3）；按文本宽度测量，保留安全上限避免与左右按钮/胶囊重叠
    ctx.font = `800 12px ${FONT_STACK}`;
    const stageTextW = ctx.measureText(stageStr).width;
    ctx.font = `800 12px ${FONT_NUM}`;
    const coinTextW = ctx.measureText(coinStr).width;
    const overdriveStr = arena.overdriveSec > 0 ? `狂暴${arena.overdriveSec}s` : '';
    const overdriveW = overdriveStr ? ctx.measureText(overdriveStr).width : 0;
    const contentW =
      14 + stageTextW + 12 + 16 + 4 + coinTextW + (overdriveStr ? 12 + overdriveW : 0) + 14;
    const pillW = Math.min(W - 130, Math.max(150, contentW));
    const pillH = 30;
    const pillX = (W - pillW) / 2;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pillX, topY + 4, pillW, pillH, 11);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#67e8f9';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const stageTextX = pillX + 14;
    ctx.fillText(stageStr, stageTextX, topY + 19);

    const coinIconCx = stageTextX + stageTextW + 12 + 8;
    drawResourceIcon(ctx, 'coin', coinIconCx, topY + 19, 16);
    ctx.font = `800 12px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'left';
    ctx.fillText(coinStr, coinIconCx + 12, topY + 19.5);

    if (overdriveStr) {
      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = '#fda4af';
      ctx.textAlign = 'left';
      ctx.fillText(overdriveStr, pillX + pillW - 14 - overdriveW, topY + 19.5);
    }
  }

  // Right HUD: Stats Button & Active Squad Icons
  {
    const rightX = W - 12;
    const tutUi = getTutorialUiFlags(arena.save && arena.save.tutorialStep);
    const stX = rightX - 48;
    const stY = topY + (safeTop > 40 ? 24 : 52);
    const stW = 48;
    const stH = 42;
    if (tutUi.showBattleStatsBtn) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(stX, stY, stW, stH, 11);
      ctx.fill();
      ctx.stroke();
      drawVectorIcon(ctx, 'chart', stX + stW / 2, stY + 14, 16, '#67e8f9', 2);
      ctx.font = `700 10px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText('统计', stX + stW / 2, stY + 32);
      hits.add(stX, stY, stW, stH, () => {
        soundFX.playClick();
        arena.showStats = !arena.showStats;
      });
    }

    const sqStartY = tutUi.showBattleStatsBtn ? stY + stH + 10 : stY;
    arena.activeSquad.forEach((heroId, i) => {
      const sy = sqStartY + i * 50;
      const sx = rightX - 44;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.82)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx, sy, 44, 44, 11);
      ctx.fill();
      ctx.stroke();
      drawHeroIcon(ctx, heroId, sx + 22, sy + 22, 32);
    });
  }

  // Bottom-Left Barricade Hearts & HP Bar
  {
    const hpW = 178;
    const hpH = 38;
    const hpX = 12;
    const hpY = botBase - hpH;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.7)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(hpX, hpY, hpW, hpH, 11);
    ctx.fill();
    ctx.stroke();

    const filledHearts = Math.ceil((arena.barricadeHp / Math.max(1, arena.maxBarricadeHp)) * 5);
    for (let i = 0; i < 5; i++) {
      const hCx = hpX + 16 + i * 18;
      const hCy = hpY + 13;
      drawVectorIcon(
        ctx,
        'heart',
        hCx,
        hCy,
        i < filledHearts ? 16 : 14,
        i < filledHearts ? '#f43f5e' : '#334155',
        2
      );
    }

    ctx.font = `800 11px ${FONT_NUM}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${arena.barricadeHp}/${arena.maxBarricadeHp}`, hpX + hpW - 10, hpY + 13);

    const ratio = Math.max(0, Math.min(1, arena.barricadeHp / Math.max(1, arena.maxBarricadeHp)));
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(hpX + 10, hpY + 25, hpW - 20, 6, 3);
    ctx.fill();
    if (ratio > 0) {
      ctx.fillStyle = makeLinearGradient(ctx, hpX + 10, hpY, hpX + hpW - 10, hpY, [
        [0, '#f43f5e'],
        [1, '#34d399'],
      ]);
      ctx.beginPath();
      ctx.roundRect(hpX + 10, hpY + 25, (hpW - 20) * ratio, 6, 3);
      ctx.fill();
    }
  }

  // Wave Banner Notice
  if (arena.bannerNotice && !arena.bossWarningActive) {
    const bw = Math.min(W - 36, Math.max(200, arena.bannerNotice.length * 14 + 36));
    const bh = 38;
    const bx = (W - bw) / 2;
    const by = topY + 98;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
    ctx.font = `800 14px ${FONT_STACK}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(arena.bannerNotice, W / 2, by + bh / 2);
  }

  // AI-Generated Artistic Boss Warning Banner + Danger Vignette
  if (arena.bossWarningActive && !arena.endResult) {
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.012);
    ctx.save();
    const vignette = ctx.createRadialGradient(
      W * 0.5,
      H * 0.45,
      Math.min(W, H) * 0.28,
      W * 0.5,
      H * 0.45,
      Math.max(W, H) * 0.72
    );
    vignette.addColorStop(0, 'rgba(220, 38, 38, 0)');
    vignette.addColorStop(1, `rgba(220, 38, 38, ${(0.24 + pulse * 0.24).toFixed(2)})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    const warnArt = getSprite('boss_warning_art') || getImage(GAME_IMAGES.bossWarningArt);
    if (warnArt) {
      const iw = warnArt.naturalWidth || warnArt.width || 640;
      const ih = warnArt.naturalHeight || warnArt.height || 360;
      const targetW = Math.min(330, W * 0.84) * (0.97 + pulse * 0.06);
      const targetH = targetW * (ih / Math.max(1, iw));
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(warnArt, (W - targetW) / 2, H * 0.21, targetW, targetH);
    }
    ctx.restore();
  }

  // Live Damage Stats Drawer
  if (arena.showStats) {
    const dw = 224;
    const rows = arena.damageStats || [];
    const dh = Math.max(90, 50 + rows.length * 36);
    const dx = W - 70 - dw;
    const dy = topY + 56;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(dx, dy, dw, dh, 14);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#67e8f9';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('实时伤害统计', dx + 12, dy + 18);

    ctx.font = `800 10px ${FONT_NUM}`;
    ctx.fillStyle = '#fcd34d';
    ctx.fillText(`${arena.liveDps.toLocaleString()}/s`, dx + 92, dy + 18);

    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText('关闭', dx + dw - 12, dy + 18);
    hits.add(dx + dw - 48, dy, 48, 32, () => {
      arena.showStats = false;
    });

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(dx + 12, dy + 32);
    ctx.lineTo(dx + dw - 12, dy + 32);
    ctx.stroke();

    const maxDmg = Math.max(1, ...rows.map((r) => r.damage));
    rows.forEach((st, idx) => {
      const ry = dy + 44 + idx * 34;
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText((HEROES[st.heroId] && HEROES[st.heroId].name) || st.heroId, dx + 12, ry);

      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = '#fcd34d';
      ctx.textAlign = 'right';
      ctx.fillText(`${st.damage.toLocaleString()} · ${(st.dps || 0).toLocaleString()}/s`, dx + dw - 12, ry);

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(dx + 12, ry + 9, dw - 24, 7, 3.5);
      ctx.fill();
      ctx.fillStyle = '#22d3ee';
      const fw = Math.round(((dw - 24) * st.damage) / maxDmg);
      if (fw > 0) {
        ctx.beginPath();
        ctx.roundRect(dx + 12, ry + 9, fw, 7, 3.5);
        ctx.fill();
      }
    });
  }

  // Pause Modal
  if (arena.paused && !arena.endResult) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const { mx, my, mw, mh } = computeModalBox(W, H, 312, 252, {
      minMarginX: 16,
      minTop: topY,
      maxBot: botBase,
    });
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 20px ${FONT_STACK}`;
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'center';
    ctx.fillText('战斗已暂停', W / 2, my + 32);

    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      `第 ${stage.globalStage} 关 · 进度 ${arena.progressPct}% · 防线耐久 ${arena.barricadeHp}/${arena.maxBarricadeHp}`,
      W / 2,
      my + 60,
      mw - 24
    );

    const btns = [
      { label: '继续战斗', icon: 'play', top: '#fbbf24', bot: '#f59e0b', text: '#020617', act: () => arena.togglePause() },
      { label: '重新开始', icon: 'rotateCcw', top: '#1e293b', bot: '#334155', text: '#ffffff', act: () => arena.initSimulation() },
      { label: '撤退返回主界面', icon: 'home', top: '#881337', bot: '#9f1239', text: '#ffe4e6', act: () => arena.onExitToLobby() },
    ];
    btns.forEach((b, idx) => {
      const by = my + 86 + idx * 50;
      draw3DButton(ctx, mx + 20, by, mw - 40, 40, {
        radius: 12,
        topColor: b.top,
        bottomColor: b.bot,
        borderColor: '#020617',
        borderWidth: 1.5,
        lipDepth: 0,
      });
      drawVectorIcon(ctx, b.icon, W / 2 - 52, by + 20, 16, b.text, 2.2);
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = b.text;
      ctx.textAlign = 'center';
      ctx.fillText(b.label, W / 2 + 8, by + 20.5);
      hits.add(mx + 20, by, mw - 40, 40, () => {
        soundFX.playClick();
        b.act();
      });
    });
  }

  // Victory / Defeat Settlement Modal
  if (arena.endResult) {
    const res = arena.endResult;
    if (arena._lastEndResult !== res) {
      arena._lastEndResult = res;
      arena.settlementScroll = { offset: 0, maxScroll: 0 };
    }
    if (!arena.settlementScroll) {
      arena.settlementScroll = { offset: 0, maxScroll: 0 };
    }

    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const stats = arena.damageStats || [];
    const shardEntries = res.victory && res.shardDrops ? Object.entries(res.shardDrops).filter(([, v]) => v > 0) : [];
    const shardRows = shardEntries.length > 0 ? Math.ceil(shardEntries.length / 4) : 0;
    const shardBoxH = shardEntries.length > 0 ? 44 + shardRows * 58 : 0;
    const rescueList = res.rescuedNpcs || [];
    const npcShardEntries = res.npcShardDrops ? Object.entries(res.npcShardDrops).filter(([, v]) => v > 0) : [];
    const npcBoxCount = rescueList.length + npcShardEntries.length;
    const npcBoxH = npcBoxCount > 0 ? 64 : 0;
    const desiredH = 274 + stats.length * 22 + (shardBoxH > 0 ? shardBoxH + 10 : 0) + (npcBoxH > 0 ? npcBoxH + 10 : 0);
    const { mx, my, mw, mh } = computeModalBox(W, H, 326, desiredH, {
      minMarginX: 14,
      minTop: topY,
      maxBot: botBase,
    });

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = res.victory ? '#fbbf24' : '#f43f5e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(res.victory ? '胜利结算' : '失败结算', W / 2, my + 24);

    ctx.font = `800 22px ${FONT_STACK}`;
    ctx.fillStyle = res.victory ? '#fcd34d' : '#fb7185';
    ctx.fillText(res.victory ? '防线守护成功！' : '防线被攻破了', W / 2, my + 50);

    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = '#cbd5e1';
    const subLines = wrapLines(
      ctx,
      `第 ${stage.globalStage} 关（${mapCfg.name}）· 进度 ${res.progressPct}% · 击退 ${res.kills} 怪`,
      mw - 32
    );
    ctx.fillText(subLines[0] || '', W / 2, my + 74);

    // Coins + Gems grid
    const rwY = my + 92;
    const rwW = (mw - 48) / 2;
    [
      { type: 'coin', val: `+${res.coinsEarned}`, col: '#fcd34d', x: mx + 20 },
      { type: 'gem', val: `+${res.gemsEarned}`, col: '#6ee7b7', x: mx + 20 + rwW + 8 },
    ].forEach((rw) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(rw.x, rwY, rwW, 42, 12);
      ctx.fill();
      drawResourceIcon(ctx, rw.type, rw.x + rwW / 2 - 22, rwY + 21, 22);
      ctx.font = `800 16px ${FONT_NUM}`;
      ctx.fillStyle = rw.col;
      ctx.textAlign = 'left';
      ctx.fillText(rw.val, rw.x + rwW / 2 - 4, rwY + 21.5);
    });

    const btnY = my + mh - 56;
    const scrollY = rwY + 50;
    const scrollH = Math.max(60, btnY - 10 - scrollY);
    const totalMiddleH =
      18 +
      stats.length * 21 +
      (shardBoxH > 0 ? 4 + shardBoxH + 10 : 0) +
      (npcBoxH > 0 ? npcBoxH + 8 : 0);
    const scrollOff = totalMiddleH > scrollH ? arena.settlementScroll.offset : 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(mx + 10, scrollY, mw - 20, scrollH);
    ctx.clip();

    // Weapon Damage Breakdown
    let curY = scrollY + 8 - scrollOff;
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText('武器输出贡献', mx + 20, curY);
    curY += 18;
    stats.forEach((st) => {
      ctx.font = `600 12px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText((HEROES[st.heroId] && HEROES[st.heroId].name) || st.heroId, mx + 20, curY);
      ctx.font = `700 12px ${FONT_NUM}`;
      ctx.fillStyle = '#67e8f9';
      ctx.textAlign = 'right';
      ctx.fillText(`${st.damage} 伤害`, mx + mw - 20, curY);
      curY += 21;
    });

    // Shard Drops
    if (shardEntries.length > 0) {
      curY += 4;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mx + 18, curY, mw - 36, shardBoxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#fcd34d';
      ctx.textAlign = 'left';
      ctx.fillText('掉落武器碎片', mx + 28, curY + 18);

      shardEntries.forEach(([id, amt], idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const sx = mx + 28 + col * 62;
        const sy = curY + 32 + row * 58;
        const hero = HEROES[id];
        const [topC, midC, botC] = getRarityColors((hero && hero.rarity) || 'common', true);
        draw3DButton(ctx, sx, sy, 52, 52, {
          radius: 12,
          topColor: topC,
          midColor: midC,
          bottomColor: botC,
          borderColor: '#0b0d14',
          borderWidth: 2,
          lipColor: '#0b0d14',
          lipDepth: 2,
        });
        drawHeroIcon(ctx, id, sx + 26, sy + 26, 36);
        drawShardIcon(ctx, sx + 10, sy + 10, 13);
        drawOutlinedText(ctx, `×${amt}`, sx + 47, sy + 43, {
          font: `800 11px ${FONT_NUM}`,
          fill: '#ffffff',
          stroke: '#0b0d14',
          lineWidth: 3,
          align: 'right',
        });
      });
      curY += shardBoxH + 10;
    }

    // Rescued NPCs & NPC Shards
    if (npcBoxCount > 0) {
      ctx.fillStyle = 'rgba(6, 78, 59, 0.45)';
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.48)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mx + 18, curY, mw - 36, npcBoxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#6ee7b7';
      ctx.textAlign = 'left';
      ctx.fillText('战场营救 NPC 与碎片', mx + 28, curY + 16);

      let nx = mx + 26;
      rescueList.forEach((npcId) => {
        if (nx + 90 > mx + mw - 20) return;
        const npc = NPCS[npcId];
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(nx, curY + 26, 86, 30, 8);
        ctx.fill();
        ctx.stroke();
        drawNpcIcon(ctx, npcId, nx + 16, curY + 41, 24);
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.fillStyle = '#6ee7b7';
        ctx.textAlign = 'left';
        ctx.fillText((npc && npc.name) || npcId, nx + 32, curY + 35);
        ctx.fillStyle = '#fcd34d';
        ctx.fillText('新解救', nx + 32, curY + 48);
        nx += 92;
      });
      npcShardEntries.forEach(([npcId, amt]) => {
        if (nx + 90 > mx + mw - 20) return;
        const npc = NPCS[npcId];
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(nx, curY + 26, 86, 30, 8);
        ctx.fill();
        ctx.stroke();
        drawNpcIcon(ctx, npcId, nx + 16, curY + 41, 24);
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText((npc && npc.name) || npcId, nx + 32, curY + 35);
        ctx.fillStyle = '#67e8f9';
        ctx.fillText(`碎片 ×${amt}`, nx + 32, curY + 48);
        nx += 92;
      });
    }

    ctx.restore();
    if (totalMiddleH > scrollH) {
      hits.addScroll(mx + 10, scrollY, mw - 20, scrollH, arena.settlementScroll, totalMiddleH - scrollH);
    }

    // Bottom Action Buttons (single tutorial/escort story CTA or standard Next/Exit buttons)
    const tutStep = (arena.save && arena.save.tutorialStep) || 'DONE';
    const isTutPost1 = tutStep === 'POST_1_RESCUE_COMIC' || (tutStep === 'STAGE_1' && res.victory);
    const isTutPost2 = tutStep === 'HOMELAND_2' || (tutStep === 'STAGE_2' && res.victory);
    const isTutPost3Loss =
      tutStep === 'HOMELAND_3_ENCOURAGE' || (tutStep === 'STAGE_3_LOSS' && !res.victory);
    const hasEscort =
      (res.rescuedNpcs && res.rescuedNpcs.length > 0) ||
      (arena.save &&
        arena.save.pendingNpcWelcomes &&
        arena.save.pendingNpcWelcomes.length > 0) ||
      (arena.save &&
        arena.save.pendingFeatureUnlocks &&
        arena.save.pendingFeatureUnlocks.length > 0);

    if (isTutPost1 || isTutPost2 || isTutPost3Loss || hasEscort) {
      const fullW = mw - 40;
      const singleLabel = isTutPost1
        ? '继续剧情漫画'
        : isTutPost2
          ? '回到家园小镇'
          : isTutPost3Loss
            ? '回镇重整防线'
            : '护送新伙伴回镇';
      const useGreen = isTutPost2 || (!isTutPost1 && !isTutPost3Loss && hasEscort);
      draw3DButton(ctx, mx + 20, btnY, fullW, 40, {
        radius: 12,
        topColor: useGreen ? '#4ade80' : '#fbbf24',
        bottomColor: useGreen ? '#16a34a' : isTutPost3Loss ? '#ea580c' : '#f59e0b',
        borderColor: '#020617',
        borderWidth: 1.5,
        lipDepth: 0,
      });
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = useGreen ? '#ffffff' : '#020617';
      ctx.textAlign = 'center';
      ctx.fillText(singleLabel, mx + 20 + fullW / 2, btnY + 20.5);
      hits.add(mx + 20, btnY, fullW, 40, () => {
        soundFX.playClick();
        arena.onExitToLobby();
      });
    } else {
      const btnW = (mw - 48) / 2;
      const isNext = res.victory && arena.mode === 'normal' && stage.globalStage < 30;
      draw3DButton(ctx, mx + 20, btnY, btnW, 40, {
        radius: 12,
        topColor: '#fbbf24',
        bottomColor: '#f59e0b',
        borderColor: '#020617',
        borderWidth: 1.5,
        lipDepth: 0,
      });
      ctx.font = `800 14px ${FONT_STACK}`;
      ctx.fillStyle = '#020617';
      ctx.textAlign = 'center';
      ctx.fillText(isNext ? '下一关' : '再来一局', mx + 20 + btnW / 2, btnY + 20.5);
      hits.add(mx + 20, btnY, btnW, 40, () => {
        soundFX.playClick();
        if (isNext) arena.onNextStage(stage.globalStage + 1);
        else arena.initSimulation();
      });

      draw3DButton(ctx, mx + 20 + btnW + 8, btnY, btnW, 40, {
        radius: 12,
        topColor: '#334155',
        bottomColor: '#475569',
        borderColor: '#020617',
        borderWidth: 1.5,
        lipDepth: 0,
      });
      ctx.font = `700 14px ${FONT_STACK}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText('返回主界面', mx + 20 + btnW + 8 + btnW / 2, btnY + 20.5);
      hits.add(mx + 20 + btnW + 8, btnY, btnW, 40, () => {
        soundFX.playClick();
        arena.onExitToLobby();
      });
    }
  }
}

module.exports = {
  getBattleTransform,
  renderBattleWorld,
  renderBattleHud,
};
