// Builds every prop in Node and prints stats (tris, size, flags). Flags problems.
import { PROPS } from '../src/shared/props/index.js';
import { getModel } from '../src/engine/models.js';
const warn = console.warn; const missing = new Set();
console.warn = (...a) => { if (String(a[0]).startsWith('missing label')) missing.add(a[1]); else warn(...a); };
let total = 0, n = 0; const byTag = {};
const rows = [];
for (const id of Object.keys(PROPS)) {
  try {
    const m = getModel(id);
    n++; total += m.tris;
    for (const t of m.def.tags) byTag[t] = (byTag[t] || 0) + 1;
    const [w, h, d] = m.size;
    const flag = [];
    if (m.tris > 6000) flag.push('HEAVY');
    if (Math.max(w, h, d) > 6) flag.push('BIG');
    if (!isFinite(w + h + d)) flag.push('NAN');
    rows.push(`${id.padEnd(24)} ${String(m.tris).padStart(6)}  ${w.toFixed(2)}x${h.toFixed(2)}x${d.toFixed(2)} hp${m.hp} ${m.solid ? 'S' : ''}${m.push ? 'P' : ''}${m.def.deco ? 'D' : ''} ${flag.join(',')}`);
  } catch (e) { rows.push(`${id} ERROR ${e.message}`); }
}
if (process.argv.includes('-v')) console.log(rows.join('\n'));
else console.log(rows.filter((r) => /ERROR|HEAVY|BIG|NAN/.test(r)).join('\n'));
console.log('props', n, 'avg tris', Math.round(total / n), 'missing labels', [...missing]);
console.log(byTag);
