import { classifyClip } from '@/core/classify';
import { hashClipText } from '@/core/hash';
import { isSensitiveText } from '@/core/sensitive';
import type { Clip } from '@/types/clip';
import { db } from './db';

/** 저장 개수 상한. 넘으면 고정·즐겨찾기가 아닌 가장 오래된 기록부터 지운다. */
export const MAX_CLIPS = 1000;

export type CapturedClipInput = Pick<Clip, 'text' | 'sourceUrl' | 'sourceTitle'>;
export type SaveResult = 'created' | 'updated' | 'skipped-sensitive';

/** 웹페이지에서 복사한 텍스트를 저장한다. 같은 텍스트가 있으면 복사 횟수만 올리고 맨 위로 올린다. */
export async function saveCapturedClip(
  input: CapturedClipInput,
  now = Date.now(),
): Promise<SaveResult> {
  if (isSensitiveText(input.text)) return 'skipped-sensitive';

  // 해시 계산은 트랜잭션 밖에서 한다. Dexie가 아닌 비동기 작업을 트랜잭션 안에서 기다리면 트랜잭션이 끝나 버린다.
  const hash = await hashClipText(input.text);

  return db.transaction('rw', db.clips, async () => {
    const existing = await db.clips.where('hash').equals(hash).first();
    if (existing) {
      await db.clips.update(existing.id, {
        copyCount: existing.copyCount + 1,
        sourceUrl: input.sourceUrl,
        sourceTitle: input.sourceTitle,
        updatedAt: now,
      });
      return 'updated';
    }

    await db.clips.add({
      text: input.text,
      hash,
      category: classifyClip(input.text),
      sourceUrl: input.sourceUrl,
      sourceTitle: input.sourceTitle,
      copyCount: 1,
      isFavorite: 0,
      isPinned: 0,
      createdAt: now,
      updatedAt: now,
    });
    await pruneOldClips();
    return 'created';
  });
}

async function pruneOldClips(): Promise<void> {
  const overflow = (await db.clips.count()) - MAX_CLIPS;
  if (overflow <= 0) return;

  const oldIds = await db.clips
    .orderBy('updatedAt')
    .filter((clip) => clip.isPinned === 0 && clip.isFavorite === 0)
    .limit(overflow)
    .primaryKeys();
  await db.clips.bulkDelete(oldIds);
}

export type UpdateTextResult = 'updated' | 'duplicate' | 'empty';

/** 사용자가 수정한 본문을 저장한다. 해시와 카테고리도 다시 계산한다. */
export async function updateClipText(id: number, text: string): Promise<UpdateTextResult> {
  if (text.trim() === '') return 'empty';
  const hash = await hashClipText(text);

  return db.transaction('rw', db.clips, async () => {
    const sameText = await db.clips.where('hash').equals(hash).first();
    if (sameText && sameText.id !== id) return 'duplicate';

    await db.clips.update(id, { text, hash, category: classifyClip(text), updatedAt: Date.now() });
    return 'updated';
  });
}

export async function toggleFavorite(clip: Clip): Promise<void> {
  await db.clips.update(clip.id, { isFavorite: clip.isFavorite === 1 ? 0 : 1 });
}

export async function togglePinned(clip: Clip): Promise<void> {
  await db.clips.update(clip.id, { isPinned: clip.isPinned === 1 ? 0 : 1 });
}

export async function deleteClip(id: number): Promise<void> {
  await db.clips.delete(id);
}

/** 저장된 모든 기록을 지운다. (사용자 데이터 삭제 기능) */
export async function deleteAllClips(): Promise<void> {
  await db.clips.clear();
}
