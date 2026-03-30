import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ScenePlain } from './scenes/ScenePlain';
import { SceneForest } from './scenes/SceneForest';
import { SceneVillage } from './scenes/SceneVillage';

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.WEBGL,
  width: 1920,
  height: 1080,
  parent: 'game-container',
  backgroundColor: '#87CEEB',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 800 },
      debug: false,
    },
  },
  scene: [BootScene, ScenePlain, SceneForest, SceneVillage],
};
