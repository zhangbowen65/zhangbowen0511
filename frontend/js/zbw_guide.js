// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

(function () {
  'use strict';

  var ZBW_KB_FILES_URL = '/api/kb/files';
  var ZBW_KB_UPLOAD_URL = '/api/kb/upload';
  var ZBW_KB_ASK_URL = '/api/kb/ask';

  var zbwDrop = document.getElementById('zbw_guide_drop');
  var zbwFileInput = document.getElementById('zbw_guide_file');
  var zbwStatus = document.getElementById('zbw_guide_status');
  var zbwList = document.getElementById('zbw_guide_list');
  var zbwQuestion = document.getElementById('zbw_guide_question');
  var zbwAskBtn = document.getElementById('zbw_guide_ask_btn');
  var zbwAnswer = document.getElementById('zbw_guide_answer');

  var zbwBusy = false;

  function zbwEscape(zbwText) {
    return String(zbwText == null ? '' : zbwText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function zbwFormatSize(zbwSize) {
    if (zbwSize < 1024) {
      return zbwSize + ' B';
    }
    if (zbwSize < 1024 * 1024) {
      return (zbwSize / 1024).toFixed(1) + ' KB';
    }
    return (zbwSize / 1024 / 1024).toFixed(2) + ' MB';
  }

  function zbwSetStatus(zbwType, zbwText) {
    zbwStatus.className = 'zbw_status' + (zbwType ? ' zbw_status--' + zbwType : '');
    zbwStatus.textContent = zbwText;
  }

  /* ===================== 文件列表 ===================== */

  function zbwRenderFiles(zbwFiles) {
    if (zbwFiles.length === 0) {
      zbwList.innerHTML = '<div class="zbw_file_empty">攻略库还没有文件，先上传一份旅行攻略吧 ✈</div>';
      return;
    }

    zbwList.innerHTML = zbwFiles
      .map(function (zbwFile) {
        return (
          '<div class="zbw_card zbw_file">' +
            '<span class="zbw_file_ext">' + zbwEscape(String(zbwFile.ext || '').replace('.', '')) + '</span>' +
            '<div class="zbw_file_main">' +
              '<div class="zbw_file_name">' + zbwEscape(zbwFile.name) + '</div>' +
              '<div class="zbw_file_meta">' +
                zbwFormatSize(zbwFile.size) + ' · ' +
                zbwFile.chunkCount + ' 个文本块 · ' +
                zbwFile.charCount + ' 字 · ' +
                zbwEscape(zbwFile.createdAt || '') +
              '</div>' +
            '</div>' +
            '<button type="button" class="zbw_file_del" data-id="' + zbwEscape(zbwFile.id) + '">删除</button>' +
          '</div>'
        );
      })
      .join('');

    Array.prototype.forEach.call(zbwList.querySelectorAll('.zbw_file_del'), function (zbwBtn) {
      zbwBtn.addEventListener('click', function () {
        zbwDeleteFile(zbwBtn.getAttribute('data-id'), zbwBtn);
      });
    });
  }

  function zbwLoadFiles() {
    zbwSetStatus('loading', '正在加载攻略库…');

    fetch(ZBW_KB_FILES_URL)
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        console.log('[接口响应] GET ' + ZBW_KB_FILES_URL + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[攻略库列表失败]', zbwData.msg);
          zbwSetStatus('fail', '加载失败：' + zbwData.msg);
          return;
        }

        zbwSetStatus(
          'ok',
          '攻略库共 ' + zbwData.data.total + ' 个文件（' +
          ((zbwData.data.list || []).reduce(function (zbwSum, zbwFile) {
            return zbwSum + (zbwFile.chunkCount || 0);
          }, 0)) + ' 个文本块），可在下方直接提问'
        );
        zbwRenderFiles(zbwData.data.list || []);
      })
      .catch(function (zbwErr) {
        console.error('[接口错误] GET ' + ZBW_KB_FILES_URL + ' ->', zbwErr);
        zbwSetStatus('fail', '请求失败：' + zbwErr.message + '（请确认后端已启动）');
        zbwList.innerHTML = '';
      });
  }

  /* ===================== 上传文件 ===================== */

  function zbwUploadFile(zbwFile) {
    if (zbwBusy) {
      return;
    }

    var zbwFormData = new FormData();
    zbwFormData.append('file', zbwFile);

    zbwBusy = true;
    zbwSetStatus('loading', '正在上传并解析「' + zbwFile.name + '」…');

    fetch(ZBW_KB_UPLOAD_URL, {
      method: 'POST',
      body: zbwFormData
    })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        // 服务器返回的数据输出到控制台
        console.log('[接口响应] POST ' + ZBW_KB_UPLOAD_URL + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[攻略上传失败]', zbwData.msg);
          zbwSetStatus('fail', zbwData.msg);
          return;
        }

        zbwSetStatus(
          'ok',
          '「' + zbwData.data.name + '」解析成功，生成 ' + zbwData.data.chunkCount + ' 个文本块'
        );
        zbwLoadFiles();
      })
      .catch(function (zbwErr) {
        console.error('[接口错误] POST ' + ZBW_KB_UPLOAD_URL + ' ->', zbwErr);
        zbwSetStatus('fail', '上传失败：' + zbwErr.message);
      })
      .finally(function () {
        zbwBusy = false;
        zbwFileInput.value = '';
      });
  }

  /* ===================== 删除文件 ===================== */

  function zbwDeleteFile(zbwId, zbwBtn) {
    if (zbwBusy) {
      return;
    }

    if (!window.confirm('确定删除这份攻略吗？其文本块会一并删除。')) {
      return;
    }

    zbwBtn.disabled = true;

    fetch(ZBW_KB_FILES_URL + '/' + encodeURIComponent(zbwId), {
      method: 'DELETE'
    })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        console.log('[接口响应] DELETE ' + ZBW_KB_FILES_URL + '/' + zbwId + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[攻略删除失败]', zbwData.msg);
          zbwSetStatus('fail', zbwData.msg);
          zbwBtn.disabled = false;
          return;
        }

        zbwSetStatus('ok', '攻略已删除');
        zbwLoadFiles();
      })
      .catch(function (zbwErr) {
        console.error('[接口错误] DELETE ' + ZBW_KB_FILES_URL + ' ->', zbwErr);
        zbwSetStatus('fail', '删除失败：' + zbwErr.message);
        zbwBtn.disabled = false;
      });
  }

  /* ===================== 提问 ===================== */

  function zbwAsk() {
    if (zbwBusy) {
      return;
    }

    var zbwText = zbwQuestion.value.trim();
    if (!zbwText) {
      return;
    }

    var zbwPayload = { question: zbwText };
    console.log('[请求] POST ' + ZBW_KB_ASK_URL + ' 发送的数据 ->', zbwPayload);

    zbwBusy = true;
    zbwAskBtn.disabled = true;
    zbwAskBtn.innerHTML = '<span class="zbw_spin"></span>检索中';

    zbwAnswer.innerHTML =
      '<div class="zbw_card zbw_answer">' +
        '<div class="zbw_answer_label">正在检索攻略库并调用大模型…</div>' +
        '<div class="zbw_loading"><span class="zbw_spin" style="border-color:rgba(255,138,61,.3);border-top-color:#FF8A3D;"></span>　回答生成需要几秒钟，请稍候</div>' +
      '</div>';

    fetch(ZBW_KB_ASK_URL, {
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
        console.log('[接口响应] POST ' + ZBW_KB_ASK_URL + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[攻略问答失败]', zbwData.msg);
          zbwAnswer.innerHTML =
            '<div class="zbw_card zbw_answer zbw_answer--error">' +
              '<div class="zbw_answer_label">回答失败</div>' +
              '<div class="zbw_answer_text">' + zbwEscape(zbwData.msg) + '</div>' +
            '</div>';
          return;
        }

        // 引用来源列表
        var zbwSources = '';
        Array.prototype.forEach.call(zbwData.data.sources || [], function (zbwSource, zbwIndex) {
          zbwSources +=
            '<div class="zbw_source">' +
              '<b>资料 ' + (zbwIndex + 1) + '</b>' +
              zbwEscape(zbwSource.fileName) + ' · 第 ' + ((zbwSource.chunkIndex || 0) + 1) + ' 块 · 匹配分 ' + zbwSource.score + '<br>' +
              zbwEscape(zbwSource.preview) + '…' +
            '</div>';
        });

        zbwAnswer.innerHTML =
          '<div class="zbw_card zbw_answer">' +
            '<div class="zbw_answer_label">' +
              '<span class="zbw_tag">TL-05</span>' +
              '<span class="zbw_badge zbw_badge--teal">模型 ' + zbwEscape(zbwData.data.model || '') + '</span>' +
            '</div>' +
            '<div class="zbw_answer_text">' + zbwEscape(zbwData.data.answer) + '</div>' +
            (zbwSources
              ? '<div class="zbw_sources"><div class="zbw_sources_title">引用来源</div>' + zbwSources + '</div>'
              : '') +
          '</div>';
      })
      .catch(function (zbwErr) {
        console.error('[接口错误] POST ' + ZBW_KB_ASK_URL + ' ->', zbwErr);
        zbwAnswer.innerHTML =
          '<div class="zbw_card zbw_answer zbw_answer--error">' +
            '<div class="zbw_answer_label">回答失败</div>' +
            '<div class="zbw_answer_text">请求失败：' + zbwEscape(zbwErr.message) + '（请确认后端已启动）</div>' +
          '</div>';
      })
      .finally(function () {
        zbwBusy = false;
        zbwAskBtn.disabled = false;
        zbwAskBtn.textContent = '提问';
      });
  }

  zbwAskBtn.addEventListener('click', zbwAsk);

  zbwQuestion.addEventListener('keydown', function (zbwEvent) {
    if (zbwEvent.key === 'Enter') {
      zbwEvent.preventDefault();
      zbwAsk();
    }
  });

  /* ===================== 选择与拖拽上传 ===================== */

  zbwDrop.addEventListener('click', function () {
    zbwFileInput.click();
  });

  zbwFileInput.addEventListener('change', function () {
    if (zbwFileInput.files.length > 0) {
      zbwUploadFile(zbwFileInput.files[0]);
    }
  });

  ['dragenter', 'dragover'].forEach(function (zbwType) {
    zbwDrop.addEventListener(zbwType, function (zbwEvent) {
      zbwEvent.preventDefault();
      zbwDrop.classList.add('zbw_upload--over');
    });
  });

  ['dragleave', 'drop'].forEach(function (zbwType) {
    zbwDrop.addEventListener(zbwType, function (zbwEvent) {
      zbwEvent.preventDefault();
      zbwDrop.classList.remove('zbw_upload--over');
    });
  });

  zbwDrop.addEventListener('drop', function (zbwEvent) {
    if (zbwEvent.dataTransfer.files.length > 0) {
      zbwUploadFile(zbwEvent.dataTransfer.files[0]);
    }
  });

  zbwLoadFiles();
})();
