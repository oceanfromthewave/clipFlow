// 웹페이지의 "복사" 버튼(navigator.clipboard.writeText)으로 복사한 텍스트를 감지한다.
// 이 방식은 copy 이벤트가 발생하지 않아서 content.ts만으로는 잡을 수 없다.

/** 이 스크립트 → content.ts로 복사 내용을 전달할 때 쓰는 DOM 이벤트 이름 */
export const CLIPBOARD_WRITE_EVENT = 'clipflow:clipboard-write';

export default defineContentScript({
  matches: ['<all_urls>'],
  // MAIN world: 웹페이지 자신의 JavaScript와 같은 공간에서 실행한다.
  // 그래야 페이지가 호출하는 navigator.clipboard.writeText를 감쌀 수 있다.
  // 대신 이 공간에서는 browser.* 확장 API를 쓸 수 없다.
  world: 'MAIN',
  // 페이지 스크립트보다 먼저 실행해서, 페이지가 원래 함수를 따로 저장해 두기 전에 감싼다.
  runAt: 'document_start',

  main() {
    // navigator.clipboard는 HTTPS 같은 보안 페이지에만 있다.
    const clipboard = navigator.clipboard;
    if (!clipboard) return;

    const originalWriteText = clipboard.writeText.bind(clipboard);

    clipboard.writeText = async (text: string) => {
      // 실제 복사를 먼저 하고, 성공했을 때만 알린다. 실패하면 오류가 페이지로 그대로 전달된다.
      await originalWriteText(text);
      document.dispatchEvent(new CustomEvent(CLIPBOARD_WRITE_EVENT, { detail: text }));
    };
  },
});
