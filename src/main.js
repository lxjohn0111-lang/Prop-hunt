// Prop Panic bootstrap. The game drops the player straight into live gameplay (the warm-up lobby room);
// menus only appear when the player leaves gameplay (Esc / pointer unlock / "Leave match").
import './client/style.css';
import { Renderer } from './engine/renderer.js';
import { initMaterials } from './engine/materials.js';
import { initSDK, sdk } from './client/sdk.js';
import { loadProfile, Profile, saveProfile, cosmetics, holdSaves } from './client/progress.js';
import { Input, touchDevice } from './client/input.js';
import { HUD } from './client/hud.js';
import { Menu } from './client/menu.js';
import { Game } from './client/game.js';
import { connect, LocalNet } from './client/net.js';
import { initAudio, resumeAudio, applyVolumes, setPlatformMuted, Audio } from './client/audio.js';

const canvas = document.getElementById('c');
const hud = new HUD();
hud.loading(true, 'Loading', 'Polishing the props…', 0.05);

let TOUCH = false;
function pickQuality() {
  const S = Profile.settings;
  const qp = new URLSearchParams(location.search).get('q'); if (qp) return qp;
  if (S.quality && S.quality !== 'auto') return S.quality;
  if (TOUCH) return 'low';
  let r = '';
  try { const gl = document.createElement('canvas').getContext('webgl'); const ext = gl && gl.getExtension('WEBGL_debug_renderer_info'); r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''; } catch (e) { /* */ }
  if (/swiftshader|llvmpipe|software|basic render/i.test(r)) return 'low';
  if (/intel|mali|adreno|powervr|videocore/i.test(r)) return 'medium';
  return (navigator.hardwareConcurrency || 4) >= 8 ? 'high' : 'medium';
}
function applyAudio() {
  const S = Profile.settings;
  Audio.vol.master = S.master; Audio.vol.music = S.music; Audio.vol.sfx = S.sfx;
  applyVolumes();
}
const withTimeout = (p, ms, v) => Promise.race([p, new Promise((res) => setTimeout(() => res(v), ms))]);

async function boot() {
  await withTimeout(initSDK(), 25000, false);
  sdk.loadingStart();
  loadProfile();
  hud.loading(true, undefined, undefined, 0.25);
  const cgName = await withTimeout(sdk.username(), 1500, null);
  if (cgName) { Profile.name = String(cgName).slice(0, 16); saveProfile(); }

  const dev = sdk.deviceType();
  TOUCH = dev ? dev !== 'desktop' : touchDevice();
  const R = new Renderer(canvas);
  R.setQuality(pickQuality());
  initMaterials();
  const input = new Input(canvas, { touch: TOUCH });
  initAudio(); applyAudio();
  // CrazyGames' mute setting overrides the in-game volume
  setPlatformMuted(!!sdk.settings().muteAudio); sdk.onSettings((st) => setPlatformMuted(!!(st && st.muteAudio)));
  // iOS suspends audio when the app is interrupted: resume on the next tap (touchend/click count as a gesture there)
  const unlockAudio = () => resumeAudio();
  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'touchend', 'click']) addEventListener(ev, unlockAudio);

  let unlockT = 0;
  const hello = (room) => ({ name: Profile.name, cos: cosmetics(), room: room || undefined });
  const menu = new Menu({
    resume: () => { menu.hide(); input.requestLock(); sdk.gameplayStart(); },
    leave: () => { game.leave(); hud.show(false); menu.show('main'); sdk.gameplayStop(); sdk.hideInviteButton(); },
    play: () => startMatch(null),
    invite: () => invite(),
    applySettings: (q) => {
      applyAudio();
      if (q) { R.setQuality(pickQuality()); hud.toast('Graphics updated — applies fully on the next map', 'xp'); }
    },
    cosmeticsChanged: () => game.setCosmetics(),
    nameChanged: () => game.setName(Profile.name),
  });
  const game = new Game({ R, input, hud, menuOpen: () => menu.open });
  hud.onTaunt = (i) => game.sendTaunt(i);
  game.onDisconnect = () => {
    hud.toast('Connection lost — continuing offline with bots', 'bad');
    game.setNet(new LocalNet(hello()));
  };

  async function startMatch(room) {
    menu.hide(); hud.show(true);
    hud.loading(true, 'Finding a match', 'Bots join if the lobby does not fill up in 10 seconds', 0.3);
    const net = await connect(hello(room));
    game.setNet(net);
    if (!input.isTouch) input.requestLock();
    sdk.gameplayStart();
  }
  async function invite() {
    if (!game.net) { await startMatch(null); }
    if (!game.net || game.net.offline || !game.roomId) { hud.toast('Online play is unavailable right now — you are playing with bots', 'bad'); return; }
    const link = sdk.inviteLink({ room: game.roomId });
    sdk.showInviteButton({ room: game.roomId });
    try { await navigator.clipboard.writeText(link); hud.toast('Invite link copied! Send it to your friends', 'gold'); }
    catch (e) { hud.toast('Invite link: ' + link, 'gold'); }
  }
  sdk.onJoinRoom((p) => { if (p && p.room) startMatch(p.room); });
  // a guest logged in to CrazyGames mid-game: the SDK swaps in their account's save, so re-read it
  sdk.onLogin((user) => {
    loadProfile(true);
    if (user && user.username) Profile.name = String(user.username).slice(0, 16);
    holdSaves(false); saveProfile();
    applyAudio(); game.setCosmetics(); game.setName(Profile.name);
    if (menu.open) menu.render();
  }, () => holdSaves(true));

  // pause menu whenever the player leaves gameplay
  input.onUnlock = () => { unlockT = performance.now(); if (!game.attract && !menu.open) { menu.show('pause'); sdk.gameplayStop(); } };
  input.onLock = () => { if (menu.open) menu.hide(); sdk.gameplayStart(); resumeAudio(); };
  addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    if (menu.open && menu.mode === 'pause' && performance.now() - unlockT > 400) menu.h.resume();
    else if (!menu.open && !input.locked) { menu.show('pause'); sdk.gameplayStop(); }
  });
  addEventListener('blur', () => { /* pointer lock is released by the browser; onUnlock handles the menu */ });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Audio.ctx && Audio.ctx.suspend(); else resumeAudio(); });

  // straight into gameplay: connect to the warm-up lobby (server if reachable, else in-page room with bots)
  hud.loading(true, undefined, undefined, 0.5);
  game.setNet(await connect(hello(sdk.inviteParam('room'))));

  let last = performance.now(), booted = false, slow = 0, fast = 0;
  const loop = (t) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
    if (input.isTouch && input.hit('Escape')) { if (menu.open) menu.h.resume(); else { menu.show('pause'); sdk.gameplayStop(); } }
    let first = false;
    try { first = game.frame(dt, t / 1000); } catch (err) { console.error(err); }
    input.endFrame();
    if (first && !booted) {
      booted = true;
      hud.loading(false);
      sdk.loadingStop();
      sdk.gameplayStart();
      window.__ready = true;
    }
    // dynamic resolution: keep the frame rate up on weaker machines
    if (booted && Profile.settings.quality === 'auto') {
      if (dt > 0.026) { slow += dt; fast = 0; } else { fast += dt; slow = Math.max(0, slow - dt * 0.5); }
      if (slow > 2 && R.scale > 0.6) { R.scale = Math.max(0.6, R.scale - 0.1); slow = 0; }
      if (fast > 6 && R.scale < 1) { R.scale = Math.min(1, R.scale + 0.1); fast = 0; }
    }
  };
  requestAnimationFrame(loop);
  window.__game = game; window.__menu = menu;
}

boot().catch((e) => { console.error(e); hud.loading(true, 'Something went wrong', String(e && e.message || e), 0); });
