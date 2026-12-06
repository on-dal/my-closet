const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('이미지 변환에 실패했습니다.'));
    reader.readAsDataURL(blob);
  });

const resizeBlob = (blob, maxSize = 800, mimeType = 'image/png') =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxSize || height > maxSize) {
        if (width >= height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (resized) => {
          if (resized) resolve(resized);
          else reject(new Error('이미지 리사이징에 실패했습니다.'));
        },
        mimeType,
        0.9
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('이미지를 읽을 수 없습니다.'));
    };
    img.src = objectUrl;
  });

// 투명 여백을 픽셀 단위로 자동 크롭해 옷 크기 비율을 통일
const trimTransparentBlob = (blob) =>
  new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const w = img.width;
        const h = img.height;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const { data } = ctx.getImageData(0, 0, w, h);
        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const alpha = data[(y * w + x) * 4 + 3];
            if (alpha > 16) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) {
          return resolve(blob);
        }

        const cropW = maxX - minX + 1;
        const cropH = maxY - minY + 1;
        const pad = Math.round(Math.max(cropW, cropH) * 0.02);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = cropW + pad * 2;
        outCanvas.height = cropH + pad * 2;
        const outCtx = outCanvas.getContext('2d');
        outCtx.drawImage(
          canvas,
          minX,
          minY,
          cropW,
          cropH,
          pad,
          pad,
          cropW,
          cropH
        );

        outCanvas.toBlob((trimmed) => resolve(trimmed || blob), 'image/png', 0.92);
      } catch {
        resolve(blob);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(blob);
    };
    img.src = objectUrl;
  });

export const resizeImageFile = async (file, maxSize = 800) => {
  const resized = await resizeBlob(file, maxSize, 'image/jpeg');
  return blobToDataUrl(resized);
};

const fetchImageBlobWithFallback = async (imageSrc) => {
  if (imageSrc instanceof Blob) {
    return imageSrc;
  }

  if (typeof imageSrc === 'string' && imageSrc.startsWith('data:')) {
    const res = await fetch(imageSrc);
    return res.blob();
  }

  const candidates = [
    { url: imageSrc, options: { mode: 'cors' } },
    { url: `/api/image-proxy?url=${encodeURIComponent(imageSrc)}`, options: {} },
    {
      url: `https://wsrv.nl/?url=${encodeURIComponent(imageSrc)}&w=800&output=png`,
      options: { mode: 'cors' },
    },
  ];

  let lastStatus = '';
  for (const { url, options } of candidates) {
    try {
      const res = await fetch(url, options);
      const contentType = res.headers.get('content-type') || '';
      if (
        res.ok &&
        (contentType.startsWith('image/') ||
          contentType.includes('octet-stream'))
      ) {
        return await res.blob();
      }
      lastStatus = `${res.status}`;
    } catch {
      // 다음 우회 경로 시도
    }
  }

  throw new Error(
    `링크 이미지를 불러올 수 없습니다.${lastStatus ? ` (상태코드: ${lastStatus})` : ''} 이미지를 저장해서 파일로 올려주세요.`
  );
};

export const removeBackground = async (imageSrc, onProgress) => {
  try {
    if (onProgress) onProgress(5);
    const rawBlob = await fetchImageBlobWithFallback(imageSrc);
    const resizedBlob = await resizeBlob(rawBlob, 800, 'image/png');

    const { removeBackground: imglyRemoveBackground } = await import(
      '@imgly/background-removal'
    );

    const cutoutBlob = await imglyRemoveBackground(resizedBlob, {
      model: 'isnet_quint8',
      output: { format: 'image/png' },
      progress: (_key, current, total) => {
        if (onProgress && total > 0) {
          onProgress(Math.min(95, Math.round((current / total) * 100)));
        }
      },
    });

    const trimmedBlob = await trimTransparentBlob(cutoutBlob);
    if (onProgress) onProgress(100);
    const cutoutDataUrl = await blobToDataUrl(trimmedBlob);
    return {
      imageUrl: cutoutDataUrl,
      removed: true,
      reason: '무료 AI로 배경과 투명 여백을 깔끔하게 정리했습니다.',
    };
  } catch (err) {
    return {
      imageUrl: typeof imageSrc === 'string' ? imageSrc : '',
      removed: false,
      reason:
        err?.message ||
        '배경 제거에 실패해 원본 이미지로 저장했습니다.',
    };
  }
};

const KEYWORD_COLORS = [
  { color: '아이보리', keywords: ['아이보리', 'ivory', '크림', 'cream', '에크루', 'ecru'] },
  { color: '오트밀', keywords: ['오트밀', 'oatmeal', '멜란지'] },
  { color: '차콜', keywords: ['차콜', 'charcoal', '다크그레이', '먹색'] },
  { color: '블랙', keywords: ['블랙', 'black', '검정', '검은'] },
  { color: '화이트', keywords: ['화이트', 'white', '흰색', '백색'] },
  { color: '그레이', keywords: ['그레이', 'gray', 'grey', '회색', '실버'] },
  { color: '네이비', keywords: ['네이비', 'navy', '남색', '다크블루'] },
  { color: '카키', keywords: ['카키', 'khaki', '올리브', 'olive', '국방', '그린', 'green'] },
  { color: '브라운', keywords: ['브라운', 'brown', '갈색', '된장', '모카', '초코', '코코아', '탄'] },
  { color: '베이지', keywords: ['베이지', 'beige', '샌드', '카멜', 'camel'] },
  { color: '데님', keywords: ['데님', 'denim', '청바지', '인디고', 'indigo', '생지', '중청', '연청', '흑청'] },
];

const rgbToColorName = (r, g, b) => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;

  if (lum < 48 && diff < 26) return '블랙';
  if (lum >= 48 && lum < 98 && diff < 22) return '차콜';
  if (lum > 235 && diff < 14) return '화이트';
  if (lum > 215 && r >= g && g >= b && diff <= 30) return '아이보리';
  if (lum > 185 && lum <= 220 && r >= g && g >= b && diff <= 26) return '오트밀';
  if (diff < 22) return '그레이';
  if (b > r + 15 && b > g) {
    if (lum < 85) return '네이비';
    return '데님';
  }
  if (g >= r && g > b && lum < 150) return '카키';
  if (r > g && g > b) {
    if (lum > 165) return '베이지';
    return '브라운';
  }
  return '그레이';
};

const detectColorsFromImage = (imageSrc) =>
  new Promise((resolve) => {
    if (!imageSrc) return resolve([]);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 64;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const counts = {};
        let validPixels = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 128) continue;
          if (r > 246 && g > 246 && b > 246) continue;
          const name = rgbToColorName(r, g, b);
          counts[name] = (counts[name] || 0) + 1;
          validPixels++;
        }

        if (validPixels === 0) return resolve(['화이트']);
        const sorted = Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .filter(([, count]) => count / validPixels >= 0.18)
          .slice(0, 2)
          .map(([name]) => name);

        resolve(sorted);
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = imageSrc;
  });

export const analyzeClothingAttributes = async ({
  imageUrl = '',
  name = '',
  category = 'top',
} = {}) => {
  const text = `${name}`.toLowerCase();

  let fit = '레귤러';
  if (category !== 'shoes') {
    if (/(와이드|오버|벌룬|루즈|박시|배기|wide|over|balloon|loose)/i.test(text)) {
      fit = '와이드';
    } else if (/(슬림|스키니|타이트|크롭|slim|skinny)/i.test(text)) {
      fit = '슬림';
    }
  }

  const detected = new Set();
  for (const entry of KEYWORD_COLORS) {
    if (entry.keywords.some((kw) => text.includes(kw))) {
      detected.add(entry.color);
    }
  }

  const pixelColors = await detectColorsFromImage(imageUrl);
  for (const c of pixelColors) {
    if (detected.size < 2) detected.add(c);
  }

  const colors = detected.size > 0 ? Array.from(detected) : ['블랙'];
  return { color: colors[0], colors, fit };
};
