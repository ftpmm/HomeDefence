const { GAME_IMAGES } = require('../data/gameData');
const { getImage, preloadAsset } = require('../utils/spriteLoader');
const { soundFX } = require('../utils/sound');
const {
  FONT_STACK,
  draw3DButton,
  drawCoverImage,
  drawOutlinedText,
  makeLinearGradient,
} = require('../utils/canvasUi');

class SplashScreen {
  constructor(onContinue) {
    this.onContinue = onContinue;
    this.elapsed = 0;
    this.done = false;
    this.pressed = false;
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
    if (this.elapsed >= 3.6 && !this.done) {
      this.done = true;
      this.onContinue();
    }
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
      drawOutlinedText(ctx, '家园防御战', W / 2, H / 2, {
        font: `800 26px ${FONT_STACK}`,
      });
    }

    // Top scrim
    const topScrimH = 128 + safeTop;
    ctx.fillStyle = makeLinearGradient(ctx, 0, 0, 0, topScrimH, [
      [0, 'rgba(2, 6, 23, 0.65)'],
      [1, 'rgba(2, 6, 23, 0)'],
    ]);
    ctx.fillRect(0, 0, W, topScrimH);

    // Bottom scrim
    const botScrimH = 176 + safeBottom;
    ctx.fillStyle = makeLinearGradient(ctx, 0, H - botScrimH, 0, H, [
      [0, 'rgba(2, 6, 23, 0)'],
      [0.45, 'rgba(2, 6, 23, 0.52)'],
      [1, 'rgba(2, 6, 23, 0.90)'],
    ]);
    ctx.fillRect(0, H - botScrimH, W, botScrimH);

    // Top Title Emblem
    const emblemW = 224;
    const emblemH = 54;
    const emblemX = (W - emblemW) / 2;
    const emblemY = Math.max(26, safeTop + 14);
    draw3DButton(ctx, emblemX, emblemY, emblemW, emblemH, {
      radius: 16,
      topColor: '#fcd34d',
      midColor: '#fbbf24',
      bottomColor: '#f97316',
      borderColor: '#451a03',
      borderWidth: 3,
      lipColor: '#451a03',
      lipDepth: 6,
    });
    drawOutlinedText(ctx, '家园防御战', W / 2, emblemY + emblemH / 2 + 1, {
      font: `800 30px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#0b0d14',
      lineWidth: 5,
    });

    // Bottom Enter Button
    const btnW = 216;
    const btnH = 52;
    const btnX = (W - btnW) / 2;
    const botOffset = Math.round(safeBottom * 0.6);
    const btnY = H - 102 - botOffset;
    const py = draw3DButton(ctx, btnX, btnY, btnW, btnH, {
      radius: 16,
      topColor: '#fcd34d',
      bottomColor: '#f59e0b',
      borderColor: '#451a03',
      borderWidth: 3,
      lipColor: '#451a03',
      lipDepth: 5,
      pressed: this.pressed,
    });
    ctx.font = `800 18px ${FONT_STACK}`;
    ctx.fillStyle = '#020617';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('点击进入游戏', W / 2, py + btnH / 2 + 1);

    ctx.font = `600 12px ${FONT_STACK}`;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.fillText('正版防线守护 · 正在载入资源...', W / 2, H - 24 - botOffset);

    // Whole screen tappable
    hits.add(0, 0, W, H, () => this._triggerContinue());
  }
}

module.exports = { SplashScreen };
