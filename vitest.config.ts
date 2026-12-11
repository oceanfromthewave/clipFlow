import { defineConfig } from 'vitest/config';
import { WxtVitest } from 'wxt/testing/vitest-plugin';

// WxtVitest: wxt.config.ts 설정, 자동 import, 가짜 browser API(fake-browser)를 테스트에 적용한다.
export default defineConfig({
  plugins: [WxtVitest()],
});
