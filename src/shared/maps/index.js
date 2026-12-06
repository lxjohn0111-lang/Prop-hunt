// Map registry. buildMap(id) -> finished MapKit (deterministic: same on server and client)
import { MapKit } from './mapkit.js';
import office from './office.js';

export const MAP_DEFS = [office];
export const MAP_IDS = MAP_DEFS.map((d) => d.id);
const cache = new Map();
export function buildMap(id) {
  if (cache.has(id)) return cache.get(id);
  const def = MAP_DEFS.find((d) => d.id === id);
  if (!def) throw new Error('unknown map ' + id);
  const m = new MapKit(def);
  def.build(m);
  m.finish();
  cache.set(id, m);
  return m;
}
export function mapInfo(id) { const d = MAP_DEFS.find((x) => x.id === id); return d ? { id: d.id, name: d.name, desc: d.desc } : null; }
