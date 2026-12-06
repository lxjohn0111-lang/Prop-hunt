// Headless simulation: one GameRoom with a fake human + bots, runs N seconds of game time fast.
// node tools/sim.js [seconds] [map]
import { GameRoom } from '../src/shared/game/room.js';
const secs = +(process.argv[2] || 200);
const counts = {}; const kills = []; let phases = [];
const room = new GameRoom({ out: (id, m) => {
  if (m.t === 'snap' && m.e) for (const e of m.e) {
    counts[e.k] = (counts[e.k] || 0) + 1;
    if (e.k === 'phase') phases.push(`${room.time.toFixed(1)} ${e.ph} ${e.map}`);
    if (e.k === 'kill') kills.push(`${room.time.toFixed(1)} ${e.how} ${e.id} by ${e.by}`);
    if (e.k === 'end') phases.push(`   END win=${e.win === 1 ? 'hunters' : 'props'} mvp=${e.mvp}`);
  }
} });
const human = room.addPlayer({ name: 'Tester' });
if (process.argv[3]) { room._startMatch(process.argv[3]); }
const dt = 1 / 20, t0 = Date.now();
let maxTick = 0;
for (let i = 0; i < secs * 20; i++) { const a = performance.now(); room.tick(dt); maxTick = Math.max(maxTick, performance.now() - a); }
console.log(phases.join('\n'));
console.log('kills:', kills.length, kills.slice(0, 12).join(' | '));
console.log('events:', JSON.stringify(counts));
console.log('players:', [...room.players.values()].map((p) => `${p.name}${p.bot ? '' : '*'}(${p.team}) s${p.score} k${p.kills}`).join(', '));
console.log(`sim ${secs}s in ${Date.now() - t0}ms, worst tick ${maxTick.toFixed(1)}ms`);
