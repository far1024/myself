// tests/unit/game/systems/InputManager.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InputManager } from '@/game/systems/InputManager';

// Build a mock Phaser scene with controllable input
function createMockScene() {
  const keys: Record<string, { isDown: boolean }> = {
    LEFT: { isDown: false }, RIGHT: { isDown: false },
    UP: { isDown: false }, DOWN: { isDown: false },
    A: { isDown: false }, D: { isDown: false },
    W: { isDown: false }, S: { isDown: false },
    SPACE: { isDown: false },
  };

  const pointerListeners: Record<string, (p: unknown) => void> = {};

  return {
    input: {
      keyboard: {
        addKey: (name: string) => keys[name] ?? { isDown: false },
      },
      on: (event: string, handler: (p: unknown) => void) => {
        pointerListeners[event] = handler;
      },
      off: vi.fn(),
    },
    keys,
    firePointer: (event: string, pointer: unknown) => {
      pointerListeners[event]?.(pointer);
    },
  };
}

// Helper: mock JustDown to check if key was just pressed
// Since we're in unit tests, override Phaser.Input.Keyboard.JustDown globally
const justDownKeys = new Set<string>();

vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    Input: {
      Keyboard: {
        JustDown: (key: { isDown: boolean; _name?: string }) => {
          return (key as { _justDown?: boolean })._justDown === true;
        },
      },
    },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));

describe('InputManager', () => {
  let scene: ReturnType<typeof createMockScene>;
  let manager: InputManager;
  let commands: unknown[];

  beforeEach(() => {
    scene = createMockScene();
    manager = new InputManager(scene as unknown as Phaser.Scene);
    commands = [];
    manager.on('command', (cmd: unknown) => commands.push(cmd));
  });

  describe('keyboard: movement', () => {
    it('emits move-right when D is held', () => {
      scene.keys['D'].isDown = true;
      manager.update();
      expect(commands).toContainEqual({ type: 'move', direction: 'right' });
    });

    it('emits move-right when RIGHT arrow is held', () => {
      scene.keys['RIGHT'].isDown = true;
      manager.update();
      expect(commands).toContainEqual({ type: 'move', direction: 'right' });
    });

    it('emits move-left when A is held', () => {
      scene.keys['A'].isDown = true;
      manager.update();
      expect(commands).toContainEqual({ type: 'move', direction: 'left' });
    });

    it('emits move-left when LEFT arrow is held', () => {
      scene.keys['LEFT'].isDown = true;
      manager.update();
      expect(commands).toContainEqual({ type: 'move', direction: 'left' });
    });

    it('emits release-move when no direction keys held after moving', () => {
      // First move right
      scene.keys['D'].isDown = true;
      manager.update();
      // Then release
      scene.keys['D'].isDown = false;
      const commandsBefore = [...commands];
      manager.update();
      const newCommands = commands.slice(commandsBefore.length);
      expect(newCommands).toContainEqual({ type: 'release-move' });
    });

    it('does NOT emit release-move if never moved', () => {
      manager.update(); // no keys held, no prior movement
      const releaseCmds = commands.filter((c: unknown) => (c as { type: string }).type === 'release-move');
      expect(releaseCmds).toHaveLength(0);
    });

    it('emits release-move when both left and right held simultaneously', () => {
      scene.keys['D'].isDown = true;
      manager.update(); // moving right
      scene.keys['A'].isDown = true; // now both held
      const cmdsBefore = [...commands];
      manager.update();
      const newCmds = commands.slice(cmdsBefore.length);
      expect(newCmds).toContainEqual({ type: 'release-move' });
    });
  });

  describe('keyboard: jump via space', () => {
    it('emits jump when SPACE just pressed', () => {
      (scene.keys['SPACE'] as { _justDown?: boolean })._justDown = true;
      manager.update();
      expect(commands).toContainEqual({ type: 'jump' });
    });
  });

  describe('keyboard: scene switch', () => {
    it('emits scene-switch up when W just pressed', () => {
      (scene.keys['W'] as { _justDown?: boolean })._justDown = true;
      manager.update();
      expect(commands).toContainEqual({ type: 'scene-switch', direction: 'up' });
    });

    it('emits scene-switch down when S just pressed', () => {
      (scene.keys['S'] as { _justDown?: boolean })._justDown = true;
      manager.update();
      expect(commands).toContainEqual({ type: 'scene-switch', direction: 'down' });
    });
  });

  describe('mouse: right click', () => {
    it('emits jump on right button down', () => {
      scene.firePointer('pointerdown', {
        rightButtonDown: () => true,
        leftButtonDown: () => false,
        x: 100, y: 100,
      });
      expect(commands).toContainEqual({ type: 'jump' });
    });
  });

  describe('mouse: drag detection', () => {
    it('emits drag when movement exceeds 5px threshold', () => {
      scene.firePointer('pointerdown', {
        rightButtonDown: () => false,
        leftButtonDown: () => true,
        x: 100, y: 100,
      });
      scene.firePointer('pointermove', {
        leftButtonDown: () => true,
        x: 106, y: 100, // 6px > 5px threshold
      });
      expect(commands).toContainEqual({ type: 'drag', deltaX: 6 });
    });

    it('does NOT emit drag when movement is within 5px threshold', () => {
      scene.firePointer('pointerdown', {
        rightButtonDown: () => false,
        leftButtonDown: () => true,
        x: 100, y: 100,
      });
      scene.firePointer('pointermove', {
        leftButtonDown: () => true,
        x: 104, y: 100, // 4px <= 5px threshold
      });
      const dragCommands = commands.filter((c: unknown) => (c as { type: string }).type === 'drag');
      expect(dragCommands).toHaveLength(0);
    });
  });

  describe('cleanup', () => {
    it('removes all listeners on destroy', () => {
      manager.destroy();
      const commandsAfter: unknown[] = [];
      manager.on('command', (cmd: unknown) => commandsAfter.push(cmd));
      scene.keys['D'].isDown = true;
      manager.update();
      // Should still emit (we re-added listener), but scene.input.off should have been called
      expect(scene.input.off).toHaveBeenCalled();
    });
  });
});
