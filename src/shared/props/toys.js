// Giant toys for the "Giant's Playroom" (everything is huge, players are tiny)
import { def, PAL } from './registry.js';
const T = ['toys'];
const BLOCKC = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#e67e22', '#e84393', '#1abc9c'];

for (let i = 0; i < 8; i++) def('toy_block_' + i, { name: 'Toy Block', tags: T }, (b) => {
  const s = 0.8;
  b.box(s, s, s, { y: s / 2, m: 'woodpaint', c: BLOCKC[i], bevel: 0.05 });
  for (const [rx, ry] of [[0, 0], [0, Math.PI / 2], [0, Math.PI], [0, -Math.PI / 2], [-Math.PI / 2, 0]]) {
    b.at({ y: s / 2, rx, ry }, () => b.box(s * 0.78, s * 0.78, 0.01, { z: s / 2 + 0.002, m: 'woodpaint', c: '#fff', tex: 'block_' + ((i + Math.round(ry * 2)) & 7), bevel: 0.002 }));
  }
});
def('teddy_bear', { name: 'Teddy Bear', tags: T }, (b) => {
  const c = '#b07a48', lt = '#e8c79a';
  b.sphere(0.42, { y: 0.48, sy: 1.15, sz: 0.9, m: 'fabric', l: 'carpet', c });
  b.sphere(0.26, { y: 0.48, z: 0.25, sy: 1.1, sz: 0.4, m: 'fabric', l: 'carpet', c: lt });
  b.sphere(0.32, { y: 1.12, m: 'fabric', l: 'carpet', c });
  b.sphere(0.14, { y: 1.04, z: 0.26, sy: 0.75, m: 'fabric', l: 'carpet', c: lt });
  b.sphere(0.05, { y: 1.09, z: 0.38, sy: 0.7, m: 'gloss', c: '#2a1a12' });
  for (const s of [-1, 1]) {
    b.sphere(0.04, { x: s * 0.12, y: 1.2, z: 0.28, m: 'gloss', c: '#111' });
    b.sphere(0.11, { x: s * 0.24, y: 1.38, sz: 0.5, m: 'fabric', l: 'carpet', c });
    b.sphere(0.065, { x: s * 0.24, y: 1.38, z: 0.04, sz: 0.3, m: 'fabric', l: 'carpet', c: lt });
    b.capsule(0.13, 0.3, { x: s * 0.4, y: 0.6, z: 0.12, rz: s * 0.6, rx: -0.4, m: 'fabric', l: 'carpet', c });
    b.capsule(0.15, 0.25, { x: s * 0.24, y: 0.15, z: 0.35, rx: Math.PI / 2, m: 'fabric', l: 'carpet', c });
    b.sphere(0.12, { x: s * 0.24, y: 0.15, z: 0.55, sz: 0.3, m: 'fabric', l: 'carpet', c: lt });
  }
  b.torus(0.17, 0.03, { y: 0.84, rx: Math.PI / 2, m: 'fabric', c: '#c8322b' });
  b.sphere(0.06, { y: 0.83, z: 0.19, sx: 1.6, sz: 0.5, m: 'fabric', c: '#c8322b' });
});
def('giant_duck', { name: 'Rubber Duck', tags: ['toys', 'pirate'] }, (b) => {
  b.sphere(0.5, { y: 0.4, sx: 1.25, sy: 0.8, m: 'gloss', c: '#ffd23f' });
  b.sphere(0.32, { y: 0.95, x: 0.28, m: 'gloss', c: '#ffd23f' });
  b.sphere(0.16, { x: 0.62, y: 0.88, sx: 1.2, sy: 0.4, sz: 0.75, m: 'gloss', c: '#ff8a2a' });
  for (const s of [-1, 1]) { b.sphere(0.06, { x: 0.5, y: 1.05, z: s * 0.17, m: 'gloss', c: '#fff' }); b.sphere(0.035, { x: 0.54, y: 1.05, z: s * 0.19, m: 'gloss', c: '#111' }); }
  b.sphere(0.25, { x: -0.5, y: 0.6, sx: 0.6, sy: 1, rz: 0.7, m: 'gloss', c: '#ffd23f' });
  for (const s of [-1, 1]) b.sphere(0.3, { y: 0.45, z: s * 0.32, sx: 1.1, sy: 0.6, sz: 0.35, rx: s * 0.2, m: 'gloss', c: '#f6c42e' });
});
def('toy_car', { name: 'Toy Car', tags: T }, (b) => {
  const c = '#e74c3c';
  b.box(1.0, 0.35, 1.7, { y: 0.4, m: 'gloss', c, bevel: 0.12 });
  b.box(0.85, 0.35, 0.85, { y: 0.72, z: -0.1, m: 'gloss', c, bevel: 0.12 });
  for (const z of [0.31, -0.51]) b.box(0.78, 0.28, 0.02, { y: 0.74, z, rx: z > 0 ? -0.3 : 0.3, m: 'glass', c: '#bfe6ff' });
  for (const s of [-1, 1]) b.box(0.02, 0.24, 0.7, { x: s * 0.43, y: 0.74, z: -0.1, m: 'glass', c: '#bfe6ff' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.cyl(0.22, 0.22, 0.18, { x: sx * 0.48, y: 0.22, z: sz * 0.55, rz: Math.PI / 2, m: 'rubber', c: '#1d1d1f' }); b.cyl(0.11, 0.11, 0.19, { x: sx * 0.48, y: 0.22, z: sz * 0.55, rz: Math.PI / 2, m: 'chrome' }); }
  for (const s of [-1, 1]) { b.sphere(0.07, { x: s * 0.3, y: 0.45, z: 0.86, sz: 0.4, m: 'glow', c: '#fff6cc' }); b.box(0.12, 0.06, 0.02, { x: s * 0.33, y: 0.45, z: -0.86, m: 'glow', c: '#ff3b2f' }); }
  b.box(0.6, 0.06, 0.04, { y: 0.3, z: 0.87, m: 'chrome' });
  b.cyl(0.08, 0.08, 0.04, { y: 0.66, z: 0.75, rx: Math.PI / 2, m: 'gloss', c: '#fff', tex: 'block_3', texFaces: 'top' });
});
def('beach_ball', { name: 'Beach Ball', tags: ['toys', 'pirate'] }, (b) => {
  const cols = ['#e74c3c', '#ffffff', '#3498db', '#f1c40f', '#ffffff', '#2ecc71'];
  for (let i = 0; i < 6; i++) b.sphere(0.5, { y: 0.5, seg: 6, hseg: 18, m: 'gloss', c: cols[i], p0: i * Math.PI / 3, pl: Math.PI / 3, vary: 0 });
  for (const s of [-1, 1]) b.cyl(0.1, 0.1, 0.02, { y: 0.5 + s * 0.495, m: 'gloss', c: '#fff' });
  b.cyl(0.03, 0.03, 0.04, { y: 1.01, m: 'gloss', c: '#ddd' });
});
def('toy_robot', { name: 'Toy Robot', tags: T }, (b) => {
  const c = '#c9d1d9', a = '#3a7bd5';
  for (const s of [-1, 1]) { b.box(0.22, 0.5, 0.26, { x: s * 0.16, y: 0.25, m: 'metal', c, bevel: 0.04 }); b.box(0.26, 0.1, 0.34, { x: s * 0.16, y: 0.05, z: 0.04, m: 'paint', c: a, bevel: 0.03 }); }
  b.box(0.7, 0.62, 0.42, { y: 0.84, m: 'metal', c, bevel: 0.06 });
  b.box(0.4, 0.4, 0.01, { y: 0.88, z: 0.215, m: 'gloss', c: '#fff', tex: 'robot_chest' });
  for (const s of [-1, 1]) { b.sphere(0.1, { x: s * 0.42, y: 1.05, m: 'paint', c: a }); b.cyl(0.07, 0.07, 0.5, { x: s * 0.45, y: 0.78, rz: s * 0.15, m: 'metal', c }); b.box(0.12, 0.1, 0.16, { x: s * 0.5, y: 0.5, m: 'paint', c: a, bevel: 0.03 }); }
  b.cyl(0.08, 0.08, 0.1, { y: 1.2, m: 'metal', c: '#888' });
  b.box(0.5, 0.38, 0.4, { y: 1.42, m: 'metal', c, bevel: 0.06 });
  for (const s of [-1, 1]) { b.cyl(0.07, 0.07, 0.03, { x: s * 0.12, y: 1.46, z: 0.2, rx: Math.PI / 2, m: 'glow', c: '#5cf2ff' }); b.cyl(0.06, 0.06, 0.08, { x: s * 0.27, y: 1.42, rz: Math.PI / 2, m: 'paint', c: a }); }
  b.box(0.22, 0.04, 0.01, { y: 1.33, z: 0.205, m: 'matte', c: '#222' });
  b.cyl(0.012, 0.012, 0.25, { y: 1.72, m: 'chrome' });
  b.sphere(0.04, { y: 1.85, m: 'glow', c: '#ff3b3b' });
});
def('toy_train', { name: 'Toy Train', tags: T }, (b) => {
  const r = '#d63c34', bl = '#2c4f8f', g = '#f2c230';
  b.box(0.7, 0.3, 1.5, { y: 0.35, m: 'woodpaint', c: bl, bevel: 0.04 });
  b.cyl(0.3, 0.3, 0.8, { y: 0.72, z: 0.3, rx: Math.PI / 2, m: 'woodpaint', c: r });
  b.box(0.7, 0.75, 0.6, { y: 0.85, z: -0.42, m: 'woodpaint', c: r, bevel: 0.05 });
  b.box(0.8, 0.08, 0.7, { y: 1.26, z: -0.42, m: 'woodpaint', c: bl, bevel: 0.03 });
  for (const s of [-1, 1]) b.box(0.02, 0.3, 0.3, { x: s * 0.355, y: 0.98, z: -0.42, m: 'glass', c: '#bfe6ff' });
  b.cyl(0.1, 0.14, 0.4, { y: 1.15, z: 0.55, m: 'woodpaint', c: '#222' });
  b.cyl(0.16, 0.16, 0.05, { y: 1.37, z: 0.55, m: 'woodpaint', c: g });
  for (const s of [-1, 1]) for (const z of [-0.5, 0, 0.5]) b.cyl(0.18, 0.18, 0.08, { x: s * 0.38, y: 0.2, z, rz: Math.PI / 2, m: 'woodpaint', c: g });
  b.extrude([[-0.35, 0], [0.35, 0], [0, 0.3]], 0.1, { y: 0.2, z: 0.8, rx: Math.PI / 2, ry: 0, m: 'woodpaint', c: g });
});
['#e74c3c', '#3498db', '#2ecc71', '#f1c40f'].forEach((c, i) => def('crayon_' + i, { name: 'Crayon', tags: T }, (b) => {
  b.cyl(0.14, 0.14, 1.6, { y: 0.14, rz: Math.PI / 2, m: 'wax', c, seg: 12, bevel: 0.01 });
  b.cyl(0.142, 0.142, 1.1, { y: 0.14, x: -0.1, rz: Math.PI / 2, m: 'paper', c, l: 'paper', caps: 'none', seg: 12, tex: 'chips', texWrap: 1 });
  b.cone(0.14, 0.3, { rt: 0.03, x: 0.95, y: 0.14, rz: -Math.PI / 2, m: 'wax', c, seg: 12 });
  for (const x of [-0.6, 0.4]) b.cyl(0.145, 0.145, 0.04, { x, y: 0.14, rz: Math.PI / 2, m: 'paper', c: '#111', seg: 12, caps: 'none' });
}));
def('toy_rocket', { name: 'Toy Rocket', tags: ['toys', 'space'] }, (b) => {
  b.lathe([[0.0, 0.3], [0.34, 0.3], [0.38, 0.8], [0.36, 1.4], [0.26, 1.8], [0.1, 2.05], [0.0, 2.1]], { m: 'gloss', c: '#f4f4f0', seg: 28 });
  b.lathe([[0.0, 1.75], [0.29, 1.75], [0.1, 2.05], [0.0, 2.11]], { m: 'gloss', c: '#e74c3c', seg: 28 });
  for (let i = 0; i < 3; i++) b.at({ ry: i * 2.094 }, () => b.extrude([[0, 0], [0.45, 0], [0.12, 0.7], [0, 0.7]], 0.06, { x: 0.3, y: 0.08, ry: -Math.PI / 2, rot: 'YXZ', m: 'gloss', c: '#e74c3c' }));
  b.cyl(0.24, 0.3, 0.3, { y: 0.15, m: 'metal', c: '#666' });
  b.cyl(0.14, 0.14, 0.04, { y: 1.15, z: 0.36, rx: Math.PI / 2, m: 'glass', c: '#9fd8ff' });
  b.torus(0.15, 0.025, { y: 1.15, z: 0.37, m: 'chrome' });
});
def('toy_drum', { name: 'Toy Drum', tags: T }, (b) => {
  b.cyl(0.45, 0.45, 0.6, { y: 0.32, m: 'gloss', c: '#e74c3c', caps: 'none', seg: 28 });
  for (const y of [0.04, 0.6]) { b.torus(0.46, 0.04, { y, rx: Math.PI / 2, m: 'gloss', c: '#f1c40f', seg: 28 }); }
  b.cyl(0.44, 0.44, 0.01, { y: 0.62, m: 'fabric', c: '#fff', tex: 'drum_skin', texFaces: 'top' });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.box(0.02, 0.6, 0.02, { x: Math.sin(a) * 0.455, y: 0.32, z: Math.cos(a) * 0.455, ry: a, rz: (i % 2 ? 0.6 : -0.6), m: 'chrome' }); }
  for (const s of [-1, 1]) { b.cyl(0.03, 0.03, 0.8, { x: s * 0.2, y: 0.72, rz: s * 1.2, m: 'woodfine', c: '#c9a274' }); }
});
def('puzzle_cube', { name: 'Puzzle Cube', tags: T }, (b) => {
  b.box(0.8, 0.8, 0.8, { y: 0.4, m: 'gloss', c: '#111', bevel: 0.04 });
  for (const [rx, ry] of [[0, 0], [0, Math.PI / 2], [0, Math.PI], [0, -Math.PI / 2], [-Math.PI / 2, 0]]) b.at({ y: 0.4, rx, ry }, () => b.box(0.76, 0.76, 0.01, { z: 0.402, m: 'gloss', c: '#fff', tex: 'rubik', bevel: 0.002 }));
});
def('dice_giant', { name: 'Giant Die', tags: ['toys', 'house'] }, (b) => {
  b.box(0.7, 0.7, 0.7, { y: 0.35, m: 'gloss', c: '#fbfbf7', bevel: 0.08 });
  const faces = [[0, 0, 1], [0, Math.PI / 2, 2], [0, Math.PI, 6], [0, -Math.PI / 2, 5], [-Math.PI / 2, 0, 3]];
  for (const [rx, ry, n] of faces) b.at({ y: 0.35, rx, ry }, () => b.box(0.52, 0.52, 0.005, { z: 0.351, m: 'gloss', c: '#fff', tex: 'dice_' + n, bevel: 0.001 }));
});
def('toy_dino', { name: 'Toy Dino', tags: ['toys', 'museum'] }, (b) => {
  const c = '#4caf6a';
  b.sphere(0.5, { y: 0.75, sx: 0.8, sy: 0.75, sz: 1.2, m: 'gloss', c });
  b.tube([[0, 0.8, -0.5], [0, 0.6, -0.95], [0, 0.35, -1.3], [0.1, 0.2, -1.55]], 0.16, { m: 'gloss', c, rseg: 10 });
  b.tube([[0, 0.95, 0.45], [0, 1.3, 0.62], [0, 1.55, 0.7]], 0.16, { m: 'gloss', c, rseg: 10 });
  b.sphere(0.25, { y: 1.65, z: 0.8, sx: 0.85, sz: 1.3, m: 'gloss', c });
  for (const s of [-1, 1]) { b.sphere(0.05, { x: s * 0.15, y: 1.74, z: 0.92, m: 'gloss', c: '#fff' }); b.sphere(0.028, { x: s * 0.17, y: 1.75, z: 0.95, m: 'gloss', c: '#111' }); }
  b.box(0.3, 0.03, 0.2, { y: 1.57, z: 1.02, m: 'gloss', c: '#2d6e3e' });
  for (const s of [-1, 1]) for (const z of [-0.3, 0.3]) b.cyl(0.13, 0.15, 0.45, { x: s * 0.3, y: 0.22, z, m: 'gloss', c: '#3f9a5c' });
  for (let i = 0; i < 6; i++) b.cone(0.09, 0.18, { y: 1.18 - i * 0.05, z: 0.35 - i * 0.28, rx: -0.2, sz: 0.4, m: 'gloss', c: '#f1c40f' });
});
def('stacking_rings', { name: 'Ring Stacker', tags: T }, (b) => {
  b.cyl(0.4, 0.42, 0.12, { y: 0.06, m: 'gloss', c: '#e74c3c' });
  b.cyl(0.06, 0.06, 1.3, { y: 0.7, m: 'gloss', c: '#f1c40f' });
  const cols = ['#9b59b6', '#3498db', '#2ecc71', '#f1c40f', '#e67e22', '#e74c3c'];
  for (let i = 0; i < 5; i++) b.torus(0.32 - i * 0.045, 0.09 - i * 0.008, { y: 0.2 + i * 0.17, rx: Math.PI / 2, m: 'gloss', c: cols[i], seg: 28 });
  b.sphere(0.13, { y: 1.38, m: 'gloss', c: '#e74c3c' });
});
def('spinning_top', { name: 'Spinning Top', tags: T }, (b) => {
  b.lathe([[0.0, 0], [0.06, 0.08], [0.45, 0.4], [0.48, 0.48], [0.3, 0.6], [0.08, 0.62], [0.0, 0.62]], { m: 'gloss', c: '#3498db', seg: 28, l: 'stripes', str: 0.6, uvs: 0.25 });
  b.cyl(0.04, 0.04, 0.3, { y: 0.75, m: 'woodfine', c: '#c9a274' });
  b.sphere(0.06, { y: 0.92, m: 'woodfine', c: '#e74c3c' });
});
def('xylophone', { name: 'Xylophone', tags: T }, (b) => {
  const cols = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#1abc9c', '#3498db', '#9b59b6', '#e84393'];
  for (const s of [-1, 1]) b.box(1.9, 0.12, 0.12, { y: 0.2, z: s * 0.32, ry: s * 0.12, m: 'woodfine', c: '#c9a274' });
  for (let i = 0; i < 8; i++) { const len = 0.95 - i * 0.06; b.box(0.18, 0.06, len, { x: -0.8 + i * 0.23, y: 0.3, m: 'gloss', c: cols[i], bevel: 0.02 }); for (const s of [-1, 1]) b.cyl(0.02, 0.02, 0.03, { x: -0.8 + i * 0.23, y: 0.34, z: s * (len / 2 - 0.08), m: 'chrome' }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.09, 0.09, 0.08, { x: sx * 0.85, y: 0.09, z: sz * 0.35, rz: Math.PI / 2, m: 'gloss', c: '#e74c3c' });
  b.cyl(0.025, 0.025, 0.7, { x: 0.3, y: 0.4, z: 0.55, rz: Math.PI / 2, ry: 0.4, m: 'woodfine', c: '#c9a274' });
  b.sphere(0.06, { x: 0.62, y: 0.4, z: 0.42, m: 'gloss', c: '#e74c3c' });
});
def('giant_book', { name: 'Giant Book', tags: ['toys', 'manor'] }, (b, r) => {
  const c = ['#2b4f8e', '#8e2b2b', '#2f6b3a'][Math.floor(r() * 3)];
  b.box(1.6, 0.36, 1.15, { y: 0.18, m: 'leather', c, bevel: 0.03 });
  b.box(1.52, 0.3, 1.1, { x: 0.05, y: 0.18, m: 'paper', c: '#f4efe1', l: 'stripes', str: 0.2, uvs: 0.05 });
  b.box(0.6, 0.6, 0.01, { y: 0.362, rx: -Math.PI / 2, m: 'paper', c: '#fff', tex: 'cover_kids', bevel: 0.002 });
});
def('giant_pencil', { name: 'Giant Pencil', tags: T }, (b) => {
  b.cyl(0.16, 0.16, 1.8, { y: 0.16, rz: Math.PI / 2, seg: 6, m: 'woodpaint', c: '#f2c230', bevel: 0.01 });
  b.cone(0.16, 0.4, { rt: 0.0, x: 1.1, y: 0.16, rz: -Math.PI / 2, seg: 6, m: 'wood', c: '#e8c48a' });
  b.cone(0.045, 0.1, { x: 1.25, y: 0.16, rz: -Math.PI / 2, seg: 6, m: 'matte', c: '#333' });
  b.cyl(0.165, 0.165, 0.2, { x: -1.0, y: 0.16, rz: Math.PI / 2, m: 'metal', c: '#c9ccd1', seg: 16 });
  b.cyl(0.16, 0.16, 0.25, { x: -1.22, y: 0.16, rz: Math.PI / 2, m: 'rubber', c: '#f08aa0', seg: 16 });
});
def('marble_giant', { name: 'Marble', tags: T }, (b, r) => {
  b.sphere(0.25, { y: 0.25, m: 'glass', c: '#9fd8ff' });
  b.sphere(0.12, { y: 0.25, sx: 1.6, sy: 0.4, rz: 0.6, m: 'gloss', c: ['#e74c3c', '#2ecc71', '#f1c40f'][Math.floor(r() * 3)] });
});
def('toy_plane', { name: 'Toy Plane', tags: T }, (b) => {
  const c = '#f1c40f';
  b.capsule(0.22, 1.2, { y: 0.55, rx: Math.PI / 2, m: 'woodpaint', c });
  b.box(1.9, 0.06, 0.4, { y: 0.55, z: 0.1, m: 'woodpaint', c: '#e74c3c', bevel: 0.025 });
  b.box(0.7, 0.05, 0.25, { y: 0.6, z: -0.7, m: 'woodpaint', c: '#e74c3c' });
  b.box(0.05, 0.35, 0.28, { y: 0.78, z: -0.7, m: 'woodpaint', c: '#e74c3c' });
  b.cyl(0.08, 0.08, 0.1, { y: 0.55, z: 0.85, rx: Math.PI / 2, m: 'woodpaint', c: '#e74c3c' });
  b.box(0.06, 0.8, 0.03, { y: 0.55, z: 0.92, rz: 0.4, m: 'woodpaint', c: '#3a3a3a' });
  b.sphere(0.16, { y: 0.74, z: 0.2, sz: 1.4, sy: 0.7, m: 'glass', c: '#bfe6ff' });
  for (const s of [-1, 1]) { b.cyl(0.12, 0.12, 0.06, { x: s * 0.25, y: 0.12, z: 0.3, rz: Math.PI / 2, m: 'rubber', c: '#222' }); b.box(0.03, 0.3, 0.03, { x: s * 0.25, y: 0.3, z: 0.3, m: 'woodpaint', c: '#888' }); }
});
def('jack_in_box', { name: 'Jack-in-the-Box', tags: T }, (b) => {
  b.box(0.8, 0.8, 0.8, { y: 0.4, m: 'woodpaint', c: '#3498db', bevel: 0.04 });
  for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) b.at({ y: 0.4, ry }, () => b.box(0.6, 0.6, 0.01, { z: 0.401, m: 'woodpaint', c: '#fff', tex: 'block_' + (6 + (Math.round(ry) & 1)), bevel: 0.002 }));
  b.box(0.8, 0.04, 0.8, { y: 0.95, z: -0.42, rx: -1.3, m: 'woodpaint', c: '#3498db' });
  b.tube([[0, 0.8, 0], [0.05, 0.95, 0.03], [-0.04, 1.1, -0.02], [0.03, 1.25, 0.02]], 0.12, { m: 'gloss', c: '#c9ccd1' });
  b.sphere(0.22, { y: 1.45, m: 'gloss', c: '#f7dcc4' });
  b.sphere(0.06, { y: 1.42, z: 0.21, m: 'gloss', c: '#e74c3c' });
  b.cone(0.2, 0.35, { y: 1.72, rz: 0.2, m: 'fabric', c: '#9b59b6' });
  b.sphere(0.05, { x: -0.06, y: 1.9, m: 'fabric', c: '#f1c40f' });
  for (const s of [-1, 1]) b.sphere(0.03, { x: s * 0.08, y: 1.5, z: 0.19, m: 'gloss', c: '#111' });
  b.torus(0.08, 0.015, { y: 1.33, z: 0.18, arc: Math.PI, rz: Math.PI, m: 'gloss', c: '#c22' });
  b.cyl(0.03, 0.03, 0.25, { x: 0.45, y: 0.4, rz: Math.PI / 2, m: 'chrome' });
  b.box(0.04, 0.2, 0.04, { x: 0.56, y: 0.3, m: 'chrome' });
});
def('piggy_bank', { name: 'Piggy Bank', tags: ['toys', 'house'] }, (b) => {
  const c = '#f5a3b5';
  b.sphere(0.45, { y: 0.55, sz: 1.25, m: 'ceramic', c });
  b.cyl(0.16, 0.16, 0.12, { y: 0.55, z: 0.58, rx: Math.PI / 2, m: 'ceramic', c: '#f18fa5' });
  for (const s of [-1, 1]) { b.sphere(0.03, { x: s * 0.06, y: 0.55, z: 0.645, m: 'gloss', c: '#c56078' }); b.sphere(0.04, { x: s * 0.18, y: 0.78, z: 0.42, m: 'gloss', c: '#111' }); b.cone(0.11, 0.18, { x: s * 0.22, y: 0.98, z: 0.25, rz: -s * 0.3, sz: 0.4, m: 'ceramic', c }); for (const z of [-0.3, 0.3]) b.cyl(0.08, 0.09, 0.2, { x: s * 0.22, y: 0.1, z, m: 'ceramic', c }); }
  b.box(0.2, 0.02, 0.04, { y: 1.0, m: 'matte', c: '#333' });
  b.tube([[0, 0.6, -0.55], [0.05, 0.68, -0.62], [-0.04, 0.72, -0.66], [0.02, 0.78, -0.6]], 0.02, { m: 'ceramic', c });
  b.cyl(0.04, 0.04, 0.02, { x: 0.12, y: 1.01, m: 'gold', c: '#e5b84a' });
});
def('alarm_clock', { name: 'Alarm Clock', tags: ['toys', 'house'] }, (b) => {
  b.cyl(0.4, 0.4, 0.25, { y: 0.48, rx: Math.PI / 2, m: 'gloss', c: '#e74c3c' });
  b.cyl(0.35, 0.35, 0.01, { y: 0.48, z: 0.13, rx: Math.PI / 2, m: 'paper', c: '#fff', tex: 'clock_face', texFaces: 'top' });
  b.torus(0.36, 0.03, { y: 0.48, z: 0.13, m: 'chrome' });
  for (const s of [-1, 1]) { b.sphere(0.15, { x: s * 0.26, y: 0.88, t0: 0, tl: Math.PI / 2, rz: -s * 0.5, m: 'chrome' }); b.cyl(0.03, 0.03, 0.15, { x: s * 0.28, y: 0.08, rz: s * 0.4, m: 'chrome' }); }
  b.cyl(0.02, 0.02, 0.2, { y: 0.95, m: 'chrome' }); b.box(0.12, 0.03, 0.03, { y: 1.05, m: 'chrome' });
});
['#e74c3c', '#3498db', '#f1c40f', '#2ecc71'].forEach((c, i) => def('building_brick_' + i, { name: 'Building Brick', tags: T }, (b) => {
  b.box(1.28, 0.48, 0.64, { y: 0.24, m: 'gloss', c, bevel: 0.03 });
  for (let x = 0; x < 4; x++) for (let z = 0; z < 2; z++) b.cyl(0.12, 0.12, 0.1, { x: -0.48 + x * 0.32, y: 0.53, z: -0.16 + z * 0.32, m: 'gloss', c, bevel: 0.015 });
}));
def('toy_soldier', { name: 'Toy Soldier', tags: ['toys', 'manor'] }, (b) => {
  b.cyl(0.28, 0.3, 0.12, { y: 0.06, m: 'woodpaint', c: '#2e7d32' });
  for (const s of [-1, 1]) { b.cyl(0.09, 0.09, 0.55, { x: s * 0.11, y: 0.39, m: 'woodpaint', c: '#1d1d1f' }); }
  b.cyl(0.24, 0.22, 0.5, { y: 0.92, m: 'woodpaint', c: '#c62828' });
  b.box(0.06, 0.42, 0.01, { y: 0.92, z: 0.235, m: 'gold', c: '#e5b84a' });
  b.torus(0.235, 0.025, { y: 0.7, rx: Math.PI / 2, m: 'woodpaint', c: '#1d1d1f' });
  for (const s of [-1, 1]) { b.cyl(0.07, 0.07, 0.48, { x: s * 0.3, y: 0.9, m: 'woodpaint', c: '#c62828' }); b.sphere(0.08, { x: s * 0.3, y: 0.64, m: 'woodpaint', c: '#f7dcc4' }); b.sphere(0.09, { x: s * 0.28, y: 1.17, sy: 0.6, m: 'gold', c: '#e5b84a' }); }
  b.sphere(0.2, { y: 1.35, m: 'woodpaint', c: '#f7dcc4' });
  for (const s of [-1, 1]) { b.sphere(0.03, { x: s * 0.07, y: 1.38, z: 0.18, m: 'gloss', c: '#111' }); b.sphere(0.035, { x: s * 0.11, y: 1.3, z: 0.16, m: 'matte', c: '#f19aa0' }); }
  b.cyl(0.2, 0.21, 0.45, { y: 1.72, m: 'fabric', l: 'carpet', c: '#1d1d1f' });
  b.box(0.12, 0.1, 0.03, { y: 1.62, z: 0.2, m: 'gold', c: '#e5b84a' });
  b.cyl(0.025, 0.025, 1.1, { x: 0.42, y: 1.1, m: 'chrome' });
});
def('rocking_horse', { name: 'Rocking Horse', tags: ['toys', 'house'] }, (b) => {
  const c = '#f4ede2', r = '#c62828';
  for (const s of [-1, 1]) b.at({ x: s * 0.22, y: 0.9 }, () => b.torus(0.9, 0.04, { rz: Math.PI + 0.75, arc: 1.6 - 0, ry: Math.PI / 2, m: 'woodpaint', c: r }));
  b.capsule(0.22, 0.6, { y: 0.92, rx: Math.PI / 2, m: 'woodpaint', c });
  b.capsule(0.12, 0.3, { y: 1.22, z: 0.42, rx: 0.55, m: 'woodpaint', c });
  b.box(0.2, 0.22, 0.38, { y: 1.42, z: 0.6, rx: 0.35, m: 'woodpaint', c, bevel: 0.08 });
  for (const s of [-1, 1]) { b.sphere(0.03, { x: s * 0.1, y: 1.48, z: 0.62, m: 'gloss', c: '#111' }); b.cone(0.04, 0.12, { x: s * 0.06, y: 1.6, z: 0.5, m: 'woodpaint', c }); }
  b.box(0.06, 0.4, 0.3, { y: 1.3, z: 0.28, rx: 0.5, m: 'fabric', l: 'carpet', c: '#6b3a1f' });
  b.box(0.36, 0.08, 0.34, { y: 1.15, z: -0.02, m: 'leather', c: r, bevel: 0.03 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.05, 0.04, 0.35, { x: sx * 0.15, y: 0.62, z: sz * 0.24, rz: sx * 0.15, m: 'woodpaint', c });
  b.tube([[0, 0.95, -0.4], [0, 0.82, -0.55], [0, 0.6, -0.6]], 0.05, { m: 'fabric', l: 'carpet', c: '#6b3a1f' });
});
