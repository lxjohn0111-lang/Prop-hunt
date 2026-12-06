// Prop Panic multiplayer server: serves the built game (dist/) and hosts game rooms over WebSocket (/ws).
//   PORT=8080 node server/server.js
// Matchmaking: players are put into the fullest public room that still has space (rooms keep cycling
// lobby -> rounds -> map vote). Invite links carry a room id so friends land in the same room.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { GameRoom } from '../src/shared/game/room.js';
import { TICK_RATE, MAX_PLAYERS } from '../src/shared/constants.js';
import { MAP_IDS, buildMap } from '../src/shared/maps/index.js';
import { buildWorld, buildNav } from '../src/shared/mapworld.js';

const PORT = +(process.env.PORT || 8080);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.wasm': 'application/wasm' };

// ---- warm caches so the first match on each map doesn't stall the tick loop
const tw = Date.now();
for (const id of MAP_IDS) { const m = buildMap(id); buildNav(m, buildWorld(m)); }
console.log(`maps ready in ${Date.now() - tw}ms`);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health') { res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(JSON.stringify({ ok: true, rooms: rooms.size, players: [...rooms.values()].reduce((a, r) => a + r.humans, 0) })); return; }
  let p = path.normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
  if (!p) p = 'index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': p.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' });
    res.end(data);
  });
});

const rooms = new Map();          // id -> GameRoom
const sockets = new Map();        // `${roomId}:${playerId}` -> ws

function makeRoom(opts = {}) {
  const room = new GameRoom({ ...opts, out: (pid, msg) => { const ws = sockets.get(room.id + ':' + pid); if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); } });
  rooms.set(room.id, room);
  return room;
}
function findRoom(wanted) {
  if (wanted && rooms.has(wanted) && rooms.get(wanted).canJoin()) return rooms.get(wanted);
  let best = null;
  for (const r of rooms.values()) {
    if (r.isPrivate || !r.canJoin()) continue;
    const score = r.humans * 10 + (r.phase === 'lobby' ? 5 : r.phase === 'hide' || r.phase === 'load' ? 3 : 0);
    if (!best || score > best.s) best = { r, s: score };
  }
  return best ? best.r : makeRoom({ id: wanted && /^[a-z0-9]{4,24}$/i.test(wanted) ? wanted : undefined });
}

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });
wss.on('connection', (ws) => {
  let room = null, pid = 0, msgs = 0, windowStart = Date.now();
  ws.on('message', (data) => {
    // light flood protection
    const now = Date.now(); if (now - windowStart > 1000) { windowStart = now; msgs = 0; }
    if (++msgs > 120) return;
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'hello') {
      if (room) return;
      room = findRoom(typeof m.room === 'string' ? m.room : null);
      const p = room.addPlayer({ name: String(m.name || 'Player'), cos: m.cos && typeof m.cos === 'object' ? m.cos : {} });
      pid = p.id;
      sockets.set(room.id + ':' + pid, ws);
      room._welcome(p); // re-send now that the socket is registered
      return;
    }
    if (room && pid) room.handle(pid, m);
  });
  ws.on('close', () => {
    if (!room) return;
    sockets.delete(room.id + ':' + pid);
    room.removePlayer(pid);
    if (room.humans === 0) rooms.delete(room.id);
  });
});

// ---- simulation loop
const DT = 1 / TICK_RATE;
let acc = 0, last = performance.now();
setInterval(() => {
  const now = performance.now(); acc += Math.min(0.25, (now - last) / 1000); last = now;
  while (acc >= DT) { acc -= DT; for (const r of rooms.values()) { try { r.tick(DT); } catch (e) { console.error('room tick error', e); } } }
}, 1000 / TICK_RATE / 2);

server.listen(PORT, () => console.log(`Prop Panic server on http://localhost:${PORT}  (ws: /ws, max ${MAX_PLAYERS}/room)`));
