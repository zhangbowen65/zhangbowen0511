# review-T4.md — T4 登录注册 代码审查报告

> 姓名：张博文 | 学号：24001010511
> 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 审查范围：T4 登录注册（前端 login/register 页、我的页登录态、后端 /api/user、数据库字段）
> 审查方式：静态代码审查 + 接口联调 + 浏览器实际操作

## 一、改动文件清单

| 类型 | 文件 | 说明 |
|---|---|---|
| 新增 | `frontend/login.html` | 登录页（账号、密码、错误提示、去注册/返回首页） |
| 新增 | `frontend/register.html` | 注册页（用户名、邮箱、密码、确认密码） |
| 新增 | `docs/acceptance-T4.md` | 验收清单（先行编写） |
| 修改 | `frontend/css/style.css` | 追加 `.zbw511_auth`、`.zbw511_field` 等登录注册页样式 |
| 修改 | `frontend/js/page.js` | 新增 `pageLogin` / `pageRegister` 路由；`zbw511BindMineAuth`；后台未登录拦截 |
| 修改 | `frontend/js/api.js` | `register()` 增加 email 参数；新增 `getProfile()` |
| 修改 | `frontend/mine.html` | 底部入口新增登录/退出登录按钮 |
| 修改 | `frontend/index.html` | 首页追加登录、注册入口 |
| 修改 | `backend/controllers/userController.js` | 邮箱/强密码校验、邮箱入库、`zbw511Profile` |
| 修改 | `backend/models/userModel.js` | 用户公开字段与写入增加 email |
| 修改 | `backend/routes/user.js` | 新增 `GET /api/user/profile`（挂鉴权中间件） |
| 修改 | `backend/sql/zbw511_init.sql` | 用户表补 email 列与用户名唯一索引 |
| 修改 | `backend/zbw_interface.md`、`backend/zbw_database.md` | 追加接口与 SQL 记录 |

## 二、规范检查（AGENTS.md）

| 检查项 | 结果 | 说明 |
|---|---|---|
| CSS 类名/ID 以 `zbw511_` 开头 | 通过 | `.zbw511_auth__*`、`.zbw511_field*`、`#zbw511_loginuser` 等 |
| JS 变量/函数以 `zbw511_` 开头 | 通过 | `zbw511FormError`、`zbw511IsEmail`、`zbw511BindMineAuth` |
| 数据库表/字段以 `zbw511_` 开头 | 通过 | `zbw511_email`、`zbw511_uniq_username` |
| 新文件头部注释（姓名/学号/时间/大模型） | 通过 | login.html、register.html、acceptance-T4.md 均已包含 |
| 未引入第三方库/CDN | 通过 | 仅复用 style.css、common.js 内联 SVG 图标 |
| 统一响应 `{code,msg,data}` | 通过 | 注册/登录/profile 均遵循，code=0 成功 |
| 接口前缀 `/api/` | 通过 | `/api/user/register`、`/api/user/login`、`/api/user/profile` |
| 新建页面在首页加入口 | 通过 | index.html 已增加「登录 / 注册」 |

## 三、功能与安全审查

### 3.1 注册
- 前端逐项校验并就地提示：用户名 6~16 位、邮箱格式、密码 8~20 位且同时含字母和数字、两次密码一致。
- 后端二次校验同一套规则，避免绕过前端直接调接口。
- 重复用户名：控制器先查 `zbw511_username`，返回 `code 409`；数据库同时加唯一索引，捕获 `ER_DUP_ENTRY` 兜底并发注册。
- 密码安全：每个用户独立随机盐（16 位），仅存 `sha256(盐 + 密码)` 密文；接口返回及日志均不含密码、盐。
- 邮箱：新增 `zbw511_email` 字段并入库，接口与页面均可回显。

### 3.2 登录与登录态
- 登录成功后生成 32 位随机 token 写入 `zbw511_tokens`，前端存 `sessionStorage`（键 `zbw511_token`），刷新不掉线、关闭标签页失效。
- `api.js` 的 `request()` 会自动为受限请求带上 `zbw511-token` 请求头。
- 我的页：带 token 时请求 `/api/user/profile` 覆盖昵称与头像，并把底部入口切换为「退出登录（昵称）」；未登录时保留演示数据并显示「登录 / 注册」。
- 退出登录：清除 token 并刷新页面，回到未登录状态。

### 3.3 鉴权
- `GET /api/user/profile` 挂载 `zbw511RequireToken`：无 token 或 token 失效返回 `{code:401}`。
- 后台页（admin.html）未登录时自动跳转 `login.html?redirect=admin.html`，登录成功后回跳。
- 登录页 `redirect` 参数增加白名单正则（仅允许站内 `xxx.html`），防止被构造成外部跳转。

### 3.4 前端健壮性
- 表单错误使用 `textContent` 写入，无 HTML 注入风险；用户昵称/头像渲染沿用 `ZH.esc()` 转义。
- 提交期间禁用按钮并显示「登录中… / 注册中…」，避免重复提交。
- 接口结果 `console.log`、异常 `console.error`，满足"返回数据输出到控制台"的要求。
- 网络异常时提示「网络异常，请确认 backend 已启动」，不会出现静默失败。

## 四、审查中发现并已修复的问题

| # | 问题 | 处理 |
|---|---|---|
| 1 | 登录页 `redirect` 参数直接用于 `location.replace`，存在外部跳转风险 | 增加站内相对地址正则白名单，不匹配时回退 `mine.html` |
| 2 | 注册要求邮箱格式，但 `zbw511_profiles` 无邮箱字段，无法入库 | 新增 `zbw511_email` 列，同步模型、控制器、初始化 SQL 与数据库记录 |
| 3 | 用户名唯一仅靠控制器查询，并发时可能重复 | 数据库增加 `zbw511_uniq_username` 唯一索引，并捕获 `ER_DUP_ENTRY` 返回 409 |

## 五、联调与浏览器验证结果

接口联调（PowerShell 实测）：

| 用例 | 结果 |
|---|---|
| 无 token 访问 `/api/user/profile` | `{"code":401,"msg":"未登录"}` |
| 邮箱格式错误注册 | `{"code":400,"msg":"邮箱格式不正确"}` |
| 纯字母弱密码注册 | `{"code":400,"msg":"密码需同时包含字母和数字"}` |
| 正常注册 | `{"code":0,"msg":"注册成功","data":{...}}` |
| 重复注册 | `{"code":409,"msg":"用户名已存在"}` |
| 正确账号登录 | `{"code":0,...,"data":{"token":"...","user":{...}}}` |
| 错误密码登录 | `{"code":401,"msg":"密码错误"}` |
| 带 token 访问 profile | `{"code":0,"msg":"ok","data":{...}}`（不含密码、盐） |

浏览器实测：
- 错误密码提交后页面显示「密码错误」，停留在登录页；
- `yinhe190117 / 12345678` 登录后跳转 `mine.html`，昵称显示「银河190117」，底部出现「退出登录（银河190117）」。
- 联调产生的临时账号 `zbw511test` 已清理，不影响验收清单中的注册用例。

## 六、结论

T4 功能完整、命名与注释符合项目规范，注册校验、密码加密、token 登录态与鉴权链路均已验证通过。审查发现的 3 个问题已修复，无遗留阻塞项，进入人工浏览器验收阶段。
