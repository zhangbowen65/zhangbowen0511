// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwAiController = require('../controllers/zbw_ai_controller');

const zbwRouter = express.Router();

// AI 聊天接口
zbwRouter.post('/chat', zbwAiController.zbwChat);

module.exports = zbwRouter;
