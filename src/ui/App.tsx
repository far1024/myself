import { useState, useCallback } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { HUD } from './components/HUD';
import { BubbleOverlay } from './components/BubbleOverlay';
import { useGameEvent } from './hooks/useGameEvents';
import { eventBus } from '@/bridge/EventBus';
import './styles/hud.css';
import './styles/pixel-font.css';

export function App() {
  const [loading, setLoading] = useState(true);

  useGameEvent<void>('loading:complete', useCallback(() => {
    setTimeout(() => {
      setLoading(false);
      // Signal Phaser BootScene to start ScenePlain after loading fade-out
      eventBus.emit('hud:start-game');
    }, 500);
  }, []));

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
