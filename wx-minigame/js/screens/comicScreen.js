const { COMIC_STORIES } = require('../data/gameData');
const {
  FONT_STACK,
  draw3DButton,
  drawCoverImage,
  drawOutlinedText,
  wrapLines,
} = require('../utils/canvasUi');
const { getImage, preloadAsset } = require('../utils/spriteLoader');
const { soundFX } = require('../utils/sound');

class ComicScreen {
  constructor(storyId, onComplete) {
    this.storyId = storyId === 'rescue' ? 'rescue' : 'intro';
    this.story = COMIC_STORIES[this.storyId] || COMIC_STORIES.intro;
    this.onComplete = onComplete;
    this.revealedCount = 1;
    this.animTime = 0;
    this.scrollState = { offset: 0, maxScroll: 0 };

    // Ensure comic panel images are requested immediately even if opened directly
    (this.story.panels || []).forEach((p) => {
      if (p && p.image) preloadAsset(p.image);
    });
  }

  update(dt) {
    this.animTime += dt;
  }

  _advanceOrFinish() {
    const total = (this.story.panels || []).length || 3;
    if (this.revealedCount < total) {
      soundFX.playClick();
      this.revealedCount += 1;
      // Smoothly nudge scroll downward when panel 3 appears on shorter viewports
      if (this.revealedCount >= 3 && this.scrollState.maxScroll > 0) {
        this.scrollState.offset = this.scrollState.maxScroll;
      }
      return;
    }
    soundFX.playChestUnlock();
    if (this.onComplete) this.onComplete();
  }

  render(ctx, W, H, hits, safeTop = 0, safeBot = 0) {
    hits.clear();

    const panels = this.story.panels || [];
    const total = panels.length;

    // Warm dark parchment-slate backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.5, '#1e1b2e');
    bg.addColorStop(1, '#111827');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial spotlight
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.35, 10, W * 0.5, H * 0.35, Math.max(W, H) * 0.65);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.10)');
    glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const headerTop = Math.max(10, safeTop + 8);
    const padX = 14;
    const cardW = W - padX * 2;

    // Header: Chapter Pill + Title + Skip Button
    ctx.save();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(padX, headerTop, 134, 21, 10.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = `800 10.5px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.story.subtitle, padX + 67, headerTop + 10.5);

    drawOutlinedText(ctx, this.story.title, padX, headerTop + 36, {
      font: `900 18px ${FONT_STACK}`,
      fill: '#fef08a',
      stroke: '#3b1e0a',
      lineWidth: 3.5,
      align: 'left',
      baseline: 'middle',
    });

    // Skip button
    const skipW = 62;
    const skipH = 28;
    const skipX = W - padX - skipW;
    const skipY = headerTop + 6;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(skipX, skipY, skipW, skipH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `800 11.5px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('跳过 ›', skipX + skipW / 2, skipY + skipH / 2);
    ctx.restore();

    // Footer CTA height
    const footerBot = H - Math.max(12, safeBot + 8);
    const btnH = 44;
    const btnY = footerBot - btnH - 4;
    const progressTextY = btnY - 12;

    // 3-panel body area
    const bodyTop = headerTop + 56;
    const bodyBot = progressTextY - 14;
    const bodyH = Math.max(240, bodyBot - bodyTop);
    const gapY = 10;

    // Compute comfortable panel height so all 3 fit cleanly or scroll cleanly on tiny screens
    const idealPanelH = Math.floor((bodyH - gapY * (total - 1)) / total);
    const panelH = Math.max(138, Math.min(200, idealPanelH));
    const totalContentH = total * panelH + (total - 1) * gapY;
    const maxScroll = Math.max(0, totalContentH - bodyH);

    // Register scroll & tap-anywhere fallback first
    if (maxScroll > 0) {
      hits.addScroll(padX, bodyTop, cardW, bodyH, this.scrollState, maxScroll);
    }
    hits.add(0, 0, W, H, () => this._advanceOrFinish(), 0);
    hits.add(skipX, skipY, skipW, skipH, () => {
      soundFX.playClick();
      if (this.onComplete) this.onComplete();
    }, 10);

    // Draw panels inside clipped viewport
    ctx.save();
    ctx.beginPath();
    ctx.rect(padX - 2, bodyTop - 2, cardW + 4, bodyH + 4);
    ctx.clip();

    const scrollOff = maxScroll > 0 ? this.scrollState.offset : 0;

    for (let i = 0; i < total; i++) {
      const panel = panels[i];
      const revealed = i < this.revealedCount;
      const py = bodyTop + i * (panelH + gapY) - scrollOff;
      if (py + panelH < bodyTop - 10 || py > bodyTop + bodyH + 10) continue;

      ctx.save();
      ctx.globalAlpha = revealed ? 1 : 0.34;

      // Parchment comic frame
      ctx.fillStyle = '#fff7e2';
      ctx.strokeStyle = '#3b1e0a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(padX, py, cardW, panelH, 16);
      ctx.fill();
      ctx.stroke();

      // Artwork region (top ~65% of panel)
      const capH = 42;
      const artX = padX + 5;
      const artY = py + 5;
      const artW = cardW - 10;
      const artH = panelH - capH - 8;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(artX, artY, artW, artH, 11);
      ctx.clip();

      const img = panel.image ? getImage(panel.image) : null;
      if (img) {
        drawCoverImage(ctx, img, artX, artY, artW, artH, 1.02);
      } else {
        const phGrad = ctx.createLinearGradient(artX, artY, artX, artY + artH);
        phGrad.addColorStop(0, '#334155');
        phGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = phGrad;
        ctx.fillRect(artX, artY, artW, artH);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = `700 12px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('漫画加载中...', artX + artW / 2, artY + artH / 2);
      }

      // Panel index pill top-left
      ctx.fillStyle = '#3b1e0a';
      ctx.beginPath();
      ctx.roundRect(artX + 6, artY + 6, 36, 19, 9.5);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = `900 10px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`第${i + 1}格`, artX + 24, artY + 15.5);

      // Speech bubble overlaid cleanly on top-right / bottom of art when revealed
      if (revealed && panel.bubble) {
        ctx.font = `800 10.5px ${FONT_STACK}`;
        const maxBubW = Math.min(230, artW - 56);
        const speakerPrefix = panel.speaker ? `${panel.speaker}：` : '';
        const bLines = wrapLines(ctx, speakerPrefix + panel.bubble, maxBubW - 16).slice(0, 2);
        const bubW = Math.min(
          maxBubW,
          Math.max(118, ...bLines.map((l) => ctx.measureText(l).width + 18))
        );
        const bubH = bLines.length === 1 ? 24 : 36;
        const bubX = artX + artW - bubW - 6;
        const bubY = artY + 6;

        ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
        ctx.strokeStyle = '#3b1e0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bubX, bubY, bubW, bubH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#3b1e0a';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        bLines.forEach((line, li) => {
          ctx.fillText(line, bubX + 9, bubY + (bLines.length === 1 ? 12.5 : 11 + li * 14));
        });
      }

      // Lock veil if not yet revealed
      if (!revealed) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.fillRect(artX, artY, artW, artH);
        ctx.fillStyle = '#fef3c7';
        ctx.font = `800 12px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('点击继续翻阅下一格…', artX + artW / 2, artY + artH / 2);
      }
      ctx.restore();

      // Narration caption strip at bottom of panel
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.roundRect(padX + 5, py + panelH - capH - 2, cardW - 10, capH - 3, 9);
      ctx.fill();

      ctx.fillStyle = '#3b1e0a';
      ctx.font = `700 10.5px ${FONT_STACK}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const capLines = wrapLines(ctx, panel.caption, cardW - 26).slice(0, 2);
      capLines.forEach((line, li) => {
        ctx.fillText(line, padX + 12, py + panelH - capH + (capLines.length === 1 ? 17 : 10 + li * 14));
      });

      ctx.restore();
    }
    ctx.restore();

    // Progress indicator dots & text
    ctx.save();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `700 11px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const stepHint =
      this.revealedCount < total
        ? `点击画面查看下一格 (${this.revealedCount}/${total})`
        : '故事已全部展开 · 点击下方按钮出发！';
    ctx.fillText(stepHint, W / 2, progressTextY);
    ctx.restore();

    // Primary CTA Button
    const ctaText =
      this.revealedCount < total
        ? `下一格 (${this.revealedCount}/${total})`
        : this.story.ctaLabel;
    const isFinal = this.revealedCount >= total;
    const btnW = Math.min(310, W - 32);
    const btnX = Math.round((W - btnW) / 2);
    draw3DButton(ctx, btnX, btnY, btnW, btnH, {
      radius: 15,
      topColor: isFinal ? '#4ade80' : '#fde047',
      midColor: isFinal ? '#22c55e' : '#fbbf24',
      bottomColor: isFinal ? '#15803d' : '#d97706',
      borderColor: '#3b1e0a',
      borderWidth: 2.8,
      lipColor: isFinal ? '#14532d' : '#78350f',
      lipDepth: 4,
      gloss: true,
    });
    drawOutlinedText(ctx, ctaText, btnX + btnW / 2, btnY + btnH / 2, {
      font: `900 15px ${FONT_STACK}`,
      fill: '#ffffff',
      stroke: '#3b1e0a',
      lineWidth: 3.2,
    });
    hits.add(btnX, btnY, btnW, btnH, () => this._advanceOrFinish(), 15);
  }
}

module.exports = { ComicScreen };
