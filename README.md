# ClipFlow

웹에서 복사한 텍스트를 자동으로 기록·분류하고 다시 쓸 수 있게 해 주는 Chrome 확장 프로그램 (Manifest V3).

**[Chrome 웹 스토어에서 설치하기](https://chromewebstore.google.com/detail/clipflow/mhbjikcammomfipbemajlpfjokjeickc)**

![스크린샷](store/screenshot-1.png)

![시연](store/demo.gif)

## 기능

- 웹페이지에서 복사한 텍스트 자동 기록 (드래그 후 Ctrl+C, 우클릭 복사, 사이트의 "복사" 버튼)
- 링크·이메일·전화번호·숫자·코드·텍스트 자동 분류
- 같은 텍스트는 한 번만 저장하고 복사 횟수로 표시, 최근 복사 순 정렬
- 검색, 카테고리 필터, 즐겨찾기만 보기
- 원클릭 다시 복사, 즐겨찾기, 고정, 수정, 삭제, 전체 삭제
- 비밀번호·API 키·토큰·카드 번호 등 민감정보로 보이는 텍스트는 저장하지 않음
- 시크릿 창에서 복사한 내용은 저장하지 않음
- 모든 데이터는 내 컴퓨터(IndexedDB)에만 저장되고 외부로 전송되지 않음

툴바의 ClipFlow 아이콘을 누르면 사이드 패널이 열립니다.

## 요구 사항

- Node.js 24 LTS
- pnpm 12
- Chrome 116 이상

## 시작하기

```bash
pnpm install
pnpm dev
```

`pnpm dev` 실행 후 Chrome에서 로드:

1. `chrome://extensions` 접속 → 오른쪽 위 **개발자 모드** 켜기
2. **압축해제된 확장 프로그램 로드** → `.output/chrome-mv3-dev` 폴더 선택

## 스크립트

| 명령             | 설명                                                   |
| ---------------- | ------------------------------------------------------ |
| `pnpm dev`       | 개발 모드 (파일 저장 시 자동 재빌드)                   |
| `pnpm build`     | 배포용 빌드 → `.output/chrome-mv3`                     |
| `pnpm zip`       | Chrome Web Store 업로드용 zip → `.output/*.zip`        |
| `pnpm typecheck` | TypeScript 타입 검사                                   |
| `pnpm lint`      | ESLint 검사                                            |
| `pnpm format`    | Prettier 포맷 적용                                     |
| `pnpm test`      | Vitest 단위 테스트                                     |
| `pnpm test:e2e`  | 빌드 후 Playwright E2E 테스트 (실제 Chromium에서 실행) |
| `pnpm check`     | 타입 검사 + 린트 + 포맷 확인 + 단위 테스트 한 번에     |
| `pnpm assets`    | 아이콘(`public/icon`)과 스토어 이미지(`store/`) 생성   |

E2E 테스트를 처음 실행하기 전에 브라우저를 설치합니다: `pnpm exec playwright install chromium`

## 문서

- [아키텍처](docs/ARCHITECTURE.md)
- [데이터 모델](docs/DATA_MODEL.md)
- [권한 설명](docs/PERMISSIONS.md)
- [개인정보 처리방침](PRIVACY.md)
- [스토어 등록 정보](docs/STORE_LISTING.md)
- [변경 기록](CHANGELOG.md)
