const { getHeroIcon, getUiIcon } = require('./spriteLoader');

const FONT_STACK = '"PingFang SC", "Microsoft YaHei", "Helvetica Neue", sans-serif';
const FONT_NUM = '"Arial Rounded MT Bold", "Helvetica Neue", sans-serif';

function makeHitRegistry() {
  return {
    items: [],
    scrolls: [],
    sliders: [],
    clear() {
      this.items.length = 0;
      this.scrolls.length = 0;
      this.sliders.length = 0;
    },
    add(x, y, w, h, onTap, z = 0) {
      this.items.push({ x, y, w, h, onTap, z });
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
      ctx.beginPath();
      ctx.moveTo(5, 19);
      ctx.lineTo(19, 5);
      ctx.moveTo(15, 5);
      ctx.lineTo(19, 5);
      ctx.lineTo(19, 9);
      ctx.moveTo(5, 5);
      ctx.lineTo(19, 19);
      ctx.moveTo(5, 9);
      ctx.lineTo(5, 5);
      ctx.lineTo(9, 5);
      ctx.stroke();
      break;
    case 'shield':
      ctx.beginPath();
      ctx.moveTo(12, 3);
      ctx.lineTo(20, 6.5);
      ctx.lineTo(20, 12);
      ctx.quadraticCurveTo(20, 18, 12, 21);
      ctx.quadraticCurveTo(4, 18, 4, 12);
      ctx.lineTo(4, 6.5);
      ctx.closePath();
      ctx.stroke();
      break;
    case 'shop':
      ctx.beginPath();
      ctx.roundRect(4, 8, 16, 12, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(12, 8, 4, Math.PI, Math.PI * 2);
      ctx.stroke();
      break;
    case 'zap':
      ctx.beginPath();
      ctx.moveTo(13, 3);
      ctx.lineTo(5, 13.5);
      ctx.lineTo(12, 13.5);
      ctx.lineTo(11, 21);
      ctx.lineTo(19, 10.5);
      ctx.lineTo(12, 10.5);
      ctx.closePath();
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
      ctx.arc(12, 9, 4, Math.PI, Math.PI * 2);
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
    default:
      break;
  }
  ctx.restore();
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

module.exports = {
  FONT_STACK,
  FONT_NUM,
  makeHitRegistry,
  drawCoverImage,
  makeLinearGradient,
  drawOutlinedText,
  draw3DButton,
  getRarityColors,
  drawResourceIcon,
  drawHeroIcon,
  drawChestGraphic,
  drawShardIcon,
  drawLockBadgeIcon,
  drawPlusBadge,
  drawVectorIcon,
  wrapLines,
};
