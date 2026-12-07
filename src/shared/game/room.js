// Authoritative game room. Runs on the Node server (multiplayer) and inside the browser (offline / bot games).
// Humans send movement state (client-side predicted), shots and actions; the room resolves hits, phases,
// scoring and drives bots. Output is a stream of small JSON messages.
import { PHASE_TIME, TEAM, PHYS, WEAPONS, WLIST, fullAmmo, BLOOM_MAX, GRENADE, HUNTER_HP, KILL_HEAL, TAUNT_COOLDOWN, AUTO_TAUNT, DECOYS_PER_ROUND, SCORE, propHp, propHull, MAX_PLAYERS, FILL_TO, ROUNDS_PER_MAP, TICK_RATE, LOBBY_WAIT } from '../constants.js';
import { buildMap, PLAY_MAPS, LOBBY_MAP } from '../maps/index.js';
import { buildWorld, buildNav } from '../mapworld.js';
import { getPropInfo } from '../../engine/models.js';
import { rayObb } from '../collision.js';
import { mulberry32 } from '../rng.js';
import { TAUNTS } from '../taunts.js';
import { Bot, botName } from './bots.js';

export const F = { ALIVE: 1, GROUND: 8, RELOAD: 16, BLIND: 32, LAST: 64, LOCK: 128, BOT: 256, SPRINT: 512, LOCKER: 1024 };
const HUNTER_HULL = { half: 0.3, h: 1.8 };
const LOAD_TIME = 3;

let roomSeq = 1;

export class GameRoom {
  constructor(opts = {}) {
    this.id = opts.id || 'r' + (roomSeq++).toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    this.out = opts.out || (() => {});       // (playerId, msg) -> deliver to a human
    this.isPrivate = !!opts.isPrivate;
    this.rng = mulberry32(opts.seed ?? (Math.random() * 2 ** 31) | 0);
    this.players = new Map();
    this.nextId = 1;
    this.time = 0;
    this.round = 0; this.mapRounds = 0;
    this.events = [];
    this.dirtyProps = new Set();
    this.nades = [];
    this.decoys = [];
    this.votes = new Map(); this.voteOptions = [];
    this.lobbyHumanSeen = false;
    this.fastLobby = opts.fastLobby ?? false;
    this._loadMap(LOBBY_MAP);
    this._setPhase('lobby', LOBBY_WAIT);
    this.lobbyClockStarted = false;
  }

  // ------------------------------------------------------------------ players
  get humans() { let n = 0; for (const p of this.players.values()) if (!p.bot) n++; return n; }
  get count() { return this.players.size; }
  canJoin() { return this.humans < MAX_PLAYERS; }

  addPlayer(info = {}) {
    const id = this.nextId++;
    const p = {
      id, name: (info.name || 'Player').slice(0, 18), bot: !!info.bot, cos: info.cos || {},
      team: TEAM.PROP, alive: false, hp: 100, maxHp: 100,
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, onGround: true, hw: 0.3, h: 1.8,
      disguise: null, propYaw: 0, lock: false,
      score: 0, kills: 0, deaths: 0, roundScore: 0, hunterRounds: 0, joinedAt: this.time,
      weapon: 'smg', ammo: fullAmmo(), reloadT: 0, fireT: 0, nades: GRENADE.count, inLocker: false, emoT: 0,
      lastTaunt: 0, tauntCd: 0, lastTauntScore: 0, decoys: DECOYS_PER_ROUND, lastMove: 0, moveAcc: 0, aliveAcc: 0,
      spectator: false, lastSt: 0, sprint: false,
    };
    this.players.set(id, p);
    if (p.bot) p.brain = new Bot(this, p);
    else { this.lobbyHumanSeen = true; }
    // place the newcomer
    if (this.phase === 'lobby') this._spawnLobby(p);
    else if ((this.phase === 'hide' || this.phase === 'load') && !p.bot) { this._trimBots(TEAM.PROP); p.team = TEAM.PROP; this._spawnProp(p); }
    else { p.team = TEAM.SPEC; p.alive = false; p.spectator = true; this._trimBots(); }
    if (!p.bot) this._welcome(p);
    this._roster();
    this.event({ k: 'join', id, n: p.name, bot: p.bot });
    return p;
  }
  removePlayer(id) {
    const p = this.players.get(id); if (!p) return;
    this.players.delete(id);
    this.event({ k: 'leave', id, n: p.name });
    this._roster();
    this._checkWin();
  }
  _trimBots(team) {
    // keep total <= MAX_PLAYERS by removing bots (prefer one on the given team)
    while (this.players.size > MAX_PLAYERS - 1) {
      let victim = null;
      for (const q of this.players.values()) if (q.bot && (!team || q.team === team)) { victim = q; break; }
      if (!victim) for (const q of this.players.values()) if (q.bot) { victim = q; break; }
      if (!victim) break;
      this.removePlayer(victim.id);
    }
  }
  _welcome(p) {
    this.out(p.id, { t: 'welcome', id: p.id, room: this.id, priv: this.isPrivate });
    this._sendMap(p);
    this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z, yaw: p.yaw });
    this._roster();
  }
  _sendMap(p) {
    const moved = [];
    for (const wp of this.world.props) if (wp && (wp.x !== wp.home[0] || wp.y !== wp.home[1] || wp.z !== wp.home[2] || wp.yaw !== wp.home[3])) moved.push([wp.id, r3(wp.x), r3(wp.y), r3(wp.z), r3(wp.yaw)]);
    this.out(p.id, { t: 'map', map: this.mapId, round: this.round, phase: this.phase, tl: this.phaseT, moved, decoys: this.decoys.map((d) => this._decoyMsg(d)) });
  }

  // ------------------------------------------------------------------ map / phases
  _loadMap(id) {
    this.mapId = id;
    this.map = buildMap(id);
    this.world = buildWorld(this.map);
    this.nav = buildNav(this.map, this.world);
    this.dirtyProps.clear(); this.decoys = []; this.nades = [];
    this.gravity = PHYS.gravity * (this.map.env.gravity || 1);
    this.palette = this.map.palette.filter((t) => { const s = getPropInfo(t).size; return s[1] < 2.4 && Math.max(s[0], s[2]) < 2.6; });
    this.smallPalette = this.palette.filter((t) => { const s = getPropInfo(t).size; return s[0] * s[1] * s[2] < 0.25 && s[1] > 0.12; });
    if (!this.smallPalette.length) this.smallPalette = this.palette.slice();
  }
  _setPhase(name, t) {
    this.phase = name; this.phaseT = t;
    this.event({ k: 'phase', ph: name, tl: t, round: this.round, map: this.mapId });
  }

  _startMatch(mapId) {
    // fill with bots, load the map, assign teams
    this.round = 0; this.mapRounds = 0;
    this._loadMapAndBroadcast(mapId);
    this._newRound();
  }
  _loadMapAndBroadcast(mapId) {
    this._loadMap(mapId);
    for (const p of this.players.values()) if (!p.bot) this._sendMap(p);
  }
  _fillBots() {
    const want = Math.min(MAX_PLAYERS, Math.max(FILL_TO, this.humans + (this.humans < FILL_TO ? 0 : 1)));
    const names = new Set([...this.players.values()].map((p) => p.name));
    while (this.players.size < want) {
      let n = botName(this.rng); let k = 0; while (names.has(n) && k++ < 20) n = botName(this.rng);
      names.add(n);
      this.addPlayer({ name: n, bot: true, cos: { skin: Math.floor(this.rng() * 10), hat: Math.floor(this.rng() * 10), gun: this.rng() < 0.6 ? 0 : Math.floor(this.rng() * 9) } });
    }
    while (this.players.size > want) { const b = [...this.players.values()].find((p) => p.bot); if (!b) break; this.removePlayer(b.id); }
  }
  _newRound() {
    this.round++; this.mapRounds++;
    this._fillBots();
    // teams: those who were hunter the fewest times become hunters
    const all = [...this.players.values()];
    const n = all.length, nh = Math.max(1, Math.round(n * 0.34));
    for (const p of all) p._r = this.rng();
    all.sort((a, b) => (a.hunterRounds - b.hunterRounds) || (a.bot - b.bot) * (this.round % 2 ? 1 : -1) || (a._r - b._r));
    all.forEach((p, i) => {
      p.team = i < nh ? TEAM.HUNTER : TEAM.PROP; p.spectator = false; p.roundScore = 0; p.decoys = DECOYS_PER_ROUND; p.nades = GRENADE.count;
      p.inLocker = false; p.roundKills = 0; p.lastKillT = 0;
      if (p.team === TEAM.HUNTER) { p.hunterRounds++; if (this.map.locker) this._spawnLocker(p); else this._spawnHunter(p); } else this._spawnProp(p);
      if (p.brain) p.brain.reset();
    });
    // reset moved props for a fresh round
    for (const wp of this.world.props) if (wp && !wp.fixed && (wp.x !== wp.home[0] || wp.z !== wp.home[2] || wp.y !== wp.home[1])) { this.world.moveProp(wp, wp.home[0], wp.home[1], wp.home[2], wp.home[3]); this.dirtyProps.add(wp.id); }
    this.decoys = []; this.nades = [];
    this.lastPropAnnounced = false; this.firstBlood = false;
    this._setPhase('load', LOAD_TIME);
    this._roster();
  }
  _spawnAt(p, list, i) {
    const s = list[i % list.length] || [0, 0, 0];
    p.x = s[0] + (this.rng() - 0.5) * 0.3; p.y = s[1] + 0.05; p.z = s[2] + (this.rng() - 0.5) * 0.3;
    p.vx = p.vy = p.vz = 0; p.onGround = true;
  }
  _spawnHunter(p, release) {
    p.alive = true; p.hp = p.maxHp = HUNTER_HP; p.disguise = null; p.hw = HUNTER_HULL.half; p.h = HUNTER_HULL.h;
    p.weapon = p.weapon || 'smg'; p.ammo = fullAmmo(); p.reloadT = 0; p.fireT = 0; p.inLocker = false;
    const hs = [...this.players.values()].filter((q) => q.team === TEAM.HUNTER).indexOf(p);
    this._spawnAt(p, this.map.spawns.hunter, Math.max(0, hs));
    p.yaw = Math.atan2(-(this.map.spawns.prop[0][0] - p.x), -(this.map.spawns.prop[0][2] - p.z)); p.pitch = 0;
    this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z, yaw: p.yaw, rel: release ? 1 : 0 });
  }
  // hide phase: hunters wait in the locker room (outside the map), free to move, change and practise
  _spawnLocker(p) {
    const L = this.map.locker;
    p.alive = true; p.hp = p.maxHp = HUNTER_HP; p.disguise = null; p.hw = HUNTER_HULL.half; p.h = HUNTER_HULL.h;
    p.weapon = 'smg'; p.ammo = fullAmmo(); p.reloadT = 0; p.fireT = 0; p.inLocker = true;
    const hs = [...this.players.values()].filter((q) => q.team === TEAM.HUNTER).indexOf(p);
    this._spawnAt(p, L.spawns, Math.max(0, hs));
    p.yaw = Math.PI; p.pitch = 0;
    this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z, yaw: p.yaw });
  }
  _releaseHunters() {
    for (const p of this.players.values()) if (p.inLocker) { const w = p.weapon; this._spawnHunter(p, true); p.weapon = w; }
  }
  _spawnProp(p) {
    p.alive = true; p.lastMove = this.time; p.lastTaunt = this.time; p.aliveAcc = 0;
    const ps = [...this.players.values()].filter((q) => q.team === TEAM.PROP).indexOf(p);
    this._spawnAt(p, this.map.spawns.prop, Math.max(0, ps));
    p.yaw = this.rng() * Math.PI * 2;
    this._setDisguise(p, this.smallPalette[Math.floor(this.rng() * this.smallPalette.length)], true);
    this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z, yaw: p.yaw });
  }
  _spawnLobby(p) {
    p.team = TEAM.PROP; p.alive = true; p.spectator = false;
    this._spawnAt(p, this.map.spawns.prop, Math.floor(this.rng() * 50));
    this._setDisguise(p, this.smallPalette[Math.floor(this.rng() * this.smallPalette.length)], true);
    this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z, yaw: p.yaw });
  }
  _setDisguise(p, type, fresh) {
    const info = getPropInfo(type);
    const hull = propHull(info.size);
    const max = propHp(info.size);
    const frac = fresh ? 1 : p.hp / Math.max(1, p.maxHp);
    p.disguise = type; p.maxHp = max; p.hp = Math.max(1, Math.round(max * frac));
    // grow upward from the current feet; nudge out of walls if the new hull doesn't fit
    p.hw = hull.half; p.h = hull.h; p.size = info.size;
    if (!this.world.isFree(p.x, p.y + 0.02, p.z, p.hw, p.h)) {
      for (const [dx, dz] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]]) if (this.world.isFree(p.x + dx, p.y + 0.02, p.z + dz, p.hw, p.h)) { p.x += dx; p.z += dz; break; }
    }
    this.event({ k: 'dis', id: p.id, type, hp: p.hp, max: p.maxHp });
  }

  // ------------------------------------------------------------------ input from humans
  handle(id, m) {
    const p = this.players.get(id); if (!p) return;
    switch (m.t) {
      case 'st': this._onState(p, m); break;
      case 'fire': this._onFire(p, m); break;
      case 'reload': this._startReload(p); break;
      case 'weapon': if (WEAPONS[m.w] && p.team === TEAM.HUNTER) { p.weapon = m.w; p.reloadT = 0; } break;
      case 'emo': if (p.alive && p.team === TEAM.HUNTER && this.time - p.emoT > 0.8) { p.emoT = this.time; this.event({ k: 'emo', id: p.id, e: (m.e | 0) % 8 }); } break;
      case 'nade': this._onNade(p, m); break;
      case 'disguise': this._onDisguise(p, m); break;
      case 'taunt': this._onTaunt(p, m.k); break;
      case 'decoy': this._onDecoy(p); break;
      case 'push': this._onPush(p, m); break;
      case 'vote': if (this.phase === 'vote' && this.voteOptions.includes(m.map)) { this.votes.set(p.id, m.map); this._voteUpdate(); } break;
      case 'lock': p.lock = !!m.v; break;
      case 'name': if (typeof m.n === 'string') { p.name = m.n.slice(0, 18); this._roster(); } break;
      case 'cos': { const c = m.c || {}; p.cos = { skin: (c.skin | 0) % 16, hat: (c.hat | 0) % 16, gun: (c.gun | 0) % 16, lvl: c.lvl | 0 }; this._roster(); break; }
      case 'ping': this.out(p.id, { t: 'pong', c: m.c, s: this.time }); break;
      case 'start': if (this.phase === 'lobby') this.phaseT = Math.min(this.phaseT, 0.5); break;
    }
  }
  _frozen(p) { return (this.phase === 'load') || (this.phase === 'hide' && p.team === TEAM.HUNTER && !p.inLocker); }
  _onState(p, m) {
    if (!p.alive || p.spectator) { p.yaw = +m.yaw || 0; p.pitch = +m.pitch || 0; return; }
    const nx = +m.x, ny = +m.y, nz = +m.z;
    if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz)) return;
    const dtSince = Math.max(0.03, this.time - p.lastSt); p.lastSt = this.time;
    const d = Math.hypot(nx - p.x, nz - p.z);
    const maxD = (PHYS.propSpeed * 1.9 + 2) * dtSince + 0.6;
    if (this._frozen(p)) {
      if (d > 0.6 || Math.abs(ny - p.y) > 0.8) this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z });
    } else if (d > maxD && d > 3) {
      this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z });  // teleport / speed hack: snap back
    } else {
      if (d > 0.05) { p.lastMove = this.time; p.moveAcc += d; }
      p.x = nx; p.y = ny; p.z = nz; p.vx = +m.vx || 0; p.vy = +m.vy || 0; p.vz = +m.vz || 0; p.onGround = !!m.g;
      const b = p.inLocker ? this.map.locker : this.map.bounds; p.x = Math.max(b.x0, Math.min(b.x1, p.x)); p.z = Math.max(b.z0, Math.min(b.z1, p.z));
      if (p.y < (this.map.killY ?? -20)) this._respawnFall(p);
    }
    p.yaw = +m.yaw || 0; p.pitch = Math.max(-1.55, Math.min(1.55, +m.pitch || 0));
    if (m.py !== undefined) p.propYaw = +m.py || 0;
    p.sprint = !!m.sp;
    if (m.w && WEAPONS[m.w] && p.team === TEAM.HUNTER && m.w !== p.weapon) { p.weapon = m.w; p.reloadT = 0; }
  }
  _respawnFall(p) {
    if (p.inLocker) this._spawnAt(p, this.map.locker.spawns, 0); else if (p.team === TEAM.HUNTER) this._spawnAt(p, this.map.spawns.hunter, 0); else this._spawnAt(p, this.map.spawns.prop, 0);
    this.out(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z });
  }

  // ------------------------------------------------------------------ props
  _onDisguise(p, m) {
    if (!p.alive || p.team !== TEAM.PROP) return;
    if (this.phase !== 'lobby' && this.phase !== 'hide' && this.phase !== 'hunt') return;
    const wp = this.world.props[m.id]; if (!wp) return;
    if (!this.palette.includes(wp.type) && this.phase !== 'lobby') return;
    if (wp.type === p.disguise) return;
    const cx = wp.x, cz = wp.z;
    if (Math.hypot(cx - p.x, cz - p.z) > 5 + Math.max(wp.hw, wp.hd)) return;
    this._setDisguise(p, wp.type, false);
    p.propYaw = wp.yaw;
    if (p.brain) p.yaw = wp.yaw;
  }
  _onPush(p, m) {
    if (!p.alive) return;
    const wp = this.world.props[m.id]; if (!wp || wp.fixed) return;
    const info = getPropInfo(wp.type); if (!info.push) return;
    const nx = +m.x, nz = +m.z, ny = +m.y, yaw = +m.yaw;
    if (![nx, ny, nz, yaw].every(Number.isFinite)) return;
    if (Math.hypot(nx - wp.x, nz - wp.z) > 1.2 || Math.hypot(nx - p.x, nz - p.z) > 3.5) return;
    this.world.moveProp(wp, nx, ny, nz, yaw); this.dirtyProps.add(wp.id);
  }
  _onTaunt(p, k, forced) {
    if (!p.alive || p.team !== TEAM.PROP) return;
    if (!forced && this.time < p.tauntCd) return;
    const ti = Number.isInteger(k) && TAUNTS[k] ? k : Math.floor(this.rng() * TAUNTS.length);
    const T = TAUNTS[ti];
    p.tauntCd = this.time + T.dur + TAUNT_COOLDOWN; p.lastTaunt = this.time;
    if (this.phase === 'hunt' && this.time - p.lastTauntScore >= SCORE.tauntEvery) { p.lastTauntScore = this.time; this._score(p, SCORE.taunt); }
    this.event({ k: 'taunt', id: p.id, ti, x: r2(p.x), y: r2(p.y + (p.h || 1) * 0.6), z: r2(p.z), f: forced ? 1 : 0 });
    for (const q of this.players.values()) if (q.brain) q.brain.heard(p, ti);
  }
  _onDecoy(p) {
    if (!p.alive || p.team !== TEAM.PROP || this.phase !== 'hunt' && this.phase !== 'hide' || p.decoys <= 0 || !p.disguise) return;
    p.decoys--;
    const d = { id: 'd' + p.id + '_' + Math.floor(this.time * 10), owner: p.id, type: p.disguise, x: p.x, y: p.y, z: p.z, yaw: p.propYaw, size: getPropInfo(p.disguise).size, hp: 1, nextTaunt: this.time + 2 + this.rng() * 4 };
    this.decoys.push(d);
    this.event({ k: 'decoy', ...this._decoyMsg(d) });
  }
  _decoyMsg(d) { return { did: d.id, owner: d.owner, type: d.type, x: r3(d.x), y: r3(d.y), z: r3(d.z), yaw: r3(d.yaw) }; }

  // ------------------------------------------------------------------ hunters
  _startReload(p) {
    const W = WEAPONS[p.weapon]; if (!W || !W.mag || p.reloadT > 0 || p.ammo[p.weapon] >= W.mag) return;
    p.reloadT = W.reload;
  }
  _onFire(p, m) {
    const practice = p.inLocker && this.phase === 'hide';
    if (!p.alive || p.team !== TEAM.HUNTER || (this.phase !== 'hunt' && !practice)) return;
    const W = WEAPONS[m.w] || WEAPONS[p.weapon]; if (W.id !== p.weapon) p.weapon = W.id;
    if (this.time < p.fireT - 0.1) return;   // small slack lets low-fps clients catch up within a burst
    if (W.mag) { if (p.ammo[W.id] <= 0) { this._startReload(p); return; } p.ammo[W.id]--; if (W.shellReload) p.reloadT = 0; else if (p.reloadT > 0) return; }
    p.fireT = Math.max(p.fireT, this.time - 0.1) + W.rate;
    let o = m.o, d = m.d;
    if (!Array.isArray(o) || !Array.isArray(d) || !o.every(Number.isFinite) || !d.every(Number.isFinite)) return;
    // origin must be near the hunter's eye
    const ex = p.x, ey = p.y + PHYS.hunterEye, ez = p.z;
    if (Math.hypot(o[0] - ex, o[1] - ey, o[2] - ez) > 1.5) o = [ex, ey, ez];
    const dl = Math.hypot(d[0], d[1], d[2]) || 1; d = [d[0] / dl, d[1] / dl, d[2] / dl];
    const rng = mulberry32((m.s | 0) ^ (p.id * 7919));
    const bloom = Math.max(0.6, Math.min(BLOOM_MAX, +m.b || 1));
    const hits = [];
    let penalty = 0, propDmg = new Map(), decoyHit = null, anyPlayerHit = false;
    for (let i = 0; i < W.pellets; i++) {
      const sp = W.spread * (i === 0 && W.pellets > 1 ? 0.35 : 1) * (p.onGround ? 1 : 1.6) * bloom;
      const [dx, dy, dz] = spreadDir(d, sp, rng);
      const h = this._traceShot(p, o, [dx, dy, dz], W.range);
      hits.push([r2(h.x), r2(h.y), r2(h.z), h.kind === 'pl' ? 2 : h.kind === 'p' ? 1 : h.kind === 'decoy' ? 3 : 0]);
      if (h.kind === 'pl') { anyPlayerHit = true; propDmg.set(h.obj, (propDmg.get(h.obj) || 0) + W.dmg); }
      else if (h.kind === 'p') { penalty += W.penalty / W.pellets; this.event({ k: 'wob', id: h.obj.id }); }
      else if (h.kind === 'decoy') decoyHit = h.obj;
    }
    this.event({ k: 'shot', id: p.id, w: W.id, o: o.map(r2), h: hits });
    for (const [victim, dmg] of propDmg) this._damage(victim, dmg, p, W.id);
    if (decoyHit) this._popDecoy(decoyHit, p);
    if (penalty > 0 && !anyPlayerHit && !practice) this._penalize(p, penalty);
  }
  _traceShot(p, o, d, range) {
    // nearest of: world (statics + map props), disguised props (OBB from model size), decoys
    const wh = this.world.raycast(o[0], o[1], o[2], d[0], d[1], d[2], range, {});
    let bestT = wh ? wh.t : range, kind = wh ? wh.kind : null, obj = wh ? wh.obj : null;
    for (const q of this.players.values()) {
      if (!q.alive || q.team !== TEAM.PROP || q === p || !q.disguise) continue;
      const s = q.size;
      const r = rayObb(o[0], o[1], o[2], d[0], d[1], d[2], q.x, q.y, q.z, q.propYaw, s[0] / 2 + 0.05, s[1] + 0.03, s[2] / 2 + 0.05, bestT);
      if (r && r.t < bestT) { bestT = r.t; kind = 'pl'; obj = q; }
    }
    for (const dc of this.decoys) {
      const s = dc.size;
      const r = rayObb(o[0], o[1], o[2], d[0], d[1], d[2], dc.x, dc.y, dc.z, dc.yaw, s[0] / 2, s[1], s[2] / 2, bestT);
      if (r && r.t < bestT) { bestT = r.t; kind = 'decoy'; obj = dc; }
    }
    return { t: bestT, kind, obj, x: o[0] + d[0] * bestT, y: o[1] + d[1] * bestT, z: o[2] + d[2] * bestT };
  }
  _penalize(p, amt) {
    if (this.phase !== 'hunt') return;
    p.hp -= amt;
    this.out(p.id, { t: 'pen', a: r2(amt) });
    if (p.brain) p.brain.penalized(amt);
    if (p.hp <= 0) { p.hp = 0; this._kill(p, null, 'curiosity'); }
  }
  _damage(victim, dmg, by, how) {
    if (!victim.alive || this.phase !== 'hunt') return;
    victim.hp -= dmg;
    this.event({ k: 'hit', id: victim.id, by: by ? by.id : 0, d: Math.round(dmg), hp: Math.max(0, Math.round(victim.hp)) });
    if (victim.brain) victim.brain.hurt(by);
    if (victim.hp <= 0) this._kill(victim, by, how);
  }
  _kill(victim, by, how) {
    victim.alive = false; victim.hp = 0; victim.deaths++;
    if (by && by !== victim) {
      by.kills++; by.roundKills = (by.roundKills || 0) + 1; by.lastKillT = this.time; this._score(by, SCORE.kill);
      if (by.team === TEAM.HUNTER) by.hp = Math.min(HUNTER_HP, by.hp + KILL_HEAL);
    }
    const fb = !this.firstBlood && by && victim.team === TEAM.PROP; if (fb) this.firstBlood = true;
    this.event({ k: 'kill', id: victim.id, by: by ? by.id : 0, how, type: victim.disguise, x: r2(victim.x), y: r2(victim.y), z: r2(victim.z), fb: fb ? 1 : 0 });
    this._roster();
    this._checkWin();
  }
  _popDecoy(dc, by) {
    this.decoys = this.decoys.filter((d) => d !== dc);
    const owner = this.players.get(dc.owner);
    if (owner) this._score(owner, SCORE.decoyFool);
    this.event({ k: 'decoypop', did: dc.id, x: r2(dc.x), y: r2(dc.y), z: r2(dc.z), by: by.id });
    this._penalize(by, 6);
  }
  _onNade(p, m) {
    if (!p.alive || p.team !== TEAM.HUNTER || this.phase !== 'hunt' || p.nades <= 0) return;
    const o = m.o, v = m.v; if (!Array.isArray(o) || !Array.isArray(v) || !o.every(Number.isFinite) || !v.every(Number.isFinite)) return;
    p.nades--;
    const sp = Math.hypot(v[0], v[1], v[2]) || 1, k = Math.min(1, GRENADE.speed * 1.3 / sp);
    const n = { id: p.id + '_' + Math.floor(this.time * 100), owner: p.id, x: p.x, y: p.y + PHYS.hunterEye - 0.1, z: p.z, vx: v[0] * k, vy: v[1] * k, vz: v[2] * k, t: GRENADE.fuse };
    this.nades.push(n);
    this.event({ k: 'nade', nid: n.id, id: p.id, o: [r2(n.x), r2(n.y), r2(n.z)], v: [r2(n.vx), r2(n.vy), r2(n.vz)], f: GRENADE.fuse });
  }
  _stepNades(dt) {
    for (const n of this.nades) {
      n.t -= dt;
      const sub = 4, sdt = dt / sub;
      for (let s = 0; s < sub; s++) {
        n.vy -= 18 * sdt;
        const len = Math.hypot(n.vx, n.vy, n.vz) * sdt;
        if (len > 1e-5) {
          const dx = n.vx / (len / sdt), dy = n.vy / (len / sdt), dz = n.vz / (len / sdt);
          const h = this.world.raycast(n.x, n.y, n.z, dx, dy, dz, len + 0.08, {});
          if (h) {
            n.x += dx * Math.max(0, h.t - 0.08); n.y += dy * Math.max(0, h.t - 0.08); n.z += dz * Math.max(0, h.t - 0.08);
            const nx = h.nx || 0, ny = h.ny || 0, nz = h.nz || 0, dot = n.vx * nx + n.vy * ny + n.vz * nz;
            n.vx = (n.vx - 2 * dot * nx) * 0.45; n.vy = (n.vy - 2 * dot * ny) * 0.4; n.vz = (n.vz - 2 * dot * nz) * 0.45;
          } else { n.x += n.vx * sdt; n.y += n.vy * sdt; n.z += n.vz * sdt; }
        }
      }
      if (n.t <= 0) this._explode(n);
    }
    this.nades = this.nades.filter((n) => n.t > 0);
  }
  _explode(n) {
    const by = this.players.get(n.owner);
    this.event({ k: 'boom', x: r2(n.x), y: r2(n.y), z: r2(n.z) });
    const R = GRENADE.radius;
    for (const q of this.players.values()) {
      if (!q.alive || q.team !== TEAM.PROP) continue;
      const cy = q.y + (q.h || 0.5) * 0.5, d = Math.hypot(q.x - n.x, cy - n.y, q.z - n.z);
      if (d > R) continue;
      if (!this.world.los(n.x, n.y + 0.2, n.z, q.x, cy, q.z, { props: false })) continue;
      this._damage(q, GRENADE.dmg * (1 - d / R * 0.75), by, 'nade');
    }
    for (const dc of [...this.decoys]) if (Math.hypot(dc.x - n.x, dc.z - n.z) < R * 0.7 && by) this._popDecoy(dc, by);
    // fling nearby pushable props
    this.world.query(n.x - R * 0.6, n.y - 1, n.z - R * 0.6, n.x + R * 0.6, n.y + 2, n.z + R * 0.6, (wp) => {
      if (wp.kind !== 'p' || wp.fixed) return;
      const info = getPropInfo(wp.type); if (!info.push) return;
      const dx = wp.x - n.x, dz = wp.z - n.z, dd = Math.hypot(dx, dz) || 1, push = (1 - dd / (R * 0.6)) * 1.4;
      if (push <= 0) return;
      const tx = wp.x + dx / dd * push, tz = wp.z + dz / dd * push;
      if (this.world.isFree(tx, wp.y + 0.05, tz, Math.min(wp.hw, wp.hd) * 0.9, wp.h * 0.9, { ignoreProp: wp })) { this.world.moveProp(wp, tx, wp.y, tz, wp.yaw + (this.rng() - 0.5) * 1.5); this.dirtyProps.add(wp.id); }
    }, { pushable: true });
  }

  // ------------------------------------------------------------------ scoring / round flow
  _score(p, n) { p.score += n; p.roundScore += n; }
  _alive(team) { let n = 0; for (const p of this.players.values()) if (p.alive && p.team === team) n++; return n; }
  _checkWin() {
    if (this.phase !== 'hunt' && this.phase !== 'hide') return;
    const props = this._alive(TEAM.PROP), hunters = this._alive(TEAM.HUNTER);
    if (props === 0) this._endRound(TEAM.HUNTER);
    else if (hunters === 0 && this.phase === 'hunt') this._endRound(TEAM.PROP);
    else if (props === 1 && !this.lastPropAnnounced && this.phase === 'hunt' && this.players.size > 2) {
      this.lastPropAnnounced = true;
      const lp = [...this.players.values()].find((p) => p.alive && p.team === TEAM.PROP);
      lp.lastProp = true; this._score(lp, SCORE.lastProp);
      this.event({ k: 'lastprop', id: lp.id });
    }
  }
  _endRound(winner) {
    for (const p of this.players.values()) {
      if (p.team === TEAM.PROP && p.alive) this._score(p, SCORE.survive);
      if (p.team === winner) this._score(p, SCORE.teamWin);
      p.lastProp = false;
    }
    let mvp = null; for (const p of this.players.values()) if (!mvp || p.roundScore > mvp.roundScore) mvp = p;
    if (mvp) this._score(mvp, SCORE.mvp);
    const res = [...this.players.values()].map((p) => ({ id: p.id, s: p.roundScore, k: p.kills, team: p.team, alive: p.alive }));
    const lastOnMap = this.mapRounds >= ROUNDS_PER_MAP;
    this._setPhase('end', PHASE_TIME.end);
    this.event({ k: 'end', win: winner, mvp: mvp ? mvp.id : 0, res, last: lastOnMap ? 1 : 0, round: this.round });
    this._roster();
  }
  _startVote() {
    const pool = PLAY_MAPS.filter((m) => m !== this.mapId);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    this.voteOptions = pool.slice(0, 3);
    this.votes.clear();
    for (const p of this.players.values()) if (p.bot && this.rng() < 0.8) this.votes.set(p.id, this.voteOptions[Math.floor(this.rng() * 3)]);
    this._setPhase('vote', PHASE_TIME.vote);
    this._voteUpdate();
  }
  _voteUpdate() {
    const counts = this.voteOptions.map((m) => [...this.votes.values()].filter((v) => v === m).length);
    this.event({ k: 'vote', opts: this.voteOptions, c: counts });
  }
  _voteWinner() {
    const counts = this.voteOptions.map((m) => [...this.votes.values()].filter((v) => v === m).length);
    const best = Math.max(...counts);
    const tied = this.voteOptions.filter((m, i) => counts[i] === best);
    return tied[Math.floor(this.rng() * tied.length)];
  }

  // ------------------------------------------------------------------ tick
  tick(dt) {
    this.time += dt;
    this.phaseT -= dt;
    // phase transitions
    if (this.phase === 'lobby') {
      if (!this.lobbyHumanSeen) this.phaseT = LOBBY_WAIT;
      if (this.humans >= MAX_PLAYERS) this.phaseT = Math.min(this.phaseT, 2);
      if (this.phaseT <= 0) this._startMatch(PLAY_MAPS[Math.floor(this.rng() * PLAY_MAPS.length)]);
    } else if (this.phase === 'load') {
      if (this.phaseT <= 0) { this._setPhase('hide', PHASE_TIME.hide); }
    } else if (this.phase === 'hide') {
      if (this.phaseT <= 0) { this._releaseHunters(); this._setPhase('hunt', PHASE_TIME.hunt); this.huntT0 = this.time; for (const p of this.players.values()) { p.lastTaunt = this.time; } }
    } else if (this.phase === 'hunt') {
      if (this.phaseT <= 0) this._endRound(TEAM.PROP);
    } else if (this.phase === 'end') {
      if (this.phaseT <= 0) { if (this.mapRounds >= ROUNDS_PER_MAP) this._startVote(); else this._newRound(); }
    } else if (this.phase === 'vote') {
      if (this.phaseT <= 0) { const w = this._voteWinner(); this.mapRounds = 0; this._loadMapAndBroadcast(w); this._newRound(); }
    }
    // weapons / reload
    for (const p of this.players.values()) {
      if (p.reloadT > 0) {
        p.reloadT -= dt;
        if (p.reloadT <= 0) {
          const W = WEAPONS[p.weapon];
          if (W.shellReload) { p.ammo[W.id] = Math.min(W.mag, p.ammo[W.id] + 1); if (p.ammo[W.id] < W.mag) p.reloadT = W.reload; else p.reloadT = 0; }
          else { p.ammo[W.id] = W.mag; p.reloadT = 0; }
        }
      }
      // props: survival points, auto taunts
      if (this.phase === 'hunt' && p.alive && p.team === TEAM.PROP) {
        p.aliveAcc += dt;
        if (p.aliveAcc >= SCORE.aliveTickEvery) { p.aliveAcc -= SCORE.aliveTickEvery; this._score(p, SCORE.aliveTick); }
        if (this.time - p.lastTaunt > AUTO_TAUNT) this._onTaunt(p, -1, true);
      }
    }
    // decoys taunt on their own
    if (this.phase === 'hunt') for (const d of this.decoys) if (this.time > d.nextTaunt) { d.nextTaunt = this.time + 8 + this.rng() * 10; this.event({ k: 'taunt', id: 0, did: d.id, ti: Math.floor(this.rng() * TAUNTS.length), x: r2(d.x), y: r2(d.y + d.size[1] * 0.6), z: r2(d.z) }); for (const q of this.players.values()) if (q.brain) q.brain.heard({ x: d.x, y: d.y, z: d.z, id: 0 }, 0); }
    this._stepNades(dt);
    // bots
    for (const p of this.players.values()) if (p.brain) p.brain.update(dt);
    this._snapshot();
  }

  _snapshot() {
    const P = [];
    for (const p of this.players.values()) {
      if (p.spectator && !p.alive) { P.push([p.id, 0, 0, 0, 0, 0, 0, 0, 0, p.team]); continue; }
      let fl = (p.alive ? F.ALIVE : 0) | (p.onGround ? F.GROUND : 0) | (p.reloadT > 0 ? F.RELOAD : 0) | (p.lastProp ? F.LAST : 0) | (p.lock ? F.LOCK : 0) | (p.bot ? F.BOT : 0) | (p.sprint ? F.SPRINT : 0);
      if (p.team === TEAM.HUNTER && (this.phase === 'hide' || this.phase === 'load')) fl |= p.inLocker ? F.LOCKER : F.BLIND;
      P.push([p.id, r2(p.x), r2(p.y), r2(p.z), r3(p.team === TEAM.PROP ? p.propYaw : p.yaw), r2(p.pitch), fl, p.team === TEAM.PROP ? p.disguise : WLIST.indexOf(p.weapon) + 1, Math.max(0, Math.round(p.hp)), p.team]);
    }
    const PR = [];
    for (const id of this.dirtyProps) { const wp = this.world.props[id]; if (wp) PR.push([id, r3(wp.x), r3(wp.y), r3(wp.z), r3(wp.yaw)]); }
    this.dirtyProps.clear();
    const msg = { t: 'snap', tm: r2(this.time), ph: this.phase, tl: r2(Math.max(0, this.phaseT)), p: P };
    if (PR.length) msg.pr = PR;
    if (this.events.length) { msg.e = this.events; this.events = []; }
    for (const p of this.players.values()) if (!p.bot) {
      // private bits: ammo etc.
      const me = { a: p.ammo[p.weapon] ?? 0, n: p.nades, dc: p.decoys, tc: r2(Math.max(0, p.tauntCd - this.time)), hp: Math.round(p.hp), mx: p.maxHp };
      this.out(p.id, { ...msg, me });
    }
  }
  event(e) { this.events.push(e); }
  _roster() {
    const list = [...this.players.values()].map((p) => ({ id: p.id, n: p.name, team: p.team, bot: p.bot, s: p.score, rs: p.roundScore, k: p.kills, d: p.deaths, alive: p.alive, cos: p.cos }));
    this.event({ k: 'roster', list });
  }
}

function r2(v) { return Math.round(v * 100) / 100; }
function r3(v) { return Math.round(v * 1000) / 1000; }
export function spreadDir(d, spread, rng) {
  if (!spread) return d;
  // random direction in a cone around d
  let ux = 0, uy = 1, uz = 0; if (Math.abs(d[1]) > 0.9) { ux = 1; uy = 0; }
  let ax = d[1] * uz - d[2] * uy, ay = d[2] * ux - d[0] * uz, az = d[0] * uy - d[1] * ux; const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
  const bx = d[1] * az - d[2] * ay, by = d[2] * ax - d[0] * az, bz = d[0] * ay - d[1] * ax;
  const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * spread;
  const x = d[0] + (ax * Math.cos(a) + bx * Math.sin(a)) * r, y = d[1] + (ay * Math.cos(a) + by * Math.sin(a)) * r, z = d[2] + (az * Math.cos(a) + bz * Math.sin(a)) * r;
  const l = Math.hypot(x, y, z); return [x / l, y / l, z / l];
}
export { TICK_RATE };
