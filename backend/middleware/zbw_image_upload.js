// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const multer = require('multer');

function zbwFixName(zbwName) {
  try {
    return Buffer.from(zbwName, 'latin1').toString('utf8');
  } catch (zbwErr) {
    return zbwName;
  }
}

const zbwImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024
  },
  fileFilter: function (zbwReq, zbwFile, zbwCb) {
    zbwFile.originalname = zbwFixName(zbwFile.originalname);

    if (!/^image\/(jpeg|png|webp|gif|bmp)$/.test(zbwFile.mimetype)) {
      zbwCb(new Error('仅支持 JPG / PNG / WEBP / GIF / BMP 格式的图片'));
      return;
    }

    zbwCb(null, true);
  }
});

module.exports = zbwImageUpload;
