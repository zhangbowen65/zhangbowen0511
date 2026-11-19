// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

/**
 * 健康检查
 * GET /api/health
 */
function zbwGetHealth(zbwReq, zbwRes) {
  zbwRes.json({
    code: 0,
    msg: '服务正常',
    data: {
      service: 'zbw_homework_backend',
      time: new Date().toISOString()
    }
  });
}

module.exports = {
  zbwGetHealth: zbwGetHealth
};
