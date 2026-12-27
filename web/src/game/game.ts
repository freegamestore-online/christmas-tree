// @ts-nocheck
import * as A from './art';
import { createSound } from './sound';
const { clamp, lerp, TAU, ITEMS, STRINGS, COLORS, TREES, halfWidth, inTree } = A;
const FONT = 'Manrope,"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif';
const RED = '#c21a34', INK = '#3a1220';
const T = {
  zh: { ball: '彩球', light: '彩灯', top: '树顶', fig: '挂饰', floor: '树下', scene: '场景', go: '点亮', back: '继续装扮', photo: '拍照', auto: '自动绕', hint1: '点树上的空位就能挂，也可以拖上去', hint3: '点一下树，就放到树顶', hint4: '点树下的空地就能放', hint2: '用手指在树上画，灯就跟着绕', bin: '拖到这里收起来', clear: '全部取下来？', yes: '取下来', no: '留着', undo: '已撤销', empty: '先绕上彩灯，点亮会更美', steady: '常亮', twinkle: '闪烁', chase: '流动', full: '灯够多啦', cap: '圣诞快乐', treec: ['绿树', '雪树', '粉树', '白树'], snow: '飘雪' },
  en: { ball: 'Baubles', light: 'Lights', top: 'Topper', fig: 'Charms', floor: 'Below', scene: 'Scene', go: 'Light up', back: 'Keep decorating', photo: 'Photo', auto: 'Auto', hint1: 'Tap the tree to hang, or drag it on', hint3: 'Tap the tree to put it on top', hint4: 'Tap the ground to place it', hint2: 'Draw on the tree to wind the lights', bin: 'Drop here to put away', clear: 'Take everything off?', yes: 'Take off', no: 'Keep', undo: 'Undone', empty: 'Add some lights first for more sparkle', steady: 'Steady', twinkle: 'Twinkle', chase: 'Chase', full: 'That is plenty of lights', cap: 'Merry Christmas', treec: ['Green', 'Snowy', 'Pink', 'White'], snow: 'Snowfall' },
};
const KEY = 'christmas-tree-v1';

export function createGame(canvas: HTMLCanvasElement, opt: any = {}) {
  const L = T[opt.lang] ? opt.lang : 'zh', tx = T[L], li = L === 'zh' ? 0 : 1;
  const g = canvas.getContext('2d'), mk = opt.makeCanvas || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const snd = opt.sound || createSound(), store = opt.storage;
  let W = 0, H = 0, D = 1, ins = { t: 0, r: 0, b: 0, l: 0 }, land = false, now = 0, dead = false;
  // ---- state that is saved
  let S = { items: [], strings: [], top: null, tree: 'green', blink: 1, snow: 1, n: 1 };
  const hist = [];
  const snap = () => { hist.push(JSON.stringify(S)); if (hist.length > 60) hist.shift(); };
  const save = () => { try { store && store.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } };
  try { const j = JSON.parse(store.getItem(KEY)); if (j && Array.isArray(j.items)) { S = { ...S, ...j }; S.items = S.items.filter((i) => ITEMS[i.k]); S.strings = S.strings.filter((i) => STRINGS[i.k]); if (S.top && !ITEMS[S.top.k]) S.top = null; } } catch { /* first visit */ }

  // ---- view state
  const TABS = ['ball', 'light', 'fig', 'top', 'floor', 'scene'].filter((t) => t === 'light' || (t === 'scene' ? opt.scene !== false : Object.values(ITEMS).some((i) => i.cat === t)));
  let tab = 'ball', color = { ball: 0, top: 1, fig: 0, floor: 0 }, kind = { ball: 'plain', top: 'star' }, strSel = 'multi', scroll = {}, sel = null, toast = null, confirm = false, hinted = { ball: 0, light: 0 };
  let lit = 0, litGoal = 0, power = 1, show = null, drag = null, pd = null, drawing = null;
  const swing = new Map(), fall = [], fly = [], sparks = [], flakes = [];
  let ui = [], layerDirty = true, strDirty = true, bg = null, tree = null, strs = null, treeDim = null, sprites = new Map(), sprigs = [], glow = {}, pw = null;
  const items = (c) => Object.keys(ITEMS).filter((k) => ITEMS[k].cat === c);
  const uid = () => S.n++;

  // ---- camera: V is the free area for the tree
  let cam = { s: 1, x: 0, y: 0 }, camA, camB, tray;
  function fit(x, y, w, h) { const s = Math.min(h / 1300, w / 790); return { s, x: x + w / 2, y: y + (h - 1300 * s) / 2 + 172 * s }; }
  function layout() {
    land = W > H * 1.05; const small = Math.min(W, H) < 500;
    const top = ins.t + 8;
    if (land) { const w = clamp(W * 0.36, 236, 360); tray = { x: W - w - ins.r, y: 0, w: w + ins.r, h: H, tabs: 58 }; camA = fit(ins.l + 4, top + (small ? 0 : 44), W - tray.w - ins.l - 14, H - top - ins.b - (small ? 4 : 52)); }
    else { const big = W > 600, cell = big ? 104 : H < 620 ? 72 : 84, h = 52 + cell + 54 + Math.max(ins.b, 8); tray = { x: 0, y: H - h, w: W, h, tabs: 52, cell }; camA = fit(0, top + 48, W, H - h - top - 48 - 14); }
    camB = fit(ins.l, top + (land ? 0 : 60), W - ins.l - ins.r, H - top - ins.b - (land ? 6 : 140));
    layerDirty = strDirty = true;
  }
  function resize() {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); D = Math.min(globalThis.devicePixelRatio || 1, 2);
    if (opt.insets) ins = opt.insets(); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); layout();
  }
  const toS = (x, y) => [cam.x + x * cam.s, cam.y + y * cam.s], toW = (x, y) => [(x - cam.x) / cam.s, (y - cam.y) / cam.s];

  // ---- cached layers
  const TB = { x: -430, y: -40, w: 860, h: 1170 };
  function layers() {
    const s = Math.max(camA.s, camB.s) * D;
    let X0 = -660, X1 = 660, Y0 = -190, Y1 = 1190; for (const c of [camA, camB]) { X0 = Math.min(X0, -c.x / c.s); X1 = Math.max(X1, (W - c.x) / c.s); Y0 = Math.min(Y0, -c.y / c.s); Y1 = Math.max(Y1, (H - c.y) / c.s); }
    const bs = Math.min(s * 0.8, Math.sqrt(7e6 / ((X1 - X0) * (Y1 - Y0)))); bg = mk(Math.ceil((X1 - X0) * bs), Math.ceil((Y1 - Y0) * bs)); bg.r = [X0, Y0, X1 - X0, Y1 - Y0];
    let q = bg.getContext('2d'); q.scale(bs, bs); q.translate(-X0, -Y0); A.drawRoom(q, X0, Y0, X1, Y1);
    paintTree(s); sprites.clear(); layerDirty = false; strDirty = true;
    if (!pw) { pw = mk(8, 8); }
  }
  function paintTree(s) {
    tree = mk(Math.ceil(TB.w * s), Math.ceil(TB.h * s)); const q = tree.getContext('2d'); q.scale(s, s); q.translate(-TB.x, -TB.y); A.drawPot(q); A.drawTree(q, S.tree);
    treeDim = mk(tree.width, tree.height); const d = treeDim.getContext('2d'); d.drawImage(tree, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = 'rgb(128,122,150)'; d.fillRect(0, 0, tree.width, tree.height);
    sprigs = [1, 2, 3].map((i) => { const c = mk(Math.ceil(64 * s), Math.ceil(40 * s)), p = c.getContext('2d'); p.scale(s, s); p.translate(32, 20); A.drawSprig(p, S.tree, i * 7); return c; });
  }
  function paintStrings() { const s = tree.width / TB.w; if (!strs || strs.width !== tree.width) strs = mk(tree.width, tree.height); const q = strs.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, strs.width, strs.height); q.scale(s, s); q.translate(-TB.x, -TB.y); for (const st of S.strings) for (const sg of st.segs) A.drawString(q, st.k, sg); strDirty = false; }
  function sprite(k, c) {
    const id = k + c; let sp = sprites.get(id); if (sp) return sp; const I = ITEMS[k], b = I.box, s = Math.min(Math.max(camA.s, camB.s) * D * 1.35, 4);
    sp = mk(Math.ceil((b[2] - b[0]) * s), Math.ceil((b[3] - b[1]) * s)); const q = sp.getContext('2d'); q.scale(s, s); q.translate(-b[0], -b[1]); I.draw(q, COLORS[c] || COLORS[0]); sprites.set(id, sp); return sp;
  }
  function glowOf(c) { if (glow[c]) return glow[c]; const s = mk(96, 96), q = s.getContext('2d'), r = q.createRadialGradient(48, 48, 0, 48, 48, 48); r.addColorStop(0, A.rgba(A.lite(c, 0.75), 1)); r.addColorStop(0.1, A.rgba(A.lite(c, 0.3), 0.8)); r.addColorStop(0.3, A.rgba(c, 0.26)); r.addColorStop(0.65, A.rgba(c, 0.07)); r.addColorStop(1, A.rgba(c, 0)); q.fillStyle = r; q.fillRect(0, 0, 96, 96); return (glow[c] = s); }
  const put = (q, k, c, x, y, s = 1, r = 0, fl = 1) => { const b = ITEMS[k].box, sp = sprite(k, c); q.save(); q.translate(x, y); if (r) q.rotate(r); q.scale(s * fl, s); q.drawImage(sp, b[0], b[1], b[2] - b[0], b[3] - b[1]); q.restore(); };

  // ---- adding things
  const TOPY = 14;
  function kick(x, y, v = 1) { for (const it of S.items) { const d = Math.hypot(it.x - x, it.y - y); if (d < 170) { const w = swing.get(it.id) || { a: 0, v: 0 }; w.v += v * (1 - d / 170) * (it.x < x ? -1.6 : 1.6); swing.set(it.id, w); } } }
  function spark(x, y, n, c = '#ffe9a8', sp = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (60 + Math.random() * 230) * sp; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, l: 0.5 + Math.random() * 0.7, c, r: 5 + Math.random() * 9 }); } }
  function hang(k, c, x, y, s = 1, id) { const it = { id: id || uid(), k, c, x, y, s }; S.items.push(it); swing.set(it.id, { a: (Math.random() - 0.5) * 0.5, v: 2.4 }); kick(x, y); spark(x, y + 40, 7); snd.place(y); save(); return it; }
  function setTop(k, c) { S.top = { k, c }; spark(0, -80, 26, '#ffe08a', 1.3); snd.top(); save(); }
  function freeSpot() { let best = [0, 300], bs = -1; for (let i = 0; i < 220; i++) { const y = 95 + Math.pow(Math.random(), 0.72) * 770, x = (Math.random() * 2 - 1) * (halfWidth(y) - 34); let d = 260; for (const o of S.items) if (ITEMS[o.k].cat !== 'floor') d = Math.min(d, Math.hypot(o.x - x, o.y - y)); for (const f of fly) if (f.to) d = Math.min(d, Math.hypot(f.to[0] - x, f.to[1] - y)); d *= 0.9 + Math.random() * 0.15; if (d > bs) { bs = d; best = [x, y]; } } return best; }
  // how far from the middle a thing on the floor stays whole on screen, while decorating and when lit
  const floorEdge = () => clamp(Math.min(camA.x / camA.s, camB.x / camB.s, land ? (tray.x - camA.x) / camA.s : 1e4) - 104, 220, 520);
  function floorSpot() { let best = [0, 1120], bs = -1; for (let i = 0; i < 80; i++) { const m = Math.min(400, floorEdge()), x = (Math.random() * 2 - 1) * m, y = 1085 + Math.random() * 65; if (Math.abs(x) < 90 && y < 1112) continue; let d = 400; for (const o of S.items) if (ITEMS[o.k].cat === 'floor') d = Math.min(d, Math.hypot(o.x - x, (o.y - y) * 2)); if (d > bs) { bs = d; best = [x, y]; } } return best; }
  function flyIn(k, c, sx, sy) { const cat = ITEMS[k].cat, to = cat === 'top' ? [0, TOPY] : cat === 'floor' ? floorSpot() : freeSpot(); snap(); fly.push({ k, c, from: toW(sx, sy), to, t: 0, cat }); }
  function land1(k, c, x, y, s, id) {
    const cat = ITEMS[k].cat;
    if (cat === 'top') return setTop(k, c);
    if (cat === 'floor') { const it = { id: id || uid(), k, c, x: clamp(x, -floorEdge(), floorEdge()), y: clamp(y, 1080, 1165), s }; S.items.push(it); it.h = Math.max(0, it.y - y); swing.set(it.id, { a: 0, v: 0, h: it.h, vh: 0 }); if (it.h < 4) snd.thud(); delete it.h; save(); return it; }
    if (inTree(x, y, -26)) { return hang(k, c, clamp(x, -halfWidth(y) + 8, halfWidth(y) - 8), clamp(y, 26, 960), s, id); }
    fall.push({ k, c, x, y, s, vx: (Math.random() - 0.5) * 160, vy: 0, r: 0, vr: (Math.random() - 0.5) * 6, t: 0 }); snd.off(); save();
  }
  const bulbCount = () => S.strings.reduce((n, st) => n + (STRINGS[st.k].light ? st.segs.reduce((m, sg) => m + sg.length * 0.3, 0) : 0), 0);
  function wrap(k) {
    if (S.strings.length >= 12) { say(tx.full); return; }
    snap(); const n = S.strings.length, off = [0, 62, 31, 93, 15, 77, 46, 108][n % 8], segs = [], dir = n % 2 ? -1 : 1;
    for (let y = 120 + off; y < 940; y += 142) { const y2 = Math.min(y + 46, 962), a = -(halfWidth(y) - 3), b = halfWidth(y2) - 3, sg = []; for (let i = 0; i <= 40; i++) { const u = i / 40; sg.push([Math.round(dir * lerp(a, b, u) * 10) / 10, Math.round((lerp(y, y2, u) + Math.sin(u * Math.PI) * (24 + y * 0.052)) * 10) / 10]); } segs.push(sg); }
    const st = { id: uid(), k, segs: [] }; S.strings.push(st); wind = { st, segs, t: 0, k: 0 }; hinted.light = 1;
  }
  let wind = null;
  function undo() { if (!hist.length) return; const blink = S.blink; S = JSON.parse(hist.pop()); S.blink = blink; sel = null; wind = null; fly.length = 0; strDirty = true; layerDirty = layerDirty || false; paintIf(); snd.off(); save(); }
  let treeNow = S.tree; function paintIf() { if (treeNow !== S.tree) { treeNow = S.tree; if (tree) paintTree(tree.width / TB.w); strDirty = true; } }
  function say(m) { toast = { m, t: 0 }; }
  function lightUp() { if (litGoal) return; sel = null; drag = null; if (!S.strings.some((s) => STRINGS[s.k].light)) say(tx.empty); litGoal = 1; power = 0; show = { t: 0, n: 4 }; snd.unlock(); }
  function backToWork() { litGoal = 0; power = 1; show = null; snd.stopMusic(); }

  // ---- update
  function step(dt) {
    now += dt; lit += (litGoal - lit) * Math.min(1, dt * 4.2); if (Math.abs(litGoal - lit) < 0.002) lit = litGoal;
    const e = lit * lit * (3 - 2 * lit); cam = { s: lerp(camA.s, camB.s, e), x: lerp(camA.x, camB.x, e), y: lerp(camA.y, camB.y, e) };
    for (const [id, w] of swing) { w.v += (-46 * w.a - 2.1 * w.v) * dt; w.a += w.v * dt; if (w.h > 0 || w.vh) { w.vh = (w.vh || 0) + 2600 * dt; w.h -= w.vh * dt; if (w.h <= 0) { w.h = 0; if (w.vh > 330) { w.vh *= -0.3; snd.thud(); } else w.vh = 0; } } if (Math.abs(w.a) < 0.002 && Math.abs(w.v) < 0.01 && !w.h && !w.vh) swing.delete(id); }
    for (let i = fly.length; i--;) { const f = fly[i]; f.t += dt / 0.5; if (f.t >= 1) { fly.splice(i, 1); land1(f.k, f.c, f.to[0], f.to[1], 1); } }
    for (let i = fall.length; i--;) { const f = fall[i]; f.t += dt; f.vy += 2400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; if (f.y > 1090 && f.vy > 0) { f.vy *= -0.42; f.y = 1090; if (f.t < 1.2) snd.thud(); } if (f.t > 1.9) fall.splice(i, 1); }
    for (let i = sparks.length; i--;) { const p = sparks[i]; p.t += dt; p.vy += 240 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.l) sparks.splice(i, 1); }
    if (wind) { wind.t += dt; while (wind && wind.t > 0.13) { wind.t -= 0.13; const sg = wind.segs[wind.k++]; if (!sg) { wind = null; save(); break; } wind.st.segs.push(sg); snd.step(wind.k * 2); strDirty = true; } }
    if (toast && (toast.t += dt) > 2.4) toast = null;
    if (show) { const o = show.t; show.t += dt; for (let i = 0; i < 3; i++) if (o < 0.5 + i * 0.75 && show.t >= 0.5 + i * 0.75) { show.n = 3 - i; snd.tick(); } if (show.t > 2.75) { show.n = 0; const p = clamp((show.t - 2.75) / 2, 0, 1); if (Math.floor(p * 9) > Math.floor(power * 9)) snd.step(Math.floor(p * 9) + 2); power = p; if (p >= 1) { show = null; snd.burst(); spark(0, -80, 90, '#ffe9a8', 2.4); spark(0, -80, 40, '#ffffff', 1.6); kick(0, 300, 2); for (const it of S.items) swing.set(it.id, { ...(swing.get(it.id) || { a: 0 }), v: (Math.random() - 0.5) * 3 }); setTimeout(() => litGoal && snd.startMusic(), 900); } } }
    if (S.snow) while (flakes.length < 90) flakes.push({ x: Math.random() * 760 - 380, y: Math.random() * 760 - 190, z: 0.4 + Math.random() * 0.9, p: Math.random() * TAU });
    for (const f of flakes) { f.y += (34 + 40 * f.z) * dt; f.x += Math.sin(now * 0.8 + f.p) * 14 * dt; if (f.y > 612) { f.y = -200; f.x = Math.random() * 760 - 380; } }
  }

  // ---- drawing the world
  function world(q, c, dim, pwr, t) {
    q.save(); q.translate(c.x, c.y); q.scale(c.s, c.s);
    q.drawImage(bg, ...bg.r);
    if (S.snow) { q.save(); A.windowPath(q); q.clip(); q.fillStyle = 'rgba(255,255,255,.9)'; q.beginPath(); for (const f of flakes) { q.moveTo(f.x + 3.6 * f.z, f.y); q.arc(f.x, f.y, 3.6 * f.z, 0, TAU); } q.fill(); q.restore(); }
    A.windowFrame(q); if (c.x + 660 * c.s < q.canvas.width) A.drawFire(q, t);
    shade(q, dim, 66, 54, 92);
    if (dim > 0) { q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = dim; for (const [hx, hy, hs] of [[-318, 432, 1], [-236, 450, 0.8], [262, 437, 1.05], [334, 458, 0.8]]) for (const d of [-13, 14]) q.drawImage(glowOf('#ffb347'), hx + d * hs - 32 * hs, hy - 2 - 32 * hs, 64 * hs, 64 * hs); q.restore(); }
    // contact shadow on the rug
    q.save(); q.translate(0, 1108); q.scale(1, 0.16); const sh = q.createRadialGradient(0, 0, 60, 0, 0, 400); sh.addColorStop(0, 'rgba(30,2,12,.62)'); sh.addColorStop(1, 'rgba(30,2,12,0)'); q.fillStyle = sh; q.fillRect(-400, -400, 800, 800); q.restore();
    q.drawImage(tree, TB.x, TB.y, TB.w, TB.h); q.drawImage(strs, TB.x, TB.y, TB.w, TB.h);
    if (drawing && drawing.pts.length > 1) A.drawString(q, drawing.k, drawing.pts);
    if (dim > 0) { q.save(); q.globalCompositeOperation = 'multiply'; q.globalAlpha = dim; q.drawImage(treeDim, TB.x, TB.y, TB.w, TB.h); q.restore(); }
    const hung = [], fl = []; for (const it of S.items) (ITEMS[it.k].cat === 'floor' ? fl : hung).push(it);
    if (S.top && !(drag && drag.top)) topper(q);
    for (const it of hung) { const sh = glowShadow(), s = it.s; q.drawImage(sh, it.x - 44 * s, it.y + 18 * s, 104 * s, 104 * s); }
    for (const it of hung) { const w = swing.get(it.id); put(q, it.k, it.c, it.x, it.y, it.s, w ? w.a : 0); const sp = sprigs[it.id % 3]; q.drawImage(sp, it.x - 32, it.y - 17, 64, 40); }
    fl.sort((a, b) => a.y - b.y); for (const it of fl) { const w = swing.get(it.id), h = (w && w.h) || 0; q.save(); q.globalAlpha = 0.45; q.fillStyle = '#25030f'; q.beginPath(); q.ellipse(it.x, it.y - 2, 88 * it.s, 15 * it.s, 0, 0, TAU); q.fill(); q.restore(); put(q, it.k, it.c, it.x, it.y - h, it.s, w ? w.a * 0.12 : 0); }
    for (const f of fall) { q.globalAlpha = clamp((1.9 - f.t) * 2, 0, 1); put(q, f.k, f.c, f.x, f.y, f.s, f.r); q.globalAlpha = 1; }
    // light
    q.save(); q.globalCompositeOperation = 'lighter';
    if (dim > 0) { const wg = q.createRadialGradient(236, 10, 10, 236, 10, 300); wg.addColorStop(0, `rgba(190,205,255,${0.35 * dim})`); wg.addColorStop(1, 'rgba(120,150,255,0)'); q.fillStyle = wg; q.fillRect(-70, -290, 610, 610); }
    const fg = 0.24 + 0.05 * Math.sin(t * 9) + 0.04 * Math.sin(t * 23), fr = q.createRadialGradient(800, 850, 20, 800, 850, 420); fr.addColorStop(0, `rgba(255,130,40,${fg * (1 + dim)})`); fr.addColorStop(1, 'rgba(255,90,20,0)'); q.fillStyle = fr; q.fillRect(380, 430, 840, 840);
    const gs = lerp(74, 128, dim), y0 = 1000 * (1 - pwr); let anyLight = 0;
    for (const st of S.strings) { const Q = STRINGS[st.k]; if (!Q.light) continue; for (const sg of st.segs) { const bs = sg.b || (sg.b = A.bulbsOf(sg)); for (let i = 0; i < bs.length; i++) { const [x, y] = bs[i]; if (y < y0 - 1 && pwr < 1) continue; anyLight++; let a = 1; if (S.blink === 1) a = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 2.4 + st.id * 1.7); else if (S.blink === 2) a = Math.pow(0.5 + 0.5 * Math.sin(t * 5 - i * 0.75), 2); a = lerp(0.32, 1, a) * lerp(0.7, 1, dim); q.globalAlpha = a; const c = Q.cols[i % Q.cols.length]; q.drawImage(glowOf(c), x - gs / 2, y + 14 - gs / 2, gs, gs); } } }
    if (S.top && (pwr >= 1)) { const y = TOPY + (ITEMS[S.top.k].glow || -60), c = COLORS[S.top.c], b = 0.8 + 0.2 * Math.sin(t * 2.2), z = lerp(330, 760, dim) * b; q.globalAlpha = lerp(0.42, 0.72, dim); q.drawImage(glowOf(S.top.c === 1 ? '#ffc84a' : c), -z / 2, y - z / 2, z, z); if (dim > 0.05) { q.globalAlpha = dim * 0.5; q.save(); q.translate(0, y); q.rotate(t * 0.12); for (let i = 0; i < 12; i++) { q.rotate(TAU / 12); const l = 230 + 90 * Math.sin(t * 1.7 + i * 2), gr = q.createLinearGradient(0, 0, 0, -l); gr.addColorStop(0, 'rgba(255,226,150,.6)'); gr.addColorStop(1, 'rgba(255,226,150,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(-3, 0); q.lineTo(-13, -l); q.lineTo(13, -l); q.lineTo(3, 0); q.fill(); } q.restore(); } }
    if (dim > 0.2 && anyLight && pwr >= 1) { const z = q.createRadialGradient(0, 560, 60, 0, 560, 760); z.addColorStop(0, `rgba(255,190,110,${0.16 * dim})`); z.addColorStop(1, 'rgba(255,160,90,0)'); q.globalAlpha = 1; q.fillStyle = z; q.fillRect(-760, -200, 1520, 1520); }
    // glints on ornaments
    for (const it of hung) { const p = Math.sin(t * 1.3 + it.id * 12.9); if (p > 0.93 && pwr >= 1) glint(q, it.x - 13 * it.s, it.y + 40 * it.s, (p - 0.93) * 14 * (20 + 22 * dim) * it.s); }
    for (const p of sparks) { q.globalAlpha = 1 - p.t / p.l; glint(q, p.x, p.y, p.r * 1.6, p.c); }
    q.restore(); q.restore();
  }
  function shade(q, dim, r, g1, b) { if (dim <= 0) return; q.save(); q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${lerp(255, r, dim) | 0},${lerp(255, g1, dim) | 0},${lerp(255, b, dim) | 0})`; q.fillRect(...bg.r); q.restore(); }
  function topper(q) { const w = swing.get('top'); put(q, S.top.k, S.top.c, 0, TOPY, 1, w ? w.a : 0); }
  let shadowS = null; function glowShadow() { if (shadowS) return shadowS; const s = (shadowS = mk(64, 64)), q = s.getContext('2d'), r = q.createRadialGradient(32, 32, 8, 32, 32, 32); r.addColorStop(0, 'rgba(0,12,10,.6)'); r.addColorStop(1, 'rgba(0,12,10,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return s; }
  function glint(q, x, y, r, c = '#ffffff') { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; q.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); q.lineTo(x + Math.cos(a + TAU / 8) * r * 0.14, y + Math.sin(a + TAU / 8) * r * 0.14); } q.closePath(); q.fill(); }

  // ---- drawing the controls
  const text = (s, x, y, size, col, w = 600, al = 'center') => { g.font = `${w} ${size}px ${FONT}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
  const hit = (id, x, y, w, h, fn, extra) => ui.push({ id, x, y, w, h, fn, ...extra });
  function pill(id, x, y, w, h, label, fn, primary, icon) { const dn = pd && pd.ui === id; g.save(); g.shadowColor = 'rgba(40,0,15,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3; A.rr(g, x, y, w, h, h / 2); g.fillStyle = primary ? (dn ? '#97102a' : RED) : dn ? '#e8dde2' : '#ffffff'; g.fill(); g.restore(); const c = primary ? '#fff' : INK; if (icon) { ICON[icon](x + (label ? 22 : w / 2), y + h / 2, c); if (label) text(label, x + 22 + (w - 22) / 2 - 1, y + h / 2 + 1, 15, c, 700); } else text(label, x + w / 2, y + h / 2 + 1, 15, c, 700); hit(id, x, y, w, h, fn); }
  const ln = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
  const ICON = {
    undo: (x, y, c) => { ln(c, 2.4, () => { g.moveTo(x - 7, y - 3); g.lineTo(x + 2, y - 3); g.arc(x + 2, y + 2.5, 5.5, -Math.PI / 2, Math.PI / 2); g.lineTo(x - 4, y + 8); }); ln(c, 2.4, () => { g.moveTo(x - 3, y - 7.5); g.lineTo(x - 7.5, y - 3); g.lineTo(x - 3, y + 1.5); }); },
    clear: (x, y, c) => { ln(c, 2.2, () => { g.moveTo(x - 8, y - 5); g.lineTo(x + 8, y - 5); g.moveTo(x - 3, y - 5); g.lineTo(x - 3, y - 8); g.lineTo(x + 3, y - 8); g.lineTo(x + 3, y - 5); g.moveTo(x - 6, y - 5); g.lineTo(x - 5, y + 8); g.lineTo(x + 5, y + 8); g.lineTo(x + 6, y - 5); }); },
    sound: (x, y, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 9, y - 3); g.lineTo(x - 5, y - 3); g.lineTo(x, y - 8); g.lineTo(x, y + 8); g.lineTo(x - 5, y + 3); g.lineTo(x - 9, y + 3); g.fill(); if (snd.muted) ln(c, 2.2, () => { g.moveTo(x + 4, y - 4); g.lineTo(x + 10, y + 4); g.moveTo(x + 10, y - 4); g.lineTo(x + 4, y + 4); }); else ln(c, 2.2, () => { g.arc(x + 1, y, 4.5, -0.8, 0.8); g.moveTo(x + 7, y - 6); g.arc(x + 1, y, 8.6, -0.8, 0.8); }); },
    photo: (x, y, c) => { ln(c, 2.2, () => { g.moveTo(x - 9, y - 4); g.lineTo(x - 5, y - 4); g.lineTo(x - 3, y - 7); g.lineTo(x + 3, y - 7); g.lineTo(x + 5, y - 4); g.lineTo(x + 9, y - 4); g.lineTo(x + 9, y + 7); g.lineTo(x - 9, y + 7); g.closePath(); g.moveTo(x + 3.6, y + 1); g.arc(x, y + 1, 3.6, 0, TAU); }); },
    star: (x, y, c) => { A.starPath(g, x, y, 9.5, 4.2); g.fillStyle = c === '#fff' ? '#ffd95e' : c; g.fill(); }, back: (x, y, c) => ln(c, 2.4, () => { g.moveTo(x + 3, y - 6); g.lineTo(x - 4, y); g.lineTo(x + 3, y + 6); }),
  };
  function snowPanel(x, y, w, h, side) {
    g.save(); g.shadowColor = 'rgba(30,0,20,.35)'; g.shadowBlur = 14; g.fillStyle = '#f3f7fc'; g.beginPath();
    if (side) { g.moveTo(x + w, 0); g.lineTo(x, 0); for (let i = 0; i <= 24; i++) { const v = i / 24 * h; g.lineTo(x - 4 - 4 * Math.sin(v * 0.035) - 2.5 * Math.sin(v * 0.09), v); } g.lineTo(x + w, h); } else { g.moveTo(0, y + h); for (let i = 0; i <= 40; i++) { const v = i / 40 * w; g.lineTo(v, y - 3 - 5 * Math.sin(v * 0.021 + 1) - 2.5 * Math.sin(v * 0.055)); } g.lineTo(w, y + h); }
    g.closePath(); g.fill(); g.restore();
  }
  function trayItems() {
    if (tab === 'light') return [{ auto: 1 }, ...Object.keys(STRINGS).map((k) => ({ str: k }))];
    if (tab === 'scene') return [...Object.keys(TREES).map((k, i) => ({ tree: k, name: tx.treec[i] })), { snow: 1, name: tx.snow }];
    return items(tab).map((k) => ({ k }));
  }
  function cell(o, x, y, w, h, name) {
    const r = Math.min(w, h - 18) / 2 - 3, cx = x + w / 2, cy = y + r + 5, on = (o.str && o.str === strSel) || (o.tree && o.tree === S.tree) || (o.snow && S.snow) || (o.k && (tab === 'top' && S.top ? S.top.k : chosen()) === o.k);
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = on ? '#ffe3e7' : '#dfe8f3'; g.fill(); if (on) { g.strokeStyle = RED; g.lineWidth = 2.5; g.stroke(); }
    if (o.k) { const b = ITEMS[o.k].box, bw = b[2] - b[0], bh = b[3] - b[1], s = (r * 1.86) / Math.max(bw, bh); put(g, o.k, color[tab], cx - (b[0] + bw / 2) * s, cy - (b[1] + bh / 2) * s, s); }
    else if (o.str) { g.save(); g.beginPath(); g.arc(cx, cy, r - 2, 0, TAU); g.clip(); g.fillStyle = '#17452f'; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.translate(cx, cy); const s = r / 62; g.scale(s, s); const pts = []; for (let i = 0; i <= 24; i++) pts.push([-68 + i * 5.7, -22 + Math.sin(i / 24 * Math.PI) * 30]); A.drawString(g, o.str, pts); if (STRINGS[o.str].light) { g.globalCompositeOperation = 'lighter'; A.bulbsOf(pts).forEach(([bx, by], i) => { const c = STRINGS[o.str].cols; g.drawImage(glowOf(c[i % c.length]), bx - 34, by - 20, 68, 68); }); } g.restore(); }
    else if (o.auto) { g.save(); g.translate(cx, cy); g.rotate(-0.7); g.fillStyle = INK; A.rr(g, -r * 0.62, -3, r * 1.05, 6, 3); g.fill(); g.restore(); A.starPath(g, cx + r * 0.36, cy - r * 0.34, r * 0.4, r * 0.17); g.fillStyle = '#eaa91f'; g.fill(); }
    else if (o.tree) { const s = (r * 1.6) / 1000; g.save(); g.beginPath(); g.arc(cx, cy, r - 2, 0, TAU); g.clip(); g.translate(cx, cy - r * 0.8); g.drawImage(thumb(o.tree), TB.x * s, TB.y * s, TB.w * s, TB.h * s); g.restore(); }
    else if (o.snow) { g.save(); g.translate(cx, cy); ln('#4b86c9', 2.4, () => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6, u = r * 0.6; g.moveTo(0, 0); g.lineTo(Math.cos(a) * u, Math.sin(a) * u); for (const d of [-0.45, 0.45]) { g.moveTo(Math.cos(a) * u * 0.6, Math.sin(a) * u * 0.6); g.lineTo(Math.cos(a + d) * u * 0.92, Math.sin(a + d) * u * 0.92); } } }); g.restore(); }
    text(name, cx, y + h - 8, 12.5, on ? RED : INK, on ? 700 : 500);
  }
  const thumbs = {}; function thumb(k) { if (thumbs[k]) return thumbs[k]; const c = mk(TB.w * 0.25 | 0, TB.h * 0.25 | 0), q = c.getContext('2d'); q.scale(0.25, 0.25); q.translate(-TB.x, -TB.y); A.drawPot(q); A.drawTree(q, k); return (thumbs[k] = c); }
  const nameOf = (o) => o.k ? ITEMS[o.k].name[li] : o.str ? STRINGS[o.str].name[li] : o.auto ? tx.auto : o.name;
  function tapCell(o, x, y) {
    if (o.k) { kind[tab] = o.k; hinted.ball = 1; flyIn(o.k, color[tab], x, y); snd.pick(); } else if (o.str) { strSel = o.str; snd.pick(); if (sel && sel.str) { const st = S.strings.find((s) => s.id === sel.str); if (st) { snap(); st.k = o.str; strDirty = true; save(); } } else if (!hinted.light) say(tx.hint2); } else if (o.auto) wrap(strSel);
    else if (o.tree) { snap(); S.tree = o.tree; paintIf(); snd.pick(); save(); } else if (o.snow) { S.snow = S.snow ? 0 : 1; if (!S.snow) flakes.length = 0; snd.pick(); save(); }
  }
  function drawTray(off) {
    const R = tray, L0 = trayItems(), sc = scroll[tab] || 0; g.save(); if (land) g.translate(off * (R.w + 24), 0); else g.translate(0, off * (R.h + 24)); snowPanel(R.x, R.y, R.w, R.h, land);
    const active = off < 0.05, H1 = (...a) => active && hit(...a), usable = R.w - (land ? ins.r : 0); let bx, by, bw, bh, cw, ch, max;
    if (land) {
      const th = Math.min(62, (H - ins.b - ins.t - 8) / TABS.length); TABS.forEach((t, i) => tabBtn(t, R.x + 2, ins.t + 4 + i * th, 56, th, H1));
      bx = R.x + 60; by = ins.t + 6; bw = usable - 66; const crow = tab === 'light' ? 52 : tab === 'scene' ? 4 : 80; bh = H - by - crow - ins.b; const cols = Math.max(2, Math.floor(bw / 84)); cw = bw / cols; ch = clamp(cw, 78, 104) + 12; max = Math.max(0, Math.ceil(L0.length / cols) * ch - bh);
      scroll[tab] = clamp(sc, 0, max); g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); L0.forEach((o, i) => { const x = bx + (i % cols) * cw, y = by + Math.floor(i / cols) * ch - scroll[tab]; if (y > by + bh || y + ch < by) return; cell(o, x, y, cw, ch - 4, nameOf(o)); }); g.restore();
      L0.forEach((o, i) => { const x = bx + (i % cols) * cw, y = by + Math.floor(i / cols) * ch - scroll[tab], y1 = Math.max(y, by), y2 = Math.min(y + ch, by + bh); if (y2 - y1 > 24) H1('c' + i, x, y1, cw, y2 - y1, null, { cell: o, cx: x + cw / 2, cy: y + ch / 2 }); });
      if (max > 4) { g.fillStyle = 'rgba(58,18,32,.25)'; A.rr(g, R.x + usable - 6, by + (scroll[tab] / (max + bh)) * bh, 3, bh * bh / (max + bh), 2); g.fill(); }
      bottomRow(bx, H - ins.b - crow, bw, crow, H1);
    } else {
      const tw = W / TABS.length; TABS.forEach((t, i) => tabBtn(t, i * tw, R.y + 2, tw, 48, H1));
      by = R.y + 52; bh = R.cell; cw = R.cell - 2; if (L0.length * cw + 16 < W) cw = Math.min((W - 16) / L0.length, 124); max = Math.max(0, L0.length * cw + 16 - W); scroll[tab] = clamp(sc, 0, max); const x0 = max ? 8 : (W - L0.length * cw) / 2;
      L0.forEach((o, i) => { const x = x0 + i * cw - scroll[tab]; if (x > W || x + cw < 0) return; cell(o, x, by, cw, bh, nameOf(o)); H1('c' + i, x, by, cw, bh, null, { cell: o, cx: x + cw / 2, cy: by + bh / 2 - 8 }); });
      if (max > 4) for (const [k, x] of [[scroll[tab] > 4, 0], [scroll[tab] < max - 4, W - 26]]) if (k) { const q = g.createLinearGradient(x, 0, x + 26, 0); q.addColorStop(x ? 1 : 0, 'rgba(243,247,252,1)'); q.addColorStop(x ? 0 : 1, 'rgba(243,247,252,0)'); g.fillStyle = q; g.fillRect(x, by, 26, bh); }
      bottomRow(8, by + bh + 3, W - 16, 48, H1);
    }
    if (drag && drag.id) { g.fillStyle = 'rgba(194,26,52,.94)'; if (land) g.fillRect(R.x, 0, R.w, H); else g.fillRect(0, R.y + 2, W, R.h); text(tx.bin, R.x + usable / 2, land ? H / 2 : R.y + R.h / 2 - ins.b / 2, 16, '#fff', 700); }
    g.restore(); return max;
  }
  function tabBtn(t, x, y, w, h, H1) { const on = t === tab; if (on) { A.rr(g, x + 3, y + 3, w - 6, h - 6, 14); g.fillStyle = RED; g.fill(); } text(tx[t], x + w / 2, y + h / 2 + 1, L === 'en' ? 12.5 : 15, on ? '#fff' : INK, on ? 700 : 600); H1('t' + t, x, y, w, h, () => { tab = t; sel = null; snd.pick(); if (t === 'light' && !hinted.light) say(tx.hint2); }); }
  function bottomRow(x, y, w, h, H1) {
    if (tab === 'light') { const n = 3, bw = Math.min(110, w / n), x0 = x + (w - bw * n) / 2;[tx.steady, tx.twinkle, tx.chase].forEach((m, i) => { const on = S.blink === i; A.rr(g, x0 + i * bw + 3, y + 5, bw - 6, h - 12, 18); g.fillStyle = on ? INK : '#dfe8f3'; g.fill(); text(m, x0 + i * bw + bw / 2, y + h / 2 - 0.5, 14, on ? '#fff' : INK, 600); H1('b' + i, x0 + i * bw, y, bw, h, () => { S.blink = i; snd.pick(); save(); }); }); return; }
    if (tab === 'scene') return; const n = land ? 5 : COLORS.length, rh = land ? 40 : h, cw = Math.min(w / n, 58), x0 = x + (w - cw * n) / 2, r = Math.min(cw / 2 - 2.5, 17);
    COLORS.forEach((c, i) => { const cx = x0 + cw * (i % n) + cw / 2, cy = y + Math.floor(i / n) * rh + rh / 2, on = color[tab] === i; if (on) { g.beginPath(); g.arc(cx, cy, r + 2.5, 0, TAU); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); } const q = g.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 1, cx, cy, r); q.addColorStop(0, A.lite(c, 0.6)); q.addColorStop(0.5, c); q.addColorStop(1, A.dark(c, 0.25)); g.beginPath(); g.arc(cx, cy, on ? r - 1.5 : r - 1, 0, TAU); g.fillStyle = q; g.fill(); H1('k' + i, x0 + cw * (i % n), y + Math.floor(i / n) * rh, cw, rh, () => { color[tab] = i; snd.pick(); const it = sel && S.items.find((o) => o.id === sel.id); if (it) { snap(); it.c = i; save(); } else if (tab === 'top' && S.top) { snap(); S.top.c = i; save(); } }); });
  }
  function drawUI() {
    ui = []; const e = lit;
    if (e < 1) {
      drawTray(e); g.save(); g.globalAlpha = 1 - e; const y = ins.t + 8, x = ins.l + 8, right = (land ? tray.x : W) - 8;
      if (!litGoal) {
        const gw = L === 'zh' ? 92 : 116; g.globalAlpha = (1 - e) * (hist.length ? 1 : 0.55); pill('undo', x, y, 44, 44, '', undo, 0, 'undo'); g.globalAlpha = 1 - e;
        pill('clear', x + 50, y, 44, 44, '', () => { if (S.items.length || S.strings.length || S.top) confirm = true; }, 0, 'clear');
        if (land && H < 420) { if (!opt.hostSound) pill('snd', x, y + 50, 44, 44, '', mute, 0, 'sound'); pill('go', x, H - ins.b - 52, gw, 44, tx.go, lightUp, 1, 'star'); } else { pill('go', right - gw, y, gw, 44, tx.go, lightUp, 1, 'star'); if (!opt.hostSound) pill('snd', right - gw - 50, y, 44, 44, '', mute, 0, 'sound'); }
        if (sel) selBar(); else if (!S.items.length && !S.strings.length && !S.top && !drag && !fly.length && !toast) bubble(tab === 'light' ? tx.hint2 : tab === 'top' ? tx.hint3 : tab === 'floor' ? tx.hint4 : tx.hint1, 0);
      }
      g.restore();
    }
    if (litGoal && e > 0.9 && !show) { const w1 = L === 'zh' ? 128 : 170, w2 = 96, m = opt.hostSound ? 0 : 52; let x = (W - w1 - w2 - m - 10) / 2, y = H - Math.max(ins.b, 10) - 52; if (land) { x = W - ins.r - w1 - 14; y -= 104; pill('back', x, y + 104, w1, 46, tx.back, backToWork, 0, 'back'); pill('photo', x, y + 52, w1, 46, tx.photo, photo, 1, 'photo'); if (m) pill('snd', x + w1 - 46, y, 46, 46, '', mute, 0, 'sound'); } else { pill('back', x, y, w1, 46, tx.back, backToWork, 0, 'back'); pill('photo', x + w1 + 10, y, w2, 46, tx.photo, photo, 1, 'photo'); if (m) pill('snd', x + w1 + w2 + 16, y, 46, 46, '', mute, 0, 'sound'); } }
    if (show && show.n > 0 && show.n < 4) { const u = ((show.t - 0.5) % 0.75) / 0.75, z = Math.min(W, H) * (0.34 + 0.1 * (1 - Math.min(1, u * 4))); g.save(); g.globalAlpha = clamp((1 - u) * 2.2, 0, 1); g.shadowColor = '#ffb84a'; g.shadowBlur = 30; text(String(show.n), W / 2, H * 0.44, z, '#fff3cf', 800); g.restore(); }
    if (toast) { g.save(); g.globalAlpha = clamp(Math.min(toast.t * 6, (2.4 - toast.t) * 3), 0, 1); bubble(toast.m, 0); g.restore(); }
    if (confirm) { ui = []; hit('scrim', 0, 0, W, H, () => { confirm = false; }); g.fillStyle = 'rgba(30,2,14,.55)'; g.fillRect(0, 0, W, H); const w = 280, h = 142, x = (W - w) / 2, y = (H - h) / 2; A.rr(g, x, y, w, h, 24); g.fillStyle = '#fff'; g.fill(); hit('box', x, y, w, h, () => { }); text(tx.clear, W / 2, y + 40, 18, INK, 700); pill('no', x + 16, y + 78, 118, 46, tx.no, () => { confirm = false; }, 0); pill('yes', x + 146, y + 78, 118, 46, tx.yes, clearAll, 1); }
  }
  function mute() { snd.muted = !snd.muted; if (!snd.muted && litGoal && !show) snd.startMusic(); try { store && store.setItem(KEY + '-mute', snd.muted ? '1' : ''); } catch { /* ignore */ } }
  function clearAll() { confirm = false; snap(); for (const it of S.items) if (ITEMS[it.k].cat !== 'floor') fall.push({ ...it, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 300, r: 0, vr: (Math.random() - 0.5) * 8, t: Math.random() * 0.3 }); S.items = []; S.strings = []; S.top = null; wind = null; sel = null; strDirty = true; snd.off(); save(); }
  function bubble(m, tail) { g.font = `600 15px ${FONT}`; const w = g.measureText(m).width + 32, cx = land ? tray.x / 2 : W / 2, y = land ? H - ins.b - (H < 420 ? 100 : 60) : tray.y - 56; g.save(); g.shadowColor = 'rgba(30,0,10,.4)'; g.shadowBlur = 10; A.rr(g, cx - w / 2, y, w, 40, 20); g.fillStyle = 'rgba(58,18,32,.94)'; g.fill(); if (tail && !land) { g.beginPath(); g.moveTo(cx - 8, y + 39); g.lineTo(cx, y + 48); g.lineTo(cx + 8, y + 39); g.fill(); } g.restore(); text(m, cx, y + 21, 15, '#fff'); }
  function selBar() {
    let x, y, f; if (sel.id) { const it = S.items.find((o) => o.id === sel.id); if (!it) { sel = null; return; } const fl = ITEMS[it.k].cat === 'floor'; [x, y] = toS(it.x, it.y + (fl ? -60 : 56) * it.s); const r = (fl ? 92 : 62) * it.s * cam.s; g.save(); g.setLineDash([6, 5]); g.lineDashOffset = -now * 14; g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.restore(); f = [['小', '−', () => { snap(); it.s = clamp(it.s * 0.85, 0.55, 2.2); snd.pick(); save(); }], ['大', '+', () => { snap(); it.s = clamp(it.s * 1.18, 0.55, 2.2); snd.pick(); save(); }], ['x', '', () => { snap(); S.items = S.items.filter((o) => o !== it); fall.push({ ...it, vx: 0, vy: -200, r: 0, vr: 3, t: 0.6 }); sel = null; snd.off(); save(); }]]; y -= r + 34; }
    else { const st = S.strings.find((o) => o.id === sel.str); if (!st) { sel = null; return; } [x, y] = toS(sel.x, sel.y); y -= 48; f = [['x', '', () => { snap(); S.strings = S.strings.filter((o) => o !== st); sel = null; strDirty = true; snd.off(); save(); }]]; }
    const w = f.length * 48 + 8, right = (land ? tray.x : W) - 8; x = clamp(x - w / 2, 8 + ins.l, right - w); y = Math.max(y - 24, ins.t + 58); g.save(); g.shadowColor = 'rgba(40,0,15,.4)'; g.shadowBlur = 12; A.rr(g, x, y, w, 48, 24); g.fillStyle = '#fff'; g.fill(); g.restore();
    f.forEach(([k, s, fn], i) => { const bx = x + 4 + i * 48; if (k === 'x') ICON.clear(bx + 24, y + 24, RED); else text(s, bx + 24, y + 25, 28, INK, 500); hit('s' + i, bx, y, 48, 48, fn); });
  }

  // ---- photo card
  function photo() { snd.shutter(); opt.onPhoto && opt.onPhoto(makePhoto()); }
  function makePhoto() {
    const w = 1080, h = 1440, m = 44, c = mk(w, h), q = c.getContext('2d'), ph = h - m - 210; q.fillStyle = '#fffaf2'; q.fillRect(0, 0, w, h); q.save(); q.beginPath(); q.rect(m, m, w - m * 2, ph); q.clip();
    const s = ph / 1370; world(q, { s, x: w / 2, y: m + 176 * s }, 0.86, 1, now); q.restore(); q.strokeStyle = '#d9a63b'; q.lineWidth = 3; q.strokeRect(m, m, w - m * 2, ph);
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = RED; q.font = `${L === 'zh' ? 118 : 96}px ${L === 'zh' ? '"Ma Shan Zheng"' : 'Fraunces'},${FONT}`; q.fillText(tx.cap, w / 2, h - 122); q.font = `600 32px Manrope,${FONT}`; q.fillStyle = INK; q.fillText(String(new Date().getFullYear()), w / 2, h - 38); return c;
  }

  // ---- input
  const at = (x, y) => { for (let i = ui.length; i--;) { const u = ui[i]; if (x >= u.x && x < u.x + u.w && y >= u.y && y < u.y + u.h) return u; } };
  const inTray = (x, y) => land ? x > tray.x - 6 : y > tray.y - 6;
  function pick(x, y) { const [wx, wy] = toW(x, y); let best = null, bd = 1e9; for (const it of S.items) { const fl = ITEMS[it.k].cat === 'floor', d = Math.hypot(it.x - wx, it.y + (fl ? -60 : 52) * it.s - wy), r = Math.max((fl ? 80 : 50) * it.s, 24 / cam.s); if (d < r && d < bd) { bd = d; best = it; } } return best; }
  function pickString(x, y) { const [wx, wy] = toW(x, y); let best = null, bd = 22 / cam.s; for (const st of S.strings) for (const sg of st.segs) for (const p of sg) { const d = Math.hypot(p[0] - wx, p[1] - wy); if (d < bd) { bd = d; best = st; } } return best; }
  const lift = () => (land ? 30 : 46);
  function down(id, x, y) {
    if (pd) return; snd.unlock(); const u = at(x, y); pd = { id, x, y, x0: x, y0: y, t: now, ui: u && u.id, u };
    if (u) { if (u.cell) pd.scr = scroll[tab] || 0; return; }
    if (inTray(x, y) && !litGoal) { pd.dead = 1; pd.scr = scroll[tab] || 0; return; }
    if (litGoal) { const [wx, wy] = toW(x, y); if (!show) { spark(wx, wy, 10); kick(wx, wy, 1.4); snd.place(wy); } pd.dead = 1; return; }
    const [wx, wy] = toW(x, y);
    if (tab === 'light' && inTree(wx, wy, -30)) { pd.draw = 1; return; }
    const it = pick(x, y); if (it) { pd.it = it; return; }
    if (S.top && Math.hypot(wx, wy + 78) < 105) { pd.top = 1; }
  }
  function move(id, x, y) {
    if (!pd || pd.id !== id) return; const dx = x - pd.x0, dy = y - pd.y0, far = Math.hypot(dx, dy); pd.x = x; pd.y = y; if (far > 7) pd.moved = 1;
    if (drag) { drag.x = x; drag.y = y - lift(); return; }
    if (drawing) { addPt(x, y); return; }
    if (!pd.moved) return;
    if (pd.u && pd.u.cell || (pd.dead && !litGoal)) {
      const out = land ? dx < -10 && Math.abs(dx) > Math.abs(dy) : dy < -10 && Math.abs(dy) > Math.abs(dx) * 0.8, c = pd.u && pd.u.cell;
      if (far < 13 && !pd.scrolling) return;
      if (c && c.k && ((out && !pd.scrolling) || !inTray(x, y))) { kind[tab] = c.k; drag = { k: c.k, c: color[tab], x, y: y - lift(), s: 1 }; hinted.ball = 1; snd.pick(); return; }
      if (c && c.str && !inTray(x, y)) { strSel = c.str; pd.draw = 1; }
      if (!pd.draw) { pd.scrolling = 1; scroll[tab] = (pd.scr || 0) - (land ? dy : dx); return; }
    }
    if (pd.draw) { const [wx, wy] = toW(x, y); if (inTree(wx, wy, -20)) { if (S.strings.length >= 24 || bulbCount() > 520) { say(tx.full); pd.draw = 0; return; } sel = null; drawing = { k: strSel, pts: [], n: 0 }; const [a, b] = toW(pd.x0, pd.y0); if (inTree(a, b, -30)) addPt(pd.x0, pd.y0); addPt(x, y); } return; }
    if (pd.it) { snap(); const it = pd.it; drag = { k: it.k, c: it.c, s: it.s, id: it.id, x, y: y - lift() }; S.items = S.items.filter((o) => o !== it); sel = null; snd.pick(); return; }
    if (pd.top) { snap(); drag = { k: S.top.k, c: S.top.c, s: 1, id: 'top', top: 1, x, y: y - lift() }; snd.pick(); }
  }
  function addPt(x, y) { let [wx, wy] = toW(x, y); wy = clamp(wy, 26, 962); const m = halfWidth(wy) - 2; wx = clamp(wx, -m, m); const P = drawing.pts, l = P[P.length - 1]; if (l) { const d = Math.hypot(wx - l[0], wy - l[1]); if (d < 7) return; const n = Math.max(1, Math.round(d / 14)); const k = 0.62; for (let i = 1; i <= n; i++) { const u = i / n; P.push([lerp(l[0], lerp(l[0], wx, n === 1 ? k : 1), u), lerp(l[1], lerp(l[1], wy, n === 1 ? k : 1), u)]); } drawing.n += d; if (drawing.n > 74) { drawing.n = 0; snd.step(Math.round((1 - wy / 1000) * 12)); kick(wx, wy, 0.3); } } else P.push([wx, wy]); }
  // the decoration a tap on the tree hangs: the one last used on this tab
  const chosen = () => kind[tab] || (kind[tab] = Object.keys(ITEMS).find((k) => ITEMS[k].cat === tab));
  function tapTree(x, y) {
    if (tab === 'light' || tab === 'scene') return false; const [wx, wy] = toW(x, y), k = chosen(), c = color[tab], on = wy > -20 && wy < 985 && Math.abs(wx) < halfWidth(Math.max(wy, 1)) + 14;
    if (tab === 'floor') { if (on && wy < 940) { flyIn(k, c, x, y); return true; } if (wy < 940 || Math.abs(wx) > 560) return false; snap(); land1(k, c, wx, wy + 50, 1); return true; }
    if (!on) return false; hinted.ball = 1; if (tab === 'top') { if (S.top) return false; flyIn(k, c, x, y); return true; }
    snap(); const hy = clamp(wy - 52, 26, 930), m = halfWidth(hy) - 8; hang(k, c, clamp(wx, -m, m), hy); return true;
  }
  function up(id, x, y, cancel) {
    if (!pd || pd.id !== id) return; const p = pd; pd = null;
    if (drawing) { const d = drawing; drawing = null; if (d.pts.length > 3) { snap(); let P = d.pts; for (let r = 0; r < 2; r++) P = P.map((q, i) => i && i < P.length - 1 ? [(P[i - 1][0] + q[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + q[1] * 2 + P[i + 1][1]) / 4] : q); S.strings.push({ id: uid(), k: d.k, segs: [P.map((q) => [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10])] }); strDirty = true; hinted.light = 1; save(); } return; }
    if (drag) {
      const d = drag; drag = null; const [wx, wy] = toW(d.x, d.y), cat = ITEMS[d.k].cat, oy = cat === 'floor' ? 60 * d.s : cat === 'top' ? 90 : -52 * d.s;
      if (cancel) { if (d.id && !d.top) land1(d.k, d.c, clamp(wx, -300, 300), clamp(wy + oy, 60, 1150), d.s, d.id); return; }
      if (inTray(x, y)) { if (d.top) S.top = null; if (d.id) { snd.off(); save(); } return; }
      if (!d.id) snap(); if (d.top && Math.hypot(wx, wy + 78) > 330) { S.top = null; fall.push({ k: d.k, c: d.c, x: wx, y: wy + oy, s: 1, vx: 0, vy: 0, r: 0, vr: 2, t: 0 }); snd.off(); save(); return; }
      land1(d.k, d.c, wx, wy + oy, d.s, d.id === 'top' ? 0 : d.id); return;
    }
    if (cancel || p.scrolling) return;
    if (p.u) { if (p.moved && Math.hypot(x - p.x0, y - p.y0) > 24) return; if (p.u.cell) tapCell(p.u.cell, p.u.cx, p.u.cy); else p.u.fn && p.u.fn(); return; }
    if (p.dead) return; if (p.it) { sel = { id: p.it.id }; kick(p.it.x, p.it.y, 0.8); snd.place(p.it.y); return; }
    const it = pick(x, y); if (it) { sel = { id: it.id }; snd.pick(); return; } if (!sel && Math.hypot(x - p.x0, y - p.y0) < 24 && tapTree(x, y)) return; const st = tab === 'light' && pickString(x, y); if (st) { const [a, b] = toW(x, y); sel = { str: st.id, x: a, y: b }; snd.pick(); return; }
    if (p.top) { swing.set('top', { a: 0.12, v: 2 }); spark(0, -80, 14); snd.top(); return; } sel = null;
  }

  // ---- frame
  function draw() {
    if (layerDirty) layers(); if (strDirty) paintStrings(); g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1;
    const dim = show ? lerp(0, 0.97, clamp(lit, 0, 1)) : lit * 0.8; world(g, { s: cam.s, x: cam.x, y: cam.y }, dim, power, now);
    drawUI();
    for (const f of fly) { const u = f.t, k = u * u * (3 - 2 * u), a = toS(...f.from), b = toS(...f.to), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - Math.sin(u * Math.PI) * 60, z = lerp(0.8, cam.s, k); put(g, f.k, f.c, x, y, z); }
    if (drag) { const cat = ITEMS[drag.k].cat, z = cam.s * drag.s * 1.12, oy = cat === 'floor' ? 60 : cat === 'top' ? 90 : -52; g.save(); g.globalAlpha = 0.96; put(g, drag.k, drag.c, drag.x, drag.y + oy * z, z); g.restore(); if (cat === 'top' && !inTray(drag.x, drag.y)) { const [x, y] = toS(0, -80); ln('rgba(255,236,170,.95)', 3, () => { g.setLineDash([7, 7]); g.arc(x, y, 100 * cam.s, 0, TAU); }); g.setLineDash([]); } }
  }
  let last = 0; function frame(t) { if (dead) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; step(dt); draw(); raf(frame); }
  const raf = opt.raf || ((f) => requestAnimationFrame(f));
  try { snd.muted = store ? store.getItem(KEY + '-mute') === '1' : false; } catch { /* ignore */ }
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const on = { pointerdown: (e) => { try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic */ } down(e.pointerId, ...pos(e)); }, pointermove: (e) => { for (const v of (e.getCoalescedEvents && drawing ? e.getCoalescedEvents() : [e])) move(e.pointerId, ...pos(v)); }, pointerup: (e) => up(e.pointerId, ...pos(e)), pointercancel: (e) => up(e.pointerId, ...pos(e), true), wheel: (e) => { scroll[tab] = (scroll[tab] || 0) + e.deltaY + e.deltaX; } };
  for (const k in on) canvas.addEventListener(k, on[k], { passive: true });
  resize(); raf(frame);
  return { resize, destroy() { dead = true; snd.stopMusic(); for (const k in on) canvas.removeEventListener(k, on[k]); }, makePhoto, setMuted(v) { if (snd.muted === v) return; snd.muted = v; if (!v && litGoal && !show) snd.startMusic(); }, debug: { get S() { return S; }, get ui() { return ui; }, toS: (x, y) => toS(x, y), step, draw, get tray() { return tray; }, get lit() { return lit; }, get cam() { return cam; } } };
}
