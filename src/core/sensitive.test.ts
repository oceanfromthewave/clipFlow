import { describe, expect, it } from 'vitest';
import { isSensitiveText } from './sensitive';

// 테스트용 가짜 값. 실제로 발급된 키가 아니다.
describe('isSensitiveText', () => {
  it.each([
    '-----BEGIN RSA PRIVATE KEY-----\nMIIEow...',
    'AKIAABCDEFGHIJKLMNOP',
    'ghp_' + 'a'.repeat(36),
    'github_pat_' + 'A1'.repeat(15),
    'sk-proj-' + 'x'.repeat(30),
    'xoxb-1234567890-abcdef',
    'sk_live_' + 'a'.repeat(24),
    'AIza' + 'b'.repeat(35),
    'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
    'Authorization: Bearer abcdefghijklmnopqrstuvwxyz',
    '900101-1234567',
    'DB_PASSWORD=hunter2',
    'api_key: 12345',
    '4111 1111 1111 1111',
    '5555-5555-5555-4444',
  ])('민감정보: %s', (text) => {
    expect(isSensitiveText(text)).toBe(true);
  });

  it.each([
    '안녕하세요',
    'https://example.com',
    '010-1234-5678',
    '1234 5678 9012 3456', // Luhn 불통과
    'const password = getInput();',
    'skeleton key',
    'The password field is required.',
  ])('일반 텍스트: %s', (text) => {
    expect(isSensitiveText(text)).toBe(false);
  });
});
