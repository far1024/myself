// src/game/entities/Staircase.ts
import { eventBus } from '@/bridge/EventBus';
import type { Player } from '@/game/entities/Player';

/** Step dimensions */
const STEP_WIDTH = 60;
const STEP_HEIGHT = 40;
const STEP_COUNT = 10;

/** Bubble trigger on left stair step indices (0-based) */
const LEFT_BUBBLE_STEPS = [0, 3, 9]; // steps 1, 4, 10

/** Career milestone data for left stair bubble triggers (one per LEFT_BUBBLE_STEPS entry) */
interface StairCareerData {
  year: string;
  product: string;
  revenue: string;
  productSizeHint?: 'large' | 'normal';
}

/**
 * Staircase manages two stair sets for ScenePlain career section:
 * - Left stairs: 10 flat steps, ascending left-to-right.
 *   Steps 1, 4, 10 have bubble event triggers (career milestones).
 * - Right stairs: 10 steps; step 1 is flat, steps 2-10 are "bumpy"
 *   (apply upward bounce + leftward push, sending player back to step 1).
 */
export class Staircase {
  private scene!: Phaser.Scene;
  private leftGroup!: Phaser.Physics.Arcade.StaticGroup;
  private rightGroup!: Phaser.Physics.Arcade.StaticGroup;
  private triggerZones: Array<{
    zone: Phaser.GameObjects.Zone;
    bubbleId: string;
    stepIndex: number;
    careerData: { year: string; product: string; revenue: string; productSizeHint?: 'large' | 'normal' };
  }> = [];
  private bouncedThisFrame = false;

  /** Call during scene create() */
  createStairs(
    scene: Phaser.Scene,
    leftBaseX: number,
    leftBaseY: number,
    rightBaseX: number,
    rightBaseY: number,
    careerMilestones?: StairCareerData[],
  ): void {
    this.scene = scene;
    this.leftGroup = scene.physics.add.staticGroup();
    this.rightGroup = scene.physics.add.staticGroup();

    // Left stairs: step 0 at base, each step goes up STEP_HEIGHT and right STEP_WIDTH
    for (let i = 0; i < STEP_COUNT; i++) {
      const x = leftBaseX + i * STEP_WIDTH;
      const y = leftBaseY - i * STEP_HEIGHT;
      const step = this.leftGroup.create(x, y, 'step-flat') as Phaser.Physics.Arcade.Sprite;
      step.setDisplaySize(STEP_WIDTH, STEP_HEIGHT);
      step.refreshBody();

      if (LEFT_BUBBLE_STEPS.includes(i)) {
        const milestoneIndex = LEFT_BUBBLE_STEPS.indexOf(i);
        const careerData = careerMilestones?.[milestoneIndex] ?? {
          year: '—',
          product: '—',
          revenue: '—',
        };
        const zone = scene.add.zone(x, y - STEP_HEIGHT / 2, STEP_WIDTH, STEP_HEIGHT);
        scene.physics.add.existing(zone, true);
        this.triggerZones.push({ zone, bubbleId: `stair-step-${i + 1}`, stepIndex: i, careerData });
      }
    }

    // Right stairs: step 0 flat (landing), steps 1-9 bumpy
    for (let i = 0; i < STEP_COUNT; i++) {
      const x = rightBaseX + i * STEP_WIDTH;
      const y = rightBaseY - i * STEP_HEIGHT;
      const key = i === 0 ? 'step-flat' : 'step-bumpy';
      const step = this.rightGroup.create(x, y, key) as Phaser.Physics.Arcade.Sprite;
      step.setDisplaySize(STEP_WIDTH, STEP_HEIGHT);
      step.refreshBody();
    }
  }

  /** Call during scene create() after player is available */
  setupCollisions(scene: Phaser.Scene, player: Player): void {
    if (!player.sprite) return; // sprite not yet attached

    const playerSprite = player.sprite as unknown as Phaser.GameObjects.GameObject;

    // Left stairs: standard collider
    scene.physics.add.collider(playerSprite, this.leftGroup);

    // Right bumpy stairs: bounce callback
    scene.physics.add.collider(
      playerSprite,
      this.rightGroup,
      this.onBumpyStairCollide.bind(this, player),
    );

    // Bubble trigger overlaps (left stairs only)
    for (const trigger of this.triggerZones) {
      scene.physics.add.overlap(
        playerSprite,
        trigger.zone,
        () => this.onStepTrigger(trigger.bubbleId, trigger.zone, trigger.careerData),
      );
    }
  }

  private onBumpyStairCollide(player: Player): void {
    if (this.bouncedThisFrame) return;
    this.bouncedThisFrame = true;

    const body = player.sprite as unknown as { body: Phaser.Physics.Arcade.Body };
    // Bounce: push up and left
    if (body.body) {
      body.body.setVelocity(-200, -350);
    }

    // Reset flag next frame
    this.scene.time.delayedCall(16, () => {
      this.bouncedThisFrame = false;
    });
  }

  private onStepTrigger(
    bubbleId: string,
    zone: Phaser.GameObjects.Zone,
    careerData: { year: string; product: string; revenue: string; productSizeHint?: 'large' | 'normal' },
  ): void {
    eventBus.emit('bubble:show', {
      bubbleId,
      bubbleType: 'career',
      worldX: zone.x,
      worldY: zone.y,
      payload: {
        type: 'career-stair',
        year: careerData.year,
        product: careerData.product,
        revenue: careerData.revenue,
        productSizeHint: careerData.productSizeHint,
      },
    });
  }
}
