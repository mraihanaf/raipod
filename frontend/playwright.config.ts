import { defineConfig } from '@playwright/test'

// `make e2e` starts infra + API + Vite; this config only starts the frontend dev server.
// The API must be reachable at E2E_API_URL (default http://localhost:8080).
const apiUrl = process.env.E2E_API_URL ?? 'http://localhost:8080'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:3000', trace: 'on-first-retry' },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    env: { VITE_API_BASE_URL: apiUrl },
  },
})
