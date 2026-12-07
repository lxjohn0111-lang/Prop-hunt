// "Mega Mart" — supermarket with aisles of merchandise, produce, checkouts, freezer and stock room
import { mood } from './moods.js';

export default {
  id: 'market', name: 'Mega Mart', desc: 'Clean-up on aisle 4. And 5. Everything is a soup can.', seed: 303,
  build(m) {
    m.env = { ...m.env, ...mood('day'), indoor: true, music: 'market' };
    const H = 5, r = m.rng;
    m.spawnGrid('hunter', 10, 34, 28, 38, 6);
    for (const x of [9.25, 13.75, 18.25, 22.75, 27.25]) { m.spawn('prop', x, 9); m.spawn('prop', x, 13); }
    m.floor(-2, -10, 42, 42, 'asphalt', -0.02, 0.3);
    m.floor(0, -9, 40, 30, 'linoleum', 0);
    m.floor(0, -9, 40, 0, 'concrete', 0.002);
    m.ceil(-0.3, -9.3, 40.3, 30.3, H, 'metal_panel');
    const winS = []; for (let x = 3; x <= 37; x += 4) if (Math.abs(x - 19) > 3) winS.push({ at: x, w: 3.0, y0: 0.6, h: 2.6, glass: true, frame: 'steel' });
    m.wall(-0.2, 30, 40.2, 30, { h: H, s: 'plaster_white', s2: 'brick', open: [{ at: 19, w: 4.0, h: 3.0, frame: 'steel' }, ...winS], base: 'black', baseSide: -1 });
    m.wall(-0.2, -9, 40.2, -9, { h: H, s: 'concrete', s2: 'concrete', open: [{ at: 34, w: 3.5, h: 3.5, frame: 'hazard' }] });
    m.wall(0, -9, 0, 30, { h: H, s: 'brick', s2: 'plaster_white', base: 'black', baseSide: 1 });
    m.wall(40, -9, 40, 30, { h: H, s: 'plaster_white', s2: 'brick', base: 'black', baseSide: -1 });
    m.wall(0, 0, 40, 0, { h: H, s: 'concrete', s2: 'plaster_green', open: [{ at: 6, w: 2.2, h: 2.6, frame: 'steel' }, { at: 30, w: 2.2, h: 2.6, frame: 'steel' }], base: 'black', baseSide: 1 });
    // colourful wall band + signage
    m.box(0.1, 3.0, 0.1, 39.9, 3.6, 0.15, 'red_paint', { solid: false });
    m.box(0.1, 3.0, 0.15, 0.15, 3.6, 29.9, 'blue_paint', { solid: false });
    m.box(39.85, 3.0, 0.15, 39.9, 3.6, 29.9, 'blue_paint', { solid: false });
    m.lightGrid(0, 0, 40, 30, 5, 4, { y: H, lamp: 'fluoro_light', c: '#f4f8ff', k: 1.4, r: 10, drop: 1.2 });
    m.lightGrid(0, -9, 40, 0, 3, 1, { y: H, lamp: 'fluoro_light', c: '#fff2d8', k: 1.0, r: 9 });

    // ---------------- aisles (gondolas along z)
    const STOCKS = [['stock_cereal', 'stock_cookies', 'stock_chips'], ['stock_soup', 'stock_sauce', 'stock_flour'], ['stock_soda', 'stock_milk'], ['stock_detergent', 'stock_tp'], ['stock_cereal', 'stock_soda', 'stock_soup'], ['stock_chips', 'stock_cookies', 'stock_flour']];
    const ITEMS = [['cereal_box_0', 'cereal_box_1', 'cereal_box_2', 'cereal_box_3', 'cereal_box_4', 'cookie_pack', 'chips_bag'], ['soup_can_0', 'soup_can_1', 'soup_can_2', 'soup_can_3', 'ketchup_bottle', 'mustard_bottle', 'flour_bag'], ['soda_can_0', 'soda_can_1', 'soda_can_2', 'soda_can_3', 'milk_carton', 'soda_sixpack'], ['detergent', 'toilet_paper_pack', 'bucket', 'water_jug'], ['cereal_box_2', 'soda_sixpack', 'soup_can_1', 'egg_carton'], ['chips_bag', 'cookie_pack', 'bread_loaf', 'donut_box']];
    const levels = [0.14, 0.66, 1.18, 1.7];
    const gondola = (cx, z0, z1, k) => {
      const x0 = cx - 0.62, x1 = cx + 0.62;
      m.box(x0, 0, z0, x1, 0.14, z1, 'white', { bevel: 0.01 });
      m.box(cx - 0.04, 0.14, z0, cx + 0.04, 2.1, z1, 'metal_panel', { bevel: 0.005 });
      for (const y of levels.slice(1)) m.box(x0, y - 0.035, z0, x1, y, z1, 'steel', { bevel: 0.005 });
      for (const z of [z0, z1]) m.box(x0 - 0.02, 0, z - 0.03, x1 + 0.02, 2.2, z + 0.03, 'red_paint', { bevel: 0.01 });
      m.box(cx - 0.5, 2.25, (z0 + z1) / 2 - 0.02, cx + 0.5, 2.6, (z0 + z1) / 2 + 0.02, 'yellow_paint', { solid: false });
      for (const side of [-1, 1]) {
        const sx = cx + side * 0.33, yaw = side * Math.PI / 2;
        for (let li = 0; li < levels.length; li++) {
          for (let z = z0 + 0.6; z < z1 - 0.4; z += 1.0) {
            if (r() < 0.12) continue;
            m.prop(STOCKS[k][Math.floor(r() * STOCKS[k].length)], sx, z, yaw, { y: levels[li], fixed: true, surface: false });
          }
        }
        // a few real (disguise-able) items mixed in
        for (let i = 0; i < 7; i++) {
          const li = Math.floor(r() * levels.length), z = z0 + 0.7 + r() * (z1 - z0 - 1.4);
          m.prop(ITEMS[k][Math.floor(r() * ITEMS[k].length)], cx + side * 0.5, z, yaw + (r() - 0.5) * 0.4, { y: levels[li], surface: false });
        }
      }
    };
    const aisleX = [7, 11.5, 16, 20.5, 25, 29.5];
    aisleX.forEach((x, i) => gondola(x, 5, 17, i));
    // end-cap displays
    for (const x of aisleX) { const d = m.prop('pallet_boxes', x, 18.3, 0); if (r() < 0.6) m.on(d, ['watermelon', 'pumpkin', 'cereal_box_1', 'soda_sixpack'][Math.floor(r() * 4)], 0, 0); }
    // freezer chests along the east wall + drink fridges (static, glowing)
    for (let z = 3; z < 26; z += 1.6) m.prop('freezer_chest', 39.2, z, -Math.PI / 2);
    for (let x = 4; x < 34; x += 1.2) { if (Math.abs(x + 0.575 - 6) < 1.75 || Math.abs(x + 0.575 - 30) < 1.75) continue; m.box(x, 0, 0.15, x + 1.15, 2.3, 0.95, 'steel', { bevel: 0.01 }); m.box(x + 0.05, 0.15, 0.94, x + 1.1, 2.2, 0.97, 'glass'); m.box(x + 0.08, 2.0, 0.9, x + 1.07, 2.05, 0.92, 'glow_white', { solid: false }); for (const y of [0.5, 1.0, 1.5]) m.prop(['stock_soda', 'stock_milk'][Math.floor(r() * 2)], x + 0.58, 0.55, 0, { y, fixed: true, surface: false }); }
    // produce section
    for (let i = 0; i < 4; i++) m.prop('produce_stand', 4 + i * 2.2, 21.5, 0);
    for (let i = 0; i < 3; i++) { m.prop('apple_crate', 13 + i * 0.7, 21.5, 0.1); m.prop('apple_crate', 13.3 + i * 0.7, 22.2, -0.1); }
    m.scatter(['watermelon', 'pumpkin', 'pineapple', 'banana_bunch', 'apple_crate', 'sack', 'cardboard_box_open'], 1, 19.5, 16, 23.5, 12);
    m.prop('balloon_bunch', 18.5, 21.0, 0.3);
    m.prop('pallet_boxes', 34, 20, 0.2); m.prop('pallet', 36, 20, 0); m.prop('toilet_paper_pack', 36, 20, 0.4, { y: 0.14 });
    // checkout lanes
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 4;
      m.box(x, 0, 24.2, x + 0.8, 0.9, 27.0, 'white_trim', { bevel: 0.01 });
      m.box(x - 0.02, 0.9, 24.18, x + 0.82, 0.95, 27.02, 'rubber_floor', { bevel: 0.005 });
      m.prop('cash_register', x + 0.4, 26.3, -Math.PI / 2, { y: 0.95 });
      m.box(x + 0.3, 0.95, 24.25, x + 0.5, 1.95, 24.45, 'steel', { solid: false });
      m.box(x + 0.2, 1.95, 24.2, x + 0.6, 2.25, 24.5, 'glow_white', { solid: false });
      m.prop('chips_bag', x + 0.95, 24.6, 0); m.prop('cookie_pack', x + 0.95, 25.1, 0.4, { y: 0.0 });
      m.prop('wood_stool', x + 1.3, 26.4);
    }
    for (let i = 0; i < 6; i++) m.prop('shopping_cart', 3 + i * 0.62, 28.6, Math.PI);
    m.prop('shopping_basket', 5.5, 27.5, 0.3); m.prop('shopping_basket', 6.2, 27.8, 0.9);
    m.prop('wet_floor_sign', 14, 12, 0.6); m.prop('mop_bucket', 14.6, 12.4, 1.2);
    m.prop('vending_machine', 38.9, 28.9, -Math.PI / 2); m.prop('info_kiosk', 21, 28.5, Math.PI);
    m.scatter(['shopping_basket', 'shopping_cart', 'cardboard_box', 'traffic_cone', 'wet_floor_sign'], 1, 1.5, 39, 4.5, 6);

    // ---------------- stock room
    for (let i = 0; i < 4; i++) { m.prop('metal_shelving', 3 + i * 2.5, -8.5, 0); m.prop('metal_shelving', 3 + i * 2.5, -4.2, Math.PI); }
    m.prop('forklift', 25, -5, 0.4); m.prop('pallet_jack', 20, -2, 1.2);
    for (let i = 0; i < 5; i++) m.prop('pallet_boxes', 28 + (i % 3) * 1.4, -8 + Math.floor(i / 3) * 1.5, r() * 0.3);
    m.scatter(['cardboard_box', 'cardboard_box_open', 'wood_crate', 'pallet', 'sack', 'hand_truck', 'flour_bag', 'barrel_plastic', 'wheelie_bin'], 13, -8.5, 38, -0.8, 18);
    m.prop('safety_barrier', 33.5, -1.2, 0);
    // ---------------- parking lot
    m.level = 0;
    for (let x = 2; x < 40; x += 3) m.box(x, -0.019, 33, x + 0.12, -0.009, 38, 'white', { solid: false });
    m.scatter(['shopping_cart', 'traffic_cone', 'wheelie_bin', 'cardboard_box', 'oil_drum'], 1, 31, 39, 41, 14);
    m.fence(-2, -10, 42, 42, 8);
    m.hunterBox = { x0: 6, z0: 33, x1: 32, z1: 41 };
  },
};
