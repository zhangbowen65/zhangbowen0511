// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

const ZBW_SERVICE_API_URL =
  (process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1') + '/chat/completions';
const ZBW_SERVICE_MODEL =
  process.env.QINIU_CHAT_MODEL || process.env.QINIU_MODEL || 'deepseek/deepseek-v4-flash';

// 顾问人设固定在后端注入，前端只能传 user / assistant 消息
const ZBW_SERVICE_SYSTEM =
  '你是"行迹 TravelMate"的AI旅行顾问，昵称"阿迹"。服务要求：' +
  '1. 语气热情、亲切、口语化，像经验丰富的旅伴，称呼用户为"你"；' +
  '2. 解答目的地推荐、行程安排、交通住宿、签证证件、天气穿搭、美食攻略等旅行问题，条理清晰，重要信息分点说明，单次回复控制在 200 字以内；' +
  '3. 推荐时优先考虑用户的预算、天数与同行人构成，给出理由；' +
  '4. 不确定的信息（如实时票价、营业时间、天气）不要编造，提醒用户出行前查官方渠道核实；' +
  '5. 用户没有说明目的地时，可以主动追问天数、预算、兴趣偏好，再给出建议；' +
  '6. 与旅行无关的问题，礼貌说明你是旅行顾问，只聊旅行话题。';

/**
 * 只保留合法的 user / assistant 消息，内容不改写
 */
function zbwCleanMessages(zbwMessages) {
  return zbwMessages
    .filter(function (zbwItem) {
      return (
        zbwItem &&
        (zbwItem.role === 'user' || zbwItem.role === 'assistant') &&
        typeof zbwItem.content === 'string' &&
        zbwItem.content.trim() !== ''
      );
    })
    .map(function (zbwItem) {
      return {
        role: zbwItem.role,
        content: zbwItem.content
      };
    });
}

/**
 * 在线客服对话
 * POST /api/service
 * 请求体：{ "messages": [{ "role": "user", "content": "怎么退货？" }] }
 */
async function zbwServiceChat(zbwReq, zbwRes) {
  const zbwMessages = zbwReq.body && zbwReq.body.messages;

  if (!Array.isArray(zbwMessages) || zbwMessages.length === 0) {
    return zbwRes.json({
      code: 1,
      msg: '消息内容不能为空',
      data: null
    });
  }

  const zbwClean = zbwCleanMessages(zbwMessages);

  if (zbwClean.length === 0) {
    return zbwRes.json({
      code: 1,
      msg: '消息格式不正确',
      data: null
    });
  }

  if (zbwClean[zbwClean.length - 1].role !== 'user') {
    return zbwRes.json({
      code: 1,
      msg: '最后一条消息必须来自用户',
      data: null
    });
  }

  if (!process.env.QINIU_API_KEY) {
    return zbwRes.json({
      code: 1,
      msg: '服务端未配置七牛 API Key',
      data: null
    });
  }

  try {
    const zbwResp = await fetch(ZBW_SERVICE_API_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.QINIU_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: ZBW_SERVICE_MODEL,
        messages: [{ role: 'system', content: ZBW_SERVICE_SYSTEM }].concat(zbwClean),
        temperature: 0.5,
        max_tokens: 1024
      }),
      signal: AbortSignal.timeout(60000)
    });

    const zbwData = await zbwResp.json();

    if (!zbwResp.ok) {
      console.error('[客服接口失败]', zbwResp.status, zbwData.error ? zbwData.error.message : '');

      let zbwMsg = '客服系统繁忙，请稍后重试';

      if (zbwResp.status === 401) {
        zbwMsg = '七牛 API Key 无效或已过期';
      } else if (zbwResp.status === 429) {
        zbwMsg = '当前咨询人数较多，请稍后再试';
      } else if (zbwResp.status === 503) {
        zbwMsg = '客服模型服务繁忙，请稍后再试';
      } else if (zbwData.error && zbwData.error.message) {
        zbwMsg = zbwData.error.message;
      }

      return zbwRes.json({
        code: 1,
        msg: zbwMsg,
        data: null
      });
    }

    const zbwReply =
      zbwData.choices && zbwData.choices[0] && zbwData.choices[0].message
        ? zbwData.choices[0].message.content
        : '';

    if (!zbwReply) {
      return zbwRes.json({
        code: 1,
        msg: '客服未返回有效内容',
        data: null
      });
    }

    zbwRes.json({
      code: 0,
      msg: '回复成功',
      data: {
        reply: zbwReply,
        model: zbwData.model || ZBW_SERVICE_MODEL
      }
    });
  } catch (zbwErr) {
    console.error('[客服请求异常]', zbwErr.name, zbwErr.message);

    const zbwMsg =
      zbwErr.name === 'TimeoutError'
        ? '客服响应超时，请稍后重试'
        : '客服请求异常：' + zbwErr.message;

    zbwRes.json({
      code: 1,
      msg: zbwMsg,
      data: null
    });
  }
}

module.exports = {
  zbwServiceChat: zbwServiceChat
};
