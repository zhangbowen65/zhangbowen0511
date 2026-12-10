/* ============================================================
   云音乐 · 用户控制器 userController.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   注册（sha256 加盐，高阶功能）/ 登录（返回 token）
   ============================================================ */
const crypto = require("crypto");
const zbw511UserModel = require("../models/userModel");

/* sha256 加盐加密（高阶功能：密码加密存储） */
function zbw511HashPassword(zbw511Password, zbw511Salt) {
  return crypto.createHash("sha256").update(zbw511Salt + zbw511Password).digest("hex");
}

/* POST /api/user/register  body: { username, password, nickname? } */
async function zbw511Register(zbw511Req, zbw511Res) {
  try {
    const zbw511Body = zbw511Req.body || {};
    const zbw511Username = (zbw511Body.username || "").trim();
    const zbw511Password = zbw511Body.password || "";
    const zbw511Nickname = (zbw511Body.nickname || zbw511Username).trim();

    if (!zbw511Username || !zbw511Password) {
      return zbw511Res.json({ code: 400, msg: "用户名和密码不能为空", data: null });
    }
    if (zbw511Username.length < 6 || zbw511Username.length > 16) {
      return zbw511Res.json({ code: 400, msg: "用户名长度需为 6~16 位", data: null });
    }
    if (zbw511Password.length < 8 || zbw511Password.length > 20) {
      return zbw511Res.json({ code: 400, msg: "密码长度需为 8~20 位", data: null });
    }

    const zbw511Exists = await zbw511UserModel.zbw511FindByUsername(zbw511Username);
    if (zbw511Exists) {
      return zbw511Res.json({ code: 409, msg: "用户名已存在", data: null });
    }

    /* 每个用户独立随机盐，sha256(盐 + 密码) 后仅存密文 */
    const zbw511Salt = crypto.randomBytes(8).toString("hex");
    const zbw511Hash = zbw511HashPassword(zbw511Password, zbw511Salt);
    const zbw511Id = await zbw511UserModel.zbw511Create({
      username: zbw511Username,
      password: zbw511Hash,
      salt: zbw511Salt,
      nickname: zbw511Nickname
    });
    console.log("[zbw511] /api/user/register 新用户 id=" + zbw511Id + " username=" + zbw511Username);
    zbw511Res.json({ code: 0, msg: "注册成功", data: { id: zbw511Id, username: zbw511Username, nickname: zbw511Nickname } });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/user/register 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

/* POST /api/user/login  body: { username, password } */
async function zbw511Login(zbw511Req, zbw511Res) {
  try {
    const zbw511Body = zbw511Req.body || {};
    const zbw511Username = (zbw511Body.username || "").trim();
    const zbw511Password = zbw511Body.password || "";

    if (!zbw511Username || !zbw511Password) {
      return zbw511Res.json({ code: 400, msg: "用户名和密码不能为空", data: null });
    }

    const zbw511User = await zbw511UserModel.zbw511FindByUsername(zbw511Username);
    if (!zbw511User) {
      return zbw511Res.json({ code: 404, msg: "用户不存在", data: null });
    }
    const zbw511Hash = zbw511HashPassword(zbw511Password, zbw511User.zbw511_salt);
    if (zbw511Hash !== zbw511User.zbw511_password) {
      return zbw511Res.json({ code: 401, msg: "密码错误", data: null });
    }

    /* 随机 token 存 MySQL，前端携带请求头 zbw511-token 访问受限接口 */
    const zbw511Token = crypto.randomBytes(16).toString("hex");
    await zbw511UserModel.zbw511SaveToken(zbw511User.zbw511_id, zbw511Token);
    console.log("[zbw511] /api/user/login 登录成功 username=" + zbw511Username);

    zbw511Res.json({
      code: 0,
      msg: "登录成功",
      data: {
        token: zbw511Token,
        user: {
          id: zbw511User.zbw511_id,
          username: zbw511User.zbw511_username,
          nickname: zbw511User.zbw511_nickname,
          avatar: zbw511User.zbw511_avatar,
          bio: zbw511User.zbw511_bio,
          isAdmin: zbw511User.zbw511_is_admin
        }
      }
    });
  } catch (zbw511Err) {
    console.error("[zbw511] /api/user/login 异常:", zbw511Err.message);
    zbw511Res.json({ code: 500, msg: "服务器异常", data: null });
  }
}

module.exports = {
  zbw511Register: zbw511Register,
  zbw511Login: zbw511Login
};
