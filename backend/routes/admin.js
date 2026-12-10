/* ============================================================
   云音乐 · 后台路由 admin.js（RESTful，需 token 鉴权）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   ============================================================ */
const router = require("express").Router();
const { zbw511RequireToken } = require("../middleware/auth");
const zbw511AdminController = require("../controllers/adminController");

/* 后台所有接口统一鉴权：未登录返回 { code: 401 } */
router.use(zbw511RequireToken);

router.get("/song/list", zbw511AdminController.zbw511SongList);
router.get("/stat/overview", zbw511AdminController.zbw511StatOverview);

module.exports = router;
