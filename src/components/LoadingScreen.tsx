import React, { useEffect, useState } from 'react';
import { GAME_IMAGES } from '../data/gameData';
import { preloadAndDecodeImage, preloadBiomeSprites } from '../utils/spriteLoader';

interface LoadingScreenProps {
  label?: string;
  durationMs?: number;
  preloadUrls?: string[];
  biomeType?: 'bee' | 'puffer' | 'pharaoh';
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  label = '正在准备战车与英雄防线',
  durationMs = 1100,
  preloadUrls = [],
  biomeType,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [dotCount, setDotCount] = useState(1);
  const [imgError, setImgError] = useState(false);

  const preloadKey = `${preloadUrls.join('|')}::${biomeType || ''}`;

  useEffect(() => {
    let cancelled = false;
    const start = performance.now();
    let rafId = 0;
    let completeTimer: ReturnType<typeof setTimeout> | null = null;
    let finished = false;

    const uniqueUrls = Array.from(
      new Set([GAME_IMAGES.loadingForestBee, ...preloadUrls].filter(Boolean))
    );
    const totalTasks = uniqueUrls.length + (biomeType ? 1 : 0);
    let completedTasks = 0;
    let assetsReady = totalTasks === 0;

    const markTaskDone = () => {
      completedTasks += 1;
      if (completedTasks >= totalTasks) {
        assetsReady = true;
      }
    };

    uniqueUrls.forEach((url) => {
      preloadAndDecodeImage(url).then(markTaskDone);
    });
    if (biomeType) {
      preloadBiomeSprites(biomeType).then(markTaskDone);
    }

    // Generous 30s safety fallback for stalled networks
    const safetyTimer = setTimeout(() => {
      assetsReady = true;
    }, 30000);

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - start;
      const timeRatio = Math.min(1, elapsed / durationMs);
      const assetRatio = totalTasks > 0 ? completedTasks / totalTasks : 1;

      if (assetsReady && timeRatio >= 1) {
        setProgress(100);
        if (!finished) {
          finished = true;
          completeTimer = setTimeout(() => {
            if (!cancelled) onComplete();
          }, 120);
        }
        return;
      }

      // Hold progress below 95% until required background images finish loading & decoding
      const blended = Math.min(timeRatio * 0.55 + assetRatio * 0.45, assetsReady ? 0.99 : 0.94);
      setProgress(Math.min(99, Math.round(blended * 100)));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const dotTimer = setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 320);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearInterval(dotTimer);
      clearTimeout(safetyTimer);
      if (completeTimer) clearTimeout(completeTimer);
    };
  }, [biomeType, durationMs, onComplete, preloadKey]);

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{ backgroundColor: '#69DFE6' }}
    >
      {/* Subtle repeating armored-buggy silhouette pattern matching Screenshot 3 */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="buggyPattern"
            width="110"
            height="110"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            <g fill="#ffffff">
              <rect x="30" y="34" width="44" height="32" rx="9" />
              <rect x="46" y="20" width="12" height="16" rx="4" />
              <rect x="23" y="38" width="9" height="12" rx="3" />
              <rect x="72" y="38" width="9" height="12" rx="3" />
              <rect x="23" y="54" width="9" height="12" rx="3" />
              <rect x="72" y="54" width="9" height="12" rx="3" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#buggyPattern)" />
      </svg>

      {/* Center Scenic Illustration Frame (Screenshot 3) */}
      <div className="relative z-10 w-full border-y-[4px] border-[#1f4d57] shadow-lg bg-emerald-500 overflow-hidden">
        {!imgError ? (
          <img
            src={GAME_IMAGES.loadingForestBee}
            alt="森林蜂王加载插画"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full aspect-[4/3] object-cover"
          />
        ) : (
          <div className="w-full aspect-[4/3] bg-gradient-to-b from-emerald-300 to-emerald-600 flex items-center justify-center">
            <span className="text-white font-bold text-xl">奇幻森林整备中</span>
          </div>
        )}
      </div>

      {/* Loading Text & Clean Progress Bar */}
      <div className="relative z-10 mt-6 flex flex-col items-center gap-3 w-64">
        <div className="font-display text-[30px] font-extrabold tracking-wide text-white text-stroke-dark">
          loading{'.'.repeat(dotCount)}
        </div>
        <div className="w-full h-3.5 rounded-full bg-[#1a525e]/45 border-2 border-[#16424d] overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between w-full text-xs font-bold text-[#133b45]">
          <span>{progress < 100 ? label : '资源加载完成，即将进入...'}</span>
          <span className="font-num">{progress}%</span>
        </div>
      </div>
    </div>
  );
};
