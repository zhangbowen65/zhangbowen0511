# interface.md — 云音乐项目接口文档（完整版）

> 姓名：张博文 | 学号：24001010511 | 班级：计算机24005
> 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 基地址：`http://localhost:8511`
> 统一响应格式：`{ "code": 0, "msg": "ok", "data": {...} }`，`code=0` 表示成功
> 通用错误码：`400` 参数缺失/格式错误、`401` 未登录或 token 失效、`404` 资源不存在、`409` 业务冲突、`500` 服务器异常
> 鉴权方式：需登录的接口在请求头携带 `zbw511-token: <登录返回的 token>`
> 前端调用封装：`frontend/js/api.js`；接口不可用时前端自动回退 `frontend/data/*.json`

---

## 一、歌曲 / 榜单 / 歌单（前台，无需登录）

### 1. GET /api/song/list — 歌曲列表（分页）

- 请求参数：

| 参数 | 必填 | 说明 |
|---|---|---|
| category | 否 | 分类编码，`all` 为全部，默认 `all`；如 `hot`、`cn`、`new`、`rap` |
| page | 否 | 页码，默认 1 |
| size | 否 | 每页条数，默认 10，最大 100 |

- 请求示例：`GET /api/song/list?category=hot&page=1&size=3`
- 响应示例：

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "list": [
      { "id": 1, "name": "日不落", "artist": "蔡依林", "album": "Love Life",
        "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1,
        "duration": "03:48", "tag": "", "tagType": "gray" }
    ],
    "total": 10, "page": 1, "size": 3
  }
}
```

### 2. GET /api/song/detail — 歌曲详情

- 请求参数：`id`（歌曲 ID，必填）
- 请求示例：`GET /api/song/detail?id=1`
- 响应示例：

```json
{
  "code": 0, "msg": "ok",
  "data": { "song": {
    "id": 1, "name": "日不落", "artist": "蔡依林", "album": "Love Life",
    "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1,
    "duration": "03:48", "categoryName": "热歌榜", "categoryCode": "hot",
    "lyrics": "[{\"t\":0,\"text\":\"日不落 - 蔡依林\"}]"
  } }
}
```

- 错误：缺少 id → `{ "code": 400, "msg": "缺少参数 id" }`；不存在 → `{ "code": 404, "msg": "歌曲不存在" }`
- 说明：`lyrics` 为 JSON 字符串，前端 `JSON.parse` 后按 `t`（秒）渲染滚动歌词

### 3. GET /api/song/search — 关键词搜索（分页）

- 请求参数：`kw`（必填，匹配歌名/歌手/专辑）、`page`、`size`
- 请求示例：`GET /api/song/search?kw=邓紫棋&page=1&size=10`
- 响应：结构同 `/api/song/list`（`data` 含 `list/total/page/size`）
- 错误：缺少 kw → `{ "code": 400, "msg": "缺少参数 kw" }`

### 4. GET /api/song/daily — 每日推荐

- 请求参数：无
- 响应示例：

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "day": 10, "month": 12, "total": 32,
    "list": [
      { "id": 36, "name": "命运", "artist": "家家", "album": "为你的寂寞唱歌",
        "img": "images/covers/nowplaying.jpg", "mv": 1, "duration": "03:48",
        "tag": "超79%人播放", "tagType": "heart", "tag2": "", "tag2Type": "gray" }
    ]
  }
}
```

- 说明：数据来自 `daily` 分类，顺序与原型截图一致；`day/month` 为服务器当日日期

### 5. GET /api/song/recommend — 心动模式推荐

- 请求参数：`artists`（逗号分隔的常听艺人，最多 8 个）、`exclude`（逗号分隔的已展示歌曲 id）
- 请求示例：`GET /api/song/recommend?artists=家家,BABYKUSH&exclude=36,37`
- 响应示例：

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "basis": ["家家", "BABYKUSH"], "total": 24,
    "list": [
      { "id": 36, "name": "命运", "artist": "家家", "album": "为你的寂寞唱歌",
        "img": "images/daily/daily01.jpg", "reason": "你常听 · 家家",
        "tag": "超79%人播放", "tagType": "heart", "mv": 1 }
    ]
  }
}
```

### 6. GET /api/chart/list — 榜单复合数据

- 请求参数：无
- 响应示例：

```json
{
  "code": 0, "msg": "ok",
  "data": { "charts": [
    { "id": "hot", "name": "热歌榜", "desc": "站内歌曲热度排行｜每周五更新",
      "cover": "images/covers/pl2.jpg",
      "songs": [ { "id": 1, "name": "日不落", "artist": "蔡依林",
        "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1 } ] }
  ] }
}
```

### 7. GET /api/playlist/list — 歌单列表

- 请求参数：无
- 响应示例：

```json
{
  "code": 0, "msg": "ok",
  "data": { "total": 4, "list": [
    { "dbId": 5, "id": "pl2026cn", "name": "华语经典顶流作品合集",
      "desc": "首首经典无损音质，一代人的青春前奏", "cover": "images/covers/pl2.jpg",
      "plays": "2023.0万", "likeCount": 45210, "tags": ["华语","经典","无损"],
      "author": "银河190117", "type": "playlist" }
  ] }
}
```

### 8. GET /api/playlist/detail — 歌单详情（URL 传参）

- 请求参数：`id`（歌单编码，如 `pl2026cn`）
- 请求示例：`GET /api/playlist/detail?id=pl2026cn`
- 响应示例：

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "playlist": { "dbId": 5, "id": "pl2026cn", "name": "华语经典顶流作品合集",
      "desc": "首首经典无损音质，一代人的青春前奏", "cover": "images/covers/pl2.jpg",
      "plays": "2023.0万", "likeCount": 45210, "tags": ["华语","经典","无损"],
      "author": "银河190117", "type": "playlist" },
    "songs": [ { "id": 25, "name": "行走的CD", "artist": "林俊杰", "album": "伟大的渺小",
      "img": "images/channels/chan04.jpg", "plays": 2213000, "mv": 0,
      "duration": "04:02", "tag": "", "tagType": "gray", "explicit": 0 } ]
  }
}
```

- 错误：缺少 id → `{ "code": 400, "msg": "缺少参数 id" }`；不存在 → `{ "code": 404, "msg": "歌单不存在" }`

---

## 二、用户（登录注册）

### 9. POST /api/user/register — 注册（密码 sha256 加盐存储）

- 请求体：

```json
{ "username": "zbw511test", "password": "abc12345",
  "email": "zbw511@qq.com", "nickname": "可选，默认同用户名" }
```

- 校验规则：用户名 6~16 位；密码 8~20 位且同时含字母和数字；邮箱 `xx@xx.xx`；用户名唯一
- 成功响应：

```json
{ "code": 0, "msg": "注册成功",
  "data": { "id": 12, "username": "zbw511test", "email": "zbw511@qq.com", "nickname": "zbw511test" } }
```

- 失败响应：`{ "code": 400, "msg": "邮箱格式不正确" }`、`{ "code": 409, "msg": "用户名已存在" }`

### 10. POST /api/user/login — 登录（返回 token）

- 请求体：`{ "username": "yinhe190117", "password": "12345678" }`
- 成功响应：

```json
{
  "code": 0, "msg": "登录成功",
  "data": {
    "token": "9f3c2a7b1e4d5c6f8a0b1c2d3e4f5a6b",
    "user": { "id": 2, "username": "yinhe190117", "email": "", "nickname": "银河190117",
      "avatar": "images/avatars/me.jpg", "bio": "歌单主理人，收藏党", "isAdmin": 0 }
  }
}
```

- 失败响应：`{ "code": 404, "msg": "用户不存在" }`、`{ "code": 401, "msg": "密码错误" }`
- 说明：token 为 32 位随机串，写入 `zbw511_tokens` 表；前端存 sessionStorage

### 11. GET /api/user/profile — 当前登录用户

- 请求头：`zbw511-token: <token>`
- 成功响应：

```json
{ "code": 0, "msg": "ok",
  "data": { "id": 2, "username": "yinhe190117", "email": "", "nickname": "银河190117",
    "avatar": "images/avatars/me.jpg", "bio": "歌单主理人，收藏党", "isAdmin": 0,
    "createdAt": "2026-06-13T10:20:00.000Z" } }
```

- 未登录/失效：`{ "code": 401, "msg": "未登录", "data": null }`（永不返回密码与盐）

---

## 三、后台管理（均需请求头 `zbw511-token`）

> 后台所有接口经 `middleware/auth.js` 统一鉴权；未登录/失效统一返回 `{ "code": 401, "msg": "未登录", "data": null }`
> 参数校验失败 `400`、资源不存在 `404`、业务冲突 `409`。

### 12. GET /api/admin/song/list — 歌曲列表（搜索 + 分页）

- 参数：`kw`（匹配歌名/歌手/专辑，可空）、`page`、`size`
- 响应：`{ code:0, data:{ list:[{ id,name,artist,album,img,plays,mv,duration,tag,tagType,tag2,tag2Type,explicit,categoryId,categoryName,categoryCode,createdAt }], total, page, size } }`

```json
{ "code": 0, "msg": "ok", "data": { "total": 97, "page": 1, "size": 8,
  "list": [ { "id": 1, "name": "日不落", "artist": "蔡依林", "album": "Love Life",
    "img": "images/covers/nowplaying.jpg", "plays": 9824000, "mv": 1,
    "duration": "03:48", "tag": "", "tagType": "gray", "explicit": 0,
    "categoryId": 1, "categoryName": "热歌榜", "categoryCode": "hot" } ] } }
```

### 13. POST /api/admin/song — 新增歌曲

- 请求体（`name`、`artist`、`categoryId` 必填）：

```json
{ "name": "测试歌曲", "artist": "测试歌手", "album": "", "cover": "images/covers/nowplaying.jpg",
  "plays": 0, "mv": 0, "duration": "03:30", "lyrics": "",
  "tag": "", "tagType": "gray", "tag2": "", "tag2Type": "gray",
  "explicit": 0, "categoryId": 1 }
```

- 成功：`{ "code": 0, "msg": "新增成功", "data": { "id": 99 } }`
- 失败：`{ "code": 400, "msg": "歌名不能为空" }`、`{ "code": 400, "msg": "所选分类不存在" }`、`{ "code": 400, "msg": "时长格式应为 mm:ss" }`

### 14. PUT /api/admin/song/:id — 编辑歌曲

- 请求体同新增；成功：`{ "code": 0, "msg": "保存成功", "data": { "id": 99 } }`
- 不存在：`{ "code": 404, "msg": "歌曲不存在" }`

### 15. DELETE /api/admin/song/:id — 删除歌曲

- 成功：`{ "code": 0, "msg": "删除成功", "data": { "id": 99 } }`
- 不存在：`{ "code": 404, "msg": "歌曲不存在" }`

### 16. GET /api/admin/category/list — 分类列表（搜索 + 分页）

- 参数：`kw`（匹配名称/编码）、`page`、`size`
- 响应：`{ code:0, data:{ list:[{ id,code,name,type,desc,cover,plays,likeCount,tags,author,sort }], total, page, size } }`

```json
{ "code": 0, "msg": "ok", "data": { "total": 10, "page": 1, "size": 8,
  "list": [ { "id": 1, "code": "hot", "name": "热歌榜", "type": "chart",
    "desc": "站内歌曲热度排行｜每周五更新", "cover": "images/covers/pl2.jpg",
    "plays": "982.4万", "likeCount": 128900, "tags": ["华语","流行"],
    "author": "云音乐官方", "sort": 1 } ] } }
```

### 17. GET /api/admin/category/options — 分类下拉选项

- 响应示例：

```json
{ "code": 0, "msg": "ok",
  "data": { "list": [ { "id": 1, "code": "hot", "name": "热歌榜", "type": "chart" } ] } }
```

### 18. POST /api/admin/category — 新增分类

- 请求体（`code`、`name` 必填；code 仅限 2~32 位字母/数字/下划线且唯一）：

```json
{ "code": "pltest", "name": "测试分类", "type": "playlist", "desc": "", "cover": "",
  "plays": "0", "likeCount": 0, "tags": "", "author": "云音乐官方", "sort": 0 }
```

- 成功：`{ "code": 0, "msg": "新增成功", "data": { "id": 11 } }`
- 编码重复：`{ "code": 409, "msg": "分类编码已存在" }`

### 19. PUT /api/admin/category/:id — 编辑分类

- 请求体同新增；成功：`{ "code": 0, "msg": "保存成功", "data": { "id": 11 } }`
- 不存在：`{ "code": 404, "msg": "分类不存在" }`

### 20. DELETE /api/admin/category/:id — 删除分类

- 分类下仍有歌曲：`{ "code": 409, "msg": "该分类下仍有 3 首歌曲，不能删除" }`
- 成功：`{ "code": 0, "msg": "删除成功", "data": { "id": 11 } }`

### 21. GET /api/admin/user/list — 用户列表（搜索 + 分页）

- 参数：`kw`（匹配用户名/昵称/邮箱）、`page`、`size`
- 响应：`{ code:0, data:{ list:[{ id,username,email,nickname,avatar,bio,isAdmin,createdAt }], total, page, size } }`（不含密码、盐）

```json
{ "code": 0, "msg": "ok", "data": { "total": 9, "page": 1, "size": 8,
  "list": [ { "id": 1, "username": "admin", "email": "", "nickname": "站内管理员",
    "avatar": "images/avatars/me.jpg", "bio": "云音乐官方管理员账号",
    "isAdmin": 1, "createdAt": "2026-06-01T08:00:00.000Z" } ] } }
```

### 22. PUT /api/admin/user/:id — 编辑用户

- 请求体：`{ "nickname": "新昵称", "email": "a@b.com", "bio": "简介", "isAdmin": 0 }`
- 成功：`{ "code": 0, "msg": "保存成功", "data": { "id": 2 } }`
- 失败：`{ "code": 400, "msg": "邮箱格式不正确" }`、`{ "code": 400, "msg": "管理员账号不可取消管理员权限" }`

### 23. DELETE /api/admin/user/:id — 删除用户

- 删除前自动清理该用户 token；`admin` 与当前登录账号不可删除
- 失败：`{ "code": 409, "msg": "管理员账号不可删除" }`、`{ "code": 409, "msg": "不能删除当前登录账号" }`
- 成功：`{ "code": 0, "msg": "删除成功", "data": { "id": 2 } }`

### 24. GET /api/admin/stat/overview — 仪表盘统计（图表数据来源）

- 响应示例（全部为真实 SQL 统计，禁止前端写死）：

```json
{
  "code": 0, "msg": "ok",
  "data": {
    "songTotal": 97, "categoryTotal": 10, "userTotal": 9, "playTotal": 85823000,
    "last7days": [ { "day": "2026-12-04", "count": 2 }, { "day": "2026-12-10", "count": 3 } ],
    "categoryDist": [ { "name": "热歌榜", "value": 10 }, { "name": "华语经典顶流作品合集", "value": 3 } ]
  }
}
```

---

## 四、接口与页面/数据表对照

| 接口 | 调用页面 | 涉及数据表 |
|---|---|---|
| /api/song/list、/api/song/search | index、music、search、chart | zbw511_songs、zbw511_categories |
| /api/song/detail | playlist、player | zbw511_songs |
| /api/song/daily | daily | zbw511_songs、zbw511_categories |
| /api/song/recommend | daily、player（心动模式） | zbw511_songs |
| /api/chart/list | chart | zbw511_songs、zbw511_categories |
| /api/playlist/list、/api/playlist/detail | index、music、playlist | zbw511_songs、zbw511_categories |
| /api/user/register、/api/user/login、/api/user/profile | login、register、mine、profile | zbw511_profiles、zbw511_tokens |
| /api/admin/*（song/category/user/stat） | admin | zbw511_songs、zbw511_categories、zbw511_profiles、zbw511_tokens |

> 追加型原始记录见 `backend/zbw_interface.md`（按时间顺序只追加）；本文件为汇总版，二者内容保持一致。
