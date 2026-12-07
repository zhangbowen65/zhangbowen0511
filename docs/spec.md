# spec.md — 需求规格与差距分析（云音乐 · 高级网页设计I 三级项目）

> 状态：**待用户确认**。确认后才能进行任务拆解（tasks.md）与编码。
> 依据：《高级网页设计I 三级项目实验指导书》+ agents.md 项目规则

## 一、项目定位

移动端音乐网站（仿网易云音乐 App），参考原型为用户提供的 5 张网易云 App 截图
（推荐页 / 音乐频道页 / 搜索频道页 / 我的资料页 / 个人主页）。
技术栈：HTML5 + CSS3 + 原生 JS（ES6+）。
后端路径：**B（BAAS 平台 = Supabase）**——真实数据库 + 自动 REST 接口 + Auth 鉴权；
本地 JSON 仅作为 file:// 打开时的演示兜底。

## 二、现状盘点（已有资产）

| 资产 | 状态 |
|---|---|
| 9 个前台/后台页面 | 已有：index / music / chart / playlist / player / search / mine / profile / admin |
| css/style.css | 已有（约 700 处 `zhang_` 前缀命名） |
| js/common.js、page.js、mock.js | 已有（轮播、tab、播放条、搜索联想、黑胶歌词等 10 个效果） |
| data/*.json 8 个接口文件 | 已有 |
| images/ 39 张本地图片 | 已有，无任何 CDN 引用（已核查通过） |
| README.md | 已有 |
| agents.md / 511zbw_prompt.md | 本次已建立 |

## 三、差距分析（指导书评分项 → 现状 → 需要做什么）

| # | 指导书要求 | 现状 | 需补齐 |
|---|---|---|---|
| 1 | 命名以本人姓/名拼音开头（agents.md 规则定为 `511zbw_`） | 全部是 `zhang_` | **全项目重命名**：CSS 类名/id、JS 变量/函数、文件头注释同步更新 |
| 2 | 登录页 + 注册页（必选页面） | **缺失** | 新建 login.html、register.html + 正则校验 + 登录接口 + token 存 localStorage 保持登录态 |
| 3 | 高阶功能 ≥1 项（密码加密存储 或 图形验证码） | 无 | 登录注册做 SHA-256 密码加密存储（Web Crypto API，本地可行） |
| 4 | 详情页 URL 传参 `?id=` + URLSearchParams | **完全没用 URL 传参** | playlist.html、player.html 改为 `?id=` 传参加载 |
| 5 | 本地存储效果 | **无 localStorage** | token 登录态用 **sessionStorage**（用户已确认）；搜索历史 + 收藏写入 localStorage（必需的"本地存储"JS 效果） |
| 6 | 后台 ≥3 实体 CRUD + 搜索 + 分页 + 未登录 401 拦截 | admin.html 有表格/检索/删除 | 补：分页、新增/编辑弹窗、token 鉴权拦截（清 token 后跳登录页） |
| 7 | 仪表盘图表由统计接口真实数据驱动 | 有"数据看板"区 | 接入本地 ECharts（禁 CDN → 需下载 echarts.min.js 到 js/lib/），数据来自 data/stats.json 统计接口 |
| 8 | LLM 调用 ≥1 项 | 无 | 新增"AI 乐评/智能推荐"界面（允许仅界面设计，密钥不暴露），报告说明 |
| 9 | 前台页面 ≥8 页 | 9 页 ✓ | 不缺（登录注册补上后达 11 页） |
| 10 | 文件头注释含姓名/学号/**时间** | 有姓名学号、缺时间 | 统一补时间 |
| 11 | iconfont 字体文件 + fonts/ 目录 | 用的是内联 SVG；iconfont-demo.html 存在但无 fonts/ 目录 | 下载 iconfont 字体文件到 fonts/ 并在 ≥3 处使用（与 SVG 并存） |
| 12 | docs 文档：spec / tasks / interface / database | 缺 | 本次起补齐，随任务推进更新 |
| 13 | Git 管理、≥3 次分阶段提交、公开仓库 | music/ 在父仓库中未被跟踪 | 在 music/ 内建立独立仓库（或按用户意愿处理），分阶段 commit |
| 14 | 提示词记录 ≥10 条 | 已有 2 条 | 边做边追加 |

## 四、目标页面清单（完成后共 11 页前台 + 1 后台）

1. index.html 首页（推荐）— 已有，改造
2. music.html 音乐频道 — 已有，改造
3. search.html 搜索页 — 已有，改造（+历史记录本地存储）
4. chart.html 榜单页 — 已有，改造
5. playlist.html 歌单详情页 — 已有，**改 URL 传参**
6. player.html 播放页 — 已有，**改 URL 传参**
7. mine.html 我的 — 已有，改造
8. profile.html 我的资料 — 已有，改造
9. **login.html 登录页 — 新建**
10. **register.html 注册页 — 新建**
11. **ai.html AI 乐评（LLM 功能页）— 新建**
12. admin.html 后台管理 — 已有，**大改**（CRUD/分页/鉴权/ECharts）

## 五、数据库与接口清单（2026-12-07 改定：路径 A：Express + MySQL）

> 依据老师下发的通用 AGENTS.md 模板（用户 2026-12-07 指示"切换到路径 A"），原 Supabase 方案（路径 B）废弃。

### 架构

```
music/
├── frontend/    # 原有 10 个页面 + css/js/images/fonts/data 迁移至此
├── backend/     # Express（端口 8511）+ MVC + MySQL（root/12345678 走 .env）
│   ├── app.js  routes/  controllers/  models/  middleware/
│   ├── zbw_interface.md  zbw_database.md
└── docs/ agents.md README.md 511zbw_prompt.md
```

### 实体设计（≥3 个实体，MySQL 建表，表名 zbw511_ 前缀）

| 表 | 字段（要点） | 对应前台 |
|---|---|---|
| zbw511_songs 歌曲 | id、name、artist、cover、plays、mv、lyrics、category_id、created_at | 榜单/歌单/播放页 |
| zbw511_categories 分类/榜单 | id、name、type、description、cover、sort | 导航/歌单列表/详情 |
| zbw511_profiles 用户资料 | id、username、password(加密)、nickname、avatar、bio | 登录/个人中心/资料页 |

### 接口清单（≥5 个，统一 `{code, msg, data}`，RESTful，前缀 /api/）

| 接口 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 榜单/歌曲列表 | GET | /api/song/list?category=hot&page=1&size=10 | 分页，返回 total 与 list |
| 歌曲详情 | GET | /api/song/detail?id=3 | 按 id 返回完整数据（含歌词） |
| 搜索 | GET | /api/song/search?kw=xxx&page=1 | 关键词过滤并分页 |
| 注册 | POST | /api/user/register | 用户名唯一性校验，密码加密存储（高阶功能） |
| 登录 | POST | /api/user/login | 返回 token 与用户信息，登录态保持 |
| 后台增删改 | POST/PUT/DELETE | /api/admin/song 等 | 请求头携带 token，未登录返回 code 401 |
| 统计 | GET | /api/admin/stat/overview | 仪表盘图表数据（禁写死） |

### 安全说明
- 密码加密存储（sha256 加盐，高阶功能 ≥1 项）
- 未登录访问管理接口返回 `{code:401, msg:"未登录"}`，前端统一拦截跳转登录页
- LLM API Key 只存 backend/.env，不暴露在前端

## 六、已确认决策（2026-12-07 用户确认）

1. ✅ 同意差距分析与改造方案
2. ❌ 不同意 localStorage 模拟登录态 → 登录态保持由后端 token 实现（sessionStorage 保存）；搜索历史/收藏用 localStorage（JS 效果"本地存储"要求）
3. ✅ AI 功能页：界面设计 + 预留直连调用，密钥不暴露
4. ✅ Git：music/ 独立仓库，已推送 Gitee（发布链接见 README）
5. ~~后端路径 B（Supabase）~~ → **改判：切换到路径 A（Express + MySQL）**，依据老师通用模板，2026-12-07 用户确认
6. ✅ 命名前缀保持 zbw511_（模板 zbw_ 因标识符合法性调整为 zbw511_）
7. ✅ 提示词记录文件保持 511zbw_prompt.md（模板 zhangbowen_prompt.md 除外条款）

## 七、验收方式

每个任务附人工验收清单；最终按指导书 20 项评分标准逐项自查 + 浏览器（Chrome/Edge 手机模拟 375~430px）手动测试。

---

**请确认**：
1. 是否同意以上差距分析与改造方案？
2. 登录态方案用 localStorage + token 模拟（路径 C 可行做法）是否可接受？
3. AI 功能页（仅界面 + 可选直连调用）是否可接受？
4. Git 方案：在 music/ 内建独立仓库（与 site 父仓库分离），还是沿用父仓库？
