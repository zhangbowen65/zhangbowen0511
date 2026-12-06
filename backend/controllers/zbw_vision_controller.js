// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

const ZBW_VL_API_URL =
  (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1') + '/chat/completions';
const ZBW_VL_MODEL = process.env.SILICONFLOW_VL_MODEL || 'Qwen/Qwen3-VL-8B-Instruct';

const ZBW_VL_PROMPT =
  '你是旅行地标识别助手。请用中文识别这张照片：' +
  '1. 判断是否为知名地标/景点，若是，给出名称、所在城市或国家；' +
  '2. 简要介绍其历史背景或特色亮点（100字内）；' +
  '3. 给出1-2条游览建议（最佳游览时间或拍照机位）；' +
  '4. 若无法确定具体地标，如实说明，并描述画面中的建筑/自然景观风格。整体控制在 200 字以内。';

/**
 * 图像识别：上传图片，返回模型生成的描述
 * POST /api/vision
 */
async function zbwDescribeImage(zbwReq, zbwRes) {
  if (!zbwReq.file) {
    return zbwRes.json({
      code: 1,
      msg: '请选择要识别的图片',
      data: null
    });
  }

  if (!process.env.SILICONFLOW_API_KEY) {
    return zbwRes.json({
      code: 1,
      msg: '服务端未配置硅基流动 API Key',
      data: null
    });
  }

  const zbwDataUrl =
    'data:' + zbwReq.file.mimetype + ';base64,' + zbwReq.file.buffer.toString('base64');

  const zbwMessages = [
    {
      role: 'user',
      content: [
        { type: 'text', text: ZBW_VL_PROMPT },
        { type: 'image_url', image_url: { url: zbwDataUrl } }
      ]
    }
  ];

  // 控制台输出发送给大模型的数据（base64 过长，打印时省略）
  console.log('===== [图像识别] 发送给大模型的数据 =====');
  console.log(
    JSON.stringify(
      {
        model: ZBW_VL_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: ZBW_VL_PROMPT },
              {
                type: 'image_url',
                image_url: { url: 'data:' + zbwReq.file.mimetype + ';base64,（图片数据 ' + zbwDataUrl.length + ' 字符，已省略）' }
              }
            ]
          }
        ]
      },
      null,
      2
    )
  );

  try {
    const zbwResp = await fetch(ZBW_VL_API_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.SILICONFLOW_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: ZBW_VL_MODEL,
        messages: zbwMessages,
        temperature: 0.4,
        max_tokens: 512
      }),
      signal: AbortSignal.timeout(60000)
    });

    const zbwResult = await zbwResp.json();

    // 控制台输出接收自大模型的数据
    console.log('===== [图像识别] 大模型返回的数据 =====');
    console.log(JSON.stringify(zbwResult, null, 2));

    if (!zbwResp.ok) {
      const zbwErrMsg =
        zbwResult.error && zbwResult.error.message
          ? zbwResult.error.message
          : zbwResult.message || '状态码 ' + zbwResp.status;

      return zbwRes.json({
        code: 1,
        msg: '图像识别失败：' + zbwErrMsg,
        data: null
      });
    }

    const zbwDescription =
      zbwResult.choices && zbwResult.choices[0] && zbwResult.choices[0].message
        ? zbwResult.choices[0].message.content
        : '';

    if (!zbwDescription) {
      return zbwRes.json({
        code: 1,
        msg: '模型未返回描述内容',
        data: null
      });
    }

    zbwRes.json({
      code: 0,
      msg: '识别成功',
      data: {
        description: zbwDescription,
        model: zbwResult.model || ZBW_VL_MODEL,
        imageName: zbwReq.file.originalname,
        imageSize: zbwReq.file.size
      }
    });
  } catch (zbwErr) {
    console.error('[图像识别异常]', zbwErr.name, zbwErr.message);

    zbwRes.json({
      code: 1,
      msg:
        zbwErr.name === 'TimeoutError'
          ? '图像识别超时，请稍后重试'
          : '图像识别异常：' + zbwErr.message,
      data: null
    });
  }
}

module.exports = {
  zbwDescribeImage: zbwDescribeImage
};
