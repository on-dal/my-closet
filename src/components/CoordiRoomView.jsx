import { useState, useMemo, useRef } from 'react';
import {
  Sparkles,
  RotateCcw,
  Layers,
  LayoutGrid,
  SlidersHorizontal,
  Move,
  Ban,
  ArrowUpDown,
} from 'lucide-react';
import { recommendCategoryItem } from '../utils/coordiRecommender';

const BACKDROPS = [
  { id: 'white', label: '화이트', className: 'bg-white' },
  { id: 'ivory', label: '아이보리', className: 'bg-[#f6f3ee]' },
  { id: 'concrete', label: '스튜디오', className: 'bg-neutral-100' },
];

const SORT_OPTIONS = [
  { id: 'default', label: '기본순' },
  { id: 'color', label: '색상순' },
  { id: 'name', label: '이름순' },
  { id: 'brand', label: '브랜드순' },
];

const sortItems = (list, sortBy) => {
  const arr = [...list];
  if (sortBy === 'color') {
    return arr.sort((a, b) =>
      (a.color || '').localeCompare(b.color || '', 'ko')
    );
  }
  if (sortBy === 'name') {
    return arr.sort((a, b) =>
      (a.name || '').localeCompare(b.name || '', 'ko')
    );
  }
  if (sortBy === 'brand') {
    return arr.sort((a, b) => {
      const ba = (a.brand || '').trim();
      const bb = (b.brand || '').trim();
      if (!ba && !bb) return (a.name || '').localeCompare(b.name || '', 'ko');
      if (!ba) return 1;
      if (!bb) return -1;
      return ba.localeCompare(bb, 'ko');
    });
  }
  return arr;
};

const getPresetState = (preset, hasOuter) => {
  if (preset === 'lookbook') {
    if (!hasOuter) {
      return {
        positions: {
          outer: { x: -95, y: 12 },
          top: { x: 0, y: 16 },
          bottom: { x: 0, y: 185 },
          shoes: { x: 0, y: 392 },
        },
        scales: { outer: 1.0, top: 0.95, bottom: 1.05, shoes: 0.85 },
      };
    }
    return {
      positions: {
        outer: { x: -96, y: 36 },
        top: { x: 76, y: 14 },
        bottom: { x: 76, y: 184 },
        shoes: { x: 76, y: 392 },
      },
      scales: { outer: 1.05, top: 0.88, bottom: 1.02, shoes: 0.82 },
    };
  }

  if (preset === 'spread') {
    return {
      positions: {
        outer: { x: -42, y: 18 },
        top: { x: 34, y: 26 },
        bottom: { x: 0, y: 192 },
        shoes: { x: 0, y: 398 },
      },
      scales: { outer: 1.02, top: 0.88, bottom: 1.04, shoes: 0.84 },
    };
  }

  return {
    positions: {
      outer: { x: 0, y: 10 },
      top: { x: 0, y: 30 },
      bottom: { x: 0, y: 188 },
      shoes: { x: 0, y: 394 },
    },
    scales: {
      outer: 1.12,
      top: hasOuter ? 0.78 : 0.95,
      bottom: 1.04,
      shoes: 0.84,
    },
  };
};

export default function CoordiRoomView({ items, clothes }) {
  const allItems = items || clothes || [];

  const outers = useMemo(
    () => allItems.filter((i) => i.category === 'outer'),
    [allItems]
  );
  const tops = useMemo(
    () => allItems.filter((i) => i.category === 'top'),
    [allItems]
  );
  const bottoms = useMemo(
    () => allItems.filter((i) => i.category === 'bottom'),
    [allItems]
  );
  const shoesList = useMemo(
    () => allItems.filter((i) => i.category === 'shoes'),
    [allItems]
  );

  // '' 이면 선택 안 함 (아우터, 신발 지원)
  const [selectedOuterId, setSelectedOuterId] = useState(
    () => outers[0]?.id || ''
  );
  const [selectedTopId, setSelectedTopId] = useState(() => tops[0]?.id || '');
  const [selectedBottomId, setSelectedBottomId] = useState(
    () => bottoms[0]?.id || ''
  );
  const [selectedShoesId, setSelectedShoesId] = useState(
    () => shoesList[0]?.id || ''
  );

  // 각 카테고리별 정렬 상태
  const [sorts, setSorts] = useState({
    outer: 'default',
    top: 'default',
    bottom: 'default',
    shoes: 'default',
  });

  // 각 카테고리별 AI 추천 순환 인덱스 & 이유
  const [recIndices, setRecIndices] = useState({
    outer: 0,
    top: 0,
    bottom: 0,
    shoes: 0,
  });
  const [recReasons, setRecReasons] = useState({
    outer: '',
    top: '',
    bottom: '',
    shoes: '',
  });

  const [layoutPreset, setLayoutPreset] = useState('lookbook');
  const [multiplyMode, setMultiplyMode] = useState(false);
  const [backdropId, setBackdropId] = useState('ivory');
  const [showSliders, setShowSliders] = useState(false);

  const initialPreset = getPresetState('lookbook', Boolean(outers[0]));
  const [positions, setPositions] = useState(initialPreset.positions);
  const [scales, setScales] = useState(initialPreset.scales);
  const [activeLayer, setActiveLayer] = useState(null);

  const dragRef = useRef(null);

  const selectedOuter = selectedOuterId
    ? outers.find((i) => i.id === selectedOuterId) || null
    : null;
  const selectedTop =
    tops.find((i) => i.id === selectedTopId) || tops[0] || null;
  const selectedBottom =
    bottoms.find((i) => i.id === selectedBottomId) || bottoms[0] || null;
  const selectedShoes = selectedShoesId
    ? shoesList.find((i) => i.id === selectedShoesId) || null
    : null;

  const sortedOuters = useMemo(
    () => sortItems(outers, sorts.outer),
    [outers, sorts.outer]
  );
  const sortedTops = useMemo(
    () => sortItems(tops, sorts.top),
    [tops, sorts.top]
  );
  const sortedBottoms = useMemo(
    () => sortItems(bottoms, sorts.bottom),
    [bottoms, sorts.bottom]
  );
  const sortedShoes = useMemo(
    () => sortItems(shoesList, sorts.shoes),
    [shoesList, sorts.shoes]
  );

  const applyPreset = (preset, hasOuter = Boolean(selectedOuter)) => {
    setLayoutPreset(preset);
    const next = getPresetState(preset, hasOuter);
    setPositions(next.positions);
    setScales(next.scales);
  };

  const handleSelectOuter = (id) => {
    const prevHasOuter = Boolean(selectedOuterId);
    const nextHasOuter = Boolean(id);
    setSelectedOuterId(id);
    if (prevHasOuter !== nextHasOuter) {
      applyPreset(layoutPreset, nextHasOuter);
    }
  };

  // 누른 카테고리만 AI 추천으로 변경
  const handleRecommendCategory = (catKey) => {
    const poolMap = {
      outer: outers,
      top: tops,
      bottom: bottoms,
      shoes: shoesList,
    };
    const candidates = poolMap[catKey] || [];
    if (candidates.length === 0) return;

    const currentOutfit = {
      outer: selectedOuter,
      top: selectedTop,
      bottom: selectedBottom,
      shoes: selectedShoes,
    };

    const ranked = recommendCategoryItem(catKey, candidates, currentOutfit);
    if (ranked.length === 0) return;

    const currentId = currentOutfit[catKey]?.id;
    let nextIdx = recIndices[catKey] % ranked.length;
    if (ranked.length > 1 && ranked[nextIdx].item.id === currentId) {
      nextIdx = (nextIdx + 1) % ranked.length;
    }

    const picked = ranked[nextIdx];
    if (catKey === 'outer') handleSelectOuter(picked.item.id);
    if (catKey === 'top') setSelectedTopId(picked.item.id);
    if (catKey === 'bottom') setSelectedBottomId(picked.item.id);
    if (catKey === 'shoes') setSelectedShoesId(picked.item.id);

    setRecIndices((prev) => ({
      ...prev,
      [catKey]: (nextIdx + 1) % ranked.length,
    }));
    setRecReasons((prev) => ({
      ...prev,
      [catKey]: picked.reason,
    }));
  };

  const handlePointerDown = (e, layerKey) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setActiveLayer(layerKey);
    dragRef.current = {
      layerKey,
      startX: e.clientX,
      startY: e.clientY,
      originX: positions[layerKey].x,
      originY: positions[layerKey].y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const { layerKey, startX, startY, originX, originY } = dragRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    setPositions((prev) => ({
      ...prev,
      [layerKey]: {
        x: Math.round(originX + dx),
        y: Math.round(originY + dy),
      },
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const backdrop =
    BACKDROPS.find((b) => b.id === backdropId) || BACKDROPS[1];

  const renderLayer = (layerKey, item, boxClass, zClass) => {
    if (!item) return null;
    const pos = positions[layerKey];
    const scale = scales[layerKey];
    const isActive = activeLayer === layerKey;

    return (
      <div
        key={layerKey}
        onPointerDown={(e) => handlePointerDown(e, layerKey)}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          transform: `translate(calc(-50% + ${pos.x}px), ${pos.y}px) scale(${scale})`,
          transformOrigin: 'top center',
        }}
        className={`absolute left-1/2 top-0 flex cursor-grab items-center justify-center touch-none select-none active:cursor-grabbing ${boxClass} ${zClass} ${
          isActive
            ? 'rounded-xl ring-1 ring-neutral-400/60 ring-offset-2 ring-offset-transparent'
            : ''
        }`}
      >
        <img
          src={item.imageUrl}
          alt={item.name}
          draggable={false}
          className={`max-h-full max-w-full object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.14)] ${
            multiplyMode ? 'mix-blend-multiply' : ''
          }`}
        />
      </div>
    );
  };

  const renderSelectorSection = ({
    stepNum,
    title,
    catKey,
    list,
    selectedId,
    onSelect,
    allowNone = false,
  }) => (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-neutral-900">
            {stepNum}. {title}
          </h3>
          <span className="text-xs text-neutral-400">{list.length}개</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* 정렬 선택 */}
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2 h-3 w-3 text-neutral-400" />
            <select
              value={sorts[catKey]}
              onChange={(e) =>
                setSorts((prev) => ({ ...prev, [catKey]: e.target.value }))
              }
              className="rounded-lg border border-neutral-200 bg-neutral-50 py-1 pl-6 pr-2 text-[11px] font-medium text-neutral-700 outline-none hover:border-neutral-300"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* 해당 카테고리 전용 AI 코디 추천 버튼 */}
          <button
            type="button"
            onClick={() => handleRecommendCategory(catKey)}
            disabled={list.length === 0}
            className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            <Sparkles className="h-3 w-3 text-amber-300" />
            AI 코디 추천
          </button>
        </div>
      </div>

      {recReasons[catKey] && (
        <p className="mb-2.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-[11px] font-medium text-indigo-900">
          AI 추천: {recReasons[catKey]}
        </p>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {allowNone && (
          <button
            type="button"
            onClick={() => onSelect('')}
            className={`flex w-24 shrink-0 flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
              !selectedId
                ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                : 'border-neutral-200 bg-white text-neutral-400 hover:border-neutral-300'
            }`}
          >
            <Ban className="mb-1.5 h-6 w-6 text-neutral-400" />
            <span className="text-[11px] font-medium text-neutral-600">
              선택 안 함
            </span>
          </button>
        )}

        {list.map((item) => {
          const isSelected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`flex w-24 shrink-0 flex-col items-center rounded-xl border p-2 text-center transition ${
                isSelected
                  ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
              }`}
            >
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-14 w-14 object-contain"
              />
              <span className="mt-1.5 line-clamp-1 w-full text-[11px] font-medium text-neutral-800">
                {item.name}
              </span>
              <span className="mt-0.5 line-clamp-1 w-full text-[10px] text-neutral-400">
                {item.brand || `${item.color} · ${item.fit}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 왼쪽: 코디 캔버스 */}
      <div className="space-y-3 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-neutral-200 bg-white p-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('lookbook')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                layoutPreset === 'lookbook'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              룩북 배치
            </button>
            <button
              type="button"
              onClick={() => applyPreset('layered')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                layoutPreset === 'layered'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              겹쳐 입기
            </button>
            <button
              type="button"
              onClick={() => applyPreset('spread')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                layoutPreset === 'spread'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <Move className="h-3.5 w-3.5" />
              살짝 비켜두기
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMultiplyMode((p) => !p)}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition ${
                multiplyMode
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              흰 배경 투명화
            </button>
            <button
              type="button"
              onClick={() => setShowSliders((p) => !p)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition ${
                showSliders
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              크기
            </button>
            <button
              type="button"
              onClick={() => applyPreset(layoutPreset)}
              title="위치·크기 초기화"
              className="rounded-xl border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveLayer(null);
          }}
          className={`relative h-[510px] w-full overflow-hidden rounded-3xl border border-neutral-200 shadow-xs transition-colors ${backdrop.className}`}
        >
          <div className="pointer-events-auto absolute left-3 top-3 z-40 flex items-center gap-1 rounded-full bg-white/85 p-1 shadow-xs backdrop-blur-xs">
            {BACKDROPS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBackdropId(b.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  backdropId === b.id
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <span className="pointer-events-none absolute right-3 top-3.5 z-40 rounded-full bg-white/80 px-2.5 py-1 text-[11px] text-neutral-500 backdrop-blur-xs">
            옷을 드래그해 위치 조정
          </span>

          {renderLayer('shoes', selectedShoes, 'h-24 w-40', 'z-10')}
          {renderLayer('bottom', selectedBottom, 'h-52 w-44', 'z-20')}
          {renderLayer('top', selectedTop, 'h-44 w-44', 'z-25')}
          {renderLayer('outer', selectedOuter, 'h-52 w-48', 'z-30')}
        </div>

        {showSliders && (
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-4">
            {[
              { key: 'outer', label: '아우터', disabled: !selectedOuter },
              { key: 'top', label: '상의', disabled: !selectedTop },
              { key: 'bottom', label: '하의', disabled: !selectedBottom },
              { key: 'shoes', label: '신발', disabled: !selectedShoes },
            ].map((s) => (
              <div key={s.key} className={s.disabled ? 'opacity-40' : ''}>
                <div className="mb-1 flex justify-between text-[11px] font-medium text-neutral-600">
                  <span>{s.label}</span>
                  <span>{Math.round(scales[s.key] * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.55"
                  max="1.45"
                  step="0.02"
                  disabled={s.disabled}
                  value={scales[s.key]}
                  onChange={(e) =>
                    setScales((prev) => ({
                      ...prev,
                      [s.key]: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full accent-neutral-900"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 오른쪽: 4개 카테고리 선택 + 개별 AI 추천 + 개별 정렬 */}
      <div className="space-y-3.5 lg:col-span-6">
        {renderSelectorSection({
          stepNum: 1,
          title: '아우터 선택',
          catKey: 'outer',
          list: sortedOuters,
          selectedId: selectedOuter?.id || '',
          onSelect: handleSelectOuter,
          allowNone: true,
        })}

        {renderSelectorSection({
          stepNum: 2,
          title: '상의 선택',
          catKey: 'top',
          list: sortedTops,
          selectedId: selectedTop?.id || '',
          onSelect: setSelectedTopId,
          allowNone: false,
        })}

        {renderSelectorSection({
          stepNum: 3,
          title: '하의 선택',
          catKey: 'bottom',
          list: sortedBottoms,
          selectedId: selectedBottom?.id || '',
          onSelect: setSelectedBottomId,
          allowNone: false,
        })}

        {renderSelectorSection({
          stepNum: 4,
          title: '신발 선택',
          catKey: 'shoes',
          list: sortedShoes,
          selectedId: selectedShoes?.id || '',
          onSelect: setSelectedShoesId,
          allowNone: true,
        })}
      </div>
    </div>
  );
}
