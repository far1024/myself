import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    GameObjects: { Sprite: class {} },
    Physics: { Arcade: { Sprite: class {} } },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));

const emitMock = vi.fn();
vi.mock('@/bridge/EventBus', () => ({
  eventBus: { emit: emitMock },
}));

function makeMockScene(tweensAdd = vi.fn()) {
  return {
    add: { sprite: vi.fn().mockReturnValue({ x: 0, play: vi.fn(), setScale: vi.fn().mockReturnThis(), setOrigin: vi.fn().mockReturnThis(), setDepth: vi.fn().mockReturnThis() }) },
    tweens: { add: tweensAdd },
    anims: {
      exists: vi.fn().mockReturnValue(false),
      create: vi.fn(),
      generateFrameNumbers: vi.fn().mockReturnValue([]),
    },
  } as unknown as Phaser.Scene;
}

function makePlayer(x: number) {
  return { sprite: { x } } as unknown as import('@/game/entities/Player').Player;
}

describe('NPC', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('constructor', () => {
    it('stores config properties', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const npc = new NPC({ id: 'wife', role: 'wife', x: 500, y: 600, spriteKey: 'wife-sprite' });
      expect(npc.id).toBe('wife');
      expect(npc.role).toBe('wife');
      expect(npc.x).toBe(500);
      expect(npc.y).toBe(600);
    });
  });

  describe('wife NPC', () => {
    it('emits bubble:show with personality payload on approach', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const npc = new NPC({ id: 'wife', role: 'wife', x: 500, y: 600, spriteKey: 'wife' });
      const scene = makeMockScene();
      npc.create(scene);

      npc.update(makePlayer(530), scene); // within 80px
      expect(emitMock).toHaveBeenCalledOnce();
      const [event, payload] = emitMock.mock.calls[0];
      expect(event).toBe('bubble:show');
      expect(payload.bubbleId).toBe('wife');
      expect(payload.bubbleType).toBe('personality');
      expect(payload.payload.type).toBe('personality');
    });

    it('only emits once (interacted flag)', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const npc = new NPC({ id: 'wife', role: 'wife', x: 500, y: 600, spriteKey: 'wife' });
      const scene = makeMockScene();
      npc.create(scene);

      npc.update(makePlayer(530), scene);
      // Walk away then back
      npc.update(makePlayer(900), scene); // far away, resets proximityTriggered
      npc.update(makePlayer(530), scene); // near again
      expect(emitMock).toHaveBeenCalledOnce(); // still once
    });
  });

  describe('cat NPC', () => {
    it('plays shake tween on approach', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const tweensAdd = vi.fn();
      const npc = new NPC({ id: 'cat', role: 'cat', x: 300, y: 400, spriteKey: 'cat' });
      const scene = makeMockScene(tweensAdd);
      npc.create(scene);

      npc.update(makePlayer(320), scene); // within 80px
      expect(tweensAdd).toHaveBeenCalledOnce();
      expect(emitMock).not.toHaveBeenCalled();
    });

    it('shakes again after walking away and returning', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const tweensAdd = vi.fn();
      const npc = new NPC({ id: 'cat', role: 'cat', x: 300, y: 400, spriteKey: 'cat' });
      const scene = makeMockScene(tweensAdd);
      npc.create(scene);

      npc.update(makePlayer(320), scene); // near
      npc.update(makePlayer(900), scene); // far
      npc.update(makePlayer(320), scene); // near again
      expect(tweensAdd).toHaveBeenCalledTimes(2);
    });
  });

  describe('son NPC', () => {
    it('does not emit bubble or tween on approach', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const tweensAdd = vi.fn();
      const npc = new NPC({ id: 'son', role: 'son', x: 600, y: 400, spriteKey: 'son' });
      const scene = makeMockScene(tweensAdd);
      npc.create(scene);

      npc.update(makePlayer(620), scene);
      expect(emitMock).not.toHaveBeenCalled();
      expect(tweensAdd).not.toHaveBeenCalled();
    });
  });

  describe('proximity detection', () => {
    it('does not trigger when player is beyond 80px', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const npc = new NPC({ id: 'wife', role: 'wife', x: 500, y: 600, spriteKey: 'wife' });
      const scene = makeMockScene();
      npc.create(scene);

      npc.update(makePlayer(200), scene); // 300px away
      expect(emitMock).not.toHaveBeenCalled();
    });
  });

  describe('restoreState', () => {
    it('prevents wife from emitting after restore(true)', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const npc = new NPC({ id: 'wife', role: 'wife', x: 500, y: 600, spriteKey: 'wife' });
      const scene = makeMockScene();
      npc.create(scene);

      npc.restoreState(true); // already interacted
      npc.update(makePlayer(530), scene);
      expect(emitMock).not.toHaveBeenCalled();
    });

    it('allows wife to emit after restore(false)', async () => {
      const { NPC } = await import('@/game/entities/NPC');
      const npc = new NPC({ id: 'wife', role: 'wife', x: 500, y: 600, spriteKey: 'wife' });
      const scene = makeMockScene();
      npc.create(scene);

      npc.restoreState(false);
      npc.update(makePlayer(530), scene);
      expect(emitMock).toHaveBeenCalledOnce();
    });
  });
});
