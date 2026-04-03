import type { SceneId } from '@/types/game';
import { InteractableType } from '@/types/game';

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
    worldWidth: 2400,
    groundY: 864,
    playerStartX: 100,
    parallaxRates: [0.1, 0.5, 1.0],
    elements: [
      // Signpost 1
      { id: 'signpost-1', type: InteractableType.EVENT, x: 280, y: 864, spriteKey: 'signpost',
        interactionData: { costumeRight: 'worker', costumeLeft: 'default' } },
      // Construction site
      { id: 'house-build', type: InteractableType.EVENT, x: 550, y: 864, spriteKey: 'house-unbuilt',
        interactionData: { bubbleText: '国央企    房地产' } },
      // Signpost 2
      { id: 'signpost-2', type: InteractableType.EVENT, x: 850, y: 864, spriteKey: 'signpost',
        interactionData: { costumeRight: 'student', costumeLeft: 'worker' } },
      // Question blocks 2×2
      { id: 'qblock-tl', type: InteractableType.EVENT, x: 1072, y: 456, spriteKey: 'question-prop',
        interactionData: { quadrant: 'top-left' } },
      { id: 'qblock-tr', type: InteractableType.EVENT, x: 1168, y: 456, spriteKey: 'question-prop',
        interactionData: { quadrant: 'top-right' } },
      { id: 'qblock-bl', type: InteractableType.EVENT, x: 1072, y: 552, spriteKey: 'question-prop',
        interactionData: { quadrant: 'bottom-left' } },
      { id: 'qblock-br', type: InteractableType.EVENT, x: 1168, y: 552, spriteKey: 'question-prop',
        interactionData: { quadrant: 'bottom-right' } },
      // Signpost 3
      { id: 'signpost-3', type: InteractableType.EVENT, x: 1350, y: 864, spriteKey: 'signpost',
        interactionData: { costumeRight: 'suit', costumeLeft: 'student' } },
      // Staircase placed programmatically
      // Signpost 4
      { id: 'signpost-4', type: InteractableType.EVENT, x: 2050, y: 864, spriteKey: 'signpost',
        interactionData: { bubbleText: '新故事\n大数据' } },
      // Decorations
      { id: 'cloud-1', type: InteractableType.DECORATION, x: 200, y: 120, spriteKey: 'cloud' },
      { id: 'cloud-2', type: InteractableType.DECORATION, x: 900, y: 160, spriteKey: 'cloud' },
      { id: 'cloud-3', type: InteractableType.DECORATION, x: 1800, y: 100, spriteKey: 'cloud' },
    ],
  },
  village: {
    worldWidth: 2000,
    groundY: 864,
    playerStartX: 100,
    parallaxRates: [0.1, 0.5, 1.0],
    elements: [
      // 3 houses (mirrored to left side), 2x scale (~240px wide each)
      { id: 'house-v4', type: InteractableType.DECORATION, x: 320, y: 864, spriteKey: 'village-house-4' },
      { id: 'house-v3', type: InteractableType.DECORATION, x: 560, y: 864, spriteKey: 'village-house-3' },
      { id: 'house-v1', type: InteractableType.DECORATION, x: 800, y: 864, spriteKey: 'village-house-1' },
      // NPCs at house-v3 door (center = 560)
      { id: 'son-npc', type: InteractableType.DECORATION, x: 540, y: 864, spriteKey: 'npc-son',
        interactionData: {} },
      { id: 'wife-npc', type: InteractableType.EVENT, x: 600, y: 864, spriteKey: 'npc-wife',
        interactionData: { action: 'hold-hands' } },
      { id: 'cat', type: InteractableType.DECORATION, x: 660, y: 864, spriteKey: 'white-cat' },
      // 3 chests (mirrored to right side), 250px apart
      { id: 'qblock-personality', type: InteractableType.EVENT, x: 1100, y: 864, spriteKey: 'question-block',
        interactionData: { hobby: 'personality' } },
      { id: 'qblock-games', type: InteractableType.EVENT, x: 1350, y: 864, spriteKey: 'question-block',
        interactionData: { hobby: 'games' } },
      { id: 'qblock-music', type: InteractableType.EVENT, x: 1600, y: 864, spriteKey: 'question-block',
        interactionData: { hobby: 'music' } },
    ],
  },
};
