// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwServiceController = require('../controllers/zbw_service_controller');

const zbwRouter = express.Router();

// 在线客服接口
zbwRouter.post('/service', zbwServiceController.zbwServiceChat);

module.exports = zbwRouter;
