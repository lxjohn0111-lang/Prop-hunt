// Layered 2.5D grid navigation for bots. Each cell can hold several walkable layers
// (ground floor, upstairs, ship hold + deck, under + on top of a giant bed...).
// A node is (layer * N + cell). A* + string pulling over nodes.
import { PHYS } from './constants.js';

const L = 4; // max layers per cell

export class NavGrid {
  constructor(world, bounds, cell = 0.35, radius = 0.24, height = 1.7) {
    this.world = world; this.cell = cell; this.radius = radius; this.height = height;
    this.x0 = bounds.x0; this.z0 = bounds.z0;
    this.nx = Math.ceil((bounds.x1 - bounds.x0) / cell);
    this.nz = Math.ceil((bounds.z1 - bounds.z0) / cell);
    this.N = this.nx * this.nz; this.L = L;
    this.h = new Float32Array(this.N * L).fill(NaN);
    this.comp = new Int32Array(this.N * L).fill(-1);
    this.mainComp = 0;
  }
  idx(ix, iz) { return iz * this.nx + ix; }
  cx(ix) { return this.x0 + (ix + 0.5) * this.cell; }
  cz(iz) { return this.z0 + (iz + 0.5) * this.cell; }
  toCell(x, z) { return [Math.floor((x - this.x0) / this.cell), Math.floor((z - this.z0) / this.cell)]; }
  inside(ix, iz) { return ix >= 0 && iz >= 0 && ix < this.nx && iz < this.nz; }
  walk(ix, iz) { return this.inside(ix, iz) && !Number.isNaN(this.h[this.idx(ix, iz)]); }
  cellOf(n) { return n % this.N; }
  nodeXYZ(n) { const c = n % this.N, ix = c % this.nx, iz = (c / this.nx) | 0; return [this.cx(ix), this.h[n], this.cz(iz)]; }

  build() {
    const w = this.world, r = this.radius, N = this.N;
    const tops = [];
    for (let iz = 0; iz < this.nz; iz++) for (let ix = 0; ix < this.nx; ix++) {
      const x = this.cx(ix), z = this.cz(iz), c = this.idx(ix, iz);
      tops.length = 0;
      w.query(x - 0.02, -50, z - 0.02, x + 0.02, 50, z + 0.02, (b) => { tops.push(b.y1); });
      tops.sort((a, b) => a - b);
      let n = 0, last = -1e9;
      for (const t of tops) {
        if (n >= L) break;
        if (t - last < 0.25) continue;
        if (!w.isFree(x, t + 0.02, z, 0.03, 0.26)) continue; // something solid right on top
        if (w.isFree(x, t + 0.3, z, r, this.height - 0.3)) { this.h[n * N + c] = t; n++; last = t; }
      }
    }
  }

  // enumerate neighbour nodes of node n: fn(ni, cost)
  _neighbors(n, fn) {
    const N = this.N, c = n % N, h0 = this.h[n], ix = c % this.nx, iz = (c / this.nx) | 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nx = ix + dx, nz = iz + dz;
      if (!this.inside(nx, nz)) continue;
      const ni = this._layerNear(this.idx(nx, nz), h0);
      if (ni < 0) continue;
      if (dx && dz) { // no corner cutting
        if (!this.inside(ix + dx, iz) || !this.inside(ix, iz + dz)) continue;
        if (this._layerNear(this.idx(ix + dx, iz), h0) < 0 || this._layerNear(this.idx(ix, iz + dz), h0) < 0) continue;
      }
      fn(ni, dx && dz ? 1.4142 : 1);
    }
  }
  // node in cell c whose height is within step of y (closest), or -1
  _layerNear(c, y, tol = PHYS.step) {
    let best = -1, bd = tol;
    for (let l = 0; l < L; l++) { const k = l * this.N + c, hh = this.h[k]; if (Number.isNaN(hh)) break; const d = Math.abs(hh - y); if (d <= bd) { bd = d; best = k; } }
    return best;
  }

  computeComponents() {
    let id = 0; const sizes = [];
    const q = new Int32Array(this.N * L);
    for (let i = 0; i < this.h.length; i++) {
      if (Number.isNaN(this.h[i]) || this.comp[i] >= 0) continue;
      let qh = 0, qt = 0; q[qt++] = i; this.comp[i] = id; let size = 0;
      while (qh < qt) {
        const c = q[qh++]; size++;
        this._neighbors(c, (ni) => { if (this.comp[ni] < 0) { this.comp[ni] = id; q[qt++] = ni; } });
      }
      sizes.push(size); id++;
    }
    this.compSizes = sizes;
    let best = 0; for (let i = 1; i < sizes.length; i++) if (sizes[i] > sizes[best]) best = i;
    this.mainComp = best;
    this.walkable = []; for (let i = 0; i < this.h.length; i++) if (this.comp[i] === this.mainComp) this.walkable.push(i);
  }

  // pick the component that contains most of these [x,y,z] points as the 'main' playable area
  setMainFrom(points) {
    const votes = new Map();
    for (const p of points) { const n = this.nodeAt(p[0], p[1] ?? 0, p[2], false); if (n >= 0) { const c = this.comp[n]; votes.set(c, (votes.get(c) || 0) + 1); } }
    let best = -1, bv = 0; for (const [c, v] of votes) if (v > bv) { bv = v; best = c; }
    if (best >= 0) this.mainComp = best;
    this.walkable = []; for (let i = 0; i < this.h.length; i++) if (this.comp[i] === this.mainComp) this.walkable.push(i);
  }

  // node directly under a position (floor the feet stand on), or -1
  nodeAt(x, y, z, mainOnly = true) {
    const [ix, iz] = this.toCell(x, z); if (!this.inside(ix, iz)) return -1;
    const c = this.idx(ix, iz); let best = -1, bh = -1e9;
    for (let l = 0; l < L; l++) { const k = l * this.N + c, hh = this.h[k]; if (Number.isNaN(hh)) break; if (hh <= y + 0.6 && hh > bh && (!mainOnly || this.comp[k] === this.mainComp)) { bh = hh; best = k; } }
    if (best < 0) { for (let l = 0; l < L; l++) { const k = l * this.N + c; if (Number.isNaN(this.h[k])) break; if (!mainOnly || this.comp[k] === this.mainComp) return k; } }
    return best;
  }
  nearestNode(x, y, z, maxR = 6) {
    const n0 = this.nodeAt(x, y, z); if (n0 >= 0 && Math.abs(this.h[n0] - y) < 1.2) return n0;
    const [cx, cz] = this.toCell(x, z), R = Math.ceil(maxR / this.cell);
    let best = n0, bd = n0 >= 0 ? (this.h[n0] - y) ** 2 * 4 + 0.5 : 1e9;
    for (let r = 1; r <= R; r++) {
      if (best >= 0 && bd < (r * this.cell) ** 2) break;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const ix = cx + dx, iz = cz + dz; if (!this.inside(ix, iz)) continue;
        const c = this.idx(ix, iz);
        for (let l = 0; l < L; l++) {
          const k = l * this.N + c, hh = this.h[k]; if (Number.isNaN(hh)) break;
          if (this.comp[k] !== this.mainComp) continue;
          const d = (dx * dx + dz * dz) * this.cell * this.cell + (hh - y) ** 2 * 4;
          if (d < bd) { bd = d; best = k; }
        }
      }
    }
    return best;
  }
  isReachable(x, y, z) { const n = this.nodeAt(x, y, z); return n >= 0; }

  randomNode(rng, filter) {
    const W = this.walkable; if (!W || !W.length) return -1;
    for (let i = 0; i < 60; i++) { const n = W[Math.floor(rng() * W.length)]; if (!filter || filter(n)) return n; }
    return W[Math.floor(rng() * W.length)];
  }
  randomPoint(rng, filter) { const n = this.randomNode(rng, filter ? (k) => { const p = this.nodeXYZ(k); return filter(p[0], p[1], p[2]); } : null); return n < 0 ? null : this.nodeXYZ(n); }

  // A* from world pos to world pos, returns array of [x,y,z] waypoints or null
  findPath(sx, sy, sz, tx, ty, tz, maxIter = 12000) {
    const s = this.nearestNode(sx, sy, sz, 3), t = this.nearestNode(tx, ty, tz, 4);
    if (s < 0 || t < 0) return null;
    const M = this.h.length;
    if (!this._g) { this._g = new Float32Array(M); this._from = new Int32Array(M); this._seen = new Int32Array(M); this._closed = new Int32Array(M); this._gen = 0; }
    const gen = ++this._gen;
    const g = this._g, from = this._from, seen = this._seen, closed = this._closed;
    const tc = t % this.N, tix = tc % this.nx, tiz = (tc / this.nx) | 0;
    const hc = (n) => { const c = n % this.N, ix = c % this.nx, iz = (c / this.nx) | 0; const dx = Math.abs(ix - tix), dz = Math.abs(iz - tiz); return (dx + dz) + (1.4142 - 2) * Math.min(dx, dz) + Math.abs(this.h[n] - this.h[t]) * 0.5; };
    const heap = new Heap();
    g[s] = 0; from[s] = -1; seen[s] = gen;
    heap.push(s, hc(s));
    let found = false, iter = 0;
    while (heap.size && iter++ < maxIter) {
      const c = heap.pop();
      if (c === t) { found = true; break; }
      if (closed[c] === gen) continue; closed[c] = gen;
      this._neighbors(c, (ni, cost) => {
        if (closed[ni] === gen) return;
        const ng = g[c] + cost;
        if (seen[ni] !== gen || ng < g[ni]) { seen[ni] = gen; g[ni] = ng; from[ni] = c; heap.push(ni, ng + hc(ni)); }
      });
    }
    if (!found) return null;
    const nodes = [];
    for (let c = t; c !== -1; c = from[c]) nodes.push(c);
    nodes.reverse();
    // string pulling
    const pts = [this.nodeXYZ(nodes[0])];
    let i = 0;
    while (i < nodes.length - 1) {
      let j = Math.min(nodes.length - 1, i + 40);
      for (; j > i + 1; j--) if (this._lineWalkable(nodes[i], nodes[j])) break;
      pts.push(this.nodeXYZ(nodes[j]));
      i = j;
    }
    const last = pts[pts.length - 1];
    if (Math.hypot(last[0] - tx, last[2] - tz) < this.cell * 1.5 && Math.abs(last[1] - ty) < 0.6) { last[0] = tx; last[2] = tz; }
    return pts;
  }
  _lineWalkable(a, b) {
    const ca = a % this.N, cb = b % this.N;
    const ax = ca % this.nx, az = (ca / this.nx) | 0, bx = cb % this.nx, bz = (cb / this.nx) | 0;
    const steps = Math.max(Math.abs(bx - ax), Math.abs(bz - az)) * 2;
    let ph = this.h[a];
    for (let s = 1; s <= steps; s++) {
      const fx = ax + (bx - ax) * s / steps, fz = az + (bz - az) * s / steps;
      for (const ox of [-0.35, 0.35]) for (const oz of [-0.35, 0.35]) {
        const ix = Math.round(fx + ox), iz = Math.round(fz + oz);
        if (!this.inside(ix, iz) || this._layerNear(this.idx(ix, iz), ph) < 0) return false;
      }
      const k = this._layerNear(this.idx(Math.round(fx), Math.round(fz)), ph);
      if (k < 0) return false;
      ph = this.h[k];
    }
    return Math.abs(ph - this.h[b]) <= PHYS.step;
  }
  heightAt(x, y, z) { const n = this.nodeAt(x, y, z, false); return n < 0 ? NaN : this.h[n]; }
  // straight-line check used by bots to skip pathfinding when the target is plainly reachable
  directWalkable(ax, ay, az, bx, by, bz) {
    const a = this.nodeAt(ax, ay, az), b = this.nodeAt(bx, by, bz);
    return a >= 0 && b >= 0 && this._lineWalkable(a, b);
  }
}

class Heap {
  constructor() { this.a = []; this.p = []; }
  get size() { return this.a.length; }
  push(v, pr) {
    const a = this.a, p = this.p; a.push(v); p.push(pr);
    let i = a.length - 1;
    while (i > 0) { const j = (i - 1) >> 1; if (p[j] <= p[i]) break; [a[i], a[j]] = [a[j], a[i]]; [p[i], p[j]] = [p[j], p[i]]; i = j; }
  }
  pop() {
    const a = this.a, p = this.p; const top = a[0];
    const lv = a.pop(), lp = p.pop();
    if (a.length) {
      a[0] = lv; p[0] = lp; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && p[l] < p[m]) m = l;
        if (r < a.length && p[r] < p[m]) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; [p[i], p[m]] = [p[m], p[i]]; i = m;
      }
    }
    return top;
  }
}
