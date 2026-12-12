/* ============================================================================
   make-sprites.js — KERANGKA KOSONG
   ----------------------------------------------------------------------------
   Generator spritesheet. File ini dulu menghasilkan assets/gala-sheet.png
   (8 frame, 512x96 piksel) murni dari kode, tanpa file gambar dari luar.

   Kamu tidak perlu menulis ulang generator ini untuk belajar gerak. Gambar
   hasilnya SUDAH ADA di assets/. Generator ini hanya perlu ditulis kalau:
     - kamu ingin mengganti warna atau bentuk karakter,
     - kamu ingin mengubah jumlah frame,
     - kamu penasaran bagaimana sebuah PNG bisa dibuat dari nol.

   Jalankan dengan: node tools/make-sprites.js

   ----------------------------------------------------------------------------
   YANG DIPELAJARI DI FILE INI (bukan soal game, tapi berguna)
   ----------------------------------------------------------------------------
   1. Format PNG itu sebenarnya sederhana: tanda tangan 8 byte, lalu beberapa
      chunk. Setiap chunk = panjang (4 byte) + tipe (4 byte) + data + CRC32.
      Chunk yang wajib: IHDR (ukuran & format warna), IDAT (isi piksel,
      dikompres zlib), IEND (penutup).

   2. Pikselnya array RGBA mentah, satu byte per kanal. Untuk gambar 512x96,
      berarti 512 x 96 x 4 = 196.608 byte. Sebelum dimasukkan ke IDAT, tiap
      baris diberi satu byte filter di depannya (pakai 0 = tanpa filter, paling
      mudah).

   3. zlib tersedia di Node sebagai `require('zlib')`, jadi tidak perlu
      library pihak ketiga. Hanya perlu `deflateSync`.

   4. CRC32 harus dihitung sendiri (tabel 256 entri). Kalau salah, file PNG
      tidak bisa dibuka — tapi tanpa pesan yang jelas selain "rusak".

   ----------------------------------------------------------------------------
   BAGIAN YANG PERLU DITULIS, BERURUTAN
   ----------------------------------------------------------------------------
   A. Muat `zlib` dan `fs`. Siapkan jalur keluaran ke ../assets/gala-sheet.png
      relatif terhadap folder tools/.

   B. Tabel CRC32. Buat array 256 angka, tiap entri dihitung dari 8 kali
      geser bit dengan polinom 0xEDB88320. Lalu fungsi crc32(buffer).

   C. Fungsi chunk(type, data): kembalikan buffer berisi panjang, tipe, data,
      dan CRC32 dari (tipe + data). Ingat: CRC dihitung dari tipe DAN data,
      bukan data saja.

   D. Buffer piksel. Ukuran FRAME_W x FRAME_H x JUMLAH_FRAME, diisi 0
      (transparan). Simpan sebagai array biasa dulu supaya mudah ditulis,
      baru diubah ke Buffer di akhir.

   E. Fungsi menggambar bentuk ke buffer: isi persegi, elips, dan garis.
      Semua dengan koordinat piksel dan pengecekan batas, karena menulis
      di luar array akan merusak baris lain tanpa error.

   F. Fungsi menggambar satu karakter pada posisi frame tertentu, dengan
      parameter seperti: posisi kaki, sudut ayun lengan, tinggi angkat kaki.
      Ini yang membuat frame jalan berbeda satu sama lain.

   G. Loop frame:
        frame 0 dan 1  -> idle, hanya naik-turun 1-2 piksel dan napas
        frame 2 sampai 7 -> walk, ayunan kaki dan lengan bergantian

   H. Rajin-rajin supersampling: gambar pada resolusi 3x, lalu rata-ratakan
      tiap 3x3 blok jadi satu piksel. Hasilnya tepi yang halus. Tanpa ini,
      karakter terlihat bergerigi.

   I. Susun PNG: tulis tanda tangan, IHDR (lebar, tinggi, kedalaman 8,
      tipe warna 6 = RGBA), satu IDAT berisi baris-baris dengan byte filter 0
      di depan tiap baris, lalu IEND. Simpan dengan fs.writeFileSync.

   J. Cetak ke console: ukuran file dan jumlah frame, supaya kamu tahu
      generatornya benar-benar jalan.

   ----------------------------------------------------------------------------
   ATURAN SPRITESHEET (berlaku untuk aset buatan siapa pun)
   ----------------------------------------------------------------------------
   - Ukuran SETIAP frame harus identik. Kalau beda, sprite "melompat".
   - Posisi kaki harus SAMA TINGGI di semua frame. Kalau tidak, karakter
     terlihat naik-turun seperti berjalan di atas trampolin.
   - Cukup gambar karakter menghadap SATU arah (di sini: kanan). Arah kiri
     ditangani oleh flip di game, bukan oleh frame terpisah. Ini menghemat
     setengah jumlah gambar.
   - Urutan kolom harus cocok dengan ANIMS di game.js. Kalau kamu menggeser
     urutan frame di sini, ubah juga ANIMS-nya.
   ========================================================================== */
