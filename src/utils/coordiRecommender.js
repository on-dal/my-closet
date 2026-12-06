const NEUTRAL_COLORS = new Set(['블랙', '화이트', '아이보리', '오트밀', '그레이']);
const EARTH_TONES = new Set(['카키', '브라운', '베이지', '오트밀', '아이보리']);

const COLOR_PAIR_RULES = {
  '네이비|베이지': { score: 34, label: '네이비와 베이지의 클래식한 어스톤 조합' },
  '네이비|아이보리': { score: 34, label: '네이비와 아이보리의 부드러운 시티보이 조합' },
  '네이비|오트밀': { score: 33, label: '네이비와 오트밀의 차분한 뉴트럴 매치' },
  '네이비|그레이': { score: 30, label: '네이비와 그레이의 차분한 도시적 조합' },
  '네이비|화이트': { score: 31, label: '네이비와 화이트의 청량한 대비' },
  '네이비|블랙': { score: 22, label: '딥 톤으로 이어지는 미니멀 다크 룩' },
  '네이비|데님': { score: 24, label: '블루 계열 톤온톤 캐주얼 매치' },
  '화이트|데님': { score: 34, label: '화이트와 데님의 실패 없는 클래식 조합' },
  '화이트|베이지': { score: 32, label: '화이트와 베이지의 부드러운 라이트 톤' },
  '화이트|블랙': { score: 33, label: '화이트와 블랙의 선명한 모노톤 대비' },
  '화이트|카키': { score: 30, label: '화이트와 카키의 산뜻한 밀리터리 톤' },
  '아이보리|카키': { score: 34, label: '아이보리와 카키의 따뜻한 아메카지 조합' },
  '아이보리|브라운': { score: 34, label: '아이보리와 브라운의 포근한 가을 딥 조합' },
  '아이보리|데님': { score: 33, label: '아이보리와 데님의 내추럴 캐주얼 매치' },
  '아이보리|블랙': { score: 32, label: '아이보리와 블랙의 부드러운 모노톤 대비' },
  '오트밀|카키': { score: 33, label: '오트밀과 카키의 안정적인 어스톤 밸런스' },
  '오트밀|브라운': { score: 34, label: '오트밀과 브라운의 따뜻한 톤온톤 조합' },
  '오트밀|블랙': { score: 32, label: '오트밀을 깔끔하게 잡아주는 블랙 매치' },
  '오트밀|데님': { score: 32, label: '오트밀과 데님의 편안한 데일리 조합' },
  '그레이|블랙': { score: 32, label: '그레이와 블랙의 안정적인 모노톤 조합' },
  '그레이|데님': { score: 31, label: '그레이와 데님의 편안한 데일리 조합' },
  '그레이|베이지': { score: 26, label: '그레이와 베이지의 차분한 뉴트럴 매치' },
  '블랙|베이지': { score: 31, label: '블랙의 무게감을 덜어주는 베이지 조합' },
  '블랙|데님': { score: 32, label: '블랙과 데님의 깔끔한 캐주얼 밸런스' },
  '블랙|카키': { score: 29, label: '블랙과 카키의 묵직한 어스톤 매치' },
  '블랙|그레이': { score: 30, label: '블랙과 그레이의 세련된 무채색 톤온톤' },
  '카키|베이지': { score: 33, label: '카키와 베이지의 자연스러운 어스톤 조합' },
  '카키|블랙': { score: 31, label: '카키를 정돈해 주는 블랙 하의 매치' },
  '카키|데님': { score: 28, label: '카키와 데님의 내추럴 워크웨어 무드' },
  '브라운|베이지': { score: 34, label: '브라운과 베이지의 따뜻한 톤온톤 어스톤' },
  '브라운|데님': { score: 30, label: '브라운과 데님의 빈티지한 컬러 조합' },
  '브라운|화이트': { score: 30, label: '브라운을 돋보이게 하는 화이트 매치' },
  '베이지|블랙': { score: 30, label: '베이지와 블랙의 안정적인 대비' },
  '베이지|데님': { score: 29, label: '베이지와 데님의 부드러운 캐주얼 조합' },
};

function getItemColors(item) {
  if (!item) return [];
  if (Array.isArray(item.colors) && item.colors.length > 0) return item.colors;
  return item.color ? [item.color] : [];
}

function evaluateColorPair(colorA, colorB) {
  if (!colorA || !colorB) return { score: 15, label: '' };

  const direct = COLOR_PAIR_RULES[`${colorA}|${colorB}`];
  if (direct) return direct;

  const reverse = COLOR_PAIR_RULES[`${colorB}|${colorA}`];
  if (reverse) return reverse;

  if (colorA === colorB) {
    if (colorA === '블랙') {
      return { score: 26, label: '시크한 올블랙 모노톤 스타일링' };
    }
    if (colorA === '데님') {
      return { score: 16, label: '개성 있는 청청 톤온톤 매치' };
    }
    return { score: 20, label: `${colorA} 계열로 맞춘 통일감 있는 톤온톤` };
  }

  if (NEUTRAL_COLORS.has(colorA) && NEUTRAL_COLORS.has(colorB)) {
    return { score: 28, label: '무채색끼리 어우러지는 깔끔한 모노톤' };
  }

  if (
    (NEUTRAL_COLORS.has(colorA) && !NEUTRAL_COLORS.has(colorB)) ||
    (!NEUTRAL_COLORS.has(colorA) && NEUTRAL_COLORS.has(colorB))
  ) {
    return { score: 27, label: '무채색과 포인트 컬러의 안정적인 조화' };
  }

  if (EARTH_TONES.has(colorA) && EARTH_TONES.has(colorB)) {
    return { score: 29, label: '부드럽게 어우러지는 어스톤 조합' };
  }

  return { score: 18, label: `${colorA}·${colorB}의 개성 있는 컬러 믹스` };
}

function evaluateBestMultiColor(colorsA, colorsB) {
  let best = { score: 15, label: '' };
  for (const a of colorsA) {
    for (const b of colorsB) {
      const res = evaluateColorPair(a, b);
      if (res.score > best.score) best = res;
    }
  }
  return best;
}

function evaluateFitBalance(upperFit, bottomFit) {
  if (!upperFit || !bottomFit) return { score: 10, note: '' };

  if (upperFit === '와이드' && bottomFit === '슬림') {
    return { score: 20, note: '여유로운 상의와 슬림 하의의 깔끔한 상하 대비' };
  }
  if (upperFit === '와이드' && bottomFit === '와이드') {
    return { score: 18, note: '트렌디한 여유 실루엣의 와이드 밸런스' };
  }
  if (upperFit === '와이드' && bottomFit === '레귤러') {
    return { score: 19, note: '오버핏 상의를 안정적으로 받쳐주는 레귤러 핏' };
  }
  if (upperFit === '슬림' && bottomFit === '와이드') {
    return { score: 21, note: '슬림한 상의와 와이드 하의의 이상적인 A라인 비율' };
  }
  if (upperFit === '레귤러' && bottomFit === '와이드') {
    return { score: 20, note: '단정한 상의에 여유를 더하는 와이드 핏 밸런스' };
  }
  if (upperFit === '레귤러' && bottomFit === '레귤러') {
    return { score: 19, note: '군더더기 없는 클래식 레귤러 실루엣' };
  }
  if (upperFit === '레귤러' && bottomFit === '슬림') {
    return { score: 17, note: '단정하고 슬림하게 떨어지는 미니멀 비율' };
  }

  return { score: 14, note: '깔끔하게 떨어지는 기본 핏 조합' };
}

export function recommendBottoms({ outer, top, bottoms }) {
  if (!Array.isArray(bottoms) || bottoms.length === 0) {
    return [];
  }

  const topColors = getItemColors(top);
  const outerColors = getItemColors(outer);

  const ranked = bottoms.map((bottom) => {
    let totalScore = 0;
    let primaryColorReason = '';
    const bottomColors = getItemColors(bottom);

    if (topColors.length > 0) {
      const topEval = evaluateBestMultiColor(topColors, bottomColors);
      totalScore += topEval.score * 1.2;
      primaryColorReason = topEval.label;
    }

    if (outerColors.length > 0) {
      const outerEval = evaluateBestMultiColor(outerColors, bottomColors);
      totalScore += outerEval.score * 0.9;

      if (outerColors.includes('블랙') && bottomColors.includes('블랙')) {
        totalScore += 6;
        primaryColorReason = '블랙 아우터와 통일감을 주는 셋업 무드';
      } else if (topColors.length === 0) {
        primaryColorReason = outerEval.label;
      }
    }

    const refUpper = outer || top;
    const fitEval = evaluateFitBalance(refUpper?.fit, bottom.fit);
    totalScore += fitEval.score;

    const reason = primaryColorReason
      ? `${primaryColorReason} · ${fitEval.note}`
      : fitEval.note || '기본 데일리 코디에 무난하게 어울리는 하의';

    return {
      item: bottom,
      score: Math.round(totalScore),
      reason,
    };
  });

  return ranked.sort((a, b) => b.score - a.score);
}
