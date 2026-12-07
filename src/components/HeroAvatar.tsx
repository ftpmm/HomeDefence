import React, { useEffect, useState } from 'react';
import { HERO_CLASSES } from '../data/gameData';
import { HeroClassId, HeroId, MaterialTier } from '../types/game';
import { getCachedHeroAvatarUrl, loadHeroAvatarUrl } from '../utils/spriteLoader';

interface HeroAvatarProps {
  heroId: HeroId;
  size?: number;
  className?: string;
}

export const HeroAvatar: React.FC<HeroAvatarProps> = ({ heroId, size = 56, className = '' }) => {
  switch (heroId) {
    case 'bullet':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M20 26C20 13 26 7 32 7C38 7 44 13 44 26V48C44 50.5 42 52 39.5 52H24.5C22 52 20 50.5 20 48V26Z"
            fill="url(#bulletGrad)"
            stroke="#1e293b"
            strokeWidth="3"
          />
          <path d="M20 42H44" stroke="#1e293b" strokeWidth="2.5" />
          <rect x="21" y="44" width="22" height="6" rx="1.5" fill="#b45309" />
          <circle cx="27" cy="27" r="4.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          <circle cx="37" cy="27" r="4.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          <circle cx="27.8" cy="27" r="2" fill="#0f172a" />
          <circle cx="36.2" cy="27" r="2" fill="#0f172a" />
          <path d="M29 34.5H35" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M25 14C24 17 24 20 24 22" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
          <defs>
            <linearGradient id="bulletGrad" x1="20" y1="8" x2="44" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fde047" />
              <stop offset="0.55" stopColor="#d97706" />
              <stop offset="1" stopColor="#92400e" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'wukong':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="15" cy="31" r="6" fill="#fed7aa" stroke="#1e293b" strokeWidth="2.5" />
          <circle cx="49" cy="31" r="6" fill="#fed7aa" stroke="#1e293b" strokeWidth="2.5" />
          <path
            d="M16 29C14 19 21 11 32 11C43 11 50 19 48 29C51 35 46 47 39 51L32 56L25 51C18 47 13 35 16 29Z"
            fill="#92400e"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M21 26C21 22 26 21 32 24C38 21 43 22 43 26C44 33 41 42 32 45C23 42 20 33 21 26Z"
            fill="#fed7aa"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <path
            d="M18 22C23 18 41 18 46 22C45 25 41 26 32 25C23 26 19 25 18 22Z"
            fill="#facc15"
            stroke="#1e293b"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="21.5" r="3" fill="#ef4444" stroke="#1e293b" strokeWidth="1.8" />
          <path d="M24 29L29 31" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 29L35 31" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="27" cy="32.5" r="2" fill="#1e293b" />
          <circle cx="37" cy="32.5" r="2" fill="#1e293b" />
          <path d="M27 38.5C30 40.5 34 40.5 37 38.5" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'needle':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M12 25C16 15 26 17 31 19C38 22 47 11 53 18C56 22 50 28 45 25"
            stroke="#ef4444"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M25 14C25 9.5 28.5 7 32 7C35.5 7 39 9.5 39 14C39 20 35 45 32 57C29 45 25 20 25 14Z"
            fill="url(#needleGrad)"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="17" rx="2.6" ry="5.5" fill="#0f172a" />
          <path d="M29 18H35" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M28 28L31 30" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 28L33 30" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          <defs>
            <linearGradient id="needleGrad" x1="25" y1="8" x2="39" y2="57" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f8fafc" />
              <stop offset="0.5" stopColor="#cbd5e1" />
              <stop offset="1" stopColor="#64748b" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'flashlight':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path d="M21 15L15 7M32 12V4M43 15L49 7" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M17 17L47 17L41 29H23L17 17Z"
            fill="#f59e0b"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="16" rx="14.5" ry="4.5" fill="#fef08a" stroke="#1e293b" strokeWidth="2.5" />
          <rect x="23" y="29" width="18" height="25" rx="4" fill="#fbbf24" stroke="#1e293b" strokeWidth="2.8" />
          <circle cx="28" cy="37" r="3.6" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="36" cy="37" r="3.6" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="28.3" cy="37" r="1.5" fill="#0f172a" />
          <circle cx="35.7" cy="37" r="1.5" fill="#0f172a" />
          <ellipse cx="32" cy="45" rx="3" ry="3.8" fill="#ef4444" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );

    case 'poop':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M32 10C35 14 36 18 33 21C40 21 44 25 43 30C49 32 52 37 50 43C48 49 41 53 32 53C23 53 16 49 14 43C12 37 15 32 21 30C20 25 24 21 30 21C29 17 30 13 32 10Z"
            fill="#92400e"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M22 33C26 35 38 35 42 33" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
          <circle cx="26" cy="39" r="3.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="38" cy="39" r="3.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="26.5" cy="39" r="1.7" fill="#0f172a" />
          <circle cx="37.5" cy="39" r="1.7" fill="#0f172a" />
          <path d="M29 45.5C31 47 33 47 35 45.5" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'fireman':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M32 7C37 16 45 20 46 31C48 28 51 25 51 22C55 31 53 45 43 52C38 55 26 55 21 52C11 45 10 31 15 22C17 25 19 27 20 29C20 19 27 14 32 7Z"
            fill="#f97316"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M32 21C36 28 41 33 40 43C38 48 26 48 24 43C23 34 27 28 32 21Z"
            fill="#fde047"
          />
          <circle cx="27" cy="37" r="3.5" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="37" cy="37" r="3.5" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="27.5" cy="37" r="1.6" fill="#0f172a" />
          <circle cx="36.5" cy="37" r="1.6" fill="#0f172a" />
          <path d="M28 44C31 46 33 46 36 44" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'pea':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 16C32 11 36 8 42 10C39 14 35 16 32 16Z" fill="#22c55e" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 16C31 11 26 9 22 12C25 15 29 16 32 16Z" fill="#4ade80" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="18" fill="url(#peaGrad)" stroke="#1e293b" strokeWidth="2.8" />
          <circle cx="26" cy="33" r="3.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="38" cy="33" r="3.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="26.5" cy="33" r="1.7" fill="#0f172a" />
          <circle cx="37.5" cy="33" r="1.7" fill="#0f172a" />
          <circle cx="24" cy="24" r="3" fill="#dcfce7" opacity="0.7" />
          <path d="M29 41C31 43 33 43 35 41" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" />
          <defs>
            <linearGradient id="peaGrad" x1="18" y1="20" x2="46" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#a3e635" />
              <stop offset="1" stopColor="#4d7c0f" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'sausage':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(-24 32 32)">
            <path d="M27 11L32 7L37 11" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="22" y="12" width="20" height="40" rx="10" fill="url(#sausageGrad)" stroke="#1e293b" strokeWidth="2.8" />
            <path d="M27 19V34" stroke="#fca5a5" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
            <path d="M24 27L31 24M33 34L40 31M24 41L32 38" stroke="#7f1d1d" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M27 53L32 57L37 53" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <defs>
            <linearGradient id="sausageGrad" x1="22" y1="12" x2="42" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ef4444" />
              <stop offset="1" stopColor="#991b1b" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'laserbeam':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#06b6d4" opacity="0.22" />
          <g transform="rotate(30 32 32)">
            <rect x="24" y="10" width="16" height="34" rx="5" fill="#0284c7" stroke="#1e293b" strokeWidth="2.8" />
            <polygon points="32,4 40,14 24,14" fill="#67e8f9" stroke="#1e293b" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="32" cy="27" r="6" fill="#a5f3fc" stroke="#1e293b" strokeWidth="2.2" />
            <rect x="21" y="42" width="22" height="9" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="2.6" />
          </g>
          <path d="M14 18L20 22M50 18L44 22M12 36L19 34" stroke="#67e8f9" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'fan':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="30" r="21" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.8" />
          <circle cx="32" cy="30" r="16.5" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
          <path d="M32 30C27 21 31 15 36 16C40 17 37 25 32 30Z" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
          <path d="M32 30C41 25 47 29 46 34C45 38 37 35 32 30Z" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
          <path d="M32 30C37 39 33 45 28 44C24 43 27 35 32 30Z" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
          <path d="M32 30C23 35 17 31 18 26C19 22 27 25 32 30Z" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
          <circle cx="32" cy="30" r="5" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
          <path d="M23 50H41L44 56H20L23 50Z" fill="#475569" stroke="#1e293b" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );

    case 'icicle':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="34" r="20" fill="#7dd3fc" opacity="0.22" />
          <polygon points="18,48 13,22 26,38" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="46,48 51,22 38,38" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="32,8 43,48 21,48" fill="url(#icicleGrad)" stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M32 14L27 42" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
          <defs>
            <linearGradient id="icicleGrad" x1="21" y1="8" x2="43" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="0.6" stopColor="#7dd3fc" />
              <stop offset="1" stopColor="#0284c7" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'tornado':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="18" rx="22" ry="7.5" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.6" />
          <ellipse cx="33" cy="27" rx="17" ry="6" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.5" />
          <ellipse cx="31" cy="36" rx="12" ry="5" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.4" />
          <ellipse cx="33" cy="44" rx="7.5" ry="4" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.2" />
          <path d="M29 48L33 56L36 48" fill="#64748b" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="23,25 29,28 24,30" fill="#fde047" stroke="#1e293b" strokeWidth="1.2" />
          <polygon points="41,25 35,28 40,30" fill="#fde047" stroke="#1e293b" strokeWidth="1.2" />
        </svg>
      );

    case 'icetea':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(-18 32 32)">
            <rect x="26" y="7" width="12" height="7" rx="2" fill="#facc15" stroke="#1e293b" strokeWidth="2.4" />
            <path
              d="M27 14H37L42 23V49C42 52 39.5 54 36.5 54H27.5C24.5 54 22 52 22 49V23L27 14Z"
              fill="#b45309"
              stroke="#1e293b"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect x="22.5" y="27" width="19" height="14" fill="#fef08a" stroke="#1e293b" strokeWidth="2" />
            <circle cx="32" cy="34" r="4" fill="#ef4444" stroke="#1e293b" strokeWidth="1.6" />
            <path d="M26 20V25" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <circle cx="48" cy="18" r="3" fill="#a5f3fc" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="15" cy="43" r="2.8" fill="#a5f3fc" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );

    case 'paperplane':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 52L22 42" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
          <polygon points="54,10 10,30 27,36 54,10" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="54,10 27,36 33,53 54,10" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="27,36 33,53 39,41 27,36" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );

    case 'battery':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(18 32 32)">
            <rect x="26" y="7" width="12" height="6" rx="2" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.4" />
            <rect x="19" y="13" width="26" height="40" rx="5" fill="#eab308" stroke="#1e293b" strokeWidth="2.8" />
            <rect x="19" y="25" width="26" height="22" fill="#2563eb" stroke="#1e293b" strokeWidth="2.4" />
            <path d="M33 28L28 36H33L31 43L37 35H32L33 28Z" fill="#fde047" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'banana':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M44 12L49 14L47 21C49 34 39 49 19 52C14 53 10 50 11 47C19 44 35 36 40 19L44 12Z"
            fill="#facc15"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M44 12L49 14L47 18L42 16Z" fill="#65a30d" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="13" cy="49" r="2.5" fill="#78350f" />
          <path d="M23 44C32 40 38 33 41 24" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'tianlong':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="21" fill="#facc15" opacity="0.25" />
          <path d="M18 19L10 9L25 15Z" fill="#fbbf24" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 19L54 9L39 15Z" fill="#fbbf24" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
          <path
            d="M17 24C18 16 25 13 32 13C39 13 46 16 47 24L49 37L39 49H25L15 37L17 24Z"
            fill="url(#tianlongGrad)"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon points="22,26 29,29 23,32" fill="#ef4444" stroke="#1e293b" strokeWidth="1.2" />
          <polygon points="42,26 35,29 41,32" fill="#ef4444" stroke="#1e293b" strokeWidth="1.2" />
          <path d="M23 40L28 44L32 39L36 44L41 40" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="tianlongGrad" x1="18" y1="14" x2="46" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef08a" />
              <stop offset="0.6" stopColor="#f59e0b" />
              <stop offset="1" stopColor="#b45309" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'basketball':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="21" fill="url(#bballGrad)" stroke="#1e293b" strokeWidth="2.8" />
          <path d="M11 32H53M32 11V53" stroke="#1e293b" strokeWidth="2.4" />
          <path d="M17 17C25 25 25 39 17 47" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M47 17C39 25 39 39 47 47" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <defs>
            <linearGradient id="bballGrad" x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fb923c" />
              <stop offset="1" stopColor="#c2410c" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'monstereye':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="20" fill="#9333ea" stroke="#1e293b" strokeWidth="2.8" />
          <path d="M16 18L11 11M48 18L53 11M13 36L7 39M51 36L57 39" stroke="#9333ea" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="12.5" fill="#fef2f2" stroke="#1e293b" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="6.5" fill="#ef4444" stroke="#1e293b" strokeWidth="1.8" />
          <ellipse cx="32" cy="32" rx="2.3" ry="5" fill="#0f172a" />
          <circle cx="29" cy="28" r="2" fill="#ffffff" />
        </svg>
      );

    case 'trieye':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#a855f7" opacity="0.24" />
          <path
            d="M12 31C18 19 26 16 32 16C38 16 46 19 52 31C46 43 38 46 32 46C26 46 18 43 12 31Z"
            fill="#f3e8ff"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="8.5" fill="#9333ea" stroke="#1e293b" strokeWidth="2.2" />
          <circle cx="32" cy="31" r="3.5" fill="#fde047" />
          <path d="M32 10L25 18M32 10L32 17M32 10L39 18" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 48L24 41M32 53V45M46 48L40 41" stroke="#c084fc" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'caishen':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          {/* Hat Side Wings */}
          <rect x="7" y="18" width="11" height="7" rx="3.5" fill="#dc2626" stroke="#1e293b" strokeWidth="2.4" />
          <rect x="46" y="18" width="11" height="7" rx="3.5" fill="#dc2626" stroke="#1e293b" strokeWidth="2.4" />
          {/* Hat Crown */}
          <path d="M18 22C18 12 24 9 32 9C40 9 46 12 46 22H18Z" fill="#ef4444" stroke="#1e293b" strokeWidth="2.6" />
          <circle cx="32" cy="14" r="4" fill="#facc15" stroke="#1e293b" strokeWidth="2" />
          {/* Face */}
          <circle cx="32" cy="33" r="13.5" fill="#fed7aa" stroke="#1e293b" strokeWidth="2.6" />
          {/* Happy Eyes & Cheeks */}
          <path d="M24 30C25.5 28.5 28 28.5 29.5 30" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34.5 30C36 28.5 38.5 28.5 40 30" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="23.5" cy="34.5" r="2.5" fill="#fb7185" opacity="0.65" />
          <circle cx="40.5" cy="34.5" r="2.5" fill="#fb7185" opacity="0.65" />
          {/* Beard */}
          <path d="M20 37C21 48 26 53 32 54C38 53 43 48 44 37C39 40 25 40 20 37Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.4" />
          {/* Gold Ingot */}
          <path d="M21 49L26 45H38L43 49C43 54 38 56 32 56C26 56 21 54 21 49Z" fill="#facc15" stroke="#1e293b" strokeWidth="2.2" />
        </svg>
      );

    case 'sword':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#38bdf8" opacity="0.18" />
          <g transform="rotate(35 32 32)">
            <path d="M32 6L38 17V41H26V17L32 6Z" fill="url(#swordGrad)" stroke="#1e293b" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M32 10V40" stroke="#ffffff" strokeWidth="2" opacity="0.8" />
            <path d="M20 40H44L41 45H23L20 40Z" fill="#facc15" stroke="#1e293b" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="29" y="45" width="6" height="10" rx="2" fill="#0284c7" stroke="#1e293b" strokeWidth="2.2" />
            <circle cx="32" cy="56.5" r="3.5" fill="#facc15" stroke="#1e293b" strokeWidth="2" />
          </g>
          <defs>
            <linearGradient id="swordGrad" x1="26" y1="6" x2="38" y2="41" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="0.5" stopColor="#38bdf8" />
              <stop offset="1" stopColor="#0284c7" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'icepalm':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="33" r="21" fill="#22d3ee" opacity="0.25" />
          <path
            d="M17 31V22C17 19.5 21 19.5 21 22V28V14C21 11 26 11 26 14V27V11C26 8 31.5 8 31.5 11V27V13C31.5 10 37 10 37 13V28L41 24C43 22 47 24.5 45 28L39 40C37 46 34 52 27 52C20 52 17 45 17 39V31Z"
            fill="url(#icePalmGrad)"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M24 35C27 33 32 33 35 36" stroke="#ecfeff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 19L16 14M48 16L52 12M49 40L54 42" stroke="#67e8f9" strokeWidth="2.5" strokeLinecap="round" />
          <defs>
            <linearGradient id="icePalmGrad" x1="18" y1="10" x2="42" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#a5f3fc" />
              <stop offset="1" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'wheel':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#f97316" opacity="0.22" />
          <path
            d="M32 7L36 14L44 10L44 18L53 19L48 26L56 32L48 38L53 45L44 46L44 54L36 50L32 57L28 50L20 54L20 46L11 45L16 38L8 32L16 26L11 19L20 18L20 10L28 14L32 7Z"
            fill="#ef4444"
            stroke="#1e293b"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="15" fill="#fbbf24" stroke="#1e293b" strokeWidth="2.6" />
          <circle cx="32" cy="32" r="8" fill="#1e293b" />
          <circle cx="32" cy="32" r="4" fill="#fef08a" />
          <path d="M32 17V24M32 40V47M17 32H24M40 32H47" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'boomerang':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M32 8C37 16 39 24 38 27C41 26 49 27 56 32C48 37 40 39 37 38C38 41 37 49 32 56C27 48 25 40 26 37C23 38 15 37 8 32C16 27 24 25 27 26C26 23 27 15 32 8Z"
            fill="url(#boomGrad)"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="6" fill="#78350f" stroke="#1e293b" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="2.5" fill="#fef08a" />
          <defs>
            <linearGradient id="boomGrad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fde047" />
              <stop offset="1" stopColor="#d97706" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'cleaver':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(-28 32 32)">
            <rect x="28" y="38" width="9" height="19" rx="4" fill="#78350f" stroke="#1e293b" strokeWidth="2.6" />
            <path
              d="M17 11H44C46 11 47 12.5 47 14.5V37C47 39 45.5 40 43.5 40H19C17 40 16 38.5 16 36.5L17 11Z"
              fill="url(#cleaverGrad)"
              stroke="#1e293b"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="40" cy="17" r="3" fill="#1e293b" />
            <path d="M19 15V36" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          </g>
          <defs>
            <linearGradient id="cleaverGrad" x1="16" y1="11" x2="47" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f8fafc" />
              <stop offset="0.6" stopColor="#cbd5e1" />
              <stop offset="1" stopColor="#64748b" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'droplet':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="49" rx="18" ry="6" fill="#0ea5e9" opacity="0.35" stroke="#38bdf8" strokeWidth="2" />
          <path
            d="M32 9C32 9 48 26 48 37C48 45.8 40.8 52 32 52C23.2 52 16 45.8 16 37C16 26 32 9 32 9Z"
            fill="url(#dropGrad)"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M24 31C22 35 23 41 26 44" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
          <circle cx="13" cy="24" r="3" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="51" cy="24" r="3" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.6" />
          <defs>
            <linearGradient id="dropGrad" x1="20" y1="12" x2="44" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7dd3fc" />
              <stop offset="0.6" stopColor="#0ea5e9" />
              <stop offset="1" stopColor="#0369a1" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'fist':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path d="M13 38L9 25L18 27L22 14L31 20L39 10L44 22L54 19L50 35" fill="#f97316" opacity="0.8" stroke="#ea580c" strokeWidth="2" strokeLinejoin="round" />
          <path
            d="M17 30C17 24 22 21 26 21H42C46 21 49 25 49 30V41C49 46 44 50 38 50H25C19 50 17 45 17 39V30Z"
            fill="#d6d3d1"
            stroke="#1e293b"
            strokeWidth="2.8"
          />
          <path d="M24 21V31M31 21V31M38 21V31M18 33H37C40 33 41 38 37 38H24" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="23" y="49" width="19" height="6" rx="2.5" fill="#78716c" stroke="#1e293b" strokeWidth="2.2" />
        </svg>
      );

    case 'capsule':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="46" rx="20" ry="9" fill="#22c55e" opacity="0.4" stroke="#15803d" strokeWidth="2" />
          <g transform="rotate(-32 32 31)">
            <rect x="21" y="13" width="22" height="36" rx="11" fill="#ffffff" stroke="#1e293b" strokeWidth="2.8" />
            <path d="M21 31H43V38C43 44.1 38.1 49 32 49C25.9 49 21 44.1 21 38V31Z" fill="#22c55e" stroke="#1e293b" strokeWidth="2.8" />
            <path d="M27 19V26" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <circle cx="48" cy="20" r="3" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
          <circle cx="15" cy="44" r="2.5" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
        </svg>
      );

    case 'plug':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <path d="M13 24L20 17L17 26L23 23" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M51 24L44 17L47 26L41 23" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="23" y="10" width="5" height="12" rx="2" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.4" />
          <rect x="36" y="10" width="5" height="12" rx="2" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.4" />
          <path
            d="M17 22H47V34C47 41 41 46 32 46C23 46 17 41 17 34V22Z"
            fill="#60a5fa"
            stroke="#1e293b"
            strokeWidth="2.8"
          />
          <rect x="28" y="46" width="8" height="10" rx="2" fill="#1d4ed8" stroke="#1e293b" strokeWidth="2.4" />
          <path d="M33 27L28 34H33L31 40L37 33H32L33 27Z" fill="#fde047" stroke="#1e293b" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );

    case 'wanbing':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#fde047" opacity="0.22" />
          <path d="M13 18L26 24M11 32H24M14 44L26 38M51 18L38 24M53 32H40M50 44L38 38" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
          <g transform="rotate(-14 32 32)">
            <rect x="19" y="15" width="26" height="34" rx="3.5" fill="#fef3c7" stroke="#1e293b" strokeWidth="2.8" />
            <rect x="21" y="15" width="7" height="34" fill="#d97706" stroke="#1e293b" strokeWidth="2" />
            <path d="M32 23H40M32 30H41M32 37H39" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'relic':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="30" r="21" fill="#60a5fa" opacity="0.24" />
          <path d="M12 28C16 20 22 22 26 27M52 28C48 20 42 22 38 27" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M27 11H37V22H47V32H37V53H27V32H17V22H27V11Z"
            fill="url(#relicGrad)"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="27" r="4.5" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
          <defs>
            <linearGradient id="relicGrad" x1="20" y1="11" x2="44" y2="53" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e0f2fe" />
              <stop offset="0.5" stopColor="#38bdf8" />
              <stop offset="1" stopColor="#1d4ed8" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'vine':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="30" r="21" fill="#4ade80" opacity="0.22" />
          <path
            d="M32 38C25 30 16 26 14 17C19 19 23 24 27 28C27 18 32 10 40 9C39 16 37 22 34 27C41 21 48 18 52 24C47 29 41 34 34 38"
            stroke="#16a34a"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="17" r="4" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
          <circle cx="40" cy="11" r="4" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
          <circle cx="51" cy="24" r="4" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
          <path d="M21 37H43L40 53H24L21 37Z" fill="#78350f" stroke="#1e293b" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="19" y="34" width="26" height="6" rx="2" fill="#92400e" stroke="#1e293b" strokeWidth="2.4" />
        </svg>
      );

    case 'dragon':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="33" r="21" fill="#ef4444" opacity="0.24" />
          {/* Horns */}
          <path d="M20 22L12 10L25 18Z" fill="#fde047" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M44 22L52 10L39 18Z" fill="#fde047" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Dragon Head */}
          <path
            d="M17 25C17 17 24 14 32 14C40 14 47 17 47 25L49 38L40 49H24L15 38L17 25Z"
            fill="#dc2626"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Glowing Eyes */}
          <path d="M22 27L28 30L23 32Z" fill="#fde047" />
          <path d="M42 27L36 30L41 32Z" fill="#fde047" />
          {/* Flame Maw */}
          <path d="M22 41L27 46L32 41L37 46L42 41" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'luckycat':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
          {/* Ears */}
          <path d="M16 26L14 11L26 19Z" fill="#facc15" stroke="#1e293b" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M48 26L50 11L38 19Z" fill="#facc15" stroke="#1e293b" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Cat Head/Body */}
          <path
            d="M14 34C14 22 21 16 32 16C43 16 50 22 50 34C50 47 43 53 32 53C21 53 14 47 14 34Z"
            fill="url(#catGrad)"
            stroke="#1e293b"
            strokeWidth="2.8"
          />
          {/* Eyes & Whiskers */}
          <path d="M22 29C23.5 27 26.5 27 28 29" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M36 29C37.5 27 40.5 27 42 29" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="33" r="2" fill="#ef4444" />
          <path d="M29 36C31 38 33 38 35 36" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          {/* Red Collar & Bell */}
          <path d="M18 42C24 45 40 45 46 42" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="45" r="4.5" fill="#fde047" stroke="#1e293b" strokeWidth="2" />
          {/* Floating Coin */}
          <circle cx="51" cy="22" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.8" />
          <defs>
            <linearGradient id="catGrad" x1="16" y1="16" x2="48" y2="53" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef08a" />
              <stop offset="1" stopColor="#eab308" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
};

export const ShardIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 7C5 5.9 5.9 5 7 5H10C10 3.6 11.1 2.5 12.5 2.5C13.9 2.5 15 3.6 15 5H17C18.1 5 19 5.9 19 7V10C20.4 10 21.5 11.1 21.5 12.5C21.5 13.9 20.4 15 19 15V17C19 18.1 18.1 19 17 19H7C5.9 19 5 18.1 5 17V7Z"
      fill="#facc15"
      stroke="#1e293b"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const ResourceIcon: React.FC<{ type: 'meat' | 'coin' | 'gem' | 'ticket'; size?: number }> = ({
  type,
  size = 20,
}) => {
  if (type === 'meat') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M22 6C26 8 27 14 22 19C17 24 12 23 10 20C8 17 10 11 14 8C17 5 20 5 22 6Z" fill="#ea580c" stroke="#451a03" strokeWidth="2.2" />
        <path d="M10 20L6 25C5 26 6 28 8 27L12 22" fill="#fef3c7" stroke="#451a03" strokeWidth="2" />
        <ellipse cx="18" cy="11" rx="2.5" ry="1.4" transform="rotate(-35 18 11)" fill="#fdba74" />
      </svg>
    );
  }
  if (type === 'coin') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" fill="#facc15" stroke="#78350f" strokeWidth="2.4" />
        <circle cx="16" cy="16" r="8" fill="#fde047" stroke="#b45309" strokeWidth="1.5" />
        <path d="M16 11V21M13 13.5H19" stroke="#92400e" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'gem') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M10 6H22L28 14L16 27L4 14L10 6Z" fill="#22c55e" stroke="#14532d" strokeWidth="2.3" strokeLinejoin="round" />
        <path d="M10 6L13 14L16 27L19 14L22 6M4 14H28" stroke="#86efac" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <rect x="4" y="8" width="24" height="16" rx="3" fill="#fbbf24" stroke="#78350f" strokeWidth="2.2" />
      <path d="M11 8V24" stroke="#78350f" strokeWidth="1.8" strokeDasharray="3 2" />
      <circle cx="20" cy="16" r="3" fill="#fef08a" stroke="#78350f" strokeWidth="1.5" />
    </svg>
  );
};

export const ChestIcon: React.FC<{ tier: 'wood' | 'gold' | 'diamond'; size?: number }> = ({
  tier,
  size = 38,
}) => {
  const palette =
    tier === 'wood'
      ? { body: '#b45309', lid: '#d97706', trim: '#94a3b8', gem: '#fbbf24' }
      : tier === 'gold'
        ? { body: '#d97706', lid: '#facc15', trim: '#fef08a', gem: '#38bdf8' }
        : { body: '#ec4899', lid: '#f472b6', trim: '#fde047', gem: '#38bdf8' };
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <rect x="7" y="18" width="34" height="21" rx="4" fill={palette.body} stroke="#1e293b" strokeWidth="2.8" />
      <path d="M6 19C6 12 12 9 24 9C36 9 42 12 42 19H6Z" fill={palette.lid} stroke="#1e293b" strokeWidth="2.8" />
      <rect x="12" y="10" width="4" height="29" fill={palette.trim} stroke="#1e293b" strokeWidth="1.8" />
      <rect x="32" y="10" width="4" height="29" fill={palette.trim} stroke="#1e293b" strokeWidth="1.8" />
      <path d="M24 17L29 22L24 27L19 22L24 17Z" fill={palette.gem} stroke="#1e293b" strokeWidth="2" />
    </svg>
  );
};

export const LockBadgeIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    {/* Soft drop shadow */}
    <ellipse cx="24" cy="43" rx="14" ry="3.2" fill="#0b0d14" opacity="0.45" />
    {/* Metallic steel shackle (outer thick outline + silver body + bright highlight) */}
    <path
      d="M15 22V15.5C15 10.25 19.03 6 24 6C28.97 6 33 10.25 33 15.5V22"
      stroke="#0b0d14"
      strokeWidth="9"
      strokeLinecap="round"
    />
    <path
      d="M15 22V15.5C15 10.25 19.03 6 24 6C28.97 6 33 10.25 33 15.5V22"
      stroke="#94a3b8"
      strokeWidth="4.6"
      strokeLinecap="round"
    />
    <path
      d="M14.6 20V15.5C14.6 10.7 18.6 7 23.6 7"
      stroke="#f8fafc"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Shackle collar rings */}
    <rect x="11.5" y="19.5" width="7" height="3.5" rx="1.2" fill="#cbd5e1" stroke="#0b0d14" strokeWidth="1.8" />
    <rect x="29.5" y="19.5" width="7" height="3.5" rx="1.2" fill="#cbd5e1" stroke="#0b0d14" strokeWidth="1.8" />
    {/* Golden padlock body */}
    <rect
      x="9"
      y="21"
      width="30"
      height="21"
      rx="6"
      fill="#f59e0b"
      stroke="#0b0d14"
      strokeWidth="3"
    />
    {/* Bottom bronze shadow bevel */}
    <path
      d="M11 35.5C11 38.2 12.8 40 15.5 40H32.5C35.2 40 37 38.2 37 35.5V37.2C37 39.6 35 41 32.5 41H15.5C13 41 11 39.6 11 37.2V35.5Z"
      fill="#b45309"
    />
    {/* Upper bright gold face & top specular bar */}
    <rect x="11.5" y="23" width="25" height="14" rx="4" fill="#fbbf24" />
    <path
      d="M14 24.8H34"
      stroke="#fef08a"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Corner rivets */}
    <circle cx="14.5" cy="26.5" r="1.1" fill="#b45309" />
    <circle cx="33.5" cy="26.5" r="1.1" fill="#b45309" />
    <circle cx="14.5" cy="36.5" r="1.1" fill="#b45309" />
    <circle cx="33.5" cy="36.5" r="1.1" fill="#b45309" />
    {/* Keyhole */}
    <circle cx="24" cy="29.5" r="3.4" fill="#451a03" stroke="#0b0d14" strokeWidth="1.4" />
    <path d="M22.2 31.2L21.3 36.2H26.7L25.8 31.2H22.2Z" fill="#451a03" stroke="#0b0d14" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="23.2" cy="28.7" r="0.9" fill="#fde047" opacity="0.7" />
  </svg>
);

export const MaterialIcon: React.FC<{ tier: MaterialTier; size?: number }> = ({
  tier,
  size = 20,
}) => {
  const palette =
    tier === 'green'
      ? { outer: '#16a34a', mid: '#4ade80', hi: '#bbf7d0', shape: 'gear' as const }
      : tier === 'blue'
        ? { outer: '#0284c7', mid: '#38bdf8', hi: '#bae6fd', shape: 'core' as const }
        : tier === 'purple'
          ? { outer: '#9333ea', mid: '#c084fc', hi: '#f3e8ff', shape: 'crystal' as const }
          : { outer: '#d97706', mid: '#facc15', hi: '#fef08a', shape: 'crown' as const };

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="13.5" fill={palette.outer} stroke="#1e293b" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="10.2" fill={palette.mid} />
      {palette.shape === 'gear' && (
        <path
          d="M16 9L18 11.5L21 11L20.5 14L23 16L20.5 18L21 21L18 20.5L16 23L14 20.5L11 21L11.5 18L9 16L11.5 14L11 11L14 11.5L16 9Z"
          fill={palette.hi}
          stroke="#14532d"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
      {palette.shape === 'core' && (
        <path
          d="M16 7.5L23.5 16L16 24.5L8.5 16L16 7.5Z"
          fill={palette.hi}
          stroke="#0c4a6e"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
      {palette.shape === 'crystal' && (
        <path
          d="M16 7L22 12.5L19.5 24H12.5L10 12.5L16 7Z"
          fill={palette.hi}
          stroke="#581c87"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
      {palette.shape === 'crown' && (
        <path
          d="M9.5 21L8.5 12L13 15.5L16 10L19 15.5L23.5 12L22.5 21H9.5Z"
          fill={palette.hi}
          stroke="#78350f"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
      <circle cx="16" cy="16" r="2.6" fill="#ffffff" opacity="0.85" />
    </svg>
  );
};

export const HeroClassHeadAvatar: React.FC<{
  classId: HeroClassId;
  fallbackHeroId?: HeroId;
  size?: number;
  className?: string;
}> = ({ classId, fallbackHeroId = 'bullet', size = 56, className = '' }) => {
  const cfg = HERO_CLASSES[classId] || HERO_CLASSES.gun;
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() =>
    getCachedHeroAvatarUrl(classId)
  );

  useEffect(() => {
    const cached = getCachedHeroAvatarUrl(classId);
    if (cached) {
      setAvatarUrl(cached);
      return;
    }
    setAvatarUrl(null);
    let cancelled = false;
    loadHeroAvatarUrl(classId).then((url) => {
      if (!cancelled && url) {
        setAvatarUrl(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [classId]);

  if (!avatarUrl) {
    return <HeroAvatar heroId={fallbackHeroId} size={size} className={className} />;
  }

  return (
    <img
      src={avatarUrl}
      alt={cfg.name}
      width={size}
      height={size}
      draggable={false}
      referrerPolicy="no-referrer"
      style={{ width: size, height: size }}
      className={`object-contain select-none pointer-events-none ${className}`}
    />
  );
};


