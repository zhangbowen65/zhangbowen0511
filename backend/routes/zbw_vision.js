// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwImageUpload = require('../middleware/zbw_image_upload');
const zbwVisionController = require('../controllers/zbw_vision_controller');

const zbwRouter = express.Router();

// 图像识别：上传图片返回描述
zbwRouter.post('/vision', zbwImageUpload.single('image'), zbwVisionController.zbwDescribeImage);

module.exports = zbwRouter;
