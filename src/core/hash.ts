/**
 * 중복 판별용 해시(SHA-256, 16진수). 앞뒤 공백만 다른 텍스트는 같은 클립으로 본다.
 * crypto.subtle은 서비스 워커·확장 페이지·Node 모두에 있다.
 */
export async function hashClipText(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text.trim());
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
