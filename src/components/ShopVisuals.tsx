import React from 'react';

export const ShopSunsetBanner: React.FC<{ title?: string }> = ({ title = '普通商店' }) => (
  <div className="relative w-full h-[146px] shrink-0 overflow-hidden border-b-[3px] border-[#0b0d14] select-none">
    <svg
      viewBox="0 0 420 146"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <defs>
        <linearGradient id="shopSunsetSky" x1="210" y1="0" x2="210" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c05060" />
          <stop offset="0.45" stopColor="#ef7e4d" />
          <stop offset="0.85" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#fef08a" />
        </linearGradient>
        <radialGradient id="shopSunGlow" cx="0.5" cy="0.82" r="0.55">
          <stop offset="0" stopColor="#fffbeb" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#fde047" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fb923c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shopCounterWood" x1="210" y1="120" x2="210" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset="0.55" stopColor="#eab308" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>

      {/* Sunset Sky & Sunburst */}
      <rect width="420" height="146" fill="url(#shopSunsetSky)" />
      <rect width="420" height="130" fill="url(#shopSunGlow)" />
      <circle cx="210" cy="108" r="44" fill="#fffbeb" opacity="0.7" />

      {/* Distant Hills & Sea Horizon */}
      <path d="M0 102 Q70 86 140 98 T280 96 T420 92 V126 H0 Z" fill="#d97757" opacity="0.45" />
      <rect x="0" y="108" width="420" height="16" fill="#f59e0b" opacity="0.45" />

      {/* Left Palm Tree Silhouette */}
      <g opacity="0.32" fill="#7c2d12">
        <path d="M36 122 Q45 78 55 46 L63 48 Q53 80 46 122 Z" />
        <path d="M56 48 Q24 28 2 44 Q28 42 54 53 Z" />
        <path d="M58 46 Q36 14 14 16 Q38 26 56 49 Z" />
        <path d="M60 47 Q84 18 108 26 Q82 32 60 51 Z" />
        <path d="M60 50 Q92 42 114 60 Q86 52 58 54 Z" />
        <circle cx="52" cy="54" r="5" />
        <circle cx="61" cy="55" r="5" />
      </g>

      {/* Right Torii / Island Arch Silhouette */}
      <g opacity="0.28" fill="#7c2d12">
        <rect x="332" y="64" width="6" height="58" />
        <rect x="372" y="64" width="6" height="58" />
        <path d="M320 62 Q355 56 390 62 L386 69 Q355 64 324 69 Z" />
        <rect x="328" y="74" width="54" height="5" />
      </g>

      {/* Left Wooden Fence Posts */}
      <g stroke="#451a03" strokeWidth="2.2">
        <rect x="0" y="96" width="12" height="28" fill="#b45309" />
        <rect x="14" y="92" width="12" height="32" fill="#92400e" />
        <rect x="28" y="98" width="12" height="26" fill="#b45309" />
      </g>

      {/* Wooden Market Countertop */}
      <path d="M0 122 H420 V146 H0 Z" fill="url(#shopCounterWood)" />
      <line x1="0" y1="122" x2="420" y2="122" stroke="#451a03" strokeWidth="3" />
      <line x1="0" y1="138" x2="420" y2="138" stroke="#78350f" strokeWidth="2" />
      {/* Table Runner Cloth */}
      <path d="M98 122 L318 122 L334 146 L82 146 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
      <path d="M106 122 L310 122 L318 134 L98 134 Z" fill="#e2e8f0" opacity="0.5" />

      {/* Left Adventurer Satchel + Coins & Diamond */}
      <g transform="translate(18, 86)">
        <rect x="8" y="14" width="44" height="32" rx="8" fill="#3b82f6" stroke="#1e293b" strokeWidth="2.5" />
        <path d="M6 16 Q30 6 54 16 L50 28 Q30 22 10 28 Z" fill="#d97706" stroke="#1e293b" strokeWidth="2.5" />
        <rect x="24" y="21" width="12" height="10" rx="2" fill="#facc15" stroke="#1e293b" strokeWidth="2" />
        {/* Scattered Coins & Gem */}
        <ellipse cx="64" cy="40" rx="9" ry="5" fill="#facc15" stroke="#78350f" strokeWidth="2" />
        <ellipse cx="82" cy="43" rx="8" ry="4.5" fill="#fde047" stroke="#78350f" strokeWidth="2" />
        <path d="M52 38 L58 32 L64 38 L58 46 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" />
      </g>

      {/* Center Counter Coins */}
      <g>
        <ellipse cx="122" cy="127" rx="9" ry="4" fill="#facc15" stroke="#78350f" strokeWidth="1.8" />
        <ellipse cx="222" cy="133" rx="9" ry="4" fill="#fde047" stroke="#78350f" strokeWidth="1.8" />
        <ellipse cx="242" cy="131" rx="8" ry="3.5" fill="#facc15" stroke="#78350f" strokeWidth="1.8" />
      </g>

      {/* Right Open Treasure Chest Overflowing with Gold & Diamonds */}
      <g transform="translate(302, 64)">
        {/* Open Lid */}
        <path d="M24 14 C28 0 88 0 92 14 L88 30 L26 30 Z" fill="#dc2626" stroke="#451a03" strokeWidth="2.5" />
        <path d="M32 10 Q58 2 84 10" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
        {/* Chest Body */}
        <rect x="24" y="28" width="68" height="38" rx="5" fill="#b45309" stroke="#451a03" strokeWidth="2.5" />
        <rect x="34" y="28" width="8" height="38" fill="#facc15" stroke="#451a03" strokeWidth="2" />
        <rect x="74" y="28" width="8" height="38" fill="#facc15" stroke="#451a03" strokeWidth="2" />
        {/* Gold Pile inside chest */}
        <circle cx="42" cy="28" r="7" fill="#fde047" stroke="#78350f" strokeWidth="1.8" />
        <circle cx="56" cy="25" r="8" fill="#facc15" stroke="#78350f" strokeWidth="1.8" />
        <circle cx="70" cy="28" r="7" fill="#fde047" stroke="#78350f" strokeWidth="1.8" />
        {/* Left Coin Stacks */}
        <ellipse cx="14" cy="64" rx="10" ry="4.5" fill="#eab308" stroke="#78350f" strokeWidth="1.8" />
        <ellipse cx="14" cy="59" rx="10" ry="4.5" fill="#facc15" stroke="#78350f" strokeWidth="1.8" />
        <ellipse cx="14" cy="54" rx="10" ry="4.5" fill="#fde047" stroke="#78350f" strokeWidth="1.8" />
        <ellipse cx="0" cy="66" rx="9" ry="4" fill="#facc15" stroke="#78350f" strokeWidth="1.8" />
        <ellipse cx="0" cy="61" rx="9" ry="4" fill="#fde047" stroke="#78350f" strokeWidth="1.8" />
        {/* Blue Gem */}
        <path d="M26 60 L33 52 L40 60 L33 70 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" />
      </g>
    </svg>

    {/* Centered Bold Outlined Title matching Reference Screenshot */}
    <div className="relative z-10 h-full flex items-end justify-center pb-5 pointer-events-none">
      <h1 className="font-display text-[28px] font-extrabold text-white tracking-wider text-stroke-dark drop-shadow-[0_3px_0_rgba(15,23,42,0.85)]">
        {title}
      </h1>
    </div>
  </div>
);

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
