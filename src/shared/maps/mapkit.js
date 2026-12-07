// MapKit: a tiny level-design DSL. Maps are code: floors, walls with doors & windows,
// rooms, furniture boxes, props (auto-stacked on surfaces), lights, spawns and mood.
import { getPropInfo } from '../../engine/models.js';
import { mulberry32 } from '../rng.js';

const SIDES = { n: 0, s: 1, w: 2, e: 3 };
// small things that look natural lying on the floor; any other small prop is put on a table / counter / shelf
const FLOOR_OK = new Set(['soccer_ball', 'basketball', 'volleyball', 'beach_ball_small', 'slippers', 'pet_bowl', 'bucket', 'trash_can', 'traffic_cone',
  'cardboard_box', 'cardboard_box_open', 'backpack', 'laundry_basket', 'sack', 'pumpkin', 'jack_o_lantern', 'rock', 'mushroom', 'tire', 'gas_can',
  'jerrycan', 'water_jug', 'toolbox', 'hard_hat', 'fire_extinguisher', 'wet_floor_sign', 'cat_loaf', 'propane_tank', 'starfish', 'seashell', 'coconut',
  'coconut_half', 'cannonballs', 'rope_coil', 'message_bottle', 'watermelon', 'flour_bag', 'mop_bucket', 'broom', 'gym_mat', 'skull', 'raven',
  'firewood', 'log_seat', 'tree_stump', 'bush', 'gold_pile', 'geode', 'sleeping_bag', 'toy_car_small', 'teddy_small', 'toy_drum_small',
  'toy_train_small', 'toy_dino_small', 'alien_plush_small', 'toy_rocket_small', 'dice_small', 'stacking_rings_small', 'spinning_top_small',
  'toy_soldier_small', 'toy_block_small_0', 'toy_block_small_1', 'toy_block_small_2', 'toy_block_small_3', 'xylophone_small', 'piggy_bank_small',
  'jack_in_box_small', 'toy_robot_small', 'toy_plane_small', 'lantern', 'candles', 'cooler', 'space_crate', 'o2_tank', 'medkit', 'shopping_basket']);
const isSmall = (info) => info.size[1] < 0.62 && Math.max(info.size[0], info.size[2]) < 0.5;
const DOOR_CLEAR = 0.95; // free space kept in front of and behind every door

export class MapKit {
  constructor(meta) {
    this.id = meta.id; this.name = meta.name; this.desc = meta.desc || '';
    this.rng = mulberry32(meta.seed || 1234);
    this.boxes = []; this.props = []; this.lights = []; this.spawns = { hunter: [], prop: [] };
    this.level = 0;
    this.env = {
      sky: { top: '#5d8fd6', mid: '#a9c8ec', bottom: '#d8d4c8', sun: [0.4, 0.8, 0.3], sunCol: '#fff3dd', sunK: 2.5 },
      background: null, fog: { color: '#c7d3de', near: 30, far: 120 },
      sun: { dir: [-0.45, 1, -0.3], color: '#fff1d6', intensity: 2.6 },
      hemi: { sky: '#cfe0ff', ground: '#6b5a48', intensity: 1.1 },
      indoor: true, exposure: 1.0, music: 'jazzy',
      grade: {},
    };
    this.bounds = null;
    this.killY = -20;
    this.hunterBox = null; // where hunters wait during hide phase (blind)
    this.doorZones = []; this.doorRemoved = [];
  }
  // ----------------------------------------------------------- geometry
  box(x0, y0, z0, x1, y1, z1, s, o = {}) {
    const b = { x0: Math.min(x0, x1), y0: Math.min(y0, y1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), z1: Math.max(z0, z1), s, solid: o.solid !== false, bevel: o.bevel ?? 0.015, vis: o.vis !== false, uv: o.uv || 1, ao: o.ao !== false, noRay: !!o.noRay, c: o.c };
    if (b.x1 - b.x0 < 1e-4 || b.y1 - b.y0 < 1e-4 || b.z1 - b.z0 < 1e-4) return null;
    this.boxes.push(b);
    return b;
  }
  // centered helper: (cx, y0, cz) bottom center, w x h x d
  cbox(cx, y0, cz, w, h, d, s, o) { return this.box(cx - w / 2, y0, cz - d / 2, cx + w / 2, y0 + h, cz + d / 2, s, o); }
  floor(x0, z0, x1, z1, s, y = this.level, t = 0.25) { return this.box(x0, y - t, z0, x1, y, z1, s, { bevel: 0.0 }); }
  ceil(x0, z0, x1, z1, y, s, t = 0.2) { return this.box(x0, y, z0, x1, y + t, z1, s, { bevel: 0.0, ao: false }); }
  // invisible collision (map edges)
  clip(x0, y0, z0, x1, y1, z1) { return this.box(x0, y0, z0, x1, y1, z1, 'black', { vis: false, noRay: false }); }

  // Axis aligned wall along a line. o: {h, y0, t, s, s2 (other side), open:[{at,w,y0,h,glass}], base (trim style), cap}
  wall(x0, z0, x1, z1, o = {}) {
    const h = o.h ?? 3, y0 = o.y0 ?? this.level, t = o.t ?? 0.2, s = o.s || 'plaster_white', s2 = o.s2 || s;
    const alongX = Math.abs(z1 - z0) < 1e-6;
    const a0 = alongX ? Math.min(x0, x1) : Math.min(z0, z1), a1 = alongX ? Math.max(x0, x1) : Math.max(z0, z1);
    const c = alongX ? z0 : x0;
    const opens = (o.open || []).map((q) => ({ a: q.at - q.w / 2, b: q.at + q.w / 2, y0: q.y0 ?? 0, h: q.h ?? 2.2, glass: q.glass, frame: q.frame ?? o.frame })).sort((p, q) => p.a - q.a);
    const mk = (u0, u1, v0, v1) => {
      if (u1 - u0 < 0.01 || v1 - v0 < 0.01) return;
      if (s === s2) {
        if (alongX) this.box(u0, y0 + v0, c - t / 2, u1, y0 + v1, c + t / 2, s, { bevel: 0.004 });
        else this.box(c - t / 2, y0 + v0, u0, c + t / 2, y0 + v1, u1, s, { bevel: 0.004 });
      } else { // two skins: s on the negative side, s2 on the positive side
        if (alongX) { this.box(u0, y0 + v0, c - t / 2, u1, y0 + v1, c, s, { bevel: 0.0 }); this.box(u0, y0 + v0, c, u1, y0 + v1, c + t / 2, s2, { bevel: 0.0 }); }
        else { this.box(c - t / 2, y0 + v0, u0, c, y0 + v1, u1, s, { bevel: 0.0 }); this.box(c, y0 + v0, u0, c + t / 2, y0 + v1, u1, s2, { bevel: 0.0 }); }
      }
    };
    let cur = a0;
    for (const q of opens) {
      if (q.y0 <= 0.05 && q.h >= 1.6) { // a walk-through opening: keep it clear on both sides
        const k = t / 2 + DOOR_CLEAR;
        this.doorZones.push(alongX ? { x0: q.a, x1: q.b, z0: c - k, z1: c + k, y: y0 } : { x0: c - k, x1: c + k, z0: q.a, z1: q.b, y: y0 });
      }
      mk(cur, q.a, 0, h);
      mk(q.a, q.b, q.y0 + q.h, h); // lintel
      if (q.y0 > 0) mk(q.a, q.b, 0, q.y0); // sill
      if (q.glass) {
        if (alongX) this.box(q.a, y0 + q.y0, c - 0.02, q.b, y0 + q.y0 + q.h, c + 0.02, 'glass', { bevel: 0 });
        else this.box(c - 0.02, y0 + q.y0, q.a, c + 0.02, y0 + q.y0 + q.h, q.b, 'glass', { bevel: 0 });
      }
      if (q.frame) { // door/window frame trim
        const ft = 0.06, fd = t + 0.06, fs = q.frame;
        const fb = (u0, u1, v0, v1) => alongX ? this.box(u0, y0 + v0, c - fd / 2, u1, y0 + v1, c + fd / 2, fs, { solid: false, bevel: 0.01 }) : this.box(c - fd / 2, y0 + v0, u0, c + fd / 2, y0 + v1, u1, fs, { solid: false, bevel: 0.01 });
        fb(q.a - ft, q.a, q.y0, q.y0 + q.h + ft); fb(q.b, q.b + ft, q.y0, q.y0 + q.h + ft); fb(q.a - ft, q.b + ft, q.y0 + q.h, q.y0 + q.h + ft);
        if (q.y0 > 0) fb(q.a - ft, q.b + ft, q.y0 - ft, q.y0);
      }
      cur = q.b;
    }
    mk(cur, a1, 0, h);
    // baseboards
    if (o.base) {
      const bh = o.baseH ?? 0.12, bt = 0.025;
      let u = a0;
      const segs = []; for (const q of opens) { if (q.y0 > 0.05) continue; segs.push([u, q.a]); u = q.b; } segs.push([u, a1]);
      for (const [u0, u1] of segs) {
        if (u1 - u0 < 0.05) continue;
        for (const sd of [-1, 1]) {
          if (o.baseSide && o.baseSide !== sd) continue;
          const cc = c + sd * (t / 2 + bt / 2);
          if (alongX) this.box(u0, y0, cc - bt / 2, u1, y0 + bh, cc + bt / 2, o.base, { solid: false, bevel: 0.006 });
          else this.box(cc - bt / 2, y0, u0, cc + bt / 2, y0 + bh, u1, o.base, { solid: false, bevel: 0.006 });
        }
      }
    }
    if (o.cap) { // top trim (low walls / counters)
      if (alongX) this.box(a0 - 0.03, y0 + h, c - t / 2 - 0.03, a1 + 0.03, y0 + h + 0.05, c + t / 2 + 0.03, o.cap, { bevel: 0.01 });
      else this.box(c - t / 2 - 0.03, y0 + h, a0 - 0.03, c + t / 2 + 0.03, y0 + h + 0.05, a1 + 0.03, o.cap, { bevel: 0.01 });
    }
  }
  // room with floor, ceiling and walls on its boundary.
  // o: {h, floor, wall, wall2 (outside skin), ceil (style|false), sides:'nswe', doors:[[side, at, w, h]], windows:[[side, at, w, y0, h]], base, light, lamp}
  room(x0, z0, x1, z1, o = {}) {
    const h = o.h ?? 3, y = o.y ?? this.level;
    if (o.floor !== false) this.floor(x0, z0, x1, z1, o.floor || 'wood_floor', y);
    if (o.ceil !== false && o.ceil !== undefined) this.ceil(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1, y + h, o.ceil);
    const sides = o.sides ?? 'nswe';
    const opens = { n: [], s: [], w: [], e: [] };
    for (const d of o.doors || []) opens[d[0]].push({ at: d[1], w: d[2] ?? 1.1, h: d[3] ?? 2.2, frame: o.frame });
    for (const d of o.windows || []) opens[d[0]].push({ at: d[1], w: d[2] ?? 1.2, y0: d[3] ?? 0.9, h: d[4] ?? 1.2, glass: o.glassWin !== false, frame: o.frame });
    const t = o.t ?? 0.2;
    const w = o.wall || 'plaster_white', w2 = o.wall2 || w;
    const wo = (side, inside) => ({ h, y0: y, t, s: inside === 'neg' ? w : w2, s2: inside === 'neg' ? w2 : w, open: opens[side], base: o.base, baseSide: inside === 'neg' ? -1 : 1 });
    // inside of room relative to each wall line
    if (sides.includes('n')) this.wall(x0 - t / 2, z0, x1 + t / 2, z0, wo('n', 'pos'));
    if (sides.includes('s')) this.wall(x0 - t / 2, z1, x1 + t / 2, z1, wo('s', 'neg'));
    if (sides.includes('w')) this.wall(x0, z0 + t / 2, x0, z1 - t / 2, wo('w', 'pos'));
    if (sides.includes('e')) this.wall(x1, z0 + t / 2, x1, z1 - t / 2, wo('e', 'neg'));
    if (o.light) {
      const n = o.light === true ? 1 : o.light;
      const cols = o.lightCols || (n > 2 ? Math.ceil(Math.sqrt(n * (x1 - x0) / (z1 - z0))) : n);
      const rows = Math.ceil(n / cols);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const lx = x0 + (x1 - x0) * (i + 0.5) / cols, lz = z0 + (z1 - z0) * (j + 0.5) / rows;
        this.light(lx, y + h - 0.4, lz, o.lightColor || '#ffe7c4', o.lightK ?? 1.0, o.lightR ?? Math.max(7, Math.max(x1 - x0, z1 - z0) * 0.7));
        if (o.lamp) this.prop(o.lamp, lx, lz, 0, { y: y + h - getPropInfo(o.lamp).size[1], fixed: true });
      }
    }
    return { x0, z0, x1, z1, y, h };
  }
  stairs(x0, z0, x1, z1, dir, y0, y1, s, steps) {
    const n = steps || Math.ceil((y1 - y0) / 0.25);
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, yy = y0 + (y1 - y0) * t1;
      let st = null;
      if (dir === 'n') st = this.box(x0, y0 - 0.05, z1 - (z1 - z0) * t1, x1, yy, z1 - (z1 - z0) * t0, s, { bevel: 0.01 });
      if (dir === 's') st = this.box(x0, y0 - 0.05, z0 + (z1 - z0) * t0, x1, yy, z0 + (z1 - z0) * t1, s, { bevel: 0.01 });
      if (dir === 'e') st = this.box(x0 + (x1 - x0) * t0, y0 - 0.05, z0, x0 + (x1 - x0) * t1, yy, z1, s, { bevel: 0.01 });
      if (dir === 'w') st = this.box(x1 - (x1 - x0) * t1, y0 - 0.05, z0, x1 - (x1 - x0) * t0, yy, z1, s, { bevel: 0.01 });
      if (st) st.stair = true;
    }
  }
  // ramp made of thin slabs
  // ----------------------------------------------------------- props
  surfaceAt(x, z, maxY) {
    const lim = maxY ?? this.level + 2.3;
    let best = -Infinity;
    for (const b of this.boxes) if (b.solid && x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.y1 <= lim + 0.001 && b.y1 > best) best = b.y1;
    for (const p of this.props) {
      if (!p.surface) continue;
      if (x >= p.ax0 && x <= p.ax1 && z >= p.az0 && z <= p.az1) { const top = p.y + p.info.size[1]; if (top <= lim + 0.001 && top > best) best = top; }
    }
    return best === -Infinity ? this.level : best;
  }
  prop(type, x, z, yaw = 0, o = {}) {
    const info = getPropInfo(type);
    const y = o.y !== undefined ? o.y : this.surfaceAt(x, z, o.maxY);
    const [w, h, d] = info.size;
    const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
    const ex = (c * w + s * d) / 2, ez = (s * w + c * d) / 2;
    const p = { type, x, y, z, yaw, fixed: o.fixed ?? !!info.deco, info, ax0: x - ex, ax1: x + ex, az0: z - ez, az1: z + ez, surface: o.surface ?? (info.solid || h < 1.3) };
    this.props.push(p);
    return p;
  }
  // place a prop on top of another prop
  on(base, type, dx = 0, dz = 0, yaw = 0, o = {}) {
    const c = Math.cos(base.yaw), s = Math.sin(base.yaw);
    const x = base.x + c * dx + s * dz, z = base.z - s * dx + c * dz;
    return this.prop(type, x, z, base.yaw + yaw, { y: base.y + (o.dy ?? base.info.size[1]), ...o });
  }
  inDoor(x0, z0, x1, z1, y, slack = 0.05) {
    for (const d of this.doorZones) if (Math.abs(d.y - y) < 1.2 && x1 - slack > d.x0 && x0 + slack < d.x1 && z1 - slack > d.z0 && z0 + slack < d.z1) return d;
    return null;
  }
  free(x, z, rad) {
    for (const t of ['hunter', 'prop']) for (const s of this.spawns[t]) if (Math.abs(s[0] - x) < rad + 0.5 && Math.abs(s[2] - z) < rad + 0.5) return false;
    if (this.inDoor(x - rad, z - rad, x + rad, z + rad, this.level, 0)) return false;
    for (const p of this.props) { if (p.info.size[1] < 0.03) continue; if (x + rad > p.ax0 && x - rad < p.ax1 && z + rad > p.az0 && z - rad < p.az1) return false; }
    for (const b of this.boxes) { if (!b.solid) continue; if (b.y1 > this.level + 0.05 && b.y0 < this.level + 1.8 && x + rad > b.x0 && x - rad < b.x1 && z + rad > b.z0 && z - rad < b.z1) return false; }
    return true;
  }
  // is there room for an item of radius rad and height h resting at height y (on a table / counter)?
  freeOn(x, z, rad, y, h) {
    for (const p of this.props) {
      if (x + rad <= p.ax0 || x - rad >= p.ax1 || z + rad <= p.az0 || z - rad >= p.az1) continue;
      const top = p.y + p.info.size[1];
      if (top < y - 0.3 || p.info.size[1] < 0.03) continue;           // well below (stool under a counter, rugs)
      if (Math.abs(top - y) < 0.03 && this._supportProp(p)) continue;  // the table itself
      if (p.y > y + h + 0.05) continue;                                // hanging above (lamps)
      return false;
    }
    for (const b of this.boxes) { if (!b.solid) continue; if (x + rad > b.x0 && x - rad < b.x1 && z + rad > b.z0 && z - rad < b.z1 && b.y0 < y + h && b.y1 > y + 0.02) return false; }
    return !this.inDoor(x - rad, z - rad, x + rad, z + rad, y - 0.9, 0);
  }
  _supportProp(p) { const [w, h, d] = p.info.size; return p.surface && !p.info.deco && w >= 0.3 && d >= 0.28 && h >= 0.3; }
  // flat tops (tables, desks, counters, crates, shelves) inside a rectangle, at a comfortable height
  supports(x0, z0, x1, z1) {
    const out = [], L = this.level;
    for (const b of this.boxes) {
      if (!b.solid || !b.vis || b.stair) continue;
      const top = b.y1 - L; if (top < 0.3 || top > 1.35 || b.y1 - b.y0 > 1.5) continue;
      if (b.x1 - b.x0 < 0.3 || b.z1 - b.z0 < 0.3 || b.x1 < x0 || b.x0 > x1 || b.z1 < z0 || b.z0 > z1) continue;
      out.push({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, w: b.x1 - b.x0, d: b.z1 - b.z0, yaw: 0, y: b.y1 });
    }
    for (const p of this.props) {
      if (!this._supportProp(p)) continue;
      const top = p.y + p.info.size[1] - L; if (top < 0.3 || top > 1.35) continue;
      if (p.x < x0 || p.x > x1 || p.z < z0 || p.z > z1) continue;
      out.push({ x: p.x, z: p.z, w: p.info.size[0], d: p.info.size[2], yaw: p.yaw, y: p.y + p.info.size[1] });
    }
    return out;
  }
  // put a small prop on a random free table / counter inside the rectangle
  placeOnSupport(type, x0, z0, x1, z1, o = {}) {
    const r = this.rng, info = getPropInfo(type);
    const sup = o._sup || this.supports(x0, z0, x1, z1); if (!sup.length) return null;
    const rad = Math.max(info.size[0], info.size[2]) * 0.5 + 0.03;
    for (let k = 0; k < 14; k++) {
      const S = sup[Math.floor(r() * sup.length)];
      const mx = S.w / 2 - rad - 0.03, mz = S.d / 2 - rad - 0.03; if (mx < 0 || mz < 0) continue;
      const lx = (r() * 2 - 1) * mx, lz = (r() * 2 - 1) * mz, c = Math.cos(S.yaw), sn = Math.sin(S.yaw);
      const x = S.x + c * lx + sn * lz, z = S.z - sn * lx + c * lz;
      const y = this.surfaceAt(x, z, S.y + 0.02);
      if (Math.abs(y - S.y) > 0.06 || !this.freeOn(x, z, rad, y, info.size[1])) continue;
      return this.prop(type, x, z, S.yaw + (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.7, { y, surface: false });
    }
    return null;
  }
  // scatter n props from a list inside a rectangle avoiding overlap. Small table-top things go on tables /
  // counters inside the rectangle (or are skipped); o.floorOk lets them lie on the floor (playroom, beach).
  scatter(types, x0, z0, x1, z1, n, o = {}) {
    const r = this.rng; let placed = 0; let sup = null;
    for (let tries = 0; tries < n * 30 && placed < n; tries++) {
      const type = Array.isArray(types) ? types[Math.floor(r() * types.length)] : types;
      const info = getPropInfo(type);
      if (!o.floorOk && isSmall(info) && !FLOOR_OK.has(type)) {
        if (!sup) sup = this.supports(x0, z0, x1, z1);
        if (this.placeOnSupport(type, x0, z0, x1, z1, { _sup: sup })) placed++;
        else if (!sup.length) tries += 10;
        continue;
      }
      const rad = Math.max(info.size[0], info.size[2]) * 0.5 + (o.gap ?? 0.15);
      const x = x0 + rad + r() * Math.max(0, x1 - x0 - rad * 2), z = z0 + rad + r() * Math.max(0, z1 - z0 - rad * 2);
      if (!this.free(x, z, rad)) continue;
      this.prop(type, x, z, o.yaw ?? r() * Math.PI * 2, o);
      placed++;
    }
    return placed;
  }
  // dress every table / counter / desk in a rectangle with a few fitting small things
  dress(types, x0, z0, x1, z1, perSupport = 1.5) {
    const sup = this.supports(x0, z0, x1, z1);
    const n = Math.round(sup.length * perSupport);
    let placed = 0;
    for (let i = 0; i < n * 3 && placed < n; i++) if (this.placeOnSupport(types[Math.floor(this.rng() * types.length)], x0, z0, x1, z1, { _sup: sup })) placed++;
    return placed;
  }
  // fill a shelf line with small items (along x if axis='x')
  shelf(types, a0, a1, c, y, yaw, o = {}) {
    const r = this.rng; let a = a0 + 0.04; const axis = o.axis || 'x';
    while (a < a1) {
      const type = types[Math.floor(r() * types.length)];
      const info = getPropInfo(type);
      const cy = Math.abs(Math.cos(yaw)), sy = Math.abs(Math.sin(yaw));
      const wid = axis === 'x' ? cy * info.size[0] + sy * info.size[2] : sy * info.size[0] + cy * info.size[2];
      if (a + wid > a1) break;
      if (o.maxH && info.size[1] > o.maxH) { a += 0.05; continue; }
      const p = axis === 'x' ? [a + wid / 2, c] : [c, a + wid / 2];
      if (r() > (o.gaps ?? 0.12)) this.prop(type, p[0], p[1], yaw + (r() - 0.5) * 0.15, { y, surface: false });
      a += wid + (o.gap ?? 0.03);
    }
  }
  // poster / wall object: side is the wall the object hangs on ('n' wall faces +z, etc)
  onWall(type, side, x, z, y) {
    const yaw = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[side];
    const d = getPropInfo(type).size[2] / 2 + 0.11;
    const ox = side === 'w' ? d : side === 'e' ? -d : 0, oz = side === 'n' ? d : side === 's' ? -d : 0;
    return this.prop(type, x + ox, z + oz, yaw, { y, fixed: true });
  }
  // ----------------------------------------------------------- misc
  light(x, y, z, c = '#ffe7c4', k = 1, r = 9) { this.lights.push({ x, y, z, c, k, r }); }
  // grid of ceiling lights (+ optional fixture prop hanging from y)
  lightGrid(x0, z0, x1, z1, nx, nz, o = {}) {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (j + 0.5) / nz;
      this.light(x, o.y - (o.drop ?? 0.85), z, o.c || '#ffe7c4', o.k ?? 1, o.r ?? 9);
      if (o.lamp) this.prop(o.lamp, x, z, o.yaw || 0, { y: o.y - getPropInfo(o.lamp).size[1], fixed: true });
    }
  }
  // generic counter / cabinet run with a top
  counter(x0, z0, x1, z1, h = 0.92, body = 'white_trim', top = 'terrazzo') {
    this.box(x0 + 0.03, this.level, z0 + 0.03, x1 - 0.03, this.level + h - 0.04, z1 - 0.03, body, { bevel: 0.01 });
    this.box(x0, this.level + h - 0.04, z0, x1, this.level + h, z1, top, { bevel: 0.01 });
  }
  spawn(team, x, z, y) { const sp = [x, y ?? null, z]; sp.lvl = this.level; this.spawns[team].push(sp); }
  spawnGrid(team, x0, z0, x1, z1, n) {
    const cols = Math.ceil(Math.sqrt(n)); const rows = Math.ceil(n / cols);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) this.spawn(team, x0 + (x1 - x0) * (i + 0.5) / cols, z0 + (z1 - z0) * (j + 0.5) / rows);
  }
  // perimeter clip walls so nobody escapes outdoor maps
  fence(x0, z0, x1, z1, h = 12) {
    this.clip(x0 - 1, -5, z0 - 1, x1 + 1, h, z0); this.clip(x0 - 1, -5, z1, x1 + 1, h, z1 + 1);
    this.clip(x0 - 1, -5, z0, x0, h, z1); this.clip(x1, -5, z0, x1 + 1, h, z1);
  }
  _clearDoors() {
    const drop = new Set();
    for (const p of this.props) {
      if (p.info.size[1] < 0.03 || p.info.wall) continue;                  // rugs and wall decorations never block
      const d = this.inDoor(p.ax0, p.az0, p.ax1, p.az1, p.y, 0.06);
      if (d && p.y < d.y + 2.0) drop.add(p);
    }
    // anything resting on a removed prop goes too
    for (let changed = true; changed;) {
      changed = false;
      for (const p of this.props) {
        if (drop.has(p)) continue;
        for (const q of drop) if (p.x >= q.ax0 && p.x <= q.ax1 && p.z >= q.az0 && p.z <= q.az1 && p.y >= q.y + q.info.size[1] - 0.03 && p.y < q.y + q.info.size[1] + 0.5) { drop.add(p); changed = true; break; }
      }
    }
    if (!drop.size) return;
    this.doorRemoved = [...drop].map((p) => `${p.type} @ ${p.x.toFixed(1)},${p.z.toFixed(1)}`);
    this.props = this.props.filter((p) => !drop.has(p));
  }
  finish() {
    if (!this.bounds) {
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (const b of this.boxes) { x0 = Math.min(x0, b.x0); z0 = Math.min(z0, b.z0); x1 = Math.max(x1, b.x1); z1 = Math.max(z1, b.z1); }
      this.bounds = { x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1 };
    }
    this._clearDoors();
    this.props.forEach((p, i) => { p.id = i; });
    for (const t of ['hunter', 'prop']) for (const sp of this.spawns[t]) if (sp[1] === null) { const l = this.level; this.level = sp.lvl; sp[1] = this.surfaceAt(sp[0], sp[2]) + 0.05; this.level = l; }
    // disguise palette = every non-fixed prop type present
    const pal = new Set(); for (const p of this.props) if (!p.fixed && !p.info.deco) pal.add(p.type);
    this.palette = [...pal];
    return this;
  }
}
export { SIDES };
