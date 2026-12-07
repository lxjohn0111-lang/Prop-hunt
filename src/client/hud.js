// DOM heads-up display: timer, team counts, health, ammo, kill feed, announcements, scoreboard, round results,
// map vote, blind screen, lobby countdown, name tags, hit markers and damage numbers.
import { TEAM } from '../shared/constants.js';
import { TAUNTS } from '../shared/taunts.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PHASE_LABEL = { lobby: 'WARM-UP', load: 'GET READY', hide: 'HIDE!', hunt: 'HUNT!', end: 'ROUND OVER', vote: 'NEXT MAP' };

export class HUD {
  constructor() {
    const r = this.root = document.createElement('div'); r.id = 'hud';
    r.innerHTML = `
      <div class="top"><div class="teams"><div class="tc hunters"><i></i><b id="hcount">0</b></div><div class="timer"><div id="phase">WARM-UP</div><div id="time">0:10</div><div id="mapname"></div></div><div class="tc props"><b id="pcount">0</b><i></i></div></div></div>
      <div id="killfeed"></div>
      <div id="center"><div class="big"></div><div class="sub"></div></div>
      <div id="toasts"></div>
      <div id="crosshair"><i></i><i></i><i></i><i></i><b></b></div>
      <div id="hitmark"></div>
      <div id="prompt"></div>
      <div class="bl panel" id="vitals"><div class="who"><span id="teamtag"></span><span id="disname"></span></div><div class="hpbar"><div id="hpfill"></div><span id="hptext">100</span></div><div id="extras"></div></div>
      <div class="br panel" id="ammo"><div class="wslots"><span data-w="smg">1</span><span data-w="shotgun">2</span><span data-w="revolver">3</span><span data-w="wrench">4</span></div><div class="ammo"><b id="ammonum">30</b><small id="ammomag">/ 30</small></div><div id="wname"></div></div>
      <div id="dmgnums"></div><div id="tags"></div>
      <div id="vignette"></div>
      <div id="blind"><div><div class="bt">YOU'RE A HUNTER</div><div class="bs">Props are hiding... you're released in</div><div class="bn" id="blindnum">25</div><div class="bh">Shoot props that look out of place. Missing costs you health!</div></div></div>
      <div id="lobbybox" class="panel"><div class="lt">WAITING FOR PLAYERS</div><div class="ln"><b id="lobbynum">10</b></div><div class="ls" id="lobbysub">Bots will fill empty slots</div><div class="lh">Click any object to become it · <kbd>F</kbd> taunt · <kbd>Space</kbd> jump</div></div>
      <div id="spect" class="panel"></div>
      <div id="lockerbox" class="panel"></div>
      <div id="dress" class="panel"></div>
      <div id="scoreboard" class="panel"></div>
      <div id="roundend"></div>
      <div id="vote" class="panel"></div>
      <div id="tauntmenu" class="panel"></div>
      <div id="lockhint"><div><b>CLICK TO PLAY</b><small>WASD move · Mouse look · Esc menu</small></div></div>
      <div id="badge"></div>
      <div id="help" class="panel"></div>
      <div id="loading"><div class="lcard"><div class="logo">PROP<span>PANIC</span></div><div class="lmap" id="loadmap"></div><div class="ltip" id="loadtip"></div><div class="lbar"><i id="loadbar"></i></div></div></div>`;
    document.body.appendChild(r);
    this.el = {}; for (const id of ['hcount', 'pcount', 'phase', 'time', 'mapname', 'killfeed', 'center', 'toasts', 'crosshair', 'hitmark', 'prompt', 'vitals', 'teamtag', 'disname', 'hpfill', 'hptext', 'extras', 'ammo', 'ammonum', 'ammomag', 'wname', 'dmgnums', 'tags', 'vignette', 'blind', 'blindnum', 'lobbybox', 'lobbynum', 'lobbysub', 'spect', 'scoreboard', 'roundend', 'vote', 'tauntmenu', 'lockhint', 'badge', 'help', 'loading', 'loadmap', 'loadtip', 'loadbar', 'lockerbox', 'dress']) this.el[id] = r.querySelector('#' + id);
    this.tags = new Map(); this.centerT = 0; this.hmT = 0;
    this._buildTauntMenu();
  }
  show(on) { this.root.style.display = on ? '' : 'none'; }
  // ---------------------------------------------------------------- top bar
  setTop(phase, tl, mapName, hA, hT, pA, pT) {
    const e = this.el;
    if (this._ph !== phase) { this._ph = phase; e.phase.textContent = PHASE_LABEL[phase] || phase; this.root.dataset.phase = phase; }
    const s = Math.max(0, Math.ceil(tl)); const txt = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (e.time.textContent !== txt) { e.time.textContent = txt; e.time.classList.toggle('urgent', phase === 'hunt' && s <= 30); }
    if (e.mapname.textContent !== mapName) e.mapname.textContent = mapName;
    e.hcount.textContent = `${hA}`; e.pcount.textContent = `${pA}`;
    e.hcount.parentElement.title = `${hA}/${hT} hunters`; e.pcount.parentElement.title = `${pA}/${pT} props`;
  }
  // ---------------------------------------------------------------- vitals / ammo
  setMe(m) {
    const e = this.el;
    this.root.dataset.team = m.team === TEAM.HUNTER ? 'hunter' : m.team === TEAM.PROP ? 'prop' : 'spec';
    this.root.dataset.alive = m.alive ? '1' : '0';
    const pct = Math.max(0, Math.min(1, m.hp / Math.max(1, m.maxHp)));
    e.hpfill.style.width = (pct * 100).toFixed(1) + '%'; e.hpfill.classList.toggle('low', pct < 0.3);
    e.hptext.textContent = Math.ceil(m.hp);
    e.teamtag.textContent = m.lobby ? 'WARM-UP' : m.team === TEAM.HUNTER ? 'HUNTER' : m.team === TEAM.PROP ? 'PROP' : 'SPECTATOR';
    e.disname.textContent = m.team === TEAM.PROP && m.disguise ? m.disguise : '';
    if (m.team === TEAM.HUNTER) {
      e.ammonum.textContent = m.weapon === 'wrench' ? '∞' : (m.reloading ? '…' : m.ammo);
      e.ammomag.textContent = m.weapon === 'wrench' ? '' : '/ ' + m.mag;
      e.wname.textContent = m.wname + (m.nades ? `  ·  ${m.nades}× bug bomb [G]` : '');
      for (const s of e.ammo.querySelectorAll('[data-w]')) s.classList.toggle('on', s.dataset.w === m.weapon);
      e.extras.innerHTML = '';
    } else if (m.team === TEAM.PROP) {
      const tc = m.tauntCd > 0 ? `<span class="cd">♪ ${m.tauntCd.toFixed(1)}s</span>` : '<span class="ok">♪ Taunt [F]</span>';
      e.extras.innerHTML = `${tc}<span class="${m.decoys ? 'ok' : 'cd'}">✦ Decoy ×${m.decoys} [G]</span><span class="${m.lock ? 'ok' : ''}">⟲ ${m.lock ? 'Rotation locked' : 'Lock rotation'} [R]</span>`;
    } else e.extras.innerHTML = '';
  }
  // ---------------------------------------------------------------- messages
  killfeed(html, cls = '') {
    const d = document.createElement('div'); d.className = 'kf ' + cls; d.innerHTML = html;
    this.el.killfeed.prepend(d); setTimeout(() => d.classList.add('out'), 5500); setTimeout(() => d.remove(), 6200);
    while (this.el.killfeed.children.length > 6) this.el.killfeed.lastChild.remove();
  }
  clearCenter() { clearTimeout(this._ct); this.el.center.className = ''; }
  center(big, sub = '', cls = '', dur = 2.2) {
    const c = this.el.center; c.className = 'show ' + cls; c.querySelector('.big').innerHTML = big; c.querySelector('.sub').innerHTML = sub;
    c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
    clearTimeout(this._ct); this._ct = setTimeout(() => { c.className = ''; }, dur * 1000);
  }
  toast(html, cls = '') {
    const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = html; this.el.toasts.appendChild(d);
    setTimeout(() => d.classList.add('out'), 2600); setTimeout(() => d.remove(), 3200);
    while (this.el.toasts.children.length > 4) this.el.toasts.firstChild.remove();
  }
  hitmarker(kill) { const h = this.el.hitmark; h.className = kill ? 'show kill' : 'show'; h.style.animation = 'none'; void h.offsetWidth; h.style.animation = ''; }
  dmgNumber(x, y, n, cls = '') {
    const d = document.createElement('div'); d.className = 'dn ' + cls; d.textContent = n; d.style.left = x + 'px'; d.style.top = y + 'px';
    this.el.dmgnums.appendChild(d); setTimeout(() => d.remove(), 900);
  }
  prompt(html) { const p = this.el.prompt; if (this._prompt === html) return; this._prompt = html; p.innerHTML = html || ''; p.classList.toggle('show', !!html); }
  crosshair(spread, mode) { const c = this.el.crosshair; c.style.setProperty('--sp', (6 + spread * 260).toFixed(1) + 'px'); c.dataset.mode = mode || ''; }
  damageFlash(k = 1) { const v = this.el.vignette; v.style.opacity = Math.min(0.9, 0.35 + k * 0.4); clearTimeout(this._dv); this._dv = setTimeout(() => { v.style.opacity = 0; }, 140); }
  blind(on, secs) { this.el.blind.classList.toggle('show', on); if (on) this.el.blindnum.textContent = Math.max(0, Math.ceil(secs)); }
  lobby(on, secs, humans, total, canStart) {
    this.el.lobbybox.classList.toggle('show', on);
    if (on) {
      this.el.lobbynum.textContent = Math.max(0, Math.ceil(secs));
      const sub = (humans > 1 ? `${humans} players here · bots fill the rest` : 'Bots will fill empty slots') + (canStart ? ' · <span class="start"><kbd>Enter</kbd> start now</span>' : '');
      if (this._lsub !== sub) { this._lsub = sub; this.el.lobbysub.innerHTML = sub; }
    }
  }
  spectate(name) { const s = this.el.spect; s.classList.toggle('show', !!name); if (name) s.innerHTML = `SPECTATING <b>${esc(name)}</b><small>Click to switch</small>`; }
  lockHint(on) { this.el.lockhint.classList.toggle('show', on); }
  badge(html) { this.el.badge.innerHTML = html || ''; }
  hideHelp() { clearTimeout(this._ht); this.el.help.classList.remove('show'); }
  help(html, dur = 9) { const h = this.el.help; h.innerHTML = html; h.classList.add('show'); clearTimeout(this._ht); this._ht = setTimeout(() => h.classList.remove('show'), dur * 1000); }
  loading(on, map, tip, p) {
    const l = this.el.loading; l.classList.toggle('show', on);
    if (map !== undefined) this.el.loadmap.textContent = map;
    if (tip !== undefined) this.el.loadtip.textContent = tip;
    if (p !== undefined) this.el.loadbar.style.width = (p * 100).toFixed(0) + '%';
  }
  // ---------------------------------------------------------------- name tags (screen space)
  setTags(list) {
    const seen = new Set();
    for (const t of list) {
      let d = this.tags.get(t.id);
      if (!d) { d = document.createElement('div'); d.className = 'tag'; this.el.tags.appendChild(d); this.tags.set(t.id, d); }
      seen.add(t.id);
      if (d._n !== t.name + t.cls) { d._n = t.name + t.cls; d.textContent = t.name; d.className = 'tag ' + (t.cls || ''); }
      d.style.transform = `translate(${t.x.toFixed(0)}px,${t.y.toFixed(0)}px) translate(-50%,-100%)`;
      d.style.opacity = t.a.toFixed(2);
    }
    for (const [id, d] of this.tags) if (!seen.has(id)) { d.remove(); this.tags.delete(id); }
  }
  // ---------------------------------------------------------------- scoreboard
  scoreboard(show, roster, myId, mapName) {
    const s = this.el.scoreboard; s.classList.toggle('show', show); if (!show) return;
    const row = (p) => `<tr class="${p.id === myId ? 'me' : ''} ${p.alive ? '' : 'dead'}"><td>${p.bot ? '<i class="bot">BOT</i>' : ''}${esc(p.n)}</td><td>${p.s}</td><td>${p.k}</td><td>${p.d}</td></tr>`;
    const by = (t) => roster.filter((p) => p.team === t).sort((a, b) => b.s - a.s);
    s.innerHTML = `<div class="sbh">${esc(mapName)}</div><div class="sbc"><div><h3 class="hunters">HUNTERS</h3><table><tr><th>Name</th><th>Score</th><th>K</th><th>D</th></tr>${by(TEAM.HUNTER).map(row).join('')}</table></div><div><h3 class="props">PROPS</h3><table><tr><th>Name</th><th>Score</th><th>K</th><th>D</th></tr>${by(TEAM.PROP).map(row).join('')}</table></div></div>${by(TEAM.SPEC).length ? `<div class="sbs">Spectating: ${by(TEAM.SPEC).map((p) => esc(p.n)).join(', ')}</div>` : ''}`;
  }
  // ---------------------------------------------------------------- round end
  roundEnd(d) {
    const r = this.el.roundend;
    if (!d) { r.classList.remove('show'); return; }
    const won = d.myTeam === d.win;
    r.innerHTML = `<div class="re-card ${d.win === TEAM.HUNTER ? 'hunters' : 'props'}">
      <div class="re-title">${d.win === TEAM.HUNTER ? 'HUNTERS WIN' : 'PROPS WIN'}</div>
      <div class="re-sub">${d.myTeam === TEAM.SPEC ? 'Next round starting soon' : won ? 'Victory! Nice work.' : 'So close! Next round you swap sides.'}</div>
      ${d.mvp ? `<div class="re-mvp">★ MVP <b>${esc(d.mvp)}</b></div>` : ''}
      <div class="re-xp"><div class="re-row"><span>Round score</span><b>+${d.score}</b></div><div class="re-row"><span>XP</span><b>+${d.xp}</b></div><div class="re-row"><span>Coins</span><b>+${d.coins}</b></div>
      <div class="lvl"><span>LVL ${d.level}</span><div class="xpbar"><i style="width:${(d.xpPct * 100).toFixed(0)}%"></i></div></div></div>
      ${d.levels ? `<div class="re-lvlup">LEVEL UP! → ${d.level}</div>` : ''}
      ${d.canDouble ? '<button class="btn gold" id="dblxp">▶ Watch ad: DOUBLE XP</button>' : ''}
      <div class="re-next">${d.last ? 'Map vote next…' : 'Next round: teams swap!'}</div></div>`;
    r.classList.add('show');
    const b = r.querySelector('#dblxp'); if (b && d.onDouble) b.onclick = () => { b.disabled = true; b.textContent = 'Loading ad…'; d.onDouble((ok) => { b.textContent = ok ? 'XP doubled!' : 'No ad available'; }); };
  }
  // ---------------------------------------------------------------- vote
  vote(opts, counts, mine, names, onVote) {
    const v = this.el.vote;
    if (!opts) { v.classList.remove('show'); return; }
    v.classList.add('show');
    if (v._opts !== opts.join()) {
      v._opts = opts.join();
      v.innerHTML = `<div class="vt">VOTE FOR THE NEXT MAP</div><div class="vopts">${opts.map((m, i) => `<button class="vopt" data-m="${m}"><div class="vnum">${i + 1}</div><div class="vname">${esc(names[m] || m)}</div><div class="vc">0</div></button>`).join('')}</div><div class="vh">Click or press 1 · 2 · 3</div>`;
      for (const b of v.querySelectorAll('.vopt')) b.onclick = () => onVote(b.dataset.m);
    }
    v.querySelectorAll('.vopt').forEach((b, i) => { b.querySelector('.vc').textContent = counts[i] || 0; b.classList.toggle('mine', b.dataset.m === mine); });
  }
  // ---------------------------------------------------------------- taunt menu
  _buildTauntMenu() {
    const t = this.el.tauntmenu;
    t.innerHTML = `<div class="tmt">TAUNTS</div>` + TAUNTS.slice(0, 9).map((x, i) => `<div class="tm" data-i="${i}"><kbd>${i + 1}</kbd>${esc(x.name)}</div>`).join('') + '<div class="tmh">Release T or press a number</div>';
    for (const d of t.querySelectorAll('.tm')) d.onmousedown = (e) => { e.stopPropagation(); this.onTaunt && this.onTaunt(+d.dataset.i); };
  }
  tauntMenu(on) { this.el.tauntmenu.classList.toggle('show', on); }
  // ---------------------------------------------------------------- hunters' ready room
  locker(d) {
    const b = this.el.lockerbox;
    if (!d) { b.classList.remove('show'); this._lk = null; return; }
    b.classList.add('show');
    const html = `<div class="lkt">READY ROOM</div><div class="lkn ${d.secs <= 5 ? 'hot' : ''}">RELEASED IN <b>${d.secs}</b></div><div class="lks">Range score <b>${d.score}</b>${d.best ? ` · best <b>${d.best}</b>` : ''}</div><div class="lkh"><kbd>C</kbd> customize · <kbd>F</kbd> spin · <kbd>V</kbd> inspect · shoot the targets!</div>`;
    if (html !== this._lk) { this._lk = html; b.innerHTML = html; }
  }
  // d: { cats:[{k,label}], cat, items:[{name, sw:[a,b] | icon, own, eq, price}], idx, coins } or null
  dressing(d) {
    const el = this.el.dress;
    if (!d) { el.classList.remove('show'); this._dr = null; return; }
    el.classList.add('show');
    const it = d.items[d.idx];
    const html = `<div class="drt">CUSTOMIZE</div>
      <div class="drc">${d.cats.map((c, i) => `<span class="${i === d.cat ? 'on' : ''}">${c.label}</span>`).join('')}</div>
      <div class="drname"><i>◀</i><b>${esc(it.name)}</b><i>▶</i></div>
      <div class="drgrid">${d.items.map((x, i) => `<div class="dri ${i === d.idx ? 'cur' : ''} ${x.eq ? 'eq' : ''} ${x.own ? '' : 'lock'}">${x.icon ? `<span class="ic">${x.icon}</span>` : `<span class="sw" style="background:linear-gradient(135deg, ${x.sw[0]} 55%, ${x.sw[1]} 55%)"></span>`}</div>`).join('')}</div>
      <div class="drst">${it.eq ? '<span class="ok">✔ EQUIPPED</span>' : it.own ? '<kbd>Space</kbd> Equip' : `<kbd>Space</kbd> Buy for <b class="${d.coins >= it.price ? 'ok' : 'no'}">🪙 ${it.price}</b>`}</div>
      <div class="drco">You have 🪙 <b>${d.coins}</b></div>
      <div class="drh"><kbd>A</kbd><kbd>D</kbd> browse · <kbd>W</kbd><kbd>S</kbd> category · mouse to turn · <kbd>C</kbd> done</div>`;
    if (html !== this._dr) { this._dr = html; el.innerHTML = html; }
  }
  update(dt) {
  }
}
export { esc };
