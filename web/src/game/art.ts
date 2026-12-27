// @ts-nocheck
// All artwork is original and drawn with Canvas 2D. World units: the tree is 1000 tall, tip at (0,0).
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const rgba = (h, a) => { const c = hx(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
export const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
export const lite = (c, t) => mix(c, '#ffffff', t);
export const dark = (c, t) => mix(c, '#12060f', t);

export function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
const lg = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const rg = (g, x0, y0, r0, x1, y1, r1, ...s) => { const q = g.createRadialGradient(x0, y0, r0, x1, y1, r1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };

// ---------- tree ----------
export const halfWidth = (y) => y < 0 || y > 985 ? 0 : 14 + 0.352 * y;
export const inTree = (x, y, m = 0) => y > 20 && y < 975 && Math.abs(x) < halfWidth(y) - m;

export const TREES = {
  green: { d: '#06231a', m: '#17573a', l: '#5da566', snow: 0 },
  snowy: { d: '#0b2a2b', m: '#2a6457', l: '#8fc0a4', snow: 1 },
  pink: { d: '#6b2142', m: '#d9789d', l: '#ffd3df', snow: 0 },
  white: { d: '#6c86a3', m: '#c3d5e6', l: '#ffffff', snow: 0 },
};

function needles(g, x0, y0, x1, y1, bend, len, R, pal, lum, snow) {
  // one twig: a curved stem with needles both sides, drawn in three tones
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bend, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(5, L / 3.6 | 0);
  const tones = [mix(pal.d, pal.m, clamp(lum * 1.1, 0, 1)), mix(pal.m, pal.l, clamp(lum * 0.62 - 0.1, 0, 1)), mix(pal.m, pal.l, clamp(lum * 1.05, 0, 1))];
  const paths = [[], [], []], sn = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, u = 1 - s;
    const x = u * u * x0 + 2 * u * s * mx + s * s * x1, y = u * u * y0 + 2 * u * s * my + s * s * y1;
    const tx = 2 * u * (mx - x0) + 2 * s * (x1 - mx), ty = 2 * u * (my - y0) + 2 * s * (y1 - my), a = Math.atan2(ty, tx);
    for (const sd of [-1, 1]) {
      const an = a + sd * (0.95 - 0.5 * s + (R() - 0.5) * 0.35), l = len * (0.75 + R() * 0.45) * (1 - 0.35 * s);
      const ex = x + Math.cos(an) * l, ey = y + Math.sin(an) * l + 1.5, up = Math.sin(an) < 0;
      const k = up ? (R() < 0.62 ? 2 : 1) : (R() < 0.6 ? 0 : 1);
      paths[k].push(x, y, ex, ey);
      if (snow && up && R() < 0.75) sn.push(lerp(x, ex, 0.35), lerp(y, ey, 0.35) - 1, ex, ey - 1);
    }
  }
  g.lineCap = 'round';
  g.strokeStyle = mix(pal.d, '#4a2f1c', 0.35); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
  for (let k = 0; k < 3; k++) { const p = paths[k]; g.strokeStyle = tones[k]; g.lineWidth = k === 2 ? 1.7 : 2.1; g.beginPath(); for (let i = 0; i < p.length; i += 4) { g.moveTo(p[i], p[i + 1]); g.lineTo(p[i + 2], p[i + 3]); } g.stroke(); }
  if (sn.length) { g.strokeStyle = 'rgba(244,250,255,.93)'; g.lineWidth = 3.1; g.beginPath(); for (let i = 0; i < sn.length; i += 4) { g.moveTo(sn[i], sn[i + 1]); g.lineTo(sn[i + 2], sn[i + 3]); } g.stroke(); }
}

export function drawTree(g, style) {
  const pal = TREES[style] || TREES.green, R = rng(77);
  g.fillStyle = mix(pal.d, '#4a2f1c', 0.5); g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(9, 260); g.lineTo(-9, 260); g.fill();
  // dense dark heart
  g.fillStyle = lg(g, 0, 0, 0, 1000, [0, pal.d], [1, dark(pal.d, 0.25)]);
  g.beginPath(); g.moveTo(0, 30); const hw = (y) => halfWidth(y) * clamp(0.2 + y / 420, 0.2, 0.8) * (1 + 0.08 * Math.sin(y * 0.09)); for (let y = 30; y <= 950; y += 23) g.lineTo(hw(y), y); for (let y = 950; y >= 30; y -= 23) g.lineTo(-hw(y), y); g.fill();
  const T = 21;
  for (let t = T; t >= 0; t--) {
    const f = t / T, tip = 34 + Math.pow(f, 0.86) * 900, L0 = halfWidth(tip) * 1.0, n = Math.round(lerp(6, 19, f));
    const bs = [];
    for (let i = 0; i < n; i++) { const th = (i + R() * 0.7) / n * TAU; bs.push([Math.cos(th), Math.sin(th), 0.88 + R() * 0.2]); }
    bs.sort((a, b) => a[1] - b[1]);
    for (const [cx, z, k] of bs) {
      const L = L0 * k, x1 = cx * L, y1 = tip + z * L * 0.17 + (R() - 0.5) * 12, x0 = cx * L * 0.12, y0 = tip - L * 0.2 - 14;
      const side = 1 - (cx + 1) * 0.16, lum = clamp((0.42 + 0.36 * (z + 1) / 2 + 0.16 * (1 - f)) * side, 0.1, 1);
      const len = lerp(17, 27, f), bend = L * 0.1;
      const tw = 2 + Math.round(L / 62);
      for (let j = 1; j <= tw; j++) {
        const s = 0.22 + 0.62 * j / tw, px = lerp(x0, x1, s), py = lerp(y0, y1, s) + bend * 2 * s * (1 - s);
        for (const sd of [-1, 1]) {
          const a = Math.atan2(y1 - y0, x1 - x0) + sd * (0.55 + R() * 0.25), l = L * 0.34 * (1.15 - s * 0.6) + 10;
          needles(g, px, py, px + Math.cos(a) * l, py + Math.sin(a) * l * 0.75 + 5, 3, len * 0.8, R, pal, lum * (0.62 + 0.4 * s), pal.snow);
        }
      }
      needles(g, x0, y0, x1, y1, bend, len, R, pal, lum, pal.snow);
    }
  }
  needles(g, 0, 70, 0, -8, 0, 15, R, pal, 0.8, pal.snow);
}
export function drawSprig(g, style, seed) { const p = TREES[style] || TREES.green, R = rng(seed); needles(g, -17, -3, 17, -1 + R() * 4, -4, 13, R, p, 0.62, p.snow); }

export function drawPot(g) {
  // trunk
  g.fillStyle = lg(g, -26, 0, 26, 0, [0, '#3d2415'], [0.4, '#7a4d2c'], [1, '#2a170d']); g.fillRect(-22, 930, 44, 90);
  // wooden bucket
  const top = 992, bot = 1104;
  g.save(); g.beginPath(); g.moveTo(-104, top); g.lineTo(-84, bot); g.quadraticCurveTo(0, bot + 20, 84, bot); g.lineTo(104, top); g.closePath();
  g.fillStyle = lg(g, -104, 0, 104, 0, [0, '#6d3f20'], [0.3, '#c98a50'], [0.62, '#a86a37'], [1, '#4d2a14']); g.fill(); g.clip();
  g.strokeStyle = 'rgba(50,24,10,.5)'; g.lineWidth = 2; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 24, top); g.lineTo(i * 19.5, bot + 20); g.stroke(); }
  g.fillStyle = lg(g, -104, 0, 104, 0, [0, '#8e1224'], [0.35, '#e23a4b'], [0.7, '#b41c32'], [1, '#650b1b']); g.beginPath(); g.moveTo(-110, 1026); g.quadraticCurveTo(0, 1046, 110, 1026); g.lineTo(110, 1056); g.quadraticCurveTo(0, 1078, -110, 1056); g.fill();
  g.restore();
  ell(g, 0, top, 104, 15); g.fillStyle = '#3a2012'; g.fill(); g.strokeStyle = '#d39a5f'; g.lineWidth = 5; g.stroke();
  bow(g, 0, 1050, 0.52, '#d92b40');
}

// ---------- shared shapes ----------
function bow(g, x, y, s, c) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const d = dark(c, 0.45), l = lite(c, 0.32);
  for (const k of [-1, 1]) {
    g.save(); g.scale(k, 1);
    g.fillStyle = lg(g, 0, 0, 50, 90, [0, d], [0.5, c], [1, d]); g.beginPath(); g.moveTo(4, 6); g.bezierCurveTo(18, 34, 26, 62, 52, 92); g.lineTo(34, 88); g.lineTo(22, 104); g.bezierCurveTo(12, 66, 2, 40, -6, 10); g.fill();
    g.fillStyle = lg(g, 0, -40, 70, 34, [0, l], [0.45, c], [1, d]); g.beginPath(); g.moveTo(4, 0); g.bezierCurveTo(30, -58, 88, -56, 90, -14); g.bezierCurveTo(92, 34, 40, 34, 4, 6); g.fill();
    g.fillStyle = d; g.beginPath(); g.moveTo(12, -1); g.bezierCurveTo(34, -28, 66, -30, 70, -12); g.bezierCurveTo(66, 8, 36, 10, 12, 2); g.fill();
    g.strokeStyle = rgba(l, 0.7); g.lineWidth = 2.5; g.beginPath(); g.moveTo(16, -14); g.bezierCurveTo(40, -46, 76, -46, 84, -18); g.stroke();
    g.restore();
  }
  rr(g, -14, -15, 28, 32, 11); g.fillStyle = lg(g, -14, -12, 14, 16, [0, l], [0.5, c], [1, d]); g.fill();
  g.restore();
}
function cap(g, y = 0) {
  g.strokeStyle = '#caa24a'; g.lineWidth = 2.6; circ(g, 0, y - 1, 6); g.stroke();
  rr(g, -9, y + 4, 18, 12, 3); g.fillStyle = lg(g, -9, 0, 9, 0, [0, '#8a621b'], [0.35, '#ffe9a3'], [0.6, '#d6a53a'], [1, '#75500f']); g.fill();
}
function gloss(g, x, y, r, a = 1) {
  // soft window reflection plus a crisp highlight
  g.save(); g.translate(x, y);
  g.fillStyle = `rgba(255,255,255,${0.72 * a})`; g.beginPath(); g.moveTo(-r * 0.62, -r * 0.18); g.quadraticCurveTo(-r * 0.6, -r * 0.55, -r * 0.24, -r * 0.7); g.quadraticCurveTo(-r * 0.2, -r * 0.45, -r * 0.3, -r * 0.24); g.quadraticCurveTo(-r * 0.46, -r * 0.2, -r * 0.62, -r * 0.18); g.fill();
  g.strokeStyle = `rgba(255,255,255,${0.32 * a})`; g.lineWidth = r * 0.07; g.beginPath(); g.arc(0, 0, r * 0.84, 0.25, 1.25); g.stroke();
  g.restore();
}
function ballFill(g, x, y, r, c, metal = 0) {
  return rg(g, x - r * 0.35, y - r * 0.42, r * 0.04, x, y, r * 1.02, [0, lite(c, 0.66 + metal * 0.2)], [0.22, lite(c, 0.24 + metal * 0.2)], [0.55, c], [0.84, dark(c, 0.5)], [0.94, dark(c, 0.62)], [1, dark(c, 0.36)]);
}
function flake(g, r, w, c) {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); for (const [p, l] of [[0.45, 0.25], [0.72, 0.2]]) { g.moveTo(0, -r * p); g.lineTo(r * l, -r * (p + l * 0.8)); g.moveTo(0, -r * p); g.lineTo(-r * l, -r * (p + l * 0.8)); } g.stroke(); g.restore(); }
}
export function starPath(g, x, y, R, r, n = 5, a = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r : R, t = a + i * Math.PI / n; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + Math.sin(t) * q); } g.closePath(); }
function facetStar(g, x, y, R, r, n, c) {
  for (let i = 0; i < n * 2; i++) {
    const a0 = -Math.PI / 2 + i * Math.PI / n, a1 = a0 + Math.PI / n, q0 = i % 2 ? r : R, q1 = i % 2 ? R : r, m = (a0 + a1) / 2;
    const l = Math.cos(m + 2.2 + (i % 2 ? 0.9 : -0.9)); g.fillStyle = l > 0 ? lite(c, l * 0.62) : dark(c, -l * 0.42);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a0) * q0, y + Math.sin(a0) * q0); g.lineTo(x + Math.cos(a1) * q1, y + Math.sin(a1) * q1); g.closePath(); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 0.8; g.stroke();
  }
}

// ---------- decorations ----------
// hanging: hook at (0,0), body below. top: base at (0,0), body above. floor: base centre at (0,0).
const HB = [-58, -10, 58, 116], TB = [-105, -190, 105, 34];
const BY = 56, BR = 41;
const ball = (extra, metal) => (g, c) => { g.save(); circ(g, 0, BY, BR); g.fillStyle = ballFill(g, 0, BY, BR, c, metal); g.fill(); g.clip(); extra && extra(g, c); g.restore(); gloss(g, 0, BY, BR, metal === -1 ? 0.35 : 1); cap(g); };
export const ITEMS = {
  plain: { cat: 'ball', name: ['亮面球', 'Shiny'], col: 1, box: HB, draw: ball(null, 0.4) },
  stripe: { cat: 'ball', name: ['金边球', 'Striped'], col: 1, box: HB, draw: ball((g, c) => {
    for (const [y, w, k] of [[-16, 5, 0], [-6, 11, 1], [7, 5, 0]]) { g.strokeStyle = k ? 'rgba(255,250,240,.88)' : '#f0c659'; g.lineWidth = w; g.beginPath(); g.ellipse(0, BY + y - 10, BR * 1.05, 13, 0, 0, Math.PI); g.stroke(); }
    circ(g, 0, BY, BR); g.fillStyle = rg(g, -12, BY - 16, 10, 0, BY, BR, [0, 'rgba(20,0,20,0)'], [0.62, 'rgba(20,0,20,.05)'], [1, 'rgba(20,0,20,.62)']); g.fill(); }) },
  flake: { cat: 'ball', name: ['雪花球', 'Snowflake'], col: 1, box: HB, draw: ball((g) => { g.save(); g.translate(2, BY + 3); flake(g, 27, 3, 'rgba(255,255,255,.92)'); g.restore(); const R = rng(5); g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 16; i++) { const a = R() * TAU, d = 30 + R() * 9; circ(g, Math.cos(a) * d, BY + Math.sin(a) * d, 1.5); g.fill(); } }) },
  glitter: { cat: 'ball', name: ['闪粉球', 'Glitter'], col: 1, box: HB, draw: ball((g, c) => { const R = rng(9); for (let i = 0; i < 620; i++) { const a = R() * TAU, d = Math.sqrt(R()) * BR, k = R(); g.fillStyle = k < 0.35 ? rgba(lite(c, 0.8), 0.9) : k < 0.7 ? rgba(lite(c, 0.4), 0.7) : rgba(dark(c, 0.55), 0.55); const z = 0.9 + R() * 1.5; g.fillRect(Math.cos(a) * d, BY + Math.sin(a) * d, z, z); } circ(g, 0, BY, BR); g.fillStyle = rg(g, -14, BY - 16, 6, 0, BY, BR, [0, 'rgba(255,255,255,.3)'], [0.5, 'rgba(20,0,20,0)'], [1, 'rgba(20,0,20,.55)']); g.fill(); }, -1) },
  mirror: { cat: 'ball', name: ['复古球', 'Vintage'], col: 1, box: HB, draw: ball((g, c) => {
    circ(g, 4, BY + 3, 27); g.fillStyle = rg(g, 12, BY + 16, 2, 4, BY + 3, 27, [0, '#fff3c4'], [0.45, '#efb93c'], [1, '#7c4a10']); g.fill();
    g.save(); g.translate(4, BY + 3); for (let i = 0; i < 24; i++) { g.rotate(TAU / 24); g.fillStyle = i % 2 ? 'rgba(255,255,255,.42)' : 'rgba(90,40,0,.34)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-3.5, -27); g.lineTo(3.5, -27); g.fill(); } facetStar(g, 0, 0, 15, 6, 5, lite(c, 0.15)); g.restore();
    circ(g, 4, BY + 3, 27); g.strokeStyle = lite(c, 0.5); g.lineWidth = 2.4; g.stroke(); }, 0.4) },
  drop: { cat: 'ball', name: ['水滴', 'Teardrop'], col: 1, box: HB, draw: (g, c) => {
    const p = () => { g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(8, 26, 32, 34, 32, 56); g.bezierCurveTo(32, 78, 8, 82, 0, 114); g.bezierCurveTo(-8, 82, -32, 78, -32, 56); g.bezierCurveTo(-32, 34, -8, 26, 0, 14); g.closePath(); };
    g.save(); p(); g.fillStyle = lg(g, -32, 30, 34, 78, [0, dark(c, 0.3)], [0.25, lite(c, 0.45)], [0.5, c], [1, dark(c, 0.6)]); g.fill(); g.clip();
    g.lineWidth = 3.4; g.strokeStyle = '#f3cc63'; for (const y of [44, 66]) { g.beginPath(); g.ellipse(0, y - 5, 34, 9, 0, 0, Math.PI); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = -3; i <= 3; i++) { circ(g, i * 9.5, 60 - Math.abs(i) * 1.5, 2.6); g.fill(); } g.restore();
    gloss(g, 0, 52, 31, 0.9); cap(g); } },
  globe: { cat: 'ball', name: ['水晶球', 'Snow globe'], col: 1, box: HB, draw: (g, c) => {
    g.save(); circ(g, 0, BY, BR); g.fillStyle = rg(g, 0, BY + 10, 4, 0, BY, BR, [0, '#dff1ff'], [0.6, '#86b4e0'], [1, '#2c4f86']); g.fill(); g.clip();
    g.fillStyle = '#fff'; ell(g, 0, BY + 40, 50, 22); g.fill();
    g.fillStyle = dark(c, 0.15); for (const [y, w] of [[2, 20], [-9, 15], [-19, 10]]) { g.beginPath(); g.moveTo(0, BY + y - 17); g.lineTo(w, BY + y + 11); g.lineTo(-w, BY + y + 11); g.fill(); g.fillStyle = lite(c, 0.12 - y * 0.01); }
    starPath(g, 0, BY - 37, 5, 2.2); g.fillStyle = '#ffd964'; g.fill();
    const R = rng(3); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { circ(g, (R() - 0.5) * 78, BY - 36 + R() * 66, 1 + R() * 1.3); g.fill(); } g.restore();
    circ(g, 0, BY, BR); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.6; g.stroke(); gloss(g, 0, BY, BR); cap(g); } },

  star: { cat: 'top', name: ['五角星', 'Star'], col: 1, box: TB, glow: -92, draw: (g, c) => { coil(g); facetStar(g, 0, -92, 92, 38, 5, c); } },
  north: { cat: 'top', name: ['北极星', 'North star'], col: 1, box: TB, glow: -94, draw: (g, c) => { coil(g); g.save(); g.translate(0, -94); g.rotate(Math.PI / 4); facetStar(g, 0, 0, 58, 20, 4, dark(c, 0.12)); g.restore(); facetStar(g, 0, -94, 95, 19, 4, c); circ(g, 0, -94, 13); g.fillStyle = ballFill(g, 0, -94, 13, lite(c, 0.4), 1); g.fill(); } },
  crystal: { cat: 'top', name: ['冰晶', 'Snowflake'], col: 1, box: TB, glow: -92, draw: (g, c) => { coil(g); g.save(); g.translate(0, -92); flake(g, 86, 13, dark(c, 0.35)); flake(g, 86, 8, lite(c, 0.35)); flake(g, 85, 2.6, '#ffffff'); facetStar(g, 0, 0, 24, 13, 6, c); g.restore(); } },
  topbow: { cat: 'top', name: ['蝴蝶结', 'Bow'], col: 1, box: [-105, -80, 105, 124], glow: -10, draw: (g, c) => bow(g, 0, 0, 1.08, c) },
};
function coil(g) { g.fillStyle = lg(g, -12, 0, 12, 0, [0, '#8a621b'], [0.4, '#ffe9a3'], [1, '#75500f']); g.beginPath(); g.moveTo(-8, -48); g.lineTo(8, -48); g.lineTo(14, 28); g.lineTo(-14, 28); g.fill(); g.strokeStyle = 'rgba(90,55,10,.6)'; g.lineWidth = 2; for (let y = -40; y < 26; y += 8) { g.beginPath(); g.moveTo(-12, y); g.lineTo(12, y + 4); g.stroke(); } }

export const COLORS = ['#cf1531', '#e6a92e', '#d5dce6', '#138a55', '#2566cf', '#7b3cc0', '#f07fae', '#f6f1e6', '#ec6a22'];

// ---------- strings of lights and garlands ----------
export const STRINGS = {
  warm: { light: 1, name: ['暖白', 'Warm'], cols: ['#ffd27a'] },
  multi: { light: 1, name: ['彩色', 'Rainbow'], cols: ['#ff3b46', '#ffc62e', '#2fd36b', '#3f8cff', '#ff62c0'] },
  ice: { light: 1, name: ['冰蓝', 'Icy'], cols: ['#8fd4ff', '#ffffff'] },
  candy: { light: 1, name: ['粉紫', 'Candy'], cols: ['#ff7fc4', '#b57bff'] },
  gold: { name: ['金丝带', 'Gold tinsel'], tinsel: '#e9b13c' },
  silver: { name: ['银丝带', 'Silver tinsel'], tinsel: '#cdd8e4' },
  red: { name: ['红丝带', 'Red tinsel'], tinsel: '#d3203a' },
  pearl: { name: ['珍珠链', 'Pearls'], bead: '#f7efe2', r: 7.5 },
  berry: { name: ['红珠链', 'Red beads'], bead: '#cf1531', r: 7.5 },
};
export function resample(pts, step) {
  const out = []; let acc = 0; if (!pts.length) return out; out.push([pts[0][0], pts[0][1], 0]);
  for (let i = 1; i < pts.length; i++) { let [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; let d = Math.hypot(x1 - x0, y1 - y0); const a = Math.atan2(y1 - y0, x1 - x0); while (acc + d >= step) { const t = step - acc; x0 += Math.cos(a) * t; y0 += Math.sin(a) * t; d -= t; acc = 0; out.push([x0, y0, a]); } acc += d; }
  return out;
}
export function bulbsOf(seg) { return resample(seg, 37).slice(0); }
export function drawString(g, kind, seg) {
  const S = STRINGS[kind]; if (seg.length < 2) return; g.lineCap = 'round'; g.lineJoin = 'round';
  const trace = (dy) => { g.beginPath(); seg.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1] + dy)); };
  if (S.light) {
    trace(3); g.strokeStyle = 'rgba(0,10,8,.4)'; g.lineWidth = 5; g.stroke(); trace(0); g.strokeStyle = '#0c3324'; g.lineWidth = 3; g.stroke();
    bulbsOf(seg).forEach(([x, y], i) => bulb(g, x, y, S.cols[i % S.cols.length], i));
  } else if (S.tinsel) {
    const R = rng(seg.length * 31 + 7), c = S.tinsel; trace(9); g.strokeStyle = 'rgba(0,10,8,.32)'; g.lineWidth = 22; g.stroke(); trace(0); g.strokeStyle = dark(c, 0.4); g.lineWidth = 13; g.stroke();
    for (const [x, y, a] of resample(seg, 2.4)) for (let k = 0; k < 3; k++) { const t = a + Math.PI / 2 + (R() - 0.5) * 1.5 + (k % 2 ? Math.PI : 0), l = 8 + R() * 9, q = R(); g.strokeStyle = q < 0.28 ? lite(c, 0.72) : q < 0.68 ? c : dark(c, 0.4); g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke(); }
  } else {
    trace(5); g.strokeStyle = 'rgba(0,10,8,.35)'; g.lineWidth = 12; g.stroke();
    for (const [x, y] of resample(seg, S.r * 2 + 0.8)) { circ(g, x, y, S.r); g.fillStyle = ballFill(g, x, y, S.r, S.bead, 1); g.fill(); }
  }
}
function bulb(g, x, y, c, i) {
  g.save(); g.translate(x, y); g.rotate(i % 2 ? 0.45 : -0.45);
  rr(g, -4, -2, 8, 8, 2); g.fillStyle = '#0f3a29'; g.fill();
  g.beginPath(); g.moveTo(-5, 6); g.bezierCurveTo(-10, 14, -4, 21, 0, 25); g.bezierCurveTo(4, 21, 10, 14, 5, 6); g.closePath(); g.fillStyle = lg(g, -8, 6, 8, 20, [0, lite(c, 0.7)], [0.5, c], [1, dark(c, 0.3)]); g.fill(); g.restore();
}

// ---------- the room ----------
export const WIN = { x: -368, y: -190, w: 736, h: 800 };
export function windowPath(g) { const { x, y, w, h } = WIN; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + 150); g.bezierCurveTo(x, y - 40, x + w, y - 40, x + w, y + 150); g.lineTo(x + w, y + h); g.closePath(); }
export function drawRoom(g, X0, Y0, X1, Y1) {
  const R = rng(21), FL = 925;
  // wall
  g.fillStyle = lg(g, 0, Y0, 0, FL, [0, '#5a1830'], [0.6, '#8b2b42'], [1, '#7a2239']); g.fillRect(X0, Y0, X1 - X0, FL - Y0);
  g.fillStyle = 'rgba(255,215,200,.05)'; for (let x = Math.floor(X0 / 84) * 84; x < X1; x += 84) g.fillRect(x, Y0, 42, FL - Y0);
  // outside
  g.save(); windowPath(g); g.clip();
  g.fillStyle = lg(g, 0, -200, 0, 610, [0, '#14224f'], [0.45, '#34548f'], [0.8, '#86a6d2'], [1, '#d2def0']); g.fillRect(-380, -200, 760, 820);
  g.fillStyle = rg(g, 236, 10, 20, 236, 10, 230, [0, 'rgba(255,246,214,.55)'], [1, 'rgba(255,246,214,0)']); g.fillRect(-380, -200, 760, 600);
  circ(g, 236, 10, 42); g.fillStyle = '#fff6d8'; g.fill(); g.fillStyle = 'rgba(214,196,150,.35)'; for (const [x, y, r] of [[224, 0, 9], [248, 22, 7], [240, -12, 5]]) { circ(g, x, y, r); g.fill(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; circ(g, -370 + R() * 740, -190 + R() * 340, 0.8 + R() * 1.6); g.fill(); }
  const hill = (y, a, c, ph) => { g.fillStyle = c; g.beginPath(); g.moveTo(-380, 620); for (let x = -380; x <= 380; x += 10) g.lineTo(x, y + Math.sin(x * 0.009 + ph) * a + Math.sin(x * 0.021 + ph * 2) * a * 0.3); g.lineTo(380, 620); g.fill(); };
  hill(360, 40, '#7f9cc8', 1); for (let i = 0; i < 30; i++) { const x = -375 + i * 26 + R() * 12, y = 372 + Math.sin(x * 0.009 + 1) * 40, h = 40 + R() * 34; g.fillStyle = '#4c6c9c'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - h + k * h * 0.22); g.lineTo(x + h * (0.16 + k * 0.08), y - h * 0.5 + k * h * 0.26); g.lineTo(x - h * (0.16 + k * 0.08), y - h * 0.5 + k * h * 0.26); g.fill(); } }
  hill(440, 26, '#b4c8e4', 2.4);
  for (const [x, y, s, c] of [[-318, 446, 1, '#6d3a42'], [-236, 462, 0.8, '#54506e'], [262, 452, 1.05, '#75403a'], [334, 470, 0.8, '#4d5474']]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.fillRect(-30, -34, 60, 44); g.fillStyle = '#f6fbff'; g.beginPath(); g.moveTo(-40, -30); g.lineTo(0, -66); g.lineTo(40, -30); g.quadraticCurveTo(0, -38, -40, -30); g.fill(); g.fillStyle = '#ffd77a'; g.fillRect(-20, -24, 14, 16); g.fillRect(7, -24, 14, 16); g.fillStyle = rg(g, 0, -16, 4, 0, -16, 56, [0, 'rgba(255,205,110,.4)'], [1, 'rgba(255,205,110,0)']); g.fillRect(-60, -76, 120, 120); g.restore(); }
  hill(500, 16, '#eef5fc', 4);
  g.restore();
  // wall panelling and floor
  g.fillStyle = lg(g, 0, 640, 0, FL, [0, '#f3e6da'], [1, '#d8c1b2']); g.fillRect(X0, 652, X1 - X0, FL - 652); g.fillStyle = '#fff6ee'; g.fillRect(X0, 644, X1 - X0, 13); g.fillStyle = 'rgba(90,40,40,.22)'; g.fillRect(X0, 657, X1 - X0, 4);
  for (let x = Math.floor(X0 / 210) * 210 - 105; x < X1; x += 210) { g.strokeStyle = 'rgba(120,75,65,.3)'; g.lineWidth = 4; g.strokeRect(x + 22, 684, 166, 186); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.strokeRect(x + 26, 688, 166, 186); }
  g.fillStyle = '#fff3e9'; g.fillRect(X0, 894, X1 - X0, 31);
  g.fillStyle = lg(g, 0, FL, 0, 1300, [0, '#8a4f2b'], [0.4, '#b4713f'], [1, '#7a4322']); g.fillRect(X0, FL, X1 - X0, Y1 - FL);
  g.strokeStyle = 'rgba(60,25,8,.4)'; g.lineWidth = 2; for (let y = FL + 18, d = 20; y < Y1; y += d, d *= 1.32) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); for (let x = X0 + R() * 200; x < X1; x += 220 + R() * 120) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + x * 0.02, y + d * 1.32); g.stroke(); } }
  g.fillStyle = lg(g, 0, FL, 0, FL + 34, [0, 'rgba(40,10,10,.45)'], [1, 'rgba(40,10,10,0)']); g.fillRect(X0, FL, X1 - X0, 34);
  // rug
  for (const [a, b, c] of [[500, 108, '#5c1026'], [492, 102, '#f4e7d3'], [462, 93, '#b3203a'], [428, 84, '#f4e7d3'], [418, 81, '#8f1730']]) { ell(g, 0, 1112, a, b); g.fillStyle = c; g.fill(); }
  // curtains
  for (const k of [-1, 1]) { g.save(); g.scale(k, 1); g.beginPath(); g.moveTo(330, Y0); g.lineTo(560, Y0); g.lineTo(560, 640); g.quadraticCurveTo(500, 660, 448, 640); g.bezierCurveTo(430, 470, 470, 420, 408, 230); g.bezierCurveTo(380, 120, 345, 20, 330, Y0); g.closePath(); g.save(); g.clip(); for (let i = 0; i < 12; i++) { const x = 320 + i * 21; g.fillStyle = lg(g, x, 0, x + 21, 0, [0, '#8f641d'], [0.35, '#f0cd7c'], [0.7, '#d5a546'], [1, '#8f641d']); g.fillRect(x, Y0, 21.5, 900); } g.restore(); rr(g, 424, 402, 142, 24, 10); g.fillStyle = '#9c1a33'; g.fill(); g.restore(); }
  fireplace(g, 800); shelf(g, -800);
  // vignette
  const cx = 0, cy = 480, rad = Math.hypot(Math.max(X1, -X0), 760); g.fillStyle = rg(g, cx, cy, rad * 0.35, cx, cy, rad, [0, 'rgba(30,5,25,0)'], [1, 'rgba(30,5,25,.55)']); g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
}
export function windowFrame(g) {
  g.save(); windowPath(g); g.lineJoin = 'round'; g.strokeStyle = '#d6bfae'; g.lineWidth = 34; g.stroke(); g.strokeStyle = '#fffaf3'; g.lineWidth = 24; g.stroke();
  windowPath(g); g.clip(); g.fillStyle = '#fffaf3'; for (const x of [-126, 114]) { g.fillRect(x, -260, 12, 880); } for (const y of [30, 320]) g.fillRect(-380, y, 760, 12); g.fillStyle = 'rgba(120,85,75,.3)'; for (const x of [-114, 126]) g.fillRect(x, -260, 4, 880); for (const y of [42, 332]) g.fillRect(-380, y, 760, 4); g.restore();
  g.fillStyle = '#fffaf3'; rr(g, -410, 604, 820, 28, 6); g.fill(); g.fillStyle = 'rgba(100,60,60,.3)'; g.fillRect(-400, 632, 800, 6);
}
export const FIRE = { x: 800, y: 905 };
function fireplace(g, x) {
  g.save(); g.translate(x, 0);
  g.fillStyle = lg(g, -190, 0, 190, 0, [0, '#fdf4ea'], [1, '#d9c5b7']); g.fillRect(-190, 470, 380, 455); g.fillStyle = '#fffaf3'; rr(g, -222, 440, 444, 36, 5); g.fill(); g.fillStyle = 'rgba(110,60,50,.3)'; g.fillRect(-206, 476, 412, 6);
  g.fillStyle = '#8c3a34'; g.fillRect(-138, 560, 276, 365); const R = rng(4); for (let r = 0; r < 14; r++) for (let c = -1; c < 6; c++) { g.fillStyle = mix('#8c3a34', R() < 0.5 ? '#b2574a' : '#6d2a28', R() * 0.7); const bx = -138 + c * 50 + (r % 2 ? 25 : 0), a = Math.max(bx, -138), b = Math.min(bx + 47, 138); if (b > a) g.fillRect(a, 561 + r * 26, b - a, 23); }
  g.fillStyle = '#1b0a0b'; g.beginPath(); g.moveTo(-96, 925); g.lineTo(-96, 700); g.quadraticCurveTo(0, 610, 96, 700); g.lineTo(96, 925); g.fill();
  g.fillStyle = '#4b2a18'; for (const [a, y] of [[-0.12, 902], [0.14, 896]]) { g.save(); g.translate(0, y); g.rotate(a); rr(g, -66, -12, 132, 24, 12); g.fill(); g.restore(); }
  [['#c8142f', -112], ['#1c7a4c', -38], ['#c8142f', 38], ['#1c7a4c', 112]].forEach(([c, sx]) => { g.save(); g.translate(sx, 482); g.fillStyle = lg(g, -20, 0, 26, 0, [0, lite(c, 0.18)], [1, dark(c, 0.4)]); g.beginPath(); g.moveTo(-17, 10); g.lineTo(17, 10); g.lineTo(17, 62); g.quadraticCurveTo(44, 68, 38, 86); g.quadraticCurveTo(30, 98, -4, 92); g.quadraticCurveTo(-20, 88, -17, 62); g.fill(); g.fillStyle = '#fffdf8'; rr(g, -22, 0, 44, 20, 9); g.fill(); g.restore(); });
  for (const cx of [-160, 160]) { g.fillStyle = '#fbf6ea'; g.fillRect(cx - 9, 372, 18, 68); g.fillStyle = rg(g, cx, 352, 2, cx, 352, 60, [0, 'rgba(255,214,120,.85)'], [0.25, 'rgba(255,180,80,.3)'], [1, 'rgba(255,170,70,0)']); g.fillRect(cx - 60, 292, 120, 120); ell(g, cx, 354, 6, 15); g.fillStyle = '#fff2b8'; g.fill(); }
  g.fillStyle = '#1d5b3d'; for (let i = 0; i < 90; i++) { const px = -130 + i * 2.9; ell(g, px, 432 - Math.abs(Math.sin(i * 1.7)) * 13, 12, 5, i); g.fillStyle = i % 3 ? '#1d5b3d' : '#34805a'; g.fill(); } g.fillStyle = '#d3203a'; for (let i = 0; i < 12; i++) { circ(g, -120 + i * 22, 428 - (i % 3) * 5, 5); g.fill(); }
  g.restore();
}
function shelf(g, x) {
  g.save(); g.translate(x, 0); g.fillStyle = '#5a3019'; g.fillRect(-185, 140, 370, 785); g.fillStyle = '#38190c'; g.fillRect(-168, 158, 336, 750); const R = rng(8), P = ['#c94a3b', '#d99a3a', '#2f6f5e', '#345c94', '#8b4a7a', '#e6d5b8', '#7a2f2f', '#4d7a4a'];
  for (let r = 0; r < 5; r++) { const y = 158 + (r + 1) * 148; let bx = -162; while (bx < 150) { const w = 16 + R() * 18, h = 84 + R() * 40; if (R() < 0.12) { bx += 40; continue; } if (bx + w > 164) break; const c = P[R() * P.length | 0]; g.fillStyle = lg(g, bx, 0, bx + w, 0, [0, lite(c, 0.16)], [1, dark(c, 0.35)]); g.fillRect(bx, y - h, w - 1.5, h); g.fillStyle = 'rgba(255,230,170,.55)'; g.fillRect(bx + 2, y - h * 0.8, w - 5.5, 4); bx += w; } g.fillStyle = '#7b4727'; g.fillRect(-176, y, 352, 13); }
  g.restore();
}
export function drawFire(g, t) {
  const f = (s, c, w, h, ph) => { g.fillStyle = c; g.beginPath(); g.moveTo(-w, 0); for (let i = 0; i <= 6; i++) { const u = i / 6, x = -w + 2 * w * u, k = Math.sin(u * Math.PI); g.quadraticCurveTo(x - w * 0.12, -h * k * (0.75 + 0.35 * Math.sin(t * 7 + i * 2 + ph)), x, -h * k * 0.55); } g.lineTo(w, 0); g.fill(); };
  g.save(); g.translate(FIRE.x, FIRE.y - 8); f(1, '#e8501c', 68, 170, 0); f(1, '#ff9a2a', 48, 125, 2); f(1, '#ffe27a', 28, 76, 4); g.restore();
}
