import { describe, expect, it } from 'vitest';
import type { Clip } from '@/types/clip';
import { filterClips, sortClips, type ClipFilter } from './filter';

function makeClip(overrides: Partial<Clip>): Clip {
  return {
    id: 1,
    text: 'text',
    hash: 'h',
    category: 'text',
    sourceUrl: 'https://example.com',
    sourceTitle: 'Example',
    copyCount: 1,
    isFavorite: 0,
    isPinned: 0,
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  };
}

const ALL: ClipFilter = { query: '', category: 'all', favoritesOnly: false };

describe('sortClips', () => {
  it('고정 먼저, 그다음 최근 복사 순', () => {
    const clips = [
      makeClip({ id: 1, updatedAt: 100 }),
      makeClip({ id: 2, updatedAt: 300 }),
      makeClip({ id: 3, updatedAt: 50, isPinned: 1 }),
      makeClip({ id: 4, updatedAt: 200, isPinned: 1 }),
    ];
    expect(sortClips(clips).map((c) => c.id)).toEqual([4, 3, 2, 1]);
    expect(clips.map((c) => c.id)).toEqual([1, 2, 3, 4]);
  });
});

describe('filterClips', () => {
  const clips = [
    makeClip({ id: 1, text: 'Hello World', category: 'text' }),
    makeClip({ id: 2, text: 'https://a.com', category: 'url', isFavorite: 1 }),
    makeClip({ id: 3, text: 'x', sourceTitle: 'React 문서', category: 'code' }),
  ];

  it('조건이 없으면 전부', () => {
    expect(filterClips(clips, ALL)).toHaveLength(3);
  });

  it('검색어는 대소문자 무시, 본문·제목·주소 검색', () => {
    expect(filterClips(clips, { ...ALL, query: ' hello ' }).map((c) => c.id)).toEqual([1]);
    expect(filterClips(clips, { ...ALL, query: 'react' }).map((c) => c.id)).toEqual([3]);
    expect(filterClips(clips, { ...ALL, query: 'example.com' })).toHaveLength(3);
  });

  it('카테고리와 즐겨찾기', () => {
    expect(filterClips(clips, { ...ALL, category: 'code' }).map((c) => c.id)).toEqual([3]);
    expect(filterClips(clips, { ...ALL, favoritesOnly: true }).map((c) => c.id)).toEqual([2]);
    expect(filterClips(clips, { ...ALL, favoritesOnly: true, category: 'text' })).toEqual([]);
  });
});
