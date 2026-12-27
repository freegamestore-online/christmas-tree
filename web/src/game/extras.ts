// @ts-nocheck
// More decorations: little ornaments to hang ('fig') and things to put under the tree ('floor').
// Original artwork, Canvas 2D. Hanging: hook at (0,0), body below. Floor: base centre at (0,0), body above.
import { COLORS, dark, ITEMS, lite, rgba, rng, rr, starPath, TAU } from './art';
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
const grad = (q, s) => { s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const lg = (g, x0, y0, x1, y1, ...s) => grad(g.createLinearGradient(x0, y0, x1, y1), s);
const round = (g, x, y, r, c, k = 0.4) => grad(g.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r * 1.05), [[0, lite(c, Math.min(1, k + 0.2))], [0.35, lite(c, k * 0.4)], [0.7, c], [1, dark(c, 0.38)]]);
const GOLD = [[0, '#8a621b'], [0.35, '#ffe9a3'], [0.6, '#d6a53a'], [1, '#75500f']];
const HB = [-62, -10, 62, 122];
function ring(g) { g.strokeStyle = '#d9b154'; g.lineWidth = 2.6; circ(g, 0, -1, 6); g.stroke(); }
function thread(g, y) { g.strokeStyle = '#e9d29a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, 4); g.lineTo(0, y); g.stroke(); ring(g); }
const eye = (g, x, y, r = 3.4) => { circ(g, x, y, r); g.fillStyle = '#2a1216'; g.fill(); circ(g, x - r * 0.3, y - r * 0.35, r * 0.34); g.fillStyle = '#fff'; g.fill(); };
const cheek = (g, x, y, r = 5) => { circ(g, x, y, r); g.fillStyle = 'rgba(240,96,110,.38)'; g.fill(); };
function ribbon(g, x, y, s, c) {
  const d = dark(c, 0.42), l = lite(c, 0.35); g.save(); g.translate(x, y); g.scale(s, s);
  for (const k of [-1, 1]) {
    g.save(); g.scale(k, 1);
    g.fillStyle = lg(g, 0, 0, 44, 80, [0, d], [0.5, c], [1, d]); g.beginPath(); g.moveTo(3, 6); g.bezierCurveTo(16, 30, 24, 52, 46, 76); g.lineTo(30, 74); g.lineTo(20, 88); g.bezierCurveTo(10, 56, 2, 34, -5, 10); g.fill();
    g.fillStyle = lg(g, 0, -40, 70, 34, [0, l], [0.45, c], [1, d]); g.beginPath(); g.moveTo(4, 0); g.bezierCurveTo(30, -58, 88, -56, 90, -14); g.bezierCurveTo(92, 34, 40, 34, 4, 6); g.fill();
    g.fillStyle = d; g.beginPath(); g.moveTo(12, -1); g.bezierCurveTo(34, -28, 66, -30, 70, -12); g.bezierCurveTo(66, 8, 36, 10, 12, 2); g.fill();
    g.strokeStyle = rgba(l, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(16, -14); g.bezierCurveTo(40, -46, 76, -46, 84, -18); g.stroke(); g.restore();
  }
  rr(g, -14, -15, 28, 32, 11); g.fillStyle = lg(g, -14, -12, 14, 16, [0, l], [0.5, c], [1, d]); g.fill(); g.restore();
}

// ---------- hanging ornaments ----------
function cane(g, c) {
  ring(g); const path = () => { g.beginPath(); g.moveTo(18, 112); g.lineTo(18, 38); g.arc(-4, 38, 22, 0, Math.PI, true); g.lineTo(-26, 50); };
  g.save(); g.lineCap = 'round'; g.lineWidth = 19; path(); g.strokeStyle = dark(c, 0.45); g.stroke(); g.lineWidth = 16; path(); g.strokeStyle = '#fffaf4'; g.stroke();
  // stripes follow the bend: short thick strokes across the path
  g.lineCap = 'butt'; g.strokeStyle = c; const st = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-4.5, -8); g.lineTo(3.5, -8); g.lineTo(6.5, 8); g.lineTo(-1.5, 8); g.closePath(); g.fillStyle = c; g.fill(); g.restore(); };
  for (let y = 106; y > 40; y -= 15) st(18, y, -Math.PI / 2); for (let a = -0.35; a > -3.1; a -= 0.68) st(-4 + Math.cos(a) * 22, 38 + Math.sin(a) * 22, a - Math.PI / 2); st(-26, 46, Math.PI / 2);
  g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(13, 104); g.lineTo(13, 40); g.stroke(); g.restore();
  ribbon(g, 18, 66, 0.3, '#1f9159');
}
function ginger(g, c) {
  thread(g, 16); const b = '#b8692c', body = () => { g.beginPath(); g.moveTo(-12, 50); g.bezierCurveTo(-30, 42, -50, 44, -50, 56); g.bezierCurveTo(-50, 68, -32, 68, -20, 68); g.bezierCurveTo(-24, 84, -38, 98, -28, 108); g.bezierCurveTo(-16, 118, -8, 104, 0, 92); g.bezierCurveTo(8, 104, 16, 118, 28, 108); g.bezierCurveTo(38, 98, 24, 84, 20, 68); g.bezierCurveTo(32, 68, 50, 68, 50, 56); g.bezierCurveTo(50, 44, 30, 42, 12, 50); g.closePath(); };
  const f = lg(g, -30, 10, 30, 115, [0, lite(b, 0.28)], [0.5, b], [1, dark(b, 0.32)]); g.lineJoin = 'round';
  g.fillStyle = f; g.strokeStyle = dark(b, 0.42); g.lineWidth = 3; body(); g.stroke(); circ(g, 0, 33, 25); g.stroke(); body(); g.fill(); circ(g, 0, 33, 25); g.fill();
  g.strokeStyle = '#fff6ea'; g.lineWidth = 3; g.lineCap = 'round'; const zig = (x0, y0, x1, y1) => { g.beginPath(); for (let i = 0; i <= 5; i++) { const t = i / 5, k = i % 2 ? 2.6 : -2.6, a = Math.atan2(y1 - y0, x1 - x0); g[i ? 'lineTo' : 'moveTo'](x0 + (x1 - x0) * t - Math.sin(a) * k, y0 + (y1 - y0) * t + Math.cos(a) * k); } g.stroke(); };
  zig(-41, 49, -40, 64); zig(41, 49, 40, 64); zig(-32, 96, -18, 104); zig(32, 96, 18, 104);
  eye(g, -9, 30); eye(g, 9, 30); cheek(g, -15, 39, 4.5); cheek(g, 15, 39, 4.5); g.beginPath(); g.arc(0, 35, 8.5, 0.4, Math.PI - 0.4); g.stroke();
  for (const y of [66, 79]) { circ(g, 0, y, 4.4); g.fillStyle = round(g, 0, y, 4.4, c); g.fill(); } ribbon(g, 0, 55, 0.2, c);
}
function bell(g, c) {
  ring(g); g.fillStyle = round(g, 0, 101, 11, '#d6a53a', 0.7); circ(g, 0, 101, 11); g.fill();
  g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(30, 18, 32, 46, 35, 68); g.bezierCurveTo(37, 82, 46, 86, 48, 95); g.quadraticCurveTo(0, 108, -48, 95); g.bezierCurveTo(-46, 86, -37, 82, -35, 68); g.bezierCurveTo(-32, 46, -30, 18, 0, 18); g.closePath();
  g.fillStyle = lg(g, -46, 0, 48, 0, [0, '#8f5f14'], [0.2, '#eebc48'], [0.36, '#fff3c2'], [0.55, '#e4ac36'], [0.85, '#a26d18'], [1, '#c48f2c']); g.fill();
  g.strokeStyle = 'rgba(110,66,8,.55)'; g.lineWidth = 2.4; for (const [y, w] of [[72, 36], [79, 38]]) { g.beginPath(); g.ellipse(0, y, w, 7, 0, 0.1, Math.PI - 0.1); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -15, 46, 4.5, 17, 0.14); g.fill(); ribbon(g, 0, 20, 0.44, c);
}
function sock(g, c) {
  g.save(); g.translate(-4, 0); g.strokeStyle = '#e9d29a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(4, 5); g.lineTo(18, 18); g.stroke(); g.restore(); ring(g);
  g.beginPath(); g.moveTo(-20, 34); g.lineTo(22, 34); g.lineTo(24, 74); g.bezierCurveTo(28, 100, 8, 114, -14, 114); g.bezierCurveTo(-40, 116, -54, 108, -50, 94); g.bezierCurveTo(-46, 82, -22, 86, -20, 66); g.closePath();
  g.save(); g.fillStyle = lg(g, -40, 40, 30, 100, [0, lite(c, 0.25)], [0.45, c], [1, dark(c, 0.42)]); g.fill(); g.clip();
  g.fillStyle = 'rgba(255,255,255,.93)'; ell(g, -48, 102, 20, 20); g.fill(); ell(g, 28, 98, 17, 21, 0.4); g.fill(); g.save(); g.translate(1, 62); g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -12); g.moveTo(0, -7); g.lineTo(4, -11); g.moveTo(0, -7); g.lineTo(-4, -11); g.stroke(); } g.restore();
  g.fillStyle = lg(g, -20, 0, 26, 0, [0, 'rgba(255,255,255,.2)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(30,0,20,.28)']); g.fillRect(-60, 30, 100, 90); g.restore();
  g.fillStyle = '#d9e2ee'; rr(g, -28, 18, 58, 24, 11); g.fill(); const R = rng(4); for (let i = 0; i < 34; i++) { circ(g, -23 + R() * 48, 22 + R() * 14, 4 + R() * 3); g.fillStyle = R() < 0.4 ? '#e8eef6' : '#ffffff'; g.fill(); }
}
function icicle(g, c) {
  ring(g); const p = () => { g.beginPath(); g.moveTo(-13, 14); g.bezierCurveTo(-15, 30, -7, 36, -10, 52); g.bezierCurveTo(-12, 66, -4, 78, 0, 120); g.bezierCurveTo(4, 80, 13, 66, 10, 50); g.bezierCurveTo(7, 36, 15, 30, 13, 14); g.quadraticCurveTo(0, 6, -13, 14); g.closePath(); };
  p(); g.fillStyle = lg(g, -13, 0, 13, 0, [0, '#8fb9e2'], [0.3, '#ffffff'], [0.55, '#c4e0f7'], [1, '#6c9bd0']); g.fill(); g.save(); p(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (let y = 8; y < 116; y += 13) { g.beginPath(); g.moveTo(-15, y + 8); g.quadraticCurveTo(0, y + 12, 15, y - 2); g.stroke(); } g.restore();
  rr(g, -13, 6, 26, 12, 5); g.fillStyle = lg(g, -13, 0, 13, 0, ...GOLD); g.fill(); starPath(g, 0, 13, 13, 6); g.fillStyle = lite(c, 0.1); g.fill(); g.strokeStyle = '#ffe9a3'; g.lineWidth = 1.6; g.stroke();
}
function snowman(g, c) {
  thread(g, 10); g.fillStyle = round(g, 0, 88, 28, '#e3ecf7', 0.9); circ(g, 0, 88, 28); g.fill(); g.fillStyle = round(g, 0, 46, 21, '#e8f0f9', 0.9); circ(g, 0, 46, 21); g.fill();
  g.fillStyle = lg(g, -18, 0, 18, 0, [0, lite(c, 0.25)], [0.5, c], [1, dark(c, 0.4)]); rr(g, -14, 6, 28, 22, 5); g.fill(); rr(g, -24, 24, 48, 8, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-14, 19, 28, 4.5);
  eye(g, -7.5, 43, 2.8); eye(g, 7.5, 43, 2.8); cheek(g, -13, 51, 4); cheek(g, 13, 51, 4); g.fillStyle = '#f2872b'; g.beginPath(); g.moveTo(-2, 46); g.lineTo(17, 51); g.lineTo(-2, 53); g.closePath(); g.fill();
  g.fillStyle = dark(c, 0.12); g.beginPath(); g.moveTo(6, 64); g.lineTo(20, 64); g.lineTo(24, 92); g.lineTo(11, 94); g.closePath(); g.fill(); g.fillStyle = c; rr(g, -21, 60, 42, 11, 5.5); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(11, 85); g.lineTo(23, 84); g.stroke();
  for (const y of [82, 94, 105]) { circ(g, -5, y, 2.7); g.fillStyle = '#4a3340'; g.fill(); }
}
function heart(g, c) {
  ring(g); const p = (k) => { g.beginPath(); g.moveTo(0, 60 + 46 * k); g.bezierCurveTo(-60 * k, 60 + 8 * k, -46 * k, 60 - 46 * k, -21 * k, 60 - 42 * k); g.bezierCurveTo(-8 * k, 60 - 40 * k, -2 * k, 60 - 32 * k, 0, 60 - 24 * k); g.bezierCurveTo(2 * k, 60 - 32 * k, 8 * k, 60 - 40 * k, 21 * k, 60 - 42 * k); g.bezierCurveTo(46 * k, 60 - 46 * k, 60 * k, 60 + 8 * k, 0, 60 + 46 * k); g.closePath(); };
  g.strokeStyle = '#e9d29a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 5); g.lineTo(0, 38); g.stroke(); p(1.06); g.fillStyle = lg(g, -46, 20, 46, 100, ...GOLD); g.fill(); p(0.96); g.fillStyle = grad(g.createRadialGradient(-18, 38, 3, 0, 58, 54), [[0, lite(c, 0.7)], [0.3, lite(c, 0.22)], [0.65, c], [1, dark(c, 0.48)]]); g.fill();
  g.setLineDash([5, 5]); g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = 2.2; p(0.76); g.stroke(); g.setLineDash([]);
}
function robin(g, c) {
  thread(g, 24); const b = '#8a5a3c'; g.fillStyle = dark(b, 0.3); g.beginPath(); g.moveTo(24, 78); g.lineTo(58, 94); g.lineTo(52, 104); g.lineTo(18, 94); g.closePath(); g.fill();
  g.fillStyle = round(g, -2, 64, 37, b, 0.35); ell(g, 0, 66, 38, 36, 0.2); g.fill(); g.save(); ell(g, 0, 66, 38, 36, 0.2); g.clip(); g.fillStyle = round(g, -16, 66, 32, c, 0.4); ell(g, -20, 68, 27, 28, 0.2); g.fill(); g.fillStyle = '#fbf0e2'; ell(g, -6, 104, 30, 18); g.fill(); g.restore();
  g.fillStyle = dark(b, 0.22); g.beginPath(); g.moveTo(4, 58); g.bezierCurveTo(26, 50, 42, 66, 40, 86); g.bezierCurveTo(22, 90, 6, 80, 4, 58); g.fill(); g.strokeStyle = rgba(lite(b, 0.5), 0.7); g.lineWidth = 2; for (const k of [0, 8]) { g.beginPath(); g.moveTo(14, 66 + k); g.quadraticCurveTo(26, 68 + k, 34, 78 + k * 0.7); g.stroke(); }
  g.fillStyle = '#f0a830'; g.beginPath(); g.moveTo(-34, 50); g.lineTo(-50, 56); g.lineTo(-34, 60); g.closePath(); g.fill(); eye(g, -20, 49, 4.4);
  g.save(); g.translate(-3, 30); g.rotate(-0.12); g.fillStyle = '#1f9159'; g.beginPath(); g.moveTo(-20, 4); g.quadraticCurveTo(-8, -20, 22, -13); g.quadraticCurveTo(14, -4, 18, 6); g.closePath(); g.fill(); g.fillStyle = '#fff'; rr(g, -24, 1, 46, 9, 4.5); g.fill(); circ(g, 23, -12, 6); g.fill(); g.restore();
}

// ---------- under the tree ----------
const FB = [-105, -185, 105, 14];
function box(g, x, y, w, h, d, c, rib, pat) {
  // front, side and lid, light from the upper left
  g.fillStyle = lg(g, x, y - h, x + w, y, [0, lite(c, 0.16)], [0.6, c], [1, dark(c, 0.24)]); g.fillRect(x, y - h, w, h); g.save(); g.beginPath(); g.rect(x, y - h, w, h); g.clip(); pat && pat(g, x, y - h, w, h); g.restore();
  const side = () => { g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + d, y - d * 0.62); g.lineTo(x + w + d, y - h - d * 0.62); g.lineTo(x + w, y - h); g.closePath(); }; side(); g.fillStyle = lg(g, x + w, 0, x + w + d, 0, [0, dark(c, 0.3)], [1, dark(c, 0.46)]); g.fill();
  const top = (u0, u1) => { g.beginPath(); g.moveTo(x + w * u0, y - h); g.lineTo(x + w * u0 + d, y - h - d * 0.62); g.lineTo(x + w * u1 + d, y - h - d * 0.62); g.lineTo(x + w * u1, y - h); g.closePath(); }; top(0, 1); g.fillStyle = lg(g, x, y - h, x + w, y - h - d, [0, lite(c, 0.34)], [1, lite(c, 0.14)]); g.fill();
  const r = 0.085; g.fillStyle = lg(g, x + w * (0.5 - r), 0, x + w * (0.5 + r), 0, [0, dark(rib, 0.12)], [0.4, lite(rib, 0.4)], [1, dark(rib, 0.2)]); g.fillRect(x + w * (0.5 - r), y - h, w * r * 2, h); top(0.5 - r, 0.5 + r); g.fillStyle = lite(rib, 0.22); g.fill();
  g.beginPath(); g.moveTo(x + d * 0.42, y - h - d * 0.26); g.lineTo(x + w + d * 0.42, y - h - d * 0.26); g.lineTo(x + w + d * 0.62, y - h - d * 0.385); g.lineTo(x + d * 0.62, y - h - d * 0.385); g.closePath(); g.fillStyle = lite(rib, 0.1); g.fill(); g.beginPath(); g.moveTo(x + w + d * 0.42, y - d * 0.26); g.lineTo(x + w + d * 0.62, y - d * 0.385); g.lineTo(x + w + d * 0.62, y - h - d * 0.385); g.lineTo(x + w + d * 0.42, y - h - d * 0.26); g.closePath(); g.fillStyle = dark(rib, 0.3); g.fill();
}
const dots = (g, x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.62)'; for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) { circ(g, x + 6 + i * 22 + (j % 2) * 11, y + 8 + j * 17, 3.4); g.fill(); } };
const bars = (g, x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(x + i * 20, y + h); g.lineTo(x + i * 20 + h, y); g.lineTo(x + i * 20 + h + 8, y); g.lineTo(x + i * 20 + 8, y + h); g.fill(); } };
const stars = (g, x, y, w, h) => { const R = rng(12); g.fillStyle = 'rgba(255,240,190,.85)'; for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { starPath(g, x + 8 + i * 22 + (j % 2) * 11, y + 14 + j * 24, 6, 2.6, 5, R() * 3); g.fill(); } };
const ribbonFor = (c) => (c === COLORS[1] || c === COLORS[7] || c === COLORS[2] ? '#cf1531' : '#f2c14e');
function gift(g, c) { const r = ribbonFor(c); box(g, -82, 0, 126, 88, 36, c, r, dots); ribbon(g, -1, -106, 0.62, r); }
function tall(g, c) { const r = c === COLORS[7] ? '#138a55' : '#f6f1e6'; box(g, -50, 0, 76, 128, 26, c, r, stars); ribbon(g, 1, -142, 0.46, r); }
function pile(g, c) { const i = Math.max(0, COLORS.indexOf(c)), c2 = COLORS[(i + 3) % 9], c3 = COLORS[(i + 1) % 9]; box(g, -88, 0, 138, 62, 34, c, ribbonFor(c), bars); box(g, -58, -68, 92, 48, 26, c2, ribbonFor(c2), dots); ribbon(g, 2, -130, 0.44, ribbonFor(c2)); box(g, 44, 6, 44, 40, 16, c3, ribbonFor(c3)); ribbon(g, 72, -42, 0.26, ribbonFor(c3)); }
function bear(g, c) {
  const b = '#b67a45', l = '#ecca9c', part = (x, y, a, d, r = 0) => { ell(g, x, y, a, d, r); g.fillStyle = grad(g.createRadialGradient(x - a * 0.3, y - d * 0.4, 2, x, y, Math.max(a, d) * 1.08), [[0, lite(b, 0.34)], [0.55, b], [1, dark(b, 0.36)]]); g.fill(); };
  part(-35, -156, 17, 17); part(35, -156, 17, 17); g.fillStyle = l; circ(g, -35, -155, 9); g.fill(); circ(g, 35, -155, 9); g.fill();
  part(0, -52, 49, 52); g.fillStyle = l; ell(g, 0, -46, 30, 34); g.fill(); part(-50, -66, 15, 32, 0.5); part(50, -66, 15, 32, -0.5); part(-40, -20, 27, 23); part(40, -20, 27, 23); g.fillStyle = l; for (const k of [-1, 1]) { ell(g, k * 42, -17, 15, 13); g.fill(); }
  g.fillStyle = dark(l, 0.3); for (const k of [-1, 1]) { ell(g, k * 42, -13, 7, 5); g.fill(); for (const q of [-8, 0, 8]) { circ(g, k * 42 + q, -23 - (q ? 0 : 2), 2.6); g.fill(); } }
  part(0, -122, 47, 42); g.fillStyle = l; ell(g, 0, -108, 23, 18); g.fill(); eye(g, -18, -126, 5.4); eye(g, 18, -126, 5.4); cheek(g, -31, -112, 7); cheek(g, 31, -112, 7);
  g.fillStyle = '#3d1c17'; ell(g, 0, -117, 8, 5.6); g.fill(); g.strokeStyle = '#3d1c17'; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -112); g.lineTo(0, -106); g.moveTo(-9, -104); g.quadraticCurveTo(-4, -99, 0, -105); g.quadraticCurveTo(4, -99, 9, -104); g.stroke(); ribbon(g, 0, -80, 0.36, c);
}
function train(g, c) {
  const wheel = (x, r) => { circ(g, x, -r, r); g.fillStyle = '#5b2a16'; g.fill(); circ(g, x, -r, r * 0.74); g.fillStyle = round(g, x, -r, r * 0.74, '#e6a92e', 0.5); g.fill(); g.strokeStyle = '#8a5a14'; g.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const a = i * TAU / 6 + 0.3; g.beginPath(); g.moveTo(x - Math.cos(a) * r * 0.7, -r - Math.sin(a) * r * 0.7); g.lineTo(x + Math.cos(a) * r * 0.7, -r + Math.sin(a) * r * 0.7); g.stroke(); } circ(g, x, -r, r * 0.2); g.fillStyle = '#fff1bf'; g.fill(); };
  const green = c === COLORS[3] ? '#cf1531' : '#138a55'; g.fillStyle = '#4a1f12'; rr(g, -88, -36, 168, 15, 5); g.fill();
  g.fillStyle = lg(g, 0, -92, 0, -32, [0, lite(c, 0.32)], [0.3, lite(c, 0.12)], [0.6, c], [1, dark(c, 0.4)]); rr(g, -30, -88, 104, 56, 16); g.fill(); g.fillStyle = lg(g, 0, -92, 0, -32, ...GOLD); for (const x of [-4, 32]) g.fillRect(x, -88, 7, 56);
  g.fillStyle = lg(g, 40, 0, 66, 0, [0, lite(green, 0.2)], [1, dark(green, 0.35)]); g.beginPath(); g.moveTo(44, -86); g.lineTo(40, -124); g.lineTo(68, -124); g.lineTo(64, -86); g.fill(); g.fillStyle = lg(g, 36, 0, 72, 0, ...GOLD); rr(g, 35, -131, 38, 11, 5); g.fill(); g.beginPath(); g.arc(14, -87, 13, Math.PI, 0); g.fill();
  g.fillStyle = lg(g, -86, 0, -24, 0, [0, lite(green, 0.16)], [0.5, green], [1, dark(green, 0.3)]); g.fillRect(-84, -126, 58, 94); rr(g, -74, -114, 38, 36, 8); g.fillStyle = '#ffe6a0'; g.fill(); g.strokeStyle = '#d6a53a'; g.lineWidth = 3.4; g.stroke(); g.fillStyle = lg(g, 0, -144, 0, -122, [0, lite(c, 0.25)], [1, dark(c, 0.25)]); rr(g, -94, -142, 78, 18, 8); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-94, -136); g.quadraticCurveTo(-92, -150, -78, -148); g.quadraticCurveTo(-56, -156, -34, -148); g.quadraticCurveTo(-16, -150, -16, -136); g.quadraticCurveTo(-24, -130, -32, -136); g.quadraticCurveTo(-42, -128, -54, -136); g.quadraticCurveTo(-66, -128, -76, -136); g.quadraticCurveTo(-86, -130, -94, -136); g.fill();
  circ(g, 76, -62, 9); g.fillStyle = '#fff3c4'; g.fill(); g.strokeStyle = '#d6a53a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#d6a53a'; g.beginPath(); g.moveTo(74, -26); g.lineTo(98, -4); g.lineTo(70, -4); g.fill(); wheel(-58, 22); wheel(4, 16); wheel(46, 16);
  g.fillStyle = 'rgba(255,255,255,.5)'; rr(g, -22, -82, 88, 6, 3); g.fill();
}
function lantern(g, c) {
  g.strokeStyle = dark(c, 0.3); g.lineWidth = 5; g.beginPath(); g.arc(0, -158, 17, Math.PI, 0); g.stroke(); const m = (y0, y1) => lg(g, -48, y0, 48, y1, [0, lite(c, 0.4)], [0.4, c], [1, dark(c, 0.45)]);
  g.fillStyle = grad(g.createRadialGradient(0, -58, 4, 0, -66, 66), [[0, '#fff6cf'], [0.35, '#ffcf6a'], [1, '#c66a1e']]); g.fillRect(-37, -118, 74, 104); g.fillStyle = '#fffaf0'; rr(g, -13, -56, 26, 40, 4); g.fill(); g.fillStyle = lg(g, 0, -88, 0, -56, [0, '#ffb02e'], [0.6, '#fff3b0'], [1, '#ff9a2e']); g.beginPath(); g.moveTo(0, -92); g.bezierCurveTo(13, -74, 10, -60, 0, -58); g.bezierCurveTo(-10, -60, -13, -74, 0, -92); g.fill();
  g.fillStyle = m(-120, 0); g.fillRect(-42, -120, 9, 110); g.fillRect(33, -120, 9, 110); rr(g, -50, -15, 100, 15, 4); g.fill(); g.beginPath(); g.moveTo(-52, -116); g.lineTo(-20, -150); g.lineTo(20, -150); g.lineTo(52, -116); g.closePath(); g.fill(); rr(g, -14, -164, 28, 16, 5); g.fill();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-30, -112); g.lineTo(-16, -112); g.lineTo(-28, -30); g.lineTo(-32, -30); g.fill(); const R = rng(8); for (let i = 0; i < 6; i++) { g.save(); g.translate(-28 + i * 11, -118 + Math.abs(i - 2.5) * 2); g.rotate(R() * 2 - 1 + (i < 3 ? 2.6 : 0.5)); g.fillStyle = i % 2 ? '#1c7a4b' : '#2a9a61'; ell(g, 10, 0, 14, 6); g.fill(); g.restore(); } for (const [x, y] of [[-5, -114], [5, -113], [0, -122]]) { circ(g, x, y, 5.4); g.fillStyle = round(g, x, y, 5.4, '#d3203a'); g.fill(); }
}
function deer(g, c) {
  const b = '#c08a55', d = dark(b, 0.42), f = lg(g, -40, -140, 40, 0, [0, lite(b, 0.32)], [0.5, b], [1, dark(b, 0.28)]); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#7a4a26'; g.lineWidth = 6; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(34 + k * 9, -134); g.quadraticCurveTo(34 + k * 12, -152, 34 + k * 30, -164); g.moveTo(34 + k * 14, -150); g.lineTo(34 + k * 12, -170); g.moveTo(34 + k * 22, -158); g.lineTo(34 + k * 36, -154); g.stroke(); }
  g.strokeStyle = d; g.lineWidth = 13; for (const x of [-34, 24]) { g.beginPath(); g.moveTo(x, -46); g.lineTo(x, -8); g.stroke(); } g.strokeStyle = b; for (const x of [-48, 10]) { g.beginPath(); g.moveTo(x, -46); g.lineTo(x, -8); g.stroke(); } g.strokeStyle = '#4a2716'; for (const x of [-48, -34, 10, 24]) { g.beginPath(); g.moveTo(x, -8); g.lineTo(x, -6); g.stroke(); }
  g.fillStyle = f; ell(g, -14, -64, 50, 30); g.fill(); g.beginPath(); g.moveTo(4, -70); g.lineTo(16, -122); g.lineTo(48, -112); g.lineTo(34, -54); g.closePath(); g.fill(); g.fillStyle = '#fff4e2'; ell(g, -64, -78, 10, 8, -0.6); g.fill(); for (const [x, y] of [[-36, -76], [-22, -82], [-8, -76], [-28, -66]]) { circ(g, x, y, 3.6); g.fill(); }
  g.fillStyle = f; ell(g, 8, -128, 15, 8, 0.35); g.fill(); ell(g, 60, -130, 14, 7.5, -0.5); g.fill(); ell(g, 38, -118, 24, 22); g.fill(); ell(g, 54, -108, 18, 13, 0.15); g.fill(); circ(g, 69, -112, 7.5); g.fillStyle = round(g, 69, -112, 7.5, '#5a2c1b', 0.5); g.fill(); eye(g, 42, -123, 4.8); cheek(g, 40, -108, 6);
  g.strokeStyle = c; g.lineWidth = 13; g.beginPath(); g.moveTo(8, -86); g.quadraticCurveTo(24, -74, 42, -80); g.stroke(); g.lineWidth = 11; g.beginPath(); g.moveTo(16, -80); g.lineTo(10, -48); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(5, -58); g.lineTo(16, -56); g.stroke(); circ(g, 28, -72, 6.5); g.fillStyle = round(g, 28, -72, 6.5, '#e6a92e', 0.6); g.fill();
}

const add = (cat, k, zh, en, draw, b) => { ITEMS[k] = { cat, name: [zh, en], col: 1, box: b || (cat === 'fig' ? HB : FB), draw: (g, c) => { g.save(); draw(g, c); g.restore(); } }; };
add('fig', 'cane', '拐杖糖', 'Candy cane', cane);
add('fig', 'ginger', '姜饼人', 'Gingerbread', ginger);
add('fig', 'bell', '铃铛', 'Bell', bell);
add('fig', 'snowman', '雪人', 'Snowman', snowman);
add('fig', 'sock', '圣诞袜', 'Stocking', sock);
add('fig', 'robin', '小鸟', 'Robin', robin);
add('fig', 'heart', '爱心', 'Heart', heart);
add('fig', 'icicle', '冰柱', 'Icicle', icicle);
add('floor', 'gift', '礼物盒', 'Gift', gift);
add('floor', 'pile', '礼物堆', 'Gift pile', pile);
add('floor', 'tall', '高礼物', 'Tall gift', tall);
add('floor', 'bear', '小熊', 'Teddy', bear);
add('floor', 'train', '小火车', 'Train', train);
add('floor', 'deer', '小鹿', 'Deer', deer);
add('floor', 'lantern', '灯笼', 'Lantern', lantern);
