/* ============================================================
   云音乐 · 数据接口封装 api.js
   姓名：张博文  编写时间：2026-12-07
   职责：统一封装 Supabase REST (PostgREST) 调用，
        对外输出 zbw511API.query() / zbw511API.isOnline()，
        响应统一为 { code: 0, message: "ok", data: ... }；
        未配置或请求失败时返回 code 非 0，由调用方回退本地 JSON。
   纯原生 JavaScript，未使用任何第三方库
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.zbw511_CONFIG || { SUPABASE_URL: "", SUPABASE_ANON_KEY: "" };

  /* 是否已配置 Supabase（决定走在线接口还是本地兜底） */
  function isOnline() {
    return !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  }

  /* 统一响应包装 */
  function envelope(code, message, data) {
    return { code: code, message: message, data: data };
  }

  /* 统一头部：apikey 必带；写操作由调用方追加 Authorization（登录 token） */
  function baseHeaders(token) {
    var h = {
      "apikey": cfg.SUPABASE_ANON_KEY,
      "Content-Type": "application/json"
    };
    h["Authorization"] = "Bearer " + (token || cfg.SUPABASE_ANON_KEY);
    return h;
  }

  /* PostgREST 查询参数序列化：{ select:"*", limit:10, offset:0, name:"ilike.*x*" } */
  function buildQuery(params) {
    if (!params) return "";
    var parts = [];
    Object.keys(params).forEach(function (k) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== "") {
        parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
      }
    });
    return parts.length ? "?" + parts.join("&") : "";
  }

  /* 解析 Content-Range 中的总数（配合 Prefer: count=exact） */
  function parseTotal(xhr) {
    var range = xhr.getResponseHeader("content-range"); // 形如 0-9/35
    if (range && range.indexOf("/") > -1) {
      var n = parseInt(range.split("/")[1], 10);
      if (!isNaN(n)) return n;
    }
    return null;
  }

  /* 通用 REST 查询：GET {url}/rest/v1/{table}{query}
     返回 envelope；data = { list: [...], total: n } */
  function query(table, params, token) {
    if (!isOnline()) {
      return Promise.resolve(envelope(-1, "未配置 Supabase", null));
    }
    var url = cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + table + buildQuery(params);
    var headers = baseHeaders(token);
    headers["Prefer"] = "count=exact";
    return fetch(url, { headers: headers }).then(function (res) {
      if (res.status === 401 || res.status === 403) {
        return envelope(401, "未登录或无权限", null);
      }
      if (!res.ok) {
        return envelope(res.status, "接口请求失败 " + res.status, null);
      }
      return res.json().then(function (list) {
        var total = parseTotal(res);
        return envelope(0, "ok", { list: list || [], total: total === null ? (list || []).length : total });
      });
    }).catch(function (err) {
      console.error("[zbw511API] query failed:", err);
      return envelope(-2, "网络错误", null);
    });
  }

  /* 写操作：POST / PATCH / DELETE，必须携带登录 token */
  function write(table, method, body, queryStr, token) {
    if (!isOnline()) {
      return Promise.resolve(envelope(-1, "未配置 Supabase", null));
    }
    if (!token) {
      return Promise.resolve(envelope(401, "未登录", null));
    }
    var url = cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + table + (queryStr || "");
    return fetch(url, {
      method: method || "POST",
      headers: baseHeaders(token),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      if (res.status === 401 || res.status === 403) {
        return envelope(401, "未登录或无权限", null);
      }
      if (!res.ok && res.status !== 204) {
        return envelope(res.status, "写操作失败 " + res.status, null);
      }
      return envelope(0, "ok", null);
    }).catch(function (err) {
      console.error("[zbw511API] write failed:", err);
      return envelope(-2, "网络错误", null);
    });
  }

  /* Supabase Auth：注册 / 登录（T4 使用） */
  function authSignup(email, password) {
    if (!isOnline()) return Promise.resolve(envelope(-1, "未配置 Supabase", null));
    return fetch(cfg.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/signup", {
      method: "POST",
      headers: { "apikey": cfg.SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: password })
    }).then(function (res) { return res.json().then(function (j) {
      if (j.error || j.msg) return envelope(-3, j.msg || j.error || "注册失败", null);
      return envelope(0, "ok", j);
    }); }).catch(function (err) {
      console.error("[zbw511API] signup failed:", err);
      return envelope(-2, "网络错误", null);
    });
  }

  function authLogin(email, password) {
    if (!isOnline()) return Promise.resolve(envelope(-1, "未配置 Supabase", null));
    return fetch(cfg.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { "apikey": cfg.SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: password })
    }).then(function (res) { return res.json().then(function (j) {
      if (!res.ok) return envelope(res.status, j.error_description || j.msg || "登录失败", null);
      return envelope(0, "ok", j);
    }); }).catch(function (err) {
      console.error("[zbw511API] login failed:", err);
      return envelope(-2, "网络错误", null);
    });
  }

  /* 对外接口 */
  window.zbw511API = {
    isOnline: isOnline,
    query: query,
    write: write,
    authSignup: authSignup,
    authLogin: authLogin,
    config: cfg
  };
})();
