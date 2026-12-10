# review-T3.md — T3 代码审查报告（详情页 URL 传参 + 接口对接）

> 姓名：张博文 | 学号：24001010511 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 审查范围：backend（playlist 模型/控制器/路由、categories 字段迁移、歌词数据）、frontend（page.js 首页/音乐/榜单/歌单/播放/搜索/我的、player.html、mine.html、mine.json）
> 结论：**通过（发现的 3 处缺陷已修复并复测）**

## 一、审查项与结果

| # | 审查项 | 结果 | 说明 |
|---|---|---|---|
| 1 | 详情页 URL 传参 + URLSearchParams 解析 | 通过 | playlist.html / player.html 均用 `new URLSearchParams(location.search).get('id')` |
| 2 | 详情数据来自接口 | 通过 | `/api/playlist/detail?id=`、`/api/song/detail?id=`，Network 可见 |
| 3 | 无 id / 非法 id 兜底 | 通过 | 回退本地 JSON 默认歌单/歌曲，toast 提示，不白屏（实测 id=9999） |
| 4 | 全站入口链接带 id | 通过 | 首页竖卡/推荐/签名照、榜单、音乐页歌单与新歌、我的页歌单行、搜索页结果与相关歌单 |
| 5 | 统一响应格式 | 通过 | 新增 2 接口均为 `{code,msg,data}`，400/404 分支齐全 |
| 6 | SQL 注入防护 | 通过 | 全部参数化查询 |
| 7 | 命名规范 / 文件头注释 | 通过 | 新增文件均含姓名/学号/时间/大模型；变量与函数 zbw511 前缀 |
| 8 | 歌词数据 | 通过 | 8 首歌曲歌词入库；无歌词歌曲展示演示歌词并在控制台说明 |
| 9 | 时长兼容 | 通过 | 前端 "mm:ss" → 秒转换，进度条/总时长正确 |
| 10 | 兜底模式可用 | 通过 | 静态托管（无 /api）时 playlist/player 均回退本地数据，控制台 0 error |
| 11 | 数据库文档可重建 | 通过 | init SQL 已含新字段、分类展示数据、8 条歌词 UPDATE；zbw_database.md 追加迁移记录 |

## 二、发现并已修复的缺陷

| # | 缺陷 | 现象 | 修复 |
|---|---|---|---|
| 1 | 首页推荐歌曲丢失 id | 首页推荐 3 首封面链接为 `playlist.html`（无 id） | pageHome 映射接口数据时补 `id` 字段 |
| 2 | 音乐页甄选歌单使用本地数据无 id | 4 张歌单卡链接无 id | 改为 `/api/playlist/list` 优先，本地数据作为兜底 |
| 3 | 搜索页曲库映射丢弃 id | 搜索结果的歌曲链接不带 id | 映射时保留 `id`，歌曲行统一走 `player.html?id=` |

## 三、实测证据（浏览器）

- `playlist.html?id=pl2026cn`：标题"华语经典顶流作品合集"、3 首歌曲；`?id=plradar` 内容随之切换为"私人雷达歌单"
- `player.html?id=2`：歌名"来自天堂的魔鬼"、歌词 10 行正常滚动；`?id=9999` 回退"日不落"，无红色报错
- 首页推荐封面链接：`player.html?id=1/2/3`；榜单 10 首封面 `player.html?id=1..10`、"全部播放"`player.html?id=1`
- 音乐页甄选歌单：`playlist.html?id=pl2026cn/plradar/pljazz/plrap2026`；新歌新碟：`player.html?id=19/20/21`
- 我的页歌单行：`playlist.html?id=hot/pl2026cn/plradar/plrap2026/pljazz`
- 静态 8512（无 /api）：playlist 页回退 12 首本地歌单；player 页回退默认歌曲与歌词；均无 error 级日志

## 四、尚未覆盖（留待后续任务）

- 歌单热门评论仍取本地演示数据（评论表不在本期范围）
- T4 登录注册、T5 后台 CRUD 分页与 ECharts 尚未接入
- 首页"新歌新碟"区块的"更多 >"指向 search.html，属栏目入口非歌曲/歌单入口，未加 id

## 五、结论

T3 目标（详情页 URL 传参 + 接口数据驱动 + 全站入口带 id + 兜底）全部达成，请按 docs/acceptance-T3.md 在浏览器人工验收。
