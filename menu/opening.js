/* ============================================================================
   opening.js — cutscene pembuka JEJAK sebelum gameplay hari 1.

   Dipicu dari tombol "Mulai Game" di menu utama (menu/main-menu.js). Selama
   cutscene berjalan, scene GDevelop masih Main_Menu (tidak ada mekanik game
   yang berjalan), lalu setelah selesai barulah game berpindah ke scene
   "Ingame Eksplor" seperti biasa. Tombol "Lanjutkan" (simpanan) tidak melewati
   cutscene ini.

   Struktur lima scene (dialog persis sesuai naskah):
     1. Teks   — layar hitam, empat paragraf narasi tampil bergantian.
     2. Gambar — Rangga menuju festival; subtitle narator lalu dialog Rangga.
     3. Gambar — sungai tercemar; subtitle narator lalu dua baris Rangga.
     4. Teks   — layar hitam, dua paragraf narasi lalu monolog Rangga.
     5. Gambar — Kepala Desa memberi misi; dialog lalu pudar ke gameplay.

   Semua teks (narasi, subtitle, dialog) adalah elemen UI di opening.css.
   Berkas gambar di menu/assets/opening/ tidak pernah diberi teks permanen.

   Kontrol:
     - Klik / Spasi / Enter / panah kanan : lanjut atau selesaikan ketikan
     - Esc atau tombol "Lewati"           : lewati seluruh cutscene
     - Narasi & subtitle maju otomatis; dialog karakter menunggu pemain
       (sama seperti dialog bawaan game).

   Untuk pengujian, tersedia window.__galagakOpening:
     mulai({onSelesai}), lewati(), maju(), aktif(), status(), skrip(),
     selesaiTransisi(), batal().
   ========================================================================== */

(function () {
  'use strict';

  if (window.__jejakOpeningLoaded) return;
  window.__jejakOpeningLoaded = true;

  var ID_ROOT = 'jejak-opening';

  /* --------------------------------------------------------------- naskah */

  // `peran`:
  //   narasi   — teks layar penuh di scene teks
  //   monolog  — teks layar penuh dengan label "RANGGA · MONOLOG"
  //   subtitle — subtitle narator di bilah letterbox bawah (scene gambar)
  //   dialog   — gelembung bicara bergaya dialog game (scene gambar)
  //
  // Isi kalimat TIDAK boleh diubah; ini naskah resmi pembuka.
  var SLIDES = [
    {
      id: 'pembuka-1',
      tipe: 'teks',
      baris: [
        { siapa: 'Narator', peran: 'narasi', teks: 'Di kota ini, festival tahunan selalu menjadi momen yang dinantikan oleh masyarakat.' },
        { siapa: 'Narator', peran: 'narasi', teks: 'Tahun ini, aku memutuskan untuk menjadi salah satu volunteer dan membantu persiapannya.' },
        { siapa: 'Narator', peran: 'narasi', teks: 'Namun, di balik kesibukan dan kemeriahan kota, ada masalah yang sering kali dianggap sepele.' },
        { siapa: 'Narator', peran: 'narasi', teks: 'Sampah yang dibuang sembarangan dan kepedulian masyarakat yang perlahan memudar.' }
      ]
    },
    {
      id: 'pembuka-2',
      tipe: 'gambar',
      gambar: 'menu/assets/opening/01-rangga-menuju-festival.png',
      alt: 'Rangga berjalan menuju lokasi festival tahunan di kota',
      baris: [
        { siapa: 'Narator', peran: 'subtitle', teks: 'Hari ini, aku sedang dalam perjalanan menuju lokasi festival.' },
        { siapa: 'Rangga', peran: 'dialog', teks: 'Sepertinya persiapannya sudah hampir selesai. Aku harus segera menemui panitia.' }
      ]
    },
    {
      id: 'pembuka-3',
      tipe: 'gambar',
      gambar: 'menu/assets/opening/02-sungai-tercemar.png',
      alt: 'Rangga memandang sungai kota yang penuh sampah',
      baris: [
        { siapa: 'Narator', peran: 'subtitle', teks: 'Sungai di kota ini terlihat penuh dengan sampah.' },
        { siapa: 'Rangga', peran: 'dialog', teks: '...Hah? Sejak kapan sungai ini jadi sekotor ini?' },
        { siapa: 'Rangga', peran: 'dialog', teks: 'Padahal festival akan segera dimulai.' }
      ]
    },
    {
      id: 'pembuka-4',
      tipe: 'teks',
      baris: [
        { siapa: 'Narator', peran: 'narasi', teks: 'Mungkin sebagian orang menganggap membuang satu bungkus sampah bukanlah masalah besar.' },
        { siapa: 'Narator', peran: 'narasi', teks: 'Namun, ketika banyak orang berpikir demikian, sampah perlahan menjadi masalah bagi semua orang.' },
        { siapa: 'Rangga', peran: 'monolog', teks: 'Apakah mereka tidak menyadari dampak dari kebiasaan itu?' }
      ]
    },
    {
      id: 'pembuka-5',
      tipe: 'gambar',
      gambar: 'menu/assets/opening/03-kepala-desa.png',
      alt: 'Rangga berbicara dengan Kepala Desa di tepi sungai',
      baris: [
        { siapa: 'Kepala Desa', peran: 'dialog', teks: 'Rangga! Kebetulan sekali kamu datang. Aku sedang memikirkan kondisi sungai kita.' },
        { siapa: 'Rangga', peran: 'dialog', teks: 'Saya juga baru melihatnya, Pak. Sungainya penuh sampah, padahal festival sebentar lagi.' },
        { siapa: 'Kepala Desa', peran: 'dialog', teks: 'Benar. Sampah yang dianggap sepele oleh banyak orang ternyata sudah menjadi masalah besar bagi kota kita.' },
        { siapa: 'Kepala Desa', peran: 'dialog', teks: 'Sebelum festival dimulai, tolong cari tahu penyebab pencemaran sungai ini dan temukan solusinya.' },
        { siapa: 'Rangga', peran: 'dialog', teks: 'Baik, Pak. Saya akan mencari tahu dan mencari solusinya.' },
        { siapa: 'Kepala Desa', peran: 'dialog', teks: 'Terima kasih, Rangga. Mulailah dari warga di sekitar sini. Mereka mungkin tahu sesuatu.' }
      ]
    }
  ];

  /* -------------------------------------------------------------- keadaan */

  var root = null;
  var panggung = null;
  var gambarEl = null;
  var teksLayarEl = null;
  var teksLabelEl = null;
  var teksIsiEl = null;
  var subtitleEl = null;
  var subJudulEl = null;
  var subTeksEl = null;
  var dialogEl = null;
  var namaEl = null;
  var namaSpanEl = null;
  var ketikDepanEl = null;
  var ketikSisaEl = null;
  var petunjukEl = null;
  var lewatiEl = null;
  var tiraiEl = null;

  var aktif = false;
  var sedangTransisi = false;
  var sudahAkhir = false;
  var indeksScene = -1;
  var indeksBaris = 0;
  // '' | 'teks' | 'monolog' | 'subtitle' | 'dialog' | 'menunggu' | 'akhir'
  var faseBaris = '';
  var onSelesai = null;

  var gen = 0;
  var timeouts = [];
  var intervalKetik = null;
  var ketikTeks = '';
  var ketikIndeks = 0;
  var ketikSelesai = false;

  var gambarPra = {};

  /* ----------------------------------------------------------- utilitas */

  function game() {
    return window.__galagakGame || null;
  }

  function kanvas() {
    var g = game();
    try {
      return g && g.getRenderer && g.getRenderer().getCanvas
        ? g.getRenderer().getCanvas() : null;
    } catch (e) {
      return null;
    }
  }

  function el(tag, kelas, teks) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    if (teks !== undefined && teks !== null) node.textContent = teks;
    return node;
  }

  function bersihkanTimer() {
    for (var i = 0; i < timeouts.length; i++) {
      window.clearTimeout(timeouts[i]);
    }
    timeouts = [];
    if (intervalKetik) {
      window.clearInterval(intervalKetik);
      intervalKetik = null;
    }
  }

  function jadwalkan(fn, ms) {
    var id = window.setTimeout(function () {
      var pos = timeouts.indexOf(id);
      if (pos >= 0) timeouts.splice(pos, 1);
      fn();
    }, ms);
    timeouts.push(id);
    return id;
  }

  // Lama narasi/subtitle tampil sebelum maju sendiri. Cukup lama untuk
  // dibaca tenang, tetapi tetap bisa dipercepat dengan klik / Spasi.
  function hitungTunda(teks) {
    var n = String(teks || '').length;
    return Math.max(3000, Math.min(6200, 1700 + n * 42));
  }

  /* --------------------------------------------------------------- DOM */

  function bangun() {
    if (root) return;

    root = el('div');
    root.id = ID_ROOT;
    root.setAttribute('aria-hidden', 'true');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Cutscene pembuka JEJAK');

    panggung = el('div', 'op-panggung');

    gambarEl = el('img', 'op-gambar');
    gambarEl.alt = '';
    gambarEl.draggable = false;
    panggung.appendChild(gambarEl);

    // Bilah letterbox sinematik (elemen UI, bukan bagian dari gambar).
    var atas = el('div', 'op-letterbox op-atas');
    var bawah = el('div', 'op-letterbox op-bawah');
    panggung.appendChild(atas);
    panggung.appendChild(bawah);

    // Teks layar penuh (scene teks tanpa gambar).
    teksLayarEl = el('div', 'op-teks-layar');
    var bungkus = el('div', 'op-teks-bungkus');
    teksLabelEl = el('div', 'op-teks-label');
    teksIsiEl = el('p', 'op-teks-isi');
    bungkus.appendChild(teksLabelEl);
    bungkus.appendChild(teksIsiEl);
    teksLayarEl.appendChild(bungkus);
    panggung.appendChild(teksLayarEl);

    // Subtitle narator di bilah bawah saat menampilkan ilustrasi.
    subtitleEl = el('div', 'op-subtitle');
    subJudulEl = el('div', 'op-sub-judul', 'NARATOR');
    subTeksEl = el('p', 'op-sub-teks');
    subtitleEl.appendChild(subJudulEl);
    subtitleEl.appendChild(subTeksEl);
    panggung.appendChild(subtitleEl);

    // Gelembung dialog karakter (meniru dialog bawaan game).
    dialogEl = el('div', 'op-dialog');
    var gelembung = el('div', 'op-gelembung');
    namaEl = el('div', 'op-nama');
    namaSpanEl = el('span');
    namaEl.appendChild(namaSpanEl);
    gelembung.appendChild(namaEl);
    var teksDialog = el('p', 'op-dialog-teks');
    ketikDepanEl = el('span');
    ketikSisaEl = el('span', 'op-sisa');
    teksDialog.appendChild(ketikDepanEl);
    teksDialog.appendChild(ketikSisaEl);
    gelembung.appendChild(teksDialog);
    dialogEl.appendChild(gelembung);
    panggung.appendChild(dialogEl);

    petunjukEl = el('div', 'op-petunjuk', 'Klik atau tekan Spasi untuk lanjut');

    lewatiEl = el('button', 'op-lewati', 'Lewati ▸');
    lewatiEl.type = 'button';
    lewatiEl.setAttribute('aria-label', 'Lewati cutscene pembuka');
    lewatiEl.addEventListener('click', function (e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      try { lewatiEl.blur(); } catch (err) {}
      lewati();
    });
    panggung.appendChild(petunjukEl);
    panggung.appendChild(lewatiEl);

    tiraiEl = el('div', 'op-tirai');
    panggung.appendChild(tiraiEl);

    root.appendChild(panggung);
    document.body.appendChild(root);

    root.addEventListener('click', function (e) {
      if (!aktif) return;
      if (e.target && e.target.closest && e.target.closest('.op-lewati')) return;
      e.preventDefault();
      e.stopPropagation();
      maju();
    });

    window.addEventListener('resize', function () {
      if (aktif) ukur();
    });
    document.addEventListener('fullscreenchange', function () {
      if (aktif) ukur();
    });

    // Jepit input selama cutscene supaya Space/Enter tidak bocor ke kanvas.
    window.addEventListener('keydown', function (e) {
      if (!aktif) return;
      var k = e.key;
      if (k === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        lewati();
        return;
      }
      if (k === ' ' || k === 'Spacebar' || k === 'Enter' || k === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        maju();
      }
    }, true);
    window.addEventListener('keyup', function (e) {
      if (!aktif) return;
      var k = e.key;
      if (k === ' ' || k === 'Spacebar' || k === 'Enter' || k === 'ArrowRight' || k === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  // Panggung 1920 x 1080 diskalakan mengikuti kotak kanvas game (letterbox
  // jendela di luar kanvas tetap hitam karena latar body hitam).
  function ukur() {
    if (!root) return;
    var k = kanvas();
    if (!k) return;
    var kotak = k.getBoundingClientRect();
    var skala = kotak.width / 1920;
    if (!isFinite(skala) || skala <= 0) skala = 1;
    root.style.left = kotak.left + 'px';
    root.style.top = kotak.top + 'px';
    root.style.transform = 'scale(' + skala + ')';
  }

  /* ------------------------------------------------------------ gambar */

  function praMuatGambar() {
    for (var i = 0; i < SLIDES.length; i++) {
      var s = SLIDES[i];
      if (s.tipe !== 'gambar' || !s.gambar || gambarPra[s.gambar]) continue;
      var im = new Image();
      im.src = s.gambar;
      gambarPra[s.gambar] = im;
      try {
        if (im.decode) im.decode().catch(function () {});
      } catch (e) {}
    }
  }

  function pasangLatar(slide) {
    teksLayarEl.classList.remove('op-teks-tampil', 'op-monolog');
    subtitleEl.classList.remove('op-sub-tampil');
    dialogEl.classList.remove('op-dialog-tampil');

    if (slide.tipe === 'gambar') {
      root.classList.add('op-mode-gambar');
      gambarEl.classList.remove('op-gambar-tampil', 'op-gerak');
      gambarEl.src = slide.gambar;
      gambarEl.alt = slide.alt || '';
      // Paksa reflow supaya fade-in dan gerak kamera mulai dari awal.
      void gambarEl.offsetWidth;
      gambarEl.classList.add('op-gambar-tampil');
      gambarEl.classList.add('op-gerak');
    } else {
      root.classList.remove('op-mode-gambar');
      gambarEl.classList.remove('op-gambar-tampil', 'op-gerak');
      gambarEl.removeAttribute('src');
      gambarEl.alt = '';
    }
  }

  /* ----------------------------------------------------------- alur scene */

  function jalankanScene(i, awal) {
    if (!aktif || sudahAkhir) return;
    if (i >= SLIDES.length) {
      akhirPembuka();
      return;
    }

    gen++;
    var token = gen;
    bersihkanTimer();
    sedangTransisi = true;
    faseBaris = '';
    indeksScene = i;
    indeksBaris = 0;
    petunjukEl.classList.remove('op-petunjuk-tampil');

    var slide = SLIDES[i];

    if (awal) {
      // Layar memang sudah hitam penuh; langsung pasang latar lalu mulai.
      pasangLatar(slide);
      jadwalkan(function () {
        if (!aktif || token !== gen) return;
        siapBaris();
      }, 560);
      return;
    }

    // Transisi halus: pudar ke hitam -> ganti isi -> pudar masuk lagi.
    tiraiEl.classList.add('op-tirai-tutup');
    jadwalkan(function () {
      if (!aktif || token !== gen) return;
      pasangLatar(slide);
      jadwalkan(function () {
        if (!aktif || token !== gen) return;
        tiraiEl.classList.remove('op-tirai-tutup');
        jadwalkan(function () {
          if (!aktif || token !== gen) return;
          siapBaris();
        }, 480);
      }, 180);
    }, 470);
  }

  function siapBaris() {
    if (!aktif || sudahAkhir) return;

    var slide = SLIDES[indeksScene];
    if (!slide) {
      akhirPembuka();
      return;
    }
    if (indeksBaris >= slide.baris.length) {
      jalankanScene(indeksScene + 1, false);
      return;
    }

    var b = slide.baris[indeksBaris];

    sedangTransisi = false;
    gen++;
    var token = gen;
    bersihkanTimer();

    if (slide.tipe === 'teks') {
      tampilkanTeks(b, token);
    } else if (b.peran === 'subtitle') {
      tampilkanSubtitle(b, token);
    } else {
      tampilkanDialog(b, token);
    }
  }

  function perbaruiPetunjuk() {
    if (!petunjukEl) return;
    petunjukEl.classList.toggle('op-petunjuk-tampil', faseBaris === 'dialog');
  }

  function tampilkanTeks(b, token) {
    var monolog = b.peran === 'monolog';
    faseBaris = monolog ? 'monolog' : 'teks';
    teksLabelEl.textContent = monolog ? 'RANGGA · MONOLOG' : '';
    teksIsiEl.textContent = b.teks;
    teksLayarEl.classList.toggle('op-monolog', monolog);
    void teksLayarEl.offsetWidth;
    teksLayarEl.classList.add('op-teks-tampil');
    perbaruiPetunjuk();

    jadwalkan(function () {
      if (!aktif || token !== gen) return;
      faseBaris = 'menunggu';
      teksLayarEl.classList.remove('op-teks-tampil');
      jadwalkan(function () {
        if (!aktif || token !== gen) return;
        majuBaris();
      }, 520);
    }, hitungTunda(b.teks));
  }

  function tampilkanSubtitle(b, token) {
    faseBaris = 'subtitle';
    subJudulEl.textContent = 'NARATOR';
    subTeksEl.textContent = b.teks;
    void subtitleEl.offsetWidth;
    subtitleEl.classList.add('op-sub-tampil');
    perbaruiPetunjuk();

    jadwalkan(function () {
      if (!aktif || token !== gen) return;
      faseBaris = 'menunggu';
      subtitleEl.classList.remove('op-sub-tampil');
      jadwalkan(function () {
        if (!aktif || token !== gen) return;
        majuBaris();
      }, 480);
    }, hitungTunda(b.teks));
  }

  function tampilkanDialog(b, token) {
    faseBaris = 'dialog';
    namaSpanEl.textContent = b.siapa;
    dialogEl.classList.add('op-dialog-tampil');

    ketikTeks = b.teks;
    ketikIndeks = 0;
    ketikSelesai = false;
    ketikDepanEl.textContent = '';
    ketikSisaEl.textContent = b.teks;
    mulaiKetik(token);
    perbaruiPetunjuk();
  }

  function mulaiKetik(token) {
    if (intervalKetik) {
      window.clearInterval(intervalKetik);
      intervalKetik = null;
    }
    intervalKetik = window.setInterval(function () {
      if (!aktif || token !== gen) {
        window.clearInterval(intervalKetik);
        intervalKetik = null;
        return;
      }
      ketikIndeks++;
      ketikDepanEl.textContent = ketikTeks.slice(0, ketikIndeks);
      ketikSisaEl.textContent = ketikTeks.slice(ketikIndeks);
      if (ketikIndeks >= ketikTeks.length) selesaikanKetik();
    }, 26);
  }

  function selesaikanKetik() {
    if (intervalKetik) {
      window.clearInterval(intervalKetik);
      intervalKetik = null;
    }
    ketikIndeks = ketikTeks.length;
    ketikDepanEl.textContent = ketikTeks;
    ketikSisaEl.textContent = '';
    ketikSelesai = true;
  }

  function majuBaris() {
    if (!aktif || sudahAkhir) return;
    var slide = SLIDES[indeksScene];
    if (!slide) return;
    if (indeksBaris + 1 < slide.baris.length) {
      indeksBaris++;
      siapBaris();
    } else {
      jalankanScene(indeksScene + 1, false);
    }
  }

  /* ------------------------------------------------------------- kontrol */

  function maju() {
    if (!aktif || sudahAkhir || sedangTransisi) return false;

    if (faseBaris === 'teks' || faseBaris === 'monolog' || faseBaris === 'subtitle') {
      gen++;
      var token = gen;
      bersihkanTimer();
      faseBaris = 'menunggu';
      sedangTransisi = true;
      petunjukEl.classList.remove('op-petunjuk-tampil');
      teksLayarEl.classList.remove('op-teks-tampil');
      subtitleEl.classList.remove('op-sub-tampil');
      jadwalkan(function () {
        if (!aktif || token !== gen) return;
        sedangTransisi = false;
        majuBaris();
      }, 330);
      return true;
    }

    if (faseBaris === 'dialog') {
      if (!ketikSelesai) {
        selesaikanKetik();
        return true;
      }
      gen++;
      var token2 = gen;
      bersihkanTimer();
      faseBaris = 'menunggu';
      sedangTransisi = true;
      petunjukEl.classList.remove('op-petunjuk-tampil');
      dialogEl.classList.remove('op-dialog-tampil');
      jadwalkan(function () {
        if (!aktif || token2 !== gen) return;
        sedangTransisi = false;
        majuBaris();
      }, 250);
      return true;
    }

    return false;
  }

  function akhirPembuka() {
    if (!aktif || sudahAkhir) return false;
    sudahAkhir = true;
    gen++;
    var token = gen;
    bersihkanTimer();
    faseBaris = 'akhir';
    petunjukEl.classList.remove('op-petunjuk-tampil');
    teksLayarEl.classList.remove('op-teks-tampil');
    subtitleEl.classList.remove('op-sub-tampil');
    dialogEl.classList.remove('op-dialog-tampil');
    gambarEl.classList.remove('op-gambar-tampil');
    tiraiEl.classList.add('op-tirai-tutup');

    var cb = onSelesai;
    onSelesai = null;

    // Tunggu layar benar-benar hitam sebelum menyerahkan kendali ke menu
    // utama (yang memuat aset kota di balik layar hitam ini).
    jadwalkan(function () {
      if (token !== gen) return;
      if (typeof cb === 'function') {
        try {
          cb();
        } catch (e) {
          console.error('[Opening] callback selesai gagal:', e);
          selesaiTransisi();
        }
      } else {
        selesaiTransisi();
      }
    }, 700);
    return true;
  }

  function lewati() {
    if (!aktif || sudahAkhir) return false;
    return akhirPembuka();
  }

  // Dipanggil menu utama setelah gameplay benar-benar siap digambar:
  // pudarkan lapisan hitam cutscene memperlihatkan kota.
  function selesaiTransisi() {
    if (!aktif) return false;
    gen++;
    var token = gen;
    bersihkanTimer();
    root.classList.add('op-menutup');
    jadwalkan(function () {
      if (!aktif || token !== gen) return;
      tutupPaksa();
    }, 760);
    return true;
  }

  function tutupPaksa() {
    bersihkanTimer();
    gen++;
    aktif = false;
    sedangTransisi = false;
    sudahAkhir = false;
    faseBaris = '';
    onSelesai = null;
    indeksScene = -1;
    indeksBaris = 0;
    ketikSelesai = false;
    if (root) {
      root.classList.remove('op-tampil', 'op-menutup', 'op-mode-gambar');
      root.setAttribute('aria-hidden', 'true');
    }
    if (gambarEl) gambarEl.classList.remove('op-gambar-tampil', 'op-gerak');
    if (teksLayarEl) teksLayarEl.classList.remove('op-teks-tampil', 'op-monolog');
    if (subtitleEl) subtitleEl.classList.remove('op-sub-tampil');
    if (dialogEl) dialogEl.classList.remove('op-dialog-tampil');
    if (petunjukEl) petunjukEl.classList.remove('op-petunjuk-tampil');
    if (tiraiEl) tiraiEl.classList.remove('op-tirai-tutup');
  }

  function batal() {
    if (!aktif) return false;
    tutupPaksa();
    return true;
  }

  function mulai(opsi) {
    if (aktif) return false;
    bangun();
    ukur();
    opsi = opsi || {};
    onSelesai = typeof opsi.onSelesai === 'function' ? opsi.onSelesai : null;

    bersihkanTimer();
    gen++;
    aktif = true;
    sedangTransisi = false;
    sudahAkhir = false;
    indeksScene = -1;
    indeksBaris = 0;
    faseBaris = '';
    ketikSelesai = false;

    praMuatGambar();

    // Bersihkan sisa tampilan sebelumnya (kalau pernah diputar lalu ditutup).
    gambarEl.classList.remove('op-gambar-tampil', 'op-gerak');
    gambarEl.removeAttribute('src');
    gambarEl.alt = '';
    teksLayarEl.classList.remove('op-teks-tampil', 'op-monolog');
    subtitleEl.classList.remove('op-sub-tampil');
    dialogEl.classList.remove('op-dialog-tampil');
    petunjukEl.classList.remove('op-petunjuk-tampil');
    tiraiEl.classList.remove('op-tirai-tutup');

    root.classList.remove('op-menutup', 'op-mode-gambar');
    root.classList.add('op-tampil');
    root.setAttribute('aria-hidden', 'false');
    ukur();

    var token = gen;
    // Jeda singkat Hitam -> narasi pertama memudar masuk.
    jadwalkan(function () {
      if (!aktif || token !== gen) return;
      jalankanScene(0, true);
    }, 420);

    return true;
  }

  function teksSekarang() {
    var slide = SLIDES[indeksScene];
    if (!slide) return '';
    var b = slide.baris[indeksBaris];
    return b ? b.teks : '';
  }

  function status() {
    var slide = SLIDES[indeksScene];
    return {
      aktif: aktif,
      scene: indeksScene,
      sceneId: slide ? slide.id : null,
      tipe: slide ? slide.tipe : null,
      baris: indeksBaris,
      totalBaris: slide ? slide.baris.length : 0,
      fase: faseBaris,
      teks: teksSekarang(),
      ketikSelesai: ketikSelesai,
      transisi: sedangTransisi,
      sudahAkhir: sudahAkhir
    };
  }

  /* --------------------------------------------------------------- ekspor */

  window.__galagakOpening = {
    mulai: mulai,
    lewati: lewati,
    maju: maju,
    aktif: function () { return aktif; },
    status: status,
    skrip: function () { return SLIDES; },
    selesaiTransisi: selesaiTransisi,
    batal: batal
  };
})();
