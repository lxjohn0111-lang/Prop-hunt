// The hunter: a pest-control exterminator in coveralls, gas mask, goggles and a sprayer tank. Fully articulated
// (hips, chest, head, upper/lower arms, gloved hands, thighs, shins, boots). Arms use two-bone IK so the hands
// stay on the gun's grip and fore grip through every animation: walk/run cycles, recoil, reloads, gun spins,
// wrench swings and emotes.
import * as THREE from 'three';
import { built, meshOf, GunView, META } from './guns.js';

export const SKINS = [
  { name: 'Classic', suit: '#e0782f', acc: '#2d3a46', glove: '#3a3f45', mask: '#c9ccd0' },
  { name: 'Hazmat', suit: '#e8d43a', acc: '#2b2e33', glove: '#1e2124', mask: '#d8dadc' },
  { name: 'Mint', suit: '#5fc4a8', acc: '#24414a', glove: '#2b3a40', mask: '#e5ece8' },
  { name: 'Royal', suit: '#4b62c9', acc: '#e8c25a', glove: '#22284a', mask: '#d9dcef' },
  { name: 'Cherry', suit: '#c9384a', acc: '#2a2226', glove: '#2a2226', mask: '#f0e4e4' },
  { name: 'Grape', suit: '#7f4bb8', acc: '#f0a640', glove: '#2e2440', mask: '#e8e0f0' },
  { name: 'Stealth', suit: '#2f3438', acc: '#7a8a5a', glove: '#1b1d1f', mask: '#5c6266' },
  { name: 'Gold', suit: '#d8a93a', acc: '#5a3a1a', glove: '#3a2a1a', mask: '#fff2c8' },
  { name: 'Ranger', suit: '#6b7a45', acc: '#3a3324', glove: '#2e2a20', mask: '#b8b49a' },
  { name: 'Glacier', suit: '#bfe3f2', acc: '#2b5a8a', glove: '#24384e', mask: '#f2f8fb' },
];
export const HATS = ['Cap', 'Hard Hat', 'Beanie', 'Cowboy', 'Crown', 'Cone', 'Propeller', 'Chef', 'Top Hat', 'Viking'];
const PI = Math.PI;
const SKIN = '#e2b08c';
const REFL = { m: 'paint', c: '#dfe7ea', e: 0.18 };

// ------------------------------------------------------------------ hands (shared with the view model)
// Hand space: the grip axis runs along +Y through the origin; back of the hand faces +X, fingers wrap around -Z.
const WRIST = [0.022, -0.04, 0.05];
export function handGeo(glove, side, cuff) {
  return built(`hand_${glove}_${side}_${cuff || ''}`, (b) => b.at({ sx: side }, () => {
    const g = { m: 'rubber', c: glove };
    b.box(0.032, 0.088, 0.07, { x: 0.03, y: 0.0, z: 0.008, ...g, bevel: 0.014 });                      // back of hand / palm
    for (let i = 0; i < 4; i++) {
      const y = 0.03 - i * 0.021, k = i === 3 ? 0.85 : 1;
      b.tube([[0.032, y, -0.022], [0.016, y, -0.043 * k], [-0.012, y, -0.042 * k], [-0.026, y, -0.018]], 0.0098 * k, { ...g, seg: 10, rseg: 7 });
      b.sphere(0.0105 * k, { x: 0.032, y, z: -0.02, ...g });                                              // knuckles
    }
    b.tube([[0.036, 0.034, 0.024], [0.016, 0.052, 0.036], [-0.014, 0.048, 0.026], [-0.026, 0.04, 0.004]], 0.0115, { ...g, seg: 10, rseg: 7 }); // thumb
    b.box(0.006, 0.05, 0.04, { x: 0.047, y: 0.005, z: 0.012, m: 'rubber', c: '#1a1c1e', bevel: 0.003 });  // back pad
    if (cuff) {
      b.at({ x: WRIST[0], y: WRIST[1], z: WRIST[2], rx: -1.15 }, () => {
        b.cyl(0.044, 0.04, 0.07, { y: -0.01, ...g, seg: 12 });
        b.cyl(0.046, 0.046, 0.016, { y: -0.03, m: 'rubber', c: cuff, seg: 12 });
      });
    }
  }));
}

// ------------------------------------------------------------------ body parts
function parts(skin, hat) {
  const S = SKINS[skin % SKINS.length], H = hat % HATS.length;
  const suit = { m: 'fabric', c: S.suit }, acc = { m: 'fabric', c: S.acc }, glove = { m: 'rubber', c: S.glove }, leather = { m: 'leather', c: '#3b2a1e' };
  const k = `${skin % SKINS.length}`;
  const pelvis = built('hp_' + k, (b) => {
    b.box(0.35, 0.2, 0.215, { y: 0.0, ...suit, bevel: 0.06 });
    b.box(0.22, 0.09, 0.19, { y: -0.09, ...suit, bevel: 0.04 });
    b.box(0.37, 0.06, 0.235, { y: 0.065, ...leather, bevel: 0.02 });                                     // belt
    b.box(0.07, 0.05, 0.02, { y: 0.065, z: -0.12, m: 'brass', c: '#d8a840', bevel: 0.008 });
    b.box(0.04, 0.026, 0.024, { y: 0.065, z: -0.122, m: 'metal', c: '#3a2a1e', bevel: 0.004 });
    for (const [x, z] of [[-0.13, -0.09], [0.13, -0.09], [-0.08, 0.11], [0.08, 0.11]]) b.box(0.075, 0.085, 0.055, { x, y: 0.03, z, m: 'leather', c: '#4a3524', bevel: 0.015 });
    b.box(0.04, 0.085, 0.03, { x: -0.2, y: 0.0, z: -0.02, m: 'plastic', c: '#2a2d31', bevel: 0.008 });   // radio
    b.cyl(0.004, 0.004, 0.09, { x: -0.21, y: 0.09, z: -0.025, m: 'rubber', c: '#1a1a1a' });
    b.cyl(0.024, 0.024, 0.09, { x: 0.2, y: 0.0, z: 0.0, m: 'paint', c: '#4caf50' });                       // spare bug spray
    b.cyl(0.025, 0.025, 0.02, { x: 0.2, y: 0.02, z: 0.0, m: 'paint', c: '#fff', tex: 'hazard_stripe', texFaces: 'side' });
  });
  const chest = built('hc_' + k, (b) => {
    b.box(0.37, 0.3, 0.225, { y: 0.29, ...suit, bevel: 0.08 });                                         // chest
    b.box(0.33, 0.2, 0.2, { y: 0.11, ...suit, bevel: 0.06 });                                           // waist
    b.box(0.2, 0.06, 0.18, { y: 0.45, ...acc, bevel: 0.025 });                                           // collar yoke
    b.cyl(0.07, 0.078, 0.06, { y: 0.47, ...acc });
    for (const s of [-1, 1]) b.box(0.13, 0.05, 0.21, { x: s * 0.12, y: 0.425, ...acc, bevel: 0.02 });    // shoulder yokes
    b.box(0.375, 0.035, 0.232, { y: 0.17, ...REFL, bevel: 0.012 });                                      // reflective band
    b.box(0.012, 0.36, 0.006, { y: 0.24, z: -0.114, m: 'metal', c: '#3a3f45', bevel: 0.002 });           // zipper
    b.box(0.014, 0.022, 0.006, { y: 0.41, z: -0.12, m: 'chrome', c: '#d0d4d8' });
    for (const s of [-1, 1]) {                                                                          // chest pockets
      b.box(0.1, 0.1, 0.014, { x: s * 0.09, y: 0.3, z: -0.112, ...suit, bevel: 0.006, c: S.suit });
      b.box(0.106, 0.032, 0.02, { x: s * 0.09, y: 0.345, z: -0.114, ...acc, bevel: 0.006 });
      b.cyl(0.006, 0.006, 0.006, { rx: PI / 2, x: s * 0.09, y: 0.34, z: -0.126, m: 'brass', c: '#d8a840' });
    }
    b.box(0.1, 0.032, 0.004, { x: 0.09, y: 0.39, z: -0.115, m: 'paint', c: '#ffffff', tex: 'logo_panic' }); // name patch
    // harness + sprayer tank on the back
    for (const s of [-1, 1]) { b.box(0.036, 0.4, 0.008, { x: s * 0.11, y: 0.25, z: -0.116, ...leather, bevel: 0.003 }); b.box(0.036, 0.4, 0.008, { x: s * 0.11, y: 0.25, z: 0.116, ...leather, bevel: 0.003 }); }
    b.box(0.26, 0.032, 0.01, { y: 0.24, z: -0.12, ...leather, bevel: 0.003 });
    b.box(0.04, 0.04, 0.014, { y: 0.24, z: -0.124, m: 'chrome', c: '#cfd3d6', bevel: 0.005 });
    b.cyl(0.105, 0.105, 0.38, { y: 0.25, z: 0.215, m: 'paint', c: '#d8dde2' });
    b.sphere(0.105, { y: 0.44, z: 0.215, sy: 0.55, t0: 0, tl: PI / 2, m: 'paint', c: '#d8dde2' });
    b.sphere(0.105, { y: 0.06, z: 0.215, sy: 0.4, t0: PI / 2, tl: PI / 2, m: 'paint', c: '#d8dde2' });
    b.cyl(0.107, 0.107, 0.05, { y: 0.27, z: 0.215, m: 'paint', c: '#fff', tex: 'hazard_stripe', texFaces: 'side' });
    for (const y of [0.12, 0.4]) b.cyl(0.108, 0.108, 0.016, { y, z: 0.215, ...leather });
    b.cyl(0.025, 0.025, 0.05, { y: 0.49, z: 0.215, m: 'metal', c: '#3a3f45' });                           // valve
    b.torus(0.03, 0.006, { y: 0.52, z: 0.215, rx: PI / 2, m: 'paint', c: '#d0302a' });
    b.cyl(0.024, 0.024, 0.014, { rx: PI / 2, x: 0.06, y: 0.36, z: 0.31, m: 'metal', c: '#3a3f45' });     // gauge
    b.cyl(0.019, 0.019, 0.004, { rx: PI / 2, x: 0.06, y: 0.36, z: 0.318, m: 'paint', c: '#f4f1e8' });
    b.box(0.003, 0.014, 0.002, { x: 0.06, y: 0.364, z: 0.321, rz: -0.6, m: 'paint', c: '#c02020' });
    b.tube([[0.0, 0.04, 0.24], [0.12, 0.0, 0.22], [0.2, 0.04, 0.06], [0.21, 0.1, -0.03]], 0.016, { m: 'rubber', c: '#1f2226', seg: 16 });
  });
  const head = built(`hh_${k}_${H}`, (b) => {
    b.cyl(0.055, 0.06, 0.08, { y: 0.02, ...acc });                                                         // neck gaiter
    b.sphere(0.128, { y: 0.15, sy: 1.06, m: 'plastic', c: SKIN, seg: 18 });                               // head
    b.sphere(0.138, { y: 0.15, sy: 1.08, p0: PI * 1.5 + 0.75, pl: PI * 2 - 1.5, ...suit, seg: 18 });     // hood
    // goggles
    b.torus(0.136, 0.011, { y: 0.18, rx: PI / 2, m: 'rubber', c: '#2a2d31', seg: 22 });
    for (const s of [-1, 1]) {
      b.cyl(0.036, 0.04, 0.034, { rx: PI / 2, x: s * 0.052, y: 0.185, z: -0.116, m: 'rubber', c: '#2a2d31' });
      b.torus(0.034, 0.006, { x: s * 0.052, y: 0.185, z: -0.134, m: 'metal', c: '#7a8288' });
      b.cyl(0.03, 0.03, 0.006, { rx: PI / 2, x: s * 0.052, y: 0.185, z: -0.133, m: 'glass', c: '#9fe8ff' });
      b.cyl(0.026, 0.026, 0.004, { rx: PI / 2, x: s * 0.052, y: 0.185, z: -0.128, m: 'glow', c: '#6ad8ff', e: 0.35 });
    }
    b.box(0.024, 0.016, 0.02, { y: 0.19, z: -0.13, m: 'rubber', c: '#2a2d31', bevel: 0.005 });
    // respirator
    b.box(0.13, 0.095, 0.085, { y: 0.085, z: -0.1, m: 'rubber', c: S.mask, bevel: 0.035 });
    b.cyl(0.024, 0.026, 0.03, { rx: PI / 2, y: 0.075, z: -0.148, m: 'rubber', c: '#2a2d31' });
    b.torus(0.02, 0.004, { y: 0.075, z: -0.164, m: 'metal', c: '#7a8288' });
    for (let i = 0; i < 3; i++) b.box(0.026, 0.003, 0.004, { y: 0.068 + i * 0.007, z: -0.165, m: 'metal', c: '#111' });
    for (const s of [-1, 1]) b.at({ x: s * 0.075, y: 0.062, z: -0.12, ry: s * 0.6, rx: 0.35 }, () => {
      b.cyl(0.033, 0.033, 0.045, { rx: PI / 2, z: -0.022, m: 'metal', c: '#3a3f45' });
      for (const z of [-0.012, -0.032]) b.torus(0.034, 0.004, { z, m: 'metal', c: '#5a6066' });
      b.cyl(0.03, 0.03, 0.008, { rx: PI / 2, z: -0.047, ...acc });
    });
    for (const s of [-1, 1]) b.box(0.012, 0.016, 0.12, { x: s * 0.12, y: 0.1, z: -0.03, ry: s * 0.3, m: 'rubber', c: '#2a2d31', bevel: 0.004 });
    hatGeo(b, H, S);
  });
  const arm = (side) => built(`ha_${k}_${side}`, (b) => {
    b.capsule(0.058, 0.17, { y: -0.12, ...suit, seg: 12 });
    b.cyl(0.0305, 0.0305, 0.005, { rz: PI / 2, x: side * 0.058, y: -0.06, m: 'paint', c: '#ffffff', tex: 'logo_panic', texFaces: 'side' });
    b.cyl(0.06, 0.06, 0.024, { y: -0.2, ...REFL });
    b.sphere(0.07, { y: 0.0, sy: 0.85, ...acc });
  });
  const fore = built('hf_' + k, (b) => {
    b.capsule(0.05, 0.15, { y: -0.105, ...suit, seg: 12 });
    b.cyl(0.054, 0.05, 0.07, { y: -0.215, ...glove, seg: 12 });
    b.cyl(0.056, 0.056, 0.016, { y: -0.2, ...acc, seg: 12 });
  });
  const thigh = (side) => built(`ht_${k}_${side}`, (b) => {
    b.capsule(0.076, 0.28, { y: -0.2, ...suit, seg: 12 });
    b.box(0.022, 0.12, 0.1, { x: side * 0.074, y: -0.22, ...suit, bevel: 0.01 });
    b.box(0.026, 0.035, 0.106, { x: side * 0.075, y: -0.165, ...acc, bevel: 0.008 });
    b.cyl(0.079, 0.079, 0.03, { y: -0.31, ...REFL });
  });
  const shin = built('hs_' + k, (b) => {
    b.capsule(0.066, 0.26, { y: -0.19, ...suit, seg: 12 });
    b.box(0.1, 0.11, 0.05, { y: -0.03, z: -0.058, m: 'rubber', c: S.acc, bevel: 0.024 });               // knee pad
    b.cyl(0.07, 0.07, 0.018, { y: -0.03, m: 'rubber', c: '#1f2226' });
  });
  const foot = built('hb_' + k, (b) => {
    const boot = { m: 'leather', c: '#4a3324' };
    b.cyl(0.07, 0.074, 0.14, { y: 0.04, ...boot, seg: 12 });
    b.box(0.122, 0.08, 0.24, { y: -0.03, z: -0.045, ...boot, bevel: 0.035 });
    b.box(0.116, 0.05, 0.07, { y: -0.04, z: -0.15, m: 'leather', c: '#2e2018', bevel: 0.024 });        // toe cap
    b.box(0.132, 0.028, 0.27, { y: -0.068, z: -0.045, m: 'rubber', c: '#1b1c1e', bevel: 0.01 });      // sole
    for (let i = 0; i < 6; i++) b.box(0.13, 0.006, 0.012, { y: -0.083, z: -0.16 + i * 0.045, m: 'rubber', c: '#121314' });
    for (let i = 0; i < 4; i++) { b.box(0.07, 0.006, 0.01, { y: 0.012 + i * 0.022, z: -0.072 + i * 0.012, ry: 0.4, m: 'fabric', c: '#d8c8a0' }); b.box(0.07, 0.006, 0.01, { y: 0.012 + i * 0.022, z: -0.072 + i * 0.012, ry: -0.4, m: 'fabric', c: '#d8c8a0' }); }
    b.cyl(0.076, 0.076, 0.02, { y: 0.1, m: 'leather', c: '#2e2018' });
  });
  return { pelvis, chest, head, armL: arm(-1), armR: arm(1), fore, thighL: thigh(-1), thighR: thigh(1), shin, foot, handL: handGeo(S.glove, -1), handR: handGeo(S.glove, 1) };
}

export function hatGeo(b, H, S) {
  const hc = S.acc;
  if (H === 0) { b.sphere(0.147, { y: 0.2, sy: 0.62, t0: 0, tl: PI / 2, m: 'fabric', c: S.suit }); b.box(0.2, 0.014, 0.13, { y: 0.215, z: -0.18, rx: 0.12, m: 'fabric', c: hc, bevel: 0.006 }); b.cyl(0.015, 0.015, 0.012, { y: 0.293, m: 'fabric', c: hc }); b.box(0.06, 0.03, 0.004, { y: 0.25, z: -0.142, rx: -0.4, m: 'paint', c: '#fff', tex: 'logo_panic' }); }
  if (H === 1) { b.sphere(0.162, { y: 0.21, sy: 0.75, t0: 0, tl: PI / 2, m: 'gloss', c: '#f2c40c' }); b.cyl(0.192, 0.192, 0.015, { y: 0.21, m: 'gloss', c: '#f2c40c' }); b.box(0.03, 0.09, 0.3, { y: 0.27, m: 'gloss', c: '#f2c40c' }); b.cyl(0.03, 0.03, 0.03, { rx: PI / 2, y: 0.27, z: -0.162, m: 'metal', c: '#333' }); b.cyl(0.024, 0.024, 0.005, { rx: PI / 2, y: 0.27, z: -0.178, m: 'glow', c: '#fffbe0', e: 1.5 }); }
  if (H === 2) { b.sphere(0.15, { y: 0.19, sy: 0.85, t0: 0, tl: PI / 2, m: 'knit', c: hc }); b.cyl(0.152, 0.152, 0.05, { y: 0.2, m: 'knit', c: S.suit }); b.sphere(0.042, { y: 0.335, m: 'knit', c: S.suit }); }
  if (H === 3) { b.cyl(0.25, 0.25, 0.015, { y: 0.225, m: 'leather', c: '#8a5a32', bevel: 0.006 }); b.cyl(0.11, 0.13, 0.13, { y: 0.29, m: 'leather', c: '#8a5a32' }); b.cyl(0.131, 0.131, 0.025, { y: 0.245, m: 'leather', c: '#3b2a1e' }); for (const s of [-1, 1]) b.box(0.12, 0.012, 0.2, { x: s * 0.17, y: 0.245, rz: s * 0.35, m: 'leather', c: '#8a5a32', bevel: 0.005 }); }
  if (H === 4) { b.cyl(0.12, 0.12, 0.08, { y: 0.255, m: 'gold', c: '#f0c040', caps: 'none' }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.cone(0.025, 0.06, { x: Math.cos(a) * 0.11, z: Math.sin(a) * 0.11, y: 0.325, m: 'gold', c: '#f0c040' }); b.sphere(0.014, { x: Math.cos(a) * 0.121, z: Math.sin(a) * 0.121, y: 0.275, m: 'gloss', c: i % 2 ? '#e0304a' : '#3070e0' }); } }
  if (H === 5) { b.box(0.22, 0.03, 0.22, { y: 0.22, m: 'rubber', c: '#ff6a1a' }); b.cone(0.09, 0.3, { rt: 0.012, y: 0.385, m: 'rubber', c: '#ff6a1a' }); b.cyl(0.066, 0.075, 0.05, { y: 0.335, m: 'paint', c: '#f2f2f2' }); }
  if (H === 6) { b.sphere(0.15, { y: 0.19, sy: 0.7, t0: 0, tl: PI / 2, m: 'fabric', c: '#e03a3a', seg: 8 }); b.cyl(0.006, 0.006, 0.08, { y: 0.32, m: 'metal', c: '#888' }); for (let i = 0; i < 3; i++) b.box(0.15, 0.004, 0.04, { y: 0.36, ry: i * PI * 2 / 3, x: Math.cos(-i * PI * 2 / 3) * 0.075, z: Math.sin(-i * PI * 2 / 3) * 0.075, m: 'plastic', c: ['#3a7ae0', '#f2c40c', '#3ab060'][i] }); }
  if (H === 7) { b.cyl(0.13, 0.13, 0.09, { y: 0.245, m: 'fabric', c: '#f8f8f6' }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.sphere(0.07, { x: Math.cos(a) * 0.06, z: Math.sin(a) * 0.06, y: 0.345, m: 'fabric', c: '#ffffff' }); } }
  if (H === 8) { b.cyl(0.2, 0.2, 0.012, { y: 0.225, m: 'fabric', c: '#1c1c22' }); b.cyl(0.12, 0.125, 0.22, { y: 0.34, m: 'fabric', c: '#1c1c22' }); b.cyl(0.127, 0.127, 0.035, { y: 0.255, m: 'fabric', c: hc }); }
  if (H === 9) { b.sphere(0.152, { y: 0.19, sy: 0.8, t0: 0, tl: PI / 2, m: 'metal', c: '#9aa3ab' }); b.cyl(0.154, 0.154, 0.03, { y: 0.2, m: 'brass', c: '#c8963a' }); b.box(0.02, 0.13, 0.02, { y: 0.24, z: -0.15, m: 'metal', c: '#9aa3ab' }); for (const s of [-1, 1]) b.tube([[s * 0.13, 0.25, 0], [s * 0.22, 0.32, -0.02], [s * 0.24, 0.43, 0.0]], 0.022, { m: 'ceramic', c: '#f2ead8' }); }
}

// ------------------------------------------------------------------ IK helpers
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _f = new THREE.Vector3();
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion();
// orient a segment modelled along -Y from its origin so it runs from -> to, bending towards pole
export function placeSeg(obj, from, to, pole) {
  const y = _a.subVectors(from, to).normalize();
  const x = _b.crossVectors(y, pole); if (x.lengthSq() < 1e-8) x.set(1, 0, 0); x.normalize();
  const z = _c.crossVectors(x, y);
  _m.makeBasis(x, y, z); obj.quaternion.setFromRotationMatrix(_m); obj.position.copy(from);
}
// two-bone IK: returns the elbow position in out
export function solveIK(S, T, a, b, pole, out) {
  const d = _d.subVectors(T, S); let L = d.length(); if (L < 1e-5) { d.set(0, -1, 0); L = 1e-5; }
  d.divideScalar(L);
  const dist = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-3, L));
  const cosA = (a * a + dist * dist - b * b) / (2 * a * dist), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const pn = _e.copy(pole).addScaledVector(d, -pole.dot(d)); if (pn.lengthSq() < 1e-8) pn.set(0, -1, 0); pn.normalize();
  out.copy(S).addScaledVector(d, a * cosA).addScaledVector(pn, a * sinA);
  return Math.min(L, a + b - 1e-4);
}
const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const bump = (t, a, b) => (t <= a || t >= b) ? 0 : Math.sin((t - a) / (b - a) * PI);
const lerp = (a, b, t) => a + (b - a) * t;

// ------------------------------------------------------------------ third-person hunter
const UA = 0.265, FA = 0.225;
export class HunterModel extends THREE.Group {
  constructor(skin = 0, hat = 0, finish = 0) {
    super();
    const P = parts(skin, hat);
    this.skin = skin; this.finish = finish;
    const M = (res) => meshOf(res);
    this.root = new THREE.Group(); this.root.position.y = 0.95; this.add(this.root);
    this.root.add(M(P.pelvis));
    const leg = (s) => {
      const hip = new THREE.Group(); hip.position.set(s * 0.095, -0.03, 0); hip.add(M(s < 0 ? P.thighL : P.thighR)); this.root.add(hip);
      const knee = new THREE.Group(); knee.position.y = -0.43; knee.add(M(P.shin)); hip.add(knee);
      const ankle = new THREE.Group(); ankle.position.y = -0.41; ankle.add(M(P.foot)); knee.add(ankle);
      return { hip, knee, ankle };
    };
    this.legL = leg(-1); this.legR = leg(1);
    this.spine = new THREE.Group(); this.spine.position.y = 0.05; this.root.add(this.spine);
    this.spine.add(M(P.chest));
    this.neck = new THREE.Group(); this.neck.position.y = 0.48; this.neck.add(M(P.head)); this.spine.add(this.neck);
    const arm = (s) => {
      const up = M(s < 0 ? P.armL : P.armR), fo = M(P.fore), ha = M(s < 0 ? P.handL : P.handR);
      this.spine.add(up); this.spine.add(fo); this.spine.add(ha);
      return { up, fo, ha, S: new THREE.Vector3(s * 0.205, 0.405, 0.0), pole: new THREE.Vector3(s * 0.7, -0.6, 0.35).normalize() };
    };
    this.armL = arm(-1); this.armR = arm(1);
    this.aim = new THREE.Group(); this.aim.position.set(0, 0.36, 0); this.spine.add(this.aim);
    this.hold = new THREE.Group(); this.hold.position.set(0.075, -0.06, -0.36); this.aim.add(this.hold);
    this.spinG = new THREE.Group(); this.hold.add(this.spinG);
    this.guns = {};
    this.phase = 0; this.t = 0; this.kick = 0; this.swing = 0; this.swingDir = 1; this.act = null; this.air = 0; this.spd = 0;
    this.setWeapon('smg');
  }
  setFinish(f) { if (f === this.finish) return; this.finish = f; for (const k in this.guns) this.guns[k].removeFromParent(); this.guns = {}; const w = this.cur; this.cur = null; this.setWeapon(w); }
  setWeapon(w) {
    if (this.cur === w) return;
    this.cur = w;
    if (!this.guns[w]) { const g = new GunView(w, this.finish); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); this.spinG.add(g); this.guns[w] = g; }
    for (const k in this.guns) this.guns[k].visible = k === w;
    this.gun = this.guns[w]; this.meta = META[w];
    const pv = this.meta.pivot || [0, 0, 0];
    this.spinG.position.set(...pv); this.gun.position.set(-pv[0], -pv[1], -pv[2]);
    this.act = null; this.gun.restParts();
  }
  fire(w) {
    if (w === 'wrench') { this.swing = 1; this.swingDir = -this.swingDir; return; }
    this.kick = w === 'shotgun' ? 1.4 : w === 'revolver' ? 1.2 : 0.7;
    if (this.act && this.act.k !== 'reload') this.act = null;
    if (w === 'revolver' && this.gun.parts.cyl) this.cylT = 1;
    if (w === 'shotgun') this.pumpT = 0.0001;
  }
  // emotes / actions: 0 spin, 1 inspect, 2 flex, 3 wave; 'reload'
  play(k, dur) { this.act = { k, t: 0, dur: dur || (k === 'spin' ? 0.8 : k === 'reload' ? 1.6 : 1.4) }; }
  emote(e) { this.play(['spin', 'inspect', 'flex', 'wave'][e % 4] || 'spin'); }
  update(dt, speed, onGround, pitch, reloading) {
    this.t += dt;
    this.spd += (speed - this.spd) * Math.min(1, dt * 8);
    const sp = this.spd, k = Math.min(1, sp / 5.2), run = Math.max(0, Math.min(1, (sp - 3.2) / 2));
    this.air += ((onGround ? 0 : 1) - this.air) * Math.min(1, dt * 10);
    if (reloading && (!this.act || this.act.k !== 'reload') && this.cur !== 'wrench' && this.t - (this.reloadEnd ?? -9) > 0.6) this.play('reload', this.cur === 'revolver' ? 1.9 : this.cur === 'shotgun' ? 0.5 : 1.6);
    if (!reloading && this.act && this.act.k === 'reload' && this.act.t > 0.3) this.act = null;
    // ---- legs: walk/run cycle, airborne tuck
    this.phase += dt * (3.2 + sp * 1.45) * (onGround ? 1 : 0.15);
    const ph = this.phase;
    const legPose = (L, o) => {
      const s = Math.sin(ph + o), c = Math.cos(ph + o);
      let th = s * (0.5 + run * 0.25) * k, kn = -(0.12 + (0.75 + run * 0.4) * Math.max(0, c) ** 1.5) * k;
      th = lerp(th, o ? -0.15 : 0.65, this.air); kn = lerp(kn, o ? -0.35 : -1.0, this.air);
      const idle = (1 - k) * (1 - this.air);
      L.hip.rotation.set(th + idle * 0.03, 0, (o ? 1 : -1) * 0.03 * idle);
      L.knee.rotation.x = kn - idle * 0.06;
      L.ankle.rotation.x = -(th + kn) * 0.6;
    };
    legPose(this.legL, 0); legPose(this.legR, PI);
    const breathe = Math.sin(this.t * 1.7);
    this.root.position.y = 0.95 + (onGround ? Math.abs(Math.cos(ph)) * 0.045 * k - 0.03 * k : 0.04) - (1 - k) * 0.008 * (breathe + 1);
    this.root.rotation.set(-0.08 * k - run * 0.1, Math.sin(ph) * 0.1 * k, 0);
    // ---- upper body aim
    this.spine.rotation.set(pitch * 0.3 + 0.07 * k + breathe * 0.008, -Math.sin(ph) * 0.14 * k, Math.sin(ph) * 0.03 * k);
    this.neck.rotation.set(pitch * 0.35, 0, 0);
    this.aim.rotation.set(pitch * 0.7 - this.root.rotation.x * 0.7, -this.root.rotation.y - this.spine.rotation.y, 0);
    this.aim.position.y = 0.36 + Math.abs(Math.cos(ph)) * 0.01 * k;
    // ---- actions
    const h = this.hold, sg = this.spinG, g = this.gun, parts = g.parts;
    h.position.set(0.075, -0.06, -0.36); h.rotation.set(0, 0, 0); sg.rotation.set(0, 0, 0); g.restParts && g.restParts();
    let leftFree = 0, leftT = null, leftR = null;
    this.kick = Math.max(0, this.kick - dt * 6);
    h.position.z += this.kick * 0.05; h.rotation.x += this.kick * 0.18;
    if (this.cylT > 0 && parts.cyl) { this.cylT = Math.max(0, this.cylT - dt * 7); parts.cyl.rotation.z = -ease(1 - this.cylT) * PI / 3; parts.hammer.rotation.x = this.cylT > 0.6 ? 0.0 : -0.6 * (1 - this.cylT); }
    if (this.pumpT > 0 && parts.pump) { this.pumpT += dt; const t = this.pumpT; const pk = bump(t, 0.3, 0.62); parts.pump.position.z = parts.pump.userData.rest.z + pk * 0.08; h.rotation.z -= pk * 0.12; if (t > 0.7) this.pumpT = 0; }
    if (this.swing > 0) {
      const s = 1 - this.swing, d = this.swingDir;
      const wind = ease(s / 0.3), hit = ease((s - 0.3) / 0.35);
      h.rotation.set(-0.3 * wind + 0.9 * hit, d * (0.8 * wind - 1.7 * hit), d * (0.5 * wind - 0.9 * hit));
      h.position.x += d * (0.12 * wind - 0.25 * hit);
      this.swing = Math.max(0, this.swing - dt * 2.6);
    }
    const A = this.act;
    if (A) {
      A.t += dt; const t = A.t / A.dur;
      if (A.k === 'spin') {
        const turns = this.cur === 'wrench' ? 1 : 2;
        sg.rotation.x = -ease(t / 0.85) * PI * 2 * turns; h.position.x += bump(t, 0, 1) * 0.06; h.rotation.y -= bump(t, 0, 1) * 0.3;
        leftFree = bump(t, 0, 1.0) > 0.05 ? 1 : 0;
      } else if (A.k === 'inspect') {
        h.rotation.z += bump(t, 0.05, 0.55) * 1.2 - bump(t, 0.5, 0.95) * 0.9; h.rotation.y -= bump(t, 0.05, 0.95) * 0.7; h.position.y += bump(t, 0, 1) * 0.08; h.position.x -= bump(t, 0, 1) * 0.08;
      } else if (A.k === 'flex') {
        h.position.y += bump(t, 0, 1) * 0.32; h.rotation.x += bump(t, 0, 1) * 1.3; h.position.z += bump(t, 0, 1) * 0.12; this.spine.rotation.x -= bump(t, 0, 1) * 0.15;
        leftFree = 1; leftT = _f.set(-0.3, 0.55 + Math.sin(A.t * 14) * 0.03, -0.05); leftR = 'up';
      } else if (A.k === 'wave') {
        leftFree = 1; leftT = _f.set(-0.36, 0.62, -0.12 + Math.sin(A.t * 13) * 0.08); leftR = 'up';
      } else if (A.k === 'reload') {
        h.rotation.z += bump(t, 0.0, 1.0) * 0.45; h.rotation.x += bump(t, 0.0, 1.0) * 0.25; h.position.y += bump(t, 0, 1) * 0.04;
        if (this.cur === 'smg' && parts.mag) { const out = bump(t, 0.12, 0.7); parts.mag.position.y = parts.mag.userData.rest.y - out * 0.25; parts.mag.visible = out < 0.9; }
        if (this.cur === 'revolver' && parts.crane) { parts.crane.rotation.z = bump(t, 0.05, 0.92) * 1.3; }
        if (this.cur === 'shotgun' && parts.pump) { /* shells go in the loading port */ }
        leftFree = 1; leftT = _f.set(-0.12 + bump(t, 0.2, 0.8) * 0.02, 0.12 + bump(t, 0.6, 0.95) * 0.12, -0.18);
      }
      if (A.t >= A.dur) { if (A.k === 'reload') this.reloadEnd = this.t; this.act = null; }
    }
    // ---- arms: IK onto the gun
    h.updateMatrix(); sg.updateMatrix(); g.updateMatrix(); this.aim.updateMatrix();
    _m2.multiplyMatrices(this.aim.matrix, h.matrix);   // hold in spine space (grips follow the un-spun gun)
    const gm = META[this.cur];
    const gripM = _m.copy(_m2).multiply(new THREE.Matrix4().makeTranslation(...gm.grip)).multiply(new THREE.Matrix4().makeRotationX(gm.gripRx));
    if (A && A.k === 'spin') { const sm = new THREE.Matrix4().compose(sg.position, sg.quaternion, sg.scale).multiply(new THREE.Matrix4().makeTranslation(...(gm.pivot.map((v) => -v)))); gripM.copy(_m2).multiply(sm).multiply(new THREE.Matrix4().makeTranslation(...gm.grip)).multiply(new THREE.Matrix4().makeRotationX(gm.gripRx)); }
    this._hand(this.armR, gripM, 1);
    if (gm.fore && !leftFree) {
      const pz = this.cur === 'shotgun' && parts.pump ? parts.pump.position.z - parts.pump.userData.rest.z : 0;
      const fm = new THREE.Matrix4().copy(_m2).multiply(new THREE.Matrix4().makeTranslation(gm.fore[0], gm.fore[1], gm.fore[2] + pz));
      if (gm.foreRot) fm.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...gm.foreRot)));
      this._hand(this.armL, fm, -1);
    } else {
      // free left hand: resting at the side, or the given target
      const tgt = leftT || _f.set(-0.25, 0.08, -0.02);
      const rm = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(leftR === 'up' ? -1.6 : 0.2, 0, leftR === 'up' ? 0.3 : 0.1)); rm.setPosition(tgt);
      this._hand(this.armL, rm, -1);
    }
  }
  _hand(A, hm, side) {
    A.ha.matrix.copy(hm); A.ha.matrix.decompose(A.ha.position, A.ha.quaternion, A.ha.scale);
    const W = _f.set(side * WRIST[0], WRIST[1], WRIST[2]).applyMatrix4(hm);
    const E = new THREE.Vector3();
    solveIK(A.S, W, UA, FA, A.pole, E);
    placeSeg(A.up, A.S, E, A.pole);
    const W2 = new THREE.Vector3().subVectors(W, E).normalize().multiplyScalar(FA).add(E);
    placeSeg(A.fo, E, W2, A.pole);
  }
}
