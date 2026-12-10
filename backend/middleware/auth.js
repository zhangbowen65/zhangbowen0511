/* ============================================================
   云音乐 · token 鉴权中间件 auth.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   规则：请求头 zbw511-token 携带登录 token；
        未登录/失效返回统一格式 { code: 401, msg: "未登录" }
   ============================================================ */
const zbw511UserModel = require("../models/userModel");

async function zbw511RequireToken(zbw511Req, zbw511Res, zbw511Next) {
  const zbw511Token = zbw511Req.headers["zbw511-token"] || (zbw511Req.query && zbw511Req.query.token);
  if (!zbw511Token) {
    return zbw511Res.json({ code: 401, msg: "未登录", data: null });
  }
  try {
    const zbw511User = await zbw511UserModel.zbw511FindByToken(zbw511Token);
    if (!zbw511User) {
      return zbw511Res.json({ code: 401, msg: "未登录或登录已失效", data: null });
    }
    zbw511Req.zbw511User = zbw511User;
    zbw511Next();
  } catch (zbw511Err) {
    console.error("[zbw511] 鉴权中间件异常:", zbw511Err.message);
    return zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

module.exports = { zbw511RequireToken: zbw511RequireToken };
