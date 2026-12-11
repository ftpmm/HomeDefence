import { CapacitorNativeBridge } from './platform';

/**
 * Google Play / Capacitor Android 原生桥接层：
 * 打包 Android 工程后，可在原生插件层或初始化脚本中注入真实 AdMob / Google Play Billing 实现。
 * 未安装原生插件时提供安全兜底，确保 Web 与本地开发预览零报错运行。
 */
export function installCapacitorBridge(customBridge?: Partial<CapacitorNativeBridge>): void {
  if (typeof window === 'undefined') return;
  const existing = window.__CAPACITOR_BRIDGE__ || {};

  const hideNativeStatusBar = () => {
    try {
      const cap = (window as any).Capacitor;
      const statusBar = cap?.Plugins?.StatusBar;
      if (statusBar) {
        if (typeof statusBar.setOverlaysWebView === 'function') {
          Promise.resolve(statusBar.setOverlaysWebView({ overlay: true })).catch(() => {});
        }
        if (typeof statusBar.hide === 'function') {
          Promise.resolve(statusBar.hide()).catch(() => {});
        }
      }
    } catch {
      // ignore if StatusBar plugin not installed (MainActivity handles immersive mode natively)
    }
  };

  hideNativeStatusBar();
  try {
    const capApp = (window as any).Capacitor?.Plugins?.App;
    if (capApp && typeof capApp.addListener === 'function') {
      Promise.resolve(
        capApp.addListener('appStateChange', (state: { isActive?: boolean }) => {
          if (state?.isActive) hideNativeStatusBar();
        })
      ).catch(() => {});
    }
  } catch {
    // ignore
  }

  window.__CAPACITOR_BRIDGE__ = {
    getSafeAreaInsets:
      existing.getSafeAreaInsets ||
      (() => {
        try {
          const probe = document.createElement('div');
          probe.style.cssText =
            'position:fixed;inset:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden;';
          document.body.appendChild(probe);
          const cs = getComputedStyle(probe);
          const top = parseFloat(cs.paddingTop) || 0;
          const bottom = parseFloat(cs.paddingBottom) || 0;
          document.body.removeChild(probe);
          return { top, bottom, left: 0, right: 0 };
        } catch {
          return { top: 0, bottom: 0, left: 0, right: 0 };
        }
      }),
    showRewardedAd:
      customBridge?.showRewardedAd ||
      existing.showRewardedAd ||
      (async (placement: string) => {
        const admob = (window as any).Capacitor?.Plugins?.AdMob;
        if (admob && typeof admob.showRewardVideoAd === 'function') {
          try {
            const res = await admob.showRewardVideoAd({ adId: placement });
            return { ok: true, rewarded: Boolean(res?.amount || res?.type || true) };
          } catch (err: any) {
            return { ok: false, rewarded: false, message: err?.message || 'ADMOB_FAIL' };
          }
        }
        return { ok: false, rewarded: false, message: 'AdMob plugin not installed' };
      }),
    purchaseProduct:
      customBridge?.purchaseProduct ||
      existing.purchaseProduct ||
      (async (productId: string) => {
        const billing = (window as any).Capacitor?.Plugins?.GooglePlayBilling;
        if (billing && typeof billing.purchase === 'function') {
          try {
            const res = await billing.purchase({ productId });
            return { ok: true, transactionId: res?.transactionId };
          } catch (err: any) {
            return { ok: false, message: err?.message || 'BILLING_FAIL' };
          }
        }
        return { ok: false, message: 'Google Play Billing plugin not installed' };
      }),
    ...customBridge,
  };
}
