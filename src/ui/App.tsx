import { useState, useCallback, useEffect } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { HUD } from './components/HUD';
import { BubbleOverlay } from './components/BubbleOverlay';
import { useGameEvent } from './hooks/useGameEvents';
import { eventBus } from '@/bridge/EventBus';
import './styles/hud.css';
import './styles/pixel-font.css';

export function App() {
  const [loading, setLoading] = useState(true);
  const [readyToSignal, setReadyToSignal] = useState(false);

  useGameEvent<void>('loading:complete', useCallback(() => {
    setTimeout(() => {
      setLoading(false);
      setReadyToSignal(true); // trigger useEffect after re-render
    }, 500);
  }, []));

  // Emit hud:start-game only AFTER React has mounted HUD/BubbleOverlay
  useEffect(() => {
    if (readyToSignal && !loading) {
      eventBus.emit('hud:start-game');
      setReadyToSignal(false);
    }
  }, [readyToSignal, loading]);

  return (
    <div id="hud-layer" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10 }}>
      {loading ? <LoadingScreen /> : (
        <>
          <HUD />
          <BubbleOverlay />
        </>
      )}
    </div>
  );
}
