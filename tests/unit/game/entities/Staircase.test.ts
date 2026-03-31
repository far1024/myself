import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    GameObjects: { Sprite: class {}, Zone: class {} },
    Physics: { Arcade: { Sprite: class {}, StaticGroup: class {} } },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));

const emitMock = vi.fn();
vi.mock('@/bridge/EventBus', () => ({
  eventBus: { emit: emitMock },
}));

function makeMockSprite() {
  return { setDisplaySize: vi.fn().mockReturnThis(), refreshBody: vi.fn() };
}

function makeMockStaticGroup() {
  return {
    create: vi.fn().mockImplementation(() => makeMockSprite()),
  };
}

function makeMockScene() {
  const leftGroup = makeMockStaticGroup();
  const rightGroup = makeMockStaticGroup();
  let groupCallCount = 0;

  const delayedCallCb: (() => void)[] = [];
  const overlaps: Array<{ callback: () => void }> = [];

  const scene = {
    physics: {
      add: {
        staticGroup: vi.fn().mockImplementation(() =>
          groupCallCount++ === 0 ? leftGroup : rightGroup
        ),
        collider: vi.fn(),
        overlap: vi.fn().mockImplementation((_a: unknown, _b: unknown, cb: () => void) => {
          overlaps.push({ callback: cb });
        }),
        existing: vi.fn(),
      },
    },
    add: {
      zone: vi.fn().mockReturnValue({ x: 100, y: 100 }),
    },
    time: {
      delayedCall: vi.fn().mockImplementation((_delay: number, cb: () => void) => {
        delayedCallCb.push(cb);
      }),
    },
    _leftGroup: leftGroup,
    _rightGroup: rightGroup,
    _delayedCallCb: delayedCallCb,
    _overlaps: overlaps,
  };
  return scene;
}

function makePlayer(velocityY = 0) {
  return {
    sprite: {
      body: {
        setVelocity: vi.fn(),
      },
    },
  } as unknown as import('@/game/entities/Player').Player;
}

describe('Staircase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates 10 left and 10 right steps', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);

    expect(scene._leftGroup.create).toHaveBeenCalledTimes(10);
    expect(scene._rightGroup.create).toHaveBeenCalledTimes(10);
  });

  it('creates 3 trigger zones for left stair bubble steps', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);
    // Steps 0, 3, 9 have trigger zones
    expect(scene.add.zone).toHaveBeenCalledTimes(3);
  });

  it('emits bubble:show on step trigger overlap', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);
    const player = makePlayer();
    stair.setupCollisions(scene as unknown as Phaser.Scene, player);

    // Simulate the first overlap callback firing (step 0 trigger zone)
    const firstOverlap = scene._overlaps[0];
    firstOverlap.callback();

    expect(emitMock).toHaveBeenCalledOnce();
    const [event, payload] = emitMock.mock.calls[0];
    expect(event).toBe('bubble:show');
    expect(payload.bubbleId).toBe('stair-step-1');
    expect(payload.bubbleType).toBe('career');
  });

  it('bounces player on bumpy stair collision', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);
    const player = makePlayer();
    stair.setupCollisions(scene as unknown as Phaser.Scene, player);

    // The bumpy stair collider callback is passed as 3rd arg to scene.physics.add.collider
    // Find the collider call that includes a callback (bumpy stairs)
    const colliderCalls = (scene.physics.add.collider as ReturnType<typeof vi.fn>).mock.calls;
    const bumpyColliderCall = colliderCalls.find((call: unknown[]) => typeof call[2] === 'function');
    expect(bumpyColliderCall).toBeDefined();

    const bounceCallback = bumpyColliderCall![2] as (player: ReturnType<typeof makePlayer>) => void;
    bounceCallback(player);

    expect(player.sprite!.body.setVelocity).toHaveBeenCalledWith(-200, -350);
  });

  it('only bounces once per frame (bouncedThisFrame guard)', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);
    const player = makePlayer();
    stair.setupCollisions(scene as unknown as Phaser.Scene, player);

    const colliderCalls = (scene.physics.add.collider as ReturnType<typeof vi.fn>).mock.calls;
    const bumpyColliderCall = colliderCalls.find((call: unknown[]) => typeof call[2] === 'function');
    const bounceCallback = bumpyColliderCall![2] as (p: ReturnType<typeof makePlayer>) => void;

    bounceCallback(player);
    bounceCallback(player); // second call same frame — should be guarded

    expect(player.sprite!.body.setVelocity).toHaveBeenCalledOnce();
  });

  it('resets bouncedThisFrame after delayedCall fires', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);
    const player = makePlayer();
    stair.setupCollisions(scene as unknown as Phaser.Scene, player);

    const colliderCalls = (scene.physics.add.collider as ReturnType<typeof vi.fn>).mock.calls;
    const bumpyColliderCall = colliderCalls.find((call: unknown[]) => typeof call[2] === 'function');
    const bounceCallback = bumpyColliderCall![2] as (p: ReturnType<typeof makePlayer>) => void;

    bounceCallback(player); // first bounce, sets flag

    // Fire the delayedCall that resets the flag
    scene._delayedCallCb[0]();

    bounceCallback(player); // should bounce again now
    expect(player.sprite!.body.setVelocity).toHaveBeenCalledTimes(2);
  });

  it('uses default career data when no milestones provided', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);
    const player = makePlayer();
    stair.setupCollisions(scene as unknown as Phaser.Scene, player);

    scene._overlaps[0].callback();
    const payload = emitMock.mock.calls[0][1];
    expect(payload.payload.year).toBe('—');
  });

  it('uses provided milestones in bubble payload', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    const milestones = [
      { year: '2019', product: 'App A', revenue: '100万' },
      { year: '2021', product: 'App B', revenue: '500万' },
      { year: '2024', product: 'App C', revenue: '1000万' },
    ];
    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500, milestones);
    const player = makePlayer();
    stair.setupCollisions(scene as unknown as Phaser.Scene, player);

    scene._overlaps[0].callback();
    const payload = emitMock.mock.calls[0][1];
    expect(payload.payload.year).toBe('2019');
    expect(payload.payload.product).toBe('App A');
  });

  it('skips setupCollisions when player has no sprite', async () => {
    const { Staircase } = await import('@/game/entities/Staircase');
    const stair = new Staircase();
    const scene = makeMockScene();

    stair.createStairs(scene as unknown as Phaser.Scene, 100, 500, 700, 500);
    const playerNoSprite = { sprite: undefined } as unknown as import('@/game/entities/Player').Player;
    stair.setupCollisions(scene as unknown as Phaser.Scene, playerNoSprite);

    expect(scene.physics.add.collider).not.toHaveBeenCalled();
  });
});
