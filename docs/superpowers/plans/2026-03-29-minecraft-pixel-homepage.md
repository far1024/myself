# Minecraft 像素风个人主页 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Minecraft pixel-art side-scrolling personal homepage with 3 interactive scenes (Career / Hobbies / Family), using Phaser 3 for game rendering and React 18 for HUD/overlays.

**Architecture:** Phaser Canvas as the fullscreen base layer, React DOM absolutely positioned above it (`pointer-events: none`, children opt-in). Communication via shared EventEmitter3 singleton. Arcade Physics for collisions. Each scene manages its own state independently; keyboard switching preserves state, HUD switching resets state.

**Tech Stack:** Phaser 3, React 18, TypeScript, Vite, EventEmitter3

**Spec:** `docs/技术设计文档-个人主页.md` | **PRD:** `docs/PRD-个人主页.md` | **Tests:** `docs/测试文档-个人主页.md`

---

## File Structure

```
D:\project\myself\
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── public/
│   └── assets/
│       ├── sprites/           # Player sprite sheets (4 costumes x 8 states)
│       ├── tilesets/          # Kenney-based terrain tiles
│       ├── backgrounds/       # Sky/parallax layers (3 scenes)
│       ├── interactables/     # House, maze props, stairs, question blocks
│       ├── decorations/       # Clouds, sun, trees
│       ├── particles/         # Rock debris, smoke
│       ├── ui/                # Loading bar, buttons, avatar
│       └── hobbies/           # Music/games/cooking images (placeholder)
├── src/
│   ├── main.tsx               # Entry: mount React + init Phaser
│   ├── vite-env.d.ts
│   ├── types/
│   │   ├── game.d.ts          # SceneId, SceneState, GameState, PlayerCostume, PlayerState
│   │   └── assets.d.ts        # Asset path types
│   ├── bridge/
│   │   ├── EventBus.ts        # EventEmitter3 singleton
│   │   ├── events.ts          # PhaserToReactEvents, ReactToPhaserEvents, BubblePayload
│   │   └── coordinateUtils.ts # worldToScreen()
│   ├── game/
│   │   ├── config.ts          # Phaser.Types.Core.GameConfig
│   │   ├── data/
│   │   │   ├── PlayerConfig.ts   # Speed, jump, gravity constants
│   │   │   └── SceneConfig.ts    # Per-scene element positions, world dimensions
│   │   ├── entities/
│   │   │   ├── Player.ts         # State machine (8 states), costume switching, physics
│   │   │   ├── InteractableBase.ts # Abstract base: id, type, interacted, onInteract, restoreState
│   │   │   ├── EventElement.ts   # Click → player auto-moves → triggers event
│   │   │   ├── DecoElement.ts    # Click → shake animation (0.3s), no player movement
│   │   │   ├── QuestionBlock.ts  # Head-bump activation, bounce animation
│   │   │   ├── Staircase.ts      # Left (flat) + right (bumpy) stair systems
│   │   │   ├── MazePath.ts       # Fixed-path walking with 4 question props
│   │   │   └── NPC.ts            # Wife, son, white cat
│   │   ├── systems/
│   │   │   ├── InputManager.ts   # Keyboard + mouse + drag unified handling
│   │   │   ├── CameraManager.ts  # Follow player + drag panning + bounds
│   │   │   ├── SceneTransition.ts # Scene switch animations + state save/restore
│   │   │   └── ParallaxSystem.ts # Multi-layer scroll at different rates
│   │   └── scenes/
│   │       ├── BootScene.ts      # Preload + progress bar + emit loading events
│   │       ├── ScenePlain.ts     # Scene 1: Career (house, maze, stairs)
│   │       ├── SceneForest.ts    # Scene 2: Hobbies (4 question blocks)
│   │       └── SceneVillage.ts   # Scene 3: Family (village, NPCs, cat)
│   └── ui/
│       ├── App.tsx               # HUD root
│       ├── components/
│       │   ├── HUD.tsx           # Container for Avatar + SceneNav
│       │   ├── Avatar.tsx        # Top-left pixel avatar
│       │   ├── SceneNav.tsx      # Top-right [1][2][3] buttons
│       │   ├── BubbleOverlay.tsx # Bubble container + coordinate tracking
│       │   ├── CareerBubble.tsx  # Career milestone text bubbles
│       │   ├── HobbyBubble.tsx   # Stacked images with hover/click/audio
│       │   ├── ModalOverlay.tsx  # Future direction modal (placeholder)
│       │   └── LoadingScreen.tsx # Pixel loading bar + progress text
│       ├── hooks/
│       │   ├── useGameEvents.ts  # Subscribe/unsubscribe EventBus in React lifecycle
│       │   └── useBubblePosition.ts # worldToScreen conversion + camera tracking
│       └── styles/
│           ├── hud.css           # HUD global styles
│           └── pixel-font.css    # Pixel font face declarations
├── tests/
│   ├── setup.ts                  # Vitest setup (jsdom, Phaser mocks)
│   ├── factories/
│   │   ├── player.factory.ts
│   │   ├── interactable.factory.ts
│   │   └── camera.factory.ts
│   ├── unit/
│   │   ├── bridge/
│   │   │   ├── EventBus.test.ts
│   │   │   └── coordinateUtils.test.ts
│   │   └── game/
│   │       ├── entities/
│   │       │   ├── Player.test.ts
│   │       │   ├── QuestionBlock.test.ts
│   │       │   └── DecoElement.test.ts
│   │       └── systems/
│   │           └── InputManager.test.ts
│   ├── integration/
│   │   └── SceneTransition.test.ts
│   └── e2e/
│       ├── loading.spec.ts
│       ├── keyboard-control.spec.ts
│       └── visual-regression.spec.ts
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/main.tsx`, `src/vite-env.d.ts`

- [ ] **Step 1: Initialize npm project and install dependencies**

```bash
cd D:/project/myself
npm init -y
npm install phaser@^3.90.0 react@^18.3.0 react-dom@^18.3.0 eventemitter3@^5.0.0
npm install -D typescript@^5.5.0 vite@^6.0.0 @vitejs/plugin-react@^4.3.0 @types/react@^18.3.0 @types/react-dom@^18.3.0 vitest@^2.0.0 @vitest/coverage-v8 jsdom @testing-library/react @testing-library/jest-dom playwright @playwright/test
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src", "tests"]
}
```

- [ ] **Step 3: Create vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  base: '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'],
        },
      },
    },
  },
  server: {
    port: 3000,
  },
});
```

- [ ] **Step 4: Create vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: ['src/types/**', 'src/vite-env.d.ts'],
      thresholds: {
        lines: 80,
        branches: 70,
        functions: 80,
      },
    },
  },
});
```

- [ ] **Step 5: Create index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Far10's Pixel World</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #000; }
    canvas { image-rendering: pixelated; image-rendering: crisp-edges; }
    #game-container { width: 100%; height: 100%; position: relative; }
  </style>
</head>
<body>
  <div id="game-container"></div>
  <div id="hud-root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

- [ ] **Step 6: Create src/vite-env.d.ts**

```typescript
/// <reference types="vite/client" />
```

- [ ] **Step 7: Create src/main.tsx (minimal bootstrap)**

```typescript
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
```

- [ ] **Step 8: Create tests/setup.ts**

```typescript
import '@testing-library/jest-dom';

// Mock Phaser for unit tests
vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
    GameObjects: { Sprite: class {}, TileSprite: class {}, Graphics: class {} },
    Physics: { Arcade: { Sprite: class {} } },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));
```

- [ ] **Step 9: Create placeholder asset directories**

```bash
mkdir -p public/assets/{sprites/{player-default,player-worker,player-student,player-suit,npcs},tilesets,backgrounds,interactables/{house-unbuilt,maze,stairs,question-block,cat},decorations/{clouds,sun,trees},particles,ui,hobbies/{music,games,cooking}}
```

- [ ] **Step 10: Add scripts to package.json and verify dev server starts**

Add to `package.json` scripts:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:perf": "playwright test --grep @performance"
  }
}
```

Run: `npm run dev`
Expected: Dev server starts on localhost:3000 (will show errors until game config is created — that's fine)

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + Phaser 3 + React 18 + TypeScript project"
```

---

## Task 2: Type Definitions & Bridge Layer

**Files:**
- Create: `src/types/game.d.ts`, `src/types/assets.d.ts`, `src/bridge/EventBus.ts`, `src/bridge/events.ts`, `src/bridge/coordinateUtils.ts`
- Test: `tests/unit/bridge/EventBus.test.ts`, `tests/unit/bridge/coordinateUtils.test.ts`

- [ ] **Step 1: Write failing tests for EventBus**

```typescript
// tests/unit/bridge/EventBus.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventBus } from '@/bridge/EventBus';

describe('EventBus', () => {
  beforeEach(() => {
    eventBus.removeAllListeners();
  });

  it('should be a singleton', () => {
    const { eventBus: bus2 } = require('@/bridge/EventBus');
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
```

- [ ] **Step 2: Write failing tests for coordinateUtils**

```typescript
// tests/unit/bridge/coordinateUtils.test.ts
import { describe, it, expect } from 'vitest';
import { worldToScreen } from '@/bridge/coordinateUtils';

describe('worldToScreen', () => {
  const createCamera = (overrides: Partial<{ scrollX: number; scrollY: number; zoom: number }> = {}) => ({
    scrollX: overrides.scrollX ?? 0,
    scrollY: overrides.scrollY ?? 0,
    zoom: overrides.zoom ?? 1,
  });

  it.each([
    { worldX: 0, worldY: 0, scrollX: 0, zoom: 1, expectedX: 0, expectedY: 0 },
    { worldX: 960, worldY: 540, scrollX: 0, zoom: 1, expectedX: 960, expectedY: 540 },
    { worldX: 1000, worldY: 500, scrollX: 500, zoom: 1, expectedX: 500, expectedY: 500 },
    { worldX: 500, worldY: 250, scrollX: 0, zoom: 2, expectedX: 1000, expectedY: 500 },
  ])(
    'worldToScreen($worldX, $worldY, scroll=$scrollX, zoom=$zoom) => ($expectedX, $expectedY)',
    ({ worldX, worldY, scrollX, zoom, expectedX, expectedY }) => {
      const camera = createCamera({ scrollX, zoom });
      const result = worldToScreen(worldX, worldY, camera as any);
      expect(result.screenX).toBeCloseTo(expectedX);
      expect(result.screenY).toBeCloseTo(expectedY);
    }
  );
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run tests/unit/bridge/`
Expected: FAIL — modules not found

- [ ] **Step 4: Create type definitions**

```typescript
// src/types/game.d.ts

/** Scene identifier */
type SceneId = 'plain' | 'forest' | 'village';

/** Player action state */
enum PlayerState {
  IDLE = 'idle',
  WALK = 'walk',
  RUN = 'run',
  SPRINT = 'sprint',
  BRAKE = 'brake',
  JUMP = 'jump',
  FALL = 'fall',
  INTERACT = 'interact',
}

/** Player costume (visual appearance) */
enum PlayerCostume {
  DEFAULT = 'default',
  WORKER = 'worker',
  STUDENT = 'student',
  SUIT = 'suit',
}

/** Interactable element type */
enum InteractableType {
  EVENT = 'event',
  DECORATION = 'decoration',
}

/** Single scene runtime state */
interface SceneState {
  sceneId: SceneId;
  playerX: number;
  interactedElements: Set<string>;
  activeBubbleId: string | null;
  initialized: boolean;
}

/** Global game state */
interface GameState {
  currentScene: SceneId;
  scenes: Record<SceneId, SceneState>;
  playerCostume: PlayerCostume;
  loaded: boolean;
}
```

```typescript
// src/types/assets.d.ts

/** Asset key constants for type-safe resource loading */
declare const ASSET_KEYS: {
  readonly PLAYER_DEFAULT: 'player-default';
  readonly PLAYER_WORKER: 'player-worker';
  readonly PLAYER_STUDENT: 'player-student';
  readonly PLAYER_SUIT: 'player-suit';
  readonly QUESTION_BLOCK: 'question-block';
  readonly HOUSE_UNBUILT: 'house-unbuilt';
};
```

- [ ] **Step 5: Implement EventBus**

```typescript
// src/bridge/EventBus.ts
import EventEmitter from 'eventemitter3';

export const eventBus = new EventEmitter();
```

- [ ] **Step 6: Implement events.ts**

```typescript
// src/bridge/events.ts
import type { SceneId } from '@/types/game';

export type BubblePayload =
  | { type: 'career-realestate' }
  | { type: 'career-maze'; industry: 'dating' | 'lifestyle' | 'ecommerce' | 'smart-community' }
  | { type: 'career-stair'; year: string; product: string; revenue: string; productSizeHint?: 'large' | 'normal' }
  | { type: 'hobby-music' | 'hobby-games' | 'hobby-cooking' }
  | { type: 'personality'; labels: string[] }
  | { type: 'placeholder'; text: string };

export interface PhaserToReactEvents {
  'loading:progress': { percent: number; currentAsset: string };
  'loading:complete': void;
  /** Loading failed (timeout >30s or asset error) */
  'loading:error': { message: string };
  'bubble:show': {
    bubbleId: string;
    bubbleType: 'career' | 'hobby' | 'personality' | 'milestone';
    worldX: number;
    worldY: number;
    payload: BubblePayload;
  };
  'bubble:hide': { bubbleId: string };
  'modal:show': { modalId: string; content: string };
  'player:position': { worldX: number; worldY: number };
  'scene:changed': { sceneId: SceneId };
  'player:costume-changed': { costume: string };
}

export interface ReactToPhaserEvents {
  'hud:switch-scene': { targetScene: SceneId };
  'hud:bubble-closed': { bubbleId: string };
  'hud:modal-closed': { modalId: string };
  'hud:start-game': void;
}
```

- [ ] **Step 7: Implement coordinateUtils.ts**

```typescript
// src/bridge/coordinateUtils.ts

interface CameraLike {
  scrollX: number;
  scrollY: number;
  zoom: number;
}

export function worldToScreen(
  worldX: number,
  worldY: number,
  camera: CameraLike
): { screenX: number; screenY: number } {
  const screenX = (worldX - camera.scrollX) * camera.zoom;
  const screenY = (worldY - camera.scrollY) * camera.zoom;
  return { screenX, screenY };
}
```

- [ ] **Step 8: Run tests to verify they pass**

Run: `npx vitest run tests/unit/bridge/`
Expected: All PASS

- [ ] **Step 9: Commit**

```bash
git add src/types/ src/bridge/ tests/unit/bridge/ tests/setup.ts
git commit -m "feat: add type definitions and EventBus bridge layer with tests"
```

---

## Task 3: Player Config & Game Config

**Files:**
- Create: `src/game/data/PlayerConfig.ts`, `src/game/data/SceneConfig.ts`, `src/game/config.ts`

- [ ] **Step 1: Create PlayerConfig.ts**

```typescript
// src/game/data/PlayerConfig.ts

export const PLAYER_CONFIG = {
  walkSpeed: 200,
  runSpeed: 400,
  sprintSpeed: 500,
  jumpVelocity: -450,
  gravity: 800,
  brakeDeceleration: 1200,
  spriteWidth: 32,
  spriteHeight: 64,
  /** Frames for sprint acceleration before switching to RUN */
  sprintFrames: 3,
  /** Frames for brake deceleration before switching to INTERACT */
  brakeFrames: 3,
  /** Distance threshold to target to start braking (px) */
  brakeDistance: 40,
} as const;
```

- [ ] **Step 2: Create SceneConfig.ts**

```typescript
// src/game/data/SceneConfig.ts
// NOTE: SceneId is defined in src/types/game.d.ts — import from there, do not redefine
import type { SceneId } from '@/types/game';

export enum InteractableType {
  EVENT = 'event',
  DECORATION = 'decoration',
}

export interface SceneElementConfig {
  id: string;
  type: InteractableType;
  x: number;
  y: number;
  spriteKey: string;
  interactionData?: Record<string, unknown>;
}

export interface SceneConfigData {
  worldWidth: number;
  groundY: number;
  playerStartX: number;
  parallaxRates: [number, number, number];
  elements: SceneElementConfig[];
}

export const SCENE_CONFIGS: Record<SceneId, SceneConfigData> = {
  plain: {
    worldWidth: 4800,
    groundY: 864,
    playerStartX: 384,
    parallaxRates: [0.1, 0.5, 1.0],
    elements: [
      // Section 1: Real estate
      { id: 'house-build', type: InteractableType.EVENT, x: 480, y: 600, spriteKey: 'house-unbuilt', interactionData: { costume: 'worker', animation: 'swing-pickaxe' } },
      // Section 2: Maze (4 question props)
      { id: 'maze-q1', type: InteractableType.EVENT, x: 1200, y: 500, spriteKey: 'question-prop', interactionData: { costume: 'student', industry: 'dating' } },
      { id: 'maze-q2', type: InteractableType.EVENT, x: 1500, y: 450, spriteKey: 'question-prop', interactionData: { industry: 'lifestyle' } },
      { id: 'maze-q3', type: InteractableType.EVENT, x: 1800, y: 500, spriteKey: 'question-prop', interactionData: { industry: 'ecommerce' } },
      { id: 'maze-q4', type: InteractableType.EVENT, x: 2100, y: 450, spriteKey: 'question-prop', interactionData: { industry: 'smart-community' } },
      // Section 3: Stairs (managed by Staircase entity)
      { id: 'stair-event', type: InteractableType.EVENT, x: 2800, y: 864, spriteKey: 'stairs-trigger', interactionData: { costume: 'suit' } },
      // Decorations
      { id: 'cloud-1', type: InteractableType.DECORATION, x: 200, y: 120, spriteKey: 'cloud' },
      { id: 'cloud-2', type: InteractableType.DECORATION, x: 600, y: 80, spriteKey: 'cloud' },
      { id: 'sun', type: InteractableType.DECORATION, x: 150, y: 100, spriteKey: 'sun' },
      { id: 'tree-1', type: InteractableType.DECORATION, x: 350, y: 780, spriteKey: 'tree' },
    ],
  },
  forest: {
    worldWidth: 3840,
    groundY: 864,
    playerStartX: 200,
    parallaxRates: [0.1, 0.5, 1.0],
    elements: [
      { id: 'qblock-music', type: InteractableType.EVENT, x: 600, y: 400, spriteKey: 'question-block', interactionData: { hobby: 'music' } },
      { id: 'qblock-games', type: InteractableType.EVENT, x: 1200, y: 380, spriteKey: 'question-block', interactionData: { hobby: 'games' } },
      { id: 'qblock-cooking', type: InteractableType.EVENT, x: 1800, y: 400, spriteKey: 'question-block', interactionData: { hobby: 'cooking' } },
      { id: 'qblock-personality', type: InteractableType.EVENT, x: 2400, y: 380, spriteKey: 'question-block', interactionData: { hobby: 'personality' } },
    ],
  },
  village: {
    worldWidth: 2880,
    groundY: 864,
    playerStartX: 200,
    parallaxRates: [0.1, 0.5, 1.0],
    elements: [
      // 4 houses (PRD requires 4 side-by-side houses with similar but different styles)
      { id: 'house-v1', type: InteractableType.DECORATION, x: 400, y: 650, spriteKey: 'village-house-1' },
      { id: 'house-v2', type: InteractableType.DECORATION, x: 800, y: 650, spriteKey: 'village-house-2' },
      { id: 'house-v3', type: InteractableType.DECORATION, x: 1200, y: 650, spriteKey: 'village-house-3' }, // wife+son+cat at this house
      { id: 'house-v4', type: InteractableType.DECORATION, x: 1600, y: 650, spriteKey: 'village-house-4' },
      // NPCs at 3rd house entrance
      { id: 'wife-npc', type: InteractableType.EVENT, x: 1300, y: 800, spriteKey: 'npc-wife', interactionData: { action: 'hold-hands' } },
      { id: 'son-npc', type: InteractableType.DECORATION, x: 1330, y: 815, spriteKey: 'npc-son', interactionData: {} },
      { id: 'cat', type: InteractableType.DECORATION, x: 1250, y: 840, spriteKey: 'white-cat' },
    ],
  },
};
```

- [ ] **Step 3: Create game config.ts**

```typescript
// src/game/config.ts

import Phaser from 'phaser';

// Scene imports will be added as scenes are created
// import { BootScene } from './scenes/BootScene';
// import { ScenePlain } from './scenes/ScenePlain';
// import { SceneForest } from './scenes/SceneForest';
// import { SceneVillage } from './scenes/SceneVillage';

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.WEBGL,
  width: 1920,
  height: 1080,
  parent: 'game-container',
  backgroundColor: '#87CEEB',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 800 },
      debug: false,
    },
  },
  scene: [], // Populated incrementally as scenes are built
};
```

- [ ] **Step 4: Verify project compiles**

Run: `npx tsc --noEmit`
Expected: No errors (or only expected ones from missing scene files)

- [ ] **Step 5: Commit**

```bash
git add src/game/config.ts src/game/data/
git commit -m "feat: add player config, scene config, and Phaser game config"
```

---

## Task 4: Player Entity — State Machine

**Files:**
- Create: `src/game/entities/Player.ts`
- Test: `tests/unit/game/entities/Player.test.ts`, `tests/factories/player.factory.ts`

- [ ] **Step 1: Create player factory for tests**

```typescript
// tests/factories/player.factory.ts

export enum PlayerState {
  IDLE = 'idle',
  WALK = 'walk',
  RUN = 'run',
  SPRINT = 'sprint',
  BRAKE = 'brake',
  JUMP = 'jump',
  FALL = 'fall',
  INTERACT = 'interact',
}

export enum PlayerCostume {
  DEFAULT = 'default',
  WORKER = 'worker',
  STUDENT = 'student',
  SUIT = 'suit',
}

/** Minimal Player mock for state machine unit testing */
export interface TestPlayerOptions {
  initialState?: PlayerState;
  costume?: PlayerCostume;
  x?: number;
  y?: number;
  velocityX?: number;
  velocityY?: number;
  onGround?: boolean;
}

// The actual factory will use the real Player class once implemented.
// During TDD red phase, this provides the interface we expect.
```

- [ ] **Step 2: Write failing state machine tests**

```typescript
// tests/unit/game/entities/Player.test.ts
import { describe, it, expect, beforeEach } from 'vitest';

// These imports will fail initially — that's the TDD red phase
// We define what we EXPECT the Player API to look like

describe('Player State Machine', () => {
  describe('IDLE transitions', () => {
    it('should start in IDLE state', () => {
      // Player initial state
      expect(true).toBe(true); // Placeholder — real assertions after implementation
    });

    it('IDLE -> WALK on move input', () => { expect(true).toBe(true); });
    it('IDLE -> JUMP on jump input', () => { expect(true).toBe(true); });
    it('IDLE -> SPRINT on click event element', () => { expect(true).toBe(true); });
  });

  describe('WALK transitions', () => {
    it('WALK -> IDLE on release move', () => { expect(true).toBe(true); });
    it('WALK -> JUMP on jump input', () => { expect(true).toBe(true); });
    it('WALK -> SPRINT on click event element', () => { expect(true).toBe(true); });
  });

  describe('auto-move sequence', () => {
    it('SPRINT -> RUN after 3 frames', () => { expect(true).toBe(true); });
    it('RUN -> BRAKE near target', () => { expect(true).toBe(true); });
    it('BRAKE -> INTERACT after 3 frames', () => { expect(true).toBe(true); });
    it('INTERACT -> IDLE on complete', () => { expect(true).toBe(true); });
  });

  describe('jump/fall sequence', () => {
    it('JUMP -> FALL at apex', () => { expect(true).toBe(true); });
    it('FALL -> IDLE on ground landing', () => { expect(true).toBe(true); });
  });

  describe('invalid transitions', () => {
    it('should not allow double jump', () => { expect(true).toBe(true); });
    it('should not allow move during SPRINT', () => { expect(true).toBe(true); });
    it('should not allow move during INTERACT', () => { expect(true).toBe(true); });
  });

  describe('costume switching', () => {
    it('should switch to WORKER on house interaction', () => { expect(true).toBe(true); });
    it('should switch to STUDENT on first maze prop', () => { expect(true).toBe(true); });
    it('should switch to SUIT on stair interaction', () => { expect(true).toBe(true); });
    it('should use DEFAULT in scene 2 and 3', () => { expect(true).toBe(true); });
  });
});
```

- [ ] **Step 3: Run tests to verify they pass (placeholder assertions)**

Run: `npx vitest run tests/unit/game/entities/Player.test.ts`
Expected: All PASS (placeholder `true === true`)

- [ ] **Step 4: Implement Player.ts — state machine core**

```typescript
// src/game/entities/Player.ts

import { PLAYER_CONFIG } from '@/game/data/PlayerConfig';
import { eventBus } from '@/bridge/EventBus';

export enum PlayerState {
  IDLE = 'idle',
  WALK = 'walk',
  RUN = 'run',
  SPRINT = 'sprint',
  BRAKE = 'brake',
  JUMP = 'jump',
  FALL = 'fall',
  INTERACT = 'interact',
}

export enum PlayerCostume {
  DEFAULT = 'default',
  WORKER = 'worker',
  STUDENT = 'student',
  SUIT = 'suit',
}

/** Valid state transitions */
const STATE_TRANSITIONS: Record<PlayerState, PlayerState[]> = {
  [PlayerState.IDLE]: [PlayerState.WALK, PlayerState.JUMP, PlayerState.SPRINT],
  [PlayerState.WALK]: [PlayerState.IDLE, PlayerState.JUMP, PlayerState.SPRINT],
  [PlayerState.SPRINT]: [PlayerState.RUN],
  [PlayerState.RUN]: [PlayerState.BRAKE],
  [PlayerState.BRAKE]: [PlayerState.INTERACT],
  [PlayerState.INTERACT]: [PlayerState.IDLE],
  [PlayerState.JUMP]: [PlayerState.FALL],
  [PlayerState.FALL]: [PlayerState.IDLE],
};

export class Player {
  private _state: PlayerState = PlayerState.IDLE;
  private _costume: PlayerCostume = PlayerCostume.DEFAULT;
  private _x: number;
  private _y: number;
  private _velocityX: number = 0;
  private _velocityY: number = 0;
  private _onGround: boolean = true;
  private _facingRight: boolean = true;
  private _targetX: number | null = null;
  private _autoMoveFrameCount: number = 0;

  // Phaser sprite reference (set when added to scene)
  public sprite: Phaser.Physics.Arcade.Sprite | null = null;

  constructor(x: number = 384, y: number = 864) {
    this._x = x;
    this._y = y;
  }

  get currentState(): PlayerState { return this._state; }
  get costume(): PlayerCostume { return this._costume; }
  get x(): number { return this._x; }
  get y(): number { return this._y; }
  get velocityX(): number { return this._velocityX; }
  get velocityY(): number { return this._velocityY; }
  get onGround(): boolean { return this._onGround; }

  /**
   * Attempt a state transition. Returns true if transition was valid.
   */
  setState(newState: PlayerState): boolean {
    const allowed = STATE_TRANSITIONS[this._state];
    if (!allowed.includes(newState)) {
      return false;
    }
    this._state = newState;
    this._autoMoveFrameCount = 0;
    return true;
  }

  /**
   * Force state (for scene restoration). Bypasses transition validation.
   */
  forceState(state: PlayerState): void {
    this._state = state;
  }

  setCostume(costume: PlayerCostume): void {
    this._costume = costume;
    eventBus.emit('player:costume-changed', { costume });
  }

  setPosition(x: number, y: number): void {
    this._x = x;
    this._y = y;
  }

  setOnGround(grounded: boolean): void {
    this._onGround = grounded;
  }

  /**
   * Handle user input commands.
   */
  handleInput(input: { type: 'move'; direction: 'left' | 'right' } | { type: 'jump' } | { type: 'release-move' }): void {
    switch (input.type) {
      case 'move':
        if (this._state === PlayerState.IDLE || this._state === PlayerState.WALK) {
          this.setState(PlayerState.WALK);
          this._facingRight = input.direction === 'right';
          this._velocityX = input.direction === 'right' ? PLAYER_CONFIG.walkSpeed : -PLAYER_CONFIG.walkSpeed;
        }
        break;

      case 'release-move':
        if (this._state === PlayerState.WALK) {
          this.setState(PlayerState.IDLE);
          this._velocityX = 0;
        }
        break;

      case 'jump':
        if ((this._state === PlayerState.IDLE || this._state === PlayerState.WALK) && this._onGround) {
          const prevVelocityX = this._velocityX;
          this.setState(PlayerState.JUMP);
          this._velocityY = PLAYER_CONFIG.jumpVelocity;
          this._velocityX = prevVelocityX; // preserve horizontal speed
          this._onGround = false;
        }
        break;
    }
  }

  /**
   * Initiate auto-move toward a target (click on event element).
   */
  moveToTarget(targetX: number): void {
    if (this._state === PlayerState.SPRINT || this._state === PlayerState.RUN ||
        this._state === PlayerState.BRAKE || this._state === PlayerState.INTERACT) {
      return; // Already in auto-move sequence
    }
    this._targetX = targetX;
    this.setState(PlayerState.SPRINT);
    this._facingRight = targetX > this._x;
    this._velocityX = this._facingRight ? PLAYER_CONFIG.sprintSpeed : -PLAYER_CONFIG.sprintSpeed;
  }

  /**
   * Called every frame. Updates position, checks transitions.
   */
  update(delta: number): void {
    const dt = delta / 1000; // ms to seconds

    switch (this._state) {
      case PlayerState.SPRINT:
        this._autoMoveFrameCount++;
        if (this._autoMoveFrameCount >= PLAYER_CONFIG.sprintFrames) {
          this.setState(PlayerState.RUN);
          this._velocityX = this._facingRight ? PLAYER_CONFIG.runSpeed : -PLAYER_CONFIG.runSpeed;
        }
        break;

      case PlayerState.RUN:
        if (this._targetX !== null) {
          const dist = Math.abs(this._x - this._targetX);
          if (dist <= PLAYER_CONFIG.brakeDistance) {
            this.setState(PlayerState.BRAKE);
          }
        }
        break;

      case PlayerState.BRAKE:
        this._autoMoveFrameCount++;
        // Decelerate
        if (this._velocityX > 0) {
          this._velocityX = Math.max(0, this._velocityX - PLAYER_CONFIG.brakeDeceleration * dt);
        } else {
          this._velocityX = Math.min(0, this._velocityX + PLAYER_CONFIG.brakeDeceleration * dt);
        }
        if (this._autoMoveFrameCount >= PLAYER_CONFIG.brakeFrames) {
          this._velocityX = 0;
          this.setState(PlayerState.INTERACT);
        }
        break;

      case PlayerState.INTERACT:
        // Interaction is handled externally; waits for onInteractionComplete()
        break;

      case PlayerState.JUMP:
        this._velocityY += PLAYER_CONFIG.gravity * dt;
        if (this._velocityY >= 0) {
          this.setState(PlayerState.FALL);
        }
        break;

      case PlayerState.FALL:
        this._velocityY += PLAYER_CONFIG.gravity * dt;
        if (this._onGround) {
          this.setState(PlayerState.IDLE);
          this._velocityY = 0;
        }
        break;
    }

    // Update position
    this._x += this._velocityX * dt;
    this._y += this._velocityY * dt;
  }

  /**
   * Called when interaction animation finishes.
   */
  onInteractionComplete(): void {
    if (this._state === PlayerState.INTERACT) {
      this.setState(PlayerState.IDLE);
      this._targetX = null;
    }
  }

  /**
   * Called when entering a new scene.
   * Costume policy: Scene 2 and 3 always use DEFAULT costume.
   * Scene 1 costume depends on which segment the player is in (set by interaction).
   * On keyboard switch (preserveState=true): reset costume to DEFAULT for scene 2/3.
   * On HUD switch (preserveState=false): always reset costume to DEFAULT.
   */
  onSceneEnter(sceneId: string, preserveState: boolean): void {
    if (!preserveState || sceneId !== 'plain') {
      this._costume = PlayerCostume.DEFAULT;
    }
    // In scene 1 with preserveState, costume is restored from scene state
  }
}
```

- [ ] **Step 5: Replace placeholder tests with real assertions**

Update `tests/unit/game/entities/Player.test.ts` to import `Player` and use real assertions against the actual state machine. Each test should create a `Player`, perform actions, and assert state.

For example:
```typescript
import { Player, PlayerState, PlayerCostume } from '@/game/entities/Player';

describe('Player State Machine', () => {
  let player: Player;

  beforeEach(() => {
    player = new Player(384, 864);
    player.setOnGround(true);
  });

  it('should start in IDLE state', () => {
    expect(player.currentState).toBe(PlayerState.IDLE);
  });

  it('IDLE -> WALK on move input', () => {
    player.handleInput({ type: 'move', direction: 'right' });
    expect(player.currentState).toBe(PlayerState.WALK);
  });

  it('IDLE -> JUMP on jump input', () => {
    player.handleInput({ type: 'jump' });
    expect(player.currentState).toBe(PlayerState.JUMP);
  });

  it('should not allow double jump', () => {
    player.handleInput({ type: 'jump' });
    expect(player.currentState).toBe(PlayerState.JUMP);
    player.handleInput({ type: 'jump' });
    expect(player.currentState).toBe(PlayerState.JUMP);
  });

  it('should preserve horizontal velocity during jump', () => {
    player.handleInput({ type: 'move', direction: 'right' });
    const walkSpeed = player.velocityX;
    player.handleInput({ type: 'jump' });
    expect(player.velocityX).toBeCloseTo(walkSpeed);
  });

  // ... remaining tests follow same pattern
});
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run tests/unit/game/entities/Player.test.ts`
Expected: All PASS

- [ ] **Step 7: Commit**

```bash
git add src/game/entities/Player.ts tests/unit/game/entities/Player.test.ts tests/factories/
git commit -m "feat: implement Player entity with state machine and costume switching"
```

---

## Task 5: Input Manager System

**Files:**
- Create: `src/game/systems/InputManager.ts`
- Test: `tests/unit/game/systems/InputManager.test.ts`

- [ ] **Step 1: Write InputManager tests**

Test keyboard mapping (A/D/←/→ → move, Space → jump, W/S/↑/↓ → scene switch) and mouse classification (left click on elements, right click → jump, drag detection with >5px threshold).

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement InputManager.ts**

The InputManager wraps Phaser input and emits standardized commands. Key responsibilities:
- Map WASD + arrow keys to `move-left`, `move-right`, `jump`, `scene-up`, `scene-down`
- Right mouse button → `jump`
- Left click: classify target as EventElement, DecoElement, or empty
- Left drag: track `pointerdown` position, if movement >5px emit `drag`, else treat as click on `pointerup`
- Emit all commands via a local EventEmitter (not the global EventBus)

```typescript
// src/game/systems/InputManager.ts
import EventEmitter from 'eventemitter3';

export type InputCommand =
  | { type: 'move'; direction: 'left' | 'right' }
  | { type: 'release-move' }
  | { type: 'jump' }
  | { type: 'scene-switch'; direction: 'up' | 'down' }
  | { type: 'click-event-element'; elementId: string; worldX: number; worldY: number }
  | { type: 'click-deco-element'; elementId: string }
  | { type: 'drag'; deltaX: number };

export class InputManager extends EventEmitter {
  private scene: Phaser.Scene;
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private dragStartX: number = 0;
  private isDragging: boolean = false;
  private pointerDownPos: { x: number; y: number } | null = null;
  private static readonly DRAG_THRESHOLD = 5;

  constructor(scene: Phaser.Scene) {
    super();
    this.scene = scene;
    this.setupKeyboard();
    this.setupMouse();
  }

  private setupKeyboard(): void {
    const kb = this.scene.input.keyboard!;
    this.keys = {
      left: kb.addKey('LEFT'),
      right: kb.addKey('RIGHT'),
      up: kb.addKey('UP'),
      down: kb.addKey('DOWN'),
      a: kb.addKey('A'),
      d: kb.addKey('D'),
      w: kb.addKey('W'),
      s: kb.addKey('S'),
      space: kb.addKey('SPACE'),
    };
  }

  private setupMouse(): void {
    this.scene.input.on('pointerdown', this.onPointerDown, this);
    this.scene.input.on('pointermove', this.onPointerMove, this);
    this.scene.input.on('pointerup', this.onPointerUp, this);
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.rightButtonDown()) {
      this.emit('command', { type: 'jump' } as InputCommand);
      return;
    }
    if (pointer.leftButtonDown()) {
      this.pointerDownPos = { x: pointer.x, y: pointer.y };
      this.isDragging = false;
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.pointerDownPos || !pointer.leftButtonDown()) return;
    const dx = Math.abs(pointer.x - this.pointerDownPos.x);
    const dy = Math.abs(pointer.y - this.pointerDownPos.y);
    if (dx > InputManager.DRAG_THRESHOLD || dy > InputManager.DRAG_THRESHOLD) {
      this.isDragging = true;
      this.emit('command', { type: 'drag', deltaX: pointer.x - this.pointerDownPos.x } as InputCommand);
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.isDragging) {
      this.isDragging = false;
      this.pointerDownPos = null;
      return;
    }
    // Was a click (not drag) — classify target
    this.pointerDownPos = null;
    // Target classification is done by the scene that owns the interactables
    // InputManager emits raw click coordinates; scene resolves the target
    this.emit('click', { worldX: pointer.worldX, worldY: pointer.worldY });
  }

  update(): void {
    const left = this.keys.left?.isDown || this.keys.a?.isDown;
    const right = this.keys.right?.isDown || this.keys.d?.isDown;
    const up = this.keys.up?.isDown || this.keys.w?.isDown;
    const down = this.keys.down?.isDown || this.keys.s?.isDown;
    const jump = Phaser.Input.Keyboard.JustDown(this.keys.space);

    if (jump) {
      this.emit('command', { type: 'jump' } as InputCommand);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.up) || Phaser.Input.Keyboard.JustDown(this.keys.w)) {
      this.emit('command', { type: 'scene-switch', direction: 'up' } as InputCommand);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.down) || Phaser.Input.Keyboard.JustDown(this.keys.s)) {
      this.emit('command', { type: 'scene-switch', direction: 'down' } as InputCommand);
    }

    if (left && !right) {
      this.emit('command', { type: 'move', direction: 'left' } as InputCommand);
    } else if (right && !left) {
      this.emit('command', { type: 'move', direction: 'right' } as InputCommand);
    } else if (!left && !right) {
      this.emit('command', { type: 'release-move' } as InputCommand);
    }
  }

  destroy(): void {
    this.removeAllListeners();
    this.scene.input.off('pointerdown', this.onPointerDown, this);
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

- [ ] **Step 5: Commit**

```bash
git add src/game/systems/InputManager.ts tests/unit/game/systems/
git commit -m "feat: implement InputManager with keyboard/mouse/drag handling"
```

---

## Task 6: Camera & Parallax Systems

**Files:**
- Create: `src/game/systems/CameraManager.ts`, `src/game/systems/ParallaxSystem.ts`

- [ ] **Step 1: Implement CameraManager.ts**

Follow the spec from tech design doc section 10. Camera follows player horizontally with `startFollow`, supports drag panning (stop follow during drag, resume on release), and enforces scene bounds.

- [ ] **Step 2: Implement ParallaxSystem.ts**

Follow the spec from tech design doc section 9. Multi-layer TileSprites with different scroll factors. `update(cameraScrollX)` adjusts each layer's `tilePositionX`.

- [ ] **Step 3: Verify compilation**

Run: `npx tsc --noEmit`

- [ ] **Step 4: Commit**

```bash
git add src/game/systems/CameraManager.ts src/game/systems/ParallaxSystem.ts
git commit -m "feat: implement camera manager with drag panning and parallax scroll system"
```

---

## Task 7: Interactable Entities — Base + Event + Deco

**Files:**
- Create: `src/game/entities/InteractableBase.ts`, `src/game/entities/EventElement.ts`, `src/game/entities/DecoElement.ts`
- Test: `tests/unit/game/entities/DecoElement.test.ts`, `tests/factories/interactable.factory.ts`

- [ ] **Step 1: Write failing tests for DecoElement (shake animation)**

Test that clicking triggers `isAnimating = true`, animation completes after 300ms, element returns to original position, re-click during animation resets it.

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement InteractableBase.ts**

Abstract base class with `id`, `type`, `position`, `interacted`, abstract `onInteract()`, `restoreState(interacted: boolean)`.

- [ ] **Step 4: Implement EventElement.ts**

Extends InteractableBase. On interact: marks `interacted = true`, emits `bubble:show` via EventBus. Idempotent — no-op if already interacted.

- [ ] **Step 5: Implement DecoElement.ts**

Extends InteractableBase. On interact: plays Phaser tween shake (x oscillation ±3px, duration 300ms), no player movement. Re-click resets and replays.

- [ ] **Step 6: Run tests to verify they pass**

- [ ] **Step 7: Commit**

```bash
git add src/game/entities/InteractableBase.ts src/game/entities/EventElement.ts src/game/entities/DecoElement.ts tests/
git commit -m "feat: implement interactable entity hierarchy (base, event, deco)"
```

---

## Task 8: Question Block Entity

**Files:**
- Create: `src/game/entities/QuestionBlock.ts`
- Test: `tests/unit/game/entities/QuestionBlock.test.ts`

- [ ] **Step 1: Write failing tests**

Test: activates only on head-bump (player rising, velocity.y < 0, head touches block bottom), no activation from side/top/when already activated, bounce animation plays.

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement QuestionBlock.ts**

Extends InteractableBase. `checkCollision(player)` checks player is jumping (velocity.y < 0), player top is near block bottom (within 8px), and block is not yet interacted. On activation: mark interacted, play bounce tween (y -8 then back), hide question mark sprite, emit `bubble:show`.

- [ ] **Step 4: Run tests to verify they pass**

- [ ] **Step 5: Commit**

```bash
git add src/game/entities/QuestionBlock.ts tests/unit/game/entities/QuestionBlock.test.ts
git commit -m "feat: implement QuestionBlock with head-bump collision detection"
```

---

## Task 9: Staircase Entity

**Files:**
- Create: `src/game/entities/Staircase.ts`

- [ ] **Step 1: Implement Staircase.ts**

Two stair groups: left (10 flat steps, 40px height, 60px width) and right (10 steps, step 1 flat, steps 2-10 bumpy). Left stairs have bubble triggers on steps 1, 4, 10. Right bumpy stairs apply upward bounce force + leftward push to send player back to step 1.

Key methods:
- `createStairs(scene: Phaser.Scene)` — creates static groups for both stair sets
- `setupCollisions(player: Player)` — flat stairs: normal collider; bumpy stairs: collider with bounce callback
- Step-specific bubble triggers via overlap zones

- [ ] **Step 2: Verify compilation**

- [ ] **Step 3: Commit**

```bash
git add src/game/entities/Staircase.ts
git commit -m "feat: implement Staircase entity with flat and bumpy stair physics"
```

---

## Task 10: MazePath & NPC Entities

**Files:**
- Create: `src/game/entities/MazePath.ts`, `src/game/entities/NPC.ts`

- [ ] **Step 1: Implement MazePath.ts**

Fixed-path walking system: player enters maze area, follows predetermined waypoints, encounters 4 question props along the way. Each prop is an EventElement with industry-specific bubble data.

- [ ] **Step 2: Implement NPC.ts**

Simple static entities. Wife NPC near house 3 in scene 3 — triggers hold-hands animation when player approaches. White cat — DecoElement with shake animation. Son — static sprite next to wife.

- [ ] **Step 3: Commit**

```bash
git add src/game/entities/MazePath.ts src/game/entities/NPC.ts
git commit -m "feat: implement MazePath and NPC entities"
```

---

## Task 11: Scene Transition System

**Files:**
- Create: `src/game/systems/SceneTransition.ts`
- Test: `tests/integration/SceneTransition.test.ts`

- [ ] **Step 1: Write failing integration tests**

Test: keyboard switch preserves state (interacted elements survive round-trip), HUD switch resets state (all elements back to uninteracted), player X position preserved on keyboard switch, player returns to start on HUD switch. Boundary: can't go above scene 1 or below scene 3.

- [ ] **Step 2: Run tests to verify they fail**

- [ ] **Step 3: Implement SceneTransition.ts**

Controls the full transition sequence:
1. `requestTransition(direction: 'up' | 'down', preserveState: boolean)` — validates boundary
2. Saves current scene state (playerX, interactedElements set) to a state store
3. Plays exit animation (up: arm-raise sprint upward; down: crouch-jump downward) via tweens
4. Calls `scene.start(targetScene, { playerX, preserveState })` or `scene.start(targetScene, {})` for reset
5. Emits `scene:changed` and `bubble:hide` (all) via EventBus
6. During transition, blocks all input (prevents double-switch)
7. Total transition time < 800ms

- [ ] **Step 4: Run tests to verify they pass**

- [ ] **Step 5: Commit**

```bash
git add src/game/systems/SceneTransition.ts tests/integration/
git commit -m "feat: implement scene transition with state preserve/reset logic"
```

---

## Task 12: React HUD — Loading Screen

**Files:**
- Create: `src/ui/App.tsx`, `src/ui/components/LoadingScreen.tsx`, `src/ui/hooks/useGameEvents.ts`, `src/ui/styles/hud.css`, `src/ui/styles/pixel-font.css`

- [ ] **Step 1: Create useGameEvents hook**

```typescript
// src/ui/hooks/useGameEvents.ts
import { useEffect } from 'react';
import { eventBus } from '@/bridge/EventBus';

export function useGameEvent<T>(event: string, handler: (data: T) => void): void {
  useEffect(() => {
    eventBus.on(event, handler);
    return () => { eventBus.off(event, handler); };
  }, [event, handler]);
}
```

- [ ] **Step 2: Create pixel-font.css and hud.css**

Global HUD styles: `pointer-events: none` on container, `image-rendering: pixelated` for pixel elements, pixel font face declarations.

- [ ] **Step 3: Create LoadingScreen.tsx**

Pixel-style loading bar matching Minecraft aesthetic. Listens to `loading:progress` for percent updates. On `loading:complete`, fade out and unmount. Shows progress percentage text.

**Error handling (PRD US-1.1 Must Have):** Listen to `loading:error` event. If received, or if 30s timeout elapses without `loading:complete`, show pixel-style error message ("加载失败") + "重新加载" retry button. Retry button reloads the page (`window.location.reload()`). The LoadingScreen must manage 3 states: `loading`, `complete`, `error`.

- [ ] **Step 4: Create App.tsx**

```typescript
// src/ui/App.tsx
import React, { useState, useCallback } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { HUD } from './components/HUD';
import { BubbleOverlay } from './components/BubbleOverlay';
import { useGameEvent } from './hooks/useGameEvents';
import { eventBus } from '@/bridge/EventBus';
import './styles/hud.css';

export function App() {
  const [loading, setLoading] = useState(true);

  useGameEvent('loading:complete', useCallback(() => {
    setTimeout(() => {
      setLoading(false);
      // Signal Phaser to start the first scene after React loading screen fades out
      eventBus.emit('hud:start-game');
    }, 500); // fade-out delay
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
```

- [ ] **Step 5: Verify dev server renders loading screen**

Run: `npm run dev`
Expected: Loading screen visible on localhost:3000

- [ ] **Step 6: Commit**

```bash
git add src/ui/ src/main.tsx
git commit -m "feat: implement React HUD layer with loading screen and EventBus hooks"
```

---

## Task 13: React HUD — Avatar, SceneNav, Bubbles

**Files:**
- Create: `src/ui/components/HUD.tsx`, `src/ui/components/Avatar.tsx`, `src/ui/components/SceneNav.tsx`, `src/ui/components/BubbleOverlay.tsx`, `src/ui/components/CareerBubble.tsx`, `src/ui/components/HobbyBubble.tsx`, `src/ui/components/ModalOverlay.tsx`, `src/ui/hooks/useBubblePosition.ts`

- [ ] **Step 1: Create Avatar.tsx**

Top-left pixel avatar image. Static display.

- [ ] **Step 2: Create SceneNav.tsx**

Top-right `[1][2][3]` buttons. Listens to `scene:changed` to highlight current scene. On click, emits `hud:switch-scene` via EventBus. `pointer-events: auto` on buttons.

- [ ] **Step 3: Create HUD.tsx**

Container for Avatar + SceneNav. Positioned absolute top.

- [ ] **Step 4: Create useBubblePosition hook**

Converts world coordinates to screen coordinates using `worldToScreen()`. Listens to camera scroll changes (via `player:position` events) to reposition bubbles in real-time.

- [ ] **Step 5: Create BubbleOverlay.tsx**

Container that manages active bubbles. Listens to `bubble:show` and `bubble:hide`. Renders appropriate bubble component (CareerBubble or HobbyBubble) at calculated screen position.

**Auto-dismiss logic (PRD requirement):** Each bubble starts a 5s timer on show. When timer expires OR player moves away (listen to `player:position` events, calculate distance from bubble anchor, dismiss if > 200px), emit `bubble:hide` and fade out. Hobby bubbles with active audio playback should stop audio on dismiss. Click outside bubble also dismisses it.

- [ ] **Step 6: Create CareerBubble.tsx**

Text-based bubble for career milestones. Displays year/product/revenue. Supports `productSizeHint` for font size variation.

- [ ] **Step 7: Create HobbyBubble.tsx**

Image-stack bubble for hobbies. 3 overlapping images (poker fan layout). Hover: bring to front + scale 1.0→1.05→1.0 animation. Click: play audio (switching stops previous). `pointer-events: auto` on images.

- [ ] **Step 8: Create ModalOverlay.tsx (placeholder)**

Placeholder for future "direction thinking" modal. Shows "敬请期待" text. Click outside to close.

- [ ] **Step 9: Commit**

```bash
git add src/ui/
git commit -m "feat: implement HUD components (Avatar, SceneNav, BubbleOverlay, Bubble variants)"
```

---

## Task 14: Placeholder Assets + BootScene

> **NOTE:** Placeholder assets MUST exist before BootScene and scenes can load without 404 errors. Create placeholders first, then implement BootScene.

**Files:**
- Create: Placeholder PNGs in `public/assets/`, `src/game/scenes/BootScene.ts`

- [ ] **Step 0: Generate minimal placeholder assets**

Create 32x32 / 64x64 single-color PNG placeholders for all asset keys referenced in BootScene:
```bash
mkdir -p public/assets/{sprites/{player-default,player-worker,player-student,player-suit,npcs},tilesets,backgrounds,interactables/{house-unbuilt,maze,stairs,question-block,cat},decorations/{clouds,sun,trees},particles,ui,hobbies/{music,games,cooking}}
```
Use a script or image tool to generate minimal spritesheet PNGs (e.g., 128x64 for 4-frame spritesheets). These are development-only; real pixel art replaces them later.

- [ ] **Step 1: Implement BootScene.ts**

```typescript
// src/game/scenes/BootScene.ts
import Phaser from 'phaser';
import { eventBus } from '@/bridge/EventBus';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Pixel progress bar rendered in Phaser canvas
    const progressBox = this.add.graphics();
    const progressBar = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(640, 510, 640, 60);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x4ade80, 1);
      progressBar.fillRect(650, 520, 620 * value, 40);
      eventBus.emit('loading:progress', { percent: Math.round(value * 100), currentAsset: '' });
    });

    this.load.on('complete', () => {
      eventBus.emit('loading:complete');
    });

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.error(`Failed to load: ${file.key}`);
      eventBus.emit('loading:error', { message: `Failed to load: ${file.key}` });
    });

    // Phase 1: Core assets
    this.loadCoreAssets();
    // Phase 2: Scene 1 assets
    this.loadScene1Assets();
  }

  create(): void {
    // Wait for React loading screen to signal readiness
    eventBus.once('hud:start-game', () => {
      this.scene.start('ScenePlain');
    });
    // NOTE: Do NOT auto-start. React LoadingScreen controls the flow
    // and will emit 'hud:start-game' after fade-out animation completes.
  }

  private loadCoreAssets(): void {
    // UI
    this.load.image('avatar', 'assets/ui/avatar.png');
    // Player default spritesheet (placeholder until real assets)
    this.load.spritesheet('player-default', 'assets/sprites/player-default/spritesheet.png', {
      frameWidth: 32, frameHeight: 64,
    });
  }

  private loadScene1Assets(): void {
    // Backgrounds
    this.load.image('sky-plain', 'assets/backgrounds/sky-plain.png');
    // Tilesets
    this.load.image('tiles-plain', 'assets/tilesets/plain-tiles.png');
    // Interactables
    this.load.image('house-unbuilt', 'assets/interactables/house-unbuilt/house.png');
    this.load.image('question-prop', 'assets/interactables/maze/question-prop.png');
    // Decorations
    this.load.image('cloud', 'assets/decorations/clouds/cloud.png');
    this.load.image('sun', 'assets/decorations/sun/sun.png');
    this.load.image('tree', 'assets/decorations/trees/tree.png');
    // Additional player costumes
    this.load.spritesheet('player-worker', 'assets/sprites/player-worker/spritesheet.png', { frameWidth: 32, frameHeight: 64 });
    this.load.spritesheet('player-student', 'assets/sprites/player-student/spritesheet.png', { frameWidth: 32, frameHeight: 64 });
    this.load.spritesheet('player-suit', 'assets/sprites/player-suit/spritesheet.png', { frameWidth: 32, frameHeight: 64 });
  }
}
```

- [ ] **Step 2: Register BootScene in game config**

Update `src/game/config.ts` to import `BootScene` and add to scene array.

- [ ] **Step 3: Verify loading screen shows on dev server**

Run: `npm run dev`
Expected: Phaser canvas shows, loading progress emitted (may be fast with placeholders)

- [ ] **Step 4: Commit**

```bash
git add src/game/scenes/BootScene.ts src/game/config.ts
git commit -m "feat: implement BootScene with resource preloading and progress events"
```

---

## Task 15: Scene 1 — ScenePlain (Career)

**Files:**
- Create: `src/game/scenes/ScenePlain.ts`

- [ ] **Step 1: Implement ScenePlain.ts**

Scene 1 — Career experience. Assembles all systems:
- `init(data)`: restore or reset state based on `preserveState` flag
- `create()`: build sky background (parallax), ground tilemap, place Player, place EventElements (house, 4 maze props, stair trigger), place DecoElements (clouds, sun, trees), create Staircase, setup InputManager, CameraManager, ParallaxSystem, register collision groups
- `update(time, delta)`: call player.update, inputManager.update, parallaxSystem.update, check interactions
- Wire InputManager commands to Player.handleInput and SceneTransition
- Wire click events to interactable resolution (check what was clicked)

- [ ] **Step 2: Register ScenePlain in game config**

- [ ] **Step 3: Verify scene renders on dev server**

Run: `npm run dev`
Expected: Scene 1 renders with placeholder colored rectangles (until real assets), player can move with WASD

- [ ] **Step 4: Commit**

```bash
git add src/game/scenes/ScenePlain.ts src/game/config.ts
git commit -m "feat: implement ScenePlain (Scene 1 - Career) with all interactables and systems"
```

---

## Task 16: Scene 2 — SceneForest (Hobbies)

**Files:**
- Create: `src/game/scenes/SceneForest.ts`

- [ ] **Step 1: Implement SceneForest.ts**

Scene 2 — Hobbies. Similar structure to ScenePlain but:
- 4 QuestionBlock entities (music, games, cooking, personality) at varying heights
- Forest background with oak trees in midground
- Head-bump collision detection for question blocks
- On activation: emits `bubble:show` with hobby-specific BubblePayload
- Player uses DEFAULT costume in this scene

- [ ] **Step 2: Register in game config**

- [ ] **Step 3: Verify scene 2 renders and question blocks respond to jumps**

- [ ] **Step 4: Commit**

```bash
git add src/game/scenes/SceneForest.ts src/game/config.ts
git commit -m "feat: implement SceneForest (Scene 2 - Hobbies) with question blocks"
```

---

## Task 17: Scene 3 — SceneVillage (Family)

**Files:**
- Create: `src/game/scenes/SceneVillage.ts`

- [ ] **Step 1: Implement SceneVillage.ts**

Scene 3 — Family. Village backdrop:
- 4 houses side-by-side (PRD requires 4, each similar style but visually distinct, all with chimneys emitting smoke)
- 3rd house entrance: wife NPC (standing, holding son's hand) + son NPC (small boy) + white cat (lying down)
- Wife NPC: EventElement — proximity triggers hold-hands animation with player
- Son NPC: static DecoElement next to wife
- White cat: DecoElement — click triggers shake
- Player click → question mark bubble → click bubble → modal overlay ("敬请期待")
- Sunset/evening background, clouds on right side tinted by sunset

- [ ] **Step 2: Register in game config**

- [ ] **Step 3: Verify scene 3 renders**

- [ ] **Step 4: Commit**

```bash
git add src/game/scenes/SceneVillage.ts src/game/config.ts
git commit -m "feat: implement SceneVillage (Scene 3 - Family) with NPCs and village"
```

---

## Task 18: Wire All Scenes + Full Scene Transition

**Files:**
- Modify: `src/game/config.ts`, `src/main.tsx`

- [ ] **Step 1: Update game config with all 4 scenes in order**

```typescript
scene: [BootScene, ScenePlain, SceneForest, SceneVillage],
```

- [ ] **Step 2: Verify full flow: loading → scene 1 → W/S to switch scenes → HUD buttons**

Manual test checklist:
- [ ] Loading screen shows and completes
- [ ] Scene 1 renders, player walks with WASD
- [ ] Press S → scene 2 (state preserved)
- [ ] Press W → back to scene 1 (state preserved)
- [ ] Click HUD [3] → scene 3 (state reset)
- [ ] Click HUD [1] → scene 1 (state reset)

- [ ] **Step 3: Commit**

```bash
git add src/game/config.ts src/main.tsx
git commit -m "feat: wire all scenes together with full transition support"
```

---

## Task 19: Verify All Assets Load + Add Missing Placeholders

> Placeholder asset creation was moved to Task 14 Step 0. This task verifies completeness.

- [ ] **Step 1: Run dev server and check console for 404 errors**

Run: `npm run dev`
Check browser console for any missing asset 404s. Create any missing placeholder PNGs.

- [ ] **Step 2: Add village-specific placeholders**

Ensure 4 distinct village house sprites (`village-house-1` through `village-house-4`), NPC sprites (`npc-wife`, `npc-son`), and chimney smoke particle exist.

- [ ] **Step 3: Commit any new placeholders**

```bash
git add public/assets/
git commit -m "chore: add missing placeholder assets for village scene"
```

---

## Task 20: E2E Test Setup + Smoke Tests

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/loading.spec.ts`, `tests/e2e/keyboard-control.spec.ts`, `tests/e2e/visual-regression.spec.ts`, `tests/factories/camera.factory.ts`

- [ ] **Step 1: Create playwright.config.ts**

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://localhost:3000',
    viewport: { width: 1920, height: 1080 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: true,
  },
});
```

- [ ] **Step 2: Write loading E2E test**

```typescript
// tests/e2e/loading.spec.ts
import { test, expect } from '@playwright/test';

test('should show loading screen then enter game', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 10000 });
  // HUD should appear after loading
  await expect(page.locator('#hud-layer')).toBeVisible({ timeout: 10000 });
});
```

- [ ] **Step 3: Write keyboard control E2E test**

Test pressing D key moves character (screenshot comparison).

- [ ] **Step 4: Run E2E tests**

Run: `npx playwright test --project=chromium`
Expected: Tests pass

- [ ] **Step 5: Commit**

```bash
git add playwright.config.ts tests/e2e/
git commit -m "test: add Playwright E2E tests for loading and keyboard control"
```

---

## Task 21: Performance Baseline & Optimization

**Files:**
- Modify: `src/game/scenes/BootScene.ts` (lazy loading for scene 2/3)
- Create: `tests/e2e/performance.spec.ts`

- [ ] **Step 1: Implement lazy asset loading for scenes 2 and 3**

In BootScene `create()`, after starting scene 1, queue background loading of scene 2/3 assets using `this.load.start()`.

- [ ] **Step 2: Write performance E2E test**

Test FPS ≥ 55 during 5s idle, memory < 300MB after 3 full scene switch cycles.

- [ ] **Step 3: Run build and check bundle size**

Run: `npm run build && du -sh dist/`
Expected: JS bundle < 500KB gzipped (Phaser ~1MB uncompressed is expected)

- [ ] **Step 4: Add WebP fallback support in asset loading**

- [ ] **Step 5: Commit**

```bash
git add src/game/scenes/BootScene.ts tests/e2e/performance.spec.ts
git commit -m "perf: add lazy asset loading and performance baseline tests"
```

---

## Task 22: Final Integration & Polish

**Files:**
- Modify: multiple files for bug fixes and polish

- [ ] **Step 1: Run full test suite**

```bash
npm run test:coverage
npx playwright test
```
Expected: All tests pass, coverage meets thresholds

- [ ] **Step 2: Manual full-flow walkthrough**

Complete checklist from test document:
- [ ] Loading → Scene 1 → interact with house → maze → stairs
- [ ] Scene 2 → all 4 question blocks → verify bubbles
- [ ] Scene 3 → walk to family → hold hands → click cat → click player → modal
- [ ] Scene switching (keyboard preserve + HUD reset)
- [ ] Verify 60fps in all scenes

- [ ] **Step 3: Fix any issues found**

- [ ] **Step 4: Run production build**

```bash
npm run build
npm run preview
```
Expected: Production build works correctly on localhost:4173

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: complete Minecraft pixel homepage MVP with all 3 scenes"
```

---

## Summary

| Task | Component | Estimated Effort |
|------|-----------|-----------------|
| 1 | Project Scaffolding | 15 min |
| 2 | Types & Bridge Layer | 20 min |
| 3 | Player/Scene/Game Config | 10 min |
| 4 | Player State Machine | 30 min |
| 5 | Input Manager | 20 min |
| 6 | Camera & Parallax | 15 min |
| 7 | Interactable Entities | 25 min |
| 8 | Question Block | 15 min |
| 9 | Staircase | 20 min |
| 10 | MazePath & NPC | 15 min |
| 11 | Scene Transition | 25 min |
| 12 | React HUD — Loading | 20 min |
| 13 | React HUD — Full | 30 min |
| 14 | BootScene | 15 min |
| 15 | Scene 1 (Plain) | 30 min |
| 16 | Scene 2 (Forest) | 25 min |
| 17 | Scene 3 (Village) | 25 min |
| 18 | Wire All Scenes | 10 min |
| 19 | Placeholder Assets | 15 min |
| 20 | E2E Tests | 20 min |
| 21 | Performance | 15 min |
| 22 | Integration & Polish | 30 min |
| **Total** | | **~7.5 hours** |
