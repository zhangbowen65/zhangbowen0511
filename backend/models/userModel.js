/* ============================================================
   云音乐 · 用户模型 userModel.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   对应表：zbw511_profiles / zbw511_tokens
   ============================================================ */
const zbw511Pool = require("./db");

/* 用户公开字段（绝不含密码列） */
const zbw511UserFields =
  "p.zbw511_id AS id, p.zbw511_username AS username, p.zbw511_email AS email, " +
  "p.zbw511_nickname AS nickname, p.zbw511_avatar AS avatar, p.zbw511_bio AS bio, " +
  "p.zbw511_is_admin AS isAdmin, p.zbw511_created_at AS createdAt";

/* 用户名查用户（含密码列，仅登录/注册内部使用） */
async function zbw511FindByUsername(zbw511Username) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT * FROM zbw511_profiles WHERE zbw511_username = ? LIMIT 1",
    [zbw511Username]
  );
  return zbw511Rows[0] || null;
}

/* 创建用户（密码已在控制器加密为 hash+salt） */
async function zbw511Create(zbw511User) {
  const [zbw511Result] = await zbw511Pool.query(
    "INSERT INTO zbw511_profiles (zbw511_username, zbw511_email, zbw511_password, zbw511_salt, zbw511_nickname, zbw511_avatar, zbw511_bio) " +
    "VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      zbw511User.username,
      zbw511User.email || "",
      zbw511User.password,
      zbw511User.salt,
      zbw511User.nickname,
      zbw511User.avatar || "images/avatars/me.jpg",
      zbw511User.bio || "这个人很懒，什么都没有留下"
    ]
  );
  return zbw511Result.insertId;
}

/* 按 id 查公开用户信息 */
async function zbw511FindById(zbw511Id) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511UserFields + " FROM zbw511_profiles p WHERE p.zbw511_id = ? LIMIT 1",
    [zbw511Id]
  );
  return zbw511Rows[0] || null;
}

/* 保存登录 token */
async function zbw511SaveToken(zbw511UserId, zbw511Token) {
  await zbw511Pool.query(
    "INSERT INTO zbw511_tokens (zbw511_user_id, zbw511_token) VALUES (?, ?)",
    [zbw511UserId, zbw511Token]
  );
}

/* 按 token 查登录态（关联用户公开信息） */
async function zbw511FindByToken(zbw511Token) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511UserFields + " FROM zbw511_tokens t " +
    "JOIN zbw511_profiles p ON t.zbw511_user_id = p.zbw511_id " +
    "WHERE t.zbw511_token = ? ORDER BY t.zbw511_id DESC LIMIT 1",
    [zbw511Token]
  );
  return zbw511Rows[0] || null;
}

/* 用户总数（后台统计用） */
async function zbw511CountAll() {
  const [zbw511Rows] = await zbw511Pool.query("SELECT COUNT(*) AS total FROM zbw511_profiles");
  return zbw511Rows[0].total;
}

module.exports = {
  zbw511FindByUsername: zbw511FindByUsername,
  zbw511Create: zbw511Create,
  zbw511FindById: zbw511FindById,
  zbw511SaveToken: zbw511SaveToken,
  zbw511FindByToken: zbw511FindByToken,
  zbw511CountAll: zbw511CountAll
};
