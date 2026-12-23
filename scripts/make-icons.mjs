// node scripts/make-icons.mjs: draws the Texas Grit picture (src/games/texas-grit/art/icon-shapes.js) into
// public/favicon.svg, public/apple-touch-icon.png and public/icons/icon-192, icon-512 and icon-maskable-512.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { iconShapes, toSvg, toPolygons } from '../src/games/texas-grit/art/icon-shapes.js';

const root = path.resolve(import.meta.dirname, '..');
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** Even-odd polygon fill with 4x4 supersampling, over an RGBA buffer. */
function raster(size, polys, scale) {
  const data = new Uint8ClampedArray(size * size * 4); const SS = 4;
  for (const { pts, fill } of polys) {
    const [r, g, b] = hex(fill); const P = pts.map(([x, y]) => [x * scale, y * scale]); let y0 = Infinity; let y1 = -Infinity; let x0 = Infinity; let x1 = -Infinity;
    for (const [x, y] of P) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    for (let py = Math.max(0, Math.floor(y0)); py <= Math.min(size - 1, Math.ceil(y1)); py++) for (let px = Math.max(0, Math.floor(x0)); px <= Math.min(size - 1, Math.ceil(x1)); px++) {
      let hit = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const x = px + (sx + 0.5) / SS; const y = py + (sy + 0.5) / SS; let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i]; const [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside; } if (inside) hit++; }
      const a = hit / (SS * SS); if (!a) continue; const i = (py * size + px) * 4; const da = data[i + 3] / 255; const oa = a + da * (1 - a);
      data[i] = (r * a + data[i] * da * (1 - a)) / oa; data[i + 1] = (g * a + data[i + 1] * da * (1 - a)) / oa; data[i + 2] = (b * a + data[i + 2] * da * (1 - a)) / oa; data[i + 3] = oa * 255;
    }
  }
  return data;
}
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(body)); return Buffer.concat([len, body, c]); };
function png(size, rgba) { const head = Buffer.alloc(13); head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 6; const raw = Buffer.alloc((size * 4 + 1) * size); for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1); } return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); }

const write = (rel, buf) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, buf); console.log('wrote', rel); };
const art = toPolygons(iconShapes()); const maskable = toPolygons(iconShapes({ maskable: true }));
write('public/favicon.svg', toSvg(iconShapes(), 100, 100, { label: false }));
for (const [rel, size, set] of [['public/icons/icon-192.png', 192, art], ['public/icons/icon-512.png', 512, art], ['public/icons/icon-maskable-512.png', 512, maskable], ['public/apple-touch-icon.png', 180, maskable]]) write(rel, png(size, raster(size, set, size / 100)));
