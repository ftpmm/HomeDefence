import React from 'react';

export const QStyleChariotSvg: React.FC = () => (
  <svg viewBox="0 0 256 256" width="256" height="256" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="qch_hull" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#93c5fd" />
        <stop offset="48%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
      <linearGradient id="qch_deck" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>
      <linearGradient id="qch_tire" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
      <linearGradient id="qch_gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="55%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#ca8a04" />
      </linearGradient>
    </defs>

    {/* 4 Chubby Rounded Tires */}
    <rect x="26" y="48" width="38" height="58" rx="18" fill="url(#qch_tire)" stroke="#3d2314" strokeWidth="7" strokeLinejoin="round" />
    <rect x="33" y="57" width="12" height="22" rx="6" fill="#94a3b8" opacity="0.45" />
    <rect x="192" y="48" width="38" height="58" rx="18" fill="url(#qch_tire)" stroke="#3d2314" strokeWidth="7" strokeLinejoin="round" />
    <rect x="199" y="57" width="12" height="22" rx="6" fill="#94a3b8" opacity="0.45" />

    <rect x="24" y="150" width="40" height="62" rx="19" fill="url(#qch_tire)" stroke="#3d2314" strokeWidth="7" strokeLinejoin="round" />
    <rect x="32" y="160" width="12" height="24" rx="6" fill="#94a3b8" opacity="0.45" />
    <rect x="192" y="150" width="40" height="62" rx="19" fill="url(#qch_tire)" stroke="#3d2314" strokeWidth="7" strokeLinejoin="round" />
    <rect x="200" y="160" width="12" height="24" rx="6" fill="#94a3b8" opacity="0.45" />

    {/* Twin Rear Boosters */}
    <rect x="86" y="210" width="24" height="24" rx="10" fill="#64748b" stroke="#3d2314" strokeWidth="6" />
    <rect x="146" y="210" width="24" height="24" rx="10" fill="#64748b" stroke="#3d2314" strokeWidth="6" />
    <ellipse cx="98" cy="228" rx="7" ry="4" fill="#38bdf8" />
    <ellipse cx="158" cy="228" rx="7" ry="4" fill="#38bdf8" />

    {/* Twin Front Rounded Blaster Barrels */}
    <rect x="104" y="16" width="18" height="42" rx="9" fill="url(#qch_gold)" stroke="#3d2314" strokeWidth="6" />
    <rect x="134" y="16" width="18" height="42" rx="9" fill="url(#qch_gold)" stroke="#3d2314" strokeWidth="6" />
    <circle cx="113" cy="23" r="4" fill="#ffffff" opacity="0.7" />
    <circle cx="143" cy="23" r="4" fill="#ffffff" opacity="0.7" />

    {/* Main Plump Rounded Chariot Body */}
    <rect x="46" y="42" width="164" height="178" rx="46" fill="url(#qch_hull)" stroke="#3d2314" strokeWidth="8" strokeLinejoin="round" />

    {/* Soft Top Nose Highlight */}
    <ellipse cx="128" cy="60" rx="52" ry="11" fill="#dbeafe" opacity="0.55" />

    {/* Side Cream Trim Bumpers */}
    <rect x="52" y="72" width="18" height="114" rx="9" fill="url(#qch_deck)" stroke="#3d2314" strokeWidth="5" />
    <rect x="186" y="72" width="18" height="114" rx="9" fill="url(#qch_deck)" stroke="#3d2314" strokeWidth="5" />

    {/* Front Cute Visor Bumper */}
    <rect x="84" y="46" width="88" height="22" rx="11" fill="url(#qch_gold)" stroke="#3d2314" strokeWidth="5.5" />
    <ellipse cx="110" cy="54" rx="18" ry="4" fill="#ffffff" opacity="0.65" />

    {/* Central Recessed Rounded 2x2 Weapon Bay */}
    <rect x="76" y="78" width="104" height="106" rx="26" fill="#1e293b" stroke="#3d2314" strokeWidth="6" />
    <rect x="82" y="84" width="92" height="94" rx="20" fill="#334155" opacity="0.7" />

    {/* Rear Rounded Spoiler Wing */}
    <rect x="74" y="192" width="108" height="24" rx="12" fill="url(#qch_deck)" stroke="#3d2314" strokeWidth="6" />
    <circle cx="92" cy="204" r="4.5" fill="#fb7185" />
    <circle cx="164" cy="204" r="4.5" fill="#fb7185" />
  </svg>
);

export const QStyleWoodChestSvg: React.FC = () => (
  <svg viewBox="0 0 256 256" width="256" height="256" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="qwc_lid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="55%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="qwc_body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <linearGradient id="qwc_trim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
    </defs>

    {/* Lower Chest Body */}
    <rect x="34" y="114" width="188" height="104" rx="30" fill="url(#qwc_body)" stroke="#3d2314" strokeWidth="8" strokeLinejoin="round" />

    {/* Curved Chubby Lid */}
    <path
      d="M 32 118 C 32 54, 68 38, 128 38 C 188 38, 224 54, 224 118 Z"
      fill="url(#qwc_lid)"
      stroke="#3d2314"
      strokeWidth="8"
      strokeLinejoin="round"
    />

    {/* Smooth Horizontal Seam Band */}
    <rect x="28" y="108" width="200" height="20" rx="10" fill="url(#qwc_trim)" stroke="#3d2314" strokeWidth="6" />

    {/* Vertical Golden Straps */}
    <rect x="60" y="46" width="24" height="168" rx="11" fill="url(#qwc_trim)" stroke="#3d2314" strokeWidth="6" />
    <rect x="172" y="46" width="24" height="168" rx="11" fill="url(#qwc_trim)" stroke="#3d2314" strokeWidth="6" />

    {/* Re-stroke Center Trim Band cleanly over vertical straps */}
    <rect x="28" y="108" width="200" height="18" rx="9" fill="url(#qwc_trim)" stroke="#3d2314" strokeWidth="5.5" />

    {/* Glossy Highlight Pills on Lid */}
    <ellipse cx="128" cy="60" rx="44" ry="9" fill="#fef3c7" opacity="0.65" />
    <circle cx="72" cy="70" r="4" fill="#3d2314" />
    <circle cx="184" cy="70" r="4" fill="#3d2314" />
    <circle cx="72" cy="186" r="4" fill="#3d2314" />
    <circle cx="184" cy="186" r="4" fill="#3d2314" />

    {/* Cute Chubby Center Clasp / Lock */}
    <rect x="106" y="100" width="44" height="48" rx="16" fill="url(#qwc_trim)" stroke="#3d2314" strokeWidth="6.5" />
    <circle cx="128" cy="120" r="8" fill="#3d2314" />
    <rect x="124" y="124" width="8" height="12" rx="4" fill="#3d2314" />
  </svg>
);

export const QStyleGoldChestSvg: React.FC = () => (
  <svg viewBox="0 0 256 256" width="256" height="256" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="qgc_gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="45%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="qgc_body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="qgc_wing" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#bae6fd" />
      </linearGradient>
      <linearGradient id="qgc_gem" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a5f3fc" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>

    {/* Cute Rounded Angel Wings (Left & Right) */}
    <path
      d="M 48 118 C 12 96, 12 62, 42 74 C 54 79, 64 96, 62 118 Z"
      fill="url(#qgc_wing)"
      stroke="#3d2314"
      strokeWidth="6.5"
      strokeLinejoin="round"
    />
    <path
      d="M 48 134 C 16 130, 14 102, 42 108"
      fill="url(#qgc_wing)"
      stroke="#3d2314"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M 208 118 C 244 96, 244 62, 214 74 C 202 79, 192 96, 194 118 Z"
      fill="url(#qgc_wing)"
      stroke="#3d2314"
      strokeWidth="6.5"
      strokeLinejoin="round"
    />
    <path
      d="M 208 134 C 240 130, 242 102, 214 108"
      fill="url(#qgc_wing)"
      stroke="#3d2314"
      strokeWidth="6"
      strokeLinecap="round"
    />

    {/* Lower Golden Chest Body */}
    <rect x="42" y="116" width="172" height="102" rx="30" fill="url(#qgc_body)" stroke="#3d2314" strokeWidth="8" strokeLinejoin="round" />

    {/* Plump Arched Golden Lid */}
    <path
      d="M 38 120 C 38 52, 74 36, 128 36 C 182 36, 218 52, 218 120 Z"
      fill="url(#qgc_gold)"
      stroke="#3d2314"
      strokeWidth="8"
      strokeLinejoin="round"
    />

    {/* Decorative Soft Pearl Trim Bands */}
    <rect x="66" y="45" width="22" height="169" rx="11" fill="#fef08a" stroke="#3d2314" strokeWidth="6" />
    <rect x="168" y="45" width="22" height="169" rx="11" fill="#fef08a" stroke="#3d2314" strokeWidth="6" />

    {/* Seam Rim */}
    <rect x="34" y="108" width="188" height="20" rx="10" fill="url(#qgc_gold)" stroke="#3d2314" strokeWidth="6" />

    {/* Top Cute Crown Crest */}
    <path
      d="M 106 42 L 112 22 L 128 32 L 144 22 L 150 42 Z"
      fill="#fef08a"
      stroke="#3d2314"
      strokeWidth="5.5"
      strokeLinejoin="round"
    />

    {/* Glossy Lid Reflection */}
    <ellipse cx="128" cy="64" rx="40" ry="8" fill="#ffffff" opacity="0.65" />

    {/* Center Glowing Aqua Gem Clasp */}
    <circle cx="128" cy="122" r="24" fill="url(#qgc_gold)" stroke="#3d2314" strokeWidth="6.5" />
    <polygon
      points="128,104 143,122 128,140 113,122"
      fill="url(#qgc_gem)"
      stroke="#3d2314"
      strokeWidth="4.5"
      strokeLinejoin="round"
    />
    <circle cx="123" cy="116" r="3.5" fill="#ffffff" opacity="0.85" />

    {/* Cute Sparkle Stars */}
    <path d="M 52 44 L 55 52 L 63 55 L 55 58 L 52 66 L 49 58 L 41 55 L 49 52 Z" fill="#fef08a" stroke="#3d2314" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M 206 44 L 209 50 L 215 53 L 209 56 L 206 62 L 203 56 L 197 53 L 203 50 Z" fill="#fef08a" stroke="#3d2314" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);
