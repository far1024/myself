/** Scene identifier */
export type SceneId = 'plain' | 'forest' | 'village';

/** Player action state */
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

/** Player costume (visual appearance) */
export enum PlayerCostume {
  DEFAULT = 'default',
  WORKER = 'worker',
  STUDENT = 'student',
  SUIT = 'suit',
}

/** Interactable element type */
export enum InteractableType {
  EVENT = 'event',
  DECORATION = 'decoration',
}

/** Single scene runtime state */
export interface SceneState {
  sceneId: SceneId;
  playerX: number;
  interactedElements: Set<string>;
  activeBubbleId: string | null;
  initialized: boolean;
}

/** Global game state */
export interface GameState {
  currentScene: SceneId;
  scenes: Record<SceneId, SceneState>;
  playerCostume: PlayerCostume;
  loaded: boolean;
}

/** Minimal sprite interface for Phaser decoupling */
export interface SpriteRef {
  play(key: string, ignoreIfPlaying?: boolean): void;
  setFlipX(value: boolean): void;
  setTexture(key: string, frame?: string | number): void;
  x: number;
  y: number;
}
