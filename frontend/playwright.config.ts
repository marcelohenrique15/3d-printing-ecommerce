import { defineConfig, devices } from '@playwright/test'
import { E2E_API_URL, E2E_PORT } from './e2e/support/constants'

/** Testes e2e (Playwright). A API é sempre simulada pelo fixture `api` em e2e/support/fixtures.ts. */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  forbidOnly: true,
  retries: 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${E2E_PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite --port ${E2E_PORT} --strictPort`,
    url: `http://localhost:${E2E_PORT}`,
    reuseExistingServer: false,
    // Tem prioridade sobre o .env local: o app aponta para a API simulada.
    env: { VITE_API_URL: E2E_API_URL },
  },
})
