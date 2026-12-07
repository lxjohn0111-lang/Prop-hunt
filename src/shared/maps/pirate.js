// "Pirate Cove" — tropical beach, a docked pirate ship with a hold, a tavern hut and treasure everywhere
import { mood } from './moods.js';

export default {
  id: 'pirate', name: 'Pirate Cove', desc: 'Yo ho ho and a barrel that moves. Mind the skull cave.', seed: 909,
  build(m) {
    m.env = { ...m.env, ...mood('tropical'), indoor: false, music: 'pirate' };
    const r = m.rng;
    m.spawnGrid('hunter', -18, 14, -12, 18, 6);
    m.spawnGrid('prop', 4, -2, 12, 0, 8);
    // island (sand) surrounded by sea
    m.box(-60, -3, -60, 60, -1.0, 60, 'sand');
    m.bounds = { x0: -27, z0: -27, x1: 27, z1: 25 };
    m.box(-60, -0.45, -60, 60, -0.4, 60, 'water', { solid: false, uv: 3 });
    m.floor(-24, -6, 24, 22, 'sand', 0, 2.2); m.boxes[m.boxes.length - 1].uv = 1.5;
    m.box(-26, -1.2, -8, 26, -0.2, 24, 'sand', { uv: 1.5 });
    m.box(-12, 0, 6, 10, 0.12, 22, 'grass', { uv: 1.2 });
    // wooden dock out to the ship (z -6 .. -14)
    m.box(-2, 0.2, -16, 2, 0.4, -6, 'ship_wood', { bevel: 0.02 });
    for (let z = -7; z > -16; z -= 2) for (const x of [-1.9, 1.9]) m.cbox(x, -2.2, z, 0.3, 2.8, 0.3, 'log_wall');
    // ---- pirate ship (hull along x, centred z=-20), deck at 2.6
    const SZ = -20, D = 2.6;
    m.box(-14, -2.2, SZ - 3.2, 12, 0.6, SZ + 3.2, 'ship_wood'); // lower hull (solid below hold)
    m.box(-14, 0.6, SZ - 3.4, 12, D + 1.0, SZ - 3.0, 'ship_wood'); m.box(-14, 0.6, SZ + 3.0, 12, D, SZ + 3.4, 'ship_wood'); m.box(-14, D, SZ + 3.0, -1.1, D + 1.0, SZ + 3.4, 'ship_wood'); m.box(1.1, D, SZ + 3.0, 12, D + 1.0, SZ + 3.4, 'ship_wood');
    m.box(12, 0.6, SZ - 3.0, 12.4, D + 1.0, SZ + 3.0, 'ship_wood');
    for (let i = 0; i < 5; i++) m.box(12.4 + i * 0.7, 0.6 + i * 0.25, SZ - 2.6 + i * 0.5, 13.1 + i * 0.7, D + 1.0 + i * 0.1, SZ + 2.6 - i * 0.5, 'ship_wood'); // bow
    m.box(-14.4, 0.6, SZ - 3.4, -14, D + 4.0, SZ + 3.4, 'ship_wood'); // stern wall
    m.box(-14, D - 0.2, SZ - 3.0, 12, D, SZ + 3.0, 'ship_wood', { bevel: 0 }); // main deck
    m.box(-2, D - 0.2, SZ - 1.0, 1, D + 0.02, SZ + 1.0, 'black', { solid: false }); // hatch look
    m.box(-2, D - 0.21, SZ - 1.0, 1, D + 0.01, SZ + 1.0, 'ship_wood', { solid: false });
    // hold: hatch opening — rebuild deck around a stair hole at x -2..1
    m.boxes = m.boxes.filter((b) => !(b.s === 'ship_wood' && b.y0 === D - 0.2 && b.x0 === -14 && b.x1 === 12));
    m.box(-14, D - 0.2, SZ - 3.0, -2, D, SZ + 3.0, 'ship_wood', { bevel: 0 }); m.box(1, D - 0.2, SZ - 3.0, 12, D, SZ + 3.0, 'ship_wood', { bevel: 0 });
    m.box(-2, D - 0.2, SZ - 3.0, 1, D, SZ - 1.0, 'ship_wood', { bevel: 0 }); m.box(-2, D - 0.2, SZ + 1.0, 1, D, SZ + 3.0, 'ship_wood', { bevel: 0 });
    m.stairs(-2, SZ - 1, 1, SZ + 1, 'w', 0.6, D, 'ship_wood', 8);
    m.light(-6, 2.0, SZ, '#ffb060', 1.2, 8); m.light(6, 2.0, SZ, '#ffb060', 1.2, 8);
    // gunwale rails
    m.box(-14, D + 1.0, SZ - 3.45, 12.4, D + 1.15, SZ - 2.95, 'dark_trim'); m.box(-14, D + 1.0, SZ + 2.95, -1.1, D + 1.15, SZ + 3.45, 'dark_trim'); m.box(1.1, D + 1.0, SZ + 2.95, 12.4, D + 1.15, SZ + 3.45, 'dark_trim');
    // raised quarterdeck at the stern (x -14..-8) with stairs
    m.box(-14, D, SZ - 3.0, -8, D + 1.6, SZ + 3.0, 'ship_wood', { bevel: 0.01 });
    m.stairs(-8, SZ + 0.6, -6.4, SZ + 2.8, 'w', D, D + 1.6, 'ship_wood', 6);
    m.box(-8.1, D + 1.6, SZ - 3.0, -7.9, D + 2.6, SZ + 0.6, 'dark_trim', { solid: true });
    m.prop('ship_wheel', -10.5, SZ, -Math.PI / 2, { y: D + 1.6, fixed: false });
    // masts + sails
    for (const [x, h] of [[-3.5, 14], [5.5, 12]]) {
      m.cbox(x, D, SZ, 0.5, h, 0.5, 'wood_trim');
      m.cbox(x, D + h * 0.45, SZ, 0.25, 0.25, 6.0, 'wood_trim'); m.cbox(x, D + h * 0.85, SZ, 0.25, 0.25, 4.6, 'wood_trim');
      m.box(x + 0.2, D + h * 0.45 + 0.3, SZ - 2.9, x + 0.35, D + h * 0.85 - 0.3, SZ + 2.9, 'white', { solid: false, bevel: 0.05 });
      m.cbox(x, D + h * 0.7, SZ, 1.6, 0.25, 1.6, 'wood_trim'); // crow's nest floor
    }
    m.prop('pirate_flag', -3.5, SZ, Math.PI / 2, { y: D + 14, fixed: true });
    // cannons on deck + hold cargo
    for (const x of [-5, 2, 8]) for (const s of [-1, 1]) m.prop('cannon', x, SZ + s * 2.1, s > 0 ? 0 : Math.PI, { y: D });
    m.prop('cannonballs', 0.5, SZ + 2.2, 0, { y: D }); m.prop('rope_coil', 9, SZ - 1.2, 0, { y: D }); m.prop('anchor', 11, SZ + 1.5, Math.PI / 2, { y: D }); m.prop('ship_crate', -6, SZ - 1.2, 0.3, { y: D }); m.prop('rum_barrel', 3.5, SZ + 0.8, 0.2, { y: D });
    m.prop('treasure_chest', -12, SZ + 2, 0.3, { y: D + 1.6 }); m.prop('lantern', -12.8, SZ - 2.2, 0, { y: D + 1.6 }); m.prop('parrot_perch', -13, SZ, 0.4, { y: D + 1.6 });
    m.scatter(['wood_barrel', 'ship_crate', 'rum_barrel', 'sack', 'treasure_chest', 'gold_pile', 'cannonballs', 'rope_coil', 'lantern', 'skull', 'message_bottle', 'old_trunk'], -13.5, SZ - 2.8, 11.5, SZ + 2.8, 22, { maxY: 1.5 });
    // gangplank
    m.stairs(-1, -16.6, 1, -10.6, 'n', 0.4, D, 'ship_wood', 11);
    // ---- tavern hut
    const T = { x0: -18, z0: 2, x1: -8, z1: 10 };
    m.room(T.x0, T.z0, T.x1, T.z1, { h: 3.2, floor: 'ship_wood', wall: 'wood_wall', wall2: 'log_wall', ceil: 'wood_wall', doors: [['e', 6, 1.6, 2.3], ['n', -13, 1.2]], windows: [['w', 5, 1.4, 1.0, 1.0], ['s', -15, 1.4, 1.0, 1.0]], light: 2, lightColor: '#ffb060', lamp: 'ceiling_lamp' });
    m.box(T.x0 - 1, 3.2, T.z0 - 1, T.x1 + 1, 3.6, T.z1 + 1, 'roof_red', { bevel: 0.05 }); m.box(T.x0, 3.6, T.z0, T.x1, 4.4, T.z1, 'roof_red', { bevel: 0.05 });
    m.counter(-17.8, 7.5, -12, 8.3, 1.05, 'ship_wood', 'wood_trim');
    for (const x of [-17, -15.6, -14.2, -12.8]) m.prop('bar_stool', x, 7.0, r());
    for (const [t, x] of [['rum_barrel', -17.2], ['potion_0', -16], ['coconut_half', -14.6], ['message_bottle', -13.2], ['candles', -12.5]]) m.prop(t, x, 7.9, r() * 6, { y: 1.05 });
    m.prop('wood_barrel', -17.4, 9.5); m.prop('wood_barrel', -16.6, 9.5); m.prop('rum_barrel', -15.6, 9.5, 0.2);
    for (const [x, z] of [[-15, 4], [-11, 4.5]]) { const t = m.prop('kitchen_table', x, z, r()); m.on(t, ['coconut_half', 'candles', 'skull', 'coffee_mug_4'][Math.floor(r() * 4)], 0, 0); m.prop('wood_stool', x + 0.8, z, 0); m.prop('wood_stool', x - 0.8, z, 0); }
    m.prop('parrot_perch', -9, 3, 0.4); m.onWall('painting_3', 'n', -15, 2, 1.6);
    // ---- "Skull Rock" grotto on the east beach: a hollow rock with a torch-lit treasure den inside
    {
      const X0 = 12.2, X1 = 20.2, Z0 = 8.6, Z1 = 15.6, RH = 3.2, gz = 12.1;
      const rock = (x0, y0, z0, x1, y1, z1) => m.box(x0, y0, z0, x1, y1, z1, 'rock', { bevel: 0.35, c: ['#8a857c', '#7c776f', '#938d82'][Math.floor(r() * 3)] });
      for (let x = X0; x < X1; x += 1.6) { rock(x - 0.1, 0, Z0 - 0.3 - r() * 0.3, x + 1.7, RH - r() * 0.5, Z0 + 0.9); rock(x - 0.1, 0, Z1 - 0.9, x + 1.7, RH - r() * 0.5, Z1 + 0.3 + r() * 0.3); }
      for (let z = Z0 + 0.6; z < Z1 - 0.6; z += 1.5) rock(X1 - 0.9, 0, z - 0.1, X1 + 0.3 + r() * 0.3, RH - r() * 0.4, z + 1.6);
      rock(X0 - 0.3, 0, Z0 + 0.6, X0 + 0.9, RH - 0.2, gz - 1.1); rock(X0 - 0.3, 0, gz + 1.1, X0 + 0.9, RH - 0.3, Z1 - 0.6);
      rock(X0 - 0.4, 2.3, gz - 1.4, X0 + 1.0, RH, gz + 1.4);                                     // arch over the entrance
      rock(X0 - 0.2, RH - 0.5, Z0 - 0.2, X1 + 0.2, RH + 0.4, Z1 + 0.2); rock(X0 + 1.2, RH + 0.3, Z0 + 0.8, X1 - 1.0, RH + 1.1, Z1 - 0.8);
      // the "skull": two dark eye sockets and a nose above the entrance
      for (const dz of [-0.95, 0.95]) { m.cbox(X0 - 0.42, RH - 0.45, gz + dz, 0.08, 0.78, 0.82, 'black', { solid: false, bevel: 0.3 }); m.cbox(X0 - 0.47, RH - 0.2, gz + dz, 0.04, 0.16, 0.16, 'glow_warm', { solid: false, bevel: 0.06 }); }
      m.cbox(X0 - 0.45, 2.62, gz, 0.06, 0.34, 0.34, 'black', { solid: false, bevel: 0.12 });
      for (let i = 0; i < 6; i++) m.box(X0 - 0.48, 2.06, gz - 1.0 + i * 0.34 + 0.03, X0 - 0.3, 2.32, gz - 1.0 + (i + 1) * 0.34 - 0.03, 'white', { solid: false, bevel: 0.05, c: '#e8dfc8' });
      for (let i = 0; i < 16; i++) {                                                               // boulders to break up the outline
        const side = i % 4, w = 0.9 + r() * 1.4, h = 0.8 + r() * 1.5;
        let x, z;
        if (side === 0) { x = X0 + 1.2 + r() * (X1 - X0 - 1.6); z = Z0 - 0.2; } else if (side === 1) { x = X0 + 1.2 + r() * (X1 - X0 - 1.6); z = Z1 + 0.2; }
        else if (side === 2) { x = X1 + 0.3; z = Z0 + r() * (Z1 - Z0); } else { x = X0 + 1.5 + r() * (X1 - X0 - 3); z = Z0 + 1 + r() * (Z1 - Z0 - 2); }
        const y = side === 3 ? RH + 0.3 + r() * 0.5 : r() < 0.5 ? 0 : RH - 0.8 - r() * 0.6;
        rock(x - w / 2, y, z - w / 2, x + w / 2, y + h, z + w / 2);
      }
      m.box(X0 + 0.9, 0.12, Z0 + 0.9, X1 - 0.9, 0.14, Z1 - 0.9, 'sand', { solid: false });
      m.doorZones.push({ x0: X0 - 0.8, x1: X0 + 1.4, z0: gz - 1.1, z1: gz + 1.1, y: 0 });
      m.prop('treasure_open', X1 - 1.6, gz, -Math.PI / 2); m.prop('gold_pile', X1 - 1.7, gz - 1.3, 0.4); m.prop('gold_pile', X1 - 1.5, gz + 1.4, 2.0);
      m.prop('skull', X0 + 2.2, Z0 + 1.3, 0.6); m.prop('tiki_torch', X0 + 1.3, Z0 + 1.2, 0); m.prop('tiki_torch', X0 + 1.3, Z1 - 1.2, 0);
      m.lights.push({ x: X0 + 1.3, y: 2.0, z: gz, c: '#ff8a3a', k: 1.2, r: 7, flicker: true }, { x: X1 - 1.8, y: 1.4, z: gz, c: '#ffcf6a', k: 0.8, r: 5 });
      m.scatter(['treasure_chest', 'rum_barrel', 'ship_crate', 'cannonballs', 'skull', 'message_bottle', 'rope_coil', 'lantern', 'wood_barrel'], X0 + 1.0, Z0 + 1.0, X1 - 1.0, Z1 - 1.0, 7, { maxY: 1.5 });
    }
    // ---- beach clutter
    for (const [x, z] of [[-22, -4], [-6, 20], [16, 18], [20, -2], [8, 14], [-20, 16], [14, 5], [22, 10]]) m.prop('palm_tree', x, z, r() * 6, { fixed: true });
    m.prop('beach_umbrella', 6, 8, 0.2); m.prop('sand_castle', 9, 10, 0.3); m.prop('beach_ball_small', 4, 9); m.prop('cooler', 7, 9.8, 0.6); m.prop('camp_chair', 5, 7, 0.4);
    m.prop('rowboat', 18, -4, 0.6); m.prop('pirate_flag', 0, -5.5, 0, { fixed: true }); m.prop('tiki_torch', -4, 2); m.prop('tiki_torch', 4, 2);
    m.lights.push({ x: -4, y: 2.1, z: 2, c: '#ff9a40', k: 0.9, r: 7, flicker: true }, { x: 4, y: 2.1, z: 2, c: '#ff9a40', k: 0.9, r: 7, flicker: true });
    m.scatter(['coconut', 'coconut_half', 'starfish', 'seashell', 'treasure_chest', 'treasure_open', 'gold_pile', 'message_bottle', 'wood_barrel', 'ship_crate', 'anchor', 'rope_coil', 'cannonballs', 'lifebuoy', 'skull', 'giant_duck', 'beach_ball', 'rock', 'lantern', 'rum_barrel', 'parrot_perch', 'sand_castle', 'kayak_paddle', 'fishing_rod'], -23, -5.5, 23, 21.5, 55);
    m.fence(-26, -26, 26, 24, 14);
    m.hunterBox = { x0: -20, z0: 12, x1: -10, z1: 20 };
  },
};
