const NEUTRAL_COLORS = new Set(['블랙', '화이트', '아이보리', '오트밀', '그레이', '차콜']);

const COLOR_HARMONY = {
  블랙: ['그레이', '차콜', '베이지', '데님', '카키', '아이보리', '오트밀', '화이트', '블랙', '브라운'],
  화이트: ['네이비', '데님', '블랙', '카키', '베이지', '차콜', '그레이', '브라운'],
  아이보리: ['네이비', '브라운', '카키', '데님', '차콜', '블랙', '베이지', '오트밀'],
  오트밀: ['브라운', '카키', '네이비', '데님', '차콜', '블랙', '베이지'],
  그레이: ['블랙', '네이비', '데님', '차콜', '카키', '화이트', '아이보리'],
  차콜: ['아이보리', '오트밀', '화이트', '베이지', '그레이', '블랙', '데님', '카키'],
  네이비: ['베이지', '아이보리', '오트밀', '화이트', '그레이', '차콜', '카키', '브라운'],
  카키: ['베이지', '아이보리', '오트밀', '블랙', '브라운', '차콜', '화이트', '네이비'],
  브라운: ['아이보리', '오트밀', '베이지', '데님', '카키', '네이비', '블랙', '차콜'],
  베이지: ['네이비', '브라운', '카키', '블랙', '차콜', '데님', '화이트', '아이보리'],
  데님: ['화이트', '아이보리', '오트밀', '브라운', '카키', '네이비', '그레이', '블랙', '베이지'],
};

const getItemColors = (item) => {
  if (!item) return [];
  if (Array.isArray(item.colors) && item.colors.length > 0) return item.colors;
  return item.color ? [item.color] : [];
};

const scoreColorPair = (colorsA, colorsB) => {
  if (!colorsA.length || !colorsB.length) return { score: 8, matched: null };
  let best = 0;
  let matched = null;

  for (const a of colorsA) {
    for (const b of colorsB) {
      if (a === b) {
        const val = NEUTRAL_COLORS.has(a) ? 14 : 10;
        if (val > best) {
          best = val;
          matched = `${a} 톤온톤`;
        }
        continue;
      }
      const list = COLOR_HARMONY[a] || [];
      const idx = list.indexOf(b);
      if (idx !== -1) {
        const val = Math.max(12, 26 - idx * 2);
        if (val > best) {
          best = val;
          matched = `${a}×${b}`;
        }
      } else if (NEUTRAL_COLORS.has(a) || NEUTRAL_COLORS.has(b)) {
        if (13 > best) {
          best = 13;
          matched = `${a}×${b}`;
        }
      } else if (6 > best) {
        best = 6;
      }
    }
  }
  return { score: best, matched };
};

const scoreFitBalance = (targetCategory, candidate, anchors) => {
  if (targetCategory === 'shoes') return { score: 8, note: '' };
  const cFit = candidate.fit || '레귤러';
  const refFit =
    targetCategory === 'bottom'
      ? anchors.top?.fit || anchors.outer?.fit
      : targetCategory === 'top'
        ? anchors.bottom?.fit || anchors.outer?.fit
        : anchors.top?.fit || anchors.bottom?.fit;

  if (!refFit) return { score: 6, note: '' };
  if (cFit === '와이드' && (refFit === '와이드' || refFit === '레귤러')) {
    return { score: 15, note: '여유로운 실루엣 밸런스' };
  }
  if (cFit === '레귤러' && refFit === '와이드') {
    return { score: 14, note: '안정적인 핏 균형' };
  }
  if (cFit === '슬림' && refFit === '와이드') {
    return { score: 13, note: '대비되는 핏 밸런스' };
  }
  return { score: 9, note: '무난한 핏 조합' };
};

export const recommendCategoryItem = (
  targetCategory,
  candidates = [],
  currentOutfit = {}
) => {
  if (!candidates.length) return [];

  const anchors = Object.entries(currentOutfit).filter(
    ([key, val]) => key !== targetCategory && Boolean(val)
  );

  return candidates
    .map((candidate) => {
      const cColors = getItemColors(candidate);
      let totalScore = 0;
      const highlights = [];

      anchors.forEach(([anchorKey, anchorItem]) => {
        const { score, matched } = scoreColorPair(
          cColors,
          getItemColors(anchorItem)
        );
        const weight =
          (targetCategory === 'bottom' && anchorKey === 'top') ||
          (targetCategory === 'top' && anchorKey === 'bottom')
            ? 1.25
            : 1.0;
        totalScore += score * weight;
        if (matched && highlights.length < 2) {
          highlights.push(matched);
        }
      });

      const fitResult = scoreFitBalance(targetCategory, candidate, currentOutfit);
      totalScore += fitResult.score;

      const reasonParts = [];
      if (highlights.length > 0) {
        reasonParts.push(`${highlights.join(', ')} 컬러 조화`);
      }
      if (fitResult.note) {
        reasonParts.push(fitResult.note);
      }

      return {
        item: candidate,
        score: Math.round(totalScore),
        reason:
          reasonParts.length > 0
            ? reasonParts.join(' · ')
            : '현재 코디와 무난하게 어울리는 아이템입니다.',
      };
    })
    .sort((a, b) => b.score - a.score);
};

// 기존 호환용
export const recommendBottoms = (topItem, bottoms = [], outerItem = null) =>
  recommendCategoryItem('bottom', bottoms, {
    top: topItem,
    outer: outerItem,
  });
