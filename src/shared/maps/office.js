// "Cubicle Chaos" — open-plan office with meeting room, boss office, break room, server room & reception
import { mood } from './moods.js';

export default {
  id: 'office', name: 'Cubicle Chaos', desc: 'Hide among the paperwork. Nobody notices one more stapler.', seed: 101,
  build(m) {
    m.env = { ...m.env, ...mood('office'), indoor: true, music: 'office' };
    const H = 3.2;
    m.floor(0, 0, 36, 28, 'carpet_grey');
    m.floor(22, 18, 36, 28, 'terrazzo', 0.002);
    m.floor(0, 18, 12, 28, 'linoleum', 0.002);
    m.floor(12, 18, 22, 28, 'rubber_floor', 0.002);
    m.ceil(-0.3, -0.3, 36.3, 28.3, H, 'ceiling_tile');
    const wins = (a0, a1, step, skip = []) => { const o = []; for (let a = a0; a <= a1 + 1e-6; a += step) if (!skip.some((s) => Math.abs(s - a) < 0.6)) o.push({ at: a, w: 2.0, y0: 0.8, h: 1.8, glass: true, frame: 'steel' }); return o; };
    // shell (outside brick, inside plaster)
    m.wall(-0.2, 0, 36.2, 0, { h: H, s: 'brick_white', s2: 'plaster_white', open: wins(2.5, 34, 3), base: 'dark_trim', baseSide: 1 });
    m.wall(-0.2, 28, 36.2, 28, { h: H, s: 'plaster_white', s2: 'brick_white', open: wins(3, 33, 5, [18, 28]), base: 'dark_trim', baseSide: -1 });
    m.wall(0, 0, 0, 28, { h: H, s: 'brick_white', s2: 'plaster_white', open: wins(3, 15, 4), base: 'dark_trim', baseSide: 1 });
    m.wall(36, 0, 36, 28, { h: H, s: 'plaster_white', s2: 'brick_white', open: wins(3, 9, 3), base: 'dark_trim', baseSide: -1 });
    // meeting room (glass front)
    m.wall(22, 0, 22, 10, { h: H, s: 'plaster_white', open: [{ at: 2.6, w: 3.6, y0: 0.15, h: 2.5, glass: true, frame: 'steel' }, { at: 5.6, w: 1.1, h: 2.2, frame: 'steel' }, { at: 8.2, w: 2.6, y0: 0.15, h: 2.5, glass: true, frame: 'steel' }] });
    m.wall(22, 10, 36, 10, { h: H, s: 'plaster_white', s2: 'wallpaper_blue', open: [{ at: 33.5, w: 1.1, h: 2.2, frame: 'wood_trim' }], base: 'dark_trim' });
    // boss office
    m.wall(22, 10, 22, 18, { h: H, s: 'plaster_white', s2: 'wallpaper_blue', open: [{ at: 14, w: 1.1, h: 2.2, frame: 'wood_trim' }], base: 'dark_trim' });
    m.wall(22, 18, 36, 18, { h: H, s: 'wallpaper_blue', s2: 'plaster_cream', open: [{ at: 34.2, w: 1.1, h: 2.2, frame: 'wood_trim' }], base: 'dark_trim' });
    // north block: break room + server room + reception
    m.wall(0, 18, 22, 18, { h: H, s: 'plaster_white', s2: 'tile_mint', open: [{ at: 5.5, w: 2.6, h: 2.4 }, { at: 17, w: 1.2, h: 2.2, frame: 'steel' }], base: 'dark_trim' });
    m.wall(12, 18, 12, 28, { h: H, s: 'tile_mint', s2: 'metal_panel', open: [{ at: 25.5, w: 1.1, h: 2.2, frame: 'steel' }] });
    m.wall(22, 18, 22, 28, { h: H, s: 'metal_panel', s2: 'plaster_cream', open: [{ at: 21.5, w: 1.1, h: 2.2, frame: 'steel' }] });
    // lights
    m.lightGrid(0, 0, 22, 18, 4, 3, { y: H, lamp: 'fluoro_light', c: '#f3f6ff', k: 1.0, r: 8 });
    m.lightGrid(22, 0, 36, 10, 2, 1, { y: H, lamp: 'fluoro_light', c: '#f3f6ff', k: 1.0, r: 8 });
    m.lightGrid(22, 10, 36, 18, 1, 1, { y: H, lamp: 'ceiling_lamp', c: '#ffe2b8', k: 1.2, r: 9 });
    m.lightGrid(0, 18, 12, 28, 2, 1, { y: H, lamp: 'fluoro_light', c: '#f6fff4', k: 1.0, r: 8 });
    m.lightGrid(12, 18, 22, 28, 1, 2, { y: H, lamp: 'fluoro_light', c: '#cfe4ff', k: 0.9, r: 7 });
    m.lightGrid(22, 18, 36, 28, 2, 1, { y: H, lamp: 'ceiling_lamp', c: '#ffe8c8', k: 1.1, r: 9 });

    // ---------------- open office cubicles
    const r = m.rng;
    const deskItems = ['coffee_mug_0', 'coffee_mug_1', 'coffee_mug_2', 'coffee_mug_3', 'coffee_mug_4', 'paper_stack', 'stapler', 'desk_phone', 'small_plant', 'desk_lamp', 'pencil_cup', 'cactus', 'desk_fan', 'textbook_stack', 'rubber_duck', 'trophy'];
    const cubicle = (cx, cz) => {
      m.box(cx - 3.0, 0, cz - 0.04, cx + 3.0, 1.3, cz + 0.04, 'carpet_blue', { bevel: 0.01 });
      m.box(cx - 3.03, 1.3, cz - 0.06, cx + 3.03, 1.34, cz + 0.06, 'steel', { bevel: 0.01 });
      m.box(cx - 0.04, 0, cz - 1.6, cx + 0.04, 1.3, cz + 1.6, 'carpet_blue', { bevel: 0.01 });
      m.box(cx - 0.06, 1.3, cz - 1.63, cx + 0.06, 1.34, cz + 1.63, 'steel', { bevel: 0.01 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const dx = cx + sx * 1.5, dz = cz + sz * 0.42;
        const yaw = sz < 0 ? Math.PI : 0;
        const desk = m.prop('office_desk', dx, dz, yaw);
        m.on(desk, 'monitor_' + Math.floor(r() * 5), (r() - 0.5) * 0.3, -0.12);
        m.on(desk, 'keyboard', 0, 0.17);
        const it = Math.floor(r() * deskItems.length);
        m.on(desk, deskItems[it], 0.5, 0.05, r() * 6);
        if (r() < 0.6) m.on(desk, deskItems[(it + 3) % deskItems.length], -0.52, -0.05, r() * 6);
        m.prop('pc_tower', dx + 0.5, dz - sz * 0.05, yaw + Math.PI / 2, { y: 0 });
        if (r() < 0.85) m.prop('office_chair', dx + (r() - 0.5) * 0.3, cz + sz * 1.25, yaw + Math.PI + (r() - 0.5) * 0.8, { y: 0 });
        if (r() < 0.4) m.prop(['trash_can', 'paper_shredder', 'cardboard_box', 'backpack'][Math.floor(r() * 4)], dx - 0.55, cz + sz * 1.1, r() * 6, { y: 0 });
      }
      m.onWall('poster_' + ['cat', 'team', 'graph'][Math.floor(r() * 3)], 'n', cx - 1.5, cz + 0.04 - 0.1 + 0.02, 0.45);
    };
    for (const cx of [4.2, 11, 17.8]) for (const cz of [4.6, 11.6]) cubicle(cx, cz);
    // aisle stuff
    m.prop('water_cooler', 0.4, 8.2, Math.PI / 2);
    m.prop('photocopier', 0.6, 15.8, Math.PI / 2);
    m.prop('potted_plant', 0.5, 1.0); m.prop('potted_plant', 21.3, 0.6); m.prop('tall_plant', 0.5, 17.3); m.prop('tall_plant', 21.4, 17.3);
    m.prop('filing_cabinet', 8.0, 0.45, 0); m.prop('filing_cabinet', 8.5, 0.45, 0); m.prop('filing_cabinet', 14.5, 0.45, 0);
    m.prop('binder_shelf', 11.2, 0.3, 0); m.on(m.props[m.props.length - 1], 'desk_fan', 0.3, 0);
    m.prop('flip_chart', 21.3, 8.0, -Math.PI / 2);
    m.prop('coat_rack', 21.4, 15.5);
    m.prop('fire_extinguisher', 0.25, 12.0, Math.PI / 2);
    m.scatter(['cardboard_box', 'paper_stack', 'trash_can', 'office_chair', 'basketball', 'desk_fan'], 1, 7.2, 21, 9.0, 4);
    m.onWall('wall_clock', 'e', 22, 6, 2.3);
    m.onWall('calendar_wall', 'w', 0, 10, 1.5);
    m.onWall('exit_sign', 's', 17, 18, 2.5);

    // ---------------- meeting room
    const ct = m.prop('conference_table', 29, 5, 0);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) m.prop('office_chair', 27.6 + i * 0.95, 5 + s * 0.95, s > 0 ? Math.PI : 0, { y: 0 });
    m.on(ct, 'projector', 0, 0); m.on(ct, 'coffee_mug_1', -0.8, 0.2); m.on(ct, 'paper_stack', 0.7, -0.2); m.on(ct, 'desk_phone', 1.0, 0.1); m.on(ct, 'coffee_machine', -1.05, -0.3, 0.3);
    m.onWall('whiteboard_wall', 'e', 36, 5, 1.0);
    m.prop('flip_chart', 34.8, 1.2, -0.6);
    m.prop('potted_plant', 35.3, 9.2); m.prop('water_cooler', 23.0, 0.5);
    m.onWall('poster_graph', 'n', 26, 0, 1.4);

    // ---------------- boss office
    m.prop('rug_persian', 29, 14, 0, { fixed: true });
    const bd = m.prop('teacher_desk', 30.5, 15.4, Math.PI);
    m.on(bd, 'monitor_2', 0, -0.15); m.on(bd, 'keyboard', 0, 0.15); m.on(bd, 'desk_lamp', 0.55, -0.1); m.on(bd, 'globe', -0.55, -0.1); m.on(bd, 'coffee_mug_4', 0.35, 0.2);
    m.prop('office_chair', 30.5, 16.6, Math.PI);
    m.prop('bookshelf', 35.6, 12.2, -Math.PI / 2); m.prop('bookshelf', 35.6, 13.3, -Math.PI / 2);
    m.prop('sofa', 24, 13.8, Math.PI / 2); const btab = m.prop('coffee_table', 25.4, 13.8, Math.PI / 2); m.on(btab, 'paper_stack', 0, 0, 0.4); m.on(btab, 'trophy', 0.2, 0.25);
    m.prop('potted_plant', 35.2, 10.7); m.prop('armchair', 33.8, 15.4, -Math.PI * 0.75); m.prop('trophy_case', 22.9, 16.8, Math.PI / 2);
    m.prop('grandfather_clock', 22.4, 10.8, Math.PI / 2);
    m.onWall('portrait_0', 'n', 29, 10, 1.4); m.onWall('painting_2', 's', 27, 18, 1.4);

    // ---------------- break room
    m.counter(0.1, 18.2, 0.8, 24.5);
    m.prop('fridge', 0.5, 25.2, Math.PI / 2, { y: 0 });
    m.prop('microwave', 0.45, 19.0, Math.PI / 2); m.prop('coffee_machine', 0.45, 20.0, Math.PI / 2); m.prop('kettle', 0.45, 20.6, Math.PI / 2); m.prop('toaster', 0.45, 21.4, Math.PI / 2);
    m.prop('cookie_jar', 0.45, 22.2); m.prop('coffee_mug_0', 0.5, 22.8); m.prop('donut_box', 0.45, 23.6, 0.3);
    m.prop('vending_machine', 3.0, 27.45, Math.PI); m.prop('vending_machine', 4.1, 27.45, Math.PI);
    m.prop('water_cooler', 6.0, 27.6, Math.PI);
    for (const [tx, tz] of [[5.5, 21.5], [9, 24.5]]) {
      const t = m.prop('kitchen_table', tx, tz, 0);
      for (const [dx, dz, yy] of [[0, -0.75, 0], [0, 0.75, Math.PI], [-0.75, 0, Math.PI / 2], [0.75, 0, -Math.PI / 2]]) if (r() < 0.85) m.prop('kitchen_chair', tx + dx, tz + dz, yy + (r() - 0.5) * 0.4, { y: 0 });
      m.on(t, 'pizza_box', 0.1, 0.1, 0.3); m.on(t, ['soda_can_0', 'coffee_mug_3', 'chips_bag'][Math.floor(r() * 3)], -0.3, -0.2);
    }
    m.prop('trash_can', 11.5, 27.5); m.prop('wheelie_bin', 11.3, 19.0, -Math.PI / 2);
    m.prop('sofa', 10.9, 21.8, -Math.PI / 2);
    m.onWall('poster_cat', 's', 8, 28, 1.4); m.onWall('wall_clock', 'e', 12, 22.5, 2.2);

    // ---------------- server / copy room
    for (let i = 0; i < 4; i++) { m.prop('server_rack', 13.0 + i * 0.7, 27.5, Math.PI, { y: 0 }); }
    for (let i = 0; i < 3; i++) { m.prop('server_rack', 18.5 + i * 0.7, 23.5, 0, { y: 0 }); m.prop('server_rack', 18.5 + i * 0.7, 24.5, Math.PI, { y: 0 }); }
    m.prop('photocopier', 21.4, 20.0, -Math.PI / 2); m.prop('printer', 12.6, 19.3, Math.PI / 2);
    m.prop('metal_shelving', 16.0, 18.5, 0);
    m.prop('paper_shredder', 12.5, 22.0, Math.PI / 2);
    m.scatter(['cardboard_box', 'cardboard_box_open', 'paper_stack', 'toolbox', 'pc_tower', 'monitor_4', 'desk_fan'], 12.5, 19.5, 18, 26.5, 7);
    m.prop('step_ladder', 21.3, 27.2, 0.3);
    m.onWall('poster_graph', 'w', 12, 21.0, 1.3);

    // ---------------- reception / lobby
    m.box(27, 0, 21.0, 31, 1.05, 21.6, 'wood_trim'); m.box(26.9, 1.05, 20.9, 31.1, 1.12, 21.7, 'marble_dark');
    m.box(30.4, 0, 21.6, 31.0, 1.05, 23.5, 'wood_trim'); m.box(30.3, 1.05, 21.5, 31.1, 1.12, 23.6, 'marble_dark');
    m.box(27.5, 0.6, 21.6, 30.3, 0.75, 22.2, 'wood_trim');
    m.prop('office_chair', 28.8, 22.6, Math.PI);
    m.prop('monitor_1', 28.5, 21.6, Math.PI, { y: 0.75 }); m.prop('desk_phone', 29.6, 21.8, Math.PI, { y: 0.75 });
    m.prop('vase_flowers', 30.7, 21.3, 0, { y: 1.12 }); m.prop('small_plant', 27.3, 21.3, 0, { y: 1.12 });
    m.prop('sofa', 24.0, 26.9, Math.PI); m.prop('sofa', 22.7, 24.0, Math.PI / 2);
    const lt = m.prop('coffee_table', 24.2, 25.0, 0); m.on(lt, 'paper_stack', 0.2, 0); m.on(lt, 'coffee_mug_2', -0.3, 0.1);
    m.prop('tall_plant', 22.6, 27.4); m.prop('potted_plant', 35.3, 18.7); m.prop('potted_plant', 35.3, 27.3);
    // elevator doors
    for (const ez of [21.5, 25]) {
      m.box(35.75, 0, ez - 1.05, 35.95, 2.5, ez + 1.05, 'steel', { bevel: 0.02 });
      m.box(35.7, 0, ez - 0.02, 35.8, 2.3, ez + 0.02, 'black', { solid: false, bevel: 0 });
      m.box(35.82, 2.55, ez - 0.25, 35.88, 2.75, ez + 0.25, 'glow_warm', { solid: false, bevel: 0.005 });
    }
    m.onWall('exit_sign', 'e', 36, 23.25, 2.85);
    m.prop('wet_floor_sign', 33, 24, 0.5);
    m.prop('coat_rack', 35.4, 19.5);

    // spawns
    m.spawnGrid('hunter', 31.5, 24, 35, 27.5, 6);
    m.spawnGrid('prop', 2, 7.5, 20, 9.5, 10);
    m.hunterBox = { x0: 31.5, z0: 23.5, x1: 35.6, z1: 27.8 };
  },
};
