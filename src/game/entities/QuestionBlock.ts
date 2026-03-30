import { eventBus } from '@/bridge/EventBus';
import type { BubblePayload } from '@/bridge/events';
import { InteractableBase, type InteractableConfig } from './InteractableBase';

/** Height of the question block sprite in pixels */
const BLOCK_HEIGHT = 32;

/** How close (px) player head must be to block bottom to trigger head-bump */
const BUMP_TOLERANCE = 8;

interface PlayerBody {
  velocity: { y: number };
  top: number;
}

export class QuestionBlock extends InteractableBase {
  private readonly scene: Phaser.Scene;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly blockBottom: number;

  constructor(
    config: InteractableConfig,
    scene: Phaser.Scene,
    sprite: Phaser.GameObjects.Sprite,
  ) {
    super(config);
    this.scene = scene;
    this.sprite = sprite;
    this.blockBottom = config.y + BLOCK_HEIGHT;
  }

  /**
   * Call every frame when player overlaps with this block.
   * Activates only when: player is rising (velocity.y < 0) AND
   * player head (body.top) is within BUMP_TOLERANCE of block bottom.
   */
  checkCollision(player: { body: PlayerBody }): void {
    if (this.interacted) return;
    if (player.body.velocity.y >= 0) return; // must be rising
    const distFromBlockBottom = Math.abs(player.body.top - this.blockBottom);
    if (distFromBlockBottom > BUMP_TOLERANCE) return;

    this.activate();
  }

  onInteract(): void {
    if (this.interacted) return;
    this.activate();
  }

  private activate(): void {
    this.interacted = true;
    this.sprite.setVisible(false);

    // Bounce animation: block pops up 8px then returns
    const originalY = this.sprite.y;
    this.scene.tweens.add({
      targets: this.sprite,
      y: originalY - 8,
      duration: 80,
      ease: 'Quad.easeOut',
      yoyo: true,
      onComplete: () => {
        this.sprite.y = originalY;
      },
    });

    eventBus.emit('bubble:show', {
      bubbleId: this.id,
      bubbleType: 'hobby',
      worldX: this.sprite.x,
      worldY: this.sprite.y,
      payload: (this.interactionData['payload'] as BubblePayload) ?? { type: 'placeholder', text: this.id },
    });
  }
}
