# AGENTS.md — 全站规则文件（高级网页设计I 三级项目 · 云音乐）

> 本文件是整个项目的最高规则，所有页面、样式、脚本、接口、文档都必须遵守。
> 你可以直接修改本文件来调整规则，修改后从下一任务开始生效。
> 规则来源：老师下发通用模板（2026-12-07）+ 本项目已确认决策合并而成。
>
> - 姓名：张博文
> - 学号：24001010511（学号后三位 511 → 端口 8511）
> - 班级：计算机 24005
> - 课程：高级网页设计I（课程编号 52001CC0DM）
> - 选题：移动端音乐网站（仿网易云音乐 App）

---

## 一、项目结构与技术栈

- **前端**：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录
  - `fonts/` 存放 iconfont 图标文件（如果有）
- **后端**：`backend/` 目录，Node.js + Express，RESTful + MVC 风格
  - 所有接口以 `/api/` 为前缀
  - 端口固定为 `8511`（本人学号后三位为 511）
  - 使用 `express.static` 托管 `frontend/` 静态资源目录
  - 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业
  - 控制器（controllers）、模型（models）、中间件（middleware）分层存放
- **后端依赖安装**：预先将 npm 源切换为国内镜像
  ```
  npm config set registry https://registry.npmmirror.com
  ```
  依赖安装命令：`npm i 包名`
- **数据库**：MySQL（账号/密码见 `backend/.env`，不写入仓库与文档）
  - 数据库凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）
  - 凭据不得出现在代码或本文件中；`.env` 加入 `.gitignore`
  - 根据后端要求自行建立和修改数据库表，每张表建立后插入至少 8 条有真实业务意义的测试数据
- **禁止项**：Vue、React、jQuery、Bootstrap、任何 UI 组件库/CSS 框架、任何 CDN 在线资源；图片、图标、字体全部本地
- **允许**：ECharts、Swiper、animate.css、本地 iconfont 字体文件

## 二、命名与注释

1. **所有 CSS 类名、CSS id 名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `zbw511_` 开头**
   - 模板要求以 `zbw_` 开头；因 CSS/JS 标识符不能以数字开头，且需满足课程"以姓/名拼音开头"评分项，本项目统一采用 `zbw511_`（zbw = 姓名拼音缩写开头，511 = 学号尾号）
   - HTML 文件名、图片文件名不加前缀，但必须全英文小写；JSON 字段名不加前缀
2. 命名必须有意义，禁止 `a`、`box1`、`temp` 等无意义命名；文件、目录全部英文命名，禁止汉字
3. **每个文件头部包含注释块**（HTML/CSS/JS/SQL 均适用）：
   ```
   姓名：张博文 | 学号：24001010511
   时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
   ```

## 三、记录文件（一律追加写入，禁止覆盖已有内容）

- `511zbw_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称 | 产出与修改
- `backend/zbw_interface.md`：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- `backend/zbw_database.md`：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库
  - 注：老师模板中此文件名笔误为 `wy_database.md`，本项目统一用 `zbw_database.md`
- **统一 JSON 响应格式**：`{ "code": 0, "msg": "提示信息", "data": { ... } }`，`code = 0` 表示成功，非 0 表示失败

## 四、强制工作流程（6 阶段，禁止跳过/合并）

1. **需求研讨**：输出 `docs/spec.md`，等待用户确认后才能进入拆解
2. **任务拆解**：基于确认后的 spec.md 输出任务清单（docs/tasks.md），等待用户确认后才能编码
3. **验收清单先行**：每个任务开始前先写该任务的人工功能验收清单（docs/acceptance-T*.md），再实现代码
4. **单任务代码审查**：每个任务完成后执行前端专项代码审查并输出评审报告（docs/review-T*.md）；有问题必须先修复
5. **人工验收**：代码完成后提醒用户在浏览器按验收清单手动测试；测试通过才进入下一任务
6. **收尾**：全部任务完成后 Git 分阶段提交并输出 `docs/retrospective.md` 复盘文档

## 五、前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外
- 布局使用 Flex/Grid + viewport，移动端视口 375~430px；自定义图标（iconfont/SVG）不少于 3 处
- 数据驱动：列表/详情由接口 JSON 渲染；详情页必须 URL 传参（`detail.html?id=3`）+ URLSearchParams 解析

## 六、Git 规范

1. commit message 参照 Conventional Commits：`feat:` / `fix:` / `docs:` / `refactor:`
2. 每完成一个功能提交一次，累计 ≥ 3 次有意义的提交，禁止一次性 push
3. `.gitignore` 排除 node_modules、.env、临时文件
4. 发布：Gitee 公开仓库 https://gitee.com/zhang--bowen/music-511zbw

## 七、文档规范

- 文档统一放 `docs/`：spec.md、tasks.md、acceptance-T*.md、review-T*.md、interface.md（汇总版）、retrospective.md
- 后端过程文档放 `backend/`：zbw_interface.md、zbw_database.md（可重建数据库）
- 每份验收清单逐条可勾选，人工测试后由用户确认
