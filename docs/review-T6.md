# review-T6.md — T6 本地存储效果 + AI 功能页 代码审查报告

> 姓名：张博文 | 学号：24001010511
> 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 验收清单：[acceptance-T6.md](acceptance-T6.md)

## 一、改动概览

T6 在外观不变的前提下补充两组本地存储能力，并新增可演示的 AI 乐评页：

| 模块 | 文件 | 改动 |
|---|---|---|
| 搜索历史 | `frontend/search.html`、`frontend/js/page.js`、`frontend/css/style.css` | 新增历史容器与渲染；搜索时写入 localStorage，去重置顶、最多 10 条；标签回填搜索、一键清空 |
| 红心收藏 | `frontend/js/page.js`、`frontend/player.html`、`frontend/css/style.css` | 歌单/播放页红心共用 `zbw511_favorites`，刷新自动恢复；播放页红心增加空心/实心双态图标 |
| AI 功能页 | `frontend/ai.html`（新建）、`frontend/js/page.js`、`frontend/css/style.css` | Hero + 输入 + 示例 + 加载态 + 乐评卡片 + 免责声明；预留后端代理调用注释 |
| 文档 | `docs/acceptance-T6.md`（新建）、`docs/review-T6.md`（新建）、`511zbw_prompt.md`（追加） | 验收先行 + 审查记录 |

> 未改动后端接口与数据库结构，因此未追加 `backend/zbw_interface.md` 与 `backend/zbw_database.md`。

## 二、本地存储设计

### 2.1 键名与数据结构

| 键名 | 类型 | 说明 | 生效范围 |
|---|---|---|---|
| `zbw511_search_history` | `string[]` | 搜索关键词，最新在前，去重，最多 10 条 | 全站同源共享 |
| `zbw511_favorites` | `object[]` | 收藏歌曲 `{id,name,artist,img,at}`，最多 100 条 | 全站同源共享 |
| `zbw511_token` | `string` | 登录 token（保持不变） | **sessionStorage**，关闭标签页失效 |

> 按 spec 约定：登录态仍用 sessionStorage，搜索历史/收藏才用 localStorage，二者互不影响。

### 2.2 关键实现

- `zbw511ReadLS / zbw511WriteLS`：统一 JSON 读写并 try/catch，隐私模式或数据被改坏时返回空数组，不抛错。
- `zbw511HistAdd(kw)`：去除首尾空格 → 过滤重复 → `unshift` → `slice(0,10)`。
- `zbw511FavHas(id)` / `zbw511FavToggle(song)`：按 `String(id)` 比较，兼容接口返回数字或字符串 id。
- 歌单列表 `songRowHTML`：渲染时读取收藏状态，已收藏显示实心红心且数字 `likeCount + 1`；`data-likes` 始终保存基数，切换时按基数重算，避免反复点击导致计数漂移。
- 播放页：`zbw511PaintLike(on)` 同步按钮 `is-on`、颜色与 SVG 路径（实心/空心）；加载时按歌曲 id 恢复，点击时写回 localStorage。

## 三、AI 乐评页

- 入口：http://localhost:8511/ai.html （独立页面，不影响其他页面导航与视觉）。
- 交互：示例标签回填 → 点击「生成乐评」或按 Enter → 加载态（约 1 秒）→ 乐评卡片。
- 卡片：歌名、AI 评分（8.0~9.5）、风格/情绪/主题标签、三段乐评、模拟生成声明。
- 生成算法：本地模板数组 + 歌名哈希（`h = h * 31 + charCode`）取下标，同一歌名结果稳定、可复现，不依赖网络。
- 密钥安全：前端源码不含任何 `sk-` / `api_key` / `apiKey`；`pageAI()` 顶部保留注释，说明真实调用应走 `POST /api/ai/review`，密钥放 `backend/.env` 由后端读取，前端只传歌名、只收结果。

## 四、自测记录（2026-12-10）

### 4.1 浏览器功能验证

| 用例 | 结果 |
|---|---|
| 搜索「晴天」→ 刷新 | localStorage 写入 `["晴天"]`，刷新后「搜索历史」及标签仍显示 ✅ |
| 点击「清空」 | 历史区域消失，toast「已清空搜索历史」，对应键被删除 ✅ |
| 歌单页点第一首红心 | 数字 0 → 1，提示「已添加到我喜欢」 ✅ |
| 刷新歌单页 | 红心仍为红色，数字保持 1 ✅ |
| 再次点击并刷新 | 数字回到 0，刷新后为空心 ✅ |
| AI 页点击示例「《晴天》周杰伦」 | 输入框回填「晴天」 ✅ |
| 点击「生成乐评」 | 出现评分 8.5、三枚标签与三段乐评文字 ✅ |
| AI 页 Console | 无红色报错 ✅ |

### 4.2 静态检查

| 项 | 结果 |
|---|---|
| `node --check frontend/js/page.js` | 语法通过 ✅ |
| 全站搜索 `sk-` / `api_key` / `apiKey` | 无结果 ✅ |
| `GET /ai.html` | HTTP 200 ✅ |
| 搜索历史容器 | search.html 中存在 `#zbw511_hist` ✅ |

## 五、视觉与回归

- 无历史、无收藏、未生成乐评时，页面保持原有观感（历史块 `hidden`、空状态仅出现在 AI 页）。
- 搜索结果展示时隐藏历史区，清空输入或刷新后恢复，避免结果页顶部拥挤。
- 首页、每日推荐、歌单、播放页原有布局未调整；仅播放页红心新增空心/实心双态。
- 搜索页曲库仍走 `/api/song/list`，失败自动回退本地 JSON。

## 六、已知说明

- AI 乐评为本地模板模拟，不产生真实模型请求；对接真实大模型时后端需新增 `/api/ai/review`。
- 红心收藏只记录歌曲维度；歌单「收藏」按钮仍为原有演示交互，不在 T6 范围内。
- 本地存储按浏览器/域名隔离，清除站点数据后历史与收藏会重置，属正常现象。

## 七、验收提醒

1. 确认 backend 已启动（`backend/` 下 `npm start`），访问 http://localhost:8511/ 。
2. 按 [acceptance-T6.md](acceptance-T6.md) 逐条勾选，重点验证「刷新后历史/收藏仍在」。
3. AI 页直接访问 http://localhost:8511/ai.html 。
4. 建议 F12 打开 Application → Local Storage，观察两个键值的变化。
