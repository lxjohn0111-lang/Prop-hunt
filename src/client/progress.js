// Player profile: XP / levels / coins / unlocked cosmetics / settings. Saved through the CrazyGames data module
// (falls back to localStorage).
import { sdk } from './sdk.js';
import { SKINS, HATS } from './characters.js';

const KEY = 'proppanic_v1';
export const SKIN_PRICE = [0, 250, 400, 550, 700, 900, 1200, 2000];
export const HAT_PRICE = [0, 200, 300, 450, 1600, 350, 600, 500];
const ADJ = ['Sneaky', 'Wobbly', 'Mighty', 'Tiny', 'Sly', 'Fuzzy', 'Jolly', 'Turbo', 'Silent', 'Lucky', 'Cosmic', 'Spicy'];
const NOUN = ['Lamp', 'Barrel', 'Cactus', 'Toaster', 'Mug', 'Chair', 'Duck', 'Crate', 'Plant', 'Cone', 'Teapot', 'Melon'];

const P = {
  name: ADJ[Math.floor(Math.random() * ADJ.length)] + NOUN[Math.floor(Math.random() * NOUN.length)] + Math.floor(Math.random() * 90 + 10),
  xp: 0, level: 1, coins: 0, skin: 0, hat: 0, skins: [0], hats: [0],
  stats: { rounds: 0, wins: 0, kills: 0, survived: 0, found: 0 },
  settings: { quality: 'auto', sens: 1.0, fov: 68, master: 0.8, music: 0.45, sfx: 0.9, invertY: false, tpCam: 1 },
  tutorialDone: { prop: false, hunter: false },
};
export const Profile = P;

export function loadProfile() {
  try { const raw = sdk.getItem(KEY); if (raw) { const d = JSON.parse(raw); Object.assign(P, d, { settings: { ...P.settings, ...(d.settings || {}) }, stats: { ...P.stats, ...(d.stats || {}) }, tutorialDone: { ...P.tutorialDone, ...(d.tutorialDone || {}) } }); } } catch (e) { /* fresh profile */ }
  P.skins = [...new Set([0, ...(P.skins || [])])].filter((i) => i < SKINS.length); P.hats = [...new Set([0, ...(P.hats || [])])].filter((i) => i < HATS.length);
  return P;
}
let saveT = null;
export function saveProfile() { clearTimeout(saveT); saveT = setTimeout(() => { try { sdk.setItem(KEY, JSON.stringify(P)); } catch (e) { /* */ } }, 300); }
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
export function buy(kind, i) {
  const price = kind === 'skin' ? SKIN_PRICE[i] : HAT_PRICE[i];
  const owned = kind === 'skin' ? P.skins : P.hats;
  if (owned.includes(i)) { if (kind === 'skin') P.skin = i; else P.hat = i; saveProfile(); return true; }
  if (P.coins < price) return false;
  P.coins -= price; owned.push(i); if (kind === 'skin') P.skin = i; else P.hat = i;
  saveProfile(); return true;
}
export function cosmetics() { return { skin: P.skin, hat: P.hat, lvl: P.level }; }
