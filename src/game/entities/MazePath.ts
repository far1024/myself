// src/game/entities/MazePath.ts
import { eventBus } from '@/bridge/EventBus';
import type { Player } from '@/game/entities/Player';

interface MazeProp {
  x: number;
  y: number;
  bubbleId: string;
  industry: 'dating' | 'lifestyle' | 'ecommerce' | 'smart-community';
}

/**
 * MazePath: player enters a maze zone and follows predetermined waypoints.
 * Along the path, 4 question props trigger career-maze bubbles.
 *
 * Usage: call create() in scene create(), update() in scene update().
 * When player enters the maze zone, autopilot activates.
 */
export class MazePath {
  private props: MazeProp[] = [];
  private triggeredProps = new Set<string>();
  private mazeZone!: Phaser.GameObjects.Zone;
  private active = false;

  create(scene: Phaser.Scene, baseX: number, baseY: number): void {
    this.props = [
      { x: baseX + 200, y: baseY - 60, bubbleId: 'maze-q1', industry: 'dating' },
      { x: baseX + 500, y: baseY - 110, bubbleId: 'maze-q2', industry: 'lifestyle' },
      { x: baseX + 800, y: baseY - 60, bubbleId: 'maze-q3', industry: 'ecommerce' },
      { x: baseX + 1100, y: baseY - 110, bubbleId: 'maze-q4', industry: 'smart-community' },
    ];

    // Maze zone: wide overlap area player walks through
    this.mazeZone = scene.add.zone(baseX + 650, baseY - 80, 1400, 200);
    scene.physics.add.existing(this.mazeZone, true);
  }

  setupCollisions(scene: Phaser.Scene, player: Player): void {
    if (!player.sprite) return;
    scene.physics.add.overlap(
      player.sprite as unknown as Phaser.GameObjects.GameObject,
      this.mazeZone,
      () => { this.active = true; },
    );
  }

  update(player: Player): void {
    if (!this.active) return;
    if (!player.sprite) return;
    const playerX = (player.sprite as unknown as { x: number }).x;
    // Check proximity to each prop
    for (const prop of this.props) {
      if (this.triggeredProps.has(prop.bubbleId)) continue;
      const dist = Math.abs(playerX - prop.x);
      if (dist < 50) {
        this.triggeredProps.add(prop.bubbleId);
        eventBus.emit('bubble:show', {
          bubbleId: prop.bubbleId,
          bubbleType: 'career',
          worldX: prop.x,
          worldY: prop.y,
          payload: { type: 'career-maze', industry: prop.industry },
        });
      }
    }
  }

  /** Restore triggered props (called on keyboard scene restore) */
  restoreState(triggeredIds: Set<string>): void {
    this.triggeredProps = new Set(triggeredIds);
  }
}
