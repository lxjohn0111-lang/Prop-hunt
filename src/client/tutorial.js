// Interactive first-rounds tutorial: one short line at a time, shown when it is relevant and
// ticked off by doing the thing (or after a few seconds, so it never nags).
import { TEAM } from '../shared/constants.js';
import { Profile, saveProfile } from './progress.js';

const k = (key, glyph) => (touch) => (touch ? `<span class="g">${glyph}</span>` : `<kbd>${key}</kbd>`);
const isProp = (g) => g.me.alive && g.me.team === TEAM.PROP;
const isHunter = (g) => g.me.alive && g.me.team === TEAM.HUNTER;
const inRoom = (g) => isHunter(g) && g._inLocker() && (g.phase === 'load' || g.phase === 'hide');

// order matters: the first step that is not done and applies right now is shown
const STEPS = [
  // props (also taught during the warm-up lobby)
  { id: 'aim', when: (g) => isProp(g) && ['lobby', 'hide'].includes(g.phase), doneIf: (g) => !!g.target, max: 12, text: () => '👀 Aim at an object' },
  { id: 'become', when: (g) => isProp(g) && ['lobby', 'hide', 'hunt'].includes(g.phase) && !!g.target, max: 12, hl: 'KeyE', text: (t) => `${k('E', '✋')(t)} Become it!` },
  { id: 'hide', when: (g) => isProp(g) && g.phase === 'hide' && g.tl < 20, max: 6, text: () => '🤫 Hide before they come!' },
  { id: 'freeze', when: (g) => isProp(g) && g.phase === 'hunt', max: 4, text: () => '🧊 Freeze!' },
  { id: 'taunt', when: (g) => isProp(g) && g.phase === 'hunt' && g.now - g.huntStart > 14, max: 7, hl: 'KeyF', text: (t) => `${k('F', '♪')(t)} Taunt = points` },
  // hunters: ready room, then the hunt
  { id: 'wait', when: inRoom, max: 3.2, text: () => '🙈 Props are hiding…' },
  { id: 'dress', when: (g) => inRoom(g) && !g.dress, max: 7, hl: 'KeyC', text: (t) => (t ? '<span class="g">👕</span> Dress up!' : '<kbd>C</kbd> Dress up 👕') },
  { id: 'range', when: (g) => inRoom(g) && g.phase === 'hide' && !g.dress && g.tl > 4, max: 8, hl: 'Mouse0', text: () => '🎯 Shoot the targets' },
  { id: 'find', when: (g) => isHunter(g) && g.phase === 'hunt', max: 6, text: () => '🔍 Shoot the fake objects!' },
  // shown only when it happens
  { id: 'miss', forceOnly: true, max: 2.8, text: () => '❌ Misses hurt you!' },
];
// actions that tick steps off whenever they happen
const EV_DONE = { disguise: ['aim', 'become'], taunt: ['taunt'], dress: ['dress'], range: ['range'], kill: ['find'] };

export class Tutorial {
  constructor(hud, input) { this.hud = hud; this.input = input; this.cur = null; this.t = 0; this.gap = 0; }
  get showing() { return !!this.cur; }
  _done(id) { return !!Profile.tutorialDone[id]; }
  _finish(id) { if (!Profile.tutorialDone[id]) { Profile.tutorialDone[id] = true; saveProfile(); } }
  event(name) {
    for (const id of EV_DONE[name] || []) { this._finish(id); if (this.cur === id) { this.cur = null; this.gap = 0.5; } }
    if (name === 'penalty' && !this._done('miss')) { this.cur = 'miss'; this.t = 0; }
  }
  update(g, dt) {
    if (g.attract || !g.net || g.menuOpen() || g.dress) { this._show(null); return; }
    let st = this.cur ? STEPS.find((s) => s.id === this.cur) : null;
    if (st) {
      this.t += dt;
      if ((st.doneIf && st.doneIf(g)) || this.t >= st.max) { this._finish(st.id); st = null; this.cur = null; this.gap = 0.6; }
      else if (!st.forceOnly && !st.when(g)) { st = null; this.cur = null; }
    }
    if (!st) {
      if (this.gap > 0) this.gap -= dt;
      else {
        st = STEPS.find((s) => !s.forceOnly && !this._done(s.id) && s.when(g)) || null;
        if (st) { this.cur = st.id; this.t = 0; }
      }
    }
    this._show(st, g);
  }
  _show(st) {
    const touch = this.input.isTouch;
    this.hud.tut(st ? st.text(touch) : null);
    this.input.highlight(st && touch ? st.hl || null : null);
  }
}
