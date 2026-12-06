// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const zbwPool = require('./zbw_db');

/**
 * 查询图文列表（按发布时间倒序）
 */
async function zbwFindAllGallery() {
  const zbwSql = [
    'SELECT',
    '  zbw_id AS id,',
    '  zbw_title AS title,',
    '  zbw_description AS description,',
    '  zbw_image_url AS imageUrl,',
    '  zbw_category AS category,',
    '  zbw_author AS author,',
    '  DATE_FORMAT(zbw_publish_time, "%Y-%m-%d %H:%i") AS publishTime',
    'FROM zbw_gallery',
    'ORDER BY zbw_publish_time DESC'
  ].join(' ');

  const zbwResult = await zbwPool.query(zbwSql);
  return zbwResult[0];
}

module.exports = {
  zbwFindAllGallery: zbwFindAllGallery
};
