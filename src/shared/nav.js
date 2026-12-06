// 2.5D grid navigation for bots: a heightfield of the lowest walkable surface per cell + A*.
import { PHYS } from './constants.js';

export class NavGrid {
  constructor(world, bounds, cell = 0.5, radius = 0.3, height = 1.7) {
    this.world = world; this.cell = cell; this.radius = radius; this.height = height;
    this.x0 = bounds.x0; this.z0 = bounds.z0;
    this.nx = Math.ceil((bounds.x1 - bounds.x0) / cell);
    this.nz = Math.ceil((bounds.z1 - bounds.z0) / cell);
    this.h = new Float32Array(this.nx * this.nz).fill(NaN);
    this.comp = new Int32Array(this.nx * this.nz).fill(-1);
  }
  idx(ix, iz) { return iz * this.nx + ix; }
  cx(ix) { return this.x0 + (ix + 0.5) * this.cell; }
  cz(iz) { return this.z0 + (iz + 0.5) * this.cell; }
  toCell(x, z) { return [Math.floor((x - this.x0) / this.cell), Math.floor((z - this.z0) / this.cell)]; }
  inside(ix, iz) { return ix >= 0 && iz >= 0 && ix < this.nx && iz < this.nz; }
  walk(ix, iz) { return this.inside(ix, iz) && !Number.isNaN(this.h[this.idx(ix, iz)]); }

  build() {
    const w = this.world, r = this.radius;
    const tops = [];
    for (let iz = 0; iz < this.nz; iz++) for (let ix = 0; ix < this.nx; ix++) {
      const x = this.cx(ix), z = this.cz(iz);
      tops.length = 0;
      w.query(x - 0.02, -50, z - 0.02, x + 0.02, 50, z + 0.02, (b) => { tops.push(b.y1); });
      tops.sort((a, b) => a - b);
      let hh = NaN;
      for (const t of tops) {
        if (w.isFree(x, t + 0.06, z, r, this.height - 0.06)) { hh = t; break; }
      }
      this.h[this.idx(ix, iz)] = hh;
    }
  }

  // connected components (so bots only target reachable places)
  computeComponents() {
    let id = 0; const sizes = [];
    const q = new Int32Array(this.nx * this.nz);
    for (let i = 0; i < this.h.length; i++) {
      if (Number.isNaN(this.h[i]) || this.comp[i] >= 0) continue;
      let qh = 0, qt = 0; q[qt++] = i; this.comp[i] = id; let size = 0;
      while (qh < qt) {
        const c = q[qh++]; size++;
        const ix = c % this.nx, iz = (c / this.nx) | 0;
        this._neighbors(ix, iz, (nx, nz, ni) => { if (this.comp[ni] < 0) { this.comp[ni] = id; q[qt++] = ni; } });
      }
      sizes.push(size); id++;
    }
    this.compSizes = sizes;
    let best = 0; for (let i = 1; i < sizes.length; i++) if (sizes[i] > sizes[best]) best = i;
    this.mainComp = best;
  }

  _neighbors(ix, iz, fn) {
    const h0 = this.h[this.idx(ix, iz)];
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nx = ix + dx, nz = iz + dz;
      if (!this.walk(nx, nz)) continue;
      const ni = this.idx(nx, nz);
      if (Math.abs(this.h[ni] - h0) > PHYS.step) continue;
      if (dx && dz) { // no corner cutting
        if (!this.walk(ix + dx, iz) || !this.walk(ix, iz + dz)) continue;
        if (Math.abs(this.h[this.idx(ix + dx, iz)] - h0) > PHYS.step || Math.abs(this.h[this.idx(ix, iz + dz)] - h0) > PHYS.step) continue;
      }
      fn(nx, nz, ni, dx && dz ? 1.4142 : 1);
    }
  }

  nearestWalkable(x, z, maxR = 6) {
    const [cx, cz] = this.toCell(x, z);
    if (this.walk(cx, cz) && this.comp[this.idx(cx, cz)] === this.mainComp) return [cx, cz];
    const R = Math.ceil(maxR / this.cell);
    for (let r = 1; r <= R; r++) {
      let best = null, bd = 1e9;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const ix = cx + dx, iz = cz + dz;
        if (this.walk(ix, iz) && this.comp[this.idx(ix, iz)] === this.mainComp) {
          const d = dx * dx + dz * dz; if (d < bd) { bd = d; best = [ix, iz]; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  randomCell(rng, filter) {
    for (let i = 0; i < 400; i++) {
      const ix = Math.floor(rng() * this.nx), iz = Math.floor(rng() * this.nz);
      const k = this.idx(ix, iz);
      if (!Number.isNaN(this.h[k]) && this.comp[k] === this.mainComp && (!filter || filter(ix, iz))) return [ix, iz];
    }
    return null;
  }

  // A* from world pos to world pos, returns array of [x,y,z] waypoints or null
  findPath(sx, sz, tx, tz, maxIter = 9000) {
    const s = this.nearestWalkable(sx, sz, 3), t = this.nearestWalkable(tx, tz, 4);
    if (!s || !t) return null;
    const N = this.nx * this.nz;
    if (!this._g || this._g.length !== N) {
      this._g = new Float32Array(N); this._from = new Int32Array(N); this._seen = new Int32Array(N); this._closed = new Int32Array(N); this._gen = 0;
    }
    const gen = ++this._gen;
    const g = this._g, from = this._from, seen = this._seen, closed = this._closed;
    const si = this.idx(s[0], s[1]), ti = this.idx(t[0], t[1]);
    const heap = new Heap();
    g[si] = 0; from[si] = -1; seen[si] = gen;
    heap.push(si, this._hcost(s[0], s[1], t[0], t[1]));
    let found = false, iter = 0;
    while (heap.size && iter++ < maxIter) {
      const c = heap.pop();
      if (c === ti) { found = true; break; }
      if (closed[c] === gen) continue; closed[c] = gen;
      const ix = c % this.nx, iz = (c / this.nx) | 0;
      this._neighbors(ix, iz, (nx, nz, ni, cost) => {
        if (closed[ni] === gen) return;
        const ng = g[c] + cost;
        if (seen[ni] !== gen || ng < g[ni]) {
          seen[ni] = gen; g[ni] = ng; from[ni] = c;
          heap.push(ni, ng + this._hcost(nx, nz, t[0], t[1]));
        }
      });
    }
    if (!found) return null;
    const cells = [];
    for (let c = ti; c !== -1; c = from[c]) cells.push(c);
    cells.reverse();
    // string pulling
    const pts = [];
    let i = 0;
    pts.push(this._pt(cells[0]));
    while (i < cells.length - 1) {
      let j = cells.length - 1;
      for (; j > i + 1; j--) if (this._lineWalkable(cells[i], cells[j])) break;
      pts.push(this._pt(cells[j]));
      i = j;
    }
    // finish exactly at target if target cell is the goal
    const last = pts[pts.length - 1];
    if (Math.hypot(last[0] - tx, last[2] - tz) < this.cell * 1.5) { last[0] = tx; last[2] = tz; }
    return pts;
  }
  _pt(c) { const ix = c % this.nx, iz = (c / this.nx) | 0; return [this.cx(ix), this.h[c], this.cz(iz)]; }
  _hcost(ax, az, bx, bz) { const dx = Math.abs(ax - bx), dz = Math.abs(az - bz); return (dx + dz) + (1.4142 - 2) * Math.min(dx, dz); }
  _lineWalkable(a, b) {
    const ax = a % this.nx, az = (a / this.nx) | 0, bx = b % this.nx, bz = (b / this.nx) | 0;
    const steps = Math.max(Math.abs(bx - ax), Math.abs(bz - az)) * 2;
    let ph = this.h[a];
    for (let s = 1; s <= steps; s++) {
      const fx = ax + (bx - ax) * s / steps, fz = az + (bz - az) * s / steps;
      // check the cells touched by a fat line
      for (const ox of [-0.35, 0.35]) for (const oz of [-0.35, 0.35]) {
        const ix = Math.round(fx + ox), iz = Math.round(fz + oz);
        if (!this.walk(ix, iz)) return false;
        const hh = this.h[this.idx(ix, iz)];
        if (Math.abs(hh - ph) > PHYS.step) return false;
      }
      ph = this.h[this.idx(Math.round(fx), Math.round(fz))];
    }
    return true;
  }
  heightAt(x, z) { const [ix, iz] = this.toCell(x, z); if (!this.walk(ix, iz)) return NaN; return this.h[this.idx(ix, iz)]; }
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
