/**
 * Zero-dependency generator for valid binary PNG and multi-resolution ICO icons:
 * - public/favicon-32x32.png (32x32 RGBA PNG)
 * - public/apple-touch-icon.png (180x180 RGBA PNG)
 * - public/favicon.ico (16x16 + 32x32 32-bit BGRA ICO)
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '../public');

// Standard CRC32 table for PNG chunks
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makePngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBytes, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter type None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const compressed = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function blendPixel(buf, idx, r, g, b, a) {
  const alpha = Math.max(0, Math.min(1, a));
  const inv = 1 - alpha;
  buf[idx] = Math.round(r * alpha + buf[idx] * inv);
  buf[idx + 1] = Math.round(g * alpha + buf[idx + 1] * inv);
  buf[idx + 2] = Math.round(b * alpha + buf[idx + 2] * inv);
  buf[idx + 3] = Math.min(255, Math.round(255 * (alpha + (buf[idx + 3] / 255) * inv)));
}

/**
 * Renders the Factor-Monster concentric rings + Golden Atomic emblem into an RGBA buffer.
 */
function renderEmblemRgba(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const cornerRadius = size * 0.22;

  const outerRingR = size * 0.41;
  const innerRingR = size * 0.30;
  const coreR = size * 0.19;
  const ringThickness = Math.max(1.2, size * 0.036);
  const nodeR = Math.max(1.3, size * 0.048);

  const orbitalNodes = [
    [cx, cy - outerRingR],
    [cx + outerRingR, cy],
    [cx, cy + outerRingR],
    [cx - outerRingR, cy],
  ];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;

      // Signed distance to rounded square background
      const qx = Math.abs(x - cx) - (size / 2 - cornerRadius);
      const qy = Math.abs(y - cy) - (size / 2 - cornerRadius);
      const outsideDist =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - cornerRadius;

      if (outsideDist > 0.7) {
        continue;
      }

      const bgAlpha = outsideDist < -0.5 ? 1 : Math.max(0, Math.min(1, 0.5 - outsideDist));
      const dist = Math.hypot(x - cx, y - cy);
      const t = Math.min(1, dist / (size * 0.6));

      // Deep indigo radial backdrop
      rgba[idx] = Math.round(30 * (1 - t) + 7 * t);
      rgba[idx + 1] = Math.round(41 * (1 - t) + 11 * t);
      rgba[idx + 2] = Math.round(59 * (1 - t) + 20 * t);
      rgba[idx + 3] = Math.round(255 * bgAlpha);

      // Outer cyan shield ring
      const outerDiff = Math.abs(dist - outerRingR);
      if (outerDiff < ringThickness + 1) {
        const a = Math.max(0, 1 - outerDiff / (ringThickness + 0.6));
        blendPixel(rgba, idx, 56, 189, 248, a * 0.92);
      }

      // Inner violet shield ring
      const innerDiff = Math.abs(dist - innerRingR);
      if (innerDiff < ringThickness + 0.8) {
        const a = Math.max(0, 1 - innerDiff / (ringThickness + 0.5));
        blendPixel(rgba, idx, 167, 139, 250, a * 0.9);
      }

      // Radiant Golden Atomic nucleus
      if (dist <= coreR + 1.2) {
        const edgeAlpha = dist <= coreR ? 1 : Math.max(0, 1 - (dist - coreR) / 1.2);
        const hi = Math.max(0, 1 - Math.hypot(x - (cx - coreR * 0.28), y - (cy - coreR * 0.28)) / (coreR * 1.35));
        const r = Math.round(245 + 10 * hi);
        const g = Math.round(158 + 86 * hi);
        const b = Math.round(11 + 127 * hi);
        blendPixel(rgba, idx, r, g, b, edgeAlpha);
      }

      // Four bright orbital factor nodes on the outer ring
      for (const [nx, ny] of orbitalNodes) {
        const nd = Math.hypot(x - nx, y - ny);
        if (nd <= nodeR + 1) {
          const a = nd <= nodeR ? 1 : Math.max(0, 1 - (nd - nodeR));
          blendPixel(rgba, idx, 248, 250, 252, a);
        }
      }
    }
  }

  return rgba;
}

/**
 * Encodes an RGBA image as a 32-bit BGRA BMP DIB entry for ICO files.
 */
function encodeIcoBmpEntry(size, rgba) {
  const headerSize = 40;
  const xorSize = size * size * 4;
  const andRowBytes = Math.ceil(size / 32) * 4;
  const andSize = andRowBytes * size;
  const buf = Buffer.alloc(headerSize + xorSize + andSize);

  buf.writeUInt32LE(headerSize, 0);
  buf.writeInt32LE(size, 4);
  buf.writeInt32LE(size * 2, 8); // height * 2 (XOR + AND masks)
  buf.writeUInt16LE(1, 12); // planes
  buf.writeUInt16LE(32, 14); // 32 bpp BGRA
  buf.writeUInt32LE(0, 16); // BI_RGB
  buf.writeUInt32LE(xorSize + andSize, 20);

  // ICO BMP rows are stored bottom-up
  let offset = headerSize;
  for (let y = size - 1; y >= 0; y -= 1) {
    for (let x = 0; x < size; x += 1) {
      const src = (y * size + x) * 4;
      buf[offset] = rgba[src + 2];     // B
      buf[offset + 1] = rgba[src + 1]; // G
      buf[offset + 2] = rgba[src];     // R
      buf[offset + 3] = rgba[src + 3]; // A
      offset += 4;
    }
  }

  return buf;
}

function buildMultiResIco(sizes) {
  const count = sizes.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = ICO
  header.writeUInt16LE(count, 4);

  const entries = [];
  const payloads = [];
  let dataOffset = 6 + count * 16;

  for (const size of sizes) {
    const rgba = renderEmblemRgba(size);
    const dib = encodeIcoBmpEntry(size, rgba);
    const dirEntry = Buffer.alloc(16);
    dirEntry[0] = size === 256 ? 0 : size;
    dirEntry[1] = size === 256 ? 0 : size;
    dirEntry[2] = 0; // color palette
    dirEntry[3] = 0; // reserved
    dirEntry.writeUInt16LE(1, 4); // planes
    dirEntry.writeUInt16LE(32, 6); // bpp
    dirEntry.writeUInt32LE(dib.length, 8);
    dirEntry.writeUInt32LE(dataOffset, 12);

    entries.push(dirEntry);
    payloads.push(dib);
    dataOffset += dib.length;
  }

  return Buffer.concat([header, ...entries, ...payloads]);
}

mkdirSync(publicDir, { recursive: true });

const png32 = encodePng(32, 32, renderEmblemRgba(32));
writeFileSync(resolve(publicDir, 'favicon-32x32.png'), png32);

const png180 = encodePng(180, 180, renderEmblemRgba(180));
writeFileSync(resolve(publicDir, 'apple-touch-icon.png'), png180);

const ico = buildMultiResIco([16, 32]);
writeFileSync(resolve(publicDir, 'favicon.ico'), ico);

console.log('Generated favicon-32x32.png, apple-touch-icon.png (180x180), and favicon.ico (16x16+32x32).');
