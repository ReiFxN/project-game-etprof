/* ============================================================================
   npc-quest.js — warga pemberi quest dan orang-orang yang bisa ditanya.

   Fitur:
   - Di kota pertama (Siteba) hanya ada satu warga: Pak Rusdi, Kepala Desa,
     pemberi quest. Quest pertama "Cari tahu bagaimana sampah bisa mencemari
     sungai".
   - Tiga orang yang harus ditanya (Pak Agus, Bang Remi, Rian) tinggal di
     peta kedua, Bazar. Objektifnya "Bicara dengan orang sekitar 0/3".
     Pak Agus warga sekitar, Bang Remi petugas kebersihan, Rian pedagang bazar.
   - Saat Kevin mendekat, muncul pil "F  Bicara" di atas kepala orang terdekat.
     Pil itu bisa diklik, atau tekan F. Dialog memakai dialog bawaan game.
   - Setelah ketiganya diajak bicara (3/3), quest BELUM selesai: pemain harus
     kembali ke Pak Rusdi di Siteba dan melapor. Dialog laporan itu yang
     menutup tahap, memudarkan layar, mengganti hari, lalu membuka quest hari
     berikutnya dengan tiga warga bazar yang berbeda (Tatang, Mamak Mamak,
     dan Ilham).
   - Warga yang debatnya gagal tetap dihitung untuk quest, tetapi ia tidak bisa
     diajak bicara lagi dan koinnya hanya sebagian (sesuai jawaban yang tepat).
   - Status quest disimpan di localStorage, jadi tidak hilang saat halaman
     dimuat ulang. "Mulai Game" meresetnya lewat window.__galagakQuest.reset().

   Catatan teknis:
   - Warga memakai objek GDevelop khusus quest (NPQuest, satu animasi per warga)
     yang dibuat baru lewat runtimeScene.createObject(), jadi tidak mengganggu
     instance cerita di kota lain. Gambarnya npc-<id>.png; potretnya memakai
     objek NPQuest_Bust (potret-<id>.png). Instance lama dihapus begitu pemain
     pindah peta, lalu yang peta baru dibuat.
   - Prompt "F" dan obrolan "F" bawaan game (Prezz_F, Sekilas_Ingfo,
     lu_kata_lucu_begitu) sudah dihapus dari data.js, jadi tidak ada lagi
     prompt F lama yang muncul di dekat warga. Satu-satunya prompt F sekarang
     adalah pil "F  Bicara" milik modul ini.
   - Posisi warga mengikuti panorama: x = Front.x + titik x warga. Sama seperti
     NPC lain di code4.js yang memakai Front.getPointX().
   - Game menggambar kursornya sendiri di dalam kanvas (objek "cursor", dengan
     kursor asli disembunyikan lewat hideCursor()). Overlay HTML selalu di atas
     kanvas, jadi kursor gambar itu hilang di balik dialog/pil. Selama dialog
     terbuka (atau pil disinggahi), kursor gambar disembunyikan dan kursor asli
     dipakai, supaya penunjuk tidak "tenggelam" di bawah GUI.
   - Semua ukuran memakai piksel desain 1920 x 1080 (lihat npc-quest.css).
   ========================================================================== */

(function () {
  'use strict';

  var SCENE_KOTA = 'Ingame Eksplor';
  var LOKASI_ASAL = 'Siteba';
  var LOKASI_KEDUA = 'Bazar';

  // Nama objek prompt "F" lama milik game. Objeknya sudah dihapus dari data.js;
  // namanya hanya dipakai API uji (promptBawaan/promptTerkunci) untuk memastikan
  // tidak ada lagi sisa prompt F lama yang tampil.
  var PROMPT_BAWAAN = 'Prezz_F';

  // Kursor gambar milik game (objek "cursor" di code4.js). Disembunyikan
  // selama dialog/pil aktif. "Debu" sengaja tidak ikut: itu jejak debu yang
  // memang bagian dari tampilan jalan, bukan penunjuk.
  var OBJEK_KURSOR = ['cursor'];

  // Tinggi warga di layar (px). Skala tiap sprite dihitung dari tinggi aslinya
  // supaya semua warga sama tinggi (sedikit lebih tinggi dari Kevin), walaupun sprite-nya beda.
  var TINGGI_NPC = 330;
  var Y_NPC = 1040;

  // Jarak maksimal supaya tombol F / pil aktif (piksel dunia).
  var JARAK = 200;

  var ID_ROOT = 'jejak-npc';
  var SIMPAN_KUNCI = 'galagak-quest-v1';

  // Warga dan tempat tinggalnya. `x` memakai koordinat panorama peta itu
  // (posisi saat Front.x = 0); posisi layarnya x + Front.x.
  //
  // Siteba: hanya Pak Rusdi, pemberi quest. Kevin muncul di 970 dan bisa
  // berjalan 110-1690, jadi Pak Rusdi di 1400 terjangkau dengan jalan sedikit
  // ke kanan — tepat sebelum tepi kanan yang memindahkan pemain ke Bazar.
  //
  // Bazar: tiga orang yang harus ditanya, tersebar di sepanjang panorama
  // 8052 px (Front.x bergeser 0 sampai -5940). Titiknya dipilih supaya tidak
  // bertumpuk dengan kerumunan bazar (800 / 3800 / 6300 / 7700) maupun
  // Galih (1450) dan Arum (3400 / 4200). Posisi 520 bisa dicapai tanpa
  // menggeser panorama; 2000 dan 3000 perlu berjalan lebih jauh ke kanan.
  //
  // `tahap` memisahkan tiga warga hari 1 dari tiga warga hari 2. Hanya warga
  // tahap yang sedang berjalan yang dibuat, jadi Bazar tidak pernah berisi
  // enam orang sekaligus.
  // `pindahTahap` memindahkan Pak Rusdi ke Bazar mulai tahap akhir (hari 3):
  // di sana ia menutup cerita di depan festivalnya sendiri, bukan menunggu di
  // Siteba. Posisi 2600 di Bazar tidak bertumpuk dengan Galih (1450), Arum
  // (3400 / 4200), maupun kerumunan bazar (800 / 3800 / 6300 / 7700).
  var TOKOH = [
    {
      id: 'rusdi', nama: 'Pak Rusdi', objek: 'NPQuest', anim: 'rusdi', lokasi: LOKASI_ASAL, x: 1400,
      pemberi: true, pindahTahap: 3, lokasiPindah: LOKASI_KEDUA, xPindah: 2600
    },

    // ---- tahap 1 (hari 1) ----
    { id: 'agus', nama: 'Pak Agus', objek: 'NPQuest', anim: 'agus', lokasi: LOKASI_KEDUA, x: 520, tahap: 1 },
    { id: 'remi', nama: 'Bang Remi', objek: 'NPQuest', anim: 'remi', lokasi: LOKASI_KEDUA, x: 2000, tahap: 1 },
    { id: 'rian', nama: 'Rian', objek: 'NPQuest', anim: 'rian', lokasi: LOKASI_KEDUA, x: 3000, tahap: 1 },

    // ---- tahap 2 (hari 2) ----
    { id: 'tatang', nama: 'Tatang', objek: 'NPQuest', anim: 'tatang', lokasi: LOKASI_KEDUA, x: 520, tahap: 2 },
    { id: 'mamak', nama: 'Mamak Mamak', objek: 'NPQuest', anim: 'mamak', lokasi: LOKASI_KEDUA, x: 2000, tahap: 2 },
    { id: 'ilham', nama: 'Ilham', objek: 'NPQuest', anim: 'ilham', lokasi: LOKASI_KEDUA, x: 3000, tahap: 2 }
  ];

  // Tahap quest. `hari` adalah hari yang dimulai sesudah tahap itu dilaporkan
  // ke Pak Rusdi. Judul lengkap dipakai di dialog + toast; plakat HUD lebarnya
  // hanya 288 px dan boleh dua baris, jadi teksnya dibuat pendek.
  //
  // Tahap ketiga adalah penutup: tidak ada lagi warga yang ditanya (`jumlah: 0`),
  // Pak Rusdi sendiri yang dicari di Bazar, dan dialog terima kasihnya langsung
  // menutup cerita dengan layar ending (lihat `akhir`).
  var TAHAP = [
    {
      judul: 'Cari tahu bagaimana sampah bisa mencemari sungai',
      objektif: 'Bicara dengan orang sekitar',
      hari: 2,
      jumlah: 3
    },
    {
      judul: 'Cari cara warga bazar mengurangi sampah',
      objektif: 'Bicara dengan tiga warga bazar',
      hari: 3,
      jumlah: 3
    },
    {
      judul: 'Temui Pak Rusdi di bazar festival',
      objektif: 'Cari Pak Rusdi di Bazar',
      hari: 3,
      jumlah: 0,
      akhir: true
    }
  ];

  var TOTAL = 3;

  // Petunjuk tempat: orang yang dicari ada di peta kedua.
  var PETUNJUK_TEMPAT = 'Di Bazar, jalan terus ke kanan';

  var TEKS_BELUM = 'Cari warga yang butuh bantuan';
  // 3/3 sudah tercapai tetapi belum dilaporkan ke Pak Rusdi.
  var TEKS_LAPOR = 'Kembali ke Pak Rusdi';
  var TEKS_SELESAI = 'Bangun fasilitas lewat Papan Kota';
  var OBJ_LAPOR = 'Lapor ke Pak Rusdi di Siteba';
  var OBJ_SELESAI = 'Buka Papan Kota';

  // Catatan tiap warga. `baru` dipakai saat pertama kali diajak bicara
  // (setelah quest diterima), `ulang` saat diajak bicara lagi.
  var INFORMASI = {
    agus: {
      // Percakapan dua arah: baris tanpa `siapa` diucapkan Pak Agus, baris
      // `{ siapa: 'gala' }` diucapkan Kevin, dan `narasi` bukan ucapan siapa pun
      // (papan nama disembunyikan). Baris terakhir sengaja berupa tantangan
      // yang langsung menyambung ke debat warga.
      baru: [
        'Ahh... sungai ini semakin hari semakin kotor saja.',
        {
          siapa: 'gala',
          teks: 'Permisi, Pak. Saya sedang mendapat tugas dari Kepala Desa untuk mencari tahu ' +
            'penyebab sungai ini tercemar.'
        },
        'Oh, begitu. Memangnya kenapa? Bukankah sudah jelas sungainya kotor karena sampah?',
        {
          siapa: 'gala',
          teks: 'Saya ingin tahu, apakah Bapak mengetahui dari mana sampah-sampah ini berasal?'
        },
        'Entahlah. Bisa dari pasar, bisa juga dari permukiman. Banyak orang yang tinggal di sekitar sini.',
        {
          siapa: 'gala',
          teks: 'Kalau begitu, apakah menurut Bapak kebiasaan masyarakat membuang sampah ' +
            'sembarangan menjadi penyebabnya?'
        },
        'Hmm... mungkin saja. Tapi menurut saya, itu bukan masalah yang perlu dibesar-besarkan.',
        { siapa: 'gala', teks: 'Kenapa begitu, Pak?' },
        'Begini, Nak. Sungai ini sudah kotor sejak lama. Petugas kebersihan juga sudah ' +
          'berkali-kali membersihkannya, tapi sampah selalu kembali.',
        {
          siapa: 'gala',
          teks: 'Tapi bukankah itu berarti ada sesuatu yang perlu diperbaiki dari cara kita ' +
            'mengelola sampah?'
        },
        'Ah, menurut saya percuma saja. Selama masih ada orang yang membuang sampah, sungai ini ' +
          'tidak akan pernah bersih.',
        {
          siapa: 'gala',
          teks: 'Kalau semua orang berpikir seperti itu, bukankah masalahnya justru tidak akan ' +
            'pernah selesai?'
        },
        'Memangnya kamu punya bukti kalau usaha kita bisa membuat sungai ini lebih baik?',
        { siapa: 'narasi', teks: 'Warga mulai menunjukkan ekspresi tidak percaya.' },
        'Kalau begitu, coba jelaskan kepada saya. Kenapa kita harus repot-repot menjaga sungai ' +
          'kalau pada akhirnya akan kotor lagi?'
      ],
      ulang: 'Sungai ini sudah kotor sejak lama, Nak. Bukan cuma sejak kemarin.'
    },
    remi: {
      // Percakapan dua arah, sama bentuknya dengan dialog Pak Agus. Bang Remi
      // adalah petugas kebersihan: ia sudah bertahun-tahun menyapu tepi sungai,
      // melihat sampah selalu kembali, lalu menyimpulkan usahanya percuma.
      // Baris terakhirnya sengaja berupa tantangan yang langsung menyambung ke
      // debat warga.
      baru: [
        'Ahh... sungai ini semakin hari semakin kotor saja.',
        {
          siapa: 'gala',
          teks: 'Permisi, Pak. Saya sedang mendapat tugas dari Kepala Desa untuk mencari tahu ' +
            'penyebab sungai ini tercemar.'
        },
        'Oh, begitu. Memangnya kenapa? Bukankah sudah jelas sungainya kotor karena sampah?',
        {
          siapa: 'gala',
          teks: 'Saya ingin tahu, apakah Bapak mengetahui dari mana sampah-sampah ini berasal?'
        },
        'Entahlah. Bisa dari pasar, bisa juga dari permukiman. Banyak orang yang tinggal di sekitar sini.',
        {
          siapa: 'gala',
          teks: 'Kalau begitu, apakah menurut Bapak kebiasaan masyarakat membuang sampah ' +
            'sembarangan menjadi penyebabnya?'
        },
        'Hmm... mungkin saja. Tapi menurut saya, itu bukan masalah yang perlu dibesar-besarkan.',
        { siapa: 'gala', teks: 'Kenapa begitu, Pak?' },
        'Begini, Nak. Sungai ini sudah kotor sejak lama. Petugas kebersihan juga sudah ' +
          'berkali-kali membersihkannya, tapi sampah selalu kembali.',
        {
          siapa: 'gala',
          teks: 'Tapi bukankah itu berarti ada sesuatu yang perlu diperbaiki dari cara kita ' +
            'mengelola sampah?'
        },
        'Ah, menurut saya percuma saja. Selama masih ada orang yang membuang sampah, sungai ini ' +
          'tidak akan pernah bersih.',
        {
          siapa: 'gala',
          teks: 'Kalau semua orang berpikir seperti itu, bukankah masalahnya justru tidak akan ' +
            'pernah selesai?'
        },
        'Memangnya kamu punya bukti kalau usaha kita bisa membuat sungai ini lebih baik?',
        { siapa: 'narasi', teks: 'Warga mulai menunjukkan ekspresi tidak percaya.' },
        'Kalau begitu, coba jelaskan kepada saya. Kenapa kita harus repot-repot menjaga sungai ' +
          'kalau pada akhirnya akan kotor lagi?'
      ],
      ulang: 'Sepuluh tahun aku menyapu tepi sungai ini, Nak. Baru sekarang ada yang ikut menghitung.'
    },
    rian: {
      // Percakapan dua arah, sama bentuknya dengan dialog Pak Agus dan Bang Remi.
      // Rian sekarang pedagang: baginya kewajiban menjaga kebersihan sudah
      // selesai begitu iuran bulanan dibayar, jadi sampah dianggap urusan
      // petugas. Baris terakhirnya tantangan yang langsung menyambung ke debat.
      baru: [
        {
          siapa: 'gala',
          teks: 'Permisi, Pak. Saya sedang menyelidiki masalah sampah yang menyebabkan sungai ' +
            'di desa ini tercemar.'
        },
        'Oh, soal sampah lagi? Memangnya kenapa?',
        { siapa: 'gala', teks: 'Apakah Bapak sering melihat sampah menumpuk di sekitar pasar ini?' },
        'Ya, sering. Memangnya kenapa kalau menumpuk?',
        { siapa: 'gala', teks: 'Apakah Bapak tidak merasa terganggu dengan kondisi seperti ini?' },
        'Kenapa harus terganggu? Saya kan sudah membayar iuran kebersihan setiap bulan.',
        { siapa: 'gala', teks: 'Tapi bukankah kita juga harus ikut menjaga kebersihan lingkungan?' },
        'Lho, saya sudah bayar iuran. Itu kan tugas petugas kebersihan untuk mengurus sampahnya.',
        {
          siapa: 'gala',
          teks: 'Tapi kalau semua pedagang berpikir seperti itu, bagaimana kalau sampahnya ' +
            'terus menumpuk?'
        },
        'Ya, itu urusan petugas kebersihan. Saya punya dagangan yang harus diurus. Tidak mungkin ' +
          'saya harus mengurusi sampah juga.',
        {
          siapa: 'gala',
          teks: 'Bagaimana kalau sampah tersebut terbawa air hujan dan akhirnya mencemari sungai?'
        },
        'Ah, masa iya cuma gara-gara sampah dari pasar bisa sampai ke sungai? Lagipula, bukan ' +
          'saya saja yang berjualan di sini.',
        {
          siapa: 'gala',
          teks: 'Jadi, menurut Bapak membayar iuran saja sudah cukup untuk menjaga kebersihan?'
        },
        'Ya jelas! Kita sudah bayar, berarti sudah menjalankan kewajiban. Jangan semua urusan ' +
          'dibebankan kepada pedagang.',
        {
          siapa: 'narasi',
          teks: 'Pedagang kembali sibuk merapikan dagangannya dan tidak terlalu memperhatikan pemain.'
        },
        'Kalau kamu masih merasa saya salah, coba jelaskan. Memangnya apa lagi yang harus kami ' +
          'lakukan?'
      ],
      ulang: 'Saya sudah bayar iuran, Nak. Itu sudah kewajiban saya.'
    },
    tatang: {
      // Percakapan dua arah. Tatang adalah Pemuda Karang Taruna yang tiap sore
      // mengangkut sampah bazar bersama teman-temannya. Baris terakhirnya
      // tantangan yang langsung menyambung ke debat warga.
      baru: [
        { siapa: 'gala', teks: 'Permisi, Bang. Saya sedang mencari cara warga bazar mengurangi sampah.' },
        'Oh, kamu Kevin yang ditugaskan Pak Rusdi, ya? Aku Tatang, Pemuda Karang Taruna. ' +
          'Tiap sore kami yang mengangkut sampah bazar ini.',
        'Setengah sampah yang kami angkut itu bungkus plastik dari lapak. Kalau dipisah dari ' +
          'awal, yang busuk bisa jadi pupuk, yang plastik bisa dijual lagi.',
        { siapa: 'gala', teks: 'Kenapa belum semua lapak memisah sampahnya, Bang?' },
        'Katanya repot. Mereka sudah capek dagang, lalu disuruh memilah lagi. Ditambah kami di ' +
          'karang taruna cuma beberapa orang, tidak mungkin mengangkut semuanya sendiri.',
        { siapa: 'narasi', teks: 'Tatang mengusap keringat di dahinya, lalu menatap Kevin.' },
        'Kalau kamu punya cara supaya warga mau memisah sampah dari lapaknya sendiri, coba ' +
          'jelaskan ke aku. Apa untungnya buat mereka?'
      ],
      ulang: 'Drum pemisahnya sudah kami siapkan, Kevin. Tinggal warga mau memakainya.'
    },
    mamak: {
      // Percakapan dua arah. Mamak Mamak adalah warga yang berjualan kue di
      // bazar; ia sudah mencoba bungkus daun, tetapi ragu karena pembeli dan
      // penjual lain. Baris terakhirnya tantangan yang menyambung ke debat.
      baru: [
        { siapa: 'gala', teks: 'Permisi, Mak. Saya sedang mencari cara warga bazar mengurangi sampah.' },
        'Oh, kamu yang ditugaskan Pak Rusdi itu, ya? Silakan duduk, Nak. Mamak sedang menunggu kue matang.',
        { siapa: 'gala', teks: 'Kue-kue ini dibungkus apa, Mak?' },
        'Dulu setiap kue Mamak bungkus plastik satu-satu. Sehari bisa habis seratus bungkus. ' +
          'Sejak sungai jadi bau, Mamak coba pakai daun dan kertas minyak.',
        { siapa: 'gala', teks: 'Pembeli tidak keberatan, Mak?' },
        'Ada yang bilang kurang rapi. Ada juga yang balik ke lapak sebelah karena bungkusnya ' +
          'mereka anggap lebih praktis.',
        { siapa: 'narasi', teks: 'Mamak menata kue-kue itu di atas daun, lalu menghela napas.' },
        'Makanya, coba kamu jelaskan ke Mamak. Mana yang harus Mamak pilih: plastik yang rapi, ' +
          'atau daun yang ramah sungai tapi bikin pembeli mikir dua kali?'
      ],
      ulang: 'Daun dan kertas minyak, Nak. Tidak jadi sampah plastik, walau agak repot membungkusnya.'
    },
    ilham: {
      // Percakapan dua arah. Ilham adalah panitia Festival Siteba yang mencoba
      // mengganti gelas plastik sekali pakai dengan gelas kembalian. Baris
      // terakhirnya tantangan yang langsung menyambung ke debat warga.
      baru: [
        { siapa: 'gala', teks: 'Permisi, Bang. Saya sedang mencari cara warga bazar mengurangi sampah.' },
        'Eh, iya. Aku Ilham, panitia Festival Siteba. Kamu Kevin, kan? Pak Rusdi sudah bercerita ' +
          'soal tugasmu.',
        { siapa: 'gala', teks: 'Apa yang panitia festival lakukan soal sampah, Bang?' },
        'Dulu tiap malam festival kami beli ribuan gelas plastik sekali pakai. Sekarang kami coba ' +
          'pakai gelas kembalian yang dicuci dan dipakai lagi.',
        { siapa: 'gala', teks: 'Lalu apa kendalanya?' },
        'Pengunjung mengeluh harus menunggu gelasnya dicuci, dan panitia lain bilang cara ini ' +
          'kurang praktis. Padahal gelas plastik yang tertinggal di lapangan tiap malam, kami juga ' +
          'yang membersihkan.',
        { siapa: 'narasi', teks: 'Ilham melihat ke arah panggung yang masih kosong, lalu menatap Kevin.' },
        'Kalau kamu bisa menunjukkan cara yang tidak bikin ribet panitia lain, coba jelaskan ke aku. ' +
          'Apa yang paling penting buat festival ini?'
      ],
      ulang: 'Gelas kembalian, Kevin. Tidak ada yang tertinggal di lapangan sepulang festival.'
    }
  };

  /* ------------------------------------------------------------------ state */

  var data = {
    tahap: 1,
    diterima: false,
    selesai: false,
    bicara: {},
    gagal: {},
    // Hasil debat tiap warga: { id: { benar, jawab, ronde } }. Dipakai layar
    // ending hari 3 untuk menghitung nilai debat. Sengaja TIDAK dikosongkan
    // saat tahap berganti (selesai tahap 2 harus tetap membawa hasil tahap 1).
    riwayat: {}
  };

  var daftarNpc = [];
  var sceneRef = null;
  // Peta tempat daftarNpc sekarang dibuat. Berganti peta = buang semua warga
  // lama lalu buat yang tinggal di peta baru.
  var lokasiNpc = null;
  // Tahap quest saat daftarNpc dibuat. Berganti tahap = warga lama diganti
  // warga tahap berikutnya (jumlahnya sama-sama tiga, jadi tidak bisa hanya
  // dibandingkan dari panjang daftar).
  var tahapNpc = null;

  var dialogTerbuka = false;
  var bicaraDengan = null;
  var baris = [];
  var indeks = 0;

  var sedangGantiHari = false;
  var giliranTirai = 0;

  var root = null;
  var panggung = null;
  var petunjukEl = null;
  var petunjukTeksEl = null;
  var petunjukKiri = null;
  var petunjukAtas = null;
  var petunjukHover = false;
  var toastEl = null;
  var tiraiEl = null;
  var toastTimer = 0;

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

  function kanvas() {
    var g = game();
    try {
      return g && g.getRenderer && g.getRenderer().getCanvas
        ? g.getRenderer().getCanvas() : null;
    } catch (e) {
      return null;
    }
  }

  // Panorama di-cache karena letakkan() dipanggil setiap frame: mencari
  // instance lewat hashtable scene 60 kali per detik itu pemborosan. Cache
  // dikosongkan begitu scene berganti (instance lama ikut dibuang game).
  var frontRef = null;
  var frontScene = null;

  function depan() {
    var sc = sceneAktif();
    if (!sc) {
      frontRef = null;
      frontScene = null;
      return null;
    }
    if (frontScene !== sc) {
      frontScene = sc;
      frontRef = null;
    }
    if (!frontRef) frontRef = satu('Front');
    return frontRef;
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

  function menuTerbuka() {
    var m = document.getElementById('jejak-menu');
    return !!(m && m.classList.contains('jm-tampil'));
  }

  function papanTerbuka() {
    try {
      return !!(window.__galagakPapan && window.__galagakPapan.terbuka());
    } catch (e) {
      return false;
    }
  }

  function debatAktif() {
    try {
      var d = window.__galagakDebate;
      return !!(d && d.state && d.state().active);
    } catch (e) {
      return false;
    }
  }

  // Dialog bawaan game (pilihan TOLAK/IKUT dsb.) sedang tampil.
  function dialogGame() {
    var nama = ['Pesan_kesan', 'Ikut_mini', 'Tolak_mini'];
    for (var i = 0; i < nama.length; i++) {
      var daftar = ambil(nama[i]);
      for (var j = 0; j < daftar.length; j++) {
        try {
          if (daftar[j].isVisible()) return true;
        } catch (e) {}
      }
    }
    return false;
  }

  function sibuk() {
    return dialogTerbuka || dialogBawaanAktif() || sedangGantiHari || menuTerbuka() ||
      papanTerbuka() || debatAktif() || dialogGame();
  }

  /* --------------------------------------------------------------- simpanan */

  function muat() {
    try {
      var teks = window.localStorage.getItem(SIMPAN_KUNCI);
      if (!teks) return;
      var isi = JSON.parse(teks);
      if (!isi || typeof isi !== 'object') return;
      var tahap = Math.round(Number(isi.tahap) || 1);
      if (!(tahap >= 1 && tahap <= TAHAP.length)) tahap = 1;
      data.tahap = tahap;
      data.diterima = isi.diterima === true;
      data.selesai = isi.selesai === true;
      if (isi.bicara && typeof isi.bicara === 'object') {
        for (var i = 0; i < TOKOH.length; i++) {
          if (isi.bicara[TOKOH[i].id] === true) data.bicara[TOKOH[i].id] = true;
        }
      }
      if (isi.gagal && typeof isi.gagal === 'object') {
        for (var j = 0; j < TOKOH.length; j++) {
          if (isi.gagal[TOKOH[j].id] === true) data.gagal[TOKOH[j].id] = true;
        }
      }
      if (isi.riwayat && typeof isi.riwayat === 'object') {
        for (var k = 0; k < TOKOH.length; k++) {
          var catatan = isi.riwayat[TOKOH[k].id];
          if (!catatan || typeof catatan !== 'object') continue;
          data.riwayat[TOKOH[k].id] = {
            benar: Math.max(0, Math.round(Number(catatan.benar) || 0)),
            jawab: Math.max(0, Math.round(Number(catatan.jawab) || 0)),
            ronde: Math.max(0, Math.round(Number(catatan.ronde) || 0))
          };
        }
      }
    } catch (e) {
      /* localStorage diblokir atau isinya rusak: mulai dari awal */
    }
  }

  function simpan() {
    try {
      window.localStorage.setItem(SIMPAN_KUNCI, JSON.stringify({
        v: 4,
        tahap: data.tahap,
        diterima: data.diterima,
        selesai: data.selesai,
        bicara: data.bicara,
        gagal: data.gagal,
        riwayat: data.riwayat
      }));
    } catch (e) {}
  }

  function reset() {
    data.tahap = 1;
    data.diterima = false;
    data.selesai = false;
    data.bicara = {};
    data.gagal = {};
    data.riwayat = {};
    simpan();
  }

  /* ------------------------------------------------------------------ quest */

  function tahapSekarang() {
    var i = Math.round(Number(data.tahap) || 1);
    if (!(i >= 1 && i <= TAHAP.length)) i = 1;
    return TAHAP[i - 1];
  }

  // Warga yang termasuk tahap quest yang sedang berjalan.
  function tokohTahap(tahap) {
    var hasil = [];
    for (var i = 0; i < TOKOH.length; i++) {
      if (!TOKOH[i].pemberi && TOKOH[i].tahap === tahap) hasil.push(TOKOH[i]);
    }
    return hasil;
  }

  function namaTahap(tahap) {
    var nama = tokohTahap(tahap).map(function (t) { return t.nama; });
    if (nama.length <= 1) return nama.join('');
    return nama.slice(0, -1).join(', ') + ', dan ' + nama[nama.length - 1];
  }

  function jumlahBicara() {
    var n = 0;
    var daftar = tokohTahap(data.tahap);
    for (var i = 0; i < daftar.length; i++) {
      if (data.bicara[daftar[i].id] === true) n++;
    }
    return n;
  }

  // Jumlah warga yang harus diajak bicara pada tahap ini. Tahap penutup tidak
  // punya warga (Pak Rusdi sendiri yang dicari), jadi angkanya 0.
  function totalWarga() {
    var n = Number(tahapSekarang().jumlah);
    if (!isFinite(n) || n < 0) n = TOTAL;
    return Math.round(n);
  }

  // Semua warga tahap ini sudah diajak bicara, tetapi pemain belum melapor
  // ke Pak Rusdi. Quest baru benar-benar selesai setelah lapor.
  function siapLapor() {
    return data.diterima === true && data.selesai !== true &&
      jumlahBicara() >= totalWarga();
  }

  function selesai() {
    return data.selesai === true;
  }

  function teksQuest() {
    if (!data.diterima) return TEKS_BELUM;
    if (selesai()) return TEKS_SELESAI;
    var th = tahapSekarang();
    if (th.akhir) return th.judul;
    if (siapLapor()) return TEKS_LAPOR;
    return th.judul;
  }

  // Baris objektif di plakat HUD. Kosong sebelum quest diterima.
  function teksObjektif() {
    if (!data.diterima) return '';
    if (selesai()) return OBJ_SELESAI;
    var th = tahapSekarang();
    if (th.akhir) return th.objektif;
    if (siapLapor()) return OBJ_LAPOR;
    return th.objektif + ' ' + jumlahBicara() + '/' + totalWarga();
  }

  function progres() {
    return {
      tahap: data.tahap,
      bicara: jumlahBicara(),
      total: totalWarga(),
      siapLapor: siapLapor(),
      selesai: selesai()
    };
  }

  // Isi panel detail quest (diklik dari plakat HUD, menu/game-hud.js).
  function detail() {
    var orang = [];
    var daftar = tokohTahap(data.tahap);
    for (var i = 0; i < daftar.length; i++) {
      var t = daftar[i];
      orang.push({
        id: t.id,
        nama: t.nama,
        sudah: data.bicara[t.id] === true,
        gagal: data.gagal[t.id] === true
      });
    }
    var judul = selesai() ? TAHAP[TAHAP.length - 1].judul : tahapSekarang().judul;
    var akhir = !!tahapSekarang().akhir;
    return {
      tahap: data.tahap,
      totalTahap: TAHAP.length,
      diterima: data.diterima,
      selesai: selesai(),
      siapLapor: siapLapor(),
      akhir: akhir,
      judul: judul,
      objektif: teksObjektif(),
      bicara: jumlahBicara(),
      total: totalWarga(),
      tempat: akhir ? LOKASI_KEDUA : (siapLapor() ? LOKASI_ASAL : LOKASI_KEDUA),
      orang: orang
    };
  }

  /* -------------------------------------------------------------------- NPC */

  // Peta dan posisi seorang tokoh bisa bergantung pada tahap quest. Saat ini
  // hanya Pak Rusdi yang berpindah: Siteba (1400) di tahap 1-2, lalu Bazar
  // (2600) di tahap penutup.
  function lokasiTokoh(t) {
    if (t.pindahTahap && data.tahap >= t.pindahTahap) return t.lokasiPindah;
    return t.lokasi;
  }

  function xTokoh(t) {
    if (t.pindahTahap && data.tahap >= t.pindahTahap) return t.xPindah;
    return t.x;
  }

  function hapusNpc() {
    var sc = sceneAktif();
    for (var i = 0; i < daftarNpc.length; i++) {
      try {
        if (sc && sc.markObjectForDeletion) sc.markObjectForDeletion(daftarNpc[i].obj);
      } catch (e) {}
    }
    daftarNpc = [];
  }

  // Skala selalu dihitung dari tinggi BINGKAI (bukan tinggi tergambar), supaya
  // bisa dipanggil ulang tanpa berayun: TINGGI_NPC / tinggi bingkai.
  function aturSkala(obj, t) {
    var tinggi = 0;
    try {
      tinggi = obj.getCurrentFrameHeight ? obj.getCurrentFrameHeight() : obj.getHeight();
    } catch (e) {
      tinggi = 0;
    }
    var skala = tinggi > 0 ? TINGGI_NPC / tinggi : 0.5;
    if (!isFinite(skala) || skala <= 0) skala = 0.5;
    skala = Math.max(0.2, Math.min(1.2, skala));
    try {
      obj.getBehavior('Scale').setScale(skala);
      return;
    } catch (e) {}
    try {
      if (typeof obj.setScale === 'function') obj.setScale(skala);
    } catch (e) {}
  }

  // Objek yang dibuat saat runtime selalu lahir di layer dasar ("") dengan
  // z-order 0. Layer dasar itu digambar SESUDAH "Ter Karakter" (urutan layer
  // scene kota: langit, black, fog, Popohonan, Building, Ter Karakter, Weather,
  // dasar, ...), jadi warga baru selalu menutupi Kevin walau z-order-nya kecil.
  // Karena itu warga dipindah ke layer karakter dan diberi z-order tepat di
  // bawah Kevin.
  var LAPISAN_KARAKTER = 'Ter Karakter';

  // Dibaca sekali per frame oleh letakkan(), lalu dipakai semua warga.
  function lapisanKarakter() {
    var hasil = { lapisan: LAPISAN_KARAKTER, z: 8 };
    try {
      var gala = satu('Kevin');
      if (!gala) return hasil;
      if (gala.getLayer && gala.getLayer()) hasil.lapisan = gala.getLayer();
      var zGala = gala.getZOrder ? gala.getZOrder() : 0;
      if (typeof zGala === 'number' && isFinite(zGala)) hasil.z = zGala - 1;
    } catch (e) {}
    return hasil;
  }

  function aturLapisan(obj, posisi) {
    var lapisan = posisi ? posisi.lapisan : LAPISAN_KARAKTER;
    var z = posisi ? posisi.z : 8;
    // setZOrder dulu, baru setLayer: setLayer memindahkan objek render ke layer
    // baru dengan z-order yang sedang dipakai (lihat RuntimeObject.setLayer).
    // Kedua setter langsung berhenti kalau nilainya sama, jadi aman dipanggil
    // tiap frame.
    try {
      if (obj.setZOrder) obj.setZOrder(z);
    } catch (e) {}
    try {
      if (obj.setLayer && obj.getLayer && obj.getLayer() !== lapisan) obj.setLayer(lapisan);
    } catch (e) {}
  }

  function pastikanNpc(sc, lokasi) {
    if (sceneRef !== sc) {
      sceneRef = sc;
      daftarNpc = [];
      lokasiNpc = null;
      tahapNpc = null;
    }
    if (lokasiNpc !== lokasi || tahapNpc !== data.tahap) {
      // Pemain baru pindah peta atau tahap quest berganti: warga lama dibuang,
      // lalu yang baru dibuat di bawah. Warga sengaja tidak dibuat di semua
      // peta sekaligus supaya tidak ada yang ikut terlihat di luar peta
      // tempatnya.
      hapusNpc();
      lokasiNpc = lokasi;
      tahapNpc = data.tahap;
    }

    var tinggal = [];
    // Setelah ending, cerita sudah tutup: jangan buat warga lagi, supaya Uni
    // Pak Rusdi tidak muncul kembali di Bazar kalau pemain melanjutkan dari menu.
    if (!selesai()) {
      for (var i = 0; i < TOKOH.length; i++) {
        var t = TOKOH[i];
        if (lokasiTokoh(t) !== lokasi) continue;
        if (!t.pemberi && t.tahap !== data.tahap) continue;
        tinggal.push(t);
      }
    }
    if (daftarNpc.length === tinggal.length) return true;

    // Sebagian warga gagal dibuat (mis. objek belum siap): buang yang ada dan
    // coba lagi pada pemeriksaan berikutnya, supaya tidak ada warga ganda.
    if (daftarNpc.length) hapusNpc();

    var hasil = [];
    for (var k = 0; k < tinggal.length; k++) {
      var t = tinggal[k];
      var obj = null;
      try {
        obj = sc.createObject(t.objek);
      } catch (e) {
        obj = null;
      }
      if (!obj) {
        hasil = null;
        break;
      }
      try {
        obj.hide(false);
        // Tiap warga punya animasi sendiri di objek NPQuest; animasinya harus
        // dipilih SEBELUM mengukur, karena tinggi bingkai menentukan skalanya.
        try {
          obj.getBehavior('Animation').setAnimationName(t.anim || t.id);
        } catch (e) {}
        aturSkala(obj, t);
      } catch (e) {}
      hasil.push({ t: t, obj: obj });
    }

    if (!hasil) {
      for (var j = 0; j < daftarNpc.length; j++) {
        try {
          if (sc.markObjectForDeletion) sc.markObjectForDeletion(daftarNpc[j].obj);
        } catch (e) {}
      }
      daftarNpc = [];
      return false;
    }

    daftarNpc = hasil;
    letakkan();
    return true;
  }

  function letakkan() {
    var front = depan();
    var geser = 0;
    try {
      geser = front ? front.getX() : 0;
      if (!isFinite(geser)) geser = 0;
    } catch (e) {
      geser = 0;
    }
    var posisi = lapisanKarakter();
    for (var i = 0; i < daftarNpc.length; i++) {
      var n = daftarNpc[i];
      if (!n.obj) continue;
      try {
        // Hanya tulis kalau memang berubah: menulis posisi yang sama 60 kali per
        // detik membuat renderer menghitung ulang kotak objek tanpa guna.
        var tujuan = xTokoh(n.t) + geser;
        if (Math.abs(n.obj.getX() - tujuan) > 0.01) n.obj.setX(tujuan);
        if (Math.abs(n.obj.getY() - Y_NPC) > 0.01) n.obj.setY(Y_NPC);
        // code4.js bisa memanggil hide() pada sprite ini di kota lain, jadi
        // pastikan warga tetap tampil selama pemain di petanya.
        if (!n.obj.isVisible()) n.obj.hide(false);
        // Tekstur sprite bisa baru selesai dimuat setelah warga dibuat; kalau
        // tinggi tergambar belum sama dengan tinggi Kevin, skalanya disetel ulang.
        if (Math.abs(n.obj.getHeight() - TINGGI_NPC) > 2) aturSkala(n.obj, n.t);
        // Kalau game mengubah z-order Kevin, warga ikut menyesuaikan diri supaya
        // tetap di belakangnya.
        aturLapisan(n.obj, posisi);
      } catch (e) {}
    }
  }

  function posisiGala() {
    var gala = satu('Kevin');
    if (!gala) return null;
    try {
      return { x: gala.getX(), y: gala.getY() };
    } catch (e) {
      return null;
    }
  }

  // Warga terdekat dalam jangkauan F. Kalau ada dua yang sama dekat, yang
  // pertama di TOKOH yang dipakai. Warga yang debatnya gagal tidak pernah
  // dipilih lagi: pemain tidak bisa mengulang percakapan itu.
  function npcTerdekat() {
    var gala = posisiGala();
    if (!gala) return null;
    var pilih = null;
    var jarak = JARAK + 1;
    for (var i = 0; i < daftarNpc.length; i++) {
      var n = daftarNpc[i];
      if (!n.obj) continue;
      if (data.gagal[n.t.id] === true) continue;
      var d;
      try {
        d = Math.abs(gala.x - n.obj.getX());
      } catch (e) {
        continue;
      }
      if (d <= JARAK && d < jarak) {
        jarak = d;
        pilih = n;
      }
    }
    return pilih;
  }

  function dekatNpc() {
    return !!npcTerdekat();
  }

  // Petunjuk "F Bicara" menempel di atas kepala warga terdekat, jadi posisinya
  // ikut dihitung setiap frame (dulu tiap 120 ms, sehingga pilnya melompat).
  function letakPetunjuk() {
    if (!petunjukEl) return;
    var n = npcTerdekat();
    if (!n) return;
    // Pil di atas kepala Pak Rusdi berubah jadi "Lapor" saat ketiga warga sudah
    // diajak bicara, supaya pemain tahu langkah berikutnya.
    if (petunjukTeksEl) {
      var label = n.t.pemberi && siapLapor() ? 'Lapor' : 'Bicara';
      if (petunjukTeksEl.textContent !== label) {
        petunjukTeksEl.textContent = label;
        petunjukEl.setAttribute('aria-label', label + ' dengan warga');
      }
    }
    var sc = sceneAktif();
    if (!sc || !window.gdjs || !window.gdjs.evtTools) return;
    var x = 960;
    var y = 540;
    var zoom = 1;
    try {
      var cam = window.gdjs.evtTools.camera;
      var cx = cam.getCameraX(sc, '', 0);
      var cy = cam.getCameraY(sc, '', 0);
      var z = cam.getCameraZoom(sc, '', 0);
      if (isFinite(cx)) x = cx;
      if (isFinite(cy)) y = cy;
      if (isFinite(z) && z > 0) zoom = z;
    } catch (e) {}
    try {
      var kiri = (n.obj.getX() - x) * zoom + 960;
      var atas = (n.obj.getY() - y) * zoom + 540 - 373;
      if (kiri !== petunjukKiri) {
        petunjukEl.style.left = kiri + 'px';
        petunjukKiri = kiri;
      }
      if (atas !== petunjukAtas) {
        petunjukEl.style.top = atas + 'px';
        petunjukAtas = atas;
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ kursor */

  // Overlay HTML selalu di atas kanvas, sedangkan game menggambar kursornya
  // sendiri di dalam kanvas. Akibatnya kursor gambar hilang di balik dialog/pil
  // dan pemain merasa "GUI-nya di atas kursor". Selama GUI kita aktif, kursor
  // gambar disembunyikan dan kursor asli (CSS) yang dipakai.
  var kursorAktif = false;

  function kursorPerlu() {
    return dialogTerbuka || petunjukHover;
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
    var k = kanvas();
    // hideCursor() milik game menulis "none" ke kanvas tiap frame; nilai kita
    // ditulis sesudah renderAndStep, jadi bertahan sampai frame berikutnya.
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
    var k = kanvas();
    if (k) k.style.cursor = '';
  }

  function perbaruiKursor() {
    var perlu = kursorPerlu();
    if (perlu === kursorAktif) return;
    kursorAktif = perlu;
    if (perlu) rawatKursor();
    else pulihkanKursor();
  }

  /* ------------------------------------------------------------------ dialog */

  function el(tag, kelas) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    return node;
  }

  function bangun() {
    if (root) return;

    root = el('div');
    root.id = ID_ROOT;
    root.setAttribute('aria-hidden', 'true');

    panggung = el('div', 'nq-panggung');

    // ---- pil "F Bicara" di atas kepala warga ----
    petunjukEl = el('div', 'nq-petunjuk');
    petunjukEl.setAttribute('role', 'button');
    petunjukEl.setAttribute('tabindex', '-1');
    petunjukEl.setAttribute('aria-label', 'Bicara dengan warga');
    var tombolF = el('span', 'nq-tombol');
    tombolF.textContent = 'F';
    petunjukEl.appendChild(tombolF);
    var teksPetunjuk = el('span', 'nq-teks');
    teksPetunjuk.textContent = 'Bicara';
    petunjukEl.appendChild(teksPetunjuk);
    petunjukTeksEl = teksPetunjuk;
    petunjukEl.addEventListener('click', function (e) {
      if (e) e.stopPropagation();
      bukaDialog(false);
    });
    petunjukEl.addEventListener('mouseenter', function () {
      petunjukHover = true;
      perbaruiKursor();
    });
    petunjukEl.addEventListener('mouseleave', function () {
      petunjukHover = false;
      perbaruiKursor();
    });
    panggung.appendChild(petunjukEl);

    // ---- kotak dialog ----
    // Dialog warga memakai dialog bawaan game (lihat menu/dialog-bawaan.js):
    // letterbox, potret besar, dan papan nama yang sama dengan dialog Galih.
    // Overlay kita hanya menyisakan pil, pemberitahuan, dan tirai.

    // ---- pemberitahuan quest ----
    toastEl = el('div', 'nq-toast');
    toastEl.setAttribute('role', 'status');
    panggung.appendChild(toastEl);

    // ---- tirai ganti hari ----
    tiraiEl = el('div', 'nq-tirai');
    panggung.appendChild(tiraiEl);

    root.appendChild(panggung);
    document.body.appendChild(root);

    window.addEventListener('resize', ukur);
    document.addEventListener('fullscreenchange', ukur);
  }

  function ukur() {
    if (!root || !panggung) return;
    var k = kanvas();
    if (!k) return;
    var kotak = k.getBoundingClientRect();
    var skala = kotak.width / 1920;
    if (!isFinite(skala) || skala <= 0) skala = 1;
    panggung.style.left = kotak.left + 'px';
    panggung.style.top = kotak.top + 'px';
    panggung.style.transform = 'scale(' + skala + ')';
  }

  function tampilToast(judul, isi, isi2) {
    if (!toastEl) return;
    toastEl.innerHTML = '';
    var atas = el('div', 'nq-toast-judul');
    atas.textContent = judul;
    toastEl.appendChild(atas);
    if (isi) {
      var tengah = el('div', 'nq-toast-isi');
      tengah.textContent = isi;
      toastEl.appendChild(tengah);
    }
    if (isi2) {
      var bawah = el('div', 'nq-toast-kecil');
      bawah.textContent = isi2;
      toastEl.appendChild(bawah);
    }
    toastEl.classList.add('nq-tampil');
    // Root hanya tampil saat dialog/pil aktif; toast harus tetap terlihat
    // walaupun pemain sedang tidak dekat warga.
    if (root) root.classList.add('nq-toast-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      if (toastEl) toastEl.classList.remove('nq-tampil');
      if (root) root.classList.remove('nq-toast-on');
    }, 3400);
  }

  // Isi dialog mengikuti keadaan quest. Semua baris diucapkan warga, jadi
  // pemain cukup menekan F / mengklik kotak dialog sampai selesai.
  function susunBaris(t) {
    if (t.pemberi) {
      if (!data.diterima) {
        return [
          'Eh, Kevin! Kamu sudah keliling Siteba? Aku justru sedang bingung.',
          'Sampah di sungai makin menumpuk. Warga jadi malas menyeberang, dan anak-anak sering sakit.',
          'Tapi aku belum tahu pasti bagaimana sampah itu bisa sampai mencemari air sungai kita.',
          'Coba tanya Pak Agus, Bang Remi, dan Rian di bazar. Jalan terus ke kanan dari sini, nanti sampai ke sana.'
        ];
      }
      if (selesai()) {
        return ['Sungai Siteba sudah kamu pahami. Terima kasih, Kevin!'];
      }
      // 3/3: pemain kembali ke pemberi quest untuk melapor. Dialog inilah yang
      // menutup tahap ini dan mengganti hari.
      if (siapLapor()) {
        if (tahapSekarang().akhir) {
          return [
            'Kevin! Kamu datang juga. Festival baru saja dibuka, dan bazar sudah penuh sejak pagi.',
            'Aku dengar dari warga. Kamu tidak hanya bicara soal sampah; kamu mendengar dulu keberatan mereka, lalu mencari langkah yang bisa mereka lakukan sendiri.',
            'Pak Agus menghitung karung sampah di jembatan setiap Sabtu. Bang Remi menyapu tepi sungai tiap pagi dan mencatat berapa karung yang ia angkat. Tatang dan pemuda karang taruna menjaga drum pemisah tetap terisi benar. Mamak Mamak membungkus kue dengan daun, dan Ilham mengembalikan gelas festival untuk dicuci. Tidak ada yang menyuruh mereka.',
            'Itu yang membuat festival ini bisa berjalan tenang. Bukan karena sungainya sudah bersih, tapi karena warganya tahu kenapa harus menjaganya: untuk air, untuk udara, untuk musim yang tidak lagi kacau.',
            'Terima kasih, Kevin. Malam ini kita rayakan apa yang sudah dimulai. Besok, kita lanjutkan.'
          ];
        }
        if (data.tahap === 1) {
          return [
            'Kamu sudah bicara dengan Pak Agus, Bang Remi, dan Rian?',
            'Jadi begitu sampah bisa sampai ke sungai: selokan yang meluap saat hujan, lalu semuanya terbawa arus.',
            'Terima kasih, Kevin. Sekarang aku tahu apa yang harus kami jaga di sini.',
            'Besok pagi bazar akan lebih ramai. Coba tanya warga di sana lagi, mereka punya cara lain mengurangi sampah.'
          ];
        }
        return [
          'Kamu sudah bicara dengan Tatang, Mamak Mamak, dan Ilham?',
          'Jadi warga bazar sudah punya cara masing-masing untuk mengurangi sampah: memilah dari lapak, membungkus dengan daun, dan memakai gelas kembalian.',
          'Terima kasih, Kevin. Mulai besok kita jaga sungai ini bersama-sama.'
        ];
      }
      return [
        namaTahap(data.tahap) + ' ada di bazar. ' +
        'Sudah ' + jumlahBicara() + ' dari ' + TOTAL + ' yang kamu ajak bicara. ' +
        PETUNJUK_TEMPAT + ' untuk menemui mereka.'
      ];
    }
    if (!data.diterima) {
      return ['Halo, Kevin! Ada apa?'];
    }
    if (data.gagal[t.id] === true) {
      return ['Kita sudah bicara, Kevin. Aku belum bisa percaya begitu saja.'];
    }
    var info = INFORMASI[t.id];
    if (!info) return ['Halo, Kevin!'];
    if (data.bicara[t.id] === true) return [info.ulang];
    return info.baru;
  }

  /* --------------------------------------------------------------- potret */

  // Potret warga memakai objek NPQuest_Bust; tiap animasinya bernama sama dengan
  // id warga, dan debat warga memakai berkas gambar yang sama (potret-<id>.png),
  // jadi wajah di dialog dan di arena debat cocok.
  var POTRET = {
    rusdi: 'rusdi',
    agus: 'agus',
    remi: 'remi',
    rian: 'rian',
    tatang: 'tatang',
    mamak: 'mamak',
    ilham: 'ilham'
  };

  var PROFIL = {
    rusdi: 'Pak Rusdi - Kepala Desa',
    agus: 'Pak Agus - Warga Sekitar',
    remi: 'Bang Remi - Petugas Kebersihan',
    rian: 'Rian - Pedagang',
    tatang: 'Tatang - Pemuda Karang Taruna',
    mamak: 'Mamak Mamak - Warga',
    ilham: 'Ilham - Panitia Festival'
  };

  function potretTokoh(t) {
    return POTRET[t.id] || 'rusdi';
  }

  function profilTokoh(t) {
    return PROFIL[t.id] || t.nama;
  }

  /* ------------------------------------------------------- dialog bawaan */

  // Dialog warga memakai dialog bawaan game (menu/dialog-bawaan.js): layar
  // jadi letterbox, potret warga masuk dari kanan, gelembung bicara naik dari
  // bawah, dan nama + profesi muncul di papan merah — sama seperti dialog
  // Galih - Tukang Fotopopi. Tidak ada overlay HTML lagi untuk dialog.
  function dialogBawaan() {
    return window.__galagakDialog || null;
  }

  function dialogBawaanAktif() {
    var d = dialogBawaan();
    try {
      return !!(d && d.aktif && d.aktif());
    } catch (e) {
      return false;
    }
  }

  function maju() {
    var d = dialogBawaan();
    if (!d || !dialogBawaanAktif()) return false;
    return d.maju();
  }

  // Buka dialog untuk warga `t`. `baris` diisi oleh susunBaris().
  function bukaDialogTokoh(t) {
    var d = dialogBawaan();
    if (!d) return false;
    if (dialogTerbuka || sedangGantiHari) return false;
    if (namaScene() !== SCENE_KOTA) return false;

    bangun();
    ukur();

    baris = susunBaris(t);
    indeks = 0;
    bicaraDengan = t;

    var dibuka = d.buka({
      nama: t.nama,
      profil: profilTokoh(t),
      potret: potretTokoh(t),
      baris: baris,
      onBaris: function (i) {
        indeks = i;
      },
      onTutup: function (selesai) {
        akhiriDialog(t, selesai);
      }
    });
    if (!dibuka) {
      bicaraDengan = null;
      return false;
    }

    dialogTerbuka = true;
    petunjukHover = false;
    if (root) {
      root.classList.add('nq-tampil');
      root.setAttribute('aria-hidden', 'false');
    }
    if (petunjukEl) petunjukEl.classList.remove('nq-dekat');
    perbaruiKursor();
    lepasTombol();
    return true;
  }

  function bukaDialog(paksa) {
    if (dialogTerbuka || sedangGantiHari) return false;
    if (namaScene() !== SCENE_KOTA) return false;

    var t = null;
    if (paksa) {
      // Untuk pengujian: paksa bicara dengan warga pertama kalau tidak ada
      // yang dekat.
      t = npcTerdekat();
      if (!t && daftarNpc.length) t = daftarNpc[0];
    } else {
      if (sibuk()) return false;
      t = npcTerdekat();
      if (!t) return false;
    }
    if (!t) return false;
    return bukaDialogTokoh(t.t);
  }

  // Dialog selesai (dipanggil menu/dialog-bawaan.js lewat onTutup). `selesai`
  // salah kalau pemain menekan Escape di tengah jalan.
  function akhiriDialog(t, selesai) {
    if (!dialogTerbuka) return;
    dialogTerbuka = false;
    bicaraDengan = null;
    indeks = 0;
    if (root) {
      root.classList.remove('nq-tampil');
      root.setAttribute('aria-hidden', 'true');
    }
    perbaruiKursor();
    lepasTombol();

    if (!selesai || !t) return;

    // Pemberi quest: dialog pertama memberi quest, dialog saat 3/3 menutup
    // tahap ini (lalu hari berganti dan tahap berikutnya dimulai).
    if (t.pemberi) {
      if (!data.diterima) {
        data.diterima = true;
        simpan();
        tampilToast('QUEST BARU', tahapSekarang().judul, teksObjektif());
        return;
      }
      if (siapLapor()) selesaikanTahap();
      return;
    }

    // Warga yang ditanya: dialog terakhirnya langsung masuk ke debat.
    if (!data.diterima) return;
    if (data.bicara[t.id] === true) return;
    if (data.gagal[t.id] === true) return;
    mulaiDebat(t);
  }

  // Baris terakhir dialog warga langsung membuka debat konfrontasi
  // (menu/debat-warga.js). Menang atau kalah, hasilnya dicatat: warga yang
  // debatnya gagal tidak bisa diajak bicara lagi dan tidak memberi koin penuh.
  function mulaiDebat(t) {
    var d = window.__galagakDebate;
    var dibuka = false;
    if (d && d.openWarga) {
      try {
        dibuka = d.openWarga(t.id, {
          location: lokasiSekarang() || LOKASI_KEDUA,
          onWin: function (dataDebat, meta, stat) {
            catatBicara(t, false, stat);
          },
          onFail: function (dataDebat, meta, stat) {
            catatBicara(t, true, stat);
          }
        });
      } catch (e) {
        dibuka = false;
      }
    }
    // Kalau debat tidak bisa dibuka (misalnya modul debat mati), jangan
    // menggantung: catatan tetap dihitung supaya pemain bisa lanjut.
    if (!dibuka) catatBicara(t, false, null);
    return dibuka;
  }

  // Debat masih di layar? Catatan quest ditunda sampai overlay debat benar
  // benar tertutup, supaya toast dan pergantian hari tidak tertimpa.
  function tungguDebatTutup(aksi) {
    var coba = 0;
    (function daur() {
      if (debatAktif() && coba < 600) {
        coba++;
        window.setTimeout(daur, 120);
        return;
      }
      aksi();
    })();
  }

  function catatBicara(t, gagal, stat) {
    if (!data.diterima) return;
    if (data.bicara[t.id] === true) return;
    tungguDebatTutup(function () {
      if (data.bicara[t.id] === true) return;
      data.bicara[t.id] = true;
      if (gagal) data.gagal[t.id] = true;
      // Simpan hasil debat walau warga ini gagal: ending menghitung berapa
      // jawaban yang benar-benar tepat dari seluruh percakapan, bukan hanya
      // yang menang.
      if (stat && typeof stat === 'object') {
        data.riwayat[t.id] = {
          benar: Math.max(0, Math.round(Number(stat.benar) || 0)),
          jawab: Math.max(0, Math.round(Number(stat.jawab) || 0)),
          ronde: Math.max(0, Math.round(Number(stat.ronde) || 0))
        };
      }
      simpan();
      var n = jumlahBicara();
      var batas = totalWarga();
      if (n >= batas) {
        // Jangan langsung mengganti hari: pemain harus kembali ke Pak Rusdi.
        tampilToast('SEMUA SUDAH DIBICARA', 'Kembali ke Pak Rusdi', 'Di Siteba, lapor hasilnya');
      } else if (gagal) {
        tampilToast('CATATAN ' + n + '/' + batas, 'Belum sepakat dengan ' + t.nama, teksObjektif());
      } else {
        tampilToast('CATATAN ' + n + '/' + batas, 'Dari ' + t.nama, teksObjektif());
      }
    });
  }

  function tutupDialog() {
    if (!dialogBawaanAktif()) {
      if (dialogTerbuka) akhiriDialog(bicaraDengan, false);
      return;
    }
    var d = dialogBawaan();
    try {
      d.tutup(false);
    } catch (e) {}
  }

  /* ------------------------------------------------------------ ganti hari */

  function aturHari(n) {
    try {
      var g = game();
      var v = g && g.getVariables && g.getVariables();
      if (v && v.get) v.get('Day').setNumber(n);
    } catch (e) {}
  }

  // Lapor ke Pak Rusdi: tutup tahap ini, ganti hari, lalu buka tahap berikutnya
  // (kalau ada). Hari baru mengikuti `hari` tahap yang baru saja selesai.
  function selesaikanTahap() {
    if (!siapLapor() || sedangGantiHari) return false;
    var tahapIni = data.tahap;
    var th = TAHAP[tahapIni - 1];

    // Tahap penutup (hari 3): tidak ada hari berikutnya. Cerita selesai dan
    // layar ending tampil setelah dialog terima kasih Pak Rusdi tertutup.
    if (th.akhir) {
      data.selesai = true;
      simpan();
      hapusNpc();
      lokasiNpc = null;
      tahapNpc = null;
      // Beri jeda satu ketukan supaya dialog bawaan sempat menutup letterbox
      // dan melepas kunci berjalan sebelum layar ending menutupi kanvas.
      window.setTimeout(function () {
        bukaEnding();
      }, 700);
      return true;
    }

    var berikut = tahapIni + 1;
    var adaLagi = berikut <= TAHAP.length;
    if (adaLagi) {
      data.tahap = berikut;
      data.bicara = {};
      data.gagal = {};
    } else {
      data.selesai = true;
    }
    simpan();

    // Warga tahap baru harus dibuat ulang. Jumlahnya sama-sama tiga, jadi
    // pastikanNpc() tidak bisa menebak pergantian ini dari panjang daftar.
    hapusNpc();
    lokasiNpc = null;
    tahapNpc = null;

    var hari = th.hari;
    gantiHari(hari, function () {
      if (adaLagi) {
        tampilToast('QUEST BARU', tahapSekarang().judul, teksObjektif());
      } else {
        tampilToast('QUEST SELESAI', th.judul, 'Hari ' + hari + ' dimulai');
      }
    });
    return true;
  }

  // Membuka layar akhir cerita (menu/ending.js). Angka debat dan papan dibaca
  // modul itu langsung dari quest + papan kota.
  function bukaEnding() {
    var e = window.__galagakEnding;
    if (!e || !e.tampil) return false;
    try {
      return e.tampil() === true;
    } catch (err) {
      console.warn('[GalagakQuest] Gagal membuka layar ending:', err);
      return false;
    }
  }

  // Fade out -> hari berganti -> fade in. Tirai menutup seluruh layar
  // (termasuk HUD) supaya pergantian hari terasa seperti jeda cerita.
  function gantiHari(hari, sesudah) {
    if (sedangGantiHari) return;
    sedangGantiHari = true;
    var giliran = ++giliranTirai;
    var tujuan = Math.round(Number(hari) || 1);
    if (tujuan < 1) tujuan = 1;

    bangun();
    ukur();
    if (root) root.classList.add('nq-tirai');
    // Paksa reflow supaya transisi opacity dari 0 ke 1 benar-benar berjalan.
    if (tiraiEl) void tiraiEl.offsetHeight;
    if (tiraiEl) tiraiEl.classList.add('nq-tirai-tutup');

    var g = game();
    try {
      if (g && g.pause) g.pause(true);
    } catch (e) {}

    window.setTimeout(function () {
      if (giliran !== giliranTirai) return;
      aturHari(tujuan);
      // Beri satu ketukan supaya plakat hari di HUD sempat membaca Day baru.
      window.setTimeout(function () {
        if (giliran !== giliranTirai) return;
        if (tiraiEl) tiraiEl.classList.remove('nq-tirai-tutup');
        window.setTimeout(function () {
          if (giliran !== giliranTirai) return;
          if (root) root.classList.remove('nq-tirai');
          try {
            if (g && g.pause) g.pause(false);
          } catch (e) {}
          sedangGantiHari = false;
          if (typeof sesudah === 'function') {
            try { sesudah(); } catch (e) {}
          }
        }, 560);
      }, 420);
    }, 520);
  }

  /* --------------------------------------------------------------- keyboard */

  // Sama seperti Papan Kota: tombol yang kita pakai "dibersihkan" setelah
  // dilepas, supaya game tidak ikut memprosesnya setelah dialog ditutup.
  var telan = null;

  function tekanTombol(e) {
    if (e.repeat) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    // Selama dialog bawaan terbuka, menu/dialog-bawaan.js yang mengurus
    // F/Spasi/Enter/Escape. Modul ini tidak boleh ikut menelannya.
    if (dialogTerbuka || dialogBawaanAktif()) return;

    if (e.key === 'f' || e.key === 'F') {
      if (namaScene() !== SCENE_KOTA) return;
      if (!dekatNpc()) return;
      if (sibuk()) return;
      e.preventDefault();
      e.stopPropagation();
      telan = e.key;
      bersihkanTombol(e);
      bukaDialog(false);
    }
  }

  // Game tetap mencatat tombol yang kita telan sebagai "ditekan" di
  // InputManager. Selama tombol itu masih ada di _pressedKeys, panggilan
  // releaseAllPressedKeys() (misalnya saat pindah peta) mengubahnya menjadi
  // "dilepas", dan event Escape milik game lalu membuka menu jeda sendiri.
  // Jadi jejak tombol kita hapus dari ketiga tabel, bukan hanya _releasedKeys.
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

  function lepasTombolAksen(e) {
    if (telan === null) return;
    if (e.key !== telan) return;
    telan = null;
    bersihkanTombol(e);
  }

  /* ------------------------------------------------------------------- daur */

  function sembunyikanSemua() {
    siapFrame = false;
    if (dialogTerbuka) tutupDialog(false);
    giliranTirai++;
    sedangGantiHari = false;
    if (root) {
      root.classList.remove('nq-tampil');
      root.classList.remove('nq-aktif');
      root.classList.remove('nq-tirai');
      root.classList.remove('nq-toast-on');
      root.setAttribute('aria-hidden', 'true');
    }
    if (petunjukEl) petunjukEl.classList.remove('nq-dekat');
    petunjukHover = false;
    perbaruiKursor();
    hapusNpc();
    lokasiNpc = null;
  }

  function periksa() {
    var nama = namaScene();
    if (nama !== SCENE_KOTA) {
      sceneRef = null;
      sembunyikanSemua();
      return;
    }

    var sc = sceneAktif();
    var lokasi = lokasiSekarang();
    var adaWarga = lokasi === LOKASI_ASAL || lokasi === LOKASI_KEDUA;
    if (!sc || !adaWarga) {
      if (dialogTerbuka) tutupDialog(false);
      siapFrame = false;
      if (root) {
        root.classList.remove('nq-tampil');
        root.classList.remove('nq-aktif');
        root.classList.remove('nq-toast-on');
        root.setAttribute('aria-hidden', 'true');
      }
      if (petunjukEl) petunjukEl.classList.remove('nq-dekat');
      petunjukHover = false;
      perbaruiKursor();
      hapusNpc();
      lokasiNpc = null;
      return;
    }

    if (!pastikanNpc(sc, lokasi)) {
      siapFrame = false;
      return;
    }
    bangun();
    // Posisi warga + pilnya diurus bingkai() setiap frame; di sini hanya
    // keadaan (kelas, kunci prompt, toast) yang diperbarui.
    siapFrame = true;
    ukur();

    var n = npcTerdekat();
    var bisa = !!n && !sibuk() && !gameDipause();
    if (root) {
      root.classList.toggle('nq-aktif', bisa || dialogTerbuka);
      root.classList.toggle('nq-sibuk', sedangGantiHari);
    }
    if (petunjukEl) petunjukEl.classList.toggle('nq-dekat', bisa);
    if (!bisa && petunjukHover) {
      petunjukHover = false;
      perbaruiKursor();
    }
    // Cadangan: kalau game berhenti melangkah (dialog mempause game), kait
    // renderAndStep tidak berjalan, jadi kursor gambar dirawat dari sini.
    if (kursorAktif) rawatKursor();
  }

  /* ---------------------------------------------------------------- per frame */

  // Panorama bergeser setiap frame, sedangkan pemeriksaan keadaan hanya 120 ms
  // sekali. Kalau posisi warga ikut dihitung di pemeriksaan itu, warga (dan
  // pil "F Bicara"-nya) bergerak 8 kali per detik sementara latar 60 kali —
  // terlihat patah-patah. Jadi posisinya diperbarui setiap frame di sini.
  var siapFrame = false;

  function bingkai() {
    if (!siapFrame) return;
    letakkan();
    letakPetunjuk();
    if (kursorAktif) rawatKursor();
  }

  // Kait dipasang pada renderAndStep milik game, bukan pada requestAnimationFrame
  // sendiri. Loop game menggambar kanvas di dalam renderAndStep, sedangkan
  // callback rAF kita terdaftar lebih dulu sehingga selalu berjalan sebelum
  // game melangkah — hasilnya warga tertinggal satu frame dari panorama
  // (terukur 40 px saat berjalan). Sesudah renderAndStep, posisi panorama
  // untuk frame ini sudah final dan browser belum mengecat layar.
  function pasangKait() {
    var gdjs = window.gdjs;
    var proto = gdjs && gdjs.RuntimeScene && gdjs.RuntimeScene.prototype;
    if (!proto || typeof proto.renderAndStep !== 'function') return false;
    if (proto.__nqKait) return true;
    var asli = proto.renderAndStep;
    proto.renderAndStep = function () {
      var hasil = asli.apply(this, arguments);
      try {
        if (this === sceneAktif()) bingkai();
      } catch (e) {}
      return hasil;
    };
    proto.__nqKait = true;
    return true;
  }

  function mulaiFrame() {
    if (pasangKait()) return;
    // Cadangan kalau prototipe scene belum ada saat modul dimuat: coba pasang
    // kait lagi tiap frame, dan berhenti begitu berhasil supaya posisi tidak
    // diperbarui dua kali.
    (function daur() {
      if (pasangKait()) { bingkai(); return; }
      window.requestAnimationFrame(daur);
      bingkai();
    })();
  }

  /* ------------------------------------------------------------------- mulai */

  muat();
  window.addEventListener('keydown', tekanTombol, true);
  window.addEventListener('keyup', lepasTombolAksen);
  window.setInterval(periksa, 120);
  mulaiFrame();

  window.__galagakQuest = {
    diterima: function () { return data.diterima; },
    selesai: selesai,
    teks: teksQuest,
    objektif: teksObjektif,
    hitung: function () {
      if (!data.diterima || selesai()) return '';
      if (tahapSekarang().akhir) return '';
      return jumlahBicara() + '/' + totalWarga();
    },
    progres: progres,
    detail: detail,
    siapLapor: siapLapor,
    tahap: function () { return data.tahap; },
    // Jumlah tahap seluruh cerita (3), sama dengan detail().totalTahap.
    totalTahap: function () { return TAHAP.length; },
    // Jumlah warga yang harus diajak bicara pada tahap berjalan (0 di tahap
    // penutup).
    totalWarga: totalWarga,
    akhir: function () { return !!tahapSekarang().akhir; },
    // Untuk pengujian: baca ulang keadaan quest dari localStorage tanpa memuat
    // ulang halaman. Dipakai uji hari 3 yang menanam keadaan lebih dulu.
    muatUlang: function () { muat(); return data.tahap; },
    // Riwayat debat semua warga, dipakai menu/ending.js untuk nilai debat.
    riwayatDebat: function () {
      var hasil = [];
      for (var i = 0; i < TOKOH.length; i++) {
        var catatan = data.riwayat[TOKOH[i].id];
        if (!catatan) continue;
        hasil.push({
          id: TOKOH[i].id,
          nama: TOKOH[i].nama,
          benar: catatan.benar,
          jawab: catatan.jawab,
          ronde: catatan.ronde
        });
      }
      return hasil;
    },
    bukaEnding: bukaEnding,
    gagal: function () { return Object.keys(data.gagal); },
    judul: function () {
      return selesai() ? TAHAP[TAHAP.length - 1].judul : tahapSekarang().judul;
    },
    reset: reset,
    dialog: function () { return dialogTerbuka; },
    baris: function () { return baris.length; },
    indeks: function () { return indeks; },
    siapa: function () { return bicaraDengan ? bicaraDengan.nama : null; },
    // Pembicara baris yang sedang tampil: 'warga', 'gala', atau 'narasi'.
    pembicara: function () {
      var d = dialogBawaan();
      if (!d || !d.pembicara) return null;
      try {
        return d.pembicara();
      } catch (e) {
        return null;
      }
    },
    dekat: dekatNpc,
    buka: function () { return bukaDialog(true); },
    maju: maju,
    tutup: function () { tutupDialog(); },
    // Keadaan dialog bawaan (letterbox, gelembung, papan nama, potret) untuk
    // uji otomatis.
    layar: function () {
      var d = dialogBawaan();
      if (!d) return null;
      try {
        return d.layar();
      } catch (e) {
        return null;
      }
    },
    teksDialog: function () {
      var d = dialogBawaan();
      if (!d) return '';
      try {
        return d.teks();
      } catch (e) {
        return '';
      }
    },
    potret: function () {
      var d = dialogBawaan();
      if (!d) return null;
      try {
        return d.potret();
      } catch (e) {
        return null;
      }
    },
    penuh: function () {
      var d = dialogBawaan();
      if (!d) return true;
      try {
        return d.penuh();
      } catch (e) {
        return true;
      }
    },
    debat: debatAktif,
    // Untuk pengujian: bicara langsung dengan warga tertentu.
    bicara: function (id) {
      var n = cariTokoh(id);
      if (!n) return false;
      if (dialogTerbuka) tutupDialog();
      return bukaDengan(n);
    },
    posisiNpc: function () {
      // Warga pemberi quest (Pak Rusdi) — id internalnya 'rusdi'.
      var n = cariTokoh('rusdi');
      if (!n || !n.obj) return null;
      try {
        return { x: Math.round(n.obj.getX()), y: Math.round(n.obj.getY()), tampak: n.obj.isVisible() };
      } catch (e) {
        return null;
      }
    },
    posisiTokoh: function (id) {
      var n = cariTokoh(id);
      if (!n || !n.obj) return null;
      try {
        var gala = satu('Kevin');
        return {
          id: id,
          nama: n.t.nama,
          x: Math.round(n.obj.getX()),
          y: Math.round(n.obj.getY()),
          tinggi: Math.round(n.obj.getHeight()),
          tampak: n.obj.isVisible(),
          lapisan: n.obj.getLayer(),
          z: n.obj.getZOrder(),
          lapisanGala: gala ? gala.getLayer() : null,
          zGala: gala ? gala.getZOrder() : null
        };
      } catch (e) {
        return null;
      }
    },
    jumlahTokoh: function () { return daftarNpc.length; },
    petunjuk: function () {
      return !!(petunjukEl && petunjukEl.classList.contains('nq-dekat'));
    },
    petunjukSiapa: function () {
      var n = npcTerdekat();
      return n ? n.t.nama : null;
    },
    gantiHari: function () { return sedangGantiHari; },
    tirai: function () {
      return !!(tiraiEl && tiraiEl.classList.contains('nq-tirai-tutup'));
    },
    kursorGame: function () {
      var tampak = false;
      for (var i = 0; i < OBJEK_KURSOR.length; i++) {
        var daftar = ambil(OBJEK_KURSOR[i]);
        for (var j = 0; j < daftar.length; j++) {
          try {
            if (daftar[j].isVisible()) tampak = true;
          } catch (e) {}
        }
      }
      return tampak;
    },
    debug: function () {
      return {
        dekat: dekatNpc(),
        sibuk: sibuk(),
        dialogModul: dialogTerbuka,
        dialogBawaan: dialogBawaanAktif(),
        menu: menuTerbuka(),
        papan: papanTerbuka(),
        debat: debatAktif(),
        dialogGame: dialogGame(),
        dipause: gameDipause(),
        npc: daftarNpc.length,
        gantiHari: sedangGantiHari,
        kursorAktif: kursorAktif
      };
    },
    toast: function () { return !!(toastEl && toastEl.classList.contains('nq-tampil')); },
    promptBawaan: function () {
      // Prompt F lama (Prezz_F) sudah dihapus dari proyek. Fungsi ini tetap ada
      // supaya uji bisa memastikan objeknya tidak pernah tampil lagi.
      var daftar = ambil(PROMPT_BAWAAN);
      for (var i = 0; i < daftar.length; i++) {
        try {
          if (daftar[i].isVisible()) return true;
        } catch (e) {}
      }
      return false;
    },
    promptTerkunci: function () { return 0; },
    // Dulu melepas kunci prompt bawaan untuk uji. Sekarang tidak ada yang
    // dikunci; fungsi dipertahankan supaya uji lama tidak error.
    lepasPromptUji: function () { return 0; }
  };

  function cariTokoh(id) {
    for (var i = 0; i < daftarNpc.length; i++) {
      if (daftarNpc[i].t.id === id) return daftarNpc[i];
    }
    return null;
  }

  function bukaDengan(n) {
    if (!n || !n.obj) return false;
    if (dialogTerbuka || sedangGantiHari) return false;
    if (namaScene() !== SCENE_KOTA) return false;
    return bukaDialogTokoh(n.t);
  }
})();
