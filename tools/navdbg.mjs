// ASCII map of nav components for a map: node tools/navdbg.mjs house [step] [layer]
import { buildMap } from '../src/shared/maps/index.js';
import { buildWorld, buildNav } from '../src/shared/mapworld.js';
const m = buildMap(process.argv[2] || 'house');
const nav = buildNav(m, buildWorld(m));
const ch = '.abcdefghijklmnopqrstuvwxyz0123456789';
const step = +(process.argv[3] || 2), layer = process.argv[4];
for (let iz = 0; iz < nav.nz; iz += step) {
  let line = '';
  for (let ix = 0; ix < nav.nx; ix += step) {
    const c = nav.idx(ix, iz); let s = ' ';
    for (let l = nav.L - 1; l >= 0; l--) { if (layer !== undefined && +layer !== l) continue; const k = l * nav.N + c; if (Number.isNaN(nav.h[k])) continue; const cc = nav.comp[k]; s = cc === nav.mainComp ? (l ? '%' : '#') : ch[(cc % 36 + 36) % 36]; break; }
    line += s;
  }
  console.log(line);
}
console.log('bounds', m.bounds, '#=main ground  %=main upper layer');
