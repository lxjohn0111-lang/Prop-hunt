// "Giant's Playroom" — you are tiny. Climb the bookshelf, hide under the bed, become a crayon.
import { mood } from './moods.js';

export default {
  id: 'toys', name: "Giant's Playroom", desc: 'Everything is huge. Except you. Storm the block castle, ride the train set.', seed: 707,
  build(m) {
    m.env = { ...m.env, ...mood('warm'), indoor: true, music: 'toys' };
    const r = m.rng, H = 16, BIG = { uv: 7 };
    m.spawnGrid('hunter', 31, 24, 37, 28.5, 6);
    m.spawnGrid('prop', 16, 14, 24, 18, 10);
    m.floor(0, 0, 40, 36, 'wood_floor', 0, 0.4); m.boxes[m.boxes.length - 1].uv = 6;
    m.ceil(-0.5, -0.5, 40.5, 36.5, H, 'ceiling_white');
    m.wall(-0.5, 0, 40.5, 0, { h: H, t: 1, s: 'plaster_white', s2: 'wallpaper_blue', open: [{ at: 20, w: 12, y0: 6, h: 8, glass: true, frame: 'white_trim' }] });
    m.wall(-0.5, 36, 40.5, 36, { h: H, t: 1, s: 'wallpaper_blue', s2: 'plaster_white' });
    m.wall(0, 0, 0, 36, { h: H, t: 1, s: 'plaster_white', s2: 'wallpaper_blue' });
    m.wall(40, 0, 40, 36, { h: H, t: 1, s: 'wallpaper_blue', s2: 'plaster_white' });
    for (const b of m.boxes) if (b.s === 'wallpaper_blue') b.uv = 5;
    // giant baseboards
    m.box(0.5, 0, 0.5, 39.5, 1.0, 0.8, 'white_trim'); m.box(0.5, 0, 35.2, 39.5, 1.0, 35.5, 'white_trim');
    m.box(0.5, 0, 0.8, 0.8, 1.0, 35.2, 'white_trim'); m.box(39.2, 0, 0.8, 39.5, 1.0, 35.2, 'white_trim');
    // curtains + sill
    m.box(13, 5.6, 0.5, 27, 6.0, 2.0, 'white_trim');
    m.box(11.5, 1.2, 0.6, 13.5, 15, 1.4, 'red_paint', { uv: 2 }); m.box(26.5, 1.2, 0.6, 28.5, 15, 1.4, 'red_paint', { uv: 2 });
    m.light(20, 12, 4, '#fff1d6', 2.0, 20); m.light(8, 12, 18, '#ffd9a0', 1.6, 18); m.light(30, 12, 18, '#ffd9a0', 1.6, 18); m.light(20, 12, 30, '#ffe6c0', 1.6, 18);
    // round rug
    for (let i = 0; i < 4; i++) m.box(12 - i * 0.01 + i * 1.2, 0, 10 + i * 1.2, 28 - i * 1.2, 0.06 + i * 0.002, 24 - i * 1.2, ['carpet_red', 'carpet_blue', 'toy_yellow', 'carpet_green'][i], { bevel: 0.03 });
    // ---- giant bed (x 2..14, z 22..35) mattress top 4.6, underside 2.2
    for (const [x, z] of [[2.5, 22.5], [13.5, 22.5], [2.5, 34.5], [13.5, 34.5]]) m.cbox(x, 0, z, 1, 2.4, 1, 'wood_trim');
    m.box(2, 2.2, 22, 14, 3.0, 35, 'wood_trim', { bevel: 0.08 });
    m.box(2.2, 3.0, 22.2, 13.8, 4.6, 34.8, 'white', { bevel: 0.4 });
    m.box(2.0, 4.6, 22.0, 14.0, 4.9, 30.0, 'carpet_blue', { bevel: 0.25 }); // blanket
    m.box(4, 4.6, 31.5, 12, 5.8, 34.2, 'white', { bevel: 0.5 }); // pillow
    m.box(1.6, 2.2, 34.8, 14.4, 9, 35.4, 'wood_trim', { bevel: 0.08 }); // headboard
    // book staircase up to the bed
    const books = ['blue_paint', 'red_paint', 'green_paint', 'yellow_paint', 'orange_paint'];
    for (let i = 0; i < 5; i++) m.box(14.2 + i * 0.0, 0, 26 - i * 0.0 + 0, 18.2 - i * 0.6, 0.9 * (i + 1), 29.5 - i * 0.2, books[i], { bevel: 0.06 });
    // ---- giant desk (x 26..38, z 2..9) top at 6.2 + chair
    for (const [x, z] of [[26.5, 2.5], [37.5, 2.5], [26.5, 8.5], [37.5, 8.5]]) m.cbox(x, 0, z, 0.8, 5.8, 0.8, 'wood_trim');
    m.box(25.5, 5.8, 1.5, 38.5, 6.2, 9.5, 'wood_trim', { bevel: 0.08 });
    m.box(34, 0.0, 1.5, 38.4, 5.8, 9.4, 'white_trim'); // drawer block
    for (let i = 0; i < 4; i++) m.box(34.4, 0.6 + i * 1.35, 9.4, 38.0, 1.6 + i * 1.35, 9.5, 'white_trim', { solid: false });
    // chair: seat 3.2, steps via a toy-block pile
    for (const [x, z] of [[28, 11], [32, 11], [28, 15], [32, 15]]) m.cbox(x, 0, z, 0.5, 3.2, 0.5, 'toy_red');
    m.box(27.5, 3.2, 10.5, 32.5, 3.6, 15.5, 'toy_red', { bevel: 0.15 });
    m.box(27.5, 3.6, 15.0, 32.5, 8.5, 15.5, 'toy_red', { bevel: 0.15 });
    for (let i = 0; i < 3; i++) m.cbox(24.2 + i * 1.1, 0, 13, 1.1, 1.0 * (i + 1), 1.1, ['toy_yellow', 'toy_blue', 'toy_green'][i]);
    // desk top items
    m.prop('giant_book', 29, 4, 0.3, { y: 6.2 }); m.prop('giant_pencil', 31.5, 6, 1.0, { y: 6.2 }); m.prop('crayon_0', 33, 3.5, 0.4, { y: 6.2 }); m.prop('alarm_clock', 36.5, 3, -0.4, { y: 6.2 }); m.prop('toy_robot', 35, 7.5, -2.5, { y: 6.2 }); m.prop('puzzle_cube', 27.5, 7.5, 0.3, { y: 6.2 }); m.prop('piggy_bank', 37, 7, -0.6, { y: 6.2 });
    // ---- giant bookshelf (west wall), climbable ledges every 1m
    for (let i = 0; i < 6; i++) { m.box(0.5, 0.95 + i * 1.0, 4, 2.2 - i * 0.12, 1.05 + i * 1.0, 16, 'wood_trim', { bevel: 0.03 }); }
    m.box(0.5, 0, 3.6, 2.4, 7.2, 4.0, 'wood_trim'); m.box(0.5, 0, 16.0, 2.4, 7.2, 16.4, 'wood_trim');
    for (let i = 0; i < 5; i++) for (let z = 4.3; z < 15.5; z += 0.9 + r() * 0.6) if (r() < 0.55) m.box(0.6, 1.05 + i * 1.0, z, 1.0, 1.05 + i * 1.0 + 0.6 + r() * 0.3, z + 0.35, books[Math.floor(r() * 5)], { bevel: 0.03 });
    // ---- toy chest (south-east)
    m.box(30, 0, 30, 38, 4, 35, 'toy_blue', { bevel: 0.2 });
    m.box(30, 4, 34.5, 38, 8.5, 35.2, 'toy_blue', { bevel: 0.2 }); // open lid
    m.box(30.4, 3.9, 30.4, 37.6, 4.05, 34.6, 'toy_yellow', { solid: false });
    // ---- toy-block castle (x 3.4..9.6, z 2.6..8.8): four towers, a gate, block steps up to the battlements
    {
      const X0 = 3.4, X1 = 9.6, Z0 = 2.6, Z1 = 8.8, T = 1.6, W = 0.8, WH = 3.0, cols = ['toy_red', 'toy_blue', 'toy_yellow', 'toy_green'];
      const crenel = (x0, z0, x1, z1, y, k) => { // little cubes along a wall top
        const alongX = x1 - x0 > z1 - z0, L = alongX ? x1 - x0 : z1 - z0, n = Math.max(2, Math.round(L / 0.8));
        for (let i = 0; i < n; i += 2) {
          const a = (alongX ? x0 : z0) + (L * i) / n, b = a + L / n;
          if (alongX) m.box(a, y, z0, b, y + 0.42, z1, cols[(k + i / 2) % 4], { bevel: 0.05 }); else m.box(x0, y, a, x1, y + 0.42, b, cols[(k + i / 2) % 4], { bevel: 0.05 });
        }
      };
      [[X0, Z0], [X1 - T, Z0], [X0, Z1 - T], [X1 - T, Z1 - T]].forEach(([x, z], k) => {
        for (let i = 0; i < 4; i++) m.box(x, i * 1.1, z, x + T, (i + 1) * 1.1, z + T, cols[(k + i) % 4], { bevel: 0.06 });
        crenel(x, z, x + T, z + 0.4, 4.4, k); crenel(x, z + T - 0.4, x + T, z + T, 4.4, k + 1);
        m.cbox(x + T / 2, 4.4, z + T / 2, 0.08, 1.5, 0.08, 'steel', { solid: false });
        m.box(x + T / 2 + 0.04, 5.25, z + T / 2 - 0.01, x + T / 2 + 0.74, 5.75, z + T / 2 + 0.01, cols[(k + 2) % 4], { solid: false, bevel: 0 });
      });
      const wallX = (x0, x1, z0, z1, k) => { const mid = (x0 + x1) / 2; for (let row = 0; row < 2; row++) { m.box(x0, row * 1.5, z0, mid, (row + 1) * 1.5, z1, cols[(k + row) % 4], { bevel: 0.05 }); m.box(mid, row * 1.5, z0, x1, (row + 1) * 1.5, z1, cols[(k + row + 1) % 4], { bevel: 0.05 }); } crenel(x0, z0, x1, z1, WH, k); };
      const wallZ = (z0, z1, x0, x1, k) => { const mid = (z0 + z1) / 2; for (let row = 0; row < 2; row++) { m.box(x0, row * 1.5, z0, x1, (row + 1) * 1.5, mid, cols[(k + row) % 4], { bevel: 0.05 }); m.box(x0, row * 1.5, mid, x1, (row + 1) * 1.5, z1, cols[(k + row + 1) % 4], { bevel: 0.05 }); } crenel(x0, z0, x1, z1, WH, k); };
      wallX(X0 + T, X1 - T, Z0, Z0 + W, 1); wallZ(Z0 + T, Z1 - T, X0, X0 + W, 2); wallZ(Z0 + T, Z1 - T, X1 - W, X1, 3);
      // south wall with a gate (1.6 wide, 2.2 tall) and a big arch block on top
      const gx = (X0 + X1) / 2;
      m.box(X0 + T, 0, Z1 - W, gx - 0.8, 2.2, Z1, 'toy_green', { bevel: 0.05 }); m.box(gx + 0.8, 0, Z1 - W, X1 - T, 2.2, Z1, 'toy_blue', { bevel: 0.05 });
      m.box(X0 + T, 2.2, Z1 - W, X1 - T, WH, Z1, 'toy_yellow', { bevel: 0.05 }); crenel(X0 + T, Z1 - W, X1 - T, Z1, WH, 0);
      m.doorZones.push({ x0: gx - 0.8, x1: gx + 0.8, z0: Z1 - W - 0.6, z1: Z1 + 0.6, y: 0 }); // keep the gate clear of props
      // block staircase inside along the east wall up to the north battlement
      const n0 = m.boxes.length;
      m.stairs(X1 - W - 1.0, Z0 + W, X1 - W, Z1 - W - 0.4, 'n', 0, WH, 'toy_red', 12);
      for (let i = n0; i < m.boxes.length; i++) m.boxes[i].s = cols[(i - n0) % 4];
      m.prop('toy_soldier', X0 + W + 0.6, Z0 + W + 0.6, 0.4); m.prop('toy_soldier', gx - 1.2, Z1 + 0.6, Math.PI);
      m.prop('toy_soldier', gx + 1.2, Z1 + 0.6, Math.PI); m.prop('toy_dino', X0 + W + 1.6, Z1 - W - 1.4, 2.4);
      m.prop('toy_block_3', X0 + W + 0.6, Z1 - W - 0.5, 0.2);
    }
    // ---- wooden train track loop around the rug, with a tunnel and a tiny station
    {
      const tx0 = 10.8, tx1 = 29.4, tz0 = 9.45, tz1 = 25.2, w = 0.45, TY = 0.09;
      const strip = (x0, z0, x1, z1) => m.box(x0, 0, z0, x1, TY, z1, 'toy_wood', { bevel: 0.025 });
      strip(tx0 - w, tz0 - w, tx1 + w, tz0 + w); strip(tx0 - w, tz1 - w, tx1 + w, tz1 + w);
      strip(tx0 - w, tz0 + w, tx0 + w, tz1 - w); strip(tx1 - w, tz0 + w, tx1 + w, tz1 - w);
      for (const o of [-0.17, 0.17]) {
        for (const z of [tz0, tz1]) m.box(tx0 + o - 0.03, TY, z + o - 0.03, tx1 - o + 0.03, TY + 0.004, z + o + 0.03, 'dark_trim', { solid: false, bevel: 0 });
        for (const x of [tx0, tx1]) m.box(x + o - 0.03, TY, tz0 + o, x + o + 0.03, TY + 0.004, tz1 - o, 'dark_trim', { solid: false, bevel: 0 });
      }
      for (const [x, z] of [[tx0, tz0], [tx1, tz0], [tx0, tz1], [tx1, tz1]]) m.cbox(x, TY, z, 0.5, 0.01, 0.5, 'toy_yellow', { solid: false, bevel: 0.02 });
      // tunnel on the east straight (props can hide inside; hunters have to crouch-look)
      const tz = 16.2;
      m.box(tx1 - 0.85, 0, tz, tx1 - 0.5, 1.3, tz + 2.4, 'toy_blue', { bevel: 0.05 }); m.box(tx1 + 0.5, 0, tz, tx1 + 0.85, 1.3, tz + 2.4, 'toy_green', { bevel: 0.05 });
      m.box(tx1 - 0.95, 1.3, tz - 0.1, tx1 + 0.95, 1.75, tz + 2.5, 'toy_red', { bevel: 0.08 });
      m.box(tx1 - 0.6, 1.75, tz + 0.3, tx1 + 0.6, 2.3, tz + 2.1, 'toy_yellow', { bevel: 0.08 });
      // station platform + canopy on the south straight
      m.box(20.5, 0, tz1 + w + 0.05, 24.2, 0.35, tz1 + w + 1.05, 'toy_blue', { bevel: 0.04 });
      for (const x of [20.8, 23.9]) m.cbox(x, 0.35, tz1 + w + 0.85, 0.12, 1.6, 0.12, 'white', { solid: true });
      m.box(20.4, 1.95, tz1 + w - 0.1, 24.3, 2.1, tz1 + w + 1.2, 'toy_red', { bevel: 0.03 });
      m.prop('toy_train', tx0, 14.0, 0, { y: TY, surface: false }); m.prop('toy_train_small', 22.0, tz1 + w + 0.55, Math.PI / 2, { y: 0.35 });
      m.prop('toy_car', tx1, 12.0, 0.05, { y: TY });
    }
    // ---- play area props
    for (let i = 0; i < 8; i++) m.prop('toy_block_' + i, 18 + (i % 4) * 0.82, 20 + Math.floor(i / 4) * 0.82, 0);
    m.prop('toy_block_2', 18.4, 20.4, 0.2, { y: 0.86 }); m.prop('toy_block_5', 19.2, 20.4, -0.1, { y: 0.86 });
    const toys = ['toy_car', 'beach_ball', 'toy_robot', 'toy_train', 'crayon_0', 'crayon_1', 'crayon_2', 'crayon_3', 'toy_rocket', 'toy_drum', 'puzzle_cube', 'dice_giant', 'toy_dino', 'stacking_rings', 'spinning_top', 'xylophone', 'giant_book', 'giant_pencil', 'marble_giant', 'toy_plane', 'jack_in_box', 'piggy_bank', 'alarm_clock', 'building_brick_0', 'building_brick_1', 'building_brick_2', 'building_brick_3', 'toy_soldier', 'rocking_horse', 'teddy_bear', 'giant_duck', 'alien_plushie', 'soccer_ball', 'basketball', 'toy_block_0', 'toy_block_3', 'toy_block_6'];
    m.scatter(toys, 3, 3, 24, 20, 34, { floorOk: true });
    m.scatter(toys, 15, 3, 37, 28, 30, { floorOk: true });
    m.scatter(toys, 3, 20, 29, 34, 14, { floorOk: true });
    m.scatter(['marble_giant', 'crayon_1', 'building_brick_0', 'dice_giant', 'toy_car', 'toy_block_4'], 3, 23, 13, 34, 8, { maxY: 2.0 }); // under the bed
    m.prop('teddy_bear', 7, 28, 0.4, { y: 4.9 }); m.prop('toy_soldier', 11, 26, -0.6, { y: 4.9 }); m.prop('beach_ball', 5, 24.5, 0, { y: 4.9 });
    m.hunterBox = { x0: 30, z0: 24.5, x1: 38.5, z1: 29.5 };
  },
};
