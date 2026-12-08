// Player profile: XP / levels / coins / unlocked cosmetics / settings. Saved through the CrazyGames data module
// (falls back to localStorage).
import { sdk } from './sdk.js';
import { SKINS, HATS, FINISHES } from './characters.js';

const KEY = 'proppanic_v1';
export const SKIN_PRICE = [0, 250, 400, 550, 700, 900, 1200, 2000, 600, 800];
export const HAT_PRICE = [0, 200, 300, 450, 1600, 350, 600, 500, 700, 900];
export const FINISH_PRICE = [0, 300, 450, 500, 600, 650, 800, 1200, 2500];
const PRICES = { skin: SKIN_PRICE, hat: HAT_PRICE, gun: FINISH_PRICE };
const LISTS = { skin: 'skins', hat: 'hats', gun: 'guns' };
const ADJ = ['Sneaky', 'Wobbly', 'Mighty', 'Tiny', 'Sly', 'Fuzzy', 'Jolly', 'Turbo', 'Silent', 'Lucky', 'Cosmic', 'Spicy'];
const NOUN = ['Lamp', 'Barrel', 'Cactus', 'Toaster', 'Mug', 'Chair', 'Duck', 'Crate', 'Plant', 'Cone', 'Teapot', 'Melon'];

const P = {
  name: ADJ[Math.floor(Math.random() * ADJ.length)] + NOUN[Math.floor(Math.random() * NOUN.length)] + Math.floor(Math.random() * 90 + 10),
  xp: 0, level: 1, coins: 0, skin: 0, hat: 0, gun: 0, skins: [0], hats: [0], guns: [0],
  stats: { rounds: 0, wins: 0, kills: 0, survived: 0, found: 0 },
  settings: { quality: 'auto', sens: 1.0, fov: 68, master: 0.8, music: 0.45, sfx: 0.9, invertY: false, tpCam: 1 },
  tutorialDone: { prop: false, hunter: false },
};
export const Profile = P;
const DEFAULTS = JSON.stringify(P); // a fresh profile, for re-reading the save after a login

export function loadProfile(fresh = false) {
  if (fresh) { const d = JSON.parse(DEFAULTS); for (const k of Object.keys(P)) if (!(k in d)) delete P[k]; Object.assign(P, d); }
  try { const raw = sdk.getItem(KEY); if (raw) { const d = JSON.parse(raw); Object.assign(P, d, { settings: { ...P.settings, ...(d.settings || {}) }, stats: { ...P.stats, ...(d.stats || {}) }, tutorialDone: { ...P.tutorialDone, ...(d.tutorialDone || {}) } }); } } catch (e) { /* fresh profile */ }
  P.skins = [...new Set([0, ...(P.skins || [])])].filter((i) => i < SKINS.length); P.hats = [...new Set([0, ...(P.hats || [])])].filter((i) => i < HATS.length);
  P.guns = [...new Set([0, ...(P.guns || [])])].filter((i) => i < FINISHES.length);
  if (!P.skins.includes(P.skin)) P.skin = 0; if (!P.hats.includes(P.hat)) P.hat = 0; if (!P.guns.includes(P.gun)) P.gun = 0;
  return P;
}
let saveT = null, held = false;
export function saveProfile() { clearTimeout(saveT); if (held) return; saveT = setTimeout(() => { try { sdk.setItem(KEY, JSON.stringify(P)); } catch (e) { /* */ } }, 300); }
// while the SDK swaps a guest's save for their account's, nothing may be written (it would overwrite the account)
export function holdSaves(on) { held = on; if (on) clearTimeout(saveT); }
export function xpForLevel(l) { return 150 + (l - 1) * 75; }
// returns { levels, coins }
export function addXP(n) {
  n = Math.max(0, Math.round(n));
  P.xp += n; let levels = 0; let coins = Math.round(n / 5);
  while (P.xp >= xpForLevel(P.level)) { P.xp -= xpForLevel(P.level); P.level++; levels++; coins += 100; }
  P.coins += coins;
  saveProfile();
  return { levels, coins };
}
export function price(kind, i) { return PRICES[kind][i] ?? 0; }
export function owns(kind, i) { return P[LISTS[kind]].includes(i); }
// buys (if needed) and equips; returns false when the player can't afford it
export function buy(kind, i) {
  const owned = P[LISTS[kind]];
  if (!owned.includes(i)) {
    const pr = price(kind, i);
    if (P.coins < pr) return false;
    P.coins -= pr; owned.push(i);
  }
  P[kind] = i;
  saveProfile(); return true;
}
export function cosmetics() { return { skin: P.skin, hat: P.hat, gun: P.gun, lvl: P.level }; }
