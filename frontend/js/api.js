/* ============================================================
   云音乐 · 数据接口封装 api.js（Express 版）
   姓名：张博文 | 学号：24001010511
   时间：2026-12-07 | 大模型：GLM-5.3-Flash
   职责：统一封装后端 /api 接口（Express + MySQL），
        响应统一为 { code: 0, msg: "ok", data: ... }（code=0 成功）；
        接口不可用或 file:// 打开时由调用方回退本地 JSON 兜底；
        登录 token 存 sessionStorage，受限接口自动携带请求头。
   纯原生 JavaScript，未使用任何第三方库
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.zbw511_CONFIG || { API_BASE: "", SERVER_PORT: 8511 };
  var TOKEN_KEY = "zbw511_token";

  /* 接口基地址：http(s) 页面同源走 /api；file:// 打开直连本地后端 */
  function zbw511ApiBase() {
    if (cfg.API_BASE) return cfg.API_BASE;
    if (location.protocol === "http:" || location.protocol === "https:") return "/api";
    return "http://127.0.0.1:" + (cfg.SERVER_PORT || 8511) + "/api";
  }

  /* ---------- 登录态 token（sessionStorage，关闭标签页即失效） ---------- */
  function getToken() { return sessionStorage.getItem(TOKEN_KEY) || ""; }
  function setToken(t) { sessionStorage.setItem(TOKEN_KEY, t); }
  function clearToken() { sessionStorage.removeItem(TOKEN_KEY); }

  /* ---------- 通用请求：返回统一 envelope ---------- */
  function request(path, opts) {
    opts = opts || {};
    var headers = { "Content-Type": "application/json" };
    /* 受限接口自动携带 token 请求头 zbw511-token */
    if (opts.auth !== false && getToken()) headers["zbw511-token"] = getToken();
    return fetch(zbw511ApiBase() + path, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.json();
    }).catch(function (err) {
      /* 无 /api 服务时（静态托管、file:// 等）不抛错，交由调用方兜底 */
      console.log("[zbw511API] " + path + " 接口不可用：" + err.message);
      return { code: -2, msg: "接口不可用", data: null };
    });
  }

  /* ---------- 页面取数：优先接口，失败回退本地 JSON ----------
     返回 { code, msg, data, source: 'api' | 'local' }；
     本地兜底复用 common.js 的 ZH.fetchJSON（file:// 走 mock.js）；
     未提供 fallbackUrl 时返回 code=-2，由调用方使用已加载的本地数据 */
  function getData(path, fallbackUrl) {
    return request(path).then(function (res) {
      if (res && res.code === 0 && res.data) {
        console.log("[zbw511API] " + path + " ← 接口返回:", res.data);
        return { code: 0, msg: "ok", data: res.data, source: "api" };
      }
      if (!fallbackUrl) {
        console.log("[zbw511API] " + path + " 接口不可用，使用页面本地兜底数据");
        return { code: -2, msg: "接口不可用", data: null, source: "local" };
      }
      return window.ZH.fetchJSON(fallbackUrl).then(function (local) {
        console.log("[zbw511API] " + fallbackUrl + " ← 本地兜底数据");
        return { code: 0, msg: "ok", data: local, source: "local" };
      }).catch(function (err) {
        console.error("[zbw511API] 本地兜底数据加载失败 " + fallbackUrl + ":", err.message);
        return { code: -3, msg: "兜底数据不可用", data: null, source: "local" };
      });
    });
  }

  /* ---------- 注册（T4 登录注册页使用） ---------- */
  function register(username, password, email, nickname) {
    return request("/user/register", {
      method: "POST",
      auth: false,
      body: { username: username, password: password, email: email, nickname: nickname }
    });
  }

  /* ---------- 登录：成功后保存 token（刷新保持登录态） ---------- */
  function login(username, password) {
    return request("/user/login", {
      method: "POST",
      auth: false,
      body: { username: username, password: password }
    }).then(function (res) {
      if (res.code === 0 && res.data && res.data.token) setToken(res.data.token);
      return res;
    });
  }

  /* ---------- 当前登录用户（token 失效返回 code 401） ---------- */
  function getProfile() {
    return request("/user/profile");
  }

  /* ---------- 对外接口 ---------- */
  window.zbw511API = {
    apiBase: zbw511ApiBase,
    request: request,
    getData: getData,
    register: register,
    login: login,
    getProfile: getProfile,
    getToken: getToken,
    setToken: setToken,
    clearToken: clearToken
  };
})();
