// src/game/systems/CameraManager.ts
import type { Player } from '@/game/entities/Player';

export class CameraManager {
  private camera!: Phaser.Cameras.Scene2D.Camera;
  private scene!: Phaser.Scene;
  private player!: Player;
  private isDragging: boolean = false;
  private dragStartX: number = 0;
  private cameraStartX: number = 0;

  private readonly _onDragStart: (pointer: Phaser.Input.Pointer) => void;
  private readonly _onDragMove: (pointer: Phaser.Input.Pointer) => void;
  private readonly _onDragEnd: () => void;

  constructor() {
    this._onDragStart = this.onDragStart.bind(this);
    this._onDragMove = this.onDragMove.bind(this);
    this._onDragEnd = this.onDragEnd.bind(this);
  }

  setup(scene: Phaser.Scene, player: Player, worldWidth: number, worldHeight: number): void {
    // Guard against double setup — clean up previous listeners first
    if (this.scene) {
      this.destroy();
    }
    this.scene = scene;
    this.player = player;
    this.camera = scene.cameras.main;

    this.camera.setBounds(0, 0, worldWidth, worldHeight);

    if (player.sprite) {
      this.camera.startFollow(player.sprite as unknown as Phaser.GameObjects.GameObject, false, 0.1, 0);
    }

    scene.input.on('pointerdown', this._onDragStart);
    scene.input.on('pointermove', this._onDragMove);
    scene.input.on('pointerup', this._onDragEnd);
  }

  resumeFollow(): void {
    if (this.player.sprite) {
      this.camera.startFollow(this.player.sprite as unknown as Phaser.GameObjects.GameObject, false, 0.1, 0);
    }
  }

  private onDragStart(pointer: Phaser.Input.Pointer): void {
    if (pointer.leftButtonDown()) {
      this.isDragging = true;
      this.dragStartX = pointer.x;
      this.cameraStartX = this.camera.scrollX;
      this.camera.stopFollow();
    }
  }

  private onDragMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging) return;
    if (!pointer.leftButtonDown()) {
      // Missed pointerup — self-heal
      this.onDragEnd();
      return;
    }
    const deltaX = this.dragStartX - pointer.x;
    this.camera.setScroll(this.cameraStartX + deltaX, 0);
  }

  private onDragEnd(): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.resumeFollow();
  }

  get scrollX(): number {
    return this.camera?.scrollX ?? 0;
  }

  destroy(): void {
    if (this.scene) {
      this.scene.input.off('pointerdown', this._onDragStart);
      this.scene.input.off('pointermove', this._onDragMove);
      this.scene.input.off('pointerup', this._onDragEnd);
    }
  }
}
