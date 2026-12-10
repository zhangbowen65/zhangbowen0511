/* ============================================================
   云音乐 · 后端配置 config.js
   姓名：张博文  编写时间：2026-12-07
   用法：在 Supabase Dashboard → Project Settings → API 中获取
        Project URL 与 anon public key，填入下面两个空字符串。
   注意：anon key 是 Supabase 设计上可公开的密钥（配合 RLS 策略），
        不是服务端密钥；LLM 等私密 API Key 不允许写在此文件。
   ============================================================ */
window.zbw511_CONFIG = {
  SUPABASE_URL: "",      // 例如 https://xxxxxxxx.supabase.co
  SUPABASE_ANON_KEY: ""  // anon public key
};
