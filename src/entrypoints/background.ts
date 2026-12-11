import { z } from 'zod';
import { saveCapturedClip } from '@/db/clips';
import { ClipCapturedMessageSchema } from '@/types/messages';

// 서비스 워커(백그라운드). 파일 이름이 background.ts라서 WXT가 manifest의
// background.service_worker로 자동 등록한다. defineBackground, browser는 WXT 자동 import.
export default defineBackground(() => {
  // 툴바 아이콘을 클릭하면 사이드 패널이 열리도록 설정한다.
  browser.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error: unknown) => console.error('[ClipFlow] 사이드 패널 설정 실패', error));

  // 리스너는 반드시 여기서 "동기적으로" 바로 등록한다.
  // 서비스 워커는 쉬면 종료되고, 메시지가 오면 이 함수부터 다시 실행되기 때문이다.
  browser.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
    // 사용자가 시크릿 창 실행을 허용해도, 시크릿 창에서 복사한 내용은 기록하지 않는다.
    // (시크릿 탭의 메시지도 같은 서비스 워커와 DB로 들어오므로 여기서 거른다.)
    if (sender.tab?.incognito) {
      sendResponse({ ok: true, result: 'skipped-incognito' });
      return;
    }

    // 받은 메시지는 모양을 알 수 없는 값(unknown)으로 보고, 스키마로 검증한 뒤에만 사용한다.
    const parsed = ClipCapturedMessageSchema.safeParse(message);
    if (!parsed.success) {
      // prettifyError는 "어느 필드가 왜 틀렸는지"만 담고 입력값은 담지 않아 로그에 안전하다.
      console.warn('[ClipFlow] 잘못된 메시지를 무시합니다.', z.prettifyError(parsed.error));
      sendResponse({ ok: false });
      return;
    }

    const { text, sourceUrl, sourceTitle } = parsed.data;
    // 복사한 텍스트는 민감정보일 수 있으므로 내용은 로그에 남기지 않는다.
    saveCapturedClip({ text, sourceUrl, sourceTitle })
      .then((result) => sendResponse({ ok: true, result }))
      .catch((error: unknown) => {
        console.error('[ClipFlow] 클립 저장 실패', error);
        sendResponse({ ok: false });
      });
    // true를 반환하면 저장이 끝난 뒤(비동기) sendResponse를 호출할 때까지 응답 채널이 열려 있다.
    return true;
  });
});
