import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InteractableType } from '@/types/game';

// Mock Phaser
vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    GameObjects: { Sprite: class {}, TileSprite: class {}, Graphics: class {} },
    Physics: { Arcade: { Sprite: class {} } },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));

function createMockScene() {
  return {
    tweens: {
      add: vi.fn(),
    },
  };
}

function createMockSprite(x = 100, y = 200) {
  return { x, y, _originalX: x };
}

describe('DecoElement', () => {
  let scene: ReturnType<typeof createMockScene>;
  let sprite: ReturnType<typeof createMockSprite>;

  beforeEach(async () => {
    scene = createMockScene();
    sprite = createMockSprite();
    vi.clearAllMocks();
  });

  it('starts with isAnimating = false', async () => {
    const { DecoElement } = await import('@/game/entities/DecoElement');
    const el = new DecoElement({ id: 'deco-1', type: InteractableType.DECORATION, x: 100, y: 200, spriteKey: 'tree' }, scene as unknown as Phaser.Scene, sprite as unknown as Phaser.GameObjects.Sprite);
    expect(el.isAnimating).toBe(false);
  });

  it('sets isAnimating = true when onInteract() is called', async () => {
    const { DecoElement } = await import('@/game/entities/DecoElement');
    const el = new DecoElement({ id: 'deco-1', type: InteractableType.DECORATION, x: 100, y: 200, spriteKey: 'tree' }, scene as unknown as Phaser.Scene, sprite as unknown as Phaser.GameObjects.Sprite);
    el.onInteract();
    expect(el.isAnimating).toBe(true);
  });

  it('calls scene.tweens.add with shake parameters when interacted', async () => {
    const { DecoElement } = await import('@/game/entities/DecoElement');
    const el = new DecoElement({ id: 'deco-1', type: InteractableType.DECORATION, x: 100, y: 200, spriteKey: 'tree' }, scene as unknown as Phaser.Scene, sprite as unknown as Phaser.GameObjects.Sprite);
    el.onInteract();
    expect(scene.tweens.add).toHaveBeenCalledOnce();
    const tweenConfig = scene.tweens.add.mock.calls[0][0];
    expect(tweenConfig.targets).toBe(sprite);
    expect(tweenConfig.duration).toBe(300);
  });

  it('resets isAnimating = false when tween completes', async () => {
    const { DecoElement } = await import('@/game/entities/DecoElement');
    const el = new DecoElement({ id: 'deco-1', type: InteractableType.DECORATION, x: 100, y: 200, spriteKey: 'tree' }, scene as unknown as Phaser.Scene, sprite as unknown as Phaser.GameObjects.Sprite);

    // Capture the onComplete callback
    let onComplete: (() => void) | undefined;
    scene.tweens.add.mockImplementation((config: { onComplete?: () => void }) => {
      onComplete = config.onComplete;
    });

    el.onInteract();
    expect(el.isAnimating).toBe(true);

    // Simulate tween completion
    onComplete?.();
    expect(el.isAnimating).toBe(false);
  });

  it('re-click during animation stops previous tween and starts new one', async () => {
    const { DecoElement } = await import('@/game/entities/DecoElement');
    const el = new DecoElement(
      { id: 'deco-1', type: InteractableType.DECORATION, x: 100, y: 200, spriteKey: 'tree' },
      scene as unknown as Phaser.Scene,
      sprite as unknown as Phaser.GameObjects.Sprite
    );

    const firstTween = { stop: vi.fn() };
    const secondTween = { stop: vi.fn() };
    scene.tweens.add
      .mockReturnValueOnce(firstTween)
      .mockReturnValueOnce(secondTween);

    el.onInteract(); // first click
    el.onInteract(); // re-click during animation

    expect(firstTween.stop).toHaveBeenCalledOnce(); // old tween stopped
    expect(scene.tweens.add).toHaveBeenCalledTimes(2); // new tween started
  });

  it('restoreState does not change isAnimating', async () => {
    const { DecoElement } = await import('@/game/entities/DecoElement');
    const el = new DecoElement({ id: 'deco-1', type: InteractableType.DECORATION, x: 100, y: 200, spriteKey: 'tree' }, scene as unknown as Phaser.Scene, sprite as unknown as Phaser.GameObjects.Sprite);
    el.restoreState(true); // decoration elements don't use interacted flag visually
    expect(el.isAnimating).toBe(false);
  });
});
