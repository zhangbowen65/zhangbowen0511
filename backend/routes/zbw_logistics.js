// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbw_logistics_controller = require('../controllers/zbw_logistics_controller');

const zbw_router = express.Router();

zbw_router.post('/logistics/chat', zbw_logistics_controller.zbwLogisticsChat);

module.exports = zbw_router;
