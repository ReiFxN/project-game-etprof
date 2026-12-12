/* ============================================================================
   app.js — KERANGKA KOSONG: lem antara transisi.js dan save.js
   ----------------------------------------------------------------------------
   File ini TIDAK berisi kode. Isinya petunjuk, urut dari 1 sampai 6.

   Ini bagian yang nanti dipindahkan ke game sungguhan. Pekerjaannya sempit
   dan membosankan, dan itu memang tujuannya: semua keputusan sulit sudah
   diambil di dua modul sebelumnya.

   ATURAN YANG DIPEGANG: app.js tidak menyentuh localStorage secara langsung,
   dan tidak mengatur `hidden` pada .scene. Semua lewat Save dan Scene.

   Satu-satunya baris kode di file ini adalah 'use strict'.
   ========================================================================== */
'use strict';



/* ============================================================================
   1. STATE — SELURUH KEADAAN PERMAINAN
   ----------------------------------------------------------------------------
   TULIS SENDIRI:

   function stateAwal() {
     return { versi: Save.VERSI, scene:'pasar', posisiX:300, bukti:[],
              dialogDibaca:[], bab:1, waktuDetik:0 };
   }
   let state = stateAwal();

   Lalu ambil elemen yang akan sering dipakai:
     status, daftar-bukti, waktu, bab, panggung, panel-save,
     geser-posisi, nilai-posisi, btn-lanjut

   KENAPA dibuat fungsi `stateAwal()`, bukan objek literal sekali: kamu akan
   membutuhkannya lagi saat "Lanjutkan" gagal dan pemain harus mulai dari
   awal. Kalau objeknya satu-satunya, memulai ulang berarti memuat ulang
   halaman.

   KENAPA semua yang berubah dikumpulkan di satu objek: apa pun yang tidak
   tercatat di sini tidak akan ikut tersimpan. Ini daftar periksa yang bisa
   dibaca sekilas.

   CARA CEK: `state` muncul di console dengan tujuh properti di atas.
   ========================================================================== */



/* ============================================================================
   2. pesan(teks, jenis)
   ----------------------------------------------------------------------------
   TULIS SENDIRI:

     - tulis `teks` ke elemen status
     - kalau `jenis` ada -> status.dataset.jenis = jenis
       kalau tidak ada  -> hapus dataset.jenis
       (pakai delete; jangan diisi string kosong, karena atribut kosong tetap
       ada dan warnanya ikut berubah)

   Jenis yang dipakai: 'ok', 'err', 'info'. Warnanya diatur style.css.

   KENAPA lewat satu fungsi, bukan menulis textContent di sepuluh tempat:
   supaya jenis pesan tidak pernah lupa dihapus. Satu pesan error yang
   warnanya tertinggal membuat pesan sukses berikutnya terlihat seperti error.

   CARA CEK: pesan('halo','err') -> baris bawah jadi merah.
   pesan('halo') -> warnanya kembali abu-abu.
   ========================================================================== */



/* ============================================================================
   3. GAMBAR ULANG DARI STATE
   ----------------------------------------------------------------------------
   TULIS TUJUH FUNGSI. Semuanya hanya MEMBACA state, tidak mengubahnya.

   gambarBukti()
     - kosongkan daftar-bukti
     - kalau state.bukti kosong: satu <li> berisi '(belum ada bukti)'
       dengan class 'kosong', lalu selesai
     - selain itu: satu <li> per bukti, isinya id bukti

   gambarTombolAmbil()
     - untuk setiap [data-ambil] di dalam panggung:
         tombol.disabled = state.bukti.includes(tombol.dataset.ambil)

   gambarDialog()
     - untuk setiap [data-dialog]: disabled = state.dialogDibaca.includes(id)
     - untuk setiap [data-dialog-tanda]:
         sudah = state.dialogDibaca.includes(tanda.dataset.dialogTanda)
         teks  = sudah ? 'sudah dibaca' : 'belum dibaca'
         class 'sudah' ditoggle sesuai `sudah`

   gambarWaktu()
     - menit = Math.floor(state.waktuDetik / 60)
     - detik = state.waktuDetik % 60
     - tulis menit + ':' + detik yang sudah di-padStart(2, '0')

   gambarPosisi()
     - geser.value = String(state.posisiX)
     - nilai-posisi.textContent = angka yang sudah dibulatkan

   gambarBab()
     - tulis 'Bab ' + state.bab

   gambarSlot()
     - untuk setiap .slot di dalam panel:
         slot = Number(el.dataset.slot)
         info = Save.info(slot)
         kalau null: tulis 'kosong', tambahkan class 'kosong'
         selain itu: tulis 'Bab N · scene · M bukti · jam:menit',
                     hapus class 'kosong'
       (jam diambil dari new Date(info.disimpanPada) — di sini Date boleh
       dipakai, karena yang tersimpan angkanya, bukan objeknya)

   KENAPA arahnya state -> DOM saja: kalau ada fungsi yang membaca DOM lalu
   menulis balik ke state, kamu punya dua sumber kebenaran dan keduanya akan
   berbeda cepat atau lambat.

   KENAPA tombol ambil dinonaktifkan, bukan disembunyikan: tombol mati
   memberi tahu "barang ini ada tapi sudah kamu ambil". Tombol yang hilang
   membuat pemain mengira dia salah ruangan.

   CARA CEK: setelah ambil satu bukti, tombolnya mati dan daftar bukti
   menampilkan id tersebut. Tidak ada yang perlu dimuat ulang.
   ========================================================================== */



/* ============================================================================
   4. terapkan(stateBaru)
   ----------------------------------------------------------------------------
   TULIS SENDIRI, urutannya:

     - SUSUN ULANG `state` sebagai objek baru, jangan menyalin referensinya:
         versi: Save.VERSI
         scene, waktuDetik, bab, posisiX: apa adanya (dengan nilai cadangan)
         bukti, dialogDibaca: disalin dengan [...x] kalau array, kalau tidak []
     - Scene.mulai(state.scene)      <- BUKAN Scene.pindah
     - gambarBukti(); gambarTombolAmbil(); gambarDialog();
       gambarWaktu(); gambarPosisi(); gambarBab()

   KENAPA memakai `mulai`, bukan `pindah`: saat memuat, pemain baru saja
   menekan Muat. Tirai hanya menunda. Efek sampingnya juga penting —
   `pindah` menolak kalau nama scene-nya sama dengan yang aktif, sedangkan
   saat memuat kita memang ingin semuanya digambar ulang.

   KENAPA array disalin, bukan dipakai langsung: supaya objek hasil
   Save.muat tidak ikut berubah kalau state diubah. Kalau dipakai langsung,
   memuat slot yang sama dua kali bisa memberi hasil berbeda.

   KENAPA semua gambar* dipanggil di sini, bukan di pemanggil: dengan begitu
   tidak ada jalur pemuatan yang bisa lupa menggambar satu bagian. Tampilan
   selalu lengkap setelah terapkan() selesai.

   CARA CEK: tekan Muat pada slot berisi data — scene, daftar bukti, tanda
   dialog, posisi, dan bab semuanya menyesuaikan sekaligus.
   ========================================================================== */



/* ============================================================================
   5. simpanOtomatis() DAN PENJAGA `siapSimpan`
   ----------------------------------------------------------------------------
   TULIS SENDIRI:

     let siapSimpan = false;

     function simpanOtomatis() {
       if (!siapSimpan) return;
       const hasil = Save.simpan(0, state);
       if (!hasil.ok) pesan(hasil.pesan, 'err');
       gambarSlot();
       perbaruiLanjut();
     }

     function perbaruiLanjut() {
       const ada = Save.terbaru().ok;
       elLanjut.disabled = !ada;
       elLanjut.classList.toggle('ada', ada);
     }

   INI JEBAKAN PALING BERBAHAYA DI SELURUH LATIHAN, jadi baca pelan-pelan.

   Saat halaman dibuka, app.js memanggil terapkan(stateAwal()) untuk
   menampilkan sesuatu. terapkan() memanggil Scene.mulai(), yang memanggil
   callback dari Scene.siapkan(), yang memanggil simpanOtomatis(). Hasilnya:
   **simpanan otomatis pemain ditimpa keadaan awal, hanya karena dia membuka
   halaman.** Progresnya hilang sebelum dia sempat menekan apa pun.

   Flag `siapSimpan` menahan semua penyimpanan sampai boot selesai. Baru
   setelah boot membaca simpanan lama, penyimpanan diizinkan.

   KENAPA tidak cukup memeriksa "apakah state masih kosong": pemain bisa
   benar-benar baru mulai dan berada di keadaan awal, lalu bukti pertamanya
   tidak tersimpan karena dianggap belum siap.

   CARA CEK: main sebentar, muat ulang halaman, lalu tekan Lanjutkan —
   posisi dan bukti harus kembali. Kalau `siapSimpan` dihapus, yang kembali
   adalah keadaan awal.
   ========================================================================== */



/* ============================================================================
   6. PENYAMBUNG, LANJUTKAN, WAKTU, DAN BOOT
   ----------------------------------------------------------------------------
   a. AUTOSAVE SAAT GANTI SCENE
      Scene.siapkan((nama) => {
        state.scene = nama;
        simpanOtomatis();
      })

   b. TOMBOL PANEL (satu listener di panel-save)
      - cari tombol dengan `e.target.closest('button[data-aksi]')`,
        keluar kalau tidak ada
      - baca slot dan aksi dari dataset
      - 'simpan': Save.simpan(slot, state) -> pesan sesuai hasil
      - 'muat'  : Save.muat(slot); gagal -> pesan error;
                  berhasil -> terapkan(hasil.state) + pesan sukses
      - 'hapus' : Save.hapus(slot) -> pesan sesuai hasil
      - SELALU panggil gambarSlot() dan perbaruiLanjut() di akhir

   c. TOMBOL AMBIL BUKTI DAN DIALOG (satu listener di panggung)
      - cari [data-ambil]; kalau sudah ada di state.bukti -> pesan, selesai
        selain itu: push id, gambarBukti(), gambarTombolAmbil(),
                    simpanOtomatis(), pesan sukses
      - cari [data-dialog]; sama polanya, tapi ke state.dialogDibaca dan
        memanggil gambarDialog()

   d. POSISI
      - event 'input' : state.posisiX = Number(geser.value); perbarui label
      - event 'change': simpanOtomatis() + pesan
      KENAPA dua event: 'input' terjadi di setiap piksel gerakan penggeser.
      Menyimpan di situ berarti puluhan tulisan localStorage per detik.
      'change' hanya sekali, saat pemain melepas penggesernya.

   e. WAKTU
      setInterval 1000ms:
        state.waktuDetik += 1
        gambarWaktu()

   f. BOOT
      - terapkan(stateAwal())
      - gambarSlot()
      - siapSimpan = true          <- BARU SEKARANG penyimpanan diizinkan
      - perbaruiLanjut()
      - kalau Save.terbaru().ok: pesan 'Ada simpanan. Tekan Lanjutkan...'
        selain itu: pesan 'Belum ada simpanan. Mulai dari awal.'

   KENAPA boot TIDAK langsung memuat simpanan otomatis: pemain mungkin ingin
   mulai baru. Tombol Lanjutkan membuat pilihan itu milik pemain, bukan
   keputusan halaman.

   KENAPA listener dipasang di wadah, bukan di tiap tombol: satu listener
   tetap bekerja untuk tombol yang ditambah belakangan.

   KENAPA `closest`: klik bisa mendarat di elemen di dalam tombol. `closest`
   menaikinya sampai menemukan tombol yang dimaksud.

   CARA CEK:
     - Ambil bukti, geser posisi, ganti scene, muat ulang halaman ->
       tekan Lanjutkan, semuanya kembali.
     - Rusak slot 1 lewat console seperti di README, tekan Muat -> pesan
       merah, halaman tetap hidup.
     - Kosongkan semua slot -> tombol Lanjutkan mati lagi.
   ========================================================================== */
