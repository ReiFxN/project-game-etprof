/* ============================================================================
   jejak-api.js - klien REST untuk backend laporan dampak lingkungan JEJAK.

   Prinsip:
   - Tidak memblokir gameplay: pengiriman event berjalan "fire and forget"
     dengan retry singkat di belakang layar.
   - Tidak wajib login: identitas pemain adalah session ID anonim (UUID) yang
     disimpan di localStorage. "Mulai Game" membuat sesi baru.
   - Idempoten: setiap event membawa eventId unik; retry memakai eventId yang
     sama sehingga server bisa menolak duplikat.
   - Semua kegagalan jaringan ditangkap dan hanya menjadi console.warn; game
     tetap berjalan normal meskipun backend mati.
   ========================================================================== */
(function () {
  'use strict';

  if (window.__jejakApiLoaded) return;
  window.__jejakApiLoaded = true;

  var KUNCI_ID = 'jejak-player-id';
  var KUNCI_HASIL = 'jejak-hasil-akhir';
  var memori = {};
  var pending = [];
  var hasilTerkirim = null;

  function lsGet(kunci) {
    try { return window.localStorage.getItem(kunci); } catch (e) { return memori[kunci] || null; }
  }

  function lsSet(kunci, nilai) {
    try { window.localStorage.setItem(kunci, nilai); } catch (e) { memori[kunci] = nilai; }
  }

  function lsHapus(kunci) {
    try { window.localStorage.removeItem(kunci); } catch (e) { delete memori[kunci]; }
  }

  function uuid() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (e) { /* fallback di bawah */ }
    var b = new Uint8Array(16);
    try {
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
      else throw new Error('no crypto');
    } catch (e) {
      for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    }
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = [];
    for (var j = 0; j < 16; j++) h.push((b[j] + 256).toString(16).slice(1));
    return h[0] + h[1] + h[2] + h[3] + '-' + h[4] + h[5] + '-' + h[6] + h[7] + '-' +
      h[8] + h[9] + '-' + h[10] + h[11] + h[12] + h[13] + h[14] + h[15];
  }

  function idValid(id) {
    return typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{5,63}$/.test(id);
  }

  function dasar() {
    if (window.JEJAK_API_BASE) return String(window.JEJAK_API_BASE).replace(/\/+$/, '');
    try {
      var meta = document.querySelector('meta[name="jejak-api-base"]');
      if (meta && meta.content) return String(meta.content).replace(/\/+$/, '');
    } catch (e) { /* noop */ }
    try {
      var loc = window.location;
      if (loc.protocol === 'http:' || loc.protocol === 'https:') {
        if (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
          return loc.protocol + '//' + loc.hostname + ':3000';
        }
        return loc.origin;
      }
    } catch (e) { /* noop */ }
    return 'http://localhost:3000';
  }

  function pemainId() {
    var id = lsGet(KUNCI_ID);
    if (!idValid(id)) {
      id = uuid();
      lsSet(KUNCI_ID, id);
    }
    return id;
  }

  function mulaiSesiBaru() {
    var id = uuid();
    lsSet(KUNCI_ID, id);
    lsHapus(KUNCI_HASIL);
    hasilTerkirim = null;
    return id;
  }

  function jeda(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function fetchTimeout(url, opsi, ms) {
    return new Promise(function (resolve, reject) {
      var selesai = false;
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = window.setTimeout(function () {
        if (selesai) return;
        selesai = true;
        if (ctrl) { try { ctrl.abort(); } catch (e) { /* noop */ } }
        reject(new Error('Waktu permintaan habis.'));
      }, ms);

      var kirimOpsi = {};
      for (var k in opsi) kirimOpsi[k] = opsi[k];
      if (ctrl) kirimOpsi.signal = ctrl.signal;

      window.fetch(url, kirimOpsi).then(function (res) {
        if (selesai) return;
        selesai = true;
        window.clearTimeout(timer);
        resolve(res);
      }, function (err) {
        if (selesai) return;
        selesai = true;
        window.clearTimeout(timer);
        reject(err);
      });
    });
  }

  async function kirimDenganUlang(jalur, body, maxUsaha) {
    var usaha = Math.max(1, maxUsaha || 1);
    var terakhir = null;
    for (var i = 1; i <= usaha; i++) {
      try {
        var res = await fetchTimeout(dasar() + jalur, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          keepalive: true
        }, 8000);

        var json = null;
        try { json = await res.json(); } catch (e) { json = null; }

        if (res.ok) return json || { ok: true };

        var pesan = json && json.error && json.error.message
          ? json.error.message : ('HTTP ' + res.status);
        var err = new Error(pesan);
        err.status = res.status;
        if (res.status >= 400 && res.status < 500) throw err;
        terakhir = err;
      } catch (err) {
        if (err && err.status >= 400 && err.status < 500) throw err;
        terakhir = err;
      }
      if (i < usaha) await jeda(600 * i);
    }
    throw terakhir || new Error('Gagal mengirim permintaan.');
  }

  // Kirim di belakang layar; promise tidak pernah reject (hasil null saat gagal).
  function kirimMentah(jalur, body, maxUsaha) {
    var p = kirimDenganUlang(jalur, body, maxUsaha).catch(function (err) {
      console.warn('[JEJAK API] Gagal mengirim ' + jalur + ':', err && err.message ? err.message : err);
      return null;
    });
    pending.push(p);
    p.then(function () {
      var idx = pending.indexOf(p);
      if (idx >= 0) pending.splice(idx, 1);
    });
    return p;
  }

  function kirim(jalur, data, maxUsaha) {
    var body = {};
    if (data) for (var k in data) body[k] = data[k];
    body.playerId = pemainId();
    body.eventId = body.eventId || uuid();
    return kirimMentah(jalur, body, maxUsaha || 2);
  }

  function hariSekarang() {
    try {
      var g = window.__galagakGame;
      var gv = g && g.getVariables && g.getVariables();
      var v = gv && gv.get ? gv.get('Day') : null;
      var n = v && v.getAsNumber ? Math.round(Number(v.getAsNumber())) : 1;
      if (!isFinite(n) || n < 1) n = 1;
      if (n > 3) n = 3;
      return n;
    } catch (e) {
      return 1;
    }
  }

  function normalKind(kind) {
    var k = String(kind || '').toLowerCase();
    if (k === 'warga') return 'warga';
    if (k === 'simulasi') return 'simulasi';
    return 'real';
  }

  function klasifikasiArgumen(teks) {
    try {
      if (window.__jejakArgumen && typeof window.__jejakArgumen.klasifikasi === 'function') {
        return window.__jejakArgumen.klasifikasi(teks || '');
      }
    } catch (e) { /* noop */ }
    return 'consequence';
  }

  /* -------------------------------------------------------------- event game */

  function catatKeputusan(data) {
    var d = data || {};
    var teks = String(d.argumentText || '');
    return kirim('/api/decisions', {
      eventId: d.eventId,
      npcId: d.npcId,
      npcName: d.npcName,
      gameDay: Number(d.gameDay) || hariSekarang(),
      kind: normalKind(d.kind),
      roundNumber: d.roundNumber,
      argumentText: teks,
      argumentType: d.argumentType || klasifikasiArgumen(teks),
      quality: d.quality,
      trustDelta: Number(d.trustDelta) || 0,
      careDelta: Number(d.careDelta) || 0
    });
  }

  function catatDebat(data) {
    var d = data || {};
    return kirim('/api/debates', {
      eventId: d.eventId,
      npcId: d.npcId,
      npcName: d.npcName,
      gameDay: Number(d.gameDay) || hariSekarang(),
      kind: normalKind(d.kind),
      result: d.result,
      correctAnswers: Number(d.correctAnswers) || 0,
      totalAnswers: Number(d.totalAnswers) || 0,
      rounds: Number(d.rounds) || 0
    });
  }

  function catatFasilitas(data) {
    var d = data || {};
    return kirim('/api/facilities', {
      eventId: d.eventId,
      facilityKey: d.facilityKey,
      facilityName: d.facilityName,
      facilityLocation: d.facilityLocation || 'Siteba',
      constructionDay: Number(d.constructionDay) || hariSekarang()
    });
  }

  // Simpan hasil akhir: payload disimpan di localStorage supaya bisa dikirim
  // ulang saat halaman laporan dibuka kalau pengiriman pertama gagal.
  function simpanHasilAkhir(data) {
    var body = {};
    if (data) for (var k in data) body[k] = data[k];
    var idPemain = pemainId();
    var sama = false;
    try {
      var lama = lsGet(KUNCI_HASIL);
      if (lama) {
        var parsed = JSON.parse(lama);
        sama = parsed && parsed.playerId === idPemain && parsed.eventId;
      }
    } catch (e) { /* noop */ }

    if (sama) {
      try { body = JSON.parse(lsGet(KUNCI_HASIL)); } catch (e) { sama = false; }
    }
    if (!sama) {
      body.playerId = idPemain;
      body.eventId = body.eventId || uuid();
      lsSet(KUNCI_HASIL, JSON.stringify(body));
    }

    // Tunggu event debat/fasilitas yang masih antre supaya rekap di
    // game_results dihitung dari data yang sudah lengkap.
    hasilTerkirim = tungguPending().then(function () {
      return kirimMentah('/api/game/finish', body, 2);
    });
    return hasilTerkirim;
  }

  function tungguPending() {
    if (!pending.length) return Promise.resolve();
    return Promise.all(pending.slice()).then(function () { return null; }, function () { return null; });
  }

  // Dipanggil halaman laporan sebelum GET: tunggu antrean selesai lalu kirim
  // ulang payload finish yang tersimpan (idempoten, eventId sama).
  function pastikanSelesai() {
    return tungguPending().then(function () {
      var mentah = lsGet(KUNCI_HASIL);
      if (!mentah) return null;
      var body = null;
      try { body = JSON.parse(mentah); } catch (e) { return null; }
      if (!body || body.playerId !== pemainId()) return null;
      return kirimMentah('/api/game/finish', body, 1);
    });
  }

  async function ambilLaporan(playerId) {
    var id = playerId || pemainId();
    var res = await fetchTimeout(dasar() + '/api/report/' + encodeURIComponent(id), {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    }, 9000);
    var json = null;
    try { json = await res.json(); } catch (e) { json = null; }
    if (!res.ok) {
      var pesan = json && json.error && json.error.message
        ? json.error.message : ('HTTP ' + res.status);
      var err = new Error(pesan);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  window.__jejakApi = {
    pemainId: pemainId,
    mulaiSesiBaru: mulaiSesiBaru,
    eventId: uuid,
    hariSekarang: hariSekarang,
    klasifikasiArgumen: klasifikasiArgumen,
    catatKeputusan: catatKeputusan,
    catatDebat: catatDebat,
    catatFasilitas: catatFasilitas,
    simpanHasilAkhir: simpanHasilAkhir,
    pastikanSelesai: pastikanSelesai,
    ambilLaporan: ambilLaporan,
    dasar: dasar,
    dasarUbah: function (url) {
      if (url) window.JEJAK_API_BASE = String(url).replace(/\/+$/, '');
      else { try { delete window.JEJAK_API_BASE; } catch (e) { window.JEJAK_API_BASE = ''; } }
      return dasar();
    },
    _menunggu: function () { return pending.length; },
    _antrean: function () { return pending.slice(); }
  };

  console.info('[JEJAK API] Klien laporan dampak siap. Base:', dasar());
})();
