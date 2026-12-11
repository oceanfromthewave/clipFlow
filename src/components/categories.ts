import { Code, Hash, Link, Mail, Phone, Type, type LucideIcon } from 'lucide-react';
import type { ClipCategory } from '@/types/clip';

// 카테고리별 표시 이름과 아이콘. Record라서 카테고리가 하나라도 빠지면 컴파일 오류가 난다.
export const CATEGORY_META: Record<ClipCategory, { label: string; Icon: LucideIcon }> = {
  url: { label: '링크', Icon: Link },
  email: { label: '이메일', Icon: Mail },
  phone: { label: '전화번호', Icon: Phone },
  code: { label: '코드', Icon: Code },
  number: { label: '숫자', Icon: Hash },
  text: { label: '텍스트', Icon: Type },
};
