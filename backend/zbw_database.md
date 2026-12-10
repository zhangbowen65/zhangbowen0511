# zbw_database.md — 数据库变更记录（追加写入，禁止覆盖）

> 姓名：张博文 | 学号：24001010511
> 数据库：MySQL 8.0，库名 zbw511_music；凭据仅存 backend/.env
> 重建方式（仅凭本文件即可在新机器完整重建）：
> 1. 将下文全部 SQL 保存为 .sql 文件；或直接使用 backend/sql/zbw511_init.sql
> 2. 执行 `node backend/tools/initdb.js`（推荐），或在 MySQL 客户端 `source 该文件`
> 注意：本文件记录按执行顺序追加；用户密码密文 = sha256(盐 + 明文)，与 backend/controllers/userController.js 的注册算法一致。

---

## 2026-12-07 第 1 次执行：建库 + 建表 + 测试数据

```sql
-- ========== 1. 建库 ==========
CREATE DATABASE IF NOT EXISTS zbw511_music DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE zbw511_music;

-- ========== 2. 分类/榜单表 ==========
CREATE TABLE IF NOT EXISTS zbw511_categories (
  zbw511_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  zbw511_code VARCHAR(32) NOT NULL COMMENT '分类编码（接口查询用）',
  zbw511_name VARCHAR(64) NOT NULL COMMENT '分类名称',
  zbw511_type VARCHAR(16) NOT NULL COMMENT '类型：chart榜单/playlist歌单',
  zbw511_desc VARCHAR(255) DEFAULT '' COMMENT '简介',
  zbw511_cover VARCHAR(255) DEFAULT '' COMMENT '封面图（本地相对路径）',
  zbw511_sort INT DEFAULT 0 COMMENT '排序权重（越小越靠前）'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲分类/榜单表';

-- ========== 3. 歌曲表 ==========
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
  zbw511_category_id INT NOT NULL COMMENT '所属分类ID',
  zbw511_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  CONSTRAINT zbw511_fk_song_category FOREIGN KEY (zbw511_category_id)
    REFERENCES zbw511_categories (zbw511_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲表';

-- ========== 4. 用户资料表 ==========
CREATE TABLE IF NOT EXISTS zbw511_profiles (
  zbw511_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  zbw511_username VARCHAR(32) NOT NULL COMMENT '用户名（唯一）',
  zbw511_password CHAR(64) NOT NULL COMMENT '密码密文 sha256(盐+密码)',
  zbw511_salt CHAR(16) NOT NULL COMMENT '加盐随机串',
  zbw511_nickname VARCHAR(32) DEFAULT '' COMMENT '昵称',
  zbw511_avatar VARCHAR(255) DEFAULT 'images/avatars/me.jpg' COMMENT '头像（本地路径）',
  zbw511_bio VARCHAR(255) DEFAULT '' COMMENT '个人简介',
  zbw511_is_admin TINYINT(1) DEFAULT 0 COMMENT '是否管理员 1是0否',
  zbw511_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户资料表';

-- ========== 5. 登录令牌表 ==========
CREATE TABLE IF NOT EXISTS zbw511_tokens (
  zbw511_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '令牌ID',
  zbw511_user_id INT NOT NULL COMMENT '用户ID',
  zbw511_token CHAR(32) NOT NULL COMMENT '随机token',
  zbw511_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '签发时间',
  CONSTRAINT zbw511_fk_token_user FOREIGN KEY (zbw511_user_id)
    REFERENCES zbw511_profiles (zbw511_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录令牌表';
```

测试数据 INSERT（分类 8 条 / 歌曲 35 条 / 用户 8 条；完整语句见 backend/sql/zbw511_init.sql，与本次执行内容逐字一致，此处不重复粘贴以防两处不一致）：

- zbw511_categories：热歌榜(hot)、原创榜(cn)、新歌榜(new)、说唱榜(rap) 4 个榜单 + 华语经典顶流作品合集(pl2026cn)、私人雷达歌单(plradar)、咖啡馆爵士精选(pljazz)、说唱巅峰对决合辑(plrap2026) 4 个歌单
- zbw511_songs：热歌榜 10 首（日不落/来自天堂的魔鬼/后会无期/两难pt.2/全息恋人/我不难过/我们的爱/Ticking Away/光年之外/真真假假美猴王）、原创榜 8 首、新歌榜 8 首、说唱榜 6 首、华语经典歌单 3 首，共 35 首，含真实播放量、专辑、时长、角标
- zbw511_profiles：admin(管理员)/admin511，yinhe190117、yanghesu01、cdwalker01、polarstar11、suanzhiyu01、lisichen01、wuqingfeng1（测试密码均为 12345678），密码列存 sha256(盐+明文) 密文
- zbw511_tokens：登录时自动写入，无预置数据

---

## 2026-12-10 第 2 次执行：T3 歌单展示字段 + 歌词数据（migrate_t3.js）

```sql
-- 1. zbw511_categories 增加歌单展示字段（逐个执行；已存在则跳过）
ALTER TABLE zbw511_categories ADD COLUMN zbw511_plays VARCHAR(16) DEFAULT '0' COMMENT '播放量展示' AFTER zbw511_cover;
ALTER TABLE zbw511_categories ADD COLUMN zbw511_like_count INT DEFAULT 0 COMMENT '收藏数' AFTER zbw511_plays;
ALTER TABLE zbw511_categories ADD COLUMN zbw511_tags VARCHAR(64) DEFAULT '' COMMENT '标签，逗号分隔' AFTER zbw511_like_count;
ALTER TABLE zbw511_categories ADD COLUMN zbw511_author VARCHAR(32) DEFAULT '' COMMENT '创建者' AFTER zbw511_tags;

-- 2. 写入分类展示数据（8 条更新）
UPDATE zbw511_categories SET zbw511_plays='982.4万', zbw511_like_count=128900, zbw511_tags='华语,流行',     zbw511_author='云音乐官方'   WHERE zbw511_code='hot';
UPDATE zbw511_categories SET zbw511_plays='156.2万', zbw511_like_count=34210,  zbw511_tags='原创,独立',     zbw511_author='云村音乐人'   WHERE zbw511_code='cn';
UPDATE zbw511_categories SET zbw511_plays='89.4万',  zbw511_like_count=18600,  zbw511_tags='新歌,首发',     zbw511_author='云音乐官方'   WHERE zbw511_code='new';
UPDATE zbw511_categories SET zbw511_plays='432.7万', zbw511_like_count=56200,  zbw511_tags='说唱,中文',     zbw511_author='云音乐官方'   WHERE zbw511_code='rap';
UPDATE zbw511_categories SET zbw511_plays='2023.0万',zbw511_like_count=45210,  zbw511_tags='华语,经典,无损', zbw511_author='银河190117'  WHERE zbw511_code='pl2026cn';
UPDATE zbw511_categories SET zbw511_plays='860.5万', zbw511_like_count=23180,  zbw511_tags='个性推荐,每日更新', zbw511_author='私人雷达'  WHERE zbw511_code='plradar';
UPDATE zbw511_categories SET zbw511_plays='312.6万', zbw511_like_count=9870,   zbw511_tags='爵士,轻音乐',   zbw511_author='咖啡馆主理人' WHERE zbw511_code='pljazz';
UPDATE zbw511_categories SET zbw511_plays='1508.2万',zbw511_like_count=31450,  zbw511_tags='说唱,现场',     zbw511_author='天梯回响企划' WHERE zbw511_code='plrap2026';

-- 3. 为 8 首代表性歌曲写入歌词（JSON 数组 [{t:秒,text:行}]）
-- 完整 8 条 UPDATE 语句见 backend/sql/zbw511_init.sql 末尾「T3 追加」区块，逐字一致
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"日不落 - 蔡依林"}, ...]' WHERE zbw511_id = 1;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"来自天堂的魔鬼 - G.E.M.邓紫棋"}, ...]' WHERE zbw511_id = 2;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"后会无期 - G.E.M.邓紫棋"}, ...]' WHERE zbw511_id = 3;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"全息恋人 - 栒一鸣 Floscar"}, ...]' WHERE zbw511_id = 5;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"我们的爱 - 黄霄雲"}, ...]' WHERE zbw511_id = 7;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"秋天请假理由 - 阿YueYue"}, ...]' WHERE zbw511_id = 11;
UPDATE zbw511_songs SET zbw511_lyrics = '[{"t":0,"text":"说唱巅峰对决2026 - 天梯回响企划"}, ...]' WHERE zbw511_id = 21;
```

说明：新建库直接执行 backend/sql/zbw511_init.sql 即可得到最新结构（已含上述字段与歌词）；已有库执行 backend/tools/migrate_t3.js 增量升级。

---

## 2026-12-10 第 3 次执行：每日推荐页角标数据（migrate_daily.js）

```sql
-- 为每日推荐页（按播放量前 12 首）补充业务化角标；含纠正误标歌曲
UPDATE zbw511_songs SET zbw511_tag='超79%人播放',  zbw511_tag_type='heart' WHERE zbw511_id=1;
UPDATE zbw511_songs SET zbw511_tag='超76%人播放',  zbw511_tag_type='heart' WHERE zbw511_id=2;
UPDATE zbw511_songs SET zbw511_tag='万人评论',     zbw511_tag_type='red'   WHERE zbw511_id=3;
UPDATE zbw511_songs SET zbw511_tag='超清母带',     zbw511_tag_type='gray'  WHERE zbw511_id=4;
UPDATE zbw511_songs SET zbw511_tag='NO.23 热歌榜', zbw511_tag_type='red'   WHERE zbw511_id=5;
UPDATE zbw511_songs SET zbw511_tag='昨日上万播放', zbw511_tag_type='red'   WHERE zbw511_id=6;
UPDATE zbw511_songs SET zbw511_tag='超清母带',     zbw511_tag_type='gray'  WHERE zbw511_id=27;
UPDATE zbw511_songs SET zbw511_tag='VIP',          zbw511_tag_type='vip'   WHERE zbw511_id=7;
UPDATE zbw511_songs SET zbw511_tag='VIP',          zbw511_tag_type='vip'   WHERE zbw511_id=8;
UPDATE zbw511_songs SET zbw511_tag='千万红心',     zbw511_tag_type='heart' WHERE zbw511_id=9;
UPDATE zbw511_songs SET zbw511_tag='超清母带',     zbw511_tag_type='gray'  WHERE zbw511_id=10;
UPDATE zbw511_songs SET zbw511_tag='你关注的艺人', zbw511_tag_type='heart' WHERE zbw511_id=28;

-- 纠正：说唱巅峰对决2026 实际 id=27，歌词与角标归属修正
UPDATE zbw511_songs SET zbw511_lyrics = NULL WHERE zbw511_id = 21;
-- 27 号歌词 UPDATE 语句见 backend/sql/zbw511_init.sql「T3 追加」区块
```

---

## 2026-12-10 第 4 次执行：每日推荐 32 首（migrate_daily_list.js）

```sql
-- 1. 歌曲表增加第二角标字段（支持 VIP + 超清母带 双角标）
ALTER TABLE zbw511_songs ADD COLUMN zbw511_tag2 VARCHAR(32) DEFAULT '' COMMENT '第二角标文案' AFTER zbw511_tag_type;
ALTER TABLE zbw511_songs ADD COLUMN zbw511_tag2_type VARCHAR(16) DEFAULT 'gray' COMMENT '第二角标类型' AFTER zbw511_tag2;

-- 2. 新增 daily 分类
INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort)
VALUES ('daily', '每日推荐', 'daily', '每日6:00更新，为你私人定制', 'images/covers/pl2.jpg', '0', 0, '个性化推荐,每日更新', '云音乐官方', 0);

-- 3. 写入 32 首（顺序与原型一致，完整 INSERT 见 backend/sql/zbw511_init.sql「T3b 每日推荐 32 首」区块，逐字一致）
-- 4. 幂等：重复执行脚本会先 DELETE 该分类下歌曲再重写
```

---

## 2026-12-10 第 5 次执行：每日推荐 32 首封面（从原型截图裁切）

```sql
-- 封面文件：frontend/images/daily/daily01.jpg … daily32.jpg（102×102 裁切后放大 240×240）
-- 按歌曲名映射，完整 32 条见 backend/sql/zbw511_init.sql「T3b 每日推荐封面」区块
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily01.jpg' WHERE zbw511_name='命运' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
UPDATE zbw511_songs SET zbw511_cover='images/daily/daily02.jpg' WHERE zbw511_name='潇洒' AND zbw511_category_id=(SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code='daily');
-- ……（共 32 条，顺序与列表一致）
```

---

## 2026-12-10 第 6 次执行：风格推荐「嘻哈/说唱」30 首（migrate_style.js）

```sql
-- 1. E 标记字段
ALTER TABLE zbw511_songs ADD COLUMN zbw511_explicit TINYINT DEFAULT 0 COMMENT 'E 标记（1 显示）' AFTER zbw511_tag2_type;

-- 2. style 分类
INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort)
VALUES ('style_rap', '嘻哈/说唱', 'style', '定制你今日的专属好音乐~', 'images/style/style01.jpg', '0', 0, '说唱,嘻哈', '云音乐官方', 0);

-- 3. 30 首歌曲 INSERT（顺序=原型顺序）、封面 images/style/style01.jpg … style30.jpg
--    完整语句见 backend/sql/zbw511_init.sql「T3b 风格推荐 30 首」区块
```

---

## 2026-12-10 第 7 次执行：T4 登录注册（邮箱列 + 用户名唯一索引）

```sql
-- 1. 用户表新增邮箱列（用于注册时的邮箱格式校验与展示）
ALTER TABLE zbw511_profiles
  ADD COLUMN zbw511_email VARCHAR(64) DEFAULT '' COMMENT '邮箱' AFTER zbw511_username;

-- 2. 用户名唯一索引（后端控制器已做存在性校验，数据库再兜底防并发重复注册）
ALTER TABLE zbw511_profiles
  ADD UNIQUE KEY zbw511_uniq_username (zbw511_username);
```

> 说明：`backend/sql/zbw511_init.sql` 的建表语句已同步补上 `zbw511_email` 列与唯一索引，新机器直接执行初始化脚本即可重建。
