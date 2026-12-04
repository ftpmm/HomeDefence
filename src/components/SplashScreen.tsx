import React, { useEffect, useState } from 'react';
import { GAME_IMAGES } from '../data/gameData';
import { soundFX } from '../utils/sound';

interface SplashScreenProps {
  onContinue: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onContinue }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      onContinue();
    }, 3600);
    return () => clearTimeout(timer);
  }, [onContinue]);

  const handleEnter = () => {
    soundFX.playClick();
    onContinue();
  };

  return (
    <div
      onClick={handleEnter}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleEnter()}
      className="relative w-full h-full overflow-hidden cursor-pointer bg-slate-900 select-none"
    >
      {!imgError ? (
        <img
          src={GAME_IMAGES.splashKeyArt}
          alt="家园防御战启动画面"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center scale-[1.02] transition-transform duration-1000"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-b from-sky-800 via-amber-700 to-slate-900 flex items-center justify-center">
          <span className="text-white text-2xl font-bold">家园防御战</span>
        </div>
      )}

      {/* Subtle top and bottom scrim for legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-slate-950/65 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent" />

      {/* Title Emblem */}
      <div className="absolute top-6 inset-x-0 flex flex-col items-center px-4 pointer-events-none">
        <div className="px-6 py-2 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-[3px] border-amber-950 shadow-[0_6px_0_#451a03]">
          <h1 className="font-display text-3xl font-extrabold tracking-wider text-white text-stroke-dark">
            家园防御战
          </h1>
        </div>
      </div>

      {/* Bottom Enter Prompt */}
      <div className="absolute bottom-7 inset-x-0 flex flex-col items-center gap-3 px-6">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleEnter();
          }}
          className="px-10 py-3 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-[3px] border-amber-950 shadow-[0_5px_0_#451a03] active:translate-y-1 active:shadow-[0_2px_0_#451a03] transition-all text-slate-950 font-extrabold text-lg tracking-wide whitespace-nowrap"
        >
          点击进入游戏
        </button>
        <p className="text-xs text-slate-200/90 font-medium tracking-wide">
          正版防线守护 · 正在载入资源...
        </p>
      </div>
    </div>
  );
};
