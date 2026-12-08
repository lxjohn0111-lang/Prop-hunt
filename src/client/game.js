// Client game core: owns the 3D view of the current map, the local player (client-side prediction), remote
// players (snapshot interpolation), effects, audio cues and the HUD. Talks to a GameRoom through a Net
// transport (WebSocket server or the in-page LocalNet room).
import * as THREE from 'three';
import { WorldView } from '../engine/worldview.js';
import { getModel, getPropInfo } from '../engine/models.js';
import { getMaterials } from '../engine/materials.js';
import { buildMap, mapInfo } from '../shared/maps/index.js';
import { buildWorld } from '../shared/mapworld.js';
import { stepCharacter, wishFromInput } from '../shared/movement.js';
import { PHYS, TEAM, WEAPONS, WLIST, BLOOM_MAX, GRENADE, propHull, SCORE, PHASE_TIME } from '../shared/constants.js';
import { F, spreadDir } from '../shared/game/room.js';
import { rayObb } from '../shared/collision.js';
import { mulberry32 } from '../shared/rng.js';
import { TAUNTS } from '../shared/taunts.js';
import { HunterModel, ViewModel, VS, grenadeMesh, SKINS, HATS, FINISHES, META } from './characters.js';
import { LockerView } from './locker.js';
import { HAT_ICON } from './menu.js';
import { FX } from './fx.js';
import { sfx, taunt as tauntSfx, playMusic, setIntensity, setListener, setMuted } from './audio.js';
import { Profile, addXP, saveProfile, xpForLevel, cosmetics, buy, owns, price } from './progress.js';
import { sdk } from './sdk.js';
import { serverUrl } from './net.js';
import { esc } from './hud.js';
import { Tutorial } from './tutorial.js';

const WIDX = [null, ...WLIST];   // snapshot weapon index (1-based)
const WORDER = WLIST;
const HOW = { smg: '<i class="kfw">PEST-O-MATIC</i>', shotgun: '<i class="kfw">SCATTERBLASTER</i>', revolver: '<i class="kfw">LUCKY SIX</i>', wrench: '<i class="kfw">BIG WRENCH</i>', nade: '<i class="kfw">BUG BOMB</i>' };
// per-weapon handling: spread bloom added per shot (decays when you stop), camera kick, and how long a burst
// has to be before the hunter shows off with a gun spin
const FEEL = {
  smg: { bloom: 0.09, recover: 1.6, kick: 0.010, yawK: 0.0035, shake: 0.03, spinAfter: 10 },
  shotgun: { bloom: 0, recover: 3, kick: 0.06, yawK: 0.012, shake: 0.24, spinAfter: 2, fovKick: 3 },
  revolver: { bloom: 0.55, recover: 2.2, kick: 0.075, yawK: 0.01, shake: 0.16, spinAfter: 1, fovKick: 1.5 },
  wrench: { bloom: 0, recover: 3, kick: 0, yawK: 0, shake: 0.05, spinAfter: 99 },
};
const DRESS_CATS = [{ k: 'skin', label: 'SUIT', icon: '👕', focus: { y: 1.0, d: 2.6, x: 0 } }, { k: 'hat', label: 'HAT', icon: '🎩', focus: { y: 1.7, d: 1.45, x: 0 } }, { k: 'gun', label: 'GUN PAINT', icon: '🎨', focus: { y: 1.28, d: 1.25, x: 0.12 } }];
const TIPS = [
  'Props: the best hiding spot is next to a twin of yourself.',
  'Hunters: missing costs health. Hitting a prop heals you back.',
  'Press R as a prop to lock your rotation and sit perfectly still.',
  'Taunting gives points. Brave props get rich.',
  'Drop a decoy (G) to fool hunters. Each fooled hunter scores you points.',
  'Hunters: bug bombs (G) flush out props hiding in clutter.',
  'Teams swap every round. Revenge is a dish best served as a lamp.',
  'Props that wobble, float or move are suspicious. So is a third toaster.',
  'Use the mouse wheel to zoom the prop camera.',
  'Level up to unlock new hunter suits and hats in Customize.',
];
const PUSH_OPTS = { pushable: true };
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _fwd = new THREE.Vector3(), _proj = new THREE.Vector3();

function angLerp(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const propName = (t) => { try { return getPropInfo(t).name || t; } catch (e) { return t; } };

export class Game {
  constructor({ R, input, hud, net, menuOpen }) {
    this.R = R; this.input = input; this.hud = hud;
    this.menuOpen = menuOpen || (() => false);
    this.camera = new THREE.PerspectiveCamera(Profile.settings.fov, innerWidth / innerHeight, 0.02, 420);
    this.camera.rotation.order = 'YXZ';
    this.fx = null; this.wv = null; this.world = null; this.map = null;
    this.vm = this._makeVM(Profile.skin, Profile.gun);
    this.locker = null; this.meHunter = null; this.meHunterKey = null;
    this.hlMat = new THREE.MeshBasicMaterial({ color: '#7dffb2', side: THREE.BackSide, transparent: true, opacity: 0.8, depthWrite: false, fog: false });
    this.hl = new THREE.Group(); this.hl.visible = false; this.hlKey = null;
    this.gradeBase = { exposure: R.grade.exposure, sat: R.grade.sat, contrast: R.grade.contrast, outline: R.grade.outline, bloom: R.grade.bloom, vignette: R.grade.vignette, grain: R.grade.grain, shadowTint: R.grade.shadowTint.toArray(), hiTint: R.grade.hiTint.toArray() };
    this._onPushProp = (box, axis, v) => this._pushProp(box, axis, v);
    this.attract = false;
    this.tut = new Tutorial(hud, input);
    hud.onDress = (a, i) => this._dressUI(a, i);
    this.flags = {};
    this.reset();
    if (net) this.setNet(net);
  }

  // ------------------------------------------------------------------ session state
  reset() {
    this.myId = 0; this.roomId = null; this.priv = false;
    this.ents = new Map(); this.roster = new Map();
    this.queue = [];
    this.phase = 'lobby'; this.tl = 10; this.round = 0; this.clock = 0; this.clockInit = false;
    this.me = { team: TEAM.PROP, alive: false, dis: null, hp: 100, mx: 100, fl: 0, wi: 1, a: 30, n: 2, dc: 1, tc: 0 };
    this.body = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, hw: 0.3, h: 1.8, onGround: false };
    this.yaw = 0; this.pitch = 0; this.propYaw = 0; this.lock = false; this.eyeY = null;
    this.weapon = 'smg'; this.lastWeapon = 'shotgun'; this.fireReady = 0; this.ammoPred = null; this.lastFireT = -9; this.recoil = 0; this.reloadPred = 0;
    this.now = 0; this.sendT = 0; this.stepAcc = 0; this.pushed = new Set();
    this.nades = []; this.decoys = new Map(); this.wobbles = new Map();
    this.target = null; this.tauntOpen = false; this.camDist = 1; this.zoom = 1; this.ads = 0;
    this.specIdx = 0; this.specId = 0; this.deathT = -99; this.deathPos = null;
    this.killTimes = []; this.roundKills = 0; this.penT = 0; this.huntStart = 0; this.nextSurviveToast = 0;
    this.myVote = null; this.voteOpts = null; this.voteCounts = null;
    this.pendingMap = null; this.loadFrames = 0; this.mapId = null;
    this.lastAdT = this.lastAdT ?? performance.now() / 1000;
    this.lightT = 6; this.flashK = 0; this.lastBeep = -1; this.relFlash = 0;
    this.bloom = 1; this.burst = 0; this.lastShotT = -9; this.spinQ = -1; this.fovKick = 0; this.dress = null; this.rangeBest = this.rangeBest || 0;
    this.firstFrame = false;
    if (this.meObj) { this.meObj.removeFromParent(); this.meObj = null; this.meKey = null; }
  }
  setNet(net) {
    if (this.net && this.net !== net) try { this.net.close(); } catch (e) { /* */ }
    for (const e of this.ents.values()) if (e.obj) e.obj.removeFromParent();
    for (const d of this.decoys.values()) d.removeFromParent();
    for (const n of this.nades) n.obj.removeFromParent();
    this.reset();
    this.net = net; this.left = false; this.attract = false;
    this.hud.badge(net.offline && serverUrl() ? '<span class="off">OFFLINE · BOTS</span>' : ''); // only when a server was expected
  }
  leave() {
    this.left = true; this.attract = true;
    if (this.net) try { this.net.close(); } catch (e) { /* */ }
    this.net = null;
    this.hud.roundEnd(null); this.hud.vote(null); this.hud.blind(false); this.hud.lobby(false); this.hud.spectate(null); this.hud.tauntMenu(false); this.hud.scoreboard(false);
    this._closeDress(true); this.hud.locker(null); this._flag('room', false); this.hud.tut(null); this.input.highlight(null);
    this.vm.visible = false; this.hl.visible = false;
  }

  // ------------------------------------------------------------------ net input
  _processNet() {
    if (this.net) { const a = this.net.drain(); if (a.length) this.queue.push(...a); }
    while (this.queue.length && !this.pendingMap) {
      const m = this.queue.shift();
      try { this._onMsg(m); } catch (err) { console.error('msg', m && m.t, err); }
    }
  }
  _onMsg(m) {
    switch (m.t) {
      case 'welcome': this.myId = m.id; this.roomId = m.room; this.priv = !!m.priv; break;
      case 'map': this._beginMap(m); break;
      case 'tp': this._teleport(m); break;
      case 'snap': this._onSnap(m); break;
      case 'pen': this._onPenalty(m.a); break;
    }
  }
  _teleport(m) {
    const b = this.body;
    b.x = m.x; b.y = m.y; b.z = m.z; b.vx = b.vy = b.vz = 0; b.onGround = true;
    if (m.yaw !== undefined) { this.yaw = m.yaw; this.pitch = 0; this.propYaw = m.yaw; }
    this.eyeY = null;
    if (m.rel) {
      // released from the ready room: white-out, rumble, weapon up
      this._closeDress(true);
      this.relFlash = 1; this.R.grade.flashCol.setRGB(1, 0.97, 0.9);
      sfx('release'); if (this.fx) this.fx.shake += 0.6;
      this.vm.setWeapon(this.weapon); this.vm.cur = null; this.vm.setWeapon(this.weapon);
    }
  }

  // ------------------------------------------------------------------ map loading
  _beginMap(m) {
    this.pendingMap = m; this.loadFrames = 0;
    const info = mapInfo(m.map) || { name: m.map, desc: '' };
    if (this.wv) this.hud.loading(true, info.name, info.desc || TIPS[Math.floor(Math.random() * TIPS.length)], 0.15);
  }
  _loadStep() {
    // give the browser two frames to paint the loading screen before the synchronous build
    this.loadFrames++;
    if (this.loadFrames < 3 && this.wv) return;
    const m = this.pendingMap; this.pendingMap = null;
    this._loadMap(m.map);
    for (const [id, x, y, z, yaw] of m.moved || []) this._applyPropPos(id, x, y, z, yaw, true);
    for (const d of m.decoys || []) this._addDecoy(d);
    this.phase = m.phase; this.tl = m.tl; this.round = m.round;
    this.hud.loading(true, undefined, undefined, 1);
    setTimeout(() => this.hud.loading(false), 250);
    if (m.phase === 'lobby') this._onPhase(null, 'lobby');
    else if (m.phase !== 'load') this.hud.center('MATCH IN PROGRESS', 'Spectating · you join next round', 'gold', 3);
  }
  _loadMap(id) {
    const R = this.R;
    // detach everything we own from the old scene before it is disposed (shared geometry must survive)
    for (const e of this.ents.values()) if (e.obj) { e.obj.removeFromParent(); e.obj = null; e.vkey = null; }
    for (const d of this.decoys.values()) d.removeFromParent(); this.decoys.clear();
    for (const n of this.nades) n.obj.removeFromParent(); this.nades = [];
    if (this.meObj) { this.meObj.removeFromParent(); this.meObj = null; this.meKey = null; }
    this.hl.removeFromParent(); this.camera.removeFromParent();
    if (this.fx) this.fx.detach();
    if (this.locker) { this.locker.dispose(); this.locker = null; }
    if (this.meHunter) { this.meHunter.removeFromParent(); this.meHunter = null; this.meHunterKey = null; }
    this._closeDress(true);
    if (this.wv) this.wv.dispose();
    this.wobbles.clear();
    const map = this.map = buildMap(id);
    this.mapId = id; this.mapName = map.name; this.isLobby = !!map.lobby || id === 'lobby';
    this.world = buildWorld(map);
    this.grav = PHYS.gravity * (map.env.gravity || 1);
    this.palette = new Set(map.palette.filter((t) => { const s = getPropInfo(t).size; return s[1] < 2.4 && Math.max(s[0], s[2]) < 2.6; }));
    this.wv = new WorldView(R, map, R.qname);
    const scene = this.wv.scene;
    if (!this.fx) this.fx = new FX(scene); else { this.fx.clear(); this.fx.attach(scene); }
    scene.add(this.camera); scene.add(this.hl);
    if (map.locker) {
      this.locker = new LockerView(map, scene);
      this.locker.setFinish(Profile.gun);
      // the mirror shows your own hunter (and hides the floating first-person hands)
      this.locker.onMirror = (on) => { if (this.meHunter) this.meHunter.visible = on || !!this.dress; if (on) { this._vmVis = this.vm.visible; this.vm.visible = false; } else this.vm.visible = this._vmVis; };
    }
    this.fx.onTink = (k, p, v) => sfx(k === 'shell' ? 'shelltink' : 'tink', p, 0.5 * v);
    // colour grade
    const g = R.grade, base = this.gradeBase, mg = map.env.grade || {};
    for (const k of ['exposure', 'sat', 'contrast', 'outline', 'bloom', 'vignette', 'grain']) g[k] = mg[k] ?? base[k];
    if (map.env.exposure) g.exposure = map.env.exposure;
    g.shadowTint.fromArray(mg.shadowTint || base.shadowTint); g.hiTint.fromArray(mg.hiTint || base.hiTint);
    g.flash = 0; g.blind = 0; g.desat = 0;
    playMusic(map.env.music || 'jazzy');
    this.lightT = 5 + Math.random() * 6;
    this.firstFrame = true;
  }

  // ------------------------------------------------------------------ snapshots
  _onSnap(s) {
    if (!this.clockInit || Math.abs(this.clock - s.tm) > 1) { this.clock = s.tm; this.clockInit = true; } else this.clock += (s.tm - this.clock) * 0.08;
    const prevPhase = this.phase;
    this.phase = s.ph; this.tl = s.tl;
    const seen = new Set();
    for (const r of s.p) {
      const [id, x, y, z, yaw, pitch, fl, v7, hp, team] = r;
      seen.add(id);
      let e = this.ents.get(id);
      if (!e) { e = { id, buf: [], obj: null, vkey: null, team, alive: false, dis: null, wi: 1, hp, x, y, z, yaw, pitch: 0, fl: 0, spd: 0, stepAcc: 0, wob: 0, lx: x, lz: z, kick: 0 }; this.ents.set(id, e); }
      const wasAlive = e.alive;
      e.team = team; e.alive = !!(fl & F.ALIVE); e.fl = fl; e.hp = hp;
      if (team === TEAM.PROP) e.dis = v7 || null; else e.wi = v7 || 1;
      if (e.alive && (!wasAlive || e.buf.length === 0)) e.buf.length = 0;
      if (e.alive) { e.buf.push({ t: s.tm, x, y, z, yaw, pitch }); if (e.buf.length > 24) e.buf.shift(); }
      if (id === this.myId) this._syncMe(e, s.me);
    }
    for (const [id, e] of this.ents) if (!seen.has(id)) { if (e.obj) e.obj.removeFromParent(); this.ents.delete(id); }
    if (s.pr) for (const [id, x, y, z, yaw] of s.pr) this._applyPropPos(id, x, y, z, yaw);
    if (s.e) for (const ev of s.e) { try { this._onEvent(ev); } catch (err) { console.error('event', ev.k, err); } }
    if (prevPhase !== this.phase) this._onPhase(prevPhase, this.phase);
  }
  _syncMe(e, me) {
    const M = this.me;
    const wasAlive = M.alive, wasTeam = M.team, wasDis = M.dis;
    M.team = e.team; M.alive = e.alive; M.fl = e.fl; M.dis = e.team === TEAM.PROP ? e.dis : null;
    if (me) { M.hp = me.hp; M.mx = me.mx; M.n = me.n; M.dc = me.dc; M.tc = me.tc; M.a = me.a; }
    if (M.team === TEAM.HUNTER) { const w = WIDX[e.wi] || 'smg'; if (this.now - this.weaponSwitchT > 0.6 || this.weaponSwitchT === undefined) this.weapon = w; }
    if (M.alive && (M.team !== wasTeam || !wasAlive || M.dis !== wasDis)) this._setHull();
    if (wasAlive && !M.alive) { this.deathT = this.now; this.deathPos = { x: this.body.x, y: this.body.y, z: this.body.z }; }
    if (M.team !== wasTeam) this.lock = false;
    const tm = M.team === TEAM.HUNTER ? 'hunter' : 'prop'; if (this.touchMode !== tm) { this.touchMode = tm; this.input.setTouchMode(tm); }
  }
  _setHull() {
    const b = this.body, M = this.me;
    if (M.team === TEAM.HUNTER) { b.hw = PHYS.hunterHalf; b.h = PHYS.hunterHeight; return; }
    if (!M.dis) return;
    const info = getPropInfo(M.dis), hull = propHull(info.size);
    b.hw = hull.half; b.h = hull.h; this.meSize = info.size;
    if (this.world && !this.world.isFree(b.x, b.y + 0.02, b.z, b.hw, b.h)) {
      for (const [dx, dz] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]]) if (this.world.isFree(b.x + dx, b.y + 0.02, b.z + dz, b.hw, b.h)) { b.x += dx; b.z += dz; break; }
    }
  }
  _applyPropPos(id, x, y, z, yaw, force) {
    const wp = this.world && this.world.props[id]; if (!wp) return;
    if (!force && wp._mine && this.now - wp._mine < 0.6) return;
    this.world.moveProp(wp, x, y, z, yaw);
    this.wv.setProp(id, x, y, z, yaw, 1);
  }
  nameOf(id) { const r = this.roster.get(id); return r ? r.n : (id === this.myId ? Profile.name : '???'); }
  teamCls(t) { return t === TEAM.HUNTER ? 'hunter' : t === TEAM.PROP ? 'prop' : 'spec'; }
  _entPos(id) { if (id === this.myId) return this.body; const e = this.ents.get(id); return e && e.obj ? e.obj.position : e; }

  // ------------------------------------------------------------------ events
  _onEvent(ev) {
    const H = this.hud, fx = this.fx;
    switch (ev.k) {
      case 'roster': this.roster = new Map(ev.list.map((p) => [p.id, p])); break;
      case 'join': if (!ev.bot && ev.id !== this.myId) H.killfeed(`<b>${esc(ev.n)}</b> joined`, 'sys'); break;
      case 'leave': if (!this.roster.get(ev.id)?.bot) H.killfeed(`<b>${esc(ev.n)}</b> left`, 'sys'); break;
      case 'phase': this.round = ev.round; break;
      case 'dis': {
        const p = this._entPos(ev.id);
        if (p && fx) { fx.puff(p.x, p.y + 0.25, p.z, 4, '#f4efe4', { size: 0.28, life: 0.6, spread: 0.25 }); fx.sparks(p.x, p.y + 0.4, p.z, 8, '#9fffc8'); }
        if (ev.id === this.myId) {
          this.me.dis = ev.type; this.me.hp = ev.hp; this.me.mx = ev.max; this._setHull();
          if (this.phase !== 'load') this.tut.event('disguise');
          sfx('disguise'); if (this.phase !== 'load') H.toast(`🎭 <b>${esc(propName(ev.type))}</b>`, 'prop');
        } else if (p) sfx('disguise', p, 0.6);
        const e = this.ents.get(ev.id); if (e) e.dis = ev.type;
        break;
      }
      case 'taunt': {
        const T = TAUNTS[ev.ti] || TAUNTS[0];
        const mine = ev.id === this.myId;
        tauntSfx(ev.ti, mine ? null : { x: ev.x, y: ev.y, z: ev.z }, ev.f ? 1.1 : 1);
        if (fx) for (let i = 0; i < 4; i++) setTimeout(() => this.fx && this.fx.note(ev.x, ev.y + 0.2, ev.z), i * 260);
        if (mine) { H.toast(`♪ ${esc(T.name)}`, 'prop'); this.tut.event('taunt'); }
        break;
      }
      case 'decoy': this._addDecoy(ev); if (ev.owner === this.myId) { H.toast('✦ Decoy', 'prop'); sfx('decoy'); } break;
      case 'decoypop': {
        const d = this.decoys.get(ev.did); if (d) { d.removeFromParent(); this.decoys.delete(ev.did); }
        if (fx) { fx.confetti(ev.x, ev.y + 0.4, ev.z, 30); fx.puff(ev.x, ev.y + 0.3, ev.z, 8, '#ffffff'); }
        sfx('pop', ev, 1);
        if (ev.by === this.myId) { H.center('DECOY!', '-6', 'bad', 1.4); sfx('penalty'); }
        break;
      }
      case 'shot': this._onShot(ev); break;
      case 'emo': { if (ev.id !== this.myId) { const e = this.ents.get(ev.id); if (e && e.model) { e.model.emote(ev.e); if (ev.e === 0) sfx('whoosh', e.obj.position, 0.6); } } break; }
      case 'wob': this.wobbles.set(ev.id, 0); break;
      case 'hit': {
        const e = this.ents.get(ev.id); if (e) e.wob = 1;
        if (ev.id === this.myId) { H.damageFlash(ev.d / 40); sfx('hurt'); if (fx) fx.shake += 0.25; }
        if (ev.by === this.myId) {
          sfx('hitmark'); H.hitmarker(false);
          const p = this._entPos(ev.id); if (p) this._dmgNum(p.x, p.y + 0.6, ev.d, 'hit');
        }
        break;
      }
      case 'kill': this._onKill(ev); break;
      case 'nade': this._addNade(ev); break;
      case 'boom': this._onBoom(ev); break;
      case 'lastprop': {
        if (ev.id === this.myId) { H.center('LAST ONE!', '+' + SCORE.lastProp, 'prop', 2.4); sfx('sting'); }
        else { H.center('ONE LEFT!', '', this.me.team === TEAM.HUNTER ? 'hunter' : 'prop', 2.2); sfx('sting'); }
        break;
      }
      case 'end': this._onEnd(ev); break;
      case 'vote': this._onVote(ev); break;
    }
  }
  _addDecoy(d) {
    if (!this.wv || this.decoys.has(d.did)) return;
    const o = this._propObject(d.type); o.position.set(d.x, d.y, d.z); o.rotation.y = d.yaw; this.wv.scene.add(o); this.decoys.set(d.did, o);
    if (this.fx) this.fx.puff(d.x, d.y + 0.25, d.z, 4, '#f4efe4', { size: 0.28, life: 0.6 });
  }
  // hiding and a hunter is close: heartbeat + pulsing edges, faster the closer they get
  _updateDanger(dt) {
    const M = this.me, b = this.body; let k = 0;
    if (!this.attract && this.net && M.alive && M.team === TEAM.PROP && this.phase === 'hunt') {
      let n = 1e9;
      for (const e of this.ents.values()) if (e.alive && e.team === TEAM.HUNTER && e.obj) n = Math.min(n, Math.hypot(e.obj.position.x - b.x, e.obj.position.z - b.z));
      if (n < 6.5) k = Math.min(1, (6.5 - n) / 5);
    }
    if (k <= 0) { this.beatT = 0; return; }
    this.beatT = (this.beatT || 0) - dt;
    if (this.beatT <= 0) { this.beatT = 1.0 - k * 0.55; sfx('heart', null, 0.35 + k * 0.65); this.hud.beat(k); }
  }
  // a shot that just missed me while hiding
  _nearMiss(ev) {
    const M = this.me, b = this.body;
    if (!M.alive || M.team !== TEAM.PROP || this.phase !== 'hunt' || !ev.h) return;
    const cx = b.x, cy = b.y + 0.5, cz = b.z, o = ev.o;
    for (const h of ev.h) {
      const dx = h[0] - o[0], dy = h[1] - o[1], dz = h[2] - o[2], l2 = dx * dx + dy * dy + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((cx - o[0]) * dx + (cy - o[1]) * dy + (cz - o[2]) * dz) / l2));
      const d = Math.hypot(o[0] + dx * t - cx, o[1] + dy * t - cy, o[2] + dz * t - cz);
      if (d < 1.5) { sfx('whiz', { x: o[0] + dx * t, y: o[1] + dy * t, z: o[2] + dz * t }, 1); if (this.fx) this.fx.shake += 0.15; this.hud.beat(0.6); return; }
    }
  }
  _onShot(ev) {
    if (!this.fx) return;
    const mine = ev.id === this.myId;
    if (!mine && ev.w !== 'wrench') this._nearMiss(ev);
    const e = this.ents.get(ev.id);
    const w = ev.w;
    if (!mine) {
      const src = e && e.obj ? e.obj.position : { x: ev.o[0], y: ev.o[1] - 1.6, z: ev.o[2] };
      const sp = { x: src.x, y: src.y + 1.4, z: src.z };
      sfx(w === 'wrench' ? 'swing' : w, sp);
      if (w === 'shotgun') setTimeout(() => sfx('pump', sp, 0.7), 380);
      if (w === 'revolver') sfx('hammer', sp, 0.5);
      if (e && e.model) e.model.fire(w);
      if (e) e.kick = 1;
      // muzzle in world space, straight from the third-person gun
      let mx = ev.o[0], my = ev.o[1] - 0.25, mz = ev.o[2];
      const gm = META[w];
      if (e && e.model && e.model.gun && gm && gm.muzzle) {
        e.model.updateMatrixWorld(true);
        _v.set(...gm.muzzle).applyMatrix4(e.model.gun.matrixWorld); mx = _v.x; my = _v.y; mz = _v.z;
        if (gm.eject && w !== 'revolver') {
          _v.set(...gm.eject).applyMatrix4(e.model.gun.matrixWorld); _v2.set(1, 0.6, 0.2).transformDirection(e.model.gun.matrixWorld);
          const k = w === 'shotgun' ? 'shell' : 'brass', ex = _v.x, ey = _v.y, ez = _v.z, vx = _v2.x * 2.2, vy = _v2.y * 2 + 1, vz = _v2.z * 2.2;
          setTimeout(() => this.fx && this.fx.casing(k, ex, ey, ez, vx, vy, vz, src.y), w === 'shotgun' ? 380 : 0);
        }
      }
      if (w !== 'wrench') this.fx.flash(mx, my, mz, 0.5);
      for (const h of ev.h) {
        if (w !== 'wrench') this.fx.tracer(new THREE.Vector3(mx, my, mz), new THREE.Vector3(h[0], h[1], h[2]));
        this._impact(h[0], h[1], h[2], h[3], -(h[0] - ev.o[0]), -(h[1] - ev.o[1]), -(h[2] - ev.o[2]), w, false);
        if (this.locker) { const dx = h[0] - ev.o[0], dy = h[1] - ev.o[1], dz = h[2] - ev.o[2], l = Math.hypot(dx, dy, dz) || 1; this._rangeHit([...ev.o], [dx / l, dy / l, dz / l], l + 0.3, false); }
      }
    }
  }
  // shooting range in the ready room: knock down targets (local visuals for everyone, score for the shooter)
  _rangeHit(o, d, tMax, mine) {
    const L = this.locker; if (!L) return false;
    const h = L.hitTest(o, d, tMax); if (!h) return false;
    const r = L.knock(h);
    const x = o[0] + d[0] * h.t, y = o[1] + d[1] * h.t, z = o[2] + d[2] * h.t;
    if (this.fx) { this.fx.sparks(x, y, z, 6, h.i === -1 ? '#ffe040' : '#ffffff', -d[0], -d[1], -d[2]); if (h.i === -1) this.fx.debris(x, y, z, 8, ['#ffd23f', '#ff8c42'], { speed: 2, up: 2, size: 0.03, life: 0.7 }); }
    if (!mine) { sfx(h.i === -1 ? 'quack' : 'ding', { x, y, z }, 0.6); L.score -= r.pts; return true; }
    sfx(h.i === -1 ? 'quack' : r.bull ? 'bullseye' : 'ding', { x, y, z }, 0.9); this.hud.hitmarker(r.bull);
    this._dmgNum(x, y + 0.2, z, h.i === -1 ? 'DUCK! +3' : r.bull ? 'BULLSEYE +2' : '+1', r.bull ? 'hit big' : 'hit');
    if (L.score > this.rangeBest) this.rangeBest = L.score;
    this.tut.event('range');
    return true;
  }
  _impact(x, y, z, kind, nx, ny, nz, w, mine, exact) {
    const fx = this.fx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (kind === 0) {
      fx.sparks(x, y, z, w === 'wrench' ? 8 : 4, '#ffd27a', nx, ny, nz);
      fx.puff(x, y, z, 2, '#cfc8bb', { size: 0.18, speed: 0.4, life: 0.5, rise: 0.3 });
      if (exact && w !== 'wrench') fx.decal(x, y, z, nx, ny, nz);
      if (w === 'wrench') sfx('clank', { x, y, z }, mine ? 1 : 0.7); else if (Math.random() < 0.18) sfx('ricochet', { x, y, z }, 0.6);
    } else if (kind === 1) {
      fx.debris(x, y, z, 4, ['#a07850', '#c9b28a', '#6b5a48'], { speed: 1.6, up: 2, size: 0.035, life: 0.6 });
      fx.puff(x, y, z, 2, '#e8e0d0', { size: 0.2, life: 0.4 });
      sfx(w === 'wrench' ? 'thunk' : 'plink', { x, y, z }, 0.8);
    } else if (kind === 2) {
      fx.debris(x, y, z, 7, ['#ff6b6b', '#ffd23f', '#ffffff', '#4d96ff'], { speed: 2.4, up: 2.5, size: 0.045, life: 0.8 });
      fx.puff(x, y, z, 3, '#ffffff', { size: 0.25, life: 0.4 });
      sfx('thunk', { x, y, z }, 0.9);
    } else if (kind === 3) {
      fx.confetti(x, y, z, 12);
    }
  }
  _onKill(ev) {
    const H = this.hud, fx = this.fx;
    const e = this.ents.get(ev.id); if (e) { e.alive = false; if (e.obj) e.obj.visible = false; }
    const victim = this.roster.get(ev.id), killer = this.roster.get(ev.by);
    const vTeam = victim ? victim.team : (e ? e.team : TEAM.PROP);
    if (fx) {
      if (vTeam === TEAM.PROP) {
        fx.confetti(ev.x, ev.y + 0.5, ev.z, 46); fx.puff(ev.x, ev.y + 0.3, ev.z, 6, '#ffffff', { size: 0.42, speed: 2, life: 0.7 });
        fx.debris(ev.x, ev.y + 0.3, ev.z, 14, ['#c9a26b', '#8a6a4a', '#e0d6c0', '#6b8e5a'], { speed: 4, up: 4, size: 0.07, life: 1.4 });
        fx.flash(ev.x, ev.y + 0.6, ev.z, 1.5, '#fff2c0');
        sfx('poof', ev, 1);
      } else {
        fx.puff(ev.x, ev.y + 0.8, ev.z, 12, '#d8d0c8', { size: 0.7, speed: 1.5 });
        fx.debris(ev.x, ev.y + 0.9, ev.z, 12, ['#3a6ea5', '#f4d35e', '#2b2b2b'], { speed: 3, up: 3, size: 0.06, life: 1.2 });
        sfx('poof', ev, 0.9);
      }
    }
    // kill feed
    const vn = `<b class="${this.teamCls(vTeam)}">${esc(victim ? victim.n : '???')}</b>${ev.type ? ` <small>(${esc(propName(ev.type))})</small>` : ''}`;
    if (ev.how === 'curiosity') H.killfeed(`${vn} died of curiosity`, 'sys');
    else if (killer) H.killfeed(`<b class="${this.teamCls(killer.team)}">${esc(killer.n)}</b> ${HOW[ev.how] || '→'} ${vn}`, ev.by === this.myId || ev.id === this.myId ? 'me' : '');
    else H.killfeed(`${vn} was eliminated`, 'sys');
    if (ev.fb && killer) { H.toast(`<b>FIRST BLOOD</b> · ${esc(killer.n)}`, 'hunter'); }
    if (ev.by === this.myId && ev.id !== this.myId) {
      H.hitmarker(true); sfx('kill');
      this.roundKills++; Profile.stats.kills++;
      const t = this.now; this.killTimes = this.killTimes.filter((k) => t - k < 5); this.killTimes.push(t);
      const n = this.killTimes.length;
      const label = n >= 4 ? 'RAMPAGE!' : n === 3 ? 'TRIPLE FIND!' : n === 2 ? 'DOUBLE FIND!' : 'PROP FOUND!';
      H.center(label, `+${SCORE.kill}`, 'hunter', 1.6);
      this.tut.event('kill');
      if (n >= 2) sfx('sting');
      this.spinQ = this.now + 0.45;   // victory twirl
    }
    if (ev.id === this.myId) {
      if (ev.how === 'curiosity') H.center('TOO MANY MISSES', '', 'bad', 2.6);
      else H.center('FOUND!', killer ? `${esc(killer.n)}` : '', 'bad', 2.6);
      sfx('lose', null, 0.5);
    }
  }
  _onPenalty(a) {
    const H = this.hud;
    if (this.now - this.penT > 0.22) { sfx('penalty', null, 0.6); this.penT = this.now; }
    this.tut.event('penalty');
    H.dmgNumber(innerWidth / 2 + 18 + Math.random() * 20, innerHeight / 2 + 26, '-' + Math.round(a * 10) / 10, 'pen');
    H.damageFlash(0.15);
  }
  _onBoom(ev) {
    let best = -1, bd = 1e9; this.nades.forEach((n, i) => { const d = Math.hypot(n.x - ev.x, n.y - ev.y, n.z - ev.z); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) { this.nades[best].obj.removeFromParent(); this.nades.splice(best, 1); }
    if (this.fx) { this.fx.explosion(ev.x, ev.y, ev.z); const cd = this.camera.position.distanceTo(_v.set(ev.x, ev.y, ev.z)); this.fx.shake += Math.max(0, 1.2 - cd / 14); }
    sfx('boom', ev, 1);
  }
  _addNade(ev) {
    if (!this.wv) return;
    const obj = grenadeMesh(); obj.scale.setScalar(1.6); this.wv.scene.add(obj);
    this.nades.push({ obj, x: ev.o[0], y: ev.o[1], z: ev.o[2], vx: ev.v[0], vy: ev.v[1], vz: ev.v[2], t: ev.f, spin: 0 });
    if (ev.id !== this.myId) sfx('throw', { x: ev.o[0], y: ev.o[1], z: ev.o[2] });
  }
  _updateNades(dt) {
    for (const n of this.nades) {
      n.t -= dt; const sub = 3, sdt = dt / sub;
      for (let s = 0; s < sub; s++) {
        n.vy -= 18 * sdt;
        const sp = Math.hypot(n.vx, n.vy, n.vz), len = sp * sdt;
        if (len > 1e-5) {
          const dx = n.vx / sp, dy = n.vy / sp, dz = n.vz / sp;
          const h = this.world.raycast(n.x, n.y, n.z, dx, dy, dz, len + 0.08, {});
          if (h) {
            const k = Math.max(0, h.t - 0.08); n.x += dx * k; n.y += dy * k; n.z += dz * k;
            const nx = h.nx || 0, ny = h.ny || 0, nz = h.nz || 0, dot = n.vx * nx + n.vy * ny + n.vz * nz;
            if (sp > 2.5) sfx('bounce', n, Math.min(1, sp / 10));
            n.vx = (n.vx - 2 * dot * nx) * 0.45; n.vy = (n.vy - 2 * dot * ny) * 0.4; n.vz = (n.vz - 2 * dot * nz) * 0.45;
          } else { n.x += n.vx * sdt; n.y += n.vy * sdt; n.z += n.vz * sdt; }
        }
      }
      n.spin += dt * Math.hypot(n.vx, n.vz) * 3;
      n.obj.position.set(n.x, n.y, n.z); n.obj.rotation.set(n.spin, n.spin * 0.6, 0);
      if (Math.random() < dt * 30 && this.fx) this.fx.sparks(n.x, n.y + 0.06, n.z, 1, '#ff5040');
      if (n.t < -0.6) { n.obj.removeFromParent(); n.dead = true; }
    }
    this.nades = this.nades.filter((n) => !n.dead);
  }
  _dmgNum(x, y, z, n, cls) {
    _proj.set(x, y, z).project(this.camera);
    if (_proj.z > 1) return;
    this.hud.dmgNumber((_proj.x * 0.5 + 0.5) * innerWidth + (Math.random() - 0.5) * 30, (-_proj.y * 0.5 + 0.5) * innerHeight, n, cls);
  }

  // ------------------------------------------------------------------ phases / round flow
  _onPhase(prev, ph) {
    const H = this.hud, M = this.me;
    if (prev === 'end') H.roundEnd(null);
    if (prev === 'vote') { H.vote(null); this.voteOpts = null; this.myVote = null; }
    if (ph === 'load') {
      this.roundKills = 0;
      for (const d of this.decoys.values()) d.removeFromParent(); this.decoys.clear();
      if (this.fx) this.fx.clearDecals();
      const hunter = M.team === TEAM.HUNTER;
      H.center(hunter ? '🔫 HUNTER' : M.team === TEAM.PROP ? '📦 PROP' : '👁', '', hunter ? 'hunter' : 'prop', 2.6);
      sfx('sting');
      Profile.stats.rounds++;
    }
    if (ph === 'hide') {
      H.hideHelp(); // a card from the previous round (other team) must not linger
      if (M.team === TEAM.PROP) H.center('HIDE!', '', 'prop', 1.8);
    }
    if (ph === 'hunt') {
      this.huntStart = this.now; this.nextSurviveToast = this.now + SCORE.aliveTickEvery;
      if (M.team === TEAM.HUNTER) H.center('GO GO GO!', '', 'hunter', 1.8); else H.center('THEY\'RE COMING', '', 'prop', 1.8);
      sfx('siren', null, 0.8);
    }
    if (ph === 'vote') this._maybeMidgameAd();
  }
  _onEnd(ev) {
    const mine = ev.res.find((r) => r.id === this.myId);
    const myTeam = mine ? mine.team : TEAM.SPEC;
    const played = mine && myTeam !== TEAM.SPEC;
    const won = played && myTeam === ev.win;
    const score = mine ? mine.s : 0;
    const xp = played ? 25 + Math.round(score * 0.6) + (won ? 40 : 0) : 0;
    if (won) Profile.stats.wins++;
    if (played && myTeam === TEAM.PROP && mine.alive) Profile.stats.survived++;
    const lvl0 = Profile.level;
    this.hud.clearCenter(); this.hud.prompt(null);
    const r = addXP(xp);
    const mvp = ev.mvp ? this.nameOf(ev.mvp) : null;
    this.hud.roundEnd({
      win: ev.win, myTeam, mvp, score, xp, coins: r.coins, level: Profile.level, xpPct: Profile.xp / xpForLevel(Profile.level), levels: r.levels, last: ev.last,
      canDouble: sdk.ready && xp > 0, onDouble: (cb) => this._doubleXP(xp, cb),
    });
    if (played) sfx(won ? 'win' : 'lose');
    if (r.levels) { setTimeout(() => { sfx('levelup'); this.hud.toast(`<b>LEVEL UP!</b> Level ${Profile.level} · +100 coins`, 'gold'); }, 900); }
    if (Profile.level > lvl0) sdk.happytime(); // the site celebrates level-ups only (kept special)
    // reveal where surviving props were hiding
    if (this.fx) for (const e of this.ents.values()) if (e.alive && e.team === TEAM.PROP && e.obj) this.fx.sparks(e.obj.position.x, e.obj.position.y + 0.5, e.obj.position.z, 10, '#ffd23f');
  }
  _doubleXP(xp, cb) {
    sdk.ad('rewarded', { onStart: () => setMuted(true), onEnd: () => setMuted(false) }).then((ok) => {
      if (ok) { const r = addXP(xp); this.hud.toast(`<b>+${xp} XP</b> bonus!`, 'gold'); if (r.levels) sfx('levelup'); }
      cb(ok);
    });
  }
  _maybeMidgameAd() {
    const t = performance.now() / 1000;
    if (!sdk.ready || t - this.lastAdT < 180) return;
    this.lastAdT = t;
    sdk.ad('midgame', { onStart: () => { setMuted(true); sdk.gameplayStop(); }, onEnd: () => { setMuted(false); if (!this.menuOpen()) sdk.gameplayStart(); } });
  }
  _onVote(ev) {
    this.voteOpts = ev.opts; this.voteCounts = ev.c;
    const names = {}; for (const m of ev.opts) names[m] = (mapInfo(m) || {}).name || m;
    this.hud.vote(ev.opts, ev.c, this.myVote, names, (m) => this.vote(m));
  }
  vote(m) {
    if (!this.voteOpts || !this.voteOpts.includes(m) || !this.net) return;
    this.myVote = m; this.net.send({ t: 'vote', map: m }); sfx('uiok');
    const names = {}; for (const o of this.voteOpts) names[o] = (mapInfo(o) || {}).name || o;
    this.hud.vote(this.voteOpts, this.voteCounts, m, names, (x) => this.vote(x));
  }

  // ------------------------------------------------------------------ visuals helpers
  _propObject(type) {
    const m = getModel(type), mats = getMaterials();
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); g.userData.inner = inner;
    if (m.geo) { const a = new THREE.Mesh(m.geo, mats.uber); a.castShadow = true; a.receiveShadow = true; inner.add(a); }
    if (m.glass) { const b = new THREE.Mesh(m.glass, mats.glass); b.renderOrder = 2; inner.add(b); }
    g.userData.size = m.size;
    return g;
  }
  _entVisual(e) {
    let key = null;
    if (e.alive && e.id !== this.myId && e.team !== TEAM.SPEC) {
      if (e.team === TEAM.HUNTER) { const c = (this.roster.get(e.id) || {}).cos || {}; key = 'h' + (c.skin || 0) + '_' + (c.hat || 0) + '_' + (c.gun || 0); }
      else if (e.dis) key = 'p' + e.dis;
    }
    if (key === e.vkey) return;
    if (e.obj) e.obj.removeFromParent();
    e.obj = null; e.model = null; e.vkey = key;
    if (!key) return;
    if (key[0] === 'h') { const c = (this.roster.get(e.id) || {}).cos || {}; const m = new HunterModel(c.skin || 0, c.hat || 0, c.gun || 0); e.obj = m; e.model = m; m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
    else e.obj = this._propObject(e.dis);
    const last = e.buf[e.buf.length - 1]; if (last) e.obj.position.set(last.x, last.y, last.z);
    this.wv.scene.add(e.obj);
  }
  _interp(e, rt) {
    const b = e.buf; if (!b.length) return null;
    let j = 0; while (j < b.length && b[j].t < rt) j++;
    if (j === 0) return b[0];
    if (j >= b.length) return b[b.length - 1];
    const a = b[j - 1], c = b[j], k = clamp((rt - a.t) / Math.max(1e-4, c.t - a.t), 0, 1);
    if (Math.hypot(c.x - a.x, c.z - a.z) > 4) return c;
    return { x: a.x + (c.x - a.x) * k, y: a.y + (c.y - a.y) * k, z: a.z + (c.z - a.z) * k, yaw: angLerp(a.yaw, c.yaw, k), pitch: a.pitch + (c.pitch - a.pitch) * k };
  }
  _updateEnts(dt) {
    const rt = this.clock - 0.11;
    for (const e of this.ents.values()) {
      this._entVisual(e);
      if (!e.obj) continue;
      const s = this._interp(e, rt); if (!s) continue;
      const o = e.obj;
      const dx = s.x - o.position.x, dz = s.z - o.position.z;
      const dist = Math.hypot(dx, dz);
      e.spd += ((dt > 0 ? Math.min(12, dist / dt) : 0) - e.spd) * Math.min(1, dt * 10);
      o.position.set(s.x, s.y, s.z);
      const onGround = !!(e.fl & F.GROUND);
      if (e.team === TEAM.HUNTER) {
        o.rotation.y = s.yaw;
        e.model.setWeapon(WIDX[e.wi] || 'smg');
        e.model.update(dt, e.spd, onGround, s.pitch, !!(e.fl & F.RELOAD));
        if (onGround && dist < 1) { e.stepAcc += dist; if (e.stepAcc > 1.9) { e.stepAcc = 0; sfx('step', o.position, 0.55); } }
      } else {
        o.rotation.y = s.yaw;
        const inner = o.userData.inner;
        e.wob = Math.max(0, e.wob - dt * 3);
        const mv = Math.min(1, e.spd / 4);
        e.hop = (e.hop || 0) + dt * 13 * mv;
        const sq = Math.sin(e.hop) * 0.05 * mv + Math.sin(this.now * 40) * 0.09 * e.wob;
        inner.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
        inner.position.y = onGround ? Math.abs(Math.sin(e.hop)) * 0.05 * mv : 0;
        if (this.phase === 'hunt' && onGround && dist < 1) { e.stepAcc += dist; if (e.stepAcc > 1.5) { e.stepAcc = 0; sfx('propstep', o.position, 0.45); } }
      }
    }
    // map props wobbling from stray bullets
    for (const [id, t] of this.wobbles) {
      const nt = t + dt; const wp = this.world.props[id];
      if (!wp || nt > 0.35) { if (wp) this.wv.setProp(id, wp.x, wp.y, wp.z, wp.yaw, 1); this.wobbles.delete(id); continue; }
      this.wobbles.set(id, nt);
      this.wv.setProp(id, wp.x, wp.y, wp.z, wp.yaw + Math.sin(nt * 50) * 0.06 * (1 - nt / 0.35), 1 + Math.sin(nt * 40) * 0.035 * (1 - nt / 0.35));
    }
  }
  _updateMeVisual(dt) {
    const M = this.me;
    const key = M.alive && M.team === TEAM.PROP && M.dis ? 'p' + M.dis : null;
    if (key !== this.meKey) {
      if (this.meObj) this.meObj.removeFromParent();
      this.meObj = key ? this._propObject(M.dis) : null; this.meKey = key;
      if (this.meObj) this.wv.scene.add(this.meObj);
    }
    if (this.meObj) {
      const b = this.body;
      this.meObj.position.set(b.x, b.y, b.z); this.meObj.rotation.y = this.propYaw;
      const sp = Math.hypot(b.vx, b.vz), mv = Math.min(1, sp / 4);
      this.meHop = (this.meHop || 0) + dt * 13 * mv;
      const sq = Math.sin(this.meHop) * 0.05 * mv;
      const inner = this.meObj.userData.inner; inner.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
      inner.position.y = b.onGround ? Math.abs(Math.sin(this.meHop)) * 0.05 * mv : 0;
    }
  }

  // ------------------------------------------------------------------ local player
  _frozen() {
    const M = this.me;
    return this.phase === 'load' || (this.phase === 'hide' && M.team === TEAM.HUNTER && !this._inLocker()) || !!this.dress;
  }
  _inLocker() { return !!(this.me.fl & F.LOCKER) && !!this.locker; }
  _updateLocal(dt, ctl) {
    const M = this.me, inp = this.input, S = Profile.settings;
    const look = inp.look();
    const lk = ctl ? look : { x: 0, y: 0 };
    const sens = 0.0022 * S.sens * (this.ads > 0.5 ? 0.6 : 1);
    this.yaw -= lk.x * sens; this.pitch -= lk.y * sens * (S.invertY ? -1 : 1);
    const fp = M.alive && M.team === TEAM.HUNTER;
    this.pitch = clamp(this.pitch, fp ? -1.5 : -1.35, fp ? 1.5 : 1.1);
    this.lookD = lk;
    if (ctl && inp.wheel && !fp) this.zoom = clamp(this.zoom + inp.wheel * 0.12, 0.45, 1.9);
    // menu-independent keys
    if (ctl && this.phase === 'vote' && this.voteOpts) for (let i = 0; i < 3; i++) if (inp.hit('Digit' + (i + 1))) this.vote(this.voteOpts[i]);
    if (ctl && this.phase === 'lobby' && inp.hit('Enter') && this.net && this.net.offline) this.net.send({ t: 'start' });
    if (!M.alive || M.team === TEAM.SPEC) { this._updateSpectate(dt, ctl); return; }
    const b = this.body;
    const frozen = this._frozen();
    let f = 0, r = 0, jump = false;
    if (ctl && !frozen) { const a = inp.axes(); f = a.f; r = a.r; jump = inp.down('Space'); }
    const [fx, fz] = wishFromInput(this.yaw, f, r);
    if (!frozen) {
      const wasGround = b.onGround, vy0 = b.vy;
      b.onPushProp = this._onPushProp; b.stepUp = 0;
      const speed = (M.team === TEAM.HUNTER ? PHYS.hunterSpeed : PHYS.propSpeed) * (this.ads > 0.5 ? 0.6 : 1);
      stepCharacter(this.world, b, { fx, fz, jump, speed, grav: this.grav }, dt, PUSH_OPTS);
      if (b.jumped) { b.jumped = false; sfx('jump', null, 0.45); }
      if (!wasGround && b.onGround && vy0 < -6.5) { sfx('land', null, Math.min(1, -vy0 / 12)); if (M.team === TEAM.HUNTER) this.landKick = Math.min(1, -vy0 / 14); }
      const hs = Math.hypot(b.vx, b.vz);
      if (b.onGround && hs > 1) { this.stepAcc += hs * dt; if (this.stepAcc > (M.team === TEAM.HUNTER ? 2.1 : 1.6)) { this.stepAcc = 0; sfx(M.team === TEAM.HUNTER ? 'step' : 'propstep', null, 0.35); } }
      if (b.fellOut) { b.fellOut = false; }
    } else { b.vx = b.vy = b.vz = 0; }
    if (M.team === TEAM.PROP && !this.lock) this.propYaw = this.yaw;
    if (M.team === TEAM.HUNTER) this._hunterActions(dt, ctl); else this._propActions(dt, ctl);
  }
  _pushProp(box, axis, v) {
    if (!v || box.fixed) return;
    const info = getPropInfo(box.type); if (!info.push) return;
    if (this.now - (box._pt || 0) < 0.016) return; box._pt = this.now;
    const d = clamp(Math.abs(v) * 0.022 / Math.max(0.6, Math.sqrt(info.mass) * 0.45), 0.006, 0.09) * Math.sign(v);
    const nx = box.x + (axis === 0 ? d : 0), nz = box.z + (axis === 2 ? d : 0);
    const w = this.world;
    if (!w.isFree(nx, box.y + 0.02, nz, Math.min(box.hw, box.hd) * 0.85, box.h * 0.85, { ignoreProp: box })) return;
    let ny = box.y;
    const gh = w.groundHeight(nx, box.y + 0.05, nz, 0.05, { ignoreProp: box });
    if (gh > -1e9 && gh < box.y - 0.02) ny = Math.max(gh, w.minY);
    const yaw = box.yaw + (Math.random() - 0.5) * 0.05;
    w.moveProp(box, nx, ny, nz, yaw); this.wv.setProp(box.id, nx, ny, nz, yaw, 1);
    box._mine = this.now; this.pushed.add(box);
    if (ny < box.y - 0.3) sfx('thunk', box, 0.5);
  }
  _hunterActions(dt, ctl) {
    const inp = this.input, M = this.me, W = WEAPONS[this.weapon], FE = FEEL[this.weapon];
    const practice = this.phase === 'hide' && this._inLocker();
    const live = this.phase === 'hunt' || practice;
    this.ads += ((ctl && inp.m2 && this.weapon !== 'wrench' && live && !this.dress && !this.vm.busy ? 1 : 0) - this.ads) * Math.min(1, dt * 12);
    // bloom recovers while you're not shooting
    if (this.now - this.lastShotT > 0.12) this.bloom = Math.max(1, this.bloom - dt * FE.recover);
    if (this.dress) { this._dressActions(dt, ctl); return; }
    if (!ctl || this.phase === 'vote' || this.phase === 'end') return;
    const ready = (this.phase === 'hide' || this.phase === 'load') && this._inLocker();
    let sw = null;
    WORDER.forEach((w, i) => { if (inp.hit('Digit' + (i + 1))) sw = w; });
    if (inp.hit('KeyQ')) sw = this.input.isTouch ? WORDER[(WORDER.indexOf(this.weapon) + 1) % WORDER.length] : this.lastWeapon; // touch ⇄ cycles all guns
    if (inp.wheel) sw = WORDER[(WORDER.indexOf(this.weapon) + (inp.wheel > 0 ? 1 : WORDER.length - 1)) % WORDER.length];
    if (sw && sw !== this.weapon) {
      this.lastWeapon = this.weapon; this.weapon = sw; this.weaponSwitchT = this.now; this.net.send({ t: 'weapon', w: sw });
      this.fireReady = Math.max(this.fireReady, this.now + 0.35); this.ammoPred = null; this.burst = 0; this.spinQ = -1;
    }
    // the ready room: walk up to a rack (or press C anywhere) to try on gear
    if (ready) {
      const st = this.locker.stationAt(this.body.x, this.body.z);
      this.hud.prompt(st && !this.tut.showing ? `${this.input.isTouch ? '👕' : '<kbd>E</kbd> 👕'}` : null);
      if ((st && inp.hit('KeyE')) || inp.hit('KeyC')) { this._openDress(st ? st.k : 'skin'); return; }
    }
    if (!live) return;
    // flourishes: F spins the gun, V inspects it (others see it too)
    if (inp.hit('KeyF')) this._emote(0);
    if (inp.hit('KeyV')) this._emote(1);
    const ammo = this._ammo();
    if (inp.hit('KeyR') && W.mag && ammo < W.mag && !this._reloading()) { this.net.send({ t: 'reload' }); this.reloadPred = this.now + 0.3; this.vm.reload(); }
    if (inp.hit('KeyG') && M.n > 0 && !practice) this._throwNade();
    // several shots per frame are allowed so the fire rate holds up even at low frame rates
    for (let k = 0; k < 3 && inp.m0 && this.now >= this.fireReady && this.me.alive; k++) { this._fire(); if (WEAPONS[this.weapon].id !== 'smg') break; }
    // show-off spin once a burst ends (or right after a find); shooting again cancels it instantly
    if (!inp.m0 && this.burst > 0 && this.now - this.lastShotT > (this.weapon === 'revolver' ? 0.32 : 0.5)) {
      if (this.burst >= FE.spinAfter && this.spinQ < 0) this.spinQ = this.now;
      this.burst = 0;
    }
    if (this.spinQ >= 0 && this.now >= this.spinQ && !inp.m0 && this.ads < 0.3) {
      if (!this._reloading() && this.now - this.lastShotT > 0.25) this._emote(0);
      this.spinQ = -1;
    }
  }
  _emote(e) {
    const ok = e === 0 ? this.vm.spin() : this.vm.inspect();
    if (!ok) return;
    if (this.meHunter) this.meHunter.emote(e);
    if (this.net) this.net.send({ t: 'emo', e });
  }
  _ammo() { if (this.ammoPred !== null && this.now - this.lastFireT < 0.35) return this.ammoPred; return this.me.a; }
  _reloading() { return !!(this.me.fl & F.RELOAD) || this.now < this.reloadPred; }
  _spreadK() {
    // one number for every spread modifier, sent to the room so both sides roll identical pellets
    const b = this.body, mv = Math.min(1, Math.hypot(b.vx, b.vz) / 5);
    return clamp(this.bloom * (1 + mv * 0.45) * (this.ads > 0.5 ? 0.55 : 1), 0.6, BLOOM_MAX);
  }
  _fire() {
    const W = WEAPONS[this.weapon], M = this.me, FE = FEEL[W.id];
    const ammo = this._ammo();
    if (W.mag) {
      if (ammo <= 0) {
        if (this.now - (this.emptyT || 0) > 0.4) { sfx('dryfire'); this.emptyT = this.now; if (!this._reloading()) { this.net.send({ t: 'reload' }); this.reloadPred = this.now + 0.3; this.vm.reload(); } }
        this.fireReady = this.now + 0.25; return;
      }
      if (this._reloading() && !W.shellReload) return;
    }
    if (this.vm.busy && this.vm.act && this.vm.act.k === 'draw' && this.vm.act.t < 0.2) return;
    this.fireReady = (this.now - this.fireReady < 0.1 ? this.fireReady : this.now) + W.rate;
    if (W.mag) { this.ammoPred = ammo - 1; this.lastFireT = this.now; }
    const cam = this.camera;
    const o = [cam.position.x, cam.position.y, cam.position.z];
    cam.getWorldDirection(_fwd);
    const d = [_fwd.x, _fwd.y, _fwd.z];
    const s = (Math.random() * 2147483647) | 0;
    const bk = this._spreadK();
    this.net.send({ t: 'fire', w: W.id, o, d, s, b: Math.round(bk * 1000) / 1000 });
    // local prediction of the exact same pellet spread the server will use
    const rng = mulberry32((s | 0) ^ (this.myId * 7919));
    this.vm.fire(); this.vm.updateMatrixWorld(true);
    if (this.meHunter) this.meHunter.fire(W.id);
    let muzzle = this.vm.muzzleWorld(_v2);
    // the gun is drawn tiny and close to the eye: trace from where its muzzle *appears* to be at full scale
    if (muzzle) muzzle = new THREE.Vector3().subVectors(muzzle, cam.position).divideScalar(VS).add(cam.position);
    const practice = this.phase === 'hide' && this._inLocker();
    for (let i = 0; i < W.pellets; i++) {
      const sp = W.spread * (i === 0 && W.pellets > 1 ? 0.35 : 1) * (this.body.onGround ? 1 : 1.6) * bk;
      const dir = spreadDir(d, sp, rng);
      const h = this._trace(o, dir, W.range);
      if (practice && this._rangeHit(o, dir, h.t, true)) continue;
      if (muzzle && W.id !== 'wrench') this.fx.tracer(muzzle.clone(), new THREE.Vector3(h.x, h.y, h.z));
      if (h.kind) this._impact(h.x, h.y, h.z, h.kind === 's' ? 0 : h.kind === 'p' ? 1 : h.kind === 'pl' ? 2 : 3, h.nx, h.ny, h.nz, W.id, true, true);
    }
    if (W.id === 'wrench') sfx('swing');
    else { sfx(W.id); if (muzzle) this.fx.flash(muzzle.x, muzzle.y, muzzle.z, W.id === 'shotgun' ? 0.8 : 0.55); }
    if (W.id === 'revolver') sfx('hammer', null, 0.6);
    // recoil: SMG climbs and wanders in a learnable pattern, the big guns punch
    const n = this.burst;
    this.recoil += FE.kick * (W.id === 'smg' ? 1 + Math.min(n, 8) * 0.12 : 1);
    this.yaw += W.id === 'smg' ? Math.sin(n * 0.75 + 0.6) * FE.yawK * Math.min(1, n / 3) : (Math.random() - 0.5) * FE.yawK;
    this.bloom = Math.min(BLOOM_MAX, this.bloom + FE.bloom);
    this.fovKick += FE.fovKick || 0;
    this.burst++; this.lastShotT = this.now; this.spinQ = -1;
    if (this.fx) this.fx.shake += FE.shake;
  }
  // a spent casing in the world too: it drops by your feet and rattles on the floor
  _worldCasing(k) {
    const cam = this.camera, b = this.body;
    _fwd.set(0, 0, -1).applyQuaternion(cam.quaternion); const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    const x = cam.position.x + rx * 0.28 + _fwd.x * 0.12, y = cam.position.y - 0.38, z = cam.position.z + rz * 0.28 + _fwd.z * 0.12;
    const sp = k === 'shell' ? 1.3 : 1.8;
    const floor = b.onGround ? b.y : this.world.groundHeight(x, y, z, 0.01);
    this.fx.casing(k, x, y, z, rx * sp + b.vx * 0.8 + (Math.random() - 0.5) * 0.4, 0.9 + Math.random() * 0.6, rz * sp + b.vz * 0.8 + (Math.random() - 0.5) * 0.4, floor > -1e8 ? floor : b.y);
  }
  _makeVM(skin, finish) {
    if (this.vm) this.camera.remove(this.vm);
    const vm = new ViewModel(skin, finish); vm.visible = false; this.camera.add(vm);
    vm.onEvent = (n, a) => {
      if (n === 'eject') { this._worldCasing(a); return; }
      if (n === 'eject6') { for (let i = 0; i < 6; i++) setTimeout(() => this.fx && this.wv && this._worldCasing('brass'), i * 30); sfx('magout', null, 0.5); return; }
      if (n === 'pump') { sfx('pump', null, 0.8); return; }
      sfx(n, null, n === 'whoosh' ? 0.8 : 0.75);
    };
    if (this.weapon) vm.setWeapon(this.weapon, true);
    return vm;
  }
  // ------------------------------------------------------------------ ready room: customizing
  _openDress(cat) {
    if (this.dress) return;
    const c = Math.max(0, DRESS_CATS.findIndex((x) => x.k === (cat === 'suit' ? 'skin' : cat)));
    // face the room's open middle so the camera never ends up inside a wall
    const L = this.map.locker, b = this.body;
    const cx = L.ox + 7.5, cz = (L.z0 + L.z1) / 2;
    const face = Math.atan2(-(cx - b.x), -(cz - b.z));
    this.dress = { cat: c, idx: { skin: Profile.skin, hat: Profile.hat, gun: Profile.gun }, face, orbit: 0.35, t: 0, camD: null };
    this.ads = 0; this.hud.prompt(null); sfx('equip');
    this.input.setUI(true); this._flag('dress', true); this.tut.event('dress');
  }
  _closeDress(silent) {
    if (!this.dress) return;
    this.dress = null; this.hud.dressing(null);
    this.input.setUI(false); this._flag('dress', false);
    if (!silent) sfx('ui');
  }
  _dressItems(k) {
    const P = Profile, eq = P[k];
    if (k === 'skin') return SKINS.map((x, i) => ({ name: x.name, sw: [x.suit, x.acc], own: owns(k, i), eq: eq === i, price: price(k, i) }));
    if (k === 'hat') return HATS.map((x, i) => ({ name: x, icon: HAT_ICON[i] || '🎩', own: owns(k, i), eq: eq === i, price: price(k, i) }));
    return FINISHES.map((x, i) => ({ name: x.name, sw: x.sw, own: owns(k, i), eq: eq === i, price: price(k, i) }));
  }
  _dressActions(dt, ctl) {
    const D = this.dress, inp = this.input;
    D.t += dt;
    if ((this.phase !== 'hide' && this.phase !== 'load') || !this._inLocker() || !this.me.alive) { this._closeDress(true); return; }
    const k = DRESS_CATS[D.cat].k;
    if (ctl) {
      const lk = this.lookD || { x: 0 };
      D.orbit = clamp(D.orbit - lk.x * 0.004, -2.4, 2.4);
      if (inp.hit('KeyA') || inp.hit('ArrowLeft')) this._dressUI('prev');
      if (inp.hit('KeyD') || inp.hit('ArrowRight')) this._dressUI('next');
      if (inp.wheel) this._dressUI(inp.wheel > 0 ? 'next' : 'prev');
      if (inp.hit('KeyW') || inp.hit('ArrowUp')) this._dressUI('cat', (D.cat + 2) % 3);
      if (inp.hit('KeyS') || inp.hit('ArrowDown') || inp.hit('Tab')) this._dressUI('cat', (D.cat + 1) % 3);
      if (inp.hit('Space') || inp.hit('Enter')) this._dressUI('buy');
      if (inp.hit('KeyC') || inp.hit('KeyE') || inp.hit('Escape')) { this._closeDress(); return; }
    }
    if (this.dress) this.hud.dressing({ cats: DRESS_CATS, cat: D.cat, items: this._dressItems(k), idx: D.idx[k], coins: Profile.coins });
  }
  // one entry point for keys, clicks and taps on the customize panel
  _dressUI(a, i) {
    const D = this.dress; if (!D) return;
    const k = DRESS_CATS[D.cat].k, n = k === 'skin' ? SKINS.length : k === 'hat' ? HATS.length : FINISHES.length;
    const pick = (j) => { if (j === D.idx[k]) return; D.idx[k] = j; sfx('ui', null, 0.7); if (this.meHunter) this.meHunter.emote(k === 'gun' ? 1 : k === 'skin' ? 2 : 3); };
    if (a === 'close') { this._closeDress(); return; }
    if (a === 'cat') { if (i !== D.cat) { D.cat = i; D.camD = null; sfx('ui'); } return; }
    if (a === 'prev') return pick((D.idx[k] + n - 1) % n);
    if (a === 'next') return pick((D.idx[k] + 1) % n);
    if (a === 'item' && i !== D.idx[k]) return pick(i);
    if (a === 'item' || a === 'buy') {
      const j = D.idx[k];
      if (Profile[k] === j) { sfx('ui'); return; }
      if (buy(k, j)) {
        sfx('coin'); sfx('equip');
        this.hud.toast(`✔ <b>${esc(this._dressItems(k)[j].name)}</b>`, 'xp');
        this.setCosmetics();
        if (this.fx) { const b = this.body; this.fx.confetti(b.x, b.y + 1.6, b.z, 26); }
        if (this.meHunter) this.meHunter.emote(2);
      } else { sfx('penalty'); this.hud.toast('🪙 ✖', 'bad'); }
    }
  }
  _flag(name, on) { if (this.flags[name] === on) return; this.flags[name] = on; this.input.setTouchFlag(name, on); }
  // the local hunter's own third-person body: shown in the ready-room mirror and while customizing
  _updateMeHunter(dt) {
    const M = this.me, show = M.alive && M.team === TEAM.HUNTER && this._inLocker();
    if (!show) { if (this.meHunter) { this.meHunter.removeFromParent(); this.meHunter = null; this.meHunterKey = null; } return; }
    const D = this.dress, sk = D ? D.idx.skin : Profile.skin, ht = D ? D.idx.hat : Profile.hat, gn = D ? D.idx.gun : Profile.gun;
    const key = sk + '_' + ht;
    if (key !== this.meHunterKey) {
      const old = this.meHunter;
      this.meHunter = new HunterModel(sk, ht, gn); this.meHunterKey = key;
      this.meHunter.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      if (old) { this.meHunter.act = old.act; old.removeFromParent(); }
      this.wv.scene.add(this.meHunter);
      if (this.fx && D) { const b = this.body; this.fx.puff(b.x, b.y + 1, b.z, 6, '#ffffff', { size: 0.35, life: 0.5, spread: 0.5 }); }
    }
    const h = this.meHunter, b = this.body;
    h.setFinish(gn);
    if (this.locker) this.locker.setFinish(gn);
    h.setWeapon(this.weapon);
    h.position.set(b.x, b.y, b.z); h.rotation.y = D ? D.face : this.yaw;
    h.update(dt, D ? 0 : Math.hypot(b.vx, b.vz), b.onGround, D ? (D.cat === 2 ? 0.05 : -0.45) : this.pitch, this._reloading());
    h.visible = !!D;
  }
  _trace(o, d, range) {
    const wh = this.world.raycast(o[0], o[1], o[2], d[0], d[1], d[2], range, {});
    let t = wh ? wh.t : range, kind = wh ? wh.kind : null, nx = wh ? wh.nx : -d[0], ny = wh ? wh.ny : -d[1], nz = wh ? wh.nz : -d[2];
    for (const e of this.ents.values()) {
      if (!e.alive || e.team !== TEAM.PROP || !e.dis || !e.obj) continue;
      const s = getPropInfo(e.dis).size, p = e.obj.position;
      const r = rayObb(o[0], o[1], o[2], d[0], d[1], d[2], p.x, p.y, p.z, e.obj.rotation.y, s[0] / 2 + 0.05, s[1] + 0.03, s[2] / 2 + 0.05, t);
      if (r && r.t < t) { t = r.t; kind = 'pl'; nx = r.nx; ny = r.ny; nz = r.nz; }
    }
    for (const [, o2] of this.decoys) {
      const s = o2.userData.size, p = o2.position;
      const r = rayObb(o[0], o[1], o[2], d[0], d[1], d[2], p.x, p.y, p.z, o2.rotation.y, s[0] / 2, s[1], s[2] / 2, t);
      if (r && r.t < t) { t = r.t; kind = 'decoy'; nx = r.nx; ny = r.ny; nz = r.nz; }
    }
    return { t, kind, x: o[0] + d[0] * t, y: o[1] + d[1] * t, z: o[2] + d[2] * t, nx, ny, nz };
  }
  _throwNade() {
    const cam = this.camera; cam.getWorldDirection(_fwd);
    const v = [_fwd.x * GRENADE.speed, _fwd.y * GRENADE.speed + 3, _fwd.z * GRENADE.speed];
    this.net.send({ t: 'nade', o: [cam.position.x, cam.position.y, cam.position.z], v });
    this.vm.throwNade(); sfx('throw');
    this.me.n = Math.max(0, this.me.n - 1);
  }
  _propActions(dt, ctl) {
    const inp = this.input, M = this.me, H = this.hud;
    this.ads = 0;
    // targeting: what object is under the crosshair (and within reach)?
    const cam = this.camera; cam.getWorldDirection(_fwd);
    const hit = this.world.raycast(cam.position.x, cam.position.y, cam.position.z, _fwd.x, _fwd.y, _fwd.z, 14, {});
    let target = null;
    if (hit && hit.kind === 'p') {
      const wp = hit.obj, b = this.body;
      const reach = 3.4 + Math.max(wp.hw, wp.hd);
      if (this.palette.has(wp.type) && Math.hypot(wp.x - b.x, wp.z - b.z) <= reach && Math.abs(wp.y - b.y) < 3) target = wp;
    }
    this.target = target;
    this._setHighlight(target && target.type !== M.dis ? target : null);
    const canAct = this.phase === 'lobby' || this.phase === 'hide' || this.phase === 'hunt';
    if (target && canAct && !this.tut.showing) H.prompt(target.type === M.dis ? `✔ <b>${esc(propName(target.type))}</b>` : `${this.input.isTouch ? '✋' : '<kbd>E</kbd>'} <b>${esc(propName(target.type))}</b>`);
    else H.prompt(null);
    if (!ctl) return;
    if (target && canAct && target.type !== M.dis && (inp.hit('KeyE') || inp.m0hit)) {
      this.net.send({ t: 'disguise', id: target.id });
      // copy the twin's exact rotation and hold it: the easiest way to blend in
      this.propYaw = target.yaw; if (!this.lock) { this.lock = true; this.net.send({ t: 'lock', v: true }); /* matched silently */ }
    }
    // taunts
    const tOpen = inp.down('KeyT');
    if (tOpen !== this.tauntOpen) { this.tauntOpen = tOpen; H.tauntMenu(tOpen); }
    if (tOpen) for (let i = 0; i < 9; i++) if (inp.hit('Digit' + (i + 1))) { this.sendTaunt(i); this.tauntOpen = false; H.tauntMenu(false); }
    if (inp.hit('KeyF')) this.sendTaunt(-1);
    if (inp.hit('KeyG') && (this.phase === 'hide' || this.phase === 'hunt')) { if (M.dc > 0) { this.net.send({ t: 'decoy' }); M.dc--; } else { H.toast('✦ 0', 'bad'); sfx('penalty', null, 0.5); } }
    if (inp.hit('KeyR')) { this.lock = !this.lock; this.net.send({ t: 'lock', v: this.lock }); H.toast(this.lock ? '⟲ 🔒' : '⟳', 'prop'); sfx('ui'); }
  }
  sendTaunt(i) {
    const M = this.me;
    if (!M.alive || M.team !== TEAM.PROP || !this.net) return;
    if (M.tc > 0.05) { this.hud.toast(`♪ ${M.tc.toFixed(1)}s`, 'bad'); return; }
    this.net.send({ t: 'taunt', k: i }); M.tc = 3;
  }
  _setHighlight(wp) {
    const key = wp ? wp.id : null;
    if (key !== this.hlKey) {
      this.hlKey = key;
      this.hl.clear();
      if (wp) {
        const m = getModel(wp.type), geo = m.geo || m.glass, s = m.size;
        if (geo) { const mesh = new THREE.Mesh(geo, this.hlMat); mesh.scale.set(1 + 0.07 / Math.max(0.05, s[0]), 1 + 0.07 / Math.max(0.05, s[1]), 1 + 0.07 / Math.max(0.05, s[2])); mesh.position.y = -0.035; mesh.renderOrder = 1; this.hl.add(mesh); }
      }
    }
    this.hl.visible = !!wp;
    if (wp) { this.hl.position.set(wp.x, wp.y, wp.z); this.hl.rotation.y = wp.yaw; this.hlMat.opacity = 0.55 + Math.sin(this.now * 8) * 0.25; }
  }
  _specTargets() {
    const list = [];
    for (const e of this.ents.values()) if (e.alive && e.id !== this.myId && e.obj && e.team !== TEAM.SPEC) list.push(e);
    list.sort((a, b) => (a.team - b.team) || (a.id - b.id));
    return list;
  }
  _updateSpectate(dt, ctl) {
    this.hl.visible = false; this.hud.prompt(null);
    if (this.tauntOpen) { this.tauntOpen = false; this.hud.tauntMenu(false); }
    const list = this._specTargets();
    if (ctl && (this.input.m0hit || this.input.hit('Space')) && list.length) { this.specIdx = (this.specIdx + 1) % list.length; sfx('ui'); }
    const t = list.length ? list[this.specIdx % list.length] : null;
    this.specId = t ? t.id : 0;
  }

  // ------------------------------------------------------------------ camera
  _orbit(px, py, pz, dist) {
    const cam = this.camera;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const dx = Math.sin(this.yaw) * cp, dy = -sp, dz = Math.cos(this.yaw) * cp; // backwards
    const hit = this.world.raycast(px, py, pz, dx, dy, dz, dist + 0.2, { propFilter: (p) => p.solid && p.h > 0.5 });
    let d = dist; if (hit) d = Math.max(0.25, hit.t - 0.22);
    this.camDistS = this.camDistS === undefined ? d : (d < this.camDistS ? d : this.camDistS + (d - this.camDistS) * Math.min(1, 0.016 * 6));
    const dd = Math.min(d, this.camDistS);
    cam.position.set(px + dx * dd, py + dy * dd, pz + dz * dd);
    cam.rotation.set(this.pitch, this.yaw, 0);
  }
  _updateCamera(dt) {
    const cam = this.camera, M = this.me, b = this.body, S = Profile.settings;
    let fov = S.fov;
    this.vm.visible = false;
    if (M.alive && M.team === TEAM.HUNTER) {
      const ty = b.y + PHYS.hunterEye;
      if (this.eyeY === null || Math.abs(ty - this.eyeY) > 1) this.eyeY = ty;
      else if (ty > this.eyeY) this.eyeY += (ty - this.eyeY) * Math.min(1, dt * 16); else this.eyeY = ty;
      this.landKick = Math.max(0, (this.landKick || 0) - dt * 4);
      this.recoil = Math.max(0, this.recoil - dt * (0.25 + this.recoil * 6));
      cam.position.set(b.x, this.eyeY - this.landKick * 0.08, b.z);
      cam.rotation.set(this.pitch + this.recoil, this.yaw, 0);
      this.vm.visible = !this.dress;
      this.vm.setWeapon(this.weapon);
      const hs = Math.hypot(b.vx, b.vz);
      this.vm.update(dt, hs, this.lookD || { x: 0, y: 0 }, b.onGround, this._reloading() && WEAPONS[this.weapon].mag > 0, this.ads);
      this.fovKick = Math.max(0, this.fovKick - dt * 22);
      fov = S.fov * (1 - this.ads * (this.weapon === 'revolver' ? 0.22 : 0.28)) + this.fovKick;
      if (this.dress && this.meHunter) {
        // customizing: orbit camera framing the part being changed
        const D = this.dress, f = DRESS_CATS[D.cat].focus, a = D.face + D.orbit;
        const tx = b.x + Math.cos(D.face) * f.x, ty = b.y + f.y, tz = b.z - Math.sin(D.face) * f.x;
        const dx = -Math.sin(a), dz = -Math.cos(a), dy = 0.12;
        const hit = this.world.raycast(tx, ty, tz, dx, dy, dz, f.d * 1.25 + 0.3, {});
        const fd = f.d * (cam.aspect < 1 ? 1.25 : 1); // portrait: step back so the panel below doesn't crowd the hunter
        const d = hit ? Math.max(0.5, Math.min(fd, hit.t - 0.25)) : fd;
        D.camD = D.camD === null ? d : D.camD + (d - D.camD) * Math.min(1, dt * 6);
        cam.position.set(tx + dx * D.camD, ty + dy * D.camD, tz + dz * D.camD);
        if (cam.aspect < 1) { cam.lookAt(tx, ty - D.camD * 0.2, tz); } else { // portrait: the panel sits below, the hunter above it
          const off = D.camD * (this.input.isTouch ? 0.42 : 0.3);  // the panel sits on the right
          cam.lookAt(tx + dz * off, ty, tz - dx * off);
        }
        fov = 50;
      }
    } else if (M.alive && M.team === TEAM.PROP) {
      const s = this.meSize || [0.5, 0.5, 0.5];
      const ph = Math.max(0.35, s[1] * 0.85);
      const dist = clamp(1.5 + Math.max(s[0], s[1], s[2]) * 1.4, 1.8, 6) * this.zoom;
      this._orbit(b.x, b.y + ph, b.z, dist);
      fov = S.fov + 4;
    } else {
      // spectating / dead
      const t = this.specId ? this.ents.get(this.specId) : null;
      if (this.now - this.deathT < 2.2 && this.deathPos) this._orbit(this.deathPos.x, this.deathPos.y + 0.8, this.deathPos.z, 3.2);
      else if (t && t.obj) {
        const h = t.team === TEAM.HUNTER ? 1.5 : Math.max(0.4, ((t.obj.userData.size || [0, 0.5, 0])[1]) * 0.85);
        this._orbit(t.obj.position.x, t.obj.position.y + h, t.obj.position.z, t.team === TEAM.HUNTER ? 3.2 : 3);
      } else if (this.map) {
        const s = this.map.spawns.prop[0] || [0, 0, 0];
        this._orbit(s[0], s[1] + 2, s[2], 6);
      }
    }
    if (this.attract && this.map) {
      // slow cinematic orbit behind the main menu
      this.yaw += dt * 0.08; this.pitch = -0.25;
      const s = this.map.spawns.prop[0] || [0, 0, 0];
      this._orbit(s[0], s[1] + 1.6, s[2], 7);
      this.vm.visible = false;
    }
    const sh = this.fx ? this.fx.shake : 0;
    if (sh > 0.001) { cam.position.x += (Math.random() - 0.5) * sh * 0.08; cam.position.y += (Math.random() - 0.5) * sh * 0.08; cam.rotation.z += (Math.random() - 0.5) * sh * 0.02; }
    cam.aspect = innerWidth / Math.max(1, innerHeight);
    // portrait screens: widen the vertical FOV so the view isn't a narrow slit side to side
    // (keeps at least ~64 degrees across, scaled with aiming zoom)
    if (cam.aspect < 1) { const hMin = 64 * fov / S.fov * Math.PI / 180; if (2 * Math.atan(Math.tan(fov * Math.PI / 360) * cam.aspect) < hMin) fov = Math.min(95, 2 * Math.atan(Math.tan(hMin / 2) / cam.aspect) * 180 / Math.PI); }
    if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 14); }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    setListener(cam.position.x, cam.position.y, cam.position.z, this.yaw);
  }

  // ------------------------------------------------------------------ HUD
  _updateHUD(dt) {
    const H = this.hud, M = this.me, ph = this.phase;
    let hA = 0, hT = 0, pA = 0, pT = 0, humans = 0;
    for (const e of this.ents.values()) {
      if (e.team === TEAM.HUNTER) { hT++; if (e.alive) hA++; } else if (e.team === TEAM.PROP) { pT++; if (e.alive) pA++; }
      const r = this.roster.get(e.id); if (r && !r.bot) humans++;
    }
    H.setTop(ph, this.tl, this.mapName || '', hA, hT, pA, pT);
    const W = WEAPONS[this.weapon];
    H.setMe({ team: M.team, hp: M.hp, maxHp: M.mx, disguise: M.dis ? propName(M.dis) : '', weapon: this.weapon, ammo: this._ammo(), mag: W.mag, wname: W.name, nades: M.n, decoys: M.dc, tauntCd: M.tc, lock: this.lock, alive: M.alive, reloading: this._reloading(), lobby: ph === 'lobby' });
    H.lobby(ph === 'lobby' && !this.attract, this.tl, humans, this.ents.size, !!(this.net && this.net.offline) && !this.input.isTouch);
    const inL = M.alive && M.team === TEAM.HUNTER && this._inLocker() && (ph === 'hide' || ph === 'load');
    const blind = M.alive && M.team === TEAM.HUNTER && (ph === 'hide' || ph === 'load') && !inL;
    H.locker(inL && !this.attract ? { secs: Math.max(0, Math.ceil(ph === 'load' ? this.tl + PHASE_TIME.hide : this.tl)), score: this.locker.score, best: this.rangeBest > this.locker.score ? this.rangeBest : 0 } : null);
    if (inL && ph === 'hide') { const sec = Math.ceil(this.tl); if (sec !== this.lastAlarm && sec <= 3 && sec > 0) { this.lastAlarm = sec; sfx('alarm', null, 0.8); } }
    H.blind(blind && !this.attract, ph === 'load' ? this.tl + PHASE_TIME.hide : this.tl);
    this.R.grade.blind += ((blind ? 1 : 0) - this.R.grade.blind) * Math.min(1, dt * 6);
    // countdown beeps
    const sec = Math.ceil(this.tl);
    if (sec !== this.lastBeep) {
      if (ph === 'hide' && sec <= 5 && sec > 0) sfx('beep', null, 0.7);
      if (ph === 'hunt' && sec <= 10 && sec > 0) sfx('tick', null, 1);
      if (ph === 'lobby' && sec <= 3 && sec > 0) sfx('beep', null, 0.5);
      this.lastBeep = sec;
    }
    setIntensity(ph === 'hunt' ? (this.tl < 30 ? 1 : 0.35) : 0);
    // survival toasts keep props engaged while they sit still
    if (ph === 'hunt' && M.alive && M.team === TEAM.PROP && this.now >= this.nextSurviveToast && this.huntStart) {
      this.nextSurviveToast += SCORE.aliveTickEvery; H.toast(`🤫 +${SCORE.aliveTick}`, 'prop'); sfx('coin', null, 0.4);
    }
    // crosshair
    const mode = !M.alive || M.team === TEAM.SPEC || ph === 'end' || ph === 'vote' || this._frozen() ? 'none' : M.team === TEAM.PROP ? (this.target && this.target.type !== M.dis ? 'target' : 'prop') : '';
    const sp = M.team === TEAM.HUNTER ? W.spread * (this.body.onGround ? 1 : 1.6) * this._spreadK() : 0;
    H.crosshair(sp, this.ads > 0.6 && this.weapon !== 'shotgun' ? 'none' : mode);
    H.lockHint(!this.input.locked && !this.menuOpen() && !this.attract);
    H.scoreboard(this.input.down('Tab') && !this.attract, [...this.roster.values()].map((r) => { const e = this.ents.get(r.id); return { ...r, alive: e ? e.alive : r.alive, team: e ? e.team : r.team }; }), this.myId, this.mapName || '');
    H.spectate(!this.attract && (!M.alive || M.team === TEAM.SPEC) && this.specId && this.now - this.deathT > 2.2 ? this.nameOf(this.specId) : null);
    if ((M.team !== TEAM.PROP && !inL) || !M.alive || this.dress) { H.prompt(null); }
    this._flag('room', inL && !this.dress && !this.attract);
    if ((M.team !== TEAM.PROP || !M.alive) && this.tauntOpen) { this.tauntOpen = false; H.tauntMenu(false); }
    this._updateTags();
    H.update(dt);
  }
  _updateTags() {
    const list = [], M = this.me, cam = this.camera, ph = this.phase;
    if (this.attract) { this.hud.setTags(list); return; }
    const W = innerWidth, Hh = innerHeight;
    for (const e of this.ents.values()) {
      if (!e.obj || !e.alive) continue;
      let show = false, cls = this.teamCls(e.team);
      const meSpec = !M.alive || M.team === TEAM.SPEC;
      if (ph === 'lobby' || meSpec) show = true;
      else if (ph === 'end' && e.team === TEAM.PROP) { show = true; cls += ' reveal'; }
      else if (e.team === M.team) show = true;
      else if (M.team === TEAM.PROP && e.team === TEAM.HUNTER) show = true;
      if (!show) continue;
      const p = e.obj.position;
      const h = e.team === TEAM.HUNTER ? 2.0 : ((e.dis && getPropInfo(e.dis).size[1]) || 0.5) + 0.35;
      _proj.set(p.x, p.y + h, p.z);
      const dist = cam.position.distanceTo(_proj);
      if (dist > (ph === 'lobby' ? 9 : e.team === M.team || meSpec ? 14 : 20)) continue;   // fewer labels on screen
      const needLos = !(e.team === M.team || meSpec || ph === 'lobby');
      if (needLos && !this.world.los(cam.position.x, cam.position.y, cam.position.z, _proj.x, _proj.y, _proj.z)) continue;
      _proj.project(cam);
      if (_proj.z > 1 || Math.abs(_proj.x) > 1.1 || Math.abs(_proj.y) > 1.1) continue;
      list.push({ id: e.id, name: this.nameOf(e.id), cls, x: (_proj.x * 0.5 + 0.5) * W, y: (-_proj.y * 0.5 + 0.5) * Hh, a: clamp(1.4 - dist / 30, 0.35, 1) });
    }
    this.hud.setTags(list);
  }

  // ------------------------------------------------------------------ network out
  _sendState(dt) {
    this.sendT -= dt;
    if (this.sendT > 0 || !this.net) return;
    this.sendT = 0.05;
    const b = this.body, M = this.me;
    const r = (v) => Math.round(v * 1000) / 1000;
    if (M.alive && M.team !== TEAM.SPEC) this.net.send({ t: 'st', x: r(b.x), y: r(b.y), z: r(b.z), vx: r(b.vx), vy: r(b.vy), vz: r(b.vz), g: b.onGround ? 1 : 0, yaw: r(this.yaw), pitch: r(this.pitch), py: r(this.propYaw), w: M.team === TEAM.HUNTER ? this.weapon : undefined });
    else this.net.send({ t: 'st', x: 0, y: 0, z: 0, yaw: r(this.yaw), pitch: r(this.pitch) });
    for (const box of this.pushed) this.net.send({ t: 'push', id: box.id, x: r(box.x), y: r(box.y), z: r(box.z), yaw: r(box.yaw) });
    this.pushed.clear();
  }

  // ------------------------------------------------------------------ settings / cosmetics
  setCosmetics() {
    const c = cosmetics();
    this.vm = this._makeVM(c.skin, c.gun);
    if (this.locker) this.locker.setFinish(c.gun);
    if (this.net) this.net.send({ t: 'cos', c });
  }
  setName(n) { if (this.net) this.net.send({ t: 'name', n }); }

  // ------------------------------------------------------------------ main loop
  frame(dt, time) {
    this.now += dt;
    this._processNet();
    if (this.pendingMap) { this._loadStep(); if (this.pendingMap) return false; this._processNet(); }
    if (!this.wv) return false;
    this.clock += dt;
    const ctl = this.input.locked && !this.menuOpen() && !this.attract && !!this.net;
    this._updateLocal(dt, ctl && !this.attract);
    this._updateMeVisual(dt);
    this._updateEnts(dt);
    this._updateNades(dt);
    this._updateMeHunter(dt);
    this._updateCamera(dt);
    if (this.locker) this.locker.update(dt, this.phase, this.tl, this.camera);
    if (!this.attract) this._updateHUD(dt); else this.hud.update(dt);
    this.tut.update(this, dt);
    this._updateDanger(dt);
    if (!this.attract) this._sendState(dt);
    // decoys gently bob so they read as "alive" (only very slightly)
    // lightning for stormy maps
    const g = this.R.grade;
    if (this.map.env.lightning) {
      this.lightT -= dt;
      if (this.lightT <= 0) {
        this.lightT = 7 + Math.random() * 12; this.flashK = 1; g.flashCol.setRGB(0.78, 0.84, 1);
        setTimeout(() => sfx('boom', null, 0.35), 300 + Math.random() * 900);
      }
      this.flashK = Math.max(0, this.flashK - dt * 2.2);
      g.flash = this.flashK > 0 ? this.flashK * 0.55 * (0.6 + 0.4 * Math.sin(this.flashK * 40)) : 0;
    } else g.flash = 0;
    if (this.relFlash > 0) { this.relFlash = Math.max(0, this.relFlash - dt * 1.6); g.flash = Math.max(g.flash, this.relFlash * this.relFlash * 0.9); }
    g.desat += ((!this.attract && !this.me.alive && this.phase !== 'lobby' ? 0.35 : 0) - g.desat) * Math.min(1, dt * 3);
    this.wv.update(this.camera, dt, time);
    this.fx.update(dt, this.camera);
    this.R.render(this.wv.scene, this.camera, time);
    if (this.net && this.net.closed && !this.left && this.onDisconnect) { this.left = true; this.onDisconnect(); }
    const first = this.firstFrame; this.firstFrame = false;
    return first;
  }
}
