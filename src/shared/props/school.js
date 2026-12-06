import { def, legs4, drawers, bookRow, PAL } from './registry.js';
const T = ['school'];

def('school_desk', { name: 'School Desk', tags: T }, (b) => {
  const fr = '#3b5a8a';
  b.box(0.62, 0.03, 0.46, { y: 0.74, rx: -0.05, m: 'woodfine', c: '#d2ae7c', bevel: 0.008 });
  b.box(0.58, 0.12, 0.4, { y: 0.66, m: 'steel', c: fr, bevel: 0.006 });
  for (const sx of [-1, 1]) { b.box(0.03, 0.62, 0.03, { x: sx * 0.27, y: 0.31, z: 0.17, m: 'steel', c: fr }); b.box(0.03, 0.62, 0.03, { x: sx * 0.27, y: 0.31, z: -0.17, m: 'steel', c: fr }); b.box(0.03, 0.03, 0.38, { x: sx * 0.27, y: 0.08, m: 'steel', c: fr }); }
  b.box(0.05, 0.04, 0.04, { x: 0.18, y: 0.763, z: 0.12, m: 'plastic', c: '#f2c230' });
  b.cyl(0.004, 0.004, 0.16, { x: -0.1, y: 0.765, z: 0.05, rz: Math.PI / 2, ry: 0.4, m: 'wood', c: '#f2c230' });
  b.box(0.18, 0.006, 0.24, { x: -0.05, y: 0.758, z: 0.0, ry: 0.2, m: 'paper', c: '#fff', tex: 'test_paper', texFaces: 'top' });
});
def('school_chair', { name: 'School Chair', tags: T }, (b) => {
  const c = '#e07a2e';
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.012, 0.012, 0.44, { x: sx * 0.18, y: 0.22, z: sz * 0.18, m: 'chrome' });
  b.box(0.42, 0.03, 0.4, { y: 0.45, m: 'plastic', c, bevel: 0.012 });
  b.box(0.4, 0.28, 0.025, { y: 0.66, z: -0.2, rx: -0.12, m: 'plastic', c, bevel: 0.012 });
  for (const sx of [-1, 1]) b.cyl(0.011, 0.011, 0.3, { x: sx * 0.18, y: 0.6, z: -0.19, rx: -0.12, m: 'chrome' });
});
def('teacher_desk', { name: "Teacher's Desk", tags: T }, (b) => {
  const c = '#8a5a36';
  b.box(1.5, 0.04, 0.75, { y: 0.76, m: 'woodfine', c, bevel: 0.01 });
  for (const s of [-1, 1]) { b.box(0.45, 0.72, 0.7, { x: s * 0.5, y: 0.37, m: 'woodfine', c: '#7a4f30', bevel: 0.01 }); drawers(b, s * 0.5, 0.04, 0.35, 0.42, 0.68, 3, { m: 'woodfine', c: '#9a6a43', hm: 'brass', hc: PAL.brass }); }
  b.box(0.6, 0.6, 0.02, { y: 0.45, z: -0.33, m: 'woodfine', c: '#7a4f30' });
  b.sphere(0.045, { x: 0.45, y: 0.82, z: 0.1, m: 'gloss', c: '#c8322b' });
  b.cyl(0.004, 0.003, 0.025, { x: 0.45, y: 0.875, z: 0.1, m: 'bark', c: '#5a3a1a' });
  b.sphere(0.03, { x: 0.465, y: 0.87, z: 0.1, sx: 1, sy: 0.15, sz: 0.5, m: 'foliage', c: '#4f8a3a' });
  b.box(0.3, 0.08, 0.22, { x: -0.4, y: 0.82, m: 'paper', c: '#2e6fbf', tex: 'notebook', texFaces: 'top' });
  b.cyl(0.035, 0.035, 0.1, { x: 0.2, y: 0.83, z: -0.2, m: 'ceramic', c: '#f2f0ea', caps: 'bottom' });
  for (let i = 0; i < 4; i++) b.cyl(0.004, 0.004, 0.16, { x: 0.2 + (i - 1.5) * 0.012, y: 0.88, z: -0.2, rz: (i - 1.5) * 0.1, m: 'wood', c: ['#f2c230', '#2f6fb0', '#c8423a', '#3d8b4f'][i] });
});
def('globe', { name: 'Globe', tags: ['school', 'manor', 'museum', 'office'] }, (b) => {
  b.cyl(0.1, 0.12, 0.03, { y: 0.015, m: 'woodfine', c: '#5e3c26' });
  b.cyl(0.015, 0.02, 0.12, { y: 0.09, m: 'woodfine', c: '#5e3c26' });
  b.torus(0.17, 0.008, { y: 0.31, rz: 0.41, ry: Math.PI / 2, arc: Math.PI * 1.2, m: 'brass', c: PAL.brass });
  b.sphere(0.15, { y: 0.31, rz: -0.41, m: 'gloss', c: '#fff', tex: 'world_map', texFaces: 'side', seg: 24 });
});
def('locker', { name: 'Locker', tags: ['school', 'warehouse'] }, (b, r) => {
  const c = ['#3f6fb5', '#c8423a', '#3d8b4f', '#e0a326'][Math.floor(r() * 4)];
  b.box(0.42, 1.8, 0.48, { y: 0.9, m: 'paint', c, bevel: 0.01 });
  b.box(0.38, 1.72, 0.02, { y: 0.9, z: 0.24, m: 'paint', c, bevel: 0.006 });
  for (let i = 0; i < 6; i++) b.box(0.22, 0.012, 0.005, { y: 1.62 - i * 0.03, z: 0.252, m: 'matte', c: '#222' });
  for (let i = 0; i < 6; i++) b.box(0.22, 0.012, 0.005, { y: 0.28 - i * 0.03, z: 0.252, m: 'matte', c: '#222' });
  b.box(0.03, 0.12, 0.03, { x: 0.13, y: 0.95, z: 0.26, m: 'chrome' });
  b.cyl(0.03, 0.03, 0.02, { x: 0.13, y: 1.06, z: 0.26, rx: Math.PI / 2, m: 'chrome' });
  b.box(0.08, 0.03, 0.004, { y: 1.35, z: 0.252, m: 'paper', c: '#fff' });
});
def('backpack', { name: 'Backpack', tags: ['school', 'camp'] }, (b, r) => {
  const c = ['#2f6fb0', '#c8423a', '#7a5aa8', '#3d8b4f'][Math.floor(r() * 4)];
  b.box(0.3, 0.42, 0.18, { y: 0.21, m: 'fabric', c, bevel: 0.07 });
  b.box(0.24, 0.2, 0.08, { y: 0.15, z: 0.11, m: 'fabric', c: '#2b2d31', bevel: 0.03 });
  b.torus(0.04, 0.008, { y: 0.44, z: -0.02, arc: Math.PI, m: 'fabric', c: '#222' });
  for (const s of [-1, 1]) b.tube([[s * 0.08, 0.38, -0.09], [s * 0.1, 0.25, -0.14], [s * 0.1, 0.06, -0.1]], 0.015, { m: 'fabric', c: '#222' });
  b.tube([[-0.11, 0.25, 0.1], [0, 0.27, 0.155], [0.11, 0.25, 0.1]], 0.004, { m: 'chrome' });
  b.box(0.02, 0.04, 0.01, { x: 0.11, y: 0.25, z: 0.15, m: 'chrome' });
});
def('textbook_stack', { name: 'Textbooks', tags: ['school', 'office', 'house'] }, (b, r) => {
  let y = 0;
  for (let i = 0; i < 4; i++) { const h = 0.04 + r() * 0.03; const c = ['#2b4f8e', '#8e2b2b', '#2f6b3a', '#c9a23f', '#6b4a8e'][Math.floor(r() * 5)]; b.box(0.24 + r() * 0.04, h, 0.18, { y: y + h / 2, ry: (r() - 0.5) * 0.35, m: 'paper', c, bevel: 0.004 }); b.box(0.22, h - 0.008, 0.17, { y: y + h / 2, ry: 0, x: 0.012, m: 'paper', c: '#f4efe1', bevel: 0.002 }); y += h; }
  b.box(0.2, 0.006, 0.14, { y: y + 0.003, m: 'paper', c: '#fff', tex: 'notebook', texFaces: 'top', ry: 0.2 });
});
def('trophy', { name: 'Trophy', tags: ['school', 'museum', 'house'] }, (b) => {
  b.box(0.16, 0.06, 0.16, { y: 0.03, m: 'woodfine', c: '#3a2414', bevel: 0.01 });
  b.box(0.1, 0.03, 0.004, { y: 0.03, z: 0.081, m: 'paper', c: '#222', tex: 'trophy_plate' });
  b.lathe([[0.04, 0.06], [0.04, 0.08], [0.012, 0.1], [0.012, 0.16], [0.04, 0.18], [0.075, 0.24], [0.08, 0.3], [0.0, 0.3]], { m: 'gold', c: '#e5b84a', seg: 24 });
  for (const s of [-1, 1]) b.torus(0.035, 0.008, { x: s * 0.085, y: 0.25, arc: Math.PI, rz: s * Math.PI / 2, m: 'gold', c: '#e5b84a' });
  b.sphere(0.022, { y: 0.32, m: 'gold', c: '#e5b84a' });
});
def('microscope', { name: 'Microscope', tags: ['school', 'space', 'museum'] }, (b) => {
  b.box(0.16, 0.03, 0.2, { y: 0.015, m: 'gloss', c: '#2b2d31', bevel: 0.01 });
  b.box(0.04, 0.22, 0.06, { y: 0.13, z: -0.07, rx: 0.1, m: 'gloss', c: '#2b2d31' });
  b.box(0.12, 0.012, 0.1, { y: 0.1, z: 0.02, m: 'gloss', c: '#2b2d31' });
  b.cyl(0.024, 0.024, 0.2, { y: 0.22, z: 0.01, rx: -0.35, m: 'gloss', c: '#f2f2ee' });
  b.cyl(0.015, 0.015, 0.06, { y: 0.35, z: -0.04, rx: -0.35, m: 'gloss', c: '#2b2d31' });
  b.cyl(0.03, 0.03, 0.02, { y: 0.14, z: 0.04, m: 'chrome' });
  for (let i = 0; i < 3; i++) b.cyl(0.008, 0.006, 0.04, { x: Math.sin(i * 2.1) * 0.02, y: 0.12, z: 0.04 + Math.cos(i * 2.1) * 0.02, m: 'chrome' });
  for (const s of [-1, 1]) b.cyl(0.025, 0.025, 0.02, { x: s * 0.035, y: 0.15, z: -0.07, rz: Math.PI / 2, m: 'gloss', c: '#2b2d31' });
});
def('skeleton_model', { name: 'Anatomy Skeleton', tags: ['school', 'manor', 'museum'] }, (b) => {
  const c = '#ece6d4';
  b.cyl(0.18, 0.2, 0.03, { y: 0.015, m: 'gloss', c: '#2b2d31' });
  b.cyl(0.012, 0.012, 1.0, { y: 0.5, z: -0.06, m: 'chrome' });
  b.box(0.05, 0.03, 0.12, { y: 1.0, z: -0.02, m: 'chrome' });
  // skull
  b.sphere(0.085, { y: 1.62, sy: 1.1, m: 'ceramic', r: 0.4, c });
  b.box(0.08, 0.05, 0.07, { y: 1.53, z: 0.02, m: 'ceramic', r: 0.4, c, bevel: 0.02 });
  for (const s of [-1, 1]) b.sphere(0.02, { x: s * 0.03, y: 1.63, z: 0.07, m: 'matte', c: '#222' });
  b.cone(0.012, 0.02, { y: 1.585, z: 0.08, rx: Math.PI, m: 'matte', c: '#222' });
  // spine + ribs
  for (let i = 0; i < 12; i++) b.cyl(0.02, 0.02, 0.025, { y: 1.45 - i * 0.04, m: 'ceramic', r: 0.4, c });
  for (let i = 0; i < 6; i++) b.torus(0.1 - Math.abs(i - 2) * 0.008, 0.008, { y: 1.38 - i * 0.045, rx: Math.PI / 2, sx: 1.1, arc: Math.PI * 1.5, rz: Math.PI * 0.25 + Math.PI / 2, m: 'ceramic', r: 0.4, c });
  b.cyl(0.07, 0.06, 0.02, { y: 1.42, rz: Math.PI / 2, sy: 3, m: 'ceramic', r: 0.4, c }); // collar
  b.torus(0.08, 0.025, { y: 0.92, rx: Math.PI / 2, sy: 0.7, m: 'ceramic', r: 0.4, c }); // pelvis
  for (const s of [-1, 1]) {
    b.cyl(0.015, 0.015, 0.28, { x: s * 0.17, y: 1.26, rz: s * 0.15, m: 'ceramic', r: 0.4, c });
    b.cyl(0.012, 0.012, 0.26, { x: s * 0.2, y: 0.98, rz: s * 0.08, m: 'ceramic', r: 0.4, c });
    b.sphere(0.03, { x: s * 0.215, y: 0.83, sy: 1.3, m: 'ceramic', r: 0.4, c });
    b.cyl(0.018, 0.016, 0.4, { x: s * 0.08, y: 0.68, m: 'ceramic', r: 0.4, c });
    b.cyl(0.015, 0.013, 0.38, { x: s * 0.08, y: 0.27, m: 'ceramic', r: 0.4, c });
    b.box(0.05, 0.025, 0.11, { x: s * 0.08, y: 0.06, z: 0.03, m: 'ceramic', r: 0.4, c, bevel: 0.01 });
  }
});
def('gym_mat', { name: 'Gym Mat', tags: ['school', 'toys'] }, (b) => {
  for (let i = 0; i < 3; i++) b.box(0.6, 0.05, 0.9, { y: 0.025 + i * 0.05, z: (i % 2) * 0.05, m: 'leather', c: '#2f6fb0', bevel: 0.02 });
});
def('lunch_tray', { name: 'Lunch Tray', tags: ['school', 'diner'] }, (b) => {
  b.box(0.42, 0.02, 0.3, { y: 0.01, m: 'plastic', c: '#e2a33a', bevel: 0.008 });
  b.sphere(0.05, { x: -0.1, y: 0.03, z: 0.05, sy: 0.5, m: 'food', c: '#f2e6b5' });
  b.box(0.08, 0.06, 0.06, { x: 0.12, y: 0.05, z: -0.06, m: 'paper', c: '#fff', tex: 'milk_carton', texFaces: 'front' });
  b.sphere(0.04, { x: 0.12, y: 0.04, z: 0.07, m: 'gloss', c: '#c8322b' });
  b.box(0.12, 0.02, 0.08, { x: -0.08, y: 0.025, z: -0.08, m: 'food', c: '#7a4a2a', bevel: 0.006 });
  for (let i = 0; i < 6; i++) b.sphere(0.012, { x: 0.0 + (i % 3) * 0.022, y: 0.03, z: 0.05 + Math.floor(i / 3) * 0.022, m: 'gloss', c: '#4caf50' });
});
def('easel', { name: 'Easel', tags: ['school', 'museum', 'house'] }, (b) => {
  const c = '#b48c5e';
  for (const s of [-1, 1]) b.box(0.04, 1.6, 0.03, { x: s * 0.25, y: 0.78, z: 0.08, rz: -s * 0.1, rx: -0.1, m: 'wood', c });
  b.box(0.04, 1.5, 0.03, { y: 0.73, z: -0.25, rx: 0.3, m: 'wood', c });
  b.box(0.6, 0.04, 0.08, { y: 0.62, z: 0.12, m: 'wood', c });
  b.box(0.6, 0.45, 0.02, { y: 0.88, z: 0.06, rx: -0.1, m: 'paper', c: '#fff', tex: 'paint_land_1' });
  b.box(0.08, 0.05, 0.004, { x: 0.2, y: 0.66, z: 0.16, m: 'plastic', c: '#e74c3c' });
});
def('pencil_cup', { name: 'Pencil Cup', tags: ['school', 'office'] }, (b) => {
  b.cyl(0.04, 0.035, 0.1, { y: 0.05, m: 'plastic', c: '#3f6fb5', caps: 'bottom' });
  for (let i = 0; i < 6; i++) { const a = i * 1.05; b.cyl(0.004, 0.004, 0.17, { x: Math.sin(a) * 0.015, y: 0.12, z: Math.cos(a) * 0.015, rx: Math.cos(a) * 0.15, rz: -Math.sin(a) * 0.15, m: 'wood', c: ['#f2c230', '#c8423a', '#3d8b4f', '#2f6fb0', '#7a5aa8', '#e07a2e'][i] }); }
  b.box(0.012, 0.18, 0.003, { x: 0.02, y: 0.12, rz: -0.2, m: 'wood', c: '#c9a274' });
});
def('projector', { name: 'Projector', tags: ['school', 'office'] }, (b) => {
  b.box(0.32, 0.1, 0.26, { y: 0.05, m: 'plastic', c: '#e3e2dc', bevel: 0.03 });
  b.cyl(0.04, 0.045, 0.05, { x: 0.09, y: 0.05, z: 0.13, rx: Math.PI / 2, m: 'plastic', c: '#2b2d31' });
  b.cyl(0.032, 0.032, 0.004, { x: 0.09, y: 0.05, z: 0.156, rx: Math.PI / 2, m: 'glass', c: '#79a' });
  for (let i = 0; i < 5; i++) b.box(0.006, 0.06, 0.004, { x: -0.16, y: 0.05, z: -0.08 + i * 0.03, ry: Math.PI / 2, m: 'plastic', c: '#222' });
});
def('volleyball', { name: 'Volleyball', tags: ['school', 'pirate', 'camp'] }, (b) => {
  b.sphere(0.105, { y: 0.105, m: 'leather', c: '#f4f1e8', seg: 22 });
  for (let i = 0; i < 3; i++) b.torus(0.106, 0.004, { y: 0.105, rx: i * 1.05, ry: i * 0.6, m: 'leather', c: i === 1 ? '#2f6fb0' : '#f2c230' });
});
def('chalkboard_wall', { name: 'Chalkboard', tags: ['school'], deco: true, wall: true }, (b) => {
  b.box(3.0, 1.2, 0.04, { y: 0.6, m: 'woodfine', c: '#8a5a36', bevel: 0.01 });
  b.box(2.9, 1.1, 0.01, { y: 0.6, z: 0.022, m: 'matte', c: '#fff', tex: 'chalk_math' });
  b.box(2.9, 0.03, 0.08, { y: 0.0, z: 0.04, m: 'woodfine', c: '#8a5a36' });
  b.box(0.12, 0.04, 0.05, { x: 0.8, y: 0.035, z: 0.05, m: 'fabric', c: '#ddd' });
  for (let i = 0; i < 3; i++) b.cyl(0.006, 0.006, 0.06, { x: -0.6 + i * 0.07, y: 0.025, z: 0.05, rz: Math.PI / 2, m: 'matte', c: ['#fff', '#ffd', '#fdd'][i] });
});
['world_map', 'periodic', 'planets', 'alphabet'].forEach((t) => def('school_poster_' + t, { name: 'Poster', tags: ['school'], deco: true, wall: true }, (b) => {
  const w = t === 'alphabet' ? 2.4 : t === 'planets' ? 0.6 : 1.0, h = t === 'alphabet' ? 0.3 : t === 'planets' ? 0.8 : 0.62;
  b.box(w, h, 0.006, { y: h / 2, m: 'paper', c: '#fff', tex: t, bevel: 0.001 });
}));
def('scoreboard_wall', { name: 'Scoreboard', tags: ['school'], deco: true, wall: true }, (b) => {
  b.box(2.0, 0.8, 0.12, { y: 0.4, m: 'paint', c: '#1d3a6b', bevel: 0.02 });
  b.box(1.8, 0.66, 0.01, { y: 0.4, z: 0.065, m: 'screen', c: '#fff', tex: 'scoreboard', e: 0.6 });
});
def('basketball_hoop', { name: 'Hoop', tags: ['school'], deco: true, wall: true }, (b) => {
  b.box(1.4, 0.9, 0.04, { y: 0.45, m: 'gloss', c: '#f4f4f0', bevel: 0.01 });
  b.box(0.5, 0.36, 0.006, { y: 0.3, z: 0.022, m: 'gloss', c: '#c8423a', sx: 1 });
  b.box(0.44, 0.3, 0.008, { y: 0.3, z: 0.024, m: 'gloss', c: '#f4f4f0' });
  b.torus(0.23, 0.012, { y: 0.1, z: 0.32, rx: Math.PI / 2, m: 'paint', c: '#e2591f' });
  b.box(0.1, 0.03, 0.1, { y: 0.1, z: 0.06, m: 'paint', c: '#e2591f' });
  b.cyl(0.23, 0.15, 0.4, { y: -0.1, z: 0.32, m: 'fabric', l: 'perf', str: 0.9, c: '#ffffff', caps: 'none', uvs: 0.1 });
});
def('trophy_case', { name: 'Trophy Case', tags: ['school', 'museum'], solid: true }, (b) => {
  b.box(1.4, 0.8, 0.45, { y: 0.4, m: 'woodfine', c: '#5e3c26', bevel: 0.01 });
  b.box(1.4, 1.1, 0.45, { y: 1.35, z: 0, m: 'glass', c: '#d8ecff' });
  b.box(1.44, 0.06, 0.49, { y: 1.93, m: 'woodfine', c: '#5e3c26' });
  for (const s of [-1, 1]) b.box(0.04, 1.1, 0.45, { x: s * 0.7, y: 1.35, m: 'woodfine', c: '#5e3c26' });
  b.box(1.36, 0.02, 0.4, { y: 1.35, m: 'glass', c: '#d8ecff' });
  for (let i = 0; i < 4; i++) { b.lathe([[0.03, 0], [0.008, 0.02], [0.008, 0.08], [0.05, 0.13], [0.0, 0.13]], { x: -0.5 + i * 0.33, y: 0.81, m: 'gold', c: '#e5b84a' }); b.lathe([[0.025, 0], [0.008, 0.02], [0.008, 0.06], [0.04, 0.1], [0.0, 0.1]], { x: -0.4 + i * 0.3, y: 1.36, m: i % 2 ? 'chrome' : 'gold', c: '#d9b04a' }); }
});
