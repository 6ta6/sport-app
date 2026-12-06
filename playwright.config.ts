import { defineConfig, devices } from '@playwright/test';

const port = '4173';
const baseURL = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    ...devices['iPhone 13'],
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL,
    baseURL,
  },
  webServer: {
    command: 'node scripts/serve-export.mjs',
    env: { PORT: port },
    url: baseURL,
  },
});
