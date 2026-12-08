const zlib = require('zlib');

const SRC_W = 200;
const SRC_H = 200;
const LOGO_PACKED_B64 = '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';

let SOURCE_RGB = null;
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

function getSourceRgb() {
  if (SOURCE_RGB) return SOURCE_RGB;
  const raw = zlib.inflateSync(Buffer.from(LOGO_PACKED_B64, 'base64'));
  const palCount = raw[0];
  const pxOffset = 1 + palCount * 3;
  const out = new Uint8Array(SRC_W * SRC_H * 3);
  for (let i = 0; i < SRC_W * SRC_H; i++) {
    const palIdx = raw[pxOffset + i] * 3 + 1;
    out[i * 3] = raw[palIdx];
    out[i * 3 + 1] = raw[palIdx + 1];
    out[i * 3 + 2] = raw[palIdx + 2];
  }
  SOURCE_RGB = out;
  return SOURCE_RGB;
}

function renderLogoPng(size, maskable) {
  const src = getSourceRgb();
  const pixels = Buffer.alloc(size * size * 4, 255);

  // Use 66% safe zone on maskable (17% white margin all around); 86% on standard icon
  const contentRatio = maskable ? 0.66 : 0.86;
  const drawSize = size * contentRatio;
  const start = (size - drawSize) / 2;
  const end = start + drawSize;

  for (let y = 0; y < size; y++) {
    if (y < start || y >= end) continue;
    const sy = ((y - start + 0.5) / drawSize) * SRC_H - 0.5;
    const y0 = Math.max(0, Math.min(SRC_H - 1, Math.floor(sy)));
    const y1 = Math.max(0, Math.min(SRC_H - 1, y0 + 1));
    const fy = Math.max(0, Math.min(1, sy - y0));

    for (let x = 0; x < size; x++) {
      if (x < start || x >= end) continue;
      const sx = ((x - start + 0.5) / drawSize) * SRC_W - 0.5;
      const x0 = Math.max(0, Math.min(SRC_W - 1, Math.floor(sx)));
      const x1 = Math.max(0, Math.min(SRC_W - 1, x0 + 1));
      const fx = Math.max(0, Math.min(1, sx - x0));

      const i00 = (y0 * SRC_W + x0) * 3;
      const i10 = (y0 * SRC_W + x1) * 3;
      const i01 = (y1 * SRC_W + x0) * 3;
      const i11 = (y1 * SRC_W + x1) * 3;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const outIdx = (y * size + x) * 4;
      pixels[outIdx] = Math.round(src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11);
      pixels[outIdx + 1] = Math.round(src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11);
      pixels[outIdx + 2] = Math.round(src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11);
      pixels[outIdx + 3] = 255;
    }
  }

  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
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
    if (key === '192') CACHE[key] = renderLogoPng(192, false);
    else if (key === '512-maskable') CACHE[key] = renderLogoPng(512, true);
    else CACHE[key] = renderLogoPng(512, false);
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