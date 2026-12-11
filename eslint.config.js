// @ts-check
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // 빌드 결과물·WXT 자동 생성 파일·테스트 리포트는 검사하지 않는다.
  { ignores: ['.output/', '.wxt/', 'test-results/', 'playwright-report/'] },
  {
    files: ['**/*.{js,ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },
  // React Hooks 규칙(훅 호출 순서, useEffect 의존성 등)
  {
    files: ['src/**/*.tsx'],
    extends: [reactHooks.configs.flat.recommended],
  },
);
