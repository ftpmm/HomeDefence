const { GAME_IMAGES } = require('../data/gameData');
const { getImage, preloadAsset, preloadBiomeSprites } = require('../utils/spriteLoader');
const { FONT_NUM, FONT_STACK, drawCoverImage, drawOutlinedText } = require('../utils/canvasUi');

class LoadingScreen {
  constructor({ label, durationMs, preloadUrls, biomeType, onComplete }) {
    this.label = label || '正在准备战车与英雄防线';
    this.durationMs = durationMs || 1100;
    this.onComplete = onComplete;
    this.elapsed = 0;
    this.progress = 0;
    this.dotTimer = 0;
    this.dotCount = 1;
    this.assetsReady = false;
    this.completedTasks = 0;
    this.totalTasks = 0;
    this.done = false;
    this.finishPause = 0;

    const urls = Array.from(new Set([GAME_IMAGES.loadingForestBee, ...(preloadUrls || [])].filter(Boolean)));
    this.totalTasks = urls.length + (biomeType ? 1 : 0);
    if (this.totalTasks === 0) {
      this.assetsReady = true;
    } else {
      const markDone = () => {
        this.completedTasks += 1;
        if (this.completedTasks >= this.totalTasks) {
          this.assetsReady = true;
        }
      };
      urls.forEach((u) => preloadAsset(u).then(markDone));
      if (biomeType) {
        preloadBiomeSprites(biomeType).then(markDone);
      }
    }
  }

  update(dt) {
    if (this.done) return;
    this.elapsed += dt * 1000;
    this.dotTimer += dt;
    if (this.dotTimer >= 0.32) {
      this.dotTimer -= 0.32;
      this.dotCount = (this.dotCount % 3) + 1;
    }

    const timeRatio = Math.min(1, this.elapsed / this.durationMs);
    const assetRatio = this.totalTasks > 0 ? this.completedTasks / this.totalTasks : 1;

    if (this.assetsReady && timeRatio >= 1) {
      this.progress = 100;
      this.finishPause += dt;
      if (this.finishPause >= 0.12) {
        this.done = true;
        this.onComplete();
      }
      return;
    }

    const blended = Math.min(timeRatio * 0.55 + assetRatio * 0.45, this.assetsReady ? 0.99 : 0.94);
    this.progress = Math.min(99, Math.round(blended * 100));
  }

  render(ctx, W, H, hits) {
    hits.clear();

    // Base cyan backdrop (#69DFE6)
    ctx.fillStyle = '#69DFE6';
    ctx.fillRect(0, 0, W, H);

    // Repeating rotated (-18 deg) white armored-buggy pattern
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.translate(W / 2, H / 2);
    ctx.rotate((-18 * Math.PI) / 180);
    ctx.fillStyle = '#ffffff';
    const step = 110;
    for (let py = -H; py <= H; py += step) {
      for (let px = -W; px <= W; px += step) {
        ctx.beginPath();
        ctx.roundRect(px + 30, py + 34, 44, 32, 9);
        ctx.roundRect(px + 46, py + 20, 12, 16, 4);
        ctx.roundRect(px + 23, py + 38, 9, 12, 3);
        ctx.roundRect(px + 72, py + 38, 9, 12, 3);
        ctx.roundRect(px + 23, py + 54, 9, 12, 3);
        ctx.roundRect(px + 72, py + 54, 9, 12, 3);
        ctx.fill();
      }
    }
    ctx.restore();

    // Center 4:3 Illustration Frame
    const frameH = Math.round(W * 0.75);
    const frameY = Math.round((H - frameH - 135) / 2);

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, frameY + 6, W, frameH);
    const loadingArt = getImage(GAME_IMAGES.loadingForestBee);
    ctx.beginPath();
    ctx.rect(0, frameY, W, frameH);
    ctx.clip();
    if (loadingArt) {
      drawCoverImage(ctx, loadingArt, 0, frameY, W, frameH, 1);
    } else {
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, frameY, W, frameH);
      drawOutlinedText(ctx, '奇幻森林整备中', W / 2, frameY + frameH / 2, {
        font: `800 20px ${FONT_STACK}`,
      });
    }
    ctx.restore();

    // 4px top/bottom borders (#1f4d57)
    ctx.fillStyle = '#1f4d57';
    ctx.fillRect(0, frameY, W, 4);
    ctx.fillRect(0, frameY + frameH - 4, W, 4);

    // Loading text & progress bar
    const textY = frameY + frameH + 40;
    drawOutlinedText(ctx, `loading${'.'.repeat(this.dotCount)}`, W / 2, textY, {
      font: `800 30px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#0b0d14',
      lineWidth: 5,
    });

    const barW = 256;
    const barH = 14;
    const barX = (W - barW) / 2;
    const barY = textY + 32;

    ctx.fillStyle = 'rgba(26, 82, 94, 0.45)';
    ctx.strokeStyle = '#16424d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 7);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(0, Math.round(((barW - 4) * this.progress) / 100));
    if (fillW > 0) {
      const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
      grad.addColorStop(0, '#fcd34d');
      grad.addColorStop(1, '#facc15');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(barX + 2, barY + 2, fillW, barH - 4, 5);
      ctx.fill();
    }

    ctx.font = `700 12px ${FONT_STACK}`;
    ctx.fillStyle = '#133b45';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.progress < 100 ? this.label : '资源加载完成，即将进入...', barX, barY + 28);

    ctx.font = `800 12px ${FONT_NUM}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${this.progress}%`, barX + barW, barY + 28);
  }
}

module.exports = { LoadingScreen };
