import { def, legs4, drawers, bookRow, PAL } from './registry.js';
const T = ['office'];

def('office_desk', { name: 'Office Desk', tags: T }, (b) => {
  const top = '#c9a77c', frame = '#3a3e44';
  b.box(1.4, 0.035, 0.72, { y: 0.74, m: 'woodfine', c: top, bevel: 0.008 });
  b.box(1.4, 0.006, 0.72, { y: 0.7205, m: 'plastic', c: '#2f3236', bevel: 0.002 });
  for (const s of [-1, 1]) {
    b.box(0.04, 0.7, 0.62, { x: s * 0.66, y: 0.36, m: 'steel', c: frame, bevel: 0.01 });
    b.box(0.06, 0.02, 0.66, { x: s * 0.66, y: 0.01, m: 'rubber', c: '#222' });
  }
  b.box(1.26, 0.38, 0.02, { y: 0.48, z: -0.3, m: 'steel', c: frame });
  // pedestal
  b.box(0.42, 0.62, 0.6, { x: 0.42, y: 0.33, z: -0.02, m: 'steel', c: '#4a4f57', bevel: 0.01 });
  drawers(b, 0.42, 0.04, 0.28, 0.4, 0.62, 3, { m: 'steel', c: '#535962', hc: '#c9ccd1' });
  b.cyl(0.03, 0.03, 0.04, { x: -0.55, y: 0.745, z: -0.25, m: 'plastic', c: '#222', caps: 'top' });
});
def('office_chair', { name: 'Office Chair', tags: T }, (b, r) => {
  const base = '#26282c', fab = ['#34507e', '#3d3f45', '#7a2e2e'][Math.floor(r() * 3)];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.at({ ry: a }, () => {
      b.box(0.05, 0.035, 0.27, { y: 0.085, z: 0.13, rx: 0.12, m: 'plastic', c: base });
      b.box(0.03, 0.03, 0.04, { y: 0.07, z: 0.26, m: 'plastic', c: base });
      b.cyl(0.032, 0.032, 0.035, { y: 0.034, z: 0.27, rz: Math.PI / 2, m: 'rubber', c: '#141414' });
    });
  }
  b.cyl(0.055, 0.06, 0.05, { y: 0.1, m: 'plastic', c: base });
  b.cyl(0.036, 0.036, 0.16, { y: 0.2, m: 'plastic', c: base });
  b.cyl(0.022, 0.022, 0.12, { y: 0.32, m: 'chrome' });
  b.box(0.24, 0.035, 0.22, { y: 0.39, m: 'steel', c: '#333' });
  b.box(0.5, 0.085, 0.48, { y: 0.45, m: 'fabric', c: fab, bevel: 0.035 });
  b.box(0.08, 0.32, 0.035, { y: 0.56, z: -0.25, rx: -0.1, m: 'plastic', c: base });
  b.box(0.46, 0.52, 0.08, { y: 0.84, z: -0.29, rx: -0.12, m: 'fabric', c: fab, bevel: 0.035 });
  b.box(0.36, 0.1, 0.03, { y: 0.66, z: -0.255, rx: -0.12, m: 'fabric', c: fab, bevel: 0.012 });
  for (const s of [-1, 1]) {
    b.box(0.035, 0.2, 0.04, { x: s * 0.25, y: 0.56, z: -0.04, m: 'plastic', c: base });
    b.box(0.07, 0.03, 0.25, { x: s * 0.25, y: 0.665, z: 0.0, m: 'rubber', c: '#2a2a2a', bevel: 0.012 });
  }
});
const SCREENS = ['scr_code', 'scr_sheet', 'scr_desktop', 'scr_mail', 'scr_game'];
SCREENS.forEach((scr, i) => def('monitor_' + i, { name: 'Monitor', tags: T }, (b) => {
  b.box(0.22, 0.015, 0.16, { y: 0.0075, m: 'plastic', c: '#1e1f22', bevel: 0.006 });
  b.box(0.05, 0.22, 0.03, { y: 0.12, z: -0.04, rx: 0.08, m: 'plastic', c: '#2a2b2f' });
  b.box(0.56, 0.34, 0.03, { y: 0.32, z: 0.0, rx: -0.05, m: 'plastic', c: '#1a1b1e', bevel: 0.008 });
  b.box(0.52, 0.29, 0.004, { y: 0.327, z: 0.016, rx: -0.05, m: 'screen', c: '#ffffff', tex: scr, bevel: 0.001 });
  b.box(0.3, 0.2, 0.04, { y: 0.32, z: -0.03, rx: -0.05, m: 'plastic', c: '#2a2b2f', bevel: 0.01 });
  b.cyl(0.004, 0.004, 0.003, { y: 0.17, z: 0.02, x: 0.24, rx: Math.PI / 2, m: 'glow', c: '#40ff70' });
}));
def('keyboard', { name: 'Keyboard', tags: T }, (b) => {
  b.box(0.44, 0.022, 0.15, { y: 0.011, rx: 0.04, m: 'plastic', c: '#2b2d31', bevel: 0.006 });
  b.box(0.42, 0.006, 0.13, { y: 0.024, rx: 0.04, m: 'plastic', c: '#ddd', tex: 'keyboard', texFaces: 'top', bevel: 0.001 });
  b.box(0.06, 0.02, 0.1, { x: 0.3, y: 0.01, z: 0.02, m: 'plastic', c: '#2b2d31', bevel: 0.008, sx: 1 });
  b.sphere(0.03, { x: 0.3, y: 0.015, z: 0.02, sx: 0.9, sy: 0.5, sz: 1.5, m: 'plastic', c: '#2b2d31' });
});
def('pc_tower', { name: 'PC Tower', tags: T }, (b) => {
  b.box(0.2, 0.44, 0.45, { y: 0.23, m: 'plastic', c: '#202226', bevel: 0.012 });
  b.box(0.185, 0.42, 0.01, { y: 0.23, z: 0.225, m: 'plastic', c: '#2c2f34', bevel: 0.004 });
  for (let i = 0; i < 2; i++) b.box(0.15, 0.04, 0.012, { y: 0.38 - i * 0.05, z: 0.23, m: 'plastic', c: '#16171a' });
  b.cyl(0.015, 0.015, 0.012, { y: 0.29, z: 0.232, rx: Math.PI / 2, m: 'glow', c: '#5cc8ff' });
  for (let i = 0; i < 8; i++) b.box(0.13, 0.006, 0.006, { y: 0.06 + i * 0.018, z: 0.231, m: 'plastic', c: '#111' });
  b.box(0.004, 0.25, 0.3, { x: 0.101, y: 0.25, m: 'glass', c: '#9ad' });
  for (const s of [-1, 1]) for (const z of [-0.17, 0.17]) b.box(0.03, 0.015, 0.03, { x: s * 0.07, y: 0.0075, z, m: 'rubber', c: '#111' });
});
['#f4f1ea', '#c8423a', '#2f6fb0', '#f2c230', '#3d8b4f'].forEach((c, i) => def('coffee_mug_' + i, { name: 'Coffee Mug', tags: ['office', 'house', 'diner'] }, (b) => {
  b.lathe([[0.04, 0], [0.042, 0.004], [0.043, 0.1], [0.039, 0.1], [0.038, 0.012], [0.0, 0.012]], { m: 'ceramic', c, seg: 22 });
  b.torus(0.028, 0.008, { x: 0.047, y: 0.055, ry: Math.PI / 2, arc: Math.PI, rz: -Math.PI / 2, m: 'ceramic', c });
  b.cyl(0.037, 0.037, 0.004, { y: 0.08, m: 'gloss', c: '#3b2414', caps: 'top' });
}));
def('paper_stack', { name: 'Paper Stack', tags: ['office', 'school'] }, (b, r) => {
  let y = 0;
  for (let i = 0; i < 6; i++) { const h = 0.015 + r() * 0.02; b.box(0.22, h, 0.3, { y: y + h / 2, ry: (r() - 0.5) * 0.15, m: 'paper', c: i % 3 === 0 ? '#f6f1d2' : '#fbfbf7', tex: i === 5 ? 'paper_doc' : undefined, texFaces: 'top', bevel: 0.002 }); y += h; }
  b.box(0.06, 0.06, 0.004, { x: 0.05, y: y + 0.003, rx: -Math.PI / 2, ry: 0.3, m: 'paper', c: '#fff27a', tex: 'sticky', bevel: 0.001 });
});
def('stapler', { name: 'Stapler', tags: T }, (b) => {
  b.box(0.05, 0.015, 0.17, { y: 0.0075, m: 'steel', c: '#222', bevel: 0.004 });
  b.box(0.045, 0.035, 0.16, { y: 0.035, z: -0.005, rx: 0.06, m: 'gloss', c: '#c8423a', bevel: 0.01 });
  b.cyl(0.01, 0.01, 0.05, { y: 0.025, z: -0.075, rz: Math.PI / 2, m: 'chrome' });
});
def('desk_lamp', { name: 'Desk Lamp', tags: ['office', 'house', 'school'] }, (b) => {
  const c = '#e0b43a';
  b.cyl(0.08, 0.09, 0.025, { y: 0.0125, m: 'gloss', c });
  b.sphere(0.018, { y: 0.03, m: 'chrome' });
  b.cyl(0.008, 0.008, 0.3, { y: 0.17, z: -0.04, rx: -0.3, m: 'chrome' });
  b.sphere(0.016, { y: 0.31, z: -0.085, m: 'chrome' });
  b.cyl(0.008, 0.008, 0.26, { y: 0.36, z: 0.03, rx: 1.2, m: 'chrome' });
  b.at({ y: 0.41, z: 0.14, rx: 0.7 }, () => {
    b.lathe([[0.025, 0.07], [0.035, 0.06], [0.08, 0.0], [0.075, 0.0], [0.03, 0.055]], { m: 'gloss', c, seg: 20, rx: Math.PI });
    b.sphere(0.025, { y: -0.02, m: 'glow', c: '#fff2c4' });
  });
});
def('filing_cabinet', { name: 'Filing Cabinet', tags: ['office', 'school'] }, (b) => {
  const c = '#8f969e';
  b.box(0.47, 1.3, 0.62, { y: 0.65, m: 'steel', c, bevel: 0.01 });
  for (let i = 0; i < 4; i++) {
    const y = 0.17 + i * 0.315;
    b.box(0.43, 0.29, 0.02, { y, z: 0.315, m: 'steel', c: '#9aa1a9', bevel: 0.006 });
    b.box(0.14, 0.025, 0.035, { y: y + 0.03, z: 0.335, m: 'chrome' });
    b.box(0.08, 0.04, 0.006, { y: y + 0.09, z: 0.327, m: 'paper', c: '#fff', tex: 'folder_tab', bevel: 0.001 });
  }
});
def('water_cooler', { name: 'Water Cooler', tags: ['office', 'school'] }, (b) => {
  b.box(0.34, 0.95, 0.34, { y: 0.475, m: 'plastic', c: '#ecebe6', bevel: 0.02 });
  b.box(0.2, 0.08, 0.06, { y: 0.78, z: 0.18, m: 'plastic', c: '#cfcfc9' });
  b.box(0.03, 0.04, 0.03, { x: -0.05, y: 0.73, z: 0.2, m: 'plastic', c: '#2f6fd1' });
  b.box(0.03, 0.04, 0.03, { x: 0.05, y: 0.73, z: 0.2, m: 'plastic', c: '#d13a2f' });
  b.box(0.22, 0.02, 0.1, { y: 0.6, z: 0.2, m: 'plastic', c: '#bdbdb6' });
  b.box(0.28, 0.08, 0.004, { y: 0.45, z: 0.171, m: 'paper', c: '#fff', tex: 'cooler_lbl', bevel: 0.001 });
  b.lathe([[0.0, 0.95], [0.04, 0.95], [0.04, 1.0], [0.14, 1.05], [0.145, 1.36], [0.12, 1.42], [0.0, 1.43]], { m: 'ice', c: '#7fc0ea', seg: 24 });
  for (const y of [1.15, 1.26]) b.torus(0.146, 0.006, { y, rx: Math.PI / 2, m: 'ice', c: '#7fc0ea' });
});
def('printer', { name: 'Printer', tags: T }, (b) => {
  b.box(0.48, 0.24, 0.42, { y: 0.12, m: 'plastic', c: '#e9e8e3', bevel: 0.02 });
  b.box(0.46, 0.04, 0.4, { y: 0.26, m: 'plastic', c: '#d8d7d1', bevel: 0.012 });
  b.box(0.3, 0.015, 0.16, { y: 0.15, z: 0.25, rx: -0.15, m: 'plastic', c: '#c9c8c2' });
  b.box(0.21, 0.005, 0.15, { y: 0.162, z: 0.25, rx: -0.15, m: 'paper', c: '#fdfdfb', tex: 'paper_doc', texFaces: 'top' });
  b.box(0.12, 0.05, 0.004, { x: 0.15, y: 0.22, z: 0.212, rx: -0.3, m: 'plastic', c: '#333', tex: 'printer_panel' });
  b.box(0.38, 0.03, 0.02, { y: 0.06, z: 0.21, m: 'plastic', c: '#bcbbb5' });
});
def('photocopier', { name: 'Photocopier', tags: T }, (b) => {
  b.box(0.7, 0.85, 0.62, { y: 0.425, m: 'plastic', c: '#e3e2dc', bevel: 0.02 });
  for (let i = 0; i < 2; i++) { b.box(0.64, 0.22, 0.02, { y: 0.16 + i * 0.25, z: 0.31, m: 'plastic', c: '#d2d1ca', bevel: 0.006 }); b.box(0.2, 0.025, 0.03, { y: 0.24 + i * 0.25, z: 0.33, m: 'plastic', c: '#5d6670' }); }
  b.box(0.72, 0.1, 0.64, { y: 0.9, m: 'plastic', c: '#d2d1ca', bevel: 0.02 });
  b.box(0.66, 0.08, 0.5, { y: 0.98, z: -0.04, rx: -0.04, m: 'plastic', c: '#4a4f57', bevel: 0.015 });
  b.box(0.25, 0.04, 0.14, { x: 0.2, y: 0.97, z: 0.25, rx: -0.4, m: 'plastic', c: '#2d3136' });
  b.box(0.12, 0.05, 0.004, { x: 0.2, y: 0.99, z: 0.31, rx: -0.4, m: 'screen', c: '#fff', tex: 'printer_panel' });
  b.box(0.3, 0.02, 0.2, { x: -0.5, y: 0.7, m: 'plastic', c: '#d2d1ca' });
  b.box(0.22, 0.03, 0.18, { x: -0.48, y: 0.72, m: 'paper', c: '#fafaf7' });
});
def('vending_machine', { name: 'Vending Machine', tags: ['office', 'school', 'space', 'warehouse'] }, (b) => {
  b.box(0.95, 1.85, 0.8, { y: 0.925, m: 'paint', c: '#2f3236', bevel: 0.02 });
  b.box(0.88, 1.6, 0.02, { y: 1.0, z: 0.405, m: 'screen', c: '#ffffff', e: 0.35, tex: 'vending_front', bevel: 0.004 });
  b.box(0.6, 1.28, 0.012, { x: -0.11, y: 1.08, z: 0.42, m: 'glass', c: '#cfe8ff' });
  b.box(0.95, 0.06, 0.82, { y: 1.88, m: 'paint', c: '#c0392b', bevel: 0.015 });
  b.box(0.9, 0.04, 0.8, { y: 0.02, m: 'rubber', c: '#111' });
});
def('desk_phone', { name: 'Desk Phone', tags: T }, (b) => {
  b.box(0.2, 0.05, 0.18, { y: 0.03, rx: -0.15, m: 'plastic', c: '#2b2d31', bevel: 0.012 });
  b.box(0.07, 0.004, 0.07, { x: 0.04, y: 0.06, z: 0.02, rx: -0.15, m: 'plastic', c: '#ddd', tex: 'phone_pad', texFaces: 'top' });
  b.capsule(0.022, 0.16, { x: -0.06, y: 0.075, rx: Math.PI / 2, m: 'plastic', c: '#2b2d31' });
  b.tube([[-0.09, 0.05, 0.07], [-0.13, 0.02, 0.1], [-0.12, 0.01, 0.0], [-0.1, 0.02, -0.09]], 0.004, { m: 'plastic', c: '#2b2d31' });
});
def('binder_shelf', { name: 'Low Shelf', tags: ['office', 'school'] }, (b, r) => {
  const c = '#cdb38f';
  b.box(1.2, 0.025, 0.36, { y: 0.0125, m: 'woodfine', c });
  b.box(1.2, 0.025, 0.36, { y: 0.4, m: 'woodfine', c });
  b.box(1.2, 0.025, 0.36, { y: 0.8, m: 'woodfine', c });
  for (const s of [-1, 1]) b.box(0.025, 0.81, 0.36, { x: s * 0.59, y: 0.405, m: 'woodfine', c });
  b.box(1.18, 0.78, 0.01, { y: 0.405, z: -0.175, m: 'woodfine', c: '#b89c78' });
  const cols = ['#2f6fb0', '#c8423a', '#3d8b4f', '#f2c230', '#222', '#7a5aa8'];
  for (const y of [0.025, 0.4125]) { let x = -0.56; while (x < 0.5) { const t = 0.05 + r() * 0.02; b.box(t, 0.32, 0.28, { x: x + t / 2, y: y + 0.16, m: 'plastic', c: cols[Math.floor(r() * cols.length)], bevel: 0.004 }); b.box(0.02, 0.1, 0.004, { x: x + t / 2, y: y + 0.18, z: 0.141, m: 'paper', c: '#fff' }); x += t + 0.004; if (r() < 0.1) x += 0.08; } }
});
def('flip_chart', { name: 'Flip Chart', tags: ['office', 'school'] }, (b) => {
  for (const s of [-1, 1]) b.cyl(0.012, 0.012, 1.7, { x: s * 0.3, y: 0.83, z: 0.08, rx: -0.12, m: 'steel', c: '#999' });
  b.cyl(0.012, 0.012, 1.6, { y: 0.78, z: -0.25, rx: 0.25, m: 'steel', c: '#999' });
  b.box(0.7, 0.9, 0.02, { y: 1.2, z: 0.0, rx: -0.12, m: 'paper', c: '#fdfdfb', tex: 'whiteboard', bevel: 0.002 });
  b.box(0.72, 0.04, 0.05, { y: 1.66, z: -0.05, rx: -0.12, m: 'plastic', c: '#333' });
  b.box(0.66, 0.03, 0.06, { y: 0.74, z: 0.07, rx: -0.12, m: 'plastic', c: '#555' });
});
def('coat_rack', { name: 'Coat Rack', tags: ['office', 'house', 'manor'] }, (b) => {
  const c = '#5e3c26';
  b.cyl(0.025, 0.03, 1.75, { y: 0.875, m: 'woodfine', c });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; b.cyl(0.018, 0.012, 0.32, { x: Math.sin(a) * 0.14, y: 0.08, z: Math.cos(a) * 0.14, rx: Math.cos(a) * 1.2, rz: -Math.sin(a) * 1.2, m: 'woodfine', c }); b.cyl(0.01, 0.01, 0.14, { x: Math.sin(a) * 0.06, y: 1.62, z: Math.cos(a) * 0.06, rx: Math.cos(a) * 0.9, rz: -Math.sin(a) * 0.9, m: 'woodfine', c }); }
  b.sphere(0.04, { y: 1.77, m: 'woodfine', c });
  b.capsule(0.14, 0.4, { x: 0.12, y: 1.25, z: 0.05, rz: 0.1, sz: 0.5, m: 'fabric', c: '#8a6b4a' });
  b.sphere(0.12, { x: -0.1, y: 1.66, m: 'fabric', c: '#2f3a5a', sy: 0.6 });
});
def('conference_table', { name: 'Conference Table', tags: T }, (b) => {
  b.box(2.4, 0.05, 1.1, { y: 0.74, m: 'woodfine', c: '#6a432b', bevel: 0.02 });
  for (const s of [-1, 1]) { b.box(0.12, 0.7, 0.7, { x: s * 0.8, y: 0.36, m: 'steel', c: '#2f3236', bevel: 0.01 }); b.box(0.3, 0.02, 0.8, { x: s * 0.8, y: 0.01, m: 'steel', c: '#2f3236' }); }
  b.box(0.3, 0.01, 0.2, { y: 0.77, m: 'plastic', c: '#222' });
});
def('coffee_machine', { name: 'Coffee Machine', tags: ['office', 'diner', 'house'] }, (b) => {
  b.box(0.26, 0.36, 0.3, { y: 0.18, m: 'plastic', c: '#2b2d31', bevel: 0.015 });
  b.box(0.27, 0.06, 0.32, { y: 0.39, m: 'chrome' });
  b.box(0.2, 0.05, 0.12, { y: 0.025, z: 0.11, m: 'chrome' });
  b.lathe([[0.0, 0.0], [0.06, 0.0], [0.065, 0.1], [0.055, 0.14], [0.0, 0.14]], { y: 0.05, z: 0.09, m: 'glass', c: '#cde' });
  b.cyl(0.06, 0.06, 0.05, { y: 0.1, z: 0.09, m: 'gloss', c: '#2a160c' });
  b.box(0.1, 0.03, 0.05, { y: 0.22, z: 0.08, m: 'plastic', c: '#111' });
  b.cyl(0.008, 0.008, 0.01, { x: 0.09, y: 0.3, z: 0.152, rx: Math.PI / 2, m: 'glow', c: '#ff4a2a' });
});
def('paper_shredder', { name: 'Shredder', tags: T }, (b) => {
  b.box(0.36, 0.5, 0.26, { y: 0.25, m: 'plastic', c: '#2d3035', bevel: 0.015 });
  b.box(0.38, 0.08, 0.28, { y: 0.54, m: 'plastic', c: '#1f2125', bevel: 0.012 });
  b.box(0.24, 0.01, 0.02, { y: 0.585, m: 'plastic', c: '#000' });
  b.box(0.3, 0.3, 0.005, { y: 0.24, z: 0.131, m: 'glass', c: '#9ab' });
  for (let i = 0; i < 4; i++) b.blob(0.05, { x: -0.08 + i * 0.05, y: 0.1 + (i % 2) * 0.04, z: 0.05, m: 'paper', c: '#f2f2ee', jitter: 0.4 });
});
def('whiteboard_wall', { name: 'Whiteboard', tags: ['office', 'school'], deco: true, wall: true }, (b) => {
  b.box(1.6, 1.0, 0.03, { y: 0.5, m: 'steel', c: '#c9ccd1', bevel: 0.01 });
  b.box(1.54, 0.94, 0.006, { y: 0.5, z: 0.016, m: 'gloss', c: '#fff', tex: 'whiteboard', bevel: 0.001 });
  b.box(1.0, 0.03, 0.06, { y: 0.0, z: 0.03, m: 'steel', c: '#c9ccd1' });
  for (const [x, c] of [[-0.2, '#2244aa'], [-0.1, '#c22'], [0.0, '#2a8a3a']]) b.cyl(0.008, 0.008, 0.11, { x, y: 0.025, z: 0.04, rz: Math.PI / 2, m: 'plastic', c });
});
['poster_team', 'poster_cat', 'poster_graph'].forEach((t) => def(t, { name: 'Poster', tags: ['office', 'school'], deco: true, wall: true }, (b) => {
  b.box(0.52, 0.72, 0.02, { y: 0.36, m: 'woodfine', c: '#222', bevel: 0.006 });
  b.box(0.48, 0.68, 0.004, { y: 0.36, z: 0.011, m: 'paper', c: '#fff', tex: t, bevel: 0.001 });
}));
def('calendar_wall', { name: 'Calendar', tags: ['office', 'house'], deco: true, wall: true }, (b) => {
  b.box(0.3, 0.42, 0.006, { y: 0.21, m: 'paper', c: '#fff', tex: 'calendar', bevel: 0.001 });
  for (const x of [-0.08, 0, 0.08]) b.torus(0.008, 0.0025, { x, y: 0.42, ry: Math.PI / 2, m: 'chrome' });
});
def('exit_sign', { name: 'Exit Sign', tags: ['common'], deco: true, wall: true }, (b) => {
  b.box(0.42, 0.18, 0.06, { y: 0.09, m: 'plastic', c: '#eee', bevel: 0.01 });
  b.box(0.38, 0.14, 0.004, { y: 0.09, z: 0.031, m: 'screen', c: '#fff', tex: 'sign_exit', e: 0.6 });
});
