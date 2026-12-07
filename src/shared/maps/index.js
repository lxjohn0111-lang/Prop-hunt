// Map registry. buildMap(id) -> finished MapKit (deterministic: same on server and client)
import { MapKit } from './mapkit.js';
import { addLocker } from './locker.js';
import office from './office.js';
import house from './house.js';
import market from './market.js';
import warehouse from './warehouse.js';
import school from './school.js';
import diner from './diner.js';
import toys from './toys.js';
import camp from './camp.js';
import pirate from './pirate.js';
import space from './space.js';
import manor from './manor.js';
import museum from './museum.js';
import lobby from './lobby.js';

export const MAP_DEFS = [office, house, market, warehouse, school, diner, toys, camp, pirate, space, manor, museum, lobby];
export const MAP_IDS = MAP_DEFS.map((d) => d.id);
export const PLAY_MAPS = MAP_DEFS.filter((d) => !d.lobby).map((d) => d.id);
export const LOBBY_MAP = 'lobby';
const cache = new Map();
export function buildMap(id) {
  if (cache.has(id)) return cache.get(id);
  const def = MAP_DEFS.find((d) => d.id === id);
  if (!def) throw new Error('unknown map ' + id);
  const m = new MapKit(def);
  def.build(m);
  if (!def.lobby) addLocker(m);
  m.finish();
  cache.set(id, m);
  return m;
}
export function mapInfo(id) { const d = MAP_DEFS.find((x) => x.id === id); return d ? { id: d.id, name: d.name, desc: d.desc } : null; }
