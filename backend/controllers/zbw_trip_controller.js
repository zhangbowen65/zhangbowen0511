// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

const zbwTripModel = require('../models/zbw_trip_model');

const ZBW_PLAN_API_URL =
  (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1') + '/chat/completions';
const ZBW_PLAN_MODEL = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

// 结构化输出：先约定 JSON 结构，再让模型严格按结构返回（Harness Engineering）
const ZBW_PLAN_SYSTEM =
  '你是资深旅行规划师，根据用户给定的目的地、天数、预算、同行人、节奏与偏好，生成一份可执行的旅行行程。' +
  '你必须只输出一个 JSON 对象，不要输出任何解释文字、不要使用 Markdown 代码块。JSON 结构如下：\n' +
  '{"destination":"目的地","summary":"一句话行程亮点概括(50字内)","totalCost":"预估总花费，如：人均约2500元",' +
  '"daily":[{"day":1,"title":"当日主题","spots":[{"time":"09:00","name":"景点名","desc":"游玩建议(40字内)"}],' +
  '"meals":"当日餐饮推荐","transport":"当日交通建议","estCost":"当日预估花费"}],"tips":["实用贴士，3至5条"]}\n' +
  '要求：1. daily 的元素个数必须等于天数；2. 每天安排 2-4 个景点，时间从早上到晚上合理排布；' +
  '3. 餐饮推荐当地特色；4. 预算与节奏要匹配用户给出的档位；5. 景点安排要符合地理路线，避免折返；' +
  '6. 所有内容使用中文。';

/**
 * 从模型返回的文本中提取 JSON（容忍 ```json 代码块包裹）
 */
function zbwExtractJson(zbwText) {
  const zbwTrimmed = String(zbwText || '').trim();

  const zbwMatch = zbwTrimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const zbwRaw = zbwMatch ? zbwMatch[1] : zbwTrimmed;

  // 截取第一个 { 到最后一个 }，避免模型在前后附带说明
  const zbwStart = zbwRaw.indexOf('{');
  const zbwEnd = zbwRaw.lastIndexOf('}');

  if (zbwStart === -1 || zbwEnd <= zbwStart) {
    throw new Error('返回内容中未找到 JSON');
  }

  return JSON.parse(zbwRaw.slice(zbwStart, zbwEnd + 1));
}

/**
 * 校验结构化输出的字段与类型，不合法时给出具体原因
 */
function zbwValidatePlan(zbwPlan, zbwExpectDays) {
  if (!zbwPlan || typeof zbwPlan !== 'object') {
    return '返回的不是 JSON 对象';
  }
  if (!zbwPlan.destination || typeof zbwPlan.destination !== 'string') {
    return '缺少 destination 字段';
  }
  if (typeof zbwPlan.summary !== 'string' || !zbwPlan.summary.trim()) {
    return '缺少 summary 字段';
  }
  if (!Array.isArray(zbwPlan.daily) || zbwPlan.daily.length === 0) {
    return '缺少 daily 行程数组';
  }
  if (zbwExpectDays && zbwPlan.daily.length !== zbwExpectDays) {
    return 'daily 天数(' + zbwPlan.daily.length + ')与要求(' + zbwExpectDays + ')不一致';
  }

  for (const zbwDay of zbwPlan.daily) {
    if (!Array.isArray(zbwDay.spots) || zbwDay.spots.length === 0) {
      return '第 ' + zbwDay.day + ' 天缺少 spots';
    }
    for (const zbwSpot of zbwDay.spots) {
      if (!zbwSpot.name || !zbwSpot.time) {
        return '景点缺少 name 或 time 字段';
      }
    }
  }

  if (!Array.isArray(zbwPlan.tips)) {
    zbwPlan.tips = [];
  }

  return null;
}

/**
 * 调用大模型生成行程 JSON（失败自动重试一次）
 */
async function zbwCallPlanModel(zbwUserPrompt, zbwExpectDays) {
  const zbwMessages = [
    { role: 'system', content: ZBW_PLAN_SYSTEM },
    { role: 'user', content: zbwUserPrompt }
  ];

  // 控制台留证：发送给大模型的数据
  console.log('===== [行程规划] 发送给大模型的数据 =====');
  console.log(JSON.stringify(zbwMessages, null, 2));

  let zbwLastErr = '';

  for (let zbwAttempt = 1; zbwAttempt <= 2; zbwAttempt++) {
    const zbwResp = await fetch(ZBW_PLAN_API_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.SILICONFLOW_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: ZBW_PLAN_MODEL,
        messages: zbwMessages.concat(
          zbwAttempt > 1
            ? [
                {
                  role: 'user',
                  content:
                    '上一次输出无法解析或字段不完整（原因：' +
                    zbwLastErr +
                    '）。请重新输出，只输出一个符合结构的完整 JSON 对象，不要有任何多余文字。'
                }
              ]
            : []
        ),
        temperature: 0.3,
        max_tokens: 4096
      }),
      signal: AbortSignal.timeout(120000)
    });

    const zbwData = await zbwResp.json();

    // 控制台留证：大模型返回的数据
    console.log('===== [行程规划] 大模型返回的数据（第 ' + zbwAttempt + ' 次） =====');
    console.log(JSON.stringify(zbwData, null, 2));

    if (!zbwResp.ok) {
      zbwLastErr =
        (zbwData.error && zbwData.error.message) || 'HTTP ' + zbwResp.status;
      continue;
    }

    const zbwContent =
      zbwData.choices && zbwData.choices[0] && zbwData.choices[0].message
        ? zbwData.choices[0].message.content
        : '';

    if (!zbwContent) {
      zbwLastErr = '模型未返回内容';
      continue;
    }

    try {
      const zbwPlan = zbwExtractJson(zbwContent);
      const zbwErr = zbwValidatePlan(zbwPlan, zbwExpectDays);

      if (zbwErr) {
        zbwLastErr = zbwErr;
        continue;
      }

      return { plan: zbwPlan, model: zbwData.model || ZBW_PLAN_MODEL };
    } catch (zbwParseErr) {
      zbwLastErr = 'JSON 解析失败：' + zbwParseErr.message;
    }
  }

  throw new Error(zbwLastErr || '模型连续两次输出均不符合要求');
}

/**
 * 生成旅行行程（结构化 JSON 输出并落库）
 * POST /api/trip/plan
 * 请求体：{ "destination":"成都", "days":3, "budget":"人均1000-3000", "companion":"家庭", "pace":"适中", "preference":"美食,历史文化" }
 */
async function zbwCreatePlan(zbwReq, zbwRes) {
  const zbwBody = zbwReq.body || {};
  const zbwDestination = String(zbwBody.destination || '').trim();
  const zbwDays = parseInt(zbwBody.days, 10);
  const zbwBudget = String(zbwBody.budget || '不限').trim();
  const zbwCompanion = String(zbwBody.companion || '不限').trim();
  const zbwPace = String(zbwBody.pace || '适中').trim();
  const zbwPreference = String(zbwBody.preference || '').trim();

  if (!zbwDestination) {
    return zbwRes.json({ code: 1, msg: '请填写目的地', data: null });
  }

  if (!zbwDays || zbwDays < 1 || zbwDays > 7) {
    return zbwRes.json({ code: 1, msg: '天数必须在 1-7 之间', data: null });
  }

  if (!process.env.SILICONFLOW_API_KEY) {
    return zbwRes.json({ code: 1, msg: '服务端未配置硅基流动 API Key', data: null });
  }

  const zbwUserPrompt =
    '目的地：' + zbwDestination +
    '；旅行天数：' + zbwDays + ' 天' +
    '；预算：' + zbwBudget +
    '；同行人：' + zbwCompanion +
    '；行程节奏：' + zbwPace +
    (zbwPreference ? '；兴趣偏好：' + zbwPreference : '') +
    '。请输出符合结构的 JSON 行程。';

  try {
    const zbwResult = await zbwCallPlanModel(zbwUserPrompt, zbwDays);
    const zbwPlan = zbwResult.plan;

    // 兜底补全，保证前端拿到的字段稳定
    zbwPlan.destination = zbwPlan.destination || zbwDestination;
    zbwPlan.days = zbwDays;

    const zbwPlanId = await zbwTripModel.zbwInsertPlan({
      destination: zbwDestination,
      days: zbwDays,
      budget: zbwBudget,
      companion: zbwCompanion,
      preference: zbwPreference,
      summary: zbwPlan.summary || '',
      planJson: JSON.stringify(zbwPlan),
      model: zbwResult.model
    });

    console.log('[行程规划] 已保存行程 #' + zbwPlanId + '：' + zbwDestination + ' ' + zbwDays + ' 日');

    zbwRes.json({
      code: 0,
      msg: '行程生成成功',
      data: {
        planId: zbwPlanId,
        destination: zbwPlan.destination,
        days: zbwPlan.days,
        summary: zbwPlan.summary,
        totalCost: zbwPlan.totalCost || '',
        daily: zbwPlan.daily,
        tips: zbwPlan.tips,
        model: zbwResult.model
      }
    });
  } catch (zbwErr) {
    console.error('[行程规划失败]', zbwErr.name, zbwErr.message);

    zbwRes.json({
      code: 1,
      msg:
        zbwErr.name === 'TimeoutError'
          ? '行程生成超时，请稍后重试'
          : '行程生成失败：' + zbwErr.message,
      data: null
    });
  }
}

/**
 * 行程历史列表
 * GET /api/trip/plans
 */
async function zbwGetPlans(zbwReq, zbwRes) {
  try {
    const zbwList = await zbwTripModel.zbwListPlans();

    zbwRes.json({
      code: 0,
      msg: '获取成功',
      data: { total: zbwList.length, list: zbwList }
    });
  } catch (zbwErr) {
    console.error('[行程列表失败]', zbwErr.code || zbwErr.message);
    zbwRes.json({ code: 1, msg: '获取行程列表失败', data: null });
  }
}

/**
 * 行程详情
 * GET /api/trip/plans/:id
 */
async function zbwGetPlanDetail(zbwReq, zbwRes) {
  const zbwId = parseInt(zbwReq.params.id, 10);

  if (!zbwId) {
    return zbwRes.json({ code: 1, msg: '行程 ID 不正确', data: null });
  }

  try {
    const zbwRow = await zbwTripModel.zbwGetPlan(zbwId);

    if (!zbwRow) {
      return zbwRes.json({ code: 1, msg: '行程不存在或已被删除', data: null });
    }

    // MySQL 的 JSON 列可能被驱动自动解析为对象，也可能是字符串，两种形态都兼容
    let zbwPlan = zbwRow.planJson;
    if (typeof zbwPlan === 'string') {
      try {
        zbwPlan = JSON.parse(zbwPlan);
      } catch (zbwParseErr) {
        console.error('[行程详情] JSON 解析失败', zbwParseErr.message);
        zbwPlan = null;
      }
    }

    delete zbwRow.planJson;

    zbwRes.json({
      code: 0,
      msg: '获取成功',
      data: Object.assign(zbwRow, { plan: zbwPlan })
    });
  } catch (zbwErr) {
    console.error('[行程详情失败]', zbwErr.code || zbwErr.message);
    zbwRes.json({ code: 1, msg: '获取行程详情失败', data: null });
  }
}

/**
 * 删除行程
 * DELETE /api/trip/plans/:id
 */
async function zbwRemovePlan(zbwReq, zbwRes) {
  const zbwId = parseInt(zbwReq.params.id, 10);

  if (!zbwId) {
    return zbwRes.json({ code: 1, msg: '行程 ID 不正确', data: null });
  }

  try {
    const zbwAffected = await zbwTripModel.zbwDeletePlan(zbwId);

    if (zbwAffected === 0) {
      return zbwRes.json({ code: 1, msg: '行程不存在或已被删除', data: null });
    }

    zbwRes.json({ code: 0, msg: '删除成功', data: { id: zbwId } });
  } catch (zbwErr) {
    console.error('[行程删除失败]', zbwErr.code || zbwErr.message);
    zbwRes.json({ code: 1, msg: '删除行程失败', data: null });
  }
}

module.exports = {
  zbwCreatePlan: zbwCreatePlan,
  zbwGetPlans: zbwGetPlans,
  zbwGetPlanDetail: zbwGetPlanDetail,
  zbwRemovePlan: zbwRemovePlan
};
