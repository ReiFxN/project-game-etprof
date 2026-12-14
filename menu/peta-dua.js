/* ============================================================================
   peta-dua.js — peta kedua "Bazar" dan perpindahan lewat ujung peta.

   Fitur:
   - Di Siteba, kalau Kevin jalan terus ke kanan sampai panorama kota mentok dan
     Kevin sampai di tepi kanan layar, pemain otomatis pindah ke peta kedua:
     "Bazar" (latar Figma "JEJAK - Latar bazar festival").
   - Sebaliknya, di Bazar, jalan ke kiri sampai tepi kiri mengembalikan pemain
     ke ujung kanan Siteba.
   - Nama lokasi di plakat HUD ikut berubah karena memakai Location_Now.

   Catatan teknis:
   - Latar kota digambar oleh objek GDevelop "Front". Animasi panorama untuk
     Bazar dibuat saat runtime (bukan di data.js) dengan menambahkan satu
     SpriteAnimation ke animator Front. Teksturnya diambil dari berkas
     menu/assets/kota/bazar.webp.
   - Gambar bazar baru dimuat saat pemain mendekati ujung kanan Siteba, jadi
     menu utama tetap ringan.
   - Pergeseran panorama memakai mekanisme asli code4.js: variabel scene nomor
     4 (Right_Value) adalah posisi paling kiri objek Front. Nilai -5940 sama
     dengan Siteba karena panoramanya sama-sama 8052 px.
   - Perpindahan ditutup tirai hitam sebentar supaya tidak terasa melompat.
   - Petunjuk kecil "Jalan terus ke Bazar" / "Balik ke Siteba" muncul saat Kevin
     mentok di ujung peta, jadi pemain tahu batas peta bukan jalan buntu.
   - Semua ukuran memakai piksel desain 1920 x 1080.
   ========================================================================== */

(function () {
  'use strict';

  var SCENE_KOTA = 'Ingame Eksplor';
  var LOKASI_ASAL = 'Siteba';
  var LOKASI_KEDUA = 'Bazar';

  // Panorama bazar 8052 x 1080 (hasil ekspor Figma, lihat README).
  var GAMBAR_BAZAR = 'menu/assets/kota/bazar.webp';

  // Variabel scene nomor 4 (Right_Value): posisi paling kiri objek Front.
  // Panorama 8052 px dengan jendela 1920 px bergeser paling jauh -5940 px.
  var GESER_MAKS = -5940;

  // Batas gerak Kevin (Kasih_Angka = 100, kasih_angka2 = 1700 di code4.js):
  // panorama mentok kiri -> Kevin berhenti di 110; mentok kanan -> 1690.
  var TEPI_KIRI = 110;
  var TEPI_KANAN = 1690;

  // Titik pijakan NPC di panorama Bazar. Nama titiknya sengaja sama dengan
  // titik di panorama Siteba ("Galih Pagi", "Arum Siang", ..., "NPC1..NPC4"),
  // karena code4.js menaruh NPC dengan Front.getPointX(nama titik). Dengan
  // titik yang sama di animasi Bazar, NPC kota pertama pindah ke peta kedua
  // tanpa perlu mengubah logika gerak, jarak, atau dialognya.
  // x memakai koordinat gambar panorama (0..8052), y memakai koordinat layar.
  var TITIK_NPC = {
    'Galih Pagi': { x: 1450, y: 1045 },
    'Arum Siang': { x: 3400, y: 1045 },
    'Arum Sore': { x: 4200, y: 1045 },
    'Galih Malam': { x: 6900, y: 1045 },
    'NPC1': { x: 800, y: 1040 },
    'NPC2': { x: 3800, y: 1040 },
    'NPC3': { x: 6300, y: 1040 },
    'NPC4': { x: 7700, y: 1040 }
  };

  // Kerumunan pengganti di Siteba: objek Enpisi_* (Utama + 3 tambahan).
  var KERUMUNAN = ['Enpisi_Utama', 'Enpisi_Addition1', 'Enpisi_Addition2', 'Enpisi_Addition3'];

  // Balon obrolan kerumunan ("numpang lewat, mas/mba") yang mengikuti NPC
  // terdekat. code4.js memunculkannya hanya lewat opacity dan jarak, bukan
  // lewat show/hide, jadi balon tetap tampil di titik NPC lama walaupun
  // sprite NPC-nya sudah disembunyikan. Ikat balon ini ke kerumunan: ikut
  // hilang di Siteba, normal lagi di peta lain.
  var BALON_NPC = ['Nama_enpisi', 'Pesan_kesan_enpisi', 'numpang_lewat_mas_mba'];

  // Toleransi piksel saat memeriksa posisi tepi.
  var TOLERANSI = 8;

  // Mulai memuat gambar saat sisa geseran panorama kurang dari ini.
  var MULAI_MUAT = 1500;

  var JEDA_POLL = 120;

  /* ------------------------------------------------------------------ state */

  var tekstur = null;
  var siapGambar = false;
  var sedangMuat = false;
  var gagalMuat = false;

  var tirai = null;
  var sibuk = false;
  var tungguLepas = false;
  var bazarTerakhir = false;
  var lokasiNpcTerakhir = null;
  var sceneTerakhir = null;
  var petunjuk = null;
  var teksPetunjuk = null;
  var jauhDariTepi = false;

  /* ---------------------------------------------------------------- utilitas */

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

  function satu(nama) {
    var daftar = ambil(nama);
    return daftar.length ? daftar[0] : null;
  }

  function lokasiSekarang() {
    var g = game();
    try {
      var v = g && g.getVariables && g.getVariables();
      if (!v) return '';
      if (v.has && !v.has('Location_Now')) return '';
      var item = v.get('Location_Now');
      return item && item.getAsString ? String(item.getAsString()).trim() : '';
    } catch (e) {
      return '';
    }
  }

  function setLokasi(nama) {
    var g = game();
    try {
      var v = g && g.getVariables && g.getVariables();
      if (!v) return false;
      if (v.has && !v.has('Location_Now')) return false;
      v.get('Location_Now').setString(nama);
      return true;
    } catch (e) {
      return false;
    }
  }

  function angkaVarScene(sc, indeks) {
    try {
      return sc.getScene().getVariables().getFromIndex(indeks).getAsNumber();
    } catch (e) {
      return 0;
    }
  }

  function setAngkaVarScene(sc, indeks, angka) {
    try {
      sc.getScene().getVariables().getFromIndex(indeks).setNumber(angka);
      return true;
    } catch (e) {
      return false;
    }
  }

  function boolVarScene(sc, indeks) {
    try {
      return sc.getScene().getVariables().getFromIndex(indeks).getAsBoolean();
    } catch (e) {
      return false;
    }
  }

  function tombolDitekan() {
    var sc = sceneAktif();
    if (!sc) return false;
    for (var i = 0; i < arguments.length; i++) {
      try {
        if (gdjs.evtTools.input.isKeyPressed(sc, arguments[i])) return true;
      } catch (e) {}
    }
    return false;
  }

  function lepasTombol() {
    try {
      var g = game();
      var im = g && g.getInputManager && g.getInputManager();
      if (im && im.releaseAllPressedKeys) im.releaseAllPressedKeys();
    } catch (e) {}
  }

  function gameDipause() {
    var g = game();
    try {
      return !!(g && g.isPaused && g.isPaused());
    } catch (e) {
      return false;
    }
  }

  /* ---------------------------------------------------------------- gambar */

  function muatGambar() {
    if (sedangMuat || siapGambar || gagalMuat) return;
    sedangMuat = true;
    var gambar = new Image();
    gambar.onload = function () {
      try {
        tekstur = new PIXI.Texture(new PIXI.BaseTexture(gambar));
        siapGambar = true;
      } catch (e) {
        gagalMuat = true;
      }
      sedangMuat = false;
    };
    gambar.onerror = function () {
      gagalMuat = true;
      sedangMuat = false;
    };
    gambar.src = GAMBAR_BAZAR;
  }

  // Daftar titik untuk frame Bazar. Bentuknya sama dengan `points` di data.js:
  // [{ name, x, y }, ...]. Dipakai Front.getPointX/getPointY supaya NPC bisa
  // berdiri di panorama bazar.
  function titikPijakan() {
    var hasil = [];
    for (var nama in TITIK_NPC) {
      if (!Object.prototype.hasOwnProperty.call(TITIK_NPC, nama)) continue;
      hasil.push({ name: nama, x: TITIK_NPC[nama].x, y: TITIK_NPC[nama].y });
    }
    return hasil;
  }

  // Menambahkan animasi panorama bazar ke animator objek Front. Animasi ini
  // hanya dibuat sekali per instance; kalau scene dibuat ulang, dipasang lagi.
  function pastikanAnimasi(front) {    if (!front || !front._animator || !siapGambar) return false;
    var animator = front._animator;
    var daftar = animator._animations;
    if (!daftar) return false;

    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i] && daftar[i].name === LOKASI_KEDUA) return true;
    }

    var dataFrame = {
      image: GAMBAR_BAZAR,
      originPoint: { name: 'origine', x: 0, y: 0 },
      centerPoint: { automatic: true, x: 0, y: 0 },
      points: titikPijakan(),
      hasCustomCollisionMask: false
    };
    var dataAnimasi = {
      name: LOKASI_KEDUA,
      useMultipleDirections: false,
      directions: [{ timeBetweenFrames: 1, looping: false, sprites: [dataFrame] }]
    };
    // Pengelola tekstur kecil: frame langsung memakai tekstur bazar yang sudah
    // dimuat, tanpa perlu mendaftarkan resource baru di data.js.
    var pengelola = {
      getAnimationFrameTexture: function () { return tekstur; },
      getAnimationFrameWidth: function () { return tekstur.width; },
      getAnimationFrameHeight: function () { return tekstur.height; }
    };

    try {
      daftar.push(new gdjs.SpriteAnimation(dataAnimasi, pengelola));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ----------------------------------------------------------------- tirai */

  function pastikanTirai() {
    if (tirai) return tirai;
    tirai = document.createElement('div');
    tirai.id = 'jejak-peta-tirai';
    tirai.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tirai);
    return tirai;
  }

  /* ------------------------------------------------------------- petunjuk */

  // Petunjuk kecil di bawah plakat hari saat Kevin sudah mentok di ujung peta,
  // supaya pemain tahu batas peta bukan jalan buntu.
  function pastikanPetunjuk() {
    if (petunjuk) return petunjuk;
    petunjuk = document.createElement('div');
    petunjuk.id = 'jejak-peta-petunjuk';
    petunjuk.setAttribute('aria-hidden', 'true');
    petunjuk.innerHTML =
      '<div class="pd-pil"><span class="pd-panah"></span><span class="pd-teks"></span></div>';
    document.body.appendChild(petunjuk);
    teksPetunjuk = petunjuk.querySelector('.pd-teks');
    ukurPetunjuk();
    return petunjuk;
  }

  // Panggung 1920 x 1080 diskalakan mengikuti kanvas, sama seperti HUD dan
  // papan kota, supaya ukuran petunjuk konsisten di layar kecil.
  function ukurPetunjuk() {
    if (!petunjuk) return;
    var kanvas = null;
    try {
      kanvas = game().getRenderer().getCanvas();
    } catch (e) {}
    if (!kanvas) return;
    var kotak = kanvas.getBoundingClientRect();
    var skala = kotak.width / 1920;
    if (!isFinite(skala) || skala <= 0) skala = 1;
    petunjuk.style.left = kotak.left + 'px';
    petunjuk.style.top = kotak.top + 'px';
    petunjuk.style.transform = 'scale(' + skala + ')';
  }

  function tampilkanPetunjuk(arah) {
    pastikanPetunjuk();
    ukurPetunjuk();
    if (!petunjuk || !teksPetunjuk) return;
    var mau = arah === 'kiri' ? 'Balik ke Siteba' : 'Jalan terus ke Bazar';
    if (teksPetunjuk.textContent !== mau) teksPetunjuk.textContent = mau;
    petunjuk.classList.toggle('pd-kiri', arah === 'kiri');
    petunjuk.classList.add('pd-tampil');
  }

  function sembunyikanPetunjuk() {
    if (petunjuk) petunjuk.classList.remove('pd-tampil');
  }

  /* ------------------------------------------------------------- perpindahan */

  // RuntimeObject GDevelop hanya punya hide(enable): hide() menyembunyikan,
  // hide(false) menampilkan. Tidak ada show().
  function tampak(o) {
    try {
      o.hide(false);
    } catch (e) {}
  }

  function sembunyi(o) {
    try {
      o.hide();
    } catch (e) {}
  }

  // Lapisan tengah (Black) dan pepohonan (Pohohon) adalah bagian panorama
  // Siteba. Di Bazar keduanya disembunyikan karena gambarnya sudah menyatu;
  // begitu pemain keluar dari Bazar, keduanya ditampilkan lagi.
  function aturLapisan(bazar) {
    ['Black', 'Pohohon'].forEach(function (nama) {
      var o = satu(nama);
      if (!o) return;
      if (bazar) sembunyi(o); else tampak(o);
    });
  }

  // Semua karakter kota pertama sekarang tinggal di peta Bazar.
  // - Galih & Arum ditampilkan sendiri oleh code4.js lewat titik "Galih Pagi",
  //   "Arum Siang", dst. Begitu syarat lokasinya diganti ke "Bazar", mereka
  //   otomatis muncul di sana dan tidak pernah muncul lagi di Siteba.
  // - Kerumunan Enpisi_* ditaruh code4.js di titik NPC1..NPC4 dan tidak pernah
  //   dipanggil show/hide olehnya, jadi kita atur sendiri: kosong di Siteba,
  //   tampil di Bazar. Di kota lain (Padang, Batusangkar, ...) mereka tetap
  //   seperti aslinya karena game memakainya juga di sana. Karena itu parameter
  //   fungsi ini lokasi, bukan sekadar "sedang di Bazar".
  function aturNpc(lokasi) {
    var diSiteba = lokasi === LOKASI_ASAL;
    KERUMUNAN.forEach(function (nama) {
      var daftar = ambil(nama);
      for (var i = 0; i < daftar.length; i++) {
        if (diSiteba) sembunyi(daftar[i]); else tampak(daftar[i]);
      }
    });
    BALON_NPC.forEach(function (nama) {
      var daftar = ambil(nama);
      for (var i = 0; i < daftar.length; i++) {
        if (diSiteba) sembunyi(daftar[i]); else tampak(daftar[i]);
      }
    });
    if (!diSiteba) return;
    ['Galih', 'Arum'].forEach(function (nama) {
      var daftar = ambil(nama);
      for (var i = 0; i < daftar.length; i++) sembunyi(daftar[i]);
    });
  }

  // code4.js masih bisa memunculkan balon lagi di Siteba (misalnya lewat alur
  // mini debat yang memanggil show pada balon, atau setelah scene dibuat
  // ulang). Karena balon tidak punya pasangan NPC lagi di Siteba, di sana
  // balon dipastikan tetap tersembunyi setiap putaran pemeriksaan.
  function jagaBalon(lokasi) {
    if (lokasi !== LOKASI_ASAL) return;
    BALON_NPC.forEach(function (nama) {
      var daftar = ambil(nama);
      for (var i = 0; i < daftar.length; i++) {
        try {
          if (daftar[i].isVisible()) sembunyi(daftar[i]);
        } catch (e) {}
      }
    });
  }

  function pasang(ke) {
    var sc = sceneAktif();
    if (!sc) return false;

    var front = satu('Front');
    var gala = satu('Kevin');
    var geser = ke === LOKASI_KEDUA ? 0 : GESER_MAKS;
    var posisiGala = ke === LOKASI_KEDUA ? TEPI_KIRI : TEPI_KANAN;
    var bazar = ke === LOKASI_KEDUA;

    setAngkaVarScene(sc, 4, GESER_MAKS);
    setLokasi(ke);
    jauhDariTepi = false;
    sembunyikanPetunjuk();

    if (front) {
      pastikanAnimasi(front);
      try {
        front.clearForces();
        front.setX(geser);
        front.getBehavior('Animation').setAnimationName(ke);
      } catch (e) {}
    }

    // Lapisan tengah dan pepohonan ikut digeser supaya tetap sejajar.
    ['Black', 'Pohohon'].forEach(function (nama) {
      var o = satu(nama);
      if (!o) return;
      try {
        o.clearForces();
        o.setX(geser);
      } catch (e) {}
    });
    aturLapisan(bazar);
    aturNpc(ke);
    lokasiNpcTerakhir = ke;
    if (bazar) letakkanNpc(front);
    bazarTerakhir = bazar;

    if (gala) {
      try {
        gala.clearForces();
        gala.setX(posisiGala);
      } catch (e) {}
    }

    return true;
  }

  // Menaruh NPC tepat di titik pijakan frame yang sedang aktif. code4.js
  // melakukannya sendiri setiap frame; ini hanya supaya frame pertama setelah
  // pindah peta tidak sempat menampilkan mereka di posisi lama Siteba.
  function letakkanNpc(front) {
    if (!front || !front.getPointX) return;
    var pasangan = [
      ['Galih', 'Galih Pagi'],
      ['Arum', 'Arum Siang'],
      ['Enpisi_Utama', 'NPC1'],
      ['Enpisi_Addition1', 'NPC2'],
      ['Enpisi_Addition2', 'NPC3'],
      ['Enpisi_Addition3', 'NPC4']
    ];
    pasangan.forEach(function (baris) {
      var daftar = ambil(baris[0]);
      for (var i = 0; i < daftar.length; i++) {
        try {
          daftar[i].setPosition(front.getPointX(baris[1]), front.getPointY(baris[1]));
        } catch (e) {}
      }
    });
  }

  function pindah(ke) {
    if (sibuk) return false;

    lepasTombol();
    pastikanTirai();

    // Tirai dan penjaga klik ganda dipinjam dari menu/transisi.js (logika
    // modul scene-save): tutup 200 ms, ganti peta saat layar gelap, jeda
    // 120 ms, lalu buka. Angka 200 sengaja sedikit di atas `transition:
    // opacity 190ms` di peta-dua.css supaya peta tidak berganti sebelum
    // layar benar-benar gelap.
    if (!window.Transisi) {
      // Kalau modul transisi gagal dimuat, urutan lama dipakai apa adanya
      // supaya perpindahan peta tidak ikut mati.
      sibuk = true;
      tirai.classList.add('aktif');
      window.setTimeout(function () {
        pasang(ke);
        window.setTimeout(function () {
          tirai.classList.remove('aktif');
          window.setTimeout(function () {
            sibuk = false;
            tungguLepas = true;
          }, 240);
        }, 120);
      }, 200);
      return true;
    }

    var mulai = window.Transisi.jalankan({
      tirai: tirai,
      durasi: 200,
      jeda: 120,
      tengah: function () { pasang(ke); },
      selesai: function () {
        sibuk = false;
        tungguLepas = true;
      }
    });

    if (!mulai) return false;

    sibuk = true;
    return true;
  }

  /* ------------------------------------------------------------------ daur */

  function periksa() {
    if (namaScene() !== SCENE_KOTA) {
      if (tirai && !sibuk) tirai.classList.remove('aktif');
      tungguLepas = false;
      sembunyikanPetunjuk();
      return;
    }

    var sc = sceneAktif();
    var front = satu('Front');
    var gala = satu('Kevin');
    if (!sc || !front || !gala) return;

    // Scene dibuat ulang (misalnya "Lanjutkan" dari menu): semua instance baru,
    // jadi lapisan harus diatur lagi dari awal.
    if (sc !== sceneTerakhir) {
      sceneTerakhir = sc;
      bazarTerakhir = null;
      lokasiNpcTerakhir = null;
    }

    var lokasi = lokasiSekarang();
    var bazar = lokasi === LOKASI_KEDUA;

    // 1. Muat gambar bazar hanya saat dibutuhkan: kalau sudah di Bazar, atau
    //    saat pemain mendekati ujung kanan Siteba (panorama hampir habis).
    if (!siapGambar && !sedangMuat && !gagalMuat) {
      if (bazar) {
        muatGambar();
      } else if (lokasi === LOKASI_ASAL && gala.getX() >= TEPI_KANAN - 300 &&
        front.getX() <= angkaVarScene(sc, 4) + MULAI_MUAT) {
        muatGambar();
      }
    }

    // 2. Pastikan animasi + jangkauan geser peta kedua selalu benar, termasuk
    //    saat scene dibuat ulang sementara Location_Now masih "Bazar".
    if (bazar !== bazarTerakhir) {
      bazarTerakhir = bazar;
      aturLapisan(bazar);
    }
    // Kerumunan diatur menurut lokasi, bukan cuma Bazar, supaya kota lain
    // (Padang, Batusangkar, ...) tetap mendapat kerumunan seperti aslinya.
    if (lokasi !== lokasiNpcTerakhir) {
      lokasiNpcTerakhir = lokasi;
      aturNpc(lokasi);
    }
    jagaBalon(lokasi);
    if (siapGambar && pastikanAnimasi(front) && bazar) {
      if (angkaVarScene(sc, 4) !== GESER_MAKS) setAngkaVarScene(sc, 4, GESER_MAKS);
      var namaAnimasi = '';
      try {
        namaAnimasi = front.getBehavior('Animation').getAnimationName();
      } catch (e) {}
      if (namaAnimasi !== LOKASI_KEDUA) {
        try {
          front.getBehavior('Animation').setAnimationName(LOKASI_KEDUA);
        } catch (e) {}
      }
    }

    // 3. Petunjuk ujung peta: hanya muncul saat Kevin mentok di tepi dan pemain
    //    memang sedang bisa berjalan. Petunjuk baru muncul setelah pemain
    //    sempat menjauh dari tepi, supaya tidak langsung menutupi layar begitu
    //    pemain tiba di sebuah peta.
    var sibukSekarang = sibuk || gameDipause() || boolVarScene(sc, 8);
    if (sibukSekarang) {
      sembunyikanPetunjuk();
    } else {
      var gxSekarang = gala.getX();
      var fxSekarang = front.getX();
      if (lokasi === LOKASI_ASAL && jauhDariTepi && fxSekarang <= GESER_MAKS + 400 &&
        gxSekarang >= TEPI_KANAN - 140) {
        tampilkanPetunjuk('kanan');
      } else if (lokasi === LOKASI_KEDUA && jauhDariTepi && fxSekarang >= -400 &&
        gxSekarang <= TEPI_KIRI + 140) {
        tampilkanPetunjuk('kiri');
      } else {
        sembunyikanPetunjuk();
      }
      if (gxSekarang > TEPI_KIRI + 200 && gxSekarang < TEPI_KANAN - 200) jauhDariTepi = true;
    }

    if (sibukSekarang) return;

    var kanan = tombolDitekan('d', 'Right');
    var kiri = tombolDitekan('a', 'Left');
    if (!kanan && !kiri) {
      tungguLepas = false;
      return;
    }
    if (tungguLepas) return;

    if (!siapGambar) return;

    var x = front.getX();
    var gx = gala.getX();

    if (lokasi === LOKASI_ASAL && kanan) {
      if (x <= GESER_MAKS + TOLERANSI && gx >= TEPI_KANAN - 15) pindah(LOKASI_KEDUA);
    } else if (lokasi === LOKASI_KEDUA && kiri) {
      if (x >= -TOLERANSI && gx <= TEPI_KIRI + 15) pindah(LOKASI_ASAL);
    }
  }

  /* ------------------------------------------------------------------- mulai */

  // Dipanggil menu "Lanjutkan" setelah isi simpanan dimuat: kalau pemain
  // terakhir menyimpan di peta kedua, gambarnya dimuat selagi tirai masih
  // menutup layar, jadi tidak ada panorama Siteba yang sempat terlihat.
  function siapkanSimpanan() {
    if (lokasiSekarang() === LOKASI_KEDUA) muatGambar();
  }

  window.setInterval(periksa, JEDA_POLL);
  window.addEventListener('resize', ukurPetunjuk);
  document.addEventListener('fullscreenchange', ukurPetunjuk);

  // API kecil untuk pengujian otomatis.
  window.__galagakPeta = {
    lokasi: lokasiSekarang,
    siap: function () { return siapGambar; },
    gagal: function () { return gagalMuat; },
    sibuk: function () { return sibuk; },
    tirai: function () { return !!(tirai && tirai.classList.contains('aktif')); },
    petunjuk: function () {
      return {
        tampil: !!(petunjuk && petunjuk.classList.contains('pd-tampil')),
        teks: teksPetunjuk ? teksPetunjuk.textContent : ''
      };
    },
    animasiAda: function () {
      var front = satu('Front');
      if (!front || !front._animator || !front._animator._animations) return false;
      for (var i = 0; i < front._animator._animations.length; i++) {
        if (front._animator._animations[i].name === LOKASI_KEDUA) return true;
      }
      return false;
    },
    posisi: function () {
      var sc = sceneAktif();
      var front = satu('Front');
      var gala = satu('Kevin');
      return {
        lokasi: lokasiSekarang(),
        frontX: front ? front.getX() : null,
        galaX: gala ? gala.getX() : null,
        rightValue: sc ? angkaVarScene(sc, 4) : null,
        animasi: front ? front.getBehavior('Animation').getAnimationName() : null
      };
    },
    muat: muatGambar,
    siapkanSimpanan: siapkanSimpanan,
    ke: pindah,
    tepi: function () { return { kiri: TEPI_KIRI, kanan: TEPI_KANAN, geser: GESER_MAKS }; }
  };
})();

