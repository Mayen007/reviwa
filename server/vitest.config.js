import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./test/setupTests.js'],
    fileParallelism: false,
    hookTimeout: 300000,
    testTimeout: 30000,
    coverage: {
      provider: 'c8'
    }
  }
});
