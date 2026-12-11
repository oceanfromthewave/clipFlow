import type { ClipCapturedMessage } from '@/types/messages';

// 웹페이지에 주입되는 content script.
// 파일 이름이 content.ts라서 WXT가 manifest의 content_scripts에 자동으로 등록한다.
export default defineContentScript({
  // 이 스크립트를 넣을 페이지 주소 패턴. <all_urls> = 모든 http/https 페이지
  matches: ['<all_urls>'],

  main(ctx) {
    // ctx.addEventListener: 확장 프로그램이 다시 로드되면 리스너를 자동으로 제거해 준다.
    ctx.addEventListener(document, 'copy', () => {
      const text = window.getSelection()?.toString() ?? '';
      if (text.trim() === '') return;

      const message: ClipCapturedMessage = {
        type: 'clip:captured',
        text,
        sourceUrl: location.href,
        sourceTitle: document.title,
      };

      // 복사한 텍스트는 민감정보일 수 있으므로 로그에 남기지 않는다.
      browser.runtime.sendMessage(message).catch((error: unknown) => {
        console.warn('[ClipFlow] 메시지 전송 실패', error);
      });
    });
  },
});
