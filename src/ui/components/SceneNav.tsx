import { useState, useCallback } from 'react';
import { useGameEvent } from '../hooks/useGameEvents';
import { eventBus } from '@/bridge/EventBus';
import type { SceneId } from '@/types/game';

const SCENES: { id: SceneId; label: string }[] = [
  { id: 'plain', label: '1' },
  { id: 'forest', label: '2' },
  { id: 'village', label: '3' },
];

export function SceneNav() {
  const [currentScene, setCurrentScene] = useState<SceneId>('plain');

  useGameEvent<{ sceneId: SceneId }>('scene:changed', useCallback(({ sceneId }) => {
    setCurrentScene(sceneId);
  }, []));

  const handleClick = (sceneId: SceneId) => {
    eventBus.emit('hud:switch-scene', { targetScene: sceneId });
  };

  return (
    <div
      className="hud-interactive"
      style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 8, zIndex: 20 }}
    >
      {SCENES.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => handleClick(id)}
          className="hud-interactive pixel-text"
          style={{
            width: 40,
            height: 40,
            background: currentScene === id ? '#4ade80' : '#222',
            color: currentScene === id ? '#000' : '#fff',
            border: '2px solid #555',
            cursor: 'pointer',
            fontSize: 18,
            fontFamily: 'inherit',
            imageRendering: 'pixelated',
          }}
        >
          [{label}]
        </button>
      ))}
    </div>
  );
}
