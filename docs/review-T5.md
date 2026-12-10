# review-T5.md — T5 后台管理大改 代码审查报告

> 姓名：张博文 | 学号：24001010511
> 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 验收清单：[acceptance-T5.md](acceptance-T5.md)

## 一、改动概览

T5 将原「data/admin.json 纯前端演示」后台整体替换为 Express + MySQL 真实增删改查：

| 模块 | 改动 |
|---|---|
| 数据库 | 无表结构变更（沿用 zbw511_songs / zbw511_categories / zbw511_profiles / zbw511_tokens） |
| 后端模型 | 新增 `categoryModel.js`；`songModel.js`、`userModel.js`、`adminModel.js` 扩展 |
| 后端控制器/路由 | `adminController.js` 重写；`routes/admin.js` 增加 RESTful 路由 |
| 前端页面 | `admin.html` 重写（四视图 + 弹窗 + 分页）；`style.css` 追加后台扩展样式 |
| 前端逻辑 | `page.js` 的 `pageAdmin()` 整体重写为接口版；401 统一拦截 |
| 图表 | 新增本地 `frontend/js/lib/echarts.min.js`（1.0 MB，无 CDN） |

## 二、后端接口（全部需 `zbw511-token`）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/admin/song/list` | 歌曲列表（歌名/歌手/专辑搜索 + 分页） |
| POST | `/api/admin/song` | 新增歌曲 |
| PUT | `/api/admin/song/:id` | 编辑歌曲 |
| DELETE | `/api/admin/song/:id` | 删除歌曲 |
| GET | `/api/admin/category/list` | 分类列表（名称/编码搜索 + 分页） |
| GET | `/api/admin/category/options` | 歌曲表单分类下拉 |
| POST | `/api/admin/category` | 新增分类（编码唯一） |
| PUT | `/api/admin/category/:id` | 编辑分类 |
| DELETE | `/api/admin/category/:id` | 删除分类（有歌曲时 409 拦截） |
| GET | `/api/admin/user/list` | 用户列表（用户名/昵称/邮箱搜索 + 分页） |
| PUT | `/api/admin/user/:id` | 编辑昵称/邮箱/简介/管理员标记 |
| DELETE | `/api/admin/user/:id` | 删除用户（admin 与当前登录账号保护） |
| GET | `/api/admin/stat/overview` | 看板统计（卡片 + 两张图表数据） |

统一响应 `{code,msg,data}`：成功 code=0；参数错误 400；不存在 404；业务冲突 409；未登录 401。

### 关键校验

- 歌曲：歌名/歌手/分类必填，分类必须存在，播放量非负，时长 `mm:ss` 格式。
- 分类：编码 2~32 位字母/数字/下划线且唯一；类型限定 chart/playlist/daily/style。
- 用户：邮箱格式校验；`admin` 账号不可取消管理员、不可删除；不能删除当前登录账号。
- 删除用户前先清理 `zbw511_tokens`，避免外键报错。

## 三、前端实现

- 侧边栏四个视图：数据看板 / 歌曲管理 / 分类管理 / 用户管理（订单演示视图已移除）。
- 三个实体统一交互：搜索框（300ms 防抖）+ 新增按钮 + 表格 + 分页（8/12/20 条/页）+ 行内编辑/删除。
- 新增/编辑复用同一个弹窗，表单字段由 `page.js` 按实体动态生成；必填校验在前端先拦截。
- 所有写操作成功后自动刷新当前列表，并标记看板为「需刷新」；切回看板重新拉取统计。
- `code === 401` 统一处理：清除 token → 提示 → 600ms 后跳 `login.html?redirect=admin.html`。
- ECharts：柱状图展示 `categoryDist`，折线图展示 `last7days`（前端补零为最近 7 个自然日）。

## 四、自测记录

### 4.1 接口自测（PowerShell，2026-12-10）

| 用例 | 结果 |
|---|---|
| 未带 token 访问 `/api/admin/song/list` | `{code:401,msg:"未登录"}` ✅ |
| admin/admin511 登录 | code=0，返回 token ✅ |
| 三个列表接口 | songs total=97、categories total=10、users total=9 ✅ |
| 分类下拉 | 10 条 ✅ |
| 新增分类 / 重复编码 | 成功 id=11；重复返回 409「分类编码已存在」✅ |
| 编辑分类 | code=0 ✅ |
| 新增歌曲 / 搜索 / 编辑 | 成功 id=98；搜索 total=1；编辑成功 ✅ |
| 删除有歌曲的分类 | 409「该分类下仍有 1 首歌曲，不能删除」✅ |
| 删除歌曲 / 删除空分类 | 均成功 ✅ |
| 注册→搜索→编辑→删除测试用户 | 全部 code=0 ✅ |
| 编辑用户邮箱填 `abc` | 400「邮箱格式不正确」✅ |
| 删除 admin 账号 | 409「管理员账号不可删除」✅ |
| 统计接口 | code=0，last7days 为 `YYYY-MM-DD` 字符串，dist=10 ✅ |

> 自测产生的测试分类/歌曲/用户已全部删除，数据库恢复为 97 首歌 / 10 分类 / 9 用户。

### 4.2 浏览器验证

| 项 | 结果 |
|---|---|
| 登录后进入后台 | 正常，右上角显示「管理员：站内管理员」✅ |
| 统计卡片 | 4 张（歌曲 97 / 分类 10 / 用户 9 / 总播放量 4.84 亿）✅ |
| ECharts 图表 | 柱状图 + 折线图均渲染（2 个 canvas，948×420）✅ |
| 歌曲列表 | 每页 8 条，共 97 条 / 13 页 ✅ |
| 歌曲搜索 | 输入「邓紫棋」过滤为 4 条 ✅ |
| 分页 | 第 1 页 → 第 2 页数据正确切换 ✅ |

### 4.3 修复记录

- 统计 SQL 在 `only_full_group_by` 模式下报错 → 改为 `GROUP BY DATE_FORMAT(DATE(zbw511_created_at), '%Y-%m-%d')`。
- `last7days.day` 原为 Date 类型，JSON 序列化后存在时区偏移 → SQL 直接返回 `YYYY-MM-DD` 字符串。
- 统计范围由 8 天修正为最近 7 个自然日（`INTERVAL 6 DAY`）。

## 五、验收提醒

1. 确认 backend 已启动：在 `backend/` 执行 `npm start`，访问 http://localhost:8511/admin.html 。
2. 使用 `admin` / `admin511` 登录（登录页点「其他登录方式」切换账号密码）。
3. 按 [acceptance-T5.md](acceptance-T5.md) 逐条勾选，重点验证三实体增删改查后 MySQL 数据的真实变化。
4. 删除分类前请注意：有歌曲的分类会被拦截，这是预期行为。

## 六、说明

- 未改动首页/每日推荐/播放页/登录页视觉。
- 后台入口仍沿用 T4 的「有 token 即放行」策略；管理接口均要求有效 token，未额外做 isAdmin 角色校验（与验收清单一致）。
- ECharts 为本地文件，断网亦可正常显示图表。
