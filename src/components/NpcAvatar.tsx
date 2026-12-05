import React, { useEffect, useState } from 'react';
import { NPCS } from '../data/gameData';
import { NpcId } from '../types/game';
import {
  getCachedNpcTransparentUrl,
  loadNpcTransparentUrl,
} from '../utils/spriteLoader';

interface NpcAvatarProps {
  npcId: NpcId;
  size?: number;
  className?: string;
}

/**
 * 渲染由 AI 生成的圆润 Q 版伙伴立绘（已从角色立绘图中切分居中并自动去除纯白底色），
 * 使其在草地营地地图、名录卡片及战斗囚笼中自然融入背景。
 */
export const NpcAvatar: React.FC<NpcAvatarProps> = ({
  npcId,
  size = 64,
  className = '',
}) => {
  const cfg = NPCS[npcId] || NPCS.npc_scout;
  const [cutUrl, setCutUrl] = useState<string | null>(() =>
    getCachedNpcTransparentUrl(npcId)
  );

  useEffect(() => {
    const cached = getCachedNpcTransparentUrl(npcId);
    if (cached) {
      setCutUrl(cached);
      return;
    }
    setCutUrl(null);
    let cancelled = false;
    loadNpcTransparentUrl(npcId).then((url) => {
      if (!cancelled && url) {
        setCutUrl(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [npcId]);

  if (!cutUrl) {
    return (
      <span
        aria-label={cfg.name}
        style={{ width: size, height: size }}
        className={`inline-block shrink-0 ${className}`}
      />
    );
  }

  return (
    <img
      src={cutUrl}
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
