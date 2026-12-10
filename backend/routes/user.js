/* ============================================================
   云音乐 · 用户路由 user.js（RESTful）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   ============================================================ */
const router = require("express").Router();
const zbw511UserController = require("../controllers/userController");
const zbw511Auth = require("../middleware/auth");

router.post("/register", zbw511UserController.zbw511Register);
router.post("/login", zbw511UserController.zbw511Login);
router.get("/profile", zbw511Auth.zbw511RequireToken, zbw511UserController.zbw511Profile);

module.exports = router;
