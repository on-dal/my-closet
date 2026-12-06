export const CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: 'outer', label: '아우터' },
  { id: 'top', label: '상의' },
  { id: 'bottom', label: '하의' },
  { id: 'shoes', label: '신발' },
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

const createBottomSvg = (fill, stroke, widthType = 'wide', isShorts = false) => {
  const bottomY = isShorts ? 168 : 262;
  const legOuter = widthType === 'wide' ? 40 : widthType === 'slim' ? 66 : 54;
  const legInner = widthType === 'wide' ? 112 : widthType === 'slim' ? 114 : 113;
  return toSvgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" fill="none">
      <path d="M64 16 L176 16 L${240 - legOuter} ${bottomY} L${240 - legInner} ${bottomY} L120 104 L${legInner} ${bottomY} L${legOuter} ${bottomY} Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="64" y1="34" x2="176" y2="34" stroke="${stroke}" stroke-width="2.5"/>
      <line x1="120" y1="16" x2="120" y2="74" stroke="${stroke}" stroke-width="2"/>
      <circle cx="120" cy="25" r="3" fill="${stroke}"/>
    </svg>
  `);
};

const createShoesSvg = (fill, stroke, sole = '#e5e5e5') =>
  toSvgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" fill="none">
      <!-- 왼발 -->
      <path d="M48 26 C48 18 92 18 96 28 L104 72 C106 86 98 96 72 96 C46 96 36 86 38 72 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M38 80 Q71 92 104 80 L103 90 Q71 102 39 90 Z" fill="${sole}" stroke="${stroke}" stroke-width="2"/>
      <line x1="58" y1="42" x2="84" y2="42" stroke="${sole}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="56" y1="52" x2="86" y2="52" stroke="${sole}" stroke-width="2.5" stroke-linecap="round"/>
      <!-- 오른발 -->
      <path d="M144 28 C148 18 192 18 192 26 L202 72 C204 86 194 96 168 96 C142 96 134 86 136 72 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M136 80 Q169 92 202 80 L201 90 Q169 102 137 90 Z" fill="${sole}" stroke="${stroke}" stroke-width="2"/>
      <line x1="156" y1="42" x2="182" y2="42" stroke="${sole}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="154" y1="52" x2="184" y2="52" stroke="${sole}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `);

export const SAMPLE_CLOTHES = [
  // ==================== 아우터 (8종) ====================
  {
    id: 'my-outer-1',
    brand: '칼하트',
    name: '된장(해밀턴 브라운) 후드 워크 자켓',
    category: 'outer',
    color: '브라운',
    fit: '와이드',
    imageUrl: createOuterSvg('#9e6b3b', '#6b4522', '#87592f'),
    createdAt: 1700000001000,
  },
  {
    id: 'my-outer-2',
    brand: '더블유브이프로젝트',
    name: '러스틱 코듀로이 아노락 (XL)',
    category: 'outer',
    color: '네이비',
    fit: '와이드',
    imageUrl: createOuterSvg('#1f3454', '#122036', '#2a4369'),
    createdAt: 1700000002000,
  },
  {
    id: 'my-outer-3',
    brand: '세미카지',
    name: 'GA Outdoor Pocket Hood Jacket',
    category: 'outer',
    color: '카키',
    fit: '와이드',
    imageUrl: createOuterSvg('#5f6d54', '#3d4736', '#4f5c45'),
    createdAt: 1700000003000,
  },
  {
    id: 'my-outer-4',
    brand: '',
    name: '블랙 오버핏 블레이저',
    category: 'outer',
    color: '블랙',
    fit: '와이드',
    imageUrl: createOuterSvg('#262626', '#111111', '#383838'),
    createdAt: 1700000004000,
  },
  {
    id: 'my-outer-5',
    brand: '',
    name: '더스티 베이지 블레이저',
    category: 'outer',
    color: '베이지',
    fit: '레귤러',
    imageUrl: createOuterSvg('#cfc0ac', '#9c8c78', '#bfb09b'),
    createdAt: 1700000005000,
  },
  {
    id: 'my-outer-6',
    brand: '프리즘웍스',
    name: '올리브 M65 피쉬테일 파카',
    category: 'outer',
    color: '카키',
    fit: '와이드',
    imageUrl: createOuterSvg('#556144', '#363f2a', '#485239'),
    createdAt: 1700000006000,
  },
  {
    id: 'my-outer-7',
    brand: '',
    name: '다크 인디고 데님 자켓',
    category: 'outer',
    color: '데님',
    fit: '레귤러',
    imageUrl: createOuterSvg('#2e4569', '#1b2b45', '#3b5680'),
    createdAt: 1700000007000,
  },
  {
    id: 'my-outer-8',
    brand: '코드그라피',
    name: '라이트 그레이 바람
