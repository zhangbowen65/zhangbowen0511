// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

const zbwGalleryModel = require('../models/zbw_gallery_model');

/**
 * 图文列表
 * GET /api/gallery
 */
async function zbwGetGalleryList(zbwReq, zbwRes) {
  try {
    const zbwList = await zbwGalleryModel.zbwFindAllGallery();

    zbwRes.json({
      code: 0,
      msg: '获取成功',
      data: {
        total: zbwList.length,
        list: zbwList
      }
    });
  } catch (zbwErr) {
    console.error('[查询图文列表失败]', zbwErr.code || zbwErr.message);

    zbwRes.json({
      code: 1,
      msg: '查询图文列表失败：' + (zbwErr.code || zbwErr.message),
      data: null
    });
  }
}

module.exports = {
  zbwGetGalleryList: zbwGetGalleryList
};
