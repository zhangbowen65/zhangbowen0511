# 行迹 · AI 旅行规划师 | 姓名：张博文 | 学号：24001010511 | 班级：计算机24005

## 项目简介

基于前后端分离架构的 LLM 旅行应用：Express 中间层统一保管 API Key 并转发大模型请求，前端调用后端接口完成交互。项目主题为 AI 旅行规划师，包含行程规划（结构化 JSON 输出）、旅行顾问多轮对话、地标识别、语音行程输入、旅行攻略库（RAG）五大 AI 功能。

## 基本信息

- 姓名：张博文
- 学号：24001010511
- 班级：计算机24005
- 项目主题：行迹 · AI 旅行规划师

## 功能清单

| 功能 | 页面 | 接口 |
|------|------|------|
| AI 行程规划（结构化 JSON + 落库） | plan.html | POST /api/trip/plan |
| 行程历史（列表/详情/删除） | plan.html | GET·DELETE /api/trip/plans |
| AI 旅行顾问（多轮对话） | advisor.html | POST /api/service |
| 地标识别（视觉大模型） | landmark.html | POST /api/vision |
| 语音行程输入（ASR） | voice.html | POST /api/asr |
| 旅行攻略库（RAG 问答/上传） | guide.html | /api/kb/* |
| 数据库连接测试 | database.html | POST /api/database/test |
| 科技新闻 / 科技图文 | news.html / gallery.html | /api/news / /api/gallery |

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（frontend/），无第三方库与 CDN
- 后端：Node.js + Express（backend/），接口前缀 /api/，端口 8511
- 数据库：MySQL（zbw_trip_plan、zbw_kb_file、zbw_kb_chunk、zbw_news、zbw_gallery 等表）
- 大模型：硅基流动 DeepSeek-V4-Flash（行程规划/顾问/攻略问答）、Qwen3-VL-8B（地标识别）、七牛 qwen-audio-3.0-asr-flash（语音）

## 运行方式

```bash
# 后端依赖安装（backend/.npmrc 已配置国内镜像）
cd backend
npm i

# 启动服务（首次启动且知识库为空会自动导入 backend/knowledge 下的旅行攻略）
npm start

# 浏览器访问
http://localhost:8511/
```

## 配置项（backend/.env）

- DB_USER / DB_PASSWORD / DB_HOST / DB_NAME：MySQL 连接
- SILICONFLOW_API_KEY / SILICONFLOW_BASE_URL / SILICONFLOW_MODEL / SILICONFLOW_VL_MODEL：硅基流动
- QINIU_API_KEY / QINIU_BASE_URL / QINIU_MODEL / QINIU_ASR_MODEL：七牛云

凭据不写入代码与文档，.env 已加入 .gitignore。

## 工程文档

- 接口变更记录：backend/zbw_interface.md
- 数据库重建脚本：backend/zbw_database.md（仅凭此文件可完整重建数据库）
- AI 开发指令记录：zhangbowen_prompt.md
