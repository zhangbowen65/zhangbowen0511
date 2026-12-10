# zbw_interface.md — 接口记录（追加写入，禁止覆盖）

> 姓名：张博文 | 学号：24001010511
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功
> 基地址：`http://localhost:8511`；受限接口请求头携带 `zbw511-token: <登录返回的token>`

---

## GET /api/song/list — 歌曲列表（分页）
- 时间：2026-12-07 | 方法：GET | 路径：`/api/song/list`
- 请求参数：`category`（分类编码，all=全部）、`page`（页码，默认1）、`size`（每页条数，默认10，≤100）
  - 示例：`GET /api/song/list?category=hot&page=1&size=3`
- 响应示例：
```json
{
  "code": 0, "msg": "ok",
  "data": {
    "list": [
      { "id": 1, "name": "日不落", "artist": "蔡依林", "album": "Love Life",
        "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1,
        "tag": "", "tagType": "gray" }
    ],
    "total": 10, "page": 1, "size": 3
  }
}
```

## GET /api/song/detail — 歌曲详情
- 时间：2026-12-07 | 方法：GET | 路径：`/api/song/detail`
- 请求参数：`id`（歌曲ID，必填）
  - 示例：`GET /api/song/detail?id=1`
- 响应示例：
```json
{
  "code": 0, "msg": "ok",
  "data": { "song": { "id": 1, "name": "日不落", "artist": "蔡依林", "album": "Love Life",
    "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1,
    "lyrics": null, "duration": "03:48", "categoryName": "热歌榜", "categoryCode": "hot" } }
}
```
- 错误：缺少 id → `{code:400}`；id 不存在 → `{code:404}`

## GET /api/song/search — 关键词搜索（分页）
- 时间：2026-12-07 | 方法：GET | 路径：`/api/song/search`
- 请求参数：`kw`（关键词，必填，匹配歌名/歌手/专辑）、`page`、`size`
  - 示例：`GET /api/song/search?kw=Ticking&page=1&size=10`
- 响应格式：同 /api/song/list（data 含 list/total/page/size）
- 错误：缺少 kw → `{code:400,"msg":"缺少参数 kw"}`

## GET /api/chart/list — 榜单复合数据
- 时间：2026-12-07 | 方法：GET | 路径：`/api/chart/list`
- 请求参数：无
- 响应示例（结构对齐前端 chart.json）：
```json
{
  "code": 0, "msg": "ok",
  "data": { "charts": [
    { "id": "hot", "name": "热歌榜", "desc": "站内歌曲热度排行｜每周五更新",
      "cover": "images/covers/pl2.jpg",
      "songs": [ { "id": 1, "name": "日不落", "artist": "蔡依林", "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1 } ] }
  ] }
}
```

## POST /api/user/register — 注册（sha256 加盐，高阶功能）
- 时间：2026-12-07 | 方法：POST | 路径：`/api/user/register`
- 请求体：`{ "username": "testuser01", "password": "test12345", "nickname": "测试用户" }`
  - 校验：用户名 6~16 位、密码 8~20 位、用户名唯一
- 响应示例：
```json
{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "testuser01", "nickname": "测试用户" } }
```
- 错误：`{code:400}` 格式不符；`{code:409,"msg":"用户名已存在"}`

## POST /api/user/login — 登录（返回 token）
- 时间：2026-12-07 | 方法：POST | 路径：`/api/user/login`
- 请求体：`{ "username": "admin", "password": "admin511" }`
- 响应示例：
```json
{ "code": 0, "msg": "登录成功",
  "data": { "token": "ace5baa7b75cfa2a8e68fe45f3c9a775",
    "user": { "id": 1, "username": "admin", "nickname": "站内管理员", "avatar": "images/avatars/me.jpg", "bio": "云音乐官方管理员账号", "isAdmin": 1 } } }
```
- 错误：`{code:404,"msg":"用户不存在"}`；`{code:401,"msg":"密码错误"}`

## GET /api/admin/song/list — 后台歌曲管理列表（需 token）
- 时间：2026-12-07 | 方法：GET | 路径：`/api/admin/song/list`
- 请求头：`zbw511-token: <token>`
- 请求参数：`kw`（关键词，可空）、`page`、`size`
  - 示例：`GET /api/admin/song/list?kw=&page=1&size=5`
- 响应格式：同 /api/song/list
- 错误：未登录/失效 → `{ "code": 401, "msg": "未登录", "data": null }`

## GET /api/admin/stat/overview — 后台仪表盘统计（需 token）
- 时间：2026-12-07 | 方法：GET | 路径：`/api/admin/stat/overview`
- 请求头：`zbw511-token: <token>`
- 响应示例（图表真实数据来源，禁止前端写死）：
```json
{ "code": 0, "msg": "ok",
  "data": {
    "songTotal": 35, "categoryTotal": 8, "userTotal": 9, "playTotal": 85823000,
    "last7days": [ { "day": "2026-11-30", "count": 2 } ],
    "categoryDist": [ { "name": "热歌榜", "value": 10 } ] } }
```
- 错误：未登录/失效 → `{ "code": 401, "msg": "未登录", "data": null }`

## GET /api/playlist/list — 歌单列表
- 时间：2026-12-10 | 方法：GET | 路径：`/api/playlist/list`
- 请求参数：无
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "list": [
  { "dbId": 5, "id": "pl2026cn", "name": "华语经典顶流作品合集", "desc": "首首经典无损音质，一代人的青春前奏",
    "cover": "images/covers/pl2.jpg", "plays": "2023.0万", "likeCount": 45210,
    "tags": ["华语","经典","无损"], "author": "银河190117", "type": "playlist" }
], "total": 4 } }
```

## GET /api/playlist/detail — 歌单详情（URL 传参 ?id=）
- 时间：2026-12-10 | 方法：GET | 路径：`/api/playlist/detail`
- 请求参数：`id`（歌单编码，如 pl2026cn）
  - 示例：`GET /api/playlist/detail?id=pl2026cn`
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": {
  "playlist": { "dbId": 5, "id": "pl2026cn", "name": "华语经典顶流作品合集", "desc": "…",
    "cover": "images/covers/pl2.jpg", "plays": "2023.0万", "likeCount": 45210,
    "tags": ["华语","经典","无损"], "author": "银河190117", "type": "playlist" },
  "songs": [ { "id": 25, "name": "行走的CD", "artist": "林俊杰", "album": "伟大的渺小",
    "img": "images/channels/chan04.jpg", "plays": 2213000, "mv": 0, "duration": "04:02",
    "tag": "", "tagType": "gray" } ] } }
```
- 错误：缺少 id → `{code:400}`；编码不存在 → `{code:404,"msg":"歌单不存在"}`

## GET /api/song/detail 补充说明（T3）
- 时间：2026-12-10 | 变更：`lyrics` 字段返回 JSON 字符串（如 `"[{\"t\":0,\"text\":\"…\"}]"`），前端 JSON.parse 后渲染歌词；`duration` 为 "mm:ss" 字符串

## GET /api/song/daily — 每日推荐（每日推荐页数据源）
- 时间：2026-12-10 | 方法：GET | 路径：`/api/song/daily`
- 请求参数：无（固定返回当日 12 首，按播放量倒序）
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": {
  "day": 10, "month": 12, "total": 12,
  "list": [
    { "id": 1, "name": "日不落", "artist": "蔡依林", "album": "Love Life",
      "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1,
      "tag": "超79%人播放", "tagType": "heart", "duration": "03:48" }
  ] } }
```
- 说明：day/month 由服务器当前日期计算，前端用于渐变区日期大字展示

## GET /api/song/detail 补充（歌词字段）
- 时间：2026-12-10 | `lyrics` 返回 JSON 字符串（`[{"t":秒,"text":"歌词行"}]`），`duration` 为 "mm:ss"

## GET /api/song/daily（2026-12-10 修订：32 首，与原型截图逐首一致）
- 方法：GET | 路径：`/api/song/daily` | 请求参数：无
- 数据来源：zbw511_categories 中 code='daily' 的分类下全部歌曲，按 zbw511_id 升序（即录入顺序 = 原型顺序）
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": {
  "day": 10, "month": 12, "total": 32,
  "list": [
    { "id": 36, "name": "命运", "artist": "家家", "album": "为你的寂寞唱歌",
      "img": "images/covers/nowplaying.jpg", "mv": 1, "duration": "03:48",
      "tag": "超79%人播放", "tagType": "heart", "tag2": "", "tag2Type": "gray" },
    { "id": 38, "name": "Good Time", "artist": "Owl City/Carly Rae Jepsen", "album": "Good Time",
      "tag": "VIP", "tagType": "vip", "tag2": "超清母带", "tag2Type": "gray" }
  ] } }
```
- 说明：`tag/tag2` 为两枚角标（可为空），前端按 vip 金 / gray 淡紫 / heart、red 粉色渲染

## GET /api/playlist/detail?id=style_rap（2026-12-10 扩展：风格推荐数据源）
- 方法：GET | 路径：`/api/playlist/detail?id=style_rap`
- 说明：分类表新增 style_rap（type='style'，名称"嘻哈/说唱"），该接口同时用于风格推荐页；songs 增加 `explicit`（1 表示显示 E 标记）
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": {
  "playlist": { "id": 10, "code": "style_rap", "name": "嘻哈/说唱", "desc": "定制你今日的专属好音乐~" },
  "songs": [
    { "id": 70, "name": "神选 (Prod.neverkilltheape)", "artist": "SASIOVERLXRD", "album": "赫鬼",
      "img": "images/style/style01.jpg", "tag": "超清母带", "tagType": "gray", "explicit": 0, "mv": 0 }
  ] } }
```

## GET /api/song/recommend — 心动模式推荐（2026-12-10 新增）
- 方法：GET | 路径：`/api/song/recommend?artists=家家,BABYKUSH%2F泰格西&exclude=36,37`
- 参数：artists（逗号分隔的常听艺人，来自前端播放历史，最多 8 个）、exclude（逗号分隔的已展示歌曲 id，用于"换一批"）
- 逻辑：取全站播放量前 150 首，同艺人 +400 万热度权重，加随机扰动，按分数取前 24
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": {
  "basis": ["家家"],
  "total": 24,
  "list": [
    { "id": 36, "name": "命运", "artist": "家家", "album": "为你的寂寞唱歌", "img": "images/daily/daily01.jpg",
      "reason": "你常听 · 家家", "tag": "超79%人播放", "tagType": "heart", "mv": 1 }
  ] } }
```

## POST /api/user/register — 注册（2026-12-10 T4 扩展：邮箱 + 强密码校验）
- 方法：POST | 路径：`/api/user/register`
- 请求体：`{ "username": "zbw511test", "password": "abc12345", "email": "zbw511@qq.com", "nickname": "可选，默认同用户名" }`
- 校验：用户名 6~16 位；密码 8~20 位且同时含字母和数字；邮箱需匹配 `xx@xx.xx`；用户名不可重复
- 处理：每个用户生成独立随机盐，存 `sha256(盐 + 密码)` 密文，不存明文
- 成功响应：
```json
{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "zbw511test", "email": "zbw511@qq.com", "nickname": "zbw511test" } }
```
- 失败响应示例：`{ "code": 409, "msg": "用户名已存在", "data": null }`、`{ "code": 400, "msg": "邮箱格式不正确", "data": null }`、`{ "code": 400, "msg": "密码需同时包含字母和数字", "data": null }`

## POST /api/user/login — 登录（2026-12-10 T4 补充返回 email）
- 方法：POST | 路径：`/api/user/login`
- 请求体：`{ "username": "yinhe190117", "password": "12345678" }`
- 处理：校验密码后生成 32 位随机 token 写入 `zbw511_tokens` 表
- 成功响应：
```json
{ "code": 0, "msg": "登录成功", "data": {
  "token": "9f3c2a7b1e4d5c6f8a0b1c2d3e4f5a6b",
  "user": { "id": 2, "username": "yinhe190117", "email": "", "nickname": "银河190117",
            "avatar": "images/avatars/me.jpg", "bio": "歌单主理人，收藏党", "isAdmin": 0 }
} }
```
- 失败响应示例：`{ "code": 404, "msg": "用户不存在", "data": null }`、`{ "code": 401, "msg": "密码错误", "data": null }`

## GET /api/user/profile — 当前登录用户（2026-12-10 T4 新增，需登录）
- 方法：GET | 路径：`/api/user/profile`
- 请求头：`zbw511-token: <登录返回的 token>`
- 成功响应：
```json
{ "code": 0, "msg": "ok", "data": {
  "id": 2, "username": "yinhe190117", "email": "", "nickname": "银河190117",
  "avatar": "images/avatars/me.jpg", "bio": "歌单主理人，收藏党", "isAdmin": 0,
  "createdAt": "2026-06-13T10:20:00.000Z"
} }
```
- 未登录/失效：`{ "code": 401, "msg": "未登录", "data": null }`（不含密码、盐字段）

---

## T5 后台管理 CRUD（2026-12-10 新增，均需请求头 `zbw511-token`）

> 未登录/失效统一返回 `{ "code": 401, "msg": "未登录", "data": null }`；
> 参数校验失败返回 `{ code: 400, msg: "具体原因", data: null }`；业务冲突返回 `{ code: 409 }`；不存在返回 `{ code: 404 }`。

### GET /api/admin/song/list — 歌曲列表（搜索 + 分页）
- 参数：`kw`（匹配歌名/歌手/专辑，可空）、`page`、`size`（≤100）
- data：`{ list, total, page, size }`；list 每项含 `id/name/artist/album/img/plays/mv/duration/tag/tagType/tag2/tag2Type/explicit/categoryId/categoryName/categoryCode/createdAt`

### POST /api/admin/song — 新增歌曲
- 请求体（name、artist、categoryId 必填）：
```json
{ "name": "测试歌曲", "artist": "测试歌手", "album": "", "cover": "images/covers/nowplaying.jpg",
  "plays": 0, "mv": 0, "duration": "03:30", "tag": "", "tagType": "gray",
  "tag2": "", "tag2Type": "gray", "explicit": 0, "categoryId": 1 }
```
- 成功：`{ "code": 0, "msg": "新增成功", "data": { "id": 98 } }`

### PUT /api/admin/song/:id — 编辑歌曲
- 请求体同新增；成功：`{ "code": 0, "msg": "保存成功", "data": { "id": 98 } }`

### DELETE /api/admin/song/:id — 删除歌曲
- 成功：`{ "code": 0, "msg": "删除成功", "data": { "id": 98 } }`

### GET /api/admin/category/list — 分类列表（搜索 + 分页）
- 参数：`kw`（匹配名称/编码）、`page`、`size`
- data：`{ list, total, page, size }`；list 每项含 `id/code/name/type/desc/cover/plays/likeCount/tags/author/sort`

### GET /api/admin/category/options — 歌曲表单分类下拉
- data：`{ list: [ { "id": 1, "code": "hot", "name": "热歌榜", "type": "chart" } ] }`

### POST /api/admin/category — 新增分类
- 请求体（code、name 必填；code 仅限 2~32 位字母/数字/下划线且唯一）：
```json
{ "code": "pltest", "name": "测试分类", "type": "playlist", "desc": "", "cover": "",
  "plays": "0", "likeCount": 0, "tags": "", "author": "云音乐官方", "sort": 0 }
```
- 成功：`{ "code": 0, "msg": "新增成功", "data": { "id": 11 } }`
- 编码重复：`{ "code": 409, "msg": "分类编码已存在", "data": null }`

### PUT /api/admin/category/:id — 编辑分类
- 请求体同新增；成功：`{ "code": 0, "msg": "保存成功" }`

### DELETE /api/admin/category/:id — 删除分类
- 分类下仍有歌曲时：`{ "code": 409, "msg": "该分类下仍有 N 首歌曲，不能删除", "data": null }`
- 成功：`{ "code": 0, "msg": "删除成功" }`

### GET /api/admin/user/list — 用户列表（搜索 + 分页）
- 参数：`kw`（匹配用户名/昵称/邮箱）、`page`、`size`
- data：`{ list, total, page, size }`；list 每项含 `id/username/email/nickname/avatar/bio/isAdmin/createdAt`（不含密码、盐）

### PUT /api/admin/user/:id — 编辑用户
- 请求体：`{ "nickname": "新昵称", "email": "a@b.com", "bio": "简介", "isAdmin": 0 }`
- 邮箱格式错误：`{ "code": 400, "msg": "邮箱格式不正确" }`
- admin 账号不可取消管理员：`{ "code": 400, "msg": "管理员账号不可取消管理员权限" }`

### DELETE /api/admin/user/:id — 删除用户
- 删除前自动清理该用户登录 token；`admin` 账号与当前登录账号不可删除：
  `{ "code": 409, "msg": "管理员账号不可删除" }`
- 成功：`{ "code": 0, "msg": "删除成功" }`

### GET /api/admin/stat/overview — 仪表盘统计（T5 修订）
- `last7days[].day` 改为 `YYYY-MM-DD` 字符串（避免时区偏移），统计范围固定为最近 7 个自然日；
- `categoryDist` 为全部分类歌曲数；数据均来自真实 SQL，供 ECharts 柱状图/折线图使用。
