import { useLiveQuery } from 'dexie-react-hooks';
import { Trash2 } from 'lucide-react';
import ClipFilters from '@/components/ClipFilters';
import ClipItem from '@/components/ClipItem';
import { filterClips, sortClips } from '@/core/filter';
import { deleteAllClips } from '@/db/clips';
import { db } from '@/db/db';
import { useFilterStore } from '@/stores/filterStore';

// 사이드 패널의 최상위 화면 컴포넌트
export default function App() {
  // DB가 바뀌면(background가 새 클립을 저장해도) 자동으로 다시 읽는다.
  const clips = useLiveQuery(() => db.clips.toArray());
  const { query, category, favoritesOnly } = useFilterStore();

  function confirmDeleteAll() {
    if (!window.confirm(browser.i18n.getMessage('confirmDeleteAll'))) return;
    deleteAllClips().catch((error: unknown) => console.error('[ClipFlow] 전체 삭제 실패', error));
  }

  const visibleClips = clips
    ? sortClips(filterClips(clips, { query, category, favoritesOnly }))
    : [];

  return (
    <main className="min-h-screen space-y-3 bg-gray-50 p-3">
      <header className="flex items-center gap-2">
        <h1 className="text-lg font-bold text-gray-900">ClipFlow</h1>
        <span className="mr-auto text-xs text-gray-500">
          {browser.i18n.getMessage('clipCount', String(clips?.length ?? 0))}
        </span>
        <button
          type="button"
          onClick={confirmDeleteAll}
          disabled={!clips?.length}
          className="flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-40"
        >
          <Trash2 className="size-3.5" />
          {browser.i18n.getMessage('deleteAll')}
        </button>
      </header>

      <ClipFilters />

      {clips === undefined ? null : clips.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          {browser.i18n.getMessage('emptyState')}
        </p>
      ) : visibleClips.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          {browser.i18n.getMessage('noMatches')}
        </p>
      ) : (
        <ul className="space-y-2">
          {visibleClips.map((clip) => (
            <ClipItem key={clip.id} clip={clip} />
          ))}
        </ul>
      )}
    </main>
  );
}
