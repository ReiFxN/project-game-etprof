# JEJAK — Web Build

Build web yang bisa dimainkan langsung di browser, hasil port dari game GDevelop **JEJAK**
(export Electron 5.6.261) menuju HTML5/WebGL.

Tidak ada kode game yang ditulis ulang. Mesin GDevelop (GDJS) yang sudah ada di dalam
`app.asar` diekstrak, lalu **asetnya** yang dioptimasi agar layak diunduh lewat web.

---

## Menjalankan

Sajikan folder ini lewat server HTTP statis apa pun, misalnya dengan Node.js:

```bash
npx serve . -l 8080
```

atau dengan Python:

```bash
python -m http.server 8080
```

Lalu buka <http://localhost:8080/>.

> **Jangan** membuka `index.html` lewat `file://` - game memuat aset lewat `fetch`,
> yang diblokir protokol file. Harus lewat HTTP.

### Backend Laporan Dampak Lingkungan (opsional)

Game tetap bisa dimainkan penuh tanpa backend. Untuk mengaktifkan pencatatan
riwayat dan halaman **Laporan Dampak Lingkungan**, jalankan backend Express di
folder `backend/`. Backend mendukung dua database:

- **MySQL/MariaDB lokal** (default bila `DATABASE_URL` kosong)
- **PostgreSQL/Supabase** (aktif otomatis bila `DATABASE_URL` diisi)

#### Menjalankan lokal (MySQL/MariaDB)

```bash
cd backend
cp .env.example .env      # sesuaikan DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME
npm install
npm run migrate           # membuat database + 5 tabel
npm start                 # http://localhost:3000
```

Buka game lewat HTTP statis seperti biasa (misalnya port 8080). Klien API di
`menu/jejak-api.js` otomatis memakai host yang sama dengan port `3000` untuk
`localhost`/`127.0.0.1`. Untuk alamat lain, isi `window.JEJAK_API_BASE` atau
`<meta name="jejak-api-base" content="...">` sebelum `jejak-api.js` dimuat.

#### Menjalankan dengan Supabase (PostgreSQL)

1. Buat project di [supabase.com](https://supabase.com), lalu ambil connection
   string **Transaction pooler** (port `6543`) dari **Project Settings → Database**.
2. Isi `backend/.env`:
   ```env
   DATABASE_URL=postgresql://postgres.<project-ref>:<PASSWORD>@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
   CORS_ORIGIN=https://domain-frontend-kamu.vercel.app
   ```
3. Jalankan migrasi skema ke Supabase (membuat 5 tabel):
   ```bash
   cd backend
   npm run migrate
   ```
   Alternatif: salin isi `backend/src/schema.sql` ke **SQL Editor** Supabase lalu Run.
4. Uji:
   ```bash
   npm start
   # GET http://localhost:3000/api/health -> {"ok":true,...}
   ```
   `npm test` juga bisa dijalankan terhadap Supabase (55 pemeriksaan).

#### Deploy backend ke Vercel (Supabase)

Folder `backend/` sudah menyertakan entry point serverless:

- `backend/api/index.js` — mengekspor aplikasi Express
- `backend/vercel.json` — mengarahkan semua request ke fungsi `/api`

Langkah di Vercel:

1. **Add New Project** → pilih repo yang sama → **Root Directory** = `backend`.
2. Tambah Environment Variables:
   - `DATABASE_URL` = connection string Transaction pooler Supabase (port `6543`)
   - `CORS_ORIGIN` = `https://domain-frontend-kamu.vercel.app`
3. Deploy, lalu uji `https://backend-kamu.vercel.app/api/health`.
4. Di frontend (`index.html`, bagian `<head>`) tambahkan:
   ```html
   <meta name="jejak-api-base" content="https://backend-kamu.vercel.app">
   ```
   lalu push ulang agar Vercel frontend memakai backend tersebut.

Catatan keamanan: `backend/.env` tidak ikut ter-commit (gitignored); isi
kredensial hanya di dashboard Vercel. Jangan menaruh `service_role key` Supabase
di frontend.

- Semua pengiriman bersifat *fire-and-forget*: backend mati atau lambat tidak
  memblokir debat, pembangunan fasilitas, maupun ending (hanya `console.warn`).
- Identitas pemain anonim dibuat otomatis di `localStorage` (`jejak-player-id`),
  tanpa login. Menekan **Mulai Game** membuat sesi anonim baru.
- Hasil akhir disimpan sementara di `localStorage` (`jejak-hasil-akhir`) lalu
  dikirim ulang oleh halaman laporan bila pengiriman pertama gagal.

### Hosting statis

Folder ini bisa diunggah apa adanya ke Netlify, Vercel, Cloudflare Pages, GitHub Pages,
S3 + CloudFront, nginx, dan sejenisnya. Tidak butuh backend, tidak butuh header khusus
(tidak ada `SharedArrayBuffer`, jadi **COOP/COEP tidak diperlukan**).

Yang penting: server sebaiknya mengirim **gzip/brotli** untuk `.js` (ukuran JS turun
drastis saat dikirim).

---

## Apa yang dilakukannya

| Tahap | Hasil |
|---|---|
| Ekstrak `resources/app.asar` | 5.913 file, 1.124 MB |
| Gambar PNG/JPG → WebP (q82) | 880,0 MB → 148,1 MB |
| Audio → AAC/M4A (BGM 64 kbps, SFX 80 kbps) | 157,4 MB → 60,6 MB |
| Hapus file duplikat (hash identik) | −1.192 file, −49,7 MB |
| Teks (JS) di-gzip saat disajikan | 47 MB → 4,6 MB |
| **Total di disk** | **246,8 MB** |
| **Terunduh saat start** | **±6,5 MB** (531 request) |

> Angka tabel di atas adalah hasil optimasi port awal. Setelah pembersihan Tahap 1-6
> dan pembersihan aset/lagu lama (lihat *Aset dan pembersihan Tahap 6* di bawah),
> folder ini tinggal **±394 berkas / ±99 MB** dengan **131 resource game** (122 gambar,
> 4 font, 3 JSON dialog, 2 audio) + aset menu.

Aset tiap scene dimuat **on demand** (`sceneResourcesPreloading: "at-scene-load"`),
jadi halaman awal ringan dan scene lain menyusul saat dimainkan.

### Penyesuaian untuk build web

- Tombol **START** langsung masuk ke scene `Ingame Eksplor` (karakter bisa bergerak
  kiri/kanan), melewati `Bridging_Scene` dan `Cutscene` pembuka. Scene pembuka lama
  sudah dihapus pada Tahap 1-5; `code11.js` disesuaikan supaya `Newgame` memilih kota awal.
- Menu utama diganti desain **JEJAK** sebagai overlay HTML/CSS (lihat bagian
  di bawah). Scene `Main_Menu` asli tetap berjalan di belakang layar.
- Kota pertama hanya punya **papan kota dan Pak Rusdi**, warga pemberi quest
  pertama *"Cari tahu bagaimana sampah bisa mencemari sungai"*. Setelah quest
  diterima, pemain jalan ke kanan sampai pindah ke Bazar dan mengobrol dengan Pak
  Agus, Bang Remi, serta Rian (`0/3` → `3/3`), lalu **kembali ke Pak Rusdi untuk
  melapor**; baru setelah laporan itu layar memudar dan hari berganti ke hari 2
  dengan quest baru untuk tiga warga bazar lain, lalu hari 3 menutup cerita:
  Pak Rusdi menunggu di bazar dan dialog terima kasihnya membuka layar ending
  (lihat bagian *Warga pemberi quest di Siteba* dan *Ending hari 3*).
- Di jendela yang bukan 16:9, game tetap 1920×1080 dan dipusatkan dengan letterbox
  (bar hitam simetris), tidak diregangkan.
- Pertarungan kartu diganti **debat konfrontasi** bergaya Ace Attorney (lihat bagian
  di bawah). Scene tarung asli (`confront scene`) dan `Cutscene_Sukses` sudah dihapus
  pada Tahap 6 karena tidak pernah dimuat lagi.
- Telemetri GDevelop dimatikan lewat `game.enableMetrics(false)` di `index.html`.

---

## Menu Utama (desain JEJAK)

`menu/main-menu.js` + `menu/main-menu.css` menggambar ulang `Main_Menu` sesuai desain
Figma "JEJAK · Main menu", sebagai overlay HTML di atas canvas. Sprite asli tidak
diubah, jadi tidak perlu export ulang proyek GDevelop.

- Overlay otomatis tampil saat scene aktif bernama `Main_Menu`, dan hilang di scene lain.
- Tombol: **Mulai Game**, **Lanjutkan**, **Pengaturan**, **Tentang Game**, **Keluar**.
  `Campaign` tidak ada di desain, jadi dihapus.
- **Lanjutkan** hanya muncul kalau pemain pernah menyimpan. Sejak modul teman-teman
  digabungkan, simpanan punya dua lapis (lihat *Modul yang digabungkan: transisi dan
  simpanan*): slot `jejak-save:0..3` dan berkas asli `localStorage["GDJS_*"]`.
  Isinya memuat 59 kunci simpanan yang sama dengan tombol `Continue` bawaan, tetapi
  dipetakan lewat **nama variabel** — versi lama memakai nomor urut dan salah
  menaruh `Udah_Kelar_Tutorialnya` ke `Kelar_Tutorial_Angka`.
- **Mulai Game** memutar **cutscene pembuka** (lihat *Cutscene pembuka*) lebih dulu,
  baru setelah itu meniru `Newgame`: `Udah_Kelar_Tutorialnya` dan `Ending` direset,
  lalu `Location_Now` ditentukan dari `Sekarang_dimana` (lihat *Titik awal permainan*).
- **Lanjutkan** tidak menyentuh `Location_Now`; pemain melanjutkan persis di lokasi
  simpanannya, tanpa melewati cutscene pembuka.
- **Pengaturan**: slider volume menulis langsung ke `setGlobalVolume` (tidak disimpan),
  plus tombol layar penuh. `Esc` menutup panel.
- **Keluar** menghentikan render loop, mematikan audio, lalu menampilkan layar
  perpisahan dengan tombol **Main lagi** (memuat ulang halaman).
- Untuk pengujian, `window.__jejakMenu` menyediakan keadaan menu.

Catatan teknis penting:

- Perpindahan scene dari overlay memakai `SceneStack.replace(nama, false)`, **bukan**
  `gdjs.evtTools.runtimeScene.replaceScene()`. Fungsi terakhir hanya menitipkan
  permintaan lewat `requestChange()`, sedangkan `renderAndStep()` meresetnya di awal
  tiap frame — klik dari DOM selalu terhapus sebelum diproses.
- `clear: false` wajib. `clear: true` membuang aset dari memori dan scene berikutnya
  tampil hitam.
- Aset scene tujuan dimuat lebih dulu (`loadSceneAssets`). Kalau tidak, `SceneStack`
  memakai jalur async, `step()` mengembalikan `false` selama pemuatan, dan render loop
  berhenti permanen.
- Perpindahan menu → game memakai **tirai**, bukan fade yang langsung menyingkap:
  isi menu memudar ke latar `#050b14` (320 ms), scene diganti, lalu tirai baru dibuka
  setelah scene tujuan benar-benar sudah digambar (2 update `TimeManager` + jeda
  minimum 260 ms). Sebelumnya overlay hilang ±120 ms setelah `replace()`, jadi canvas
  yang masih menyimpan frame terakhir **menu bawaan GDevelop** (merah) sempat terlihat
  sebentar — itulah "gambar menu lama" yang muncul sebelum kota.
- Sebelum menyingkap tirai, isi kanvas diperiksa lewat `drawImage` + `getImageData`:
  latar baru dianggap siap kalau ketiga pita mendatar (atas/tengah/bawah) sudah
  berisi gambar (≥ 5 % piksel tidak gelap per pita). Tekstur panorama 8052 × 1080
  diunggah ke GPU bertahap, jadi pemeriksaan rata-rata saja sempat meloloskan keadaan
  setengah jadi — tirai terbuka dengan pita hitam di atas dan bawah. Ambang per pita
  dibuat rendah supaya scene yang memang gelap (layar About: pita bawah 14–44 %)
  tidak tertahan sampai jaring pengaman 20 detik.
- Aset kota **tidak** dipramuat saat menu tampil. Sempat dicoba (saat menu tampil,
  saat kursor menyentuh tombol, dan lewat `requestIdleCallback`), tetapi memuat 126
  aset termasuk panorama 8052 × 1080 selalu memblokir main thread dan membuat animasi
  hover menu tersendat. Karena itu pemuatan baru dimulai saat tombol ditekan:
  tombol dan navigasi meredup (`jm-memuat` + kursor tunggu) selama aset dimuat, lalu
  isi menu memudar ke latar gelap tepat sebelum scene diganti — jadi yang terlihat
  menu yang meredup sejenak, bukan layar kosong atau menu lama.

### Cutscene pembuka (sebelum hari 1)

`menu/opening.js` + `menu/opening.css` menampilkan cutscene pembuka **setelah pemain
menekan Mulai Game dan sebelum gameplay hari 1 dimulai**. Cutscene berjalan saat scene
GDevelop masih `Main_Menu` (tidak ada mekanik game yang berjalan), lalu setelah selesai
baru scene berganti ke `Ingame Eksplor`. Pemain yang memilih **Lanjutkan** tidak
melewati cutscene ini.

Alur lima scene (urutan dan naskah Scene 1-4 persis seperti naskah resmi; dialog Kepala
Desa di Scene 5 ditulis untuk menyampaikan misi pertama):

| # | Jenis | Latar | Isi |
| --- | --- | --- | --- |
| 1 | Teks layar hitam | — | 4 paragraf narasi tentang festival tahunan, Rangga menjadi volunteer, dan masalah sampah yang dianggap sepele |
| 2 | Gambar | `menu/assets/opening/01-rangga-menuju-festival.png` | Subtitle narator ("Hari ini, aku sedang dalam perjalanan...") lalu dialog Rangga ("Sepertinya persiapannya sudah hampir selesai...") |
| 3 | Gambar | `menu/assets/opening/02-sungai-tercemar.png` | Subtitle narator tentang sungai penuh sampah, lalu dua baris dialog Rangga ("...Hah? Sejak kapan..." / "Padahal festival akan segera dimulai.") |
| 4 | Teks layar hitam | — | 2 paragraf narasi ("Mungkin sebagian orang menganggap...") lalu monolog Rangga ("Apakah mereka tidak menyadari...") dengan label `RANGGA · MONOLOG` |
| 5 | Gambar | `menu/assets/opening/03-kepala-desa.png` | Dialog Kepala Desa dan Rangga: Kepala Desa meminta Rangga mencari tahu penyebab pencemaran sungai dan menemukan solusinya sebelum festival, lalu layar pudar ke gameplay |

Tampilan:

- Teks layar hitam tampil di tengah layar dengan fade in/out dan maju otomatis setelah
  jeda baca (bisa dipercepat dengan klik / Spasi / Enter / panah kanan).
- Scene gambar memakai **letterbox sinematik** buatan UI (bilah hitam atas 120 px dan
  bawah 150 px pada panggung desain 1920x1080). Gambar sumber (1672x941 / 1671x941)
  dipakai apa adanya lewat `object-fit: cover` sehingga rasionya tidak pernah melar,
  dan bilah hitam bawaan yang sudah menyatu di berkas gambar tertutup oleh letterbox UI.
  Tidak ada teks permanen yang ditempel ke berkas gambar: subtitle (`NARATOR`) dan
  dialog semuanya elemen HTML/CSS di atas gambar.
- Subtitle narator tampil di bilah bawah; dialog karakter memakai gelembung krem
  bergaris tinta dengan papan nama merah miring (gaya dialog game JEJAK), efek ketik
  per karakter, dan menunggu pemain untuk lanjut.
- Perpindahan antar-scene memudar ke hitam lalu memudar masuk lagi. Setelah scene
  terakhir, layar menghitam, aset kota dimuat di balik lapisan hitam, lalu lapisan
  cutscene memudar memperlihatkan gameplay yang sudah siap (memakai callback
  `pindahScene(nama, setelah)` di `menu/main-menu.js`).
- Kontrol: klik di mana saja / Spasi / Enter / panah kanan untuk lanjut atau
  menyelesaikan ketikan; tombol **Lewati ▸** di kanan atas atau `Esc` untuk melewati
  seluruh cutscene. Input ditahan selama cutscene agar tidak bocor ke kanvas.

Integrasi dengan menu utama (`menu/main-menu.js`):

- `mulaiGame()` membuat sesi laporan dampak baru, menyembunyikan menu, lalu memanggil
  `window.__jejakOpening.mulai({ onSelesai })`. Selama cutscene `diPembuka = true`
  sehingga `periksa()` tidak memunculkan kembali menu walau scene masih `Main_Menu`.
- `onSelesai` menjalankan reset permainan baru (`Udah_Kelar_Tutorialnya`, `Ending`,
  `__jejakPapan.reset`, `__jejakQuest.reset`, `__jejakSimpan.mulaiBaru`,
  `tentukanLokasi()`) lalu `pindahScene('Ingame Eksplor', setelah)`. Callback `setelah`
  memanggil `__jejakOpening.selesaiTransisi()` untuk memudarkan lapisan hitam.
- Kalau perpindahan scene gagal, lapisan cutscene dilepas (`batal()`) supaya pemain
  tidak terjebak layar hitam.
- Untuk pengujian/cadangan tersedia `__jejakMenu.mulaiLangsung()` yang langsung
  masuk ke kota tanpa cutscene (tidak dipakai tombol Mulai Game).
- API uji `window.__jejakOpening`: `mulai({onSelesai})`, `lewati()`, `maju()`,
  `aktif()`, `status()` (`scene`, `baris`, `fase`, `teks`, `ketikSelesai`,
  `transisi`, `sudahAkhir`), `skrip()`, `selesaiTransisi()`, `batal()`.

Berkas gambar cutscene adalah salinan langsung dari tiga ilustrasi yang diberikan
(`6fdd1cfa-….png`, `c26d49bb-….png`, `8c5ab0f7-….png`) dengan nama yang mudah dibaca:

```
menu/assets/opening/01-rangga-menuju-festival.png   (1672x941)
menu/assets/opening/02-sungai-tercemar.png          (1671x941)
menu/assets/opening/03-kepala-desa.png              (1672x941)
```

### Musik latar per suasana

`menu/musik.js` (dimuat di `index.html` sebelum `menu/main-menu.js`) memutar satu lagu
latar yang berganti mengikuti suasana permainan. Empat lagu yang diberikan pemilik
proyek disalin apa adanya (byte-identik, SHA-256 sama) ke `menu/assets/audio/`:

| Suasana | Berkas di repo | Durasi |
| --- | --- | --- |
| Menu utama (`Main_Menu`, panel Pengaturan, scene `About`, cutscene pembuka, dan tirai pemuatan kota) | `menu/assets/audio/musik-menu.mp3` (16,8 MB) | ±415 dtk |
| Keliling kota (`Ingame Eksplor`, termasuk peta Bazar; juga `Phase` dan `Ganti Hari`) | `menu/assets/audio/musik-kota.mp3` (5,0 MB) | ±168 dtk |
| Debat konfrontasi (overlay debat terbuka) | `menu/assets/audio/musik-debat.mp3` (2,9 MB) | ±70 dtk |
| Layar ending hari 3 **dan** Laporan Dampak Lingkungan | `menu/assets/audio/musik-akhir.mp3` (15,3 MB) | ±382 dtk |

Cara kerja:

- Modul memantau keadaan tiap 120 ms (`scene` aktif lewat `SceneStack`, overlay menu,
  cutscene pembuka, debat, ending, laporan) lalu memilih satu konteks dengan urutan
  prioritas: **ending/laporan > debat > jeda > menu/cutscene/About > kota**.
- Tiap lagu memakai elemen `<audio>` sendiri (`loop = true`), dibuat **malas** saat
  suasananya pertama kali dipakai (jadi membuka menu tidak mengunduh ketiga lagu lain).
  Berpindah suasana **memudarkan lagu lama sampai hening lalu menghentikannya** (fade
  out 380 ms, dikembalikan ke posisi 0), baru **lagu baru mulai dari volume 0 dan
  memudar masuk** ke volume penuh (620 ms) - lihat *Fade out lalu fade in*.
  Pengecualian: dari layar ending ke Laporan Dampak Lingkungan konteksnya tetap
  `akhir`, jadi lagu Undertale **berlanjut tanpa restart**; setelah laporan ditutup
  dan kembali ke menu, lagu menu memudar masuk seperti transisi lain.
- Scene `pause` tidak memakai trek JEJAK: musik kota **memudar keluar dulu** (380 ms)
  lalu **dijeda di posisinya** selama pause; keluar dari pause memudarkan musik kota
  masuk lagi dari posisi tadi. Laporan yang dibuka saat pause tetap memakai lagu
  ending.
- **Tidak ada lagi lagu/efek lama di proyek.** Semua panggilan `playSound`,
  `playSoundOnChannel`, `playMusicOnChannel`, `fadeMusicVolume`,
  `fadeSoundVolume`, `stopSoundOnChannel`, dan `stopMusicOnChannel` untuk lagu atau
  efek lama sudah dibuang dari `code4/8/9/11/13/15/26.js`, dan resource-nya dihapus
  dari `data.js` maupun disk. Efek suara yang tersisa hanya
  `klick-84928_XZxZHDkK.mp3` (klik UI) dan `langkah.ogg` (langkah Kevin).
- **Volume** mengikuti pengaturan Volume game yang sama dengan slider di panel
  Pengaturan (`gdjs.evtTools.sound.setGlobalVolume`, 0-100), dikalikan volume dasar
  `0.7` (jadi Volume 100% → 0.7; 40% → 0.28).
- **Autoplay browser**: bila `play()` ditolak sebelum ada interaksi (`NotAllowedError`),
  modul menandai `menungguGestur` dan mencoba lagi pada gestur pertama (klik, sentuh,
  atau tombol keyboard) - tanpa reload dan tanpa dianggap galat.
- API uji `window.__jejakMusik`: `status()` (`konteks`, `diinginkan`, `sasaran`,
  `menungguGestur`, `volumeGlobal`, `volumeDasar`, `fadeMs{keluar,masuk}`,
  `transisi{jenis,kunci,pending,durasi,awal}` atau `null`,
  `trek{menu,kota,debat,akhir}` dengan `file`, `dibuat`, `main`, `jeda`,
  `currentTime`, `duration`, `readyState`, `volume`, `loop`, `src`, `galat`),
  `konteks()`, `hitungKonteks()`, `daftar()`, `volume()`, `putarUlang()`.

### Fade out lalu fade in (perpindahan lagu)

Di dalam `menu/musik.js`, perpindahan antar trek tidak lagi memotong lagu secara
mendadak. Modul memakai mesin keadaan (`sasaran`, `transisi`) yang dimajukan lewat
`requestAnimationFrame` (dengan pengaman `tick()` 120 ms bila frame tertunda):

1. **Fade out** - lagu lama tetap berbunyi sambil volumenya turun linear dari volume
   saat itu ke 0 selama `FADE_KELUAR = 380` ms. Setelah mencapai 0, lagu lama
   di-`pause()`, `currentTime`-nya dikembalikan ke 0, dan volumenya direset.
2. **Fade in** - baru setelah itu lagu baru di-`play()` dari posisi 0 dengan volume 0,
   lalu naik linear sampai volume sasaran (`0.7 x Volume game / 100`) selama
   `FADE_MASUK = 620` ms. Tidak pernah ada dua trek latar berbunyi bersamaan.

- Saat konteks berganti ke `pause` (`sasaran = null`), trek kota memudar keluar dulu
  lalu **dijeda di posisinya** (bukan direset); selama jeda tidak ada penulisan volume
  ke trek kota. Keluar pause memulai lagi trek kota dari posisi tadi dengan fade in
  dari 0.
- Bila sasaran berubah kembali ke lagu lama di tengah fade out (mis. pause dibatalkan
  cepat), fade out dibatalkan dan volume naik lagi ke penuh tanpa memulai ulang lagu.
- Transisi ending -> Laporan Dampak tetap tanpa fade karena konteksnya tidak berubah
  (`akhir`).
- `status().transisi` melaporkan `jenis` (`'keluar'` / `'masuk'`), `kunci` trek,
  `pending` (sasaran), `durasi`, dan `awal`.

### Suara klik tombol menu

`menu/main-menu.js` memakai satu elemen `<audio data-suara="klik-menu">` berisi
`klick-84928_XZxZHDkK.mp3` yang dipakai ulang untuk semua tombol di dalam
`#jejak-menu`:

- Pendengar `click` fase *capture* di akar `#jejak-menu` memutar bunyi klik untuk
  setiap `BUTTON` yang aktif (tidak `disabled`): **Mulai Game**, **Lanjutkan**,
  **Pengaturan**, **Tentang Game**, **Keluar**, **Tutup**, **Aktifkan** (layar penuh),
  **Main lagi**, dan tombol **Kembali ke Menu** di halaman About (memanggil
  `__jejakMenu.putarKlik()` secara eksplisit).
- Setiap klik menghentikan bunyi sebelumnya (`pause()` + `currentTime = 0`) lalu
  memainkannya lagi, dengan volume `Volume game / 100` (mengikuti slider Pengaturan;
  berbeda dari musik latar yang memakai faktor dasar 0,7).
- Karena berbunyi di dalam gestur klik pengguna, bunyi klik tidak melanggar kebijakan
  autoplay browser dan tidak mengganggu mekanisme `menungguGestur` musik latar.
- API uji: `window.__jejakMenu.putarKlik()` dan `window.__jejakMenu.jumlahKlik()`
  (penghitung berapa kali bunyi klik diputar).

### Halaman Tentang Game (buatan sendiri)

Scene GDevelop `About` kini ditutupi overlay HTML buatan sendiri: `menu/about.js` +
`menu/about.css` + enam aset SVG orisinal di `menu/assets/about/` (`ilustrasi-kota-iklim.svg`,
`ikon-kesadaran.svg`, `ikon-iklim.svg`, `ikon-aksi.svg`, `lencana-kelompok-11.svg`,
`cap-jejak.svg`). Tidak ada lagi aset/visual About lama yang terlihat.

- `#jejak-about` (`z-index: 2147482990`, di atas kanvas dan di bawah overlay menu
  utama `3000` agar transisi tirai menu mulus) berlatar opak `#08101c` dan mengikuti
  persis kotak kanvas. Panggung desain 1920x1080 diskalakan proporsional ke ukuran
  kanvas, sehingga tidak ada bagian yang meluber.
- Isi: judul **Tentang Game**, pernyataan tujuan game
  *"Membangun kesadaran masyarakat tentang iklim di sekitarnya."*, penjelasan singkat
  peran cerita/debat/keputusan pemain, tiga kartu **Kesadaran / Iklim / Aksi**,
  ilustrasi kota iklim orisinal, dan kredit **"Dibuat oleh Kelompok 11"** di panel
  bawah.
- Tombol **Kembali ke Menu** dan tombol `Esc` kembali ke `Main_Menu`; overlay About
  baru ditutup setelah scene bukan `About` dan menu utama tampil lagi. Musik menu
  berlanjut tanpa restart/fade selama About.
- API uji `window.__jejakAbout`: `terbuka()`, `tampil()`, `sembunyi()`, `kembali()`,
  `status()` (`tujuan`, `kredit`, `adaTujuan`, `adaKredit`, `aset[{src,alt,dimuat}]`,
  `daftarAset`, `tombolKembali`).

### Titik awal permainan

`Newgame` bawaan (`eventsList64` di `code11.js`) selalu menaruh pemain **di dalam
rumah** — `Rumah_Padang` untuk Padang, `Rumah_Batusangkar` untuk Batusangkar — jadi
pemain harus keluar kamar dulu sebelum melihat kota. Sejak menu baru dipakai,
permainan baru langsung dimulai di kota:

| `Sekarang_dimana` | `Location_Now` |
| --- | --- |
| `Padang` | `Siteba` |
| `Batusangkar` | `Rambatan 1` |

Daftarnya ada di `KOTA_AWAL` (`menu/main-menu.js`); kota yang tidak dikenali jatuh ke
`KOTA_CADANGAN` (`Siteba`). `Rambatan 1` dipilih karena dari enam daerah Batusangkar
(Baringin, Lima Kaum, Padang Ganting, Pagaruyung, Pariangan, Rambatan) hanya Rambatan
yang latarnya tampil; lima sisanya hitam total **sejak build asli**, jadi bukan akibat
perubahan di sini.

### Latar kota pertama

Latar `Siteba` memakai gambar Figma "JEJAK · Latar kota tepi sungai" (node `18:2`),
sebuah panorama **8052×1080** yang dirangkai dari tiga lapisan Figma:

| Lapisan Figma | Node | Posisi | Ukuran |
| --- | --- | --- | --- |
| Panorama awal · Jembatan kota | `24:8` | x = 0 | 1920×1080 |
| Panorama lanjutan · Permukiman, pasar, taman | `24:7` | x = 1920 | 6132×1080 |
| Sampah terapung (4 SVG) | `20:2` | 490, 748 | 1184×134 |

Ketiganya disusun jadi satu `Siteba.webp` (kualitas 0.80, ± 672 KB). Bahan mentahnya
ada di `menu/assets/kota/` (`bagian-1-jembatan.png`, `bagian-2-lanjutan.png`,
`figma-panorama-penuh.png` sebagai acuan render utuh). Skrip penyusunnya tidak
disimpan di repo — kalau panorama di Figma berubah, ambil ulang ketiga lapisan lalu
komposit menurut tabel di atas.

- Ukuran panorama sengaja kembali ke 8052 px agar sama dengan lebar tampilan asli
  game, jadi tidak perlu menyentuh `data.js` maupun export ulang GDevelop.
- Menaruh lapisan di koordinat yang sama seperti Figma terbukti mulus: tidak ada garis
  sambungan di x = 1920 (lompatan warna terbesar justru di dalam gambar, x = 1855).
- Objek `Pohohon` (lapisan pohon) tetap ada tetapi **tertutup** latar baru — render
  dengan dan tanpa lapisan itu identik. Jangan dihapus: animasi `Pohohon` dipakai
  bersama semua lokasi lain (`Rambatan`, `Lima Kaum`, dst).
- Masker tabrakan `Front/Siteba` tidak diubah. Karakter berhenti di x ≈ 970 selama
  panorama masih bisa bergeser; setelah panorama mentok di `Right_Value`, batas kanan
  melebar ke 1690 (variabel scene `kasih_angka2` diubah event) — di situlah ujung peta
  dan perpindahan ke Bazar. Jadi panorama bagian lanjutan sekarang benar-benar
  terlihat, bukan sekadar cadangan.
- Gambar latar lain (`Event_Nongkrong`, `tutotrial`, dll.) tidak ikut diganti; scene
  lamanya sudah dihapus pada Tahap 1-5.
- Peta kedua (**Bazar**) memakai mekanisme yang sama dengan panorama 8052×1080 —
  lihat bagian *Peta kedua: Bazar*.

### GUI kota (HUD gameplay)

Selama pemain berada di kota (`Ingame Eksplor`), HUD bawaan GDevelop diganti oleh
overlay HTML `menu/game-hud.css` + `menu/game-hud.js` yang mengikuti frame Figma
"JEJAK · GUI gameplay" (`27:2`, 1920×1080):

| Bagian | Node | Posisi | Isi |
| --- | --- | --- | --- |
| Indikator hari | `27:25` | 827, 39 · 266×91 | plakat diagonal merah-krem, "DAY", nomor hari |
| Quest | `27:35` | 47, 118 · 398×98 | ikon tanda seru, "QUEST", teks quest aktif |
| Aksi latihan debat | `27:49` | 47, 231 · 398×98 | ikon balon debat, "LATIHAN DEBAT", panah |

Asetnya SVG asli dari Figma di `menu/assets/gui/`, plus font Anton 400 dan
Inter 600 (`anton-400.woff2`, `inter-600.woff2`). `acuan-gui.png` adalah render
acuan frame itu untuk pembanding visual.

- **Objek bawaan yang disembunyikan** (scene lain tetap utuh): `Container_Tanggal`,
  `Hari`, `Phaserrrr`, `Lokasi`, `Kota` (plakat SITEBA · DAY-1 · PAGI).
- **Fitur STATISTIK, PETA, tombol PROGRESS, obrolan `F` lama, dan tooltip
  "Tekan M untuk membuka Maps." (ikon `protips`) sudah dihapus dari proyek**,
  bukan sekadar disembunyikan — lihat bagian *Fitur yang dihapus*.
- **Nomor hari dibaca hidup** dari objek teks `Hari` (`"DAY-1"` → `01`). Fase hari
  (`PAGI`/`SIANG`/`MALAM`) tidak ada di desain Figma, jadi tidak ditampilkan;
  matikan/nyalakan lewat `TAMPILKAN_FASE` di `menu/game-hud.js`.
- **Tombol tidak memanggil event GDevelop langsung** (event-nya tidak diekspor
  sebagai fungsi publik). Yang dipakai: klik sintetis ke kanvas tepat di tengah
  plakat aslinya. Hanya tombol LATIHAN DEBAT yang diklik, sasarannya
  `Pilihan_tigha` — plakat itu dibuat `setOpacity(0)` (bukan `hide()`) supaya
  gambarnya hilang tetapi tetap bisa diklik, sehingga dialog TOLAK/IKUT berjalan
  seperti biasa. Klik mengembalikan plakat ke posisi awal dulu, karena Tween
  menggesernya ±10 px setiap kali ditekan.
- **Plakat QUEST bisa diklik.** Klik plakat membuka panel **DETAIL QUEST** di
  bawahnya: judul quest, objektif berjalan, dan status tiap warga tahap ini
  (*Belum* / *Sudah* / *Gagal*) plus sisa warga yang harus dicari. Panel hanya
  informasi (game tidak dipause), ditutup lewat tombol ×, `Esc`, atau klik di
  luar panel. Kursor yang terlihat di sini adalah kursor asli browser (lihat
  *Kursor* di bagian Catatan teknis).
- Saat dialog game terbuka (`Pesan_kesan`, `Ikut_mini`, `Tolak_mini`, atau
  `dialognya_dialog` milik dialog bawaan), HUD diredupkan — plakat quest dan
  tombol aksi menyelinap keluar karena letterbox menutupi sudut kiri atas - dan
  tombolnya tidak bisa diklik. Begitu scene berganti, semua objek asli
  dikembalikan ke keadaan semula dan overlay hilang.
- Posisi dan skala mengikuti `getBoundingClientRect()` kanvas, jadi HUD tetap pas
  walau jendela bukan 1920×1080.
- Untuk pengujian: `window.__jejakHUD.tampil()`, `.angkaHari()`, `.fase()`,
  `.klikLatihan()`, `.koin()`.

### Papan Kota (bangun fasilitas dengan koin)

Di kota pertama (Siteba) berdiri papan pengumuman. Saat Kevin mendekat, muncul
petunjuk **E · BUKA PAPAN**; tekan `E` atau klik papannya untuk membuka panel
**BANGUN KOTA**. Ada tiga pilihan, semuanya dibeli dengan koin:

| Fasilitas | Harga | Ikon |
| --- | --- | --- |
| Papan Larangan | 20 koin | rambu larangan |
| Pembersihan Daur Ulang | 40 koin | tong sampah daur ulang |
| Tempat Pembuangan Baru | 60 koin | kontainer sampah |

**Koin hanya didapat dari menang debat cerita** (`Real`/`Tutorial`) — 20 koin per
kemenangan, ditambahkan di `showResult()` (`debate.js`) dan disebut di teks hasil
("+20 koin untuk membangun kota"). Debat **Simulasi** — yaitu tombol LATIHAN DEBAT
di HUD — sengaja **tidak** memberi koin, karena bisa diulang tanpa batas dan akan
jadi tambang koin. Saldo tampil di HUD kota, di samping plakat hari.

Berkas: `menu/kota-papan.js` (logika) dan `menu/kota-papan.css` (tampilan).

- **Papan digambar sebagai overlay HTML** di atas kanvas. Kamera kota tidak
  bergeser; yang bergeser adalah panorama (`Front`), jadi posisi papan dihitung dari
  `PAPAN_X + Front.x` dan baru setelah itu diproyeksikan lewat
  `gdjs.evtTools.camera`. Tanpa itu papan terlihat menempel di layar saat kota
  berjalan.
- **Posisinya disegarkan tiap frame, bukan tiap pemeriksaan 180 ms.** Pemeriksaan
  keadaan (dekat/jauh, tombol, kelas) tetap 180 ms, tetapi posisi ditulis di kait
  `RuntimeScene.prototype.renderAndStep` sesudah game menggambar frame itu — jadi
  papan bergerak pada frame yang sama dengan panorama. Geserannya memakai
  `transform: translate(...) scale(...)` (bukan `left`/`top`) dengan
  `will-change: transform`, sehingga hanya compositor yang bekerja dan tidak ada
  layout ulang 60 kali per detik. Sebelumnya papan melompat tiap 180 ms dan
  terlihat "patah-patah" dibanding NPC di peta kedua.
- **Lokasi papan** diatur oleh `PAPAN_X`/`PAPAN_Y` (700, 1080 di piksel desain) dan
  `LOKASI_PAPAN` (`['Siteba']`). Tambahkan nama lokasi lain di daftar itu kalau papan
  mau ikut muncul di kota lain. X 700 dipilih supaya papan sudah terlihat dan dalam
  jangkauan (`JANGKAUAN` 320 px) tepat saat pemain baru muncul di Siteba (x 970).
- **Panel mempause game** selama terbuka (Kevin berhenti berjalan) dan melepas pause
  hanya kalau panel itu yang mempause. Tutup dengan `Esc`, `E`, tombol TUTUP, atau
  klik latar gelap.
- **`Esc`/`E` yang dipakai panel tidak "bocor" ke game.** Di kota, `Esc` membuka menu
  jeda dan `E` memulai dialog NPC; keduanya dipicu oleh *tombol dilepas*. Karena itu
  catatan pelepasan tombol tersebut dihapus setelah listener game selesai, sehingga
  menutup panel dengan `Esc` tidak ikut membuka menu jeda dan menutup dengan `E`
  tidak memicu dialog. Pelepasannya tetap tercatat, jadi tombol tidak tertinggal
  dalam keadaan tertekan.
- **Tersimpan di `localStorage`** dengan kunci `jejak-papan-v1`
  (`{ v, koin, dibangun }`), jadi koin dan bangunan bertahan setelah halaman dimuat
  ulang. **Mulai Game mereset** koin dan seluruh bangunan; Lanjutkan tidak.
- Papan dibuat sedikit tembus pandang (`kp-belakang`) saat Kevin berjalan tepat di
  belakangnya, karena overlay HTML selalu di atas kanvas.
- **Kursor native di atas papan/panel.** Kursor gambar bawaan game sudah dihapus;
  yang dipakai selalu kursor asli browser, jadi tidak ada lagi kursor yang
  "tenggelam" di bawah overlay HTML maupun perawatan sembunyikan/pulihkan
  `cursor` saat pointer berada di papan atau panel. `window.__jejakPapan` tidak
  lagi menyimpan keadaan kursor.
- **Bangunan tampil sebagai slot berwarna di papan**, bukan objek baru di dunia.
  Menambah sprite ke dalam scene butuh berkas proyek GDevelop, yang tidak ada di
  mesin ini; jadi hasil pembangunan ditandai di papan (slot menyala + centang) dan
  di kartu panel ("SUDAH DIBANGUN").
- Untuk pengujian: `window.__jejakPapan.koin()`, `.dibangun()`, `.daftar()`,
  `.tambahKoin(n)`, `.bangun(kunci)`, `.reset()`, `.buka()`, `.tutup()`,
  `.terbuka()`, `.dekat()`, `.tampil()`, `.koinMenang()`.

### Peta kedua: Bazar

Selain Siteba, ada satu peta lagi: **Bazar**, memakai latar Figma "JEJAK · Latar
bazar festival" (node `30:2`, panorama 8052×1080). Perpindahan terjadi dengan
**berjalan**, tanpa tombol apa pun:

- di Siteba, jalan terus ke kanan sampai panorama kota mentok dan Kevin sampai di
  tepi kanan layar → muncul petunjuk *"Jalan terus ke Bazar"* → pindah ke Bazar;
- di Bazar, jalan terus ke kiri sampai tepi kiri → muncul petunjuk
  *"Balik ke Siteba"* → kembali ke Siteba di ujung kanan.

Perpindahan ditutup tirai gelap ±200 ms supaya tidak terasa melompat, memakai
`fitur/pindah-scene/transisi.js` (logika modul `scene-save` milik teman-teman) yang juga menolak
permintaan kedua selama tirai masih berjalan. Setelah pindah, pemain muncul di sisi
seberang (masuk Bazar di tepi kiri, balik ke Siteba di tepi kanan), jadi arah jalan
tidak terputus.

Berkas: `fitur/pindah-scene/peta-dua.js` (logika), `fitur/pindah-scene/peta-dua.css` (tirai + petunjuk), dan
`fitur/pindah-scene/transisi.js` (urutan buka-tutup tirai).

- **Tidak ada scene baru.** Seluruh kota adalah satu layout `Ingame Eksplor`, dan
  latar kotanya dipilih lewat animasi objek `Front`/`Black`/`Pohohon` yang namanya
  sama dengan `Location_Now`. Animasi `Bazar` **dibuat saat runtime** dengan
  menambahkan satu `gdjs.SpriteAnimation` ke animator `Front` (teksturnya dari
  `menu/assets/kota/bazar.webp`), karena menambah animasi permanen berarti
  menyunting `data.js` — berkas 9,6 MB satu baris yang tidak boleh di-`JSON.stringify`.
- **Gambar bazar dimuat belakangan**, bukan saat menu tampil: baru diunduh ketika
  pemain mendekati ujung kanan Siteba (sisa geser < 1500 px) atau saat "Lanjutkan"
  membuka simpanan yang terakhir berada di Bazar. Menu utama tetap ringan.
- **Lapisan `Black` (midground) dan `Pohohon` (pepohonan) disembunyikan di Bazar**
  karena keduanya bagian panorama Siteba; keduanya ditampilkan lagi begitu pemain
  kembali. Pengecekannya dilakukan tiap 120 ms dan diulang saat scene dibuat ulang
  (mis. "Lanjutkan"), jadi peta kedua tetap benar walau `Location_Now` sudah
  `Bazar` sebelum scene sempat berjalan.
- **NPC legacy sudah dihapus.** Galih dan Arum (NPC debat lama) beserta 11 NPC lama
  lain dan objek `*_Bust`/`Muka_*`-nya dicabut dari `Ingame Eksplor` pada Tahap 6.
  `peta-dua.js` dan `code4.js` tetap aman karena memakai array/loop yang mengembalikan
  daftar kosong. Yang tampil di kota/Bazar sekarang hanya NPC quest `NPQuest`
  (dibuat runtime oleh `menu/npc-quest.js`).
- **Balon obrolan kerumunan ikut dihapus.** `code4.js` dulu memunculkan balon
  *"numpang lewat, mas/mba"* (`Nama_enpisi`, `Pesan_kesan_enpisi`,
  `numpang_lewat_mas_mba`) di atas NPC terdekat. Karena kerumunannya sudah tidak
  ada, instans ketiga objek balon itu juga dicabut dari `Ingame Eksplor`. Kode
  `code4.js` tidak disentuh: semua bloknya sudah menjaga diri dengan
  `.length === 0`, jadi tetap aman tanpa instans.
- **Geseran panorama** memakai mekanisme asli `code4.js`: variabel scene nomor 4
  (`Right_Value`) = posisi paling kiri `Front`. Nilainya `-5940` sama seperti
  Siteba karena kedua panorama sama-sama 8052 px.
- **Bahan panoramanya** diekspor dari Figma (`30:2`) dua kali lipat
  (`menu/assets/kota/bazar-2x.png`, 16104×2160) lalu diturunkan ke 8052×1080 dan
  disimpan sebagai `menu/assets/kota/bazar.webp` (kualitas 0.86, ± 1 MB). Ekspor
  skala 1 ternyata hanya 4096×550, jadi tidak dipakai.
- **Papan Kota hanya ada di Siteba** (`LOKASI_PAPAN`), jadi otomatis tidak muncul
  di Bazar.
- Nama lokasi di HUD ikut berubah karena plakatnya membaca `Location_Now`.
- Untuk pengujian: `window.__jejakPeta.lokasi()`, `.siap()`, `.posisi()`,
  `.animasiAda()`, `.petunjuk()`, `.muat()`, `.ke('Bazar'|'Siteba')`, `.tepi()`.

### Warga pemberi quest di Siteba

Kota pertama hanya berisi **papan kota dan satu warga**: Pak Rusdi, pemberi quest
pertama. Orang-orang yang harus ditanya tinggal di peta kedua (Bazar). Berkas:
`menu/npc-quest.js` (logika + pil/toast), `menu/npc-quest.css` (pil + toast),
`menu/dialog-bawaan.js` (penggerak dialog bawaan game), dan `fitur/gameplay-debat/debat-warga.js`
(isi debat tiap warga).

| Warga | Peta | Posisi panorama | Peran |
| --- | --- | --- | --- |
| **Pak Rusdi** | Siteba → Bazar | 1400 (Siteba), 2600 (Bazar) | pemberi quest (tahap 1 & 2), penutup di Bazar (tahap 3) |
| Pak Agus | Bazar | 520 | saksi hari 1 |
| Bang Remi | Bazar | 2000 | saksi hari 1 |
| Rian | Bazar | 3000 | pedagang bazar, saksi hari 1 |
| Tatang | Bazar | 520 | pemuda karang taruna, saksi hari 2 |
| Mamak Mamak | Bazar | 2000 | warga bazar (penjual kue), saksi hari 2 |
| Ilham | Bazar | 3000 | panitia Festival Siteba, saksi hari 2 |

- **Quest tahap 1:** *"Cari tahu bagaimana sampah bisa mencemari sungai"* dengan
  objektif *"Bicara dengan orang sekitar 0/3"*. Angkanya naik setiap kali pemain
  selesai mengobrol dengan Pak Agus, Bang Remi, dan Rian (tiga orang berbeda).
  Setelah menerima quest, pemain harus **jalan terus ke kanan sampai pindah ke
  Bazar** — Pak Rusdi menyebutkan itu di baris terakhir dialognya.
- **3/3 belum menyelesaikan quest.** Setelah warga terakhir diajak bicara, plakat
  HUD berganti jadi *"Kembali ke Pak Rusdi"* dengan objektif *"Lapor ke Pak Rusdi di
  Siteba"* dan pil di atas kepala Pak Rusdi berubah jadi *"F Lapor"*. Baru setelah
  pemain kembali ke Siteba dan membaca dialog laporan, layar memudar hitam,
  variabel global `Day` diganti ke **2**, lalu muncul toast **QUEST BARU**:
  tahap 2 dimulai dengan judul *"Cari cara warga bazar mengurangi sampah"* dan
  penghitung baru `0/3` untuk **Tatang, Mamak Mamak, dan Ilham** (tiga warga bazar yang
  berbeda, posisi sama: 520 / 2000 / 3000). Tahap 2 punya alur yang sama: lapor
  lagi ke Pak Rusdi, lalu hari berganti ke **3**.
- **Quest tahap 3 adalah penutup.** Hari 3 tidak menambah warga baru: entri ketiga
  `TAHAP` berisi `jumlah: 0` dan `akhir: true`, jadi plakat HUD langsung berbunyi
  *"Temui Pak Rusdi di bazar festival"* dengan objektif *"Cari Pak Rusdi di Bazar"*
  dan penghitung `n/3` disembunyikan. Pak Rusdi **pindah** ke Bazar (x 2600) pada
  tahap ini; di Siteba ia tidak ada sama sekali. Dialognya (lima baris) berterima
  kasih karena pemain sudah membangun kesadaran warga soal sampah, sungai, air, dan
  udara, sehingga festival berjalan lancar. Baris terakhir dialog itu **tidak**
  membuka debat: menutup dialog langsung membuka layar **ending** (lihat *Ending
  hari 3*), dan hari tidak berganti lagi.
- **Mendekat lalu tekan `F`.** Saat jarak Kevin–warga ≤ 200 px muncul petunjuk
  *"F Bicara"* di atas kepala warga; pil itu **bisa diklik** dan `F` juga membuka
  dialog. `F`/`Spasi`/`Enter`/klik melanjutkan baris, `Esc` membatalkan percakapan
  (tidak memberi quest). Quest baru diberikan setelah baris terakhir dibaca,
  ditandai toast **QUEST BARU**.
- **Dialognya dialog bawaan game, bukan kotak HTML.** Warga memakai objek dialog
  asli GDevelop — letterbox atas/bawah, gelembung teks, papan nama + profesi, dan
  potret *bust* yang meluncur masuk — persis seperti dialog **Galih – Tukang
  Fotokopi** di kota pertama. `menu/dialog-bawaan.js` yang menjalankan animasinya
  (Tween milik game tetap butuh loop berjalan, jadi game **tidak** dipause; jalan
  kaki Kevin ditahan lewat variabel scene indeks 8). Teks diketik bertahap;
  `F`/`Spasi`/`Enter`/`E`/klik menyelesaikan ketikan lalu maju baris, `Esc`
  menutup. Selama dialog terbuka semua tombol itu ditelan di fase *capture*,
  supaya `Esc` tidak sampai ke `InputManager` game dan membuka scene `pause`.
  **Klik mouse juga ditelan.** Game punya event bawaannya sendiri yang menutup
  dialog begitu tombol kiri dilepas saat gelembung teks terbuka (kondisi
  `Taks_teks_tuks_container.getY() == 69`); event itu tidak tahu dialog ini
  dijalankan modul kita, jadi tanpa penelanan `mousedown`/`mouseup` di kanvas
  satu klik kiri sudah cukup untuk meruntuhkan letterbox dan papan nama di
  tengah percakapan. Penelanannya sekaligus mengosongkan
  `_pressedMouseButtons`/`_releasedMouseButtons` milik `InputManager`.
  Sebagai jaring pengaman, modul juga memeriksa keadaan objek dialog empat kali
  per detik: kalau gelembung ternyata sudah kembali ke posisi tutupnya di luar
  kendali modul (misalnya karena event cerita lain), status dialog ditutup
  paksa — pil **F Bicara** hidup lagi dan percakapan bisa dimulai ulang, alih-alih
  pemain terjebak di layar tanpa dialog.
- **Tiap warga punya gambar dan potretnya sendiri.** Sprite kota memakai objek
  `NPQuest` (satu animasi per warga, berkas `npc-<id>.png`, mis. `npc-rusdi.png`),
  potret dialog memakai objek `NPQuest_Bust` (berkas `potret-<id>.png`, mis.
  `potret-rusdi.png`) dengan kanvas 1080 x 1920 dan titik duduk tengah-bawah yang
  sama seperti potret warga cerita (`NPC_Bust`), jadi ukuran kepala dan
  posisinya cocok dengan potret Galih. Potretnya dipotong dada sampai tengah
  paha, tidak seluruh badan, supaya tidak membesar melebihi potret warga lain.
  Layar debat memakai berkas terpisah `debat-<id>.png` (kanvas 1920 x 1080,
  warga di kanan bawah) karena layar debat memakai `object-fit: cover`, sehingga
  potret tegak akan terpotong kepalanya. Semua sprite kota ditampilkan setinggi
  330 px (sedikit lebih tinggi dari Kevin), berapa pun ukuran berkas aslinya, lewat
  `aturSkala()`. Berkas
  sumbernya dirapikan lebih dulu: latar transparan dipangkas, lalu sprite
  disimpan 620 px, potret 1800 px, dan gambar debat 1040 px, semuanya dalam palet
  256 warna.
- **Karakter pemain memakai lembar sprite baru.** Animasi `Idle` dan `Walk` objek
  Kevin disusun ulang dari `Chibi_Student_Walking_Cycle_Sprite_Sheet.png` (8 pose
  jalan). Tiap pose dipangkas transparannya lalu ditempel di kanvas lama
  (`Walk` 254 x 640, `Idle` 182 x 634) dengan kaki di garis yang sama, sehingga
  origin, collision mask, dan skala objek tidak berubah. Potret pemain di layar
  debat (kiri, semua tipe debat) memakai
  `Anime_Boy_in_Glasses_with_School_Uniform.png`, digambar pada kanvas
  1920 x 1080 dengan bahu terpotong tepi kiri seperti potret lawan.
- **Papan profesi dikecilkan agar muat satu baris.** Objek `profil_karakter`
  hanya selebar 467 px dan memakai *word wrap*, sehingga profesi panjang seperti
  *"Bang Remi - Petugas Kebersihan"* dulu terlipat dua baris dan hurufnya meluber
  keluar papan. `tulisProfil()` mematikan wrapping, mengukur lebar teks, lalu
  mengecilkan `characterSize` sampai muat (batas bawah 18 px). Saat dialog
  ditutup ukuran dan wrapping bawaan dikembalikan, jadi dialog cerita yang
  memakai objek yang sama tidak ikut berubah.
- **Percakapan bisa dua arah.** Baris dialog boleh berupa teks biasa (warga yang
  bicara) atau objek `{ siapa, teks }`: `siapa: 'gala'` memakai papan nama
  **Kevin – Pemuda Siteba** dan memindahkan potret warga keluar layar, sedangkan
  `narasi` menyembunyikan papan nama (potret warga tetap masuk). Dialog **Pak
  Agus**, **Bang Remi**, dan **Rian** memakai bentuk ini (15, 15, dan 16 baris
  bergantian antara warga dan Kevin, dengan satu baris narasi sebelum baris
  terakhir), ditutup kalimat ajakan berdebat, dan lima ronde debatnya menyambung
  percakapan itu (tuntutan bukti yang bisa diukur warga, bukan janji). Trio hari 2
  (**Tatang** – pemuda karang taruna, **Mamak Mamak** – warga penjual kue,
  **Ilham** – panitia festival) memakai bentuk dua arah yang sama, tujuh sampai
  delapan baris per warga, dan baris terakhirnya juga langsung masuk debat.
- **Baris terakhir dialog saksi langsung masuk debat.** Tiap warga membuka
  **debat warga** (`fitur/gameplay-debat/debat-warga.js`, tipe `Warga`) begitu dialognya selesai —
  debat ini mencatat `1/3`, `2/3`, `3/3`, tetapi **tidak** mengubah babak cerita,
  hari, atau lokasi. Bicara lagi dengan warga yang sudah didengar hanya
  menampilkan satu baris pengingat, tanpa membuka debat ulang.
- **Debat warga yang gagal tidak bisa diulang.** Hasil gagal hanya punya tombol
  **LANJUT BERJALAN** (tidak ada `COBA LAGI`); overlay ditutup dan pemain kembali
  berjalan. Warga itu tetap dihitung untuk objektif, tetapi tidak bisa diajak
  bicara lagi (pil `F` tidak muncul, `F` diabaikan) dan tidak pernah membuka debat
  kedua. Koinnya **sebagian**, dihitung dari jumlah jawaban tepat dibanding jumlah
  ronde yang benar-benar dijawab: 1 dari 4 jawaban tepat = 5 koin (seperempat dari
  20). Debat yang menang tetap memberi 20 koin penuh.
- **Teks HUD** mengikuti keadaan quest: *"Cari warga yang butuh bantuan"* (belum
  diterima) → judul tahap + penghitung `0/3`…`3/3` → *"Kembali ke Pak Rusdi"* +
  *"Lapor ke Pak Rusdi di Siteba"* (3/3, belum lapor) → judul tahap berikutnya.
- **Warga dibuat saat runtime**, bukan instance baru di `data.js`: objek
  `NPQuest` (satu animasi per warga) di-`createObject`, animasinya dipilih sesuai
  id warga, lalu diskalakan supaya setinggi 330 px. Posisinya dihitung dari
  `x panorama + Front.x`, sama seperti papan, jadi ikut bergeser bersama panorama.
  Tiap peta hanya berisi warganya sendiri: pindah peta membuang instance lama dan
  membuat yang baru, jadi Pak Rusdi tidak pernah ikut ke Bazar dan sebaliknya.
- **Warga selalu tergambar di belakang Kevin.** `createObject` menaruh instance baru
  di layer dasar (`""`) dengan z-order 0, dan layer dasar digambar *sesudah*
  `Ter Karakter` — jadi warga sempat menutupi Kevin. Sekarang setiap warga
  dipindah ke layer Kevin sendiri (`Ter Karakter`) dan diberi z-order
  `Kevin.z − 1`, lalu urutannya disegarkan tiap frame (kedua setter langsung
  berhenti kalau nilainya sama, jadi tidak ada biaya render). Hasilnya, saat Kevin
  berdiri menimpa warga, Kevin yang tampak di depan.
- **Kursor native di mana-mana.** Objek global `cursor` beserta kelima instance-nya
  sudah dibuang dari `data.js` dan `hideCursor`/`showCursor` di-override menjadi
  no-op di `index.html`, jadi kanvas tidak pernah menyembunyikan kursor asli dan
  tidak ada lagi kursor gambar yang hilang di balik pil/dialog. Modul
  `menu/npc-quest.js` mempertahankan `kursorGame()` (sekarang selalu `false`) dan
  `kursorAktif` (`false`) hanya untuk kompatibilitas pengujian.
- **Ikut panorama tiap frame, bukan tiap pemeriksaan.** Panorama bergeser 60 kali
  per detik, sedangkan pemeriksaan keadaan hanya 120 ms sekali; kalau posisi warga
  ikut dihitung di situ, warga (dan pil "F Bicara"-nya) melompat beberapa piksel
  setiap kali pemeriksaan jalan — terlihat patah-patah dibanding NPC di peta kedua.
  Karena itu posisinya diperbarui di kait `RuntimeScene.prototype.renderAndStep`
  (sesudah game menggambar frame itu), bukan lewat `requestAnimationFrame` sendiri:
  callback rAF milik kita terdaftar lebih dulu, sehingga warga selalu tertinggal
  satu frame dari panorama (terukur 40 px saat berjalan). Papan Kota memakai kait
  yang sama dan menggeser dirinya lewat `transform` (bukan `left`/`top`) supaya
  tidak memicu layout ulang.
- **Prompt `F` bawaan game sudah tidak ada.** Prompt `Prezz_F`, pita
  `Sekilas_Ingfo`, dan `lu_kata_lucu_begitu` (obrolan `F` lama) sudah dihapus dari
  `data.js`, jadi tidak ada lagi teks bawaan yang perlu ditahan atau bertumpuk
  dengan pil *"F Bicara"* buatan kita. Yang tersisa hanya pil itu, yang membuka
  dialog bawaan lewat `menu/dialog-bawaan.js`. Fungsi uji lama tetap ada tetapi
  selalu bernilai netral: `promptBawaan()` = `false`, `promptTerkunci()` = `0`,
  `lepasPromptUji()` = `0`.
- **`Esc`/`F` yang ditelan tidak "hidup lagi" saat pindah peta.** Game mencatat
  tombol yang kita telan di `InputManager`, dan `releaseAllPressedKeys()` (dipanggil
  `peta-dua.js` saat berpindah peta) akan mengubah catatan itu menjadi *tombol
  dilepas* — akibatnya event `Esc` milik `code4.js` membuka scene `pause` di atas
  kota. Karena itu tombol yang ditelan dihapus dari `_pressedKeys`,
  `_justPressedKeys`, dan `_releasedKeys` (bukan hanya `_releasedKeys` seperti
  sebelumnya). Perbaikan yang sama dipakai Papan Kota.
- **Tersimpan di `localStorage`** dengan kunci `jejak-quest-v1`
  (`{ v: 4, tahap, diterima, selesai, bicara: {...}, gagal: {...},
  riwayat: { id: { benar, jawab, ronde } } }`). `riwayat` menyimpan hasil debat
  tiap warga untuk nilai ending dan **tidak** ikut dikosongkan saat tahap berganti
  — hanya **Mulai Game** yang mereset quest (tahap 1, daftar bicara/gagal/riwayat
  kosong); Lanjutkan tidak.
- Untuk pengujian: `window.__jejakQuest.diterima()`, `.selesai()`, `.teks()`,
  `.objektif()`, `.hitung()`, `.progres()`, `.detail()`, `.siapLapor()`, `.tahap()`,
  `.totalTahap()`, `.totalWarga()`, `.akhir()`, `.riwayatDebat()`, `.bukaEnding()`,
  `.muatUlang()`, `.gagal()`, `.reset()`, `.dialog()`, `.baris()`,
  `.indeks()`, `.dekat()`, `.buka()`, `.maju()`, `.tutup()`, `.bicara(id)`,
  `.posisiNpc()`, `.posisiTokoh(id)`, `.jumlahTokoh()`, `.petunjuk()`,
  `.petunjukSiapa()`, `.tirai()`, `.gantiHari()`, `.kursorGame()`, `.debug()`,
  `.toast()`, `.promptBawaan()`, `.promptTerkunci()`, `.lepasPromptUji()`, serta
  keadaan dialog bawaan `.layar()`, `.teksDialog()`, `.potret()`, `.penuh()`,
  `.debat()`.


### Modul yang digabungkan: transisi dan simpanan

Dua modul latihan dari teman-teman digabungkan ke game. Yang diambil **logikanya**,
bukan halamannya — kedua modul itu demo mandiri (kanvas 960 px untuk jalan-karakter,
tiga `div` bertumpuk untuk scene-save), sedangkan game ini berjalan di atas mesin
GDevelop dengan scene asli. Menyalin tampilannya berarti membuang cerita, debat, HUD,
Papan Kota, dan Bazar.

| Modul asal | Yang dipakai | Berkas di game |
| --- | --- | --- |
| `scene-save/transisi.js` | tirai tutup → kerja saat layar gelap → jeda → buka, dengan satu penjaga agar klik kedua diabaikan | `fitur/pindah-scene/transisi.js` |
| `scene-save/save.js` | nomor versi + migrasi, `JSON.parse` selalu dibungkus `try`, keterangan slot (`disimpanPada`, hari, lokasi), `terbaru()` | `fitur/pindah-scene/simpan-game.js` |
| `jalan-karakter/game.js` | tidak dipindahkan — lihat catatan di bawah | — |

**`fitur/pindah-scene/transisi.js`** menyediakan `Transisi.jalankan({tirai, durasi, jeda, tengah,
selesai})`, `Transisi.terkunci()`, dan `Transisi.lepas()` (untuk pengujian). Pemakainya
menyediakan elemen tirai sendiri, karena tiap bagian game punya tirai dengan warna dan
z-index berbeda. Yang memakainya sekarang: perpindahan Siteba ↔ Bazar di
`fitur/pindah-scene/peta-dua.js` (`durasi` 200 ms, `jeda` 120 ms — angka 200 sengaja sedikit di atas
`transition: opacity 190ms` di `peta-dua.css`, supaya peta tidak berganti sebelum layar
benar-benar gelap). Kalau modul ini gagal dimuat, `peta-dua.js` kembali memakai urutan
`setTimeout` lamanya, jadi peta kedua tidak ikut mati.

**`fitur/pindah-scene/simpan-game.js`** menyimpan **potret seluruh berkas simpanan GDevelop**
(semua `localStorage` berawalan `GDJS_`) ke slot sendiri, bukan menyusun ulang daftar
variabel. Satu slot berarti satu simpanan utuh — variabel global, array, boolean cerita,
dan lokasi — tanpa perlu mendaftar satu per satu, dan tanpa risiko lupa satu kunci.

- Empat slot: `jejak-save:0` sampai `jejak-save:3`. Slot 0 **dicerminkan otomatis**
  setiap kali game menulis simpanannya sendiri (tombol Simpan di menu jeda), jadi
  pemain tidak perlu mengingat apa pun. Slot 1–3 untuk simpanan manual; belum ada
  tombolnya di UI, sementara bisa dipakai lewat `window.__jejakSimpan.simpan(1)`.
- Setiap slot menyimpan `versi` (sekarang 1), `adegan`, `lokasi`, `hari`, `koin`,
  `waktuDetik`, dan `disimpanPada`. `migrasi()` mengisi properti yang belum ada, jadi
  simpanan lama tidak kehilangan isian baru diam-diam.
- Simpanan rusak **tidak mematikan halaman**: `JSON.parse` dibungkus `try`, setiap
  fungsi mengembalikan `{ ok, pesan }`, dan `terbaru()` melewati slot yang gagal dibaca.
- **Lanjutkan** memakai jalur ini lebih dulu: `terbaru()` memilih slot dengan
  `disimpanPada` terbesar → `muat()` menulis ulang berkas `GDJS_` persis seperti saat
  disimpan → `muatSimpanan()` di `main-menu.js` membacanya seperti tombol `Continue`
  bawaan. Kalau belum ada slot, jalur lama (berkas `GDJS_Save_File` langsung) tetap
  dipakai, jadi simpanan dari sebelum modul ini dipasang masih bisa dibuka.
- `mulaiBaru()` (dipanggil Mulai Game) mengosongkan penghitung waktu bermain dan
  mengisi sidik cermin dengan isi berkas yang **ada sekarang**, bukan mengosongkannya.
  Kalau dikosongkan, cermin yang menyala 1,5 detik kemudian akan menyalin berkas
  permainan lama ke slot 0 seolah-olah itu simpanan baru.
- Untuk pengujian: `window.__jejakSimpan` (`simpan`, `muat`, `info`, `daftar`,
  `terbaru`, `cerminkan`, `potretMesin`, `lupakanSidik`).

**Kenapa `jalan-karakter/game.js` tidak dipindahkan.** Modul itu menggerakkan
`player.x` di kanvas sendiri dan menggeser kamera saat pemain melewati deadzone
300 px. Di game ini gerak sudah ditangani mesin GDevelop (`code4.js`): Kevin dipatok di
layar, **panorama 8052 px** yang bergeser, kamera diam di x 960. Memakai model modul
berarti membuang batas peta, animasi `Front`/`Black`/`Pohohon`, pindah ke Bazar, dan
seluruh event cerita. Yang sepadan sudah ada di game: kecepatan jalan, batas kiri/kanan,
dan henti otomatis saat dialog — semuanya lewat event asli. Modul itu tetap berguna
sebagai bahan belajar, dan tetap bisa dijalankan sendiri.

Kedua modul aslinya masih utuh di
`D:\Data Azka\project-game-etprof-modul-scene-save\project-game-etprof-modul-scene-save\`
dan dijalankan sendiri lewat `node tools/serve.js` (port 8123 dan 8124). Folder
jawabannya (`*-Selesai/`) tetap tidak masuk repo bersama.

### Fitur yang dihapus: peta, statistik, progress, dan obrolan F lama

Dihapus atas permintaan — bukan sekadar disembunyikan. Semua perubahan dilakukan di
hasil ekspor (`data.js`, `code*.js`, `index.html`), karena berkas proyek GDevelop tidak
ada di mesin ini. Untuk mengembalikan peta dan statistik, pakai cadangan
`D:\Data Azka\_cadangan\peta-stat-20261213-120435\` (`data.js`, `code3.js`,
`code4.js`, `index.html`, `menu/game-hud.js`, plus folder `aset-peta/`). Untuk
mengembalikan PROGRESS dan obrolan F lama, pakai cadangan
`D:\Data Azka\_cadangan\progress-f-20261214124605\data.js`.

**Peta.** Scene `Maps Page` (peta 12 lokasi + travel cepat) dihapus:

- layout `Maps Page` dibuang dari `gdjs.projectData.layouts` di `data.js`
  (27 → 26 scene); pemetaan scene ke kode memakai `mangledName`, jadi nomor scene
  lain tidak terpengaruh;
- `code3.js` (logika scene peta) dihapus dan tag `<script>`-nya dicabut dari `index.html`;
- 113 resource yang hanya dipakai scene itu (termasuk `Map.mp3`, font
  `Lugati BLK ITLK.otf`, dan seluruh aset lokasi) dihapus dari daftar resource
  `data.js`, dan file-nya dipindahkan ke `aset-peta/` di folder cadangan (±13 MB);
- tombol **M** dimatikan total (`wasKeyReleased(runtimeScene, "m")` → `false`) dan
  `pushScene(runtimeScene, "Maps Page")` di `code4.js` diganti komentar, jadi tidak
  ada jalur apa pun yang bisa membuka peta.

Perjalanan antar lokasi tetap berjalan lewat jalur lama: berjalan ke tepi layar
(event transisi mengubah `Location_Now` di `code4.js`), `Minigames_Travel`, lalu
`Phase`/`Ganti Hari`. Tidak ada alur cerita yang bergantung pada `Maps Page` selain
tombol M.

**Tooltip "Tekan M untuk membuka Maps."** Belah ketupat biru `protips` (ikon "?" di
bawah plakat hari) beserta kotak tooltip `Background_info` + `Teks_info_BB` dihapus
dari scene `Ingame Eksplor`:

- 3 objek + 3 instance dibuang dari `data.js`: `protips`, `Background_info`, dan
  `Teks_info_BB`; resource `biruuAsset 41swellg.png` dicabut dari daftar resource
  dan `usedResources`, lalu file asetnya (1061 byte) dihapus. Cadangan sebelum
  perubahan ada di `D:\Data Azka\_cadangan\protips-20261217-030734\`;
- kursor yang dulu diarahkan ke bekas ikon "?" tidak lagi memunculkan teks
  "Tekan M untuk membuka Maps." maupun "Random tips. cek secara berkala." (peta
  sendiri sudah dihapus lebih dulu);
- event lama di `code4.js` dibiarkan: `getObjects()` untuk nama objek yang tidak
  ada mengembalikan array kosong, jadi loop dan `cursorOnObject`-nya tidak pernah
  jalan (diuji tanpa error baru). Pemicu tooltip lain (`Stat_button`,
  `progress_button`, `Keluar_button`, `Nongkrong_Button`) juga sudah tidak ada di
  layout sejak fitur-fiturnya dihapus;
- `protips` dicabut dari daftar `SEMBUNYIKAN` di `menu/game-hud.js`.

**Statistik.** Panel arketipe (KONSERVATOR/HUMANIS/PETAKA/CENDEKIA/NATURALIS) beserta
tombol STAT dihapus dari scene `Ingame Eksplor`:

- 7 objek + 7 instance dibuang dari `data.js`: `Stat_button`, `Stat_Statan`,
  `Base_Konservator`, `Base_Humanis`, `Base_Petaka`, `Base_Cendekia`,
  `Base_Naturalis` (objek 114 → 107, instance 126 → 119);
- event lama yang menyebut objek itu **dibiarkan**: GDevelop mengembalikan array kosong
  untuk `getObjects()` dengan nama yang tidak ada, jadi loopnya tidak berjalan dan
  tidak ada error;
- `Stat_button` juga dicabut dari daftar `SEMBUNYIKAN` di `menu/game-hud.js`.

**PROGRESS dan obrolan F lama.** Tombol PROGRESS beserta panel *"Lihat progress kamu
dalam meyakinkan para Kanti"* dan seluruh obrolan `F` lama (`Prezz_F`,
`Sekilas_Ingfo`, `lu_kata_lucu_begitu`) dihapus dari layout `Ingame Eksplor`,
`Event_Nongkrong`, dan `tutotrial`:

- objek + instance dibuang dari `data.js`: Ingame Eksplor 107 → 103 objek dan
  119 → 115 instance, Event_Nongkrong 112 → 108 / 113 → 110, tutotrial
  104 → 100 / 110 → 106;
- `Prezz_F` di layout `Pameran` **dipertahankan** karena di sana ia petunjuk
  lift/galeri, bukan obrolan warga;
- event lama di `code*.js` dibiarkan: `getObjects()` untuk nama yang tidak ada
  mengembalikan array kosong, jadi loop dan `cursorOnObject`-nya tidak pernah jalan
  (diuji tanpa error konsol);
- event **F untuk melanjutkan dialog bawaan** (`dialogueTree.goToNextDialogueLine`)
  tetap ada — itu yang dipakai driver dialog warga, bukan fitur obrolan lama;
- `menu/npc-quest.js` tidak lagi mengunci prompt `Prezz_F`: `promptBawaan()` selalu
  `false`, sedangkan `promptTerkunci()` dan `lepasPromptUji()` selalu `0`.

---

## Debat Konfrontasi

Debat konfrontasi yang aktif di gameplay saat ini adalah **debat warga pemberi
quest** (Pak Agus, Bang Remi, Rian, Tatang, Mamak Mamak, Ilham). Isi lawan ada di
`fitur/gameplay-debat/debat-warga.js` dan dijalankan oleh `fitur/gameplay-debat/debate.js` lewat
`openWarga(id, ...)` dari `menu/npc-quest.js`. Scene tarung asli (`confront scene`)
dan `Cutscene_Sukses` sudah dihapus pada Tahap 6; berkas `code0.js` dan `code10.js`
dipindahkan ke `_sampah-repo-game/stage6/`.

- Lawan tampil full-frame bersama Kevin, memakai portrait dan background asli game.
- Dua meter: **KEPERCAYAAN** dan **KEPEDULIAN** (target per lawan). Jawaban kuat
  menaikkan keduanya; jawaban lemah menurunkan kesabaran.
- Setiap ronde menampilkan pernyataan lawan, tiga pilihan jawaban, dan tombol
  **TEKAN** (`P`) untuk membuka petunjuk. Petunjuk memakai satu kesempatan tekanan.
- **Setiap warga punya lima ronde.** Semua ronde, pilihan, dan target ditulis
  lengkap di `fitur/gameplay-debat/debat-warga.js`.
- **Menang butuh meter *dan* jawaban tepat.** Selain `KEPERCAYAAN`/`KEPEDULIAN`
  mencapai target, jumlah jawaban tepat minimal `ceil(ronde / 2)` — 3 dari 5 untuk
  debat lima ronde. Target meter lima ronde dinaikkan bertahap
  (`min(88, target + (ronde − 2) × 8)`) supaya debat panjang tidak lebih mudah
  daripada debat pendek. Chip pembuka menampilkan `TIPE · TARGET n · MIN x/y TEPAT`.
- Bila target belum tercapai, muncul **COBA LAGI**; meter dan ronde direset. Khusus
  debat **`Warga`** (warga pemberi quest) tidak ada `COBA LAGI`: tombolnya
  **LANJUT BERJALAN** dan warga itu tidak bisa diajak bicara lagi, dengan koin
  sebagian sesuai jumlah jawaban tepat.
- Bila berhasil, muncul **SEPAKAT!** lalu pemain **tetap berdiri di tempat ia
  berdebat**: layar debat ditutup, game dilanjutkan, dan hari, `Phase`, serta posisi
  Kevin tidak berubah. Alur lama yang memanggil `Cutscene_Sukses` → `Phase` →
  `Ganti Hari` (hari berganti jadi siang/malam dan pemain dilempar kembali ke kamar)
  sudah dihapus dari `applySuccessProgress()`.
  - `Warga` (satu-satunya tipe yang punya data lawan saat ini) → debat dari
    dialog warga quest (`fitur/gameplay-debat/debat-warga.js`).
    Lawan dan isinya diambil dari `window.JEJAK_DEBAT_WARGA` lewat
    `openWarga(id, {location, onWin, onFail})`; enam warga (tahap 1: agus,
    remi, rian; tahap 2: tatang, mamak, ilham). Menang memberi 20 koin lalu
    memanggil `onWin`; kalah memberi koin **sebagian** (`benar/jawab × 20`),
    memanggil `onFail`, dan tombolnya `LANJUT BERJALAN` (tanpa `COBA LAGI`).
    Keduanya mencatat `1/3`…`3/3`, tanpa menyentuh `Babak`, `Saiyo`, hari, atau
    lokasi. Label mode menampilkan `WARGA · <LOKASI>`.
- Target, pilihan, dan dialog tiap warga ada di `fitur/gameplay-debat/debat-warga.js`. Tampilan
  dan animasi ada di `fitur/gameplay-debat/debate.css`.
- Kontrol: `Space`/`Enter` lanjut, `1`–`3` pilih jawaban, panah fokus pilihan,
  `P` tekan, `Esc` diabaikan agar tidak keluar tanpa sengaja. Mouse/touch juga aktif.
- Untuk pengujian, tersedia `window.__jejakDebate.openWarga(id, opts)` (isi
  lawan diambil dari `fitur/gameplay-debat/debat-warga.js`), `openForTest({data, tipe, location})`
  bila ingin memberi data lawan sendiri, dan `window.__jejakDebate.state()`.
  `state()` memuat `ronde` (jumlah argumen lawan) serta `benar`/`jawab`.

---

## Ending hari 3

Hari 3 ditutup layar ending, bukan pergantian hari. Berkas: `menu/ending.js`
(logika) dan `menu/ending.css` (tampilan). Dipanggil `menu/npc-quest.js`
(`bukaEnding()`) 700 ms setelah dialog terima kasih Pak Rusdi ditutup.

- **Nilai debat** = `100 × benar / jawab` dari **semua** warga yang pernah
  berdebat. Angkanya dibaca dari `riwayat` quest (`catatBicara()` menyimpan
  `{ benar, jawab, ronde }` tiap warga, termasuk yang kalah). Warga yang tidak
  pernah diajak bicara tidak ikut dihitung.
- **Nilai papan** = `100 × dibangun / total` fasilitas Papan Kota (3).
- **Nilai akhir** = `0.6 × debat + 0.4 × papan`. `≥ 60` = **ENDING BAIK**
  (*"Festival yang bernapas"*); di bawahnya **ENDING BURUK**
  (*"Festival yang terburu-buru"*). Keduanya menutup cerita dan sama-sama punya
  tombol **Kembali**.
- Layar memakai panggung 1920×1080 yang ikut skala kanvas, menampilkan tiga baris
  nilai (debat, papan, akhir), catatan bagian yang masih kurang, dan variabel
  `Ending` disetel `true` seperti tombol Newgame. Setelah itu warga quest **tidak
  dibuat lagi** (`pastikanNpc()` berhenti saat `selesai()`), jadi Pak Rusdi tidak
  muncul kembali di Bazar bila pemain melanjutkan dari menu.
- **Tata letak kartu dua kolom** supaya seluruh kartu (termasuk tombol **Kembali**)
  selalu muat di panggung 1920×1080 dan tidak terpotong ke bawah layar: judul,
  subjudul, dan cerita di kolom kiri; nilai debat/papan/akhir, catatan kuning, dan
  tombol di kolom kanan. `sesuaikanTinggi()` di `ending.js` menjadi pengaman: bila
  karena font atau panjang teks kartu melebihi ±1012 px, kelas `.je-rapat`
  diaktifkan (ukuran lebih rapat), lalu sebagai cadangan terakhir kartu diperkecil
  dengan `zoom`. Diuji pada 1280×720, 1920×1080, dan 1024×768 (non-16:9): kartu utuh
  di dalam kanvas, tombol Kembali terlihat penuh dan bisa diklik.
- `Kembali` melepas pause lebih dulu, lalu memanggil
  `window.__jejakMenu.keMenu()` (`SceneStack.replace('Main_Menu', false)`),
  dengan cadangan `replace` langsung kalau menu belum siap.
- Untuk pengujian: `window.__jejakEnding.hitung(pilihan)`, `.nilai()`,
  `.jenis()`, `.terbuka()`, `.tampil()`, `.tutup()`, `.keMenu()`, dan
  `.pratinjau(pilihan)` (menghitung tanpa menampilkan layar; menerima
  `{ debat: [{ benar, jawab }], papan: { dibangun: [...], total } }`).
- Saat ending tampil pada alur permainan nyata, hasil akhir dikirim sekali ke
  backend (`POST /api/game/finish`, idempoten per sesi). Tombol **Kembali**
  tetap memindahkan scene ke `Main_Menu` seperti sebelumnya, lalu membuka
  **Laporan Dampak Lingkungan** di atas menu. `window.__jejakEnding.bukaLaporan()`
  tersedia untuk memanggil alur yang sama secara langsung.

---

## Laporan Dampak Lingkungan

Halaman laporan muncul sebagai overlay setelah pemain menekan **Kembali** di
layar ending hari 3. Tampilan memakai palet dan tipografi JEJAK
(`menu/laporan-dampak.css` + `menu/laporan-dampak.js`), dengan tombol
**Kembali ke Menu Utama**.

Isi laporan (semua dihitung dari data permainan yang tersimpan di database,
bukan angka contoh):

- **Nama dan deskripsi ending**, nilai akhir, serta jumlah hari selesai.
- **Ringkasan perjalanan**: warga yang berhasil diyakinkan, total debat warga,
  fasilitas yang dibangun, hari selesai, jawaban tepat, dan total ronde.
- **Pemakaian argumen**: porsi *Evidence* (Bukti), *Consequence* (Konsekuensi),
  *Empathy* (Empati), dan *Listen* (Mendengar) beserta jumlah dan persentasenya.
  Jenis argumen ditentukan dari teks pilihan pemain oleh `fitur/gameplay-debat/argumen.js`
  (dipakai bersama browser dan backend), tanpa mengubah dialog debat.
- **Riwayat keputusan**: NPC, teks argumen yang dipilih, jenis argumen, hari,
  dan hasil debatnya (*Sepakat* / *Belum Sepakat*).
- **Evaluasi** (0-100, tanpa pengukuran tambahan di luar mekanika game):
  - **Social Awareness** = `55% × (warga diyakinkan / 6) + 45% × porsi argumen Empati + Mendengar`.
  - **Real Actions** = `75% × (fasilitas dibangun / 3) + 25% × (hari selesai / 3)`.
  - **Environmental Responsibility** = `60% × (jawaban tepat / total jawaban) + 40% × (fasilitas dibangun / 3)`
    (komponen debat sama dengan rumus nilai akhir di `ending.js`).
- **Kalimat penutup** persis:
  `Your journey may have ended, but the traces you leave behind will continue.`
- **Yang Masih Kurang — Kenapa Ending-nya Buruk?** (khusus ending buruk,
  `ending.code === 'buruk'`; pada ending baik blok ini tidak ditampilkan). Isinya
  dihitung backend di `susunLaporan()` sebagai field `shortcomings` (bernilai
  `null` untuk ending baik):
  - **Ringkasan nilai akhir** dari `game_results.final_score` dibandingkan ambang
    ending baik 60, misalnya *"Nilai akhirmu 40/100, masih kurang 20 poin dari
    ambang ending baik (60)."*
  - **Komponen debat** (hanya muncul bila nilai debat < 60): `100 × jawaban tepat /
    total jawaban` dari `debate_history`, jumlah jawaban meleset, jumlah warga
    yang belum diyakinkan, dan **nama warga** yang belum sepakat atau belum pernah
    diajak debat (`belum diajak debat` / `debat belum sepakat; x/y jawaban tepat`)
    dari 6 warga (Pak Agus, Bang Remi, Rian, Tatang, Mamak Mamak, Ilham).
  - **Komponen papan** (hanya muncul bila nilai papan < 60): `100 × fasilitas
    dibangun / 3` dari `facility_history`, nama fasilitas yang sudah dibangun, dan
    nama fasilitas yang belum dibangun (Papan Larangan, Pembersihan Daur Ulang,
    Tempat Pembuangan Baru). Komponen yang nilainya sudah ≥ 60 tidak disalahkan.
  - **Catatan tambahan** dari `player_decisions`: jumlah argumen lemah (`weak` /
    Ditolak) dan argumen cukup (`okay` / Cukup), serta porsi argumen Empati +
    Mendengar yang rendah (< 40%) dari klasifikasi teks argumen (`fitur/gameplay-debat/argumen.js`).
  - Tiap komponen membawa `kode`, `judul`, `nilai`, `ringkas`, `rincian`, `saran`,
    dan angka pendukung; `menu/laporan-dampak.js` merendernya sebagai
    `.jl-kekurangan` (lencana `YANG MASIH KURANG`, kartu skor, daftar rincian,
    saran kuning, dan catatan tambahan) memakai `data.shortcomings` dari
    `GET /api/report/:playerId`.

### Backend dan database

Berkas: `backend/` (Express 4 + `mysql2`), skema `backend/src/schema.sql`.
Lima tabel: `game_sessions` (induk, `player_id` unik), `debate_history`,
`player_decisions`, `facility_history`, dan `game_results` (satu per sesi).
Semua tabel anak memakai `session_id` dengan foreign key `ON DELETE CASCADE`.

| Metode | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/api/health` | Cek kesehatan layanan |
| `POST` | `/api/decisions` | Catat argumen yang dipilih pemain |
| `POST` | `/api/debates` | Catat hasil debat (menang/kalah, jawaban tepat) |
| `POST` | `/api/facilities` | Catat fasilitas yang dibangun |
| `POST` | `/api/game/finish` | Catat ending + rekap akhir |
| `GET` | `/api/report/:playerId` | Laporan lengkap hasil agregasi database |

- Validasi ketat + kode galat konsisten (`VALIDATION_ERROR`, `INVALID_JSON`,
  `SESSION_NOT_FOUND`, `NOT_FOUND`).
- Idempoten: `event_id` unik per sesi, `facility_key` unik per sesi, satu
  `game_results` per sesi, dan satu debat warga per `(sesi, npc, hari)`.
  Pengiriman ulang mengembalikan `200 { duplicate: true }` tanpa menggandakan data.
- Statistik akhir di `game_results` dihitung backend dari baris
  `debate_history` dan `facility_history` yang benar-benar tersimpan.
- `npm test` di `backend/` menjalankan 55 pemeriksaan integrasi terhadap
  MySQL/MariaDB yang sedang aktif (termasuk `shortcomings` untuk ending buruk dan
  `null` untuk ending baik).

Modul frontend: `menu/jejak-api.js` (klien API anonim, antrean + retry singkat),
`fitur/gameplay-debat/argumen.js` (klasifikasi jenis argumen), `menu/laporan-dampak.js` +
`menu/laporan-dampak.css`. Pencatatan dipasang di `debate.js` (pilihan argumen
dan hasil debat), `menu/kota-papan.js` (fasilitas), `menu/main-menu.js` (sesi
baru), dan `menu/ending.js` (hasil akhir + pembukaan laporan).

---

## Struktur

```
index.html              # bootstrap GDJS: new gdjs.RuntimeGame(...)
manifest.webmanifest

fitur/                  # modul fitur utama (kode buatan sendiri)
  gameplay-debat/       # gameplay debat konfrontasi warga
    debate.js           # mesin debat warga
    debat-warga.js      # isi debat tiap warga quest (tipe Warga)
    debate.css          # tampilan overlay debat konfrontasi
    argumen.js          # klasifikasi jenis argumen (browser + backend)
  gerak-karakter/       # gerak karakter Kevin di Ingame Eksplor
    gerak-karakter.js   # logika gerak: jalan kiri/kanan, animasi, batas, kunci dialog, panorama
                        # (event scene GDJS generated-nya ada di script/engine/code4.js)
  pindah-scene/         # pindah scene/peta + simpan lokasi
    transisi.js         # tirai pindah layar + penjaga klik ganda (modul scene-save)
    peta-dua.js         # peta kedua (Bazar) + perpindahan lewat ujung peta
    peta-dua.css        # tirai pindah peta + petunjuk ujung peta
    simpan-game.js      # simpanan berlapis 4 slot, versi + migrasi (modul scene-save)

menu/                   # overlay & modul gameplay lain
  main-menu.css         # tampilan overlay menu utama (desain JEJAK)
  main-menu.js          # logika overlay menu + pindah scene
  game-hud.css          # tampilan HUD gameplay di kota (desain JEJAK)
  game-hud.js           # logika HUD kota + penerusan klik ke objek asli
  kota-papan.css        # tampilan papan kota + panel BANGUN KOTA
  kota-papan.js         # logika papan kota, koin, dan penyimpanannya
  npc-quest.css         # tampilan pil "F Bicara" + toast quest
  npc-quest.js          # warga pemberi quest di Siteba + keadaannya
  dialog-bawaan.js      # penggerak dialog bawaan game (letterbox, potret, ketikan)
  ending.css            # tampilan layar ending hari 3 (baik / buruk)
  ending.js             # logika nilai debat + papan dan layar ending
  opening.css           # tampilan cutscene pembuka (teks, gambar + letterbox, dialog)
  opening.js            # alur cutscene pembuka sebelum hari 1 + API ujinya
  musik.js              # musik latar per suasana + fade out/in
  about.css             # tampilan halaman Tentang Game buatan sendiri
  about.js              # overlay scene About: tujuan game + kredit Kelompok 11
  jejak-api.js          # klien API laporan dampak (ID anonim, antrean, retry)
  laporan-dampak.css    # tampilan Laporan Dampak Lingkungan
  laporan-dampak.js     # logika + render Laporan Dampak Lingkungan
  assets/               # gambar, SVG, dan font dari Figma
  assets/gui/           # aset HUD gameplay (Figma 27:2) + acuan render + ikon koin
  assets/kota/          # panorama latar kota (Figma 18:2 dan 30:2) + bahan mentahnya
  assets/opening/       # 3 ilustrasi cutscene pembuka (tanpa teks permanen)
  assets/about/         # 6 SVG orisinal halaman Tentang Game (ilustrasi, ikon, lencana, cap)
  assets/audio/         # 4 lagu latar JEJAK (musik-menu, musik-kota, musik-debat, musik-akhir)

script/engine/data.js   # project data (scene, objek, resource) - sumber kebenaran
script/engine/code4,8,9,11,13,15,26.js # event scene GDJS (Ingame Eksplor, Main_Menu, About, Ending, pause, dll.)
script/engine/          # runtime GDJS (gd.js, runtimegame.js, scenestack.js, ...) + ekstensi event
assets/images/          # gambar game (latar, karakter, NPC, potret, ikon lama)
assets/audio/           # efek suara + musik bawaan game
assets/fonts/           # font kustom game
assets/data/            # data dialogue-tree (Bara.json, Ending.json, Sifa.json)
backend/                # REST API Express + MySQL/Supabase (schema.sql, src/, test/)
libs/, pixi-renderers/, Extensions/, events-tools/, splash/, object-capabilities/,
howler-sound-manager/, fontfaceobserver-font-manager/
```

7 scene aktif: `Main_Menu`, `About`, `Ingame Eksplor`, `Phase`, `Ganti Hari`, `pause`,
dan `Ending`.
Scene lama (minigame, `Campaign Mode`, `Pameran`, `Nongkrong_*`, `Penukar_Tukar`,
`Maps Page`, `confront scene`, `Cutscene_Sukses`, `opening`, dll.) sudah dihapus.
Alur kamar pembuka tidak dipakai lagi (pemain baru langsung mulai di kota).

---

## Catatan teknis

- **Resolusi internal 1920×1080.** Di jendela yang bukan 16:9, game diskalakan
  proporsional lalu dipusatkan (letterbox hitam di sisi atas/bawah atau kiri/kanan),
  tidak diregangkan dan tidak ada ruang kosong hanya di satu sisi.
- **Tanpa splash pembuka.** Titik awal boot (`firstLayout` di `data.js`) adalah
  `Main_Menu`, bukan scene `opening`, jadi menu langsung muncul (±2 detik) tanpa
  rangkaian logo Gemastik → Balatrologi → JEJAK yang dulu memakan ±16 detik.
  Scene `opening` sudah dihapus; `firstLayout` sekarang `"Main_Menu"`.
- Splash GDevelop dan progress bar bawaan engine juga dimatikan lewat
  `properties.loadingScreen` (`showGDevelopSplash: false`, `showProgressBar: false`,
  `minDuration: 0`) di `data.js`. Di berkas yang sama, `minDuration` yang tadinya 2
  detik menahan layar kosong sebelum menu sempat tampil.
- Klik **Mulai Game** ada di panel kiri overlay menu, bukan lagi di bendera merah
  kiri atas scene `Main_Menu` asli.
- Telemetri GDevelop (`api.gdevelop-app.com/analytics`) sudah dimatikan lewat
  `game.enableMetrics(false)` di `index.html`.
- Audio baru berbunyi setelah interaksi pertama (kebijakan autoplay browser) - normal.
- **Kursor.** Fitur kursor gambar bawaan game dihapus: objek global `cursor` dan
  kelima instance-nya (Ingame Eksplor ×2, Main_Menu, pause, About) tidak ada lagi
  di `data.js`; `gdjs.evtTools.input.hideCursor`/`showCursor` di-override menjadi
  no-op di `index.html` sehingga kursor asli browser tidak pernah disembunyikan.
  `menu/game-hud.js`, `menu/kota-papan.js`, dan `menu/npc-quest.js` tidak lagi
  melacak hover untuk kursor; `kursorGame()` tetap ada dan mengembalikan `false`.
  Aturan CSS `cursor: pointer/default/wait/not-allowed` (kursor native) tidak
  berubah.

### Aset dan pembersihan Tahap 6

Resource di `data.js` sekarang berjumlah **131 entri** dan semuanya ada di disk:
122 gambar, 4 font, 3 JSON dialog (`Bara`, `Sifa`, `Ending`), dan 2 audio
(`klick-84928_XZxZHDkK.mp3`, `langkah.ogg`). Aset statis debat
(`background*.png`, potret warga, `Gala0.png`, `Franchise-Free-Bold.otf`) tetap
ada di disk karena direferensikan CSS/overlay debat, bukan lewat `data.js`.

Pembersihan aset/lagu lama (16 Des 2026) membuang:
- 163 resource dari `data.js`: 110 yang berkasnya memang tidak ada (103 gambar,
  4 audio, 3 JSON dialog), 47 lagu/efek lama yang masih ada di disk, 5 gambar yatim
  (`NewSprite41/44/45/61/74`), dan font `demibold.ttf`; entri `usedResources`
  tiap layout ikut disaring (Ingame Eksplor 170 → 111, About 31 → 15, Main_Menu
  39 → 10, Ending 46 → 6, Ganti Hari 25 → 8, pause 24 → 4, Phase 21 → 3,
  top-level 14 → 5);
- 55 berkas di disk (60,14 MB): semua isi `assets/audio/` kecuali
  `klick-84928_XZxZHDkK.mp3` dan `langkah.ogg`, 7 gambar yatim
  (`Adelia4.png`, `Sifa Irawati2.png`, `NewSprite41/44/45/61/74`), dan font
  `demibold.ttf`;
- semua panggilan suara/lagu lama di `code4/8/9/11/13/15/26.js` dan pembungkus
  lagu lama di `menu/musik.js` (`DIBLOKIR`, hook `playMusicOnChannel`,
  pembersih channel 0);
- 11 panggilan `loadFromJsonFile` di `code4.js` untuk NPC yang berkas JSON-nya
  tidak ada (`Galih`, `Jeffri`, `Arum`, `Hussain`, `Adelia`, `Avan`,
  `Asmawi`, `Rino`, `Kavi`, `Disti`, `Zia`).

Lagu latar tetap 4 berkas di `menu/assets/audio/` (`musik-menu.mp3`,
`musik-kota.mp3`, `musik-debat.mp3`, `musik-akhir.mp3`). Cadangan `data.js`,
`code*.js`, `menu/musik.js`, `README.md`, dan 55 berkas yang dipindahkan ada di
`D:\Data Azka\_sampah-repo-game\pembersihan-aset-lama-20261216165718\`.

Catatan Tahap 6 (lihat `D:\Data Azka\LAPORAN-HAPUS-FITUR.md`) membuang:

- 2 layout mati (`confront scene`, `Cutscene_Sukses`) + `code0.js` (7,4 MB) dan
  `code10.js`; 202 skrip `gdjs-evtsext__*` yang tidak dipakai; ekstensi 3D dan
  filter efek yang tidak digunakan (`filter-kawase-blur.js` tetap dipertahankan
  karena dibutuhkan `filter-drop-shadow.js`);
- 21 objek global mati dan 59 objek lokal mati di `Ingame Eksplor` (NPC lama,
  `*_Bust`/`Muka_*`, UI arketipe, objek ruang lama) beserta 67 instance-nya;
- 293 resource yang berkasnya sudah tidak ada (dibuang dari `data.js`) dan 24
  resource yatim di disk (3 font, 15 audio, 6 gambar tak terpakai).

Semua berkas yang dipindahkan ada di `D:\Data Azka\_sampah-repo-game\stage6\`
(`berkas\` + `cadangan\data.js`, `cadangan\index.html`, `manifest-stage6.json`).
Event lama di `code4.js` yang menyebut objek terhapus dibiarkan karena
`getObjects()` mengembalikan array kosong (aman tanpa error).

Enam tekstur partikel (Sparks, Rain, Smoke, Explosion3, CartoonSmoke, LightGlow) punya
`origin` URL di `asset-resources.gdevelop.io`, tetapi file lokalnya ikut ter-export dan
sudah dikonversi ke WebP, jadi partikel tetap tampil tanpa koneksi internet.

---

## Status verifikasi

> Catatan: butir-butir di bawah adalah riwayat pengujian tiap tahap. Kondisi akhir
> (Tahap 6 + Laporan Dampak + Cutscene Pembuka + Musik Latar + Suara Klik/Fade +
> Tentang Game Buatan Sendiri): 7 scene (`Main_Menu`, `About`,
> `Ingame Eksplor`, `Phase`, `Ganti Hari`, `pause`, `Ending`), 131 resource (ditambah
> 3 ilustrasi cutscene pembuka di `menu/assets/opening/` dan 6 SVG About orisinal di
> `menu/assets/about/`), semuanya ada di disk.
> `test-splash` 11/11, `test-awal` 20/20, `test-cepat` 7/7, putaran penuh
> `main-penuh-repo.js` EXIT=0 sampai ending *"Festival yang bernapas"* lalu Kembali
> ke `Ingame Eksplor`, `verif-gui2.js` dan `verif-gui3.js` EXIT=0 (HUD, papan, pause,
> dialog, debat, ending, Phase, Ganti Hari tanpa tekstur invalid), uji backend
> `npm test` 55/55, uji integrasi browser Laporan Dampak (`test-laporan.js`) 65/65
> termasuk saat backend dimatikan, uji cutscene pembuka (`verif-opening.js`) 61/61,
> uji alur alami cutscene (`verif-opening2.js`) 24/24, uji perbaikan ending +
> kekurangan ending buruk (`verif-perbaikan.js`) 62/62, uji musik latar
> (`verif-musik.js`) 72/72, uji musik pada kebijakan autoplay ketat
> (`verif-musik-autoplay.js`) 13/13, dan uji permintaan lanjutan
> (`verif-klik-about.js`) 89/89 (suara klik tombol menu, fade out/in musik,
> halaman Tentang Game buatan sendiri).

- Suara klik menu, fade out/in musik, dan halaman Tentang Game diuji 89/89
  (`verif-klik-about.js`, port 8091, 1280x720):
  - **Suara klik**: tombol Pengaturan, Tutup, Layar penuh, Tentang Game, Keluar,
    Main lagi, dan tombol Kembali di About memutar `klick-84928_XZxZHDkK.mp3`
    (`data-suara="klik-menu"`, `paused=false`, tanpa galat); volume mengikuti
    Volume game (100% -> 1.0, 40% -> 0.4); `__jejakMenu.jumlahKlik()` naik
    tepat 1 tiap klik; panel Pengaturan/layar perpisahan tetap berfungsi.
  - **Fade out/in**: transisi menu -> kota, kota -> pause, lanjut pause, dan
    kota -> menu direkam per 25 ms. Volume trek lama turun bertahap 0,7 -> 0
    (linear, tanpa dua trek berbunyi bersamaan), trek lama di-`pause()` dan
    `currentTime` kembali 0 sebelum trek baru mulai; trek baru mulai dari
    volume ~0,004 lalu naik bertahap sampai 0,7; `status().transisi` berganti
    `'keluar'` -> `'masuk'`. Pause: kota memudar 0,7 -> 0 lalu dijeda di
    posisinya (tidak maju selama 700 ms); keluar pause: kota mulai lagi dari volume 0
    pada posisi yang sama lalu maju.
  - **Tentang Game**: klik Tentang Game -> scene `About`, overlay `#jejak-about`
    tampil penuh (rect = kanvas, 11 titik uji tertutup, latar opak `#08101c`,
    `z-index: 2147482990`), teks tujuan *"Membangun kesadaran masyarakat tentang
    iklim di sekitarnya."* dan kredit *"Dibuat oleh Kelompok 11"* ada persis,
    6/6 aset SVG `menu/assets/about/` termuat (200) tanpa aset lama, tidak ada
    overflow; musik menu berlanjut tanpa
    restart/fade; tombol Kembali dan `Esc` kembali ke `Main_Menu` (overlay
    tertutup, menu tampil, musik menu tetap berlanjut). Tangkapan layar:
    `D:\Data Azka\_uji-shots\musik\klik-about-*.jpg`.
  - Semua regresi lama lulus ulang pada port 8091: `verif-musik.js` 72/72,
    `verif-musik-autoplay.js` 13/13, `test-awal.js` 20/20, `test-cepat.js` 7/7,
    `verif-opening.js` 61/61, `test-laporan.js` 65/65, `verif-perbaikan.js`
    62/62, `verif-gui2.js` EXIT=0, `verif-gui3.js` EXIT=0. (Dua skrip pertama
    lulus setelah diberi argumen port 8091; nilai bawaan 8090 adalah salinan
    lama.)

- Musik latar diuji 72/72 (`verif-musik.js`, port 8091). Menu utama memutar
  `musik-menu.mp3` (loop; hanya trek menu yang dibuat dan berbunyi; volume 0,7 pada
  Volume 100% menjadi 0,28 saat Volume game diubah ke 40%). Cutscene pembuka
  meneruskan lagu menu tanpa restart; setelah lapisan cutscene dan tirai pemuatan
  ditutup, konteks berganti ke kota (`musik-kota.mp3`) dan hanya trek kota yang
  berbunyi. Semua lagu/efek lama sudah dihapus dari `code*.js`, `data.js`, dan
  disk, sehingga channel suara GDJS tidak pernah memuat atau memutar berkas lama.
  Membuka
  debat warga mengganti ke `musik-debat.mp3` dan menutupnya mengembalikan trek kota;
  ending memutar `musik-akhir.mp3` (Undertale), tombol Kembali ke laporan
  meneruskan lagu yang sama tanpa restart (posisi berjalan maju), dan menutup
  laporan mengembalikan trek menu. Scene pause menjeda trek kota di posisinya (posisi
  tidak maju selama pause); setelah keluar pause, trek kota lanjut dari posisi itu
  (bukan mulai dari 0). Keempat trek diminta dengan status 200, tidak ada elemen
  `<audio>` liar, 0 error/warn modul. Tangkapan layar: `D:\Data Azka\_uji-shots\musik\`.
- `verif-musik-autoplay.js` 13/13 dengan `--autoplay-policy=document-user-activation-required`:
  sebelum ada gestur `play()` ditolak (`menungguGestur = true`, trek tidak berbunyi,
  bukan galat), klik mouse nyata (CDP) langsung memulai musik menu tanpa reload, dan
  setelah muat ulang gestur tombol keyboard juga memulai musik menu.
- Catatan harness: pemeriksaan "konteks = kota" dan "keluar pause" sempat gagal
  karena urutan transisi SwiftShader (cutscene baru menutup ±8 detik setelah scene
  `Ingame Eksplor` aktif) dan karena `popScene` dari luar frame dibuang
  `renderAndStep`; harness diperbaiki menunggu `__jejakOpening.aktif() === false`
  dan memanggil `SceneStack.pop()` langsung. Saat menguji keluar pause terungkap dua
  hal: `isMusicOnChannelPlaying()` GDJS tetap `true` selama Howl dimuat (jadi tidak
  boleh dipakai untuk menentukan perlu-tidaknya `stop()`), dan Howler HTML5 memutar
  ulang otomatis lagu ber-loop lewat handler `ended` ketika node dihentikan.
  (Sejak pembersihan aset lama, channel musik GDJS tidak dipakai lagi; semua trek
  latar JEJAK memakai elemen `<audio>` di `menu/musik.js`.)

- Pembersihan aset/lagu lama (16 Des 2026) diverifikasi headless: menu, mulai game,
  jalan, pindah peta, dialog/quest, HUD, papan kota, debat, opening, ending, About,
  dan Laporan Dampak tetap berjalan; request 404 turun dari 519 menjadi 0 (semua
  resource di `data.js` ada di disk), `data.js` memuat 131 resource (122 gambar,
  4 font, 3 JSON dialog, 2 audio), dan audio yang diputar hanya trek
  `menu/assets/audio/musik-*.mp3` + `langkah.ogg` + klik UI menu.

- Perbaikan layar ending & kekurangan ending buruk diuji 62/62 (`verif-perbaikan.js`):
  kartu ending baik dan buruk (kasus terpanjang dengan dua paragraf catatan) utuh di
  dalam kanvas pada 1280×720, 1920×1080, dan 1024×768; tombol **Kembali** terlihat
  penuh, berada di dalam kartu, dan bisa diklik; tata letak normal sudah muat tanpa
  fallback `.je-rapat` (kartu baik 80% tinggi layar di 1280×720, kartu buruk 75%).
  Alur nyata ending buruk (3 debat warga: 1 sepakat, 2 belum; 11 argumen dengan 6
  `weak`; 1 fasilitas) tercatat di database lalu laporan menampilkan blok
  **Yang Masih Kurang**: ringkasan nilai akhir sama dengan backend, dua kartu
  komponen (debat 45/100, papan 33/100) dengan nama Bang Remi, Rian, Tatang, Mamak
  Mamak, Ilham, jawaban 5/11 tepat, fasilitas yang belum dibangun, saran, dan dua
  catatan tambahan — semuanya cocok dengan `data.shortcomings` dari
  `GET /api/report/:playerId`. Backend `npm test` 55/55 (pemain baik `shortcomings`
  `null`; pemain buruk dengan dua komponen kurang; pemain buruk karena debat saja
  tidak menyalahkan papan yang lengkap). Laporan ending baik tetap lolos
  (`test-laporan.js` 65/65) dan `verif-gui3.js` tetap tanpa tekstur invalid.

- Cutscene pembuka diuji 61/61 (`verif-opening.js` pada 1280x720): naskah 12 baris wajib
  ada persis dan berurutan; klik Mulai Game memunculkan overlay cutscene di atas kanvas
  sementara menu utama tersembunyi dan scene masih `Main_Menu`; Scene 1 & 4 tampil di
  layar hitam penuh tanpa gambar; Scene 2, 3, 5 memuat ilustrasi yang benar dengan
  `object-fit: cover` (rasio 1,7768 vs kotak 1,7778 - tidak terdistorsi), letterbox UI
  menutupi bilah hitam bawaan gambar, subtitle berada di bilah bawah, dialog memakai
  papan nama pembicara dan teks lengkap; maju dengan Spasi, klik, dan API; `Lewati ▸`
  maupun `Esc` melewati seluruh cutscene lalu memudar ke `Ingame Eksplor` (kanvas kota
  terisi, HUD tampil, tidak ada tekstur invalid, tanpa permintaan gagal); kembali ke
  menu lalu Mulai Game memutar ulang cutscene dari awal; `mulaiLangsung()` masuk kota
  tanpa cutscene. Tangkapan layar tiap scene ada di `D:\Data Azka\_uji-shots\opening\`.

- Cutscene pembuka diuji ulang secara alami (`verif-opening2.js`, 24/24): narasi layar
  hitam maju otomatis tanpa input setelah jeda baca ±6,8 detik; seluruh 18 baris dari
  5 scene tampil berurutan tanpa `lewati()`, teks di layar cocok dengan naskah untuk
  ke-18 baris, dan papan nama ke-9 dialog sesuai pembicara (`Rangga`, `Kepala Desa`);
  baris terakhir menutup overlay dan masuk `Ingame Eksplor` dengan kanvas kota terisi
  serta HUD tampil; memilih Mulai Game lagi dari menu memutar ulang cutscene dari
  Scene 1 baris 1; panggilan ganda `mulaiGame()` diabaikan; pada jendela non-16:9
  (1024x768) overlay pas dengan kotak kanvas (bukan seluruh jendela) dan panggung
  1920x1080 tetap 16:9.

- Regresi lama dijalankan ulang setelah cutscene ditambahkan (harness di luar repo
  disesuaikan: `test-awal`, `test-cepat`, `main-penuh-repo` melewati cutscene lewat
  `__jejakOpening.lewati()`; `test-laporan`, `verif-gui2`, `verif-gui3`, `diag-ui`
  memakai `__jejakMenu.mulaiLangsung()`): `test-splash` 11/11, `test-cepat` 7/7,
  `test-awal` 20/20, `verif-gui2` EXIT=0 (HUD, papan kota, pause tampil; tanpa request
  gagal), `verif-gui3` EXIT=0 (dialog, debat, ending, Phase, Ganti Hari, Ingame tanpa
  tekstur invalid), `test-laporan` 65/65, `main-penuh-repo.js` EXIT=0 (ending
  *"Festival yang bernapas"* lalu kembali ke `Ingame Eksplor`), backend `npm test`
  43/43.

- Laporan Dampak Lingkungan diuji ujung-ke-ujung (`test-laporan.js`, 65/65):
  mulai game membuat ID pemain anonim baru; 3 fasilitas, 6 debat warga (30 argumen),
  dan 30 keputusan tercatat nyata di MariaDB/MySQL; tombol Kembali ending membuka
  laporan di atas `Main_Menu`; laporan menampilkan ending, 4 kartu ringkasan,
  persentase Evidence/Consequence/Empathy/Listen, 30 baris riwayat keputusan,
  3 evaluasi, dan kalimat penutup persis; tombol laporan kembali ke menu utama;
  Mulai Game berikutnya membuat sesi baru tanpa menimpa laporan lama; backend mati
  tidak memblokir permainan maupun menimbulkan error modul.

- 26 scene dimuat lengkap (semua resource yang dipakai tersedia di disk).
- Alur `Main_Menu → START → Ingame Eksplor` langsung masuk gameplay,
  melewati `Bridging_Scene` dan `Cutscene` pembuka.
- `Kevin` bisa bergerak kiri/kanan (tombol panah atau A/D) di `Ingame Eksplor`.
- Alur `START → Ingame Eksplor` diverifikasi lewat klik pada bendera START; scene
  `Ingame Eksplor` termuat dan Kevin muncul di posisi awal.
- Debat konfrontasi warga diuji: menang/kalah, `COBA LAGI`/`LANJUT BERJALAN`,
  koin, dan callback `onWin`/`onFail` berjalan. Setelah debat selesai, pemain
  **tetap di `Ingame Eksplor`**, `Day`/`Phase` tidak berubah, dan posisi
  `Kevin`/panorama persis seperti sebelum debat.
- Kontrol keyboard debat diuji: `Space`, `Enter`, `1`–`3`, panah, dan `P`.
- Build sumber diuji dengan aset `.png` (fallback otomatis) pada 1200×900; overlay
  tetap 16:9, terpusat, dan letterbox aktif.
- Diuji di jendela 1600×700 (non-16:9): kanvas 1920×1080 diskalakan proporsional
  dan dipusatkan, klik START tetap mengenai tombolnya.
- `Ingame Eksplor` dan seluruh minigame tampil; `Minigame Sampah` merespons klik dan
  tombol H/J/K/L (skor mulai dari 0/100).
- `Typing minigame` menampilkan layar laptop dengan prompt "click to start".
- HUD kota diuji 20/20: HUD Figma tampil, nomor hari `01` dan fase `PAGI` terbaca,
  plakat quest bisa diklik membuka panel **DETAIL QUEST** (judul, tiga warga, status,
  sisa warga) dan tombol × menutupnya, HUD bawaan (tanggal, fase, "?", plakat kota)
  tersembunyi, klik LATIHAN DEBAT membuka dialog latihan, TOLAK
  menutupnya dan HUD kembali normal, klik kedua berturut-turut tetap bekerja, HUD
  hilang di scene lain lalu pulih saat kembali ke kota. Ditambah 17/17 uji ukur
  jendela (1280×720, 1600×700, 900×900): panggung HUD selalu sama persis dengan
  kotak kanvas. Kesetiaan piksel terhadap `acuan-gui.png` pada 1920×1080:
  hari 0,8 %, quest 3,7 %, aksi 4,4 % (selisih hanya di tepi huruf).
- Penghapusan PROGRESS + obrolan `F` lama diuji (`uji-hapus-f`): `Ingame Eksplor`,
  `tutotrial`, dan `Event_Nongkrong` termuat tanpa `Prezz_F`, `progress_button`,
  `Sekilas_Ingfo`, maupun `lu_kata_lucu_begitu` (semuanya 0 instance, termasuk
  setelah scene dimuat ulang), latar tetap bisa digeser dengan `D` (Kevin berjalan),
  dan konsol bersih.
- Penghapusan peta & statistik diuji 12/12 (`test-peta-stat`): data proyek tinggal
  26 scene tanpa `Maps Page`, `Map.mp3` tidak lagi terdaftar, `code3.js` tidak dimuat,
  semua objek statistik berjumlah 0, tombol **M** tidak memindahkan scene, objek kota
  lain tetap utuh, dan konsol bersih.
- Papan Kota diuji 49/49 (`test-papan`): saldo koin & bangunan terbaca dari
  `localStorage`, Mulai Game mereset koin/bangunan, papan tampil di Siteba dan sudah
  dalam jangkauan saat pemain muncul, petunjuk `E · BUKA PAPAN` muncul, panel terbuka
  lewat tombol E maupun klik papan, game dipause selama panel terbuka dan lanjut lagi
  setelah ditutup (Esc maupun E — tanpa memicu menu jeda game atau dialog NPC, dan
  tombol E tidak tertinggal dalam keadaan tertekan), kursor native tetap terlihat
  selama panel terbuka (kursor gambar game sudah dihapus),
  tombol terkunci saat koin kurang, pembelian memotong saldo dan menandai slot/kartu,
  menang debat cerita menambah 20 koin, LATIHAN DEBAT (Simulasi, bisa diulang) tidak
  memberi koin, papan hilang di kota lain, dan saldo bertahan setelah halaman dimuat
  ulang.
- Peta kedua (Bazar) diuji 38/38 (`test-peta2`): modul termuat tanpa mengunduh gambar
  bazar saat menu tampil, kota pertama tetap Siteba dengan panorama di posisi awal,
  berjalan jauh ke kanan tidak memindahkan peta, ujung kanan Siteba memicu pindah
  (petunjuk *"Jalan terus ke Bazar"* muncul lebih dulu), latar & animasi `Front`
  berganti ke Bazar, Kevin muncul di tepi kiri, plakat lokasi HUD menulis `BAZAR`,
  Papan Kota tidak ikut, Kevin bisa berjalan dan panorama bazar bergeser, tepi kiri
  Bazar memicu balik ke Siteba (petunjuk *"Balik ke Siteba"*), lapisan Siteba pulih,
  serta `replace()` scene saat `Location_Now = Bazar` langsung memakai latar bazar
  dengan lapisan Siteba tetap tersembunyi dan konsol bersih.
- Perpindahan NPC kota pertama diuji 36/36 (`test-debat-npc`): Siteba kosong dari
  karakter, Galih (fase 1) dan Arum (fase 2) hanya tampil di Bazar, keduanya berdiri di tanah
  dan tidak menumpuk, kerumunan lama (`Enpisi_*`, `Sahana`) beserta balon
  obrolannya sudah tidak ada, serta setelah debat
  `Simulasi` maupun `Real` hari/fase/lokasi, posisi Kevin, dan panorama tidak berubah.
- Warga pemberi quest diuji 234/234 (`test-npc-quest`): Siteba hanya berisi **Pak Rusdi**
  (setinggi warga ±330 px, ikut bergeser bersama panorama, **berada di layer
  Kevin dengan z-order di bawahnya sehingga tergambar di belakang Kevin saat
  bertumpuk**) sementara Pak Agus, Bang Remi, dan Rian tidak ada di sana, `F` di
  kejauhan diabaikan, pil
  *"F Bicara"* muncul sendiri saat didekati, **pil itu bisa diklik dengan mouse
  sungguhan** dan duduk tepat di atas kepala warga tanpa menutupi badannya, klik di
  kanvas memajukan satu baris dan **tidak pernah meruntuhkan dialog**: klik saat
  baris masih diketik hanya menyelesaikan ketikan (tidak melompati baris),
  letterbox/papan nama/gelembung tetap di posisi buka, dialog tetap terbuka, dan
  klik itu tidak tercatat di `InputManager` game, **dialog memakai objek bawaan
  game** (letterbox, papan
  nama + profesi, potret *bust* di layer `Yuser Interfes` z 114, teks diketik
  bertahap) dan tidak ada lagi kotak dialog HTML, kursor native tetap terlihat
  selama dialog (kursor gambar game sudah dihapus), `F`
  membuka dialog dan memberi quest *"Cari tahu bagaimana sampah bisa mencemari
  sungai"* dengan penghitung HUD `0/3`, jalan terus ke kanan memindahkan pemain ke
  Bazar tempat **ketiga warga muncul setinggi warga** (Pak Rusdi tidak ikut),
  mengobrol dengan Pak Agus/Bang Remi/Rian menutup dialog lalu **membuka debat
  `Warga`** dan menaikkan penghitung `1/3` → `2/3` → `3/3` (bicara ulang hanya
  memberi pengingat, debat tidak dibuka lagi). Di `3/3` **quest belum selesai**:
  plakat HUD berganti jadi *"Kembali ke Pak Rusdi"*, pil di atas Pak Rusdi jadi
  *"F Lapor"*, dan baru dialog laporan yang memicu tirai hitam + `Day` menjadi 2 +
  HUD `02` + toast *QUEST BARU* untuk tahap 2 (*"Cari cara warga bazar mengurangi
  sampah"*, `0/3`, warga Tatang/Mamak Mamak/Ilham — trio hari 1 hilang). Debat warga
  hari 2 yang sengaja dikalahkan (1 dari 4 jawaban tepat) menampilkan tombol
  **LANJUT BERJALAN** (bukan `COBA LAGI`), memberi **5 koin** (bukan 20), tetap
  menaikkan penghitung ke `1/3`, mencatat warga itu **gagal**, dan setelah itu
  pil/`F` di dekatnya tidak membuka dialog maupun debat lagi. Panel **DETAIL
  QUEST** (diklik dari plakat) menampilkan judul tahap, tiga warga, status
  *Gagal/Sudah/Belum*, dan sisa warga, lalu tertutup lewat tombol ×. `Esc` menutup
  dialog tanpa memberi quest maupun membuka menu jeda, balik ke Siteba memunculkan
  Pak Rusdi lagi, tidak ada lagi prompt `F` lama (objek `Prezz_F`/`Sekilas_Ingfo`/
  `lu_kata_lucu_begitu` sudah dihapus, `promptTerkunci()` = 0), Mulai Game mengulang
  quest dari awal (tahap 1, daftar gagal kosong), serta tidak ada scene `pause` yang
  terbuka setelah `Esc` ditelan lalu pindah peta. Konsol bersih.
- Lima ronde tiap warga diuji (`uji-ronde`): keenam warga terbuka dengan
  `ronde: 5` dan target meter 69.
- Ending hari 3 diuji (`uji-ending`): dengan riwayat debat 6×5/5 dan papan 3/3,
  Siteba tidak lagi berisi Pak Rusdi (`posisiNpc()` null, `jumlahTokoh` 0), Bazar
  berisi satu NPC di x 2600, dialog terima kasih lima baris menyebut festival dan
  kesadaran warga, lalu layar ending **baik** (*"Festival yang bernapas"*, nilai
  100/100/100) tampil dan quest ditandai selesai. `pratinjau()` diuji dua arah:
  debat 7/30 + papan 1/3 → 23/33 → **27** (buruk), dan tanpa debat/papan → 0
  (buruk). Ambang diuji tepat di batasnya: debat 100 + papan 0 → **60 = baik**,
  debat 98 + papan 0 → **59 = buruk**. Kartu **buruk** juga ditampilkan sungguhan
  (`tampil()`): kelas `je-buruk` menggantikan `je-baik`, judul *"Festival yang
  terburu-buru"*, label `ENDING BURUK`, dan catatan menyebut jawaban tepat serta
  fasilitas yang kurang. Tombol **Kembali** menutup layar dan
  mengembalikan scene ke `Main_Menu` dengan overlay menu tampil lagi, tanpa error
  konsol baru.
- Kehalusan warga quest + Papan Kota diuji non-headless (`uji-halus.js`, 10/10):
  pada ~53 fps, saat panorama bergerak, selisih posisi warga terhadap panorama
  **0,00 px** dan papan **0,00 px** tiap frame, tidak pernah diam lebih dari satu
  frame. Sebagai pembanding, pembaruan 120 ms akan tertinggal ~179 px — itulah
  "patah-patah" yang dulu terlihat.
- Modul teman-teman diuji 35/35 (`test-modul`): kedua modul termuat, tirai menutup
  sebelum pekerjaan dijalankan dan membuka sesudahnya, permintaan kedua selama tirai
  berjalan ditolak, kunci dilepas setelah selesai, cermin otomatis membuat slot 0
  lengkap dengan hari/lokasi/adegan, slot yang isinya rusak hanya menghasilkan pesan
  (halaman tetap hidup), penghitung waktu bermain ikut dipulihkan saat slot dibuka,
  tombol Lanjutkan tetap tampil walau seluruh berkas `GDJS_` mentah sudah dihapus, dan
  klik-nya memulihkan berkas itu dari slot lalu memuat `Location_Now` + `Day` dengan
  benar. Konsol bersih.
- Splash pembuka diuji 11/11: `firstLayout` = `Main_Menu`, scene `opening` tidak
  pernah dimuat, `showGDevelopSplash`/`showProgressBar` mati, `minDuration` 0,
  boot ke menu **1,9 detik** (sebelumnya 23,5 detik), dan gambar splash
  (Gemastik/Balatrologi/JEJAK) tidak diunduh sama sekali.
- Transisi menu → kota diuji 12/12: menu tetap responsif (hover selesai < 700 ms) dan
  aset kota sengaja belum dimuat saat menu tampil. Saat Mulai ditekan, overlay langsung
  berstatus memuat (redup + kursor tunggu) dan **tidak pernah** terbuka selama scene
  masih `Main_Menu` — diukur dengan mencuplik scene + `display`/`opacity` overlay tiap
  40 ms, jadi kilasan menu bawaan GDevelop tidak bisa lolos. Tirai juga terbukti dibuka
  karena **frame kota sudah ada**, bukan karena timeout, dan seluruh latar sudah
  tergambar (pita atas/tengah/bawah 67/98/65 %; sebelumnya sempat 0 % lalu 49 % alias
  bingkai hitam). `test-final` 25/25 dan `test-lanjut` 34/34 kini menunggu overlay
  benar-benar hilang, bukan menebak lewat `sleep`.
- Audio Howler berstatus `running` setelah klik pertama.
