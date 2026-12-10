-- ============================================================
-- 云音乐 · 数据库初始化 SQL（可整文件重建）
-- 姓名：张博文 | 学号：24001010511
-- 时间：2026-12-07 | 大模型：GLM-5.3-Flash
-- 用法：node backend/tools/initdb.js（或任意 MySQL 客户端 source 本文件）
-- ============================================================

CREATE DATABASE IF NOT EXISTS zbw511_music DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE zbw511_music;

-- ---------- 1. 分类/榜单表 ----------
CREATE TABLE IF NOT EXISTS zbw511_categories (
  zbw511_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  zbw511_code VARCHAR(32) NOT NULL COMMENT '分类编码（接口查询用）',
  zbw511_name VARCHAR(64) NOT NULL COMMENT '分类名称',
  zbw511_type VARCHAR(16) NOT NULL COMMENT '类型：chart榜单/playlist歌单',
  zbw511_desc VARCHAR(255) DEFAULT '' COMMENT '简介',
  zbw511_cover VARCHAR(255) DEFAULT '' COMMENT '封面图（本地相对路径）',
  zbw511_plays VARCHAR(16) DEFAULT '0' COMMENT '播放量展示',
  zbw511_like_count INT DEFAULT 0 COMMENT '收藏数',
  zbw511_tags VARCHAR(64) DEFAULT '' COMMENT '标签，逗号分隔',
  zbw511_author VARCHAR(32) DEFAULT '' COMMENT '创建者',
  zbw511_sort INT DEFAULT 0 COMMENT '排序权重（越小越靠前）'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲分类/榜单表';

-- ---------- 2. 歌曲表 ----------
CREATE TABLE IF NOT EXISTS zbw511_songs (
  zbw511_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '歌曲ID',
  zbw511_name VARCHAR(128) NOT NULL COMMENT '歌名',
  zbw511_artist VARCHAR(128) NOT NULL COMMENT '歌手',
  zbw511_album VARCHAR(128) DEFAULT '' COMMENT '专辑',
  zbw511_cover VARCHAR(255) DEFAULT '' COMMENT '封面（本地相对路径）',
  zbw511_plays INT DEFAULT 0 COMMENT '播放次数',
  zbw511_mv TINYINT(1) DEFAULT 0 COMMENT '是否有MV 1有0无',
  zbw511_duration VARCHAR(8) DEFAULT '03:30' COMMENT '时长 mm:ss',
  zbw511_lyrics TEXT NULL COMMENT '歌词(JSON数组 [{t:秒,text:行}])',
  zbw511_tag VARCHAR(64) DEFAULT '' COMMENT '展示角标文案',
  zbw511_tag_type VARCHAR(16) DEFAULT 'gray' COMMENT '角标类型 heart/red/vip/gray',
  zbw511_tag2 VARCHAR(32) DEFAULT '' COMMENT '第二角标文案',
  zbw511_tag2_type VARCHAR(16) DEFAULT 'gray' COMMENT '第二角标类型',
  zbw511_explicit TINYINT DEFAULT 0 COMMENT 'E 标记（1 显示）',
  zbw511_category_id INT NOT NULL COMMENT '所属分类ID',
  zbw511_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  CONSTRAINT zbw511_fk_song_category FOREIGN KEY (zbw511_category_id)
    REFERENCES zbw511_categories (zbw511_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲表';

-- ---------- 3. 用户资料表 ----------
CREATE TABLE IF NOT EXISTS zbw511_profiles (
  zbw511_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  zbw511_username VARCHAR(32) NOT NULL COMMENT '用户名（唯一）',
  zbw511_email VARCHAR(64) DEFAULT '' COMMENT '邮箱',
  zbw511_password CHAR(64) NOT NULL COMMENT '密码密文 sha256(盐+密码)',
  zbw511_salt CHAR(16) NOT NULL COMMENT '加盐随机串',
  zbw511_nickname VARCHAR(32) DEFAULT '' COMMENT '昵称',
  zbw511_avatar VARCHAR(255) DEFAULT 'images/avatars/me.jpg' COMMENT '头像（本地路径）',
  zbw511_bio VARCHAR(255) DEFAULT '' COMMENT '个人简介',
  zbw511_is_admin TINYINT(1) DEFAULT 0 COMMENT '是否管理员 1是0否',
  zbw511_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  UNIQUE KEY zbw511_uniq_username (zbw511_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户资料表';

-- ---------- 4. 登录令牌表 ----------
CREATE TABLE IF NOT EXISTS zbw511_tokens (
  zbw511_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '令牌ID',
  zbw511_user_id INT NOT NULL COMMENT '用户ID',
  zbw511_token CHAR(32) NOT NULL COMMENT '随机token',
  zbw511_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '签发时间',
  CONSTRAINT zbw511_fk_token_user FOREIGN KEY (zbw511_user_id)
    REFERENCES zbw511_profiles (zbw511_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录令牌表';

-- ============================================================
-- 测试数据（每表 ≥8 条，均有真实业务意义）
-- ============================================================

INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort) VALUES
('hot',      '热歌榜',             'chart',    '站内歌曲热度排行｜每周五更新', 'images/covers/pl2.jpg', '982.4万', 128900, '华语,流行', '云音乐官方', 1),
('cn',       '原创榜',             'chart',    '原创音乐人作品排行｜每周四更新', 'images/covers/pl1.jpg', '156.2万', 34210, '原创,独立', '云村音乐人', 2),
('new',      '新歌榜',             'chart',    '最新发行作品排行｜每日更新',   'images/covers/new1.jpg', '89.4万', 18600, '新歌,首发', '云音乐官方', 3),
('rap',      '说唱榜',             'chart',    '中文说唱热度排行｜每周三更新', 'images/channels/chan03.jpg', '432.7万', 56200, '说唱,中文', '云音乐官方', 4),
('pl2026cn', '华语经典顶流作品合集', 'playlist', '首首经典无损音质，一代人的青春前奏', 'images/covers/pl2.jpg', '2023.0万', 45210, '华语,经典,无损', '银河190117', 5),
('plradar',  '私人雷达歌单',        'playlist', '根据听歌口味实时生成的专属推荐', 'images/covers/mine1.jpg', '860.5万', 23180, '个性推荐,每日更新', '私人雷达', 6),
('pljazz',   '咖啡馆爵士精选',      'playlist', '适合工作学习的轻快爵士歌单',   'images/covers/mine3.jpg', '312.6万', 9870, '爵士,轻音乐', '咖啡馆主理人', 7),
('plrap2026','说唱巅峰对决合辑',    'playlist', '2026说唱巅峰对决现场收录',    'images/banners/banner2.jpg', '1508.2万', 31450, '说唱,现场', '天梯回响企划', 8);

INSERT INTO zbw511_songs
(zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_lyrics, zbw511_tag, zbw511_tag_type, zbw511_category_id, zbw511_created_at) VALUES
-- 热歌榜（分类1，共10首）
('日不落', '蔡依林', 'Love Life', 'images/covers/nowplaying.jpg', 9824000, 1, '03:48', NULL, '', 'gray', 1, DATE_SUB(NOW(), INTERVAL 90 DAY)),
('来自天堂的魔鬼', 'G.E.M.邓紫棋', '新的心跳', 'images/covers/rec1.jpg', 8741000, 1, '04:13', NULL, '超76%人播放', 'heart', 1, DATE_SUB(NOW(), INTERVAL 80 DAY)),
('后会无期', 'G.E.M.邓紫棋', '新的心跳', 'images/covers/mine2.jpg', 7639000, 0, '03:53', NULL, '', 'gray', 1, DATE_SUB(NOW(), INTERVAL 75 DAY)),
('两难pt.2', '加木', '两难', 'images/covers/new3.jpg', 6203000, 0, '03:12', NULL, '', 'gray', 1, DATE_SUB(NOW(), INTERVAL 60 DAY)),
('全息恋人', '栒一鸣 Floscar', '全息恋人', 'images/covers/rec2.jpg', 5348000, 1, '03:36', NULL, 'NO.23 热歌榜', 'red', 1, DATE_SUB(NOW(), INTERVAL 6 DAY)),
('我不难过', '孙燕姿', '未完成', 'images/covers/new2.jpg', 4712000, 0, '04:21', NULL, '', 'gray', 1, DATE_SUB(NOW(), INTERVAL 70 DAY)),
('我们的爱', '黄霄雲', 'Live 现场', 'images/covers/new1.jpg', 3896000, 0, '04:47', NULL, 'VIP', 'vip', 1, DATE_SUB(NOW(), INTERVAL 4 DAY)),
('Ticking Away', 'VALORANT/Grabbitz/bbno$', 'TICKING AWAY', 'images/covers/rec3.jpg', 3440000, 1, '03:08', NULL, 'VIP', 'vip', 1, DATE_SUB(NOW(), INTERVAL 55 DAY)),
('光年之外', 'G.E.M.邓紫棋', '光年之外', 'images/covers/pl4.jpg', 3017000, 0, '03:55', NULL, '', 'gray', 1, DATE_SUB(NOW(), INTERVAL 65 DAY)),
('真真假假美猴王', '连麻Swimming', '美猴王', 'images/covers/mine5.jpg', 2685000, 0, '03:21', NULL, '', 'gray', 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),
-- 原创榜（分类2，共8首）
('秋天请假理由', '云村音乐人·阿YueYue', '秋天请假理由', 'images/covers/pl1.jpg', 1562000, 0, '03:26', NULL, '原创', 'heart', 2, DATE_SUB(NOW(), INTERVAL 40 DAY)),
('车窗外的风', '旅行新便利', '车窗外的风', 'images/covers/mine5.jpg', 1349000, 1, '03:44', NULL, '原创', 'heart', 2, DATE_SUB(NOW(), INTERVAL 35 DAY)),
('失眠电台', '深夜飞行', '失眠电台', 'images/covers/mine4.jpg', 1214000, 0, '04:02', NULL, '', 'gray', 2, DATE_SUB(NOW(), INTERVAL 30 DAY)),
('未定义世代', 'UDG说唱合辑', 'UDG2026', 'images/banners/udg.jpg', 1187000, 1, '03:15', NULL, '', 'gray', 2, DATE_SUB(NOW(), INTERVAL 25 DAY)),
('轻舟已过', '岁月神偷乐队', '轻舟已过', 'images/covers/pl3.jpg', 983000, 0, '04:10', NULL, '', 'gray', 2, DATE_SUB(NOW(), INTERVAL 20 DAY)),
('心碎英文歌', 'Daya Cover', 'Cover 合集', 'images/covers/rec3.jpg', 871000, 0, '03:33', NULL, '', 'gray', 2, DATE_SUB(NOW(), INTERVAL 3 DAY)),
('硬核节拍', 'MC小旭', '硬核节拍', 'images/channels/chan03.jpg', 549000, 0, '02:58', NULL, '', 'gray', 2, DATE_SUB(NOW(), INTERVAL 1 DAY)),
('漫游指南', '多样频道', '漫游指南', 'images/channels/chan01.jpg', 432000, 0, '03:39', NULL, '', 'gray', 2, NOW()),
-- 新歌榜（分类3，共8首）
('我们的爱 (Live)', '黄霄雲', 'Live 现场', 'images/covers/new1.jpg', 894000, 1, '04:47', NULL, '新歌', 'red', 3, DATE_SUB(NOW(), INTERVAL 5 DAY)),
('首波作品上线', '春 × ATM Hanson', '首波作品', 'images/banners/udg.jpg', 786000, 0, '03:18', NULL, '新歌', 'red', 3, DATE_SUB(NOW(), INTERVAL 4 DAY)),
('我想当海阔天空的鱼', '法老', '海阔天空', 'images/channels/chan02.jpg', 669000, 0, '03:27', NULL, '', 'gray', 3, DATE_SUB(NOW(), INTERVAL 3 DAY)),
('日落大道', '逃跑计划', '日落大道', 'images/covers/nowplaying.jpg', 583000, 0, '04:16', NULL, '', 'gray', 3, DATE_SUB(NOW(), INTERVAL 2 DAY)),
('2026神曲精选', '歌单广场', '神曲精选', 'images/covers/pl3.jpg', 497000, 0, '03:50', NULL, '', 'gray', 3, DATE_SUB(NOW(), INTERVAL 1 DAY)),
('情歌解药', '黑胶VIP企划', '情歌解药', 'images/channels/chan06.jpg', 415000, 0, '03:41', NULL, 'VIP', 'vip', 3, NOW()),
('后会无期 (重制版)', 'G.E.M.邓紫棋', '后会无期 重制', 'images/covers/mine2.jpg', 368000, 1, '03:53', NULL, '', 'gray', 3, DATE_SUB(NOW(), INTERVAL 6 DAY)),
('午夜航班', '云村DJ', '午夜航班', 'images/covers/mine4.jpg', 294000, 0, '05:02', NULL, '', 'gray', 3, DATE_SUB(NOW(), INTERVAL 7 DAY)),
-- 说唱榜（分类4，共6首）
('说唱巅峰对决2026', '天梯回响企划', '巅峰对决', 'images/banners/banner2.jpg', 4327000, 1, '03:29', NULL, '', 'gray', 4, DATE_SUB(NOW(), INTERVAL 50 DAY)),
('硬核说唱革命', '颠覆耳膜', '硬核革命', 'images/covers/mine4.jpg', 2589000, 0, '03:05', NULL, '', 'gray', 4, DATE_SUB(NOW(), INTERVAL 45 DAY)),
('两难pt.2 (Rap Ver.)', '加木', '两难 Rap', 'images/covers/new3.jpg', 1994000, 1, '03:12', NULL, '', 'gray', 4, DATE_SUB(NOW(), INTERVAL 40 DAY)),
('街角诗人', '李汶骏 × anemptycity空城', '街角诗人', 'images/covers/pl1.jpg', 1320000, 0, '03:37', NULL, '', 'gray', 4, DATE_SUB(NOW(), INTERVAL 5 DAY)),
('雪花绮罗爱', 'sako · 菲尼克斯', '雪花绮罗', 'images/covers/pl3.jpg', 1186000, 1, '03:22', NULL, '', 'gray', 4, DATE_SUB(NOW(), INTERVAL 3 DAY)),
('MoFly 飞行模式', 'MoFly', '飞行模式', 'images/covers/rec2.jpg', 973000, 0, '02:54', NULL, '', 'gray', 4, DATE_SUB(NOW(), INTERVAL 1 DAY)),
-- 华语经典歌单（分类5，共3首）
('行走的CD', '林俊杰', '伟大的渺小', 'images/channels/chan04.jpg', 2213000, 0, '04:02', NULL, '', 'gray', 5, DATE_SUB(NOW(), INTERVAL 88 DAY)),
('青春纪念册', '可米小子', '青春纪念册', 'images/channels/chan07.jpg', 1765000, 0, '04:15', NULL, '', 'gray', 5, DATE_SUB(NOW(), INTERVAL 85 DAY)),
('天梯回响', '说唱巅峰对决2026', '金曲纪念企划', 'images/banners/banner2.jpg', 1298000, 1, '03:29', NULL, 'Hi-Res', 'vip', 5, DATE_SUB(NOW(), INTERVAL 82 DAY));

-- 测试用户：管理员 admin/admin511；其余测试账号密码均为 12345678
-- zbw511_password = sha256(zbw511_salt + 明文密码)，密文由后端注册逻辑同算法生成
INSERT INTO zbw511_profiles
(zbw511_username, zbw511_password, zbw511_salt, zbw511_nickname, zbw511_avatar, zbw511_bio, zbw511_is_admin, zbw511_created_at) VALUES
('admin',       'dfedf2bfef693230c42ddc5f2857d22486b8fed8dd1fee75d8f257a734d89dc1', 'a1b2c3d4e5f60718', '站内管理员',     'images/avatars/me.jpg', '云音乐官方管理员账号', 1, DATE_SUB(NOW(), INTERVAL 200 DAY)),
('yinhe190117', '8256cfa46788572422ca91fc06f12cdd990ed3a9b9bb936202ee5111e388d985', '0f1e2d3c4b5a6978', '银河190117',     'images/avatars/me.jpg', '歌单主理人，收藏党',   0, DATE_SUB(NOW(), INTERVAL 180 DAY)),
('yanghesu01',  'cd9d5e5f02ae5a2a415c77911d5b13b1d33e8bddc18c2ef7e3b67bc19bb1b6f3', '1122334455667788', '杨和苏乐迷',     'images/covers/rec1.jpg', '高中晚自习偷偷听歌的人', 0, DATE_SUB(NOW(), INTERVAL 150 DAY)),
('cdwalker01',  '14d657a52bc62328f6d47eb639313d32851f7882a2dcb19531925cb7a8b41142', '9988776655443322', '行走的CD本CD',   'images/covers/pl3.jpg', '无损音质好评，耳机回本', 0, DATE_SUB(NOW(), INTERVAL 120 DAY)),
('polarstar11', '98fa4c3816d73c6bab5e9d5ed8f6f428a34a6cc1fd68077416fc276ea4a4d7b8', 'aabbccddeeff0011', '银河北极星光',   'images/covers/mine3.jpg', '第一首前奏一响就回到2006', 0, DATE_SUB(NOW(), INTERVAL 90 DAY)),
('suanzhiyu01', '0e37080163d8222afd027bedeb4d6b6ed7da5c36cb7f4f10a7bd8102e76f3b3c', '1234abcd5678ef90', '酸汁鱼Yuki',     'images/covers/new2.jpg', '民谣与CityPop 双修',   0, DATE_SUB(NOW(), INTERVAL 60 DAY)),
('lisichen01',  '76953c2678d0306ae5e27ff5a89a675840d0c78f0792cdb2bbcdb130e0d56af6', 'f0e1d2c3b4a59687', '李十橙',         'images/covers/mine5.jpg', '乐评区常驻嘉宾',       0, DATE_SUB(NOW(), INTERVAL 30 DAY)),
('wuqingfeng1', '2c771a76d95cad1c76eba8633044c9f4dfc89b4d0532e3443cdece898c17afc2', '5a6b7c8d9e0f1223', '无糖气泡水',     'images/covers/new1.jpg', '听歌碎碎念记录者',     0, DATE_SUB(NOW(), INTERVAL 7 DAY));

-- ============================================================
-- T3 追加：为 8 首代表性歌曲写入歌词（JSON 数组 [{t:秒,text:行}]）
-- 与 backend/tools/migrate_t3.js 完全一致
-- ============================================================
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"日不落 - 蔡依林"},{"t":6,"text":"词：崔惟楷 曲：Bodies Without Organs"},{"t":14,"text":"我的天空 今日突然下起雨"},{"t":22,"text":"无法躲入有你的地方 淋雨"},{"t":30,"text":"不切实际的 相信了爱情"},{"t":40,"text":"空气 再也找不到爱情的甜腻"},{"t":50,"text":"我要 周游世界 月球和太阳"},{"t":60,"text":"我的爱 不落"},{"t":74,"text":"我陪你 看日落 你却说 世界末日到了"},{"t":90,"text":"雨过天晴 彩虹挂在天边"},{"t":108,"text":"因为 有你在的地方 就是晴天"},{"t":140,"text":"日不落 的爱 永远不熄灭"}]' WHERE zbw511_id = 1;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"来自天堂的魔鬼 - G.E.M.邓紫棋"},{"t":8,"text":"词：邓紫棋 曲：邓紫棋"},{"t":16,"text":"夜空中最亮的星 请指引我靠近你"},{"t":26,"text":"我听见 天使在唱歌"},{"t":36,"text":"你来自天堂 却带着魔鬼的微笑"},{"t":48,"text":"我的心 被你一点点偷走"},{"t":62,"text":"如果爱是场冒险 我愿意为你冒险"},{"t":80,"text":"哪怕全世界 都与我为敌"},{"t":100,"text":"你的名字 是我最深的秘密"},{"t":130,"text":"来自天堂的魔鬼 住进我心里"}]' WHERE zbw511_id = 2;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"后会无期 - G.E.M.邓紫棋"},{"t":7,"text":"词：韩寒 曲：邓紫棋"},{"t":15,"text":"当一艘船沉入海底"},{"t":24,"text":"当一个人成了谜"},{"t":33,"text":"你不知道 他们为何离去"},{"t":44,"text":"那声再见竟是他最后一句"},{"t":58,"text":"当一辆车消失天际"},{"t":70,"text":"当一个人成了谜"},{"t":82,"text":"你不知道 他们为何离去"},{"t":96,"text":"就像你永远不知道 我有多爱你"},{"t":120,"text":"后会无期 后会无期"}]' WHERE zbw511_id = 3;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"全息恋人 - 栒一鸣 Floscar"},{"t":8,"text":"词：栒一鸣 曲：Floscar"},{"t":16,"text":"透明的光 落在你脸上"},{"t":26,"text":"我在全息投影里 寻找你的模样"},{"t":38,"text":"伸出手 却触不到你的温度"},{"t":52,"text":"虚拟的拥抱 也很温柔"},{"t":68,"text":"如果科技能复制爱情"},{"t":86,"text":"我愿意 一万次重启"},{"t":108,"text":"全息恋人 别消失在人海"}]' WHERE zbw511_id = 5;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"我们的爱 - 黄霄雲"},{"t":8,"text":"词：F.I.R. 曲：F.I.R."},{"t":16,"text":"回忆里想起 模糊的小时候"},{"t":28,"text":"云朵漂浮在 蓝蓝的太空"},{"t":40,"text":"你说有一天 我们都会老去"},{"t":54,"text":"我们的爱 还在"},{"t":68,"text":"我们的爱 过了就不再回来"},{"t":86,"text":"直到现在 我还默默的等待"},{"t":108,"text":"我们的爱 我明白 已变成你的负担"}]' WHERE zbw511_id = 7;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"秋天请假理由 - 阿YueYue"},{"t":8,"text":"词：阿YueYue 曲：阿YueYue"},{"t":16,"text":"窗外的梧桐叶 落了一地"},{"t":28,"text":"想给秋天 请一天假"},{"t":40,"text":"去把没说完的话 写完"},{"t":54,"text":"去看没看成的海"},{"t":70,"text":"秋天到了 人得到场"},{"t":90,"text":"把思念 晒成标本"}]' WHERE zbw511_id = 11;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"说唱巅峰对决2026 - 天梯回响企划"},{"t":8,"text":"词：天梯回响 曲：天梯回响"},{"t":16,"text":"灯光亮起 舞台在燃烧"},{"t":28,"text":"每一个韵脚 都是我的名片"},{"t":42,"text":"从天梯的底部 一路往上爬"},{"t":58,"text":"把质疑声 统统踩在脚下"},{"t":76,"text":"这一场对决 我不留退路"},{"t":98,"text":"巅峰之上 只有回声"}]' WHERE zbw511_id = 27;

-- ============================================================
-- T3 追加：每日推荐页角标（与 backend/tools/migrate_daily.js 一致）
-- ============================================================
UPDATE zbw511_songs SET zbw511_tag='超79%人播放', zbw511_tag_type='heart' WHERE zbw511_id=1;
UPDATE zbw511_songs SET zbw511_tag='超76%人播放', zbw511_tag_type='heart' WHERE zbw511_id=2;
UPDATE zbw511_songs SET zbw511_tag='万人评论',    zbw511_tag_type='red'   WHERE zbw511_id=3;
UPDATE zbw511_songs SET zbw511_tag='超清母带',    zbw511_tag_type='gray'  WHERE zbw511_id=4;
UPDATE zbw511_songs SET zbw511_tag='NO.23 热歌榜', zbw511_tag_type='red'  WHERE zbw511_id=5;
UPDATE zbw511_songs SET zbw511_tag='昨日上万播放', zbw511_tag_type='red'  WHERE zbw511_id=6;
UPDATE zbw511_songs SET zbw511_tag='超清母带',    zbw511_tag_type='gray'  WHERE zbw511_id=27;
UPDATE zbw511_songs SET zbw511_tag='VIP',         zbw511_tag_type='vip'   WHERE zbw511_id=7;
UPDATE zbw511_songs SET zbw511_tag='VIP',         zbw511_tag_type='vip'   WHERE zbw511_id=8;
UPDATE zbw511_songs SET zbw511_tag='千万红心',    zbw511_tag_type='heart' WHERE zbw511_id=9;
UPDATE zbw511_songs SET zbw511_tag='超清母带',    zbw511_tag_type='gray'  WHERE zbw511_id=10;
UPDATE zbw511_songs SET zbw511_tag='你关注的艺人', zbw511_tag_type='heart' WHERE zbw511_id=28;


-- ============================================================
-- T3b 每日推荐 32 首（与 backend/tools/migrate_daily_list.js 一致）
-- ============================================================
INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort)
VALUES ('daily', '每日推荐', 'daily', '每日6:00更新，为你私人定制', 'images/covers/pl2.jpg', '0', 0, '个性化推荐,每日更新', '云音乐官方', 0);

INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('命运', '家家', '为你的寂寞唱歌', 'images/covers/nowplaying.jpg', 9800000, 1, '03:48', '超79%人播放', 'heart', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('潇洒', 'TizzyT/GALI/马思唯', '流行', 'images/covers/rec1.jpg', 9547000, 0, '03:21', '超42%人收藏', 'heart', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('Good Time', 'Owl City/Carly Rae Jepsen', 'Good Time', 'images/covers/new2.jpg', 9294000, 1, '03:42', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('如果呢', '郑润泽', '如果呢', 'images/covers/new3.jpg', 9041000, 0, '03:57', 'NO.3 热歌榜', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('座位', 'Mc光光/Rapeter', '座位', 'images/covers/mine2.jpg', 8788000, 0, '03:12', '昨日上万播放', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('破茧 (running to the top) (钢琴版)', 'ONE YANG', '破茧（钢琴版）', 'images/covers/mine3.jpg', 8535000, 0, '04:05', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('溯 (Reverse)', 'CORSAK胡梦周/马吟吟', '溯 (Reverse)', 'images/covers/pl4.jpg', 8282000, 0, '03:36', '万人评论', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('Rumors', 'Jake Miller', 'Rumors', 'images/covers/rec2.jpg', 8029000, 1, '03:08', '昨日十万播放', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('如果的事', '范玮琪/张韶涵', 'Faces Of FanFan', 'images/covers/pl1.jpg', 7776000, 1, '04:12', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('如果爱忘了 (live)', '汪苏泷/单依纯', '声生不息·家年华', 'images/covers/mine5.jpg', 7523000, 1, '04:33', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('十里', '加木', '十里', 'images/covers/new1.jpg', 7270000, 0, '02:58', '昨日上万播放', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('小孩', '罗森涛', '为何离开', 'images/covers/mine4.jpg', 7017000, 0, '03:44', '昨日十万播放', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('The King', 'Paperman', 'The King', 'images/covers/rec3.jpg', 6764000, 0, '03:27', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('罗曼蒂克', 'Kevin罗凯文/Top Barry', '罗曼蒂克', 'images/covers/pl3.jpg', 6511000, 0, '03:19', '你关注的艺人', 'heart', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('世界上的另一个我', '阿肆/郭采洁', '成为了这样的大人', 'images/covers/pl2.jpg', 6258000, 1, '04:01', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('I Want You', '蛋堡', '月光', 'images/covers/mine1.jpg', 6005000, 1, '03:31', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('Girl(遗憾)', '李晨曦 Chrisulous/Rapeter', 'Girl（遗憾）', 'images/covers/nowplaying.jpg', 5752000, 0, '03:48', '十万红心', 'heart', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('Fire', 'Gavin DeGraw', 'Fire', 'images/covers/rec1.jpg', 5499000, 1, '03:21', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('My job (本老行) (Live)', 'ICE杨长青/那奇沃夫/张峻豪SHUN', '说唱听我的', 'images/covers/new2.jpg', 5246000, 0, '03:42', '十万红心', 'heart', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('夏天', '李玖哲', '好玖', 'images/covers/new3.jpg', 4993000, 1, '03:57', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('卑鄙 LilBaby', 'CashTrippy/Capper', '万古', 'images/covers/mine2.jpg', 4740000, 0, '03:12', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('少一点天分', '孙盛希', '希。O2｜初雪限定', 'images/covers/mine3.jpg', 4487000, 1, '04:05', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('GODS (英雄联盟 2023 全球总决赛主题曲)', 'NewJeans/英雄联盟', 'GODS', 'images/covers/pl4.jpg', 4234000, 1, '03:36', 'VIP', 'vip', '超清母带', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('烟火里的尘埃', '华晨宇', '烟火里的尘埃', 'images/covers/rec2.jpg', 3981000, 1, '03:08', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('洗牌', 'SHark/Rapeter', '洗牌', 'images/covers/pl1.jpg', 3728000, 0, '04:12', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('小镇爱 (Thug Love)', '艾志恒Asen/付思遥', '小镇爱 (Thug Love)', 'images/covers/mine5.jpg', 3475000, 0, '04:33', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('淘汰', '陈奕迅', '认了吧', 'images/covers/new1.jpg', 3222000, 1, '02:58', '十万评论', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('不凡', '王铮亮', '凡人修仙传 第一季 动画原声带', 'images/covers/mine4.jpg', 2969000, 0, '03:44', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('King of underground+神龙+炬 cypher', 'bloodysiccko', 'LJZ', 'images/covers/rec3.jpg', 2716000, 0, '03:27', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('Know My Name (名扬四海)', 'Vinz-T/MacDiego迪椰果', 'Know My Name', 'images/covers/pl3.jpg', 2463000, 0, '03:19', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('茉莱（在吗 我家门口新开了一朵茉莉）', 'Nzwin 黄跃成', '茉莱', 'images/covers/pl2.jpg', 2210000, 0, '04:01', '昨日百万播放', 'red', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) VALUES ('街上的宝剑', 'FAC-D12', '街上的宝剑 (Single Version)', 'images/covers/mine1.jpg', 1957000, 1, '03:31', '超清母带', 'gray', '', 'gray', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));


-- ============================================================
-- T3b 每日推荐封面（截图裁切，与 frontend/images/daily/ 对应）
-- ============================================================
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily01.jpg' WHERE zbw511_name='命运' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily02.jpg' WHERE zbw511_name='潇洒' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily03.jpg' WHERE zbw511_name='Good Time' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily04.jpg' WHERE zbw511_name='如果呢' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily05.jpg' WHERE zbw511_name='座位' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily06.jpg' WHERE zbw511_name='破茧 (running to the top) (钢琴版)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily07.jpg' WHERE zbw511_name='溯 (Reverse)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily08.jpg' WHERE zbw511_name='Rumors' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily09.jpg' WHERE zbw511_name='如果的事' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily10.jpg' WHERE zbw511_name='如果爱忘了 (live)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily11.jpg' WHERE zbw511_name='十里' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily12.jpg' WHERE zbw511_name='小孩' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily13.jpg' WHERE zbw511_name='The King' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily14.jpg' WHERE zbw511_name='罗曼蒂克' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily15.jpg' WHERE zbw511_name='世界上的另一个我' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily16.jpg' WHERE zbw511_name='I Want You' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily17.jpg' WHERE zbw511_name='Girl(遗憾)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily18.jpg' WHERE zbw511_name='Fire' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily19.jpg' WHERE zbw511_name='My job (本老行) (Live)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily20.jpg' WHERE zbw511_name='夏天' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily21.jpg' WHERE zbw511_name='卑鄙 LilBaby' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily22.jpg' WHERE zbw511_name='少一点天分' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily23.jpg' WHERE zbw511_name='GODS (英雄联盟 2023 全球总决赛主题曲)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily24.jpg' WHERE zbw511_name='烟火里的尘埃' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily25.jpg' WHERE zbw511_name='洗牌' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily26.jpg' WHERE zbw511_name='小镇爱 (Thug Love)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily27.jpg' WHERE zbw511_name='淘汰' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily28.jpg' WHERE zbw511_name='不凡' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily29.jpg' WHERE zbw511_name='King of underground+神龙+炬 cypher' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily30.jpg' WHERE zbw511_name='Know My Name (名扬四海)' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily31.jpg' WHERE zbw511_name='茉莱（在吗 我家门口新开了一朵茉莉）' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily32.jpg' WHERE zbw511_name='街上的宝剑' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');


-- ============================================================
-- T3b 风格推荐 30 首（与 backend/tools/migrate_style.js 一致）
-- ============================================================
INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort)
VALUES ('style_rap', '嘻哈/说唱', 'style', '定制你今日的专属好音乐~', 'images/style/style01.jpg', '0', 0, '说唱,嘻哈', '云音乐官方', 0);

INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('神选 (Prod.neverkilltheape)', 'SASIOVERLXRD', '赫鬼', 'images/style/style01.jpg', 9500000, 0, '03:10', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('下水道蚂蚁（热单间 Live）', '连麻 Swimming/热单间 HEATROOM', '下水道蚂蚁', 'images/style/style02.jpg', 9327000, 1, '03:11', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('单元楼（Casa Mia）', '泰格西', 'Vamos A Casa', 'images/style/style03.jpg', 9154000, 1, '03:12', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('西湖水（波光粼粼《我的爱》）', 'Udigg/CashTrippy/mac ova seas/李大奔', '西湖水', 'images/style/style04.jpg', 8981000, 0, '03:13', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('我爱你但是我要回家', 'ET/Happer/无面小生/口古口古', '我爱你但是我要回家', 'images/style/style05.jpg', 8808000, 1, '03:14', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('芳草地', '艾志恒Asen/KIV/mac ova seas/THOME/黄格雷', '芳草地', 'images/style/style06.jpg', 8635000, 0, '03:15', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('鼻塞', '陈一豪 Clear/INDEcompany', '羞于启齿', 'images/style/style07.jpg', 8462000, 0, '03:16', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('力竭', 'Rapeter/Lil Witch', 'DirtyGOOD 装乖', 'images/style/style08.jpg', 8289000, 0, '03:17', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('亮剑', '盛宇D-SHINE/功夫胖KUNGFU-PEN', '亮剑', 'images/style/style09.jpg', 8116000, 1, '03:18', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('失控', 'TizzyT', 'Tizzy T', 'images/style/style10.jpg', 7943000, 1, '03:19', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('荧光海 (Feat.Top.Barry)', 'Yaoanzhu/Top Barry', '荧光海', 'images/style/style11.jpg', 7770000, 0, '03:20', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('雁南飞（热单间 Live）', '王齐铭WatchMe/热单间 HEATROOM', 'HEATROOM', 'images/style/style12.jpg', 7597000, 0, '03:21', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('维她命', 'BABYKUSH/泰格西', '维她命', 'images/style/style13.jpg', 7424000, 1, '03:22', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('重庆忠勇', 'GAI周延/布瑞吉Bridge', '重庆忠勇', 'images/style/style14.jpg', 7251000, 0, '03:23', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('Money Flow', 'Buzzy/杨和苏KeyNG', '鲶鱼', 'images/style/style15.jpg', 7078000, 0, '03:24', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('谁的错', 'Top Barry/INDEcompany', 'How I Shine', 'images/style/style16.jpg', 6905000, 0, '03:25', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('張 我没告诉你（楊 我没告诉你）', '恒星/Top Barry', 'Secret love', 'images/style/style17.jpg', 6732000, 0, '03:26', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('我有点焦虑', '张方钊/刘思鉴', '我有点焦虑', 'images/style/style18.jpg', 6559000, 1, '03:27', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('烂仔派对', '侃迪kandi/AA/辉子', 'MEN IN BLACK', 'images/style/style19.jpg', 6386000, 0, '03:28', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('疯狗拳', 'AA/侃迪kandi', '西天漂移', 'images/style/style20.jpg', 6213000, 1, '03:29', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('水仙', 'Crow17/Top Barry', '水仙', 'images/style/style21.jpg', 6040000, 0, '03:30', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('几句是非', 'Vansdaddy/COOZI', '都市醉漢春日随笔 2026', 'images/style/style22.jpg', 5867000, 0, '03:31', '超清母带', 'gray', '', 'gray', 1, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('EUPHORIA(亢奋)FEAT.那奇沃夫Narch', 'kkluv/那奇沃夫', 'LuvMurder', 'images/style/style23.jpg', 5694000, 0, '03:32', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('MR.SAYLESS', 'THOME/黄格雷', 'SAYLESS MIXTAPE VOL.1', 'images/style/style24.jpg', 5521000, 0, '03:33', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('Forget it (feat. Mac Ova Seas)', 'SETI/mac ova seas', 'nightfall EP', 'images/style/style25.jpg', 5348000, 0, '03:34', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('Rock with me', '弹壳Danko/范丞丞', 'Bombshell', 'images/style/style26.jpg', 5175000, 0, '03:35', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('我像一个傻瓜 (Frowned blueface)', '河北吴孟达/张方钊', '我像一个傻瓜 (Frowned blueface)', 'images/style/style27.jpg', 5002000, 1, '03:36', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('狡兔死 走狗烹', '加木', '羲和', 'images/style/style28.jpg', 4829000, 0, '03:37', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('失眠海', '罗可 Lorkin/Top Barry', '失眠海', 'images/style/style29.jpg', 4656000, 0, '03:38', '超清母带', 'gray', '', 'gray', 0, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) VALUES ('心，逃，亡 (Take My Heart Away)', 'Capper/TozziyTheHellBoy', '剑，蔷薇', 'images/style/style30.jpg', 4483000, 0, '03:39', '超清母带', 'gray', '', 'gray', 1, (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));
