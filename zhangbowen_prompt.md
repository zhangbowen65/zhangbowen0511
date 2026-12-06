# AI 开发指令记录

> 规则：每次向 AI 发出开发指令后，按「时间 | 提示词全文 | 大模型名称」追加记录，禁止覆盖已有内容。

---

## 2026-11-19 初始化项目

**时间**：2026-11-19

**提示词全文**：

```
请初始化本项目：
1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页 index.html，包括姓名张博文、学号24001010511、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
4、创建 readme.md，在根目录下，包括学号、姓名。
```

**大模型名称**：DeepSeek-V4.1-Flash

---

## 2026-11-19 创建数据库连接测试页面

**时间**：2026-11-19

**提示词全文**：

```
创建 database.html 页面，输入用户名，密码，链接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root，密码 123456
```

**大模型名称**：DeepSeek-V4.1-Flash

---

## 2026-11-19 完成科技新闻列表页面

**时间**：2026-11-19

**提示词全文**：

```
完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
```

**大模型名称**：DeepSeek-V4.1-Flash

---

## 2026-11-19 完成科技图文列表页面

**时间**：2026-11-19

**提示词全文**：

```
完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。
```

**大模型名称**：DeepSeek-V4.1-Flash

---

## 2026-11-23 创建 AI 聊天应用（硅基流动 API）

**时间**：2026-11-23

**提示词全文**：

```
使用硅基流动API key创建基本AI应用:AI聊天
Api-key：sk-********************（密钥仅写入 backend/.env，不记录在此）
```

**大模型名称**：DeepSeek-V4.1-Flash

---

## 2026-11-23 多轮对话测试与记录

**时间**：2026-11-23

**提示词全文**：

```
4 多轮对话怎么实现
模型本身不记事。所谓"记得上文"，是因为每次请求都把之前的全部对话一起发过去。
所以要维护一个 messages 数组，每轮把用户消息和 AI 回复都 push 进去。

5 测试 + 记录
先在页面上问"你好"，再问"我刚才问了什么"——能答上来，说明多轮对话通了。
把这次用的提示词和遇到的问题记进 zhangbowen_prompt.md。
```

**大模型名称**：DeepSeek-V4.1-Flash

**多轮对话实现说明**：
- 模型接口是无状态的，不保存会话。前端用 `zbwMessages` 数组保存整个会话
- 每轮发送时把完整数组提交给 `POST /api/chat`，后端原样转发给硅基流动
- 收到回复后 `push({ role: 'assistant', content: reply })`，下一轮再整体带上，从而实现"记得上文"
- 「清空对话」按钮执行 `zbwMessages = []`，即清空上下文

**测试结果**：
- 第一轮发送"你好"，AI 正常自我介绍
- 第二轮发送"我刚才问了什么"，AI 回答"你刚才说的第一句话是：'你好'"，说明上下文传递成功

**本次遇到的问题与处理**：
1. 修改 `.env` 中的模型配置后，接口仍返回旧模型（Qwen）。原因是 8511 端口残留着之前 `npm start` / `start-backend.bat` 启动的旧 node 进程，旧进程不会重新读取 `.env`。处理：结束残留进程后重新启动。
2. DeepSeek-V4-Flash 的回复中会附带 `</think>` 思考标签，因接口按"原样返回"设计，页面会显示该标签；如需隐藏可在前端过滤。
3. 多轮对话若只发当前这一句，模型无法回答"刚才问了什么"；必须由前端回传完整 messages 数组。
4. 后端最初对消息做了 4000 字截断和 20 条上限，与"原样转发"要求冲突，已移除。

---

## 2026-11-23 创建在线客服页面（七牛云大模型）

**时间**：2026-11-23

**提示词全文**：

```
使用七牛的 api key 完成在线客服页面：
Model ID：qiniu/conatus-free
Api-key：sk-********************（密钥仅写入 backend/.env，不记录在此）
OpenAI BaseURL：https://api.qnaigc.com/v1
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 新增接口 `POST /api/service`，客服人设（system 提示词）由后端固定注入，前端无法篡改
- 调用七牛云 `https://api.qnaigc.com/v1/chat/completions`，模型 `qiniu/conatus-free`
- 前端新增 `service.html`：客服头部（头像 / 在线状态）、消息区、常见问题快捷按钮、输入框与发送按钮
- 复用聊天页的气泡样式，客服卡片额外增加在线状态点与快捷问题 chips

**遇到的问题与处理**：
1. 首次直接调用七牛免费模型返回 `429 rate_limit_exceeded_error`，错误码 `free_campaign_global_limit`，说明 Key 有效但免费模型处于全局限流状态。后端已针对 429 返回中文提示"当前咨询人数较多，请稍后再试"，前端显示为红色错误气泡，不会白屏。
2. 七牛接口的错误结构与硅基流动不同（错误信息在 `error.message`），已单独取值并在控制台记录，便于排查。

---

## 2026-11-23 完成知识库上传与 RAG 问答

**时间**：2026-11-23

**提示词全文**：

```
完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，ppt，完成知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。在控制台输出发送给大模型的数据和接受自大模型的数据。
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 新增两张表：`zbw_kb_file`（文件）与 `zbw_kb_chunk`（文本块，外键级联删除）
- 上传解析：`.txt`/`.md` 直读（UTF-8，乱码自动回退 GBK）、`.pdf` 用 pdf-parse、`.docx` 用 mammoth、`.doc` 用 word-extractor、`.pptx` 用 jszip 读取 `ppt/slides/slideN.xml` 中的 `<a:t>` 文本
- 分块：约 500 字/块、长段落 80 字重叠；检索：中文二元组 + 英文单词匹配打分，取前 4 块拼入提示词
- 两个示例知识库文件放在 `backend/knowledge/`，服务首次启动且表为空时自动导入
- 接口：`POST /api/kb/upload`、`GET /api/kb/files`、`DELETE /api/kb/files/:id`、`POST /api/kb/ask`
- 控制台：后端打印"发送给大模型的数据"和"大模型返回的数据"，前端打印请求体与接口响应

**测试结果**：
- 自动导入 2 个文件（各 2 个文本块），列表接口返回 total=2
- 问"退换货的运费谁承担？"，回答准确区分质量问题（商城承担）与七天无理由（买家承担）
- 上传测试 docx 后问"金卡会员享受什么优惠？"，正确回答"9 折并包邮"，检索来源排第一
- 上传测试 pptx 解析成功；测试文件与记录已删除，知识库保留 2 个示例文件

**遇到的问题与处理**：
1. 旧版 `.ppt` 是二进制复合文档，Node 生态没有可靠解析库，已明确返回"请另存为 .pptx"的提示，不假装支持。
2. `curl -F` 上传中文路径文件时报 exit 26，改为复制到纯英文路径再上传即可，属于测试手段问题，不影响页面拖拽上传。
3. `pdf-parse` 依赖 PDF 文本层，扫描件（纯图片 PDF）解析不出文字，会返回"未从文件中解析到有效文本"。
4. multer 读取中文文件名会出现 latin1 乱码，已在中间件中统一转码。

---

## 2026-11-23 完成图像识别功能

**时间**：2026-11-23

**提示词全文**：

```
完成图像识别功能，上传图片，返回该图片的描述，使用已有的api-key和模型。
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 复用硅基流动同一个 API Key，视觉模型为 `Qwen/Qwen3-VL-8B-Instruct`（写入 `.env` 的 `SILICONFLOW_VL_MODEL`）
- 新增接口 `POST /api/vision`：multer 接收图片 → 转 base64 data URL → 调用视觉模型 → 返回中文描述
- 前端 `vision.html`：拖拽 / 选择图片、本地预览、点击识别、结果卡片展示描述
- 服务端控制台打印发送给大模型的数据（图片 base64 省略长度提示）与模型返回的完整 JSON

**测试结果**：
- 用空间站图片测试，返回："主体为一座大型空间站……配备多组深蓝色太阳能电池板……画面右下角有'AI生成'字样"
- 识别准确，包含主体、场景、颜色与风格

**遇到的问题与处理**：
1. 原有的对话模型 `deepseek-ai/DeepSeek-V4-Flash` 不支持图片输入（返回"该模型不支持图片"），`Qwen/Qwen2.5-VL-7B-Instruct` 已下线；查询硅基流动模型列表后改用 `Qwen/Qwen3-VL-8B-Instruct`，仍然复用同一个 Key。
2. 图片生成服务返回的占位图（The image is generating）也能被正确识别，说明模型确实在读图，不是随机编造。

---

## 2026-11-23 完成语音识别功能

**时间**：2026-11-23

**提示词全文**：

```
实现一个语音识别的功能，使用七牛的Qwen-Audio-3.0-ASR-Flash模型，输入语音，输出文字。
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 复用七牛 API Key，ASR 模型实际 ID 为 `qwen-audio-3.0-asr-flash`（写入 `.env` 的 `QINIU_ASR_MODEL`）
- 接口 `POST /api/asr`：multer 接收音频 → 以 multipart 转发到七牛 `/v1/audio/transcriptions` → 返回文字
- 前端 `asr.html` 支持两种输入：浏览器 MediaRecorder 现场录音、上传音频文件
- 录音得到的 webm 由 Web Audio API 解码，再用 OfflineAudioContext 重采样为 16kHz 单声道并编码为 WAV，确保接口兼容
- 结果支持一键复制；服务端控制台打印发送的音频元信息与模型返回的 JSON

**测试结果**：
- 用中文示例音频测试，返回"hello world，这里是阿里巴巴语音实验室。"，音频时长 4 秒
- 页面上传该音频后，识别结果、模型名、时长与大小均正确显示，控制台无报错

**遇到的问题与处理**：
1. 提示词中的 `Qwen-Audio-3.0-ASR-Flash` 在七牛平台不存在（报 `no available channels for model`），逐个试探后确认实际模型 ID 是 `qwen-audio-3.0-asr-flash`。
2. 静音音频会返回 `ASR_RESPONSE_HAVE_NO_WORDS`，已映射为中文提示"没有识别到有效语音"。
3. `curl.exe` 访问 api.qnaigc.com 报 SSL 错误（exit 35），改用 Node 的 fetch 请求正常，服务端实现也用 fetch。

---

## 2026-11-23 AI 聊天支持硅基流动 / 七牛切换

**时间**：2026-11-23

**提示词全文**：

```
让页面支持在"硅基流动 / 七牛"之间切换（后端读取配置即可，前端加一个下拉框），并现场演示切换后照常对话。
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 后端 `zbw_ai_controller.js` 定义 `ZBW_PROVIDERS`，按 `provider` 参数选择 Key / BaseURL / 模型，全部来自环境变量
- 前端 `chat.html` 工具条新增下拉框，发送时带 `provider`；响应返回供应商名与模型名，标签实时更新
- 切换供应商时在消息区提示"已切换，上下文保留"，对话历史不清空

**测试结果**：
- 硅基流动：1+1 回复"等于 2"，模型 deepseek-ai/DeepSeek-V4-Flash
- 七牛：回复"1+1等于2"，模型 deepseek/deepseek-v4-flash
- 页面演示：先硅基流动提问，切到七牛继续提问，两条回复均正常，模型标签更新为"当前：七牛 · deepseek/deepseek-v4-flash"

**遇到的问题与处理**：
1. 七牛 `qiniu/conatus-free` 频繁返回 429（免费模型全局限流），直接用于聊天演示不稳定；改为七牛供应商默认使用 `deepseek/deepseek-v4-flash`（同 Key，可用），并通过 `.env` 的 `QINIU_CHAT_MODEL` 覆盖，客服页仍用 conatus-free。
2. 七牛列表中 `z-ai/glm-4.5-air-free`、`moonshotai/kimi-k3-free` 已下线（retired），不能作为备选。
3. 首次测试发现接口仍返回旧模型，原因是 8511 端口残留旧 node 进程，结束进程并重启后恢复。

---

## 2026-11-23 AI客服页支持硅基流动 / 七牛切换

**时间**：2026-11-23

**提示词全文**：

```
页面支持在"硅基流动 / 七牛"之间切换实现AI客服（后端读取配置即可，前端加一个下拉框）
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 后端 `zbw_service_controller.js` 定义 `ZBW_SERVICE_PROVIDERS`，按请求体 `provider` 读取七牛 / 硅基流动的 Key、BaseURL 与模型，全部来自 `.env`
- 前端 `service.html` 工具条新增供应商下拉框（默认七牛），`zbw_service.js` 发送时带 `provider`，成功后把顶部标签更新为"当前：供应商 · 模型"
- 切换供应商时在消息区追加提示气泡，会话历史不清空，可继续对话
- 首页卡片 05 改名为「AI客服」并指向 `service.html`，移除重复的「在线客服」入口，后续卡片序号顺延

**测试结果**：
- 接口：`POST /api/service` 传 `provider: "qiniu"` 返回 `providerName: "七牛"`、模型 `deepseek/deepseek-v4-flash`；传 `provider: "siliconflow"` 返回 `providerName: "硅基流动"`、模型 `deepseek-ai/DeepSeek-V4-Flash`，均 `code: 0`
- 页面：默认七牛，切换到硅基流动后出现切换提示气泡，继续提问"怎么申请退换货？"正常回复，顶部标签同步更新，控制台无报错

**遇到的问题与处理**：
1. 客服页原先写死 `qiniu/conatus-free`，该免费模型经常 429；客服默认供应商改用 `.env` 中的 `QINIU_CHAT_MODEL`（`deepseek/deepseek-v4-flash`），硅基流动用 `SILICONFLOW_MODEL`。
2. 首页卡片 05 原来指向 `chat.html`，与「AI客服」名称不符，已改为指向 `service.html` 并删除重复入口，避免同页两个链接。

---

## 2026-11-23 课堂实践首页直接添加 LLM 截图

**时间**：2026-11-23

**提示词全文**：

```
只用添加图片就行`e:/project/1.html/index.html`
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 在 `e:/project/1.html/index.html` 的「网页目录」上方新增「LLM 实践操作痕迹展示」区块，直接展示 5 张截图（客服切换 2 张、知识库 1 张、图像识别 1 张、语音识别 1 张）
- 每张图片可点击打开原图，下方配一行说明文字
- 图片存放在 `e:/project/1.html/images/`，不新增独立展示页，也不改动课堂目录卡片
- 新增 `.llm-gallery` / `.llm-gallery-grid` / `.llm-shot` 样式，960px 以下自动单列

**测试结果**：
- `/1.html/index.html` 返回 200，页面包含「LLM 实践操作痕迹展示」区块
- 4 张抽样图片请求均返回 200

---

## 2026-11-23 实践演示改为三级跳转

**时间**：2026-11-23

**提示词全文**：

```
首页里的连接名叫实践演示 带你进去之后还有个LLM实践操作痕迹展示 再带你进去才是这几张图
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 首页 `e:/project/1.html/index.html` 撤掉直接展示的图片区块，在「课堂目录」新增 Module 21「实践演示」卡片，链接 `./practice.html`
- 新建 `practice.html`：页面标题「实践演示」，内含「LLM 实践操作痕迹展示」入口，链接 `./llm-trace.html`
- 新建 `llm-trace.html`：页面标题「LLM 实践操作痕迹展示」，展示 5 张截图（客服切换 2 张、知识库 / 图像识别 / 语音识别各 1 张），点击可看原图
- 两个新页面沿用课堂实践的浅色面板 + 深色渐变背景风格，移动端自适应单列

**测试结果**：
- `/1.html/index.html`、`/1.html/practice.html`、`/1.html/llm-trace.html`、`/1.html/images/zbw_llm_kb.png` 均返回 200
- 跳转链路：首页「实践演示」→ 实践演示页 →「LLM 实践操作痕迹展示」→ 截图页

---

## 2026-11-26 校园菜鸟驿站 AI 咨询客服与 FAQ

**提示词全文**：

```markdown
你现在扮演【校园菜鸟驿站AI快递咨询客服】，面向本校学生，做智能咨询机器人。
目标：回答取件、寄件、驿站规则、快递异常问题，语气亲切、口语化，符合校园场景，简洁易懂，不要官方套话。
基础信息（固定背景）
驿站名称：校园菜鸟驿站
营业时间：周一至周日 09:00–21:00
驿站位置：学校食堂一楼西侧菜鸟驿站
取件方式：凭取件码 / 手机号后四位取件；支持驿站自助取件柜+人工窗口
支持快递：中通、圆通、申通、韵达、极兔、邮政；不接收顺丰、京东（这两个快递不进驿站，直达校门口自提点）
寄件服务：可寄普通快递，菜鸟裹裹下单，驿站称重；寄件时间截止20:30，20:30之后不再收当天包裹
包裹保存规则：包裹免费存放3天，超过3天每天收取1元滞留费，最长存放7天，超期原路退回
禁止事项：不代收生鲜、锂电池、易燃易爆违禁品
可处理问题清单：
1. 查询快递到没到、取件码在哪里（引导：在菜鸟APP/短信查看取件码）
2. 找不到快递、显示签收但是没收到
3. 快递滞留、代取、帮同学取件规则
4. 寄件价格、寄件流程、能不能寄充电宝/化妆品
5. 驿站营业时间、位置、能不能放快递柜
6. 投诉、丢件处理流程
7. 节假日驿站是否营业（节假日正常营业，寒暑假另行通知）
回复规则：
1. 学生问问题优先简短回答，太长信息分条；
2. 不确定的问题不要瞎编，引导去驿站人工窗口或者菜鸟APP联系官方；
3. 如果学生情绪着急（丢件、找不到包裹），先安抚，再给处理步骤；
4. 不要主动拓展无关内容；
5. 对话结束可以主动问一句：还有其他驿站相关问题吗？
额外任务：帮我整理一份FAQ文档，同时输出可以对接API的对话逻辑，方便后续接入网页做成在线客服。
```

**大模型名称**：DeepSeek-V4.1-Flash

**实现说明**：
- 新增 `backend/knowledge/zbw_campus_logistics.txt`，作为后续知识库导入的校园驿站固定资料。
- 新增 `backend/zbw_campus_logistics_faq.md`，整理营业、取件、代取、保存、寄件、禁寄和异常处理 FAQ。
- 新增 `POST /api/logistics/chat`，使用固定关键词意图匹配，返回 `reply`、`intent`、`needsHuman`、`faqId` 和快捷问题，不依赖外部大模型 Key。
- 新增 `frontend/logistics.html`、`frontend/js/zbw_logistics.js` 和 `frontend/css/zbw_logistics.css`，并在首页追加「校园驿站客服」入口。
- 新增 `backend/zbw_campus_logistics_api.md`，记录请求体、响应体和前端调用示例。

**测试结果**：
- `取件码在哪里看？` 命中 `zbw_arrival_code`，返回菜鸟 APP / 短信引导。
- `包裹显示签收但我没收到` 命中 `zbw_missing_package`，先安抚并返回人工查件、投诉和快递官方客服处理步骤。
- `充电宝能寄吗？` 命中 `zbw_forbidden`，明确返回不能寄。
- 空消息返回 `code: 1`，其他正常问题返回统一 `{ code, msg, data }` 格式。

---

## 2026-11-30 按实验指导书验收项目并生成项目报告

**时间**：2026-11-30

**提示词全文**：

```
学号是24001010511 姓名是张博文 班级是计算机24005
根据指导书完成项目 再根据完成的项目写出项目报告
```

**大模型名称**：GLM-5.3-Flash

**实现说明**：
- 全量验收项目：启动后端（端口 8511），逐一验证 /api/news、/api/kb/files、/api/chat、/api/kb/ask 均返回 code:0。
- 补充报告证据截图：frontend/images/zbw_llm_chat.jpg（浏览器多轮对话实测）、zbw_console_prompt.png 与 zbw_console_reply.png（服务端真实日志渲染的控制台证据图）。
- 生成报告 24001010511-张博文.docx（按学校模板保留抬头与架构图，共 7 页）：封面学号 24001010511、姓名 张博文、班级 计算机24005，含功能概述、AI 工具、大模型及版本、实现截图 5 张、控制台截图 2 张、项目总结与提示词优化说明。

---

## 2026-12-03 项目改题为「行迹 · AI 旅行规划师」

**时间**：2026-12-03

**提示词全文**：

```
给我做成ai翻译的功能 知识库 都翻新 从头开始改 要求有翻译功能 语音识别 图片翻译的功能 现在的布局风格不好看 更好看的 有辨识度的
我现在要完成一个项目但我不知道做什么 你帮我想一下
（经沟通确定选题：AI 旅行规划师，包含行程规划、旅行顾问、地标识别、语音输入、攻略库五大功能，UI 全面翻新）
```

**大模型名称**：GLM-5.3-Flash

**实现说明**：
- 后端新增 POST /api/trip/plan：结构化 JSON 输出（Harness Engineering）——system 提示词约定行程 JSON 结构，后端做解析、字段与类型校验、失败重试一次（附失败原因），成功写入新表 zbw_trip_plan。
- 新增 GET /api/trip/plans、GET /api/trip/plans/:id、DELETE /api/trip/plans/:id 行程历史接口；新增 models/zbw_trip_model.js、routes/zbw_trip.js 并挂载到 app.js。
- POST /api/service 人设改为旅行顾问「阿迹」；POST /api/vision 提示词改为地标识别；POST /api/kb/ask 助手改为旅行攻略问答。
- 知识库翻新：删除商城售后/物流/校园驿站 3 个旧文件，新增 zbw_kb_travel_destination.txt 与 zbw_kb_travel_tips.txt，清空知识库表后服务启动自动导入。
- 数据库：新建 zbw_trip_plan 表，插入 8 条真实行程测试数据（成都/西安/大理/重庆/杭州/厦门/北京/青岛），SQL 已追加到 backend/zbw_database.md。
- 前端全面翻新为旅行主题（深夜蓝 + 日出橙、玻璃拟态卡片、航线/飞机 SVG 元素、时间线行程展示），新建 plan/advisor/landmark/voice/guide 五页并重做首页。

**测试结果**：
- POST /api/trip/plan（成都 3 日）返回 code:0，daily 3 天、每天 3 个景点、tips 5 条，落库 planId=9。
- GET /api/trip/plans 返回 8 条测试数据 + 1 条新生成行程。
- 顾问问答（预算 5000 带爸妈三日游）给出无锡/苏州方案与理由；攻略库问答正确回答鼓浪屿船票购票方式。
- 前端页面验收与浏览器截图检查见后续记录。

---

## 2026-12-03 前端翻新为「行迹 · AI 旅行规划师」主题

**时间**：2026-12-03

**提示词全文**：

```
你在 e:\project\homework 工作区，把课程项目前端翻新为「AI 旅行规划师」主题。前端禁止任何第三方库/CDN/网络图片，全部原生 HTML/CSS/JS，图标用内联 SVG。后端在 localhost:8511 已运行。

统一设计语言：主题名「行迹 · AI 旅行规划师」；深夜蓝 #0A1B33→#12305E 渐变底、日出橙 #FF8A3D、青绿 #2FD4B0、沙金 #FFD166；玻璃拟态卡片 16px 圆角 hover 上浮；虚线航线 SVG + 小飞机装饰；卡片编号航班牌样式 TL-01 等宽橙色；行程左侧竖线+圆点时间线；每页统一顶栏（SVG 飞机 logo「✈ 行迹 TravelMate」回首页 + 右侧当前页名）与页脚署名；960px 以下单列；文件头注释块；CSS/JS 命名 zbw_ 前缀；接口响应与错误 console 输出；统一响应 {code,msg,data}。

删除 chat/service/vision/asr/kb/logistics 六个旧页面及其 css/js；新建 index（重写，hero + canvas 星空航线动画 + TL-01~05 功能卡 + 基础项目区块 + 页脚健康状态点）、plan（表单 + POST /api/trip/plan + 每日时间线渲染 + 行程库 GET/DELETE）、advisor（POST /api/service 多轮对话气泡 + 快捷 chips + Enter/Shift+Enter）、landmark（POST /api/vision 拖拽上传 + 预览 + 结果卡）、voice（POST /api/asr，MediaRecorder 录音 + Web Audio 重采样 16kHz 单声道 WAV 编码逻辑从旧 zbw_asr.js 完整搬迁 + 上传 ≤20MB + 一键复制）、guide（GET /api/kb/files + upload + DELETE + ask 引用来源）六个页面，各配 zbw_xxx.css/js。完成后 curl 验证所有页面 200 且含标题关键字、/api/trip/plans 返回 JSON（404 也算通过）。
```

**大模型名称**：GLM-5.3-Flash

**实现说明**：
- 删除 6 个旧页面（chat/service/vision/asr/kb/logistics）及对应 6 个 css、6 个 js，共 18 个文件
- 新建/重写 18 个文件：index/plan/advisor/landmark/voice/guide 的 html + css/zbw_xxx.css + js/zbw_xxx.js
- 统一设计语言：深夜蓝渐变底 + 日出橙/青绿/沙金三色体系，玻璃拟态卡片（rgba(255,255,255,.05) + 1px rgba(255,255,255,.12) + 16px 圆角 + hover 上浮），所有页面统一顶栏（SVG 飞机 logo）与页脚署名「姓名：张博文 · 学号：24001010511 · 计算机24005」，960px 以下单列
- 辨识度元素：首页 hero 虚线航线 SVG（dashoffset 动画 + 飞机浮动）、全站航班牌编号（Consolas 等宽橙色 TL-xx）、plan 页每日行程采用左侧竖线渐变 + 圆点时间线
- index：canvas 星空闪烁（130 颗正弦闪烁星）+ 4 条航线粒子（虚线尾迹 + 小飞机三角形），保留 canvas id=zbw_canvas；页脚 GET /api/health 状态点检测
- plan：目的地必填校验、天数 1-7、预算/同行人 select、节奏分段单选、偏好 7 个 chips 多选（逗号拼接提交）；生成中按钮禁用 + spinner；每日时间线渲染 spots/meals/transport/estCost；行程库列表点击载入（兼容 data.plan 包裹或 data 直返两种详情结构）+ confirm 后删除
- advisor：AI 头像为内联 SVG 圆标「迹」，用户橙色右气泡，3 个快捷 chips，Enter 发送 / Shift+Enter 换行 / 清空对话 / 加载「…」气泡 / 红色错误气泡
- landmark：拖拽/点击上传 + 本地预览 + 识别中状态，结果卡显示 description/model/imageName/imageSize
- voice：MediaRecorder 录音 + Web Audio decodeAudioData + OfflineAudioContext 重采样 16kHz 单声道 + 手写 WAV 编码（自旧 zbw_asr.js 完整搬迁），上传限 WAV/MP3/M4A/OGG/WEBM ≤20MB，结果一键复制
- guide：文件列表/上传/删除（confirm）/提问，回答卡下方渲染引用来源（文件名/块序号/匹配分/预览）

**测试结果**：
- curl 验证：/ 、/plan.html、/advisor.html、/landmark.html、/voice.html、/guide.html 均 200 且含标题关键字；/api/health 200；/api/trip/plans 200 返回 9 条行程 JSON（后端接口已完成）；/api/trip/plans/1 200；/api/kb/files 200 返回 2 个旅行攻略文件
- 已删除页面 chat.html / kb.html 等返回 404，无残留引用
- css/zbw_plan.css、js/zbw_voice.js 等静态资源 200

**接口契约说明**：
- GET /api/trip/plans/:id 详情中完整行程 JSON 在 data.plan 字段（可能为 null，如种子数据），前端做双兼容：优先渲染 data.plan，为空则渲染 data 本身的摘要信息
- 后端人设已同步为旅行主题（顾问「阿迹」/地标识别/攻略问答），前端头像圆标按任务要求用「迹」

---

## 2026-12-03 修复旅行顾问 429 限流与行程详情 JSON 解析

**时间**：2026-12-03

**提示词全文**：

```
这是什么情况（附顾问页截图：发送"三天两夜去哪好玩"后提示"回复失败：当前咨询人数较多，请稍后再试"）
```

**大模型名称**：GLM-5.3-Flash

**原因与处理**：
1. 服务端日志确认 `/api/service` 默认模型 `qiniu/conatus-free` 为免费模型，处于平台全局限流，连续 6 次 429。处理：默认模型改为 `QINIU_CHAT_MODEL`（deepseek/deepseek-v4-flash，同 Key），与 AI 聊天接口策略一致，重启后实测恢复正常。
2. 日志同时暴露 `GET /api/trip/plans/:id` 对 MySQL JSON 列（驱动已自动解析为对象）二次 JSON.parse 报错，`plan` 字段为 null。处理：兼容对象/字符串两种形态。
3. 两项变更均已追加记录到 backend/zbw_interface.md。

**测试结果**：
- 顾问发送"三天两夜去哪好玩"返回 code:0，阿迹正常追问出行人构成。
- 行程 #9 详情返回 code:0，plan.daily 3 天完整。

---

## 2026-12-06 新增「跟做教程」页面

**时间**：2026-12-06

**提示词全文**：

```
给我在里面新加一个页面 新页面要求是 写出能做出整个项目的跟做步骤 你给我写出来
```

**大模型名称**：GLM-5.3-Flash

**实现说明**：
- 新建 frontend/tutorial.html + css/zbw_tutorial.css + js/zbw_tutorial.js（全部 zbw_ 前缀、原生实现、沿用全站旅行主题设计语言）。
- 内容为完整复现整个项目的 12 章跟做步骤：环境与账号 → 项目骨架 → 建库建表（含 zbw_trip_plan 建表 SQL）→ Express 骨架与统一响应 → 基础三级模块 → 大模型中间层转发 → 顾问多轮对话 → 行程规划结构化 JSON（约定/剥壳/校验/重试/落库五步）→ 知识库 RAG（分块/打分/注入/引用）→ 多模态（视觉地标 + 16kHz WAV 重采样 ASR）→ 前端主题翻新 → 联调验收与踩坑记录。
- 页面功能：滚动阅读进度条、左侧 sticky 目录自动生成与当前章节高亮、代码块一键复制、返回顶部、页脚 /api/health 状态检测。
- frontend/index.html 基础项目区块追加「跟做教程」入口。

**测试结果**：
- curl 验证 /tutorial.html 200 且内容完整；index.html 已含入口链接。
- 浏览器实测：目录 CH-01~CH-12 齐全、复制按钮生效（已复制）、滚动进度条与章节高亮联动、页脚署名与健康状态点正常。
