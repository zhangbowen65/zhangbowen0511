/* ============================================================
   云音乐 · 歌曲控制器 songController.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   统一响应格式 { code, msg, data }，code=0 成功
   ============================================================ */
const zbw511SongModel = require("../models/songModel");

/* 分页参数清洗：非法值回退默认 */
function zbw511PageParams(zbw511Query) {
  let zbw511Page = parseInt(zbw511Query.page, 10);
  let zbw511Size = parseInt(zbw511Query.size, 10);
  if (!zbw511Page || zbw511Page < 1) zbw511Page = 1;
  if (!zbw511Size || zbw511Size < 1 || zbw511Size > 100) zbw511Size = 10;
  return { page: zbw511Page, size: zbw511Size };
}

/* GET /api/song/list?category=hot&page=1&size=10 */
async function zbw511List(zbw511Req, zbw511Res) {
  try {
    const zbw511Category = zbw511Req.query.category || "all";
    const { page, size } = zbw511PageParams(zbw511Req.query);
    const [zbw511List, zbw511Total] = await Promise.all([
      zbw511SongModel.zbw511FindByCategory(zbw511Category, page, size),
      zbw511SongModel.zbw511CountByCategory(zbw511Category)
    ]);
    console.log("[zbw511] /api/song/list category=" + zbw511Category +
      " page=" + page + " size=" + size + " → " + zbw511List.length + "/" + zbw511Total);
    zbw511Res.json({
      code: 0,
      msg: "ok",
      data: { list: zbw511List, total: zbw511Total, page: page, size: size }
    });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/song/list 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* GET /api/song/detail?id=3 */
async function zbw511Detail(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = parseInt(zbw511Req.query.id, 10);
    if (!zbw511Id) {
      return zbw511Res.json({ code: 400, msg: "缺少参数 id", data: null });
    }
    const zbw511Song = await zbw511SongModel.zbw511FindById(zbw511Id);
    if (!zbw511Song) {
      return zbw511Res.json({ code: 404, msg: "歌曲不存在", data: null });
    }
    console.log("[zbw511] /api/song/detail id=" + zbw511Id + " → " + zbw511Song.name);
    zbw511Res.json({ code: 0, msg: "ok", data: { song: zbw511Song } });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/song/detail 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* GET /api/song/search?kw=xxx&page=1&size=10 */
async function zbw511Search(zbw511Req, zbw511Res) {
  try {
    const zbw511Kw = (zbw511Req.query.kw || "").trim();
    if (!zbw511Kw) {
      return zbw511Res.json({ code: 400, msg: "缺少参数 kw", data: null });
    }
    const { page, size } = zbw511PageParams(zbw511Req.query);
    const [zbw511List, zbw511Total] = await Promise.all([
      zbw511SongModel.zbw511Search(zbw511Kw, page, size),
      zbw511SongModel.zbw511CountSearch(zbw511Kw)
    ]);
    console.log("[zbw511] /api/song/search kw=" + zbw511Kw + " → " + zbw511List.length + "/" + zbw511Total);
    zbw511Res.json({
      code: 0,
      msg: "ok",
      data: { list: zbw511List, total: zbw511Total, page: page, size: size }
    });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/song/search 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* GET /api/chart/list 榜单页复合数据（榜单 + 各榜单歌曲） */
async function zbw511ChartList(zbw511Req, zbw511Res) {
  try {
    const zbw511Charts = await zbw511SongModel.zbw511FindCharts();
    console.log("[zbw511] /api/chart/list → " + zbw511Charts.length + " 个榜单");
    zbw511Res.json({ code: 0, msg: "ok", data: { charts: zbw511Charts } });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/chart/list 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* GET /api/song/daily 每日推荐（daily 分类全部歌曲，顺序固定） */
async function zbw511Daily(zbw511Req, zbw511Res) {
  try {
    const zbw511List = await zbw511SongModel.zbw511FindDaily();
    const zbw511Today = new Date();
    console.log("[zbw511] /api/song/daily → " + zbw511List.length + " 首");
    zbw511Res.json({
      code: 0,
      msg: "ok",
      data: {
        day: zbw511Today.getDate(),
        month: zbw511Today.getMonth() + 1,
        list: zbw511List,
        total: zbw511List.length
      }
    });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/song/daily 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* GET /api/song/recommend?artists=a,b&exclude=1,2 心动模式：按喜好艺人加权推荐 24 首 */
async function zbw511Recommend(zbw511Req, zbw511Res) {
  try {
    const zbw511Artists = String(zbw511Req.query.artists || "").split(",").filter(Boolean).slice(0, 8);
    const zbw511Exclude = String(zbw511Req.query.exclude || "").split(",").map(Number).filter(Boolean);
    const zbw511Pool = await zbw511SongModel.zbw511FindRecommendPool(150);
    const zbw511Ranked = zbw511Pool.map(function (zbw511Song) {
      const zbw511Hit = zbw511Artists.indexOf(zbw511Song.artist) > -1;
      return {
        id: zbw511Song.id, name: zbw511Song.name, artist: zbw511Song.artist, album: zbw511Song.album,
        img: zbw511Song.img, plays: zbw511Song.plays, mv: zbw511Song.mv, duration: zbw511Song.duration,
        tag: zbw511Song.tag, tagType: zbw511Song.tagType, tag2: zbw511Song.tag2, tag2Type: zbw511Song.tag2Type,
        explicit: zbw511Song.explicit,
        reason: zbw511Hit ? "你常听 · " + zbw511Song.artist : "为你推荐",
        score: (zbw511Song.plays || 0) + (zbw511Hit ? 4000000 : 0) + Math.random() * 300000
      };
    }).filter(function (zbw511Song) {
      return zbw511Exclude.indexOf(+zbw511Song.id) === -1;
    }).sort(function (a, b) { return b.score - a.score; });
    const zbw511List = zbw511Ranked.slice(0, 24);
    console.log("[zbw511] /api/song/recommend 依据艺人[" + zbw511Artists.join("/") + "] → " + zbw511List.length + " 首");
    zbw511Res.json({
      code: 0, msg: "ok",
      data: { list: zbw511List, basis: zbw511Artists, total: zbw511List.length }
    });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/song/recommend 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

module.exports = {
  zbw511List: zbw511List,
  zbw511Detail: zbw511Detail,
  zbw511Search: zbw511Search,
  zbw511ChartList: zbw511ChartList,
  zbw511Daily: zbw511Daily,
  zbw511Recommend: zbw511Recommend
};
