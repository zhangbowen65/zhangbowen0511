// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

(function () {
  'use strict';

  var ZBW_VISION_URL = '/api/vision';

  var zbwDrop = document.getElementById('zbw_landmark_drop');
  var zbwFileInput = document.getElementById('zbw_landmark_file');
  var zbwError = document.getElementById('zbw_landmark_error');
  var zbwPreview = document.getElementById('zbw_landmark_preview');
  var zbwImg = document.getElementById('zbw_landmark_img');
  var zbwName = document.getElementById('zbw_landmark_name');
  var zbwMeta = document.getElementById('zbw_landmark_meta');
  var zbwReset = document.getElementById('zbw_landmark_reset');
  var zbwBtn = document.getElementById('zbw_landmark_btn');
  var zbwResult = document.getElementById('zbw_landmark_result');

  var zbwSelectedFile = null;
  var zbwPreviewUrl = '';

  function zbwEscape(zbwText) {
    return String(zbwText == null ? '' : zbwText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function zbwFormatSize(zbwSize) {
    if (zbwSize < 1024 * 1024) {
      return (zbwSize / 1024).toFixed(1) + ' KB';
    }
    return (zbwSize / 1024 / 1024).toFixed(2) + ' MB';
  }

  function zbwShowError(zbwText) {
    zbwError.textContent = zbwText;
    zbwError.classList.add('zbw_error--show');
  }

  function zbwHideError() {
    zbwError.classList.remove('zbw_error--show');
  }

  // 选中图片后展示本地预览
  function zbwSetFile(zbwFile) {
    if (!zbwFile) {
      return;
    }

    if (!/^image\//.test(zbwFile.type)) {
      zbwShowError('请选择图片文件（JPG / PNG / WEBP / GIF）');
      return;
    }

    zbwHideError();

    if (zbwPreviewUrl) {
      URL.revokeObjectURL(zbwPreviewUrl);
    }

    zbwSelectedFile = zbwFile;
    zbwPreviewUrl = URL.createObjectURL(zbwFile);

    zbwImg.src = zbwPreviewUrl;
    zbwName.textContent = zbwFile.name;
    zbwMeta.textContent = zbwFormatSize(zbwFile.size) + ' · ' + zbwFile.type;
    zbwPreview.classList.add('zbw_preview--show');
    zbwBtn.disabled = false;
    zbwResult.innerHTML = '';
  }

  // 重新选择
  zbwReset.addEventListener('click', function () {
    zbwSelectedFile = null;
    zbwFileInput.value = '';

    if (zbwPreviewUrl) {
      URL.revokeObjectURL(zbwPreviewUrl);
      zbwPreviewUrl = '';
    }

    zbwImg.removeAttribute('src');
    zbwPreview.classList.remove('zbw_preview--show');
    zbwBtn.disabled = true;
    zbwResult.innerHTML = '';
  });

  // 点击上传区触发文件选择
  zbwDrop.addEventListener('click', function () {
    zbwFileInput.click();
  });

  zbwFileInput.addEventListener('change', function () {
    if (zbwFileInput.files.length > 0) {
      zbwSetFile(zbwFileInput.files[0]);
    }
  });

  // 拖拽上传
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
      zbwSetFile(zbwEvent.dataTransfer.files[0]);
    }
  });

  // 开始识别
  zbwBtn.addEventListener('click', function () {
    if (!zbwSelectedFile) {
      return;
    }

    var zbwFormData = new FormData();
    zbwFormData.append('image', zbwSelectedFile);

    zbwBtn.disabled = true;
    zbwBtn.innerHTML = '<span class="zbw_spin"></span>识别中';

    zbwResult.innerHTML =
      '<div class="zbw_card zbw_result">' +
        '<div class="zbw_result_label">正在调用视觉大模型识别这座地标…</div>' +
        '<div class="zbw_loading" style="padding:10px 0;"><span class="zbw_spin" style="border-color:rgba(255,138,61,.3);border-top-color:#FF8A3D;"></span>　识别需要几秒钟，请稍候</div>' +
      '</div>';

    fetch(ZBW_VISION_URL, {
      method: 'POST',
      body: zbwFormData
    })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        // 服务器返回的数据输出到控制台
        console.log('[接口响应] POST ' + ZBW_VISION_URL + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[地标识别失败]', zbwData.msg);
          zbwResult.innerHTML =
            '<div class="zbw_card zbw_result zbw_result--error">' +
              '<div class="zbw_result_label">识别失败</div>' +
              '<div class="zbw_result_text">' + zbwEscape(zbwData.msg) + '</div>' +
            '</div>';
          return;
        }

        zbwResult.innerHTML =
          '<div class="zbw_card zbw_result">' +
            '<div class="zbw_result_label">' +
              '<span class="zbw_tag">TL-03</span>' +
              '<span class="zbw_badge zbw_badge--teal">模型 ' + zbwEscape(zbwData.data.model) + '</span>' +
              '<span class="zbw_badge">' + zbwEscape(zbwData.data.imageName || '') + ' · ' + zbwFormatSize(zbwData.data.imageSize || 0) + '</span>' +
            '</div>' +
            '<div class="zbw_result_text">' + zbwEscape(zbwData.data.description) + '</div>' +
          '</div>';
      })
      .catch(function (zbwErr) {
        // 网络等异常输出到控制台
        console.error('[接口错误] POST ' + ZBW_VISION_URL + ' ->', zbwErr);
        zbwResult.innerHTML =
          '<div class="zbw_card zbw_result zbw_result--error">' +
            '<div class="zbw_result_label">识别失败</div>' +
            '<div class="zbw_result_text">请求失败：' + zbwEscape(zbwErr.message) + '（请确认后端已启动）</div>' +
          '</div>';
      })
      .finally(function () {
        zbwBtn.disabled = false;
        zbwBtn.textContent = '开始识别';
      });
  });
})();
