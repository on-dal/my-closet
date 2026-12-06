import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles,
  Eye,
  EyeOff,
  SlidersHorizontal,
  RotateCcw,
  Ban,
  RefreshCw,
  Move,
  Layers,
  Wand2,
} from 'lucide-react';
import { recommendBottoms } from '../utils/coordiRecommender';
import { COLOR_SWATCHES } from '../data/sampleClothes';

const DEFAULT_ADJUST = {
  overlapOffset: 0,
  outerScale: 1,
  topScale: 1,
  bottomScale: 1,
  shoesScale: 1,
};

const DEFAULT_POSITIONS = {
  outer: { x: 0, y: 0 },
  top: { x: 0, y: 0 },
  bottom: { x: 0, y: 0 },
  shoes: { x: 0, y: 0 },
};

const BACKDROPS = [
  { id: 'white', label: '화이트', className: 'bg-white' },
  { id: 'warm', label: '웜 베이지', className: 'bg-[#f6f3ee]' },
  { id: 'studio', label: '스튜디오', className: 'bg-gradient-to-b from-neutral-50 to-neutral-100' },
];

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

export default function CoordiRoomView({ clothes }) {
  const outers = useMemo(
    () => clothes.filter((c) => c.category === 'outer'),
    [clothes]
  );
  const tops = useMemo(
    () => clothes.filter((c) => c.category === 'top'),
    [clothes]
  );
  const bottoms = useMemo(
    () => clothes.filter((c) => c.category === 'bottom'),
    [clothes]
  );
  const shoesList = useMemo(
    () => clothes.filter((c) => c.category === 'shoes'),
    [clothes]
  );

  const [selectedOuterId, setSelectedOuterId] = useState(
    () => outers[0]?.id || null
  );
  const [selectedTopId, setSelectedTopId] = useState(
    () => tops[0]?.id || null
  );
  const [selectedShoesId, setSelectedShoesId] = useState(
    () => shoesList[0]?.id || null
  );

  const [hasRecommended, setHasRecommended] = useState(false);
  const [recIndex, setRecIndex] = useState(0);

  const [showOuter, setShowOuter] = useState(true);
  const [adjust, setAdjust] = useState(DEFAULT_ADJUST);
  const [positions, setPositions] = useState(DEFAULT_POSITIONS);
  const [isLayeredSpread, setIsLayeredSpread] = useState(false);
  const [blendWhiteBg, setBlendWhiteBg] = useState(false);
  const [backdropId, setBackdropId] = useState('studio');
  const [draggingLayer, setDraggingLayer] = useState(null);

  const dragRef = useRef(null);

  const selectedOuter = useMemo(
    () => outers.find((o) => o.id === selectedOuterId) || null,
    [outers, selectedOuterId]
  );

  const selectedTop = useMemo(
    () => tops.find((t) => t.id === selectedTopId) || tops[0] || null,
    [tops, selectedTopId]
  );

  const selectedShoes = useMemo(
    () => shoesList.find((s) => s.id === selectedShoesId) || null,
    [shoesList, selectedShoesId]
  );

  const recommendations = useMemo(
    () =>
      recommendBottoms({
        outer: showOuter ? selectedOuter : null,
        top: selectedTop,
        bottoms,
      }),
    [selectedOuter, showOuter, selectedTop, bottoms]
  );

  useEffect(() => {
    setRecIndex(0);
    setHasRecommended(false);
  }, [selectedOuterId, selectedTopId]);

  const currentRec = recommendations[recIndex] || null;
  const activeBottom = currentRec?.item || bottoms[0] || null;

  const handleRecommendClick = () => {
    if (recommendations.length === 0) return;
    if (!hasRecommended) {
      setHasRecommended(true);
      setRecIndex(0);
    } else {
      setRecIndex((prev) => (prev + 1) % recommendations.length);
    }
  };

  const handleToggleLayeredSpread = () => {
    setIsLayeredSpread((prev) => {
      const next = !prev;
      if (next) {
        setPositions((p) => ({
          ...p,
          outer: { x: -62, y: 6 },
          top: { x: 42, y: 0 },
          bottom: { x: 0, y: 0 },
        }));
      } else {
        setPositions(DEFAULT_POSITIONS);
      }
      return next;
    });
  };

  const handleResetAll = () => {
    setAdjust(DEFAULT_ADJUST);
    setPositions(DEFAULT_POSITIONS);
    setIsLayeredSpread(false);
  };

  const handlePointerDown = (layer, e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingLayer(layer);
    dragRef.current = {
      layer,
      startX: e.clientX,
      startY: e.clientY,
      origX: positions[layer].x,
      origY: positions[layer].y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const { layer, startX, startY, origX, origY } = dragRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    setPositions((prev) => ({
      ...prev,
      [layer]: {
        x: clamp(Math.round(origX + dx), -140, 140),
        y: clamp(Math.round(origY + dy), -140, 140),
      },
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setDraggingLayer(null);
  };

  const activeBackdropClass = blendWhiteBg
    ? 'bg-white'
    : BACKDROPS.find((b) => b.id === backdropId)?.className || 'bg-neutral-50';

  const imgEffectClass = blendWhiteBg
    ? 'mix-blend-multiply'
    : 'drop-shadow-[0_14px_18px_rgba(0,0,0,0.14)]';

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 좌측(모바일 상단): 아우터 / 상의 / 신발 선택 + 바지 추천 */}
      <div className="space-y-4 lg:col-span-5">
        {/* 1. 아우터 선택 */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">
              1. 아우터 선택
            </h2>
            <span className="text-xs text-neutral-400">선택 사항</span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedOuterId(null)}
              className={`flex w-24 shrink-0 flex-col items-center justify-center rounded-xl border p-2.5 text-center transition ${
                selectedOuterId === null
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-neutral-300'
              }`}
            >
              <Ban className="mb-1.5 h-6 w-6" />
              <span className="text-[11px] font-medium">선택 안 함</span>
            </button>

            {outers.map((item) => {
              const isSelected = selectedOuter?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedOuterId(item.id);
                    setShowOuter(true);
                  }}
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
                  <span className="text-[10px] text-neutral-400">
                    {item.color} · {item.fit}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. 상의 선택 */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">
              2. 상의 선택
            </h2>
            <span className="text-xs text-neutral-400">{tops.length}개</span>
          </div>

          {tops.length === 0 ? (
            <p className="py-4 text-center text-xs text-neutral-400">
              옷장에 등록된 상의가 없습니다.
            </p>
          ) : (
            <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {tops.map((item) => {
                const isSelected = selectedTop?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedTopId(item.id)}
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
                    <span className="text-[10px] text-neutral-400">
                      {item.color} · {item.fit}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. 신발 선택 */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">
              3. 신발 선택
            </h2>
            <span className="text-xs text-neutral-400">
              {shoesList.length}개
            </span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedShoesId(null)}
              className={`flex w-24 shrink-0 flex-col items-center justify-center rounded-xl border p-2.5 text-center transition ${
                selectedShoesId === null
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-neutral-300'
              }`}
            >
              <Ban className="mb-1.5 h-6 w-6" />
              <span className="text-[11px] font-medium">선택 안 함</span>
            </button>

            {shoesList.map((item) => {
              const isSelected = selectedShoes?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedShoesId(item.id)}
                  className={`flex w-24 shrink-0 flex-col items-center rounded-xl border p-2 text-center transition ${
                    isSelected
                      ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-12 w-14 object-contain"
                  />
                  <span className="mt-1.5 line-clamp-1 w-full text-[11px] font-medium text-neutral-800">
                    {item.name}
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    {item.brand || item.color}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 바지 코디 추천 버튼 & 추천 이유 */}
        <div className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white p-4">
          <button
            type="button"
            onClick={handleRecommendClick}
            disabled={bottoms.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40"
          >
            {hasRecommended ? (
              <RefreshCw className="h-4 w-4" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>
              {hasRecommended
                ? `다른 바지 추천 보기 (${recIndex + 1}/${recommendations.length})`
                : '바지 코디 추천'}
            </span>
          </button>

          {bottoms.length === 0 ? (
            <p className="text-center text-xs text-neutral-400">
              추천할 하의를 옷장에 먼저 추가해 주세요.
            </p>
          ) : hasRecommended && currentRec ? (
            <div className="rounded-xl border border-neutral-200/70 bg-neutral-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-neutral-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    추천 {recIndex + 1}순위
                  </span>
                  <span className="text-xs font-semibold text-neutral-900">
                    {currentRec.item.name}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                  <span
                    className="h-2 w-2 rounded-full border border-neutral-300"
                    style={{
                      backgroundColor:
                        COLOR_SWATCHES[currentRec.item.color] || '#ccc',
                    }}
                  />
                  {currentRec.item.color} · {currentRec.item.fit}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                {currentRec.reason}
              </p>
            </div>
          ) : (
            <p className="text-center text-xs text-neutral-500">
              버튼을 누르면 선택한 아우터·상의와 가장 잘 어울리는 바지를 추천합니다.
            </p>
          )}
        </div>
      </div>

      {/* 우측(모바일 하단): 정면샷 코디 프리뷰 & 미세 조정 컨트롤 */}
      <div className="space-y-4 lg:col-span-7">
        <div
          className={`overflow-hidden rounded-3xl border border-neutral-200/80 transition-colors ${activeBackdropClass}`}
        >
          {/* 상단 툴바 */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/60 bg-white/85 px-4 py-3 backdrop-blur-xs">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
              <Move className="h-3.5 w-3.5 text-neutral-400" />
              <span>옷·신발을 드래그해 자유롭게 배치</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBlendWhiteBg((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  blendWhiteBg
                    ? 'bg-indigo-600 text-white'
                    : 'border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <Wand2 className="h-3 w-3" />
                <span>흰 배경 투명화</span>
              </button>

              {selectedOuter && showOuter && (
                <button
                  type="button"
                  onClick={handleToggleLayeredSpread}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    isLayeredSpread
                      ? 'bg-neutral-900 text-white'
                      : 'border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  <span>아우터 비켜두기</span>
                </button>
              )}

              {selectedOuter && (
                <button
                  type="button"
                  onClick={() => setShowOuter((prev) => !prev)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    showOuter
                      ? 'bg-neutral-900 text-white'
                      : 'border border-neutral-300 bg-white text-neutral-600'
                  }`}
                >
                  {showOuter ? (
                    <Eye className="h-3 w-3" />
                  ) : (
                    <EyeOff className="h-3 w-3" />
                  )}
                  <span>아우터 {showOuter ? 'ON' : 'OFF'}</span>
                </button>
              )}
            </div>
          </div>

          {/* relative / absolute + z-index 드래그 가능 레이어 영역 */}
          <div className="relative mx-auto h-[560px] w-full max-w-[400px] select-none overflow-hidden sm:h-[620px]">
            {/* 신발 레이어 (z-5) */}
            {selectedShoes && (
              <div
                onPointerDown={(e) => handlePointerDown('shoes', e)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`absolute left-1/2 z-[15] flex w-[44%] touch-none justify-center ${
                  draggingLayer === 'shoes'
                    ? 'cursor-grabbing rounded-xl ring-1 ring-neutral-400/60'
                    : 'cursor-grab transition-transform duration-150'
                }`}
                style={{
                  top: `${445 + adjust.overlapOffset}px`,
                  transform: `translate(calc(-50% + ${positions.shoes.x}px), ${positions.shoes.y}px) scale(${adjust.shoesScale})`,
                  transformOrigin: 'top center',
                }}
              >
                <img
                  src={selectedShoes.imageUrl}
                  alt={selectedShoes.name}
                  draggable={false}
                  className={`pointer-events-none max-h-[105px] w-full object-contain ${imgEffectClass}`}
                />
              </div>
            )}

            {/* 하의 레이어 (z-10) */}
            {activeBottom && (
              <div
                onPointerDown={(e) => handlePointerDown('bottom', e)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`absolute left-1/2 z-10 flex w-[58%] touch-none justify-center ${
                  draggingLayer === 'bottom'
                    ? 'cursor-grabbing rounded-xl ring-1 ring-neutral-400/60'
                    : 'cursor-grab transition-transform duration-150'
                }`}
                style={{
                  top: `${210 + adjust.overlapOffset}px`,
                  transform: `translate(calc(-50% + ${positions.bottom.x}px), ${positions.bottom.y}px) scale(${adjust.bottomScale})`,
                  transformOrigin: 'top center',
                }}
              >
                <img
                  src={activeBottom.imageUrl}
                  alt={activeBottom.name}
                  draggable={false}
                  className={`pointer-events-none max-h-[250px] w-full object-contain ${imgEffectClass}`}
                />
              </div>
            )}

            {/* 상의 레이어 (z-20) */}
            {selectedTop && (
              <div
                onPointerDown={(e) => handlePointerDown('top', e)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`absolute left-1/2 z-20 flex w-[54%] touch-none justify-center ${
                  draggingLayer === 'top'
                    ? 'cursor-grabbing rounded-xl ring-1 ring-neutral-400/60'
                    : 'cursor-grab transition-transform duration-150'
                }`}
                style={{
                  top: '36px',
                  transform: `translate(calc(-50% + ${positions.top.x}px), ${positions.top.y}px) scale(${adjust.topScale})`,
                  transformOrigin: 'top center',
                }}
              >
                <img
                  src={selectedTop.imageUrl}
                  alt={selectedTop.name}
                  draggable={false}
                  className={`pointer-events-none max-h-[210px] w-full object-contain ${imgEffectClass}`}
                />
              </div>
            )}

            {/* 아우터 레이어 (z-30) */}
            {selectedOuter && showOuter && (
              <div
                onPointerDown={(e) => handlePointerDown('outer', e)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`absolute left-1/2 z-30 flex w-[62%] touch-none justify-center ${
                  draggingLayer === 'outer'
                    ? 'cursor-grabbing rounded-xl ring-1 ring-neutral-400/60'
                    : 'cursor-grab transition-transform duration-150'
                }`}
                style={{
                  top: '28px',
                  transform: `translate(calc(-50% + ${positions.outer.x}px), ${positions.outer.y}px) rotate(${
                    isLayeredSpread ? '-3deg' : '0deg'
                  }) scale(${adjust.outerScale})`,
                  transformOrigin: 'top center',
                }}
              >
                <img
                  src={selectedOuter.imageUrl}
                  alt={selectedOuter.name}
                  draggable={false}
                  className={`pointer-events-none max-h-[235px] w-full object-contain ${imgEffectClass}`}
                />
              </div>
            )}
          </div>

          {/* 하단 스튜디오 배경 선택 바 */}
          {!blendWhiteBg && (
            <div className="flex items-center justify-end gap-1.5 border-t border-neutral-200/50 bg-white/70 px-4 py-2">
              <span className="mr-1 text-[11px] text-neutral-400">배경</span>
              {BACKDROPS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setBackdropId(bg.id)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                    backdropId === bg.id
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-500 hover:bg-neutral-200/60'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 프리뷰 하단 미세 조정 컨트롤 */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>프리뷰 비율 및 위치 미세 조정</span>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-500 hover:text-neutral-900"
            >
              <RotateCcw className="h-3 w-3" />
              위치·크기 초기화
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {/* 상·하의 겹침 간격 */}
            <label className="space-y-1 sm:col-span-2">
              <div className="flex justify-between text-[11px] font-medium text-neutral-600">
                <span>상·하의 겹침 간격(세로 위치)</span>
                <span>{adjust.overlapOffset}px</span>
              </div>
              <input
                type="range"
                min={-60}
                max={60}
                step={2}
                value={adjust.overlapOffset}
                onChange={(e) =>
                  setAdjust((prev) => ({
                    ...prev,
                    overlapOffset: Number(e.target.value),
                  }))
                }
                className="w-full accent-neutral-900"
              />
            </label>

            {/* 아우터 크기 */}
            <label className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium text-neutral-600">
                <span>아우터 크기 비율</span>
                <span>{Math.round(adjust.outerScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.4}
                step={0.05}
                disabled={!selectedOuter || !showOuter}
                value={adjust.outerScale}
                onChange={(e) =>
                  setAdjust((prev) => ({
                    ...prev,
                    outerScale: Number(e.target.value),
                  }))
                }
                className="w-full accent-neutral-900 disabled:opacity-40"
              />
            </label>

            {/* 상의 크기 */}
            <label className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium text-neutral-600">
                <span>상의 크기 비율</span>
                <span>{Math.round(adjust.topScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.4}
                step={0.05}
                value={adjust.topScale}
                onChange={(e) =>
                  setAdjust((prev) => ({
                    ...prev,
                    topScale: Number(e.target.value),
                  }))
                }
                className="w-full accent-neutral-900"
              />
            </label>

            {/* 하의 크기 */}
            <label className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium text-neutral-600">
                <span>하의 크기 비율</span>
                <span>{Math.round(adjust.bottomScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.4}
                step={0.05}
                value={adjust.bottomScale}
                onChange={(e) =>
                  setAdjust((prev) => ({
                    ...prev,
                    bottomScale: Number(e.target.value),
                  }))
                }
                className="w-full accent-neutral-900"
              />
            </label>

            {/* 신발 크기 */}
            <label className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium text-neutral-600">
                <span>신발 크기 비율</span>
                <span>{Math.round(adjust.shoesScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.4}
                step={0.05}
                disabled={!selectedShoes}
                value={adjust.shoesScale}
                onChange={(e) =>
                  setAdjust((prev) => ({
                    ...prev,
                    shoesScale: Number(e.target.value),
                  }))
                }
                className="w-full accent-neutral-900 disabled:opacity-40"
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
