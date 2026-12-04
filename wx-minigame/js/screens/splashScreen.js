const { GAME_IMAGES } = require('../data/gameData');
const { getImage, preloadAsset } = require('../utils/spriteLoader');
const { soundFX } = require('../utils/sound');
const {
  FONT_STACK,
  drawCoverImage,
  drawOutlinedText,
  makeLinearGradient,
} = require('../utils/canvasUi');

const ART_CHARS = [
  { char: '怪', dx: -124, dy: 4, rot: -0.085, size: 35 },
  { char: '物', dx: -74, dy: 0, rot: -0.035, size: 37 },
  { char: '别', dx: -24, dy: -3, rot: 0.03, size: 39 },
  { char: '想', dx: 26, dy: -3, rot: -0.03, size: 39 },
  { char: '靠', dx: 76, dy: 0, rot: 0.035, size: 37 },
  { char: '近', dx: 126, dy: 4, rot: 0.085, size: 35 },
];

class SplashScreen {
  constructor(onContinue) {
    this.onContinue = onContinue;
    this.elapsed = 0;
    this.done = false;
    this.dotTimer = 0;
    this.dotCount = 1;
    preloadAsset(GAME_IMAGES.splashKeyArt);
  }

  _triggerContinue() {
    if (this.done) return;
    this.done = true;
    soundFX.playClick();
    this.onContinue();
  }

  update(dt) {
    this.elapsed += dt;
    this.dotTimer += dt;
    if (this.dotTimer >= 0.38) {
      this.dotTimer -= 0.38;
      this.dotCount = (this.dotCount % 3) + 1;
    }
    if (this.elapsed >= 3.0 && !this.done) {
      this.done = true;
      this.onContinue();
    }
  }

  _drawSparkle(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.3, cy - r * 0.3);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx + r * 0.3, cy + r * 0.3);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.3, cy + r * 0.3);
    ctx.lineTo(cx - r, cy);
    ctx.lineTo(cx - r * 0.3, cy - r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    const keyArt = getImage(GAME_IMAGES.splashKeyArt);
    if (keyArt) {
      drawCoverImage(ctx, keyArt, 0, 0, W, H, 1);
    } else {
      ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, H, [
        [0, '#075985'],
        [0.5, '#b45309'],
        [1, '#0f172a'],
      ]);
      ctx.fillRect(0, 0, W, H);
      drawOutlinedText(ctx, '怪物别想靠近', W / 2, H / 2, {
        font: `900 28px ${FONT_STACK}`,
      });
    }

    // Top scrim
    const topScrimH = 136 + safeTop;
    ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, topScrimH, [
      [0, 'rgba(2, 6, 23, 0.60)'],
      [1, 'rgba(2, 6, 23, 0)'],
    ]);
    ctx.fillRect(0, 0, W, topScrimH);

    // Bottom scrim
    const botScrimH = 128 + safeBottom;
    ctx.fillStyle = makeLinearGradient(ctx, 0, H - botScrimH, 0, H, [
      [0, 'rgba(2, 6, 23, 0)'],
      [0.5, 'rgba(2, 6, 23, 0.45)'],
      [1, 'rgba(2, 6, 23, 0.88)'],
    ]);
    ctx.fillRect(0, H - botScrimH, W, botScrimH);

    // Artistic Title Emblem: 怪物别想靠近
    const cx = W / 2;
    const floatDy = Math.sin(this.elapsed * 2.4) * 3;
    const emblemScale = Math.min(1.02, (W - 28) / 348);
    const titleY = Math.max(58, safeTop + 50) + floatDy;

    ctx.save();
    ctx.translate(cx, titleY);
    ctx.scale(emblemScale, emblemScale);

    // Warm halo glow
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 168);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
    glow.addColorStop(0.65, 'rgba(249, 115, 22, 0.14)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 0, 168, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ribbon banner backing
    const drawRibbonPath = (dy) => {
      ctx.beginPath();
      ctx.moveTo(-152, -8 + dy);
      ctx.quadraticCurveTo(0, -34 + dy, 152, -8 + dy);
      ctx.lineTo(138, 22 + dy);
      ctx.quadraticCurveTo(0, 0 + dy, -138, 22 + dy);
      ctx.closePath();
    };
    drawRibbonPath(4);
    ctx.fillStyle = '#451a03';
    ctx.fill();

    drawRibbonPath(0);
    ctx.fillStyle = makeLinearGradient(ctx, 0, -24, 0, 22, [
      [0, '#fbbf24'],
      [0.55, '#f59e0b'],
      [1, '#c2410c'],
    ]);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();

    // Inner ribbon highlight
    ctx.beginPath();
    ctx.moveTo(-138, -5);
    ctx.quadraticCurveTo(0, -28, 138, -5);
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.72)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Top mini crown star
    ctx.save();
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 13 : 6;
      const px = Math.cos(ang) * rad;
      const py = -29 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Layered Cartoon Art Characters
    ART_CHARS.forEach((item) => {
      ctx.save();
      ctx.translate(item.dx, item.dy);
      ctx.rotate(item.rot);
      ctx.font = `900 ${item.size}px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;

      // 3D extrusion shadow
      ctx.strokeStyle = '#3a0d02';
      ctx.fillStyle = '#3a0d02';
      ctx.lineWidth = 9;
      ctx.strokeText(item.char, 0, 4.5);
      ctx.fillText(item.char, 0, 4.5);

      // Heavy outer cartoon border
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 8;
      ctx.strokeText(item.char, 0, 0);

      // Warm gold-cream gradient face
      ctx.fillStyle = makeLinearGradient(ctx, 0, -item.size * 0.45, 0, item.size * 0.45, [
        [0, '#ffffff'],
        [0.34, '#fef08a'],
        [0.72, '#fbbf24'],
        [1, '#f97316'],
      ]);
      ctx.fillText(item.char, 0, 0);
      ctx.restore();
    });

    // Corner sparkles
    this._drawSparkle(ctx, -158, -14, 9, '#fef08a');
    this._drawSparkle(ctx, 158, -15, 9, '#fef08a');
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-140, 26, 2.5, 0, Math.PI * 2);
    ctx.arc(140, 26, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Bottom Resource Loading Indicator Only
    const botOffset = Math.round(safeBottom * 0.65);
    const barW = 176;
    const barH = 6;
    const barX = (W - barW) / 2;
    const barY = H - 46 - botOffset;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.68)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 3);
    ctx.fill();
    ctx.stroke();

    const pct = Math.min(1, Math.max(0.15, this.elapsed / 3.0));
    const fillW = Math.round((barW - 2) * pct);
    ctx.fillStyle = makeLinearGradient(ctx, barX, barY, barX + barW, barY, [
      [0, '#fcd34d'],
      [0.6, '#fde047'],
      [1, '#22d3ee'],
    ]);
    ctx.beginPath();
    ctx.roundRect(barX + 1, barY + 1, fillW, barH - 2, 2);
    ctx.fill();

    drawOutlinedText(ctx, `正在载入资源${'.'.repeat(this.dotCount)}`, W / 2, H - 24 - botOffset, {
      font: `700 12px ${FONT_STACK}`,
      fill: 'rgba(241, 245, 249, 0.96)',
      stroke: 'rgba(2, 6, 23, 0.9)',
      lineWidth: 2.5,
    });

    // Keep whole screen tappable to skip wait smoothly
    hits.add(0, 0, W, H, () => this._triggerContinue());
  }
}

module.exports = { SplashScreen };
