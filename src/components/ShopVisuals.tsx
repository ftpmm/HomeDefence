import React, { useState } from 'react';
import { GAME_IMAGES } from '../data/gameData';

export const ShopSunsetBanner: React.FC<{
  title?: string;
  onClose?: () => void;
}> = ({ title = '珍宝商店', onClose }) => {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="relative w-full h-[116px] shrink-0 overflow-hidden border-b-[3px] border-[#2b180c] bg-[#ef7e4d] select-none">
      {!imgErr ? (
        <img
          src={GAME_IMAGES.shopHeaderBanner}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#ef7e4d] via-[#fbbf24] to-[#b45309]" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1f1209]/85 via-[#1f1209]/15 to-black/25" />

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭商店"
          className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-[#3b1e0a]/90 hover:bg-[#522a0f] border-2 border-amber-300 shadow-[0_2px_0_#1a0d04] flex items-center justify-center text-amber-100 font-extrabold text-sm active:scale-95 transition"
        >
          ✕
        </button>
      )}

      {/* Centered Bold Outlined Title Badge */}
      <div className="relative z-10 h-full flex items-end justify-center pb-2.5 pointer-events-none">
        <div className="px-5 py-0.5 rounded-full bg-[#2b180c]/75 border-2 border-amber-300/80 shadow-md">
          <h1 className="font-display text-xl font-extrabold text-white tracking-wider text-stroke-dark">
            {title}
          </h1>
        </div>
      </div>
    </div>
  );
};

export const UpgradeWorkshopBanner: React.FC<{
  title?: string;
  onClose?: () => void;
  pulseClose?: boolean;
}> = ({ title = '上阵武器', onClose, pulseClose = false }) => {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="relative w-full h-[106px] shrink-0 overflow-hidden border-b-[3px] border-[#2b180c] bg-[#362357] select-none">
      {!imgErr ? (
        <img
          src={GAME_IMAGES.upgradeHeaderBanner}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#5b3fa3] via-[#362357] to-[#1e1433]" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a102b]/88 via-[#1a102b]/18 to-black/25" />

      {onClose && (
        <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
          {pulseClose && (
            <span className="pointer-events-none px-2 py-0.5 rounded-full bg-amber-400 border-2 border-[#3b1e0a] text-[10px] font-extrabold text-[#3b1e0a] shadow-lg animate-bounce whitespace-nowrap">
              点此关闭回家园 →
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭上阵"
            className={`w-8 h-8 rounded-full bg-[#3b1e0a]/90 hover:bg-[#522a0f] border-2 shadow-[0_2px_0_#1a0d04] flex items-center justify-center text-amber-100 font-extrabold text-sm active:scale-95 transition ${
              pulseClose ? 'border-amber-300 ring-3 ring-amber-300 animate-pulse' : 'border-amber-300'
            }`}
          >
            ✕
          </button>
        </div>
      )}

      <div className="relative z-10 h-full flex items-end justify-center pb-2.5 pointer-events-none">
        <div className="px-5 py-0.5 rounded-full bg-gradient-to-b from-[#fde047] via-[#fbbf24] to-[#f59e0b] border-[2.5px] border-[#2b180c] shadow-[0_2px_0_#2b180c]">
          <h1 className="font-display text-lg font-extrabold text-white tracking-wider text-stroke-dark">
            {title}
          </h1>
        </div>
      </div>
    </div>
  );
};

export const ShopChestGraphic: React.FC<{ variant: 'normal' | 'epic'; size?: number }> = ({
  variant,
  size = 96,
}) => {
  if (variant === 'normal') {
    return (
      <svg width={size} height={size} viewBox="0 0 96 96" fill="none">
        {/* Drop shadow */}
        <ellipse cx="48" cy="82" rx="34" ry="7" fill="#0c4a6e" opacity="0.45" />
        {/* Chest Body */}
        <path
          d="M16 44 H80 L76 76 C76 79 73 81 70 81 H26 C23 81 20 79 20 76 Z"
          fill="#2563eb"
          stroke="#0f172a"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <line x1="20" y1="58" x2="76" y2="58" stroke="#1d4ed8" strokeWidth="2.5" />
        <line x1="21" y1="69" x2="75" y2="69" stroke="#1d4ed8" strokeWidth="2.5" />
        {/* Silver Straps */}
        <rect x="24" y="42" width="10" height="39" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.6" />
        <rect x="62" y="42" width="10" height="39" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.6" />
        {/* Dome Lid */}
        <path
          d="M14 44 C14 23 26 17 48 17 C70 17 82 23 82 44 Z"
          fill="#3b82f6"
          stroke="#0f172a"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path d="M22 28 C30 22 66 22 74 28" stroke="#93c5fd" strokeWidth="3.5" strokeLinecap="round" />
        {/* Lid Silver Trim */}
        <path d="M26 19 H35 V44 H25 Z" fill="#f1f5f9" stroke="#0f172a" strokeWidth="2.5" />
        <path d="M61 19 H70 L71 44 H61 Z" fill="#f1f5f9" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="13" y="40" width="70" height="7" rx="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2.6" />
        {/* Purple Diamond Clasp */}
        <path
          d="M48 31 L59 44 L48 58 L37 44 Z"
          fill="#f1f5f9"
          stroke="#0f172a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M48 36 L54 44 L48 53 L42 44 Z"
          fill="#c084fc"
          stroke="#4c1d95"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none">
      {/* Drop shadow */}
      <ellipse cx="48" cy="82" rx="34" ry="7" fill="#3b0764" opacity="0.45" />
      {/* Chest Body */}
      <path
        d="M16 44 H80 L76 76 C76 79 73 81 70 81 H26 C23 81 20 79 20 76 Z"
        fill="#9333ea"
        stroke="#0f172a"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <line x1="20" y1="58" x2="76" y2="58" stroke="#7e22ce" strokeWidth="2.5" />
      <line x1="21" y1="69" x2="75" y2="69" stroke="#7e22ce" strokeWidth="2.5" />
      {/* Gold Straps */}
      <rect x="24" y="42" width="10" height="39" rx="2" fill="#facc15" stroke="#0f172a" strokeWidth="2.6" />
      <rect x="62" y="42" width="10" height="39" rx="2" fill="#facc15" stroke="#0f172a" strokeWidth="2.6" />
      {/* Dome Lid */}
      <path
        d="M14 44 C14 22 26 16 48 16 C70 16 82 22 82 44 Z"
        fill="#a855f7"
        stroke="#0f172a"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path d="M22 27 C30 21 66 21 74 27" stroke="#e9d5ff" strokeWidth="3.5" strokeLinecap="round" />
      {/* Lid Gold Trim */}
      <path d="M26 18 H35 V44 H25 Z" fill="#fde047" stroke="#0f172a" strokeWidth="2.5" />
      <path d="M61 18 H70 L71 44 H61 Z" fill="#fde047" stroke="#0f172a" strokeWidth="2.5" />
      <rect x="13" y="40" width="70" height="7" rx="3" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.6" />
      {/* Golden Sun Starburst Medallion + Ruby */}
      <path
        d="M48 28 L52 35 L60 33 L56 41 L63 45 L56 49 L60 57 L52 55 L48 62 L44 55 L36 57 L40 49 L33 45 L40 41 L36 33 L44 35 Z"
        fill="#fde047"
        stroke="#0f172a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="45" r="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.8" />
      <circle cx="46" cy="43" r="1.8" fill="#fecaca" />
    </svg>
  );
};

export const ShopPackGemGraphic: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
    <path
      d="M28 6 L46 16 V39 L28 50 L10 39 V16 Z"
      fill="#84cc16"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M28 6 L37 19 L46 16 M28 6 L19 19 L10 16" stroke="#d9f99d" strokeWidth="2.2" />
    <path
      d="M28 15 L38 22 V34 L28 41 L18 34 V22 Z"
      fill="#bef264"
      stroke="#3f6212"
      strokeWidth="1.5"
    />
    <path d="M28 41 V50 M38 34 L46 39 M18 34 L10 39" stroke="#3f6212" strokeWidth="2" />
    <circle cx="22" cy="21" r="2" fill="#ffffff" />
  </svg>
);

export const ShopPackCoinGraphic: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
    <circle cx="28" cy="28" r="20" fill="#facc15" stroke="#0f172a" strokeWidth="3" />
    <circle cx="28" cy="28" r="14" fill="#fde047" stroke="#b45309" strokeWidth="2" />
    <path
      d="M28 18 V38 M22 23 H34 M22 33 H34"
      stroke="#92400e"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path d="M18 16 Q21 13 25 13" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
