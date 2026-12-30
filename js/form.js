/* =====================================================================
 *  form.js — spesifikasi 18 form baku. Satu spesifikasi dipakai untuk pratinjau,
 *  cetak langsung, PDF, Word, dan Excel, jadi bentuknya selalu sama.
 *  Ukuran dalam milimeter, huruf dalam poin, mengikuti templat Excel dan Contoh_SK.docx.
 * ===================================================================== */
(function (w) {
  'use strict';
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HR = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var RM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], URUT = ['', 'PERTAMA', 'KEDUA', 'KETIGA', 'KEEMPAT', 'KELIMA', 'KEENAM'];
  var I = function (s) { return '\u0001' + s + '\u0002'; }, U = function (s) { return '\u0003' + s + '\u0004'; };
  function D(s) { var p = String(s || '').split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function geser(s, n) { var d = D(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  var T = {
    bulan: function (i) { return i === 10 && (w.S && S.atur('ejaan')) === 'nopember' ? 'Nopember' : BLN[i]; },
    hari: function (s) { return s ? HR[D(s).getUTCDay()] : ''; },
    pj: function (s, nol) { if (!s) return ''; var d = D(s), h = d.getUTCDate(); return (nol && h < 10 ? '0' + h : h) + ' ' + T.bulan(d.getUTCMonth()) + ' ' + d.getUTCFullYear(); },
    pd: function (s) { if (!s) return ''; var d = D(s); return d.getUTCDate() + ' ' + T.bulan(d.getUTCMonth()).slice(0, 3) + ' ' + d.getUTCFullYear(); },
    tb: function (s, nol) { return T.pj(s, nol).replace(/ \d{4}$/, ''); },
    rentang: function (a, b) { if (!a) return ''; if (!b || a === b) return T.pj(a); return a.slice(0, 7) === b.slice(0, 7) ? D(a).getUTCDate() + '–' + T.pj(b) : a.slice(0, 4) === b.slice(0, 4) ? T.tb(a) + ' – ' + T.pj(b) : T.pj(a) + ' – ' + T.pj(b); },
    miring: function (s) { return s ? s.slice(8) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : ''; }, D: D, geser: geser, iso: iso, HR: HR, BLN: BLN, RM: RM
  };
  function mingguKe(s) { var d = D(s), o = (D(s.slice(0, 8) + '01').getUTCDay() + 6) % 7; return Math.ceil((d.getUTCDate() + o) / 7); }
  var rp = function (n) { return 'Rp ' + String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }, ribu = function (n) { return rp(n).slice(3); };

  /* ---------- Pola jam ---------- */
  function pola(n) {
    var a = [['8:00', '8:45'], ['8:45', '9:30'], ['9:30', '10:15'], ['i', '10:15', '10:30'], ['10:30', '11:15'], ['11:15', '12:00'], ['i', '12:00', '13:30'], ['13:30', '14:15'], ['14:15', '15:00'], ['15:00', '15:45']];
    return n > 8 ? a.concat([['15:45', '16:30'], ['16:30', '17:15']]) : a;
  }
  /* Hari pelatihan: mulai dari tanggal mulai, lewati libur dan hari yang tidak dipilih. Minggu hanya bila dimasukkan. */
  function hariLatih(p, n) { var r = [], s = p.mulai, lb = p.libur || [], hp = p.hari && p.hari.length ? p.hari : [1, 2, 3, 4, 5, 6], j = 0; if (!s) return r; while (r.length < n && j++ < 400) { var k = D(s).getUTCDay(); if (lb.indexOf(s) < 0 && (k === 0 ? p.minggu : hp.indexOf(k) > -1)) r.push(s); s = geser(s, 1); } return r; }
  function jumlahHari(p) { return Math.max(1, Math.ceil((p.jp || 0) / (p.jp_hari || 8))); }
  function adaMinggu(p) { if (!p.mulai) return false; var q = hariLatih(Object.assign({}, p, { minggu: true }), jumlahHari(p)); return q.some(function (s) { return D(s).getUTCDay() === 0; }); }
  /* Isi otomatis: unit berurutan, porsi teori di awal tiap unit, lanjut di hari yang sama. */
  function susunJadwal(p, unit) {
    var urut = []; unit.forEach(function (u) { var t = Math.round(u.jp * (u.teori || 0) / 100); for (var i = 0; i < u.jp; i++) urut.push({ u: u.id, tp: i < t ? 'T' : 'P', i: u.id_utama || '' }); });
    var n = p.jp_hari || 8, h = hariLatih(p, Math.ceil(urut.length / n)); return h.map(function (s, k) { var a = urut.slice(k * n, k * n + n); while (a.length < n) a.push(null); return { tgl: s, sesi: a }; });
  }
  /* Kode I/P: inisial nama tanpa gelar, paling banyak 3 huruf. */
  function kodeIP(nama, dipakai) { var k = String(nama || '').split(',')[0].replace(/\b(Drs?|Ir|Hj?|Prof|Dra)\.?\s/gi, '').trim().split(/\s+/).slice(0, 3).map(function (x) { return x.charAt(0).toUpperCase(); }).join(''), d = dipakai || [], n = k, i = 2; while (n && d.indexOf(n) > -1) n = k + i++; return n; }

  /* ---------- Data satu program ---------- */
  function data(pid) {
    var t = S.t, p = S.ambil('program', pid); if (!p) return null; var c = { p: p, l: S.ambil('lpk', p.id_lpk) || {}, ops: p.ops || {} };
    var untuk = function (n) { return t[n].filter(function (x) { return x.id_program === pid; }); };
    c.ps = untuk('peserta').filter(function (x) { return x.status === 'Terdaftar'; }).sort(function (a, b) { return a.no - b.no; });
    c.un = untuk('unit').sort(function (a, b) { return a.urut - b.urut; }); c.jd = untuk('jadwal').sort(function (a, b) { return a.tgl < b.tgl ? -1 : 1; }); c.bh = untuk('bahan').sort(function (a, b) { return a.urut - b.urut; });
    c.ft = untuk('foto').sort(function (a, b) { return a.urut - b.urut; }); c.us = untuk('uang'); c.nl = untuk('nilai'); c.sk = untuk('sk')[0];
    c.ins = function (id) { return S.ambil('instruktur', id); }; c.unit = function (id) { return c.un.filter(function (u) { return u.id === id; })[0]; };
    var sk = S.atur('skema') || 'Tailor Made Training', isi = function (s) { return String(s || '').replace(/\{skema\}/g, sk).replace(/\{nama_pelatihan\}/g, p.nama); }, pj = function (id, peran) { return S.ambil('pejabat', id) || t.pejabat.filter(function (x) { return x.peran === peran && x.aktif; })[0] || { nama: '', nip: '', jabatan: '' }; };
    var kt = pj(p.id_ketua, 'Ketua Tim'), ko = pj(p.id_koor, 'Koordinator'); c.ketua = { nama: kt.nama, nip: kt.nip ? 'NIP ' + kt.nip : '', jab: isi(kt.jabatan) }; c.koor = { nama: ko.nama, nip: ko.nip ? 'NIP ' + ko.nip : '', jab: isi(ko.jabatan) };
    c.penjab = penjab(p, c.un); c.lokasi = c.l.singkatan || c.l.nama || ''; c.lokasiP = c.l.nama || ''; c.pjl = p.pj_nama || c.l.ketua || ''; c.pjj = p.pj_jabatan || c.l.jabatan || ('Ketua ' + (c.l.singkatan || c.l.nama || '')); c.kota = p.kota || S.atur('kota_ttd') || 'Medan';
    c.jpUnit = c.un.reduce(function (n, u) { return n + u.jp; }, 0); c.hari = c.jd.length ? c.jd.map(function (j) { return j.tgl; }) : hariLatih(p, jumlahHari(p)); return c;
  }
  function identitas(o) { return !o ? '' : o.tampil === 'Tidak ditampilkan' ? '' : o.tampil === 'NIK' ? (o.nik ? 'NIK ' + o.nik : '') : o.nip ? 'NIP ' + o.nip : ''; }
  /* Penjab: ketikan manual > pilihan program > instruktur utama dengan JP terbanyak. */
  function utamaJP(un) { var m = {}, b = ''; un.forEach(function (u) { if (u.id_utama) m[u.id_utama] = (m[u.id_utama] || 0) + u.jp; }); Object.keys(m).forEach(function (k) { if (!b || m[k] > m[b]) b = k; }); return b; }
  function penjab(p, un) { if (p.penjab_nama) return { nama: p.penjab_nama, nip: p.penjab_nip ? 'NIP ' + p.penjab_nip : '' }; var o = S.ambil('instruktur', p.id_penjab) || S.ambil('pejabat', p.id_penjab) || S.ambil('instruktur', utamaJP(un)); return { nama: o ? o.nama : '', nip: o ? (o.kode !== undefined ? identitas(o) : o.nip ? 'NIP ' + o.nip : '') : '' }; }
  /* Hari berurutan dibagi per lembar: paling banyak 6, dan lembar baru setelah hari Minggu yang dilewati. */
  function perLembar(h) { var r = [], k = []; h.forEach(function (s, i) { var a = h[i - 1], pts = false; if (a) for (var x = geser(a, 1); x < s; x = geser(x, 1)) if (D(x).getUTCDay() === 0) pts = true; if (k.length === 6 || pts) { r.push(k); k = []; } k.push(s); }); if (k.length) r.push(k); return r.length ? r : [[]]; }
  function potong(a, n) { var r = []; for (var i = 0; i < Math.max(1, a.length); i += n) r.push(a.slice(i, i + n)); return r; }
  function bulanDari(h) { var m = {}; h.forEach(function (s) { (m[s.slice(0, 7)] = m[s.slice(0, 7)] || []).push(s); }); return Object.keys(m).sort().map(function (k) { return { k: k, h: m[k], nama: T.bulan(+k.slice(5) - 1), th: k.slice(0, 4) }; }); }

  /* ---------- Pembuat blok ---------- */
  function tabel(kol, baris, o) { return Object.assign({ j: 'tabel', kol: kol, baris: baris, fs: 7 }, o || {}); }
  function br(h, sel) { return { h: h, sel: sel }; }
  function skala(k, lebar) { var t = k.reduce(function (a, b) { return a + b; }, 0); return k.map(function (x) { return x / t * lebar; }); }
  function info(rows, o) { return Object.assign({ j: 'info', rows: rows, fs: 7, lw: 30, vw: 80 }, o || {}); }
  function bar(t, fs, h, mt) { return { j: 'bar', t: t, fs: fs || 8.5, h: h || 4.6, mt: mt || 2 }; }
  var KOPA = ['BALAI BESAR PELATIHAN VOKASI DAN PRODUKTIVITAS (BBPVP)', 'MEDAN'], KOPN = ['BALAI BESAR PELATIHAN VOKASI', 'DAN PRODUKTIVITAS (BBPVP)', 'MEDAN'];
  function kop(teks, tinggi, fs, o) { return Object.assign({ j: 'kop', logo: 'logo', teks: teks, tinggi: tinggi, fs: fs }, o || {}); }
  function ttd(c, o) {
    o = Object.assign({ w: [44, 44, 48], h: 18, fs: 6.8, mt: 3, rata: 'kanan', mr: 6 }, o || {}); var pj = U(c.penjab.nama) + (c.penjab.nip ? '\n' + c.penjab.nip : '');
    return tabel(o.w, [br(4.4, ['Disiapkan', 'Diperiksa', 'Disahkan'].map(function (x) { return { t: x, a: 'c' }; })), br(o.h, ['Penjab Kelas', c.ketua.jab, c.koor.jab].map(function (x) { return { t: x, a: 'c', va: 't' }; })), br(7.4, [pj, U(c.ketua.nama) + '\n' + c.ketua.nip, U(c.koor.nama) + '\n' + c.koor.nip].map(function (x) { return { t: x, a: 'c', va: 'b' }; }))], { fs: o.fs, mt: o.mt, rata: o.rata, mr: o.mr });
  }
  function nama(c, kode, s) { return ((c.ops.nama || {})[kode] === 'tulis') ? '' : s; }
  var L = [297, 210], P = [210, 297], LG = [356, 216];
  var isiL = function (k) { return k[0] - 25.4; };   // lebar isi di dalam bingkai ganda
  function kosong(n) { var r = []; while (n-- > 0) r.push(''); return r; }

  /* ---------- 18 form ---------- */
  var F = {};
  F.F01 = function (c) {
    var W = isiL(L), kol = skala([4.27, 33.27, 20.09, 32.54, 38.73, 68.73, 26.09, 32.27, 25.27], W), hal = potong(c.ps, 16), o = c.ops, f = S.form('F01');
    return hal.map(function (ps, n) {
      var rows = [br(9, ['NO', 'NAMA', '', 'TEMPAT/ TANGGAL LAHIR', 'INSTANSI', 'ALAMAT', 'NIK', 'E-MAIL', 'NO. TELEPON'].map(function (t) { return { t: t, a: 'c', b: 1, satu: t === 'NO' }; }))];
      for (var i = 0; i < 16; i++) { var p = ps[i]; rows.push(br(5.4, p ? [{ t: n * 16 + i + 1, a: 'c' }, nama(c, 'F01', p.nama), p.jk === 'L' ? 'Laki-laki' : 'Perempuan', p.tempat_lahir + (p.tgl_lahir ? ', ' + T.pj(p.tgl_lahir) : ''), p.instansi || c.lokasi, p.alamat, p.nik, p.email, { t: p.hp, a: 'r' }].map(satu) : [{ t: n * 16 + i + 1, a: 'c' }].concat(kosong(8)))); }
      return { kertas: L, blok: [
        { j: 'dua', kiri: [kop(['BALAI BESAR PELATIHAN', 'VOKASI DAN PRODUKTIVITAS', '(BBPVP) MEDAN'], 13, 7.5)], kanan: [tabel([34, 28], [br(4.4, [{ t: f.kode_dok || 'MDN/PNY/FM/13-11', a: 'c', b: 1 }, { t: 'Hal : ' + (n + 1) + ' dari ' + hal.length, a: 'c' }]), br(4.4, [{ t: 'No Terbit', a: 'c' }, { t: 'Tanggal terbit :', a: 'c' }]), br(4.4, [{ t: f.terbit || 'A', a: 'c' }, { t: f.tgl_terbit ? T.pj(f.tgl_terbit) : '', a: 'c' }])], { fs: 7, polos: 1, rata: 'kanan' })], lk: W - 64 },
        bar('NOMINATIF PESERTA', 9, 4.4), info([['NAMA PELATIHAN', c.p.nama], ['WAKTU PELAKSANAAN', T.pj(c.p.mulai) + ' - ' + T.pj(c.p.selesai)], ['JUMLAH JAM PELATIHAN', c.p.jp + ' JP'], ['LOKASI', c.lokasi]], { fs: 7.5, lw: 72, b: 1, mt: 3, ml: 6, vw: 120 }),
        tabel(kol, rows, { fs: 6.6, mt: 3 })].concat(o.f01_lokasi === false ? [] : [{ j: 'teks', t: c.kota + ', ' + T.pj(o.f01_tgl || c.p.mulai), fs: 7, a: 'r', mt: 2.5, mr: 30 }], o.f01_ttd === false ? [] : [ttd(c, { w: [42, 40, 42], h: 15, fs: 6.8, mt: 1.2, mr: 30 })]) };
    });
  };
  function satu(x) { return x && x.t !== undefined ? Object.assign({ satu: 1 }, x) : { t: x, satu: 1 }; }
  F.F02 = function (c) {
    var W = isiL(LG), kol = skala([6, 24, 11.66, 11.66, 11.66, 11.66, 11.66, 11.66], W), r = [];
    perLembar(c.hari).forEach(function (h) { potong(c.ps, 16).forEach(function (ps, n) {
      var k = h[0] ? mingguKe(h[0]) : 0, sl = h.concat(kosong(6 - h.length)), rows = [br(5, [{ t: 'NO', rs: 3, a: 'c', b: 1 }, { t: 'NAMA', rs: 3, a: 'c', b: 1 }, { t: 'TANDA TANGAN', cs: 6, a: 'c', b: 1 }]), br(4.4, sl.map(function (s) { return { t: T.hari(s), a: 'c', b: 1 }; })), br(4.4, sl.map(function (s) { return { t: T.pj(s, 1), a: 'c', b: 1, fs: 6.5 }; }))];
      for (var i = 0; i < 16; i++) rows.push(br(6.7, [{ t: n * 16 + i + 1, a: 'c' }, { t: ps[i] ? nama(c, 'F02', ps[i].nama) : '', satu: 1, va: 'b' }].concat(kosong(6))));
      r.push({ kertas: LG, blok: [kop(KOPN, 11, 6.5), bar('DAFTAR HADIR PESERTA DAN TANDA TERIMA KONSUMSI', 8.5, 4.6), info([['MINGGU', k ? RM[k] + ' (' + URUT[k] + ')' : ''], ['BULAN', h[0] ? T.pj(h[0]).replace(/^\d+ /, '') : ''], ['WAKTU', h[0] ? T.tb(h[0], 1) + ' - ' + T.pj(h[h.length - 1], 1) : ''], ['TEMPAT', c.lokasi], ['JENIS PELATIHAN', c.p.nama]], { fs: 6.8, lw: 26, b: 1, garis: 1, vw: 70, mt: 1.5 }), tabel(kol, rows, { fs: 7, mt: 2.5 }), ttd(c, { h: 12, fs: 6.5, mt: 2.5, mr: 10 })] }); }); });
    return r;
  };
  F.F03 = function (c) {
    var kol = skala([11, 33, 18, 18, 20], isiL(P)), p = c.p, tg = p.tgl_sertifikat || p.selesai;
    return potong(c.ps, 16).map(function (ps, n) { var rows = [br(7, [{ t: 'NO', a: 'c', b: 1 }, { t: 'NAMA', a: 'c', b: 1 }, { t: 'TANDA TANGAN', cs: 2, a: 'c', b: 1 }, { t: 'KETERANGAN', a: 'c', b: 1 }])]; for (var i = 0; i < 16; i++) { var k = n * 16 + i + 1; rows.push(br(10, [{ t: k, a: 'c' }, { t: ps[i] ? nama(c, 'F03', ps[i].nama) : '' }, { t: k % 2 ? k + '.' : '', va: 't', fs: 6 }, { t: k % 2 ? '' : k + '.', va: 't', fs: 6 }, ''])); }
      return { kertas: P, blok: [kop(KOPN, 11, 6.5), bar('TANDA TERIMA SERTIFIKAT', 8.5, 4.6, 2.5), info([['HARI', T.hari(tg)], ['TANGGAL', T.pj(tg, 1)], ['WAKTU', p.waktu_serah], ['TEMPAT', p.tempat_serah || c.lokasi], ['JENIS PELATIHAN', p.nama]], { fs: 7, lw: 26, b: 1, garis: 1, vw: 60, mt: 2 }), tabel(kol, rows, { fs: 7, mt: 3 }), ttd(c, { w: [44, 40, 46], h: 18, fs: 6.5, mt: 4, rata: 'tengah' })] }; });
  };
  F.F04 = function (c) {
    var kol = skala([8, 30, 30, 8, 8], isiL(P)), g = {}, sel = []; c.bh.forEach(function (b) { var k = b.kelompok || 'Bahan Habis Pakai'; (g[k] = g[k] || []).push(b); });
    Object.keys(g).forEach(function (k, i) { sel.push([{ t: RM[i + 1] || i + 1, a: 'c', b: 1 }, { t: k, cs: 4, b: 1 }]); g[k].forEach(function (b, n) { sel.push([{ t: n + 1, a: 'c' }, b.nama, { t: b.spek, a: 'c' }, { t: ang(b.volume), a: 'c' }, { t: b.satuan, a: 'c' }]); }); });
    return potong(sel, 34).map(function (s) { return { kertas: P, blok: [{ j: 'spasi', h: 5 }, tabel(kol, [br(13, [{ t: 'NO.', a: 'c', b: 1 }, { t: 'NAMA BAHAN / BARANG', a: 'c', b: 1 }, { t: 'SPESIFIKASI', a: 'c', b: 1 }, { t: 'VOLUME', cs: 2, a: 'c', b: 1 }]), br(4, [1, 2, 3].map(function (x) { return { t: x, a: 'c', fs: 6 }; }).concat({ t: 4, cs: 2, a: 'c', fs: 6 }))].concat(s.map(function (x) { return br(6.6, x); })), { fs: 7.5 })] }; });
  };
  function ang(n) { return n === '' || n === undefined || n === null ? '' : String(n).replace('.', ','); }
  F.F05 = function (c) {
    var W = isiL(L), kol = skala([2.4, 11, 4, 5, 14].concat(Array(31).fill(1.85), [3.6, 3.2, 2.6]), W), r = [], bl = bulanDari(c.hari);
    bl.forEach(function (m, mi) { potong(c.bh, 13).forEach(function (bs, n) {
      var rows = [br(5, [{ t: 'No', rs: 2, a: 'c' }, { t: 'NAMA BAHAN', rs: 2, a: 'c' }, { t: 'JUMLAH BAHAN', cs: 2, rs: 2, a: 'c' }, { t: 'UKURAN MERK/TYPE', rs: 2, a: 'c' }, { t: 'TANGGAL', cs: 31, a: 'c' }, { t: 'JUMLAH', rs: 2, a: 'c', satu: 1 }, { t: 'SISA', rs: 2, a: 'c' }, { t: 'KET', rs: 2, a: 'c' }]), br(4.2, Array(31).fill(0).map(function (_, i) { return { t: i + 1, a: 'c', fs: 5.4 }; }))];
      bs.forEach(function (b, i) { var pk = b.pakai || {}, hr = pk.tgl || c.hari, jml = pk.jumlah === undefined || pk.jumlah === '' ? b.volume : +pk.jumlah, akhir = mi === bl.length - 1, tg = []; for (var d = 1; d <= 31; d++) tg.push({ t: hr.indexOf(m.k + '-' + (d < 10 ? '0' : '') + d) > -1 ? '√' : '', a: 'c' }); rows.push(br(7.6, [{ t: n * 13 + i + 1, a: 'c' }, b.nama, { t: ang(b.volume), a: 'c' }, { t: b.satuan, a: 'c' }, { t: b.spek, a: 'c' }].concat(tg, [{ t: akhir ? ang(jml) : '', a: 'c' }, { t: akhir ? ang(Math.round((b.volume - jml) * 100) / 100) : '', a: 'c' }, b.ket]))); });
      r.push({ kertas: L, blok: [kop([], 13, 7), bar('DAFTAR PEMAKAIAN BAHAN LATIHAN', 8.5, 4.4, 1), info([['KEJURUAN', c.p.kejuruan], ['NAMA PELATIHAN', c.p.nama], ['PROGRAM PELATIHAN', c.p.program || c.p.nama], ['JUMLAH JAM', c.p.jp + ' JP'], ['JUMLAH PESERTA', c.ps.length + ' Orang'], ['BULAN', m.nama], ['TAHUN', m.th]], { fs: 6.8, lw: 32, mt: 2, ml: 5 }), tabel(kol, rows, { fs: 6.4, mt: 2.5 }), { j: 'teks', t: 'Disiapkan Oleh\nPenjab Kelas\n\n\n\n' + U(c.penjab.nama), fs: 6.8, a: 'c', mt: 4, kotak: 60, rata: 'kanan', mr: 16 }] }); }); });
    return r;
  };
  F.F06 = function (c) {
    var kol = skala([7, 27, 16, 36, 7, 7], isiL(P)), ab = '#D9D9D9', g = potong(c.un, 11);
    return g.map(function (us, n) { return { kertas: P, blok: [info([['Nama Pelatihan', c.p.nama], ['Program Pelatihan', c.p.program || c.p.nama], ['Jumlah Jam Pelatihan', c.p.jp + ' JP'], ['Jumlah Peserta', c.ps.length + ' Orang'], ['Kejuruan', c.p.kejuruan], ['Tahun', String(c.p.mulai).slice(0, 4)]], { fs: 7.5, lw: 34, mt: 2, ml: 2 }), { j: 'teks', t: 'UNIT KOMPETENSI', b: 1, a: 'c', fs: 8.5, mt: 4 },
      tabel(kol, [br(12, [{ t: 'No.', a: 'c', bg: ab }, { t: 'Instruktur Utama', a: 'c', bg: ab }, { t: 'Instruktur Pendamping/ Pengganti', a: 'c', bg: ab }, { t: 'Unit Kompetensi', a: 'c', bg: ab }, { t: 'Lama Pelatihan', cs: 2, a: 'c', bg: ab }]), br(4, [1, 2, 3, 4].map(function (x) { return { t: x, a: 'c', fs: 6, bg: ab }; }).concat({ t: 5, cs: 2, a: 'c', fs: 6, bg: ab }))].concat(us.map(function (u, i) { return br(15, [{ t: n * 11 + i + 1, a: 'c' }, (c.ins(u.id_utama) || {}).nama || '', (c.ins(u.id_damping) || {}).nama || '', { t: u.judul + (u.kode ? ' / ' + u.kode : ''), serif: 1 }, { t: u.jp, a: 'c' }, { t: 'JP', a: 'c' }]); }), n === g.length - 1 ? [br(6, [{ t: 'Total', cs: 4, a: 'c' }, { t: c.jpUnit, a: 'c', b: 1 }, { t: 'JP', a: 'c' }])] : []), { fs: 7.2, mt: 3 })] }; });
  };
  F.F07 = function (c) {
    var W = isiL(L), n = c.p.jp_hari || 8, kol = skala([2.4, 3, 1.2, 3].concat([].concat.apply([], Array(6).fill([10.6, 2.3, 2.4]))), W), m = {}; c.jd.forEach(function (j) { m[j.tgl] = j.sesi || []; }); var bg = '#FBE4D5';
    return perLembar(c.hari).map(function (h) {
      var sl = h.concat(kosong(6 - h.length)), rows = [br(4.6, [{ t: 'NO', rs: 3, a: 'c', b: 1 }, { t: 'WAKTU', cs: 3, rs: 3, a: 'c', b: 1 }].concat(sl.map(function (s) { return { t: s ? T.hari(s).toUpperCase() + ',' : '', cs: 3, a: 'c', b: 1 }; }))), br(4.6, sl.map(function (s) { return { t: s ? I(T.pj(s, 1)) : '', cs: 3, a: 'c', b: 1 }; })), br(5, [].concat.apply([], Array(6).fill([{ t: 'UNIT KOMPETENSI', a: 'c', b: 1, fs: 5.8 }, { t: 'T/P', a: 'c', b: 1, fs: 5.4 }, { t: 'I/P', a: 'c', b: 1, fs: 5.4 }])))], no = 0, rek = {};
      pola(n).forEach(function (s) { if (s[0] === 'i') { rows.push(br(5, ['', { t: s[1], a: 'c' }, { t: '-', a: 'c' }, { t: s[2], a: 'c' }, { t: '', cs: 18, bg: bg }])); return; }
        var cs = [{ t: no + 1, a: 'c' }, { t: s[0], a: 'c' }, { t: '-', a: 'c' }, { t: s[1], a: 'c' }]; sl.forEach(function (d) { var x = d && (m[d] || [])[no], u = x && c.unit(x.u), it = x && c.ins(x.i); if (u) { if (it) { rek[x.i] = rek[x.i] || { T: 0, P: 0 }; rek[x.i][x.tp]++; } cs.push({ t: u.judul, fs: 5.2, min: 3.6 }, { t: x.tp, a: 'c' }, { t: it ? it.kode : '', a: 'c', satu: 1 }); } else cs.push('', '', ''); }); rows.push(br(n > 8 ? 7.1 : 9, cs)); no++; });
      var ks = Object.keys(rek), tot = ks.reduce(function (a, k) { return a + rek[k].T + rek[k].P; }, 0), k = h[0] ? mingguKe(h[0]) : 0;
      return { kertas: L, blok: [kop(KOPA, 12, 7), bar('JADWAL PELATIHAN', 8, 4, 1.5), { j: 'dua', lk: W * .66, mt: 1.5, kiri: [info([['Nama Pelatihan', c.p.nama], ['Program Pelatihan', c.p.program || c.p.nama], ['Tanggal Pelaksanaan', h[0] ? T.pj(h[0], 1) + '   s.d   ' + T.pj(h[h.length - 1], 1) : ''], ['Jumlah Jam Pelatihan', c.p.jp + ' JP'], ['Jumlah Peserta', c.ps.length + ' Orang'], ['Kejuruan', c.p.kejuruan]], { fs: 6.8, lw: 30, ml: 2 })], kanan: [info([['Minggu ke-', RM[k]], ['Bulan', h[0] ? T.bulan(+h[0].slice(5, 7) - 1) : ''], ['Tahun', h[0] ? h[0].slice(0, 4) : '']], { fs: 6.8, lw: 24, vw: 40 })] },
        tabel(kol, rows, { fs: 6.3, mt: 1.5 }),
        { j: 'dua', lk: W * .36, mt: 2, kiri: [tabel([9, 37, 8, 8], [br(4.4, [{ t: 'I/P', a: 'c' }, { t: 'INSTRUKTUR/ PENGAJAR', a: 'c' }, { t: 'T', a: 'c' }, { t: 'P', a: 'c' }])].concat(ks.map(function (x) { return br(4.4, [{ t: c.ins(x).kode, a: 'c' }, satu(c.ins(x).nama), { t: rek[x].T, a: 'c' }, { t: rek[x].P, a: 'c' }]); }), [br(4.4, [{ t: 'TOTAL', cs: 2, a: 'c' }, { t: tot || '', cs: 2, a: 'c' }])]), { fs: 6.3 }), { j: 'teks', t: 'Ket:  T (Teori)\n         P (Praktek)', fs: 6.5, mt: 1 }],
          kanan: [{ j: 'dua', lk: W * .34, kiri: [{ j: 'teks', t: c.kota + ', ' + T.pj(h[0], 1) + '\nMengetahui :', fs: 6.5 }, { j: 'teks', t: c.koor.jab + (n > 8 ? '\n\n\n' : '\n\n\n\n') + U(c.koor.nama) + '\n' + c.koor.nip, fs: 6.5, a: 'c', mt: 1, kotak: 74 }], kanan: [{ j: 'teks', t: '\n\n\nPenjab Kelas' + (n > 8 ? '\n\n\n\n' : '\n\n\n\n\n') + c.penjab.nama + (c.penjab.nip ? '\n' + c.penjab.nip : ''), fs: 6.5, a: 'c', kotak: 50 }] }] }] };
    });
  };
  F.F08 = function (c) {
    var W = isiL(L), kol = skala([3, 17, 7, 10, 4, 1.6, 4.4, 37, 6, 10], W), m = {}; c.jd.forEach(function (j) { m[j.tgl] = j.sesi || []; }); var pl = pola(c.p.jp_hari || 8).filter(function (x) { return x[0] !== 'i'; });
    return perLembar(c.hari).map(function (h) {
      var rows = [br(7, [{ t: 'No', a: 'c', b: 1 }, { t: 'Nama Instruktur / Pengajar', a: 'c', b: 1 }, { t: 'Hari', a: 'c', b: 1 }, { t: 'Tanggal', a: 'c', b: 1 }, { t: 'Waktu', cs: 3, a: 'c', b: 1 }, { t: 'Kode Unit / Unit Kompetensi', a: 'c', b: 1 }, { t: 'Jumlah JP', a: 'c', b: 1 }, { t: 'Tanda Tangan', a: 'c', b: 1 }])], no = 0, data_ = [];
      h.forEach(function (d) { var g = {}; (m[d] || []).forEach(function (x, i) { if (!x || !c.unit(x.u)) return; var k = x.i || '-'; g[k] = g[k] || { u: [], a: i, z: i, n: 0 }; if (g[k].u.indexOf(x.u) < 0) g[k].u.push(x.u); g[k].z = i; g[k].n++; }); Object.keys(g).forEach(function (k) { data_.push([d, k, g[k]]); }); });
      var tg = Math.min(13, 78 / Math.max(6, data_.length)); data_.forEach(function (x) { rows.push(br(tg, [{ t: ++no, a: 'c' }, (c.ins(x[1]) || {}).nama || '', { t: T.hari(x[0]), a: 'c' }, { t: T.pj(x[0], 1), a: 'c' }, { t: pl[x[2].a][0], a: 'c' }, { t: '-', a: 'c' }, { t: pl[x[2].z][1], a: 'c' }, { t: x[2].u.map(function (u) { u = c.unit(u); return (u.kode ? u.kode + ' - ' : '') + u.judul; }).join('\n'), fs: 6.3 }, { t: x[2].n + ' JP', a: 'c' }, ''])); }); while (no < 6 && !data_.length) rows.push(br(13, [{ t: ++no, a: 'c' }].concat(kosong(9)))); var k = h[0] ? mingguKe(h[0]) : 0;
      return { kertas: L, blok: [kop(KOPA, 14, 7.5), bar('DAFTAR HADIR INSTRUKTUR', 8.5, 4.4), info([['Kejuruan', c.p.kejuruan], ['Nama Pelatihan', c.p.nama], ['Tanggal', h[0] ? T.pj(h[0], 1) + '   s.d   ' + T.pj(h[h.length - 1], 1) : ''], ['Minggu Ke-', RM[k]], ['Bulan', h[0] ? T.bulan(+h[0].slice(5, 7) - 1) : ''], ['Tahun', h[0] ? h[0].slice(0, 4) : '']], { fs: 7.2, lw: 26, mt: 3 }), tabel(kol, rows, { fs: 7, mt: 3 }), ttd(c, { w: [44, 50, 52], h: 16, mt: 4, mr: 8 })] };
    });
  };
  F.F09 = function (c) {
    var W = isiL(L), kol = skala([2.6, 12, 13].concat(Array(31).fill(1.78), [2.3, 2.3, 2.6, 2.8, 5.5]), W), sbi = 0, r = [];
    bulanDari(c.hari).forEach(function (m) {
      var per = {}, urut = []; c.jd.filter(function (j) { return j.tgl.slice(0, 7) === m.k; }).forEach(function (j) { (j.sesi || []).forEach(function (x) { if (!x || !c.unit(x.u)) return; var k = x.u + '|' + x.i; if (!per[k]) { per[k] = {}; urut.push(k); } var d = +j.tgl.slice(8); per[k][d] = (per[k][d] || 0) + 1; }); });
      urut.sort(function (a, b) { return c.unit(a.split('|')[0]).urut - c.unit(b.split('|')[0]).urut; });
      potong(urut, 6).forEach(function (us, n) {
        var rows = [br(5, [{ t: 'No.', rs: 2, a: 'c', b: 1 }, { t: 'Nama Instruktur', rs: 2, a: 'c', b: 1 }, { t: 'Kode Unit / Unit Kompetensi (Mata Latihan)', rs: 2, a: 'c', b: 1 }, { t: 'Pelaksanaan Jam Latihan pada Bulan ' + m.nama, cs: 31, a: 'c', b: 1 }, { t: 'Jumlah Jam Latihan', cs: 4, a: 'c', b: 1 }, { t: 'Ket', rs: 2, a: 'c', b: 1 }]), br(4.4, Array(31).fill(0).map(function (_, i) { return { t: i + 1, a: 'c', b: 1, fs: 5.2 }; }).concat(['BL', 'BI', 'SBI', 'SISA'].map(function (x) { return { t: x, a: 'c', b: 1, fs: 5.4 }; })))];
        us.forEach(function (k, i) { var u = c.unit(k.split('|')[0]), g = per[k], bi = 0, tg = []; for (var d = 1; d <= 31; d++) { bi += g[d] || 0; tg.push({ t: g[d] || '', a: 'c' }); } var bl = sbi; sbi += bi; rows.push(br(14, [{ t: n * 6 + i + 1, a: 'c' }, (c.ins(k.split('|')[1]) || {}).nama || '', { t: (u.kode ? u.kode + '-' : '') + u.judul, fs: 5.8, min: 4 }].concat(tg, [bl, bi, sbi, c.p.jp - sbi].map(function (x) { return { t: x, a: 'c' }; }), ['']))); });
        r.push({ kertas: L, blok: [kop(KOPA, 13, 7.5), bar('DAFTAR JAM MENGAJAR INSTRUKTUR', 8.5, 4.4), info([['KEJURUAN', c.p.kejuruan], ['NAMA PELATIHAN', c.p.nama], ['JUMLAH JAM', c.p.jp + ' JP'], ['JUMLAH PESERTA', c.ps.length + ' Orang'], ['BULAN', m.nama], ['TAHUN', m.th]], { fs: 6.8, lw: 30, mt: 2.5, ml: 6 }), tabel(kol, rows, { fs: 6.2, mt: 2.5 }), { j: 'dua', lk: W * .4, mt: 2.5, kiri: [{ j: 'teks', t: 'Keterangan :\nBL   = Bulan Lalu\nBI    = Bulan Ini\nSBI = Sampai Bulan Ini', fs: 6.2 }], kanan: [ttd(c, { w: [44, 44, 50], h: 13, fs: 6.4, mt: 0, mr: 2 })] }] });
      });
    });
    return r;
  };
  /* Nilai satu peserta: teks L/B/- per KUK. Kosong berarti belum dinilai. */
  function daftarKuk(u) { var r = []; (u.elemen || []).forEach(function (e, i) { var k = e.kuk && e.kuk.length ? e.kuk : ['']; k.forEach(function (x, j) { r.push({ e: i + 1, k: e.kuk && e.kuk.length ? (i + 1) + '.' + (j + 1) : '', t: x }); }); }); return r; }
  function hasil(s, n) { s = s || ''; if (s.replace(/-/g, '').length < n || !n) return ''; return s.slice(0, n).indexOf('B') > -1 ? 'BL' : 'L'; }
  F.F10 = function (c, o) {
    var W = isiL(L), r = []; c.un.forEach(function (u) {
      if (o && o.unit && o.unit !== u.id) return; var ku = daftarKuk(u), nl = c.nl.filter(function (x) { return x.id_unit === u.id; })[0], v = nl && nl.bl || {}, hh = c.jd.filter(function (j) { return (j.sesi || []).some(function (x) { return x && x.u === u.id; }); }).pop(), tg = hh ? hh.tgl : c.p.selesai;
      potong(ku, 24).forEach(function (kk, kn) { potong(c.ps, 16).forEach(function (ps, n) {
        var m = Math.max(1, kk.length), kol = skala([3, 18].concat(Array(m).fill(74 / m), [5]), W), h1 = [{ t: 'No', rs: 2, a: 'c', b: 1 }, { t: 'Nama Peserta', rs: 2, a: 'c', b: 1 }], g = {}; kk.forEach(function (x) { g[x.e] = (g[x.e] || 0) + 1; }); Object.keys(g).forEach(function (e) { h1.push({ t: 'Elemen Kompetensi ' + e, cs: g[e], a: 'c', b: 1 }); }); if (!kk.length) h1.push(''); h1.push({ t: 'Hasil Akhir', a: 'c', b: 1 });
        var rows = [br(5.4, h1), br(5, (kk.length ? kk.map(function (x) { return { t: x.k ? 'KUK ' + x.k : '', a: 'c', b: 1, fs: 5 }; }) : ['']).concat({ t: 'L/BL', a: 'c', b: 1 }))];
        for (var i = 0; i < 16; i++) { var p = ps[i], s = p && v[p.id] || ''; rows.push(br(7.4, [{ t: n * 16 + i + 1, a: 'c' }, satu(p ? nama(c, 'F10', p.nama) : '')].concat(kk.length ? kk.map(function (_, j) { var x = s[kn * 24 + j]; return { t: x === 'L' ? 'L' : x === 'B' ? 'BL' : '', a: 'c' }; }) : [''], [{ t: p ? hasil(s, ku.length) : '', a: 'c', b: 1 }]))); }
        r.push({ kertas: L, unit: u.id, blok: [kop(KOPA, 13, 9, { tipis: 1 }), bar('PENILAIAN PELATIHAN BERBASIS KOMPETENSI', 7.5, 4, 1.5), info([['Program Pelatihan', c.p.nama], ['Unit Kompetensi', u.judul + (u.kode ? ' / ' + u.kode : '')]], { fs: 6.8, lw: 40, b: 1, mt: 2, ml: 6, vw: 200 }), tabel(kol, rows, { fs: 6.2, mt: 2 }), { j: 'dua', lk: W * .5, mt: 1.5, kiri: [{ j: 'teks', t: 'Catatan :', fs: 6.8 }], kanan: [{ j: 'teks', t: c.kota + ', ' + T.pj(tg, 1) + '\nPenjab\n\n\n' + c.penjab.nama + (c.penjab.nip ? '\n' + c.penjab.nip : ''), fs: 6.8, a: 'c', kotak: 70 }] }] }); }); });
    });
    return r;
  };
  function kepalaLap(c, judul) { return [{ j: 'gambar', src: 'kopc', w: 96, h: 15.3, garis: 1 }, info([['Lokasi', c.lokasiP], ['Kejuruan', c.p.kejuruan], ['Program Pelatihan', c.p.program || c.p.nama]], { fs: 7, lw: 28, mt: 3, ml: 6 }), bar(judul, 7.5, 4.2, 2.5)]; }
  function pjLap(c, lb, mt) { return { j: 'teks', t: (lb || 'Penanggung Jawab') + '\n' + c.pjj + '\n\n\n\n\n' + c.pjl, fs: 7, a: 'c', mt: mt || 3, kotak: 64, rata: 'kanan', mr: 14 }; }
  F.F11 = function (c) { var kol = skala([7, 60, 33], isiL(P)), tg = c.p.tgl_pakaian || c.p.mulai; return potong(c.ps, 16).map(function (ps, n) { var rows = [br(4.4, [{ t: 'NO', rs: 2, a: 'c', b: 1 }, { t: 'NAMA PESERTA', rs: 2, a: 'c', b: 1 }, { t: 'TANGGAL', a: 'c', b: 1 }]), br(4.4, [{ t: T.hari(tg) + ', ' + T.pj(tg, 1), a: 'c', fs: 6.5 }])]; for (var i = 0; i < 16; i++) rows.push(br(10.2, [{ t: n * 16 + i + 1, a: 'c' }, ps[i] ? nama(c, 'F11', ps[i].nama) : '', ''])); return { kertas: P, blok: kepalaLap(c, 'TANDA TERIMA PAKAIAN PESERTA').concat(tabel(kol, rows, { fs: 7, mt: 2.5 }), pjLap(c, 'Penanggungjawab')) }; }); };
  function foto8(c, kat, judul) {
    var W = isiL(P), kol = skala([6, 47, 47], W), f = c.ft.filter(function (x) { return x.kategori === kat; });
    return potong(f, 8).map(function (g) { var rows = [br(4.6, ['NO', 'Dokumentasi', 'Dokumentasi'].map(function (t) { return { t: t, a: 'c' }; })), br(2.5, ['', '', ''])]; for (var r = 0; r < 2; r++) rows.push(br(93, [{ t: r + 1, a: 'c' }].concat([0, 1].map(function (k) { return { foto: [g[r * 4 + k * 2], g[r * 4 + k * 2 + 1]].map(fo), fw: 62, fh: 45 }; })))); return { kertas: P, foto: 1, blok: kepalaLap(c, judul).concat(tabel(kol, rows, { fs: 7, mt: 2.5 }), pjLap(c)) }; });
  }
  function fo(f) { return f ? { id: f.id } : null; }
  function fotoHari(c, judul, grup, ket) {
    var W = isiL(P), kol = skala([6, 47, 47], W), H = ket ? 53 : 57;
    return grup.map(function (g) { return { kertas: P, foto: 1, blok: kepalaLap(c, judul).concat(tabel(kol, [br(4.6, ['NO', 'Dokumentasi', 'Dokumentasi'].map(function (t) { return { t: t, a: 'c' }; })), br(2.5, ['', '', '']), br(H * 3 + (ket ? 18 : 7), [{ t: 1, a: 'c' }].concat([0, 1].map(function (k) { return { foto: [0, 1, 2].map(function (n) { return fo(g.f[n * 2 + k]); }), ket: ket ? [0, 1, 2].map(function (n) { return (g.ket || [])[n * 2 + k] || ''; }) : null, fw: 78, fh: H }; }))), br(4.8, ['', { t: 'TANGGAL : ' + (g.tgl ? T.pj(g.tgl, 1).toUpperCase() : ''), cs: 2, a: 'c', b: 1, fs: 6.6 }])], { fs: 7, mt: 2.5 }), pjLap(c, 'Penanggung Jawab', 2)) }; });
  }
  function grupTgl(c, kat, jenis) { var r = []; c.hari.forEach(function (h) { var f = c.ft.filter(function (x) { return x.kategori === kat && x.tgl === h; }).sort(function (a, b) { return jenis.indexOf(a.jenis) - jenis.indexOf(b.jenis) || a.urut - b.urut; }); potong(f, 6).forEach(function (g) { r.push({ tgl: h, f: g }); }); }); return r; }
  F.F12 = function (c) { return foto8(c, 'Pakaian', 'FOTO DOKUMENTASI PAKAIAN PESERTA'); };
  F.F13 = function (c) { return foto8(c, 'Bahan', 'FOTO DOKUMENTASI BAHAN PELATIHAN'); };
  F.F14 = function (c) { return fotoHari(c, 'FOTO DOKUMENTASI KONSUMSI MAKAN SIANG', grupTgl(c, 'Konsumsi', ['terkumpul', 'pembagian', 'makan'])); };
  F.F15 = function (c) { return fotoHari(c, 'FOTO DOKUMENTASI PELAKSANAAN PELATIHAN', grupTgl(c, 'Kegiatan', ['teori', 'praktik'])); };
  function uangDari(c, p) { var u = c.us.filter(function (x) { return x.id_peserta === p.id; })[0], sh = c.sk && c.sk.status !== 'Tidak dipakai' && c.sk.uang_hari || c.p.uang_hari || 0, h = u && u.hadir ? u.hadir : c.hari.length; return { hadir: h, nominal: u && u.nominal ? u.nominal : sh * h, tgl: u && u.tgl || c.p.tgl_uang || c.p.selesai, u: u }; }
  F.F16 = function (c) {
    var kol = skala([7, 45, 18, 15, 15], isiL(P)), tg = c.p.tgl_uang || c.p.selesai, g = potong(c.ps, 16), tot = c.ps.reduce(function (a, p) { return a + uangDari(c, p).nominal; }, 0);
    return g.map(function (ps, n) { var rows = [br(4.4, [{ t: 'NO', rs: 2, a: 'c', b: 1 }, { t: 'NAMA PESERTA', rs: 2, a: 'c', b: 1 }, { t: 'JUMLAH (Rp)', rs: 2, a: 'c', b: 1 }, { t: 'TANGGAL', cs: 2, a: 'c', b: 1 }]), br(4.4, [{ t: T.hari(tg) + ', ' + T.pj(tg, 1), cs: 2, a: 'c', fs: 6.5 }])]; for (var i = 0; i < 16; i++) { var k = n * 16 + i + 1; rows.push(br(9.6, [{ t: k, a: 'c' }, ps[i] ? nama(c, 'F16', ps[i].nama) : '', { t: ps[i] ? rp(uangDari(c, ps[i]).nominal) : '', a: 'r' }, { t: k % 2 ? k + '.' : '', va: 't', fs: 5.8 }, { t: k % 2 ? '' : k + '.', va: 't', fs: 5.8 }])); } if (n === g.length - 1) rows.push(br(6, [{ t: 'JUMLAH TOTAL', cs: 2, a: 'r', b: 1 }, { t: rp(tot), a: 'r', b: 1 }, { t: '', cs: 2 }])); return { kertas: P, blok: kepalaLap(c, 'TANDA TERIMA UANG SAKU PESERTA').concat(tabel(kol, rows, { fs: 7, mt: 2.5 }), pjLap(c, 'Penanggungjawab')) }; });
  };
  F.F17 = function (c) { return fotoHari(c, 'FOTO DOKUMENTASI PENYERAHAN UANG SAKU', potong(c.ps, 6).map(function (ps) { return { tgl: c.p.tgl_uang || c.p.selesai, f: ps.map(function (p) { return c.ft.filter(function (x) { return x.kategori === 'Uang Saku' && x.id_peserta === p.id; })[0]; }), ket: ps.map(function (p) { return nama(c, 'F17', p.nama) || '........................'; }) }; }), true); };

  /* ---------- F18 Surat Keputusan: teks mengalir, dibagi per halaman oleh perender ---------- */
  F.F18 = function (c) {
    var s = c.sk || {}, p = c.p, A = S.atur, tm = I(A('skema') || 'Tailor Made Training'), ta = A('tahun_anggaran') || String(p.mulai).slice(0, 4), jp = p.jp + ' JP', tp = s.tempat || (c.lokasi + (c.kota ? ', ' + c.kota : '')), per = T.pj(p.mulai, 1) + ' s.d. ' + T.pj(p.selesai, 1), pk = s.paket || '......', BB = 'Balai Besar Pelatihan Vokasi dan Produktivitas Medan', pp = 'Paket ' + pk + ' Kejuruan ' + p.kejuruan + ' Program Pelatihan ' + p.nama + ' selama ' + jp, no = s.nomor || '...............................', tdt = s.tgl ? T.pj(s.tgl, 1) : '..............................';
    var v = { tahun: ta, skema: tm, sk_tim: A('sk_tim'), pks_bbpvp: s.pks_bbpvp || '..............', pks_lpk: s.pks_lpk || '..............', tgl_pks: s.tgl_pks ? T.pj(s.tgl_pks, 1) : '..............', dipa_nomor: A('dipa_nomor'), dipa_tgl: T.pj(A('dipa_tgl'), 1) }, isi = function (t) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); };
    var b = [{ j: 'kopd' }, { j: 'teks', a: 'c', fs: 10.5, mt: 6, t: 'SURAT KEPUTUSAN\nKUASA PENGGUNA ANGGARAN\n' + BB.toUpperCase() + '\nNOMOR ' + no + '\n\nTENTANG\n\nPENYELENGGARAAN PELATIHAN ' + I(String(A('skema') || 'Tailor Made Training').toUpperCase()) + ' PAKET ' + pk + '\nPROGRAM PELATIHAN ' + p.nama.toUpperCase() + ' SELAMA ' + jp + '\nDI ' + tp.toUpperCase() + '\n\nPADA DAFTAR ISIAN PELAKSANAAN ANGGARAN (DIPA)\n' + BB.toUpperCase() + '\nTAHUN ANGGARAN ' + ta }];
    var dk = function (l, m, t, o) { b.push(Object.assign({ j: 'dk', l: l, m: m, t: t, mt: l ? 2.4 : .8 }, o || {})); };
    dk('Menimbang', 'a.', 'bahwa dalam rangka mempersiapkan tenaga kerja yang terlatih dan kompeten di bidangnya, maka dianggap perlu diadakan pelatihan tersebut;', { mt: 5 }); dk('', 'b.', 'bahwa nama-nama yang tercantum dalam lampiran Surat Keputusan ini dipandang mampu dan memenuhi syarat sebagai panitia, instruktur/narasumber dan peserta pada kegiatan pelatihan ' + tm + ' ' + BB + ' Tahun Anggaran ' + ta + ' sesuai dengan Program Pelatihan pada Lampiran Surat Keputusan ini;'); dk('', 'c.', 'bahwa untuk itu perlu ditetapkan dengan Keputusan Kepala ' + BB + ' Selaku Kuasa Pengguna Anggaran DIPA BBPVP Medan Tahun Anggaran ' + ta + '.');
    S.t.hukum.filter(function (h) { return h.aktif; }).sort(function (x, y) { return x.urut - y.urut; }).forEach(function (h, i) { dk(i ? '' : 'Mengingat', (i + 1) + '.', isi(h.teks)); });
    b.push({ j: 'teks', a: 'c', fs: 10.5, mt: 4, t: 'MEMUTUSKAN :' });
    dk('Menetapkan', '', 'Keputusan Kuasa Pengguna Anggaran ' + BB + ' tentang Penyelenggaraan Pelatihan ' + tm + ' ' + pp + ' di Tahun Anggaran ' + ta + '.', { mt: 3 }); dk('KESATU', '', 'Menyelenggarakan Pelatihan ' + tm + ' ' + pp + ' Tahun Anggaran ' + ta + ', dilaksanakan pada tanggal ' + per + ' bertempat di ' + tp + '.'); dk('KEDUA', '', 'Menetapkan nama-nama yang tercantum dalam Lampiran I Surat Keputusan ini ditetapkan sebagai Panitia dalam Pelatihan ' + tm + ' ' + pp + ' Tahun Anggaran ' + ta + '.');
    dk('KETIGA', '', 'Menunjuk Instruktur/Narasumber dan Peserta Pelatihan Paket ' + pk + ' Kejuruan ' + p.kejuruan + ' Program Pelatihan ' + p.nama + ' sebagaimana tercantum dalam Lampiran II dan III Keputusan ini. Tugas Instruktur/Narasumber dan Peserta Pelatihan ' + tm + ' sebagaimana dimaksud dalam Amar Ketiga Keputusan ini adalah :'); dk('', '1.', 'Instruktur/Narasumber :'); dk('', '', 'Memberikan materi pelatihan kepada peserta sesuai kurikulum, silabus dan jadwal pelatihan yang telah ditetapkan mulai tanggal ' + per + ', dan diberikan honorarium sebesar Rp.' + ribu(s.honor) + ',-/JP.', { ind: 6 }); dk('', '2.', 'Peserta :'); dk('', 'a.', 'Mengikuti kegiatan Pelatihan ' + tm + ' mulai tanggal ' + per + '.', { ind: 6 }); dk('', 'b.', 'Mematuhi tata tertib yang berlaku untuk setiap kegiatan tersebut dan,', { ind: 6 }); dk('', 'c.', 'Diberikan uang saku sebesar Rp. ' + ribu(s.uang_hari || p.uang_hari) + ',-/Hari', { ind: 6 });
    dk('KEEMPAT', '', 'Menetapkan Daftar Program Pelatihan pada Lampiran IV Keputusan ini sebagai Kurikulum pada Pelatihan ' + tm + ' Paket ' + pk + ' Program Pelatihan ' + p.nama + ' Tahun Anggaran ' + ta + '.'); dk('KELIMA', '', 'Segala biaya yang timbul di dalam penetapan Surat Keputusan ini dibebankan pada DIPA BBPVP Medan Tahun ' + ta + ' Nomor : ' + v.dipa_nomor + ' tanggal ' + v.dipa_tgl + '.'); dk('KEENAM', '', 'Keputusan Kuasa Pengguna Anggaran ' + BB + ' ini mulai berlaku pada tanggal ditetapkan.');
    b.push({ j: 'grup', ml: 98, mt: 8, blok: [info([['Ditetapkan di', s.di || 'Medan'], ['Pada tanggal', tdt]], { fs: 10.5, lw: 28, vw: 45 }), { j: 'teks', t: 'Kuasa Pengguna Anggaran,\n\n\n\n\n' + A('kpa_nama'), fs: 10.5, mt: 4 }] });
    var W = 172.5, lamp = function (n, jd, kol, hd, rows, sbl) { b.push({ j: 'hal' }, { j: 'grup', ml: 84, blok: [{ j: 'teks', t: 'Lampiran ' + n + '\nKeputusan Kuasa Pengguna Anggaran ' + BB, fs: 9.5 }, info([['Nomor', no], ['Tanggal', tdt], ['Tentang', 'Penyelenggaraan Pelatihan ' + tm]], { fs: 9.5, lw: 18, vw: 70 })] }, { j: 'teks', t: jd, b: 1, a: 'c', fs: 10.5, mt: 7 }); if (sbl) b.push(sbl); b.push(tabel(skala(kol, W), [br(9, hd.map(function (x) { return { t: x, a: 'c', b: 1 }; }))].concat(rows.map(function (x) { return { h: 0, sel: x }; })), { fs: 8.8, mt: 4, lapang: 1, bagi: 1 })); }, q = function (t) { return { t: t, a: 'c' }; }, TM = I(String(A('skema') || 'Tailor Made Training').toUpperCase());
    lamp('I', 'TIM PENYELENGGARA ' + TM, [7, 33, 38, 22], ['NO', 'NAMA / NIP', 'JABATAN', 'JABATAN DALAM TIM'], S.t.tim.filter(function (x) { return x.aktif; }).sort(function (x, y) { return x.urut - y.urut; }).map(function (x, i) { return [q(i + 1), x.nama + '\n' + (x.nip || '-'), q(x.jabatan), q(x.peran)]; }));
    var ji = {}; c.un.forEach(function (u) { [u.id_utama].forEach(function (i) { if (i) ji[i] = (ji[i] || 0) + u.jp; }); if (u.id_damping && !ji[u.id_damping]) ji[u.id_damping] = 0; });
    lamp('II', 'INSTRUKTUR/NARASUMBER PELATIHAN ' + TM, [7, 30, 24, 25, 14], ['NO', 'NAMA', 'UNIT KERJA', 'KEDUDUKAN DALAM TIM', 'JUMLAH JP'], Object.keys(ji).map(function (i, n) { var x = c.ins(i) || {}; return [q(n + 1), x.nama || '', q(x.unit_kerja || c.lokasi), q('Instruktur/Narasumber'), q(ji[i] ? ji[i] + ' JP' : 'Pendamping')]; }));
    lamp('III', 'DAFTAR NOMINATIF PESERTA PELATIHAN ' + TM, [7, 33, 12, 18, 15, 15], ['NO', 'NAMA', 'JENIS KELAMIN', 'TEMPAT LAHIR', 'TANGGAL LAHIR', 'PENDIDIKAN TERAKHIR'], c.ps.map(function (x, i) { return [q(i + 1), x.nama, q(x.jk), q(x.tempat_lahir), q(T.miring(x.tgl_lahir)), q(x.pendidikan)]; }));
    lamp('IV', 'PROGRAM PELATIHAN ' + TM, [7, 20, 58, 15], ['NO', 'KODE UNIT KOMPETENSI', 'UNIT KOMPETENSI', 'JAM PELATIHAN (JP)'], c.un.map(function (u, i) { return [q(i + 1), q(u.kode), u.judul, q(u.jp)]; }), info([['Nama Pelatihan', p.nama], ['Lama Pelatihan', jp]], { fs: 10.5, lw: 32, mt: 4, vw: 120 }));
    return [{ kertas: P, mengalir: 1, polos: 1, cap: s.status === 'Terbit' ? '' : 'KONSEP', blok: b }];
  };

  /* ---------- Daftar form + pemeriksaan kesiapan ---------- */
  var DAFTAR = [['F01', 'Nominatif Peserta', 'nom'], ['F02', 'Daftar Hadir dan Tanda Terima Konsumsi', 'nom'], ['F03', 'Tanda Terima Sertifikat', 'nom'], ['F04', 'Daftar Bahan', 'bahan'], ['F05', 'Daftar Pemakaian Bahan Latihan', 'bahan'], ['F06', 'Unit Kompetensi', 'ins'], ['F07', 'Jadwal Pelatihan', 'ins'], ['F08', 'Daftar Hadir Instruktur', 'ins'], ['F09', 'Daftar Jam Mengajar Instruktur', 'ins'], ['F10', 'Penilaian Berbasis Kompetensi', 'ins'], ['F11', 'Tanda Terima Pakaian Peserta', 'lap'], ['F12', 'Foto Pakaian Peserta', 'lap'], ['F13', 'Foto Bahan Pelatihan', 'lap'], ['F14', 'Foto Konsumsi Makan Siang', 'lap'], ['F15', 'Foto Pelaksanaan Pelatihan', 'lap'], ['F16', 'Tanda Terima Uang Saku', 'uang'], ['F17', 'Foto Penyerahan Uang Saku', 'uang'], ['F18', 'Surat Keputusan (SK)', 'sk']].map(function (x) { return { kode: x[0], nama: x[1], bagian: x[2] }; });
  var BAGIAN = { nom: 'Nominatif dan Absensi', ins: 'Instruktur dan Jadwal', bahan: 'Bahan', lap: 'Laporan dan Dokumentasi', uang: 'Uang Saku', sk: 'Surat Keputusan' };
  var WAJIB = { Konsumsi: { terkumpul: 2, pembagian: 2, makan: 2 }, Kegiatan: { teori: 2, praktik: 3 } };
  function kurangFoto(c, kat) { var r = []; c.hari.forEach(function (h) { var f = c.ft.filter(function (x) { return x.kategori === kat && x.tgl === h; }), k = f.length < 5; Object.keys(WAJIB[kat]).forEach(function (j) { if (!f.some(function (x) { return x.jenis === j; })) k = true; }); if (k) r.push(h); }); return r; }
  function cekForm(c, kode) {
    var e = [], x = '', ps = c.ps.length; if (/F0[1-3]|F1[0167]/.test(kode) && !ps) e.push('Belum ada peserta terdaftar'); if (!c.p.id_lpk) e.push('Lokasi LPK belum dipilih');
    if (/F0[4]/.test(kode) && !c.bh.length) e.push('Daftar bahan kosong'); if (kode === 'F05' && !c.bh.length) e.push('Daftar bahan kosong');
    if (/F0[6-9]|F10|F18/.test(kode)) { if (!c.un.length) e.push('Unit kompetensi belum ada'); else { var tanpa = c.un.filter(function (u) { return !u.id_utama; }).length; if (tanpa && kode !== 'F10') e.push(tanpa + ' unit belum punya instruktur'); if (/F0[7-9]/.test(kode) && c.jpUnit !== c.p.jp) e.push('JP unit ' + c.jpUnit + ', JP program ' + c.p.jp); } }
    if (/F0[7-9]/.test(kode) && !c.jd.length) e.push('Jadwal belum diisi');
    if (kode === 'F10') { var tk = c.un.filter(function (u) { return !daftarKuk(u).some(function (k) { return k.k; }); }).length; if (tk) e.push(tk + ' unit belum punya KUK'); else { var bl = c.un.filter(function (u) { var n = c.nl.filter(function (z) { return z.id_unit === u.id; })[0], q = daftarKuk(u).length; return !n || c.ps.some(function (p) { return !hasil((n.bl || {})[p.id], q); }); }).length; if (bl) e.push(bl + ' unit belum selesai dinilai'); } }
    if (kode === 'F12' || kode === 'F13') { var k = kode === 'F12' ? 'Pakaian' : 'Bahan'; if (!c.ft.some(function (f) { return f.kategori === k; })) x = 'Belum ada foto'; } if (kode === 'F14' || kode === 'F15') { var h = kurangFoto(c, kode === 'F14' ? 'Konsumsi' : 'Kegiatan'); if (h.length) x = 'Kurang foto: ' + h.map(function (s) { return T.pd(s).replace(/ \d+$/, ''); }).slice(0, 4).join(', ') + (h.length > 4 ? ' dan ' + (h.length - 4) + ' hari lain' : ''); } if (kode === 'F17') { var t = c.ps.filter(function (p) { return !c.ft.some(function (f) { return f.kategori === 'Uang Saku' && f.id_peserta === p.id; }); }).length; if (t) x = t + ' peserta belum difoto'; }
    if (kode === 'F18' && c.sk && c.sk.status !== 'Tidak dipakai' && !c.sk.nomor) e.push('Nomor SK belum diisi');
    return e.length ? { s: 'data', t: e.join('; ') } : x ? { s: 'foto', t: x } : { s: 'siap', t: 'Siap' };
  }
  function pakai(c) { return DAFTAR.filter(function (f) { return f.kode !== 'F18' || (c.sk && c.sk.status !== 'Tidak dipakai' && c.sk.status); }); }
  w.TGL = T; w.FORM = { buat: function (kode, c, o) { return F[kode](c, o); }, data: data, daftar: DAFTAR, bagian: BAGIAN, pakai: pakai, cek: cekForm, pola: pola, hariLatih: hariLatih, jumlahHari: jumlahHari, adaMinggu: adaMinggu, susun: susunJadwal, kodeIP: kodeIP, penjab: penjab, utamaJP: utamaJP, kuk: daftarKuk, hasil: hasil, uang: uangDari, kurangFoto: kurangFoto, WAJIB: WAJIB, rp: rp, mingguKe: mingguKe, perLembar: perLembar };
})(window);
