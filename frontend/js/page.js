/* ============================================================
   云音乐 · 页面交互脚本 page.js
   学号：24001010511  姓名：张博文  编写时间：2026-12-07
   按 body[data-page] 分发各页面逻辑（全部原生 JS）
   前台 5 页按截图 1:1 还原：推荐/音乐/搜索/我的/我的资料
   ============================================================ */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- T6：本地存储（搜索历史 / 红心收藏） ---------- */
  var ZBW511_HIS_KEY = 'zbw511_search_history';
  var ZBW511_FAV_KEY = 'zbw511_favorites';
  function zbw511ReadLS(key) {
    try { var v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function zbw511WriteLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 隐私模式忽略 */ }
  }
  /* 搜索历史：去重置顶，最多 10 条 */
  function zbw511HistAdd(kw) {
    kw = String(kw || '').trim();
    if (!kw) return;
    var list = zbw511ReadLS(ZBW511_HIS_KEY).filter(function (x) { return x !== kw; });
    list.unshift(kw);
    zbw511WriteLS(ZBW511_HIS_KEY, list.slice(0, 10));
  }
  function zbw511HistClear() {
    try { localStorage.removeItem(ZBW511_HIS_KEY); } catch (e) { /* 忽略 */ }
  }
  /* 红心收藏：是否已收藏 */
  function zbw511FavHas(id) {
    if (id === undefined || id === null || id === '') return false;
    return zbw511ReadLS(ZBW511_FAV_KEY).some(function (x) { return String(x.id) === String(id); });
  }
  /* 红心收藏：切换并返回切换后的收藏状态 */
  function zbw511FavToggle(song) {
    if (!song || song.id === undefined || song.id === null || song.id === '') return false;
    var list = zbw511ReadLS(ZBW511_FAV_KEY), idx = -1;
    list.forEach(function (x, i) { if (String(x.id) === String(song.id)) idx = i; });
    if (idx > -1) {
      list.splice(idx, 1);
      zbw511WriteLS(ZBW511_FAV_KEY, list);
      return false;
    }
    list.unshift({ id: song.id, name: song.name || '', artist: song.artist || '', img: song.img || '', at: Date.now() });
    zbw511WriteLS(ZBW511_FAV_KEY, list.slice(0, 100));
    return true;
  }

  /* 通用：歌曲点击 → 写入全局播放状态 */
  function playSong(song) {
    ZH.pbPlay(song);
    ZH.toast('开始播放：' + song.name + ' - ' + song.artist);
  }

  /* 通用：歌曲链接（有 id 走播放页 URL 传参，否则回退歌单页） */
  function songHref(s) {
    return s && s.id ? 'player.html?id=' + encodeURIComponent(s.id) : 'playlist.html?id=pl2026cn';
  }

  /* 通用：歌曲行 HTML */
  function songRowHTML(s, i, opts) {
    opts = opts || {};
    var idx = opts.index ? '<span class="zbw511_song__idx' + (i < 3 ? ' is-top' : '') + '">' + (i + 1) + '</span>' : '';
    var chip = s.tag ? '<span class="zbw511_chip ' + (s.tagType === 'heart' ? 'zbw511_chip--heart' : s.tagType === 'vip' ? 'zbw511_chip--gray' : s.tagType === 'red' ? 'zbw511_chip--fill' : '') + '">' +
      (s.tagType === 'heart' ? ZH.icon('heart', 'zbw511-ic--sm') : '') + ZH.esc(s.tag) + '</span>' : '';
    /* 红心状态从 localStorage 恢复：已收藏则实心并 +1（data-likes 始终存基数） */
    var zbw511Liked = opts.like ? zbw511FavHas(s.id) : false;
    var zbw511LikeBase = s.likeCount || 0;
    var right = opts.like ? '<button class="zbw511_like' + (zbw511Liked ? ' is-on' : '') + '" data-likes="' + zbw511LikeBase + '">' +
      ZH.icon(zbw511Liked ? 'heart' : 'heartLine') + '<span>' + ZH.fmt(zbw511LikeBase + (zbw511Liked ? 1 : 0)) + '</span></button>'
      : '<button class="zbw511_song__play" data-play>' + ZH.icon('play') + '</button>';
    return '<li class="zbw511_song zbw511-fadein" data-id="' + (s.id || '') + '" style="animation-delay:' + Math.min(i * 40, 400) + 'ms">' + idx +
      '<a class="zbw511_song__img" href="' + songHref(s) + '"><img src="' + ZH.esc(s.img) + '" data-ph="' + ZH.esc(s.name) + '" alt="' + ZH.esc(s.name) + '"></a>' +
      '<div class="zbw511_song__body"><div class="zbw511_song__name">' + ZH.esc(s.name) + '</div>' +
      '<div class="zbw511_song__sub">' + chip + '<span>' + ZH.esc(s.artist || s.sub || '') + '</span></div></div>' + right + '</li>';
  }
  function bindSongRow(root) {
    root.addEventListener('click', function (e) {
      var li = e.target.closest('.zbw511_song');
      if (!li) return;
      var name = $('.zbw511_song__name', li).textContent;
      var artist = ($('.zbw511_song__sub span', li) || {}).textContent || '';
      var img = ($('.zbw511_song__img img', li) || {}).getAttribute('src');
      var likeBtn = e.target.closest('.zbw511_like');
      if (likeBtn) { toggleLike(likeBtn, { id: li.dataset.id, name: name, artist: artist, img: img }); return; }
      if (e.target.closest('a')) return;
      playSong({ id: +li.dataset.id || undefined, name: name, artist: artist, img: img });
      $$('.zbw511_song__name', root).forEach(function (n) { n.classList.remove('is-play'); });
      var cur = $('.zbw511_song__name', li); if (cur) cur.classList.add('is-play');
    });
  }
  /* 点赞心跳动画；传 song 时同步写入 localStorage（刷新后可恢复） */
  function toggleLike(btn, song) {
    var on;
    if (song && song.id !== undefined && song.id !== null && song.id !== '') {
      on = zbw511FavToggle(song);
    } else {
      on = !btn.classList.contains('is-on');
    }
    btn.classList.toggle('is-on', on);
    btn.classList.remove('is-beat'); void btn.offsetWidth; btn.classList.add('is-beat');
    var zbw511Base = +btn.dataset.likes || 0;
    btn.innerHTML = ZH.icon(on ? 'heart' : 'heartLine') + '<span>' + ZH.fmt(zbw511Base + (on ? 1 : 0)) + '</span>';
    btn.classList.add('zbw511_like');
    ZH.toast(on ? '已添加到我喜欢' : '已取消红心');
  }

  /* ================= 首页 index：推荐界面 1:1 ================= */
  function pageHome() {
    /* 本地 home.json 提供静态结构（竖版卡/签名照）；推荐歌曲走接口 /api/song/list */
    ZH.fetchJSON('data/home.json').then(function (base) {
      var d = base;
      zbw511API.getData('/song/list?category=hot&size=3').then(function (res) {
        if (res.code === 0 && res.data && res.data.list && res.data.list.length) {
          d.recommends = res.data.list.map(function (s) {
            return { id: s.id, img: s.img, name: s.name, artist: s.artist, tag: s.tag, tagType: s.tagType };
          });
          console.log('[zbw511] 首页推荐歌曲来自接口 /api/song/list，共 ' + res.data.total + ' 首可选');
        } else {
          console.log('[zbw511] 首页推荐歌曲使用本地兜底数据');
        }
        renderHome(d);
      });
    }).catch(function (err) { ZH.toast(err.message + '（请用本地服务器打开）'); });
  }
  /* 横向卡片行：鼠标拖拽 + 纵向滚轮左右滑动（触屏走原生惯性滚动） */
  function zbw511DragScroll(zbw511El) {
    if (!zbw511El) return;
    var zbw511Down = false, zbw511StartX = 0, zbw511StartLeft = 0, zbw511Moved = false;
    zbw511El.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      zbw511Down = true; zbw511Moved = false;
      zbw511StartX = e.clientX; zbw511StartLeft = zbw511El.scrollLeft;
      zbw511El.classList.add('is-drag');
    });
    document.addEventListener('mousemove', function (e) {
      if (!zbw511Down) return;
      var zbw511Delta = e.clientX - zbw511StartX;
      if (Math.abs(zbw511Delta) > 5) zbw511Moved = true;
      zbw511El.scrollLeft = zbw511StartLeft - zbw511Delta;
    });
    document.addEventListener('mouseup', function () {
      zbw511Down = false; zbw511El.classList.remove('is-drag');
    });
    /* 拖拽结束误触发链接时拦截 */
    zbw511El.addEventListener('click', function (e) {
      if (!zbw511Moved) return;
      e.preventDefault(); e.stopPropagation(); zbw511Moved = false;
    }, true);
    zbw511El.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      zbw511El.scrollLeft += e.deltaY;
      e.preventDefault();
    }, { passive: false });
  }

  function renderHome(d) {
      /* 三张竖版大卡：整卡截图 1:1（文字与渐变已含在图内）；链接带歌单 id */
      var zbw511VcardIds = ['pl2026cn', 'plradar', 'pljazz'];
      $('#zbw511_vcards').innerHTML = d.vcards.map(function (c, i) {
        /* 第一张进入每日推荐；第二张为心动模式（按喜好直接播放）；第三张进入歌单 */
        var zbw511Href = i === 0 ? 'daily.html' : (i === 1 ? 'player.html?heart=1' : 'playlist.html?id=' + zbw511VcardIds[i]);
        /* 原图不含文字的卡片（如听点灵感）用 overlay 标记，由页面叠加标题与副标题 */
        var zbw511Mask = c.overlay
          ? '<div class="zbw511_vcard__mask"><div class="zbw511_vcard__title">' + ZH.esc(c.title) + '</div><div class="zbw511_vcard__sub">' + ZH.esc(c.sub) + '</div></div>'
          : '';
        return '<a class="zbw511_vcard"' + (i === 1 ? ' data-heart="1"' : '') + ' href="' + zbw511Href + '"><img src="' + ZH.esc(c.img) + '" data-ph="' + ZH.esc(c.title) + '" alt="' + ZH.esc(c.title) + '">' + zbw511Mask + '</a>';
      }).join('');
      /* 心动模式：按喜好直接播放（不新增页面） */
      $('#zbw511_vcards').addEventListener('click', function (e) {
        var zbw511Heart = e.target.closest('[data-heart]');
        if (!zbw511Heart) return;
        e.preventDefault();
        zbw511HeartPlay();
      });
      zbw511DragScroll($('#zbw511_vcards'));
      /* 根据你喜爱的歌曲推荐：3 行 */
      var rec = $('#zbw511_recs');
      rec.innerHTML = d.recommends.map(function (s, i) { return songRowHTML(s, i, {}); }).join('');
      bindSongRow(rec);
      /* 赢说唱巅峰 Rapper 签名照：大图 */
      $('#zbw511_poster').innerHTML = '<a href="playlist.html?id=plrap2026"><img src="' + ZH.esc(d.poster.img) + '" data-ph="签名照" alt="' + ZH.esc(d.poster.title) + '"></a>';
      $('#zbw511_home_skeleton').remove();
  }

  /* ================= 音乐频道页 music：音乐界面 1:1 ================= */
  function pageMusic() {
    ZH.fetchJSON('data/music.json').then(function (d) {
      /* --- 效果1：轮播自动播放 + 触摸滑动 + 指示点 + 新碟首发角标 --- */
      var zbw511BannerIds = ['pl2026cn', 'plrap2026', 'plradar', 'pljazz', 'pl2026cn'];
      var track = $('#zbw511_btrack'), dots = $('#zbw511_bdots');
      track.innerHTML = d.banners.map(function (b, i) {
        return '<a class="zbw511_banner__item" href="playlist.html?id=' + zbw511BannerIds[i % zbw511BannerIds.length] + '"><img src="' + ZH.esc(b.img) + '" data-ph="' + ZH.esc(b.title) + '" alt="' + ZH.esc(b.title) + '"></a>';
      }).join('');
      dots.innerHTML = d.banners.map(function (_, i) {
        return '<i class="zbw511_banner__dot' + (i === 0 ? ' is-on' : '') + '"></i>';
      }).join('');
      var cur = 0, N = d.banners.length, timer;
      function go(i) {
        cur = (i + N) % N;
        track.style.transform = 'translateX(-' + cur * 100 + '%)';
        $$('.zbw511_banner__dot', dots).forEach(function (x, j) { x.classList.toggle('is-on', j === cur); });
      }
      function auto() { timer = setInterval(function () { go(cur + 1); }, 3500); }
      auto();
      $('#zbw511_banner').addEventListener('mouseenter', function () { clearInterval(timer); });
      $('#zbw511_banner').addEventListener('mouseleave', auto);
      var sx = null;
      $('#zbw511_banner').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
      $('#zbw511_banner').addEventListener('touchend', function (e) {
        if (sx === null) return;
        var dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 30) go(cur + (dx < 0 ? 1 : -1));
        sx = null;
      });

      /* --- 宫格：排行榜/歌单/华语/原创 · VIP/情歌/说唱/欧美 --- */
      $('#zbw511_grid').innerHTML = d.grid.map(function (g) {
        return '<a class="zbw511_grid__cell" href="' + g.href + '">' + ZH.icon(g.icon === 'top100' ? 'chart' : g.icon, 'zbw511-ic--sm') + ZH.esc(g.name) + '</a>';
      }).join('');

      /* --- 效果2：甄选歌单横向滚动吸附（接口 /api/playlist/list，失败回退本地）+ 点击播放 --- */
      zbw511API.getData('/playlist/list').then(function (res) {
        var zbw511Playlists = d.playlists;
        if (res.code === 0 && res.data && res.data.list && res.data.list.length) {
          zbw511Playlists = res.data.list.map(function (p) {
            return { id: p.id, img: p.cover, name: p.name, plays: p.plays };
          });
        }
        $('#zbw511_pls').innerHTML = zbw511Playlists.map(function (p) {
          var zbw511Href = p.id ? 'playlist.html?id=' + encodeURIComponent(p.id) : 'playlist.html?id=pl2026cn';
          return '<div class="zbw511_plcard"><div class="zbw511_plcard__img"><a href="' + zbw511Href + '"><img src="' + ZH.esc(p.img) + '" data-ph="歌单" alt=""></a>' +
            '<span class="zbw511_plcard__badge">' + ZH.icon('head', 'zbw511-ic--sm') + ZH.esc(p.plays) + '</span>' +
            '<button class="zbw511_plcard__play" data-play>' + ZH.icon('play', 'zbw511-ic--sm') + '</button></div>' +
            '<div class="zbw511_plcard__name">' + ZH.esc(p.name) + '</div></div>';
        }).join('');
        $('#zbw511_pls').addEventListener('click', function (e) {
          var b = e.target.closest('[data-play]'); if (!b) return;
          var card = b.closest('.zbw511_plcard');
          playSong({ name: $('.zbw511_plcard__name', card).textContent, artist: '歌单随机播放', img: $('img', card).getAttribute('src') });
        });
        /* --- 新歌新碟：接口 /api/song/list?category=new，失败回退本地 --- */
        return zbw511API.getData('/song/list?category=new&size=3');
      }).then(function (res) {
        var zbw511Newsongs = d.newsongs;
        if (res.code === 0 && res.data && res.data.list && res.data.list.length) {
          zbw511Newsongs = res.data.list;
        }
        var ns = $('#zbw511_news');
        ns.innerHTML = zbw511Newsongs.map(function (s, i) {
          var zbw511Item = { id: s.id, img: s.img, name: s.name, artist: s.artist || s.sub, tag: s.tag, tagType: s.tagType };
          return songRowHTML(zbw511Item, i, {});
        }).join('');
        bindSongRow(ns);
        $('#zbw511_music_skeleton').remove();
      });
    }).catch(function (err) { ZH.toast(err.message); });
  }

  /* ================= 榜单页 chart ================= */
  function pageChart() {
    var data, curId = 'hot';
    /* 榜单数据走接口 /api/chart/list，接口不可用时回退本地 JSON */
    zbw511API.getData('/chart/list', 'data/chart.json').then(function (res) {
      var d = res.data;
      data = d.charts;
      /* --- 榜单 tab 切换 + 列表重渲染 --- */
      var tabs = $('#zbw511_ctabs');
      tabs.innerHTML = data.map(function (c) {
        return '<button class="zbw511_tabs2__item' + (c.id === curId ? ' is-on' : '') + '" data-id="' + c.id + '">' + ZH.esc(c.name) + '</button>';
      }).join('');
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('.zbw511_tabs2__item'); if (!b) return;
        curId = b.dataset.id;
        $$('.zbw511_tabs2__item', tabs).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        render();
      });
      render();
      function render() {
        var c = data.filter(function (x) { return x.id === curId; })[0];
        var zbw511First = c.songs[0] || {};
        var zbw511PlayHref = zbw511First.id ? 'player.html?id=' + encodeURIComponent(zbw511First.id) : 'player.html?id=1';
        $('#zbw511_chead').innerHTML = '<div class="zbw511_plhead"><div class="zbw511_plhead__img"><img src="' + ZH.esc(c.cover) + '" data-ph="' + ZH.esc(c.name) + '" alt="">' +
          '<span class="zbw511_plhead__plays">' + ZH.icon('head', 'zbw511-ic--sm') + ZH.esc(c.plays || '982.4万') + '</span></div>' +
          '<div style="flex:1"><div class="zbw511_plhead__title">' + ZH.esc(c.name) + '</div>' +
          '<div class="zbw511_plhead__desc">' + ZH.esc(c.desc) + '</div>' +
          '<div class="zbw511_plhead__acts"><a class="zbw511_btn zbw511-btn--red" href="' + zbw511PlayHref + '" id="zbw511_cplayall">' + ZH.icon('play', 'zbw511-ic--sm') + '全部播放</a>' +
          '<span class="zbw511_btn zbw511-btn--gray">收藏</span></div></div></div>';
        $('#zbw511_cplayall').addEventListener('click', function (e) {
          playSong({ id: zbw511First.id, name: zbw511First.name, artist: zbw511First.artist, img: zbw511First.img });
        });
        var list = $('#zbw511_clist');
        list.innerHTML = c.songs.map(function (s, i) {
          s.tag = s.mv ? 'MV' : ''; s.tagType = 'gray';
          return songRowHTML(s, i, { index: true, like: true });
        }).join('');
        bindSongRow(list);
        $$('.zbw511_song', list).forEach(function (li, i) {
          li.style.animationDelay = i * 35 + 'ms';
        });
      }
      $('#zbw511_chart_skeleton').remove();
    }).catch(function (err) { ZH.toast(err.message); });
  }

  /* ================= 歌单页 playlist：URL 传参 ?id= + 接口 ================= */
  function pagePlaylist() {
    /* URLSearchParams 解析 id；无 id 时回退本地默认歌单 */
    var zbw511Query = new URLSearchParams(location.search);
    var zbw511PlId = zbw511Query.get('id');
    Promise.all([
      ZH.fetchJSON('data/playlist.json'),
      zbw511PlId
        ? zbw511API.getData('/playlist/detail?id=' + encodeURIComponent(zbw511PlId))
        : Promise.resolve({ code: -1, msg: '未传 id', data: null })
    ]).then(function (zbw511Results) {
      var zbw511Local = zbw511Results[0];
      var zbw511Res = zbw511Results[1];
      var p, zbw511Songs;
      if (zbw511Res.code === 0 && zbw511Res.data && zbw511Res.data.playlist) {
        p = zbw511Res.data.playlist;
        zbw511Songs = zbw511Res.data.songs;
      } else {
        /* 兜底：本地歌单数据 */
        if (zbw511PlId) ZH.toast('歌单「' + zbw511PlId + '」加载失败，已展示默认歌单');
        p = zbw511Local.playlist;
        zbw511Songs = zbw511Local.songs;
      }
      document.title = p.name + '-24001010511-张博文';
      $('#zbw511_pl_head').innerHTML =
        '<div class="zbw511_plhead__img"><img src="' + ZH.esc(p.cover) + '" data-ph="歌单封面" alt="">' +
        '<span class="zbw511_plhead__plays">' + ZH.icon('head', 'zbw511-ic--sm') + ZH.esc(p.plays) + '</span></div>' +
        '<div style="flex:1;min-width:0"><div class="zbw511_plhead__title">' + ZH.esc(p.name) + '</div>' +
        '<div class="zbw511_plhead__desc">' + ZH.esc(p.desc) + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:8px">' + (p.tags || []).map(function (t) { return '<span class="zbw511_chip zbw511_chip--gray">' + ZH.esc(t) + '</span>'; }).join('') + '</div>' +
        '<div class="zbw511_plhead__acts"><a class="zbw511_btn zbw511-btn--red" href="' + (zbw511Songs[0] && zbw511Songs[0].id ? 'player.html?id=' + zbw511Songs[0].id : 'player.html?id=1') + '">' + ZH.icon('play', 'zbw511-ic--sm') + '播放全部</a>' +
        '<button class="zbw511_btn" id="zbw511_plcollect">' + ZH.icon('plus', 'zbw511-ic--sm') + '收藏 ' + ZH.fmt(p.likeCount) + '</button></div></div>';
      /* --- 收藏按钮状态切换 --- */
      var col = $('#zbw511_plcollect'), on = false;
      col.addEventListener('click', function () {
        on = !on;
        col.innerHTML = ZH.icon(on ? 'check' : 'plus', 'zbw511-ic--sm') + (on ? '已收藏' : '收藏') + ' ' + ZH.fmt(p.likeCount + (on ? 1 : 0));
        col.classList.toggle('zbw511-btn--gray', on);
        ZH.toast(on ? '已收藏歌单' : '已取消收藏');
      });
      var list = $('#zbw511_plist');
      list.innerHTML = zbw511Songs.map(function (s, i) {
        s.tag = s.tag || (s.duration ? '' : '');
        s.tagType = s.tagType || 'vip';
        return songRowHTML(s, i, { index: true, like: true });
      }).join('');
      bindSongRow(list);
      /* 评论仍取本地演示数据（评论不在本次接口范围） */
      $('#zbw511_cmts').innerHTML = zbw511Local.comments.map(function (c) {
        return '<li class="zbw511_song"><a class="zbw511_song__img" href="#" style="border-radius:50%"><img src="' + ZH.esc(c.avatar) + '" data-ph="用户" alt="" style="border-radius:50%"></a>' +
          '<div class="zbw511_song__body"><div class="zbw511_song__name" style="font-size:13px;color:#9a9a9a">' + ZH.esc(c.user) + '</div>' +
          '<div class="zbw511_song__sub" style="color:#2b2b2b;font-size:14px;white-space:normal">' + ZH.esc(c.text) + '</div></div>' +
          '<button class="zbw511_like" data-likes="' + c.likes + '">' + ZH.icon('heartLine') + '<span>' + ZH.fmt(c.likes) + '</span></button></li>';
      }).join('');
      $('#zbw511_cmts').addEventListener('click', function (e) {
        var b = e.target.closest('.zbw511_like'); if (b) toggleLike(b);
      });
      $('#zbw511_pl_skeleton').remove();
    }).catch(function (err) { ZH.toast(err.message); });
  }

  /* ================= 播放页 player ================= */
  function pagePlayer() {
    /* URLSearchParams 解析歌曲 id；无 id / 不存在时回退默认歌曲 */
    var zbw511Query = new URLSearchParams(location.search);
    var zbw511SongId = zbw511Query.get('id');
    var zbw511HeartMode = zbw511Query.get('heart') === '1';
    var d, s, raf, playing = false, t = 0;

    /* "03:48" → 228 秒 */
    function zbw511ToSeconds(zbw511Duration, zbw511Default) {
      if (typeof zbw511Duration === "number") return zbw511Duration;
      if (!zbw511Duration || zbw511Duration.indexOf(":") === -1) return zbw511Default || 228;
      var zbw511Parts = zbw511Duration.split(":");
      return parseInt(zbw511Parts[0], 10) * 60 + parseInt(zbw511Parts[1], 10);
    }
    /* 歌词字段（JSON 字符串）→ 数组 */
    function zbw511ParseLyrics(zbw511Raw) {
      if (!zbw511Raw) return [];
      if (typeof zbw511Raw === "string") {
        try { return JSON.parse(zbw511Raw) || []; } catch (e) { return []; }
      }
      return zbw511Raw;
    }

    Promise.all([
      ZH.fetchJSON('data/player.json'),
      zbw511SongId ? zbw511API.getData('/song/detail?id=' + encodeURIComponent(zbw511SongId)) : Promise.resolve({ code: -1, data: null })
    ]).then(function (zbw511Results) {
      var zbw511Local = zbw511Results[0];
      var zbw511Detail = zbw511Results[1];
      var zbw511Song, zbw511Lyrics;
      if (zbw511Detail.code === 0 && zbw511Detail.data && zbw511Detail.data.song) {
        zbw511Song = zbw511Detail.data.song;
        zbw511Lyrics = zbw511ParseLyrics(zbw511Song.lyrics);
        if (!zbw511Lyrics.length) {
          console.log('[zbw511] 歌曲「' + zbw511Song.name + '」暂无歌词数据，展示暂无歌词');
        }
      } else {
        if (zbw511SongId) ZH.toast('歌曲「' + zbw511SongId + '」加载失败，已回退默认歌曲');
        zbw511Song = {
          id: 1, name: zbw511Local.song.name, artist: zbw511Local.song.artist,
          album: zbw511Local.song.album, cover: zbw511Local.song.cover,
          duration: zbw511Local.song.duration
        };
        zbw511Lyrics = zbw511Local.lyrics;
      }
      d = zbw511Local;
      s = {
        id: zbw511Song.id, name: zbw511Song.name, artist: zbw511Song.artist,
        cover: zbw511Song.cover || zbw511Song.img, album: zbw511Song.album,
        dur: zbw511ToSeconds(zbw511Song.duration, 228)
      };
      var zbw511Prev = ZH.pbCurrent();
      if (zbw511Prev.name === s.name) t = zbw511Prev.t || 0;
      document.title = s.name + ' - ' + s.artist + '-24001010511-张博文';
      $('#zbw511_ptitle').textContent = zbw511HeartMode ? '心动模式' : '正在播放';
      $('#zbw511_vinylimg').src = s.cover;
      $('#zbw511_pavatar').src = s.cover;
      $('#zbw511_pname').textContent = s.name;
      $('#zbw511_partist').textContent = s.artist + ' · ' + (s.album || '单曲');
      /* 收听人数 / 红心 / 评论数：由播放量推算（保证每首歌数值不同） */
      var zbw511Plays = d.song.plays || 6980000;
      $('#zbw511_plisteners').textContent = Math.max(1, Math.round(zbw511Plays / 10000)) + '人';
      $('#zbw511_plikecount').textContent = zbw511FmtNum(Math.round(zbw511Plays * 0.65)) + '+';
      $('#zbw511_pcmtcount').textContent = zbw511FmtNum(Math.round(zbw511Plays * 0.03)) + '+';
      $('#zbw511_pvip').hidden = !(d.song.tag === 'VIP');
      /* 红心状态从 localStorage 恢复（与歌单页共用同一份数据） */
      var zbw511LikeIcon = $('#zbw511_plikeicon');
      function zbw511PaintLike(on) {
        var btn = $('#zbw511_plike');
        if (!btn) return;
        btn.classList.toggle('is-on', on);
        if (zbw511LikeIcon) {
          zbw511LikeIcon.innerHTML = on
            ? '<path d="M12 21s-7.5-4.7-9.5-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.5 6c-2 4.3-9.5 9-9.5 9z"/>'
            : '<path d="M12 20.3 10.6 19C5.4 14.4 2 11.4 2 7.8 2 5 4.2 3 6.8 3c1.6 0 3.2.8 4.2 2l1 .9 1-.9c1-1.2 2.6-2 4.2-2C20 3 22 5 22 7.8c0 3.6-3.4 6.6-8.6 11.2L12 20.3zM6.8 5C5.2 5 4 6.3 4 7.9c0 2.8 2.8 5.4 7.3 9.5l.7.6.7-.6c4.5-4.1 7.3-6.7 7.3-9.5C20 6.3 18.8 5 17.2 5c-1.2 0-2.3.6-3 1.6l-1.4 1.9h-1.6L9.8 6.6C9.1 5.6 8 5 6.8 5z"/>';
        }
      }
      zbw511PaintLike(zbw511FavHas(s.id));
      $('#zbw511_lyr').innerHTML = zbw511Lyrics.length ? zbw511Lyrics.map(function (l, i) {
        return '<div class="zbw511_lyr__line" data-t="' + l.t + '" data-i="' + i + '">' + ZH.esc(l.text) + '</div>';
      }).join('') : '<div class="zbw511_lyr__line is-cur" data-t="0" data-i="0">暂无歌词</div>';
      /* --- 唱片旋转 + 播放/暂停 --- */
      var vinyl = $('#zbw511_vinyl'), main = $('#zbw511_pmain');
      function fmtT(sec) { sec = Math.max(0, Math.round(sec)); return ('0' + Math.floor(sec / 60)).slice(-2) + ':' + ('0' + (sec % 60)).slice(-2); }
      var fill = $('#zbw511_pfill'), knob = $('#zbw511_pknob'), cur = $('#zbw511_tcur'), dur = $('#zbw511_tdur');
      dur.textContent = fmtT(s.dur || d.song.duration);
      function tick() {
        if (!playing) return;
        t += 0.25;
        if (t > (s.dur || d.song.duration)) t = 0;
        paint();
        raf = setTimeout(tick, 250);
      }
      function paint() {
        var D = s.dur || d.song.duration, pct = t / D * 100;
        fill.style.width = pct + '%'; knob.style.left = pct + '%';
        cur.textContent = fmtT(t);
        /* 歌词滚动高亮 */
        var lines = $$('.zbw511_lyr__line'), idx = 0;
        lines.forEach(function (l, i) { if (+l.dataset.t <= t) idx = i; });
        lines.forEach(function (l, i) { l.classList.toggle('is-cur', i === idx); });
        var box = $('#zbw511_lyrscroll'), cl = lines[idx];
        if (cl) box.scrollTo({ top: cl.offsetTop - box.clientHeight / 2 + 20, behavior: 'smooth' });
        ZH.pbPlay({ id: s.id, name: s.name, artist: s.artist, img: s.cover, dur: D, t: t });
      }
      function setPlay(on) {
        playing = on;
        vinyl.classList.toggle('is-spin', on);
        main.innerHTML = ZH.icon(on ? 'pause' : 'play', 'zbw511-ic--lg');
        clearTimeout(raf); if (on) tick();
        if (window.zbw511Audio) {
          if (on) {
            if (zbw511Audio.same(s.id, s.name)) zbw511Audio.resume();
            else zbw511Audio.play(s.id, s.name);
          } else ZH.pbPause();
        }
      }
      main.addEventListener('click', function () { setPlay(!playing); });
      function seek(e) {
        var r = $('#zbw511_progress').getBoundingClientRect();
        var x = (e.touches ? e.touches[0].clientX : e.clientX);
        t = Math.min(1, Math.max(0, (x - r.left) / r.width)) * (s.dur || d.song.duration);
        paint();
      }
      $('#zbw511_progress').addEventListener('click', seek);
      $('#zbw511_progress').addEventListener('touchmove', seek, { passive: true });
      $('#zbw511_lyr').addEventListener('click', function (e) {
        var l = e.target.closest('.zbw511_lyr__line'); if (!l) return;
        t = +l.dataset.t; paint();
      });
      /* 歌词面板开合 */
      function closeLyr() {
        $('#zbw511_lyrpanel').classList.remove('is-open');
        $('#zbw511_plyric').innerHTML = ZH.icon('list');
      }
      $('#zbw511_plyric').addEventListener('click', function () {
        var ly = $('#zbw511_lyrpanel');
        ly.classList.toggle('is-open');
        this.innerHTML = ZH.icon(ly.classList.contains('is-open') ? 'down' : 'list');
      });
      $('#zbw511_lyrpanel').addEventListener('click', function (e) {
        if (!e.target.closest('.zbw511_lyr__line')) closeLyr();
      });
      $('#zbw511_pback').addEventListener('click', function () { history.back(); });
      $('#zbw511_pmore').addEventListener('click', function () { ZH.toast('更多：下载 / 定时关闭 / 音效（演示）'); });
      $('#zbw511_pshare').addEventListener('click', function () { ZH.toast('分享《' + s.name + '》（演示）'); });
      $('#zbw511_plike').addEventListener('click', function () {
        var zbw511On = zbw511FavToggle({ id: s.id, name: s.name, artist: s.artist, img: s.cover });
        zbw511PaintLike(zbw511On);
        this.classList.remove('is-beat'); void this.offsetWidth; this.classList.add('is-beat');
        ZH.toast(zbw511On ? '已收藏《' + s.name + '》' : '已取消收藏');
      });
      $('#zbw511_pcomment').addEventListener('click', function () { ZH.toast('评论：' + s.name + '（演示）'); });
      $('#zbw511_pshuffle').addEventListener('click', function () { ZH.toast('心动模式已按喜好推荐，无需随机（演示）'); });
      $('#zbw511_plist2').addEventListener('click', function () { ZH.toast('播放列表（演示）'); });
      $('#zbw511_pinfo').addEventListener('click', function () { ZH.toast('歌曲信息：' + s.name + ' · ' + s.artist); });
      setPlay(true);
      if (zbw511HeartMode) setTimeout(function () { ZH.toast('心动模式：根据你的喜好为你播放'); }, 500);
    }).catch(function (err) { ZH.toast(err.message); });
  }

  /* ================= 搜索页 search：搜索音乐界面 1:1 ================= */
  function pageSearch() {
    var d;
    ZH.fetchJSON('data/search.json').then(function (base) {
      d = base;
      /* 曲库走真实接口 /api/song/list，接口不可用时自动回退本地 JSON */
      zbw511API.getData('/song/list?size=30').then(function (res) {
        if (res.code === 0 && res.data && res.data.list && res.data.list.length) {
          d.songs = res.data.list.map(function (s) {
            return { id: s.id, name: s.name, artist: s.artist, album: s.album, img: s.img };
          });
          console.log('[zbw511] 搜索页曲库来自接口 /api/song/list，共 ' + res.data.total + ' 首');
        } else {
          console.log('[zbw511] 搜索页曲库使用本地兜底数据');
        }
        initSearchUI(d);
      });
    }).catch(function (err) { ZH.toast(err.message); });
  }
  /* 搜索页 UI 初始化（曲库就绪后调用） */
  function initSearchUI(d) {
      var input = $('#zbw511_q'), sug = $('#zbw511_sug'), result = $('#zbw511_result'), chan = $('#zbw511_chan');
      var histBox = $('#zbw511_hist');
      /* 默认视图：双列频道大图 1:1（整卡截图，文字渐变已含在图内），链接带歌单 id */
      var zbw511ChanIds = ['pl2026cn', 'plradar', 'pljazz', 'plrap2026', 'hot', 'cn', 'new', 'rap'];
      chan.innerHTML = d.channels.map(function (c, i) {
        return '<a class="zbw511_chan__card zbw511-fadein" style="animation-delay:' + i * 40 + 'ms" href="playlist.html?id=' + zbw511ChanIds[i % zbw511ChanIds.length] + '">' +
          '<img src="' + ZH.esc(c.img) + '" data-ph="' + ZH.esc(c.name) + '" alt="' + ZH.esc(c.name) + '"></a>';
      }).join('');
      /* --- 搜索历史（localStorage，无历史时整块隐藏，不影响原有视觉） --- */
      function renderHist() {
        if (!histBox) return;
        var list = zbw511ReadLS(ZBW511_HIS_KEY);
        if (!list.length || result.style.display === 'block') { histBox.hidden = true; histBox.innerHTML = ''; return; }
        histBox.hidden = false;
        histBox.innerHTML = '<div class="zbw511_hist__head"><span><i class="zbw511-ifont zbw511-ifont-clock zbw511-ifont--sm" style="margin-right:4px;color:#9a9a9a" aria-hidden="true"></i>搜索历史</span>' +
          '<button type="button" id="zbw511_histclear">' + ZH.icon('trash', 'zbw511-ic--sm') + '清空</button></div>' +
          '<div class="zbw511_hist__list">' + list.map(function (k) {
            return '<button type="button" class="zbw511_hist__tag" data-hkw="' + ZH.esc(k) + '">' + ZH.esc(k) + '</button>';
          }).join('') + '</div>';
      }
      if (histBox) {
        histBox.addEventListener('click', function (e) {
          if (e.target.closest('#zbw511_histclear')) {
            zbw511HistClear(); renderHist(); ZH.toast('已清空搜索历史'); return;
          }
          var tag = e.target.closest('[data-hkw]');
          if (!tag) return;
          input.value = tag.dataset.hkw;
          doSearch();
        });
      }
      $('#zbw511_hmenu').addEventListener('click', function () { ZH.toast('侧边栏（演示）'); });
      $('#zbw511_scan').addEventListener('click', function () { ZH.toast('扫一扫：识别周围正在播放的歌（演示）'); });
      $('#zbw511_sonic').addEventListener('click', function () { ZH.toast('语音搜索（演示）'); });
      /* --- 输入实时联想（输入时覆盖在频道图上方） --- */
      function suggest(kw) {
        if (!kw) { sug.classList.remove('is-open'); backToChan(); return; }
        if (histBox) histBox.hidden = true;
        var pool = d.songs.map(function (s) { return s.name + ' ' + s.artist; })
          .concat(d.hot.map(function (h) { return h.kw; }))
          .filter(function (x, i, a) { return a.indexOf(x) === i; });
        var hits = pool.filter(function (x) { return x.toLowerCase().indexOf(kw.toLowerCase()) > -1; }).slice(0, 8);
        if (!hits.length) { sug.classList.remove('is-open'); return; }
        sug.innerHTML = hits.map(function (h) {
          return '<div class="zbw511_sug__row" data-kw="' + ZH.esc(h) + '">' + ZH.icon('clock', 'zbw511-ic--sm') +
            h.replace(new RegExp('(' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'), '<b style="color:#d33a31">$1</b>') + '</div>';
        }).join('');
        sug.classList.add('is-open');
      }
      input.addEventListener('input', function () { suggest(this.value.trim()); });
      sug.addEventListener('click', function (e) {
        var r = e.target.closest('[data-kw]'); if (!r) return;
        input.value = r.dataset.kw; sug.classList.remove('is-open'); doSearch();
      });
      function backToChan() { result.style.display = 'none'; chan.style.display = ''; renderHist(); }
      /* 执行搜索：单曲/歌单/歌手结果 */
      function doSearch() {
        var kw = input.value.trim();
        if (!kw) { ZH.toast('请输入搜索内容'); return; }
        sug.classList.remove('is-open');
        zbw511HistAdd(kw);
        if (histBox) histBox.hidden = true;
        var low = kw.toLowerCase();
        var songs = d.songs.filter(function (s) { return (s.name + s.artist + s.album).toLowerCase().indexOf(low) > -1; });
        if (!songs.length) songs = d.songs.slice(0, 5);
        chan.style.display = 'none';
        result.style.display = 'block';
        var h = '<div class="zbw511_section__head" style="margin:12px"><span class="zbw511_section__title" style="font-size:15px">单曲</span></div><ul id="zbw511_rlist">';
        h += songs.map(function (s, i) { return songRowHTML(s, i, {}); }).join('') + '</ul>';
        h += '<div class="zbw511_section__head" style="margin:12px"><span class="zbw511_section__title" style="font-size:15px">相关歌单</span></div><div class="zbw511_hscroll" style="padding:0 12px">';
        h += d.channels.slice(0, 4).map(function (c, i) {
          return '<div class="zbw511_plcard"><div class="zbw511_plcard__img"><a href="playlist.html?id=' + zbw511ChanIds[i] + '"><img src="' + ZH.esc(c.img) + '" data-ph="歌单" alt=""></a></div><div class="zbw511_plcard__name">' + ZH.esc(c.name) + '</div></div>';
        }).join('') + '</div>';
        result.innerHTML = h;
        ZH.bindImgs(result);
        bindSongRow($('#zbw511_rlist'));
        ZH.toast('搜索「' + kw + '」完成');
      }
      $('#zbw511_go').addEventListener('click', doSearch);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });
      renderHist();
  }

  /* ================= 我的 mine：我的界面 1:1 ================= */
  function pageMine() {
    ZH.fetchJSON('data/mine.json').then(function (d) {
      var u = d.user;
      var hero = $('#zbw511_hero');
      hero.style.backgroundImage = 'linear-gradient(rgba(20,26,40,.25), rgba(20,26,40,.45)), url("' + d.bg + '")';
      hero.style.backgroundSize = 'cover';
      hero.style.backgroundPosition = 'center';
      hero.innerHTML =
        '<div class="zbw511_hero__top"><button id="zbw511_hmenu">' + ZH.icon('menu') + '</button>' +
        '<span class="zbw511_hero__add">＋ 添加状态</span>' +
        '<div style="display:flex;gap:14px"><a href="search.html">' + ZH.icon('search') + '</a><button id="zbw511_hmore">' + ZH.icon('more') + '</button></div></div>' +
        '<div class="zbw511_hero__id"><a class="zbw511_avatar" href="profile.html"><img src="' + ZH.esc(u.avatar) + '" data-ph="头像" alt="头像"></a>' +
        '<div class="zbw511_hero__nick"><span id="zbw511_heronick">' + ZH.esc(u.nickname) + '</span><span class="zbw511_viptag"><i style="width:8px;height:8px;border-radius:50%;background:#d33a31;display:inline-block"></i>' + ZH.esc(u.vip) + '</span></div>' +
        '<div class="zbw511_hero__tags">♂ <span>·</span> ' + ZH.icon('medal', 'zbw511-ic--sm') + u.medals + '枚徽章 <span>·</span> ' + ZH.icon('heartLine', 'zbw511-ic--sm') + ZH.esc(u.fanClub) + '</div></div>' +
        '<div class="zbw511_hero__stats"><span><b>' + u.following + '</b>关注</span><span><b>' + u.followers + '</b>粉丝</span><span><b>Lv.' + u.level + '</b></span><span><b>' + u.listenHours + '</b>小时</span></div>' +
        '<div class="zbw511_hero__acts">' +
        '<button class="zbw511_hact" data-act="最近">' + ZH.icon('clock', 'zbw511-ic--sm') + '最近</button>' +
        '<button class="zbw511_hact" data-act="本地">' + ZH.icon('download', 'zbw511-ic--sm') + '本地</button>' +
        '<button class="zbw511_hact" data-act="网盘">' + ZH.icon('cloud', 'zbw511-ic--sm') + '网盘</button>' +
        '<button class="zbw511_hact" data-act="装扮">' + ZH.icon('dress', 'zbw511-ic--sm') + '装扮</button>' +
        '<button class="zbw511_hact" data-act="更多" style="flex:0 0 44px;padding:9px 0">' + ZH.icon('grid', 'zbw511-ic--sm') + '</button></div>';
      ZH.bindImgs(hero);
      $('#zbw511_hmenu').onclick = function () { ZH.toast('抽屉菜单（演示）'); };
      $('#zbw511_hmore').onclick = function () { location.href = 'profile.html'; };
      $('.zbw511_hero__add').onclick = function () { ZH.toast('添加状态（演示）'); };
      $$('.zbw511_hact').forEach(function (b) {
        b.onclick = function () { ZH.toast('「' + b.dataset.act + '」入口为演示占位'); };
      });
      /* --- 音乐/播客/评论/笔记 四 tab 切换 --- */
      var wrap = $('#zbw511_sheet');
      function playlistRows(rows) {
        return rows.map(function (p, i) {
          return '<li class="zbw511_plrow zbw511-fadein" style="animation-delay:' + i * 45 + 'ms"><a class="zbw511_plrow__img" href="' + (p.id ? 'playlist.html?id=' + encodeURIComponent(p.id) : 'playlist.html?id=pl2026cn') + '"><img src="' + ZH.esc(p.img) + '" data-ph="歌单" alt=""></a>' +
            '<div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:600">' + (p.lock ? '<span class="zbw511_plrow__lock">' + ZH.icon('lock', 'zbw511-ic--sm') + '</span>' : '') + ZH.esc(p.name) + '</div>' +
            '<div style="font-size:12px;color:#9a9a9a;margin-top:4px">' + ZH.esc(p.sub) + '</div></div>' +
            (p.heart ? '<span class="zbw511_btn" style="padding:5px 10px">' + ZH.icon('heartLine', 'zbw511-ic--sm') + '心动模式</span>' : '<button class="zbw511_op zbw511_op--gray" data-more>' + ZH.icon('more', 'zbw511-ic--sm') + '</button>') + '</li>';
        }).join('');
      }
      function renderPane(key) {
        var list;
        if (key === 'music') {
          wrap.innerHTML = '<div class="zbw511_filter" id="zbw511_ffilter">' +
            '<span class="is-on" data-f="近期">' + ZH.icon('lock', 'zbw511-ic--sm') + '近期</span>' +
            '<span data-f="创建">创建' + d.counts.created + '</span><span data-f="收藏">收藏' + d.counts.collected + '</span><span data-f="专辑">专辑' + d.counts.albums + '</span>' +
            '<span style="margin-left:auto" id="zbw511_fexport">' + ZH.icon('share', 'zbw511-ic--sm') + '</span><span id="zbw511_fmore">' + ZH.icon('more', 'zbw511-ic--sm') + '</span></div><ul id="zbw511_mylist"></ul>';
          list = $('#zbw511_mylist');
          list.innerHTML = playlistRows(d.playlists);
          var f = $('#zbw511_ffilter');
          f.addEventListener('click', function (e) {
            var s = e.target.closest('[data-f]'); if (!s) return;
            $$('span[data-f]', f).forEach(function (x) { x.classList.toggle('is-on', x === s); });
            var k = s.dataset.f;
            var rows = k === '创建' ? d.playlists.slice(1, 4) : k === '收藏' ? d.playlists.slice(3) : k === '专辑' ? d.playlists.slice(4) : d.playlists;
            list.innerHTML = playlistRows(rows) || '<li style="padding:30px;text-align:center;color:#9a9a9a;font-size:13px">该分类下暂无内容</li>';
            ZH.bindImgs(list);
          });
          $('#zbw511_fexport').addEventListener('click', function () { ZH.toast('导入外部歌单（演示）'); });
          $('#zbw511_fmore').addEventListener('click', function () { ZH.toast('歌单管理（演示）'); });
        } else if (key === 'podcast') {
          wrap.innerHTML = '<ul id="zbw511_mylist"></ul>';
          list = $('#zbw511_mylist');
          list.innerHTML = d.podcasts.map(function (p) {
            return '<li class="zbw511_plrow"><a class="zbw511_plrow__img" href="#"><img src="' + ZH.esc(p.img) + '" data-ph="播客" alt=""></a><div style="flex:1"><div style="font-size:15px;font-weight:600">' + ZH.esc(p.name) + '</div><div style="font-size:12px;color:#9a9a9a;margin-top:4px">' + ZH.esc(p.sub) + '</div></div></li>';
          }).join('');
        } else if (key === 'comment') {
          wrap.innerHTML = '<ul id="zbw511_mylist"></ul>';
          list = $('#zbw511_mylist');
          list.innerHTML = d.comments.map(function (c) {
            return '<li class="zbw511_plrow"><div style="flex:1"><div style="font-size:12px;color:#9a9a9a">评论 · ' + ZH.esc(c.target) + '</div><div style="font-size:14px;margin-top:5px">' + ZH.esc(c.text) + '</div><div style="font-size:11px;color:#b5b5b5;margin-top:5px">' + c.time + '</div></div></li>';
          }).join('');
        } else {
          wrap.innerHTML = '<ul id="zbw511_mylist"></ul>';
          list = $('#zbw511_mylist');
          list.innerHTML = d.notes.map(function (n) {
            return '<li class="zbw511_plrow"><div style="flex:1"><div style="font-size:15px;font-weight:600">' + ZH.esc(n.title) + '</div><div style="font-size:12px;color:#9a9a9a;margin-top:4px">' + ZH.esc(n.text) + '</div><div style="font-size:11px;color:#b5b5b5;margin-top:5px">' + n.time + '</div></div></li>';
          }).join('');
        }
        ZH.bindImgs(wrap);
        if (list) list.addEventListener('click', function (e) {
          if (e.target.closest('[data-more]')) ZH.toast('更多操作（演示）');
        });
      }
      var tabs = $$('.zbw511_subtab');
      tabs.forEach(function (tb) {
        tb.addEventListener('click', function () {
          tabs.forEach(function (x) { x.classList.toggle('is-on', x === tb); });
          renderPane(tb.dataset.key);
        });
      });
      renderPane('music');
      $('#zbw511_mine_skeleton').remove();
      /* 页尾「设置 / 更多」底部面板 */
      function zbw511BindMineSheets() {
        [['zbw511_mine_settings_btn', 'zbw511_mine_settings'], ['zbw511_mine_more_btn', 'zbw511_mine_more']].forEach(function (pair) {
          var btn = $('#' + pair[0]);
          var sheet = $('#' + pair[1]);
          if (btn && sheet) {
            btn.onclick = function () {
              sheet.classList.add('is-open');
              sheet.setAttribute('aria-hidden', 'false');
            };
          }
          if (!sheet) return;
          sheet.addEventListener('click', function (e) {
            if (e.target === sheet || e.target.closest('[data-close]')) {
              sheet.classList.remove('is-open');
              sheet.setAttribute('aria-hidden', 'true');
            }
          });
          sheet.querySelectorAll('[data-demo]').forEach(function (a) {
            a.onclick = function (ev) {
              ev.preventDefault();
              ZH.toast('「' + a.dataset.demo + '」为演示入口');
            };
          });
        });
      }
      zbw511BindMineSheets();
      zbw511BindMineAuth();
    }).catch(function (err) { ZH.toast(err.message); });
  }

  /* 我的页登录态：已登录则拉取真实用户信息并覆盖演示昵称/头像，底部入口切换为退出登录 */
  function zbw511BindMineAuth() {
    var link = $('#zbw511_authlink');
    function guest() {
      if (link) { link.innerHTML = '<i class="zbw511-ifont zbw511-ifont-lock" aria-hidden="true"></i>登录 / 注册'; link.href = 'login.html'; link.onclick = null; }
    }
    if (!zbw511API.getToken()) {
      console.log('[zbw511] 我的页：未登录，展示演示数据');
      guest();
      return;
    }
    zbw511API.getProfile().then(function (res) {
      console.log('[zbw511] 我的页登录态：', res);
      if (res.code !== 0 || !res.data) { zbw511API.clearToken(); guest(); return; }
      var me = res.data;
      var nick = $('#zbw511_heronick');
      if (nick) nick.textContent = me.nickname || me.username;
      var avatar = $('.zbw511_hero__id .zbw511_avatar img');
      if (avatar && me.avatar) avatar.src = me.avatar;
      if (link) {
        link.innerHTML = '<i class="zbw511-ifont zbw511-ifont-lock" aria-hidden="true"></i>退出登录（' + ZH.esc(me.nickname || me.username) + '）';
        link.href = 'javascript:;';
        link.onclick = function (ev) {
          ev.preventDefault();
          zbw511API.clearToken();
          console.log('[zbw511] 已退出登录，token 已清除');
          ZH.toast('已退出登录');
          setTimeout(function () { location.reload(); }, 600);
        };
      }
    });
  }

  /* ================= 资料页 profile：我的资料界面 1:1 ================= */
  function pageProfile() {
    ZH.fetchJSON('data/mine.json').then(function (d) {
      var u = d.user;
      /* [标签, 值, 可编辑(显示>), 值深色] */
      var cells = [
        ['昵称', u.nickname, 1, 1], ['用户ID', u.uid, 0, 1], ['性别', u.gender, 1, 1],
        ['我的二维码', 'qr', 1, 1], ['我的村龄', u.villageAge, 0, 1], ['IP属地', u.ip, 0, 1]
      ];
      var cells2 = [
        ['生日', u.birthday, 1, 0], ['地区', u.region, 1, 1], ['大学', u.university, 1, 0],
        ['音乐标签', u.musicTags, 1, 0], ['乐迷团', u.fanClub, 1, 1], ['简介', u.intro, 1, 0]
      ];
      var cells3 = [['云音乐等级', 'Lv.' + u.level, 1, 1]];
      function cellHTML(c) {
        var v = c[1] === 'qr' ? ZH.icon('qr') : (c[0] === '乐迷团' ? '<span class="zbw511_btn" style="padding:3px 10px">' + ZH.icon('heartLine', 'zbw511-ic--sm') + ZH.esc(c[1]) + '</span>' : ZH.esc(c[1]));
        return '<div class="zbw511_cell"><span class="zbw511_cell__label">' + c[0] + '</span><span class="zbw511_cell__value' + (c[3] ? ' is-strong' : '') + '" data-field="' + c[0] + '" data-edit="' + c[2] + '">' + v + (c[2] ? ZH.icon('right', 'zbw511-ic--sm') : '') + '</span></div>';
      }
      $('#zbw511_pcell1').innerHTML = cells.map(cellHTML).join('');
      $('#zbw511_pcell2').innerHTML = cells2.map(cellHTML).join('');
      $('#zbw511_pcell3').innerHTML = cells3.map(cellHTML).join('');
      $('#zbw511_pavatar').src = u.avatar;
      $('#zbw511_pnick').textContent = u.nickname;
      ZH.bindImgs($('#zbw511_profile_main'));
      /* --- 昵称等字段编辑弹窗 --- */
      var modal = $('#zbw511_modal'), input = $('#zbw511_modalinput');
      var editing = null;
      $('#zbw511_profile_main').addEventListener('click', function (e) {
        var v = e.target.closest('[data-edit="1"]'); if (!v) return;
        editing = v;
        var f = v.dataset.field;
        if (f === '我的二维码') { ZH.toast('二维码页面（演示）'); return; }
        if (['昵称', '性别', '地区', '简介', '生日', '大学', '音乐标签', '乐迷团'].indexOf(f) === -1) { ZH.toast(f + '：编辑页为演示占位'); return; }
        $('#zbw511_modaltitle').textContent = '修改' + f;
        input.value = f === '昵称' ? u.nickname : f === '性别' ? u.gender : f === '地区' ? u.region : f === '乐迷团' ? u.fanClub : '';
        input.placeholder = f === '性别' ? '男 / 女 / 保密' : '请输入' + f;
        modal.classList.add('is-open');
        input.focus();
      });
      $('#zbw511_modalcancel').addEventListener('click', function () { modal.classList.remove('is-open'); });
      $('#zbw511_modalok').addEventListener('click', function () {
        var val = input.value.trim();
        if (!val) { ZH.toast('内容不能为空'); return; }
        editing.innerHTML = ZH.esc(val) + ZH.icon('right', 'zbw511-ic--sm');
        editing.classList.add('is-strong');
        if (editing.dataset.field === '昵称') $('#zbw511_pnick').textContent = val;
        modal.classList.remove('is-open');
        ZH.toast('已保存：' + val);
      });
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('is-open'); });
      /* --- 头像本地上传预览（FileReader，纯本地） --- */
      $('#zbw511_avatarfile').addEventListener('change', function () {
        var f = this.files && this.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          $('#zbw511_pavatar').src = fr.result;
          ZH.toast('头像已更新（本地预览）');
        };
        fr.readAsDataURL(f);
        this.value = '';
      });
      $('#zbw511_back').addEventListener('click', function () { history.back(); });
    }).catch(function (err) { ZH.toast(err.message); });
  }

  /* ================= 后台 admin（T5：/api/admin 真实增删改查 + ECharts） ================= */
  function pageAdmin() {
    var zbw511State = {
      song: { page: 1, size: 8, kw: '', total: 0, loaded: false, rows: [] },
      category: { page: 1, size: 8, kw: '', total: 0, loaded: false, rows: [] },
      user: { page: 1, size: 8, kw: '', total: 0, loaded: false, rows: [] }
    };
    var zbw511Charts = {};
    var zbw511DashDirty = false;
    var zbw511FormFields = [];
    var zbw511FormSubmit = null;

    /* ---------- 通用工具 ---------- */
    function zbw511FmtWan(zbw511Num) {
      var zbw511N = Number(zbw511Num) || 0;
      if (zbw511N >= 100000000) return (zbw511N / 100000000).toFixed(2) + '亿';
      if (zbw511N >= 10000) return (zbw511N / 10000).toFixed(1) + '万';
      return String(zbw511N);
    }
    function zbw511FmtDate(zbw511Val) {
      if (!zbw511Val) return '—';
      var zbw511D = new Date(zbw511Val);
      if (isNaN(zbw511D.getTime())) return String(zbw511Val).slice(0, 10);
      var zbw511M = zbw511D.getMonth() + 1, zbw511Day = zbw511D.getDate();
      return zbw511D.getFullYear() + '-' + (zbw511M < 10 ? '0' : '') + zbw511M + '-' + (zbw511Day < 10 ? '0' : '') + zbw511Day;
    }
    /* 401 统一拦截：清除 token → 跳转登录页（带回到后台的回跳地址） */
    function zbw511Guard(zbw511Res) {
      if (zbw511Res && zbw511Res.code === 401) {
        zbw511API.clearToken();
        ZH.toast('登录已失效，请重新登录');
        setTimeout(function () { location.replace('login.html?redirect=admin.html'); }, 600);
        return true;
      }
      if (!zbw511Res || zbw511Res.code !== 0) {
        ZH.toast((zbw511Res && zbw511Res.msg) || '请求失败');
        return true;
      }
      return false;
    }

    /* ---------- 侧边栏切换 ---------- */
    var zbw511Titles = { dash: '数据看板', song: '歌曲管理', category: '分类管理', user: '用户管理' };
    var zbw511Views = $$('.zbw511_admin-view'), zbw511Menus = $$('.zbw511_admin-menu button');
    function zbw511ShowView(zbw511Key) {
      zbw511Menus.forEach(function (m) { m.classList.toggle('is-on', m.dataset.view === zbw511Key); });
      zbw511Views.forEach(function (v) { v.classList.toggle('is-on', v.id === 'zbw511_view-' + zbw511Key); });
      $('#zbw511_admintitle').textContent = zbw511Titles[zbw511Key] || '';
      if (zbw511Key === 'dash') {
        if (zbw511DashDirty) { zbw511DashDirty = false; zbw511LoadDash(); }
        else setTimeout(zbw511ResizeCharts, 50);
      } else if (zbw511Key === 'song' && !zbw511State.song.loaded) {
        zbw511LoadSongs();
      } else if (zbw511Key === 'category' && !zbw511State.category.loaded) {
        zbw511LoadCategories();
      } else if (zbw511Key === 'user' && !zbw511State.user.loaded) {
        zbw511LoadUsers();
      }
    }
    zbw511Menus.forEach(function (m) {
      m.addEventListener('click', function () {
        if (!m.dataset.view) return;
        zbw511ShowView(m.dataset.view);
      });
    });

    /* ---------- 分页组件 ---------- */
    function zbw511RenderPager(zbw511El, zbw511StateRef, zbw511Reload) {
      var zbw511Pages = Math.max(1, Math.ceil(zbw511StateRef.total / zbw511StateRef.size));
      var zbw511Start = Math.max(1, zbw511StateRef.page - 2);
      var zbw511End = Math.min(zbw511Pages, zbw511Start + 4);
      zbw511Start = Math.max(1, zbw511End - 4);
      var zbw511Html = '<span class="zbw511_pager__info">共 ' + zbw511StateRef.total + ' 条 · 第 ' +
        zbw511StateRef.page + '/' + zbw511Pages + ' 页</span>';
      zbw511Html += '<select data-size aria-label="每页条数">' +
        [8, 12, 20].map(function (n) {
          return '<option value="' + n + '"' + (n === zbw511StateRef.size ? ' selected' : '') + '>' + n + ' 条/页</option>';
        }).join('') + '</select>';
      zbw511Html += '<button data-go="' + (zbw511StateRef.page - 1) + '"' + (zbw511StateRef.page <= 1 ? ' disabled' : '') + '>上一页</button>';
      for (var zbw511I = zbw511Start; zbw511I <= zbw511End; zbw511I++) {
        zbw511Html += '<button data-go="' + zbw511I + '"' + (zbw511I === zbw511StateRef.page ? ' class="is-on"' : '') + '>' + zbw511I + '</button>';
      }
      zbw511Html += '<button data-go="' + (zbw511StateRef.page + 1) + '"' + (zbw511StateRef.page >= zbw511Pages ? ' disabled' : '') + '>下一页</button>';
      zbw511El.innerHTML = zbw511Html;
      $$('[data-go]', zbw511El).forEach(function (b) {
        b.addEventListener('click', function () {
          if (this.disabled) return;
          zbw511StateRef.page = +this.dataset.go;
          zbw511Reload();
        });
      });
      $('[data-size]', zbw511El).addEventListener('change', function () {
        zbw511StateRef.size = +this.value;
        zbw511StateRef.page = 1;
        zbw511Reload();
      });
    }

    /* ---------- 搜索框（300ms 防抖） ---------- */
    function zbw511BindSearch(zbw511Input, zbw511StateRef, zbw511Reload) {
      var zbw511Timer = null;
      zbw511Input.addEventListener('input', function () {
        clearTimeout(zbw511Timer);
        var zbw511Kw = this.value.trim();
        zbw511Timer = setTimeout(function () {
          zbw511StateRef.kw = zbw511Kw;
          zbw511StateRef.page = 1;
          zbw511Reload();
        }, 300);
      });
    }

    /* ---------- 数据看板：统计卡片 + 两张 ECharts 图 ---------- */
    function zbw511RenderStats(zbw511Data) {
      var zbw511Cards = [
        { label: '歌曲总数', num: zbw511Data.songTotal, icon: 'music', trend: 'MySQL 实时统计' },
        { label: '分类总数', num: zbw511Data.categoryTotal, icon: 'list', trend: '含榜单/歌单/推荐' },
        { label: '用户总数', num: zbw511Data.userTotal, icon: 'user', trend: '注册用户' },
        { label: '总播放量', num: zbw511FmtWan(zbw511Data.playTotal), icon: 'head', trend: '全站累计' }
      ];
      $('#zbw511_stats').innerHTML = zbw511Cards.map(function (c) {
        return '<div class="zbw511_stat"><div class="zbw511_stat__label">' + c.label + ZH.icon(c.icon, 'zbw511-ic--sm') + '</div>' +
          '<div class="zbw511_stat__num">' + ZH.esc(String(c.num)) + '</div>' +
          '<div class="zbw511_stat__trend" style="color:#98a2ad">' + c.trend + '</div></div>';
      }).join('');
    }
    function zbw511RenderCharts(zbw511Data) {
      if (!window.echarts) {
        console.error('[zbw511] ECharts 未加载（检查 js/lib/echarts.min.js）');
        return;
      }
      var zbw511Dist = zbw511Data.categoryDist || [];
      zbw511Charts.cat = zbw511Charts.cat || echarts.init(document.getElementById('zbw511_chart_cat'));
      zbw511Charts.cat.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 14, right: 14, top: 26, bottom: 8, containLabel: true },
        xAxis: {
          type: 'category',
          data: zbw511Dist.map(function (x) { return x.name; }),
          axisLabel: { interval: 0, fontSize: 10, rotate: zbw511Dist.length > 6 ? 24 : 0, color: '#7c8794' },
          axisLine: { lineStyle: { color: '#e6e8eb' } },
          axisTick: { show: false }
        },
        yAxis: {
          type: 'value', minInterval: 1,
          axisLabel: { color: '#98a2ad' },
          splitLine: { lineStyle: { color: '#f2f3f5' } }
        },
        series: [{
          name: '歌曲数', type: 'bar', barMaxWidth: 30,
          data: zbw511Dist.map(function (x) { return x.value; }),
          itemStyle: { color: '#d33a31', borderRadius: [5, 5, 0, 0] }
        }]
      }, true);

      /* 近 7 天补零，横轴固定为最近 7 个自然日 */
      var zbw511ByDay = {};
      (zbw511Data.last7days || []).forEach(function (x) {
        var zbw511Key = x.day ? String(x.day).slice(0, 10) : '';
        if (zbw511Key) zbw511ByDay[zbw511Key] = x.count;
      });
      var zbw511Days = [], zbw511Counts = [];
      for (var zbw511I = 6; zbw511I >= 0; zbw511I--) {
        var zbw511D = new Date();
        zbw511D.setDate(zbw511D.getDate() - zbw511I);
        var zbw511Ymd = zbw511D.getFullYear() + '-' +
          (zbw511D.getMonth() + 1 < 10 ? '0' : '') + (zbw511D.getMonth() + 1) + '-' +
          (zbw511D.getDate() < 10 ? '0' : '') + zbw511D.getDate();
        zbw511Days.push(zbw511Ymd.slice(5));
        zbw511Counts.push(zbw511ByDay[zbw511Ymd] || 0);
      }
      zbw511Charts.trend = zbw511Charts.trend || echarts.init(document.getElementById('zbw511_chart_trend'));
      zbw511Charts.trend.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 14, right: 18, top: 26, bottom: 8, containLabel: true },
        xAxis: {
          type: 'category', boundaryGap: false, data: zbw511Days,
          axisLabel: { color: '#7c8794' },
          axisLine: { lineStyle: { color: '#e6e8eb' } },
          axisTick: { show: false }
        },
        yAxis: {
          type: 'value', minInterval: 1,
          axisLabel: { color: '#98a2ad' },
          splitLine: { lineStyle: { color: '#f2f3f5' } }
        },
        series: [{
          name: '新增歌曲', type: 'line', smooth: true, symbolSize: 7,
          data: zbw511Counts,
          lineStyle: { width: 3, color: '#d33a31' },
          itemStyle: { color: '#d33a31' },
          areaStyle: { color: 'rgba(211,58,49,.12)' }
        }]
      }, true);
    }
    function zbw511ResizeCharts() {
      if (zbw511Charts.cat) zbw511Charts.cat.resize();
      if (zbw511Charts.trend) zbw511Charts.trend.resize();
    }
    function zbw511LoadDash() {
      zbw511API.request('/admin/stat/overview').then(function (res) {
        if (zbw511Guard(res)) return;
        console.log('[zbw511] 仪表盘统计：', res.data);
        zbw511RenderStats(res.data);
        setTimeout(function () { zbw511RenderCharts(res.data); }, 30);
      });
    }

    /* ---------- 歌曲管理 ---------- */
    function zbw511SongBadge(s) {
      if (!s.tag) return '<span style="color:#c2c2c2">—</span>';
      var zbw511Cls = s.tagType === 'vip' ? 'zbw511_badge--vip' : (s.tagType === 'gray' ? 'zbw511_badge--off' : 'zbw511_badge--on');
      return '<span class="zbw511_badge ' + zbw511Cls + '">' + ZH.esc(s.tag) + '</span>';
    }
    function zbw511RenderSongs(zbw511Data) {
      var zbw511St = zbw511State.song;
      zbw511St.total = zbw511Data.total || 0;
      zbw511St.rows = zbw511Data.list || [];
      var zbw511Body = $('#zbw511_songbody');
      zbw511Body.innerHTML = zbw511St.rows.length ? zbw511St.rows.map(function (s) {
        return '<tr data-id="' + s.id + '"><td>' + s.id + '</td>' +
          '<td><div class="zbw511-songcell"><img src="' + ZH.esc(s.img || '') + '" data-ph="' + ZH.esc(s.name) + '" alt=""><span>' + ZH.esc(s.name) + '</span></div></td>' +
          '<td>' + ZH.esc(s.artist || '') + '</td>' +
          '<td>' + ZH.esc(s.album || '—') + '</td>' +
          '<td>' + ZH.esc(s.categoryName || '—') + '</td>' +
          '<td>' + (Number(s.plays) || 0).toLocaleString('zh-CN') + '</td>' +
          '<td>' + ZH.esc(s.duration || '—') + '</td>' +
          '<td>' + zbw511SongBadge(s) + '</td>' +
          '<td><button class="zbw511_op" data-act="edit">编辑</button>' +
          '<button class="zbw511_op zbw511_op--gray" data-act="del">删除</button></td></tr>';
      }).join('') : '<tr><td colspan="9" class="zbw511_table__empty">没有匹配的歌曲</td></tr>';
      ZH.bindImgs(zbw511Body);
      zbw511RenderPager($('#zbw511_songpager'), zbw511St, zbw511LoadSongs);
    }
    function zbw511LoadSongs() {
      var zbw511St = zbw511State.song;
      zbw511API.request('/admin/song/list?kw=' + encodeURIComponent(zbw511St.kw) +
        '&page=' + zbw511St.page + '&size=' + zbw511St.size).then(function (res) {
        if (zbw511Guard(res)) return;
        zbw511St.loaded = true;
        zbw511RenderSongs(res.data || { list: [], total: 0 });
      });
    }
    function zbw511LoadCategoryOptions() {
      return zbw511API.request('/admin/category/options').then(function (res) {
        if (res.code === 401) { zbw511Guard(res); return []; }
        return (res.code === 0 && res.data && res.data.list) || [];
      });
    }
    function zbw511OpenSongForm(zbw511Row) {
      zbw511LoadCategoryOptions().then(function (zbw511Options) {
        if (!zbw511Options.length) { ZH.toast('请先在分类管理中新增分类'); return; }
        var zbw511TagTypes = [
          { value: 'gray', label: '灰色' }, { value: 'heart', label: '粉色红心' },
          { value: 'red', label: '红色' }, { value: 'vip', label: 'VIP 金' }
        ];
        var zbw511Fields = [
          { key: 'name', label: '歌名', required: true, placeholder: '必填' },
          { key: 'artist', label: '歌手', required: true, placeholder: '必填' },
          { key: 'album', label: '专辑' },
          { key: 'cover', label: '封面路径', placeholder: 'images/covers/nowplaying.jpg' },
          { key: 'plays', label: '播放量', type: 'number' },
          { key: 'duration', label: '时长', placeholder: 'mm:ss，如 03:30' },
          { key: 'categoryId', label: '所属分类', type: 'select', required: true,
            options: zbw511Options.map(function (o) { return { value: o.id, label: o.name + '（' + o.code + '）' }; }) },
          { key: 'mv', label: '是否有 MV', type: 'select', options: [{ value: 1, label: '有' }, { value: 0, label: '无' }] },
          { key: 'tag', label: '角标文案', placeholder: '可空，如 VIP / 超清母带' },
          { key: 'tagType', label: '角标类型', type: 'select', options: zbw511TagTypes },
          { key: 'tag2', label: '第二角标文案' },
          { key: 'tag2Type', label: '第二角标类型', type: 'select', options: zbw511TagTypes },
          { key: 'explicit', label: 'E 标记', type: 'select', options: [{ value: 1, label: '显示' }, { value: 0, label: '不显示' }] }
        ];
        var zbw511Values = zbw511Row || {
          duration: '03:30', plays: 0, mv: 0, explicit: 0,
          tagType: 'gray', tag2Type: 'gray', categoryId: zbw511Options[0].id
        };
        zbw511OpenForm(zbw511Row ? '编辑歌曲' : '新增歌曲', zbw511Fields, zbw511Values, function (zbw511Data) {
          var zbw511Id = zbw511Row && zbw511Row.id;
          return zbw511API.request(zbw511Id ? '/admin/song/' + zbw511Id : '/admin/song', {
            method: zbw511Id ? 'PUT' : 'POST', body: zbw511Data
          }).then(function (res) {
            if (res.code === 401) { zbw511Guard(res); return { ok: false, msg: '' }; }
            if (res.code !== 0) return { ok: false, msg: res.msg || '保存失败' };
            ZH.toast(zbw511Id ? '歌曲已保存' : '歌曲已新增');
            zbw511DashDirty = true;
            zbw511LoadSongs();
            return { ok: true };
          });
        });
      });
    }

    /* ---------- 分类管理 ---------- */
    function zbw511TypeLabel(zbw511Type) {
      return { chart: '榜单', playlist: '歌单', daily: '每日推荐', style: '风格推荐' }[zbw511Type] || zbw511Type;
    }
    function zbw511RenderCategories(zbw511Data) {
      var zbw511St = zbw511State.category;
      zbw511St.total = zbw511Data.total || 0;
      zbw511St.rows = zbw511Data.list || [];
      var zbw511Body = $('#zbw511_catbody');
      zbw511Body.innerHTML = zbw511St.rows.length ? zbw511St.rows.map(function (c) {
        return '<tr data-id="' + c.id + '"><td>' + c.id + '</td>' +
          '<td>' + ZH.esc(c.code) + '</td><td>' + ZH.esc(c.name) + '</td>' +
          '<td><span class="zbw511_badge zbw511_badge--on">' + ZH.esc(zbw511TypeLabel(c.type)) + '</span></td>' +
          '<td>' + ZH.esc(c.desc || '—') + '</td><td>' + (c.sort || 0) + '</td>' +
          '<td><button class="zbw511_op" data-act="edit">编辑</button>' +
          '<button class="zbw511_op zbw511_op--gray" data-act="del">删除</button></td></tr>';
      }).join('') : '<tr><td colspan="7" class="zbw511_table__empty">没有匹配的分类</td></tr>';
      zbw511RenderPager($('#zbw511_catpager'), zbw511St, zbw511LoadCategories);
    }
    function zbw511LoadCategories() {
      var zbw511St = zbw511State.category;
      zbw511API.request('/admin/category/list?kw=' + encodeURIComponent(zbw511St.kw) +
        '&page=' + zbw511St.page + '&size=' + zbw511St.size).then(function (res) {
        if (zbw511Guard(res)) return;
        zbw511St.loaded = true;
        zbw511RenderCategories(res.data || { list: [], total: 0 });
      });
    }
    function zbw511OpenCategoryForm(zbw511Row) {
      var zbw511Fields = [
        { key: 'code', label: '分类编码', required: true, placeholder: '字母/数字/下划线，如 pljazz' },
        { key: 'name', label: '分类名称', required: true },
        { key: 'type', label: '分类类型', type: 'select', options: [
          { value: 'chart', label: '榜单' }, { value: 'playlist', label: '歌单' },
          { value: 'daily', label: '每日推荐' }, { value: 'style', label: '风格推荐' }
        ] },
        { key: 'desc', label: '简介', type: 'textarea', full: true },
        { key: 'cover', label: '封面路径', placeholder: 'images/covers/pl1.jpg' },
        { key: 'plays', label: '播放量展示', placeholder: '如 982.4万' },
        { key: 'likeCount', label: '收藏数', type: 'number' },
        { key: 'sort', label: '排序权重', type: 'number', placeholder: '越小越靠前' },
        { key: 'tags', label: '标签', placeholder: '逗号分隔' },
        { key: 'author', label: '创建者', placeholder: '云音乐官方' }
      ];
      var zbw511Values = zbw511Row || { type: 'playlist', plays: '0', likeCount: 0, sort: 0, author: '云音乐官方' };
      zbw511OpenForm(zbw511Row ? '编辑分类' : '新增分类', zbw511Fields, zbw511Values, function (zbw511Data) {
        var zbw511Id = zbw511Row && zbw511Row.id;
        return zbw511API.request(zbw511Id ? '/admin/category/' + zbw511Id : '/admin/category', {
          method: zbw511Id ? 'PUT' : 'POST', body: zbw511Data
        }).then(function (res) {
          if (res.code === 401) { zbw511Guard(res); return { ok: false, msg: '' }; }
          if (res.code !== 0) return { ok: false, msg: res.msg || '保存失败' };
          ZH.toast(zbw511Id ? '分类已保存' : '分类已新增');
          zbw511DashDirty = true;
          zbw511LoadCategories();
          if (zbw511State.song.loaded) zbw511LoadSongs();
          return { ok: true };
        });
      });
    }

    /* ---------- 用户管理 ---------- */
    function zbw511RenderUsers(zbw511Data) {
      var zbw511St = zbw511State.user;
      zbw511St.total = zbw511Data.total || 0;
      zbw511St.rows = zbw511Data.list || [];
      var zbw511Body = $('#zbw511_userbody');
      zbw511Body.innerHTML = zbw511St.rows.length ? zbw511St.rows.map(function (u) {
        return '<tr data-id="' + u.id + '"><td>' + u.id + '</td>' +
          '<td><div class="zbw511-songcell"><img src="' + ZH.esc(u.avatar || '') + '" data-ph="用户" alt="" style="border-radius:50%">' +
          '<span>' + ZH.esc(u.username) + '</span></div></td>' +
          '<td>' + ZH.esc(u.nickname || '—') + '</td>' +
          '<td>' + ZH.esc(u.email || '—') + '</td>' +
          '<td>' + (u.isAdmin ? '<span class="zbw511_badge zbw511_badge--vip">管理员</span>' : '<span class="zbw511_badge zbw511_badge--off">普通用户</span>') + '</td>' +
          '<td>' + zbw511FmtDate(u.createdAt) + '</td>' +
          '<td><button class="zbw511_op" data-act="edit">编辑</button>' +
          '<button class="zbw511_op zbw511_op--gray" data-act="del">删除</button></td></tr>';
      }).join('') : '<tr><td colspan="7" class="zbw511_table__empty">没有匹配的用户</td></tr>';
      ZH.bindImgs(zbw511Body);
      zbw511RenderPager($('#zbw511_userpager'), zbw511St, zbw511LoadUsers);
    }
    function zbw511LoadUsers() {
      var zbw511St = zbw511State.user;
      zbw511API.request('/admin/user/list?kw=' + encodeURIComponent(zbw511St.kw) +
        '&page=' + zbw511St.page + '&size=' + zbw511St.size).then(function (res) {
        if (zbw511Guard(res)) return;
        zbw511St.loaded = true;
        zbw511RenderUsers(res.data || { list: [], total: 0 });
      });
    }
    function zbw511OpenUserForm(zbw511Row) {
      var zbw511Fields = [
        { key: 'username', label: '用户名（不可修改）', readonly: true },
        { key: 'nickname', label: '昵称', required: true },
        { key: 'email', label: '邮箱', full: true, placeholder: 'name@example.com' },
        { key: 'bio', label: '个人简介', type: 'textarea', full: true },
        { key: 'isAdmin', label: '管理员标记', type: 'select', options: [
          { value: 1, label: '是（管理员）' }, { value: 0, label: '否（普通用户）' }
        ] }
      ];
      zbw511OpenForm('编辑用户', zbw511Fields, zbw511Row, function (zbw511Data) {
        return zbw511API.request('/admin/user/' + zbw511Row.id, {
          method: 'PUT', body: zbw511Data
        }).then(function (res) {
          if (res.code === 401) { zbw511Guard(res); return { ok: false, msg: '' }; }
          if (res.code !== 0) return { ok: false, msg: res.msg || '保存失败' };
          ZH.toast('用户资料已保存');
          zbw511DashDirty = true;
          zbw511LoadUsers();
          return { ok: true };
        });
      });
    }

    /* ---------- 通用弹窗表单 ---------- */
    function zbw511OpenForm(zbw511Title, zbw511Fields, zbw511Values, zbw511Submit) {
      zbw511FormFields = zbw511Fields;
      zbw511FormSubmit = zbw511Submit;
      $('#zbw511_adminmodal_title').textContent = zbw511Title;
      var zbw511Body = $('#zbw511_adminmodal_body');
      zbw511Body.innerHTML = '<div class="zbw511_form">' + zbw511Fields.map(function (f) {
        var zbw511Cls = 'zbw511_form__row' + (f.full ? ' zbw511_form__row--full' : '');
        var zbw511Label = '<label>' + ZH.esc(f.label) + (f.required ? ' <i>*</i>' : '') + '</label>';
        var zbw511Control;
        if (f.type === 'select') {
          zbw511Control = '<select data-key="' + f.key + '">' + f.options.map(function (o) {
            return '<option value="' + ZH.esc(String(o.value)) + '">' + ZH.esc(o.label) + '</option>';
          }).join('') + '</select>';
        } else if (f.type === 'textarea') {
          zbw511Control = '<textarea data-key="' + f.key + '" placeholder="' + ZH.esc(f.placeholder || '') + '"></textarea>';
        } else {
          zbw511Control = '<input data-key="' + f.key + '" type="' + (f.type === 'number' ? 'number' : 'text') + '"' +
            (f.readonly ? ' readonly' : '') + ' placeholder="' + ZH.esc(f.placeholder || '') + '">';
        }
        return '<div class="' + zbw511Cls + '">' + zbw511Label + zbw511Control + '</div>';
      }).join('') + '<div class="zbw511_form__tip" id="zbw511_formtip"></div></div>';
      zbw511Fields.forEach(function (f) {
        var zbw511El = $('[data-key="' + f.key + '"]', zbw511Body);
        if (!zbw511El) return;
        var zbw511Val = zbw511Values[f.key];
        zbw511El.value = zbw511Val === undefined || zbw511Val === null ? '' : zbw511Val;
      });
      $('#zbw511_adminmodal').classList.add('is-open');
      $('#zbw511_adminmodal').setAttribute('aria-hidden', 'false');
    }
    function zbw511CloseForm() {
      $('#zbw511_adminmodal').classList.remove('is-open');
      $('#zbw511_adminmodal').setAttribute('aria-hidden', 'true');
      zbw511FormSubmit = null;
    }
    function zbw511SubmitForm() {
      if (!zbw511FormSubmit) return;
      var zbw511Body = $('#zbw511_adminmodal_body');
      var zbw511Tip = $('#zbw511_formtip');
      var zbw511Data = {};
      for (var zbw511I = 0; zbw511I < zbw511FormFields.length; zbw511I++) {
        var f = zbw511FormFields[zbw511I];
        var zbw511El = $('[data-key="' + f.key + '"]', zbw511Body);
        var zbw511Val = zbw511El ? zbw511El.value.trim() : '';
        if (f.required && !zbw511Val) {
          zbw511Tip.textContent = f.label + '不能为空';
          if (zbw511El) zbw511El.focus();
          return;
        }
        zbw511Data[f.key] = f.type === 'number' ? Number(zbw511Val || 0) : zbw511Val;
      }
      zbw511Tip.textContent = '';
      var zbw511Btn = $('#zbw511_adminmodal_ok');
      zbw511Btn.disabled = true;
      zbw511Btn.textContent = '保存中...';
      zbw511FormSubmit(zbw511Data).then(function (zbw511Res) {
        zbw511Btn.disabled = false;
        zbw511Btn.textContent = '保存';
        if (zbw511Res && zbw511Res.ok) { zbw511CloseForm(); return; }
        if (zbw511Res && zbw511Res.msg) zbw511Tip.textContent = zbw511Res.msg;
      }).catch(function (zbw511Err) {
        console.error('[zbw511] 后台保存异常：', zbw511Err);
        zbw511Btn.disabled = false;
        zbw511Btn.textContent = '保存';
        zbw511Tip.textContent = '请求失败，请确认 backend 已启动';
      });
    }

    /* ---------- 删除（真实 DELETE 接口） ---------- */
    function zbw511Remove(zbw511Path, zbw511Label, zbw511After) {
      if (!confirm('确认删除' + zbw511Label + '？此操作会直接修改数据库。')) return;
      zbw511API.request(zbw511Path, { method: 'DELETE' }).then(function (res) {
        if (zbw511Guard(res)) return;
        ZH.toast('删除成功');
        zbw511DashDirty = true;
        zbw511After();
      });
    }

    /* ---------- 事件绑定 ---------- */
    zbw511BindSearch($('#zbw511_songkw'), zbw511State.song, zbw511LoadSongs);
    zbw511BindSearch($('#zbw511_catkw'), zbw511State.category, zbw511LoadCategories);
    zbw511BindSearch($('#zbw511_userkw'), zbw511State.user, zbw511LoadUsers);

    $('#zbw511_songadd').addEventListener('click', function () { zbw511OpenSongForm(null); });
    $('#zbw511_catadd').addEventListener('click', function () { zbw511OpenCategoryForm(null); });

    $('#zbw511_songbody').addEventListener('click', function (e) {
      var zbw511Btn = e.target.closest('[data-act]');
      if (!zbw511Btn) return;
      var zbw511Id = +zbw511Btn.closest('tr').dataset.id;
      var zbw511Row = zbw511State.song.rows.filter(function (x) { return x.id === zbw511Id; })[0];
      if (!zbw511Row) return;
      if (zbw511Btn.dataset.act === 'edit') zbw511OpenSongForm(zbw511Row);
      else zbw511Remove('/admin/song/' + zbw511Id, '歌曲《' + zbw511Row.name + '》', zbw511LoadSongs);
    });
    $('#zbw511_catbody').addEventListener('click', function (e) {
      var zbw511Btn = e.target.closest('[data-act]');
      if (!zbw511Btn) return;
      var zbw511Id = +zbw511Btn.closest('tr').dataset.id;
      var zbw511Row = zbw511State.category.rows.filter(function (x) { return x.id === zbw511Id; })[0];
      if (!zbw511Row) return;
      if (zbw511Btn.dataset.act === 'edit') zbw511OpenCategoryForm(zbw511Row);
      else zbw511Remove('/admin/category/' + zbw511Id, '分类「' + zbw511Row.name + '」', function () {
        zbw511LoadCategories();
        if (zbw511State.song.loaded) zbw511LoadSongs();
      });
    });
    $('#zbw511_userbody').addEventListener('click', function (e) {
      var zbw511Btn = e.target.closest('[data-act]');
      if (!zbw511Btn) return;
      var zbw511Id = +zbw511Btn.closest('tr').dataset.id;
      var zbw511Row = zbw511State.user.rows.filter(function (x) { return x.id === zbw511Id; })[0];
      if (!zbw511Row) return;
      if (zbw511Btn.dataset.act === 'edit') zbw511OpenUserForm(zbw511Row);
      else zbw511Remove('/admin/user/' + zbw511Id, '用户「' + (zbw511Row.nickname || zbw511Row.username) + '」', zbw511LoadUsers);
    });

    $('#zbw511_adminmodal_ok').addEventListener('click', zbw511SubmitForm);
    $('#zbw511_adminmodal_cancel').addEventListener('click', zbw511CloseForm);
    $('#zbw511_adminmodal_close').addEventListener('click', zbw511CloseForm);
    $('#zbw511_adminmodal').addEventListener('click', function (e) {
      if (e.target === this) zbw511CloseForm();
    });
    window.addEventListener('resize', zbw511ResizeCharts);

    /* ---------- 初始化：当前管理员信息 + 看板 ---------- */
    zbw511API.getProfile().then(function (res) {
      if (res.code === 401) { zbw511Guard(res); return; }
      if (res.code === 0 && res.data) {
        $('#zbw511_adminname').textContent = '管理员：' + (res.data.nickname || res.data.username);
        if (res.data.avatar) $('#zbw511_adminavatar').src = res.data.avatar;
        ZH.bindImgs($('#zbw511_adminavatar'));
      }
    });
    zbw511LoadDash();
    ZH.bindImgs($('#zbw511_admin'));
  }


  /* ---------- 分发 ---------- */
  /* ================= 每日推荐页 daily：歌曲来自接口 /api/song/daily ================= */
  function pageDaily() {
    var zbw511List = [];        /* 当前展示列表（默认推荐 / 风格推荐） */
    var zbw511Mode = 'default';
    var zbw511Filter = false;   /* 筛选（多选）模式 */
    var zbw511Selected = {};    /* 已选歌曲 id */
    var zbw511StyleCache = null;

    /* 角标：vip 金 / gray 金字描边 / heart、red 粉色；支持双角标 */
    function zbw511DailyChip(zbw511Text, zbw511Type) {
      if (!zbw511Text) return '';
      var zbw511Cls = zbw511Type === 'vip' ? 'vip' : zbw511Type === 'gray' ? 'gray' : zbw511Type === 'red' ? 'red' : 'heart';
      return '<span class="zbw511_daily__tag zbw511_daily__tag--' + zbw511Cls + '">' + ZH.esc(zbw511Text) + '</span>';
    }

    /* 行 HTML：筛选模式插入左侧圆形勾选，隐藏播放/更多 */
    function zbw511RowHTML(s, i) {
      var zbw511Check = zbw511Filter ? '<span class="zbw511_daily__rowcheck' + (zbw511Selected[s.id] ? ' is-on' : '') + '" data-check></span>' : '';
      var zbw511Name = ZH.esc(s.name) + (s.explicit ? '<span class="zbw511_daily__explicit">E</span>' : '');
      return '<li class="zbw511_daily__row zbw511-fadein" data-id="' + s.id + '" style="animation-delay:' + Math.min(i * 25, 300) + 'ms">' + zbw511Check +
        '<a class="zbw511_daily__cover" href="' + songHref(s) + '"><img src="' + ZH.esc(s.img) + '" data-ph="' + ZH.esc(s.name) + '" alt="' + ZH.esc(s.name) + '"></a>' +
        '<div class="zbw511_daily__body"><div class="zbw511_daily__name">' + zbw511Name + '</div>' +
        '<div class="zbw511_daily__sub">' + zbw511DailyChip(s.tag, s.tagType) + zbw511DailyChip(s.tag2, s.tag2Type) +
        '<span>' + ZH.esc(s.artist) + (s.album ? ' - ' + ZH.esc(s.album) : '') + '</span></div></div>' +
        '<button class="zbw511_daily__rowplay" data-play aria-label="播放">' + ZH.icon('play', 'zbw511-ic--sm') + '</button>' +
        '<button class="zbw511_daily__rowmore" data-more aria-label="更多">' + ZH.icon('more', 'zbw511-ic--sm') + '</button>' +
        '</li>';
    }

    function zbw511Render() {
      $('#zbw511_daily_list').innerHTML = zbw511List.map(zbw511RowHTML).join('');
      zbw511RenderSelectAll();
    }

    function zbw511RenderSelectAll() {
      var zbw511All = zbw511List.length > 0 && zbw511List.every(function (s) { return zbw511Selected[s.id]; });
      $('#zbw511_daily_selall .zbw511_daily__check').classList.toggle('is-on', zbw511All);
    }

    function zbw511FindSong(zbw511Id) {
      return zbw511List.filter(function (x) { return +x.id === +zbw511Id; })[0] || {};
    }

    /* 设置顶部分段按钮状态 */
    function zbw511SetSeg(zbw511Key) {
      [].forEach.call($('#zbw511_daily_seg').querySelectorAll('button'), function (b) {
        b.classList.toggle('is-on', b.dataset.seg === zbw511Key);
      });
    }

    /* 切换默认推荐 / 风格推荐 */
    function zbw511SwitchMode(zbw511Key) {
      if (zbw511Mode === zbw511Key) return;
      zbw511Mode = zbw511Key;
      zbw511ExitFilter();
      zbw511SetSeg(zbw511Key);
      var zbw511App = $('#zbw511_app');
      if (zbw511Key === 'style') {
        zbw511App.classList.add('is-style');
        $('#zbw511_daily_sub').innerHTML = '定制你今日的专属好音乐~';
        $('#zbw511_daily_stylebar').hidden = false;
        $('#zbw511_daily_tip').hidden = true;
        zbw511LoadStyle();
      } else {
        zbw511App.classList.remove('is-style');
        $('#zbw511_daily_sub').innerHTML = '查看今日运势' + ZH.icon('right', 'zbw511-ic--sm');
        $('#zbw511_daily_stylebar').hidden = true;
        $('#zbw511_daily_tip').hidden = false;
        zbw511LoadDaily();
      }
    }

    function zbw511LoadDaily() {
      zbw511API.getData('/song/daily', 'data/daily.json').then(function (res) {
        var d = res.data || {};
        var zbw511Now = new Date();
        $('#zbw511_daily_day').textContent = d.day || zbw511Now.getDate();
        $('#zbw511_daily_month').textContent = d.month || (zbw511Now.getMonth() + 1);
        zbw511List = d.list || [];
        zbw511Selected = {};
        zbw511Render();
      }).catch(function (err) { ZH.toast(err.message); });
    }

    function zbw511LoadStyle() {
      if (zbw511StyleCache) {
        zbw511List = zbw511StyleCache.list;
        zbw511Selected = {};
        zbw511Render();
        return;
      }
      zbw511API.getData('/playlist/detail?id=style_rap', 'data/style.json').then(function (res) {
        var zbw511Data = res.data || {};
        var zbw511Style = zbw511Data.playlist || { name: '嘻哈/说唱' };
        zbw511StyleCache = {
          name: zbw511Style.name,
          list: (zbw511Data.songs || []).map(function (s) {
            return {
              id: s.id, name: s.name, artist: s.artist, album: s.album, img: s.img,
              tag: s.tag, tagType: s.tagType, tag2: s.tag2, tag2Type: s.tag2Type,
              mv: s.mv, explicit: s.explicit
            };
          })
        };
        $('#zbw511_daily_stylechip span').textContent = zbw511StyleCache.name;
        zbw511List = zbw511StyleCache.list;
        zbw511Selected = {};
        zbw511Render();
      }).catch(function (err) { ZH.toast(err.message); });
    }

    /* 进入 / 退出筛选模式 */
    function zbw511EnterFilter() {
      zbw511Filter = true;
      zbw511Selected = {};
      zbw511List.forEach(function (s) { zbw511Selected[s.id] = true; });
      $('#zbw511_app').classList.add('is-filter');
      $('#zbw511_daily_selbar').hidden = false;
      $('#zbw511_daily_sheet').hidden = false;
      $('#zbw511_daily_sheetinfo span').textContent = '含' + zbw511List.length +
        '首VIP专享下载歌曲，您已尊享特权。其中' + zbw511List.length + '首应版权方要求，下载后仅限VIP有效期内云音乐本地播放。';
      zbw511Render();
    }

    function zbw511ExitFilter() {
      if (!zbw511Filter) return;
      zbw511Filter = false;
      zbw511Selected = {};
      $('#zbw511_app').classList.remove('is-filter');
      $('#zbw511_daily_selbar').hidden = true;
      $('#zbw511_daily_sheet').hidden = true;
      zbw511Render();
    }

    /* 列表点击：筛选模式切换勾选；普通模式播放/更多 */
    $('#zbw511_daily_list').addEventListener('click', function (e) {
      var zbw511Row = e.target.closest('.zbw511_daily__row');
      if (!zbw511Row) return;
      var zbw511Song = zbw511FindSong(zbw511Row.dataset.id);
      if (zbw511Filter) {
        e.preventDefault();
        zbw511Selected[zbw511Song.id] = !zbw511Selected[zbw511Song.id];
        var zbw511Box = zbw511Row.querySelector('.zbw511_daily__rowcheck');
        if (zbw511Box) zbw511Box.classList.toggle('is-on', !!zbw511Selected[zbw511Song.id]);
        zbw511RenderSelectAll();
        return;
      }
      if (e.target.closest('[data-play]')) {
        ZH.pbPlay({ id: zbw511Song.id, name: zbw511Song.name, artist: zbw511Song.artist, img: zbw511Song.img, dur: 228, t: 0 });
        ZH.toast('正在播放：' + zbw511Song.name);
        syncBar(zbw511Song);
        return;
      }
      if (e.target.closest('[data-more]')) {
        ZH.toast('「' + zbw511Song.name + '」：收藏 / 下载 / 评论（演示）');
      }
    });

    /* 播放全部：当前列表第一首 */
    $('#zbw511_daily_playall').addEventListener('click', function () {
      var zbw511First = zbw511List[0] || {};
      if (zbw511First.id) location.href = 'player.html?id=' + encodeURIComponent(zbw511First.id);
    });

    /* 分段切换 */
    $('#zbw511_daily_seg').addEventListener('click', function (e) {
      var zbw511Btn = e.target.closest('button'); if (!zbw511Btn) return;
      zbw511SwitchMode(zbw511Btn.dataset.seg);
    });

    /* 筛选：全选 / 完成 / 底部操作 */
    $('#zbw511_daily_filter').addEventListener('click', function () { zbw511EnterFilter(); });
    $('#zbw511_daily_selall').addEventListener('click', function () {
      var zbw511All = zbw511List.every(function (s) { return zbw511Selected[s.id]; });
      zbw511Selected = {};
      if (!zbw511All) zbw511List.forEach(function (s) { zbw511Selected[s.id] = true; });
      zbw511Render();
    });
    $('#zbw511_daily_done').addEventListener('click', function () {
      zbw511ExitFilter();
      ZH.toast('已完成筛选');
    });
    $('#zbw511_daily_sheet').addEventListener('click', function (e) {
      var zbw511Btn = e.target.closest('[data-act]'); if (!zbw511Btn) return;
      var zbw511Count = Object.keys(zbw511Selected).filter(function (k) { return zbw511Selected[k]; }).length;
      ZH.toast(zbw511Btn.dataset.act + '：已选 ' + zbw511Count + ' 首（演示）');
    });
    $('#zbw511_daily_stylechip').addEventListener('click', function () {
      ZH.toast('风格：嘻哈/说唱（更多风格演示中）');
    });

    $('#zbw511_daily_back').addEventListener('click', function () { history.length > 1 ? history.back() : location.href = 'index.html'; });
    $('#zbw511_daily_more').addEventListener('click', function () { ZH.toast('更多：分享 / 设置（演示）'); });
    $('#zbw511_daily_historybtn').addEventListener('click', function () { ZH.toast('历史日推为 VIP 功能（演示）'); });
    $('#zbw511_daily_history').addEventListener('click', function () { ZH.toast('收听历史（演示）'); });

    /* 底部迷你播放条：优先显示当前播放，否则第一首 */
    var zbw511Cur = ZH.pbCurrent();
    syncBar(zbw511Cur && zbw511Cur.name ? zbw511Cur : { id: 1, name: '日不落', artist: '蔡依林', img: 'images/daily/daily01.jpg' });
    $('#zbw511_daily_plistbtn').addEventListener('click', function () { ZH.toast('播放列表：共 ' + zbw511List.length + ' 首（演示）'); });
    $('#zbw511_daily_ptoggle').addEventListener('click', function () {
      var zbw511Bar = $('#zbw511_daily_pbar');
      var zbw511Playing = !zbw511Bar.classList.contains('is-paused');
      zbw511Bar.classList.toggle('is-paused', zbw511Playing);
      this.classList.toggle('is-playing', !zbw511Playing);
      this.innerHTML = ZH.icon(zbw511Playing ? 'play' : 'pause');
      $('#zbw511_daily_pcover').classList.toggle('is-spin', !zbw511Playing);
      if (zbw511Playing) {
        ZH.pbPause();
      } else {
        var zbw511Now = ZH.pbCurrent();
        if (ZH.audio.same(zbw511Now.id || 1, zbw511Now.name || '日不落')) ZH.audio.resume();
        else ZH.audio.play(zbw511Now.id || 1, zbw511Now.name || '日不落');
      }
    });

    zbw511LoadDaily();

    /* 同步底部播放条内容与链接 */
    function syncBar(song) {
      if (!song || !song.name) return;
      $('#zbw511_daily_pname').textContent = song.name;
      $('#zbw511_daily_partist').textContent = song.artist || '';
      var zbw511Cover = $('#zbw511_daily_pcover img');
      if (song.img || song.cover) zbw511Cover.src = song.img || song.cover;
      var zbw511Href = song.id ? 'player.html?id=' + encodeURIComponent(song.id) : 'player.html?id=1';
      $('#zbw511_daily_pcover').href = zbw511Href;
      $('#zbw511_daily_pinfo').href = zbw511Href;
      $('#zbw511_daily_pcover').classList.add('is-spin');
      $('#zbw511_daily_pbar').classList.remove('is-paused');
      $('#zbw511_daily_ptoggle').innerHTML = ZH.icon('pause');
    }
  }

  /* 心动模式：按播放历史偏好从推荐接口挑歌，直接进入播放页播放 */
  function zbw511HeartPlay() {
    var zbw511Artists = [];
    try {
      JSON.parse(localStorage.getItem('zbw511_play_history') || '[]').forEach(function (h) {
        if (h.artist && zbw511Artists.indexOf(h.artist) === -1) zbw511Artists.push(h.artist);
      });
    } catch (e) { zbw511Artists = []; }
    zbw511API.getData('/song/recommend?artists=' + encodeURIComponent(zbw511Artists.slice(0, 8).join(',')), 'data/daily.json').then(function (res) {
      var zbw511List = (res.data && res.data.list) || [];
      if (!zbw511List.length) { ZH.toast('暂无推荐歌曲'); return; }
      var zbw511Top = zbw511List.slice(0, Math.min(3, zbw511List.length));
      var zbw511Pick = zbw511Top[Math.floor(Math.random() * zbw511Top.length)];
      ZH.pbPlay({ id: zbw511Pick.id, name: zbw511Pick.name, artist: zbw511Pick.artist, img: zbw511Pick.img, dur: 228, t: 0 });
      console.log('[zbw511] 心动模式：依据 ' + zbw511Artists.length + ' 位常听艺人推荐《' + zbw511Pick.name + '》');
      location.href = 'player.html?id=' + encodeURIComponent(zbw511Pick.id) + '&heart=1';
    }).catch(function (err) { ZH.toast(err.message); });
  }

  /* 数字格式化：650w+ / 1.2亿 */
  function zbw511FmtNum(zbw511Num) {
    var zbw511N = +zbw511Num || 0;
    if (zbw511N >= 100000000) return (zbw511N / 100000000).toFixed(1) + '亿';
    if (zbw511N >= 10000) return Math.round(zbw511N / 10000) + 'w';
    return String(zbw511N);
  }

  /* ================= 登录 / 注册 ================= */
  function zbw511IsEmail(zbw511Str) {
    return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(zbw511Str);
  }
  function zbw511FormError(zbw511El, zbw511Msg) {
    if (zbw511El) zbw511El.textContent = zbw511Msg || "";
  }

  /* 登录页：默认手机号验证码登录外观（1:1），「其他登录方式」切换账号密码并调用 /api/user/login */
  function pageLogin() {
    var form = $('#zbw511_loginform');
    if (!form) return;
    var cc = $('#zbw511_lgcc');
    var userInput = $('#zbw511_loginuser');
    var pwdRow = $('#zbw511_lgpwdrow');
    var pwdInput = $('#zbw511_loginpwd');
    var submit = $('#zbw511_loginsubmit');
    var check = $('#zbw511_lgcheck');
    var other = $('#zbw511_lgother');
    var params = new URLSearchParams(location.search);
    var redirect = params.get('redirect') || 'mine.html';
    /* 只允许站内相对页面，避免被构造成外部跳转 */
    if (!/^[A-Za-z0-9_-]+\.html(\?[^#]*)?$/.test(redirect)) redirect = 'mine.html';
    var mode = 'code';

    /* 两种模式共用同一套视觉：验证码登录 / 账号密码登录 */
    function setMode(next) {
      mode = next;
      if (mode === 'account') {
        cc.textContent = '账号';
        userInput.type = 'text';
        userInput.placeholder = '输入用户名';
        pwdRow.removeAttribute('hidden');
        submit.textContent = '账号密码登录';
        other.innerHTML = '验证码登录' + ZH.icon('right', 'zbw511_lg__chev');
      } else {
        cc.innerHTML = '+86' + ZH.icon('down', 'zbw511_lg__arrow');
        userInput.type = 'tel';
        userInput.placeholder = '输入手机号';
        pwdRow.setAttribute('hidden', '');
        pwdInput.value = '';
        submit.textContent = '验证码登录';
        other.innerHTML = '其他登录方式' + ZH.icon('right', 'zbw511_lg__chev');
      }
      userInput.value = '';
    }

    /* 从后台拦截或注册成功跳来时的回填 */
    if (params.get('redirect') || params.get('username')) setMode('account');
    if (params.get('username')) userInput.value = params.get('username');

    other.addEventListener('click', function () { setMode(mode === 'code' ? 'account' : 'code'); });
    check.addEventListener('click', function () { check.classList.toggle('is-on'); });
    $$('.zbw511_lg__agreetext a, .zbw511_lg__bottom a[data-tip]').forEach(function (a) {
      a.addEventListener('click', function () { ZH.toast(a.dataset.tip + '为演示入口'); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var account = userInput.value.trim();
      if (mode === 'code') {
        if (!account) { ZH.toast('请输入手机号'); return; }
        if (!/^1\d{10}$/.test(account)) { ZH.toast('请输入正确的手机号'); return; }
        ZH.toast('验证码登录为演示功能，已切换到账号密码登录');
        setMode('account');
        return;
      }
      var password = pwdInput.value;
      if (!account || !password) { ZH.toast('请输入用户名和密码'); return; }
      if (!check.classList.contains('is-on')) { ZH.toast('请先阅读并同意服务条款和隐私政策'); return; }
      submit.disabled = true;
      submit.textContent = '登录中…';
      zbw511API.login(account, password).then(function (res) {
        console.log('[zbw511] /api/user/login 返回：', res);
        if (res.code === 0) {
          ZH.toast('登录成功');
          setTimeout(function () { location.replace(redirect); }, 600);
          return;
        }
        ZH.toast(res.msg || '登录失败');
      }).catch(function (zbw511E) {
        console.error('[zbw511] 登录异常：', zbw511E);
        ZH.toast('网络异常，请确认 backend 已启动');
      }).then(function () {
        submit.disabled = false;
        submit.textContent = '账号密码登录';
      });
    });
  }

  /* 注册页：用户名 6~16 位、邮箱格式、密码 8~20 位且含字母数字、两次一致 */
  function pageRegister() {
    var form = $('#zbw511_regform');
    if (!form) return;
    var err = $('#zbw511_regerr');
    var submit = $('#zbw511_regsubmit');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var username = $('#zbw511_reguser').value.trim();
      var email = $('#zbw511_regemail').value.trim();
      var pwd = $('#zbw511_regpwd').value;
      var pwd2 = $('#zbw511_regpwd2').value;
      zbw511FormError(err, "");
      var msg = "";
      if (username.length < 6 || username.length > 16) msg = '用户名长度需为 6~16 位';
      else if (!zbw511IsEmail(email)) msg = '邮箱格式不正确';
      else if (pwd.length < 8 || pwd.length > 20) msg = '密码长度需为 8~20 位';
      else if (!/[A-Za-z]/.test(pwd) || !/\d/.test(pwd)) msg = '密码需同时包含字母和数字';
      else if (pwd !== pwd2) msg = '两次输入的密码不一致';
      if (msg) { zbw511FormError(err, msg); ZH.toast(msg); return; }

      submit.disabled = true;
      submit.textContent = '注册中…';
      zbw511API.register(username, pwd, email, username).then(function (res) {
        console.log('[zbw511] /api/user/register 返回：', res);
        if (res.code === 0) {
          ZH.toast('注册成功，即将跳转登录');
          setTimeout(function () {
            location.replace('login.html?username=' + encodeURIComponent(username));
          }, 1200);
          return;
        }
        zbw511FormError(err, res.msg || '注册失败');
        ZH.toast(res.msg || '注册失败');
      }).catch(function (zbw511E) {
        console.error('[zbw511] 注册异常：', zbw511E);
        zbw511FormError(err, '网络异常，请确认 backend 已启动');
      }).then(function () {
        submit.disabled = false;
        submit.textContent = '注 册';
      });
    });
  }

  /* ================= AI 乐评页 ai（仅界面演示） ================= */
  function pageAI() {
    var zbw511Input = $('#zbw511_aiq');
    var zbw511Btn = $('#zbw511_aigo');
    var zbw511Out = $('#zbw511_aiout');
    if (!zbw511Input || !zbw511Btn || !zbw511Out) return;

    /* ============================================================
       预留：接入真实大模型（DeepSeek / 豆包等）时，请由后端代理调用。
       前端只传歌名、只收结果，严禁在前端写死任何 API Key。
       后端需新增 POST /api/ai/review { song }，密钥放 backend/.env：
         const key = process.env.LLM_API_KEY; // 仅后端可读
       前端对接时把下方 zbw511CardHTML 的模拟数据替换为：
         fetch('/api/ai/review', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ song: name })
         }).then(function (r) { return r.json(); })
           .then(function (res) { if (res.code === 0) zbw511Out.innerHTML = zbw511CardHTML(res.data); });
       ============================================================ */

    var ZBW511_AI_STYLES = ['流行', '华语流行', '民谣', '另类摇滚', 'R&B', '说唱', '电子', '国风'];
    var ZBW511_AI_MOODS = ['温柔而克制', '热烈又真诚', '干净通透', '带着一点怀旧', '松弛自在', '锋利而坦率'];
    var ZBW511_AI_SCENES = ['深夜独处的耳机里', '通勤路上的车窗边', '雨天午后的房间', '散场后的回家路上', '清晨刚醒来的片刻'];
    var ZBW511_AI_TOPICS = ['成长与告别', '城市里的孤独感', '不动声色的喜欢', '与自我和解', '对远方的想象', '时间留下的痕迹'];
    var ZBW511_AI_OPEN = [
      '前奏一响，情绪就有了落脚的地方。',
      '这首歌没有急着讨好耳朵，而是先把氛围铺开。',
      '旋律的第一句走得很稳，像是早就想好了要说什么。',
      '开场的编曲很克制，留白反而让人更愿意听下去。'
    ];
    var ZBW511_AI_RHYTHM = [
      '主歌的咬字松弛，副歌才把力气缓缓交出来，层次因此格外清楚。',
      '节奏推进不疾不徐，鼓点落在情绪该落地的地方，听感很顺。',
      '编曲把空间感做得很好，人声始终站在最前面，不被配器淹没。',
      '和弦走向不算复杂，但每次转调都恰好在情绪需要的时候出现。'
    ];
    var ZBW511_AI_LYRIC = [
      '歌词没有堆砌辞藻，几句日常细节就把画面立住了。',
      '词作把宏大的情绪拆成很小的生活切片，反而更容易共情。',
      '副歌那句反复出现，听两遍就会跟着哼，是最抓耳的记忆点。',
      '文字留了余地，没有把话说满，恰好与旋律的空白互相成全。'
    ];
    var ZBW511_AI_END = [
      '适合在夜里单曲循环，也适合推荐给懂你的人。',
      '它不算惊艳，却足够耐听，属于会慢慢长在歌单里的作品。',
      '推荐戴上耳机完整听一遍，细节比外放时丰富得多。',
      '如果你最近恰好有点疲惫，这首歌大概能接住那点情绪。'
    ];

    function zbw511Hash(str) {
      var h = 0;
      for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
      return h;
    }
    function zbw511Pick(arr, seed, off) { return arr[(seed + off * 7) % arr.length]; }

    /* 生成乐评卡片（本地模板 + 歌名哈希，保证同一歌名结果稳定可复现） */
    function zbw511CardHTML(name, seed) {
      var score = (8 + (seed % 16) / 10).toFixed(1);
      var style = zbw511Pick(ZBW511_AI_STYLES, seed, 1);
      var mood = zbw511Pick(ZBW511_AI_MOODS, seed, 2);
      var scene = zbw511Pick(ZBW511_AI_SCENES, seed, 3);
      var topic = zbw511Pick(ZBW511_AI_TOPICS, seed, 4);
      var p1 = '《' + name + '》给人的第一印象是' + mood + '。' + zbw511Pick(ZBW511_AI_OPEN, seed, 5);
      var p2 = zbw511Pick(ZBW511_AI_RHYTHM, seed, 6) + '在' + scene + '聆听时，' + topic + '的情绪会被慢慢放大。';
      var p3 = zbw511Pick(ZBW511_AI_LYRIC, seed, 7) + zbw511Pick(ZBW511_AI_END, seed, 8);
      return '<div class="zbw511_aicard zbw511-rise">' +
        '<div class="zbw511_aicard__top">' +
        '<span class="zbw511_aicard__cover">' + ZH.icon('disc') + '</span>' +
        '<div class="zbw511_aicard__id"><div class="zbw511_aicard__name">《' + ZH.esc(name) + '》</div>' +
        '<div class="zbw511_aicard__sub">AI 乐评 · 模拟生成</div></div>' +
        '<div class="zbw511_aicard__score"><b>' + score + '</b><span>AI 评分</span></div></div>' +
        '<div class="zbw511_aicard__tags"><span class="zbw511_tag">风格 · ' + style + '</span>' +
        '<span class="zbw511_tag">情绪 · ' + mood + '</span><span class="zbw511_tag">主题 · ' + topic + '</span></div>' +
        '<p class="zbw511_aicard__p">' + ZH.esc(p1) + '</p>' +
        '<p class="zbw511_aicard__p">' + ZH.esc(p2) + '</p>' +
        '<p class="zbw511_aicard__p">' + ZH.esc(p3) + '</p>' +
        '<div class="zbw511_aicard__note">本乐评由 AI 模型模拟生成，仅用于课程演示，不代表真实听感。</div></div>';
    }

    var zbw511Loading = false;
    function zbw511Generate() {
      if (zbw511Loading) return;
      var name = zbw511Input.value.trim();
      if (!name) { ZH.toast('请输入歌名'); zbw511Input.focus(); return; }
      zbw511Loading = true;
      zbw511Btn.disabled = true;
      zbw511Btn.textContent = '生成中…';
      zbw511Out.innerHTML = '<div class="zbw511_ailoading"><i></i><i></i><i></i><span>AI 正在聆听《' + ZH.esc(name) + '》…</span></div>';
      setTimeout(function () {
        zbw511Out.innerHTML = zbw511CardHTML(name, zbw511Hash(name));
        zbw511Loading = false;
        zbw511Btn.disabled = false;
        zbw511Btn.textContent = '重新生成';
        ZH.toast('AI 乐评已生成');
      }, 1000);
    }

    zbw511Btn.addEventListener('click', zbw511Generate);
    zbw511Input.addEventListener('keydown', function (e) { if (e.key === 'Enter') zbw511Generate(); });
    $$('.zbw511_ai__ex').forEach(function (b) {
      b.addEventListener('click', function () { zbw511Input.value = b.dataset.kw; zbw511Input.focus(); });
    });
  }

  var ROUTER = {
    home: pageHome, music: pageMusic, chart: pageChart, playlist: pagePlaylist,
    player: pagePlayer, search: pageSearch, mine: pageMine, profile: pageProfile, admin: pageAdmin,
    daily: pageDaily, login: pageLogin, register: pageRegister, ai: pageAI
  };
  function boot() {
    var p = document.body.dataset.page;
    /* 后台管理页未登录拦截：跳转登录页并携带回跳地址 */
    if (p === 'admin' && !zbw511API.getToken()) {
      console.log('[zbw511] 未登录访问后台，跳转登录页');
      ZH.toast('请先登录后再进入后台');
      location.replace('login.html?redirect=admin.html');
      return;
    }
    if (ROUTER[p]) ROUTER[p]();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
