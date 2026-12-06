# 接口记录

> 规则：每次创建或修改接口后追加记录，禁止覆盖已有内容。
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 表示成功。

---

## GET /api/health

- **接口路径**：`/api/health`
- **HTTP 方法**：`GET`
- **请求参数**：无
  ```json
  {}
  ```
- **响应格式**：
  ```json
  {
    "code": 0,
    "msg": "服务正常",
    "data": {
      "service": "zbw_homework_backend",
      "time": "2026-11-19T08:00:00.000Z"
    }
  }
  ```
- **修改时间**：2026-11-19

---

## POST /api/database/test

- **接口路径**：`/api/database/test`
- **HTTP 方法**：`POST`
- **请求参数**（JSON 请求体）：
  ```json
  {
    "user": "root",
    "password": "123456"
  }
  ```
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "连接成功",
    "data": {
      "version": "8.0.36",
      "host": "localhost",
      "user": "root"
    }
  }
  ```
- **响应格式**（失败：用户名或密码错误 / MySQL 未启动 / 连接超时）：
  ```json
  {
    "code": 1,
    "msg": "用户名或密码错误",
    "data": null
  }
  ```
- **修改时间**：2026-11-19

---

## GET /api/news

- **接口路径**：`/api/news`
- **HTTP 方法**：`GET`
- **请求参数**：无
  ```json
  {}
  ```
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "获取成功",
    "data": {
      "total": 10,
      "list": [
        {
          "id": 10,
          "title": "低空经济加速落地：多地开通无人机物流航线",
          "summary": "多地开通无人机配送航线，低空经济在物流、巡检、文旅等场景加速落地。",
          "author": "张博文",
          "category": "低空经济",
          "sourceUrl": "https://www.gov.cn/",
          "publishTime": "2025-04-08 10:30",
          "views": 4123
        }
      ]
    }
  }
  ```
- **响应格式**（失败）：
  ```json
  {
    "code": 1,
    "msg": "查询新闻列表失败：ECONNREFUSED",
    "data": null
  }
  ```
- **修改时间**：2026-11-19

---

## GET /api/gallery

- **接口路径**：`/api/gallery`
- **HTTP 方法**：`GET`
- **请求参数**：无
  ```json
  {}
  ```
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "获取成功",
    "data": {
      "total": 8,
      "list": [
        {
          "id": 1,
          "title": "中国空间站：中国人的太空家园",
          "description": "天和核心舱、问天与梦天实验舱组成 T 字构型，长期在轨开展空间科学与应用实验。",
          "imageUrl": "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=...&image_size=landscape_4_3",
          "category": "航天",
          "author": "张博文",
          "publishTime": "2026-11-19 10:00"
        }
      ]
    }
  }
  ```
- **响应格式**（失败）：
  ```json
  {
    "code": 1,
    "msg": "查询图文列表失败：ECONNREFUSED",
    "data": null
  }
  ```
- **修改时间**：2026-11-19

---

## POST /api/chat

- **接口路径**：`/api/chat`
- **HTTP 方法**：`POST`
- **请求参数**（JSON 请求体，messages 为完整对话历史）：
  ```json
  {
    "messages": [
      { "role": "user", "content": "你好" },
      { "role": "assistant", "content": "你好，有什么可以帮你？" },
      { "role": "user", "content": "介绍一下你自己" }
    ]
  }
  ```
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "回复成功",
    "data": {
      "reply": "你好，我是 AI 助手……",
      "model": "deepseek-ai/DeepSeek-V4-Flash"
    }
  }
  ```
- **响应格式**（失败：消息为空 / 密钥无效 / 请求过频 / 超时）：
  ```json
  {
    "code": 1,
    "msg": "消息内容不能为空",
    "data": null
  }
  ```
- **说明**：服务端通过环境变量 `SILICONFLOW_API_KEY` 调用硅基流动对话接口，密钥不写入代码
- **修改时间**：2026-11-23

---

## POST /api/logistics/chat

- **接口路径**：`/api/logistics/chat`
- **HTTP 方法**：`POST`
- **请求参数**：支持单条 `message`，也支持多轮 `messages`；单条示例：
  ```json
  {
    "message": "包裹显示签收但我没收到"
  }
  ```
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "回复成功",
    "data": {
      "reply": "先别着急，建议按这个顺序处理：1. 在菜鸟 APP 和物流详情里确认签收位置；2. 带手机号后四位到人工窗口查件；3. 仍找不到就现场登记投诉，并联系对应快递官方客服。还有其他驿站相关问题吗？",
      "intent": "zbw_missing_package",
      "matched": true,
      "needsHuman": true,
      "faqId": "zbw_missing_package",
      "quickReplies": ["取件码在哪里看？", "包裹能存几天？", "怎么寄件？"]
    }
  }
  ```
- **响应格式**（失败）：
  ```json
  {
    "code": 1,
    "msg": "咨询内容不能为空",
    "data": null
  }
  ```
- **说明**：接口按校园菜鸟驿站固定 FAQ 规则匹配意图，不依赖外部大模型 API Key；无法确认的问题会引导人工窗口或菜鸟 APP 官方客服。前端接入页面为 `frontend/logistics.html`。
- **修改时间**：2026-11-26

---

## POST /api/service

- **接口路径**：`/api/service`
- **HTTP 方法**：`POST`
- **请求参数**（JSON 请求体，messages 为完整对话历史，provider 可选）：
  ```json
  {
    "provider": "qiniu",
    "messages": [
      { "role": "user", "content": "怎么申请退换货？" }
    ]
  }
  ```
- **provider 可选值**：`qiniu`（默认，七牛）/ `siliconflow`（硅基流动）
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "回复成功",
    "data": {
      "reply": "您好，退换货可以在……",
      "provider": "qiniu",
      "providerName": "七牛",
      "model": "deepseek/deepseek-v4-flash"
    }
  }
  ```
- **响应格式**（失败：供应商不支持 / 消息为空 / Key 无效 / 限流 / 超时）：
  ```json
  {
    "code": 1,
    "msg": "当前咨询人数较多，请稍后再试",
    "data": null
  }
  ```
- **说明**：客服人设（system 提示词）在后端固定注入，前端只能传 user / assistant 消息；服务端按 provider 从环境变量读取对应配置（七牛 `QINIU_API_KEY` / `QINIU_BASE_URL` / `QINIU_CHAT_MODEL`，硅基流动 `SILICONFLOW_API_KEY` / `SILICONFLOW_BASE_URL` / `SILICONFLOW_MODEL`），前端只需传供应商标识
- **修改时间**：2026-11-23（新增 provider 参数与 providerName 字段，支持双供应商切换）

---

## POST /api/chat

- **接口路径**：`/api/chat`
- **HTTP 方法**：`POST`
- **请求参数**（messages 为完整对话历史，provider 可选）：
  ```json
  {
    "provider": "siliconflow",
    "messages": [
      { "role": "user", "content": "你好" }
    ]
  }
  ```
- **provider 可选值**：`siliconflow`（默认，硅基流动）/ `qiniu`（七牛）
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "回复成功",
    "data": {
      "reply": "你好！有什么可以帮你？",
      "provider": "qiniu",
      "providerName": "七牛",
      "model": "deepseek/deepseek-v4-flash"
    }
  }
  ```
- **响应格式**（失败：供应商不支持 / Key 缺失 / 限流 / 超时）：
  ```json
  {
    "code": 1,
    "msg": "七牛当前请求过多，请稍后再试",
    "data": null
  }
  ```
- **说明**：服务端按 provider 从环境变量读取对应的 Key、BaseURL 与模型（硅基流动 `SILICONFLOW_*`，七牛 `QINIU_API_KEY` / `QINIU_BASE_URL` / `QINIU_CHAT_MODEL`），前端只需传供应商标识；切换供应商后对话上下文仍然保留
- **修改时间**：2026-11-23

---

## POST /api/kb/upload

- **接口路径**：`/api/kb/upload`
- **HTTP 方法**：`POST`（`multipart/form-data`，字段名 `file`）
- **请求参数**：文件，支持 `.txt` `.md` `.pdf` `.doc` `.docx` `.pptx`，单文件 ≤ 10MB
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "上传并解析成功",
    "data": {
      "id": 3,
      "name": "会员制度.docx",
      "ext": ".docx",
      "size": 1801,
      "chunkCount": 1,
      "charCount": 113
    }
  }
  ```
- **响应格式**（失败：格式不支持 / 旧版 .ppt / 未解析到文本）：
  ```json
  {
    "code": 1,
    "msg": "解析失败：暂不支持旧版 .ppt 格式，请用 PowerPoint 另存为 .pptx 后重新上传",
    "data": null
  }
  ```
- **修改时间**：2026-11-23

---

## GET /api/kb/files

- **接口路径**：`/api/kb/files`
- **HTTP 方法**：`GET`
- **请求参数**：无
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "获取成功",
    "data": {
      "total": 2,
      "list": [
        {
          "id": 2,
          "name": "zbw_kb_logistics.txt",
          "ext": ".txt",
          "size": 2130,
          "chunkCount": 2,
          "charCount": 838,
          "createdAt": "2026-11-23 10:20"
        }
      ]
    }
  }
  ```
- **修改时间**：2026-11-23

---

## DELETE /api/kb/files/:id

- **接口路径**：`/api/kb/files/:id`
- **HTTP 方法**：`DELETE`
- **请求参数**：路径参数 `id`（文件 ID）
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "删除成功",
    "data": { "id": 3 }
  }
  ```
- **响应格式**（失败）：
  ```json
  {
    "code": 1,
    "msg": "文件不存在或已被删除",
    "data": null
  }
  ```
- **说明**：文本块通过外键 `ON DELETE CASCADE` 一并删除
- **修改时间**：2026-11-23

---

## POST /api/kb/ask

- **接口路径**：`/api/kb/ask`
- **HTTP 方法**：`POST`
- **请求参数**：
  ```json
  {
    "question": "退换货的运费谁承担？"
  }
  ```
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "回答成功",
    "data": {
      "answer": "因质量问题产生的退换货往返运费由商城承担；七天无理由退货的往返运费由买家承担……",
      "model": "deepseek-ai/DeepSeek-V4-Flash",
      "sources": [
        {
          "fileName": "zbw_kb_aftersale.txt",
          "chunkIndex": 1,
          "score": 8,
          "preview": "五、运费规则 1. 单笔订单满 99 元包邮……"
        }
      ]
    }
  }
  ```
- **响应格式**（失败：知识库为空 / 大模型异常）：
  ```json
  {
    "code": 1,
    "msg": "知识库为空，请先上传知识库文件",
    "data": null
  }
  ```
- **说明**：检索方式为中文二元组关键词匹配，取匹配分最高的前 4 个文本块拼入提示词；服务端控制台会完整打印发送给大模型的数据和模型返回的数据
- **修改时间**：2026-11-23

---

## POST /api/vision

- **接口路径**：`/api/vision`
- **HTTP 方法**：`POST`（`multipart/form-data`，字段名 `image`）
- **请求参数**：图片文件，支持 JPG / PNG / WEBP / GIF / BMP，单张 ≤ 8MB
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "识别成功",
    "data": {
      "description": "主体为一座大型空间站，由多个圆柱形舱段与桁架结构组成……",
      "model": "Qwen/Qwen3-VL-8B-Instruct",
      "imageName": "test.jpg",
      "imageSize": 200134
    }
  }
  ```
- **响应格式**（失败：格式不支持 / 超过 8MB / 模型异常）：
  ```json
  {
    "code": 1,
    "msg": "仅支持 JPG / PNG / WEBP / GIF / BMP 格式的图片",
    "data": null
  }
  ```
- **说明**：图片转为 base64 data URL 后调用硅基流动视觉模型 `Qwen/Qwen3-VL-8B-Instruct`（模型名可用环境变量 `SILICONFLOW_VL_MODEL` 覆盖）；服务端控制台打印发送给大模型的数据（图片 base64 省略）与模型返回的完整 JSON
- **修改时间**：2026-11-23

---

## POST /api/asr

- **接口路径**：`/api/asr`
- **HTTP 方法**：`POST`（`multipart/form-data`，字段名 `audio`）
- **请求参数**：音频文件，支持 WAV / MP3 / M4A / OGG / WEBM，单个 ≤ 20MB
- **响应格式**（成功）：
  ```json
  {
    "code": 0,
    "msg": "识别成功",
    "data": {
      "text": "hello world，这里是阿里巴巴语音实验室。",
      "seconds": 4,
      "model": "qwen-audio-3.0-asr-flash",
      "audioSize": 128480
    }
  }
  ```
- **响应格式**（失败：没有有效语音 / 格式不支持 / 超时）：
  ```json
  {
    "code": 1,
    "msg": "识别失败：没有识别到有效语音，请靠近麦克风重新录制",
    "data": null
  }
  ```
- **说明**：服务端将音频以 multipart 转发到七牛 `https://api.qnaigc.com/v1/audio/transcriptions`，模型 `qwen-audio-3.0-asr-flash`（可用 `QINIU_ASR_MODEL` 覆盖）；控制台打印发送的文件元信息与模型返回的完整 JSON
- **修改时间**：2026-11-23

---

## 2026-11-26 接口追加记录

已新增校园菜鸟驿站对话接口 `/api/logistics/chat`，完整请求参数、响应 JSON、意图字段和前端调用示例见本文前面的同名接口章节，以及 `backend/zbw_campus_logistics_api.md`。

---

## 2026-12-03 项目改为「AI 旅行规划师」接口变更记录

### 1. POST /api/trip/plan（新增，结构化 JSON 输出）

- **接口路径**：`/api/trip/plan`
- **HTTP 方法**：`POST`
- **请求参数**（JSON 请求体）：
  ```json
  {
    "destination": "成都",
    "days": 3,
    "budget": "人均1000-3000",
    "companion": "家庭",
    "pace": "适中",
    "preference": "美食,历史文化"
  }
  ```
- **响应格式**（成功，`data.daily` 元素个数与 `days` 一致）：
  ```json
  {
    "code": 0,
    "msg": "行程生成成功",
    "data": {
      "planId": 9,
      "destination": "成都",
      "days": 3,
      "summary": "三天吃遍成都：熊猫基地看滚滚，宽窄巷子品老成都",
      "totalCost": "人均约2200元",
      "daily": [
        {
          "day": 1,
          "title": "市区经典",
          "spots": [
            { "time": "08:00", "name": "大熊猫繁育研究基地", "desc": "早入园看熊猫最活跃时段" }
          ],
          "meals": "火锅、钟水饺、蛋烘糕",
          "transport": "地铁3号线+景区摆渡车",
          "estCost": "约500元"
        }
      ],
      "tips": ["熊猫基地一定赶8点前入园"],
      "model": "deepseek-ai/DeepSeek-V4-Flash"
    }
  }
  ```
- **说明**：system 提示词约定 JSON 结构，后端完成解析、字段与类型校验，失败自动重试一次并附失败原因，仍失败返回 `code: 1`；成功后写入 `zbw_trip_plan` 表。修改时间：2026-12-03。

### 2. GET /api/trip/plans（新增，行程历史列表）

- **接口路径**：`/api/trip/plans`
- **HTTP 方法**：`GET`
- **请求参数**：无
- **响应格式**：
  ```json
  {
    "code": 0,
    "msg": "获取成功",
    "data": {
      "total": 9,
      "list": [
        {
          "id": 9,
          "destination": "成都",
          "days": 3,
          "budget": "人均1000-3000",
          "companion": "家庭",
          "summary": "三天吃遍成都：熊猫基地看滚滚，宽窄巷子品老成都",
          "createdAt": "2026-12-03 15:20"
        }
      ]
    }
  }
  ```
- **修改时间**：2026-12-03

### 3. GET /api/trip/plans/:id（新增，行程详情，含完整 plan JSON）

- **接口路径**：`/api/trip/plans/:id`
- **HTTP 方法**：`GET`
- **请求参数**：URL 路径参数 `id`（数字）
- **响应格式**：
  ```json
  {
    "code": 0,
    "msg": "获取成功",
    "data": {
      "id": 9,
      "destination": "成都",
      "days": 3,
      "budget": "人均1000-3000",
      "companion": "家庭",
      "preference": "美食,历史文化",
      "summary": "三天吃遍成都",
      "createdAt": "2026-12-03 15:20",
      "model": "deepseek-ai/DeepSeek-V4-Flash",
      "plan": { "destination": "成都", "daily": [], "tips": [] }
    }
  }
  ```
- **修改时间**：2026-12-03

### 4. DELETE /api/trip/plans/:id（新增，删除行程）

- **接口路径**：`/api/trip/plans/:id`
- **HTTP 方法**：`DELETE`
- **请求参数**：URL 路径参数 `id`
- **响应格式**：`{ "code": 0, "msg": "删除成功", "data": { "id": 9 } }`
- **修改时间**：2026-12-03

### 5. 人设/提示词变更（路径不变）

- `POST /api/service`：在线客服人设改为「行迹 TravelMate」AI 旅行顾问「阿迹」，解答目的地推荐、行程、交通住宿、签证、天气穿搭等旅行问题，主动追问天数预算偏好。修改时间：2026-12-03。
- `POST /api/vision`：图像识别提示词改为旅行地标识别——判断地标/景点名称、所在城市、历史背景介绍与游览建议，无法确定时如实说明。修改时间：2026-12-03。
- `POST /api/kb/ask`：RAG 问答助手改为旅行攻略问答助手，知识库示例文件更换为 `zbw_kb_travel_destination.txt` 与 `zbw_kb_travel_tips.txt`（原商城售后/物流文件已删除）。修改时间：2026-12-03。

### 6. POST /api/service 默认模型变更（修复 429 限流）

- **变更**：默认模型由免费模型 `qiniu/conatus-free` 改为 `QINIU_CHAT_MODEL`（deepseek/deepseek-v4-flash）。原因：免费模型处于平台全局限流状态，频繁返回 `429 Too many requests for this free model`，页面出现"当前咨询人数较多"提示。与 AI 聊天接口的供应商默认策略保持一致，Key 不变。
- **修改时间**：2026-12-03

### 7. GET /api/trip/plans/:id 返回结构修复

- **变更**：MySQL 的 JSON 列会被驱动自动解析为 JS 对象，原实现对其二次 `JSON.parse` 导致 `[行程详情] JSON 解析失败 "[object Object]" is not valid JSON`、`plan` 字段为 null。现兼容对象与字符串两种形态，`data.plan` 始终为解析后的行程对象。响应结构不变。
- **修改时间**：2026-12-03


