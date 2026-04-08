import { useState, useCallback } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { HUD } from './components/HUD';
import { BubbleOverlay } from './components/BubbleOverlay';
import { eventBus } from '@/bridge/EventBus';
import './styles/hud.css';
import './styles/pixel-font.css';

export function App() {
  const [entered, setEntered] = useState(false);

  const handleEnter = useCallback(() => {
    setEntered(true);
    // Signal Phaser to start the game
    eventBus.emit('hud:start-game');
  }, []);

  return (
    <div id="hud-layer" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10 }}>
      {!entered ? (
        <LoadingScreen onEnter={handleEnter} />
      ) : (
        <>
          <BubbleOverlay />
          <HUD />
        </>
      )}
    </div>
  );
}
