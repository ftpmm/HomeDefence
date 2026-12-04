import React, { useEffect, useState } from 'react';
import { GAME_IMAGES } from '../data/gameData';
import { soundFX } from '../utils/sound';

interface SplashScreenProps {
  onContinue: () => void;
}

const ART_CHARS = [
  { char: '怪', x: 54, y: 68, rot: -5, size: 46 },
  { char: '物', x: 108, y: 62, rot: -2, size: 48 },
  { char: '别', x: 162, y: 58, rot: 2, size: 50 },
  { char: '想', x: 218, y: 58, rot: -2, size: 50 },
  { char: '靠', x: 272, y: 62, rot: 2, size: 48 },
  { char: '近', x: 326, y: 68, rot: 5, size: 46 },
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onContinue }) => {
  const [imgError, setImgError] = useState(false);
  const [dotCount, setDotCount] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      onContinue();
    }, 3000);
    const dotTimer = setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 380);
    return () => {
      clearTimeout(timer);
      clearInterval(dotTimer);
    };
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
          alt="怪物别想靠近启动画面"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center scale-[1.02] transition-transform duration-1000"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-b from-sky-800 via-amber-700 to-slate-900 flex items-center justify-center">
          <span className="text-white text-2xl font-bold">怪物别想靠近</span>
        </div>
      )}

      {/* Subtle top and bottom scrim for legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-slate-950/60 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />

      {/* Artistic Cartoon Title Emblem */}
      <div className="absolute top-3 inset-x-0 flex flex-col items-center px-3 pointer-events-none animate-float-slow">
        <svg
          viewBox="0 0 380 112"
          className="w-full max-w-[356px] h-auto drop-shadow-[0_6px_12px_rgba(2,6,23,0.65)] overflow-visible"
          aria-label="怪物别想靠近"
        >
          <defs>
            <radialGradient id="titleGlow" cx="50%" cy="52%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.42" />
              <stop offset="70%" stopColor="#f97316" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
            <linearGradient id="artTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="32%" stopColor="#fef08a" />
              <stop offset="72%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>

          <ellipse cx="190" cy="56" rx="178" ry="44" fill="url(#titleGlow)" />

          {/* Winged Banner Ribbon Backing */}
          <path
            d="M 28 52 Q 190 22 352 52 L 336 82 Q 190 58 44 82 Z"
            fill="#451a03"
            transform="translate(0, 4)"
          />
          <path
            d="M 28 52 Q 190 22 352 52 L 336 82 Q 190 58 44 82 Z"
            fill="url(#ribbonGrad)"
            stroke="#451a03"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M 42 54 Q 190 28 338 54"
            fill="none"
            stroke="#fef9c3"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Top Mini Crown Star Accent */}
          <path
            d="M 190 12 L 195 22 L 206 23 L 198 30 L 200 40 L 190 35 L 180 40 L 182 30 L 174 23 L 185 22 Z"
            fill="#fde047"
            stroke="#451a03"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* 3D Extruded Cartoon Art Lettering */}
          {ART_CHARS.map((item) => (
            <g
              key={item.char}
              transform={`translate(${item.x}, ${item.y}) rotate(${item.rot})`}
            >
              {/* Deep 3D Extrusion */}
              <text
                x="0"
                y="5"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={item.size}
                fontWeight="900"
                fontFamily='"Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif'
                fill="#3a0d02"
                stroke="#3a0d02"
                strokeWidth="10"
                strokeLinejoin="round"
              >
                {item.char}
              </text>
              {/* Heavy Outline */}
              <text
                x="0"
                y="0"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={item.size}
                fontWeight="900"
                fontFamily='"Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif'
                fill="#451a03"
                stroke="#451a03"
                strokeWidth="9"
                strokeLinejoin="round"
              >
                {item.char}
              </text>
              {/* Bright Glossy Gradient Face */}
              <text
                x="0"
                y="0"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={item.size}
                fontWeight="900"
                fontFamily='"Fredoka", "PingFang SC", "Microsoft YaHei", sans-serif'
                fill="url(#artTextGrad)"
              >
                {item.char}
              </text>
            </g>
          ))}

          {/* Corner Sparkles */}
          <path d="M 22 34 L 25 41 L 32 44 L 25 47 L 22 54 L 19 47 L 12 44 L 19 41 Z" fill="#fef08a" />
          <path d="M 358 32 L 361 39 L 368 42 L 361 45 L 358 52 L 355 45 L 348 42 L 355 39 Z" fill="#fef08a" />
          <circle cx="342" cy="86" r="2.8" fill="#fde047" />
          <circle cx="38" cy="86" r="2.5" fill="#fde047" />
        </svg>
      </div>

      {/* Bottom Resource Loading Prompt Only */}
      <div className="pointer-events-none absolute bottom-6 inset-x-0 flex flex-col items-center gap-2 px-6">
        <div className="w-44 h-1.5 rounded-full bg-slate-950/65 border border-amber-300/30 overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-amber-300 via-yellow-300 to-cyan-300 animate-pulse" />
        </div>
        <p className="text-xs text-slate-100/95 font-bold tracking-wider drop-shadow-[0_1px_3px_rgba(2,6,23,0.9)]">
          正在载入资源{'.'.repeat(dotCount)}
        </p>
      </div>
    </div>
  );
};
