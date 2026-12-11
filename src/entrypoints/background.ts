// 서비스 워커(백그라운드). 파일 이름이 background.ts라서 WXT가 manifest의
// background.service_worker로 자동 등록한다. defineBackground, browser는 WXT 자동 import.
export default defineBackground(() => {
  console.log('[ClipFlow] background started', browser.runtime.id);
});
