// "Spooky Manor" — two-storey haunted house on a stormy night: grand hall with stairs, library, dining room,
// kitchen, parlor; upstairs a bedroom, witch's lab, creepy nursery and bathroom. Graveyard out front.
import { mood } from './moods.js';

export default {
  id: 'manor', name: 'Spooky Manor', desc: 'The armor suit moved. Probably.', seed: 1111,
  build(m) {
    m.env = { ...m.env, ...mood('night', { hemi: { sky: '#8a96d8', ground: '#4a3a48', intensity: 1.45 } }), indoor: false, music: 'manor', lightning: true };
    const r = m.rng, H1 = 3.6, H2 = 3.2, U = H1, FT = 0.3;
    m.spawnGrid('hunter', 9, -11, 21, -8, 6);
    m.spawnGrid('prop', 11.5, 15, 16.5, 20.5, 10);
    // grounds
    m.floor(-14, -20, 44, 36, 'dark_grass', 0, 0.5); m.boxes[m.boxes.length - 1].uv = 1.4;
    m.box(13.5, 0, -20, 16.5, 0.02, 0, 'cobble', { solid: false });
    m.floor(0, 0, 30, 22, 'dark_floor', 0.04, 0.3);
    m.level = 0.04;
    const Y = 0.04;
    // ---------------- ground floor shell
    const win = (xs, y0 = 1.0, h = 1.7) => xs.map((x) => ({ at: x, w: 1.3, y0, h, glass: true, frame: 'dark_trim' }));
    m.wall(-0.2, 0, 30.2, 0, { h: H1, y0: Y, s: 'stone_wall', s2: 'wallpaper_damask', open: [{ at: 15, w: 2.2, h: 2.7, frame: 'wood_trim' }, ...win([3, 7, 23, 27])], base: 'dark_trim', baseSide: 1 });
    m.wall(-0.2, 22, 30.2, 22, { h: H1, y0: Y, s: 'wallpaper_damask', s2: 'stone_wall', open: [{ at: 26, w: 1.2, h: 2.3, frame: 'wood_trim' }, ...win([3, 7, 15, 22])], base: 'dark_trim', baseSide: -1 });
    m.wall(0, 0, 0, 22, { h: H1, y0: Y, s: 'stone_wall', s2: 'wallpaper_green', open: win([5, 16]), base: 'dark_trim', baseSide: 1 });
    m.wall(30, 0, 30, 22, { h: H1, y0: Y, s: 'wallpaper_purple', s2: 'stone_wall', open: win([5, 16]), base: 'dark_trim', baseSide: -1 });
    m.wall(10, 0, 10, 22, { h: H1, y0: Y, s: 'wallpaper_green', s2: 'wallpaper_damask', open: [{ at: 6, w: 1.4, h: 2.4, frame: 'wood_trim' }, { at: 16, w: 1.4, h: 2.4, frame: 'wood_trim' }], base: 'dark_trim' });
    m.wall(20, 0, 20, 22, { h: H1, y0: Y, s: 'wallpaper_damask', s2: 'wallpaper_purple', open: [{ at: 5, w: 1.4, h: 2.4, frame: 'wood_trim' }, { at: 17, w: 1.4, h: 2.4, frame: 'wood_trim' }], base: 'dark_trim' });
    m.wall(0, 11, 10, 11, { h: H1, y0: Y, s: 'wallpaper_green', s2: 'wallpaper_stripe', open: [{ at: 5, w: 1.2, h: 2.3, frame: 'wood_trim' }], base: 'dark_trim' });
    m.wall(20, 11, 30, 11, { h: H1, y0: Y, s: 'wallpaper_purple', s2: 'tile_white', open: [{ at: 25, w: 1.2, h: 2.3, frame: 'wood_trim' }], base: 'dark_trim' });
    // grand staircase in the hall (x 17.4..19.6, rising south z 5..13)
    m.stairs(17.4, 5, 19.7, 13, 's', Y, U, 'wood_trim', 15);
    m.box(17.3, Y, 5, 17.4, U, 13, 'wood_trim', { bevel: 0.01 }); // stringer
    // upstairs floor slab with stairwell hole x 17.4..19.7 z 5..13
    const slab = (x0, z0, x1, z1) => m.box(x0, U - FT, z0, x1, U, z1, 'wood_floor', { bevel: 0 });
    slab(-0.1, -0.1, 30.1, 5); slab(-0.1, 13, 30.1, 22.1); slab(-0.1, 5, 17.4, 13); slab(19.7, 5, 30.1, 13);
    // banister around the stairwell (open toward the top of the stairs at z 13)
    m.box(17.25, U, 5, 17.4, U + 1.0, 12.6, 'wood_trim', { bevel: 0.01 }); m.box(17.25, U, 4.85, 19.8, U + 1.0, 5, 'wood_trim', { bevel: 0.01 });
    for (let z = 5.4; z < 12.6; z += 0.6) m.cbox(17.32, U, z, 0.06, 1.0, 0.06, 'wood_trim', { solid: false });
    // ---------------- upstairs shell
    m.level = U;
    m.wall(-0.2, 0, 30.2, 0, { h: H2, y0: U, s: 'stone_wall', s2: 'wallpaper_damask', open: win([3, 7, 15, 23, 27], 0.9, 1.6), base: 'dark_trim', baseSide: 1 });
    m.wall(-0.2, 22, 30.2, 22, { h: H2, y0: U, s: 'wallpaper_damask', s2: 'stone_wall', open: win([3, 7, 15, 23, 27], 0.9, 1.6), base: 'dark_trim', baseSide: -1 });
    m.wall(0, 0, 0, 22, { h: H2, y0: U, s: 'stone_wall', s2: 'wallpaper_stripe', open: win([5, 16], 0.9, 1.6), base: 'dark_trim', baseSide: 1 });
    m.wall(30, 0, 30, 22, { h: H2, y0: U, s: 'wallpaper_purple', s2: 'stone_wall', open: win([5, 16], 0.9, 1.6), base: 'dark_trim', baseSide: -1 });
    m.wall(10, 0, 10, 22, { h: H2, y0: U, s: 'wallpaper_stripe', s2: 'wallpaper_damask', open: [{ at: 5, w: 1.3, h: 2.3, frame: 'wood_trim' }, { at: 16, w: 1.3, h: 2.3, frame: 'wood_trim' }], base: 'dark_trim' });
    m.wall(20, 0, 20, 22, { h: H2, y0: U, s: 'wallpaper_damask', s2: 'wallpaper_purple', open: [{ at: 2.5, w: 1.3, h: 2.3, frame: 'wood_trim' }, { at: 17, w: 1.3, h: 2.3, frame: 'wood_trim' }], base: 'dark_trim' });
    m.wall(0, 11, 10, 11, { h: H2, y0: U, s: 'wallpaper_stripe', s2: 'brick_dark', base: 'dark_trim' });
    m.wall(20, 11, 30, 11, { h: H2, y0: U, s: 'tile_white', s2: 'wallpaper_purple', base: 'dark_trim' });
    m.ceil(-0.3, -0.3, 30.3, 22.3, U + H2, 'plaster_white');
    // pitched roof (stepped) + chimney + tower
    for (let i = 0; i < 5; i++) m.box(-0.8 + i * 0.1, U + H2 + 0.25 + i * 0.6, -0.8 + i * 2.2, 30.8 - i * 0.1, U + H2 + 0.85 + i * 0.6, 22.8 - i * 2.2, 'roof_dark', { bevel: 0.05 });
    m.box(3, U + H2, 9, 5, U + H2 + 5, 11, 'brick_dark');
    m.box(24, U + H2, 1, 29, U + H2 + 6, 6, 'stone_wall'); m.box(23.6, U + H2 + 6, 0.6, 29.4, U + H2 + 6.5, 6.4, 'roof_dark'); m.box(25, U + H2 + 6.5, 2, 28, U + H2 + 8.5, 5, 'roof_dark', { bevel: 0.2 });
    m.box(24.5, U + H2 + 2.5, 0.95, 26, U + H2 + 4, 1.0, 'glow_warm', { solid: false });
    // porch
    m.box(12, 0, -3, 18, Y, 0, 'wood_floor'); m.cbox(12.3, Y, -2.7, 0.3, U - 0.2, 0.3, 'white_trim'); m.cbox(17.7, Y, -2.7, 0.3, U - 0.2, 0.3, 'white_trim');
    m.box(11.6, U - 0.2, -3.4, 18.4, U, 0, 'roof_dark', { bevel: 0.04 });
    m.light(15, 2.6, -1.8, '#ffb460', 1.0, 7, true);
    // ---------------- lights (flicker) & chandelier
    m.level = Y;
    const L = (x, y, z, c = '#ffb868', k = 1.1, rr = 8, fl = false) => m.lights.push({ x, y, z, c, k, r: rr, flicker: fl });
    m.prop('chandelier', 15, 9, 0, { y: U - 0.3 - 1.5, fixed: true }); L(15, U - 1.4, 9, '#ffc070', 1.6, 11, true); L(15, 2.4, 18, '#ffb060', 1.0, 8, true);
    L(5, 2.6, 5, '#ffcf90', 1.1, 8); L(5, 2.6, 16, '#ffb868', 1.1, 8, true); L(25, 2.6, 16, '#e6f0ff', 1.0, 8); L(25, 2.6, 5, '#ff9a5a', 1.2, 8, true);
    L(5, U + 2.4, 5, '#ffb070', 1.0, 8, true); L(5, U + 2.4, 16, '#8aff9a', 1.2, 8, true); L(25, U + 2.4, 16, '#ffb0d0', 0.9, 8, true); L(25, U + 2.4, 5, '#dff0ff', 0.9, 7); L(15, U + 2.4, 5, '#ffb868', 0.9, 8); L(15, U + 2.4, 17, '#ffb868', 0.9, 8, true);
    // ---------------- grand hall
    m.prop('rug_persian', 14, 2.5, 0, { fixed: true }); m.prop('rug_persian', 14, 17, Math.PI / 2, { fixed: true });
    m.prop('armor_suit', 10.6, 2, Math.PI / 2); m.prop('armor_suit', 10.6, 10, Math.PI / 2); m.prop('grandfather_clock', 19.6, 15.5, -Math.PI / 2); m.prop('coat_rack', 12, 0.6);
    m.prop('gargoyle', 11, 21.4, Math.PI); m.prop('candelabra', 13.5, 13.5); m.prop('owl_statue', 16.5, 21.5, Math.PI);
    m.onWall('portrait_0', 'e', 20, 8, 1.6); m.onWall('portrait_1', 'w', 10, 13, 1.6); m.onWall('painting_3', 's', 15, 22, 1.5);
    m.scatter(['pumpkin', 'jack_o_lantern', 'candles', 'skull', 'raven', 'broomstick', 'ghost_sheet', 'vase_flowers', 'old_trunk', 'cat_loaf'], 10.5, 0.5, 17, 21.5, 9);
    // ---------------- library (W, front)
    for (let z = 0.6; z < 10.4; z += 1.06) if (Math.abs(z + 0.2 - 6) > 1.4) m.prop('bookshelf', 9.6, z + 0.2, -Math.PI / 2, { fixed: r() < 0.5 });
    for (let x = 0.7; x < 9.4; x += 1.06) if (x < 2 || x > 4.5 && x < 5.5 || x > 8) {} else m.prop('bookshelf', x, 0.35, 0, { fixed: r() < 0.5 });
    m.prop('fireplace', 0.45, 6, Math.PI / 2, { fixed: true }); L(1.0, 0.6, 6, '#ff7a30', 1.4, 6, true);
    m.prop('armchair', 2.2, 4.4, Math.PI * 0.7); m.prop('armchair', 2.2, 7.6, Math.PI * 0.3); m.prop('rug_persian', 3, 6, Math.PI / 2, { fixed: true });
    const lt = m.prop('coffee_table', 3.6, 6, Math.PI / 2); m.on(lt, 'spell_book', -0.2, 0); m.on(lt, 'candles', 0.25, 0);
    m.prop('globe_antique', 6.5, 9.5); m.prop('rocking_chair', 7.5, 3.5, 2.5); m.prop('floor_lamp', 1.0, 10.2); m.prop('giant_book', 5.5, 2.5, 0.4);
    m.scatter(['spell_book', 'candles', 'skull', 'owl_statue', 'raven', 'textbook_stack', 'crystal_ball', 'teapot'], 1, 1, 9, 10.5, 6);
    // ---------------- dining (W, back)
    for (const x of [3, 6.5]) { const t = m.prop('kitchen_table', x, 16.5, 0); m.on(t, ['candelabra', 'teapot', 'pie', 'skull'][Math.floor(r() * 4)], 0, 0); m.on(t, 'candles', 0.4, 0.1); for (const [dx, dz, y] of [[0, -0.8, 0], [0, 0.8, Math.PI]]) m.prop('kitchen_chair', x + dx, 16.5 + dz, y); }
    m.prop('dresser', 0.6, 13, Math.PI / 2); m.prop('vase_flowers', 0.6, 13, 0, { y: Y + 0.95 }); m.prop('piano', 8.5, 21.2, Math.PI); m.prop('grandfather_clock', 0.4, 20.5, Math.PI / 2);
    m.onWall('portrait_0', 'n', 5, 11, 1.5); m.onWall('painting_5', 'w', 0, 16.5, 1.5);
    m.scatter(['pumpkin', 'cat_loaf', 'teapot', 'vase_flowers', 'candles', 'pie', 'cooking_pot'], 1, 12, 9.4, 21.4, 5);
    // ---------------- kitchen (E, back)
    m.counter(20.2, 21.2, 25.3, 21.8, 0.92, 'wood_trim', 'marble_dark'); m.counter(26.7, 21.2, 29.8, 21.8, 0.92, 'wood_trim', 'marble_dark'); m.counter(29.2, 11.2, 29.8, 21.2, 0.92, 'wood_trim', 'marble_dark');
    m.prop('stove', 22, 21.4, Math.PI); m.prop('fridge', 20.5, 11.6, 0);
    for (const [t, x] of [['cauldron', 23.5], ['teapot', 25], ['cooking_pot', 26.4], ['pie', 27.8]]) m.prop(t, x, 21.45, r() * 6, { y: Y + 0.92 });
    for (const [t, z] of [['jack_o_lantern', 13], ['potion_0', 15], ['bread_loaf', 17], ['cookie_jar', 19]]) m.prop(t, 29.5, z, -Math.PI / 2, { y: Y + 0.92 });
    const kt = m.prop('kitchen_table', 25, 16, 0); m.on(kt, 'pumpkin', 0, 0); m.prop('kitchen_chair', 25, 15.2, 0); m.prop('kitchen_chair', 25, 16.8, Math.PI);
    m.scatter(['wood_barrel', 'sack', 'broom', 'bucket', 'pumpkin', 'mushroom', 'flour_bag', 'cardboard_box'], 20.6, 12, 28.6, 20.5, 7);
    // ---------------- parlor (E, front)
    m.prop('sofa', 25, 8.4, Math.PI); m.prop('armchair', 22, 6.5, Math.PI / 2); m.prop('crt_tv', 25, 1.2, 0); m.prop('radio_old', 28.8, 1.0, -0.4);
    const pt = m.prop('coffee_table', 25, 7.6, 0); m.on(pt, 'crystal_ball', 0, 0);
    m.prop('table_lamp', 29, 10.2, 0); m.prop('coffin', 28.5, 5.5, 0.05); m.prop('rug_persian', 25, 6, 0, { fixed: true });
    m.scatter(['candelabra', 'cat_loaf', 'ghost_sheet', 'vase_flowers', 'skull', 'pumpkin', 'raven'], 20.6, 0.6, 29.4, 10.4, 6);
    // ---------------- upstairs
    m.level = U;
    // landing
    m.prop('armor_suit', 10.6, 19, Math.PI / 2); m.prop('grandfather_clock', 19.6, 21.4, Math.PI); m.prop('rocking_chair', 12, 2, 0.6);
    m.prop('rug_persian', 14, 17.5, 0, { fixed: true }); m.onWall('portrait_1', 'n', 15, 0, 1.6);
    m.scatter(['ghost_sheet', 'old_trunk', 'candles', 'raven', 'toy_soldier_small', 'pumpkin', 'broomstick'], 10.5, 0.5, 17, 21.5, 7);
    // bedroom (W, front)
    m.prop('bed', 2, 3, 0); m.prop('nightstand', 3.2, 0.5, 0); m.prop('candles', 3.2, 0.5, 0, { y: U + 0.6 }); m.prop('wardrobe', 9.5, 2.5, -Math.PI / 2); m.prop('dresser', 6, 0.5, 0);
    m.prop('old_trunk', 2, 5.4, 0); m.prop('rocking_chair', 7, 8, 2.2); m.prop('rug_persian', 4, 7, 0, { fixed: true });
    m.scatter(['slippers', 'ghost_sheet', 'cat_loaf', 'candelabra', 'teddy_small', 'laundry_basket'], 1, 6, 9.4, 10.5, 4);
    // witch's lab (W, back)
    m.prop('cauldron', 5, 16.5, 0); L(5, U + 0.9, 16.5, '#6aff7a', 1.3, 6, true);
    m.counter(0.2, 12, 0.9, 21.5, 0.9, 'wood_trim', 'wood_trim');
    for (let z = 12.5; z < 21; z += 1.0) m.prop(['potion_0', 'potion_1', 'potion_2', 'skull', 'spell_book', 'crystal_ball', 'candles'][Math.floor(r() * 7)], 0.55, z, Math.PI / 2, { y: U + 0.9 });
    m.prop('skeleton_model', 9.3, 12, -0.6); m.prop('lab_tank', 9.3, 21.3, -0.4); m.prop('owl_statue', 3, 21.4, Math.PI); m.prop('broomstick', 8, 21.4, 0.3);
    m.scatter(['mushroom', 'potion_1', 'spell_book', 'raven', 'skull', 'candles', 'pumpkin', 'jack_o_lantern'], 2, 12.5, 9, 20.5, 6);
    // nursery (E, back)
    m.prop('rocking_horse_small', 24, 15, 0.6); m.prop('toy_soldier_small', 26, 13, -0.4); m.prop('teddy_small', 28.5, 20.5, -2.4); m.prop('bed', 28.6, 13.5, -Math.PI / 2); m.prop('jack_in_box_small', 22, 19.5, 0.3);
    m.scatter(['toy_block_small_0', 'toy_block_small_3', 'toy_car_small', 'toy_drum_small', 'dice_small', 'stacking_rings_small', 'spinning_top_small', 'ghost_sheet', 'alien_plush_small', 'toy_train_small', 'toy_soldier_small', 'piggy_bank_small'], 20.6, 11.6, 29.4, 21.4, 12);
    // bathroom (E, front)
    m.prop('bathtub', 28.6, 2, Math.PI / 2); m.prop('toilet', 21, 0.6, 0); m.prop('sink_cabinet', 23, 0.4, 0); m.prop('rubber_duck', 28.6, 2.6, 0.4, { y: U + 0.55 });
    m.scatter(['rubber_duck', 'laundry_basket', 'toilet_paper_pack', 'bucket', 'mop_bucket', 'broom'], 20.8, 4, 29, 10.4, 5);
    // ---------------- graveyard + garden
    m.level = 0;
    m.box(-12, 0, -18, -11.8, 1.2, 34, 'dark_trim', { solid: false }); // iron fence posts look
    for (let i = 0; i < 26; i++) { const x = -11 + (i % 9) * 2.2 + (r() - 0.5) * 0.6, z = -17 + Math.floor(i / 9) * 4.5 + (r() - 0.5) * 0.8; if (x > 11 && x < 19) continue; m.prop('tombstone', x, z, (r() - 0.5) * 0.5 + Math.PI, { fixed: r() < 0.6 }); }
    for (const [x, z] of [[-6, -6], [36, -10], [38, 14], [-8, 28], [34, 30], [24, -16]]) m.prop('pine_tree', x, z, r() * 6, { fixed: true });
    m.prop('gargoyle', 12, -3.5, Math.PI); m.prop('gargoyle', 18, -3.5, Math.PI);
    m.prop('jack_o_lantern', 12.6, -1.2, 0.3, { y: Y }); m.prop('jack_o_lantern', 17.4, -1.2, -0.3, { y: Y });
    L(12.6, 0.5, -1.2, '#ff8a2a', 0.8, 5, true); L(17.4, 0.5, -1.2, '#ff8a2a', 0.8, 5, true); L(-2, 3, -10, '#a8c0ff', 0.8, 12);
    m.scatter(['pumpkin', 'jack_o_lantern', 'bush', 'mushroom', 'raven', 'skull', 'tombstone', 'coffin', 'wood_barrel', 'broomstick', 'cauldron', 'rock', 'tree_stump', 'lantern'], -13, -19, 43, 35, 46);
    m.fence(-14, -20, 44, 36, 14);
    m.bounds = { x0: -15, z0: -21, x1: 45, z1: 37 };
    m.hunterBox = { x0: 7, z0: -13, x1: 23, z1: -6 };
  },
};
