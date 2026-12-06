// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash

const zbw_faq_rules = [
  {
    id: 'zbw_greeting',
    keywords: ['你好', '嗨', '在吗', 'hello', 'hi'],
    reply:
      '你好呀，我是校园菜鸟驿站客服。取件、寄件、包裹异常和驿站规则都可以问我。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_holiday',
    keywords: ['节假日', '放假', '寒假', '暑假', '寒暑假'],
    reply:
      '节假日驿站正常营业，时间是每天 09:00-21:00。寒暑假是否营业要以驿站另行通知为准。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_arrival_code',
    keywords: ['取件码', '提货码', '验证码', '快递到没到', '到没到', '到了吗', '查快递', '物流到哪'],
    reply:
      '我这边不能直接查询你的单号。包裹到站后，可以在菜鸟 APP 或短信里查看取件码；也可以用手机号后四位到人工窗口咨询。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_hours_location',
    keywords: ['营业时间', '几点开门', '几点关门', '什么时候营业', '位置', '在哪里', '怎么走', '食堂'],
    reply:
      '驿站周一至周日 09:00-21:00 营业，位置在学校食堂一楼西侧菜鸟驿站。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_locker',
    keywords: ['快递柜', '自助柜', '柜子', '人工窗口', '放柜'],
    reply:
      '支持驿站自助取件柜，也可以到人工窗口取件。到店后凭取件码或手机号后四位办理即可。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_missing_package',
    keywords: ['找不到', '没收到', '没有收到', '显示签收', '签收了', '丢件', '丢了', '不见了'],
    reply:
      '建议按这个顺序处理：1. 在菜鸟 APP 和物流详情里确认签收位置；2. 带手机号后四位到人工窗口查件；3. 仍找不到就现场登记投诉，并联系对应快递官方客服核实。还有其他驿站相关问题吗？',
    urgent: true,
    needsHuman: true
  },
  {
    id: 'zbw_proxy_pickup',
    keywords: ['代取', '帮同学', '替别人', '代收', '帮我取', '别人取'],
    reply:
      '可以帮同学代取，取件时准备好对方的取件码，或提供对应包裹绑定的手机号后四位；如果现场核验不通过，请让本人到人工窗口处理。还有其他驿站相关问题吗？',
    needsHuman: true
  },
  {
    id: 'zbw_storage',
    keywords: ['保存', '存放', '滞留', '保管', '几天', '超期', '退回', '滞留费'],
    reply:
      '包裹免费存放 3 天，超过 3 天每天收取 1 元滞留费，最长存放 7 天；超过 7 天会按原路退回。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_forbidden',
    keywords: ['充电宝', '锂电池', '生鲜', '易燃', '易爆', '违禁品', '能不能寄'],
    reply:
      '生鲜、锂电池、易燃易爆等违禁品不代收，也不能寄。充电宝属于锂电池，不能寄；普通化妆品是否能寄要看具体品类，建议带到人工窗口确认。还有其他驿站相关问题吗？',
    needsHuman: true
  },
  {
    id: 'zbw_shipping_price',
    keywords: ['寄件价格', '多少钱', '运费', '收费', '寄快递贵吗', '价格'],
    reply:
      '寄件价格按目的地、重量和快递公司计算，驿站会现场称重。可以在菜鸟裹裹下单后到驿站寄件，具体金额以下单页面和现场称重为准。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_shipping_process',
    keywords: ['怎么寄', '寄件流程', '寄快递', '寄东西', '下单寄件', '收件人'],
    reply:
      '寄件流程：在菜鸟裹裹下单，带包裹到驿站，工作人员称重核价后收件。寄件截止 20:30，20:30 后不再收当天包裹。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_supported_express',
    keywords: ['支持哪些快递', '什么快递', '中通', '圆通', '申通', '韵达', '极兔', '邮政', '顺丰', '京东'],
    reply:
      '驿站支持中通、圆通、申通、韵达、极兔和邮政。顺丰、京东不进驿站，包裹会直达校门口自提点。还有其他驿站相关问题吗？'
  },
  {
    id: 'zbw_complaint',
    keywords: ['投诉', '申诉', '反馈', '丢失怎么处理', '怎么处理丢件'],
    reply:
      '遇到丢件或服务问题，先带取件码、手机号后四位和物流信息到人工窗口登记；驿站会协助核查。涉及运输环节的，还需要联系对应快递官方客服处理。还有其他驿站相关问题吗？',
    needsHuman: true
  },
  {
    id: 'zbw_fallback',
    keywords: [],
    reply:
      '这个问题我暂时无法确认，建议到食堂一楼西侧驿站人工窗口咨询，或在菜鸟 APP 联系官方客服。还有其他驿站相关问题吗？',
    needsHuman: true
  }
];

function zbw_normalize_text(zbw_text) {
  return String(zbw_text || '')
    .trim()
    .toLowerCase()
    .replace(/[\s，。！？、；：,.!?;:]+/g, '');
}

function zbw_match_rule(zbw_text) {
  const zbw_normalized = zbw_normalize_text(zbw_text);
  let zbw_best_rule = zbw_faq_rules[zbw_faq_rules.length - 1];
  let zbw_best_score = 0;

  zbw_faq_rules.forEach(function (zbw_rule) {
    const zbw_score = zbw_rule.keywords.reduce(function (zbw_total, zbw_keyword) {
      return zbw_total + (zbw_normalized.includes(zbw_normalize_text(zbw_keyword)) ? 1 : 0);
    }, 0);

    if (zbw_score > zbw_best_score) {
      zbw_best_rule = zbw_rule;
      zbw_best_score = zbw_score;
    }
  });

  return {
    rule: zbw_best_rule,
    score: zbw_best_score
  };
}

function zbw_create_reply(zbw_message) {
  const zbw_match = zbw_match_rule(zbw_message);
  const zbw_is_urgent = /着急|急用|马上|赶紧|很急/.test(String(zbw_message || ''));
  const zbw_reply = zbw_is_urgent && zbw_match.rule.urgent
    ? '先别着急，' + zbw_match.rule.reply
    : zbw_match.rule.reply;

  return {
    reply: zbw_reply,
    intent: zbw_match.rule.id,
    matched: zbw_match.score > 0,
    needsHuman: Boolean(zbw_match.rule.needsHuman),
    faqId: zbw_match.rule.id,
    quickReplies: ['取件码在哪里看？', '包裹能存几天？', '怎么寄件？']
  };
}

module.exports = {
  zbwFaqRules: zbw_faq_rules,
  zbwCreateReply: zbw_create_reply
};
