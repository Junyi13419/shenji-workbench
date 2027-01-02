/* 神机 · SHENJI 资源工作台 - Service Worker 注册（单入口）
 * 历史版本会先 unregister 旧 SW、注册新版本并在 controllerchange 时 location.reload()，
 * 在页面刚加载完的竞态窗口里 reload 会频繁触发 Chrome ERR_FAILED（白屏需多次刷新）。
 * 现改为标准注册：不注销、不自动 reload；新 sw.js 由浏览器自动更新，配合 skipWaiting + clients.claim 静默接管。
 */
(function () {
  'use strict';

  /* ===== 版本配置：更新 sw.js 的 CACHE_NAME 时同步 +1 ===== */
  var SW_VERSION = '6';
  var SW_URL = './sw.js?v=' + SW_VERSION;

  if (!('serviceWorker' in navigator)) return;

  function register() {
    navigator.serviceWorker.register(SW_URL, { scope: './' }).catch(function () {
      // 静默失败：SW 注册失败不影响页面正常使用
    });
  }

  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
})();
