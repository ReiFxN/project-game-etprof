/* ============================================================================
   ending.js — akhir cerita JEJAK di hari 3.

   Hari 3 adalah tahap terakhir. Di sana Pak Rusdi hanya muncul di kota kedua
   (Bazar), bukan di Siteba. Saat pemain menemui dan mengobrol dengannya, dialog
   terima kasihnya dibaca, lalu layar ini tampil.

   Nilai akhir dihitung dari dua hal yang dikerjakan pemain sepanjang cerita:

     nilai debat  = jawaban tepat / seluruh jawaban   (enam debat warga)
     nilai papan  = fasilitas dibangun / seluruh fasilitas (Papan Kota)

   Nilai akhir = 60 % debat + 40 % papan. Di atas ambang 60 = ENDING BAIK,
   di bawahnya = ENDING BURUK. Dua-duanya menutup cerita; yang membedakan isi
   dan nada teksnya.

   Modul ini hanya menggambar; angka debat dicatat menu/npc-quest.js, angka
   papan dibaca dari menu/kota-papan.js.
   ========================================================================== */

(function () {
  'use strict';

  var ID_ROOT = 'jejak-ending';

  // Ambang dan bobot penilaian. Diubah di sini kalau cerita perlu lebih longgar
  // atau lebih ketat; teks catatan di bawah ikut menyesuaikan sendiri.
  var AMBANG_BAIK = 60;
  var BOBOT_DEBAT = 0.6;
  var BOBOT_PAPAN = 0.4;

  var root = null;
  var panggung = null;
  var kartuEl = null;
  var kepalaEl = null;
  var isiEl = null;
  var sampingEl = null;
  var capEl = null;
  var labelEl = null;
  var judulEl = null;
  var subEl = null;
  var ceritaEl = null;
  var nilaiEl = null;
  var catatanEl = null;
  var tombolEl = null;

  var terbuka = false;
  var jenisSekarang = null;
  var nilaiSekarang = null;
  var sedangTutup = false;

  /* ---------------------------------------------------------------- utilitas */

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

  function el(tag, kelas) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    return node;
  }

  function angka(n, batas) {
    var v = Math.round(Number(n) || 0);
    if (!isFinite(v)) v = 0;
    if (v < 0) v = 0;
    if (typeof batas === 'number' && v > batas) v = batas;
    return v;
  }

  /* ------------------------------------------------------------------ nilai */

  // `pilihan` = { debat: [{benar, jawab, ronde}], papan: { dibangun: [kunci],
  // total: n } }. Semua opsional: kalau kosong, nilainya 0.
  function hitung(pilihan) {
    var o = pilihan || {};
    var daftarDebat = Array.isArray(o.debat) ? o.debat : [];
    var benar = 0;
    var jawab = 0;
    for (var i = 0; i < daftarDebat.length; i++) {
      var d = daftarDebat[i] || {};
      benar += angka(d.benar);
      jawab += angka(d.jawab);
    }

    var papan = o.papan || {};
    var dibangun = Array.isArray(papan.dibangun) ? papan.dibangun.length : angka(papan.dibangun);
    var totalFasilitas = angka(papan.total);
    if (totalFasilitas <= 0) totalFasilitas = Math.max(1, dibangun);

    var nilaiDebat = jawab > 0 ? angka(100 * benar / jawab, 100) : 0;
    var nilaiPapan = angka(100 * dibangun / totalFasilitas, 100);
    var nilaiAkhir = angka(BOBOT_DEBAT * nilaiDebat + BOBOT_PAPAN * nilaiPapan, 100);

    return {
      jenis: nilaiAkhir >= AMBANG_BAIK ? 'baik' : 'buruk',
      nilai: nilaiAkhir,
      ambang: AMBANG_BAIK,
      debat: {
        nilai: nilaiDebat,
        benar: benar,
        jawab: jawab,
        jumlah: daftarDebat.length
      },
      papan: {
        nilai: nilaiPapan,
        dibangun: dibangun,
        total: totalFasilitas
      }
    };
  }

  // Angka yang dipakai layar ini, dibaca langsung dari modul lain.
  function nilaiSekarangDariGame() {
    var debat = [];
    try {
      if (window.__galagakQuest && window.__galagakQuest.riwayatDebat) {
        debat = window.__galagakQuest.riwayatDebat() || [];
      }
    } catch (e) {
      debat = [];
    }

    var papan = { dibangun: [], total: 0 };
    try {
      var p = window.__galagakPapan;
      if (p && p.dibangun && p.daftar) {
        papan.dibangun = p.dibangun() || [];
        papan.total = (p.daftar() || []).length;
      }
    } catch (e) {
      papan = { dibangun: [], total: 0 };
    }

    return hitung({ debat: debat, papan: papan });
  }

  /* -------------------------------------------------------------------- teks */

  function isiBaik() {
    return {
      cap: 'JEJAK · AKHIR CERITA',
      label: 'ENDING BAIK',
      judul: 'Festival yang bernapas',
      sub: 'Bazar Siteba menutup festivalnya tanpa bau, tanpa genangan.',
      cerita: [
        'Pagi terakhir festival, sungai di tepi bazar masih keruh. Tapi selokan yang dulu meluapkan plastik ke air sekarang dijaga bergiliran, dan drum sampah di belakang lapak sudah dipisah sejak dari sumbernya.',
        'Warga yang kamu ajak bicara mengingat percakapan itu, bukan ceramahmu. Pak Agus menghitung karung sampah di jembatan setiap Sabtu. Bang Remi menyapu tepi sungai tiap pagi dan mencatat berapa karung yang ia angkat. Tatang dan pemuda karang taruna menjaga drum pemisah tetap terisi benar, Mamak Mamak membungkus kue dengan daun, dan Ilham mengembalikan gelas festival untuk dicuci.',
        'Pak Rusdi berdiri di depan panggung kecil festival, menghitung pengunjung yang datang bukan cuma untuk membeli, tapi untuk melihat bagaimana bazar ini menjaga airnya. Katanya, tahun depan ia ingin panggung itu dipakai bercerita tentang cara-cara sederhana yang membuat sungai bertahan.',
        'Perubahan sebesar ini tidak selesai dalam tiga hari. Tapi hari ini, ada cukup orang yang peduli untuk membuatnya bertahan.'
      ]
    };
  }

  function isiBuruk() {
    return {
      cap: 'JEJAK · AKHIR CERITA',
      label: 'ENDING BURUK',
      judul: 'Festival yang terburu-buru',
      sub: 'Festival tetap berjalan. Sampahnya juga.',
      cerita: [
        'Panggung festival berdiri, lampu menyala, pengunjung datang. Tapi selokan di belakang bazar masih penuh bungkus plastik dari sore sebelumnya, dan tidak ada yang sempat mengangkatnya.',
        'Beberapa warga mengangguk saat kamu bicara, lalu kembali membuang sampahnya ke tempat yang sama. Janji tanpa kebiasaan baru tidak bertahan sampai hujan berikutnya.',
        'Pak Rusdi tersenyum saat menutup panggung festival. Ia tidak menyalahkanmu. Ia hanya bilang, "Mungkin lain kali kita mulai lebih awal, dan lebih banyak orang ikut dari awal."',
        'Sungai tetap mengalir seperti kemarin. Tidak ada yang berubah, kecuali satu hal: sekarang kamu tahu bahwa kesadaran tidak tumbuh dari satu percakapan saja.'
      ]
    };
  }

  // Catatan kecil di bawah nilai: menjelaskan bagian mana yang masih kurang,
  // supaya pemain tahu apa yang menentukan ending-nya.
  function catatanUntuk(n) {
    var baris = [];
    if (n.debat.nilai < AMBANG_BAIK) {
      baris.push('Debatmu belum cukup meyakinkan: ' + n.debat.benar + ' dari ' +
        Math.max(1, n.debat.jawab) + ' jawaban tepat. Dengar dulu keberatan warga, ' +
        'baru tawarkan langkah yang bisa mereka lakukan sendiri.');
    }
    if (n.papan.nilai < AMBANG_BAIK) {
      baris.push('Pembangunan kota baru ' + n.papan.dibangun + ' dari ' + n.papan.total +
        ' fasilitas. Tanpa tempat sampah dan pemisahan, kesadaran warga tidak punya ' +
        'tempat berlabuh.');
    }
    return baris;
  }

  /* -------------------------------------------------------------------- DOM */

  function bangun() {
    if (root) return;

    root = el('div');
    root.id = ID_ROOT;
    root.setAttribute('aria-hidden', 'true');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');

    panggung = el('div', 'je-panggung');

    kartuEl = el('div', 'je-kartu');

    // Kartu dua kolom: judul + cerita di kiri, nilai + catatan + tombol di
    // kanan. Dengan begitu tombol Kembali selalu muat di panggung 1920x1080
    // dan tidak pernah terpotong di bawah layar.
    kepalaEl = el('div', 'je-kepala');
    kartuEl.appendChild(kepalaEl);

    capEl = el('div', 'je-cap');
    kepalaEl.appendChild(capEl);

    labelEl = el('div', 'je-label');
    kepalaEl.appendChild(labelEl);

    judulEl = el('div', 'je-judul');
    kepalaEl.appendChild(judulEl);

    subEl = el('div', 'je-sub');
    kepalaEl.appendChild(subEl);

    isiEl = el('div', 'je-isi');
    kartuEl.appendChild(isiEl);

    ceritaEl = el('div', 'je-cerita');
    isiEl.appendChild(ceritaEl);

    sampingEl = el('aside', 'je-samping');
    isiEl.appendChild(sampingEl);

    nilaiEl = el('div', 'je-nilai');
    sampingEl.appendChild(nilaiEl);

    catatanEl = el('div', 'je-catatan');
    sampingEl.appendChild(catatanEl);

    var aksi = el('div', 'je-aksi');
    tombolEl = el('button', 'je-tombol');
    tombolEl.type = 'button';
    tombolEl.textContent = 'Kembali';
    tombolEl.setAttribute('aria-label', 'Kembali ke menu utama');
    tombolEl.addEventListener('click', function (e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      try { tombolEl.blur(); } catch (err) {}
      bukaLaporanSetelahMenu();
    });
    aksi.appendChild(tombolEl);
    sampingEl.appendChild(aksi);

    panggung.appendChild(kartuEl);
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
    root.style.left = kotak.left + 'px';
    root.style.top = kotak.top + 'px';
    root.style.transform = 'scale(' + skala + ')';
  }

  // Jaga kartu selalu muat di panggung 1080 px: kalau karena pemuatan font atau
  // panjang teks kartu melewati batas, aktifkan tata letak rapat lalu kecilkan
  // kartu seperlunya sebagai cadangan terakhir.
  function sesuaikanTinggi() {
    if (!root || !kartuEl || !terbuka) return;
    root.classList.remove('je-rapat');
    kartuEl.style.zoom = '';
    var tinggi = kartuEl.offsetHeight;
    if (tinggi > 1012) {
      root.classList.add('je-rapat');
      tinggi = kartuEl.offsetHeight;
    }
    if (tinggi > 1012) {
      kartuEl.style.zoom = String(Math.max(0.7, Math.floor((1000 / tinggi) * 1000) / 1000));
    }
  }

  function barisNilai(nama, nilai, ket, utama) {
    var item = el('div', 'je-nilai-item' + (utama ? ' je-utama' : ''));
    var a = el('div', 'je-nilai-nama');
    a.textContent = nama;
    item.appendChild(a);
    var b = el('div', 'je-nilai-angka');
    b.textContent = String(nilai);
    var kecil = document.createElement('small');
    kecil.textContent = ' /100';
    b.appendChild(kecil);
    item.appendChild(b);
    if (ket) {
      var c = el('div', 'je-nilai-ket');
      c.textContent = ket;
      item.appendChild(c);
    }
    return item;
  }

  function isiKartu(n) {
    var isi = n.jenis === 'baik' ? isiBaik() : isiBuruk();

    root.classList.toggle('je-baik', n.jenis === 'baik');
    root.classList.toggle('je-buruk', n.jenis === 'buruk');

    capEl.textContent = isi.cap;
    labelEl.textContent = isi.label;
    judulEl.textContent = isi.judul;
    subEl.textContent = isi.sub;

    ceritaEl.textContent = '';
    for (var i = 0; i < isi.cerita.length; i++) {
      var p = document.createElement('p');
      p.textContent = isi.cerita[i];
      ceritaEl.appendChild(p);
    }

    nilaiEl.textContent = '';
    nilaiEl.appendChild(barisNilai(
      'NILAI DEBAT', n.debat.nilai,
      n.debat.benar + ' dari ' + Math.max(1, n.debat.jawab) + ' jawaban tepat', false));
    nilaiEl.appendChild(barisNilai(
      'NILAI PAPAN', n.papan.nilai,
      n.papan.dibangun + ' dari ' + n.papan.total + ' fasilitas dibangun', false));
    nilaiEl.appendChild(barisNilai(
      'NILAI AKHIR', n.nilai,
      'Ambang ending baik ' + AMBANG_BAIK, true));

    catatanEl.textContent = '';
    var catatan = catatanUntuk(n);
    if (catatan.length) {
      catatanEl.classList.remove('je-kosong');
      for (var k = 0; k < catatan.length; k++) {
        var cp = document.createElement('p');
        cp.textContent = catatan[k];
        catatanEl.appendChild(cp);
      }
    } else {
      catatanEl.classList.add('je-kosong');
    }
  }

  // Kirim hasil akhir ke backend laporan dampak (idempoten per sesi). Hanya
  // dipanggil dari alur permainan nyata (bukan pratinjau/uji tampil()).
  function kirimHasilAkhir(n) {
    try {
      var api = window.__jejakApi;
      if (!api || typeof api.simpanHasilAkhir !== 'function') return;
      var isi = n.jenis === 'baik' ? isiBaik() : isiBuruk();
      api.simpanHasilAkhir({
        endingCode: n.jenis,
        endingName: isi.judul,
        endingDescription: isi.sub,
        finalScore: Math.round(Number(n.nilai) * 100) / 100,
        completedDays: 3
      });
    } catch (e) {
      console.warn('[GalagakEnding] Gagal mengirim hasil akhir ke server:', e);
    }
  }

  /* --------------------------------------------------------------- tampil */

  // Menampilkan layar akhir. `pilihan` boleh kosong: kalau begitu angkanya
  // dibaca dari modul quest dan papan.
  function tampil(pilihan) {
    if (terbuka) return false;
    bangun();
    ukur();

    var n = pilihan ? hitung(pilihan) : nilaiSekarangDariGame();
    jenisSekarang = n.jenis;
    nilaiSekarang = n;
    isiKartu(n);
    if (!pilihan) kirimHasilAkhir(n);

    terbuka = true;
    sedangTutup = false;

    // Game dihentikan sebentar supaya Kevin tidak jalan sendiri di belakang
    // layar. Kembali ke menu memakai scene replace, jadi pause ini tidak
    // menggantung.
    try {
      var g = game();
      if (g && g.pause) g.pause(true);
    } catch (e) {}

    // Tandai variabel cerita bawaan, sama seperti tombol Newgame.
    try {
      var gv = game() && game().getVariables && game().getVariables();
      if (gv && gv.get) gv.get('Ending').setBoolean(true);
    } catch (e) {}

    root.setAttribute('aria-hidden', 'false');
    root.classList.add('je-tampil');
    sesuaikanTinggi();
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { sesuaikanTinggi(); });
    }
    // Paksa reflow supaya transisi kartu benar-benar berjalan dari keadaan awal.
    void kartuEl.offsetHeight;
    root.classList.add('je-kartu-tampil');

    window.setTimeout(function () {
      try { tombolEl.focus({ preventScroll: true }); } catch (e) {}
    }, 420);

    return true;
  }

  function tutup() {
    if (!root || !terbuka) return false;
    terbuka = false;
    sedangTutup = false;
    root.classList.remove('je-kartu-tampil');
    root.classList.remove('je-tampil');
    root.setAttribute('aria-hidden', 'true');
    return true;
  }

  // Tombol Kembali: pindah ke menu utama seperti sebelumnya, lalu buka
  // Laporan Dampak Lingkungan di atas menu. Tombol di laporan yang menutupnya
  // (dan memastikan menu utama tetap aktif).
  function bukaLaporanSetelahMenu() {
    var pindah = keMenu();
    if (!pindah) return false;
    var laporan = window.__jejakLaporan;
    if (!laporan || typeof laporan.buka !== 'function') return true;
    window.setTimeout(function () {
      try {
        laporan.buka({
          onKembali: function () {
            try {
              if (window.__galagakMenu && window.__galagakMenu.keMenu) {
                window.__galagakMenu.keMenu();
              }
            } catch (e) { /* noop */ }
          }
        });
      } catch (e) {
        console.warn('[GalagakEnding] Gagal membuka laporan dampak:', e);
      }
    }, 340);
    return true;
  }

  // Kembali ke menu utama. main-menu.js yang mengurus penggantian scene
  // (fungsi pindahScene-nya tidak diekspor ke mana-mana); menu itu juga yang
  // mencabut pause yang dipasang tampil().
  function keMenu() {
    if (sedangTutup) return false;
    sedangTutup = true;
    root.classList.remove('je-kartu-tampil');
    window.setTimeout(function () {
      var g = game();
      // Game dipause oleh tampil(); scene berikutnya harus jalan lagi.
      try {
        if (g && g.pause) g.pause(false);
      } catch (e) {}
      var menu = window.__galagakMenu;
      var pindah = menu && menu.keMenu;
      if (typeof pindah === 'function') {
        try {
          pindah();
        } catch (e) {
          console.warn('[GalagakEnding] Gagal kembali ke menu:', e);
        }
      } else {
        // Cadangan kalau menu belum siap: ganti scene langsung.
        try {
          g.getSceneStack().replace('Main_Menu', false);
        } catch (e) {
          console.warn('[GalagakEnding] Gagal pindah scene:', e);
        }
      }
      window.setTimeout(function () {
        tutup();
      }, 420);
    }, 260);
    return true;
  }

  /* ---------------------------------------------------------------- ekspor */

  window.__galagakEnding = {
    hitung: hitung,
    nilai: function () { return nilaiSekarang; },
    jenis: function () { return jenisSekarang; },
    terbuka: function () { return terbuka; },
    tampil: tampil,
    tutup: tutup,
    keMenu: keMenu,
    bukaLaporan: bukaLaporanSetelahMenu,
    // Untuk pengujian: hitung tanpa menyentuh layar.
    pratinjau: function (pilihan) { return hitung(pilihan); }
  };
})();
