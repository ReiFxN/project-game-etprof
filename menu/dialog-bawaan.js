/* ============================================================================
   dialog-bawaan.js — dialog warga memakai tampilan dialog bawaan game.

   Game (code4.js) sudah punya dialog cerita: layar jadi letterbox, potret
   besar tokoh masuk dari kanan, gelembung bicara naik dari bawah, dan nama
   tokoh muncul di papan merah. Dialog Galih - Tukang Fotokopi memakai itu.
   Warga pemberi quest harus terasa sama, jadi modul ini TIDAK memakai overlay
   HTML: ia menggerakkan objek-objek dialog milik game itu sendiri, dengan
   urutan animasi yang sama seperti di code4.js.

   Objek yang dipakai (semua sudah ada di scene "Ingame Eksplor"):
     letterbox_atas / letterbox_bawah   — bilah hitam atas & bawah (scaleY 1 -> 3)
     Taks_teks_tuks_container           — gelembung bicara (y -552 -> 69)
     identity_cont                      — papan nama kecil (x -717 -> 0)
     name_ini_name                      — papan nama besar (x -799 -> 0)
     Nama_Karak                         — teks nama besar (x -792 -> 7)
     profil_karakter                    — teks profesi (x -717 -> 0)
     dialognya_dialog                   — teks isi dialog (BBText, y -355 -> 266)
     NPC_Bust                           — potret warga cerita (dibuat saat dipakai)
     NPQuest_Bust                       — potret warga quest (satu animasi per warga)

   Catatan penting:
   - Game TIDAK dipause selama dialog. Animasi Tween butuh loop game tetap
     berjalan. Jalan kaki Kevin ditahan lewat variabel scene indeks 8, variabel
     yang sama yang dipakai dialog cerita bawaan.
   - Potret memakai objek NPQuest_Bust: tiap warga punya animasinya sendiri
     (potret-<id>.png, kanvas 919 x 1766 sama seperti potret warga cerita).
     Ukuran & titik duduknya dihitung supaya sama dengan potret Galih_Bust.
   - Ketik-per-karakter ditiru dari dialog bawaan: huruf muncul bertahap;
     F / Spasi / Enter / klik menyelesaikan baris dulu, baru pindah baris.
   ========================================================================== */

(function () {
  'use strict';

  var SCENE_KOTA = 'Ingame Eksplor';
  var LAPISAN_UI = 'Yuser Interfes';

  var OBJ = {
    atas: 'letterbox_atas',
    bawah: 'letterbox_bawah',
    gelembung: 'Taks_teks_tuks_container',
    papanKecil: 'identity_cont',
    papanBesar: 'name_ini_name',
    namaBesar: 'Nama_Karak',
    profesi: 'profil_karakter',
    teks: 'dialognya_dialog',
    potret: 'NPQuest_Bust'
  };

  // Koordinat desain 1920 x 1080. Nilai "buka" disalin dari keadaan objek saat
  // dialog Galih terbuka; nilai "tutup" dari keadaannya sebelum dialog dibuka.
  var P = {
    gelembungBuka: 69,
    gelembungTutup: -552,
    papanKecilBuka: 0,
    papanKecilTutup: -717,
    papanBesarBuka: 0,
    papanBesarTutup: -799,
    namaBesarBuka: 7,
    namaBesarTutup: -792,
    profesiBuka: 0,
    profesiTutup: -717,
    teksBuka: 266,
    teksTutup: -355,
    potretLuar: 3000
  };

  // Kotak potret yang ditiru dari Galih_Bust (x 1594, y 1077, 1280 x 1280).
  // Potret warga memakai kanvas 1080 x 1920 px (dada sampai tengah paha),
  // sama seperti potret warga cerita, jadi skalanya disetel supaya tingginya
  // sama lalu diletakkan di kolom yang sama.
  var POTRET_KOTAK = { kiri: 1299, atas: -50, tinggi: 1280 };

  // Titik "origine" tiap animasi NPQuest_Bust. Semua potret quest memakai kanvas
  // 1080 x 1920 dengan titik di tengah-bawah, jadi nilai ini seragam.
  var POTRET_ORIGIN = {
    rusdi: [540, 1920],
    agus: [540, 1920],
    remi: [540, 1920],
    rian: [540, 1920],
    tatang: [540, 1920],
    mamak: [540, 1920],
    ilham: [540, 1920]
  };
  var POTRET_ASLI = { w: 1080, h: 1920 };

  // Percakapan warga bisa dua arah: sebagian baris diucapkan Kevin. Papan nama
  // berganti mengikuti pembicara, dan potret warga keluar sebentar saat Kevin
  // bicara supaya yang tampil hanya orang yang sedang berbicara.
  var GALA = { nama: 'Kevin', profil: 'Pemuda Siteba' };


  // Lama animasi, sama dengan dialog bawaan.
  var DUR = {
    bilah: 1.0,
    gelembung: 0.8,
    papan: 0.8,
    teks: 0.8,
    potretMasuk: 0.6,
    potretKeluar: 0.3,
    bilahTutup: 0.6,
    gelembungTutup: 0.55,
    papanTutup: 0.5
  };

  // Kecepatan mengetik: satu baris tidak lebih cepat dari 380 ms dan tidak
  // lebih lambat dari 1400 ms, berapa pun panjangnya.
  var KETIK_MIN = 380;
  var KETIK_MAKS = 1400;
  var KETIK_LANGKAH = 24;

  var aktif = false;      // dialog sedang terbuka (atau sedang menutup)
  var terbuka = false;    // baris masih bisa dimajukan
  var menutup = false;
  var giliran = 0;

  var isi = {
    nama: '',
    profil: '',
    potret: 'rusdi',
    baris: [],
    galaNama: GALA.nama,
    galaProfil: GALA.profil
  };
  var indeks = 0;
  var terlihat = 0;       // jumlah karakter yang sudah diketik
  var totalHuruf = 0;
  var ketikTimer = 0;
  var tiraiTimer = 0;
  var penjagaTimer = 0;   // pemeriksa "objek dialog runtuh di luar kendali kita"
  var bukaPada = 0;       // waktu dialog dibuka (ms), untuk melewati animasi buka
  var runtuhBeruntun = 0; // berapa kali berturut-turut gelembung terbaca runtuh
  var sudahTerbuka = false; // gelembung pernah sampai posisi buka (penjaga baru aktif)
  var langkahKetik = 1;
  var potretRef = null;
  var potretScene = null;
  // Posisi "masuk" potret (dihitung dari titik origine animasinya).
  var potretX = 0;
  // Pembicara baris yang papannya sedang terpasang ('warga' / 'gala' /
  // 'narasi'). Dipakai supaya papan tidak digeser ulang di baris yang sama.
  var papanSekarang = null;

  var onTutup = null;
  var onBaris = null;
  var sudahBuka = false;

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

  // Variabel scene indeks 8 = "dialog sedang terbuka" milik game. Selama
  // bernilai benar, tombol jalan (a/d/panah) tidak menggerakkan Kevin.
  function kunciJalan(nyala) {
    var sc = sceneAktif();
    if (!sc || !sc.getVariables) return;
    try {
      var v = sc.getVariables();
      var item = v.getFromIndex ? v.getFromIndex(8) : null;
      if (item && item.setBoolean) item.setBoolean(!!nyala);
    } catch (e) {}
  }

  function lepasTombol() {
    try {
      var g = game();
      var im = g && g.getInputManager && g.getInputManager();
      if (im && im.releaseAllPressedKeys) im.releaseAllPressedKeys();
    } catch (e) {}
  }

  function tweenX(obj, ke, durasi, easing) {
    if (!obj) return;
    try {
      obj.getBehavior('Tween').addObjectPositionXTween2('nq', ke, easing, durasi, false);
    } catch (e) {
      try { obj.setX(ke); } catch (e2) {}
    }
  }

  function tweenY(obj, ke, durasi, easing) {
    if (!obj) return;
    try {
      obj.getBehavior('Tween').addObjectPositionYTween2('nq', ke, easing, durasi, false);
    } catch (e) {
      try { obj.setY(ke); } catch (e2) {}
    }
  }

  function tweenTinggi(obj, ke, durasi, easing) {
    if (!obj) return;
    try {
      obj.getBehavior('Tween').addObjectScaleYTween2('nq', ke, easing, durasi, false, false);
    } catch (e) {
      try { obj.getBehavior('Scale').setScaleY(ke); } catch (e2) {}
    }
  }

  function tulisNama(obj, teks) {
    if (!obj) return;
    try {
      obj.getBehavior('Text').setText(String(teks));
      return;
    } catch (e) {}
    try { obj.setText(String(teks)); } catch (e) {}
  }

  // Papan profesi di bawah nama hanya selebar 467 px dan teksnya memakai word
  // wrap bawaan game. Nama sepanjang "Bang Remi - Petugas Kebersihan" dulu
  // terlipat jadi dua baris sehingga hurufnya meluber keluar papan. Karena itu
  // wrapping dimatikan lalu hurufnya dikecilkan sampai muat satu baris.
  var PROFIL_UKURAN = 35; // characterSize bawaan objek profil_karakter
  var PROFIL_LEBAR = 445; // lebar identity_cont (467) dikurangi margin
  var PROFIL_MIN = 18;

  function tulisProfil(obj, teks) {
    if (!obj) return;
    try {
      obj.setWrapping(false);
      obj.setCharacterSize(PROFIL_UKURAN);
    } catch (e) {}
    tulisNama(obj, teks);
    try {
      var lebar = obj.getWidth();
      if (lebar > PROFIL_LEBAR) {
        var ukuran = Math.floor((PROFIL_UKURAN * PROFIL_LEBAR) / lebar);
        if (ukuran < PROFIL_MIN) ukuran = PROFIL_MIN;
        obj.setCharacterSize(ukuran);
      }
    } catch (e) {}
  }

  // Ukuran bawaan dikembalikan saat dialog ditutup supaya dialog cerita yang
  // memakai objek yang sama tidak ikut mengecil.
  function pulihkanProfil() {
    var obj = satu(OBJ.profesi);
    if (!obj) return;
    try {
      obj.setCharacterSize(PROFIL_UKURAN);
      obj.setWrapping(true);
    } catch (e) {}
  }

  function tulisIsi(teks) {
    var o = satu(OBJ.teks);
    if (!o) return;
    try {
      o.setBBText(String(teks));
      return;
    } catch (e) {}
    try { o.getBehavior('BBText').setBBText(String(teks)); } catch (e) {}
  }

  function tampilkan(obj, tampak) {
    if (!obj) return;
    try {
      obj.hide(!tampak);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ potret */

  // Potret warga dibuat sendiri (NPQuest_Bust tidak punya instance di kota) lalu
  // diletakkan memakai titik "origine" animasinya.
  function siapkanPotret(animasi) {
    var sc = sceneAktif();
    if (!sc) return null;
    if (potretScene !== sc) {
      potretScene = sc;
      potretRef = null;
    }
    if (!potretRef) {
      try {
        potretRef = sc.createObject(OBJ.potret);
      } catch (e) {
        potretRef = null;
      }
      if (potretRef) {
        try {
          if (potretRef.setLayer) potretRef.setLayer(LAPISAN_UI);
        } catch (e) {}
        try {
          if (potretRef.setZOrder) potretRef.setZOrder(114);
        } catch (e) {}
      }
    }
    var o = potretRef;
    if (!o) return null;

    var nama = POTRET_ORIGIN[animasi] ? animasi : 'rusdi';
    try {
      o.getBehavior('Animation').setAnimationName(nama);
    } catch (e) {}

    var skala = POTRET_KOTAK.tinggi / POTRET_ASLI.h;
    try {
      o.getBehavior('Scale').setScale(skala);
    } catch (e) {}

    var origin = POTRET_ORIGIN[nama] || POTRET_ORIGIN.rusdi;
    var x = POTRET_KOTAK.kiri + origin[0] * skala;
    var y = POTRET_KOTAK.atas + origin[1] * skala;
    potretX = x;
    try {
      o.clearForces();
      o.setX(x);
      o.setY(y);
    } catch (e) {}
    tampilkan(o, true);
    return o;
  }

  function simpanPotret() {
    pulihkanProfil();
    var o = potretRef;
    potretRef = null;
    if (!o) return;
    tampilkan(o, false);
    try {
      var sc = sceneAktif();
      if (sc && sc.markObjectForDeletion) sc.markObjectForDeletion(o);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ buka */

  function bangunLayar() {
    // Bilah hitam: scaleY 1 -> 3.
    tweenTinggi(satu(OBJ.atas), 3, DUR.bilah, 'easeInOutQuint');
    tweenTinggi(satu(OBJ.bawah), 3, DUR.bilah, 'easeInOutQuint');

    // Gelembung bicara naik dari bawah layar.
    tweenY(satu(OBJ.gelembung), P.gelembungBuka, DUR.gelembung, 'easeOutQuint');

    // Papan nama: papan dan teksnya bergerak bersama.
    tweenX(satu(OBJ.papanKecil), P.papanKecilBuka, DUR.papan, 'easeOutQuint');
    tweenX(satu(OBJ.profesi), P.profesiBuka, DUR.papan, 'easeOutQuint');
    tweenX(satu(OBJ.papanBesar), P.papanBesarBuka, DUR.papan, 'easeOutQuint');
    tweenX(satu(OBJ.namaBesar), P.namaBesarBuka, DUR.papan, 'easeOutQuint');

    // Teks isi dialog.
    var teks = satu(OBJ.teks);
    if (teks) {
      tweenY(teks, P.teksBuka, DUR.teks, 'easeOutQuint');
      tampilkan(teks, true);
    }
  }

  function buka(opsi) {
    if (!opsi) return false;
    if (aktif) return false;
    if (namaScene() !== SCENE_KOTA) return false;
    if (!satu(OBJ.gelembung) || !satu(OBJ.teks)) return false;

    isi.nama = opsi.nama || 'Warga';
    isi.profil = opsi.profil || '';
    isi.potret = opsi.potret || 'rusdi';
    isi.baris = (opsi.baris || []).slice();
    if (!isi.baris.length) isi.baris = ['...'];
    isi.galaNama = (opsi.gala && opsi.gala.nama) || GALA.nama;
    isi.galaProfil = (opsi.gala && opsi.gala.profil) || GALA.profil;

    onTutup = opsi.onTutup || null;
    onBaris = opsi.onBaris || null;

    indeks = 0;
    aktif = true;
    terbuka = true;
    menutup = false;
    sudahBuka = true;
    var giliranIni = ++giliran;

    siapkanPotret(isi.potret);

    // Baris pertama menentukan papan nama awal. Posisinya tetap diurus
    // bangunLayar() supaya papan meluncur masuk seperti dialog bawaan.
    var awal = dataBaris(0);
    papanSekarang = awal.siapa;
    if (awal.siapa === 'gala') {
      tulisNama(satu(OBJ.namaBesar), isi.galaNama);
      tulisProfil(satu(OBJ.profesi), isi.galaProfil);
      if (potretRef) {
        try {
          potretRef.clearForces();
          potretRef.setX(P.potretLuar);
        } catch (e) {}
      }
    } else {
      tulisNama(satu(OBJ.namaBesar), isi.nama);
      tulisProfil(satu(OBJ.profesi), isi.profil);
    }
    bangunLayar();

    kunciJalan(true);
    lepasTombol();
    matikanMouse();
    bukaPada = Date.now();
    runtuhBeruntun = 0;
    sudahTerbuka = false;
    window.clearInterval(penjagaTimer);
    penjagaTimer = window.setInterval(periksaRuntuh, 250);
    mulaiKetik();
    if (onBaris) {
      try { onBaris(0); } catch (e) {}
    }
    return true;
  }

  /* ---------------------------------------------------------------- mengetik */

  // Satu baris dialog boleh berupa teks biasa (warga yang bicara) atau objek
  // { siapa, teks } untuk percakapan dua arah:
  //   'warga'  - tokoh yang diajak bicara (papan nama + profesi, potret masuk)
  //   'gala'   - pemain (papan nama Kevin, potret warga keluar)
  //   'narasi' - bukan ucapan siapa pun, papan nama disembunyikan
  function dataBaris(i) {
    var b = isi.baris[i];
    if (b && typeof b === 'object') {
      var siapa = b.siapa === 'gala' || b.siapa === 'narasi' ? b.siapa : 'warga';
      return { siapa: siapa, teks: String(b.teks == null ? '' : b.teks) };
    }
    return { siapa: 'warga', teks: String(b == null ? '' : b) };
  }

  // Papan nama + potret mengikuti pembicara baris yang sedang tampil.
  function pasangPapan(siapa) {
    if (papanSekarang === siapa) return;
    papanSekarang = siapa;

    var kecil = satu(OBJ.papanKecil);
    var profesi = satu(OBJ.profesi);
    var besar = satu(OBJ.papanBesar);
    var nama = satu(OBJ.namaBesar);

    if (siapa === 'narasi') {
      // Narasi: papan nama keluar, gelembung tetap. Potret warga masuk lagi
      // karena narasinya justru menggambarkan raut wajahnya.
      tweenX(kecil, P.papanKecilTutup, DUR.papanTutup, 'easeOutQuint');
      tweenX(profesi, P.profesiTutup, DUR.papanTutup, 'easeOutQuint');
      tweenX(besar, P.papanBesarTutup, DUR.papanTutup, 'easeOutQuint');
      tweenX(nama, P.namaBesarTutup, DUR.papanTutup, 'easeOutQuint');
      if (potretRef) tweenX(potretRef, potretX, DUR.potretMasuk, 'easeOutQuint');
      return;
    }

    if (siapa === 'gala') {
      tulisNama(nama, isi.galaNama);
      tulisProfil(profesi, isi.galaProfil);
    } else {
      tulisNama(nama, isi.nama);
      tulisProfil(profesi, isi.profil);
    }

    tweenX(kecil, P.papanKecilBuka, DUR.papan, 'easeOutQuint');
    tweenX(profesi, P.profesiBuka, DUR.papan, 'easeOutQuint');
    tweenX(besar, P.papanBesarBuka, DUR.papan, 'easeOutQuint');
    tweenX(nama, P.namaBesarBuka, DUR.papan, 'easeOutQuint');

    // Potret warga keluar saat Kevin bicara, lalu masuk lagi saat warga
    // menjawab. Narasi sudah menanganinya sendiri di atas.
    if (potretRef) {
      if (siapa === 'gala') {
        tweenX(potretRef, P.potretLuar, DUR.potretKeluar, 'easeInQuart');
      } else {
        tweenX(potretRef, potretX, DUR.potretMasuk, 'easeOutQuint');
      }
    }
  }

  function barisSekarang() {
    return dataBaris(indeks).teks;
  }

  function mulaiKetik() {
    window.clearInterval(ketikTimer);
    var teks = barisSekarang();
    totalHuruf = teks.length;
    terlihat = 0;
    tulisIsi('');

    // Satu baris diketik dalam 380-1400 ms, berapa pun panjangnya.
    var durasi = Math.max(KETIK_MIN, Math.min(KETIK_MAKS, totalHuruf * 26));
    var langkah = Math.max(1, Math.ceil(totalHuruf / (durasi / KETIK_LANGKAH)));
    langkahKetik = langkah;

    if (!totalHuruf) return;
    ketikTimer = window.setInterval(function () {
      terlihat = Math.min(totalHuruf, terlihat + langkahKetik);
      tulisIsi(barisSekarang().slice(0, terlihat));
      if (terlihat >= totalHuruf) {
        window.clearInterval(ketikTimer);
        ketikTimer = 0;
      }
    }, KETIK_LANGKAH);
  }

  function selesaiKetik() {
    return !ketikTimer || terlihat >= totalHuruf;
  }

  function habiskanKetik() {
    window.clearInterval(ketikTimer);
    ketikTimer = 0;
    terlihat = totalHuruf;
    tulisIsi(barisSekarang());
  }

  /* ------------------------------------------------------------------ maju */

  function maju() {
    if (!terbuka || menutup) return false;
    if (!selesaiKetik()) {
      habiskanKetik();
      return true;
    }
    if (indeks < isi.baris.length - 1) {
      indeks++;
      pasangPapan(dataBaris(indeks).siapa);
      mulaiKetik();
      if (onBaris) {
        try { onBaris(indeks); } catch (e) {}
      }
      return true;
    }
    tutup(true);
    return true;
  }

  /* ------------------------------------------------------------------ tutup */

  // Penutupan paksa: objek dialog game sudah runtuh di luar kendali kita
  // (misalnya event bawaan yang lolos lewat sentuhan atau event cerita lain).
  // Keadaan modul harus ikut ditutup, kalau tidak `aktif` tetap benar selamanya:
  // pil "F Bicara" berhenti muncul dan pemain terjebak di layar tanpa dialog.
  function runtuh() {
    window.clearInterval(ketikTimer);
    ketikTimer = 0;
    window.clearTimeout(tiraiTimer);
    tiraiTimer = 0;
    window.clearInterval(penjagaTimer);
    penjagaTimer = 0;
    giliran++;
    tampilkan(satu(OBJ.teks), false);
    tulisIsi('');
    simpanPotret();
    kunciJalan(false);
    papanSekarang = null;
    bukaPada = 0;
    sudahTerbuka = false;
    runtuhBeruntun = 0;
    aktif = false;
    terbuka = false;
    menutup = false;
    var cb = onTutup;
    onTutup = null;
    onBaris = null;
    if (cb) {
      try { cb(false); } catch (e) {}
    }
  }

  // Diperiksa 4x per detik selama dialog terbuka. Penjaga baru "aktif" setelah
  // gelembung benar-benar sampai di posisi buka: animasinya naik dari -552 ke 69,
  // dan di Chrome headless gerakan itu bisa makan beberapa detik, jadi posisi
  // rendah selama membuka bukan tanda keruntuhan. Setelah pernah terbuka,
  // gelembung yang kembali ke titik tutupnya (dan terbaca dua kali berturut-turut)
  // berarti dialog dirobohkan di luar kendali modul.
  function periksaRuntuh() {
    if (!aktif || !terbuka || menutup) return;
    var g = satu(OBJ.gelembung);
    var t = satu(OBJ.teks);
    var y;
    try {
      y = g ? g.getY() : null;
    } catch (e) {
      return;
    }
    if (y === null) return;
    if (y >= P.gelembungBuka - 40) sudahTerbuka = true;
    if (!sudahTerbuka) {
      runtuhBeruntun = 0;
      return;
    }
    var jatuh = false;
    try {
      if (y <= P.gelembungTutup + 50) jatuh = true;
      if (t && t.isVisible() === false) jatuh = true;
    } catch (e) {
      return;
    }
    runtuhBeruntun = jatuh ? runtuhBeruntun + 1 : 0;
    if (runtuhBeruntun >= 2) {
      runtuhBeruntun = 0;
      runtuh();
    }
  }

  function tutup(selesai) {
    if (!aktif || menutup) return false;
    menutup = true;
    terbuka = false;
    papanSekarang = null;
    window.clearInterval(ketikTimer);
    ketikTimer = 0;
    var giliranIni = ++giliran;

    var potret = potretRef;
    tweenX(potret, P.potretLuar, DUR.potretKeluar, 'easeInQuart');

    tweenTinggi(satu(OBJ.atas), 1, DUR.bilahTutup, 'easeInOutQuint');
    tweenTinggi(satu(OBJ.bawah), 1, DUR.bilahTutup, 'easeInOutQuint');
    tweenY(satu(OBJ.gelembung), P.gelembungTutup, DUR.gelembungTutup, 'easeOutQuint');
    tweenX(satu(OBJ.papanKecil), P.papanKecilTutup, DUR.papanTutup, 'easeOutQuint');
    tweenX(satu(OBJ.profesi), P.profesiTutup, DUR.papanTutup, 'easeOutQuint');
    tweenX(satu(OBJ.papanBesar), P.papanBesarTutup, DUR.papanTutup, 'easeOutQuint');
    tweenX(satu(OBJ.namaBesar), P.namaBesarTutup, DUR.papanTutup, 'easeOutQuint');
    tweenY(satu(OBJ.teks), P.teksTutup, DUR.papanTutup, 'easeOutQuint');

    // Teks disembunyikan begitu gelembung selesai turun, seperti dialog bawaan.
    window.clearTimeout(tiraiTimer);
    tiraiTimer = window.setTimeout(function () {
      if (giliranIni !== giliran) return;
      var teks = satu(OBJ.teks);
      tampilkan(teks, false);
      tulisIsi('');
      simpanPotret();
      kunciJalan(false);
      window.clearInterval(penjagaTimer);
      penjagaTimer = 0;
      bukaPada = 0;
      aktif = false;
      menutup = false;
      var cb = onTutup;
      onTutup = null;
      onBaris = null;
      if (cb) {
        try { cb(!!selesai); } catch (e) {}
      }
    }, Math.round(DUR.gelembungTutup * 1000) + 120);
    return true;
  }

  /* --------------------------------------------------------------- masukan */

  // Tombol yang dipakai dialog. Selama dialog terbuka (termasuk saat animasi
  // menutup) semuanya ditelan di fase capture, supaya game tidak ikut
  // memprosesnya. Tanpa ini, tombol Escape yang dipakai membatalkan dialog
  // sampai ke InputManager game dan membuka scene "pause" 0,7 detik kemudian.
  function kunciDialog(e) {
    var k = e && e.key;
    return k === 'f' || k === 'F' || k === ' ' || k === 'Spacebar' ||
      k === 'Enter' || k === 'e' || k === 'E' ||
      k === 'Escape' || k === 'Esc';
  }

  function tekan(e) {
    if (!aktif) return;
    if (!kunciDialog(e)) return;
    e.preventDefault();
    e.stopPropagation();
    bersihkanTombol(e);
    if (!terbuka || menutup) return;
    if (e.repeat) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      tutup(false);
      return;
    }
    maju();
  }

  function lepas(e) {
    if (!aktif) return;
    if (!kunciDialog(e)) return;
    e.preventDefault();
    e.stopPropagation();
    bersihkanTombol(e);
  }

  // Sisa tombol yang kita telan harus dibuang dari tabel InputManager, kalau
  // tidak game menganggapnya masih ditekan setelah dialog ditutup.
  function bersihkanTombol(e) {
    try {
      var g = game();
      var im = g && g.getInputManager && g.getInputManager();
      if (!im) return;
      var kode = e && (e.keyCode || e.which);
      var kunci = [];
      if (kode) {
        kunci.push(kode);
        kunci.push(kode + 1000);
      }
      if (e && e.key) kunci.push(e.key);
      var tabel = ['_pressedKeys', '_justPressedKeys', '_releasedKeys'];
      for (var i = 0; i < tabel.length; i++) {
        var daftar = im[tabel[i]];
        if (!daftar || !daftar.remove) continue;
        for (var j = 0; j < kunci.length; j++) daftar.remove(kunci[j]);
      }
    } catch (err) {}
  }

  // Klik kiri di kanvas juga memajukan baris, sama seperti dialog bawaan.
  //
  // PENTING: event mouse harus DITELAN, bukan cuma dipakai. Game punya event
  // sendiri (code4.js, sekitar "Taks_teks_tuks_container.getY() == 69") yang
  // menutup dialog setiap kali tombol kiri dilepas saat gelembung terbuka.
  // Event itu tidak tahu dialog ini milik modul kita, jadi tanpa penelanan satu
  // klik kiri langsung meruntuhkan letterbox, papan nama, dan gelembung di
  // tengah percakapan. Karena itu mousedown/mouseup di kanvas dihentikan di fase
  // capture (listener game ada di kanvas, jadi tidak pernah menerimanya) dan
  // status tombol mouse di InputManager ikut dibersihkan.
  function diKanvas(target) {
    if (!target) return true;
    return String(target.tagName || '').toUpperCase() === 'CANVAS';
  }

  function matikanMouse() {
    try {
      var g = game();
      var im = g && g.getInputManager && g.getInputManager();
      if (!im) return;
      var tabel = ['_pressedMouseButtons', '_releasedMouseButtons'];
      for (var i = 0; i < tabel.length; i++) {
        var daftar = im[tabel[i]];
        if (!daftar || !daftar.length) continue;
        for (var j = 0; j < daftar.length; j++) daftar[j] = false;
      }
    } catch (err) {}
  }

  function turun(e) {
    if (!aktif) return;
    if (e && e.button !== undefined && e.button !== 0) return;
    if (!diKanvas(e && e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    matikanMouse();
  }

  function klik(e) {
    if (!aktif) return;
    if (e && e.button !== undefined && e.button !== 0) return;
    if (!diKanvas(e && e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    matikanMouse();
    if (!terbuka || menutup) return;
    maju();
  }

  /* ------------------------------------------------------------------- API */

  window.__galagakDialog = {
    buka: buka,
    aktif: function () { return aktif; },
    terbuka: function () { return terbuka; },
    menutup: function () { return menutup; },
    maju: maju,
    tutup: function (selesai) { return tutup(selesai !== false); },
    siapa: function () { return isi.nama; },
    // Pembicara baris yang sedang tampil: 'warga', 'gala', atau 'narasi'.
    pembicara: function () { return dataBaris(indeks).siapa; },
    profil: function () { return isi.profil; },
    baris: function () { return isi.baris.length; },
    indeks: function () { return indeks; },
    teks: function () {
      var o = satu(OBJ.teks);
      if (!o) return '';
      try {
        return String(o.getBBText ? o.getBBText() : '');
      } catch (e) {
        return '';
      }
    },
    penuh: function () { return selesaiKetik(); },
    ketikSelesai: function () { habiskanKetik(); return true; },
    potret: function () {
      var o = potretRef;
      if (!o) return null;
      try {
        return {
          nama: o.getBehavior('Animation').getAnimationName(),
          x: Math.round(o.getX()),
          y: Math.round(o.getY()),
          lebar: Math.round(o.getWidth()),
          tinggi: Math.round(o.getHeight()),
          tampak: o.isVisible(),
          lapisan: o.getLayer(),
          z: o.getZOrder()
        };
      } catch (e) {
        return null;
      }
    },
    // Keadaan objek dialog, dipakai uji otomatis.
    layar: function () {
      var hasil = {};
      var daftar = [
        ['atas', OBJ.atas], ['bawah', OBJ.bawah], ['gelembung', OBJ.gelembung],
        ['papanKecil', OBJ.papanKecil], ['papanBesar', OBJ.papanBesar],
        ['namaBesar', OBJ.namaBesar], ['profesi', OBJ.profesi], ['teks', OBJ.teks]
      ];
      for (var i = 0; i < daftar.length; i++) {
        var o = satu(daftar[i][1]);
        if (!o) continue;
        try {
          hasil[daftar[i][0]] = {
            x: Math.round(o.getX()),
            y: Math.round(o.getY()),
            sy: +o.getScaleY().toFixed(2),
            tampak: o.isVisible()
          };
        } catch (e) {}
      }
      try {
        hasil.nama = (function () {
          var o = satu(OBJ.namaBesar);
          return o ? String(o.getBehavior('Text').getText()) : '';
        })();
        hasil.profesi = (function () {
          var o = satu(OBJ.profesi);
          return o ? String(o.getBehavior('Text').getText()) : '';
        })();
      } catch (e) {}
      try {
        var sc = sceneAktif();
        var v = sc.getVariables().getFromIndex(8);
        hasil.kunciJalan = v.getAsBoolean();
      } catch (e) {}
      return hasil;
    }
  };

  window.addEventListener('keydown', tekan, true);
  window.addEventListener('keyup', lepas, true);
  window.addEventListener('mousedown', turun, true);
  window.addEventListener('mouseup', klik, true);
})();
