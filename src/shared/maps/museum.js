// "Museum After Dark" — moonlit museum: lobby + gift shop, dinosaur hall, Egyptian wing, art gallery,
// space & science hall and a central atrium with a mezzanine.
import { mood } from './moods.js';

export default {
  id: 'museum', name: 'Museum After Dark', desc: 'Please do not touch the exhibits. Unless they are players.', seed: 1212,
  build(m) {
    m.env = { ...m.env, ...mood('night', { exposure: 1.25 }), indoor: true, music: 'museum' };
    const r = m.rng, H = 6, Y = 0.04;
    m.spawnGrid('hunter', 18, -7.5, 26, -4.5, 6);
    m.spawnGrid('prop', 19, 14, 25, 16.5, 10);
    // grounds + front plaza
    m.floor(-6, -14, 50, 36, 'concrete', 0, 0.4);
    m.box(14, 0, -14, 30, 0.02, -1, 'cobble', { solid: false, uv: 1.2 });
    m.floor(0, 0, 44, 30, 'marble', Y, 0.3); m.boxes[m.boxes.length - 1].uv = 1.4;
    m.floor(16, 10, 28, 30, 'terrazzo', Y + 0.002); m.floor(0, 0, 16, 20, 'wood_floor', Y + 0.002); m.floor(28, 15, 44, 30, 'dark_floor', Y + 0.002);
    m.level = Y;
    m.ceil(-0.3, -0.3, 44.3, 30.3, H + Y, 'ceiling_white');
    m.box(-0.6, H + Y + 0.3, -0.6, 44.6, H + Y + 0.8, 30.6, 'stone_wall', { bevel: 0.05 });
    // skylight frames in the atrium
    for (let z = 13; z < 28; z += 5) m.box(17, H + Y - 0.25, z, 27, H + Y - 0.05, z + 3, 'glow_blue', { solid: false, bevel: 0 });
    const win = (xs, w = 2.2) => xs.map((x) => ({ at: x, w, y0: 1.6, h: 3.2, glass: true, frame: 'dark_trim' }));
    // shell
    m.wall(-0.2, 0, 44.2, 0, { h: H, y0: Y, s: 'stone_wall', s2: 'plaster_cream', open: [{ at: 22, w: 3.2, h: 3.2, frame: 'dark_trim' }, ...win([5, 11, 33, 39])], base: 'dark_trim', baseSide: 1 });
    m.wall(-0.2, 30, 44.2, 30, { h: H, y0: Y, s: 'plaster_cream', s2: 'stone_wall', open: win([22], 4), base: 'dark_trim', baseSide: -1 });
    m.wall(0, 0, 0, 30, { h: H, y0: Y, s: 'stone_wall', s2: 'plaster_green', open: win([6, 14, 25]), base: 'dark_trim', baseSide: 1 });
    m.wall(44, 0, 44, 30, { h: H, y0: Y, s: 'plaster_pink', s2: 'stone_wall', open: win([7, 22]), base: 'dark_trim', baseSide: -1 });
    // interior walls
    m.wall(16, 0, 16, 30, { h: H, y0: Y, s: 'plaster_green', s2: 'plaster_cream', open: [{ at: 5, w: 2.8, h: 3.4, frame: 'dark_trim' }, { at: 15, w: 2.8, h: 3.4, frame: 'dark_trim' }, { at: 22.9, w: 1.8, h: 3.0, frame: 'dark_trim' }], base: 'dark_trim' });
    m.wall(28, 0, 28, 30, { h: H, y0: Y, s: 'plaster_cream', s2: 'plaster_yellow', open: [{ at: 5, w: 2.8, h: 3.4, frame: 'dark_trim' }, { at: 12, w: 2.4, h: 3.0, frame: 'dark_trim' }, { at: 22, w: 2.8, h: 3.4, frame: 'dark_trim' }], base: 'dark_trim' });
    m.wall(0, 20, 16, 20, { h: H, y0: Y, s: 'plaster_green', s2: 'plaster_blue', open: [{ at: 8, w: 3, h: 3.4, frame: 'dark_trim' }], base: 'dark_trim' });
    m.wall(28, 15, 44, 15, { h: H, y0: Y, s: 'plaster_yellow', s2: 'plaster_pink', open: [{ at: 36, w: 3, h: 3.4, frame: 'dark_trim' }], base: 'dark_trim' });
    m.wall(16, 10, 28, 10, { h: H, y0: Y, s: 'plaster_cream', s2: 'plaster_cream', open: [{ at: 22, w: 4, h: 3.6, frame: 'dark_trim' }], base: 'dark_trim' });
    // lights: cool night ambience + warm exhibit spots
    m.lightGrid(16, 0, 28, 10, 2, 1, { y: H + Y, lamp: 'ceiling_lamp', c: '#ffe2b8', k: 1.1, r: 9 });
    m.lightGrid(0, 0, 16, 20, 2, 2, { y: H + Y, drop: 1.4, c: '#ffd9a8', k: 1.2, r: 10 });
    m.lightGrid(28, 0, 44, 15, 2, 1, { y: H + Y, drop: 1.4, c: '#ffb878', k: 1.2, r: 10 });
    m.lightGrid(28, 15, 44, 30, 2, 2, { y: H + Y, drop: 1.4, c: '#fff0dc', k: 1.1, r: 9 });
    m.lightGrid(0, 20, 16, 30, 2, 1, { y: H + Y, drop: 1.4, c: '#a8c8ff', k: 1.2, r: 10 });
    m.lightGrid(16, 10, 28, 30, 1, 3, { y: H + Y, drop: 0.6, c: '#9ab8ff', k: 1.3, r: 12 });
    // ---------------- lobby (16..28, 0..10)
    m.counter(17, 6.2, 21, 7.0, 1.05, 'dark_trim', 'marble_dark');
    m.prop('cash_register', 18, 6.6, Math.PI, { y: Y + 1.05 }); m.prop('desk_phone', 19.5, 6.6, Math.PI, { y: Y + 1.05 }); m.prop('office_chair', 18.6, 7.8, Math.PI);
    m.prop('info_kiosk', 25, 2, 0.4); m.prop('rope_post', 22, 3.2, 0); m.prop('rope_post', 22, 4.6, 0);
    for (const x of [17.4, 26.6]) m.prop('museum_bench', x, 1.4, Math.PI / 2);
    // gift shop shelves
    for (const z of [7.4, 8.8]) { m.prop('metal_shelving', 25.4, z, Math.PI / 2); }
    m.scatter(['toy_dino_small', 'globe', 'crystal_ball', 'alien_plush_small', 'teddy_small', 'textbook_stack', 'toy_rocket_small', 'puzzle_cube_small', 'geode', 'cardboard_box'], 22.5, 6.5, 27.5, 9.5, 6);
    m.prop('potted_plant', 16.6, 0.6); m.prop('potted_plant', 27.4, 0.6); m.prop('wet_floor_sign', 21, 2.2, 0.4); m.prop('trash_can', 27.4, 4.4);
    m.onWall('poster_team', 'n', 19, 10, 2.0);
    // ---------------- dinosaur hall (0..16, 0..20)
    m.box(3, Y, 6, 13, Y + 0.5, 14, 'rock', { bevel: 0.1 });
    m.prop('dino_skeleton', 8, 10, 0.3, { y: Y + 0.5, fixed: true });
    m.prop('rope_post', 2.4, 10, Math.PI / 2); m.prop('rope_post', 13.6, 10, Math.PI / 2);
    for (const [x, z] of [[2, 2], [14, 2], [2, 18], [14, 18]]) m.prop('pedestal', x, z);
    m.prop('dino_skull', 2, 2, 0.4, { y: Y + 1.06 }); m.prop('geode', 14, 2, 0, { y: Y + 1.06 }); m.prop('fossil_slab', 2, 18, 0.2, { y: Y + 1.06 }); m.prop('toy_dino_small', 14, 18, -0.6, { y: Y + 1.06 });
    m.prop('display_case', 6, 0.6, 0); m.prop('display_case', 10, 0.6, 0); m.prop('display_case', 6, 19.4, Math.PI);
    m.prop('fossil_slab', 8, 19.4, Math.PI); m.prop('museum_bench', 8, 4, 0); m.prop('info_kiosk', 15.4, 9, -Math.PI / 2);
    m.scatter(['rock', 'fossil_slab', 'dino_skull', 'geode', 'toy_dino_small', 'skull', 'wet_floor_sign', 'safety_barrier', 'mop_bucket'], 1, 1, 15, 19, 10);
    m.onWall('painting_2', 'w', 0, 10, 2.4);
    // ---------------- egyptian wing (28..44, 0..15)
    m.box(34, Y, 4.5, 38, Y + 0.3, 10.5, 'sand', { bevel: 0.05 });
    m.prop('sarcophagus', 36, 7.5, 0, { y: Y + 0.3 }); m.prop('mummy', 31, 13.8, Math.PI); m.prop('mummy', 41, 13.8, Math.PI);
    m.prop('stone_head', 42.8, 2, -Math.PI / 2); m.prop('stone_head', 29.4, 2, Math.PI / 2);
    for (const [x, z, t] of [[31, 5, 'ancient_urn'], [31, 9.5, 'greek_vase'], [41, 5, 'ming_vase'], [41, 9.5, 'ancient_urn']]) { m.prop('pedestal', x, z); m.prop(t, x, z, r() * 6, { y: Y + 1.06 }); }
    m.prop('display_case', 36, 0.6, 0); m.prop('coffin', 33, 13.5, Math.PI / 2); m.prop('rope_post', 36, 3.6, 0); m.prop('rope_post', 36, 11.4, 0);
    m.scatter(['ancient_urn', 'greek_vase', 'skull', 'sack', 'old_trunk', 'gold_pile', 'treasure_chest', 'candles', 'rock'], 29, 1, 43, 14, 9);
    // ---------------- art gallery (28..44, 15..30)
    const arts = ['painting_0', 'painting_1', 'painting_2', 'painting_3', 'painting_4', 'painting_5', 'portrait_0', 'portrait_1'];
    let ai = 0;
    for (const x of [31, 35, 39, 42]) m.onWall(arts[ai++ % arts.length], 's', x, 30, 2.0);
    for (const z of [18, 22, 26]) m.onWall(arts[ai++ % arts.length], 'e', 44, z, 2.0);
    for (const z of [20, 27]) m.onWall(arts[ai++ % arts.length], 'w', 28, z, 2.0);
    m.prop('modern_art', 36, 22.5, 0.4); m.prop('bust_statue', 32, 19, 0.6); m.prop('bust_statue', 40, 26, -2.5);
    for (const [x, z] of [[32, 26], [40, 19]]) { m.prop('pedestal', x, z); m.prop(['ming_vase', 'globe_antique', 'trophy', 'greek_vase'][Math.floor(r() * 4)], x, z, r() * 6, { y: Y + 1.06 }); }
    m.prop('museum_bench', 36, 26, 0); m.prop('museum_bench', 36, 18.6, 0); m.prop('easel', 42.6, 16.4, -0.6); m.prop('armor_suit', 28.6, 16, Math.PI / 2);
    m.scatter(['modern_art', 'bust_statue', 'vase_flowers', 'easel', 'owl_statue', 'rope_post', 'wet_floor_sign', 'step_ladder', 'bucket'], 29, 16, 43, 29, 8);
    // ---------------- space & science (0..16, 20..30)
    m.prop('meteorite', 8, 25, 0.4); m.prop('telescope', 2, 28.6, 0.8); m.prop('globe_antique', 14.5, 28.6); m.prop('skeleton_model', 1.2, 21.4, 0.6);
    m.prop('display_case', 5, 21, 0); m.prop('display_case', 11, 21, 0); m.prop('lab_tank', 14.8, 21.4, -0.4); m.prop('microscope', 4, 28.8, 0);
    m.prop('space_suit', 12, 29, Math.PI); m.prop('space_helmet', 9, 29.2, Math.PI); m.prop('toy_rocket', 1.3, 25, 0.2);
    m.scatter(['geode', 'meteorite', 'globe', 'microscope', 'space_helmet', 'alien_plush_small', 'crystal_ball', 'rock'], 1, 21, 15, 29, 8);
    // ---------------- atrium (16..28, 10..30) + mezzanine at 3m along the south wall
    const MZ = 3;
    m.box(16.1, MZ - 0.25, 24, 27.9, MZ, 29.9, 'marble', { bevel: 0.01 });
    m.box(16.1, MZ, 23.85, 23.4, MZ + 1.0, 24, 'steel', { bevel: 0.01 }); // railing (gap for stairs at 23.4..26.4 is the stairs top)
    m.box(26.4, MZ, 23.85, 27.9, MZ + 1.0, 24, 'steel', { bevel: 0.01 });
    m.box(16.4, MZ + 0.95, 23.8, 27.9, MZ + 1.05, 24.05, 'wood_trim', { solid: false });
    m.stairs(23.4, 13.6, 26.4, 24, 's', Y, MZ, 'marble_dark', 13);
    m.box(23.3, Y, 13.6, 23.4, MZ, 24, 'steel'); m.box(26.4, Y, 13.6, 26.5, MZ, 24, 'steel');
    m.prop('museum_bench', 19, 21, Math.PI / 2); m.prop('potted_plant', 16.6, 10.6); m.prop('tall_plant', 27.4, 10.6);
    m.prop('stone_head', 19, 12.5, 0.3); m.prop('dino_skull', 21.5, 22.5, 0.5);
    for (const x of [18, 21]) { m.prop('pedestal', x, 27, 0, { y: MZ }); }
    m.prop('ming_vase', 18, 27, 0, { y: MZ + 1.06 }); m.prop('bust_statue', 21, 27, 0.3, { y: MZ + 1.06 }); m.prop('telescope', 26.5, 28.5, 2.2, { y: MZ }); m.prop('museum_bench', 22, 29.4, Math.PI, { y: MZ });
    m.scatter(['wet_floor_sign', 'mop_bucket', 'trash_can', 'rope_post', 'geode', 'museum_bench', 'potted_plant', 'safety_barrier'], 16.5, 10.5, 23, 23.5, 7);
    // security office under the mezzanine (west part)
    m.wall(16, 24, 20.5, 24, { h: MZ - 0.25, y0: Y, s: 'plaster_grey', s2: 'plaster_grey', open: [{ at: 19.5, w: 1.0, h: 2.2, frame: 'steel' }] });
    m.wall(20.5, 24, 20.5, 30, { h: MZ - 0.25, y0: Y, s: 'plaster_grey', s2: 'plaster_grey' });
    m.prop('office_desk', 18, 28.8, Math.PI); m.prop('monitor_2', 18, 28.9, Math.PI, { y: Y + 0.75 }); m.prop('office_chair', 18, 27.8, 0); m.prop('coffee_mug_0', 18.6, 28.8, 0, { y: Y + 0.75 }); m.prop('donut_box', 17.5, 28.7, 0.2, { y: Y + 0.75 });
    m.light(18, MZ - 0.6, 27, '#d8ffe6', 0.8, 5);
    // plaza outside
    m.level = 0;
    m.scatter(['wood_bench', 'trash_can', 'potted_plant', 'traffic_cone', 'bush', 'safety_barrier'], -5, -13, 49, -1.5, 14);
    m.light(22, 3.5, -2, '#ffd9a0', 1.0, 9);
    m.fence(-6, -14, 50, 36, 12);
    m.bounds = { x0: -7, z0: -15, x1: 51, z1: 37 };
    m.hunterBox = { x0: 15, z0: -10, x1: 29, z1: -2 };
  },
};
