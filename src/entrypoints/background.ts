import { z } from 'zod';
import { ClipCapturedMessageSchema } from '@/types/messages';

// 서비스 워커(백그라운드). 파일 이름이 background.ts라서 WXT가 manifest의
// background.service_worker로 자동 등록한다. defineBackground, browser는 WXT 자동 import.
export default defineBackground(() => {
  console.log('[ClipFlow] background started', browser.runtime.id);

  // 툴바 아이콘을 클릭하면 사이드 패널이 열리도록 설정한다.
  browser.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error: unknown) => console.error('[ClipFlow] 사이드 패널 설정 실패', error));

  // 리스너는 반드시 여기서 "동기적으로" 바로 등록한다.
  // 서비스 워커는 쉬면 종료되고, 메시지가 오면 이 함수부터 다시 실행되기 때문이다.
  browser.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
    // 받은 메시지는 모양을 알 수 없는 값(unknown)으로 보고, 스키마로 검증한 뒤에만 사용한다.
    const result = ClipCapturedMessageSchema.safeParse(message);
    if (!result.success) {
      // prettifyError는 "어느 필드가 왜 틀렸는지"만 담고 입력값은 담지 않아 로그에 안전하다.
      console.warn('[ClipFlow] 잘못된 메시지를 무시합니다.', z.prettifyError(result.error));
      sendResponse({ ok: false });
      return;
    }

    const clip = result.data;
    // 텍스트 내용은 민감정보일 수 있으므로 길이만 기록한다.
    console.log('[ClipFlow] clip received', {
      length: clip.text.length,
      tabId: sender.tab?.id,
    });
    sendResponse({ ok: true });
  });
});
