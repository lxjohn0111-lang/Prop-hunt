// Pirate cove / beach props
import { def, leafCluster, PAL } from './registry.js';
const T = ['pirate'];

def('treasure_chest', { name: 'Treasure Chest', tags: T }, (b, r) => {
  const w = '#7a4a28';
  b.box(0.9, 0.5, 0.55, { y: 0.25, m: 'wood', l: 'planks', c: w, bevel: 0.02 });
  b.cyl(0.275, 0.275, 0.9, { y: 0.5, rz: Math.PI / 2, arc: Math.PI, m: 'wood', l: 'planks', c: '#8a5530', seg: 14, rx: 0 });
  for (const x of [-0.38, 0, 0.38]) { b.box(0.06, 0.51, 0.565, { x, y: 0.25, m: 'iron', c: '#3a3530' }); b.cyl(0.285, 0.285, 0.06, { x, y: 0.5, rz: Math.PI / 2, arc: Math.PI, m: 'iron', c: '#3a3530', seg: 14, caps: 'none' }); }
  b.box(0.12, 0.16, 0.04, { y: 0.5, z: 0.29, m: 'gold', c: '#d4a73a', bevel: 0.01 });
  b.cyl(0.02, 0.02, 0.05, { y: 0.48, z: 0.31, rx: Math.PI / 2, m: 'matte', c: '#111' });
  for (let i = 0; i < 6; i++) b.cyl(0.04, 0.04, 0.008, { x: (r() - 0.5) * 0.9, y: 0.004, z: 0.35 + r() * 0.2, rx: (r() - 0.5) * 0.3, m: 'gold', c: '#e5b84a' });
});
def('treasure_open', { name: 'Open Treasure', tags: T }, (b, r) => {
  const w = '#7a4a28';
  b.box(0.9, 0.5, 0.55, { y: 0.25, m: 'wood', l: 'planks', c: w, bevel: 0.02 });
  for (const x of [-0.38, 0.38]) b.box(0.06, 0.51, 0.565, { x, y: 0.25, m: 'iron', c: '#3a3530' });
  b.at({ y: 0.5, z: -0.275, rx: -1.9 }, () => { b.cyl(0.275, 0.275, 0.9, { y: 0, z: 0.275, rz: Math.PI / 2, arc: Math.PI, m: 'wood', l: 'planks', c: '#8a5530', seg: 14 }); });
  for (let i = 0; i < 40; i++) b.cyl(0.05, 0.05, 0.01, { x: (r() - 0.5) * 0.8, y: 0.48 + r() * 0.12, z: (r() - 0.5) * 0.45, rx: (r() - 0.5) * 1.5, rz: (r() - 0.5) * 1.5, m: 'gold', c: '#e5b84a', seg: 10 });
  b.sphere(0.06, { x: 0.15, y: 0.6, z: 0.05, m: 'gloss', c: '#c62828' });
  b.sphere(0.05, { x: -0.2, y: 0.58, z: -0.05, m: 'gloss', c: '#2e7dd1' });
  b.torus(0.08, 0.015, { x: 0.3, y: 0.6, rx: 0.5, m: 'gold', c: '#e5b84a' });
});
def('cannon', { name: 'Cannon', tags: T, solid: true }, (b) => {
  const iron = '#2e2f33';
  b.lathe([[0.0, -0.9], [0.17, -0.9], [0.2, -0.85], [0.2, -0.7], [0.17, -0.65], [0.16, 0.6], [0.2, 0.65], [0.2, 0.75], [0.12, 0.78], [0.1, 0.7], [0.0, 0.7]], { y: 0.55, rx: Math.PI / 2, m: 'iron', c: iron, seg: 20 });
  b.sphere(0.08, { y: 0.55, z: -1.0, m: 'iron', c: iron });
  b.box(0.55, 0.25, 1.1, { y: 0.27, z: -0.1, m: 'wood', c: '#6b4226', bevel: 0.02 });
  for (const s of [-1, 1]) for (const z of [-0.5, 0.35]) { b.cyl(0.18, 0.18, 0.08, { x: s * 0.32, y: 0.18, z, rz: Math.PI / 2, m: 'wood', c: '#5a361f' }); b.cyl(0.05, 0.05, 0.1, { x: s * 0.32, y: 0.18, z, rz: Math.PI / 2, m: 'iron', c: iron }); }
  for (const s of [-1, 1]) b.box(0.06, 0.3, 0.4, { x: s * 0.22, y: 0.5, m: 'wood', c: '#6b4226', bevel: 0.01 });
});
def('cannonballs', { name: 'Cannonballs', tags: T }, (b) => {
  const pts = [[-0.14, 0.1, -0.08], [0.14, 0.1, -0.08], [0, 0.1, 0.16], [0, 0.32, 0.0]];
  for (const [x, y, z] of pts) b.sphere(0.13, { x, y, z, m: 'iron', c: '#2e2f33' });
});
def('anchor', { name: 'Anchor', tags: T }, (b) => {
  const c = '#3a3d42';
  b.cyl(0.05, 0.05, 1.3, { y: 0.75, m: 'iron', c });
  b.torus(0.4, 0.05, { y: 0.45, arc: Math.PI, rz: Math.PI, m: 'iron', c });
  for (const s of [-1, 1]) b.cone(0.1, 0.2, { x: s * 0.42, y: 0.5, rz: s * -0.3, m: 'iron', c });
  b.box(0.6, 0.08, 0.08, { y: 1.2, m: 'iron', c, bevel: 0.02 });
  b.torus(0.1, 0.025, { y: 1.48, m: 'iron', c });
  b.tube([[0, 1.55, 0], [0.12, 1.4, 0.15], [0.2, 1.0, 0.1], [0.1, 0.6, 0.12], [0.3, 0.3, 0.15]], 0.025, { m: 'fabric', l: 'knit', c: '#c9a874' });
});
def('rope_coil', { name: 'Rope Coil', tags: ['pirate', 'warehouse'] }, (b) => {
  for (let i = 0; i < 5; i++) b.torus(0.28 - i * 0.035, 0.035, { y: 0.035 + (i % 2) * 0.03, rx: Math.PI / 2, m: 'fabric', l: 'knit', c: i % 2 ? '#c9a874' : '#bf9b66', seg: 22 });
  for (let i = 0; i < 3; i++) b.torus(0.26, 0.035, { y: 0.1 + i * 0.06, rx: Math.PI / 2, m: 'fabric', l: 'knit', c: '#c9a874', seg: 22 });
});
def('ship_wheel', { name: 'Ship Wheel', tags: T }, (b) => {
  const c = '#6b4226';
  b.box(0.2, 0.9, 0.2, { y: 0.45, m: 'wood', c: '#5a361f', bevel: 0.02 });
  b.at({ y: 1.1, z: 0.14 }, () => {
    b.torus(0.48, 0.035, { m: 'wood', c, seg: 32 });
    b.torus(0.12, 0.04, { m: 'wood', c });
    b.cyl(0.07, 0.07, 0.12, { rx: Math.PI / 2, m: 'gold', c: '#c9a24a' });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b.cyl(0.02, 0.02, 0.48, { x: Math.sin(a) * 0.3, y: Math.cos(a) * 0.3, rz: -a, m: 'wood', c }); b.cyl(0.025, 0.03, 0.18, { x: Math.sin(a) * 0.6, y: Math.cos(a) * 0.6, rz: -a, m: 'wood', c }); }
  });
});
def('palm_tree', { name: 'Palm Tree', tags: T, deco: true, solid: true }, (b, r) => {
  const pts = []; for (let i = 0; i <= 8; i++) pts.push([Math.sin(i * 0.25) * 0.5, i * 0.55, 0]);
  for (let i = 0; i < 8; i++) { const [x, y] = pts[i]; b.cyl(0.2 - i * 0.012, 0.22 - i * 0.012, 0.5, { x, y: y + 0.25, rz: -Math.cos(i * 0.25) * 0.15, m: 'bark', c: i % 2 ? '#8a6a4a' : '#7a5c3e', seg: 10 }); }
  const top = pts[8];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, len = 2.2;
    const p = [[top[0], top[1], 0], [top[0] + Math.cos(a) * len * 0.5, top[1] + 0.3, Math.sin(a) * len * 0.5], [top[0] + Math.cos(a) * len, top[1] - 0.6, Math.sin(a) * len]];
    b.tube(p, 0.03, { m: 'foliage', c: '#4a7a2a' });
    for (let k = 1; k <= 7; k++) { const t = k / 8; const px = top[0] + Math.cos(a) * len * t, pz = Math.sin(a) * len * t, py = top[1] + 0.3 * Math.sin(t * Math.PI) - 0.6 * t * t; for (const s of [-1, 1]) b.box(0.08, 0.01, 0.5 * (1 - t * 0.6), { x: px - Math.sin(a) * s * 0.2, y: py - 0.08, z: pz + Math.cos(a) * s * 0.2, ry: -a + s * 0.9, rz: s * 0.4, rot: 'YXZ', m: 'foliage', c: k % 2 ? '#4f8a3a' : '#3f7a2a' }); }
  }
  for (let i = 0; i < 4; i++) b.sphere(0.12, { x: top[0] + Math.cos(i * 1.6) * 0.18, y: top[1] - 0.15, z: Math.sin(i * 1.6) * 0.18, m: 'wood', c: '#5a3d22' });
});
def('coconut', { name: 'Coconut', tags: T }, (b) => {
  b.sphere(0.14, { y: 0.13, sy: 0.92, m: 'bark', c: '#5a3d22', l: 'fabric' });
  for (let i = 0; i < 3; i++) b.sphere(0.018, { x: Math.cos(i * 2.1) * 0.04, y: 0.25, z: Math.sin(i * 2.1) * 0.04, m: 'matte', c: '#2a1d12' });
});
def('coconut_half', { name: 'Coconut Drink', tags: T }, (b) => {
  b.sphere(0.14, { y: 0.14, t0: Math.PI / 2, tl: Math.PI / 2, m: 'bark', c: '#5a3d22' });
  b.cyl(0.13, 0.13, 0.01, { y: 0.135, m: 'gloss', c: '#f4efe1' });
  b.cyl(0.008, 0.008, 0.35, { x: 0.04, y: 0.28, rz: -0.3, m: 'plastic', c: '#e84393' });
  b.cone(0.07, 0.06, { x: -0.04, y: 0.3, rz: 0.4, m: 'paper', c: '#f1c40f' });
  b.cyl(0.004, 0.004, 0.18, { x: -0.02, y: 0.22, rz: 0.4, m: 'wood', c: '#d8c09a' });
});
def('sand_castle', { name: 'Sand Castle', tags: T }, (b) => {
  const c = '#e2c48a';
  b.box(0.8, 0.3, 0.8, { y: 0.15, m: 'sand', c, bevel: 0.03 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.cyl(0.14, 0.17, 0.55, { x: sx * 0.36, y: 0.27, z: sz * 0.36, m: 'sand', c, seg: 12 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.box(0.07, 0.07, 0.07, { x: sx * 0.36 + Math.cos(a) * 0.1, y: 0.58, z: sz * 0.36 + Math.sin(a) * 0.1, m: 'sand', c }); } }
  b.cyl(0.18, 0.22, 0.45, { y: 0.52, m: 'sand', c });
  b.cone(0.2, 0.3, { y: 0.9, m: 'sand', c });
  b.cyl(0.006, 0.006, 0.3, { y: 1.15, m: 'wood', c: '#7a5232' });
  b.box(0.12, 0.08, 0.004, { x: 0.06, y: 1.25, m: 'fabric', c: '#e74c3c' });
  b.box(0.16, 0.2, 0.02, { y: 0.15, z: 0.41, m: 'matte', c: '#7a5f3a' });
});
def('beach_umbrella', { name: 'Beach Umbrella', tags: T }, (b) => {
  b.cyl(0.025, 0.025, 2.1, { y: 1.05, rz: 0.08, m: 'chrome' });
  const cols = ['#e74c3c', '#f4f4f0'];
  for (let i = 0; i < 8; i++) b.cone(1.1, 0.45, { y: 2.0, x: 0.17, ry: i * Math.PI / 4, arc: Math.PI / 4, seg: 4, bevel: 0, m: 'fabric', c: cols[i % 2], caps: 'bottom' });
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b.cyl(0.008, 0.008, 1.0, { x: 0.17 + Math.sin(a) * 0.5, y: 1.98, z: Math.cos(a) * 0.5, rx: Math.cos(a) * 1.15, rz: -Math.sin(a) * 1.15, m: 'chrome' }); }
  b.sphere(0.04, { x: 0.17, y: 2.47, m: 'gloss', c: '#fff' });
});
def('lifebuoy', { name: 'Life Ring', tags: ['pirate', 'camp'] }, (b) => {
  for (let i = 0; i < 4; i++) b.torus(0.32, 0.09, { y: 0.09, rx: Math.PI / 2, rz: i * Math.PI / 2, arc: Math.PI / 2, m: 'plastic', c: i % 2 ? '#f4f4f0' : '#e74c3c', seg: 10 });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; b.torus(0.1, 0.012, { x: Math.cos(a) * 0.32, y: 0.09, z: Math.sin(a) * 0.32, ry: -a, m: 'fabric', l: 'knit', c: '#c9a874' }); }
});
def('rowboat', { name: 'Rowboat', tags: T, solid: true }, (b) => {
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([Math.pow(Math.sin(t * Math.PI), 0.7) * 0.68 + 0.03, (t - 0.5) * 2.8]); }
  b.at({ y: 0.6, rx: Math.PI / 2 }, () => {
    b.lathe(pts, { p0: -Math.PI / 2, arc: Math.PI, m: 'wood', l: 'planks', c: '#7a4a28', seg: 14, sz: 0.85 });
    b.lathe(pts.map(([q, y]) => [q - 0.04, y]).reverse(), { p0: -Math.PI / 2, arc: Math.PI, m: 'wood', l: 'planks', c: '#9a6a43', seg: 14, sz: 0.85 });
  });
  for (const s of [-1, 1]) b.box(0.05, 0.05, 2.4, { x: s * 0.68, y: 0.6, m: 'wood', c: '#5a361f' });
  for (const z of [-0.5, 0.4]) b.box(1.15, 0.05, 0.22, { y: 0.42, z, m: 'wood', c: '#9a6a43' });
  for (const s of [-1, 1]) { b.cyl(0.02, 0.02, 1.8, { x: s * 0.55, y: 0.55, z: -0.1, rz: s * 1.45, ry: s * 0.15, m: 'wood', c: '#c9a274' }); b.box(0.16, 0.015, 0.35, { x: s * 1.3, y: 0.42, z: -0.2, rz: s * 0.15, m: 'wood', c: '#c9a274', bevel: 0.01 }); }
});
def('message_bottle', { name: 'Bottle Message', tags: T }, (b) => {
  b.cyl(0.07, 0.07, 0.25, { y: 0.075, rz: Math.PI / 2, m: 'glass', c: '#7ac47a' });
  b.cyl(0.025, 0.04, 0.08, { x: 0.16, y: 0.075, rz: -Math.PI / 2, m: 'glass', c: '#7ac47a' });
  b.cyl(0.022, 0.022, 0.04, { x: 0.21, y: 0.075, rz: Math.PI / 2, m: 'wood', c: '#b48a5a' });
  b.cyl(0.04, 0.04, 0.16, { y: 0.075, rz: Math.PI / 2, m: 'paper', c: '#e8d6a8', tex: 'treasure_map' });
});
def('gold_pile', { name: 'Gold Pile', tags: T }, (b, r) => {
  b.sphere(0.4, { y: 0, t0: 0, tl: Math.PI / 2, sy: 0.6, m: 'gold', c: '#d4a73a' });
  for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2, d = r() * 0.38; b.cyl(0.05, 0.05, 0.01, { x: Math.cos(a) * d, y: Math.sqrt(Math.max(0, 0.16 - d * d)) * 0.6 + 0.005, z: Math.sin(a) * d, rx: (r() - 0.5) * 1.2, rz: (r() - 0.5) * 1.2, m: 'gold', c: '#e8bf4f', seg: 10 }); }
  b.cyl(0.08, 0.1, 0.12, { x: 0.15, y: 0.25, z: 0.05, m: 'gold', c: '#e8bf4f' });
});
def('starfish', { name: 'Starfish', tags: T }, (b) => {
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b.cone(0.08, 0.3, { x: Math.sin(a) * 0.12, y: 0.03, z: Math.cos(a) * 0.12, rx: Math.PI / 2, ry: a, rot: 'YXZ', sx: 1, sz: 0.4, m: 'ceramic', c: '#f07a4a' }); }
  b.sphere(0.08, { y: 0.03, sy: 0.4, m: 'ceramic', c: '#f07a4a' });
});
def('seashell', { name: 'Seashell', tags: T }, (b) => {
  for (let i = 0; i < 9; i++) b.cyl(0.02, 0.025, 0.3 - Math.abs(i - 4) * 0.03, { x: (i - 4) * 0.035, y: 0.04, z: 0.04, rx: Math.PI / 2 - 0.3, ry: (i - 4) * 0.16, rot: 'YXZ', m: 'ceramic', c: i % 2 ? '#f7d8c4' : '#efc4ac' });
});
def('pirate_flag', { name: 'Pirate Flag', tags: T }, (b) => {
  b.cyl(0.03, 0.04, 2.4, { y: 1.2, m: 'wood', c: '#5a361f' });
  b.box(0.9, 0.6, 0.01, { x: 0.47, y: 2.05, m: 'fabric', c: '#111', tex: 'jolly_roger', texFaces: 'fb' });
  b.sphere(0.05, { y: 2.42, m: 'gold', c: '#c9a24a' });
});
def('rum_barrel', { name: 'Grog Barrel', tags: T }, (b) => {
  b.lathe([[0.0, 0], [0.24, 0], [0.29, 0.25], [0.24, 0.5], [0, 0.5]], { m: 'wood', l: 'planks', c: '#8a5530', seg: 18, y: 0.06 });
  for (const y of [0.1, 0.48]) b.torus(0.255, 0.012, { y, rx: Math.PI / 2, m: 'iron', c: '#333' });
  b.box(0.25, 0.15, 0.01, { y: 0.3, z: 0.285, m: 'paper', c: '#e8d6a8', tex: 'barrel_xxx' });
  b.box(0.7, 0.05, 0.08, { y: 0.03, m: 'wood', c: '#5a361f' });
  b.cyl(0.03, 0.03, 0.1, { y: 0.15, z: 0.28, rx: Math.PI / 2, m: 'brass', c: '#c9a24a' });
});
def('parrot_perch', { name: 'Parrot Perch', tags: T }, (b) => {
  b.cyl(0.03, 0.03, 1.3, { y: 0.65, m: 'wood', c: '#7a5232' });
  b.cyl(0.2, 0.25, 0.04, { y: 0.02, m: 'wood', c: '#5a361f' });
  b.cyl(0.02, 0.02, 0.5, { y: 1.3, rz: Math.PI / 2, m: 'wood', c: '#7a5232' });
  b.sphere(0.1, { x: 0.05, y: 1.43, sy: 1.4, m: 'gloss', c: '#d62f2a' });
  b.sphere(0.075, { x: 0.05, y: 1.6, m: 'gloss', c: '#d62f2a' });
  b.cone(0.03, 0.06, { x: 0.05, y: 1.58, z: 0.08, rx: 1.9, m: 'gloss', c: '#f1c40f' });
  for (const s of [-1, 1]) b.sphere(0.06, { x: 0.05 + s * 0.08, y: 1.43, sy: 1.6, sx: 0.4, m: 'gloss', c: '#2e7dd1' });
  b.box(0.06, 0.25, 0.02, { x: 0.05, y: 1.25, z: -0.06, rx: 0.3, m: 'gloss', c: '#2e9e4a' });
});
def('ship_crate', { name: 'Cargo Crate', tags: T }, (b) => {
  b.box(0.8, 0.8, 0.8, { y: 0.4, m: 'wood', l: 'planks', c: '#9a6e44', bevel: 0.02 });
  for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) b.at({ y: 0.4, ry }, () => { b.box(0.82, 0.08, 0.03, { y: 0.34, z: 0.4, m: 'wood', c: '#7a5232' }); b.box(0.82, 0.08, 0.03, { y: -0.34, z: 0.4, m: 'wood', c: '#7a5232' }); b.box(0.5, 0.4, 0.005, { z: 0.402, m: 'paper', c: '#e9dcc0', tex: 'crate_stencil' }); });
});
def('tiki_torch', { name: 'Tiki Torch', tags: ['pirate', 'camp'] }, (b) => {
  b.cyl(0.03, 0.035, 1.6, { y: 0.8, m: 'bark', c: '#8a6a4a' });
  b.cyl(0.08, 0.05, 0.22, { y: 1.65, m: 'fabric', l: 'knit', c: '#c9a874' });
  b.cone(0.07, 0.25, { y: 1.88, m: 'glow', c: '#ff9a2a' });
  b.cone(0.04, 0.18, { y: 1.88, m: 'glow', c: '#ffe25a' });
});
