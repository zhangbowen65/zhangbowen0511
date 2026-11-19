// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwIndexController = require('../controllers/zbw_index_controller');

const zbwRouter = express.Router();

// 健康检查接口
zbwRouter.get('/health', zbwIndexController.zbwGetHealth);

module.exports = zbwRouter;
