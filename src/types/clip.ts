export type ClipCategory = 'url' | 'email' | 'phone' | 'code' | 'number' | 'text';

/** 저장된 클립 하나. IndexedDB(Dexie)에 이 모양 그대로 저장한다. */
export type Clip = {
  /** DB가 자동으로 붙이는 번호 */
  id: number;
  /** 복사한 원문 */
  text: string;
  /** 중복 판별용 해시. 같은 텍스트면 같은 값이 나온다. */
  hash: string;
  category: ClipCategory;
  /** 복사한 페이지 주소와 제목 */
  sourceUrl: string;
  sourceTitle: string;
  /** 같은 텍스트를 복사한 횟수 */
  copyCount: number;
  /** IndexedDB는 boolean으로 인덱스를 만들 수 없어서 0/1을 쓴다. */
  isFavorite: 0 | 1;
  isPinned: 0 | 1;
  /** 밀리초 타임스탬프 (Date.now()) */
  createdAt: number;
  updatedAt: number;
};
