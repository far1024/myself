// src/game/entities/NPC.ts
import { eventBus } from '@/bridge/EventBus';
import type { Player } from '@/game/entities/Player';

export type NPCRole = 'wife' | 'son' | 'cat';

interface NPCConfig {
  id: string;
  role: NPCRole;
  x: number;
  y: number;
  spriteKey: string;
}

/**
 * NPC entities for SceneVillage (Family scene):
 * - Wife: triggers hold-hands animation when player approaches
 * - Son: static sprite beside wife
 * - Cat (white): DecoElement-like shake on approach
 */
export class NPC {
  readonly id: string;
  readonly role: NPCRole;
  readonly x: number;
  readonly y: number;
  readonly spriteKey: string;

  private sprite!: Phaser.GameObjects.Sprite;
  private interacted = false;
  private proximityTriggered = false;
  private static readonly PROXIMITY_DISTANCE = 80;

  constructor(config: NPCConfig) {
    this.id = config.id;
    this.role = config.role;
    this.x = config.x;
    this.y = config.y;
    this.spriteKey = config.spriteKey;
  }

  create(scene: Phaser.Scene): void {
    this.sprite = scene.add.sprite(this.x, this.y, this.spriteKey, 0);
    this.sprite.setScale(2).setOrigin(0.5, 1); // 2x scale, bottom-anchored on ground
    this.sprite.setDepth(100); // above houses, below player (200)

    // Create idle animation (alternate frame 0 and 1)
    const animKey = `${this.spriteKey}-idle`;
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(this.spriteKey, { frames: [0, 1] }),
        frameRate: 2,
        repeat: -1,
      });
    }
    this.sprite.play(animKey);
  }

  update(player: Player, scene: Phaser.Scene): void {
    if (!player.sprite) return;
    const playerX = (player.sprite as unknown as { x: number }).x;
    const dist = Math.abs(playerX - this.x);
    const isNear = dist < NPC.PROXIMITY_DISTANCE;

    if (isNear && !this.proximityTriggered) {
      this.proximityTriggered = true;
      this.onPlayerApproach(scene);
    } else if (!isNear && this.proximityTriggered) {
      this.proximityTriggered = false;
    }
  }

  private onPlayerApproach(scene: Phaser.Scene): void {
    if (this.role === 'wife' && !this.interacted) {
      this.interacted = true;
      eventBus.emit('bubble:show', {
        bubbleId: this.id,
        bubbleType: 'personality',
        worldX: this.x,
        worldY: this.y,
        payload: { type: 'personality', labels: ['温柔', '善解人意', '爱猫'] },
      });
    } else if (this.role === 'cat') {
      // Shake animation
      scene.tweens.add({
        targets: this.sprite,
        x: { from: this.x - 3, to: this.x + 3 },
        ease: 'Sine.easeInOut',
        duration: 200,
        repeat: 2,
        onComplete: () => { this.sprite.x = this.x; },
      });
    }
    // Son: static, no interaction
  }

  restoreState(interacted: boolean): void {
    this.interacted = interacted;
  }
}
