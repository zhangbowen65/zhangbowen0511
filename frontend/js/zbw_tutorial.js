// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-06 | 大模型：GLM-5.3-Flash

// 1. 根据章节自动生成侧边目录
(function zbwBuildToc() {
  var zbwToc = document.getElementById('zbw_toc');
  var zbwChapters = document.querySelectorAll('.zbw_chapter');

  zbwChapters.forEach(function (zbwSec) {
    var zbwTag = zbwSec.querySelector('.zbw_ch_tag');
    var zbwTitle = zbwSec.querySelector('h2');
    if (!zbwTag || !zbwTitle) return;

    var zbwLink = document.createElement('a');
    zbwLink.href = '#' + zbwSec.id;
    zbwLink.textContent = zbwTag.textContent + ' ' + zbwTitle.textContent;
    zbwLink.dataset.target = zbwSec.id;
    zbwToc.appendChild(zbwLink);
  });
})();

// 2. 滚动监听：进度条 + 目录高亮 + 返回顶部按钮
(function zbwScrollSpy() {
  var zbwBar = document.getElementById('zbw_progress');
  var zbwTopBtn = document.getElementById('zbw_top');
  var zbwLinks = Array.prototype.slice.call(document.querySelectorAll('#zbw_toc a'));

  function zbwOnScroll() {
    var zbwDoc = document.documentElement;
    var zbwMax = zbwDoc.scrollHeight - zbwDoc.clientHeight;
    var zbwPct = zbwMax > 0 ? (zbwDoc.scrollTop / zbwMax) * 100 : 0;
    zbwBar.style.width = zbwPct + '%';

    zbwTopBtn.classList.toggle('zbw_show', zbwDoc.scrollTop > 400);

    // 当前阅读到哪一章（以视口上沿 120px 为基准）
    var zbwCurrent = '';
    document.querySelectorAll('.zbw_chapter').forEach(function (zbwSec) {
      if (zbwSec.getBoundingClientRect().top <= 130) {
        zbwCurrent = zbwSec.id;
      }
    });
    zbwLinks.forEach(function (zbwLink) {
      zbwLink.classList.toggle('zbw_active', zbwLink.dataset.target === zbwCurrent);
    });
  }

  document.addEventListener('scroll', zbwOnScroll, { passive: true });
  zbwOnScroll();

  zbwTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// 3. 代码块一键复制
(function zbwBindCopy() {
  document.querySelectorAll('.zbw_copy').forEach(function (zbwBtn) {
    zbwBtn.addEventListener('click', function () {
      var zbwPre = zbwBtn.closest('.zbw_code').querySelector('pre');
      var zbwText = zbwPre ? zbwPre.textContent : '';
      navigator.clipboard.writeText(zbwText).then(function () {
        zbwBtn.textContent = '已复制';
        console.log('[跟做教程] 代码已复制到剪贴板');
        setTimeout(function () { zbwBtn.textContent = '复制'; }, 1500);
      }).catch(function (zbwErr) {
        console.error('[跟做教程] 复制失败', zbwErr);
        zbwBtn.textContent = '复制失败';
        setTimeout(function () { zbwBtn.textContent = '复制'; }, 1500);
      });
    });
  });
})();

// 4. 后端接口状态检测（与全站页脚一致）
(function zbwCheckHealth() {
  var zbwDot = document.getElementById('zbw_dot');
  var zbwStatus = document.getElementById('zbw_status');

  fetch('/api/health')
    .then(function (zbwResp) { return zbwResp.json(); })
    .then(function (zbwData) {
      console.log('[跟做教程] /api/health 响应：', zbwData);
      if (zbwData && zbwData.code === 0) {
        zbwDot.classList.add('zbw_ok');
        zbwStatus.textContent = '';
        zbwDot = document.createElement('i');
        zbwDot.className = 'zbw_dot zbw_ok';
        zbwStatus.appendChild(zbwDot);
        zbwStatus.appendChild(document.createTextNode('后端接口正常'));
      } else {
        throw new Error('code=' + (zbwData && zbwData.code));
      }
    })
    .catch(function (zbwErr) {
      console.error('[跟做教程] /api/health 检测失败：', zbwErr);
      zbwDot.classList.add('zbw_bad');
      // GitHub Pages 上没有后端，提示语按场景区分
      if (location.hostname.indexOf('github.io') !== -1) {
        zbwStatus.appendChild(document.createTextNode('GitHub Pages 静态演示 · 接口功能请本地启动后端体验'));
      } else {
        zbwStatus.appendChild(document.createTextNode('后端未启动，请先 npm start'));
      }
    });
})();
