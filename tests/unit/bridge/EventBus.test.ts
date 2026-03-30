import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventBus } from '@/bridge/EventBus';

describe('EventBus', () => {
  beforeEach(() => {
    eventBus.removeAllListeners();
  });

  it('should be a singleton', async () => {
    const { eventBus: bus2 } = await import('@/bridge/EventBus');
    expect(eventBus).toBe(bus2);
  });

  it('should deliver events with payload', () => {
    const handler = vi.fn();
    eventBus.on('bubble:show', handler);

    const payload = { bubbleId: 'test', bubbleType: 'hobby' as const, worldX: 100, worldY: 200, payload: { type: 'hobby-music' as const } };
    eventBus.emit('bubble:show', payload);

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith(payload);
  });

  it('should support multiple listeners for same event', () => {
    const h1 = vi.fn();
    const h2 = vi.fn();
    eventBus.on('scene:changed', h1);
    eventBus.on('scene:changed', h2);

    eventBus.emit('scene:changed', { sceneId: 'forest' });

    expect(h1).toHaveBeenCalledOnce();
    expect(h2).toHaveBeenCalledOnce();
  });

  it('should clean up with removeAllListeners', () => {
    const handler = vi.fn();
    eventBus.on('bubble:show', handler);
    eventBus.removeAllListeners();

    eventBus.emit('bubble:show', {} as any);
    expect(handler).not.toHaveBeenCalled();
  });
});
