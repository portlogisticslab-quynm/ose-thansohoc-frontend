import { defineConfig } from '@playwright/test'

// CHROMIUM_PATH: dùng Chromium có sẵn thay vì bản Playwright tự tải.
export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: process.env.E2E_URL ?? 'http://127.0.0.1:4173',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: process.env.E2E_URL
    ? undefined
    : [
        {
          command: `${process.env.PYTHON ?? 'python'} -m uvicorn tina.api:create_app --factory --port 8000`,
          cwd: '../ose-thansohoc-backend',
          url: 'http://127.0.0.1:8000/health',
          env: { CONTENT_ALLOW_DRAFT: 'true', RATE_LIMIT_PER_MINUTE: '1000' },
        },
        { command: 'npm run preview -- --host 127.0.0.1', url: 'http://127.0.0.1:4173' },
      ],
})
