/* ============================================================================
   save.js — KERANGKA KOSONG: simpan game, muat, hapus, pilih terbaru
   ----------------------------------------------------------------------------
   File ini TIDAK berisi kode. Isinya petunjuk, urut dari 1 sampai 5.

   Modul ini tidak tahu isi game. Dia menerima objek keadaan, menyimpannya
   sebagai JSON, dan mengembalikannya utuh. Bentuk objeknya disepakati bersama
   di README:

     { versi: 2, scene: 'pasar', posisiX: 300, bukti: ['keris'],
       dialogDibaca: ['pasar-meja'], bab: 1, waktuDetik: 1320 }

   ----------------------------------------------------------------------------
   EMPAT ATURAN YANG DIPEGANG SELURUH FILE INI
   ----------------------------------------------------------------------------
   1. SETIAP operasi mengembalikan { ok, ... } dan TIDAK PERNAH melempar
      error. Pemanggil jadi tidak perlu try/catch, dan kegagalan selalu punya
      pesan yang bisa ditampilkan.
   2. Data yang dibaca SELALU divalidasi. Isi localStorage bisa diubah tangan,
      bisa terpotong, bisa berasal dari versi lama.
   3. `versi` disimpan bersama data. Tanpa itu, enam bulan lagi strukturnya
      berubah dan semua save lama rusak tanpa penjelasan.
   4. `disimpanPada` ditambahkan OLEH MODUL INI, bukan oleh pemanggil. Itulah
      satu-satunya cara tombol "Lanjutkan" tahu mana simpanan terbaru.

   Sama seperti transisi.js: bungkus dalam IIFE, simpan hasilnya ke `Save`.

   Satu-satunya baris kode di file ini adalah 'use strict'.
   ========================================================================== */
'use strict';



/* ============================================================================
   1. KUNCI, VERSI, DAN VALIDASI
   ----------------------------------------------------------------------------
   Di dalam IIFE, siapkan:

     AWALAN  'latihan-scene:save:'    awalan semua kunci localStorage
     VERSI   2                        versi bentuk data saat ini
     SLOT    [0, 1, 2, 3]             nomor slot yang dikenal

   Lalu tiga fungsi:

   kunci(slot)
     - kembalikan AWALAN + slot

   valid(state)
     - false kalau state bukan objek
     - false kalau state.scene bukan string, atau string kosong
     - true selain itu

   migrasi(state)
     - kalau state.bukti bukan array        -> state.bukti = []
     - kalau state.dialogDibaca bukan array -> state.dialogDibaca = []
     - kalau state.posisiX bukan angka berhingga -> 300
     - kalau state.waktuDetik bukan angka berhingga -> 0
     - kalau state.bab bukan angka berhingga, atau < 1 -> 1
     - state.versi = VERSI
     - kembalikan state

   KENAPA kunci diberi awalan: localStorage dipakai bersama oleh semua
   halaman di asal yang sama. Tanpa awalan, kunci `1` bisa bentrok dengan
   halaman lain. Awalan juga memudahkan pembersihan: semua kunci game
   berawalan sama.

   KENAPA valid hanya memeriksa scene: itu satu-satunya properti yang tanpa
   dia seluruh game tidak bisa jalan. Properti lain boleh hilang dan
   diperbaiki di migrasi(). Validasi yang terlalu ketat membuat save lama
   ditolak padahal isinya masih bisa diselamatkan.

   KENAPA migrasi harus mengisi SEMUA properti baru: save versi 1 tidak punya
   posisiX, dialogDibaca, atau bab. Tanpa baris ini, `state.dialogDibaca
   .includes(...)` melempar TypeError dan halaman mati saat memuat save lama.

   KENAPA `isFinite` ikut diperiksa: `NaN` bertipe number, jadi
   `typeof x === 'number'` saja tidak cukup. Satu `NaN` di waktuDetik membuat
   jam tampil "NaN:NaN" selamanya.

   CARA CEK: `kunci(2)` -> 'latihan-scene:save:2'.
   valid({}) -> false. valid({scene:'pasar'}) -> true.
   migrasi({scene:'balai'}) -> semua properti terisi nilai awal.
   ========================================================================== */



/* ============================================================================
   2. simpan(slot, state)
   ----------------------------------------------------------------------------
   TULIS SENDIRI, urutannya:

     a. BUAT SALINAN dulu, lalu tambahkan dua hal:
          const salinan = { ...state, versi: VERSI, disimpanPada: Date.now() };
     b. JSON.stringify(salinan) di dalam try/catch
          gagal -> { ok:false, pesan:'Data tidak bisa dijadikan JSON: ' + e.name }
     c. localStorage.setItem(kunci(slot), teks) di dalam try/catch
          berhasil -> { ok:true }
          gagal    -> { ok:false, pesan:'Gagal menyimpan (' + e.name + ')' }

   Dua try/catch terpisah, bukan satu. Penyebab gagalnya berbeda dan pesannya
   harus berbeda: yang pertama soal bentuk data, yang kedua soal penyimpanan
   (penuh atau diblokir).

   KENAPA memakai salinan `{ ...state }`: kalau `state` disimpan langsung,
   properti `disimpanPada` menempel di objek milik pemanggil. State di memori
   lalu berubah hanya karena sudah pernah disimpan — bug yang sangat sulit
   dilacak karena tampilannya tidak berubah.

   KENAPA `disimpanPada` diisi di sini, bukan oleh app.js: kalau pemanggil
   yang mengisi, cepat atau lambat ada satu jalur simpan yang lupa. Slot itu
   lalu tidak pernah muncul di tombol Lanjutkan, dan pemain mengira progresnya
   hilang.

   CARA CEK:
     Save.simpan(1, {scene:'pasar', bukti:[], waktuDetik:0}) -> { ok:true }
     localStorage.getItem('latihan-scene:save:1') -> ada "disimpanPada".
   ========================================================================== */



/* ============================================================================
   3. muat(slot) DAN hapus(slot)
   ----------------------------------------------------------------------------
   muat(slot)
     - localStorage.getItem di dalam try/catch
         gagal -> { ok:false, pesan:'localStorage tidak bisa diakses' }
     - kalau hasilnya null -> { ok:false, pesan:'Slot masih kosong' }
       (pakai `=== null`, bukan `!hasil`, supaya string kosong tidak dianggap
       kosong)
     - JSON.parse di dalam try/catch
         gagal -> { ok:false, pesan:'Isi simpanan rusak, tidak bisa dibaca' }
     - kalau !valid(data) -> { ok:false, pesan:'Isi simpanan tidak dikenali' }
     - selain itu -> { ok:true, state: migrasi(data) }

   hapus(slot)
     - localStorage.removeItem di dalam try/catch
     - { ok:true } atau { ok:false, pesan:'localStorage tidak bisa diakses' }

   KENAPA migrasi dipanggil DI DALAM muat, bukan di app.js: dengan begitu
   tidak ada satu pun jalur pemuatan yang bisa melewatinya. Kalau app.js yang
   memanggil, ada tiga tempat (boot, tombol Muat, tombol Lanjutkan) yang harus
   ingat — dan satu yang lupa sudah cukup untuk mematikan halaman.

   CARA CEK:
     Save.muat(1).ok      -> true
     Save.hapus(1)        -> { ok:true }
     Save.muat(1).pesan   -> 'Slot masih kosong'
   ========================================================================== */



/* ============================================================================
   4. info(slot) DAN daftar()
   ----------------------------------------------------------------------------
   info(slot)
     - panggil muat(slot)
     - kalau gagal -> null
     - kalau berhasil -> { scene, bukti: state.bukti.length, bab,
                          waktuDetik, disimpanPada: state.disimpanPada || 0 }

   daftar()
     - untuk SETIAP nomor di SLOT: { slot, info: info(nama) }
     - kembalikan array-nya

   KENAPA `null` pada info, bukan objek kosong: pemanggil bisa membedakan
   "tidak ada simpanan" (null) dari "ada simpanan" (objek) dengan satu
   perbandingan sederhana.

   KENAPA `|| 0` pada disimpanPada: save versi lama tidak punya properti itu.
   Tanpa nilai cadangan, perbandingan di terbaru() membandingkan undefined.

   CARA CEK: Save.info(1).scene -> 'pasar'. Save.info(2) -> null.
   Save.daftar() -> empat baris.
   ========================================================================== */



/* ============================================================================
   5. terbaru() DAN YANG DIKEMBALIKAN
   ----------------------------------------------------------------------------
   terbaru() — inilah otak tombol "Lanjutkan":

     - siapkan `terpilih = null`
     - untuk SETIAP nomor di SLOT:
         hasil = muat(slot)
         kalau gagal -> lanjut ke slot berikutnya
         waktu = hasil.state.disimpanPada || 0
         kalau terpilih masih null, ATAU waktu > terpilih.disimpanPada:
            terpilih = { slot, state: hasil.state, disimpanPada: waktu }
     - kalau terpilih masih null -> { ok:false, pesan:'Belum ada simpanan' }
     - selain itu -> { ok:true, ...terpilih }

   KENAPA membandingkan `disimpanPada`, bukan memilih slot pertama yang
   berisi: pemain bisa menyimpan di slot 1 pagi hari dan slot 3 sore hari.
   "Lanjutkan" harus membawa dia ke yang paling akhir, bukan ke slot bernomor
   terkecil.

   KENAPA slot rusak dilewati (`continue`), bukan menggagalkan semuanya: satu
   save rusak tidak boleh membuat tiga save sehat ikut tidak bisa dimuat.

   Objek yang dikembalikan dari IIFE:
     - simpan, muat, hapus, info, daftar, terbaru
     - VERSI dan SLOT (sebagai nilai, bukan getter — keduanya tidak berubah)

   CARA CEK: isi slot 1 lalu slot 3 (beri jeda), `Save.terbaru().slot` -> 3.

   ----------------------------------------------------------------------------
   BATAS MODUL
   ----------------------------------------------------------------------------
   save.js tidak boleh tahu nama scene mana pun, dan tidak boleh menyentuh
   DOM. Kalau suatu saat penyimpanan diganti ke IndexedDB, hanya file ini yang
   berubah — app.js tetap.
   ========================================================================== */
