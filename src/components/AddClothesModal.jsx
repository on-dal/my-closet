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

  const [autoColor, setAutoColor] = useState('블랙');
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
      setAutoColor(editingItem.color || '블랙');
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
      setAutoColor('블랙');
      setAutoFit('레귤러');
      setShowManualOverride(false);
      setImageUrlInput('');
      setUploadedDataUrl('');
    }
  }, [isOpen, editingItem]);

  const previewUrl =
    inputMode === 'upload' ? uploadedDataUrl : imageUrlInput.trim();

  // 사진·이름·카테고리가 변경될 때만 자동 분석 실행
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
        setAutoColor(result.color);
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

      let finalColor = autoColor;
      let finalFit = autoFit;
      if (!showManualOverride && (!isEditMode || imageChanged || name.trim() !== editingItem.name)) {
        const analyzed = await analyzeClothingAttributes({
          imageUrl: finalImageUrl,
          name: name.trim(),
          category,
        });
        finalColor = analyzed.color;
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
        color: finalColor,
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
        {/* 모달 헤더 */}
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
            <div className="mt-2.5 space-
