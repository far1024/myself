import { eventBus } from '@/bridge/EventBus';
import type { BubblePayload } from '@/bridge/events';
import { InteractableBase, type InteractableConfig } from './InteractableBase';

export class EventElement extends InteractableBase {
  private readonly sprite: Phaser.GameObjects.Sprite;

  constructor(
    config: InteractableConfig,
    _scene: Phaser.Scene,
    sprite: Phaser.GameObjects.Sprite,
  ) {
    super(config);
    this.sprite = sprite;
  }

  onInteract(): void {
    if (this.interacted) return; // idempotent
    this.interacted = true;

    eventBus.emit('bubble:show', {
      bubbleId: this.id,
      bubbleType: 'career',
      worldX: this.sprite.x,
      worldY: this.sprite.y,
      payload: (this.interactionData['payload'] as BubblePayload) ?? { type: 'placeholder', text: this.id },
    });
  }
}
