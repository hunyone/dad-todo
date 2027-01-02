/* 오늘 할 일 — 홈 화면 앱용 최소 서비스워커.
   화면 파일은 늘 새로 받아 오고(인터넷이 끊기면 저장해 둔 것을 보여 줘요),
   할 일 기록(구글 시트)은 저장해 두지 않아요. */
const CACHE = 'dad-todo-v4';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // 시트 주소는 건드리지 않아요
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache' }).then(r => {   // 새로 올린 화면을 바로 받도록 늘 서버에 물어봐요
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
