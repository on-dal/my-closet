import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, ArrowUpDown } from 'lucide-react';
import { CATEGORIES, COLOR_SWATCHES } from '../data/sampleClothes';

const SUB_CATEGORIES = {
  top: [
    { id: 'long', label: '긴팔' },
    { id: 'short', label: '반팔' },
  ],
  bottom: [
    { id: 'long', label: '긴바지' },
    { id: 'short', label: '반바지' },
  ],
};

const SORT_OPTIONS = [
  { id: 'newest', label: '최신순' },
  { id: 'color', label: '색상순' },
  { id: 'name', label: '이름순' },
  { id: 'brand', label: '브랜드순' },
];

const getTopSleeveType = (item) => {
  if (item.subCategory === 'short' || item.subCategory === 'long') {
    return item.subCategory;
  }
  const text = `${item.name || ''}`.toLowerCase();
  if (/(반팔|반소매|하프|민소매|나시|short|half|sleeveless)/i.test(text)) {
    return 'short';
  }
  return 'long';
};

const getBottomLengthType = (item) => {
  if (item.subCategory === 'short' || item.subCategory === 'long') {
    return item.subCategory;
  }
  const text = `${item.name || ''}`.toLowerCase();
  if (/(반바지|버뮤다|쇼츠|하프|bermuda|short)/i.test(text)) {
    return 'short';
  }
  return 'long';
};

export default function ClosetView({
  items,
  clothes,
  onAddClick,
  onOpenAddModal,
  onEdit,
  onEditItem,
  onDelete,
  onDeleteItem,
}) {
  const allItems = items || clothes || [];
  const handleAdd = onAddClick || onOpenAddModal;
  const handleEdit = onEdit || onEditItem;
  const handleDelete = onDelete || onDeleteItem;

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [subFilter, setSubFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const counts = useMemo(() => {
    const map = { all: allItems.length };
    CATEGORIES.forEach((c) => {
      if (c.id !== 'all') {
        map[c.id] = allItems.filter((item) => item.category === c.id).length;
      }
    });
    return map;
  }, [allItems]);

  const filteredAndSorted = useMemo(() => {
    let list =
      selectedCategory === 'all'
        ? allItems
        : allItems.filter((item) => item.category === selectedCategory);

    if (selectedCategory === 'top' && subFilter !== 'all') {
      list = list.filter((item) => getTopSleeveType(item) === subFilter);
    } else if (selectedCategory === 'bottom' && subFilter !== 'all') {
      list = list.filter((item) => getBottomLengthType(item) === subFilter);
    }

    const sorted = [...list];
    if (sortBy === 'color') {
      sorted.sort((a, b) =>
        (a.color || '').localeCompare(b.color || '', 'ko')
      );
    } else if (sortBy === 'name') {
      sorted.sort((a, b) =>
        (a.name || '').localeCompare(b.name || '', 'ko')
      );
    } else if (sortBy === 'brand') {
      sorted.sort((a, b) => {
        const ba = (a.brand || '').trim();
        const bb = (b.brand || '').trim();
        if (!ba && !bb) return (a.name || '').localeCompare(b.name || '', 'ko');
        if (!ba) return 1;
        if (!bb) return -1;
        return ba.localeCompare(bb, 'ko');
      });
    } else {
      sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    return sorted;
  }, [allItems, selectedCategory, subFilter, sortBy]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setSubFilter('all');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* 상단 필터 + 정렬 바 */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* 카테고리 탭 (상의·하의 선택 시 버튼 폭 안에 서브 버튼 표시) */}
        <div className="flex flex-wrap items-start gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const subOptions = SUB_CATEGORIES[cat.id];

            return (
              <div
                key={cat.id}
                className="inline-flex flex-col items-stretch"
              >
                <button
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[11px] ${
                      isActive ? 'text-neutral-300' : 'text-neutral-400'
                    }`}
                  >
                    {counts[cat.id] || 0}
                  </span>
                </button>

                {isActive && subOptions && (
                  <div className="mt-1.5 grid grid-cols-2 gap-1">
                    {subOptions.map((sub) => {
                      const subActive = subFilter === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() =>
                            setSubFilter((prev) =>
                              prev === sub.id ? 'all' : sub.id
                            )
                          }
                          className={`rounded-lg border py-1 text-center text-[10px] font-semibold leading-tight transition ${
                            subActive
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500'
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 오른쪽: 정렬 + 새 옷 등록 */}
        <div className="flex items-center gap-2">
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-neutral-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-neutral-200 bg-white py-2 pl-8 pr-3 text-xs font-medium text-neutral-700 outline-none hover:border-neutral-300"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {handleAdd && (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
            >
              <Plus className="h-4 w-4" />
              옷 등록
            </button>
          )}
        </div>
      </div>

      {/* 옷 카드 그리드 */}
      {filteredAndSorted.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-200 bg-white py-16 text-center">
          <p className="text-sm font-medium text-neutral-500">
            해당 조건에 맞는 옷이 없습니다.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {filteredAndSorted.map((item) => {
            const itemColors =
              Array.isArray(item.colors) && item.colors.length > 0
                ? item.colors
                : item.color
                  ? [item.color]
                  : [];

            return (
              <div
                key={item.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:border-neutral-300 hover:shadow-xs"
              >
                {/* 편집 / 삭제 버튼 */}
                <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
                  {handleEdit && (
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      title="편집"
                      className="rounded-full border border-neutral-200 bg-white/90 p-1.5 text-neutral-600 shadow-xs backdrop-blur-xs transition hover:bg-neutral-900 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {handleDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      title="삭제"
                      className="rounded-full border border-neutral-200 bg-white/90 p-1.5 text-neutral-500 shadow-xs backdrop-blur-xs transition hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* 이미지 */}
                <div className="flex aspect-square items-center justify-center bg-neutral-50 p-4">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                {/* 정보 */}
                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    {item.brand && (
                      <p className="text-[11px] font-medium text-neutral-400">
                        {item.brand}
                      </p>
                    )}
                    <h3 className="line-clamp-2 text-xs font-semibold text-neutral-900">
                      {item.name}
                    </h3>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1">
                    {itemColors.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-700"
                      >
                        <span
                          className="h-2 w-2 rounded-full border border-neutral-300"
                          style={{
                            backgroundColor: COLOR_SWATCHES[c] || '#ccc',
                          }}
                        />
                        {c}
                      </span>
                    ))}
                    {item.fit && (
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600">
                        {item.fit}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
