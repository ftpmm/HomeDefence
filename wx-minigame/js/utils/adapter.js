const LOGICAL_W = 420;

function ensureRoundRectPolyfill(ctx) {
  if (!ctx || typeof ctx.roundRect === 'function') return;
  const proto = Object.getPrototypeOf(ctx);
  if (proto && typeof proto.roundRect !== 'function') {
    proto.roundRect = function roundRectPolyfill(x, y, w, h, r) {
      let tl = 0;
      let tr = 0;
      let br = 0;
      let bl = 0;
      if (Array.isArray(r)) {
        tl = r[0] || 0;
        tr = r[1] !== undefined ? r[1] : tl;
        br = r[2] !== undefined ? r[2] : tl;
        bl = r[3] !== undefined ? r[3] : tr;
      } else {
        tl = tr = br = bl = Number(r) || 0;
      }
      const maxR = Math.min(Math.abs(w) / 2, Math.abs(h) / 2);
      tl = Math.min(tl, maxR);
      tr = Math.min(tr, maxR);
      br = Math.min(br, maxR);
      bl = Math.min(bl, maxR);

      this.moveTo(x + tl, y);
      this.lineTo(x + w - tr, y);
      this.quadraticCurveTo(x + w, y, x + w, y + tr);
      this.lineTo(x + w, y + h - br);
      this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      this.lineTo(x + bl, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - bl);
      this.lineTo(x, y + tl);
      this.quadraticCurveTo(x, y, x + tl, y);
      this.closePath();
      return this;
    };
  }
}

function getStorage(key) {
  try {
    if (typeof wx !== 'undefined' && wx.getStorageSync) {
      const val = wx.getStorageSync(key);
      return val ? (typeof val === 'string' ? val : JSON.stringify(val)) : null;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch (e) {
    // ignore
  }
  return null;
}

function setStorage(key, valueStr) {
  try {
    if (typeof wx !== 'undefined' && wx.setStorageSync) {
      wx.setStorageSync(key, valueStr);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, valueStr);
    }
  } catch (e) {
    // ignore
  }
}

function removeStorage(key) {
  try {
    if (typeof wx !== 'undefined' && wx.removeStorageSync) {
      wx.removeStorageSync(key);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch (e) {
    // ignore
  }
}

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createCanvasElement() {
  if (typeof wx !== 'undefined' && wx.createCanvas) {
    return wx.createCanvas();
  }
  if (typeof document !== 'undefined') {
    return document.createElement('canvas');
  }
  return null;
}

function createImageElement() {
  if (typeof wx !== 'undefined' && wx.createImage) {
    return wx.createImage();
  }
  if (typeof Image !== 'undefined') {
    return new Image();
  }
  return null;
}

const MIN_LOGICAL_H = 740;

function computeViewport() {
  let screenW = 390;
  let screenH = 844;
  let dpr = 2;
  let safeTop = 0;
  let safeBottom = 0;
  let menuBottomPx = 0;

  if (typeof wx !== 'undefined') {
    const winInfo = wx.getWindowInfo
      ? wx.getWindowInfo()
      : wx.getSystemInfoSync
        ? wx.getSystemInfoSync()
        : null;
    if (winInfo) {
      screenW = winInfo.windowWidth || winInfo.screenWidth || 390;
      screenH = winInfo.windowHeight || winInfo.screenHeight || 844;
      dpr = Math.min(3, Math.max(1, winInfo.pixelRatio || 2));
      if (winInfo.safeArea) {
        safeTop = Math.max(0, winInfo.safeArea.top || 0);
        safeBottom = Math.max(0, screenH - (winInfo.safeArea.bottom || screenH));
      }
    }
    if (wx.getMenuButtonBoundingClientRect) {
      try {
        const menuRect = wx.getMenuButtonBoundingClientRect();
        if (menuRect && menuRect.bottom > 0 && menuRect.bottom < screenH * 0.25) {
          menuBottomPx = menuRect.bottom;
        }
      } catch (e) {
        // ignore capsule lookup failures on unsupported runtimes
      }
    }
  } else if (typeof window !== 'undefined') {
    screenW = window.innerWidth || 390;
    screenH = window.innerHeight || 844;
    dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 2));
  }

  // Portrait phones fill width seamlessly; wide screens (tablets/landscape/desktop) center a phone frame
  let frameW = screenW;
  let frameH = screenH;
  let offsetX = 0;
  let offsetY = 0;
  if (screenW / Math.max(1, screenH) > 0.62) {
    const targetAspect = LOGICAL_W / 820;
    frameH = Math.min(screenH, Math.round(screenH * 0.94));
    frameW = Math.min(screenW, Math.round(frameH * targetAspect));
    if (frameW > screenW * 0.94) {
      frameW = Math.round(screenW * 0.94);
      frameH = Math.round(frameW / targetAspect);
    }
    offsetX = Math.round((screenW - frameW) / 2);
    offsetY = Math.round((screenH - frameH) / 2);
  }

  // Uniform scale guarantees zero horizontal/vertical stretching and guarantees MIN_LOGICAL_H fits without clipping
  let scale = frameW / LOGICAL_W;
  if (frameH / Math.max(0.001, scale) < MIN_LOGICAL_H) {
    scale = frameH / MIN_LOGICAL_H;
    frameW = Math.round(LOGICAL_W * scale);
    offsetX = Math.round((screenW - frameW) / 2);
  }

  const logicalH = Math.max(MIN_LOGICAL_H, Math.ceil(frameH / Math.max(0.001, scale)));

  const isTopEdgeFlush = offsetY <= 4;
  const isBottomEdgeFlush = offsetY + frameH >= screenH - 4;
  const rawTopPx = isTopEdgeFlush
    ? Math.max(safeTop, menuBottomPx > 0 ? menuBottomPx + 4 : 0)
    : 0;
  const rawBotPx = isBottomEdgeFlush ? safeBottom : 0;

  return {
    screenW,
    screenH,
    dpr,
    frameW,
    frameH,
    offsetX,
    offsetY,
    scale,
    logicalW: LOGICAL_W,
    logicalH,
    safeTopLogical:
      rawTopPx > 0 ? Math.min(105, Math.max(0, Math.round(rawTopPx / scale) - 8)) : 0,
    safeBottomLogical:
      rawBotPx > 0 ? Math.min(34, Math.max(0, Math.round(rawBotPx / scale))) : 0,
  };
}

module.exports = {
  LOGICAL_W,
  MIN_LOGICAL_H,
  ensureRoundRectPolyfill,
  getStorage,
  setStorage,
  removeStorage,
  getTodayKey,
  createCanvasElement,
  createImageElement,
  computeViewport,
};
