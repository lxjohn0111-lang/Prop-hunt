// Model cache: builds a prop's geometry once (client + server; server only needs sizes).
import { PROPS } from '../shared/props/index.js';
import { ModelBuilder } from './builder.js';
import { hashStr, mulberry32 } from '../shared/rng.js';
import { propHp } from '../shared/constants.js';

const cache = new Map();
export function getModel(type) {
  let m = cache.get(type);
  if (m) return m;
  const d = PROPS[type];
  if (!d) throw new Error('unknown prop ' + type);
  const b = new ModelBuilder(hashStr(type));
  const rng = mulberry32(hashStr(type) ^ 0x9e3779b9);
  d.build(b, rng);
  m = b.finish({ ao: d.ao !== false && !d.wall });
  m.def = d;
  const [w, h, dd] = m.size;
  m.hp = d.hp ?? propHp(m.size);
  const foot = Math.max(w, dd);
  m.solid = d.solid ?? ((foot >= 0.6 && h >= 0.4) || (h >= 1.0 && foot >= 0.3));
  m.push = d.push ?? (!m.solid && !d.deco);
  m.mass = Math.max(0.3, w * h * dd * 60);
  cache.set(type, m);
  return m;
}
export function getPropInfo(type) {
  const m = getModel(type);
  return { type, name: m.def.name, size: m.size, hp: m.hp, solid: m.solid, push: m.push, deco: m.def.deco, wall: m.def.wall, mass: m.mass };
}
export function dropGeometry(type) { const m = cache.get(type); if (m) { m.geo && m.geo.dispose(); m.glass && m.glass.dispose(); m.geo = null; m.glass = null; } }
