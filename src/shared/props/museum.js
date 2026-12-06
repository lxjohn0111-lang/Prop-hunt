// Museum props
import { def, legs4, PAL } from './registry.js';
const T = ['museum'];
const MARBLE = '#ece8df';

def('pedestal', { name: 'Pedestal', tags: T }, (b) => {
  b.box(0.6, 0.08, 0.6, { y: 0.04, m: 'stone', c: MARBLE, l: 'terrazzo', str: 0.3 });
  b.box(0.48, 0.9, 0.48, { y: 0.53, m: 'stone', c: MARBLE, l: 'terrazzo', str: 0.3 });
  b.box(0.6, 0.08, 0.6, { y: 1.02, m: 'stone', c: MARBLE, l: 'terrazzo', str: 0.3 });
  b.box(0.2, 0.08, 0.01, { y: 0.8, z: 0.245, m: 'brass', c: '#c9a24a', tex: 'placard' });
});
def('bust_statue', { name: 'Marble Bust', tags: T }, (b) => {
  const c = MARBLE;
  b.box(0.5, 0.06, 0.5, { y: 0.03, m: 'stone', c: '#5a5550' });
  b.lathe([[0.12, 0.06], [0.1, 0.1], [0.08, 0.16], [0.14, 0.2], [0.14, 0.22], [0, 0.22]], { m: 'stone', c: '#5a5550' });
  b.sphere(0.26, { y: 0.33, sx: 1.3, sy: 0.55, sz: 0.7, m: 'porcelain', c, l: 'plaster' });
  b.cyl(0.08, 0.09, 0.18, { y: 0.55, m: 'porcelain', c });
  b.sphere(0.14, { y: 0.74, sy: 1.15, sz: 1.05, m: 'porcelain', c });
  b.box(0.04, 0.07, 0.05, { y: 0.72, z: 0.14, rx: -0.2, m: 'porcelain', c, bevel: 0.015 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.sphere(0.04, { x: Math.sin(a) * 0.12, y: 0.82 + Math.cos(a) * 0.02, z: Math.cos(a) * 0.1 - 0.02, m: 'porcelain', c }); }
  b.box(0.06, 0.012, 0.02, { y: 0.67, z: 0.13, m: 'porcelain', c: '#d6d0c4' });
  for (const s of [-1, 1]) b.sphere(0.018, { x: s * 0.05, y: 0.77, z: 0.12, m: 'porcelain', c: '#d6d0c4' });
});
def('greek_vase', { name: 'Ancient Vase', tags: ['museum', 'manor'] }, (b) => {
  b.lathe([[0, 0], [0.12, 0], [0.13, 0.03], [0.09, 0.07], [0.2, 0.25], [0.22, 0.38], [0.14, 0.55], [0.08, 0.62], [0.08, 0.7], [0.13, 0.74], [0.12, 0.76], [0.06, 0.74]], { m: 'ceramic', c: '#c6683a', seg: 26 });
  b.cyl(0.222, 0.215, 0.14, { y: 0.35, m: 'ceramic', c: '#c6683a', tex: 'greek_band', texWrap: 2, caps: 'none', seg: 26 });
  for (const s of [-1, 1]) b.torus(0.08, 0.015, { x: s * 0.16, y: 0.6, ry: Math.PI / 2, rx: 0.3, arc: Math.PI, rz: s > 0 ? -1.2 : Math.PI + 1.2, m: 'ceramic', c: '#1a1410' });
});
def('ming_vase', { name: 'Blue Vase', tags: ['museum', 'house'] }, (b) => {
  b.lathe([[0, 0], [0.1, 0], [0.11, 0.02], [0.18, 0.15], [0.2, 0.3], [0.14, 0.45], [0.07, 0.52], [0.07, 0.6], [0.1, 0.62], [0.06, 0.62]], { m: 'porcelain', c: '#fff', seg: 26 });
  b.cyl(0.201, 0.18, 0.2, { y: 0.27, m: 'porcelain', c: '#fff', tex: 'vase_blue', texWrap: 2, caps: 'none', seg: 26 });
});
def('dino_skull', { name: 'Dino Skull', tags: T }, (b) => {
  const c = '#d9ccaa';
  b.box(0.8, 0.12, 0.5, { y: 0.06, m: 'woodfine', c: '#3a2216', bevel: 0.02 });
  b.box(0.25, 0.04, 0.01, { y: 0.07, z: 0.255, m: 'brass', c: '#c9a24a', tex: 'dino_info' });
  b.blob(0.25, { x: -0.1, y: 0.45, sx: 1.2, sy: 1, sz: 0.8, m: 'stone', c, jitter: 0.12 });
  b.box(0.5, 0.18, 0.28, { x: 0.25, y: 0.4, rz: -0.1, m: 'stone', c, bevel: 0.06 });
  b.box(0.45, 0.08, 0.24, { x: 0.22, y: 0.24, rz: 0.15, m: 'stone', c, bevel: 0.03 });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.cone(0.02, 0.07, { x: 0.05 + i * 0.07, y: 0.3 - i * 0.003, z: s * 0.1, rx: Math.PI, m: 'ceramic', c: '#f2ead8' });
  for (const s of [-1, 1]) b.sphere(0.07, { x: -0.08, y: 0.52, z: s * 0.17, m: 'matte', c: '#2a2018' });
  b.cyl(0.03, 0.04, 0.2, { y: 0.22, x: -0.2, m: 'iron', c: '#333' });
});
def('dino_skeleton', { name: 'Dino Skeleton', tags: T, deco: true, solid: true }, (b) => {
  const c = '#d9ccaa';
  b.box(4.5, 0.25, 1.4, { y: 0.125, m: 'stone', c: '#4a4744', bevel: 0.03 });
  const spine = []; for (let i = 0; i <= 14; i++) { const t = i / 14; spine.push([-2.0 + t * 4.0, 2.0 + Math.sin(t * Math.PI) * 0.5 - (t < 0.3 ? (0.3 - t) * 2.5 : 0), 0]); }
  b.tube(spine, 0.06, { m: 'stone', c });
  for (let i = 0; i < 14; i++) { const [x, y] = spine[i]; b.box(0.08, 0.2, 0.1, { x, y: y + 0.12, m: 'stone', c, bevel: 0.02 }); }
  for (let i = 0; i < 8; i++) { const x = -0.6 + i * 0.22; const sy = 2.45 - Math.abs(i - 3.5) * 0.04; b.torus(0.4 - Math.abs(i - 3.5) * 0.04, 0.025, { x, y: sy - 0.4, ry: Math.PI / 2, m: 'stone', c, seg: 18 }); }
  for (const s of [-1, 1]) { b.tube([[0.9, 2.2, s * 0.2], [1.0, 1.3, s * 0.3], [0.85, 0.45, s * 0.3], [1.0, 0.27, s * 0.3]], 0.08, { m: 'stone', c }); b.tube([[-0.7, 2.0, s * 0.25], [-0.6, 1.6, s * 0.3], [-0.5, 1.45, s * 0.35]], 0.04, { m: 'stone', c }); }
  b.box(0.7, 0.4, 0.35, { x: 2.3, y: 2.6, m: 'stone', c, bevel: 0.1 });
  b.box(0.6, 0.12, 0.28, { x: 2.35, y: 2.35, rz: 0.2, m: 'stone', c, bevel: 0.04 });
  for (const x of [0.9, -0.2]) b.cyl(0.04, 0.04, 2.0, { x, y: 1.25, m: 'iron', c: '#333' });
});
def('sarcophagus', { name: 'Sarcophagus', tags: ['museum', 'manor'], solid: true }, (b) => {
  const g = '#d4a73a';
  b.box(0.8, 0.55, 2.1, { y: 0.275, m: 'gold', c: g, l: 'stripes', str: 0.3, uvs: 0.1, bevel: 0.04 });
  b.capsule(0.36, 1.45, { y: 0.6, rx: Math.PI / 2, sy: 0.4, m: 'gold', c: g });
  b.sphere(0.25, { y: 0.66, z: 0.8, sy: 0.5, m: 'gold', c: g });
  b.box(0.36, 0.08, 0.26, { y: 0.72, z: 0.8, m: 'gloss', c: '#2a5a9a', l: 'stripes', str: 0.8, uvs: 0.04 });
  for (const s of [-1, 1]) b.box(0.06, 0.04, 0.02, { x: s * 0.08, y: 0.74, z: 0.88, m: 'gloss', c: '#111' });
  b.box(0.5, 0.05, 0.6, { y: 0.75, z: 0.1, m: 'gloss', c: '#c8423a', l: 'stripes', str: 0.6, uvs: 0.05 });
  b.box(0.5, 0.6, 0.01, { y: 0.3, z: 1.055, m: 'gold', c: '#fff', tex: 'greek_band' });
});
def('display_case', { name: 'Display Case', tags: T, solid: true }, (b, r) => {
  b.box(1.0, 0.9, 0.6, { y: 0.45, m: 'woodfine', c: '#3a2216', bevel: 0.02 });
  b.box(0.96, 0.5, 0.56, { y: 1.15, m: 'glass', c: '#d0e8f0' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.03, 0.5, 0.03, { x: sx * 0.485, y: 1.15, z: sz * 0.285, m: 'brass', c: '#c9a24a' });
  b.box(1.0, 0.03, 0.6, { y: 1.415, m: 'woodfine', c: '#3a2216' });
  b.box(0.9, 0.01, 0.5, { y: 0.905, m: 'fabric', c: '#7a1e2a', l: 'carpet' });
  b.sphere(0.08, { x: -0.2, y: 0.98, m: 'gold', c: '#d4a73a', sy: 0.8 });
  b.box(0.15, 0.1, 0.15, { x: 0.15, y: 0.96, ry: 0.4, m: 'stone', c: '#5a8a6a', bevel: 0.02 });
  b.cyl(0.04, 0.04, 0.2, { x: 0.3, y: 1.01, z: -0.1, m: 'ceramic', c: '#c6683a' });
  b.box(0.2, 0.06, 0.01, { y: 0.8, z: 0.305, m: 'brass', c: '#c9a24a', tex: 'placard' });
});
def('meteorite', { name: 'Meteorite', tags: ['museum', 'space'] }, (b) => {
  b.blob(0.4, { y: 0.4, sy: 0.85, m: 'iron', c: '#3a3634', jitter: 0.28, detail: 2 });
  for (let i = 0; i < 4; i++) b.blob(0.06, { x: Math.sin(i * 1.7) * 0.32, y: 0.42 + Math.cos(i * 2.3) * 0.2, z: Math.cos(i * 1.7) * 0.32, m: 'glow', c: '#ff7a2a' });
});
def('modern_art', { name: 'Modern Art', tags: ['museum', 'office'] }, (b) => {
  b.box(0.5, 0.1, 0.5, { y: 0.05, m: 'paint', c: '#f4f4f0' });
  b.torus(0.3, 0.07, { y: 0.55, ry: 0.4, m: 'gloss', c: '#e74c3c', seg: 32, rseg: 12 });
  b.sphere(0.14, { y: 0.24, m: 'gloss', c: '#f1c40f' });
  b.box(0.08, 0.9, 0.08, { x: 0.12, y: 0.55, rz: -0.35, m: 'gloss', c: '#2e7dd1' });
  b.cone(0.12, 0.25, { x: -0.15, y: 0.95, rz: 0.6, m: 'gloss', c: '#2ecc71' });
});
def('rope_post', { name: 'Velvet Rope', tags: ['museum', 'diner'] }, (b) => {
  for (const x of [-0.7, 0.7]) { b.cyl(0.15, 0.17, 0.04, { x, y: 0.02, m: 'brass', c: '#c9a24a' }); b.cyl(0.025, 0.025, 0.85, { x, y: 0.45, m: 'brass', c: '#c9a24a' }); b.sphere(0.05, { x, y: 0.92, m: 'brass', c: '#c9a24a' }); }
  b.tube([[-0.7, 0.85, 0], [0, 0.6, 0], [0.7, 0.85, 0]], 0.025, { m: 'fabric', c: '#9a1e2a', l: 'carpet' });
});
def('stone_head', { name: 'Stone Head', tags: ['museum', 'pirate'] }, (b) => {
  const c = '#7a756c';
  b.box(0.7, 1.3, 0.6, { y: 0.65, m: 'stone', c, bevel: 0.1 });
  b.box(0.75, 0.25, 0.25, { y: 0.95, z: 0.25, m: 'stone', c, bevel: 0.06 });
  b.box(0.2, 0.5, 0.2, { y: 0.65, z: 0.35, rx: 0.1, m: 'stone', c, bevel: 0.06 });
  b.box(0.4, 0.08, 0.1, { y: 0.32, z: 0.3, m: 'stone', c: '#625e57', bevel: 0.03 });
  for (const s of [-1, 1]) { b.box(0.15, 0.4, 0.12, { x: s * 0.38, y: 0.75, m: 'stone', c, bevel: 0.04 }); b.box(0.16, 0.06, 0.06, { x: s * 0.17, y: 0.85, z: 0.37, m: 'stone', c: '#4a4640' }); }
  b.blob(0.15, { x: 0.2, y: 1.3, sy: 0.4, m: 'foliage', c: '#5a7a3a' });
});
def('geode', { name: 'Geode', tags: ['museum', 'camp'] }, (b, r) => {
  b.sphere(0.3, { y: 0.0, t0: 0, tl: Math.PI / 2, m: 'stone', c: '#7a7068' });
  b.cyl(0.29, 0.29, 0.01, { y: 0.0, m: 'stone', c: '#5a4a70', caps: 'top' });
  for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = r() * 0.2; b.cone(0.035, 0.12 + r() * 0.08, { x: Math.cos(a) * d, y: 0.0, z: Math.sin(a) * d, rx: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.6, seg: 6, m: 'glass', c: '#b48aff' }); }
  b.sphere(0.06, { y: 0.04, m: 'softglow', c: '#9b6aff', e: 0.6 });
});
def('ancient_urn', { name: 'Urn', tags: ['museum', 'manor'] }, (b) => {
  b.lathe([[0, 0], [0.15, 0], [0.12, 0.08], [0.25, 0.3], [0.26, 0.45], [0.18, 0.62], [0.2, 0.66], [0, 0.66]], { m: 'brass', c: '#7a6a3a', seg: 24 });
  for (const s of [-1, 1]) b.torus(0.08, 0.02, { x: s * 0.26, y: 0.45, ry: Math.PI / 2, m: 'brass', c: '#7a6a3a' });
  b.cyl(0.255, 0.26, 0.06, { y: 0.38, m: 'gold', c: '#d4a73a', caps: 'none' });
});
def('fossil_slab', { name: 'Fossil Slab', tags: T }, (b) => {
  b.box(0.9, 0.12, 0.6, { y: 0.06, m: 'stone', c: '#b8a888', bevel: 0.03 });
  for (let i = 0; i < 5; i++) b.torus(0.25 - i * 0.045, 0.02, { y: 0.12, rx: Math.PI / 2, arc: Math.PI * 1.6, rz: i * 0.6, m: 'stone', c: '#8a7a5a' });
  b.box(0.08, 0.02, 0.4, { x: 0.35, y: 0.125, m: 'stone', c: '#8a7a5a' });
});
def('info_kiosk', { name: 'Info Kiosk', tags: ['museum', 'market'] }, (b) => {
  b.box(0.5, 0.1, 0.4, { y: 0.05, m: 'metal', c: '#2a2e35' });
  b.box(0.12, 0.9, 0.12, { y: 0.55, m: 'metal', c: '#3a3f48' });
  b.box(0.55, 0.42, 0.08, { y: 1.15, rx: -0.3, m: 'metal', c: '#2a2e35', bevel: 0.02 });
  b.box(0.48, 0.34, 0.01, { y: 1.16, z: 0.035, rx: -0.3, m: 'screen', c: '#fff', tex: 'tv_menu' });
});
def('telescope', { name: 'Telescope', tags: ['museum', 'space', 'pirate'] }, (b) => {
  for (let i = 0; i < 3; i++) { const a = i * 2.094; b.cyl(0.015, 0.015, 1.1, { x: Math.sin(a) * 0.22, y: 0.52, z: Math.cos(a) * 0.22, rx: Math.cos(a) * -0.2, rz: Math.sin(a) * 0.2, m: 'woodfine', c: '#5a361f' }); }
  b.at({ y: 1.1, rx: -0.5 }, () => { b.cyl(0.07, 0.07, 0.9, { z: 0.1, rx: Math.PI / 2, m: 'brass', c: '#c9a24a' }); b.cyl(0.05, 0.05, 0.4, { z: -0.5, rx: Math.PI / 2, m: 'brass', c: '#b08a3a' }); b.cyl(0.075, 0.075, 0.03, { z: 0.55, rx: Math.PI / 2, m: 'glass', c: '#9fd8ff' }); });
});
def('globe_antique', { name: 'Antique Globe', tags: ['museum', 'manor', 'house'] }, (b) => {
  b.cyl(0.18, 0.2, 0.05, { y: 0.025, m: 'woodfine', c: '#4a2a1a' });
  b.lathe([[0.03, 0.05], [0.05, 0.2], [0.03, 0.45], [0.06, 0.5]], { m: 'woodfine', c: '#4a2a1a' });
  b.torus(0.3, 0.015, { y: 0.82, ry: Math.PI / 2, rz: 0.4, m: 'brass', c: '#b08a3a', arc: Math.PI * 1.4 });
  b.sphere(0.27, { y: 0.82, rz: 0.4, m: 'paper', c: '#e8d6a8', tex: 'world_map', texFaces: 'side' });
});
def('museum_bench', { name: 'Gallery Bench', tags: T }, (b) => {
  b.box(1.6, 0.12, 0.5, { y: 0.42, m: 'leather', c: '#2a2a30', bevel: 0.05 });
  for (const s of [-1, 1]) b.box(0.08, 0.36, 0.42, { x: s * 0.7, y: 0.18, m: 'chrome' });
});
def('mummy', { name: 'Mummy', tags: ['museum', 'manor'] }, (b) => {
  const c = '#d9cfb4';
  for (let i = 0; i < 9; i++) b.cyl(0.17 - Math.abs(i - 5) * 0.012, 0.17 - Math.abs(i - 5) * 0.012, 0.18, { y: 0.1 + i * 0.165, rz: (i % 2 ? 0.08 : -0.08), m: 'fabric', l: 'stripes', c, str: 0.7, uvs: 0.03, sz: 0.75 });
  b.sphere(0.14, { y: 1.62, sy: 1.15, m: 'fabric', l: 'stripes', c, str: 0.7, uvs: 0.03 });
  for (const s of [-1, 1]) { b.sphere(0.025, { x: s * 0.05, y: 1.65, z: 0.12, m: 'glow', c: '#9aff5a' }); b.capsule(0.06, 0.55, { x: s * 0.24, y: 1.1, z: 0.25, rx: -1.3, m: 'fabric', l: 'stripes', c, str: 0.7, uvs: 0.03 }); }
  b.box(0.3, 0.02, 0.06, { x: 0.15, y: 0.6, z: 0.15, rz: 0.3, m: 'fabric', c: '#e8e0c8' });
});
