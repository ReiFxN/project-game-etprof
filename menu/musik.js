/* ============================================================================
   musik.js — musik latar JEJAK per suasana permainan.

   Empat lagu (disalin ke menu/assets/audio/):
     menu  : menu/assets/audio/musik-menu.mp3   — Main_Menu, About, cutscene pembuka
     kota  : menu/assets/audio/musik-kota.mp3   — keliling kota (Ingame Eksplor, Phase, Ganti Hari)
     debat : menu/assets/audio/musik-debat.mp3  — overlay debat konfrontasi
     akhir : menu/assets/audio/musik-akhir.mp3  — layar ending dan Laporan Dampak

   Prinsip:
   - Tidak mengubah mekanika game. Modul ini hanya memantau keadaan (scene aktif,
     menu, cutscene, debat, ending, laporan) lalu memutar satu <audio> yang sesuai.
   - Saat suasana berganti, lagu lama memudar (fade out) lebih dulu sampai hening,
     baru lagu berikutnya mulai dari awal sambil memudar naik (fade in). Kembali
     dari scene pause ke suasana yang sama melanjutkan lagu dari posisi semula
     dengan fade in. Durasi: FADE_KELUAR lalu FADE_MASUK.
   - Efek suara (playSound) tetap ditangani GDJS; modul ini hanya mengatur
     empat lagu latar JEJAK di atas. Musik kota dijeda sementara selama scene
     pause dan dilanjutkan lagi setelahnya.
   - Volume mengikuti pengaturan Volume game (0-100) yang sama dengan slider di
     menu utama, dikalikan volume dasar 0.7.
   - Browser modern melarang bunyi sebelum ada interaksi pengguna; bila play()
     ditolak (NotAllowedError), modul menunggu gestur pertama (klik/sentuh/tombol)
     lalu mencoba lagi.

   Untuk pengujian tersedia window.__jejakMusik:
     status(), konteks(), hitungKonteks(), daftar(), putarUlang(), volume().
   status() juga memuat `transisi` ({jenis: 'keluar'|'masuk', ...} atau null)
   dan `fadeMs` untuk memeriksa proses fade.
   ========================================================================== */
(function () {
  'use strict';

  if (window.__jejakMusikLoaded) return;
  window.__jejakMusikLoaded = true;

  var VOL_BASE = 0.7;
  var JEDA_POLL = 120;
  var FADE_KELUAR = 380; // ms: lagu lama memudar sampai hening sebelum diganti
  var FADE_MASUK = 620;  // ms: lagu baru memudar naik dari hening

  var DAFTAR = {
    menu:  { file: 'menu/assets/audio/musik-menu.mp3' },
    kota:  { file: 'menu/assets/audio/musik-kota.mp3' },
    debat: { file: 'menu/assets/audio/musik-debat.mp3' },
    akhir: { file: 'menu/assets/audio/musik-akhir.mp3' }
  };

  var elemen = {};
  var galat = {};
  var konteks = null;       // konteks yang sedang dipakai (null = tidak ada)
  var sasaran = null;       // konteks terakhir yang diinginkan hitungKonteks()
  var ditahan = null;       // konteks yang dijeda sementara karena scene pause
  var menungguGestur = false;
  var timer = null;
  var transisi = null;      // { jenis: 'keluar'|'masuk', kunci, pending, mulai, durasi, awal }
  var rafId = null;

  /* ------------------------------------------------------------- util kecil */

  function angkaAman(n, cadangan) {
    var v = Number(n);
    return isFinite(v) ? v : cadangan;
  }

  function jepit(n, bawah, atas) {
    return Math.max(bawah, Math.min(atas, n));
  }

  function waktuSekarang() {
    return (window.performance && typeof window.performance.now === 'function')
      ? window.performance.now()
      : Date.now();
  }

  function adegan() {
    try {
      var g = window.__jejakGame;
      var stack = g && g.getSceneStack && g.getSceneStack();
      var sc = stack && stack.getCurrentScene && stack.getCurrentScene();
      if (!sc) return null;
      return { nama: sc.getName ? sc.getName() : null, scene: sc };
    } catch (e) {
      return null;
    }
  }

  function laporanTerbuka() {
    try {
      var l = window.__jejakLaporan;
      return !!(l && typeof l.terbuka === 'function' && l.terbuka());
    } catch (e) {
      return false;
    }
  }

  function endingTerbuka() {
    try {
      var e = window.__jejakEnding;
      return !!(e && typeof e.terbuka === 'function' && e.terbuka());
    } catch (e2) {
      return false;
    }
  }

  function debatAktif() {
    try {
      var d = window.__jejakDebate;
      if (!d || typeof d.state !== 'function') return false;
      var s = d.state();
      return !!(s && s.active === true);
    } catch (e) {
      return false;
    }
  }

  function openingAktif() {
    try {
      var o = window.__jejakOpening;
      return !!(o && typeof o.aktif === 'function' && o.aktif());
    } catch (e) {
      return false;
    }
  }

  function menuTampil() {
    try {
      var m = window.__jejakMenu;
      return !!(m && typeof m.tampil === 'function' && m.tampil());
    } catch (e) {
      return false;
    }
  }

  // Menentukan suasana yang sedang berjalan. Urutan prioritas:
  // ending/laporan > debat > pause > menu/cutscene/About > kota/gameplay.
  function hitungKonteks() {
    if (!window.__jejakGame) return null;
    if (laporanTerbuka() || endingTerbuka()) return 'akhir';
    if (debatAktif()) return 'debat';

    var a = adegan();
    var nama = a ? a.nama : null;
    if (nama === 'pause') return null;
    if (nama === 'Ending') return 'akhir';
    if (openingAktif() || menuTampil() || nama === 'Main_Menu' || nama === 'About') {
      return 'menu';
    }
    if (nama === 'Ingame Eksplor' || nama === 'Phase' || nama === 'Ganti Hari') {
      return 'kota';
    }
    return null;
  }

  function volumeGlobal() {
    try {
      var g = window.__jejakGame;
      var sm = g && g.getSoundManager && g.getSoundManager();
      if (sm && typeof sm.getGlobalVolume === 'function') {
        var v = Number(sm.getGlobalVolume());
        if (isFinite(v)) return jepit(v, 0, 100);
      }
    } catch (e) {}
    try {
      var m = window.__jejakMenu;
      if (m && typeof m.volume === 'function') {
        var v2 = Number(m.volume());
        if (isFinite(v2)) return jepit(v2, 0, 100);
      }
    } catch (e2) {}
    return 100;
  }

  function volumeEfektif() {
    return jepit(VOL_BASE * volumeGlobal() / 100, 0, 1);
  }

  /* -------------------------------------------------------------- elemen audio */

  function pastikanTrek(kunci) {
    if (elemen[kunci]) return elemen[kunci];
    var info = DAFTAR[kunci];
    if (!info) return null;
    var el = null;
    try {
      el = new window.Audio();
      el.src = info.file;
      el.loop = true;
      el.preload = 'auto';
      el.setAttribute('data-musik', kunci);
      el.style.display = 'none';
      if (document.body) document.body.appendChild(el);
    } catch (e) {
      galat[kunci] = 'gagal membuat elemen audio: ' + (e && e.message ? e.message : e);
      return null;
    }
    el.addEventListener('error', function () {
      galat[kunci] = 'gagal memuat ' + info.file;
    });
    elemen[kunci] = el;
    return el;
  }

  function resetTrek(el) {
    if (!el) return;
    try { el.pause(); } catch (e) {}
    try {
      if (el.currentTime !== 0) el.currentTime = 0;
    } catch (e2) {}
    // Kalau server tidak mendukung Range dan seek gagal, muat ulang dari awal.
    try {
      if (el.currentTime > 0.15) el.load();
    } catch (e3) {}
  }

  function mainkanEl(el, kunci, volumeAwal) {
    if (!el) return;
    try {
      if (typeof volumeAwal === 'number') {
        el.volume = jepit(volumeAwal, 0, 1);
      } else {
        el.volume = volumeEfektif();
      }
    } catch (e) {}
    var hasil = null;
    try {
      hasil = el.play();
    } catch (err) {
      tanganiGagalPutar(err, kunci);
      return;
    }
    if (hasil && typeof hasil.then === 'function') {
      hasil.then(function () {
        menungguGestur = false;
        if (kunci) galat[kunci] = null;
      }).catch(function (err) {
        tanganiGagalPutar(err, kunci);
      });
    }
  }

  function tanganiGagalPutar(err, kunci) {
    var nama = err && err.name ? String(err.name) : '';
    var pesan = err && err.message ? String(err.message) : String(err || '');
    if (nama === 'NotAllowedError' || /user gesture|not allowed|autoplay/i.test(pesan)) {
      // Belum ada interaksi pengguna: tunggu gestur pertama, jangan dianggap galat.
      menungguGestur = true;
      return;
    }
    if (nama === 'AbortError') return; // tergeser oleh pause/seganti trek
    if (kunci) galat[kunci] = nama ? (nama + ': ' + pesan) : pesan;
  }

  function cobaSetelahGestur() {
    if (!menungguGestur || konteks === null) return;
    var el = elemen[konteks];
    if (!el) return;
    menungguGestur = false;
    // Mulai dari hening lalu fade in supaya trek baru tetap masuk dengan halus
    // setelah gestur pertama membuka izin autoplay browser.
    try { el.volume = 0; } catch (e) {}
    transisi = null;
    mainkanEl(el, konteks, 0);
    mulaiFadeMasuk(konteks, 0);
  }

  /* ------------------------------------------------------- fade & perpindahan */

  function hentikanKecuali(kecuali) {
    for (var k in elemen) {
      if (!Object.prototype.hasOwnProperty.call(elemen, k)) continue;
      if (k === kecuali) continue;
      resetTrek(elemen[k]);
    }
  }

  function jedaSemua() {
    for (var k in elemen) {
      if (!Object.prototype.hasOwnProperty.call(elemen, k)) continue;
      try { elemen[k].pause(); } catch (e) {}
    }
  }

  function mulaiFadeMasuk(kunci, awal) {
    var el = elemen[kunci];
    if (!el) { transisi = null; return; }
    transisi = {
      jenis: 'masuk',
      kunci: kunci,
      pending: null,
      mulai: waktuSekarang(),
      durasi: FADE_MASUK,
      awal: jepit(angkaAman(awal, 0), 0, 1)
    };
    pastikanLoopFade();
  }

  function mulaiFadeKeluar(pending) {
    var el = elemen[konteks];
    if (!el) {
      selesaikanKeluar(pending);
      return;
    }
    var target = volumeEfektif();
    var awal = target > 0.0001 ? jepit(el.volume / target, 0, 1) : 0;
    transisi = {
      jenis: 'keluar',
      kunci: konteks,
      pending: pending,
      mulai: waktuSekarang(),
      durasi: Math.max(80, FADE_KELUAR * awal),
      awal: awal
    };
    pastikanLoopFade();
  }

  function mulaiTrekBaru(kunci, volumeAwal) {
    var el = pastikanTrek(kunci);
    if (!el) {
      hentikanKecuali(kunci);
      ditahan = null;
      konteks = kunci;
      transisi = null;
      return;
    }
    // Semua trek lain (termasuk lagu lama yang baru selesai fade out) dihentikan
    // dan direset ke awal. Lagu baru selalu masuk dari awal sambil fade in.
    hentikanKecuali(kunci);
    ditahan = null;
    resetTrek(el);
    konteks = kunci;
    var awal = jepit(angkaAman(volumeAwal, 0), 0, 1);
    try { el.volume = jepit(volumeEfektif() * awal, 0, 1); } catch (e) {}
    mainkanEl(el, kunci, angkaAman(el.volume, 0));
    transisi = {
      jenis: 'masuk',
      kunci: kunci,
      pending: null,
      mulai: waktuSekarang(),
      durasi: FADE_MASUK,
      awal: awal
    };
    pastikanLoopFade();
  }

  function selesaikanKeluar(pending) {
    var lama = konteks;
    if (lama !== null && elemen[lama]) {
      try { elemen[lama].volume = 0; } catch (e) {}
    }

    // Tujuan sementara tidak ada (scene pause): jeda trek di posisinya semula.
    if (pending === null) {
      jedaSemua();
      if (lama !== null) ditahan = lama;
      konteks = null;
      return;
    }

    // Sasaran sempat kembali ke trek yang sama: lanjutkan tanpa mengulang lagu.
    if (pending === lama) {
      var el = elemen[lama];
      if (el) {
        if (el.paused) mainkanEl(el, lama, 0);
        mulaiFadeMasuk(lama, 0);
      }
      return;
    }

    mulaiTrekBaru(pending, 0);
  }

  function aturSasaran(baru) {
    // Sedang ada fade yang berjalan: sesuaikan dengan sasaran terbaru.
    if (transisi) {
      if (transisi.jenis === 'keluar') {
        if (baru === konteks) {
          // Batal berganti: naikkan lagi volume trek yang sedang memudar.
          var el = elemen[konteks];
          transisi = null;
          if (el) {
            var target = volumeEfektif();
            var awal = target > 0.0001 ? jepit(el.volume / target, 0, 1) : 0;
            transisi = {
              jenis: 'masuk',
              kunci: konteks,
              pending: null,
              mulai: waktuSekarang(),
              durasi: Math.max(80, FADE_MASUK * (1 - awal)),
              awal: awal
            };
            pastikanLoopFade();
          }
        } else {
          transisi.pending = baru;
        }
        return;
      }
      if (transisi.jenis === 'masuk') {
        if (baru === konteks) return;
        mulaiFadeKeluar(baru);
        return;
      }
    }

    if (baru === konteks) return;

    if (konteks === null) {
      if (baru === null) return;
      var calon = elemen[baru];
      // Kembali dari scene pause ke suasana yang sama: lanjutkan dari posisi tadi.
      if (ditahan === baru && calon && calon.paused && calon.currentTime > 0.05) {
        ditahan = null;
        konteks = baru;
        try { calon.volume = 0; } catch (e) {}
        mainkanEl(calon, baru, 0);
        mulaiFadeMasuk(baru, 0);
        return;
      }
      mulaiTrekBaru(baru, 0);
      return;
    }

    // Lagu lama harus memudar dulu sampai hening sebelum lagu berikutnya masuk
    // (atau sebelum dijeda kalau sasarannya scene pause).
    mulaiFadeKeluar(baru);
  }

  function prosesFade(sekarang) {
    if (!transisi) return;
    var tr = transisi;
    var p = tr.durasi > 0 ? jepit((sekarang - tr.mulai) / tr.durasi, 0, 1) : 1;
    var target = volumeEfektif();

    if (tr.jenis === 'masuk') {
      var el = elemen[tr.kunci];
      if (!el) { transisi = null; return; }
      var frac = tr.awal + (1 - tr.awal) * p;
      try { el.volume = jepit(target * frac, 0, 1); } catch (e) {}
      if (p >= 1) {
        try { el.volume = target; } catch (e2) {}
        transisi = null;
      }
    } else if (tr.jenis === 'keluar') {
      var el2 = elemen[tr.kunci];
      if (el2) {
        try { el2.volume = jepit(target * tr.awal * (1 - p), 0, 1); } catch (e3) {}
      }
      if (p >= 1) {
        var pending = tr.pending;
        transisi = null;
        selesaikanKeluar(pending);
      }
    }

    if (transisi) pastikanLoopFade();
  }

  function detakFade() {
    rafId = null;
    prosesFade(waktuSekarang());
    if (transisi) pastikanLoopFade();
  }

  function pastikanLoopFade() {
    if (rafId !== null || !transisi) return;
    if (typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(detakFade);
    } else {
      rafId = window.setTimeout(detakFade, 30);
    }
  }

  /* ------------------------------------------------------------------- loop */

  function terapkanVolume() {
    if (transisi) return; // volume sedang diatur oleh fade
    if (konteks === null) return;
    var el = elemen[konteks];
    if (!el) return;
    var target = volumeEfektif();
    if (Math.abs(el.volume - target) > 0.005) {
      try { el.volume = target; } catch (e) {}
    }
  }

  function tick() {
    var baru = hitungKonteks();
    if (baru !== sasaran) {
      sasaran = baru;
      aturSasaran(baru);
    }
    prosesFade(waktuSekarang());
    terapkanVolume();
  }

  /* -------------------------------------------------------------- status/API */

  function statusTrek(kunci) {
    var info = DAFTAR[kunci];
    var el = elemen[kunci];
    if (!el) {
      return {
        file: info.file,
        dibuat: false,
        main: false,
        jeda: true,
        currentTime: 0,
        duration: null,
        readyState: 0,
        volume: null,
        galat: galat[kunci] || null
      };
    }
    var durasi = null;
    try {
      if (isFinite(el.duration) && el.duration > 0) durasi = el.duration;
    } catch (e) {}
    var sisaGalat = galat[kunci] || null;
    var coba = true;
    while (coba && el && el.error) {
      sisaGalat = 'MediaError ' + el.error.code;
      coba = false;
    }
    return {
      file: info.file,
      dibuat: true,
      main: !el.paused && !el.ended,
      jeda: el.paused,
      currentTime: angkaAman(el.currentTime, 0),
      duration: durasi,
      readyState: angkaAman(el.readyState, 0),
      volume: angkaAman(el.volume, 0),
      loop: !!el.loop,
      src: el.currentSrc || el.src || info.file,
      galat: sisaGalat
    };
  }

  function status() {
    var semua = {};
    for (var k in DAFTAR) {
      if (!Object.prototype.hasOwnProperty.call(DAFTAR, k)) continue;
      semua[k] = statusTrek(k);
    }
    return {
      konteks: konteks,
      diinginkan: hitungKonteks(),
      sasaran: sasaran,
      menungguGestur: menungguGestur,
      volumeGlobal: volumeGlobal(),
      volumeDasar: VOL_BASE,
      fadeMs: { keluar: FADE_KELUAR, masuk: FADE_MASUK },
      transisi: transisi ? {
        jenis: transisi.jenis,
        kunci: transisi.kunci,
        pending: transisi.pending,
        durasi: Math.round(transisi.durasi),
        awal: transisi.awal
      } : null,
      trek: semua
    };
  }

  function daftar() {
    var hasil = {};
    for (var k in DAFTAR) {
      if (!Object.prototype.hasOwnProperty.call(DAFTAR, k)) continue;
      hasil[k] = { file: DAFTAR[k].file };
    }
    return hasil;
  }

  function mulai() {
    window.addEventListener('pointerdown', cobaSetelahGestur, true);
    window.addEventListener('mousedown', cobaSetelahGestur, true);
    window.addEventListener('touchstart', cobaSetelahGestur, true);
    window.addEventListener('keydown', cobaSetelahGestur, true);
    if (!timer) timer = window.setInterval(tick, JEDA_POLL);
    tick();
  }

  window.__jejakMusik = {
    status: status,
    konteks: function () { return konteks; },
    hitungKonteks: hitungKonteks,
    daftar: daftar,
    volume: volumeGlobal,
    putarUlang: function () {
      menungguGestur = false;
      if (konteks !== null) {
        var el = elemen[konteks];
        if (el) {
          transisi = null;
          try { el.volume = 0; } catch (e) {}
          mainkanEl(el, konteks, 0);
          mulaiFadeMasuk(konteks, 0);
        }
      }
      return status();
    }
  };

  mulai();
})();
