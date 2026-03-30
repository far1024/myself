import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InteractableType } from '@/types/game';

vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    GameObjects: { Sprite: class {}, TileSprite: class {}, Graphics: class {} },
    Physics: { Arcade: { Sprite: class {} } },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));

vi.mock('@/bridge/EventBus', () => ({
  eventBus: { emit: vi.fn() },
}));

function makeMockScene() {
  return {
    tweens: { add: vi.fn() },
  };
}

function makeBlock(x = 500, y = 400) {
  return {
    config: { id: 'qblock-1', type: InteractableType.EVENT, x, y, spriteKey: 'question-block' },
    sprite: { x, y, setVisible: vi.fn() } as unknown as Phaser.GameObjects.Sprite,
    scene: makeMockScene() as unknown as Phaser.Scene,
  };
}

// A player mock — velocity.y < 0 means rising (jumping), top near block bottom
function makePlayer(opts: {
  velY?: number;
  top?: number;
  bottom?: number;
} = {}) {
  return {
    body: {
      velocity: { y: opts.velY ?? -100 }, // negative = rising
      top: opts.top ?? 380,               // player top (head)
      bottom: opts.bottom ?? 440,         // player bottom (feet)
    },
  };
}

describe('QuestionBlock', () => {
  let block: ReturnType<typeof makeBlock>;

  beforeEach(async () => {
    block = makeBlock(500, 400);
    vi.clearAllMocks();
  });

  it('starts not interacted', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    expect(qb.interacted).toBe(false);
  });

  it('activates on head-bump: player rising (velocity.y < 0) with head near block bottom', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    // block y=400, so block bottom ≈ 432 (assuming 32px height)
    // player head (top) at 428 — within 8px of block bottom (432)
    const player = makePlayer({ velY: -150, top: 428 });
    qb.checkCollision(player as any);
    expect(qb.interacted).toBe(true);
  });

  it('does NOT activate if player is falling (velocity.y > 0)', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    const player = makePlayer({ velY: 200, top: 428 });
    qb.checkCollision(player as any);
    expect(qb.interacted).toBe(false);
  });

  it('does NOT activate if player head is too far from block bottom (>8px)', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    // player head at 300 — far above block bottom
    const player = makePlayer({ velY: -100, top: 300 });
    qb.checkCollision(player as any);
    expect(qb.interacted).toBe(false);
  });

  it('does NOT activate again if already interacted (idempotent)', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    const player = makePlayer({ velY: -150, top: 428 });
    qb.checkCollision(player as any); // first activation
    qb.checkCollision(player as any); // should no-op
    expect(block.scene.tweens.add).toHaveBeenCalledTimes(1); // tween played only once
  });

  it('plays bounce tween when activated', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    const player = makePlayer({ velY: -150, top: 428 });
    qb.checkCollision(player as any);
    expect(block.scene.tweens.add).toHaveBeenCalledOnce();
    const tweenConfig = (block.scene.tweens.add as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(tweenConfig.targets).toBe(block.sprite);
  });

  it('emits bubble:show when activated', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const { eventBus } = await import('@/bridge/EventBus');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    const player = makePlayer({ velY: -150, top: 428 });
    qb.checkCollision(player as any);
    expect(eventBus.emit).toHaveBeenCalledWith('bubble:show', expect.objectContaining({
      bubbleId: 'qblock-1',
    }));
  });

  it('hides question mark sprite when activated (setVisible false)', async () => {
    const { QuestionBlock } = await import('@/game/entities/QuestionBlock');
    const qb = new QuestionBlock(block.config, block.scene, block.sprite);
    const player = makePlayer({ velY: -150, top: 428 });
    qb.checkCollision(player as any);
    expect(block.sprite.setVisible).toHaveBeenCalledWith(false);
  });
});
