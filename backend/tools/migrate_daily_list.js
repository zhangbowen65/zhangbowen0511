/* ============================================================
   云音乐 · 每日推荐 32 首数据（按用户截图逐首还原）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   内容：1) songs 表增加第二角标字段（VIP + 超清母带 双角标）
        2) 建立 daily 分类并写入 32 首歌曲（顺序与截图一致）
        3) 首次执行时把等价 SQL 追加到 sql/zbw511_init.sql
   用法：cd backend && node tools/migrate_daily_list.js（可重复执行）
   ============================================================ */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

/* [歌名, 歌手, 专辑, 角标1, 角标1类型, 角标2, 角标2类型, 是否MV] —— 顺序即截图顺序 */
const zbw511DailySongs = [
  ["命运", "家家", "为你的寂寞唱歌", "超79%人播放", "heart", "", "gray", 1],
  ["潇洒", "TizzyT/GALI/马思唯", "流行", "超42%人收藏", "heart", "", "gray", 0],
  ["Good Time", "Owl City/Carly Rae Jepsen", "Good Time", "VIP", "vip", "超清母带", "gray", 1],
  ["如果呢", "郑润泽", "如果呢", "NO.3 热歌榜", "red", "", "gray", 0],
  ["座位", "Mc光光/Rapeter", "座位", "昨日上万播放", "red", "", "gray", 0],
  ["破茧 (running to the top) (钢琴版)", "ONE YANG", "破茧（钢琴版）", "超清母带", "gray", "", "gray", 0],
  ["溯 (Reverse)", "CORSAK胡梦周/马吟吟", "溯 (Reverse)", "万人评论", "red", "", "gray", 0],
  ["Rumors", "Jake Miller", "Rumors", "昨日十万播放", "red", "", "gray", 1],
  ["如果的事", "范玮琪/张韶涵", "Faces Of FanFan", "VIP", "vip", "超清母带", "gray", 1],
  ["如果爱忘了 (live)", "汪苏泷/单依纯", "声生不息·家年华", "VIP", "vip", "超清母带", "gray", 1],
  ["十里", "加木", "十里", "昨日上万播放", "red", "", "gray", 0],
  ["小孩", "罗森涛", "为何离开", "昨日十万播放", "red", "", "gray", 0],
  ["The King", "Paperman", "The King", "超清母带", "gray", "", "gray", 0],
  ["罗曼蒂克", "Kevin罗凯文/Top Barry", "罗曼蒂克", "你关注的艺人", "heart", "", "gray", 0],
  ["世界上的另一个我", "阿肆/郭采洁", "成为了这样的大人", "VIP", "vip", "超清母带", "gray", 1],
  ["I Want You", "蛋堡", "月光", "VIP", "vip", "超清母带", "gray", 1],
  ["Girl(遗憾)", "李晨曦 Chrisulous/Rapeter", "Girl（遗憾）", "十万红心", "heart", "", "gray", 0],
  ["Fire", "Gavin DeGraw", "Fire", "VIP", "vip", "超清母带", "gray", 1],
  ["My job (本老行) (Live)", "ICE杨长青/那奇沃夫/张峻豪SHUN", "说唱听我的", "十万红心", "heart", "", "gray", 0],
  ["夏天", "李玖哲", "好玖", "VIP", "vip", "超清母带", "gray", 1],
  ["卑鄙 LilBaby", "CashTrippy/Capper", "万古", "超清母带", "gray", "", "gray", 0],
  ["少一点天分", "孙盛希", "希。O2｜初雪限定", "VIP", "vip", "超清母带", "gray", 1],
  ["GODS (英雄联盟 2023 全球总决赛主题曲)", "NewJeans/英雄联盟", "GODS", "VIP", "vip", "超清母带", "gray", 1],
  ["烟火里的尘埃", "华晨宇", "烟火里的尘埃", "超清母带", "gray", "", "gray", 1],
  ["洗牌", "SHark/Rapeter", "洗牌", "超清母带", "gray", "", "gray", 0],
  ["小镇爱 (Thug Love)", "艾志恒Asen/付思遥", "小镇爱 (Thug Love)", "超清母带", "gray", "", "gray", 0],
  ["淘汰", "陈奕迅", "认了吧", "十万评论", "red", "", "gray", 1],
  ["不凡", "王铮亮", "凡人修仙传 第一季 动画原声带", "超清母带", "gray", "", "gray", 0],
  ["King of underground+神龙+炬 cypher", "bloodysiccko", "LJZ", "超清母带", "gray", "", "gray", 0],
  ["Know My Name (名扬四海)", "Vinz-T/MacDiego迪椰果", "Know My Name", "超清母带", "gray", "", "gray", 0],
  ["茉莱（在吗 我家门口新开了一朵茉莉）", "Nzwin 黄跃成", "茉莱", "昨日百万播放", "red", "", "gray", 0],
  ["街上的宝剑", "FAC-D12", "街上的宝剑 (Single Version)", "超清母带", "gray", "", "gray", 1]
];

/* 本地封面轮换（无网络素材，使用项目内图片） */
const zbw511Covers = [
  "images/covers/nowplaying.jpg", "images/covers/rec1.jpg", "images/covers/new2.jpg", "images/covers/new3.jpg",
  "images/covers/mine2.jpg", "images/covers/mine3.jpg", "images/covers/pl4.jpg", "images/covers/rec2.jpg",
  "images/covers/pl1.jpg", "images/covers/mine5.jpg", "images/covers/new1.jpg", "images/covers/mine4.jpg",
  "images/covers/rec3.jpg", "images/covers/pl3.jpg", "images/covers/pl2.jpg", "images/covers/mine1.jpg"
];
const zbw511Durations = [
  "03:48", "03:21", "03:42", "03:57", "03:12", "04:05", "03:36", "03:08",
  "04:12", "04:33", "02:58", "03:44", "03:27", "03:19", "04:01", "03:31"
];

function zbw511Escape(zbw511Text) {
  return String(zbw511Text).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

async function zbw511Migrate() {
  const zbw511Conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "zbw511_music",
    charset: "utf8mb4",
    allowPublicKeyRetrieval: true
  });
  try {
    /* 1. 第二角标字段（已存在则跳过） */
    const zbw511Cols = [
      ["zbw511_tag2", "ALTER TABLE zbw511_songs ADD COLUMN zbw511_tag2 VARCHAR(32) DEFAULT '' COMMENT '第二角标文案' AFTER zbw511_tag_type"],
      ["zbw511_tag2_type", "ALTER TABLE zbw511_songs ADD COLUMN zbw511_tag2_type VARCHAR(16) DEFAULT 'gray' COMMENT '第二角标类型' AFTER zbw511_tag2"]
    ];
    for (const [zbw511Name, zbw511Ddl] of zbw511Cols) {
      const [zbw511Rows] = await zbw511Conn.query(
        "SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'zbw511_songs' AND COLUMN_NAME = ?",
        [process.env.DB_NAME || "zbw511_music", zbw511Name]
      );
      if (zbw511Rows[0].n === 0) {
        await zbw511Conn.query(zbw511Ddl);
        console.log("[zbw511] 已新增字段 " + zbw511Name);
      }
    }

    /* 2. daily 分类 */
    const [zbw511Cats] = await zbw511Conn.query(
      "SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily' LIMIT 1"
    );
    let zbw511CategoryId;
    if (zbw511Cats.length) {
      zbw511CategoryId = zbw511Cats[0].zbw511_id;
      await zbw511Conn.query(
        "UPDATE zbw511_categories SET zbw511_name = '每日推荐', zbw511_type = 'daily', zbw511_desc = '每日6:00更新，为你私人定制', zbw511_cover = 'images/covers/pl2.jpg', zbw511_sort = 0 WHERE zbw511_id = ?",
        [zbw511CategoryId]
      );
      /* 幂等：先清空旧数据再重写 */
      await zbw511Conn.query("DELETE FROM zbw511_songs WHERE zbw511_category_id = ?", [zbw511CategoryId]);
    } else {
      const [zbw511Result] = await zbw511Conn.query(
        "INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort) " +
        "VALUES ('daily', '每日推荐', 'daily', '每日6:00更新，为你私人定制', 'images/covers/pl2.jpg', '0', 0, '个性化推荐,每日更新', '云音乐官方', 0)"
      );
      zbw511CategoryId = zbw511Result.insertId;
    }

    /* 3. 写入 32 首（顺序与截图一致，插入顺序即展示顺序） */
    for (let i = 0; i < zbw511DailySongs.length; i++) {
      const s = zbw511DailySongs[i];
      await zbw511Conn.query(
        "INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, " +
        "zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          s[0], s[1], s[2], zbw511Covers[i % zbw511Covers.length],
          9800000 - i * 253000, s[7], zbw511Durations[i % zbw511Durations.length],
          s[3], s[4], s[5], s[6], zbw511CategoryId
        ]
      );
    }
    console.log("[zbw511] 每日推荐已写入 " + zbw511DailySongs.length + " 首（分类 id=" + zbw511CategoryId + "）");

    /* 4. 首次执行时把等价 SQL 追加到 init 文件，保证可整库重建 */
    const zbw511SqlFile = path.join(__dirname, "..", "sql", "zbw511_init.sql");
    let zbw511Sql = fs.readFileSync(zbw511SqlFile, "utf8");
    const zbw511Marker = "-- T3b 每日推荐 32 首";
    if (zbw511Sql.indexOf(zbw511Marker) === -1) {
      let zbw511Block = "\n\n-- ============================================================\n" +
        zbw511Marker + "（与 backend/tools/migrate_daily_list.js 一致）\n" +
        "-- ============================================================\n" +
        "INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort)\n" +
        "VALUES ('daily', '每日推荐', 'daily', '每日6:00更新，为你私人定制', 'images/covers/pl2.jpg', '0', 0, '个性化推荐,每日更新', '云音乐官方', 0);\n\n";
      zbw511DailySongs.forEach(function (s, i) {
        zbw511Block += "INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_category_id) " +
          "VALUES ('" + zbw511Escape(s[0]) + "', '" + zbw511Escape(s[1]) + "', '" + zbw511Escape(s[2]) + "', '" +
          zbw511Covers[i % zbw511Covers.length] + "', " + (9800000 - i * 253000) + ", " + s[7] + ", '" +
          zbw511Durations[i % zbw511Durations.length] + "', '" + zbw511Escape(s[3]) + "', '" + s[4] + "', '" +
          zbw511Escape(s[5]) + "', '" + s[6] + "', (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily'));\n";
      });
      fs.appendFileSync(zbw511SqlFile, zbw511Block, "utf8");
      console.log("[zbw511] 已将等价 SQL 追加到 sql/zbw511_init.sql");
    }
  } finally {
    await zbw511Conn.end();
  }
}

zbw511Migrate().catch(function (zbw511Err) {
  console.error("[zbw511] 每日推荐数据写入失败:", zbw511Err.message);
  process.exit(1);
});
