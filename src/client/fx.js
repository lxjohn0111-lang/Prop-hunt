// Visual effects: chunky low-poly debris/confetti/sparks (instanced), soft smoke puffs, tracers, bullet decals,
// floating music notes for taunts and a camera-shake accumulator.
import * as THREE from 'three';
import { casingGeo } from './guns.js';
import { getMaterials } from '../engine/materials.js';

const MAXP = 900, MAXPUFF = 160, MAXTR = 48, MAXDEC = 160;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

function softTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); return t;
}
function noteTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.font = 'bold 52px "DejaVu Sans", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 8; g.strokeStyle = '#1b1b25'; g.strokeText('♪', 32, 34); g.fillStyle = '#fff'; g.fillText('♪', 32, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class FX {
  constructor(scene) {
    this.scene = scene;
    // debris / confetti / sparks
    const bg = new THREE.BoxGeometry(1, 1, 1);
    this.pm = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.0, emissive: '#000' }), MAXP);
    this.pm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 3), 3);
    this.pm.frustumCulled = false; this.pm.castShadow = false; this.pm.count = 0; scene.add(this.pm);
    this.glow = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ toneMapped: false }), 300);
    this.glow.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(300 * 3), 3);
    this.glow.frustumCulled = false; this.glow.count = 0; scene.add(this.glow);
    this.parts = []; this.sparkL = [];
    // puffs
    const pg = new THREE.PlaneGeometry(1, 1);
    this.puffM = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: softTex(), transparent: true, depthWrite: false, opacity: 0.42 }), MAXPUFF);
    this.puffM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXPUFF * 3), 3);
    this.puffM.frustumCulled = false; this.puffM.count = 0; this.puffM.renderOrder = 3; scene.add(this.puffM);
    this.puffs = [];
    // notes
    this.noteM = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: noteTex(), transparent: true, depthWrite: false }), 64);
    this.noteM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(64 * 3), 3);
    this.noteM.frustumCulled = false; this.noteM.count = 0; this.noteM.renderOrder = 4; scene.add(this.noteM);
    this.notes = [];
    // tracers
    this.trM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffe6a0', toneMapped: false, transparent: true, opacity: 0.9 }), MAXTR);
    this.trM.frustumCulled = false; this.trM.count = 0; scene.add(this.trM);
    this.tracers = [];
    // decals
    this.decM = new THREE.InstancedMesh(new THREE.CircleGeometry(0.035, 7), new THREE.MeshBasicMaterial({ color: '#1a1714', transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), MAXDEC);
    this.decM.frustumCulled = false; this.decM.count = 0; scene.add(this.decM);
    this.decals = []; this.decI = 0;
    this.shake = 0;
    // flash light (kept in the scene permanently so shader light counts never change)
    this.flashL = new THREE.PointLight('#ffc070', 0, 9, 2); scene.add(this.flashL); this.flashT = 0;
    // spent brass / shotgun shells that bounce on the floor and stay there for a while
    const U = getMaterials().uber;
    this.casM = { brass: new THREE.InstancedMesh(casingGeo('brass').geo, U, 96), shell: new THREE.InstancedMesh(casingGeo('shell').geo, U, 40) };
    for (const k in this.casM) { const m = this.casM[k]; m.frustumCulled = false; m.count = 0; m.castShadow = false; m.receiveShadow = true; scene.add(m); }
    this.cas = { brass: [], shell: [] }; this.onTink = null;
  }
  casing(k, x, y, z, vx, vy, vz, floor) {
    const L = this.cas[k]; if (L.length >= (k === 'shell' ? 40 : 96)) L.shift();
    L.push({ x, y, z, vx, vy, vz, floor, t: 0, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.PI / 2, wx: (Math.random() - 0.5) * 30, wy: (Math.random() - 0.5) * 20, wz: (Math.random() - 0.5) * 30, rest: false, b: 0 });
  }
  // ---------------------------------------------------------------- emitters
  debris(x, y, z, n, col, o = {}) {
    for (let i = 0; i < n; i++) {
      if (this.parts.length >= MAXP) this.parts.shift();
      const a = Math.random() * Math.PI * 2, up = o.up ?? 3, sp = (o.speed ?? 3) * (0.4 + Math.random() * 0.8);
      const c = Array.isArray(col) ? col[Math.floor(Math.random() * col.length)] : col;
      this.parts.push({ x, y, z, vx: Math.cos(a) * sp + (o.vx || 0), vy: up * (0.5 + Math.random()), vz: Math.sin(a) * sp + (o.vz || 0), rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - 0.5) * 20, wy: (Math.random() - 0.5) * 20, s: (o.size ?? 0.06) * (0.5 + Math.random()), sx: o.flat ? 1 : 1, sy: o.flat ? 0.15 : 1, life: (o.life ?? 1.2) * (0.6 + Math.random() * 0.6), t: 0, c: new THREE.Color(c), g: o.g ?? 14, flutter: !!o.flat, bounce: o.bounce ?? 0.35, floor: o.floor ?? (y - 3) });
    }
  }
  confetti(x, y, z, n = 40) { this.debris(x, y, z, n, ['#ff4d6d', '#ffd23f', '#3bceac', '#4d96ff', '#b388eb', '#ff8c42'], { flat: true, size: 0.08, speed: 3.5, up: 5, life: 2.2, g: 6 }); }
  sparks(x, y, z, n = 6, col = '#ffd27a', nx = 0, ny = 1, nz = 0) {
    for (let i = 0; i < n; i++) {
      if (this.sparkL.length >= 300) this.sparkL.shift();
      const sp = 3 + Math.random() * 5;
      this.sparkL.push({ x, y, z, vx: (nx + (Math.random() - 0.5) * 1.6) * sp, vy: (ny + (Math.random() - 0.3) * 1.6) * sp, vz: (nz + (Math.random() - 0.5) * 1.6) * sp, life: 0.12 + Math.random() * 0.2, t: 0, c: new THREE.Color(col).multiplyScalar(3), s: 0.02 + Math.random() * 0.02 });
    }
  }
  puff(x, y, z, n = 6, col = '#e8e4dc', o = {}) {
    for (let i = 0; i < n; i++) {
      if (this.puffs.length >= MAXPUFF) this.puffs.shift();
      const a = Math.random() * Math.PI * 2, sp = (o.speed ?? 1.2) * Math.random();
      this.puffs.push({ x: x + (Math.random() - 0.5) * (o.spread ?? 0.3), y: y + Math.random() * (o.spread ?? 0.3), z: z + (Math.random() - 0.5) * (o.spread ?? 0.3), vx: Math.cos(a) * sp, vy: (o.rise ?? 0.8) * (0.5 + Math.random()), vz: Math.sin(a) * sp, s0: (o.size ?? 0.5) * (0.6 + Math.random() * 0.6), grow: o.grow ?? 1.6, life: (o.life ?? 0.9) * (0.7 + Math.random() * 0.6), t: 0, c: new THREE.Color(col), rot: Math.random() * 6 });
    }
  }
  note(x, y, z) { if (this.notes.length >= 64) this.notes.shift(); const hue = Math.random(); this.notes.push({ x: x + (Math.random() - 0.5) * 0.4, y, z: z + (Math.random() - 0.5) * 0.4, t: 0, life: 1.6, c: new THREE.Color().setHSL(hue, 0.85, 0.65), ph: Math.random() * 6 }); }
  tracer(a, b, col) { if (this.tracers.length >= MAXTR) this.tracers.shift(); this.tracers.push({ a: a.clone ? a.clone() : new THREE.Vector3(...a), b: b.clone ? b.clone() : new THREE.Vector3(...b), t: 0, life: 0.07 }); }
  decal(x, y, z, nx, ny, nz) {
    const i = this.decI++ % MAXDEC;
    _v.set(nx, ny, nz); _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _v);
    _m.compose(new THREE.Vector3(x + nx * 0.004, y + ny * 0.004, z + nz * 0.004), _q, _s.setScalar(0.7 + Math.random() * 0.6));
    this.decM.setMatrixAt(i, _m); this.decM.count = Math.min(MAXDEC, Math.max(this.decM.count, i + 1)); this.decM.instanceMatrix.needsUpdate = true;
  }
  clearDecals() { this.decM.count = 0; this.decI = 0; }
  flash(x, y, z, k = 1, col = '#ffc070') { this.flashL.position.set(x, y, z); this.flashL.color.set(col); this.flashT = 0.06 * k; this.flashK = 6 * k; }
  explosion(x, y, z) {
    this.puff(x, y + 0.3, z, 18, '#3a3532', { size: 1.4, speed: 3, rise: 1.6, life: 1.6, spread: 1, grow: 2.2 });
    this.puff(x, y + 0.3, z, 10, '#ffb347', { size: 1.0, speed: 4, rise: 1, life: 0.35, spread: 0.6, grow: 2.5 });
    this.sparks(x, y + 0.3, z, 30, '#ffb347', 0, 0.8, 0);
    this.debris(x, y + 0.2, z, 24, ['#2b2b2b', '#5a4a3a', '#7a6a5a', '#4caf50'], { speed: 7, up: 7, size: 0.07, life: 1.6 });
    this.flash(x, y + 1, z, 4, '#ffb060');
    this.shake = Math.min(1.5, this.shake + 1);
  }
  // ---------------------------------------------------------------- update
  update(dt, camera) {
    // debris
    let n = 0;
    for (const p of this.parts) {
      p.t += dt; if (p.t >= p.life) continue;
      if (p.flutter) { p.vx *= 1 - dt * 1.8; p.vz *= 1 - dt * 1.8; p.vy = Math.max(p.vy - p.g * dt, -1.2); p.x += Math.sin(p.t * 7 + p.rx) * dt * 0.6; }
      else p.vy -= p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < p.floor) { p.y = p.floor; p.vy = -p.vy * p.bounce; p.vx *= 0.6; p.vz *= 0.6; p.wx *= 0.5; p.wy *= 0.5; }
      p.rx += p.wx * dt; p.ry += p.wy * dt;
      const k = Math.min(1, (p.life - p.t) * 3);
      _e.set(p.rx, p.ry, 0); _q.setFromEuler(_e);
      _m.compose(_v.set(p.x, p.y, p.z), _q, _s.set(p.s * k, p.s * p.sy * k, p.s * k));
      this.pm.setMatrixAt(n, _m); this.pm.setColorAt(n, p.c); n++;
    }
    this.parts = this.parts.filter((p) => p.t < p.life);
    this.pm.count = n; this.pm.instanceMatrix.needsUpdate = true; if (this.pm.instanceColor) this.pm.instanceColor.needsUpdate = true;
    // sparks (stretched along velocity)
    n = 0;
    for (const p of this.sparkL) {
      p.t += dt; if (p.t >= p.life) continue;
      p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      _v.set(p.vx, p.vy, p.vz); const sp = _v.length(); _v.normalize();
      _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _v);
      _m.compose(new THREE.Vector3(p.x, p.y, p.z), _q, _s.set(p.s, p.s, p.s + sp * 0.025));
      this.glow.setMatrixAt(n, _m); this.glow.setColorAt(n, p.c); n++;
      if (n >= 300) break;
    }
    this.sparkL = this.sparkL.filter((p) => p.t < p.life);
    this.glow.count = n; this.glow.instanceMatrix.needsUpdate = true; if (this.glow.instanceColor) this.glow.instanceColor.needsUpdate = true;
    // puffs (billboards)
    n = 0; const cq = camera.quaternion;
    for (const p of this.puffs) {
      p.t += dt; if (p.t >= p.life) continue;
      const f = p.t / p.life;
      p.vx *= 1 - dt * 2; p.vz *= 1 - dt * 2; p.vy *= 1 - dt * 1.2;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const s = p.s0 * (1 + f * p.grow);
      _q.copy(cq).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), p.rot + f));
      _m.compose(_v.set(p.x, p.y, p.z), _q, _s.set(s, s, s));
      _c.copy(p.c).multiplyScalar(1 - f * f);
      this.puffM.setMatrixAt(n, _m); this.puffM.setColorAt(n, _c); n++;
    }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    this.puffM.count = n; this.puffM.instanceMatrix.needsUpdate = true; if (this.puffM.instanceColor) this.puffM.instanceColor.needsUpdate = true;
    // notes
    n = 0;
    for (const p of this.notes) {
      p.t += dt; if (p.t >= p.life) continue;
      const f = p.t / p.life, s = 0.28 * Math.min(1, p.t * 6) * (1 - f * 0.5);
      _m.compose(_v.set(p.x + Math.sin(p.t * 4 + p.ph) * 0.15, p.y + p.t * 0.9, p.z), cq, _s.set(s, s, s));
      _c.copy(p.c).multiplyScalar(1 - f * f);
      this.noteM.setMatrixAt(n, _m); this.noteM.setColorAt(n, _c); n++;
    }
    this.notes = this.notes.filter((p) => p.t < p.life);
    this.noteM.count = n; this.noteM.instanceMatrix.needsUpdate = true; if (this.noteM.instanceColor) this.noteM.instanceColor.needsUpdate = true;
    // tracers
    n = 0;
    for (const t of this.tracers) {
      t.t += dt; if (t.t >= t.life) continue;
      const len = t.a.distanceTo(t.b); if (len < 0.05) continue;
      const k = t.t / t.life;
      const a = t.a.clone().lerp(t.b, k * 0.6), b = t.a.clone().lerp(t.b, Math.min(1, 0.3 + k));
      _v.subVectors(b, a); const l = _v.length(); _v.normalize();
      _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _v);
      _m.compose(a.clone().add(b).multiplyScalar(0.5), _q, _s.set(0.009, 0.009, l));
      this.trM.setMatrixAt(n++, _m);
    }
    this.tracers = this.tracers.filter((t) => t.t < t.life);
    this.trM.count = n; this.trM.instanceMatrix.needsUpdate = true;
    // casings
    for (const k in this.cas) {
      const L = this.cas[k], M = this.casM[k]; n = 0;
      for (const c of L) {
        c.t += dt;
        if (!c.rest) {
          c.vy -= 11 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
          c.rx += c.wx * dt; c.ry += c.wy * dt; c.rz += c.wz * dt;
          const r = k === 'shell' ? 0.011 : 0.005;
          if (c.y < c.floor + r) {
            c.y = c.floor + r;
            if (c.vy < -0.7 && c.b < 3 && this.onTink) this.onTink(k, c, Math.min(1, -c.vy / 4));
            c.vy = -c.vy * 0.38; c.vx *= 0.55; c.vz *= 0.55; c.wx *= 0.5; c.wy *= 0.6; c.wz *= 0.5; c.b++;
            if (Math.abs(c.vy) < 0.4 || c.b > 4) { c.rest = true; c.rx = Math.PI / 2; c.rz = 0; }
          }
          if (c.t > 4) c.rest = true;
        }
        const fade = c.t > 14 ? Math.max(0, 1 - (c.t - 14)) : 1;
        _e.set(c.rx, c.ry, c.rz); _q.setFromEuler(_e);
        _m.compose(_v.set(c.x, c.y - (1 - fade) * 0.02, c.z), _q, _s.set(fade, fade, fade));
        M.setMatrixAt(n++, _m);
      }
      this.cas[k] = L.filter((c) => c.t < 15);
      M.count = n; M.instanceMatrix.needsUpdate = true;
    }
    // flash light
    this.flashT -= dt; this.flashL.intensity = this.flashT > 0 ? this.flashK * 10 : 0;
    this.shake = Math.max(0, this.shake - dt * 2.5);
  }
  objects() { return [this.pm, this.glow, this.puffM, this.noteM, this.trM, this.decM, this.flashL, this.casM.brass, this.casM.shell]; }
  detach() { for (const o of this.objects()) if (o.parent) o.parent.remove(o); }
  attach(scene) { this.detach(); this.scene = scene; for (const o of this.objects()) scene.add(o); }
  clear() { this.parts = []; this.sparkL = []; this.puffs = []; this.notes = []; this.tracers = []; this.cas = { brass: [], shell: [] }; this.clearDecals(); }
}
