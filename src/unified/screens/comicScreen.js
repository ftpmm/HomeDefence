import { COMIC_STORIES } from "../data/gameData";
import { soundFX } from "../utils/sound";
import { getComicCtaButton, getImage } from "../utils/spriteLoader";
import { FONT_STACK, draw3DButton, drawCoverImage, drawOutlinedText, makeLinearGradient, wrapLines } from "../utils/canvasUi";
import { advanceTypewriter, completeTypewriter, createTypewriterState, sliceWrappedLinesByCount } from "../utils/typewriter";

function parseClipPolygon(clipPath) {
  if (!clipPath || typeof clipPath !== 'string') return null;
  const match = clipPath.match(/polygon\(([^)]+)\)/i);
  if (!match) return null;
  const pts = [];
  const parts = match[1].split(',');
  for (let i = 0; i < parts.length; i++) {
    const tokens = parts[i].trim().split(/\s+/);
    if (tokens.length >= 2) {
      const xPct = parseFloat(tokens[0]);
      const yPct = parseFloat(tokens[1]);
      if (!Number.isNaN(xPct) && !Number.isNaN(yPct)) {
        pts.push({ xPct, yPct });
      }
    }
  }
  return pts.length >= 3 ? pts : null;
}

class ComicScreen {
  constructor(storyId, onComplete, options = {}) {
    this.storyId = storyId || 'intro';
    this.story = COMIC_STORIES[this.storyId] || COMIC_STORIES.intro;
    this.onComplete = onComplete;
    this.onPageChange = options && typeof options.onPageChange === 'function' ? options.onPageChange : null;

    const maxIdx = Math.max(0, this.story.pages.length - 1);
    const rawPage = options && typeof options.initialPage === 'number' ? Math.floor(options.initialPage) : 0;
    this.pageIdx = Math.max(0, Math.min(maxIdx, rawPage));
    this.revealedPanels = 1;
    this.revealedBubbles = 0;
    this.autoBubbleTimer = 0;
    this.panelPopTimer = 0;
    this.bubblePopTimer = 0;
    this.ctaPopTimer = 0;
    this.animTime = 0;
    this.bubbleTypewriters = {};
  }

  get currentPage() {
    return this.story.pages[this.pageIdx] || this.story.pages[0];
  }

  get isLastPage() {
    return this.pageIdx >= this.story.pages.length - 1;
  }

  _bubbleKey(idx) {
    return `${this.pageIdx}_${idx}`;
  }

  _getBubbleTypewriter(idx, createIfMissing = true) {
    const panel = (this.currentPage.panels || [])[idx];
    if (!panel || !panel.bubble) return null;
    const key = this._bubbleKey(idx);
    if (!this.bubbleTypewriters[key] && createIfMissing) {
      this.bubbleTypewriters[key] = createTypewriterState(key, panel.bubble.text || '');
    }
    return this.bubbleTypewriters[key] || null;
  }

  _completeOlderBubbles(upToExclusive) {
    for (let i = 0; i < upToExclusive; i++) {
      const tw = this._getBubbleTypewriter(i, true);
      if (tw && !tw.completed) completeTypewriter(tw);
    }
  }

  get _isLatestBubbleTyped() {
    if (this.revealedBubbles <= 0) return false;
    const idx = this.revealedBubbles - 1;
    const panel = (this.currentPage.panels || [])[idx];
    if (!panel || !panel.bubble) return true;
    const tw = this._getBubbleTypewriter(idx, false);
    return Boolean(tw && tw.completed);
  }

  get isPageComplete() {
    const total = this.currentPage.panels.length;
    return (
      this.revealedPanels >= total &&
      this.revealedBubbles >= total &&
      this._isLatestBubbleTyped
    );
  }

  update(dt) {
    this.animTime += dt;
    this.panelPopTimer = Math.min(1, this.panelPopTimer + dt * 3.5);
    this.bubblePopTimer = Math.min(1, this.bubblePopTimer + dt * 4.5);
    if (this.isPageComplete) {
      this.ctaPopTimer = Math.min(1, this.ctaPopTimer + dt * 3.2);
    }

    if (this.revealedBubbles < this.revealedPanels) {
      this.autoBubbleTimer += dt;
      if (this.autoBubbleTimer >= 1.4) {
        this.autoBubbleTimer = 0;
        this.revealedBubbles = this.revealedPanels;
        this.bubblePopTimer = 0;
        this._completeOlderBubbles(this.revealedBubbles - 1);
        this._getBubbleTypewriter(this.revealedBubbles - 1, true);
      }
    } else {
      this.autoBubbleTimer = 0;
    }

    if (this.revealedBubbles > 0) {
      const idx = this.revealedBubbles - 1;
      const panel = (this.currentPage.panels || [])[idx];
      const tw = this._getBubbleTypewriter(idx, true);
      if (tw && !tw.completed && panel && panel.bubble) {
        advanceTypewriter(tw, dt, {
          role: panel.bubble.role || 'villager',
          charsPerSec: 34,
        });
      }
    }
  }

  handleStageTap() {
    const total = this.currentPage.panels.length;
    if (this.revealedBubbles < this.revealedPanels) {
      this.revealedBubbles = this.revealedPanels;
      this.autoBubbleTimer = 0;
      this.bubblePopTimer = 0;
      this._completeOlderBubbles(this.revealedBubbles - 1);
      this._getBubbleTypewriter(this.revealedBubbles - 1, true);
      return;
    }
    if (!this._isLatestBubbleTyped) {
      const tw = this._getBubbleTypewriter(this.revealedBubbles - 1, true);
      if (tw && !tw.completed) {
        completeTypewriter(tw);
        soundFX.playClick();
      }
      return;
    }
    if (this.revealedPanels < total) {
      this.revealedPanels = Math.min(total, this.revealedPanels + 1);
      this.panelPopTimer = 0;
      this.autoBubbleTimer = 0;
      soundFX.playClick();
    }
  }

  handleActionButton() {
    if (!this.isPageComplete) {
      this.handleStageTap();
      return;
    }
    if (!this.isLastPage) {
      soundFX.playClick();
      this.pageIdx += 1;
      this.revealedPanels = 1;
      this.revealedBubbles = 0;
      this.autoBubbleTimer = 0;
      this.panelPopTimer = 0;
      this.bubblePopTimer = 0;
      this.ctaPopTimer = 0;
      this.bubbleTypewriters = {};
      if (this.onPageChange) this.onPageChange(this.pageIdx);
      return;
    }
    soundFX.playChestUnlock();
    if (this.onComplete) this.onComplete();
  }

  _drawBubble(ctx, W, H, bubble, isLatestBubble, safeTop = 0, panelIdx = 0) {
    const maxBoxW = Math.max(110, Math.min(Math.round((W * (bubble.maxWidthPct || 48)) / 100), W - 16));
    ctx.font = `800 11px ${FONT_STACK}`;
    const lines = wrapLines(ctx, bubble.text || '', maxBoxW - 20);
    let maxTextW = 0;
    for (let i = 0; i < lines.length; i++) {
      maxTextW = Math.max(maxTextW, ctx.measureText(lines[i]).width);
    }

    ctx.font = `800 9.5px ${FONT_STACK}`;
    const speakerW = Math.ceil(ctx.measureText(bubble.speaker || '').width) + 14;

    const boxW = Math.min(maxBoxW, Math.max(speakerW + 18, Math.ceil(maxTextW) + 22));
    const lineH = 15;
    const boxH = Math.max(38, lines.length * lineH + 18);

    let bx = 10;
    if (typeof bubble.leftPct === 'number') {
      bx = Math.round((W * bubble.leftPct) / 100);
    } else if (typeof bubble.rightPct === 'number') {
      bx = Math.round(W - (W * bubble.rightPct) / 100 - boxW);
    }
    let by = 16;
    if (typeof bubble.topPct === 'number') {
      by = Math.round((H * bubble.topPct) / 100);
    } else if (typeof bubble.bottomPct === 'number') {
      by = Math.round(H - (H * bubble.bottomPct) / 100 - boxH);
    }

    bx = Math.max(8, Math.min(W - boxW - 8, bx));
    // 贴顶气泡需避开异形屏顶部（刘海/胶囊）。speaker 标签上溢约 11px，
    // 故用 safeTop + 18 作为下限，保证标签与正文都不被胶囊遮挡；中部/底部气泡不受影响。
    // （与 H5 端 ComicStoryModal 的 safe-area-inset-top 避让逻辑一致）
    const isTopBubble = typeof bubble.topPct === 'number' && bubble.topPct <= 3;
    const topFloor = isTopBubble ? Math.max(14, safeTop + 18) : 14;
    by = Math.max(topFloor, Math.min(H - boxH - 18, by));

    const popScale = isLatestBubble
      ? Math.min(1.04, 0.78 + Math.min(1, this.bubblePopTimer) * 0.24)
      : 1;

    ctx.save();
    if (isLatestBubble && this.bubblePopTimer < 1) {
      ctx.globalAlpha = Math.min(1, this.bubblePopTimer * 1.4);
      ctx.translate(bx + boxW / 2, by + boxH / 2);
      ctx.scale(popScale, popScale);
      ctx.translate(-(bx + boxW / 2), -(by + boxH / 2));
    }

    // Hard comic offset shadow + cream rounded bubble
    ctx.fillStyle = '#241105';
    ctx.beginPath();
    ctx.roundRect(bx + 3, by + 3, boxW, boxH, 14);
    ctx.fill();

    ctx.fillStyle = '#fffdf2';
    ctx.strokeStyle = '#241105';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();

    // Comic Tail
    const tailDir = bubble.tailDir || 'down';
    ctx.fillStyle = '#fffdf2';
    ctx.strokeStyle = '#241105';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (tailDir === 'down') {
      const tx = Math.min(bx + boxW - 22, bx + 20);
      ctx.moveTo(tx, by + boxH - 1.5);
      ctx.lineTo(tx + 4, by + boxH + 10);
      ctx.lineTo(tx + 12, by + boxH - 1.5);
    } else if (tailDir === 'up') {
      const tx = Math.max(bx + 18, bx + boxW - 34);
      ctx.moveTo(tx, by + 1.5);
      ctx.lineTo(tx + 6, by - 10);
      ctx.lineTo(tx + 12, by + 1.5);
    } else if (tailDir === 'right') {
      const ty = by + boxH / 2;
      ctx.moveTo(bx + boxW - 1.5, ty - 6);
      ctx.lineTo(bx + boxW + 10, ty);
      ctx.lineTo(bx + boxW - 1.5, ty + 6);
    } else if (tailDir === 'left') {
      const ty = by + boxH / 2;
      ctx.moveTo(bx + 1.5, ty - 6);
      ctx.lineTo(bx - 10, ty);
      ctx.lineTo(bx + 1.5, ty + 6);
    }
    ctx.fill();
    ctx.stroke();

    // Cover inner tail seam so bubble body and tail merge cleanly
    ctx.fillStyle = '#fffdf2';
    if (tailDir === 'down') {
      const tx = Math.min(bx + boxW - 22, bx + 20);
      ctx.fillRect(tx - 1, by + boxH - 4, 14, 4);
    } else if (tailDir === 'up') {
      const tx = Math.max(bx + 18, bx + boxW - 34);
      ctx.fillRect(tx - 1, by, 14, 4);
    } else if (tailDir === 'right') {
      const ty = by + boxH / 2;
      ctx.fillRect(bx + boxW - 4, ty - 7, 4, 14);
    } else if (tailDir === 'left') {
      const ty = by + boxH / 2;
      ctx.fillRect(bx, ty - 7, 4, 14);
    }

    // Protruding Speaker Tag
    const tagX = bx + 10;
    const tagY = by - 11;
    const tagH = 18;
    const badgeTop =
      bubble.role === 'hero'
        ? '#fde047'
        : bubble.role === 'boss'
          ? '#fb7185'
          : '#86efac';
    const badgeBot =
      bubble.role === 'hero'
        ? '#f59e0b'
        : bubble.role === 'boss'
          ? '#e11d48'
          : '#22c55e';
    const badgeText =
      bubble.role === 'hero'
        ? '#241105'
        : bubble.role === 'boss'
          ? '#ffffff'
          : '#052e16';

    ctx.fillStyle = '#241105';
    ctx.beginPath();
    ctx.roundRect(tagX + 1.5, tagY + 1.5, speakerW, tagH, 6);
    ctx.fill();

    ctx.fillStyle = makeLinearGradient(ctx, tagX, tagY, tagX, tagY + tagH, [
      [0, badgeTop],
      [1, badgeBot],
    ]);
    ctx.strokeStyle = '#241105';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, speakerW, tagH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillStyle = badgeText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubble.speaker || '', tagX + speakerW / 2, tagY + tagH / 2 + 0.5);

    // Dialogue Text (typewriter reveal clipped to pre-wrapped full lines)
    const tw = this._getBubbleTypewriter(panelIdx, true);
    const visibleLines =
      isLatestBubble && tw && !tw.completed
        ? sliceWrappedLinesByCount(lines, tw.revealedCount)
        : lines;

    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.fillStyle = '#241105';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    for (let i = 0; i < visibleLines.length; i++) {
      ctx.fillText(visibleLines[i], bx + 10, by + 11 + i * lineH);
    }
    ctx.restore();
  }

  render(ctx, W, H, hits, safeTop = 0, safeBottom = 0) {
    hits.clear();

    // Solid comic dark backdrop
    ctx.fillStyle = '#160b04';
    ctx.fillRect(0, 0, W, H);

    const page = this.currentPage;
    const pageImg = getImage(page.pageImage);

    // Full-screen tap advances bubbles/panels
    hits.add(0, 0, W, H, () => this.handleStageTap());

    if (!pageImg) {
      // Loading spinner while comic art decodes
      const cx = W / 2;
      const cy = H / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();

      const a0 = this.animTime * 5.2;
      ctx.strokeStyle = '#fcd34d';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, 18, a0, a0 + Math.PI * 1.15);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Progressive slanted full-bleed comic panels
    const panels = page.panels || [];
    for (let idx = 0; idx < panels.length; idx++) {
      if (idx >= this.revealedPanels) break;
      const panel = panels[idx];
      const poly = parseClipPolygon(panel.clipPath);
      const isCurrentPanel = idx === this.revealedPanels - 1;

      ctx.save();
      if (poly) {
        ctx.beginPath();
        for (let p = 0; p < poly.length; p++) {
          const px = (poly[p].xPct / 100) * W;
          const py = (poly[p].yPct / 100) * H;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.clip();
      }
      if (isCurrentPanel && this.panelPopTimer < 1) {
        ctx.globalAlpha = Math.min(1, 0.35 + this.panelPopTimer * 0.65);
      }
      drawCoverImage(ctx, pageImg, 0, 0, W, H, 1);
      ctx.restore();
    }

    // Speech Bubbles (drawn above panels so tails/speaker tags never clip under panel polygons)
    for (let idx = 0; idx < panels.length; idx++) {
      if (idx >= this.revealedPanels || idx >= this.revealedBubbles) break;
      const panel = panels[idx];
      if (panel.bubble) {
        this._drawBubble(
          ctx,
          W,
          H,
          panel.bubble,
          idx === this.revealedBubbles - 1,
          safeTop,
          idx
        );
      }
    }

    // Irregular comic CTA plaque button appears once all panels + bubbles finish
    if (this.isPageComplete) {
      const ctaImg = getComicCtaButton();
      const btnW = Math.min(278, Math.round(W * 0.84));
      const aspect =
        ctaImg && ctaImg.width && ctaImg.height
          ? ctaImg.height / ctaImg.width
          : 432 / 768;
      const btnH = Math.round(btnW * aspect);
      const bobY = Math.sin(this.animTime * 4) * 2.2;
      const appearScale = 0.86 + Math.min(1, this.ctaPopTimer) * 0.14;
      const btnX = Math.round((W - btnW) / 2);
      const btnY = Math.round(H - safeBottom - 20 - btnH + bobY);
      const cx = btnX + btnW / 2;
      const cy = btnY + btnH / 2;
      const label = this.isLastPage ? this.story.ctaLabel : page.nextLabel;

      ctx.save();
      ctx.globalAlpha = Math.min(1, this.ctaPopTimer * 1.6);
      ctx.translate(cx, cy);
      ctx.scale(appearScale, appearScale);
      ctx.translate(-cx, -cy);

      if (ctaImg) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(ctaImg, btnX, btnY, btnW, btnH);
        ctx.restore();
      } else {
        draw3DButton(ctx, btnX, btnY + 8, btnW, Math.max(54, btnH - 16), {
          radius: 16,
          topColor: '#fcd34d',
          bottomColor: '#f97316',
          borderColor: '#241105',
          borderWidth: 3,
          lipColor: '#241105',
          lipDepth: 6,
        });
      }

      ctx.save();
      ctx.translate(cx, cy + 2);
      ctx.rotate((-3 * Math.PI) / 180);
      drawOutlinedText(ctx, label, 0, 0, {
        font: `800 ${W <= 340 ? 15 : 17}px ${FONT_STACK}`,
        fill: '#fffef5',
        stroke: '#241105',
        lineWidth: 4.5,
        shadowColor: '#241105',
        shadowOffsetY: 2,
        maxWidth: btnW - 56,
      });
      ctx.restore();
      ctx.restore();

      hits.add(btnX, btnY, btnW, btnH, () => this.handleActionButton());
    }
  }
}

export {
  ComicScreen
};
