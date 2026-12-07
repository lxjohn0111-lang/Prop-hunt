// First-person view model: gloved hands (IK forearms) holding a gun with moving parts. Every action is a small
// timeline: draw, fire (per-weapon kick, bolt / pump / hammer + cylinder), reloads that actually swap magazines,
// insert shells or swing the cylinder out, gun spins after a burst or a kill, inspect, wrench swing combos and
// grenade throws. Rendered tiny and very close to the camera (VS scale) so it never pokes through walls.
import * as THREE from 'three';
import { GunView, META, meshOf, fine, weaponGeo, FINISHES } from './guns.js';
import { SKINS, handGeo, placeSeg } from './hunter.js';
import { built, casingGeo } from './guns.js';

export const VS = 0.12;
const PI = Math.PI;
const ease = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const easeOut = (t) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) * (1 - t) * (1 - t);
const bump = (t, a, b) => (t <= a || t >= b) ? 0 : Math.sin((t - a) / (b - a) * PI);
const seg = (t, a, b) => ease((t - a) / (b - a));
const WRIST = [0.022, -0.04, 0.05];
// hip-fire pose per weapon (rig space, metres before VS scaling)
const HIP = {
  smg: { p: [0.155, -0.2, -0.55], r: [0.02, 0.07, 0] },
  shotgun: { p: [0.135, -0.19, -0.52], r: [0.02, 0.06, 0] },
  revolver: { p: [0.15, -0.15, -0.55], r: [0.04, 0.12, 0.04] },
  wrench: { p: [0.19, -0.24, -0.42], r: [1.0, 0.3, -0.2] },
};
const ADS_Z = -0.36;
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _m3 = new THREE.Matrix4(), _e = new THREE.Euler();

function fpArm(skin) {
  const S = SKINS[skin % SKINS.length];
  return built('fparm_' + (skin % SKINS.length), (b) => {
    b.capsule(0.05, 0.3, { y: -0.17, m: 'fabric', c: S.suit, seg: 14 });          // forearm sleeve (origin = elbow end, wrist at -0.34)
    b.cyl(0.056, 0.056, 0.03, { y: -0.27, m: 'fabric', c: S.acc, seg: 14 });
    b.cyl(0.053, 0.05, 0.06, { y: -0.31, m: 'rubber', c: S.glove, seg: 14 });
    b.cyl(0.0535, 0.0535, 0.02, { y: -0.12, m: 'paint', c: '#dfe7ea', e: 0.15, seg: 14 });
  });
}
function watch() {
  return built('fpwatch', (b) => {
    b.cyl(0.054, 0.054, 0.018, { m: 'leather', c: '#2a2220', seg: 14 });
    b.box(0.03, 0.018, 0.034, { x: 0.05, m: 'metal', c: '#3a3f45', bevel: 0.004 });
    b.box(0.004, 0.012, 0.026, { x: 0.066, m: 'glow', c: '#7dffb2', e: 0.9 });
  });
}

export class ViewModel extends THREE.Group {
  constructor(skin = 0, finish = 0) {
    super();
    const S = SKINS[skin % SKINS.length];
    this.skin = skin; this.finish = finish;
    this.scale.setScalar(VS);
    this.rig = new THREE.Group(); this.add(this.rig); this.rig.scale.z = 0.85;   // a touch of depth squash tames close-up perspective
    this.hold = new THREE.Group(); this.rig.add(this.hold);
    this.spinG = new THREE.Group(); this.hold.add(this.spinG);
    const M = (res) => meshOf(fine(res), false);
    this.handR = M(handGeo(S.glove, 1, S.acc)); this.handL = M(handGeo(S.glove, -1, S.acc));
    this.foreR = M(fpArm(skin)); this.foreL = M(fpArm(skin));
    this.watch = M(watch()); this.foreL.add(this.watch); this.watch.position.y = -0.255;
    for (const o of [this.handR, this.handL, this.foreR, this.foreL]) { o.matrixAutoUpdate = true; this.rig.add(o); }
    this.guns = {};
    this.nade = M(weaponGeo('nade', 0)); this.nade.visible = false; this.rig.add(this.nade);
    // muzzle flash: two crossed additive stars + a front billboard
    const fm = new THREE.MeshBasicMaterial({ map: flashTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ffd08a', side: THREE.DoubleSide, toneMapped: false });
    this.flash = new THREE.Group(); this.flash.visible = false; this.rig.add(this.flash);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), fm); front.renderOrder = 5; this.flash.add(front); this.flashFront = front;
    for (const ry of [PI / 2, 0]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.2), fm); p.rotation.set(PI / 2, ry, 0); p.position.z = -0.07; p.renderOrder = 5; this.flash.add(p); }
    // spent casings + barrel smoke live in view-model space (they fly out of frame; the world copies hit the floor)
    this.casings = [];
    for (const k of ['brass', 'brass', 'brass', 'brass', 'brass', 'brass', 'brass', 'brass', 'shell', 'shell', 'shell']) { const c = M(casingGeo(k)); c.visible = false; c.userData = { k, life: 0, v: new THREE.Vector3(), w: new THREE.Vector3() }; this.add(c); this.casings.push(c); }
    const sm = new THREE.SpriteMaterial({ map: smokeTexture(), color: '#d6d1c8', transparent: true, depthWrite: false, opacity: 0 });
    this.smoke = []; for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(sm.clone()); sp.visible = false; sp.renderOrder = 4; sp.userData = { life: 0, max: 1, v: new THREE.Vector3(), s0: 0.02 }; this.add(sp); this.smoke.push(sp); }
    this.heat = 0; this.lastFire = -9; this.smokeAcc = 0;
    this.traverse((o) => { if (o.isMesh || o.isSprite) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
    this.t = 0; this.kick = 0; this.kickR = 0; this.kickRoll = 0; this.ads = 0; this.bobK = 0; this.flashT = 0; this.boltT = 0; this.cylT = 0; this.hamT = 0; this.pumpT = 0;
    this.act = null; this.swing = 0; this.swingDir = 1; this.nadeT = 0; this.land = 0;
    this.lag = new THREE.Vector2(); this.onEvent = null;
    this.setWeapon('smg', true);
  }
  _gun(w) {
    if (!this.guns[w]) { const g = new GunView(w, this.finish, true, false); g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } }); g.visible = false; this.spinG.add(g); this.guns[w] = g; }
    return this.guns[w];
  }
  setWeapon(w, instant) {
    if (this.cur === w) return;
    this.cur = w;
    for (const k in this.guns) this.guns[k].visible = false;
    this.gun = this._gun(w); this.gun.visible = true; this.meta = META[w];
    const pv = this.meta.pivot || [0, 0, 0];
    this.spinG.position.set(...pv); this.gun.position.set(-pv[0], -pv[1], -pv[2]);
    this.act = instant ? null : { k: 'draw', t: 0, dur: 0.42, fired: {} };
    this.swing = 0; this.pumpT = 0; this.cylT = 0; this.boltT = 0;
    this.gun.restParts();
  }
  get busy() { return !!this.act && this.act.k !== 'spin' && this.act.k !== 'inspect'; }
  get spinning() { return !!this.act && (this.act.k === 'spin' || this.act.k === 'inspect'); }
  _ev(n, a) {
    if (n === 'eject') this._casing(a, false);
    if (n === 'eject6') for (let i = 0; i < 6; i++) this._casing('brass', true);
    if (this.onEvent) this.onEvent(n, a);
  }
  _gunLocal(p, out) { out.set(...p).applyMatrix4(this.gun.matrixWorld); return this.worldToLocal(out); }
  _casing(k, drop) {
    if (!this.meta.eject || !this.parent) return;
    const c = this.casings.find((o) => o.userData.k === k && o.userData.life <= 0) || this.casings.find((o) => o.userData.k === k);
    const U = c.userData;
    this._gunLocal(drop ? [0, 0.033, -0.06] : this.meta.eject, c.position);
    if (drop) U.v.set((Math.random() - 0.5) * 0.4, -0.6 - Math.random() * 0.5, 0.3 + Math.random() * 0.3);
    else if (k === 'shell') U.v.set(1.1 + Math.random() * 0.3, 1.1 + Math.random() * 0.4, 0.25);
    else U.v.set(1.5 + Math.random() * 0.5, 1.5 + Math.random() * 0.6, 0.35 + Math.random() * 0.3);
    U.w.set((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 10 + Math.random() * 20);
    c.rotation.set(Math.random(), Math.random(), PI / 2); U.life = drop ? 0.6 : 0.5; c.visible = true;
  }
  _puff(big) {
    if (!this.meta.muzzle) return;
    const sp = this.smoke.find((o) => o.userData.life <= 0) || this.smoke[0], U = sp.userData;
    this._gunLocal(this.meta.muzzle, sp.position);
    U.max = U.life = big ? 0.7 : 1.1 + Math.random() * 0.5; U.s0 = big ? 0.06 : 0.018; U.big = big;
    U.v.set((Math.random() - 0.5) * 0.02, big ? 0.04 : 0.07 + Math.random() * 0.04, big ? -0.1 : (Math.random() - 0.5) * 0.02);
    sp.material.rotation = Math.random() * 6; sp.visible = true;
  }
  fire() {
    if (this.act && (this.act.k === 'spin' || this.act.k === 'inspect' || this.act.k === 'draw')) this.act = null;   // shooting always wins
    const w = this.cur;
    if (w === 'wrench') { this.swing = 1; this.swingDir = -this.swingDir; return; }
    this.lastFire = this.t; this.heat = Math.min(1.6, this.heat + (w === 'smg' ? 0.11 : w === 'shotgun' ? 0.7 : 0.5));
    if (w !== 'smg' || Math.random() < 0.3) this._puff(true);
    this.flashT = 0.05; this.flashFront.rotation.z = Math.random() * PI; this.flash.scale.setScalar(w === 'shotgun' ? 1.7 : w === 'revolver' ? 1.3 : 0.9 + Math.random() * 0.3);
    if (w === 'smg') { this.kick = Math.min(1.6, this.kick + 0.55); this.kickR = (Math.random() - 0.5) * 0.04; this.boltT = 1; this._ev('eject', 'brass'); }
    if (w === 'shotgun') { this.kick = 1.8; this.kickR = (Math.random() - 0.5) * 0.06; this.pumpT = 0.0001; }
    if (w === 'revolver') { this.kick = 1.7; this.kickR = (Math.random() - 0.5) * 0.08; this.cylT = 1; this.hamT = 1; }
  }
  play(k, dur) { this.act = { k, t: 0, dur, fired: {} }; }
  reload() {
    const w = this.cur;
    if (this.act && (this.act.k === 'reload' || this.act.k === 'shell')) return;
    if (w === 'smg') this.play('reload', 1.6);
    else if (w === 'revolver') this.play('reload', 1.9);
    else if (w === 'shotgun') this.play('shell', 0.5);
  }
  spin() {
    if (this.busy || this.swing > 0) return false;
    const w = this.cur;
    this.play('spin', w === 'revolver' ? 0.85 : w === 'shotgun' ? 1.0 : w === 'wrench' ? 0.9 : 0.75);
    this._ev('whoosh');
    return true;
  }
  inspect() { if (this.busy || this.swing > 0) return false; this.play('inspect', 2.2); return true; }
  throwNade() { this.nadeT = 1; if (this.act && this.act.k !== 'reload') this.act = null; }
  muzzleWorld(out) {
    if (!this.meta.muzzle) return null;
    return out.set(...this.meta.muzzle).applyMatrix4(this.gun.matrixWorld);
  }
  ejectWorld(out, dir) {
    if (!this.meta.eject) return null;
    out.set(...this.meta.eject).applyMatrix4(this.gun.matrixWorld);
    if (dir) { dir.set(1, 0.6, 0.15).transformDirection(this.gun.matrixWorld); }
    return out;
  }
  update(dt, move, look, onGround, reloading, ads = 0) {
    this.t += dt;
    const w = this.cur, gm = this.meta, g = this.gun, P = g.parts;
    const sp = Math.min(1, move / 5);
    this.bobK += ((onGround ? sp : 0) - this.bobK) * Math.min(1, dt * 8);
    this.ads += (ads - this.ads) * Math.min(1, dt * 14);
    const A = this.ads;
    this.lag.x += (-look.x * 0.0009 - this.lag.x) * Math.min(1, dt * 10); this.lag.y += (-look.y * 0.0009 - this.lag.y) * Math.min(1, dt * 10);
    this.lag.clampScalar(-0.05, 0.05);
    // shotgun reloads one shell at a time while the room says we're reloading
    if (reloading && w === 'shotgun' && (!this.act || this.act.k === 'spin' || this.act.k === 'inspect')) this.play('shell', 0.5);
    if (reloading && w !== 'shotgun' && w !== 'wrench' && (!this.act || this.act.k !== 'reload') && this.t - (this.reloadEnd ?? -9) > 0.6) this.reload();
    if (!reloading && this.act && this.act.k === 'shell' && this.act.t > 0.45) { this.act = null; this.pumpT = 0.0001; this.pumpDelay = 0.05; }
    // ---- rig: bob, sway, breathing, landing
    const bobA = (1 - A * 0.85);
    const bx = Math.sin(this.t * 8.5) * 0.009 * this.bobK * bobA, by = -Math.abs(Math.cos(this.t * 8.5)) * 0.009 * this.bobK * bobA + Math.sin(this.t * 1.6) * 0.0018 * (1 - A);
    this.land = Math.max(0, this.land - dt * 4);
    this.rig.position.set(bx + this.lag.x * (1 - A * 0.7), by + this.lag.y * (1 - A * 0.7) - this.land * 0.03, 0);
    this.rig.rotation.set(this.lag.y * 0.6, this.lag.x * 1.5, Math.sin(this.t * 8.5) * 0.01 * this.bobK);
    // ---- base pose: hip <-> aim down sights
    const hip = HIP[w], s = gm.sight;
    const h = this.hold;
    h.position.set(hip.p[0] * (1 - A) + (-s[0]) * A, hip.p[1] * (1 - A) + (-s[1]) * A, hip.p[2] * (1 - A) + (ADS_Z - s[2]) * A);
    h.rotation.set(hip.r[0] * (1 - A), hip.r[1] * (1 - A), hip.r[2] * (1 - A));
    this.spinG.rotation.set(0, 0, 0); g.restParts();
    // ---- recoil
    const kr = w === 'shotgun' ? 5 : w === 'revolver' ? 6.5 : 16;
    this.kick = Math.max(0, this.kick - dt * kr * Math.max(0.6, this.kick));
    const kz = w === 'shotgun' ? 0.05 : w === 'revolver' ? 0.035 : 0.014, kx = w === 'shotgun' ? 0.2 : w === 'revolver' ? 0.32 : 0.03;
    const kk = this.kick * (1 - A * 0.5);
    h.position.z += kk * kz; h.position.y += kk * kz * 0.25; h.rotation.x += kk * kx; h.rotation.z += this.kickR * kk; h.rotation.y += this.kickR * kk * 0.5;
    if (this.boltT > 0 && P.bolt) { this.boltT = Math.max(0, this.boltT - dt * 22); P.bolt.position.z = P.bolt.userData.rest.z + Math.sin(this.boltT * PI) * 0.03; }
    if (this.cylT > 0 && P.cyl) { this.cylT = Math.max(0, this.cylT - dt * 6); P.cyl.rotation.z = -easeOut(1 - this.cylT) * PI / 3; }
    if (P.hammer) { this.hamT = Math.max(0, this.hamT - dt * 4); P.hammer.rotation.x = this.hamT > 0.85 ? 0.15 : -0.55 * ease((0.85 - this.hamT) / 0.4) * (this.hamT > 0 ? 1 : 1); if (this.hamT <= 0) P.hammer.rotation.x = -0.55; }
    if (this.pumpT > 0 && P.pump) {
      if (this.pumpDelay > 0) this.pumpDelay -= dt; else {
        const t0 = this.pumpT; this.pumpT += dt; const t = this.pumpT;
        const back = seg(t, 0.22, 0.34), fwd = seg(t, 0.4, 0.52);
        P.pump.position.z = P.pump.userData.rest.z + (back - fwd) * 0.085;
        h.rotation.z -= bump(t, 0.18, 0.6) * 0.14; h.rotation.x -= bump(t, 0.18, 0.6) * 0.06; h.position.y -= bump(t, 0.18, 0.6) * 0.01;
        if (t0 < 0.3 && t >= 0.3) { this._ev('eject', 'shell'); this._ev('pump'); }
        if (t > 0.6) this.pumpT = 0;
      }
    }
    // ---- wrench swings (alternating directions)
    if (this.swing > 0) {
      const t = 1 - this.swing, d = this.swingDir;
      const wind = ease(t / 0.28), hit = easeOut((t - 0.28) / 0.3), back = ease((t - 0.65) / 0.35);
      h.rotation.x += -0.5 * wind + 1.3 * hit - 0.8 * back;
      h.rotation.y += d * (0.5 * wind - 1.4 * hit + 0.9 * back);
      h.rotation.z += d * (0.4 * wind - 0.9 * hit + 0.5 * back);
      h.position.x += d * (0.06 * wind - 0.16 * hit + 0.1 * back); h.position.z -= hit * 0.06 * (1 - back);
      this.swing = Math.max(0, this.swing - dt * 2.5);
    }
    // ---- actions
    let left = 'fore', leftM = null;
    const act = this.act;
    if (act) {
      act.t += dt; const t = act.t, d = act.dur, u = t / d;
      const once = (k, at) => { if (!act.fired[k] && t >= at) { act.fired[k] = 1; return true; } return false; };
      if (act.k === 'draw') {
        const e = easeOut(u);
        h.position.y -= (1 - e) * 0.2; h.rotation.x -= (1 - e) * 0.9; h.rotation.z += (1 - e) * 0.5;
        if (w === 'revolver') this.spinG.rotation.x = -(1 - e) * PI * 2;
        if (once('snd', 0.05)) this._ev('draw');
      } else if (act.k === 'spin') {
        left = 'rest';
        if (w === 'revolver') { this.spinG.rotation.x = -easeOut(u / 0.82) * PI * 4; h.position.x += bump(u, 0, 1) * 0.03; h.rotation.y -= bump(u, 0, 1) * 0.35; h.position.y += bump(u, 0, 1) * 0.02; }
        else if (w === 'smg') { this.spinG.rotation.z = easeOut(u / 0.85) * PI * 2; h.position.y += bump(u, 0, 0.9) * 0.07; h.rotation.x += bump(u, 0, 1) * 0.3; }
        else if (w === 'shotgun') { this.spinG.rotation.x = -easeOut(u / 0.62) * PI * 2; h.position.y += bump(u, 0, 0.62) * 0.05; if (P.pump) { const b = seg(u, 0.68, 0.78) - seg(u, 0.82, 0.94); P.pump.position.z = P.pump.userData.rest.z + b * 0.085; } if (once('pump', 0.7)) this._ev('pump'); left = u > 0.62 ? 'fore' : 'rest'; }
        else if (w === 'wrench') { h.position.y += bump(u, 0, 0.8) * 0.16; this.spinG.rotation.x = -easeOut(u / 0.8) * PI * 2; h.position.z -= bump(u, 0, 0.8) * 0.05; }
        if (once('catch', 0.8 * d)) this._ev('catch');
      } else if (act.k === 'inspect') {
        h.rotation.z += bump(u, 0.04, 0.5) * 1.0 - bump(u, 0.5, 0.96) * 0.7;
        h.rotation.y -= bump(u, 0.04, 0.96) * 0.75; h.rotation.x += bump(u, 0.3, 0.8) * 0.35;
        h.position.x -= bump(u, 0, 1) * 0.08; h.position.y += bump(u, 0, 1) * 0.03; h.position.z += bump(u, 0, 1) * 0.04;
      } else if (act.k === 'reload' && w === 'smg') {
        h.rotation.z += bump(u, 0, 1) * 0.55; h.rotation.x += bump(u, 0, 1) * 0.18; h.position.y += bump(u, 0, 1) * 0.02; h.position.x -= bump(u, 0, 1) * 0.03;
        const magOut = seg(u, 0.12, 0.26), magIn = seg(u, 0.42, 0.62);
        if (P.mag) { P.mag.position.y = P.mag.userData.rest.y - (magOut - magIn) * 0.3; P.mag.rotation.x = (magOut - magIn) * 0.4; }
        h.position.y += bump(u, 0.6, 0.7) * 0.012;
        if (P.bolt) P.bolt.position.z = P.bolt.userData.rest.z + bump(u, 0.74, 0.86) * 0.035;
        left = 'mag';
        if (once('out', 0.15)) this._ev('magout'); if (once('in', 0.6)) this._ev('magin'); if (once('bolt', 0.8)) this._ev('bolt');
      } else if (act.k === 'reload' && w === 'revolver') {
        const open = seg(u, 0.04, 0.16) - seg(u, 0.74, 0.8);
        h.rotation.z += open * 0.9; h.position.x -= open * 0.05; h.position.y += open * 0.03;
        h.rotation.x += bump(u, 0.18, 0.42) * 0.9 - bump(u, 0.46, 0.72) * 0.25;
        if (P.crane) P.crane.rotation.z = open * 1.35;
        if (P.cyl) P.cyl.rotation.z = -seg(u, 0.74, 0.9) * PI * 1.5;
        left = u > 0.1 && u < 0.86 ? 'cyl' : 'fore';
        if (once('open', 0.08)) this._ev('cylopen'); if (once('ej', 0.25)) this._ev('eject6'); if (once('ld', 0.6)) this._ev('magin'); if (once('cl', 0.76)) this._ev('cylclose');
      } else if (act.k === 'shell') {
        h.rotation.z -= 0.45 * (seg(u, 0, 0.15)); h.rotation.x += 0.12; h.position.y += 0.02;
        left = 'shell';
        if (once('in', 0.55)) this._ev('shellin');
      }
      if (act.t >= d) { if (act.k === 'shell') act.t = 0, act.fired = {}; else { if (act.k === 'reload') this.reloadEnd = this.t; this.act = null; } }
    }
    if (this.pumpT > 0) left = left === 'fore' ? 'fore' : left;
    // ---- grenade throw: gun dips, left hand lobs the bug bomb
    if (this.nadeT > 0) {
      const u = 1 - this.nadeT;
      h.position.y -= bump(u, 0, 1) * 0.12; h.rotation.x -= bump(u, 0, 1) * 0.4;
      left = 'nade';
      this.nadeT = Math.max(0, this.nadeT - dt * 2);
    }
    // ---- hands (IK-free in first person: hands sit on the gun, forearms run off screen)
    h.updateMatrix(); this.spinG.updateMatrix(); g.updateMatrix();
    const holdM = h.matrix;
    // right hand: on the grip (follows the spin through the pivot)
    _m.copy(holdM).multiply(this.spinG.matrix).multiply(g.matrix).multiply(_m2.makeTranslation(...gm.grip)).multiply(_m3.makeRotationX(gm.gripRx));
    if (act && act.k === 'spin' && w !== 'shotgun') { _m.copy(holdM).multiply(_m2.makeTranslation(...(gm.pivot || [0, 0, 0]))).multiply(_m3.makeTranslation(...(gm.pivot || [0, 0, 0]).map((v, i) => gm.grip[i] - v))).multiply(_m2.makeRotationX(gm.gripRx)); }
    this._place(this.handR, this.foreR, _m, 1, new THREE.Vector3(0.36, -0.5, -0.14));
    // left hand
    this.handL.visible = this.foreL.visible = true;
    if (left === 'fore' && gm.fore) {
      const pz = P.pump ? P.pump.position.z - P.pump.userData.rest.z : 0;
      _m.copy(holdM).multiply(this.spinG.matrix).multiply(g.matrix).multiply(_m2.makeTranslation(gm.fore[0], gm.fore[1], gm.fore[2] + pz)).multiply(_m3.makeRotationFromEuler(_e.set(...gm.foreRot)));
    } else if (left === 'mag' && P.mag) {
      const u = act.t / act.dur;
      const away = bump(u, 0.22, 0.5);
      _m.copy(holdM).multiply(g.matrix).multiply(P.mag.matrix).multiply(_m2.makeTranslation(-0.03, -0.1 - away * 0.25, 0.01)).multiply(_m3.makeRotationFromEuler(_e.set(0.3, 0, -0.3)));
      if (u < 0.12 || u > 0.72) { const k = u < 0.12 ? ease(u / 0.12) : 1 - ease((u - 0.72) / 0.2); _m2.copy(holdM).multiply(g.matrix).multiply(_m3.makeTranslation(...gm.fore)); _m.copy(lerpM(_m2, _m, k)); }
    } else if (left === 'cyl' && P.crane) {
      const u = act.t / act.dur;
      _m.copy(holdM).multiply(g.matrix).multiply(_m2.makeTranslation(-0.05, 0.0 - bump(u, 0.3, 0.55) * 0.18, -0.02)).multiply(_m3.makeRotationFromEuler(_e.set(0.2, 0.2, -0.8)));
      if (u > 0.5 && u < 0.62) this._shellHand = true;
    } else if (left === 'shell') {
      const u = act.t / act.dur;
      const dip = bump(u, 0, 0.55);
      _m.copy(holdM).multiply(g.matrix).multiply(_m2.makeTranslation(0.0, -0.06 - dip * 0.14, -0.08 - seg(u, 0.35, 0.6) * 0.04)).multiply(_m3.makeRotationFromEuler(_e.set(PI / 2 - 0.3, 0, PI / 2)));
    } else if (left === 'nade') {
      const u = 1 - this.nadeT;
      _v.set(-0.13, -0.08 + bump(u, 0, 0.5) * 0.06 - seg(u, 0.5, 1) * 0.2, -0.22 + bump(u, 0, 0.45) * 0.08 - bump(u, 0.4, 0.8) * 0.12);
      _m.makeRotationFromEuler(_e.set(-0.4 - bump(u, 0.3, 0.8) * 0.8, 0.2, 0.3)); _m.setPosition(_v);
      this.nade.visible = u < 0.55; this.nade.position.copy(_v).add(_v2.set(0, 0.04, 0)); this.nade.rotation.set(0.3, 0, 0);
    } else {
      // resting low (off-screen-ish) during spins and one-handed moments
      _m.makeRotationFromEuler(_e.set(-0.3, 0.3, 0.4)); _m.setPosition(-0.22, -0.42, -0.34);
    }
    if (left !== 'nade') this.nade.visible = false;
    this._place(this.handL, this.foreL, _m, -1, new THREE.Vector3(-0.22, -0.62, -0.12));
    // ---- casings tumbling out of frame, smoke curling off a hot barrel
    for (const c of this.casings) {
      const U = c.userData; if (U.life <= 0) continue;
      U.life -= dt; U.v.y -= 9 * dt;
      c.position.addScaledVector(U.v, dt); c.rotation.x += U.w.x * dt; c.rotation.y += U.w.y * dt; c.rotation.z += U.w.z * dt;
      if (U.life <= 0) c.visible = false;
    }
    this.heat = Math.max(0, this.heat - dt * 0.55);
    if (this.heat > 0.25 && this.t - this.lastFire > 0.12 && !(act && act.k === 'spin')) {
      this.smokeAcc += dt * (2 + this.heat * 9);
      while (this.smokeAcc > 1) { this.smokeAcc -= 1; this._puff(false); }
    }
    for (const sp of this.smoke) {
      const U = sp.userData; if (U.life <= 0) continue;
      U.life -= dt; const u = 1 - U.life / U.max;
      sp.position.addScaledVector(U.v, dt); sp.position.x += Math.sin(this.t * 3 + u * 6) * 0.004 * dt * 10;
      const sc = U.s0 * (1 + u * (U.big ? 3.5 : 4)); sp.scale.set(sc, sc, 1);
      sp.material.opacity = (U.big ? 0.32 : 0.2) * Math.min(1, u * 6) * (1 - u) * (1 - A * 0.5);
      sp.material.rotation += dt * 0.6;
      if (U.life <= 0) sp.visible = false;
    }
    // ---- muzzle flash
    this.flashT -= dt;
    this.flash.visible = this.flashT > 0 && !!gm.muzzle;
    if (this.flash.visible) { _v.set(...gm.muzzle).add(_v2.set(0, 0, -0.04)); _m.copy(holdM).multiply(this.spinG.matrix).multiply(g.matrix); _v.applyMatrix4(_m); this.flash.position.copy(_v); this.flash.quaternion.setFromRotationMatrix(_m); }
  }
  _place(hand, fore, m, side, anchor) {
    m.decompose(hand.position, hand.quaternion, hand.scale);
    const W = _v.set(side * WRIST[0], WRIST[1], WRIST[2]).applyMatrix4(m);
    const dir = _v2.subVectors(anchor, W).normalize();
    const E = _v3.copy(W).addScaledVector(dir, 0.34);
    placeSeg(fore, E, W, new THREE.Vector3(side, -0.2, 0.3));
  }
}
function lerpM(a, b, k) {
  const p1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), s1 = new THREE.Vector3(), p2 = new THREE.Vector3(), q2 = new THREE.Quaternion(), s2 = new THREE.Vector3();
  a.decompose(p1, q1, s1); b.decompose(p2, q2, s2);
  return new THREE.Matrix4().compose(p1.lerp(p2, k), q1.slerp(q2, k), s1.lerp(s2, k));
}

let _smokeTex = null;
function smokeTexture() {
  if (_smokeTex) return _smokeTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) {
    const x = 32 + Math.cos(i * 2.4) * 9, y = 32 + Math.sin(i * 2.4) * 9, r = 14 + (i % 3) * 4;
    const grd = g.createRadialGradient(x, y, 0, x, y, r); grd.addColorStop(0, 'rgba(255,255,255,0.45)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  }
  _smokeTex = new THREE.CanvasTexture(c); return _smokeTex;
}
let _flashTex = null;
export function flashTexture() {
  if (_flashTex) return _flashTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,240,1)'); grd.addColorStop(0.25, 'rgba(255,210,120,0.9)'); grd.addColorStop(1, 'rgba(255,120,20,0)');
  g.fillStyle = grd; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 12 : 32; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
  g.closePath(); g.fill();
  _flashTex = new THREE.CanvasTexture(c); _flashTex.colorSpace = THREE.SRGBColorSpace;
  return _flashTex;
}
export { FINISHES };
