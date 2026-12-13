# 云音乐 · 仿网易云音乐移动端网站 | 姓名：张博文 | 学号：24001010511 | 班级：计算机24005

## 项目简介

基于高级网页设计I 课程要求的移动端音乐网站：纯 HTML5 + CSS3 + 原生 JavaScript（ES6+）实现仿网易云音乐 App 界面，按参考截图 1:1 还原推荐页、音乐频道页、搜索频道页、个人主页、我的资料页五个核心页面。后端采用 Node.js + Express + MySQL（RESTful + MVC，接口统一 /api 前缀、统一响应 `{code, msg, data}`），前端通过统一封装的 js/api.js 调用接口渲染；本地 JSON 仅作为接口不可用或 file:// 打开时的演示兜底。

## 目录结构

```
music/
├── frontend/          # 前端（原生 HTML/CSS/JS，express.static 托管）
│   ├── css/  js/  images/  data/
│   ├── fonts/         # 本地 iconfont 字体（iconfont.ttf/woff/woff2/css，禁 CDN）
│   └── *.html         # 页面
├── backend/           # 后端（Node.js + Express + MySQL）
│   ├── app.js  routes/  controllers/  models/  middleware/
│   ├── sql/zbw511_init.sql    # 可重建数据库的完整 SQL
│   ├── tools/initdb.js        # 一键初始化数据库
│   ├── .env                   # 数据库凭据（不入库）
│   ├── zbw_interface.md       # 接口记录
│   └── zbw_database.md        # 数据库变更记录
└── docs/              # spec / tasks / 验收清单 / 审查报告
```

## 基本信息

- 姓名：张博文
- 学号：24001010511
- 班级：计算机24005
- 课程：高级网页设计I（52001CC0DM）
- 项目主题：云音乐 · 仿网易云音乐移动端网站
- 后端：Node.js + Express + MySQL（端口 8511）

## 功能清单

| 功能 | 页面 | 接口 |
|------|------|------|
| 推荐首页（三竖卡/推荐列表/签名照活动） | index.html | 歌单列表接口 |
| 每日推荐（日期渐变头/角标列表/迷你播放条） | daily.html | /api/song/daily |
| 音乐频道（轮播/宫格/甄选歌单/新歌新碟） | music.html | 歌单列表接口 |
| 搜索（频道大图/联想过滤/热搜/历史记录） | search.html | 搜索接口 |
| 榜单栏目（热歌/原创/新歌/说唱 tab 切换） | chart.html | 榜单列表接口 |
| 歌单详情（URL 传参 ?id=） | playlist.html | 详情接口 |
| 正在播放（黑胶/歌词同步，URL 传参 ?id=） | player.html | 详情接口 |
| 我的（登录态展示/歌单/收藏） | mine.html | 用户信息接口 |
| 我的资料（头像上传/昵称编辑） | profile.html | 用户信息接口 |
| 登录 / 注册（/api/user 接口，密码 sha256 加盐存储） | login.html / register.html（T4） | /api/user/register、/api/user/login |
| AI 乐评（LLM 功能页） | ai.html | LLM 接口（预留） |
| 图标集合展示（本地字体 + 内联 SVG 双方案） | iconfont-demo.html | 无（纯静态资源） |
| 后台管理（3 实体 CRUD/搜索/分页/仪表盘） | admin.html | 管理接口 + 统计接口 |

## 技术栈

- 前端：原生 HTML / CSS / JavaScript，无第三方框架与 CDN；允许的本地库仅 ECharts（本地引入）
- 布局：Flex + Grid + 横向 scroll-snap，移动端视口 375~430px 适配
- 图标：内联 SVG + 本地 iconfont 字体文件
- 本地字体：`frontend/fonts/` 下 `iconfont.ttf / iconfont.woff / iconfont.woff2 / iconfont.css`，由项目图标转换生成，页面通过 `<link rel="stylesheet" href="fonts/iconfont.css">` 引入；首页标题、我的页入口、播放页音质行、搜索历史等 ≥3 处使用 `zbw511-ifont-*` 字体图标，与 SVG 雪碧图标并存，全程不加载任何 CDN 字体
- 后端：Node.js + Express（RESTful + MVC）+ MySQL8，接口前缀 `/api`，统一响应 `{code, msg, data}`（code=0 成功）
- 数据兜底：接口不可用或 file:// 打开时，前端自动回退 frontend/data/*.json（file:// 下走 js/mock.js）

## 运行方式

```bash
# 1. 首次准备：安装依赖（已切换国内镜像）
npm config set registry https://registry.npmmirror.com
cd backend
npm install

# 2. 首次准备：初始化数据库（MySQL 需已启动，凭据见 backend/.env）
node tools/initdb.js

# 3. 启动（Express 同时托管前端与 /api 接口）
npm start
```

浏览器访问 http://localhost:8511/ ，F12 切换手机模拟视图（375~430px）获得最佳效果。

- 测试账号：管理员 `admin / admin511`；普通用户 `yinhe190117 / 12345678` 等
- 数据库凭据只写在 `backend/.env`（DB_USER / DB_PASSWORD / DB_HOST / DB_NAME），该文件已加入 .gitignore

## 配置项（frontend/js/config.js）

- API_BASE：接口基地址，留空则同源走 `/api`；file:// 打开时自动指向 `http://127.0.0.1:8511/api`
- 任何 LLM 私密密钥不写入前端，仅可存于 backend/.env 由后端转发

## 演示脚本建议（录制 1~3 分钟）

1. 首页：竖卡横滑 → 点「每日推荐」进入 32 首列表 → 切换风格/筛选。
2. 搜索：输入关键词 → 结果列表 → 清空输入展示搜索历史（时钟字体图标）→ 清空历史。
3. 歌单/播放：进入 `playlist.html?id=pl2026cn` → 点红心并刷新（localStorage 持久化）→ 进入播放页看黑胶与歌词。
4. 登录：注册校验 → 登录 → 我的页显示用户信息 → 退出。
5. 后台：未登录访问 admin.html 被拦截 → 登录后看仪表盘图表 → 歌曲新增/编辑/删除/搜索/分页。
6. iconfont：打开 iconfont-demo.html 展示字体与 SVG 双方案。

## 在线部署说明

- 完整功能需 Node.js + MySQL：可部署 Railway / Render（Node 服务）+ 云 MySQL，设置环境变量 DB_HOST/DB_USER/DB_PASSWORD/DB_NAME 与 PORT。
- 仅静态预览：可部署 GitHub Pages / Vercel 的 `frontend/`，接口不可用时页面自动回退 `data/*.json`（后台管理与真实增删改查不可用）。
- 部署完成后把访问地址补充到本节下方。

## 工程文档

- 项目规则：agents.md（命名约定/目录约定/代码风格，所有类名、id、JS 变量以 zbw511_ 开头）
- 需求规格：docs/spec.md（含差距分析与已确认决策）
- 任务清单：docs/tasks.md（T1~T8）
- 各任务验收清单：docs/acceptance-T*.md（T8 为 20 项评分自查清单）
- 代码审查报告：docs/review-T*.md
- 提示词记录：511zbw_prompt.md（只追加、不覆盖）
- 接口文档：docs/interface.md（汇总版，全部接口请求/响应示例）；backend/zbw_interface.md（按时间追加的原始记录）
- 数据库文档：backend/zbw_database.md（建表 SQL + 测试数据，可重建数据库）
- 项目复盘：docs/retrospective.md
- 在线预览（GitHub Pages）：https://zhangbowen65.github.io/zhangbowen0511/ （静态托管，接口不可用时页面自动回退本地 JSON 演示数据）
- 源码仓库：GitHub https://github.com/zhangbowen65/zhangbowen0511 ｜ Gitee https://gitee.com/zhang--bowen/music-511zbw
