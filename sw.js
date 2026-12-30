/* Service worker: menyimpan berkas tampilan agar aplikasi terbuka cepat dan tetap terbuka saat sinyal putus.
 * Data dari Apps Script tidak pernah disimpan di sini. Naikkan VERSI setiap mengubah berkas. */
var VERSI = 'tmt-bbpvp-1.2.0', ASET = ['./', 'index.html', 'css/app.css', 'css/jakarta.woff2', 'js/aplikasi.js', 'img/hero.webp', 'img/logo-kemnaker.png', 'img/kop-c.png', 'img/logo-kop-d.png', 'ikon/192.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('tmt-bbpvp-') === 0 && x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* Halaman dan config.js: tampil dari simpanan, lalu diperbarui di belakang untuk pembukaan berikutnya. */
  if (e.request.mode === 'navigate' || /config\.js/.test(u.pathname)) { var kunci = e.request.mode === 'navigate' ? 'index.html' : u.pathname, baru = fetch(new Request(kunci, { cache: 'no-cache' })).then(function (r) { if (!r.ok) return r; var s = r.clone(); return caches.open(VERSI).then(function (c) { return c.put(kunci, s); }).then(function () { return r; }); }); e.waitUntil(baru.catch(function () { })); e.respondWith(caches.open(VERSI).then(function (c) { return c.match(kunci, { ignoreSearch: true }); }).then(function (a) { return a || baru; })); return; }
  /* Berkas lain tidak berubah selama versinya sama. */
  e.respondWith(caches.open(VERSI).then(function (c) { return c.match(e.request, { ignoreSearch: true }).then(function (a) { return a || fetch(e.request).then(function (r) { if (r.ok) c.put(u.pathname, r.clone()); return r; }); }); }));
});
