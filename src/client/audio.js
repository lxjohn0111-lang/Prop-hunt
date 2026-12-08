// Procedural WebAudio: every sound effect, taunt and music track is synthesized at runtime (no audio files).
const A = { ctx: null, master: null, sfx: null, music: null, comp: null, noise: null, muted: false, vol: { master: 0.8, sfx: 0.9, music: 0.45 }, listener: { x: 0, y: 0, z: 0 } };
export const Audio = A;

export function initAudio() {
  if (A.ctx) return A.ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  const ctx = A.ctx = new AC({ latencyHint: 'interactive' });
  A.comp = ctx.createDynamicsCompressor(); A.comp.threshold.value = -14; A.comp.ratio.value = 4; A.comp.connect(ctx.destination);
  A.master = ctx.createGain(); A.master.connect(A.comp);
  A.sfx = ctx.createGain(); A.sfx.connect(A.master);
  A.music = ctx.createGain(); A.music.connect(A.master);
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  A.noise = buf;
  applyVolumes();
  return ctx;
}
export function resumeAudio() { if (A.ctx && A.ctx.state !== 'running') A.ctx.resume(); }
export function applyVolumes() {
  if (!A.ctx) return;
  const t = A.ctx.currentTime;
  A.master.gain.setTargetAtTime(A.muted ? 0 : A.vol.master, t, 0.05);
  A.sfx.gain.setTargetAtTime(A.vol.sfx, t, 0.05);
  A.music.gain.setTargetAtTime(A.vol.music * 0.5, t, 0.2);
}
// muted while an ad plays, and while the CrazyGames "mute audio" setting is on (that one always wins)
export function setMuted(m) { A.adMuted = m; A.muted = !!(A.adMuted || A.platMuted); applyVolumes(); }
export function setPlatformMuted(m) { A.platMuted = !!m; A.muted = !!(A.adMuted || A.platMuted); applyVolumes(); }
export function setListener(x, y, z, yaw) {
  A.listener = { x, y, z };
  if (!A.ctx) return;
  const L = A.ctx.listener, t = A.ctx.currentTime;
  if (L.positionX) { L.positionX.setValueAtTime(x, t); L.positionY.setValueAtTime(y, t); L.positionZ.setValueAtTime(z, t); L.forwardX.setValueAtTime(-Math.sin(yaw), t); L.forwardY.setValueAtTime(0, t); L.forwardZ.setValueAtTime(-Math.cos(yaw), t); L.upX.setValueAtTime(0, t); L.upY.setValueAtTime(1, t); L.upZ.setValueAtTime(0, t); }
  else { L.setPosition(x, y, z); L.setOrientation(-Math.sin(yaw), 0, -Math.cos(yaw), 0, 1, 0); }
}

// ------------------------------------------------------------------ building blocks
function out(pos, vol = 1, dest) {
  const ctx = A.ctx, g = ctx.createGain(); g.gain.value = vol;
  if (pos) {
    // accepts [x,y,z] or {x,y,z}
    const px = pos.x ?? pos[0], py = pos.y ?? pos[1], pz = pos.z ?? pos[2];
    if (!Number.isFinite(px) || !Number.isFinite(py) || !Number.isFinite(pz)) { g.connect(dest || A.sfx); return g; }
    const dx = px - A.listener.x, dy = py - A.listener.y, dz = pz - A.listener.z;
    if (dx * dx + dy * dy + dz * dz > 70 * 70) return null;
    const p = ctx.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 2.5; p.rolloffFactor = 1.1; p.maxDistance = 80;
    if (p.positionX) { p.positionX.value = px; p.positionY.value = py; p.positionZ.value = pz; } else p.setPosition(px, py, pz);
    g.connect(p); p.connect(dest || A.sfx);
  } else g.connect(dest || A.sfx);
  return g;
}
function osc(dest, type, f0, t0, dur, { f1, vol = 0.3, a = 0.005, curve = 'exp', det = 0 } = {}) {
  const ctx = A.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.detune.value = det;
  if (f1) { if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur); else o.frequency.linearRampToValueAtTime(f1, t0 + dur); }
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
  return o;
}
function noise(dest, t0, dur, { type = 'bandpass', f = 1000, f1, q = 1, vol = 0.3, a = 0.002 } = {}) {
  const ctx = A.ctx, s = ctx.createBufferSource(); s.buffer = A.noise; s.loop = true;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q;
  if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(fl); fl.connect(g); g.connect(dest); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
}
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
// play a melody: notes [[midi|null, beats], ...]
function melody(dest, t0, notes, bpm, type = 'square', vol = 0.18, opts = {}) {
  const beat = 60 / bpm; let t = t0;
  for (const [n, b] of notes) {
    const d = b * beat;
    if (n !== null) {
      const o = osc(dest, type, NOTE(n), t, d * (opts.legato || 0.9), { vol, a: opts.a || 0.01, f1: opts.bend ? NOTE(n + opts.bend) : undefined, curve: 'lin' });
      if (opts.vib) { const l = A.ctx.createOscillator(), lg = A.ctx.createGain(); l.frequency.value = opts.vib; lg.gain.value = NOTE(n) * 0.02; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d); }
    }
    t += d;
  }
  return t;
}

// ------------------------------------------------------------------ sound effects
const SFX = {
  smg(d, t) { noise(d, t, 0.09, { f: 2400, f1: 600, q: 0.8, vol: 0.5 }); osc(d, 'square', 160, t, 0.07, { f1: 50, vol: 0.35 }); osc(d, 'sine', 90, t, 0.1, { f1: 40, vol: 0.4 }); },
  shotgun(d, t) { noise(d, t, 0.35, { type: 'lowpass', f: 3500, f1: 300, vol: 0.8 }); osc(d, 'sine', 120, t, 0.25, { f1: 35, vol: 0.7 }); noise(d, t + 0.02, 0.12, { f: 5000, q: 0.5, vol: 0.25 }); },
  pump(d, t) { noise(d, t, 0.05, { f: 1800, q: 3, vol: 0.35 }); noise(d, t + 0.12, 0.06, { f: 1200, q: 3, vol: 0.35 }); },
  swing(d, t) { noise(d, t, 0.22, { f: 500, f1: 2500, q: 2, vol: 0.25, a: 0.08 }); },
  clank(d, t) { for (const f of [820, 1290, 2140]) osc(d, 'triangle', f, t, 0.35, { vol: 0.15 }); noise(d, t, 0.05, { f: 3000, vol: 0.3 }); },
  reload(d, t) { noise(d, t, 0.04, { f: 2500, q: 4, vol: 0.3 }); noise(d, t + 0.35, 0.05, { f: 1600, q: 4, vol: 0.35 }); osc(d, 'square', 300, t + 0.36, 0.03, { vol: 0.08 }); },
  empty(d, t) { osc(d, 'square', 1200, t, 0.03, { vol: 0.12 }); },
  hitmark(d, t) { osc(d, 'triangle', 1800, t, 0.06, { vol: 0.25 }); osc(d, 'sine', 2600, t + 0.01, 0.05, { vol: 0.15 }); },
  thunk(d, t) { osc(d, 'sine', 180, t, 0.12, { f1: 70, vol: 0.5 }); noise(d, t, 0.06, { f: 800, q: 1, vol: 0.3 }); },
  plink(d, t) { osc(d, 'triangle', 900 + Math.random() * 600, t, 0.09, { vol: 0.12 }); noise(d, t, 0.03, { f: 4000, q: 2, vol: 0.12 }); },
  ricochet(d, t) { osc(d, 'sine', 3000, t, 0.25, { f1: 1200, vol: 0.06 }); },
  hurt(d, t) { osc(d, 'sawtooth', 220, t, 0.15, { f1: 120, vol: 0.18 }); noise(d, t, 0.1, { f: 600, vol: 0.2 }); },
  poof(d, t) { noise(d, t, 0.45, { type: 'lowpass', f: 1800, f1: 200, vol: 0.5, a: 0.01 }); for (let i = 0; i < 5; i++) osc(d, 'sine', NOTE(84 + i * 3), t + 0.05 + i * 0.04, 0.12, { vol: 0.08 }); },
  kill(d, t) { osc(d, 'square', NOTE(76), t, 0.08, { vol: 0.12 }); osc(d, 'square', NOTE(83), t + 0.07, 0.16, { vol: 0.12 }); },
  disguise(d, t) { osc(d, 'sine', 300, t, 0.25, { f1: 1400, vol: 0.25 }); noise(d, t, 0.25, { f: 3000, f1: 8000, q: 2, vol: 0.12 }); },
  jump(d, t) { osc(d, 'sine', 200, t, 0.12, { f1: 420, vol: 0.12 }); },
  land(d, t) { noise(d, t, 0.08, { type: 'lowpass', f: 500, vol: 0.3 }); },
  step(d, t) { noise(d, t, 0.05, { type: 'lowpass', f: 700 + Math.random() * 300, vol: 0.12 }); },
  propstep(d, t) { noise(d, t, 0.06, { f: 300 + Math.random() * 200, q: 3, vol: 0.12 }); },
  throw(d, t) { noise(d, t, 0.18, { f: 700, f1: 1800, q: 1.5, vol: 0.2, a: 0.05 }); },
  bounce(d, t) { osc(d, 'triangle', 600, t, 0.06, { f1: 300, vol: 0.12 }); },
  boom(d, t) { noise(d, t, 1.4, { type: 'lowpass', f: 2400, f1: 60, vol: 1.0, a: 0.005 }); osc(d, 'sine', 80, t, 0.9, { f1: 25, vol: 0.9 }); noise(d, t, 0.2, { f: 4000, vol: 0.4 }); },
  ui(d, t) { osc(d, 'triangle', 880, t, 0.05, { vol: 0.12 }); },
  uiok(d, t) { osc(d, 'triangle', 880, t, 0.06, { vol: 0.12 }); osc(d, 'triangle', 1320, t + 0.05, 0.08, { vol: 0.12 }); },
  beep(d, t) { osc(d, 'square', 880, t, 0.1, { vol: 0.1 }); },
  beephi(d, t) { osc(d, 'square', 1320, t, 0.3, { vol: 0.12 }); },
  siren(d, t) { const o = osc(d, 'sawtooth', 500, t, 1.6, { vol: 0.12, a: 0.05 }); o.frequency.setValueAtTime(500, t); for (let i = 0; i < 4; i++) { o.frequency.linearRampToValueAtTime(900, t + i * 0.4 + 0.2); o.frequency.linearRampToValueAtTime(500, t + i * 0.4 + 0.4); } },
  win(d, t) { melody(d, t, [[72, 0.5], [76, 0.5], [79, 0.5], [84, 1.5]], 220, 'square', 0.12); melody(d, t, [[60, 0.5], [64, 0.5], [67, 0.5], [72, 1.5]], 220, 'triangle', 0.15); },
  lose(d, t) { melody(d, t, [[67, 0.6], [66, 0.6], [65, 0.6], [64, 2]], 160, 'sawtooth', 0.08, { bend: -1 }); },
  levelup(d, t) { melody(d, t, [[72, 0.25], [76, 0.25], [79, 0.25], [84, 0.25], [88, 0.25], [91, 1]], 300, 'square', 0.1); },
  coin(d, t) { osc(d, 'square', NOTE(88), t, 0.06, { vol: 0.08 }); osc(d, 'square', NOTE(95), t + 0.06, 0.2, { vol: 0.08 }); },
  penalty(d, t) { osc(d, 'sawtooth', 140, t, 0.18, { vol: 0.15 }); },
  sting(d, t) { melody(d, t, [[62, 0.25], [65, 0.25], [69, 0.25], [74, 1]], 260, 'sawtooth', 0.1); },
  decoy(d, t) { osc(d, 'sine', 600, t, 0.2, { f1: 200, vol: 0.2 }); },
  pop(d, t) { osc(d, 'sine', 900, t, 0.08, { f1: 200, vol: 0.4 }); noise(d, t, 0.1, { f: 2000, vol: 0.3 }); },
  heart(d, t) { osc(d, 'sine', 72, t, 0.14, { f1: 38, vol: 0.9 }); osc(d, 'sine', 64, t + 0.2, 0.16, { f1: 34, vol: 0.6 }); },
  whiz(d, t) { noise(d, t, 0.17, { f: 5200, f1: 1500, q: 4, vol: 0.3, a: 0.02 }); osc(d, 'sine', 2600, t, 0.13, { f1: 900, vol: 0.05 }); },
  tick(d, t) { osc(d, 'sine', 1500, t, 0.03, { vol: 0.08 }); },
  // ---- gun handling foley
  revolver(d, t) { noise(d, t, 0.28, { type: 'lowpass', f: 5200, f1: 400, vol: 0.85 }); osc(d, 'sine', 140, t, 0.3, { f1: 38, vol: 0.75 }); noise(d, t + 0.01, 0.5, { f: 900, f1: 300, q: 0.6, vol: 0.12, a: 0.04 }); osc(d, 'triangle', 2200, t + 0.03, 0.4, { f1: 1500, vol: 0.03 }); },
  hammer(d, t) { noise(d, t, 0.02, { f: 4200, q: 6, vol: 0.18 }); osc(d, 'square', 1800, t, 0.015, { vol: 0.05 }); },
  magout(d, t) { noise(d, t, 0.05, { f: 1900, q: 5, vol: 0.35 }); osc(d, 'triangle', 420, t + 0.01, 0.06, { f1: 260, vol: 0.12 }); },
  magin(d, t) { noise(d, t, 0.03, { f: 2800, q: 6, vol: 0.4 }); noise(d, t + 0.05, 0.04, { f: 1400, q: 4, vol: 0.4 }); osc(d, 'square', 360, t + 0.05, 0.025, { vol: 0.1 }); },
  bolt(d, t) { noise(d, t, 0.04, { f: 2200, q: 5, vol: 0.35 }); noise(d, t + 0.09, 0.05, { f: 3200, q: 6, vol: 0.45 }); osc(d, 'square', 520, t + 0.09, 0.03, { vol: 0.1 }); },
  cylopen(d, t) { noise(d, t, 0.06, { f: 3000, q: 8, vol: 0.3 }); osc(d, 'triangle', 1500, t, 0.12, { f1: 1100, vol: 0.06 }); },
  cylclose(d, t) { noise(d, t, 0.04, { f: 2600, q: 6, vol: 0.45 }); osc(d, 'triangle', 900, t, 0.05, { vol: 0.12 }); for (let i = 0; i < 4; i++) noise(d, t + 0.08 + i * 0.05, 0.015, { f: 5000, q: 8, vol: 0.12 }); },
  shellin(d, t) { noise(d, t, 0.035, { f: 1700, q: 5, vol: 0.35 }); osc(d, 'triangle', 640, t + 0.01, 0.04, { f1: 420, vol: 0.1 }); },
  whoosh(d, t) { noise(d, t, 0.32, { f: 400, f1: 2600, q: 2.5, vol: 0.22, a: 0.1 }); noise(d, t + 0.18, 0.22, { f: 2200, f1: 600, q: 2.5, vol: 0.12, a: 0.05 }); },
  catch(d, t) { noise(d, t, 0.05, { type: 'lowpass', f: 900, vol: 0.35 }); noise(d, t, 0.02, { f: 3000, q: 4, vol: 0.12 }); },
  draw(d, t) { noise(d, t, 0.12, { f: 1200, f1: 3400, q: 3, vol: 0.12, a: 0.04 }); noise(d, t + 0.13, 0.03, { f: 2600, q: 6, vol: 0.25 }); },
  tink(d, t) { const f = 3200 + Math.random() * 1600; osc(d, 'sine', f, t, 0.14, { vol: 0.06 }); osc(d, 'sine', f * 1.51, t, 0.08, { vol: 0.03 }); },
  shelltink(d, t) { osc(d, 'triangle', 700 + Math.random() * 200, t, 0.1, { vol: 0.06 }); noise(d, t, 0.03, { type: 'lowpass', f: 900, vol: 0.1 }); },
  dryfire(d, t) { noise(d, t, 0.02, { f: 3500, q: 8, vol: 0.3 }); osc(d, 'square', 900, t, 0.02, { vol: 0.06 }); },
  ding(d, t) { osc(d, 'triangle', NOTE(91), t, 0.35, { vol: 0.12 }); osc(d, 'sine', NOTE(98), t, 0.25, { vol: 0.06 }); },
  bullseye(d, t) { osc(d, 'square', NOTE(84), t, 0.07, { vol: 0.08 }); osc(d, 'square', NOTE(88), t + 0.07, 0.07, { vol: 0.08 }); osc(d, 'square', NOTE(91), t + 0.14, 0.2, { vol: 0.09 }); },
  quack(d, t) { const o = osc(d, 'sawtooth', 560, t, 0.18, { f1: 380, vol: 0.25 }); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 3; o.disconnect(); const g = A.ctx.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(f); f.connect(g); g.connect(d); },
  alarm(d, t) { for (let i = 0; i < 2; i++) osc(d, 'square', i ? 660 : 880, t + i * 0.18, 0.16, { vol: 0.06 }); },
  release(d, t) { noise(d, t, 0.9, { type: 'lowpass', f: 300, f1: 2500, vol: 0.35, a: 0.2 }); osc(d, 'sawtooth', 70, t, 0.8, { f1: 140, vol: 0.18, a: 0.1 }); noise(d, t + 0.8, 0.15, { f: 1500, q: 2, vol: 0.4 }); },
  equip(d, t) { noise(d, t, 0.06, { f: 1500, q: 3, vol: 0.25 }); osc(d, 'triangle', 660, t + 0.04, 0.08, { vol: 0.1 }); osc(d, 'triangle', 990, t + 0.1, 0.1, { vol: 0.1 }); },
};
export function sfx(name, pos, vol = 1) {
  if (!A.ctx || A.muted) return;
  const f = SFX[name]; if (!f) return;
  const d = out(pos, vol); if (!d) return;
  f(d, A.ctx.currentTime + 0.005);
}

// ------------------------------------------------------------------ taunts (index matches shared/taunts.js)
const TAUNT_FX = [
  /* quack */ (d, t) => { for (let i = 0; i < 3; i++) { const o = osc(d, 'sawtooth', 520, t + i * 0.3, 0.2, { f1: 360, vol: 0.3 }); const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 3; o.disconnect(); o.connect(f); const g = A.ctx.createGain(); g.gain.setValueAtTime(0.4, t + i * 0.3); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.3 + 0.2); f.connect(g); g.connect(d); } },
  /* kazoo */ (d, t) => melody(d, t, [[67, 0.5], [72, 0.5], [71, 0.25], [69, 0.25], [67, 0.5], [64, 0.5], [67, 1]], 170, 'sawtooth', 0.12, { vib: 7 }),
  /* airhorn */ (d, t) => { for (const [s, l] of [[0, 0.25], [0.3, 0.25], [0.6, 0.9]]) for (const f of [466, 470, 587]) osc(d, 'sawtooth', f, t + s, l, { vol: 0.12, a: 0.01 }); },
  /* slide */ (d, t) => { osc(d, 'sine', 400, t, 0.6, { f1: 1600, vol: 0.25, curve: 'exp' }); osc(d, 'sine', 1600, t + 0.6, 0.7, { f1: 300, vol: 0.25 }); },
  /* boing */ (d, t) => { const o = osc(d, 'sine', 200, t, 0.8, { f1: 140, vol: 0.4 }); const l = A.ctx.createOscillator(), g = A.ctx.createGain(); l.frequency.value = 14; g.gain.setValueAtTime(90, t); g.gain.exponentialRampToValueAtTime(1, t + 0.8); l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + 0.8); },
  /* cuckoo */ (d, t) => { for (let i = 0; i < 2; i++) { osc(d, 'sine', NOTE(76), t + i * 0.6, 0.22, { vol: 0.3 }); osc(d, 'sine', NOTE(72), t + i * 0.6 + 0.25, 0.3, { vol: 0.3 }); } },
  /* chicken */ (d, t) => { melody(d, t, [[67, 0.25], [67, 0.25], [69, 0.25], [69, 0.25], [64, 0.25], [64, 0.25], [67, 0.5], [67, 0.25], [67, 0.25], [69, 0.25], [69, 0.25], [64, 0.25], [64, 0.25], [67, 0.5]], 190, 'square', 0.1); for (let i = 0; i < 4; i++) noise(d, t + i * 0.6, 0.05, { f: 2500, q: 5, vol: 0.2 }); },
  /* trombone */ (d, t) => melody(d, t, [[58, 0.8], [57, 0.8], [56, 0.8], [55, 2.2]], 150, 'sawtooth', 0.1, { vib: 5, bend: -0.5 }),
  /* organ */ (d, t) => { for (const n of [[62, 0], [65, 0], [69, 0], [61, 1], [64, 1], [68, 1]]) osc(d, 'square', NOTE(n[0]), t + n[1] * 1.2, 1.4, { vol: 0.05, a: 0.05 }); osc(d, 'sine', NOTE(38), t, 2.6, { vol: 0.15, a: 0.1 }); },
  /* doot */ (d, t) => { for (let i = 0; i < 2; i++) { const o = osc(d, 'sawtooth', NOTE(70), t + i * 0.45, 0.35, { vol: 0.16, a: 0.02 }); } noise(d, t, 0.9, { f: 600, q: 4, vol: 0.05 }); },
  /* whistle */ (d, t) => { osc(d, 'sine', 900, t, 0.35, { f1: 2400, vol: 0.2 }); osc(d, 'sine', 1400, t + 0.45, 0.6, { f1: 700, vol: 0.2 }); },
  /* cowbell */ (d, t) => { for (let i = 0; i < 6; i++) { osc(d, 'square', 560, t + i * 0.3, 0.25, { vol: 0.08 }); osc(d, 'square', 845, t + i * 0.3, 0.25, { vol: 0.08 }); } },
  /* fanfare */ (d, t) => { melody(d, t, [[67, 0.33], [67, 0.33], [67, 0.33], [72, 1.5]], 220, 'square', 0.1); melody(d, t, [[60, 0.33], [60, 0.33], [60, 0.33], [64, 1.5]], 220, 'sawtooth', 0.06); },
  /* meow */ (d, t) => { const o = osc(d, 'sawtooth', 500, t, 0.7, { vol: 0.2, a: 0.08 }); o.frequency.setValueAtTime(500, t); o.frequency.linearRampToValueAtTime(900, t + 0.25); o.frequency.linearRampToValueAtTime(420, t + 0.7); },
  /* burp */ (d, t) => { const o = osc(d, 'sawtooth', 90, t, 1.0, { f1: 60, vol: 0.35, a: 0.05 }); const l = A.ctx.createOscillator(), g = A.ctx.createGain(); l.frequency.value = 30; g.gain.value = 30; l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + 1); },
  /* banjo */ (d, t) => melody(d, t, [[67, 0.25], [71, 0.25], [74, 0.25], [79, 0.25], [74, 0.25], [71, 0.25], [67, 0.25], [62, 0.25], [67, 0.5], [79, 0.5]], 200, 'triangle', 0.2, { legato: 0.4, a: 0.002 }),
];
export function taunt(i, pos, vol = 1) {
  if (!A.ctx || A.muted) return;
  const f = TAUNT_FX[i % TAUNT_FX.length]; const d = out(pos, vol * 1.3); if (!d) return;
  f(d, A.ctx.currentTime + 0.01);
}

// ------------------------------------------------------------------ procedural music
const STYLES = {
  lobby:     { bpm: 112, key: 60, scale: [0, 2, 4, 7, 9], prog: [0, 5, 3, 4], bass: 'triangle', lead: 'square', drums: 'funk', swing: 0.12, leadVol: 0.05 },
  jazzy:     { bpm: 104, key: 62, scale: [0, 2, 3, 5, 7, 9, 10], prog: [1, 4, 0, 5], bass: 'triangle', lead: 'triangle', drums: 'brush', swing: 0.22, leadVol: 0.06, seventh: true },
  house:     { bpm: 92, key: 65, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0], bass: 'sine', lead: 'triangle', drums: 'soft', swing: 0.1, leadVol: 0.06 },
  market:    { bpm: 120, key: 64, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 1, 4], bass: 'triangle', lead: 'sine', drums: 'bossa', swing: 0, leadVol: 0.07, seventh: true },
  warehouse: { bpm: 96, key: 57, scale: [0, 3, 5, 7, 10], prog: [0, 0, 5, 4], bass: 'sawtooth', lead: 'square', drums: 'heavy', swing: 0, leadVol: 0.035 },
  school:    { bpm: 132, key: 67, scale: [0, 2, 4, 7, 9], prog: [0, 4, 5, 3], bass: 'square', lead: 'square', drums: 'chip', swing: 0, leadVol: 0.045 },
  diner:     { bpm: 150, key: 64, scale: [0, 2, 4, 7, 9], prog: [0, 0, 3, 0, 4, 3, 0, 4], bass: 'triangle', lead: 'sawtooth', drums: 'rock', swing: 0.18, leadVol: 0.04 },
  toys:      { bpm: 100, key: 72, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0], bass: 'sine', lead: 'sine', drums: 'none', swing: 0, leadVol: 0.08, bell: true },
  camp:      { bpm: 96, key: 62, scale: [0, 2, 4, 7, 9], prog: [0, 4, 5, 3], bass: 'triangle', lead: 'triangle', drums: 'soft', swing: 0.15, leadVol: 0.07, pluck: true },
  pirate:    { bpm: 126, key: 62, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 6, 5, 4], bass: 'triangle', lead: 'sawtooth', drums: 'shanty', swing: 0, leadVol: 0.045, triple: true },
  space:     { bpm: 110, key: 57, scale: [0, 2, 3, 7, 8], prog: [0, 5, 3, 6], bass: 'sawtooth', lead: 'square', drums: 'synth', swing: 0, leadVol: 0.035, arp: true },
  manor:     { bpm: 84, key: 57, scale: [0, 1, 3, 5, 7, 8, 11], prog: [0, 5, 3, 4], bass: 'sine', lead: 'square', drums: 'none', swing: 0, leadVol: 0.04, organ: true },
  museum:    { bpm: 92, key: 60, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 3, 4, 0], bass: 'triangle', lead: 'triangle', drums: 'brush', swing: 0.1, leadVol: 0.06, pluck: true },
};
const M = { style: null, timer: null, step: 0, next: 0, intensity: 0, seed: 1 };
export function playMusic(name) {
  if (!A.ctx) return;
  const alias = { office: 'jazzy', cozy: 'house', industrial: 'warehouse' };
  const st = STYLES[alias[name] || name] || STYLES.jazzy;
  if (M.style === st) return;
  M.style = st; M.step = 0; M.next = A.ctx.currentTime + 0.15; M.seed = (Math.random() * 1e9) | 0; M.motif = null;
  if (!M.timer) M.timer = setInterval(schedule, 60);
}
export function stopMusic() { M.style = null; }
export function setIntensity(v) { M.intensity = v; }
function rnd() { M.seed = (M.seed * 1664525 + 1013904223) >>> 0; return M.seed / 4294967296; }
function schedule() {
  const st = M.style; if (!st || !A.ctx || A.muted) return;
  const ctx = A.ctx, d = A.music;
  const spb = 60 / (st.bpm * (1 + M.intensity * 0.12)) / 2; // 8th notes
  const per = st.triple ? 6 : 8;
  while (M.next < ctx.currentTime + 0.25) {
    if (!M.motif) { M.motif = []; for (let i = 0; i < 16; i++) M.motif.push(rnd() < 0.62 ? Math.floor(rnd() * st.scale.length) + (rnd() < 0.3 ? st.scale.length : 0) : -1); }
    const s = M.step, bar = Math.floor(s / per), pos = s % per, t = M.next + (pos % 2 ? st.swing * spb : 0);
    const deg = st.prog[bar % st.prog.length];
    const root = st.key + st.scale[deg % st.scale.length] - 12;
    const sc = (i) => st.key + st.scale[((i % st.scale.length) + st.scale.length) % st.scale.length] + 12 * Math.floor(i / st.scale.length);
    // bass
    if (pos === 0 || pos === (st.triple ? 3 : 4) || (pos === 6 && rnd() < 0.4)) osc(d, st.bass, NOTE(root - 12 + (pos === 4 && rnd() < 0.3 ? 7 : 0)), t, spb * 1.6, { vol: 0.16, a: 0.01 });
    // chords
    if (pos === 0) {
      const ch = [0, 2, 4, st.seventh ? 6 : 7].map((k) => sc(deg + k));
      for (const n of ch) osc(d, st.organ ? 'square' : 'triangle', NOTE(n - 12), t, spb * per * 0.9, { vol: st.organ ? 0.018 : 0.03, a: 0.04 });
    }
    // lead
    const mi = M.motif[(s + bar * 3) % 16];
    if (st.arp) { const n = sc(deg + [0, 2, 4, 7][pos % 4]); osc(d, st.lead, NOTE(n), t, spb * 0.8, { vol: st.leadVol }); }
    else if (mi >= 0 && (bar % 4 !== 3 || pos < 4)) {
      const n = sc(deg + mi);
      if (st.bell) { osc(d, 'sine', NOTE(n + 12), t, spb * 3, { vol: st.leadVol, a: 0.002 }); osc(d, 'sine', NOTE(n + 24) * 1.003, t, spb * 1.5, { vol: st.leadVol * 0.3, a: 0.002 }); }
      else osc(d, st.lead, NOTE(n), t, spb * (st.pluck ? 0.6 : 0.9), { vol: st.leadVol, a: st.pluck ? 0.002 : 0.01 });
    }
    // drums
    const dr = st.drums;
    if (dr !== 'none') {
      const kick = dr === 'heavy' || dr === 'rock' || dr === 'synth' || dr === 'funk' || dr === 'chip' ? (pos === 0 || pos === 4 || (dr === 'funk' && pos === 5)) : dr === 'shanty' ? (pos === 0 || pos === 3) : dr === 'bossa' ? (pos === 0 || pos === 3 || pos === 4 || pos === 7) : pos === 0;
      if (kick) osc(d, 'sine', 120, t, 0.14, { f1: 45, vol: dr === 'soft' || dr === 'brush' ? 0.14 : 0.24 });
      const snare = dr === 'shanty' ? false : (pos === 2 || pos === 6);
      if (snare) noise(d, t, dr === 'brush' ? 0.16 : 0.1, { f: dr === 'chip' ? 6000 : 2200, q: 0.7, vol: dr === 'brush' ? 0.05 : 0.11 });
      if (pos % 2 === 1 || M.intensity > 0.5) noise(d, t, 0.03, { type: 'highpass', f: 8000, vol: 0.03 + M.intensity * 0.02 });
      if (dr === 'shanty' && (pos === 1 || pos === 2 || pos === 4 || pos === 5)) noise(d, t, 0.05, { f: 3000, q: 2, vol: 0.06 });
    }
    M.next += spb; M.step++;
    if (M.step % (per * 16) === 0) M.motif = null;
  }
}
