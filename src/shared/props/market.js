import { def, PAL } from './registry.js';
const T = ['market'];

['cereal_a', 'cereal_b', 'cereal_c', 'cereal_d', 'cereal_e'].forEach((t, i) => def('cereal_box_' + i, { name: 'Cereal Box', tags: ['market', 'house', 'diner'] }, (b) => {
  b.box(0.2, 0.29, 0.07, { y: 0.145, m: 'cardboard', c: '#f3ead6', tex: t, texFaces: 'fb', bevel: 0.003, str: 0.15 });
}));
['soup_a', 'soup_b', 'soup_c', 'beans_can'].forEach((t, i) => def('soup_can_' + i, { name: 'Soup Can', tags: ['market', 'house', 'camp'] }, (b) => {
  b.cyl(0.04, 0.04, 0.11, { y: 0.055, m: 'metal', c: '#c9ccd1', bevel: 0.004, seg: 20 });
  b.cyl(0.0405, 0.0405, 0.085, { y: 0.055, m: 'paper', c: '#fff', caps: 'none', tex: t, texWrap: 1, seg: 20 });
  for (const y of [0.004, 0.106]) b.torus(0.039, 0.003, { y, rx: Math.PI / 2, m: 'metal', c: '#b8bcc2' });
}));
['soda_red', 'soda_blue', 'soda_green', 'soda_orange'].forEach((t, i) => def('soda_can_' + i, { name: 'Soda Can', tags: ['market', 'diner', 'office', 'school'] }, (b) => {
  b.lathe([[0.0, 0], [0.025, 0], [0.033, 0.01], [0.033, 0.105], [0.027, 0.12], [0.0, 0.12]], { m: 'metal', c: '#c9ccd1', seg: 20 });
  b.cyl(0.0332, 0.0332, 0.095, { y: 0.058, m: 'gloss', c: '#fff', caps: 'none', tex: t, texWrap: 1, seg: 20, mt: 0.4 });
  b.box(0.014, 0.002, 0.022, { y: 0.121, z: 0.008, m: 'chrome' });
}));
def('soda_sixpack', { name: 'Soda Six-Pack', tags: T }, (b) => {
  for (let i = 0; i < 6; i++) {
    const x = (i % 3 - 1) * 0.068, z = (Math.floor(i / 3) - 0.5) * 0.068;
    b.cyl(0.0332, 0.0332, 0.12, { x, y: 0.06, z, m: 'gloss', c: '#fff', tex: 'soda_red', texWrap: 1, seg: 18, mt: 0.4 });
  }
  b.box(0.21, 0.03, 0.14, { y: 0.11, m: 'plastic', c: '#eee', glass: true });
});
def('ketchup_bottle', { name: 'Ketchup', tags: ['market', 'diner'] }, (b) => {
  b.lathe([[0, 0], [0.04, 0], [0.045, 0.02], [0.045, 0.13], [0.03, 0.17], [0.018, 0.18], [0, 0.18]], { m: 'gloss', c: '#b81d1d', seg: 20 });
  b.cyl(0.0455, 0.0455, 0.07, { y: 0.07, m: 'paper', c: '#fff', caps: 'none', tex: 'ketchup', texWrap: 1 });
  b.cyl(0.022, 0.022, 0.03, { y: 0.195, m: 'plastic', c: '#f4f4f0' });
  b.cone(0.01, 0.02, { y: 0.22, m: 'plastic', c: '#f4f4f0' });
});
def('mustard_bottle', { name: 'Mustard', tags: ['market', 'diner'] }, (b) => {
  b.lathe([[0, 0], [0.038, 0], [0.042, 0.02], [0.042, 0.14], [0.02, 0.18], [0, 0.18]], { m: 'gloss', c: '#e3b512', seg: 20 });
  b.cyl(0.0425, 0.0425, 0.07, { y: 0.075, m: 'paper', c: '#fff', caps: 'none', tex: 'mustard', texWrap: 1 });
  b.cone(0.012, 0.05, { y: 0.2, m: 'plastic', c: '#c99a10' });
});
def('milk_carton', { name: 'Milk Carton', tags: ['market', 'school', 'diner', 'house'] }, (b) => {
  b.box(0.09, 0.19, 0.09, { y: 0.095, m: 'paper', c: '#fbfbf7', tex: 'milk_carton', texFaces: 'sides', bevel: 0.003 });
  b.extrude([[-0.045, 0], [0.045, 0], [0, 0.05]], 0.09, { y: 0.19, m: 'paper', c: '#fbfbf7', bevel: 0.002 });
  b.box(0.09, 0.02, 0.006, { y: 0.26, m: 'paper', c: '#fbfbf7' });
  b.cyl(0.014, 0.014, 0.015, { x: 0.02, y: 0.225, z: 0.025, rx: 0.8, m: 'plastic', c: '#2f7fd1' });
});
def('chips_bag', { name: 'Chips Bag', tags: ['market', 'school', 'diner'] }, (b) => {
  b.box(0.18, 0.26, 0.08, { y: 0.14, m: 'gloss', c: '#e23b2e', tex: 'chips', texFaces: 'fb', bevel: 0.035 });
  b.box(0.185, 0.02, 0.02, { y: 0.27, m: 'gloss', c: '#c22d22', bevel: 0.004 });
  b.box(0.185, 0.02, 0.02, { y: 0.01, m: 'gloss', c: '#c22d22', bevel: 0.004 });
});
def('cookie_pack', { name: 'Cookies', tags: ['market', 'house'] }, (b) => { b.box(0.24, 0.07, 0.1, { y: 0.035, m: 'cardboard', c: '#2f5ca8', tex: 'cookie_box', texFaces: 'fb', bevel: 0.006, str: 0.1 }); });
def('detergent', { name: 'Detergent', tags: ['market', 'house'] }, (b) => {
  b.box(0.2, 0.28, 0.12, { y: 0.14, m: 'gloss', c: '#ff7a1a', tex: 'detergent', bevel: 0.03 });
  b.box(0.06, 0.08, 0.1, { x: -0.05, y: 0.3, m: 'gloss', c: '#ff7a1a', bevel: 0.02 });
  b.cyl(0.03, 0.03, 0.04, { x: 0.05, y: 0.3, m: 'plastic', c: '#2b8ce0' });
});
def('watermelon', { name: 'Watermelon', tags: ['market', 'camp', 'pirate'] }, (b) => {
  b.sphere(0.18, { y: 0.15, sx: 1.25, sy: 0.85, sz: 0.85, m: 'gloss', l: 'stripes', str: 0.55, c: '#3f8a3a', uvs: 0.12, seg: 22 });
  b.cyl(0.01, 0.006, 0.03, { x: 0.22, y: 0.16, rz: Math.PI / 2, m: 'bark', c: '#6b4b2f' });
});
def('banana_bunch', { name: 'Bananas', tags: ['market', 'diner', 'pirate'] }, (b) => {
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.22;
    b.tube([[0, 0.05, 0], [Math.sin(a) * 0.08, 0.035, 0.08], [Math.sin(a) * 0.13, 0.04, 0.17], [Math.sin(a) * 0.14, 0.07, 0.22]], 0.02, { m: 'plastic', r: 0.6, c: '#f2cf3c', rseg: 6 });
  }
  b.cyl(0.02, 0.02, 0.06, { y: 0.06, z: -0.02, rx: 0.5, m: 'bark', c: '#5a4a2a' });
});
def('apple_crate', { name: 'Produce Crate', tags: ['market', 'camp'] }, (b, r) => {
  const c = '#c9a274';
  for (const s of [-1, 1]) { b.box(0.56, 0.2, 0.02, { y: 0.1, z: s * 0.19, m: 'wood', c }); b.box(0.02, 0.24, 0.4, { x: s * 0.29, y: 0.12, m: 'wood', c }); }
  b.box(0.56, 0.02, 0.38, { y: 0.01, m: 'wood', c });
  const col = r() > 0.5 ? '#c8322b' : '#f08a24';
  for (let i = 0; i < 18; i++) b.sphere(0.045, { x: -0.21 + (i % 6) * 0.085, y: 0.19 + (Math.floor(i / 6) === 1 ? 0.02 : 0), z: -0.12 + Math.floor(i / 6) * 0.12, m: 'gloss', r: 0.35, c: col, vary: 0.15, seg: 12 });
});
def('pineapple', { name: 'Pineapple', tags: ['market', 'pirate', 'diner'] }, (b) => {
  b.sphere(0.09, { y: 0.11, sy: 1.35, m: 'food', l: 'diamond', str: 0.7, c: '#c9922a', uvs: 0.06, seg: 16 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.box(0.025, 0.16 + (i % 3) * 0.04, 0.006, { x: Math.sin(a) * 0.02, y: 0.3, z: Math.cos(a) * 0.02, ry: a, rx: 0.35 + (i % 2) * 0.2, rot: 'YXZ', m: 'foliage', c: '#4f8a3a' }); }
});
def('bread_loaf', { name: 'Bread Loaf', tags: ['market', 'diner', 'house'] }, (b) => {
  b.box(0.26, 0.1, 0.13, { y: 0.05, m: 'crust', c: '#c98a4a', bevel: 0.04 });
  b.sphere(0.13, { y: 0.09, sx: 1, sy: 0.38, sz: 0.5, m: 'crust', c: '#b8763a' });
  for (let i = 0; i < 3; i++) b.box(0.015, 0.01, 0.1, { x: -0.07 + i * 0.07, y: 0.135, rz: 0, ry: 0.5, m: 'food', c: '#e8c48a' });
});
def('cheese_wheel', { name: 'Cheese Wheel', tags: ['market', 'pirate', 'diner'] }, (b) => {
  b.cyl(0.2, 0.2, 0.12, { y: 0.06, m: 'wax', c: '#f2c14e', bevel: 0.02, seg: 28, arc: Math.PI * 1.7 });
  for (let i = 0; i < 4; i++) b.sphere(0.015, { x: Math.sin(i * 1.5) * 0.1, y: 0.121, z: Math.cos(i * 1.5) * 0.1, sy: 0.3, m: 'food', c: '#d9a63a' });
});
def('egg_carton', { name: 'Egg Carton', tags: ['market', 'house'] }, (b) => {
  b.box(0.3, 0.06, 0.11, { y: 0.03, m: 'cardboard', c: '#d8cdbb', bevel: 0.01 });
  b.box(0.3, 0.04, 0.11, { y: 0.075, m: 'cardboard', c: '#d8cdbb', tex: 'egg_carton', texFaces: 'top', bevel: 0.012 });
});
def('flour_bag', { name: 'Flour Bag', tags: ['market', 'house', 'diner'] }, (b) => {
  b.box(0.22, 0.32, 0.12, { y: 0.16, m: 'paper', c: '#efe7d6', tex: 'flour_bag', texFaces: 'fb', bevel: 0.03 });
  b.box(0.22, 0.04, 0.06, { y: 0.33, m: 'paper', c: '#e4dccb', bevel: 0.01 });
});
def('toilet_paper_pack', { name: 'Toilet Paper', tags: ['market', 'house', 'school'] }, (b) => {
  for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 0.115, z = (Math.floor(i / 3) - 0.5) * 0.115; b.cyl(0.055, 0.055, 0.11, { x, y: 0.055, z, m: 'paper', c: '#fbfbf9', bevel: 0.01 }); b.cyl(0.02, 0.02, 0.112, { x, y: 0.055, z, m: 'cardboard', c: '#b98f5c', caps: 'top' }); }
  for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 0.115, z = (Math.floor(i / 3) - 0.5) * 0.115; b.cyl(0.055, 0.055, 0.11, { x, y: 0.165, z, m: 'paper', c: '#fbfbf9', bevel: 0.01 }); }
  b.box(0.36, 0.23, 0.24, { y: 0.115, m: 'plastic', c: '#cfe4ff', glass: true });
});
def('shopping_cart', { name: 'Shopping Cart', tags: T }, (b) => {
  const m = 'chrome';
  // basket wire frame
  const w = 0.5, d = 0.85, y0 = 0.42, h = 0.42;
  for (let i = 0; i <= 8; i++) { const z = -d / 2 + (i / 8) * d; b.box(0.006, h, 0.006, { x: -w / 2, y: y0 + h / 2, z, m }); b.box(0.006, h, 0.006, { x: w / 2, y: y0 + h / 2, z, m }); b.box(w, 0.006, 0.006, { y: y0, z, m }); }
  for (let i = 0; i <= 5; i++) { const x = -w / 2 + (i / 5) * w; b.box(0.006, h, 0.006, { x, y: y0 + h / 2, z: d / 2, m }); b.box(0.006, h * 0.85, 0.006, { x, y: y0 + h * 0.85 / 2, z: -d / 2, m }); b.box(0.006, 0.006, d, { x, y: y0, m }); }
  for (const yy of [y0 + h, y0 + h * 0.5]) { b.box(0.012, 0.012, d, { x: -w / 2, y: yy, m }); b.box(0.012, 0.012, d, { x: w / 2, y: yy, m }); b.box(w, 0.012, 0.012, { y: yy, z: d / 2, m }); }
  // handle
  b.cyl(0.018, 0.018, w + 0.06, { y: y0 + h + 0.12, z: -d / 2 - 0.12, rz: Math.PI / 2, m: 'plastic', c: '#d6453d' });
  for (const s of [-1, 1]) b.box(0.014, 0.2, 0.014, { x: s * w / 2, y: y0 + h + 0.05, z: -d / 2 - 0.06, rx: 0.6, m });
  // chassis + wheels
  for (const s of [-1, 1]) { b.box(0.02, 0.02, d, { x: s * 0.2, y: 0.12, m: 'steel', c: '#9aa0a6' }); b.box(0.02, 0.32, 0.02, { x: s * 0.2, y: 0.27, z: -d / 2 + 0.05, m: 'steel', c: '#9aa0a6' }); b.box(0.02, 0.32, 0.02, { x: s * 0.2, y: 0.27, z: d / 2 - 0.05, rx: 0.3, m: 'steel', c: '#9aa0a6' }); }
  for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) { b.cyl(0.05, 0.05, 0.03, { x: s * 0.2, y: 0.05, z, rz: Math.PI / 2, m: 'rubber', c: '#202022' }); b.box(0.03, 0.06, 0.03, { x: s * 0.2, y: 0.09, z, m: 'steel', c: '#777' }); }
  for (let i = 0; i < 5; i++) b.box(0.006, 0.006, d * 0.8, { x: -0.16 + i * 0.08, y: 0.12, m });
  b.box(0.36, 0.1, 0.004, { y: y0 + 0.3, z: -d / 2 - 0.004, m: 'plastic', c: '#d6453d' });
});
def('shopping_basket', { name: 'Shopping Basket', tags: T }, (b) => {
  const c = '#d6453d';
  b.box(0.42, 0.02, 0.28, { y: 0.01, m: 'plastic', c });
  for (const s of [-1, 1]) { b.box(0.42, 0.22, 0.012, { y: 0.11, z: s * 0.14, m: 'plastic', l: 'perf', str: 0.6, c, uvs: 0.3 }); b.box(0.012, 0.22, 0.28, { x: s * 0.21, y: 0.11, m: 'plastic', l: 'perf', str: 0.6, c, uvs: 0.3 }); }
  for (const s of [-1, 1]) b.torus(0.12, 0.01, { x: s * 0.1, y: 0.22, arc: Math.PI, ry: Math.PI / 2, m: 'plastic', c: '#222' });
  b.box(0.2, 0.08, 0.06, { x: -0.06, y: 0.06, m: 'cardboard', c: '#f2c230', tex: 'cereal_a' });
  b.cyl(0.035, 0.035, 0.12, { x: 0.12, y: 0.07, m: 'gloss', c: '#d62a2a', tex: 'soda_red', texWrap: 1 });
});
def('cash_register', { name: 'Cash Register', tags: ['market', 'diner'] }, (b) => {
  b.box(0.4, 0.1, 0.42, { y: 0.05, m: 'plastic', c: '#2d3035', bevel: 0.012 });
  b.box(0.36, 0.1, 0.22, { y: 0.15, z: 0.06, rx: -0.3, m: 'plastic', c: '#3a3e44', bevel: 0.015 });
  for (let i = 0; i < 16; i++) b.box(0.035, 0.012, 0.035, { x: -0.1 + (i % 4) * 0.045, y: 0.2 - Math.floor(i / 4) * 0.012, z: 0.02 + Math.floor(i / 4) * 0.04, rx: -0.3, m: 'plastic', c: i % 4 === 3 ? '#e2b33a' : '#ddd' });
  b.box(0.06, 0.03, 0.12, { x: 0.13, y: 0.2, z: 0.04, rx: -0.3, m: 'plastic', c: '#c0392b' });
  b.box(0.2, 0.12, 0.04, { y: 0.32, z: -0.12, rx: 0.2, m: 'plastic', c: '#2d3035', bevel: 0.01 });
  b.box(0.17, 0.06, 0.004, { y: 0.33, z: -0.098, rx: 0.2, m: 'screen', c: '#5dff8b', tex: 'scr_register' });
  b.box(0.04, 0.16, 0.04, { y: 0.2, z: -0.15, m: 'plastic', c: '#2d3035' });
});
def('wet_floor_sign', { name: 'Wet Floor Sign', tags: ['market', 'school', 'office', 'diner', 'museum'] }, (b) => {
  for (const s of [-1, 1]) b.box(0.3, 0.62, 0.012, { y: 0.31, z: s * 0.11, rx: s * 0.19, m: 'plastic', c: '#f6c90e', tex: 'sign_wet', texFaces: s > 0 ? 'front' : 'fb', bevel: 0.006 });
  b.box(0.06, 0.04, 0.05, { y: 0.63, m: 'plastic', c: '#e0b40a' });
});
def('freezer_chest', { name: 'Ice Cream Freezer', tags: ['market', 'diner'] }, (b) => {
  b.box(1.3, 0.8, 0.7, { y: 0.4, m: 'gloss', c: '#f0f0ec', bevel: 0.03 });
  b.box(1.26, 0.03, 0.66, { y: 0.82, m: 'glass', c: '#bfe6ff' });
  for (let i = 0; i < 8; i++) b.box(0.14, 0.1, 0.2, { x: -0.5 + i * 0.14, y: 0.75, z: (i % 2) * 0.2 - 0.1, m: 'cardboard', c: ['#ff9fc4', '#9fe0ff', '#ffe08a', '#c9f59f'][i % 4], bevel: 0.01 });
  b.box(1.3, 0.12, 0.02, { y: 0.6, z: 0.36, m: 'paint', c: '#2f7fd1' });
});
def('pumpkin', { name: 'Pumpkin', tags: ['market', 'manor', 'camp'] }, (b) => {
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.sphere(0.13, { x: Math.sin(a) * 0.07, y: 0.15, z: Math.cos(a) * 0.07, sx: 0.65, sy: 0.9, ry: a, m: 'wax', r: 0.5, c: '#e07a1f', seg: 14 }); }
  b.cyl(0.02, 0.028, 0.08, { y: 0.3, rz: 0.2, m: 'bark', c: '#5a6a2a' });
  b.sphere(0.05, { x: 0.05, y: 0.3, sy: 0.2, sz: 0.6, m: 'foliage', c: '#4f8a3a' });
});
def('produce_stand', { name: 'Veggie Stand', tags: ['market'] }, (b, r) => {
  const c = '#9a6a43';
  b.box(1.4, 0.06, 0.8, { y: 0.7, rx: 0.2, m: 'wood', c, bevel: 0.01 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.06, 0.7 + sz * 0.08, 0.06, { x: sx * 0.66, y: 0.35 + sz * 0.04, z: sz * 0.36, m: 'wood', c });
  const cols = ['#d43c2c', '#3f8a3a', '#f08a24', '#7a3f8a'];
  for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) b.sphere(0.05, { x: -0.55 + k * 0.36 + (i % 3) * 0.1, y: 0.79 - Math.floor(i / 3) * 0.04 + 0.08 * (Math.floor(i / 3) * 0.2), z: -0.25 + Math.floor(i / 3) * 0.16, m: 'gloss', r: 0.4, c: cols[k], vary: 0.15, seg: 10 });
  b.box(0.3, 0.14, 0.01, { y: 0.98, z: 0.42, m: 'paper', c: '#fff', tex: 'sign_sale' });
  b.cyl(0.01, 0.01, 0.3, { y: 0.84, z: 0.42, m: 'wood', c });
});
def('balloon_bunch', { name: 'Balloons', tags: ['market', 'toys', 'diner'] }, (b) => {
  b.box(0.12, 0.1, 0.12, { y: 0.05, m: 'gloss', c: '#c0392b', bevel: 0.02 });
  const cols = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6'];
  for (let i = 0; i < 5; i++) {
    const a = i * 1.25, top = [Math.sin(a) * 0.18, 1.3 + (i % 2) * 0.15, Math.cos(a) * 0.18];
    b.tube([[0, 0.1, 0], [top[0] * 0.4, 0.7, top[2] * 0.4], [top[0], top[1] - 0.17, top[2]]], 0.002, { m: 'plastic', c: '#eee' });
    b.sphere(0.15, { x: top[0], y: top[1], z: top[2], sy: 1.2, m: 'gloss', c: cols[i], seg: 16 });
    b.cone(0.02, 0.03, { x: top[0], y: top[1] - 0.18, z: top[2], rx: Math.PI, m: 'gloss', c: cols[i] });
  }
});

// ---------------------------------------------------------------- shelf stock rows (decor, not disguisable)
// 1m long rows of merchandise built from the real product models, used to fill store shelves cheaply.
import { PROPS as ALL } from './registry.js';
const STOCK = {
  cereal: [['cereal_box_0', 'cereal_box_1', 'cereal_box_2', 'cereal_box_3', 'cereal_box_4'], 5],
  soup: [['soup_can_0', 'soup_can_1', 'soup_can_2', 'soup_can_3'], 9],
  soda: [['soda_can_0', 'soda_can_1', 'soda_can_2', 'soda_can_3'], 12],
  sauce: [['ketchup_bottle', 'mustard_bottle'], 10],
  chips: [['chips_bag'], 5],
  milk: [['milk_carton'], 9],
  detergent: [['detergent'], 5],
  tp: [['toilet_paper_pack'], 2],
  cookies: [['cookie_pack', 'egg_carton'], 4],
  flour: [['flour_bag', 'bread_loaf'], 5],
};
for (const [name, [items, n]] of Object.entries(STOCK)) {
  def('stock_' + name, { name: 'Shelf Stock', tags: ['market_stock'], deco: true, solid: false, push: false }, (b, r) => {
    b.segK = 0.35;
    for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) {
      if (r() < 0.08) continue;
      const t = items[Math.floor(r() * items.length)];
      b.at({ x: -0.5 + (i + 0.5) / n, z: 0.08 - row * 0.17, ry: (r() - 0.5) * 0.12 }, () => ALL[t].build(b, r));
    }
  });
}
