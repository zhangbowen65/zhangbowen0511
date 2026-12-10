# tasks.md — 任务清单（云音乐 · 三级项目）

> 状态：**待用户确认**。确认后按顺序执行；每个任务严格走"验收清单先行 → 编码 → 代码审查 → 人工浏览器验收"流程。
> 依据：docs/spec.md（已确认）+ agents.md 项目规则

## 任务总览（7 个任务，按依赖顺序）

| 任务 | 名称 | 改动范围 | 对应评分项 |
|---|---|---|---|
| T1 | 全局命名改造 `zhang_` → `zbw511_` + 文件头补时间 | 全部 HTML/CSS/JS | 3 项目规范 |
| T2 | 路径 A 后端搭建（frontend/ 迁移 + Express + MySQL） | frontend/、backend/、docs | 10 数据与接口、2 目录结构 |
| T3 | 详情页 URL 传参 + /api/song/detail 对接 | playlist.html、player.html、js | 7 列表与详情 |
| T4 | 登录注册（/api/user 接口 + token） | 新建 login/register.html、backend | 11 登录与注册 |
| T5 | 后台管理大改（/api/admin CRUD/分页/鉴权/ECharts） | admin.html、backend | 12 后台管理、13 图表 |
| T6 | 本地存储效果 + AI 功能页 | search.html、新建 ai.html、backend | 8 JS效果、14 LLM调用 |
| T7 | iconfont 本地字体 + 项目文档补齐 | fonts/、docs/、backend 文档 | 6 静态资源、15/16 文档 |
| T8 | 自查测试 + Git 分阶段提交 + 复盘发布 | 全项目 | 17 项目发布 |

## 各任务内容

### T1 全局命名改造（✅ 已完成并提交）
- 已按用户决策改为 `zbw511_` 前缀，文件头补编写时间；详见 docs/review-T1.md

### T2 路径 A 后端搭建（2026-12-07 改定，替代原 Supabase 方案）— ✅ 编码完成，待人工验收
- 目录迁移：现有 10 个页面 + css/js/images/data 移入 `frontend/`（Express static 托管）
- 新建 `backend/`：app.js（端口 8511、cors、express.static、/api 路由）+ MVC 分层 + .env（DB_USER/DB_PASSWORD/DB_HOST/DB_NAME）
- MySQL 建表：zbw511_songs / zbw511_categories / zbw511_profiles 三表 + ≥8 条测试数据/表（SQL 按顺序记录到 backend/zbw_database.md）
- 接口：/api/song/list、/api/song/detail、/api/song/search、/api/user/register、/api/user/login、/api/admin/*（需 token）、/api/admin/stat/overview，统一 `{code,msg,data}`
- 初始化 backend/zbw_interface.md；js/api.js 改造为对接 Express 接口（保留本地 JSON 兜底）
- 前端运行方式变为 `npm start`（backend 启动后 http://localhost:8511/）
- 验收要点：`npm start` 后页面数据来自 /api 接口（Network 可见）；MySQL 表有测试数据；接口响应格式统一

### T3b 每日推荐页（新增，2026-12-10）— ✅ 编码完成，待人工验收
- 新建 frontend/daily.html，按用户提供的网易云「每日推荐」截图 1:1 还原
- 歌曲来自接口 GET /api/song/daily（12 首 + 角标），无接口时回退 data/daily.json
- 首页第一张竖版卡入口；验收清单一：docs/acceptance-T3b.md，审查：docs/review-T3b.md

### T3 详情页 URL 传参 — ✅ 编码完成，待人工验收
- playlist.html 改为 `playlist.html?id=xx`，URLSearchParams 解析后调详情接口（Supabase 按主键查询）
- player.html 改为 `player.html?id=xx`，按 id 加载歌曲信息与歌词
- 歌单/歌曲入口（首页、榜单、音乐页、我的页）链接全部带上 id
- 验收要点：改 URL 中 id 页面内容变化；无 id 时有兜底

### T4 登录注册（Express + MySQL）— ✅ 编码完成，待人工验收
- 新建 login.html、register.html（含页头/主体/页脚 + 自定义表单 CSS）
- 前端正则校验：用户名 6~16 位、密码 8~20 位含字母数字、邮箱格式
- 后端 /api/user/register：用户名唯一性校验，密码 sha256 加盐加密存储（高阶功能）
- 登录 /api/user/login：校验后返回 token（随机串存 MySQL）与用户信息，前端保存登录态，刷新保持
- mine.html 读取登录态展示用户信息；退出登录清除
- 验收要点：错误格式有提示；重复注册拦截；登录后刷新不掉线；退出后访问受限页跳登录

### T5 后台管理大改
- 3 个实体（歌曲 / 分类 / 用户）各：列表 + 搜索 + 分页 + 新增 + 编辑 + 删除（/api/admin/* 接口实现，MySQL 真实增删改查）
- 鉴权拦截：未登录访问 admin.html 跳转登录页；管理接口校验请求头 token，失败返回 `{code:401}`，前端统一拦截
- 仪表盘：本地引入 js/lib/echarts.min.js（禁 CDN），柱状图（分类数量）+ 折线图（近 7 天新增），数据来自 /api/admin/stat/overview 统计接口
- 验收要点：清除登录态后进后台被拦截；每实体增删改查搜索分页全部可用（MySQL 数据真实变化）；图表数据与数据库一致

### T6 本地存储效果 + AI 功能页（✅ 已完成并通过验收）
- search.html：搜索历史写入/读取 localStorage，可清空
- playlist/player：收藏（红心）状态持久化 localStorage
- 新建 ai.html：AI 乐评生成界面（输入歌名 → 展示 AI 生成的乐评卡片），预留直连调用注释（密钥不暴露），仅界面可演示
- 验收要点：刷新后历史/收藏仍在；AI 页交互完整可演示

### T7 iconfont + 文档补齐（✅ 已完成并通过验收）
- 下载 iconfont 字体文件（iconfont.ttf/woff/css）到 fonts/，≥3 处页面使用
- docs 补齐：interface.md（每接口请求/响应示例）、backend/zbw_database.md（建表 SQL 按执行顺序 + 测试数据，可重建数据库）
- README 更新（新增页面、运行步骤、发布链接占位）
- 验收要点：图标正常显示且 ≥3 处；文档与代码一致

### T8 自查 + Git + 发布（自查与复盘完成，待视频/报告/在线发布）
- 按指导书 20 项评分标准逐项自查，输出自查清单（docs/acceptance-T8.md）
- 指导用户 Git：music/ 内 `git init`，按 feat/docs/fix 分 ≥5 次提交，推送 GitHub/Gitee 公开仓库
- 发布：完整功能部署 Node 主机 + 云 MySQL（Railway/Render 等）；仅静态预览可发布 GitHub Pages / Vercel 的 frontend/（接口自动回退本地 JSON）
- 输出 docs/retrospective.md 复盘文档
- 提醒用户录制演示视频（MP4，1~3 分钟）与撰写报告

## 执行节奏

每完成一个任务：代码审查报告输出 → 通知你按验收清单在浏览器手动测试 → 你确认通过 → 进入下一任务。
