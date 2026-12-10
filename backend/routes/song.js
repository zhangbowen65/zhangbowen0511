/* ============================================================
   云音乐 · 歌曲路由 song.js（RESTful）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   ============================================================ */
const router = require("express").Router();
const zbw511SongController = require("../controllers/songController");

router.get("/list", zbw511SongController.zbw511List);
router.get("/detail", zbw511SongController.zbw511Detail);
router.get("/search", zbw511SongController.zbw511Search);
router.get("/daily", zbw511SongController.zbw511Daily);
router.get("/recommend", zbw511SongController.zbw511Recommend);

module.exports = router;
