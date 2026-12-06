// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwNewsController = require('../controllers/zbw_news_controller');

const zbwRouter = express.Router();

// 科技新闻列表接口
zbwRouter.get('/news', zbwNewsController.zbwGetNewsList);

module.exports = zbwRouter;
