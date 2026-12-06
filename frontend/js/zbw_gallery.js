// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var ZBW_API_URL = '/api/gallery';

  var zbwListEl = document.getElementById('zbw_gallery_list');
  var zbwStatusEl = document.getElementById('zbw_gallery_status');
  var zbwApiLink = document.getElementById('zbw_gallery_api');

  // 显示完整接口地址，方便直接查看 JSON
  zbwApiLink.textContent = window.location.origin + ZBW_API_URL;

  // 转义 HTML，防止数据中的特殊字符破坏结构
  function zbwEscape(zbwText) {
    return String(zbwText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 渲染一条图文
  function zbwRenderItem(zbwItem, zbwIndex) {
    return (
      '<article class="zbw_gallery_item" style="animation-delay:' + zbwIndex * 70 + 'ms">' +
        '<div class="zbw_gallery_thumb">' +
          '<img src="' + zbwEscape(zbwItem.imageUrl) + '" alt="' + zbwEscape(zbwItem.title) + '" loading="lazy">' +
        '</div>' +
        '<div class="zbw_gallery_body">' +
          '<span class="zbw_gallery_category">' + zbwEscape(zbwItem.category) + '</span>' +
          '<h2>' + zbwEscape(zbwItem.title) + '</h2>' +
          '<p class="zbw_gallery_desc">' + zbwEscape(zbwItem.description) + '</p>' +
          '<div class="zbw_gallery_meta">' +
            '<span>作者：' + zbwEscape(zbwItem.author) + '</span>' +
            '<span>' + zbwEscape(zbwItem.publishTime) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function zbwSetStatus(zbwType, zbwText) {
    zbwStatusEl.className = 'zbw_news_status zbw_news_status--' + zbwType;
    zbwStatusEl.textContent = zbwText;
  }

  // 图片加载失败时显示占位，不影响其他内容
  function zbwBindImageFallback() {
    var zbwImgs = zbwListEl.querySelectorAll('.zbw_gallery_thumb img');
    Array.prototype.forEach.call(zbwImgs, function (zbwImg) {
      zbwImg.addEventListener('error', function () {
        var zbwThumb = zbwImg.parentNode;
        zbwThumb.classList.add('zbw_gallery_thumb--fail');
        zbwThumb.removeChild(zbwImg);
      });
    });
  }

  fetch(ZBW_API_URL)
    .then(function (zbwRes) {
      return zbwRes.json();
    })
    .then(function (zbwData) {
      // 服务器返回的数据输出到控制台
      console.log('[接口响应] GET /api/gallery ->', zbwData);

      if (zbwData.code !== 0) {
        console.error('[加载失败]', zbwData.msg);
        zbwSetStatus('fail', '加载失败：' + zbwData.msg);
        return;
      }

      zbwSetStatus('ok', '接口请求成功，共 ' + zbwData.data.total + ' 条图文（数据来自 MySQL 表 zbw_gallery）');

      zbwListEl.innerHTML = zbwData.data.list.map(zbwRenderItem).join('');
      zbwBindImageFallback();
    })
    .catch(function (zbwErr) {
      // 网络等异常输出到控制台
      console.error('[接口错误] GET /api/gallery ->', zbwErr);
      zbwSetStatus('fail', '请求后端接口出错：' + zbwErr.message + '（请确认后端已启动）');
    });
})();
