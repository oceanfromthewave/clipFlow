// 저장하면 안 되는 민감정보(비밀번호, API Key, 인증 토큰 등) 탐지.
// ponytail: 알려진 형식만 잡는 정규식 목록이다. 놓친 형식이 보고되면 여기에 추가한다.

const SENSITIVE_PATTERNS: readonly RegExp[] = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, // PEM 개인 키
  /\b(AKIA|ASIA)[0-9A-Z]{16}\b/, // AWS Access Key ID
  /\bgh[pousr]_[A-Za-z0-9]{36,}\b/, // GitHub 토큰
  /\bgithub_pat_[A-Za-z0-9_]{22,}\b/, // GitHub fine-grained 토큰
  /\bsk-[A-Za-z0-9_-]{20,}/, // OpenAI, Anthropic 등 sk- 키
  /\bxox[abposr]-[A-Za-z0-9-]{10,}/, // Slack 토큰
  /\b[sr]k_(live|test)_[A-Za-z0-9]{16,}\b/, // Stripe 키
  /\bAIza[0-9A-Za-z_-]{35}\b/, // Google API 키
  /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, // JWT
  /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/, // Authorization 헤더 값
  /\b\d{6}-[1-4]\d{6}\b/, // 주민등록번호
  // DB_PASSWORD=..., api_key: ... 같은 설정 줄. 값에 ( ) ; 가 있으면 코드로 보고 제외한다.
  /^\s*[\w.-]*?(password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token)\s*[:=]\s*['"]?[^\s'"();]{4,}['"]?\s*$/im,
];

// 13~19자리 숫자(공백/하이픈 허용) 중 Luhn 검사를 통과하는 것 = 카드 번호
const CARD_CANDIDATE = /\b\d(?:[ -]?\d){12,18}\b/g;

function passesLuhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

function containsCardNumber(text: string): boolean {
  for (const match of text.matchAll(CARD_CANDIDATE)) {
    if (passesLuhn(match[0].replace(/[ -]/g, ''))) return true;
  }
  return false;
}

/** 민감정보로 보이는 텍스트면 true. true면 저장하지 않는다. */
export function isSensitiveText(text: string): boolean {
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(text)) || containsCardNumber(text);
}
