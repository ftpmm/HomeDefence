import { NPCS } from '../data/gameData';
import { NpcId } from '../types/game';
import { getCachedNpcIcon } from './spriteLoader';

export function drawNpcCanvasIcon(
  ctx: CanvasRenderingContext2D,
  npcId: NpcId,
  cx: number,
  cy: number,
  size = 48
): void {
  const cached = getCachedNpcIcon(npcId);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    ctx.save();
    ctx.drawImage(cached, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
    return;
  }

  // Fallback soft plump mochi-bean Q-style silhouette while SVG icon decodes
  const cfg = NPCS[npcId] || NPCS.npc_scout;
  const s = size / 64;
  const stroke = '#3b1e0a';
  ctx.save();
  ctx.translate(cx - 32 * s, cy - 32 * s);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Plump bean body
  ctx.fillStyle = cfg.outfitColor || '#4ade80';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(32, 38, 16, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Chubby round face
  ctx.fillStyle = cfg.skinColor || '#ffe6cf';
  ctx.beginPath();
  ctx.ellipse(32, 27, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft curved bangs
  ctx.fillStyle = cfg.hairColor || '#78350f';
  ctx.beginPath();
  ctx.ellipse(32, 19, 15, 7, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy monster-style round eyes
  [26.5, 37.5].forEach((ex) => {
    ctx.fillStyle = '#2b1406';
    ctx.beginPath();
    ctx.arc(ex, 28, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1, 26.8, 1.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Gentle smile
  ctx.beginPath();
  ctx.moveTo(29.5, 32.2);
  ctx.quadraticCurveTo(32, 34.4, 34.5, 32.2);
  ctx.stroke();

  ctx.restore();
}
