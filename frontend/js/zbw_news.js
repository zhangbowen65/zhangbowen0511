// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var ZBW_API_URL = '/api/news';

  var zbwListEl = document.getElementById('zbw_news_list');
  var zbwStatusEl = document.getElementById('zbw_news_status');
  var zbwApiLink = document.getElementById('zbw_api_link');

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

  // 渲染一条新闻
  function zbwRenderItem(zbwItem, zbwIndex) {
    var zbwSource = zbwItem.sourceUrl
      ? '<a href="' + zbwEscape(zbwItem.sourceUrl) + '" target="_blank" rel="noopener">来源链接</a>'
      : '<span>暂无来源</span>';

    return (
      '<article class="zbw_news_item" style="animation-delay:' + zbwIndex * 60 + 'ms">' +
        '<div class="zbw_news_top">' +
          '<span class="zbw_news_category">' + zbwEscape(zbwItem.category) + '</span>' +
          '<span class="zbw_news_id"># ' + zbwEscape(zbwItem.id) + '</span>' +
        '</div>' +
        '<h2>' + zbwEscape(zbwItem.title) + '</h2>' +
        '<p class="zbw_news_summary">' + zbwEscape(zbwItem.summary) + '</p>' +
        '<div class="zbw_news_meta">' +
          '<span>作者：' + zbwEscape(zbwItem.author) + '</span>' +
          '<span>发布时间：' + zbwEscape(zbwItem.publishTime) + '</span>' +
          '<span>浏览量：' + zbwEscape(zbwItem.views) + '</span>' +
          zbwSource +
        '</div>' +
      '</article>'
    );
  }

  function zbwSetStatus(zbwType, zbwText) {
    zbwStatusEl.className = 'zbw_news_status zbw_news_status--' + zbwType;
    zbwStatusEl.textContent = zbwText;
  }

  fetch(ZBW_API_URL)
    .then(function (zbwRes) {
      return zbwRes.json();
    })
    .then(function (zbwData) {
      // 服务器返回的数据输出到控制台
      console.log('[接口响应] GET /api/news ->', zbwData);

      if (zbwData.code !== 0) {
        console.error('[加载失败]', zbwData.msg);
        zbwSetStatus('fail', '加载失败：' + zbwData.msg);
        return;
      }

      var zbwList = zbwData.data.list;

      zbwSetStatus('ok', '接口请求成功，共 ' + zbwData.data.total + ' 条科技新闻（数据来自 MySQL 表 zbw_news）');

      zbwListEl.innerHTML = zbwList.map(zbwRenderItem).join('');
    })
    .catch(function (zbwErr) {
      // 网络等异常输出到控制台
      console.error('[接口错误] GET /api/news ->', zbwErr);
      zbwSetStatus('fail', '请求后端接口出错：' + zbwErr.message + '（请确认后端已启动）');
    });
})();
