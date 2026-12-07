// Menus. The game never opens on a menu: these only appear when the player leaves gameplay (Esc / pointer
// unlock -> pause menu; "Leave match" -> main menu).
import { Profile, saveProfile, buy, SKIN_PRICE, HAT_PRICE, FINISH_PRICE, xpForLevel } from './progress.js';
import { SKINS, HATS, FINISHES } from './characters.js';
import { sfx } from './audio.js';
import { esc } from './hud.js';

export const HAT_ICON = ['🧢', '⛑️', '🧶', '🤠', '👑', '🔶', '🚁', '👨‍🍳', '🎩', '⚔️'];

export class Menu {
  constructor(handlers) {
    this.h = handlers; // { resume, leave, play, invite, applySettings, cosmeticsChanged }
    const r = this.root = document.createElement('div'); r.id = 'menu'; document.body.appendChild(r);
    this.mode = null; this.tab = 'main';
    r.addEventListener('mousedown', (e) => e.stopPropagation());
  }
  get open() { return this.root.classList.contains('show'); }
  show(mode, tab = 'main') { this.mode = mode; this.tab = tab; this.render(); this.root.classList.add('show'); }
  hide() { this.root.classList.remove('show'); }
  render() {
    const P = Profile, inMatch = this.mode === 'pause';
    const need = xpForLevel(P.level);
    const tabs = [['main', inMatch ? 'Paused' : 'Play'], ['custom', 'Customize'], ['settings', 'Settings'], ['how', 'How to play']];
    let body = '';
    if (this.tab === 'main') {
      body = inMatch
        ? `<div class="mrow"><button class="btn big go" data-a="resume">▶ RESUME</button><button class="btn gold" data-a="invite">✉ Invite friends</button><button class="btn ghost" data-a="leave">Leave match</button></div>`
        : `<div class="mrow"><button class="btn big go" data-a="play">▶ PLAY NOW</button><button class="btn gold" data-a="invite">✉ Play with friends</button></div><p style="opacity:.8">Jump into a match instantly — if the lobby doesn't fill up in 10 seconds, bots join so you're never waiting.</p>`;
    } else if (this.tab === 'custom') {
      body = `<h3>Hunter suit</h3><div class="shopgrid">${SKINS.map((s, i) => { const own = P.skins.includes(i); return `<div class="shopitem ${P.skin === i ? 'on' : ''} ${own ? '' : 'locked'}" data-skin="${i}"><div class="sw" style="background:linear-gradient(135deg, ${s.suit} 55%, ${s.acc} 55%)"></div>${esc(s.name)}<div class="pr">${own ? (P.skin === i ? 'Equipped' : 'Owned') : '🪙 ' + SKIN_PRICE[i]}</div></div>`; }).join('')}</div>
        <h3>Hat</h3><div class="shopgrid">${HATS.map((h, i) => { const own = P.hats.includes(i); return `<div class="shopitem ${P.hat === i ? 'on' : ''} ${own ? '' : 'locked'}" data-hat="${i}"><div class="sw" style="font-size:34px;line-height:46px;background:rgba(255,255,255,.06)">${HAT_ICON[i]}</div>${esc(h)}<div class="pr">${own ? (P.hat === i ? 'Equipped' : 'Owned') : '🪙 ' + HAT_PRICE[i]}</div></div>`; }).join('')}</div>
        <h3>Gun paint</h3><div class="shopgrid">${FINISHES.map((f, i) => { const own = P.guns.includes(i); return `<div class="shopitem ${P.gun === i ? 'on' : ''} ${own ? '' : 'locked'}" data-gun="${i}"><div class="sw" style="background:linear-gradient(135deg, ${f.sw[0]} 55%, ${f.sw[1]} 55%)"></div>${esc(f.name)}<div class="pr">${own ? (P.gun === i ? 'Equipped' : 'Owned') : '🪙 ' + FINISH_PRICE[i]}</div></div>`; }).join('')}</div>
        <p style="opacity:.7">Earn coins every round — and 100 bonus coins per level up. Tip: as a hunter, try outfits on in the Ready Room while the props hide.</p>`;
    } else if (this.tab === 'settings') {
      const S = P.settings;
      body = `<div class="set">
        <label>Name</label><input type="text" maxlength="16" id="s-name" value="${esc(P.name)}"><span></span>
        <label>Graphics</label><select id="s-quality">${['auto', 'low', 'medium', 'high'].map((q) => `<option ${S.quality === q ? 'selected' : ''}>${q}</option>`).join('')}</select><span></span>
        <label>Mouse sensitivity</label><input type="range" id="s-sens" min="0.2" max="3" step="0.05" value="${S.sens}"><span id="v-sens">${S.sens.toFixed(2)}</span>
        <label>Field of view</label><input type="range" id="s-fov" min="55" max="90" step="1" value="${S.fov}"><span id="v-fov">${S.fov}</span>
        <label>Master volume</label><input type="range" id="s-master" min="0" max="1" step="0.05" value="${S.master}"><span id="v-master">${Math.round(S.master * 100)}</span>
        <label>Music</label><input type="range" id="s-music" min="0" max="1" step="0.05" value="${S.music}"><span id="v-music">${Math.round(S.music * 100)}</span>
        <label>Effects</label><input type="range" id="s-sfx" min="0" max="1" step="0.05" value="${S.sfx}"><span id="v-sfx">${Math.round(S.sfx * 100)}</span>
        <label>Invert mouse Y</label><input type="checkbox" id="s-inv" ${S.invertY ? 'checked' : ''}><span></span>
      </div>`;
    } else if (this.tab === 'how') {
      body = `<div class="how"><div><h4 class="p">PROPS</h4>Look at any object and press <kbd>E</kbd> / click to <b>become it</b>. Find a spot where you blend in and stay still.<br><kbd>R</kbd> lock rotation · <kbd>F</kbd> taunt (points!) · <kbd>T</kbd> taunt menu · <kbd>G</kbd> drop a decoy · <kbd>Space</kbd> jump<br>Survive until the timer runs out.</div>
        <div><h4 class="h">HUNTERS</h4>While props hide you wait in the <b>Ready Room</b>: customize your hunter (<kbd>C</kbd>) and practise on the range. Then find the props! Shooting a <b>normal</b> object costs you health, hitting a prop heals you.<br><kbd>1</kbd> Pest-o-Matic · <kbd>2</kbd> Scatterblaster · <kbd>3</kbd> Lucky Six · <kbd>4</kbd> Big Wrench · <kbd>R</kbd> reload · <kbd>G</kbd> bug bomb · <kbd>F</kbd> spin your gun · <kbd>V</kbd> inspect</div>
        <div><h4>TIPS</h4>Props that are moving, duplicated, floating or in odd places are suspicious. Listen for taunts. Teams swap every round.</div>
        <div><h4>GENERAL</h4><kbd>Tab</kbd> scoreboard · <kbd>Esc</kbd> menu · Mouse wheel zooms the prop camera. Every 2 rounds you vote for the next map.</div></div>`;
    }
    this.root.innerHTML = `<div class="mcard"><div class="mhead"><div class="logo">PROP<span>PANIC</span></div><div class="mprof"><div>${esc(P.name)}</div><div class="lv">Level ${P.level} · ${P.xp}/${need} XP</div><div class="coins">🪙 ${P.coins}</div></div></div>
      <div class="mtabs">${tabs.map(([k, n]) => `<button class="btn ghost ${this.tab === k ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>${body}
      <div class="mfoot">Prop Panic · an original prop-hunt game · Esc to ${inMatch ? 'resume' : 'close'}</div></div>`;
    this._wire();
  }
  _wire() {
    const r = this.root;
    for (const b of r.querySelectorAll('[data-tab]')) b.onclick = () => { sfx('ui'); this.tab = b.dataset.tab; this.render(); };
    for (const b of r.querySelectorAll('[data-a]')) b.onclick = () => { sfx('uiok'); const a = b.dataset.a; if (this.h[a]) this.h[a](); };
    for (const b of r.querySelectorAll('[data-skin]')) b.onclick = () => { const i = +b.dataset.skin; if (buy('skin', i)) { sfx('coin'); this.h.cosmeticsChanged(); } else sfx('penalty'); this.render(); };
    for (const b of r.querySelectorAll('[data-gun]')) b.onclick = () => { const i = +b.dataset.gun; if (buy('gun', i)) { sfx('coin'); this.h.cosmeticsChanged(); } else sfx('penalty'); this.render(); };
    for (const b of r.querySelectorAll('[data-hat]')) b.onclick = () => { const i = +b.dataset.hat; if (buy('hat', i)) { sfx('coin'); this.h.cosmeticsChanged(); } else sfx('penalty'); this.render(); };
    const S = Profile.settings;
    const bind = (id, key, fmt, parse = parseFloat) => { const el = r.querySelector('#s-' + id); if (!el) return; el.oninput = () => { S[key] = parse(el.value); const v = r.querySelector('#v-' + id); if (v) v.textContent = fmt(S[key]); saveProfile(); this.h.applySettings(); }; };
    bind('sens', 'sens', (v) => v.toFixed(2)); bind('fov', 'fov', (v) => v); bind('master', 'master', (v) => Math.round(v * 100)); bind('music', 'music', (v) => Math.round(v * 100)); bind('sfx', 'sfx', (v) => Math.round(v * 100));
    const q = r.querySelector('#s-quality'); if (q) q.onchange = () => { S.quality = q.value; saveProfile(); this.h.applySettings(true); };
    const inv = r.querySelector('#s-inv'); if (inv) inv.onchange = () => { S.invertY = inv.checked; saveProfile(); };
    const nm = r.querySelector('#s-name'); if (nm) nm.onchange = () => { const v = nm.value.replace(/[^\w \-.!?]/g, '').trim().slice(0, 16); if (v) { Profile.name = v; saveProfile(); this.h.nameChanged && this.h.nameChanged(); } };
  }
}
