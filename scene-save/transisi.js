/* ============================================================================
   transisi.js — KERANGKA KOSONG: pindah antar scene
   ----------------------------------------------------------------------------
   File ini TIDAK berisi kode. Isinya petunjuk, urut dari 1 sampai 4.

   Tugas modul ini sempit dan itu disengaja:

     dia TIDAK tahu isi game, tidak tahu ada debat, tidak tahu ada bukti.
     Dia hanya tahu: ada sekumpulan elemen .scene, satu elemen #tirai, dan
     satu nama scene yang sedang aktif.

   Karena itu modul ini bisa selesai dan diuji tanpa game-nya ada.

   ----------------------------------------------------------------------------
   BENTUK YANG DITULIS
   ----------------------------------------------------------------------------
   Bungkus semuanya dalam satu IIFE yang mengembalikan objek, lalu simpan ke
   variabel `Scene`:

       const Scene = (() => {
         ...
         return { pindah, mulai, siapkan, ... };
       })();

   KENAPA IIFE, bukan fungsi global lepas: variabel seperti `terkunci` dan
   `aktif` harus tersimpan di antara pemanggilan, tapi tidak boleh bisa diubah
   dari luar. IIFE memberi keduanya sekaligus: state yang hidup, dan
   antarmuka yang sempit.

   Satu-satunya baris kode di file ini adalah 'use strict' di bawah. Itu
   disengaja: dengan mode ketat, menulis `aktif = null` tanpa `let` langsung
   error di tempat, bukan diam-diam membuat variabel global.
   ========================================================================== */
'use strict';



/* ============================================================================
   1. AMBIL ELEMEN DAN SIMPAN STATE
   ----------------------------------------------------------------------------
   Di dalam IIFE, ambil:

     DURASI    260          konstanta, milidetik
     panggung  elemen #panggung
     tirai     elemen #tirai
     daftar    SEMUA elemen .scene, dijadikan array
               (pakai [...panggung.querySelectorAll('.scene')])
     tombolNav SEMUA elemen [data-pergi], juga array

   Lalu tiga variabel yang berubah:

     aktif     null          nama scene yang sedang tampil
     terkunci  false         true selama tirai masih bergerak
     onMasuk   null          fungsi yang dipanggil setiap scene selesai dibuka

   KENAPA DURASI ditaruh di JS padahal transisinya diatur CSS: dua tempat
   harus memakai angka yang sama. Kalau CSS 260ms tapi JS menunggu 100ms,
   scene berganti saat tirai baru setengah gelap, dan pemain melihat isi baru
   muncul mendadak. Tulis komentar di kedua file yang menyebut angka ini.

   CARA CEK: belum bisa. Lanjut ke bagian 2.
   ========================================================================== */



/* ============================================================================
   2. tampilkan(nama) DAN ada(nama)
   ----------------------------------------------------------------------------
   TULIS SENDIRI:

   tampilkan(nama)
     - untuk SETIAP elemen di `daftar`:
         el.hidden = el.dataset.scene !== nama
     - untuk SETIAP tombol di `tombolNav`:
         b.classList.toggle('aktif', b.dataset.pergi === nama)
     - aktif = nama

   ada(nama)
     - kembalikan true kalau ada elemen di `daftar` dengan
       dataset.scene === nama

   KENAPA memakai satu perulangan, bukan mencari satu elemen lalu
   menyembunyikan yang lain: dengan perulangan, aturannya cuma satu kalimat
   ("hanya yang namanya cocok yang terlihat"). Tidak ada keadaan setengah
   jadi di mana dua scene sama-sama tampil.

   KENAPA `!==` pada hidden, bukan `===` untuk yang aktif: atribut hidden
   berarti "sembunyikan", jadi nilainya harus terbalik dari "ini yang aktif".

   CARA CEK: panggil dari console setelah file ini termuat —
     Scene.tampilkan('sungai')
   hanya section Sungai yang terlihat, dan tombol Sungai menyala. (Untuk ini
   `tampilkan` harus ikut dikembalikan di objek hasil; boleh juga kamu uji
   sementara dengan menambahkannya.)
   ========================================================================== */



/* ============================================================================
   3. pindah(nama) DAN mulai(nama)
   ----------------------------------------------------------------------------
   URUTAN YANG BENAR — jangan diacak:

     pindah(nama)
       a. kalau `terkunci`          -> return false
       b. kalau nama === aktif      -> return false
       c. kalau !ada(nama)          -> return false
       d. terkunci = true
       e. tirai.classList.add('aktif')          // opacity 0 -> 1
       f. setTimeout(DURASI):
            tampilkan(nama)
            panggil onMasuk(nama) kalau ada
            tirai.classList.remove('aktif')     // opacity 1 -> 0
            setTimeout(DURASI): terkunci = false
       g. return true

     mulai(nama)
       - tampilkan(nama)
       - panggil onMasuk(nama) kalau ada
       - TANPA tirai

   KENAPA tirai menutup DULU, baru scene diganti: kalau scene diganti saat
   tirai masih transparan, pemain melihat isi lama berubah jadi isi baru
   secara mendadak — persis yang ingin dihindari.

   KENAPA ada penjaga `terkunci`: satu klik ganda menghasilkan dua
   setTimeout yang berjalan bersamaan. Tanpa penjaga, scene berganti dua kali
   dan pemain mendarat di tempat yang tidak dia pilih.

   KENAPA `nama === aktif` juga ditolak: menutup tirai untuk scene yang sudah
   terbuka hanya membuat layar berkedip tanpa alasan.

   KENAPA `mulai` dipisah dari `pindah`: saat memuat save atau saat boot,
   pemain tidak perlu melihat tirai. Dia baru saja menekan tombol Muat;
   animasi tambahan hanya menunda.

   CARA CEK:
     - Klik tombol nav: layar menggelap, scene berganti, layar terang lagi.
     - Klik dua tombol berbeda dengan cepat: hanya yang pertama berlaku.
   ========================================================================== */



/* ============================================================================
   4. SIAPKAN, EVENT, DAN NILAI YANG DIKEMBALIKAN
   ----------------------------------------------------------------------------
   TULIS SENDIRI:

   siapkan(fn)
     - onMasuk = fn

   Event
     - untuk SETIAP tombol di tombolNav:
         addEventListener('click', () => pindah(b.dataset.pergi))

   Objek yang dikembalikan
     - pindah, mulai, siapkan
     - getter `aktif`  -> aktif
     - getter `terkunci` -> terkunci
     - getter `daftar` -> array nama semua scene
       (daftar.map(el => el.dataset.scene))

   KENAPA memakai getter, bukan mengekspos variabelnya: dari luar, `aktif`
   hanya boleh DIBACA. Kalau objeknya mengembalikan variabel biasa, siapa pun
   bisa menulis `Scene.aktif = 'entah'` dan seluruh modul jadi tidak konsisten.

   KENAPA `siapkan` perlu ada: transisi.js tidak boleh tahu bahwa setiap
   pindah scene harus menyimpan otomatis. Itu urusan app.js. Dengan callback,
   save.js tetap tidak dikenal oleh transisi.js.

   KENAPA event dipasang di sini, bukan di app.js: tombol nav adalah milik
   modul ini. Kalau app.js yang memasangnya, app.js harus tahu cara memanggil
   pindah() untuk setiap tombol — dan itu pengetahuan yang tidak perlu
   diduplikasi.

   CARA CEK:
     - Klik tiap tombol nav, semua berpindah dengan benar.
     - Di console: `Scene.daftar` -> ['pasar','sungai','balai'].
     - Di console: `Scene.pindah('tidak-ada')` -> false, layar tidak berubah.
   ========================================================================== */
