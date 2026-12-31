import { getHeroIcon, getNpcIcon, getNpcHeadIcon, getUiIcon } from "./spriteLoader";

const FONT_STACK = '"PingFang SC", "Microsoft YaHei", "Helvetica Neue", sans-serif';
const FONT_NUM = '"Arial Rounded MT Bold", "Helvetica Neue", sans-serif';

function makeHitRegistry() {
  return {
    items: [],
    scrolls: [],
    sliders: [],
    pans: [],
    drags: [],
    clear() {
      this.items.length = 0;
      this.scrolls.length = 0;
      this.sliders.length = 0;
      this.pans.length = 0;
      this.drags.length = 0;
    },
    clearGestures() {
      this.scrolls.length = 0;
      this.sliders.length = 0;
      this.pans.length = 0;
      this.drags.length = 0;
    },
    add(x, y, w, h, onTap, z = 0) {
      this.items.push({ x, y, w, h, onTap, z });
    },
    addDrag(x, y, w, h, handlers) {
      this.drags.push({ x, y, w, h, ...(handlers || {}) });
    },
    addSlider(x, y, w, h, onDrag) {
      this.sliders.push({ x, y, w, h, onDrag });
    },
    addScroll(x, y, w, h, state, maxScroll) {
      state.maxScroll = Math.max(0, maxScroll);
      if (state.offset > state.maxScroll) state.offset = state.maxScroll;
      if (state.offset < 0) state.offset = 0;
      this.scrolls.push({ x, y, w, h, state });
    },
    addPan(x, y, w, h, state, minX, maxX, minY, maxY) {
      state.minX = minX;
      state.maxX = maxX;
      state.minY = minY;
      state.maxY = maxY;
      const curX = Number.isFinite(state.x) ? state.x : 0;
      const curY = Number.isFinite(state.y) ? state.y : 0;
      state.x = Math.max(minX, Math.min(maxX, curX));
      state.y = Math.max(minY, Math.min(maxY, curY));
      this.pans.push({ x, y, w, h, state, minX, maxX, minY, maxY });
    },
    hitTest(px, py) {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        if (px >= it.x && px <= it.x + it.w && py >= it.y && py <= it.y + it.h) {
          return it;
        }
      }
      return null;
    },
    findSlider(px, py) {
      for (let i = this.sliders.length - 1; i >= 0; i--) {
        const sl = this.sliders[i];
        if (px >= sl.x && px <= sl.x + sl.w && py >= sl.y && py <= sl.y + sl.h) {
          return sl;
        }
      }
      return null;
    },
    findScroll(px, py) {
      for (let i = this.scrolls.length - 1; i >= 0; i--) {
        const sc = this.scrolls[i];
        if (px >= sc.x && px <= sc.x + sc.w && py >= sc.y && py <= sc.y + sc.h) {
          return sc;
        }
      }
      return null;
    },
    findPan(px, py) {
      for (let i = this.pans.length - 1; i >= 0; i--) {
        const p = this.pans[i];
        if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h) {
          return p;
        }
      }
      return null;
    },
    findDrag(px, py) {
      for (let i = this.drags.length - 1; i >= 0; i--) {
        const d = this.drags[i];
        if (px >= d.x && px <= d.x + d.w && py >= d.y && py <= d.y + d.h) {
          return d;
        }
      }
      return null;
    },
  };
}

function drawCoverImage(ctx, img, dx, dy, dw, dh, zoom = 1) {
  if (!img || !img.width || !img.height || dw <= 0 || dh <= 0) return;
  const imgRatio = img.width / img.height;
  const targetRatio = dw / dh;
  let drawW;
  let drawH;
  if (imgRatio > targetRatio) {
    drawH = dh;
    drawW = dh * imgRatio;
  } else {
    drawW = dw;
    drawH = dw / imgRatio;
  }
  const z = Math.max(1, zoom || 1);
  drawW *= z;
  drawH *= z;
  const ox = dx + (dw - drawW) / 2;
  const oy = dy + (dh - drawH) / 2;
  ctx.drawImage(img, ox, oy, drawW, drawH);
}

function makeLinearGradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) {
    g.addColorStop(offset, color);
  }
  return g;
}

function drawOutlinedText(ctx, text, x, y, opts = {}) {
  const {
    font = `800 14px ${FONT_STACK}`,
    fill = '#ffffff',
    stroke = '#0b0d14',
    lineWidth = 3,
    align = 'center',
    baseline = 'middle',
    maxWidth,
  } = opts;

  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  if (lineWidth > 0 && stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    if (maxWidth) ctx.strokeText(text, x, y, maxWidth);
    else ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = fill;
  if (maxWidth) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
  ctx.restore();
}

function draw3DButton(ctx, x, y, w, h, opts = {}) {
  const {
    radius = 12,
    topColor = '#fde047',
    midColor = null,
    bottomColor = '#eab308',
    borderColor = '#0b0d14',
    borderWidth = 2.5,
    lipColor = '#78350f',
    lipDepth = 4,
    pressed = false,
    gloss = false,
  } = opts;

  const py = pressed ? y + Math.max(1, lipDepth - 2) : y;
  const activeLip = pressed ? 1 : lipDepth;

  ctx.save();
  if (activeLip > 0 && lipColor) {
    ctx.fillStyle = lipColor;
    ctx.beginPath();
    ctx.roundRect(x, py + activeLip, w, h, radius);
    ctx.fill();
  }

  const grad = ctx.createLinearGradient(x, py, x, py + h);
  grad.addColorStop(0, topColor);
  if (midColor) grad.addColorStop(0.5, midColor);
  grad.addColorStop(1, bottomColor);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, py, w, h, radius);
  ctx.fill();

  if (gloss) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.roundRect(x + 4, py + 2.5, w - 8, Math.min(10, h * 0.35), radius * 0.6);
    ctx.fill();
  }

  if (borderWidth > 0) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.beginPath();
    ctx.roundRect(x, py, w, h, radius);
    ctx.stroke();
  }
  ctx.restore();
  return py;
}

function drawImagePanel(ctx, img, x, y, w, h, opts = {}) {
  const {
    radius = 12,
    tintColor = null,
    tintAlpha = 0.14,
    borderColor = '#4b2c15',
    borderWidth = 1.6,
    shadow = true,
  } = opts;
  ctx.save();
  if (shadow) {
    ctx.fillStyle = 'rgba(20, 11, 5, 0.34)';
    ctx.beginPath();
    ctx.roundRect(x, y + 3, w, h, radius);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  if (img && img.width && img.height) {
    ctx.drawImage(img, x, y, w, h);
  } else {
    ctx.fillStyle = '#e7c998';
    ctx.fillRect(x, y, w, h);
  }
  if (tintColor && tintAlpha > 0) {
    ctx.fillStyle = tintColor;
    ctx.globalAlpha = tintAlpha;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (borderWidth > 0 && borderColor) {
    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }
  return y;
}

function drawImagePlankButton(ctx, img, x, y, w, h, opts = {}) {
  const {
    radius = 10,
    tintColor = null,
    tintAlpha = 0.24,
    disabled = false,
    active = false,
    lipDepth = 2.5,
  } = opts;
  ctx.save();
  ctx.fillStyle = '#291708';
  ctx.beginPath();
  ctx.roundRect(x, y + lipDepth, w, h, radius);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  if (img && img.width && img.height) {
    // Crop strictly inside the plank texture to remove outer border edge
    const sx = img.width * 0.068;
    const sy = img.height * 0.165;
    const sw = img.width * 0.867;
    const sh = img.height * 0.690;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  } else {
    ctx.fillStyle = '#c88743';
    ctx.fillRect(x, y, w, h);
  }
  if (disabled) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.45)';
    ctx.fillRect(x, y, w, h);
  } else if (tintColor && tintAlpha > 0) {
    ctx.fillStyle = tintColor;
    ctx.globalAlpha = tintAlpha;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  ctx.strokeStyle = active ? '#fef08a' : '#3a200d';
  ctx.lineWidth = active ? 2.2 : 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
  return y;
}

function drawImageHeaderPlank(ctx, img, x, y, w, h, opts = {}) {
  const { radius = 10, borderColor = '#5c3618', borderWidth = 1.6 } = opts;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 11, 5, 0.35)';
  ctx.beginPath();
  ctx.roundRect(x, y + 2, w, h, radius);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  if (img && img.width && img.height) {
    // Crop strictly inside the header banner texture frame
    const sx = img.width * 0.08;
    const sy = img.height * 0.205;
    const sw = img.width * 0.84;
    const sh = img.height * 0.59;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  } else {
    ctx.fillStyle = '#4a2b13';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  if (borderWidth > 0) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
  }
  ctx.restore();
  return y;
}

function getRarityColors(rarity, unlocked) {
  if (rarity === 'common') {
    return unlocked
      ? ['#9ef01a', '#70e000', '#38b000']
      : ['#608c38', '#608c38', '#608c38'];
  }
  if (rarity === 'uncommon') {
    return unlocked
      ? ['#22d3ee', '#0ea5e9', '#0284c7']
      : ['#1e9ab8', '#177e9e', '#0f5c78'];
  }
  if (rarity === 'epic') {
    return unlocked
      ? ['#c084fc', '#a855f7', '#7e22ce']
      : ['#a882c9', '#8b64ad', '#68458a'];
  }
  if (rarity === 'rare') {
    return unlocked
      ? ['#fde047', '#eab308', '#b45309']
      : ['#d9be63', '#bda14b', '#8a7230'];
  }
  if (rarity === 'crimson') {
    return unlocked
      ? ['#ff3b3b', '#dc2626', '#fde047']
      : ['#dc2626', '#991b1b', '#b45309'];
  }
  return unlocked
    ? ['#fb7185', '#e11d48', '#9f1239']
    : ['#c76a74', '#a7525c', '#7c3740'];
}

function drawResourceIcon(ctx, type, cx, cy, size) {
  const key = type === 'meat' ? 'res_meat' : type === 'coin' ? 'res_coin' : type === 'gem' ? 'res_gem' : 'res_ticket';
  const img = getUiIcon(key);
  if (img) {
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    return;
  }
  ctx.save();
  ctx.fillStyle = type === 'coin' ? '#facc15' : type === 'gem' ? '#4ade80' : type === 'meat' ? '#fb923c' : '#fde047';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHeroIcon(ctx, heroId, cx, cy, size, alpha = 1) {
  const img = getHeroIcon(heroId);
  if (img) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawChestGraphic(ctx, tier, cx, cy, size) {
  const key = tier === 'wood' ? 'chest_wood' : tier === 'gold' ? 'chest_gold' : 'chest_diamond';
  const img = getUiIcon(key);
  if (img) {
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  }
}

function drawShardIcon(ctx, cx, cy, size) {
  const img = getUiIcon('shard');
  if (img) {
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  }
}

function drawLockBadgeIcon(ctx, cx, cy, size) {
  const img = getUiIcon('lock');
  if (img) {
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  }
}

function drawPlusBadge(ctx, cx, cy, r = 5.5) {
  ctx.save();
  ctx.fillStyle = '#10b981';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.52, cy);
  ctx.lineTo(cx + r * 0.52, cy);
  ctx.moveTo(cx, cy - r * 0.52);
  ctx.lineTo(cx, cy + r * 0.52);
  ctx.stroke();
  ctx.restore();
}

// Vector Lucide-equivalent icons for crisp UI matching
function drawVectorIcon(ctx, name, cx, cy, size = 18, color = '#ffffff', lineWidth = 2) {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx - 12 * s, cy - 12 * s);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (name) {
    case 'chevronLeft':
      ctx.beginPath();
      ctx.moveTo(15, 18);
      ctx.lineTo(9, 12);
      ctx.lineTo(15, 6);
      ctx.stroke();
      break;
    case 'chevronRight':
      ctx.beginPath();
      ctx.moveTo(9, 18);
      ctx.lineTo(15, 12);
      ctx.lineTo(9, 6);
      ctx.stroke();
      break;
    case 'chevronUp':
      ctx.beginPath();
      ctx.moveTo(18, 15);
      ctx.lineTo(12, 9);
      ctx.lineTo(6, 15);
      ctx.stroke();
      break;
    case 'chevronDown':
      ctx.beginPath();
      ctx.moveTo(6, 9);
      ctx.lineTo(12, 15);
      ctx.lineTo(18, 9);
      ctx.stroke();
      break;
    case 'settings':
      ctx.beginPath();
      ctx.arc(12, 12, 3.2, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * i) / 4;
        ctx.beginPath();
        ctx.moveTo(12 + Math.cos(a) * 6.8, 12 + Math.sin(a) * 6.8);
        ctx.lineTo(12 + Math.cos(a) * 9.5, 12 + Math.sin(a) * 9.5);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(12, 12, 7.2, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'book':
      ctx.beginPath();
      ctx.roundRect(4, 4, 16, 16, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 4);
      ctx.lineTo(12, 20);
      ctx.stroke();
      break;
    case 'calendar':
      ctx.beginPath();
      ctx.roundRect(3, 5, 18, 16, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(3, 10);
      ctx.lineTo(21, 10);
      ctx.moveTo(8, 3);
      ctx.lineTo(8, 6);
      ctx.moveTo(16, 3);
      ctx.lineTo(16, 6);
      ctx.moveTo(9, 15);
      ctx.lineTo(11, 17);
      ctx.lineTo(15, 13);
      ctx.stroke();
      break;
    case 'playCircle':
      ctx.beginPath();
      ctx.arc(12, 12, 9.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 8);
      ctx.lineTo(16.5, 12);
      ctx.lineTo(10, 16);
      ctx.closePath();
      ctx.fill();
      break;
    case 'play':
      ctx.beginPath();
      ctx.moveTo(7, 5);
      ctx.lineTo(19, 12);
      ctx.lineTo(7, 19);
      ctx.closePath();
      ctx.fill();
      break;
    case 'pause':
      ctx.fillRect(6.5, 5, 4, 14);
      ctx.fillRect(13.5, 5, 4, 14);
      break;
    case 'info':
      ctx.beginPath();
      ctx.arc(12, 12, 9.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 11);
      ctx.lineTo(12, 16.5);
      ctx.moveTo(12, 7.8);
      ctx.lineTo(12, 8);
      ctx.stroke();
      break;
    case 'crown':
      ctx.beginPath();
      ctx.moveTo(3, 17);
      ctx.lineTo(5, 7);
      ctx.lineTo(9.5, 12);
      ctx.lineTo(12, 5.5);
      ctx.lineTo(14.5, 12);
      ctx.lineTo(19, 7);
      ctx.lineTo(21, 17);
      ctx.closePath();
      ctx.stroke();
      break;
    case 'skull':
      ctx.beginPath();
      ctx.arc(12, 10.5, 6.5, Math.PI, Math.PI * 2);
      ctx.lineTo(18.5, 14.5);
      ctx.lineTo(16, 16.5);
      ctx.lineTo(16, 19.5);
      ctx.lineTo(8, 19.5);
      ctx.lineTo(8, 16.5);
      ctx.lineTo(5.5, 14.5);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9.5, 11.5, 1.3, 0, Math.PI * 2);
      ctx.arc(14.5, 11.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'swords':
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(12, 12);
        ctx.rotate((dir * Math.PI) / 4);
        ctx.beginPath();
        ctx.moveTo(0, -10.4);
        ctx.lineTo(2.1, -6.6);
        ctx.lineTo(1.8, 3.2);
        ctx.lineTo(-1.8, 3.2);
        ctx.lineTo(-2.1, -6.6);
        ctx.closePath();
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fill();
        ctx.restore();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -5.5);
        ctx.lineTo(0, 3.0);
        ctx.moveTo(-4.3, 3.3);
        ctx.lineTo(4.3, 3.3);
        ctx.moveTo(0, 3.3);
        ctx.lineTo(0, 8.2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 9.2, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    case 'shield':
      ctx.beginPath();
      ctx.moveTo(12, 2.8);
      ctx.lineTo(20, 6.2);
      ctx.lineTo(20, 12);
      ctx.quadraticCurveTo(20, 18.2, 12, 21.2);
      ctx.quadraticCurveTo(4, 18.2, 4, 12);
      ctx.lineTo(4, 6.2);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      break;
    case 'shop':
      ctx.beginPath();
      ctx.moveTo(6.2, 3.2);
      ctx.lineTo(17.8, 3.2);
      ctx.lineTo(20, 7.2);
      ctx.lineTo(20, 19);
      ctx.quadraticCurveTo(20, 21, 18, 21);
      ctx.lineTo(6, 21);
      ctx.quadraticCurveTo(4, 21, 4, 19);
      ctx.lineTo(4, 7.2);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4.2, 7.4);
      ctx.lineTo(19.8, 7.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(12, 11.2, 3.5, 0, Math.PI);
      ctx.stroke();
      break;
    case 'zap':
      ctx.beginPath();
      ctx.moveTo(13.2, 2.6);
      ctx.lineTo(4.8, 13.4);
      ctx.lineTo(11.6, 13.4);
      ctx.lineTo(10.6, 21.4);
      ctx.lineTo(19.2, 10.4);
      ctx.lineTo(12.4, 10.4);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      break;
    case 'check':
      ctx.beginPath();
      ctx.moveTo(5, 12.5);
      ctx.lineTo(9.5, 17);
      ctx.lineTo(19, 7);
      ctx.stroke();
      break;
    case 'close':
      ctx.beginPath();
      ctx.moveTo(6, 6);
      ctx.lineTo(18, 18);
      ctx.moveTo(18, 6);
      ctx.lineTo(6, 18);
      ctx.stroke();
      break;
    case 'plus':
      ctx.beginPath();
      ctx.moveTo(12, 5.5);
      ctx.lineTo(12, 18.5);
      ctx.moveTo(5.5, 12);
      ctx.lineTo(18.5, 12);
      ctx.stroke();
      break;
    case 'video':
      ctx.beginPath();
      ctx.roundRect(3, 6.5, 13, 11, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(16, 10);
      ctx.lineTo(21, 7.5);
      ctx.lineTo(21, 16.5);
      ctx.lineTo(16, 14);
      ctx.closePath();
      ctx.fill();
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(12, 20);
      ctx.bezierCurveTo(4, 14.5, 3, 9, 6.2, 6.2);
      ctx.bezierCurveTo(8.5, 4.2, 11.2, 5.5, 12, 7.6);
      ctx.bezierCurveTo(12.8, 5.5, 15.5, 4.2, 17.8, 6.2);
      ctx.bezierCurveTo(21, 9, 20, 14.5, 12, 20);
      ctx.closePath();
      ctx.fill();
      break;
    case 'chart':
      ctx.fillRect(5, 12, 3, 7);
      ctx.fillRect(10.5, 7, 3, 12);
      ctx.fillRect(16, 10, 3, 9);
      break;
    case 'flame':
      ctx.beginPath();
      ctx.moveTo(12, 3);
      ctx.quadraticCurveTo(18, 9, 17, 15);
      ctx.arc(12, 15, 5, 0, Math.PI);
      ctx.quadraticCurveTo(6, 9, 12, 3);
      ctx.fill();
      break;
    case 'gift':
      ctx.beginPath();
      ctx.roundRect(4, 9, 16, 11, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 9);
      ctx.lineTo(12, 20);
      ctx.moveTo(4, 12);
      ctx.lineTo(20, 12);
      ctx.stroke();
      break;
    case 'trophy':
      ctx.beginPath();
      ctx.moveTo(7, 4);
      ctx.lineTo(17, 4);
      ctx.lineTo(16, 12);
      ctx.quadraticCurveTo(12, 16, 8, 12);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 14.5);
      ctx.lineTo(12, 19);
      ctx.moveTo(8, 19);
      ctx.lineTo(16, 19);
      ctx.stroke();
      break;
    case 'lock':
      ctx.beginPath();
      ctx.roundRect(5, 11, 14, 9, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, 11);
      ctx.lineTo(8, 9);
      ctx.arc(12, 9, 4, Math.PI, 0);
      ctx.lineTo(16, 11);
      ctx.stroke();
      break;
    case 'rotateCcw':
      ctx.beginPath();
      ctx.arc(12, 12, 7.5, Math.PI * 1.15, Math.PI * 2.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4.5, 6);
      ctx.lineTo(4.5, 10.5);
      ctx.lineTo(9, 10.5);
      ctx.stroke();
      break;
    case 'home':
      ctx.beginPath();
      ctx.moveTo(4, 11);
      ctx.lineTo(12, 4.5);
      ctx.lineTo(20, 11);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(6, 10.5, 12, 9.5, 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(10, 14, 4, 6, 0.8);
      ctx.stroke();
      break;
    case 'music':
      ctx.beginPath();
      ctx.moveTo(9, 17.5);
      ctx.lineTo(9, 6);
      ctx.lineTo(20, 4);
      ctx.lineTo(20, 15.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6.5, 17.5, 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(17.5, 15.5, 2.5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'volume':
      ctx.beginPath();
      ctx.moveTo(4, 9.5);
      ctx.lineTo(8, 9.5);
      ctx.lineTo(13, 5.5);
      ctx.lineTo(13, 18.5);
      ctx.lineTo(8, 14.5);
      ctx.lineTo(4, 14.5);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, 12, 3.2, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15.5, 12, 6.2, -0.7, 0.7);
      ctx.stroke();
      break;
    case 'cloud':
      ctx.beginPath();
      ctx.moveTo(7.5, 18);
      ctx.lineTo(17.5, 18);
      ctx.arc(17.5, 14, 4, Math.PI * 0.5, -Math.PI * 0.45, true);
      ctx.arc(11.5, 10.5, 5, 0, Math.PI * 1.15, true);
      ctx.arc(7.5, 14.5, 3.5, Math.PI * 1.25, Math.PI * 0.5, true);
      ctx.closePath();
      ctx.stroke();
      break;
    case 'clock':
      ctx.beginPath();
      ctx.arc(12, 12, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 7);
      ctx.lineTo(12, 12.2);
      ctx.lineTo(15.8, 14.5);
      ctx.stroke();
      break;
    case 'users':
      ctx.beginPath();
      ctx.arc(9.5, 8.5, 3.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(16.2, 9.5, 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, 19);
      ctx.quadraticCurveTo(4, 14, 9.5, 14);
      ctx.quadraticCurveTo(15, 14, 15, 19);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(15.5, 14.5);
      ctx.quadraticCurveTo(20, 14.5, 20, 19);
      ctx.stroke();
      break;
    case 'wand':
      ctx.beginPath();
      ctx.moveTo(4.5, 19.5);
      ctx.lineTo(15.5, 8.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(15.5, 4);
      ctx.lineTo(15.5, 7);
      ctx.moveTo(14, 5.5);
      ctx.lineTo(17, 5.5);
      ctx.moveTo(19, 9);
      ctx.lineTo(19, 11.5);
      ctx.moveTo(17.7, 10.2);
      ctx.lineTo(20.3, 10.2);
      ctx.stroke();
      break;
    case 'compass':
      ctx.beginPath();
      ctx.arc(12, 12, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(15.5, 8.5);
      ctx.lineTo(13.5, 13.5);
      ctx.lineTo(8.5, 15.5);
      ctx.lineTo(10.5, 10.5);
      ctx.closePath();
      ctx.fill();
      break;
    case 'mapPin':
      ctx.beginPath();
      ctx.arc(12, 10, 6.5, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(18.5, 14, 12, 21);
      ctx.quadraticCurveTo(5.5, 14, 5.5, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(12, 10, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'briefcase':
      ctx.beginPath();
      ctx.roundRect(3.5, 7.5, 17, 12, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(8.5, 4.5, 7, 3, 1);
      ctx.stroke();
      break;
    case 'sparkles':
      ctx.beginPath();
      ctx.moveTo(12, 3);
      ctx.lineTo(13.8, 9.2);
      ctx.lineTo(20, 11);
      ctx.lineTo(13.8, 12.8);
      ctx.lineTo(12, 19);
      ctx.lineTo(10.2, 12.8);
      ctx.lineTo(4, 11);
      ctx.lineTo(10.2, 9.2);
      ctx.closePath();
      ctx.fill();
      break;
    case 'hammer':
      ctx.beginPath();
      ctx.moveTo(14.5, 5.5);
      ctx.lineTo(19, 10);
      ctx.lineTo(16.5, 12.5);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, 10);
      ctx.lineTo(5.5, 18.5);
      ctx.stroke();
      break;
    case 'anvil':
      ctx.beginPath();
      ctx.moveTo(3, 10.5);
      ctx.lineTo(17.5, 10.5);
      ctx.lineTo(21, 8.2);
      ctx.lineTo(21, 10.8);
      ctx.quadraticCurveTo(19, 13.5, 15.8, 13.8);
      ctx.lineTo(16.5, 17.5);
      ctx.lineTo(19, 19.2);
      ctx.lineTo(19, 20.5);
      ctx.lineTo(5.2, 20.5);
      ctx.lineTo(5.2, 19.2);
      ctx.lineTo(7.8, 17.5);
      ctx.lineTo(8.5, 14);
      ctx.quadraticCurveTo(4.2, 13.4, 3, 10.5);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 4.2);
      ctx.lineTo(15.2, 4.2);
      ctx.lineTo(15.2, 7.2);
      ctx.lineTo(10, 7.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(12.6, 7.2);
      ctx.lineTo(12.6, 10.2);
      ctx.stroke();
      break;
    case 'eye':
      ctx.beginPath();
      ctx.moveTo(3, 12);
      ctx.quadraticCurveTo(12, 5, 21, 12);
      ctx.quadraticCurveTo(12, 19, 3, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(12, 12, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'eyeOff':
      ctx.beginPath();
      ctx.moveTo(3, 12);
      ctx.quadraticCurveTo(12, 5, 21, 12);
      ctx.quadraticCurveTo(12, 19, 3, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(3, 21);
      ctx.lineTo(21, 3);
      ctx.stroke();
      break;
    case 'heartPulse':
      ctx.beginPath();
      ctx.moveTo(12, 20);
      ctx.bezierCurveTo(4, 14.5, 3, 9, 6.2, 6.2);
      ctx.bezierCurveTo(8.5, 4.2, 11.2, 5.5, 12, 7.6);
      ctx.bezierCurveTo(12.8, 5.5, 15.5, 4.2, 17.8, 6.2);
      ctx.bezierCurveTo(21, 9, 20, 14.5, 12, 20);
      ctx.stroke();
      break;
    case 'flask':
      ctx.beginPath();
      ctx.moveTo(9, 4);
      ctx.lineTo(15, 4);
      ctx.moveTo(10, 4);
      ctx.lineTo(10, 9.5);
      ctx.lineTo(5.5, 17.5);
      ctx.quadraticCurveTo(5, 19.5, 7, 19.5);
      ctx.lineTo(17, 19.5);
      ctx.quadraticCurveTo(19, 19.5, 18.5, 17.5);
      ctx.lineTo(14, 9.5);
      ctx.lineTo(14, 4);
      ctx.stroke();
      break;
    case 'coins':
      ctx.beginPath();
      ctx.arc(9.5, 9.5, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, 15, 5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'helpCircle':
      ctx.beginPath();
      ctx.arc(12, 12, 9.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(12, 9.2, 2.6, Math.PI, Math.PI * 2.35);
      ctx.lineTo(12, 14);
      ctx.moveTo(12, 17);
      ctx.lineTo(12, 17.2);
      ctx.stroke();
      break;
    case 'arrowLeft':
      ctx.beginPath();
      ctx.moveTo(19, 12);
      ctx.lineTo(5, 12);
      ctx.moveTo(12, 19);
      ctx.lineTo(5, 12);
      ctx.lineTo(12, 5);
      ctx.stroke();
      break;
    case 'arrowRight':
      ctx.beginPath();
      ctx.moveTo(5, 12);
      ctx.lineTo(19, 12);
      ctx.moveTo(12, 5);
      ctx.lineTo(19, 12);
      ctx.lineTo(12, 19);
      ctx.stroke();
      break;
    case 'arrowDown':
      ctx.beginPath();
      ctx.moveTo(12, 5);
      ctx.lineTo(12, 19);
      ctx.moveTo(5, 12);
      ctx.lineTo(12, 19);
      ctx.lineTo(19, 12);
      ctx.stroke();
      break;
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 9.5 : 4.4;
        const px = 12 + Math.cos(a) * r;
        const py = 12 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      break;
    }
    case 'gem':
      ctx.beginPath();
      ctx.moveTo(6, 4.5);
      ctx.lineTo(18, 4.5);
      ctx.lineTo(21.5, 9.5);
      ctx.lineTo(12, 20.5);
      ctx.lineTo(2.5, 9.5);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2.5, 9.5);
      ctx.lineTo(21.5, 9.5);
      ctx.moveTo(6, 4.5);
      ctx.lineTo(9, 9.5);
      ctx.lineTo(12, 20.5);
      ctx.moveTo(18, 4.5);
      ctx.lineTo(15, 9.5);
      ctx.lineTo(12, 20.5);
      ctx.moveTo(9, 9.5);
      ctx.lineTo(12, 4.5);
      ctx.lineTo(15, 9.5);
      ctx.stroke();
      break;
    case 'leaf':
      ctx.beginPath();
      ctx.moveTo(5.5, 18.5);
      ctx.bezierCurveTo(4.5, 10.5, 10.5, 4.5, 19.5, 4.5);
      ctx.bezierCurveTo(19.5, 13.5, 13.5, 19.5, 5.5, 18.5);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, 20);
      ctx.quadraticCurveTo(10, 14, 15.5, 8.5);
      ctx.moveTo(10.2, 13.8);
      ctx.lineTo(9.8, 9.8);
      ctx.moveTo(12.2, 11.8);
      ctx.lineTo(15.6, 12.2);
      ctx.stroke();
      break;
    default:
      break;
  }
  ctx.restore();
}

const NPC_PALETTE_MAP = {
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

function drawNpcIconWith(ctx, npcId, cx, cy, size = 48, iconGetter = getNpcIcon) {
  const sprite = iconGetter(npcId);
  if (sprite) {
    ctx.drawImage(sprite, cx - size / 2, cy - size / 2, size, size);
    return;
  }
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

  // Soft gloss highlight + belly tint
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

  // Top accessory matching monster silhouette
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

function drawNpcIcon(ctx, npcId, cx, cy, size = 48) {
  // 战斗场景：全身图（H5 drawNpcCanvasIcon → NPC_AVATAR_SHEETS）
  return drawNpcIconWith(ctx, npcId, cx, cy, size, getNpcIcon);
}

function drawNpcHeadIcon(ctx, npcId, cx, cy, size = 48) {
  // 大厅 / 家园 / 结算卡片：头像图（H5 NpcAvatar → NPC_HEAD_AVATAR_SHEETS）
  return drawNpcIconWith(ctx, npcId, cx, cy, size, getNpcHeadIcon);
}

function wrapLines(ctx, text, maxWidth) {
  const chars = String(text || '').split('');
  const lines = [];
  let line = '';
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = chars[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function getLobbyModalBounds(W, H, lobby) {
  const b = (lobby && lobby._layoutBounds) || null;
  const minTop = b ? b.modalMinTop : 74;
  const maxBot = b ? b.modalMaxBot : H - 78;
  const availH = Math.max(200, maxBot - minTop);
  return { minTop, maxBot, availH };
}

function computeModalBox(W, H, desiredW, desiredH, opts) {
  const o = opts || {};
  const minMarginX = typeof o.minMarginX === 'number' ? o.minMarginX : 13;
  const minTop = typeof o.minTop === 'number' ? o.minTop : 12;
  const maxBot = typeof o.maxBot === 'number' ? o.maxBot : H - 12;
  const mw = Math.min(desiredW, Math.max(200, W - minMarginX * 2));
  const availH = Math.max(180, maxBot - minTop);
  const mh = Math.min(availH, desiredH);
  const mx = Math.round((W - mw) / 2);
  const my = Math.round(minTop + Math.max(0, (availH - mh) / 2));
  return { mx, my, mw, mh, minTop, maxBot, availH };
}

function drawTutorialGuideArrow(ctx, cx, tipY, label, animTime, opts = {}) {
  const maxW = opts.maxW || 420;
  const bounce = Math.sin((animTime || 0) * 6.5) * 4.5;
  const ay = tipY + bounce;
  // H5 中：顶部功能图标下方用 ArrowUp，其他位置用 ArrowDown
  const isUp = opts.direction === 'up';

  ctx.save();
  // Golden arrow pointer, pointing toward the highlighted target
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#0b0d14';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (isUp) {
    ctx.moveTo(cx, ay);
    ctx.lineTo(cx - 10, ay + 11);
    ctx.lineTo(cx - 4, ay + 11);
    ctx.lineTo(cx - 4, ay + 20);
    ctx.lineTo(cx + 4, ay + 20);
    ctx.lineTo(cx + 4, ay + 11);
    ctx.lineTo(cx + 10, ay + 11);
  } else {
    ctx.moveTo(cx, ay);
    ctx.lineTo(cx - 10, ay - 11);
    ctx.lineTo(cx - 4, ay - 11);
    ctx.lineTo(cx - 4, ay - 20);
    ctx.lineTo(cx + 4, ay - 20);
    ctx.lineTo(cx + 4, ay - 11);
    ctx.lineTo(cx + 10, ay - 11);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (label) {
    ctx.font = `900 11px ${FONT_STACK}`;
    const pillW = Math.min(maxW - 16, Math.max(76, ctx.measureText(label).width + 20));
    const pillH = 24;
    const pillX = Math.max(8, Math.min(maxW - pillW - 8, Math.round(cx - pillW / 2)));
    const pillY = isUp
      ? Math.max(4, ay + 24)
      : Math.max(4, ay - 20 - pillH - 4);

    ctx.fillStyle = opts.bgColor || '#fde047';
    ctx.strokeStyle = '#0b0d14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = opts.textColor || '#0b0d14';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, pillX + pillW / 2, pillY + pillH / 2 + 0.5, pillW - 10);
  }
  ctx.restore();
}

// H5 MaterialIcon（HeroAvatar.tsx 843-899）：四档材料图标
// 优先使用模型生成的 PNG（H5/微信共用同一套），未加载时回退到矢量绘制。
function drawMaterialIcon(ctx, tier, cx, cy, size) {
  const tierToKey = { green: 'mat_green', blue: 'mat_blue', purple: 'mat_purple', gold: 'mat_gold' };
  const img = getUiIcon(tierToKey[tier] || 'mat_green');
  if (img) {
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    return;
  }
  const palettes = {
    green: { outer: '#16a34a', mid: '#4ade80', hi: '#bbf7d0', stroke: '#14532d', shape: 'gear' },
    blue: { outer: '#0284c7', mid: '#38bdf8', hi: '#bae6fd', stroke: '#0c4a6e', shape: 'core' },
    purple: { outer: '#9333ea', mid: '#c084fc', hi: '#f3e8ff', stroke: '#581c87', shape: 'crystal' },
    gold: { outer: '#d97706', mid: '#facc15', hi: '#fef08a', stroke: '#78350f', shape: 'crown' },
  };
  const p = palettes[tier] || palettes.green;
  const r = size / 2;
  ctx.save();
  ctx.fillStyle = p.outer;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1, size * 0.11);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.96, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = p.mid;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2); ctx.fill();
  ctx.translate(cx, cy); ctx.scale(size / 32, size / 32);
  ctx.fillStyle = p.hi; ctx.strokeStyle = p.stroke; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  if (p.shape === 'gear') {
    ctx.beginPath();
    ctx.moveTo(16, 9); ctx.lineTo(18, 11.5); ctx.lineTo(21, 11); ctx.lineTo(20.5, 14);
    ctx.lineTo(23, 16); ctx.lineTo(20.5, 18); ctx.lineTo(21, 21); ctx.lineTo(18, 20.5);
    ctx.lineTo(16, 23); ctx.lineTo(14, 20.5); ctx.lineTo(11, 21); ctx.lineTo(11.5, 18);
    ctx.lineTo(9, 16); ctx.lineTo(11.5, 14); ctx.lineTo(11, 11); ctx.lineTo(14, 11.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (p.shape === 'core') {
    ctx.beginPath(); ctx.moveTo(16, 7.5); ctx.lineTo(23.5, 16); ctx.lineTo(16, 24.5); ctx.lineTo(8.5, 16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (p.shape === 'crystal') {
    ctx.beginPath(); ctx.moveTo(16, 7); ctx.lineTo(22, 12.5); ctx.lineTo(19.5, 24); ctx.lineTo(12.5, 24); ctx.lineTo(10, 12.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(9.5, 21); ctx.lineTo(8.5, 12); ctx.lineTo(13, 15.5); ctx.lineTo(16, 10);
    ctx.lineTo(19, 15.5); ctx.lineTo(23.5, 12); ctx.lineTo(22.5, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBossCoreIcon(ctx, coreId, cx, cy, size = 34) {
  const isOcean = coreId === 'stage10_puffer';
  const s = size / 36;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft outer energy halo
  const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 17);
  if (isOcean) {
    aura.addColorStop(0, 'rgba(103, 232, 249, 0.72)');
    aura.addColorStop(0.65, 'rgba(168, 85, 247, 0.25)');
    aura.addColorStop(1, 'rgba(168, 85, 247, 0)');
  } else {
    aura.addColorStop(0, 'rgba(125, 211, 252, 0.75)');
    aura.addColorStop(0.65, 'rgba(249, 115, 22, 0.26)');
    aura.addColorStop(1, 'rgba(249, 115, 22, 0)');
  }
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  if (isOcean) {
    // Abyssal puffer-spike crown ring
    ctx.fillStyle = '#312e81';
    ctx.strokeStyle = '#0b0d14';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / spikes;
      const r = i % 2 === 0 ? 15.2 : 10.6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner deep-sea crystal core
    const gemGrad = ctx.createLinearGradient(-8, -10, 8, 11);
    gemGrad.addColorStop(0, '#a5f3fc');
    gemGrad.addColorStop(0.45, '#38bdf8');
    gemGrad.addColorStop(1, '#7e22ce');
    ctx.fillStyle = gemGrad;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, -10.5);
    ctx.lineTo(8.5, -3);
    ctx.lineTo(6.8, 7.5);
    ctx.lineTo(0, 11.2);
    ctx.lineTo(-6.8, 7.5);
    ctx.lineTo(-8.5, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Facet highlights
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath();
    ctx.moveTo(0, -10.2);
    ctx.lineTo(8.2, -3);
    ctx.lineTo(0, -0.2);
    ctx.lineTo(-8.2, -3);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10.8);
    ctx.moveTo(-8, -2.8);
    ctx.lineTo(0, -0.2);
    ctx.lineTo(8, -2.8);
    ctx.stroke();
  } else {
    // Bee Queen Core: stylized twin royal wing fins + amber honeycomb crest + azure resonance prism
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#2b1406';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-10.2, -3.2, 5.2, 3.2, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(10.2, -3.2, 5.2, 3.2, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Outer hexagonal amber-bronze housing
    const hexGrad = ctx.createLinearGradient(-11, -13, 11, 13);
    hexGrad.addColorStop(0, '#fbbf24');
    hexGrad.addColorStop(0.55, '#ea580c');
    hexGrad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = hexGrad;
    ctx.strokeStyle = '#1f0f04';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      const px = Math.cos(a) * 13.5;
      const py = Math.sin(a) * 13.5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small golden crown crest on top vertex
    ctx.fillStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5.2, -10.5);
    ctx.lineTo(-4.4, -15.2);
    ctx.lineTo(-1.8, -12.6);
    ctx.lineTo(0, -16.2);
    ctx.lineTo(1.8, -12.6);
    ctx.lineTo(4.4, -15.2);
    ctx.lineTo(5.2, -10.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner radiant cyan-blue resonance crystal (matches #38bdf8 & pops on gold card)
    const coreGrad = ctx.createLinearGradient(-6, -8, 6, 9);
    coreGrad.addColorStop(0, '#e0f2fe');
    coreGrad.addColorStop(0.42, '#38bdf8');
    coreGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = coreGrad;
    ctx.strokeStyle = '#0b192c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -8.5);
    ctx.lineTo(7.4, 0);
    ctx.lineTo(0, 8.5);
    ctx.lineTo(-7.4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper crystal facet
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, -8.2);
    ctx.lineTo(6.8, -0.2);
    ctx.lineTo(0, -1.6);
    ctx.lineTo(-6.8, -0.2);
    ctx.closePath();
    ctx.fill();
  }

  // Glossy specular sparkle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-2.4, -3.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2.3, 2.2, 1.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw an Ancient Altar style dark-bronze antique-gold double-bezel HUD banner.
 */
function drawAltarCornerDiamonds(ctx, x, y, w, h, inset = 7, size = 2.6, color = '#f5d07a') {
  ctx.fillStyle = color;
  const corners = [
    [x + inset, y + inset],
    [x + w - inset, y + inset],
    [x + inset, y + h - inset],
    [x + w - inset, y + h - inset],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size, cy);
    ctx.lineTo(cx, cy + size);
    ctx.lineTo(cx - size, cy);
    ctx.closePath();
    ctx.fill();
  }
}

function drawActivityHudBanner(ctx, _spriteImg, theme, x, y, w, h) {
  const t = getActivityTheme(theme);
  const r = Math.min(14, h * 0.28);
  ctx.save();
  // Soft grounding shadow beneath the dark-bronze top bar
  ctx.fillStyle = 'rgba(12, 7, 3, 0.36)';
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 4, w - 2, h, r);
  ctx.fill();

  const barGrad = ctx.createLinearGradient(x, y, x, y + h);
  barGrad.addColorStop(0, t.headerBgTop);
  barGrad.addColorStop(0.55, '#2b190b');
  barGrad.addColorStop(1, t.headerBgBot);
  ctx.fillStyle = barGrad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  // Subtle top warm highlight inside the bronze bezel
  ctx.fillStyle = 'rgba(245, 208, 122, 0.10)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 2.5, Math.max(0, w - 6), Math.max(6, h * 0.38), Math.max(4, r - 3));
  ctx.fill();

  // Outer antique-gold bezel
  ctx.strokeStyle = t.trim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  // Crisp inner gold highlight line
  ctx.strokeStyle = 'rgba(245, 208, 122, 0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, Math.max(0, w - 6), Math.max(0, h - 6), Math.max(3, r - 3));
  ctx.stroke();

  // Four small antique-gold corner diamonds
  drawAltarCornerDiamonds(ctx, x, y, w, h, 8, 2.2, t.trimHighlight);
  ctx.restore();
}

const ACTIVITY_THEMES = {
  mine: {
    // Unified Ancient Altar dark-bronze, antique-gold & sunlit ivory parchment
    outerFrame: '#3a220e',
    outerFrameDark: '#1f1208',
    outerBorder: '#160c04',
    trim: '#d9a441',
    trimHighlight: '#f5d07a',
    panelBg: '#f3e5c3',
    panelBgAlt: '#dfc896',
    panelBorder: '#8b5e2a',
    cardBg: '#fbf4e2',
    cardBgSoft: '#ead8ad',
    cardBorder: '#c09c5a',
    headerBgTop: '#3a220e',
    headerBgBot: '#1f1208',
    textDark: '#3b2110',
    textMuted: '#6b451c',
    accent: '#d97706',
    accentSoft: '#fef3c7',
    sprite: {
      frameX0: 0.140,
      frameX1: 0.860,
      innerY0: 0.215,
      innerY1: 0.818,
      artX0: 0.015,
      artX1: 0.985,
      topY0: 0.015,
      topY1: 0.245,
      botY0: 0.785,
      botY1: 0.980,
      topOverlapIn: 0.030,
      botOverlapIn: 0.033,
    },
  },
  mist: {
    // Unified Ancient Altar dark-bronze, antique-gold & sunlit ivory parchment (subtle emerald accent)
    outerFrame: '#3a220e',
    outerFrameDark: '#1f1208',
    outerBorder: '#160c04',
    trim: '#d9a441',
    trimHighlight: '#f5d07a',
    panelBg: '#f3e5c3',
    panelBgAlt: '#dfc896',
    panelBorder: '#8b5e2a',
    cardBg: '#fbf4e2',
    cardBgSoft: '#ead8ad',
    cardBorder: '#c09c5a',
    headerBgTop: '#3a220e',
    headerBgBot: '#1f1208',
    textDark: '#3b2110',
    textMuted: '#6b451c',
    accent: '#10b981',
    accentSoft: '#fef3c7',
    sprite: {
      frameX0: 0.155,
      frameX1: 0.845,
      innerY0: 0.242,
      innerY1: 0.790,
      artX0: 0.025,
      artX1: 0.975,
      topY0: 0.015,
      topY1: 0.268,
      botY0: 0.760,
      botY1: 0.955,
      topOverlapIn: 0.026,
      botOverlapIn: 0.030,
    },
  },
  pier: {
    // Unified Ancient Altar dark-bronze, antique-gold & sunlit ivory parchment (subtle cerulean accent)
    outerFrame: '#3a220e',
    outerFrameDark: '#1f1208',
    outerBorder: '#160c04',
    trim: '#d9a441',
    trimHighlight: '#f5d07a',
    panelBg: '#f3e5c3',
    panelBgAlt: '#dfc896',
    panelBorder: '#8b5e2a',
    cardBg: '#fbf4e2',
    cardBgSoft: '#ead8ad',
    cardBorder: '#c09c5a',
    headerBgTop: '#3a220e',
    headerBgBot: '#1f1208',
    textDark: '#3b2110',
    textMuted: '#6b451c',
    accent: '#0284c7',
    accentSoft: '#fef3c7',
    sprite: {
      frameX0: 0.125,
      frameX1: 0.875,
      innerY0: 0.198,
      innerY1: 0.822,
      artX0: 0.030,
      artX1: 0.970,
      topY0: 0.020,
      topY1: 0.252,
      botY0: 0.785,
      botY1: 0.975,
      topOverlapIn: 0.054,
      botOverlapIn: 0.037,
    },
  },
  altar: {
    // Reference Ancient Altar dark-bronze, antique-gold & sunlit ivory parchment
    outerFrame: '#3a220e',
    outerFrameDark: '#1f1208',
    outerBorder: '#160c04',
    trim: '#d9a441',
    trimHighlight: '#f5d07a',
    panelBg: '#f3e5c3',
    panelBgAlt: '#dfc896',
    panelBorder: '#8b5e2a',
    cardBg: '#fbf4e2',
    cardBgSoft: '#ead8ad',
    cardBorder: '#c09c5a',
    headerBgTop: '#3a220e',
    headerBgBot: '#1f1208',
    textDark: '#3b2110',
    textMuted: '#6b451c',
    accent: '#b45309',
    accentSoft: '#fef3c7',
    sprite: {
      frameX0: 0.115,
      frameX1: 0.885,
      innerY0: 0.195,
      innerY1: 0.855,
      artX0: 0.015,
      artX1: 0.985,
      topY0: 0.020,
      topY1: 0.238,
      botY0: 0.820,
      botY1: 0.985,
      topOverlapIn: 0.043,
      botOverlapIn: 0.035,
    },
  },
};

function getActivityTheme(theme) {
  return ACTIVITY_THEMES[theme] || ACTIVITY_THEMES.mine;
}

/**
 * Draw an Ancient Altar style panel (dark-bronze gold bezel or warm sunlit ivory parchment).
 */
function drawActivityPanel(ctx, theme, x, y, w, h, opts = {}) {
  const t = getActivityTheme(theme);
  const {
    radius = 12,
    variant = 'light', // 'light' | 'dark' | 'soft' | 'card'
    borderColor = null,
    borderWidth = 1.6,
    shadow = true,
    tintColor = null,
    tintAlpha = 0,
  } = opts;
  ctx.save();
  if (shadow) {
    ctx.fillStyle = 'rgba(18, 10, 4, 0.28)';
    ctx.beginPath();
    ctx.roundRect(x, y + 3, w, h, radius);
    ctx.fill();
  }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (variant === 'dark') {
    grad.addColorStop(0, t.headerBgTop);
    grad.addColorStop(1, t.headerBgBot);
  } else if (variant === 'card') {
    grad.addColorStop(0, '#fcf6e8');
    grad.addColorStop(1, t.cardBgSoft);
  } else if (variant === 'soft') {
    grad.addColorStop(0, '#f0e1be');
    grad.addColorStop(1, t.panelBgAlt);
  } else {
    grad.addColorStop(0, t.panelBg);
    grad.addColorStop(1, t.panelBgAlt);
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();

  if (tintColor && tintAlpha > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = tintColor;
    ctx.globalAlpha = tintAlpha;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // Crisp warm antique-gold / ivory inner bevel sheen
  ctx.strokeStyle = variant === 'dark' ? 'rgba(245, 208, 122, 0.34)' : 'rgba(255, 250, 232, 0.68)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.roundRect(x + 1.8, y + 1.8, Math.max(0, w - 3.6), Math.max(0, h - 3.6), Math.max(2, radius - 1.8));
  ctx.stroke();

  if (borderWidth > 0) {
    ctx.strokeStyle = borderColor || (variant === 'dark' ? t.trim : variant === 'card' ? t.cardBorder : t.panelBorder);
    ctx.lineWidth = borderWidth;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
  }

  if (variant === 'dark' && w >= 64 && h >= 28) {
    drawAltarCornerDiamonds(ctx, x, y, w, h, 6, 1.8, t.trimHighlight);
  }
  ctx.restore();
  return y;
}

/**
 * Draw an Ancient Altar style dark-bronze header plaque with antique-gold double bezel.
 */
function drawActivityHeaderPlaque(ctx, theme, x, y, w, h, opts = {}) {
  const t = getActivityTheme(theme);
  const { radius = 10, borderColor = t.trim, borderWidth = 1.8 } = opts;
  return drawActivityPanel(ctx, theme, x, y, w, h, {
    radius,
    variant: 'dark',
    borderColor,
    borderWidth,
    shadow: true,
  });
}

/**
 * Draw a crisp, glossy Ancient Altar crystal/enamel action button with optional faceted ends.
 */
function drawActivityActionButton(ctx, x, y, w, h, opts = {}) {
  const {
    radius = 10,
    tone = 'gold', // 'gold' | 'emerald' | 'blue' | 'cyan' | 'amber' | 'purple' | 'rose' | 'bronze' | 'slate' | 'ivory' | 'dark'
    disabled = false,
    active = false,
    faceted = false,
    lipDepth = 2.0,
    borderColor = null,
    tintColor = null,
    tintAlpha = 0,
  } = opts;

  const palettes = {
    gold: { top: '#fef08a', mid: '#eab308', bot: '#a16207', lip: '#713f12', edge: active ? '#fffbeb' : '#fde68a' },
    amber: { top: '#fcd34d', mid: '#d97706', bot: '#92400e', lip: '#451a03', edge: active ? '#fffbeb' : '#fde68a' },
    emerald: { top: '#6ee7b7', mid: '#10b981', bot: '#047857', lip: '#064e3b', edge: active ? '#fef08a' : '#a7f3d0' },
    blue: { top: '#7dd3fc', mid: '#0ea5e9', bot: '#0369a1', lip: '#0c4a6e', edge: active ? '#fef08a' : '#bae6fd' },
    cyan: { top: '#7dd3fc', mid: '#0ea5e9', bot: '#0369a1', lip: '#0c4a6e', edge: active ? '#fef08a' : '#bae6fd' },
    purple: { top: '#d8b4fe', mid: '#9333ea', bot: '#581c87', lip: '#2e1065', edge: active ? '#fef08a' : '#e9d5ff' },
    rose: { top: '#fca5a5', mid: '#c2410c', bot: '#7f1d1d', lip: '#450a0a', edge: active ? '#fef08a' : '#fed7aa' },
    bronze: { top: '#5a391b', mid: '#3b2410', bot: '#241508', lip: '#1b0f06', edge: active ? '#fde047' : '#d4a346' },
    slate: { top: '#64748b', mid: '#475569', bot: '#334155', lip: '#1e293b', edge: active ? '#fde047' : '#94a3b8' },
    ivory: { top: '#fcf6e8', mid: '#efe0bb', bot: '#d9c08e', lip: '#8b5e2a', edge: active ? '#d9a441' : '#8b5e2a' },
    dark: { top: '#4d2e14', mid: '#331d0c', bot: '#1f1208', lip: '#120903', edge: active ? '#fde047' : '#d4a346' },
  };
  const pal = disabled
    ? { top: '#64748b', mid: '#475569', bot: '#334155', lip: '#1e293b', edge: '#94a3b8' }
    : palettes[tone] || palettes.amber;

  const cut = faceted ? Math.min(10, h * 0.34) : 0;
  const makePath = (dy = 0) => {
    ctx.beginPath();
    if (cut > 0) {
      ctx.moveTo(x + cut, y + dy);
      ctx.lineTo(x + w - cut, y + dy);
      ctx.lineTo(x + w, y + h / 2 + dy);
      ctx.lineTo(x + w - cut, y + h + dy);
      ctx.lineTo(x + cut, y + h + dy);
      ctx.lineTo(x, y + h / 2 + dy);
      ctx.closePath();
    } else {
      ctx.roundRect(x, y + dy, w, h, radius);
    }
  };

  ctx.save();
  if (lipDepth > 0) {
    ctx.fillStyle = pal.lip;
    makePath(lipDepth);
    ctx.fill();
  }

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.46, pal.mid);
  grad.addColorStop(1, pal.bot);
  makePath(0);
  ctx.fillStyle = grad;
  ctx.fill();

  if (!disabled && tintColor && tintAlpha > 0) {
    ctx.save();
    makePath(0);
    ctx.clip();
    ctx.fillStyle = tintColor;
    ctx.globalAlpha = tintAlpha;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // Top crystalline highlight facet
  if (!disabled) {
    ctx.save();
    makePath(0);
    ctx.clip();
    ctx.fillStyle =
      tone === 'bronze' || tone === 'dark' ? 'rgba(253, 224, 71, 0.14)' : 'rgba(255, 255, 255, 0.24)';
    ctx.fillRect(x, y, w, h * 0.44);
    ctx.restore();
  }

  makePath(0);
  ctx.strokeStyle = borderColor || pal.edge;
  ctx.lineWidth = active ? 2.1 : 1.5;
  ctx.stroke();

  if (active) {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.48)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (cut > 0) {
      const c2 = cut + 1.5;
      ctx.moveTo(x + c2 - 1.5, y - 1.5);
      ctx.lineTo(x + w - c2 + 1.5, y - 1.5);
      ctx.lineTo(x + w + 1.8, y + h / 2);
      ctx.lineTo(x + w - c2 + 1.5, y + h + 1.5);
      ctx.lineTo(x + c2 - 1.5, y + h + 1.5);
      ctx.lineTo(x - 1.8, y + h / 2);
      ctx.closePath();
    } else {
      ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, radius + 1.5);
    }
    ctx.stroke();
  }
  ctx.restore();
  return y;
}

/**
 * Draw a unified Ancient Altar modal frame: dark-bronze antique-gold double-bezel outer shell,
 * gold corner diamonds, and a crisp sunlit warm ivory parchment interior for high-legibility content.
 */
function drawActivityModalFrame(ctx, _spriteImg, theme, x, y, w, h, opts = {}) {
  const t = getActivityTheme(theme);
  const { radius = 20 } = opts;

  ctx.save();
  // Grounding layered warm shadows (no shadowBlur)
  ctx.fillStyle = 'rgba(10, 6, 2, 0.42)';
  ctx.beginPath();
  ctx.roundRect(x - 4, y + 10, w + 8, h + 2, radius + 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(14, 8, 3, 0.28)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 5, w - 4, h + 2, radius + 3);
  ctx.fill();

  // Dark bronze outer body shell
  const railW = Math.max(8, Math.min(12, w * 0.03));
  const frameGrad = ctx.createLinearGradient(x, y, x, y + h);
  frameGrad.addColorStop(0, '#3a220e');
  frameGrad.addColorStop(0.5, '#271709');
  frameGrad.addColorStop(1, '#1a0f06');
  ctx.fillStyle = frameGrad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();

  // Sunlit warm ivory parchment interior content plate
  const ix = x + railW;
  const iy = y + railW;
  const iwn = Math.max(10, w - railW * 2);
  const ihn = Math.max(10, h - railW * 2);
  const bgGrad = ctx.createLinearGradient(ix, iy, ix, iy + ihn);
  bgGrad.addColorStop(0, t.panelBg);
  bgGrad.addColorStop(1, t.panelBgAlt);
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iwn, ihn, Math.max(8, radius - railW + 1));
  ctx.fill();

  // Warm gold interior lip
  ctx.strokeStyle = t.panelBorder;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iwn, ihn, Math.max(8, radius - railW + 1));
  ctx.stroke();

  // Subtle top warm highlight inside parchment plate
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.56)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(ix + 1.5, iy + 1.5, Math.max(0, iwn - 3), Math.max(0, ihn - 3), Math.max(6, radius - railW));
  ctx.stroke();

  // Outer antique-gold double bezel (matches drawAltarModalFrame)
  ctx.strokeStyle = t.trim;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(245, 208, 122, 0.50)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 3.5, Math.max(0, w - 7), Math.max(0, h - 7), Math.max(6, radius - 3.5));
  ctx.stroke();

  // Subtle bronze side rivets / gold corner diamonds
  drawAltarCornerDiamonds(ctx, x, y, w, h, railW * 0.5 + 3, 2.5, t.trimHighlight);

  ctx.restore();
  return { x: ix, y: iy, w: iwn, h: ihn, theme: t };
}

export {
  FONT_STACK,
  FONT_NUM,
  makeHitRegistry,
  drawCoverImage,
  makeLinearGradient,
  drawOutlinedText,
  draw3DButton,
  drawImagePanel,
  drawImagePlankButton,
  drawImageHeaderPlank,
  drawActivityHudBanner,
  getActivityTheme,
  drawActivityPanel,
  drawActivityHeaderPlaque,
  drawActivityActionButton,
  drawActivityModalFrame,
  getRarityColors,
  drawResourceIcon,
  drawHeroIcon,
  drawNpcIcon,
  drawNpcHeadIcon,
  drawChestGraphic,
  drawShardIcon,
  drawMaterialIcon,
  drawBossCoreIcon,
  drawLockBadgeIcon,
  drawPlusBadge,
  drawVectorIcon,
  wrapLines,
  getLobbyModalBounds,
  computeModalBox,
  drawTutorialGuideArrow
};
