/* 神机 · SHENJI 资源工作台 - Service Worker（离线缓存） */
const CACHE_NAME = 'shenji-workbench-v2';
const PRECACHE = ['./', './index.html', './manifest.json', './sw.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE).catch(() => {
        // 预缓存失败（如分享码门控拦截）时不阻塞安装，后续访问再补缓存
      }))
      .then(() => self.skipWaiting())
  );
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

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || (url.protocol !== 'http:' && url.protocol !== 'https:')) return;

  // 页面导航：网络优先且强制绕过 HTTP 缓存（no-store），确保每次拿到线上最新；
  // 成功时回写缓存；网络异常或门控拦截（非 2xx）时回退缓存，保证离线/过期会话可打开
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
            return res;
          }
          return caches.match('./index.html').then((r) => r || caches.match('./') || res);
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // 静态资源：缓存优先，后台静默更新
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request).then((res) => {
        if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
