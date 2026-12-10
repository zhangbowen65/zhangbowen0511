# acceptance-T8.md — T8 自查清单（20 项评分标准逐项核对）

> 姓名：张博文 | 学号：24001010511 | 班级：计算机24005
> 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 自查方式：代码检索 + 接口实测 + 浏览器自动化 + 文档核对（验收地址 http://localhost:8511/）
> 说明：本清单按项目实际要求整理为 20 项；每项附证据，未完成项单独标注。

## 一、20 项自查表

| # | 评分项 | 要求 | 自查结果 | 证据 |
|---|---|---|---|---|
| 1 | 命名规范 | CSS 类/id、JS 变量/函数以本人拼音开头 | ✅ | 全站统一 `zbw511_` / `zbw511-` 前缀，抽查 style.css、page.js、admin.html |
| 2 | 目录结构 | frontend/backend/docs 分层清晰 | ✅ | `frontend/`（页面+资源）、`backend/`（MVC 四层）、`docs/`（24 个文档） |
| 3 | 页面数量 | 前台 ≥8 页 + 后台 | ✅ | 14 个 HTML：index/music/search/chart/playlist/player/mine/profile/login/register/ai/daily/iconfont-demo + admin |
| 4 | 页面导航 | 一级页面底部导航、页面间入口完整 | ✅ | 底部 4 tab + 播放条；登录/注册/资料/榜单/歌单/播放/后台均有入口 |
| 5 | 移动端适配 | 375~430px 无横向滚动 | ✅ | 首页、我的页 375px 实测 scrollWidth=360≤375；聊天卡片用 scroll-snap 横向滑动 |
| 6 | CSS3 运用 | 动画、渐变、Grid/Flex、圆角阴影等 | ✅ | 轮播淡入、骨架屏、心跳动画、渐变 Hero/黑胶、Grid 宫格、scroll-snap |
| 7 | 原生 JS 效果 | ≥10 个交互效果 | ✅ | 轮播、tab 切换、搜索联想、播放条进度、黑胶旋转/歌词滚动、拖拽横滑、骨架屏、toast、分页、弹窗等 |
| 8 | 本地存储 | localStorage 持久化效果 | ✅ | `zbw511_search_history`、`zbw511_favorites`；刷新保持，异常数据容错 |
| 9 | URL 传参 | 详情页 `?id=` + URLSearchParams | ✅ | playlist.html / player.html 均解析 id；检索到 6 处 URLSearchParams 使用 |
| 10 | 登录注册 | 登录页 + 注册页 + 前端正则校验 | ✅ | login.html / register.html；用户名 6~16、密码 8~20 含字母数字、邮箱格式、两次一致 |
| 11 | 高阶功能 | 密码加密存储或图形验证码 | ✅ | `sha256(随机盐 + 密码)`，每用户独立盐，仅存密文（userController.js） |
| 12 | 后台管理 | ≥3 实体 CRUD + 搜索 + 分页 | ✅ | 歌曲/分类/用户：列表、搜索、分页、新增、编辑、删除全部可用（T5 已逐项验收） |
| 13 | 后台鉴权 | 未登录返回 401 并跳登录页 | ✅ | 实测 `/api/admin/stat/overview` 无 token → `{code:401,msg:"未登录"}`；前端统一拦截跳转 |
| 14 | 数据图表 | 本地 ECharts + 统计接口真实数据 | ✅ | `js/lib/echarts.min.js`（1.03MB 本地）；柱状图/折线图数据来自 `/api/admin/stat/overview` |
| 15 | LLM 功能 | ≥1 项，密钥不暴露 | ✅ | ai.html AI 乐评页（输入→评分/标签/三段乐评），预留后端代理注释；全站无密钥 |
| 16 | 数据库 | MySQL ≥3 表 + 测试数据 | ✅ | 4 表（songs/categories/profiles/tokens）；实测 songs=97、categories=10、users=9 |
| 17 | 数据接口 | RESTful /api + 统一 `{code,msg,data}` + ≥5 个 | ✅ | 24 个接口；实测 list/detail/chart/playlist/daily/recommend/login/admin 全部 code=0 |
| 18 | 静态资源 | 图片/图标/库全部本地，无 CDN | ✅ | 全站无 http(s) 外链资源；图片本地 39+ 张，ECharts 与 iconfont 均本地 |
| 19 | iconfont | 字体文件 + fonts/ 目录 + ≥3 处使用 | ✅ | ttf/woff/woff2/css 齐全；首页、我的页、播放页、搜索历史、展示页 5 处使用 |
| 20 | 文档与 Git | spec/tasks/interface/database/README + ≥5 次提交 + 公开仓库 | ✅ | docs 24 个文档；提交 29 次（fix/feat/docs 分阶段）；远程 Gitee 已配置 |

## 二、补充自查（交付完整性）

| # | 项目 | 结果 | 证据 |
|---|---|---|---|
| A | 文件头注释（姓名/学号/时间） | ✅ | 全部 HTML/CSS/JS 头部均含 24001010511 与 2026-xx-xx |
| B | 密码/凭据安全 | ✅ | `.env` 已 gitignore；文档无明文数据库凭据；接口不返回密码/盐 |
| C | 提示词记录 ≥10 条 | ✅ | 511zbw_prompt.md 共 27 条记录 |
| D | 验收与审查文档 | ✅ | acceptance-T1~T8、review-T1~T7 等成套留存 |
| E | 复盘文档 | ✅ | docs/retrospective.md |
| F | 演示视频（MP4 1~3 分钟） | ☐ 待录制 | 建议按 README「演示脚本建议」录制 |
| G | 课程报告 | ☐ 待撰写 | 可直接引用 spec/tasks/review/retrospective |
| H | 在线发布 | ☐ 待确认平台 | 仓库已推送 Gitee；Express+MySQL 在线运行需 Node 主机（见 README 部署说明） |

## 三、关键实测记录

```
GET /api/song/list?category=hot&page=1&size=2   → code=0
GET /api/chart/list                              → code=0（4 个榜单）
GET /api/playlist/detail?id=pl2026cn             → code=0
GET /api/song/daily                              → code=0（32 首，day=10/month=12）
GET /api/song/recommend?artists=家家             → code=0（24 首）
GET /api/admin/stat/overview（无 token）          → {code:401,msg:"未登录"}
POST /api/user/login admin/admin511              → code=0，返回 token
GET /api/admin/stat/overview（带 token）          → songs=97 users=9 cats=10
```

```powershell
# 可重复执行的机器自查
cd e:\高级网页设计\site\music
# 1) 页面与字体 HTTP 状态
Get-ChildItem frontend\*.html | ForEach-Object { $u='http://localhost:8511/'+$_.Name; $c=(Invoke-WebRequest $u -Method Head -UseBasicParsing).StatusCode; "$c $u" }
# 2) 无外部资源
Select-String -Path frontend\*.html,frontend\css\*.css,frontend\js\*.js -Pattern "https?://" | Where-Object { $_.Line -notmatch "w3\.org|localhost|127\.0\.0\.1|gitee\.com" }
# 3) 提交记录
git log --oneline
# 4) 后端语法
Get-ChildItem backend\app.js,backend\routes\*.js,backend\controllers\*.js | ForEach-Object { node --check $_.FullName }
```

## 四、结论

- 20 项评分点自查全部通过（✅）；剩余 3 项为交付物待办（视频、报告、在线发布平台确认），不影响代码评分项。
- 验收人：张博文
- 日期：2026-12-10
