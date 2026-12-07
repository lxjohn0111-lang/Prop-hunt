// Prop registry + modeling helpers shared by all prop theme files.
export const PROPS = {};

// opts: { name, tags:[], deco:bool (not disguisable), solid:bool, push:bool, hp }
export function def(id, opts, build) {
  if (PROPS[id]) throw new Error('duplicate prop ' + id);
  PROPS[id] = { id, name: opts.name || title(id), tags: opts.tags || [], deco: !!opts.deco, solid: opts.solid, push: opts.push, hp: opts.hp, build, wall: !!opts.wall };
}
// a re-scaled copy of an existing prop (e.g. a normal-sized version of a Giant's Playroom toy)
export function defScaled(id, baseId, k, opts = {}) {
  const base = PROPS[baseId];
  if (!base) throw new Error('defScaled: unknown base ' + baseId);
  def(id, { name: opts.name || base.name, tags: opts.tags || base.tags, deco: base.deco, solid: opts.solid, push: opts.push, hp: opts.hp },
    (b, r) => b.at({ s: k }, () => base.build(b, r)));
}
function title(id) { return id.replace(/_\d+$/, '').split('_').map((s) => s[0].toUpperCase() + s.slice(1)).join(' '); }

// ---------------------------------------------------------------- helpers
// four legs at the corners of a w x d rectangle
export function legs4(b, w, d, h, r, o = {}) {
  const ix = w / 2 - (o.inset ?? r * 1.5), iz = d / 2 - (o.inset ?? r * 1.5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    if (o.round) b.cyl(r * (o.taper ?? 1), r, h, { x: sx * ix, y: (o.y0 || 0) + h / 2, z: sz * iz, m: o.m || 'wood', c: o.c, seg: o.seg || 10 });
    else b.box(r * 2, h, r * 2, { x: sx * ix, y: (o.y0 || 0) + h / 2, z: sz * iz, m: o.m || 'wood', c: o.c });
  }
}
// a row of drawers on the +Z face of a cabinet
export function drawers(b, x, y0, z, w, h, n, o = {}) {
  const dh = h / n;
  for (let i = 0; i < n; i++) {
    const cy = y0 + dh * (i + 0.5);
    b.box(w - 0.02, dh - 0.02, 0.02, { x, y: cy, z: z + 0.01, m: o.m || 'woodpaint', c: o.c || '#ddd' });
    if (o.handle !== false) b.box(Math.min(0.12, w * 0.3), 0.018, 0.02, { x, y: cy + dh * 0.15, z: z + 0.03, m: o.hm || 'chrome', c: o.hc || '#ccc', bevel: 0.005 });
  }
}
// books standing in a row along x starting at x0
export function bookRow(b, x0, x1, y, z, depth, rng, o = {}) {
  let x = x0;
  const maxH = o.maxH || 0.28;
  while (x < x1 - 0.03) {
    const t = 0.025 + rng() * 0.035; if (x + t > x1) break;
    const h = maxH * (0.72 + rng() * 0.28);
    const lean = rng() < 0.08 && x + t + 0.05 < x1 ? 0.18 : 0;
    const sp = Math.floor(rng() * 12);
    b.box(t, h, depth, { x: x + t / 2, y: y + h / 2, z, rz: lean, m: 'paper', c: '#e8e2d2', tex: 'spine_' + sp, texFaces: 'front', bevel: 0.003 });
    x += t + 0.002 + (lean ? 0.04 : 0);
    if (rng() < 0.05) x += 0.06;
  }
}
// a simple potted plant (used by many themes)
export function plantPot(b, rng, o = {}) {
  const pr = o.r || 0.16, ph = o.h || 0.26;
  const potC = o.potC || '#b5603a';
  b.lathe([[pr * 0.75, 0], [pr * 0.82, 0.01], [pr, ph * 0.92], [pr * 1.08, ph * 0.94], [pr * 1.08, ph], [pr * 0.95, ph]], { m: o.potM || 'ceramic', c: potC, seg: 20 });
  b.cyl(pr * 0.93, pr * 0.93, 0.02, { y: ph - 0.03, m: 'sand', c: '#4a3424', caps: 'top' });
  return ph;
}
export function leafCluster(b, rng, cx, cy, cz, n, size, col, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, el = (rng() - 0.3) * 1.1;
    const len = size * (0.7 + rng() * 0.5);
    b.sphere(len * 0.5, { x: cx + Math.cos(a) * len * 0.45, y: cy + Math.sin(el) * len * 0.4, z: cz + Math.sin(a) * len * 0.45, sx: 1, sy: 0.22, sz: 0.45, rx: el, ry: -a, rot: 'YXZ', m: 'foliage', c: col, seg: 10, vary: 0.12 });
  }
}
export const PAL = {
  wood: '#9a6a43', woodDark: '#5e3c26', woodLight: '#c9a274', walnut: '#6a432b', oak: '#b88a5a', pine: '#d7b27a',
  white: '#f1efe9', offwhite: '#e6e1d6', black: '#1d1e21', charcoal: '#2c2e33', grey: '#8a8d92', steel: '#a8adb3',
  red: '#c8423a', blue: '#3f6fb5', green: '#4d8b4a', yellow: '#efc13c', orange: '#e47a2e', teal: '#2f8f8a', pink: '#e88aa0', purple: '#7a5aa8',
  brass: '#c9a24a', chrome: '#d8dde2', leaf: '#4f8a3a', leafDark: '#2f6a2e',
};
