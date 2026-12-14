/* ============================================================================
   transisi.js — tirai pindah layar dengan penjaga klik ganda.

   Hasil penggabungan modul "scene-save" milik teman-teman (transisi.js).
   Yang diambil adalah logikanya, bukan tampilannya:

   - Satu tirai, satu durasi. Durasi tutup dan durasi buka memakai angka yang
     sama, dan angka itu harus sama dengan `transition` di CSS tirai pemakainya.
     Kalau CSS lebih lambat, layar berganti sebelum benar-benar gelap dan
     tirai terlihat patah.
   - Selama perpindahan berjalan, permintaan kedua diabaikan (`terkunci`).
     Tanpa ini, satu klik ganda memindahkan dua kali dan dua rantai setTimeout
     berjalan bersamaan.
   - Tirai ditutup lebih dulu, pekerjaan berat dikerjakan saat layar sudah
     gelap, baru tirai dibuka.

   Pemakainya menyediakan elemen tirai sendiri (lewat `opsi.tirai`) karena tiap
   bagian game punya tirai dengan warna dan z-index berbeda:
   `#jejak-peta-tirai` untuk pindah peta, `#jejak-menu` untuk pindah scene.

   Contoh:
     Transisi.jalankan({
       tirai: document.querySelector('#jejak-peta-tirai'),
       durasi: 200,
       jeda: 120,
       tengah: function () { pasangTujuan(); },
       selesai: function () { sibuk = false; }
     });
   ========================================================================== */

(function () {
  'use strict';

  // Durasi bawaan, sama dengan modul aslinya (260 ms).
  var DURASI = 260;

  var terkunci = false;

  function angka(nilai, cadangan) {
    return typeof nilai === 'number' && isFinite(nilai) && nilai >= 0 ? nilai : cadangan;
  }

  // Menjalankan satu perpindahan. Mengembalikan false kalau ditolak (masih
  // terkunci, atau elemen tirai tidak diberikan), true kalau diterima.
  function jalankan(opsi) {
    if (terkunci) return false;

    var tirai = opsi && opsi.tirai;
    if (!tirai || !tirai.classList) return false;

    var durasi = angka(opsi.durasi, DURASI);
    var jeda = angka(opsi.jeda, 0);
    var kelas = opsi.kelas || 'aktif';

    terkunci = true;
    tirai.classList.add(kelas);

    window.setTimeout(function () {
      if (typeof opsi.tengah === 'function') opsi.tengah();

      window.setTimeout(function () {
        tirai.classList.remove(kelas);

        window.setTimeout(function () {
          terkunci = false;
          if (typeof opsi.selesai === 'function') opsi.selesai();
        }, durasi);
      }, jeda);
    }, durasi);

    return true;
  }

  window.Transisi = {
    DURASI: DURASI,
    jalankan: jalankan,
    terkunci: function () { return terkunci; },
    // Untuk pengujian: membuka paksa kalau ada rantai yang terputus.
    lepas: function () { terkunci = false; }
  };
})();
