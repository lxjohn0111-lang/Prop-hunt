// Hunter character (pest-control exterminator with a sprayer tank), weapons, grenade and the first-person view model.
// Everything is modelled with the same ModelBuilder DSL as the props, so it shares the hand-made indie look.
import * as THREE from 'three';
import { ModelBuilder } from '../engine/builder.js';
import { getMaterials } from '../engine/materials.js';

export const SKINS = [
  { name: 'Classic', suit: '#e0782f', acc: '#2d3a46', glove: '#3a3f45', mask: '#c9ccd0' },
  { name: 'Hazmat', suit: '#e8d43a', acc: '#2b2e33', glove: '#1e2124', mask: '#d8dadc' },
  { name: 'Mint', suit: '#5fc4a8', acc: '#24414a', glove: '#2b3a40', mask: '#e5ece8' },
  { name: 'Royal', suit: '#4b62c9', acc: '#e8c25a', glove: '#22284a', mask: '#d9dcef' },
  { name: 'Cherry', suit: '#c9384a', acc: '#2a2226', glove: '#2a2226', mask: '#f0e4e4' },
  { name: 'Grape', suit: '#7f4bb8', acc: '#f0a640', glove: '#2e2440', mask: '#e8e0f0' },
  { name: 'Stealth', suit: '#2f3438', acc: '#7a8a5a', glove: '#1b1d1f', mask: '#5c6266' },
  { name: 'Gold', suit: '#d8a93a', acc: '#5a3a1a', glove: '#3a2a1a', mask: '#fff2c8' },
];
export const HATS = ['Cap', 'Hard Hat', 'Beanie', 'Cowboy', 'Crown', 'Cone', 'Propeller', 'Chef'];

const geoCache = new Map();
function built(key, fn) {
  let g = geoCache.get(key); if (g) return g;
  const b = new ModelBuilder(key.length * 977 + 13);
  fn(b);
  g = b.finish({ center: false, ao: false });
  geoCache.set(key, g);
  return g;
}
// view-model copies: finer detail tiling + softer grain, because they are seen from a few centimetres away
const fineCache = new Map();
function fine(res) {
  let f = fineCache.get(res); if (f) return f;
  const tweak = (g) => {
    if (!g) return null;
    const c = g.clone();
    const uv = c.getAttribute('uv'); if (uv) { const a = uv.array; for (let i = 0; i < a.length; i += 2) if (a[i] > -500) { a[i] *= 2.6; a[i + 1] *= 2.6; } }
    const sf = c.getAttribute('surf'); if (sf) { const a = sf.array; for (let i = 2; i < a.length; i += 4) { const L = Math.floor(a[i] + 0.01); a[i] = L + (a[i] - L) * 0.45; } }
    return c;
  };
  f = { ...res, geo: tweak(res.geo), glass: tweak(res.glass) };
  fineCache.set(res, f);
  return f;
}
function meshOf(res, cast = true) {
  const M = getMaterials();
  const grp = new THREE.Group();
  if (res.geo) { const m = new THREE.Mesh(res.geo, M.uber); m.castShadow = cast; m.receiveShadow = true; grp.add(m); }
  if (res.glass) { const m = new THREE.Mesh(res.glass, M.glass); m.renderOrder = 2; grp.add(m); }
  return grp;
}

// ------------------------------------------------------------------ weapons (forward = -Z, grip at origin)
export function weaponGeo(id) {
  return built('w_' + id, (b) => {
    if (id === 'smg') {
      b.box(0.075, 0.09, 0.3, { y: 0.06, z: -0.08, m: 'plastic', c: '#e8862e', bevel: 0.012 });           // body
      b.box(0.08, 0.035, 0.22, { y: 0.115, z: -0.06, m: 'plastic', c: '#2d3a46', bevel: 0.01 });          // top rail
      b.cyl(0.018, 0.018, 0.2, { rx: Math.PI / 2, y: 0.07, z: -0.3, m: 'steel', c: '#9aa3ab' });          // barrel
      b.cyl(0.03, 0.022, 0.06, { rx: Math.PI / 2, y: 0.07, z: -0.42, m: 'metal', c: '#3a3f45' });         // nozzle
      b.torus(0.026, 0.006, { y: 0.07, z: -0.445, m: 'chrome', c: '#d0d4d8' });
      b.cyl(0.032, 0.032, 0.12, { rz: Math.PI / 2, x: 0.07, y: 0.075, z: -0.05, m: 'glass', c: '#7fe08a' }); // canister
      b.cyl(0.024, 0.024, 0.11, { rz: Math.PI / 2, x: 0.07, y: 0.075, z: -0.05, m: 'glow', c: '#59ff6a', e: 0.6 });
      b.cyl(0.034, 0.034, 0.015, { rz: Math.PI / 2, x: 0.135, y: 0.075, z: -0.05, m: 'metal', c: '#3a3f45' });
      b.box(0.05, 0.12, 0.05, { y: -0.03, z: 0.02, rx: 0.25, m: 'rubber', c: '#2a2d31', bevel: 0.01 });   // grip
      b.box(0.045, 0.1, 0.035, { y: -0.01, z: -0.14, rx: -0.1, m: 'rubber', c: '#2a2d31', bevel: 0.01 }); // fore grip
      b.box(0.04, 0.06, 0.14, { y: 0.06, z: 0.12, m: 'plastic', c: '#2d3a46', bevel: 0.01 });             // stock
      b.box(0.05, 0.09, 0.03, { y: 0.04, z: 0.2, m: 'rubber', c: '#2a2d31', bevel: 0.01 });
      b.box(0.012, 0.03, 0.012, { y: 0.145, z: -0.15, m: 'metal', c: '#3a3f45' });                         // sight
      b.box(0.081, 0.02, 0.1, { y: 0.03, z: -0.06, m: 'paint', c: '#2d3a46', tex: 'hazard_stripe', texFaces: 'side' });
    } else if (id === 'shotgun') {
      b.box(0.07, 0.08, 0.26, { y: 0.05, z: -0.06, m: 'metal', c: '#4a4f55', bevel: 0.01 });             // receiver
      for (const x of [-0.019, 0.019]) b.cyl(0.02, 0.02, 0.5, { rx: Math.PI / 2, x, y: 0.085, z: -0.42, m: 'steel', c: '#8f979e' });
      b.box(0.075, 0.02, 0.48, { y: 0.06, z: -0.42, m: 'metal', c: '#3a3f45' });
      b.box(0.08, 0.06, 0.16, { y: 0.045, z: -0.36, m: 'woodfine', c: '#8a5530', bevel: 0.012 });       // pump
      for (let i = 0; i < 4; i++) b.box(0.082, 0.004, 0.012, { y: 0.077, z: -0.42 + i * 0.03, m: 'woodfine', c: '#5e3a20' });
      b.box(0.05, 0.11, 0.05, { y: -0.03, z: 0.04, rx: 0.3, m: 'woodfine', c: '#8a5530', bevel: 0.01 });
      b.box(0.06, 0.08, 0.26, { y: 0.02, z: 0.2, rx: -0.12, m: 'woodfine', c: '#9a6238', bevel: 0.015 }); // stock
      b.box(0.064, 0.1, 0.025, { y: 0.0, z: 0.33, rx: -0.12, m: 'rubber', c: '#2a2422' });
      b.cyl(0.006, 0.006, 0.02, { x: 0, y: 0.11, z: -0.64, m: 'brass', c: '#e0b040' });
      b.box(0.02, 0.02, 0.06, { y: 0.1, z: -0.02, m: 'metal', c: '#2a2d31' });
      b.cyl(0.014, 0.014, 0.05, { rx: Math.PI / 2, x: 0.045, y: 0.05, z: -0.05, m: 'plastic', c: '#d03a2a' }); // shells
      b.cyl(0.014, 0.014, 0.05, { rx: Math.PI / 2, x: 0.045, y: 0.05, z: 0.01, m: 'plastic', c: '#d03a2a' });
    } else if (id === 'wrench') {
      b.box(0.04, 0.035, 0.5, { y: 0.02, z: -0.15, m: 'paint', c: '#c8322a', bevel: 0.01 });             // handle
      b.box(0.046, 0.04, 0.16, { y: 0.02, z: 0.06, m: 'rubber', c: '#1f2226', bevel: 0.012 });
      b.box(0.07, 0.06, 0.1, { y: 0.03, z: -0.43, m: 'steel', c: '#a2a9b0' });                          // jaw block
      b.box(0.05, 0.05, 0.13, { y: 0.075, z: -0.47, m: 'steel', c: '#b8bec4' });                         // upper jaw
      b.box(0.05, 0.03, 0.12, { y: -0.01, z: -0.48, m: 'steel', c: '#b8bec4' });                         // lower jaw
      b.cyl(0.022, 0.022, 0.06, { rz: Math.PI / 2, y: 0.03, z: -0.36, m: 'brass', c: '#d6a640' });      // adjuster
      for (let i = 0; i < 5; i++) b.box(0.052, 0.004, 0.006, { y: 0.05, z: -0.42 - i * 0.022, m: 'steel', c: '#6a7178' });
    } else if (id === 'nade') {
      b.cyl(0.035, 0.035, 0.1, { y: 0.05, m: 'paint', c: '#4caf50', bevel: 0.006 });
      b.cyl(0.036, 0.036, 0.02, { y: 0.03, m: 'paint', c: '#f2f2f2', tex: 'hazard_stripe', texFaces: 'side' });
      b.cyl(0.02, 0.03, 0.03, { y: 0.115, m: 'metal', c: '#5a6066' });
      b.box(0.012, 0.012, 0.09, { y: 0.13, z: 0.035, rx: -0.6, m: 'metal', c: '#9aa1a8' });
      b.torus(0.015, 0.003, { x: 0.03, y: 0.13, ry: Math.PI / 2, m: 'chrome', c: '#d8dcdf' });
    }
  });
}

// ------------------------------------------------------------------ hunter body parts
function partsFor(skin, hat) {
  const S = SKINS[skin % SKINS.length];
  const key = `h${skin % SKINS.length}_${hat % HATS.length}`;
  const torso = built(key + 't', (b) => {
    b.box(0.4, 0.5, 0.24, { y: 1.18, m: 'fabric', c: S.suit, bevel: 0.05 });                          // torso
    b.box(0.42, 0.08, 0.26, { y: 0.95, m: 'leather', c: '#3b2a1e', bevel: 0.02 });                     // belt
    b.box(0.07, 0.06, 0.03, { y: 0.95, z: -0.135, m: 'brass', c: '#d8a840' });
    for (const x of [-0.15, 0.15]) b.box(0.08, 0.1, 0.07, { x, y: 0.94, z: -0.11, m: 'leather', c: '#4a3524', bevel: 0.015 }); // pouches
    b.box(0.42, 0.1, 0.26, { y: 0.85, m: 'fabric', c: S.acc, bevel: 0.03 });                           // hips
    b.box(0.3, 0.16, 0.02, { y: 1.27, z: -0.125, m: 'paint', c: S.acc, bevel: 0.006 });               // chest patch
    b.cyl(0.04, 0.04, 0.005, { rx: Math.PI / 2, x: 0.08, y: 1.3, z: -0.137, m: 'paint', c: '#fff', e: 0.1 });
    // sprayer tank on the back
    b.cyl(0.11, 0.11, 0.42, { x: 0, y: 1.18, z: 0.2, m: 'paint', c: '#d8dde2', bevel: 0.02 });
    b.cyl(0.112, 0.112, 0.05, { y: 1.2, z: 0.2, m: 'paint', c: S.acc, tex: 'hazard_stripe', texFaces: 'side' });
    b.sphere(0.11, { y: 1.39, z: 0.2, sy: 0.5, m: 'paint', c: '#d8dde2' });
    b.cyl(0.03, 0.03, 0.05, { y: 1.45, z: 0.2, m: 'metal', c: '#3a3f45' });
    b.tube([[0.02, 1.46, 0.2], [0.12, 1.5, 0.12], [0.2, 1.3, 0.02], [0.22, 1.1, -0.06]], 0.018, { m: 'rubber', c: '#1f2226' });
    for (const x of [-0.12, 0.12]) b.box(0.05, 0.5, 0.02, { x, y: 1.2, z: 0.125, m: 'leather', c: '#3b2a1e' });
    b.cyl(0.07, 0.08, 0.06, { y: 1.45, m: 'fabric', c: S.acc });                                        // collar
  });
  const head = built(key + 'h', (b) => {
    b.sphere(0.135, { y: 0.13, sy: 1.08, m: 'plastic', c: '#e6b896', seg: 16 });                       // head
    b.box(0.22, 0.09, 0.08, { y: 0.07, z: -0.1, m: 'rubber', c: S.mask, bevel: 0.03 });                 // respirator
    for (const x of [-0.08, 0.08]) { b.cyl(0.04, 0.045, 0.05, { rx: Math.PI / 2, rz: x > 0 ? -0.5 : 0.5, x: x * 1.1, y: 0.05, z: -0.13, m: 'metal', c: '#3a3f45' }); b.cyl(0.03, 0.03, 0.005, { rx: Math.PI / 2, x: x * 1.1, y: 0.05, z: -0.157, m: 'metal', c: '#7a8288' }); }
    b.box(0.25, 0.06, 0.04, { y: 0.17, z: -0.115, m: 'rubber', c: '#2a2d31', bevel: 0.015 });           // goggles band
    for (const x of [-0.055, 0.055]) { b.cyl(0.045, 0.045, 0.04, { rx: Math.PI / 2, x, y: 0.17, z: -0.13, m: 'metal', c: '#3a3f45' }); b.cyl(0.036, 0.036, 0.01, { rx: Math.PI / 2, x, y: 0.17, z: -0.152, m: 'glass', c: '#9fe8ff' }); b.cyl(0.032, 0.032, 0.006, { rx: Math.PI / 2, x, y: 0.17, z: -0.148, m: 'glow', c: '#6ad8ff', e: 0.35 }); }
    b.box(0.26, 0.035, 0.24, { y: 0.17, m: 'rubber', c: '#2a2d31', bevel: 0.01 });
    const H = hat % HATS.length, hc = S.acc;
    if (H === 0) { b.sphere(0.145, { y: 0.2, sy: 0.6, t0: 0, tl: Math.PI / 2, m: 'fabric', c: S.suit }); b.box(0.2, 0.015, 0.12, { y: 0.21, z: -0.18, rx: 0.15, m: 'fabric', c: hc, bevel: 0.006 }); b.cyl(0.015, 0.015, 0.01, { y: 0.29, m: 'fabric', c: hc }); }
    if (H === 1) { b.sphere(0.16, { y: 0.21, sy: 0.75, t0: 0, tl: Math.PI / 2, m: 'gloss', c: '#f2c40c' }); b.cyl(0.19, 0.19, 0.015, { y: 0.21, m: 'gloss', c: '#f2c40c' }); b.box(0.03, 0.09, 0.3, { y: 0.27, m: 'gloss', c: '#f2c40c' }); b.cyl(0.03, 0.03, 0.03, { rx: Math.PI / 2, y: 0.26, z: -0.16, m: 'metal', c: '#333' }); b.cyl(0.024, 0.024, 0.005, { rx: Math.PI / 2, y: 0.26, z: -0.176, m: 'glow', c: '#fffbe0', e: 1.5 }); }
    if (H === 2) { b.sphere(0.148, { y: 0.19, sy: 0.85, t0: 0, tl: Math.PI / 2, m: 'knit', c: hc }); b.cyl(0.15, 0.15, 0.05, { y: 0.2, m: 'knit', c: S.suit }); b.sphere(0.04, { y: 0.33, m: 'knit', c: S.suit }); }
    if (H === 3) { b.cyl(0.25, 0.25, 0.015, { y: 0.22, m: 'leather', c: '#8a5a32', bevel: 0.006 }); b.cyl(0.11, 0.13, 0.13, { y: 0.29, m: 'leather', c: '#8a5a32' }); b.cyl(0.131, 0.131, 0.025, { y: 0.24, m: 'leather', c: '#3b2a1e' }); }
    if (H === 4) { b.cyl(0.12, 0.12, 0.08, { y: 0.25, m: 'gold', c: '#f0c040', caps: 'none' }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.cone(0.025, 0.06, { x: Math.cos(a) * 0.11, z: Math.sin(a) * 0.11, y: 0.32, m: 'gold', c: '#f0c040' }); b.sphere(0.014, { x: Math.cos(a) * 0.121, z: Math.sin(a) * 0.121, y: 0.27, m: 'gloss', c: i % 2 ? '#e0304a' : '#3070e0' }); } }
    if (H === 5) { b.box(0.22, 0.03, 0.22, { y: 0.215, m: 'rubber', c: '#ff6a1a' }); b.cone(0.09, 0.3, { rt: 0.012, y: 0.38, m: 'rubber', c: '#ff6a1a' }); b.cyl(0.066, 0.075, 0.05, { y: 0.33, m: 'paint', c: '#f2f2f2' }); }
    if (H === 6) { b.sphere(0.148, { y: 0.19, sy: 0.7, t0: 0, tl: Math.PI / 2, m: 'fabric', c: '#e03a3a', seg: 8 }); b.cyl(0.006, 0.006, 0.08, { y: 0.32, m: 'metal', c: '#888' }); for (let i = 0; i < 3; i++) b.box(0.15, 0.004, 0.04, { y: 0.36, ry: i * Math.PI * 2 / 3, x: Math.cos(-i * Math.PI * 2 / 3) * 0.075, z: Math.sin(-i * Math.PI * 2 / 3) * 0.075, m: 'plastic', c: ['#3a7ae0', '#f2c40c', '#3ab060'][i] }); }
    if (H === 7) { b.cyl(0.13, 0.13, 0.09, { y: 0.24, m: 'fabric', c: '#f8f8f6' }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b.sphere(0.07, { x: Math.cos(a) * 0.06, z: Math.sin(a) * 0.06, y: 0.34, m: 'fabric', c: '#ffffff' }); } }
  });
  const leg = built(key + 'l', (b) => {
    b.box(0.15, 0.48, 0.16, { y: -0.26, m: 'fabric', c: S.suit, bevel: 0.035 });
    b.box(0.13, 0.4, 0.14, { y: -0.66, m: 'fabric', c: S.suit, bevel: 0.03 });
    b.box(0.14, 0.08, 0.15, { y: -0.48, m: 'rubber', c: S.acc, bevel: 0.02 });                          // knee pad
    b.box(0.15, 0.13, 0.24, { y: -0.86, z: -0.03, m: 'leather', c: '#3a2a20', bevel: 0.035 });         // boot
    b.box(0.155, 0.03, 0.25, { y: -0.915, z: -0.03, m: 'rubber', c: '#1b1c1e', bevel: 0.01 });
  });
  const arms = built(key + 'a', (b) => {
    // two arms reaching forward to a gun held at the chest (shoulder pivot at origin)
    for (const s of [-1, 1]) {
      const sh = [s * 0.24, 0, 0];
      const hand = s > 0 ? [0.06, -0.14, -0.28] : [-0.03, -0.08, -0.46];
      const elbow = [s * 0.25, -0.22, -0.12];
      b.tube([sh, elbow, hand], 0.055, { m: 'fabric', c: S.suit, seg: 10 });
      b.sphere(0.07, { x: sh[0], y: sh[1], z: sh[2], m: 'fabric', c: S.suit });
      b.sphere(0.055, { x: hand[0], y: hand[1], z: hand[2], sx: 0.9, sz: 1.2, m: 'rubber', c: S.glove });
      b.cyl(0.062, 0.062, 0.06, { x: elbow[0] * 0.5 + hand[0] * 0.5, y: elbow[1] * 0.5 + hand[1] * 0.5, z: elbow[2] * 0.5 + hand[2] * 0.5, rx: Math.PI / 2.3, m: 'rubber', c: S.glove });
    }
  });
  return { torso, head, leg, arms };
}

export class HunterModel extends THREE.Group {
  constructor(skin = 0, hat = 0) {
    super();
    const P = partsFor(skin, hat);
    this.body = new THREE.Group(); this.add(this.body);
    this.torso = meshOf(P.torso); this.body.add(this.torso);
    this.headPivot = new THREE.Group(); this.headPivot.position.set(0, 1.47, 0); this.body.add(this.headPivot);
    this.headPivot.add(meshOf(P.head));
    this.legL = new THREE.Group(); this.legL.position.set(-0.11, 0.92, 0); this.legL.add(meshOf(P.leg)); this.body.add(this.legL);
    this.legR = new THREE.Group(); this.legR.position.set(0.11, 0.92, 0); this.legR.add(meshOf(P.leg)); this.body.add(this.legR);
    this.aim = new THREE.Group(); this.aim.position.set(0, 1.36, 0); this.body.add(this.aim);
    this.aim.add(meshOf(P.arms));
    this.gun = new THREE.Group(); this.gun.position.set(0.04, -0.12, -0.3); this.aim.add(this.gun);
    this.weapons = {};
    for (const w of ['smg', 'shotgun', 'wrench']) { const g = meshOf(weaponGeo(w)); g.visible = false; this.gun.add(g); this.weapons[w] = g; }
    this.setWeapon('smg');
    this.phase = 0; this.kick = 0; this.swing = 0;
  }
  setWeapon(w) { if (this.cur === w) return; this.cur = w; for (const k in this.weapons) this.weapons[k].visible = k === w; }
  fire(w) { if (w === 'wrench') this.swing = 1; else this.kick = 1; }
  update(dt, speed, onGround, pitch) {
    const k = Math.min(1, speed / 5);
    this.phase += dt * (4 + speed * 1.6) * (onGround ? 1 : 0.2);
    const sw = Math.sin(this.phase) * 0.7 * k;
    this.legL.rotation.x = onGround ? sw : 0.5; this.legR.rotation.x = onGround ? -sw : -0.2;
    this.body.position.y = onGround ? Math.abs(Math.cos(this.phase)) * 0.05 * k : 0.05;
    this.torso.rotation.y = Math.sin(this.phase) * 0.06 * k;
    this.aim.rotation.x = pitch * 0.9 + this.kick * 0.15 - this.swing * Math.sin(this.swing * Math.PI) * 1.2;
    this.headPivot.rotation.x = pitch * 0.6;
    this.kick = Math.max(0, this.kick - dt * 8); this.swing = Math.max(0, this.swing - dt * 3);
  }
}

// ------------------------------------------------------------------ first-person view model
// Rendered tiny and very close to the camera (VS scale) so it never pokes through walls.
export const VS = 0.12;
export class ViewModel extends THREE.Group {
  constructor(skin = 0) {
    super();
    const S = SKINS[skin % SKINS.length];
    this.rig = new THREE.Group(); this.add(this.rig);
    this.scale.setScalar(VS);
    this.guns = {};
    const hands = built('vh' + (skin % SKINS.length), (b) => {
      // right hand on grip, left hand on fore grip, sleeves to the bottom of the screen
      b.sphere(0.045, { x: 0.0, y: -0.02, z: 0.03, sx: 1.1, sy: 0.9, sz: 1.3, m: 'rubber', c: S.glove });
      b.tube([[0.0, -0.05, 0.06], [0.06, -0.18, 0.25], [0.1, -0.32, 0.45]], 0.05, { m: 'fabric', c: S.suit });
      b.cyl(0.052, 0.052, 0.05, { x: 0.02, y: -0.08, z: 0.1, rx: 1.0, m: 'rubber', c: S.acc });
      b.sphere(0.042, { x: -0.01, y: 0.0, z: -0.16, sx: 1.1, sy: 0.9, sz: 1.3, m: 'rubber', c: S.glove });
      b.tube([[-0.02, -0.03, -0.14], [-0.12, -0.16, 0.05], [-0.22, -0.32, 0.3]], 0.05, { m: 'fabric', c: S.suit });
      b.cyl(0.052, 0.052, 0.05, { x: -0.05, y: -0.08, z: -0.07, rx: 0.8, rz: 0.5, m: 'rubber', c: S.acc });
    });
    this.hands = meshOf(fine(hands), false); this.rig.add(this.hands);
    for (const w of ['smg', 'shotgun', 'wrench']) { const g = meshOf(fine(weaponGeo(w)), false); g.visible = false; this.rig.add(g); this.guns[w] = g; }
    this.nade = meshOf(fine(weaponGeo('nade')), false); this.nade.visible = false; this.nade.position.set(-0.08, 0.02, -0.12); this.rig.add(this.nade);
    this.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
    // muzzle flash: additive billboard star
    const fm = new THREE.MeshBasicMaterial({ map: flashTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ffd08a' });
    this.flash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), fm); this.flash.visible = false; this.flash.renderOrder = 5; this.rig.add(this.flash);
    this.basePos = new THREE.Vector3(0.22, -0.22, -0.47);
    this.position.copy(this.basePos).multiplyScalar(VS);
    this.t = 0; this.kick = 0; this.swap = 0; this.reload = 0; this.swing = 0; this.bobK = 0; this.flashT = 0; this.nadeT = 0;
    this.lag = new THREE.Vector2();
    this.setWeapon('smg');
  }
  setWeapon(w) {
    if (this.cur === w) return;
    this.cur = w; this.swap = 1;
    for (const k in this.guns) this.guns[k].visible = k === w;
    this.hands.visible = w !== 'wrench';
    this.muzzle = w === 'shotgun' ? new THREE.Vector3(0, 0.085, -0.7) : w === 'smg' ? new THREE.Vector3(0, 0.07, -0.47) : null;
  }
  fire() {
    if (this.cur === 'wrench') { this.swing = 1; return; }
    this.kick = this.cur === 'shotgun' ? 1.6 : 0.6;
    this.flashT = 0.05; this.flash.rotation.z = Math.random() * Math.PI;
    this.flash.scale.setScalar(this.cur === 'shotgun' ? 1.6 : 1);
  }
  throwNade() { this.nadeT = 0.5; }
  // world-space position of the muzzle (for tracers)
  muzzleWorld(out) {
    if (!this.muzzle) return null;
    return out.copy(this.muzzle).applyMatrix4(this.rig.matrixWorld);
  }
  update(dt, move, look, onGround, reloading) {
    this.t += dt;
    const sp = Math.min(1, move / 5);
    this.bobK += ((onGround ? sp : 0) - this.bobK) * Math.min(1, dt * 8);
    this.lag.x += (-look.x * 0.0009 - this.lag.x) * Math.min(1, dt * 10); this.lag.y += (-look.y * 0.0009 - this.lag.y) * Math.min(1, dt * 10);
    this.lag.clampScalar(-0.05, 0.05);
    const bx = Math.sin(this.t * 8.5) * 0.012 * this.bobK, by = -Math.abs(Math.cos(this.t * 8.5)) * 0.012 * this.bobK + Math.sin(this.t * 1.6) * 0.002;
    this.reload += ((reloading ? 1 : 0) - this.reload) * Math.min(1, dt * 8);
    this.swap = Math.max(0, this.swap - dt * 4);
    const r = this.rig;
    r.position.set(bx + this.lag.x, by + this.lag.y - this.swap * 0.25 - this.reload * 0.06 - this.nadeT * 0.3, this.kick * 0.05);
    r.rotation.set(this.kick * 0.12 + this.reload * 0.5 + this.swap * 0.6 - this.swing * Math.sin(this.swing * Math.PI) * 1.4, this.lag.x * 2, -this.reload * 0.4 + this.swing * 0.5 * Math.sin(this.swing * Math.PI));
    this.kick = Math.max(0, this.kick - dt * (this.cur === 'shotgun' ? 5 : 14));
    this.swing = Math.max(0, this.swing - dt * 3.2);
    this.nadeT = Math.max(0, this.nadeT - dt * 2); this.nade.visible = this.nadeT > 0.05;
    this.flashT -= dt;
    this.flash.visible = this.flashT > 0 && !!this.muzzle;
    if (this.muzzle) this.flash.position.copy(this.muzzle).add(new THREE.Vector3(0, 0, -0.06));
  }
}

let _flashTex = null;
export function flashTexture() {
  if (_flashTex) return _flashTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,240,1)'); grd.addColorStop(0.25, 'rgba(255,210,120,0.9)'); grd.addColorStop(1, 'rgba(255,120,20,0)');
  g.fillStyle = grd; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 12 : 32; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
  g.closePath(); g.fill();
  _flashTex = new THREE.CanvasTexture(c); _flashTex.colorSpace = THREE.SRGBColorSpace;
  return _flashTex;
}

export function grenadeMesh() { const g = meshOf(weaponGeo('nade')); return g; }
