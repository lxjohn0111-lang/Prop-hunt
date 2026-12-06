// Builds every map in Node: stats + sanity checks (spawns free, nav coverage, props floating)
import { buildMap, MAP_IDS } from '../src/shared/maps/index.js';
import { World } from '../src/shared/collision.js';
import { NavGrid } from '../src/shared/nav.js';
const only = process.argv[2];
for (const id of MAP_IDS) {
  if (only && id !== only) continue;
  const t0 = Date.now();
  const m = buildMap(id);
  const w = new World();
  for (const b of m.boxes) if (b.solid) w.addStatic(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1);
  m.props.forEach((p, i) => { const [sx, sy, sz] = p.info.size; w.addProp({ id: i, type: p.type, x: p.x, y: p.y, z: p.z, yaw: p.yaw, hw: sx / 2, h: sy, hd: sz / 2, solid: p.info.solid || p.fixed }); });
  const nav = new NavGrid(w, m.bounds); nav.build(); nav.computeComponents();
  let walk = 0; for (let i = 0; i < nav.h.length; i++) if (!Number.isNaN(nav.h[i])) walk++;
  const bad = [];
  for (const team of ['hunter', 'prop']) for (const s of m.spawns[team]) {
    if (!w.isFree(s[0], s[1] + 0.05, s[2], 0.3, 1.75)) bad.push(team + ' spawn blocked ' + s.map((v) => v.toFixed(1)));
    const [ix, iz] = nav.toCell(s[0], s[2]); const c = nav.comp[nav.idx(ix, iz)];
    if (c !== nav.mainComp) bad.push(team + ' spawn off main nav comp ' + s.map((v) => v.toFixed(1)) + ' comp ' + c);
  }
  // floating props: nothing under the prop's center
  let floating = 0;
  for (const p of m.props) { if (p.fixed || p.y < 0.05) continue; const g = Math.max(w.groundHeight(p.x, p.y + 0.02, p.z, 0.05, { props: false }), ...m.props.filter((q) => q !== p && q.y + q.info.size[1] <= p.y + 0.02 && p.x >= q.ax0 && p.x <= q.ax1 && p.z >= q.az0 && p.z <= q.az1).map((q) => q.y + q.info.size[1])); if (p.y - g > 0.05) { floating++; if (floating < 6) bad.push('floating ' + p.type + ' y=' + p.y.toFixed(2) + ' ground=' + g.toFixed(2) + ' at ' + p.x.toFixed(1) + ',' + p.z.toFixed(1)); } }
  console.log(`${id.padEnd(10)} boxes ${m.boxes.length} props ${m.props.length} (palette ${m.palette.length}) lights ${m.lights.length} walk ${walk} cells, mainComp ${nav.mainComp} floating ${floating}  ${Date.now() - t0}ms`);
  for (const b of bad) console.log('   ! ' + b);
}
