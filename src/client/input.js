// Keyboard + mouse (pointer lock) + touch controls. Touch maps onto the same virtual key codes.
export const touchDevice = () => matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches);
export class Input {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.keys = new Set(); this.hits = new Set();
    this.dx = 0; this.dy = 0; this.wheel = 0;
    this.m0 = false; this.m2 = false; this.m0hit = false; this.m2hit = false;
    this.enabled = true;
    this.soft = false; this.softOn = false; this.everLocked = false;
    // touch controls: CrazyGames' own device detection when available (a touchscreen laptop is still a desktop),
    // else the primary pointer
    this.isTouch = typeof opts.touch === 'boolean' ? opts.touch : touchDevice();
    this.move = { x: 0, y: 0 };
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'Escape' && this.soft && this.softOn) { this._setSoft(false); return; }
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code) && this.enabled) e.preventDefault();
      this.keys.add(e.code); this.hits.add(e.code);
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    addEventListener('blur', () => { this.keys.clear(); this.m0 = this.m2 = false; if (this.soft) this._setSoft(false); });
    canvas.addEventListener('mousedown', (e) => {
      if (this.uiMode) { this.dragging = true; return; } // free cursor (customizing): drag to turn the camera
      if (!this.locked && !this.isTouch) { this.requestLock(); return; }
      if (e.button === 0) { this.m0 = true; this.m0hit = true; } if (e.button === 2) { this.m2 = true; this.m2hit = true; }
    });
    addEventListener('mouseup', (e) => { this.dragging = false; if (e.button === 0) this.m0 = false; if (e.button === 2) this.m2 = false; });
    addEventListener('mousemove', (e) => {
      if (this.uiMode) { if (this.dragging) { this.dx += e.movementX || 0; this.dy += e.movementY || 0; } return; }
      if (this.locked) { this.dx += e.movementX || 0; this.dy += e.movementY || 0; }
    });
    addEventListener('wheel', (e) => { if (this.locked) this.wheel += Math.sign(e.deltaY); }, { passive: true });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement === this.canvas) this.everLocked = true; if (!this.locked) { this.keys.clear(); this.m0 = this.m2 = false; this.onUnlock && this.onUnlock(); } else this.onLock && this.onLock(); });
    if (this.isTouch) { this._touchUI(); document.body.classList.add('touch'); }
  }
  get locked() { return document.pointerLockElement === this.canvas || this.isTouch || !!this.forceLock || (this.soft && this.softOn) || !!this.uiMode; }
  // free the mouse cursor for an on-screen panel without pausing the game (desktop customizing)
  setUI(on) {
    if (this.isTouch || !!this.uiMode === on) return;
    if (on) {
      this.uiMode = true; this.m0 = this.m2 = false; document.body.classList.add('uimode');
      if (this.soft) { this.softOn = false; document.body.classList.remove('softlock'); }
      if (document.pointerLockElement) document.exitPointerLock();
    } else {
      this.uiMode = false; this.dragging = false; document.body.classList.remove('uimode');
      this.requestLock();
    }
  }
  // tutorial: pulse a touch button ('KeyE', 'KeyF', 'Mouse0', 'KeyC', ...) or none
  highlight(k) {
    if (!this.touchRoot || this._hl === k) return; this._hl = k;
    for (const b of this.touchRoot.querySelectorAll('.tb')) b.classList.toggle('hl', !!k && b.dataset.k === k);
  }
  setTouchFlag(name, on) { if (this.touchRoot) this.touchRoot.dataset[name] = on ? '1' : '0'; }
  requestLock() {
    if (this.isTouch) return;
    if (this.soft) { this._setSoft(true); return; }
    const plain = () => { try { const q = this.canvas.requestPointerLock(); if (q && q.catch) q.catch(() => { /* handled by the timeout below */ }); } catch (e) { /* */ } };
    try { const p = this.canvas.requestPointerLock({ unadjustedMovement: true }); if (p && p.catch) p.catch(plain); } catch (e) { plain(); }
    // embedded in a frame that refuses pointer lock (sandboxed iframe): steer with plain mouse movement instead
    clearTimeout(this._lockTo);
    this._lockTo = setTimeout(() => { if (!this.everLocked && document.pointerLockElement !== this.canvas) { this.soft = true; this._setSoft(true); } }, 700);
  }
  _setSoft(on) {
    if (this.softOn === on) return;
    this.softOn = on; document.body.classList.toggle('softlock', on);
    if (on) this.onLock && this.onLock(); else { this.keys.clear(); this.m0 = this.m2 = false; this.onUnlock && this.onUnlock(); }
  }
  exitLock() { if (document.pointerLockElement) document.exitPointerLock(); if (this.soft) this._setSoft(false); }
  down(c) { return this.enabled && this.keys.has(c); }
  hit(c) { return this.enabled && this.hits.has(c); }
  look() { const r = { x: this.dx, y: this.dy }; this.dx = 0; this.dy = 0; return r; }
  endFrame() { this.hits.clear(); this.m0hit = false; this.m2hit = false; this.wheel = 0; }
  axes() {
    if (!this.enabled) return { f: 0, r: 0 };
    let f = (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.keys.has('KeyZ') ? 1 : 0) - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    let r = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.keys.has('KeyQ') && false ? 1 : 0);
    if (this.isTouch && (this.move.x || this.move.y)) { f = -this.move.y; r = this.move.x; }
    return { f, r };
  }

  // ---------------------------------------------------------------- touch
  _touchUI() {
    const root = document.createElement('div'); root.id = 'touch'; document.body.appendChild(root);
    root.innerHTML = `<div class="tz-move"><div class="tz-base"><div class="tz-knob"></div></div></div><div class="tz-look"></div>
      <div class="tb tb-fire" data-k="Mouse0">●</div><div class="tb tb-jump" data-k="Space">⤒</div><div class="tb tb-use" data-k="KeyE">✋</div>
      <div class="tb tb-taunt" data-k="KeyF">♪</div><div class="tb tb-alt" data-k="KeyG">✦</div><div class="tb tb-reload" data-k="KeyR">⟳</div><div class="tb tb-swap" data-k="KeyQ">⇄</div><div class="tb tb-menu" data-k="Escape">☰</div><div class="tb tb-dress" data-k="KeyC">👕</div>`;
    this.touchRoot = root;
    const base = root.querySelector('.tz-base'), knob = root.querySelector('.tz-knob'), mz = root.querySelector('.tz-move'), lz = root.querySelector('.tz-look');
    let mid = null, mcx = 0, mcy = 0; const lookT = new Map();
    mz.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; mid = t.identifier; mcx = t.clientX; mcy = t.clientY; base.style.left = (mcx - 60) + 'px'; base.style.top = (mcy - 60) + 'px'; base.classList.add('on'); e.preventDefault(); }, { passive: false });
    const mmove = (e) => { for (const t of e.changedTouches) if (t.identifier === mid) { let x = (t.clientX - mcx) / 50, y = (t.clientY - mcy) / 50; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.move.x = x; this.move.y = y; knob.style.transform = `translate(${x * 40}px,${y * 40}px)`; } e.preventDefault(); };
    const mend = (e) => { for (const t of e.changedTouches) if (t.identifier === mid) { mid = null; this.move.x = this.move.y = 0; knob.style.transform = ''; base.classList.remove('on'); } };
    mz.addEventListener('touchmove', mmove, { passive: false }); mz.addEventListener('touchend', mend); mz.addEventListener('touchcancel', mend);
    lz.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) lookT.set(t.identifier, [t.clientX, t.clientY]); e.preventDefault(); }, { passive: false });
    lz.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { const p = lookT.get(t.identifier); if (!p) continue; this.dx += (t.clientX - p[0]) * 2.2; this.dy += (t.clientY - p[1]) * 2.2; p[0] = t.clientX; p[1] = t.clientY; } e.preventDefault(); }, { passive: false });
    const lend = (e) => { for (const t of e.changedTouches) lookT.delete(t.identifier); };
    lz.addEventListener('touchend', lend); lz.addEventListener('touchcancel', lend);
    // a thumb held on an action button (fire above all) keeps steering the camera when it slides,
    // so a player can hold fire and aim with the same thumb; a small dead zone keeps the press itself steady
    const drag = new Map();
    for (const b of root.querySelectorAll('.tb')) {
      const k = b.dataset.k, steer = k !== 'Escape' && k !== 'KeyC';
      b.addEventListener('touchstart', (e) => {
        e.preventDefault(); e.stopPropagation(); b.classList.add('on');
        if (k === 'Mouse0') { this.m0 = true; this.m0hit = true; } else { this.keys.add(k); this.hits.add(k); }
        if (steer) for (const t of e.changedTouches) drag.set(t.identifier, { x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, live: false });
      }, { passive: false });
      if (steer) b.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          const d = drag.get(t.identifier); if (!d) continue;
          if (!d.live) { if (Math.hypot(t.clientX - d.sx, t.clientY - d.sy) < 7) continue; d.live = true; d.x = t.clientX; d.y = t.clientY; continue; }
          this.dx += (t.clientX - d.x) * 2.2; this.dy += (t.clientY - d.y) * 2.2; d.x = t.clientX; d.y = t.clientY;
        }
      }, { passive: false });
      const up = (e) => { e.preventDefault(); b.classList.remove('on'); if (k === 'Mouse0') this.m0 = false; else this.keys.delete(k); for (const t of e.changedTouches) drag.delete(t.identifier); };
      b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
    }
  }
  setTouchMode(team) { if (this.touchRoot) this.touchRoot.dataset.team = team; }
}
