import EventEmitter from 'eventemitter3';
import Phaser from 'phaser';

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
    this.scene.input.on('pointerdown', this.onPointerDown.bind(this));
    this.scene.input.on('pointermove', this.onPointerMove.bind(this));
    this.scene.input.on('pointerup', this.onPointerUp.bind(this));
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.rightButtonDown()) {
      this.emit('command', { type: 'jump' } satisfies InputCommand);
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
      this.emit('command', { type: 'drag', deltaX: pointer.x - this.pointerDownPos.x } satisfies InputCommand);
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.isDragging) {
      this.isDragging = false;
      this.pointerDownPos = null;
      return;
    }
    this.pointerDownPos = null;
    // Raw click — scene resolves the target element
    this.emit('click', { worldX: (pointer as Phaser.Input.Pointer).worldX, worldY: (pointer as Phaser.Input.Pointer).worldY });
  }

  update(): void {
    const left = this.keys.left?.isDown || this.keys.a?.isDown;
    const right = this.keys.right?.isDown || this.keys.d?.isDown;
    const jump = Phaser.Input.Keyboard.JustDown(this.keys.space);

    if (jump) {
      this.emit('command', { type: 'jump' } satisfies InputCommand);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.up) || Phaser.Input.Keyboard.JustDown(this.keys.w)) {
      this.emit('command', { type: 'scene-switch', direction: 'up' } satisfies InputCommand);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.down) || Phaser.Input.Keyboard.JustDown(this.keys.s)) {
      this.emit('command', { type: 'scene-switch', direction: 'down' } satisfies InputCommand);
    }

    if (left && !right) {
      this.emit('command', { type: 'move', direction: 'left' } satisfies InputCommand);
    } else if (right && !left) {
      this.emit('command', { type: 'move', direction: 'right' } satisfies InputCommand);
    } else {
      this.emit('command', { type: 'release-move' } satisfies InputCommand);
    }
  }

  destroy(): void {
    this.removeAllListeners();
    this.scene.input.off('pointerdown', this.onPointerDown, this);
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
  }
}
