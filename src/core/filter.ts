import type { Clip, ClipCategory } from '@/types/clip';

export type ClipFilter = {
  /** 검색어. 본문, 페이지 제목, 주소에서 대소문자 구분 없이 찾는다. */
  query: string;
  category: ClipCategory | 'all';
  favoritesOnly: boolean;
};

/** 고정된 클립을 위로, 그 안에서는 최근에 복사한 순서로 정렬한다. 원본 배열은 바꾸지 않는다. */
export function sortClips(clips: readonly Clip[]): Clip[] {
  return [...clips].sort((a, b) => b.isPinned - a.isPinned || b.updatedAt - a.updatedAt);
}

/**
 * 검색어·카테고리·즐겨찾기 조건으로 거른다.
 * ponytail: 메모리에서 전체를 훑는다. 저장 개수 상한(MAX_CLIPS)이 있어 충분히 빠르다.
 */
export function filterClips(clips: readonly Clip[], filter: ClipFilter): Clip[] {
  const query = filter.query.trim().toLowerCase();
  return clips.filter(
    (clip) =>
      (filter.category === 'all' || clip.category === filter.category) &&
      (!filter.favoritesOnly || clip.isFavorite === 1) &&
      (query === '' ||
        clip.text.toLowerCase().includes(query) ||
        clip.sourceTitle.toLowerCase().includes(query) ||
        clip.sourceUrl.toLowerCase().includes(query)),
  );
}
