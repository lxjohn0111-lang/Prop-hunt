// Bot brains. Prop bots pick a believable hiding spot next to identical props, copy them and freeze; they
// taunt when it's safe and bolt when a hunter gets too close. Hunter bots roam, scan, test-fire, chase
// movement and taunts, and fight with human-ish aim.
import { TEAM, PHYS, WEAPONS } from '../constants.js';
import { stepCharacter } from '../movement.js';
import { getPropInfo } from '../../engine/models.js';

const NAMES = ['Lamp Fan', 'Sneaky Pete', 'Chair Lord', 'Toaster Bob', 'Mr. Barrel', 'Cone Zone', 'Duck Norris', 'Pot Roast', 'Crate Expectations', 'Mug Shot', 'Sir Hides-a-Lot', 'Plant B', 'Captain Couch', 'Box Ross', 'Teddy Ruxpin', 'Hide Kick', 'Pixel Pal', 'Wobbly', 'Nugget', 'Couch Potato', 'Taco Tuesday', 'Noodle', 'Biscuit', 'Dr. Drawer', 'Lil Stool', 'Bucket Hat', 'Pickle', 'Bean Bag', 'Captain Cone', 'Muffin', 'Gnome Chomsky', 'Kettle Corn', 'Clock Block', 'Banana Jr', 'Shelfie', 'Waffles', 'Pancake', 'Bloop', 'Zippy', 'Socks'];
export function botName(rng) { return NAMES[Math.floor(rng() * NAMES.length)]; }

const TAU = Math.PI * 2;
function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }

export class Bot {
  constructor(room, p) {
    this.room = room; this.p = p;
    this.skill = 0.35 + room.rng() * 0.45;
    this.reset();
  }
  reset() {
    this.state = 'idle'; this.path = null; this.pi = 0; this.t = 0; this.stuck = 0; this.lastX = 0; this.lastZ = 0;
    this.ref = null; this.spot = null; this.alarm = 0; this.nextTaunt = 6 + this.room.rng() * 18;
    this.sus = new Map(); this.target = null; this.lastSeen = null; this.lostT = 0; this.percT = 0;
    this.aimYaw = this.p.yaw; this.aimPitch = 0; this.react = 0; this.testShots = 0; this.scanT = 0; this.wantJump = false; this.repath = 0;
    this.burst = 0; this.nadeCd = 6; this.lk = null; this.likesRevolver = this.room.rng() < 0.5;
  }
  get rng() { return this.room.rng; }

  // ---------------------------------------------------------------- hooks from the room
  heard(src, ti) {
    const p = this.p; if (!p.alive || p.team !== TEAM.HUNTER || this.room.phase !== 'hunt') return;
    const d = Math.hypot(src.x - p.x, src.z - p.z);
    if (d < 32 && (this.state !== 'attack') && this.rng() < 0.85) { this.state = 'investigate'; this.goal = [src.x, src.y ?? p.y, src.z]; this._go(src.x, src.y ?? p.y, src.z); this.react = 0.4 + this.rng() * 0.6; }
    if (src.id) { const q = this.room.players.get(src.id); if (q) this.sus.set(q.id, (this.sus.get(q.id) || 0) + (d < 10 ? 0.35 : 0.15)); }
  }
  hurt(by) { if (this.p.team === TEAM.PROP) { this.alarm = 1.2; this.threat = by; } }
  penalized() { this.testShots = 0; }

  // ---------------------------------------------------------------- main
  update(dt) {
    const p = this.p, R = this.room;
    this.wish = null; this.speed = p.team === TEAM.HUNTER ? PHYS.hunterSpeed : PHYS.propSpeed; this.wantJump = false;
    if (!p.alive) return;
    this.t += dt;
    if (R.phase === 'lobby') this._lobby(dt);
    else if (R.phase === 'load' || R.phase === 'end' || R.phase === 'vote') { /* idle */ }
    else if (p.team === TEAM.HUNTER) { if (R.phase === 'hunt') this._hunter(dt); else if (p.inLocker && R.phase === 'hide') this._locker(dt); else this._look(dt, p.yaw + Math.sin(this.t * 0.7) * 0.01, -0.2); }
    else if (p.team === TEAM.PROP) this._prop(dt);
    this._move(dt);
  }

  // ---------------------------------------------------------------- movement helpers
  _go(x, y, z) {
    const R = this.room, p = this.p;
    this.path = R.nav.findPath(p.x, p.y, p.z, x, y, z, 14000);
    this.pi = 1; this.stuck = 0; this.repath = 0;
    return !!this.path;
  }
  _follow(dt, k = 1) {
    const p = this.p;
    if (!this.path || this.pi >= this.path.length) return true;
    const w = this.path[this.pi];
    const dx = w[0] - p.x, dz = w[2] - p.z, d = Math.hypot(dx, dz);
    if (d < (this.pi === this.path.length - 1 ? 0.25 : 0.45)) { this.pi++; return this.pi >= this.path.length; }
    this.wish = [dx / d * k, dz / d * k];
    // stuck detection
    const moved = Math.hypot(p.x - this.lastX, p.z - this.lastZ);
    this.lastX = p.x; this.lastZ = p.z;
    if (moved < 0.6 * dt) { this.stuck += dt; if (this.stuck > 0.5 && p.onGround) this.wantJump = true; if (this.stuck > 1.8) { this.stuck = 0; const g = this.path[this.path.length - 1]; this._go(g[0], g[1], g[2]); } }
    else this.stuck = Math.max(0, this.stuck - dt);
    return false;
  }
  _move(dt) {
    const p = this.p, R = this.room;
    if (R._frozen(p)) { p.vx = p.vz = 0; return; }
    let fx = 0, fz = 0;
    if (this.wish) { fx = this.wish[0]; fz = this.wish[1]; }
    const ox = p.x, oz = p.z;
    stepCharacter(R.world, p, { fx, fz, jump: this.wantJump, speed: this.speed, grav: R.gravity }, dt);
    if (Math.hypot(p.x - ox, p.z - oz) > 0.02) p.lastMove = R.time;
    if (p.fellOut || p.y < (R.map.killY ?? -20)) { p.fellOut = false; R._respawnFall(p); }
    if (p.team === TEAM.PROP && !p.lock && this.wish && this.state !== 'hide') p.propYaw = p.yaw;
  }
  _faceMove(dt, rate = 8) {
    if (!this.wish) return;
    const want = Math.atan2(-this.wish[0], -this.wish[1]);
    this.p.yaw += angDiff(this.p.yaw, want) * Math.min(1, dt * rate);
  }
  _look(dt, yaw, pitch, rate = 10) {
    const p = this.p;
    p.yaw += angDiff(p.yaw, yaw) * Math.min(1, dt * rate);
    p.pitch += (pitch - p.pitch) * Math.min(1, dt * rate);
  }

  // ---------------------------------------------------------------- lobby: wander + try disguises
  _lobby(dt) {
    const R = this.room, p = this.p;
    if (!this.path || this._follow(dt, 0.6)) {
      if (this.t > (this.waitUntil || 0)) {
        const pt = R.nav.randomPoint(this.rng); if (pt) this._go(pt[0], pt[1], pt[2]);
        this.waitUntil = this.t + 1 + this.rng() * 3;
        if (this.rng() < 0.5) { const wp = this._nearestProp(3.5); if (wp) R._onDisguise(p, { id: wp.id }); }
        if (this.rng() < 0.25) R._onTaunt(p, -1);
      } else this.path = null;
    }
    this.speed = PHYS.propSpeed * 0.7;
    this._faceMove(dt);
    if (this.rng() < 0.004) this.wantJump = true;
  }
  _nearestProp(maxD, filter) {
    const R = this.room, p = this.p; let best = null, bd = maxD;
    R.world.query(p.x - maxD, p.y - 2, p.z - maxD, p.x + maxD, p.y + 3, p.z + maxD, (wp) => {
      if (wp.kind !== 'p' || !R.palette.includes(wp.type)) return;
      if (filter && !filter(wp)) return;
      const d = Math.hypot(wp.x - p.x, wp.z - p.z); if (d < bd) { bd = d; best = wp; }
    }, { pushable: true });
    return best;
  }

  // ---------------------------------------------------------------- prop brain
  _prop(dt) {
    const R = this.room, p = this.p;
    if (this.state === 'idle' || this.state === 'pick') { this._pickSpot(R.phase === 'hide' ? 28 : 18); }
    if (this.state === 'travel') {
      this.speed = PHYS.propSpeed * (R.phase === 'hide' ? 1 : 0.55);
      if (this.ref && p.disguise !== this.ref.type && Math.hypot(this.ref.x - p.x, this.ref.z - p.z) < 3.5) R._onDisguise(p, { id: this.ref.id });
      const arrived = this._follow(dt);
      this._faceMove(dt);
      if (arrived || !this.path) {
        if (this.ref && p.disguise !== this.ref.type) R._onDisguise(p, { id: this.ref.id });
        this.state = 'hide'; this.hideT = 0;
        p.propYaw = this.ref ? this.ref.yaw + (this.rng() - 0.5) * 0.25 : p.yaw; p.yaw = p.propYaw;
      }
      if (R.phase === 'hunt') this._threat(dt);
    } else if (this.state === 'hide') {
      this.hideT += dt;
      p.vx *= 0.5; p.vz *= 0.5;
      if (R.phase === 'hunt') {
        this._threat(dt);
        const nearH = this._nearestHunter();
        if (this.hideT > this.nextTaunt && (!nearH || nearH.d > 8)) { R._onTaunt(p, -1); this.nextTaunt = this.hideT + 14 + this.rng() * 22; }
      }
    } else if (this.state === 'flee') {
      this.speed = PHYS.propSpeed * 1.05;
      const arrived = this._follow(dt);
      this._faceMove(dt);
      if (this.rng() < dt * 0.6) this.wantJump = true;
      if (arrived || !this.path || this.t > this.fleeUntil) { this.alarm = 0; this.state = 'pick'; this._pickSpot(9); }
    }
  }
  _nearestHunter() {
    const p = this.p; let best = null;
    for (const q of this.room.players.values()) if (q.alive && q.team === TEAM.HUNTER) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (!best || d < best.d) best = { q, d }; }
    return best;
  }
  _threat(dt) {
    const R = this.room, p = this.p;
    const h = this._nearestHunter(); if (!h) return;
    // a hunter right on top of us (and looking our way) makes us nervous
    if (h.d < 2.6) {
      const look = Math.atan2(-(p.x - h.q.x), -(p.z - h.q.z));
      const facing = Math.abs(angDiff(h.q.yaw, look)) < 0.6;
      this.alarm += dt * (facing ? 0.9 : 0.35) * (1.2 - this.skill * 0.6);
    } else this.alarm = Math.max(0, this.alarm - dt * 0.2);
    if (this.alarm >= 1) this._flee(h.q);
  }
  _flee(hunter) {
    const R = this.room, p = this.p;
    if (p.decoys > 0 && this.rng() < 0.6) R._onDecoy(p);
    let best = null, bs = -1;
    for (let i = 0; i < 24; i++) {
      const pt = R.nav.randomPoint(this.rng); if (!pt) continue;
      const dMe = Math.hypot(pt[0] - p.x, pt[2] - p.z); if (dMe < 6 || dMe > 30) continue;
      let dh = 1e9; for (const q of R.players.values()) if (q.alive && q.team === TEAM.HUNTER) dh = Math.min(dh, Math.hypot(pt[0] - q.x, pt[2] - q.z));
      // prefer away from the hunter's side
      const away = hunter ? ((pt[0] - p.x) * (p.x - hunter.x) + (pt[2] - p.z) * (p.z - hunter.z)) / Math.max(0.1, dMe) : 0;
      const sc = dh + away * 0.8 + this.rng() * 3;
      if (sc > bs) { bs = sc; best = pt; }
    }
    if (best && this._go(best[0], best[1], best[2])) { this.state = 'flee'; this.fleeUntil = this.t + 9; p.lock = false; }
    else this.alarm = 0;
  }
  _pickSpot(maxDist) {
    const R = this.room, p = this.p;
    const taken = [];
    for (const q of R.players.values()) if (q !== p && q.brain && q.brain.spot) taken.push(q.brain.spot);
    const cands = [];
    for (let i = 0; i < 60; i++) {
      const wp = R.world.props[Math.floor(this.rng() * R.world.props.length)];
      if (!wp || !R.palette.includes(wp.type)) continue;
      const d = Math.hypot(wp.x - p.x, wp.z - p.z); if (d > maxDist || d < 1.5) continue;
      if (taken.some((s) => Math.hypot(s[0] - wp.x, s[2] - wp.z) < 2.5)) continue;
      const sz = getPropInfo(wp.type).size; if (sz[1] > 2.2 || sz[0] * sz[2] > 3) continue;
      // standing spot next to the reference prop
      const hull = Math.max(sz[0], sz[2]) * 0.5;
      let spot = null;
      for (let k = 0; k < 6 && !spot; k++) {
        const a = this.rng() * TAU, r = hull * 1.25 + 0.25 + this.rng() * 0.5;
        const sx = wp.x + Math.cos(a) * r, sz2 = wp.z + Math.sin(a) * r;
        const n = R.nav.nodeAt(sx, wp.y + 0.3, sz2);
        if (n >= 0) { const pt = R.nav.nodeXYZ(n); if (Math.abs(pt[1] - wp.y) < 0.5 && R.world.isFree(sx, pt[1] + 0.05, sz2, Math.min(0.6, hull), Math.min(2, sz[1]))) spot = [sx, pt[1], sz2]; }
      }
      if (!spot) continue;
      // score: crowded areas of the same type hide better; corners/walls better than open floor
      let same = 0; R.world.query(wp.x - 3, wp.y - 1, wp.z - 3, wp.x + 3, wp.y + 2, wp.z + 3, (o) => { if (o.kind === 'p' && o.type === wp.type) same++; }, { pushable: true });
      cands.push({ wp, spot, score: same * 1.5 + this.rng() * 3 - d * 0.05 });
    }
    cands.sort((a, b) => b.score - a.score);
    for (const c of cands.slice(0, 4)) {
      if (this._go(c.spot[0], c.spot[1], c.spot[2])) { this.ref = c.wp; this.spot = c.spot; this.state = 'travel'; return; }
    }
    // fallback: become whatever is closest and stay put
    const wp = this._nearestProp(6); if (wp) { R._onDisguise(p, { id: wp.id }); this.ref = wp; }
    this.state = 'hide'; this.hideT = 0;
  }

  // ---------------------------------------------------------------- hunter brain
  _hunter(dt) {
    const R = this.room, p = this.p;
    const W = WEAPONS[p.weapon];
    if (W.mag && R.players.get(p.id).ammo[p.weapon] <= 0) R._startReload(p);
    this._perceive(dt);
    this.react = Math.max(0, this.react - dt);
    this.nadeCd -= dt;
    if (this.state === 'attack' && this.target) return this._attack(dt);
    if (this.state === 'test') return this._testFire(dt);
    if (this.state === 'investigate') {
      this.speed = PHYS.hunterSpeed;
      const arrived = this._follow(dt); this._faceMove(dt, 6);
      if (arrived || !this.path) { this.state = 'scan'; this.scanT = 1.5 + this.rng() * 2; this.scanBase = p.yaw; }
      return;
    }
    if (this.state === 'scan') {
      this.scanT -= dt;
      this._look(dt, this.scanBase + Math.sin(this.scanT * 1.8) * 1.4, -0.15 + Math.sin(this.scanT * 2.3) * 0.12, 4);
      if (this.scanT <= 0) {
        if (this.rng() < 0.55 && this._pickTestTarget()) return;
        this.state = 'roam';
      }
      return;
    }
    // roam
    if (this.state !== 'roam' || !this.path) {
      const pt = this._roamPoint();
      if (pt && this._go(pt[0], pt[1], pt[2])) this.state = 'roam'; else { this.state = 'scan'; this.scanT = 1; this.scanBase = p.yaw; }
    }
    this.speed = PHYS.hunterSpeed * 0.85;
    const arrived = this._follow(dt); this._faceMove(dt, 5);
    p.pitch += (-0.12 - p.pitch) * Math.min(1, dt * 4);
    if (arrived) { this.state = 'scan'; this.scanT = 1.2 + this.rng() * 2.5; this.scanBase = p.yaw; }
  }
  _roamPoint() {
    const R = this.room, p = this.p;
    let best = null, bs = -1e9;
    for (let i = 0; i < 10; i++) {
      const pt = R.nav.randomPoint(this.rng); if (!pt) continue;
      const d = Math.hypot(pt[0] - p.x, pt[2] - p.z); if (d < 4) continue;
      // hunters spread out: avoid other hunters' goals
      let crowd = 0; for (const q of R.players.values()) if (q !== p && q.brain && q.team === TEAM.HUNTER && q.brain.path) { const g = q.brain.path[q.brain.path.length - 1]; if (Math.hypot(g[0] - pt[0], g[2] - pt[2]) < 6) crowd++; }
      const sc = -Math.abs(d - 14) * 0.3 - crowd * 4 + this.rng() * 4;
      if (sc > bs) { bs = sc; best = pt; }
    }
    return best;
  }
  _eye() { const p = this.p; return [p.x, p.y + PHYS.hunterEye, p.z]; }
  _perceive(dt) {
    const R = this.room, p = this.p;
    this.percT -= dt; if (this.percT > 0) return; this.percT = 0.2;
    const e = this._eye();
    for (const [id, s] of this.sus) { const v = s - 0.2 * 0.08; if (v <= 0) this.sus.delete(id); else this.sus.set(id, v); }
    let bestQ = null, bestS = 0;
    for (const q of R.players.values()) {
      if (!q.alive || q.team !== TEAM.PROP) continue;
      const cy = q.y + (q.h || 0.5) * 0.5;
      const d = Math.hypot(q.x - p.x, q.z - p.z); if (d > 18) continue;
      const look = Math.atan2(-(q.x - p.x), -(q.z - p.z));
      const inFov = Math.abs(angDiff(p.yaw, look)) < 1.1 || d < 2.5;
      if (!inFov || !R.world.los(e[0], e[1], e[2], q.x, cy, q.z)) continue;
      let inc = 0.012 + this.skill * 0.03;
      if (R.time - q.lastMove < 1.2) inc += 0.45 * (d < 12 ? 1 : 0.5);
      if (R.time - q.lastTaunt < 3.5 && d < 14) inc += 0.22;
      if (d < 4) inc += 0.06;
      if (q.lastProp) inc += 0.05;
      if (this.state === 'scan') inc *= 1.4;
      const s = (this.sus.get(q.id) || 0) + inc; this.sus.set(q.id, s);
      if (s > bestS) { bestS = s; bestQ = q; }
    }
    if (bestQ && bestS >= 1 && this.state !== 'attack') { this.state = 'attack'; this.target = bestQ; this.react = 0.35 + (1 - this.skill) * 0.5; this.lostT = 0; this.burst = 0; }
  }
  _attack(dt) {
    const R = this.room, p = this.p, q = this.target;
    if (!q || !q.alive) { this.target = null; this.state = 'scan'; this.scanT = 1.5; this.scanBase = p.yaw; this.sus.delete(q && q.id); return; }
    const e = this._eye(), cy = q.y + (q.h || 0.5) * 0.45;
    const dx = q.x - e[0], dy = cy - e[1], dz = q.z - e[2], d = Math.hypot(dx, dz);
    const vis = R.world.los(e[0], e[1], e[2], q.x, cy, q.z);
    if (vis) { this.lostT = 0; this.lastSeen = [q.x, q.y, q.z]; } else this.lostT += dt;
    if (this.lostT > 1.6) { this.state = 'investigate'; this._go(this.lastSeen[0], this.lastSeen[1], this.lastSeen[2]); this.target = null; return; }
    // aim with lag + wobble
    const wantYaw = Math.atan2(-dx, -dz), wantPitch = Math.atan2(dy, d);
    const wob = (1 - this.skill) * 0.08;
    this._look(dt, wantYaw + Math.sin(this.t * 3.1) * wob, wantPitch + Math.cos(this.t * 2.7) * wob * 0.6, 5 + this.skill * 7);
    // weapon choice
    const wantW = d < 5.5 ? 'shotgun' : d > 12 && this.likesRevolver ? 'revolver' : 'smg';
    if (d < 1.8) p.weapon = 'wrench'; else if (p.weapon !== wantW && p.reloadT <= 0) p.weapon = wantW;
    // movement: close in to mid range
    if (d > 7 && (!this.path || this.repath <= 0)) { this._go(q.x, q.y, q.z); this.repath = 1.0; }
    this.repath -= dt;
    if (d > 4) { this._follow(dt, 0.9); } else { const s = Math.sin(this.t * 1.7) > 0 ? 1 : -1; this.wish = [Math.cos(p.yaw) * s * 0.5, -Math.sin(p.yaw) * s * 0.5]; }
    // fire when roughly on target
    const err = Math.abs(angDiff(p.yaw, wantYaw)) + Math.abs(p.pitch - wantPitch);
    if (vis && this.react <= 0 && err < 0.12 + (d < 4 ? 0.1 : 0) && R.time >= p.fireT && p.reloadT <= 0) {
      const W = WEAPONS[p.weapon];
      if (W.range >= d - 0.5) {
        const cp = Math.cos(p.pitch);
        R._onFire(p, { w: p.weapon, o: e, d: [-Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp], s: (Math.random() * 1e9) | 0 });
        if (++this.burst > 6 + this.skill * 8) { this.react = 0.3 + this.rng() * 0.4; this.burst = 0; }
      }
    }
    if (this.nadeCd <= 0 && p.nades > 0 && vis && d > 5 && d < 14 && this.rng() < dt * 0.25) {
      this.nadeCd = 10;
      const sp = Math.min(13, 6 + d * 0.6), cp = Math.cos(wantPitch + 0.35);
      R._onNade(p, { o: e, v: [-Math.sin(wantYaw) * cp * sp, Math.sin(wantPitch + 0.35) * sp, -Math.cos(wantYaw) * cp * sp] });
    }
  }
  // ---------------------------------------------------------------- locker room: wander, gear up, practise on the range, show off
  _locker(dt) {
    const R = this.room, p = this.p, L = R.map.locker, rng = this.rng;
    const S = this.lk || (this.lk = { mode: 'walk', goal: null, wait: 0.5 + rng() * 2, shots: 0, tgt: 0, cd: 0 });
    S.wait -= dt; S.cd -= dt;
    if (S.mode === 'walk') {
      if (S.goal) {
        const dx = S.goal[0] - p.x, dz = S.goal[2] - p.z, d = Math.hypot(dx, dz);
        if (d < 0.4 || S.wait < -6) { S.goal = null; S.wait = 0.8 + rng() * 2.5; if (rng() < 0.35) R.handle(p.id, { t: 'emo', e: Math.floor(rng() * 4) }); }
        else { this.speed = PHYS.hunterSpeed * 0.55; this.wish = [dx / d, dz / d]; this._faceMove(dt, 6); const moved = Math.hypot(p.x - this.lastX, p.z - this.lastZ); this.lastX = p.x; this.lastZ = p.z; if (moved < 0.2 * dt && S.wait < -1) S.goal = null; }
      } else if (S.wait <= 0) {
        if (rng() < 0.45) { S.mode = 'range'; S.goal = [L.range[0] + (rng() - 0.5) * 0.4, 0, L.range[2] + (rng() - 0.5) * 4]; S.wait = 0; }
        else { S.goal = L.points[Math.floor(rng() * L.points.length)]; S.wait = 0; }
        if (rng() < 0.3) p.weapon = ['smg', 'shotgun', 'revolver'][Math.floor(rng() * 3)];
      } else this._look(dt, p.yaw + Math.sin(this.t * 0.9) * 0.4 * dt, -0.05, 3);
    } else if (S.mode === 'range') {
      const dx = S.goal[0] - p.x, dz = S.goal[2] - p.z, d = Math.hypot(dx, dz);
      if (d > 0.35 && S.wait > -5) { this.speed = PHYS.hunterSpeed * 0.6; this.wish = [dx / d, dz / d]; this._faceMove(dt, 6); return; }
      if (S.shots <= 0 && S.cd <= 0) { S.shots = 4 + Math.floor(rng() * 10); S.tgt = Math.floor(rng() * L.targets.length); }
      const tg = L.targets[S.tgt], e = this._eye();
      const tx = tg[0] - e[0], ty = 1.25 - e[1], tz = tg[1] - e[2], td = Math.hypot(tx, tz);
      const wy = Math.atan2(-tx, -tz), wpch = Math.atan2(ty, td);
      const wob = (1 - this.skill) * 0.03;
      this._look(dt, wy + Math.sin(this.t * 2.3) * wob, wpch + Math.cos(this.t * 1.9) * wob, 6);
      const W = WEAPONS[p.weapon];
      if (W.mag && p.ammo[p.weapon] <= 0) R._startReload(p);
      if (S.shots > 0 && R.time >= p.fireT && p.reloadT <= 0 && Math.abs(angDiff(p.yaw, wy)) < 0.08) {
        const cp = Math.cos(p.pitch);
        R._onFire(p, { w: p.weapon, o: e, d: [-Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp], s: (Math.random() * 1e9) | 0 });
        if (--S.shots <= 0) { S.cd = 0.6 + rng() * 1.2; if (rng() < 0.5) R.handle(p.id, { t: 'emo', e: Math.floor(rng() * 4) }); if (rng() < 0.3) { S.mode = 'walk'; S.goal = null; S.wait = 0.5 + rng(); } }
        if (p.weapon === 'smg' && rng() < 0.08) S.tgt = Math.floor(rng() * L.targets.length);
      }
    }
  }
  _pickTestTarget() {
    const R = this.room, p = this.p, e = this._eye();
    let best = null, bd = 1e9;
    R.world.query(p.x - 8, p.y - 1, p.z - 8, p.x + 8, p.y + 2.5, p.z + 8, (wp) => {
      if (wp.kind !== 'p' || !R.palette.includes(wp.type)) return;
      const d = Math.hypot(wp.x - p.x, wp.z - p.z); if (d < 1 || d > 8) return;
      const look = Math.atan2(-(wp.x - p.x), -(wp.z - p.z)); if (Math.abs(angDiff(p.yaw, look)) > 1.3) return;
      const sc = d + this.rng() * 6; if (sc < bd && R.world.los(e[0], e[1], e[2], wp.x, wp.y + wp.h * 0.5, wp.z, { ignoreProp: wp })) { bd = sc; best = wp; }
    }, { pushable: true });
    if (!best || p.hp < 45) return false;
    this.state = 'test'; this.testWp = best; this.testShots = 1 + Math.floor(this.rng() * 3); this.react = 0.25;
    return true;
  }
  _testFire(dt) {
    const R = this.room, p = this.p, wp = this.testWp, e = this._eye();
    if (!wp || this.testShots <= 0) { this.state = 'roam'; this.path = null; return; }
    const dx = wp.x - e[0], dy = wp.y + wp.h * 0.5 - e[1], dz = wp.z - e[2], d = Math.hypot(dx, dz);
    const wy = Math.atan2(-dx, -dz), wpch = Math.atan2(dy, d);
    this._look(dt, wy, wpch, 8);
    this.react -= dt;
    if (this.react <= 0 && R.time >= p.fireT && Math.abs(angDiff(p.yaw, wy)) < 0.06) {
      if (p.weapon === 'wrench') p.weapon = 'smg';
      const cp = Math.cos(p.pitch);
      R._onFire(p, { w: p.weapon, o: e, d: [-Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp], s: (Math.random() * 1e9) | 0 });
      this.testShots--; this.react = 0.12 + this.rng() * 0.25;
    }
  }
}
