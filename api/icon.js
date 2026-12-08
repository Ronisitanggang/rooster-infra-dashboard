const zlib = require('zlib');

const CACHE = {};

// Precompute CRC32 table for valid PNG chunk checksums
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

// 5x7 bitmap glyphs for "ORI" and "INFRA"
const GLYPHS = {
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001']
};

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function blendPixel(buf, idx, r, g, b, a) {
  if (a <= 0) return;
  const sa = a / 255;
  const da = buf[idx + 3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return;
  buf[idx] = Math.round((r * sa + buf[idx] * da * (1 - sa)) / outA);
  buf[idx + 1] = Math.round((g * sa + buf[idx + 1] * da * (1 - sa)) / outA);
  buf[idx + 2] = Math.round((b * sa + buf[idx + 2] * da * (1 - sa)) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function roundRectDist(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - (hw - r);
  const qy = Math.abs(py - cy) - (hh - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function fillRoundedRect(buf, size, x, y, w, h, r, colorFn) {
  const x0 = Math.max(0, Math.floor(x - 1));
  const y0 = Math.max(0, Math.floor(y - 1));
  const x1 = Math.min(size - 1, Math.ceil(x + w + 1));
  const y1 = Math.min(size - 1, Math.ceil(y + h + 1));
  const cx = x + w / 2;
  const cy = y + h / 2;
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const d = roundRectDist(px + 0.5, py + 0.5, cx, cy, w / 2, h / 2, r);
      const cov = clamp01(0.5 - d);
      if (cov > 0) {
        const [rC, gC, bC, aC] = colorFn(px, py);
        blendPixel(buf, (py * size + px) * 4, rC, gC, bC, Math.round(aC * cov));
      }
    }
  }
}

function fillCircle(buf, size, cx, cy, r, rC, gC, bC, aC) {
  const x0 = Math.max(0, Math.floor(cx - r - 1));
  const y0 = Math.max(0, Math.floor(cy - r - 1));
  const x1 = Math.min(size - 1, Math.ceil(cx + r + 1));
  const y1 = Math.min(size - 1, Math.ceil(cy + r + 1));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const d = Math.hypot(px + 0.5 - cx, py + 0.5 - cy) - r;
      const cov = clamp01(0.5 - d);
      if (cov > 0) blendPixel(buf, (py * size + px) * 4, rC, gC, bC, Math.round(aC * cov));
    }
  }
}

function drawWord(buf, size, text, boxX, boxY, boxW, boxH, rC, gC, bC) {
  const colsPerChar = 5;
  const gapCols = 1.4;
  const totalCols = text.length * colsPerChar + (text.length - 1) * gapCols;
  const cell = Math.min(boxW / totalCols, boxH / 7);
  const startX = boxX + (boxW - totalCols * cell) / 2;
  const startY = boxY + (boxH - 7 * cell) / 2;

  for (let i = 0; i < text.length; i++) {
    const glyph = GLYPHS[text[i]];
    if (!glyph) continue;
    const gx = startX + i * (colsPerChar + gapCols) * cell;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row][col] === '1') {
          fillRoundedRect(
            buf,
            size,
            gx + col * cell,
            startY + row * cell,
            cell * 1.04,
            cell * 1.04,
            cell * 0.14,
            () => [rC, gC, bC, 255]
          );
        }
      }
    }
  }
}

function renderIconPng(size, maskable) {
  const pixels = Buffer.alloc(size * size * 4, 0);

  if (maskable) {
    // Full-bleed dark navy canvas (#0F172A -> #1E293B subtle vertical gradient)
    for (let y = 0; y < size; y++) {
      const t = y / (size - 1);
      const r = Math.round(30 - 15 * t);
      const g = Math.round(41 - 18 * t);
      const b = Math.round(59 - 17 * t);
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        pixels[idx] = r;
        pixels[idx + 1] = g;
        pixels[idx + 2] = b;
        pixels[idx + 3] = 255;
      }
    }
  } else {
    const pad = size * 0.04;
    const card = size - pad * 2;
    const radius = size * 0.20;
    // Outer border (#334155)
    fillRoundedRect(pixels, size, pad, pad, card, card, radius, () => [51, 65, 85, 255]);
    // Inner card gradient (#1E293B -> #0F172A)
    const inset = Math.max(2, size * 0.015);
    fillRoundedRect(
      pixels,
      size,
      pad + inset,
      pad + inset,
      card - inset * 2,
      card - inset * 2,
      Math.max(4, radius - inset),
      (x, y) => {
        const t = clamp01((x + y) / (2 * size));
        return [Math.round(30 - 15 * t), Math.round(41 - 18 * t), Math.round(59 - 17 * t), 255];
      }
    );
  }

  // Keep maskable icon artwork strictly inside central 60% safe zone
  const scale = maskable ? 0.56 : 0.74;
  const boxW = size * scale;
  const boxX = (size - boxW) / 2;
  const boxY = (size - boxW) / 2;

  // Top gold accent pill bar (#F5D476 -> #B48220) + emerald live-sync dot (#10B981)
  const barW = boxW * 0.60;
  const barH = Math.max(4, boxW * 0.068);
  const barX = (size - barW) / 2;
  const barY = boxY + boxW * 0.10;
  fillRoundedRect(pixels, size, barX, barY, barW, barH, barH / 2, (x) => {
    const t = clamp01((x - barX) / barW);
    return [Math.round(245 - 65 * t), Math.round(212 - 82 * t), Math.round(118 - 86 * t), 255];
  });
  const dotR = barH * 0.58;
  fillCircle(pixels, size, barX + barW - dotR * 0.7, barY + barH / 2, dotR, 16, 185, 129, 255);

  // Bold white "ORI"
  drawWord(pixels, size, 'ORI', boxX + boxW * 0.08, boxY + boxW * 0.25, boxW * 0.84, boxW * 0.34, 255, 255, 255);

  // Gold "INFRA"
  drawWord(pixels, size, 'INFRA', boxX + boxW * 0.14, boxY + boxW * 0.65, boxW * 0.72, boxW * 0.15, 232, 199, 102);

  // Subtle gold bottom bar
  const botW = boxW * 0.36;
  const botH = Math.max(2, boxW * 0.03);
  fillRoundedRect(
    pixels,
    size,
    (size - botW) / 2,
    boxY + boxW * 0.87,
    botW,
    botH,
    botH / 2,
    () => [145, 125, 72, 255]
  );

  // Encode PNG scanlines (filter type 0 per row)
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function getIconBuffer(name) {
  const key = name === '192' || name === '512-maskable' ? name : '512';
  if (!CACHE[key]) {
    if (key === '192') CACHE[key] = renderIconPng(192, false);
    else if (key === '512-maskable') CACHE[key] = renderIconPng(512, true);
    else CACHE[key] = renderIconPng(512, false);
  }
  return CACHE[key];
}

module.exports = (req, res) => {
  let name = req.query && req.query.name;
  if (!name && req.url) {
    try {
      const parsed = new URL(req.url, 'https://reims.my.id');
      name = parsed.searchParams.get('name');
    } catch (_) {}
  }
  const buf = getIconBuffer(name);
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Content-Length', buf.length);
  res.status(200).end(buf);
};