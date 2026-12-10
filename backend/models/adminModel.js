/* ============================================================
   云音乐 · 后台统计模型 adminModel.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   仪表盘统计接口数据来源（禁止写死，全部实时查询）
   ============================================================ */
const zbw511Pool = require("./db");

/* 概览统计：歌曲/分类/用户总数、总播放量、近 7 天新增、分类歌曲分布 */
async function zbw511Overview() {
  const [zbw511Counts] = await zbw511Pool.query(
    "SELECT " +
    "(SELECT COUNT(*) FROM zbw511_songs) AS songTotal, " +
    "(SELECT COUNT(*) FROM zbw511_categories) AS categoryTotal, " +
    "(SELECT COUNT(*) FROM zbw511_profiles) AS userTotal, " +
    "(SELECT IFNULL(SUM(zbw511_plays), 0) FROM zbw511_songs) AS playTotal"
  );
  const [zbw511Daily] = await zbw511Pool.query(
    "SELECT DATE_FORMAT(DATE(zbw511_created_at), '%Y-%m-%d') AS day, COUNT(*) AS count " +
    "FROM zbw511_songs WHERE zbw511_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) " +
    "GROUP BY DATE_FORMAT(DATE(zbw511_created_at), '%Y-%m-%d') ORDER BY day ASC"
  );
  const [zbw511Dist] = await zbw511Pool.query(
    "SELECT c.zbw511_name AS name, COUNT(s.zbw511_id) AS value " +
    "FROM zbw511_categories c LEFT JOIN zbw511_songs s ON s.zbw511_category_id = c.zbw511_id " +
    "GROUP BY c.zbw511_id ORDER BY c.zbw511_sort ASC"
  );
  return {
    songTotal: zbw511Counts[0].songTotal,
    categoryTotal: zbw511Counts[0].categoryTotal,
    userTotal: zbw511Counts[0].userTotal,
    playTotal: zbw511Counts[0].playTotal,
    last7days: zbw511Daily,
    categoryDist: zbw511Dist
  };
}

module.exports = { zbw511Overview: zbw511Overview };
