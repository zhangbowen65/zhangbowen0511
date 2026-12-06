// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const multer = require('multer');

// 只保存在内存中，解析完即丢弃，不落盘
const zbwStorage = multer.memoryStorage();

// 修复 multer 对中文文件名的 latin1 编码问题
function zbwFixName(zbwName) {
  try {
    return Buffer.from(zbwName, 'latin1').toString('utf8');
  } catch (zbwErr) {
    return zbwName;
  }
}

const zbwUpload = multer({
  storage: zbwStorage,
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: function (zbwReq, zbwFile, zbwCb) {
    zbwFile.originalname = zbwFixName(zbwFile.originalname);
    const zbwExt = zbwFile.originalname.slice(zbwFile.originalname.lastIndexOf('.')).toLowerCase();
    const zbwAllow = ['.txt', '.md', '.pdf', '.doc', '.docx', '.ppt', '.pptx'];

    if (zbwAllow.indexOf(zbwExt) === -1) {
      zbwCb(new Error('不支持的文件类型：' + zbwExt));
      return;
    }

    zbwCb(null, true);
  }
});

module.exports = zbwUpload;
