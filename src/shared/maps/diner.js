// "Rocket Diner" — 50s roadside diner at dusk: booths, counter, kitchen, arcade corner and parking lot
import { mood } from './moods.js';

export default {
  id: 'diner', name: 'Rocket Diner', desc: 'Grab a shake. Become a shake.', seed: 606,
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
    m.scatter(['traffic_cone', 'wheelie_bin', 'oil_drum', 'tire', 'cardboard_box', 'shopping_cart', 'pizza_box', 'soda_cup', 'safety_barrier', 'gas_can'], -9, 15.5, 39, 31, 22);
    m.scatter(['wheelie_bin', 'wheelie_bin', 'cardboard_box', 'pallet', 'wood_crate', 'oil_drum'], 27.5, -9, 39, 14, 10);
    m.prop('toy_rocket', 30, 22, 0.3, { fixed: false });
    m.prop('bush', -8, -6); m.prop('cactus', -6, -8); m.prop('pine_tree', 36, 28);
    m.fence(-10, -10, 40, 32, 9);
    m.hunterBox = { x0: 2, z0: 20, x1: 16, z1: 27 };
  },
};
