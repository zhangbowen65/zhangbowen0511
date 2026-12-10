/* ============================================================
   云音乐 · 分类模型 categoryModel.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   对应表：zbw511_categories（后台分类管理 + 歌曲表单下拉）
   ============================================================ */
const zbw511Pool = require("./db");

const zbw511Fields =
  "c.zbw511_id AS id, c.zbw511_code AS code, c.zbw511_name AS name, c.zbw511_type AS type, " +
  "c.zbw511_desc AS `desc`, c.zbw511_cover AS cover, c.zbw511_plays AS plays, " +
  "c.zbw511_like_count AS likeCount, c.zbw511_tags AS tags, c.zbw511_author AS author, " +
  "c.zbw511_sort AS sort";

/* 后台：分类列表（名称/编码搜索 + 分页） */
async function zbw511AdminList(zbw511Kw, zbw511Page, zbw511Size) {
  const zbw511Offset = (zbw511Page - 1) * zbw511Size;
  const zbw511Like = "%" + zbw511Kw + "%";
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511Fields + " FROM zbw511_categories c " +
    "WHERE ? = '' OR c.zbw511_name LIKE ? OR c.zbw511_code LIKE ? " +
    "ORDER BY c.zbw511_sort ASC, c.zbw511_id ASC LIMIT " + zbw511Size + " OFFSET " + zbw511Offset,
    [zbw511Kw, zbw511Like, zbw511Like]
  );
  return zbw511Rows;
}

async function zbw511AdminCount(zbw511Kw) {
  const zbw511Like = "%" + zbw511Kw + "%";
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT COUNT(*) AS total FROM zbw511_categories c " +
    "WHERE ? = '' OR c.zbw511_name LIKE ? OR c.zbw511_code LIKE ?",
    [zbw511Kw, zbw511Like, zbw511Like]
  );
  return zbw511Rows[0].total;
}

/* 按 id 查分类 */
async function zbw511FindById(zbw511Id) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511Fields + " FROM zbw511_categories c WHERE c.zbw511_id = ? LIMIT 1",
    [zbw511Id]
  );
  return zbw511Rows[0] || null;
}

/* 编码是否已存在（编辑时排除自身） */
async function zbw511CodeExists(zbw511Code, zbw511ExcludeId) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = ? AND zbw511_id <> ? LIMIT 1",
    [zbw511Code, zbw511ExcludeId || 0]
  );
  return zbw511Rows.length > 0;
}

/* 新增分类 */
async function zbw511Create(zbw511Category) {
  const [zbw511Result] = await zbw511Pool.query(
    "INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, " +
    "zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort) " +
    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      zbw511Category.code, zbw511Category.name, zbw511Category.type, zbw511Category.desc,
      zbw511Category.cover, zbw511Category.plays, zbw511Category.likeCount,
      zbw511Category.tags, zbw511Category.author, zbw511Category.sort
    ]
  );
  return zbw511Result.insertId;
}

/* 编辑分类 */
async function zbw511Update(zbw511Id, zbw511Category) {
  const [zbw511Result] = await zbw511Pool.query(
    "UPDATE zbw511_categories SET zbw511_code = ?, zbw511_name = ?, zbw511_type = ?, zbw511_desc = ?, " +
    "zbw511_cover = ?, zbw511_plays = ?, zbw511_like_count = ?, zbw511_tags = ?, zbw511_author = ?, " +
    "zbw511_sort = ? WHERE zbw511_id = ?",
    [
      zbw511Category.code, zbw511Category.name, zbw511Category.type, zbw511Category.desc,
      zbw511Category.cover, zbw511Category.plays, zbw511Category.likeCount,
      zbw511Category.tags, zbw511Category.author, zbw511Category.sort, zbw511Id
    ]
  );
  return zbw511Result.affectedRows;
}

/* 删除分类（存在关联歌曲时由控制器先行拦截） */
async function zbw511Remove(zbw511Id) {
  const [zbw511Result] = await zbw511Pool.query(
    "DELETE FROM zbw511_categories WHERE zbw511_id = ?",
    [zbw511Id]
  );
  return zbw511Result.affectedRows;
}

/* 歌曲表单下拉：全部分类（id / 编码 / 名称 / 类型） */
async function zbw511Options() {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT zbw511_id AS id, zbw511_code AS code, zbw511_name AS name, zbw511_type AS type " +
    "FROM zbw511_categories ORDER BY zbw511_sort ASC, zbw511_id ASC"
  );
  return zbw511Rows;
}

module.exports = {
  zbw511AdminList: zbw511AdminList,
  zbw511AdminCount: zbw511AdminCount,
  zbw511FindById: zbw511FindById,
  zbw511CodeExists: zbw511CodeExists,
  zbw511Create: zbw511Create,
  zbw511Update: zbw511Update,
  zbw511Remove: zbw511Remove,
  zbw511Options: zbw511Options
};
