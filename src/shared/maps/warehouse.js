// "Shipping Yard" — sunset dockyard: container stacks, a big warehouse with racks and a loading office
import { mood } from './moods.js';
import { getPropInfo } from '../../engine/models.js';
import { PROPS } from '../props/index.js';

const getH = (t) => getPropInfo(t).size[1];
const hasProp = (t) => !!PROPS[t];
const fits = (t, w, h) => { const z = getPropInfo(t).size; return Math.max(z[0], z[2]) < w && z[1] < h; };
const HOLES = ['paper_stack', 'textbook_stack', 'teddy_small', 'alarm_clock_small', 'dice_small', 'piggy_bank_small', 'puzzle_cube_small', 'soup_can_1'].filter((t) => hasProp(t) && fits(t, 0.44, 0.4));

export default {
  id: 'warehouse', name: 'Shipping Yard', desc: 'Forklifts, a parcel depot with a mezzanine and 4000 identical boxes.', seed: 404,
  build(m) {
    m.env = { ...m.env, ...mood('sunset'), indoor: false, music: 'industrial' };
    const r = m.rng;
    m.spawnGrid('hunter', 30, 30, 36, 34, 6);
    m.spawnGrid('prop', 3, 7, 11, 8.2, 8);
    // ground: yard asphalt + quay + water
    m.floor(-14, -6, 44, 38, 'asphalt', 0, 0.4);
    m.box(-14, -3, -14, 44, -1.2, -6, 'water', { solid: true });
    m.box(-14, -0.4, -6.4, 44, 0.05, -6, 'concrete', { bevel: 0.02 }); // quay edge
    for (let x = -12; x < 44; x += 6) m.cbox(x, 0, -6.2, 0.5, 0.45, 0.4, 'yellow_paint'); // bollards
    for (let x = -12; x < 44; x += 3) m.box(x, 0.001, 18, x + 1.6, 0.012, 18.15, 'yellow_paint', { solid: false });
    // ---- warehouse building (x 0..24, z 0..16, h 7)
    const H = 7;
    m.floor(0, 0, 24, 16, 'concrete', 0.02);
    m.level = 0.02;
    m.box(-0.5, H, -0.5, 24.5, H + 0.3, 16.5, 'metal_dark', { bevel: 0.03 });
    m.wall(-0.15, 0, 24.15, 0, { h: H, y0: 0.02, s: 'metal_panel', s2: 'metal_panel', open: [{ at: 6, w: 4, h: 4.2, frame: 'hazard' }, { at: 18, w: 4, h: 4.2, frame: 'hazard' }] });
    m.wall(-0.15, 16, 24.15, 16, { h: H, y0: 0.02, s: 'metal_panel', s2: 'metal_panel', open: [{ at: 12, w: 4, h: 4.2, frame: 'hazard' }, { at: 21.5, w: 1.2, h: 2.2, frame: 'steel' }] });
    m.wall(0, 0, 0, 16, { h: H, y0: 0.02, s: 'metal_panel', s2: 'metal_panel', open: [{ at: 8, w: 1.2, h: 2.2, frame: 'steel' }] });
    m.wall(24, 0, 24, 16, { h: H, y0: 0.02, s: 'metal_panel', s2: 'metal_panel', open: [{ at: 4, w: 3, y0: 3.5, h: 1.6, glass: true, frame: 'steel' }, { at: 12, w: 3, y0: 3.5, h: 1.6, glass: true, frame: 'steel' }] });
    m.lightGrid(0, 0, 24, 16, 3, 2, { y: H, lamp: 'ceiling_lamp', c: '#ffe0b0', k: 1.6, r: 12, drop: 2.0 });
    // pallet racks (static frames + stock)
    const rack = (x0, z, len) => {
      for (let x = x0; x <= x0 + len + 0.01; x += 2.4) { for (const dz of [-0.55, 0.55]) m.box(x - 0.06, 0.02, z + dz - 0.06, x + 0.06, 4.4, z + dz + 0.06, 'blue_paint', { bevel: 0.01 }); }
      for (const y of [1.5, 3.0, 4.3]) { for (const dz of [-0.55, 0.55]) m.box(x0, y - 0.12, z + dz - 0.05, x0 + len, y, z + dz + 0.05, 'orange_paint', { bevel: 0.01 }); m.box(x0, y - 0.02, z - 0.55, x0 + len, y, z + 0.55, 'steel', { bevel: 0.0, solid: true }); }
      for (let x = x0 + 1.2; x < x0 + len; x += 2.4) for (const y of [0.02, 1.5, 3.0]) {
        if (r() < 0.25) continue;
        const t = ['pallet_boxes', 'pallet_boxes', 'wood_crate', 'barrel_plastic', 'cardboard_box', 'oil_drum', 'tire_stack'][Math.floor(r() * 7)];
        m.prop(t, x + (r() - 0.5) * 0.3, z, r() * 0.2, { y: y, surface: false });
      }
    };
    rack(2, 4.5, 9.6); rack(13, 4.5, 9.6); rack(2, 10.5, 9.6); rack(13, 10.5, 4.8);
    m.prop('forklift', 12, 7.5, 1.4); m.prop('pallet_jack', 7, 13.5, 0.3); m.prop('hand_truck', 22.5, 2, 0.2);
    m.scatter(['cardboard_box', 'cardboard_box_open', 'pallet', 'wood_crate', 'barrel_plastic', 'traffic_cone', 'hard_hat', 'toolbox', 'jerrycan', 'sack', 'tire', 'propane_tank', 'cable_spool', 'safety_barrier', 'gas_can'], 1, 1, 23, 3.4, 12);
    m.scatter(['cardboard_box', 'pallet', 'wood_crate', 'sack', 'barrel_plastic', 'hard_hat', 'bucket', 'broom', 'step_ladder'], 1, 12.2, 23, 15, 10);
    m.scatter(['cardboard_box', 'pallet', 'oil_drum', 'tire', 'jerrycan', 'toolbox'], 1, 6.2, 23, 8.8, 8);
    // loading office (mezzanine-free, small room in the corner)
    m.room(19, 12, 24, 16, { h: 2.6, floor: 'linoleum', wall: 'plaster_grey', ceil: 'ceiling_tile', sides: 'nw', doors: [['n', 21, 1.1]], windows: [['w', 14, 1.6, 1.0, 1.0]], light: 1, lamp: 'fluoro_light' });
    const d = m.prop('office_desk', 23.0, 14.9, Math.PI); m.on(d, 'monitor_3', 0, -0.1); m.on(d, 'coffee_mug_2', 0.45, 0.1); m.on(d, 'paper_stack', -0.45, 0);
    m.prop('office_chair', 23.0, 14.0, 0); m.prop('filing_cabinet', 23.6, 12.5, -Math.PI / 2); m.prop('water_cooler', 19.5, 15.5); m.prop('trash_can', 20.2, 15.6);
    m.onWall('calendar_wall', 'e', 24, 14.5, 1.5);
    // ---- container yard
    m.level = 0;
    const CONT = (x, z, yaw, stack) => { for (let i = 0; i < stack; i++) m.prop('shipping_container', x, z, yaw, { y: i * 2.6, fixed: true }); };
    CONT(30, 2, 0, 2); CONT(33, 2, 0, 1); CONT(36, 2, 0, 3); CONT(39.5, 2, 0, 2);
    CONT(30, 11, 0, 1); CONT(36.5, 11, 0, 2); CONT(40, 11, 0, 1);
    CONT(28, 22, Math.PI / 2, 1); CONT(28, 25, Math.PI / 2, 2); CONT(-6, 4, 0, 2); CONT(-9.5, 4, 0, 1); CONT(-6, 14, 0, 1); CONT(-9, 23, Math.PI / 2, 2);
    // ---- "Parcel Depot": sorting hall with a conveyor line, roll cages, pigeonholes and a mezzanine office
    {
      const G = 0.04, H2 = 5.2; m.level = G;
      m.box(1.4, -0.2, 21.4, 18.6, G - 0.015, 34.6, 'concrete', { bevel: 0.02 });                       // slab
      m.room(2, 22, 18, 34, { h: H2, floor: 'concrete', wall: 'metal_panel', wall2: 'brick_dark', base: 'dark_trim', frame: 'steel',
        doors: [['n', 6, 3.4, 3.4], ['n', 14.2, 1.2, 2.2], ['s', 9, 3.4, 3.4], ['e', 26.5, 1.2, 2.2]],
        windows: [['w', 25.5, 3.0, 2.8, 1.1], ['w', 30.5, 3.0, 2.8, 1.1], ['s', 15.5, 2.4, 2.8, 1.1]] });
      m.box(1.5, G + H2, 21.5, 18.5, G + H2 + 0.35, 34.5, 'roof_dark', { bevel: 0.03 });
      m.box(1.45, G + H2 - 0.35, 21.45, 18.55, G + H2, 21.62, 'orange_paint', { solid: false });           // fascia stripe
      for (const [x, z, sd] of [[6, 22, -1], [9, 34, 1]]) {                                              // roller doors, half up
        m.box(x - 1.9, G + 3.4, z + sd * 0.12, x + 1.9, G + 3.95, z + sd * 0.42, 'metal_dark', { bevel: 0.04 });
        m.box(x - 1.7, G + 2.75, z - 0.04, x + 1.7, G + 3.4, z + 0.04, 'metal_panel', { solid: false });
        m.box(x - 1.7, G + 2.72, z - 0.06, x + 1.7, G + 2.78, z + 0.06, 'hazard', { solid: false });
        for (const dx of [-2.05, 1.85]) m.box(x + dx, G + 0.25, z + sd * 0.1, x + dx + 0.2, G + 0.75, z + sd * 0.32, 'black', { bevel: 0.03 }); // dock bumpers
        m.box(x - 1.7, G, z + sd * 0.15, x + 1.7, G + 0.012, z + sd * 1.6, 'hazard', { solid: false });
      }
      m.box(9.6, G + 3.3, 21.62, 13.6, G + 4.5, 21.66 - 0.3, 'white', { bevel: 0.04 });                    // depot sign
      m.box(9.75, G + 3.45, 21.3, 13.45, G + 4.35, 21.34, 'glow_warm', { solid: false });
      m.box(9.75, G + 3.7, 21.28, 13.45, G + 3.84, 21.3, 'red_paint', { solid: false });
      for (const [x, z] of [[4.5, 25.2], [9.5, 25.2], [14.5, 25.2], [4.5, 31.2], [9.0, 31.2]]) {
        m.light(x, G + H2 - 1.6, z, '#ffe2b8', 1.25, 9); m.prop('ceiling_lamp', x, z, 0, { y: G + H2 - getH('ceiling_lamp'), fixed: true });
      }
      // conveyor line with a scanner arch and a roller table at the end
      const CZ0 = 26.4, CZ1 = 27.3, CY = G + 0.86;
      for (let x = 3.2; x <= 13.4; x += 1.7) for (const z of [CZ0 + 0.06, CZ1 - 0.06]) m.cbox(x, G, z, 0.08, 0.72, 0.08, 'steel');
      m.box(3.0, CY - 0.16, CZ0, 13.6, CY - 0.02, CZ1, 'metal_dark', { bevel: 0.01 });
      m.box(3.05, CY - 0.02, CZ0 + 0.08, 13.55, CY, CZ1 - 0.08, 'rubber_floor', { bevel: 0.0 });
      for (const z of [CZ0, CZ1 - 0.06]) m.box(3.0, CY - 0.05, z, 13.6, CY + 0.1, z + 0.06, 'yellow_paint', { solid: false, bevel: 0.01 });
      for (const z of [CZ0 - 0.25, CZ1 + 0.05]) m.box(7.9, G, z, 8.1, G + 2.2, z + 0.2, 'white', { bevel: 0.02 });
      m.box(7.9, G + 2.0, CZ0 - 0.25, 8.1, G + 2.35, CZ1 + 0.25, 'white', { bevel: 0.03 });
      m.box(7.86, G + 2.06, CZ0 - 0.1, 7.88, G + 2.28, CZ1 + 0.1, 'glow_blue', { solid: false });
      m.box(13.6, CY - 0.1, CZ0 - 0.2, 15.2, CY, CZ1 + 0.2, 'steel', { bevel: 0.01 });
      for (const [x, z] of [[13.7, CZ0 - 0.15], [15.1, CZ0 - 0.15], [13.7, CZ1 + 0.15], [15.1, CZ1 + 0.15]]) m.cbox(x, G, z, 0.07, CY - G - 0.1, 0.07, 'steel');
      for (let x = 3.6; x < 13.2; x += 0.95) if (r() > 0.3) m.prop(r() < 0.75 ? 'cardboard_box' : 'cardboard_box_open', x + (r() - 0.5) * 0.2, (CZ0 + CZ1) / 2, (r() - 0.5) * 0.5, { y: CY, surface: false });
      m.prop('cardboard_box', 14.4, (CZ0 + CZ1) / 2, 0.3, { y: CY, surface: false });
      // roll cages full of parcels
      const cage = (x, z, yaw) => {
        const w = 0.9, d = 0.75, hh = 1.7, ax = yaw ? d : w, az = yaw ? w : d;
        m.box(x - ax / 2, G + 0.1, z - az / 2, x + ax / 2, G + 0.16, z + az / 2, 'steel', { bevel: 0.005 });
        for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.cbox(x + px * (ax / 2 - 0.02), G, z + pz * (az / 2 - 0.02), 0.04, hh, 0.04, 'steel');
        for (const y of [0.7, 1.2, hh - 0.03]) { m.box(x - ax / 2, G + y, z - az / 2, x + ax / 2, G + y + 0.03, z - az / 2 + 0.03, 'steel', { solid: false }); m.box(x - ax / 2, G + y, z + az / 2 - 0.03, x + ax / 2, G + y + 0.03, z + az / 2, 'steel', { solid: false }); }
        for (let k = 1; k < 5; k++) for (const sd of [-1, 1]) {
          if (yaw) m.box(x - ax / 2 + 0.01, G + 0.16, z + sd * (az / 2 - 0.015) - 0.01, x + ax / 2 - 0.01, G + 0.18, z + sd * (az / 2 - 0.015) + 0.01, 'steel', { solid: false });
          const u = -ax / 2 + (ax * k) / 5;
          m.box(x + u - 0.01, G + 0.16, z + sd * (az / 2 - 0.015) - 0.012, x + u + 0.01, G + hh, z + sd * (az / 2 - 0.015) + 0.012, 'steel', { solid: false });
        }
        m.box(x - ax / 2, G + 0.16, z - az / 2, x - ax / 2 + 0.03, G + hh, z + az / 2, 'steel', { solid: true, vis: true });
        for (const [cx, cy] of [[-0.18, 0.16], [0.2, 0.16]]) m.cbox(x + cx * (yaw ? 0 : 1), G + 0.02, z + cx * (yaw ? 1 : 0), 0.1, 0.1, 0.1, 'black', { solid: false });
        m.prop('cardboard_box', x, z, r() * 0.4, { y: G + 0.16, fixed: true, surface: false });
      };
      cage(3.0, 29.0, 0); cage(4.1, 29.0, 0); cage(16.9, 23.2, 0); cage(15.8, 23.2, 0); cage(10.4, 33.2, 0);
      // pigeonhole sorting wall on the west side
      m.box(2.1, G, 29.6, 2.55, G + 2.3, 33.6, 'wood_trim', { bevel: 0.01 });
      for (let z = 29.6; z <= 33.61; z += 0.5) m.box(2.55, G + 0.5, z - 0.02, 2.95, G + 2.3, z + 0.02, 'white_trim', { solid: false });
      for (const y of [0.5, 0.95, 1.4, 1.85, 2.28]) m.box(2.55, G + y, 29.6, 2.95, G + y + 0.03, 33.6, 'white_trim', { solid: y < 0.6 });
      m.box(2.1, G, 29.6, 2.95, G + 0.5, 33.6, 'wood_trim', { bevel: 0.01 });
      for (let z = 29.85; z < 33.5; z += 0.5) for (const y of [0.53, 0.98, 1.43, 1.88]) if (r() > 0.35) { const t = HOLES[Math.floor(r() * HOLES.length)]; m.prop(t, 2.75, z, Math.PI / 2, { y: G + y, fixed: true, surface: false }); }
      // packing benches
      m.counter(4.2, 31.4, 7.6, 32.3, 0.92, 'steel', 'wood_trim'); m.counter(4.2, 23.0, 7.6, 23.9, 0.92, 'steel', 'wood_trim');
      // mezzanine office over the south-east corner, steel stairs along its west side
      const MY = G + 2.62;
      m.box(12.5, MY - 0.2, 29, 18, MY, 34, 'metal_floor', { bevel: 0.02 });
      for (const [x, z] of [[12.6, 29.1], [15.2, 29.1]]) m.cbox(x, G, z, 0.18, MY - 0.2 - G, 0.18, 'yellow_paint');
      m.box(12.5, MY - 0.32, 28.95, 18, MY - 0.2, 29.1, 'yellow_paint', { solid: false });
      m.stairs(11.25, 29.2, 12.5, 33.4, 's', G, MY, 'metal_floor', 11);
      for (let i = 0; i < 5; i++) {                                                                      // stair handrail (stepped tube rail)
        const za = 29.2 + i * 0.84, ya = G + (MY - G) * (i + 0.6) / 5;
        m.box(11.18, ya + 0.9, za, 11.24, ya + 0.95, za + 0.86, 'yellow_paint', { solid: false, bevel: 0.01 });
        m.box(11.18, G + (MY - G) * (i + 0.2) / 5, za + 0.4, 11.24, ya + 0.95, za + 0.45, 'yellow_paint', { solid: false });
      }
      m.box(12.5, MY, 29.0, 18, MY + 1.0, 29.06, 'yellow_paint', { solid: true, vis: false, noRay: true });                // railings
      m.box(12.5, MY + 0.95, 29.0, 18, MY + 1.0, 29.08, 'yellow_paint', { solid: false, bevel: 0.01 });
      m.box(12.5, MY + 0.45, 29.0, 18, MY + 0.5, 29.06, 'yellow_paint', { solid: false });
      m.box(12.5, MY, 29.0, 12.56, MY + 1.0, 32.6, 'yellow_paint', { solid: true, vis: false, noRay: true });
      for (const y of [0.45, 0.95]) m.box(12.49, MY + y, 29.0, 12.57, MY + y + 0.05, 32.6, 'yellow_paint', { solid: false, bevel: 0.01 });
      for (let z = 29.9; z < 32.6; z += 1.3) m.box(12.5, MY, z, 12.56, MY + 0.95, z + 0.05, 'yellow_paint', { solid: false });
      m.box(12.5, MY, 32.55, 12.56, MY + 1.0, 32.6, 'yellow_paint', { solid: false });
      for (let x = 13.4; x < 18; x += 1.4) m.box(x, MY, 29.0, x + 0.04, MY + 0.95, 29.06, 'yellow_paint', { solid: false });
      m.level = MY;
      m.room(14.2, 30, 18, 34, { y: MY + 0.02, h: H2 - MY + G - 0.04, floor: 'linoleum', wall: 'plaster_grey', wall2: 'metal_panel', sides: 'nw', base: 'dark_trim', frame: 'steel',
        doors: [['w', 33.0, 1.0, 2.1]], windows: [['n', 16.1, 2.6, 0.95, 1.1], ['w', 31.0, 1.2, 0.95, 1.1]] });
      m.light(16.1, MY + 2.1, 32, '#f2f8ff', 1.0, 6);
      const od = m.prop('office_desk', 16.1, 30.6, 0); m.on(od, 'monitor_3', 0, -0.05); m.on(od, 'coffee_mug_2', 0.5, 0.1); m.on(od, 'paper_stack', -0.5, 0);
      m.prop('office_chair', 16.1, 31.4, Math.PI); m.prop('filing_cabinet', 17.6, 33.4, -Math.PI / 2); m.prop('water_cooler', 14.6, 30.5, Math.PI / 2);
      m.prop('cardboard_box', 17.4, 31.8, 0.3); m.prop('trash_can', 14.6, 31.6, 0);
      m.onWall('calendar_wall', 'e', 18, 32.4, MY + 1.5);
      m.level = G;
      // under the mezzanine: shelving with stock
      m.prop('metal_shelving', 17.4, 31.5, -Math.PI / 2); m.prop('metal_shelving', 17.4, 33.2, -Math.PI / 2);
      m.prop('pallet_boxes', 14.2, 33.0, 0.1); m.prop('pallet_jack', 14.0, 30.6, 1.4); m.prop('hand_truck', 16.6, 24.2, 0.4);
      m.prop('forklift', 10.6, 30.0, 0.5);
      m.scatter(['cardboard_box', 'cardboard_box', 'cardboard_box_open', 'pallet', 'wood_crate', 'sack', 'wheelie_bin', 'step_ladder', 'traffic_cone', 'broom', 'bucket', 'water_jug', 'toolbox', 'paper_stack', 'tape_roll'].filter(hasProp), 2.4, 22.4, 17.6, 33.6, 22);
      m.dress(['paper_stack', 'cardboard_box_open', 'coffee_mug_1', 'toolbox', 'tape_roll'].filter(hasProp), 2.4, 22.4, 12.4, 33.6, 1.5);
      // delivery van parked by the front
      m.level = 0;
      const vx0 = 15.4, vx1 = 19.8, vz0 = 18.6, vz1 = 20.5;
      m.box(vx0 + 0.9, 0.45, vz0, vx1, 2.7, vz1, 'white', { bevel: 0.1 });
      m.box(vx0, 0.45, vz0 + 0.05, vx0 + 0.95, 1.7, vz1 - 0.05, 'white', { bevel: 0.14 });
      m.box(vx0 + 0.5, 1.6, vz0 + 0.1, vx0 + 1.0, 2.3, vz1 - 0.1, 'white', { bevel: 0.1 });
      m.box(vx0 + 0.48, 1.68, vz0 + 0.2, vx0 + 0.52, 2.22, vz1 - 0.2, 'glass', { bevel: 0 });
      m.box(vx0 + 1.0, 0.95, vz0 - 0.01, vx1 - 0.2, 1.35, vz0 + 0.02, 'orange_paint', { solid: false });
      m.box(vx0 + 1.0, 0.95, vz1 - 0.02, vx1 - 0.2, 1.35, vz1 + 0.01, 'orange_paint', { solid: false });
      for (const x of [vx0 + 0.75, vx1 - 0.8]) for (const z of [vz0 + 0.12, vz1 - 0.12]) m.cbox(x, 0, z, 0.66, 0.66, 0.26, 'black', { bevel: 0.12 });
      for (const z of [vz0 + 0.22, vz1 - 0.42]) m.box(vx0 - 0.02, 0.95, z, vx0, 1.12, z + 0.2, 'glow_warm', { solid: false });
    }
    m.scatter(['pallet', 'pallet_boxes', 'wood_crate', 'oil_drum', 'tire_stack', 'traffic_cone', 'cable_spool', 'barrel_plastic', 'safety_barrier', 'wheelie_bin', 'rope_coil', 'propane_tank'], 26, -5, 43, 20, 30);
    m.scatter(['pallet', 'wood_crate', 'oil_drum', 'tire', 'traffic_cone', 'wheelie_bin', 'cable_spool', 'pallet_boxes', 'anchor'], -13, -5, -1, 30, 22);
    m.scatter(['pallet', 'wood_crate', 'traffic_cone', 'cardboard_box', 'oil_drum', 'pallet_boxes', 'safety_barrier'], 0, 17, 26, 21.2, 8);
    m.scatter(['pallet', 'wood_crate', 'traffic_cone', 'cardboard_box', 'oil_drum', 'pallet_boxes', 'safety_barrier', 'wheelie_bin'], 18.8, 21, 26, 37, 10);
    m.scatter(['pallet', 'wood_crate', 'traffic_cone', 'oil_drum', 'wheelie_bin', 'tire'], 0, 34.8, 18.8, 37.6, 6);
    m.prop('forklift', 33, 16, 2.2); m.prop('forklift', -4, 20, 0.8);
    // crane-ish gantry over the quay
    for (const x of [8, 20]) { for (const z of [-5.5, 1.5]) m.cbox(x, 0, z, 0.6, 12, 0.6, 'yellow_paint'); m.cbox(x, 12, -2, 0.8, 0.8, 8.6, 'yellow_paint'); }
    m.cbox(14, 12.4, -2, 13, 0.5, 0.8, 'yellow_paint');
    // perimeter fence (chain link look) + floodlights
    m.fence(-14, -6.4, 44, 38, 10);
    for (let x = -13; x < 44; x += 8) { m.cbox(x, 0, 37.8, 0.15, 7, 0.15, 'steel'); m.cbox(x, 6.8, 37.6, 0.8, 0.3, 0.5, 'glow_warm'); m.light(x, 6.3, 36.8, '#ffd8a0', 1.2, 12); }
    m.box(-14, 0, 37.9, 44, 2.6, 38.0, 'steel', { bevel: 0, uv: 0.2 });
    m.light(30, 4, 6.5, '#ffcf8a', 1.0, 10); m.light(-7, 4, 9, '#ffcf8a', 1.0, 10); m.light(14, 3.5, 20, '#ffcf8a', 0.9, 10);
    m.hunterBox = { x0: 28, z0: 28, x1: 38, z1: 36 };
  },
};
