// "Rocket Diner" — 50s roadside diner at dusk: booths, counter, kitchen, arcade corner and parking lot
import { mood } from './moods.js';

export default {
  id: 'diner', name: 'Rocket Diner', desc: 'Grab a shake. Become a shake. Gas up across the street.', seed: 606,
  build(m) {
    m.env = { ...m.env, ...mood('dusk'), indoor: false, music: 'diner' };
    const H = 3.6, r = m.rng;
    m.spawnGrid('hunter', 4, 22, 14, 25, 6);
    m.spawnGrid('prop', 9.2, 1.5, 10.8, 6, 6);
    m.floor(-10, -10, 40, 32, 'asphalt', 0, 0.4);
    m.floor(-1, -1, 27, 15, 'concrete', 0.04);
    m.floor(0, 0, 26, 14, 'checker', 0.06);
    m.floor(18, 0, 26, 8, 'tile_white', 0.062);
    m.level = 0.06;
    const Y = 0.06;
    m.ceil(-0.3, -0.3, 26.3, 14.3, H + Y, 'ceiling_white');
    m.box(-0.8, H + Y + 0.2, -0.8, 26.8, H + Y + 0.6, 14.8, 'metal_panel', { bevel: 0.04 });
    m.box(-0.85, H + Y - 0.1, 14.2, 26.85, H + Y + 0.25, 14.45, 'red_paint', { solid: false }); // trim band
    m.box(-0.85, H + Y - 0.1, -0.45, 26.85, H + Y + 0.25, -0.2, 'red_paint', { solid: false });
    const bigWin = (xs) => xs.map((x) => ({ at: x, w: 2.6, y0: 1.0, h: 1.9, glass: true, frame: 'steel' }));
    m.wall(-0.2, 14, 26.2, 14, { h: H, y0: Y, s: 'tile_mint', s2: 'steel', open: [{ at: 8.85, w: 1.5, h: 2.3, glass: false, frame: 'steel' }, ...bigWin([2.5, 5.5, 12.5, 15.5])], base: 'red_paint', baseSide: -1 });
    m.wall(-0.2, 0, 26.2, 0, { h: H, y0: Y, s: 'steel', s2: 'tile_mint', open: [{ at: 22, w: 1.2, h: 2.2, frame: 'steel' }, ...bigWin([3, 7])], base: 'red_paint', baseSide: 1 });
    m.wall(0, 0, 0, 14, { h: H, y0: Y, s: 'steel', s2: 'tile_mint', open: bigWin([4, 10]), base: 'red_paint', baseSide: 1 });
    m.wall(26, 0, 26, 14, { h: H, y0: Y, s: 'tile_mint', s2: 'steel', open: [{ at: 11, w: 1.2, h: 2.2, frame: 'steel' }], base: 'red_paint', baseSide: -1 });
    // kitchen wall with pass-through window
    m.wall(18, 0, 18, 8, { h: H, y0: Y, s: 'tile_mint', s2: 'tile_white', open: [{ at: 5.5, w: 3, y0: 1.1, h: 0.9 }, { at: 1.3, w: 1.1, h: 2.2, frame: 'steel' }] });
    m.wall(18, 8, 26, 8, { h: H, y0: Y, s: 'tile_white', s2: 'tile_mint', open: [{ at: 23, w: 1.1, h: 2.2, frame: 'steel' }] });
    m.lightGrid(0, 0, 18, 14, 3, 2, { y: H + Y, lamp: 'ceiling_lamp', c: '#ffd9b0', k: 1.2, r: 8 });
    m.lightGrid(18, 0, 26, 8, 2, 1, { y: H + Y, lamp: 'fluoro_light', c: '#f2fbff', k: 1.0, r: 6 });
    m.lightGrid(18, 8, 26, 14, 1, 1, { y: H + Y, lamp: 'ceiling_lamp', c: '#ff9ad8', k: 1.2, r: 7 });
    // counter with stools (along kitchen wall)
    m.counter(12.5, 1.0, 13.3, 7.5, 1.05, 'red_paint', 'marble');
    m.counter(13.3, 6.7, 17.2, 7.5, 1.05, 'red_paint', 'marble');
    for (let z = 1.6; z < 7; z += 0.9) m.prop('bar_stool', 11.8, z, Math.PI / 2 + (r() - 0.5));
    for (let x = 13.9; x < 17; x += 0.9) m.prop('bar_stool', x, 8.2, Math.PI + (r() - 0.5));
    const on = [['milkshake', 12.9, 2], ['napkin_dispenser', 12.9, 3.1], ['salt_shaker', 12.9, 3.5], ['cake_stand', 12.9, 5.3], ['coffee_pot', 12.9, 6.5], ['soda_cup', 14.5, 7.1], ['pie', 16, 7.1], ['donut_box', 13.9, 7.1]];
    for (const [t, x, z] of on) m.prop(t, x, z, r() * 6, { y: Y + 1.05 });
    m.prop('cash_register', 16.7, 7.1, Math.PI, { y: Y + 1.05 });
    // booths along the north window
    for (let i = 0; i < 4; i++) {
      const x = 1.6 + i * 2.9;
      m.prop('diner_booth', x, 12.9, Math.PI); m.prop('diner_booth', x, 10.5, 0);
      const t = m.prop('diner_table', x, 11.7, 0);
      const items = ['burger', 'fries', 'milkshake', 'soda_cup', 'pancake_stack', 'hot_dog', 'napkin_dispenser', 'salt_shaker', 'pie', 'coffee_mug_1'];
      for (let k = 0; k < 3; k++) if (r() < 0.8) m.on(t, items[Math.floor(r() * items.length)], (k - 1) * 0.33, (r() - 0.5) * 0.3, r() * 6);
    }
    // tables in the middle
    for (const [x, z] of [[3, 4], [7, 4], [3, 7.4], [7, 7.4]]) {
      const t = m.prop('diner_table', x, z, 0);
      for (const [dx, dz, y] of [[0, -0.75, 0], [0, 0.75, Math.PI]]) m.prop('kitchen_chair', x + dx, z + dz, y + (r() - 0.5) * 0.4);
      m.on(t, ['burger', 'pizza_box', 'milkshake', 'fries'][Math.floor(r() * 4)], 0.1, 0);
    }
    m.prop('jukebox', 0.5, 1.2, Math.PI / 2); m.prop('potted_plant', 0.5, 0.5); m.prop('coat_rack', 12.0, 13.5);
    m.onWall('neon_diner', 'n', 9, 0, 2.6); m.onWall('burger_poster', 'e', 12.4, 4, 2.0 + 0.0); m.onWall('menu_stand', 'w', 18, 3.0, 2.5);
    m.onWall('wall_clock', 'n', 5, 0, 2.8); m.onWall('burger_poster', 'n', 14.5, 0, 1.8);
    // kitchen
    m.counter(19.15, 0.2, 21.3, 0.9, 0.95, 'steel', 'steel'); m.counter(22.7, 0.2, 25.8, 0.9, 0.95, 'steel', 'steel');
    m.counter(18.2, 3.6, 19.0, 7.5, 0.95, 'steel', 'steel');
    m.prop('stove', 19.95, 0.5, 0, { y: Y }); m.prop('deep_fryer', 23.3, 0.5, 0, { y: Y }); m.prop('deep_fryer', 24.1, 0.5, 0, { y: Y }); m.prop('fridge', 25.4, 7.4, Math.PI, { y: Y });
    for (const [t, x] of [['frying_pan', 23.2], ['cooking_pot', 24.1], ['toaster', 25.2]]) m.prop(t, x, 0.55, r(), { y: Y + 0.95 });
    for (const [t, z] of [['burger', 4.2], ['fries', 4.7], ['hot_dog', 5.2], ['pizza_box', 6.2], ['milkshake', 6.9]]) m.prop(t, 18.6, z, Math.PI / 2, { y: Y + 0.95 });
    m.prop('metal_shelving', 21.25, 7.5, Math.PI); m.prop('mop_bucket', 24.3, 7.4, 0.3); m.prop('wheelie_bin', 25.4, 3.5, -Math.PI / 2);
    m.scatter(['cardboard_box', 'flour_bag', 'sack', 'bucket', 'cooking_pot', 'cheese_wheel', 'pizza_stack'], 19.6, 1.6, 25.6, 6.6, 6);
    // arcade corner
    for (let i = 0; i < 4; i++) m.prop('arcade_machine', 19.2 + i * 0.9, 13.5, Math.PI);
    m.prop('arcade_machine', 25.5, 10, -Math.PI / 2); m.prop('jukebox', 25.6, 12.4, -Math.PI / 2); m.prop('balloon_bunch', 19, 9, 0.3);
    m.prop('rug_round', 22, 11, 0, { fixed: true }); m.scatter(['soda_cup', 'basketball', 'pizza_box', 'backpack', 'toy_car_small', 'teddy_small'], 19.5, 9, 24.5, 12.5, 4);
    // parking lot / roadside
    m.level = 0;
    for (let x = 0; x < 30; x += 3.2) m.box(x, 0.0, 17, x + 0.12, 0.012, 22, 'white', { solid: false });
    m.cbox(-4, 0, 18, 0.5, 7, 0.5, 'steel'); m.cbox(-4, 7, 18, 4.6, 2.2, 0.4, 'red_paint'); m.cbox(-4, 7.3, 18.25, 4.0, 1.6, 0.1, 'glow_warm', { solid: false });
    m.light(-4, 6, 19.4, '#ff6a9a', 1.6, 12); m.light(9, 3.2, 15.5, '#ffcf8a', 1.0, 9); m.light(20, 4, 18, '#9fd8ff', 1.0, 10);
    // ---- "Rocket Fuel" gas station across the lot: mini-mart + repair garage + pump canopy
    {
      const G = 0.08; m.level = G;
      m.box(20.4, -0.2, 22.4, 36.6, G - 0.02, 31.6, 'concrete', { bevel: 0.02 });          // apron
      m.room(21, 23, 36, 31, { h: 3.3, floor: 'linoleum', wall: 'plaster_cream', wall2: 'brick_white', ceil: 'ceiling_tile', base: 'dark_trim', frame: 'steel',
        doors: [['n', 26, 1.6, 2.3], ['n', 33.5, 3.6, 3.0], ['w', 29.2, 1.1, 2.2]], windows: [['n', 23.2, 2.6, 0.9, 1.6], ['n', 29.4, 2.0, 0.9, 1.6], ['e', 27, 1.6, 1.2, 1.2]] });
      m.box(31, G - 0.01, 23.1, 35.9, G + 0.004, 30.9, 'concrete_dark', { solid: false });   // garage floor
      m.wall(31, 23.1, 31, 30.9, { h: 3.3, y0: G, s: 'plaster_cream', s2: 'brick', open: [{ at: 29.6, w: 1.2, h: 2.2, frame: 'steel' }] });
      m.box(20.7, G + 3.3, 22.7, 36.3, G + 3.75, 31.3, 'roof_dark', { bevel: 0.03 });
      m.box(20.6, G + 3.0, 22.55, 36.4, G + 3.75, 22.75, 'red_paint', { solid: false });       // fascia
      m.box(23.5, G + 3.82, 22.6, 30.5, G + 4.9, 22.9, 'white', { bevel: 0.05 });            // roof sign
      m.box(23.7, G + 3.95, 22.55, 30.3, G + 4.75, 22.6, 'glow_warm', { solid: false });
      m.box(31.6, G + 3.05, 22.5, 35.4, G + 3.2, 22.7, 'hazard', { solid: false });          // garage lintel stripe
      m.lightGrid(21, 23, 31, 31, 2, 2, { y: G + 3.3, lamp: 'fluoro_light', c: '#f4fbff', k: 1.1, r: 7 });
      m.light(33.5, G + 2.8, 27, '#ffe6b8', 1.0, 7);
      // shop: sales counter, two gondolas, drinks fridges, coffee corner
      m.counter(27.4, 24.0, 30.6, 24.8, 1.0, 'red_paint', 'terrazzo');
      m.counter(29.9, 24.8, 30.6, 26.4, 1.0, 'red_paint', 'terrazzo');
      const reg = m.prop('cash_register', 28.2, 24.4, Math.PI, { y: G + 1.0 });
      m.prop('napkin_dispenser', 29.0, 24.4, 0.3, { y: G + 1.0 }); m.prop('donut_box', 30.25, 25.6, 1.4, { y: G + 1.0 });
      m.box(27.4, G, 25.4, 29.6, G + 2.2, 25.75, 'metal_panel', { bevel: 0.01 });            // cigarette / snack wall behind the till
      m.box(27.55, G + 1.55, 25.75, 29.45, G + 2.1, 25.79, 'red_paint', { solid: false }); m.box(27.7, G + 1.68, 25.79, 29.3, G + 1.97, 25.81, 'glow_warm', { solid: false });
      for (const y of [0.9, 1.4, 1.9]) m.box(27.45, G + y - 0.03, 25.0, 29.55, G + y, 25.4, 'steel', { bevel: 0.004 });
      m.shelf(['chips_bag', 'cookie_pack', 'soda_can_0', 'soda_can_2', 'cereal_box_1'], 27.5, 29.5, 25.2, G + 0.9, Math.PI, { axis: 'x' });
      m.shelf(['soup_can_1', 'soup_can_3', 'ketchup_bottle', 'mustard_bottle'], 27.5, 29.5, 25.2, G + 1.4, Math.PI, { axis: 'x' });
      const gond = (x0, x1, cz, stocks) => {
        m.box(x0, G, cz - 0.55, x1, G + 0.12, cz + 0.55, 'white', { bevel: 0.01 });
        m.box(x0, G + 0.12, cz - 0.04, x1, G + 1.75, cz + 0.04, 'metal_panel', { bevel: 0.005 });
        for (const y of [0.62, 1.12]) m.box(x0, G + y - 0.03, cz - 0.55, x1, G + y, cz + 0.55, 'steel', { bevel: 0.005 });
        for (const x of [x0, x1]) m.box(x - 0.03, G, cz - 0.57, x + 0.03, G + 1.82, cz + 0.57, 'red_paint', { bevel: 0.01 });
        m.box((x0 + x1) / 2 - 0.6, G + 1.9, cz - 0.02, (x0 + x1) / 2 + 0.6, G + 2.2, cz + 0.02, 'yellow_paint', { solid: false });
        for (const side of [-1, 1]) for (let x = x0 + 0.55; x < x1 - 0.45; x += 1.0) if (r() > 0.25) m.prop(stocks[Math.floor(r() * stocks.length)], x, cz + side * 0.3, side > 0 ? 0 : Math.PI, { y: G + 0.12, fixed: true, surface: false });
      };
      gond(22.0, 26.6, 26.9, ['stock_chips', 'stock_cookies', 'stock_cereal']);
      gond(22.0, 26.6, 29.0, ['stock_soda', 'stock_sauce', 'stock_soup', 'stock_tp']);
      for (let x = 21.3; x < 27.5; x += 1.2) {                                                   // glass-door drinks fridges on the back wall
        m.box(x, G, 30.1, x + 1.15, G + 2.3, 30.9, 'steel', { bevel: 0.01 }); m.box(x + 0.05, G + 0.15, 30.07, x + 1.1, G + 2.2, 30.1, 'glass');
        m.box(x + 0.08, G + 2.0, 30.11, x + 1.07, G + 2.05, 30.14, 'glow_white', { solid: false });
        for (const y of [0.5, 1.0, 1.5]) m.prop(['stock_soda', 'stock_milk'][Math.floor(r() * 2)], x + 0.58, 30.45, Math.PI, { y: G + y, fixed: true, surface: false });
      }
      m.counter(27.6, 30.2, 30.9, 30.9, 0.95, 'wood_trim', 'marble');                          // coffee bar
      m.prop('coffee_machine', 28.2, 30.55, Math.PI, { y: G + 0.95 }); m.prop('coffee_pot', 29.0, 30.5, 0, { y: G + 0.95 }); m.prop('soda_cup', 29.6, 30.5, 0, { y: G + 0.95 }); m.prop('microwave', 30.4, 30.55, Math.PI, { y: G + 0.95 });
      m.prop('freezer_chest', 28.6, 28.2, Math.PI / 2); m.prop('vending_machine', 21.6, 24.0, Math.PI / 2);
      m.prop('wet_floor_sign', 25.0, 24.4, 0.4); m.prop('trash_can', 27.0, 23.5, 0); m.prop('shopping_basket', 26.9, 25.6, 0.3);
      m.onWall('poster_cat', 'n', 22.6, 23, 2.3); m.onWall('wall_clock', 's', 25, 31, 2.7); m.onWall('exit_sign', 'w', 21, 29.2, 2.55);
      m.dress(['chips_bag', 'soda_can_1', 'soda_can_3', 'cookie_pack', 'cereal_box_0', 'cereal_box_3', 'milk_carton', 'soup_can_2', 'toilet_paper_pack', 'detergent', 'water_jug', 'bread_loaf', 'egg_carton', 'soda_sixpack'], 21.5, 26, 27, 30, 2.2);
      m.dress(['soda_cup', 'donut_box', 'coffee_mug_1', 'chips_bag'], 27.4, 23.8, 31, 31, 1.2);
      // garage: car on a two-post lift, wheels off, workbench wall
      for (const [x, z] of [[31.75, 25.2], [35.25, 25.2], [31.75, 28.6], [35.25, 28.6]]) m.cbox(x, G, z, 0.22, 2.4, 0.22, 'yellow_paint');
      m.box(31.9, G + 0.95, 24.6, 35.1, G + 1.05, 29.2, 'metal_dark', { bevel: 0.01 });        // lift arms
      m.box(32.5, G + 1.05, 24.9, 34.5, G + 1.6, 28.9, 'blue_paint', { bevel: 0.14 });         // car body
      m.box(32.65, G + 1.6, 25.9, 34.35, G + 2.15, 27.9, 'white', { bevel: 0.12 });            // cabin
      m.box(32.6, G + 1.65, 25.85, 34.4, G + 2.05, 25.9, 'glass', { bevel: 0 }); m.box(32.6, G + 1.65, 27.9, 34.4, G + 2.05, 27.95, 'glass', { bevel: 0 });
      m.box(33.05, G + 1.14, 24.86, 33.95, G + 1.36, 24.9, 'dark_trim', { solid: false });     // grille
      for (const x of [32.62, 33.98]) m.box(x, G + 1.18, 24.86, x + 0.4, G + 1.32, 24.9, 'glow_warm', { solid: false }); // headlights
      for (const x of [32.62, 34.08]) m.box(x, G + 1.2, 28.9, x + 0.3, G + 1.32, 28.94, 'red_paint', { solid: false });  // tail lights
      m.box(32.45, G + 1.05, 24.8, 34.55, G + 1.13, 24.9, 'steel', { solid: false }); m.box(32.45, G + 1.05, 28.9, 34.55, G + 1.13, 29.0, 'steel', { solid: false });
      m.box(31.2, G, 23.4, 31.9, G + 0.012, 30.6, 'hazard', { solid: false });
      m.prop('workbench', 35.25, 30.1, Math.PI); m.prop('tire_stack', 35.4, 23.9, 0); m.prop('tire_stack', 34.6, 23.9, 0.4);
      m.prop('toolbox', 35.0, 30.2, Math.PI, { y: G + 0.9 }); m.prop('oil_drum', 31.6, 30.4, 0); m.prop('jerrycan', 32.3, 30.5, 0.2);
      for (const [x, z] of [[33.0, 24.2], [34.0, 30.3], [32.1, 27.0]]) m.prop('tire', x, z, r() * 3);
      m.prop('step_ladder', 32.4, 29.6, 0.6); m.prop('hand_truck', 35.4, 27.0, -Math.PI / 2);
      m.onWall('calendar_wall', 'e', 36, 28.8, 1.7);
      m.scatter(['gas_can', 'jerrycan', 'bucket', 'cardboard_box', 'cable_spool', 'hard_hat', 'traffic_cone', 'propane_tank'], 31.3, 23.4, 35.8, 30.7, 6);
      // pump canopy + two pumps
      m.level = 0;
      for (const [x, z] of [[32.4, 17.4], [38.6, 17.4], [32.4, 21.4], [38.6, 21.4]]) m.cbox(x, 0, z, 0.32, 4.3, 0.32, 'white');
      m.box(31.4, 4.3, 16.6, 39.6, 4.75, 22.2, 'white', { bevel: 0.05 }); m.box(31.35, 4.42, 16.55, 39.65, 4.66, 22.25, 'red_paint', { solid: false });
      m.box(32.2, 4.28, 17.4, 38.8, 4.3, 21.4, 'glow_white', { solid: false });
      m.light(33.8, 3.9, 19.4, '#eaf6ff', 1.1, 8); m.light(37.2, 3.9, 19.4, '#eaf6ff', 1.1, 8);
      for (const x of [34.2, 36.8]) {
        m.box(x - 0.5, 0, 17.9, x + 0.5, 0.2, 20.9, 'concrete', { bevel: 0.03 });
        m.cbox(x, 0.2, 19.4, 0.62, 1.55, 0.42, 'red_paint', { bevel: 0.04 });
        m.cbox(x, 1.75, 19.4, 0.7, 0.28, 0.48, 'white', { bevel: 0.04 });
        m.box(x - 0.2, 1.15, 19.17, x + 0.2, 1.4, 19.18, 'glow_warm', { solid: false }); m.box(x - 0.2, 1.15, 19.62, x + 0.2, 1.4, 19.63, 'glow_warm', { solid: false });
        m.box(x + 0.31, 0.7, 19.3, x + 0.36, 1.3, 19.5, 'black', { solid: false });             // hose
        m.cbox(x, 0.2, 18.2, 0.16, 0.6, 0.16, 'yellow_paint'); m.cbox(x, 0.2, 20.6, 0.16, 0.6, 0.16, 'yellow_paint');
      }
      m.prop('wheelie_bin', 39.3, 23.2, -Math.PI / 2); m.prop('water_jug', 31.9, 19.0, 0); m.prop('gas_can', 35.6, 18.4, 0.6);
    }
    m.scatter(['traffic_cone', 'wheelie_bin', 'oil_drum', 'tire', 'cardboard_box', 'shopping_cart', 'pizza_box', 'soda_cup', 'safety_barrier', 'gas_can'], -9, 15.5, 39, 31, 22);
    m.scatter(['wheelie_bin', 'wheelie_bin', 'cardboard_box', 'pallet', 'wood_crate', 'oil_drum'], 27.5, -9, 39, 14, 10);
    m.prop('toy_rocket', 12, 27, 0.3, { fixed: false });
    m.prop('bush', -8, -6); m.prop('cactus', -6, -8); m.prop('pine_tree', 38.6, 28); m.prop('pine_tree', 18, 30.5); m.prop('bush', 20, 31.2);
    m.fence(-10, -10, 40, 32, 9);
    m.hunterBox = { x0: 2, z0: 20, x1: 16, z1: 27 };
  },
};
