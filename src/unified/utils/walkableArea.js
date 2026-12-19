// Shared walkable-area polygon geometry & safe chatter-bubble helpers
// Coordinates use map percentage space (0..100 for both x and y).

function isPointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isPointInAnyPolygon(px, py, polygons) {
  for (let i = 0; i < polygons.length; i++) {
    if (isPointInPolygon(px, py, polygons[i])) return true;
  }
  return false;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-9) return { x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return { x: ax + t * dx, y: ay + t * dy };
}

function clampToWalkablePolygons(px, py, polygons) {
  if (!Array.isArray(polygons) || polygons.length === 0) return { x: px, y: py };
  if (isPointInAnyPolygon(px, py, polygons)) return { x: px, y: py };

  let bestX = px;
  let bestY = py;
  let bestDistSq = Infinity;

  for (let p = 0; p < polygons.length; p++) {
    const poly = polygons[p];
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const pt = closestPointOnSegment(px, py, poly[j][0], poly[j][1], poly[i][0], poly[i][1]);
      const dSq = (px - pt.x) * (px - pt.x) + (py - pt.y) * (py - pt.y);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestX = pt.x;
        bestY = pt.y;
      }
    }
  }
  return { x: bestX, y: bestY };
}

function pickRandomWalkablePoint(polygons, fallback = { x: 50, y: 50 }) {
  if (!Array.isArray(polygons) || polygons.length === 0) return fallback;
  const poly = polygons[Math.floor(Math.random() * polygons.length)];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [x, y] = poly[i];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  for (let attempt = 0; attempt < 28; attempt++) {
    const rx = minX + Math.random() * (maxX - minX);
    const ry = minY + Math.random() * (maxY - minY);
    if (isPointInPolygon(rx, ry, poly)) {
      return { x: rx, y: ry };
    }
  }
  // Safe centroid fallback
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < poly.length; i++) {
    sx += poly[i][0];
    sy += poly[i][1];
  }
  return { x: sx / poly.length, y: sy / poly.length };
}

function makeEllipsePolygon(cx, cy, rx, ry, segments = 16) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a = (Math.PI * 2 * i) / segments;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}

function drawClampedChatterBubble(ctx, text, cx, topY, boundsLeft, boundsRight, opts = {}) {
  if (!text) return;
  const font = opts.font || '700 9px sans-serif';
  const fill = opts.fill || 'rgba(255, 248, 234, 0.94)';
  const stroke = opts.stroke || '#8b5a2b';
  const textColor = opts.textColor || '#43240e';
  const maxW = Math.min(opts.maxWidth || 160, Math.max(80, boundsRight - boundsLeft - 12));
  const h = opts.height || 18;

  ctx.save();
  ctx.font = font;
  const rawW = ctx.measureText(text).width + 14;
  const bw = Math.min(maxW, Math.max(48, rawW));
  const bx = Math.max(boundsLeft + 6, Math.min(boundsRight - bw - 6, cx - bw / 2));

  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = opts.lineWidth || 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, topY, bw, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.fillText(text, bx + bw / 2, topY + h / 2, bw - 8);
  ctx.restore();
}

export {
  isPointInPolygon,
  isPointInAnyPolygon,
  clampToWalkablePolygons,
  pickRandomWalkablePoint,
  makeEllipsePolygon,
  drawClampedChatterBubble,
};
