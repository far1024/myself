/** Asset key constants for type-safe resource loading */
export const ASSET_KEYS = {
  PLAYER_DEFAULT: 'player-default',
  PLAYER_WORKER: 'player-worker',
  PLAYER_STUDENT: 'player-student',
  PLAYER_SUIT: 'player-suit',
  QUESTION_BLOCK: 'question-block',
  HOUSE_UNBUILT: 'house-unbuilt',
} as const;

export type AssetKey = typeof ASSET_KEYS[keyof typeof ASSET_KEYS];
