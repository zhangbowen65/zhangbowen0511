/* ============================================================
   云音乐 · 后台路由 admin.js（RESTful，需 token 鉴权）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   歌曲 / 分类 / 用户：列表、搜索、分页、新增、编辑、删除
   ============================================================ */
const router = require("express").Router();
const { zbw511RequireToken } = require("../middleware/auth");
const zbw511AdminController = require("../controllers/adminController");

/* 后台所有接口统一鉴权：未登录返回 { code: 401 } */
router.use(zbw511RequireToken);

/* 歌曲管理 */
router.get("/song/list", zbw511AdminController.zbw511SongList);
router.post("/song", zbw511AdminController.zbw511SongCreate);
router.put("/song/:id", zbw511AdminController.zbw511SongUpdate);
router.delete("/song/:id", zbw511AdminController.zbw511SongRemove);

/* 分类管理 */
router.get("/category/list", zbw511AdminController.zbw511CategoryList);
router.get("/category/options", zbw511AdminController.zbw511CategoryOptions);
router.post("/category", zbw511AdminController.zbw511CategoryCreate);
router.put("/category/:id", zbw511AdminController.zbw511CategoryUpdate);
router.delete("/category/:id", zbw511AdminController.zbw511CategoryRemove);

/* 用户管理 */
router.get("/user/list", zbw511AdminController.zbw511UserList);
router.put("/user/:id", zbw511AdminController.zbw511UserUpdate);
router.delete("/user/:id", zbw511AdminController.zbw511UserRemove);

/* 仪表盘统计 */
router.get("/stat/overview", zbw511AdminController.zbw511StatOverview);

module.exports = router;
