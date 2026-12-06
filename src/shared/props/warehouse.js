import { def, PAL } from './registry.js';
const T = ['warehouse'];

def('forklift', { name: 'Forklift', tags: T }, (b) => {
  const y = '#e8b02a', dk = '#2a2c30';
  b.box(1.0, 0.55, 1.5, { y: 0.55, z: -0.1, m: 'paint', c: y, bevel: 0.05 });
  b.box(0.98, 0.3, 0.5, { y: 0.55, z: -0.8, m: 'paint', c: dk, bevel: 0.05 }); // counterweight
  b.box(0.6, 0.12, 0.6, { y: 0.88, z: -0.3, m: 'paint', c: dk, bevel: 0.03 });
  b.box(0.48, 0.12, 0.45, { y: 0.98, z: -0.3, m: 'leather', c: '#222', bevel: 0.04 }); // seat
  b.box(0.48, 0.45, 0.1, { y: 1.22, z: -0.52, rx: -0.15, m: 'leather', c: '#222', bevel: 0.04 });
  // overhead guard
  for (const sx of [-1, 1]) { b.box(0.06, 1.5, 0.06, { x: sx * 0.45, y: 1.55, z: 0.35, rx: 0.06, m: 'steel', c: dk }); b.box(0.06, 1.4, 0.06, { x: sx * 0.45, y: 1.5, z: -0.65, m: 'steel', c: dk }); }
  for (let i = 0; i < 5; i++) b.box(0.96, 0.04, 0.05, { y: 2.28, z: -0.62 + i * 0.25, m: 'steel', c: dk });
  // steering
  b.cyl(0.02, 0.02, 0.35, { y: 1.02, z: 0.15, rx: -0.6, m: 'steel', c: dk });
  b.torus(0.15, 0.018, { y: 1.18, z: 0.05, rx: Math.PI / 2 - 0.6, m: 'rubber', c: '#111' });
  // mast + forks
  for (const sx of [-1, 1]) b.box(0.08, 2.2, 0.1, { x: sx * 0.32, y: 1.15, z: 0.72, m: 'steel', c: '#3a3d42' });
  b.box(0.72, 0.4, 0.06, { y: 0.4, z: 0.8, m: 'steel', c: '#3a3d42' });
  for (const sx of [-1, 1]) b.box(0.12, 0.05, 1.0, { x: sx * 0.22, y: 0.1, z: 1.3, m: 'steel', c: '#55585e' });
  for (const sx of [-1, 1]) b.box(0.12, 0.42, 0.05, { x: sx * 0.22, y: 0.3, z: 0.83, m: 'steel', c: '#55585e' });
  // wheels
  for (const sx of [-1, 1]) {
    b.cyl(0.3, 0.3, 0.24, { x: sx * 0.5, y: 0.3, z: 0.4, rz: Math.PI / 2, m: 'rubber', c: '#1a1a1a' });
    b.cyl(0.15, 0.15, 0.25, { x: sx * 0.5, y: 0.3, z: 0.4, rz: Math.PI / 2, m: 'paint', c: y });
    b.cyl(0.22, 0.22, 0.2, { x: sx * 0.45, y: 0.22, z: -0.75, rz: Math.PI / 2, m: 'rubber', c: '#1a1a1a' });
    b.cyl(0.11, 0.11, 0.21, { x: sx * 0.45, y: 0.22, z: -0.75, rz: Math.PI / 2, m: 'paint', c: y });
  }
  b.cyl(0.07, 0.07, 0.04, { x: 0.35, y: 2.32, z: -0.5, m: 'glow', c: '#ff9a1a' });
  b.box(0.3, 0.2, 0.01, { x: 0.501, y: 0.6, z: -0.1, ry: Math.PI / 2, m: 'paper', c: '#ffd400', tex: 'hazard_stripe' });
});
def('pallet_boxes', { name: 'Wrapped Pallet', tags: T }, (b, r) => {
  const c = '#c9a274';
  for (let i = 0; i < 5; i++) b.box(1.1, 0.022, 0.13, { y: 0.133, z: -0.46 + i * 0.23, m: 'wood', c });
  for (const s of [-1, 0, 1]) b.box(0.1, 0.09, 1.1, { x: s * 0.48, y: 0.077, m: 'wood', c: '#b48c5e' });
  for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) b.box(0.52, 0.4, 0.52, { x: (i % 2 - 0.5) * 0.53, y: 0.35 + k * 0.41, z: (Math.floor(i / 2) - 0.5) * 0.53, m: 'cardboard', c: '#b98f5c', vary: 0.08, bevel: 0.006 });
  b.box(1.08, 0.82, 1.08, { y: 0.56, m: 'ice', c: '#e8f4ff' });
  b.box(0.3, 0.2, 0.004, { x: 0.15, y: 0.7, z: 0.547, m: 'paper', c: '#fff', tex: 'ship_label' });
});
def('hand_truck', { name: 'Hand Truck', tags: T }, (b) => {
  for (const s of [-1, 1]) { b.cyl(0.015, 0.015, 1.25, { x: s * 0.18, y: 0.68, z: -0.12, rx: -0.15, m: 'steel', c: '#c0392b' }); b.cyl(0.13, 0.13, 0.06, { x: s * 0.24, y: 0.13, z: -0.08, rz: Math.PI / 2, m: 'rubber', c: '#1a1a1a' }); b.cyl(0.06, 0.06, 0.065, { x: s * 0.24, y: 0.13, z: -0.08, rz: Math.PI / 2, m: 'chrome' }); }
  for (let i = 0; i < 4; i++) b.cyl(0.01, 0.01, 0.36, { y: 0.35 + i * 0.25, z: -0.1 - i * 0.035, rz: Math.PI / 2, m: 'steel', c: '#c0392b' });
  b.box(0.4, 0.015, 0.2, { y: 0.03, z: 0.04, m: 'steel', c: '#8a8d92' });
  b.torus(0.18, 0.015, { y: 1.3, z: -0.21, arc: Math.PI, m: 'rubber', c: '#222' });
  b.cyl(0.012, 0.012, 0.48, { y: 0.13, z: -0.08, rz: Math.PI / 2, m: 'steel', c: '#555' });
});
def('cable_spool', { name: 'Cable Spool', tags: ['warehouse', 'camp'] }, (b) => {
  for (const s of [-1, 1]) b.cyl(0.55, 0.55, 0.05, { x: s * 0.4, y: 0.55, rz: Math.PI / 2, m: 'wood', c: '#b48c5e', seg: 32 });
  b.cyl(0.42, 0.42, 0.75, { y: 0.55, rz: Math.PI / 2, m: 'rubber', l: 'stripes', str: 0.3, c: '#2f3a5a', seg: 32 });
  b.cyl(0.08, 0.08, 0.9, { y: 0.55, rz: Math.PI / 2, m: 'wood', c: '#8a6a43' });
});
def('propane_tank', { name: 'Propane Tank', tags: ['warehouse', 'camp', 'diner'] }, (b) => {
  b.capsule(0.15, 0.3, { y: 0.32, m: 'gloss', c: '#eef0f2' });
  b.cyl(0.13, 0.15, 0.08, { y: 0.04, m: 'steel', c: '#e0e2e4' });
  b.torus(0.09, 0.012, { y: 0.63, arc: Math.PI, ry: Math.PI / 2, m: 'steel', c: '#e0e2e4' });
  b.cyl(0.02, 0.02, 0.06, { y: 0.6, m: 'brass', c: PAL.brass });
  b.cyl(0.03, 0.03, 0.015, { y: 0.64, m: 'plastic', c: '#2f6fd1' });
});
def('safety_barrier', { name: 'Safety Barrier', tags: ['warehouse', 'school', 'museum'] }, (b) => {
  for (const s of [-1, 1]) { b.box(0.06, 1.0, 0.06, { x: s * 0.6, y: 0.5, m: 'paint', c: '#e8e8e8' }); b.box(0.08, 0.04, 0.5, { x: s * 0.6, y: 0.02, m: 'paint', c: '#333' }); }
  for (const y of [0.85, 0.45]) b.box(1.3, 0.16, 0.03, { y, m: 'paint', c: '#e8352b', tex: 'hazard_stripe', texFaces: 'fb' });
});
def('pallet_jack', { name: 'Pallet Jack', tags: T }, (b) => {
  for (const s of [-1, 1]) { b.box(0.16, 0.06, 1.1, { x: s * 0.2, y: 0.06, z: 0.3, m: 'paint', c: '#c0392b' }); b.cyl(0.04, 0.04, 0.06, { x: s * 0.2, y: 0.04, z: 0.8, rz: Math.PI / 2, m: 'rubber', c: '#222' }); }
  b.box(0.58, 0.2, 0.18, { y: 0.12, z: -0.3, m: 'paint', c: '#c0392b', bevel: 0.02 });
  b.cyl(0.05, 0.05, 0.3, { y: 0.35, z: -0.32, m: 'steel', c: '#444' });
  b.cyl(0.02, 0.02, 1.0, { y: 0.8, z: -0.45, rx: -0.3, m: 'steel', c: '#333' });
  b.torus(0.08, 0.018, { y: 1.28, z: -0.6, rx: -0.3, m: 'rubber', c: '#222' });
  b.cyl(0.08, 0.08, 0.1, { y: 0.08, z: -0.32, rz: Math.PI / 2, m: 'rubber', c: '#222' });
});
def('metal_shelving', { name: 'Metal Shelving', tags: ['warehouse', 'market', 'school'], solid: true }, (b, r) => {
  const c = '#3f6fb5';
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.05, 2.0, 0.05, { x: sx * 0.95, y: 1.0, z: sz * 0.33, m: 'paint', c });
  for (let i = 0; i < 4; i++) { b.box(1.95, 0.04, 0.7, { y: 0.15 + i * 0.6, m: 'steel', l: 'perf', str: 0.3, c: '#9aa0a6' }); b.box(1.95, 0.07, 0.04, { y: 0.15 + i * 0.6, z: 0.35, m: 'paint', c: '#e07a2e' }); }
  for (let i = 0; i < 3; i++) {
    const y = 0.17 + i * 0.6; let x = -0.88;
    while (x < 0.8) { const w = 0.3 + r() * 0.25, h = 0.2 + r() * 0.25; if (r() < 0.8) b.box(w, h, 0.5, { x: x + w / 2, y: y + h / 2, m: 'cardboard', c: '#b98f5c', vary: 0.1 }); x += w + 0.04; }
  }
});
def('workbench', { name: 'Workbench', tags: ['warehouse', 'school', 'camp'] }, (b) => {
  b.box(1.6, 0.07, 0.7, { y: 0.88, m: 'wood', c: '#a77a4a', bevel: 0.01 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.07, 0.85, 0.07, { x: sx * 0.74, y: 0.425, z: sz * 0.3, m: 'wood', c: '#8a6a43' });
  b.box(1.5, 0.03, 0.62, { y: 0.2, m: 'wood', c: '#8a6a43' });
  b.box(1.6, 0.7, 0.03, { y: 1.27, z: -0.34, m: 'wood', l: 'perf', str: 0.6, c: '#c8a77a' });
  b.box(0.3, 0.12, 0.2, { x: 0.6, y: 0.96, z: 0.15, m: 'iron', c: '#3a5a8a' });
  for (const [x, rot] of [[-0.5, 0.2], [-0.3, -0.2], [0.0, 0.0]]) b.box(0.03, 0.25, 0.01, { x, y: 1.3, z: -0.31, rz: rot, m: 'steel', c: '#888' });
  b.box(0.2, 0.05, 0.05, { x: -0.3, y: 0.94, z: 0.1, ry: 0.4, m: 'wood', c: '#c9a274' });
  b.box(0.04, 0.04, 0.25, { x: 0.25, y: 0.93, z: 0.05, ry: -0.3, m: 'steel', c: '#c0392b' });
});
def('hard_hat', { name: 'Hard Hat', tags: T }, (b) => {
  b.sphere(0.13, { y: 0.0, t0: 0, tl: Math.PI / 2, sy: 0.9, m: 'gloss', c: '#f2c230' });
  b.cyl(0.17, 0.17, 0.012, { y: 0.006, sz: 1.15, m: 'gloss', c: '#f2c230' });
  b.box(0.02, 0.02, 0.24, { y: 0.115, m: 'gloss', c: '#e0b020' });
});
def('jerrycan', { name: 'Jerrycan', tags: ['warehouse', 'camp', 'space'] }, (b) => {
  b.box(0.17, 0.45, 0.34, { y: 0.225, m: 'paint', c: '#4b5a2a', bevel: 0.025 });
  b.box(0.18, 0.006, 0.3, { y: 0.15, m: 'paint', c: '#3c4a20' }); b.box(0.18, 0.006, 0.3, { y: 0.3, m: 'paint', c: '#3c4a20' });
  for (let i = 0; i < 3; i++) b.box(0.03, 0.06, 0.03, { y: 0.47, z: -0.06 + i * 0.06, m: 'paint', c: '#4b5a2a' });
  b.box(0.03, 0.03, 0.16, { y: 0.5, m: 'paint', c: '#4b5a2a' });
  b.cyl(0.03, 0.03, 0.05, { y: 0.47, z: 0.12, rx: 0.4, m: 'steel', c: '#666' });
});
def('shipping_container', { name: 'Shipping Container', tags: ['warehouse', 'pirate'], deco: true, solid: true }, (b, r) => {
  const c = ['#b8432f', '#2f6fa8', '#3d7d4a', '#d19a2a'][Math.floor(r() * 4)];
  const L = 6.0, W = 2.4, H = 2.6;
  b.box(W, H, L, { y: H / 2, m: 'paint', c, bevel: 0.04 });
  for (let i = 0; i < 24; i++) for (const s of [-1, 1]) b.box(0.03, H - 0.3, 0.12, { x: s * (W / 2 + 0.005), y: H / 2, z: -L / 2 + 0.2 + i * 0.245, m: 'paint', c });
  for (const s of [-1, 1]) { b.box(W + 0.04, 0.15, 0.15, { y: 0.075, z: s * (L / 2 - 0.07), m: 'paint', c: '#3a3d42' }); b.box(W + 0.04, 0.15, 0.15, { y: H - 0.075, z: s * (L / 2 - 0.07), m: 'paint', c: '#3a3d42' }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.15, H, 0.15, { x: sx * (W / 2 - 0.05), y: H / 2, z: sz * (L / 2 - 0.07), m: 'paint', c: '#3a3d42' });
  for (const s of [-1, 1]) b.box(0.03, H - 0.4, 0.06, { x: s * 0.3, y: H / 2, z: L / 2 + 0.02, m: 'steel', c: '#777' });
  b.box(2.2, 0.75, 0.01, { x: W / 2 + 0.03, y: H - 0.6, ry: Math.PI / 2, m: 'paint', c, tex: 'container_logo', texFaces: 'front' });
  b.box(2.2, 0.75, 0.01, { x: -W / 2 - 0.03, y: H - 0.6, ry: -Math.PI / 2, m: 'paint', c, tex: 'container_logo', texFaces: 'front' });
});
def('tire_stack', { name: 'Tire Stack', tags: ['warehouse', 'camp'] }, (b) => {
  for (let i = 0; i < 4; i++) { b.torus(0.25, 0.1, { y: 0.1 + i * 0.2, rx: Math.PI / 2, rz: i * 0.3, m: 'rubber', c: '#1c1c1e', rseg: 10, seg: 24 }); b.cyl(0.16, 0.16, 0.19, { y: 0.1 + i * 0.2, m: 'rubber', c: '#151517', caps: 'none' }); }
});
def('barrel_plastic', { name: 'Plastic Drum', tags: ['warehouse', 'space', 'pirate'] }, (b) => {
  b.lathe([[0, 0], [0.26, 0], [0.28, 0.04], [0.28, 0.82], [0.25, 0.86], [0, 0.86]], { m: 'plastic', c: '#2f6fb5', seg: 26 });
  for (const y of [0.3, 0.56]) b.torus(0.282, 0.014, { y, rx: Math.PI / 2, m: 'plastic', c: '#2a64a4' });
  b.cyl(0.05, 0.05, 0.03, { x: 0.12, y: 0.87, m: 'plastic', c: '#1d4f86' });
  b.box(0.22, 0.14, 0.004, { y: 0.5, z: 0.282, m: 'paper', c: '#fff', tex: 'hazard_diamond' });
});
