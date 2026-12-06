// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config();

const zbwIndexRouter = require('./routes/zbw_index');
const zbwDatabaseRouter = require('./routes/zbw_database');
const zbwNewsRouter = require('./routes/zbw_news');
const zbwGalleryRouter = require('./routes/zbw_gallery');
const zbwAiRouter = require('./routes/zbw_ai');
const zbwServiceRouter = require('./routes/zbw_service');
const zbwKbRouter = require('./routes/zbw_kb');
const zbwVisionRouter = require('./routes/zbw_vision');
const zbwAsrRouter = require('./routes/zbw_asr');
const zbwTripRouter = require('./routes/zbw_trip');
const zbwKbSeed = require('./services/zbw_kb_seed');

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
zbwApp.use('/api', zbwDatabaseRouter);
zbwApp.use('/api', zbwNewsRouter);
zbwApp.use('/api', zbwGalleryRouter);
zbwApp.use('/api', zbwAiRouter);
zbwApp.use('/api', zbwServiceRouter);
zbwApp.use('/api', zbwKbRouter);
zbwApp.use('/api', zbwVisionRouter);
zbwApp.use('/api', zbwAsrRouter);
zbwApp.use('/api', zbwTripRouter);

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

  // 首次启动时如果知识库为空，自动导入 knowledge 目录下的示例文件
  zbwKbSeed
    .zbwSeedKnowledge()
    .then(function () {
      console.log('[知识库] 示例文件检查完成');
    })
    .catch(function (zbwErr) {
      console.error('[知识库] 示例文件导入失败：', zbwErr.message);
    });
});
