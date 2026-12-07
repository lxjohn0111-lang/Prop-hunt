import { def, legs4, plantPot, leafCluster, PAL } from './registry.js';

// ---------------------------------------------------------------- plants
def('potted_plant', { name: 'Potted Ficus', tags: ['common'] }, (b, r) => {
  const ph = plantPot(b, r, { r: 0.19, h: 0.3, potC: '#d9d4c7', potM: 'ceramic' });
  b.cyl(0.21, 0.21, 0.025, { y: ph + 0.002, m: 'ceramic', c: '#c9c3b5', caps: 'none' });
  const trunk = [[0, ph - 0.02, 0], [0.03, ph + 0.35, 0.01], [-0.02, ph + 0.7, 0.02], [0.01, ph + 0.95, -0.01]];
  b.tube(trunk, 0.024, { m: 'bark', c: '#6b4b2f' });
  const tips = [[0.22, ph + 0.75, 0.05], [-0.2, ph + 0.82, -0.08], [0.05, ph + 1.05, 0.18], [-0.06, ph + 1.1, -0.15], [0.16, ph + 1.0, -0.12], [-0.15, ph + 0.62, 0.14]];
  for (const t of tips) {
    b.tube([[0, t[1] - 0.25, 0], [t[0] * 0.5, t[1] - 0.08, t[2] * 0.5], t], 0.01, { m: 'bark', c: '#6b4b2f', seg: 8 });
    leafCluster(b, r, t[0], t[1], t[2], 9, 0.15, r() > 0.5 ? PAL.leaf : '#5f9a44');
  }
});
def('small_plant', { name: 'Succulent', tags: ['common'] }, (b, r) => {
  const ph = plantPot(b, r, { r: 0.07, h: 0.09, potC: '#e0a061' });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.3, tilt = 0.5 + (i % 3) * 0.25;
    b.sphere(0.045, { x: Math.sin(a) * 0.025, y: ph + 0.035, z: Math.cos(a) * 0.025, sx: 0.45, sy: 1, sz: 0.25, rx: tilt, ry: a, rot: 'YXZ', m: 'foliage', c: '#7fb07a', seg: 10 });
  }
  b.sphere(0.025, { y: ph + 0.05, m: 'foliage', c: '#8fc28a', sy: 1.3 });
});
def('cactus', { name: 'Cactus', tags: ['common', 'camp'] }, (b, r) => {
  const ph = plantPot(b, r, { r: 0.12, h: 0.16, potC: '#c4693f' });
  b.capsule(0.07, 0.36, { y: ph + 0.24, m: 'foliage', c: '#4f8a46', seg: 12 });
  b.capsule(0.04, 0.12, { x: 0.1, y: ph + 0.3, rz: -0.9, m: 'foliage', c: '#4f8a46' });
  b.capsule(0.04, 0.1, { x: 0.15, y: ph + 0.4, m: 'foliage', c: '#4f8a46' });
  b.capsule(0.035, 0.08, { x: -0.09, y: ph + 0.24, rz: 0.9, m: 'foliage', c: '#4f8a46' });
  b.capsule(0.035, 0.08, { x: -0.13, y: ph + 0.31, m: 'foliage', c: '#4f8a46' });
  for (let i = 0; i < 5; i++) b.sphere(0.018, { x: Math.sin(i) * 0.02, y: ph + 0.47 + (i % 2) * 0.01, z: Math.cos(i) * 0.02, m: 'plastic', c: '#f27aa6' });
});
def('tall_plant', { name: 'Snake Plant', tags: ['common'] }, (b, r) => {
  const ph = plantPot(b, r, { r: 0.16, h: 0.32, potC: '#2d2f33', potM: 'matte' });
  for (let i = 0; i < 11; i++) {
    const a = r() * Math.PI * 2, d = r() * 0.08, h = 0.45 + r() * 0.4;
    b.box(0.05, h, 0.008, { x: Math.sin(a) * d, y: ph + h / 2 - 0.02, z: Math.cos(a) * d, ry: a, rx: (r() - 0.5) * 0.25, rz: (r() - 0.5) * 0.25, m: 'foliage', c: r() > 0.5 ? '#3f6e3a' : '#577f3c', bevel: 0.003 });
  }
});

// ---------------------------------------------------------------- bins & cleaning
def('trash_can', { name: 'Trash Can', tags: ['common'] }, (b) => {
  b.cyl(0.15, 0.12, 0.38, { y: 0.19, m: 'steel', c: '#4a4f57', caps: 'bottom', seg: 22 });
  b.cyl(0.143, 0.115, 0.37, { y: 0.195, m: 'matte', c: '#202226', caps: 'none', seg: 22 });
  b.torus(0.15, 0.012, { y: 0.38, rx: Math.PI / 2, m: 'steel', c: '#5b616a' });
  // crumpled paper
  b.blob(0.05, { x: 0.03, y: 0.36, z: 0.02, m: 'paper', c: '#f2f0ea', jitter: 0.35 });
  b.blob(0.04, { x: -0.05, y: 0.35, z: -0.03, m: 'paper', c: '#f6e98a', jitter: 0.35 });
});
def('wheelie_bin', { name: 'Wheelie Bin', tags: ['common', 'warehouse'] }, (b) => {
  const c = '#2f6b3a';
  b.box(0.58, 0.95, 0.68, { y: 0.55, m: 'plastic', c, bevel: 0.03 });
  b.box(0.62, 0.05, 0.74, { y: 1.05, z: 0.02, m: 'plastic', c: '#285b31', bevel: 0.015 });
  b.box(0.56, 0.06, 0.06, { y: 1.02, z: -0.35, m: 'plastic', c: '#244f2c' });
  b.cyl(0.02, 0.02, 0.6, { y: 0.98, z: -0.39, rz: Math.PI / 2, m: 'plastic', c: '#1e2124' });
  for (const s of [-1, 1]) {
    b.cyl(0.11, 0.11, 0.06, { x: s * 0.27, y: 0.11, z: -0.3, rz: Math.PI / 2, m: 'rubber', c: '#1b1c1e' });
    b.cyl(0.05, 0.05, 0.07, { x: s * 0.27, y: 0.11, z: -0.3, rz: Math.PI / 2, m: 'plastic', c: '#5a5f66' });
  }
  b.box(0.5, 0.06, 0.02, { y: 0.8, z: 0.345, m: 'plastic', c: '#285b31' });
  b.box(0.12, 0.12, 0.01, { y: 0.65, z: 0.345, m: 'plastic', c: '#f0f0f0', bevel: 0.004 });
});
def('mop_bucket', { name: 'Mop Bucket', tags: ['common', 'school', 'market'] }, (b) => {
  b.box(0.5, 0.32, 0.36, { y: 0.24, m: 'plastic', c: '#f2c230', bevel: 0.03 });
  b.box(0.44, 0.02, 0.3, { y: 0.39, m: 'water', c: '#7a8a6a' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.035, 0.035, 0.03, { x: sx * 0.2, y: 0.035, z: sz * 0.14, rz: Math.PI / 2, m: 'rubber', c: '#222' });
  // wringer
  b.box(0.2, 0.22, 0.26, { x: 0.13, y: 0.5, m: 'plastic', c: '#3a3d42', bevel: 0.02 });
  b.box(0.04, 0.4, 0.04, { x: 0.22, y: 0.62, z: -0.1, rz: -0.25, m: 'plastic', c: '#3a3d42' });
  // mop
  b.cyl(0.013, 0.013, 1.2, { x: -0.1, y: 0.8, rz: 0.12, m: 'wood', c: '#c9a274' });
  b.cyl(0.08, 0.05, 0.16, { x: -0.04, y: 0.25, m: 'fabric', c: '#e9e4d6' });
});
def('broom', { name: 'Broom', tags: ['common', 'house', 'manor'] }, (b) => {
  b.cyl(0.014, 0.014, 1.15, { y: 0.78, m: 'wood', c: '#b5452b' });
  b.cyl(0.03, 0.03, 0.06, { y: 0.24, m: 'steel', c: '#8a8a8a' });
  b.cone(0.14, 0.28, { rt: 0.04, y: 0.1, sz: 0.4, m: 'fabric', l: 'bark', c: '#d9b45a', seg: 16 });
  for (let i = 0; i < 3; i++) b.torus(0.06 + i * 0.012, 0.004, { y: 0.17 - i * 0.03, rx: Math.PI / 2, sz: 0.4, m: 'fabric', c: '#b5452b' });
});
def('bucket', { name: 'Bucket', tags: ['common', 'camp', 'pirate'] }, (b) => {
  b.lathe([[0.1, 0], [0.11, 0.005], [0.14, 0.26], [0.145, 0.27], [0.135, 0.27], [0.125, 0.02]], { m: 'steel', c: '#a7adb3', seg: 24 });
  b.cyl(0.1, 0.1, 0.004, { y: 0.004, m: 'steel', c: '#a7adb3' });
  b.torus(0.14, 0.004, { y: 0.24, rx: Math.PI / 2, m: 'steel', c: '#8f959b' });
  b.torus(0.142, 0.004, { y: 0.14, rx: Math.PI / 2, m: 'steel', c: '#8f959b' });
  b.torus(0.14, 0.005, { y: 0.27, arc: Math.PI, m: 'metal', c: '#666' });
});
def('traffic_cone', { name: 'Traffic Cone', tags: ['common', 'warehouse', 'school'] }, (b) => {
  b.box(0.38, 0.03, 0.38, { y: 0.015, m: 'rubber', c: '#e2591f', bevel: 0.01 });
  b.cone(0.13, 0.55, { rt: 0.025, y: 0.3, m: 'plastic', c: '#f2652a', seg: 20 });
  b.cyl(0.105, 0.088, 0.07, { y: 0.24, m: 'gloss', c: '#f4f4f4', caps: 'none', seg: 20 });
  b.cyl(0.068, 0.052, 0.06, { y: 0.4, m: 'gloss', c: '#f4f4f4', caps: 'none', seg: 20 });
});
def('fire_extinguisher', { name: 'Fire Extinguisher', tags: ['common'] }, (b) => {
  b.cyl(0.075, 0.075, 0.46, { y: 0.25, m: 'gloss', c: '#c62b22', bevel: 0.02 });
  b.sphere(0.075, { y: 0.48, t0: 0, tl: Math.PI / 2, m: 'gloss', c: '#c62b22' });
  b.cyl(0.076, 0.076, 0.14, { y: 0.28, m: 'paper', c: '#fff', caps: 'none', tex: 'flammable', texWrap: 1 });
  b.cyl(0.025, 0.025, 0.06, { y: 0.57, m: 'chrome', c: '#bbb' });
  b.box(0.12, 0.02, 0.03, { x: 0.03, y: 0.61, m: 'metal', c: '#222' });
  b.box(0.1, 0.015, 0.025, { x: 0.03, y: 0.64, rz: 0.2, m: 'metal', c: '#222' });
  b.cyl(0.012, 0.012, 0.03, { y: 0.585, x: 0.03, z: 0.03, rx: Math.PI / 2, m: 'chrome' });
  b.tube([[0.02, 0.6, 0.02], [0.08, 0.55, 0.06], [0.09, 0.35, 0.08], [0.08, 0.2, 0.08]], 0.012, { m: 'rubber', c: '#151515' });
  b.cyl(0.018, 0.012, 0.05, { x: 0.08, y: 0.18, z: 0.08, m: 'plastic', c: '#151515' });
});
def('toolbox', { name: 'Toolbox', tags: ['common', 'warehouse'] }, (b) => {
  b.box(0.5, 0.2, 0.24, { y: 0.1, m: 'paint', c: '#c63a2b', bevel: 0.012 });
  b.box(0.5, 0.06, 0.24, { y: 0.23, m: 'paint', c: '#d44634', bevel: 0.012 });
  b.box(0.51, 0.01, 0.245, { y: 0.2, m: 'metal', c: '#333' });
  for (const s of [-1, 1]) { b.box(0.04, 0.05, 0.015, { x: s * 0.15, y: 0.2, z: 0.125, m: 'chrome' }); b.box(0.02, 0.06, 0.02, { x: s * 0.14, y: 0.29, m: 'chrome' }); }
  b.box(0.3, 0.022, 0.03, { y: 0.32, m: 'rubber', c: '#1a1a1a' });
});
def('desk_fan', { name: 'Desk Fan', tags: ['common', 'house', 'office'] }, (b) => {
  b.cyl(0.11, 0.12, 0.04, { y: 0.02, m: 'plastic', c: '#e9e4da' });
  b.box(0.04, 0.03, 0.02, { y: 0.045, z: 0.08, m: 'plastic', c: '#3b7fd0' });
  b.cyl(0.018, 0.018, 0.22, { y: 0.15, m: 'chrome' });
  b.cyl(0.055, 0.06, 0.11, { y: 0.3, z: -0.02, rx: Math.PI / 2, m: 'plastic', c: '#e9e4da' });
  b.at({ y: 0.3, z: 0.06 }, () => {
    for (const r of [0.15, 0.1, 0.05]) b.torus(r, 0.003, { m: 'chrome', seg: 32 });
    for (let i = 0; i < 12; i++) b.box(0.003, 0.3, 0.003, { rz: (i / 12) * Math.PI, m: 'chrome' });
    b.torus(0.15, 0.004, { z: -0.04, m: 'chrome', seg: 32 });
    for (let i = 0; i < 3; i++) b.sphere(0.07, { z: -0.015, sx: 0.5, sy: 1, sz: 0.06, rz: (i / 3) * Math.PI * 2, m: 'plastic', c: '#7fb8e6' });
    b.cyl(0.03, 0.03, 0.03, { z: -0.01, rx: Math.PI / 2, m: 'plastic', c: '#3b7fd0' });
  });
});
def('wall_clock', { name: 'Wall Clock', tags: ['common'], deco: true, wall: true }, (b) => {
  b.cyl(0.17, 0.17, 0.05, { rx: Math.PI / 2, y: 0.17, m: 'plastic', c: '#2b2b2b', bevel: 0.015 });
  b.cyl(0.155, 0.155, 0.004, { rx: Math.PI / 2, y: 0.17, z: 0.026, m: 'paper', c: '#fff', tex: 'clock_face', texFaces: 'top' });
  b.cyl(0.155, 0.155, 0.004, { rx: Math.PI / 2, y: 0.17, z: 0.03, m: 'glass', c: '#ffffff' });
});
def('kitchen_chair', { name: 'Wooden Chair', tags: ['common', 'house', 'diner'] }, (b) => {
  const c = '#8a5a36';
  legs4(b, 0.42, 0.42, 0.45, 0.02, { round: true, taper: 0.8, c, m: 'woodfine', inset: 0.03 });
  b.box(0.44, 0.04, 0.44, { y: 0.47, m: 'woodfine', c, bevel: 0.012 });
  for (const s of [-1, 1]) {
    b.cyl(0.02, 0.02, 0.5, { x: s * 0.18, y: 0.72, z: -0.19, m: 'woodfine', c });
    b.box(0.37, 0.02, 0.02, { y: 0.16, z: s * 0.18, m: 'woodfine', c });
  }
  b.box(0.38, 0.12, 0.025, { y: 0.88, z: -0.19, m: 'woodfine', c, bevel: 0.008 });
  for (let i = -1; i <= 1; i++) b.box(0.03, 0.26, 0.015, { x: i * 0.08, y: 0.68, z: -0.19, m: 'woodfine', c });
});
def('bar_stool', { name: 'Bar Stool', tags: ['common', 'diner'] }, (b) => {
  b.cyl(0.18, 0.2, 0.02, { y: 0.01, m: 'chrome' });
  b.cyl(0.025, 0.025, 0.62, { y: 0.33, m: 'chrome' });
  b.torus(0.15, 0.012, { y: 0.25, rx: Math.PI / 2, m: 'chrome' });
  for (let i = 0; i < 3; i++) b.cyl(0.008, 0.008, 0.15, { x: Math.sin(i * 2.1) * 0.075, z: Math.cos(i * 2.1) * 0.075, y: 0.25, rz: Math.PI / 2, ry: i * 2.1, m: 'chrome' });
  b.cyl(0.19, 0.18, 0.09, { y: 0.69, m: 'leather', c: '#c9302c', bevel: 0.03 });
  b.cyl(0.19, 0.19, 0.012, { y: 0.645, m: 'chrome', caps: 'none' });
});
def('wood_stool', { name: 'Stool', tags: ['common', 'camp', 'pirate'] }, (b) => {
  const c = '#9a6a43';
  b.cyl(0.18, 0.18, 0.05, { y: 0.45, m: 'wood', c, bevel: 0.012 });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; b.cyl(0.02, 0.025, 0.45, { x: Math.sin(a) * 0.12, z: Math.cos(a) * 0.12, y: 0.22, rx: Math.cos(a) * 0.15, rz: -Math.sin(a) * 0.15, m: 'wood', c }); }
  b.torus(0.12, 0.012, { y: 0.15, rx: Math.PI / 2, m: 'wood', c, seg: 18 });
});
def('step_ladder', { name: 'Step Ladder', tags: ['common', 'warehouse', 'school'] }, (b) => {
  const c = '#c9ccd1';
  for (const s of [-1, 1]) {
    b.box(0.04, 1.2, 0.025, { x: s * 0.22, y: 0.58, z: 0.18, rx: -0.18, m: 'metal', c });
    b.box(0.04, 1.15, 0.025, { x: s * 0.22, y: 0.56, z: -0.2, rx: 0.2, m: 'metal', c });
  }
  for (let i = 0; i < 4; i++) b.box(0.42, 0.025, 0.1, { y: 0.25 + i * 0.27, z: 0.24 - i * 0.05, m: 'metal', l: 'diamond', c: '#b7bbc1' });
  b.box(0.48, 0.05, 0.2, { y: 1.17, m: 'plastic', c: '#e4a42a', bevel: 0.01 });
  for (const s of [-1, 1]) b.box(0.05, 0.04, 0.05, { x: s * 0.22, y: 0.02, z: 0.29, m: 'rubber', c: '#222' });
});
def('wood_crate', { name: 'Wooden Crate', tags: ['common', 'warehouse', 'pirate', 'market'] }, (b, r) => {
  const s = 0.7, c = '#b88a52';
  b.box(s - 0.04, s - 0.04, s - 0.04, { y: s / 2, m: 'wood', c: '#9e7447' });
  // frame boards on every face
  for (const fz of [-1, 1]) {
    for (const yy of [0.04, s - 0.04]) b.box(s, 0.08, 0.025, { y: yy, z: fz * (s / 2 - 0.0125), m: 'wood', c });
    for (const xx of [-1, 1]) b.box(0.08, s, 0.026, { x: xx * (s / 2 - 0.04), y: s / 2, z: fz * (s / 2 - 0.012), m: 'wood', c });
    b.box(0.85, 0.07, 0.022, { y: s / 2, z: fz * (s / 2 - 0.01), rz: fz * 0.78, m: 'wood', c, sx: 0.9 * (s / 0.7) });
  }
  for (const fx of [-1, 1]) for (const yy of [0.04, s - 0.04]) b.box(0.025, 0.08, s, { x: fx * (s / 2 - 0.0125), y: yy, m: 'wood', c });
  for (const fx of [-1, 1]) b.box(0.02, 0.4, 0.4, { x: fx * (s / 2 - 0.006), y: s / 2, m: 'wood', c: '#9e7447', tex: 'crate_stencil', texFaces: 'lr', bevel: 0.002 });
  for (const xx of [-1, 0, 1]) b.box(0.16, 0.025, s - 0.02, { x: xx * 0.22, y: s - 0.012, m: 'wood', c });
});
def('cardboard_box', { name: 'Cardboard Box', tags: ['common', 'warehouse', 'office', 'house', 'market'] }, (b) => {
  const w = 0.5, h = 0.36, d = 0.38, c = '#b98f5c';
  b.box(w, h, d, { y: h / 2, m: 'cardboard', c, bevel: 0.006 });
  b.box(w + 0.002, 0.004, 0.07, { y: h, m: 'plastic', c: '#c9a56a', r: 0.3, bevel: 0.001 });
  b.box(0.07, 0.12, 0.004, { y: h - 0.06, z: d / 2 + 0.001, m: 'plastic', c: '#c9a56a', r: 0.3, bevel: 0.001 });
  b.box(0.14, 0.1, 0.004, { x: -0.14, y: h * 0.45, z: d / 2 + 0.002, m: 'paper', c: '#fff', tex: 'ship_label', bevel: 0.001 });
  b.box(0.004, 0.14, 0.14, { x: w / 2 + 0.002, y: h * 0.5, m: 'paper', c: '#fff', tex: 'this_side_up', texFaces: 'lr', bevel: 0.001 });
  b.box(0.004, 0.14, 0.14, { x: -w / 2 - 0.002, y: h * 0.5, m: 'paper', c: '#fff', tex: 'this_side_up', texFaces: 'lr', bevel: 0.001 });
});
def('cardboard_box_open', { name: 'Open Box', tags: ['common', 'warehouse', 'house'] }, (b) => {
  const w = 0.45, h = 0.3, d = 0.35, c = '#c29a66';
  b.box(w, 0.01, d, { y: 0.005, m: 'cardboard', c });
  for (const s of [-1, 1]) { b.box(w, h, 0.008, { y: h / 2, z: s * d / 2, m: 'cardboard', c }); b.box(0.008, h, d, { x: s * w / 2, y: h / 2, m: 'cardboard', c }); }
  for (const s of [-1, 1]) { b.box(w, 0.006, d * 0.5, { y: h + 0.07, z: s * (d / 2 + 0.06), rx: s * 1.2, m: 'cardboard', c }); b.box(w * 0.5, 0.006, d, { x: s * (w / 2 + 0.05), y: h + 0.06, rz: -s * 1.35, m: 'cardboard', c }); }
  b.blob(0.08, { x: 0.06, y: h - 0.04, z: 0.02, m: 'paper', c: '#f2f0ea', jitter: 0.3 });
  b.box(0.18, 0.08, 0.12, { x: -0.08, y: h - 0.05, rz: 0.2, m: 'plastic', c: '#4a7fc0' });
});
def('wood_barrel', { name: 'Barrel', tags: ['common', 'pirate', 'camp', 'warehouse'] }, (b) => {
  const pts = []; const H = 0.9;
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([0.26 + Math.sin(t * Math.PI) * 0.06, t * H]); }
  b.lathe(pts, { m: 'wood', c: '#8a5a32', seg: 28 });
  b.cyl(0.255, 0.255, 0.02, { y: H - 0.03, m: 'wood', c: '#6e4626' });
  b.cyl(0.255, 0.255, 0.02, { y: 0.02, m: 'wood', c: '#6e4626' });
  for (const t of [0.08, 0.3, 0.7, 0.92]) { const rr = 0.262 + Math.sin(t * Math.PI) * 0.06; b.cyl(rr + 0.006, rr + 0.006, 0.045, { y: t * H, m: 'iron', c: '#3c3a38', caps: 'none', seg: 28 }); }
  b.cyl(0.321, 0.321, 0.16, { y: H / 2, m: 'wood', c: '#8a5a32', caps: 'none', tex: 'barrel_xxx', texWrap: 2, seg: 28 });
});
def('oil_drum', { name: 'Oil Drum', tags: ['common', 'warehouse', 'space'] }, (b, r) => {
  const c = ['#2f5fa8', '#c0392b', '#3a7d44', '#e0a326'][Math.floor(r() * 4)];
  b.cyl(0.29, 0.29, 0.88, { y: 0.44, m: 'paint', c, bevel: 0.01, seg: 28 });
  for (const y of [0.3, 0.58]) b.torus(0.293, 0.012, { y, rx: Math.PI / 2, m: 'paint', c });
  b.torus(0.285, 0.016, { y: 0.88, rx: Math.PI / 2, m: 'steel', c: '#777' });
  b.torus(0.285, 0.016, { y: 0.0, rx: Math.PI / 2, m: 'steel', c: '#777' });
  b.cyl(0.04, 0.04, 0.02, { x: 0.15, y: 0.89, m: 'steel', c: '#999' });
  b.box(0.16, 0.16, 0.01, { y: 0.45, z: 0.288, m: 'paper', c: '#ffcc00', tex: 'flammable', bevel: 0.001 });
});
def('pallet', { name: 'Pallet', tags: ['common', 'warehouse', 'market'] }, (b) => {
  const c = '#c9a274';
  for (let i = 0; i < 6; i++) b.box(1.0, 0.022, 0.12, { y: 0.133, z: -0.42 + i * 0.168, m: 'wood', c, vary: 0.1 });
  for (const s of [-1, 0, 1]) b.box(0.1, 0.09, 1.0, { x: s * 0.43, y: 0.077, m: 'wood', c: '#b48c5e' });
  for (const s of [-1, 0, 1]) b.box(1.0, 0.022, 0.1, { y: 0.011, z: s * 0.44, m: 'wood', c });
});
def('tire', { name: 'Tire', tags: ['common', 'warehouse', 'camp'] }, (b) => {
  b.torus(0.25, 0.11, { y: 0.11, rx: Math.PI / 2, sy: 1, sz: 0.85, m: 'rubber', c: '#1c1c1e', rseg: 12, seg: 28 });
  b.cyl(0.2, 0.2, 0.12, { y: 0.11, m: 'steel', c: '#8d9399', caps: 'both' });
  for (let i = 0; i < 5; i++) b.cyl(0.015, 0.015, 0.02, { x: Math.sin(i * 1.256) * 0.08, z: Math.cos(i * 1.256) * 0.08, y: 0.17, m: 'chrome' });
});
def('gas_can', { name: 'Gas Can', tags: ['common', 'warehouse', 'camp'] }, (b) => {
  b.box(0.3, 0.32, 0.16, { y: 0.16, m: 'gloss', c: '#c62b22', bevel: 0.03 });
  for (const s of [-1, 1]) b.box(0.24, 0.006, 0.12, { y: 0.16 + s * 0.06, z: 0, m: 'gloss', c: '#a8231c', sx: 1, sz: 1.36 });
  b.box(0.06, 0.03, 0.16, { x: -0.06, y: 0.36, m: 'gloss', c: '#a8231c' });
  b.box(0.14, 0.03, 0.03, { x: -0.02, y: 0.39, m: 'gloss', c: '#a8231c' });
  b.cyl(0.02, 0.025, 0.12, { x: 0.12, y: 0.37, rz: -0.7, m: 'plastic', c: '#e3b33a' });
});
def('water_jug', { name: 'Water Jug', tags: ['common', 'office', 'camp'] }, (b) => {
  b.lathe([[0.13, 0], [0.135, 0.02], [0.135, 0.3], [0.1, 0.38], [0.035, 0.42], [0.035, 0.47]], { m: 'ice', c: '#8cc8ee', seg: 24 });
  for (const y of [0.1, 0.2]) b.torus(0.136, 0.005, { y, rx: Math.PI / 2, m: 'ice', c: '#8cc8ee' });
  b.cyl(0.04, 0.04, 0.03, { y: 0.48, m: 'plastic', c: '#2a6fd1' });
});
def('sack', { name: 'Sack', tags: ['common', 'warehouse', 'camp', 'pirate', 'market'] }, (b) => {
  b.blob(0.3, { y: 0.27, sx: 1.0, sy: 0.95, sz: 0.75, m: 'fabric', l: 'fabric', c: '#c8ad7f', detail: 2, jitter: 0.06, flat: false });
  b.cyl(0.08, 0.13, 0.14, { y: 0.56, m: 'fabric', c: '#bea275' });
  b.torus(0.085, 0.012, { y: 0.52, rx: Math.PI / 2, m: 'fabric', c: '#7a5a3a' });
  b.box(0.3, 0.3, 0.004, { y: 0.28, z: 0.22, rx: -0.15, m: 'fabric', c: '#c8ad7f', tex: 'sack_print' });
});
def('ceiling_lamp', { name: 'Pendant Lamp', tags: ['common'], deco: true }, (b) => {
  b.cyl(0.004, 0.004, 0.6, { y: 0.3 + 0.25, m: 'matte', c: '#111' });
  b.lathe([[0.04, 0.24], [0.05, 0.22], [0.18, 0.06], [0.2, 0.0], [0.19, 0.0], [0.17, 0.05], [0.045, 0.21]], { m: 'paint', c: '#2f3a33', seg: 24 });
  b.sphere(0.05, { y: 0.06, m: 'glow', c: '#ffe6b0' });
});
def('fluoro_light', { name: 'Ceiling Light', tags: ['common'], deco: true }, (b) => {
  b.box(1.2, 0.06, 0.3, { y: 0.03, m: 'paint', c: '#e9e9e4', bevel: 0.01 });
  b.box(1.12, 0.012, 0.22, { y: -0.002, m: 'glow', c: '#f4f8ff' });
});
def('radiator', { name: 'Radiator', tags: ['common'], deco: true }, (b) => {
  for (let i = 0; i < 12; i++) b.box(0.05, 0.6, 0.1, { x: -0.33 + i * 0.06, y: 0.42, m: 'paint', c: '#e8e5df', bevel: 0.02 });
  b.cyl(0.015, 0.015, 0.75, { y: 0.16, rz: Math.PI / 2, m: 'paint', c: '#dcd8d0' });
  b.cyl(0.015, 0.015, 0.75, { y: 0.68, rz: Math.PI / 2, m: 'paint', c: '#dcd8d0' });
  for (const s of [-1, 1]) b.box(0.04, 0.12, 0.04, { x: s * 0.33, y: 0.06, m: 'paint', c: '#dcd8d0' });
});
def('soccer_ball', { name: 'Soccer Ball', tags: ['common', 'school', 'toys'] }, (b) => {
  b.blob(0.11, { y: 0.11, detail: 1, jitter: 0, m: 'plastic', c: '#f4f4f0', flat: true });
  for (let i = 0; i < 12; i++) { const phi = Math.acos(-1 + (2 * i + 1) / 12), th = Math.PI * (1 + Math.sqrt(5)) * i; b.cyl(0.032, 0.032, 0.01, { x: Math.sin(phi) * Math.cos(th) * 0.106, y: 0.11 + Math.cos(phi) * 0.106, z: Math.sin(phi) * Math.sin(th) * 0.106, rx: phi, ry: -th + Math.PI / 2, rot: 'YXZ', seg: 5, m: 'plastic', c: '#1d1d1f', bevel: 0.002 }); }
});
def('basketball', { name: 'Basketball', tags: ['common', 'school'] }, (b) => {
  b.sphere(0.12, { y: 0.12, m: 'rubber', l: 'leather', c: '#e0752d', seg: 22 });
  b.torus(0.121, 0.003, { y: 0.12, m: 'rubber', c: '#1d1d1f', seg: 32 });
  b.torus(0.121, 0.003, { y: 0.12, rx: Math.PI / 2, m: 'rubber', c: '#1d1d1f', seg: 32 });
  b.torus(0.121, 0.003, { y: 0.12, ry: Math.PI / 2, m: 'rubber', c: '#1d1d1f', seg: 32 });
});
def('wood_bench', { name: 'Bench', tags: ['common', 'camp', 'museum', 'school'] }, (b) => {
  const c = '#9a6a43';
  for (let i = 0; i < 3; i++) b.box(1.4, 0.035, 0.11, { y: 0.44, z: -0.13 + i * 0.13, m: 'wood', c, vary: 0.08 });
  for (const s of [-1, 1]) {
    b.box(0.06, 0.42, 0.06, { x: s * 0.6, y: 0.21, z: 0.12, m: 'iron', c: '#2d2f31' });
    b.box(0.06, 0.42, 0.06, { x: s * 0.6, y: 0.21, z: -0.12, m: 'iron', c: '#2d2f31' });
    b.box(0.05, 0.04, 0.36, { x: s * 0.6, y: 0.4, m: 'iron', c: '#2d2f31' });
  }
});

// ---------------------------------------------------------------- dressing room
def('mirror_stand', { name: 'Standing Mirror', tags: ['common'] }, (b) => {
  const wood = '#6b4226', tilt = -0.08;
  // turned legs + feet
  for (const s of [-1, 1]) {
    b.lathe([[0.03, 0], [0.034, 0.08], [0.022, 0.2], [0.028, 0.5], [0.02, 0.9], [0.026, 1.02], [0.018, 1.06]], { x: s * 0.34, m: 'woodfine', c: wood, seg: 12 });
    b.box(0.07, 0.04, 0.46, { x: s * 0.34, y: 0.02, m: 'woodfine', c: wood, bevel: 0.012 });
    b.sphere(0.03, { x: s * 0.34, y: 1.08, m: 'brass', c: '#d6a640' });
    b.cyl(0.018, 0.018, 0.04, { x: s * 0.315, y: 0.85, rz: Math.PI / 2, m: 'brass', c: '#d6a640' }); // pivot knob
  }
  b.cyl(0.018, 0.018, 0.68, { y: 0.16, rz: Math.PI / 2, m: 'woodfine', c: wood });
  // tilting oval frame with mirror glass
  b.at({ y: 0.85, rx: tilt }, () => {
    b.at({ sx: 0.62, sy: 1.0 }, () => b.torus(0.5, 0.035, { rseg: 10, seg: 40, m: 'woodfine', c: wood }));
    b.at({ sx: 0.6, sy: 0.97 }, () => b.cyl(0.5, 0.5, 0.012, { rx: Math.PI / 2, z: -0.004, m: 'chrome', c: '#e8eef2', seg: 40, bevel: 0.002 }));
    b.at({ sx: 0.6, sy: 0.97 }, () => b.cyl(0.5, 0.5, 0.01, { rx: Math.PI / 2, z: 0.01, m: 'woodpaint', c: '#3b2418', seg: 40, bevel: 0.002 }));
    b.sphere(0.035, { y: 0.52, m: 'woodfine', c: wood }); b.cone(0.022, 0.05, { y: 0.56, m: 'woodfine', c: wood });
  });
});
