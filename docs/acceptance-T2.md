# T2 验收清单 — 路径 A 后端搭建（frontend/ 迁移 + Express + MySQL）

> 前置：Node.js v24.20.0 ✓、MySQL80 服务运行中 ✓（2026-12-07 已确认）。
> 运行方式：`cd backend && npm start`，访问 http://localhost:8511/

## 人工功能验收清单（逐项勾选）

- [ ] 1. 目录结构：10 个页面与 css/js/images/data 已在 `frontend/` 下，`backend/` 含 app.js 与 controllers/models/routes/middleware 分层
- [ ] 2. `cd backend && npm start` 启动成功，控制台打印监听 8511 端口
- [ ] 3. 浏览器打开 http://localhost:8511/ 正常渲染首页（Express static 托管 frontend/）
- [ ] 4. F12 → Network 可见对 `/api/song/list` 等 `/api/` 前缀请求（数据来自 Express 接口，不再是本地 JSON）
- [ ] 5. 接口响应统一为 `{ "code": 0, "msg": "...", "data": {...} }`，code=0 成功（控制台/Network 抽查）
- [ ] 6. MySQL 中可见 zbw511_songs / zbw511_categories / zbw511_profiles（+zbw511_tokens）四表，每表 ≥8 条有真实业务意义的测试数据
- [ ] 7. `/api/user/register` 重复用户名返回非 0 code；`/api/user/login` 正确密码返回 token，错误密码返回非 0 code
- [ ] 8. 不带 token 访问 `/api/admin/stat/overview` 返回 `{code:401}`；带登录 token 后返回统计数据
- [ ] 9. 兜底可用：用任意静态服务器单独托管 frontend/（如 `python -m http.server 8512`）且该端口无 /api 时，页面自动回退本地 JSON 兜底数据，不白屏；file:// 双击打开 index.html 仍正常显示
- [ ] 10. F12 控制台无红色报错

## 机器自查项

- [ ] backend/.env 含 DB_USER/DB_PASSWORD/DB_HOST/DB_NAME，凭据未出现在任何代码/文档中；.env 已在 .gitignore
- [ ] backend/zbw_database.md 按执行顺序含全部建表 SQL + INSERT 测试数据，可凭此文件在新机器重建数据库
- [ ] backend/zbw_interface.md 记录每个接口：路径 | 方法 | 请求参数示例 | 响应 JSON 示例 | 时间
- [ ] 所有新增 CSS 类名/JS 变量/函数/表名以 zbw511_ 开头；文件头注释含姓名/学号/时间/大模型
- [ ] 无任何第三方前端库/CDN；后端仅 express、cors、mysql2、dotenv
