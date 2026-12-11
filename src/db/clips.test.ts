import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  MAX_CLIPS,
  deleteAllClips,
  saveCapturedClip,
  toggleFavorite,
  togglePinned,
  updateClipText,
} from './clips';
import { db } from './db';

const source = { sourceUrl: 'https://example.com', sourceTitle: 'Example' };

beforeEach(async () => {
  await db.clips.clear();
});

describe('saveCapturedClip', () => {
  it('새 텍스트는 분류해서 저장', async () => {
    expect(await saveCapturedClip({ text: 'https://a.com', ...source }, 1000)).toBe('created');
    const [clip] = await db.clips.toArray();
    expect(clip).toMatchObject({ category: 'url', copyCount: 1, createdAt: 1000, updatedAt: 1000 });
  });

  it('같은 텍스트(앞뒤 공백 무시)는 횟수와 시간, 출처만 갱신', async () => {
    await saveCapturedClip({ text: 'hello', ...source }, 1000);
    const result = await saveCapturedClip(
      { text: ' hello\n', sourceUrl: 'https://b.com', sourceTitle: 'B' },
      2000,
    );
    expect(result).toBe('updated');
    const clips = await db.clips.toArray();
    expect(clips).toHaveLength(1);
    expect(clips[0]).toMatchObject({
      text: 'hello',
      copyCount: 2,
      createdAt: 1000,
      updatedAt: 2000,
      sourceUrl: 'https://b.com',
    });
  });

  it('민감정보는 저장하지 않음', async () => {
    expect(await saveCapturedClip({ text: 'DB_PASSWORD=hunter22', ...source })).toBe(
      'skipped-sensitive',
    );
    expect(await db.clips.count()).toBe(0);
  });

  it('상한을 넘으면 고정·즐겨찾기가 아닌 가장 오래된 것부터 삭제', async () => {
    await db.clips.bulkAdd(
      Array.from({ length: MAX_CLIPS }, (_, i) => ({
        text: `t${i}`,
        hash: `h${i}`,
        category: 'text' as const,
        ...source,
        copyCount: 1,
        isFavorite: 0 as const,
        isPinned: (i === 0 ? 1 : 0) as 0 | 1,
        createdAt: i,
        updatedAt: i,
      })),
    );
    await saveCapturedClip({ text: 'newest', ...source }, 99_999);

    expect(await db.clips.count()).toBe(MAX_CLIPS);
    expect(await db.clips.where('hash').equals('h0').count()).toBe(1); // 고정이라 유지
    expect(await db.clips.where('hash').equals('h1').count()).toBe(0); // 가장 오래된 일반 기록
  });
});

describe('updateClipText', () => {
  it('본문을 바꾸면 카테고리도 다시 계산', async () => {
    await saveCapturedClip({ text: 'hello', ...source });
    const [clip] = await db.clips.toArray();
    expect(await updateClipText(clip!.id, 'a@b.com')).toBe('updated');
    expect(await db.clips.get(clip!.id)).toMatchObject({ text: 'a@b.com', category: 'email' });
  });

  it('다른 기록과 같은 내용이거나 빈 값이면 거부', async () => {
    await saveCapturedClip({ text: 'one', ...source });
    await saveCapturedClip({ text: 'two', ...source });
    const two = (await db.clips.toArray()).find((clip) => clip.text === 'two');
    expect(await updateClipText(two!.id, 'one')).toBe('duplicate');
    expect(await updateClipText(two!.id, '   ')).toBe('empty');
  });
});

describe('즐겨찾기·고정·전체 삭제', () => {
  it('토글과 전체 삭제', async () => {
    await saveCapturedClip({ text: 'x', ...source });
    let [clip] = await db.clips.toArray();
    await toggleFavorite(clip!);
    await togglePinned(clip!);
    [clip] = await db.clips.toArray();
    expect(clip).toMatchObject({ isFavorite: 1, isPinned: 1 });

    await deleteAllClips();
    expect(await db.clips.count()).toBe(0);
  });
});
