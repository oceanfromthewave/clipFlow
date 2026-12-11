import { z } from 'zod';

/** 저장할 수 있는 복사 텍스트 최대 길이(글자 수). 이보다 길면 거부한다. */
export const MAX_CLIP_LENGTH = 100_000;

/** 웹페이지에서 텍스트 복사가 감지됐을 때 content script → background로 보내는 메시지 */
export const ClipCapturedMessageSchema = z.object({
  /** 메시지 종류를 구분하는 값. 받는 쪽은 이 값으로 어떤 메시지인지 판단한다. */
  type: z.literal('clip:captured'),
  /** 복사한 텍스트 */
  text: z.string().min(1).max(MAX_CLIP_LENGTH),
  /** 복사가 일어난 페이지 주소 */
  sourceUrl: z.string(),
  /** 복사가 일어난 페이지 제목 */
  sourceTitle: z.string(),
});

/** 스키마에서 자동으로 만든 타입. 위 스키마와 항상 같은 모양이다. */
export type ClipCapturedMessage = z.infer<typeof ClipCapturedMessageSchema>;
