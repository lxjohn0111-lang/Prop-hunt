// Client side of the hunters' Ready Room: a real mirror (you see yourself), the release countdown board,
// alarm beacons, the hat shelf and gun rack (showing your finish), and a shooting range with pop-up targets
// and a duck on a rail. Targets are local: every client knocks them down for any shot that crosses them.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { built, meshOf, GunView } from './guns.js';
import { HATS, SKINS, hatGeo } from './hunter.js';
import { getModel } from '../engine/models.js';
import { getMaterials } from '../engine/materials.js';

const TR = 0.27;  // target plate radius
export class LockerView {
  constructor(map, scene) {
    const L = this.L = map.locker;
    this.scene = scene;
    this.g = new THREE.Group(); scene.add(this.g);
    this.score = 0; this.streak = 0;
    // ---- mirror
    const M = L.mirror;
    this.mirror = new Reflector(new THREE.PlaneGeometry(M.w - 0.1, M.h - 0.1), { textureWidth: 640, textureHeight: Math.round(640 * M.h / M.w), color: '#c8cfd6', clipBias: 0.003 });
    this.mirror.position.set(M.x + 0.005, M.y, M.z); this.mirror.rotation.y = Math.PI / 2;
    this.g.add(this.mirror);
    this.onMirror = null;
    // never clone the game camera (it carries the first-person gun): copy just the camera itself
    const rc = new Map();
    this.mirror.getReflectionCamera = (camera) => { let c = rc.get(camera); if (!c) { c = new THREE.PerspectiveCamera(); c.copy(camera, false); rc.set(camera, c); } return c; };
    const orig = this.mirror.onBeforeRender;
    this.mirror.onBeforeRender = (r, s, c, ...rest) => {
      const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;   // reuse this frame's shadow maps
      if (this.onMirror) this.onMirror(true);
      orig.call(this.mirror, r, s, c, ...rest);
      if (this.onMirror) this.onMirror(false);
      r.shadowMap.autoUpdate = sm;
    };
    // ---- countdown board
    const B = L.board;
    this.cv = document.createElement('canvas'); this.cv.width = 512; this.cv.height = 96;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.board = new THREE.Mesh(new THREE.PlaneGeometry(B.w - 0.12, B.h - 0.06), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }));
    this.board.position.set(B.x, B.y, B.z - 0.008); this.board.rotation.y = Math.PI; this.g.add(this.board);
    this.lastText = '';
    // ---- alarm beacons
    this.beacons = [];
    for (const [x, y, z] of L.alarms) {
      const b = new THREE.Group(); b.position.set(x, y, z - 0.08);
      b.add(meshOf(built('beacon', (k) => { k.cyl(0.07, 0.08, 0.05, { y: 0.0, m: 'metal', c: '#2a2d31' }); k.cyl(0.06, 0.06, 0.14, { y: 0.09, m: 'glass', c: '#ff7a30' }); k.sphere(0.06, { y: 0.16, sy: 0.6, t0: 0, tl: Math.PI / 2, m: 'glass', c: '#ff7a30' }); })));
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.012), new THREE.MeshBasicMaterial({ color: '#ff9040', toneMapped: false }));
      core.position.y = 0.09; b.add(core); b.userData.core = core;
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.16), new THREE.MeshBasicMaterial({ color: '#ff7a30', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      beam.position.set(0.6, 0.09, 0); core.add(beam); b.userData.beam = beam;
      this.g.add(b); this.beacons.push(b);
    }
    // ---- hat shelf
    const HS = L.hatShelf; const perShelf = Math.ceil(HATS.length / HS.ys.length);
    HATS.forEach((_, i) => {
      const row = Math.floor(i / perShelf), col = i % perShelf;
      const hat = meshOf(built('hatshelf_' + i, (b) => b.at({ y: -0.205 }, () => hatGeo(b, i, SKINS[(i * 3) % SKINS.length]))));
      hat.position.set(HS.x - 0.02, HS.ys[row] + 0.002, HS.z0 + (HS.z1 - HS.z0) * (col + 0.5) / perShelf); hat.rotation.y = -Math.PI / 2 + (i % 2 ? 0.25 : -0.2);
      this.g.add(hat);
    });
    // ---- gun rack (rebuilt in the player's finish)
    this.rack = new THREE.Group(); this.g.add(this.rack); this.setFinish(0);
    // ---- targets + duck
    const T = getMaterials();
    const plateRes = built('target_plate', (b) => {
      b.cyl(TR, TR, 0.025, { rx: Math.PI / 2, m: 'paint', c: '#f4efe2', seg: 28 });
      for (const [r, c] of [[0.215, '#d0302a'], [0.16, '#f4efe2'], [0.105, '#d0302a'], [0.05, '#f4efe2'], [0.022, '#d0302a']]) b.cyl(r, r, 0.004, { rx: Math.PI / 2, z: -0.0135, m: 'paint', c, seg: 24 });
      b.cyl(0.03, 0.03, 0.06, { rz: Math.PI / 2, y: -TR - 0.02, m: 'steel', c: '#8a9298' });
      b.box(0.04, 0.05, 0.03, { y: -TR + 0.01, m: 'steel', c: '#5a6068' });
    });
    const postRes = built('target_post', (b) => { b.box(0.36, 0.08, 0.3, { y: 0.04, m: 'metal', c: '#3a3f45', bevel: 0.01 }); b.box(0.05, 0.82, 0.05, { y: 0.45, m: 'metal', c: '#4a4f55', bevel: 0.006 }); b.box(0.2, 0.04, 0.05, { y: 0.86, m: 'metal', c: '#4a4f55' }); });
    this.targets = L.targets.map(([x, z], i) => {
      const post = meshOf(postRes); post.position.set(x, 0, z); post.rotation.y = Math.PI / 2; this.g.add(post);
      const hinge = new THREE.Group(); hinge.position.set(x, 0.88, z); hinge.rotation.y = Math.PI / 2; this.g.add(hinge);
      const plate = meshOf(plateRes); plate.position.y = TR + 0.02; hinge.add(plate);
      return { x, y: 0.88 + TR + 0.02, z, hinge, down: 0, ang: 0, wob: 0 };
    });
    const duckM = getModel('rubber_duck');
    this.duck = new THREE.Group(); const dm = new THREE.Mesh(duckM.geo, T.uber); dm.castShadow = true; this.duck.add(dm); dm.scale.setScalar(2.6);
    this.duck.position.set(L.duck.x, L.duck.y, L.duck.z0); this.duck.rotation.y = 0; this.g.add(this.duck);
    this.duckS = { t: 0, down: 0, dir: 1 };
    this.t = 0;
  }
  setFinish(f) {
    if (this.rackFinish === f) return;
    this.rackFinish = f;
    this.rack.clear();
    const G = this.L.gunRack;
    ['smg', 'shotgun', 'revolver', 'wrench'].forEach((w, i) => {
      const g = new GunView(w, f);
      g.position.set(G.x0 + (G.x1 - G.x0) * (w === 'revolver' ? 0.82 : w === 'wrench' ? 0.82 : 0.4), G.y1 - (w === 'smg' ? 0.05 : w === 'shotgun' ? 0.55 : w === 'revolver' ? 0.12 : 0.62) - 0.15, G.z + 0.06);
      g.rotation.set(0, w === 'wrench' ? -Math.PI / 2 : Math.PI / 2, w === 'wrench' ? 0 : 0);
      this.rack.add(g);
    });
  }
  // ray test against standing targets + the duck; returns { t, i } (i = -1 for the duck)
  hitTest(o, d, tMax) {
    let best = null;
    for (let i = 0; i < this.targets.length; i++) {
      const T = this.targets[i]; if (T.down > 0) continue;
      if (Math.abs(d[0]) < 1e-5) continue;
      const t = (T.x - o[0]) / d[0]; if (t <= 0 || t > tMax || (best && t > best.t)) continue;
      const y = o[1] + d[1] * t, z = o[2] + d[2] * t;
      if (Math.hypot(y - T.y, z - T.z) < TR) best = { t, i, ring: Math.hypot(y - T.y, z - T.z) / TR };
    }
    if (this.duckS.down <= 0) {
      const p = this.duck.position, cx = p.x, cy = p.y + 0.22, cz = p.z;
      const ox = o[0] - cx, oy = o[1] - cy, oz = o[2] - cz, b = ox * d[0] + oy * d[1] + oz * d[2], c = ox * ox + oy * oy + oz * oz - 0.26 * 0.26, disc = b * b - c;
      if (disc > 0) { const t = -b - Math.sqrt(disc); if (t > 0 && t < tMax && (!best || t < best.t)) best = { t, i: -1, ring: 0 }; }
    }
    return best;
  }
  knock(h) {
    if (h.i === -1) { this.duckS.down = 2.6; this.score += 3; return { pts: 3, bull: true }; }
    const T = this.targets[h.i]; T.down = 2.4; const bull = h.ring < 0.2;
    this.score += bull ? 2 : 1;
    return { pts: bull ? 2 : 1, bull };
  }
  stationAt(x, z) {
    let best = null, bd = 1e9;
    for (const s of this.L.stations) { const d = Math.hypot(s.x - x, s.z - z); if (d < s.r && d < bd) { bd = d; best = s; } }
    return best;
  }
  contains(x, z) { const L = this.L; return x > L.x0 - 1 && x < L.x1 + 1 && z > L.z0 - 1 && z < L.z1 + 1; }
  update(dt, phase, tl, cam) {
    this.t += dt;
    const near = this.contains(cam.position.x, cam.position.z);
    this.mirror.visible = near;
    // board text
    const secs = phase === 'hide' ? Math.ceil(tl) : phase === 'load' ? Math.ceil(tl + 25) : 0;
    const txt = phase === 'hide' || phase === 'load' ? `RELEASE IN 0:${String(Math.max(0, secs)).padStart(2, '0')}` : phase === 'hunt' ? 'HUNT IN PROGRESS' : 'STAND BY';
    const blink = secs <= 5 && phase === 'hide' ? (Math.floor(this.t * 4) % 2) : 0;
    if (txt + blink !== this.lastText) {
      this.lastText = txt + blink;
      const g = this.cv.getContext('2d');
      g.fillStyle = '#0b0d10'; g.fillRect(0, 0, 512, 96);
      g.font = 'bold 62px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = secs <= 5 ? '#ff4020' : '#ffb020'; g.shadowBlur = 18;
      g.fillStyle = blink ? '#5a1a10' : secs <= 5 && phase === 'hide' ? '#ff5030' : '#ffc040';
      g.fillText(txt, 256, 52);
      this.tex.needsUpdate = true;
    }
    // beacons spin in the last seconds
    const alarm = phase === 'hide' && tl < 6;
    for (const b of this.beacons) {
      const c = b.userData.core; c.rotation.y += dt * (alarm ? 9 : 0.6);
      c.material.color.set(alarm ? (Math.sin(this.t * 20) > 0 ? '#ff5020' : '#ff9040') : '#5a3020');
      b.userData.beam.material.opacity = alarm ? 0.35 : 0;
    }
    // targets fall back and pop up again
    for (const T of this.targets) {
      if (T.down > 0) { T.down -= dt; T.ang = Math.min(Math.PI / 2, T.ang + dt * 14); if (T.down <= 0) T.wob = 1; }
      else { T.ang = Math.max(0, T.ang - dt * 5); T.wob = Math.max(0, T.wob - dt * 2); }
      T.hinge.rotation.z = -T.ang - Math.sin(this.t * 22) * 0.08 * T.wob;
    }
    // duck slides back and forth along its rail
    const D = this.duckS, L = this.L.duck;
    if (D.down > 0) { D.down -= dt; this.duck.rotation.x = Math.min(Math.PI / 2, this.duck.rotation.x + dt * 10); }
    else { this.duck.rotation.x = Math.max(0, this.duck.rotation.x - dt * 6); }
    D.t += dt * D.dir * (D.down > 0 ? 0 : 0.35);
    if (D.t > 1) { D.t = 1; D.dir = -1; } if (D.t < 0) { D.t = 0; D.dir = 1; }
    this.duck.position.z = L.z0 + (L.z1 - L.z0) * D.t; this.duck.rotation.y = D.dir > 0 ? Math.PI : 0;
    this.duck.position.y = L.y + Math.abs(Math.sin(this.t * 6)) * 0.02;
  }
  dispose() { this.g.removeFromParent(); if (this.mirror.getRenderTarget) this.mirror.getRenderTarget().dispose(); this.mirror.geometry.dispose(); this.board.geometry.dispose(); this.tex.dispose(); }
}
