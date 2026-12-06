// Campsite / forest props
import { def, legs4, leafCluster, PAL } from './registry.js';
const T = ['camp'];

def('tent', { name: 'Tent', tags: T, solid: true }, (b) => {
  const c = '#e0702f', c2 = '#c55a22';
  for (const s of [-1, 1]) b.box(1.5, 0.02, 1.9, { x: s * 0.52, y: 0.6, rz: s * -0.86, m: 'fabric', c: s > 0 ? c : c2, l: 'fabric', bevel: 0.005 });
  b.extrude([[-1.04, 0], [1.04, 0], [0, 1.25]], 0.02, { z: -0.95, m: 'fabric', c: c2 });
  b.extrude([[-1.04, 0], [-0.12, 0], [-0.12, 1.1], [0, 1.25]], 0.02, { z: 0.93, m: 'fabric', c: c2 });
  b.extrude([[0.12, 0], [1.04, 0], [0, 1.25], [0.12, 1.1]], 0.02, { z: 0.93, ry: 0, m: 'fabric', c: c2 });
  b.extrude([[-0.12, 0], [0.12, 0], [0.12, 1.1], [-0.12, 1.1]], 0.01, { z: 0.9, m: 'matte', c: '#2a1d14' });
  b.cyl(0.03, 0.03, 2.0, { y: 1.25, rx: Math.PI / 2, m: 'metal', c: '#888' });
  for (const z of [-1, 1]) b.cyl(0.015, 0.015, 1.3, { y: 0.65, z: z * 0.97, m: 'metal', c: '#999' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.tube([[0, 1.25, sz * 0.97], [sx * 1.35, 0.02, sz * 1.2]], 0.006, { m: 'fabric', c: '#ddd' }); b.cyl(0.015, 0.005, 0.15, { x: sx * 1.35, y: 0.05, z: sz * 1.2, m: 'metal', c: '#aaa' }); }
  b.box(2.1, 0.02, 2.0, { y: 0.01, m: 'fabric', c: '#3a5a2a' });
});
def('log_seat', { name: 'Log Seat', tags: T }, (b, r) => {
  b.cyl(0.24, 0.26, 1.6, { y: 0.24, rz: Math.PI / 2, m: 'bark', c: '#5b4030', seg: 14, vary: 0.1 });
  for (const s of [-1, 1]) b.cyl(0.235, 0.235, 0.01, { x: s * 0.805, y: 0.24, rz: Math.PI / 2, m: 'wood', c: '#c9a274', l: 'woodfine', str: 0.5 });
  b.box(1.4, 0.02, 0.3, { y: 0.46, m: 'wood', c: '#b48a5a' });
  b.cyl(0.05, 0.06, 0.25, { x: 0.3, y: 0.44, z: 0.15, rz: 0.4, rx: -0.6, m: 'bark', c: '#5b4030' });
});
def('tree_stump', { name: 'Tree Stump', tags: T }, (b, r) => {
  b.cyl(0.32, 0.4, 0.45, { y: 0.225, m: 'bark', c: '#5a3f2c', seg: 14, vary: 0.15 });
  b.cyl(0.31, 0.31, 0.01, { y: 0.455, m: 'wood', c: '#cfa877', l: 'woodfine', str: 0.6, tex: 'dartboard', texFaces: 'none' });
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(); b.cyl(0.08, 0.12, 0.4, { x: Math.cos(a) * 0.4, y: 0.06, z: Math.sin(a) * 0.4, rz: Math.cos(a) * 1.2, rx: -Math.sin(a) * 1.2, m: 'bark', c: '#4a3424', seg: 8 }); }
  b.blob(0.06, { x: 0.15, y: 0.47, z: -0.1, m: 'foliage', c: '#c94a3a', sy: 0.4 });
});
def('axe_stump', { name: 'Chopping Block', tags: T }, (b) => {
  b.cyl(0.3, 0.33, 0.55, { y: 0.275, m: 'bark', c: '#5a3f2c', seg: 14 });
  b.cyl(0.29, 0.29, 0.01, { y: 0.555, m: 'wood', c: '#cfa877', l: 'woodfine', str: 0.6 });
  b.at({ y: 0.56, rz: 0.5 }, () => {
    b.cyl(0.025, 0.03, 0.75, { y: 0.4, m: 'wood', c: '#b8834f' });
    b.extrude([[0, 0], [0.18, -0.05], [0.22, 0.1], [0.18, 0.18], [0, 0.08]], 0.03, { x: -0.03, y: -0.04, z: -0.015, m: 'steel', c: '#9aa0a6' });
  });
});
def('firewood', { name: 'Firewood Pile', tags: T }, (b, r) => {
  let n = 0;
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) {
    b.cyl(0.08 + r() * 0.03, 0.09, 0.9, { x: -0.27 + i * 0.18 + row * 0.09, y: 0.09 + row * 0.15, z: (r() - 0.5) * 0.1, rx: Math.PI / 2, seg: 7, m: 'bark', c: n++ % 2 ? '#6b4b33' : '#5a3d2a', vary: 0.15 });
  }
});
def('campfire', { name: 'Campfire', tags: T, solid: false, push: false }, (b, r) => {
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.blob(0.12, { x: Math.cos(a) * 0.48, y: 0.07, z: Math.sin(a) * 0.48, m: 'stone', c: ['#7d7a74', '#8f8a82', '#6c6963'][i % 3], sy: 0.65 }); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b.cyl(0.04, 0.06, 0.6, { x: Math.cos(a) * 0.12, y: 0.2, z: Math.sin(a) * 0.12, rz: Math.cos(a) * 0.6, rx: -Math.sin(a) * 0.6, m: 'bark', c: '#3b2a1e' }); }
  b.cyl(0.32, 0.32, 0.02, { y: 0.01, m: 'sand', c: '#2b2420' });
  b.cone(0.2, 0.55, { y: 0.3, m: 'glow', c: '#ff8a2a', seg: 8 });
  b.cone(0.12, 0.42, { y: 0.32, x: 0.04, m: 'glow', c: '#ffd25a', seg: 8 });
  for (let i = 0; i < 6; i++) b.blob(0.04, { x: (r() - 0.5) * 0.3, y: 0.06, z: (r() - 0.5) * 0.3, m: 'glow', c: '#ff5a1a' });
});
def('cooler', { name: 'Cooler', tags: ['camp', 'pirate'] }, (b) => {
  b.box(0.75, 0.42, 0.45, { y: 0.21, m: 'plastic', c: '#2f78c4', bevel: 0.05 });
  b.box(0.78, 0.1, 0.48, { y: 0.46, m: 'plastic', c: '#f2f2f2', bevel: 0.04 });
  b.box(0.7, 0.24, 0.01, { y: 0.2, z: 0.226, m: 'plastic', c: '#fff', tex: 'cooler_lbl', bevel: 0.002 });
  for (const s of [-1, 1]) b.box(0.06, 0.05, 0.12, { x: s * 0.4, y: 0.38, m: 'plastic', c: '#ddd', bevel: 0.015 });
  b.torus(0.18, 0.015, { y: 0.51, arc: Math.PI, rx: 0, m: 'plastic', c: '#ddd' });
});
def('lantern', { name: 'Lantern', tags: ['camp', 'pirate', 'manor'] }, (b) => {
  b.cyl(0.13, 0.15, 0.06, { y: 0.03, m: 'metal', c: '#3c4a3a' });
  b.cyl(0.1, 0.1, 0.24, { y: 0.18, m: 'glass', c: '#ffe8b0', glass: true });
  b.cyl(0.04, 0.04, 0.14, { y: 0.17, m: 'glow', c: '#ffc560' });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.box(0.015, 0.24, 0.015, { x: Math.cos(a) * 0.11, y: 0.18, z: Math.sin(a) * 0.11, m: 'metal', c: '#3c4a3a' }); }
  b.cone(0.14, 0.1, { y: 0.35, m: 'metal', c: '#3c4a3a' });
  b.cyl(0.03, 0.03, 0.04, { y: 0.41, m: 'metal', c: '#3c4a3a' });
  b.torus(0.08, 0.008, { y: 0.44, arc: Math.PI, m: 'metal', c: '#222' });
});
def('canoe', { name: 'Canoe', tags: ['camp', 'pirate'], solid: true }, (b) => {
  const pts = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([Math.sin(t * Math.PI) * 0.42 + 0.02, (t - 0.5) * 3.6]); }
  b.at({ y: 0.46, rx: Math.PI / 2 }, () => {
    b.lathe(pts, { p0: -Math.PI / 2, arc: Math.PI, m: 'paint', c: '#c8423a', seg: 16 });
    b.lathe(pts.map(([r_, y]) => [r_ - 0.03, y]).reverse(), { p0: -Math.PI / 2, arc: Math.PI, m: 'wood', l: 'planks', c: '#b88a5a', seg: 16 });
  });
  for (const s of [-1, 1]) b.box(0.035, 0.035, 3.0, { x: s * 0.42, y: 0.46, m: 'wood', c: '#7a5232' });
  b.box(0.86, 0.03, 0.06, { y: 0.44, m: 'wood', c: '#c9a274' });
  for (const z of [-0.8, 0.8]) b.box(0.55, 0.03, 0.15, { y: 0.32, z, m: 'wood', c: '#c9a274' });
  b.cyl(0.02, 0.02, 1.3, { x: 0.15, y: 0.42, rx: Math.PI / 2, rz: 0.1, m: 'wood', c: '#b8834f' });
  b.box(0.16, 0.02, 0.35, { x: 0.2, y: 0.43, z: 0.8, m: 'wood', c: '#b8834f', bevel: 0.01 });
});
def('picnic_table', { name: 'Picnic Table', tags: T, solid: true }, (b) => {
  const c = '#9a6a43';
  for (let i = 0; i < 4; i++) b.box(1.8, 0.05, 0.17, { y: 0.76, z: -0.27 + i * 0.18, m: 'wood', c, bevel: 0.01 });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) b.box(1.8, 0.05, 0.14, { y: 0.45, z: s * (0.55 + i * 0.15), m: 'wood', c, bevel: 0.01 });
  for (const x of [-0.65, 0.65]) {
    for (const s of [-1, 1]) b.box(0.08, 0.95, 0.08, { x, y: 0.43, z: s * 0.32, rx: s * 0.62, m: 'wood', c: '#835a39' });
    b.box(0.08, 0.06, 1.5, { x, y: 0.4, m: 'wood', c: '#835a39' });
  }
  b.box(0.6, 0.01, 0.4, { x: 0.3, y: 0.79, m: 'fabric', c: '#c8423a', l: 'checker', str: 0.8, uvs: 3 });
});
def('sleeping_bag', { name: 'Sleeping Bag', tags: T }, (b) => {
  b.capsule(0.2, 1.4, { y: 0.15, rx: Math.PI / 2, sy: 0.7, sx: 1.3, m: 'fabric', l: 'knit', c: '#2f6aa8' });
  b.capsule(0.14, 0.35, { y: 0.2, z: -0.7, rz: Math.PI / 2, sz: 0.7, m: 'fabric', c: '#e5e0d2', l: 'knit' });
  b.box(0.02, 0.02, 1.4, { x: 0.25, y: 0.22, m: 'metal', c: '#c9ccd1' });
});
def('camp_chair', { name: 'Camp Chair', tags: ['camp', 'pirate'] }, (b) => {
  const c = '#2f6b3a';
  for (const s of [-1, 1]) { b.cyl(0.012, 0.012, 0.65, { x: s * 0.24, y: 0.3, z: 0.05, rx: 0.5, m: 'metal', c: '#333' }); b.cyl(0.012, 0.012, 0.65, { x: s * 0.24, y: 0.3, z: -0.05, rx: -0.5, m: 'metal', c: '#333' }); b.cyl(0.012, 0.012, 0.45, { x: s * 0.26, y: 0.75, z: -0.22, rx: -0.2, m: 'metal', c: '#333' }); b.box(0.06, 0.02, 0.35, { x: s * 0.28, y: 0.6, z: 0.0, m: 'plastic', c: '#222' }); }
  b.box(0.5, 0.02, 0.4, { y: 0.45, m: 'fabric', c, l: 'fabric', bevel: 0.01, sx: 1 });
  b.box(0.5, 0.45, 0.02, { y: 0.72, z: -0.22, rx: -0.2, m: 'fabric', c, l: 'fabric' });
  b.cyl(0.04, 0.035, 0.1, { x: 0.28, y: 0.66, z: 0.1, m: 'metal', c: '#c8423a' });
});
def('mushroom', { name: 'Toadstool', tags: ['camp', 'manor'] }, (b, r) => {
  b.cyl(0.07, 0.09, 0.32, { y: 0.16, m: 'ceramic', c: '#f1ead8', seg: 12 });
  b.sphere(0.24, { y: 0.32, t0: 0, tl: Math.PI / 2, sy: 0.7, m: 'gloss', c: '#d6362c' });
  b.cyl(0.235, 0.235, 0.01, { y: 0.32, m: 'matte', c: '#efe2c6', caps: 'bottom' });
  for (let i = 0; i < 8; i++) { const a = r() * Math.PI * 2, d = 0.05 + r() * 0.14; const yy = Math.sqrt(Math.max(0, 0.24 * 0.24 - d * d)) * 0.7; b.sphere(0.025 + r() * 0.015, { x: Math.cos(a) * d, y: 0.32 + yy, z: Math.sin(a) * d, sy: 0.4, m: 'matte', c: '#fff' }); }
});
def('bush', { name: 'Bush', tags: ['camp', 'common', 'manor'] }, (b, r) => {
  for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = r() * 0.3; b.blob(0.3 + r() * 0.15, { x: Math.cos(a) * d, y: 0.35 + r() * 0.25, z: Math.sin(a) * d, m: 'foliage', c: ['#3f7a35', '#4c8a3c', '#356a2e'][i % 3], jitter: 0.25 }); }
  for (let i = 0; i < 5; i++) b.sphere(0.035, { x: (r() - 0.5) * 0.7, y: 0.4 + r() * 0.4, z: 0.35 + r() * 0.15, m: 'gloss', c: '#c8282a' });
});
def('pine_tree', { name: 'Pine Tree', tags: T, deco: true, solid: true }, (b, r) => {
  b.cyl(0.14, 0.2, 1.4, { y: 0.7, m: 'bark', c: '#5a3f2c', seg: 10 });
  for (let i = 0; i < 5; i++) { const y = 1.0 + i * 0.75, rad = 1.5 - i * 0.26; b.cone(rad, 1.25, { y: y + 0.62, m: 'foliage', c: i % 2 ? '#2f5e34' : '#356b3a', seg: 10, vary: 0.08 }); }
});
def('rock', { name: 'Rock', tags: ['camp', 'pirate', 'museum'] }, (b, r) => {
  b.blob(0.45, { y: 0.28, sy: 0.65, sx: 1.2, m: 'stone', c: '#878580', jitter: 0.3 });
  b.blob(0.22, { x: 0.45, y: 0.12, z: 0.1, sy: 0.6, m: 'stone', c: '#7a7873', jitter: 0.3 });
  b.blob(0.18, { x: -0.1, y: 0.5, z: 0.1, sy: 0.4, sx: 1.4, m: 'foliage', c: '#4f7a3c', jitter: 0.4 });
});
def('guitar', { name: 'Guitar', tags: ['camp', 'diner', 'house'] }, (b) => {
  b.at({ rx: -0.25, z: -0.15 }, () => {
    b.cyl(0.22, 0.22, 0.1, { y: 0.24, rx: Math.PI / 2, m: 'woodfine', c: '#c98a45' });
    b.cyl(0.17, 0.17, 0.1, { y: 0.52, rx: Math.PI / 2, m: 'woodfine', c: '#c98a45' });
    b.cyl(0.06, 0.06, 0.01, { y: 0.42, z: 0.051, rx: Math.PI / 2, m: 'matte', c: '#1a1410' });
    b.box(0.05, 0.6, 0.03, { y: 0.92, z: 0.03, m: 'woodfine', c: '#4a2e1c' });
    b.box(0.09, 0.15, 0.03, { y: 1.28, z: 0.02, m: 'woodfine', c: '#3a2417', bevel: 0.01 });
    b.box(0.12, 0.02, 0.02, { y: 0.22, z: 0.055, m: 'woodfine', c: '#3a2417' });
    for (let i = 0; i < 6; i++) b.box(0.002, 0.95, 0.002, { x: -0.02 + i * 0.008, y: 0.72, z: 0.058, m: 'chrome' });
  });
});
def('thermos', { name: 'Thermos', tags: T }, (b) => {
  b.cyl(0.05, 0.05, 0.3, { y: 0.15, m: 'paint', c: '#3a7a4a' });
  b.cyl(0.052, 0.052, 0.07, { y: 0.335, m: 'steel' });
  b.cyl(0.042, 0.045, 0.03, { y: 0.385, m: 'plastic', c: '#222' });
});
def('bird_house', { name: 'Bird House', tags: ['camp', 'house'] }, (b) => {
  b.cyl(0.03, 0.03, 1.0, { y: 0.5, m: 'wood', c: '#7a5232' });
  b.box(0.3, 0.32, 0.3, { y: 1.16, m: 'woodpaint', c: '#e9dcc0', bevel: 0.01 });
  for (const s of [-1, 1]) b.box(0.24, 0.02, 0.38, { x: s * 0.09, y: 1.4, rz: s * -0.7, m: 'woodpaint', c: '#b23a32' });
  b.cyl(0.05, 0.05, 0.01, { y: 1.2, z: 0.151, rx: Math.PI / 2, m: 'matte', c: '#1a1410' });
  b.cyl(0.008, 0.008, 0.08, { y: 1.1, z: 0.18, rx: Math.PI / 2, m: 'wood', c: '#7a5232' });
});
def('trail_sign', { name: 'Trail Sign', tags: T }, (b) => {
  b.cyl(0.06, 0.07, 1.6, { y: 0.8, m: 'wood', c: '#7a5232', seg: 8 });
  b.box(0.9, 0.5, 0.05, { y: 1.3, z: 0.07, m: 'wood', c: '#8a5d38', tex: 'trail_map', bevel: 0.015 });
  b.box(0.6, 0.15, 0.04, { x: 0.25, y: 0.85, z: 0.07, ry: 0.2, m: 'wood', c: '#a7744a', bevel: 0.01 });
});
def('marshmallow_bag', { name: 'Marshmallows', tags: T }, (b) => {
  b.box(0.22, 0.28, 0.1, { y: 0.14, m: 'plastic', c: '#fff', tex: 'marshmallow', texFaces: 'fb', bevel: 0.03 });
  b.box(0.16, 0.03, 0.05, { y: 0.29, m: 'plastic', c: '#4fa0e0' });
});
def('kayak_paddle', { name: 'Paddle', tags: ['camp', 'pirate'] }, (b) => {
  b.cyl(0.02, 0.02, 1.8, { y: 0.03, rz: Math.PI / 2, m: 'metal', c: '#444' });
  for (const s of [-1, 1]) b.box(0.4, 0.015, 0.16, { x: s * 0.98, y: 0.03, rx: s * 0.4, m: 'plastic', c: '#f2c230', bevel: 0.03 });
});
def('outhouse', { name: 'Outhouse', tags: T, solid: true }, (b) => {
  b.box(1.1, 2.1, 1.1, { y: 1.05, m: 'wood', l: 'planks', c: '#8a6142', bevel: 0.02 });
  b.box(1.3, 0.08, 1.3, { y: 2.18, rx: 0.15, m: 'wood', l: 'shingles', c: '#5c4a3a', bevel: 0.02 });
  b.box(0.75, 1.75, 0.04, { y: 0.92, z: 0.56, m: 'wood', l: 'planks', c: '#9a6e4a', bevel: 0.01 });
  b.extrude([[-0.08, 0], [0, 0.1], [0.08, 0], [0.05, -0.12], [-0.05, -0.12]], 0.02, { y: 1.65, z: 0.585, m: 'matte', c: '#1a1410' });
  b.cyl(0.03, 0.03, 0.06, { x: 0.28, y: 0.95, z: 0.6, rx: Math.PI / 2, m: 'iron', c: '#333' });
});
def('bear_trap_sign', { name: 'Bear Sign', tags: T }, (b) => {
  for (const s of [-1, 1]) b.cyl(0.04, 0.05, 1.3, { x: s * 0.4, y: 0.65, m: 'wood', c: '#7a5232', seg: 8 });
  b.box(1.0, 0.6, 0.04, { y: 1.1, z: 0.05, m: 'woodpaint', c: '#e9dcc0', tex: 'sign_bears', bevel: 0.015 });
});
def('fishing_rod', { name: 'Fishing Rod', tags: ['camp', 'pirate'] }, (b) => {
  b.cyl(0.012, 0.006, 1.9, { y: 0.02, x: 0.1, rz: Math.PI / 2 - 0.02, m: 'gloss', c: '#2a2a2a' });
  b.cyl(0.025, 0.025, 0.3, { x: -0.7, y: 0.03, rz: Math.PI / 2, m: 'rubber', c: '#7a4a2a' });
  b.cyl(0.05, 0.05, 0.05, { x: -0.55, y: 0.06, m: 'metal', c: '#888' });
  b.cyl(0.06, 0.06, 0.12, { x: 0.3, y: 0.06, z: 0.25, m: 'plastic', c: '#c8423a', caps: 'both' });
});
def('camp_stove', { name: 'Camp Stove', tags: T }, (b) => {
  b.box(0.55, 0.12, 0.3, { y: 0.06, m: 'paint', c: '#3a6a3a', bevel: 0.02 });
  for (const s of [-1, 1]) { b.torus(0.08, 0.008, { x: s * 0.14, y: 0.125, rx: Math.PI / 2, m: 'iron', c: '#222' }); b.cyl(0.02, 0.02, 0.03, { x: s * 0.2, y: 0.06, z: 0.16, rx: Math.PI / 2, m: 'chrome' }); }
  b.box(0.55, 0.2, 0.02, { y: 0.22, z: -0.15, m: 'paint', c: '#3a6a3a' });
  b.cyl(0.11, 0.1, 0.12, { x: 0.14, y: 0.2, m: 'steel', caps: 'bottom' });
  b.cyl(0.1, 0.1, 0.005, { x: 0.14, y: 0.25, m: 'food', c: '#a8642a', caps: 'top' });
});
