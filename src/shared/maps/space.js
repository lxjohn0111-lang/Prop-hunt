// "Lunar Base Kappa" — moon base with a hub, hydroponics, command deck, crew quarters and a rover garage
// that opens onto the lunar surface. Low gravity everywhere: big floaty jumps.
import { mood } from './moods.js';

export default {
  id: 'space', name: 'Lunar Base Kappa', desc: 'Low gravity. High stakes. Medium snacks.', seed: 1010,
  build(m) {
    m.env = { ...m.env, ...mood('space'), indoor: false, music: 'space', gravity: 0.55 };
    const r = m.rng, H = 3.2, Y = 0.06;
    m.spawnGrid('hunter', 14, -3, 20, 3, 6);
    m.spawnGrid('prop', -4, 3.2, 4, 5.4, 10);
    // lunar surface + craters
    m.floor(-36, -36, 36, 36, 'sand', 0, 1); m.boxes[m.boxes.length - 1].c = '#8d8b90'; m.boxes[m.boxes.length - 1].uv = 2.2;
    const crater = (cx, cz, rad) => {
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad; m.cbox(x, 0, z, rad * 0.62, 0.22 + r() * 0.12, rad * 0.62, 'rock', { c: '#7c7a80', bevel: 0.08 }); }
      m.box(cx - rad * 0.7, -0.02, cz - rad * 0.7, cx + rad * 0.7, 0.005, cz + rad * 0.7, 'concrete_dark', { solid: false, c: '#5e5c62' });
    };
    crater(-24, -24, 4); crater(24, 24, 3.2); crater(26, -20, 2.4); crater(-26, 22, 3); crater(-14, 28, 2);
    m.level = Y;
    const room = (x0, z0, x1, z1, o) => m.room(x0, z0, x1, z1, { h: H, floor: 'space_floor', wall: 'space_panel', wall2: 'metal_panel', ceil: 'metal_panel', base: 'metal_dark', frame: 'steel', light: 1, lightColor: '#d6ecff', lightK: 1.1, lamp: 'fluoro_light', ...o });
    const strip = (x0, z0, x1, z1) => m.box(x0, Y + H - 0.32, z0, x1, Y + H - 0.26, z1, 'glow_blue', { solid: false, bevel: 0 });
    // ---- hub
    room(-7, -7, 7, 7, { doors: [['n', 0, 2.2, 2.4], ['s', 0, 2.2, 2.4], ['w', 0, 2.2, 2.4], ['e', 0, 2.2, 2.4]], light: 4, lightR: 8 });
    strip(-6.9, -6.9, 6.9, -6.84); strip(-6.9, 6.84, 6.9, 6.9);
    m.prop('reactor_core', 0, 0, 0, { fixed: true }); m.light(0, 2.4, 0, '#7fe0ff', 1.6, 9);
    m.box(-1.6, Y, -1.6, 1.6, Y + 0.18, 1.6, 'metal_dark', { bevel: 0.03 });
    for (const [x, z, y] of [[-5.6, -5.6, Math.PI * 0.25], [5.6, -5.6, -Math.PI * 0.25]]) m.prop('control_console', x, z, y);
    m.prop('vending_machine', -6.4, 4.5, Math.PI / 2); m.prop('vending_machine', -6.4, 3.4, Math.PI / 2); m.prop('water_cooler', 6.5, 4.6, -Math.PI / 2);
    m.prop('hydro_plant', 6.4, -3.4, -Math.PI / 2); m.prop('droid', 3.5, 2.5, 2.2); m.prop('o2_tank', -3.8, -5.9); m.prop('o2_tank', -3.2, -6.1, 0.4);
    m.scatter(['space_crate', 'space_food', 'medkit', 'space_helmet', 'alien_plushie', 'cardboard_box', 'toolbox', 'water_jug', 'o2_tank', 'trash_can'], -6, -6, 6, 6, 12);
    // ---- corridors (glass sides look out on the surface)
    const corridor = (x0, z0, x1, z1, sides, win) => { m.room(x0, z0, x1, z1, { h: 2.8, floor: 'metal_floor', wall: 'space_panel', wall2: 'metal_panel', ceil: 'metal_panel', sides, windows: win, frame: 'steel', light: 1, lightColor: '#cfe4ff', lightK: 0.8, lightR: 5 }); };
    corridor(-1.6, -11, 1.6, -7, 'we', [['w', -9, 2.6, 0.7, 1.5], ['e', -9, 2.6, 0.7, 1.5]]);
    corridor(-1.6, 7, 1.6, 11, 'we', [['w', 9, 2.6, 0.7, 1.5], ['e', 9, 2.6, 0.7, 1.5]]);
    corridor(-11, -1.6, -7, 1.6, 'ns', [['n', -9, 2.6, 0.7, 1.5], ['s', -9, 2.6, 0.7, 1.5]]);
    corridor(7, -1.6, 11, 1.6, 'ns', [['n', 9, 2.6, 0.7, 1.5], ['s', 9, 2.6, 0.7, 1.5]]);
    m.prop('fire_extinguisher', 1.3, -8.2, -Math.PI / 2); m.prop('space_crate', -8.6, 1.1, 0.1); m.prop('o2_tank', 9.4, -1.2);
    // ---- hydroponics (north)
    room(-9, -22, 9, -11, { doors: [['s', 0, 2.2, 2.4]], windows: [['n', -5, 3, 0.9, 1.3], ['n', 5, 3, 0.9, 1.3]], light: 4, lightColor: '#e8ffd8', lightR: 8 });
    strip(-8.9, -21.9, 8.9, -21.84);
    for (const x of [-6, -2, 2, 6]) {
      m.counter(x - 0.6, -20, x + 0.6, -13.5, 0.75, 'metal_panel', 'metal_dark');
      for (let z = -19.4; z < -13.8; z += 1.0) m.prop(r() < 0.75 ? 'hydro_plant' : 'potted_plant', x, z, Math.PI / 2 + (r() < 0.5 ? Math.PI : 0), { y: Y + 0.75 });
    }
    m.prop('lab_tank', -8.2, -12, 0.3); m.prop('lab_tank', 8.2, -12, -0.3); m.prop('microscope', 8.3, -18, -Math.PI / 2); m.prop('water_jug', -8.3, -18.5);
    m.scatter(['bucket', 'sack', 'water_jug', 'small_plant', 'tall_plant', 'cactus', 'space_food', 'broom', 'step_ladder'], -8.5, -21.5, 8.5, -11.5, 9);
    // ---- command deck (east): big window onto the surface
    room(11, -8, 24, 8, { doors: [['w', 0, 2.2, 2.4]], windows: [['e', -4.5, 3.6, 0.8, 1.8], ['e', 0, 3.6, 0.8, 1.8], ['e', 4.5, 3.6, 0.8, 1.8], ['n', 17.5, 3, 0.9, 1.5], ['s', 17.5, 3, 0.9, 1.5]], light: 4, lightR: 8 });
    strip(23.84, -7.9, 23.9, 7.9);
    m.box(20.5, Y, -7.8, 23.8, Y + 0.4, 7.8, 'metal_dark', { bevel: 0.02 }); // raised window bay
    for (const z of [-4.5, 0, 4.5]) { m.prop('control_console', 22.6, z, -Math.PI / 2, { y: Y + 0.4 }); m.prop('office_chair', 21.4, z, Math.PI / 2, { y: Y + 0.4 }); }
    for (const z of [-7.4, -6.6]) m.prop('server_rack', 11.6 + (z + 7.4) * 1.0, z, 0);
    m.prop('server_rack', 13.0, -7.4, 0); m.prop('telescope', 23, -7.2, -0.6, { y: Y + 0.4 }); m.prop('globe', 12, 7.2); m.prop('desk_fan', 12.4, 6.0);
    const ct = m.prop('conference_table', 17.5, 5.8, 0); m.on(ct, 'coffee_mug_1', 0.4, 0); m.on(ct, 'space_food', -0.5, 0.1); m.on(ct, 'paper_stack', 0, -0.2);
    m.onWall('whiteboard_wall', 'n', 17.5, -8, 1.0);
    // ---- crew quarters (west)
    room(-24, -8, -11, 8, { doors: [['e', 0, 2.2, 2.4]], windows: [['w', -4, 2.4, 1.0, 1.2], ['w', 4, 2.4, 1.0, 1.2]], light: 4, lightColor: '#ffe9cf', lightR: 8 });
    m.wall(-24, 0, -17.5, 0, { h: H, y0: Y, s: 'space_panel', s2: 'space_panel', base: 'metal_dark' }); // bunk room divider
    for (const x of [-22.6, -20.2]) { m.prop('bed', x, -6.6, 0); m.prop('locker', x + 1.1, -7.6, 0); }
    m.prop('bed', -22.6, 6.6, Math.PI); m.prop('nightstand', -21.4, 7.4, Math.PI); m.prop('space_suit', -18.5, 7.4, Math.PI); m.prop('space_suit', -17.4, 7.4, Math.PI);
    m.counter(-23.8, -1.2, -18, -0.2, 0.92, 'metal_panel', 'marble_dark');
    m.prop('microwave', -23, -0.7, 0, { y: Y + 0.92 }); m.prop('coffee_machine', -21.8, -0.7, 0, { y: Y + 0.92 }); m.prop('space_food', -20.6, -0.7, 0.4, { y: Y + 0.92 }); m.prop('fridge', -11.6, -7.3, -Math.PI / 2);
    const kt = m.prop('kitchen_table', -15, 3.5, 0); m.on(kt, 'space_food', 0.2, 0); m.on(kt, 'coffee_mug_3', -0.3, 0.1);
    for (const [dx, y] of [[-0.8, Math.PI / 2], [0.8, -Math.PI / 2]]) m.prop('kitchen_chair', -15 + dx, 3.5, y);
    m.prop('sofa', -15, 7.3, Math.PI); m.prop('crt_tv', -15, 1.3, 0); m.prop('alien_plushie', -15.5, 7.3, 0.3, { y: Y + 0.45 });
    m.scatter(['laundry_basket', 'backpack', 'guitar', 'space_helmet', 'medkit', 'cardboard_box', 'trash_can', 'slippers', 'soccer_ball', 'toy_rocket'], -23.5, -7.5, -11.5, 7.5, 10);
    // ---- garage (south) with airlock to the surface + catwalk
    const GH = 5;
    m.room(-11, 11, 11, 26, { h: GH, floor: 'metal_floor', wall: 'metal_panel', wall2: 'space_panel', ceil: 'metal_panel', base: 'hazard', frame: 'steel', doors: [['n', 0, 2.2, 2.4], ['s', 0, 5, 3.8]], windows: [['w', 18.5, 3, 1.2, 1.4]], light: 4, lightColor: '#e6f0ff', lightR: 10, lamp: 'fluoro_light' });
    m.box(-2.5, Y, 25.8, 2.5, Y + 0.02, 27.5, 'hazard', { solid: false });
    m.light(0, 4, 26.5, '#ff6a4a', 1.2, 7);
    // catwalk along the east wall
    m.box(8.4, 2.4, 12, 10.9, 2.6, 25.5, 'metal_floor', { bevel: 0.02 });
    m.box(8.35, 2.6, 12, 8.45, 3.6, 25.5, 'steel', { bevel: 0.01 });
    m.stairs(8.5, 12, 10.9, 16.5, 'n', Y, 2.6, 'metal_floor', 10);
    m.boxes = m.boxes.filter((b) => !(b.s === 'metal_floor' && b.y0 === 2.4 && b.z0 === 12));
    m.box(8.4, 2.4, 16.5, 10.9, 2.6, 25.5, 'metal_floor', { bevel: 0.02 }); m.box(8.35, 2.6, 16.5, 8.45, 3.6, 25.5, 'steel', { bevel: 0.01 });
    for (const z of [18, 21, 24]) m.prop(['space_crate', 'o2_tank', 'toolbox'][Math.floor(r() * 3)], 9.7, z, r(), { y: 2.6 });
    m.prop('moon_rover', -6, 18, 0.2); m.prop('workbench', -10.2, 14, Math.PI / 2); m.prop('toolbox', -10.2, 14.6, 0, { y: Y + 0.9 });
    m.prop('metal_shelving', -10.4, 22, Math.PI / 2); m.prop('forklift', 4, 14, -0.6);
    m.scatter(['space_crate', 'o2_tank', 'oil_drum', 'jerrycan', 'barrel_plastic', 'cardboard_box', 'pallet', 'tire', 'space_helmet', 'space_suit', 'cable_spool', 'toolbox', 'traffic_cone', 'gas_can', 'hard_hat'], -10, 12, 7.6, 25, 22);
    // ---- outside: lander, radar, flags, cargo
    m.level = 0;
    for (const [x, z] of [[-20, 16], [-16, 16], [-20, 20], [-16, 20]]) m.cbox(x, 0, z, 0.3, 2.2, 0.3, 'steel');
    m.box(-21, 2.0, 15, -15, 4.4, 21, 'metal_panel', { bevel: 0.15 }); m.box(-20, 4.4, 16, -16, 6, 20, 'white', { bevel: 0.2 }); m.box(-19, 6, 17, -17, 6.8, 19, 'metal_dark', { bevel: 0.1 });
    m.box(-19.6, 3.0, 20.95, -16.4, 3.9, 21.05, 'glow_blue', { solid: false });
    m.stairs(-19, 21, -17, 25, 'n', 0, 2.0, 'metal_floor', 8);
    m.prop('radar_dish', 16, 18, 0.7, { fixed: true }); m.prop('radar_dish', -28, -6, 2.4, { fixed: true });
    m.prop('moon_rover', 18, 28, 2.1); m.prop('space_suit', 4, 29, 0.3);
    m.scatter(['meteorite', 'rock', 'space_crate', 'o2_tank', 'space_helmet', 'moon_rover', 'radar_dish', 'barrel_plastic', 'jerrycan', 'cable_spool', 'toy_rocket', 'alien_plushie', 'space_food', 'droid'], -33, -33, 33, 33, 40, { gap: 0.6 });
    for (let i = 0; i < 16; i++) { const x = -32 + r() * 64, z = -32 + r() * 64; if (Math.abs(x) < 26 && Math.abs(z) < 28) continue; if (m.free(x, z, 2)) m.cbox(x, 0, z, 1 + r() * 2, 0.5 + r() * 1.6, 1 + r() * 2, 'rock', { c: '#77757c', bevel: 0.2 }); }
    m.light(0, 3, 28, '#bfe0ff', 1.0, 10); m.light(25, 3, 0, '#bfe0ff', 0.8, 9); m.light(-26, 3, 0, '#bfe0ff', 0.8, 9);
    m.fence(-34, -34, 34, 34, 16);
    m.bounds = { x0: -35, z0: -35, x1: 35, z1: 35 };
    m.hunterBox = { x0: 11.5, z0: -6, x1: 20, z1: 6 };
  },
};
