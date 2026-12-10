/* ============================================================
   云音乐 · 风格推荐「嘻哈/说唱」30 首（按用户截图逐首还原）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   内容：1) songs 表增加 explicit 字段（E 标记）
        2) 建立 style_rap 分类（type='style'）并写入 30 首
        3) 等价 SQL 追加到 sql/zbw511_init.sql
   用法：cd backend && node tools/migrate_style.js（可重复执行）
   ============================================================ */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

/* [歌名, 歌手, 专辑, 是否E标记, 是否有MV] —— 顺序即截图顺序 */
const zbw511StyleSongs = [
  ["神选 (Prod.neverkilltheape)", "SASIOVERLXRD", "赫鬼", 0, 0],
  ["下水道蚂蚁（热单间 Live）", "连麻 Swimming/热单间 HEATROOM", "下水道蚂蚁", 0, 1],
  ["单元楼（Casa Mia）", "泰格西", "Vamos A Casa", 0, 1],
  ["西湖水（波光粼粼《我的爱》）", "Udigg/CashTrippy/mac ova seas/李大奔", "西湖水", 0, 0],
  ["我爱你但是我要回家", "ET/Happer/无面小生/口古口古", "我爱你但是我要回家", 0, 1],
  ["芳草地", "艾志恒Asen/KIV/mac ova seas/THOME/黄格雷", "芳草地", 0, 0],
  ["鼻塞", "陈一豪 Clear/INDEcompany", "羞于启齿", 0, 0],
  ["力竭", "Rapeter/Lil Witch", "DirtyGOOD 装乖", 0, 0],
  ["亮剑", "盛宇D-SHINE/功夫胖KUNGFU-PEN", "亮剑", 0, 1],
  ["失控", "TizzyT", "Tizzy T", 0, 1],
  ["荧光海 (Feat.Top.Barry)", "Yaoanzhu/Top Barry", "荧光海", 0, 0],
  ["雁南飞（热单间 Live）", "王齐铭WatchMe/热单间 HEATROOM", "HEATROOM", 0, 0],
  ["维她命", "BABYKUSH/泰格西", "维她命", 0, 1],
  ["重庆忠勇", "GAI周延/布瑞吉Bridge", "重庆忠勇", 0, 0],
  ["Money Flow", "Buzzy/杨和苏KeyNG", "鲶鱼", 0, 0],
  ["谁的错", "Top Barry/INDEcompany", "How I Shine", 0, 0],
  ["張 我没告诉你（楊 我没告诉你）", "恒星/Top Barry", "Secret love", 0, 0],
  ["我有点焦虑", "张方钊/刘思鉴", "我有点焦虑", 0, 1],
  ["烂仔派对", "侃迪kandi/AA/辉子", "MEN IN BLACK", 0, 0],
  ["疯狗拳", "AA/侃迪kandi", "西天漂移", 0, 1],
  ["水仙", "Crow17/Top Barry", "水仙", 0, 0],
  ["几句是非", "Vansdaddy/COOZI", "都市醉漢春日随笔 2026", 1, 0],
  ["EUPHORIA(亢奋)FEAT.那奇沃夫Narch", "kkluv/那奇沃夫", "LuvMurder", 0, 0],
  ["MR.SAYLESS", "THOME/黄格雷", "SAYLESS MIXTAPE VOL.1", 0, 0],
  ["Forget it (feat. Mac Ova Seas)", "SETI/mac ova seas", "nightfall EP", 0, 0],
  ["Rock with me", "弹壳Danko/范丞丞", "Bombshell", 0, 0],
  ["我像一个傻瓜 (Frowned blueface)", "河北吴孟达/张方钊", "我像一个傻瓜 (Frowned blueface)", 0, 1],
  ["狡兔死 走狗烹", "加木", "羲和", 0, 0],
  ["失眠海", "罗可 Lorkin/Top Barry", "失眠海", 0, 0],
  ["心，逃，亡 (Take My Heart Away)", "Capper/TozziyTheHellBoy", "剑，蔷薇", 1, 0]
];

function zbw511Esc(t) { return String(t).replace(/\\/g, "\\\\").replace(/'/g, "\\'"); }

async function zbw511Migrate() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "zbw511_music",
    charset: "utf8mb4",
    allowPublicKeyRetrieval: true
  });
  try {
    /* 1. explicit 字段 */
    const [cols] = await conn.query(
      "SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'zbw511_songs' AND COLUMN_NAME = 'zbw511_explicit'",
      [process.env.DB_NAME || "zbw511_music"]
    );
    if (cols[0].n === 0) {
      await conn.query("ALTER TABLE zbw511_songs ADD COLUMN zbw511_explicit TINYINT DEFAULT 0 COMMENT 'E 标记（1 显示）' AFTER zbw511_tag2_type");
      console.log("[zbw511] 已新增 explicit 字段");
    }

    /* 2. style_rap 分类 */
    const [cats] = await conn.query("SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap' LIMIT 1");
    let catId;
    if (cats.length) {
      catId = cats[0].zbw511_id;
      await conn.query(
        "UPDATE zbw511_categories SET zbw511_name='嘻哈/说唱', zbw511_type='style', zbw511_desc='定制你今日的专属好音乐~', zbw511_cover='images/style/style01.jpg', zbw511_sort=0 WHERE zbw511_id=?",
        [catId]
      );
      await conn.query("DELETE FROM zbw511_songs WHERE zbw511_category_id = ?", [catId]);
    } else {
      const [r] = await conn.query(
        "INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort) " +
        "VALUES ('style_rap', '嘻哈/说唱', 'style', '定制你今日的专属好音乐~', 'images/style/style01.jpg', '0', 0, '说唱,嘻哈', '云音乐官方', 0)"
      );
      catId = r.insertId;
    }

    /* 3. 写入 30 首；plays 递减保证接口按录入顺序返回 */
    for (let i = 0; i < zbw511StyleSongs.length; i++) {
      const s = zbw511StyleSongs[i];
      await conn.query(
        "INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, " +
        "zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, '超清母带', 'gray', '', 'gray', ?, ?)",
        [s[0], s[1], s[2], "images/style/style" + String(i + 1).padStart(2, "0") + ".jpg",
          9500000 - i * 173000, s[4], "03:" + String(10 + (i % 40)).padStart(2, "0"), s[3], catId]
      );
    }
    console.log("[zbw511] 风格推荐已写入 " + zbw511StyleSongs.length + " 首（分类 id=" + catId + "）");

    /* 4. init SQL 追加 */
    const sqlFile = path.join(__dirname, "..", "sql", "zbw511_init.sql");
    let sql = fs.readFileSync(sqlFile, "utf8");
    const marker = "-- T3b 风格推荐 30 首";
    if (!sql.includes(marker)) {
      let block = "\n\n-- ============================================================\n" + marker + "（与 backend/tools/migrate_style.js 一致）\n-- ============================================================\n" +
        "INSERT INTO zbw511_categories (zbw511_code, zbw511_name, zbw511_type, zbw511_desc, zbw511_cover, zbw511_plays, zbw511_like_count, zbw511_tags, zbw511_author, zbw511_sort)\n" +
        "VALUES ('style_rap', '嘻哈/说唱', 'style', '定制你今日的专属好音乐~', 'images/style/style01.jpg', '0', 0, '说唱,嘻哈', '云音乐官方', 0);\n\n";
      zbw511StyleSongs.forEach(function (s, i) {
        block += "INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, zbw511_mv, zbw511_duration, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, zbw511_explicit, zbw511_category_id) " +
          "VALUES ('" + zbw511Esc(s[0]) + "', '" + zbw511Esc(s[1]) + "', '" + zbw511Esc(s[2]) + "', 'images/style/style" + String(i + 1).padStart(2, "0") +
          ".jpg', " + (9500000 - i * 173000) + ", " + s[4] + ", '03:" + String(10 + (i % 40)).padStart(2, "0") + "', '超清母带', 'gray', '', 'gray', " + s[3] + ", (SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'style_rap'));\n";
      });
      fs.appendFileSync(sqlFile, block, "utf8");
      console.log("[zbw511] 已将等价 SQL 追加到 init 文件");
    }
  } finally {
    await conn.end();
  }
}

zbw511Migrate().catch(function (e) { console.error("[zbw511] 失败:", e.message); process.exit(1); });
