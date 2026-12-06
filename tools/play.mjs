// Headless gameplay smoke test: boots the real game, fakes pointer lock, plays a scripted sequence and
// takes screenshots along the way.  usage: node tools/play.mjs [url] [outDir] [script]
//   script: comma list of steps  wait:ms | shot:name | key:Code:ms | down:Code | up:Code | look:dx:dy | click | eval:js
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [url = 'http://localhost:5173/?server=off', out = '/tmp/pp', script = 'wait:3000,shot:boot'] = process.argv.slice(2);
const fs = await import('fs'); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => { if (m.type() !== 'debug') logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}\n${e.stack}`));
const t0 = Date.now();
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
try { await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 }); } catch (e) { logs.push('timeout waiting for __ready'); }
logs.push(`ready after ${Date.now() - t0}ms`);
await page.evaluate(() => { window.__game.input.forceLock = true; });
for (const step of script.split(',')) {
  const [k, a, b] = step.split(':');
  if (k === 'wait') await page.waitForTimeout(+a);
  else if (k === 'shot') { await page.screenshot({ path: `${out}/${a}.png` }); logs.push(`shot ${a} t=${((Date.now() - t0) / 1000).toFixed(1)}s phase=${await page.evaluate(() => window.__game.phase + ' tl=' + window.__game.tl.toFixed(1) + ' team=' + window.__game.me.team + ' alive=' + window.__game.me.alive + ' map=' + window.__game.mapId)}`); }
  else if (k === 'key') { await page.keyboard.down(a); await page.waitForTimeout(+(b || 80)); await page.keyboard.up(a); }
  else if (k === 'down') await page.keyboard.down(a);
  else if (k === 'up') await page.keyboard.up(a);
  else if (k === 'look') await page.evaluate(([x, y]) => { window.__game.input.dx += x; window.__game.input.dy += y; }, [+a, +b]);
  else if (k === 'click') await page.evaluate(() => { const i = window.__game.input; i.m0 = true; i.m0hit = true; setTimeout(() => { i.m0 = false; }, 120); });
  else if (k === 'hold') await page.evaluate((ms) => { const i = window.__game.input; i.m0 = true; i.m0hit = true; setTimeout(() => { i.m0 = false; }, ms); }, +a);
  else if (k === 'aim') logs.push('aim: ' + await page.evaluate((what) => {
    const g = window.__game, b = g.body, cam = g.camera.position;
    let best = null, bd = 1e9;
    if (what === 'prop') { for (const wp of g.world.props) { if (!wp || !g.palette.has(wp.type) || wp.type === g.me.dis) continue; const d = Math.hypot(wp.x - b.x, wp.z - b.z); if (d < bd && d > 0.6 && Math.abs(wp.y - b.y) < 1.2) { bd = d; best = { x: wp.x, y: wp.y + wp.h * 0.5, z: wp.z, n: wp.type }; } } }
    else { for (const e of g.ents.values()) { if (!e.alive || e.team !== 2 || !e.obj || e.id === g.myId) continue; const p = e.obj.position; const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < bd) { bd = d; best = { x: p.x, y: p.y + 0.3, z: p.z, n: e.dis }; } } if (best && what === 'tp') { b.x = best.x + 1.6; b.z = best.z; b.y = best.y; const rp = g.net.room && g.net.room.players.get(g.myId); if (rp) { rp.x = b.x; rp.y = b.y; rp.z = b.z; } } }
    if (!best) return 'none';
    const dx = best.x - cam.x, dy = best.y - cam.y, dz = best.z - cam.z;
    g.yaw = Math.atan2(-dx, -dz); g.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    return best.n + ' d=' + bd.toFixed(2);
  }, a));
  else if (k === 'evalfile') logs.push('evalfile: ' + JSON.stringify(await page.evaluate(fs.readFileSync(a, 'utf8'))));
  else if (k === 'eval') logs.push('eval: ' + JSON.stringify(await page.evaluate(decodeURIComponent(a))));
}
console.log(logs.slice(0, 60).join('\n'));
await browser.close();
