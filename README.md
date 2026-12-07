# Prop Panic

A multiplayer prop hunt game for the browser, built for **CrazyGames** with the CrazyGames SDK v3.
Props disguise themselves as everyday objects and hide; hunters have to find them before the timer runs out.
Every model, map, sound and piece of music is original and generated in code. There are no asset files.

- **12 playable maps** plus a warm-up lobby: Cubicle Chaos, Grandma's House, Mega Mart, Shipping Yard,
  Old School, Rocket Diner, Giant's Playroom, Camp Whispering Pines, Pirate Cove, Lunar Base Kappa
  (low gravity), Spooky Manor (two floors, lightning) and Museum After Dark.
- **360+ hand-modelled props.** Every one is built with a small Blender-style modelling DSL
  (bevelled boxes, lathes, tubes, labels) and a stylised uber-shader with baked AO and surface detail.
  The look is indie and hand-made, never clay-like.
- **Starts straight into gameplay.** After loading you're in the Green Room warm-up lobby as a prop,
  free to walk around, become objects and taunt. If the lobby doesn't fill up within 10 seconds,
  bots fill the empty seats and the match starts. Menus only appear when you leave gameplay
  (Esc or "Leave match").
- **Real multiplayer** with a Node WebSocket server: authoritative rooms, client-side prediction,
  snapshot interpolation and server-resolved shots. With no server available, the same game room
  runs inside the page with bots, so the game always works.
- **Progression:** XP, levels, coins, unlockable hunter suits and hats, round MVP, kill streaks,
  first blood, last-prop bonus, map voting, and double XP from rewarded ads.

## Controls

| | Props | Hunters |
|---|---|---|
| Move / jump | WASD / Space | WASD / Space |
| Main action | **E** or click: become the object you look at | Click: shoot (right click: aim) |
| | **R** lock rotation · **F** random taunt · **T** taunt menu · **G** decoy · wheel: camera zoom | **1 2 3** / wheel / Q: weapons · **R** reload · **G** bug bomb |

Tab shows the scoreboard and Esc opens the menu. During a map vote, press 1, 2 or 3.
Touch devices get a virtual joystick and buttons.

## Rules

- Round flow: lobby (10 s) → get ready (3 s) → **hide** (25 s; hunters are blind) → **hunt** (150 s) → results.
  Teams swap every round. After 2 rounds on a map, everyone votes for the next one.
- Hunters lose health when they shoot ordinary objects and heal when they hit a prop.
  Run out of health and you "died of curiosity".
- Props score points for surviving, for taunting (silent props are forced to taunt every 40 s)
  and for fooling hunters with decoys. A prop's health depends on the size of the object it is disguised as.

## Running it

```bash
npm install
npm run dev          # http://localhost:5173  (offline: in-page room with bots)
npm run build        # production build in dist/
npm run server       # serves dist/ + multiplayer on http://localhost:8080 (PORT env to change)
```

When the page is served by the Node server, the client connects to it automatically over `/ws`.
Other ways to pick a server:

- `?server=wss://your-host/ws` in the URL. `?server=off` forces offline mode.
- Build-time: `VITE_SERVER_URL=wss://your-host/ws npm run build`. Use this for the CrazyGames upload.
  `VITE_SERVER_URL=off` builds an offline-only version (bots), e.g. for embedding in a sandboxed page.

If the page is embedded in a frame that refuses pointer lock, mouse look falls back to plain mouse movement
(cursor hidden; Esc or clicking outside pauses).

If the server can't be reached within 2.5 s, the game falls back to the offline room with bots.

### Deploying to CrazyGames

1. Deploy `server/server.js` somewhere with WebSocket support (any Node 18+ host; `PORT` is respected,
   and `/health` returns room and player counts).
2. `VITE_SERVER_URL=wss://<your-server>/ws npm run build`
3. Upload the contents of `dist/` as an HTML5 game. The build uses relative paths (`base: './'`).

SDK integration (`src/client/sdk.js`): `init`, `loadingStart/Stop`, `gameplayStart/Stop`
(paused while menus are open), `happytime` on wins and level-ups, midgame ads at map changes
(at most one every 3 minutes, with audio muted), rewarded ads for double XP, invite links and the
invite button (`room` param) with a join-room listener, the CrazyGames username, and cloud saves
through the data module (falling back to localStorage).

## Dev tools

- `mapview.html?map=office&q=high&cam=x,y,z,yaw,pitch` fly-through map viewer
  (`&bump=0`, `&outline=0`, `&bloom=0`, `&grain=0` switch single rendering effects off for comparisons).
- `gallery.html` prop gallery.
- `node tools/checkmaps.mjs` validates every map (floating props, spawns, navigation connectivity).
- `node tools/sim.js [secs] [map]` runs a headless match with bots.
- `node tools/play.mjs <url> <outDir> <script>` is a scripted headless browser playthrough with screenshots.
- `node tools/mp.mjs` connects two browser clients to the local server.

## Code map

```
src/engine/       renderer (post: outlines, bloom, grade), materials, ModelBuilder, world view, labels, textures
src/shared/       constants, collision, movement, nav grid, map kit + maps, props, game room + bots
src/client/       game core, HUD, menus, input (mouse/touch), audio synth, FX, characters, SDK wrapper, net
server/server.js  static hosting + WebSocket rooms
```
