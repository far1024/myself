import { InteractableBase, type InteractableConfig } from './InteractableBase';

export class DecoElement extends InteractableBase {
  private readonly scene: Phaser.Scene;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly originalX: number;
  isAnimating: boolean = false;
  private activeTween: Phaser.Tweens.Tween | null = null;

  constructor(
    config: InteractableConfig,
    scene: Phaser.Scene,
    sprite: Phaser.GameObjects.Sprite,
  ) {
    super(config);
    this.scene = scene;
    this.sprite = sprite;
    this.originalX = sprite.x;
  }

  onInteract(): void {
    // Stop previous tween if one is running
    if (this.activeTween) {
      this.activeTween.stop();
      this.activeTween = null;
    }

    this.isAnimating = true;
    this.sprite.x = this.originalX; // reset position before replaying

    this.activeTween = this.scene.tweens.add({
      targets: this.sprite,
      x: {
        from: this.originalX - 3,
        to: this.originalX + 3,
      },
      ease: 'Sine.easeInOut',
      duration: 300,
      yoyo: false,
      repeat: 2,
      onComplete: () => {
        this.sprite.x = this.originalX;
        this.isAnimating = false;
        this.activeTween = null;
      },
    });
  }

  override restoreState(interacted: boolean): void {
    super.restoreState(interacted);
    if (this.activeTween) {
      this.activeTween.stop();
      this.activeTween = null;
    }
    this.isAnimating = false;
  }
}
