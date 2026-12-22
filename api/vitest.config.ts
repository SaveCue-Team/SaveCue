import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@api': path.resolve(__dirname, 'src'),
      supertest: path.resolve(__dirname, 'node_modules/supertest'),
      undici: path.resolve(__dirname, 'node_modules/undici'),
    },
  },
  test: {
    root: path.resolve(__dirname, '..'),
    include: ['tests/api/**/*.test.ts'],
    environment: 'node',
    clearMocks: true,
    restoreMocks: true,
  },
});
