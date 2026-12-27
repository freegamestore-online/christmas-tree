// @ts-nocheck
// Small Web Audio synth: no audio files. Melodies are traditional and in the public domain.
export function createSound() {
  let ac = null, out = null, muted = false, timer = 0, loop = null;
  function ctx() {
    if (!ac) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return null; ac = new A(); out = ac.createGain(); out.gain.value = 0.55; const d = ac.createDelay(), f = ac.createGain(), w = ac.createGain(); d.delayTime.value = 0.21; f.gain.value = 0.28; w.gain.value = 0.25; out.connect(ac.destination); out.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume(); return ac;
  }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function tone(m, at = 0, len = 0.9, vol = 0.2, type = 'sine') {
    if (muted || !ctx()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05);
  }
  const chime = (m, at = 0, v = 0.16) => { tone(m, at, 1.3, v); tone(m + 12, at, 0.7, v * 0.45); tone(m + 19.02, at, 0.35, v * 0.25); };
  const PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88];
  const E = 0.5, SONGS = [
    { bpm: 176, n: 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4' },
    { bpm: 150, n: 'G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2' },
    { bpm: 92, n: 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:.5 D4 C4:5' },
  ];
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function play(i) {
    if (muted || !ctx()) return; const S = SONGS[i % SONGS.length]; let t = 0.05; const b = 60 / S.bpm;
    for (const w of S.n.split(' ')) { const [p, d = '1'] = w.split(':'), m = 12 * (+p[1] + 1) + N[p[0]], l = +d * b; tone(m + 12, t, 1.2, 0.11); tone(m + 24, t, 0.5, 0.04); if (l >= b) tone(m - 5, t, 0.8, 0.035, 'triangle'); t += l; }
    timer = setTimeout(() => loop !== null && play(++loop), (t + 1.2) * 1000);
  }
  function stopMusic() { clearTimeout(timer); loop = null; if (out && ac) { const o = out; o.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.3); const old = ac; ac = null; out = null; setTimeout(() => old.close && old.close(), 500); } }
  return {
    unlock: ctx, get muted() { return muted; }, set muted(v) { muted = v; if (v) stopMusic(); },
    place: (y) => chime(PENTA[Math.max(0, Math.min(12, Math.round((1 - y / 1000) * 12)))]),
    pick: () => tone(84, 0, 0.12, 0.06, 'triangle'), tick: () => chime(72, 0, 0.14), step: (k) => tone(PENTA[k % 13] + 12, 0, 0.25, 0.05),
    thud: () => { tone(40, 0, 0.18, 0.3, 'triangle'); chime(91, 0.02, 0.05); }, off: () => { tone(67, 0, 0.2, 0.09); tone(60, 0.08, 0.25, 0.09); },
    burst: () => [72, 76, 79, 84, 88, 91].forEach((m, i) => chime(m, i * 0.07, 0.15)), top: () => [72, 79, 84].forEach((m, i) => chime(m, i * 0.09)),
    shutter: () => { tone(96, 0, 0.05, 0.2, 'square'); tone(90, 0.09, 0.05, 0.2, 'square'); }, startMusic: () => { loop = 0; play(0); }, stopMusic,
  };
}
