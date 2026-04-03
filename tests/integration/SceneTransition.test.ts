import { describe, it, expect, vi, beforeEach } from 'vitest';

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
  eventBus: { emit: vi.fn(), on: vi.fn(), off: vi.fn() },
}));

function makeMockScene(sceneId: string = 'plain') {
  return {
    scene: {
      key: sceneId,
      start: vi.fn(),
    },
    tweens: {
      add: vi.fn().mockImplementation((cfg: { onComplete?: () => void }) => {
        // Immediately fire onComplete to simulate instant tween
        cfg.onComplete?.();
        return {};
      }),
    },
    time: {
      delayedCall: vi.fn().mockImplementation((_ms: number, cb: () => void) => { cb(); }),
    },
  };
}

function makeMockPlayer(x = 500) {
  return {
    sprite: { x, setVelocityX: vi.fn(), setVelocityY: vi.fn() },
  };
}

describe('SceneTransition', () => {
  let scene: ReturnType<typeof makeMockScene>;
  let player: ReturnType<typeof makeMockPlayer>;

  beforeEach(async () => {
    scene = makeMockScene('plain');
    player = makeMockPlayer(500);
    vi.clearAllMocks();
  });

  it('preserves playerX on keyboard switch (preserveState=true)', async () => {
    const { SceneTransition } = await import('@/game/systems/SceneTransition');
    const st = new SceneTransition();
    st.setup(scene as unknown as Phaser.Scene, player as unknown as any, 'plain');

    st.requestTransition('down', true);

    expect(scene.scene.start).toHaveBeenCalledWith(
      'SceneVillage',
      expect.objectContaining({ playerX: 500, preserveState: true }),
    );
  });

  it('resets to playerStartX on HUD switch (preserveState=false)', async () => {
    const { SceneTransition } = await import('@/game/systems/SceneTransition');
    const st = new SceneTransition();
    st.setup(scene as unknown as Phaser.Scene, player as unknown as any, 'plain');

    st.requestTransition('down', false);

    expect(scene.scene.start).toHaveBeenCalledWith(
      'SceneVillage',
      expect.objectContaining({ preserveState: false }),
    );
  });

  it('blocks double-switch during transition', async () => {
    // Make tween NOT auto-complete so we stay in transitioning state
    scene.tweens.add = vi.fn(); // no onComplete call
    scene.time.delayedCall = vi.fn(); // no cb call

    const { SceneTransition } = await import('@/game/systems/SceneTransition');
    const st = new SceneTransition();
    st.setup(scene as unknown as Phaser.Scene, player as unknown as any, 'plain');

    st.requestTransition('down', true);
    st.requestTransition('down', true); // second call while transitioning

    expect(scene.scene.start).not.toHaveBeenCalled(); // blocked
  });

  it('does not transition above scene 1 (plain boundary)', async () => {
    const { SceneTransition } = await import('@/game/systems/SceneTransition');
    const st = new SceneTransition();
    st.setup(scene as unknown as Phaser.Scene, player as unknown as any, 'plain');

    st.requestTransition('up', true); // already at scene 1

    expect(scene.scene.start).not.toHaveBeenCalled();
  });

  it('does not transition below scene 2 (village boundary)', async () => {
    const { SceneTransition } = await import('@/game/systems/SceneTransition');
    const st = new SceneTransition();
    st.setup(
      makeMockScene('village') as unknown as Phaser.Scene,
      player as unknown as any,
      'village',
    );

    st.requestTransition('down', true); // already at scene 3

    expect(scene.scene.start).not.toHaveBeenCalled();
  });

  it('emits scene:changed after transition', async () => {
    const { SceneTransition } = await import('@/game/systems/SceneTransition');
    const { eventBus } = await import('@/bridge/EventBus');
    const st = new SceneTransition();
    st.setup(scene as unknown as Phaser.Scene, player as unknown as any, 'plain');

    st.requestTransition('down', true);

    expect(eventBus.emit).toHaveBeenCalledWith('scene:changed', { sceneId: 'village' });
  });

  it('emits bubble:hide for all on transition', async () => {
    const { SceneTransition } = await import('@/game/systems/SceneTransition');
    const { eventBus } = await import('@/bridge/EventBus');
    const st = new SceneTransition();
    st.setup(scene as unknown as Phaser.Scene, player as unknown as any, 'plain');

    st.requestTransition('down', true);

    expect(eventBus.emit).toHaveBeenCalledWith('bubble:hide', { bubbleId: '*' });
  });
});
