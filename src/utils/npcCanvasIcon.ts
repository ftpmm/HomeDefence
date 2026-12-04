import { NpcId } from '../types/game';

const NPC_PALETTE_MAP: Record<
  NpcId,
  { top: string; mid: string; bot: string; cheek: string; acc: string }
> = {
  npc_scout: { top: '#a7f3d0', mid: '#4ade80', bot: '#15803d', cheek: '#fb7185', acc: 'hood' },
  npc_forager: { top: '#ecfccb', mid: '#84cc16', bot: '#3f6212', cheek: '#f472b6', acc: 'leaf' },
  npc_cook: { top: '#fed7aa', mid: '#fb923c', bot: '#c2410c', cheek: '#f43f5e', acc: 'chef' },
  npc_tinker: { top: '#bae6fd', mid: '#38bdf8', bot: '#0369a1', cheek: '#fb7185', acc: 'goggles' },
  npc_medic: { top: '#cffafe', mid: '#22d3ee', bot: '#0e7490', cheek: '#f472b6', acc: 'cross' },
  npc_sentry: { top: '#bfdbfe', mid: '#3b82f6', bot: '#1e3a8a', cheek: '#fb7185', acc: 'visor' },
  npc_diver: { top: '#a5f3fc', mid: '#06b6d4', bot: '#155e75', cheek: '#fb7185', acc: 'snorkel' },
  npc_pearl: { top: '#f3e8ff', mid: '#c084fc', bot: '#7e22ce', cheek: '#f472b6', acc: 'pearl' },
  npc_archaeologist: { top: '#fef08a', mid: '#f59e0b', bot: '#92400e', cheek: '#fb7185', acc: 'turban' },
  npc_guardian: { top: '#f5d0fe', mid: '#d946ef', bot: '#86198f', cheek: '#fb7185', acc: 'helmet' },
  npc_alchemist: { top: '#fef9c3', mid: '#eab308', bot: '#a16207', cheek: '#f472b6', acc: 'witch' },
  npc_artisan: { top: '#ffedd5', mid: '#f97316', bot: '#9a3412', cheek: '#fb7185', acc: 'anvil' },
  npc_oracle: { top: '#ffe4e6', mid: '#fb7185', bot: '#be123c', cheek: '#f43f5e', acc: 'crown' },
  npc_pharaoh: { top: '#fef08a', mid: '#fbbf24', bot: '#b45309', cheek: '#fb7185', acc: 'pharaoh' },
};

export function drawNpcCanvasIcon(
  ctx: CanvasRenderingContext2D,
  npcId: NpcId,
  cx: number,
  cy: number,
  size = 48
): void {
  const pal = NPC_PALETTE_MAP[npcId] || NPC_PALETTE_MAP.npc_scout;
  const s = size / 64;
  const stroke = '#3b1e0a';
  ctx.save();
  ctx.translate(cx - 32 * s, cy - 32 * s);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Stubby monster-style feet
  ctx.fillStyle = pal.bot;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(23, 52, 4.5, 4.2, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(41, 52, 4.5, 4.2, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Side stubby paws
  ctx.fillStyle = pal.mid;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(13, 38, 4.8, 3.8, -0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(51, 38, 4.8, 3.8, 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Round Chibi Blob Body
  const grad = ctx.createRadialGradient(25, 29, 3, 32, 36, 24);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.55, pal.mid);
  grad.addColorStop(1, pal.bot);
  ctx.fillStyle = grad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(32, 36, 19.5, 17.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gloss highlight + belly patch
  ctx.save();
  ctx.globalAlpha = 0.58;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(22.5, 26, 5.2, 2.6, -0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(17.5, 30.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.ellipse(32, 41.5, 11.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = pal.cheek;
  ctx.beginPath();
  ctx.ellipse(19, 39.5, 3.2, 1.9, 0, 0, Math.PI * 2);
  ctx.ellipse(45, 39.5, 3.2, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Glossy dark brown chibi eyes + double white highlight dots
  [24, 40].forEach((ex) => {
    ctx.fillStyle = '#2b1406';
    ctx.beginPath();
    ctx.arc(ex, 34.5, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.4, 33, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 1.2, 36, 0.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Smile
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(28.5, 39.2);
  ctx.quadraticCurveTo(32, 42, 35.5, 39.2);
  ctx.stroke();

  // Top accessory
  ctx.lineWidth = 2.4;
  switch (pal.acc) {
    case 'hood':
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(17, 25);
      ctx.quadraticCurveTo(32, 8, 48, 25);
      ctx.quadraticCurveTo(32, 20, 17, 25);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(36, 13);
      ctx.lineTo(43, 8);
      ctx.lineTo(41, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'leaf':
      ctx.beginPath();
      ctx.moveTo(32, 19);
      ctx.lineTo(32, 11);
      ctx.stroke();
      ctx.fillStyle = '#bef264';
      ctx.beginPath();
      ctx.ellipse(25, 13, 6, 3.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.ellipse(39, 13, 6, 3.2, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(32, 8.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'chef':
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(24, 15, 5.5, 0, Math.PI * 2);
      ctx.arc(32, 12.5, 6.5, 0, Math.PI * 2);
      ctx.arc(40, 15, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.roundRect(22, 18.5, 20, 5, 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'goggles':
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.roundRect(16, 19, 32, 5, 2.5);
      ctx.fill();
      ctx.stroke();
      [25, 39].forEach((gx) => {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(gx, 21.5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    case 'cross':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(21, 11, 22, 10, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(32, 13.5);
      ctx.lineTo(32, 18.8);
      ctx.moveTo(29.3, 16.1);
      ctx.lineTo(34.7, 16.1);
      ctx.stroke();
      break;
    case 'visor':
      ctx.fillStyle = '#1e40af';
      ctx.beginPath();
      ctx.arc(32, 23, 16, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(21, 21, 22, 4.5, 2.2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'snorkel':
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(47, 36);
      ctx.lineTo(47, 13);
      ctx.lineTo(52, 9);
      ctx.stroke();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.3;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(32, 21, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'pearl':
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(21, 21);
      ctx.lineTo(26, 11);
      ctx.lineTo(32, 16);
      ctx.lineTo(38, 11);
      ctx.lineTo(43, 21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fdf4ff';
      ctx.beginPath();
      ctx.arc(32, 12, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'turban':
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(32, 18, 14, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(32, 14, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'helmet':
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(32, 24, 16.5, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, 14);
      ctx.lineTo(11, 8);
      ctx.moveTo(48, 14);
      ctx.lineTo(53, 8);
      ctx.stroke();
      break;
    case 'witch':
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.ellipse(32, 21, 19, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.moveTo(22, 20);
      ctx.lineTo(32, 5);
      ctx.lineTo(42, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'anvil':
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(32, 19, 13, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(28, 8, 8, 7, 1.5);
      ctx.fill();
      ctx.stroke();
      break;
    case 'crown':
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(32, 14, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(19, 19);
      ctx.lineTo(24, 9);
      ctx.lineTo(32, 14);
      ctx.lineTo(40, 9);
      ctx.lineTo(45, 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'pharaoh':
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(14, 28);
      ctx.lineTo(19, 12);
      ctx.lineTo(45, 12);
      ctx.lineTo(50, 28);
      ctx.lineTo(45, 31);
      ctx.lineTo(42, 21);
      ctx.lineTo(22, 21);
      ctx.lineTo(19, 31);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(32, 12, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    default:
      break;
  }
  ctx.restore();
}
