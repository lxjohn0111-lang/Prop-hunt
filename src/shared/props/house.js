import { def, legs4, drawers, bookRow, plantPot, leafCluster, PAL } from './registry.js';
const T = ['house'];

def('armchair', { name: 'Armchair', tags: ['house', 'manor'] }, (b, r) => {
  const fab = '#b5655a', wood = '#5e3c26';
  legs4(b, 0.78, 0.74, 0.12, 0.025, { round: true, taper: 0.7, c: wood, m: 'woodfine', inset: 0.06 });
  b.box(0.82, 0.22, 0.78, { y: 0.23, m: 'fabric', c: fab, bevel: 0.04 });
  b.box(0.6, 0.14, 0.62, { y: 0.41, z: 0.05, m: 'fabric', c: '#c2766a', tex: 'pillow_floral', texFaces: 'top', bevel: 0.06 });
  b.box(0.8, 0.62, 0.18, { y: 0.62, z: -0.32, rx: -0.12, m: 'fabric', c: fab, bevel: 0.07 });
  b.sphere(0.4, { y: 0.92, z: -0.33, sx: 1, sy: 0.32, sz: 0.25, m: 'fabric', c: fab });
  for (const s of [-1, 1]) {
    b.box(0.14, 0.32, 0.72, { x: s * 0.36, y: 0.46, z: 0.0, m: 'fabric', c: fab, bevel: 0.05 });
    b.cyl(0.09, 0.09, 0.72, { x: s * 0.36, y: 0.62, rx: Math.PI / 2, m: 'fabric', c: fab, seg: 16 });
  }
  b.box(0.36, 0.36, 0.08, { y: 0.62, z: -0.18, rx: -0.2, ry: 0.15, m: 'fabric', c: '#e9d8b4', tex: 'pillow_floral', bevel: 0.05 });
});
def('sofa', { name: 'Sofa', tags: ['house', 'office'] }, (b) => {
  const fab = '#4f6f8a';
  legs4(b, 1.9, 0.82, 0.1, 0.03, { round: true, c: '#3b2a1e', m: 'woodfine', inset: 0.07 });
  b.box(1.95, 0.25, 0.86, { y: 0.22, m: 'fabric', c: fab, bevel: 0.04 });
  for (let i = -1; i <= 1; i++) b.box(0.56, 0.14, 0.66, { x: i * 0.58, y: 0.41, z: 0.06, m: 'fabric', c: '#58799a', bevel: 0.06 });
  b.box(1.9, 0.5, 0.2, { y: 0.6, z: -0.33, rx: -0.1, m: 'fabric', c: fab, bevel: 0.07 });
  for (let i = -1; i <= 1; i++) b.box(0.56, 0.4, 0.14, { x: i * 0.58, y: 0.62, z: -0.18, rx: -0.15, m: 'fabric', c: '#58799a', bevel: 0.06 });
  for (const s of [-1, 1]) b.box(0.18, 0.4, 0.84, { x: s * 0.9, y: 0.42, m: 'fabric', c: fab, bevel: 0.06 });
  b.box(0.34, 0.34, 0.1, { x: -0.62, y: 0.64, z: -0.06, rx: -0.25, rz: 0.15, m: 'fabric', c: '#e7a65a', tex: 'cushion_print', bevel: 0.05 });
});
def('coffee_table', { name: 'Coffee Table', tags: T }, (b) => {
  const c = PAL.walnut;
  b.box(1.0, 0.04, 0.55, { y: 0.42, m: 'woodfine', c, bevel: 0.012 });
  b.box(0.9, 0.02, 0.45, { y: 0.12, m: 'woodfine', c });
  legs4(b, 0.96, 0.51, 0.4, 0.022, { round: true, taper: 0.75, c, m: 'woodfine', inset: 0.04 });
  b.box(0.26, 0.04, 0.2, { x: 0.2, y: 0.15, m: 'paper', c: '#c9a23f', tex: 'newspaper', texFaces: 'top' });
});
def('crt_tv', { name: 'Old TV', tags: ['house', 'manor', 'diner'] }, (b) => {
  b.box(0.62, 0.48, 0.5, { y: 0.24, m: 'woodfine', c: '#6b4426', bevel: 0.03 });
  b.box(0.58, 0.44, 0.3, { y: 0.24, z: -0.3, m: 'plastic', c: '#3a3a3a', bevel: 0.04, sx: 0.85, sy: 0.85 });
  b.box(0.46, 0.36, 0.02, { x: -0.06, y: 0.25, z: 0.25, m: 'plastic', c: '#222', bevel: 0.03 });
  b.box(0.42, 0.32, 0.01, { x: -0.06, y: 0.25, z: 0.262, m: 'screen', c: '#fff', tex: 'scr_tv', bevel: 0.004 });
  for (let i = 0; i < 2; i++) b.cyl(0.025, 0.025, 0.03, { x: 0.24, y: 0.34 - i * 0.09, z: 0.26, rx: Math.PI / 2, m: 'plastic', c: '#c9a24a' });
  for (let i = 0; i < 5; i++) b.box(0.07, 0.006, 0.004, { x: 0.24, y: 0.15 - i * 0.016, z: 0.252, m: 'plastic', c: '#222' });
  for (const s of [-1, 1]) b.cyl(0.004, 0.004, 0.42, { x: s * 0.08, y: 0.62, z: -0.1, rz: s * 0.5, m: 'chrome' });
  b.sphere(0.04, { y: 0.48, z: -0.1, sy: 0.5, m: 'plastic', c: '#222' });
});
def('tv_stand', { name: 'TV Cabinet', tags: T }, (b) => {
  b.box(1.0, 0.5, 0.45, { y: 0.27, m: 'woodfine', c: '#8a5a36', bevel: 0.015 });
  for (const s of [-1, 1]) { b.box(0.47, 0.42, 0.02, { x: s * 0.245, y: 0.27, z: 0.225, m: 'woodfine', c: '#9a6a43', bevel: 0.008 }); b.sphere(0.018, { x: s * 0.05, y: 0.3, z: 0.25, m: 'brass', c: PAL.brass }); }
  legs4(b, 0.96, 0.42, 0.03, 0.02, { c: '#5e3c26', inset: 0.04 });
});
def('floor_lamp', { name: 'Floor Lamp', tags: ['house', 'manor', 'office'] }, (b) => {
  b.cyl(0.16, 0.18, 0.04, { y: 0.02, m: 'brass', c: PAL.brass });
  b.cyl(0.015, 0.015, 1.45, { y: 0.76, m: 'brass', c: PAL.brass });
  b.cyl(0.03, 0.03, 0.05, { y: 0.8, m: 'brass', c: PAL.brass });
  b.lathe([[0.26, 1.35], [0.16, 1.68], [0.155, 1.68], [0.25, 1.35]], { m: 'fabric', c: '#efe0bd', seg: 28, e: 0.15 });
  b.sphere(0.05, { y: 1.5, m: 'glow', c: '#ffe2a8' });
});
def('table_lamp', { name: 'Table Lamp', tags: ['house', 'manor'] }, (b) => {
  b.lathe([[0.0, 0], [0.08, 0], [0.085, 0.02], [0.05, 0.05], [0.09, 0.15], [0.06, 0.26], [0.02, 0.28], [0.0, 0.28]], { m: 'ceramic', c: '#4f7f8a', seg: 22 });
  b.cyl(0.008, 0.008, 0.1, { y: 0.32, m: 'brass', c: PAL.brass });
  b.lathe([[0.17, 0.3], [0.1, 0.5], [0.098, 0.5], [0.168, 0.3]], { m: 'fabric', c: '#f0e2c0', seg: 24, e: 0.12 });
  b.sphere(0.035, { y: 0.38, m: 'glow', c: '#ffe2a8' });
});
def('bookshelf', { name: 'Bookshelf', tags: ['house', 'manor', 'school', 'office'] }, (b, r) => {
  const c = '#7a4f30';
  b.box(1.0, 1.9, 0.04, { y: 0.95, z: -0.16, m: 'woodfine', c: '#6a432b' });
  for (const s of [-1, 1]) b.box(0.04, 1.95, 0.36, { x: s * 0.48, y: 0.975, m: 'woodfine', c, bevel: 0.008 });
  for (let i = 0; i < 5; i++) b.box(0.92, 0.03, 0.34, { y: 0.06 + i * 0.44, m: 'woodfine', c });
  b.box(1.04, 0.06, 0.4, { y: 1.95, m: 'woodfine', c, bevel: 0.015 });
  b.box(0.92, 0.06, 0.02, { y: 0.03, z: 0.17, m: 'woodfine', c });
  for (let i = 0; i < 4; i++) bookRow(b, -0.45, 0.45, 0.075 + i * 0.44, 0.0, 0.24, r, { maxH: 0.34 });
});
def('rocking_chair', { name: 'Rocking Chair', tags: ['house', 'manor'] }, (b) => {
  const c = '#7a4f30';
  for (const s of [-1, 1]) {
    b.torus(1.0, 0.02, { x: s * 0.24, y: 1.03, ry: Math.PI / 2, rz: 0, arc: 0.7, rx: Math.PI / 2 - 0.35 + Math.PI, m: 'woodfine', c, seg: 20, sz: 0.5 });
    b.cyl(0.018, 0.018, 0.42, { x: s * 0.22, y: 0.24, z: 0.17, m: 'woodfine', c });
    b.cyl(0.018, 0.018, 1.0, { x: s * 0.22, y: 0.52, z: -0.2, rx: -0.2, m: 'woodfine', c });
    b.box(0.04, 0.03, 0.42, { x: s * 0.24, y: 0.62, z: 0.02, m: 'woodfine', c });
    b.cyl(0.016, 0.016, 0.2, { x: s * 0.24, y: 0.52, z: 0.2, m: 'woodfine', c });
  }
  b.box(0.48, 0.035, 0.44, { y: 0.44, m: 'woodfine', c, bevel: 0.01 });
  b.box(0.42, 0.06, 0.38, { y: 0.48, m: 'knit', c: '#c95b4a', bevel: 0.03 });
  for (let i = -2; i <= 2; i++) b.box(0.025, 0.55, 0.015, { x: i * 0.08, y: 0.78, z: -0.27, rx: -0.2, m: 'woodfine', c });
  b.box(0.5, 0.06, 0.03, { y: 1.04, z: -0.33, rx: -0.2, m: 'woodfine', c, bevel: 0.01 });
});
def('grandfather_clock', { name: 'Grandfather Clock', tags: ['house', 'manor', 'museum'] }, (b) => {
  const c = '#5a3620';
  b.box(0.5, 0.35, 0.32, { y: 0.175, m: 'woodfine', c, bevel: 0.015 });
  b.box(0.4, 1.05, 0.26, { y: 0.87, m: 'woodfine', c, bevel: 0.01 });
  b.box(0.3, 0.8, 0.01, { y: 0.86, z: 0.13, m: 'glass', c: '#ccd' });
  b.cyl(0.006, 0.006, 0.6, { y: 0.9, z: 0.1, m: 'brass', c: PAL.brass });
  b.cyl(0.07, 0.07, 0.015, { y: 0.58, z: 0.1, rx: Math.PI / 2, m: 'brass', c: PAL.brass });
  b.box(0.5, 0.5, 0.3, { y: 1.64, m: 'woodfine', c, bevel: 0.015 });
  b.cyl(0.16, 0.16, 0.01, { y: 1.64, z: 0.155, rx: Math.PI / 2, m: 'paper', c: '#f3ead2', tex: 'clock_roman', texFaces: 'top' });
  b.torus(0.165, 0.012, { y: 1.64, z: 0.155, m: 'brass', c: PAL.brass });
  b.extrude([[-0.27, 0], [0.27, 0], [0.27, 0.06], [0.12, 0.14], [0.0, 0.2], [-0.12, 0.14], [-0.27, 0.06]], 0.32, { y: 1.89, m: 'woodfine', c });
  b.sphere(0.03, { y: 2.11, m: 'brass', c: PAL.brass });
});
def('cuckoo_clock', { name: 'Cuckoo Clock', tags: ['house'], deco: true, wall: true }, (b) => {
  const c = '#6b4426';
  b.box(0.26, 0.26, 0.12, { y: 0.4, m: 'woodfine', c, bevel: 0.01 });
  b.extrude([[-0.17, 0], [0.17, 0], [0, 0.13]], 0.14, { y: 0.53, m: 'wood', c: '#4a2e1a' });
  b.cyl(0.075, 0.075, 0.01, { y: 0.38, z: 0.065, rx: Math.PI / 2, m: 'paper', c: '#f3ead2', tex: 'clock_roman', texFaces: 'top' });
  b.box(0.06, 0.06, 0.02, { y: 0.5, z: 0.065, m: 'woodfine', c: '#3a2414' });
  for (const s of [-1, 1]) { b.cyl(0.003, 0.003, 0.3, { x: s * 0.05, y: 0.12, z: 0.03, m: 'metal', c: '#222' }); b.cyl(0.02, 0.022, 0.08, { x: s * 0.05, y: -0.04, z: 0.03, m: 'brass', c: PAL.brass }); }
  for (let i = 0; i < 3; i++) leafCluster(b, () => 0.5, -0.09 + i * 0.09, 0.3, 0.07, 2, 0.06, '#3f6a34');
});
def('knitting_basket', { name: 'Knitting Basket', tags: T }, (b) => {
  b.lathe([[0.15, 0], [0.18, 0.02], [0.2, 0.2], [0.21, 0.21], [0.19, 0.21], [0.17, 0.02]], { m: 'fabric', l: 'knit', c: '#b28a52', seg: 24 });
  b.cyl(0.15, 0.15, 0.01, { y: 0.01, m: 'fabric', c: '#9a7444' });
  for (const [x, z, c] of [[0.05, 0.03, '#d65a6e'], [-0.07, 0.02, '#5a8ad6'], [0.0, -0.08, '#f2c14e'], [-0.06, -0.07, '#6cc08a']]) b.sphere(0.075, { x, y: 0.2, z, m: 'knit', c });
  b.cyl(0.005, 0.005, 0.35, { x: 0.02, y: 0.32, rz: 0.4, m: 'chrome' });
  b.cyl(0.005, 0.005, 0.35, { x: 0.04, y: 0.32, rz: 0.2, rx: 0.2, m: 'chrome' });
  b.tube([[0.05, 0.23, 0.08], [0.15, 0.15, 0.2], [0.25, 0.02, 0.15]], 0.004, { m: 'knit', c: '#d65a6e' });
});
def('cat_loaf', { name: 'Sleeping Cat', tags: ['house', 'manor'] }, (b) => {
  const c = '#e0913f';
  b.cyl(0.25, 0.27, 0.07, { y: 0.035, m: 'fabric', c: '#7a5aa8', bevel: 0.03 });
  b.torus(0.24, 0.05, { y: 0.08, rx: Math.PI / 2, m: 'fabric', c: '#8a6ab8' });
  b.sphere(0.17, { y: 0.15, sx: 1, sy: 0.6, sz: 0.8, m: 'fabric', l: 'carpet', c });
  b.sphere(0.09, { x: 0.12, y: 0.2, z: 0.06, sy: 0.85, m: 'fabric', l: 'carpet', c });
  for (const s of [-1, 1]) b.cone(0.03, 0.05, { x: 0.12 + s * 0.045, y: 0.28, z: 0.06, rz: -s * 0.3, m: 'fabric', c, seg: 4 });
  b.tube([[-0.14, 0.1, 0.05], [-0.1, 0.08, 0.17], [0.05, 0.08, 0.2], [0.12, 0.09, 0.15]], 0.028, { m: 'fabric', l: 'carpet', c: '#c97a2f' });
  for (const s of [-1, 1]) b.box(0.03, 0.004, 0.006, { x: 0.12 + s * 0.035, y: 0.21, z: 0.14, rz: s * 0.2, m: 'matte', c: '#222' });
  b.sphere(0.01, { x: 0.12, y: 0.19, z: 0.15, m: 'gloss', c: '#e98a9a' });
  for (let i = 0; i < 3; i++) b.box(0.012, 0.06, 0.004, { x: -0.05 + i * 0.04, y: 0.22, z: 0.0, rx: -1.2, m: 'fabric', c: '#b8701f', sy: 1 });
});
def('teapot', { name: 'Teapot', tags: ['house', 'diner', 'manor'] }, (b) => {
  const c = '#f2f0ea';
  b.lathe([[0.0, 0], [0.06, 0], [0.065, 0.005], [0.1, 0.06], [0.095, 0.12], [0.06, 0.15], [0.0, 0.15]], { m: 'porcelain', c, seg: 24 });
  b.torus(0.1, 0.003, { y: 0.08, rx: Math.PI / 2, m: 'gold', c: '#d8b25a' });
  b.lathe([[0.0, 0.15], [0.055, 0.15], [0.03, 0.18], [0.0, 0.19]], { m: 'porcelain', c });
  b.sphere(0.015, { y: 0.195, m: 'porcelain', c: '#5a8ad6' });
  b.tube([[0.08, 0.05, 0], [0.13, 0.08, 0], [0.15, 0.13, 0], [0.17, 0.15, 0]], 0.016, { m: 'porcelain', c, rseg: 10 });
  b.torus(0.05, 0.01, { x: -0.1, y: 0.09, arc: Math.PI * 1.2, rz: Math.PI / 2 + 0.6, m: 'porcelain', c });
  for (let i = 0; i < 4; i++) b.sphere(0.012, { x: Math.sin(i * 1.57) * 0.098, y: 0.08, z: Math.cos(i * 1.57) * 0.098, m: 'porcelain', c: '#5a8ad6' });
});
def('cookie_jar', { name: 'Cookie Jar', tags: T }, (b) => {
  b.lathe([[0.0, 0], [0.09, 0], [0.11, 0.05], [0.11, 0.18], [0.08, 0.22], [0.0, 0.22]], { m: 'ceramic', c: '#e9c98a', seg: 22 });
  b.lathe([[0.0, 0.22], [0.085, 0.22], [0.07, 0.25], [0.02, 0.27], [0.0, 0.27]], { m: 'ceramic', c: '#c8423a' });
  b.sphere(0.025, { y: 0.28, m: 'ceramic', c: '#c8423a' });
  b.cyl(0.111, 0.111, 0.08, { y: 0.11, m: 'ceramic', c: '#e9c98a', caps: 'none', tex: 'cookie_box', texWrap: 1 });
});
def('fridge', { name: 'Fridge', tags: ['house', 'diner', 'school'] }, (b) => {
  const c = '#a9d4c4';
  b.box(0.75, 1.75, 0.7, { y: 0.89, m: 'gloss', c, bevel: 0.05 });
  b.box(0.73, 0.012, 0.02, { y: 1.18, z: 0.35, m: 'plastic', c: '#7aa898' });
  for (const [y, h] of [[1.48, 0.3], [0.7, 0.45]]) b.box(0.035, h, 0.05, { x: -0.3, y, z: 0.38, m: 'chrome', bevel: 0.012 });
  b.box(0.73, 0.06, 0.66, { y: 0.03, m: 'chrome' });
  b.box(0.12, 0.12, 0.005, { x: 0.12, y: 1.4, z: 0.352, rz: 0.1, m: 'paper', c: '#fff', tex: 'kid_drawing' });
  b.box(0.08, 0.08, 0.005, { x: -0.1, y: 1.0, z: 0.352, rz: -0.12, m: 'paper', c: '#fff', tex: 'fridge_note' });
  b.box(0.1, 0.07, 0.005, { x: 0.18, y: 0.85, z: 0.352, rz: 0.05, m: 'paper', c: '#fff', tex: 'photo_family' });
  for (const [x, y, cc] of [[0.12, 1.47, '#e74c3c'], [-0.1, 1.05, '#3498db'], [0.18, 0.89, '#f1c40f']]) b.cyl(0.012, 0.012, 0.01, { x, y, z: 0.36, rx: Math.PI / 2, m: 'gloss', c: cc });
});
def('stove', { name: 'Stove', tags: ['house', 'diner'] }, (b) => {
  b.box(0.76, 0.88, 0.64, { y: 0.44, m: 'gloss', c: '#f0ede5', bevel: 0.02 });
  b.box(0.76, 0.02, 0.64, { y: 0.89, m: 'steel', c: '#2f3236' });
  for (const [x, z] of [[-0.2, -0.14], [0.2, -0.14], [-0.2, 0.14], [0.2, 0.14]]) { b.cyl(0.09, 0.09, 0.012, { x, y: 0.905, z, m: 'iron', c: '#1d1e21' }); b.torus(0.07, 0.006, { x, y: 0.915, z, rx: Math.PI / 2, m: 'iron', c: '#111' }); }
  b.box(0.76, 0.18, 0.06, { y: 0.97, z: -0.29, m: 'gloss', c: '#e5e1d7', bevel: 0.012 });
  for (let i = 0; i < 4; i++) b.cyl(0.025, 0.025, 0.03, { x: -0.25 + i * 0.165, y: 0.98, z: -0.25, rx: Math.PI / 2, m: 'chrome' });
  b.box(0.62, 0.45, 0.02, { y: 0.4, z: 0.32, m: 'gloss', c: '#e8e4da', bevel: 0.01 });
  b.box(0.4, 0.22, 0.008, { y: 0.44, z: 0.332, m: 'glass', c: '#334' });
  b.cyl(0.015, 0.015, 0.5, { y: 0.67, z: 0.36, rz: Math.PI / 2, m: 'chrome' });
  b.box(0.62, 0.1, 0.02, { y: 0.09, z: 0.32, m: 'gloss', c: '#d8d4ca' });
});
def('kitchen_table', { name: 'Kitchen Table', tags: ['house', 'diner'] }, (b) => {
  b.cyl(0.55, 0.55, 0.04, { y: 0.75, m: 'woodfine', c: '#b07a4a', seg: 36, bevel: 0.012 });
  b.cyl(0.56, 0.56, 0.12, { y: 0.69, m: 'fabric', c: '#e9e2d0', caps: 'none', seg: 36, tex: 'quilt', texWrap: 3 });
  b.cyl(0.05, 0.07, 0.68, { y: 0.36, m: 'woodfine', c: '#8a5a36' });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.box(0.38, 0.05, 0.06, { x: Math.sin(a) * 0.18, y: 0.04, z: Math.cos(a) * 0.18, ry: a + Math.PI / 2, m: 'woodfine', c: '#8a5a36', bevel: 0.015 }); }
});
def('toaster', { name: 'Toaster', tags: ['house', 'diner'] }, (b) => {
  b.box(0.28, 0.18, 0.16, { y: 0.09, m: 'chrome', bevel: 0.04 });
  for (const s of [-1, 1]) b.box(0.2, 0.01, 0.03, { y: 0.181, z: s * 0.035, m: 'matte', c: '#111' });
  b.box(0.1, 0.008, 0.09, { y: 0.21, z: 0.035, m: 'crust', c: '#c98a4a' });
  b.box(0.1, 0.008, 0.09, { y: 0.2, z: -0.035, m: 'crust', c: '#b8763a' });
  b.box(0.03, 0.06, 0.025, { x: 0.15, y: 0.12, m: 'plastic', c: '#222' });
  for (const s of [-1, 1]) b.box(0.04, 0.012, 0.03, { x: s * 0.1, y: 0.006, m: 'plastic', c: '#222' });
});
def('microwave', { name: 'Microwave', tags: ['house', 'office', 'diner'] }, (b) => {
  b.box(0.5, 0.3, 0.38, { y: 0.15, m: 'paint', c: '#e9e8e3', bevel: 0.015 });
  b.box(0.34, 0.24, 0.01, { x: -0.06, y: 0.15, z: 0.19, m: 'glass', c: '#222' });
  b.box(0.3, 0.2, 0.004, { x: -0.06, y: 0.15, z: 0.186, m: 'gloss', c: '#1a1a1a' });
  b.box(0.1, 0.26, 0.012, { x: 0.18, y: 0.15, z: 0.19, m: 'plastic', c: '#2d3035' });
  b.box(0.07, 0.03, 0.004, { x: 0.18, y: 0.24, z: 0.197, m: 'screen', c: '#5dff8b', tex: 'scr_register' });
  for (let i = 0; i < 9; i++) b.box(0.018, 0.012, 0.004, { x: 0.16 + (i % 3) * 0.022, y: 0.2 - Math.floor(i / 3) * 0.02, z: 0.197, m: 'plastic', c: '#ccc' });
});
def('kettle', { name: 'Kettle', tags: ['house', 'camp'] }, (b) => {
  b.lathe([[0.0, 0], [0.09, 0], [0.1, 0.02], [0.1, 0.12], [0.07, 0.17], [0.0, 0.18]], { m: 'chrome', seg: 24 });
  b.sphere(0.02, { y: 0.19, m: 'plastic', c: '#222' });
  b.tube([[-0.06, 0.18, 0], [-0.0, 0.25, 0], [0.06, 0.18, 0]], 0.012, { m: 'plastic', c: '#222' });
  b.cone(0.025, 0.1, { rt: 0.012, x: 0.12, y: 0.1, rz: -0.9, m: 'chrome' });
});
def('dresser', { name: 'Dresser', tags: ['house', 'manor'] }, (b) => {
  const c = '#8a5a36';
  b.box(1.1, 0.82, 0.48, { y: 0.47, m: 'woodfine', c, bevel: 0.012 });
  b.box(1.16, 0.04, 0.52, { y: 0.9, m: 'woodfine', c: '#7a4f30', bevel: 0.012 });
  for (let r2 = 0; r2 < 3; r2++) for (const s of [-1, 1]) { b.box(0.52, 0.24, 0.02, { x: s * 0.27, y: 0.2 + r2 * 0.265, z: 0.245, m: 'woodfine', c: '#9a6a43', bevel: 0.008 }); b.sphere(0.02, { x: s * 0.27, y: 0.2 + r2 * 0.265, z: 0.27, m: 'brass', c: PAL.brass }); }
  legs4(b, 1.06, 0.44, 0.07, 0.03, { c, inset: 0.04 });
  b.box(0.3, 0.2, 0.02, { x: 0.3, y: 1.02, z: -0.1, rx: -0.15, m: 'woodfine', c: '#c9a24a', bevel: 0.006 });
  b.box(0.26, 0.16, 0.004, { x: 0.3, y: 1.02, z: -0.088, rx: -0.15, m: 'paper', c: '#fff', tex: 'photo_family' });
});
def('bed', { name: 'Bed', tags: ['house', 'manor'] }, (b) => {
  const w = '#7a4f30';
  b.box(1.5, 0.3, 2.0, { y: 0.25, m: 'woodfine', c: w, bevel: 0.02 });
  b.box(1.42, 0.22, 1.92, { y: 0.48, m: 'fabric', c: '#f2efe8', bevel: 0.06 });
  b.box(1.5, 0.1, 1.5, { y: 0.58, z: 0.26, m: 'fabric', c: '#e9e2d0', tex: 'quilt', texFaces: 'top', bevel: 0.05 });
  b.box(1.52, 0.35, 0.04, { y: 0.4, z: 1.02, m: 'fabric', c: '#d8b45a', tex: 'quilt', bevel: 0.02 });
  for (const s of [-1, 1]) b.box(0.55, 0.14, 0.36, { x: s * 0.36, y: 0.64, z: -0.72, rx: -0.15, m: 'fabric', c: '#fafaf7', bevel: 0.07 });
  b.box(1.56, 1.1, 0.07, { y: 0.55, z: -1.0, m: 'woodfine', c: w, bevel: 0.02 });
  b.box(1.56, 0.65, 0.07, { y: 0.33, z: 1.0, m: 'woodfine', c: w, bevel: 0.02 });
  for (const s of [-1, 1]) for (const z of [-1, 1]) b.sphere(0.05, { x: s * 0.76, y: z < 0 ? 1.12 : 0.68, z: z * 1.0, m: 'woodfine', c: w });
});
def('nightstand', { name: 'Nightstand', tags: ['house', 'manor'] }, (b) => {
  const c = '#8a5a36';
  b.box(0.45, 0.5, 0.4, { y: 0.32, m: 'woodfine', c, bevel: 0.012 });
  legs4(b, 0.42, 0.36, 0.07, 0.022, { round: true, c, m: 'woodfine', inset: 0.03 });
  drawers(b, 0, 0.1, 0.2, 0.41, 0.42, 2, { m: 'woodfine', c: '#9a6a43', hm: 'brass', hc: PAL.brass });
  b.box(0.2, 0.06, 0.14, { x: 0.08, y: 0.6, m: 'paper', c: '#2b4f8e', tex: 'cookbook', texFaces: 'top' });
});
def('toilet', { name: 'Toilet', tags: ['house', 'school', 'office'] }, (b) => {
  const c = '#f6f5f1';
  b.lathe([[0.0, 0.0], [0.12, 0.0], [0.11, 0.12], [0.14, 0.3], [0.0, 0.3]], { z: 0.06, sz: 1.35, m: 'porcelain', c, seg: 24 });
  b.torus(0.15, 0.03, { y: 0.4, z: 0.08, rx: Math.PI / 2, sx: 0.85, sy: 1.15, m: 'gloss', c: '#fff' });
  b.box(0.36, 0.03, 0.44, { y: 0.44, z: 0.08, m: 'gloss', c: '#fbfbf9', bevel: 0.012, sx: 0.9 });
  b.box(0.42, 0.38, 0.18, { y: 0.58, z: -0.2, m: 'porcelain', c, bevel: 0.03 });
  b.box(0.44, 0.04, 0.2, { y: 0.79, z: -0.2, m: 'porcelain', c, bevel: 0.015 });
  b.box(0.06, 0.02, 0.03, { x: -0.15, y: 0.72, z: -0.1, m: 'chrome' });
  b.cyl(0.07, 0.07, 0.2, { y: 0.16, z: 0.0, m: 'porcelain', c });
});
def('bathtub', { name: 'Bathtub', tags: ['house', 'manor'] }, (b) => {
  const c = '#f6f5f1';
  b.box(1.6, 0.5, 0.75, { y: 0.35, m: 'porcelain', c, bevel: 0.1 });
  b.box(1.45, 0.06, 0.6, { y: 0.56, m: 'water', c: '#9fd3e8' });
  for (let i = 0; i < 6; i++) b.sphere(0.06 + (i % 3) * 0.02, { x: -0.3 + i * 0.12, y: 0.6, z: (i % 2) * 0.12 - 0.05, sy: 0.6, m: 'gloss', c: '#ffffff' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.sphere(0.06, { x: sx * 0.65, y: 0.06, z: sz * 0.28, sy: 1.4, m: 'gold', c: '#d8b25a' });
  b.tube([[-0.76, 0.6, 0], [-0.82, 0.78, 0], [-0.72, 0.86, 0]], 0.018, { m: 'chrome' });
});
def('rubber_duck', { name: 'Rubber Duck', tags: ['house', 'toys', 'pirate'] }, (b) => {
  b.sphere(0.07, { y: 0.06, sx: 1.25, sy: 0.8, m: 'gloss', c: '#ffd23f' });
  b.sphere(0.045, { y: 0.14, x: 0.04, m: 'gloss', c: '#ffd23f' });
  b.cone(0.02, 0.04, { x: 0.09, y: 0.135, rz: -Math.PI / 2, sy: 1, sz: 0.5, m: 'gloss', c: '#ff8a2a' });
  for (const s of [-1, 1]) b.sphere(0.008, { x: 0.07, y: 0.155, z: s * 0.025, m: 'gloss', c: '#111' });
  b.sphere(0.04, { x: -0.07, y: 0.09, sx: 0.6, sy: 1, rz: 0.6, m: 'gloss', c: '#ffd23f' });
});
def('piano', { name: 'Piano', tags: ['house', 'manor', 'school'] }, (b) => {
  const c = '#1a1a1d';
  b.box(1.45, 1.2, 0.58, { y: 0.62, z: -0.05, m: 'gloss', c, bevel: 0.02 });
  b.box(1.45, 0.06, 0.32, { y: 0.72, z: 0.32, m: 'gloss', c });
  for (let i = 0; i < 36; i++) b.box(0.036, 0.02, 0.15, { x: -0.65 + i * 0.0372, y: 0.76, z: 0.38, m: 'gloss', c: '#f6f3ea', bevel: 0.003 });
  for (let i = 0; i < 35; i++) { if ([2, 6, 9, 13, 16, 20, 23, 27, 30, 34].includes(i)) continue; b.box(0.02, 0.025, 0.09, { x: -0.632 + i * 0.0372, y: 0.78, z: 0.355, m: 'gloss', c: '#111' }); }
  for (const s of [-1, 1]) { b.box(0.06, 0.7, 0.06, { x: s * 0.68, y: 0.35, z: 0.42, m: 'gloss', c }); }
  b.box(0.5, 0.3, 0.02, { y: 1.0, z: 0.26, rx: -0.2, m: 'paper', c: '#f3ead2', tex: 'paper_doc' });
  b.cyl(0.05, 0.06, 0.12, { x: 0.5, y: 1.28, m: 'brass', c: PAL.brass });
  b.sphere(0.06, { x: 0.5, y: 1.36, m: 'glow', c: '#ffcf8a' });
});
def('vase_flowers', { name: 'Flower Vase', tags: ['house', 'manor', 'diner', 'museum'] }, (b, r) => {
  b.lathe([[0, 0], [0.06, 0], [0.09, 0.08], [0.07, 0.18], [0.04, 0.22], [0.05, 0.25], [0, 0.25]], { m: 'ceramic', c: '#3f6fb5', seg: 22 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, d = 0.06 + r() * 0.04, h = 0.42 + r() * 0.12;
    const tip = [Math.sin(a) * d, h, Math.cos(a) * d];
    b.tube([[0, 0.2, 0], [tip[0] * 0.5, h * 0.75, tip[2] * 0.5], tip], 0.004, { m: 'foliage', c: '#3f7a35' });
    const col = ['#f25f5c', '#ffe066', '#f7a1c4', '#ffffff', '#b38cf0'][i % 5];
    for (let p = 0; p < 5; p++) b.sphere(0.025, { x: tip[0] + Math.sin(p * 1.26) * 0.022, y: tip[1], z: tip[2] + Math.cos(p * 1.26) * 0.022, sy: 0.5, m: 'fabric', c: col });
    b.sphere(0.014, { x: tip[0], y: tip[1] + 0.01, z: tip[2], m: 'fabric', c: '#f4a300' });
  }
});
def('picture_frame', { name: 'Picture Frame', tags: ['house', 'office'] }, (b) => {
  b.box(0.18, 0.14, 0.015, { y: 0.075, rx: -0.2, m: 'woodfine', c: '#c9a24a', bevel: 0.004 });
  b.box(0.15, 0.11, 0.004, { y: 0.077, z: 0.008, rx: -0.2, m: 'paper', c: '#fff', tex: 'photo_family' });
  b.box(0.03, 0.12, 0.01, { y: 0.06, z: -0.05, rx: 0.4, m: 'woodfine', c: '#c9a24a' });
});
['paint_land_0', 'paint_land_1', 'paint_land_2', 'paint_sea', 'paint_abstract', 'paint_cat'].forEach((t, i) => def('painting_' + i, { name: 'Painting', tags: ['house', 'manor', 'museum', 'diner', 'office'], deco: true, wall: true }, (b) => {
  const w = t === 'paint_abstract' || t === 'paint_cat' ? 0.7 : 0.9, h = t === 'paint_abstract' || t === 'paint_cat' ? 0.7 : 0.68;
  b.box(w + 0.12, h + 0.12, 0.05, { y: h / 2, m: 'gold', c: '#b8923a', bevel: 0.02 });
  b.box(w, h, 0.004, { y: h / 2, z: 0.026, m: 'matte', c: '#fff', tex: t, bevel: 0.001 });
}));
['paint_portrait', 'paint_flowers'].forEach((t, i) => def('portrait_' + i, { name: 'Portrait', tags: ['house', 'manor', 'museum'], deco: true, wall: true }, (b) => {
  b.box(0.62, 0.8, 0.05, { y: 0.4, m: 'gold', c: '#a88232', bevel: 0.025 });
  b.box(0.5, 0.68, 0.004, { y: 0.4, z: 0.026, m: 'matte', c: '#fff', tex: t, bevel: 0.001 });
}));
def('rug_persian', { name: 'Rug', tags: ['house', 'manor', 'museum'], deco: true }, (b) => { b.box(2.4, 0.012, 1.5, { y: 0.006, m: 'carpet', c: '#ffffff', tex: 'rug_persian', texFaces: 'top', bevel: 0.004 }); });
def('rug_round', { name: 'Round Rug', tags: ['house', 'toys'], deco: true }, (b) => { b.cyl(1.0, 1.0, 0.012, { y: 0.006, m: 'carpet', c: '#ffffff', tex: 'rug_round', texFaces: 'top', bevel: 0.004, seg: 40 }); });
def('rug_stripe', { name: 'Striped Rug', tags: ['house', 'camp', 'diner'], deco: true }, (b) => { b.box(1.6, 0.012, 1.0, { y: 0.006, m: 'carpet', c: '#ffffff', tex: 'rug_stripe', texFaces: 'top', bevel: 0.004 }); });
def('laundry_basket', { name: 'Laundry Basket', tags: T }, (b) => {
  b.lathe([[0.18, 0], [0.2, 0.01], [0.24, 0.4], [0.25, 0.41], [0.23, 0.41], [0.19, 0.02]], { m: 'plastic', c: '#5a9ad6', seg: 28 });
  b.cyl(0.18, 0.18, 0.01, { y: 0.005, m: 'plastic', c: '#5a9ad6' });
  for (let i = 0; i < 5; i++) b.blob(0.12, { x: Math.sin(i * 1.3) * 0.08, y: 0.36 + (i % 2) * 0.04, z: Math.cos(i * 1.3) * 0.08, sy: 0.6, m: 'fabric', c: ['#e74c3c', '#ecf0f1', '#3d5a80', '#f2cc8f', '#81b29a'][i], jitter: 0.25 });
});
def('washing_machine', { name: 'Washing Machine', tags: ['house'] }, (b) => {
  b.box(0.6, 0.85, 0.6, { y: 0.425, m: 'gloss', c: '#f3f2ee', bevel: 0.02 });
  b.torus(0.17, 0.03, { y: 0.4, z: 0.3, m: 'chrome' });
  b.cyl(0.16, 0.16, 0.01, { y: 0.4, z: 0.3, rx: Math.PI / 2, m: 'glass', c: '#9ab' });
  b.sphere(0.12, { y: 0.38, z: 0.22, sz: 0.4, m: 'fabric', c: '#6a8fc2' });
  b.box(0.58, 0.1, 0.02, { y: 0.76, z: 0.3, m: 'plastic', c: '#e4e3de' });
  b.cyl(0.035, 0.035, 0.025, { x: 0.18, y: 0.76, z: 0.32, rx: Math.PI / 2, m: 'chrome' });
  b.box(0.12, 0.04, 0.004, { x: -0.12, y: 0.76, z: 0.312, m: 'screen', c: '#5dff8b', tex: 'scr_register' });
});
def('radio_old', { name: 'Old Radio', tags: ['house', 'camp', 'manor'] }, (b) => {
  b.box(0.42, 0.26, 0.18, { y: 0.13, m: 'woodfine', c: '#7a4f30', bevel: 0.04 });
  b.box(0.36, 0.08, 0.004, { y: 0.07, z: 0.091, m: 'paper', c: '#fff', tex: 'radio_dial' });
  b.box(0.36, 0.11, 0.004, { y: 0.18, z: 0.091, m: 'fabric', c: '#c9b48a' });
  for (const s of [-1, 1]) b.cyl(0.025, 0.025, 0.03, { x: s * 0.14, y: 0.07, z: 0.1, rx: Math.PI / 2, m: 'plastic', c: '#3a2414' });
  b.cyl(0.003, 0.003, 0.3, { x: 0.15, y: 0.4, z: -0.05, rz: -0.4, m: 'chrome' });
});
def('pet_bowl', { name: 'Pet Bowl', tags: T }, (b) => {
  b.lathe([[0, 0], [0.09, 0], [0.1, 0.06], [0.08, 0.06], [0.07, 0.02], [0, 0.02]], { m: 'gloss', c: '#d6453d', seg: 22 });
  for (let i = 0; i < 10; i++) b.sphere(0.014, { x: Math.sin(i * 2.4) * 0.04 * (i % 3) / 2, y: 0.035, z: Math.cos(i * 2.4) * 0.04 * (i % 3) / 2, m: 'food', c: '#8a5a32' });
});
def('slippers', { name: 'Slippers', tags: T }, (b) => {
  for (const s of [-1, 1]) {
    b.capsule(0.045, 0.16, { x: s * 0.06, y: 0.03, rx: Math.PI / 2, sy: 1, sx: 1, sz: 0.5, m: 'fabric', l: 'carpet', c: '#e88aa0' });
    b.sphere(0.05, { x: s * 0.06, y: 0.05, z: 0.07, sy: 0.55, m: 'fabric', l: 'carpet', c: '#f3b0c0' });
    for (const k of [-1, 1]) b.sphere(0.015, { x: s * 0.06 + k * 0.02, y: 0.08, z: 0.1, m: 'fabric', c: '#fff' });
  }
});
def('sink_cabinet', { name: 'Kitchen Sink', tags: ['house', 'diner'] }, (b) => {
  b.box(1.0, 0.86, 0.6, { y: 0.43, m: 'woodpaint', c: '#e9e2d0', bevel: 0.012 });
  b.box(1.04, 0.04, 0.64, { y: 0.88, m: 'stone', l: 'terrazzo', c: '#cfc9bd', r: 0.25, bevel: 0.01 });
  b.box(0.5, 0.02, 0.38, { y: 0.9, m: 'chrome' });
  b.box(0.46, 0.012, 0.34, { y: 0.903, m: 'steel', c: '#7a8088' });
  b.tube([[0, 0.9, -0.24], [0, 1.15, -0.22], [0, 1.18, -0.12], [0, 1.08, -0.05]], 0.015, { m: 'chrome' });
  for (const s of [-1, 1]) { b.box(0.46, 0.66, 0.02, { x: s * 0.245, y: 0.42, z: 0.3, m: 'woodpaint', c: '#f2ede2', bevel: 0.008 }); b.box(0.02, 0.1, 0.02, { x: s * 0.04, y: 0.6, z: 0.32, m: 'brass', c: PAL.brass }); }
  b.lathe([[0, 0], [0.03, 0], [0.032, 0.18], [0.015, 0.22], [0.0, 0.22]], { x: 0.35, y: 0.9, z: -0.18, m: 'plastic', c: '#5ac8a0' });
});
def('wardrobe', { name: 'Wardrobe', tags: ['house', 'manor'] }, (b) => {
  const c = '#6a432b';
  b.box(1.1, 1.95, 0.58, { y: 1.0, m: 'woodfine', c, bevel: 0.015 });
  b.box(1.16, 0.08, 0.62, { y: 2.0, m: 'woodfine', c: '#5a3620', bevel: 0.02 });
  for (const s of [-1, 1]) { b.box(0.52, 1.6, 0.02, { x: s * 0.27, y: 1.05, z: 0.29, m: 'woodfine', c: '#7a4f30', bevel: 0.01 }); b.box(0.4, 1.4, 0.01, { x: s * 0.27, y: 1.05, z: 0.3, m: 'woodfine', c: '#6a432b', bevel: 0.006 }); b.sphere(0.022, { x: s * 0.05, y: 1.05, z: 0.32, m: 'brass', c: PAL.brass }); }
  b.box(1.08, 0.18, 0.02, { y: 0.15, z: 0.29, m: 'woodfine', c: '#7a4f30' });
  legs4(b, 1.06, 0.54, 0.06, 0.04, { c: '#4a2e1a', inset: 0.05 });
});
