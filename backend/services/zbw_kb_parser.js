// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const mammoth = require('mammoth');
const pdfParse = require('pdf-parse');
const WordExtractor = require('word-extractor');
const JSZip = require('jszip');

const ZBW_SUPPORTED_EXTS = ['.txt', '.md', '.pdf', '.doc', '.docx', '.ppt', '.pptx'];

// 解码 XML 中的常见实体
function zbwDecodeEntities(zbwText) {
  return zbwText
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

// 文本文件优先按 UTF-8 解码，出现大量乱码时回退 GBK
function zbwDecodeText(zbwBuffer) {
  let zbwText = zbwBuffer.toString('utf8');
  const zbwBadCount = (zbwText.match(/\uFFFD/g) || []).length;

  if (zbwBadCount > 5) {
    try {
      const iconv = require('iconv-lite');
      zbwText = iconv.decode(zbwBuffer, 'gbk');
    } catch (zbwErr) {
      console.error('[GBK 解码失败]', zbwErr.message);
    }
  }

  return zbwText;
}

// docx：mammoth 提取纯文本
async function zbwParseDocx(zbwBuffer) {
  const zbwResult = await mammoth.extractRawText({ buffer: zbwBuffer });
  return zbwResult.value;
}

// doc：word-extractor 处理旧版二进制 Word
async function zbwParseDoc(zbwBuffer) {
  const zbwExtractor = new WordExtractor();
  const zbwDoc = await zbwExtractor.extract(zbwBuffer);
  return zbwDoc.getBody();
}

// pdf：pdf-parse 提取文本层
async function zbwParsePdf(zbwBuffer) {
  const zbwResult = await pdfParse(zbwBuffer);
  return zbwResult.text;
}

// pptx：解压后按页读取 <a:t> 文本节点
async function zbwParsePptx(zbwBuffer) {
  const zbwZip = await JSZip.loadAsync(zbwBuffer);

  const zbwSlideNames = Object.keys(zbwZip.files)
    .filter(function (zbwName) {
      return /^ppt\/slides\/slide\d+\.xml$/.test(zbwName);
    })
    .sort(function (zbwA, zbwB) {
      const zbwNumA = parseInt(zbwA.match(/slide(\d+)\.xml/)[1], 10);
      const zbwNumB = parseInt(zbwB.match(/slide(\d+)\.xml/)[1], 10);
      return zbwNumA - zbwNumB;
    });

  const zbwPages = [];

  for (const zbwName of zbwSlideNames) {
    const zbwXml = await zbwZip.file(zbwName).async('string');
    const zbwReg = /<a:t>([\s\S]*?)<\/a:t>/g;
    const zbwParts = [];
    let zbwMatch;

    while ((zbwMatch = zbwReg.exec(zbwXml)) !== null) {
      const zbwLine = zbwDecodeEntities(zbwMatch[1]).trim();
      if (zbwLine) {
        zbwParts.push(zbwLine);
      }
    }

    if (zbwParts.length > 0) {
      zbwPages.push('第 ' + (zbwPages.length + 1) + ' 页：' + zbwParts.join(' '));
    }
  }

  return zbwPages.join('\n\n');
}

/**
 * 按扩展名解析文件为纯文本
 */
async function zbwParseFile(zbwBuffer, zbwExt) {
  switch (zbwExt) {
    case '.txt':
    case '.md':
      return zbwDecodeText(zbwBuffer);
    case '.docx':
      return zbwParseDocx(zbwBuffer);
    case '.doc':
      return zbwParseDoc(zbwBuffer);
    case '.pdf':
      return zbwParsePdf(zbwBuffer);
    case '.pptx':
      return zbwParsePptx(zbwBuffer);
    case '.ppt':
      throw new Error('暂不支持旧版 .ppt 格式，请用 PowerPoint 另存为 .pptx 后重新上传');
    default:
      throw new Error('不支持的文件类型：' + zbwExt);
  }
}

module.exports = {
  ZBW_SUPPORTED_EXTS: ZBW_SUPPORTED_EXTS,
  zbwParseFile: zbwParseFile
};
