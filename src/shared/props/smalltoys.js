// Normal-sized versions of the Giant's Playroom toys. The playroom keeps its giant toys (the players are tiny
// there); every other map uses these, so a teddy bear on a bed is the size of a real teddy bear.
import { defScaled } from './registry.js';

const S = [
  ['teddy_small', 'teddy_bear', 0.26, 'Teddy Bear'],
  ['alarm_clock_small', 'alarm_clock', 0.18, 'Alarm Clock'],
  ['toy_car_small', 'toy_car', 0.17, 'Toy Car'],
  ['toy_drum_small', 'toy_drum', 0.32, 'Toy Drum'],
  ['dice_small', 'dice_giant', 0.2, 'Fuzzy Die'],
  ['stacking_rings_small', 'stacking_rings', 0.2, 'Ring Stacker'],
  ['spinning_top_small', 'spinning_top', 0.16, 'Spinning Top'],
  ['alien_plush_small', 'alien_plushie', 0.42, 'Alien Plush'],
  ['toy_train_small', 'toy_train', 0.2, 'Toy Train'],
  ['toy_rocket_small', 'toy_rocket', 0.22, 'Toy Rocket'],
  ['toy_dino_small', 'toy_dino', 0.18, 'Toy Dino'],
  ['puzzle_cube_small', 'puzzle_cube', 0.12, 'Puzzle Cube'],
  ['toy_soldier_small', 'toy_soldier', 0.17, 'Toy Soldier'],
  ['beach_ball_small', 'beach_ball', 0.55, 'Beach Ball'],
  ['rocking_horse_small', 'rocking_horse', 0.56, 'Rocking Horse'],
  ['jack_in_box_small', 'jack_in_box', 0.24, 'Jack-in-the-Box'],
  ['piggy_bank_small', 'piggy_bank', 0.24, 'Piggy Bank'],
  ['toy_robot_small', 'toy_robot', 0.2, 'Toy Robot'],
  ['xylophone_small', 'xylophone', 0.25, 'Xylophone'],
  ['toy_plane_small', 'toy_plane', 0.2, 'Toy Plane'],
];
for (const [id, base, k, name] of S) defScaled(id, base, k, { name });
for (let i = 0; i < 8; i++) defScaled('toy_block_small_' + i, 'toy_block_' + i, 0.13, { name: 'Toy Block' });
