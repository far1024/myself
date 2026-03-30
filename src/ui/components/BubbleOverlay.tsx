import { useState, useCallback, useEffect, useRef } from 'react';
import { useGameEvent } from '../hooks/useGameEvents';
import { eventBus } from '@/bridge/EventBus';
import { CareerBubble } from './CareerBubble';
import { HobbyBubble } from './HobbyBubble';
import type { BubblePayload } from '@/bridge/events';

const BUBBLE_AUTO_DISMISS_MS = 5000;
const BUBBLE_DISTANCE_THRESHOLD = 200;

interface ActiveBubble {
  bubbleId: string;
  bubbleType: 'career' | 'hobby' | 'personality' | 'milestone';
  worldX: number;
  worldY: number;
  screenX: number;
  screenY: number;
  payload: BubblePayload;
}

export function BubbleOverlay() {
  const [bubbles, setBubbles] = useState<ActiveBubble[]>([]);
  const timerRefs = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissBubble = useCallback((bubbleId: string) => {
    setBubbles(prev => prev.filter(b => b.bubbleId !== bubbleId));
    const timer = timerRefs.current.get(bubbleId);
    if (timer) {
      clearTimeout(timer);
      timerRefs.current.delete(bubbleId);
    }
    eventBus.emit('hud:bubble-closed', { bubbleId });
  }, []);

  // Show bubble
  useGameEvent<{
    bubbleId: string;
    bubbleType: 'career' | 'hobby' | 'personality' | 'milestone';
    worldX: number;
    worldY: number;
    payload: BubblePayload;
  }>('bubble:show', useCallback((data) => {
    const newBubble: ActiveBubble = {
      ...data,
      screenX: data.worldX, // Simplified: world ≈ screen for now; useBubblePosition will refine
      screenY: data.worldY - 80, // offset above the element
    };

    setBubbles(prev => {
      // Replace if same bubbleId
      const filtered = prev.filter(b => b.bubbleId !== data.bubbleId);
      return [...filtered, newBubble];
    });

    // Auto-dismiss timer
    const existing = timerRefs.current.get(data.bubbleId);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => dismissBubble(data.bubbleId), BUBBLE_AUTO_DISMISS_MS);
    timerRefs.current.set(data.bubbleId, timer);
  }, [dismissBubble]));

  // Hide bubble (including wildcard '*')
  useGameEvent<{ bubbleId: string }>('bubble:hide', useCallback(({ bubbleId }) => {
    if (bubbleId === '*') {
      // Clear all
      timerRefs.current.forEach(timer => clearTimeout(timer));
      timerRefs.current.clear();
      setBubbles([]);
    } else {
      dismissBubble(bubbleId);
    }
  }, [dismissBubble]));

  // Distance-based dismiss: listen to player:position
  useGameEvent<{ worldX: number; worldY: number }>('player:position', useCallback(({ worldX, worldY }) => {
    setBubbles(prev => {
      const toKeep: ActiveBubble[] = [];
      for (const bubble of prev) {
        const dist = Math.sqrt(
          Math.pow(worldX - bubble.worldX, 2) + Math.pow(worldY - bubble.worldY, 2)
        );
        if (dist > BUBBLE_DISTANCE_THRESHOLD) {
          // Auto-dismiss
          const timer = timerRefs.current.get(bubble.bubbleId);
          if (timer) { clearTimeout(timer); timerRefs.current.delete(bubble.bubbleId); }
          eventBus.emit('hud:bubble-closed', { bubbleId: bubble.bubbleId });
        } else {
          toKeep.push(bubble);
        }
      }
      return toKeep;
    });
  }, []));

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timerRefs.current.forEach(t => clearTimeout(t));
      timerRefs.current.clear();
    };
  }, []);

  if (bubbles.length === 0) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {bubbles.map(bubble => (
        <div
          key={bubble.bubbleId}
          style={{
            position: 'absolute',
            left: bubble.screenX,
            top: bubble.screenY,
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
          }}
        >
          {(bubble.bubbleType === 'career' || bubble.bubbleType === 'milestone') ? (
            <CareerBubble payload={bubble.payload} onClose={() => dismissBubble(bubble.bubbleId)} />
          ) : (
            <HobbyBubble payload={bubble.payload} onClose={() => dismissBubble(bubble.bubbleId)} />
          )}
        </div>
      ))}
    </div>
  );
}
