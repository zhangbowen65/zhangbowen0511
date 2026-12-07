# 云音乐 · 仿网易云音乐移动端网站 | 姓名：张博文 | 学号：24001010511 | 班级：计算机24005

## 项目简介

基于高级网页设计I 课程要求的移动端音乐网站：纯 HTML5 + CSS3 + 原生 JavaScript（ES6+）实现仿网易云音乐 App 界面，按参考截图 1:1 还原推荐页、音乐频道页、搜索频道页、个人主页、我的资料页五个核心页面。后端采用 Supabase BAAS（真实 PostgreSQL 数据库 + 自动 REST 接口 + Auth 鉴权），前端通过统一封装的 api.js 调用接口渲染；本地 JSON 仅作为 file:// 打开时的演示兜底。

## 基本信息

- 姓名：张博文
- 学号：24001010511
- 班级：计算机24005
- 课程：高级网页设计I（52001CC0DM）
- 项目主题：云音乐 · 仿网易云音乐移动端网站
- 后端路径：B（Supabase BAAS）

## 功能清单

| 功能 | 页面 | 接口 |
|------|------|------|
| 推荐首页（三竖卡/推荐列表/签名照活动） | index.html | 歌单列表接口 |
| 音乐频道（轮播/宫格/甄选歌单/新歌新碟） | music.html | 歌单列表接口 |
| 搜索（频道大图/联想过滤/热搜/历史记录） | search.html | 搜索接口 |
| 榜单栏目（热歌/原创/新歌/说唱 tab 切换） | chart.html | 榜单列表接口 |
| 歌单详情（URL 传参 ?id=） | playlist.html | 详情接口 |
| 正在播放（黑胶/歌词同步，URL 传参 ?id=） | player.html | 详情接口 |
| 我的（登录态展示/歌单/收藏） | mine.html | 用户信息接口 |
| 我的资料（头像上传/昵称编辑） | profile.html | 用户信息接口 |
| 登录 / 注册（Supabase Auth，密码加密存储） | login.html / register.html | Auth 接口 |
| AI 乐评（LLM 功能页） | ai.html | LLM 接口（预留） |
| 后台管理（3 实体 CRUD/搜索/分页/仪表盘） | admin.html | 管理接口 + 统计接口 |

## 技术栈

- 前端：原生 HTML / CSS / JavaScript，无第三方框架与 CDN；允许的本地库仅 ECharts（本地引入）
- 布局：Flex + Grid + 横向 scroll-snap，移动端视口 375~430px 适配
- 图标：内联 SVG + 本地 iconfont 字体文件
- 后端：Supabase BAAS（PostgreSQL + REST API + Auth），前端 js/api.js 统一封装响应格式 `{code, message, data}`
- 数据兜底：js/mock.js 内置数据快照，file:// 直接打开时自动回退

## 运行方式

```bash
# 启动本地静态服务（根目录执行）
python -m http.server 8511

# 浏览器访问
http://localhost:8511/
```

建议 F12 切换手机模拟视图（375~430px）获得最佳效果。
file:// 直接双击打开亦可运行（自动使用本地兜底数据）。

## 配置项（js/config.js）

- SUPABASE_URL / SUPABASE_ANON_KEY：Supabase 项目地址与 anon 公开密钥（配合 RLS 行级安全策略使用）
- LLM_API_KEY：大模型密钥不暴露在前端，AI 功能页仅界面演示或经后端转发

## 工程文档

- 项目规则：agents.md（命名约定/目录约定/代码风格，所有类名、id、JS 变量以 zbw511_ 开头）
- 需求规格：docs/spec.md（含差距分析与已确认决策）
- 任务清单：docs/tasks.md（T1~T8）
- 各任务验收清单：docs/acceptance-T*.md
- 代码审查报告：docs/review-T*.md
- 提示词记录：511zbw_prompt.md（只追加、不覆盖）
- 接口文档（规划）：docs/interface.md
- 数据库文档（规划）：docs/database.md（Supabase 建表 SQL + 测试数据）
- 项目复盘（规划）：docs/retrospective.md
- 发布链接：https://gitee.com/zhang--bowen/music-511zbw （公开仓库，可 clone）
