// Weapon models. Every gun is a body plus separately animated parts (magazine, bolt, pump, revolver crane +
// cylinder, hammer) so reloads and shots move real pieces. Gun space: grip at the origin, barrel along -Z, Y up.
// Nine paint finishes recolour the same models (cosmetic, bought in the locker room).
import * as THREE from 'three';
import { ModelBuilder } from '../engine/builder.js';
import { getMaterials } from '../engine/materials.js';

export const FINISHES = [
  { name: 'Factory', sw: ['#e8862e', '#2d3a46'] },
  { name: 'Woodland', sw: ['#5d6b3a', '#8a7a4a'], main: { m: 'paint', c: '#5d6b3a' }, dark: { m: 'paint', c: '#3a3324' }, acc: { m: 'paint', c: '#9a8a58' }, grip: { m: 'rubber', c: '#2e2a20' } },
  { name: 'Bubblegum', sw: ['#ff8fc8', '#6fd6c4'], main: { m: 'gloss', c: '#ff8fc8' }, dark: { m: 'gloss', c: '#6fd6c4' }, metal: { m: 'chrome', c: '#f4f4f8' }, grip: { m: 'rubber', c: '#fff1b8' }, acc: { m: 'gloss', c: '#fff1b8' }, glow: '#ff5ec4' },
  { name: 'Midnight', sw: ['#1e2331', '#8a6aff'], main: { m: 'matte', c: '#1e2331' }, dark: { m: 'matte', c: '#0f1118' }, metal: { m: 'metal', c: '#3b404c' }, grip: { m: 'rubber', c: '#15171c' }, acc: { m: 'paint', c: '#8a6aff' }, glow: '#8a6aff' },
  { name: 'Toxic', sw: ['#9ad83a', '#1d2a14'], main: { m: 'gloss', c: '#9ad83a' }, dark: { m: 'paint', c: '#1d2a14' }, grip: { m: 'rubber', c: '#2a3a1a' }, acc: { m: 'paint', c: '#1d2a14' }, glow: '#d4ff3a' },
  { name: 'Arctic', sw: ['#eef2f5', '#4a7ab8'], main: { m: 'paint', c: '#eef2f5' }, dark: { m: 'paint', c: '#4a7ab8' }, grip: { m: 'rubber', c: '#2c3e58' }, acc: { m: 'paint', c: '#4a7ab8' }, glow: '#7fd8ff' },
  { name: 'Retro', sw: ['#9a6238', '#d6a640'], main: { m: 'woodfine', c: '#9a6238' }, dark: { m: 'brass', c: '#c8963a' }, metal: { m: 'brass', c: '#d6a640' }, grip: { m: 'woodfine', c: '#6a3e20' }, acc: { m: 'brass', c: '#d6a640' }, glow: '#ffb040' },
  { name: 'Chrome', sw: ['#e2e6ea', '#6c747c'], main: { m: 'chrome', c: '#e2e6ea' }, dark: { m: 'steel', c: '#6c747c' }, metal: { m: 'chrome', c: '#f0f2f4' }, grip: { m: 'rubber', c: '#202226' }, acc: { m: 'steel', c: '#6c747c' }, glow: '#7fffd8' },
  { name: 'Gold Rush', sw: ['#e8b840', '#4a2a18'], main: { m: 'gold', c: '#e8b840' }, dark: { m: 'gold', c: '#b07a20' }, metal: { m: 'gold', c: '#f0c860' }, grip: { m: 'leather', c: '#4a2a18' }, acc: { m: 'gold', c: '#b07a20' }, glow: '#fff0a0' },
];
const BASE = {
  smg: { main: { m: 'plastic', c: '#e8862e' }, dark: { m: 'plastic', c: '#2d3a46' }, metal: { m: 'steel', c: '#9aa3ab' }, grip: { m: 'rubber', c: '#2a2d31' }, acc: { m: 'plastic', c: '#2d3a46' }, glow: '#59ff6a' },
  shotgun: { main: { m: 'metal', c: '#4a4f55' }, dark: { m: 'metal', c: '#2e3236' }, metal: { m: 'steel', c: '#8f979e' }, grip: { m: 'woodfine', c: '#8a5530' }, acc: { m: 'brass', c: '#d6a640' }, glow: '#ff6a3a' },
  revolver: { main: { m: 'steel', c: '#5a6068' }, dark: { m: 'metal', c: '#2a2d31' }, metal: { m: 'steel', c: '#9aa3ab' }, grip: { m: 'woodfine', c: '#7a4526' }, acc: { m: 'brass', c: '#d6a640' }, glow: '#ffd040' },
  wrench: { main: { m: 'paint', c: '#c8322a' }, dark: { m: 'rubber', c: '#1f2226' }, metal: { m: 'steel', c: '#a2a9b0' }, grip: { m: 'rubber', c: '#1f2226' }, acc: { m: 'brass', c: '#d6a640' }, glow: '#ffffff' },
  nade: { main: { m: 'paint', c: '#4caf50' }, dark: { m: 'metal', c: '#5a6066' }, metal: { m: 'chrome', c: '#d8dcdf' }, grip: { m: 'rubber', c: '#1f2226' }, acc: { m: 'paint', c: '#f2f2f2' }, glow: '#59ff6a' },
};
function palette(id, finish) {
  const b = BASE[id], f = FINISHES[finish % FINISHES.length] || FINISHES[0];
  return { main: f.main || b.main, dark: f.dark || b.dark, metal: f.metal || b.metal, grip: f.grip || b.grip, acc: f.acc || b.acc, glow: f.glow || b.glow };
}
const PI = Math.PI;

// ------------------------------------------------------------------ geometry cache
const cache = new Map();
export function built(key, fn) {
  let g = cache.get(key); if (g) return g;
  const b = new ModelBuilder(key.length * 977 + 13);
  fn(b);
  g = b.finish({ center: false, ao: false });
  cache.set(key, g);
  return g;
}
// view-model copies: finer detail tiling + softer grain, because they are seen from a few centimetres away
const fineCache = new Map();
export function fine(res) {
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
export function meshOf(res, cast = true) {
  const M = getMaterials();
  const grp = new THREE.Group();
  if (res.geo) { const m = new THREE.Mesh(res.geo, M.uber); m.castShadow = cast; m.receiveShadow = true; grp.add(m); }
  if (res.glass) { const m = new THREE.Mesh(res.glass, M.glass); m.renderOrder = 2; grp.add(m); }
  return grp;
}

// ------------------------------------------------------------------ models
// META: hand anchors etc. in gun space. grip/fore = hand centre; gripRx = rake of the grip; foreRot = left hand orientation
export const META = {
  smg: { grip: [0, -0.04, 0.04], gripRx: -0.28, fore: [0, -0.005, -0.21], foreRot: [0, 0, 0], muzzle: [0, 0.07, -0.47], eject: [0.036, 0.086, -0.05], sight: [0, 0.153, -0.044], pivot: [0, -0.005, -0.03], shell: 'brass' },
  shotgun: { grip: [0, -0.045, 0.06], gripRx: -0.35, fore: [0, 0.0, -0.36], foreRot: [PI / 2 - 0.1, 0, PI / 2], muzzle: [0, 0.075, -0.69], eject: [0.033, 0.062, -0.04], sight: [0, 0.1, -0.64], pivot: [0, -0.005, -0.02], shell: 'shell' },
  revolver: { grip: [0, -0.04, 0.038], gripRx: -0.32, fore: [-0.012, -0.07, 0.03], foreRot: [-0.3, 0.2, 0.2], muzzle: [0, 0.068, -0.27], eject: [0, 0.06, -0.045], sight: [0, 0.098, -0.2], pivot: [0, 0.0, -0.025], shell: 'brass' },
  wrench: { grip: [0, 0, 0.06], gripRx: -PI / 2, fore: null, muzzle: null, eject: null, sight: [0, 0.05, -0.3], pivot: [0, 0, 0.05] },
  nade: { grip: [0, 0.05, 0], gripRx: 0, fore: null, muzzle: null },
};

function smg(b, P) {
  const { main, dark, metal, grip, acc } = P;
  b.box(0.064, 0.082, 0.27, { y: 0.062, z: -0.075, ...main, bevel: 0.012 });                       // receiver
  b.box(0.05, 0.03, 0.12, { y: 0.014, z: -0.02, ...dark, bevel: 0.008 });                            // trigger housing
  b.box(0.054, 0.034, 0.062, { y: 0.008, z: -0.1, ...main, bevel: 0.008 });                          // magwell
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.box(0.004, 0.032, 0.011, { x: s * 0.0325, y: 0.072, z: -0.17 + i * 0.022, ...dark, bevel: 0.001 }); // vents
  b.box(0.066, 0.018, 0.075, { y: 0.036, z: -0.165, m: 'paint', c: '#ffffff', tex: 'hazard_stripe', texFaces: 'side', bevel: 0.002 });
  b.box(0.034, 0.016, 0.24, { y: 0.11, z: -0.08, ...dark, bevel: 0.004 });                          // top rail
  for (let i = 0; i < 9; i++) b.box(0.04, 0.006, 0.01, { y: 0.121, z: -0.185 + i * 0.024, ...dark, bevel: 0.001 });
  // reflex sight with a glowing dot
  b.box(0.042, 0.012, 0.06, { y: 0.124, z: -0.035, ...dark, bevel: 0.003 });
  for (const s of [-1, 1]) b.box(0.006, 0.044, 0.022, { x: s * 0.019, y: 0.152, z: -0.046, ...dark, bevel: 0.002 });
  b.box(0.044, 0.008, 0.026, { y: 0.177, z: -0.046, ...dark, bevel: 0.002 });
  b.box(0.032, 0.03, 0.003, { y: 0.153, z: -0.05, m: 'glass', c: '#a8e8ff' });
  b.sphere(0.0028, { y: 0.153, z: -0.046, m: 'glow', c: '#ff3030', e: 3 });
  // barrel shroud, ribs, nozzle
  b.cyl(0.024, 0.024, 0.15, { rx: PI / 2, y: 0.07, z: -0.285, ...main });
  for (let i = 0; i < 5; i++) b.torus(0.0245, 0.0032, { y: 0.07, z: -0.225 - i * 0.03, ...dark });
  b.cyl(0.012, 0.012, 0.08, { rx: PI / 2, y: 0.07, z: -0.385, ...metal });
  b.cyl(0.02, 0.016, 0.045, { rx: PI / 2, y: 0.07, z: -0.43, ...dark });
  b.torus(0.019, 0.004, { y: 0.07, z: -0.452, m: 'chrome', c: '#d0d4d8' });
  b.box(0.006, 0.024, 0.008, { y: 0.1, z: -0.35, ...dark });                                        // front sight
  // poison canister (right side)
  b.cyl(0.03, 0.03, 0.13, { rx: PI / 2, x: 0.062, y: 0.068, z: -0.07, m: 'glass', c: '#bfeacb' });
  b.cyl(0.024, 0.024, 0.118, { rx: PI / 2, x: 0.062, y: 0.066, z: -0.07, m: 'glow', c: P.glow, e: 0.8 });
  for (const z of [-0.136, -0.004]) b.cyl(0.033, 0.033, 0.014, { rx: PI / 2, x: 0.062, y: 0.068, z, ...dark });
  b.box(0.026, 0.026, 0.02, { x: 0.042, y: 0.068, z: -0.028, ...dark, bevel: 0.004 });
  b.box(0.026, 0.026, 0.02, { x: 0.042, y: 0.068, z: -0.112, ...dark, bevel: 0.004 });
  b.tube([[0.062, 0.068, -0.142], [0.055, 0.08, -0.18], [0.03, 0.08, -0.205]], 0.0055, { m: 'rubber', c: '#1f2226' });
  // pistol grip + guard + trigger
  b.at({ y: -0.045, z: 0.035, rx: -0.28 }, () => {
    b.box(0.044, 0.11, 0.05, { ...grip, bevel: 0.013 });
    for (let i = 0; i < 4; i++) b.box(0.046, 0.003, 0.046, { y: -0.03 + i * 0.02, ...dark, bevel: 0.001 });
  });
  b.box(0.008, 0.005, 0.055, { y: -0.018, z: -0.04, ...dark, bevel: 0.002 });
  b.box(0.008, 0.032, 0.005, { y: -0.004, z: -0.066, ...dark, bevel: 0.002 });
  b.box(0.005, 0.024, 0.006, { y: -0.003, z: -0.035, rx: 0.35, ...metal, bevel: 0.001 });
  b.box(0.003, 0.018, 0.042, { x: 0.0335, y: 0.086, z: -0.05, m: 'metal', c: '#141414', bevel: 0.001 }); // eject port
  // folding wire stock
  for (const s of [-1, 1]) b.tube([[s * 0.018, 0.08, 0.055], [s * 0.018, 0.077, 0.2]], 0.0055, { ...dark });
  b.box(0.052, 0.078, 0.016, { y: 0.046, z: 0.215, ...grip, bevel: 0.006 });
  b.box(0.04, 0.012, 0.012, { y: 0.083, z: 0.205, ...dark });
  // vertical fore grip
  b.box(0.028, 0.085, 0.03, { y: 0.005, z: -0.21, ...grip, bevel: 0.01 });
  b.box(0.034, 0.01, 0.036, { y: -0.038, z: -0.21, ...dark, bevel: 0.004 });
  b.box(0.012, 0.006, 0.02, { x: 0.025, y: 0.11, z: -0.11, ...acc, bevel: 0.002 });
}
function smgMag(b, P) {   // origin: top of the magazine at the magwell
  b.at({ rx: -0.1 }, () => {
    b.box(0.036, 0.15, 0.046, { y: -0.075, ...P.dark, bevel: 0.006 });
    b.box(0.042, 0.012, 0.052, { y: -0.153, ...P.main, bevel: 0.004 });
    for (let i = 0; i < 3; i++) b.cyl(0.004, 0.004, 0.002, { rz: PI / 2, x: 0.0185, y: -0.04 - i * 0.03, m: 'metal', c: '#111' });
    b.cyl(0.0045, 0.0045, 0.02, { rx: PI / 2, y: -0.002, z: -0.004, m: 'brass', c: '#e0b040' });
  });
}
function smgBolt(b, P) { b.box(0.014, 0.012, 0.028, { x: -0.006, ...P.metal, bevel: 0.002 }); b.sphere(0.008, { x: -0.016, ...P.dark }); }

function shotgun(b, P) {
  const { main, dark, metal, grip, acc } = P;
  b.box(0.06, 0.075, 0.22, { y: 0.05, z: -0.05, ...main, bevel: 0.01 });                          // receiver
  for (const s of [-1, 1]) for (const z of [-0.12, 0.02]) b.cyl(0.005, 0.005, 0.004, { rz: PI / 2, x: s * 0.0305, y: 0.05, z, ...acc });
  b.box(0.061, 0.028, 0.12, { y: 0.045, z: -0.05, ...dark, bevel: 0.002 });                        // side plates
  b.box(0.03, 0.012, 0.2, { y: 0.093, z: -0.05, ...dark, bevel: 0.003 });
  b.cyl(0.018, 0.018, 0.5, { rx: PI / 2, y: 0.075, z: -0.41, ...metal });                          // barrel
  b.cyl(0.016, 0.016, 0.4, { rx: PI / 2, y: 0.035, z: -0.36, ...metal });                          // magazine tube
  b.cyl(0.017, 0.017, 0.02, { rx: PI / 2, y: 0.035, z: -0.57, ...dark });
  b.box(0.042, 0.064, 0.022, { y: 0.055, z: -0.6, ...dark, bevel: 0.006 });                        // barrel clamp
  b.cyl(0.021, 0.021, 0.03, { rx: PI / 2, y: 0.075, z: -0.655, ...dark });
  b.sphere(0.005, { y: 0.097, z: -0.645, ...acc });                                                  // bead
  b.box(0.03, 0.01, 0.26, { y: 0.095, z: -0.33, ...dark, bevel: 0.002 });                           // heat shield
  for (let i = 0; i < 7; i++) b.box(0.034, 0.005, 0.01, { y: 0.1, z: -0.44 + i * 0.035, ...dark, bevel: 0.001 });
  b.box(0.002, 0.026, 0.05, { x: 0.031, y: 0.062, z: -0.04, m: 'metal', c: '#141414' });           // eject port
  b.at({ y: 0.02, z: 0.2, rx: -0.12 }, () => {                                                       // stock
    b.box(0.05, 0.085, 0.26, { ...grip, bevel: 0.016 });
    b.box(0.054, 0.095, 0.026, { z: 0.14, m: 'rubber', c: '#2a2422', bevel: 0.01 });
    b.box(0.007, 0.05, 0.13, { x: -0.028, y: 0.005, z: -0.01, m: 'leather', c: '#3b2a1e', bevel: 0.003 });
    for (let i = 0; i < 4; i++) { b.cyl(0.0105, 0.0105, 0.046, { x: -0.035, y: 0.008, z: -0.055 + i * 0.03, m: 'plastic', c: '#d03a2a' }); b.cyl(0.011, 0.011, 0.012, { x: -0.035, y: -0.02, z: -0.055 + i * 0.03, m: 'brass', c: '#e0b040' }); }
  });
  b.at({ y: -0.03, z: 0.06, rx: -0.35 }, () => b.box(0.042, 0.1, 0.046, { ...grip, bevel: 0.014 })); // wrist
  b.box(0.008, 0.005, 0.06, { y: -0.004, z: -0.02, ...dark, bevel: 0.002 });
  b.box(0.008, 0.03, 0.005, { y: 0.008, z: -0.05, ...dark, bevel: 0.002 });
  b.box(0.005, 0.022, 0.006, { y: 0.01, z: -0.02, rx: 0.35, ...metal });
}
function shotgunPump(b, P) {   // origin: centre of the pump
  b.box(0.062, 0.05, 0.16, { ...P.grip, bevel: 0.014 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.box(0.004, 0.032, 0.008, { x: s * 0.031, z: -0.06 + i * 0.03, ...P.dark, bevel: 0.001 });
  for (const s of [-1, 1]) b.box(0.004, 0.006, 0.18, { x: s * 0.02, y: 0.012, z: 0.12, ...P.metal });
}

function revolver(b, P) {
  const { main, dark, metal, grip, acc } = P;
  b.box(0.032, 0.06, 0.1, { y: 0.05, z: -0.035, ...main, bevel: 0.009 });                          // frame
  b.box(0.026, 0.014, 0.075, { y: 0.091, z: -0.045, ...main, bevel: 0.004 });                      // top strap
  b.box(0.03, 0.05, 0.02, { y: 0.058, z: -0.09, ...main, bevel: 0.006 });                           // barrel lug
  b.cyl(0.012, 0.012, 0.17, { rx: PI / 2, y: 0.068, z: -0.18, ...main });                          // barrel
  b.box(0.014, 0.01, 0.17, { y: 0.082, z: -0.18, ...main, bevel: 0.003 });                          // rib
  b.cyl(0.0095, 0.0095, 0.14, { rx: PI / 2, y: 0.048, z: -0.17, ...main });                        // ejector shroud
  b.torus(0.011, 0.0022, { y: 0.068, z: -0.265, ...metal });
  b.box(0.004, 0.016, 0.014, { y: 0.094, z: -0.25, ...main, bevel: 0.001 });                        // front sight
  b.box(0.0045, 0.006, 0.01, { y: 0.1, z: -0.25, m: 'paint', c: '#ff7a20', e: 0.3 });
  for (const s of [-1, 1]) b.box(0.006, 0.01, 0.01, { x: s * 0.007, y: 0.1, z: -0.012, ...main, bevel: 0.001 }); // rear notch
  b.box(0.0315, 0.03, 0.03, { y: 0.07, z: 0.005, ...main, bevel: 0.006 });                         // recoil shield
  b.box(0.03, 0.05, 0.042, { y: 0.018, z: 0.014, ...main, bevel: 0.008 });                          // grip frame
  b.at({ y: -0.036, z: 0.034, rx: -0.32 }, () => {                                                   // grip
    b.box(0.036, 0.105, 0.046, { ...grip, bevel: 0.016 });
    for (const s of [-1, 1]) { b.cyl(0.009, 0.009, 0.003, { rz: PI / 2, x: s * 0.019, y: 0.01, ...acc }); b.cyl(0.004, 0.004, 0.004, { rz: PI / 2, x: s * 0.0195, y: 0.01, ...dark }); }
    b.box(0.012, 0.11, 0.012, { z: 0.026, ...main, bevel: 0.004 });
    b.box(0.038, 0.012, 0.05, { y: -0.055, ...main, bevel: 0.004 });
  });
  b.box(0.007, 0.005, 0.045, { y: 0.006, z: -0.03, ...main, bevel: 0.002 });                        // guard
  b.box(0.007, 0.028, 0.005, { y: 0.018, z: -0.052, ...main, bevel: 0.002 });
  b.at({ y: 0.012, z: -0.024, rx: 0.3 }, () => b.box(0.005, 0.024, 0.006, { ...metal, bevel: 0.001 }));
  b.box(0.012, 0.006, 0.008, { x: -0.018, y: 0.05, z: -0.005, ...metal });                          // latch
}
function revolverCyl(b, P) {   // origin: cylinder axis centre, axis along Z
  b.cyl(0.022, 0.022, 0.056, { rx: PI / 2, ...P.metal, seg: 18 });
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * PI * 2 + PI / 6;
    b.box(0.006, 0.004, 0.036, { x: Math.cos(a) * 0.022, y: Math.sin(a) * 0.022, rz: a + PI / 2, ...P.dark, bevel: 0.001 }); // flutes
    const ca = i / 6 * PI * 2, cx = Math.cos(ca) * 0.0125, cy = Math.sin(ca) * 0.0125;
    b.cyl(0.0048, 0.0048, 0.002, { rx: PI / 2, x: cx, y: cy, z: -0.0285, m: 'metal', c: '#121212' });
    b.cyl(0.005, 0.005, 0.003, { rx: PI / 2, x: cx, y: cy, z: 0.028, m: 'brass', c: '#e0b040' });   // case heads
    b.cyl(0.002, 0.002, 0.0035, { rx: PI / 2, x: cx, y: cy, z: 0.0292, m: 'metal', c: '#9a8a6a' });
  }
  b.cyl(0.006, 0.006, 0.09, { rx: PI / 2, z: -0.06, ...P.metal });                                   // ejector rod
}
function revolverCrane(b, P) { b.box(0.006, 0.028, 0.012, { x: 0.004, y: 0.012, ...P.main, bevel: 0.002 }); }
function revolverHammer(b, P) {
  b.box(0.008, 0.03, 0.012, { y: 0.012, z: 0.004, rx: -0.3, ...P.main, bevel: 0.002 });
  b.box(0.012, 0.008, 0.016, { y: 0.028, z: 0.014, rx: -0.5, ...P.main, bevel: 0.002 });
}

function wrench(b, P) {
  const { main, dark, metal, grip, acc } = P;
  b.box(0.036, 0.026, 0.42, { z: -0.19, ...main, bevel: 0.008 });                                 // I-beam handle
  for (const s of [-1, 1]) b.box(0.005, 0.01, 0.32, { x: s * 0.017, z: -0.19, ...dark, bevel: 0.002 });
  b.box(0.044, 0.034, 0.17, { z: 0.06, ...grip, bevel: 0.013 });                                   // grip wrap
  for (let i = 0; i < 7; i++) b.box(0.046, 0.036, 0.005, { z: -0.01 + i * 0.022, ...grip, bevel: 0.002 });
  b.cyl(0.02, 0.02, 0.038, { rz: PI / 2, z: 0.155, ...main });
  b.cyl(0.008, 0.008, 0.04, { rz: PI / 2, z: 0.155, m: 'metal', c: '#141414' });                  // hang hole
  b.box(0.06, 0.05, 0.1, { y: 0.015, z: -0.43, ...metal, bevel: 0.008 });                         // head
  b.box(0.046, 0.04, 0.11, { y: 0.068, z: -0.475, ...metal, bevel: 0.006 });                       // fixed jaw
  for (let i = 0; i < 5; i++) b.box(0.048, 0.004, 0.006, { y: 0.047, z: -0.43 - i * 0.022, ...metal, bevel: 0.001 });
  b.box(0.046, 0.028, 0.1, { y: -0.026, z: -0.485, ...metal, bevel: 0.006 });                      // sliding jaw
  b.cyl(0.017, 0.017, 0.05, { rx: PI / 2, y: 0.012, z: -0.355, ...acc });                          // knurled worm
  for (let i = 0; i < 6; i++) b.torus(0.017, 0.0025, { y: 0.012, z: -0.375 + i * 0.008, ...acc });
  b.box(0.038, 0.004, 0.06, { y: 0.0135, z: -0.25, m: 'paint', c: '#ffffff', tex: 'hazard_stripe', texFaces: 'top', bevel: 0.001 });
}
function nade(b, P) {
  b.cyl(0.033, 0.033, 0.11, { y: 0.055, ...P.main, bevel: 0.006 });
  b.cyl(0.034, 0.034, 0.03, { y: 0.06, m: 'paint', c: '#f2f2f2', tex: 'hazard_stripe', texFaces: 'side' });
  b.sphere(0.033, { y: 0.11, sy: 0.45, t0: 0, tl: PI / 2, ...P.metal });
  b.cyl(0.012, 0.016, 0.022, { y: 0.128, ...P.dark });
  b.box(0.014, 0.012, 0.02, { y: 0.142, z: -0.006, ...P.grip, bevel: 0.003 });
  b.box(0.01, 0.01, 0.075, { y: 0.135, z: 0.03, rx: -0.5, ...P.dark, bevel: 0.002 });
  b.torus(0.014, 0.0028, { x: 0.025, y: 0.13, ry: PI / 2, ...P.metal });
}

const BUILD = { smg, shotgun, revolver, wrench, nade };
export function weaponGeo(id, finish = 0) { return built(`w_${id}_${finish}`, (b) => BUILD[id](b, palette(id, finish))); }
function partGeo(id, part, finish, fn) { return built(`wp_${id}_${part}_${finish}`, (b) => fn(b, palette(id, finish))); }

// ------------------------------------------------------------------ assembled gun with moving parts
export class GunView extends THREE.Group {
  constructor(id, finish = 0, fineGeo = false, cast = true) {
    super();
    this.wid = id; this.meta = META[id];
    const g = (res) => meshOf(fineGeo ? fine(res) : res, cast);
    this.add(g(weaponGeo(id, finish)));
    this.parts = {};
    const part = (name, fn, pos) => { const p = new THREE.Group(); p.position.set(...pos); p.userData.rest = p.position.clone(); p.add(g(partGeo(id, name, finish, fn))); this.add(p); this.parts[name] = p; return p; };
    if (id === 'smg') { part('mag', smgMag, [0, -0.009, -0.1]); part('bolt', smgBolt, [-0.034, 0.088, -0.12]); }
    if (id === 'shotgun') part('pump', shotgunPump, [0, 0.035, -0.33]);
    if (id === 'revolver') {
      const crane = part('crane', revolverCrane, [-0.012, 0.033, -0.045]);
      const cyl = new THREE.Group(); cyl.position.set(0.012, 0.027, 0); cyl.add(g(partGeo(id, 'cyl', finish, revolverCyl))); crane.add(cyl); this.parts.cyl = cyl;
      part('hammer', revolverHammer, [0, 0.07, 0.018]);
    }
  }
  restParts() {
    for (const k in this.parts) { const p = this.parts[k]; if (p.userData.rest) p.position.copy(p.userData.rest); p.rotation.set(0, 0, 0); p.visible = true; }
  }
}
export function grenadeMesh() { return meshOf(weaponGeo('nade', 0)); }

// ------------------------------------------------------------------ spent casings (shared geometry for the shell FX)
export function casingGeo(kind) {
  return built('casing_' + kind, (b) => {
    if (kind === 'shell') { b.cyl(0.0105, 0.0105, 0.05, { y: 0.0, m: 'plastic', c: '#d03a2a' }); b.cyl(0.011, 0.011, 0.012, { y: -0.025, m: 'brass', c: '#e0b040' }); }
    else { b.cyl(0.0048, 0.0048, 0.02, { m: 'brass', c: '#e6b84a', seg: 8 }); b.cyl(0.0052, 0.0052, 0.002, { y: -0.01, m: 'brass', c: '#c89a3a', seg: 8 }); }
  });
}
