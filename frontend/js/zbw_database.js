// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var zbwForm = document.getElementById('zbw_db_form');
  var zbwUserInput = document.getElementById('zbw_db_user');
  var zbwPasswordInput = document.getElementById('zbw_db_password');
  var zbwSubmit = document.getElementById('zbw_db_submit');
  var zbwResult = document.getElementById('zbw_db_result');

  // 设置提示区内容与状态样式
  function zbwSetResult(zbwType, zbwHtml) {
    zbwResult.className = 'zbw_result zbw_result--' + zbwType;
    zbwResult.innerHTML = zbwHtml;
  }

  zbwForm.addEventListener('submit', function (zbwEvent) {
    zbwEvent.preventDefault();

    var zbwUser = zbwUserInput.value.trim();
    var zbwPassword = zbwPasswordInput.value;

    if (!zbwUser) {
      zbwSetResult('fail', '<strong>连接失败</strong>请输入用户名');
      return;
    }

    zbwSubmit.disabled = true;
    zbwSubmit.textContent = '连接中...';
    zbwSetResult('loading', '<strong>正在连接</strong>正在尝试连接 MySQL 数据库，请稍候...');

    fetch('/api/database/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user: zbwUser,
        password: zbwPassword
      })
    })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        // 服务器返回的数据输出到控制台
        console.log('[接口响应] POST /api/database/test ->', zbwData);

        if (zbwData.code === 0) {
          zbwSetResult(
            'ok',
            '<strong>连接成功</strong>' +
              'MySQL 版本：' + zbwData.data.version + '<br>' +
              '主机：' + zbwData.data.host + '　·　用户：' + zbwData.data.user
          );
        } else {
          // 业务错误同样输出到控制台
          console.error('[连接失败]', zbwData.msg);
          zbwSetResult('fail', '<strong>连接失败</strong>' + zbwData.msg);
        }
      })
      .catch(function (zbwErr) {
        // 网络等异常输出到控制台
        console.error('[接口错误] POST /api/database/test ->', zbwErr);
        zbwSetResult('fail', '<strong>连接失败</strong>请求后端接口出错：' + zbwErr.message);
      })
      .finally(function () {
        zbwSubmit.disabled = false;
        zbwSubmit.textContent = '连接数据库';
      });
  });
})();
