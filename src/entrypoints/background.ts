import type { ClipCapturedMessage } from '@/types/messages';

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
  // TODO(Phase 4): message 타입을 믿지 말고 Zod로 실제 모양을 검증한다.
  browser.runtime.onMessage.addListener((message: ClipCapturedMessage, sender, sendResponse) => {
    if (message.type !== 'clip:captured') return;

    // 텍스트 내용은 민감정보일 수 있으므로 길이만 기록한다.
    console.log('[ClipFlow] clip received', {
      length: message.text.length,
      tabId: sender.tab?.id,
    });
    sendResponse({ ok: true });
  });
});
