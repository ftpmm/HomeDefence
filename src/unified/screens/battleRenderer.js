import { BATTLE_STAMINA_COST, GAME_IMAGES, HEROES, HERO_CLASSES, MATERIAL_TIERS, MINE_BOSS_CORES, MINE_STAMINA_COST, NPCS, getHeroDefaultWeapon, getTutorialUiFlags } from "../data/gameData";
import { soundFX } from "../utils/sound";
import { getDarkSprite, getFlashSprite, getHeroClassAvatarImage, getHeroIcon, getImage, getSprite } from "../utils/spriteLoader";
import { FONT_NUM, FONT_STACK, draw3DButton, drawBossCoreIcon, drawCoverImage, drawNpcIcon, drawMaterialIcon, drawOutlinedText, drawResourceIcon, drawShardIcon, drawVectorIcon, drawTutorialGuideArrow, getRarityColors, makeLinearGradient, wrapLines, computeModalBox } from "../utils/canvasUi";
import { BARRICADE_Y, ROAD_LEFT, ROAD_RIGHT, VEHICLE_Y, WORLD_H, WORLD_W } from "./battleWeapons";
import {
  drawBossWaterCollar,
  drawOceanOrb,
  drawOceanSplash,
  drawOceanTidalWave,
  drawOceanVortexBubbles,
  drawOceanVortexPool,
} from "../utils/oceanBossVfx";

const HERO_DRAW_SIZE = 69;

function getBiomeMobSpriteKey(bossType, species) {
  if (species === 'fire_lizard') return 'desert_fire_lizard';
  if (species === 'desert_hedgehog') return 'desert_hedgehog';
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
  // Small overscan keeps the edges covered while the whole scene shakes.
  drawW *= 1.03;
  drawH *= 1.03;
  ctx.drawImage(img, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
}

function renderBattleWorld(ctx, s, mapCfg, simNowMs, W, H) {
  // Uniform (aspect-preserving) cover so monsters/chests/hero never stretch
  const { scale, offsetX, offsetY } = getBattleTransform(W, H);

  // Shake the entire scene (background + objects) with one shared offset.
  ctx.save();
  if (s.screenShake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * s.screenShake * scale,
      (Math.random() - 0.5) * s.screenShake * scale
    );
  }

  // H5 parity: cover + horizontal scale-x (1.68 / 1.36 / 1.24)
  const bgImg = getImage(mapCfg.battleBg);
  if (bgImg) {
    const stretchX =
      mapCfg.bossType === 'stone_guardian'
        ? 1.36
        : mapCfg.bossType === 'bee'
          ? 1.68
          : mapCfg.bossType === 'pharaoh'
            ? 1.36
            : 1.24;
    drawBattleBackground(ctx, bgImg, W, H, stretchX);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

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
    const isBeetle = e.bossArchetype === 'beetle';
    const bossReturning = isBoss && !isBeetle && (e.bossState || 'patrol') === 'returning';
    // 深度排序按精灵脚底中心（越靠下越在前）。Boss 精灵比碰撞半径大得多，
    // 底部偏移必须用实际绘制尺寸，否则大 Boss 会被误排到牢笼等小单位后面。
    const drawSize = e.kind === 'boss' ? 124 : isBeetle ? 108 : 90;
    const footOffset = isBoss ? drawSize / 2 : e.radius * 0.45;
    const sortY = bossReturning ? 9999 : e.y + footOffset;
    depthItems.push({ kind: 'enemy', sortY, id: e.id, enemy: e });
  }
  if (s.bossVillager) {
    const bv = s.bossVillager;
    // 牢笼脚底中心 = 图片底部（cageSize=74 → 半高 37），而非笼子中心附近。
    // 施法坠落阶段叠加 dropY，让高空中的牢笼排到地面单位之后。
    let cageFootY = bv.y + 37;
    if (bv.phase === 'casting') {
      const fallP = Math.max(0, Math.min(1, bv.spellProgress || 0));
      cageFootY += -460 * Math.pow(1 - fallP, 2.15);
    }
    depthItems.push({ kind: 'villager', sortY: cageFootY, id: -1 });
  }
  if (s.traps && s.traps.length > 0) {
    for (let i = 0; i < s.traps.length; i++) {
      const tr = s.traps[i];
      if (
        tr.kind === 'desert_fire_brazier' ||
        tr.kind === 'forest_venom_pod' ||
        tr.kind === 'ocean_depth_mine' ||
        tr.kind === 'tomb_solar_cannon'
      ) {
        const footOffset =
          tr.kind === 'desert_fire_brazier'
            ? 30
            : tr.kind === 'tomb_solar_cannon'
              ? 31
              : tr.kind === 'forest_venom_pod'
                ? 24
                : 28;
        depthItems.push({ kind: 'trap', sortY: tr.y + footOffset, id: tr.id, trap: tr });
      }
    }
  }
  depthItems.sort((a, b) => a.sortY - b.sortY || a.id - b.id);

  // Pass -0.5: Ocean Boss ground-hugging rounded cartoon whirlpool pools (under boss & mobs)
  if (s.oceanVfx && s.oceanVfx.length > 0) {
    for (let vi = 0; vi < s.oceanVfx.length; vi++) {
      const vf = s.oceanVfx[vi];
      if (vf.kind !== 'vortex') continue;
      drawOceanVortexPool(ctx, vf, simNowMs);
    }
  }

  // Pass 0: Chapter 2-6 Hazards (Map 2 heal_bubble + Maps 3-6 illustrated damage hazards)
  if (s.traps && s.traps.length > 0) {
    for (let ti = 0; ti < s.traps.length; ti++) {
      const tr = s.traps[ti];
      const t = simNowMs * 0.001;
      const pulse = 0.5 + 0.5 * Math.sin(simNowMs * 0.012 + tr.id);
      ctx.save();

      if (tr.kind === 'forest_briar_wheel') {
        const sprite = getSprite('forest_briar_wheel');
        const isEntering = tr.phase === 'entering';
        // Draw crisp top-to-bottom rolling path telegraph while entering from top
        if (isEntering) {
          const destY = tr.targetY || VEHICLE_Y - 46;
          ctx.save();
          ctx.strokeStyle = `rgba(251, 113, 133, ${(0.42 + pulse * 0.35).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = -(simNowMs * 0.14);
          ctx.beginPath();
          ctx.moveTo(tr.x, tr.y + 12);
          ctx.lineTo(tr.x, destY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = `rgba(244, 63, 94, ${(0.18 + pulse * 0.14).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(tr.x, destY + 18, 30, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.translate(tr.x, tr.y);
        // Grounded contact shadow on cobblestone road
        ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, 25, 28, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        // Subtle directional sweep warning chevron ahead of rolling wheel
        const dir = tr.vx >= 0 ? 1 : -1;
        ctx.strokeStyle = `rgba(251, 113, 133, ${(0.35 + pulse * 0.35).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (isEntering) {
          ctx.moveTo(-8, 30);
          ctx.lineTo(0, 40);
          ctx.lineTo(8, 30);
        } else {
          ctx.moveTo(dir * 28, -8);
          ctx.lineTo(dir * 38, 0);
          ctx.lineTo(dir * 28, 8);
        }
        ctx.stroke();

        // Spinning illustrated briar wheel sprite
        const bounce = isEntering ? 0 : Math.abs(Math.sin(t * 10 + tr.id)) * -3;
        ctx.translate(0, bounce);
        ctx.rotate(tr.rotAngle || simNowMs * 0.008);
        if (sprite) {
          ctx.drawImage(sprite, -38, -38, 76, 76);
        }
        ctx.restore();
        drawOutlinedText(ctx, isEntering ? '滚轮来袭!' : '闪避滚轮', tr.x, tr.y - 44, {
          font: `800 10px ${FONT_STACK}`,
          fill: isEntering ? '#fef08a' : '#fda4af',
          stroke: '#0f172a',
          lineWidth: 3.2,
        });
      } else if (tr.kind === 'tomb_solar_cannon') {
        const beamHalfW = 44;

        // Ground-layer solar beam warning corridor or active lethal crimson-gold beam down locked lane
        if (tr.phase === 'warn') {
          const chargeP = Math.max(0, Math.min(1, 1 - tr.timer / Math.max(0.1, tr.maxTimer || 2.85)));
          const warnAlpha = 0.14 + chargeP * 0.22 + pulse * 0.08;
          ctx.fillStyle = `rgba(244, 63, 94, ${warnAlpha.toFixed(2)})`;
          ctx.fillRect(tr.x - beamHalfW, tr.y + 18, beamHalfW * 2, BARRICADE_Y - tr.y);
          ctx.strokeStyle = `rgba(251, 191, 36, ${(0.55 + chargeP * 0.4).toFixed(2)})`;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([10, 7]);
          ctx.lineDashOffset = -(simNowMs * 0.08);
          ctx.strokeRect(tr.x - beamHalfW, tr.y + 18, beamHalfW * 2, BARRICADE_Y - tr.y);
          ctx.setLineDash([]);

          // Inner narrowing focus line showing imminent shot
          ctx.fillStyle = `rgba(254, 240, 138, ${(0.25 + chargeP * 0.55).toFixed(2)})`;
          const coreW = 2 + chargeP * 10;
          ctx.fillRect(tr.x - coreW / 2, tr.y + 18, coreW, BARRICADE_Y - tr.y);
        } else {
          const bGrad = ctx.createLinearGradient(tr.x - beamHalfW, 0, tr.x + beamHalfW, 0);
          bGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
          bGrad.addColorStop(0.28, 'rgba(244, 63, 94, 0.85)');
          bGrad.addColorStop(0.5, 'rgba(254, 249, 195, 0.98)');
          bGrad.addColorStop(0.72, 'rgba(244, 63, 94, 0.85)');
          bGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
          ctx.fillStyle = bGrad;
          ctx.fillRect(tr.x - beamHalfW, tr.y + 18, beamHalfW * 2, BARRICADE_Y - tr.y + 34);
        }
      } else if (tr.kind === 'heal_bubble') {
        ctx.translate(tr.x, tr.y);
        const hpRatioNow = Math.max(0, Math.min(1, tr.hp / Math.max(1, tr.maxHp)));
        const isCracked = hpRatioNow <= 0.5;
        const bob = Math.sin(t * 3.8 + tr.id) * 4.2;
        const shakeX = isCracked ? Math.sin(t * 38 + tr.id) * (1.8 * (1 - hpRatioNow)) : 0;
        const shakeY = isCracked ? Math.cos(t * 31 + tr.id) * (1.2 * (1 - hpRatioNow)) : 0;

        // 1. Lush healing energy tether ribbon connecting bubble to Siren boss
        const bossTarget = s.enemies.find((en) => en.kind === 'boss' || en.kind === 'miniboss');
        if (bossTarget) {
          const tx = bossTarget.x - tr.x;
          const ty = bossTarget.y - tr.y;
          const dist = Math.hypot(tx, ty) || 1;
          const nx = -ty / dist;
          const ny = tx / dist;
          const wave = Math.sin(t * 4.5 + tr.id) * 14;
          const cpx = tx * 0.5 + nx * wave;
          const cpy = ty * 0.5 + ny * wave;

          ctx.save();
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.28)';
          ctx.lineWidth = 13;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, bob);
          ctx.quadraticCurveTo(cpx, cpy, tx, ty);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(153, 246, 228, 0.72)';
          ctx.lineWidth = 4.2;
          ctx.setLineDash([12, 8]);
          ctx.lineDashOffset = -(simNowMs * 0.065);
          ctx.beginPath();
          ctx.moveTo(0, bob);
          ctx.quadraticCurveTo(cpx, cpy, tx, ty);
          ctx.stroke();
          ctx.setLineDash([]);

          for (let oi = 0; oi < 3; oi++) {
            const u = (t * 0.72 + oi / 3) % 1;
            const inv = 1 - u;
            const ox = inv * inv * 0 + 2 * inv * u * cpx + u * u * tx;
            const oy = inv * inv * bob + 2 * inv * u * cpy + u * u * ty;
            const orbGlow = ctx.createRadialGradient(ox, oy, 0, ox, oy, 10);
            orbGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            orbGlow.addColorStop(0.45, 'rgba(94, 234, 212, 0.75)');
            orbGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
            ctx.fillStyle = orbGlow;
            ctx.beginPath();
            ctx.arc(ox, oy, 10, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.translate(shakeX, bob + shakeY);

        const auraR = 52 + Math.sin(t * 4.2 + tr.id) * 6;
        const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, auraR);
        aura.addColorStop(0, isCracked ? 'rgba(110, 231, 183, 0.56)' : 'rgba(94, 234, 212, 0.48)');
        aura.addColorStop(0.55, isCracked ? 'rgba(216, 180, 254, 0.28)' : 'rgba(56, 189, 248, 0.22)');
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate(-0.34 + Math.sin(t * 1.1 + tr.id) * 0.08);
        ctx.strokeStyle = 'rgba(153, 246, 228, 0.46)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 44, 15, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const bubbleKey = isCracked ? 'siren_heal_bubble_cracked' : 'siren_heal_bubble';
        const bubbleImg = getSprite(bubbleKey) || getSprite('siren_heal_bubble');
        const hitScale = tr.hitFlash > 0 ? 1.1 : 1;
        const sqX = (1 + Math.sin(t * 4.8 + tr.id) * 0.038) * hitScale;
        const sqY = (1 - Math.sin(t * 4.8 + tr.id) * 0.038) * hitScale;
        const drawSz = 78;

        if (bubbleImg) {
          ctx.save();
          ctx.scale(sqX, sqY);
          ctx.shadowColor = isCracked ? 'rgba(110, 231, 183, 0.72)' : 'rgba(56, 189, 248, 0.55)';
          ctx.shadowBlur = 14;
          ctx.drawImage(bubbleImg, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
          if (tr.hitFlash > 0) {
            const flashImg = getFlashSprite(bubbleKey);
            if (flashImg) {
              ctx.globalAlpha = Math.min(0.85, tr.hitFlash * 0.85);
              ctx.drawImage(flashImg, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
            }
          }
          ctx.restore();
        } else {
          ctx.fillStyle = tr.hitFlash > 0 ? '#ffffff' : 'rgba(52, 211, 153, 0.78)';
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.rotate(-0.34 + Math.sin(t * 1.1 + tr.id) * 0.08);
        ctx.strokeStyle = isCracked ? 'rgba(254, 240, 138, 0.65)' : 'rgba(204, 251, 241, 0.75)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 44, 15, 0, 0, Math.PI);
        ctx.stroke();

        for (let pi = 0; pi < 4; pi++) {
          const ang = t * (isCracked ? 3.2 : 2.1) + (pi * Math.PI) / 2 + tr.id;
          const px = Math.cos(ang) * 44;
          const py = Math.sin(ang) * 15;
          const front = Math.sin(ang) >= 0;
          const pr = front ? 4.2 : 2.8;
          ctx.globalAlpha = front ? 0.96 : 0.45;
          ctx.fillStyle = pi % 2 === 0 ? '#ecfeff' : '#fde68a';
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        for (let si = 0; si < 3; si++) {
          const spPhase = (t * 2.2 + si * 2.1 + tr.id) % (Math.PI * 2);
          const alpha = Math.max(0, Math.sin(spPhase));
          if (alpha < 0.08) continue;
          const sAng = si * 2.1 + 0.45;
          const sr = 34 + (si % 2) * 8;
          const sx = Math.cos(sAng) * sr;
          const sy = Math.sin(sAng) * sr - 4;
          const sSz = 3.5 + alpha * 5;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.globalAlpha = alpha * 0.95;
          ctx.fillStyle = si === 1 ? '#fef08a' : '#e0f2fe';
          ctx.beginPath();
          ctx.moveTo(0, -sSz);
          ctx.quadraticCurveTo(0, 0, sSz, 0);
          ctx.quadraticCurveTo(0, 0, 0, sSz);
          ctx.quadraticCurveTo(0, 0, -sSz, 0);
          ctx.quadraticCurveTo(0, 0, 0, -sSz);
          ctx.fill();
          ctx.restore();
        }

        const bw = 54;
        const bh = 8;
        const by = 33;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        ctx.roundRect(-bw / 2, by, bw, bh, 4);
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        if (hpRatioNow > 0) {
          const fillW = Math.max(4, (bw - 2.4) * hpRatioNow);
          const hGrad = ctx.createLinearGradient(-bw / 2, by, bw / 2, by);
          if (hpRatioNow <= 0.5) {
            hGrad.addColorStop(0, '#facc15');
            hGrad.addColorStop(1, '#fb7185');
          } else {
            hGrad.addColorStop(0, '#2dd4bf');
            hGrad.addColorStop(1, '#4ade80');
          }
          ctx.fillStyle = hGrad;
          ctx.beginPath();
          ctx.roundRect(-bw / 2 + 1.2, by + 1.2, fillW, bh - 2.4, 3);
          ctx.fill();
        }
        drawOutlinedText(ctx, '击破眩晕5秒', 0, -45, {
          font: `900 11px ${FONT_STACK}`,
          fill: '#fef08a',
          stroke: '#1e1b4b',
          lineWidth: 3.4,
        });
      }
      ctx.restore();
    }
  }

  // Pass 1: Shadows, Halos & Telegraphs
  for (let idx = 0; idx < depthItems.length; idx++) {
    const item = depthItems[idx];
    if (item.kind === 'villager' || item.kind === 'trap') continue;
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
      const isBeetle = e.bossArchetype === 'beetle';
      const isOceanDiver = e.bossArchetype === 'ocean_diver';
      const isStoneGuardian = e.bossArchetype === 'stone_guardian';
      if (isStoneGuardian) {
        ctx.restore();
        continue;
      }
      const drawSize = isMajor ? 124 : isBeetle ? 108 : 90;
      const isFlyingBoss = !isBeetle && !isOceanDiver && mapCfg.bossType === 'bee';
      const bossState = e.bossState || 'patrol';
      if (isOceanDiver && bossState === 'submerged') {
        ctx.restore();
        continue;
      }
      const submergeP = isOceanDiver
        ? Math.max(0, Math.min(1, e.diverSubmergeProgress || 0))
        : 0;
      const stepPhase = e.age * (isFlyingBoss ? 9 : 6) + e.wobbleOffset;
      const hoverBob = isBeetle
        ? 0
        : isOceanDiver
          ? bossState === 'submerging' || bossState === 'emerging'
            ? 0
            : Math.sin(e.age * 3.0) * 2.5
          : bossState === 'stunned'
            ? Math.sin(simNowMs * 0.018) * 1.5
            : bossState === 'charge' || bossState === 'charge_warn'
              ? 0
              : bossState === 'sieging'
                ? Math.sin(stepPhase * 0.7) * 2
                : bossState === 'returning'
                  ? Math.sin(stepPhase * 1.4) * 3
                  : isFlyingBoss
                    ? Math.sin(stepPhase) * 4.5
                    : -Math.abs(Math.sin(stepPhase)) * 4.5;
      const retP =
        bossState === 'returning'
          ? Math.min(1, (e.returnElapsed || 0) / (isBeetle ? 1.35 : 1.65))
          : 0;
      const altArc = !isBeetle && !isOceanDiver && bossState === 'returning' ? Math.sin(retP * Math.PI) : 0;

      const shadowOffsetY = isBeetle
        ? drawSize * 0.3
        : isOceanDiver
          ? drawSize * 0.34
          : (isFlyingBoss ? drawSize * 0.48 - hoverBob * 0.7 : drawSize * 0.36) + altArc * 44;
      const shadowScale = isBeetle
        ? bossState === 'charge_warn'
          ? 1.05
          : bossState === 'charge'
            ? 0.94
            : 1.0
        : isOceanDiver
          ? Math.max(0.2, 1 - submergeP * 0.8)
          : (isFlyingBoss ? 0.88 - hoverBob * 0.012 : 1.0 - Math.abs(hoverBob) * 0.015) *
            (1 - altArc * 0.34);

      ctx.translate(e.x, e.y + hoverBob - altArc * 16);
      if (isBeetle) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.44)';
        ctx.beginPath();
        ctx.ellipse(
          0,
          shadowOffsetY,
          e.radius * 1.12 * shadowScale,
          e.radius * 0.25 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.beginPath();
        ctx.ellipse(
          0,
          shadowOffsetY - 1,
          e.radius * 0.84 * shadowScale,
          e.radius * 0.16 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else {
        const shadowAlpha = isOceanDiver
          ? 0.32 * Math.max(0, 1 - submergeP)
          : 0.34 * (1 - altArc * 0.35);
        if (shadowAlpha > 0.01) {
          ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha.toFixed(2)})`;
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
        }
      }

      if (bossState === 'charge_warn') {
        const pulse = 0.5 + 0.5 * Math.sin(simNowMs * 0.025);
        const targetDistY = Math.max(40, BARRICADE_Y - e.y - hoverBob);
        ctx.save();
        ctx.fillStyle = `rgba(239, 68, 68, ${(0.12 + pulse * 0.14).toFixed(2)})`;
        ctx.fillRect(-e.radius * 0.72, 0, e.radius * 1.44, targetDistY);
        ctx.strokeStyle = `rgba(249, 115, 22, ${(0.55 + pulse * 0.35).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(-e.radius * 0.72, 0);
        ctx.lineTo(-e.radius * 0.72, targetDistY);
        ctx.moveTo(e.radius * 0.72, 0);
        ctx.lineTo(e.radius * 0.72, targetDistY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(0, targetDistY, e.radius * (1.05 + pulse * 0.12), 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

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
          : bossState === 'stunned'
            ? 'rgba(250, 204, 21, 0.88)'
            : bossState === 'charge' || bossState === 'charge_warn'
              ? 'rgba(239, 68, 68, 0.92)'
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
        (isBeetle ? e.radius * 1.15 : e.radius * 1.05) * shadowScale,
        (isBeetle ? e.radius * 0.28 : e.radius * 0.36) * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    } else {
      const species = e.species || (e.kind === 'crab' ? 'armored' : 'primary');
      const isElite = species === 'armored' || e.kind === 'crab';
      const drawSize = e.isStoneGolem
        ? 98
        : e.isHedgehog
          ? 68
          : e.isFireLizard
            ? 56
            : isElite
              ? 58
              : species === 'agile'
                ? 50
                : 48;
      if (e.isStoneGolem) {
        ctx.restore();
        continue;
      }
      const isSpawning = (e.spawnAnimTimer || 0) > 0 && (e.spawnAnimDuration || 0) > 0;
      const spawnP = isSpawning ? 1 - (e.spawnAnimTimer || 0) / (e.spawnAnimDuration || 0.45) : 1;
      const spawnArcY = isSpawning ? -Math.sin(spawnP * Math.PI) * (e.isFireLizard ? 54 : 34) : 0;
      const stepPhase = e.age * (e.hedgehogState === 'enraged' ? 18 : species === 'agile' ? 11 : 7.5) + e.wobbleOffset;
      const hopY = isSpawning ? spawnArcY : e.hedgehogState === 'stunned' ? 0 : -Math.abs(Math.sin(stepPhase)) * (species === 'agile' ? 3.5 : 2.2);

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
    if (item.kind === 'trap') {
      const tr = item.trap;
      const t = simNowMs * 0.001;
      const pulse = 0.5 + 0.5 * Math.sin(simNowMs * 0.012 + tr.id);
      ctx.save();
      if (tr.kind === 'tomb_solar_cannon') {
        const sprite = getSprite('tomb_solar_cannon');
        const hpRatio = Math.max(0, Math.min(1, tr.hp / Math.max(1, tr.maxHp)));
        ctx.translate(tr.x, tr.y);
        ctx.fillStyle = 'rgba(69, 26, 3, 0.44)';
        ctx.beginPath();
        ctx.ellipse(0, 31, 34, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        const shakeX = tr.phase === 'warn' ? Math.sin(t * 40 + tr.id) * 1.4 : 0;
        const sc = tr.hitFlash > 0 ? 1.09 : 1;
        ctx.save();
        ctx.translate(shakeX, 0);
        ctx.scale(sc, sc);
        if (sprite) {
          ctx.drawImage(sprite, -42, -42, 84, 84);
          if (tr.hitFlash > 0) {
            const flashImg = getFlashSprite('tomb_solar_cannon');
            if (flashImg) {
              ctx.globalAlpha = Math.min(0.85, tr.hitFlash * 0.85);
              ctx.drawImage(flashImg, -42, -42, 84, 84);
            }
          }
        }
        ctx.restore();

        if (tr.phase === 'warn') {
          const bw = 58;
          const bh = 8;
          const by = 40;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          ctx.beginPath();
          ctx.roundRect(-bw / 2, by, bw, bh, 4);
          ctx.fill();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.1;
          ctx.stroke();
          if (hpRatio > 0) {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.roundRect(-bw / 2 + 1.2, by + 1.2, Math.max(4, (bw - 2.4) * hpRatio), bh - 2.4, 3);
            ctx.fill();
          }
          drawOutlinedText(ctx, `击碎反制 · ${tr.timer.toFixed(1)}s`, 0, -48, {
            font: `900 10.5px ${FONT_STACK}`,
            fill: '#fde047',
            stroke: '#451a03',
            lineWidth: 3.4,
          });
        }
      } else {
        const isFire = tr.kind === 'desert_fire_brazier';
        const isVenom = tr.kind === 'forest_venom_pod';
        const spriteKey = tr.kind;
        const sprite = getSprite(spriteKey);
        const hpRatio = Math.max(0, Math.min(1, tr.hp / Math.max(1, tr.maxHp)));
        const fuseLeft = isFire
          ? Math.max(
              0,
              Math.min(
                1,
                (tr.lizardPending || 0) > 0
                  ? 1
                  : 1 - (tr.lizardCycleTimer || 0) / Math.max(0.1, tr.lizardCycleMax || 6.5)
              )
            )
          : Math.max(0, Math.min(1, tr.timer / Math.max(0.1, tr.maxTimer || 5.8)));
        const urgent = isFire ? (tr.lizardPending || 0) > 0 : fuseLeft < 0.34;
        const accentHex = isFire ? '#fb923c' : isVenom ? '#e879f9' : '#38bdf8';
        const urgentHex = isFire ? '#fde047' : '#ef4444';
        const ringColor = urgent ? urgentHex : accentHex;
        const dropRatio = (tr.dropInDuration || 0) > 0 ? Math.max(0, Math.min(1, (tr.dropInTimer || 0) / tr.dropInDuration)) : 0;
        const dropOffsetY = -dropRatio * dropRatio * 145;
        const bob = (isFire ? 0 : isVenom ? Math.sin(t * 4.5 + tr.id) * 1.5 : Math.sin(t * 3.4 + tr.id) * 4.5) + dropOffsetY;
        const shakeX = urgent ? Math.sin(t * 48 + tr.id) * (isFire ? 1.8 : 2.6 * (1 - fuseLeft)) : 0;

        ctx.translate(tr.x, tr.y);

        ctx.fillStyle = isFire
          ? 'rgba(69, 26, 3, 0.42)'
          : isVenom
            ? 'rgba(15, 23, 42, 0.44)'
            : 'rgba(2, 44, 67, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, isFire ? 28 : isVenom ? 24 : 30, isFire ? 36 : 32, 10.5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (!isFire) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(0, bob, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = ringColor;
          ctx.lineWidth = urgent ? 4.5 : 3.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, bob, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fuseLeft);
          ctx.stroke();
        }

        const glowR = (urgent ? 56 : 48) + pulse * 6;
        const aura = ctx.createRadialGradient(0, bob, 10, 0, bob, glowR);
        aura.addColorStop(
          0,
          urgent && !isFire
            ? 'rgba(239, 68, 68, 0.42)'
            : isFire
              ? 'rgba(251, 146, 60, 0.38)'
              : isVenom
                ? 'rgba(232, 121, 249, 0.34)'
                : 'rgba(56, 189, 248, 0.32)'
        );
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, bob, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(shakeX, bob);
        const swell = (urgent ? 1.05 + pulse * 0.06 : 1 + (isVenom ? Math.sin(t * 5 + tr.id) * 0.045 : 0)) * (tr.hitFlash > 0 ? 1.09 : 1);
        ctx.scale(swell, swell);
        const drawSz = isFire ? 82 : 74;
        if (sprite) {
          ctx.drawImage(sprite, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
          if (tr.hitFlash > 0) {
            const flashImg = getFlashSprite(spriteKey);
            if (flashImg) {
              ctx.globalAlpha = Math.min(0.85, tr.hitFlash * 0.85);
              ctx.drawImage(flashImg, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
            }
          }
        }
        ctx.restore();

        const bw = isFire ? 62 : 54;
        const bh = isFire ? 9 : 8;
        const by = isFire ? 40 : 36;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.beginPath();
        ctx.roundRect(-bw / 2, by, bw, bh, 4.5);
        ctx.fill();
        ctx.strokeStyle = urgent && !isFire ? '#fca5a5' : '#fef3c7';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (hpRatio > 0) {
          const fillW = Math.max(4, (bw - 2.4) * hpRatio);
          ctx.fillStyle = urgent && !isFire ? '#f43f5e' : accentHex;
          ctx.beginPath();
          ctx.roundRect(-bw / 2 + 1.2, by + 1.2, fillW, bh - 2.4, 3);
          ctx.fill();
        }

        const label = isFire
          ? (tr.lizardPending || 0) > 0
            ? '火蜥蜴涌出!'
            : '击碎反爆敌群'
          : isVenom
            ? '击碎反毒'
            : tr.isPatrol
              ? '巡游水雷'
              : '击碎引爆';
        drawOutlinedText(ctx, !isFire && urgent ? `${label} · ${tr.timer.toFixed(1)}s` : label, 0, isFire ? -50 : -46, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: urgent ? '#fef08a' : '#fff7ed',
          stroke: '#0f172a',
          lineWidth: 3.4,
        });
      }
      ctx.restore();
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

      const isOreCrate = Boolean(c.isMineOre && c.dropTier);
      const oreTierCfg = isOreCrate ? MATERIAL_TIERS[c.dropTier] : null;
      const oreColor = (oreTierCfg && oreTierCfg.color) || '#38bdf8';
      const spriteKey = c.isGolden || (isOreCrate && (c.dropTier === 'purple' || c.dropTier === 'gold')) ? 'chest_gold' : 'chest_wood';
      const drawW = c.isGolden ? 78 : 74;
      const drawH = c.isGolden ? 76 : 72;

      ctx.save();
      ctx.translate(c.x, chestY);
      if (isOreCrate) {
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = oreColor;
        ctx.beginPath();
        ctx.ellipse(0, 2, 34, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (c.hitFlash > 0) {
        ctx.scale(1 + c.hitFlash * 0.06, 1 - c.hitFlash * 0.05);
      }
      if (!drawSpriteWithFlash(ctx, spriteKey, -drawW / 2, -drawH / 2, drawW, drawH, c.hitFlash > 0 ? 0.65 : 0)) {
        ctx.fillStyle = c.hitFlash > 0 ? '#fef08a' : isOreCrate ? oreColor : c.isGolden ? '#eab308' : '#b45309';
        ctx.strokeStyle = '#291509';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, 8);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      const tagW = (c.isGolden && c.rewardHero) || isOreCrate ? 84 : 68;
      const tagY = chestY - drawH * 0.48;
      ctx.fillStyle = c.isGolden || isOreCrate ? '#0f172a' : '#1e293b';
      ctx.strokeStyle = isOreCrate ? oreColor : c.isGolden ? '#fde047' : '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(c.x - tagW / 2, tagY - 10, tagW, 20, 7);
      ctx.fill();
      ctx.stroke();

      const rewardIcon = c.isGolden && c.rewardHero ? getHeroIcon(c.rewardHero) : null;
      if (isOreCrate) {
        drawMaterialIcon(ctx, c.dropTier, c.x - tagW / 2 + 12, tagY, 15);
        ctx.fillStyle = oreColor;
        ctx.font = `800 10px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.badgeLabel, c.x + 8, tagY + 0.5);
      } else if (rewardIcon) {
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
      const isBeetle = e.bossArchetype === 'beetle';
      const isOceanDiver = e.bossArchetype === 'ocean_diver';
      const isStoneGuardian = e.bossArchetype === 'stone_guardian';
      const activeBossSpriteKey = e.bossSpriteKey || bossSpriteKey;
      const activeBossSprite = getSprite(activeBossSpriteKey) || bossSprite;
      const drawSize = isStoneGuardian ? 192 : isMajor ? 124 : isBeetle ? 108 : 90;
      const isFlyingBoss = !isBeetle && !isOceanDiver && !isStoneGuardian && mapCfg.bossType === 'bee';
      const bossState = e.bossState || 'patrol';
      if (isOceanDiver && bossState === 'submerged') {
        ctx.restore();
        continue;
      }
      const submergeP = isOceanDiver
        ? Math.max(0, Math.min(1, e.diverSubmergeProgress || 0))
        : 0;
      const stepPhase = e.age * (isFlyingBoss ? 9 : isStoneGuardian ? 1.85 : 6) + e.wobbleOffset;
      const hoverBob = isStoneGuardian
        ? bossState === 'laser_cast'
          ? 0
          : -Math.abs(Math.sin(stepPhase)) * 3.2
        : isBeetle
          ? 0
          : isOceanDiver
            ? bossState === 'submerging' || bossState === 'emerging'
              ? 0
              : Math.sin(e.age * 3.0) * 2.5
            : bossState === 'stunned'
              ? Math.sin(simNowMs * 0.018) * 1.5
              : bossState === 'charge' || bossState === 'charge_warn'
                ? 0
                : bossState === 'sieging'
                  ? Math.sin(stepPhase * 0.7) * 2
                  : bossState === 'returning'
                    ? Math.sin(stepPhase * 1.4) * 3
                    : isFlyingBoss
                      ? Math.sin(stepPhase) * 4.5
                      : -Math.abs(Math.sin(stepPhase)) * 4.5;

      const retP =
        bossState === 'returning'
          ? Math.min(1, (e.returnElapsed || 0) / (isBeetle ? 1.35 : 1.65))
          : 0;
      const altArc = !isBeetle && !isOceanDiver && !isStoneGuardian && bossState === 'returning' ? Math.sin(retP * Math.PI) : 0;
      const returnScale = 1 + altArc * 0.24;

      let siegeStretchX = 1;
      let siegeStretchY = 1;
      if (isStoneGuardian && (e.castAnimTimer || 0) > 0) {
        const pulse = Math.sin(simNowMs * 0.028);
        siegeStretchX = 1.05 + pulse * 0.04;
        siegeStretchY = 0.95 - pulse * 0.04;
      } else if (bossState === 'charge_warn') {
        siegeStretchX = 1.07;
        siegeStretchY = 0.92;
      } else if (bossState === 'charge') {
        siegeStretchX = 0.91;
        siegeStretchY = 1.11;
      } else if (bossState === 'stunned') {
        siegeStretchX = 1.04 + Math.sin(simNowMs * 0.022) * 0.03;
        siegeStretchY = 0.95 - Math.sin(simNowMs * 0.022) * 0.03;
      } else if (bossState === 'sieging') {
        const se = e.siegeElapsed || 0;
        if ((se >= 1.3 && se < 2.0) || (se >= 4.9 && se < 5.6)) {
          siegeStretchX = 0.94;
          siegeStretchY = 1.07;
        } else if ((se >= 2.0 && se < 2.38) || (se >= 5.6 && se < 5.98)) {
          siegeStretchX = 1.09;
          siegeStretchY = 0.91;
        }
      } else if (isOceanDiver && bossState === 'wave_cast') {
        const castPulse = Math.sin(simNowMs * 0.018);
        siegeStretchX = 1.05 + castPulse * 0.035;
        siegeStretchY = 0.95 - castPulse * 0.035;
      }

      const leanTilt = isOceanDiver
        ? 0
        : isStoneGuardian
          ? bossState === 'laser_cast'
            ? 0
            : Math.max(-0.07, Math.min(0.07, Math.sin(stepPhase) * 0.044))
          : isBeetle
            ? bossState === 'stunned'
              ? Math.sin(simNowMs * 0.018) * 0.08
              : bossState === 'charge'
                ? 0
                : bossState === 'charge_warn'
                  ? Math.sin(simNowMs * 0.045) * 0.04
                  : bossState === 'returning'
                    ? Math.sin(simNowMs * 0.032) * 0.085
                    : Math.max(
                        -0.08,
                        Math.min(0.08, (e.vx || 0) * 0.001 + Math.sin(stepPhase * 1.35) * 0.045)
                      )
            : bossState === 'stunned'
              ? Math.sin(simNowMs * 0.016) * 0.14
              : bossState === 'charge'
                ? 0
                : Math.max(
                    -0.18,
                    Math.min(
                      0.18,
                      (e.vx || 0) * 0.0018 + Math.sin(stepPhase) * (isFlyingBoss ? 0.03 : 0.05)
                    )
                  );
      const crawlOsc = isOceanDiver
        ? 0
        : isStoneGuardian
          ? bossState === 'laser_cast'
            ? 0
            : Math.sin(stepPhase * 2) * 0.032
          : isBeetle
            ? bossState === 'returning'
              ? Math.sin(simNowMs * 0.064) * 0.035
              : bossState === 'patrol'
                ? Math.sin(stepPhase * 2.7) * 0.025
                : 0
            : isFlyingBoss
              ? 0
              : Math.sin(stepPhase * 2) * 0.035;
      const stretchY = (1 + crawlOsc) * siegeStretchY * returnScale;
      const stretchX = (1 - crawlOsc) * siegeStretchX * returnScale;

      ctx.translate(e.x, e.y + hoverBob - altArc * 16);

      if (isStoneGuardian) {
        const castGlow = (e.castAnimTimer || 0) > 0;
        if (castGlow) {
          const glowColor =
            e.castAnimKind === 'laser'
              ? 'rgba(103, 232, 249, 0.34)'
              : e.castAnimKind === 'summon'
                ? 'rgba(214, 194, 154, 0.34)'
                : 'rgba(251, 191, 36, 0.28)';
          const auraR = 98 + Math.sin(simNowMs * 0.02) * 8;
          const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, auraR);
          aura.addColorStop(0, glowColor);
          aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, auraR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Single grounded contact shadow aligned tightly underneath the Stone Guardian's soles
        ctx.fillStyle = 'rgba(28, 16, 8, 0.38)';
        ctx.beginPath();
        ctx.ellipse(0, drawSize * 0.335 - hoverBob, drawSize * 0.30, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const showDashGhost =
        activeBossSprite && !isOceanDiver && !isStoneGuardian && (bossState === 'charge' || (!isBeetle && bossState === 'returning'));
      if (showDashGhost) {
        const ghostStepY = bossState === 'charge' ? -18 : 16;
        for (const ghostIdx of [2, 1]) {
          ctx.save();
          ctx.globalAlpha = ghostIdx === 2 ? 0.16 : 0.28;
          ctx.translate(0, ghostIdx * ghostStepY);
          if (isBeetle) {
            const groundPivotY = drawSize * 0.3;
            ctx.translate(0, groundPivotY);
            ctx.rotate(leanTilt * 0.8);
            ctx.scale(stretchX * 0.94, stretchY * 0.94);
            ctx.translate(0, -groundPivotY);
          } else {
            ctx.rotate(leanTilt * 0.8);
            ctx.scale(stretchX * 0.94, stretchY * 0.94);
          }
          ctx.drawImage(activeBossSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          ctx.restore();
        }
      }

      ctx.save();
      if (isOceanDiver && (bossState === 'submerging' || bossState === 'emerging' || submergeP > 0.01)) {
        // Clip above the swirling waterline so the boss visibly plunges beneath & rises out of the vortex
        ctx.beginPath();
        ctx.rect(-drawSize, -drawSize * 1.4, drawSize * 2, drawSize * 1.4 + 34);
        ctx.clip();
        ctx.translate(0, submergeP * 88);
        ctx.globalAlpha = Math.max(0.25, 1 - submergeP * 0.38);
      }
      if (isBeetle) {
        const groundPivotY = drawSize * 0.3;
        ctx.translate(0, groundPivotY);
        ctx.rotate(leanTilt);
        ctx.scale(stretchX, stretchY);
        ctx.translate(0, -groundPivotY);
      } else {
        ctx.rotate(leanTilt);
        ctx.scale(stretchX, stretchY);
      }
      if (!drawSpriteWithFlash(ctx, activeBossSpriteKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, e.hitFlash > 0 ? 0.65 : 0)) {
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : isMajor ? '#ef4444' : '#f59e0b';
        ctx.strokeStyle = '#3d2314';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Dynamic bouncy foam collar hugging boss waterline while submerging/emerging
      if (isOceanDiver && (bossState === 'submerging' || bossState === 'emerging' || submergeP > 0.01)) {
        drawBossWaterCollar(ctx, drawSize * 0.42, 30, submergeP, simNowMs);
      }

      // Dizzy orbiting stars above boss head during 3s stun
      if (bossState === 'stunned') {
        const orbitY = -drawSize * 0.42;
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, orbitY, 26, 7.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let si = 0; si < 3; si++) {
          const ang = simNowMs * 0.0065 + (si * Math.PI * 2) / 3;
          const sx = Math.cos(ang) * 26;
          const sy = orbitY + Math.sin(ang) * 7.5;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(ang * 1.4);
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let p = 0; p < 8; p++) {
            const r = p % 2 === 0 ? 6.5 : 2.6;
            const pa = (Math.PI * p) / 4;
            if (p === 0) ctx.moveTo(Math.cos(pa) * r, Math.sin(pa) * r);
            else ctx.lineTo(Math.cos(pa) * r, Math.sin(pa) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        if (e.bubbleStun && (e.stunTimer || 0) > 0) {
          drawOutlinedText(ctx, `眩晕 ${e.stunTimer.toFixed(1)}s`, 0, orbitY - 14, {
            font: `800 11px ${FONT_STACK}`,
            fill: '#fde047',
            stroke: '#0f172a',
            lineWidth: 3.5,
          });
        }
      }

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
      if (isOceanDiver && submergeP >= 0.72) {
        ctx.restore();
        continue;
      }
      const bossBarW = isStoneGuardian ? 96 : isMajor ? 76 : 64;
      const bossBarH = 7;
      const bossBarY = Math.max(-e.y + 18, -drawSize / 2 - 11 + submergeP * 38);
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
        } else if (isOceanDiver && e.bossInvulnerable) {
          barFill = makeLinearGradient(ctx, -bossBarW / 2, bossBarY, bossBarW / 2, bossBarY, [
            [0, '#0284c7'],
            [1, '#bae6fd'],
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

      if ((e.vulnUntil || 0) > simNowMs && (e.vulnStacks || 0) > 0) {
        const vPct = Math.round(Math.min(0.65, e.vulnStacks * 0.05 * (e.vulnPotencyMult || 1)) * 100);
        drawOutlinedText(ctx, `易伤 +${vPct}%`, bossBarW / 2 + 4, bossBarY + bossBarH * 0.55, {
          font: `900 9.5px ${FONT_STACK}`,
          fill: '#f0abfc',
          stroke: '#3b0764',
          lineWidth: 2.8,
          align: 'left',
        });
      }

      const roleTag =
        s.scriptedLossPhase >= 2
          ? '狂暴碾压'
          : s.scriptedLossPhase === 1
            ? '狂暴护甲 · 免疫'
            : isOceanDiver && e.bossInvulnerable
              ? '潜海无敌'
              : isOceanDiver && bossState === 'wave_cast'
                ? '怒涛蓄力！'
                : isOceanDiver && bossState === 'submerge_warn'
                  ? '气泡翻涌！'
                  : e.y < 36
                    ? '登场护盾'
                    : bossState === 'stunned'
                      ? `眩晕 ${Math.max(0, e.stunTimer || 0).toFixed(1)}s`
                      : bossState === 'charge_warn'
                        ? '蓄力冲撞！'
                        : bossState === 'charge'
                          ? '高速冲撞！'
                          : bossState === 'sieging'
                            ? '强攻防线'
                            : bossState === 'returning'
                              ? isBeetle
                                ? '爬回上方'
                                : '升空归位'
                              : isMajor
                                ? '大Boss'
                                : '小Boss';
      const roleColor =
        s.scriptedLossPhase >= 1
          ? '#fda4af'
          : isOceanDiver && e.bossInvulnerable
            ? '#7dd3fc'
            : isOceanDiver && bossState === 'wave_cast'
              ? '#38bdf8'
              : isOceanDiver && bossState === 'submerge_warn'
                ? '#7dd3fc'
                : bossState === 'stunned'
                  ? '#fde047'
                  : bossState === 'charge'
                    ? '#ef4444'
                    : bossState === 'charge_warn' || bossState === 'sieging'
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
      const drawSize = e.isStoneGolem
        ? 98
        : e.isHedgehog
          ? 68
          : e.isFireLizard
            ? 56
            : isElite
              ? 58
              : species === 'agile'
                ? 50
                : 48;
      const mobKey = e.spriteKey || getBiomeMobSpriteKey(mapCfg.bossType, species);
      const isSpawning = (e.spawnAnimTimer || 0) > 0 && (e.spawnAnimDuration || 0) > 0;
      const spawnP = isSpawning ? 1 - (e.spawnAnimTimer || 0) / (e.spawnAnimDuration || 0.45) : 1;
      const isGroundEmerge = Boolean(e.emergeFromGround && isSpawning);
      const spawnArcY = isSpawning && !e.emergeFromGround
        ? -Math.sin(spawnP * Math.PI) * (e.isFireLizard ? 54 : 34)
        : 0;
      const spawnScale = isSpawning && !e.emergeFromGround
        ? spawnP < 0.72
          ? 0.25 + (spawnP / 0.72) * 0.92
          : 1.17 - ((spawnP - 0.72) / 0.28) * 0.17
        : 1;

      const isEnragedHedgehog = e.isHedgehog && e.hedgehogState === 'enraged';
      const isStunnedHedgehog = e.isHedgehog && e.hedgehogState === 'stunned';
      const stepPhase = e.age * (isEnragedHedgehog ? 18 : e.isStoneGolem ? 4.8 : species === 'agile' ? 11 : 7.5) + e.wobbleOffset;
      const hopY = isSpawning
        ? spawnArcY
        : isStunnedHedgehog
          ? 0
          : -Math.abs(Math.sin(stepPhase)) * (isEnragedHedgehog ? 4.5 : species === 'agile' ? 3.5 : 2.2);
      const walkTilt = isSpawning
        ? e.emergeFromGround
          ? Math.sin(spawnP * 26) * (1 - spawnP) * 0.08
          : (1 - spawnP) * (e.wobbleOffset % 2 === 0 ? -0.35 : 0.35)
        : isStunnedHedgehog
          ? Math.sin(simNowMs * 0.012 + e.id) * 0.08
          : Math.max(
              -0.12,
              Math.min(0.12, Math.sin(stepPhase) * (isEnragedHedgehog ? 0.11 : 0.07) + (e.vx || 0) * 0.0018)
            );
      const squashY = (1 + Math.sin(stepPhase * 2) * (isEnragedHedgehog ? 0.08 : 0.045)) * spawnScale;
      const squashX = (1 - Math.sin(stepPhase * 2) * (isEnragedHedgehog ? 0.08 : 0.045)) * spawnScale;

      ctx.translate(e.x, e.y + hopY);

      // Slow struggling crawl-out animation for Stone Golem rising out of cracked sandstone road
      const pitY = drawSize * 0.34;
      const pitOpen = isGroundEmerge
        ? spawnP < 0.14
          ? spawnP / 0.14
          : spawnP < 0.86
            ? 1
            : Math.max(0, 1 - (spawnP - 0.86) / 0.14)
        : 0;
      const pitScale = 0.25 + pitOpen * 0.78;
      const pitRx = drawSize * 0.48 * pitScale;
      const pitRy = 14.5 * pitScale;
      const seed = (e.id || 1) * 1.73;

      if (isGroundEmerge) {
        ctx.save();
        // 1. Radial hand-drawn sandstone cracks etched into the road
        const crackAlpha = Math.min(0.95, pitOpen * 1.2);
        const crackCount = 7;
        for (let ci = 0; ci < crackCount; ci++) {
          const ang = (ci / crackCount) * Math.PI * 2 + (seed % 1.2);
          const len = (drawSize * (0.44 + ((ci * 37) % 10) * 0.028)) * pitScale;
          const x1 = Math.cos(ang) * pitRx * 0.75;
          const y1 = pitY + Math.sin(ang) * pitRy * 0.75;
          const mx = Math.cos(ang + 0.14) * len * 0.58;
          const my = pitY + Math.sin(ang + 0.14) * len * 0.34;
          const x2 = Math.cos(ang - 0.08) * len;
          const y2 = pitY + Math.sin(ang - 0.08) * len * 0.52;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = `rgba(245, 224, 178, ${(crackAlpha * 0.55).toFixed(2)})`;
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(x1, y1 + 1.2);
          ctx.lineTo(mx, my + 1.2);
          ctx.lineTo(x2, y2 + 1.2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(74, 46, 26, ${(crackAlpha * 0.88).toFixed(2)})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(mx, my);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // 2. Pushed-up warm sandstone soil lip & dark recessed earth crater
        ctx.fillStyle = `rgba(186, 152, 106, ${(0.86 * pitOpen).toFixed(2)})`;
        ctx.strokeStyle = `rgba(78, 48, 26, ${(0.72 * pitOpen).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, pitY + 1, pitRx * 1.12, pitRy * 1.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const pitGrad = ctx.createRadialGradient(0, pitY - 2, 2, 0, pitY + 2, Math.max(4, pitRx));
        pitGrad.addColorStop(0, `rgba(42, 24, 12, ${(0.96 * pitOpen).toFixed(2)})`);
        pitGrad.addColorStop(0.68, `rgba(82, 52, 28, ${(0.9 * pitOpen).toFixed(2)})`);
        pitGrad.addColorStop(1, `rgba(130, 92, 56, ${(0.75 * pitOpen).toFixed(2)})`);
        ctx.fillStyle = pitGrad;
        ctx.beginPath();
        ctx.ellipse(0, pitY, Math.max(2, pitRx), Math.max(2, pitRy), 0, 0, Math.PI * 2);
        ctx.fill();

        // 3. Soft continuous churning cartoon dust puffs rising BEHIND the emerging golem
        const tSec = simNowMs * 0.001;
        for (let pi = 0; pi < 5; pi++) {
          const cycle = ((tSec * 1.05 + pi * 0.2 + seed) % 1);
          const side = pi % 2 === 0 ? -1 : 1;
          const spread = 0.22 + (pi % 3) * 0.24;
          const px = side * pitRx * spread * (0.65 + cycle * 0.72);
          const py = pitY - 4 - cycle * 34;
          const pr = (10 + (pi % 3) * 3.5) * (0.55 + Math.sin(cycle * Math.PI) * 0.75) * pitOpen;
          const pa = Math.sin(cycle * Math.PI) * 0.78 * pitOpen;
          if (pr > 1.5 && pa > 0.04) {
            ctx.fillStyle = `rgba(216, 188, 142, ${pa.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(px, py + 1.8, pr, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(246, 232, 200, ${(pa * 0.92).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(px - pr * 0.16, py - pr * 0.12, pr * 0.76, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      } else if (e.isStoneGolem) {
        ctx.save();
        ctx.fillStyle = 'rgba(28, 16, 8, 0.34)';
        ctx.beginPath();
        ctx.ellipse(0, drawSize * 0.34, drawSize * 0.31, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Berserk crimson pulsing aura behind enraged desert hedgehog
      if (isEnragedHedgehog) {
        const rageAura = ctx.createRadialGradient(0, 0, 10, 0, 0, 44);
        rageAura.addColorStop(0, 'rgba(239, 68, 68, 0.56)');
        rageAura.addColorStop(0.6, 'rgba(251, 146, 60, 0.28)');
        rageAura.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = rageAura;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      let emergeWalkTilt = walkTilt;
      let emergeScaleX = squashX;
      let emergeScaleY = squashY;
      if (isGroundEmerge) {
        // Clip along the curved front lip of the earth pit so the golem visibly climbs OUT of the hole
        ctx.beginPath();
        ctx.moveTo(-drawSize, -drawSize * 1.4);
        ctx.lineTo(drawSize, -drawSize * 1.4);
        ctx.lineTo(drawSize, pitY);
        ctx.ellipse(0, pitY, Math.max(2, pitRx * 1.06), Math.max(2, pitRy * 0.95), 0, 0, Math.PI, false);
        ctx.lineTo(-drawSize, pitY);
        ctx.closePath();
        ctx.clip();

        // 3-stage slow climbing curve: tremble in hole -> 3 heavy push-up heaves -> triumphant pop out
        let riseFrac = 0;
        if (spawnP < 0.14) {
          riseFrac = 0.04 * Math.sin((spawnP / 0.14) * Math.PI);
          emergeWalkTilt = Math.sin(spawnP * 90 + seed) * 0.03;
        } else if (spawnP < 0.86) {
          const ct = (spawnP - 0.14) / 0.72;
          const heaveStep = Math.sin(ct * Math.PI * 6) * 0.028 * (1 - ct * 0.35);
          riseFrac = Math.min(1.02, ct * ct * (3 - 2 * ct) + heaveStep);
          emergeWalkTilt = Math.sin(ct * Math.PI * 3 + seed) * 0.085;
          const strain = Math.max(0, Math.sin(ct * Math.PI * 6));
          emergeScaleY = 1 + strain * 0.045;
          emergeScaleX = 1 - strain * 0.035;
        } else {
          const st = (spawnP - 0.86) / 0.14;
          riseFrac = 1 + Math.sin(st * Math.PI) * 0.06;
          emergeWalkTilt = Math.sin(st * Math.PI) * 0.03;
          const bounce = Math.sin(st * Math.PI);
          emergeScaleY = 1 - bounce * 0.05;
          emergeScaleX = 1 + bounce * 0.06;
        }
        ctx.translate(0, (1 - riseFrac) * (drawSize * 0.88));
      } else if (isSpawning) {
        ctx.globalAlpha = Math.min(1, 0.25 + spawnP * 1.4);
      } else if (e.cloaked) {
        ctx.globalAlpha = 0.42;
      }
      ctx.rotate(emergeWalkTilt);
      ctx.scale(emergeScaleX, emergeScaleY);
      if (!drawSpriteWithFlash(ctx, mobKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, e.hitFlash > 0 ? 0.7 : 0)) {
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : isElite ? '#a855f7' : '#4ade80';
        ctx.strokeStyle = '#3d2314';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      if ((e.armorMult || 0) > 0) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Foreground sandstone rubble mounds, churning cartoon dust puffs, and leaping pebbles (persists the entire climb!)
      if (isGroundEmerge) {
        const tSec = simNowMs * 0.001;
        ctx.save();
        // Rounded sandstone clods/cobbles pushed up along the front rim matching the map's cobble outlines
        const clods = [
          { x: -0.78, y: 0.45, rx: 9.5, ry: 6.5, c: '#c4a47a' },
          { x: -0.44, y: 0.82, rx: 11.5, ry: 7.2, c: '#b08f64' },
          { x: 0.04, y: 0.96, rx: 10.0, ry: 6.2, c: '#c9ab82' },
          { x: 0.46, y: 0.8, rx: 12.0, ry: 7.5, c: '#ab885d' },
          { x: 0.8, y: 0.42, rx: 9.0, ry: 6.2, c: '#bfa076' },
        ];
        for (let ci = 0; ci < clods.length; ci++) {
          const cl = clods[ci];
          const rattle = Math.sin(tSec * 22 + ci * 2.1 + seed) * (spawnP < 0.85 ? 1.15 : 0.3);
          const cx = cl.x * pitRx;
          const cy = pitY + cl.y * pitRy + rattle;
          ctx.globalAlpha = Math.min(1, pitOpen * 1.15);
          ctx.fillStyle = cl.c;
          ctx.strokeStyle = '#4a2e1a';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(cx, cy, cl.rx * pitScale, cl.ry * pitScale, (ci - 2) * 0.14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(248, 236, 210, 0.38)';
          ctx.beginPath();
          ctx.ellipse(cx - cl.rx * 0.22 * pitScale, cy - cl.ry * 0.24 * pitScale, cl.rx * 0.38 * pitScale, cl.ry * 0.28 * pitScale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Billowing front cartoon dust puffs rolling continuously off the crater rim
        for (let pi = 0; pi < 7; pi++) {
          const speed = 0.92 + (pi % 3) * 0.24;
          const cycle = (tSec * speed + pi * 0.143 + seed * 0.7) % 1;
          const side = pi % 2 === 0 ? -1 : 1;
          const baseFrac = (pi - 3) * 0.26;
          const px = baseFrac * pitRx + side * cycle * 16;
          const py = pitY + 4 + (pi % 2) * 3 - cycle * 26;
          const pr = (8.5 + (pi % 3) * 3.2) * (0.45 + Math.sin(cycle * Math.PI) * 0.82) * pitOpen;
          const pa = Math.sin(cycle * Math.PI) * 0.86 * pitOpen;
          if (pr > 1.2 && pa > 0.04) {
            ctx.fillStyle = `rgba(196, 166, 122, ${(pa * 0.85).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(px, py + 2, pr, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(247, 234, 206, ${(pa * 0.96).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(px - pr * 0.18, py - pr * 0.1, pr * 0.78, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(104, 70, 42, ${(pa * 0.36).toFixed(2)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(px, py, pr * 0.96, 0.2, Math.PI - 0.1);
            ctx.stroke();
          }
        }

        // Bouncing little sandstone pebbles popping out of the pit rim
        for (let ri = 0; ri < 6; ri++) {
          const cycle = (tSec * 1.45 + ri * 0.17 + seed * 0.5) % 1;
          const side = ri % 2 === 0 ? -1 : 1;
          const startX = (ri - 2.5) * 0.28 * pitRx;
          const vx = side * (16 + (ri % 3) * 10);
          const rx = startX + vx * cycle;
          const ry = pitY + 2 - (44 + (ri % 3) * 14) * cycle * (1 - cycle);
          const rr = (3.4 + (ri % 2) * 1.5) * pitOpen;
          const ra = Math.sin(cycle * Math.PI) * pitOpen;
          if (ra > 0.08 && rr > 0.8) {
            ctx.save();
            ctx.translate(rx, ry);
            ctx.rotate(cycle * Math.PI * 2 * side);
            ctx.globalAlpha = ra;
            ctx.fillStyle = ri % 2 === 0 ? '#a88963' : '#c8aa80';
            ctx.strokeStyle = '#4a2e1a';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(-rr, -rr * 0.75, rr * 2, rr * 1.5, rr * 0.45);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      }

      // Spinning stun stars & countdown above stunned desert hedgehog
      if (isStunnedHedgehog) {
        const starT = simNowMs * 0.0055 + e.id;
        for (let si = 0; si < 3; si++) {
          const ang = starT + (si * Math.PI * 2) / 3;
          const sx = Math.cos(ang) * 24;
          const sy = -drawSize * 0.44 + Math.sin(ang) * 6;
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        drawOutlinedText(ctx, `眩晕 ${(e.hedgehogStunTimer || 0).toFixed(1)}s`, 0, -drawSize * 0.52 - 12, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fef08a',
          stroke: '#451a03',
          lineWidth: 3.2,
        });
      } else if (isEnragedHedgehog) {
        drawOutlinedText(ctx, '狂暴冲撞!', 0, -drawSize * 0.5 - 6, {
          font: `900 10.5px ${FONT_STACK}`,
          fill: '#fca5a5',
          stroke: '#450a0a',
          lineWidth: 3.2,
        });
      } else if (e.variantLabel && (e.healer || e.shooter || e.cloaked || e.canRevive || e.devourer || (e.armorMult || 0) > 0)) {
        const tagCol = e.healer
          ? '#86efac'
          : e.shooter
            ? '#38bdf8'
            : e.cloaked
              ? '#c084fc'
              : e.canRevive
                ? '#fde047'
                : '#cbd5e1';
        drawOutlinedText(ctx, e.variantLabel, 0, -drawSize * 0.48 - 4, {
          font: `800 9.5px ${FONT_STACK}`,
          fill: tagCol,
          stroke: '#0f172a',
          lineWidth: 2.8,
        });
      }

      if (e.hp < e.maxHp || e.isHedgehog) {
        const barW = e.isHedgehog ? 48 : e.isFireLizard ? 38 : isElite ? 34 : 30;
        const barH = e.isHedgehog ? 7 : 5;
        const barY = drawSize * 0.45 + 2;
        ctx.fillStyle = 'rgba(15,23,42,0.88)';
        ctx.beginPath();
        ctx.roundRect(-barW / 2, barY, barW, barH, barH / 2);
        ctx.fill();
        ctx.fillStyle = e.isHedgehog
          ? isEnragedHedgehog
            ? '#ef4444'
            : '#f59e0b'
          : e.isFireLizard
            ? '#fb923c'
            : isElite
              ? '#c084fc'
              : '#22c55e';
        ctx.beginPath();
        ctx.roundRect(
          -barW / 2 + 1,
          barY + 1,
          Math.max(0, (barW - 2) * Math.max(0, e.hp / e.maxHp)),
          barH - 2,
          (barH - 2) / 2
        );
        ctx.fill();
      }
      // 易伤状态标识（叠加后显示紫色易伤百分比徽标）
      if ((e.vulnUntil || 0) > simNowMs && (e.vulnStacks || 0) > 0) {
        const vPct = Math.round(Math.min(0.65, e.vulnStacks * 0.05 * (e.vulnPotencyMult || 1)) * 100);
        const tagY = drawSize * 0.45 + (e.hp < e.maxHp || e.isHedgehog ? (e.isHedgehog ? 16 : 13) : 6);
        drawOutlinedText(ctx, `易伤+${vPct}%`, 0, tagY, {
          font: `900 8.5px ${FONT_STACK}`,
          fill: '#f0abfc',
          stroke: '#3b0764',
          lineWidth: 2.6,
        });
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

  // Beams (laserbeam)
  for (let i = 0; i < s.beams.length; i++) {
    const bm = s.beams[i];
    ctx.save();
    const alpha = Math.max(0, bm.life / bm.maxLife);
    const halfW = (bm.width || 28) / 2;
    const grad = ctx.createLinearGradient(bm.x - halfW, 0, bm.x + halfW, 0);
    grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
    grad.addColorStop(0.5, `rgba(165, 243, 252, ${0.9 * alpha})`);
    grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(bm.x - halfW, bm.y - bm.range, halfW * 2, bm.range);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * alpha})`;
    ctx.fillRect(bm.x - 3, bm.y - bm.range, 6, bm.range);
    ctx.restore();
  }

  // Slashes (vine, dragon, battery)
  for (let i = 0; i < s.slashes.length; i++) {
    const sl = s.slashes[i];
    ctx.save();
    const alpha = Math.max(0, sl.life / sl.maxLife);
    ctx.globalAlpha = alpha;
    if (sl.kind === 'vuln_pulse') {
      const expand = 1.0 - alpha * 0.65;
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 4.5 * alpha + 1.5;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.radius * expand, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 2 * alpha + 0.5;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.radius * expand * 0.78, 0, Math.PI * 2);
      ctx.stroke();
    } else if (sl.kind === 'battery') {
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

  // Q-Style Biome Defense Barricade
  // Draw it before projectiles so bullets stay visible while passing the line.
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

  // Bullets
  for (let i = 0; i < s.bullets.length; i++) {
    const b = s.bullets[i];
    ctx.save();
    ctx.translate(b.x, b.y);
    switch (b.behavior) {
      case 'windarrow': {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.rotate(ang);
        // 翠绿风痕尾流
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.lineTo(0, 24);
        ctx.stroke();
        // 尾羽
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.lineTo(5.5, 14);
        ctx.lineTo(0, 11.5);
        ctx.lineTo(-5.5, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 箭杆
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(0, 10);
        ctx.stroke();
        // 金色箭颈箍
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-2.5, -6, 5, 2.5);
        // 翡翠箭头
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(5, -5);
        ctx.lineTo(0, -7);
        ctx.lineTo(-5, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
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

  // Enemy / Beetle / Ocean Diver Boss Projectiles
  if (s.enemyBullets && s.enemyBullets.length > 0) {
    for (let i = 0; i < s.enemyBullets.length; i++) {
      const eb = s.enemyBullets[i];
      if (eb.isOceanOrb) {
        drawOceanOrb(ctx, eb, simNowMs, i);
        continue;
      }
      const r = eb.radius || 8;
      const ang = Math.atan2(eb.vy, eb.vx);
      ctx.save();
      ctx.translate(eb.x, eb.y);
      ctx.rotate(ang);

      // Motion tail
      ctx.fillStyle = eb.variant === 2 ? 'rgba(56, 189, 248, 0.36)' : 'rgba(74, 222, 128, 0.34)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85);
      ctx.lineTo(-r * 2.5, 0);
      ctx.lineTo(0, r * 0.85);
      ctx.closePath();
      ctx.fill();

      // Main spiky orb
      ctx.fillStyle = eb.color || '#4ade80';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bright core
      ctx.fillStyle = eb.coreColor || '#fef08a';
      ctx.beginPath();
      ctx.arc(1.5, -1, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Ocean Boss rising glossy spherical bubbles & bouncy cel-shaded splash crowns
  if (s.oceanVfx && s.oceanVfx.length > 0) {
    for (let vi = 0; vi < s.oceanVfx.length; vi++) {
      const vf = s.oceanVfx[vi];
      if (vf.kind === 'vortex') {
        drawOceanVortexBubbles(ctx, vf, simNowMs);
      } else if (vf.kind === 'splash') {
        drawOceanSplash(ctx, vf);
      }
    }
  }

  // Ocean Boss Giant Tidal Waves (chunky, rounded, undulating cartoon tsunami)
  if (s.tidalWaves && s.tidalWaves.length > 0) {
    const laneEndY = BARRICADE_Y + 26;
    for (let wi = 0; wi < s.tidalWaves.length; wi++) {
      drawOceanTidalWave(ctx, s.tidalWaves[wi], simNowMs, laneEndY);
    }
  }

  // Procedural Map-Matched Cartoon Sandstone Dust Puff Bursts (no flat sticker)
  if (s.groundDustVfx && s.groundDustVfx.length > 0) {
    for (let di = 0; di < s.groundDustVfx.length; di++) {
      const dv = s.groundDustVfx[di];
      const p = Math.max(0, Math.min(1, dv.age / Math.max(0.01, dv.life)));
      const easeOut = 1 - Math.pow(1 - p, 2.2);
      const sc = dv.scale || 1;
      const alpha = p < 0.16 ? p / 0.16 : Math.max(0, 1 - (p - 0.16) / 0.84);
      const seed = dv.seed || 0;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Expanding ground shock ring matching warm sandstone earth
      ctx.strokeStyle = `rgba(244, 224, 180, ${(alpha * 0.65).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.2, 4 * (1 - p));
      ctx.beginPath();
      ctx.ellipse(dv.x, dv.y, (18 + easeOut * 56) * sc, (6 + easeOut * 16) * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Multi-lobe billowing cartoon dust puffs
      for (let pi = 0; pi < 8; pi++) {
        const ang = (pi / 8) * Math.PI * 2 + seed;
        const dist = (10 + easeOut * 44) * sc;
        const px = dv.x + Math.cos(ang) * dist;
        const py = dv.y + Math.sin(ang) * dist * 0.34 - easeOut * (14 + (pi % 3) * 7) * sc;
        const pr = (11 + (pi % 3) * 4) * sc * (0.65 + easeOut * 0.55) * (1 - p * 0.25);
        if (pr <= 1.2) continue;
        ctx.fillStyle = '#c4a478';
        ctx.beginPath();
        ctx.arc(px, py + 2.2, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f6ead0';
        ctx.beginPath();
        ctx.arc(px - pr * 0.18, py - pr * 0.14, pr * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(92, 60, 34, 0.32)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px, py, pr * 0.96, 0.2, Math.PI - 0.1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Stone Guardian Energy Laser Beams (Warning Line -> Radiant Vertical Laser)
  if (s.guardianLasers && s.guardianLasers.length > 0) {
    const laserSpr = getSprite('guardian_laser_beam_fx');
    for (let li = 0; li < s.guardianLasers.length; li++) {
      const lz = s.guardianLasers[li];
      const topBeamY = lz.originY || 168;
      const botBeamY = Math.max(BARRICADE_Y + 95, WORLD_H + 12);
      const beamH = botBeamY - topBeamY;
      ctx.save();
      if (lz.phase === 'warn') {
        const p = 1 - Math.max(0, lz.phaseTimer / Math.max(0.01, lz.warnDuration));
        const flash = 0.55 + Math.sin(simNowMs * (0.02 + p * 0.04)) * 0.35;
        // Soft hazard corridor
        const corGrad = ctx.createLinearGradient(lz.x - lz.halfWidth, 0, lz.x + lz.halfWidth, 0);
        corGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        corGrad.addColorStop(0.5, `rgba(251, 113, 133, ${(0.18 + p * 0.24) * flash})`);
        corGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = corGrad;
        ctx.fillRect(lz.x - lz.halfWidth, topBeamY, lz.halfWidth * 2, beamH);

        // Edge warning lines
        ctx.strokeStyle = `rgba(253, 224, 71, ${(0.55 + p * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(lz.x - lz.halfWidth, topBeamY);
        ctx.lineTo(lz.x - lz.halfWidth, botBeamY);
        ctx.moveTo(lz.x + lz.halfWidth, topBeamY);
        ctx.lineTo(lz.x + lz.halfWidth, botBeamY);
        ctx.stroke();

        // Crisp center laser sightline
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(254, 202, 202, ${(0.7 + flash * 0.3).toFixed(2)})`;
        ctx.lineWidth = 2.6 + p * 2.2;
        ctx.beginPath();
        ctx.moveTo(lz.x, topBeamY);
        ctx.lineTo(lz.x, botBeamY);
        ctx.stroke();

        // Charging core orb & bottom reticle
        const orbR = 12 + p * 16;
        const orbGrad = ctx.createRadialGradient(lz.x, topBeamY, 2, lz.x, topBeamY, orbR);
        orbGrad.addColorStop(0, '#fffbeb');
        orbGrad.addColorStop(0.55, '#fde047');
        orbGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(lz.x, topBeamY, orbR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(lz.x, VEHICLE_Y, lz.halfWidth * (0.9 + (1 - p) * 0.35), 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const remain = Math.max(0, lz.phaseTimer / Math.max(0.01, lz.fireDuration));
        const widthScale = remain < 0.2 ? remain / 0.2 : 1;
        const wobble = Math.sin(simNowMs * 0.055) * 4;
        const bw = (lz.halfWidth * 1.15 + wobble) * widthScale;

        // Outer turquoise-gold beam aura
        const beamGrad = ctx.createLinearGradient(lz.x - bw, 0, lz.x + bw, 0);
        beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        beamGrad.addColorStop(0.22, 'rgba(34, 211, 238, 0.72)');
        beamGrad.addColorStop(0.42, 'rgba(253, 224, 71, 0.94)');
        beamGrad.addColorStop(0.5, '#ffffff');
        beamGrad.addColorStop(0.58, 'rgba(253, 224, 71, 0.94)');
        beamGrad.addColorStop(0.78, 'rgba(34, 211, 238, 0.72)');
        beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(lz.x - bw, topBeamY, bw * 2, beamH);

        // White-hot inner core
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(lz.x - Math.max(4, bw * 0.26), topBeamY, Math.max(8, bw * 0.52), beamH);

        // Artistic AI laser burst sprite overlay at muzzle & beam spine
        if (laserSpr) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.85 * widthScale;
          const muzzleSz = 92 * widthScale;
          ctx.drawImage(laserSpr, lz.x - muzzleSz / 2, topBeamY - muzzleSz * 0.3, muzzleSz, muzzleSz);
          ctx.drawImage(laserSpr, lz.x - bw * 1.35, topBeamY + 20, bw * 2.7, Math.min(260, beamH * 0.65));
          ctx.restore();
        }
        // Impact flare on barricade road
        const impactGrad = ctx.createRadialGradient(lz.x, VEHICLE_Y, 4, lz.x, VEHICLE_Y, 46 * widthScale);
        impactGrad.addColorStop(0, '#ffffff');
        impactGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.85)');
        impactGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = impactGrad;
        ctx.beginPath();
        ctx.arc(lz.x, VEHICLE_Y, 46 * widthScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Stone Guardian Giant Straight-Rolling Runic Boulder (true forward-rolling sphere kinematics)
  if (s.stoneBoulders && s.stoneBoulders.length > 0) {
    const boulderSpr = getSprite('guardian_boulder_fx');
    const wrapRad = (a) => {
      let r = (a + Math.PI) % (Math.PI * 2);
      if (r < 0) r += Math.PI * 2;
      return r - Math.PI;
    };
    const boulderFeatures = [
      // Pebble craters / dimples distributed across both hemispheres
      { kind: 'crater', lat: -0.78, lon: -0.52, r: 9.5 },
      { kind: 'crater', lat: -0.92, lon: 0.46, r: 6.5 },
      { kind: 'crater', lat: 0.72, lon: 0.48, r: 8.5 },
      { kind: 'crater', lat: 1.05, lon: -0.35, r: 7.0 },
      { kind: 'crater', lat: 2.05, lon: -0.25, r: 10.0 },
      { kind: 'crater', lat: 2.38, lon: 0.55, r: 7.5 },
      { kind: 'crater', lat: -2.18, lon: 0.15, r: 8.5 },
      { kind: 'crater', lat: -1.68, lon: -0.58, r: 6.2 },
      { kind: 'crater', lat: 2.86, lon: -0.45, r: 7.8 },
      { kind: 'crater', lat: -2.72, lon: 0.38, r: 8.0 },
      // Cute rounded moss tufts with tiny golden flowers matching Stone Guardian
      { kind: 'moss', lat: -0.82, lon: -0.18, r: 13.0, flower: true },
      { kind: 'moss', lat: 0.88, lon: 0.62, r: 12.0, flower: true },
      { kind: 'moss', lat: 2.15, lon: -0.55, r: 13.5, flower: true },
      { kind: 'moss', lat: -2.28, lon: 0.32, r: 11.5, flower: false },
      { kind: 'moss', lat: 2.95, lon: 0.18, r: 12.5, flower: true },
      // Small carved cracks
      { kind: 'crack', lat: -0.52, lon: 0.28, r: 15 },
      { kind: 'crack', lat: 0.65, lon: -0.42, r: 14 },
      { kind: 'crack', lat: 2.52, lon: 0.05, r: 16 },
      { kind: 'crack', lat: -1.95, lon: -0.18, r: 14 },
    ];
    for (let bi = 0; bi < s.stoneBoulders.length; bi++) {
      const bd = s.stoneBoulders[bi];
      const R = bd.radius;
      const roll = bd.rollAngle || 0;
      const bobY = -Math.abs(Math.sin(roll * 2)) * 2.2;
      const squash = Math.sin(roll * 2) * 0.016;

      ctx.save();
      // Subtle straight rolling path danger cue ahead of the giant boulder
      const trackTop = bd.y + R * 0.25;
      const trackBot = BARRICADE_Y;
      if (trackBot > trackTop) {
        const trackGrad = ctx.createLinearGradient(bd.x, trackTop, bd.x, trackBot);
        trackGrad.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
        trackGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.13)');
        trackGrad.addColorStop(1, 'rgba(239, 68, 68, 0.26)');
        ctx.fillStyle = trackGrad;
        ctx.fillRect(bd.x - R * 0.92, trackTop, R * 1.84, trackBot - trackTop);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.42)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.lineDashOffset = -(roll * R);
        ctx.beginPath();
        ctx.moveTo(bd.x - R * 0.92, trackTop);
        ctx.lineTo(bd.x - R * 0.92, trackBot);
        ctx.moveTo(bd.x + R * 0.92, trackTop);
        ctx.lineTo(bd.x + R * 0.92, trackBot);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Ground rolling dust streaks trailing straight behind the boulder
      const wakeLen = Math.min(130, 36 + bd.age * 110);
      const wakeGrad = ctx.createLinearGradient(bd.x, bd.y - wakeLen, bd.x, bd.y);
      wakeGrad.addColorStop(0, 'rgba(214, 194, 154, 0)');
      wakeGrad.addColorStop(1, 'rgba(214, 194, 154, 0.34)');
      ctx.fillStyle = wakeGrad;
      ctx.beginPath();
      ctx.roundRect(bd.x - R * 0.88, bd.y - wakeLen, R * 1.76, wakeLen, R * 0.45);
      ctx.fill();

      // Big heavy grounded contact shadow
      ctx.fillStyle = 'rgba(28, 16, 8, 0.42)';
      ctx.beginPath();
      ctx.ellipse(bd.x, bd.y + R * 0.84, R * 1.04, R * 0.33, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft warm amber runic halo
      const halo = ctx.createRadialGradient(bd.x, bd.y, R * 0.3, bd.x, bd.y, R * 1.48);
      halo.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bd.x, bd.y, R * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Sphere body with tiny rolling thump/squash
      ctx.translate(bd.x, bd.y + bobY);
      ctx.scale(1 + squash, 1 - squash);

      // Clip to exact circular boulder sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.clip();

      // Warm limestone base sphere matching guardian_boss_stone.jpg
      const baseGrad = ctx.createRadialGradient(-R * 0.34, -R * 0.36, R * 0.08, 0, 0, R * 1.06);
      baseGrad.addColorStop(0, '#efe5d4');
      baseGrad.addColorStop(0.45, '#cab9a3');
      baseGrad.addColorStop(0.82, '#9c8369');
      baseGrad.addColorStop(1, '#6f5139');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(-R, -R, R * 2, R * 2);

      // Project equatorial glowing carved rune band around lat = 0 (completes 1 full turn per 2*PI*R!)
      const bandCenterPhi = wrapRad(roll);
      const bandHalfSpan = 0.24;
      const topPhi = bandCenterPhi - bandHalfSpan;
      const botPhi = bandCenterPhi + bandHalfSpan;
      // Draw recessed stone rune belt slice-by-slice with exact spherical foreshortening
      if (Math.cos(bandCenterPhi) > -0.25) {
        const yTop = Math.cos(topPhi) >= 0 ? R * Math.sin(topPhi) : Math.sin(topPhi) > 0 ? R : -R;
        const yBot = Math.cos(botPhi) >= 0 ? R * Math.sin(botPhi) : Math.sin(botPhi) > 0 ? R : -R;
        const beltTop = Math.min(yTop, yBot);
        const beltBot = Math.max(yTop, yBot);
        if (beltBot - beltTop > 1.5 && Math.cos(bandCenterPhi) > -0.24) {
          ctx.save();
          // Curved belt ridge silhouette
          const beltGrad = ctx.createLinearGradient(-R, beltTop, R, beltBot);
          beltGrad.addColorStop(0, '#967c63');
          beltGrad.addColorStop(0.35, '#bfa88d');
          beltGrad.addColorStop(0.7, '#b1977b');
          beltGrad.addColorStop(1, '#6c4d35');
          ctx.fillStyle = beltGrad;
          ctx.fillRect(-R, beltTop, R * 2, beltBot - beltTop);

          // Sample crisp equatorial carved runes directly from the clean AI boulder sprite when facing forward
          const facing = Math.max(0, Math.cos(bandCenterPhi));
          if (boulderSpr && boulderSpr.width > 0 && facing > 0.08) {
            const sx = boulderSpr.width * 0.14;
            const sw = boulderSpr.width * 0.72;
            const sy = boulderSpr.height * 0.415;
            const sh = boulderSpr.height * 0.175;
            ctx.globalAlpha = Math.min(1, 0.35 + facing * 0.72);
            ctx.drawImage(boulderSpr, sx, sy, sw, sh, -R * 1.02, beltTop, R * 2.04, beltBot - beltTop);
            ctx.globalAlpha = 1;
          }

          // Top and bottom recessed groove outlines
          ctx.strokeStyle = '#5a3822';
          ctx.lineWidth = Math.max(1.5, 2.8 * Math.max(0.35, facing));
          ctx.beginPath();
          ctx.moveTo(-R, beltTop);
          ctx.lineTo(R, beltTop);
          ctx.moveTo(-R, beltBot);
          ctx.lineTo(R, beltBot);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw back-hemisphere decorative seam ring (at lat = PI) so front vs back is distinct
      const backRingPhi = wrapRad(roll + Math.PI);
      if (Math.cos(backRingPhi) > 0.05) {
        const ry = R * Math.sin(backRingPhi);
        const foreshorten = Math.cos(backRingPhi);
        ctx.save();
        ctx.strokeStyle = `rgba(92, 58, 34, ${(0.42 * foreshorten).toFixed(2)})`;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([10, 9]);
        ctx.beginPath();
        ctx.moveTo(-R, ry);
        ctx.lineTo(R, ry);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Draw spherical-projected craters, moss tufts, and stone cracks locked to exact rollAngle
      for (let fi = 0; fi < boulderFeatures.length; fi++) {
        const f = boulderFeatures[fi];
        const phi = wrapRad(f.lat + roll);
        const depth = Math.cos(phi);
        if (depth <= 0.06) continue;
        const py = R * Math.sin(phi);
        const maxChord = Math.sqrt(Math.max(0, 1 - Math.sin(phi) * Math.sin(phi)));
        const px = R * f.lon * (0.72 + 0.28 * maxChord);
        const scaleY = Math.max(0.16, depth);
        const fade = Math.min(1, depth * 1.45);
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, scaleY);
        ctx.globalAlpha = fade;
        if (f.kind === 'crater') {
          ctx.fillStyle = 'rgba(116, 86, 62, 0.32)';
          ctx.strokeStyle = 'rgba(78, 49, 29, 0.45)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, f.r, f.r * 0.78, -0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(248, 240, 224, 0.32)';
          ctx.beginPath();
          ctx.ellipse(-f.r * 0.25, -f.r * 0.2, f.r * 0.4, f.r * 0.25, -0.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.kind === 'moss') {
          ctx.fillStyle = '#5c9330';
          ctx.strokeStyle = '#3b2416';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(-f.r * 0.35, 1, f.r * 0.48, 0, Math.PI * 2);
          ctx.arc(f.r * 0.28, 2, f.r * 0.44, 0, Math.PI * 2);
          ctx.arc(0, -f.r * 0.18, f.r * 0.56, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#84c442';
          ctx.beginPath();
          ctx.arc(-f.r * 0.15, -f.r * 0.26, f.r * 0.32, 0, Math.PI * 2);
          ctx.arc(f.r * 0.24, -f.r * 0.05, f.r * 0.24, 0, Math.PI * 2);
          ctx.fill();
          if (f.flower) {
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(f.r * 0.15, -f.r * 0.14, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (f.kind === 'crack') {
          ctx.strokeStyle = 'rgba(78, 49, 29, 0.55)';
          ctx.lineWidth = 1.7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-f.r * 0.6, -f.r * 0.2);
          ctx.lineTo(-f.r * 0.1, f.r * 0.1);
          ctx.lineTo(f.r * 0.35, -f.r * 0.08);
          ctx.lineTo(f.r * 0.65, f.r * 0.24);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Cel-shaded static lighting overlay (stays fixed toward sun as boulder rolls!)
      const specGrad = ctx.createRadialGradient(-R * 0.36, -R * 0.38, R * 0.04, -R * 0.3, -R * 0.32, R * 0.65);
      specGrad.addColorStop(0, 'rgba(255, 250, 235, 0.42)');
      specGrad.addColorStop(1, 'rgba(255, 250, 235, 0)');
      ctx.fillStyle = specGrad;
      ctx.fillRect(-R, -R, R * 2, R * 2);

      const shadeGrad = ctx.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.45, 0, 0, R * 1.02);
      shadeGrad.addColorStop(0, 'rgba(62, 36, 18, 0)');
      shadeGrad.addColorStop(0.76, 'rgba(62, 36, 18, 0.16)');
      shadeGrad.addColorStop(1, 'rgba(48, 26, 12, 0.52)');
      ctx.fillStyle = shadeGrad;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.restore();

      // Chunky hand-drawn outer brown cartoon outline matching guardian_boss_stone.jpg
      ctx.strokeStyle = '#4a2b18';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }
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
      const deathSpriteKey = anim.bossSpriteKey || bossSpriteKey;
      if (!drawSpriteWithFlash(ctx, deathSpriteKey, -drawSize / 2, -drawSize / 2, drawSize, drawSize, strobe ? 0.85 : 0)) {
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
      drawNpcIcon(ctx, bv.npcId, 0, 0, HERO_DRAW_SIZE);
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

      const bx = Math.max(42, Math.min(WORLD_W - 42, bv.x - 4));
      const tailX = Math.max(bx - 24, Math.min(bx + 24, bv.x));
      const by = bv.y + hop - 38;
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(bx - 36, by - 13, 72, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tailX - 4, by + 11);
      ctx.lineTo(tailX + 2, by + 17);
      ctx.lineTo(tailX + 6, by + 11);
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
      ctx.ellipse(vx, vy + 21, 31 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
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

      // Caged villager uses the hero idle breathing: lower body stays planted,
      // no vertical vertical bob.
      const villagerBreathe = 0.5 - 0.5 * Math.cos((simNowMs / 2600) * Math.PI * 2);
      const villagerIdleSx = 1 + villagerBreathe * 0.025;
      const villagerIdleSy = 1 - villagerBreathe * 0.025;
      const cagedVillagerSize = Math.round(HERO_DRAW_SIZE * 0.88);
      ctx.save();
      ctx.translate(vx, vy + 3 + cagedVillagerSize / 2);
      ctx.scale(villagerIdleSx, villagerIdleSy);
      ctx.translate(0, -cagedVillagerSize / 2);
      drawNpcIcon(ctx, bv.npcId, 0, 0, cagedVillagerSize);
      ctx.restore();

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
          scaleX = 1 + sq * 0.14;
          scaleY = 1 - sq * 0.14;
          bounceY = sq * 4;
        } else {
          const rb = Math.sin(((sl - 0.34) / 0.66) * Math.PI);
          scaleX = 1 - rb * 0.04;
          scaleY = 1 + rb * 0.04;
          bounceY = -rb * 7;
        }
      }

      const cageSize = 74;
      ctx.save();
      ctx.translate(vx, vy + dropY + bounceY);
      ctx.rotate(tilt);
      ctx.scale(scaleX, scaleY);
      ctx.globalAlpha = bv.phase === 'casting' ? Math.min(1, 0.72 + fallP * 0.28) : 1;
      if (woodenCageSprite) {
        ctx.drawImage(woodenCageSprite, -cageSize / 2, -cageSize / 2, cageSize, cageSize);
      } else {
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-27, -28, 54, 56, 17);
        ctx.stroke();
      }
      ctx.restore();

      const badgeX = Math.max(ROAD_LEFT + 46, Math.min(ROAD_RIGHT - 46, vx));
      const badgeY = vy - 45;
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(badgeX - 46, badgeY - 10, 92, 20, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = `800 10px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        bv.phase === 'casting' ? '小心头顶！' : '击退首领营救',
        badgeX,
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
      drawNpcIcon(ctx, bv.npcId, bv.x, bv.y + jumpY, HERO_DRAW_SIZE);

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

  // Player Battle Hero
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

  // Movement sway: no foot animation, just a gentle lean + squash/lift.
  // Idle uses the same breathing track as the homeland NPC idle animation.
  const moveDelta = s.targetX - s.vehicleX;
  const isHeroMoving = !playerAnim && Math.abs(moveDelta) > 1.2;
  const moveDir = moveDelta < 0 ? -1 : 1;
  const walkPhase = Math.sin(simNowMs * 0.022);
  const breathe = 0.5 - 0.5 * Math.cos((simNowMs / 2600) * Math.PI * 2);
  const poseRot = isHeroMoving ? moveDir * (0.055 + walkPhase * 0.035) : 0;
  const poseSx = isHeroMoving ? 1.01 - Math.abs(walkPhase) * 0.03 : 1 + breathe * 0.025;
  const poseSy = isHeroMoving ? 0.97 + Math.abs(walkPhase) * 0.06 : 1 - breathe * 0.025;
  const poseTy = isHeroMoving ? -Math.abs(walkPhase) * 2.5 : 0;

  ctx.translate(s.vehicleX + vShakeX, VEHICLE_Y + bossWinBounce + vDrop + poseTy);
  if (vTilt !== 0) ctx.rotate(vTilt);

  if (s.endingAnim && s.endingAnim.type === 'boss_death' && s.endingAnim.elapsed >= 3.4) {
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, HERO_DRAW_SIZE * 0.2, HERO_DRAW_SIZE * 0.56, HERO_DRAW_SIZE * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ground contact shadow under hero's feet
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, HERO_DRAW_SIZE / 2 - 2, HERO_DRAW_SIZE * 0.28, HERO_DRAW_SIZE * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  // Battle hero sprite (falls back cleanly if still decoding)
  const isBurnedHero = Boolean(playerAnim && playerAnim.elapsed >= 1.15);
  const heroFlash = playerAnim
    ? (!isBurnedHero && Math.sin(playerAnim.elapsed * 32) > 0.4 ? 0.55 : 0)
    : Math.min(0.68, (s.heroHitFlash || 0) * 0.68);
  ctx.save();
  ctx.translate(0, HERO_DRAW_SIZE / 2);
  ctx.rotate(poseRot);
  ctx.scale(poseSx, poseSy);
  ctx.translate(0, -HERO_DRAW_SIZE / 2);
  if (!drawSpriteWithFlash(ctx, 'hero_battle', -HERO_DRAW_SIZE / 2, -HERO_DRAW_SIZE / 2, HERO_DRAW_SIZE, HERO_DRAW_SIZE, heroFlash, isBurnedHero)) {
    ctx.fillStyle = isBurnedHero ? '#64748b' : '#93c5fd';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -18, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-16, 8, 32, 42, 12);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  if (simNowMs < (s.invincibleUntil || 0)) {
    const domePulse = 0.72 + 0.25 * Math.sin(simNowMs * 0.014);
    ctx.save();
    ctx.strokeStyle = `rgba(52, 211, 153, ${domePulse.toFixed(2)})`;
    ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, '沙漏无敌', 0, -48, {
      font: `800 10px ${FONT_STACK}`,
      fill: '#6ee7b7',
      stroke: '#064e3b',
      lineWidth: 3,
    });
    ctx.restore();
  } else if (simNowMs < (s.frenzyUntil || 0)) {
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, HERO_DRAW_SIZE * 0.36, 36, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (simNowMs < (s.heroSlowUntil || 0)) {
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.92)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, HERO_DRAW_SIZE * 0.42, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, '减速中', 0, HERO_DRAW_SIZE * 0.42 + 16, {
      font: `800 10px ${FONT_STACK}`,
      fill: '#7dd3fc',
      stroke: '#0f172a',
      lineWidth: 3,
    });
    ctx.restore();
  }

  if (isBurnedHero) {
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

  // Siren Healing Bubble Burst & Water-Ripple VFX
  if (Array.isArray(s.bubbleVfx) && s.bubbleVfx.length > 0) {
    for (let i = 0; i < s.bubbleVfx.length; i++) {
      const fx = s.bubbleVfx[i];
      const p = 1 - Math.max(0, fx.life / Math.max(0.01, fx.maxLife));
      const alpha = Math.max(0, 1 - p);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (fx.kind === 'ring') {
        const curR = fx.r + (fx.maxR - fx.r) * (1 - Math.pow(1 - p, 2.2));
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = Math.max(1, fx.lw * (1 - p * 0.65));
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, curR, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.kind === 'droplet') {
        const dr = Math.max(1.2, fx.r * (1 - p * 0.35));
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, dr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(fx.x - dr * 0.32, fx.y - dr * 0.32, dr * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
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
        label = '防线崩溃 · 紧急撤离';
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

  // ===== 七日新鲜感：机制视觉光环（与 H5 一致，画在实体之上）=====
  if (mapCfg.id >= 2 && s.mech) {
    const nowMs = simNowMs;
    for (let i = 0; i < s.enemies.length; i++) {
      const e = s.enemies[i];
      const isBoss = e.kind === 'boss' || e.kind === 'miniboss';
      if (isBoss && !e.isPhantom && !e.bossInvulnerable && s.mech.bossShieldHp > 0) {
        const pulse = 0.55 + 0.25 * Math.sin(nowMs * 0.006);
        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(125, 211, 252, ${(pulse * 0.5).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (isBoss && !e.isPhantom && !e.bossInvulnerable && s.mech.reflectUntil > nowMs) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(nowMs * 0.002);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.lineWidth = 3;
        for (let k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.arc(0, 0, e.radius + 16, (k * Math.PI) / 3, (k * Math.PI) / 3 + 0.34);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (e.isPhantom) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (!isBoss && (e.shieldHp || 0) > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.9)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 6, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.restore();
      }
      if (!isBoss && e.burrowUntil && e.burrowUntil > nowMs) {
        ctx.save();
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 14, e.radius * 1.2, e.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (!isBoss && e.trait === 'exploder' && e.y > BARRICADE_Y - 150) {
        const blink = 0.5 + 0.5 * Math.sin(nowMs * 0.03);
        ctx.save();
        ctx.fillStyle = `rgba(251, 146, 60, ${(0.35 + blink * 0.5).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y - e.radius, 4 + blink * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // 第6关：治疗图腾——绿色水晶光环 + 引导进度环 + 回血十字
      if (e.isTotem) {
        const ph = e.healPhase || 0;
        const pulse = 0.6 + 0.3 * Math.sin(ph * 5);
        ctx.save();
        ctx.strokeStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 6 + k * 6, ph * 1.5 + k * 2, ph * 1.5 + k * 2 + 1.5);
          ctx.stroke();
        }
        const cp = e.channelProgress || 0;
        if (cp > 0) {
          ctx.strokeStyle = '#86efac';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 4, -Math.PI / 2, -Math.PI / 2 + cp * Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#86efac';
        for (let k = 0; k < 2; k++) {
          const fy = e.y - ((ph * 40 + k * 30) % 60);
          ctx.fillRect(e.x - 2, fy - 6, 4, 12);
          ctx.fillRect(e.x - 6, fy - 2, 12, 4);
        }
        ctx.restore();
      }
      if (!isBoss && e.markedUntil && e.markedUntil > nowMs) {
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (!isBoss && e.healer) {
        const hpulse = 0.45 + 0.3 * Math.sin(nowMs * 0.008 + e.id);
        ctx.save();
        ctx.strokeStyle = `rgba(74, 222, 128, ${hpulse.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (!isBoss && e.canRevive && !e.revived) {
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // 第6关：冲锋怪——橙色速度拖尾
      if (e.isRusher) {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(e.x - 7, e.y - e.radius);
        ctx.lineTo(e.x - 7, e.y - e.radius - 18);
        ctx.moveTo(e.x + 7, e.y - e.radius);
        ctx.lineTo(e.x + 7, e.y - e.radius - 18);
        ctx.stroke();
        ctx.restore();
      }
    }
    // 第6关：激光锁定（蓄力预警红柱 / 扫射红激光）
    if (s.mech.laserPhase && s.mech.laserPhase !== 'idle') {
      const m = s.mech;
      // 激光上下各留一个画布高度余量：从 -WORLD_H 到 2*WORLD_H，
      // 分辨率/缩放/顶部溢出怎么变都贯穿全屏，不会断在半空
      const beamTop = -WORLD_H;
      const beamH = WORLD_H * 3;
      const beamBottom = beamTop + beamH;
      ctx.save();
      if (m.laserPhase === 'warn') {
        const blink = 0.35 + 0.35 * Math.sin(nowMs * 0.018);
        const grad = ctx.createLinearGradient(m.laserX - 26, 0, m.laserX + 26, 0);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        grad.addColorStop(0.5, `rgba(239, 68, 68, ${blink.toFixed(2)})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(m.laserX - 26, beamTop, 52, beamH);
        ctx.strokeStyle = `rgba(254, 202, 202, ${(blink + 0.25).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(m.laserX, beamTop);
        ctx.lineTo(m.laserX, beamBottom);
        ctx.stroke();
      } else {
        // 亮红贯穿激光：穿透全屏直到战车脚下，让玩家清楚看到激光会扫过自己
        const grad = ctx.createLinearGradient(m.laserX - 22, 0, m.laserX + 22, 0);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        grad.addColorStop(0.5, 'rgba(254, 226, 226, 0.95)');
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(m.laserX - 22, beamTop, 44, beamH);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillRect(m.laserX - 3, beamTop, 6, beamH);
      }
      ctx.restore();
    }
  }

  ctx.restore();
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
    const stageStr =
      arena.mode === 'mine' && arena.mineTier
        ? `矿洞·${arena.mineTier.name}`
        : arena.mode === 'altar_trial' && arena.altarFloorCfg
          ? `守卫圣门·第${arena.altarFloorCfg.floor}层`
          : arena.mode === 'dungeon'
            ? `悬赏·${stage.bossName}`
            : `第${stage.globalStage}关${stage.isMajorBoss ? ' · 大Boss' : ''}`;
    const coinStr = String(arena.coinsEarned);
    // H5 顶部胶囊按内容自适应（px-3.5 / gap-3）；按文本宽度测量，保留安全上限避免与左右按钮/胶囊重叠
    ctx.font = `800 12px ${FONT_STACK}`;
    const stageTextW = ctx.measureText(stageStr).width;
    ctx.font = `800 12px ${FONT_NUM}`;
    const coinTextW = ctx.measureText(coinStr).width;
    const overdriveStr = arena.overdriveSec > 0 ? `狂暴${arena.overdriveSec}s` : '';
    const overdriveW = overdriveStr ? ctx.measureText(overdriveStr).width : 0;
    // H5: flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-slate-950/75 border border-slate-700
    // 外层 px-14(56px)：最大宽度 W-112；H5 无最小宽度，完全按内容自适应（不要 Math.max 撑宽）
    const contentW =
      14 + stageTextW + 12 + 16 + 4 + coinTextW + (overdriveStr ? 12 + overdriveW : 0) + 14;
    const pillW = Math.min(W - 112, contentW);
    const pillH = 30; // py-1.5(6) + text-xs line-height(16) + py-1.5(6) + border(2)
    const pillX = (W - pillW) / 2;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.75)'; // bg-slate-950/75
    ctx.strokeStyle = '#334155'; // border-slate-700
    ctx.lineWidth = 1; // H5 border 1px
    ctx.beginPath();
    ctx.roundRect(pillX, topY + 4, pillW, pillH, 12); // rounded-xl = 12px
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

  // Right HUD: Stats Button
  {
    ctx.textAlign = 'center';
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

    ctx.textAlign = 'left'; // 恢复，避免影响后续 HUD 绘制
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
    ctx.fillStyle = 'rgba(255, 248, 234, 0.96)';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(dx, dy, dw, dh, 14);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 12px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('实时伤害统计', dx + 12, dy + 18);

    ctx.font = `800 10px ${FONT_NUM}`;
    ctx.fillStyle = '#c2410c';
    ctx.fillText(`${arena.liveDps.toLocaleString()}/s`, dx + 92, dy + 18);

    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.fillStyle = '#7c4d25';
    ctx.textAlign = 'right';
    ctx.fillText('关闭', dx + dw - 12, dy + 18);
    hits.add(dx + dw - 48, dy, 48, 32, () => {
      arena.showStats = false;
    });

    ctx.strokeStyle = '#dfc39b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(dx + 12, dy + 32);
    ctx.lineTo(dx + dw - 12, dy + 32);
    ctx.stroke();

    const maxDmg = Math.max(1, ...rows.map((r) => r.damage));
    rows.forEach((st, idx) => {
      const ry = dy + 44 + idx * 34;
      ctx.font = `700 11px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.textAlign = 'left';
      ctx.fillText((HEROES[st.heroId] && HEROES[st.heroId].name) || st.heroId, dx + 12, ry);

      ctx.font = `800 11px ${FONT_NUM}`;
      ctx.fillStyle = '#c2410c';
      ctx.textAlign = 'right';
      ctx.fillText(`${st.damage.toLocaleString()} · ${(st.dps || 0).toLocaleString()}/s`, dx + dw - 12, ry);

      ctx.fillStyle = '#faeed6';
      ctx.strokeStyle = '#dfc39b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(dx + 12, ry + 9, dw - 24, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      const fw = Math.round(((dw - 24) * st.damage) / maxDmg);
      if (fw > 0) {
        ctx.beginPath();
        ctx.roundRect(dx + 12, ry + 9, fw, 7, 3.5);
        ctx.fill();
      }
    });
  }

  // 测试按钮（右下角）：直接胜利 / 直接失败，仅战斗进行中可见
  if (!arena.endResult && !arena.paused && !(arena.sim && arena.sim.endingAnim)) {
    const dbgH = 34;
    const dbgW = 84;
    const dbgGap = 8;
    const dbgRight = W - 12;
    const dbgY = botBase - dbgH;
    const loseX = dbgRight - dbgW;
    const winX = loseX - dbgGap - dbgW;

    const pyWin = draw3DButton(ctx, winX, dbgY, dbgW, dbgH, {
      radius: 10,
      topColor: '#34d399',
      bottomColor: '#059669',
      borderColor: '#064e3b',
      borderWidth: 2.2,
      lipColor: '#064e3b',
      lipDepth: 3,
      gloss: true,
    });
    const pyLose = draw3DButton(ctx, loseX, dbgY, dbgW, dbgH, {
      radius: 10,
      topColor: '#fb7185',
      bottomColor: '#e11d48',
      borderColor: '#4c0519',
      borderWidth: 2.2,
      lipColor: '#4c0519',
      lipDepth: 3,
      gloss: true,
    });
    drawOutlinedText(ctx, '直接胜利', winX + dbgW / 2, pyWin + dbgH / 2 + 0.5, {
      font: `800 13px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#064e3b',
      lineWidth: 2.6,
    });
    drawOutlinedText(ctx, '直接失败', loseX + dbgW / 2, pyLose + dbgH / 2 + 0.5, {
      font: `800 13px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#4c0519',
      lineWidth: 2.6,
    });
    ctx.textAlign = 'left';

    hits.add(winX, dbgY, dbgW, dbgH, () => {
      soundFX.playClick();
      arena.debugForceFinish(true);
    });
    hits.add(loseX, dbgY, dbgW, dbgH, () => {
      soundFX.playClick();
      arena.debugForceFinish(false);
    });
  }

  // Pause Modal（H5 新版暖色木质风）
  if (arena.paused && !arena.endResult) {
    ctx.fillStyle = 'rgba(36, 21, 12, 0.7)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const { mx, my, mw, mh } = computeModalBox(W, H, 312, 252, {
      minMarginX: 16,
      minTop: topY,
      maxBot: botBase,
    });
    ctx.fillStyle = 'rgba(74, 43, 19, 0.55)';
    ctx.beginPath();
    ctx.roundRect(mx, my + 5, mw, mh, 18);
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.font = `900 20px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'center';
    ctx.fillText('战斗已暂停', W / 2, my + 32);

    ctx.font = `700 12px ${FONT_NUM}`;
    ctx.fillStyle = '#7c4d25';
    const infoStr =
      arena.mode === 'mine' && arena.mineTier
        ? `废弃矿洞 · ${arena.mineTier.name} · 进度 ${arena.progressPct}% · 耐久 ${arena.barricadeHp}/${arena.maxBarricadeHp}`
        : arena.mode === 'altar_trial' && arena.altarFloorCfg
          ? `守卫圣门 · 第 ${arena.altarFloorCfg.floor} 层 · 首领击破 ${arena.progressPct}% · 耐久 ${arena.barricadeHp}/${arena.maxBarricadeHp}`
          : `第 ${stage.globalStage} 关 · 进度 ${arena.progressPct}% · 防线耐久 ${arena.barricadeHp}/${arena.maxBarricadeHp}`;
    const infoLines = wrapLines(ctx, infoStr, mw - 44);
    infoLines.forEach((ln, i) => ctx.fillText(ln, W / 2, my + 58 + i * 15));

    const btns = arena.mode === 'mine'
      ? [
          { label: '继续战斗', icon: 'play', top: '#fbbf24', bot: '#f59e0b', stroke: '#78350f', act: () => arena.togglePause() },
          { label: '撤退返回家园', icon: 'home', top: '#fb7185', bot: '#e11d48', stroke: '#4c0519', act: () => arena.onExitToLobby() },
        ]
      : arena.mode === 'altar_trial'
        ? [
            { label: '继续战斗', icon: 'play', top: '#fbbf24', bot: '#f59e0b', stroke: '#78350f', act: () => arena.togglePause() },
            { label: '重新挑战', icon: 'rotateCcw', top: '#784824', bot: '#4a2b13', stroke: '#2b180c', act: () => arena.initSimulation() },
            { label: '撤退返回圣坛', icon: 'home', top: '#fb7185', bot: '#e11d48', stroke: '#4c0519', act: () => arena.onExitToLobby() },
          ]
        : [
            { label: '继续战斗', icon: 'play', top: '#fbbf24', bot: '#f59e0b', stroke: '#78350f', act: () => arena.togglePause() },
            { label: '重新开始', icon: 'rotateCcw', top: '#784824', bot: '#4a2b13', stroke: '#2b180c', act: () => arena.initSimulation() },
            { label: '撤退返回主界面', icon: 'home', top: '#fb7185', bot: '#e11d48', stroke: '#4c0519', act: () => arena.onExitToLobby() },
          ];
    btns.forEach((b, idx) => {
      const by = my + 92 + idx * 48;
      const py = draw3DButton(ctx, mx + 20, by, mw - 40, 40, {
        radius: 12,
        topColor: b.top,
        bottomColor: b.bot,
        borderColor: '#4a2b13',
        borderWidth: 2.2,
        lipColor: '#4a2b13',
        lipDepth: 3,
        gloss: true,
      });
      drawVectorIcon(ctx, b.icon, W / 2 - 54, py + 20, 16, '#ffffff', 2.4);
      drawOutlinedText(ctx, b.label, W / 2 + 10, py + 20.5, {
        font: `800 13.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: b.stroke,
        lineWidth: 2.8,
      });
      hits.add(mx + 20, by, mw - 40, 43, () => {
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

    ctx.fillStyle = 'rgba(36, 21, 12, 0.78)';
    ctx.fillRect(0, 0, W, H);
    hits.add(0, 0, W, H, () => {});

    const stats = arena.damageStats || [];
    const rescuedNpcEntries = res.rescuedNpcs || [];
    const npcShardEntries = res.npcShardDrops
      ? Object.entries(res.npcShardDrops).filter(([, amt]) => amt > 0)
      : [];
    const tierOrder = { gold: 0, purple: 1, blue: 2, green: 3 };
    const materialDropEntries = res.materialDrops
      ? Object.entries(res.materialDrops)
          .filter(([, amt]) => Number(amt) > 0)
          .sort((a, b) => (tierOrder[a[0]] ?? 9) - (tierOrder[b[0]] ?? 9))
      : [];
    const bossCoreCfg =
      res.bossCoreDrop && MINE_BOSS_CORES[res.bossCoreDrop]
        ? MINE_BOSS_CORES[res.bossCoreDrop]
        : null;
    const unlockedHeroEntries = Array.isArray(res.unlockedHeroClasses)
      ? res.unlockedHeroClasses.filter((cid) => Boolean(HERO_CLASSES[cid]))
      : [];
    const altarRw = res.altarTrialRewards || null;
    const altarDropItems = altarRw
      ? [
          { key: 'shard_main', color: altarRw.mainColor, label: `${altarRw.mainColorName.slice(0, 2)}碎片`, amt: altarRw.mainShards },
          { key: 'shard_side', color: altarRw.sideColor, label: `${altarRw.sideColorName.slice(0, 2)}碎片`, amt: altarRw.sideShards },
          { key: 'dust', color: 'dust', label: '星纹粉尘', amt: altarRw.dustGain },
          ...(altarRw.coreGain > 0 ? [{ key: 'core', color: 'core', label: '星刻古石', amt: altarRw.coreGain }] : []),
        ]
      : [];
    const itemCount =
      unlockedHeroEntries.length +
      rescuedNpcEntries.length +
      npcShardEntries.length +
      materialDropEntries.length +
      altarDropItems.length +
      (bossCoreCfg ? 1 : 0);
    // H5: flex-wrap gap-2，w-13 h-13(52px)，弹窗内宽每行约 4 个
    const itemRows = itemCount > 0 ? Math.ceil(itemCount / 4) : 0;
    const itemBoxH = itemCount > 0 ? 36 + itemRows * 60 : 0;

    const desiredH = 268 + stats.length * 22 + (itemBoxH > 0 ? itemBoxH + 10 : 0);
    const { mx, my, mw, mh } = computeModalBox(W, H, 326, desiredH, {
      minMarginX: 12,
      minTop: topY,
      maxBot: botBase,
    });
    const cx = W / 2;

    // H5 新版：暖色羊皮纸卡片 + 棕色描边 + 厚重阴影
    ctx.fillStyle = 'rgba(74, 43, 19, 0.55)';
    ctx.beginPath();
    ctx.roundRect(mx, my + 5, mw, mh, 18);
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#5c3618';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 18);
    ctx.fill();
    ctx.stroke();

    // 顶部标题块
    const headH = 70;
    ctx.fillStyle = res.victory ? '#3d2312' : '#431b1b';
    ctx.strokeStyle = res.victory ? '#8b5a2b' : '#8b3a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx + 12, my + 12, mw - 24, headH, 12);
    ctx.fill();
    ctx.stroke();

    const isMineSettlement = arena.mode === 'mine' && Boolean(arena.mineTier);
    const isAltarTrialSettlement = arena.mode === 'altar_trial' && Boolean(arena.altarFloorCfg);
    const badgeText = isMineSettlement
      ? res.victory
        ? '采掘胜利'
        : '采掘撤离'
      : isAltarTrialSettlement
        ? res.victory
          ? altarRw && altarRw.isFirstClear
            ? '圣门首通'
            : '试炼胜利'
          : '试炼失败'
        : res.victory
          ? '胜利结算'
          : '失败结算';
    ctx.font = `800 10px ${FONT_STACK}`;
    const badgeW = ctx.measureText(badgeText).width + 16;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.roundRect(cx - badgeW / 2, my + 17, badgeW, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, cx, my + 24.5);

    ctx.font = `900 22px ${FONT_STACK}`;
    ctx.fillStyle = res.victory ? '#fcd34d' : '#fda4af';
    const settleTitle = isMineSettlement
      ? res.victory
        ? '矿洞晶石采掘成功！'
        : '携带部分晶矿撤离'
      : isAltarTrialSettlement
        ? res.victory
          ? '守卫圣门挑战成功！'
          : '守卫者击破了防线'
        : res.victory
          ? '防线守护成功！'
          : '防线被攻破了';
    ctx.fillText(settleTitle, cx, my + 48);

    ctx.font = `600 10px ${FONT_NUM}`;
    ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
    const sub = isMineSettlement
      ? `废弃矿洞 · ${arena.mineTier.name} · 进度 ${res.progressPct}% · 击退 ${res.kills} 怪`
      : isAltarTrialSettlement
        ? `守卫圣门 · 第 ${arena.altarFloorCfg.floor} 层（${stage.bossName}）· 击破进度 ${res.progressPct}%`
        : `第 ${stage.globalStage} 关（${mapCfg.name}）· 进度 ${res.progressPct}% · 击退 ${res.kills} 怪`;
    const subLines = wrapLines(ctx, sub, mw - 40);
    ctx.fillText(subLines[0] || '', cx, my + 68);

    // 金币 + 钻石（暖色卡片）
    const rwY = my + 90;
    const rwW = (mw - 44) / 2;
    [
      { type: 'coin', val: `+${res.coinsEarned}`, col: '#c2410c', x: mx + 14 },
      { type: 'gem', val: `+${res.gemsEarned || 0}`, col: '#047857', x: mx + 14 + rwW + 8 },
    ].forEach((rw) => {
      ctx.fillStyle = '#faeed6';
      ctx.strokeStyle = '#dfc39b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(rw.x, rwY, rwW, 42, 12);
      ctx.fill();
      ctx.stroke();
      drawResourceIcon(ctx, rw.type, rw.x + rwW / 2 - 20, rwY + 21, 22);
      ctx.font = `800 16px ${FONT_NUM}`;
      ctx.fillStyle = rw.col;
      ctx.textAlign = 'left';
      ctx.fillText(rw.val, rw.x + rwW / 2 - 2, rwY + 21.5);
    });

    const btnY = my + mh - 54;
    const scrollY = rwY + 50;
    const scrollH = Math.max(60, btnY - 10 - scrollY);
    const totalMiddleH =
      20 + stats.length * 21 + (itemBoxH > 0 ? itemBoxH + 10 : 0);
    const scrollOff = totalMiddleH > scrollH ? arena.settlementScroll.offset : 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(mx + 10, scrollY, mw - 20, scrollH);
    ctx.clip();

    // 武器输出贡献（H5: p-2.5 rounded-xl border-[1.5px] space-y-1.5 text-left）
    // H5 实际基线间距：标题(p-2.5=10 + 11px字基线≈12) → 标题底 + space-y-1.5(6)
    //   → 12px 行基线，标题到首行约 23px，行与行约 22px
    let curY = scrollY + 6 - scrollOff;
    const dmgBoxH = 36 + stats.length * 22;
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#b78958';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx + 14, curY, mw - 28, dmgBoxH, 12);
    ctx.fill();
    ctx.stroke();
    const dmgCardTop = curY;
    ctx.font = `900 11px ${FONT_STACK}`;
    ctx.fillStyle = '#4a2b13';
    ctx.textAlign = 'left';
    ctx.fillText('武器输出贡献', mx + 24, dmgCardTop + 23);
    stats.forEach((st, i) => {
      const lineY = dmgCardTop + 46 + i * 22;
      ctx.font = `700 12px ${FONT_STACK}`;
      ctx.fillStyle = '#2b180c';
      ctx.textAlign = 'left';
      ctx.fillText((HEROES[st.heroId] && HEROES[st.heroId].name) || st.heroId, mx + 24, lineY);
      ctx.font = `800 12px ${FONT_NUM}`;
      ctx.fillStyle = '#c2410c';
      ctx.textAlign = 'right';
      ctx.fillText(`${st.damage} 伤害`, mx + mw - 24, lineY);
    });
    curY = dmgCardTop + dmgBoxH + 6;

    // 统一「获得」稀有度卡片网格
    if (itemCount > 0) {
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = '#b78958';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mx + 14, curY, mw - 28, itemBoxH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 11px ${FONT_STACK}`;
      ctx.fillStyle = '#4a2b13';
      ctx.textAlign = 'left';
      ctx.fillText('获得', mx + 24, curY + 17);

      const rarityMap = { green: 'common', blue: 'uncommon', purple: 'epic', gold: 'rare' };
      const rarityBg = (rarity) => getRarityColors(rarity || 'common', true);
      // H5: w-13 h-13(52px) rounded-xl border-2 border-[#0b0d14] shadow-[0_2px_0_#0b0d14]
      //     容器 flex flex-wrap gap-2(8px)
      const cardSize = 52;
      const colGap = 8;
      const rowGap = 8;
      const cols = 4;
      const gridX = mx + 24;
      let idx = 0;
      const drawItemCard = (rarity, drawInner, tag, tagColor) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const bx = gridX + col * (cardSize + colGap);
        // H5: 标题 text-[11px] + mb-2(8px) → 网格起始约卡片顶 + 33
        const by = curY + 33 + row * (cardSize + rowGap);
        const [topC, midC, botC] = rarityBg(rarity);
        const grad = ctx.createLinearGradient(bx, by, bx, by + cardSize);
        grad.addColorStop(0, topC);
        grad.addColorStop(0.5, midC);
        grad.addColorStop(1, botC);
        // H5 卡片下方 2px 深色投影
        ctx.fillStyle = '#0b0d14';
        ctx.beginPath();
        ctx.roundRect(bx, by + 2, cardSize, cardSize, 12);
        ctx.fill();
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#0b0d14';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, cardSize, cardSize, 12);
        ctx.fill();
        ctx.stroke();
        // H5: radial-gradient circle at 50% 45%, rgba(255,255,255,0.28) -> transparent 68%
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(bx + 2, by + 2, cardSize - 4, cardSize - 4, 10);
        ctx.clip();
        const hiGrad = ctx.createRadialGradient(
          bx + cardSize / 2, by + cardSize * 0.45, 0,
          bx + cardSize / 2, by + cardSize * 0.45, cardSize * 0.5
        );
        hiGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
        hiGrad.addColorStop(0.68, 'rgba(255,255,255,0)');
        hiGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hiGrad;
        ctx.fillRect(bx, by, cardSize, cardSize);
        ctx.restore();
        drawInner(bx, by);
        if (tag) {
          // H5 NEW 角标：top-0 right-0, rounded-bl-md, rose-400→red-600 渐变，border-b/l #0b0d14
          ctx.font = `900 8px ${FONT_STACK}`;
          const tw = ctx.measureText(tag).width + 8;
          const tagY = by;
          const tagGrad = ctx.createLinearGradient(bx + cardSize - tw, tagY, bx + cardSize - tw, tagY + 13);
          tagGrad.addColorStop(0, '#fb7185');
          tagGrad.addColorStop(1, '#dc2626');
          ctx.fillStyle = tagGrad;
          ctx.beginPath();
          ctx.roundRect(bx + cardSize - tw, tagY, tw, 13, [0, 10, 0, 5]);
          ctx.fill();
          ctx.strokeStyle = '#0b0d14';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(bx + cardSize - tw, tagY + 13);
          ctx.lineTo(bx + cardSize, tagY + 13);
          ctx.moveTo(bx + cardSize - tw, tagY);
          ctx.lineTo(bx + cardSize - tw, tagY + 13);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tag, bx + cardSize - tw / 2, tagY + 7);
          ctx.textBaseline = 'alphabetic';
        }
        idx++;
      };

      // H5: 数量角标 absolute bottom-0.5 right-1 text-[11px] font-extrabold
      //      text-white text-stroke-dark（3.5px 深描边）
      const drawCountBadge = (bx, by, amt) => {
        ctx.save();
        ctx.font = `800 11px ${FONT_NUM}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#133942';
        ctx.strokeText(`×${amt}`, bx + cardSize - 4, by + cardSize - 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`×${amt}`, bx + cardSize - 4, by + cardSize - 5);
        ctx.restore();
      };

      // 剧情新解锁英雄（菲娜 / 羽汐 / 洛琳）
      unlockedHeroEntries.forEach((cid) => {
        const heroCfg = HERO_CLASSES[cid];
        drawItemCard(
          'epic',
          (bx, by) => {
            const avatar = getHeroClassAvatarImage(cid);
            if (avatar) {
              ctx.save();
              ctx.beginPath();
              ctx.roundRect(bx + 7, by + 5, cardSize - 14, cardSize - 18, 8);
              ctx.clip();
              drawCoverImage(ctx, avatar, bx + 7, by + 5, cardSize - 14, cardSize - 18);
              ctx.restore();
            }
            drawOutlinedText(ctx, heroCfg.name, bx + cardSize / 2, by + cardSize - 5, {
              font: `900 9px ${FONT_STACK}`,
              fill: '#ffffff',
              stroke: '#0b0d14',
              lineWidth: 2.6,
              align: 'center',
              baseline: 'alphabetic',
              maxWidth: cardSize - 4,
            });
          },
          '新英雄',
          heroCfg.accentColor
        );
      });

      // 新解救 NPC（H5: NpcAvatar 全身像 size=40 + NEW 角标）
      rescuedNpcEntries.forEach((npcId) => {
        const npc = NPCS[npcId];
        drawItemCard(
          (npc && npc.rarity) || 'common',
          (bx, by) => drawNpcIcon(ctx, npcId, bx + cardSize / 2, by + cardSize / 2, 40),
          'NEW',
          '#e11d48'
        );
      });
      // NPC 碎片（H5: NpcAvatar 全身像 size=40 + ShardIcon 13px 左上 + ×amt 右下）
      npcShardEntries.forEach(([npcId, amt]) => {
        const npc = NPCS[npcId];
        drawItemCard(
          (npc && npc.rarity) || 'common',
          (bx, by) => {
            drawNpcIcon(ctx, npcId, bx + cardSize / 2, by + cardSize / 2, 40);
            drawShardIcon(ctx, bx + 9, by + 9, 13);
            drawCountBadge(bx, by, amt);
          },
          null
        );
      });
      // Boss 核心掉落（蜂王核心 / 深海晶核）
      if (bossCoreCfg) {
        drawItemCard(
          bossCoreCfg.dropStage >= 10 ? 'epic' : 'rare',
          (bx, by) => {
            drawBossCoreIcon(ctx, bossCoreCfg.id, bx + cardSize / 2, by + cardSize / 2 - 4, 29);
            drawOutlinedText(ctx, bossCoreCfg.name, bx + cardSize / 2, by + cardSize - 5, {
              font: `900 8.5px ${FONT_STACK}`,
              fill: '#ffffff',
              stroke: '#0b0d14',
              lineWidth: 2.6,
              align: 'center',
              baseline: 'alphabetic',
              maxWidth: cardSize - 4,
            });
          },
          '核心',
          bossCoreCfg.accentColor
        );
      }
      // 矿洞强化材料掉落（绿色精铁 -> 金色神铸圣晶）
      materialDropEntries.forEach(([tier, amt]) => {
        drawItemCard(
          rarityMap[tier] || 'common',
          (bx, by) => {
            drawMaterialIcon(ctx, tier, bx + cardSize / 2, by + cardSize / 2 - 2, 34);
            drawCountBadge(bx, by, amt);
          },
          null
        );
      });
      // 守卫圣门符文试炼掉落（属性碎片 / 星纹粉尘 / 星刻古石）
      altarDropItems.forEach((it) => {
        const rarity = it.color === 'core' ? 'epic' : it.color === 'dust' ? 'rare' : 'common';
        const tint =
          it.color === 'red'
            ? '#fb7185'
            : it.color === 'blue'
              ? '#38bdf8'
              : it.color === 'gold'
                ? '#fbbf24'
                : it.color === 'dust'
                  ? '#c084fc'
                  : '#2dd4bf';
        const sprKey =
          it.color === 'red'
            ? 'altar_shard_red'
            : it.color === 'blue'
              ? 'altar_shard_blue'
              : it.color === 'gold'
                ? 'altar_shard_gold'
                : it.color === 'dust'
                  ? 'altar_dust'
                  : 'altar_core';
        const iconSpr = getSprite(sprKey);
        drawItemCard(
          rarity,
          (bx, by) => {
            const icx = bx + cardSize / 2;
            const icy = by + cardSize / 2 - 2;
            const iconSz = 36;
            if (iconSpr) {
              ctx.save();
              ctx.drawImage(iconSpr, icx - iconSz / 2, icy - iconSz / 2, iconSz, iconSz);
              ctx.restore();
            } else {
              ctx.save();
              ctx.fillStyle = tint;
              ctx.beginPath();
              ctx.arc(icx, icy, 13, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            drawCountBadge(bx, by, it.amt);
          },
          it.color === 'core' ? '古石' : null,
          tint
        );
      });
      curY += itemBoxH + 10;
    }

    ctx.restore();
    if (totalMiddleH > scrollH) {
      hits.addScroll(mx + 10, scrollY, mw - 20, scrollH, arena.settlementScroll, totalMiddleH - scrollH);
    }

    // 底部按钮
    const tutStep = (arena.save && arena.save.tutorialStep) || 'DONE';
    const isTutPost1 = tutStep === 'POST_1_RESCUE_COMIC' || (tutStep === 'STAGE_1' && res.victory);
    const isTutPost2 = tutStep === 'HOMELAND_2' || (tutStep === 'STAGE_2' && res.victory);
    const isTutEarlyDefeat =
      (tutStep === 'STAGE_1' || tutStep === 'STAGE_2' || tutStep === 'STAGE_3_LOSS') && !res.victory;
    const isTutPost3Win =
      tutStep === 'HOMELAND_3_ENCOURAGE' || (tutStep === 'STAGE_3_LOSS' && res.victory);
    const hasEscort =
      (res.rescuedNpcs && res.rescuedNpcs.length > 0) ||
      (arena.save && arena.save.pendingNpcWelcomes && arena.save.pendingNpcWelcomes.length > 0) ||
      (arena.save && arena.save.pendingFeatureUnlocks && arena.save.pendingFeatureUnlocks.length > 0);
    const isStage5FirstBossDefeat = Boolean(arena.stage5HpLock && !res.victory);

    if (isMineSettlement) {
      const mineCost = (arena.mineTier && arena.mineTier.staminaCost) || MINE_STAMINA_COST;
      const canReplayMine = Boolean(arena.onReplayMine) && ((arena.save && arena.save.stamina) || 0) >= mineCost;
      if (canReplayMine) {
        const btnW = (mw - 48) / 2;
        const pyLeft = draw3DButton(ctx, mx + 20, btnY, btnW, 40, {
          radius: 12,
          topColor: '#38bdf8',
          bottomColor: '#0284c7',
          borderColor: '#0f172a',
          borderWidth: 2.2,
          lipColor: '#075985',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, `再次采掘 (-${mineCost}体)`, mx + 20 + btnW / 2, pyLeft + 20.5, {
          font: `800 12.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#0c4a6e',
          lineWidth: 2.8,
        });
        hits.add(mx + 20, btnY, btnW, 43, () => {
          soundFX.playClick();
          arena.onReplayMine(arena.mineTier.id);
        });

        const pyRight = draw3DButton(ctx, mx + 20 + btnW + 8, btnY, btnW, 40, {
          radius: 12,
          topColor: '#fbbf24',
          bottomColor: '#f59e0b',
          borderColor: '#4a2b13',
          borderWidth: 2.2,
          lipColor: '#78350f',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, '返回家园', mx + 20 + btnW + 8 + btnW / 2, pyRight + 20.5, {
          font: `800 13.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#78350f',
          lineWidth: 2.8,
        });
        hits.add(mx + 20 + btnW + 8, btnY, btnW, 43, () => {
          soundFX.playClick();
          arena.onExitToLobby();
        });
      } else {
        const fullW = mw - 40;
        const py = draw3DButton(ctx, mx + 20, btnY, fullW, 40, {
          radius: 12,
          topColor: '#fbbf24',
          bottomColor: '#f59e0b',
          borderColor: '#4a2b13',
          borderWidth: 2.2,
          lipColor: '#4a2b13',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, '返回家园强化装备', mx + 20 + fullW / 2, py + 20.5, {
          font: `800 13.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#78350f',
          lineWidth: 2.8,
        });
        hits.add(mx + 20, btnY, fullW, 43, () => {
          soundFX.playClick();
          arena.onExitToLobby();
        });
      }
    } else if (isAltarTrialSettlement) {
      const canRetry = !res.victory && Boolean(arena.onRetryTrial);
      if (canRetry) {
        const btnW = (mw - 48) / 2;
        const pyLeft = draw3DButton(ctx, mx + 20, btnY, btnW, 40, {
          radius: 12,
          topColor: '#fbbf24',
          bottomColor: '#f59e0b',
          borderColor: '#4a2b13',
          borderWidth: 2.2,
          lipColor: '#78350f',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, '再战本层', mx + 20 + btnW / 2, pyLeft + 20.5, {
          font: `800 13.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#78350f',
          lineWidth: 2.8,
        });
        hits.add(mx + 20, btnY, btnW, 43, () => {
          soundFX.playClick();
          arena.onRetryTrial(arena.altarFloorCfg);
        });

        const pyRight = draw3DButton(ctx, mx + 20 + btnW + 8, btnY, btnW, 40, {
          radius: 12,
          topColor: '#784824',
          bottomColor: '#4a2b13',
          borderColor: '#4a2b13',
          borderWidth: 2.2,
          lipColor: '#2b180c',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, '返回圣坛', mx + 20 + btnW + 8 + btnW / 2, pyRight + 20.5, {
          font: `800 13.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: '#2b180c',
          lineWidth: 2.8,
        });
        hits.add(mx + 20 + btnW + 8, btnY, btnW, 43, () => {
          soundFX.playClick();
          arena.onExitToLobby();
        });
      } else {
        const fullW = mw - 40;
        const py = draw3DButton(ctx, mx + 20, btnY, fullW, 40, {
          radius: 12,
          topColor: res.victory ? '#4ade80' : '#fbbf24',
          bottomColor: res.victory ? '#16a34a' : '#f59e0b',
          borderColor: '#4a2b13',
          borderWidth: 2.2,
          lipColor: '#4a2b13',
          lipDepth: 3,
          gloss: true,
        });
        drawOutlinedText(ctx, '返回遗迹圣坛', mx + 20 + fullW / 2, py + 20.5, {
          font: `800 13.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: res.victory ? '#14532d' : '#78350f',
          lineWidth: 2.8,
        });
        hits.add(mx + 20, btnY, fullW, 43, () => {
          soundFX.playClick();
          arena.onExitToLobby();
        });
      }
    } else if (isTutPost1 || isTutPost2 || isTutEarlyDefeat || isTutPost3Win || isStage5FirstBossDefeat || hasEscort) {
      const fullW = mw - 40;
      const singleLabel = isTutPost1
        ? '回到家园（继续剧情）'
        : isTutPost2 || isTutPost3Win
          ? '回到家园小镇'
          : isTutEarlyDefeat
            ? '回到家园'
            : isStage5FirstBossDefeat
              ? '返回家园'
              : '护送新伙伴回镇';
      const guideArrowLabel = isTutPost1
        ? '胜利！点击按钮回到家园'
        : isTutPost2 || isTutPost3Win
          ? '胜利！点击按钮回到家园'
          : isTutEarlyDefeat
            ? '别灰心！点击按钮回到家园'
            : isStage5FirstBossDefeat
              ? '点击返回家园 · 提升战力再来挑战！'
              : null;
      const useGreen =
        isTutPost2 || isTutPost3Win || (!isTutPost1 && !isTutEarlyDefeat && !isStage5FirstBossDefeat && hasEscort);
      if (guideArrowLabel) {
        ctx.save();
        ctx.strokeStyle = isTutPost2 || isTutPost3Win ? '#6ee7b7' : '#fcd34d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(mx + 18, btnY - 2, fullW + 4, 44, 14);
        ctx.stroke();
        ctx.restore();
      }
      const py = draw3DButton(ctx, mx + 20, btnY, fullW, 40, {
        radius: 12,
        topColor: useGreen ? '#4ade80' : '#fbbf24',
        bottomColor: useGreen ? '#16a34a' : '#f59e0b',
        borderColor: '#4a2b13',
        borderWidth: 2.2,
        lipColor: '#4a2b13',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(ctx, singleLabel, mx + 20 + fullW / 2, py + 20.5, {
        font: `800 13.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: useGreen ? '#14532d' : '#78350f',
        lineWidth: 2.8,
      });
      if (guideArrowLabel) {
        drawTutorialGuideArrow(ctx, mx + 20 + fullW / 2, btnY - 4, guideArrowLabel, Date.now() / 1000, {
          maxW: W,
          bgColor: isTutPost2 || isTutPost3Win ? '#6ee7b7' : '#fde047',
          textColor: isTutPost2 || isTutPost3Win ? '#052e16' : '#0b0d14',
        });
      }
      hits.add(mx + 20, btnY, fullW, 43, () => {
        soundFX.playClick();
        arena.onExitToLobby();
      });
    } else {
      const btnW = (mw - 48) / 2;
      const isNext = res.victory && arena.mode === 'normal' && stage.globalStage < 30;
      const canAffordNormal =
        arena.mode !== 'normal' ||
        (arena.save && arena.save.tutorialStep !== 'DONE') ||
        ((arena.save && arena.save.stamina) || 0) >= BATTLE_STAMINA_COST;
      const pyLeft = draw3DButton(ctx, mx + 20, btnY, btnW, 40, {
        radius: 12,
        topColor: canAffordNormal ? '#fbbf24' : '#94a3b8',
        bottomColor: canAffordNormal ? '#f59e0b' : '#64748b',
        borderColor: canAffordNormal ? '#4a2b13' : '#334155',
        borderWidth: 2.2,
        lipColor: canAffordNormal ? '#4a2b13' : '#334155',
        lipDepth: 3,
        gloss: canAffordNormal,
      });
      drawOutlinedText(
        ctx,
        !canAffordNormal ? '体力不足' : isNext ? '下一关' : '再来一局',
        mx + 20 + btnW / 2,
        pyLeft + 20.5,
        {
          font: `800 13.5px ${FONT_STACK}`,
          fill: '#ffffff',
          stroke: canAffordNormal ? '#78350f' : '#334155',
          lineWidth: 2.8,
        }
      );
      hits.add(mx + 20, btnY, btnW, 43, () => {
        soundFX.playClick();
        if (arena.mode === 'normal') {
          arena.onNextStage(isNext ? stage.globalStage + 1 : stage.globalStage);
        } else {
          arena.initSimulation();
        }
      });

      const pyRight = draw3DButton(ctx, mx + 20 + btnW + 8, btnY, btnW, 40, {
        radius: 12,
        topColor: '#784824',
        bottomColor: '#4a2b13',
        borderColor: '#4a2b13',
        borderWidth: 2.2,
        lipColor: '#2b180c',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(ctx, '返回主界面', mx + 20 + btnW + 8 + btnW / 2, pyRight + 20.5, {
        font: `800 13.5px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#2b180c',
        lineWidth: 2.8,
      });
      hits.add(mx + 20 + btnW + 8, btnY, btnW, 43, () => {
        soundFX.playClick();
        arena.onExitToLobby();
      });
    }
  }
}

export {
  getBattleTransform,
  renderBattleWorld,
  renderBattleHud
};
