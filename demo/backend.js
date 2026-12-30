/* demo/backend.js — DIBANGUN OTOMATIS oleh bangun-demo.js dari 9 berkas .gs (jangan diedit).
 * Backend ASLI dijalankan di peramban di atas simulator GAS (mode demo, tanpa server). */
window.DemoBackend = function (G) {
  var SpreadsheetApp = G.SpreadsheetApp, CacheService = G.CacheService, PropertiesService = G.PropertiesService, LockService = G.LockService, Utilities = G.Utilities,
    ContentService = G.ContentService, Session = G.Session, UrlFetchApp = G.UrlFetchApp, MailApp = G.MailApp, DriveApp = G.DriveApp, ScriptApp = G.ScriptApp, Logger = G.Logger, Date = G.Date, globalThis = G.global;
/* ===== Config.gs ===== */
/* =====================================================================
 *  APLIKASI TMT BBPVP — Config.gs
 *  Skema sheet, peran bawaan, pengaturan bawaan, dan daftar notifikasi.
 *  Tidak ada sandi, token, atau ID rahasia di berkas mana pun:
 *  semuanya disimpan di Script Properties oleh fungsi setup().
 * ===================================================================== */
var APP = { NAMA: 'Aplikasi TMT BBPVP', INSTANSI: 'BBPVP Medan', VERSI: '1.2.0', TZ: 'Asia/Jakarta', SESI_JAM: 8, ITERASI: 150, SANDI_AWAL: '12345678' };

/* Tipe kolom: tanpa tanda = teks, :n = angka, :b = Ya/Tidak, :j = JSON. Semua sel berformat teks agar angka 0 di depan tidak hilang. */
var SKEMA = {
  program:   { sheet: 'Program', modul: 'program', op: 1, kol: 'id,id_proglat,kejuruan,nama,program,mulai,selesai,jp:n,id_lpk,kuota:n,batas,hari:j,minggu:b,libur:j,jp_hari:n,kota,id_penjab,penjab_nama,penjab_nip,id_ketua,id_koor,tgl_pakaian,tgl_sertifikat,waktu_serah,tempat_serah,tgl_uang,ops:j,uang_hari:n,pj_nama,pj_jabatan,token,link,kunci:b,status,dibuat_oleh,dibuat,diubah' },
  peserta:   { sheet: 'Peserta', modul: 'peserta', op: 1, kol: 'id,id_program,no:n,nama,jk,tempat_lahir,tgl_lahir,pendidikan,instansi,alamat,hp,kab,prov,email,nik,status,catatan,id_rujukan,email_siap,hp_siap,siap:b,belum:b,sumber,dibuat,diubah' },
  unit:      { sheet: 'Unit_Kompetensi', modul: 'program', op: 1, kol: 'id,id_program,urut:n,kode,judul,jp:n,teori:n,id_utama,id_damping,elemen:j' },
  jadwal:    { sheet: 'Jadwal', modul: 'program', op: 1, kol: 'id,id_program,tgl,sesi:j,manual:b' },
  nilai:     { sheet: 'Nilai_KUK', modul: 'pelaksanaan', op: 1, kol: 'id,id_program,id_unit,bl:j,isi:b,diubah' },
  bahan:     { sheet: 'Bahan', modul: 'program', op: 1, kol: 'id,id_program,urut:n,kelompok,nama,spek,volume:n,satuan,ket,pakai:j' },
  foto:      { sheet: 'Dokumentasi', modul: 'pelaksanaan', op: 1, kol: 'id,id_program,kategori,jenis,id_peserta,tgl,urut:n,id_file,w:n,h:n,oleh,dibuat' },
  uang:      { sheet: 'Uang_Saku', modul: 'pelaksanaan', op: 1, kol: 'id,id_program,id_peserta,hadir:n,nominal:n,tgl,catatan' },
  sk:        { sheet: 'SK', modul: 'sk', op: 1, kol: 'id,id_program,status,nomor,paket,tempat,honor:n,uang_hari:n,pks_bbpvp,pks_lpk,tgl_pks,di,tgl,revisi:n,oleh,terbit' },
  arsip:     { sheet: 'Arsip_Cetak', modul: 'cetak', op: 1, kol: 'id,id_program,form,nama,id_file,url,halaman:n,ulang:b,oleh,dibuat' },
  proglat:   { sheet: 'Proglat', modul: 'proglat', kol: 'id,kode,nama,kejuruan,jenis,metode,tujuan,jabatan,standar,syarat_peserta,syarat_instruktur,jp:n,jp_hari:n,unit:j,penunjang:j,bahan:j,aktif:b,diubah,profil' },
  lpk:       { sheet: 'LPK', modul: 'master', kol: 'id,jenis,nama,singkatan,alamat,kab,prov,ketua,jabatan,hp,email,aktif:b,kop' },
  pejabat:   { sheet: 'Pejabat', modul: 'master', kol: 'id,nama,nip,peran,jabatan,aktif:b' },
  instruktur:{ sheet: 'Instruktur', modul: 'master', kol: 'id,kode,nama,nip,nik,tampil,unit_kerja,kejuruan,jenis,hp,email,aktif:b' },
  tim:       { sheet: 'Tim_Penyelenggara', modul: 'master', kol: 'id,urut:n,nama,nip,jabatan,peran,aktif:b' },
  hukum:     { sheet: 'Dasar_Hukum', modul: 'master', kol: 'id,urut:n,teks,aktif:b' },
  proposal:  { sheet: 'Proposal', modul: 'proposal', kol: 'id,id_lpk,id_proglat,nama,bidang,nomor,tgl,lokasi,sarana:j,prasarana:j,gambar:j,program:j,sdm,peserta:n,penempatan,sasaran,status,dibuat_oleh,dibuat,diubah' },
  laporan:   { sheet: 'Laporan', modul: 'laporan', kol: 'id,nama,sumber,kolom:j,saring:j' },
  form:      { sheet: 'Form_Template', modul: 'studio', kol: 'id,kode_dok,terbit,tgl_terbit,margin:n,opsi:j' },
  aset:      { sheet: 'Aset', modul: 'studio', kol: 'id,nama,data' },
  atur:      { sheet: 'Pengaturan', modul: 'pengaturan', kol: 'id,nilai' },
  peran:     { sheet: 'Peran', modul: 'akun', kol: 'id,nama,izin:j' },
  pengguna:  { sheet: 'Pengguna', modul: 'akun', kol: 'id,nama,peran,hash,salt,ganti:b,id_instruktur,email,hp,aktif:b,masuk' },
  periode:   { sheet: 'Arsip_Periode', modul: 'periode', kol: 'id,jenis,awal,akhir,program:j,berkas:j,id_folder,url,status,oleh,dibuat' },
  alumni:    { sheet: 'Riwayat_Alumni', modul: 'peserta', besar: 1, kol: 'id,nik,nama,pelatihan,tahun,sumber,dibuat' },
  notif:     { sheet: 'Notifikasi', modul: 'pengaturan', besar: 1, kol: 'id,kanal,tujuan,nama,subjek,pesan,status,coba:n,galat,dibuat,dikirim' },
  log:       { sheet: 'Log_Aktivitas', modul: 'pengaturan', besar: 1, kol: 'id,waktu,pelaku,peran,aksi,objek,rincian' }
};

/* l=lihat t=tambah u=ubah h=hapus. Superadmin selalu boleh semua. */
var PERAN_AWAL = [
  { id: 'superadmin', nama: 'Superadmin', izin: { semua: 'ltuh' } },
  { id: 'admin', nama: 'Admin TMT', izin: { dashboard: 'l', proglat: 'ltuh', program: 'ltuh', peserta: 'ltuh', nik: 'lu', pelaksanaan: 'ltuh', sk: 'ltuh', proposal: 'ltuh', cetak: 'ltuh', master: 'ltuh', laporan: 'ltuh', pengaturan: 'l', panduan: 'l' } },
  { id: 'penjab', nama: 'Penjab Kelas', izin: { dashboard: 'l', program: 'l', peserta: 'l', pelaksanaan: 'ltuh', cetak: 'lt', panduan: 'l' } },
  { id: 'pimpinan', nama: 'Pimpinan', izin: { dashboard: 'l', proglat: 'l', program: 'l', peserta: 'l', pelaksanaan: 'l', sk: 'l', proposal: 'l', cetak: 'l', laporan: 'l', panduan: 'l' } }
];

var ATUR_AWAL = {
  nama_app: 'Aplikasi TMT BBPVP', instansi: 'BBPVP Medan', kota_ttd: 'Medan', periode_nik: '180', kuota: '16', ejaan: 'nopember',
  skema: 'Tailor Made Training', kpa_nama: 'Amran, S.T., M.M.', kpa_nip: '', sk_tim: '2.8/683/KU.02/IX/2026 tanggal 26 Agustus 2026', dipa_nomor: 'SP DIPA-026.13.2.451094/2026', dipa_tgl: '2025-12-01', tahun_anggaran: '2026',
  teks_jalan: 'Semua peserta wajib sudah memiliki akun SIAPkerja dan belum pernah mengikuti pelatihan TMT atau pelatihan BBPVP lain sebelumnya.',
  brand: '0', corak: '0', tema: 'gelap', url_app: '', kontak_admin: '', email_admin: '', hp_admin: '',
  hapus_foto_otomatis: 'Tidak', pengingat_periode: 'bulanan', wa_aktif: 'Tidak', email_aktif: 'Tidak', notif_matriks: '', wa_jeda: '3-8', dashboard: '', ai_urutan: '[]'
};
/* Pengaturan yang boleh dilihat portal LPK (tanpa login). */
var ATUR_PUBLIK = ['nama_app', 'instansi', 'teks_jalan', 'kontak_admin', 'brand', 'corak', 'teks_app'];

/* Kejadian yang memicu pesan. wa/email = bawaan, bisa diubah di Pengaturan > Notifikasi. */
var KEJADIAN = {
  PESERTA_MASUK: { label: 'Peserta baru dari LPK', ke: 'admin', wa: false, email: true, subjek: 'Peserta baru: {program}', pesan: '{jumlah} peserta baru dari {lpk} untuk pelatihan {program}. Buka aplikasi: {link}' },
  NIK_MENUNGGU:  { label: 'NIK ganda menunggu keputusan', ke: 'admin', wa: true, email: true, subjek: 'NIK menunggu persetujuan', pesan: '{jumlah} peserta {program} memakai NIK yang terdaftar di program lain dan menunggu keputusan Anda: {link}' },
  NIK_DIPUTUS:   { label: 'Keputusan NIK untuk LPK', ke: 'lpk', wa: true, email: false, subjek: 'Keputusan data peserta', pesan: 'Data peserta {nama} untuk pelatihan {program}: {keputusan}. {catatan}' },
  LINK_LPK:      { label: 'Kirim link pengisian ke LPK', ke: 'lpk', wa: true, email: true, subjek: 'Link pengisian peserta {program}', pesan: 'Yth. {lpk}, silakan isi data peserta pelatihan {program} melalui link berikut sebelum {batas}: {link}' },
  LINK_BESOK:    { label: 'Pengingat link ditutup besok', ke: 'lpk', wa: true, email: false, subjek: 'Pengingat batas pengisian', pesan: 'Pengingat: pengisian peserta {program} ditutup {batas}. Link: {link}' },
  TUTUP_PERIODE: { label: 'Pengingat Tutup Periode', ke: 'admin', wa: false, email: true, subjek: 'Saatnya Tutup Periode', pesan: 'Ada {jumlah} program selesai yang siap diekspor dan direset. Buka Pengaturan > Tutup Periode: {link}' }
};

/* ===== Inti.gs ===== */
/* =====================================================================
 *  Inti.gs — pintu masuk API, cache berversi, mesin data, kunci, sesi.
 *  Pola gas-scale-turbo2: tabel dibaca sekali lalu di-cache; tulis dikumpulkan
 *  dan disimpan per blok; respons tulis membawa "delta" sehingga layar tidak
 *  perlu memuat ulang.
 * ===================================================================== */
var _DB = {};
var _PEND = {};
var _PROP = null;
var _VERS = null;
var _SS = null;
var _LOG = [];
var _NQ = 0;
var _DELTA = {};

function doPost(e) {
  var t0 = Date.now(), req, res;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return json_({ sukses: false, kode: 'VALIDASI', pesan: 'Format permintaan tidak valid.' }); }
  try {
    if (prop_('SKEMA_V') !== APP.VERSI && prop_('ID_SS')) mutakhirkan_();
    var a = AKSI[req.aksi];
    if (!a) throw galat_('VALIDASI', 'Aksi tidak dikenal: ' + String(req.aksi).slice(0, 40));
    var u = a.publik ? null : sesi_(req.token);
    if (!a.publik && u.ganti && !a.bebas) throw galat_('GANTI_SANDI', 'Sandi bawaan wajib diganti dulu.');
    if (a.super && u.peran !== 'superadmin') throw galat_('IZIN', 'Aksi ini hanya untuk superadmin.');
    var jalan = function () { return a.fn(u, req.data || {}); };
    var data = a.tulis ? kunci_(jalan) : jalan();
    res = { sukses: true, data: data === undefined ? null : data };
    if (a.tulis || a.delta) { res.delta = saringDelta_(u, a.publik); res.rev = versi_('data'); }
    if (u && u.segar) res.token = buatToken_(u.id);
    if (_NQ) res.nq = _NQ;
  } catch (err) {
    res = { sukses: false, kode: err.kode || 'SERVER', pesan: err.kode ? err.message : 'Terjadi kesalahan di server: ' + err.message };
    if (!err.kode) console.error(req && req.aksi, err.stack);
  }
  res.ms = Date.now() - t0; res.v = APP.VERSI;
  return json_(res);
}
/* ?w=1 dipanggil halaman masuk: menyiapkan data di cache selagi pengguna mengetik. */
function doGet(e) { if (e && e.parameter && e.parameter.w) { try { panaskan_(TABEL_BOOT); } catch (x) { /* hanya percepatan */ } } return json_({ sukses: true, data: { aplikasi: APP.NAMA, versi: APP.VERSI, siap: !!prop_('ID_SS') } }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function galat_(kode, pesan) { var e = new Error(pesan); e.kode = kode; return e; }

/* ---------- Script Properties: satu pintu ---------- */
function prop_(k, d) { if (!_PROP) _PROP = PropertiesService.getScriptProperties().getProperties(); var v = _PROP[k]; return v === undefined || v === null || v === '' ? (d === undefined ? '' : d) : v; }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, String(v)); if (_PROP) _PROP[k] = String(v); }
function delProp_(k) { PropertiesService.getScriptProperties().deleteProperty(k); if (_PROP) delete _PROP[k]; }

/* ---------- Cache nilai besar + versi ---------- */
var CacheX = {
  SZ: 90000,
  get: function (k) { try { var c = CacheService.getScriptCache(), h = c.get(k); if (h == null) return null; if (h.indexOf('__p:') !== 0) return JSON.parse(h);
    var n = +h.slice(4), ks = [], s = ''; for (var i = 0; i < n; i++) ks.push(k + '#' + i); var p = c.getAll(ks); for (i = 0; i < n; i++) { if (p[ks[i]] == null) return null; s += p[ks[i]]; } return JSON.parse(s); } catch (e) { return null; } },
  /* beberapa kunci sekaligus: jauh lebih cepat daripada membaca satu per satu */
  banyak: function (ks) { var r = {}; try { var c = CacheService.getScriptCache(), h = c.getAll(ks), pt = [], n = {}; ks.forEach(function (k) { if (h[k] == null) return; if (h[k].indexOf('__p:') !== 0) { r[k] = JSON.parse(h[k]); return; } n[k] = +h[k].slice(4); for (var i = 0; i < n[k]; i++) pt.push(k + '#' + i); }); if (pt.length) { var p = c.getAll(pt); Object.keys(n).forEach(function (k) { var s = ''; for (var i = 0; i < n[k]; i++) { if (p[k + '#' + i] == null) return; s += p[k + '#' + i]; } r[k] = JSON.parse(s); }); } } catch (e) { /* baca biasa */ } return r; },
  put: function (k, v, ttl) { try { var s = JSON.stringify(v), c = CacheService.getScriptCache(); if (s.length <= this.SZ) { c.put(k, s, ttl); return; }
    var n = Math.ceil(s.length / this.SZ), m = {}; if (n > 40) return; for (var i = 0; i < n; i++) m[k + '#' + i] = s.substr(i * this.SZ, this.SZ); c.putAll(m, ttl); c.put(k, '__p:' + n, ttl); } catch (e) { /* cache hanya percepatan */ } }
};
function versi_(l) { if (!_VERS) { var r = CacheService.getScriptCache().get('vers'); _VERS = r ? JSON.parse(r) : {}; } if (!_VERS[l]) { _VERS[l] = Utilities.getUuid().slice(0, 8); CacheService.getScriptCache().put('vers', JSON.stringify(_VERS), 21600); } return _VERS[l]; }
function naikkan_(ls) { var c = CacheService.getScriptCache(), r = c.get('vers'); _VERS = r ? JSON.parse(r) : {}; ls.forEach(function (l) { _VERS[l] = Utilities.getUuid().slice(0, 8); }); c.put('vers', JSON.stringify(_VERS), 21600); }
/** Jalankan dari editor bila Anda mengubah isi Sheets secara langsung. */
function bersihkanCache() { CacheService.getScriptCache().remove('vers'); _VERS = null; _DB = {}; }

/* ---------- Mesin data ---------- */
function ss_() { if (!_SS) { var id = prop_('ID_SS'); if (!id) throw galat_('SETUP', 'Backend belum disiapkan. Jalankan fungsi setup() di Apps Script.'); _SS = SpreadsheetApp.openById(id); } return _SS; }
function kolom_(t) { return SKEMA[t].kol.split(',').map(function (k) { var p = k.split(':'); return { n: p[0], t: p[1] || '' }; }); }
function keluar_(v, t) { if (v instanceof Date) v = Utilities.formatDate(v, APP.TZ, 'yyyy-MM-dd'); v = v === null || v === undefined ? '' : v; if (t === 'n') return v === '' ? 0 : Number(v) || 0; if (t === 'b') return v === true || v === 'Ya'; if (t === 'j') { if (v === '') return null; try { return JSON.parse(v); } catch (e) { return null; } } return String(v); }
function masuk_(v, t) { if (t === 'b') return v ? 'Ya' : 'Tidak'; if (t === 'j') v = v === null || v === undefined ? '' : JSON.stringify(v); if (v === null || v === undefined) return ''; v = String(v); if (v.length > 49000) throw galat_('VALIDASI', 'Isian terlalu panjang untuk disimpan.'); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function muat_(t) {
  if (_DB[t]) return _DB[t];
  var k = 't_' + t + '_' + versi_('t_' + t), hit = CacheX.get(k);
  if (!hit) {
    var sh = ss_().getSheetByName(SKEMA[t].sheet); if (!sh) throw galat_('SETUP', 'Sheet ' + SKEMA[t].sheet + ' tidak ada. Jalankan setup() lagi.');
    var v = sh.getDataRange().getValues(), h = v[0].map(String), ko = kolom_(t);
    hit = v.slice(1).filter(function (r) { return String(r[0]) !== ''; }).map(function (r) { var o = {}; ko.forEach(function (c) { var i = h.indexOf(c.n); o[c.n] = keluar_(i < 0 ? '' : r[i], c.t); }); return o; });
    if (t !== 'log') CacheX.put(k, hit, 21600);
  }
  return (_DB[t] = { r: hit, n0: hit.length, ix: null });
}
/* Muat banyak tabel dengan satu kali baca cache. */
function panaskan_(ts) { var ks = {}; ts.forEach(function (t) { if (!_DB[t]) ks['t_' + t + '_' + versi_('t_' + t)] = t; }); var h = CacheX.banyak(Object.keys(ks)); Object.keys(h).forEach(function (k) { _DB[ks[k]] = { r: h[k], n0: h[k].length, ix: null }; }); ts.forEach(function (t) { muat_(t); }); }
function ix_(d) { if (!d.ix) { d.ix = {}; d.r.forEach(function (o, i) { d.ix[o.id] = i; }); } return d.ix; }
var DB = {
  semua: function (t) { return muat_(t).r; },
  ambil: function (t, id) { var d = muat_(t), i = ix_(d)[id]; return i === undefined ? null : d.r[i]; },
  cari: function (t, fn) { return muat_(t).r.filter(fn); },
  tambah: function (t, o) { var d = muat_(t), b = {}; kolom_(t).forEach(function (c) { b[c.n] = o[c.n] === undefined ? keluar_('', c.t) : o[c.n]; }); if (!b.id) b.id = t.slice(0, 3).toUpperCase() + '-' + Utilities.getUuid().slice(0, 13); ix_(d)[b.id] = d.r.length; d.r.push(b); pend_(t).t = 1; catatDelta_(t, b.id); return b; },
  ubah: function (t, id, p) { var o = DB.ambil(t, id); if (!o) throw galat_('KONFLIK', 'Data sudah tidak ada. Segarkan halaman.'); kolom_(t).forEach(function (c) { if (c.n !== 'id' && p[c.n] !== undefined) o[c.n] = p[c.n]; }); pend_(t).u[ix_(muat_(t))[id]] = 1; catatDelta_(t, id); return o; },
  hapus: function (t, ids) { var m = {}; ids.forEach(function (i) { m[i] = 1; }); var d = muat_(t), n = d.r.length; d.r = d.r.filter(function (o) { return !m[o.id]; }); if (d.r.length === n) return; d.ix = null; pend_(t).h = 1; _DELTA[t] = _DELTA[t] || { u: {}, h: [] }; ids.forEach(function (i) { delete _DELTA[t].u[i]; _DELTA[t].h.push(i); }); }
};
function pend_(t) { return (_PEND[t] = _PEND[t] || { u: {}, t: 0, h: 0 }); }
function catatDelta_(t, id) { _DELTA[t] = _DELTA[t] || { u: {}, h: [] }; _DELTA[t].u[id] = 1; }
function flush_() {
  var ts = Object.keys(_PEND);
  ts.forEach(function (t) {
    var p = _PEND[t], d = _DB[t], ko = kolom_(t), sh = ss_().getSheetByName(SKEMA[t].sheet), brs = function (o) { return ko.map(function (c) { return masuk_(o[c.n], c.t); }); };
    if (p.h) {                                                         // ada penghapusan: tulis ulang tabel sekali jalan
      var isi = d.r.map(brs); while (isi.length < d.n0) isi.push(ko.map(function () { return ''; })); tulis_(sh, 2, isi, ko.length);
    } else {
      var ix = Object.keys(p.u).map(Number).filter(function (i) { return i < d.n0; }).sort(function (a, b) { return a - b; });
      for (var i = 0; i < ix.length; i++) { var a = ix[i], b = a; while (i + 1 < ix.length && ix[i + 1] === b + 1) b = ix[++i]; tulis_(sh, a + 2, d.r.slice(a, b + 1).map(brs), ko.length); }
      if (d.r.length > d.n0) tulis_(sh, d.n0 + 2, d.r.slice(d.n0).map(brs), ko.length);
    }
    d.n0 = d.r.length;
  });
  var adaLog = _LOG.length; if (adaLog) { var sl = ss_().getSheetByName(SKEMA.log.sheet); tulis_(sl, sl.getLastRow() + 1, _LOG, 7); _LOG = []; }
  if (ts.length || adaLog) SpreadsheetApp.flush();                    // pastikan tertulis sebelum kunci dilepas
  if (!ts.length && adaLog) naikkan_(['t_log']);
  if (ts.length) { naikkan_(ts.map(function (t) { return 't_' + t; }).concat(adaLog ? ['data', 't_log'] : ['data'])); ts.forEach(function (t) { CacheX.put('t_' + t + '_' + versi_('t_' + t), _DB[t].r, 21600); }); }
  _PEND = {};
}
function tulis_(sh, baris, isi, nk) { if (!isi.length) return; var perlu = baris + isi.length - 1, mx = sh.getMaxRows(); if (perlu > mx) { sh.insertRowsAfter(mx, perlu - mx + 200); sh.getRange(mx + 1, 1, perlu - mx + 200, nk).setNumberFormat('@'); } sh.getRange(baris, 1, isi.length, nk).setValues(isi); }
function kunci_(fn) {
  var l = LockService.getScriptLock(); if (!l.tryLock(20000)) throw galat_('SIBUK', 'Server sedang sibuk. Mencoba ulang.');
  try { _DB = {}; _VERS = null; _PEND = {}; _DELTA = {}; var r = fn(); flush_(); return r; }
  catch (e) { _PEND = {}; _DB = {}; _LOG = []; _DELTA = {}; throw e; }
  finally { l.releaseLock(); }
}

/* ---------- Kriptografi & sesi ---------- */
function b64u_(b) { return Utilities.base64EncodeWebSafe(b).replace(/=+$/, ''); }
function hmac_(s) { var k = prop_('KUNCI_SESI'); if (!k) throw galat_('SETUP', 'Jalankan setup() dulu.'); return b64u_(Utilities.computeHmacSha256Signature(s, k)); }
function hash_(p, salt) { var h = String(p); for (var i = 0; i < APP.ITERASI; i++) h = Utilities.base64Encode(Utilities.computeHmacSha256Signature(h + salt, salt)); return h; }
function sama_(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function acak_(n) { var h = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', s = ''; while (s.length < n) Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()).forEach(function (b) { if (s.length < n) s += h[(b & 255) % h.length]; }); return s; }
function samar_(v) { v = String(v || ''); return !v ? '' : v.length < 9 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3); }
function buatToken_(id) { var b = b64u_(Utilities.newBlob(JSON.stringify({ i: id, t: Date.now(), x: Date.now() + APP.SESI_JAM * 3600e3 })).getBytes()); return b + '.' + hmac_(b); }
function sesi_(tok) {
  var p = String(tok || '').split('.'); if (p.length !== 2 || !sama_(hmac_(p[0]), p[1])) throw galat_('AUTH', 'Silakan masuk dulu.');
  var b = p[0]; while (b.length % 4) b += '='; var o = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(b)).getDataAsString());
  if (o.x < Date.now()) throw galat_('AUTH', 'Sesi berakhir. Silakan masuk lagi.');
  var u = DB.ambil('pengguna', o.i); if (!u || !u.aktif) throw galat_('AUTH', 'Akun tidak aktif.');
  if (CacheService.getScriptCache().get('kel_' + p[1].slice(0, 40))) throw galat_('AUTH', 'Sesi sudah diakhiri. Silakan masuk lagi.');
  if (o.t < Number(prop_('CABUT_' + u.id, 0))) throw galat_('AUTH', 'Sesi sudah dicabut. Silakan masuk lagi.');
  return { id: u.id, nama: u.nama, peran: u.peran, ganti: u.ganti, id_instruktur: u.id_instruktur, tk: p[1].slice(0, 40), segar: Date.now() - o.t > APP.SESI_JAM * 1800e3 };
}
/* Peran lama belum punya izin Proposal: sementara mengikuti izin SK sampai diatur sendiri. */
function izin_(u, modul, op) { if (u.peran === 'superadmin') return true; var p = DB.ambil('peran', u.peran); if (modul === 'proposal' && p && (p.izin || {}).proposal === undefined) modul = 'sk'; return !!p && String((p.izin || {})[modul] || '').indexOf(op) > -1; }
function wajib_(u, modul, op) { if (!izin_(u, modul, op)) throw galat_('IZIN', 'Peran Anda tidak punya izin untuk tindakan ini.'); }

/* ---------- Pembantu ---------- */
function atur_(k) { var r = DB.ambil('atur', k); return r ? r.nilai : ATUR_AWAL[k] || ''; }
function kini_() { return Utilities.formatDate(new Date(Date.now()), APP.TZ, 'yyyy-MM-dd HH:mm:ss'); }
function hariIni_() { return kini_().slice(0, 10); }
function log_(u, aksi, objek, rinci) { _LOG.push([Utilities.getUuid().slice(0, 13), kini_(), u ? u.id : 'portal', u ? u.peran : 'lpk', aksi, String(objek || ''), masuk_(String(rinci || '').slice(0, 400), '')]); }
function judul_(s) { var kecil = { dan: 1, di: 1, ke: 1, dari: 1, yang: 1, untuk: 1 }; return String(s || '').trim().replace(/\s+/g, ' ').split(' ').map(function (w, i) { if (/^[A-Z0-9.]{2,4}$/.test(w) && !/^[A-Z]+$/.test(w)) return w; var l = w.toLowerCase(); return i && kecil[l] ? l : l.replace(/(^|[-'(\/.])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }).join(' '); }
function hp_(s) { s = String(s || '').replace(/[^\d+]/g, ''); if (/^\+?62/.test(s)) s = '0' + s.replace(/^\+?62/, ''); else if (/^8/.test(s)) s = '0' + s; return s; }

/* ===== Berkas.gs ===== */
/* =====================================================================
 *  Berkas.gs — foto, arsip cetak, dan Tutup Periode di Google Drive.
 *  Semua berkas pribadi: foto dikirim ke browser lewat API yang memeriksa izin.
 * ===================================================================== */
function folder_(jalur) {
  var k = 'fld_' + jalur.join('/'), c = CacheService.getScriptCache(), id = c.get(k); if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* folder dipindah: cari ulang */ } }
  var f = DriveApp.getFolderById(prop_('ID_FOLDER')); jalur.forEach(function (n) { n = String(n).replace(/[\/\\:*?"<>|]/g, '-').slice(0, 90); var it = f.getFoldersByName(n); f = it.hasNext() ? it.next() : f.createFolder(n); }); c.put(k, f.getId(), 21600); return f;
}
function folderProgram_(p, sub) { return folder_([String(p.mulai).slice(0, 4), p.nama + ' - ' + p.id, sub]); }
function blob_(b64, mime, nama) { return Utilities.newBlob(Utilities.base64Decode(String(b64).replace(/^data:[^,]+,/, '')), mime, nama); }

var KATEGORI = ['Pakaian', 'Bahan', 'Konsumsi', 'Kegiatan', 'Uang Saku'];
function simpanFoto_(oleh, p, d) {
  if (KATEGORI.indexOf(d.kategori) < 0) throw galat_('VALIDASI', 'Kategori foto tidak dikenal.'); if (!/^data:image\/(jpeg|png|webp);base64,/.test(d.b64 || '')) throw galat_('VALIDASI', 'Berkas bukan foto.'); if (d.b64.length > 2000000) throw galat_('VALIDASI', 'Foto terlalu besar.'); if (!tgl_(d.tgl)) throw galat_('VALIDASI', 'Tanggal foto wajib dipilih.');
  var mime = d.b64.slice(5, d.b64.indexOf(';')), f = folderProgram_(p, 'Foto ' + d.kategori).createFile(blob_(d.b64, mime, d.kategori + ' ' + d.tgl + ' ' + Date.now() + '.jpg'));
  return kunci_(function () {                                          // Drive ditulis di luar kunci agar unggahan lain tidak menunggu
  if (d.kategori === 'Uang Saku' && d.id_peserta) { var lama = DB.cari('foto', function (x) { return x.kategori === 'Uang Saku' && x.id_peserta === d.id_peserta; }); buangFoto_(lama); DB.hapus('foto', lama.map(function (x) { return x.id; })); }
  var n = DB.cari('foto', function (x) { return x.id_program === p.id && x.kategori === d.kategori; }).reduce(function (m, x) { return Math.max(m, x.urut); }, 0);
  return DB.tambah('foto', { id: /^FOT-[\w-]{6,40}$/.test(d.id || '') && !DB.ambil('foto', d.id) ? d.id : '', id_program: p.id, kategori: d.kategori, jenis: String(d.jenis || '').slice(0, 30), id_peserta: d.id_peserta || '', tgl: d.tgl, urut: n + 1, id_file: f.getId(), w: d.w || 0, h: d.h || 0, oleh: oleh, dibuat: kini_() });
  });
}
/* Gambar sarana prasarana proposal: berkas di Drive, keterangannya memakai tabel dokumentasi dengan kategori Proposal. */
function unggahGambarProposal_(u, d) {
  wajib_(u, 'proposal', 't'); var p = DB.ambil('proposal', d.id_proposal); if (!p) throw galat_('KONFLIK', 'Simpan proposal dulu, lalu unggah gambarnya.'); if (!/^data:image\/(jpeg|png|webp);base64,/.test(d.b64 || '')) throw galat_('VALIDASI', 'Berkas bukan gambar.'); if (d.b64.length > 2000000) throw galat_('VALIDASI', 'Gambar terlalu besar.');
  var f = folder_(['Proposal', p.nama + ' - ' + p.id]).createFile(blob_(d.b64, 'image/jpeg', 'Gambar ' + Date.now() + '.jpg'));
  return kunci_(function () { return DB.tambah('foto', { id: /^FOT-[\w-]{6,40}$/.test(d.id || '') && !DB.ambil('foto', d.id) ? d.id : '', id_program: p.id, kategori: 'Proposal', tgl: hariIni_(), urut: 1, id_file: f.getId(), w: d.w || 0, h: d.h || 0, oleh: u.id, dibuat: kini_() }); });
}
function programSaya_(u, id) { var p = DB.ambil('program', id), lk = lingkup_(u); if (!p) throw galat_('KONFLIK', 'Program tidak ditemukan.'); if (lk && !lk[id]) throw galat_('IZIN', 'Program ini tidak ditugaskan kepada Anda.'); return p; }
function unggahFoto_(u, d) { wajib_(u, 'pelaksanaan', 't'); var p = programSaya_(u, d.id_program); return simpanFoto_(u.id, p, d); }
/* kecil = gambar mini dari Drive untuk daftar foto; ukuran penuh hanya diambil saat dibuka besar atau dicetak. */
function bacaFoto_(fs, kecil) { return fs.map(function (f) { try { var fl = DriveApp.getFileById(f.id_file), b = null; if (kecil) try { b = fl.getThumbnail(); } catch (x) { b = null; } var mini = !!b; b = b || fl.getBlob(); return { id: f.id, mini: mini, data: 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()) }; } catch (e) { return { id: f.id, data: '' }; } }); }
function ambilFoto_(u, d) { var lk = lingkup_(u); if (!izin_(u, 'pelaksanaan', 'l') && !izin_(u, 'cetak', 'l') && !izin_(u, 'proposal', 'l')) throw galat_('IZIN', 'Tidak punya izin melihat foto.'); return bacaFoto_((d.ids || []).slice(0, 12).map(function (i) { return DB.ambil('foto', i); }).filter(function (f) { return f && (!lk || lk[f.id_program]); }), d.kecil); }
function buangFoto_(fs) { fs.forEach(function (f) { try { DriveApp.getFileById(f.id_file).setTrashed(true); } catch (e) { /* sudah tidak ada */ } }); }
function ubahFoto_(u, d) {
  (d.urut || []).forEach(function (o) { var f = DB.ambil('foto', o.id); if (f) { wajib_(u, 'pelaksanaan', 'u'); programSaya_(u, f.id_program); DB.ubah('foto', o.id, { urut: o.urut, jenis: o.jenis, tgl: tgl_(o.tgl) ? o.tgl : undefined }); } });
  var h = (d.hapus || []).map(function (i) { return DB.ambil('foto', i); }).filter(Boolean); if (h.length) { h.forEach(function (f) { if (f.kategori === 'Proposal') return wajib_(u, 'proposal', 'u'); wajib_(u, 'pelaksanaan', 'h'); programSaya_(u, f.id_program); }); buangFoto_(h); DB.hapus('foto', h.map(function (f) { return f.id; })); }
}
function hapusFotoProgram_(u, d) { wajib_(u, 'pelaksanaan', 'h'); programSaya_(u, d.id); var f = DB.cari('foto', function (x) { return x.id_program === d.id; }); buangFoto_(f); DB.hapus('foto', f.map(function (x) { return x.id; })); log_(u, 'hapus foto program', d.id, f.length + ' foto'); return { n: f.length }; }

function simpanArsip_(u, d) {
  wajib_(u, 'cetak', 't'); var p = programSaya_(u, d.id_program), mime = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', zip: 'application/zip' }[String(d.nama).split('.').pop()]; if (!mime) throw galat_('VALIDASI', 'Jenis berkas tidak didukung.');
  var f = folderProgram_(p, 'Cetak').createFile(blob_(d.b64, mime, d.nama)); return kunci_(function () { var l = DB.cari('arsip', function (a) { return a.id_program === p.id && a.nama === d.nama; })[0], b = { id_program: p.id, form: d.form, nama: d.nama, id_file: f.getId(), url: f.getUrl(), halaman: d.halaman || 0, ulang: false, oleh: u.id, dibuat: kini_() };
  if (l) { try { DriveApp.getFileById(l.id_file).setTrashed(true); } catch (e) { /* abaikan */ } b = DB.ubah('arsip', l.id, b); } else b = DB.tambah('arsip', b); log_(u, 'arsip cetak', p.id, d.nama); return b; });
}

/* ---------- Tutup Periode: mulai -> unggah ZIP per program -> verifikasi -> reset ---------- */
function mulaiPeriode_(u, d) {
  if (!tgl_(d.awal) || !tgl_(d.akhir) || d.akhir < d.awal) throw galat_('VALIDASI', 'Rentang tanggal tidak valid.'); var h = hariIni_(), ids = DB.cari('program', function (p) { return p.selesai && p.selesai >= d.awal && p.selesai <= d.akhir && p.selesai < h; }).map(function (p) { return p.id; });
  if (!ids.length) throw galat_('VALIDASI', 'Tidak ada program yang sudah selesai pada rentang ini.'); var nm = (d.jenis === 'Mingguan' ? 'Minggu ' : 'Bulan ') + d.awal + ' sd ' + d.akhir, f = folder_(['Arsip TMT', d.akhir.slice(0, 4), nm]);
  log_(u, 'mulai tutup periode', nm, ids.length + ' program'); return DB.tambah('periode', { jenis: d.jenis, awal: d.awal, akhir: d.akhir, program: ids, berkas: [], id_folder: f.getId(), url: f.getUrl(), status: 'Diekspor', oleh: u.id, dibuat: kini_() });
}
function periode_(id) { var p = DB.ambil('periode', id); if (!p) throw galat_('KONFLIK', 'Periode tidak ditemukan.'); if (p.status === 'Direset') throw galat_('KONFLIK', 'Periode ini sudah direset.'); return p; }
function berkasPeriode_(u, d) { var p = periode_(d.id), b = blob_(d.b64, 'application/octet-stream', d.nama), n = b.getBytes().length; if (n !== d.ukuran) throw galat_('VALIDASI', 'Unggahan tidak utuh. Coba lagi.'); var f = DriveApp.getFolderById(p.id_folder).createFile(b); kunci_(function () { var q = periode_(d.id); DB.ubah('periode', d.id, { status: 'Diekspor', berkas: (q.berkas || []).filter(function (x) { return x.nama !== d.nama; }).concat([{ nama: d.nama, program: d.program || '', ukuran: n, id: f.getId() }]) }); }); return true; }
function verifikasiPeriode_(u, d) {
  var p = periode_(d.id), ada = {}; (p.berkas || []).forEach(function (b) { try { if (DriveApp.getFileById(b.id).getSize() === b.ukuran) ada[b.program || 'data'] = 1; } catch (e) { /* hilang */ } });
  var kurang = p.program.filter(function (i) { return !ada[i]; }); if (kurang.length || !ada.data) throw galat_('VALIDASI', 'Ekspor belum lengkap: ' + (kurang.length ? kurang.length + ' program belum terunggah. ' : '') + (ada.data ? '' : 'Berkas data belum terunggah.')); DB.ubah('periode', d.id, { status: 'Terverifikasi' }); log_(u, 'verifikasi periode', d.id, p.berkas.length + ' berkas'); return true;
}
function resetPeriode_(u, d) {
  var p = periode_(d.id); if (d.ketik !== 'RESET') throw galat_('VALIDASI', 'Ketik RESET untuk melanjutkan.'); if (p.status !== 'Terverifikasi') throw galat_('KONFLIK', 'Ekspor belum terverifikasi, jadi reset ditolak.');
  var ada = {}; DB.semua('alumni').forEach(function (a) { ada[a.nik] = 1; });
  p.program.forEach(function (id) { var pr = DB.ambil('program', id); if (!pr) return; DB.cari('peserta', function (x) { return x.id_program === id && x.status === 'Terdaftar' && !ada[x.nik]; }).forEach(function (x) { ada[x.nik] = 1; DB.tambah('alumni', { nik: x.nik, nama: x.nama, pelatihan: pr.nama, tahun: pr.selesai.slice(0, 4), sumber: 'Aplikasi', dibuat: kini_() }); }); });
  hapusProgram_(p.program); DB.ubah('periode', d.id, { status: 'Direset' }); log_(u, 'reset periode', d.id, p.program.length + ' program dihapus dari aplikasi'); return { n: p.program.length };
}

/* ===== Notifikasi.gs ===== */
/* =====================================================================
 *  Notifikasi.gs — antrean WhatsApp (Fonnte) dan email. Pesan tidak pernah
 *  dikirim di jalur simpan data; pemicu 5 menit atau tombol Proses mengirimnya.
 *  Token Fonnte hanya ada di Script Properties.
 * ===================================================================== */
var RAHASIA = ['FONNTE_TOKEN', 'AI_KEY_gemini', 'AI_KEY_groq', 'AI_KEY_openrouter', 'AI_KEY_mistral'];
function statusRahasia_() { var o = {}; RAHASIA.forEach(function (k) { o[k] = samar_(prop_(k)); }); o.kuota_email = MailApp.getRemainingDailyQuota(); return o; }
function simpanRahasia_(u, d) { if (RAHASIA.indexOf(d.k) < 0) throw galat_('VALIDASI', 'Kunci tidak dikenal.'); if (d.v === '__HAPUS__') delProp_(d.k); else if (String(d.v || '').trim()) setProp_(d.k, String(d.v).trim()); return statusRahasia_(); }

function isi_(s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? '' : v[k]; }); }
function notif_(kode, p, tambahan) {
  var k = KEJADIAN[kode], mt = {}; try { mt = JSON.parse(atur_('notif_matriks') || '{}')[kode] || {}; } catch (e) { /* bawaan */ }
  var wa = atur_('wa_aktif') === 'Ya' && (mt.wa === undefined ? k.wa : mt.wa), em = atur_('email_aktif') === 'Ya' && (mt.email === undefined ? k.email : mt.email); if (!wa && !em) return;
  var l = p ? DB.ambil('lpk', p.id_lpk) || {} : {}, url = atur_('url_app'), v = { program: p ? p.nama : '', lpk: l.nama || '', batas: p ? String(p.batas).replace('T', ' pukul ') : '', link: k.ke === 'lpk' && p ? url + '#/portal/' + p.token : url, jumlah: '', nama: '' }; Object.keys(tambahan || {}).forEach(function (x) { v[x] = tambahan[x]; });
  var ke = k.ke === 'lpk' ? { hp: l.hp, email: l.email, nama: l.nama } : { hp: atur_('hp_admin'), email: atur_('email_admin'), nama: 'Admin TMT' };
  if (wa && ke.hp) antre_('WA', hp_(ke.hp), ke.nama, isi_(k.subjek, v), isi_(k.pesan, v)); if (em && ke.email) antre_('Email', ke.email, ke.nama, isi_(k.subjek, v), isi_(k.pesan, v));
}
function antre_(kanal, tujuan, nama, subjek, pesan) { DB.tambah('notif', { kanal: kanal, tujuan: tujuan, nama: nama || '', subjek: subjek, pesan: pesan, status: 'Antre', dibuat: kini_() }); _NQ++; }
function blast_(u, d) { var dl = {}, n = 0; if (!String(d.pesan || '').trim()) throw galat_('VALIDASI', 'Pesan masih kosong.'); (d.tujuan || []).slice(0, 200).forEach(function (t) { var x = d.kanal === 'WA' ? hp_(t.ke) : String(t.ke || '').toLowerCase(); if (!x || dl[x] || (d.kanal === 'WA' ? !/^0\d{9,14}$/.test(x) : x.indexOf('@') < 1)) return; dl[x] = 1; antre_(d.kanal === 'WA' ? 'WA' : 'Email', x, t.nama, d.subjek || atur_('nama_app'), isi_(d.pesan, { nama: t.nama || 'Bapak/Ibu' })); n++; }); log_(u, 'pesan massal', d.kanal, n + ' tujuan'); return { n: n }; }
/* Pengiriman memakai kunci dua kali dan singkat: ambil antrean, kirim di luar kunci, lalu catat hasil. */
function prosesAntrean_() {
  if (!DB.semua('notif').some(function (n) { return n.status === 'Antre'; })) return { kirim: 0 };
  var ambil = kunci_(function () { var r = DB.cari('notif', function (n) { return n.status === 'Antre'; }).slice(0, 20).map(function (n) { DB.ubah('notif', n.id, { status: 'Dikirim', coba: n.coba + 1 }); return { id: n.id, kanal: n.kanal, tujuan: n.tujuan, subjek: n.subjek, pesan: n.pesan, coba: n.coba }; }); return r; }), hasil = {}, tok = prop_('FONNTE_TOKEN'), sisa = MailApp.getRemainingDailyQuota();
  ambil.forEach(function (n) { try { if (n.kanal === 'WA') { if (!tok) throw new Error('Token Fonnte belum diisi.'); var r = UrlFetchApp.fetch('https://api.fonnte.com/send', { method: 'post', headers: { Authorization: tok }, payload: { target: n.tujuan, message: n.pesan, delay: atur_('wa_jeda'), countryCode: '62' }, muteHttpExceptions: true }), j = JSON.parse(r.getContentText() || '{}'); if (!j.status) throw new Error(j.reason || 'Ditolak Fonnte'); } else { if (sisa-- < 1) throw new Error('Kuota email harian habis.'); MailApp.sendEmail({ to: n.tujuan, subject: n.subjek, body: n.pesan, name: atur_('nama_app') }); } hasil[n.id] = ''; } catch (e) { hasil[n.id] = String(e.message).slice(0, 200); } });
  kunci_(function () { ambil.forEach(function (n) { DB.ubah('notif', n.id, hasil[n.id] ? { status: n.coba >= 2 ? 'Gagal' : 'Antre', galat: hasil[n.id] } : { status: 'Terkirim', galat: '', dikirim: kini_() }); }); }); return { kirim: ambil.filter(function (n) { return !hasil[n.id]; }).length, gagal: ambil.filter(function (n) { return hasil[n.id]; }).length };
}
/** Pemicu tiap 5 menit: kirim antrean dan jaga cache tetap terisi. */
function pemicuMenit() { panaskan_(TABEL_BOOT); muat_('alumni'); prosesAntrean_(); }
/** Pemicu harian pukul 07.00: pengingat batas link dan Tutup Periode. */
function pemicuHarian() {
  kunci_(function () {
    var h = hariIni_(), besok = Utilities.formatDate(new Date(Date.now() + 864e5), APP.TZ, 'yyyy-MM-dd'), d = new Date(Date.now() + 7 * 3600e3);
    DB.cari('program', function (p) { return p.link === 'Terbuka' && !p.kunci && String(p.batas).slice(0, 10) === besok; }).forEach(function (p) { notif_('LINK_BESOK', p, {}); });
    if (atur_('pengingat_periode') === 'mingguan' ? d.getUTCDay() === 1 : d.getUTCDate() === 1) { var n = DB.cari('program', function (p) { return p.selesai && p.selesai < h; }).length; if (n) notif_('TUTUP_PERIODE', null, { jumlah: n }); }
    var bt = Utilities.formatDate(new Date(Date.now() - 90 * 864e5), APP.TZ, 'yyyy-MM-dd'), lg = DB.cari('log', function (x) { return x.waktu < bt; }).map(function (x) { return x.id; }); if (lg.length) DB.hapus('log', lg); var nt = DB.cari('notif', function (x) { return x.status !== 'Antre' && x.dibuat < bt; }).map(function (x) { return x.id; }); if (nt.length) DB.hapus('notif', nt);
  });
}

/* ===== AI.gs ===== */
/* =====================================================================
 *  AI.gs — pilihan bantuan AI (Gemini, Groq, OpenRouter, Mistral) untuk membaca
 *  berkas Proglat yang susunannya tidak dikenali. Kunci API di Script Properties.
 *  Aplikasi tetap berjalan penuh tanpa AI. Hanya teks Proglat yang dikirim,
 *  tidak pernah data peserta.
 * ===================================================================== */
var AI = {
  gemini: { url: 'https://generativelanguage.googleapis.com/v1beta/openai', nama: 'Google Gemini' }, groq: { url: 'https://api.groq.com/openai/v1', nama: 'Groq' },
  openrouter: { url: 'https://openrouter.ai/api/v1', nama: 'OpenRouter' }, mistral: { url: 'https://api.mistral.ai/v1', nama: 'Mistral' }
};
function aiPanggil_(id, jalur, badan) {
  var a = AI[id]; if (!a) throw galat_('VALIDASI', 'Penyedia AI tidak dikenal.'); var k = prop_('AI_KEY_' + id); if (!k) throw galat_('VALIDASI', 'Kunci API ' + a.nama + ' belum diisi.');
  var r = UrlFetchApp.fetch(a.url + jalur, { method: badan ? 'post' : 'get', contentType: 'application/json', headers: { Authorization: 'Bearer ' + k }, payload: badan ? JSON.stringify(badan) : undefined, muteHttpExceptions: true }), c = r.getResponseCode(), j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) { /* bukan JSON */ }
  if (c !== 200) { var g = galat_('AI', a.nama + ' menjawab ' + c + ': ' + String((j.error && (j.error.message || j.error)) || j.message || 'gagal').slice(0, 200)); g.http = c; throw g; } return j;
}
function aiModel_(d) { var k = 'aimodel_' + d.id, c = CacheX.get(k); if (c && !d.segar) return c; var m = (aiPanggil_(d.id, '/models').data || []).map(function (x) { return String(x.id).replace(/^models\//, ''); }).filter(function (x) { return !/embed|whisper|tts|image|imagen|veo|moderation|guard|ocr|audio|live/i.test(x); }).sort(); CacheX.put(k, m, 21600); return m; }
function aiChat_(id, model, pesan) { var r = aiPanggil_(id, '/chat/completions', { model: model, temperature: 0, messages: [{ role: 'user', content: pesan }] }); return String((((r.choices || [])[0] || {}).message || {}).content || ''); }
function aiUji_(d) { var t = Date.now(); return { jawab: aiChat_(d.id, d.model, 'Balas satu kata: siap').slice(0, 80), ms: Date.now() - t }; }
function aiProglat_(u, d) {
  wajib_(u, 'proglat', 't'); var ur = []; try { ur = JSON.parse(atur_('ai_urutan') || '[]'); } catch (e) { /* kosong */ } ur = ur.filter(function (x) { return x.aktif && x.model && prop_('AI_KEY_' + x.id); }); if (!ur.length) throw galat_('AI', 'Belum ada penyedia AI yang aktif. Atur di Pengaturan > Bantuan AI, atau isi manual.');
  var pr = 'Baca teks program pelatihan Indonesia berikut. Balas HANYA JSON: {"nama":"","kejuruan":"","metode":"","tujuan":"","jabatan":"","standar":"","syarat_peserta":"","syarat_instruktur":"","unit":[{"kode":"","judul":"","jp":0,"elemen":[{"judul":"","kuk":["" ]}]}],"bahan":[{"nama":"","spek":"","satuan":"","volume":0}]}. Lewati daftar peralatan. Jangan mengarang; kosongkan yang tidak ada.\n\n' + String(d.teks || '').slice(0, 60000), er = [], c = CacheService.getScriptCache();
  ur.sort(function (a, b) { return (c.get('ai_jeda_' + a.id) ? 1 : 0) - (c.get('ai_jeda_' + b.id) ? 1 : 0); });
  for (var i = 0; i < ur.length; i++) { try { var s = aiChat_(ur[i].id, ur[i].model, pr), a = s.indexOf('{'), z = s.lastIndexOf('}'); return { data: JSON.parse(s.slice(a, z + 1)), penyedia: AI[ur[i].id].nama }; } catch (e) { if (e.http === 429) c.put('ai_jeda_' + ur[i].id, '1', 600); er.push(AI[ur[i].id].nama + ': ' + String(e.message).slice(0, 120)); } }
  throw galat_('AI', 'Semua penyedia AI gagal. ' + er.join(' | '));
}

/* ===== Migrasi.gs ===== */
/* =====================================================================
 *  Migrasi.gs — ambil data dari spreadsheet "Aplikasi Pendaftaran Peserta" lama.
 *  Spreadsheet lama hanya dibaca. Aman diulang: baris yang sudah ada dilewati.
 *  Program lama yang sudah selesai: pesertanya masuk Riwayat Alumni.
 * ===================================================================== */
function bacaLama_(ss, nama) { var sh = ss.getSheetByName(nama); if (!sh) return null; var v = sh.getDataRange().getValues(), h = v[0].map(String); return v.slice(1).filter(function (r) { return r.join('') !== ''; }).map(function (r) { var o = {}; h.forEach(function (k, i) { if (k) o[k] = keluar_(r[i], ''); }); return o; }); }
function migrasi_(u, d, pindai) {
  var m = String(d.sumber || '').match(/[A-Za-z0-9_-]{25,}/); if (!m) throw galat_('VALIDASI', 'Tempel alamat atau ID spreadsheet lama.'); if (m[0] === prop_('ID_SS')) throw galat_('VALIDASI', 'Itu spreadsheet aplikasi ini. Masukkan spreadsheet aplikasi lama.');
  var ss; try { ss = SpreadsheetApp.openById(m[0]); } catch (e) { throw galat_('VALIDASI', 'Spreadsheet tidak bisa dibuka. Pastikan pemiliknya akun Google yang sama.'); }
  var pg = bacaLama_(ss, 'Program'), ps = bacaLama_(ss, 'Peserta'); if (!pg || !ps) throw galat_('VALIDASI', 'Sheet Program dan Peserta tidak ditemukan di spreadsheet itu.');
  var h = hariIni_(), pm = {}, al = {}, r = { program: 0, peserta: 0, alumni: 0, lewat: 0 }; DB.semua('alumni').forEach(function (a) { al[a.nik] = 1; });
  pg.forEach(function (p) { var ob = { id: p.ID_Program, kejuruan: p.Kejuruan, nama: p.Nama_Program, program: p.Nama_Program, mulai: p.Tgl_Mulai, selesai: p.Tgl_Selesai, jp: Number(p.Jumlah_Jam_JP) || 0, kuota: Number(p.Kuota_Peserta) || 16, kota: atur_('kota_ttd'), jp_hari: 8, status: 'Berjalan', link: 'Ditutup', token: acak_(24), dibuat: kini_(), diubah: kini_(), dibuat_oleh: u.id }; pm[p.ID_Program] = ob; if (ob.selesai < h) return; if (DB.ambil('program', ob.id)) { r.lewat++; return; } r.program++; if (!pindai) DB.tambah('program', ob); });
  ps.forEach(function (p) { var q = pm[p.ID_Program], nik = String(p.NIK).replace(/\D/g, ''); if (!q || p.Status !== 'Terdaftar') { r.lewat++; return; }
    if (q.selesai < h) { if (nik.length !== 16 || al[nik]) { r.lewat++; return; } al[nik] = 1; r.alumni++; if (!pindai) DB.tambah('alumni', { nik: nik, nama: p.Nama, pelatihan: q.nama, tahun: q.selesai.slice(0, 4), sumber: 'Migrasi', dibuat: kini_() }); return; }
    if (DB.ambil('peserta', p.ID_Peserta)) { r.lewat++; return; } r.peserta++; if (!pindai) DB.tambah('peserta', { id: p.ID_Peserta, id_program: p.ID_Program, no: Number(p.No_Urut) || r.peserta, nama: p.Nama, jk: p.Jenis_Kelamin, tempat_lahir: p.Tempat_Lahir, tgl_lahir: p.Tgl_Lahir, pendidikan: p.Pendidikan_Terakhir, alamat: p.Alamat, hp: hp_(p.No_HP), kab: p.Kab_Kota, prov: p.Provinsi, email: p.Email, nik: nik, status: 'Terdaftar', sumber: 'Migrasi', dibuat: kini_(), diubah: kini_() }); });
  if (!pindai) log_(u, 'migrasi data lama', m[0].slice(0, 8), JSON.stringify(r)); return r;
}

/* ===== Portal.gs ===== */
/* =====================================================================
 *  Portal.gs — halaman LPK/industri tanpa login, dibuka dengan link bertoken.
 *  NIK yang dikirim ke portal selalu disamarkan. Data alumni tidak pernah dikirim.
 * ===================================================================== */
function portalProgram_(tok, tulis) {
  tok = String(tok || ''); var p = tok.length === 24 && DB.cari('program', function (x) { return sama_(x.token, tok); })[0]; if (!p) throw galat_('LINK', 'Link tidak dikenal atau sudah diganti. Minta link baru ke admin BBPVP.');
  if (tulis) { var a = portalTutup_(p); if (a) throw galat_('LINK', a); } return p;
}
function portalTutup_(p) { if (p.kunci) return 'Pengisian sudah dikunci oleh admin.'; if (p.link !== 'Terbuka') return 'Link pengisian sudah ditutup.'; if (p.batas && kini_().slice(0, 16) > p.batas.replace('T', ' ')) return 'Batas waktu pengisian sudah lewat.'; return ''; }
function pesertaPortal_(o, i, kuota) { return { id: o.id, no: o.no, nama: o.nama, jk: o.jk, tempat_lahir: o.tempat_lahir, tgl_lahir: o.tgl_lahir, pendidikan: o.pendidikan, instansi: o.instansi, alamat: o.alamat, hp: o.hp, kab: o.kab, prov: o.prov, email: o.email, email_siap: o.email_siap, hp_siap: o.hp_siap, siap: o.siap, belum: o.belum, nik: o.nik.slice(0, 4) + '••••••••' + o.nik.slice(-4), status: o.status, lebih: i >= kuota, catatan: o.status === 'Menunggu' ? 'Perlu verifikasi admin' : o.status === 'Ditolak' ? o.catatan : '' }; }
function portalAmbil_(d) {
  var p = portalProgram_(d.t), l = DB.ambil('lpk', p.id_lpk) || {}, at = {}; ATUR_PUBLIK.forEach(function (k) { at[k] = atur_(k); }); var lg = DB.ambil('aset', 'logo'); if (lg) at.logo = lg.data;
  var ps = DB.cari('peserta', function (x) { return x.id_program === p.id && x.status !== 'Dihapus'; }).sort(function (a, b) { return a.no - b.no; });
  return { atur: at, tutup: portalTutup_(p), sekarang: kini_(), program: { id: p.id, nama: p.nama, kejuruan: p.kejuruan, mulai: p.mulai, selesai: p.selesai, jp: p.jp, kuota: p.kuota, batas: p.batas, kota: p.kota, pj_nama: p.pj_nama || l.ketua, pj_jabatan: p.pj_jabatan || l.jabatan },
    lpk: { nama: l.nama, singkatan: l.singkatan }, hari: DB.cari('jadwal', function (j) { return j.id_program === p.id; }).map(function (j) { return j.tgl; }).sort(),
    peserta: ps.map(function (o, i) { return pesertaPortal_(o, i, p.kuota); }), foto: DB.cari('foto', function (f) { return f.id_program === p.id; }).map(function (f) { return { id: f.id, kategori: f.kategori, jenis: f.jenis, tgl: f.tgl, id_peserta: f.id_peserta }; }) };
}
function portalKirim_(d) {
  var p = portalProgram_(d.t, true), l = DB.ambil('lpk', p.id_lpk) || {}, hasil = [], ok = 0, tunggu = 0, brs = d.peserta || [];
  if (!brs.length || brs.length > 100) throw galat_('VALIDASI', 'Kirim 1 sampai 100 peserta sekaligus.');
  brs.forEach(function (b0) {
    var b = {}; ['nama', 'jk', 'tempat_lahir', 'tgl_lahir', 'pendidikan', 'instansi', 'alamat', 'hp', 'kab', 'prov', 'email', 'nik', 'email_siap', 'hp_siap', 'siap', 'belum'].forEach(function (k) { b[k] = b0[k] === undefined ? '' : b0[k]; }); b.siap = b.siap === true; b.belum = b.belum === true;
    rapikanPeserta_(b); b.id = 'PES-' + Utilities.getUuid().slice(0, 13); b.id_program = p.id; b.instansi = b.instansi || l.singkatan || l.nama || ''; b.sumber = d.sumber === 'Unggah' ? 'Unggah' : 'Portal'; b.dibuat = b.diubah = kini_();
    var er = periksaPeserta_(b, true); if (er.length) { hasil.push({ nama: b.nama, ok: false, pesan: er.join('; ') }); return; }
    try { nilaiNik_(b, b); } catch (e) { if (e.kode === 'ALUMNI') log_(null, 'tolak alumni', p.id, b.nama + ' · ' + b.nik.slice(0, 4) + '••••' + b.nik.slice(-4) + ' · ' + (l.nama || '') + ' · ' + p.nama); hasil.push({ nama: b.nama, ok: false, pesan: e.kode === 'ALUMNI' ? 'NIK tercatat sebagai alumni pelatihan BBPVP' : e.message }); return; }
    b.no = nomorBaru_(p.id); DB.tambah('peserta', b); ok++; if (b.status === 'Menunggu') tunggu++; hasil.push({ nama: b.nama, ok: true, pesan: b.status === 'Menunggu' ? 'Perlu verifikasi admin' : 'Terdaftar' });
  });
  if (ok) { tandaiBerubah_(p.id, true); log_(null, 'peserta dari portal', p.id, ok + ' peserta'); notif_('PESERTA_MASUK', p, { jumlah: ok }); } if (tunggu) notif_('NIK_MENUNGGU', p, { jumlah: tunggu });
  return { hasil: hasil, portal: portalAmbil_(d) };
}
function portalUbah_(d) {
  var p = portalProgram_(d.t, true), l = DB.ambil('peserta', d.id); if (!l || l.id_program !== p.id || l.status === 'Dihapus') throw galat_('KONFLIK', 'Peserta tidak ditemukan.');
  if (d.hapus) DB.ubah('peserta', l.id, { status: 'Dihapus', diubah: kini_() });
  else { var b = {}; ['nama', 'jk', 'tempat_lahir', 'tgl_lahir', 'pendidikan', 'instansi', 'alamat', 'hp', 'kab', 'prov', 'email', 'nik', 'email_siap', 'hp_siap', 'siap', 'belum'].forEach(function (k) { if (d.data[k] !== undefined) b[k] = d.data[k]; }); if (String(b.nik || '').indexOf('•') > -1 || !b.nik) delete b.nik;
    rapikanPeserta_(b); var g = gabung_(l, b), er = periksaPeserta_(g, true); if (er.length) throw galat_('VALIDASI', er.join('; ')); if (b.nik && b.nik !== l.nik) nilaiNik_(b, g); b.diubah = kini_(); DB.ubah('peserta', l.id, b); }
  tandaiBerubah_(p.id, true); log_(null, d.hapus ? 'hapus peserta portal' : 'ubah peserta portal', l.id, ''); return { portal: portalAmbil_(d) };
}
function portalPJ_(d) { var p = portalProgram_(d.t, true); DB.ubah('program', p.id, { pj_nama: String(d.nama || '').slice(0, 100), pj_jabatan: String(d.jabatan || '').slice(0, 100) }); return { portal: portalAmbil_(d) }; }
/* Foto boleh diunggah sampai link dikunci, karena pelatihan berjalan setelah batas pengisian peserta. */
function portalFoto_(d) { var p = portalProgram_(d.t); if (p.kunci || p.link !== 'Terbuka') throw galat_('LINK', 'Link sudah ditutup atau dikunci.'); if (DB.cari('foto', function (f) { return f.id_program === p.id; }).length >= 400) throw galat_('VALIDASI', 'Jumlah foto program ini sudah maksimal.'); if (d.id_peserta) { var ps = DB.ambil('peserta', d.id_peserta); if (!ps || ps.id_program !== p.id) throw galat_('VALIDASI', 'Peserta tidak ditemukan.'); } var f = simpanFoto_('LPK', p, d); return { id: f.id, kategori: f.kategori, jenis: f.jenis, tgl: f.tgl, id_peserta: f.id_peserta }; }
function portalAmbilFoto_(d) { var p = portalProgram_(d.t); return bacaFoto_((d.ids || []).slice(0, 12).map(function (i) { return DB.ambil('foto', i); }).filter(function (f) { return f && f.id_program === p.id; }), d.kecil); }

/* ===== Data.gs ===== */
/* =====================================================================
 *  Data.gs — bootstrap, simpan data (satu paket = satu transaksi), aturan
 *  per tabel, persetujuan NIK, SK, alumni, dan akun.
 * ===================================================================== */
var TABEL_BOOT = ['program', 'peserta', 'unit', 'jadwal', 'nilai', 'bahan', 'foto', 'uang', 'sk', 'arsip', 'proglat', 'lpk', 'pejabat', 'instruktur', 'tim', 'hukum', 'proposal', 'laporan', 'form', 'aset', 'atur', 'peran', 'pengguna', 'periode'];
var REFERENSI = { lpk: 1, pejabat: 1, instruktur: 1, tim: 1, hukum: 1, form: 1, aset: 1, atur: 1, peran: 1 };   // dibutuhkan semua peran untuk menggambar form

/* Penjab Kelas hanya melihat program yang menautkan namanya. */
function lingkup_(u) {
  if (!u || u.peran !== 'penjab') return null;
  var m = {}, id = u.id_instruktur || '-';
  DB.semua('program').forEach(function (p) { if (p.id_penjab === id) m[p.id] = 1; });
  DB.semua('unit').forEach(function (x) { if (x.id_utama === id || x.id_damping === id) m[x.id_program] = 1; });
  return m;
}
function tampak_(u, t, o, lk) {
  if (t === 'pengguna') return u.peran === 'superadmin' || o.id === u.id;
  if (t === 'periode') return izin_(u, 'periode', 'l');
  if (!REFERENSI[t] && !izin_(u, SKEMA[t].modul, 'l') && !(SKEMA[t].op && izin_(u, 'cetak', 'l'))) return false;
  return !lk || !SKEMA[t].op || !!lk[t === 'program' ? o.id : o.id_program];
}
function bersih_(t, o) { if (t !== 'pengguna') return o; var c = {}; Object.keys(o).forEach(function (k) { if (k !== 'hash' && k !== 'salt') c[k] = o[k]; }); return c; }
function boot_(u) {
  var k = 'boot_' + versi_('data') + '_' + u.id, hit = CacheX.get(k); if (hit) return hit;
  panaskan_(TABEL_BOOT); var lk = lingkup_(u), out = { rev: versi_('data'), saya: { id: u.id, nama: u.nama, peran: u.peran, ganti: !!u.ganti, id_instruktur: u.id_instruktur }, t: {} };
  TABEL_BOOT.forEach(function (t) { if (SKEMA[t].besar) return; out.t[t] = DB.semua(t).filter(function (o) { return tampak_(u, t, o, lk); }).map(function (o) { return bersih_(t, o); }); });
  CacheX.put(k, out, 21600); return out;
}
function saringDelta_(u, publik) {
  if (publik && !u) return null; var lk = lingkup_(u), d = {};
  Object.keys(_DELTA).forEach(function (t) { if (SKEMA[t].besar) return; d[t] = { u: Object.keys(_DELTA[t].u).map(function (i) { return DB.ambil(t, i); }).filter(function (o) { return o && tampak_(u, t, o, lk); }).map(function (o) { return bersih_(t, o); }), h: _DELTA[t].h }; });
  return d;
}

/* Aturan per tabel. baru = isian yang dikirim, lama = baris tersimpan (null bila tambah). */
var TOLAK_GENERIK = { pengguna: 1, arsip: 1, foto: 1, periode: 1, alumni: 1, notif: 1, log: 1 };
var ATURAN = {
  program: function (b, l, u) {
    if (!l) { b.token = acak_(24); b.link = b.link || 'Terbuka'; b.status = b.status || 'Berjalan'; b.dibuat = kini_(); b.dibuat_oleh = u.id; } else { delete b.token; }
    b.diubah = kini_(); var g = gabung_(l, b);
    if (!g.nama) throw galat_('VALIDASI', 'Nama pelatihan wajib diisi.'); if (!tgl_(g.mulai)) throw galat_('VALIDASI', 'Tanggal mulai tidak valid.');
    if (g.selesai && g.selesai < g.mulai) throw galat_('VALIDASI', 'Tanggal selesai lebih awal dari tanggal mulai.');
  },
  peserta: function (b, l, u) {
    rapikanPeserta_(b); var g = gabung_(l, b), er = periksaPeserta_(g, false); if (er.length) throw galat_('VALIDASI', (g.nama || 'Peserta') + ': ' + er.join('; '));
    b.diubah = kini_();
    if (l) { if (b.status !== undefined && b.status !== l.status && !(b.status === 'Dihapus' || l.status === 'Dihapus')) delete b.status; if (b.nik && b.nik !== l.nik) nilaiNik_(b, g); return; }
    b.dibuat = kini_(); b.sumber = b.sumber || 'Admin'; b.no = nomorBaru_(g.id_program); nilaiNik_(b, g);
  },
  unit: function (b, l) { var g = gabung_(l, b); if (!g.judul) throw galat_('VALIDASI', 'Judul unit wajib diisi.'); if (g.jp < 0) throw galat_('VALIDASI', 'JP unit tidak boleh minus.'); },
  jadwal: function (b, l) { var g = gabung_(l, b); if (!tgl_(g.tgl)) throw galat_('VALIDASI', 'Tanggal jadwal tidak valid.'); (g.sesi || []).forEach(function (s) { if (s && s.tp !== 'T' && s.tp !== 'P') throw galat_('VALIDASI', 'Jenis sesi hanya T atau P.'); }); },
  nilai: function (b, l) { antreanKosong_(gabung_(l, b).id_program); b.diubah = kini_(); },
  uang: function (b, l) { var g = gabung_(l, b); antreanKosong_(g.id_program); if (g.nominal < 0) throw galat_('VALIDASI', 'Nominal tidak boleh minus.'); },
  sk: function (b, l) { if (l && (l.status === 'Terbit' || l.status === 'Perlu Revisi')) throw galat_('KONFLIK', 'SK sudah terbit dan terkunci. Batalkan terbit untuk mengubahnya.'); b.status = b.status === 'Konsep' ? 'Konsep' : 'Tidak dipakai'; delete b.revisi; delete b.terbit; delete b.oleh; },
  proposal: function (b, l, u) { var g = gabung_(l, b); if (!g.nama) throw galat_('VALIDASI', 'Program pelatihan wajib dipilih.'); if (g.id_lpk && !DB.ambil('lpk', g.id_lpk)) throw galat_('VALIDASI', 'LPK / Industri tidak ditemukan.'); if (!l) { b.dibuat = kini_(); b.dibuat_oleh = u.id; } b.diubah = kini_(); },
  instruktur: function (b, l) { var g = gabung_(l, b); if (!g.nama) throw galat_('VALIDASI', 'Nama instruktur wajib diisi.'); if (g.nik && !/^\d{16}$/.test(g.nik)) throw galat_('VALIDASI', 'NIK instruktur harus 16 digit.'); },
  peran: function (b, l, u) { if (u.peran !== 'superadmin') throw galat_('IZIN', 'Hanya superadmin yang mengatur peran.'); if (b.id === 'superadmin') throw galat_('VALIDASI', 'Peran superadmin tidak bisa diubah.'); }
};
function gabung_(l, b) { var o = {}; if (l) Object.keys(l).forEach(function (k) { o[k] = l[k]; }); Object.keys(b).forEach(function (k) { o[k] = b[k]; }); return o; }
function tgl_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s + 'T00:00:00Z').getTime()); }
function nomorBaru_(pid) { return DB.cari('peserta', function (p) { return p.id_program === pid; }).reduce(function (m, p) { return Math.max(m, p.no); }, 0) + 1; }
function antreanKosong_(pid) { if (DB.semua('peserta').some(function (p) { return p.id_program === pid && p.status === 'Menunggu'; })) throw galat_('KONFLIK', 'Masih ada peserta yang menunggu persetujuan NIK. Putuskan dulu.'); }

function rapikanPeserta_(b) {
  ['nama', 'tempat_lahir', 'alamat'].forEach(function (k) { if (b[k] !== undefined) b[k] = judul_(b[k]); });
  if (b.nik !== undefined) b.nik = String(b.nik).replace(/\D/g, ''); if (b.hp !== undefined) b.hp = hp_(b.hp); if (b.hp_siap !== undefined) b.hp_siap = hp_(b.hp_siap);
  ['email', 'email_siap'].forEach(function (k) { if (b[k] !== undefined) b[k] = String(b[k]).trim().toLowerCase(); });
}
function periksaPeserta_(g, ketat) {
  var e = [], em = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!g.nama) e.push('nama wajib diisi'); if (!/^\d{16}$/.test(g.nik)) e.push('NIK harus 16 digit'); if (g.jk !== 'L' && g.jk !== 'P') e.push('jenis kelamin wajib dipilih');
  if (g.tgl_lahir && !tgl_(g.tgl_lahir)) e.push('tanggal lahir tidak valid'); if (g.hp && !/^\d{10,15}$/.test(g.hp)) e.push('nomor HP harus 10 sampai 15 digit'); if (g.email && !em.test(g.email)) e.push('email tidak valid');
  if (ketat) { ['tempat_lahir', 'tgl_lahir', 'pendidikan', 'alamat', 'hp', 'kab', 'prov'].forEach(function (k) { if (!g[k]) e.push({ tempat_lahir: 'tempat lahir', tgl_lahir: 'tanggal lahir', pendidikan: 'pendidikan', alamat: 'alamat', hp: 'nomor HP', kab: 'kab/kota', prov: 'provinsi' }[k] + ' wajib diisi'); });
    if (!em.test(g.email_siap || '')) e.push('email akun SIAPkerja wajib diisi'); if (!/^\d{10,15}$/.test(g.hp_siap || '')) e.push('nomor HP akun SIAPkerja wajib diisi'); if (!g.siap || !g.belum) e.push('dua pernyataan wajib dicentang'); }
  return e;
}
/* Alumni ditolak. NIK di program lain dalam periode cek = Menunggu. NIK sama di program yang sama ditolak. */
function nilaiNik_(b, g) {
  var al = DB.cari('alumni', function (a) { return a.nik === g.nik; })[0];
  if (al) { throw galat_('ALUMNI', g.nama + ' tidak ditambahkan: NIK tercatat sebagai alumni pelatihan BBPVP.'); }
  var hr = Number(atur_('periode_nik')) || 180, batas = Utilities.formatDate(new Date(Date.now() - hr * 864e5), APP.TZ, 'yyyy-MM-dd');
  var sm = DB.cari('peserta', function (p) { return p.nik === g.nik && p.id !== g.id && p.status !== 'Dihapus' && p.status !== 'Ditolak'; });
  if (sm.some(function (p) { return p.id_program === g.id_program; })) throw galat_('VALIDASI', g.nama + ': NIK sudah terdaftar di program ini.');
  var r = sm.filter(function (p) { return p.dibuat.slice(0, 10) >= batas; })[0];
  if (r) { var pr = DB.ambil('program', r.id_program); b.status = 'Menunggu'; b.id_rujukan = r.id; b.catatan = 'NIK terdaftar di ' + (pr ? pr.nama : 'program lain'); } else b.status = 'Terdaftar';
}

/** Satu paket perubahan lintas tabel = satu transaksi: semua tersimpan atau semua batal. */
function simpan_(u, d) {
  var ops = d.ops || [], lk = lingkup_(u), kena = {}, n = 0;
  ops.forEach(function (o) {
    var t = o.t, sk = SKEMA[t]; if (!sk || TOLAK_GENERIK[t]) throw galat_('VALIDASI', 'Tabel tidak bisa ditulis lewat aksi ini.');
    (o.u || []).forEach(function (b0) {
      if (++n > 500) throw galat_('VALIDASI', 'Terlalu banyak baris dalam satu simpan.');
      var b = {}; kolom_(t).forEach(function (c) { if (b0[c.n] !== undefined) b[c.n] = b0[c.n]; });
      if (!/^[A-Za-z0-9_.\-]{1,60}$/.test(b.id || '')) throw galat_('VALIDASI', 'ID tidak valid.');
      var l = DB.ambil(t, b.id); wajib_(u, sk.modul, l ? 'u' : 't');
      var pid = sk.op ? (t === 'program' ? b.id : (l || b).id_program) : ''; if (sk.op && t !== 'program') { if (!DB.ambil('program', pid)) throw galat_('VALIDASI', 'Program tidak ditemukan.'); if (l) delete b.id_program; }
      if (lk && sk.op && !lk[pid]) throw galat_('IZIN', 'Program ini tidak ditugaskan kepada Anda.');
      if (t === 'peserta' && l && b0.id_program && b0.id_program !== l.id_program) { if (!DB.ambil('program', b0.id_program)) throw galat_('VALIDASI', 'Program tujuan tidak ditemukan.'); b.id_program = b0.id_program; b.no = nomorBaru_(b0.id_program); kena[b0.id_program] = 1; }
      if (ATURAN[t]) ATURAN[t](b, l, u);
      var beda = Object.keys(b).filter(function (k) { return k !== 'diubah' && (!l || JSON.stringify(b[k]) !== JSON.stringify(l[k])); }).filter(function (k) { return t !== 'program' || !/^(link|batas|kuota|kunci|status)$/.test(k); });
      if (l) DB.ubah(t, b.id, b); else DB.tambah(t, b);
      /* Hanya perubahan isi yang menandai arsip; SK hanya oleh perubahan yang tercetak di SK. */
      if (pid && beda.length) { kena[pid] = kena[pid] || t; if (/^(program|peserta|unit|jadwal)$/.test(t) && beda.some(function (k) { return t !== 'program' || !/^(ops|tgl_pakaian|tgl_sertifikat|tgl_uang|waktu_serah|tempat_serah|pj_nama|pj_jabatan)$/.test(k); })) kena[pid] = 1; }
    });
    if (o.h && o.h.length) {
      wajib_(u, sk.modul, 'h');
      o.h.forEach(function (id) { var l = DB.ambil(t, id); if (!l) return; if (lk && sk.op && !lk[t === 'program' ? id : l.id_program]) throw galat_('IZIN', 'Program ini tidak ditugaskan kepada Anda.'); if (sk.op && l.id_program) kena[l.id_program] = 1; if (t === 'peran' && (PERAN_AWAL.some(function (p) { return p.id === id; }) || DB.semua('pengguna').some(function (p) { return p.peran === id; }))) throw galat_('VALIDASI', 'Peran bawaan atau yang masih dipakai tidak bisa dihapus.'); });
      if (t === 'proposal') { var fg = DB.cari('foto', function (f) { return o.h.indexOf(f.id_program) > -1; }); buangFoto_(fg); DB.hapus('foto', fg.map(function (f) { return f.id; })); } if (t === 'program') hapusProgram_(o.h); else if (t === 'peserta') o.h.forEach(function (id) { DB.ubah('peserta', id, { status: 'Dihapus', diubah: kini_() }); }); else DB.hapus(t, o.h);
    }
    log_(u, 'simpan ' + sk.sheet, (o.u || []).map(function (x) { return x.id; }).concat(o.h || []).slice(0, 5).join(','), (o.u || []).length + ' disimpan, ' + (o.h || []).length + ' dihapus');
  });
  Object.keys(kena).forEach(function (p) { tandaiBerubah_(p, kena[p] === 1); });
  return { n: n };
}
/* Data berubah: arsip cetak lama perlu dicetak ulang, SK terbit perlu direvisi. */
function tandaiBerubah_(pid, inti) {
  DB.cari('arsip', function (a) { return a.id_program === pid && !a.ulang; }).forEach(function (a) { DB.ubah('arsip', a.id, { ulang: true }); });
  if (inti) DB.cari('sk', function (s) { return s.id_program === pid && s.status === 'Terbit'; }).forEach(function (s) { DB.ubah('sk', s.id, { status: 'Perlu Revisi' }); });
}
/* Banyak peserta sekali kirim: tiap baris dinilai sendiri, yang salah dilaporkan tanpa membatalkan yang lain. */
function simpanPeserta_(u, d) {
  wajib_(u, 'peserta', 't'); var p = DB.ambil('program', d.id_program), lk = lingkup_(u), ok = 0; if (!p) throw galat_('VALIDASI', 'Program tidak ditemukan.'); if (lk && !lk[p.id]) throw galat_('IZIN', 'Program ini tidak ditugaskan kepada Anda.'); if ((d.peserta || []).length > 300) throw galat_('VALIDASI', 'Paling banyak 300 peserta sekali unggah.');
  var hasil = (d.peserta || []).map(function (b0) { var b = { id_program: p.id }; kolom_('peserta').forEach(function (c) { if (b0[c.n] !== undefined && c.n !== 'id_program' && c.n !== 'status') b[c.n] = b0[c.n]; }); if (!/^[A-Za-z0-9_.\-]{1,60}$/.test(b.id || '') || DB.ambil('peserta', b.id)) delete b.id; try { ATURAN.peserta(b, null, u); DB.tambah('peserta', b); ok++; return { nama: b.nama, ok: true, status: b.status }; } catch (e) { if (!e.kode) throw e; return { nama: b.nama, ok: false, pesan: e.message }; } });
  if (ok) { tandaiBerubah_(p.id, true); log_(u, 'unggah peserta', p.id, ok + ' disimpan'); } return { hasil: hasil, ok: ok };
}
/* Reset aplikasi. Proglat, program, unit kompetensi, dan bahan tidak pernah dihapus; akun, peran, dan pengaturan juga tetap. */
var BISA_RESET = ['peserta', 'jadwal', 'nilai', 'foto', 'uang', 'sk', 'arsip', 'proposal', 'alumni', 'periode', 'laporan', 'notif', 'log', 'lpk', 'pejabat', 'instruktur', 'tim', 'hukum'];
function resetData_(u, d) {
  if (d.ketik !== 'HAPUS SEMUA') throw galat_('VALIDASI', 'Ketik HAPUS SEMUA untuk melanjutkan.'); var r = {}, t0 = (d.tabel || []).filter(function (t) { return BISA_RESET.indexOf(t) > -1; }); if (!t0.length) throw galat_('VALIDASI', 'Pilih data yang akan dihapus.');
  t0.forEach(function (t) { var s = DB.semua(t); if (t === 'foto') { s = s.filter(function (f) { return f.kategori !== 'Proposal'; }); buangFoto_(s); } if (t === 'proposal') { var g = DB.cari('foto', function (f) { return f.kategori === 'Proposal'; }); buangFoto_(g); DB.hapus('foto', g.map(function (f) { return f.id; })); } r[t] = s.length; if (s.length) DB.hapus(t, s.map(function (o) { return o.id; })); });
  log_(u, 'reset data aplikasi', '', JSON.stringify(r)); return r;
}
function hapusProgram_(ids) {
  var m = {}; ids.forEach(function (i) { m[i] = 1; }); buangFoto_(DB.cari('foto', function (f) { return m[f.id_program]; }));
  ['peserta', 'unit', 'jadwal', 'nilai', 'bahan', 'foto', 'uang', 'sk', 'arsip'].forEach(function (t) { DB.hapus(t, DB.cari(t, function (o) { return m[o.id_program]; }).map(function (o) { return o.id; })); });
  DB.hapus('program', ids);
}

function putuskanNik_(u, d) {
  wajib_(u, 'nik', 'u'); var p = DB.ambil('peserta', d.id); if (!p || p.status !== 'Menunggu') throw galat_('KONFLIK', 'Data ini sudah diputuskan.');
  DB.ubah('peserta', d.id, { status: d.setuju ? 'Terdaftar' : 'Ditolak', catatan: d.catatan || (d.setuju ? 'Disetujui admin' : 'Ditolak admin'), diubah: kini_() });
  tandaiBerubah_(p.id_program, true); log_(u, d.setuju ? 'setujui NIK' : 'tolak NIK', d.id, d.catatan);
  var pr = DB.ambil('program', p.id_program); if (pr) notif_('NIK_DIPUTUS', pr, { nama: p.nama, keputusan: d.setuju ? 'disetujui' : 'ditolak', catatan: d.catatan || '' });
}
function aksiLink_(u, d) {
  wajib_(u, 'program', 'u'); var p = DB.ambil('program', d.id); if (!p) throw galat_('KONFLIK', 'Program tidak ditemukan.');
  var o = { buka: { link: 'Terbuka' }, tutup: { link: 'Ditutup' }, kunci: { kunci: true }, bukaKunci: { kunci: false }, token: { token: acak_(24) } }[d.op]; 
  if (d.op === 'kirim') { notif_('LINK_LPK', p, {}); return { antre: _NQ }; }
  if (!o) throw galat_('VALIDASI', 'Aksi link tidak dikenal.'); DB.ubah('program', d.id, o); log_(u, 'link ' + d.op, d.id, '');
}
function terbitkanSK_(u, d) {
  wajib_(u, 'sk', 'u'); var s = DB.ambil('sk', d.id); if (!s) throw galat_('KONFLIK', 'SK belum disimpan.');
  if (!String(s.nomor).trim()) throw galat_('VALIDASI', 'Nomor SK wajib diisi sebelum diterbitkan.'); if (!tgl_(s.tgl)) throw galat_('VALIDASI', 'Tanggal ditetapkan wajib diisi.');
  antreanKosong_(s.id_program); DB.ubah('sk', d.id, { status: 'Terbit', oleh: u.id, terbit: kini_(), revisi: s.revisi + 1 }); log_(u, 'terbitkan SK', d.id, s.nomor);
}
function batalSK_(u, d) { if (u.peran !== 'superadmin') throw galat_('IZIN', 'Hanya superadmin yang boleh membatalkan SK terbit.'); DB.ubah('sk', d.id, { status: 'Konsep' }); log_(u, 'batal terbit SK', d.id, ''); }

/* ---------- Alumni (tabel besar, tidak ikut bootstrap) ---------- */
function cariAlumni_(u, d) { wajib_(u, 'peserta', 'l'); var q = String(d.q || '').toLowerCase(), r = DB.cari('alumni', function (a) { return !q || (a.nama + ' ' + a.nik + ' ' + a.pelatihan + ' ' + a.tahun).toLowerCase().indexOf(q) > -1; }), h = Math.max(1, d.hal || 1); return { total: r.length, baris: r.slice((h - 1) * 25, h * 25) }; }
function imporAlumni_(u, d) {
  wajib_(u, 'peserta', 't'); var ada = {}, n = 0, lewat = 0; DB.semua('alumni').forEach(function (a) { ada[a.nik] = 1; });
  (d.baris || []).slice(0, 2000).forEach(function (b) { var nik = String(b.nik || '').replace(/\D/g, ''); if (nik.length !== 16 || ada[nik]) { lewat++; return; } ada[nik] = 1; n++; DB.tambah('alumni', { nik: nik, nama: judul_(b.nama), pelatihan: String(b.pelatihan || ''), tahun: String(b.tahun || ''), sumber: b.sumber || 'Impor', dibuat: kini_() }); });
  log_(u, 'impor alumni', '', n + ' baru'); return { baru: n, lewat: lewat };
}
function hapusAlumni_(u, d) { wajib_(u, 'peserta', 'h'); DB.hapus('alumni', d.ids || []); log_(u, 'hapus alumni', (d.ids || []).length, ''); }
function daftarLog_(u, d) { if (u.peran !== 'superadmin' && !d.tolak) throw galat_('IZIN', 'Hanya superadmin.'); wajib_(u, 'peserta', 'l'); var r = DB.semua('log'); if (d.tolak) r = r.filter(function (x) { return x.aksi === 'tolak alumni'; }); return r.slice(-300).reverse(); }

/* ---------- Akun ---------- */
function masukAkun_(u0, d) {
  var id = String(d.u || '').trim().toLowerCase(), c = CacheService.getScriptCache(), kg = 'gagal_' + id.slice(0, 60), g = Number(c.get(kg) || 0);
  if (g >= 5) throw galat_('AUTH', 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.');
  var a = DB.ambil('pengguna', id);
  if (!a || !a.aktif || !sama_(hash_(d.p || '', a.salt), a.hash)) { c.put(kg, String(g + 1), 600); throw galat_('AUTH', 'Username atau kata sandi salah.'); }
  c.remove(kg); return { token: buatToken_(id), boot: boot_({ id: a.id, nama: a.nama, peran: a.peran, ganti: a.ganti, id_instruktur: a.id_instruktur }) };
}
function setSandi_(id, p, ganti) { if (String(p).length < 8) throw galat_('VALIDASI', 'Kata sandi minimal 8 karakter.'); var s = acak_(20); DB.ubah('pengguna', id, { salt: s, hash: hash_(p, s), ganti: !!ganti }); setProp_('CABUT_' + id, Date.now()); }
function gantiSandi_(u, d) { var a = DB.ambil('pengguna', u.id); if (!sama_(hash_(d.lama || '', a.salt), a.hash)) throw galat_('VALIDASI', 'Kata sandi lama salah.'); if (d.baru === APP.SANDI_AWAL || d.baru === d.lama) throw galat_('VALIDASI', 'Pakai kata sandi yang berbeda.'); setSandi_(u.id, d.baru, false); log_(u, 'ganti sandi', u.id, ''); return { token: buatToken_(u.id) }; }
function simpanPengguna_(u, d) {
  var id = String(d.id || '').trim().toLowerCase(); if (!/^[a-z0-9._]{3,30}$/.test(id)) throw galat_('VALIDASI', 'Username 3 sampai 30 karakter: huruf kecil, angka, titik, garis bawah.');
  if (!DB.ambil('peran', d.peran)) throw galat_('VALIDASI', 'Peran tidak dikenal.'); var b = { nama: d.nama, peran: d.peran, id_instruktur: d.id_instruktur || '', email: d.email || '', hp: hp_(d.hp), aktif: d.aktif !== false }, l = DB.ambil('pengguna', d.lama || id);
  if (l && l.peran === 'superadmin' && (b.peran !== 'superadmin' || !b.aktif) && DB.cari('pengguna', function (x) { return x.peran === 'superadmin' && x.aktif; }).length < 2) throw galat_('VALIDASI', 'Harus ada minimal satu superadmin aktif.');
  if (!l) { b.id = id; DB.tambah('pengguna', b); setSandi_(id, APP.SANDI_AWAL, true); }
  else if (l.id !== id) { if (DB.ambil('pengguna', id)) throw galat_('VALIDASI', 'Username sudah dipakai.'); DB.tambah('pengguna', gabung_(gabung_(l, b), { id: id })); DB.hapus('pengguna', [l.id]); }
  else DB.ubah('pengguna', id, b);
  log_(u, 'simpan pengguna', id, d.peran); return u.id === (d.lama || id) ? { token: buatToken_(id) } : null;
}
function aturUlangSandi_(u, d) { setSandi_(d.id, APP.SANDI_AWAL, true); log_(u, 'atur ulang sandi', d.id, ''); }
function hapusPengguna_(u, d) { if (d.id === u.id) throw galat_('VALIDASI', 'Tidak bisa menghapus akun sendiri.'); DB.hapus('pengguna', [d.id]); log_(u, 'hapus pengguna', d.id, ''); }

/* ---------- Daftar aksi. tulis = memakai kunci & transaksi; publik = tanpa login; super = hanya superadmin ---------- */
var AKSI = {
  /* Dipanggil halaman masuk: tulisan layar dari Studio, sekaligus menyiapkan data di cache. */
  publik: { publik: 1, fn: function () { try { panaskan_(TABEL_BOOT); } catch (e) { /* hanya percepatan */ } return { teks_app: atur_('teks_app') || '' }; } },
  masuk: { publik: 1, fn: masukAkun_ }, keluar: { bebas: 1, fn: function (u) { CacheService.getScriptCache().put('kel_' + u.tk, '1', 21600); } }, gantiSandi: { bebas: 1, tulis: 1, fn: gantiSandi_ },
  bootstrap: { bebas: 1, fn: function (u, d) { return d.rev && d.rev === versi_('data') ? { sama: true } : boot_(u); } },
  simpan: { tulis: 1, fn: simpan_ }, simpanPeserta: { tulis: 1, fn: simpanPeserta_ }, resetData: { tulis: 1, super: 1, fn: resetData_ },
  unggahGambarProposal: { delta: 1, fn: function (u, d) { return unggahGambarProposal_(u, d); } }, putuskanNik: { tulis: 1, fn: putuskanNik_ }, aksiLink: { tulis: 1, fn: aksiLink_ },
  terbitkanSK: { tulis: 1, fn: terbitkanSK_ }, batalTerbitSK: { tulis: 1, fn: batalSK_ },
  cariAlumni: { fn: cariAlumni_ }, imporAlumni: { tulis: 1, fn: imporAlumni_ }, hapusAlumni: { tulis: 1, fn: hapusAlumni_ }, daftarLog: { fn: daftarLog_ },
  simpanPengguna: { tulis: 1, super: 1, fn: simpanPengguna_ }, aturUlangSandi: { tulis: 1, super: 1, fn: aturUlangSandi_ }, hapusPengguna: { tulis: 1, super: 1, fn: hapusPengguna_ },
  portalAmbil: { publik: 1, fn: function (u, d) { return portalAmbil_(d); } }, portalKirim: { publik: 1, tulis: 1, fn: function (u, d) { return portalKirim_(d); } }, portalUbah: { publik: 1, tulis: 1, fn: function (u, d) { return portalUbah_(d); } },
  portalPenanggungJawab: { publik: 1, tulis: 1, fn: function (u, d) { return portalPJ_(d); } }, portalUnggahFoto: { publik: 1, delta: 1, fn: function (u, d) { return portalFoto_(d); } }, portalAmbilFoto: { publik: 1, fn: function (u, d) { return portalAmbilFoto_(d); } },
  unggahFoto: { delta: 1, fn: function (u, d) { return unggahFoto_(u, d); } }, ambilFoto: { fn: function (u, d) { return ambilFoto_(u, d); } }, ubahFoto: { tulis: 1, fn: function (u, d) { return ubahFoto_(u, d); } }, hapusFotoProgram: { tulis: 1, fn: function (u, d) { return hapusFotoProgram_(u, d); } },
  simpanArsip: { delta: 1, fn: function (u, d) { return simpanArsip_(u, d); } },
  mulaiPeriode: { tulis: 1, super: 1, fn: function (u, d) { return mulaiPeriode_(u, d); } }, berkasPeriode: { delta: 1, super: 1, fn: function (u, d) { return berkasPeriode_(u, d); } }, verifikasiPeriode: { tulis: 1, super: 1, fn: function (u, d) { return verifikasiPeriode_(u, d); } }, resetPeriode: { tulis: 1, super: 1, fn: function (u, d) { return resetPeriode_(u, d); } },
  statusRahasia: { super: 1, fn: function () { return statusRahasia_(); } }, simpanRahasia: { super: 1, fn: function (u, d) { return simpanRahasia_(u, d); } },
  daftarNotif: { super: 1, fn: function () { return DB.semua('notif').slice(-200).reverse(); } }, prosesNotif: { fn: function () { return prosesAntrean_(); } }, blast: { tulis: 1, super: 1, fn: function (u, d) { return blast_(u, d); } },
  aiModel: { super: 1, fn: function (u, d) { return aiModel_(d); } }, aiUji: { super: 1, fn: function (u, d) { return aiUji_(d); } }, aiProglat: { fn: function (u, d) { return aiProglat_(u, d); } },
  pindaiMigrasi: { super: 1, fn: function (u, d) { return migrasi_(u, d, true); } }, jalankanMigrasi: { tulis: 1, super: 1, fn: function (u, d) { return migrasi_(u, d, false); } },
  segarkanServer: { super: 1, fn: function () { bersihkanCache(); return true; } }
};

/* ===== Setup.gs ===== */
/* =====================================================================
 *  Setup.gs — jalankan setup() SATU KALI dari editor Apps Script.
 *  Aman dijalankan ulang: tidak menimpa data, sandi, atau kunci yang sudah ada;
 *  hanya menambah sheet atau kolom baru.
 * ===================================================================== */
function skema_(ss) {
  Object.keys(SKEMA).forEach(function (t) {
    var ko = kolom_(t).map(function (c) { return c.n; }), sh = ss.getSheetByName(SKEMA[t].sheet);
    if (!sh) { sh = ss.insertSheet(SKEMA[t].sheet); sh.getRange(1, 1, sh.getMaxRows(), Math.min(ko.length, sh.getMaxColumns())).setNumberFormat('@'); }
    if (ko.length > sh.getMaxColumns()) { var mc = sh.getMaxColumns(); sh.insertColumnsAfter(mc, ko.length - mc); sh.getRange(1, mc + 1, sh.getMaxRows(), ko.length - mc).setNumberFormat('@'); }
    var lama = sh.getLastColumn(); if (lama && ko.length > lama) sh.getRange(1, lama + 1, sh.getMaxRows(), ko.length - lama).setNumberFormat('@');
    sh.getRange(1, 1, 1, ko.length).setValues([ko]).setFontWeight('bold').setBackground('#17334C').setFontColor('#FFFFFF'); sh.setFrozenRows(1);
  });
}
/* Setelah versi baru dipasang: sheet dan kolom baru ditambahkan otomatis sekali. Isi yang sudah ada tidak disentuh. */
function mutakhirkan_() {
  var l = LockService.getScriptLock(); if (!l.tryLock(25000)) throw galat_('SIBUK', 'Server sedang memperbarui database.');
  try { if (PropertiesService.getScriptProperties().getProperty('SKEMA_V') !== APP.VERSI) { skema_(ss_()); SpreadsheetApp.flush(); bersihkanCache(); setProp_('SKEMA_V', APP.VERSI); } else _PROP = null; } finally { l.releaseLock(); }
}
function setup() {
  var P = PropertiesService.getScriptProperties(); _PROP = null;
  if (!prop_('KUNCI_SESI')) setProp_('KUNCI_SESI', acak_(64));
  if (!prop_('ID_FOLDER')) setProp_('ID_FOLDER', DriveApp.createFolder('TMT BBPVP').getId());
  if (!prop_('ID_SS')) { var s = SpreadsheetApp.create('Database Aplikasi TMT BBPVP'); setProp_('ID_SS', s.getId()); try { DriveApp.getFileById(s.getId()).moveTo(DriveApp.getFolderById(prop_('ID_FOLDER'))); } catch (e) { /* tetap di Drive utama */ } }
  var ss = ss_();
  skema_(ss);
  var kosong = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sheet 1'); if (kosong && ss.getSheets().length > 1) ss.deleteSheet(kosong);
  bersihkanCache(); setProp_('SKEMA_V', APP.VERSI);
  kunci_(function () {
    PERAN_AWAL.forEach(function (p) { if (!DB.ambil('peran', p.id)) DB.tambah('peran', p); });
    Object.keys(ATUR_AWAL).forEach(function (k) { if (!DB.ambil('atur', k)) DB.tambah('atur', { id: k, nilai: ATUR_AWAL[k] }); });
    if (!DB.semua('pengguna').length) { DB.tambah('pengguna', { id: 'superadmin', nama: 'Superadmin', peran: 'superadmin', aktif: true }); setSandi_('superadmin', APP.SANDI_AWAL, true); }
    if (!DB.semua('pejabat').length) { DB.tambah('pejabat', { id: 'PJB-KT', nama: 'Fandi Ahmad, S.T.', nip: '19860608 200901 1 001', peran: 'Ketua Tim', jabatan: 'Ketua Tim Penyelenggaraan Pelatihan {skema}', aktif: true }); DB.tambah('pejabat', { id: 'PJB-KO', nama: 'Caroline K. Dewi, B.Eng., M.A.', nip: '19800918 200501 2 002', peran: 'Koordinator', jabatan: 'Koordinator Ketua Tim Penyelenggaraan Pelatihan {skema}', aktif: true }); }
    if (!DB.semua('hukum').length) HUKUM_AWAL_.forEach(function (t, i) { DB.tambah('hukum', { id: 'HKM-' + (i + 1), urut: i + 1, teks: t, aktif: true }); });
    if (!DB.semua('tim').length) TIM_AWAL_.forEach(function (t, i) { DB.tambah('tim', { id: 'TIM-' + (i + 1), urut: i + 1, nama: t[0], nip: t[1], jabatan: t[2], peran: t[3], aktif: true }); });
  });
  var ada = {}; ScriptApp.getProjectTriggers().forEach(function (t) { ada[t.getHandlerFunction()] = 1; });
  if (!ada.pemicuMenit) ScriptApp.newTrigger('pemicuMenit').timeBased().everyMinutes(5).create(); if (!ada.pemicuHarian) ScriptApp.newTrigger('pemicuHarian').timeBased().atHour(7).everyDays(1).create();
  Logger.log('SETUP SELESAI'); Logger.log('Database : ' + ss.getUrl()); Logger.log('Masuk pertama: username superadmin, sandi bawaan ' + APP.SANDI_AWAL + ' (wajib langsung diganti).');
}
/** Bila lupa sandi superadmin: jalankan ini dari editor. Sandi kembali ke bawaan dan wajib diganti. */
function resetSandiSuperadmin() { kunci_(function () { var a = DB.cari('pengguna', function (p) { return p.peran === 'superadmin'; })[0]; setSandi_(a.id, APP.SANDI_AWAL, true); Logger.log('Username: ' + a.id + ' · sandi kembali ke bawaan.'); }); }

var HUKUM_AWAL_ = [
  'Undang – Undang Nomor 13 Tahun 2003 tentang Ketenagakerjaan;',
  'Peraturan Menteri Tenaga Kerja dan Transmigrasi Nomor 8 tahun 2014 tentang Pedoman Penyelenggaraan Pelatihan;',
  'Peraturan Menteri Ketenagakerjaan Nomor 1 Tahun 2024 tentang Perubahan atas Peraturan Menteri Ketenagakerjaan Nomor 1 Tahun 2022 tentang Organisasi dan Tata Kerja Unit Pelaksana Teknis di Kementerian Ketenagakerjaan;',
  'Peraturan Menteri Ketenagakerjaan Nomor 6 Tahun 2025 tentang Penyelenggaraan Pelatihan Vokasi (Berita Negara Republik Indonesia Tahun 2025 Nomor 448);',
  'Peraturan Menteri Ketenagakerjaan Nomor 10 Tahun 2025 tentang Pedoman Penyaluran Bantuan Pemerintah di Lingkungan Kementerian Ketenagakerjaan Tahun Anggaran {tahun} (Berita Negara Republik Indonesia Tahun 2025 Nomor 820);',
  'Surat Keputusan Kuasa Pengguna Anggaran Balai Besar Pelatihan Vokasi dan Produktivitas Medan Nomor {sk_tim} tentang Penunjukan Tim Penyelenggara Kegiatan {skema} ABT Tahun Anggaran {tahun};',
  'Perjanjian Kerja Sama Nomor : {pks_bbpvp} dan Nomor : {pks_lpk} tanggal {tgl_pks} tentang Peningkatan Kompetensi Tenaga Kerja Melalui Penyelenggaraan Pelatihan Kerja Bidang {skema};',
  'Surat Pengesahan Daftar Isian Pelaksanaan Anggaran (DIPA) BBPVP Medan Tahun Anggaran {tahun} Nomor : {dipa_nomor} tanggal {dipa_tgl}.'
];
var TIM_AWAL_ = [
  ["Amran, S.T., M.M.", "19830312 200901 1 014", "Kepala Balai Besar Pelatihan Vokasi dan Produktivitas Medan", "Penasehat"],
  ["Rahmat Parhimpunan Siregar, S.T., M.M.", "19760413 200901 1 005", "Pejabat Pembuat Komitmen", "Penanggung Jawab"],
  ["Caroline K. Dewi, B.Eng., M.A.", "19800918 200501 2 002", "Koordinator Bidang Pelaksanaan Peningkatan Kompetensi Instruktur dan Tenaga Pelatihan, serta Uji Coba Program, Sistem dan Metode Pelatihan Vokasi dan Peningkatan Produktivitas", "Koordinator Tim TMT"],
  ["Fandi Ahmad, S.T.", "19860608 200901 1 001", "Instruktur Ahli Madya Kejuruan Teknik Otomotif (Subkoordinator Bidang Peningkatan Jejaring Pelatihan Vokasi, Pemagangan, dan Produktivitas)", "Ketua Tim"],
  ["Ariq Yuda Pratama, S.Kom.", "20011206 202505 1 001", "Penata Kelola Sistem dan Teknologi Informasi", "Verifikator"],
  ["Sarasmitha Amanda, S.Kom.", "19890608 202421 2 021", "Pranata Komputer Ahli Pertama", "Keuangan"],
  ["Baby Andini, S.Kom", "-", "Pramubakti", "Penyelenggaraan dan Monitoring"],
  ["Cyndi Rahel Hutabarat, S.Psi.", "19930208 202505 2 003", "Konselor SDM", "Penyelenggaraan dan Monitoring"],
  ["Talitha Azura Putri Aulia, S.Kom.", "19981010 202505 2 004", "Penata Kelola Sistem dan Teknologi Informasi", "Penyelenggaraan dan Monitoring"]
];

  return { doPost: typeof doPost === 'function' ? doPost : null, doGet: typeof doGet === 'function' ? doGet : null, setup: typeof setup === 'function' ? setup : null, pemicuMenit: typeof pemicuMenit === 'function' ? pemicuMenit : null, pemicuHarian: typeof pemicuHarian === 'function' ? pemicuHarian : null, resetSandiSuperadmin: typeof resetSandiSuperadmin === 'function' ? resetSandiSuperadmin : null,
    reset: function () { _DB = {}; _PEND = {}; _PROP = null; _VERS = null; _SS = null; _LOG = []; _NQ = 0; _DELTA = {}; } };
};
