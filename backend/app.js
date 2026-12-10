/* ============================================================
   云音乐 · 后端入口 app.js（Express + MySQL）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   职责：cors 全开放（课程作业）、express.json 解析、
        express.static 托管 frontend/、挂载 /api 路由、监听 8511
   RESTful + MVC：routes → controllers → models
   ============================================================ */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const zbw511SongRoutes = require("./routes/song");
const zbw511ChartRoutes = require("./routes/chart");
const zbw511PlaylistRoutes = require("./routes/playlist");
const zbw511UserRoutes = require("./routes/user");
const zbw511AdminRoutes = require("./routes/admin");

const zbw511App = express();
const zbw511Port = process.env.PORT || 8511;

/* 中间件：课程作业要求开放全部跨域 */
zbw511App.use(cors());
zbw511App.use(express.json());
zbw511App.use(express.urlencoded({ extended: true }));

/* 托管前端静态资源目录 frontend/ */
zbw511App.use(express.static(path.join(__dirname, "..", "frontend")));

/* 业务路由：统一 /api 前缀 */
zbw511App.use("/api/song", zbw511SongRoutes);
zbw511App.use("/api/chart", zbw511ChartRoutes);
zbw511App.use("/api/playlist", zbw511PlaylistRoutes);
zbw511App.use("/api/user", zbw511UserRoutes);
zbw511App.use("/api/admin", zbw511AdminRoutes);

/* /api 兜底：未匹配接口返回统一格式 404 */
zbw511App.use("/api", function (zbw511Req, zbw511Res) {
  zbw511Res.json({ code: 404, msg: "接口不存在", data: null });
});

/* 统一错误处理：请求体 JSON 解析失败等也返回统一格式（不输出 HTML） */
zbw511App.use(function (zbw511Err, zbw511Req, zbw511Res, zbw511Next) {
  console.error("[zbw511] 请求异常:", zbw511Err.message);
  const zbw511Code = zbw511Err.type === "entity.parse.failed" ? 400 : 500;
  zbw511Res.status(200).json({ code: zbw511Code, msg: zbw511Code === 400 ? "请求体格式错误" : "服务器异常", data: null });
});

/* 启动监听 */
zbw511App.listen(zbw511Port, function () {
  console.log("[zbw511] 云音乐后端已启动：http://localhost:" + zbw511Port + "/");
  console.log("[zbw511] 数据库：" + process.env.DB_NAME + " @ " + process.env.DB_HOST);
});
