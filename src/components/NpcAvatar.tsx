import React from 'react';
import { NPCS } from '../data/gameData';
import { NpcId } from '../types/game';

interface NpcAvatarProps {
  npcId: NpcId;
  size?: number;
  className?: string;
}

/**
 * Q-萌圆滚滚团子精灵画风，与关卡怪物（圆体轮廓、#3b1e0a 深棕粗描边、顶部芽/饰品、
 * 左上角高光、双白点亮瞳、小短脚、柔和赛璐璐渐变）保持完全一致。
 */
export const NpcAvatar: React.FC<NpcAvatarProps> = ({
  npcId,
  size = 56,
  className = '',
}) => {
  const cfg = NPCS[npcId] || NPCS.npc_scout;
  const stroke = '#3b1e0a';
  const bodyColors: Record<NpcId, { top: string; mid: string; bot: string; cheek: string }> = {
    npc_scout: { top: '#a7f3d0', mid: '#4ade80', bot: '#15803d', cheek: '#fb7185' },
    npc_forager: { top: '#ecfccb', mid: '#84cc16', bot: '#3f6212', cheek: '#f472b6' },
    npc_cook: { top: '#fed7aa', mid: '#fb923c', bot: '#c2410c', cheek: '#f43f5e' },
    npc_tinker: { top: '#bae6fd', mid: '#38bdf8', bot: '#0369a1', cheek: '#fb7185' },
    npc_medic: { top: '#cffafe', mid: '#22d3ee', bot: '#0e7490', cheek: '#f472b6' },
    npc_sentry: { top: '#bfdbfe', mid: '#3b82f6', bot: '#1e3a8a', cheek: '#fb7185' },
    npc_diver: { top: '#a5f3fc', mid: '#06b6d4', bot: '#155e75', cheek: '#fb7185' },
    npc_pearl: { top: '#f3e8ff', mid: '#c084fc', bot: '#7e22ce', cheek: '#f472b6' },
    npc_archaeologist: { top: '#fef08a', mid: '#f59e0b', bot: '#92400e', cheek: '#fb7185' },
    npc_guardian: { top: '#f5d0fe', mid: '#d946ef', bot: '#86198f', cheek: '#fb7185' },
    npc_alchemist: { top: '#fef9c3', mid: '#eab308', bot: '#a16207', cheek: '#f472b6' },
    npc_artisan: { top: '#ffedd5', mid: '#f97316', bot: '#9a3412', cheek: '#fb7185' },
    npc_oracle: { top: '#ffe4e6', mid: '#fb7185', bot: '#be123c', cheek: '#f43f5e' },
    npc_pharaoh: { top: '#fef08a', mid: '#fbbf24', bot: '#b45309', cheek: '#fb7185' },
  };
  const pal = bodyColors[npcId] || bodyColors.npc_scout;
  const gradId = `npcGrad_${npcId}`;

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="55%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.bot} />
        </radialGradient>
      </defs>

      {/* Bottom cute stubby monster-style feet */}
      <path
        d="M19 48C17 53 20 57 24.5 56C27 55.5 28 52 27.5 48"
        fill={pal.bot}
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 48C47 53 44 57 39.5 56C37 55.5 36 52 36.5 48"
        fill={pal.bot}
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Side stubby paws / fins */}
      <ellipse
        cx="13"
        cy="38"
        rx="4.8"
        ry="3.8"
        transform="rotate(-22 13 38)"
        fill={pal.mid}
        stroke={stroke}
        strokeWidth="2.5"
      />
      <ellipse
        cx="51"
        cy="38"
        rx="4.8"
        ry="3.8"
        transform="rotate(22 51 38)"
        fill={pal.mid}
        stroke={stroke}
        strokeWidth="2.5"
      />

      {/* Round Chibi Monster-Style Blob Body */}
      <ellipse
        cx="32"
        cy="36"
        rx="19.5"
        ry="17.5"
        fill={`url(#${gradId})`}
        stroke={stroke}
        strokeWidth="3"
      />

      {/* Upper-left glossy highlight shine matching mob sprites */}
      <ellipse
        cx="22.5"
        cy="26"
        rx="5.2"
        ry="2.6"
        transform="rotate(-28 22.5 26)"
        fill="#ffffff"
        opacity="0.58"
      />
      <circle cx="17.5" cy="30.5" r="1.5" fill="#ffffff" opacity="0.55" />

      {/* Warm inner cream belly / face patch for dark/rich variants */}
      <ellipse cx="32" cy="41.5" rx="11.5" ry="7.5" fill="#fffbeb" opacity="0.32" />

      {/* Rosy Cheeks */}
      <ellipse cx="19" cy="39.5" rx="3.2" ry="1.9" fill={pal.cheek} opacity="0.55" />
      <ellipse cx="45" cy="39.5" rx="3.2" ry="1.9" fill={pal.cheek} opacity="0.55" />

      {/* Signature Glossy Dark Brown Eyes with Double White Highlight Dots */}
      <circle cx="24" cy="34.5" r="4.3" fill="#2b1406" />
      <circle cx="22.6" cy="33" r="1.5" fill="#ffffff" />
      <circle cx="25.2" cy="36" r="0.8" fill="#ffffff" opacity="0.9" />

      <circle cx="40" cy="34.5" r="4.3" fill="#2b1406" />
      <circle cx="38.6" cy="33" r="1.5" fill="#ffffff" />
      <circle cx="41.2" cy="36" r="0.8" fill="#ffffff" opacity="0.9" />

      {/* Cute Monster-style smile */}
      <path
        d="M28.5 39.2C30.2 41.4 33.8 41.4 35.5 39.2"
        stroke={stroke}
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Unique NPC Top Accessory (matches monster headgear silhouette!) */}
      {cfg.accessory === 'hood' && (
        <g>
          <path
            d="M17 25C20 14 27 10 34 11C41 12 46 17 48 25C41 21 23 21 17 25Z"
            fill="#16a34a"
            stroke={stroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M36 12L43 8L41 16" fill="#facc15" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {cfg.accessory === 'leaf' && (
        <g>
          <path d="M32 19V11" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M32 13C24 9 19 11 21 16C23 20 29 18 32 14Z"
            fill="#bef264"
            stroke={stroke}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path
            d="M32 13C40 8 45 10 43 15C41 19 35 18 32 14Z"
            fill="#86efac"
            stroke={stroke}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="8.5" r="2.2" fill="#fde047" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
      {cfg.accessory === 'chef' && (
        <g>
          <path
            d="M21 21C17 17 19 10 25 11C27 7 37 7 39 11C45 10 47 17 43 21Z"
            fill="#f8fafc"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="22" y="19" width="20" height="4.5" rx="2" fill="#fef3c7" stroke={stroke} strokeWidth="2.2" />
        </g>
      )}
      {cfg.accessory === 'goggles' && (
        <g>
          <rect x="16" y="19" width="32" height="5" rx="2.5" fill="#92400e" stroke={stroke} strokeWidth="2.2" />
          <circle cx="25" cy="21.5" r="5" fill="#fde047" stroke={stroke} strokeWidth="2.3" />
          <circle cx="39" cy="21.5" r="5" fill="#fde047" stroke={stroke} strokeWidth="2.3" />
          <circle cx="24" cy="20.5" r="2" fill="#ffffff" opacity="0.85" />
          <circle cx="38" cy="20.5" r="2" fill="#ffffff" opacity="0.85" />
        </g>
      )}
      {cfg.accessory === 'cross' && (
        <g>
          <path
            d="M20 21L23 11H41L44 21Z"
            fill="#ffffff"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M32 13.5V19M29.2 16.2H34.8" stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {cfg.accessory === 'visor' && (
        <g>
          <path
            d="M15 24C18 14 46 14 49 24Z"
            fill="#1e40af"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="21" y="21" width="22" height="4.5" rx="2.2" fill="#38bdf8" stroke={stroke} strokeWidth="2" />
        </g>
      )}
      {cfg.accessory === 'snorkel' && (
        <g>
          <path d="M47 36V14C47 11 49 9 52 9" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="32" cy="21" rx="11" ry="4.5" fill="#38bdf8" stroke={stroke} strokeWidth="2.3" />
        </g>
      )}
      {cfg.accessory === 'pearl' && (
        <g>
          <path
            d="M21 21L26 11L32 16L38 11L43 21Z"
            fill="#f472b6"
            stroke={stroke}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="12" r="4" fill="#fdf4ff" stroke={stroke} strokeWidth="2" />
          <circle cx="30.8" cy="10.8" r="1.3" fill="#ffffff" />
        </g>
      )}
      {cfg.accessory === 'turban' && (
        <g>
          <ellipse cx="32" cy="18" rx="14" ry="8" fill="#fef3c7" stroke={stroke} strokeWidth="2.5" />
          <path d="M21 17C28 14 36 14 43 17" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="14" r="3" fill="#a855f7" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
      {cfg.accessory === 'helmet' && (
        <g>
          <path
            d="M15 24C17 12 47 12 49 24Z"
            fill="#f59e0b"
            stroke={stroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M16 14L11 8M48 14L53 8" stroke="#fef3c7" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}
      {cfg.accessory === 'witch' && (
        <g>
          <ellipse cx="32" cy="21" rx="19" ry="4" fill="#7e22ce" stroke={stroke} strokeWidth="2.4" />
          <path
            d="M22 20L32 5L42 20Z"
            fill="#9333ea"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M24 18H40" stroke="#facc15" strokeWidth="2.5" />
        </g>
      )}
      {cfg.accessory === 'anvil' && (
        <g>
          <path
            d="M18 19C20 12 44 12 46 19Z"
            fill="#64748b"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="28" y="8" width="8" height="7" rx="1.5" fill="#fbbf24" stroke={stroke} strokeWidth="2" />
        </g>
      )}
      {cfg.accessory === 'crown' && (
        <g>
          <circle cx="32" cy="14" r="6.5" fill="#38bdf8" stroke={stroke} strokeWidth="2.2" />
          <path d="M19 19L24 9L32 14L40 9L45 19Z" fill="#fde047" stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="32" cy="13.5" r="2.2" fill="#ffffff" />
        </g>
      )}
      {cfg.accessory === 'pharaoh' && (
        <g>
          <path
            d="M14 28L19 12H45L50 28L45 31L42 21H22L19 31Z"
            fill="#facc15"
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M22 16H42M20 20H44" stroke="#1d4ed8" strokeWidth="2.2" />
          <circle cx="32" cy="12" r="3" fill="#22d3ee" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
};
