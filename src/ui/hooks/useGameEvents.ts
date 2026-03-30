import { useEffect } from 'react';
import { eventBus } from '@/bridge/EventBus';
import type { PhaserToReactEvents, ReactToPhaserEvents } from '@/bridge/events';

type AllEvents = PhaserToReactEvents & ReactToPhaserEvents;
type EventKey = keyof AllEvents;

// Overloaded signature: callers may pass a typed event key or a plain string
// with an explicit payload generic.  We cast internally to bridge the gap.
export function useGameEvent<T>(event: EventKey | string, handler: (data: T) => void): void {
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (eventBus as any).on(event, handler);
    return () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (eventBus as any).off(event, handler);
    };
  }, [event, handler]);
}
