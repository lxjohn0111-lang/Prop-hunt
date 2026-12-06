// "Shipping Yard" — sunset dockyard: container stacks, a big warehouse with racks and a loading office
import { mood } from './moods.js';

export default {
  id: 'warehouse', name: 'Shipping Yard', desc: 'Forklifts, pallets and 4000 identical boxes.', seed: 404,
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
    rack(2, 4.5, 9.6); rack(13, 4.5, 9.6); rack(2, 10.5, 9.6); rack(13, 10.5, 9.6);
    m.prop('forklift', 12, 7.5, 1.4); m.prop('pallet_jack', 7, 13.5, 0.3); m.prop('hand_truck', 22.5, 2, 0.2);
    m.scatter(['cardboard_box', 'cardboard_box_open', 'pallet', 'wood_crate', 'barrel_plastic', 'traffic_cone', 'hard_hat', 'toolbox', 'jerrycan', 'sack', 'tire', 'propane_tank', 'cable_spool', 'safety_barrier', 'gas_can'], 1, 1, 23, 3.4, 12);
    m.scatter(['cardboard_box', 'pallet', 'wood_crate', 'sack', 'barrel_plastic', 'hard_hat', 'bucket', 'broom', 'step_ladder'], 1, 12.2, 23, 15, 10);
    m.scatter(['cardboard_box', 'pallet', 'oil_drum', 'tire', 'jerrycan', 'toolbox'], 1, 6.2, 23, 8.8, 8);
    // loading office (mezzanine-free, small room in the corner)
    m.room(19, 12, 24, 16, { h: 2.6, floor: 'linoleum', wall: 'plaster_grey', ceil: 'ceiling_tile', sides: 'nw', doors: [['n', 21, 1.1]], windows: [['w', 14, 1.6, 1.0, 1.0]], light: 1, lamp: 'fluoro_light' });
    const d = m.prop('office_desk', 22.5, 14.9, Math.PI); m.on(d, 'monitor_3', 0, -0.1); m.on(d, 'coffee_mug_2', 0.45, 0.1); m.on(d, 'paper_stack', -0.45, 0);
    m.prop('office_chair', 22.5, 14.0, 0); m.prop('filing_cabinet', 23.6, 12.5, -Math.PI / 2); m.prop('water_cooler', 19.5, 15.5); m.prop('trash_can', 20.2, 15.6);
    m.onWall('calendar_wall', 'e', 24, 14.5, 1.5);
    // ---- container yard
    m.level = 0;
    const CONT = (x, z, yaw, stack) => { for (let i = 0; i < stack; i++) m.prop('shipping_container', x, z, yaw, { y: i * 2.6, fixed: true }); };
    CONT(30, 2, 0, 2); CONT(33, 2, 0, 1); CONT(36, 2, 0, 3); CONT(39.5, 2, 0, 2);
    CONT(30, 11, 0, 1); CONT(36.5, 11, 0, 2); CONT(40, 11, 0, 1);
    CONT(28, 22, Math.PI / 2, 1); CONT(28, 25, Math.PI / 2, 2); CONT(-6, 4, 0, 2); CONT(-9.5, 4, 0, 1); CONT(-6, 14, 0, 1); CONT(-9, 23, Math.PI / 2, 2);
    m.scatter(['pallet', 'pallet_boxes', 'wood_crate', 'oil_drum', 'tire_stack', 'traffic_cone', 'cable_spool', 'barrel_plastic', 'safety_barrier', 'wheelie_bin', 'rope_coil', 'propane_tank'], 26, -5, 43, 20, 30);
    m.scatter(['pallet', 'wood_crate', 'oil_drum', 'tire', 'traffic_cone', 'wheelie_bin', 'cable_spool', 'pallet_boxes', 'anchor'], -13, -5, -1, 30, 22);
    m.scatter(['pallet', 'wood_crate', 'traffic_cone', 'cardboard_box', 'oil_drum', 'pallet_boxes', 'safety_barrier'], 0, 17, 26, 37, 22);
    m.prop('forklift', 33, 16, 2.2); m.prop('forklift', -4, 20, 0.8);
    // crane-ish gantry over the quay
    for (const x of [8, 20]) { for (const z of [-5.5, 1.5]) m.cbox(x, 0, z, 0.6, 12, 0.6, 'yellow_paint'); m.cbox(x, 12, -2, 0.8, 0.8, 8.6, 'yellow_paint'); }
    m.cbox(14, 12.4, -2, 13, 0.5, 0.8, 'yellow_paint');
    // perimeter fence (chain link look) + floodlights
    m.fence(-14, -6.4, 44, 38, 10);
    for (let x = -13; x < 44; x += 8) { m.cbox(x, 0, 37.8, 0.15, 7, 0.15, 'steel'); m.cbox(x, 6.8, 37.6, 0.8, 0.3, 0.5, 'glow_warm'); m.light(x, 6.3, 36.8, '#ffd8a0', 1.2, 12); }
    m.box(-14, 0, 37.9, 44, 2.6, 38.0, 'steel', { bevel: 0, uv: 0.2 });
    m.light(30, 4, 6.5, '#ffcf8a', 1.0, 10); m.light(-7, 4, 9, '#ffcf8a', 1.0, 10); m.light(12, 3.5, 22, '#ffcf8a', 0.9, 10);
    m.hunterBox = { x0: 28, z0: 28, x1: 38, z1: 36 };
  },
};
