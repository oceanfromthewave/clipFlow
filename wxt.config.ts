import { defineConfig } from 'wxt';

// WXT 설정: https://wxt.dev/api/config.html
export default defineConfig({
  // 소스 루트. entrypoints/, components/ 등은 모두 src/ 아래에 둔다.
  // public/(아이콘 등 정적 파일)은 srcDir이 아니라 프로젝트 루트 기준이다.
  srcDir: 'src',

  // manifest.json 값. name/version/description 기본값은 package.json에서 온다.
  manifest: {
    name: 'ClipFlow',
  },
});
