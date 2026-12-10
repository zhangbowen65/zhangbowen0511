/* ============================================================
   云音乐 · 数据库连接池 db.js（mysql2/promise）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   凭据全部来自 backend/.env（DB_HOST/DB_USER/DB_PASSWORD/DB_NAME）
   ============================================================ */
const mysql = require("mysql2/promise");

const zbw511Pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "zbw511_music",
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
  /* MySQL8 caching_sha2_password 需要允许获取服务器公钥（本地课程作业环境） */
  allowPublicKeyRetrieval: true
});

module.exports = zbw511Pool;
