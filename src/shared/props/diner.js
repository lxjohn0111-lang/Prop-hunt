import { def, PAL } from './registry.js';
const T = ['diner'];

def('diner_booth', { name: 'Booth Seat', tags: T, solid: true }, (b) => {
  const red = '#c9302c', cream = '#f1e6cf';
  b.box(1.3, 0.42, 0.6, { y: 0.21, m: 'paint', c: '#d8d2c2', bevel: 0.02 });
  b.box(1.3, 0.12, 0.58, { y: 0.48, m: 'leather', c: red, bevel: 0.05 });
  b.box(1.3, 0.7, 0.18, { y: 0.8, z: -0.24, m: 'leather', c: red, bevel: 0.06 });
  for (let i = 0; i < 4; i++) b.box(0.012, 0.62, 0.02, { x: -0.48 + i * 0.32, y: 0.82, z: -0.145, m: 'leather', c: '#a8221f' });
  b.box(1.32, 0.05, 0.22, { y: 1.17, z: -0.24, m: 'chrome' });
  b.box(1.32, 0.05, 0.62, { y: 0.41, m: 'chrome' });
  b.box(1.3, 0.06, 0.04, { y: 0.21, z: 0.3, m: 'paint', c: cream });
});
def('diner_table', { name: 'Diner Table', tags: T }, (b) => {
  b.box(1.1, 0.04, 0.7, { y: 0.75, m: 'plastic', l: 'terrazzo', str: 0.4, c: '#e9d8c4', bevel: 0.01 });
  b.box(1.12, 0.03, 0.72, { y: 0.725, m: 'chrome' });
  b.cyl(0.04, 0.04, 0.7, { y: 0.37, m: 'chrome' });
  b.cyl(0.25, 0.28, 0.03, { y: 0.015, m: 'chrome' });
  b.box(0.12, 0.08, 0.06, { x: 0.35, y: 0.81, z: -0.2, m: 'chrome', bevel: 0.01 });
  b.box(0.1, 0.07, 0.004, { x: 0.35, y: 0.81, z: -0.168, m: 'paper', c: '#fff', tex: 'napkin_lbl' });
});
def('jukebox', { name: 'Jukebox', tags: ['diner', 'house'], solid: true }, (b) => {
  b.box(0.8, 1.1, 0.5, { y: 0.55, m: 'woodfine', c: '#5a2e1a', bevel: 0.03 });
  b.at({ y: 1.1, rx: Math.PI / 2 }, () => b.cyl(0.4, 0.4, 0.5, { ry: Math.PI / 2, arc: Math.PI, m: 'woodfine', c: '#5a2e1a', seg: 24 }));
  b.box(0.7, 1.0, 0.01, { y: 0.6, z: 0.255, m: 'screen', c: '#fff', e: 0.5, tex: 'jukebox_front' });
  b.torus(0.34, 0.03, { y: 1.1, z: 0.23, arc: Math.PI, m: 'glow', c: '#ff4fa0' });
  b.torus(0.29, 0.02, { y: 1.1, z: 0.24, arc: Math.PI, m: 'glow', c: '#ffd23f' });
  for (const s of [-1, 1]) b.box(0.05, 0.95, 0.04, { x: s * 0.37, y: 0.58, z: 0.25, m: 'glow', c: '#3fd2ff' });
  b.box(0.82, 0.08, 0.52, { y: 0.04, m: 'chrome' });
});
def('burger', { name: 'Burger', tags: ['diner', 'camp'] }, (b) => {
  b.cyl(0.08, 0.075, 0.03, { y: 0.015, m: 'crust', c: '#d9984a', bevel: 0.012 });
  b.cyl(0.083, 0.083, 0.025, { y: 0.042, m: 'food', c: '#5a3018', bevel: 0.01 });
  b.cyl(0.088, 0.088, 0.006, { y: 0.057, m: 'wax', c: '#f6c33a', seg: 4, ry: 0.5 });
  b.cyl(0.09, 0.09, 0.008, { y: 0.064, m: 'foliage', c: '#5fae3a', bevel: 0.003 });
  b.cyl(0.07, 0.07, 0.01, { y: 0.073, m: 'gloss', c: '#d83a2a' });
  b.sphere(0.085, { y: 0.075, sy: 0.55, t0: 0, tl: Math.PI / 2, m: 'crust', c: '#d9984a' });
  for (let i = 0; i < 9; i++) b.sphere(0.005, { x: Math.sin(i * 2.4) * 0.045, y: 0.12 - (i % 3) * 0.004, z: Math.cos(i * 2.4) * 0.045, sy: 0.5, sx: 1.6, ry: i, m: 'food', c: '#f6ecd0' });
});
def('fries', { name: 'Fries', tags: T }, (b) => {
  b.box(0.1, 0.12, 0.06, { y: 0.06, m: 'paper', c: '#d42a2a', tex: 'fries_box', texFaces: 'fb', bevel: 0.006 });
  for (let i = 0; i < 12; i++) b.box(0.012, 0.11, 0.012, { x: -0.035 + (i % 6) * 0.014, y: 0.15, z: (Math.floor(i / 6) - 0.5) * 0.02, rz: (i % 3 - 1) * 0.15, rx: (i % 2 - 0.5) * 0.2, m: 'food', c: '#f2c14e', bevel: 0.003 });
});
def('milkshake', { name: 'Milkshake', tags: T }, (b) => {
  b.lathe([[0, 0], [0.04, 0], [0.04, 0.01], [0.012, 0.02], [0.012, 0.05], [0.045, 0.08], [0.06, 0.2], [0.055, 0.2]], { m: 'glass', c: '#ffffff' });
  b.lathe([[0, 0.06], [0.04, 0.08], [0.055, 0.19], [0, 0.19]], { m: 'food', c: '#f4a6c0' });
  b.sphere(0.05, { y: 0.21, sy: 0.6, m: 'food', c: '#fbf6ee' });
  b.sphere(0.014, { y: 0.245, m: 'gloss', c: '#c4122a' });
  b.cyl(0.006, 0.006, 0.18, { x: 0.02, y: 0.26, rz: -0.25, m: 'gloss', c: '#e64a3a', l: 'stripes', str: 0.8, uvs: 0.02 });
});
def('hot_dog', { name: 'Hot Dog', tags: ['diner', 'camp'] }, (b) => {
  b.capsule(0.035, 0.14, { y: 0.03, rz: Math.PI / 2, sz: 1.3, m: 'crust', c: '#e0a85a' });
  b.capsule(0.02, 0.17, { y: 0.055, rz: Math.PI / 2, m: 'gloss', c: '#b8452a' });
  b.tube([[-0.08, 0.077, 0], [-0.04, 0.08, 0.01], [0, 0.077, -0.01], [0.04, 0.08, 0.01], [0.08, 0.077, 0]], 0.005, { m: 'gloss', c: '#e3b512' });
});
def('pizza_box', { name: 'Pizza Box', tags: ['diner', 'house', 'office'] }, (b) => {
  b.box(0.38, 0.045, 0.38, { y: 0.0225, m: 'cardboard', c: '#f1e3c6', tex: 'pizza_top', texFaces: 'top', bevel: 0.004 });
});
def('pizza_stack', { name: 'Pizza Stack', tags: ['diner', 'house'] }, (b, r) => {
  for (let i = 0; i < 4; i++) b.box(0.38, 0.045, 0.38, { y: 0.0225 + i * 0.046, ry: (r() - 0.5) * 0.2, m: 'cardboard', c: '#f1e3c6', tex: 'pizza_top', texFaces: 'top', bevel: 0.004 });
});
def('napkin_dispenser', { name: 'Napkin Holder', tags: T }, (b) => {
  b.box(0.12, 0.12, 0.08, { y: 0.06, m: 'chrome', bevel: 0.015 });
  b.box(0.1, 0.05, 0.004, { y: 0.07, z: 0.041, m: 'paper', c: '#fff', tex: 'napkin_lbl' });
  b.box(0.08, 0.02, 0.06, { y: 0.125, m: 'paper', c: '#fafaf7' });
});
def('salt_shaker', { name: 'Salt Shaker', tags: ['diner', 'house'] }, (b) => {
  b.lathe([[0, 0], [0.025, 0], [0.028, 0.06], [0.022, 0.07], [0, 0.07]], { m: 'glass', c: '#fff' });
  b.cyl(0.02, 0.02, 0.055, { y: 0.03, m: 'paper', c: '#fafafa' });
  b.sphere(0.024, { y: 0.075, sy: 0.6, t0: 0, tl: Math.PI / 2, m: 'chrome' });
});
def('coffee_pot', { name: 'Coffee Pot', tags: ['diner', 'office'] }, (b) => {
  b.lathe([[0, 0], [0.07, 0], [0.08, 0.04], [0.075, 0.1], [0.045, 0.16], [0.05, 0.18], [0, 0.18]], { m: 'glass', c: '#dde' });
  b.lathe([[0, 0.005], [0.068, 0.005], [0.077, 0.04], [0.074, 0.09], [0, 0.09]], { m: 'gloss', c: '#2a160c' });
  b.cyl(0.052, 0.052, 0.04, { y: 0.19, m: 'plastic', c: '#e2591f' });
  b.box(0.03, 0.1, 0.03, { x: -0.09, y: 0.12, m: 'plastic', c: '#222' });
});
def('soda_cup', { name: 'Soda Cup', tags: ['diner', 'school'] }, (b) => {
  b.lathe([[0, 0], [0.04, 0], [0.052, 0.18], [0, 0.18]], { m: 'paper', c: '#fff' });
  b.cyl(0.053, 0.041, 0.17, { y: 0.09, m: 'paper', c: '#fff', caps: 'none', tex: 'cup_logo', texWrap: 1 });
  b.cyl(0.056, 0.056, 0.012, { y: 0.185, m: 'plastic', c: '#eee' });
  b.cyl(0.004, 0.004, 0.12, { x: 0.01, y: 0.24, rz: 0.1, m: 'plastic', c: '#e64a3a' });
});
def('pie', { name: 'Pie', tags: ['diner', 'house'] }, (b) => {
  b.cyl(0.13, 0.11, 0.04, { y: 0.02, m: 'crust', c: '#d9a35a', bevel: 0.015, seg: 28 });
  b.torus(0.12, 0.015, { y: 0.042, rx: Math.PI / 2, m: 'crust', c: '#c98d45', seg: 28 });
  for (let i = 0; i < 5; i++) b.box(0.24, 0.006, 0.018, { y: 0.048, rx: 0, ry: i * 0.63, m: 'crust', c: '#e6b46a' });
  b.cyl(0.115, 0.115, 0.01, { y: 0.04, m: 'gloss', c: '#8a1f3a' });
});
def('donut_box', { name: 'Donuts', tags: ['diner', 'office'] }, (b) => {
  b.box(0.36, 0.06, 0.26, { y: 0.03, m: 'cardboard', c: '#f5e9d6', bevel: 0.004 });
  b.box(0.36, 0.24, 0.008, { y: 0.15, z: -0.14, rx: -0.4, m: 'cardboard', c: '#f5e9d6', tex: 'napkin_lbl' });
  const ic = ['#f4a6c0', '#6b3b22', '#fff3c4', '#9fd3ff', '#f4a6c0', '#6b3b22'];
  for (let i = 0; i < 6; i++) { const x = -0.11 + (i % 3) * 0.11, z = -0.06 + Math.floor(i / 3) * 0.12; b.torus(0.032, 0.018, { x, y: 0.075, z, rx: Math.PI / 2, m: 'crust', c: '#d9984a' }); b.torus(0.032, 0.016, { x, y: 0.082, z, rx: Math.PI / 2, sz: 0.6, m: 'gloss', c: ic[i] }); }
});
def('arcade_machine', { name: 'Arcade Cabinet', tags: ['diner', 'toys'], solid: true }, (b) => {
  const c = '#2a2366';
  b.box(0.7, 1.75, 0.7, { y: 0.875, m: 'paint', c, bevel: 0.02 });
  b.box(0.72, 0.18, 0.4, { y: 0.95, z: 0.4, rx: -0.25, m: 'paint', c: '#1e1a4a', bevel: 0.02 });
  b.box(0.55, 0.5, 0.02, { y: 1.3, z: 0.25, rx: 0.2, m: 'screen', c: '#fff', tex: 'scr_arcade' });
  b.box(0.62, 0.18, 0.06, { y: 1.65, z: 0.33, m: 'screen', c: '#ff4fa0', e: 0.8, bevel: 0.01 });
  b.cyl(0.012, 0.012, 0.07, { x: -0.12, y: 1.06, z: 0.42, rx: -0.25, m: 'chrome' });
  b.sphere(0.025, { x: -0.12, y: 1.1, z: 0.41, m: 'gloss', c: '#e33' });
  for (let i = 0; i < 3; i++) b.cyl(0.022, 0.022, 0.02, { x: 0.05 + i * 0.07, y: 1.04, z: 0.44, rx: -0.25 + Math.PI / 2 - Math.PI / 2, m: 'gloss', c: ['#e33', '#3c3', '#33e'][i] });
  b.box(0.2, 0.2, 0.01, { y: 0.5, z: 0.355, m: 'metal', c: '#888' });
  b.box(0.05, 0.08, 0.012, { y: 0.55, z: 0.36, m: 'glow', c: '#ffbd3d' });
});
def('deep_fryer', { name: 'Deep Fryer', tags: T }, (b) => {
  b.box(0.5, 0.9, 0.6, { y: 0.45, m: 'metal', c: '#b0b5ba', bevel: 0.01 });
  b.box(0.4, 0.02, 0.45, { y: 0.9, m: 'gloss', c: '#c8902a' });
  for (const s of [-1, 1]) { b.box(0.17, 0.12, 0.3, { x: s * 0.1, y: 0.95, m: 'chrome', l: 'perf', str: 0.6 }); b.box(0.025, 0.025, 0.35, { x: s * 0.1, y: 1.0, z: 0.3, rx: -0.3, m: 'plastic', c: '#222' }); }
  b.box(0.44, 0.1, 0.02, { y: 0.7, z: 0.3, m: 'plastic', c: '#222' });
});
def('frying_pan', { name: 'Frying Pan', tags: ['diner', 'house', 'camp'] }, (b) => {
  b.lathe([[0, 0], [0.12, 0], [0.14, 0.045], [0.135, 0.045], [0.115, 0.008], [0, 0.008]], { m: 'iron', c: '#2a2a2c', seg: 26 });
  b.box(0.2, 0.02, 0.035, { x: 0.24, y: 0.045, rz: 0.15, m: 'plastic', c: '#1a1a1a', bevel: 0.008 });
  b.sphere(0.05, { y: 0.015, sy: 0.15, m: 'food', c: '#f8f4e8' });
  b.sphere(0.022, { y: 0.02, sy: 0.6, m: 'gloss', c: '#f2b51a' });
});
def('cooking_pot', { name: 'Cooking Pot', tags: ['diner', 'house', 'camp'] }, (b) => {
  b.cyl(0.15, 0.14, 0.2, { y: 0.1, m: 'chrome', caps: 'bottom' });
  b.cyl(0.155, 0.155, 0.02, { y: 0.21, m: 'chrome' });
  b.sphere(0.03, { y: 0.24, m: 'plastic', c: '#222' });
  for (const s of [-1, 1]) b.box(0.06, 0.02, 0.04, { x: s * 0.18, y: 0.17, m: 'plastic', c: '#222' });
});
def('pancake_stack', { name: 'Pancakes', tags: ['diner', 'house'] }, (b) => {
  b.cyl(0.15, 0.15, 0.015, { y: 0.0075, m: 'porcelain', c: '#fafafa', seg: 28 });
  for (let i = 0; i < 5; i++) b.cyl(0.1, 0.1, 0.022, { y: 0.026 + i * 0.022, ry: i, x: (i % 2) * 0.004, m: 'crust', c: '#d9a35a', bevel: 0.009 });
  b.box(0.04, 0.02, 0.04, { y: 0.14, m: 'wax', c: '#fff2a8', bevel: 0.006 });
  b.cyl(0.1, 0.08, 0.008, { y: 0.135, m: 'gloss', c: '#8a4a14' });
});
def('menu_stand', { name: 'Menu Board', tags: ['diner'], deco: true, wall: true }, (b) => {
  b.box(1.4, 1.0, 0.04, { y: 0.5, m: 'woodfine', c: '#3a2414', bevel: 0.01 });
  b.box(1.32, 0.92, 0.006, { y: 0.5, z: 0.022, m: 'screen', c: '#fff', e: 0.25, tex: 'menu_board' });
});
def('neon_diner', { name: 'Neon Sign', tags: ['diner'], deco: true, wall: true }, (b) => {
  b.box(1.2, 0.5, 0.04, { y: 0.25, m: 'paint', c: '#16202b' });
  b.box(1.1, 0.42, 0.006, { y: 0.25, z: 0.022, m: 'screen', c: '#fff', e: 1.2, tex: 'sign_diner' });
});
def('neon_panic', { name: 'Neon Sign', tags: ['lobby'], deco: true, wall: true }, (b) => {
  b.box(3.0, 1.1, 0.06, { y: 0.55, m: 'paint', c: '#14161c', bevel: 0.02 });
  b.box(2.8, 0.95, 0.008, { y: 0.55, z: 0.034, m: 'screen', c: '#1c1030', e: 0.95, tex: 'logo_panic' });
  for (const x of [-1.45, 1.45]) b.cyl(0.012, 0.012, 0.5, { x, y: 1.3, m: 'metal', c: '#333' });
});
def('burger_poster', { name: 'Burger Poster', tags: ['diner'], deco: true, wall: true }, (b) => { b.box(0.52, 0.72, 0.006, { y: 0.36, m: 'paper', c: '#fff', tex: 'burger_poster' }); });
def('cake_stand', { name: 'Cake Stand', tags: ['diner', 'house'] }, (b) => {
  b.lathe([[0, 0], [0.08, 0], [0.02, 0.03], [0.02, 0.12], [0.16, 0.13], [0.16, 0.14], [0, 0.14]], { m: 'glass', c: '#fff' });
  b.cyl(0.12, 0.12, 0.1, { y: 0.19, m: 'food', c: '#f8e4ef', bevel: 0.02, arc: Math.PI * 1.65 });
  b.cyl(0.121, 0.121, 0.02, { y: 0.19, m: 'food', c: '#7a3a2a', caps: 'none', arc: Math.PI * 1.65 });
  for (let i = 0; i < 6; i++) b.sphere(0.016, { x: Math.sin(i * 1.05) * 0.08, y: 0.25, z: Math.cos(i * 1.05) * 0.08, m: 'gloss', c: '#c4122a' });
  b.lathe([[0.16, 0.14], [0.16, 0.2], [0.1, 0.33], [0.02, 0.36], [0.0, 0.38]], { m: 'glass', c: '#fff' });
});
