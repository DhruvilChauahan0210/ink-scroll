import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.ts'],
    // The pipeline test reads all 2,199 Lucide modules once per file.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
