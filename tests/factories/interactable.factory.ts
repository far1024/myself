import { InteractableType } from '@/types/game';
import type { InteractableConfig } from '@/game/entities/InteractableBase';

export function makeInteractableConfig(overrides: Partial<InteractableConfig> = {}): InteractableConfig {
  return {
    id: 'test-element',
    type: InteractableType.DECORATION,
    x: 100,
    y: 200,
    spriteKey: 'test-sprite',
    ...overrides,
  };
}

export function makeMockSprite(x = 100, y = 200): Phaser.GameObjects.Sprite {
  return { x, y } as unknown as Phaser.GameObjects.Sprite;
}

export function makeMockScene(): Phaser.Scene {
  return {
    tweens: { add: () => undefined },
  } as unknown as Phaser.Scene;
}
