/* ============================================================
   云音乐 · 歌单控制器 playlistController.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   统一响应 { code, msg, data }
   ============================================================ */
const zbw511PlaylistModel = require("../models/playlistModel");

/* GET /api/playlist/list */
async function zbw511List(zbw511Req, zbw511Res) {
  try {
    const zbw511List = await zbw511PlaylistModel.zbw511FindPlaylistList();
    console.log("[zbw511] /api/playlist/list → " + zbw511List.length + " 个歌单");
    zbw511Res.json({ code: 0, msg: "ok", data: { list: zbw511List, total: zbw511List.length } });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/playlist/list 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* GET /api/playlist/detail?id=pl2026cn */
async function zbw511Detail(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = (zbw511Req.query.id || "").trim();
    if (!zbw511Id) {
      return zbw511Res.json({ code: 400, msg: "缺少参数 id", data: null });
    }
    const zbw511Data = await zbw511PlaylistModel.zbw511FindPlaylistDetail(zbw511Id);
    if (!zbw511Data) {
      return zbw511Res.json({ code: 404, msg: "歌单不存在", data: null });
    }
    console.log("[zbw511] /api/playlist/detail id=" + zbw511Id +
      " → " + zbw511Data.playlist.name + "（" + zbw511Data.songs.length + " 首）");
    zbw511Res.json({ code: 0, msg: "ok", data: zbw511Data });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/playlist/detail 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

module.exports = {
  zbw511List: zbw511List,
  zbw511Detail: zbw511Detail
};
