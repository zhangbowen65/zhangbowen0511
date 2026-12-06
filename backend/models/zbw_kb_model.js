// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const zbwPool = require('./zbw_db');

/**
 * 新增知识库文件记录
 */
async function zbwInsertFile(zbwFile) {
  const zbwSql =
    'INSERT INTO zbw_kb_file (zbw_name, zbw_ext, zbw_size, zbw_chunk_count, zbw_char_count) VALUES (?, ?, ?, ?, ?)';
  const zbwResult = await zbwPool.query(zbwSql, [
    zbwFile.name,
    zbwFile.ext,
    zbwFile.size,
    zbwFile.chunkCount,
    zbwFile.charCount
  ]);

  return zbwResult[0].insertId;
}

/**
 * 批量写入文本块
 */
async function zbwInsertChunks(zbwFileId, zbwChunks) {
  const zbwRows = zbwChunks.map(function (zbwContent, zbwIndex) {
    return [zbwFileId, zbwIndex, zbwContent];
  });

  if (zbwRows.length === 0) {
    return;
  }

  await zbwPool.query('INSERT INTO zbw_kb_chunk (zbw_file_id, zbw_chunk_index, zbw_content) VALUES ?', [
    zbwRows
  ]);
}

/**
 * 文件列表（按上传时间倒序）
 */
async function zbwListFiles() {
  const zbwSql = [
    'SELECT',
    '  zbw_id AS id,',
    '  zbw_name AS name,',
    '  zbw_ext AS ext,',
    '  zbw_size AS size,',
    '  zbw_chunk_count AS chunkCount,',
    '  zbw_char_count AS charCount,',
    '  DATE_FORMAT(zbw_created_at, "%Y-%m-%d %H:%i") AS createdAt',
    'FROM zbw_kb_file',
    'ORDER BY zbw_id DESC'
  ].join(' ');

  const zbwResult = await zbwPool.query(zbwSql);
  return zbwResult[0];
}

/**
 * 删除文件（文本块由外键级联删除）
 */
async function zbwDeleteFile(zbwFileId) {
  const zbwResult = await zbwPool.query('DELETE FROM zbw_kb_file WHERE zbw_id = ?', [zbwFileId]);
  return zbwResult[0].affectedRows;
}

/**
 * 取出全部文本块，供关键词检索
 */
async function zbwAllChunks() {
  const zbwSql = [
    'SELECT',
    '  c.zbw_content,',
    '  c.zbw_chunk_index,',
    '  f.zbw_name',
    'FROM zbw_kb_chunk c',
    'JOIN zbw_kb_file f ON f.zbw_id = c.zbw_file_id',
    'ORDER BY c.zbw_file_id DESC, c.zbw_chunk_index ASC'
  ].join(' ');

  const zbwResult = await zbwPool.query(zbwSql);
  return zbwResult[0];
}

/**
 * 统计文件数量，用于判断是否需要导入示例知识库
 */
async function zbwCountFiles() {
  const zbwResult = await zbwPool.query('SELECT COUNT(*) AS total FROM zbw_kb_file');
  return zbwResult[0][0].total;
}

module.exports = {
  zbwInsertFile: zbwInsertFile,
  zbwInsertChunks: zbwInsertChunks,
  zbwListFiles: zbwListFiles,
  zbwDeleteFile: zbwDeleteFile,
  zbwAllChunks: zbwAllChunks,
  zbwCountFiles: zbwCountFiles
};
