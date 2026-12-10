/* ============================================================
   云音乐 · 歌曲模型 songModel.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   对应表：zbw511_songs / zbw511_categories
   ============================================================ */
const zbw511Pool = require("./db");

/* 统一列表字段别名（img 与前端 songRowHTML 对齐） */
const zbw511ListFields =
  "s.zbw511_id AS id, s.zbw511_name AS name, s.zbw511_artist AS artist, s.zbw511_album AS album, " +
  "s.zbw511_cover AS img, s.zbw511_plays AS plays, s.zbw511_mv AS mv, " +
  "s.zbw511_tag AS tag, s.zbw511_tag_type AS tagType";

/* 分页查询歌曲（可按分类 code 过滤） */
async function zbw511FindByCategory(zbw511Category, zbw511Page, zbw511Size) {
  const zbw511Offset = (zbw511Page - 1) * zbw511Size;
  const zbw511Where =
    zbw511Category === "all"
      ? ""
      : " LEFT JOIN zbw511_categories c ON s.zbw511_category_id = c.zbw511_id " +
        " WHERE c.zbw511_code = ? ";
  const zbw511Sql =
    "SELECT " + zbw511ListFields + " FROM zbw511_songs s" + zbw511Where +
    " ORDER BY s.zbw511_plays DESC LIMIT " + zbw511Size + " OFFSET " + zbw511Offset;
  const [zbw511Rows] = zbw511Category === "all"
    ? await zbw511Pool.query(zbw511Sql)
    : await zbw511Pool.query(zbw511Sql, [zbw511Category]);
  return zbw511Rows;
}

/* 统计总数（同上过滤条件） */
async function zbw511CountByCategory(zbw511Category) {
  const zbw511Sql =
    "SELECT COUNT(*) AS total FROM zbw511_songs s" +
    (zbw511Category === "all"
      ? ""
      : " LEFT JOIN zbw511_categories c ON s.zbw511_category_id = c.zbw511_id WHERE c.zbw511_code = ?");
  const [zbw511Rows] = zbw511Category === "all"
    ? await zbw511Pool.query(zbw511Sql)
    : await zbw511Pool.query(zbw511Sql, [zbw511Category]);
  return zbw511Rows[0].total;
}

/* 按 id 查歌曲详情（含歌词） */
async function zbw511FindById(zbw511Id) {
  const zbw511Sql =
    "SELECT s.zbw511_id AS id, s.zbw511_name AS name, s.zbw511_artist AS artist, s.zbw511_album AS album, " +
    "s.zbw511_cover AS img, s.zbw511_cover AS cover, s.zbw511_plays AS plays, s.zbw511_mv AS mv, " +
    "s.zbw511_lyrics AS lyrics, s.zbw511_duration AS duration, s.zbw511_created_at AS createdAt, " +
    "c.zbw511_name AS categoryName, c.zbw511_code AS categoryCode " +
    "FROM zbw511_songs s LEFT JOIN zbw511_categories c ON s.zbw511_category_id = c.zbw511_id " +
    "WHERE s.zbw511_id = ? LIMIT 1";
  const [zbw511Rows] = await zbw511Pool.query(zbw511Sql, [zbw511Id]);
  return zbw511Rows[0] || null;
}

/* 关键词搜索（歌名/歌手/专辑），分页 */
async function zbw511Search(zbw511Kw, zbw511Page, zbw511Size) {
  const zbw511Offset = (zbw511Page - 1) * zbw511Size;
  const zbw511Like = "%" + zbw511Kw + "%";
  const zbw511Sql =
    "SELECT " + zbw511ListFields + " FROM zbw511_songs s " +
    "WHERE s.zbw511_name LIKE ? OR s.zbw511_artist LIKE ? OR s.zbw511_album LIKE ? " +
    "ORDER BY s.zbw511_plays DESC LIMIT " + zbw511Size + " OFFSET " + zbw511Offset;
  const [zbw511Rows] = await zbw511Pool.query(zbw511Sql, [zbw511Like, zbw511Like, zbw511Like]);
  return zbw511Rows;
}

async function zbw511CountSearch(zbw511Kw) {
  const zbw511Like = "%" + zbw511Kw + "%";
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT COUNT(*) AS total FROM zbw511_songs s " +
    "WHERE s.zbw511_name LIKE ? OR s.zbw511_artist LIKE ? OR s.zbw511_album LIKE ?",
    [zbw511Like, zbw511Like, zbw511Like]
  );
  return zbw511Rows[0].total;
}

/* 榜单页复合数据：type=chart 的全部榜单 + 各榜单前 10 首 */
async function zbw511FindCharts() {
  const [zbw511Charts] = await zbw511Pool.query(
    "SELECT zbw511_id, zbw511_code AS code, zbw511_name AS name, zbw511_desc AS `desc`, " +
    "zbw511_cover AS cover, zbw511_plays AS plays, zbw511_like_count AS likeCount, " +
    "zbw511_sort AS sort FROM zbw511_categories " +
    "WHERE zbw511_type = 'chart' ORDER BY zbw511_sort ASC"
  );
  const [zbw511Songs] = await zbw511Pool.query(
    "SELECT " + zbw511ListFields + ", s.zbw511_category_id AS categoryId FROM zbw511_songs s " +
    "ORDER BY s.zbw511_plays DESC"
  );
  return zbw511Charts.map(function (zbw511Chart) {
    return {
      id: zbw511Chart.code,
      name: zbw511Chart.name,
      desc: zbw511Chart.desc,
      cover: zbw511Chart.cover,
      plays: zbw511Chart.plays,
      likeCount: zbw511Chart.likeCount,
      songs: zbw511Songs.filter(function (zbw511Song) {
        return zbw511Song.categoryId === zbw511Chart.zbw511_id;
      }).slice(0, 10)
    };
  });
}

/* 后台：歌曲管理列表（关键词 + 分页，含分类、角标等编辑所需字段） */
const zbw511AdminFields =
  "s.zbw511_id AS id, s.zbw511_name AS name, s.zbw511_artist AS artist, s.zbw511_album AS album, " +
  "s.zbw511_cover AS img, s.zbw511_plays AS plays, s.zbw511_mv AS mv, s.zbw511_duration AS duration, " +
  "s.zbw511_tag AS tag, s.zbw511_tag_type AS tagType, s.zbw511_tag2 AS tag2, " +
  "s.zbw511_tag2_type AS tag2Type, s.zbw511_explicit AS explicit, s.zbw511_category_id AS categoryId, " +
  "c.zbw511_name AS categoryName, c.zbw511_code AS categoryCode, s.zbw511_created_at AS createdAt";

async function zbw511AdminSongList(zbw511Kw, zbw511Page, zbw511Size) {
  const zbw511Offset = (zbw511Page - 1) * zbw511Size;
  const zbw511Like = "%" + zbw511Kw + "%";
  const zbw511Sql =
    "SELECT " + zbw511AdminFields + " FROM zbw511_songs s " +
    "LEFT JOIN zbw511_categories c ON s.zbw511_category_id = c.zbw511_id " +
    "WHERE ? = '' OR s.zbw511_name LIKE ? OR s.zbw511_artist LIKE ? OR s.zbw511_album LIKE ? " +
    "ORDER BY s.zbw511_id DESC LIMIT " + zbw511Size + " OFFSET " + zbw511Offset;
  const [zbw511Rows] = await zbw511Pool.query(zbw511Sql, [zbw511Kw, zbw511Like, zbw511Like, zbw511Like]);
  return zbw511Rows;
}

async function zbw511AdminSongCount(zbw511Kw) {
  const zbw511Like = "%" + zbw511Kw + "%";
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT COUNT(*) AS total FROM zbw511_songs s " +
    "WHERE ? = '' OR s.zbw511_name LIKE ? OR s.zbw511_artist LIKE ? OR s.zbw511_album LIKE ?",
    [zbw511Kw, zbw511Like, zbw511Like, zbw511Like]
  );
  return zbw511Rows[0].total;
}

/* 后台：按 id 查完整歌曲（编辑回显） */
async function zbw511AdminSongFind(zbw511Id) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511AdminFields + ", s.zbw511_lyrics AS lyrics FROM zbw511_songs s " +
    "LEFT JOIN zbw511_categories c ON s.zbw511_category_id = c.zbw511_id " +
    "WHERE s.zbw511_id = ? LIMIT 1",
    [zbw511Id]
  );
  return zbw511Rows[0] || null;
}

/* 后台：新增歌曲 */
async function zbw511AdminSongCreate(zbw511Song) {
  const [zbw511Result] = await zbw511Pool.query(
    "INSERT INTO zbw511_songs (zbw511_name, zbw511_artist, zbw511_album, zbw511_cover, zbw511_plays, " +
    "zbw511_mv, zbw511_duration, zbw511_lyrics, zbw511_tag, zbw511_tag_type, zbw511_tag2, zbw511_tag2_type, " +
    "zbw511_explicit, zbw511_category_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      zbw511Song.name, zbw511Song.artist, zbw511Song.album, zbw511Song.cover,
      zbw511Song.plays, zbw511Song.mv, zbw511Song.duration, zbw511Song.lyrics || null,
      zbw511Song.tag, zbw511Song.tagType, zbw511Song.tag2, zbw511Song.tag2Type,
      zbw511Song.explicit, zbw511Song.categoryId
    ]
  );
  return zbw511Result.insertId;
}

/* 后台：编辑歌曲 */
async function zbw511AdminSongUpdate(zbw511Id, zbw511Song) {
  const [zbw511Result] = await zbw511Pool.query(
    "UPDATE zbw511_songs SET zbw511_name = ?, zbw511_artist = ?, zbw511_album = ?, zbw511_cover = ?, " +
    "zbw511_plays = ?, zbw511_mv = ?, zbw511_duration = ?, zbw511_tag = ?, zbw511_tag_type = ?, " +
    "zbw511_tag2 = ?, zbw511_tag2_type = ?, zbw511_explicit = ?, zbw511_category_id = ? WHERE zbw511_id = ?",
    [
      zbw511Song.name, zbw511Song.artist, zbw511Song.album, zbw511Song.cover,
      zbw511Song.plays, zbw511Song.mv, zbw511Song.duration, zbw511Song.tag, zbw511Song.tagType,
      zbw511Song.tag2, zbw511Song.tag2Type, zbw511Song.explicit, zbw511Song.categoryId, zbw511Id
    ]
  );
  return zbw511Result.affectedRows;
}

/* 后台：删除歌曲 */
async function zbw511AdminSongRemove(zbw511Id) {
  const [zbw511Result] = await zbw511Pool.query(
    "DELETE FROM zbw511_songs WHERE zbw511_id = ?",
    [zbw511Id]
  );
  return zbw511Result.affectedRows;
}

/* 每日推荐：优先取 daily 分类（顺序即录入顺序），无数据时按播放量兜底 */
async function zbw511FindDaily() {
  const [zbw511Cats] = await zbw511Pool.query(
    "SELECT zbw511_id FROM zbw511_categories WHERE zbw511_code = 'daily' LIMIT 1"
  );
  if (zbw511Cats.length) {
    const [zbw511Rows] = await zbw511Pool.query(
      "SELECT " + zbw511ListFields + ", s.zbw511_duration AS duration, " +
      "s.zbw511_tag2 AS tag2, s.zbw511_tag2_type AS tag2Type FROM zbw511_songs s " +
      "WHERE s.zbw511_category_id = ? ORDER BY s.zbw511_id ASC",
      [zbw511Cats[0].zbw511_id]
    );
    if (zbw511Rows.length) return zbw511Rows;
  }
  const [zbw511Fallback] = await zbw511Pool.query(
    "SELECT " + zbw511ListFields + ", s.zbw511_duration AS duration, " +
    "s.zbw511_tag2 AS tag2, s.zbw511_tag2_type AS tag2Type FROM zbw511_songs s " +
    "ORDER BY s.zbw511_plays DESC LIMIT 32"
  );
  return zbw511Fallback;
}

/* 心动模式候选池：全站热门歌曲（供推荐接口重排） */
async function zbw511FindRecommendPool(zbw511Limit) {
  const zbw511Size = zbw511Limit > 0 && zbw511Limit <= 300 ? zbw511Limit : 150;
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511ListFields + ", s.zbw511_duration AS duration, " +
    "s.zbw511_tag2 AS tag2, s.zbw511_tag2_type AS tag2Type, s.zbw511_explicit AS explicit FROM zbw511_songs s " +
    "ORDER BY s.zbw511_plays DESC LIMIT " + zbw511Size
  );
  return zbw511Rows;
}

/* 后台：某分类下的歌曲数（删除分类前校验） */
async function zbw511CountByCategoryId(zbw511CategoryId) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT COUNT(*) AS total FROM zbw511_songs WHERE zbw511_category_id = ?",
    [zbw511CategoryId]
  );
  return zbw511Rows[0].total;
}

module.exports = {
  zbw511FindByCategory: zbw511FindByCategory,
  zbw511CountByCategory: zbw511CountByCategory,
  zbw511FindById: zbw511FindById,
  zbw511Search: zbw511Search,
  zbw511CountSearch: zbw511CountSearch,
  zbw511FindCharts: zbw511FindCharts,
  zbw511FindDaily: zbw511FindDaily,
  zbw511FindRecommendPool: zbw511FindRecommendPool,
  zbw511AdminSongList: zbw511AdminSongList,
  zbw511AdminSongCount: zbw511AdminSongCount,
  zbw511AdminSongFind: zbw511AdminSongFind,
  zbw511AdminSongCreate: zbw511AdminSongCreate,
  zbw511AdminSongUpdate: zbw511AdminSongUpdate,
  zbw511AdminSongRemove: zbw511AdminSongRemove,
  zbw511CountByCategoryId: zbw511CountByCategoryId
};
