const NEUTRAL_COLORS = new Set(['블랙', '화이트', '그레이']);
const EARTH_TONES = new Set(['카키', '브라운', '베이지']);

const COLOR_PAIR_RULES = {
  '네이비|베이지': { score: 34, label: '네이비와 베이지의 클래식한 어스톤 조합' },
  '네이비|그레이': { score: 30, label: '네이비와 그레이의 차분한 도시적 조합' },
  '네이비|화이트': { score: 31, label: '네이비와 화이트의 청량한 대비' },
  '네이비|블랙': { score: 22, label: '딥 톤으로 이어지는 미니멀 다크 룩' },
  '네이비|데님': { score: 24, label: '블루 계열 톤온톤 캐주얼 매치' },
  '화이트|데님': { score: 34, label: '화이트와 데님의 실패 없는 클래식 조합' },
  '화이트|베이지': { score: 32, label: '화이트와 베이지의 부드러운 라이트 톤' },
  '화이트|블랙': { score: 33, label: '화이트와 블랙의 선명한 모노톤 대비' },
  '화이트|카키': { score: 30, label: '화이트 상의와 카키 하의의 산뜻한 밀리터리 톤' },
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

/**
 * 선택된 아우터(선택 사항)와 상의에 가장 잘 어울리는 하의를 점수 순으로 반환합니다.
 * @returns {Array<{ item: object, score: number, reason: string }>}
 */
export function recommendBottoms({ outer, top, bottoms }) {
  if (!Array.isArray(bottoms) || bottoms.length === 0) {
    return [];
  }

  const ranked = bottoms.map((bottom) => {
    let totalScore = 0;
    let primaryColorReason = '';

    // 1) 상의-하의 색상 조화 (핵심 가중치)
    if (top) {
      const topColorEval = evaluateColorPair(top.color, bottom.color);
      totalScore += topColorEval.score * 1.2;
      primaryColorReason = topColorEval.label;
    }

    // 2) 아우터-하의 색상 조화 (아우터 선택 시 반영)
    if (outer) {
      const outerColorEval = evaluateColorPair(outer.color, bottom.color);
      totalScore += outerColorEval.score * 0.9;

      // 아우터와 하의가 같은 색(예: 블랙 블레이저 + 블랙 슬랙스)일 때 셋업 느낌 가산
      if (outer.color === bottom.color && outer.color === '블랙') {
        totalScore += 6;
        primaryColorReason = `${outer.color} 아우터와 통일감을 주는 셋업 무드`;
      } else if (!top) {
        primaryColorReason = outerColorEval.label;
      }
    }

    // 3) 핏 밸런스 (아우터가 있으면 아우터 핏 우선, 없으면 상의 핏 기준)
    const refUpper = outer || top;
    const fitEval = evaluateFitBalance(refUpper?.fit, bottom.fit);
    totalScore += fitEval.score;

    // 4) 한 줄 추천 이유 조합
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