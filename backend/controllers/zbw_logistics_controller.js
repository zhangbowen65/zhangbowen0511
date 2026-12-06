// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash

const zbw_dialogue = require('../services/zbw_logistics_dialogue');

function zbw_get_message(zbw_body) {
  if (zbw_body && typeof zbw_body.message === 'string') {
    return zbw_body.message.trim();
  }

  if (zbw_body && Array.isArray(zbw_body.messages)) {
    const zbw_user_messages = zbw_body.messages.filter(function (zbw_item) {
      return zbw_item && zbw_item.role === 'user' && typeof zbw_item.content === 'string';
    });

    if (zbw_user_messages.length > 0) {
      return zbw_user_messages[zbw_user_messages.length - 1].content.trim();
    }
  }

  return '';
}

/**
 * 校园菜鸟驿站咨询接口
 * POST /api/logistics/chat
 */
function zbw_logistics_chat(zbw_req, zbw_res) {
  const zbw_message = zbw_get_message(zbw_req.body);

  if (!zbw_message) {
    return zbw_res.json({
      code: 1,
      msg: '咨询内容不能为空',
      data: null
    });
  }

  const zbw_result = zbw_dialogue.zbwCreateReply(zbw_message);

  console.log('[校园菜鸟驿站咨询]', zbw_message, '->', zbw_result.intent);

  return zbw_res.json({
    code: 0,
    msg: '回复成功',
    data: zbw_result
  });
}

module.exports = {
  zbwLogisticsChat: zbw_logistics_chat
};
