import { create } from 'zustand';
import type { ClipFilter } from '@/core/filter';

// 사이드 패널의 검색·필터 상태(UI 상태만). 클립 데이터 자체는 IndexedDB가 원본이다.
type FilterStore = ClipFilter & {
  setQuery: (query: string) => void;
  setCategory: (category: ClipFilter['category']) => void;
  toggleFavoritesOnly: () => void;
};

export const useFilterStore = create<FilterStore>()((set) => ({
  query: '',
  category: 'all',
  favoritesOnly: false,
  setQuery: (query) => set({ query }),
  setCategory: (category) => set({ category }),
  toggleFavoritesOnly: () => set((state) => ({ favoritesOnly: !state.favoritesOnly })),
}));
