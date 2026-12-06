// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const path = require('path');
const fs = require('fs');
const zbwKbModel = require('../models/zbw_kb_model');
const zbwRag = require('./zbw_kb_rag');
const zbwParser = require('./zbw_kb_parser');

/**
 * 解析文本并入库存档
 */
async function zbwSaveText(zbwName, zbwExt, zbwSize, zbwText) {
  const zbwNormalized = zbwRag.zbwNormalizeText(zbwText);
  const zbwChunks = zbwRag.zbwSplitChunks(zbwNormalized);

  if (zbwNormalized.length < 10 || zbwChunks.length === 0) {
    throw new Error('未从文件中解析到有效文本');
  }

  const zbwFileId = await zbwKbModel.zbwInsertFile({
    name: zbwName,
    ext: zbwExt,
    size: zbwSize,
    chunkCount: zbwChunks.length,
    charCount: zbwNormalized.length
  });

  await zbwKbModel.zbwInsertChunks(zbwFileId, zbwChunks);

  return {
    id: zbwFileId,
    name: zbwName,
    ext: zbwExt,
    size: zbwSize,
    chunkCount: zbwChunks.length,
    charCount: zbwNormalized.length
  };
}

/**
 * 首次启动时自动导入 knowledge 目录下的示例知识库文件
 */
async function zbwSeedKnowledge() {
  const zbwCount = await zbwKbModel.zbwCountFiles();

  if (zbwCount > 0) {
    return;
  }

  const zbwDir = path.join(__dirname, '..', 'knowledge');

  if (!fs.existsSync(zbwDir)) {
    return;
  }

  const zbwFiles = fs.readdirSync(zbwDir).filter(function (zbwName) {
    return zbwName.toLowerCase().endsWith('.txt');
  });

  for (const zbwName of zbwFiles) {
    const zbwBuffer = fs.readFileSync(path.join(zbwDir, zbwName));
    const zbwText = zbwParser.zbwParseFile
      ? await zbwParser.zbwParseFile(zbwBuffer, '.txt')
      : zbwBuffer.toString('utf8');

    await zbwSaveText(zbwName, '.txt', zbwBuffer.length, zbwText);
    console.log('[知识库] 已导入示例文件：' + zbwName);
  }
}

module.exports = {
  zbwSaveText: zbwSaveText,
  zbwSeedKnowledge: zbwSeedKnowledge
};
