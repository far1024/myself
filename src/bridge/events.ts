import type { SceneId } from '@/types/game';

export type BubblePayload =
  | { type: 'career-realestate'; text: string }
  | { type: 'career-maze'; text: string }
  | { type: 'career-stair'; text: string }
  | { type: 'career-signpost'; text: string }
  | { type: 'hobby-music' | 'hobby-games' | 'hobby-cooking' | 'hobby-personality' }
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
    persistent?: boolean;
    fixedScreenX?: number;
    fixedScreenY?: number;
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
