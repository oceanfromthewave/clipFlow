import { defineConfig } from '@playwright/test';

// E2E 테스트: 빌드된 확장 프로그램(.output/chrome-mv3)을 Chromium에 올려 실제 동작을 확인한다.
// 실행 전 `pnpm build`가 필요하다. (`pnpm test:e2e`가 함께 실행한다.)
export default defineConfig({
  testDir: 'tests/e2e',
  // 확장 프로그램마다 브라우저를 새로 띄우므로 순서대로 실행한다.
  workers: 1,
  reporter: 'list',
});
