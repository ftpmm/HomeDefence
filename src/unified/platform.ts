export type RuntimePlatform = 'wx' | 'tt' | 'capacitor' | 'web';

export interface CapacitorNativeBridge {
  showRewardedAd?: (placement: string) => Promise<{ ok: boolean; rewarded: boolean; message?: string }>;
  purchaseProduct?: (productId: string) => Promise<{ ok: boolean; transactionId?: string; message?: string }>;
  onBackButton?: (handler: () => boolean | void) => () => void;
  getSafeAreaInsets?: () => { top: number; bottom: number; left: number; right: number };
}

declare global {
  // eslint-disable-next-line no-var
  var wx: any;
  // eslint-disable-next-line no-var
  var tt: any;
  // eslint-disable-next-line no-var
  var __BUILD_PLATFORM__: RuntimePlatform | undefined;
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
      Plugins?: {
        App?: {
          addListener?: (
            event: string,
            cb: () => void
          ) => Promise<{ remove: () => void }> | { remove: () => void };
          exitApp?: () => void;
        };
      };
    };
    __CAPACITOR_BRIDGE__?: CapacitorNativeBridge;
  }
}

export function getRuntimePlatform(): RuntimePlatform {
  if (typeof __BUILD_PLATFORM__ !== 'undefined') {
    if (__BUILD_PLATFORM__ === 'wx' && typeof wx !== 'undefined') return 'wx';
    if (__BUILD_PLATFORM__ === 'tt' && typeof tt !== 'undefined') return 'tt';
  }
  if (typeof wx !== 'undefined' && typeof wx.createCanvas === 'function') {
    return 'wx';
  }
  if (typeof tt !== 'undefined' && typeof tt.createCanvas === 'function') {
    return 'tt';
  }
  if (
    typeof window !== 'undefined' &&
    window.Capacitor &&
    typeof window.Capacitor.isNativePlatform === 'function' &&
    window.Capacitor.isNativePlatform()
  ) {
    return 'capacitor';
  }
  return 'web';
}

export function getMiniGameApi(): any | null {
  const platform = getRuntimePlatform();
  if (platform === 'wx' && typeof wx !== 'undefined') return wx;
  if (platform === 'tt' && typeof tt !== 'undefined') return tt;
  return null;
}

export function isMiniGameRuntime(): boolean {
  const p = getRuntimePlatform();
  return p === 'wx' || p === 'tt';
}

export async function showPlatformRewardedAd(
  placement: string,
  adUnitId?: string
): Promise<{ ok: boolean; rewarded: boolean; message?: string }> {
  const platform = getRuntimePlatform();
  if (platform === 'capacitor' && typeof window !== 'undefined') {
    const bridge = window.__CAPACITOR_BRIDGE__;
    if (bridge && typeof bridge.showRewardedAd === 'function') {
      return bridge.showRewardedAd(placement);
    }
    return { ok: false, rewarded: false, message: 'AdMob bridge not registered' };
  }

  const mg = getMiniGameApi();
  if (mg && typeof mg.createRewardedVideoAd === 'function' && adUnitId) {
    return new Promise((resolve) => {
      try {
        const ad = mg.createRewardedVideoAd({ adUnitId });
        const onClose = (res: any) => {
          try {
            ad.offClose(onClose);
            ad.offError(onError);
          } catch {
            // ignore
          }
          const completed = Boolean(!res || res.isEnded);
          resolve({ ok: true, rewarded: completed });
        };
        const onError = (err: any) => {
          try {
            ad.offClose(onClose);
            ad.offError(onError);
          } catch {
            // ignore
          }
          resolve({ ok: false, rewarded: false, message: err?.errMsg || 'AD_ERROR' });
        };
        ad.onClose(onClose);
        ad.onError(onError);
        ad.show().catch(() => {
          ad.load()
            .then(() => ad.show())
            .catch((e: any) => onError(e));
        });
      } catch (err: any) {
        resolve({ ok: false, rewarded: false, message: err?.message || 'AD_UNSUPPORTED' });
      }
    });
  }

  return { ok: false, rewarded: false, message: 'Rewarded ads disabled in preview' };
}

export async function purchasePlatformProduct(
  productId: string
): Promise<{ ok: boolean; transactionId?: string; message?: string }> {
  const platform = getRuntimePlatform();
  if (platform === 'capacitor' && typeof window !== 'undefined') {
    const bridge = window.__CAPACITOR_BRIDGE__;
    if (bridge && typeof bridge.purchaseProduct === 'function') {
      return bridge.purchaseProduct(productId);
    }
    return { ok: false, message: 'Google Play Billing bridge not registered' };
  }
  return { ok: false, message: 'Direct IAP only enabled on native store builds' };
}

export function registerAndroidBackHandler(handler: () => boolean | void): () => void {
  if (typeof window === 'undefined') return () => {};
  const bridge = window.__CAPACITOR_BRIDGE__;
  if (bridge && typeof bridge.onBackButton === 'function') {
    return bridge.onBackButton(handler);
  }
  const capApp = window.Capacitor?.Plugins?.App;
  if (capApp && typeof capApp.addListener === 'function') {
    let listenerHandle: { remove: () => void } | null = null;
    let disposed = false;
    const maybePromise = capApp.addListener('backButton', () => {
      const handled = handler();
      if (!handled && typeof capApp.exitApp === 'function') {
        capApp.exitApp();
      }
    });
    Promise.resolve(maybePromise).then((h) => {
      if (disposed) h?.remove?.();
      else listenerHandle = h;
    });
    return () => {
      disposed = true;
      listenerHandle?.remove?.();
    };
  }
  return () => {};
}
