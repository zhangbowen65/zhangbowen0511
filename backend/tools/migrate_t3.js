/* ============================================================
   云音乐 · T3 数据库迁移脚本 migrate_t3.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   内容：zbw511_categories 增加歌单展示字段；为 8 首歌曲写入歌词
   用法：cd backend && node tools/migrate_t3.js（可重复执行）
   ============================================================ */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

/* 歌单展示字段：播放量、收藏数、标签、作者 */
const zbw511Columns = [
  { name: "zbw511_plays", ddl: "ALTER TABLE zbw511_categories ADD COLUMN zbw511_plays VARCHAR(16) DEFAULT '0' COMMENT '播放量展示' AFTER zbw511_cover" },
  { name: "zbw511_like_count", ddl: "ALTER TABLE zbw511_categories ADD COLUMN zbw511_like_count INT DEFAULT 0 COMMENT '收藏数' AFTER zbw511_plays" },
  { name: "zbw511_tags", ddl: "ALTER TABLE zbw511_categories ADD COLUMN zbw511_tags VARCHAR(64) DEFAULT '' COMMENT '标签，逗号分隔' AFTER zbw511_like_count" },
  { name: "zbw511_author", ddl: "ALTER TABLE zbw511_categories ADD COLUMN zbw511_author VARCHAR(32) DEFAULT '' COMMENT '创建者' AFTER zbw511_tags" }
];

/* 各分类展示数据 */
const zbw511CategoryData = [
  ["hot", "982.4万", 128900, "华语,流行", "云音乐官方"],
  ["cn", "156.2万", 34210, "原创,独立", "云村音乐人"],
  ["new", "89.4万", 18600, "新歌,首发", "云音乐官方"],
  ["rap", "432.7万", 56200, "说唱,中文", "云音乐官方"],
  ["pl2026cn", "2023.0万", 45210, "华语,经典,无损", "银河190117"],
  ["plradar", "860.5万", 23180, "个性推荐,每日更新", "私人雷达"],
  ["pljazz", "312.6万", 9870, "爵士,轻音乐", "咖啡馆主理人"],
  ["plrap2026", "1508.2万", 31450, "说唱,现场", "天梯回响企划"]
];

/* 歌词（t=秒）；8 首代表性歌曲 */
const zbw511Lyrics = {
  1: [
    [0, "日不落 - 蔡依林"], [6, "词：崔惟楷 曲：Bodies Without Organs"],
    [14, "我的天空 今日突然下起雨"], [22, "无法躲入有你的地方 淋雨"],
    [30, "不切实际的 相信了爱情"], [40, "空气 再也找不到爱情的甜腻"],
    [50, "我要 周游世界 月球和太阳"], [60, "我的爱 不落"],
    [74, "我陪你 看日落 你却说 世界末日到了"], [90, "雨过天晴 彩虹挂在天边"],
    [108, "因为 有你在的地方 就是晴天"], [140, "日不落 的爱 永远不熄灭"]
  ],
  2: [
    [0, "来自天堂的魔鬼 - G.E.M.邓紫棋"], [8, "词：邓紫棋 曲：邓紫棋"],
    [16, "夜空中最亮的星 请指引我靠近你"], [26, "我听见 天使在唱歌"],
    [36, "你来自天堂 却带着魔鬼的微笑"], [48, "我的心 被你一点点偷走"],
    [62, "如果爱是场冒险 我愿意为你冒险"], [80, "哪怕全世界 都与我为敌"],
    [100, "你的名字 是我最深的秘密"], [130, "来自天堂的魔鬼 住进我心里"]
  ],
  3: [
    [0, "后会无期 - G.E.M.邓紫棋"], [7, "词：韩寒 曲：邓紫棋"],
    [15, "当一艘船沉入海底"], [24, "当一个人成了谜"],
    [33, "你不知道 他们为何离去"], [44, "那声再见竟是他最后一句"],
    [58, "当一辆车消失天际"], [70, "当一个人成了谜"],
    [82, "你不知道 他们为何离去"], [96, "就像你永远不知道 我有多爱你"],
    [120, "后会无期 后会无期"]
  ],
  5: [
    [0, "全息恋人 - 栒一鸣 Floscar"], [8, "词：栒一鸣 曲：Floscar"],
    [16, "透明的光 落在你脸上"], [26, "我在全息投影里 寻找你的模样"],
    [38, "伸出手 却触不到你的温度"], [52, "虚拟的拥抱 也很温柔"],
    [68, "如果科技能复制爱情"], [86, "我愿意 一万次重启"],
    [108, "全息恋人 别消失在人海"]
  ],
  7: [
    [0, "我们的爱 - 黄霄雲"], [8, "词：F.I.R. 曲：F.I.R."],
    [16, "回忆里想起 模糊的小时候"], [28, "云朵漂浮在 蓝蓝的太空"],
    [40, "你说有一天 我们都会老去"], [54, "我们的爱 还在"],
    [68, "我们的爱 过了就不再回来"], [86, "直到现在 我还默默的等待"],
    [108, "我们的爱 我明白 已变成你的负担"]
  ],
  11: [
    [0, "秋天请假理由 - 阿YueYue"], [8, "词：阿YueYue 曲：阿YueYue"],
    [16, "窗外的梧桐叶 落了一地"], [28, "想给秋天 请一天假"],
    [40, "去把没说完的话 写完"], [54, "去看没看成的海"],
    [70, "秋天到了 人得到场"], [90, "把思念 晒成标本"]
  ],
  21: [
    [0, "说唱巅峰对决2026 - 天梯回响企划"], [8, "词：天梯回响 曲：天梯回响"],
    [16, "灯光亮起 舞台在燃烧"], [28, "每一个韵脚 都是我的名片"],
    [42, "从天梯的底部 一路往上爬"], [58, "把质疑声 统统踩在脚下"],
    [76, "这一场对决 我不留退路"], [98, "巅峰之上 只有回声"]
  ]
};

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
    /* 1. 按需加列 */
    for (const zbw511Col of zbw511Columns) {
      const [zbw511Rows] = await zbw511Conn.query(
        "SELECT COUNT(*) AS n FROM information_schema.COLUMNS " +
        "WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'zbw511_categories' AND COLUMN_NAME = ?",
        [process.env.DB_NAME || "zbw511_music", zbw511Col.name]
      );
      if (zbw511Rows[0].n === 0) {
        await zbw511Conn.query(zbw511Col.ddl);
        console.log("[zbw511] 已新增字段 " + zbw511Col.name);
      } else {
        console.log("[zbw511] 字段已存在，跳过 " + zbw511Col.name);
      }
    }

    /* 2. 写入分类展示数据 */
    for (const [zbw511Code, zbw511Plays, zbw511Likes, zbw511Tags, zbw511Author] of zbw511CategoryData) {
      await zbw511Conn.query(
        "UPDATE zbw511_categories SET zbw511_plays = ?, zbw511_like_count = ?, zbw511_tags = ?, zbw511_author = ? WHERE zbw511_code = ?",
        [zbw511Plays, zbw511Likes, zbw511Tags, zbw511Author, zbw511Code]
      );
    }
    console.log("[zbw511] 已更新 " + zbw511CategoryData.length + " 个分类的展示字段");

    /* 3. 写入歌词 */
    for (const zbw511Id of Object.keys(zbw511Lyrics)) {
      const zbw511Lines = zbw511Lyrics[zbw511Id].map(function (zbw511Line) {
        return { t: zbw511Line[0], text: zbw511Line[1] };
      });
      await zbw511Conn.query(
        "UPDATE zbw511_songs SET zbw511_lyrics = ? WHERE zbw511_id = ?",
        [JSON.stringify(zbw511Lines), zbw511Id]
      );
    }
    console.log("[zbw511] 已写入 " + Object.keys(zbw511Lyrics).length + " 首歌曲歌词");
  } finally {
    await zbw511Conn.end();
  }
}

zbw511Migrate().catch(function (zbw511Err) {
  console.error("[zbw511] 迁移失败:", zbw511Err.message);
  process.exit(1);
});
