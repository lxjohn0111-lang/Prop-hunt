// "Camp Whispering Pines" — golden-hour forest camp: cabins, tents, lake & dock, campfire
import { mood } from './moods.js';

export default {
  id: 'camp', name: 'Camp Whispering Pines', desc: 'Something rustled in the bushes. It was a bush. Climb the ranger tower.', seed: 808,
  build(m) {
    m.env = { ...m.env, ...mood('sunset'), indoor: false, music: 'camp' };
    const r = m.rng;
    m.spawnGrid('hunter', -24, 18, -18, 23, 6);
    m.spawnGrid('prop', -2, -3, 4, -1, 8);
    // ground with a lake carved out (lake x 8..26, z -26..-8)
    const L = { x0: 8, z0: -26, x1: 26, z1: -8 };
    m.floor(-30, -30, 30, L.z0, 'grass'); m.floor(-30, L.z1, 30, 30, 'grass');
    m.floor(-30, L.z0, L.x0, L.z1, 'grass'); m.floor(L.x1, L.z0, 30, L.z1, 'grass');
    for (const b of m.boxes) b.uv = 1.5;
    m.box(L.x0, -1.6, L.z0, L.x1, -0.9, L.z1, 'sand');
    m.box(L.x0, -0.35, L.z0, L.x1, -0.3, L.z1, 'water', { solid: false });
    m.box(L.x0 - 0.6, -0.4, L.z0 - 0.6, L.x1 + 0.6, 0.02, L.z0, 'sand'); m.box(L.x0 - 0.6, -0.4, L.z1, L.x1 + 0.6, 0.02, L.z1 + 0.6, 'sand');
    m.box(L.x0 - 0.6, -0.4, L.z0, L.x0, 0.02, L.z1, 'sand'); m.box(L.x1, -0.4, L.z0, L.x1 + 0.6, 0.02, L.z1, 'sand');
    // dock
    m.box(14, 0.2, -10, 16, 0.4, -18, 'wood_floor', { bevel: 0.02 });
    for (let z = -10.5; z > -18.5; z -= 2) for (const x of [14.1, 15.9]) m.cbox(x, -1.6, z, 0.25, 2.1, 0.25, 'log_wall');
    m.prop('canoe', 17.2, -15, 0.15, { y: -0.4 }); m.prop('kayak_paddle', 15, -12, 0.4, { y: 0.4 }); m.prop('fishing_rod', 15.3, -17, 1.3, { y: 0.4 }); m.prop('bucket', 14.5, -17.5, 0, { y: 0.4 }); m.prop('lifebuoy', 15.5, -13.5, 0, { y: 0.4 });
    // paths
    m.box(-4, 0, -8, 4, 0.015, 24, 'dirt', { solid: false }); m.box(-20, 0, 4, 20, 0.015, 8, 'dirt', { solid: false });
    // cabins
    const cabin = (x0, z0, w, d, door, light) => {
      const rm = m.room(x0, z0, x0 + w, z0 + d, { h: 2.8, floor: 'wood_floor', wall: 'log_wall', wall2: 'wood_wall', ceil: 'wood_wall', doors: [door], windows: [[door[0] === 's' ? 'n' : 's', x0 + w / 2, 1.2, 1.0, 1.0]], light: 1, lightColor: '#ffc880', lamp: 'ceiling_lamp' });
      m.box(x0 - 0.6, 2.8, z0 - 0.6, x0 + w + 0.6, 3.1, z0 + d + 0.6, 'roof_dark', { bevel: 0.04 });
      m.box(x0 + 0.4, 3.1, z0 + 0.4, x0 + w - 0.4, 3.6, z0 + d - 0.4, 'roof_dark', { bevel: 0.04 });
      return rm;
    };
    cabin(-20, -18, 8, 6, ['n', -16, 1.2], true);
    m.prop('bed', -18.6, -13.0, Math.PI); m.prop('bed', -15.2, -13.0, Math.PI); m.prop('wood_stool', -13, -16); m.prop('lantern', -13.0, -16, 0, { y: 0.48 });
    m.prop('old_trunk', -19.2, -16.5, Math.PI / 2); m.prop('backpack', -17, -17.4); m.prop('guitar', -12.6, -13, -0.4); m.prop('sleeping_bag', -16.8, -15.5, 1.4);
    cabin(-24, 8, 7, 6, ['e', 11, 1.2], true);
    m.counter(-23.8, 8.2, -18.5, 8.8);
    m.prop('camp_stove', -22.5, 8.5, 0, { y: 0.92 }); m.prop('cooking_pot', -21.2, 8.5, 0, { y: 0.92 }); m.prop('kettle', -20, 8.5, 0, { y: 0.92 }); m.prop('marshmallow_bag', -19, 8.5, 0, { y: 0.92 });
    const kt = m.prop('kitchen_table', -21, 11.5, 0); m.on(kt, 'thermos', 0.2, 0.1); m.on(kt, 'coffee_mug_2', -0.3, 0); m.on(kt, 'pie', 0, -0.2);
    for (const [dx, dz, y] of [[0, -0.8, 0], [0, 0.8, Math.PI]]) m.prop('kitchen_chair', -21 + dx, 11.5 + dz, y);
    m.prop('cooler', -23.3, 13.4, Math.PI / 2); m.prop('wood_barrel', -17.6, 13.4); m.prop('firewood', -18.0, 9.2, 0.2);
    // campfire circle
    m.prop('campfire', 0, 14, 0, { fixed: true });
    m.lights.push({ x: 0, y: 1.2, z: 14, c: '#ff9a4a', k: 1.8, r: 9, flicker: true });
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; m.prop('log_seat', Math.cos(a) * 3, 14 + Math.sin(a) * 3, -a + Math.PI / 2); }
    m.prop('guitar', 2.6, 16.5, 2.0); m.prop('marshmallow_bag', -2.2, 12.5, 0.6); m.prop('cooler', 3.8, 11.2, 0.4); m.prop('thermos', -3.4, 15.5);
    // tents
    for (const [x, z, y] of [[8, 16, 0.3], [13, 19, -0.4], [9, 24, 2.8], [-9, 20, 0.9]]) { m.prop('tent', x, z, y, { fixed: true }); m.prop(['sleeping_bag', 'backpack', 'lantern', 'camp_chair', 'cooler'][Math.floor(r() * 5)], x + 1.8, z + 0.5, r() * 6); }
    // picnic area
    for (const [x, z] of [[-10, -2], [-14, 0], [10, 1]]) { const t = m.prop('picnic_table', x, z, r() * 0.6); m.on(t, ['thermos', 'marshmallow_bag', 'lantern', 'cooler', 'pie', 'hot_dog'][Math.floor(r() * 6)], 0.3, 0, r() * 6); }
    m.prop('camp_stove', 12, 3, 0.3); m.prop('outhouse', 22, 12, -Math.PI / 2, { fixed: true }); m.prop('trail_sign', 4.5, 6.5, 0.3); m.prop('bear_trap_sign', -5, -6.5, 0.2);
    m.prop('axe_stump', -7, 4, 0.5); m.prop('firewood', -8.5, 2.8, 1.2); m.prop('bird_house', 6, -4, 0.3);
    // ---- ranger lookout tower: log stilts, a long stair, railings, a telescope up top
    {
      const X0 = -26.5, X1 = -21.5, Z0 = -4.5, Z1 = 0.5, PY = 3.0;
      for (const [x, z] of [[X0 + 0.25, Z0 + 0.25], [X1 - 0.25, Z0 + 0.25], [X0 + 0.25, Z1 - 0.25], [X1 - 0.25, Z1 - 0.25]]) m.cbox(x, 0, z, 0.32, PY + 2.4, 0.32, 'log_wall', { bevel: 0.08 });
      for (const z of [Z0 + 0.25, Z1 - 0.25]) { m.box(X0 + 0.4, 1.25, z - 0.07, X1 - 0.4, 1.42, z + 0.07, 'log_wall', { solid: false }); }
      m.box(X0 + 0.18, 1.25, Z0 + 0.4, X0 + 0.32, 1.42, Z1 - 0.4, 'log_wall', { solid: false });
      m.box(X0 - 0.1, PY - 0.25, Z0 - 0.1, X1 + 0.1, PY, Z1 + 0.1, 'wood_floor', { bevel: 0.03 });
      const rail = (x0, z0, x1, z1) => {
        m.box(x0, PY, z0, x1, PY + 1.05, z1, 'wood_wall', { solid: true, vis: false, noRay: true });
        for (const y of [0.5, 1.0]) m.box(x0, PY + y - 0.06, z0, x1, PY + y, z1, 'log_wall', { solid: false, bevel: 0.02 });
        const alongX = x1 - x0 > z1 - z0, L = alongX ? x1 - x0 : z1 - z0;
        for (let a = 0.3; a < L; a += 0.55) alongX ? m.box(x0 + a, PY, z0, x0 + a + 0.06, PY + 0.95, z1, 'log_wall', { solid: false }) : m.box(x0, PY, z0 + a, x1, PY + 0.95, z0 + a + 0.06, 'log_wall', { solid: false });
      };
      rail(X0 - 0.1, Z0 - 0.1, X1 + 0.1, Z0 - 0.02); rail(X0 - 0.1, Z1 + 0.02, X1 + 0.1, Z1 + 0.1);
      rail(X0 - 0.1, Z0, X0 - 0.02, Z1); rail(X1 + 0.02, Z0 + 1.25, X1 + 0.1, Z1);
      m.box(X0 - 0.5, PY + 2.4, Z0 - 0.5, X1 + 0.5, PY + 2.62, Z1 + 0.5, 'roof_dark', { bevel: 0.04 });
      m.box(X0 + 0.3, PY + 2.62, Z0 + 0.3, X1 - 0.3, PY + 2.9, Z1 - 0.3, 'roof_dark', { bevel: 0.04 });
      m.box(X0 + 1.1, PY + 2.9, Z0 + 1.1, X1 - 1.1, PY + 3.15, Z1 - 1.1, 'roof_dark', { bevel: 0.04 });
      m.stairs(X1 + 0.1, Z0 + 0.1, X1 + 1.2, 3.0, 'n', 0, PY, 'wood_floor', 12);
      for (let i = 0; i < 6; i++) {
        const za = Z0 + 0.1 + i * (7.4 / 6), ya = PY * (1 - (i + 0.5) / 6);
        m.box(X1 + 1.2, ya + 0.85, za, X1 + 1.27, ya + 0.92, za + 7.4 / 6, 'log_wall', { solid: false });
        m.box(X1 + 1.2, Math.max(0, ya - 0.3), za + 0.5, X1 + 1.27, ya + 0.92, za + 0.57, 'log_wall', { solid: false });
      }
      m.prop('telescope', X0 + 1.0, Z0 + 1.0, 2.4, { y: PY }); m.prop('camp_chair', X0 + 1.2, Z1 - 0.9, 0.5, { y: PY });
      m.prop('backpack', X1 - 1.0, Z1 - 0.6, 0.2, { y: PY }); m.prop('lantern', X0 + 2.6, Z0 + 0.6, 0, { y: PY });
      m.light(-24, PY + 1.6, -2, '#ffb060', 0.9, 7);
      m.prop('wood_barrel', X0 + 0.9, Z1 - 0.9); m.prop('firewood', X0 + 2.4, Z0 + 1.2, 0.3); m.prop('axe_stump', X0 + 3.6, Z1 - 1.4, 0.8);
    }
    // ---- canoe rack on the west shore
    {
      const cx = 5.6, cz = -15;
      for (const dz of [-1.2, 1.2]) { m.box(cx - 0.6, 0, cz + dz - 0.07, cx - 0.48, 1.6, cz + dz + 0.07, 'log_wall', { solid: true }); m.box(cx + 0.48, 0, cz + dz - 0.07, cx + 0.6, 1.6, cz + dz + 0.07, 'log_wall', { solid: true }); }
      for (const y of [0.55, 1.25]) m.box(cx - 0.7, y - 0.08, cz - 1.35, cx + 0.7, y, cz + 1.35, 'log_wall', { solid: false });
      for (const y of [0.55, 1.25]) m.box(cx - 0.6, y - 0.08, cz - 1.3, cx + 0.6, y, cz + 1.3, 'log_wall', { solid: true, vis: false, noRay: true });
      m.prop('canoe', cx, cz, 0, { y: 0.55, surface: false }); m.prop('canoe', cx, cz, 0, { y: 1.25, surface: false });
      m.prop('kayak_paddle', cx + 1.1, cz + 1.8, 0.4); m.prop('lifebuoy', cx - 1.1, cz - 2.0, 0.2);
    }
    // forest
    const trees = [];
    for (let i = 0; i < 90; i++) {
      const x = -29 + r() * 58, z = -29 + r() * 58;
      if (x > L.x0 - 2 && x < L.x1 + 2 && z > L.z0 - 2 && z < L.z1 + 2) continue;
      if (Math.abs(x) < 6 && z > -10 && z < 26) continue;
      if (!m.free(x, z, 1.6)) continue;
      m.prop('pine_tree', x, z, r() * 6, { fixed: true }); trees.push([x, z]);
    }
    m.scatter(['bush', 'rock', 'tree_stump', 'mushroom', 'firewood', 'log_seat', 'bush', 'rock'], -29, -29, 29, 29, 60);
    m.scatter(['mushroom', 'rock', 'bush'], L.x0 - 3, L.z0 - 3, L.x1 + 3, L.z1 + 3, 6);
    m.light(-16, 2.5, -11.4, '#ffb060', 1, 7); m.light(-16.8, 2.4, 11, '#ffb060', 1, 7); m.light(15, 1.8, -10, '#ffcf8a', 0.8, 7);
    m.fence(-30, -30, 30, 30, 12);
    m.hunterBox = { x0: -26, z0: 16, x1: -16, z1: 25 };
  },
};
