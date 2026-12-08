import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PORT ?? 3200)

/**
 * End-to-end smoke tests against a production build (`npm run build` first).
 * Locally you can reuse an installed browser instead of downloading one:
 *   PW_CHANNEL=msedge npm run test:e2e      (or PW_CHANNEL=chrome)
 */
export default defineConfig({
  testDir: './e2e',
  // `.e2e.ts` keeps these files out of Vitest's default `*.test|spec.*` glob.
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  // Pages run animations and a 0.9s preloader; give slow/shared machines headroom.
  timeout: 60_000,
  workers: process.env.CI ? 2 : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL || undefined },
    },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
