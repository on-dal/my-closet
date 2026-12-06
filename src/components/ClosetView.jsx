import { useState } from 'react';
import { Plus, Trash2, Pencil, RotateCcw, Shirt } from 'lucide-react';
import { CATEGORIES, COLOR_SWATCHES } from '../data/sampleClothes';

const CATEGORY_LABEL = {
  outer: '아우터',
  top: '상의',
  bottom: '하의',
  shoes: '신발',
};

export default function ClosetView({
  clothes,
  onEdit,
  onDelete,
  onOpenAddModal,
  onResetSamples,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filtered =
    selectedCategory === 'all'
      ? clothes
      : clothes.filter((item) => item.category === selectedCategory);

  return (
    <section className="space-y-6">
      {/* 상단 필터 및 요약 바 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto py-0.5 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? clothes.length
                : clothes.filter((c) => c.category === cat.id).length;
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs ${
                    isActive ? 'text-neutral-300' : 'text-neutral-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onResetSamples}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-neutral-800"
          title="내 기본 옷장 데이터로 복원"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>샘플 복원</span>
        </button>
      </div>

      {/* 옷 카드 그리드 (모바일 2열, PC 4열) */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
            <Shirt className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-neutral-700">
            등록된 아이템이 없습니다.
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            우측 상단 또는 아래 버튼을 눌러 첫 아이템을 추가해 보세요.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
          >
            <Plus className="h-4 w-4" />
            옷 추가하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {filtered.map((item) => {
            const itemColors =
              Array.isArray(item.colors) && item.colors.length > 0
                ? item.colors
                : [item.color].filter(Boolean);

            return (
              <article
                key={item.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white transition hover:border-neutral-300 hover:shadow-sm"
              >
                {/* 우측 상단 편집 + 삭제 버튼 */}
                <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onEdit) onEdit(item);
                    }}
                    aria-label={`${item.name} 편집`}
                    title="옷 편집"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white/95 text-neutral-600 shadow-xs transition hover:bg-neutral-900 hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onDelete) onDelete(item.id);
                    }}
                    aria-label={`${item.name} 삭제`}
                    title="옷 삭제"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white/95 text-neutral-500 shadow-xs transition hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* 이미지 영역 */}
                <div className="flex aspect-square items-center justify-center bg-neutral-50/80 p-4">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                </div>

                {/* 정보 영역 */}
                <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-400">
                      <span>{CATEGORY_LABEL[item.category]}</span>
                      {item.brand && (
                        <>
                          <span>·</span>
                          <span className="truncate text-neutral-500">
                            {item.brand}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-0.5 line-clamp-1 text-sm font-semibold text-neutral-900">
                      {item.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {itemColors.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700"
                      >
                        <span
                          className="h-2 w-2 rounded-full border border-neutral-300"
                          style={{
                            backgroundColor: COLOR_SWATCHES[c] || '#d4d4d4',
                          }}
                        />
                        {c}
                      </span>
                    ))}
                    <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                      {item.fit}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
