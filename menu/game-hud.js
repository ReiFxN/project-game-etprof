/* ============================================================================
   game-hud.js — HUD gameplay desain Figma untuk scene "Ingame Eksplor".

   Cara kerja:
   1. Selama scene aktif bernama "Ingame Eksplor", overlay HTML ini tampil di
      atas kanvas, mengikuti posisi dan skala kanvas.
   2. HUD bawaan GDevelop disembunyikan (bukan dihapus): plakat tanggal/hari.
      Objeknya tetap ada di proyek, jadi scene lain tidak terpengaruh dan
      perubahan ini bisa dibatalkan kapan saja.
      Fitur STATISTIK (tombol STAT + panel KONSERVATOR/HUMANIS/PETAKA), fitur
      PETA (scene "Maps Page"), fitur PROGRESS (tombol progress_button + panel
      "Lihat progress kamu dalam meyakinkan para Kanti"), dan prompt/obrolan F
      lama (Prezz_F, Sekilas_Ingfo, lu_kata_lucu_begitu) sudah dihapus dari
      proyek, bukan sekadar disembunyikan.
   3. Tombol "LATIHAN DEBAT" di overlay tidak memanggil event GDevelop secara
      langsung (event-nya tidak diekspor sebagai fungsi publik). Yang dipakai:
      klik sintetis ke kanvas, tepat di atas plakat asli "LATIHAN KONFRONTASI".
      Plakat itu dibuat transparan (opacity 0) tapi tetap bisa diklik, jadi
      seluruh logika asli — termasuk dialog TOLAK/IKUT — berjalan seperti biasa.
      Plakat QUEST hanya informasi (di Figma tidak ada panah), jadi tidak
      diklik; plakat "ADA EVENT" aslinya hanya memunculkan teks berjalan yang
      tidak ada di desain baru.
   4. Begitu scene berganti, semua objek asli dikembalikan ke keadaan semula.

   Yang perlu diketahui saat mengubah file ini:
   - `replaceScene()` tidak dipakai di sini; HUD hanya membaca keadaan scene.
   - `hide(true)` membuat objek tidak bisa diklik, sedangkan `setOpacity(0)`
     hanya menyembunyikan gambarnya. Untuk plakat yang masih perlu diklik,
     yang dipakai adalah setOpacity(0).
   - Posisi semua elemen memakai piksel desain 1920 x 1080 (sama dengan kanvas).
   ========================================================================== */

(function () {
  'use strict';

  var SCENE_KOTA = 'Ingame Eksplor';
  var ID_ROOT = 'jejak-hud';

  // Waktu hari (PAGI/SIANG/MALAM) tidak ada di desain Figma, jadi default-nya
  // tidak ditampilkan supaya HUD sama persis dengan frame 27:2. Ubah ke true
  // kalau suatu saat informasinya mau dimunculkan lagi (ditulis kecil di bawah
  // plakat hari, di luar area desain).
  var TAMPILKAN_FASE = false;

  // Teks quest bawaan. Di Figma bunyinya "Bersihkan sampah di sungai".
  // Sejak ada NPC pemberi quest (menu/npc-quest.js), isi plakat ini mengikuti
  // keadaan quest: sebelum bicara dengan warga, sesudah quest diberikan, dan
  // sesudah selesai. Nilai di bawah hanya dipakai kalau modul itu tidak ada.
  var TEKS_QUEST = 'Bersihkan sampah di sungai';

  // Objek bawaan yang disembunyikan total (tidak perlu diklik lagi).
  //   Container_Tanggal, Hari, Phaserrrr, Lokasi, Kota -> plakat SITUARA/DAY/PAGI
  //   protips            -> belah ketupat biru bertanda "?" di bawah plakat
  // Tombol STAT dan panel statistiknya, tombol PROGRESS beserta panel
  // "Lihat progress kamu dalam meyakinkan para Kanti", serta prompt/obrolan
  // F lama (Prezz_F, Sekilas_Ingfo, lu_kata_lucu_begitu) sudah DIHAPUS dari
  // proyek (data.js), jadi tidak lagi perlu disembunyikan di sini.
  var SEMBUNYIKAN = [
    'Container_Tanggal', 'Hari', 'Phaserrrr', 'Lokasi', 'Kota',
    'protips'
  ];

  // Objek bawaan yang dibuat transparan tapi tetap bisa diklik. Klik dari
  // overlay diteruskan ke tengah objek ini.
  //   Pilihan_tigha = plakat "LATIHAN KONFRONTASI" -> sasaran tombol latihan
  //   Pilihan_suatu/duwa = plakat "ADA EVENT"; hanya ikut disembunyikan karena
  //   tidak ada padanannya di desain Figma.
  var TRANSPARAN = ['Pilihan_suatu', 'Pilihan_duwa', 'Pilihan_tigha'];

  var root = null;
  var panggung = null;
  var teksFase = null;
  var teksAngka = null;
  var teksKoin = null;
  var teksQuestEl = null;
  var teksHitungEl = null;

  // Plakat quest + panel detailnya.
  var questEl = null;
  var detailEl = null;
  var qdNamaEl = null;
  var qdObjekEl = null;
  var qdDaftarEl = null;
  var qdKakiEl = null;
  var detailTerbuka = false;
  var hoverQuest = false;

  var sedangTampil = false;
  var jejakSembunyi = [];
  var jejakOpacity = [];
  var posisiAwal = {};
  var faseTerakhir = '';

  /* ------------------------------------------------------------ utilitas */

  function game() {
    return window.__galagakGame || null;
  }

  function sceneAktif() {
    var g = game();
    try {
      var stack = g && g.getSceneStack && g.getSceneStack();
      return stack && stack.getCurrentScene ? stack.getCurrentScene() : null;
    } catch (e) {
      return null;
    }
  }

  function namaScene() {
    var sc = sceneAktif();
    return sc && sc.getName ? sc.getName() : null;
  }

  function ambil(nama) {
    var sc = sceneAktif();
    if (!sc || !sc.getObjects) return [];
    try {
      return sc.getObjects(nama) || [];
    } catch (e) {
      return [];
    }
  }

  function bacaTeks(nama) {
    var daftar = ambil(nama);
    for (var i = 0; i < daftar.length; i++) {
      try {
        if (typeof daftar[i].getText === 'function') return daftar[i].getText();
      } catch (e) {}
    }
    return '';
  }

  /* --------------------------------------------------------------- bangun */

  function el(tag, kelas) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    return node;
  }

  function gambar(kelas, src) {
    var node = el('img', kelas);
    node.src = 'menu/assets/gui/' + src;
    node.alt = '';
    node.draggable = false;
    return node;
  }

  function bangun() {
    if (root) return;

    root = el('div');
    root.id = ID_ROOT;
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', 'HUD permainan JEJAK');

    panggung = el('div', 'jh-panggung');

    // ---- indikator hari (Figma 27:25) ----
    var hari = el('div', 'jh-hari');
    hari.appendChild(gambar('jh-hari-pelat', 'pelat-hari.svg'));

    var label = el('div', 'jh-hari-label');
    label.textContent = 'DAY';
    hari.appendChild(label);

    teksAngka = el('div', 'jh-hari-angka');
    teksAngka.textContent = '01';
    hari.appendChild(teksAngka);
    panggung.appendChild(hari);

    if (TAMPILKAN_FASE) {
      teksFase = el('div', 'jh-fase');
      teksFase.textContent = '';
      panggung.appendChild(teksFase);
    }

    // ---- koin (tambahan untuk Papan Kota) ----
    // Angkanya dibaca dari menu/kota-papan.js; HUD hanya menampilkannya.
    var koin = el('div', 'jh-koin');
    koin.appendChild(gambar('jh-koin-ikon', 'ikon-koin.svg'));
    teksKoin = el('div', 'jh-koin-angka');
    teksKoin.textContent = '0';
    koin.appendChild(teksKoin);
    var labelKoin = el('div', 'jh-koin-label');
    labelKoin.textContent = 'KOIN';
    koin.appendChild(labelKoin);
    panggung.appendChild(koin);

    // ---- quest (Figma 27:35) ----
    // Plakat quest bisa diklik untuk membuka panel detail (judul, objektif,
    // dan status tiap warga). Panelnya hanya informasi, tidak mempause game.
    questEl = el('div', 'jh-quest');
    questEl.setAttribute('role', 'button');
    // tabindex -1: plakat bisa diklik dengan mouse, tetapi tidak ikut masuk
    // urutan Tab supaya fokus keyboard tidak "nyangkut" di HUD saat bermain
    // (Spasi/Enter tetap dipakai dialog game).
    questEl.setAttribute('tabindex', '-1');
    questEl.setAttribute('aria-label', 'Detail quest');
    questEl.setAttribute('aria-expanded', 'false');
    questEl.appendChild(gambar('jh-quest-pelat', 'pelat-quest.svg'));
    questEl.appendChild(gambar('jh-quest-ikon', 'ikon-quest.svg'));

    var questJudul = el('div', 'jh-quest-judul');
    questJudul.textContent = 'QUEST';
    questEl.appendChild(questJudul);

    var questKet = el('div', 'jh-quest-ket');
    questKet.textContent = TEKS_QUEST;
    questEl.appendChild(questKet);
    teksQuestEl = questKet;

    // Penghitung objektif ("0/3"). Hanya tampil selama quest masih berjalan;
    // angkanya dibaca dari menu/npc-quest.js.
    var questHitung = el('div', 'jh-quest-hitung');
    questHitung.textContent = '';
    questEl.appendChild(questHitung);
    teksHitungEl = questHitung;

    questEl.addEventListener('click', function (e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      // Lepas fokus supaya Spasi/Enter berikutnya tetap diteruskan ke game.
      try { questEl.blur(); } catch (err) {}
      toggleDetail();
    });
    questEl.addEventListener('mouseenter', function () {
      hoverQuest = true;
      perbaruiKursor();
    });
    questEl.addEventListener('mouseleave', function () {
      hoverQuest = false;
      perbaruiKursor();
    });
    panggung.appendChild(questEl);

    // ---- panel detail quest ----
    detailEl = el('div', 'jh-quest-detail');
    detailEl.setAttribute('role', 'dialog');
    detailEl.setAttribute('aria-label', 'Detail quest');
    detailEl.setAttribute('aria-hidden', 'true');

    var qdKepala = el('div', 'jh-qd-kepala');
    var qdLabel = el('div', 'jh-qd-label');
    qdLabel.textContent = 'DETAIL QUEST';
    qdKepala.appendChild(qdLabel);
    var qdTutup = el('button', 'jh-qd-tutup');
    qdTutup.type = 'button';
    qdTutup.setAttribute('aria-label', 'Tutup detail quest');
    qdTutup.textContent = '\u00d7';
    qdTutup.addEventListener('click', function (e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      try { qdTutup.blur(); } catch (err) {}
      tutupDetail();
    });
    qdKepala.appendChild(qdTutup);
    detailEl.appendChild(qdKepala);

    qdNamaEl = el('div', 'jh-qd-nama');
    detailEl.appendChild(qdNamaEl);

    qdObjekEl = el('div', 'jh-qd-objek');
    detailEl.appendChild(qdObjekEl);

    qdDaftarEl = el('ul', 'jh-qd-daftar');
    detailEl.appendChild(qdDaftarEl);

    qdKakiEl = el('div', 'jh-qd-kaki');
    detailEl.appendChild(qdKakiEl);

    panggung.appendChild(detailEl);

    // ---- aksi latihan debat (Figma 27:49) ----
    var aksi = el('button', 'jh-aksi');
    aksi.type = 'button';
    aksi.setAttribute('aria-label', 'Latihan debat');
    aksi.appendChild(gambar('jh-aksi-pelat', 'pelat-aksi.svg'));
    aksi.appendChild(gambar('jh-aksi-ikon', 'ikon-debat.svg'));

    var aksiJudul = el('div', 'jh-aksi-judul');
    aksiJudul.textContent = 'LATIHAN DEBAT';
    aksi.appendChild(aksiJudul);

    var aksiKet = el('div', 'jh-aksi-ket');
    aksiKet.textContent = 'Klik untuk memulai';
    aksi.appendChild(aksiKet);

    aksi.appendChild(gambar('jh-aksi-panah', 'panah.svg'));

    aksi.addEventListener('click', function () {
      teruskKlik('Pilihan_tigha');
    });
    panggung.appendChild(aksi);

    root.appendChild(panggung);
    document.body.appendChild(root);

    window.addEventListener('resize', ukur);
    document.addEventListener('fullscreenchange', ukur);
  }

  /* ---------------------------------------------------- detail quest */

  // Isi panel detail dibaca dari menu/npc-quest.js (detail()). Modul itu yang
  // tahu siapa saja warga tahap ini dan mana yang sudah/gagal diajak bicara.
  function isiDetail() {
    var d = null;
    try {
      if (window.__galagakQuest && window.__galagakQuest.detail) d = window.__galagakQuest.detail();
    } catch (e) {
      d = null;
    }
    if (!d) return false;

    if (qdNamaEl) qdNamaEl.textContent = d.judul || 'Quest';
    if (qdObjekEl) qdObjekEl.textContent = d.objektif || 'Quest belum diterima';

    if (qdDaftarEl) {
      qdDaftarEl.textContent = '';
      var orang = d.orang || [];
      for (var i = 0; i < orang.length; i++) {
        var li = el('li', 'jh-qd-orang');
        if (orang[i].sudah) li.classList.add('jh-qd-beres');
        if (orang[i].gagal) li.classList.add('jh-qd-gagal');

        var nama = el('span', 'jh-qd-orang-nama');
        nama.textContent = orang[i].nama;
        li.appendChild(nama);

        var status = el('span', 'jh-qd-orang-status');
        status.textContent = orang[i].gagal ? 'Gagal' : (orang[i].sudah ? 'Sudah' : 'Belum');
        li.appendChild(status);
        qdDaftarEl.appendChild(li);
      }
    }

    if (qdKakiEl) {
      if (d.selesai) {
        qdKakiEl.textContent = 'Quest selesai. Bangun fasilitas lewat Papan Kota.';
      } else if (!d.diterima) {
        qdKakiEl.textContent = 'Bicara dengan Pak Rusdi di Siteba untuk menerima quest.';
      } else if (d.akhir) {
        qdKakiEl.textContent = 'Temui Pak Rusdi di ' + (d.tempat || 'Bazar') +
          '. Dialog terima kasihnya menutup cerita hari ini.';
      } else if (d.siapLapor) {
        qdKakiEl.textContent = 'Semua sudah diajak bicara. Lapor ke Pak Rusdi di ' +
          (d.tempat || 'Siteba') + '.';
      } else {
        qdKakiEl.textContent = 'Cari ' + (d.total - d.bicara) + ' warga lagi di Bazar.';
      }
    }
    return true;
  }

  function bukaDetail() {
    if (!detailEl) return false;
    if (!isiDetail()) return false;
    detailTerbuka = true;
    detailEl.classList.add('jh-qd-tampil');
    detailEl.setAttribute('aria-hidden', 'false');
    if (questEl) questEl.setAttribute('aria-expanded', 'true');
    perbaruiKursor();
    return true;
  }

  function tutupDetail() {
    if (!detailEl || !detailTerbuka) return false;
    detailTerbuka = false;
    detailEl.classList.remove('jh-qd-tampil');
    detailEl.setAttribute('aria-hidden', 'true');
    if (questEl) questEl.setAttribute('aria-expanded', 'false');
    perbaruiKursor();
    return true;
  }

  function toggleDetail() {
    if (detailTerbuka) return tutupDetail();
    return bukaDetail();
  }

  /* ---------------------------------------------------------------- kursor */

  // Sama seperti menu/npc-quest.js dan menu/kota-papan.js: game menggambar
  // kursornya sendiri di dalam kanvas, sedangkan plakat quest dan panel detail
  // adalah HTML di atasnya. Selama penunjuk berada di atas plakat/panel, kursor
  // gambar disembunyikan dan kursor asli dipakai supaya tidak "tenggelam".
  var OBJEK_KURSOR = ['cursor'];
  var kursorAktif = false;

  function kanvasEl() {
    var g = game();
    try {
      return g && g.getRenderer && g.getRenderer().getCanvas
        ? g.getRenderer().getCanvas() : null;
    } catch (e) {
      return null;
    }
  }

  function kursorPerlu() {
    return detailTerbuka || hoverQuest;
  }

  function rawatKursor() {
    for (var i = 0; i < OBJEK_KURSOR.length; i++) {
      var daftar = ambil(OBJEK_KURSOR[i]);
      for (var j = 0; j < daftar.length; j++) {
        try {
          if (daftar[j].isVisible()) daftar[j].hide(true);
        } catch (e) {}
      }
    }
    var k = kanvasEl();
    if (k && k.style.cursor !== 'default') k.style.cursor = 'default';
  }

  function pulihkanKursor() {
    for (var i = 0; i < OBJEK_KURSOR.length; i++) {
      var daftar = ambil(OBJEK_KURSOR[i]);
      for (var j = 0; j < daftar.length; j++) {
        try {
          daftar[j].hide(false);
        } catch (e) {}
      }
    }
    var k = kanvasEl();
    if (k) k.style.cursor = '';
  }

  function perbaruiKursor() {
    var perlu = kursorPerlu();
    if (perlu === kursorAktif) return;
    kursorAktif = perlu;
    if (perlu) rawatKursor();
    else pulihkanKursor();
  }

  function lupakanHover() {
    hoverQuest = false;
    perbaruiKursor();
  }

  /* ------------------------------------------------------ sembunyikan HUD */

  function sembunyikanAsli() {
    if (jejakSembunyi.length || jejakOpacity.length) return;

    SEMBUNYIKAN.forEach(function (nama) {
      ambil(nama).forEach(function (o) {
        try {
          jejakSembunyi.push({ objek: o, tampak: o.isVisible() });
          o.hide(true);
        } catch (e) {}
      });
    });

    TRANSPARAN.forEach(function (nama) {
      ambil(nama).forEach(function (o) {
        try {
          jejakOpacity.push({ objek: o, opasitas: o.getOpacity() });
          o.setOpacity(0);
          // Simpan posisi asli: plakat bergeser saat diklik (Tween), dan klik
          // berikutnya harus tetap dihitung dari posisi semula.
          if (!posisiAwal[nama]) {
            posisiAwal[nama] = { x: o.getX(), y: o.getY() };
          }
        } catch (e) {}
      });
    });
  }

  function kembalikanAsli() {
    jejakSembunyi.forEach(function (catatan) {
      try {
        catatan.objek.hide(!catatan.tampak);
      } catch (e) {}
    });
    jejakOpacity.forEach(function (catatan) {
      try {
        catatan.objek.setOpacity(catatan.opasitas);
      } catch (e) {}
    });
    jejakSembunyi = [];
    jejakOpacity = [];
    posisiAwal = {};
  }

  /* ------------------------------------------------------------- skala */

  function ukur() {
    if (!root || !panggung) return;
    var g = game();
    var kanvas = null;
    try {
      kanvas = g.getRenderer().getCanvas();
    } catch (e) {}
    if (!kanvas) return;

    var kotak = kanvas.getBoundingClientRect();
    var skala = kotak.width / 1920;
    if (!isFinite(skala) || skala <= 0) skala = 1;

    panggung.style.left = kotak.left + 'px';
    panggung.style.top = kotak.top + 'px';
    panggung.style.transform = 'scale(' + skala + ')';
  }

  /* --------------------------------------------------------- teruskan klik */

  // Klik sintetis ke kanvas tepat di tengah objek bawaan. Peristiwa ini
  // ditangkap GDevelop seperti klik mouse biasa, jadi logika aslinya jalan.
  function teruskKlik(nama) {
    var g = game();
    var kanvas = null;
    try {
      kanvas = g.getRenderer().getCanvas();
    } catch (e) {}
    if (!kanvas) return false;

    var daftar = ambil(nama);
    if (!daftar.length) return false;
    var o = daftar[0];

    // Kembalikan posisi asli supaya titik klik tidak melenceng setelah beberapa
    // kali ditekan (plakat aslinya bergeser sedikit setiap diklik).
    var awal = posisiAwal[nama];
    try {
      if (awal) {
        o.setX(awal.x);
        o.setY(awal.y);
      }
    } catch (e) {}

    var kotak = null;
    try {
      kotak = o.getAABB ? o.getAABB() : null;
    } catch (e) {}
    if (!kotak || !isFinite(kotak.min[0])) return false;

    var tengahX = (kotak.min[0] + kotak.max[0]) / 2;
    var tengahY = (kotak.min[1] + kotak.max[1]) / 2;

    var rect = kanvas.getBoundingClientRect();
    var layarX = rect.left + (tengahX / 1920) * rect.width;
    var layarY = rect.top + (tengahY / 1080) * rect.height;

    try {
      var dasar = {
        bubbles: true, cancelable: true, clientX: layarX, clientY: layarY,
        view: window, button: 0, buttons: 0
      };
      kanvas.dispatchEvent(new MouseEvent('mousemove', dasar));
      kanvas.dispatchEvent(new MouseEvent('mousedown',
        Object.assign({}, dasar, { buttons: 1 })));
      kanvas.dispatchEvent(new MouseEvent('mouseup', dasar));
      kanvas.dispatchEvent(new MouseEvent('click', dasar));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------------------------------------------------- isi HUD */

  function perbaruiIsi() {
    // "DAY-1" -> "01"
    var hari = bacaTeks('Hari');
    var angka = hari ? hari.match(/(\d+)/) : null;
    var nomor = angka ? angka[1] : '';
    if (nomor) {
      nomor = ('0' + nomor).slice(-2);
      if (teksAngka && teksAngka.textContent !== nomor) teksAngka.textContent = nomor;
    }

    if (teksFase) {
      var fase = (bacaTeks('Phaserrrr') || '').trim();
      if (fase !== faseTerakhir) {
        faseTerakhir = fase;
        teksFase.textContent = fase;
        teksFase.style.display = fase ? '' : 'none';
      }
    }

    // Koin dibaca dari modul Papan Kota (menu/kota-papan.js). Kalau modul itu
    // belum ada, angka tetap 0 dan HUD tidak error.
    if (teksKoin) {
      var papan = window.__galagakPapan;
      var jumlah = 0;
      try {
        jumlah = papan && papan.koin ? papan.koin() : 0;
      } catch (e) {
        jumlah = 0;
      }
      var teks = String(jumlah);
      if (teksKoin.textContent !== teks) teksKoin.textContent = teks;
    }

    // Teks quest mengikuti NPC pemberi quest (menu/npc-quest.js): belum ada
    // quest, quest aktif, atau quest selesai.
    if (teksQuestEl) {
      var quest = TEKS_QUEST;
      try {
        if (window.__galagakQuest && window.__galagakQuest.teks) {
          quest = window.__galagakQuest.teks();
        }
      } catch (e) {
        quest = TEKS_QUEST;
      }
      if (teksQuestEl.textContent !== quest) teksQuestEl.textContent = quest;
    }

    // Penghitung objektif: "0/3" -> "3/3". Disembunyikan kalau quest belum
    // diterima atau sudah selesai.
    if (teksHitungEl) {
      var hitung = '';
      try {
        if (window.__galagakQuest && window.__galagakQuest.hitung) {
          hitung = window.__galagakQuest.hitung() || '';
        }
      } catch (e) {
        hitung = '';
      }
      if (teksHitungEl.textContent !== hitung) teksHitungEl.textContent = hitung;
      teksHitungEl.classList.toggle('jh-tampil', !!hitung);
    }
  }

  /* ------------------------------------------------------------ daur */

  // Saat dialog/panel game terbuka, klik di area HUD tidak boleh mengganggu.
  // Dialog bawaan game (pilihan TOLAK/IKUT atau dialog cerita dengan
  // letterbox) sedang tampil.
  function dialogTerbuka() {
    var nama = ['Pesan_kesan', 'Ikut_mini', 'Tolak_mini'];
    for (var i = 0; i < nama.length; i++) {
      var daftar = ambil(nama[i]);
      for (var j = 0; j < daftar.length; j++) {
        try {
          if (daftar[j].isVisible()) return true;
        } catch (e) {}
      }
    }
    // Dialog cerita (dialognya_dialog) memakai gelembung bicara di kiri atas,
    // tempat yang sama dengan plakat quest dan tombol aksi. Kalau plakat itu
    // tetap tampil, kalimat panjang tertutup separuh. Jadi selama dialog
    // cerita terbuka, HUD kiri atas diredupkan/disembunyikan.
    var teks = ambil('dialognya_dialog');
    for (var k = 0; k < teks.length; k++) {
      try {
        if (teks[k].isVisible()) return true;
      } catch (e) {}
    }
    return false;
  }

  function tampil() {
    bangun();
    ukur();
    sembunyikanAsli();
    root.classList.add('jh-tampil');
    sedangTampil = true;
  }

  function sembunyi() {
    if (root) root.classList.remove('jh-tampil');
    tutupDetail();
    hoverQuest = false;
    perbaruiKursor();
    kembalikanAsli();
    sedangTampil = false;
  }

  function periksa() {
    var nama = namaScene();
    if (nama === SCENE_KOTA) {
      if (!sedangTampil) tampil();
      // HUD asli bisa muncul kembali kalau event game memanggil hide(false).
      // Pastikan tetap tersembunyi selama overlay aktif.
      SEMBUNYIKAN.forEach(function (n) {
        ambil(n).forEach(function (o) {
          try { if (o.isVisible()) o.hide(true); } catch (e) {}
        });
      });
      TRANSPARAN.forEach(function (n) {
        ambil(n).forEach(function (o) {
          try { if (o.getOpacity() !== 0) o.setOpacity(0); } catch (e) {}
        });
      });
      perbaruiIsi();
      ukur();
      if (root) root.classList.toggle('jh-redup', dialogTerbuka());
      // Selama dialog cerita terbuka plakat quest disembunyikan, jadi panel
      // detailnya juga harus ikut ditutup supaya tidak menggantung.
      if (root && root.classList.contains('jh-redup')) {
        if (detailTerbuka) tutupDetail();
        if (hoverQuest) {
          hoverQuest = false;
          perbaruiKursor();
        }
      }
      // Status warga bisa berubah saat panel terbuka (habis debat), jadi
      // isinya disegarkan tiap putaran.
      if (detailTerbuka) isiDetail();
      // hideCursor() milik game menulis "none" ke kanvas tiap frame; tulis
      // ulang dari sini sebagai cadangan.
      if (kursorAktif) rawatKursor();
    } else if (sedangTampil) {
      sembunyi();
    }
  }

  // Escape menutup panel detail (dan tidak diteruskan ke game, supaya menu jeda
  // tidak ikut terbuka). Selama dialog bawaan terbuka, dialog itu yang
  // mengurus Escape — panel sudah ditutup oleh periksa().
  window.addEventListener('keydown', function (e) {
    if (!detailTerbuka) return;
    if (e.key !== 'Escape') return;
    if (dialogTerbuka()) return;
    e.preventDefault();
    e.stopPropagation();
    tutupDetail();
  }, true);

  // Klik di luar plakat/panel menutup panel. Kliknya tidak ditelan, jadi game
  // tetap menerimanya seperti biasa.
  document.addEventListener('mousedown', function (e) {
    if (!detailTerbuka) return;
    var t = e.target;
    if (t && t.closest && t.closest('#jejak-hud .jh-quest-detail, #jejak-hud .jh-quest')) return;
    tutupDetail();
  }, true);

  // Untuk pengujian otomatis, mengikuti pola window.__galagakMenu.
  window.__galagakHUD = {
    tampil: function () { return sedangTampil; },
    scene: namaScene,
    klikLatihan: function () { return teruskKlik('Pilihan_tigha'); },
    angkaHari: function () { return teksAngka ? teksAngka.textContent : ''; },
    koin: function () { return teksKoin ? teksKoin.textContent : ''; },
    quest: function () { return teksQuestEl ? teksQuestEl.textContent : ''; },
    hitung: function () {
      if (!teksHitungEl || !teksHitungEl.classList.contains('jh-tampil')) return '';
      return teksHitungEl.textContent;
    },
    fase: function () {
      if (teksFase) return faseTerakhir;
      return (bacaTeks('Phaserrrr') || '').trim();
    },
    // Panel detail quest (plakat quest sekarang bisa diklik).
    detailTerbuka: function () { return detailTerbuka; },
    detail: function () {
      if (!detailEl) return null;
      var orang = [];
      if (qdDaftarEl) {
        var li = qdDaftarEl.querySelectorAll('.jh-qd-orang');
        for (var i = 0; i < li.length; i++) {
          orang.push({
            nama: li[i].querySelector('.jh-qd-orang-nama').textContent,
            status: li[i].querySelector('.jh-qd-orang-status').textContent
          });
        }
      }
      return {
        nama: qdNamaEl ? qdNamaEl.textContent : '',
        objektif: qdObjekEl ? qdObjekEl.textContent : '',
        kaki: qdKakiEl ? qdKakiEl.textContent : '',
        orang: orang
      };
    },
    bukaDetail: bukaDetail,
    tutupDetail: tutupDetail,
    klikQuest: function () {
      if (!questEl) return false;
      questEl.click();
      return detailTerbuka;
    }
  };

  window.setInterval(periksa, 200);
  periksa();
})();
