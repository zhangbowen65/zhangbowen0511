// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwDatabaseController = require('../controllers/zbw_database_controller');

const zbwRouter = express.Router();

// 数据库连接测试接口
zbwRouter.post('/database/test', zbwDatabaseController.zbwTestConnection);

module.exports = zbwRouter;
