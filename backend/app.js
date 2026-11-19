// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config();

const zbwIndexRouter = require('./routes/zbw_index');

const zbwApp = express();
const ZBW_PORT = 8511;

// 开放全部跨域，仅用于课程作业
zbwApp.use(cors());

// 解析 JSON 请求体
zbwApp.use(express.json());

// 托管前端静态资源
zbwApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有接口统一挂载在 /api 前缀下
zbwApp.use('/api', zbwIndexRouter);

// 404 处理：统一 JSON 响应格式
zbwApp.use(function (zbwReq, zbwRes) {
  zbwRes.status(404).json({
    code: 404,
    msg: '接口不存在',
    data: null
  });
});

// 全局错误处理
zbwApp.use(function (zbwErr, zbwReq, zbwRes, zbwNext) {
  console.error('[服务端错误]', zbwErr);
  zbwRes.status(500).json({
    code: 500,
    msg: '服务器内部错误',
    data: null
  });
});

zbwApp.listen(ZBW_PORT, function () {
  console.log('服务已启动：http://localhost:' + ZBW_PORT);
});
