import { Code, Hash, Link, Mail, Phone, Type, type LucideIcon } from 'lucide-react';
import type { ClipCategory } from '@/types/clip';

// 카테고리별 표시 이름과 아이콘. Record라서 카테고리가 하나라도 빠지면 컴파일 오류가 난다.
export const CATEGORY_META: Record<ClipCategory, { label: string; Icon: LucideIcon }> = {
  url: { label: browser.i18n.getMessage('catUrl'), Icon: Link },
  email: { label: browser.i18n.getMessage('catEmail'), Icon: Mail },
  phone: { label: browser.i18n.getMessage('catPhone'), Icon: Phone },
  code: { label: browser.i18n.getMessage('catCode'), Icon: Code },
  number: { label: browser.i18n.getMessage('catNumber'), Icon: Hash },
  text: { label: browser.i18n.getMessage('catText'), Icon: Type },
};
