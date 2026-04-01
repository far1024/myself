import { PLAYER_CONFIG } from '@/game/data/PlayerConfig';
import { eventBus } from '@/bridge/EventBus';
import { PlayerState, PlayerCostume } from '@/types/game';
import type { SpriteRef } from '@/types/game';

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
  public sprite: SpriteRef | null = null;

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
  get facingRight(): boolean { return this._facingRight; }

  setState(newState: PlayerState): boolean {
    const allowed = STATE_TRANSITIONS[this._state];
    if (!allowed.includes(newState)) {
      return false;
    }
    this._state = newState;
    this._autoMoveFrameCount = 0;
    return true;
  }

  forceState(state: PlayerState): void {
    this._state = state;
  }

  setCostume(costume: PlayerCostume): void {
    this._costume = costume;
    eventBus.emit('player:costume-changed', { costume: costume as string });
  }

  setPosition(x: number, y: number): void {
    this._x = x;
    this._y = y;
  }

  setOnGround(grounded: boolean): void {
    this._onGround = grounded;
  }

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
          this._velocityX = prevVelocityX;
          this._onGround = false;
        }
        break;
    }
  }

  moveToTarget(targetX: number): void {
    if (this._state === PlayerState.SPRINT || this._state === PlayerState.RUN ||
        this._state === PlayerState.BRAKE || this._state === PlayerState.INTERACT) {
      return;
    }
    this._targetX = targetX;
    this.setState(PlayerState.SPRINT);
    this._facingRight = targetX > this._x;
    this._velocityX = this._facingRight ? PLAYER_CONFIG.sprintSpeed : -PLAYER_CONFIG.sprintSpeed;
  }

  update(delta: number): void {
    const dt = delta / 1000;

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

    this._x += this._velocityX * dt;
    this._y += this._velocityY * dt;
  }

  onInteractionComplete(): void {
    if (this._state === PlayerState.INTERACT) {
      this.setState(PlayerState.IDLE);
      this._targetX = null;
    }
  }

  onSceneEnter(sceneId: string, preserveState: boolean): void {
    if (!preserveState || sceneId !== 'plain') {
      this._costume = PlayerCostume.DEFAULT;
    }
  }
}
