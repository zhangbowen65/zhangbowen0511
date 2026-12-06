// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwGalleryController = require('../controllers/zbw_gallery_controller');

const zbwRouter = express.Router();

// 图文列表接口
zbwRouter.get('/gallery', zbwGalleryController.zbwGetGalleryList);

module.exports = zbwRouter;
