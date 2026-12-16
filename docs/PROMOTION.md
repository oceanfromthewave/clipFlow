# 홍보 초안

스토어 링크: https://chromewebstore.google.com/detail/clipflow/mhbjikcammomfipbemajlpfjokjeickc
저장소: https://github.com/oceanfromthewave/clipFlow

규칙: 광고처럼 쓰지 않는다. 가짜·지인 대량 리뷰는 정책 위반이라 쓰지 않는다. 한 커뮤니티에 같은 글을 반복해서 올리지 않는다.

## 1. 스토어 영어 설명

대시보드의 "언어 추가"에서 English를 추가하고 붙여 넣는다.

- **이름:** ClipFlow
- **요약:** Clipboard history for the web: automatically saves what you copy, sorts it, and lets you find and reuse it. Local only.

```
ClipFlow automatically records text you copy on the web, so you can find and reuse it from a side panel.

Features
• Auto capture: detects Ctrl+C after selecting text, right-click copy, and "Copy" buttons on websites.
• Auto categories: links, emails, phone numbers, numbers, code, and plain text, each with an icon.
• Duplicate handling: the same text is stored once, with a copy count.
• Search and filters: search by content, page title, or URL; filter by category or favorites.
• One-click re-copy, favorites, pin, edit, delete.

Privacy
• Everything is stored on your computer only. Nothing is sent to any server.
• Text that looks like a password, API key, token, or card number is not saved.
• Text copied in Incognito windows is not saved.
• You can delete single entries or everything at any time.

Click the ClipFlow icon in the toolbar to open the side panel.
```

## 2. 한국어 개발기 글 (GeekNews Show GN, velog 등)

제목: Show GN: 복사한 텍스트를 로컬에만 저장하는 클립보드 기록 크롬 확장 ClipFlow

```
웹에서 복사했다가 덮어써서 잃어버리는 일이 잦아서 만든 크롬 확장입니다.

- 드래그 후 Ctrl+C, 우클릭 복사, 사이트의 "복사" 버튼까지 감지해서 기록합니다.
- 링크·이메일·전화번호·숫자·코드·텍스트로 자동 분류하고, 같은 텍스트는 한 번만 저장합니다.
- 사이드 패널에서 검색하고 원클릭으로 다시 복사합니다.

신경 쓴 부분은 개인정보입니다.
- 기록은 IndexedDB에만 저장되고 외부로 전송하지 않습니다.
- 비밀번호·API 키·토큰·카드 번호처럼 보이는 텍스트와 시크릿 창에서 복사한 내용은 저장하지 않습니다.

기술: WXT, Manifest V3, React, Tailwind 4, Zustand, Dexie, Vitest, Playwright(실제 Chromium E2E).

설치: (스토어 링크)
소스: (GitHub 링크)
불편한 점이나 빠진 기능이 있으면 이슈로 알려 주세요.
```

## 3. Show HN / Reddit

제목(HN): `Show HN: ClipFlow – local-only clipboard history for Chrome`
제목(r/chrome_extensions): `I built a clipboard history extension that never leaves your machine`

```
I kept losing things I had copied because the next copy overwrote it, so I built ClipFlow.

It records text you copy on web pages (Ctrl+C, context menu, site "copy" buttons), sorts it into links, emails, phone numbers, code and so on, de-duplicates it, and lets you search and re-copy from a side panel.

The part I cared about most is privacy: everything is stored in IndexedDB on your machine, nothing is sent anywhere, text that looks like a password / API key / token / card number is not saved, and Incognito copies are ignored.

Built with WXT, Manifest V3, React, Tailwind 4, Zustand, Dexie. Source is on GitHub.

I'd like to hear what's missing or annoying.
```

## 4. 순서

1. 스토어 영어 설명 추가
2. 15초 GIF를 README와 스토어 스크린샷 옆에 추가 (직접 녹화하거나 요청)
3. GeekNews → 반응 보고 Reddit → 1~2주 뒤 Show HN
4. 들어온 피드백을 모아 1.0.1에 반영
5. 확장 안 "리뷰 남기기" 링크는 버전 올릴 때 한 번만 넣기
