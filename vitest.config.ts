import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(viteConfig, defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: [
        'src/types/**',
        'src/vite-env.d.ts',
        // No logic to unit test — pure Phaser config object
        'src/game/config.ts',
        // No logic to unit test — pure type/constant definitions
        'src/bridge/events.ts',
        // Phaser scenes require full game engine — covered by E2E tests
        'src/game/scenes/**',
        'src/game/systems/CameraManager.ts',
        'src/game/systems/ParallaxSystem.ts',
        // React UI components require browser render — covered by E2E tests
        'src/ui/**',
        'src/main.tsx',
      ],
      thresholds: {
        lines: 80,
        branches: 70,
        functions: 80,
      },
    },
  },
}));
