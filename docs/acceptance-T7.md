# acceptance-T7.md — T7 iconfont 本地字体 + 项目文档补齐 人工验收清单

> 姓名：张博文 | 学号：24001010511
> 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 验收地址：http://localhost:8511/ （先在 backend 目录执行 `npm start`）
> 说明：iconfont 字体文件全部保存在 `frontend/fonts/` 本地目录，**不引用任何 CDN**；字体图标与原有内联 SVG 图标并存，不替换既有页面图标。

## 一、字体文件与加载

| # | 验收项 | 操作步骤 | 预期结果 | 通过 |
|---|---|---|---|---|
| 1.1 | 字体文件存在 | 查看 `frontend/fonts/` 目录 | 存在 `iconfont.ttf`、`iconfont.woff`、`iconfont.woff2`、`iconfont.css`、`iconfont-map.json` 五个文件 | ✅ |
| 1.2 | CSS 内 @font-face | 查看 `frontend/fonts/iconfont.css` | 含 `@font-face`，字体族名为 `zbw511-iconfont`，src 指向本地 ttf/woff2/woff | ✅ |
| 1.3 | 字体请求生效 | F12 → Network 过滤 `font`，打开首页 | `iconfont.woff2`（或 woff）状态码 200，Size 非 0，无 404 | ✅ |
| 1.4 | 无外部字体引用 | 全站搜索 `fonts.googleapis.com` / `at.alicdn.com` / `cdn` | 页面与 CSS 中不存在任何在线字体/CDN 引用 | ✅ |
| 1.5 | 图标类名规范 | 查看 iconfont.css | 图标类统一为 `zbw511-ifont-*` 前缀，`content` 使用 `\e001`~`\e025` 私有区编码 | ✅ |

## 二、页面实际使用（≥3 处，与 SVG 并存）

| # | 验收项 | 操作步骤 | 预期结果 | 通过 |
|---|---|---|---|---|
| 2.1 | 首页标题图标 | 打开 http://localhost:8511/index.html | 「根据你喜爱的歌曲推荐」标题前显示红色心形字体图标，「赢说唱巅峰」前显示奖牌图标；页面其他图标（底部导航等）仍为 SVG | ✅ |
| 2.2 | 我的页入口图标 | 打开 http://localhost:8511/mine.html 并滚动到页底 | 登录/资料/榜单/歌单/播放/后台等入口按钮均带字体图标，文字与图标对齐正常 | ✅ |
| 2.3 | 播放页图标 | 打开 http://localhost:8511/player.html?id=1 | 「极高音质 · 智能音效」前显示耳机字体图标；播放/暂停等按钮仍为原 SVG 图标 | ✅ |
| 2.4 | 搜索页历史图标 | 先在搜索页搜一个词（如「晴天」），再清空输入框回到历史区 | 「搜索历史」文字前显示时钟字体图标，与「清空」按钮同行不换行 | ✅ |
| 2.5 | 图标集合展示页 | 打开 http://localhost:8511/iconfont-demo.html | 页面同时展示「字体图标区」（36 个字体图标）与「内联 SVG 对照区」，两种方式图标一致可辨 | ✅ |
| 2.6 | 颜色/尺寸可控 | 在 iconfont-demo.html 观察不同字号与颜色区块 | 字体图标可随 `font-size` 与 `color` 变化，无拉伸变形 | ✅ |

## 三、文档补齐

| # | 验收项 | 操作步骤 | 预期结果 | 通过 |
|---|---|---|---|---|
| 3.1 | 接口文档完整 | 打开 `docs/interface.md` | 覆盖全部 `/api` 接口（song/chart/playlist/user/admin），每个接口均含方法、路径、请求参数、请求示例、成功响应、错误响应 | ✅ |
| 3.2 | 接口文档与代码一致 | 抽查 `/api/song/list`、`/api/admin/stat/overview` | 参数名（category/page/size、kw）与响应字段（list/total/page/size、songTotal…）与 routes/controllers 一致 | ✅ |
| 3.3 | 数据库可重建 | 打开 `backend/zbw_database.md` | 含建库、建表（zbw511_categories/songs/profiles/tokens）、测试数据与增量变更 SQL，按执行顺序可完整重建 | ✅ |
| 3.4 | 一键重建脚本存在 | 查看 `backend/sql/zbw511_init.sql` 与 `backend/tools/initdb.js` | 两文件均存在，initdb.js 可读取并执行初始化 SQL | ✅ |
| 3.5 | README 更新 | 打开根目录 `README.md` | 含新增页面（daily/ai/login/register）、iconfont 本地字体说明、运行步骤、发布链接 | ✅ |

## 四、回归与通用

| # | 验收项 | 操作步骤 | 预期结果 | 通过 |
|---|---|---|---|---|
| 4.1 | 控制台无报错 | 依次打开 index / search / mine / player / iconfont-demo 页 | Console 无红色报错（字体加载失败、404 等均不可出现） | ✅ |
| 4.2 | 375px 无横向溢出 | F12 切 375px 宽查看上述页面 | 无横向滚动条，图标与文字不重叠 | ✅ |
| 4.3 | T6 功能未回退 | 搜索历史、红心收藏、AI 乐评页再次操作 | 与 T6 验收结果一致，未被 T7 改动影响 | ✅ |
| 4.4 | 后端接口正常 | 登录后台后刷新仪表盘 | 图表与列表数据正常加载，无接口 500 | ✅ |

## 五、机器自查（可选，PowerShell）

```powershell
# 1) 字体文件可访问（应分别返回 200）
curl.exe -s -o NUL -w "%{http_code}`n" http://localhost:8511/fonts/iconfont.ttf
curl.exe -s -o NUL -w "%{http_code}`n" http://localhost:8511/fonts/iconfont.woff
curl.exe -s -o NUL -w "%{http_code}`n" http://localhost:8511/fonts/iconfont.css

# 2) 全站无 CDN 字体引用（应无输出）
Select-String -Path frontend\*.html,frontend\css\*.css,frontend\fonts\*.css -Pattern "at.alicdn.com|fonts.googleapis.com|fonts.gstatic.com"

# 3) 字体图标使用页面数（应 ≥3 个文件命中）
Select-String -Path frontend\*.html,frontend\js\page.js -Pattern "zbw511-ifont" -List | Select-Object Path
```

| # | 验收项 | 预期结果 | 通过 |
|---|---|---|---|
| 5.1 | 字体文件 HTTP 200 | 三个文件均 200 | ✅ |
| 5.2 | 无 CDN 引用 | 搜索无结果 | ✅ |
| 5.3 | 使用页面 ≥3 | 命中文件数 ≥3 | ✅ |

---

## 验收结论

- 验收人：张博文
- 验收时间：2026-12-10
- 验收方式：编码完成后由 AI 按清单逐项执行机器自查与浏览器自动化验证（字体 HTTP 200、document.fonts=loaded、图标计算样式、375px 同源 iframe 无溢出、控制台无报错、文档/SQL/README 关键字核对）
- 结果：☑ 全部通过，可进入 T8　　☐ 有问题需修复（请注明条目编号：__________）
