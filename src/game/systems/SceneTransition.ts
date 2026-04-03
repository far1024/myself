// src/game/systems/SceneTransition.ts
import { eventBus } from '@/bridge/EventBus';
import type { SceneId } from '@/types/game';
import type { Player } from '@/game/entities/Player';
import { SCENE_CONFIGS } from '@/game/data/SceneConfig';

/** Ordered list of scenes (only 2 now) */
const SCENE_ORDER: SceneId[] = ['plain', 'village'];

/** Map SceneId to Phaser scene key */
const SCENE_KEY: Record<SceneId, string> = {
  plain: 'ScenePlain',
  village: 'SceneVillage',
};

export class SceneTransition {
  private scene!: Phaser.Scene;
  private player!: Player;
  private currentSceneId!: SceneId;
  private isTransitioning = false;

  setup(scene: Phaser.Scene, player: Player, sceneId: SceneId): void {
    this.scene = scene;
    this.player = player;
    this.currentSceneId = sceneId;
    this.isTransitioning = false;
  }

  requestTransition(direction: 'up' | 'down', preserveState: boolean): void {
    if (this.isTransitioning) return;

    const currentIndex = SCENE_ORDER.indexOf(this.currentSceneId);
    const targetIndex = direction === 'down' ? currentIndex + 1 : currentIndex - 1;

    if (targetIndex < 0 || targetIndex >= SCENE_ORDER.length) return;

    const targetSceneId = SCENE_ORDER[targetIndex];
    this.isTransitioning = true;

    eventBus.emit('bubble:hide', { bubbleId: '*' });

    this.playExitAnimation(direction, () => {
      const playerX = this.player.sprite?.x ?? SCENE_CONFIGS[this.currentSceneId].playerStartX;

      this.scene.scene.start(SCENE_KEY[targetSceneId], {
        playerX,
        preserveState,
      });

      eventBus.emit('scene:changed', { sceneId: targetSceneId });
    });
  }

  private playExitAnimation(direction: 'up' | 'down', onDone: () => void): void {
    if (!this.player.sprite) {
      onDone();
      return;
    }

    const targetY = direction === 'up'
      ? (this.player.sprite as unknown as { y: number }).y - 200
      : (this.player.sprite as unknown as { y: number }).y + 100;

    this.scene.tweens.add({
      targets: this.player.sprite,
      y: targetY,
      duration: 400,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.scene.time.delayedCall(100, onDone);
      },
    });
  }
}
