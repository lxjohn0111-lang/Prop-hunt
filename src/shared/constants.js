// Game-wide tuning. Shared by the in-browser room and the Node server.
export const TICK_RATE = 20;              // server simulation ticks / second
export const SNAP_RATE = 20;              // snapshots / second
export const MAX_PLAYERS = 10;            // humans + bots per room
export const FILL_TO = 8;                 // lobby is topped up with bots to this many
export const LOBBY_WAIT = 10;             // seconds before bots fill the lobby
export const ROUNDS_PER_MAP = 2;

export const PHASE = { LOBBY: 'lobby', HIDE: 'hide', HUNT: 'hunt', END: 'end', VOTE: 'vote' };
export const PHASE_TIME = { lobby: LOBBY_WAIT, hide: 25, hunt: 150, end: 7, vote: 9 };

export const TEAM = { NONE: 0, HUNTER: 1, PROP: 2, SPEC: 3 };

export const PHYS = {
  gravity: 22,
  jumpVel: 7.2,
  hunterSpeed: 5.1,
  propSpeed: 5.5,
  accelGround: 70,
  accelAir: 14,
  friction: 11,
  step: 0.46,
  hunterHalf: 0.3,
  hunterHeight: 1.8,
  hunterEye: 1.6,
};

export const WEAPONS = {
  smg:     { id: 'smg', name: 'Pest-o-Matic', slot: 1, dmg: 9, rate: 0.085, mag: 30, reload: 1.6, spread: 0.018, pellets: 1, range: 60, penalty: 2 },
  shotgun: { id: 'shotgun', name: 'Scatterblaster', slot: 2, dmg: 11, rate: 0.85, mag: 6, reload: 0.5, spread: 0.075, pellets: 8, range: 30, penalty: 6, shellReload: true },
  revolver: { id: 'revolver', name: 'Lucky Six', slot: 3, dmg: 38, rate: 0.36, mag: 6, reload: 1.9, spread: 0.0035, pellets: 1, range: 80, penalty: 5 },
  wrench:  { id: 'wrench', name: 'Big Wrench', slot: 4, dmg: 40, rate: 0.55, mag: 0, reload: 0, spread: 0, pellets: 1, range: 2.2, penalty: 4 },
};
// weapon order (slot keys 1-4, snapshot index = position + 1)
export const WLIST = ['smg', 'shotgun', 'revolver', 'wrench'];
export const fullAmmo = () => ({ smg: WEAPONS.smg.mag, shotgun: WEAPONS.shotgun.mag, revolver: WEAPONS.revolver.mag });
// automatic weapons bloom while the trigger is held; the client tells the room how far (clamped there)
export const BLOOM_MAX = 2.4;
export const GRENADE = { count: 2, fuse: 1.8, radius: 4.2, dmg: 90, speed: 13 };

export const HUNTER_HP = 100;
export const KILL_HEAL = 25;
export const TAUNT_COOLDOWN = 3.5;
export const AUTO_TAUNT = 40;             // forced taunt if a prop stays silent this long
export const DECOYS_PER_ROUND = 1;

export const SCORE = {
  kill: 100, survive: 150, aliveTick: 10, aliveTickEvery: 15, taunt: 5, tauntEvery: 8,
  lastProp: 75, teamWin: 50, decoyFool: 30, mvp: 50,
};

// prop health from its volume: ~15 for a mug, ~40 for a chair, ~60 for a fridge, 85 at most
// (a revolver drops most props in 2 shots, a close shotgun blast in 1, the SMG in about 5 hits)
export function propHp(size) {
  const v = Math.max(0.0005, size[0] * size[1] * size[2]);
  return Math.round(Math.min(85, Math.max(15, 10 + 50 * Math.cbrt(v))));
}
// collision half-extent / height used when a player is disguised as a prop
export function propHull(size) {
  const half = Math.min(0.62, Math.max(0.14, Math.max(size[0], size[2]) * 0.5 * 0.82));
  const h = Math.min(2.2, Math.max(0.18, size[1]));
  return { half, h };
}
