import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

// WXT 설정: https://wxt.dev/api/config.html
export default defineConfig({
  // 소스 루트. entrypoints/, components/ 등은 모두 src/ 아래에 둔다.
  // public/(아이콘 등 정적 파일)은 srcDir이 아니라 프로젝트 루트 기준이다.
  srcDir: 'src',

  // WXT 모듈: React(JSX) 변환 설정을 Vite에 추가한다.
  modules: ['@wxt-dev/module-react'],

  vite: () => ({
    plugins: [tailwindcss()],
  }),

  // manifest.json 값. name/version/description 기본값은 package.json에서 온다.
  manifest: {
    // 이름·설명은 public/_locales/<언어>/messages.json에서 가져온다. (스토어에서 언어별 설명을 추가하려면 필요)
    default_locale: 'en',
    name: '__MSG_extName__',
    description: '__MSG_extDescription__',
    // sidePanel.setPanelBehavior가 Chrome 116부터 지원된다. (MAIN world content script는 111부터)
    minimum_chrome_version: '116',
    // 툴바 아이콘. 클릭하면 사이드 패널이 열린다(background.ts의 setPanelBehavior)
    action: {
      default_title: '__MSG_actionTitle__',
    },
  },
});
