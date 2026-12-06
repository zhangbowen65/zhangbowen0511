// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

/**
 * 支持的对话供应商，全部从环境变量读取配置
 */
const ZBW_PROVIDERS = {
  siliconflow: {
    name: '硅基流动',
    url: (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1') + '/chat/completions',
    key: process.env.SILICONFLOW_API_KEY,
    model: process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash'
  },
  qiniu: {
    name: '七牛',
    url: (process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1') + '/chat/completions',
    key: process.env.QINIU_API_KEY,
    // 七牛的免费模型常被全局限流，聊天默认用稳定的付费模型，可在 .env 覆盖
    model: process.env.QINIU_CHAT_MODEL || 'deepseek/deepseek-v4-flash'
  }
};

/**
 * 第一步：清洗前端发来的 messages 数组
 * 只保留合法的 user / assistant 消息，内容不改写、不截断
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
 * AI 聊天（支持硅基流动 / 七牛切换）
 * POST /api/chat
 * 请求体：{ "provider": "siliconflow" | "qiniu", "messages": [...] }
 */
async function zbwChat(zbwReq, zbwRes) {
  const zbwMessages = zbwReq.body && zbwReq.body.messages;
  const zbwProviderKey = (zbwReq.body && zbwReq.body.provider) || 'siliconflow';
  const zbwProvider = ZBW_PROVIDERS[zbwProviderKey];

  if (!zbwProvider) {
    return zbwRes.json({
      code: 1,
      msg: '不支持的模型供应商：' + zbwProviderKey,
      data: null
    });
  }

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

  if (!zbwProvider.key) {
    return zbwRes.json({
      code: 1,
      msg: '服务端未配置' + zbwProvider.name + '的 API Key',
      data: null
    });
  }

  try {
    // 第二步：按所选供应商带上对应 Key，把 messages 转发出去
    console.log(
      '[AI 对话] 供应商：' + zbwProvider.name + '（' + zbwProviderKey + '），模型：' + zbwProvider.model
    );

    const zbwResp = await fetch(zbwProvider.url, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + zbwProvider.key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: zbwProvider.model,
        messages: zbwClean,
        temperature: 0.7,
        max_tokens: 2048
      }),
      signal: AbortSignal.timeout(60000)
    });

    const zbwData = await zbwResp.json();

    if (!zbwResp.ok) {
      const zbwErrMsg =
        zbwData.error && zbwData.error.message
          ? zbwData.error.message
          : zbwData.message || '';

      console.error('[AI 接口失败]', zbwProvider.name, zbwResp.status, zbwErrMsg);

      let zbwMsg = 'AI 接口调用失败';

      if (zbwResp.status === 401) {
        zbwMsg = 'API Key 无效或已过期';
      } else if (zbwResp.status === 429) {
        zbwMsg = zbwProvider.name + '当前请求过多，请稍后再试';
      } else if (zbwResp.status === 503) {
        zbwMsg = '模型服务繁忙，请稍后再试';
      } else if (zbwErrMsg) {
        zbwMsg = zbwErrMsg;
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
        msg: 'AI 未返回有效内容',
        data: null
      });
    }

    zbwRes.json({
      code: 0,
      msg: '回复成功',
      data: {
        // 第三步：把模型的回答原样返回给前端
        reply: zbwReply,
        provider: zbwProviderKey,
        providerName: zbwProvider.name,
        model: zbwData.model || zbwProvider.model
      }
    });
  } catch (zbwErr) {
    console.error('[AI 请求异常]', zbwProvider.name, zbwErr.name, zbwErr.message);

    const zbwMsg =
      zbwErr.name === 'TimeoutError'
        ? 'AI 响应超时，请稍后重试'
        : 'AI 请求异常：' + zbwErr.message;

    zbwRes.json({
      code: 1,
      msg: zbwMsg,
      data: null
    });
  }
}

module.exports = {
  zbwChat: zbwChat
};
