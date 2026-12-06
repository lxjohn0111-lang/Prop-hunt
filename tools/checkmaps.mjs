// Builds every map in Node: stats + sanity checks (spawns free, nav coverage, props floating)
import { buildMap, MAP_IDS } from '../src/shared/maps/index.js';
import { buildWorld, buildNav } from '../src/shared/mapworld.js';
const only = process.argv[2];
for (const id of MAP_IDS) {
  if (only && id !== only) continue;
  const t0 = Date.now();
  const m = buildMap(id);
  const w = buildWorld(m);
  const nav = buildNav(m, w);
  let walk = 0, layered = 0; for (let i = 0; i < nav.h.length; i++) if (!Number.isNaN(nav.h[i])) { walk++; if (i >= nav.N) layered++; }
  const bad = [];
  for (const team of ['hunter', 'prop']) for (const s of m.spawns[team]) {
    if (!w.isFree(s[0], s[1] + 0.05, s[2], 0.3, 1.75)) bad.push(team + ' spawn blocked ' + s.map((v) => v.toFixed(1)));
    const n = nav.nodeAt(s[0], s[1], s[2], false);
    if (n < 0 || nav.comp[n] !== nav.mainComp) bad.push(team + ' spawn off main nav comp ' + s.map((v) => v.toFixed(1)) + ' comp ' + (n < 0 ? -1 : nav.comp[n]));
  }
  // props a bot can't reach (palette props outside the main component) — informational
  let unreachable = 0;
  for (const p of m.props) { if (p.fixed) continue; const n = nav.nearestNode(p.x, p.y, p.z, 1.5); if (n < 0) unreachable++; }
  let floating = 0;
  for (const p of m.props) { if (p.fixed || p.y < 0.05) continue; const g = Math.max(w.groundHeight(p.x, p.y + 0.02, p.z, 0.05, { props: false }), ...m.props.filter((q) => q !== p && q.y + q.info.size[1] <= p.y + 0.02 && p.x >= q.ax0 && p.x <= q.ax1 && p.z >= q.az0 && p.z <= q.az1).map((q) => q.y + q.info.size[1])); const under = m.props.some((q) => q !== p && p.x >= q.ax0 && p.x <= q.ax1 && p.z >= q.az0 && p.z <= q.az1 && q.y < p.y && q.y + q.info.size[1] > p.y); if (!under && p.y - g > 0.05) { floating++; if (floating < 6) bad.push('floating ' + p.type + ' y=' + p.y.toFixed(2) + ' ground=' + g.toFixed(2) + ' at ' + p.x.toFixed(1) + ',' + p.z.toFixed(1)); } }
  console.log(`${id.padEnd(10)} boxes ${m.boxes.length} props ${m.props.length} (pal ${m.palette.length}) lights ${m.lights.length} walk ${walk} (+${layered} upper) main ${nav.walkable.length} unreach ${unreachable} floating ${floating}  ${Date.now() - t0}ms`);
  for (const b of bad) console.log('   ! ' + b);
}
