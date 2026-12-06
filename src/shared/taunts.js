// Taunts: id -> display name + duration (seconds). Sounds are synthesized on the client (client/audio.js).
export const TAUNTS = [
  { id: 'quack', name: 'Quack Attack', dur: 1.2 },
  { id: 'kazoo', name: 'Kazoo Solo', dur: 2.6 },
  { id: 'airhorn', name: 'Air Horn', dur: 1.6 },
  { id: 'slide', name: 'Slide Whistle', dur: 1.4 },
  { id: 'boing', name: 'Boing', dur: 0.9 },
  { id: 'cuckoo', name: 'Cuckoo', dur: 1.4 },
  { id: 'chicken', name: 'Chicken Dance', dur: 2.4 },
  { id: 'trombone', name: 'Sad Trombone', dur: 2.6 },
  { id: 'organ', name: 'Spooky Organ', dur: 2.8 },
  { id: 'doot', name: 'Doot Doot', dur: 1.3 },
  { id: 'whistle', name: 'Wolf Whistle', dur: 1.1 },
  { id: 'cowbell', name: 'More Cowbell', dur: 2.0 },
  { id: 'fanfare', name: 'Tiny Fanfare', dur: 2.2 },
  { id: 'meow', name: 'Meow', dur: 1.0 },
  { id: 'burp', name: 'Rude Noise', dur: 1.2 },
  { id: 'banjo', name: 'Banjo Pluck', dur: 2.4 },
];
export const TAUNT_IDS = TAUNTS.map((t) => t.id);
