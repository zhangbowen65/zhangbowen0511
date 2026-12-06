// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const zbwNewsModel = require('../models/zbw_news_model');

/**
 * 科技新闻列表
 * GET /api/news
 */
async function zbwGetNewsList(zbwReq, zbwRes) {
  try {
    const zbwList = await zbwNewsModel.zbwFindAllNews();

    zbwRes.json({
      code: 0,
      msg: '获取成功',
      data: {
        total: zbwList.length,
        list: zbwList
      }
    });
  } catch (zbwErr) {
    console.error('[查询新闻列表失败]', zbwErr.code || zbwErr.message);

    zbwRes.json({
      code: 1,
      msg: '查询新闻列表失败：' + (zbwErr.code || zbwErr.message),
      data: null
    });
  }
}

module.exports = {
  zbwGetNewsList: zbwGetNewsList
};
