import type { ClipCategory } from '@/types/clip';

const URL_PATTERN = /^(https?:\/\/|www\.)\S+$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 국내(010-1234-5678, 02-123-4567)와 국제(+82 10-1234-5678) 형식
const PHONE_PATTERN = /^(\+\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{4}$/;
// 1234, -12.5, 1,234,567, 45%
const NUMBER_PATTERN = /^[-+]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?%?$/;

const CODE_KEYWORD_LINE =
  /^\s*(import|export|const|let|var|function|class|def|return|if|for|while|public|private|package|#include|SELECT|INSERT|UPDATE|DELETE)\b/im;
const CODE_LINE_END = /[{};]\s*$/m;
const CODE_SYMBOLS = /=>|===|!==|&&|\|\||::|\(\)|<\/[a-z]/i;
const HTML_TAG = /<([a-z][a-z0-9-]*)(\s[^>]*)?>[\s\S]*<\/\1>/i;

function looksLikeCode(text: string): boolean {
  if (HTML_TAG.test(text)) return true;
  if (CODE_KEYWORD_LINE.test(text) && (CODE_LINE_END.test(text) || CODE_SYMBOLS.test(text))) {
    return true;
  }
  return CODE_LINE_END.test(text) && CODE_SYMBOLS.test(text);
}

function looksLikePhone(text: string): boolean {
  if (!PHONE_PATTERN.test(text)) return false;
  // 구분자도 없고 0이나 +로 시작하지도 않는 숫자 덩어리는 전화번호가 아니라 숫자로 본다.
  return /[\s.()-]/.test(text) || /^[0+]/.test(text);
}

/**
 * 복사한 텍스트의 카테고리를 판별한다.
 * ponytail: 정규식 휴리스틱이라 애매한 텍스트는 'text'로 떨어진다. 오분류가 잦으면 규칙을 추가한다.
 */
export function classifyClip(rawText: string): ClipCategory {
  const text = rawText.trim();
  if (URL_PATTERN.test(text)) return 'url';
  if (EMAIL_PATTERN.test(text)) return 'email';
  if (looksLikePhone(text)) return 'phone';
  if (NUMBER_PATTERN.test(text)) return 'number';
  if (looksLikeCode(text)) return 'code';
  return 'text';
}
