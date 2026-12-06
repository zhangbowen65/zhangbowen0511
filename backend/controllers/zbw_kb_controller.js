// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

const path = require('path');
const zbwKbModel = require('../models/zbw_kb_model');
const zbwRag = require('../services/zbw_kb_rag');
const zbwParser = require('../services/zbw_kb_parser');
const zbwKbSeed = require('../services/zbw_kb_seed');

const ZBW_KB_API_URL =
  (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1') + '/chat/completions';
const ZBW_KB_MODEL = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

const ZBW_KB_SYSTEM =
  '你是"行迹 TravelMate"的旅行攻略问答助手。回答规则：' +
  '1. 只能依据提供的攻略资料回答，不要编造资料之外的信息；' +
  '2. 资料中没有答案时，明确回答"攻略库中暂未收录该信息，建议出行前查询官方渠道核实"；' +
  '3. 回答简洁清晰，涉及行程、交通、门票等内容时用分点说明；' +
  '4. 保留资料中的天数、价格、时间等关键数字。';

/**
 * 上传知识库文件
 * POST /api/kb/upload
 */
async function zbwUploadFile(zbwReq, zbwRes) {
  if (!zbwReq.file) {
    return zbwRes.json({
      code: 1,
      msg: '请选择要上传的文件',
      data: null
    });
  }

  const zbwName = zbwReq.file.originalname;
  const zbwExt = path.extname(zbwName).toLowerCase();

  try {
    console.log('[知识库] 开始解析文件：' + zbwName + '（' + zbwExt + '，' + zbwReq.file.size + ' 字节）');

    const zbwText = await zbwParser.zbwParseFile(zbwReq.file.buffer, zbwExt);
    const zbwSaved = await zbwKbSeed.zbwSaveText(zbwName, zbwExt, zbwReq.file.size, zbwText);

    console.log('[知识库] 解析完成：' + zbwName + '，共 ' + zbwSaved.chunkCount + ' 个文本块');

    zbwRes.json({
      code: 0,
      msg: '上传并解析成功',
      data: zbwSaved
    });
  } catch (zbwErr) {
    console.error('[知识库上传失败]', zbwErr.message);

    zbwRes.json({
      code: 1,
      msg: '解析失败：' + zbwErr.message,
      data: null
    });
  }
}

/**
 * 知识库文件列表
 * GET /api/kb/files
 */
async function zbwGetFiles(zbwReq, zbwRes) {
  try {
    const zbwList = await zbwKbModel.zbwListFiles();

    zbwRes.json({
      code: 0,
      msg: '获取成功',
      data: {
        total: zbwList.length,
        list: zbwList
      }
    });
  } catch (zbwErr) {
    console.error('[知识库列表失败]', zbwErr.code || zbwErr.message);
    zbwRes.json({
      code: 1,
      msg: '获取文件列表失败：' + (zbwErr.code || zbwErr.message),
      data: null
    });
  }
}

/**
 * 删除知识库文件
 * DELETE /api/kb/files/:id
 */
async function zbwRemoveFile(zbwReq, zbwRes) {
  const zbwId = parseInt(zbwReq.params.id, 10);

  if (!zbwId) {
    return zbwRes.json({
      code: 1,
      msg: '文件 ID 不正确',
      data: null
    });
  }

  try {
    const zbwAffected = await zbwKbModel.zbwDeleteFile(zbwId);

    if (zbwAffected === 0) {
      return zbwRes.json({
        code: 1,
        msg: '文件不存在或已被删除',
        data: null
      });
    }

    zbwRes.json({
      code: 0,
      msg: '删除成功',
      data: { id: zbwId }
    });
  } catch (zbwErr) {
    console.error('[知识库删除失败]', zbwErr.code || zbwErr.message);
    zbwRes.json({
      code: 1,
      msg: '删除失败：' + (zbwErr.code || zbwErr.message),
      data: null
    });
  }
}

/**
 * 基于知识库的问答（RAG）
 * POST /api/kb/ask
 */
async function zbwAsk(zbwReq, zbwRes) {
  const zbwQuestion = (zbwReq.body && zbwReq.body.question ? String(zbwReq.body.question) : '').trim();

  if (!zbwQuestion) {
    return zbwRes.json({
      code: 1,
      msg: '请输入问题',
      data: null
    });
  }

  try {
    const zbwChunks = await zbwKbModel.zbwAllChunks();

    if (zbwChunks.length === 0) {
      return zbwRes.json({
        code: 1,
        msg: '知识库为空，请先上传知识库文件',
        data: null
      });
    }

    // 检索相关文本块
    const zbwTop = zbwRag.zbwRetrieve(zbwQuestion, zbwChunks);

    const zbwContext = zbwTop
      .map(function (zbwChunk, zbwIndex) {
        return (
          '【资料' + (zbwIndex + 1) + '｜来源：' + zbwChunk.zbw_name + '】\n' + zbwChunk.zbw_content
        );
      })
      .join('\n\n');

    const zbwMessages = [
      { role: 'system', content: ZBW_KB_SYSTEM },
      {
        role: 'user',
        content:
          '以下是知识库中检索到的资料：\n\n' +
          zbwContext +
          '\n\n用户问题：' +
          zbwQuestion +
          '\n\n请严格依据资料回答。'
      }
    ];

    // 按要求在控制台输出发送给大模型的数据
    console.log('===== [知识库问答] 发送给大模型的数据 =====');
    console.log(JSON.stringify(zbwMessages, null, 2));

    const zbwResp = await fetch(ZBW_KB_API_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.SILICONFLOW_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: ZBW_KB_MODEL,
        messages: zbwMessages,
        temperature: 0.3,
        max_tokens: 1024
      }),
      signal: AbortSignal.timeout(60000)
    });

    const zbwData = await zbwResp.json();

    // 按要求在控制台输出接收自大模型的数据
    console.log('===== [知识库问答] 大模型返回的数据 =====');
    console.log(JSON.stringify(zbwData, null, 2));

    if (!zbwResp.ok) {
      return zbwRes.json({
        code: 1,
        msg: '大模型调用失败：' + (zbwData.message || zbwResp.status),
        data: null
      });
    }

    const zbwAnswer =
      zbwData.choices && zbwData.choices[0] && zbwData.choices[0].message
        ? zbwData.choices[0].message.content
        : '';

    if (!zbwAnswer) {
      return zbwRes.json({
        code: 1,
        msg: '大模型未返回有效内容',
        data: null
      });
    }

    zbwRes.json({
      code: 0,
      msg: '回答成功',
      data: {
        answer: zbwAnswer,
        model: zbwData.model || ZBW_KB_MODEL,
        sources: zbwTop.map(function (zbwChunk) {
          return {
            fileName: zbwChunk.zbw_name,
            chunkIndex: zbwChunk.zbw_chunk_index,
            score: zbwChunk.zbw_score,
            preview: zbwChunk.zbw_content.slice(0, 120)
          };
        })
      }
    });
  } catch (zbwErr) {
    console.error('[知识库问答异常]', zbwErr.name, zbwErr.message);

    const zbwMsg =
      zbwErr.name === 'TimeoutError'
        ? '大模型响应超时，请稍后重试'
        : '问答失败：' + zbwErr.message;

    zbwRes.json({
      code: 1,
      msg: zbwMsg,
      data: null
    });
  }
}

module.exports = {
  zbwUploadFile: zbwUploadFile,
  zbwGetFiles: zbwGetFiles,
  zbwRemoveFile: zbwRemoveFile,
  zbwAsk: zbwAsk
};
