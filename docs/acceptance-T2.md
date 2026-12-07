# T2 验收清单 — Supabase 初始化 + 数据层封装

> 前置：用户已完成 Supabase 注册与项目创建，并提供 Project URL 与 anon key（写入 js/config.js）。

## 人工功能验收清单（逐项勾选）

- [ ] 1. 启动本地服务（python -m http.server 8511），打开 http://localhost:8511/index.html 正常渲染
- [ ] 2. F12 → Network 面板可见对 `https://xxx.supabase.co/rest/v1/...` 的请求（数据来自 Supabase）
- [ ] 3. F12 控制台无红色报错；页面渲染内容与本地 JSON 兜底版一致
- [ ] 4. 断网（或填错 URL）时页面自动回退本地 JSON 兜底数据，不白屏
- [ ] 5. file:// 双击打开 index.html 仍正常显示（mock 兜底）
- [ ] 6. Supabase SQL Editor 执行 docs/supabase_schema.sql 后，Table Editor 中可见 songs / categories / profiles 三表且有测试数据
- [ ] 7. 统一响应格式：api.js 返回 `{code:0, message:"ok", data:...}`（控制台抽查）

## 机器自查项

- [ ] js/config.js 无真实密钥硬编码进 git（占位符提交，密钥由用户本机填写）
- [ ] schema SQL 按执行顺序完整，可凭此文件重建数据库并含测试数据
- [ ] 所有新增 JS 变量/函数以 zbw511_ 开头，文件头注释含姓名/学号/时间
