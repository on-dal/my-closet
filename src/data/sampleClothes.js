export const CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: 'outer', label: '아우터' },
  { id: 'top', label: '상의' },
  { id: 'bottom', label: '하의' },
];

export const COLORS = [
  '블랙',
  '화이트',
  '그레이',
  '네이비',
  '카키',
  '브라운',
  '베이지',
  '데님',
];

export const FITS = ['슬림', '레귤러', '와이드'];

export const COLOR_SWATCHES = {
  블랙: '#1c1917',
  화이트: '#ffffff',
  그레이: '#9ca3af',
  네이비: '#1e3a5f',
  카키: '#5c6b53',
  브라운: '#6b4c3b',
  베이지: '#d6c6b2',
  데님: '#3b5b8a',
};

const toSvgDataUrl = (svg) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

// 앞면이 열려 있어 코디 룸에서 이너 상의가 자연스럽게 보이는 아우터 SVG
const createOuterSvg = (fill, stroke, accent) =>
  toSvgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 260" fill="none">
      <path d="M72 28 L40 52 L16 146 L48 156 L62 94 L62 232 L106 232 L106 72 L96 28 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M168 28 L200 52 L224 146 L192 156 L178 94 L178 232 L134 232 L134 72 L144 28 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M96 28 L106 86 L86 78 L78 36 Z" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <path d="M144 28 L134 86 L154 78 L162 36 Z" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <rect x="68" y="156" width="28" height="22" rx="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <rect x="144" y="156" width="28" height="22" rx="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
    </svg>
  `);

const createTopSvg = (fill, stroke, isLongSleeve = false, hasCollar = false) =>
  toSvgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="none">
      ${
        isLongSleeve
          ? `<path d="M84 30 Q120 48 156 30 L194 48 L220 148 L190 156 L172 92 L172 214 L68 214 L68 92 L50 156 L20 148 L46 48 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`
          : `<path d="M84 32 Q120 52 156 32 L196 52 L214 102 L182 114 L170 86 L170 214 L70 214 L70 86 L58 114 L26 102 L44 52 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`
      }
      <path d="M84 32 Q120 58 156 32" stroke="${stroke}" stroke-width="3" fill="none"/>
      ${
        hasCollar
          ? `<path d="M84 30 L114 54 L120 42 L126 54 L156 30" stroke="${stroke}" stroke-width="2.5" fill="${fill}"/>
             <line x1="120" y1="48" x2="120" y2="212" stroke="${stroke}" stroke-width="2" stroke-dasharray="4 6"/>`
          : ''
      }
    </svg>
  `);

const createBottomSvg = (fill, stroke, widthType = 'regular') => {
  const legOuter = widthType === 'wide' ? 42 : widthType === 'slim' ? 66 : 54;
  const legInner = widthType === 'wide' ? 112 : widthType === 'slim' ? 114 : 113;
  return toSvgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" fill="none">
      <path d="M64 16 L176 16 L${240 - legOuter} 262 L${240 - legInner} 262 L120 104 L${legInner} 262 L${legOuter} 262 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="64" y1="34" x2="176" y2="34" stroke="${stroke}" stroke-width="2.5"/>
      <line x1="120" y1="16" x2="120" y2="74" stroke="${stroke}" stroke-width="2"/>
      <circle cx="120" cy="25" r="3" fill="${stroke}"/>
    </svg>
  `);
};

export const SAMPLE_CLOTHES = [
  {
    id: 'sample-outer-1',
    name: '블랙 울 블레이저',
    category: 'outer',
    color: '블랙',
    fit: '레귤러',
    imageUrl: createOuterSvg('#262626', '#111111', '#383838'),
    createdAt: 1700000001000,
  },
  {
    id: 'sample-outer-2',
    name: '카키 필드 자켓',
    category: 'outer',
    color: '카키',
    fit: '와이드',
    imageUrl: createOuterSvg('#5f6d54', '#3d4736', '#4f5c45'),
    createdAt: 1700000002000,
  },
  {
    id: 'sample-top-1',
    name: '화이트 헤비 코튼 티셔츠',
    category: 'top',
    color: '화이트',
    fit: '레귤러',
    imageUrl: createTopSvg('#fafafa', '#d4d4d8', false, false),
    createdAt: 1700000003000,
  },
  {
    id: 'sample-top-2',
    name: '네이비 옥스포드 셔츠',
    category: 'top',
    color: '네이비',
    fit: '레귤러',
    imageUrl: createTopSvg('#223a5e', '#15253d', true, true),
    createdAt: 1700000004000,
  },
  {
    id: 'sample-top-3',
    name: '그레이 크루넥 니트',
    category: 'top',
    color: '그레이',
    fit: '와이드',
    imageUrl: createTopSvg('#a3a3a3', '#737373', true, false),
    createdAt: 1700000005000,
  },
  {
    id: 'sample-bottom-1',
    name: '베이지 와이드 치노 팬츠',
    category: 'bottom',
    color: '베이지',
    fit: '와이드',
    imageUrl: createBottomSvg('#d6c6b2', '#a89680', 'wide'),
    createdAt: 1700000006000,
  },
  {
    id: 'sample-bottom-2',
    name: '인디고 스트레이트 데님',
    category: 'bottom',
    color: '데님',
    fit: '레귤러',
    imageUrl: createBottomSvg('#3c5c8a', '#263d5e', 'regular'),
    createdAt: 1700000007000,
  },
  {
    id: 'sample-bottom-3',
    name: '블랙 슬림 슬랙스',
    category: 'bottom',
    color: '블랙',
    fit: '슬림',
    imageUrl: createBottomSvg('#222222', '#0a0a0a', 'slim'),
    createdAt: 1700000008000,
  },
];