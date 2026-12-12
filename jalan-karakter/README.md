# Latihan — Karakter Jalan + Kamera Mengikuti Pemain

Folder ini **hampir tidak berisi kode**. Yang ada hanyalah kerangka, urutan
pekerjaan, dan penjelasan kenapa setiap bagian perlu ada. Tugasnya: tulis
sendiri, dari nol, sampai karakter bisa jalan ke kiri/kanan **dan kamera
menyusulnya**.

Dunianya sengaja lebih lebar dari layar (2400 px vs 960 px). Jadi sejak awal
kamu belajar hal yang benar: pemain bergerak di dalam **dunia**, dan layar
hanya jendela yang melihat sebagian dunia itu.

---

## Isi folder

```
Template-Jalan-Karakter/
│
├── index.html            ★ GAME UTAMA. Markup lengkap, tanpa CSS/JS.
├── style.css             Kosong. Isi: letterbox 16:9 + tampilan HUD.
├── game.js               Kosong. Isi: seluruh logika, bagian 1-10.
├── versi-minimal.html    Versi ringkas (8 langkah) untuk pembanding.
│
├── assets/
│   └── gala-sheet.png    Spritesheet 8 frame (512x96). Sudah jadi.
│
└── tools/
    ├── make-sprites.js   Kosong. Generator spritesheet (opsional).
    └── serve.js          Server lokal. Sudah jadi, tidak perlu diubah.
```

Yang **tetap disediakan**, karena bukan materi latihan:

- `index.html` — markup HTML-nya saja (kotak, canvas, panel HUD, tombol).
- `versi-minimal.html` — markup HTML-nya saja.
- `assets/gala-sheet.png` — supaya kamu bisa langsung melihat hasil gambar.
- `tools/serve.js` — server, supaya halaman bisa dibuka lewat HTTP.

Yang **dikosongkan** dan harus kamu tulis: `style.css`, `game.js`,
`tools/make-sprites.js`, plus blok `<style>` dan `<script>` di
`versi-minimal.html`. Semuanya masih berisi komentar petunjuk — baca dulu.

Kode yang sudah jadi **tidak dibagikan**. Repo ini berisi kerangka saja —
jawabannya dipegang Azka. Pakai itu hanya untuk membandingkan setelah
bagianmu sendiri berjalan.

---

## Mulai dari mana

```bash
node tools/serve.js
```

Buka `http://localhost:8123`. Halamannya akan tampil polos — itu benar.

Kerjakan berurutan, satu langkah, lalu muat ulang browser:

| Urutan | Yang dikerjakan | Hasil yang benar |
|---|---|---|
| 1 | Baca `index.html` | paham strukturnya, tidak ada yang ditulis |
| 2 | `style.css` LANGKAH 1-6 | latar hitam, canvas 16:9 di tengah, HUD menempel |
| 3 | `game.js` bagian 1-6 | state siap: player, cam, ANIMS ada di console |
| 4 | `game.js` bagian 7, 8a-8f, 10a | karakter berjalan & berbalik, berhenti di tepi dunia |
| 5 | `game.js` bagian 9 | latar berlapis, parallax terlihat |
| 6 | `game.js` bagian 8g | kamera mulai menyusul pemain |
| 7 | `game.js` bagian 10b | HUD hidup, penanda tepi menyala |
| 8 | `versi-minimal.html` | inti yang sama dalam 8 langkah |
| 9 | `tools/make-sprites.js` | opsional, hanya kalau mau ganti karakter |

Bagian 8g (kamera) sengaja **setelah** 9 dan 10a. Kalau kamera ditulis
sebelum pemain bisa bergerak, kamu tidak akan tahu apakah yang salah itu
geraknya atau kameranya. Dengan urutan ini, saat kamera ditambahkan, satu-
satunya variabel baru adalah kamera itu sendiri.

Kenapa markup HTML disediakan: yang sedang dipelajari adalah **logika**, bukan
penulisan tag. Kalau id dan strukturnya ikut ditulis ulang, setiap error jadi
bercampur antara salah ketik id dan salah logika — dan itu menghabiskan waktu
tanpa mengajarkan apa pun.

Kenapa `versi-minimal.html` dikerjakan setelah `game.js` selesai: itu
**ringkasan** dari yang sudah kamu bangun. Sesudah tahu bagian-bagiannya,
isinya jadi jelas. Sebelum itu, isinya hanya terlihat seperti sihir.

---

## Tiga ide yang harus dipahami sebelum menulis satu baris

### 1. Koordinat dunia vs koordinat layar

```js
player.x            // koordinat DUNIA     0 .. 2400
screenX = player.x - cam.x   // koordinat LAYAR   0 .. 960
```

Jangan pernah menyimpan posisi layar di dalam data game. Kalau `player.x`
berisi posisi layar, begitu kamera bergerak semua logika lain (tabrakan, jarak
NPC, trigger, penyimpanan) ikut rusak — dan rusaknya pelan, jadi sulit dilacak.

### 2. Clamp kamera

Batas atas kamera adalah `WORLD_WIDTH - VIEW_W`, **bukan** `WORLD_WIDTH`.
Tanpa ini, di ujung peta terlihat bidang kosong.

### 3. Deadzone

Kotak mati di tengah layar. Selama pemain masih di dalamnya, kamera tidak
bergerak sedikit pun. Tanpa deadzone, kamera ikut bergeser setiap pemain
bergerak 1 piksel dan latar terasa gemetar terus.

---

## Aturan selama mengerjakan

1. **Satu langkah, satu uji.** Tiap bagian punya "CARA CEK". Kerjakan sampai
   lolos. Kalau tidak lolos dan kamu lanjut, error-nya menumpuk dan asalnya
   tidak lagi jelas.
2. **Jangan tulis semuanya dulu.** File yang sudah lengkap lalu "tidak jalan"
   adalah cara tercepat membenci pemrograman.
3. **Baca console** (F12). Yang paling sering: elemen `null` karena id salah
   ketik, dan gambar tidak termuat karena dibuka lewat `file://`.
4. **Jangan buka jawaban** sebelum bagian itu benar-benar jalan.

---

## Jebakan yang akan kamu temui (dan itu disengaja)

Bukan untuk dihafal. Ini supaya kamu tahu bahwa saat menemui salah satunya,
kamu tidak sedang bodoh.

| Jebakan | Gejalanya | Penyebab |
|---|---|---|
| Buka lewat `file://` | halaman kosong, tanpa error | browser menolak membaca piksel gambar ke canvas |
| Tidak ada `dt` | karakter 2,4× lebih cepat di monitor 144 Hz | kecepatan dihitung per frame, bukan per detik |
| Gerak di dalam `keydown` | gerak tersendat, tidak bisa dideteksi | `keydown` terpicu berulang dengan jeda tidak teratur |
| `scale(-1,1)` tanpa `translate` | karakter melompat posisi tiap berbalik | cermin dihitung dari titik (0,0) |
| Lupa `ctx.restore()` | seluruh scene ikut ter-cermin | transform menular ke gambar berikutnya |
| Tanpa `blur` handler | karakter jalan terus setelah alt-tab | `keyup` tidak pernah datang |
| HUD di dalam `body` | panel melayang di area garis hitam | HUD menempel ke jendela, bukan ke gambar |
| `display:flex` tanpa `[hidden]` | tombol F1 seolah tidak bekerja | atribut `hidden` kalah oleh `display` lain |
| `frame++` untuk animasi | langkah berkedip di layar 144 Hz | animasi ikut FPS |
| Posisi layar disimpan | kamera bergerak, logika lain rusak | `player.x` harus koordinat dunia |
| Tanpa clamp kamera | bidang kosong di ujung peta | batas harus `WORLD_W - VIEW_W` |
| Kamera tanpa `dt` | kamera menyusul terlalu cepat | `* 0.1` harus `1 - exp(-k*dt)` |
| Parallax semua sama | gambar flat, kedalaman hilang | lupa mengali tiap lapisan beda angka |
| Dua elemen ber-`id` sama | penanda kanan tidak pernah menyala | `querySelector` hanya ambil yang pertama |

---

## Urutan langkah

### 1. `index.html` — tidak perlu ditulis

Baca komentarnya dan pahami tiga tingkat struktur (`#stage` → `#frame` →
`#game`) serta id apa saja yang dipakai. Semua id itu dicari `game.js` nanti.

Hasil saat ini, dan memang begitu: halaman putih, canvas **tidak terlihat sama
sekali** (belum punya latar), semua teks HUD menumpuk di pojok kiri atas
sebagai teks biasa. Jelek — CSS-nya belum ada. Jangan panik, ini kondisi awal
yang benar.

Cek: `document.getElementById('game').width` harus 960.

### 2. `style.css`

LANGKAH 1 sampai 6. Isi satu langkah, muat ulang, lihat bedanya.

Hasil yang benar: latar hitam, canvas 16:9 di tengah, HUD menempel ke sudut
**gambar**, penanda tepi tak terlihat, strip bantuan di bawah.

Cek 1: canvas mengisi bingkai tanpa gepeng.
Cek 2: jendela 1200×900 — ada garis hitam atas-bawah, HUD tetap menempel ke
gambar, bukan ke tepi jendela.
Cek 3: jendela 1600×600 — bingkai tetap 16:9 dan tidak meluber.

### 3. `game.js` bagian 1-6

Konfigurasi, canvas, input, aset, state, animasi. Belum ada yang bisa dilihat:
rendernya belum ada.

Hasil yang benar: tidak ada error, dan di console `CONFIG`, `player`, `cam`,
serta `ANIMS` sudah ada dengan nilai yang masuk akal. `cam.x` harus 0,
`player.x` 300, `CAM_MAX` 1440.

Cek: `sheetReady` belum tentu true — gambar baru selesai dimuat setelah
beberapa milidetik. Yang penting tidak ada error di console.

### 4. `game.js` bagian 7, 8a-8f, dan 10a

Urutan praktisnya: tulis utilitas (7), tulis `update` arah sampai animasi
(8a-8f), tulis `render` PALING SEDERHANA dulu (hanya tanah dan pemain, tanpa
parallax), lalu loop (10a). Tiga hal itu harus ada bersamaan sebelum ada
sesuatu yang bisa dilihat.

**Bagian 8g (kamera) sengaja belum.** Kalau kamera ditulis sekarang, saat
pemain tidak bergerak kamu tidak akan tahu mana yang salah.

Hasil yang benar: pemain berjalan memakai panah atau A/D, berbalik badan
dengan benar, dan berhenti di `LEFT_LIMIT` / `RIGHT_LIMIT` (2312 di kanan).
Pemain bisa berjalan keluar layar, dan itu benar — dunia memang lebih lebar
dari layar.

Cek 1: tahan panah kanan sampai habis. `player.x` berhenti di 2312 dan `vx`
jadi 0. Kalau berhenti di 920-an, kamu memakai batas layar, bukan batas dunia.
Cek 2: jalan ke kiri. Badan berbalik TANPA berpindah posisi. Kalau posisinya
melompat, `scale` belum didahului `translate`.

### 5. `game.js` bagian 9

Render berlapis: langit, matahari, gedung jauh, tenda, tanah, properti, pemain,
dengan pengali parallax berbeda per lapisan.

Hasil yang benar: latar punya kedalaman. Saat pemain berjalan, gedung jauh
bergerak lebih lambat daripada tong sampah.

Cek: karena kamera belum aktif (`cam.x` tetap 0), semua lapisan masih diam.
Ubah sementara `cam.x = 900` dari console, lalu perhatikan: gedung jauh
bergeser 270 px, tenda 558 px, properti tanah 900 px. Tiga kecepatan berbeda.
Kembalikan ke 0 setelah itu.

### 6. `game.js` bagian 8g — kamera

Sekarang tambahkan blok kamera di akhir `update`.

Hasil yang benar: kamera mulai menyusul setelah pemain melewati deadzone.

Cek 1: jalan ke kanan — `cam.x` baru mulai naik setelah `player.x` melewati
sekitar 630, lalu naik terus.
Cek 2: geser pemain kurang dari 150 px — kamera **tidak** bergerak.
Cek 3: jalan sampai ujung kanan — `cam.x` berhenti di 1440 (CAM_MAX), pemain
lanjut sampai 2312. Kamera berhenti, pemain tidak.

### 7. `game.js` bagian 10b — HUD dan penanda tepi

Hasil yang benar: panel HUD hidup, angkanya berubah, tombol F1 menyembunyikan
panel, penanda tepi menyala saat kamera mentok.

Cek 1: tekan `C` — `hud-follow` jadi `DIAM`, pemain keluar layar, `Layar X` di
luar 0..960, penanda tepi TIDAK menyala (kamera tidak mentok, hanya tidak
mengikuti).
Cek 2: tekan `C` lagi — kamera menyusul dengan halus.
Cek 3: jalan ke ujung peta — penanda `TEPI DUNIA ▶` menyala, dan yang berhenti
adalah kamera, bukan pemain.

### 8. `versi-minimal.html`

Inti yang sama dalam 8 langkah. Tidak ada batas layar, tidak ada percepatan,
tidak ada kamera — karakter bisa keluar layar dan hilang. Itu memang
tujuannya.

Bandingkan dengan `game.js`. Perhatikan bahwa kode "produksi" sebenarnya cuma
inti ditambah penanganan kasus pinggir. Kasus pinggir itu bukan hiasan: itulah
yang membedakan demo dari game yang bisa dimainkan.

### 9. `tools/make-sprites.js`

Opsional. Hanya perlu kalau ingin mengganti tampilan karakter atau penasaran
bagaimana PNG bisa dibuat dari kode. Jalankan `node tools/make-sprites.js`
lalu muat ulang halaman.

Kalau merusak `assets/gala-sheet.png`, kembalikan dengan
`git checkout -- assets/gala-sheet.png`. Jangan menyalin ulang dari tempat
lain — versi di repo ini yang dipakai semua orang.

---

## Kunci dan panel

| Tombol | Fungsi |
|---|---|
| `←` / `A` | jalan ke kiri |
| `→` / `D` | jalan ke kanan |
| `C` | kamera ikut / diam |
| `F1` | sembunyikan / tampilkan panel HUD |
| Sentuh separuh kiri / kanan | jalan (untuk HP) |

Panel HUD:

| Baris | Artinya |
|---|---|
| **Dunia** | posisi pemain di koordinat dunia (0..2400) |
| **Kamera** | titik kiri jendela kamera (0..1440) |
| **Layar** | `Dunia - Kamera`, satu-satunya angka untuk menggambar (0..960) |
| **Kamera** | `AKTIF` atau `DIAM` |
| **FPS** | frame per detik |

Kalau **Layar** keluar dari 0..960, pemain sedang di luar layar. Itu persis
yang terjadi saat kamu menekan `C`.

---

## Lima percobaan setelah semuanya jalan

Yang membedakan "menyalin kode" dan "mengerti" ada di sini.

1. Tekan `C`. Kamera diam, pemain keluar layar. Bukti bahwa kamera dan pemain
   adalah dua entitas terpisah.
2. Ubah `DEADZONE_W` jadi `0`. Kamera gemetar tiap pemain bergerak. Ubah jadi
   `600`. Kamera terasa malas. Cari angka yang pas.
3. Ubah `SMOOTH` jadi `1000`. Kamera kaku menempel. Ubah jadi `1`. Kamera
   tertinggal seperti di lumpur.
4. Ubah pengali gedung jauh dari `0.3` jadi `1.0`. Semua lapisan bergerak sama
   cepat, kedalaman hilang total.
5. Hapus clamp pada kamera. Jalan ke ujung peta: muncul bidang kosong.

---

## Mengganti karakter dengan gambar sendiri

1. Spritesheet 8 frame berjajar, tiap frame **64×96**.
2. Simpan sebagai `assets/gala-sheet.png` (timpa).
3. Kalau ukuran frame berbeda, sesuaikan `CONFIG.FRAME_W` / `CONFIG.FRAME_H`
   dan `ANIMS`.
4. Karakter cukup menghadap satu arah (kanan). Arah kiri ditangani flip.

Logika gerak tidak perlu disentuh. Kalau sampai perlu, berarti data dan
tampilan masih tercampur.

Aturan spritesheet: ukuran tiap frame identik, posisi kaki sama tinggi di semua
frame. Kalau tidak, sprite melompat dan mengambang.

Sumber aset bebas: **kenney.nl** (domain publik), **itch.io** (saring free),
**OpenGameArt**. Untuk mengedit: **Aseprite** (berbayar) atau **LibreSprite**.

---

## Setelah selesai

1. **Lompat** — butuh `player.vy`, gravitasi, dan pengecekan tanah.
2. **Tabrakan** — daftar kotak penghalang, cek tiap frame.
3. **NPC** — tiru struktur `player`, tapi jangan baca input.
4. **Kamera vertikal** — kalau dunia juga lebih tinggi dari layar, ulangi
   rumus yang sama untuk `cam.y`.

---

## Padanan di engine lain

Konsepnya sama, hanya namanya berbeda. Yang **tidak bisa dihindari** di mana
pun: `deltaTime`, input berbasis status, dan pivot yang konsisten.

| Konsep di sini | GDevelop | Godot | Phaser 3 |
|---|---|---|---|
| `x += vx * dt` | behavior *Platformer* | `move_and_slide()` | `body.setVelocityX()` |
| `keys.left` | *Key is pressed* | `Input.is_action_pressed()` | `cursors.left.isDown` |
| `scale(-1,1)` | *Flip horizontally* | `flip_h = true` | `flipX = true` |
| `ANIMS` | animasi pada objek sprite | `AnimationPlayer` | `sprite.play('walk')` |
| `update(dt)` | event sheet tiap frame | `_physics_process(delta)` | `update(time, delta)` |
| `cam.x += (d-c) * f` | *Center on object* + *Smooth* | `Camera2D` + smoothing | `camera.startFollow()` |
| `parallax` | *Camera offset* per layer | `ParallaxBackground` | `tileSprite.tilePositionX` |

---

## Catatan

- Tidak ada library, tidak ada `npm install`, tidak ada build step. Buka,
  tulis, muat ulang.
- Semua yang kamu tulis bisa dihapus dan ditulis ulang. Tidak ada yang rusak
  permanen.
- Jawaban lengkap dipegang Azka, tidak ada di repo ini. Kalau kamu macet lebih
  dari satu jam di satu langkah, tanya — jangan menunggu sampai akhir.
