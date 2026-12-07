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
const UA = 0.265, FA = 0.225;   // upper arm / forearm lengths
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
// Chunky toy proportions: smooth vinyl-like suit, a big head with an open face and googly eyes, and a ball at
// every joint (shoulders, elbows, hips, knees) so limbs stay attached however the IK bends them.
export const HEAD = { y: 0.18, r: 0.154 };
export const EYE = { x: 0.058, y: 0.2, z: -0.134, r: 0.056, ry: 0.32, rx: -0.12 };
function parts(skin, hat) {
  const S = SKINS[skin % SKINS.length], H = hat % HATS.length;
  const suit = { m: 'fabric', l: 'noise', c: S.suit, str: 0.07, r: 0.66 }, acc = { m: 'fabric', l: 'noise', c: S.acc, str: 0.07, r: 0.6 }, leather = { m: 'leather', c: '#3b2a1e', str: 0.2 };
  const k = `${skin % SKINS.length}`;
  const pelvis = built('hp2_' + k, (b) => {
    b.lathe([[0.0, -0.14], [0.1, -0.135], [0.155, -0.1], [0.178, -0.03], [0.18, 0.05], [0.172, 0.13]], { ...suit, sz: 0.74, seg: 28 });
    b.cyl(0.186, 0.184, 0.06, { y: 0.07, ...leather, sz: 0.75, seg: 28 });                                // belt
    b.box(0.075, 0.055, 0.02, { y: 0.07, z: -0.137, m: 'brass', c: '#e0b040', bevel: 0.01 });
    b.box(0.04, 0.028, 0.012, { y: 0.07, z: -0.146, m: 'metal', c: '#3a2a1e', bevel: 0.004 });
    for (const [x, z, ry] of [[-0.13, -0.095, 0.55], [0.13, -0.095, -0.55], [-0.1, 0.112, -0.5], [0.1, 0.112, 0.5]]) b.box(0.075, 0.085, 0.05, { x, y: 0.03, z, ry, m: 'leather', c: '#5a3f28', bevel: 0.018, str: 0.2 });
    b.box(0.045, 0.09, 0.035, { x: -0.19, y: 0.0, z: -0.01, m: 'plastic', c: '#2a2d31', bevel: 0.01 });  // radio
    b.cyl(0.005, 0.005, 0.1, { x: -0.2, y: 0.09, z: -0.02, m: 'rubber', c: '#1a1a1a' });
    b.sphere(0.012, { x: -0.2, y: 0.145, z: -0.02, m: 'gloss', c: '#e03a3a' });
    b.cyl(0.028, 0.028, 0.1, { x: 0.192, y: 0.0, z: 0.0, m: 'gloss', c: '#4caf50' });                   // spare bug spray
    b.cyl(0.029, 0.029, 0.024, { x: 0.192, y: 0.015, z: 0.0, m: 'paint', c: '#fff', tex: 'hazard_stripe', texFaces: 'side' });
    b.cyl(0.012, 0.012, 0.02, { x: 0.192, y: 0.06, z: 0.0, m: 'gloss', c: '#f2f2f2' });
  });
  const chest = built('hc2_' + k, (b) => {
    b.lathe([[0.15, -0.02], [0.163, 0.08], [0.182, 0.2], [0.196, 0.31], [0.19, 0.39], [0.155, 0.455], [0.08, 0.49], [0.0, 0.5]], { ...suit, sz: 0.68, seg: 28 });
    b.cyl(0.184, 0.18, 0.036, { y: 0.17, ...REFL, sz: 0.7, seg: 28, caps: 'none' });                       // reflective band
    b.torus(0.075, 0.03, { y: 0.475, rx: PI / 2, ...acc, seg: 20 });                                    // collar
    b.box(0.012, 0.3, 0.008, { y: 0.24, z: -0.132, rx: -0.06, m: 'metal', c: '#3a3f45', bevel: 0.003 }); // zipper
    b.box(0.016, 0.026, 0.01, { y: 0.39, z: -0.128, m: 'chrome', c: '#d0d4d8', bevel: 0.003 });
    b.box(0.1, 0.034, 0.008, { x: 0.085, y: 0.33, z: -0.131, ry: -0.18, m: 'paint', c: '#ffffff', tex: 'logo_panic' }); // name patch
    b.box(0.09, 0.085, 0.016, { x: -0.085, y: 0.31, z: -0.128, ry: 0.18, ...acc, bevel: 0.01 });          // pocket
    b.cyl(0.008, 0.008, 0.008, { rx: PI / 2, x: -0.085, y: 0.34, z: -0.139, m: 'brass', c: '#e0b040' });
    // harness straps over the shoulders + sprayer tank on the back
    for (const sd of [-1, 1]) b.tube([[sd * 0.1, 0.0, -0.115], [sd * 0.105, 0.2, -0.13], [sd * 0.105, 0.36, -0.128], [sd * 0.1, 0.46, -0.06], [sd * 0.1, 0.47, 0.05], [sd * 0.1, 0.38, 0.13], [sd * 0.1, 0.1, 0.12]], 0.014, { ...leather, seg: 30, rseg: 6 });
    b.box(0.21, 0.03, 0.014, { y: 0.24, z: -0.134, ...leather, bevel: 0.006 });
    b.box(0.04, 0.04, 0.016, { y: 0.24, z: -0.142, m: 'chrome', c: '#cfd3d6', bevel: 0.006 });
    const tank = { m: 'gloss', c: '#e4e8ec' }, tz = 0.215;
    b.cyl(0.105, 0.105, 0.36, { y: 0.25, z: tz, ...tank, seg: 22 });
    b.sphere(0.105, { y: 0.43, z: tz, sy: 0.55, t0: 0, tl: PI / 2, ...tank });
    b.sphere(0.105, { y: 0.07, z: tz, sy: 0.4, t0: PI / 2, tl: PI / 2, ...tank });
    b.cyl(0.107, 0.107, 0.05, { y: 0.27, z: tz, m: 'paint', c: '#fff', tex: 'hazard_stripe', texFaces: 'side' });
    for (const y of [0.12, 0.4]) b.cyl(0.109, 0.109, 0.018, { y, z: tz, ...leather });
    b.cyl(0.025, 0.025, 0.05, { y: 0.5, z: tz, m: 'metal', c: '#3a3f45' });                               // valve
    b.torus(0.032, 0.008, { y: 0.53, z: tz, rx: PI / 2, m: 'gloss', c: '#d0302a' });
    b.cyl(0.026, 0.026, 0.016, { rx: PI / 2, x: 0.06, y: 0.36, z: tz + 0.1, m: 'metal', c: '#3a3f45' });  // gauge
    b.cyl(0.02, 0.02, 0.004, { rx: PI / 2, x: 0.06, y: 0.36, z: tz + 0.109, m: 'paint', c: '#f4f1e8' });
    b.box(0.003, 0.015, 0.002, { x: 0.06, y: 0.364, z: tz + 0.112, rz: -0.6, m: 'paint', c: '#c02020' });
    b.tube([[0.0, 0.05, tz + 0.08], [0.13, 0.0, 0.2], [0.21, 0.05, 0.05], [0.2, 0.12, -0.06]], 0.017, { m: 'rubber', c: '#1f2226', seg: 18 });
  });
  const head = built(`hh2_${k}_${H}`, (b) => {
    const hy = HEAD.y, hr = HEAD.r;
    b.cyl(0.07, 0.075, 0.07, { y: 0.02, ...acc });                                                        // neck gaiter
    b.sphere(hr, { y: hy, m: 'plastic', c: SKIN, r: 0.55, str: 0.05, seg: 24 });                         // face
    b.sphere(hr * 1.08, { y: hy + 0.004, sy: 1.04, p0: PI * 1.5 + 0.92, pl: PI * 2 - 1.84, ...suit, seg: 24 }); // hood (open face)
    // big googly eyes (the pupils are separate meshes that wobble, see HunterModel)
    for (const sd of [-1, 1]) b.at({ x: sd * EYE.x, y: EYE.y, z: EYE.z, ry: -sd * EYE.ry, rx: EYE.rx }, () => {
      b.cyl(EYE.r, EYE.r, 0.02, { rx: PI / 2, m: 'porcelain', c: '#fbfaf5', seg: 28 });
      b.torus(EYE.r, 0.006, { z: -0.008, m: 'gloss', c: '#f4f4f0', seg: 28, rseg: 6 });                 // clear plastic rim
      b.sphere(0.008, { x: -0.022, y: 0.024, z: -0.026, m: 'glow', c: '#ffffff', e: 0.7 });              // shine
    });
    // respirator snout under the eyes
    b.box(0.1, 0.06, 0.06, { y: 0.106, z: -0.137, rx: 0.15, m: 'rubber', c: S.mask, bevel: 0.027 });
    b.cyl(0.021, 0.023, 0.024, { rx: PI / 2 + 0.15, y: 0.1, z: -0.17, m: 'rubber', c: '#2a2d31' });
    for (let i = 0; i < 3; i++) b.box(0.024, 0.0035, 0.005, { y: 0.094 + i * 0.007, z: -0.183, m: 'metal', c: '#111' });
    for (const sd of [-1, 1]) b.at({ x: sd * 0.058, y: 0.094, z: -0.145, ry: sd * 0.75, rx: 0.3 }, () => {
      b.cyl(0.022, 0.022, 0.03, { rx: PI / 2, z: -0.014, m: 'gloss', c: S.acc });
      b.torus(0.023, 0.004, { z: -0.028, m: 'metal', c: '#7a8288' });
    });
    for (const sd of [-1, 1]) b.sphere(0.024, { x: sd * 0.105, y: 0.13, z: -0.1, sz: 0.5, m: 'plastic', c: '#f0a090', r: 0.7 }); // rosy cheeks
    b.at({ y: hy + 0.026, s: 1.2 }, () => b.at({ y: -0.15 }, () => hatGeo(b, H, S)));            // hats were sized for a 0.128 head at y 0.15
  });
  const arm = (side) => built(`ha2_${k}_${side}`, (b) => {
    b.sphere(0.08, { ...acc, sy: 0.92, seg: 18 });                                                        // shoulder ball
    b.capsule(0.066, UA - 0.02, { y: -(UA + 0.02) / 2, ...suit, seg: 16 });                             // bottom cap = elbow ball
    b.cyl(0.032, 0.032, 0.005, { rz: PI / 2, x: side * 0.066, y: -0.08, m: 'paint', c: '#ffffff', tex: 'logo_panic', texFaces: 'side' });
    b.cyl(0.068, 0.068, 0.026, { y: -0.19, ...REFL });
  });
  const fore = built('hf2_' + k, (b) => {
    b.capsule(0.058, FA - 0.04, { y: -FA / 2 + 0.02, ...suit, seg: 16 });
    b.cyl(0.07, 0.062, 0.075, { y: -FA + 0.03, m: 'rubber', c: S.glove, seg: 16 });                      // glove gauntlet
    b.torus(0.069, 0.01, { y: -FA + 0.067, rx: PI / 2, ...acc, seg: 16 });
  });
  const thigh = (side) => built(`ht2_${k}_${side}`, (b) => {
    b.sphere(0.09, { ...suit, seg: 18 });                                                                 // hip ball
    b.capsule(0.087, 0.43, { y: -0.215, ...suit, seg: 16 });                                             // bottom cap = knee ball
    b.box(0.03, 0.12, 0.1, { x: side * 0.084, y: -0.2, ...suit, bevel: 0.012 });                          // cargo pocket
    b.box(0.034, 0.036, 0.106, { x: side * 0.086, y: -0.145, ...acc, bevel: 0.01 });
    b.cyl(0.09, 0.09, 0.03, { y: -0.31, ...REFL });
  });
  const shin = built('hs2_' + k, (b) => {
    b.capsule(0.077, 0.36, { y: -0.18, ...suit, seg: 16 });
    b.box(0.11, 0.12, 0.05, { y: -0.04, z: -0.066, rx: 0.05, m: 'rubber', c: S.acc, bevel: 0.025 });      // knee pad
    b.cyl(0.079, 0.079, 0.02, { y: -0.04, m: 'rubber', c: '#1f2226' });
  });
  const foot = built('hb2_' + k, (b) => {
    const boot = { m: 'leather', c: '#4a3324', str: 0.25 };
    b.cyl(0.085, 0.088, 0.17, { y: 0.03, ...boot, seg: 16 });
    b.box(0.14, 0.095, 0.25, { y: -0.03, z: -0.05, ...boot, bevel: 0.045 });
    b.sphere(0.07, { y: -0.03, z: -0.15, sx: 1.0, sy: 0.75, m: 'leather', c: '#2e2018', str: 0.2 });   // round toe cap
    b.box(0.15, 0.03, 0.285, { y: -0.068, z: -0.05, m: 'rubber', c: '#1b1c1e', bevel: 0.012 });       // sole
    for (let i = 0; i < 6; i++) b.box(0.148, 0.007, 0.014, { y: -0.084, z: -0.17 + i * 0.045, m: 'rubber', c: '#121314' });
    for (let i = 0; i < 4; i++) for (const r of [0.4, -0.4]) b.box(0.075, 0.007, 0.011, { y: 0.012 + i * 0.024, z: -0.08 + i * 0.012, ry: r, m: 'fabric', c: '#e8d8b0' });
    b.cyl(0.09, 0.09, 0.022, { y: 0.11, m: 'leather', c: '#2e2018' });
  });
  return { pelvis, chest, head, armL: arm(-1), armR: arm(1), fore, thighL: thigh(-1), thighR: thigh(1), shin, foot, handL: handGeo(S.glove, -1), handR: handGeo(S.glove, 1) };
}
const pupilGeo = () => built('pupil2', (b) => { b.sphere(0.026, { sz: 0.35, m: 'gloss', c: '#0b0b0e', seg: 20 }); });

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
const _lt = new THREE.Vector3();   // left-hand target (kept apart from _f, which the IK reuses)
const _g1 = new THREE.Vector3(), _g2 = new THREE.Vector3(), _g3 = new THREE.Vector3(), _g4 = new THREE.Vector3(), _gq = new THREE.Quaternion();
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
    // googly eyes: each pupil slides around its eye, pushed by gravity and the head's own motion
    this.eyes = [-1, 1].map((sd) => {
      const f = new THREE.Group(); f.position.set(sd * EYE.x, EYE.y, EYE.z); f.rotation.set(EYE.rx, -sd * EYE.ry, 0);
      const pm = M(pupilGeo()); pm.position.z = -0.011; f.add(pm); this.neck.add(f);
      return { f, p: pm, x: (Math.random() - 0.5) * 0.02, y: -0.01, vx: 0, vy: 0, k: 48 + sd * 7 + Math.random() * 6, c: 2.2 + Math.random() * 1.2 };
    });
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
  // jolt the pupils (shots, emotes)
  boggle(k = 1) { for (const e of this.eyes) { const a = Math.random() * PI * 2; e.vx += Math.cos(a) * 0.6 * k; e.vy += Math.sin(a) * 0.6 * k; } }
  _googly(dt) {
    if (dt <= 0) return;
    this.neck.updateWorldMatrix(true, false);
    const R = EYE.r - 0.03;
    for (const e of this.eyes) {
      // each eye tracks its own motion, so head turns slosh the pupils too
      e.f.updateWorldMatrix(false, false);
      const wp = _g1.setFromMatrixPosition(e.f.matrixWorld);
      if (!e.hp) { e.hp = wp.clone(); e.hv = new THREE.Vector3(); }
      const v = _g2.subVectors(wp, e.hp).divideScalar(dt), acc = _g3.subVectors(v, e.hv).divideScalar(dt);
      if (v.lengthSq() > 400) { v.set(0, 0, 0); acc.set(0, 0, 0); }   // teleport / respawn
      if (acc.lengthSq() > 3600) acc.setLength(60);
      e.hp.copy(wp); e.hv.copy(v);
      _gq.setFromRotationMatrix(e.f.matrixWorld).invert();
      const gl = _g4.set(-acc.x * 1.8, -9.8 - acc.y * 1.8, -acc.z * 1.8).applyQuaternion(_gq);   // felt gravity in eye space
      const n = dt > 0.025 ? 2 : 1, h = dt / n;
      for (let i = 0; i < n; i++) {
        e.vx += (gl.x * 0.07 - e.k * e.x - e.c * e.vx) * h; e.vy += (gl.y * 0.07 - e.k * e.y - e.c * e.vy) * h;
        e.x += e.vx * h; e.y += e.vy * h;
        const r = Math.hypot(e.x, e.y);
        if (r > R) { const nx = e.x / r, ny = e.y / r, vn = e.vx * nx + e.vy * ny; e.x = nx * R; e.y = ny * R; if (vn > 0) { e.vx -= 1.55 * vn * nx; e.vy -= 1.55 * vn * ny; } }
      }
      e.p.position.x = e.x; e.p.position.y = e.y;
    }
  }
  fire(w) {
    this.boggle(w === 'shotgun' ? 0.7 : 0.25);
    if (w === 'wrench') { this.swing = 1; this.swingDir = -this.swingDir; return; }
    this.kick = w === 'shotgun' ? 1.4 : w === 'revolver' ? 1.2 : 0.7;
    if (this.act && this.act.k !== 'reload') this.act = null;
    if (w === 'revolver' && this.gun.parts.cyl) this.cylT = 1;
    if (w === 'shotgun') this.pumpT = 0.0001;
  }
  // emotes / actions: 0 spin, 1 inspect, 2 flex, 3 wave; 'reload'
  play(k, dur) { this.act = { k, t: 0, dur: dur || (k === 'spin' ? 0.8 : k === 'reload' ? 1.6 : 1.4) }; if (k !== 'reload') this.boggle(1.2); }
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
        leftFree = 1; leftT = _lt.set(-0.3, 0.55 + Math.sin(A.t * 14) * 0.03, -0.05); leftR = 'up';
      } else if (A.k === 'wave') {
        leftFree = 1; leftT = _lt.set(-0.36, 0.62, -0.12 + Math.sin(A.t * 13) * 0.08); leftR = 'up';
      } else if (A.k === 'reload') {
        h.rotation.z += bump(t, 0.0, 1.0) * 0.45; h.rotation.x += bump(t, 0.0, 1.0) * 0.25; h.position.y += bump(t, 0, 1) * 0.04;
        if (this.cur === 'smg' && parts.mag) { const out = bump(t, 0.12, 0.7); parts.mag.position.y = parts.mag.userData.rest.y - out * 0.25; parts.mag.visible = out < 0.9; }
        if (this.cur === 'revolver' && parts.crane) { parts.crane.rotation.z = bump(t, 0.05, 0.92) * 1.3; }
        if (this.cur === 'shotgun' && parts.pump) { /* shells go in the loading port */ }
        leftFree = 1; leftT = _lt.set(-0.12 + bump(t, 0.2, 0.8) * 0.02, 0.12 + bump(t, 0.6, 0.95) * 0.12, -0.18);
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
      const tgt = leftT || _lt.set(-0.25, 0.08, -0.02);
      const rm = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(leftR === 'up' ? -1.6 : 0.2, 0, leftR === 'up' ? 0.3 : 0.1)); rm.setPosition(tgt);
      this._hand(this.armL, rm, -1);
    }
    this._googly(dt);
  }
  _hand(A, hm, side) {
    A.ha.matrix.copy(hm); A.ha.matrix.decompose(A.ha.position, A.ha.quaternion, A.ha.scale);
    const W = _f.set(side * WRIST[0], WRIST[1], WRIST[2]).applyMatrix4(hm);
    const E = new THREE.Vector3();
    const st = Math.min(1.3, Math.max(1, A.S.distanceTo(W) / (UA + FA - 0.002)));
    solveIK(A.S, W, UA * st, FA * st, A.pole, E);
    placeSeg(A.up, A.S, E, A.pole); A.up.scale.set(1, st, 1);
    placeSeg(A.fo, E, W, A.pole); A.fo.scale.set(1, Math.max(0.6, E.distanceTo(W) / FA), 1);
  }
}
