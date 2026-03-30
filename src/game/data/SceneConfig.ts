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
      // 4 houses
      { id: 'house-v1', type: InteractableType.DECORATION, x: 400, y: 650, spriteKey: 'village-house-1' },
      { id: 'house-v2', type: InteractableType.DECORATION, x: 800, y: 650, spriteKey: 'village-house-2' },
      { id: 'house-v3', type: InteractableType.DECORATION, x: 1200, y: 650, spriteKey: 'village-house-3' },
      { id: 'house-v4', type: InteractableType.DECORATION, x: 1600, y: 650, spriteKey: 'village-house-4' },
      // NPCs at 3rd house entrance
      { id: 'wife-npc', type: InteractableType.EVENT, x: 1300, y: 800, spriteKey: 'npc-wife', interactionData: { action: 'hold-hands' } },
      { id: 'son-npc', type: InteractableType.DECORATION, x: 1330, y: 815, spriteKey: 'npc-son', interactionData: {} },
      { id: 'cat', type: InteractableType.DECORATION, x: 1250, y: 840, spriteKey: 'white-cat' },
    ],
  },
};
