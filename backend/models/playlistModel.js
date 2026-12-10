/* ============================================================
   云音乐 · 歌单模型 playlistModel.js
   姓名：张博文 | 学号：24001010511
   时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
   对应表：zbw511_categories（type='playlist' 与 'chart'）/ zbw511_songs
   ============================================================ */
const zbw511Pool = require("./db");

/* 分类通用字段（歌单与榜单共用结构） */
const zbw511CategoryFields =
  "zbw511_id AS dbId, zbw511_code AS id, zbw511_name AS name, zbw511_desc AS `desc`, " +
  "zbw511_cover AS cover, zbw511_plays AS plays, zbw511_like_count AS likeCount, " +
  "zbw511_tags AS tags, zbw511_author AS author, zbw511_type AS type";

/* 歌单列表（type='playlist'，按 sort 升序） */
async function zbw511FindPlaylistList() {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511CategoryFields + " FROM zbw511_categories " +
    "WHERE zbw511_type = 'playlist' ORDER BY zbw511_sort ASC"
  );
  return zbw511Rows.map(function (zbw511Row) {
    return Object.assign(zbw511Row, {
      tags: zbw511Row.tags ? zbw511Row.tags.split(",") : []
    });
  });
}

/* 歌单详情：按 code 查歌单信息 + 歌曲列表 */
async function zbw511FindPlaylistDetail(zbw511Code) {
  const [zbw511Playlists] = await zbw511Pool.query(
    "SELECT " + zbw511CategoryFields + " FROM zbw511_categories WHERE zbw511_code = ? LIMIT 1",
    [zbw511Code]
  );
  if (!zbw511Playlists.length) return null;

  const zbw511Playlist = zbw511Playlists[0];
  const [zbw511Songs] = await zbw511Pool.query(
    "SELECT zbw511_id AS id, zbw511_name AS name, zbw511_artist AS artist, zbw511_album AS album, " +
    "zbw511_cover AS img, zbw511_plays AS plays, zbw511_mv AS mv, zbw511_duration AS duration, " +
    "zbw511_tag AS tag, zbw511_tag_type AS tagType, zbw511_tag2 AS tag2, zbw511_tag2_type AS tag2Type, " +
    "zbw511_explicit AS explicit FROM zbw511_songs " +
    "WHERE zbw511_category_id = ? ORDER BY zbw511_plays DESC",
    [zbw511Playlist.dbId]
  );
  zbw511Playlist.tags = zbw511Playlist.tags ? zbw511Playlist.tags.split(",") : [];
  return { playlist: zbw511Playlist, songs: zbw511Songs };
}

/* 按 code 查分类基础信息（榜单页复用） */
async function zbw511FindCategoryByCode(zbw511Code) {
  const [zbw511Rows] = await zbw511Pool.query(
    "SELECT " + zbw511CategoryFields + " FROM zbw511_categories WHERE zbw511_code = ? LIMIT 1",
    [zbw511Code]
  );
  return zbw511Rows[0] || null;
}

module.exports = {
  zbw511FindPlaylistList: zbw511FindPlaylistList,
  zbw511FindPlaylistDetail: zbw511FindPlaylistDetail,
  zbw511FindCategoryByCode: zbw511FindCategoryByCode
};
