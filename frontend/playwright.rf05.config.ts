import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: 'rf05.spec.ts',
  use: { browserName: 'chromium', headless: true },
});
