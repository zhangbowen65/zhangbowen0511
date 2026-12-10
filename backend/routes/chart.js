/* ============================================================
   云音乐 · 榜单路由 chart.js（RESTful）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   ============================================================ */
const router = require("express").Router();
const zbw511SongController = require("../controllers/songController");

router.get("/list", zbw511SongController.zbw511ChartList);

module.exports = router;
