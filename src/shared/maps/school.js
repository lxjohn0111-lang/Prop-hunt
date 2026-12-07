// "Old School" — hallway of lockers, two classrooms, science lab, gym and cafeteria
import { mood } from './moods.js';

export default {
  id: 'school', name: 'Old School', desc: 'Detention for everyone who gets found.', seed: 505,
  build(m) {
    m.env = { ...m.env, ...mood('day'), indoor: true, music: 'school' };
    const H = 3.4, r = m.rng;
    m.spawnGrid('hunter', 18, 31, 26, 33.5, 6);
    m.spawnGrid('prop', 4, 13.2, 36, 14.6, 10);
    m.floor(-6, -6, 46, 40, 'grass', -0.02, 0.3);
    m.floor(0, 0, 40, 30, 'linoleum', 0);
    m.floor(0, 12, 40, 16, 'checker', 0.002); // hallway
    m.floor(22, 16, 40, 30, 'wood_floor', 0.002); // gym
    m.ceil(-0.3, -0.3, 40.3, 30.3, H, 'ceiling_tile');
    const win = (a0, a1, st) => { const o = []; for (let a = a0; a <= a1; a += st) o.push({ at: a, w: 1.8, y0: 1.0, h: 1.6, glass: true, frame: 'white_trim' }); return o; };
    // shell
    m.wall(-0.2, 0, 40.2, 0, { h: H, s: 'brick', s2: 'plaster_cream', open: win(2, 38, 4), base: 'dark_trim', baseSide: 1 });
    m.wall(-0.2, 30, 40.2, 30, { h: H, s: 'plaster_cream', s2: 'brick', open: [{ at: 19.2, w: 2.4, h: 2.4, frame: 'steel' }, ...win(3, 15, 4)], base: 'dark_trim', baseSide: -1 });
    m.wall(0, 0, 0, 30, { h: H, s: 'brick', s2: 'plaster_cream', open: [{ at: 14, w: 2.0, h: 2.4, frame: 'steel' }], base: 'dark_trim', baseSide: 1 });
    m.wall(40, 0, 40, 30, { h: H, s: 'plaster_cream', s2: 'brick', open: [{ at: 14, w: 2.0, h: 2.4, frame: 'steel' }], base: 'dark_trim', baseSide: -1 });
    // classroom row (north): classroom A 0..14, lab 14..26, classroom B 26..40
    m.wall(0, 12, 40, 12, { h: H, s: 'plaster_green', s2: 'plaster_cream', open: [{ at: 4, w: 1.2, h: 2.2, frame: 'wood_trim' }, { at: 18, w: 1.2, h: 2.2, frame: 'wood_trim' }, { at: 30, w: 1.2, h: 2.2, frame: 'wood_trim' }, { at: 9, w: 2.4, y0: 1.2, h: 1.0, glass: true, frame: 'wood_trim' }, { at: 35, w: 2.4, y0: 1.2, h: 1.0, glass: true, frame: 'wood_trim' }], base: 'dark_trim' });
    m.wall(14, 0, 14, 12, { h: H, s: 'plaster_green', s2: 'tile_white', base: 'dark_trim' });
    m.wall(26, 0, 26, 12, { h: H, s: 'tile_white', s2: 'plaster_blue', base: 'dark_trim' });
    // south: cafeteria 0..22, gym 22..40
    m.wall(0, 16, 40, 16, { h: H, s: 'plaster_cream', s2: 'tile_mint', open: [{ at: 8, w: 2.4, h: 2.4, frame: 'steel' }, { at: 26, w: 2.4, h: 2.6, frame: 'steel' }, { at: 36, w: 2.4, h: 2.6, frame: 'steel' }], base: 'dark_trim' });
    m.wall(22, 16, 22, 30, { h: H, s: 'tile_mint', s2: 'brick_white', open: [{ at: 25.4, w: 1.6, h: 2.3, frame: 'steel' }], base: 'dark_trim' });
    m.lightGrid(0, 0, 14, 12, 2, 2, { y: H, lamp: 'fluoro_light', c: '#f6f8ff', k: 1, r: 7 });
    m.lightGrid(14, 0, 26, 12, 2, 2, { y: H, lamp: 'fluoro_light', c: '#f0fff8', k: 1, r: 7 });
    m.lightGrid(26, 0, 40, 12, 2, 2, { y: H, lamp: 'fluoro_light', c: '#f6f8ff', k: 1, r: 7 });
    m.lightGrid(0, 12, 40, 16, 5, 1, { y: H, lamp: 'fluoro_light', c: '#fff4e0', k: 0.9, r: 6 });
    m.lightGrid(0, 16, 22, 30, 3, 2, { y: H, lamp: 'ceiling_lamp', c: '#ffe8c8', k: 1.1, r: 8 });
    m.lightGrid(22, 16, 40, 30, 2, 2, { y: H, lamp: 'ceiling_lamp', c: '#fff6e6', k: 1.5, r: 11 });

    const classroom = (x0, x1, poster) => {
      const cx = (x0 + x1) / 2;
      m.onWall('chalkboard_wall', 'n', cx, 0, 1.0);
      const td = m.prop('teacher_desk', cx + 3, 2.2, Math.PI); m.on(td, 'globe', 0.5, 0); m.on(td, 'textbook_stack', -0.4, 0.1); m.on(td, 'coffee_mug_0', 0.1, 0.2); m.on(td, 'pencil_cup', -0.1, -0.2);
      m.prop('office_chair', cx + 3, 1.3, 0);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = x0 + 2.2 + i * ((x1 - x0 - 4) / 3), z = 4.5 + j * 1.8;
        if (r() < 0.1) continue;
        const dk = m.prop('school_desk', x, z, Math.PI);
        if (r() < 0.5) m.on(dk, ['textbook_stack', 'pencil_cup', 'lunch_tray', 'backpack', 'trophy', 'coffee_mug_3'][Math.floor(r() * 6)], (r() - 0.5) * 0.2, 0, r() * 6, { dy: 0.76 });
        m.prop('school_chair', x + (r() - 0.5) * 0.2, z + 0.62, Math.PI + (r() - 0.5) * 0.5);
      }
      m.prop('bookshelf', x0 + 0.4, 10.6, Math.PI / 2); m.prop('globe', x1 - 0.5, 0.6); m.prop('trash_can', x0 + 0.5, 0.5);
      m.prop('potted_plant', x1 - 0.5, 11.4); m.prop('easel', x0 + 1.2, 1.4, 0.5); m.prop('backpack', x1 - 1.5, 11.5, 0.4);
      m.onWall(poster, 's', cx, 12, 1.4); m.onWall('wall_clock', 's', cx + 3, 12, 2.6); m.onWall('school_poster_alphabet', 'n', cx, 0, 2.5);
    };
    classroom(0, 14, 'school_poster_world_map');
    classroom(26, 40, 'school_poster_planets');
    // science lab
    for (const z of [3.5, 7]) { m.counter(16, z - 0.5, 24, z + 0.5, 0.95, 'white_trim', 'marble_dark'); }
    for (const [x, z, t] of [[17, 3.5, 'microscope'], [19.5, 3.5, 'potion_0'], [22, 3.5, 'microscope'], [17.5, 7, 'potion_1'], [20, 7, 'potion_2'], [23, 7, 'globe'], [18.5, 7, 'crystal_ball']]) m.prop(t, x, z, r() * 6);
    for (const z of [2.6, 4.4, 6.1, 7.9]) for (const x of [17, 19, 21, 23]) if (r() < 0.7) m.prop('bar_stool', x, z, r());
    m.prop('skeleton_model', 25.2, 1.0, -0.7); m.prop('lab_tank', 15, 11, 0.4); m.prop('fire_extinguisher', 25.7, 10.5, -Math.PI / 2);
    m.onWall('school_poster_periodic', 'n', 20, 0, 1.6); m.onWall('chalkboard_wall', 'e', 26, 6.5, 1.0);
    // hallway lockers
    for (let x = 1; x < 39; x += 0.44) { if ([4, 18, 30].some((d) => Math.abs(d - x) < 1.0) || [8, 26, 36].some((d) => Math.abs(d - x) < 1.6)) continue; if (x > 6 && x < 12 && r() < 0.0) continue; m.prop('locker', x, 12.4, 0, { fixed: r() < 0.7 }); }
    m.prop('trophy_case', 20.5, 15.6, Math.PI);
    m.scatter(['backpack', 'textbook_stack', 'basketball', 'volleyball', 'trash_can', 'wet_floor_sign', 'mop_bucket', 'soccer_ball'], 1, 13.2, 39, 15.4, 9);
    m.onWall('exit_sign', 'w', 0, 14, 2.7); m.onWall('exit_sign', 'e', 40, 14, 2.7);
    // cafeteria
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const tx = 4 + i * 6, tz = 21 + j * 4.5;
      m.box(tx - 1.8, 0.72, tz - 0.5, tx + 1.8, 0.78, tz + 0.5, 'white_trim', { bevel: 0.01 });
      for (const sx of [-1.5, 1.5]) m.box(tx + sx - 0.06, 0, tz - 0.06, tx + sx + 0.06, 0.72, tz + 0.06, 'steel', { solid: false });
      for (const s of [-1, 1]) m.box(tx - 1.8, 0.42, tz + s * 0.85 - 0.18, tx + 1.8, 0.47, tz + s * 0.85 + 0.18, 'blue_paint', { bevel: 0.01 });
      for (let k = 0; k < 3; k++) if (r() < 0.7) m.prop(['lunch_tray', 'milk_carton', 'soda_can_1', 'burger', 'pizza_box', 'fries', 'backpack'][Math.floor(r() * 7)], tx - 1.2 + k * 1.2 + (r() - 0.5) * 0.3, tz + (r() - 0.5) * 0.4, r() * 6, { y: 0.78 });
    }
    m.counter(1, 28.6, 14, 29.6, 0.95, 'steel', 'steel');
    for (const [t, x] of [['cooking_pot', 2.5], ['deep_fryer', 5.0], ['pancake_stack', 7], ['pizza_stack', 9], ['milk_carton', 11], ['soda_cup', 12.5]]) m.prop(t, x, 29.1, Math.PI);
    m.prop('vending_machine', 21.2, 17.0, -Math.PI / 2); m.prop('vending_machine', 21.2, 18.1, -Math.PI / 2); m.prop('wheelie_bin', 15.5, 29.4, Math.PI);
    m.onWall('burger_poster', 'w', 0, 22, 1.5); m.onWall('menu_stand', 's', 7, 30, 1.9);
    // gym
    m.prop('basketball_hoop', 31, 29.5, Math.PI, { y: 2.2 }); m.onWall('scoreboard_wall', 'e', 40, 23, 2.2);
    for (let i = 0; i < 4; i++) m.prop('gym_mat', 29 + i * 0.7, 17.6, 0); m.prop('gym_mat', 29.5, 17.6, 0.1, { y: 0.15 });
    for (let i = 0; i < 4; i++) m.box(22.5 + i * 0.01, i * 0.45, 26.5 + i * 0.6, 22.5 + 6, (i + 1) * 0.45, 27.1 + i * 0.6, 'wood_floor', { bevel: 0.01 }); // bleachers
    m.scatter(['basketball', 'volleyball', 'soccer_ball', 'traffic_cone', 'gym_mat', 'bucket', 'backpack', 'trophy'], 23, 18, 39, 26, 12);
    m.box(30.95, 0.001, 16.1, 31.05, 0.004, 29.9, 'white', { solid: false });
    m.fence(-6, -6, 46, 40, 8);
    m.scatter(['bush', 'traffic_cone', 'wheelie_bin', 'soccer_ball', 'wood_bench', 'rock'], -5.5, 30.5, 45, 39, 12);
    m.hunterBox = { x0: 16, z0: 30.5, x1: 28, z1: 35 };
  },
};
