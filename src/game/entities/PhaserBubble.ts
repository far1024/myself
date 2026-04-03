/**
 * PhaserBubble: renders a speech bubble inside the Phaser canvas
 * using the career-bubble-frame image + bitmap-style text.
 * This replaces React CareerBubble for Scene 1 so bubbles respect
 * Phaser depth ordering (player can appear above bubbles).
 */
export class PhaserBubble {
  private container: Phaser.GameObjects.Container;
  private bgImage: Phaser.GameObjects.Image;
  private textObj: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    worldX: number,
    worldY: number,
    text: string,
    depth: number = 50,
  ) {
    // Background frame image
    this.bgImage = scene.add.image(0, 0, 'career-bubble-frame');
    this.bgImage.setOrigin(0, 0);

    // Text inside the bubble
    this.textObj = scene.add.text(0, 0, text, {
      fontFamily: '"Courier New", monospace',
      fontSize: '18px',
      color: '#333333',
      align: 'center',
      wordWrap: { width: 260 },
      lineSpacing: 6,
    });
    this.textObj.setOrigin(0, 0);

    // Size the background to fit the text with padding
    const padX = 40;
    const padY = 30;
    const textW = this.textObj.width;
    const textH = this.textObj.height;
    const bgW = Math.max(textW + padX * 2, 200);
    const bgH = textH + padY * 2;

    this.bgImage.setDisplaySize(bgW, bgH);
    this.textObj.setPosition(
      (bgW - textW) / 2,
      (bgH - textH) / 2,
    );

    // Container groups bg + text at world position
    this.container = scene.add.container(worldX, worldY, [this.bgImage, this.textObj]);
    this.container.setDepth(depth);
  }

  setDepth(depth: number): void {
    this.container.setDepth(depth);
  }

  destroy(): void {
    this.container.destroy();
  }
}
