// "The Ready Room": the hunters' locker room. Every play map gets one, built far outside the playable area.
// Hunters spend the hide phase here instead of staring at a black screen: they can change suit, hat and gun
// finish at the stations, practise on the shooting range and show off gun spins, then the blast door opens
// and they drop into the map.
const SUITS = ['#e0782f', '#e8d43a', '#5fc4a8', '#4b62c9', '#c9384a', '#7f4bb8', '#2f3438', '#d8a93a'];

export function addLocker(m) {
  if (!m.bounds) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const b of m.boxes) { x0 = Math.min(x0, b.x0); z0 = Math.min(z0, b.z0); x1 = Math.max(x1, b.x1); z1 = Math.max(z1, b.z1); }
    m.bounds = { x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1 };
  }
  const lvl = m.level; m.level = 0;
  const ox = Math.ceil(m.bounds.x1) + 40, oz = Math.floor(m.bounds.z0);
  const X = (x) => ox + x, Z = (z) => oz + z;
  const F = { fixed: true };
  const W = 15, D = 12, H = 3.6;
  // shell: main room + shooting range wing to the east
  m.room(X(0), Z(0), X(W), Z(D), { h: H, floor: 'concrete', wall: 'plaster_grey', wall2: 'concrete_dark', ceil: 'ceiling_tile', base: 'dark_trim', doors: [['e', Z(9.25), 5.2, 2.7]], frame: 'hazard' });
  m.room(X(W), Z(6.4), X(29), Z(D), { h: 3.2, floor: 'concrete_dark', wall: 'concrete', wall2: 'concrete_dark', ceil: 'metal_panel', sides: 'nse', base: 'dark_trim' });
  // painted wainscot with a stripe, like every municipal building ever
  for (const [x0, z0, x1, z1] of [[0.1, 0.1, W - 0.1, 0.13], [0.1, D - 0.13, W - 0.1, D - 0.1], [0.1, 0.1, 0.13, D - 0.1], [W - 0.13, 0.1, W - 0.1, 6.6]]) {
    m.box(X(x0), 0, Z(z0), X(x1), 1.2, Z(z1), 'green_paint', { solid: false });
    m.box(X(x0) - 0.01, 1.2, Z(z0) - 0.01, X(x1) + 0.01, 1.3, Z(z1) + 0.01, 'yellow_paint', { solid: false });
  }
  m.lightGrid(X(0), Z(0), X(W), Z(D), 3, 2, { y: H, lamp: 'fluoro_light', c: '#eef4ff', k: 1.0, r: 7.5 });
  m.lightGrid(X(W + 0.5), Z(6.4), X(29), Z(D), 3, 1, { y: 3.2, lamp: 'fluoro_light', c: '#fff0d8', k: 0.85, r: 6 });
  // ceiling pipes + duct
  m.box(X(0.1), H - 0.5, Z(1.0), X(W - 0.1), H - 0.32, Z(1.18), 'steel', { solid: false });
  m.box(X(0.1), H - 0.42, Z(1.4), X(W - 0.1), H - 0.3, Z(1.52), 'red_paint', { solid: false });
  m.box(X(0.1), H - 0.62, Z(5.4), X(W - 0.1), H - 0.12, Z(6.4), 'metal_panel', { solid: false });
  for (let x = 1.5; x < W; x += 3) m.box(X(x - 0.05), H - 0.66, Z(5.35), X(x + 0.05), H - 0.08, Z(6.45), 'metal_dark', { solid: false });
  // rubber mat in front of the lockers, hazard line at the range
  m.box(X(0.6), 0, Z(0.9), X(9.4), 0.012, Z(2.4), 'rubber_floor', { solid: false });
  m.box(X(W + 0.75), 0, Z(6.5), X(W + 0.9), 0.012, Z(D - 0.1), 'hazard', { solid: false });

  // ---- north wall: a long row of lockers with benches
  for (let i = 0; i < 18; i++) m.prop('locker', X(0.95 + i * 0.44), Z(0.38), 0, F);
  m.box(X(0.7), 1.8, Z(0.1), X(8.9), 1.86, Z(0.66), 'dark_trim', { bevel: 0.01 });
  for (const x of [2.2, 5.0, 7.8]) m.prop('wood_bench', X(x), Z(1.75), 0, F);
  m.prop('backpack', X(2.6), Z(1.8), 0.3, { y: 0.46, fixed: true }); m.prop('hard_hat', X(5.3), Z(1.75), 1.2, { y: 0.46, fixed: true });
  m.prop('coffee_mug_1', X(7.3), Z(1.7), 0.4, { y: 0.46, fixed: true });

  // ---- west wall: dressing mirror, suit rack, hat shelf
  m.box(X(0.1), 0.3, Z(3.6), X(0.2), 2.6, Z(6.4), 'wood_trim', { bevel: 0.02 });                     // mirror frame
  m.box(X(0.1), 0.25, Z(3.5), X(0.32), 0.35, Z(6.5), 'wood_trim', { bevel: 0.02 });
  m.box(X(0.1), 2.6, Z(3.5), X(0.3), 2.72, Z(6.5), 'wood_trim', { bevel: 0.02 });
  for (const z of [3.5, 6.5]) m.box(X(0.1), 0.25, Z(z) - 0.06, X(0.3), 2.72, Z(z) + 0.06, 'wood_trim', { bevel: 0.02 });
  m.box(X(0.2), 2.8, Z(4.3), X(0.24), 3.1, Z(5.7), 'glow_warm', { solid: false });                   // vanity light bar
  m.light(X(0.8), 2.9, Z(5), '#ffe2b8', 0.8, 4.5);
  // suit rack: chrome rail on two posts with a coverall in every colour
  for (const z of [7.2, 10.8]) m.box(X(0.55), 0, Z(z) - 0.03, X(0.61), 1.95, Z(z) + 0.03, 'chrome', { bevel: 0.01 });
  m.box(X(0.52), 1.9, Z(7.15), X(0.64), 1.95, Z(10.85), 'chrome', { bevel: 0.01 });
  m.box(X(0.35), 0, Z(7.0), X(0.85), 0.05, Z(11.0), 'metal_dark', { bevel: 0.01 });
  SUITS.forEach((c, i) => {
    const z = Z(7.5 + i * 0.44);
    m.box(X(0.57), 1.78, z - 0.17, X(0.59), 1.8, z + 0.17, 'steel', { solid: false });               // hanger
    m.box(X(0.53), 1.2, z - 0.19, X(0.63), 1.78, z + 0.19, 'fabric', { solid: false, c, bevel: 0.03 });   // jacket
    m.box(X(0.52), 1.45, z - 0.07, X(0.64), 1.75, z - 0.035, 'fabric', { solid: false, c: '#2a2d31' });    // collar strip
    for (const s of [-1, 1]) m.box(X(0.54), 0.6, z + s * 0.1 - 0.075, X(0.62), 1.22, z + s * 0.1 + 0.075, 'fabric', { solid: false, c, bevel: 0.025 });
  });
  m.prop('laundry_basket', X(0.6), Z(11.4), 0.2, F);
  // hat shelf: two wall shelves (the hats themselves are drawn by the client)
  for (const y of [1.25, 1.8]) {
    m.box(X(0.1), y - 0.04, Z(0.9), X(0.42), y, Z(3.1), 'wood_trim', { bevel: 0.01 });
    for (const z of [0.95, 3.05]) m.box(X(0.1), y - 0.22, Z(z) - 0.02, X(0.38), y - 0.04, Z(z) + 0.02, 'dark_trim', { solid: false });
  }

  // ---- north-east: armory (gun rack + bench) and supply shelving
  m.box(X(10.0), 0.95, Z(0.1), X(14.0), 2.55, Z(0.14), 'wood_trim', { bevel: 0.01 });                   // pegboard
  m.box(X(9.95), 2.55, Z(0.1), X(14.05), 2.62, Z(0.2), 'dark_trim', { bevel: 0.01 });
  m.counter(X(10.0), Z(0.12), X(14.0), Z(0.8), 0.92, 'metal_dark', 'steel');
  m.prop('toolbox', X(10.6), Z(0.45), 0.1, { y: 0.92, fixed: true }); m.prop('desk_lamp', X(13.6), Z(0.4), -0.5, { y: 0.92, fixed: true });
  m.prop('radio_old', X(11.6), Z(0.4), 0.05, { y: 0.92, fixed: true });
  const sh = m.prop('metal_shelving', X(14.5), Z(3.4), -Math.PI / 2, F);
  m.on(sh, 'cardboard_box', -0.6, 0, 0.1, F); m.on(sh, 'toolbox', 0.55, 0, -0.2, F);
  m.prop('fire_extinguisher', X(14.7), Z(5.6), -Math.PI / 2, F);
  m.prop('wood_crate', X(13.3), Z(5.4), 0.2, F);

  // ---- south wall: the blast door to the map, release board, snacks
  m.box(X(4.2), 0, Z(D - 0.16), X(7.8), 2.7, Z(D - 0.1), 'metal_dark', { bevel: 0.02, solid: false });
  for (const [a, b] of [[4.0, 4.25], [7.75, 8.0]]) m.box(X(a), 0, Z(D - 0.2), X(b), 2.85, Z(D - 0.1), 'hazard', { bevel: 0.01, solid: false });
  m.box(X(4.0), 2.7, Z(D - 0.2), X(8.0), 2.85, Z(D - 0.1), 'hazard', { bevel: 0.01, solid: false });
  m.box(X(5.98), 0.05, Z(D - 0.19), X(6.02), 2.65, Z(D - 0.15), 'black', { solid: false });
  for (const y of [0.7, 1.4, 2.1]) m.box(X(4.4), y, Z(D - 0.2), X(7.6), y + 0.08, Z(D - 0.15), 'steel', { solid: false });
  m.box(X(4.5), 2.95, Z(D - 0.2), X(7.5), 3.5, Z(D - 0.11), 'black', { bevel: 0.02 });                   // board housing
  m.prop('vending_machine', X(10.4), Z(D - 0.5), Math.PI, F); m.prop('water_cooler', X(11.5), Z(D - 0.3), Math.PI, F);
  m.prop('trash_can', X(12.2), Z(D - 0.3), 0, F);
  m.prop('coat_rack', X(2.4), Z(D - 0.45), 0.4, F);
  m.onWall('wall_clock', 's', X(9.2), Z(D), 2.6);
  m.onWall('school_poster_world_map', 'n', X(9.5), Z(0), 1.6);

  // ---- centre benches
  for (const x of [5.0, 9.8]) m.prop('wood_bench', X(x), Z(6.2), 0, F);
  m.prop('medkit', X(9.5), Z(6.2), 0.3, { y: 0.46, fixed: true });

  // ---- shooting range: counter, lane dividers, backstop
  m.counter(X(W + 0.2), Z(6.6), X(W + 0.7), Z(D - 0.1), 1.05, 'metal_dark', 'wood_trim');
  for (const z of [8.35, 10.15]) m.box(X(W + 0.7), 0, Z(z) - 0.03, X(W + 2.6), 1.6, Z(z) + 0.03, 'wood_trim', { bevel: 0.01 });
  m.box(X(28.6), 0, Z(6.5), X(28.9), 3.2, Z(D - 0.1), 'rubber_floor', { bevel: 0.03 });
  for (let x = 18; x < 28.5; x += 3) m.box(X(x), 2.85, Z(6.5), X(x + 0.12), 3.2, Z(D - 0.1), 'metal_dark', { solid: false });
  m.box(X(28.0), 1.38, Z(6.6), X(28.1), 1.45, Z(D - 0.2), 'steel', { solid: false });                   // duck rail

  const pts = [];
  for (let x = 2.2; x < 13; x += 1.6) for (let z = 3.2; z < 10.8; z += 1.5) if (!(z > 5.6 && z < 6.8 && (Math.abs(x - 5) < 1 || Math.abs(x - 9.8) < 1))) pts.push([X(x), 0.05, Z(z)]);
  m.locker = {
    x0: X(0.35), z0: Z(0.35), x1: X(28.5), z1: Z(D - 0.35), ox, oz,
    spawns: [[X(4.5), 0.05, Z(4.0)], [X(7.5), 0.05, Z(4.0)], [X(10.5), 0.05, Z(4.0)], [X(4.5), 0.05, Z(8.5)], [X(7.5), 0.05, Z(8.5)], [X(10.5), 0.05, Z(8.5)], [X(6), 0.05, Z(10)], [X(9), 0.05, Z(10)]],
    points: pts,
    range: [X(W - 0.6), 0.05, Z(9.25)],
    stations: [
      { k: 'suit', x: X(1.3), z: Z(8.9), r: 1.6, label: 'Suit rack' },
      { k: 'suit', x: X(1.3), z: Z(5.0), r: 1.5, label: 'Mirror' },
      { k: 'hat', x: X(1.1), z: Z(2.0), r: 1.4, label: 'Hat shelf' },
      { k: 'gun', x: X(12.0), z: Z(1.4), r: 1.7, label: 'Gun rack' },
    ],
    mirror: { x: X(0.21), y: 1.48, z: Z(5.0), w: 2.8, h: 2.2 },
    hatShelf: { x: X(0.27), z0: Z(1.15), z1: Z(2.85), ys: [1.25, 1.8] },
    gunRack: { x0: X(10.2), x1: X(13.8), z: Z(0.16), y0: 1.15, y1: 2.35 },
    targets: [[X(20.6), Z(7.45)], [X(24.3), Z(9.25)], [X(27.4), Z(11.05)], [X(27.4), Z(7.45)], [X(20.6), Z(11.05)], [X(22.4), Z(9.25)]],
    duck: { x: X(28.05), y: 1.45, z0: Z(6.9), z1: Z(D - 0.5) },
    board: { x: X(6.0), y: 3.22, z: Z(D - 0.22), w: 2.9, h: 0.5 },
    alarms: [[X(3.6), 2.9, Z(D - 0.25)], [X(8.4), 2.9, Z(D - 0.25)]],
    door: { x: X(6.0), z: Z(D - 0.16) },
  };
  m.level = lvl;
}
export function inLocker(L, x, z) { return !!L && x > L.x0 - 1 && x < L.x1 + 1 && z > L.z0 - 1 && z < L.z1 + 1; }
