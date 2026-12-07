// Network transports. WsNet talks to the Node server; LocalNet runs the very same GameRoom inside the page
// (instant offline play with bots). connect() tries the server briefly and falls back to LocalNet.
import { GameRoom } from '../shared/game/room.js';
import { TICK_RATE } from '../shared/constants.js';

class BaseNet {
  constructor() { this.inbox = []; this.closed = false; this.offline = false; this.ping = 0; }
  drain() { const a = this.inbox; this.inbox = []; return a; }
}

export class LocalNet extends BaseNet {
  constructor(hello) {
    super();
    this.offline = true;
    this.room = new GameRoom({ out: (id, m) => { if (id === this.pid) this.inbox.push(m); } });
    const p = this.room.addPlayer({ name: hello.name, cos: hello.cos });
    this.pid = p.id;
    this.room._welcome(p);
    this.acc = 0; this.last = performance.now();
    this.iv = setInterval(() => this.pump(), 1000 / TICK_RATE / 2);
  }
  pump() {
    const now = performance.now(); this.acc += Math.min(0.25, (now - this.last) / 1000); this.last = now;
    const dt = 1 / TICK_RATE;
    while (this.acc >= dt) { this.acc -= dt; this.room.tick(dt); }
  }
  send(m) { this.room.handle(this.pid, m); }
  close() { clearInterval(this.iv); this.closed = true; }
}

export class WsNet extends BaseNet {
  constructor(ws, hello) {
    super();
    this.ws = ws;
    ws.onmessage = (ev) => { try { const m = JSON.parse(ev.data); if (m.t === 'pong') this.ping = performance.now() - m.c; else this.inbox.push(m); } catch (e) { /* ignore */ } };
    ws.onclose = () => { this.closed = true; };
    ws.send(JSON.stringify({ t: 'hello', ...hello }));
    this.piv = setInterval(() => this.send({ t: 'ping', c: performance.now() }), 2000);
  }
  send(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  close() { clearInterval(this.piv); try { this.ws.close(); } catch (e) { /* */ } this.closed = true; }
}

export function serverUrl() {
  const q = new URLSearchParams(location.search).get('server');
  if (q) return q === 'off' ? null : q;
  const env = import.meta.env && import.meta.env.VITE_SERVER_URL;
  if (env) return env === 'off' ? null : env;
  // when the page is served by our own Node server, use it
  if (location.protocol.startsWith('http') && !/crazygames|localhost:5173|127\.0\.0\.1:5173/.test(location.host + location.hostname)) {
    return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  }
  return null;
}

function openWs(url, timeout) {
  return new Promise((res, rej) => {
    let ws; try { ws = new WebSocket(url); } catch (e) { rej(e); return; }
    const to = setTimeout(() => { try { ws.close(); } catch (e) { /* */ } rej(new Error('timeout')); }, timeout);
    ws.onopen = () => { clearTimeout(to); res(ws); };
    ws.onerror = () => { clearTimeout(to); rej(new Error('ws error')); };
  });
}

export async function connect(hello) {
  const url = serverUrl();
  if (url) {
    try { const ws = await openWs(url, 2500); return new WsNet(ws, hello); } catch (e) { /* fall back */ }
  }
  return new LocalNet(hello);
}
