import { getMiniGameApi, getRuntimePlatform } from '../platform';

export const LOGICAL_W = 420;
export const MIN_LOGICAL_H = 740;

export interface ViewportMetrics {
  screenW: number;
  screenH: number;
  dpr: number;
  frameW: number;
  frameH: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  logicalW: number;
  logicalH: number;
  safeTopLogical: number;
  safeBottomLogical: number;
}

export function ensureRoundRectPolyfill(ctx: CanvasRenderingContext2D | null): void {
  if (!ctx || typeof (ctx as any).roundRect === 'function') return;
  const proto = Object.getPrototypeOf(ctx);
  if (proto && typeof proto.roundRect !== 'function') {
    proto.roundRect = function roundRectPolyfill(
      this: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number | number[]
    ) {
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

export function getStorage(key: string): string | null {
  try {
    const mg = getMiniGameApi();
    if (mg && mg.getStorageSync) {
      const val = mg.getStorageSync(key);
      return val ? (typeof val === 'string' ? val : JSON.stringify(val)) : null;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {
    // ignore
  }
  return null;
}

export function setStorage(key: string, valueStr: string): void {
  try {
    const mg = getMiniGameApi();
    if (mg && mg.setStorageSync) {
      mg.setStorageSync(key, valueStr);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, valueStr);
    }
  } catch {
    // ignore
  }
}

export function removeStorage(key: string): void {
  try {
    const mg = getMiniGameApi();
    if (mg && mg.removeStorageSync) {
      mg.removeStorageSync(key);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createCanvasElement(): HTMLCanvasElement | null {
  const mg = getMiniGameApi();
  if (mg && mg.createCanvas) {
    return mg.createCanvas();
  }
  if (typeof document !== 'undefined') {
    return document.createElement('canvas');
  }
  return null;
}

export function createImageElement(): HTMLImageElement | null {
  const mg = getMiniGameApi();
  if (mg && mg.createImage) {
    return mg.createImage();
  }
  if (typeof Image !== 'undefined') {
    return new Image();
  }
  return null;
}

function readBrowserSafeAreaInsets(): { top: number; bottom: number } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { top: 0, bottom: 0 };
  }
  const bridge = window.__CAPACITOR_BRIDGE__;
  if (bridge && typeof bridge.getSafeAreaInsets === 'function') {
    const insets = bridge.getSafeAreaInsets();
    return {
      top: Math.max(0, insets.top || 0),
      bottom: Math.max(0, insets.bottom || 0),
    };
  }
  try {
    const cs = getComputedStyle(document.documentElement);
    const parsePx = (v: string) => {
      const n = parseFloat(v);
      return Number.isFinite(n) ? Math.max(0, n) : 0;
    };
    const top = parsePx(cs.getPropertyValue('--sat')) || parsePx(cs.getPropertyValue('padding-top'));
    const bottom =
      parsePx(cs.getPropertyValue('--sab')) || parsePx(cs.getPropertyValue('padding-bottom'));
    return { top, bottom };
  } catch {
    return { top: 0, bottom: 0 };
  }
}

export function computeViewport(containerW?: number, containerH?: number): ViewportMetrics {
  let screenW = containerW || 390;
  let screenH = containerH || 844;
  let dpr = 2;
  let safeTop = 0;
  let safeBottom = 0;
  let menuBottomPx = 0;

  const platform = getRuntimePlatform();
  const mg = getMiniGameApi();

  if (mg && (platform === 'wx' || platform === 'tt')) {
    const winInfo = mg.getWindowInfo
      ? mg.getWindowInfo()
      : mg.getSystemInfoSync
        ? mg.getSystemInfoSync()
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
    if (mg.getMenuButtonBoundingClientRect) {
      try {
        const menuRect = mg.getMenuButtonBoundingClientRect();
        if (menuRect && menuRect.bottom > 0 && menuRect.bottom < screenH * 0.25) {
          menuBottomPx = menuRect.bottom;
        }
      } catch {
        // ignore capsule lookup failures
      }
    }
  } else if (typeof window !== 'undefined') {
    screenW = containerW || window.innerWidth || 390;
    screenH = containerH || window.innerHeight || 844;
    dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 2));
    const insets = readBrowserSafeAreaInsets();
    safeTop = insets.top;
    safeBottom = insets.bottom;
  }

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
