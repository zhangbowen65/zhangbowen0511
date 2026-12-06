// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const ZBW_CHUNK_SIZE = 500;
const ZBW_CHUNK_OVERLAP = 80;
const ZBW_TOP_K = 4;

/**
 * 规范化空白字符
 */
function zbwNormalizeText(zbwText) {
  return String(zbwText)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * 按段落切块，单块约 500 字，长段落硬切并保留 80 字重叠
 */
function zbwSplitChunks(zbwText) {
  const zbwParas = zbwText
    .split(/\n+/)
    .map(function (zbwPara) {
      return zbwPara.trim();
    })
    .filter(Boolean);

  const zbwChunks = [];
  let zbwCurrent = '';

  zbwParas.forEach(function (zbwPara) {
    if ((zbwCurrent + '\n' + zbwPara).length <= ZBW_CHUNK_SIZE) {
      zbwCurrent = zbwCurrent ? zbwCurrent + '\n' + zbwPara : zbwPara;
      return;
    }

    if (zbwCurrent) {
      zbwChunks.push(zbwCurrent);
    }

    if (zbwPara.length <= ZBW_CHUNK_SIZE) {
      zbwCurrent = zbwPara;
      return;
    }

    for (let zbwIndex = 0; zbwIndex < zbwPara.length; zbwIndex += ZBW_CHUNK_SIZE - ZBW_CHUNK_OVERLAP) {
      const zbwPiece = zbwPara.slice(zbwIndex, zbwIndex + ZBW_CHUNK_SIZE);
      if (zbwPiece.trim()) {
        zbwChunks.push(zbwPiece.trim());
      }
    }
    zbwCurrent = '';
  });

  if (zbwCurrent) {
    zbwChunks.push(zbwCurrent);
  }

  return zbwChunks;
}

/**
 * 中文按二元组、英文按单词切词，用于简单关键词检索
 */
function zbwTokenize(zbwText) {
  const zbwSet = new Set();
  const zbwLower = String(zbwText).toLowerCase();

  (zbwLower.match(/[a-z0-9]{2,}/g) || []).forEach(function (zbwWord) {
    zbwSet.add(zbwWord);
  });

  const zbwCjk = String(zbwText).replace(/[^\u4e00-\u9fa5]/g, '');
  for (let zbwIndex = 0; zbwIndex < zbwCjk.length - 1; zbwIndex++) {
    zbwSet.add(zbwCjk.slice(zbwIndex, zbwIndex + 2));
  }

  return zbwSet;
}

/**
 * 计算问题与文本块的匹配得分
 */
function zbwScore(zbwQuestionTokens, zbwContent) {
  const zbwChunkTokens = zbwTokenize(zbwContent);
  let zbwHit = 0;

  zbwQuestionTokens.forEach(function (zbwToken) {
    if (zbwChunkTokens.has(zbwToken)) {
      zbwHit++;
    }
  });

  return zbwHit;
}

/**
 * 检索与问题最相关的文本块
 */
function zbwRetrieve(zbwQuestion, zbwChunks, zbwTopK) {
  const zbwLimit = zbwTopK || ZBW_TOP_K;
  const zbwQuestionTokens = zbwTokenize(zbwQuestion);

  const zbwScored = zbwChunks
    .map(function (zbwChunk) {
      return {
        zbw_content: zbwChunk.zbw_content,
        zbw_name: zbwChunk.zbw_name,
        zbw_chunk_index: zbwChunk.zbw_chunk_index,
        zbw_score: zbwScore(zbwQuestionTokens, zbwChunk.zbw_content)
      };
    })
    .filter(function (zbwChunk) {
      return zbwChunk.zbw_score > 0;
    })
    .sort(function (zbwA, zbwB) {
      return zbwB.zbw_score - zbwA.zbw_score;
    })
    .slice(0, zbwLimit);

  // 没有命中关键词时取前几块兜底，让模型回答"资料中未收录"
  if (zbwScored.length === 0) {
    return zbwChunks.slice(0, 2).map(function (zbwChunk) {
      return {
        zbw_content: zbwChunk.zbw_content,
        zbw_name: zbwChunk.zbw_name,
        zbw_chunk_index: zbwChunk.zbw_chunk_index,
        zbw_score: 0
      };
    });
  }

  return zbwScored;
}

module.exports = {
  ZBW_CHUNK_SIZE: ZBW_CHUNK_SIZE,
  zbwNormalizeText: zbwNormalizeText,
  zbwSplitChunks: zbwSplitChunks,
  zbwTokenize: zbwTokenize,
  zbwRetrieve: zbwRetrieve
};
