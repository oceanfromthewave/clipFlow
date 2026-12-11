import { describe, expect, it } from 'vitest';
import { classifyClip } from './classify';

describe('classifyClip', () => {
  it.each([
    ['https://example.com/path?q=1', 'url'],
    ['  www.example.com  ', 'url'],
    ['hello@example.com', 'email'],
    ['010-1234-5678', 'phone'],
    ['02-123-4567', 'phone'],
    ['+82 10-1234-5678', 'phone'],
    ['01012345678', 'phone'],
    ['1234', 'number'],
    ['1,234,567', 'number'],
    ['-12.5', 'number'],
    ['45%', 'number'],
    ['123456789', 'number'],
    ['const total = items.reduce((sum, x) => sum + x, 0);', 'code'],
    ['function hi() {\n  return 1;\n}', 'code'],
    ['<div class="a">hi</div>', 'code'],
    ['SELECT * FROM users WHERE id = 1;', 'code'],
    ['안녕하세요. 오늘 회의는 3시입니다.', 'text'],
    ['https://example.com 여기 참고', 'text'],
    ['ClipFlow는 클립보드 관리자다', 'text'],
  ] as const)('%s → %s', (input, expected) => {
    expect(classifyClip(input)).toBe(expected);
  });
});
