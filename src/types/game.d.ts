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
