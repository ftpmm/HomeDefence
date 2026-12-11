import { GAME_IMAGES } from "../data/gameData";
import { isMiniGameRuntime } from "../platform";
import { areAssetsReadyLocally, checkForAssetUpdates, clearPendingUpdatesForFallback, commitAssetUpdateState, isCdnEnabled } from "../utils/cdnAssetManager";
import { getImage, invalidateCachedAssets, preloadAsset, preloadGameResourcesWithProgress } from "../utils/spriteLoader";
import { soundFX } from "../utils/sound";
import { FONT_NUM, FONT_STACK, draw3DButton, drawCoverImage, drawOutlinedText, makeLinearGradient } from "../utils/canvasUi";

const ART_CHARS = [
  { char: '怪', dx: -124, dy: 4, rot: -0.085, size: 35 },
  { char: '物', dx: -74, dy: 0, rot: -0.035, size: 37 },
  { char: '别', dx: -24, dy: -3, rot: 0.03, size: 39 },
  { char: '想', dx: 26, dy: -3, rot: -0.03, size: 39 },
  { char: '靠', dx: 76, dy: 0, rot: 0.035, size: 37 },
  { char: '近', dx: 126, dy: 4, rot: 0.085, size: 35 },
];

class SplashScreen {
  constructor(onContinue, options = {}) {
    this.onContinue = onContinue;
    this.selectedStage = Number(options.selectedStage) || 1;
    this.elapsed = 0;
    this.done = false;
    this.dotTimer = 0;
    this.dotCount = 1;

    this.loadState = 'CHECKING'; // 'CHECKING' | 'LOADING' | 'READY' | 'ERROR'
    this.completedCount = 0;
    this.totalCount = 0;
    this.failedPaths = [];
    this.errorTip = '';
    this.visualPct = 0.08;
    this.readyHoldTimer = 0;
    this.hasRemoteUpdate = false;
    this.isLocalOnlyLoad = !isMiniGameRuntime();
    this.updateVersion = '';
    this.updatedPaths = null;
    this._loadSessionId = 0;

    preloadAsset(GAME_IMAGES.splashKeyArt);
    this._checkAndStartResourceLoad();
  }

  async _checkAndStartResourceLoad() {
    const sessionId = ++this._loadSessionId;
    this.loadState = 'CHECKING';
    this.visualPct = 0.08;

    try {
      const updateRes = await checkForAssetUpdates();
      if (sessionId !== this._loadSessionId || this.done) return;
      if (updateRes && updateRes.hasUpdate) {
        this.hasRemoteUpdate = true;
        this.isLocalOnlyLoad = false;
        this.updateVersion = updateRes.remoteVersion || '';
        this.updatedPaths = updateRes.outdatedPaths;
        invalidateCachedAssets(updateRes.outdatedPaths);
        preloadAsset(GAME_IMAGES.splashKeyArt);
      } else {
        const coreCached = areAssetsReadyLocally([
          GAME_IMAGES.homelandVillageMap,
          GAME_IMAGES.loadingForestBee,
          ...(soundFX.getAudioAssetPaths() || []),
        ]);
        this.isLocalOnlyLoad = !isMiniGameRuntime() || coreCached;
      }
    } catch {
      this.isLocalOnlyLoad = !isMiniGameRuntime();
    }

    if (sessionId !== this._loadSessionId || this.done) return;
    this._startResourceLoad(null, sessionId);
  }

  _startResourceLoad(onlyPaths = null, existingSessionId = null) {
    const sessionId = existingSessionId ?? ++this._loadSessionId;
    this.loadState = 'LOADING';
    this.errorTip = '';
    this.failedPaths = [];
    this.completedCount = 0;
    this.totalCount = onlyPaths ? onlyPaths.length : 0;
    if (!onlyPaths) {
      this.visualPct = this.isLocalOnlyLoad ? 0.35 : 0.12;
    }

    // Web/Android already bundle all files locally, and cached mini-games load from local USER_DATA_PATH;
    // preload current chapter + core assets quickly unless cold-downloading a remote mini-game cache.
    const usePreloadAll = isMiniGameRuntime() && !this.isLocalOnlyLoad;

    preloadGameResourcesWithProgress({
      selectedStage: this.selectedStage,
      audioPaths: soundFX.getAudioAssetPaths(),
      onlyPaths,
      preloadAll: usePreloadAll,
      onProgress: (info) => {
        if (sessionId !== this._loadSessionId || this.done) return;
        this.completedCount = info.completed;
        this.totalCount = info.total;
      },
    }).then((res) => {
      if (sessionId !== this._loadSessionId || this.done) return;
      this.completedCount = res.completed;
      this.totalCount = res.total;
      if (res.failed && res.failed.length > 0) {
        this.failedPaths = res.failed;
        this.loadState = 'ERROR';
        this.errorTip = this.hasRemoteUpdate
          ? `新版本资源下载失败 (${res.failed.length}/${res.total})，请检查网络或 CDN`
          : isCdnEnabled()
            ? `部分资源载入失败 (${res.failed.length}/${res.total})，请检查网络或 CDN`
            : '部分资源载入失败，请检查网络或资源目录';
      } else {
        if (this.hasRemoteUpdate) {
          commitAssetUpdateState();
          soundFX.resetPoolsForPaths(this.updatedPaths);
        }
        this.loadState = 'READY';
        this.readyHoldTimer = 0;
      }
    });
  }

  _triggerContinue() {
    if (this.done) return;
    if (this.loadState === 'ERROR') {
      clearPendingUpdatesForFallback();
    }
    this.done = true;
    soundFX.playClick();
    this.onContinue();
  }

  update(dt) {
    if (this.done) return;
    this.elapsed += dt;
    this.dotTimer += dt;
    if (this.dotTimer >= 0.38) {
      this.dotTimer -= 0.38;
      this.dotCount = (this.dotCount % 3) + 1;
    }

    let targetPct = 0.08;
    if (this.loadState === 'CHECKING') {
      targetPct = 0.09;
    } else if (this.loadState === 'READY') {
      targetPct = 1;
    } else if (this.totalCount > 0) {
      targetPct = Math.max(0.1, Math.min(0.96, 0.1 + (this.completedCount / this.totalCount) * 0.86));
    }
    const lerpSpeed = this.loadState === 'READY' ? 9.5 : this.isLocalOnlyLoad ? 7.5 : 4.5;
    this.visualPct += (targetPct - this.visualPct) * Math.min(1, dt * lerpSpeed);

    const minElapsed = this.isLocalOnlyLoad && !this.hasRemoteUpdate ? 0.45 : 1.05;
    if (this.loadState === 'READY') {
      if (this.visualPct >= 0.985) {
        this.visualPct = 1;
        this.readyHoldTimer += dt;
        if (this.elapsed >= minElapsed && this.readyHoldTimer >= 0.1) {
          this.done = true;
          this.onContinue();
        }
      }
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
    const botScrimH = (this.loadState === 'ERROR' ? 168 : 128) + safeBottom;
    ctx.fillStyle = makeLinearGradient(ctx, 0, H - botScrimH, 0, H, [
      [0, 'rgba(2, 6, 23, 0)'],
      [0.45, 'rgba(2, 6, 23, 0.55)'],
      [1, 'rgba(2, 6, 23, 0.92)'],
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

    // Bottom Resource Loading Indicator
    const botOffset = Math.round(safeBottom * 0.65);

    if (this.loadState === 'ERROR') {
      drawOutlinedText(ctx, this.errorTip || '部分资源载入失败', W / 2, H - 72 - botOffset, {
        font: `700 11px ${FONT_STACK}`,
        fill: '#fecaca',
        stroke: 'rgba(2, 6, 23, 0.95)',
        lineWidth: 2.5,
      });

      const btnW = 104;
      const btnH = 34;
      const gap = 14;
      const startX = (W - (btnW * 2 + gap)) / 2;
      const btnY = H - 52 - botOffset;

      const pyRetry = draw3DButton(ctx, startX, btnY, btnW, btnH, {
        radius: 10,
        topColor: '#fbbf24',
        midColor: null,
        bottomColor: '#d97706',
        borderColor: '#451a03',
        borderWidth: 2,
        lipColor: '#451a03',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(ctx, '重试加载', startX + btnW / 2, pyRetry + btnH / 2 + 0.5, {
        font: `800 12px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#78350f',
        lineWidth: 2.5,
      });
      hits.add(startX, btnY, btnW, btnH + 3, () => {
        soundFX.playClick();
        this._startResourceLoad(this.failedPaths);
      });

      const enterX = startX + btnW + gap;
      const pyEnter = draw3DButton(ctx, enterX, btnY, btnW, btnH, {
        radius: 10,
        topColor: '#64748b',
        midColor: null,
        bottomColor: '#334155',
        borderColor: '#020617',
        borderWidth: 2,
        lipColor: '#020617',
        lipDepth: 3,
        gloss: true,
      });
      drawOutlinedText(ctx, '直接进入', enterX + btnW / 2, pyEnter + btnH / 2 + 0.5, {
        font: `800 12px ${FONT_STACK}`,
        fill: '#ffffff',
        stroke: '#0f172a',
        lineWidth: 2.5,
      });
      hits.add(enterX, btnY, btnW, btnH + 3, () => this._triggerContinue());
      return;
    }

    const barW = 200;
    const barH = 7;
    const barX = (W - barW) / 2;
    const barY = H - 48 - botOffset;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 3.5);
    ctx.fill();
    ctx.stroke();

    const pct = Math.min(1, Math.max(0.06, this.visualPct));
    const fillW = Math.max(4, Math.round((barW - 2) * pct));
    ctx.fillStyle = makeLinearGradient(ctx, barX, barY, barX + barW, barY, [
      [0, '#fcd34d'],
      [0.6, '#fde047'],
      [1, '#22d3ee'],
    ]);
    ctx.beginPath();
    ctx.roundRect(barX + 1, barY + 1, fillW, barH - 2, 2.5);
    ctx.fill();

    const pctNum = Math.min(100, Math.max(0, Math.round(pct * 100)));
    const dots = '.'.repeat(this.dotCount);
    const statusText =
      this.loadState === 'CHECKING'
        ? `正在检查版本更新${dots}`
        : this.loadState === 'READY'
          ? this.hasRemoteUpdate
            ? `资源已更新至 v${this.updateVersion}`
            : '准备就绪'
          : this.hasRemoteUpdate && this.updateVersion
            ? `发现新版本 v${this.updateVersion}，更新资源中${dots} ${pctNum}%`
            : this.isLocalOnlyLoad
              ? `正在进入游戏${dots} ${pctNum}%`
              : `正在下载游戏资源${dots} ${pctNum}%`;

    drawOutlinedText(ctx, statusText, W / 2, H - 25 - botOffset, {
      font: `700 12px ${FONT_NUM}`,
      fill: 'rgba(241, 245, 249, 0.96)',
      stroke: 'rgba(2, 6, 23, 0.9)',
      lineWidth: 2.5,
    });

    if (this.loadState === 'READY') {
      hits.add(0, 0, W, H, () => this._triggerContinue());
    }
  }
}

export {
  SplashScreen
};
