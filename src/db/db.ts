import Dexie, { type EntityTable } from 'dexie';
import type { Clip } from '@/types/clip';

// 확장 프로그램 출처(chrome-extension://<id>)의 IndexedDB.
// background와 사이드 패널은 같은 출처라서 같은 DB를 본다. content script는 웹페이지 출처라 쓰지 않는다.
export const db = new Dexie('clipflow') as Dexie & {
  clips: EntityTable<Clip, 'id'>;
};

// 인덱스: ++id(자동 증가 기본키), &hash(고유, 중복 판별), updatedAt(정렬·오래된 기록 정리)
// 스키마를 바꿀 때는 version(1)을 고치지 말고 version(2)를 새로 추가한다.
db.version(1).stores({
  clips: '++id, &hash, updatedAt',
});
