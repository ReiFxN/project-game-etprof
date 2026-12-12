# Latihan — Simpan & Lanjutkan (save game)

Folder ini **hampir tidak berisi kode**. Yang ada hanyalah kerangka, urutan
pekerjaan, dan penjelasan kenapa setiap bagian perlu ada.

Tugasnya: bikin sistem save game. Pemain bermain, menutup game, lalu saat
mau main lagi tinggal menekan **Lanjutkan** — dan dia kembali persis di titik
terakhirnya.

Yang harus ikut tersimpan bukan cuma "scene mana", tapi **segala yang
berubah**: ruangan, posisi pemain, barang bukti, dialog yang sudah dibaca,
bab cerita, dan waktu bermain.

Dua modul ini dipilih justru karena **tidak butuh game**: tidak ada karakter,
tidak ada canvas, tidak ada kamera. Jadi bisa selesai dari hari pertama tanpa
menunggu pekerjaan siapa pun.

---

## Isi folder

```
Template-Scene-Save/
│
├── index.html    Markup halaman uji: 3 scene, bukti, dialog, posisi,
│                 4 slot, tombol Lanjutkan. Ada, jangan diubah.
├── style.css     Kosong. Isi: tata letak, tirai. 5 langkah.
│
├── transisi.js   Kosong. Isi: pindah scene dengan tirai. 4 langkah.
├── save.js       Kosong. Isi: simpan / muat / hapus / terbaru. 5 langkah.
│
├── app.js        Kosong. Isi: penyambung keduanya. 6 langkah.
│
└── tools/
    └── serve.js  Server lokal. Sudah jadi, tidak perlu diubah.
```

Kode yang sudah jadi tidak dibagikan. Folder ini berisi kerangka saja —
jawabannya dipegang Azka. Kalau kamu macet lebih dari satu jam di satu langkah,
tanya; jangan menunggu sampai akhir.

---

## Mulai dari mana

```bash
node tools/serve.js
```

Buka `http://localhost:8124`.

Halamannya akan tampil sebagai teks polos bertumpuk — semua scene terlihat
sekaligus. Itu benar: belum ada CSS, dan atribut `hidden` belum punya aturan
yang mendukungnya.

Kerjakan berurutan:

| # | Yang dikerjakan | Hasil yang benar |
|---|---|---|
| 1 | Baca `index.html` | paham `data-scene`, `data-pergi`, `data-aksi`, `data-slot`, `data-ambil` |
| 2 | `style.css` LANGKAH 1-4 | tata letak rapi, hanya satu scene terlihat |
| 3 | `transisi.js` LANGKAH 1-3 | tombol nav memindah scene, tanpa animasi |
| 4 | `transisi.js` LANGKAH 4 | perpindahan pakai tirai, klik ganda diabaikan |
| 5 | `save.js` LANGKAH 1-2 | simpan lalu muat mengembalikan data yang sama |
| 6 | `save.js` LANGKAH 3-4 | data rusak & versi lama tidak mematikan halaman |
| 7 | `save.js` LANGKAH 5 | `terbaru()` memilih slot paling baru |
| 8 | `app.js` LANGKAH 1-4 | state, gambar ulang, terapkan |
| 9 | `app.js` LANGKAH 5-6 | autosave, Lanjutkan, boot yang tidak menimpa save |
| 10 | Percobaan di bawah | paham kenapa tiap penjagaan ada |

---

## Apa yang disimpan

```
state = {
  versi: 2,
  scene: 'sungai',
  posisiX: 1750,
  bukti: ['keris', 'tali'],
  dialogDibaca: ['pasar-meja'],
  bab: 3,
  waktuDetik: 1320,
}
```

**Ini daftar periksa, bukan sekadar contoh.** Apa pun yang berubah saat
bermain tapi tidak tercatat di sini tidak akan ikut tersimpan, dan pemain
kehilangan progresnya tanpa tahu kenapa.

Yang **tidak** disimpan: `cam.x`, nomor `frame`, `fps`, dan atribut `disabled`
pada tombol. Semuanya dihitung ulang saat memuat.

Satu hal yang perlu kamu tahu sejak awal: karena autosave dipicu oleh callback
scene, **memuat slot lama juga memperbarui simpanan otomatis**. Itu disengaja —
setelah memuat, keadaan pemain memang keadaan itu. Konsekuensinya, autosave
yang lebih baru ikut tertimpa. Kalau itu tidak diinginkan, matikan autosave
selama `terapkan()` berjalan dengan flag yang sama seperti `siapSimpan`.

---

## Tiga keputusan yang menentukan seluruh desain

### 1. Tampilan diturunkan dari state

```
state  →  gambar ulang DOM
```

Bukan sebaliknya. Kalau kebenaran disimpan di DOM (misalnya "tombolnya
disabled berarti bukti sudah diambil"), menyimpan lalu memuat jadi mustahil
tanpa membaca ulang seluruh halaman.

### 2. `disimpanPada` ditulis oleh `save.js`, bukan pemanggil

`Save.simpan()` membuat salinan state, menambahkan `versi` dan `disimpanPada`,
baru menyerialkannya.

Kalau pemanggil yang mengisi, cepat atau lambat ada satu jalur simpan yang
lupa. Slot itu tidak akan pernah muncul di tombol **Lanjutkan**, dan pemain
mengira progresnya hilang padahal ada.

Salinan juga mencegah `disimpanPada` menempel di objek milik pemanggil.

### 3. Setiap operasi mengembalikan hasil, bukan melempar error

```js
{ ok: true }
{ ok: false, pesan: 'Slot masih kosong' }
```

Kalau memakai `throw`, setiap pemanggil wajib `try/catch`, dan satu yang lupa
membuat seluruh halaman mati. Dengan pola ini, kegagalan selalu punya kalimat
yang bisa ditampilkan ke pemain.

---

## Jebakan yang akan kamu temui

Bukan untuk dihafal. Ini supaya kamu tahu bahwa saat menemukannya, kamu tidak
sedang bodoh.

| Jebakan | Gejalanya | Penyebab |
|---|---|---|
| **Boot menimpa autosave** | buka halaman, progres hilang | `terapkan()` saat boot memicu callback scene yang menyimpan |
| `disimpanPada` tidak ada | Lanjutkan selalu bilang belum ada simpanan | hanya pemanggil yang mengisi, dan ada yang lupa |
| State dipakai langsung saat menyimpan | `state.disimpanPada` muncul tiba-tiba | tidak memakai salinan `{ ...state }` |
| `.scene[hidden]` tidak ditulis | semua scene tampil menumpuk | atribut `hidden` kalah oleh `display` lain |
| Tirai tanpa `pointer-events: none` | halaman terlihat normal tapi mati total | tirai transparan menangkap semua klik |
| Tanpa penjaga `terkunci` | satu klik ganda berpindah dua kali | dua `setTimeout` berjalan bersamaan |
| Durasi CSS ≠ durasi JS | tirai terlihat patah | dua angka harus sama |
| `JSON.parse` tanpa `try/catch` | halaman mati total karena satu save rusak | isi `localStorage` bisa diubah tangan |
| Tanpa nomor `versi` | save lama rusak tanpa penjelasan | struktur berubah, data lama tidak dikenal |
| Migrasi tidak mengisi properti baru | `undefined.includes(...)` saat memuat save lama | versi 1 tidak punya `dialogDibaca` |
| `NaN` lolos validasi | jam tampil `NaN:NaN` selamanya | `NaN` bertipe number |
| Menyimpan `cam.x` / `frame` | posisi aneh setelah muat | turunan disimpan sebagai kebenaran |
| Menyimpan `Date` | waktu jadi `"2026-..."` lalu error | `JSON` tidak punya tipe tanggal |
| Buka lewat `file://` | simpanan hilang tiap muat ulang | setiap file dianggap asal berbeda |
| `setInterval` tanpa gambar ulang | jam di layar membeku | angka naik, DOM tidak diperbarui |
| Simpan di setiap `input` penggeser | game tersendat | puluhan tulisan localStorage per detik |
| Tombol Simpan dipasang di slot 0 | simpanan otomatis tertimpa | slot 0 khusus autosave |
| Lanjutkan tidak pernah dimatikan | tombol menawarkan simpanan yang tidak ada | `perbaruiLanjut()` tidak dipanggil |

---

## Kontrak antar-modul

Ini yang harus disepakati kalau modul dipakai di game sungguhan.

```js
// transisi.js
Scene.pindah(nama)   // → true kalau diterima, false kalau ditolak
Scene.mulai(nama)    // tampilkan tanpa transisi (boot / muat save)
Scene.siapkan(fn)    // fn(nama) dipanggil setiap scene selesai dibuka

// save.js
Save.simpan(slot, state)  // → { ok, pesan? }  (menambah versi + disimpanPada)
Save.muat(slot)           // → { ok, state?, pesan? }
Save.hapus(slot)          // → { ok, pesan? }
Save.info(slot)           // → null | { scene, bukti, bab, waktuDetik, disimpanPada }
Save.terbaru()            // → { ok, slot?, state? }  slot dengan disimpanPada terbesar
```

Siapa pun yang menambah properti baru **wajib** menaikkan `VERSI` dan menambah
satu baris di `migrasi()`. Kalau tidak, save lama kehilangan properti itu
diam-diam.

---

## Batas file

Modul ini milik **satu orang**. Semua file di bawah ini miliknya, dan orang
lain tidak menyentuhnya.

| File | Pemilik |
|---|---|
| `transisi.js` | pemilik modul ini |
| `save.js` | pemilik modul ini |
| `style.css` | pemilik modul ini |
| `app.js` | pemilik modul ini |
| `index.html` | pemilik modul ini |

`index.html` sengaja disebut terpisah: di situlah semua bagian bertemu. Di
repo ini tidak ada dua orang yang memegang satu file. Kalau perlu elemen baru,
tetap buat lewat `app.js` dengan `createElement`, bukan dengan mengubah
`index.html` — supaya file markup tetap stabil sampai modulnya selesai.

---

## Percobaan setelah semuanya jalan

1. **Hapus flag `siapSimpan`.** Buka halaman, main sebentar, muat ulang.
   Progres hilang karena boot menimpa autosave dengan keadaan awal. Itu yang
   dicegah flag tersebut.
2. **Klik nav dua kali cepat.** Hanya satu perpindahan. Hapus penjaga
   `terkunci` di `transisi.js`, ulangi — sekarang dua kali.
3. **Ubah durasi CSS jadi 800ms, biarkan JS 260ms.** Tirai terlihat patah
   karena scene berganti sebelum layar benar-benar gelap.
4. **Rusak satu save.**
   `localStorage.setItem('latihan-scene:save:2','{rusak')` lalu tekan Muat.
   Halaman harus tetap hidup dan memberi pesan.
5. **Simpan versi lama.** Tulis `{scene:'balai', versi:0}` tanpa `bukti`.
   Muat — harus tetap jalan, `bukti` jadi array kosong.
6. **Hapus `migrasi()`.** Ulangi percobaan 5. Sekarang `state.bukti` jadi
   `undefined` dan daftar bukti error. Inilah gunanya migrasi.
7. **Kembalikan `state` langsung, tanpa `{ ...state }`.** Perhatikan
   `state.disimpanPada` muncul setelah menyimpan.
8. **Isi `localStorage` sampai penuh.** Simpan terus di loop. Pada titik
   tertentu `setItem` melempar `QuotaExceededError`, dan pesan di layar harus
   muncul, bukan diam.

---

## Kalau nanti dipakai di game sungguhan

1. Ganti isi `state` dengan state game: `scene`, bendera cerita, inventori,
   posisi pemain, bab.
2. Panggil `simpanOtomatis()` di titik penting: ganti scene, dapat bukti,
   selesai debat.
3. Tombol "Lanjutkan" di menu utama memanggil `Save.terbaru()`. Kalau gagal,
   mulai baru **dan tetap tampilkan layar**.
4. Jangan simpan `cam.x`, `vx`, `frame`, atau `fps`. Hitung ulang saat dimuat.

Kalau nanti butuh lebih dari ~5 MB (misalnya menyimpan riwayat dialog penuh),
`localStorage` akan habis. Saat itu tiba, ganti isi `save.js` dengan IndexedDB
— dan `app.js` tidak perlu diubah sama sekali. Itulah gunanya modul terpisah.
