/* =====================================================================
 *  inti.js — penyimpanan data di browser, komunikasi ke server, dan alat tampilan.
 *  Semua layar digambar dari data di memori, jadi pindah menu tidak menunggu server.
 *  Simpan langsung tampil di layar, lalu dikirim; bila server menolak, layar dikembalikan.
 * ===================================================================== */
(function (w) {
  'use strict';
  var esc = w.esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  w.$ = function (q, e) { return (e || document).querySelector(q); }; w.$$ = function (q, e) { return Array.prototype.slice.call((e || document).querySelectorAll(q)); };
  var tunda = w.tunda = function (fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; };
  w.idBaru = function (p) { var a = 'abcdefghijkmnpqrstuvwxyz23456789', s = p + '-', b = crypto.getRandomValues(new Uint8Array(12)); b.forEach(function (x) { s += a[x % 32]; }); return s; };
  w.hariIni = function () { var d = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 10); };
  var simp = { g: function (k, l) { try { return (l ? localStorage : sessionStorage).getItem('tmt_' + k); } catch (e) { return null; } }, s: function (k, v, l) { try { var o = l ? localStorage : sessionStorage; v === null ? o.removeItem('tmt_' + k) : o.setItem('tmt_' + k, v); } catch (e) { /* penyimpanan penuh atau diblokir */ } } }; w.SIMP = simp;

  /* ---------- Komunikasi ---------- */
  if (w.KONFIG) KONFIG.VERSI = '1.1.0';
  var demo = !(w.KONFIG && KONFIG.GAS_URL) || /[?&]demo=1/.test(location.search), siapDemo = null;
  function Galat(k, p) { this.kode = k; this.message = p; } Galat.prototype = Object.create(Error.prototype); w.Galat = Galat;
  var API = w.API = {
    demo: demo, token: '', kerja: 0,
    muatDemo: function () { if (!siapDemo) siapDemo = (w.DemoServer ? Promise.resolve() : ['demo/gas-sim.js', 'demo/backend.js', 'demo/demo.js'].reduce(function (p, u) { return p.then(function () { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u + '?v=' + KONFIG.VERSI; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }); }, Promise.resolve())).then(function () { return DemoServer.siap(); }); return siapDemo; },
    kirim: function (aksi, data, o) {
      o = o || {}; var req = { aksi: aksi, token: API.token, data: data || {} }, ulang = /^(bootstrap|simpan|ambilFoto|portalAmbil|portalAmbilFoto|cariAlumni|daftar|ubahFoto|status)/.test(aksi); if (!o.diam) bilah(1);
      var jalan = function (n) {
        var p = demo ? API.muatDemo().then(function () { return DemoServer.kirim(req); }) : (function () { var c = new AbortController(), t = setTimeout(function () { c.abort(); }, o.batas || 60000); return fetch(KONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal }).then(function (r) { return r.text(); }).then(function (x) { clearTimeout(t); try { return JSON.parse(x); } catch (e) { throw new Error('bukan JSON'); } }, function (e) { clearTimeout(t); throw e; }); })();
        return p.then(function (r) { if (!r.sukses && r.kode === 'SIBUK' && n < 4) return jeda(600 * (n + 1)).then(function () { return jalan(n + 1); }); return r; }, function (e) { if (demo) throw e; if (ulang && n < 3) return jeda(800 * (n + 1)).then(function () { return jalan(n + 1); }); throw new Galat('JARINGAN', 'Tidak bisa terhubung ke server. Periksa internet, lalu coba lagi.'); });
      };
      return jalan(0).then(function (r) { if (!o.diam) bilah(-1); if (r.token) API.setToken(r.token); if (r.nq) nudge(); if (!r.sukses) { if (r.kode === 'AUTH' && aksi !== 'masuk' && S.saya) APP.keluar(r.pesan); throw new Galat(r.kode, r.pesan); } if (r.delta) S.terapkan(r.delta, r.rev); return r.data; }, function (e) { if (!o.diam) bilah(-1); throw e; });
    },
    setToken: function (t, ingat) { API.token = t; if (ingat !== undefined) API.ingat = ingat; simp.s('token', t || null); simp.s('token', API.ingat && t ? t : null, 1); },
    /* Membangunkan server selagi pengguna mengetik kata sandi. */
    hangat: function () { if (!demo) try { fetch(KONFIG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(function () { }); } catch (e) { /* abaikan */ } },
    pulih: function () { var l = simp.g('token', 1); API.ingat = !!l; API.token = simp.g('token') || l || ''; return !!API.token; }
  };
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function bilah(n) { API.kerja = Math.max(0, API.kerja + n); document.documentElement.classList.toggle('sibuk', API.kerja > 0); }
  var nudge = tunda(function () { API.kirim('prosesNotif', {}, { diam: 1 }).catch(function () { }); }, 1500);

  /* ---------- Penyimpanan data di memori ---------- */
  var TABEL_BARU = ['proposal'];
  var ix = {}, px = {}, antre = [], jalanAntre = false, tundaOps = {}, tundaT = null;
  var S = w.S = {
    t: {}, rev: '', saya: null, ver: 0,
    /* Baris satu program tanpa memindai seluruh tabel; ver berubah setiap data berubah sehingga hitungan bisa disimpan. */
    per: function (t, pid) { if (!px[t]) { px[t] = {}; (S.t[t] || []).forEach(function (o) { (px[t][o.id_program] = px[t][o.id_program] || []).push(o); }); } return (px[t][pid] || []).slice(); },
    sentuh: function (t) { S.ver++; if (t) { ix[t] = null; px[t] = null; } else { ix = {}; px = {}; } },
    ambil: function (t, id) { if (!id || !S.t[t]) return null; if (!ix[t]) { ix[t] = {}; S.t[t].forEach(function (o) { ix[t][o.id] = o; }); } return ix[t][id] || null; },
    cari: function (t, fn) { return (S.t[t] || []).filter(fn); },
    atur: function (k) { var o = S.ambil('atur', k); return o ? o.nilai : ''; }, form: function (k) { return S.ambil('form', k) || {}; },
    pasang: function (b) { S.t = b.t; S.rev = b.rev; S.saya = b.saya; TABEL_BARU.forEach(function (t) { if (!S.t[t]) S.t[t] = []; }); S.sentuh(); S.simpanSesi(); },
    terapkan: function (d, rev) { Object.keys(d).forEach(function (t) { if (!S.t[t]) return; taruh(t, d[t].u, d[t].h); }); if (rev) S.rev = rev;
      /* perubahan yang masih antre tidak boleh tertimpa jawaban server yang lebih lama */
      antre.forEach(function (q) { q.ops.forEach(function (o) { (o.u || []).forEach(function (b) { taruh(o.t, [Object.assign({}, S.ambil(o.t, b.id) || {}, b)]); }); }); }); Object.keys(tundaOps).forEach(function (k) { var q = tundaOps[k]; taruh(q.t, [Object.assign({}, S.ambil(q.t, q.b.id) || {}, q.b)]); }); S.simpanSesi(); },
    izin: function (m, op) { if (!S.saya) return false; if (S.saya.peran === 'superadmin') return true; var p = S.ambil('peran', S.saya.peran); if (m === 'proposal' && p && (p.izin || {}).proposal === undefined) m = 'sk'; return !!p && String((p.izin || {})[m] || '').indexOf(op || 'l') > -1; },
    /* Tampil dulu, kirim belakangan. Gagal = baris yang diubah dikembalikan. */
    simpan: function (ops, o) {
      o = o || {}; S.curah(); var balik = lokal(ops);
      return kirimOps(ops, balik, o);
    },
    /* Untuk isian beruntun (nilai, jadwal, tabel): digabung lalu dikirim sekali. */
    simpanTunda: function (t, b) { var k = t + '|' + b.id, ada = tundaOps[k]; if (!ada) ada = tundaOps[k] = { t: t, b: { id: b.id }, l: S.ambil(t, b.id) ? Object.assign({}, S.ambil(t, b.id)) : null }; Object.assign(ada.b, b); taruh(t, [Object.assign({}, S.ambil(t, b.id) || {}, b)], []); status('tunggu'); clearTimeout(tundaT); tundaT = setTimeout(S.curah, 900); },
    curah: function () { clearTimeout(tundaT); var k = Object.keys(tundaOps); if (!k.length) return Promise.resolve(); var g = {}, balik = []; k.forEach(function (x) { var q = tundaOps[x]; (g[q.t] = g[q.t] || { t: q.t, u: [] }).u.push(q.b); balik.push([q.t, q.b.id, q.l]); }); tundaOps = {}; return kirimOps(Object.keys(g).map(function (x) { return g[x]; }), balik, {}).catch(function () { }); },
    sibuk: function () { return antre.length || jalanAntre || Object.keys(tundaOps).length; },
    segarkan: function (diam) { if (S.sibuk()) return Promise.resolve(); return API.kirim('bootstrap', { rev: S.rev }, { diam: diam }).then(function (b) { if (b.sama || S.sibuk()) return false; S.pasang(b); if (w.APP) APP.dataBaru(); return true; }); },
    simpanSesi: tunda(function () { if (S.saya) simp.s('data', JSON.stringify({ t: S.t, rev: S.rev, saya: S.saya })); }, 800),
    pulihSesi: function () { try { var b = JSON.parse(simp.g('data')); if (b && b.saya) { S.pasang(b); return true; } } catch (e) { /* mulai dari server */ } return false; },
    kosongkan: function () { S.t = {}; S.sentuh(); S.saya = null; S.rev = ''; antre = []; tundaOps = {}; simp.s('data', null); }
  };
  function taruh(t, u, h) { var a = S.t[t]; if (!a) return; S.ver++; px[t] = null; if (!ix[t]) S.ambil(t, '-'); (u || []).forEach(function (o) { var i = -1, l = S.ambil(t, o.id); if (l) i = a.indexOf(l); if (i > -1) a[i] = o; else a.push(o); ix[t] = ix[t] || {}; ix[t][o.id] = o; }); if (h && h.length) { S.t[t] = a.filter(function (o) { return h.indexOf(o.id) < 0; }); ix[t] = null; } }
  function lokal(ops) { var b = []; ops.forEach(function (o) { if (o.t === 'program') (o.h || []).forEach(function (p) { ['peserta', 'unit', 'jadwal', 'nilai', 'bahan', 'foto', 'uang', 'sk', 'arsip'].forEach(function (t) { S.cari(t, function (x) { return x.id_program === p; }).forEach(function (x) { b.push([t, x.id, x]); }); S.t[t] = S.cari(t, function (x) { return x.id_program !== p; }); S.sentuh(t); }); }); (o.u || []).forEach(function (r) { var l = S.ambil(o.t, r.id); b.push([o.t, r.id, l]); taruh(o.t, [Object.assign({}, l || {}, r)], []); }); (o.h || []).forEach(function (i) { var l = S.ambil(o.t, i); if (l) { b.push([o.t, i, l]); if (o.t === 'peserta') taruh('peserta', [Object.assign({}, l, { status: 'Dihapus' })]); else taruh(o.t, [], [i]); } }); }); return b; }
  function kirimOps(ops, balik, o) { return new Promise(function (ok, no) { antre.push({ ops: ops, balik: balik, o: o, ok: ok, no: no }); status('simpan'); putar(); }); }
  function putar() {
    if (jalanAntre || !antre.length) return; jalanAntre = true; var q = antre.shift();
    API.kirim('simpan', { ops: q.ops }, { diam: 1 }).then(function (r) { jalanAntre = false; if (!antre.length) status('ok'); q.ok(r); putar(); }, function (e) {
      jalanAntre = false; q.balik.slice().reverse().forEach(function (b) { if (b[2]) taruh(b[0], [b[2]]); else taruh(b[0], [], [b[1]]); }); status('gagal'); if (!q.o.sendiri) toast(e.message, 'galat'); if (w.APP) APP.dataBaru(); q.no(e); putar();
    });
  }
  function status(s) { var e = $('#stSimpan'); if (!e) return; e.dataset.s = s; e.innerHTML = { tunggu: ic('loader', 15) + '<span>Menyimpan</span>', simpan: ic('loader', 15) + '<span>Menyimpan</span>', ok: ic('cloud-check', 15) + '<span>Tersimpan</span>', gagal: ic('triangle-alert', 15) + '<span>Gagal simpan</span>' }[s]; }
  w.addEventListener('beforeunload', function (e) { if (S.sibuk()) { S.curah(); e.preventDefault(); e.returnValue = ''; } });

  /* ---------- Foto: diambil per 6, disimpan di memori ---------- */
  var ft = {}, ftJalan = {}, gdb = null;
  /* Foto yang pernah dibuka disimpan di browser ini supaya terbuka seketika; dihapus saat keluar. */
  function gudang() { if (gdb) return gdb; gdb = new Promise(function (ok) { try { var r = indexedDB.open('tmt_foto', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); return gdb; }
  function dariGudang(ids) { return gudang().then(function (d) { if (!d || demo) return; return new Promise(function (ok) { var n = ids.length, st; try { st = d.transaction('f').objectStore('f'); } catch (e) { return ok(); } if (!n) return ok(); ids.forEach(function (i) { var q = st.get(i); q.onsuccess = q.onerror = function () { if (q.result) ft[i] = q.result; if (!--n) ok(); }; }); }); }); }
  function keGudang(id, d) { if (demo || !d) return; gudang().then(function (g) { try { if (g) g.transaction('f', 'readwrite').objectStore('f').put(d, id); } catch (e) { /* penuh */ } }); }
  var FOTO = w.FOTO = {
    url: function (id) { return ft[id] || ''; }, taruh: function (id, d) { ft[id] = d; keGudang(id, d); }, buang: function (id) { delete ft[id]; }, kosongkan: function () { ft = {}; if (!demo) gudang().then(function (g) { try { if (g) g.transaction('f', 'readwrite').objectStore('f').clear(); } catch (e) { /* abaikan */ } }); }, aksi: 'ambilFoto', dasar: {},
    siapkan: function (ids) { var perlu = ids.filter(function (i, n) { return i && !ft[i] && !ftJalan[i] && ids.indexOf(i) === n; }); if (!perlu.length) return FOTO.unduhS(ids); return dariGudang(perlu).then(function () { return FOTO.unduhS(ids); }); },
    unduhS: function (ids) { var k = ids.filter(function (i, n) { return i && !ft[i] && !ftJalan[i] && ids.indexOf(i) === n; }), p = []; for (var i = 0; i < k.length; i += 4) (function (g) { var x = API.kirim(FOTO.aksi, Object.assign({ ids: g }, FOTO.dasar), { diam: 1 }).then(function (r) { r.forEach(function (f) { ft[f.id] = f.data; keGudang(f.id, f.data); }); }).catch(function () { }).then(function () { g.forEach(function (j) { delete ftJalan[j]; }); }); g.forEach(function (j) { ftJalan[j] = x; }); })(k.slice(i, i + 4)); ids.forEach(function (i) { if (ftJalan[i] && p.indexOf(ftJalan[i]) < 0) p.push(ftJalan[i]); }); return Promise.all(p); },
    pasang: function (el) { var g = $$('img[data-foto]', el); g.forEach(function (i) { if (ft[i.dataset.foto]) { i.src = ft[i.dataset.foto]; i.removeAttribute('data-foto'); } }); var k = $$('img[data-foto]', el).map(function (i) { return i.dataset.foto; }); if (k.length) FOTO.siapkan(k).then(function () { $$('img[data-foto]', el).forEach(function (i) { if (ft[i.dataset.foto]) { i.src = ft[i.dataset.foto]; i.removeAttribute('data-foto'); } }); }); },
    /* Kompres di browser: sisi terpanjang 1600 px, dengan stempel waktu dan lokasi bila diminta. */
    kompres: function (file, stempel) { return new Promise(function (ok, no) { var u = URL.createObjectURL(file), i = new Image(); i.onload = function () { var s = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); var x = c.getContext('2d'); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); if (stempel) { var f = Math.round(c.width / 38); x.font = '600 ' + f + 'px Arial'; x.textAlign = 'right'; x.shadowColor = '#000'; x.shadowBlur = f / 4; x.fillStyle = '#fff'; stempel.split('\n').reverse().forEach(function (t, n) { x.fillText(t, c.width - f, c.height - f - n * f * 1.3); }); } var q = .8, d = c.toDataURL('image/jpeg', q); while (d.length > 560000 && q > .45) d = c.toDataURL('image/jpeg', q -= .1); ok({ b64: d, w: c.width, h: c.height }); }; i.onerror = function () { URL.revokeObjectURL(u); no(new Error(file.name + ' bukan foto yang bisa dibaca.')); }; i.src = u; }); }
  };

  /* ---------- Alat tampilan ---------- */
  w.toast = function (p, j) { var k = $('#toast') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast' })); k.setAttribute('aria-live', 'polite'); var e = document.createElement('div'); e.className = 'tst ' + (j || 'ok'); e.innerHTML = ic({ galat: 'triangle-alert', info: 'info', awas: 'triangle-alert' }[j] || 'circle-check', 20) + '<span>' + esc(p) + '</span>'; k.appendChild(e); setTimeout(function () { e.classList.add('pergi'); setTimeout(function () { e.remove(); }, 200); }, j === 'galat' ? 7000 : 3500); };
  w.pil = function (t, j) { return '<span class="pil ' + (j || 'net') + '">' + esc(t) + '</span>'; };
  w.tbl = function (kepala, baris, o) { o = o || {}; return '<div class="tbw ' + (o.k || '') + '"><table class="tb">' + (kepala ? '<thead><tr>' + kepala.map(function (h) { return typeof h === 'string' ? '<th>' + h + '</th>' : '<th class="' + (h.k || '') + '"' + (h.w ? ' style="width:' + h.w + '"' : '') + '>' + h.t + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + (baris.length ? baris.join('') : '<tr><td colspan="99">' + kosong(o.kosong || 'Belum ada data', o.aksi, o.ik) + '</td></tr>') + '</tbody></table></div>'; };
  w.kosong = function (t, aksi, ik) { return '<div class="ksg"><div class="ksi">' + ic(ik || 'folder', 30) + '</div><p>' + esc(t) + '</p>' + (aksi || '') + '</div>'; };
  w.tmb = function (label, aksi, o) { o = o || {}; return '<button type="' + (o.kirim ? 'submit' : 'button') + '" class="tm ' + (o.j || '') + '"' + (aksi ? ' data-a="' + aksi + '"' : '') + (o.id ? ' data-id="' + esc(o.id) + '"' : '') + (o.x ? ' ' + o.x : '') + (o.mati ? ' disabled' : '') + (label ? '' : ' aria-label="' + esc(o.l || '') + '" title="' + esc(o.l || '') + '"') + '>' + (o.ik ? ic(o.ik, o.u || 18) : '') + (label ? '<span>' + esc(label) + '</span>' : '') + '</button>'; };
  /* Isian formulir: {k:kunci, l:label, t:tipe, op:pilihan, b:bantuan, w:lebar kolom 1-2} */
  w.isian = function (f, v) {
    var n = esc(f.k), x = v === undefined || v === null ? '' : v, at = 'name="' + n + '" id="f-' + n + '"' + (f.wajib ? ' required' : '') + (f.mati ? ' disabled' : '') + (f.x ? ' ' + f.x : ''), i;
    if (f.t === 'pilih') i = '<select ' + at + '>' + (f.kosong === undefined ? '' : '<option value="">' + esc(f.kosong) + '</option>') + (f.op || []).map(function (o) { var a = Array.isArray(o) ? o : [o, o]; return '<option value="' + esc(a[0]) + '"' + (String(a[0]) === String(x) ? ' selected' : '') + '>' + esc(a[1]) + '</option>'; }).join('') + '</select>';
    else if (f.t === 'area') i = '<textarea rows="' + (f.r || 3) + '" ' + at + '>' + esc(x) + '</textarea>';
    else if (f.t === 'saklar') return '<label class="skl w' + (f.w || 1) + '"><input type="checkbox" ' + at + (x ? ' checked' : '') + '><i></i><span><b>' + esc(f.l) + '</b>' + (f.b ? '<small>' + esc(f.b) + '</small>' : '') + '</span></label>';
    else if (f.t === 'segmen') return '<fieldset class="fl w' + (f.w || 1) + '"><legend>' + esc(f.l) + '</legend><div class="sgm">' + f.op.map(function (o) { var a = Array.isArray(o) ? o : [o, o]; return '<label><input type="radio" name="' + n + '" value="' + esc(a[0]) + '"' + (String(a[0]) === String(x) ? ' checked' : '') + (f.mati ? ' disabled' : '') + (f.x ? ' ' + f.x : '') + '><span>' + esc(a[1]) + '</span></label>'; }).join('') + '</div>' + (f.b ? '<small>' + esc(f.b) + '</small>' : '') + '</fieldset>';
    else if (f.t === 'gambar') i = '<div class="igb"><img src="' + esc(x) + '" alt=""' + (x ? '' : ' hidden') + '><input type="hidden" ' + at + ' value="' + esc(x) + '"><button type="button" class="tm kcl" data-a="pilihGbr">' + ic('upload', 16) + '<span>Pilih gambar</span></button><button type="button" class="tm kcl" data-a="buangGbr"' + (x ? '' : ' hidden') + '>' + ic('trash-2', 16) + '<span>Hapus</span></button></div>';
    else i = '<input type="' + ({ angka: 'number', tgl: 'date', waktu: 'datetime-local', sandi: 'password', email: 'email', hp: 'tel' }[f.t] || 'text') + '" ' + at + ' value="' + esc(x) + '"' + (f.t === 'angka' ? ' min="0" step="any" inputmode="decimal"' : '') + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.m ? ' maxlength="' + f.m + '"' : '') + '>';
    return '<div class="fl w' + (f.w || 1) + '"><label for="f-' + n + '">' + esc(f.l) + (f.wajib ? ' <em>*</em>' : '') + '</label>' + i + (f.b ? '<small>' + esc(f.b) + '</small>' : '') + '<small class="er" data-er="' + n + '"></small></div>';
  };
  w.formulir = function (fs, v) { return '<div class="fg">' + fs.map(function (f) { return f.h ? '<h4 class="w2">' + esc(f.h) + '</h4>' : isian(f, (v || {})[f.k]); }).join('') + '</div>'; };
  w.baca = function (el) { var o = {}; $$('[name]', el).forEach(function (i) { if (i.disabled && !i.dataset.ikut) return; if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; } else if (i.type === 'checkbox') { if (i.dataset.grup) { o[i.name] = o[i.name] || []; if (i.checked) o[i.name].push(i.value); } else o[i.name] = i.checked; } else o[i.name] = i.type === 'number' ? (i.value === '' ? 0 : +i.value) : i.value.trim(); }); return o; };
  /* Jendela: j = 'laci' untuk panel kanan. Mengembalikan {el, tutup}. */
  w.jendela = function (o) {
    if (w.__TANGKAP) { w.__TANGKAP.hasil = o; return { el: document.createElement('div'), tutup: function () { } }; }
    var d = document.createElement('dialog'); d.className = 'jd ' + (o.j || '') + ' ' + (o.lebar || ''); d.innerHTML = '<form method="dialog" novalidate><header><h3>' + esc(o.judul) + '</h3><button type="button" class="tm iko" data-tutup aria-label="Tutup">' + ic('x') + '</button></header><div class="ji">' + (o.isi || '') + '</div>' + (o.kaki === undefined && !o.ok ? '' : '<footer>' + (o.kaki || '<button type="button" class="tm" data-tutup>' + (o.batal || 'Batal') + '</button><button type="submit" class="tm ' + (o.bahaya ? 'bhy' : 'utm') + '">' + esc(o.ok) + '</button>') + '</footer>') + '</form>';
    document.body.appendChild(d); var r = { el: d, tutup: function () { d.classList.add('pergi'); setTimeout(function () { d.close(); d.remove(); }, 140); if (o.saatTutup) o.saatTutup(); } };
    d.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]') || (e.target === d && !o.kukuh)) { if (!o.kukuh || e.target.closest('[data-tutup]')) r.tutup(); } }); d.addEventListener('cancel', function (e) { e.preventDefault(); if (!o.kukuh) r.tutup(); });
    $('form', d).addEventListener('submit', function (e) { e.preventDefault(); if (!o.simpan) return r.tutup(); var bt = $('footer [type=submit]', d); $$('.er', d).forEach(function (x) { x.textContent = ''; }); var kr = $$('[required]', d).filter(function (i) { return !i.value.trim(); }); kr.forEach(function (i) { var x = $('[data-er="' + i.name + '"]', d); if (x) x.textContent = 'Wajib diisi'; }); if (kr.length) { kr[0].focus(); return; } var h; try { h = o.simpan(baca(d), r); } catch (g) { toast(g.message, 'galat'); return; } if (h && h.then) { if (bt) bt.disabled = true; h.then(function (x) { if (bt) bt.disabled = false; if (x !== false) r.tutup(); }, function (g) { if (bt) bt.disabled = false; if (g && g.message) toast(g.message, 'galat'); }); } else if (h !== false) r.tutup(); });
    d.showModal(); if (o.siap) o.siap(d, r); return r;
  };
  w.tanya = function (o) { return new Promise(function (ok) { var ya = false; jendela({ judul: o.judul, isi: '<p>' + esc(o.isi) + '</p>', ok: o.ok || 'Ya', bahaya: o.bahaya, lebar: 'kecil', simpan: function () { ya = true; }, saatTutup: function () { setTimeout(function () { ok(ya); }, 0); } }); }); };
  w.unduh = function (blob, nama) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 20000); };
  w.salin = function (t, p) { var gagal = function () { jendela({ judul: 'Salin teks', isi: '<p>Tekan Ctrl+C untuk menyalin.</p><textarea rows="4" readonly>' + esc(t) + '</textarea>', siap: function (d) { $('textarea', d).select(); } }); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast(p || 'Disalin'); }, gagal); else gagal(); };
  w.keB64 = function (b) { return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result.split(',')[1]); }; f.readAsDataURL(b); }); };
  w.pilihBerkas = function (terima, banyak) { return new Promise(function (ok) { var i = document.createElement('input'); i.type = 'file'; i.accept = terima; i.multiple = !!banyak; i.onchange = function () { ok(Array.prototype.slice.call(i.files)); }; i.click(); }); };
  /* Judul Title Case, nomor HP, dan periksa peserta: aturan sama dengan server. */
  w.judulKata = function (s) { var k = { dan: 1, di: 1, ke: 1, dari: 1, yang: 1, untuk: 1 }; return String(s || '').trim().replace(/\s+/g, ' ').split(' ').map(function (x, i) { var l = x.toLowerCase(); return i && k[l] ? l : l.replace(/(^|[-'(\/.])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }).join(' '); };
  w.rapiHP = function (s) { s = String(s || '').replace(/[^\d+]/g, ''); return /^\+?62/.test(s) ? '0' + s.replace(/^\+?62/, '') : /^8/.test(s) ? '0' + s : s; };
  w.cekPeserta = function (g, ketat) { var e = {}, em = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, wj = function (k) { if (!g[k]) e[k] = 'Wajib diisi'; }; wj('nama'); wj('jk'); if (!/^\d{16}$/.test(g.nik || '') && String(g.nik).indexOf('•') < 0) e.nik = 'NIK harus 16 digit'; if (g.hp && !/^\d{10,15}$/.test(g.hp)) e.hp = 'Nomor HP 10 sampai 15 digit'; if (g.email && !em.test(g.email)) e.email = 'Email tidak valid'; if (ketat) { ['tempat_lahir', 'tgl_lahir', 'pendidikan', 'alamat', 'prov', 'kab', 'hp'].forEach(wj); if (!em.test(g.email_siap || '')) e.email_siap = 'Isi email akun SIAPkerja'; if (!/^\d{10,15}$/.test(g.hp_siap || '')) e.hp_siap = 'Isi nomor HP akun SIAPkerja'; if (!g.siap) e.siap = 'Wajib dicentang'; if (!g.belum) e.belum = 'Wajib dicentang'; } return e; };
  w.isianPeserta = function (v, portal) {
    v = v || {}; var f = [{ h: 'Data diri' }, { k: 'nama', l: 'Nama lengkap', wajib: 1, w: 2 }, { k: 'nik', l: 'NIK', wajib: 1, m: 16, x: 'inputmode="numeric"', b: '16 angka sesuai KTP' }, { k: 'jk', l: 'Jenis kelamin', t: 'segmen', op: [['L', 'Laki-laki'], ['P', 'Perempuan']] }, { k: 'tempat_lahir', l: 'Tempat lahir', wajib: portal }, { k: 'tgl_lahir', l: 'Tanggal lahir', t: 'tgl', wajib: portal }, { k: 'pendidikan', l: 'Pendidikan terakhir', t: 'pilih', op: PENDIDIKAN, kosong: 'Pilih', wajib: portal }, { k: 'instansi', l: 'Instansi', b: 'Kosong berarti nama LPK' }, { h: 'Alamat dan kontak' }, { k: 'alamat', l: 'Alamat', w: 2, wajib: portal }, { k: 'prov', l: 'Provinsi', t: 'pilih', op: Object.keys(WILAYAH), kosong: 'Pilih provinsi', x: 'data-u="provinsi"', wajib: portal }, { k: 'kab', l: 'Kab/Kota', t: 'pilih', op: WILAYAH[v.prov] || [], kosong: 'Pilih kab/kota', wajib: portal }, { k: 'hp', l: 'Nomor HP', t: 'hp', wajib: portal }, { k: 'email', l: 'Email', t: 'email' }, { h: 'Akun SIAPkerja' }, { k: 'sama', l: 'Sama dengan email dan nomor HP di atas', t: 'saklar', w: 2, x: 'data-u="samaSiap"' }, { k: 'email_siap', l: 'Email akun SIAPkerja', t: 'email', wajib: portal }, { k: 'hp_siap', l: 'Nomor HP akun SIAPkerja', t: 'hp', wajib: portal }];
    v.sama = !!v.email && v.email === v.email_siap && v.hp === v.hp_siap; return formulir(f, v) + '<div class="ctg"><label><input type="checkbox" name="siap"' + (v.siap ? ' checked' : '') + '><span>Peserta sudah punya akun SIAPkerja</span></label><small class="er" data-er="siap"></small><label><input type="checkbox" name="belum"' + (v.belum ? ' checked' : '') + '><span>Peserta belum pernah ikut pelatihan BBPVP</span></label><small class="er" data-er="belum"></small></div>';
  };
  w.bacaPeserta = function (el) { var v = baca(el); delete v.sama; v.nama = judulKata(v.nama); v.tempat_lahir = judulKata(v.tempat_lahir); v.alamat = judulKata(v.alamat); if (v.nik.indexOf('•') < 0) v.nik = v.nik.replace(/\D/g, ''); v.hp = rapiHP(v.hp); v.hp_siap = rapiHP(v.hp_siap); return v; };
  w.tandaiEr = function (el, e) { $$('.er', el).forEach(function (x) { x.textContent = e[x.dataset.er] || ''; }); var k = Object.keys(e)[0], i = k && $('[name="' + k + '"]', el); if (i) i.focus(); return !k; };
})(window);
