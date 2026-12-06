// ModelBuilder: a tiny "Blender in code" DSL. Prop definitions call b.box / b.cyl / b.lathe ...
// Every part gets bevels, proper per-part UV projection, per-vertex surface params and color,
// then everything is merged into a single geometry (plus one for glass) -> 1-2 draw calls per model.
import * as THREE from 'three';
import { MAT, LAYER, ATLAS_LAYER } from '../shared/matdefs.js';
import { labelRect } from './labels.js';
import { mulberry32 } from '../shared/rng.js';

const _c = new THREE.Color();
const _m4 = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _n3 = new THREE.Matrix3();

function partMatrix(o) {
  _e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.rot || 'XYZ');
  _q.setFromEuler(_e);
  _v.set(o.x || 0, o.y || 0, o.z || 0);
  const s = o.s !== undefined ? o.s : 1;
  _s.set((o.sx !== undefined ? o.sx : 1) * s, (o.sy !== undefined ? o.sy : 1) * s, (o.sz !== undefined ? o.sz : 1) * s);
  return new THREE.Matrix4().compose(_v, _q, _s);
}

// ------------------------------------------------------------------ primitive generators
// All return { p:[], n:[], i:[], f:[] } where f = per-vertex face tag (for labels / uv modes)
function prim() { return { p: [], n: [], i: [], f: [], u: null }; }

function addTri(g, a, b, c, want) {
  // orient triangle so its normal agrees with `want`
  const p = g.p;
  const ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2];
  const ux = p[b * 3] - ax, uy = p[b * 3 + 1] - ay, uz = p[b * 3 + 2] - az;
  const vx = p[c * 3] - ax, vy = p[c * 3 + 1] - ay, vz = p[c * 3 + 2] - az;
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  if (nx * want[0] + ny * want[1] + nz * want[2] >= 0) g.i.push(a, b, c); else g.i.push(a, c, b);
}
function addV(g, x, y, z, nx, ny, nz, f) { g.p.push(x, y, z); g.n.push(nx, ny, nz); g.f.push(f); return g.p.length / 3 - 1; }

const FACE_AX = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]; // +x -x +y -y +z -z
export function bevelBox(w, h, d, b) {
  const g = prim();
  const H = [w / 2, h / 2, d / 2];
  b = Math.max(0, Math.min(b, H[0] * 0.45, H[1] * 0.45, H[2] * 0.45));
  const vec = (a, val, out) => { out[a] = val; };
  // faces
  for (let fi = 0; fi < 6; fi++) {
    const [a, s] = FACE_AX[fi];
    const t1 = (a + 1) % 3, t2 = (a + 2) % 3;
    const nrm = [0, 0, 0]; nrm[a] = s;
    const idx = [];
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const pos = [0, 0, 0]; vec(a, s * H[a], pos); vec(t1, u * (H[t1] - b), pos); vec(t2, v * (H[t2] - b), pos);
      idx.push(addV(g, pos[0], pos[1], pos[2], nrm[0], nrm[1], nrm[2], fi));
    }
    addTri(g, idx[0], idx[1], idx[2], nrm); addTri(g, idx[0], idx[2], idx[3], nrm);
  }
  if (b <= 0) return g;
  // edges
  for (let a1 = 0; a1 < 3; a1++) for (let a2 = a1 + 1; a2 < 3; a2++) {
    const a3 = 3 - a1 - a2;
    for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
      const nA = [0, 0, 0]; nA[a1] = s1; const nB = [0, 0, 0]; nB[a2] = s2;
      const want = [nA[0] + nB[0], nA[1] + nB[1], nA[2] + nB[2]];
      const ids = [];
      for (const s3 of [-1, 1]) {
        const pA = [0, 0, 0]; pA[a1] = s1 * H[a1]; pA[a2] = s2 * (H[a2] - b); pA[a3] = s3 * (H[a3] - b);
        const pB = [0, 0, 0]; pB[a1] = s1 * (H[a1] - b); pB[a2] = s2 * H[a2]; pB[a3] = s3 * (H[a3] - b);
        ids.push(addV(g, pA[0], pA[1], pA[2], nA[0], nA[1], nA[2], -1));
        ids.push(addV(g, pB[0], pB[1], pB[2], nB[0], nB[1], nB[2], -1));
      }
      addTri(g, ids[0], ids[1], ids[3], want); addTri(g, ids[0], ids[3], ids[2], want);
    }
  }
  // corners
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const S = [sx, sy, sz];
    const ids = [];
    for (let a = 0; a < 3; a++) {
      const p = [0, 0, 0]; const n = [0, 0, 0]; n[a] = S[a];
      for (let k = 0; k < 3; k++) p[k] = S[k] * (k === a ? H[k] : H[k] - b);
      ids.push(addV(g, p[0], p[1], p[2], n[0], n[1], n[2], -1));
    }
    addTri(g, ids[0], ids[1], ids[2], S);
  }
  return g;
}

// chamfered cylinder / cone. caps: 'both' | 'top' | 'bottom' | 'none'
export function bevelCyl(rt, rb, h, seg, b, caps = 'both', arc = Math.PI * 2) {
  const g = prim();
  const hy = h / 2;
  b = Math.max(0, Math.min(b, h * 0.3, Math.max(rt, rb) * 0.4));
  const slope = (rb - rt) / h; // dr per dy going down
  const sideN = (ang) => { const l = Math.hypot(1, slope); return [Math.sin(ang) / l, slope / l, Math.cos(ang) / l]; };
  const full = arc >= Math.PI * 2 - 1e-6;
  const topCap = caps === 'both' || caps === 'top';
  const botCap = caps === 'both' || caps === 'bottom';
  const rTopEdge = Math.max(0, rt - (topCap && rt > 0 ? b : 0));
  const rBotEdge = Math.max(0, rb - (botCap && rb > 0 ? b : 0));
  const yTopSide = hy - (topCap && rt > 0 ? b : 0);
  const yBotSide = -hy + (botCap && rb > 0 ? b : 0);
  const rings = [];
  const ring = (r, y, nFn, f) => {
    const ids = [];
    for (let s = 0; s <= seg; s++) {
      const ang = (s / seg) * arc;
      const n = nFn(ang);
      ids.push(addV(g, Math.sin(ang) * r, y, Math.cos(ang) * r, n[0], n[1], n[2], f));
    }
    return ids;
  };
  const strip = (A, B, wantFn) => {
    for (let s = 0; s < seg; s++) {
      const ang = ((s + 0.5) / seg) * arc; const w = wantFn(ang);
      addTri(g, A[s], B[s], B[s + 1], w); addTri(g, A[s], B[s + 1], A[s + 1], w);
    }
  };
  const up = () => [0, 1, 0], down = () => [0, -1, 0];
  const radial = (ang) => [Math.sin(ang), 0, Math.cos(ang)];
  // side rings (face tag 10 = side)
  const sTop = ring(rt, yTopSide, sideN, 10), sBot = ring(rb, yBotSide, sideN, 10);
  strip(sTop, sBot, radial);
  if (topCap && rt > 0) {
    const cTop = ring(rTopEdge, hy, up, 11);
    if (b > 0) strip(cTop, sTop, (a) => [Math.sin(a), 1, Math.cos(a)]);
    else { const hard = ring(rt, hy, up, 11); for (let s = 0; s <= seg; s++) cTop[s] = hard[s]; }
    const c = addV(g, 0, hy, 0, 0, 1, 0, 11);
    for (let s = 0; s < seg; s++) addTri(g, c, cTop[s], cTop[s + 1], [0, 1, 0]);
  }
  if (botCap && rb > 0) {
    const cBot = ring(rBotEdge, -hy, down, 12);
    if (b > 0) strip(sBot, cBot, (a) => [Math.sin(a), -1, Math.cos(a)]);
    else { const hard = ring(rb, -hy, down, 12); for (let s = 0; s <= seg; s++) cBot[s] = hard[s]; }
    const c = addV(g, 0, -hy, 0, 0, -1, 0, 12);
    for (let s = 0; s < seg; s++) addTri(g, c, cBot[s], cBot[s + 1], [0, -1, 0]);
  }
  if (!full) { /* open arc: leave as is (used for shells) */ }
  return g;
}

function fromThree(geo, faceTag = 20, flat = false) {
  let gg = geo;
  if (flat) { gg = geo.index ? geo.toNonIndexed() : geo; gg.computeVertexNormals(); }
  const g = prim();
  const pos = gg.attributes.position.array, nor = gg.attributes.normal.array;
  for (let k = 0; k < pos.length; k += 3) { g.p.push(pos[k], pos[k + 1], pos[k + 2]); g.n.push(nor[k], nor[k + 1], nor[k + 2]); g.f.push(faceTag); }
  if (gg.index) { const ix = gg.index.array; for (let k = 0; k < ix.length; k++) g.i.push(ix[k]); }
  else for (let k = 0; k < pos.length / 3; k++) g.i.push(k);
  if (gg.attributes.uv) g.u = Array.from(gg.attributes.uv.array);
  return g;
}

// ------------------------------------------------------------------ builder
export class ModelBuilder {
  constructor(seed = 1) {
    this.lists = { o: [], g: [] };
    this.stack = [new THREE.Matrix4()];
    this.rng = mulberry32(seed);
  }
  // nested transform
  at(o, fn) {
    const m = this.stack[this.stack.length - 1].clone().multiply(partMatrix(o));
    this.stack.push(m); fn(); this.stack.pop();
  }
  _bev(o, dims) {
    if (o.bevel !== undefined) return o.bevel;
    const mn = Math.min(...dims);
    return Math.min(0.02, Math.max(0.0025, mn * 0.12));
  }
  box(w, h, d, o = {}) { this._add(bevelBox(w, h, d, this._bev(o, [w, h, d])), o, 'box', [w, h, d]); }
  // cylinder: rt, rb radii, h height
  cyl(rt, rb, h, o = {}) {
    const seg = this._sk(o.seg || Math.max(8, Math.min(32, Math.round(Math.max(rt, rb) * 90 + 10))));
    const b = o.bevel !== undefined ? o.bevel : Math.min(0.012, Math.max(0.002, Math.min(Math.max(rt, rb), h) * 0.12));
    this._add(bevelCyl(rt, rb, h, seg, b, o.caps || 'both', o.arc || Math.PI * 2), o, 'cyl', [Math.max(rt, rb), h]);
  }
  _sk(n) { return this.segK === 1 || !this.segK ? n : Math.max(5, Math.round(n * this.segK)); }
  cone(r, h, o = {}) { this.cyl(o.rt || 0, r, h, o); }
  sphere(r, o = {}) {
    const ws = this._sk(o.seg || Math.max(10, Math.min(28, Math.round(r * 80 + 10))));
    const geo = new THREE.SphereGeometry(r, ws, o.hseg || Math.max(6, Math.round(ws * 0.66)), o.p0 || 0, o.pl || Math.PI * 2, o.t0 || 0, o.tl || Math.PI);
    this._add(fromThree(geo, 20, o.flat), o, 'sph', [r]);
  }
  torus(R, r, o = {}) {
    const geo = new THREE.TorusGeometry(R, r, this._sk(o.rseg || 8), this._sk(o.seg || Math.max(12, Math.round(R * 60 + 12))), o.arc || Math.PI * 2);
    this._add(fromThree(geo, 21), o, 'tor', [R, r]);
  }
  // points: [[r, y], ...] from bottom to top
  lathe(points, o = {}) {
    const pts = points.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
    const geo = new THREE.LatheGeometry(pts, this._sk(o.seg || 24), o.p0 || 0, o.arc || Math.PI * 2);
    this._add(fromThree(geo, 10, o.flat), o, 'cyl', [Math.max(...points.map((p) => p[0])), points[points.length - 1][1] - points[0][1]]);
  }
  capsule(r, len, o = {}) {
    const geo = new THREE.CapsuleGeometry(r, len, o.cseg || 4, o.seg || 12);
    this._add(fromThree(geo, 10), o, 'cyl', [r, len + r * 2]);
  }
  // points: [[x,y,z],...]
  tube(points, r, o = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])), !!o.closed, 'catmullrom', o.tension ?? 0.5);
    const geo = new THREE.TubeGeometry(curve, o.seg || Math.max(8, points.length * 6), r, o.rseg || 8, !!o.closed);
    this._add(fromThree(geo, 22), o, 'tube', [r]);
  }
  // shape: [[x,y],...] closed polygon in XY plane; extruded along Z, centered
  extrude(shape, depth, o = {}) {
    const s = new THREE.Shape(shape.map(([x, y]) => new THREE.Vector2(x, y)));
    if (o.holes) for (const hpts of o.holes) s.holes.push(new THREE.Path(hpts.map(([x, y]) => new THREE.Vector2(x, y))));
    const bev = o.bevel !== undefined ? o.bevel : Math.min(0.01, depth * 0.2);
    const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, depth - bev * 2), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, curveSegments: o.curve || 10 });
    geo.translate(0, 0, -depth / 2 + bev);
    this._add(fromThree(geo, 23, !!o.flat), o, 'box', [1, 1, depth]);
  }
  // low-poly blob (rocks, bushes): icosahedron with jitter, flat shaded
  blob(r, o = {}) {
    const geo = new THREE.IcosahedronGeometry(r, o.detail ?? 1);
    const p = geo.attributes.position;
    const rng = mulberry32(o.seed || Math.floor(this.rng() * 1e9));
    const jitter = o.jitter ?? 0.18;
    // jitter shared vertices consistently
    const map = new Map();
    for (let i = 0; i < p.count; i++) {
      const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      let j = map.get(k); if (!j) { j = 1 + (rng() - 0.5) * 2 * jitter; map.set(k, j); }
      p.setXYZ(i, p.getX(i) * j, p.getY(i) * j, p.getZ(i) * j);
    }
    geo.computeVertexNormals();
    this._add(fromThree(geo, 20, o.flat !== false), o, 'sph', [r]);
  }
  // thin label plate (decal/poster). faces +Z
  plate(w, h, o = {}) { this.box(w, h, o.t || 0.004, { bevel: 0.0008, ...o }); }

  _add(g, o, kind, dims) {
    const M = this.stack[this.stack.length - 1].clone().multiply(partMatrix(o));
    const det = M.determinant();
    _n3.getNormalMatrix(M);
    const mat = MAT[o.m || 'plastic'] || MAT.plastic;
    const layerName = o.l || mat.l;
    const layer = LAYER[layerName] ?? 0;
    const str = o.str !== undefined ? o.str : mat.s;
    const rough = o.r !== undefined ? o.r : mat.r;
    const metal = o.mt !== undefined ? o.mt : mat.m;
    const emis = o.e !== undefined ? o.e : (mat.e || 0);
    const uvs = o.uvs || mat.uvs || 0.5;
    const glass = o.glass !== undefined ? o.glass : !!mat.glass;
    _c.set(o.c !== undefined ? o.c : '#cccccc');
    const vary = o.vary === false ? 0 : (o.vary ?? 0.05);
    const k = 1 + (this.rng() - 0.5) * 2 * vary;
    const cr = _c.r * k, cg = _c.g * k, cb = _c.b * k;
    const uo = this.rng() * 7, vo = this.rng() * 7;
    const surfZ = layer + Math.min(0.999, str) * 0.9;
    // label config
    const tex = o.tex; let rect = null; const texFaces = o.texFaces || (kind === 'cyl' ? 'side' : 'front');
    if (tex) rect = labelRect(tex);
    // grain axis for boxes
    let grain = -1;
    if (kind === 'box') { const [w, h, d] = dims; grain = w >= h && w >= d ? 0 : h >= d ? 1 : 2; }
    const tallCyl = kind === 'cyl' && dims[1] > dims[0] * 2.2;
    // label ranges for boxes
    let H = null; let bev = 0;
    if (kind === 'box' && tex) { H = [dims[0] / 2, dims[1] / 2, dims[2] / 2]; bev = this._bev(o, dims); }
    // cylinder label vertical range
    let ymin = Infinity, ymax = -Infinity;
    if (tex && kind !== 'box') for (let v = 0; v < g.p.length / 3; v++) { ymin = Math.min(ymin, g.p[v * 3 + 1]); ymax = Math.max(ymax, g.p[v * 3 + 1]); }

    const out = glass ? this.lists.g : this.lists.o;
    const base = { pos: [], nrm: [], col: [], uv: [], surf: [], idx: [] };
    const nv = g.p.length / 3;
    for (let v = 0; v < nv; v++) {
      const x = g.p[v * 3], y = g.p[v * 3 + 1], z = g.p[v * 3 + 2];
      const nx = g.n[v * 3], ny = g.n[v * 3 + 1], nz = g.n[v * 3 + 2];
      const f = g.f[v];
      let u = 0, w = 0, isLabel = false;
      if (rect) {
        if (kind === 'box' && f >= 0) {
          const fi = f; const wantFront = texFaces === 'all' || (texFaces === 'front' && fi === 4) || (texFaces === 'fb' && (fi === 4 || fi === 5)) || (texFaces === 'top' && fi === 2) || (texFaces === 'sides' && (fi === 0 || fi === 1 || fi === 4 || fi === 5)) || (texFaces === 'lr' && (fi === 0 || fi === 1));
          if (wantFront) {
            const [a, s] = FACE_AX[fi];
            let tu, tv, su = 1, sv = 1;
            if (a === 2) { tu = 0; tv = 1; su = s; }
            else if (a === 0) { tu = 2; tv = 1; su = -s; }
            else { tu = 0; tv = 2; sv = -s; }
            const P = [x, y, z];
            const hu = Math.max(1e-6, H[tu] - bev), hv = Math.max(1e-6, H[tv] - bev);
            const fu = (P[tu] * su / hu) * 0.5 + 0.5, fv = (P[tv] * sv / hv) * 0.5 + 0.5;
            u = -1000 + rect[0] + (rect[2] - rect[0]) * fu; w = rect[1] + (rect[3] - rect[1]) * fv; isLabel = true;
          }
        } else if (kind !== 'box' && (f === 10 || f === 20 || f === 22) && texFaces === 'side') {
          let ang = Math.atan2(x, z); if (ang < 0) ang += Math.PI * 2;
          const fu = o.texWrap ? ((ang / (Math.PI * 2)) * o.texWrap) % 1 : ang / (Math.PI * 2);
          const fv = (y - ymin) / Math.max(1e-6, ymax - ymin);
          u = -1000 + rect[0] + (rect[2] - rect[0]) * fu; w = rect[1] + (rect[3] - rect[1]) * fv; isLabel = true;
        } else if (kind !== 'box' && f === 11 && texFaces === 'top') {
          const R = dims[0];
          u = -1000 + rect[0] + (rect[2] - rect[0]) * (x / R * 0.5 + 0.5); w = rect[1] + (rect[3] - rect[1]) * (-z / R * 0.5 + 0.5); isLabel = true;
        }
      }
      if (!isLabel) {
        if (kind === 'cyl' || kind === 'sph' || kind === 'tor' || kind === 'tube') {
          if (Math.abs(ny) > 0.75 && kind === 'cyl') { u = x / uvs; w = z / uvs; }
          else {
            const arcl = Math.atan2(x, z) * Math.max(0.02, dims[0]);
            if (tallCyl) { u = y / uvs; w = arcl / uvs; } else { u = arcl / uvs; w = y / uvs; }
          }
        } else {
          const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
          let ta, tb;
          if (ax >= ay && ax >= az) { ta = 2; tb = 1; } else if (ay >= az) { ta = 0; tb = 2; } else { ta = 0; tb = 1; }
          if (tb === grain) { const t = ta; ta = tb; tb = t; }
          const P = [x, y, z];
          u = P[ta] / uvs; w = P[tb] / uvs;
        }
        u += uo; w += vo;
      }
      // transform
      _v.set(x, y, z).applyMatrix4(M);
      base.pos.push(_v.x, _v.y, _v.z);
      _s.set(nx, ny, nz).applyMatrix3(_n3).normalize();
      base.nrm.push(_s.x, _s.y, _s.z);
      base.col.push(cr, cg, cb);
      base.uv.push(u, w);
      base.surf.push(rough, metal, isLabel ? (layer + Math.min(0.999, str) * 0.9) : surfZ, emis);
    }
    if (det < 0) { for (let t = 0; t < g.i.length; t += 3) base.idx.push(g.i[t], g.i[t + 2], g.i[t + 1]); }
    else for (let t = 0; t < g.i.length; t++) base.idx.push(g.i[t]);
    out.push(base);
  }

  // merge everything. options: { ao: true, center: true }
  finish(opts = {}) {
    const res = {};
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const L of [this.lists.o, this.lists.g]) for (const part of L) for (let i = 0; i < part.pos.length; i += 3) {
      const x = part.pos[i], y = part.pos[i + 1], z = part.pos[i + 2];
      if (x < minX) minX = x; if (y < minY) minY = y; if (z < minZ) minZ = z;
      if (x > maxX) maxX = x; if (y > maxY) maxY = y; if (z > maxZ) maxZ = z;
    }
    if (!isFinite(minX)) { minX = minY = minZ = 0; maxX = maxY = maxZ = 0.1; }
    const center = opts.center !== false;
    const ox = center ? (minX + maxX) / 2 : 0, oz = center ? (minZ + maxZ) / 2 : 0, oy = center ? minY : 0;
    const H = maxY - minY;
    const ao = opts.ao !== false;
    const merge = (list) => {
      if (!list.length) return null;
      let nv = 0, ni = 0; for (const p of list) { nv += p.pos.length / 3; ni += p.idx.length; }
      const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), surf = new Float32Array(nv * 4);
      const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let vo = 0, io = 0;
      for (const p of list) {
        const n = p.pos.length / 3;
        for (let i = 0; i < n; i++) {
          const x = p.pos[i * 3] - ox, y = p.pos[i * 3 + 1] - oy, z = p.pos[i * 3 + 2] - oz;
          pos[(vo + i) * 3] = x; pos[(vo + i) * 3 + 1] = y; pos[(vo + i) * 3 + 2] = z;
          nrm.set(p.nrm.slice(i * 3, i * 3 + 3), (vo + i) * 3);
          let shade = 1;
          if (ao) {
            const t = Math.min(1, y / Math.max(0.12, Math.min(0.3, H * 0.25)));
            shade *= 0.74 + 0.26 * (t * t * (3 - 2 * t));
            const ny = p.nrm[i * 3 + 1]; if (ny < -0.3) shade *= 1 + ny * 0.22;
          }
          col[(vo + i) * 3] = p.col[i * 3] * shade; col[(vo + i) * 3 + 1] = p.col[i * 3 + 1] * shade; col[(vo + i) * 3 + 2] = p.col[i * 3 + 2] * shade;
          uv[(vo + i) * 2] = p.uv[i * 2]; uv[(vo + i) * 2 + 1] = p.uv[i * 2 + 1];
          surf.set(p.surf.slice(i * 4, i * 4 + 4), (vo + i) * 4);
        }
        for (let k = 0; k < p.idx.length; k++) idx[io + k] = p.idx[k] + vo;
        vo += n; io += p.idx.length;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setAttribute('surf', new THREE.BufferAttribute(surf, 4));
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      return geo;
    };
    res.geo = merge(this.lists.o);
    res.glass = merge(this.lists.g);
    res.size = [maxX - minX, maxY - minY, maxZ - minZ];
    res.offset = [ox, oy, oz];
    res.tris = (res.geo ? res.geo.index.count / 3 : 0) + (res.glass ? res.glass.index.count / 3 : 0);
    return res;
  }
}
