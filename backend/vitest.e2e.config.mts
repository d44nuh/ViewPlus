import dotenv from 'dotenv';
import { defineConfig } from 'vitest/config';

dotenv.config({ path: '.env.test', quiet: true });

// Configuración para las pruebas E2E (BD real). Funciona igual en Windows y Linux.
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/e2e/**/*.test.ts'],
    env: { E2E: '1' },
    fileParallelism: false,
    passWithNoTests: true, // antes de la prueba E2E de integración
    testTimeout: 30_000,
  },
});
