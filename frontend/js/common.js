/* ============================================================
   云音乐 · 公共脚本 common.js
   学号：24001010511  姓名：张博文  编写时间：2026-12-07
   职责：SVG 图标库 / fetch 工具 / 顶部导航与底部标签注入 /
        全局迷你播放条（模拟播放）/ 图片占位回退 / toast
   纯原生 JavaScript，未使用 jQuery 等任何第三方库
   ============================================================ */
(function () {
  "use strict";

  /* ---------- SVG 图标库（内联 symbol，符合 SVG/base64 图标要求） ---------- */
  var ICONS = {
    menu: '<path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h12v2H3z"/>',
    search: '<path d="M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
    next: '<path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>',
    list: '<path d="M3 5h12v2H3zM3 11h12v2H3zM3 17h12v2H3zM19 5v9l4-2.5z"/>',
    heart: '<path d="M12 21s-7.5-4.9-10-9.1C.6 9 1.7 5.5 4.8 4.6c2-.6 3.9.2 5 1.9l2.2 3.3 2.2-3.3c1.1-1.7 3-2.5 5-1.9 3.1.9 4.2 4.4 2.8 7.3C19.5 16.1 12 21 12 21z"/>',
    heartLine: '<path d="M12 20.3 10.6 19C5.4 14.4 2 11.4 2 7.8 2 5 4.2 3 6.8 3c1.6 0 3.2.8 4.2 2l1 .9 1-.9c1-1.2 2.6-2 4.2-2C20 3 22 5 22 7.8c0 3.6-3.4 6.6-8.6 11.2L12 20.3zM6.8 5C5.2 5 4 6.3 4 7.9c0 2.8 2.8 5.4 7.3 9.5l.7.6.7-.6c4.5-4.1 7.3-6.7 7.3-9.5C20 6.3 18.8 5 17.2 5c-1.2 0-2.3.6-3 1.6l-1.4 1.9h-1.6L9.8 6.6C9.1 5.6 8 5 6.8 5z"/>',
    chart: '<path d="M5 20V10h3v10H5zm5.5 0V4h3v16h-3zM16 20v-7h3v7h-3z"/>',
    music: '<path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/>',
    cn: '<path d="M4 4h16v2H4zm2 5h12v2H9v8H7v-6H4v-2h9v-1H6V9zm8 0h4v2h-2l2 8h-2l-1.6-6.4L14 19h-2l2.2-8H13v-2h1z"/>',
    west: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.9 9h-3.4a15 15 0 0 0-1.2-5.4A8 8 0 0 1 19.9 11zM12 4.1c.9 1.2 1.9 3.7 2.1 6.9H9.9c.2-3.2 1.2-5.7 2.1-6.9zM6.7 5.6A15 15 0 0 1 8.5 11H5.1a8 8 0 0 1 1.6-5.4zM5.1 13h3.4a15 15 0 0 0 1.6 5.4A8 8 0 0 1 5.1 13zm6.9 6.9c-.9-1.2-1.9-3.7-2.1-6.9h4.2c-.2 3.2-1.2 5.7-2.1 6.9zm3.4-1.5a15 15 0 0 0 1.5-5.4h3.4a8 8 0 0 1-4.9 5.4z"/>',
    vip: '<path d="M4 18h16v2H4zm0-9 4 4 4-7 4 7 4-4v8H4z"/>',
    love: '<path d="M12 21s-7.5-4.9-10-9.1C.6 9 1.7 5.5 4.8 4.6c2-.6 3.9.2 5 1.9l2.2 3.3 2.2-3.3c1.1-1.7 3-2.5 5-1.9 3.1.9 4.2 4.4 2.8 7.3C19.5 16.1 12 21 12 21z"/>',
    rap: '<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z"/>',
    en: '<path d="M5 4h13v2.4H7.6v3.9h9.6V13H7.6v4.4h10.8V20H5z"/>',
    right: '<path d="m9 5 7 7-7 7-1.4-1.4L13.2 12 7.6 6.4z"/>',
    left: '<path d="m15 5-7 7 7 7 1.4-1.4L10.8 12l5.6-5.6z"/>',
    down: '<path d="M12 16 5 9l1.4-1.4L12 13.2l5.6-5.6L19 9z"/>',
    more: '<path d="M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
    back: '<path d="M15.5 4.9 14 3.4 5 12l9 8.6 1.5-1.5L7.8 12z"/>',
    home: '<path d="M12 3 2 12h3v9h6v-6h2v6h6v-9h3z"/>',
    fm: '<path d="M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm7.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM3 3l5 2M21 3l-5 2"/>',
    user: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z"/>',
    msg: '<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2z"/>',
    disc: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 8.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zm0-5.2a6.6 6.6 0 0 1 5.6 10.1A7 7 0 0 0 12 12a7 7 0 0 0-5.6 3.6A6.6 6.6 0 0 1 12 5.4z"/>',
    logo: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16z"/><path d="M10.7 7.1v6.1a2.1 2.1 0 1 0 1.4 2V9.2l3-.9V6.7l-4.4 1.4z"/>',
    clock: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6 4.2 2.5-.8 1.3L11 13V6h2v6.6z"/>',
    download: '<path d="M12 16 6 10l1.4-1.4L11 12V4h2v8l3.6-3.4L18 10zM4 18h16v2H4z"/>',
    cloud: '<path d="M12 12a4 4 0 1 0-3.9-4.8A5.5 5.5 0 0 0 7 17.9v-2a3.5 3.5 0 1 1 .7-6.9l.8 1.5 1.6-.5A2 2 0 1 1 14 10l1 .5.8-1.2a4 4 0 1 1 2.7 7.1H6a2 2 0 1 1 0-4h.3A5.5 5.5 0 0 1 12 12z"/>',
    dress: '<path d="M9 3 6 6l2 2v11h8V8l2-2-3-3-1 2h-4zM8 20h8v2H8z"/>',
    grid: '<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>',
    share: '<path d="M13 4v5C7 10 4 13 3 18c2.5-3.5 5.5-5 10-5v5l8-9-8-9z"/>',
    lock: '<path d="M12 2a5 5 0 0 0-5 5v3H5v12h14V10h-2V7a5 5 0 0 0-5-5zm3 8H9V7a3 3 0 1 1 6 0v3z"/>',
    scan: '<path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"/>',
    mic: '<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z"/>',
    camera: '<path d="M9 4 7.2 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4H9zm3 13a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/>',
    edit: '<path d="M3 17.2V21h3.8L17.9 9.9l-3.8-3.8L3 17.2zM20.7 7.1a1 1 0 0 0 0-1.4l-2.4-2.4a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8 1.8-1.8z"/>',
    trash: '<path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>',
    check: '<path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/>',
    qr: '<path d="M4 4h6v6H4zm2 2v2h2V6zm8-2h6v6h-6zm2 2v2h2V6zM4 14h6v6H4zm2 2v2h2v-2zm9-1h2v2h2v-2h-2v-2h-2zm-1 5h2v-2h-2zm4 0h2v-4h-2z"/>',
    medal: '<path d="M12 2 9 5h6zM8 6h8l1.5 6.5A5.6 5.6 0 0 1 12 22a5.6 5.6 0 0 1-5.5-9.5z"/>',
    head: '<path d="M12 3a9 9 0 0 0-9 9v7a2 2 0 0 0 2 2h3v-8H5v-1a7 7 0 0 1 14 0v1h-3v8h3a2 2 0 0 0 2-2v-7a9 9 0 0 0-9-9z"/>',
    plus: '<path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/>',
    note: '<path d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm5 15-3.5-3.5L9 12l2 2 4-4 1.4 1.4z"/>'
  };

  function injectSprite() {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" id="zbw511_icons">';
    for (var k in ICONS) {
      s += '<symbol id="zh-i-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + '</symbol>';
    }
    s += '</svg>';
    document.body.insertAdjacentHTML('afterbegin', s);
  }
  function icon(name, cls) {
    return '<svg class="zbw511-ic ' + (cls || '') + '" aria-hidden="true"><use href="#zh-i-' + name + '"></use></svg>';
  }

  /* ---------- fetch 工具（本地 mock 接口；file:// 直接打开时自动回退到 js/mock.js） ---------- */
  var mockPromise = null;
  function loadMock() {
    if (!mockPromise) {
      mockPromise = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'js/mock.js';
        s.onload = function () { resolve(window.ZH_MOCK || {}); };
        s.onerror = function () { reject(new Error('mock.js 加载失败')); };
        document.head.appendChild(s);
      });
    }
    return mockPromise;
  }
  function fetchJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('接口异常: ' + url + ' (' + r.status + ')');
      return r.json();
    }).catch(function () {
      return loadMock().then(function (m) {
        if (m && m[url]) return m[url];
        throw new Error('数据不可用: ' + url);
      });
    });
  }

  /* ---------- 图片占位回退：素材未就位时渲染渐变 SVG，不出现裂图 ---------- */
  function phDataURI(label) {
    var t = label || 'MUSIC';
    var h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
    var hue = h % 360;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="hsl(' + hue + ',45%,52%)"/>' +
      '<stop offset="1" stop-color="hsl(' + ((hue + 60) % 360) + ',55%,32%)"/>' +
      '</linearGradient></defs>' +
      '<rect width="300" height="300" fill="url(#g)"/>' +
      '<circle cx="150" cy="128" r="34" fill="rgba(255,255,255,.28)"/>' +
      '<path d="M144 112v32a10 10 0 1 1-6-9V118l18-5v22a10 10 0 1 1-6-9v-16z" fill="rgba(255,255,255,.85)"/>' +
      '<text x="150" y="216" font-family="sans-serif" font-size="20" fill="rgba(255,255,255,.9)" text-anchor="middle">' +
      esc(t.slice(0, 8)) + '</text>' +
      '<text x="150" y="244" font-family="sans-serif" font-size="12" fill="rgba(255,255,255,.55)" text-anchor="middle">图片占位 · 待替换</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function bindImg(el) {
    if (el.__zhPh) return;
    el.__zhPh = true;
    el.addEventListener('error', function () {
      el.src = phDataURI(el.getAttribute('data-ph') || (el.alt || '封面'));
    });
    /* 已经加载失败（complete 但 naturalWidth=0）的立即替换 */
    if (el.complete && el.naturalWidth === 0) {
      el.src = phDataURI(el.getAttribute('data-ph') || (el.alt || '封面'));
    }
  }
  function bindImgs(root) {
    (root || document).querySelectorAll('img').forEach(bindImg);
  }
  /* 监听动态插入的图片，自动绑定占位回退 */
  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.tagName === 'IMG') bindImg(n);
        if (n.querySelectorAll) bindImgs(n);
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('zbw511_toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'zbw511_toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-show'); }, 1800);
  }

  /* ---------- 本地合成音频（Web Audio API，真实出声，无外部音频文件） ----------
     按歌曲 id + 歌名生成固定旋律：不同歌曲音高、调式、速度不同；
     不依赖任何 mp3/CDN，浏览器首次点击后即可发声。 */
  var zbw511Audio = (function () {
    var ctx = null, master = null, timer = null, active = false;
    var nextTime = 0, step = 0, bpm = 100, seed = 1, scale = [], root = 196;
    var currentKey = '', live = [];
    function hash(str) {
      var h = 2166136261, i;
      for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }
    function ensure() {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.2;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* 忽略 */ } }
      return ctx;
    }
    function freq(deg, oct) {
      var len = scale.length, idx = ((deg % len) + len) % len;
      return root * Math.pow(2, (scale[idx] + 12 * oct) / 12);
    }
    function note(time, hz, dur, type, gain) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(gain, time + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o.connect(g);
      g.connect(master);
      o.start(time);
      o.stop(time + dur + 0.05);
      live.push(o);
      o.onended = function () {
        var i = live.indexOf(o);
        if (i > -1) live.splice(i, 1);
      };
    }
    /* 立即停掉所有已排程音符，确保暂停后不再有残响 */
    function killNotes() {
      live.forEach(function (o) {
        try { o.stop(); } catch (e) { /* 已停止 */ }
        try { o.disconnect(); } catch (e) { /* 已断开 */ }
      });
      live = [];
    }
    function schedule() {
      if (!active || !ctx) return;
      var eighth = 30 / bpm;
      while (nextTime < ctx.currentTime + 0.3) {
        var bar = Math.floor(step / 8) % 4;
        var bit = (seed >> (step % 24)) & 1;
        if (step % 2 === 0 || bit) {
          var deg = (seed >> ((step * 5) % 24)) & 7;
          note(nextTime, freq(deg + bar, 0), eighth * 0.85, 'triangle', 0.26);
        }
        if (step % 4 === 0) note(nextTime, freq([0, 5, 3, 4][bar], -1), eighth * 3.4, 'sine', 0.42);
        if (step % 8 === 0) {
          [0, 3, 5].forEach(function (c) {
            note(nextTime, freq(bar + c, 1), eighth * 4, 'sine', 0.11);
          });
        }
        step++;
        nextTime += eighth;
      }
    }
    function stopEngine() {
      active = false;
      if (timer) { clearInterval(timer); timer = null; }
      currentKey = '';
      killNotes();
      if (master && ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0.0001, ctx.currentTime);
      }
    }
    function key(id, name) { return String(id || 1) + '|' + String(name || ''); }
    function tryResume() {
      if (!ctx || ctx.state !== 'suspended') return;
      try {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function () { /* 等待用户手势 */ });
      } catch (e) { /* 忽略 */ }
    }
    function silence() {
      if (master && ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0.0001, ctx.currentTime);
      }
    }
    function unsilence() {
      if (master && ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0.2, ctx.currentTime);
      }
    }
    return {
      play: function (id, name) {
        if (!ensure()) return;
        var k = key(id, name);
        if (k === currentKey && active) {
          tryResume();
          unsilence();
          return;
        }
        if (active) stopEngine();
        currentKey = k;
        seed = hash(k);
        bpm = 92 + (seed % 46);
        scale = ((seed >> 3) & 1) ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
        root = 196 * Math.pow(2, ((seed >> 7) % 12) / 12);
        active = true;
        step = 0;
        nextTime = ctx.currentTime + 0.06;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(0.2, ctx.currentTime);
        schedule();
        timer = setInterval(schedule, 120);
        console.log('[zbw511] 合成音频开始播放：' + name + '（' + bpm + ' BPM）');
      },
      pause: function () {
        if (!ctx) return;
        killNotes();
        silence();
        if (ctx.state === 'running') ctx.suspend();
        console.log('[zbw511] 合成音频已暂停（' + ctx.state + '）');
        setTimeout(function () {
          console.log('[zbw511] 暂停后音频状态：' + ctx.state);
        }, 150);
      },
      resume: function () {
        if (!ctx) return;
        tryResume();
        unsilence();
      },
      stop: stopEngine,
      same: function (id, name) { return currentKey === key(id, name); },
      isOn: function () { return !!(active && ctx && ctx.state === 'running'); }
    };
  })();
  /* 同时挂到 window，供 page.js 播放页直接调用 */
  window.zbw511Audio = zbw511Audio;

  /* ---------- 全局播放状态（跨页面用 localStorage 模拟） ---------- */
  var PB_KEY = 'zbw511_pb_state';
  var HIS_KEY = 'zbw511_play_history';
  function pbGet() {
    try { return JSON.parse(localStorage.getItem(PB_KEY)) || {}; } catch (e) { return {}; }
  }
  function pbSet(s) { localStorage.setItem(PB_KEY, JSON.stringify(s)); }
  /* 播放历史（心动模式据此判断喜好，最多 30 条） */
  function histAdd(song) {
    try {
      var list = JSON.parse(localStorage.getItem(HIS_KEY) || '[]');
      list = list.filter(function (x) { return x.name !== song.name; });
      list.unshift({ id: song.id || 0, name: song.name, artist: song.artist });
      localStorage.setItem(HIS_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (e) { /* 隐私模式忽略 */ }
  }
  /* 设置当前播放歌曲（各页面点击歌曲时调用，同时启动本地合成音频） */
  function pbPlay(song) {
    var s = pbGet();
    s.name = song.name; s.artist = song.artist; s.cover = song.img || song.cover;
    s.playing = true; s.t = song.t || 0; s.dur = song.dur || 228; s.at = Date.now();
    if (song.id) s.id = song.id;
    pbSet(s);
    histAdd(song);
    zbw511Audio.play(s.id, s.name);
    return s;
  }
  function pbCurrent() {
    var s = pbGet();
    if (!s.name) { return { name: '日不落', artist: '蔡依林', cover: 'images/covers/nowplaying.jpg', playing: false, t: 0, dur: 228 }; }
    if (s.playing) { s.t = Math.min(s.dur, (s.t || 0) + (Date.now() - (s.at || Date.now())) / 1000); }
    return s;
  }
  /* 暂停当前歌曲（播放页暂停时同步本地状态） */
  function pbPause() {
    var s = pbGet();
    if (s.name) { s.playing = false; s.at = Date.now(); pbSet(s); }
    zbw511Audio.pause();
    return s;
  }

  /* ---------- 顶部导航注入（首页/音乐页共用） ---------- */
  var NAVTABS = [
    { t: '心动', href: '#' }, { t: '推荐', href: 'index.html' }, { t: '音乐', href: 'music.html' },
    { t: '播客', href: '#' }, { t: '听书', href: '#' }, { t: '福利', href: '#' }
  ];
  function buildTopnav(active) {
    var h = '<header class="zbw511_nav" id="zbw511_topnav">';
    h += '<button class="zbw511_navbtn" id="zbw511_navmenu" aria-label="菜单">' + icon('menu') + '</button>';
    h += '<nav class="zbw511_nav__tabs" id="zbw511_navtabs">';
    NAVTABS.forEach(function (x) {
      h += '<a class="zbw511_nav__tab' + (x.t === active ? ' is-on' : '') + '" href="' + x.href + '">' + x.t + '</a>';
    });
    h += '</nav>';
    h += '<a href="search.html" aria-label="搜索">' + icon('search') + '</a></header>';
    return h;
  }

  /* ---------- 底部标签注入 ---------- */
  var TABS = [
    { t: '音乐', icon: 'logo', href: 'index.html', key: 'home' },
    { t: '搜索', icon: 'search', href: 'search.html', key: 'search' },
    { t: '状态', icon: 'msg', href: '#', key: 'msg', dot: true },
    { t: '我的', icon: 'user', href: 'mine.html', key: 'mine' }
  ];
  function buildTabbar(active, userAvatar) {
    var h = '<footer id="zbw511_footer">';
    TABS.forEach(function (x) {
      var inner = icon(x.icon);
      if (x.key === 'msg' && userAvatar) {
        inner = '<img src="' + userAvatar + '" data-ph="我" alt="消息" style="width:26px;height:26px;border-radius:50%">';
      }
      h += '<a class="zbw511_tab' + (x.key === active ? ' is-on' : '') + '" href="' + x.href + '" title="' + x.t + '"' + (x.key === 'msg' ? ' data-zh="msgtab"' : '') + '>' +
        inner + (x.dot && !userAvatar ? '<i class="zbw511_tab__dot"></i>' : '') + '</a>';
    });
    return h + '</footer>';
  }

  /* ---------- 迷你播放条注入 + 模拟播放 ---------- */
  /* 播放页链接统一带歌曲 id（默认日不落 id=1），避免裸 player.html */
  function zbw511PbHref() {
    var s = pbCurrent();
    return 'player.html?id=' + encodeURIComponent(s && s.id ? s.id : 1);
  }
  function buildPlayerbar() {
    var s = pbCurrent();
    var h = '<div id="zbw511_playerbar">' +
      '<a class="zbw511_pb__img' + (s.playing ? ' is-spin' : '') + '" id="zbw511_pbimg" href="' + zbw511PbHref() + '"><img src="' + esc(s.cover) + '" data-ph="' + esc(s.name) + '" alt="' + esc(s.name) + '"></a>' +
      '<div class="zbw511_pb__info" id="zbw511_pbinfo"><div class="zbw511_pb__name">' + esc(s.name) + ' - ' + esc(s.artist) + '</div>' +
      '<div class="zbw511_pb__bar"><i class="zbw511_pb__prog" id="zbw511_pbprog"></i></div></div>' +
      '<button class="zbw511_pb__btn" id="zbw511_pbplay" aria-label="播放/暂停">' + icon(s.playing ? 'pause' : 'play') + '</button>' +
      '<a class="zbw511_pb__btn" id="zbw511_pblist" href="' + zbw511PbHref() + '" aria-label="播放列表">' + icon('list') + '</a></div>';
    return h;
  }
  function initPlayerbar() {
    var bar = document.getElementById('zbw511_playerbar');
    if (!bar) return;
    var btn = document.getElementById('zbw511_pbplay');
    var img = document.getElementById('zbw511_pbimg');
    var list = document.getElementById('zbw511_pblist');
    var prog = document.getElementById('zbw511_pbprog');
    var s = pbCurrent();
    function render() {
      prog.style.width = Math.min(100, (s.t / s.dur) * 100) + '%';
      btn.innerHTML = icon(s.playing ? 'pause' : 'play');
      img.classList.toggle('is-spin', !!s.playing);
    }
    render();
    btn.addEventListener('click', function () {
      s.playing = !s.playing;
      s.at = Date.now();
      pbSet(s); render();
      if (s.playing) {
        if (zbw511Audio.same(s.id, s.name)) zbw511Audio.resume();
        else zbw511Audio.play(s.id, s.name);
      } else zbw511Audio.pause();
      toast(s.playing ? '正在播放：' + s.name : '已暂停');
    });
    setInterval(function () {
      var cur = pbCurrent();
      if (cur.name !== s.name) { s = cur; img.querySelector('img').src = s.cover; img.href = zbw511PbHref(); bar.querySelector('.zbw511_pb__name').textContent = s.name + ' - ' + s.artist; if (list) list.href = zbw511PbHref(); }
      s = cur; render();
    }, 500);
    document.getElementById('zbw511_pbinfo').addEventListener('click', function () {
      location.href = zbw511PbHref();
    });
  }

  /* ---------- 页面骨架自动装配 ----------
     body 属性：data-nav="推荐|音乐" data-tab="home|search|msg|mine" data-pb="1" */
  function scaffold() {
    injectSprite();
    var b = document.body;
    var app = document.getElementById('zbw511_app') || b;
    if (b.dataset.nav) app.insertAdjacentHTML('afterbegin', buildTopnav(b.dataset.nav));
    if (b.dataset.tab) app.insertAdjacentHTML('beforeend', buildTabbar(b.dataset.tab, b.dataset.tabuser ? 'images/avatars/me.jpg' : ''));
    if (b.dataset.pb) app.insertAdjacentHTML('beforeend', buildPlayerbar());
    if (b.dataset.nav) {
      var m = document.getElementById('zbw511_navmenu');
      if (m) m.addEventListener('click', function () { toast('侧边栏（抽屉）为演示占位'); });
      document.querySelectorAll('.zbw511_nav__tab').forEach(function (a) {
        if (a.getAttribute('href') === '#') a.addEventListener('click', function (e) { e.preventDefault(); toast('「' + a.textContent + '」频道为扩展页，本项目聚焦音乐模块'); });
      });
    }
    document.querySelectorAll('[data-zh="msgtab"]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); toast('消息中心：暂无新消息（演示）'); });
    });
    /* 浏览器自动播放限制：首次点击/按键时启动或恢复真实音频 */
    function zbw511UnlockAudio() {
      var zbw511St = pbGet();
      if (zbw511St && zbw511St.playing && zbw511St.name) {
        if (zbw511Audio.same(zbw511St.id, zbw511St.name)) zbw511Audio.resume();
        else zbw511Audio.play(zbw511St.id, zbw511St.name);
      }
      document.removeEventListener('pointerdown', zbw511UnlockAudio);
      document.removeEventListener('keydown', zbw511UnlockAudio);
    }
    document.addEventListener('pointerdown', zbw511UnlockAudio);
    document.addEventListener('keydown', zbw511UnlockAudio);
    /* 多标签页同步：任一标签页暂停，其他标签页立即静音 */
    window.addEventListener('storage', function (e) {
      if (e.key !== PB_KEY) return;
      var zbw511St = pbGet();
      if (!zbw511St.playing) zbw511Audio.pause();
    });
    initPlayerbar();
    bindImgs(document);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scaffold);
  } else { scaffold(); }

  /* 对外暴露 */
  window.ZH = {
    icon: icon, fetchJSON: fetchJSON, esc: esc, toast: toast,
    bindImgs: bindImgs, phDataURI: phDataURI,
    pbPlay: pbPlay, pbPause: pbPause, pbCurrent: pbCurrent, audio: zbw511Audio,
    fmt: function (n) { return n >= 10000 ? (n / 10000).toFixed(1) + '万' : n; }
  };
})();
