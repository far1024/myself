import Phaser from 'phaser';
import { eventBus } from '@/bridge/EventBus';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const progressBox = this.add.graphics();
    const progressBar = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(640, 510, 640, 60);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x4ade80, 1);
      progressBar.fillRect(650, 520, 620 * value, 40);
      eventBus.emit('loading:progress', { percent: Math.round(value * 100), currentAsset: '' });
    });

    this.load.on('complete', () => {
      eventBus.emit('loading:complete');
    });

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.error(`Failed to load: ${file.key}`);
      eventBus.emit('loading:error', { message: `Failed to load: ${file.key}` });
    });

    this.loadCoreAssets();
    this.loadScene1Assets();
    this.loadScene2Assets();
    this.loadScene3Assets();
  }

  create(): void {
    eventBus.once('hud:start-game', () => {
      this.scene.start('ScenePlain');
    });
    // Do NOT auto-start — React controls flow via hud:start-game
  }

  private loadCoreAssets(): void {
    this.load.image('avatar', 'assets/ui/avatar.png');
    this.load.spritesheet('player-default', 'assets/sprites/player-default/spritesheet.png', { frameWidth: 48, frameHeight: 96 });
    this.load.spritesheet('player-worker', 'assets/sprites/player-worker/spritesheet.png', { frameWidth: 48, frameHeight: 96 });
    this.load.spritesheet('player-student', 'assets/sprites/player-student/spritesheet.png', { frameWidth: 48, frameHeight: 96 });
    this.load.spritesheet('player-suit', 'assets/sprites/player-suit/spritesheet.png', { frameWidth: 48, frameHeight: 96 });
  }

  private loadScene1Assets(): void {
    this.load.image('sky-plain', 'assets/backgrounds/sky-plain.png');
    this.load.image('tiles-plain', 'assets/tilesets/plain-tiles.png');
    this.load.image('house-unbuilt', 'assets/interactables/house-unbuilt/house.png');
    this.load.image('question-prop', 'assets/interactables/maze/question-prop.png');
    this.load.image('step-flat', 'assets/interactables/stairs/step-flat.png');
    this.load.image('step-bumpy', 'assets/interactables/stairs/step-bumpy.png');
    this.load.image('cloud', 'assets/decorations/clouds/cloud.png');
    this.load.image('sun', 'assets/decorations/sun/sun.png');
    this.load.image('tree', 'assets/decorations/trees/tree.png');
  }

  private loadScene2Assets(): void {
    this.load.image('sky-forest', 'assets/backgrounds/sky-forest.png');
    this.load.image('tiles-forest', 'assets/tilesets/forest-tiles.png');
    this.load.image('question-block', 'assets/interactables/question-block/question-block.png');
  }

  private loadScene3Assets(): void {
    this.load.image('sky-village', 'assets/backgrounds/sky-village.png');
    this.load.image('tiles-village', 'assets/tilesets/village-tiles.png');
    this.load.image('village-house-1', 'assets/interactables/house-unbuilt/village-house-1.png');
    this.load.image('village-house-2', 'assets/interactables/house-unbuilt/village-house-2.png');
    this.load.image('village-house-3', 'assets/interactables/house-unbuilt/village-house-3.png');
    this.load.image('village-house-4', 'assets/interactables/house-unbuilt/village-house-4.png');
    this.load.spritesheet('npc-wife', 'assets/sprites/npcs/npc-wife.png', { frameWidth: 48, frameHeight: 96 });
    this.load.spritesheet('npc-son', 'assets/sprites/npcs/npc-son.png', { frameWidth: 36, frameHeight: 72 });
    this.load.spritesheet('white-cat', 'assets/sprites/npcs/white-cat.png', { frameWidth: 40, frameHeight: 40 });
    this.load.image('chimney-smoke', 'assets/decorations/chimney-smoke.png');
  }
}
