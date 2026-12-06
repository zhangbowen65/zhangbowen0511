// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

const zbwPool = require('./zbw_db');

/**
 * 新增行程记录
 */
async function zbwInsertPlan(zbwPlan) {
  const zbwSql =
    'INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
  const zbwResult = await zbwPool.query(zbwSql, [
    zbwPlan.destination,
    zbwPlan.days,
    zbwPlan.budget,
    zbwPlan.companion,
    zbwPlan.preference,
    zbwPlan.summary,
    zbwPlan.planJson,
    zbwPlan.model
  ]);

  return zbwResult[0].insertId;
}

/**
 * 行程列表（不含完整 JSON，按时间倒序）
 */
async function zbwListPlans() {
  const zbwSql = [
    'SELECT',
    '  zbw_id AS id,',
    '  zbw_destination AS destination,',
    '  zbw_days AS days,',
    '  zbw_budget AS budget,',
    '  zbw_companion AS companion,',
    '  zbw_summary AS summary,',
    '  DATE_FORMAT(zbw_created_at, "%Y-%m-%d %H:%i") AS createdAt',
    'FROM zbw_trip_plan',
    'ORDER BY zbw_id DESC'
  ].join(' ');

  const zbwResult = await zbwPool.query(zbwSql);
  return zbwResult[0];
}

/**
 * 行程详情（含完整 JSON，由控制器解析）
 */
async function zbwGetPlan(zbwId) {
  const zbwSql = [
    'SELECT',
    '  zbw_id AS id,',
    '  zbw_destination AS destination,',
    '  zbw_days AS days,',
    '  zbw_budget AS budget,',
    '  zbw_companion AS companion,',
    '  zbw_preference AS preference,',
    '  zbw_summary AS summary,',
    '  zbw_plan_json AS planJson,',
    '  zbw_model AS model,',
    '  DATE_FORMAT(zbw_created_at, "%Y-%m-%d %H:%i") AS createdAt',
    'FROM zbw_trip_plan',
    'WHERE zbw_id = ?'
  ].join(' ');

  const zbwResult = await zbwPool.query(zbwSql, [zbwId]);
  return zbwResult[0][0] || null;
}

/**
 * 删除行程
 */
async function zbwDeletePlan(zbwId) {
  const zbwResult = await zbwPool.query('DELETE FROM zbw_trip_plan WHERE zbw_id = ?', [zbwId]);
  return zbwResult[0].affectedRows;
}

module.exports = {
  zbwInsertPlan: zbwInsertPlan,
  zbwListPlans: zbwListPlans,
  zbwGetPlan: zbwGetPlan,
  zbwDeletePlan: zbwDeletePlan
};
