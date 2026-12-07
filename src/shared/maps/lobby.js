// "Green Room" — the backstage lounge where everyone warms up (and practises disguises) while the lobby fills.
// Every object sits where it belongs: snacks on the bar, toys and gadgets on the display tables, crates in the
// corner, so the warm-up already teaches the core skill: blend in by matching what's around you.
import { mood } from './moods.js';

export default {
  id: 'lobby', name: 'The Green Room', desc: 'Warm up those disguises.', seed: 4242, lobby: true,
  build(m) {
    m.env = { ...m.env, ...mood('warm'), indoor: true, music: 'lobby' };
    const W = 24, D = 17, H = 3.8;
    m.spawnGrid('prop', 8, 7, 16, 10.5, 10);
    m.spawnGrid('hunter', 8, 7, 16, 10.5, 10);
    m.room(0, 0, W, D, { h: H, floor: 'wood_floor', wall: 'plaster_green', wall2: 'brick', ceil: 'ceiling_white', base: 'dark_trim', windows: [['s', 4, 2.2, 1.0, 1.5], ['s', 20, 2.2, 1.0, 1.5]], frame: 'white_trim' });
    // wainscot + picture rail
    for (const [x0, z0, x1, z1] of [[0.1, 0.1, W - 0.1, 0.13], [0.1, D - 0.13, W - 0.1, D - 0.1], [0.1, 0.1, 0.13, D - 0.1], [W - 0.13, 0.1, W - 0.1, D - 0.1]]) {
      m.box(x0, 0, z0, x1, 1.1, z1, 'wood_wall', { solid: false });
      m.box(x0 - 0.01, 1.1, z0 - 0.01, x1 + 0.01, 1.16, z1 + 0.01, 'dark_trim', { solid: false });
      m.box(x0 - 0.01, 2.9, z0 - 0.01, x1 + 0.01, 2.94, z1 + 0.01, 'white_trim', { solid: false });
    }
    m.lightGrid(0, 0, W, D, 3, 2, { y: H, lamp: 'ceiling_lamp', c: '#ffd6a0', k: 0.8, r: 8.5, drop: 1.25 });
    // exposed ceiling beams + four pillars with round benches break up the big hall
    for (let x = 2; x < W; x += 4) m.box(x - 0.14, H - 0.32, 0.1, x + 0.14, H, D - 0.1, 'dark_trim', { bevel: 0.02, solid: false });
    m.box(0.1, H - 0.26, D / 2 - 0.12, W - 0.1, H - 0.02, D / 2 + 0.12, 'dark_trim', { bevel: 0.02, solid: false });
    for (const [px, pz] of [[6.4, 5.6], [17.6, 5.6], [6.4, 12.0], [17.6, 12.0]]) {
      m.cbox(px, 0, pz, 0.5, H, 0.5, 'brick', { bevel: 0.02 });
      m.cbox(px, 0, pz, 0.62, 0.14, 0.62, 'dark_trim', { bevel: 0.02 }); m.cbox(px, H - 0.3, pz, 0.62, 0.12, 0.62, 'dark_trim', { bevel: 0.02, solid: false });
      m.cbox(px, 0, pz, 1.5, 0.44, 1.5, 'red_paint', { bevel: 0.05 }); m.cbox(px, 0.44, pz, 1.42, 0.05, 1.42, 'carpet_red', { bevel: 0.02 });
    }

    // ---- stage with the neon sign, a piano and the band corner
    m.box(6, 0, 0.1, 18, 0.5, 3.2, 'dark_floor', { bevel: 0.02 });
    m.box(6, 0.46, 3.1, 18, 0.52, 3.3, 'red_paint', { solid: false });
    m.stairs(4.6, 1.0, 6, 3.0, 'e', 0, 0.5, 'dark_floor', 2);
    m.stairs(18, 1.0, 19.4, 3.0, 'w', 0, 0.5, 'dark_floor', 2);
    m.onWall('neon_panic', 'n', 12, 0, 1.55);
    m.light(12, 2.3, 1.6, '#ff6aa8', 1.1, 7);
    m.prop('piano', 7.6, 1.0, 0, { y: 0.5 }); m.prop('kitchen_chair', 7.6, 1.9, Math.PI, { y: 0.5 });
    m.prop('jukebox', 16.8, 0.6, 0, { y: 0.5 }); m.prop('guitar', 15.4, 0.6, 0.25, { y: 0.5 });
    m.prop('toy_drum_small', 14.6, 1.6, 0.4, { y: 0.5 }); m.prop('floor_lamp', 9.4, 0.6, 0, { y: 0.5 });

    // ---- the bar (west wall): counter, back shelf, stools, snacks
    m.counter(3.2, 4.5, 4.0, 13.0, 1.05, 'red_paint', 'marble');
    m.counter(0.15, 4.5, 0.85, 13.0, 0.95, 'dark_trim', 'marble');
    m.box(0.12, 1.55, 4.5, 0.55, 1.6, 13.0, 'wood_trim'); m.box(0.12, 2.1, 4.5, 0.55, 2.15, 13.0, 'wood_trim');
    for (let z = 5.2; z < 12.6; z += 1.05) m.prop('bar_stool', 4.55, z, (m.rng() - 0.5) * 0.6);
    m.prop('cash_register', 3.6, 12.3, -Math.PI / 2, { y: 1.05 });
    m.prop('coffee_machine', 0.5, 5.2, Math.PI / 2); m.prop('microwave', 0.5, 6.3, Math.PI / 2); m.prop('toaster', 0.5, 7.4, Math.PI / 2);
    m.shelf(['soda_can_0', 'soda_can_1', 'soda_can_2', 'soda_can_3', 'milk_carton', 'ketchup_bottle', 'mustard_bottle', 'coffee_mug_1', 'coffee_mug_3'], 8.0, 12.8, 0.34, 1.6, Math.PI / 2, { axis: 'z', gaps: 0.25 });
    m.shelf(['cereal_box_0', 'cereal_box_2', 'chips_bag', 'cookie_pack', 'cookie_jar', 'donut_box'], 4.6, 12.8, 0.34, 2.15, Math.PI / 2, { axis: 'z', gaps: 0.2, maxH: 0.4 });
    m.dress(['burger', 'fries', 'milkshake', 'soda_cup', 'coffee_mug_0', 'coffee_mug_2', 'napkin_dispenser', 'salt_shaker', 'pie', 'hot_dog', 'coffee_pot'], 3.0, 4.4, 4.2, 13.1, 4);
    m.onWall('menu_stand', 'w', 0, 8.8, 2.55);
    m.prop('trash_can', 2.4, 13.7); m.prop('mop_bucket', 1.2, 14.6, 0.5);

    // ---- lounge (east): sofas around a rug, TV, lamps
    m.prop('rug_round', 20, 8.5, 0, { fixed: true });
    m.prop('sofa', 22.9, 8.5, -Math.PI / 2); m.prop('armchair', 20.2, 5.4, 0.15); m.prop('armchair', 20.2, 11.6, Math.PI - 0.15);
    const ct = m.prop('coffee_table', 20.6, 8.5, Math.PI / 2);
    m.on(ct, 'pizza_box', 0, 0.1); m.on(ct, 'soda_can_1', 0.32, -0.12); m.on(ct, 'soda_can_2', -0.3, -0.15); m.on(ct, 'cookie_pack', -0.1, 0.2, 0.4);
    const tv = m.prop('tv_stand', 17.4, 8.5, Math.PI / 2); m.on(tv, 'crt_tv', -0.12, 0); m.on(tv, 'vase_flowers', 0.36, 0);
    m.prop('floor_lamp', 23.3, 5.6); m.prop('floor_lamp', 23.3, 11.4); m.prop('tall_plant', 23.4, 13.6); m.prop('potted_plant', 23.4, 3.6);
    m.prop('cat_loaf', 22.5, 9.4, 0.6, { y: 0.45 }); m.prop('knitting_basket', 21.6, 13.0); m.prop('bookshelf', 18.4, 16.6, Math.PI);
    m.onWall('painting_2', 'e', W, 8.5, 1.9); m.onWall('wall_clock', 'e', W, 4.2, 2.4);

    // ---- arcade + vending corner (south wall)
    for (let i = 0; i < 3; i++) m.prop('arcade_machine', 7.2 + i * 0.85, 16.45, Math.PI);
    m.prop('vending_machine', 11.4, 16.5, Math.PI); m.prop('vending_machine', 12.5, 16.5, Math.PI);
    m.prop('water_cooler', 13.6, 16.6, Math.PI); m.prop('trash_can', 14.3, 16.6); m.prop('coat_rack', 15.3, 16.4);
    m.prop('potted_plant', 0.6, 16.4); m.prop('wheelie_bin', 5.6, 16.4, Math.PI);

    // ---- prop wardrobe: two display tables with things from every map (all at their real size)
    const tables = [[9.2, 13.2], [14.8, 13.2]];
    for (const [x, z] of tables) m.prop('conference_table', x, z, 0, { fixed: true });
    const small = ['teapot', 'globe', 'cactus', 'desk_lamp', 'rubber_duck', 'alarm_clock_small', 'teddy_small', 'toy_car_small', 'skull', 'crystal_ball', 'potion_1',
      'lantern', 'cookie_jar', 'radio_old', 'small_plant', 'trophy', 'microscope', 'space_helmet', 'toy_rocket_small', 'alien_plush_small', 'jack_in_box_small',
      'piggy_bank_small', 'toy_dino_small', 'coffee_machine', 'kettle', 'vase_flowers', 'candelabra', 'stapler', 'desk_fan', 'table_lamp'];
    m.dress(small, 7.8, 12.4, 16.4, 14.0, 6);
    for (const [x, z] of tables) for (const dx of [-0.8, 0.8]) m.prop('office_chair', x + dx, z - 0.95, (m.rng() - 0.5) * 0.8);

    // ---- crate corner (climbable) + loading clutter (north-east)
    m.prop('wood_crate', 21.4, 1.0, 0, { fixed: true }); m.prop('wood_crate', 22.2, 1.0, 0, { fixed: true }); m.prop('wood_crate', 21.8, 1.0, 0.1, { y: 0.7, fixed: true });
    m.prop('wood_crate', 23.2, 2.0, 0.2); m.prop('wood_barrel', 20.0, 0.8); m.prop('cardboard_box', 23.2, 3.0, 0.5); m.prop('cardboard_box_open', 19.9, 2.0, -0.3);
    m.prop('traffic_cone', 19.4, 3.6); m.prop('hand_truck', 23.4, 0.5, 0.3);
    // north-west: costume rack corner
    m.prop('coat_rack', 0.6, 0.6); m.prop('wardrobe', 2.0, 0.45, 0); m.prop('laundry_basket', 3.4, 0.5); m.prop('mirror_stand', 3.8, 1.8, -0.6);
    m.prop('step_ladder', 0.7, 2.6, 0.8);

    // centre: a big rug to gather on, with a couple of beanbag-ish spots; sports gear by the lounge
    m.prop('rug_persian', 12, 8.8, 0, { fixed: true });
    m.prop('soccer_ball', 17.6, 12.6); m.prop('beach_ball_small', 18.3, 13.4); m.prop('basketball', 17.2, 13.5); m.prop('backpack', 16.6, 4.3, 0.4);
    m.prop('pumpkin', 5.4, 3.6, 0.3); m.prop('pumpkin', 18.8, 3.7, -0.5); m.prop('potted_plant', 5.3, 15.9); m.prop('tall_plant', 0.6, 3.8);
    m.bounds = { x0: -1, z0: -1, x1: W + 1, z1: D + 1 };
    m.hunterBox = null;
  },
};
