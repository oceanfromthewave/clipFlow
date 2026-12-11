import { useState } from 'react';
import { Check, Copy, Pencil, Pin, Star, Trash2, type LucideIcon } from 'lucide-react';
import { deleteClip, toggleFavorite, togglePinned, updateClipText } from '@/db/clips';
import type { Clip } from '@/types/clip';
import { CATEGORY_META } from './categories';

const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'short' });

type ClipItemProps = {
  clip: Clip;
};

// 클립 하나를 카드로 보여 준다. 목록(<ul>) 안에 들어가므로 <li>로 감싼다.
export default function ClipItem({ clip }: ClipItemProps) {
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState<string | null>(null); // null이 아니면 수정 중
  const [error, setError] = useState('');
  const { label, Icon: CategoryIcon } = CATEGORY_META[clip.category];

  // 실패는 화면에 알리고 콘솔에는 오류만 남긴다(본문은 남기지 않는다).
  function run(action: () => Promise<unknown>, failMessage: string) {
    setError('');
    action().catch((err: unknown) => {
      console.error('[ClipFlow]', failMessage, err);
      setError(failMessage);
    });
  }

  function copyAgain() {
    run(async () => {
      await navigator.clipboard.writeText(clip.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }, '복사하지 못했습니다.');
  }

  function saveDraft() {
    if (draft === null) return;
    run(async () => {
      const result = await updateClipText(clip.id, draft);
      if (result === 'updated') setDraft(null);
      else
        setError(
          result === 'duplicate' ? '같은 내용의 기록이 이미 있습니다.' : '내용을 입력하세요.',
        );
    }, '저장하지 못했습니다.');
  }

  return (
    <li className="rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-1.5 text-xs text-gray-500">
        <CategoryIcon className="size-3.5 shrink-0" aria-label={label} />
        <span className="min-w-0 flex-1 truncate" title={clip.sourceUrl}>
          {clip.sourceTitle || clip.sourceUrl}
        </span>
      </div>

      {draft === null ? (
        <p className="mt-1.5 line-clamp-3 text-sm break-keep whitespace-pre-wrap wrap-break-word text-gray-900">
          {clip.text}
        </p>
      ) : (
        <div className="mt-1.5 space-y-1.5">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setDraft(null);
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) saveDraft();
            }}
            autoFocus
            rows={4}
            aria-label="기록 수정"
            className="w-full rounded-md border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
          />
          <div className="flex justify-end gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded px-2 py-1 text-gray-600 hover:bg-gray-100"
            >
              취소
            </button>
            <button
              type="button"
              onClick={saveDraft}
              className="rounded bg-blue-600 px-2 py-1 text-white hover:bg-blue-700"
            >
              저장
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}

      <div className="mt-1.5 flex items-center gap-0.5 text-xs text-gray-400">
        <span className="mr-auto">
          {dateFormat.format(clip.updatedAt)}
          {clip.copyCount > 1 && ` · ${clip.copyCount}회 복사`}
        </span>
        <ActionButton
          label={copied ? '복사됨' : '다시 복사'}
          Icon={copied ? Check : Copy}
          onClick={copyAgain}
        />
        <ActionButton
          label="즐겨찾기"
          Icon={Star}
          pressed={clip.isFavorite === 1}
          activeClass="fill-current text-yellow-500"
          onClick={() => run(() => toggleFavorite(clip), '변경하지 못했습니다.')}
        />
        <ActionButton
          label="고정"
          Icon={Pin}
          pressed={clip.isPinned === 1}
          activeClass="fill-current text-blue-600"
          onClick={() => run(() => togglePinned(clip), '변경하지 못했습니다.')}
        />
        <ActionButton label="수정" Icon={Pencil} onClick={() => setDraft(clip.text)} />
        <ActionButton
          label="삭제"
          Icon={Trash2}
          onClick={() => run(() => deleteClip(clip.id), '삭제하지 못했습니다.')}
        />
      </div>
    </li>
  );
}

type ActionButtonProps = {
  label: string;
  Icon: LucideIcon;
  onClick: () => void;
  /** 토글 버튼이면 켜짐 여부 */
  pressed?: boolean;
  activeClass?: string;
};

function ActionButton({ label, Icon, onClick, pressed, activeClass = '' }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
    >
      <Icon className={`size-4 ${pressed ? activeClass : ''}`} />
    </button>
  );
}
