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

  /* 通用：歌曲点击 → 写入全局播放状态 */
  function playSong(song) {
    ZH.pbPlay(song);
    ZH.toast('开始播放：' + song.name + ' - ' + song.artist);
  }

  /* 通用：歌曲链接（有 id 走播放页 URL 传参，否则回退歌单页） */
  function songHref(s) {
    return s && s.id ? 'player.html?id=' + encodeURIComponent(s.id) : 'playlist.html';
  }

  /* 通用：歌曲行 HTML */
  function songRowHTML(s, i, opts) {
    opts = opts || {};
    var idx = opts.index ? '<span class="zbw511_song__idx' + (i < 3 ? ' is-top' : '') + '">' + (i + 1) + '</span>' : '';
    var chip = s.tag ? '<span class="zbw511_chip ' + (s.tagType === 'heart' ? 'zbw511_chip--heart' : s.tagType === 'vip' ? 'zbw511_chip--gray' : s.tagType === 'red' ? 'zbw511_chip--fill' : '') + '">' +
      (s.tagType === 'heart' ? ZH.icon('heart', 'zbw511-ic--sm') : '') + ZH.esc(s.tag) + '</span>' : '';
    var right = opts.like ? '<button class="zbw511_like" data-likes="' + (s.likeCount || 0) + '">' + ZH.icon('heartLine') + '<span>' + ZH.fmt(s.likeCount || 0) + '</span></button>'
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
      if (likeBtn) { toggleLike(likeBtn); return; }
      if (e.target.closest('a')) return;
      playSong({ id: +li.dataset.id || undefined, name: name, artist: artist, img: img });
      $$('.zbw511_song__name', root).forEach(function (n) { n.classList.remove('is-play'); });
      var cur = $('.zbw511_song__name', li); if (cur) cur.classList.add('is-play');
    });
  }
  /* 点赞心跳动画 */
  function toggleLike(btn) {
    var on = btn.classList.toggle('is-on');
    btn.classList.remove('is-beat'); void btn.offsetWidth; btn.classList.add('is-beat');
    var n = +btn.dataset.likes + (on ? 1 : -1);
    btn.dataset.likes = n;
    btn.innerHTML = ZH.icon(on ? 'heart' : 'heartLine') + '<span>' + ZH.fmt(n) + '</span>';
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
  function renderHome(d) {
      /* 三张竖版大卡：整卡截图 1:1（文字与渐变已含在图内）；链接带歌单 id */
      var zbw511VcardIds = ['pl2026cn', 'plradar', 'pljazz'];
      $('#zbw511_vcards').innerHTML = d.vcards.map(function (c, i) {
        /* 第一张进入每日推荐；第二张进入心动模式（按喜好推荐）；第三张进入歌单 */
        var zbw511Href = i === 0 ? 'daily.html' : (i === 1 ? 'heart.html' : 'playlist.html?id=' + zbw511VcardIds[i]);
        return '<a class="zbw511_vcard" href="' + zbw511Href + '"><img src="' + ZH.esc(c.img) + '" data-ph="' + ZH.esc(c.title) + '" alt="' + ZH.esc(c.title) + '"></a>';
      }).join('');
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
          var zbw511Href = p.id ? 'playlist.html?id=' + encodeURIComponent(p.id) : 'playlist.html';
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
        var zbw511PlayHref = zbw511First.id ? 'player.html?id=' + encodeURIComponent(zbw511First.id) : 'player.html';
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
        '<div class="zbw511_plhead__acts"><a class="zbw511_btn zbw511-btn--red" href="' + (zbw511Songs[0] && zbw511Songs[0].id ? 'player.html?id=' + zbw511Songs[0].id : 'player.html') + '">' + ZH.icon('play', 'zbw511-ic--sm') + '播放全部</a>' +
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
      zbw511SongId ? zbw511API.getData('/song/detail?id=' + encodeURIComponent(zbw511SongId)) : Promise.resolve({ code: -1, data: null }),
      zbw511API.getData('/song/list?size=3')
    ]).then(function (zbw511Results) {
      var zbw511Local = zbw511Results[0];
      var zbw511Detail = zbw511Results[1];
      var zbw511Rec = zbw511Results[2];
      var zbw511Song, zbw511Lyrics;
      if (zbw511Detail.code === 0 && zbw511Detail.data && zbw511Detail.data.song) {
        zbw511Song = zbw511Detail.data.song;
        zbw511Lyrics = zbw511ParseLyrics(zbw511Song.lyrics);
        if (!zbw511Lyrics.length) {
          console.log('[zbw511] 歌曲「' + zbw511Song.name + '」暂无歌词数据，展示演示歌词');
          zbw511Lyrics = zbw511Local.lyrics;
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
      $('#zbw511_pbg').src = d.song.bg; $('#zbw511_pbg').addEventListener('error', function () { this.style.display = 'none'; });
      $('#zbw511_vinylimg').src = s.cover;
      $('#zbw511_pname').textContent = s.name;
      $('#zbw511_partist').textContent = s.artist + ' · ' + (s.album || '单曲');
      $('#zbw511_lyr').innerHTML = zbw511Lyrics.length ? zbw511Lyrics.map(function (l, i) {
        return '<div class="zbw511_lyr__line" data-t="' + l.t + '" data-i="' + i + '">' + ZH.esc(l.text) + '</div>';
      }).join('') : '<div class="zbw511_lyr__line is-cur" data-t="0" data-i="0">暂无歌词</div>';
      /* --- 唱片旋转 + 播放/暂停 --- */
      var vinyl = $('#zbw511_vinyl'), needle = $('#zbw511_needle'), main = $('#zbw511_pmain');
      function fmtT(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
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
        needle.classList.toggle('is-down', on);
        main.innerHTML = ZH.icon(on ? 'pause' : 'play', 'zbw511-ic--lg');
        clearTimeout(raf); if (on) tick();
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
      setPlay(true);
      if (zbw511HeartMode) setTimeout(function () { ZH.toast('心动模式：根据你的喜好为你播放'); }, 500);
      /* 相关推荐：优先接口歌曲（带 id，可跳转播放页），失败用本地 */
      var zbw511RecList = d.recommend;
      if (zbw511Rec.code === 0 && zbw511Rec.data && zbw511Rec.data.list && zbw511Rec.data.list.length) {
        zbw511RecList = zbw511Rec.data.list.map(function (r) {
          return { id: r.id, name: r.name, artist: r.artist, img: r.img };
        });
      }
      $('#zbw511_precommend').innerHTML = zbw511RecList.map(function (r) {
        return '<button class="zbw511_tag" data-id="' + (r.id || '') + '" data-song="' + ZH.esc(r.name) + '" data-artist="' + ZH.esc(r.artist) + '" data-img="' + ZH.esc(r.img) + '">' +
          '<img src="' + ZH.esc(r.img) + '" data-ph="' + ZH.esc(r.name) + '" alt="" style="width:22px;height:22px;border-radius:4px">' + ZH.esc(r.name) + '</button>';
      }).join('');
      $('#zbw511_precommend').addEventListener('click', function (e) {
        var b = e.target.closest('[data-song]'); if (!b) return;
        /* 带 id 的推荐歌曲：走 URL 传参重新加载播放页 */
        if (b.dataset.id) { location.href = 'player.html?id=' + encodeURIComponent(b.dataset.id); return; }
        s = { name: b.dataset.song, artist: b.dataset.artist, cover: b.dataset.img, dur: 210 };
        $('#zbw511_vinylimg').src = s.cover; $('#zbw511_pname').textContent = s.name; $('#zbw511_partist').textContent = s.artist + ' · 单曲';
        t = 0; setPlay(true); ZH.pbPlay({ name: s.name, artist: s.artist, img: s.cover, dur: s.dur, t: 0 });
        ZH.toast('切换到：' + s.name);
      });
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
      /* 默认视图：双列频道大图 1:1（整卡截图，文字渐变已含在图内），链接带歌单 id */
      var zbw511ChanIds = ['pl2026cn', 'plradar', 'pljazz', 'plrap2026', 'hot', 'cn', 'new', 'rap'];
      chan.innerHTML = d.channels.map(function (c, i) {
        return '<a class="zbw511_chan__card zbw511-fadein" style="animation-delay:' + i * 40 + 'ms" href="playlist.html?id=' + zbw511ChanIds[i % zbw511ChanIds.length] + '">' +
          '<img src="' + ZH.esc(c.img) + '" data-ph="' + ZH.esc(c.name) + '" alt="' + ZH.esc(c.name) + '"></a>';
      }).join('');
      $('#zbw511_hmenu').addEventListener('click', function () { ZH.toast('侧边栏（演示）'); });
      $('#zbw511_scan').addEventListener('click', function () { ZH.toast('扫一扫：识别周围正在播放的歌（演示）'); });
      $('#zbw511_sonic').addEventListener('click', function () { ZH.toast('语音搜索（演示）'); });
      /* --- 输入实时联想（输入时覆盖在频道图上方） --- */
      function suggest(kw) {
        if (!kw) { sug.classList.remove('is-open'); backToChan(); return; }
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
      function backToChan() { result.style.display = 'none'; chan.style.display = ''; }
      /* 执行搜索：单曲/歌单/歌手结果 */
      function doSearch() {
        var kw = input.value.trim();
        if (!kw) { ZH.toast('请输入搜索内容'); return; }
        sug.classList.remove('is-open');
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
        '<div class="zbw511_hero__nick">' + ZH.esc(u.nickname) + '<span class="zbw511_viptag"><i style="width:8px;height:8px;border-radius:50%;background:#d33a31;display:inline-block"></i>' + ZH.esc(u.vip) + '</span></div>' +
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
          return '<li class="zbw511_plrow zbw511-fadein" style="animation-delay:' + i * 45 + 'ms"><a class="zbw511_plrow__img" href="' + (p.id ? 'playlist.html?id=' + encodeURIComponent(p.id) : 'playlist.html') + '"><img src="' + ZH.esc(p.img) + '" data-ph="歌单" alt=""></a>' +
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
    }).catch(function (err) { ZH.toast(err.message); });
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

  /* ================= 后台 admin ================= */
  function pageAdmin() {
    var d;
    ZH.fetchJSON('data/admin.json').then(function (data) {
      d = data;
      $('#zbw511_stats').innerHTML = d.stats.map(function (s) {
        return '<div class="zbw511_stat"><div class="zbw511_stat__label">' + s.label + ZH.icon(s.icon, 'zbw511-ic--sm') + '</div>' +
          '<div class="zbw511_stat__num">' + s.num + '</div><div class="zbw511_stat__trend">' + s.trend + '</div></div>';
      }).join('');
      $('#zbw511_bars').innerHTML = d.weekly.map(function (w) {
        return '<div class="zbw511_bar"><i style="height:0" data-h="' + w.v + '"></i>' + w.day + '</div>';
      }).join('');
      setTimeout(function () {
        $$('#zbw511_bars i').forEach(function (i) { i.style.height = i.dataset.h + '%'; });
      }, 100);
      /* --- 侧边栏路由切换 --- */
      var views = $$('.zbw511_admin-view'), menus = $$('.zbw511_admin-menu button');
      menus.forEach(function (m) {
        m.addEventListener('click', function () {
          if (!m.dataset.view) return;
          menus.forEach(function (x) { x.classList.toggle('is-on', x === m); });
          views.forEach(function (v) { v.classList.toggle('is-on', v.id === 'zbw511_view-' + m.dataset.view); });
          $('#zbw511_admintitle').textContent = m.textContent.trim();
        });
      });
      /* --- 歌曲检索 + 删除 + 上下架切换 --- */
      var songs = d.songs.slice();
      function renderSongs(kw) {
        var rows = songs.filter(function (s) {
          return !kw || (s.name + s.artist).toLowerCase().indexOf(kw.toLowerCase()) > -1;
        });
        $('#zbw511_songbody').innerHTML = rows.map(function (s) {
          return '<tr data-id="' + s.id + '"><td>' + s.id + '</td>' +
            '<td><div class="zbw511-songcell"><img src="' + ZH.esc(s.img) + '" data-ph="' + ZH.esc(s.name) + '" alt=""><span>' + ZH.esc(s.name) + '</span></div></td>' +
            '<td>' + ZH.esc(s.artist) + '</td><td>' + (s.plays / 10000).toFixed(1) + '万</td>' +
            '<td>' + (s.vip ? '<span class="zbw511_badge zbw511_badge--vip">VIP</span>' : '免费') + '</td>' +
            '<td><span class="zbw511_badge ' + (s.status === '上架' ? 'zbw511_badge--on' : 'zbw511_badge--off') + '">' + s.status + '</span></td>' +
            '<td><button class="zbw511_op" data-op="toggle">' + (s.status === '上架' ? '下架' : '上架') + '</button>' +
            '<button class="zbw511_op" data-op="del">删除</button></td></tr>';
        }).join('') || '<tr><td colspan="7" style="text-align:center;color:#98a2ad;padding:24px">未找到匹配歌曲</td></tr>';
        ZH.bindImgs($('#zbw511_songbody'));
      }
      renderSongs('');
      $('#zbw511_songkw').addEventListener('input', function () { renderSongs(this.value.trim()); });
      $('#zbw511_songbody').addEventListener('click', function (e) {
        var b = e.target.closest('[data-op]'); if (!b) return;
        var id = +b.closest('tr').dataset.id;
        var s = songs.filter(function (x) { return x.id === id; })[0];
        if (b.dataset.op === 'toggle') {
          s.status = s.status === '上架' ? '下架' : '上架';
          renderSongs($('#zbw511_songkw').value.trim());
          ZH.toast('《' + s.name + '》已' + s.status);
        } else {
          if (!confirm('确认删除《' + s.name + '》？此操作为前端演示。')) return;
          songs = songs.filter(function (x) { return x.id !== id; });
          renderSongs($('#zbw511_songkw').value.trim());
          ZH.toast('已删除');
        }
      });
      $('#zbw511_userbody').innerHTML = d.users.map(function (u) {
        return '<tr><td>' + u.id + '</td><td><div class="zbw511-songcell"><img src="' + ZH.esc(u.avatar) + '" data-ph="用户" alt="" style="border-radius:50%">' + ZH.esc(u.nick) + '</div></td>' +
          '<td>Lv.' + u.level + '</td><td>' + u.vip + '</td><td>' + u.reg + '</td>' +
          '<td><span class="zbw511_badge ' + (u.status === '正常' ? 'zbw511_badge--on' : 'zbw511_badge--off') + '">' + u.status + '</span></td>' +
          '<td><button class="zbw511_op" data-toast="已对用户「' + u.nick + '」执行操作（演示）">' + (u.status === '正常' ? '封禁' : '解封') + '</button></td></tr>';
      }).join('');
      $('#zbw511_orderbody').innerHTML = d.orders.map(function (o) {
        return '<tr><td>' + o.id + '</td><td>' + o.item + '</td><td>' + o.user + '</td><td>' + o.amount + '</td><td>' + o.time + '</td>' +
          '<td><span class="zbw511_badge ' + (o.status === '已支付' ? 'zbw511_badge--on' : o.status === '已退款' ? 'zbw511_badge--off' : 'zbw511_badge--vip') + '">' + o.status + '</span></td></tr>';
      }).join('');
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-toast]'); if (b) ZH.toast(b.dataset.toast);
      });
      ZH.bindImgs($('#zbw511_admin'));
    }).catch(function (err) { ZH.toast(err.message + '（请用本地服务器打开）'); });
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
        (s.mv ? '<button class="zbw511_daily__rowplay" data-play aria-label="播放">' + ZH.icon('play', 'zbw511-ic--sm') + '</button>' : '') +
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
    });

    zbw511LoadDaily();

    /* 同步底部播放条内容与链接 */
    function syncBar(song) {
      if (!song || !song.name) return;
      $('#zbw511_daily_pname').textContent = song.name;
      $('#zbw511_daily_partist').textContent = song.artist || '';
      var zbw511Cover = $('#zbw511_daily_pcover img');
      if (song.img || song.cover) zbw511Cover.src = song.img || song.cover;
      var zbw511Href = song.id ? 'player.html?id=' + encodeURIComponent(song.id) : 'player.html';
      $('#zbw511_daily_pcover').href = zbw511Href;
      $('#zbw511_daily_pinfo').href = zbw511Href;
      $('#zbw511_daily_pcover').classList.add('is-spin');
      $('#zbw511_daily_pbar').classList.remove('is-paused');
      $('#zbw511_daily_ptoggle').innerHTML = ZH.icon('pause');
    }
  }

  /* ================= 心动模式 heart：按喜好推荐歌单 ================= */
  function pageHeart() {
    var zbw511Shown = [];
    var zbw511History = [];
    try { zbw511History = JSON.parse(localStorage.getItem('zbw511_play_history') || '[]'); } catch (e) { zbw511History = []; }
    var zbw511Artists = [];
    zbw511History.forEach(function (h) {
      if (h.artist && zbw511Artists.indexOf(h.artist) === -1) zbw511Artists.push(h.artist);
    });
    zbw511Artists = zbw511Artists.slice(0, 8);

    function zbw511Load(zbw511Exclude) {
      var zbw511Url = '/song/recommend?artists=' + encodeURIComponent(zbw511Artists.join(',')) +
        (zbw511Exclude && zbw511Exclude.length ? '&exclude=' + zbw511Exclude.join(',') : '');
      zbw511API.getData(zbw511Url, 'data/daily.json').then(function (res) {
        var zbw511List = (res.data && res.data.list) || [];
        zbw511Shown = zbw511List;
        $('#zbw511_heart_basis').textContent = zbw511Artists.length
          ? '依据你的 ' + zbw511History.length + ' 条播放记录 · 常听：' + zbw511Artists.slice(0, 3).join('、')
          : '暂无播放记录，先按热度为你推荐（多听几首会更准）';
        $('#zbw511_heart_list').innerHTML = zbw511List.length ? zbw511List.map(function (s, i) {
          return '<li class="zbw511_heart__row zbw511-fadein" data-id="' + s.id + '" style="animation-delay:' + Math.min(i * 25, 300) + 'ms">' +
            '<a class="zbw511_daily__cover" href="' + songHref(s) + '"><img src="' + ZH.esc(s.img) + '" data-ph="' + ZH.esc(s.name) + '" alt="' + ZH.esc(s.name) + '"></a>' +
            '<div class="zbw511_daily__body"><div class="zbw511_daily__name">' + ZH.esc(s.name) + (s.explicit ? '<span class="zbw511_daily__explicit">E</span>' : '') + '</div>' +
            '<div class="zbw511_daily__sub"><span class="zbw511_heart__reason">' + ZH.esc(s.reason || '为你推荐') + '</span>' +
            '<span>' + ZH.esc(s.artist) + (s.album ? ' - ' + ZH.esc(s.album) : '') + '</span></div></div>' +
            (s.mv ? '<button class="zbw511_daily__rowplay" data-play aria-label="播放">' + ZH.icon('play', 'zbw511-ic--sm') + '</button>' : '') +
            '<button class="zbw511_daily__rowmore" data-more aria-label="更多">' + ZH.icon('more', 'zbw511-ic--sm') + '</button></li>';
        }).join('') : '<li class="zbw511_heart__empty">暂无推荐结果</li>';
        console.log('[zbw511] 心动模式推荐 ' + zbw511List.length + ' 首，依据艺人：' + (zbw511Artists.join('/') || '热度'));
      }).catch(function (err) { ZH.toast(err.message); });
    }

    $('#zbw511_heart_list').addEventListener('click', function (e) {
      var zbw511Row = e.target.closest('.zbw511_heart__row');
      if (!zbw511Row) return;
      var zbw511Song = zbw511Shown.filter(function (x) { return +x.id === +zbw511Row.dataset.id; })[0] || {};
      if (e.target.closest('[data-play]')) {
        ZH.pbPlay({ id: zbw511Song.id, name: zbw511Song.name, artist: zbw511Song.artist, img: zbw511Song.img, dur: 228, t: 0 });
        location.href = 'player.html?id=' + encodeURIComponent(zbw511Song.id) + '&heart=1';
        return;
      }
      if (e.target.closest('[data-more]')) ZH.toast('「' + zbw511Song.name + '」：收藏 / 下载 / 评论（演示）');
    });

    $('#zbw511_heart_playall').addEventListener('click', function () {
      var zbw511First = zbw511Shown[0];
      if (!zbw511First) { ZH.toast('暂无推荐歌曲'); return; }
      ZH.pbPlay({ id: zbw511First.id, name: zbw511First.name, artist: zbw511First.artist, img: zbw511First.img, dur: 228, t: 0 });
      location.href = 'player.html?id=' + encodeURIComponent(zbw511First.id) + '&heart=1';
    });
    $('#zbw511_heart_refresh').addEventListener('click', function () {
      zbw511Load(zbw511Shown.map(function (s) { return s.id; }));
      ZH.toast('已为你换一批');
    });
    $('#zbw511_heart_back').addEventListener('click', function () { history.length > 1 ? history.back() : location.href = 'index.html'; });
    $('#zbw511_heart_more').addEventListener('click', function () { ZH.toast('更多：口味设置 / 反馈（演示）'); });

    zbw511Load([]);
  }

  var ROUTER = {
    home: pageHome, music: pageMusic, chart: pageChart, playlist: pagePlaylist,
    player: pagePlayer, search: pageSearch, mine: pageMine, profile: pageProfile, admin: pageAdmin,
    daily: pageDaily, heart: pageHeart
  };
  function boot() {
    var p = document.body.dataset.page;
    if (ROUTER[p]) ROUTER[p]();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
