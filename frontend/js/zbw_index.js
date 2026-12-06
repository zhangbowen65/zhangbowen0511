// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

(function () {
  'use strict';

  /* ===================== canvas 背景动画：星空闪烁 + 航线粒子 ===================== */

  var zbwCanvas = document.getElementById('zbw_canvas');
  var zbwCtx = zbwCanvas.getContext('2d');
  var zbwStars = [];
  var zbwFlights = [];
  var zbwWidth = 0;
  var zbwHeight = 0;
  var zbwDpr = Math.min(window.devicePixelRatio || 1, 2);
  var zbwTick = 0;

  var ZBW_STAR_COUNT = 130;
  var ZBW_FLIGHT_COUNT = 4;

  function zbwRandom(zbwMin, zbwMax) {
    return Math.random() * (zbwMax - zbwMin) + zbwMin;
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

  // 星星：位置固定，亮度按正弦闪烁
  function zbwInitStars() {
    zbwStars = [];
    var zbwCount = Math.min(ZBW_STAR_COUNT, Math.floor((zbwWidth * zbwHeight) / 9000));
    for (var zbwI = 0; zbwI < zbwCount; zbwI++) {
      zbwStars.push({
        x: zbwRandom(0, zbwWidth),
        y: zbwRandom(0, zbwHeight * 0.9),
        r: zbwRandom(0.5, 1.7),
        phase: zbwRandom(0, Math.PI * 2),
        speed: zbwRandom(0.4, 1.6),
        hue: Math.random() < 0.18 ? '255,209,102' : (Math.random() < 0.4 ? '47,212,176' : '245,249,255')
      });
    }
  }

  // 航线粒子：沿正弦航线飞过的小飞机，拖出渐隐尾迹
  function zbwCreateFlight() {
    return {
      y0: zbwRandom(zbwHeight * 0.12, zbwHeight * 0.75),
      x: zbwRandom(-300, zbwWidth),
      speed: zbwRandom(0.5, 1.1),
      amp: zbwRandom(16, 44),
      freq: zbwRandom(0.004, 0.009),
      size: zbwRandom(4, 7),
      trail: [],
      color: Math.random() < 0.5 ? '255,138,61' : '47,212,176'
    };
  }

  function zbwInitFlights() {
    zbwFlights = [];
    for (var zbwI = 0; zbwI < ZBW_FLIGHT_COUNT; zbwI++) {
      zbwFlights.push(zbwCreateFlight());
    }
  }

  function zbwMoveFlights() {
    for (var zbwI = 0; zbwI < zbwFlights.length; zbwI++) {
      var zbwF = zbwFlights[zbwI];
      zbwF.x += zbwF.speed;
      var zbwY = zbwF.y0 + Math.sin(zbwF.x * zbwF.freq) * zbwF.amp;
      zbwF.trail.push({ x: zbwF.x, y: zbwY });
      if (zbwF.trail.length > 26) {
        zbwF.trail.shift();
      }
      if (zbwF.x > zbwWidth + 60) {
        zbwFlights[zbwI] = zbwCreateFlight();
        zbwFlights[zbwI].x = -60;
      }
    }
  }

  function zbwDraw() {
    zbwCtx.clearRect(0, 0, zbwWidth, zbwHeight);
    zbwTick++;

    // 星空闪烁
    for (var zbwI = 0; zbwI < zbwStars.length; zbwI++) {
      var zbwS = zbwStars[zbwI];
      var zbwAlpha = 0.35 + Math.sin(zbwTick * 0.02 * zbwS.speed + zbwS.phase) * 0.35;
      zbwCtx.beginPath();
      zbwCtx.arc(zbwS.x, zbwS.y, zbwS.r, 0, Math.PI * 2);
      zbwCtx.fillStyle = 'rgba(' + zbwS.hue + ',' + zbwAlpha.toFixed(3) + ')';
      zbwCtx.fill();
    }

    // 航线尾迹 + 小飞机
    for (var zbwJ = 0; zbwJ < zbwFlights.length; zbwJ++) {
      var zbwF = zbwFlights[zbwJ];

      if (zbwF.trail.length > 1) {
        for (var zbwK = 1; zbwK < zbwF.trail.length; zbwK++) {
          var zbwP1 = zbwF.trail[zbwK - 1];
          var zbwP2 = zbwF.trail[zbwK];
          zbwCtx.beginPath();
          zbwCtx.moveTo(zbwP1.x, zbwP1.y);
          zbwCtx.lineTo(zbwP2.x, zbwP2.y);
          zbwCtx.strokeStyle = 'rgba(' + zbwF.color + ',' + (zbwK / zbwF.trail.length * 0.4).toFixed(3) + ')';
          zbwCtx.lineWidth = 1.4;
          zbwCtx.setLineDash([3, 5]);
          zbwCtx.stroke();
          zbwCtx.setLineDash([]);
        }
      }

      var zbwHead = zbwF.trail[zbwF.trail.length - 1];
      if (zbwHead) {
        var zbwPrev = zbwF.trail[zbwF.trail.length - 2] || zbwHead;
        var zbwAngle = Math.atan2(zbwHead.y - zbwPrev.y, zbwHead.x - zbwPrev.x);
        zbwCtx.save();
        zbwCtx.translate(zbwHead.x, zbwHead.y);
        zbwCtx.rotate(zbwAngle);
        zbwCtx.beginPath();
        zbwCtx.moveTo(zbwF.size, 0);
        zbwCtx.lineTo(-zbwF.size * 0.7, zbwF.size * 0.55);
        zbwCtx.lineTo(-zbwF.size * 0.35, 0);
        zbwCtx.lineTo(-zbwF.size * 0.7, -zbwF.size * 0.55);
        zbwCtx.closePath();
        zbwCtx.fillStyle = 'rgba(' + zbwF.color + ',0.85)';
        zbwCtx.fill();
        zbwCtx.restore();
      }
    }
  }

  function zbwAnimate() {
    zbwMoveFlights();
    zbwDraw();
    window.requestAnimationFrame(zbwAnimate);
  }

  zbwResize();
  zbwInitStars();
  zbwInitFlights();
  zbwAnimate();

  window.addEventListener('resize', function () {
    zbwResize();
    zbwInitStars();
    zbwInitFlights();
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
