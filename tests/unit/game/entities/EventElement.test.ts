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

const emitMock = vi.fn();
vi.mock('@/bridge/EventBus', () => ({
  eventBus: { emit: emitMock },
}));

function makeSprite(x = 300, y = 400) {
  return { x, y } as unknown as Phaser.GameObjects.Sprite;
}

describe('EventElement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('emits bubble:show with career type on first interact', async () => {
    const { EventElement } = await import('@/game/entities/EventElement');
    const sprite = makeSprite(300, 400);
    const el = new EventElement(
      { id: 'house', type: InteractableType.EVENT, x: 300, y: 400, spriteKey: 'house' },
      {} as Phaser.Scene,
      sprite,
    );
    el.onInteract();
    expect(emitMock).toHaveBeenCalledOnce();
    const [event, payload] = emitMock.mock.calls[0];
    expect(event).toBe('bubble:show');
    expect(payload.bubbleId).toBe('house');
    expect(payload.bubbleType).toBe('career');
    expect(payload.worldX).toBe(300);
    expect(payload.worldY).toBe(400);
  });

  it('is idempotent — second interact does not emit again', async () => {
    const { EventElement } = await import('@/game/entities/EventElement');
    const sprite = makeSprite();
    const el = new EventElement(
      { id: 'house', type: InteractableType.EVENT, x: 100, y: 200, spriteKey: 'house' },
      {} as Phaser.Scene,
      sprite,
    );
    el.onInteract();
    el.onInteract();
    expect(emitMock).toHaveBeenCalledOnce();
  });

  it('uses provided payload from interactionData', async () => {
    const { EventElement } = await import('@/game/entities/EventElement');
    const sprite = makeSprite();
    const customPayload = { type: 'career-house' as const, role: 'PM', company: 'Acme', period: '2020–2024' };
    const el = new EventElement(
      {
        id: 'house',
        type: InteractableType.EVENT,
        x: 100,
        y: 200,
        spriteKey: 'house',
        interactionData: { payload: customPayload },
      },
      {} as Phaser.Scene,
      sprite,
    );
    el.onInteract();
    const payload = emitMock.mock.calls[0][1];
    expect(payload.payload).toEqual(customPayload);
  });

  it('falls back to placeholder payload when no interactionData', async () => {
    const { EventElement } = await import('@/game/entities/EventElement');
    const sprite = makeSprite();
    const el = new EventElement(
      { id: 'mystery', type: InteractableType.EVENT, x: 0, y: 0, spriteKey: 'x' },
      {} as Phaser.Scene,
      sprite,
    );
    el.onInteract();
    const payload = emitMock.mock.calls[0][1];
    expect(payload.payload).toEqual({ type: 'placeholder', text: 'mystery' });
  });
});
