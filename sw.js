/* 神机 · SHENJI 资源工作台 - Service Worker（离线缓存 + 导航超时回退）
 * 重要：导航请求（mode:'navigate'）不能拿原 Request 加 init 重新 fetch（会抛 TypeError 或重定向响应非法，
 * 导致 respondWith reject → Chrome 直接 ERR_FAILED）。导航统一用同源 URL 重新发起普通 GET。
 */
const CACHE_NAME = 'shenji-workbench-v6';
const CORE = ['./app.css', './app.js', './manifest.json', './sw.js',
  './assets/hero-banner.webp', './assets/brand-logo.png'];
const NAV_TIMEOUT = 5000;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // 页面只预取一次（./ 直接走导航 302 到 /home 返回 HTML，避免再请求会 308 的 ./index.html 造成二次下载）
    try {
      const page = await fetch('./', { cache: 'no-store' });
      if (page && page.ok) await cache.put('./index.html', page.clone());
    } catch (e) { /* 预取失败不阻塞安装，首次导航成功后会回写 */ }
    await Promise.all(CORE.map((u) => cache.add(u).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* 关键修复（2027-01-02）：导航请求的 redirect mode 是 manual，SW 返回 “跟随过 302 的响应”
 * （response.redirected === true，例如 / → /home）时 Chrome 直接判定网络错误 ERR_FAILED。
 * 处理：对重定向过的响应重新包一层干净的 Response（去掉 content-encoding/length 等已失效的传输头），
 * 缓存里也只存这种干净响应，离线回退时才不会再次踩雷。
 */
function cleanForNavigation(res) {
  if (!res || !res.redirected) return res;
  const headers = new Headers(res.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  headers.delete('transfer-encoding');
  headers.delete('etag');
  headers.delete('last-modified');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || (url.protocol !== 'http:' && url.protocol !== 'https:')) return;

  // 页面导航：网络优先，5 秒未返回立即回退缓存（后台继续拉最新并回写），避免 ERR_FAILED 白屏
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      let cache = null, cached = null;
      try {
        cache = await caches.open(CACHE_NAME);
        cached = (await cache.match('./index.html')) || (await cache.match('./'));
      } catch (e) { /* 缓存不可用时仅走网络 */ }
      try {
        // 普通 GET（非 navigate 模式）+ 跟随 302（/ → /home），再清洗重定向响应
        const netP = fetch(req.url, { cache: 'no-store', credentials: 'same-origin' });
        let res = null;
        try {
          res = await Promise.race([
            netP,
            new Promise((resolve) => setTimeout(() => resolve(null), NAV_TIMEOUT))
          ]);
        } catch (e) {
          res = null;
        }
        if (res && res.ok) {
          const out = cleanForNavigation(res);
          if (cache) cache.put('./index.html', out.clone()).catch(() => {});
          return out;
        }
        if (res) {
          // 非 2xx（门控拦截 / 临时错误页）：优先用已缓存页面
          return cached || res;
        }
        // 超时或网络异常：回退缓存，同时后台请求继续回写最新页面
        netP.then((r) => {
          if (r && r.ok && cache) cache.put('./index.html', cleanForNavigation(r).clone()).catch(() => {});
        }).catch(() => {});
        if (cached) return cached;
        const late = await netP.catch(() => null);
        if (late && late.ok) {
          const out = cleanForNavigation(late);
          if (cache) cache.put('./index.html', out.clone()).catch(() => {});
          return out;
        }
        return Response.error();
      } catch (e) {
        return cached || Response.error();
      }
    })());
    return;
  }

  // 静态资源：缓存优先，后台静默更新
  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(req);
      const netP = fetch(req).then((res) => {
        if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      }).catch(() => null);
      if (cached) return cached;
      const res = await netP;
      return res || Response.error();
    } catch (e) {
      return Response.error();
    }
  })());
});
