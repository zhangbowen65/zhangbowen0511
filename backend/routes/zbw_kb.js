// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwUpload = require('../middleware/zbw_upload');
const zbwKbController = require('../controllers/zbw_kb_controller');

const zbwRouter = express.Router();

// 上传并解析知识库文件
zbwRouter.post('/kb/upload', zbwUpload.single('file'), zbwKbController.zbwUploadFile);

// 知识库文件列表
zbwRouter.get('/kb/files', zbwKbController.zbwGetFiles);

// 删除知识库文件
zbwRouter.delete('/kb/files/:id', zbwKbController.zbwRemoveFile);

// 基于知识库的问答
zbwRouter.post('/kb/ask', zbwKbController.zbwAsk);

module.exports = zbwRouter;
