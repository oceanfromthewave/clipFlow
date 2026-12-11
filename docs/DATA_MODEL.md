# 데이터 모델

IndexedDB 데이터베이스 `clipflow` (Dexie), 테이블 `clips`. 정의: `src/db/db.ts`, 타입: `src/types/clip.ts`.

## Clip

| 필드          | 타입                                                          | 설명                                        |
| ------------- | ------------------------------------------------------------- | ------------------------------------------- |
| `id`          | number                                                        | 자동 증가 기본키                            |
| `text`        | string                                                        | 복사한 원문 (최대 100,000자)                |
| `hash`        | string                                                        | `text.trim()`의 SHA-256. 고유 인덱스        |
| `category`    | `'url' \| 'email' \| 'phone' \| 'code' \| 'number' \| 'text'` | 자동 분류 결과 (`src/core/classify.ts`)     |
| `sourceUrl`   | string                                                        | 마지막으로 복사한 페이지 주소               |
| `sourceTitle` | string                                                        | 마지막으로 복사한 페이지 제목               |
| `copyCount`   | number                                                        | 같은 텍스트를 복사한 횟수                   |
| `isFavorite`  | 0 \| 1                                                        | 즐겨찾기                                    |
| `isPinned`    | 0 \| 1                                                        | 고정 (목록 맨 위)                           |
| `createdAt`   | number                                                        | 처음 저장한 시각 (ms)                       |
| `updatedAt`   | number                                                        | 마지막으로 복사·수정한 시각 (ms). 정렬 기준 |

## 인덱스

`++id, &hash, updatedAt`

- `&hash`: 중복 판별. 같은 해시가 있으면 새로 추가하지 않고 `copyCount`, `updatedAt`, 출처를 갱신한다.
- `updatedAt`: 개수 상한을 넘었을 때 오래된 기록부터 지우는 데 쓴다.

## 규칙

- **정렬:** 고정 먼저, 그다음 `updatedAt` 내림차순.
- **개수 상한:** 1,000개 (`MAX_CLIPS`). 넘으면 고정·즐겨찾기가 아닌 가장 오래된 기록부터 삭제한다.
- **수정:** 본문을 바꾸면 `hash`, `category`, `updatedAt`을 다시 계산한다. 다른 기록과 내용이 같아지면 거부한다.
- **스키마 변경:** `db.version(1)`은 고치지 않고 `db.version(2).stores(...).upgrade(...)`를 추가한다.
