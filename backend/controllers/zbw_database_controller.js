// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const mysql = require('mysql2/promise');

/**
 * 数据库连接测试
 * POST /api/database/test
 * 请求体：{ "user": "root", "password": "123456" }
 */
async function zbwTestConnection(zbwReq, zbwRes) {
  const zbwUser = (zbwReq.body && zbwReq.body.user) || '';
  const zbwPassword = (zbwReq.body && zbwReq.body.password) || '';

  if (!zbwUser) {
    return zbwRes.json({
      code: 1,
      msg: '请输入用户名',
      data: null
    });
  }

  let zbwConn = null;

  try {
    zbwConn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: zbwUser,
      password: zbwPassword,
      connectTimeout: 5000
    });

    const zbwResult = await zbwConn.query('SELECT VERSION() AS version');

    zbwRes.json({
      code: 0,
      msg: '连接成功',
      data: {
        version: zbwResult[0][0].version,
        host: process.env.DB_HOST || 'localhost',
        user: zbwUser
      }
    });
  } catch (zbwErr) {
    console.error('[数据库连接失败]', zbwErr.code || zbwErr.message);

    let zbwMsg = '连接失败：' + (zbwErr.code || zbwErr.message);

    if (zbwErr.code === 'ER_ACCESS_DENIED_ERROR') {
      zbwMsg = '用户名或密码错误';
    } else if (zbwErr.code === 'ECONNREFUSED') {
      zbwMsg = '无法连接 MySQL 服务，请确认 MySQL 已启动';
    } else if (zbwErr.code === 'ETIMEDOUT') {
      zbwMsg = '连接超时，请检查 MySQL 服务状态';
    }

    zbwRes.json({
      code: 1,
      msg: zbwMsg,
      data: null
    });
  } finally {
    if (zbwConn) {
      try {
        await zbwConn.end();
      } catch (zbwCloseErr) {
        console.error('[关闭数据库连接失败]', zbwCloseErr.message);
      }
    }
  }
}

module.exports = {
  zbwTestConnection: zbwTestConnection
};
