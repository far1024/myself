/// <reference types="vitest/globals" />
import '@testing-library/jest-dom';

// Mock Phaser for unit tests
vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {},
    GameObjects: { Sprite: class {}, TileSprite: class {}, Graphics: class {} },
    Physics: { Arcade: { Sprite: class {} } },
    Scale: { FIT: 'FIT', CENTER_BOTH: 'CENTER_BOTH' },
    WEBGL: 'WEBGL',
  },
}));
