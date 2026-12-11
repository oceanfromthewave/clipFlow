// 확장 프로그램 실행 공간(content script ↔ background) 사이에서 주고받는 메시지 형식.
// 보내는 쪽과 받는 쪽이 이 타입 하나를 함께 import해서 형식이 어긋나지 않게 한다.

/** 웹페이지에서 텍스트 복사가 감지됐을 때 content script → background로 보내는 메시지 */
export type ClipCapturedMessage = {
  /** 메시지 종류를 구분하는 값. 받는 쪽은 이 값으로 어떤 메시지인지 판단한다. */
  type: 'clip:captured';
  /** 복사한 텍스트 */
  text: string;
  /** 복사가 일어난 페이지 주소 */
  sourceUrl: string;
  /** 복사가 일어난 페이지 제목 */
  sourceTitle: string;
};
