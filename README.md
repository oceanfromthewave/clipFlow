# ClipFlow

웹에서 복사한 텍스트를 자동으로 기록·분류하고 다시 쓸 수 있게 해 주는 Chrome 확장 프로그램 (Manifest V3).

## 요구 사항

- Node.js 24 LTS
- pnpm 12

## 시작하기

```bash
pnpm install
pnpm dev
```

`pnpm dev` 실행 후 Chrome에서 로드:

1. `chrome://extensions` 접속 → 오른쪽 위 **개발자 모드** 켜기
2. **압축해제된 확장 프로그램 로드** → `.output/chrome-mv3-dev` 폴더 선택

## 스크립트

| 명령             | 설명                                          |
| ---------------- | --------------------------------------------- |
| `pnpm dev`       | 개발 모드 (파일 저장 시 자동 재빌드)          |
| `pnpm build`     | 배포용 빌드 → `.output/chrome-mv3`            |
| `pnpm zip`       | Chrome Web Store 업로드용 zip                 |
| `pnpm typecheck` | TypeScript 타입 검사                          |
| `pnpm lint`      | ESLint 검사                                   |
| `pnpm format`    | Prettier 포맷 적용                            |
| `pnpm test`      | Vitest 단위 테스트                            |
| `pnpm check`     | 타입 검사 + 린트 + 포맷 확인 + 테스트 한 번에 |
