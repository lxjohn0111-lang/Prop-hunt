// "Green Room" — the waiting lounge where players hang out (and practise disguises) while the lobby fills.
import { mood } from './moods.js';

export default {
  id: 'lobby', name: 'The Green Room', desc: 'Warm up those disguises.', seed: 4242, lobby: true,
  build(m) {
    m.env = { ...m.env, ...mood('warm'), indoor: true, music: 'lobby' };
    const r = m.rng, H = 3.6;
    m.spawnGrid('prop', 4, 5, 14, 9, 10);
    m.spawnGrid('hunter', 4, 5, 14, 9, 10);
    m.room(0, 0, 18, 14, { h: H, floor: 'wood_floor', wall: 'plaster_green', wall2: 'brick', ceil: 'ceiling_white', base: 'dark_trim', windows: [['s', 5, 2, 1.0, 1.4], ['s', 13, 2, 1.0, 1.4]], frame: 'white_trim' });
    m.box(0.1, 0, 0.1, 17.9, 1.1, 0.12, 'wood_wall', { solid: false }); // wainscot
    m.lightGrid(0, 0, 18, 14, 3, 2, { y: H, lamp: 'ceiling_lamp', c: '#ffdcae', k: 1.2, r: 8 });
    // stage with neon sign
    m.box(4, 0, 0.1, 14, 0.5, 3, 'dark_floor', { bevel: 0.02 });
    m.box(4, 0.5, 0.15, 14, 0.52, 0.4, 'red_paint', { solid: false });
    m.box(5.5, 1.6, 0.12, 12.5, 2.9, 0.22, 'black', { solid: false, bevel: 0.03 });
    m.box(6, 1.9, 0.22, 12, 2.6, 0.26, 'glow_warm', { solid: false, bevel: 0.02 });
    m.light(9, 2.2, 1.2, '#ff7ab8', 1.4, 7);
    m.stairs(2.6, 1, 4, 3, 'e', 0, 0.5, 'dark_floor', 2);
    m.prop('jukebox', 13.5, 0.7, 0, { y: 0.5 }); m.prop('guitar', 11.5, 1.0, 0.3, { y: 0.5 }); m.prop('toy_drum', 6.5, 1.2, 0, { y: 0.5 });
    // lounge furniture
    m.prop('sofa', 1.0, 7, Math.PI / 2); m.prop('sofa', 17.0, 7, -Math.PI / 2); m.prop('rug_round', 9, 7.5, 0, { fixed: true });
    const ct = m.prop('coffee_table', 2.4, 7, Math.PI / 2); m.on(ct, 'pizza_box', 0, 0); m.on(ct, 'soda_can_1', 0.3, 0.1);
    for (const x of [6, 7, 8]) m.prop('arcade_machine', x, 13.4, Math.PI);
    m.prop('vending_machine', 11, 13.4, Math.PI); m.prop('vending_machine', 12, 13.4, Math.PI); m.prop('water_cooler', 14, 13.5, Math.PI);
    m.prop('potted_plant', 0.5, 13.5); m.prop('tall_plant', 17.5, 13.5); m.prop('coat_rack', 17.4, 0.6);
    // climbable crate pile
    m.prop('wood_crate', 15.8, 3.6, 0, { fixed: true }); m.prop('wood_crate', 16.6, 3.6, 0, { fixed: true }); m.prop('wood_crate', 16.2, 3.6, 0.1, { y: 0.8, fixed: true });
    // a sampler of disguises from every map
    const sampler = ['traffic_cone', 'rubber_duck', 'cardboard_box', 'wood_barrel', 'teddy_bear', 'pumpkin', 'beach_ball', 'toy_robot', 'potted_plant', 'office_chair', 'trash_can', 'burger', 'milkshake', 'globe', 'cactus', 'bucket', 'space_helmet', 'treasure_chest', 'dino_skull', 'skull', 'lantern', 'toilet', 'alarm_clock', 'giant_duck', 'cat_loaf', 'soccer_ball', 'watermelon', 'coffee_machine', 'alien_plushie', 'crt_tv'];
    m.scatter(sampler, 1, 3.5, 17, 12.5, 26, { gap: 0.3 });
    m.bounds = { x0: -1, z0: -1, x1: 19, z1: 15 };
    m.hunterBox = null;
  },
};
