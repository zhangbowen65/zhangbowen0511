# agents.md — 项目规则文件（高级网页设计I 三级项目）

> 本文件是整个项目的最高规则，所有页面、样式、脚本、文档都必须遵守。
> 你可以直接修改本文件来调整规则，修改后从下一任务开始生效。
>
> - 姓名：张博文
> - 学号：24001010511
> - 班级：计算机 24005
> - 课程：高级网页设计I（课程编号 52001CC0DM）
> - 选题：移动端音乐网站（仿网易云音乐 App）

---

## 一、命名约定（最高优先级，强制）

1. **所有 CSS 类名、CSS id 名、JS 变量名、JS 函数名一律以 `zbw511_` 开头**
   - 示例：`zbw511_nav`、`zbw511-song-card`、`zbw511PlayList`、`zbw511_renderHome()`
   - 前缀含义：zbw = 姓名拼音缩写（张博文）开头，511 = 学号尾号
   - 注意：CSS/JS 标识符不允许以数字开头，因此不能使用 `511zbw_` 形式
   - HTML 文件名、图片文件名、data 文件名不需要加前缀，但必须全英文小写
   - JSON 字段名不加前缀（属于数据结构，不属于代码命名）
2. 命名必须有意义，禁止 `a`、`box1`、`temp` 等无意义命名
3. 文件、目录全部使用英文命名，禁止汉字文件名/目录名
4. 文件头注释必须包含：姓名、学号、编写时间（HTML/CSS/JS/JSON 均适用）

## 二、强制工作流程（6 阶段，禁止跳过/合并）

1. **需求研讨**：输出 `spec.md`（需求规格），等待用户确认后才能进入拆解
2. **任务拆解**：基于确认后的 spec.md 输出任务清单（tasks.md），等待用户确认后才能编码
3. **验收清单先行**：每个任务开始前先写该任务的人工功能验收清单，再实现代码
4. **单任务代码审查**：每个任务完成后执行前端专项代码审查并输出评审报告；有问题必须先修复
5. **人工验收**：代码完成后提醒用户保存到本地，在浏览器按验收清单手动测试；测试通过才进入下一任务
6. **收尾**：全部任务完成后指导用户进行 Git 分阶段提交（feat/fix/docs 前缀，≥3 次提交，禁止一次性 push），并输出 `retrospective.md` 项目复盘文档

## 三、技术栈与禁止项（指导书红线）

**允许**：HTML5、CSS3、原生 JavaScript（ES6+）、ECharts、Swiper、animate.css、本地 iconfont 字体文件
**禁止**：Vue、React、jQuery、Bootstrap、任何 UI 组件库/CSS 框架、任何 CDN 在线资源
**强制**：
- 图片、图标、字体全部本地存放，禁止任何 `http(s)://` 网络资源链接
- 禁止使用带文字的截图充当页面图片，页面文字一律用 HTML + CSS 实现
- 布局使用 Flex/Grid + viewport，禁止 float 布局，禁止表格布局
- 自定义图标（iconfont/SVG）不少于 3 处

## 四、目录约定

```
music/
├── index.html          # 首页（推荐）
├── music.html          # 音乐频道页
├── chart.html          # 榜单栏目页
├── playlist.html       # 歌单内容页（URL 传参 ?id=）
├── player.html         # 正在播放页（URL 传参 ?id=）
├── search.html         # 搜索页
├── mine.html           # 我的（个人中心）
├── profile.html        # 我的资料
├── admin.html          # 后台管理（含仪表盘）
├── login.html          # 登录页（规划）
├── register.html       # 注册页（规划）
├── agents.md           # 本规则文件
├── README.md           # 项目说明
├── css/style.css       # 全局唯一外部样式
├── js/                 # common.js 公共脚本 / page.js 页面交互 / mock.js 兜底 / api.js 接口封装 / config.js 后端配置
├── data/               # 本地 JSON 兜底数据（file:// 打开时使用；正式数据走 Supabase）
├── images/             # 图片资源（banners/cards/covers/channels/avatars/misc）
├── docs/               # 项目文档（spec.md、tasks.md、接口文档、数据库文档等）
└── 511zbw_prompt.md    # 提示词记录（只追加、不覆盖，≥10 条）
```

## 五、代码风格

1. 缩进：2 空格；UTF-8 编码
2. HTML：语义化标签（header/main/footer/section/nav），每页含页头、主体、页脚，head 中正确设置 viewport
3. CSS：样式集中在 css/style.css；移动端视口 375~430px 适配（不要求响应式 PC）
4. JS：ES6+（const/let、箭头函数、模板字符串、解构）；事件用 addEventListener；DOM 操作用 querySelector/classList/dataset
5. 数据驱动：列表/详情由 JSON + fetch 渲染；接口响应统一格式 `{"code":0,"message":"ok","data":{...}}`
6. 详情页必须通过 URL 传参（`detail.html?id=3`），用 URLSearchParams 解析后调接口

## 六、功能要求速查（对照指导书评分标准）

- 前台页面 ≥ 8 页：首页、列表页、详情页、登录页、注册页、个人中心必选
- 前端接口 ≥ 5 个：必须含列表、详情、搜索
- JS 效果 ≥ 6 个（轮播、tab、滚动监听、本地存储、表单校验、搜索过滤至少覆盖 3 种）
- 动画 ≥ 3 处（canvas、transition、animation 至少覆盖 2 种）
- 登录注册：正则校验 + 登录态保持（localStorage 存 token）+ 高阶功能至少 1 项（密码加密存储或图形验证码）
- 后台管理 ≥ 3 个实体，每实体增删改查 + 搜索 + 分页；未登录访问管理接口返回 401 并拦截
- 仪表盘图表由统计接口真实数据驱动，禁止写死
- LLM 调用 ≥ 1 项（允许只做界面设计），在报告中说明目的/方式/效果
- 登录成功/失败过程提示词记录：每次向 AI 提问都追加写入 `511zbw_prompt.md`（含时间、模型、提示词全文、产出与修改）

## 七、Git 规范

1. commit message 参照 Conventional Commits：`feat: xxx` / `fix: xxx` / `docs: xxx`
2. 每完成一个功能提交一次，累计 ≥ 3 次有意义的提交，禁止一次性 push
3. `.gitignore` 排除 node_modules、临时文件
4. 发布：GitHub/Gitee 公开仓库，链接写入 README 与报告

## 八、文档规范

- 文档统一放 docs/ 目录：`spec.md`（需求规格）、`tasks.md`（任务清单）、`interface.md`（接口文档）、`database.md`（数据结构说明）、`acceptance-*.md`（各任务验收清单）、`retrospective.md`（复盘）
- 每份验收清单逐条可勾选，人工测试后由用户确认
