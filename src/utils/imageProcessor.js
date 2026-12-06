export function resizeImageFile(file, maxWidth = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('이미지를 불러올 수 없습니다.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.round(img.width * scale);
        const targetHeight = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const isTransparentType =
          file.type === 'image/png' || file.type === 'image/webp';
        const outputMime = isTransparentType ? 'image/png' : 'image/jpeg';
        const quality = isTransparentType ? undefined : 0.85;

        resolve(canvas.toDataURL(outputMime, quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function removeBackground(imageSource, apiKey) {
  const trimmedKey = (apiKey || '').trim();
  if (!trimmedKey) {
    return {
      imageUrl: imageSource,
      backgroundRemoved: false,
      reason: 'API 키가 없어 원본 이미지로 저장합니다.',
    };
  }

  try {
    const formData = new FormData();
    formData.append('size', 'auto');

    if (imageSource.startsWith('data:')) {
      const res = await fetch(imageSource);
      const blob = await res.blob();
      formData.append('image_file', blob, 'clothes.png');
    } else {
      formData.append('image_url', imageSource);
    }

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': trimmedKey,
      },
      body: formData,
    });

    if (!response.ok) {
      return {
        imageUrl: imageSource,
        backgroundRemoved: false,
        reason: `배경 제거 실패(HTTP ${response.status})로 원본 이미지를 사용합니다.`,
      };
    }

    const resultBlob = await response.blob();
    const pngDataUrl = await blobToDataUrl(resultBlob);
    return {
      imageUrl: pngDataUrl,
      backgroundRemoved: true,
      reason: '배경이 투명 PNG로 깔끔하게 제거되었습니다.',
    };
  } catch {
    return {
      imageUrl: imageSource,
      backgroundRemoved: false,
      reason: '배경 제거 요청 중 오류가 발생해 원본 이미지로 저장합니다.',
    };
  }
}

/* =========================================================
   다중 색상 · 핏 자동 판단 유틸리티
   ========================================================= */

const COLOR_KEYWORDS = [
  { color: '네이비', words: ['네이비', '남색', 'navy'] },
  { color: '데님', words: ['데님', '인디고', '중청', '연청', '진청', '청바지', 'denim', 'indigo', 'jean'] },
  { color: '카키', words: ['카키', '올리브', '국방', '그린', 'khaki', 'olive', 'green'] },
  { color: '브라운', words: ['브라운', '된장', '갈색', '초코', '모카', '카멜', 'brown', 'camel', 'mocha'] },
  { color: '오트밀', words: ['오트밀', 'oatmeal'] },
  { color: '아이보리', words: ['아이보리', '크림', 'ivory', 'cream'] },
  { color: '베이지', words: ['베이지', '샌드', '탄', 'beige', 'sand'] },
  { color: '화이트', words: ['화이트', '백색', '흰', 'white'] },
  { color: '그레이', words: ['그레이', '차콜', '회색', '먹색', '멜란지', '실버', 'gray', 'grey', 'charcoal', 'silver'] },
  { color: '블랙', words: ['블랙', '검정', '흑청', '까만', 'black'] },
];

const FIT_KEYWORDS = [
  {
    fit: '와이드',
    words: ['와이드', '벌룬', '오버', '루즈', '배기', '빅', '파카', '아노락', 'wide', 'balloon', 'over', 'loose', 'baggy'],
  },
  {
    fit: '슬림',
    words: ['슬림', '스키니', '테이퍼드', '타이트', '크롭', 'slim', 'skinny', 'tapered'],
  },
  {
    fit: '레귤러',
    words: ['레귤러', '스트레이트', '스탠다드', '세미', '정핏', 'regular', 'straight', 'standard'],
  },
];

function detectColorsFromText(text) {
  const lower = (text || '').toLowerCase();
  const matched = [];
  for (const rule of COLOR_KEYWORDS) {
    if (rule.words.some((w) => lower.includes(w))) {
      matched.push(rule.color);
    }
  }
  return matched;
}

function detectFitFromText(text) {
  const lower = (text || '').toLowerCase();
  for (const rule of FIT_KEYWORDS) {
    if (rule.words.some((w) => lower.includes(w))) {
      return rule.fit;
    }
  }
  return null;
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s, l };
}

function classifyRgbToColor(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);

  if (l < 0.18) return '블랙';
  if (s < 0.12) {
    if (l > 0.86) return '화이트';
    if (l > 0.78) return '아이보리';
    if (l < 0.28) return '블랙';
    return '그레이';
  }

  if (h >= 195 && h <= 255) {
    return l < 0.33 ? '네이비' : '데님';
  }
  if (h >= 60 && h < 195) {
    return '카키';
  }
  if (h >= 15 && h < 60) {
    if (l > 0.86) return '아이보리';
    if (l > 0.74) return '오트밀';
    if (l > 0.58) return '베이지';
    return '브라운';
  }
  return l > 0.65 ? '베이지' : '브라운';
}

function inspectImageCanvas(imageUrl) {
  return new Promise((resolve) => {
    if (!imageUrl) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => resolve(null);
    img.onload = () => {
      try {
        const size = 120;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);

        const { data } = ctx.getImageData(0, 0, size, size);

        let minX = size;
        let maxX = 0;
        let minY = size;
        let maxY = 0;

        let opaqueCount = 0;
        let coloredCount = 0;
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;

        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const a = data[idx + 3];

            if (a < 128) continue;
            opaqueCount++;

            const isNearWhiteBg = r > 240 && g > 240 && b > 240;
            if (!isNearWhiteBg) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;

              if (x > size * 0.18 && x < size * 0.82 && y > size * 0.15 && y < size * 0.85) {
                sumR += r;
                sumG += g;
                sumB += b;
                coloredCount++;
              }
            }
          }
        }

        let detectedColor = null;
        if (opaqueCount > 0 && coloredCount / opaqueCount < 0.08) {
          detectedColor = '화이트';
        } else if (coloredCount > 0) {
          detectedColor = classifyRgbToColor(
            sumR / coloredCount,
            sumG / coloredCount,
            sumB / coloredCount
          );
        }

        let aspectRatio = null;
        if (maxX > minX && maxY > minY) {
          aspectRatio = (maxX - minX) / (maxY - minY);
        }

        resolve({ color: detectedColor, aspectRatio });
      } catch {
        resolve(null);
      }
    };
    img.src = imageUrl;
  });
}

export async function analyzeClothingAttributes({ imageUrl, name, category }) {
  const textColors = detectColorsFromText(name);
  const textFit = detectFitFromText(name);
  const visual = await inspectImageCanvas(imageUrl);

  const colors =
    textColors.length > 0
      ? textColors
      : visual?.color
        ? [visual.color]
        : ['블랙'];

  let fit = textFit;
  if (!fit) {
    if (visual?.aspectRatio) {
      if (category === 'bottom') {
        if (visual.aspectRatio >= 0.72) fit = '와이드';
        else if (visual.aspectRatio <= 0.46) fit = '슬림';
        else fit = '레귤러';
      } else {
        if (visual.aspectRatio >= 0.96) fit = '와이드';
        else if (visual.aspectRatio <= 0.65) fit = '슬림';
        else fit = '레귤러';
      }
    } else {
      fit = '레귤러';
    }
  }

  return { color: colors[0], colors, fit };
}
