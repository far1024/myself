import React from 'react';
import { createRoot } from 'react-dom/client';
import Phaser from 'phaser';
import { gameConfig } from '@/game/config';
import { App } from '@/ui/App';

// Initialize Phaser game
const game = new Phaser.Game(gameConfig);

// Mount React HUD layer
const hudRoot = document.getElementById('hud-root');
if (hudRoot) {
  createRoot(hudRoot).render(<App />);
}

export { game };
