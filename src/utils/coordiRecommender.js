import { useState, useMemo, useRef } from 'react';
import {
  Sparkles,
  RotateCcw,
  Layers,
  LayoutGrid,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Move,
  Wand2,
} from 'lucide-react';
import { recommendBottoms } from '../utils/coordiRecommender';

const BACKDROPS = [
  { id: 'white', label: '화이트', className: 'bg-white' },
  { id: 'ivory', label: '아이보리', className: 'bg-[#f6f3ee]' },
  { id: 'concrete', label: '스튜디오', className: 'bg-neutral-100' },
];

const getPresetState = (preset, showOuter) => {
  if (preset === 'lookbook') {
    if (!showOuter) {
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

  // 'layered': 겹쳐 입기 (이너를 아우터보다 자동으로 작게 보정)
  return {
    positions: {
      outer: { x: 0, y: 10 },
      top: { x: 0, y: 30 },
      bottom: { x: 0, y: 188 },
      shoes: { x: 0, y: 394 },
    },
    scales: {
      outer: 1.12,
      top: showOuter ? 0.78 : 0.95,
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

  const [showOuter, setShowOuter] = useState(true);
  const [showShoes, setShowShoes] = useState(true);
  const [layoutPreset, setLayoutPreset] = useState('lookbook');
  const [multiplyMode, setMultiplyMode] = useState(false);
  const [backdropId, setBackdropId] = useState('ivory');
  const [showSliders, setShowSliders] = useState(false);

  const initialPreset = getPresetState('lookbook', true);
  const [positions, setPositions] = useState(initialPreset.positions);
  const [scales, setScales] = useState(initialPreset.scales);
  const [activeLayer, setActiveLayer] = useState(null);

  const [recIndex, setRecIndex] = useState(0);
  const [recReason, setRecReason] = useState('');

  const dragRef = useRef(null);

  const selectedOuter =
    outers.find((i) => i.id === selectedOuterId) || outers[0] || null;
  const selectedTop =
    tops.find((i) => i.id === selectedTopId) || tops[0] || null;
  const selectedBottom =
    bottoms.find((i) => i.id === selectedBottomId) || bottoms[0] || null;
  const selectedShoes =
    shoesList.find((i) => i.id === selectedShoesId) || shoesList[0] || null;

  const applyPreset = (preset, nextShowOuter = showOuter) => {
    setLayoutPreset(preset);
    const next = getPresetState(preset, nextShowOuter);
    setPositions(next.positions);
    setScales(next.scales);
  };

  const handleToggleOuter = () => {
    const next = !showOuter;
    setShowOuter(next);
    applyPreset(layoutPreset, next);
  };

  const handleRecommendBottom = () => {
    if (!selectedTop || bottoms.length === 0) return;

    let recs = [];
    try {
      const res = recommendBottoms(
        selectedTop,
        bottoms,
        showOuter ? selectedOuter : null
      );
      if (Array.isArray(res) && res.length > 0) recs = res;
    } catch {
      // fallback
    }

    if (recs.length === 0) {
      try {
        const res = recommendBottoms({
          top: selectedTop,
          outer: showOuter ? selectedOuter : null,
          bottoms,
        });
        if (Array.isArray(res)) recs = res;
      } catch {
        // fallback
      }
    }

    if (recs.length === 0) return;

    const target = recs[recIndex % recs.length];
    const recItem = target?.item || target?.bottom || target;
    if (recItem?.id) {
      setSelectedBottomId(recItem.id);
      setRecReason(
        target?.reason || '색상 조화와 핏 밸런스가 잘 어울리는 하의입니다.'
      );
      setRecIndex((prev) => (prev + 1) % recs.length);
    }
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

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 왼쪽: 코디 캔버스 */}
      <div className="space-y-3 lg:col-span-7">
        {/* 배치 프리셋 & 빠른 도구 */}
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
              크기 미세조절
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

        {/* 스튜디오 프리뷰 영역 */}
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveLayer(null);
          }}
          className={`relative h-[510px] w-full overflow-hidden rounded-3xl border border-neutral-200 shadow-xs transition-colors ${backdrop.className}`}
        >
          {/* 상단 배경색 & 안내 뱃지 */}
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

          {/* 4-레이어 의류 */}
          {showShoes && renderLayer('shoes', selectedShoes, 'h-24 w-40', 'z-10')}
          {renderLayer('bottom', selectedBottom, 'h-52 w-44', 'z-20')}
          {renderLayer('top', selectedTop, 'h-44 w-44', 'z-25')}
          {showOuter &&
            renderLayer('outer', selectedOuter, 'h-52 w-48', 'z-30')}
        </div>

        {/* 크기 미세조절 패널 */}
        {showSliders && (
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-4">
            {[
              { key: 'outer', label: '아우터 크기', disabled: !showOuter },
              { key: 'top', label: '상의 크기', disabled: false },
              { key: 'bottom', label: '하의 크기', disabled: false },
              { key: 'shoes', label: '신발 크기', disabled: !showShoes },
            ].map((s) => (
              <div
                key={s.key}
                className={s.disabled ? 'opacity-40' : ''}
              >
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

      {/* 오른쪽: 아이템 선택 & AI 하의 추천 */}
      <div className="space-y-4 lg:col-span-5">
        {/* 하의 자동 추천 카드 */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                어울리는 하의 추천
              </h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                선택한 상의·아우터의 색상과 핏 기준으로 추천합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRecommendBottom}
              disabled={!selectedTop || bottoms.length === 0}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-40"
            >
              <Wand2 className="h-3.5 w-3.5" />
              하의 추천
            </button>
          </div>
          {recReason && (
            <p className="mt-3 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-900">
              {recReason}
            </p>
          )}
        </div>

        {/* 아우터 선택 */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-800">
              아우터 ({outers.length})
            </span>
            <button
              type="button"
              onClick={handleToggleOuter}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                showOuter
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {showOuter ? (
                <>
                  <Eye className="h-3 w-3" /> 착용 중
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3" /> 숨김
                </>
              )}
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {outers.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedOuterId(item.id);
                  if (!showOuter) {
                    setShowOuter(true);
                    applyPreset(layoutPreset, true);
                  }
                }}
                className={`flex w-20 shrink-0 flex-col items-center rounded-xl border p-1.5 text-center transition ${
                  selectedOuter?.id === item.id && showOuter
                    ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                    : 'border-neutral-200 bg-white hover:border-neutral-300'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-14 w-14 object-contain"
                />
                <span className="mt-1 line-clamp-1 w-full text-[10px] text-neutral-700">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 상의 선택 */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="mb-2.5 text-xs font-semibold text-neutral-800">
            상의 ({tops.length})
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {tops.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedTopId(item.id);
                  setRecIndex(0);
                }}
                className={`flex w-20 shrink-0 flex-col items-center rounded-xl border p-1.5 text-center transition ${
                  selectedTop?.id === item.id
                    ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                    : 'border-neutral-200 bg-white hover:border-neutral-300'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-14 w-14 object-contain"
                />
                <span className="mt-1 line-clamp-1 w-full text-[10px] text-neutral-700">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 하의 선택 */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="mb-2.5 text-xs font-semibold text-neutral-800">
            하의 ({bottoms.length})
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {bottoms.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedBottomId(item.id)}
                className={`flex w-20 shrink-0 flex-col items-center rounded-xl border p-1.5 text-center transition ${
                  selectedBottom?.id === item.id
                    ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                    : 'border-neutral-200 bg-white hover:border-neutral-300'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-14 w-14 object-contain"
                />
                <span className="mt-1 line-clamp-1 w-full text-[10px] text-neutral-700">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 신발 선택 */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-800">
              신발 ({shoesList.length})
            </span>
            <button
              type="button"
              onClick={() => setShowShoes((p) => !p)}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                showShoes
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {showShoes ? (
                <>
                  <Eye className="h-3 w-3" /> 착용 중
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3" /> 숨김
                </>
              )}
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {shoesList.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedShoesId(item.id);
                  if (!showShoes) setShowShoes(true);
                }}
                className={`flex w-20 shrink-0 flex-col items-center rounded-xl border p-1.5 text-center transition ${
                  selectedShoes?.id === item.id && showShoes
                    ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                    : 'border-neutral-200 bg-white hover:border-neutral-300'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-14 w-14 object-contain"
                />
                <span className="mt-1 line-clamp-1 w-full text-[10px] text-neutral-700">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
