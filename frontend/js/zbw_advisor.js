// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

(function () {
  'use strict';

  var ZBW_API_URL = '/api/service';

  var zbwBody = document.getElementById('zbw_advisor_body');
  var zbwInput = document.getElementById('zbw_advisor_input');
  var zbwSend = document.getElementById('zbw_advisor_send');
  var zbwClear = document.getElementById('zbw_advisor_clear');
  var zbwQuick = document.getElementById('zbw_advisor_quick');

  // 会话历史，仅 user / assistant，顾问人设由后端注入
  var zbwMessages = [];
  var zbwWaiting = false;

  // AI 头像：内联 SVG 圆标「迹」
  var ZBW_AVATAR_SVG =
    '<svg class="zbw_avatar" viewBox="0 0 40 40" aria-hidden="true">' +
      '<defs><linearGradient id="zbw_avatar_grad" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#FFB25E"/>' +
      '</linearGradient></defs>' +
      '<circle cx="20" cy="20" r="19" fill="url(#zbw_avatar_grad)"/>' +
      '<circle cx="20" cy="20" r="19" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>' +
      '<text x="20" y="26.5" text-anchor="middle" font-size="19" font-weight="bold" fill="#0A1B33">迹</text>' +
    '</svg>';

  function zbwScrollToBottom() {
    zbwBody.scrollTop = zbwBody.scrollHeight;
  }

  // 追加气泡，zbwRole 取 user / ai / error
  function zbwAppendBubble(zbwRole, zbwText) {
    var zbwRow = document.createElement('div');
    zbwRow.className = 'zbw_chat_msg zbw_chat_msg--' + zbwRole;

    if (zbwRole === 'ai' || zbwRole === 'error') {
      zbwRow.innerHTML = ZBW_AVATAR_SVG;
    }

    var zbwBubble = document.createElement('div');
    zbwBubble.className = 'zbw_bubble';
    zbwBubble.textContent = zbwText;

    zbwRow.appendChild(zbwBubble);
    zbwBody.appendChild(zbwRow);
    zbwScrollToBottom();
  }

  // 顾问正在思考
  function zbwShowTyping() {
    var zbwRow = document.createElement('div');
    zbwRow.className = 'zbw_chat_msg zbw_chat_msg--ai';
    zbwRow.id = 'zbw_advisor_typing';

    var zbwBubble = document.createElement('div');
    zbwBubble.className = 'zbw_bubble zbw_bubble--typing';
    zbwBubble.innerHTML = '迹正在规划路线…<span class="zbw_dots"><i></i><i></i><i></i></span>';

    zbwRow.innerHTML = ZBW_AVATAR_SVG;
    zbwRow.appendChild(zbwBubble);
    zbwBody.appendChild(zbwRow);
    zbwScrollToBottom();
  }

  function zbwRemoveTyping() {
    var zbwRow = document.getElementById('zbw_advisor_typing');
    if (zbwRow && zbwRow.parentNode) {
      zbwRow.parentNode.removeChild(zbwRow);
    }
  }

  function zbwSetWaiting(zbwWaitingState) {
    zbwWaiting = zbwWaitingState;
    zbwSend.disabled = zbwWaitingState;
    zbwInput.disabled = zbwWaitingState;
    zbwSend.textContent = zbwWaitingState ? '等待中' : '发送';

    var zbwChips = zbwQuick.querySelectorAll('.zbw_chip');
    Array.prototype.forEach.call(zbwChips, function (zbwChip) {
      zbwChip.disabled = zbwWaitingState;
    });
  }

  function zbwSendMessage(zbwText) {
    if (zbwWaiting) {
      return;
    }

    zbwAppendBubble('user', zbwText);
    zbwMessages.push({ role: 'user', content: zbwText });

    zbwInput.value = '';
    zbwSetWaiting(true);
    zbwShowTyping();

    var zbwPayload = { messages: zbwMessages };
    console.log('[请求] POST ' + ZBW_API_URL + ' 发送的数据 ->', zbwPayload);

    fetch(ZBW_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(zbwPayload)
    })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        // 服务器返回的数据输出到控制台
        console.log('[接口响应] POST ' + ZBW_API_URL + ' ->', zbwData);

        zbwRemoveTyping();

        if (zbwData.code !== 0) {
          console.error('[顾问回复失败]', zbwData.msg);
          zbwMessages.pop();
          zbwInput.value = zbwText;
          zbwAppendBubble('error', '回复失败：' + zbwData.msg);
          return;
        }

        zbwMessages.push({ role: 'assistant', content: zbwData.data.reply });
        zbwAppendBubble('ai', zbwData.data.reply);
      })
      .catch(function (zbwErr) {
        // 网络等异常输出到控制台
        console.error('[接口错误] POST ' + ZBW_API_URL + ' ->', zbwErr);

        zbwRemoveTyping();
        zbwMessages.pop();
        zbwInput.value = zbwText;
        zbwAppendBubble('error', '请求失败：' + zbwErr.message + '（请确认后端已启动）');
      })
      .finally(function () {
        zbwSetWaiting(false);
        zbwInput.focus();
      });
  }

  // 发送按钮
  zbwSend.addEventListener('click', function () {
    var zbwText = zbwInput.value.trim();
    if (!zbwText) {
      return;
    }
    zbwSendMessage(zbwText);
  });

  // Enter 发送，Shift + Enter 换行
  zbwInput.addEventListener('keydown', function (zbwEvent) {
    if (zbwEvent.key === 'Enter' && !zbwEvent.shiftKey) {
      zbwEvent.preventDefault();
      var zbwText = zbwInput.value.trim();
      if (zbwText) {
        zbwSendMessage(zbwText);
      }
    }
  });

  // 输入框自适应高度
  zbwInput.addEventListener('input', function () {
    zbwInput.style.height = 'auto';
    zbwInput.style.height = Math.min(zbwInput.scrollHeight, 160) + 'px';
  });

  // 快捷问题：点击直接发送
  Array.prototype.forEach.call(
    zbwQuick.querySelectorAll('.zbw_chip'),
    function (zbwChip) {
      zbwChip.addEventListener('click', function () {
        if (zbwWaiting) {
          return;
        }
        zbwSendMessage(zbwChip.textContent.trim());
      });
    }
  );

  // 清空对话
  zbwClear.addEventListener('click', function () {
    if (zbwWaiting) {
      return;
    }

    zbwMessages = [];
    zbwBody.innerHTML = '';
    zbwAppendBubble('ai', '对话已清空。我是行迹旅行顾问「迹」，目的地、路线、预算、装备……任何出行问题都可以问我。');

    zbwInput.value = '';
    zbwInput.style.height = 'auto';
    zbwInput.focus();
  });

  // 开场欢迎语
  zbwAppendBubble('ai', '你好，我是行迹旅行顾问「迹」。目的地怎么选、路线怎么排、预算怎么花……关于旅行的任何问题都可以直接问我。');
})();
