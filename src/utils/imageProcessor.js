/**
 * 업로드된 이미지 파일을 Canvas로 리사이징 (최대 너비 maxWidth px 이하)
 * 투명 배경(PNG/WebP)을 유지하기 위해 PNG/JPEG 포맷을 자동 선택합니다.
 */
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

/**
 * remove.bg API로 배경을 제거해 투명 PNG Data URL로 변환합니다.
 * API 키가 비어 있거나 네트워크/한도 오류가 발생하면 에러를 던지지 않고 원본 이미지를 반환합니다.
 */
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