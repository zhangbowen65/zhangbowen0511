/* ============================================================
   云音乐 · 后台控制器 adminController.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   均需经过 middleware/auth.js 鉴权后才能到达
   ============================================================ */
const zbw511SongModel = require("../models/songModel");
const zbw511AdminModel = require("../models/adminModel");

/* GET /api/admin/song/list?kw=&page=&size= */
async function zbw511SongList(zbw511Req, zbw511Res) {
  try {
    const zbw511Kw = (zbw511Req.query.kw || "").trim();
    let zbw511Page = parseInt(zbw511Req.query.page, 10);
    let zbw511Size = parseInt(zbw511Req.query.size, 10);
    if (!zbw511Page || zbw511Page < 1) zbw511Page = 1;
    if (!zbw511Size || zbw511Size < 1 || zbw511Size > 100) zbw511Size = 10;

    const [zbw511List, zbw511Total] = await Promise.all([
      zbw511SongModel.zbw511AdminSongList(zbw511Kw, zbw511Page, zbw511Size),
      zbw511SongModel.zbw511AdminSongCount(zbw511Kw)
    ]);
    console.log("[zbw511] /api/admin/song/list kw=" + zbw511Kw + " → " + zbw511List.length + "/" + zbw511Total);
    zbw511Res.json({
      code: 0,
      msg: "ok",
      data: { list: zbw511List, total: zbw511Total, page: zbw511Page, size: zbw511Size }
    });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/song/list 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* GET /api/admin/stat/overview 仪表盘统计（图表真实数据来源） */
async function zbw511StatOverview(zbw511Req, zbw511Res) {
  try {
    const zbw511Overview = await zbw511AdminModel.zbw511Overview();
    console.log("[zbw511] /api/admin/stat/overview → songs=" + zbw511Overview.songTotal +
      " users=" + zbw511Overview.userTotal);
    zbw511Res.json({ code: 0, msg: "ok", data: zbw511Overview });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/stat/overview 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

module.exports = {
  zbw511SongList: zbw511SongList,
  zbw511StatOverview: zbw511StatOverview
};
