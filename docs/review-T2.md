# review-T2.md — T2 代码审查报告（路径 A 后端搭建）

> 姓名：张博文 | 学号：24001010511 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 审查范围：backend/ 全部新增代码、frontend/js/config.js、frontend/js/api.js、frontend/js/page.js（首页/榜单/搜索三处接入）、目录迁移
> 结论：**通过（发现的 4 个缺陷已全部修复并复测）**

## 一、审查项与结果

| # | 审查项 | 结果 | 说明 |
|---|---|---|---|
| 1 | 目录结构符合 AGENTS.md（frontend/ + backend/，MVC 分层） | 通过 | routes/controllers/models/middleware 四层到位，静态资源由 express.static 托管 frontend/ |
| 2 | 端口 8511、接口前缀 /api/ | 通过 | [app.js](file:///e:/高级网页设计/site/music/backend/app.js) 监听 8511，路由全部 /api 前缀 |
| 3 | cors 全开放（课程作业） | 通过 | `app.use(cors())` 无白名单限制 |
| 4 | 统一响应 { code, msg, data }，code=0 成功 | 通过 | 9 个接口 + 404 兜底 + 错误中间件全部统一；`/api` 未匹配返回 code 404 |
| 5 | 凭据安全 | 通过 | 仅存 backend/.env，代码中无硬编码；.gitignore 已加 backend/.env；SQL/文档不含密码明文（仅密文与测试口令说明） |
| 6 | 命名规范 zbw511_ 前缀 | 通过 | 表名/字段名/JS 变量与函数/路由变量均以 zbw511 开头；JSON 输出字段按规则不加前缀 |
| 7 | 文件头注释（姓名/学号/时间/大模型） | 通过 | 后端 11 个 JS 文件、SQL、文档均含注释块 |
| 8 | 密码加密存储（高阶功能） | 通过 | sha256(随机盐 + 密码)，每用户独立 16 位盐，库中不存明文 |
| 9 | SQL 注入防护 | 通过 | 查询全部走 mysql2 参数化占位符；分页 LIMIT/OFFSET 为整型清洗后的数值拼接 |
| 10 | 鉴权 | 通过 | 后台路由统一 `router.use(zbw511RequireToken)`；无 token/失效返回 `{code:401,"msg":"未登录"}` |
| 11 | 前端回退兜底 | 通过 | api.js 接口失败返回 code -2，页面使用本地 JSON；未传兜底地址时不抛错 |
| 12 | 无第三方前端库 / CDN | 通过 | 前端仅原生 JS；后端依赖 express/cors/mysql2/dotenv |
| 13 | 控制台输出规范 | 通过 | 接口成功数据 console.log，异常 console.error；兜底降级用 log 级别不污染 error |

## 二、发现并已修复的缺陷

| # | 缺陷 | 现象 | 修复 |
|---|---|---|---|
| 1 | JOIN 查询列名歧义 | 带 token 访问后台接口返回 code 500，日志 `Column 'zbw511_id' in field list is ambiguous` | userModel 公开字段改为 `p.` 表别名前缀 |
| 2 | only_full_group_by 报错 | /api/admin/stat/overview 返回 500 | 近 7 天统计改为 `GROUP BY DATE(zbw511_created_at)`，SELECT 与 GROUP BY 表达式一致 |
| 3 | 变量作用域错误 | 搜索页控制台 `Unhandled Promise rejection: d is not defined`，页面空白 | `initSearchUI` 由闭包改为显式传参 `initSearchUI(d)` |
| 4 | 兜底路径未定义 | 静态服务器无 /api 时首页推荐列表为空并报未捕获异常 | api.js `getData` 增加 `if (!fallbackUrl)` 分支返回 code -2；page.js 增加 `res.data` 空值保护 |

复测证据：首页 3 首推荐来自 `/api/song/list`（total=10）；榜单页 4 个榜单与热歌榜 10 首来自 `/api/chart/list`；搜索页曲库 35 首、输入"蔡"出现联想与结果；playlist.html、mine.html 控制台 0 错误；静态 8512 场景回退本地数据成功且控制台 0 error。

## 三、尚未覆盖（按任务清单留待后续）

- playlist / player / mine / profile / admin 四类页面目前仍读本地 JSON，T3/T4/T5 将逐页切换到接口（含 URL 传参、登录态、后台 CRUD）
- 后台增删改（POST/PUT/DELETE）与分页 UI 属 T5 范围，本任务仅提供列表与统计接口
- 歌曲 `zbw511_lyrics` 字段允许 NULL，播放页歌词仍用本地数据（T3 处理）

## 四、结论

T2 交付内容满足验收清单：目录结构、启动方式、接口统一格式、数据库四表与测试数据、鉴权与 401、兜底降级均已实测通过。请按 docs/acceptance-T2.md 在浏览器人工验收。
