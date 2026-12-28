// Shows notifications and keeps a copy of the screen so it opens without internet.
var SHELL = 'shell-8', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (all) {
    return Promise.all(all.filter(function (k) { return k.indexOf('shell-') === 0 && k !== SHELL; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache' }) : e.request).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(SHELL).then(function (c) { c.put(e.request.mode === 'navigate' ? './' : e.request, copy); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request.mode === 'navigate' ? './' : e.request).then(function (r) { return r || Response.error(); });
  }));
});
self.addEventListener('push', function (e) {
  var n = { title: 'Hostel Tracker', body: 'Open the Tracker to See What Is Next.' };
  try { n = e.data.json().notification || n; } catch (err) { }
  e.waitUntil(self.registration.showNotification(n.title, { body: n.body, icon: 'icon-512.png' }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (w) {
    return w.length ? w[0].focus() : self.clients.openWindow(self.registration.scope);
  }));
});
