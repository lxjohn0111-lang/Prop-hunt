// Collision world shared by client & server.
//  - statics: axis aligned boxes (walls, floors, furniture frames) in a 2D (XZ) spatial hash
//  - props:   map props as yaw-rotated boxes (bottom-centered) in a second hash
//  - players: passed per query (few of them)

const EPS = 1e-4;

function cellKey(ix, iz) { return (ix + 2048) * 4096 + (iz + 2048); }

export class World {
  constructor(cell = 2) {
    this.cell = cell;
    this.statics = [];
    this.sgrid = new Map();
    this.props = [];
    this.pgrid = new Map();
    this._stamp = 1;
    this.minY = -30;
  }

  // ---------- statics ----------
  addStatic(x0, y0, z0, x1, y1, z1, info = {}) {
    const b = { x0: Math.min(x0, x1), y0: Math.min(y0, y1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), z1: Math.max(z0, z1), id: this.statics.length, kind: 's', stamp: 0, ...info };
    this.statics.push(b);
    this._insert(this.sgrid, b);
    return b;
  }
  _cells(b, fn) {
    const c = this.cell;
    const ix0 = Math.floor(b.x0 / c), ix1 = Math.floor(b.x1 / c);
    const iz0 = Math.floor(b.z0 / c), iz1 = Math.floor(b.z1 / c);
    for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) fn(cellKey(ix, iz));
  }
  _insert(grid, b) {
    this._cells(b, (k) => { let a = grid.get(k); if (!a) { a = []; grid.set(k, a); } a.push(b); });
  }
  _remove(grid, b) {
    this._cells(b, (k) => { const a = grid.get(k); if (a) { const i = a.indexOf(b); if (i >= 0) a.splice(i, 1); } });
  }

  // ---------- props ----------
  // p: {id,type,x,y,z,yaw,hw,h,hd,solid}
  addProp(p) {
    p.kind = 'p'; p.stamp = 0; p.alive = p.alive !== false;
    this._propAabb(p);
    this.props[p.id] = p;
    this._insert(this.pgrid, p);
    return p;
  }
  _propAabb(p) {
    const c = Math.abs(Math.cos(p.yaw)), s = Math.abs(Math.sin(p.yaw));
    let ex = c * p.hw + s * p.hd, ez = s * p.hw + c * p.hd;
    // rotated boxes: shrink the AABB a little so diagonal props don't feel bloated
    const diag = Math.min(c, s);
    if (diag > 0.05) { const k = 1 - diag * 0.25; ex *= k; ez *= k; }
    p.x0 = p.x - ex; p.x1 = p.x + ex; p.z0 = p.z - ez; p.z1 = p.z + ez; p.y0 = p.y; p.y1 = p.y + p.h;
  }
  moveProp(p, x, y, z, yaw) {
    this._remove(this.pgrid, p);
    p.x = x; p.y = y; p.z = z; if (yaw !== undefined) p.yaw = yaw;
    this._propAabb(p);
    this._insert(this.pgrid, p);
  }
  setPropAlive(p, alive) {
    if (p.alive === alive) return;
    p.alive = alive;
    if (alive) this._insert(this.pgrid, p); else this._remove(this.pgrid, p);
  }

  // ---------- queries ----------
  // calls fn(box) for every solid box overlapping the AABB. opts.props (default true) opts.pushable (include non solid props)
  query(x0, y0, z0, x1, y1, z1, fn, opts) {
    const stamp = ++this._stamp;
    const c = this.cell;
    const ix0 = Math.floor(x0 / c), ix1 = Math.floor(x1 / c), iz0 = Math.floor(z0 / c), iz1 = Math.floor(z1 / c);
    const useProps = !opts || opts.props !== false;
    const pushable = opts && opts.pushable;
    const ignore = opts && opts.ignoreProp;
    for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
      const k = cellKey(ix, iz);
      const a = this.sgrid.get(k);
      if (a) for (const b of a) {
        if (b.stamp === stamp) continue; b.stamp = stamp;
        if (b.noCollide) continue;
        if (b.x1 > x0 && b.x0 < x1 && b.y1 > y0 && b.y0 < y1 && b.z1 > z0 && b.z0 < z1) { if (fn(b) === true) return; }
      }
      if (!useProps) continue;
      const pa = this.pgrid.get(k);
      if (pa) for (const b of pa) {
        if (b.stamp === stamp) continue; b.stamp = stamp;
        if (!b.solid && !pushable) continue;
        if (b === ignore) continue;
        if (b.x1 > x0 && b.x0 < x1 && b.y1 > y0 && b.y0 < y1 && b.z1 > z0 && b.z0 < z1) { if (fn(b) === true) return; }
      }
    }
  }

  isFree(x, y, z, hw, h, opts) {
    let free = true;
    this.query(x - hw, y + EPS, z - hw, x + hw, y + h, z + hw, () => { free = false; return true; }, opts);
    return free;
  }

  // highest surface top below (x,y,z) within a footprint; returns -Infinity if none
  groundHeight(x, y, z, hw = 0.05, opts) {
    let best = -Infinity;
    this.query(x - hw, y - 50, z - hw, x + hw, y + 0.01, z + hw, (b) => { if (b.y1 <= y + 0.01 && b.y1 > best) best = b.y1; }, opts);
    return best;
  }

  // ---------- raycast ----------
  // returns {t, kind:'s'|'p'|'pl', obj, nx,ny,nz} or null
  // opts: { props:true, statics:true, players:[...bodies], ignorePlayer:id, ignoreProp:p, propFilter:fn, nonSolidProps:true }
  raycast(ox, oy, oz, dx, dy, dz, maxT, opts = {}) {
    let best = null; let bestT = maxT;
    const stamp = ++this._stamp;
    const useProps = opts.props !== false;
    const useStatics = opts.statics !== false;
    const c = this.cell;
    const test = (b, isProp) => {
      if (b.stamp === stamp) return; b.stamp = stamp;
      if (isProp) {
        if (!b.alive) return;
        if (opts.ignoreProp === b) return;
        if (opts.propFilter && !opts.propFilter(b)) return;
        const r = rayObb(ox, oy, oz, dx, dy, dz, b.x, b.y, b.z, b.yaw, b.hw, b.h, b.hd, bestT);
        if (r && r.t < bestT) { bestT = r.t; best = { t: r.t, kind: 'p', obj: b, nx: r.nx, ny: r.ny, nz: r.nz }; }
      } else {
        if (b.noRay) return;
        const r = rayAabb(ox, oy, oz, dx, dy, dz, b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, bestT);
        if (r && r.t < bestT) { bestT = r.t; best = { t: r.t, kind: 's', obj: b, nx: r.nx, ny: r.ny, nz: r.nz }; }
      }
    };
    // 2D DDA over the XZ grid
    let ix = Math.floor(ox / c), iz = Math.floor(oz / c);
    const stepX = dx > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
    const tDeltaX = Math.abs(dx) > 1e-9 ? c / Math.abs(dx) : Infinity;
    const tDeltaZ = Math.abs(dz) > 1e-9 ? c / Math.abs(dz) : Infinity;
    let tMaxX = Math.abs(dx) > 1e-9 ? ((dx > 0 ? (ix + 1) * c - ox : ox - ix * c) / Math.abs(dx)) : Infinity;
    let tMaxZ = Math.abs(dz) > 1e-9 ? ((dz > 0 ? (iz + 1) * c - oz : oz - iz * c) / Math.abs(dz)) : Infinity;
    let tCell = 0;
    for (let guard = 0; guard < 400; guard++) {
      const k = cellKey(ix, iz);
      if (useStatics) { const a = this.sgrid.get(k); if (a) for (const b of a) test(b, false); }
      if (useProps) { const a = this.pgrid.get(k); if (a) for (const b of a) test(b, true); }
      // next cell
      if (tMaxX < tMaxZ) { tCell = tMaxX; tMaxX += tDeltaX; ix += stepX; }
      else { tCell = tMaxZ; tMaxZ += tDeltaZ; iz += stepZ; }
      if (tCell > bestT) break;
    }
    if (opts.players) {
      for (const p of opts.players) {
        if (p.id === opts.ignorePlayer || p.alive === false) continue;
        let r;
        if (p.hd !== undefined) r = rayObb(ox, oy, oz, dx, dy, dz, p.x, p.y, p.z, p.yaw || 0, p.hw, p.h, p.hd, bestT);
        else r = rayAabb(ox, oy, oz, dx, dy, dz, p.x - p.hw, p.y, p.z - p.hw, p.x + p.hw, p.y + p.h, p.z + p.hw, bestT);
        if (r && r.t < bestT) { bestT = r.t; best = { t: r.t, kind: 'pl', obj: p, nx: r.nx, ny: r.ny, nz: r.nz }; }
      }
    }
    return best;
  }

  // line of sight helper (statics + solid props)
  los(ax, ay, az, bx, by, bz, opts) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const d = Math.hypot(dx, dy, dz);
    if (d < 1e-4) return true;
    const h = this.raycast(ax, ay, az, dx / d, dy / d, dz / d, d - 0.05, { propFilter: (p) => p.solid && p.h > 0.9, ...(opts || {}) });
    return !h;
  }
}

export function rayAabb(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1, maxT) {
  let tmin = 0, tmax = maxT, nAxis = -1, nSign = 0;
  // X
  if (Math.abs(dx) < 1e-12) { if (ox < x0 || ox > x1) return null; }
  else {
    const inv = 1 / dx; let t1 = (x0 - ox) * inv, t2 = (x1 - ox) * inv; let s = -1;
    if (t1 > t2) { const tt = t1; t1 = t2; t2 = tt; s = 1; }
    if (t1 > tmin) { tmin = t1; nAxis = 0; nSign = s; }
    if (t2 < tmax) tmax = t2; if (tmin > tmax) return null;
  }
  if (Math.abs(dy) < 1e-12) { if (oy < y0 || oy > y1) return null; }
  else {
    const inv = 1 / dy; let t1 = (y0 - oy) * inv, t2 = (y1 - oy) * inv; let s = -1;
    if (t1 > t2) { const tt = t1; t1 = t2; t2 = tt; s = 1; }
    if (t1 > tmin) { tmin = t1; nAxis = 1; nSign = s; }
    if (t2 < tmax) tmax = t2; if (tmin > tmax) return null;
  }
  if (Math.abs(dz) < 1e-12) { if (oz < z0 || oz > z1) return null; }
  else {
    const inv = 1 / dz; let t1 = (z0 - oz) * inv, t2 = (z1 - oz) * inv; let s = -1;
    if (t1 > t2) { const tt = t1; t1 = t2; t2 = tt; s = 1; }
    if (t1 > tmin) { tmin = t1; nAxis = 2; nSign = s; }
    if (t2 < tmax) tmax = t2; if (tmin > tmax) return null;
  }
  if (nAxis < 0) return { t: 0, nx: -dx, ny: -dy, nz: -dz }; // started inside
  return { t: tmin, nx: nAxis === 0 ? nSign : 0, ny: nAxis === 1 ? nSign : 0, nz: nAxis === 2 ? nSign : 0 };
}

// box: bottom-centered at (cx,cy,cz), rotated by yaw around Y, half extents hw (x), hd (z), height h
export function rayObb(ox, oy, oz, dx, dy, dz, cx, cy, cz, yaw, hw, h, hd, maxT) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  // rotate into local space (inverse yaw). Three.js yaw rotates x->-z for positive angle:
  // local = R(-yaw) * (p - c)
  const px = ox - cx, pz = oz - cz;
  const lx = c * px - s * pz, lz = s * px + c * pz;
  const ldx = c * dx - s * dz, ldz = s * dx + c * dz;
  const r = rayAabb(lx, oy - cy, lz, ldx, dy, ldz, -hw, 0, -hd, hw, h, hd, maxT);
  if (!r) return null;
  // normal back to world: R(yaw)
  const nx = c * r.nx + s * r.nz, nz = -s * r.nx + c * r.nz;
  return { t: r.t, nx, ny: r.ny, nz };
}

export function pointInObb(x, y, z, p, pad = 0) {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  const px = x - p.x, pz = z - p.z;
  const lx = c * px - s * pz, lz = s * px + c * pz;
  return Math.abs(lx) <= p.hw + pad && Math.abs(lz) <= p.hd + pad && y >= p.y - pad && y <= p.y + p.h + pad;
}
