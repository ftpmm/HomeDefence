export interface OceanVfxItem {
  kind: 'vortex' | 'splash';
  x: number;
  y: number;
  size: number;
  age: number;
  life: number;
  rotation?: number;
  isEmergeTelegraph?: boolean;
}

export interface OceanTidalWaveItem {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  age: number;
}

export interface OceanOrbItem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius?: number;
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/** Draw a perfectly round, glossy cartoon bubble with curved white specular highlight. */
function drawGlossyBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha = 1,
  solidness = 0.55
): void {
  if (r <= 0.6 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;

  const grad = ctx.createRadialGradient(
    x - r * 0.32,
    y - r * 0.32,
    r * 0.08,
    x,
    y,
    r
  );
  grad.addColorStop(0, `rgba(240, 249, 255, ${(0.88 * solidness + 0.1).toFixed(2)})`);
  grad.addColorStop(0.55, `rgba(125, 211, 252, ${(0.52 * solidness + 0.12).toFixed(2)})`);
  grad.addColorStop(1, `rgba(14, 165, 233, ${(0.72 * solidness + 0.16).toFixed(2)})`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
  ctx.lineWidth = Math.max(1.1, r * 0.14);
  ctx.stroke();

  // Outer subtle cartoon rim
  ctx.strokeStyle = 'rgba(3, 105, 161, 0.42)';
  ctx.lineWidth = Math.max(0.8, r * 0.08);
  ctx.beginPath();
  ctx.arc(x, y, r + 0.4, 0, Math.PI * 2);
  ctx.stroke();

  // Glossy specular crescent & dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.ellipse(
    x - r * 0.3,
    y - r * 0.34,
    r * 0.28,
    r * 0.15,
    -0.65,
    0,
    Math.PI * 2
  );
  ctx.fill();

  if (r >= 4) {
    ctx.beginPath();
    ctx.arc(x + r * 0.28, y + r * 0.32, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Ground-hugging 2.5D scalloped cartoon whirlpool pool (under boss & mobs).
 */
export function drawOceanVortexPool(
  ctx: CanvasRenderingContext2D,
  vf: OceanVfxItem,
  simNowMs: number
): void {
  const p = clamp01(vf.age / Math.max(0.01, vf.life));
  const fadeIn = p < 0.14 ? Math.max(0, easeOutBack(clamp01(p / 0.14))) : 1;
  const fadeOut = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
  const alpha = Math.min(1, p / 0.12) * fadeOut;
  if (alpha <= 0.01) return;

  const isWarn = !!vf.isEmergeTelegraph;
  const t = simNowMs * 0.001 + (vf.rotation || 0);
  const breathe = 1 + Math.sin(t * (isWarn ? 8.5 : 4.8)) * (isWarn ? 0.07 : 0.04);
  const baseR = vf.size * 0.38 * Math.min(1.08, fadeIn) * breathe;
  if (baseR <= 1) return;

  ctx.save();
  ctx.translate(vf.x, vf.y);
  ctx.scale(1, 0.52);
  ctx.globalAlpha = alpha;

  // Soft outer ripple ring expanding outward continuously
  for (let ri = 0; ri < 2; ri++) {
    const rp = (Math.max(0, vf.age) * (isWarn ? 1.25 : 0.85) + ri * 0.5) % 1;
    const rr = Math.max(0.5, baseR * (0.72 + rp * 0.72));
    ctx.save();
    ctx.globalAlpha = alpha * (1 - rp) * 0.65;
    ctx.strokeStyle = isWarn ? '#bae6fd' : '#7dd3fc';
    ctx.lineWidth = Math.max(1.5, (1 - rp) * 4.5);
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Plump scalloped cartoon foam rim cushion
  const lobeCount = 12;
  ctx.save();
  ctx.rotate(t * (isWarn ? 1.8 : 1.05));
  ctx.beginPath();
  for (let i = 0; i <= lobeCount; i++) {
    const ang = (Math.PI * 2 * i) / lobeCount;
    const wobble = 1 + Math.sin(t * 7 + i * 1.9) * 0.075;
    const r = baseR * 1.06 * wobble;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      const prevAng = (Math.PI * 2 * (i - 1)) / lobeCount;
      const midAng = (prevAng + ang) * 0.5;
      const cpR = baseR * 1.18 * (1 + Math.cos(t * 5 + i * 2.1) * 0.05);
      ctx.quadraticCurveTo(
        Math.cos(midAng) * cpR,
        Math.sin(midAng) * cpR,
        px,
        py
      );
    }
  }
  ctx.closePath();
  ctx.fillStyle = isWarn ? 'rgba(224, 242, 254, 0.92)' : 'rgba(186, 230, 253, 0.85)';
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Deep glossy cartoon whirlpool interior
  const poolGrad = ctx.createRadialGradient(0, 0, Math.max(0.2, baseR * 0.08), 0, 0, Math.max(0.5, baseR * 0.96));
  poolGrad.addColorStop(0, '#082f49');
  poolGrad.addColorStop(0.36, '#0369a1');
  poolGrad.addColorStop(0.76, '#0ea5e9');
  poolGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.5, baseR * 0.95), 0, Math.PI * 2);
  ctx.fill();

  // 3 thick rounded rotating crescent swirl bands
  ctx.lineCap = 'round';
  for (let si = 0; si < 3; si++) {
    const startAng = t * (isWarn ? 4.4 : 2.8) + (si * Math.PI * 2) / 3;
    const sweep = 1.45;
    const swirlR = Math.max(0.5, baseR * (0.72 - si * 0.14));
    // Outer bright swirl
    ctx.strokeStyle = si === 0 ? 'rgba(240, 249, 255, 0.9)' : 'rgba(125, 211, 252, 0.82)';
    ctx.lineWidth = 7.5 - si * 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, swirlR, startAng, startAng + sweep);
    ctx.stroke();

    // Inner playful swirl dot
    const dotAng = startAng + sweep + 0.25;
    ctx.fillStyle = 'rgba(240, 249, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(
      Math.cos(dotAng) * swirlR,
      Math.sin(dotAng) * swirlR,
      3.8,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Deep eye highlight ring
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.5, baseR * (0.28 + Math.sin(t * 7) * 0.04)), 0, Math.PI * 2);
  ctx.stroke();

  // Extra bright caution ring when warning random boss emergence
  if (isWarn) {
    const warnPulse = 0.5 + 0.5 * Math.sin(t * 14);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 + warnPulse * 0.4).toFixed(2)})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.5, baseR * (1.14 + warnPulse * 0.1)), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Unflattened perfectly spherical glossy bubbles floating up out of a vortex.
 */
export function drawOceanVortexBubbles(
  ctx: CanvasRenderingContext2D,
  vf: OceanVfxItem,
  simNowMs: number
): void {
  const p = clamp01(vf.age / Math.max(0.01, vf.life));
  const fadeOut = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
  const alpha = Math.min(1, p / 0.12) * fadeOut;
  if (alpha <= 0.01) return;

  const isWarn = !!vf.isEmergeTelegraph;
  const count = isWarn ? 12 : 9;
  const seedBase = (vf.rotation || 1) * 19.3 + vf.x * 0.13;
  const spreadX = vf.size * 0.36;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const h1 = hash01(seedBase + i * 3.1);
    const h2 = hash01(seedBase + i * 7.7);
    const cycleLen = 0.85 + h1 * 0.65;
    const localT = ((vf.age + h2 * cycleLen) % cycleLen) / cycleLen;
    const riseH = isWarn ? 54 + h1 * 38 : 38 + h1 * 30;

    const bx =
      vf.x +
      (h1 - 0.5) * 2 * spreadX +
      Math.sin(simNowMs * 0.005 + i * 2.1) * (5 + h2 * 4);
    const by = vf.y + (h2 - 0.5) * spreadX * 0.36 - localT * riseH;

    // Pop in smoothly, swell gently, shrink softly before popping at apex
    const popIn = localT < 0.18 ? easeOutBack(localT / 0.18) : 1;
    const popOut = localT > 0.78 ? Math.max(0, 1 - (localT - 0.78) / 0.22) : 1;
    const baseR = (isWarn ? 5.2 : 4.4) + h2 * 5.6;
    const br = baseR * popIn * popOut;
    const bAlpha = alpha * Math.min(1, localT / 0.12) * popOut;

    drawGlossyBubble(ctx, bx, by, br, bAlpha, 0.52);
  }
  ctx.restore();
}

/**
 * Dynamic wobbling foam collar hugging the diving/emerging boss's waterline.
 */
export function drawBossWaterCollar(
  ctx: CanvasRenderingContext2D,
  halfW: number,
  waterY: number,
  submergeP: number,
  simNowMs: number
): void {
  const vis = clamp01(Math.sin(submergeP * Math.PI) * 1.65);
  if (vis <= 0.02) return;
  const t = simNowMs * 0.001;
  const puffCount = 9;

  ctx.save();
  ctx.globalAlpha = Math.min(1, vis);
  ctx.translate(0, waterY);

  // Soft curved dark-aqua waterline trough behind foam
  ctx.fillStyle = 'rgba(2, 132, 199, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 3, halfW * 1.06, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Overlapping plump bouncing foam balls across the boss silhouette
  for (let i = 0; i < puffCount; i++) {
    const u = (i / (puffCount - 1)) * 2 - 1;
    const px = u * halfW * 0.92 + Math.sin(t * 9 + i * 1.7) * 2.5;
    const edgeScale = 1 - Math.abs(u) * 0.28;
    const pr = (8.5 + (i % 2) * 3.5) * edgeScale * (0.85 + Math.sin(t * 14 + i * 2.3) * 0.16);
    const py = Math.cos(u * Math.PI * 0.5) * 4 + Math.sin(t * 11 + i * 1.9) * 2.2;

    // Cartoon outline
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.arc(px, py + 1.5, pr + 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Soft sky-blue belly
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.arc(px, py + 1, pr, 0, Math.PI * 2);
    ctx.fill();

    // Pure white glossy top cap
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(px - pr * 0.12, py - pr * 0.16, pr * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }

  // Playful droplets kicking up left & right
  for (let side of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const cyc = (t * 2.1 + j * 0.5 + (side > 0 ? 0.2 : 0)) % 1;
      const dx = side * (halfW * 0.78 + cyc * 24 + j * 6);
      const dy = -Math.sin(cyc * Math.PI) * (20 + j * 10);
      drawGlossyBubble(ctx, dx, dy, (1 - cyc * 0.45) * 5.2, 1 - cyc, 0.72);
    }
  }

  ctx.restore();
}

/**
 * Bouncy, plump cel-shaded cartoon water splash crown eruption.
 */
export function drawOceanSplash(
  ctx: CanvasRenderingContext2D,
  vf: OceanVfxItem
): void {
  const p = clamp01(vf.age / Math.max(0.01, vf.life));
  if (p >= 1) return;

  const alpha = p < 0.08 ? p / 0.08 : Math.max(0, 1 - Math.max(0, p - 0.42) / 0.58);
  const pop = p < 0.28 ? easeOutBack(p / 0.28) : 1 + (p - 0.28) * 0.14;
  const collapse = p > 0.42 ? Math.pow((p - 0.42) / 0.58, 1.5) : 0;
  const baseR = vf.size * 0.34;
  const seed = vf.x * 0.37 + vf.y * 0.19;

  ctx.save();
  ctx.translate(vf.x, vf.y);
  ctx.globalAlpha = alpha;

  // Expanding flattened water ripple ring on seafloor
  ctx.save();
  ctx.scale(1, 0.5);
  const ringR = baseR * (0.65 + p * 1.15);
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
  ctx.lineWidth = Math.max(1.5, (1 - p) * 6.5);
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.6)';
  ctx.lineWidth = Math.max(1, (1 - p) * 4);
  ctx.beginPath();
  ctx.arc(0, 0, ringR * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 7 plump rounded water crown petals bursting upward & curling outward
  const lobes = 7;
  for (let i = 0; i < lobes; i++) {
    const u = (i / (lobes - 1)) * 2 - 1; // -1 .. 1
    const hVar = 0.78 + hash01(seed + i * 5.3) * 0.38;
    const lobeAng = u * 1.05; // fan spread angle
    const len = baseR * (1.05 + (1 - Math.abs(u)) * 0.45) * hVar * pop * (1 - collapse * 0.65);
    const width = (13 + (1 - Math.abs(u)) * 5) * (1 - collapse * 0.35);

    if (len < 4) continue;

    ctx.save();
    ctx.translate(u * baseR * 0.48, 2);
    ctx.rotate(lobeAng * (0.72 + p * 0.25));

    const grad = ctx.createLinearGradient(0, 0, 0, -len);
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.55, '#38bdf8');
    grad.addColorStop(0.9, '#e0f2fe');
    grad.addColorStop(1, '#ffffff');

    ctx.beginPath();
    ctx.moveTo(-width * 0.62, 0);
    ctx.quadraticCurveTo(-width * 0.92, -len * 0.52, -width * 0.34, -len * 0.88);
    ctx.arc(0, -len * 0.88, width * 0.34, Math.PI, 0, false);
    ctx.quadraticCurveTo(width * 0.92, -len * 0.52, width * 0.62, 0);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Glossy inner white drop streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.ellipse(-width * 0.2, -len * 0.56, width * 0.16, len * 0.2, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Plump rounded base foam cushion covering petal roots
  const foamCount = 5;
  for (let fi = 0; fi < foamCount; fi++) {
    const u = (fi / (foamCount - 1)) * 2 - 1;
    const fx = u * baseR * 0.58 * pop;
    const fr = (11 + (fi === 2 ? 4 : 0)) * (1 - collapse * 0.48);
    ctx.fillStyle = '#f0f9ff';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(fx, 4, Math.max(1, fr), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 10 glossy bouncing spherical droplets arcing outward with gravity
  const drops = 10;
  for (let di = 0; di < drops; di++) {
    const h1 = hash01(seed + di * 9.1);
    const h2 = hash01(seed + di * 13.7);
    const dir = (h1 - 0.5) * 2;
    const vx = dir * (baseR * 1.45 + h2 * baseR * 1.15);
    const vy = -(baseR * 1.7 + h1 * baseR * 1.35);
    const grav = baseR * 4.4;
    const dx = vx * p;
    const dy = vy * p + 0.5 * grav * p * p;
    const dr = (4.2 + h2 * 5.2) * (1 - p * 0.45);
    drawGlossyBubble(ctx, dx, dy, dr, alpha, 0.85);
  }

  ctx.restore();
}

/**
 * Chunky, rounded, super-dynamic cartoon tsunami wave with undulating water layers,
 * plump bouncing foam puffs along the crest, tapered rounded ends, and animated lane chevrons.
 */
export function drawOceanTidalWave(
  ctx: CanvasRenderingContext2D,
  wv: OceanTidalWaveItem,
  simNowMs: number,
  laneEndY: number
): void {
  const left = wv.x - wv.w * 0.5;
  const right = wv.x + wv.w * 0.5;
  const t = wv.age;

  // 1. Soft rounded lane telegraph ahead of the wave with bouncing chevrons
  if (wv.y < laneEndY) {
    const pulse = 0.5 + 0.5 * Math.sin(simNowMs * 0.015 + wv.id);
    const topY = Math.max(0, wv.y);
    const h = Math.max(0, laneEndY - topY);
    if (h > 6) {
      ctx.save();
      const laneGrad = ctx.createLinearGradient(0, topY, 0, laneEndY);
      laneGrad.addColorStop(0, `rgba(14, 165, 233, ${(0.06 + pulse * 0.04).toFixed(2)})`);
      laneGrad.addColorStop(1, `rgba(56, 189, 248, ${(0.18 + pulse * 0.08).toFixed(2)})`);
      ctx.fillStyle = laneGrad;
      ctx.beginPath();
      ctx.roundRect(left + 4, topY, wv.w - 8, h, 18);
      ctx.fill();

      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.45 + pulse * 0.25).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.setLineDash([10, 9]);
      ctx.lineDashOffset = -(simNowMs * 0.14);
      ctx.beginPath();
      ctx.moveTo(left + 6, topY + 8);
      ctx.lineTo(left + 6, laneEndY - 6);
      ctx.moveTo(right - 6, topY + 8);
      ctx.lineTo(right - 6, laneEndY - 6);
      ctx.stroke();
      ctx.setLineDash([]);

      // Playful rounded downward chevrons guiding player to spot the narrow edge gap
      const chevronCount = 3;
      ctx.strokeStyle = `rgba(224, 242, 254, ${(0.4 + pulse * 0.35).toFixed(2)})`;
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      for (let ci = 0; ci < chevronCount; ci++) {
        const cy = topY + 34 + ((simNowMs * 0.16 + ci * 48) % Math.max(40, h - 42));
        if (cy > laneEndY - 12) continue;
        ctx.beginPath();
        ctx.moveTo(wv.x - 16, cy - 7);
        ctx.lineTo(wv.x, cy + 5);
        ctx.lineTo(wv.x + 16, cy - 7);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. Main chunky rounded cartoon tsunami wave body
  const halfW = wv.w * 0.5;
  const frontY = wv.y + wv.h * 0.28;
  const backY = wv.y - wv.h * 0.62;
  const midY = wv.y - wv.h * 0.14;
  const cornerR = 28;

  ctx.save();
  ctx.translate(wv.x, 0);

  // Soft translucent wake wash trailing behind the wave
  const wakeGrad = ctx.createLinearGradient(0, backY - 36, 0, midY);
  wakeGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
  wakeGrad.addColorStop(1, 'rgba(56, 189, 248, 0.34)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.moveTo(-halfW + 18, backY - 26);
  ctx.lineTo(halfW - 18, backY - 26);
  ctx.lineTo(halfW - 4, midY);
  ctx.lineTo(-halfW + 4, midY);
  ctx.closePath();
  ctx.fill();

  // Helper to build a smooth undulating wave strip with rounded tapered sides
  const buildWavePath = (
    topBase: number,
    botBase: number,
    widthScale: number,
    ampTop: number,
    ampBot: number,
    phaseOff: number
  ) => {
    const hw = halfW * widthScale;
    const segs = 10;
    ctx.beginPath();
    // Rounded left side up into top wavy edge
    ctx.moveTo(-hw, midY * 0.35 + botBase * 0.65);
    ctx.quadraticCurveTo(-hw - 4, topBase + 10, -hw + cornerR, topBase);
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const x = -hw + cornerR + u * (hw * 2 - cornerR * 2);
      const prevX = -hw + cornerR + ((i - 1) / segs) * (hw * 2 - cornerR * 2);
      const midX = (prevX + x) * 0.5;
      const wy = topBase + Math.sin(t * 9 + phaseOff + i * 1.15) * ampTop;
      const cpy = topBase + Math.cos(t * 7.5 + phaseOff + i * 1.4) * ampTop * 1.25;
      ctx.quadraticCurveTo(midX, cpy, x, wy);
    }
    // Rounded right edge curving down into front belly
    ctx.quadraticCurveTo(hw + 4, topBase + 10, hw, midY * 0.35 + botBase * 0.65);
    ctx.quadraticCurveTo(hw + 2, botBase + 4, hw - cornerR * 0.85, botBase);
    for (let i = segs - 1; i >= 0; i--) {
      const u = i / segs;
      const x = -hw + cornerR * 0.85 + u * (hw * 2 - cornerR * 1.7);
      const prevX = -hw + cornerR * 0.85 + ((i + 1) / segs) * (hw * 2 - cornerR * 1.7);
      const midX = (prevX + x) * 0.5;
      const wy = botBase + Math.sin(t * 11 + phaseOff + i * 1.3) * ampBot;
      const cpy = botBase + Math.sin(t * 10 + phaseOff + i * 1.55) * ampBot * 1.35;
      ctx.quadraticCurveTo(midX, cpy, x, wy);
    }
    ctx.quadraticCurveTo(-hw - 2, botBase + 4, -hw, midY * 0.35 + botBase * 0.65);
    ctx.closePath();
  };

  // Layer A: Deep sapphire back rolling swell
  const backGrad = ctx.createLinearGradient(0, backY, 0, frontY);
  backGrad.addColorStop(0, 'rgba(3, 105, 161, 0.25)');
  backGrad.addColorStop(0.45, 'rgba(2, 132, 199, 0.86)');
  backGrad.addColorStop(1, '#0369a1');
  buildWavePath(backY, frontY + 4, 1.0, 9, 5, wv.id * 1.3);
  ctx.fillStyle = backGrad;
  ctx.fill();
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Layer B: Vibrant turquoise-sky mid rolling belly
  const midGrad = ctx.createLinearGradient(0, midY - 22, 0, frontY + 4);
  midGrad.addColorStop(0, '#0ea5e9');
  midGrad.addColorStop(0.65, '#38bdf8');
  midGrad.addColorStop(1, '#7dd3fc');
  buildWavePath(midY - 20, frontY + 2, 0.96, 8, 6, wv.id * 2.1 + 1.4);
  ctx.fillStyle = midGrad;
  ctx.fill();

  // Playful rounded glossy water-sheen arches moving across the wave body
  ctx.save();
  buildWavePath(midY - 20, frontY + 2, 0.96, 8, 6, wv.id * 2.1 + 1.4);
  ctx.clip();
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  for (let si = 0; si < 4; si++) {
    const sx = -halfW * 0.72 + si * halfW * 0.48 + Math.sin(t * 5.5 + si * 1.6) * 10;
    ctx.beginPath();
    ctx.moveTo(sx - 18, backY + 18);
    ctx.quadraticCurveTo(sx + 6, midY, sx - 6, frontY - 8);
    ctx.stroke();
  }
  ctx.restore();

  // Layer C: Thick plump bouncing cartoon foam puffs rolling along the leading front crest!
  const puffCount = 11;
  // Pass 1: Crisp dark-aqua lower contour shadow under all puffs (merges them into one cute cartoon cloud!)
  for (let i = 0; i < puffCount; i++) {
    const u = (i / (puffCount - 1)) * 2 - 1;
    const hw = halfW * 0.92;
    const px = u * hw + Math.sin(t * 8 + i * 1.7 + wv.id) * 3;
    const edgeTaper = 1 - Math.pow(Math.abs(u), 3) * 0.32;
    const pr = (18 + (i % 2) * 5 + Math.sin(t * 13 + i * 2.1) * 2.8) * edgeTaper;
    const py = frontY - 4 + Math.sin(t * 10 + i * 1.4 + wv.id) * 4.5;
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.arc(px, py + 3, pr + 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pass 2: Soft ice-blue foam belly
  for (let i = 0; i < puffCount; i++) {
    const u = (i / (puffCount - 1)) * 2 - 1;
    const hw = halfW * 0.92;
    const px = u * hw + Math.sin(t * 8 + i * 1.7 + wv.id) * 3;
    const edgeTaper = 1 - Math.pow(Math.abs(u), 3) * 0.32;
    const pr = (18 + (i % 2) * 5 + Math.sin(t * 13 + i * 2.1) * 2.8) * edgeTaper;
    const py = frontY - 4 + Math.sin(t * 10 + i * 1.4 + wv.id) * 4.5;
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.arc(px, py + 1.5, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pass 3: Plump pure-white sunlit foam tops
  for (let i = 0; i < puffCount; i++) {
    const u = (i / (puffCount - 1)) * 2 - 1;
    const hw = halfW * 0.92;
    const px = u * hw + Math.sin(t * 8 + i * 1.7 + wv.id) * 3;
    const edgeTaper = 1 - Math.pow(Math.abs(u), 3) * 0.32;
    const pr = (18 + (i % 2) * 5 + Math.sin(t * 13 + i * 2.1) * 2.8) * edgeTaper;
    const py = frontY - 4 + Math.sin(t * 10 + i * 1.4 + wv.id) * 4.5;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(px - 1, py - pr * 0.14, pr * 0.86, 0, Math.PI * 2);
    ctx.fill();
  }

  // Trailing floating cartoon bubbles in the frothy wake + spraying off sides
  const wakeBubbles = 12;
  for (let bi = 0; bi < wakeBubbles; bi++) {
    const h1 = hash01(wv.id * 11.3 + bi * 4.7);
    const h2 = hash01(wv.id * 7.9 + bi * 9.3);
    const cyc = (t * (1.2 + h1 * 0.6) + h2) % 1;
    const bx = (h1 - 0.5) * 2 * (halfW * 0.98) + Math.sin(t * 7 + bi * 2.2) * 6;
    const by = midY - cyc * 68 - h2 * 12;
    const br = (4.2 + h2 * 5.8) * (1 - cyc * 0.68);
    drawGlossyBubble(ctx, bx, by, br, (1 - cyc) * 0.92, 0.65);
  }

  // Round splash droplets bursting outward ahead of left & right shoulders
  for (let side of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const cyc = (t * 2.4 + j * 0.45 + (side > 0 ? 0.3 : 0)) % 1;
      const dx = side * (halfW * 0.88 + cyc * 18);
      const dy = frontY - 8 + cyc * 24 + (j - 0.5) * 10;
      drawGlossyBubble(ctx, dx, dy, (1 - cyc * 0.5) * 5.5, 1 - cyc, 0.88);
    }
  }

  ctx.restore();
}

/**
 * Juicy, round, jelly-wobbling cartoon hydro orb with trailing mini-bubbles.
 */
export function drawOceanOrb(
  ctx: CanvasRenderingContext2D,
  eb: OceanOrbItem,
  simNowMs: number,
  index: number
): void {
  const r = eb.radius || 8.5;
  const ang = Math.atan2(eb.vy, eb.vx);
  const t = simNowMs * 0.001 + index * 1.1;

  ctx.save();
  ctx.translate(eb.x, eb.y);
  ctx.rotate(ang);

  // Soft undulating chain of trailing translucent water droplets (replaces stiff triangle tail!)
  for (let ti = 3; ti >= 1; ti--) {
    const dist = r * (0.85 + ti * 0.72);
    const swayY = Math.sin(t * 16 - ti * 1.3) * (1.8 + ti * 0.6);
    const tr = r * Math.max(0.24, 0.66 - ti * 0.14);
    drawGlossyBubble(ctx, -dist, swayY, tr, 0.75 - ti * 0.18, 0.68);
  }

  // Gentle jelly squash-and-stretch wobble along flight vector
  const wobble = Math.sin(t * 18) * 0.06;
  ctx.scale(1.08 + wobble, 0.94 - wobble);

  // Soft outer aqua aura ring
  ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
  ctx.fill();

  // Main glossy rounded hydro orb sphere
  const orbGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.1, 0, 0, r);
  orbGrad.addColorStop(0, '#f0f9ff');
  orbGrad.addColorStop(0.35, '#7dd3fc');
  orbGrad.addColorStop(0.75, '#0ea5e9');
  orbGrad.addColorStop(1, '#0369a1');
  ctx.fillStyle = orbGrad;
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle shimmering inner bubble ring
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(r * 0.06, 0, r * 0.62, -1.1, 0.9);
  ctx.stroke();

  // Crisp glossy white crescent specular highlight + tiny dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.24, -r * 0.34, r * 0.34, r * 0.18, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.32, r * 0.28, r * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function preloadOceanBossVfx(): void {
  // No bitmap textures required; all ocean boss VFX are rendered procedurally in rounded cartoon style.
}
