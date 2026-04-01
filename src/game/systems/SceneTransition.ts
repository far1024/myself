// src/game/systems/SceneTransition.ts
import { eventBus } from '@/bridge/EventBus';
import type { SceneId } from '@/types/game';
import type { Player } from '@/game/entities/Player';
import { SCENE_CONFIGS } from '@/game/data/SceneConfig';

/** Ordered list of scenes (top to bottom) */
const SCENE_ORDER: SceneId[] = ['plain', 'forest', 'village'];

/** Map SceneId to Phaser scene key */
const SCENE_KEY: Record<SceneId, string> = {
  plain: 'ScenePlain',
  forest: 'SceneForest',
  village: 'SceneVillage',
};

/**
 * SceneTransition: controls scene switch animations and state handoff.
 *
 * Keyboard switch: preserveState=true — passes playerX + interactedElements to next scene.
 * HUD switch: preserveState=false — next scene starts fresh from playerStartX.
 *
 * Total transition time target: < 800ms.
 */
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

  /**
   * Request a scene transition.
   * @param direction 'up' goes to previous scene (plain→nothing), 'down' goes to next
   * @param preserveState true = keyboard switch (save state), false = HUD switch (reset)
   */
  requestTransition(direction: 'up' | 'down', preserveState: boolean): void {
    if (this.isTransitioning) return;

    const currentIndex = SCENE_ORDER.indexOf(this.currentSceneId);
    const targetIndex = direction === 'down' ? currentIndex + 1 : currentIndex - 1;

    // Boundary check
    if (targetIndex < 0 || targetIndex >= SCENE_ORDER.length) return;

    const targetSceneId = SCENE_ORDER[targetIndex];
    this.isTransitioning = true;

    // Emit bubble:hide immediately
    eventBus.emit('bubble:hide', { bubbleId: '*' });

    // Play exit animation then start target scene
    this.playExitAnimation(direction, () => {
      const playerX = this.player.sprite?.x ?? SCENE_CONFIGS[this.currentSceneId].playerStartX;

      this.scene.scene.start(SCENE_KEY[targetSceneId], {
        playerX,
        preserveState,
      });

      eventBus.emit('scene:changed', { sceneId: targetSceneId });
      // isTransitioning resets when new scene starts (new SceneTransition instance)
    });
  }

  private playExitAnimation(direction: 'up' | 'down', onDone: () => void): void {
    if (!this.player.sprite) {
      onDone();
      return;
    }

    // Exit animation: direction up = player runs/jumps upward; down = crouch-jump down
    const targetY = direction === 'up'
      ? (this.player.sprite as unknown as { y: number }).y - 200
      : (this.player.sprite as unknown as { y: number }).y + 100;

    this.scene.tweens.add({
      targets: this.player.sprite,
      y: targetY,
      duration: 400,
      ease: 'Quad.easeIn',
      onComplete: () => {
        // Brief pause then switch
        this.scene.time.delayedCall(100, onDone);
      },
    });
  }
}
