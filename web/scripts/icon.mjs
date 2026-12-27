// Draws the app icon (a decorated tree at night) as a PNG at build time. Plain node, no dependencies.
import { deflateSync } from "node:zlib";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BAUBLES = [
  [-0.06, -0.06, 0.036, [240, 188, 60]],
  [0.075, 0.03, 0.036, [226, 40, 66]],
  [-0.12, 0.11, 0.04, [70, 140, 235]],
  [0.03, 0.15, 0.04, [250, 240, 225]],
  [0.17, 0.2, 0.042, [240, 188, 60]],
  [-0.2, 0.26, 0.042, [226, 40, 66]],
  [-0.03, 0.27, 0.042, [240, 127, 174]],
];

function inStar(x, y) {
  const a = Math.atan2(x, -y);
  const part = (Math.PI * 2) / 5;
  const k = Math.abs(((((a + part / 2) % part) + part) % part) - part / 2);
  const r = Math.hypot(x, y);
  const [px, py] = [r * Math.cos(k), r * Math.sin(k)];
  const [ox, oy] = [0.105, 0];
  const [ix, iy] = [0.046 * Math.cos(part / 2), 0.046 * Math.sin(part / 2)];
  return (ix - ox) * (py - oy) - (iy - oy) * (px - ox) > 0;
}

function pixel(x, y) {
  if (inStar(x, y + 0.27)) return mix([255, 236, 140], [246, 178, 40], (y + 0.37) / 0.2);
  for (const [bx, by, r, c] of BAUBLES) {
    const d = Math.hypot(x - bx, y - by) / r;
    if (d < 1) return Math.hypot(x - bx + r * 0.35, y - by + r * 0.4) < r * 0.24 ? [255, 255, 255] : mix(c, [40, 4, 20], d * d * 0.35);
  }
  for (const [top, bottom, half] of [[-0.24, -0.01, 0.15], [-0.12, 0.15, 0.22], [0.02, 0.31, 0.29]]) {
    const t = (y - top) / (bottom - top);
    const edge = half * t;
    if (t > 0 && Math.abs(x) < edge && y < bottom - 0.03 * (x / half) ** 2) return mix([52, 168, 98], [12, 92, 60], Math.min(1, t * 0.7 + (x / half) * 0.3 + 0.1));
  }
  if (Math.abs(x) < 0.05 && y > 0.25 && y < 0.375) return [122, 70, 38];
  const glow = Math.max(0, 1 - Math.hypot(x, y + 0.12) / 0.62);
  return mix(mix([92, 18, 44], [52, 8, 30], y + 0.5), [216, 74, 72], glow * glow * 0.75);
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const b of body) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}

export function iconPng(size) {
  const S = 3;
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const sum = [0, 0, 0];
      for (let k = 0; k < S * S; k++) {
        const c = pixel((i + ((k % S) + 0.5) / S) / size - 0.5, (j + (Math.floor(k / S) + 0.5) / S) / size - 0.5);
        for (let q = 0; q < 3; q++) sum[q] += c[q];
      }
      for (let q = 0; q < 3; q++) raw[j * (size * 3 + 1) + 1 + i * 3 + q] = Math.max(0, Math.min(255, Math.round(sum[q] / (S * S))));
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
