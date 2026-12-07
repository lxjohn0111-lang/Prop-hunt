// Procedural, tileable grayscale detail textures packed into a 2D texture array.
// Value ~0.5 = neutral (multiplies color by 1). Also used as a height field for bump.
import * as THREE from 'three';
import { LAYERS } from '../shared/matdefs.js';

export const DETAIL_N = 256;
const N = DETAIL_N;

function hash2(ix, iy, seed) {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function smooth(t) { return t * t * (3 - 2 * t); }
// periodic value noise, x,y in [0,1), f = integer lattice frequency
function vnoise(x, y, fx, fy, seed) {
  const X = x * fx, Y = y * fy;
  const ix = Math.floor(X), iy = Math.floor(Y);
  const tx = smooth(X - ix), ty = smooth(Y - iy);
  const x0 = ((ix % fx) + fx) % fx, x1 = (x0 + 1) % fx, y0 = ((iy % fy) + fy) % fy, y1 = (y0 + 1) % fy;
  const a = hash2(x0, y0, seed), b = hash2(x1, y0, seed), c = hash2(x0, y1, seed), d = hash2(x1, y1, seed);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}
const MAXF = 64; // never put noise lattice finer than 4 texels (avoids baked-in aliasing)
function fbm(x, y, f, oct, seed, fyMul = 1) {
  let v = 0, amp = 0.5, tot = 0;
  for (let o = 0; o < oct; o++) {
    const fx = Math.min(f, MAXF), fy = Math.min(MAXF, Math.max(1, Math.round(f * fyMul)));
    v += vnoise(x, y, fx, fy, seed + o * 17) * amp; tot += amp; amp *= 0.5; f *= 2;
    if (f > MAXF && f * fyMul > MAXF) break;
  }
  return v / tot;
}
function vn(x, y, fx, fy, seed) { return vnoise(x, y, Math.min(fx, MAXF), Math.min(fy, MAXF), seed); }
// periodic worley: returns [F1, F2, cellHash]
function worley(x, y, f, seed) {
  const X = x * f, Y = y * f; const ix = Math.floor(X), iy = Math.floor(Y);
  let f1 = 9, f2 = 9, id = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const cx = ix + dx, cy = iy + dy;
    const wx = ((cx % f) + f) % f, wy = ((cy % f) + f) % f;
    const px = cx + hash2(wx, wy, seed), py = cy + hash2(wx, wy, seed + 7);
    const d = Math.hypot(px - X, py - Y);
    if (d < f1) { f2 = f1; f1 = d; id = hash2(wx, wy, seed + 3); } else if (d < f2) f2 = d;
  }
  return [f1, f2, id];
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const fract = (v) => v - Math.floor(v);

const GEN = {
  flat: () => 0.5,
  noise: (x, y) => 0.5 + (fbm(x, y, 4, 4, 1) - 0.5) * 0.4 + (fbm(x, y, 32, 2, 9) - 0.5) * 0.08,
  wood: (x, y) => {
    const warp = fbm(x, y, 4, 3, 2) * 0.35;
    const rings = Math.sin((y * 6 + warp + vn(x, y, 2, 2, 5) * 0.4) * Math.PI * 2 * 1.5);
    const streak = fbm(x, y, 4, 4, 3, 16);
    return 0.5 + rings * 0.07 + (streak - 0.5) * 0.4 + (vn(x, y, 8, 64, 4) - 0.5) * 0.06;
  },
  woodfine: (x, y) => {
    const streak = fbm(x, y, 2, 4, 6, 24);
    return 0.5 + (streak - 0.5) * 0.3 + Math.sin((y * 10 + fbm(x, y, 3, 2, 7) * 0.5) * Math.PI * 2) * 0.04;
  },
  brushed: (x, y) => 0.5 + (fbm(x, y, 1, 4, 8, 48) - 0.5) * 0.32 + (fbm(x, y, 8, 2, 10) - 0.5) * 0.1,
  fabric: (x, y) => {
    const F = 48; const cx = Math.floor(x * F), cy = Math.floor(y * F);
    const ux = fract(x * F), uy = fract(y * F);
    const over = (cx + cy) & 1;
    const thread = over ? Math.sin(ux * Math.PI) : Math.sin(uy * Math.PI);
    return 0.36 + thread * 0.22 + (fbm(x, y, 16, 2, 11) - 0.5) * 0.15;
  },
  knit: (x, y) => {
    const F = 24; const cx = Math.floor(x * F); const ux = fract(x * F), uy = fract(y * F * 1.6);
    const v = 1 - Math.abs((ux - 0.5) * 2 - (cx & 1 ? uy - 0.5 : 0.5 - uy) * 0.9);
    return 0.3 + clamp01(v) * 0.32 + (fbm(x, y, 16, 2, 12) - 0.5) * 0.1;
  },
  carpet: (x, y) => 0.5 + (fbm(x, y, 16, 3, 13) - 0.5) * 0.5 + (fbm(x, y, 4, 3, 14) - 0.5) * 0.2,
  leather: (x, y) => { const [f1, f2] = worley(x, y, 24, 15); return 0.42 + clamp01((f2 - f1) * 3) * 0.16 + (fbm(x, y, 8, 2, 16) - 0.5) * 0.12; },
  paper: (x, y) => 0.52 + (fbm(x, y, 16, 4, 17) - 0.5) * 0.12 + (vn(x, y, 64, 4, 18) - 0.5) * 0.05,
  cardboard: (x, y) => 0.5 + Math.sin(x * Math.PI * 2 * 24) * 0.025 + (fbm(x, y, 8, 4, 19) - 0.5) * 0.25 + (hash2(x * N | 0, y * N | 0, 20) > 0.985 ? -0.15 : 0),
  stone: (x, y) => { const [f1, f2] = worley(x, y, 6, 21); return 0.4 + clamp01((f2 - f1) * 2.5) * 0.12 + (fbm(x, y, 8, 4, 22) - 0.5) * 0.35; },
  concrete: (x, y) => 0.5 + (fbm(x, y, 4, 5, 23) - 0.5) * 0.35 + (hash2(x * N | 0, y * N | 0, 24) > 0.97 ? -0.12 : 0) + (fbm(x, y, 64, 1, 25) - 0.5) * 0.08,
  planks: (x, y) => {
    // 8 boards per tile, staggered butt joints, per-board tone + grain direction, bevelled grooves, a few knots
    const rows = 8; const ry = y * rows; const row = Math.floor(ry); const fy = ry - row;
    const off = hash2(row, 0, 26); const len = 0.5; const px = (x + off) / len; const col = Math.floor(px); const fx = px - col;
    const id = hash2(row, ((col % 2) + 2) % 2, 27), id2 = hash2(row, ((col % 2) + 2) % 2, 31);
    const tone = (id - 0.5) * 0.26 + (id2 - 0.5) * 0.08;
    const gy = fy + Math.sin((fx + id) * Math.PI * 2) * 0.08 * id2;
    const grain = (fbm(x * 0.6 + id, y, 3, 4, 28, 24) - 0.5) * 0.28 + Math.sin((gy * 2.2 + fbm(x, y, 4, 2, 29) * 0.7 + id * 5) * Math.PI * 2) * 0.05 + Math.sin((gy * 9 + id * 3) * Math.PI * 2) * 0.015;
    let edge = 1;
    const ey = Math.min(fy, 1 - fy), ex = Math.min(fx, 1 - fx) * len * rows;
    edge *= 0.42 + 0.58 * Math.min(1, ey / 0.06);
    edge *= 0.5 + 0.5 * Math.min(1, ex / 0.025);
    // knots
    const kx = fract(fx * 1.0 + id * 7) - 0.5, ky = (fy - 0.5) * 2.2;
    const knot = id2 > 0.72 ? Math.max(0, 1 - Math.hypot(kx * 3.2, ky * 1.4) * 2.2) : 0;
    return clamp01((0.54 + tone + grain - knot * 0.22) * edge);
  },
  tiles: (x, y) => {
    const T = 4; const fx = fract(x * T), fy = fract(y * T); const id = hash2(Math.floor(x * T), Math.floor(y * T), 30);
    const g = 0.035; const grout = fx < g || fx > 1 - g || fy < g || fy > 1 - g;
    if (grout) return 0.3;
    return 0.56 + (id - 0.5) * 0.06 + (fbm(x, y, 8, 2, 31) - 0.5) * 0.05;
  },
  checker: (x, y) => {
    const T = 4; const ix = Math.floor(x * T), iy = Math.floor(y * T); const fx = fract(x * T), fy = fract(y * T);
    const g = 0.02; if (fx < g || fx > 1 - g || fy < g || fy > 1 - g) return 0.3;
    return ((ix + iy) & 1 ? 0.07 : 0.56) + (fbm(x, y, 8, 2, 32) - 0.5) * 0.04;
  },
  brick: (x, y) => {
    const rows = 8; const ry = y * rows; const row = Math.floor(ry); const fy = ry - row;
    const px = x * 4 + (row & 1) * 0.5; const col = Math.floor(px); const fx = px - col;
    const id = hash2(((col % 4) + 4) % 4, row, 33);
    const mortar = fy < 0.09 || fx < 0.035;
    if (mortar) return 0.66 + (fbm(x, y, 32, 2, 34) - 0.5) * 0.1;
    return 0.42 + (id - 0.5) * 0.14 + (fbm(x, y, 16, 3, 35) - 0.5) * 0.18;
  },
  stripes: (x, y) => {
    const S = 8; const f = fract(x * S);
    const band = f < 0.5 ? 0.44 : 0.56;
    const line = Math.abs(f - 0.5) < 0.02 || f < 0.02 ? -0.08 : 0;
    return band + line + (fbm(x, y, 8, 2, 36) - 0.5) * 0.05;
  },
  damask: (x, y) => {
    const T = 4; const ix = Math.floor(x * T), iy = Math.floor(y * T);
    let ux = fract(x * T) - 0.5, uy = fract(y * T) - 0.5;
    if ((iy & 1)) ux = fract(x * T + 0.5) - 0.5;
    const r = Math.hypot(ux, uy * 0.8), a = Math.atan2(uy, ux);
    const shape = 0.22 + 0.09 * Math.cos(a * 4) + 0.04 * Math.cos(a * 8);
    const inside = r < shape ? 1 : 0;
    const ring = Math.abs(r - shape - 0.06) < 0.012 ? 1 : 0;
    return 0.47 + inside * 0.12 + ring * 0.08 + (fbm(x, y, 8, 2, 37) - 0.5) * 0.04;
  },
  grass: (x, y) => 0.45 + (fbm(x, y, 8, 4, 38) - 0.5) * 0.45 + (vn(x, y, 128, 32, 39) - 0.5) * 0.25,
  sand: (x, y) => 0.5 + (fbm(x, y, 64, 1, 40) - 0.5) * 0.22 + Math.sin((y * 12 + fbm(x, y, 4, 3, 41)) * Math.PI * 2) * 0.04 + (fbm(x, y, 4, 3, 42) - 0.5) * 0.2,
  rust: (x, y) => { const b = fbm(x, y, 4, 5, 43); return 0.5 + (b - 0.5) * 0.6 + (worley(x, y, 16, 44)[0] < 0.12 ? -0.12 : 0); },
  diamond: (x, y) => {
    const T = 8; const ix = Math.floor(x * T), iy = Math.floor(y * T); let ux = fract(x * T) - 0.5, uy = fract(y * T) - 0.5;
    const flip = (ix + iy) & 1; const a = flip ? 0.785 : -0.785;
    const rx = ux * Math.cos(a) - uy * Math.sin(a), ry = ux * Math.sin(a) + uy * Math.cos(a);
    const d = (rx * rx) / 0.09 + (ry * ry) / 0.004;
    return 0.46 + (d < 1 ? 0.16 * (1 - d * 0.5) : 0) + (fbm(x, y, 16, 2, 45) - 0.5) * 0.08;
  },
  leaf: (x, y) => { const [f1, f2, id] = worley(x, y, 10, 46); return 0.32 + clamp01((f2 - f1) * 2) * 0.3 + (id - 0.5) * 0.16 + (fbm(x, y, 16, 2, 47) - 0.5) * 0.1; },
  bark: (x, y) => 0.5 + (fbm(x, y, 16, 4, 48, 0.12) - 0.5) * 0.7 + (vn(x, y, 32, 4, 49) - 0.5) * 0.15,
  shingles: (x, y) => {
    const rows = 8; const ry = y * rows; const row = Math.floor(ry); const fy = ry - row;
    const px = x * 8 + (row & 1) * 0.5; const fx = fract(px); const id = hash2(Math.floor(px) & 7, row, 50);
    const edge = Math.hypot((fx - 0.5) * 1.0, fy - 0.15) > 0.55 ? -0.18 : 0;
    return 0.48 + fy * 0.1 + edge + (id - 0.5) * 0.1 + (fbm(x, y, 16, 2, 51) - 0.5) * 0.1;
  },
  terrazzo: (x, y) => { const [f1, , id] = worley(x, y, 28, 52); const chip = f1 < 0.28 ? (id - 0.5) * 0.5 : 0; return 0.52 + chip + (fbm(x, y, 8, 2, 53) - 0.5) * 0.06; },
  panel: (x, y) => {
    const fx = fract(x * 2), fy = fract(y * 2); const g = 0.012;
    if (fx < g || fy < g) return 0.22;
    if (fx < g * 2.5 || fy < g * 2.5) return 0.62;
    const rv = (Math.hypot(fract(x * 2 + 0.05) - 0.0 - 0.05, fract(y * 2 + 0.05) - 0.05) < 0.018);
    const rv2 = Math.min(Math.hypot(fx - 0.06, fy - 0.06), Math.hypot(fx - 0.94, fy - 0.06), Math.hypot(fx - 0.06, fy - 0.94), Math.hypot(fx - 0.94, fy - 0.94)) < 0.018;
    return 0.5 + (rv || rv2 ? 0.14 : 0) + (fbm(x, y, 8, 3, 54) - 0.5) * 0.08;
  },
  cobble: (x, y) => { const [f1, f2, id] = worley(x, y, 8, 55); const gap = (f2 - f1) < 0.08; return gap ? 0.22 : 0.46 + (id - 0.5) * 0.18 + (fbm(x, y, 16, 3, 56) - 0.5) * 0.15 - f1 * 0.1; },
  plaster: (x, y) => 0.5 + (fbm(x, y, 4, 5, 57) - 0.5) * 0.16 + 0,
  perf: (x, y) => {
    const fx = fract(x * 2), fy = fract(y * 2); if (fx < 0.01 || fy < 0.01) return 0.25;
    const T = 24; const ux = fract(x * T) - 0.5, uy = fract(y * T) - 0.5; const hole = Math.hypot(ux, uy) < 0.14 && hash2(Math.floor(x * T), Math.floor(y * T), 59) > 0.3;
    return hole ? 0.3 : 0.53 + (fbm(x, y, 8, 2, 60) - 0.5) * 0.06;
  },
  water: (x, y) => { const [f1, f2] = worley(x, y, 6, 61); return 0.45 + clamp01(1 - (f2 - f1) * 6) * 0.2; },
};

export function buildDetailArray() {
  const L = LAYERS.length;
  const data = new Uint8Array(N * N * L);
  for (let l = 0; l < L; l++) {
    const g = GEN[LAYERS[l]] || GEN.flat;
    const off = l * N * N;
    for (let j = 0; j < N; j++) {
      const y = j / N;
      for (let i = 0; i < N; i++) {
        const v = g(i / N, y);
        data[off + j * N + i] = Math.max(0, Math.min(255, Math.round(v * 255)));
      }
    }
  }
  const tex = new THREE.DataArrayTexture(data, N, N, L);
  tex.format = THREE.RedFormat;
  tex.type = THREE.UnsignedByteType;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
