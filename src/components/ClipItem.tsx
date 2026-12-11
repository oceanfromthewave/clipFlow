import { Code, Hash, Link, Mail, Phone, Pin, Star, Type, type LucideIcon } from 'lucide-react';
import type { Clip, ClipCategory } from '@/types/clip.ts';

// 카테고리별 아이콘. Record<ClipCategory, ...> 라서 카테고리가 하나라도 빠지면 컴파일 오류가 난다.
const CATEGORY_ICONS: Record<ClipCategory, LucideIcon> = {
  url: Link,
  email: Mail,
  phone: Phone,
  code: Code,
  number: Hash,
  text: Type,
};

type ClipItemProps = {
  clip: Clip;
};

// 클립 하나를 카드로 보여준다. 목록(<ul>)안에 들어가므로 <li>로 감싼다.
export default function ClipItem({ clip }: ClipItemProps) {
  const CategoryIcon = CATEGORY_ICONS[clip.category];

  return (
    <li className="rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-1.5 text-xs text-gray-500">
        <CategoryIcon className="size-3.5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{clip.sourceTitle || clip.sourceUrl}</span>
        {clip.isPinned === 1 && <Pin className="size-3.5 shrink-0" aria-label="고정됨" />}
        {clip.isFavorite === 1 && (
          <Star className="size-3.5 shrink-0 fill-current text-yellow-500" aria-label="즐겨찾기" />
        )}
      </div>
      <p className="mt-1.5 line-clamp-3 text-sm whitespace-pre-wrap wrap-break-word text-gray-900">
        {clip.text}
      </p>
      <div className="mt-1.5 text-xs text-gray-400">
        {new Date(clip.createdAt).toLocaleString('ko-KR')}
        {clip.copyCount > 1 && ` · ${clip.copyCount}회 복사`}
      </div>
    </li>
  );
}
