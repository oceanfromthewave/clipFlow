import { Search, Star } from 'lucide-react';
import { useFilterStore } from '@/stores/filterStore';
import type { ClipCategory } from '@/types/clip';
import { CATEGORY_META } from './categories';

const CATEGORY_OPTIONS = Object.entries(CATEGORY_META) as [ClipCategory, { label: string }][];

/** 검색창, 카테고리 선택, 즐겨찾기만 보기 */
export default function ClipFilters() {
  const { query, category, favoritesOnly, setQuery, setCategory, toggleFavoritesOnly } =
    useFilterStore();

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-2 focus-within:border-blue-500">
        <Search className="size-4 shrink-0 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={browser.i18n.getMessage('searchHistory')}
          aria-label={browser.i18n.getMessage('searchHistory')}
          className="w-full py-1.5 text-sm outline-none"
        />
      </label>
      <div className="flex gap-2">
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as ClipCategory | 'all')}
          aria-label={browser.i18n.getMessage('category')}
          className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm"
        >
          <option value="all">{browser.i18n.getMessage('allCategories')}</option>
          {CATEGORY_OPTIONS.map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={toggleFavoritesOnly}
          aria-pressed={favoritesOnly}
          aria-label={browser.i18n.getMessage('favoritesOnlyLabel')}
          className={`flex items-center gap-1 rounded-md border px-2 py-1 text-sm ${
            favoritesOnly
              ? 'border-yellow-400 bg-yellow-50 text-yellow-700'
              : 'border-gray-300 bg-white text-gray-600'
          }`}
        >
          <Star className={`size-4 ${favoritesOnly ? 'fill-current' : ''}`} />
          {browser.i18n.getMessage('favorites')}
        </button>
      </div>
    </div>
  );
}
