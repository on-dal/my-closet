export const DEFAULT_COLOR_PALETTE = [
  { name: '블랙', hex: '#1c1917' },
  { name: '화이트', hex: '#ffffff' },
  { name: '아이보리', hex: '#f7f3e8' },
  { name: '오트밀', hex: '#e5dfd3' },
  { name: '그레이', hex: '#9ca3af' },
  { name: '차콜', hex: '#3f434a' },
  { name: '네이비', hex: '#1e3a5f' },
  { name: '카키', hex: '#5c6b53' },
  { name: '브라운', hex: '#6b4c3b' },
  { name: '베이지', hex: '#d6c6b2' },
  { name: '데님', hex: '#3b5b8a' },
];

const COLOR_PALETTE_STORAGE_KEY = 'digital_closet_colors_v1';

export const COLORS = DEFAULT_COLOR_PALETTE.map((c) => c.name);

export const FITS = ['슬림', '레귤러', '와이드'];

export const COLOR_SWATCHES = Object.fromEntries(
  DEFAULT_COLOR_PALETTE.map((c) => [c.name, c.hex])
);

export const loadColorPalette = () => {
  try {
    const raw = localStorage.getItem(COLOR_PALETTE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        parsed.forEach((c) => {
          if (c?.name && c?.hex) COLOR_SWATCHES[c.name] = c.hex;
        });
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return [...DEFAULT_COLOR_PALETTE];
};

export const saveColorPalette = (palette) => {
  palette.forEach((c) => {
    if (c?.name && c?.hex) COLOR_SWATCHES[c.name] = c.hex;
  });
  try {
    localStorage.setItem(COLOR_PALETTE_STORAGE_KEY, JSON.stringify(palette));
  } catch {
    // ignore storage errors
  }
};

// 앱 최초 로드 시 저장된 커스텀 색상 스와치 동기화
loadColorPalette();
