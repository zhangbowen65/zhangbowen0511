// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const express = require('express');
const zbwAudioUpload = require('../middleware/zbw_audio_upload');
const zbwAsrController = require('../controllers/zbw_asr_controller');

const zbwRouter = express.Router();

// 语音识别：上传音频返回文字
zbwRouter.post('/asr', zbwAudioUpload.single('audio'), zbwAsrController.zbwTranscribe);

module.exports = zbwRouter;
