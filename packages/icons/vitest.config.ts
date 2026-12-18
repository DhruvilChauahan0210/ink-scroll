import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.ts'],
    // The pipeline test reads all 2,199 Lucide modules once per file.
    testTimeout: 60_000,
    hookTimeout: 60_000,
    // The built entries (test/angular.test.ts imports dist/angular): Node loads them as they ship.
    server: { deps: { external: [/\/packages\/icons\/dist\//] } },
  },
});
