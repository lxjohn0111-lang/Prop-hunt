// Space station props
import { def, legs4, leafCluster, PAL } from './registry.js';
const T = ['space'];
const HULL = '#d9dde2', DARK = '#3a3f48', ACC = '#f2a23a';

def('space_crate', { name: 'Supply Crate', tags: T }, (b) => {
  b.box(0.9, 0.7, 0.7, { y: 0.35, m: 'paint', c: HULL, bevel: 0.06 });
  for (const s of [-1, 1]) b.box(0.08, 0.72, 0.72, { x: s * 0.36, y: 0.35, m: 'metal', c: DARK, bevel: 0.03 });
  b.box(0.6, 0.4, 0.01, { y: 0.38, z: 0.352, m: 'paint', c: '#fff', tex: 'supply_crate' });
  b.box(0.92, 0.06, 0.06, { y: 0.03, z: 0.32, m: 'rubber', c: '#222' });
  for (const s of [-1, 1]) b.box(0.22, 0.05, 0.05, { x: s * 0.2, y: 0.72, m: 'metal', c: ACC, bevel: 0.015 });
});
def('o2_tank', { name: 'O2 Tank', tags: T }, (b) => {
  b.capsule(0.18, 0.9, { y: 0.63, m: 'paint', c: '#2f7ac9' });
  b.cyl(0.182, 0.182, 0.35, { y: 0.55, m: 'paint', c: '#fff', tex: 'o2_label', caps: 'none' });
  b.cyl(0.05, 0.06, 0.1, { y: 1.32, m: 'chrome' });
  b.cyl(0.06, 0.06, 0.02, { y: 1.36, x: 0.06, rz: Math.PI / 2, m: 'paint', c: '#c8423a' });
  b.cyl(0.2, 0.2, 0.08, { y: 0.04, m: 'metal', c: DARK });
});
def('server_rack', { name: 'Server Rack', tags: ['space', 'office'], solid: true }, (b) => {
  b.box(0.65, 2.0, 0.8, { y: 1.0, m: 'metal', c: '#24272d', bevel: 0.02 });
  b.box(0.58, 1.85, 0.01, { y: 1.0, z: 0.405, m: 'gloss', c: '#fff', tex: 'server_lights' });
  b.box(0.6, 1.9, 0.01, { y: 1.0, z: 0.415, m: 'glass', c: '#9fb6c9' });
  b.box(0.03, 0.4, 0.03, { x: 0.27, y: 1.1, z: 0.43, m: 'chrome' });
  for (const s of [-1, 1]) b.box(0.01, 1.6, 0.6, { x: s * 0.326, y: 1.0, m: 'metal', c: '#2e3138', l: 'perf', str: 0.9, uvs: 0.15 });
});
def('control_console', { name: 'Console', tags: T, solid: true }, (b) => {
  b.box(1.4, 0.8, 0.6, { y: 0.4, m: 'paint', c: HULL, bevel: 0.04 });
  b.box(1.4, 0.08, 0.6, { y: 0.88, z: 0.08, rx: 0.35, m: 'paint', c: DARK, bevel: 0.03 });
  b.box(1.3, 0.5, 0.01, { y: 0.9, z: 0.09, rx: 0.35 - Math.PI / 2, m: 'gloss', c: '#fff', tex: 'panel_buttons' });
  b.box(1.4, 0.6, 0.1, { y: 1.3, z: -0.25, m: 'paint', c: DARK, bevel: 0.03 });
  for (let i = 0; i < 2; i++) b.box(0.6, 0.45, 0.01, { x: -0.33 + i * 0.66, y: 1.3, z: -0.195, m: 'screen', c: '#fff', tex: i ? 'scr_radar' : 'scr_graph' });
  b.box(0.04, 0.12, 0.04, { x: 0.5, y: 0.98, z: 0.15, rx: 0.3, m: 'chrome' });
  b.sphere(0.035, { x: 0.5, y: 1.06, z: 0.17, m: 'gloss', c: '#e74c3c' });
});
def('cryo_pod', { name: 'Cryo Pod', tags: T, solid: true }, (b) => {
  b.cyl(0.55, 0.6, 0.2, { y: 0.1, m: 'metal', c: DARK });
  b.capsule(0.45, 1.2, { y: 1.15, m: 'paint', c: HULL, sz: 0.85 });
  b.capsule(0.38, 1.0, { y: 1.15, z: 0.12, sz: 0.7, m: 'glass', c: '#8ad8ff' });
  b.capsule(0.18, 0.6, { y: 1.1, z: 0.08, m: 'softglow', c: '#5cc9e8', e: 0.5 });
  b.torus(0.46, 0.04, { y: 0.55, rx: Math.PI / 2, m: 'metal', c: ACC, sz: 0.85 });
  b.box(0.2, 0.12, 0.01, { y: 0.4, z: 0.55, m: 'screen', c: '#fff', tex: 'scr_alien' });
  for (const s of [-1, 1]) b.tube([[s * 0.4, 0.2, -0.2], [s * 0.6, 0.6, -0.35], [s * 0.45, 1.6, -0.35]], 0.04, { m: 'rubber', c: '#222' });
});
def('hydro_plant', { name: 'Hydroponics', tags: T }, (b, r) => {
  b.box(0.9, 0.35, 0.5, { y: 0.175, m: 'paint', c: HULL, bevel: 0.03 });
  b.box(0.85, 0.02, 0.45, { y: 0.35, m: 'water', c: '#4aa0b8' });
  for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.22; b.cyl(0.006, 0.006, 0.3, { x, y: 0.5, m: 'foliage', c: '#4f8a3a' }); leafCluster(b, r, x, 0.6, 0, 6, 0.12, i % 2 ? '#5fa84a' : '#4f8a3a'); if (i % 2) b.sphere(0.04, { x, y: 0.55, z: 0.06, m: 'gloss', c: '#e74c3c' }); }
  b.box(0.95, 0.04, 0.08, { y: 0.95, m: 'metal', c: DARK });
  b.box(0.9, 0.02, 0.06, { y: 0.925, m: 'glow', c: '#e05cff' });
  for (const s of [-1, 1]) b.box(0.03, 0.6, 0.03, { x: s * 0.45, y: 0.65, m: 'metal', c: DARK });
});
def('space_helmet', { name: 'Space Helmet', tags: T }, (b) => {
  b.sphere(0.22, { y: 0.26, m: 'paint', c: '#f4f4f0' });
  b.sphere(0.2, { y: 0.27, z: 0.04, sx: 0.85, sy: 0.7, t0: 0, tl: Math.PI * 0.6, rx: Math.PI / 2, m: 'gloss', c: '#e5a43a', mt: 0.9, r: 0.08 });
  b.cyl(0.2, 0.2, 0.08, { y: 0.06, m: 'metal', c: '#888' });
  b.box(0.08, 0.04, 0.02, { x: 0.15, y: 0.4, z: 0.12, ry: 0.6, m: 'glow', c: '#5cf2ff' });
});
def('droid', { name: 'Utility Droid', tags: T }, (b) => {
  b.cyl(0.28, 0.3, 0.6, { y: 0.4, m: 'paint', c: '#f4f4f0' });
  b.sphere(0.28, { y: 0.7, t0: 0, tl: Math.PI / 2, m: 'metal', c: '#b9c0c8' });
  b.cyl(0.07, 0.07, 0.03, { y: 0.85, z: 0.22, rx: 1.1, m: 'glass', c: '#111' });
  b.sphere(0.035, { y: 0.86, z: 0.24, m: 'glow', c: '#ff3b3b' });
  for (let i = 0; i < 3; i++) b.box(0.1, 0.12, 0.01, { x: -0.1 + i * 0.1, y: 0.45, z: 0.29, m: 'paint', c: ['#2f7ac9', '#c8423a', '#2f7ac9'][i] });
  for (const s of [-1, 1]) { b.box(0.1, 0.55, 0.14, { x: s * 0.33, y: 0.3, m: 'paint', c: '#f4f4f0', bevel: 0.03 }); b.box(0.14, 0.08, 0.22, { x: s * 0.33, y: 0.04, m: 'metal', c: '#888', bevel: 0.02 }); }
  b.cyl(0.18, 0.22, 0.12, { y: 0.06, m: 'metal', c: '#888' });
});
def('radar_dish', { name: 'Comm Dish', tags: T }, (b) => {
  b.cyl(0.08, 0.12, 0.8, { y: 0.4, m: 'metal', c: DARK });
  b.at({ y: 0.95, rx: -0.7 }, () => {
    b.lathe([[0.02, 0], [0.3, 0.05], [0.55, 0.18], [0.6, 0.22], [0.58, 0.23], [0.02, 0.02]], { m: 'paint', c: HULL, seg: 28 });
    for (let i = 0; i < 3; i++) { const a = i * 2.094; b.cyl(0.01, 0.01, 0.55, { x: Math.sin(a) * 0.25, y: 0.38, z: Math.cos(a) * 0.25, rx: Math.cos(a) * -0.42, rz: Math.sin(a) * 0.42, m: 'metal', c: '#999' }); }
    b.cyl(0.05, 0.04, 0.1, { y: 0.6, m: 'metal', c: ACC });
  });
});
def('lab_tank', { name: 'Specimen Tank', tags: ['space', 'manor', 'museum'], solid: true }, (b) => {
  b.cyl(0.42, 0.45, 0.3, { y: 0.15, m: 'metal', c: DARK });
  b.cyl(0.38, 0.38, 1.3, { y: 0.95, m: 'glass', c: '#7bffb0', caps: 'none' });
  b.cyl(0.36, 0.36, 1.2, { y: 0.92, m: 'softglow', c: '#3ad48a', e: 0.3, caps: 'top' });
  b.blob(0.2, { y: 1.05, sy: 1.4, m: 'gloss', c: '#8a6a9a', jitter: 0.25 });
  b.sphere(0.03, { x: 0.06, y: 1.2, z: 0.15, m: 'glow', c: '#fff6a0' });
  b.cyl(0.42, 0.42, 0.2, { y: 1.7, m: 'metal', c: DARK });
  b.tube([[0, 1.8, 0], [0, 2.1, -0.2], [0.3, 2.2, -0.5]], 0.05, { m: 'rubber', c: '#222' });
  for (let i = 0; i < 5; i++) b.sphere(0.02, { x: Math.sin(i) * 0.2, y: 0.4 + i * 0.25, z: Math.cos(i * 2) * 0.2, m: 'glass', c: '#ddffee' });
});
def('space_suit', { name: 'Space Suit', tags: T }, (b) => {
  const c = '#f2f0ea';
  b.cyl(0.03, 0.03, 1.6, { y: 0.8, z: -0.25, m: 'metal', c: '#888' });
  b.cyl(0.25, 0.3, 0.06, { y: 0.03, m: 'metal', c: DARK });
  for (const s of [-1, 1]) { b.capsule(0.1, 0.5, { x: s * 0.13, y: 0.45, m: 'fabric', c, l: 'knit' }); b.box(0.16, 0.12, 0.24, { x: s * 0.13, y: 0.09, z: 0.04, m: 'rubber', c: '#555', bevel: 0.04 }); b.capsule(0.08, 0.45, { x: s * 0.38, y: 1.08, rz: s * 0.2, m: 'fabric', c, l: 'knit' }); b.sphere(0.09, { x: s * 0.44, y: 0.8, m: 'rubber', c: '#777' }); }
  b.capsule(0.27, 0.4, { y: 1.12, sz: 0.75, m: 'fabric', c, l: 'knit' });
  b.box(0.3, 0.2, 0.06, { y: 1.12, z: 0.2, m: 'paint', c: '#ddd', tex: 'panel_buttons', bevel: 0.02 });
  b.box(0.45, 0.6, 0.22, { y: 1.15, z: -0.2, m: 'paint', c: '#ccc', bevel: 0.04 });
  b.cyl(0.07, 0.07, 0.01, { x: -0.15, y: 1.3, z: 0.2, rx: Math.PI / 2, m: 'paint', c: '#fff', tex: 'mission_patch', texFaces: 'top' });
  b.sphere(0.22, { y: 1.65, m: 'glass', c: '#aee0ff' });
  b.cyl(0.18, 0.2, 0.06, { y: 1.46, m: 'metal', c: '#888' });
});
def('moon_rover', { name: 'Rover', tags: T, solid: true }, (b) => {
  b.box(1.2, 0.3, 1.8, { y: 0.6, m: 'paint', c: HULL, bevel: 0.05 });
  for (const sx of [-1, 1]) for (const z of [-0.65, 0, 0.65]) { b.cyl(0.28, 0.28, 0.22, { x: sx * 0.72, y: 0.3, z, rz: Math.PI / 2, m: 'rubber', c: '#555', l: 'diamond', str: 0.8, uvs: 0.15 }); b.cyl(0.12, 0.12, 0.24, { x: sx * 0.72, y: 0.3, z, rz: Math.PI / 2, m: 'metal', c: ACC }); }
  b.box(0.9, 0.4, 0.6, { y: 0.95, z: -0.4, m: 'metal', c: '#999', bevel: 0.03 });
  b.box(1.0, 0.03, 0.8, { y: 1.2, z: 0.4, m: 'gloss', c: '#1c2a55', l: 'checker', str: 0.4, uvs: 0.15 });
  for (const s of [-1, 1]) b.cyl(0.02, 0.02, 0.4, { x: s * 0.45, y: 0.95, z: 0.4, m: 'metal', c: '#888' });
  b.cyl(0.01, 0.01, 0.8, { x: 0.5, y: 1.4, z: -0.6, m: 'chrome' });
  b.sphere(0.04, { x: 0.5, y: 1.82, z: -0.6, m: 'glow', c: '#ff3b3b' });
});
def('medkit', { name: 'Med Kit', tags: ['space', 'warehouse', 'school'] }, (b) => {
  b.box(0.42, 0.28, 0.16, { y: 0.14, m: 'plastic', c: '#f4f4f0', bevel: 0.03 });
  b.box(0.08, 0.2, 0.01, { y: 0.15, z: 0.083, m: 'plastic', c: '#e53935' }); b.box(0.2, 0.08, 0.01, { y: 0.15, z: 0.083, m: 'plastic', c: '#e53935' });
  b.torus(0.06, 0.012, { y: 0.29, arc: Math.PI, m: 'plastic', c: '#888' });
});
def('space_food', { name: 'Space Food', tags: T }, (b) => {
  b.box(0.18, 0.26, 0.04, { y: 0.13, m: 'chrome', c: '#cfd6dd', tex: 'cookie_box', texFaces: 'fb', bevel: 0.015 });
  b.cyl(0.015, 0.015, 0.04, { y: 0.28, m: 'plastic', c: '#2f7ac9' });
});
def('reactor_core', { name: 'Reactor Core', tags: T, deco: true, solid: true }, (b) => {
  b.cyl(0.9, 1.0, 0.4, { y: 0.2, m: 'metal', c: DARK });
  b.cyl(0.5, 0.5, 2.4, { y: 1.6, m: 'glass', c: '#7fe8ff', caps: 'none' });
  b.cyl(0.32, 0.32, 2.3, { y: 1.6, m: 'glow', c: '#5cf2ff' });
  for (let i = 0; i < 4; i++) b.torus(0.55, 0.06, { y: 0.7 + i * 0.6, rx: Math.PI / 2, m: 'metal', c: ACC });
  b.cyl(0.9, 0.7, 0.4, { y: 3.0, m: 'metal', c: DARK });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.box(0.12, 3.0, 0.12, { x: Math.sin(a) * 0.75, y: 1.6, z: Math.cos(a) * 0.75, m: 'metal', c: HULL }); }
});
def('alien_plushie', { name: 'Alien Plush', tags: ['space', 'toys'] }, (b) => {
  const c = '#7ad65a';
  b.sphere(0.18, { y: 0.2, sy: 1.1, m: 'fabric', c, l: 'carpet' });
  b.sphere(0.2, { y: 0.5, sx: 1.2, m: 'fabric', c, l: 'carpet' });
  for (const s of [-1, 1]) { b.sphere(0.07, { x: s * 0.09, y: 0.53, z: 0.15, sy: 1.3, sz: 0.5, m: 'gloss', c: '#111' }); b.cyl(0.008, 0.008, 0.18, { x: s * 0.1, y: 0.75, rz: s * -0.3, m: 'fabric', c }); b.sphere(0.035, { x: s * 0.13, y: 0.85, m: 'gloss', c: '#e84393' }); b.capsule(0.05, 0.1, { x: s * 0.2, y: 0.22, rz: s * 0.9, m: 'fabric', c, l: 'carpet' }); }
});
def('airlock_door', { name: 'Airlock', tags: T, deco: true, wall: true }, (b) => {
  b.box(2.0, 2.6, 0.2, { y: 1.3, m: 'metal', c: DARK, bevel: 0.05 });
  for (const s of [-1, 1]) b.box(0.88, 2.2, 0.08, { x: s * 0.45, y: 1.15, z: 0.12, m: 'paint', c: HULL, bevel: 0.03 });
  b.box(0.04, 2.2, 0.09, { y: 1.15, z: 0.12, m: 'rubber', c: '#222' });
  b.box(1.76, 0.12, 0.02, { y: 2.32, z: 0.11, m: 'paint', c: '#fff', tex: 'hazard_stripe' });
  b.cyl(0.15, 0.15, 0.04, { y: 1.3, z: 0.18, rx: Math.PI / 2, m: 'glass', c: '#9fd8ff' });
});
