// src/game/systems/ParallaxSystem.ts

export interface ParallaxLayer {
  image: Phaser.GameObjects.TileSprite;
  /** 0.0 = stationary, 1.0 = moves with camera 1:1 */
  scrollFactor: number;
}

export class ParallaxSystem {
  private layers: ParallaxLayer[] = [];

  addLayer(image: Phaser.GameObjects.TileSprite, scrollFactor: number): void {
    image.setScrollFactor(0); // Exempt from Phaser camera transform — we handle it manually
    this.layers.push({ image, scrollFactor });
  }

  update(cameraScrollX: number): void {
    for (const layer of this.layers) {
      layer.image.tilePositionX = cameraScrollX * layer.scrollFactor;
    }
  }

  clearLayers(): void {
    this.layers = [];
  }
}
