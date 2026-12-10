/* ============================================================
   云音乐 · 每日推荐角标数据 migrate_daily.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   内容：为每日推荐接口取到的前 12 首歌曲补充业务化角标
   用法：cd backend && node tools/migrate_daily.js（可重复执行）
   ============================================================ */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

/* [歌曲id, 角标文案, 角标类型 heart/red/vip/gray] */
const zbw511Tags = [
  [1, "超79%人播放", "heart"],
  [2, "超76%人播放", "heart"],
  [3, "万人评论", "red"],
  [4, "超清母带", "gray"],
  [5, "NO.23 热歌榜", "red"],
  [6, "昨日上万播放", "red"],
  [27, "超清母带", "gray"],
  [7, "VIP", "vip"],
  [8, "VIP", "vip"],
  [9, "千万红心", "heart"],
  [10, "超清母带", "gray"],
  [28, "你关注的艺人", "heart"],
  /* 纠正上一版误标的歌曲（恢复无角标） */
  [21, "", "gray"],
  [22, "", "gray"],
  [25, "", "gray"]
];

async function zbw511MigrateDaily() {
  const zbw511Conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "zbw511_music",
    charset: "utf8mb4",
    allowPublicKeyRetrieval: true
  });
  try {
    for (const [zbw511Id, zbw511Tag, zbw511Type] of zbw511Tags) {
      await zbw511Conn.query(
        "UPDATE zbw511_songs SET zbw511_tag = ?, zbw511_tag_type = ? WHERE zbw511_id = ?",
        [zbw511Tag, zbw511Type, zbw511Id]
      );
    }
    console.log("[zbw511] 已更新 " + zbw511Tags.length + " 首歌曲的每日推荐角标");
  } finally {
    await zbw511Conn.end();
  }
}

zbw511MigrateDaily().catch(function (zbw511Err) {
  console.error("[zbw511] 每日推荐角标更新失败:", zbw511Err.message);
  process.exit(1);
});
