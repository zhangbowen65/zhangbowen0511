/* ============================================================
   云音乐 · 数据库重建脚本 initdb.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   用法：cd backend && node tools/initdb.js
   读取 sql/zbw511_init.sql 整文件执行（含建库建表+测试数据）
   ============================================================ */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

async function zbw511InitDb() {
  const zbw511SqlFile = path.join(__dirname, "..", "sql", "zbw511_init.sql");
  const zbw511Sql = fs.readFileSync(zbw511SqlFile, "utf8");
  /* 不指定 database，因为 SQL 内含 CREATE DATABASE / USE */
  const zbw511Conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    charset: "utf8mb4",
    allowPublicKeyRetrieval: true,
    multipleStatements: true
  });
  try {
    await zbw511Conn.query(zbw511Sql);
    console.log("[zbw511] 数据库初始化完成：" + (process.env.DB_NAME || "zbw511_music"));
    console.log("[zbw511] 已建表：zbw511_categories / zbw511_songs / zbw511_profiles / zbw511_tokens");
  } finally {
    await zbw511Conn.end();
  }
}

zbw511InitDb().catch(function (zbw511Err) {
  console.error("[zbw511] 数据库初始化失败:", zbw511Err.message);
  process.exit(1);
});
