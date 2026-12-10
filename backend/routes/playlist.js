/* ============================================================
   云音乐 · 歌单路由 playlist.js（RESTful）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   ============================================================ */
const router = require("express").Router();
const zbw511PlaylistController = require("../controllers/playlistController");

router.get("/list", zbw511PlaylistController.zbw511List);
router.get("/detail", zbw511PlaylistController.zbw511Detail);

module.exports = router;
