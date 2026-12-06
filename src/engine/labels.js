// Procedurally painted label atlas: product packaging, screens, posters, books, signs...
// Layout (packing) is pure data so it can run in Node; drawing needs a 2D canvas (browser only).
import { mulberry32, hashStr } from '../shared/rng.js';

export const ATLAS_W = 2048;
export const ATLAS_H = 4096;
const DEFS = [];
function L(name, w, h, draw) { DEFS.push({ name, w, h, draw }); }

// ---------------------------------------------------------------- helpers
const FONT = '"Trebuchet MS", "Segoe UI", "DejaVu Sans", Arial, sans-serif';
const FONT_B = '"Arial Black", "Segoe UI Black", "DejaVu Sans", Arial, sans-serif';
const FONT_S = 'Georgia, "Times New Roman", "DejaVu Serif", serif';
const FONT_M = '"Courier New", "DejaVu Sans Mono", monospace';

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fillBg(c, w, h, col) { c.fillStyle = col; c.fillRect(0, 0, w, h); }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function text(c, s, x, y, size, col, opts = {}) {
  c.save();
  c.font = `${opts.weight || 'bold'} ${size}px ${opts.font || FONT}`;
  c.textAlign = opts.align || 'center'; c.textBaseline = opts.base || 'middle';
  if (opts.maxW) { const m = c.measureText(s).width; if (m > opts.maxW) { const k = opts.maxW / m; c.translate(x, y); c.scale(k, 1); x = 0; y = 0; } }
  if (opts.rot) { c.translate(x, y); c.rotate(opts.rot); x = 0; y = 0; }
  if (opts.stroke) { c.lineJoin = 'round'; c.lineWidth = opts.strokeW || size * 0.18; c.strokeStyle = opts.stroke; c.strokeText(s, x, y); }
  if (opts.shadow) { c.fillStyle = opts.shadow; c.fillText(s, x + size * 0.06, y + size * 0.06); }
  c.fillStyle = col; c.fillText(s, x, y);
  c.restore();
}
function circle(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function star(c, x, y, r, col, n = 5, inner = 0.45) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n; const rr2 = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  c.closePath(); c.fillStyle = col; c.fill();
}
function burst(c, x, y, r, col, n = 14) { star(c, x, y, r, col, n, 0.78); }
function barcode(c, x, y, w, h, seed = 1) {
  const r = mulberry32(seed); c.fillStyle = '#fff'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  let px = x; c.fillStyle = '#111';
  while (px < x + w) { const bw = 1 + Math.floor(r() * 3); if (r() > 0.45) c.fillRect(px, y, bw, h); px += bw + 1; }
}
function lines(c, x, y, w, h, n, col, rng, lw = 2) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) { const ww = w * (0.5 + rng() * 0.5); c.fillRect(x, y + i * (h / n), ww, lw); }
}
function noiseFill(c, w, h, amt, seed) {
  const r = mulberry32(seed); c.save();
  for (let i = 0; i < w * h * 0.04; i++) { c.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${amt * r()})`; c.fillRect(r() * w, r() * h, 1.5, 1.5); }
  c.restore();
}
function mountainScene(c, w, h, rng, pal) {
  c.fillStyle = grad(c, 0, 0, 0, h, pal.sky); c.fillRect(0, 0, w, h);
  circle(c, w * (0.2 + rng() * 0.6), h * (0.2 + rng() * 0.15), h * 0.09, pal.sun);
  for (let layer = 0; layer < 3; layer++) {
    c.beginPath(); c.moveTo(0, h);
    const base = h * (0.45 + layer * 0.13);
    for (let x = 0; x <= w; x += w / 8) c.lineTo(x, base - rng() * h * (0.25 - layer * 0.06));
    c.lineTo(w, h); c.closePath(); c.fillStyle = pal.hills[layer]; c.fill();
  }
  for (let i = 0; i < 6; i++) { const tx = rng() * w, ty = h * (0.78 + rng() * 0.15), s = h * (0.06 + rng() * 0.05); c.beginPath(); c.moveTo(tx, ty - s * 2); c.lineTo(tx - s * 0.7, ty); c.lineTo(tx + s * 0.7, ty); c.closePath(); c.fillStyle = pal.tree; c.fill(); }
}
function paintStrokes(c, w, h, rng, alpha = 0.08) {
  c.save(); c.globalAlpha = alpha;
  for (let i = 0; i < 120; i++) { c.strokeStyle = rng() > 0.5 ? '#fff' : '#000'; c.lineWidth = 1 + rng() * 3; c.beginPath(); const x = rng() * w, y = rng() * h; c.moveTo(x, y); c.lineTo(x + (rng() - 0.5) * 20, y + (rng() - 0.5) * 8); c.stroke(); }
  c.restore();
}
function catFace(c, x, y, s, col, eye = '#f6d64a') {
  c.fillStyle = col;
  c.beginPath(); c.moveTo(x - s * 0.9, y - s * 0.2); c.lineTo(x - s * 0.75, y - s * 1.1); c.lineTo(x - s * 0.25, y - s * 0.75); c.lineTo(x + s * 0.25, y - s * 0.75); c.lineTo(x + s * 0.75, y - s * 1.1); c.lineTo(x + s * 0.9, y - s * 0.2); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(x, y, s, s * 0.82, 0, 0, Math.PI * 2); c.fill();
  circle(c, x - s * 0.38, y - s * 0.1, s * 0.18, eye); circle(c, x + s * 0.38, y - s * 0.1, s * 0.18, eye);
  c.fillStyle = '#111'; c.fillRect(x - s * 0.41, y - s * 0.25, s * 0.06, s * 0.3); c.fillRect(x + s * 0.35, y - s * 0.25, s * 0.06, s * 0.3);
  c.fillStyle = '#e98a9a'; c.beginPath(); c.moveTo(x - s * 0.1, y + s * 0.15); c.lineTo(x + s * 0.1, y + s * 0.15); c.lineTo(x, y + s * 0.27); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = Math.max(1, s * 0.04);
  for (const d of [-1, 1]) for (const k of [-0.1, 0.05]) { c.beginPath(); c.moveTo(x + d * s * 0.25, y + s * (0.25 + k)); c.lineTo(x + d * s * 1.05, y + s * (0.18 + k * 2)); c.stroke(); }
}

// ---------------------------------------------------------------- packaging
const CEREALS = [
  ['cereal_a', 'CRUNCH-O\'s', '#f2c230', '#c7362b', 'ring'],
  ['cereal_b', 'CHOCO BOMBS', '#6b3b22', '#f7b733', 'ball'],
  ['cereal_c', 'OAT CLOUDS', '#7fc4e8', '#ffffff', 'cloud'],
  ['cereal_d', 'ROCKET FLAKES', '#2e3f8f', '#ff7b39', 'rocket'],
  ['cereal_e', 'BRAN BRICK', '#8a6a3d', '#f4e3b5', 'brick'],
];
for (const [name, title, bg, fg, kind] of CEREALS) {
  L(name, 128, 176, (c, w, h, r) => {
    fillBg(c, w, h, bg);
    c.fillStyle = grad(c, 0, 0, w, h, ['rgba(255,255,255,.25)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.25)']); c.fillRect(0, 0, w, h);
    burst(c, w * 0.5, h * 0.62, 38, 'rgba(255,255,255,.35)', 18);
    // bowl
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(w / 2, h * 0.7, 40, 14, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e8e8e8'; c.beginPath(); c.moveTo(w / 2 - 40, h * 0.7); c.quadraticCurveTo(w / 2, h * 0.98, w / 2 + 40, h * 0.7); c.fill();
    for (let i = 0; i < 14; i++) {
      const x = w / 2 + (r() - 0.5) * 66, y = h * 0.66 + (r() - 0.5) * 12;
      if (kind === 'ring') { c.strokeStyle = r() > 0.5 ? '#e8a23a' : '#d9532c'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 4, 0, 7); c.stroke(); }
      else if (kind === 'ball') circle(c, x, y, 4, '#4a2612');
      else if (kind === 'cloud') circle(c, x, y, 4.5, '#f4e4c1');
      else if (kind === 'rocket') { c.fillStyle = '#e9b45a'; c.fillRect(x - 4, y - 2, 8, 4); }
      else { c.fillStyle = '#6e4c26'; c.fillRect(x - 4, y - 3, 8, 5); }
    }
    text(c, title.split(' ')[0], w / 2, 34, 26, fg, { stroke: 'rgba(0,0,0,.55)', font: FONT_B, maxW: w - 12 });
    if (title.split(' ')[1]) text(c, title.split(' ')[1], w / 2, 60, 18, '#fff', { stroke: 'rgba(0,0,0,.45)', font: FONT_B, maxW: w - 16 });
    c.fillStyle = '#fff'; rr(c, 6, h - 26, 44, 18, 4); c.fill(); text(c, 'NEW!', 28, h - 17, 11, '#c22', {});
    star(c, w - 22, 90, 14, '#ffe14d', 5);
  });
}
L('cereal_side', 96, 176, (c, w, h, r) => {
  fillBg(c, w, h, '#f3ead6'); text(c, 'Nutrition', w / 2, 16, 12, '#222');
  c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { c.fillRect(8, 30 + i * 10, w - 16, 1); c.fillRect(8, 33 + i * 10, (w - 16) * (0.3 + r() * 0.6), 4); }
  barcode(c, 14, h - 34, w - 28, 22, 5);
});
const CANS = [
  ['soup_a', 'TOMATO', '#c8322b', '#f3efe6', 'MAMA ROSA'],
  ['soup_b', 'CHICKEN', '#e8c24a', '#7b2d1e', 'CHUNKY'],
  ['soup_c', 'BEANS', '#3b6db0', '#ffe08a', 'BONANZA'],
  ['soda_red', 'FIZZ!', '#d62a2a', '#ffffff', 'COLA'],
  ['soda_blue', 'BOLT', '#2251b5', '#9fe3ff', 'ENERGY'],
  ['soda_green', 'LIME JOLT', '#3fa34d', '#f8ff9b', 'SODA'],
  ['soda_orange', 'ORANGE POP', '#f08a24', '#fff', 'SODA'],
  ['beans_can', 'BAKED BEANS', '#2d7a6e', '#f7d58b', 'CAMP'],
  ['paint_can', 'PAINT', '#ececec', '#2b5fb0', 'SPLASH'],
];
for (const [name, title, bg, fg, sub] of CANS) {
  L(name, 256, 96, (c, w, h) => {
    fillBg(c, w, h, bg);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 10, w, 6); c.fillRect(0, h - 16, w, 6);
    for (let k = 0; k < 2; k++) {
      const ox = k * w / 2;
      text(c, sub, ox + w / 4, 28, 13, fg, { font: FONT, maxW: w / 2 - 20 });
      text(c, title, ox + w / 4, 56, 24, fg, { font: FONT_B, stroke: 'rgba(0,0,0,.3)', maxW: w / 2 - 14 });
    }
    c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0, 0, w, 3); c.fillRect(0, h - 3, w, 3);
  });
}
const BOTTLES = [
  ['ketchup', 'KETCHY', '#b81d1d', '#fff'], ['mustard', 'YELLO', '#e3b512', '#6b3a10'],
  ['water_lbl', 'PURE', '#4fa8e0', '#fff'], ['shampoo', 'SUDZ', '#c06bc9', '#fff'],
  ['grog', 'FIZZY GROG', '#6b4a2a', '#f0d38a'], ['potion_red', 'VIGOR', '#7d1f2f', '#f5e1b8'],
  ['potion_green', 'TOXIC', '#244d24', '#b6ff6b'], ['potion_blue', 'MANA', '#1d2e6b', '#9fd3ff'],
  ['oil_lbl', 'OLIVE', '#4b5e1e', '#e8d77a'], ['sauce_lbl', 'HOT!', '#3a3a3a', '#ff4d2e'],
];
for (const [name, title, bg, fg] of BOTTLES) {
  L(name, 160, 72, (c, w, h) => {
    fillBg(c, w, h, bg);
    c.strokeStyle = fg; c.lineWidth = 2; rr(c, 6, 6, w / 2 - 12, h - 12, 8); c.stroke();
    text(c, title, w / 4, h / 2, 18, fg, { font: FONT_B, maxW: w / 2 - 22 });
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(w / 2 + 10, 16, w / 2 - 20, 3); c.fillRect(w / 2 + 10, 26, w / 2 - 30, 3); c.fillRect(w / 2 + 10, 36, w / 2 - 25, 3);
  });
}
L('milk_carton', 96, 144, (c, w, h) => {
  fillBg(c, w, h, '#fbfbf7'); c.fillStyle = '#2f7fd1'; c.fillRect(0, h * 0.55, w, h * 0.45);
  c.fillStyle = '#fbfbf7'; c.beginPath(); c.moveTo(0, h * 0.55); for (let x = 0; x <= w; x += 12) c.quadraticCurveTo(x + 6, h * 0.62, x + 12, h * 0.55); c.fill();
  text(c, 'MOO', w / 2, 30, 26, '#2f7fd1', { font: FONT_B }); text(c, 'FRESH', w / 2, 54, 14, '#2f7fd1');
  // cow spots
  c.fillStyle = '#222'; c.beginPath(); c.ellipse(28, 88, 10, 7, 0.4, 0, 7); c.fill(); c.beginPath(); c.ellipse(66, 100, 8, 5, -0.3, 0, 7); c.fill();
  text(c, '1L', w / 2, h - 18, 18, '#fff');
});
L('juice_box', 80, 112, (c, w, h) => { fillBg(c, w, h, '#ffb02e'); circle(c, w / 2, h * 0.55, 24, '#ff7a1a'); circle(c, w / 2 - 6, h * 0.5, 6, 'rgba(255,255,255,.5)'); c.fillStyle = '#3d8b2d'; c.beginPath(); c.ellipse(w / 2 + 10, h * 0.33, 10, 5, -0.5, 0, 7); c.fill(); text(c, 'OJ!', w / 2, 18, 18, '#fff', { stroke: '#c45a00' }); });
L('chips', 128, 160, (c, w, h, r) => {
  fillBg(c, w, h, '#e23b2e'); c.fillStyle = grad(c, 0, 0, w, 0, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.2)', 'rgba(0,0,0,.25)']); c.fillRect(0, 0, w, h);
  burst(c, w / 2, h * 0.36, 40, '#ffd23f', 16); text(c, 'KRINKLES', w / 2, h * 0.36, 20, '#c22', { font: FONT_B, maxW: 76 });
  for (let i = 0; i < 6; i++) { c.fillStyle = '#f4c25b'; c.beginPath(); c.ellipse(30 + r() * 70, 110 + r() * 30, 14, 9, r() * 3, 0, 7); c.fill(); c.strokeStyle = '#d99a2b'; c.stroke(); }
  text(c, 'ORIGINAL', w / 2, h - 10, 11, '#fff');
});
L('cookie_box', 160, 96, (c, w, h, r) => { fillBg(c, w, h, '#2f5ca8'); for (let i = 0; i < 3; i++) { circle(c, 30 + i * 32, 60, 18, '#c98b47'); for (let k = 0; k < 4; k++) circle(c, 22 + i * 32 + r() * 16, 52 + r() * 16, 3, '#4a2612'); } text(c, 'CHOCO CHUNKS', w / 2, 22, 18, '#fff', { font: FONT_B, maxW: w - 10 }); });
L('detergent', 112, 144, (c, w, h) => { fillBg(c, w, h, '#ff7a1a'); circle(c, w / 2, h * 0.5, 40, '#fff'); for (let i = 0; i < 3; i++) { c.strokeStyle = ['#2b8ce0', '#f2c12e', '#e03b3b'][i]; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h * 0.5, 30 - i * 9, 0.3, 5.5); c.stroke(); } text(c, 'SPARKLO', w / 2, 20, 20, '#fff', { font: FONT_B, stroke: '#b84a00', maxW: w - 8 }); });
L('pizza_top', 192, 192, (c, w, h) => { fillBg(c, w, h, '#f1e3c6'); c.strokeStyle = '#c0392b'; c.lineWidth = 6; rr(c, 14, 14, w - 28, h - 28, 12); c.stroke(); circle(c, w / 2, h / 2 - 10, 46, '#c0392b'); circle(c, w / 2, h / 2 - 10, 38, '#f3c053'); for (const [x, y] of [[-14, -14], [12, -4], [-4, 14], [18, 16]]) circle(c, w / 2 + x, h / 2 - 10 + y, 7, '#b0332a'); text(c, 'PIZZA PRONTO', w / 2, h - 42, 20, '#c0392b', { font: FONT_B }); text(c, 'HOT & FAST', w / 2, h - 22, 12, '#333'); });
L('fries_box', 96, 96, (c, w, h) => { fillBg(c, w, h, '#d42a2a'); circle(c, w / 2, h / 2, 26, '#ffd23f'); text(c, 'F', w / 2, h / 2 + 2, 32, '#d42a2a', { font: FONT_B }); });
L('cup_logo', 192, 96, (c, w, h) => { fillBg(c, w, h, '#ffffff'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e03c3c' : '#ffffff'; c.fillRect(i * w / 6, 0, w / 6, h); } c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, 30, 28, w - 60, 40, 20); c.fill(); text(c, 'BIG SIP', w / 2, 48, 20, '#e03c3c', { font: FONT_B }); });
L('coffee_bag', 96, 128, (c, w, h) => { fillBg(c, w, h, '#3b2a20'); c.fillStyle = '#c99a5a'; rr(c, 10, 40, w - 20, 60, 6); c.fill(); text(c, 'BEANZ', w / 2, 60, 18, '#3b2a20', { font: FONT_B }); text(c, 'DARK ROAST', w / 2, 84, 10, '#3b2a20'); for (let i = 0; i < 3; i++) { c.fillStyle = '#7a4a2a'; c.beginPath(); c.ellipse(28 + i * 20, 22, 7, 5, 0.5, 0, 7); c.fill(); } });
L('price_tag', 64, 32, (c, w, h) => { fillBg(c, w, h, '#ffeb3b'); text(c, '$' + (1 + Math.floor(Math.random() * 9)) + '.99', w / 2, h / 2, 18, '#c00', { font: FONT_B }); });
L('barcode', 64, 32, (c, w, h) => barcode(c, 4, 4, w - 8, h - 8, 7));
L('flour_bag', 128, 160, (c, w, h) => { fillBg(c, w, h, '#efe7d6'); c.fillStyle = '#d9a441'; for (let i = 0; i < 5; i++) { c.save(); c.translate(w / 2, h * 0.55); c.rotate(-0.6 + i * 0.3); c.beginPath(); c.ellipse(0, -30, 6, 18, 0, 0, 7); c.fill(); c.restore(); } text(c, 'FLOUR', w / 2, 28, 24, '#7a4a1a', { font: FONT_B }); text(c, '5 LB', w / 2, h - 18, 14, '#7a4a1a'); });
L('sack_print', 128, 160, (c, w, h) => { fillBg(c, w, h, '#c8ad7f'); c.strokeStyle = '#5a3b20'; c.lineWidth = 3; rr(c, 14, 30, w - 28, 70, 6); c.stroke(); text(c, 'RICE', w / 2, 58, 26, '#5a3b20', { font: FONT_B }); text(c, '25 KG', w / 2, 84, 14, '#5a3b20'); noiseFill(c, w, h, 0.15, 3); });
L('egg_carton', 160, 64, (c, w, h) => { fillBg(c, w, h, '#d8cdbb'); text(c, 'FARM EGGS', w / 2, h / 2, 22, '#7a5a2a', { font: FONT_B }); });

// ---------------------------------------------------------------- signs
L('sign_exit', 160, 64, (c, w, h) => { fillBg(c, w, h, '#1f8f43'); c.strokeStyle = '#fff'; c.lineWidth = 3; rr(c, 4, 4, w - 8, h - 8, 6); c.stroke(); text(c, 'EXIT', w * 0.42, h / 2 + 1, 34, '#fff', { font: FONT_B }); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w - 40, h / 2 - 12); c.lineTo(w - 18, h / 2); c.lineTo(w - 40, h / 2 + 12); c.fill(); });
L('sign_wet', 128, 160, (c, w, h) => { fillBg(c, w, h, '#f6c90e'); c.fillStyle = '#111'; c.beginPath(); c.moveTo(w / 2, 18); c.lineTo(w - 18, 86); c.lineTo(18, 86); c.closePath(); c.fill(); c.fillStyle = '#f6c90e'; c.beginPath(); c.moveTo(w / 2, 30); c.lineTo(w - 28, 80); c.lineTo(28, 80); c.closePath(); c.fill(); text(c, '!', w / 2, 62, 30, '#111', { font: FONT_B }); text(c, 'CAUTION', w / 2, 108, 20, '#111', { font: FONT_B }); text(c, 'WET FLOOR', w / 2, 132, 16, '#111'); });
L('sign_open', 160, 64, (c, w, h) => { fillBg(c, w, h, '#151515'); text(c, 'OPEN', w / 2, h / 2, 40, '#ff3d6e', { font: FONT_B, stroke: 'rgba(255,61,110,.35)', strokeW: 10 }); });
L('sign_sale', 160, 96, (c, w, h) => { fillBg(c, w, h, '#e8312f'); burst(c, w - 34, 30, 26, '#ffe14d'); text(c, '50%', w - 34, 30, 16, '#c00', { font: FONT_B }); text(c, 'SALE', w * 0.4, h / 2 + 4, 42, '#fff', { font: FONT_B, shadow: 'rgba(0,0,0,.3)' }); });
L('sign_aisle', 192, 64, (c, w, h, r) => { fillBg(c, w, h, '#1d5fa8'); circle(c, 30, h / 2, 20, '#fff'); text(c, String(1 + Math.floor(r() * 9)), 30, h / 2 + 1, 24, '#1d5fa8', { font: FONT_B }); text(c, 'SNACKS · DRINKS', 112, h / 2, 16, '#fff', { maxW: 140 }); });
L('sign_caution', 160, 112, (c, w, h) => { fillBg(c, w, h, '#ffd400'); c.fillStyle = '#111'; c.fillRect(0, 0, w, 26); text(c, 'CAUTION', w / 2, 14, 20, '#ffd400', { font: FONT_B }); text(c, 'FORKLIFT', w / 2, 56, 24, '#111', { font: FONT_B }); text(c, 'TRAFFIC', w / 2, 84, 20, '#111', { font: FONT_B }); });
L('hazard_diamond', 96, 96, (c, w, h) => { fillBg(c, w, h, 'rgba(0,0,0,0)'); c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(Math.PI / 4); c.fillStyle = '#e8352b'; c.fillRect(-30, -30, 60, 60); c.strokeStyle = '#111'; c.lineWidth = 3; c.strokeRect(-26, -26, 52, 52); c.restore(); text(c, '3', w / 2, h / 2 - 8, 22, '#111', { font: FONT_B }); c.fillStyle = '#111'; c.beginPath(); c.moveTo(w / 2, h / 2 + 4); c.quadraticCurveTo(w / 2 + 12, h / 2 + 22, w / 2, h / 2 + 28); c.quadraticCurveTo(w / 2 - 12, h / 2 + 22, w / 2, h / 2 + 4); c.fill(); });
L('fragile', 160, 64, (c, w, h) => { fillBg(c, w, h, '#c8a06a'); text(c, 'FRAGILE', w / 2, h / 2 - 6, 30, '#b32020', { font: FONT_B, rot: -0.04 }); text(c, 'HANDLE WITH CARE', w / 2, h - 12, 11, '#b32020'); c.strokeStyle = '#b32020'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10); });
L('this_side_up', 96, 96, (c, w, h) => { fillBg(c, w, h, '#c8a06a'); c.fillStyle = '#2a2a2a'; for (const x of [30, 64]) { c.fillRect(x - 4, 36, 8, 34); c.beginPath(); c.moveTo(x - 14, 40); c.lineTo(x, 18); c.lineTo(x + 14, 40); c.fill(); } c.fillRect(16, 76, 64, 5); });
L('ship_label', 128, 96, (c, w, h, r) => { fillBg(c, w, h, '#fdfdfb'); c.fillStyle = '#111'; c.fillRect(6, 6, w - 12, 14); text(c, 'PRIORITY', w / 2, 13, 11, '#fff'); lines(c, 10, 28, w - 20, 34, 4, '#333', r, 3); barcode(c, 12, h - 28, w - 24, 20, 11); });
L('container_logo', 384, 128, (c, w, h) => { fillBg(c, w, h, 'rgba(0,0,0,0)'); c.clearRect(0, 0, w, h); text(c, 'OCEANIX', w / 2 + 20, h / 2, 74, '#f4f4f0', { font: FONT_B }); c.strokeStyle = '#f4f4f0'; c.lineWidth = 8; c.beginPath(); c.arc(42, h / 2, 26, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(16, h / 2); c.quadraticCurveTo(42, h / 2 - 20, 68, h / 2); c.stroke(); });
L('krate_logo', 192, 96, (c, w, h) => { c.clearRect(0, 0, w, h); text(c, 'KRATE·CO', w / 2, h / 2, 34, 'rgba(30,20,10,.85)', { font: FONT_B }); c.strokeStyle = 'rgba(30,20,10,.85)'; c.lineWidth = 4; c.strokeRect(6, 14, w - 12, h - 28); });
L('flammable', 128, 128, (c, w, h) => { fillBg(c, w, h, '#ffcc00'); c.fillStyle = '#111'; c.save(); c.translate(w / 2, h / 2); c.rotate(Math.PI / 4); c.strokeStyle = '#111'; c.lineWidth = 5; c.strokeRect(-36, -36, 72, 72); c.restore(); c.fillStyle = '#d32'; c.beginPath(); c.moveTo(w / 2, 34); c.quadraticCurveTo(w / 2 + 26, 64, w / 2 + 8, 86); c.quadraticCurveTo(w / 2, 70, w / 2 - 6, 86); c.quadraticCurveTo(w / 2 - 26, 62, w / 2, 34); c.fill(); text(c, 'FLAMMABLE', w / 2, h - 10, 12, '#111', { font: FONT_B }); });
L('o2_label', 128, 64, (c, w, h) => { fillBg(c, w, h, '#f2f2f2'); c.fillStyle = '#2e7d32'; c.fillRect(0, 0, 30, h); text(c, 'O₂', 78, h / 2, 34, '#2e7d32', { font: FONT_B }); });
L('sign_bears', 192, 128, (c, w, h) => { fillBg(c, w, h, '#5b3a1f'); c.strokeStyle = '#f0d9a8'; c.lineWidth = 4; rr(c, 6, 6, w - 12, h - 12, 8); c.stroke(); text(c, 'BEWARE OF', w / 2, 36, 20, '#f0d9a8', { font: FONT_B }); text(c, 'BEARS', w / 2, 72, 38, '#f0d9a8', { font: FONT_B }); text(c, '(and hunters)', w / 2, 104, 14, '#f0d9a8'); });
L('sign_camp', 256, 96, (c, w, h) => { fillBg(c, w, h, '#6b4423'); noiseFill(c, w, h, 0.2, 9); c.strokeStyle = '#f2e1b8'; c.lineWidth = 4; rr(c, 6, 6, w - 12, h - 12, 10); c.stroke(); text(c, 'CAMP PINECONE', w / 2, 40, 30, '#f2e1b8', { font: FONT_B, maxW: w - 30 }); text(c, 'EST. 1987', w / 2, 72, 14, '#f2e1b8'); });
L('sign_museum', 256, 96, (c, w, h) => { fillBg(c, w, h, '#1d2733'); text(c, 'MUSEUM OF', w / 2, 30, 18, '#d8b25a', { font: FONT_S }); text(c, 'ODD THINGS', w / 2, 62, 30, '#d8b25a', { font: FONT_S }); });
L('sign_dont_touch', 128, 64, (c, w, h) => { fillBg(c, w, h, '#f8f4ea'); text(c, 'PLEASE', w / 2, 20, 14, '#8a2020', { font: FONT_S }); text(c, 'DO NOT TOUCH', w / 2, 42, 16, '#8a2020', { font: FONT_S, maxW: w - 10 }); });
L('placard', 128, 80, (c, w, h, r) => { fillBg(c, w, h, '#f4efe3'); text(c, 'EXHIBIT ' + (10 + Math.floor(r() * 89)), w / 2, 16, 12, '#333', { font: FONT_S }); lines(c, 12, 30, w - 24, 44, 5, '#666', r, 2); });
L('sign_gym', 256, 96, (c, w, h) => { fillBg(c, w, h, '#1d4ea3'); text(c, 'GO BADGERS!', w / 2, h / 2, 40, '#ffd23f', { font: FONT_B, stroke: '#0b2a63', maxW: w - 20 }); });
L('sign_diner', 256, 96, (c, w, h) => { fillBg(c, w, h, '#16202b'); text(c, 'EAT', w / 2, h / 2, 64, '#ff4fa0', { font: FONT_B, stroke: 'rgba(255,79,160,.35)', strokeW: 14 }); });
L('sign_toyland', 256, 96, (c, w, h) => { const cols = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#e67e22', '#1abc9c']; fillBg(c, w, h, '#fff7e8'); 'TOYLAND'.split('').forEach((ch, i) => text(c, ch, 30 + i * 33, h / 2 + (i % 2 ? 6 : -6), 48, cols[i], { font: FONT_B, stroke: '#333', strokeW: 4 })); });
L('logo_panic', 512, 160, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  text(c, 'PROP PANIC', w / 2, h / 2 - 8, 92, '#ffd23f', { font: FONT_B, stroke: '#2b1a0e', strokeW: 16, maxW: w - 20 });
  text(c, 'hide · seek · taunt', w / 2, h - 18, 26, '#fff', { stroke: '#2b1a0e', strokeW: 6 });
});
L('tut_disguise', 256, 192, (c, w, h) => { fillBg(c, w, h, '#2b2f3a'); c.strokeStyle = '#ffd23f'; c.lineWidth = 5; rr(c, 6, 6, w - 12, h - 12, 12); c.stroke(); text(c, 'PROPS', w / 2, 34, 28, '#ffd23f', { font: FONT_B }); text(c, '[E] become object', w / 2, 76, 20, '#fff'); text(c, '[R] lock rotation', w / 2, 106, 20, '#fff'); text(c, '[F] taunt  [Q] decoy', w / 2, 136, 20, '#fff'); text(c, 'blend in!', w / 2, 166, 16, '#9fd8ff'); });
L('tut_hunt', 256, 192, (c, w, h) => { fillBg(c, w, h, '#3a2b2b'); c.strokeStyle = '#ff6b4a'; c.lineWidth = 5; rr(c, 6, 6, w - 12, h - 12, 12); c.stroke(); text(c, 'HUNTERS', w / 2, 34, 28, '#ff6b4a', { font: FONT_B }); text(c, 'shoot suspicious', w / 2, 76, 20, '#fff'); text(c, 'objects...', w / 2, 102, 20, '#fff'); text(c, 'wrong object = -HP', w / 2, 136, 18, '#ffb3a3'); text(c, '[G] grenade', w / 2, 166, 16, '#ffd23f'); });

// ---------------------------------------------------------------- screens
L('scr_code', 256, 160, (c, w, h, r) => {
  fillBg(c, w, h, '#1b1f2a'); c.fillStyle = '#2a3040'; c.fillRect(0, 0, 34, h); c.fillRect(0, 0, w, 14);
  const cols = ['#c678dd', '#61afef', '#98c379', '#e5c07b', '#e06c75', '#abb2bf'];
  for (let i = 0; i < 16; i++) { text(c, String(i + 1), 16, 22 + i * 8.5, 7, '#5c6370', { weight: 'normal', font: FONT_M }); let x = 40 + (r() * 3 | 0) * 10; const n = 2 + r() * 5 | 0; for (let k = 0; k < n; k++) { const ww = 10 + r() * 40; c.fillStyle = cols[r() * cols.length | 0]; c.fillRect(x, 19 + i * 8.5, ww, 4); x += ww + 5; } }
});
L('scr_sheet', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#fff'); c.fillStyle = '#1e7145'; c.fillRect(0, 0, w, 16); c.strokeStyle = '#d6d6d6'; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 16); c.lineTo(x, h); c.stroke(); } for (let y = 16; y < h; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = '#444'; c.fillRect(4 + (r() * 8 | 0) * 32, 19 + (r() * 14 | 0) * 10, 18 + r() * 8, 3); } c.fillStyle = 'rgba(46,125,50,.6)'; for (let i = 0; i < 6; i++) { const bh = 10 + r() * 40; c.fillRect(150 + i * 14, 140 - bh, 10, bh); } });
L('scr_desktop', 256, 160, (c, w, h) => { c.fillStyle = grad(c, 0, 0, w, h, ['#2a6fdb', '#55c0f2', '#9ae5c9']); c.fillRect(0, 0, w, h); circle(c, 190, 60, 30, 'rgba(255,255,255,.25)'); for (let i = 0; i < 4; i++) { c.fillStyle = '#fff'; rr(c, 10, 10 + i * 30, 20, 20, 4); c.fill(); } c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, h - 14, w, 14); c.fillStyle = '#fff'; c.fillRect(60, 30, 120, 80); c.fillStyle = '#3a7bd5'; c.fillRect(60, 30, 120, 10); text(c, 'Solitaire', 120, 70, 12, '#333'); });
L('scr_mail', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#f3f5f8'); c.fillStyle = '#d64541'; c.fillRect(0, 0, w, 16); text(c, 'INBOX (99+)', 50, 8, 9, '#fff'); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : '#eef1f6'; c.fillRect(0, 18 + i * 15, w, 15); c.fillStyle = i < 3 ? '#222' : '#777'; c.fillRect(8, 23 + i * 15, 40 + r() * 30, 4); c.fillRect(90, 23 + i * 15, 80 + r() * 60, 3); } });
L('scr_game', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#0b0d26'); for (let i = 0; i < 40; i++) circle(c, r() * w, r() * h, 1, '#fff'); c.fillStyle = '#3ddc84'; c.fillRect(110, 130, 30, 10); c.fillRect(120, 122, 10, 8); for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) { c.fillStyle = ['#ff5c8a', '#ffd23f', '#5cc8ff'][y]; c.fillRect(30 + x * 30, 20 + y * 18, 16, 10); } text(c, 'SCORE 04200', 60, 150, 9, '#fff', { font: FONT_M }); });
L('scr_radar', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#03140c'); c.strokeStyle = '#1fbf6a'; c.lineWidth = 1.5; for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(90, 80, i * 16, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(90, 0); c.lineTo(90, 160); c.moveTo(10, 80); c.lineTo(170, 80); c.stroke(); c.fillStyle = 'rgba(31,191,106,.35)'; c.beginPath(); c.moveTo(90, 80); c.arc(90, 80, 64, -0.9, -0.2); c.fill(); for (let i = 0; i < 4; i++) circle(c, 50 + r() * 80, 30 + r() * 100, 3, '#9dffbf'); for (let i = 0; i < 8; i++) { c.fillStyle = '#1fbf6a'; c.fillRect(185, 14 + i * 16, 20 + r() * 50, 6); } });
L('scr_graph', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#081624'); c.strokeStyle = 'rgba(80,160,255,.2)'; for (let x = 0; x < w; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = '#4fc3ff'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < w; x += 4) c.lineTo(x, 80 + Math.sin(x * 0.07) * 30 + (r() - 0.5) * 10); c.stroke(); c.strokeStyle = '#ffb74d'; c.beginPath(); for (let x = 0; x < w; x += 4) c.lineTo(x, 110 + Math.sin(x * 0.03 + 1) * 20); c.stroke(); text(c, 'O2 98%  PWR 71%', 70, 12, 10, '#4fc3ff', { font: FONT_M }); });
L('scr_alien', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#1a0b26'); for (let i = 0; i < 12; i++) for (let k = 0; k < 10; k++) { if (r() > 0.6) continue; c.fillStyle = r() > 0.8 ? '#ff4fd8' : '#b98cff'; c.fillRect(12 + k * 23, 10 + i * 12, 4 + r() * 12, 6); } circle(c, 200, 120, 22, 'rgba(255,79,216,.25)'); });
L('scr_tv', 256, 192, (c, w, h) => { c.fillStyle = grad(c, 0, 0, 0, h, ['#7fd3ff', '#d8f3ff']); c.fillRect(0, 0, w, h); c.fillStyle = '#6cc04a'; c.fillRect(0, h * 0.7, w, h * 0.3); circle(c, 200, 40, 20, '#ffe15c'); /* cartoon dog */ c.fillStyle = '#c98b52'; c.beginPath(); c.ellipse(110, 120, 40, 26, 0, 0, 7); c.fill(); circle(c, 150, 95, 22, '#c98b52'); c.fillStyle = '#7a4a24'; c.beginPath(); c.ellipse(165, 82, 7, 14, 0.5, 0, 7); c.fill(); circle(c, 156, 90, 4, '#111'); circle(c, 170, 100, 5, '#111'); c.fillStyle = '#c98b52'; for (const x of [80, 100, 125, 140]) c.fillRect(x, 136, 9, 24); text(c, 'Ch.4', 30, 18, 14, '#fff', { stroke: '#000', strokeW: 3 }); });
L('scr_static', 256, 192, (c, w, h, r) => { const id = c.getImageData(0, 0, w, h); for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } c.putImageData(id, 0, 0); });
L('scr_register', 128, 48, (c, w, h) => { fillBg(c, w, h, '#0c1a10'); text(c, '$ 13.37', w / 2, h / 2, 26, '#5dff8b', { font: FONT_M }); });
L('scr_arcade', 192, 192, (c, w, h, r) => { fillBg(c, w, h, '#050510'); c.strokeStyle = '#2233ff'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.strokeRect(10 + i * 4, 10 + i * 4, w - 20 - i * 8, h - 20 - i * 8); i++; } for (let i = 0; i < 30; i++) circle(c, 30 + (i % 6) * 26, 40 + Math.floor(i / 6) * 26, 3, '#ffd2a0'); c.fillStyle = '#ffe100'; c.beginPath(); c.moveTo(96, 120); c.arc(96, 120, 14, 0.5, Math.PI * 2 - 0.5); c.fill(); circle(c, 140, 70, 12, '#ff3b3b'); text(c, 'HI 31337', w / 2, 20, 12, '#fff', { font: FONT_M }); });
L('scr_off', 128, 96, (c, w, h) => { c.fillStyle = grad(c, 0, 0, w, h, ['#24282e', '#0e1013', '#1b1e23']); c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.6, 0); c.lineTo(0, h * 0.8); c.fill(); });
L('scr_hologram', 192, 192, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#6ff0ff'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h / 2, 60, 0, 7); c.stroke(); for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(w / 2, h / 2, 60, Math.abs(i) * 18, 0, 0, 7); c.stroke(); } });

// ---------------------------------------------------------------- office
L('keyboard', 256, 80, (c, w, h) => { fillBg(c, w, h, '#2b2d31'); const rows = [14, 14, 13, 12]; rows.forEach((n, ri) => { for (let i = 0; i < n; i++) { c.fillStyle = '#e7e7e2'; rr(c, 6 + i * 17.5 + ri * 4, 6 + ri * 18, 15, 15, 3); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(10 + i * 17.5 + ri * 4, 11 + ri * 18, 5, 2); } }); c.fillStyle = '#e7e7e2'; rr(c, 60, 66, 120, 12, 3); c.fill(); });
L('calendar', 96, 128, (c, w, h, r) => { fillBg(c, w, h, '#fff'); c.fillStyle = '#d64541'; c.fillRect(0, 0, w, 28); text(c, 'OCTOBER', w / 2, 14, 13, '#fff'); for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { text(c, String(y * 7 + x + 1), 8 + x * 12.5, 40 + y * 18, 8, '#444', { weight: 'normal' }); } c.strokeStyle = '#d64541'; c.lineWidth = 2; c.beginPath(); c.arc(8 + 4 * 12.5, 40 + 2 * 18, 7, 0, 7); c.stroke(); });
L('poster_team', 128, 176, (c, w, h) => { fillBg(c, w, h, '#111'); c.fillStyle = grad(c, 0, 0, 0, 120, ['#f4a259', '#5b8e7d']); c.fillRect(8, 8, w - 16, 116); for (let i = 0; i < 5; i++) { circle(c, 22 + i * 21, 108, 8, '#222'); c.fillStyle = '#222'; c.fillRect(16 + i * 21, 108, 12, 16); } text(c, 'TEAMWORK', w / 2, 142, 16, '#fff', { font: FONT_S }); text(c, 'nobody hides alone', w / 2, 160, 9, '#bbb', { weight: 'normal' }); });
L('poster_cat', 128, 176, (c, w, h) => { fillBg(c, w, h, '#86b7d8'); c.fillStyle = '#6b4a2b'; c.fillRect(0, 30, w, 8); c.fillStyle = '#e0e0e0'; c.fillRect(56, 38, 6, 24); c.fillRect(68, 38, 6, 24); catFace(c, 64, 84, 24, '#e8a25a'); c.fillStyle = '#e8a25a'; c.beginPath(); c.ellipse(64, 122, 18, 22, 0, 0, 7); c.fill(); text(c, 'HANG IN', w / 2, 150, 16, '#fff', { font: FONT_B, stroke: '#2a4a6a', strokeW: 4 }); text(c, 'THERE!', w / 2, 166, 14, '#fff', { font: FONT_B, stroke: '#2a4a6a', strokeW: 4 }); });
L('poster_graph', 128, 176, (c, w, h) => { fillBg(c, w, h, '#fffdf7'); c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 20); c.lineTo(14, 130); c.lineTo(118, 130); c.stroke(); const pts = [[20, 120], [40, 100], [60, 108], [80, 70], [100, 40], [114, 24]]; c.strokeStyle = '#2e9e57'; c.lineWidth = 4; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); text(c, 'SYNERGY', w / 2, 150, 16, '#2e9e57', { font: FONT_B }); text(c, 'Q3 RESULTS', w / 2, 166, 10, '#555'); });
L('whiteboard', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#fbfcfd'); c.strokeStyle = '#2244aa'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(20, 40); c.bezierCurveTo(60, 10, 90, 70, 130, 30); c.stroke(); text(c, 'PLAN:', 40, 70, 16, '#c22', { weight: 'normal' }); text(c, '1. hide', 60, 92, 14, '#222', { weight: 'normal' }); text(c, '2. ???', 60, 110, 14, '#222', { weight: 'normal' }); text(c, '3. profit', 66, 128, 14, '#222', { weight: 'normal' }); c.strokeStyle = '#2a8a3a'; c.strokeRect(150, 60, 80, 60); c.beginPath(); c.moveTo(150, 60); c.lineTo(230, 120); c.stroke(); circle(c, 200, 30, 12, 'rgba(240,170,0,.7)'); });
L('paper_doc', 96, 128, (c, w, h, r) => { fillBg(c, w, h, '#fbfbf8'); text(c, 'MEMO', 26, 14, 11, '#222'); lines(c, 10, 28, w - 20, 90, 12, '#888', r, 2); });
L('sticky', 48, 48, (c, w, h) => { fillBg(c, w, h, '#fff27a'); text(c, 'TODO', w / 2, 14, 10, '#335'); c.fillStyle = '#335'; c.fillRect(8, 26, 30, 2); c.fillRect(8, 34, 24, 2); });
L('folder_tab', 96, 32, (c, w, h) => { fillBg(c, w, h, '#f0ead6'); text(c, 'TOP SECRET', w / 2, h / 2, 11, '#b22'); });
L('printer_panel', 96, 48, (c, w, h) => { fillBg(c, w, h, '#2f3237'); c.fillStyle = '#7cd67c'; c.fillRect(8, 10, 44, 18); text(c, 'PC LOAD', 30, 19, 8, '#123', { weight: 'bold', font: FONT_M }); circle(c, 66, 19, 5, '#e33'); circle(c, 82, 19, 5, '#3a3'); });
L('phone_pad', 64, 64, (c, w, h) => { fillBg(c, w, h, '#2a2c30'); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { c.fillStyle = '#ddd'; rr(c, 8 + x * 17, 6 + y * 14, 14, 11, 3); c.fill(); } });
L('vending_front', 192, 320, (c, w, h, r) => {
  fillBg(c, w, h, '#222'); c.fillStyle = '#0d1116'; c.fillRect(10, 10, 130, 260);
  const cols = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#e67e22'];
  for (let y = 0; y < 6; y++) { c.fillStyle = '#5c6670'; c.fillRect(10, 50 + y * 42, 130, 3); for (let x = 0; x < 4; x++) { c.fillStyle = cols[(r() * 6) | 0]; rr(c, 16 + x * 31, 18 + y * 42, 24, 30, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(19 + x * 31, 22 + y * 42, 6, 20); } }
  c.fillStyle = '#c0392b'; c.fillRect(150, 10, 34, 50); text(c, 'SNAX', 167, 35, 11, '#fff', { rot: 0 }); c.fillStyle = '#88919b'; for (let i = 0; i < 12; i++) { rr(c, 152 + (i % 3) * 10, 70 + Math.floor(i / 3) * 12, 8, 9, 2); c.fill(); }
  c.fillStyle = '#0a0a0a'; c.fillRect(10, 280, 130, 30); c.fillStyle = '#111'; c.fillRect(152, 130, 30, 6);
});
L('cooler_lbl', 128, 48, (c, w, h) => { fillBg(c, w, h, '#2a7fd1'); text(c, 'AQUA FRESH', w / 2, h / 2, 18, '#fff', { font: FONT_B }); });
L('clock_face', 128, 128, (c, w, h) => { circle(c, 64, 64, 64, '#2b2b2b'); circle(c, 64, 64, 58, '#fbf8ef'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.save(); c.translate(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); c.rotate(a); c.fillStyle = '#222'; c.fillRect(-2, -5, 4, 10); c.restore(); } c.strokeStyle = '#222'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 22, 64 - 20); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 - 8, 64 - 42); c.stroke(); c.strokeStyle = '#c22'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 30, 64 + 30); c.stroke(); circle(c, 64, 64, 4, '#222'); });
L('clock_roman', 128, 128, (c, w, h) => { circle(c, 64, 64, 64, '#c9a24a'); circle(c, 64, 64, 56, '#f3ead2'); const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; text(c, R[i], 64 + Math.sin(a) * 44, 64 - Math.cos(a) * 44, 10, '#222', { font: FONT_S }); } c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 30); c.moveTo(64, 64); c.lineTo(88, 72); c.stroke(); circle(c, 64, 64, 4, '#111'); });

// books: spines and covers
const BOOKCOL = ['#8e2b2b', '#2b4f8e', '#2f6b3a', '#6b4a8e', '#8e6a2b', '#1f1f1f', '#b5552a', '#2b7a7a', '#7a2b55', '#3d3d6b', '#c9a23f', '#5a3a22'];
for (let i = 0; i < 12; i++) {
  L('spine_' + i, 40, 192, (c, w, h, r) => {
    const col = BOOKCOL[i]; fillBg(c, w, h, col);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, 4, h); c.fillRect(w - 4, 0, 4, h);
    const gold = i % 3 === 0 ? '#e5c470' : '#f1ece0';
    c.fillStyle = gold; c.fillRect(4, 14, w - 8, 3); c.fillRect(4, h - 17, w - 8, 3);
    if (i % 2) { c.fillRect(4, 22, w - 8, 2); c.fillRect(4, h - 24, w - 8, 2); }
    c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2);
    const titles = ['ATLAS', 'POEMS', 'HISTORY', 'MYSTERY', 'RECIPES', 'TALES', 'SCIENCE', 'NOVEL', 'DIARY', 'MAPS', 'SECRETS', 'LAW'];
    text(c, titles[i], 0, 0, 15, gold, { font: i % 2 ? FONT_S : FONT, maxW: h - 56 }); c.restore();
  });
}
L('cover_kids', 128, 128, (c, w, h) => { fillBg(c, w, h, '#ffd23f'); circle(c, 64, 70, 34, '#ff7b39'); circle(c, 52, 62, 6, '#fff'); circle(c, 76, 62, 6, '#fff'); circle(c, 52, 62, 3, '#222'); circle(c, 76, 62, 3, '#222'); c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.arc(64, 76, 12, 0.2, Math.PI - 0.2); c.stroke(); text(c, 'BLOB BOOK', 64, 18, 16, '#2b4f8e', { font: FONT_B }); });
L('cover_spell', 128, 160, (c, w, h) => { fillBg(c, w, h, '#3a1f4a'); c.strokeStyle = '#d8b25a'; c.lineWidth = 3; rr(c, 8, 8, w - 16, h - 16, 6); c.stroke(); star(c, 64, 74, 30, '#d8b25a', 5, 0.4); circle(c, 64, 74, 10, '#3a1f4a'); text(c, 'SPELLS', 64, 132, 16, '#d8b25a', { font: FONT_S }); });
L('notebook', 128, 160, (c, w, h) => { fillBg(c, w, h, '#2e6fbf'); c.fillStyle = '#fff'; c.fillRect(20, 30, 88, 36); text(c, 'MATH', 64, 48, 18, '#2e6fbf', { font: FONT_B }); c.fillStyle = '#1a4a8a'; c.fillRect(0, 0, 12, h); });
L('test_paper', 96, 128, (c, w, h, r) => { fillBg(c, w, h, '#fdfdfb'); c.strokeStyle = '#9ec5f0'; for (let y = 24; y < h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = '#f2a0a0'; c.beginPath(); c.moveTo(14, 0); c.lineTo(14, h); c.stroke(); text(c, 'A+', 70, 20, 22, '#d42020', { font: FONT_B }); lines(c, 20, 30, 60, 80, 9, '#445', r, 1.5); });
L('newspaper', 128, 160, (c, w, h, r) => { fillBg(c, w, h, '#efeadb'); text(c, 'DAILY PROP', w / 2, 16, 16, '#111', { font: FONT_S }); c.fillStyle = '#111'; c.fillRect(6, 26, w - 12, 2); text(c, 'CHAIR MOVES,', w / 2, 40, 12, '#111', { font: FONT_B }); text(c, 'NOBODY NOTICES', w / 2, 54, 11, '#111', { font: FONT_B }); c.fillStyle = '#9a958a'; c.fillRect(8, 64, 52, 40); for (let i = 0; i < 2; i++) lines(c, 66 + 0 * i, 66, 54, 90, 14, '#555', r, 1.5); lines(c, 8, 110, 52, 44, 7, '#555', r, 1.5); });
L('board_game', 192, 192, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#2b2b2b' : '#c83c3c'; c.fillRect(x * 24, y * 24, 24, 24); } });
L('chalk_math', 384, 192, (c, w, h, r) => { fillBg(c, w, h, '#2f4a3a'); noiseFill(c, w, h, 0.08, 4); const t = (s, x, y, sz = 22) => text(c, s, x, y, sz, 'rgba(240,240,230,.85)', { weight: 'normal', font: FONT_S, align: 'left' }); t('2 + 2 = 4', 20, 34); t('E = mc²', 24, 76); t('a² + b² = c²', 20, 118); t('x = ?', 30, 160); c.strokeStyle = 'rgba(240,240,230,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(230, 160); c.lineTo(330, 160); c.lineTo(230, 60); c.closePath(); c.stroke(); t('HOMEWORK: hide!', 200, 30, 18); });
L('world_map', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#8fc5e8'); c.fillStyle = '#7bb35a'; const blobs = [[60, 50, 40, 26], [75, 105, 18, 30], [140, 45, 30, 20], [150, 95, 22, 34], [205, 55, 38, 26], [215, 120, 20, 12]]; for (const [x, y, rx, ry] of blobs) { c.beginPath(); for (let a = 0; a < 6.28; a += 0.4) { const k = 0.75 + r() * 0.35; c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } c.fill(); } c.strokeStyle = 'rgba(255,255,255,.4)'; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
L('periodic', 256, 160, (c, w, h, r) => { fillBg(c, w, h, '#f6f3ea'); const cols = ['#f4a3a3', '#f7d08a', '#a8d8a0', '#9fc6ec', '#c7b3ea']; for (let y = 0; y < 7; y++) for (let x = 0; x < 18; x++) { if (y === 0 && x > 0 && x < 17) continue; if ((y === 1 || y === 2) && x > 1 && x < 12) continue; c.fillStyle = cols[(x * 7 + y * 3) % 5]; c.fillRect(6 + x * 13.5, 16 + y * 19, 12, 17); } text(c, 'ELEMENTS', w / 2, 8, 9, '#333'); });
L('planets', 192, 256, (c, w, h) => { fillBg(c, w, h, '#0b1030'); for (let i = 0; i < 60; i++) circle(c, Math.random() * w, Math.random() * h, 0.8, '#fff'); circle(c, 40, 60, 22, '#ffb347'); circle(c, 110, 110, 14, '#4fa3ff'); circle(c, 150, 170, 18, '#e86a4a'); c.strokeStyle = '#e9d29a'; c.lineWidth = 3; c.beginPath(); c.ellipse(70, 200, 30, 8, -0.3, 0, 7); c.stroke(); circle(c, 70, 200, 16, '#e9c46a'); text(c, 'OUR PLANETS', w / 2, h - 14, 14, '#fff'); });
L('alphabet', 512, 64, (c, w, h) => { const cols = ['#e74c3c', '#f39c12', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6']; fillBg(c, w, h, '#fff8e6'); 'AaBbCcDdEeFfGg'.split('').forEach((ch, i) => text(c, ch, 20 + i * 35, h / 2, 34, cols[i % 6], { font: FONT_B })); });
for (const [i, ch, col] of [[0, 'A', '#e74c3c'], [1, 'B', '#3498db'], [2, 'C', '#2ecc71'], [3, '1', '#f39c12'], [4, '2', '#9b59b6'], [5, '3', '#e67e22'], [6, '★', '#e74c3c'], [7, '♥', '#e84393']]) {
  L('block_' + i, 64, 64, (c, w, h) => { fillBg(c, w, h, '#f6efe0'); c.strokeStyle = col; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); text(c, ch, w / 2, h / 2 + 2, 40, col, { font: FONT_B }); });
}
for (let n = 1; n <= 6; n++) {
  L('dice_' + n, 64, 64, (c, w, h) => {
    fillBg(c, w, h, '#fbfbf7'); const P = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] }[n];
    for (const [x, y] of P) circle(c, x * w, y * h, 6.5, n === 1 ? '#c22' : '#222');
  });
}
L('trophy_plate', 96, 32, (c, w, h) => { fillBg(c, w, h, '#2a2a2a'); text(c, '#1 HIDER', w / 2, h / 2, 14, '#e5c470', { font: FONT_S }); });
L('scoreboard', 256, 96, (c, w, h) => { fillBg(c, w, h, '#111'); text(c, 'HOME', 50, 18, 14, '#fff'); text(c, 'GUEST', 206, 18, 14, '#fff'); text(c, '42', 50, 60, 44, '#ff3b2f', { font: FONT_M }); text(c, '07', 206, 60, 44, '#ff3b2f', { font: FONT_M }); text(c, '3:14', 128, 50, 24, '#ffd23f', { font: FONT_M }); });

// ---------------------------------------------------------------- art / house
const PAINT_PALS = [
  { sky: ['#f7b267', '#f79d65', '#f4845f'], sun: '#fff1a8', hills: ['#6d597a', '#4f4466', '#355070'], tree: '#2b2d42' },
  { sky: ['#9bd1e5', '#d7f1f7'], sun: '#fff6c9', hills: ['#8bbf6a', '#5f9e4a', '#3e7b35'], tree: '#2f5a2a' },
  { sky: ['#2c3e66', '#6a4c93', '#e07a5f'], sun: '#ffd6a5', hills: ['#3d405b', '#2a2d45', '#1b1d30'], tree: '#111' },
];
PAINT_PALS.forEach((pal, i) => L('paint_land_' + i, 256, 192, (c, w, h, r) => { mountainScene(c, w, h, r, pal); paintStrokes(c, w, h, r); }));
L('paint_sea', 256, 192, (c, w, h, r) => { c.fillStyle = grad(c, 0, 0, 0, h * 0.55, ['#7ec8e3', '#d5f0f7']); c.fillRect(0, 0, w, h); c.fillStyle = grad(c, 0, h * 0.55, 0, h, ['#2a6f97', '#0b3d5c']); c.fillRect(0, h * 0.55, w, h * 0.45); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = h * 0.6 + r() * h * 0.35, x = r() * w; c.beginPath(); c.arc(x, y, 8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } c.fillStyle = '#5a3b22'; c.beginPath(); c.moveTo(120, 112); c.lineTo(170, 112); c.lineTo(160, 124); c.lineTo(128, 124); c.fill(); c.fillStyle = '#f4efe3'; c.beginPath(); c.moveTo(144, 110); c.lineTo(144, 70); c.lineTo(166, 108); c.fill(); paintStrokes(c, w, h, r); });
L('paint_flowers', 192, 256, (c, w, h, r) => { fillBg(c, w, h, '#2d2a3e'); c.fillStyle = '#8c5a3c'; c.beginPath(); c.moveTo(70, 250); c.lineTo(122, 250); c.lineTo(130, 170); c.lineTo(62, 170); c.fill(); for (let i = 0; i < 9; i++) { const x = 50 + r() * 92, y = 50 + r() * 100; c.strokeStyle = '#4a7a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(96, 172); c.lineTo(x, y); c.stroke(); const col = ['#f25f5c', '#ffe066', '#f7a1c4', '#fff'][i % 4]; for (let p = 0; p < 6; p++) circle(c, x + Math.cos(p) * 9, y + Math.sin(p) * 9, 7, col); circle(c, x, y, 5, '#f4a300'); } paintStrokes(c, w, h, r, 0.1); });
L('paint_abstract', 256, 256, (c, w, h) => { fillBg(c, w, h, '#f4f1ea'); c.fillStyle = '#d7263d'; c.fillRect(0, 0, 150, 150); c.fillStyle = '#1b3b8a'; c.fillRect(160, 160, 96, 96); c.fillStyle = '#f2c14e'; c.fillRect(0, 210, 60, 46); c.fillStyle = '#111'; c.fillRect(150, 0, 10, h); c.fillRect(0, 150, w, 10); c.fillRect(60, 160, 8, 96); c.fillRect(160, 60, 96, 8); });
L('paint_portrait', 192, 256, (c, w, h, r) => { c.fillStyle = grad(c, 0, 0, 0, h, ['#3b3126', '#1e1914']); c.fillRect(0, 0, w, h); c.fillStyle = '#2b3a55'; c.beginPath(); c.moveTo(20, h); c.quadraticCurveTo(96, 150, 172, h); c.fill(); circle(c, 96, 110, 44, '#e2b58f'); c.fillStyle = '#4a2f1e'; c.beginPath(); c.ellipse(96, 80, 50, 30, 0, Math.PI, Math.PI * 2); c.fill(); circle(c, 80, 110, 4, '#222'); circle(c, 112, 110, 4, '#222'); c.fillStyle = '#4a2f1e'; c.fillRect(74, 130, 44, 8); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(80, 160); c.lineTo(96, 190); c.lineTo(112, 160); c.fill(); paintStrokes(c, w, h, r, 0.12); });
L('paint_cat', 192, 192, (c, w, h, r) => { fillBg(c, w, h, '#5d7c8a'); catFace(c, 96, 104, 54, '#3b3b3b', '#9be36a'); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(70, 156); c.lineTo(96, 146); c.lineTo(122, 156); c.lineTo(96, 166); c.fill(); paintStrokes(c, w, h, r, 0.1); });
L('paint_ghost', 192, 256, (c, w, h, r) => { c.fillStyle = grad(c, 0, 0, 0, h, ['#2a2236', '#120e18']); c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(230,230,255,.9)'; c.beginPath(); c.moveTo(50, 210); c.lineTo(50, 110); c.arc(96, 110, 46, Math.PI, 0); c.lineTo(142, 210); for (let i = 0; i < 4; i++) c.lineTo(142 - (i + 0.5) * 23, i % 2 ? 210 : 195); c.fill(); circle(c, 80, 110, 8, '#111'); circle(c, 112, 110, 8, '#111'); c.fillStyle = '#111'; c.beginPath(); c.ellipse(96, 140, 8, 12, 0, 0, 7); c.fill(); paintStrokes(c, w, h, r, 0.08); });
L('paint_lord', 192, 256, (c, w, h, r) => { c.fillStyle = grad(c, 0, 0, 0, h, ['#4a1c1c', '#1a0a0a']); c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.beginPath(); c.moveTo(20, h); c.quadraticCurveTo(96, 140, 172, h); c.fill(); circle(c, 96, 100, 40, '#c9b4a0'); c.fillStyle = '#ddd'; c.beginPath(); c.moveTo(70, 160); c.lineTo(96, 200); c.lineTo(122, 160); c.fill(); c.fillStyle = '#e8e2d0'; c.beginPath(); c.ellipse(96, 72, 46, 22, 0, Math.PI, Math.PI * 2); c.fill(); for (const x of [56, 136]) { c.beginPath(); c.ellipse(x, 100, 12, 30, 0, 0, 7); c.fill(); } circle(c, 82, 100, 3.5, '#300'); circle(c, 110, 100, 3.5, '#300'); c.fillStyle = '#5a2a1a'; c.fillRect(84, 120, 24, 4); paintStrokes(c, w, h, r, 0.1); });
L('photo_family', 128, 96, (c, w, h) => { fillBg(c, w, h, '#a9c9de'); c.fillStyle = '#7aa35a'; c.fillRect(0, 64, w, 32); const people = [[30, '#e07a5f', 1], [56, '#3d5a80', 1.2], [82, '#81b29a', 1], [104, '#f2cc8f', 0.7]]; for (const [x, col, s] of people) { circle(c, x, 44 - s * 8, 7 * s, '#e8c4a0'); c.fillStyle = col; c.fillRect(x - 8 * s, 50 - s * 8, 16 * s, 34 * s); } });
L('kid_drawing', 128, 96, (c, w, h) => { fillBg(c, w, h, '#fff'); c.strokeStyle = '#e74c3c'; c.lineWidth = 3; c.strokeRect(24, 40, 40, 36); c.beginPath(); c.moveTo(20, 42); c.lineTo(44, 18); c.lineTo(68, 42); c.stroke(); c.fillStyle = '#ffd23f'; circle(c, 104, 20, 12, '#ffd23f'); c.strokeStyle = '#2ecc71'; c.beginPath(); c.moveTo(0, 82); c.lineTo(w, 82); c.stroke(); c.strokeStyle = '#3498db'; c.beginPath(); c.arc(92, 60, 8, 0, 7); c.moveTo(92, 68); c.lineTo(92, 82); c.stroke(); });
L('rug_persian', 256, 160, (c, w, h, r) => {
  fillBg(c, w, h, '#7a1f24'); c.strokeStyle = '#e8c27a'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); c.strokeStyle = '#1f2f5a'; c.lineWidth = 8; c.strokeRect(22, 22, w - 44, h - 44);
  c.fillStyle = '#e8c27a'; c.save(); c.translate(w / 2, h / 2); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.ellipse(26, 0, 22, 8, 0, 0, 7); c.fill(); } c.restore(); circle(c, w / 2, h / 2, 14, '#1f2f5a');
  for (let i = 0; i < 4; i++) { const x = i % 2 ? w - 46 : 46, y = i < 2 ? 46 : h - 46; star(c, x, y, 12, '#e8c27a', 8, 0.5); }
  noiseFill(c, w, h, 0.18, 21);
});
L('rug_round', 192, 192, (c, w, h) => { const cols = ['#3d5a80', '#e0fbfc', '#ee6c4d', '#98c1d9', '#293241']; for (let i = 0; i < 9; i++) circle(c, 96, 96, 96 - i * 10.5, cols[i % 5]); noiseFill(c, w, h, 0.15, 5); });
L('rug_stripe', 192, 128, (c, w, h) => { const cols = ['#e9c46a', '#f4a261', '#e76f51', '#2a9d8f', '#264653']; for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 5]; c.fillRect(i * 16, 0, 16, h); } noiseFill(c, w, h, 0.2, 6); });
L('quilt', 192, 192, (c, w, h) => { const cols = ['#f4a261', '#e9c46a', '#2a9d8f', '#e76f51', '#f1faee', '#a8dadc']; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { c.fillStyle = cols[(x * 3 + y * 5) % 6]; c.fillRect(x * 32, y * 32, 32, 32); c.strokeStyle = 'rgba(255,255,255,.6)'; c.setLineDash([3, 3]); c.strokeRect(x * 32 + 3, y * 32 + 3, 26, 26); } c.setLineDash([]); });
L('pillow_floral', 96, 96, (c, w, h, r) => { fillBg(c, w, h, '#f0e3d0'); for (let i = 0; i < 6; i++) { const x = r() * w, y = r() * h; for (let p = 0; p < 5; p++) circle(c, x + Math.cos(p * 1.26) * 6, y + Math.sin(p * 1.26) * 6, 5, '#d98a9a'); circle(c, x, y, 3, '#f2c14e'); } });
L('radio_dial', 128, 48, (c, w, h) => { fillBg(c, w, h, '#f3e3b5'); c.fillStyle = '#333'; for (let x = 8; x < w - 8; x += 6) c.fillRect(x, 10, 1.5, x % 24 === 8 ? 14 : 8); c.fillStyle = '#c22'; c.fillRect(70, 6, 3, 30); text(c, '88  92  96  100  104', w / 2, 36, 8, '#333', { weight: 'normal' }); });
L('cookbook', 128, 160, (c, w, h) => { fillBg(c, w, h, '#e9d8a6'); circle(c, 64, 80, 34, '#ffffff'); circle(c, 64, 80, 26, '#c0392b'); text(c, "GRANDMA'S", 64, 26, 14, '#7a2b1e', { font: FONT_S }); text(c, 'RECIPES', 64, 138, 18, '#7a2b1e', { font: FONT_S }); });
L('treasure_map', 256, 192, (c, w, h, r) => { fillBg(c, w, h, '#e7d3a1'); noiseFill(c, w, h, 0.25, 31); c.fillStyle = '#c9a86b'; c.beginPath(); for (let a = 0; a < 6.28; a += 0.3) { const k = 0.7 + r() * 0.3; c.lineTo(128 + Math.cos(a) * 90 * k, 96 + Math.sin(a) * 60 * k); } c.fill(); c.strokeStyle = '#8a2b1e'; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(60, 120); c.bezierCurveTo(90, 60, 140, 150, 180, 80); c.stroke(); c.setLineDash([]); c.lineWidth = 5; c.beginPath(); c.moveTo(172, 72); c.lineTo(188, 88); c.moveTo(188, 72); c.lineTo(172, 88); c.stroke(); c.strokeStyle = '#5a3b22'; c.lineWidth = 2; c.beginPath(); c.arc(40, 40, 18, 0, 7); c.stroke(); text(c, 'N', 40, 14, 12, '#5a3b22'); });
L('wanted', 128, 176, (c, w, h) => { fillBg(c, w, h, '#e9d6a7'); noiseFill(c, w, h, 0.25, 41); text(c, 'WANTED', w / 2, 24, 24, '#3b2a1a', { font: FONT_S }); c.fillStyle = '#cdb98a'; c.fillRect(20, 40, 88, 80); circle(c, 64, 80, 22, '#7a5a3a'); c.fillStyle = '#111'; c.fillRect(42, 70, 44, 8); text(c, 'CAPT. CRATE', w / 2, 136, 13, '#3b2a1a', { font: FONT_S }); text(c, '1000 GOLD', w / 2, 158, 15, '#7a1e1e', { font: FONT_B }); });
L('jolly_roger', 192, 128, (c, w, h) => { fillBg(c, w, h, '#151515'); circle(c, 96, 52, 26, '#f0eee6'); c.fillStyle = '#f0eee6'; c.fillRect(82, 64, 28, 18); circle(c, 86, 50, 7, '#151515'); circle(c, 106, 50, 7, '#151515'); c.strokeStyle = '#f0eee6'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(56, 86); c.lineTo(136, 116); c.moveTo(136, 86); c.lineTo(56, 116); c.stroke(); });
L('barrel_xxx', 128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); text(c, 'XXX', w / 2, h / 2, 40, 'rgba(25,15,8,.85)', { font: FONT_B }); });
L('crate_stencil', 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); text(c, 'No.' + 7, w / 2, 34, 24, 'rgba(20,14,8,.8)', { font: FONT_M }); c.strokeStyle = 'rgba(20,14,8,.8)'; c.lineWidth = 4; c.strokeRect(20, 56, 88, 50); text(c, 'TEA', w / 2, 82, 26, 'rgba(20,14,8,.8)', { font: FONT_B }); });
L('spooky_book', 128, 160, (c, w, h) => { fillBg(c, w, h, '#2a1b12'); c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; rr(c, 8, 8, w - 16, h - 16, 6); c.stroke(); circle(c, 64, 70, 26, '#cfc6b0'); circle(c, 54, 66, 6, '#2a1b12'); circle(c, 74, 66, 6, '#2a1b12'); c.fillStyle = '#cfc6b0'; c.fillRect(52, 86, 24, 12); text(c, 'BOO!', 64, 132, 20, '#8a6a3a', { font: FONT_S }); });
L('tombstone_rip', 96, 96, (c, w, h) => { c.clearRect(0, 0, w, h); text(c, 'R.I.P', w / 2, 30, 24, 'rgba(40,40,45,.85)', { font: FONT_S }); text(c, 'Sir Chair', w / 2, 60, 12, 'rgba(40,40,45,.85)', { font: FONT_S }); text(c, 'found 1887', w / 2, 78, 10, 'rgba(40,40,45,.85)', { font: FONT_S }); });
L('greek_band', 256, 48, (c, w, h) => { fillBg(c, w, h, '#c4632f'); c.strokeStyle = '#1b1410'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x < w; x += 24) { c.moveTo(x, 36); c.lineTo(x, 12); c.lineTo(x + 18, 12); c.lineTo(x + 18, 28); c.lineTo(x + 8, 28); c.lineTo(x + 8, 20); } c.stroke(); c.fillStyle = '#1b1410'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); });
L('vase_blue', 256, 96, (c, w, h, r) => { fillBg(c, w, h, '#f4f2ec'); c.strokeStyle = '#2b4c9b'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const x = 16 + i * 32; c.beginPath(); c.moveTo(x, 80); c.bezierCurveTo(x - 10, 50, x + 14, 40, x + 4, 14); c.stroke(); for (let k = 0; k < 3; k++) { c.fillStyle = '#2b4c9b'; c.beginPath(); c.ellipse(x + (k - 1) * 8, 30 + k * 16, 6, 3, k, 0, 7); c.fill(); } } c.fillStyle = '#2b4c9b'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); });
L('dino_info', 192, 128, (c, w, h, r) => { fillBg(c, w, h, '#20302a'); text(c, 'BIG LIZARD', w / 2, 20, 18, '#e8d9a0', { font: FONT_S }); text(c, '~ 66,000,000 yrs', w / 2, 40, 11, '#cfc', { weight: 'normal' }); lines(c, 16, 54, w - 32, 60, 6, '#9a9', r, 2); });
L('ticket', 128, 64, (c, w, h) => { fillBg(c, w, h, '#e9c46a'); c.setLineDash([4, 3]); c.strokeStyle = '#7a4a1a'; c.strokeRect(4, 4, w - 8, h - 8); c.setLineDash([]); text(c, 'ADMIT ONE', w / 2, h / 2, 16, '#7a4a1a', { font: FONT_B }); });
L('mission_patch', 128, 128, (c, w, h) => { circle(c, 64, 64, 64, '#1f2d5a'); circle(c, 64, 64, 54, '#0b1030'); circle(c, 64, 84, 34, '#3a7bd5'); c.fillStyle = '#e74c3c'; c.beginPath(); c.moveTo(64, 20); c.lineTo(76, 60); c.lineTo(52, 60); c.fill(); for (let i = 0; i < 8; i++) circle(c, 20 + Math.random() * 88, 20 + Math.random() * 40, 1.5, '#fff'); text(c, 'PP-7', 64, 112, 14, '#fff', { font: FONT_B }); });
L('panel_buttons', 128, 64, (c, w, h, r) => { fillBg(c, w, h, '#2d3238'); const cols = ['#e74c3c', '#2ecc71', '#f1c40f', '#3498db', '#ecf0f1']; for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) { c.fillStyle = cols[(r() * 5) | 0]; rr(c, 6 + x * 17, 6 + y * 19, 13, 14, 3); c.fill(); } });
L('server_lights', 128, 32, (c, w, h, r) => { fillBg(c, w, h, '#16181b'); for (let x = 0; x < 14; x++) circle(c, 8 + x * 8.5, 10, 2.2, r() > 0.3 ? '#3dff7a' : '#ffb13d'); c.fillStyle = '#2c3036'; for (let x = 0; x < 6; x++) c.fillRect(6 + x * 20, 18, 16, 8); });
L('supply_crate', 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(240,240,240,.9)'; c.fillRect(10, 20, 108, 28); text(c, 'SUPPLY', 64, 34, 20, '#c0392b', { font: FONT_B }); c.fillStyle = '#c0392b'; c.fillRect(54, 60, 20, 56); c.fillRect(36, 78, 56, 20); });
L('menu_board', 256, 192, (c, w, h, r) => { fillBg(c, w, h, '#1d1d1f'); text(c, 'MENU', w / 2, 22, 22, '#ffd23f', { font: FONT_B }); const items = ['BURGER', 'FRIES', 'SHAKE', 'HOT DOG', 'PIE', 'SODA', 'PANCAKES', 'COFFEE']; items.forEach((it, i) => { const x = i < 4 ? 14 : 136, y = 54 + (i % 4) * 34; text(c, it, x, y, 15, '#fff', { align: 'left' }); text(c, '$' + (2 + i % 5) + '.' + (i * 13 % 10) + '9', x + 110, y, 13, '#ff7b5c', { align: 'right' }); }); });
L('jukebox_front', 192, 256, (c, w, h, r) => { fillBg(c, w, h, '#3a1f12'); c.fillStyle = grad(c, 0, 0, w, 0, ['#ff4fa0', '#ffd23f', '#3fd2ff']); rr(c, 14, 14, w - 28, 110, 50); c.fill(); c.fillStyle = '#1a0e08'; rr(c, 30, 40, w - 60, 70, 20); c.fill(); for (let i = 0; i < 8; i++) { c.fillStyle = '#f4e4c1'; c.fillRect(38 + (i % 4) * 30, 50 + Math.floor(i / 4) * 30, 24, 20); } for (let i = 0; i < 6; i++) { c.fillStyle = ['#ff4fa0', '#ffd23f', '#3fd2ff'][i % 3]; c.fillRect(20 + i * 26, 150, 18, 80); } });
L('burger_poster', 128, 176, (c, w, h) => { fillBg(c, w, h, '#ffd23f'); burst(c, 64, 76, 56, '#ff9f1c', 16); c.fillStyle = '#d98a3a'; c.beginPath(); c.ellipse(64, 60, 40, 20, 0, Math.PI, 0); c.fill(); c.fillStyle = '#4caf50'; c.fillRect(22, 62, 84, 6); c.fillStyle = '#6b3a1f'; c.fillRect(24, 68, 80, 12); c.fillStyle = '#ffcd38'; c.fillRect(22, 80, 84, 5); c.fillStyle = '#d98a3a'; rr(c, 24, 85, 80, 12, 5); c.fill(); text(c, 'MEGA', 64, 130, 24, '#c0392b', { font: FONT_B }); text(c, 'BURGER', 64, 156, 20, '#c0392b', { font: FONT_B }); });
L('napkin_lbl', 96, 48, (c, w, h) => { fillBg(c, w, h, '#c0392b'); text(c, "DINER '58", w / 2, h / 2, 14, '#fff', { font: FONT_B }); });
L('toybox_lbl', 192, 96, (c, w, h) => { fillBg(c, w, h, '#3a86ff'); 'TOYS'.split('').forEach((ch, i) => text(c, ch, 40 + i * 38, h / 2, 50, ['#ffbe0b', '#fb5607', '#ff006e', '#8338ec'][i], { font: FONT_B, stroke: '#fff', strokeW: 6 })); });
L('puzzle_box', 192, 128, (c, w, h) => { mountainScene(c, w, h, mulberry32(77), PAINT_PALS[1]); c.strokeStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } text(c, '1000 pcs', w - 34, h - 12, 12, '#fff', { stroke: '#000', strokeW: 3 }); });
L('drum_skin', 128, 128, (c, w, h) => { circle(c, 64, 64, 64, '#f3eee0'); c.strokeStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(64, 64, 10 + i * 9, 0, 7); c.stroke(); } star(c, 64, 64, 26, '#e74c3c', 5); });
L('robot_chest', 96, 96, (c, w, h) => { fillBg(c, w, h, '#c9d1d9'); c.fillStyle = '#2b2f36'; rr(c, 14, 14, 68, 40, 6); c.fill(); for (let i = 0; i < 3; i++) circle(c, 30 + i * 18, 34, 6, ['#ff3b3b', '#ffd23f', '#3dff7a'][i]); for (let i = 0; i < 4; i++) { c.fillStyle = '#7a838c'; c.fillRect(18, 64 + i * 6, 60, 3); } });
L('rubik', 64, 64, (c, w, h, r) => { fillBg(c, w, h, '#111'); const cols = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#ecf0f1', '#e67e22']; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.fillStyle = cols[(r() * 6) | 0]; rr(c, 3 + x * 20.3, 3 + y * 20.3, 17.5, 17.5, 3); c.fill(); } });
L('game_box', 192, 128, (c, w, h) => { fillBg(c, w, h, '#1d3557'); for (let i = 0; i < 4; i++) circle(c, 40 + i * 36, 80, 14, ['#e63946', '#f1faee', '#a8dadc', '#ffbe0b'][i]); text(c, 'SNEAKY', w / 2, 30, 30, '#ffbe0b', { font: FONT_B, stroke: '#000', strokeW: 5 }); });
L('cushion_print', 96, 96, (c, w, h) => { fillBg(c, w, h, '#e76f51'); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) circle(c, 12 + x * 24, 12 + y * 24, 6, '#f4a261'); });
L('sleeping_bag', 128, 96, (c, w, h) => { fillBg(c, w, h, '#2a6f97'); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, 0, 2, h); } });
L('trail_map', 192, 128, (c, w, h, r) => { fillBg(c, w, h, '#e8dcb5'); c.fillStyle = '#9cc48a'; for (let i = 0; i < 8; i++) circle(c, r() * w, r() * h, 14 + r() * 16, '#9cc48a'); c.fillStyle = '#7ab0d8'; c.beginPath(); c.ellipse(140, 80, 30, 18, 0.3, 0, 7); c.fill(); c.strokeStyle = '#b5452b'; c.lineWidth = 3; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(10, 110); c.bezierCurveTo(60, 30, 100, 120, 180, 20); c.stroke(); c.setLineDash([]); circle(c, 60, 70, 6, '#e63946'); text(c, 'YOU ARE HERE', 60, 88, 9, '#333'); });
L('marshmallow', 96, 128, (c, w, h) => { fillBg(c, w, h, '#e8f1ff'); for (let i = 0; i < 4; i++) { c.fillStyle = '#fff'; rr(c, 14 + (i % 2) * 36, 46 + Math.floor(i / 2) * 32, 30, 26, 10); c.fill(); c.strokeStyle = '#cdd6e6'; c.stroke(); } text(c, 'FLUFFS', w / 2, 22, 18, '#e05a8a', { font: FONT_B }); });
L('lifebuoy_txt', 256, 32, (c, w, h) => { c.clearRect(0, 0, w, h); text(c, 'S.S. PROPSALOT   S.S. PROPSALOT', w / 2, h / 2, 16, '#111', { font: FONT_B }); });
L('hazard_stripe', 128, 32, (c, w, h) => { fillBg(c, w, h, '#f2c12e'); c.fillStyle = '#111'; for (let x = -32; x < w; x += 24) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 12, h); c.lineTo(x + 12 + h, 0); c.lineTo(x + h, 0); c.fill(); } });
L('wood_sign_blank', 128, 64, (c, w, h, r) => { fillBg(c, w, h, '#8a5a32'); noiseFill(c, w, h, 0.2, 51); text(c, 'KEEP OUT', w / 2, h / 2, 20, '#2b1a0e', { font: FONT_B }); });
L('dartboard', 128, 128, (c, w, h) => { circle(c, 64, 64, 64, '#111'); for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? '#e8dcc0' : '#151515'; c.beginPath(); c.moveTo(64, 64); c.arc(64, 64, 54, i * Math.PI / 10, (i + 1) * Math.PI / 10); c.fill(); } for (const rr2 of [54, 34]) { c.strokeStyle = '#c0392b'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, rr2 - 3, 0, 7); c.stroke(); } circle(c, 64, 64, 8, '#2e8b57'); circle(c, 64, 64, 4, '#c0392b'); });
L('fridge_note', 64, 64, (c, w, h) => { fillBg(c, w, h, '#fff'); text(c, 'BUY', w / 2, 14, 11, '#c22'); text(c, 'MILK!', w / 2, 30, 13, '#c22'); c.fillStyle = '#2b4f8e'; c.fillRect(10, 44, 40, 2); });
L('tv_menu', 192, 128, (c, w, h) => { fillBg(c, w, h, '#0f2350'); text(c, 'NOW PLAYING', w / 2, 20, 14, '#9fd8ff'); text(c, 'HIDE & SEEK', w / 2, 60, 24, '#fff', { font: FONT_B }); text(c, 'CHAMPIONSHIP', w / 2, 90, 16, '#ffd23f'); });

// ---------------------------------------------------------------- layout
let _layout = null;
export function getLayout() {
  if (_layout) return _layout;
  const items = DEFS.map((d) => d).sort((a, b) => b.h - a.h || b.w - a.w);
  const PAD = 4; let x = PAD, y = PAD, rowH = 0;
  const rects = {};
  for (const d of items) {
    if (x + d.w + PAD > ATLAS_W) { x = PAD; y += rowH + PAD * 2; rowH = 0; }
    if (y + d.h + PAD > ATLAS_H) throw new Error('label atlas overflow at ' + d.name);
    d.px = x; d.py = y;
    rects[d.name] = [x / ATLAS_W, 1 - (y + d.h) / ATLAS_H, (x + d.w) / ATLAS_W, 1 - y / ATLAS_H];
    x += d.w + PAD * 2; rowH = Math.max(rowH, d.h);
  }
  _layout = { rects, items, usedH: y + rowH + PAD };
  return _layout;
}
export function labelRect(name) {
  const r = getLayout().rects[name];
  if (!r) { if (typeof console !== 'undefined') console.warn('missing label', name); return getLayout().rects.barcode; }
  return r;
}
export function labelAspect(name) { const d = DEFS.find((x) => x.name === name); return d ? d.w / d.h : 1; }

// Draw the whole atlas into a canvas (browser only)
export function drawAtlas() {
  const lay = getLayout();
  const cv = document.createElement('canvas'); cv.width = ATLAS_W; cv.height = ATLAS_H;
  const c = cv.getContext('2d');
  c.fillStyle = '#808080'; c.fillRect(0, 0, ATLAS_W, ATLAS_H);
  for (const d of lay.items) {
    c.save();
    c.beginPath(); c.rect(d.px - 3, d.py - 3, d.w + 6, d.h + 6); c.clip();
    c.translate(d.px, d.py);
    const rng = mulberry32(hashStr(d.name));
    try { d.draw(c, d.w, d.h, rng); } catch (e) { console.warn('label draw failed', d.name, e); }
    c.restore();
    // bleed: extend edge pixels into padding to avoid mip seams
    try {
      c.drawImage(cv, d.px, d.py, d.w, 1, d.px, d.py - 3, d.w, 3);
      c.drawImage(cv, d.px, d.py + d.h - 1, d.w, 1, d.px, d.py + d.h, d.w, 3);
      c.drawImage(cv, d.px, d.py - 3, 1, d.h + 6, d.px - 3, d.py - 3, 3, d.h + 6);
      c.drawImage(cv, d.px + d.w - 1, d.py - 3, 1, d.h + 6, d.px + d.w, d.py - 3, 3, d.h + 6);
    } catch (e) { /* ignore */ }
  }
  return cv;
}
