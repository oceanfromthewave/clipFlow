import ClipItem from '@/components/ClipItem';
import type { Clip } from '@/types/clip';

// TODO(Phase 5): IndexedDB에서 읽어 온 실제 데이터로 교체한다.
const now = Date.now();
const SAMPLE_CLIPS: Clip[] = [
  {
    id: 1,
    text: 'https://developer.chrome.com/docs/extensions/reference/api/sidePanel?hl=ko#example-open-on-action-click',
    hash: 'sample-1',
    category: 'url',
    sourceUrl: 'https://developer.chrome.com/docs/extensions',
    sourceTitle: 'Chrome Extensions 문서',
    copyCount: 3,
    isFavorite: 1,
    isPinned: 1,
    createdAt: now - 60_000,
    updatedAt: now - 60_000,
  },
  {
    id: 2,
    text: 'const total = items.reduce((sum, item) => sum + item.price, 0);\nconsole.log(total);',
    hash: 'sample-2',
    category: 'code',
    sourceUrl: 'https://example.com/blog/reduce',
    sourceTitle: '',
    copyCount: 1,
    isFavorite: 0,
    isPinned: 0,
    createdAt: now - 3_600_000,
    updatedAt: now - 3_600_000,
  },
  {
    id: 3,
    text: 'hello@example.com',
    hash: 'sample-3',
    category: 'email',
    sourceUrl: 'https://example.com/contact',
    sourceTitle: '문의하기',
    copyCount: 1,
    isFavorite: 1,
    isPinned: 0,
    createdAt: now - 86_400_000,
    updatedAt: now - 86_400_000,
  },
];

// 사이드 패널의 최상위 화면 컴포넌트
export default function App() {
  return (
    <main className="min-h-screen bg-gray-50 p-3">
      <h1 className="mb-3 text-lg font-bold text-gray-900">ClipFlow</h1>
      <ul className="space-y-2">
        {SAMPLE_CLIPS.map((clip) => (
          <ClipItem key={clip.id} clip={clip} />
        ))}
      </ul>
    </main>
  );
}
