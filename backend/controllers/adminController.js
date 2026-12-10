/* ============================================================
   云音乐 · 后台控制器 adminController.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   均需经过 middleware/auth.js 鉴权后才能到达
   歌曲 / 分类 / 用户：列表、搜索、分页、新增、编辑、删除
   ============================================================ */
const zbw511SongModel = require("../models/songModel");
const zbw511CategoryModel = require("../models/categoryModel");
const zbw511UserModel = require("../models/userModel");
const zbw511AdminModel = require("../models/adminModel");

/* ---------- 通用工具 ---------- */
function zbw511Str(zbw511Val, zbw511Max) {
  const zbw511Text = zbw511Val === undefined || zbw511Val === null ? "" : String(zbw511Val);
  return zbw511Text.trim().slice(0, zbw511Max || 255);
}
function zbw511Int(zbw511Val, zbw511Default) {
  const zbw511Num = parseInt(zbw511Val, 10);
  return isNaN(zbw511Num) ? zbw511Default : zbw511Num;
}
function zbw511Flag(zbw511Val) {
  return zbw511Int(zbw511Val, 0) === 1 ? 1 : 0;
}
function zbw511PageParams(zbw511Query) {
  let zbw511Page = zbw511Int(zbw511Query.page, 1);
  let zbw511Size = zbw511Int(zbw511Query.size, 10);
  if (zbw511Page < 1) zbw511Page = 1;
  if (zbw511Size < 1 || zbw511Size > 100) zbw511Size = 10;
  return { page: zbw511Page, size: zbw511Size };
}
function zbw511Ok(zbw511Res, zbw511Data, zbw511Msg) {
  zbw511Res.json({ code: 0, msg: zbw511Msg || "ok", data: zbw511Data === undefined ? null : zbw511Data });
}
function zbw511Fail(zbw511Res, zbw511Code, zbw511Msg) {
  zbw511Res.json({ code: zbw511Code, msg: zbw511Msg, data: null });
}

/* ================= 歌曲管理 ================= */

/* GET /api/admin/song/list?kw=&page=&size= */
async function zbw511SongList(zbw511Req, zbw511Res) {
  try {
    const zbw511Kw = zbw511Str(zbw511Req.query.kw, 64);
    const zbw511P = zbw511PageParams(zbw511Req.query);
    const [zbw511List, zbw511Total] = await Promise.all([
      zbw511SongModel.zbw511AdminSongList(zbw511Kw, zbw511P.page, zbw511P.size),
      zbw511SongModel.zbw511AdminSongCount(zbw511Kw)
    ]);
    console.log("[zbw511] /api/admin/song/list kw=" + zbw511Kw + " → " + zbw511List.length + "/" + zbw511Total);
    zbw511Ok(zbw511Res, { list: zbw511List, total: zbw511Total, page: zbw511P.page, size: zbw511P.size });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/song/list 异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* 校验歌曲表单，返回 { error } 或 { data } */
async function zbw511SongPayload(zbw511Body) {
  const zbw511Name = zbw511Str(zbw511Body.name, 128);
  const zbw511Artist = zbw511Str(zbw511Body.artist, 128);
  if (!zbw511Name) return { error: "歌名不能为空" };
  if (!zbw511Artist) return { error: "歌手不能为空" };

  const zbw511CategoryId = zbw511Int(zbw511Body.categoryId, 0);
  if (!zbw511CategoryId) return { error: "请选择所属分类" };
  const zbw511Category = await zbw511CategoryModel.zbw511FindById(zbw511CategoryId);
  if (!zbw511Category) return { error: "所选分类不存在" };

  const zbw511Plays = zbw511Int(zbw511Body.plays, 0);
  if (zbw511Plays < 0) return { error: "播放量不能为负数" };

  const zbw511Duration = zbw511Str(zbw511Body.duration, 8) || "03:30";
  if (!/^\d{1,2}:\d{2}$/.test(zbw511Duration)) return { error: "时长格式应为 mm:ss" };

  const zbw511Types = ["heart", "red", "vip", "gray"];
  const zbw511TagType = zbw511Types.indexOf(zbw511Body.tagType) > -1 ? zbw511Body.tagType : "gray";
  const zbw511Tag2Type = zbw511Types.indexOf(zbw511Body.tag2Type) > -1 ? zbw511Body.tag2Type : "gray";

  return {
    data: {
      name: zbw511Name,
      artist: zbw511Artist,
      album: zbw511Str(zbw511Body.album, 128),
      cover: zbw511Str(zbw511Body.cover, 255) || "images/covers/nowplaying.jpg",
      plays: zbw511Plays,
      mv: zbw511Flag(zbw511Body.mv),
      duration: zbw511Duration,
      lyrics: zbw511Str(zbw511Body.lyrics, 20000) || null,
      tag: zbw511Str(zbw511Body.tag, 64),
      tagType: zbw511TagType,
      tag2: zbw511Str(zbw511Body.tag2, 32),
      tag2Type: zbw511Tag2Type,
      explicit: zbw511Flag(zbw511Body.explicit),
      categoryId: zbw511CategoryId
    }
  };
}

/* POST /api/admin/song — 新增歌曲 */
async function zbw511SongCreate(zbw511Req, zbw511Res) {
  try {
    const zbw511Result = await zbw511SongPayload(zbw511Req.body || {});
    if (zbw511Result.error) return zbw511Fail(zbw511Res, 400, zbw511Result.error);
    const zbw511Id = await zbw511SongModel.zbw511AdminSongCreate(zbw511Result.data);
    console.log("[zbw511] /api/admin/song 新增 id=" + zbw511Id + " name=" + zbw511Result.data.name);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "新增成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/song 新增异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* PUT /api/admin/song/:id — 编辑歌曲 */
async function zbw511SongUpdate(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = zbw511Int(zbw511Req.params.id, 0);
    if (!zbw511Id) return zbw511Fail(zbw511Res, 400, "缺少歌曲 id");
    const zbw511Old = await zbw511SongModel.zbw511AdminSongFind(zbw511Id);
    if (!zbw511Old) return zbw511Fail(zbw511Res, 404, "歌曲不存在");

    const zbw511Result = await zbw511SongPayload(zbw511Req.body || {});
    if (zbw511Result.error) return zbw511Fail(zbw511Res, 400, zbw511Result.error);
    await zbw511SongModel.zbw511AdminSongUpdate(zbw511Id, zbw511Result.data);
    console.log("[zbw511] /api/admin/song 编辑 id=" + zbw511Id + " name=" + zbw511Result.data.name);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "保存成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/song 编辑异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* DELETE /api/admin/song/:id — 删除歌曲 */
async function zbw511SongRemove(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = zbw511Int(zbw511Req.params.id, 0);
    if (!zbw511Id) return zbw511Fail(zbw511Res, 400, "缺少歌曲 id");
    const zbw511Old = await zbw511SongModel.zbw511AdminSongFind(zbw511Id);
    if (!zbw511Old) return zbw511Fail(zbw511Res, 404, "歌曲不存在");
    await zbw511SongModel.zbw511AdminSongRemove(zbw511Id);
    console.log("[zbw511] /api/admin/song 删除 id=" + zbw511Id + " name=" + zbw511Old.name);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "删除成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/song 删除异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* ================= 分类管理 ================= */

/* GET /api/admin/category/list?kw=&page=&size= */
async function zbw511CategoryList(zbw511Req, zbw511Res) {
  try {
    const zbw511Kw = zbw511Str(zbw511Req.query.kw, 64);
    const zbw511P = zbw511PageParams(zbw511Req.query);
    const [zbw511List, zbw511Total] = await Promise.all([
      zbw511CategoryModel.zbw511AdminList(zbw511Kw, zbw511P.page, zbw511P.size),
      zbw511CategoryModel.zbw511AdminCount(zbw511Kw)
    ]);
    console.log("[zbw511] /api/admin/category/list kw=" + zbw511Kw + " → " + zbw511List.length + "/" + zbw511Total);
    zbw511Ok(zbw511Res, { list: zbw511List, total: zbw511Total, page: zbw511P.page, size: zbw511P.size });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/category/list 异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* GET /api/admin/category/options — 歌曲表单分类下拉 */
async function zbw511CategoryOptions(zbw511Req, zbw511Res) {
  try {
    const zbw511List = await zbw511CategoryModel.zbw511Options();
    zbw511Ok(zbw511Res, { list: zbw511List });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/category/options 异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* 校验分类表单 */
function zbw511CategoryPayload(zbw511Body) {
  const zbw511Code = zbw511Str(zbw511Body.code, 32);
  const zbw511Name = zbw511Str(zbw511Body.name, 64);
  if (!zbw511Code) return { error: "分类编码不能为空" };
  if (!/^[A-Za-z0-9_]{2,32}$/.test(zbw511Code)) return { error: "分类编码仅限 2~32 位字母/数字/下划线" };
  if (!zbw511Name) return { error: "分类名称不能为空" };
  const zbw511Types = ["chart", "playlist", "daily", "style"];
  const zbw511Type = zbw511Types.indexOf(zbw511Body.type) > -1 ? zbw511Body.type : "playlist";
  return {
    data: {
      code: zbw511Code,
      name: zbw511Name,
      type: zbw511Type,
      desc: zbw511Str(zbw511Body.desc, 255),
      cover: zbw511Str(zbw511Body.cover, 255) || "images/covers/pl1.jpg",
      plays: zbw511Str(zbw511Body.plays, 16) || "0",
      likeCount: Math.max(0, zbw511Int(zbw511Body.likeCount, 0)),
      tags: zbw511Str(zbw511Body.tags, 64),
      author: zbw511Str(zbw511Body.author, 32) || "云音乐官方",
      sort: zbw511Int(zbw511Body.sort, 0)
    }
  };
}

/* POST /api/admin/category — 新增分类 */
async function zbw511CategoryCreate(zbw511Req, zbw511Res) {
  try {
    const zbw511Result = zbw511CategoryPayload(zbw511Req.body || {});
    if (zbw511Result.error) return zbw511Fail(zbw511Res, 400, zbw511Result.error);
    if (await zbw511CategoryModel.zbw511CodeExists(zbw511Result.data.code, 0)) {
      return zbw511Fail(zbw511Res, 409, "分类编码已存在");
    }
    const zbw511Id = await zbw511CategoryModel.zbw511Create(zbw511Result.data);
    console.log("[zbw511] /api/admin/category 新增 id=" + zbw511Id + " code=" + zbw511Result.data.code);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "新增成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/category 新增异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* PUT /api/admin/category/:id — 编辑分类 */
async function zbw511CategoryUpdate(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = zbw511Int(zbw511Req.params.id, 0);
    if (!zbw511Id) return zbw511Fail(zbw511Res, 400, "缺少分类 id");
    const zbw511Old = await zbw511CategoryModel.zbw511FindById(zbw511Id);
    if (!zbw511Old) return zbw511Fail(zbw511Res, 404, "分类不存在");

    const zbw511Result = zbw511CategoryPayload(zbw511Req.body || {});
    if (zbw511Result.error) return zbw511Fail(zbw511Res, 400, zbw511Result.error);
    if (await zbw511CategoryModel.zbw511CodeExists(zbw511Result.data.code, zbw511Id)) {
      return zbw511Fail(zbw511Res, 409, "分类编码已存在");
    }
    await zbw511CategoryModel.zbw511Update(zbw511Id, zbw511Result.data);
    console.log("[zbw511] /api/admin/category 编辑 id=" + zbw511Id + " code=" + zbw511Result.data.code);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "保存成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/category 编辑异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* DELETE /api/admin/category/:id — 删除分类（有歌曲时拦截） */
async function zbw511CategoryRemove(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = zbw511Int(zbw511Req.params.id, 0);
    if (!zbw511Id) return zbw511Fail(zbw511Res, 400, "缺少分类 id");
    const zbw511Old = await zbw511CategoryModel.zbw511FindById(zbw511Id);
    if (!zbw511Old) return zbw511Fail(zbw511Res, 404, "分类不存在");
    const zbw511SongCount = await zbw511SongModel.zbw511CountByCategoryId(zbw511Id);
    if (zbw511SongCount > 0) {
      return zbw511Fail(zbw511Res, 409, "该分类下仍有 " + zbw511SongCount + " 首歌曲，不能删除");
    }
    await zbw511CategoryModel.zbw511Remove(zbw511Id);
    console.log("[zbw511] /api/admin/category 删除 id=" + zbw511Id + " code=" + zbw511Old.code);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "删除成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/category 删除异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* ================= 用户管理 ================= */

/* GET /api/admin/user/list?kw=&page=&size= */
async function zbw511UserList(zbw511Req, zbw511Res) {
  try {
    const zbw511Kw = zbw511Str(zbw511Req.query.kw, 64);
    const zbw511P = zbw511PageParams(zbw511Req.query);
    const [zbw511List, zbw511Total] = await Promise.all([
      zbw511UserModel.zbw511AdminList(zbw511Kw, zbw511P.page, zbw511P.size),
      zbw511UserModel.zbw511AdminCount(zbw511Kw)
    ]);
    console.log("[zbw511] /api/admin/user/list kw=" + zbw511Kw + " → " + zbw511List.length + "/" + zbw511Total);
    zbw511Ok(zbw511Res, { list: zbw511List, total: zbw511Total, page: zbw511P.page, size: zbw511P.size });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/user/list 异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* PUT /api/admin/user/:id — 编辑用户（昵称/邮箱/简介/管理员标记） */
async function zbw511UserUpdate(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = zbw511Int(zbw511Req.params.id, 0);
    if (!zbw511Id) return zbw511Fail(zbw511Res, 400, "缺少用户 id");
    const zbw511Old = await zbw511UserModel.zbw511FindById(zbw511Id);
    if (!zbw511Old) return zbw511Fail(zbw511Res, 404, "用户不存在");

    const zbw511Body = zbw511Req.body || {};
    const zbw511Nickname = zbw511Str(zbw511Body.nickname, 32) || zbw511Old.nickname;
    const zbw511Email = zbw511Str(zbw511Body.email, 64);
    if (zbw511Email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(zbw511Email)) {
      return zbw511Fail(zbw511Res, 400, "邮箱格式不正确");
    }
    const zbw511Bio = zbw511Str(zbw511Body.bio, 255);
    const zbw511IsAdmin = zbw511Flag(zbw511Body.isAdmin);
    if (zbw511Old.username === "admin" && zbw511IsAdmin !== 1) {
      return zbw511Fail(zbw511Res, 400, "管理员账号不可取消管理员权限");
    }

    await zbw511UserModel.zbw511AdminUpdate(zbw511Id, {
      nickname: zbw511Nickname,
      email: zbw511Email,
      bio: zbw511Bio,
      isAdmin: zbw511IsAdmin
    });
    console.log("[zbw511] /api/admin/user 编辑 id=" + zbw511Id + " username=" + zbw511Old.username);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "保存成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/user 编辑异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* DELETE /api/admin/user/:id — 删除用户（保护 admin 与当前登录账号） */
async function zbw511UserRemove(zbw511Req, zbw511Res) {
  try {
    const zbw511Id = zbw511Int(zbw511Req.params.id, 0);
    if (!zbw511Id) return zbw511Fail(zbw511Res, 400, "缺少用户 id");
    const zbw511Old = await zbw511UserModel.zbw511FindById(zbw511Id);
    if (!zbw511Old) return zbw511Fail(zbw511Res, 404, "用户不存在");
    if (zbw511Old.username === "admin") {
      return zbw511Fail(zbw511Res, 409, "管理员账号不可删除");
    }
    if (zbw511Req.zbw511User && zbw511Req.zbw511User.id === zbw511Id) {
      return zbw511Fail(zbw511Res, 409, "不能删除当前登录账号");
    }
    await zbw511UserModel.zbw511AdminRemove(zbw511Id);
    console.log("[zbw511] /api/admin/user 删除 id=" + zbw511Id + " username=" + zbw511Old.username);
    zbw511Ok(zbw511Res, { id: zbw511Id }, "删除成功");
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/user 删除异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

/* ================= 仪表盘统计 ================= */

/* GET /api/admin/stat/overview 仪表盘统计（图表真实数据来源） */
async function zbw511StatOverview(zbw511Req, zbw511Res) {
  try {
    const zbw511Overview = await zbw511AdminModel.zbw511Overview();
    console.log("[zbw511] /api/admin/stat/overview → songs=" + zbw511Overview.songTotal +
      " users=" + zbw511Overview.userTotal);
    zbw511Ok(zbw511Res, zbw511Overview);
  } catch (zbw511Err) {
    console.error("[zbw511] /api/admin/stat/overview 异常:", zbw511Err.message);
    zbw511Fail(zbw511Res, 500, "服务器异常");
  }
}

module.exports = {
  zbw511SongList: zbw511SongList,
  zbw511SongCreate: zbw511SongCreate,
  zbw511SongUpdate: zbw511SongUpdate,
  zbw511SongRemove: zbw511SongRemove,
  zbw511CategoryList: zbw511CategoryList,
  zbw511CategoryOptions: zbw511CategoryOptions,
  zbw511CategoryCreate: zbw511CategoryCreate,
  zbw511CategoryUpdate: zbw511CategoryUpdate,
  zbw511CategoryRemove: zbw511CategoryRemove,
  zbw511UserList: zbw511UserList,
  zbw511UserUpdate: zbw511UserUpdate,
  zbw511UserRemove: zbw511UserRemove,
  zbw511StatOverview: zbw511StatOverview
};
