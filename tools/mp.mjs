// Two real browser clients against the Node server: both should land in the same room and see each other.
// usage: node tools/mp.mjs [url] [outDir]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [url = 'http://localhost:8080/?q=low', out = '/tmp/pp-mp'] = process.argv.slice(2);
const fs = await import('fs'); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pages = [];
for (let i = 0; i < 2; i++) {
  const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', (e) => console.log(`[p${i} pageerror] ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/TUNNEL|Failed to load resource/.test(m.text())) console.log(`[p${i}] ${m.text()}`); });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  await p.evaluate(() => { window.__game.input.forceLock = true; });
  pages.push(p);
}
const info = async (p) => p.evaluate(() => { const g = window.__game; return { id: g.myId, room: g.roomId, offline: g.net.offline, phase: g.phase, tl: +g.tl.toFixed(1), map: g.mapId, ents: g.ents.size, roster: [...g.roster.values()].map((r) => r.n + (r.bot ? '(bot)' : '')).join(', ') }; });
console.log('p0', JSON.stringify(await info(pages[0])));
console.log('p1', JSON.stringify(await info(pages[1])));
await pages[1].keyboard.down('KeyW'); await pages[1].waitForTimeout(1200); await pages[1].keyboard.up('KeyW');
await pages[0].waitForTimeout(1500);
await pages[0].screenshot({ path: `${out}/mp0.png` });
await pages[0].waitForTimeout(12000);
console.log('p0 later', JSON.stringify(await info(pages[0])));
console.log('p1 later', JSON.stringify(await info(pages[1])));
await pages[0].screenshot({ path: `${out}/mp0b.png` });
await pages[1].screenshot({ path: `${out}/mp1b.png` });
await browser.close();
