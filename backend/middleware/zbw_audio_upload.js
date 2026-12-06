// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const multer = require('multer');

function zbwFixName(zbwName) {
  try {
    return Buffer.from(zbwName, 'latin1').toString('utf8');
  } catch (zbwErr) {
    return zbwName;
  }
}

const ZBW_SKIP_ERROR = function (zbwReq, zbwFile, zbwCb) {
  zbwFile.originalname = zbwFixName(zbwFile.originalname);

  if (!/^audio\//.test(zbwFile.mimetype) && !/\.(wav|mp3|m4a|ogg|webm|amr)$/i.test(zbwFile.originalname)) {
    zbwCb(new Error('仅支持 WAV / MP3 / M4A / OGG / WEBM 格式的音频'));
    return;
  }

  zbwCb(null, true);
};

const zbwAudioUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024
  },
  fileFilter: ZBW_SKIP_ERROR
});

module.exports = zbwAudioUpload;
