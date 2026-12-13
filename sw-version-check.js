/* 神机 · SHENJI 资源工作台 - Service Worker 版本自动检查与更新
 * 页面加载完成后自动检查当前 SW 版本：
 *   1. 注销版本不匹配的旧 SW，防止旧缓存卡住页面
 *   2. 注册（或复用）期望版本的 SW
 *   3. 新 SW 接管（controllerchange）后自动刷新页面，确保用户看到最新内容
 * 以后更新 SW 版本时，只需修改下方 SW_VERSION 即可，无需改动其它逻辑。
 */
(function () {
  'use strict';

  /* ===== 版本配置：更新 SW 时改这里 ===== */
  var SW_VERSION = 'v2';                 // 期望的 SW 版本号
  var SW_URL = './sw.js?v=' + SW_VERSION; // SW 脚本地址（带版本号，强制浏览器重新获取）
  var REFRESH_FLAG = 'shenji_sw_refreshed_' + SW_VERSION; // 防重复刷新标记

  /* ===== 工具函数 ===== */

  // Service Worker 是否可用
  function isSWAvailable() {
    return 'serviceWorker' in navigator;
  }

  // 判断注册的 scriptURL 是否匹配期望版本
  function isVersionMatch(scriptUrl) {
    if (!scriptUrl) return false;
    return scriptUrl.indexOf('v=' + SW_VERSION) !== -1;
  }

  // 新 SW 接管后自动刷新（同一会话只刷新一次，避免循环）
  function handleControllerChange() {
    try {
      if (sessionStorage.getItem(REFRESH_FLAG)) return;
      sessionStorage.setItem(REFRESH_FLAG, '1');
    } catch (e) {
      // sessionStorage 不可用（隐私模式等）时忽略标记，仍允许刷新
    }
    location.reload();
  }

  /* ===== 核心检查与更新流程 ===== */
  function checkAndUpdate() {
    if (!isSWAvailable()) return;

    // 1. 注销所有版本不匹配的旧 SW，防止旧缓存卡住页面
    navigator.serviceWorker.getRegistrations()
      .then(function (regs) {
        regs.forEach(function (reg) {
          if (!isVersionMatch(reg.scriptURL)) {
            reg.unregister();
          }
        });
      })
      // 2. 注册（或复用）期望版本的 SW
      .then(function () {
        return navigator.serviceWorker.register(SW_URL, { scope: './' });
      })
      .then(function () {
        // 3. 监听新 SW 接管，自动刷新页面
        navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
        // 若当前页面尚无控制器（首次访问），新 SW 激活后会自动接管，无需手动刷新
      })
      .catch(function (err) {
        // 静默失败：SW 检查失败不影响页面正常使用
        if (window.console && console.warn) {
          console.warn('[SW] 版本检查失败:', err);
        }
      });
  }

  /* ===== 页面加载完成后触发检查 ===== */
  if (document.readyState === 'complete') {
    checkAndUpdate();
  } else {
    window.addEventListener('load', checkAndUpdate);
  }
})();
