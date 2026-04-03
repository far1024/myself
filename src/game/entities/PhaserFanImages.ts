/**
 * PhaserFanImages: renders 3 images in a fan layout inside Phaser canvas.
 * Images are rotated -15°/0°/+15° and spread horizontally.
 * Hover support via Phaser interactive pointer events.
 */

const FAN_ANGLES = [-15, 0, 15];       // degrees
const FAN_OFFSETS_X = [-80, 0, 80];    // horizontal spread
const FAN_OFFSETS_Y = [15, 0, 15];     // vertical arc
const IMG_SIZE = 120;                   // display size per image
const HOVER_SCALE = 1.25;

/** Map hobby type to Phaser texture keys */
const HOBBY_TEXTURE_KEYS: Record<string, string[]> = {
  'music': ['hobby-music-1', 'hobby-music-2', 'hobby-music-3'],
  'games': ['hobby-games-1', 'hobby-games-2', 'hobby-games-3'],
  'personality': ['hobby-personality-1', 'hobby-personality-2', 'hobby-personality-3'],
};

export class PhaserFanImages {
  private container: Phaser.GameObjects.Container;
  private images: Phaser.GameObjects.Image[] = [];

  constructor(
    scene: Phaser.Scene,
    worldX: number,
    worldY: number,
    hobbyType: string,
    depth: number = 50,
  ) {
    const textureKeys = HOBBY_TEXTURE_KEYS[hobbyType] ?? [];
    const children: Phaser.GameObjects.GameObject[] = [];

    for (let i = 0; i < textureKeys.length; i++) {
      const key = textureKeys[i];
      const img = scene.add.image(
        FAN_OFFSETS_X[i],
        FAN_OFFSETS_Y[i],
        key,
      );
      img.setDisplaySize(IMG_SIZE, IMG_SIZE);
      img.setAngle(FAN_ANGLES[i]);
      img.setOrigin(0.5, 0.5);

      // Interactive: hover to scale up and bring to front
      img.setInteractive({ useHandCursor: true });
      img.on('pointerover', () => {
        img.setScale(HOVER_SCALE * IMG_SIZE / img.width);
        // Move to end of container's list = top of visual stack
        this.container.bringToTop(img);
      });
      img.on('pointerout', () => {
        img.setDisplaySize(IMG_SIZE, IMG_SIZE);
      });

      this.images.push(img);
      children.push(img);
    }

    this.container = scene.add.container(worldX, worldY, children);
    this.container.setDepth(depth);
  }

  destroy(): void {
    this.container.destroy();
  }
}
