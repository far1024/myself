import { writeFileSync, mkdirSync } from 'fs';
import { dirname } from 'path';

// Minimal valid 1x1 PNG bytes (transparent pixel)
const MINIMAL_PNG = Buffer.from([
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
  0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk length + type
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // width=1, height=1
  0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, // bit depth=8, colortype=2(RGB), CRC
  0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41, // IDAT chunk
  0x54, 0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00, // compressed data
  0x00, 0x00, 0x02, 0x00, 0x01, 0xE2, 0x21, 0xBC, // CRC
  0x33, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, // IEND
  0x44, 0xAE, 0x42, 0x60, 0x82               // IEND CRC
]);

const files = [
  'public/assets/ui/avatar.png',
  'public/assets/sprites/player-default/spritesheet.png',
  'public/assets/sprites/player-worker/spritesheet.png',
  'public/assets/sprites/player-student/spritesheet.png',
  'public/assets/sprites/player-suit/spritesheet.png',
  'public/assets/sprites/npcs/wife.png',
  'public/assets/sprites/npcs/son.png',
  'public/assets/sprites/npcs/cat.png',
  'public/assets/backgrounds/sky-plain.png',
  'public/assets/backgrounds/sky-forest.png',
  'public/assets/backgrounds/sky-village.png',
  'public/assets/tilesets/plain-tiles.png',
  'public/assets/tilesets/forest-tiles.png',
  'public/assets/tilesets/village-tiles.png',
  'public/assets/interactables/house-unbuilt/house.png',
  'public/assets/interactables/maze/question-prop.png',
  'public/assets/interactables/stairs/step-flat.png',
  'public/assets/interactables/stairs/step-bumpy.png',
  'public/assets/interactables/question-block/question-block.png',
  'public/assets/interactables/cat/cat.png',
  'public/assets/decorations/clouds/cloud.png',
  'public/assets/decorations/sun/sun.png',
  'public/assets/decorations/trees/tree.png',
  'public/assets/particles/debris.png',
  'public/assets/hobbies/music/1.png',
  'public/assets/hobbies/music/2.png',
  'public/assets/hobbies/music/3.png',
  'public/assets/hobbies/games/1.png',
  'public/assets/hobbies/games/2.png',
  'public/assets/hobbies/games/3.png',
  'public/assets/hobbies/cooking/1.png',
  'public/assets/hobbies/cooking/2.png',
  'public/assets/hobbies/cooking/3.png',
  // Village houses
  'public/assets/interactables/house-unbuilt/village-house-1.png',
  'public/assets/interactables/house-unbuilt/village-house-2.png',
  'public/assets/interactables/house-unbuilt/village-house-3.png',
  'public/assets/interactables/house-unbuilt/village-house-4.png',
  // NPC sprites
  'public/assets/sprites/npcs/npc-wife.png',
  'public/assets/sprites/npcs/npc-son.png',
  'public/assets/sprites/npcs/white-cat.png',
];

for (const file of files) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, MINIMAL_PNG);
  console.log('Created:', file);
}
console.log(`Generated ${files.length} placeholder PNGs`);
