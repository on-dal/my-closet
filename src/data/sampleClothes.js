export const CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: 'outer', label: '아우터' },
  { id: 'top', label: '상의' },
  { id: 'bottom', label: '하의' },
  { id: 'shoes', label: '신발' },
];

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

loadColorPalette();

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
      <path d="M48 26 C48 18 92 18 96 28 L104 72 C106 86 98 96 72 96 C46 96 36 86 38 72 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M38 80 Q71 92 104 80 L103 90 Q71 102 39 90 Z" fill="${sole}" stroke="${stroke}" stroke-width="2"/>
      <line x1="58" y1="42" x2="84" y2="42" stroke="${sole}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="56" y1="52" x2="86" y2="52" stroke="${sole}" stroke-width="2.5" stroke-linecap="round"/>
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
    colors: ['브라운'],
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
    colors: ['네이비'],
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
    colors: ['카키'],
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
    colors: ['블랙'],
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
    colors: ['베이지'],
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
    colors: ['카키'],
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
    colors: ['데님'],
    fit: '레귤러',
    imageUrl: createOuterSvg('#2e4569', '#1b2b45', '#3b5680'),
    createdAt: 1700000007000,
  },
  {
    id: 'my-outer-8',
    brand: '코드그라피',
    name: '라이트 그레이 바람막이',
    category: 'outer',
    color: '그레이',
    colors: ['그레이'],
    fit: '와이드',
    imageUrl: createOuterSvg('#c7cbd1', '#949aa3', '#b3b8bf'),
    createdAt: 1700000008000,
  },

  // ==================== 상의 - 긴팔 (11종) ====================
  {
    id: 'my-top-1',
    brand: '로맨틱크라운',
    name: '스트라이프 카라 럭비 티셔츠 (네이비·아이보리)',
    category: 'top',
    color: '네이비',
    colors: ['네이비', '아이보리'],
    fit: '와이드',
    imageUrl: createTopSvg('#223a5e', '#15253d', true, true),
    createdAt: 1700000009000,
  },
  {
    id: 'my-top-2',
    brand: '더블유브이프로젝트',
    name: '오트밀 카라 맨투맨',
    category: 'top',
    color: '오트밀',
    colors: ['오트밀'],
    fit: '와이드',
    imageUrl: createTopSvg('#e3dac9', '#b5ab98', true, true),
    createdAt: 1700000010000,
  },
  {
    id: 'my-top-3',
    brand: '곤니치와봉쥬르',
    name: '씨비 너드 체크 셔츠 (베이지 빅 체크 / L)',
    category: 'top',
    color: '베이지',
    colors: ['베이지'],
    fit: '와이드',
    imageUrl: createTopSvg('#d9cab5', '#a6967e', true, true),
    createdAt: 1700000011000,
  },
  {
    id: 'my-top-4',
    brand: '슈프림',
    name: '베이지 옥스포드 셔츠',
    category: 'top',
    color: '베이지',
    colors: ['베이지'],
    fit: '레귤러',
    imageUrl: createTopSvg('#dfd3c0', '#ada08d', true, true),
    createdAt: 1700000012000,
  },
  {
    id: 'my-top-5',
    brand: '디미트리블랙',
    name: '모두의 에반온 런드리 셔츠 (그레이)',
    category: 'top',
    color: '그레이',
    colors: ['그레이'],
    fit: '와이드',
    imageUrl: createTopSvg('#9fa4ab', '#6e737a', true, true),
    createdAt: 1700000013000,
  },
  {
    id: 'my-top-6',
    brand: '디미트리블랙',
    name: '기본 셔츠',
    category: 'top',
    color: '화이트',
    colors: ['화이트'],
    fit: '레귤러',
    imageUrl: createTopSvg('#f5f5f5', '#cccccc', true, true),
    createdAt: 1700000014000,
  },
  {
    id: 'my-top-7',
    brand: '',
    name: '카키 브라운 오버핏 셔츠',
    category: 'top',
    color: '브라운',
    colors: ['브라운', '카키'],
    fit: '와이드',
    imageUrl: createTopSvg('#705d49', '#4a3d2f', true, true),
    createdAt: 1700000015000,
  },
  {
    id: 'my-top-8',
    brand: '세미카지',
    name: '블랙/화이트 잔단가라 롱슬리브',
    category: 'top',
    color: '화이트',
    colors: ['화이트', '블랙'],
    fit: '와이드',
    imageUrl: createTopSvg('#ededed', '#404040', true, false),
    createdAt: 1700000016000,
  },
  {
    id: 'my-top-9',
    brand: '디미트리블랙',
    name: '차콜 헨리넥',
    category: 'top',
    color: '차콜',
    colors: ['차콜'],
    fit: '레귤러',
    imageUrl: createTopSvg('#4a4d52', '#2d2f33', true, false),
    createdAt: 1700000017000,
  },
  {
    id: 'my-top-10',
    brand: '굿라이프웍스',
    name: '그레이 기모 후드티',
    category: 'top',
    color: '그레이',
    colors: ['그레이'],
    fit: '와이드',
    imageUrl: createTopSvg('#a8adb5', '#787d85', true, false),
    createdAt: 1700000018000,
  },
  {
    id: 'my-top-11',
    brand: '',
    name: '블랙 헤비 케이블 니트',
    category: 'top',
    color: '블랙',
    colors: ['블랙'],
    fit: '와이드',
    imageUrl: createTopSvg('#222222', '#0d0d0d', true, false),
    createdAt: 1700000019000,
  },

  // ==================== 상의 - 반팔 (5종) ====================
  {
    id: 'my-top-12',
    brand: '자라(ZARA)',
    name: '헤비웨이트 반소매 티셔츠 (다크 브라운 / XL)',
    category: 'top',
    color: '브라운',
    colors: ['브라운'],
    fit: '와이드',
    imageUrl: createTopSvg('#543d2e', '#36261c', false, false),
    createdAt: 1700000020000,
  },
  {
    id: 'my-top-13',
    brand: '필루미네이트',
    name: '시티보이 빅 오버 솔리드 하프 셔츠 (베이지)',
    category: 'top',
    color: '베이지',
    colors: ['베이지'],
    fit: '와이드',
    imageUrl: createTopSvg('#ddd0bd', '#aa9d8a', false, true),
    createdAt: 1700000021000,
  },
  {
    id: 'my-top-14',
    brand: '세미카지',
    name: '마린 스트라이프 반팔',
    category: 'top',
    color: '네이비',
    colors: ['네이비', '화이트'],
    fit: '와이드',
    imageUrl: createTopSvg('#274066', '#162742', false, false),
    createdAt: 1700000022000,
  },
  {
    id: 'my-top-15',
    brand: '',
    name: '무지 반팔 티셔츠 (화이트)',
    category: 'top',
    color: '화이트',
    colors: ['화이트'],
    fit: '레귤러',
    imageUrl: createTopSvg('#f7f7f7', '#cccccc', false, false),
    createdAt: 1700000023000,
  },
  {
    id: 'my-top-16',
    brand: '',
    name: '무지 반팔 티셔츠 (블랙)',
    category: 'top',
    color: '블랙',
    colors: ['블랙'],
    fit: '레귤러',
    imageUrl: createTopSvg('#242424', '#111111', false, false),
    createdAt: 1700000024000,
  },

  // ==================== 하의 (10종) ====================
  {
    id: 'my-bottom-1',
    brand: 'KD',
    name: '기모 투턱 와이드 팬츠 (베이지 / Free)',
    category: 'bottom',
    color: '베이지',
    colors: ['베이지'],
    fit: '와이드',
    imageUrl: createBottomSvg('#d5c5af', '#a3937d', 'wide', false),
    createdAt: 1700000025000,
  },
  {
    id: 'my-bottom-2',
    brand: '무신사 스탠다드',
    name: '올리브 퍼티그 팬츠',
    category: 'bottom',
    color: '카키',
    colors: ['카키'],
    fit: '와이드',
    imageUrl: createBottomSvg('#586649', '#3a452f', 'wide', false),
    createdAt: 1700000026000,
  },
  {
    id: 'my-bottom-3',
    brand: '더블유브이프로젝트',
    name: '코지 슬랍 데님 밴딩팬츠 (블랙)',
    category: 'bottom',
    color: '블랙',
    colors: ['블랙', '데님'],
    fit: '와이드',
    imageUrl: createBottomSvg('#2b2c30', '#16171a', 'wide', false),
    createdAt: 1700000027000,
  },
  {
    id: 'my-bottom-4',
    brand: '세미카지',
    name: '윈터 체크 팬츠 (브라운·네이비 패턴)',
    category: 'bottom',
    color: '브라운',
    colors: ['브라운', '네이비'],
    fit: '와이드',
    imageUrl: createBottomSvg('#5e493b', '#382b22', 'wide', false),
    createdAt: 1700000028000,
  },
  {
    id: 'my-bottom-5',
    brand: '세미카지',
    name: 'Nylon Balloon Banding Pants (다크 카키)',
    category: 'bottom',
    color: '카키',
    colors: ['카키'],
    fit: '와이드',
    imageUrl: createBottomSvg('#485241', '#2c3327', 'wide', false),
    createdAt: 1700000029000,
  },
  {
    id: 'my-bottom-6',
    brand: 'RZ',
    name: 'Patch Banding Balloon Pants (베이지)',
    category: 'bottom',
    color: '베이지',
    colors: ['베이지'],
    fit: '와이드',
    imageUrl: createBottomSvg('#cbbba4', '#998973', 'wide', false),
    createdAt: 1700000030000,
  },
  {
    id: 'my-bottom-7',
    brand: '굿라이프웍스',
    name: '벌룬 팬츠',
    category: 'bottom',
    color: '차콜',
    colors: ['차콜'],
    fit: '와이드',
    imageUrl: createBottomSvg('#474a50', '#2b2d30', 'wide', false),
    createdAt: 1700000031000,
  },
  {
    id: 'my-bottom-8',
    brand: '',
    name: '블랙 와이드 슬랙스',
    category: 'bottom',
    color: '블랙',
    colors: ['블랙'],
    fit: '와이드',
    imageUrl: createBottomSvg('#1f1f1f', '#0d0d0d', 'wide', false),
    createdAt: 1700000032000,
  },
  {
    id: 'my-bottom-9',
    brand: '세미카지',
    name: 'OI City Boy Bermuda Pants (베이지)',
    category: 'bottom',
    color: '베이지',
    colors: ['베이지'],
    fit: '와이드',
    imageUrl: createBottomSvg('#d6c6b2', '#a3937e', 'wide', true),
    createdAt: 1700000033000,
  },
  {
    id: 'my-bottom-10',
    brand: '세미카지',
    name: 'Side Tuck Happo Sweat Bermuda Pants (그레이)',
    category: 'bottom',
    color: '그레이',
    colors: ['그레이'],
    fit: '와이드',
    imageUrl: createBottomSvg('#9da2aa', '#6e737a', 'wide', true),
    createdAt: 1700000034000,
  },

  // ==================== 신발 (8종) ====================
  {
    id: 'my-shoes-1',
    brand: '노르딕',
    name: '양털 어그 슬리퍼 (브라운 / 44)',
    category: 'shoes',
    color: '브라운',
    colors: ['브라운'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#8c6244', '#5c3e29', '#e8dfd5'),
    createdAt: 1700000035000,
  },
  {
    id: 'my-shoes-2',
    brand: '뉴발란스',
    name: '2002RC 다크 그레이 (270)',
    category: 'shoes',
    color: '차콜',
    colors: ['차콜', '그레이'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#52565e', '#32353b', '#d9d9d9'),
    createdAt: 1700000036000,
  },
  {
    id: 'my-shoes-3',
    brand: '조셉트',
    name: '모건 블랙 로퍼 (275)',
    category: 'shoes',
    color: '블랙',
    colors: ['블랙'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#1c1c1c', '#0a0a0a', '#303030'),
    createdAt: 1700000037000,
  },
  {
    id: 'my-shoes-4',
    brand: '나이키',
    name: '에어포스 1 (265)',
    category: 'shoes',
    color: '브라운',
    colors: ['브라운'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#a67542', '#704d28', '#c79b65'),
    createdAt: 1700000038000,
  },
  {
    id: 'my-shoes-5',
    brand: '나이키',
    name: 'V2K 런 메탈릭 실버',
    category: 'shoes',
    color: '그레이',
    colors: ['그레이', '화이트'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#c9cdd4', '#8b9099', '#f2f2f2'),
    createdAt: 1700000039000,
  },
  {
    id: 'my-shoes-6',
    brand: '스탠다드',
    name: '독일군 스니커즈 (베이지)',
    category: 'shoes',
    color: '베이지',
    colors: ['베이지', '아이보리'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#dfd3c0', '#a89c88', '#a37b52'),
    createdAt: 1700000040000,
  },
  {
    id: 'my-shoes-7',
    brand: '차코(Chaco)',
    name: '샌들',
    category: 'shoes',
    color: '블랙',
    colors: ['블랙'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#2e2e2e', '#141414', '#4a4a4a'),
    createdAt: 1700000041000,
  },
  {
    id: 'my-shoes-8',
    brand: '',
    name: '기내 및 숙소용 여행 슬리퍼',
    category: 'shoes',
    color: '그레이',
    colors: ['그레이'],
    fit: '레귤러',
    imageUrl: createShoesSvg('#8c9199', '#5e6269', '#d4d4d4'),
    createdAt: 1700000042000,
  },
];
