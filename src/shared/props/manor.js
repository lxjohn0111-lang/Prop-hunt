// Spooky manor props
import { def, legs4, bookRow, PAL } from './registry.js';
const T = ['manor'];

def('jack_o_lantern', { name: "Jack-o'-Lantern", tags: ['manor', 'market'] }, (b) => {
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.sphere(0.2, { x: Math.sin(a) * 0.14, y: 0.24, z: Math.cos(a) * 0.14, sx: 0.65, sy: 1.05, sz: 0.65, ry: a, m: 'ceramic', c: '#e8741e' }); }
  b.sphere(0.25, { y: 0.24, sy: 0.85, m: 'glow', c: '#ffb43a', e: 0.6 });
  b.cyl(0.03, 0.04, 0.12, { y: 0.48, rz: 0.2, m: 'bark', c: '#4a6a2a' });
  for (const s of [-1, 1]) b.extrude([[-0.05, 0], [0.05, 0], [0, 0.07]], 0.04, { x: s * 0.1, y: 0.3, z: 0.31, m: 'glow', c: '#ffd25a' });
  b.extrude([[-0.15, 0.06], [-0.1, 0], [-0.05, 0.04], [0, 0], [0.05, 0.04], [0.1, 0], [0.15, 0.06], [0.08, -0.05], [-0.08, -0.05]], 0.04, { y: 0.14, z: 0.31, m: 'glow', c: '#ffd25a' });
});
def('candelabra', { name: 'Candelabra', tags: T }, (b) => {
  const g = '#b08a3a';
  b.lathe([[0, 0], [0.12, 0], [0.1, 0.03], [0.03, 0.06], [0.025, 0.4], [0.05, 0.43], [0, 0.45]], { m: 'brass', c: g, seg: 18 });
  b.torus(0.15, 0.015, { y: 0.48, arc: Math.PI, rz: Math.PI, m: 'brass', c: g });
  for (const x of [-0.15, 0, 0.15]) { const y = x ? 0.48 : 0.45; b.cyl(0.035, 0.025, 0.04, { x, y: y + 0.02, m: 'brass', c: g }); b.cyl(0.02, 0.02, 0.2, { x, y: y + 0.13, m: 'wax', c: '#f2ead8' }); b.cone(0.012, 0.04, { x, y: y + 0.25, m: 'glow', c: '#ffcc66' }); b.sphere(0.022, { x: x + 0.02, y: y + 0.17, sy: 1.6, m: 'wax', c: '#f2ead8' }); }
});
def('coffin', { name: 'Coffin', tags: T, solid: true }, (b) => {
  const shape = [[-0.25, -1.0], [0.25, -1.0], [0.38, 0.45], [0.28, 1.0], [-0.28, 1.0], [-0.38, 0.45]];
  b.extrude(shape, 0.45, { y: 0.225, rx: Math.PI / 2, m: 'wood', c: '#3a2216', bevel: 0.03 });
  b.extrude(shape.map(([x, y]) => [x * 0.95, y * 0.97]), 0.06, { y: 0.48, rx: Math.PI / 2, m: 'woodfine', c: '#4a2a1a', bevel: 0.02 });
  b.box(0.06, 0.02, 0.5, { y: 0.52, z: -0.2, m: 'brass', c: '#b08a3a' }); b.box(0.25, 0.02, 0.06, { y: 0.52, z: -0.3, m: 'brass', c: '#b08a3a' });
  for (const s of [-1, 1]) for (const z of [-0.4, 0.4]) b.box(0.04, 0.03, 0.15, { x: s * 0.37 * (z > 0 ? 0.88 : 1.05), y: 0.25, z: -z, m: 'brass', c: '#b08a3a' });
});
def('armor_suit', { name: 'Suit of Armor', tags: ['manor', 'museum'] }, (b) => {
  const st = '#aab0b8';
  b.box(0.6, 0.1, 0.4, { y: 0.05, m: 'stone', c: '#6a6660', bevel: 0.02 });
  for (const s of [-1, 1]) { b.cyl(0.07, 0.08, 0.75, { x: s * 0.12, y: 0.48, m: 'steel', c: st }); b.sphere(0.075, { x: s * 0.12, y: 0.5, m: 'steel', c: st }); b.box(0.12, 0.08, 0.22, { x: s * 0.12, y: 0.14, z: 0.04, m: 'steel', c: st, bevel: 0.03 }); b.sphere(0.12, { x: s * 0.27, y: 1.4, sy: 0.8, m: 'steel', c: st }); b.cyl(0.06, 0.055, 0.5, { x: s * 0.3, y: 1.12, m: 'steel', c: st }); b.sphere(0.07, { x: s * 0.3, y: 0.86, m: 'steel', c: '#7a8088' }); }
  b.lathe([[0.18, 0], [0.24, 0.1], [0.27, 0.35], [0.25, 0.55], [0.2, 0.62], [0.08, 0.65]], { y: 0.85, sz: 0.75, m: 'steel', c: st, seg: 20 });
  b.cyl(0.21, 0.17, 0.15, { y: 0.82, sz: 0.8, m: 'steel', c: '#8a9098' });
  b.capsule(0.13, 0.12, { y: 1.68, m: 'steel', c: st });
  b.box(0.18, 0.015, 0.02, { y: 1.7, z: 0.13, m: 'matte', c: '#111' });
  b.cone(0.03, 0.2, { y: 1.88, z: -0.05, rx: -0.3, m: 'fabric', c: '#a82a2a' });
  b.cyl(0.018, 0.018, 1.8, { x: 0.33, y: 0.92, z: 0.12, m: 'wood', c: '#4a2e1c' });
  b.extrude([[0, 0], [0.2, 0.1], [0.22, 0.3], [0, 0.22]], 0.02, { x: 0.33, y: 1.6, z: 0.12, m: 'steel', c: st });
});
def('cauldron', { name: 'Cauldron', tags: T }, (b) => {
  b.lathe([[0.0, 0.08], [0.25, 0.1], [0.38, 0.25], [0.4, 0.4], [0.34, 0.55], [0.36, 0.58], [0.32, 0.58]], { m: 'iron', c: '#262628', seg: 22 });
  b.cyl(0.32, 0.32, 0.01, { y: 0.52, m: 'glow', c: '#6aff5a', e: 0.4 });
  for (let i = 0; i < 5; i++) b.sphere(0.04 + i * 0.006, { x: Math.sin(i * 2) * 0.15, y: 0.54, z: Math.cos(i * 3) * 0.15, m: 'glow', c: '#9dff8a', sy: 0.6 });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; b.cyl(0.03, 0.02, 0.15, { x: Math.sin(a) * 0.25, y: 0.06, z: Math.cos(a) * 0.25, m: 'iron', c: '#262628' }); }
  for (const s of [-1, 1]) b.torus(0.05, 0.012, { x: s * 0.39, y: 0.5, ry: Math.PI / 2, m: 'iron', c: '#262628' });
});
def('skull', { name: 'Skull', tags: ['manor', 'pirate', 'museum'] }, (b) => {
  const c = '#ece3cc';
  b.sphere(0.12, { y: 0.15, sz: 1.15, m: 'ceramic', c });
  b.box(0.15, 0.08, 0.1, { y: 0.06, z: 0.07, m: 'ceramic', c, bevel: 0.03 });
  for (const s of [-1, 1]) b.sphere(0.035, { x: s * 0.045, y: 0.14, z: 0.11, m: 'matte', c: '#1a1410' });
  b.cone(0.018, 0.035, { y: 0.09, z: 0.13, rx: Math.PI, m: 'matte', c: '#1a1410' });
  for (let i = 0; i < 6; i++) b.box(0.015, 0.025, 0.01, { x: -0.04 + i * 0.016, y: 0.04, z: 0.12, m: 'ceramic', c: '#f6f0de' });
});
def('candles', { name: 'Candle Cluster', tags: T }, (b, r) => {
  for (let i = 0; i < 5; i++) { const a = r() * Math.PI * 2, d = r() * 0.1, h = 0.1 + r() * 0.2; b.cyl(0.03, 0.03, h, { x: Math.cos(a) * d, y: h / 2, z: Math.sin(a) * d, m: 'wax', c: '#f2ead8' }); b.cone(0.01, 0.03, { x: Math.cos(a) * d, y: h + 0.02, z: Math.sin(a) * d, m: 'glow', c: '#ffcc66' }); }
  b.cyl(0.14, 0.15, 0.01, { y: 0.005, m: 'wax', c: '#efe2c8' });
});
def('spell_book', { name: 'Spell Book', tags: T }, (b) => {
  b.box(0.3, 0.03, 0.18, { y: 0.9, rx: 0.4, m: 'stone', c: '#5a5550' });
  b.cyl(0.05, 0.08, 0.85, { y: 0.45, m: 'woodfine', c: '#3a2216' });
  b.cyl(0.16, 0.18, 0.05, { y: 0.025, m: 'woodfine', c: '#3a2216' });
  b.at({ y: 0.95, z: 0.01, rx: 0.4 }, () => { for (const s of [-1, 1]) b.box(0.2, 0.04, 0.28, { x: s * 0.1, ry: 0, rz: s * -0.12, m: 'paper', c: '#efe4c4', tex: 'spooky_book', texFaces: 'top', bevel: 0.005 }); b.box(0.42, 0.015, 0.3, { y: -0.025, m: 'leather', c: '#5a1e2a' }); });
});
def('crystal_ball', { name: 'Crystal Ball', tags: T }, (b) => {
  b.lathe([[0, 0], [0.14, 0], [0.12, 0.05], [0.07, 0.08], [0.1, 0.12], [0, 0.12]], { m: 'brass', c: '#7a5a2a', seg: 18 });
  b.sphere(0.15, { y: 0.25, m: 'glass', c: '#c9a8ff' });
  b.sphere(0.08, { y: 0.25, m: 'softglow', c: '#9b6aff', e: 0.6 });
});
for (let i = 0; i < 3; i++) def('potion_' + i, { name: 'Potion', tags: ['manor', 'pirate'] }, (b) => {
  const c = ['#e53935', '#43a047', '#3f6fd8'][i], lbl = ['potion_red', 'potion_green', 'potion_blue'][i];
  if (i === 0) b.sphere(0.09, { y: 0.09, m: 'glass', c });
  else if (i === 1) b.cyl(0.06, 0.08, 0.16, { y: 0.08, m: 'glass', c });
  else b.cone(0.09, 0.16, { rt: 0.02, y: 0.08, m: 'glass', c });
  b.cyl(0.02, 0.025, 0.08, { y: 0.2, m: 'glass', c: '#ddd' });
  b.cyl(0.022, 0.02, 0.03, { y: 0.25, m: 'wood', c: '#b48a5a' });
  b.box(0.08, 0.05, 0.005, { y: i === 2 ? 0.07 : 0.09, z: i === 0 ? 0.088 : 0.075, m: 'paper', c: '#efe4c4', tex: lbl });
  b.sphere(0.05, { y: 0.08, m: 'softglow', c, e: 0.5 });
});
def('tombstone', { name: 'Tombstone', tags: ['manor', 'museum'] }, (b) => {
  b.extrude([[-0.3, 0], [0.3, 0], [0.3, 0.6], [0.2, 0.78], [0, 0.85], [-0.2, 0.78], [-0.3, 0.6]], 0.14, { m: 'stone', c: '#8a8780', bevel: 0.02, rx: -0.06 });
  b.box(0.42, 0.3, 0.005, { y: 0.48, z: 0.075, rx: -0.06, m: 'stone', c: '#8a8780', tex: 'tombstone_rip' });
  b.box(0.8, 0.06, 0.4, { y: 0.0, m: 'grass', c: '#4a6a32', bevel: 0.02 });
  b.blob(0.08, { x: 0.25, y: 0.05, z: 0.1, m: 'foliage', c: '#4a6a32' });
});
def('gargoyle', { name: 'Gargoyle', tags: T }, (b) => {
  const c = '#76736d';
  b.box(0.5, 0.25, 0.5, { y: 0.125, m: 'stone', c, bevel: 0.03 });
  b.sphere(0.22, { y: 0.48, sy: 1.1, sz: 0.9, m: 'stone', c });
  b.sphere(0.15, { y: 0.78, z: 0.08, m: 'stone', c });
  b.box(0.14, 0.08, 0.14, { y: 0.72, z: 0.2, m: 'stone', c, bevel: 0.03 });
  for (const s of [-1, 1]) { b.cone(0.04, 0.15, { x: s * 0.09, y: 0.95, z: 0.03, rz: -s * 0.4, m: 'stone', c }); b.sphere(0.025, { x: s * 0.05, y: 0.82, z: 0.21, m: 'glow', c: '#ff4a2a' }); b.extrude([[0, 0], [0.45, 0.25], [0.4, 0.05], [0.3, 0.1], [0.25, -0.1], [0.12, -0.05]], 0.03, { x: s * 0.15, y: 0.55, z: -0.15, ry: s > 0 ? 0.3 : Math.PI - 0.3, m: 'stone', c }); b.capsule(0.06, 0.15, { x: s * 0.12, y: 0.3, z: 0.18, rx: 0.3, m: 'stone', c }); }
});
def('raven', { name: 'Raven', tags: ['manor', 'camp'] }, (b) => {
  b.sphere(0.09, { y: 0.12, sz: 1.5, rx: -0.3, m: 'gloss', c: '#1a1a22' });
  b.sphere(0.06, { y: 0.2, z: 0.1, m: 'gloss', c: '#1a1a22' });
  b.cone(0.022, 0.08, { y: 0.19, z: 0.18, rx: Math.PI / 2, m: 'gloss', c: '#333' });
  b.box(0.1, 0.01, 0.14, { y: 0.1, z: -0.16, rx: -0.3, m: 'gloss', c: '#1a1a22' });
  for (const s of [-1, 1]) { b.sphere(0.012, { x: s * 0.035, y: 0.22, z: 0.14, m: 'glow', c: '#ffcc33' }); b.cyl(0.006, 0.006, 0.06, { x: s * 0.03, y: 0.03, m: 'matte', c: '#333' }); }
});
def('chandelier', { name: 'Chandelier', tags: T, deco: true }, (b) => {
  const g = '#b08a3a';
  b.cyl(0.01, 0.01, 1.0, { y: 1.2, m: 'iron', c: '#333' });
  b.torus(0.5, 0.025, { y: 0.4, rx: Math.PI / 2, m: 'brass', c: g, seg: 30 });
  b.lathe([[0, 0.2], [0.08, 0.25], [0.05, 0.5], [0.08, 0.7], [0, 0.72]], { m: 'brass', c: g });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.tube([[0, 0.55, 0], [Math.sin(a) * 0.3, 0.55, Math.cos(a) * 0.3], [Math.sin(a) * 0.5, 0.4, Math.cos(a) * 0.5]], 0.012, { m: 'brass', c: g }); b.cyl(0.025, 0.025, 0.12, { x: Math.sin(a) * 0.5, y: 0.48, z: Math.cos(a) * 0.5, m: 'wax', c: '#f2ead8' }); b.cone(0.012, 0.035, { x: Math.sin(a) * 0.5, y: 0.56, z: Math.cos(a) * 0.5, m: 'glow', c: '#ffcc66' }); }
});
def('fireplace', { name: 'Fireplace', tags: ['manor', 'house'], deco: true, solid: true, wall: true }, (b) => {
  b.box(2.0, 1.4, 0.6, { y: 0.7, m: 'stone', l: 'brick', c: '#8a5a48', bevel: 0.02 });
  b.box(1.1, 0.85, 0.5, { y: 0.43, z: 0.06, m: 'matte', c: '#1a1410' });
  b.box(2.3, 0.1, 0.75, { y: 1.45, z: 0.05, m: 'woodfine', c: '#4a2a1a', bevel: 0.02 });
  for (let i = 0; i < 3; i++) b.cyl(0.06, 0.07, 0.6, { x: -0.15 + i * 0.15, y: 0.1, z: 0.15, rz: Math.PI / 2, ry: i * 0.4, m: 'bark', c: '#3a2a1e' });
  b.cone(0.25, 0.45, { y: 0.32, z: 0.15, m: 'glow', c: '#ff8a2a' });
  b.cone(0.15, 0.35, { y: 0.3, x: 0.08, z: 0.18, m: 'glow', c: '#ffd25a' });
  b.box(2.2, 0.08, 0.7, { y: 0.04, z: 0.1, m: 'stone', c: '#6a6660' });
});
def('old_trunk', { name: 'Old Trunk', tags: ['manor', 'pirate', 'house'] }, (b) => {
  b.box(0.9, 0.5, 0.5, { y: 0.25, m: 'leather', c: '#5a3a28', bevel: 0.03 });
  b.box(0.92, 0.12, 0.52, { y: 0.52, m: 'leather', c: '#4a2e20', bevel: 0.03 });
  for (const x of [-0.3, 0.3]) b.box(0.05, 0.64, 0.53, { x, y: 0.3, m: 'woodfine', c: '#3a2216' });
  b.box(0.08, 0.1, 0.02, { y: 0.45, z: 0.26, m: 'brass', c: '#b08a3a' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.06, 0.06, 0.06, { x: sx * 0.43, y: 0.55, z: sz * 0.23, m: 'brass', c: '#b08a3a' });
});
def('ghost_sheet', { name: 'Haunted Sheet', tags: T }, (b) => {
  b.lathe([[0.0, 1.35], [0.2, 1.3], [0.3, 1.1], [0.34, 0.6], [0.42, 0.1], [0.46, 0.0], [0.4, 0.02]], { m: 'fabric', c: '#f2f0ea', seg: 24 });
  for (const s of [-1, 1]) b.sphere(0.05, { x: s * 0.1, y: 1.12, z: 0.27, sy: 1.4, sz: 0.4, m: 'matte', c: '#111' });
  b.sphere(0.04, { y: 0.98, z: 0.29, sy: 1.3, sz: 0.4, m: 'matte', c: '#111' });
});
def('broomstick', { name: 'Witch Broom', tags: ['manor', 'camp'] }, (b) => {
  b.cyl(0.02, 0.025, 1.4, { y: 0.03, x: -0.2, rz: Math.PI / 2, m: 'bark', c: '#5a3d22' });
  b.cone(0.15, 0.45, { rt: 0.03, x: 0.65, y: 0.12, rz: -Math.PI / 2 + 0.05, m: 'fabric', l: 'stripes', c: '#c9a050', str: 0.8, uvs: 0.03 });
  b.torus(0.035, 0.012, { x: 0.45, y: 0.1, ry: Math.PI / 2, m: 'fabric', c: '#6a2a1a' });
});
def('owl_statue', { name: 'Stuffed Owl', tags: ['manor', 'museum', 'camp'] }, (b) => {
  b.cyl(0.08, 0.1, 0.06, { y: 0.03, m: 'woodfine', c: '#3a2216' });
  b.sphere(0.13, { y: 0.22, sy: 1.25, m: 'fabric', c: '#7a5a3a', l: 'carpet' });
  b.sphere(0.1, { y: 0.4, sx: 1.15, m: 'fabric', c: '#8a6a4a', l: 'carpet' });
  for (const s of [-1, 1]) { b.sphere(0.04, { x: s * 0.045, y: 0.42, z: 0.08, m: 'gloss', c: '#f2b02a' }); b.sphere(0.02, { x: s * 0.045, y: 0.42, z: 0.115, m: 'gloss', c: '#111' }); b.cone(0.03, 0.07, { x: s * 0.07, y: 0.51, rz: -s * 0.3, m: 'fabric', c: '#7a5a3a' }); }
  b.cone(0.015, 0.04, { y: 0.38, z: 0.1, rx: Math.PI, m: 'matte', c: '#3a2a1a' });
  b.sphere(0.09, { y: 0.24, z: 0.06, sy: 1.3, sz: 0.5, m: 'fabric', c: '#d8c4a0', l: 'carpet' });
});
