import { InteractableType } from '@/types/game';

export interface InteractableConfig {
  id: string;
  type: InteractableType;
  x: number;
  y: number;
  spriteKey: string;
  interactionData?: Record<string, unknown>;
}

export abstract class InteractableBase {
  readonly id: string;
  readonly type: InteractableType;
  readonly position: { x: number; y: number };
  readonly spriteKey: string;
  readonly interactionData: Record<string, unknown>;
  interacted: boolean = false;

  constructor(config: InteractableConfig) {
    this.id = config.id;
    this.type = config.type;
    this.position = { x: config.x, y: config.y };
    this.spriteKey = config.spriteKey;
    this.interactionData = config.interactionData ?? {};
  }

  abstract onInteract(): void;

  restoreState(interacted: boolean): void {
    this.interacted = interacted;
  }
}
