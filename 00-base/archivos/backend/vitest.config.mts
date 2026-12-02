import dotenv from 'dotenv';
import { defineConfig } from 'vitest/config';

dotenv.config({ path: '.env.test', quiet: true });

// Pruebas unitarias y de integración (no necesitan base de datos)
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
    coverage: {
      clean: false,
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts', 'src/scripts/**'],
      reporter: ['text', 'html', 'json'],
      reportsDirectory: './coverage',
      reportOnFailure: true,
    },
  },
});
