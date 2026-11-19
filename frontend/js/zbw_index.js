// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  /* ===================== canvas 背景动画：粒子连线 ===================== */

  var zbwCanvas = document.getElementById('zbw_canvas');
  var zbwCtx = zbwCanvas.getContext('2d');
  var zbwParticles = [];
  var zbwWidth = 0;
  var zbwHeight = 0;
  var zbwDpr = Math.min(window.devicePixelRatio || 1, 2);

  var ZBW_PARTICLE_COUNT = 70;
  var ZBW_LINK_DISTANCE = 150;

  function zbwRandom(min, max) {
    return Math.random() * (max - min) + min;
  }

  function zbwCreateParticle() {
    return {
      x: zbwRandom(0, zbwWidth),
      y: zbwRandom(0, zbwHeight),
      vx: zbwRandom(-0.35, 0.35),
      vy: zbwRandom(-0.35, 0.35),
      r: zbwRandom(1, 2.4)
    };
  }

  function zbwResize() {
    zbwWidth = window.innerWidth;
    zbwHeight = window.innerHeight;
    zbwCanvas.width = zbwWidth * zbwDpr;
    zbwCanvas.height = zbwHeight * zbwDpr;
    zbwCanvas.style.width = zbwWidth + 'px';
    zbwCanvas.style.height = zbwHeight + 'px';
    zbwCtx.setTransform(zbwDpr, 0, 0, zbwDpr, 0, 0);
  }

  function zbwInitParticles() {
    zbwParticles = [];
    var zbwCount = Math.min(ZBW_PARTICLE_COUNT, Math.floor((zbwWidth * zbwHeight) / 16000));
    for (var zbwI = 0; zbwI < zbwCount; zbwI++) {
      zbwParticles.push(zbwCreateParticle());
    }
  }

  function zbwMoveParticles() {
    for (var zbwI = 0; zbwI < zbwParticles.length; zbwI++) {
      var zbwP = zbwParticles[zbwI];
      zbwP.x += zbwP.vx;
      zbwP.y += zbwP.vy;

      // 边界反弹
      if (zbwP.x < 0 || zbwP.x > zbwWidth) {
        zbwP.vx *= -1;
      }
      if (zbwP.y < 0 || zbwP.y > zbwHeight) {
        zbwP.vy *= -1;
      }
    }
  }

  function zbwDrawParticles() {
    zbwCtx.clearRect(0, 0, zbwWidth, zbwHeight);

    // 粒子之间的连线
    for (var zbwI = 0; zbwI < zbwParticles.length; zbwI++) {
      for (var zbwJ = zbwI + 1; zbwJ < zbwParticles.length; zbwJ++) {
        var zbwA = zbwParticles[zbwI];
        var zbwB = zbwParticles[zbwJ];
        var zbwDx = zbwA.x - zbwB.x;
        var zbwDy = zbwA.y - zbwB.y;
        var zbwDist = Math.sqrt(zbwDx * zbwDx + zbwDy * zbwDy);

        if (zbwDist < ZBW_LINK_DISTANCE) {
          zbwCtx.beginPath();
          zbwCtx.moveTo(zbwA.x, zbwA.y);
          zbwCtx.lineTo(zbwB.x, zbwB.y);
          zbwCtx.strokeStyle = 'rgba(110, 170, 255, ' + (1 - zbwDist / ZBW_LINK_DISTANCE) * 0.35 + ')';
          zbwCtx.lineWidth = 1;
          zbwCtx.stroke();
        }
      }
    }

    // 粒子本体
    for (var zbwK = 0; zbwK < zbwParticles.length; zbwK++) {
      var zbwP = zbwParticles[zbwK];
      zbwCtx.beginPath();
      zbwCtx.arc(zbwP.x, zbwP.y, zbwP.r, 0, Math.PI * 2);
      zbwCtx.fillStyle = 'rgba(150, 200, 255, 0.75)';
      zbwCtx.fill();
    }
  }

  function zbwAnimate() {
    zbwMoveParticles();
    zbwDrawParticles();
    window.requestAnimationFrame(zbwAnimate);
  }

  zbwResize();
  zbwInitParticles();
  zbwAnimate();

  window.addEventListener('resize', function () {
    zbwResize();
    zbwInitParticles();
  });

  /* ===================== 后端接口状态检测 ===================== */

  var zbwStatus = document.getElementById('zbw_status');

  fetch('/api/health')
    .then(function (zbwRes) {
      return zbwRes.json();
    })
    .then(function (zbwData) {
      // 服务器返回的数据输出到控制台
      console.log('[接口响应] GET /api/health ->', zbwData);
      zbwStatus.className = 'zbw_status zbw_status--ok';
      zbwStatus.innerHTML = '<i class="zbw_dot"></i>接口正常 · code ' + zbwData.code;
    })
    .catch(function (zbwErr) {
      // 错误信息输出到控制台
      console.error('[接口错误] GET /api/health ->', zbwErr);
      zbwStatus.className = 'zbw_status zbw_status--fail';
      zbwStatus.innerHTML = '<i class="zbw_dot"></i>接口未连接（请启动 backend）';
    });
})();
