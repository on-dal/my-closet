import { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  Sparkles,
  Key,
  Loader2,
  Image as ImageIcon,
  Wand2,
} from 'lucide-react';
import { COLORS, FITS, COLOR_SWATCHES } from '../data/sampleClothes';
import {
  resizeImageFile,
  removeBackground,
  analyzeClothingAttributes,
} from '../utils/imageProcessor';
import { getRemoveBgApiKey, setRemoveBgApiKey } from '../utils/storage';

export default function AddClothesModal({
  isOpen,
  onClose,
  onSave,
  editingItem = null,
}) {
  const isEditMode = Boolean(editingItem);

  const [inputMode, setInputMode] = useState('upload');
  const [brand, setBrand] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('top');

  // 다중 색상 배열 상태
  const [selectedColors, setSelectedColors] = useState(['블랙']);
  const [autoFit, setAutoFit] = useState('레귤러');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showManualOverride, setShowManualOverride] = useState(false);

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedDataUrl, setUploadedDataUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [apiKey, setApiKey] = useState(() => getRemoveBgApiKey());
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [useRemoveBg, setUseRemoveBg] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingItem) {
      setBrand(editingItem.brand || '');
      setName(editingItem.name || '');
      setCategory(editingItem.category || 'top');

      const initColors =
        Array.isArray(editingItem.colors) && editingItem.colors.length > 0
          ? editingItem.colors
          : [editingItem.color || '블랙'];
      setSelectedColors(initColors);
      setAutoFit(editingItem.fit || '레귤러');
      setShowManualOverride(false);

      if (editingItem.imageUrl?.startsWith('data:')) {
        setInputMode('upload');
        setUploadedDataUrl(editingItem.imageUrl);
        setImageUrlInput('');
      } else {
        setInputMode('url');
        setImageUrlInput(editingItem.imageUrl || '');
        setUploadedDataUrl('');
      }
    } else {
      setInputMode('upload');
      setBrand('');
      setName('');
      setCategory('top');
      setSelectedColors(['블랙']);
      setAutoFit('레귤러');
      setShowManualOverride(false);
      setImageUrlInput('');
      setUploadedDataUrl('');
    }
  }, [isOpen, editingItem]);

  const previewUrl =
    inputMode === 'upload' ? uploadedDataUrl : imageUrlInput.trim();

  useEffect(() => {
    if (!isOpen || showManualOverride) return;
    if (!previewUrl && !name.trim()) return;
    if (
      isEditMode &&
      previewUrl === (editingItem?.imageUrl || '') &&
      name === (editingItem?.name || '') &&
      category === (editingItem?.category || 'top')
    ) {
      return;
    }

    let cancelled = false;
    setIsAnalyzing(true);
    const timer = setTimeout(async () => {
      const result = await analyzeClothingAttributes({
        imageUrl: previewUrl,
        name,
        category,
      });
      if (!cancelled) {
        setSelectedColors(result.colors || [result.color]);
        setAutoFit(result.fit);
        setIsAnalyzing(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, isEditMode, editingItem, previewUrl, name, category, showManualOverride]);

  if (!isOpen) return null;

  // 다중 색상 토글 (최소 1개는 유지)
  const handleToggleColor = (c) => {
    setSelectedColors((prev) => {
      if (prev.includes(c)) {
        return prev.length > 1 ? prev.filter((item) => item !== c) : prev;
      }
      return [...prev, c];
    });
  };

  const handleFileProcess = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('이미지 파일(JPG, PNG, WebP 등)만 업로드할 수 있습니다.');
      return;
    }
    setErrorMsg('');
    try {
      const resized = await resizeImageFile(file, 800);
      setUploadedDataUrl(resized);
    } catch (err) {
      setErrorMsg(err.message || '이미지 처리 중 오류가 발생했습니다.');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileProcess(file);
  };

  const handleApiKeyChange = (val) => {
    setApiKey(val);
    setRemoveBgApiKey(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('아이템 이름을 입력해 주세요.');
      return;
    }
    if (!previewUrl) {
      setErrorMsg(
        inputMode === 'upload'
          ? '옷 사진을 업로드해 주세요.'
          : '이미지 링크(URL)를 입력해 주세요.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      let finalImageUrl = previewUrl;
      let statusNote = '';

      const imageChanged = !isEditMode || previewUrl !== editingItem.imageUrl;
      if (imageChanged && useRemoveBg && apiKey.trim()) {
        const result = await removeBackground(previewUrl, apiKey);
        finalImageUrl = result.imageUrl;
        statusNote = result.reason;
      }

      let finalColors = selectedColors;
      let finalFit = autoFit;
      if (
        !showManualOverride &&
        (!isEditMode || imageChanged || name.trim() !== editingItem.name)
      ) {
        const analyzed = await analyzeClothingAttributes({
          imageUrl: finalImageUrl,
          name: name.trim(),
          category,
        });
        finalColors = analyzed.colors || [analyzed.color];
        finalFit = analyzed.fit;
      }

      const itemPayload = {
        id: isEditMode
          ? editingItem.id
          : typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `item-${Date.now()}`,
        brand: brand.trim(),
        name: name.trim(),
        category,
        color: finalColors[0],
        colors: finalColors,
        fit: finalFit,
        imageUrl: finalImageUrl,
        createdAt: isEditMode ? editingItem.createdAt : Date.now(),
      };

      await onSave(itemPayload, isEditMode, statusNote);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || '저장에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-lg font-semibold text-neutral-900">
            {isEditMode ? '옷 편집' : '새 옷 등록'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* remove.bg API 키 설정 영역 */}
        <div className="mb-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={useRemoveBg}
                onChange={(e) => setUseRemoveBg(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 accent-neutral-900"
              />
              <Sparkles className="h-3.5 w-3.5 text-neutral-600" />
              <span>배경 제거(remove.bg) 자동 적용</span>
            </label>

            <button
              type="button"
              onClick={() => setShowKeyInput((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-neutral-600 hover:bg-neutral-200/60"
            >
              <Key className="h-3 w-3" />
              <span>{apiKey ? 'API 키 설정됨' : 'API 키 입력'}</span>
            </button>
          </div>

          {showKeyInput && (
            <div className="mt-2.5 space-y-1.5">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder="remove.bg API 키 입력 (브라우저 localStorage에 저장)"
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-800 outline-none focus:border-neutral-900"
              />
              <p className="text-[11px] text-neutral-500">
                키가 비어 있거나 호출에 실패해도 에러 없이 원본 이미지로 저장됩니다.
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 이미지 입력 방식 탭 */}
          <div className="grid grid-cols-2 rounded-xl bg-neutral-100 p-1">
            <button
              type="button"
              onClick={() => setInputMode('upload')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${
                inputMode === 'upload'
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              사진 업로드
            </button>
            <button
              type="button"
              onClick={() => setInputMode('url')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${
                inputMode === 'url'
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <LinkIcon className="h-3.5 w-3.5" />
              이미지 링크(URL)
            </button>
          </div>

          {inputMode === 'upload' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
                isDragging
                  ? 'border-neutral-900 bg-neutral-100'
                  : 'border-neutral-200 bg-neutral-50/70 hover:border-neutral-300'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileProcess(e.target.files?.[0])}
              />
              {uploadedDataUrl ? (
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={uploadedDataUrl}
                    alt="업로드 미리보기"
                    className="h-36 w-36 object-contain"
                  />
                  <span className="text-xs text-neutral-500">
                    클릭하거나 새 파일을 드래그해 변경 (800px 이하 자동 최적화)
                  </span>
                </div>
              ) : (
                <>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-500 shadow-xs">
                    <Upload className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-medium text-neutral-700">
                    사진을 드래그 앤 드롭하거나 클릭해 선택하세요
                  </p>
                  <p className="mt-1 text-[11px] text-neutral-400">
                    최대 너비 800px로 자동 리사이징되어 IndexedDB에 저장됩니다
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://example.com/clothes.png"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
              />
              <div className="flex h-36 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
                {imageUrlInput.trim() ? (
                  <img
                    src={imageUrlInput.trim()}
                    alt="URL 미리보기"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-neutral-400">
                    <ImageIcon className="h-6 w-6" />
                    <span className="text-xs">
                      이미지 링크를 입력하면 미리보기가 표시됩니다
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 브랜드 & 아이템 이름 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                브랜드 <span className="text-neutral-400">(선택)</span>
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="예: 뉴발란스, 칼하트"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                아이템 이름 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 스트라이프 럭비 티셔츠 (네이비·아이보리)"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          {/* 카테고리 선택 */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              카테고리
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'outer', label: '아우터' },
                { id: 'top', label: '상의' },
                { id: 'bottom', label: '하의' },
                { id: 'shoes', label: '신발' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-xl border py-2 text-xs font-medium transition ${
                    category === cat.id
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 다중 색상 · 핏 자동 판단 & 직접 수정 */}
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                <Wand2 className="h-3.5 w-3.5 text-indigo-600" />
                <span>
                  {isAnalyzing
                    ? '사진·이름에서 색상과 핏 분석 중...'
                    : '색상 · 핏 자동 판단 결과'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowManualOverride((prev) => !prev)}
                className="text-[11px] font-medium text-neutral-500 underline hover:text-neutral-900"
              >
                {showManualOverride ? '자동 판단으로 되돌리기' : '색상·핏 직접 수정'}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {selectedColors.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold text-neutral-800"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-neutral-300"
                    style={{ backgroundColor: COLOR_SWATCHES[c] || '#ccc' }}
                  />
                  {c}
                </span>
              ))}
              <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold text-neutral-800">
                {autoFit} 핏
              </span>
            </div>

            {showManualOverride && (
              <div className="mt-3 space-y-3 border-t border-neutral-200 pt-3">
                <div>
                  <p className="mb-1.5 text-[11px] text-neutral-500">
                    색상 (여러 개 중복 선택 가능)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLORS.map((c) => {
                      const active = selectedColors.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleToggleColor(c)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                            active
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                          }`}
                        >
                          <span
                            className="h-2 w-2 rounded-full border border-neutral-300"
                            style={{ backgroundColor: COLOR_SWATCHES[c] }}
                          />
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] text-neutral-500">핏</p>
                  <div className="flex gap-1.5">
                    {FITS.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setAutoFit(f)}
                        className={`rounded-full border px-3 py-1 text-[11px] font-medium ${
                          autoFit === f
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">
              {errorMsg}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting
                ? '처리 중...'
                : isEditMode
                  ? '수정 완료'
                  : '옷장에 저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
