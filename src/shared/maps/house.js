// "Grandma's House" — cosy bungalow full of knick-knacks, with a back garden and shed
import { mood } from './moods.js';

export default {
  id: 'house', name: "Grandma's House", desc: 'Doilies, teapots and suspiciously many cats.', seed: 202,
  build(m) {
    m.env = { ...m.env, ...mood('warm'), indoor: false, music: 'cozy' };
    const H = 2.9, r = m.rng;
    m.spawnGrid('hunter', 6, -7, 12, -4.5, 6);
    m.spawnGrid('prop', 11.5, 9.2, 13.2, 11.2, 4);
    m.spawnGrid('prop', 15.2, 15, 17, 16.6, 4);
    // ground + garden
    m.floor(-8, -8, 32, 28, 'grass', -0.02, 0.3);
    m.floor(2.1, -7.5, 5.1, -2.2, 'cobble', 0.0);
    m.floor(-1, -2.2, 12, 0, 'wood_floor', 0.12); // porch
    m.stairs(2.6, -3.0, 4.6, -2.2, 's', 0, 0.12, 'wood_floor', 1);
    m.floor(0, 0, 24, 18, 'wood_floor', 0.12);
    m.level = 0.12;
    m.floor(10, 0, 18, 8, 'checker_red', 0.122); m.floor(18, 0, 24, 7, 'tile_blue', 0.122);
    m.ceil(-0.4, -0.4, 24.4, 18.4, H + 0.12, 'ceiling_white');
    m.box(-0.8, H + 0.32, -2.6, 24.8, H + 0.5, 18.8, 'roof_red', { bevel: 0.03 }); // flat roof w/ overhang
    m.box(1, H + 0.5, 6, 2.2, H + 2.0, 7.2, 'brick'); // chimney
    for (const x of [-0.6, 11.6]) m.box(x, 0.12, -2.4, x + 0.2, H + 0.32, -2.2, 'white_trim'); // porch posts
    const Y = 0.12;
    const winX = (xs) => xs.map((x) => ({ at: x, w: 1.4, y0: 0.9, h: 1.2, glass: true, frame: 'white_trim' }));
    // exterior walls (siding outside)
    m.wall(-0.1, 0, 24.1, 0, { h: H, y0: Y, s: 'wood_wall', s2: 'wallpaper_damask', open: [{ at: 3.6, w: 1.2, h: 2.2, frame: 'white_trim' }, ...winX([1.6, 7.5, 13.5, 21])], base: 'wood_trim', baseSide: 1 });
    m.wall(-0.1, 18, 24.1, 18, { h: H, y0: Y, s: 'wallpaper_stripe', s2: 'wood_wall', open: [{ at: 14, w: 1.1, h: 2.2, frame: 'white_trim' }, { at: 21, w: 1.6, h: 2.3, glass: false, frame: 'white_trim' }, ...winX([3, 7.5])], base: 'wood_trim', baseSide: -1 });
    m.wall(0, 0, 0, 18, { h: H, y0: Y, s: 'wood_wall', s2: 'wallpaper_damask', open: winX([3.5, 14]), base: 'wood_trim', baseSide: 1 });
    m.wall(24, 0, 24, 18, { h: H, y0: Y, s: 'plaster_yellow', s2: 'wood_wall', open: winX([3.5, 10, 15]), base: 'wood_trim', baseSide: -1 });
    // interior walls
    m.wall(10, 0, 10, 10, { h: H, y0: Y, s: 'wallpaper_damask', s2: 'plaster_cream', open: [{ at: 4.5, w: 1.6, h: 2.3, frame: 'wood_trim' }], base: 'wood_trim' });
    m.wall(0, 10, 10, 10, { h: H, y0: Y, s: 'wallpaper_damask', s2: 'wallpaper_blue', open: [{ at: 7.8, w: 1.0, h: 2.2, frame: 'wood_trim' }], base: 'wood_trim' });
    m.wall(10, 10, 10, 18, { h: H, y0: Y, s: 'wallpaper_blue', s2: 'wallpaper_stripe', open: [{ at: 15, w: 1.0, h: 2.2, frame: 'wood_trim' }], base: 'wood_trim' });
    m.wall(10, 8, 18, 8, { h: H, y0: Y, s: 'plaster_cream', s2: 'wallpaper_stripe', open: [{ at: 14, w: 1.8, h: 2.3, frame: 'wood_trim' }], base: 'wood_trim' });
    m.wall(18, 0, 18, 7, { h: H, y0: Y, s: 'plaster_cream', s2: 'tile_white', open: [{ at: 3.5, w: 1.0, h: 2.2, frame: 'white_trim' }], base: 'wood_trim' });
    m.wall(18, 7, 24, 7, { h: H, y0: Y, s: 'tile_white', s2: 'plaster_yellow', base: 'wood_trim' });
    m.wall(18, 7, 18, 18, { h: H, y0: Y, s: 'wallpaper_stripe', s2: 'plaster_yellow', open: [{ at: 12, w: 1.6, h: 2.3, frame: 'wood_trim' }], base: 'wood_trim' });
    // lights
    m.lightGrid(0, 0, 10, 10, 1, 1, { y: H + Y, lamp: 'ceiling_lamp', c: '#ffd9a0', k: 1.1, r: 8 });
    m.lightGrid(10, 0, 18, 8, 1, 1, { y: H + Y, lamp: 'ceiling_lamp', c: '#fff0d6', k: 1.1, r: 7 });
    m.lightGrid(10, 8, 18, 18, 1, 2, { y: H + Y, lamp: 'ceiling_lamp', c: '#ffd9a0', k: 0.9, r: 6 });
    m.lightGrid(0, 10, 10, 18, 1, 1, { y: H + Y, lamp: 'ceiling_lamp', c: '#ffcf96', k: 1.0, r: 7 });
    m.lightGrid(18, 0, 24, 7, 1, 1, { y: H + Y, lamp: 'ceiling_lamp', c: '#f6fbff', k: 1.0, r: 6 });
    m.lightGrid(18, 7, 24, 18, 1, 2, { y: H + Y, lamp: 'ceiling_lamp', c: '#ffe2b0', k: 0.9, r: 6 });
    m.light(3.6, 2.2, -1.2, '#ffcf8a', 0.8, 6);

    // ---- living room
    m.prop('rug_persian', 5, 5, 0, { fixed: true });
    m.prop('sofa', 5, 7.6, Math.PI);
    m.prop('armchair', 2.2, 5.2, Math.PI / 2 + 0.3); m.prop('armchair', 8.2, 5.4, -Math.PI / 2 - 0.3);
    const ct = m.prop('coffee_table', 5, 5.4, 0); m.on(ct, 'teapot', -0.2, 0); m.on(ct, 'coffee_mug_3', 0.25, 0.1); m.on(ct, 'cookie_jar', 0.35, -0.1);
    const tvs = m.prop('tv_stand', 5, 1.0, 0); m.on(tvs, 'crt_tv', 0, 0); m.prop('radio_old', 6.4, 0.5, -0.2); m.prop('floor_lamp', 1.0, 9.0);
    m.prop('fireplace', 0.5, 5, Math.PI / 2, { fixed: true });
    m.prop('bookshelf', 9.6, 8.5, -Math.PI / 2); m.prop('piano', 8.8, 1.0, 0);
    m.prop('cat_loaf', 5.4, 7.6, 0.5, { y: Y + 0.45 }); m.prop('knitting_basket', 3.1, 6.5); m.prop('potted_plant', 0.6, 0.6); m.prop('tall_plant', 9.4, 0.5);
    m.prop('table_lamp', 9.6, 6.6); m.on(tvs, 'vase_flowers', 0.38, 0.05);
    m.prop('globe_antique', 1.0, 2.5, 0.8); m.prop('pet_bowl', 9.0, 3.2); m.prop('slippers', 3.5, 7.9, 0.3);
    m.onWall('portrait_0', 'n', 2.5, 0, 1.5); m.onWall('painting_0', 's', 3, 10, 1.4); m.onWall('cuckoo_clock', 'e', 10, 2.2, 1.7); m.onWall('painting_3', 'w', 0, 8, 1.4);
    // ---- kitchen
    m.counter(10.2, 0.1, 15.5, 0.8); m.counter(17.2, 0.8, 17.9, 2.85);
    m.prop('fridge', 16.6, 0.5, 0, { y: Y }); m.prop('stove', 12.2, 0.45, 0, { y: Y });
    for (const [t, x] of [['toaster', 10.8], ['kettle', 13.4], ['microwave', 14.6], ['teapot', 11.6], ['cookie_jar', 15.2]]) m.prop(t, x, 0.42, 0);
    for (const [t, z] of [['bread_loaf', 1.1], ['flour_bag', 1.6], ['milk_carton', 2.05], ['egg_carton', 2.5]]) m.prop(t, 17.55, z, -Math.PI / 2);
    m.prop('coffee_machine', 15.05, 0.42, 0);
    const kt = m.prop('kitchen_table', 13.5, 4.5, 0.1);
    for (const [dx, dz, y] of [[0, -0.8, 0], [0, 0.8, Math.PI], [-0.8, 0, Math.PI / 2], [0.8, 0, -Math.PI / 2]]) m.prop('kitchen_chair', 13.5 + dx, 4.5 + dz, y + 0.1 + (r() - 0.5) * 0.3);
    m.on(kt, 'pie', 0, 0); m.on(kt, 'coffee_mug_1', 0.3, 0.25); m.on(kt, 'banana_bunch', -0.3, -0.2, 0.6);
    m.prop('trash_can', 10.4, 7.5); m.prop('mop_bucket', 11.2, 7.5, 0.4); m.prop('cat_loaf', 15.5, 7.2, 2.2); m.prop('pet_bowl', 16.3, 7.4);
    m.onWall('wall_clock', 's', 12, 8, 2.0); m.onWall('calendar_wall', 'w', 10, 6.5, 1.5);
    // ---- hallway / dining
    m.prop('grandfather_clock', 17.7, 9.0, -Math.PI / 2); m.prop('coat_rack', 10.5, 9.0);
    const dt = m.prop('kitchen_table', 14, 13, 0); m.on(dt, 'vase_flowers', 0, 0); m.on(dt, 'candelabra', 0.35, 0.2);
    for (const [dx, dz, y] of [[0, -0.8, 0], [0, 0.8, Math.PI], [-0.8, 0, Math.PI / 2], [0.8, 0, -Math.PI / 2]]) m.prop('kitchen_chair', 14 + dx, 13 + dz, y);
    m.prop('dresser', 16.2, 17.6, Math.PI); m.prop('laundry_basket', 11, 16.8); m.prop('washing_machine', 12.0, 17.6, Math.PI);
    m.prop('potted_plant', 17.5, 17.45); m.prop('old_trunk', 10.8, 11.5, Math.PI / 2); m.prop('rug_stripe', 14, 10.5, Math.PI / 2, { fixed: true });
    m.onWall('painting_1', 'e', 18, 15, 1.5); m.onWall('portrait_1', 'n', 14, 8, 1.5);
    // ---- bedroom
    m.prop('rug_round', 5, 14, 0, { fixed: true });
    m.prop('bed', 4, 16.9, Math.PI); m.prop('nightstand', 2.6, 17.6, Math.PI); m.prop('nightstand', 5.4, 17.6, Math.PI);
    m.prop('table_lamp', 2.6, 17.6, 0, { y: Y + 0.63 }); m.prop('alarm_clock_small', 5.4, 17.6, Math.PI, { y: Y + 0.63, });
    m.prop('wardrobe', 9.5, 16.5, -Math.PI / 2); m.prop('dresser', 0.4, 12.5, Math.PI / 2); m.prop('rocking_chair', 8, 12, -2.4);
    m.prop('knitting_basket', 7.2, 11.4); m.prop('slippers', 5.3, 15.2, 0.4); m.prop('teddy_small', 4.4, 16.3, Math.PI, { y: Y + 0.62, }); m.prop('cat_loaf', 3.6, 15.9, 0.8, { y: Y + 0.68 });
    m.prop('laundry_basket', 1.0, 10.7); m.prop('floor_lamp', 9.4, 10.6);
    m.onWall('painting_5', 'n', 5, 10, 1.6); m.onWall('portrait_0', 'w', 0, 15.5, 1.6);
    // ---- bathroom
    m.prop('bathtub', 23.1, 1.2, -Math.PI / 2 + Math.PI / 2 * 0, { y: Y }); m.prop('toilet', 21.0, 6.5, Math.PI); m.prop('sink_cabinet', 19.0, 6.6, Math.PI);
    m.prop('rubber_duck', 22.9, 1.1, 0.4, { y: Y + 0.55 }); m.prop('rubber_duck', 23.4, 1.5, 2.4, { y: Y + 0.55 });
    m.prop('laundry_basket', 18.6, 0.6); m.prop('toilet_paper_pack', 20.1, 6.6); m.prop('wet_floor_sign', 20.5, 3.5, 0.6); m.prop('small_plant', 19.0, 6.6, 0, { y: Y + 0.85 });
    // ---- sunroom
    m.prop('armchair', 21.5, 9.5, Math.PI * 0.8); m.prop('radio_old', 23.5, 8.0, -Math.PI / 2); m.prop('easel', 20, 15.5, 0.6);
    m.prop('potted_plant', 23.4, 17.4); m.prop('tall_plant', 18.6, 17.4); m.prop('cactus', 23.5, 12.2, 0, { y: Y }); m.prop('small_plant', 23.5, 13.0);
    m.prop('bird_house', 22.0, 13.5, 0.4); m.prop('vase_flowers', 19.2, 10.0); m.prop('knitting_basket', 22.2, 10.6);
    const st = m.prop('coffee_table', 21.8, 12.5, Math.PI / 2); m.on(st, 'teapot', 0, 0); m.on(st, 'coffee_mug_0', 0.25, 0.1);
    m.onWall('painting_4', 'e', 24, 15.6, 1.6); m.onWall('painting_2', 'n', 21, 7, 1.6);

    // ---- garden (south) + front yard
    m.level = 0;
    for (let x = -7; x < 31; x += 2) { m.box(x, 0, 26.9, x + 0.1, 1.1, 27.1, 'white_trim'); }
    m.box(-7.1, 0.7, 26.95, 31.1, 0.8, 27.05, 'white_trim'); m.box(-7.1, 0.25, 26.95, 31.1, 0.35, 27.05, 'white_trim');
    for (let z = -7; z < 27; z += 2) { m.box(-7.1, 0, z, -6.9, 1.1, z + 0.1, 'white_trim'); m.box(30.9, 0, z, 31.1, 1.1, z + 0.1, 'white_trim'); }
    m.box(-7.05, 0.7, -7.1, -6.95, 0.8, 27.1, 'white_trim'); m.box(30.95, 0.7, -7.1, 31.05, 0.8, 27.1, 'white_trim');
    // shed
    m.room(25, 20, 29.5, 24, { h: 2.4, floor: 'wood_floor', wall: 'wood_wall', ceil: 'wood_wall', doors: [['w', 22, 1.1]], light: 1, lightColor: '#ffd59a' });
    m.box(24.6, 2.4, 19.6, 29.9, 2.6, 24.4, 'roof_dark');
    m.prop('workbench', 27.2, 23.6, Math.PI); m.prop('toolbox', 27.6, 23.6, Math.PI, { y: 0.95 }); m.prop('step_ladder', 29.0, 20.5); m.prop('wheelie_bin', 25.6, 20.5);
    m.prop('gas_can', 28.9, 21.6); m.prop('bucket', 26.0, 23.4); m.prop('sack', 25.6, 22.2, 0.6);
    // garden stuff
    m.floor(8, 19, 22, 26, 'grass', 0.001, 0.05);
    m.prop('wood_bench', 6, 25.8, Math.PI); m.prop('bird_house', 2, 22); m.prop('wheelie_bin', -5.5, 19.2, 0.3); m.prop('wheelie_bin', -4.6, 19.2, -0.2);
    for (let i = 0; i < 6; i++) m.prop('pumpkin', 14 + (i % 3) * 0.7, 22 + Math.floor(i / 3) * 0.8, r() * 6);
    m.scatter(['bush', 'potted_plant', 'bucket', 'pumpkin', 'soccer_ball', 'watermelon', 'wood_crate', 'cat_loaf', 'mushroom', 'rock'], -6, 19, 24, 26.5, 18);
    m.scatter(['bush', 'bird_house', 'potted_plant', 'rock', 'mushroom', 'pumpkin'], -6.5, -6.5, 30.5, -3.5, 12);
    m.prop('rocking_chair', 9.5, -1.2, 0.3, { y: 0.12 }); m.prop('potted_plant', 0, -1.2, 0, { y: 0.12 }); m.prop('slippers', 7.2, -1.0, 1, { y: 0.12 });
    m.prop('pine_tree', -4, 10, 0.4); m.prop('pine_tree', 28, 6, 1.4); m.prop('pine_tree', 29, 14, 2.4);
    // spawns
    m.hunterBox = { x0: 1, z0: -7, x1: 10, z1: -4 };
  },
};
