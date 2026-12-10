# T3 验收清单 — 详情页 URL 传参 + 接口对接

> 前置：T2 已验收通过；`cd backend && npm start` 运行中。
> 范围：playlist.html / player.html 改为 URL 传参并按 id 调接口；全站歌单/歌曲入口链接带 id。

## 人工功能验收清单（逐项勾选）

### 一、歌单详情页（playlist.html?id=）
- [ ] 1. 访问 `http://localhost:8511/playlist.html?id=pl2026cn`：显示"华语经典顶流作品合集"标题、封面、播放量、标签、歌曲列表（3 首）、热门评论
- [ ] 2. 访问 `http://localhost:8511/playlist.html?id=plradar`：同一页面内容随 id 变化（标题/封面/歌曲均不同）
- [ ] 3. 地址栏无 id 或 id 不存在（如 `?id=xxx`）：页面不白屏，回退默认歌单并 toast 提示
- [ ] 4. 歌单内歌曲点击封面/标题跳转 `player.html?id=<歌曲id>`，播放页展示的是对应歌曲
- [ ] 5. 歌单页"播放全部"跳转 `player.html?id=<第一首id>`

### 二、播放页（player.html?id=）
- [ ] 6. 访问 `http://localhost:8511/player.html?id=1`：歌名"日不落"、歌手"蔡依林 · Love Life"、时长与歌词均来自接口
- [ ] 7. 访问 `http://localhost:8511/player.html?id=2`：切换为"来自天堂的魔鬼"，封面、歌词、时长同步变化
- [ ] 8. 无 id 或 id 不存在：回退默认歌曲（日不落），页面不白屏
- [ ] 9. 歌词面板可开合，歌词随进度高亮滚动；无歌词歌曲显示"暂无歌词"

### 三、入口链接带 id（全站）
- [ ] 10. 首页：三张竖版卡 → `playlist.html?id=`；推荐歌曲封面 → `player.html?id=`；签名照大图 → `playlist.html?id=plrap2026`
- [ ] 11. 榜单页：切 4 个榜单内容随之变化；歌曲封面 → `player.html?id=`；"全部播放"带第一首 id
- [ ] 12. 音乐页：甄选歌单卡片 → `playlist.html?id=`（真实歌单编码）；新歌新碟歌曲 → `player.html?id=`
- [ ] 13. 我的页：音乐 tab 下歌单行 → `playlist.html?id=`；播客/评论/笔记 tab 正常无报错
- [ ] 14. 搜索页：搜索结果的歌曲 → `player.html?id=`；相关歌单卡片 → `playlist.html?id=`

### 四、数据与兜底
- [ ] 15. Network 面板可见 `/api/playlist/list`、`/api/playlist/detail?id=`、`/api/song/detail?id=` 请求
- [ ] 16. 用静态服务器单独托管 frontend/（无 /api）时：playlist/player 页面回退本地 JSON 仍可展示，控制台无红色报错
- [ ] 17. 浏览器控制台无红色报错；接口返回数据有 console.log 输出

## 机器自查项

- [ ] backend/zbw_database.md 已追加本次 ALTER TABLE 与歌词 UPDATE 语句，可重建
- [ ] backend/zbw_interface.md 已追加 /api/playlist/list、/api/playlist/detail
- [ ] 新增/修改代码变量与函数以 zbw511 前缀；文件头注释完整
- [ ] 所有页面链接均无裸 `playlist.html` / `player.html`（详情页除外规则不适用，需带参数）
