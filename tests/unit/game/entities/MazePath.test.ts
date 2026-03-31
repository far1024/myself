import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    GameObjects: { Zone: class {} },
    Physics: { Arcade: { Sprite: class {} } },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));

const emitMock = vi.fn();
vi.mock('@/bridge/EventBus', () => ({
  eventBus: { emit: emitMock },
}));

function makeMockScene() {
  const zone = { x: 0, y: 0 };
  return {
    scene: {
      add: { zone: vi.fn().mockReturnValue(zone) },
      physics: { add: { existing: vi.fn(), overlap: vi.fn() } },
    },
    zone,
  };
}

function makePlayer(x: number) {
  return {
    sprite: { x },
  } as unknown as import('@/game/entities/Player').Player;
}

describe('MazePath', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('triggers bubble:show when player is within 50px of a prop', async () => {
    const { MazePath } = await import('@/game/entities/MazePath');
    const path = new MazePath();

    const { scene, zone } = makeMockScene();
    path.create(scene as unknown as Phaser.Scene, 0, 0);

    // Manually activate the maze (simulates overlap callback firing)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (path as any).active = true;

    // First prop is at baseX + 200 = 200
    const player = makePlayer(210); // within 50px
    path.update(player);

    expect(emitMock).toHaveBeenCalledOnce();
    const [event, payload] = emitMock.mock.calls[0];
    expect(event).toBe('bubble:show');
    expect(payload.bubbleId).toBe('maze-q1');
    expect(payload.bubbleType).toBe('career');
    expect(payload.payload.type).toBe('career-maze');
    expect(payload.payload.industry).toBe('dating');

    void zone; // suppress unused var
  });

  it('does not trigger if player is more than 50px away', async () => {
    const { MazePath } = await import('@/game/entities/MazePath');
    const path = new MazePath();

    const { scene } = makeMockScene();
    path.create(scene as unknown as Phaser.Scene, 0, 0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (path as any).active = true;

    const player = makePlayer(100); // 100px away from prop at 200
    path.update(player);
    expect(emitMock).not.toHaveBeenCalled();
  });

  it('does not trigger same prop twice', async () => {
    const { MazePath } = await import('@/game/entities/MazePath');
    const path = new MazePath();

    const { scene } = makeMockScene();
    path.create(scene as unknown as Phaser.Scene, 0, 0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (path as any).active = true;

    const player = makePlayer(210);
    path.update(player);
    path.update(player);
    expect(emitMock).toHaveBeenCalledOnce();
  });

  it('does not run update when maze is not active', async () => {
    const { MazePath } = await import('@/game/entities/MazePath');
    const path = new MazePath();

    const { scene } = makeMockScene();
    path.create(scene as unknown as Phaser.Scene, 0, 0);
    // active is false by default

    const player = makePlayer(210);
    path.update(player);
    expect(emitMock).not.toHaveBeenCalled();
  });

  it('restoreState marks provided ids as already triggered', async () => {
    const { MazePath } = await import('@/game/entities/MazePath');
    const path = new MazePath();

    const { scene } = makeMockScene();
    path.create(scene as unknown as Phaser.Scene, 0, 0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (path as any).active = true;

    path.restoreState(new Set(['maze-q1']));

    const player = makePlayer(210); // near first prop
    path.update(player);
    // maze-q1 was restored as triggered, so should NOT emit again
    expect(emitMock).not.toHaveBeenCalled();
  });

  it('triggers all 4 props when player walks through them', async () => {
    const { MazePath } = await import('@/game/entities/MazePath');
    const path = new MazePath();

    const { scene } = makeMockScene();
    path.create(scene as unknown as Phaser.Scene, 0, 0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (path as any).active = true;

    // Props at baseX + 200, 500, 800, 1100
    for (const x of [210, 510, 810, 1110]) {
      path.update(makePlayer(x));
    }
    expect(emitMock).toHaveBeenCalledTimes(4);
    const industries = emitMock.mock.calls.map((c) => c[1].payload.industry);
    expect(industries).toEqual(['dating', 'lifestyle', 'ecommerce', 'smart-community']);
  });
});
