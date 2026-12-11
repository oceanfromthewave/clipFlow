# 아키텍처

## 흐름

```
웹페이지
 ├─ clipboard-hook.content.ts (MAIN world)
 │    navigator.clipboard.writeText를 감싸서, 복사 성공 시 DOM 이벤트 발생
 └─ content.ts (ISOLATED world)
      copy 이벤트 → getSelection() 텍스트
      clipflow:clipboard-write 이벤트 → 버튼으로 복사한 텍스트
      → browser.runtime.sendMessage({ type: 'clip:captured', ... })
                    │
                    ▼
background.ts (서비스 워커)
  시크릿 탭이면 무시 → Zod 검증 → saveCapturedClip()
    민감정보면 저장 안 함 → 해시로 중복 확인 → 분류 → IndexedDB 저장 → 개수 상한 정리
                    │ (같은 확장 프로그램 출처의 IndexedDB)
                    ▼
sidepanel (React)
  useLiveQuery로 DB 변경을 실시간 반영
  검색·필터 상태는 Zustand, 정렬·필터는 core/filter.ts
  즐겨찾기·고정·수정·삭제는 db/clips.ts 함수를 직접 호출
```

## 폴더

| 경로                                        | 역할                                                          |
| ------------------------------------------- | ------------------------------------------------------------- |
| `src/entrypoints/background.ts`             | 메시지 수신·검증, 저장 호출, 툴바 아이콘으로 사이드 패널 열기 |
| `src/entrypoints/content.ts`                | 복사 감지 후 background로 전송                                |
| `src/entrypoints/clipboard-hook.content.ts` | 페이지의 clipboard API 호출 감지 (MAIN world)                 |
| `src/entrypoints/sidepanel/`                | 사이드 패널 화면 (React)                                      |
| `src/core/`                                 | 순수 함수: 분류, 해시, 민감정보 탐지, 정렬·필터               |
| `src/db/`                                   | Dexie(IndexedDB) 정의와 클립 저장·수정·삭제                   |
| `src/components/`                           | UI 컴포넌트                                                   |
| `src/stores/`                               | Zustand UI 상태 (검색·필터)                                   |
| `src/types/`                                | 공통 타입, 메시지 Zod 스키마                                  |
| `tests/e2e/`                                | Playwright E2E 테스트                                         |
| `scripts/`                                  | 아이콘·스토어 이미지 생성                                     |

## 설계 결정

- **DB는 확장 프로그램 출처에만 있다.** content script에서 IndexedDB를 열면 웹페이지 출처의 DB가 되므로, 캡처한 텍스트는 메시지로 background에 보내서 저장한다. 사이드 패널은 background와 같은 출처라 같은 DB를 직접 읽고 쓴다.
- **신뢰 경계에서 검증한다.** background는 메시지를 `unknown`으로 받아 Zod로 검증한다. content script는 MAIN world 이벤트의 `detail`이 문자열인지 확인한다.
- **서비스 워커는 상태를 갖지 않는다.** 리스너는 동기적으로 등록하고, 모든 상태는 IndexedDB에 둔다.
- **로그에 본문을 남기지 않는다.** 검증 실패는 `z.prettifyError`(입력값 미포함)로, 저장 실패는 오류 객체만 기록한다.

## 알려진 한계

- `chrome://` 페이지, Chrome 웹 스토어, 다른 확장 프로그램 페이지에서는 content script가 실행되지 않아 기록되지 않는다.
- iframe 안에서 복사한 텍스트는 기록하지 않는다 (content script는 최상위 프레임에만 주입).
- 다른 프로그램(메모장 등)이나 브라우저 주소창에서 복사한 내용은 기록되지 않는다 (웹페이지 안의 복사만 감지).
- `navigator.clipboard.write()`(이미지 등 텍스트가 아닌 데이터)는 감지하지 않는다.
- 민감정보 탐지는 알려진 형식의 정규식이라 모든 민감정보를 잡지는 못한다.
