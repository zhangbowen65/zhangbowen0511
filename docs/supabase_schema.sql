-- ============================================================
-- 云音乐 · Supabase 建表脚本（T2）
-- 姓名：张博文  学号：24001010511  编写时间：2026-12-07
-- 用法：Supabase Dashboard → SQL Editor → 粘贴全部内容执行
-- 仅凭本文件即可重建数据库（含测试数据），后续建表/改表按执行顺序追加至本文件
-- ============================================================

-- ---------- 1. 分类/榜单表 categories ----------
create table if not exists public.categories (
  id          text primary key,            -- 榜单/分类标识，如 hot / cn / new / rap
  name        text not null,               -- 名称，如 热歌榜
  type        text not null default 'chart', -- 类型：chart 榜单 / playlist 歌单 / channel 频道
  description text default '',             -- 描述
  cover       text default '',             -- 封面图（本地路径）
  sort        int default 0                -- 排序权重
);

-- ---------- 2. 歌曲表 songs ----------
create table if not exists public.songs (
  id          bigint generated always as identity primary key,
  name        text not null,               -- 歌曲名
  artist      text not null,               -- 歌手
  cover       text default '',             -- 封面图（本地路径）
  plays       text default '0',            -- 播放数（展示文本，如 982.4万）
  play_count  bigint default 0,            -- 播放数（数值，供统计图表）
  mv          boolean default false,       -- 是否有 MV
  lyrics      text default '',             -- 歌词（按行分隔）
  duration    text default '04:00',        -- 时长
  category_id text references public.categories(id), -- 所属榜单/歌单
  created_at  timestamptz default now()
);

-- ---------- 3. 用户资料表 profiles ----------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nickname   text default '云村村民',
  avatar     text default 'images/avatars/me.jpg',
  gender     text default '',
  bio        text default '',
  created_at timestamptz default now()
);

-- ---------- 4. RLS 行级安全策略 ----------
alter table public.categories enable row level security;
alter table public.songs      enable row level security;
alter table public.profiles   enable row level security;

-- 公开读：任何人可浏览榜单/歌曲
create policy "zbw511_categories_read" on public.categories
  for select using (true);
create policy "zbw511_songs_read" on public.songs
  for select using (true);

-- 登录用户可写 songs / categories（后台管理用；未登录请求被 RLS 拒绝）
create policy "zbw511_songs_write" on public.songs
  for all to authenticated using (true) with check (true);
create policy "zbw511_categories_write" on public.categories
  for all to authenticated using (true) with check (true);

-- 用户资料：所有人可读，本人可改
create policy "zbw511_profiles_read" on public.profiles
  for select using (true);
create policy "zbw511_profiles_update" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- ---------- 5. 测试数据：categories ----------
insert into public.categories (id, name, type, description, cover, sort) values
  ('hot', '热歌榜', 'chart', '站内歌曲热度排行｜每周五更新', 'images/covers/pl2.jpg', 1),
  ('cn',  '原创榜', 'chart', '原创音乐人作品排行｜每周四更新', 'images/covers/pl1.jpg', 2),
  ('new', '新歌榜', 'chart', '最新发行作品排行｜每日更新', 'images/covers/new1.jpg', 3),
  ('rap', '说唱榜', 'chart', '中文说唱热度排行｜每周三更新', 'images/covers/mine4.jpg', 4)
on conflict (id) do nothing;

-- ---------- 6. 测试数据：songs（热歌榜 10 首） ----------
insert into public.songs (name, artist, cover, plays, play_count, mv, category_id) values
  ('日不落', '蔡依林', 'images/covers/nowplaying.jpg', '982.4万', 9824000, true,  'hot'),
  ('来自天堂的魔鬼', 'G.E.M.邓紫棋', 'images/covers/rec1.jpg', '874.1万', 8741000, true, 'hot'),
  ('后会无期', 'G.E.M.邓紫棋', 'images/covers/mine2.jpg', '763.9万', 7639000, false, 'hot'),
  ('两难pt.2', '加木', 'images/covers/new3.jpg', '620.3万', 6203000, false, 'hot'),
  ('全息恋人', '栒一鸣 Floscar', 'images/covers/rec2.jpg', '534.8万', 5348000, true, 'hot'),
  ('我们的爱', '黄霄雲', 'images/covers/new1.jpg', '471.2万', 4712000, false, 'hot'),
  ('我不难过', '孙燕姿', 'images/covers/new2.jpg', '389.6万', 3896000, false, 'hot'),
  ('Ticking Away', 'VALORANT/Grabbitz/bbno$', 'images/covers/rec3.jpg', '344.0万', 3440000, true, 'hot'),
  ('光年之外', 'G.E.M.邓紫棋', 'images/covers/pl4.jpg', '301.7万', 3017000, false, 'hot'),
  ('真真假假美猴王', '连麻Swimming', 'images/covers/mine5.jpg', '268.5万', 2685000, false, 'hot');

-- ---------- 7. 测试数据：songs（原创榜 10 首） ----------
insert into public.songs (name, artist, cover, plays, play_count, mv, category_id) values
  ('秋天请假理由', '云村音乐人·阿YueYue', 'images/covers/pl1.jpg', '156.2万', 1562000, false, 'cn'),
  ('车窗外的风', '旅行新便利', 'images/covers/mine5.jpg', '134.9万', 1349000, true, 'cn'),
  ('失眠电台', '深夜飞行', 'images/covers/mine4.jpg', '121.4万', 1214000, false, 'cn'),
  ('未定义世代', 'UDG说唱合辑', 'images/banners/udg.jpg', '118.7万', 1187000, true, 'cn'),
  ('轻舟已过', '岁月神偷乐队', 'images/covers/pl3.jpg', '98.3万', 983000, false, 'cn'),
  ('心碎英文歌', 'Daya Cover', 'images/covers/rec3.jpg', '87.1万', 871000, false, 'cn'),
  ('青春纪念册', '华语偶像团体', 'images/channels/chan07.jpg', '76.8万', 768000, true, 'cn'),
  ('行走的CD', '林俊杰致敬企划', 'images/channels/chan04.jpg', '65.4万', 654000, false, 'cn'),
  ('硬核节拍', 'MC小旭', 'images/channels/chan03.jpg', '54.9万', 549000, false, 'cn'),
  ('漫游指南', '多样频道', 'images/channels/chan01.jpg', '43.2万', 432000, false, 'cn');

-- ---------- 8. 测试数据：songs（新歌榜 10 首） ----------
insert into public.songs (name, artist, cover, plays, play_count, mv, category_id) values
  ('我们的爱 (Live)', '黄霄雲', 'images/covers/new1.jpg', '89.4万', 894000, true, 'new'),
  ('两难pt.2 (Remix)', '加木', 'images/covers/new3.jpg', '83.1万', 831000, false, 'new'),
  ('首波作品上线', '春 × ATM Hanson', 'images/banners/udg.jpg', '78.6万', 786000, false, 'new'),
  ('全息恋人 (Live)', '栒一鸣 Floscar', 'images/covers/rec2.jpg', '71.2万', 712000, true, 'new'),
  ('我想当海阔天空的鱼', '法老', 'images/channels/chan02.jpg', '66.9万', 669000, false, 'new'),
  ('日落大道', '逃跑计划', 'images/covers/nowplaying.jpg', '58.3万', 583000, false, 'new'),
  ('2026神曲精选', '歌单广场', 'images/covers/pl3.jpg', '49.7万', 497000, false, 'new'),
  ('情歌解药', '黑胶VIP企划', 'images/channels/chan06.jpg', '41.5万', 415000, false, 'new'),
  ('后会无期 (重制版)', 'G.E.M.邓紫棋', 'images/covers/mine2.jpg', '36.8万', 368000, true, 'new'),
  ('午夜航班', '云村DJ', 'images/covers/mine4.jpg', '29.4万', 294000, false, 'new');

-- ---------- 9. 测试数据：songs（说唱榜 10 首） ----------
insert into public.songs (name, artist, cover, plays, play_count, mv, category_id) values
  ('巅峰对决', '杨和苏', 'images/covers/mine4.jpg', '233.8万', 2338000, true, 'rap'),
  ('Rhyme Master', 'GALI', 'images/channels/chan05.jpg', '198.6万', 1986000, true, 'rap'),
  ('地板气流', 'Capper', 'images/channels/chan03.jpg', '176.2万', 1762000, false, 'rap'),
  ('企划第一拍', '禾子先生说唱团', 'images/banners/udg.jpg', '154.4万', 1544000, true, 'rap'),
  ('野路子', '法老', 'images/channels/chan02.jpg', '132.9万', 1329000, false, 'rap'),
  ('旧金山之夜', '连麻Swimming', 'images/covers/mine5.jpg', '111.7万', 1117000, false, 'rap'),
  ('Beat of 2026', 'UDG制作人', 'images/banners/udg.jpg', '97.3万', 973000, true, 'rap'),
  ('说唱教科书', 'MC小旭', 'images/channels/chan03.jpg', '85.2万', 852000, false, 'rap'),
  ('天梯回响', '说唱巅峰企划', 'images/channels/chan07.jpg', '73.8万', 738000, true, 'rap'),
  ('中文说唱荣光', '云村rapper联盟', 'images/channels/chan05.jpg', '62.6万', 626000, false, 'rap');
