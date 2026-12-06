// Builds the collision World (+ optional nav grid) for a map. Shared by server, client and tools.
import { World } from './collision.js';
import { NavGrid } from './nav.js';

export function buildWorld(map) {
  const w = new World();
  for (const b of map.boxes) if (b.solid) w.addStatic(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, b.noRay ? { noRay: true } : undefined);
  for (const p of map.props) {
    const [sx, sy, sz] = p.info.size;
    w.addProp({ id: p.id, type: p.type, x: p.x, y: p.y, z: p.z, yaw: p.yaw, hw: sx / 2, h: sy, hd: sz / 2, solid: !!(p.info.solid || p.fixed), fixed: !!p.fixed, home: [p.x, p.y, p.z, p.yaw] });
  }
  w.minY = map.killY ?? -30;
  return w;
}

const navCache = new Map();
export function buildNav(map, world) {
  let nav = navCache.get(map.id);
  if (nav) return nav;
  nav = new NavGrid(world, map.bounds); nav.build(); nav.computeComponents();
  nav.setMainFrom([...map.spawns.prop, ...map.spawns.hunter]);
  navCache.set(map.id, nav);
  return nav;
}
