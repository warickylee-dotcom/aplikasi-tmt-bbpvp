/* Service worker: menyimpan berkas tampilan agar aplikasi terbuka cepat dan tetap terbuka saat sinyal putus.
 * Data dari Apps Script tidak pernah disimpan di sini. Naikkan VERSI setiap mengubah berkas. */
var VERSI = 'tmt-bbpvp-1.0.0', ASET = ['./', 'index.html', 'css/app.css', 'css/jakarta.woff2', 'js/ikon.js', 'js/wilayah.js', 'js/inti.js', 'js/form.js', 'js/cetak.js', 'js/baca.js', 'js/app.js', 'js/hal-program.js', 'js/hal-peserta.js', 'js/hal-admin.js', 'js/portal.js', 'img/hero.webp', 'img/logo-kemnaker.png', 'img/kop-c.png', 'img/logo-kop-d.png', 'ikon/192.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('tmt-bbpvp-') === 0 && x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' || /config\.js/.test(u.pathname)) { e.respondWith(fetch(e.request).then(function (r) { var s = r.clone(); caches.open(VERSI).then(function (c) { c.put(e.request.mode === 'navigate' ? 'index.html' : u.pathname, s); }); return r; }).catch(function () { return caches.match(e.request.mode === 'navigate' ? 'index.html' : u.pathname, { ignoreSearch: true }); })); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (a) { var j = fetch(e.request).then(function (r) { if (r.ok) { var s = r.clone(); caches.open(VERSI).then(function (c) { c.put(u.pathname, s); }); } return r; }); if (a) { j.catch(function () { }); return a; } return j; }));
});
