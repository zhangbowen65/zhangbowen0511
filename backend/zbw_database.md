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
