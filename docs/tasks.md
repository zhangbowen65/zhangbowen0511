# tasks.md — 任务清单（云音乐 · 三级项目）

> 状态：**待用户确认**。确认后按顺序执行；每个任务严格走"验收清单先行 → 编码 → 代码审查 → 人工浏览器验收"流程。
> 依据：docs/spec.md（已确认）+ agents.md 项目规则

## 任务总览（7 个任务，按依赖顺序）

| 任务 | 名称 | 改动范围 | 对应评分项 |
|---|---|---|---|
| T1 | 全局命名改造 `zhang_` → `zbw511_` + 文件头补时间 | 全部 HTML/CSS/JS | 3 项目规范 |
| T2 | Supabase 初始化 + 数据层封装 | Supabase 项目、js/api.js、data/*.json 兜底 | 10 数据与接口设计 |
| T3 | 详情页 URL 传参 + Supabase 详情接口 | playlist.html、player.html、js | 7 列表与详情 |
| T4 | 登录注册（Supabase Auth） | 新建 login/register.html、js | 11 登录与注册 |
| T5 | 后台管理大改（Supabase CRUD/分页/鉴权/ECharts） | admin.html、js | 12 后台管理、13 图表 |
| T6 | 本地存储效果 + AI 功能页 | search.html、新建 ai.html、js | 8 JS效果、14 LLM调用 |
| T7 | iconfont 本地字体 + 项目文档补齐 | fonts/、docs/、README | 6 静态资源、15/16 文档 |
| T8 | 自查测试 + Git 分阶段提交 + 复盘发布 | 全项目 | 17 项目发布 |

## 各任务内容

### T1 全局命名改造（✅ 已完成，待人工验收）
- 已按用户决策改为 `zbw511_` 前缀，文件头补编写时间；详见 docs/review-T1.md

### T2 Supabase 初始化 + 数据层封装
- 用户在 supabase.com 注册并创建项目（免费额度），提供 Project URL 与 anon key
- 建表：songs / categories / profiles（含测试数据 SQL，可在 Supabase SQL Editor 执行）
- 新建 js/api.js：封装 fetch，统一响应 `{code,message,data}`，配置常量放 js/config.js
- 页面数据源切换 Supabase；file:// 打开时自动回退 data/*.json（演示兜底）
- 验收要点：http 服务下页面数据来自 Supabase（Network 面板可见 rest/v1 请求）；断网/兜底仍可演示

### T3 详情页 URL 传参
- playlist.html 改为 `playlist.html?id=xx`，URLSearchParams 解析后调详情接口（Supabase 按主键查询）
- player.html 改为 `player.html?id=xx`，按 id 加载歌曲信息与歌词
- 歌单/歌曲入口（首页、榜单、音乐页、我的页）链接全部带上 id
- 验收要点：改 URL 中 id 页面内容变化；无 id 时有兜底

### T4 登录注册（Supabase Auth）
- 新建 login.html、register.html（含页头/主体/页脚 + 自定义表单 CSS）
- 前端正则校验：用户名 6~16 位、密码 8~20 位含字母数字、邮箱格式
- 注册调 auth/v1/signup（密码由 Supabase 加密存储 → 高阶功能）；登录成功返回 JWT，sessionStorage 保存，刷新保持登录
- mine.html 读取登录态展示用户信息；退出登录清除
- 验收要点：错误格式有提示；重复注册拦截；登录后刷新不掉线；退出后访问受限页跳登录

### T5 后台管理大改
- 3 个实体（歌曲 / 分类歌单 / 用户资料）各：列表 + 搜索 + 分页 + 新增 + 编辑 + 删除（Supabase REST 实现）
- 鉴权拦截：未登录访问 admin.html 跳转登录页；写操作请求头带 token，RLS 拒绝未授权返回 401/403，前端统一拦截
- 仪表盘：本地引入 js/lib/echarts.min.js（禁 CDN），柱状图（分类数量）+ 折线图（近 7 天新增），数据来自 Supabase 聚合查询/rpc
- 验收要点：清除登录态后进后台被拦截；每实体增删改查搜索分页全部可用（Supabase 表数据真实变化）；图表数据与数据库一致

### T5 本地存储 + AI 功能页
- search.html：搜索历史写入/读取 localStorage，可清空
- playlist/player：收藏（红心）状态持久化 localStorage
- 新建 ai.html：AI 乐评生成界面（输入歌名 → 展示 AI 生成的乐评卡片），预留直连调用注释（密钥不暴露），仅界面可演示
- 验收要点：刷新后历史/收藏仍在；AI 页交互完整可演示

### T7 iconfont + 文档补齐
- 下载 iconfont 字体文件（iconfont.ttf/woff/css）到 fonts/，≥3 处页面使用
- docs 补齐：interface.md（每接口请求/响应示例，含 Supabase REST 与 Auth）、database.md（建表 SQL 按执行顺序 + 测试数据 + Supabase 导出）
- README 更新（新增页面、运行步骤、发布链接占位）
- 验收要点：图标正常显示且 ≥3 处；文档与代码一致

### T8 自查 + Git + 发布
- 按指导书 20 项评分标准逐项自查，输出自查清单
- 指导用户 Git：music/ 内 `git init`，按 feat/docs/fix 分 ≥5 次提交，推送 GitHub/Gitee 公开仓库
- 发布：前端可发布至 GitHub Pages / Vercel（数据在 Supabase 在线，满足"数据库、后台、前端均在线"）
- 输出 docs/retrospective.md 复盘文档
- 提醒用户录制演示视频（MP4，1~3 分钟）与撰写报告

## 执行节奏

每完成一个任务：代码审查报告输出 → 通知你按验收清单在浏览器手动测试 → 你确认通过 → 进入下一任务。
