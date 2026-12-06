// CrazyGames SDK v3 wrapper. Every call is guarded: outside CrazyGames (or if the SDK fails to load) the game
// keeps working with local fallbacks (localStorage saves, URL invite params, no ads).
const S = { sdk: null, ready: false, env: 'disabled', adPlaying: false, listeners: [] };
export const SDKState = S;

function loadScript(src, timeout = 5000) {
  return new Promise((res, rej) => {
    if (window.CrazyGames && window.CrazyGames.SDK) return res();
    const s = document.createElement('script'); s.src = src; s.async = true;
    const to = setTimeout(() => rej(new Error('sdk timeout')), timeout);
    s.onload = () => { clearTimeout(to); res(); }; s.onerror = () => { clearTimeout(to); rej(new Error('sdk load error')); };
    document.head.appendChild(s);
  });
}

export async function initSDK() {
  try {
    await loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js');
    const sdk = window.CrazyGames.SDK;
    await sdk.init();
    S.sdk = sdk; S.env = sdk.environment || 'crazygames'; S.ready = S.env !== 'disabled';
    try { sdk.game.addSettingsChangeListener && sdk.game.addSettingsChangeListener((st) => S.listeners.forEach((f) => f(st))); } catch (e) { /* ignore */ }
  } catch (e) {
    S.ready = false;
  }
  return S.ready;
}
const g = () => (S.ready && S.sdk ? S.sdk.game : null);

export const sdk = {
  get ready() { return S.ready; },
  get env() { return S.env; },
  loadingStart() { try { g() && g().loadingStart(); } catch (e) { /* */ } },
  loadingStop() { try { g() && g().loadingStop(); } catch (e) { /* */ } },
  _gp: false,
  gameplayStart() { if (this._gp) return; this._gp = true; try { g() && g().gameplayStart(); } catch (e) { /* */ } },
  gameplayStop() { if (!this._gp) return; this._gp = false; try { g() && g().gameplayStop(); } catch (e) { /* */ } },
  happytime() { try { g() && g().happytime(); } catch (e) { /* */ } },
  settings() { try { return (g() && g().settings) || {}; } catch (e) { return {}; } },
  onSettings(fn) { S.listeners.push(fn); },
  // ads: callbacks mute/pause the game while an ad plays
  ad(type, { onStart, onEnd } = {}) {
    return new Promise((resolve) => {
      if (!S.ready || S.adPlaying) { resolve(false); return; }
      let done = false; const fin = (ok) => { if (done) return; done = true; S.adPlaying = false; onEnd && onEnd(); resolve(ok); };
      try {
        S.sdk.ad.requestAd(type, {
          adStarted: () => { S.adPlaying = true; onStart && onStart(); },
          adFinished: () => fin(true),
          adError: () => fin(false),
        });
      } catch (e) { fin(false); }
      setTimeout(() => { if (!S.adPlaying) fin(false); }, 9000);
    });
  },
  inviteLink(params) {
    try { if (g()) return g().inviteLink(params); } catch (e) { /* */ }
    const u = new URL(location.href); for (const k in params) u.searchParams.set(k, params[k]); return u.toString();
  },
  showInviteButton(params) { try { return g() && g().showInviteButton(params); } catch (e) { return null; } },
  hideInviteButton() { try { g() && g().hideInviteButton(); } catch (e) { /* */ } },
  inviteParam(name) {
    try { if (g() && g().getInviteParam) { const v = g().getInviteParam(name); if (v) return v; } } catch (e) { /* */ }
    return new URLSearchParams(location.search).get(name);
  },
  onJoinRoom(fn) { try { g() && g().addJoinRoomListener && g().addJoinRoomListener(fn); } catch (e) { /* */ } },
  async username() {
    try { if (S.ready && S.sdk.user) { const u = await S.sdk.user.getUser(); if (u && u.username) return u.username; } } catch (e) { /* */ }
    return null;
  },
  getItem(k) {
    try { if (S.ready && S.sdk.data) { const v = S.sdk.data.getItem(k); if (v !== null && v !== undefined) return v; } } catch (e) { /* */ }
    try { return localStorage.getItem(k); } catch (e) { return null; }
  },
  setItem(k, v) {
    try { if (S.ready && S.sdk.data) S.sdk.data.setItem(k, v); } catch (e) { /* */ }
    try { localStorage.setItem(k, v); } catch (e) { /* */ }
  },
};
