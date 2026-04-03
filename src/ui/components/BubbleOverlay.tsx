import { useState, useCallback, useEffect, useRef } from 'react';
import { useGameEvent } from '../hooks/useGameEvents';
import { useBubblePosition } from '../hooks/useBubblePosition';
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
  payload: BubblePayload;
  persistent: boolean;
}

function BubbleItem({ bubble, onDismiss }: { bubble: ActiveBubble; onDismiss: (id: string) => void }) {
  const { screenX, screenY } = useBubblePosition(bubble.worldX, bubble.worldY);
  return (
    <div style={{ position: 'absolute', left: screenX, top: screenY, pointerEvents: 'none' }}>
      {(bubble.bubbleType === 'career' || bubble.bubbleType === 'milestone') ? (
        <CareerBubble payload={bubble.payload} onClose={() => onDismiss(bubble.bubbleId)} />
      ) : (
        <HobbyBubble payload={bubble.payload} onClose={() => onDismiss(bubble.bubbleId)} />
      )}
    </div>
  );
}

export function BubbleOverlay() {
  const [bubbles, setBubbles] = useState<ActiveBubble[]>([]);
  const timerRefs = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissBubble = useCallback((bubbleId: string) => {
    setBubbles(prev => prev.filter(b => b.bubbleId !== bubbleId));
    const timer = timerRefs.current.get(bubbleId);
    if (timer) { clearTimeout(timer); timerRefs.current.delete(bubbleId); }
    eventBus.emit('hud:bubble-closed', { bubbleId });
  }, []);

  useGameEvent<{
    bubbleId: string;
    bubbleType: 'career' | 'hobby' | 'personality' | 'milestone';
    worldX: number;
    worldY: number;
    payload: BubblePayload;
    persistent?: boolean;
  }>('bubble:show', useCallback((data) => {
    const newBubble: ActiveBubble = {
      bubbleId: data.bubbleId,
      bubbleType: data.bubbleType,
      worldX: data.worldX,
      worldY: data.worldY,
      payload: data.payload,
      persistent: data.persistent ?? false,
    };
    setBubbles(prev => [...prev.filter(b => b.bubbleId !== data.bubbleId), newBubble]);

    if (!data.persistent) {
      const existing = timerRefs.current.get(data.bubbleId);
      if (existing) clearTimeout(existing);
      timerRefs.current.set(data.bubbleId, setTimeout(() => dismissBubble(data.bubbleId), BUBBLE_AUTO_DISMISS_MS));
    }
  }, [dismissBubble]));

  useGameEvent<{ bubbleId: string }>('bubble:hide', useCallback(({ bubbleId }) => {
    if (bubbleId === '*') {
      timerRefs.current.forEach(t => clearTimeout(t));
      timerRefs.current.clear();
      setBubbles([]);
    } else {
      dismissBubble(bubbleId);
    }
  }, [dismissBubble]));

  useGameEvent<{ worldX: number; worldY: number }>('player:position', useCallback(({ worldX, worldY }) => {
    setBubbles(prev => {
      const toKeep: ActiveBubble[] = [];
      for (const bubble of prev) {
        if (bubble.persistent) { toKeep.push(bubble); continue; }
        const dist = Math.sqrt(Math.pow(worldX - bubble.worldX, 2) + Math.pow(worldY - bubble.worldY, 2));
        if (dist > BUBBLE_DISTANCE_THRESHOLD) {
          const timer = timerRefs.current.get(bubble.bubbleId);
          if (timer) { clearTimeout(timer); timerRefs.current.delete(bubble.bubbleId); }
          eventBus.emit('hud:bubble-closed', { bubbleId: bubble.bubbleId });
        } else { toKeep.push(bubble); }
      }
      return toKeep;
    });
  }, []));

  useEffect(() => () => { timerRefs.current.forEach(t => clearTimeout(t)); timerRefs.current.clear(); }, []);

  if (bubbles.length === 0) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {bubbles.map(bubble => (
        <BubbleItem key={bubble.bubbleId} bubble={bubble} onDismiss={dismissBubble} />
      ))}
    </div>
  );
}
