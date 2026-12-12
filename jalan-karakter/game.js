/* ============================================================================
   game.js — KERANGKA KOSONG: karakter jalan + kamera mengikuti pemain
   ----------------------------------------------------------------------------
   File ini TIDAK berisi kode. Isinya hanya petunjuk, urut dari 1 sampai 10.
   Tugasmu: tulis sendiri sampai karakter bisa jalan ke kiri/kanan DAN kamera
   menyusulnya.

   Dunia lebih lebar dari layar (2400 vs 960). Itu keputusan yang mengubah
   segalanya, jadi pahami dulu tiga ide di bawah sebelum menulis satu baris.

   ----------------------------------------------------------------------------
   TIGA IDE POKOK (kalau ini tidak jelas, sisanya akan kacau)
   ----------------------------------------------------------------------------
   1. KOORDINAT DUNIA vs KOORDINAT LAYAR

      player.x disimpan dalam koordinat DUNIA, rentangnya 0 .. 2400.
      Saat MENGGAMBAR, baru diubah:  screenX = player.x - cam.x, rentang 0..960.

      JANGAN pernah menyimpan posisi layar di dalam data game. Kalau
      player.x berisi posisi layar, begitu kamera bergerak semua logika lain
      (tabrakan, jarak NPC, trigger, penyimpanan save) ikut rusak — dan
      rusaknya pelan, jadi sulit dilacak.

   2. CLAMP KAMERA

      Kamera tidak boleh memperlihatkan area di luar dunia. Batas atasnya
      WORLD_WIDTH - VIEW_W, BUKAN WORLD_WIDTH. Tanpa ini, di ujung peta
      terlihat bidang kosong dan pemain seolah berjalan di luar dunia.

   3. DEADZONE

      Kotak mati di tengah layar. Selama pemain masih di dalamnya, kamera
      tidak bergerak sedikit pun. Tanpa deadzone, kamera ikut bergeser setiap
      pemain bergerak 1 piksel; latar belakang terasa gemetar terus.

   ----------------------------------------------------------------------------
   CARA PAKAI FILE INI
   ----------------------------------------------------------------------------
     - Kerjakan satu bagian, muat ulang browser, cek hasilnya.
     - Tiap bagian punya CARA CEK. Jangan lanjut sebelum lolos.
     - Bagian 8g (kamera) baru ada gunanya setelah 8a-8f (gerak) benar.
       Kalau pemain tidak bergerak, kamera juga tidak akan bergerak.
     - File pendamping: index.html (markup, sudah disediakan), style.css
       (kosong, isi lebih dulu), README.md (urutan besar + daftar jebakan).

   Satu-satunya baris kode di file ini adalah 'use strict' di bawah. Itu
   disengaja: dengan mode ketat, menulis `player` tanpa `const` langsung
   menghasilkan error, bukan diam-diam membuat variabel global.
   ========================================================================== */
'use strict';


/* ============================================================================
   1. KONFIGURASI
   ----------------------------------------------------------------------------
   Semua ANGKA yang mengatur "rasa" gerak dan kamera dikumpulkan di satu tempat.

   TULIS SENDIRI: satu objek CONFIG berisi

     Ukuran jendela kamera
       VIEW_W  960        lebar layar dalam piksel
       VIEW_H  540        tinggi layar

     Ukuran dunia
       WORLD_WIDTH  2400  lebar dunia (2,5x layar)
       GROUND_Y     452   garis tanah, tempat kaki berpijak

     Gerak pemain
       SPEED   210        kecepatan jalan maksimum (piksel/detik)
       ACCEL  1500        percepatan (piksel/detik^2)
       DECEL  2200        perlambatan, sengaja LEBIH BESAR dari ACCEL
       MARGIN   40        jarak aman pemain dari tepi dunia

     Sprite
       SPRITE_SCALE 1.5
       FRAME_W 64, FRAME_H 96

     Kamera (obyek bersarang, karena yang diatur orang berbeda)
       DEADZONE_W  300    lebar kotak mati
       SMOOTH       7     makin besar makin cepat menyusul
       LOOKAHEAD    0     geser kamera ke arah hadap (0 = mati)

   KENAPA DECEL lebih besar dari ACCEL: berhenti harus terasa lebih responsif
   daripada mulai berjalan. Kalau sama, karakter terasa meluncur.

   KENAPA MARGIN ada: tanpa itu pemain bisa berhenti tepat di tepi dunia dan
   separuh badannya keluar gambar.

   CARA CEK: belum bisa dicek. Dipakai mulai bagian 8.
   ========================================================================== */



/* ============================================================================
   2. CANVAS
   ----------------------------------------------------------------------------
   TULIS SENDIRI:
     - ambil elemen canvas lewat id, lalu konteks '2d'
     - fungsi `fitCanvas` yang mengatur:
         cvs.width  = CONFIG.VIEW_W x dpr
         cvs.height = CONFIG.VIEW_H x dpr
       dengan dpr = min(devicePixelRatio, 2)
     - SETELAH mengubah width/height, panggil ctx.setTransform(dpr,0,0,dpr,0,0)
     - panggil fitCanvas() sekali, lalu daftarkan ke event 'resize'

   KENAPA dpr dibatasi 2: di HP dengan DPR 3, canvas 960x540 jadi 2880x1620
   piksel. Kelihatan lebih tajam, tapi FPS jatuh dan baterai boros.

   KENAPA setTransform WAJIB: mengubah cvs.width mereset seluruh transform.
   Tanpa setTransform, semua koordinat yang kamu tulis jadi salah skala dan
   gambar tampak raksasa.

   JEBAKAN: mengatur ukuran canvas lewat CSS saja. Itu hanya meregangkan
   gambar 960x540, bukan menambah ketajaman.

   CARA CEK: di console, `cvs.width` harus 960 (atau 1920 di layar DPR 2).
   ========================================================================== */



/* ============================================================================
   3. INPUT
   ----------------------------------------------------------------------------
   TULIS SENDIRI: objek `keys` berisi penanda kiri dan kanan, lalu:

     keydown
       - panah kiri / A   -> keys.left = true
       - panah kanan / D  -> keys.right = true
       - C                -> balik nilai cam.follow (matikan/nyalakan kamera)
       - F1               -> balik atribut hidden pada panel HUD
       - preventDefault untuk panah dan F1

     keyup
       - matikan penanda yang sesuai

     blur
       - matikan SEMUA penanda

     pointerdown / pointerup / pointercancel / pointerleave pada canvas
       - separuh kiri = kiri, separuh kanan = kanan
       - hitung dari kotak canvas: (e.clientX - rect.left) / rect.width
       - JANGAN dari window, karena canvas tidak selalu selebar jendela
         (letterbox!)

   KENAPA status, bukan event: 'keydown' terpicu berulang dengan jeda tidak
   teratur saat ditahan. Menggerakkan karakter di dalam event membuat geraknya
   tersendat dan "sedang ditekan" tidak bisa dideteksi.

   KENAPA 'blur': pindah jendela saat tombol ditahan berarti 'keyup' tidak
   pernah datang. Tombol nyangkut, karakter jalan terus. Hanya muncul saat
   alt-tab, jadi sulit diduga.

   JEBAKAN: memakai e.key. Huruf besar/kecil dan layout keyboard mengubahnya.
   Pakai e.code ('KeyA', 'ArrowLeft') yang tidak berubah.

   CARA CEK: tahan panah kanan, jalankan `keys` di console — harus true, dan
   kembali false setelah dilepas.
   ========================================================================== */



/* ============================================================================
   4. ASET
   ----------------------------------------------------------------------------
   TULIS SENDIRI:
     - Image baru
     - penanda `sheetReady` yang jadi true di onload
     - onerror yang mencatat pesan jelas (sebut kemungkinan file://)
     - baru setelah itu set .src = 'assets/gala-sheet.png'

   KENAPA perlu penanda: drawImage sebelum gambar selesai dimuat tidak
   menggambar apa pun DAN tidak menghasilkan error. Halaman terlihat kosong
   tanpa sebab.

   CARA CEK: `sheet.complete && sheet.naturalWidth > 0` harus true.

   JEBAKAN: membuka index.html dengan dobel-klik. Protokol file:// membuat
   browser menolak membaca piksel gambar ke canvas. Harus lewat server.
   ========================================================================== */



/* ============================================================================
   5. STATE
   ----------------------------------------------------------------------------
   DUA objek. Jangan digabung — pemain dan kamera adalah dua hal terpisah.

   `player`:
     x        300        koordinat DUNIA (bukan layar!)
     y        GROUND_Y   titik kaki
     vx       0          kecepatan horizontal
     facing   1          1 = kanan, -1 = kiri
     anim     'idle'
     animTime 0
     frame    0

   `cam`:
     x        0          titik KIRI jendela kamera, juga koordinat dunia
     follow   true       tombol C mematikan ini

   KENAPA cam.x mulai dari 0, bukan dari tengah: kamera adalah jendela di
   atas dunia. Saat mulai, jendela itu ada di ujung kiri dunia.

   CARA CEK: `player` dan `cam` muncul di console dengan properti di atas.
   ========================================================================== */



/* ============================================================================
   6. ANIMASI
   ----------------------------------------------------------------------------
   Isi spritesheet (8 kolom, tiap kolom 64x96):
     kolom 0-1 -> idle
     kolom 2-7 -> walk

   TULIS SENDIRI: objek ANIMS dengan kunci `idle` dan `walk`, tiap kunci
   berisi kolom awal (start), jumlah frame (count), dan fps.

   KENAPA frame dihitung dari waktu, bukan `frame++`: dengan `frame++`
   kecepatan animasi ikut FPS. Di monitor 144 Hz langkahnya 2,4x lebih cepat
   dan terlihat berkedip.

   CARA CEK: ANIMS.walk.start = 2, count = 6.
   ========================================================================== */



/* ============================================================================
   7. UTILITAS
   ----------------------------------------------------------------------------
   TULIS SENDIRI:

     approach(nilai, target, langkah)
       geser nilai menuju target maksimal sejauh langkah.
       Kalau sudah sama, kembalikan target.

     clamp(nilai, bawah, atas)
       tahan nilai dalam rentang.

     worldToScreen(x)
       kembalikan x - cam.x. HANYA di sini posisi layar boleh dibuat.

     Batas kamera (hitung SEKALI, di luar fungsi):
       CAM_MIN = 0
       CAM_MAX = max(0, WORLD_WIDTH - VIEW_W)

     Batas pemain (juga sekali):
       HALF_SPRITE  = (FRAME_W x SPRITE_SCALE) / 2
       LEFT_LIMIT   = MARGIN + HALF_SPRITE
       RIGHT_LIMIT  = WORLD_WIDTH - MARGIN - HALF_SPRITE

   KENAPA max(0, ...) pada CAM_MAX: kalau dunia lebih sempit dari layar,
   batasnya jadi negatif dan clamp akan membalik nilainya.

   KENAPA HALF_SPRITE: titik acuan pemain ada di TENGAH KAKI, bukan pojok
   kiri. Tanpa kompensasi setengah lebar, pemain bisa setengah keluar layar.

   CARA CEK: clamp(150, 0, 100) = 100. approach(0, 100, 10) = 10.
   CAM_MAX harus 1440 (2400 - 960).
   ========================================================================== */



/* ============================================================================
   8. UPDATE — inti seluruh file ini
   ----------------------------------------------------------------------------
   Mengubah state berdasarkan input dan waktu. Tidak menggambar apa pun.

   URUTANNYA (jangan diacak):

     a. ARAH
        dir = (kanan ? 1 : 0) - (kiri ? 1 : 0)     hasilnya -1, 0, atau +1

     b. KECEPATAN
        targetVx = dir x SPEED
        laju     = (dir === 0) ? DECEL : ACCEL
        player.vx = approach(player.vx, targetVx, laju x dt)

     c. POSISI
        player.x += player.vx x dt
        Hitung dulu kecepatan, baru posisi. Membalik urutannya membuat gerak
        tertinggal satu frame.

     d. BATAS DUNIA
        player.x = clamp(player.x, LEFT_LIMIT, RIGHT_LIMIT)
        Kalau menyentuh batas, paksa vx = 0 ke arah itu supaya kecepatan tidak
        menumpuk saat tombol masih ditahan.

        PERHATIAN: ini batas DUNIA, bukan batas layar. Pemain boleh jauh di
        luar layar. Inilah bedanya dengan game satu-layar.

     e. ARAH HADAP
        vx > +6  -> facing = 1
        vx < -6  -> facing = -1
        Ambang 6 penting: saat deselerasi, vx mendekati nol dan tanpa ambang
        arah hadap berkedip-kedip.

     f. ANIMASI
        moving   = abs(vx) > 6
        nextAnim = moving ? 'walk' : 'idle'
        Kalau anim BERGANTI: reset animTime dan frame.
        animTime += dt
        speedRatio = moving ? clamp(abs(vx)/SPEED, 0.55, 1) : 1
        frame = anim.start + (floor(animTime x anim.fps x speedRatio) % anim.count)

        speedRatio membuat langkah ikut melambat saat pemain berjalan pelan,
        supaya tidak terlihat seperti jalan di tempat.

     g. KAMERA  <-- inti bagian ini
        if (!cam.follow) return;      // tombol C mematikan seluruh blok ini

        (i) POSISI IDEAL — pemain selalu di tengah layar
            desired = player.x - VIEW_W / 2

        (ii) LOOKAHEAD — opsional, geser ke arah hadap
            if (LOOKAHEAD > 0) desired += (facing x LOOKAHEAD) / 2

        (iii) DEADZONE — selama pemain di kotak tengah, kamera diam
            dzCenter = cam.x + VIEW_W / 2
            dzHalf   = DEADZONE_W / 2
            if (player.x >= dzCenter - dzHalf && player.x <= dzCenter + dzHalf)
              desired = cam.x

        (iv) CLAMP — jangan keluar dunia
            desired = clamp(desired, CAM_MIN, CAM_MAX)

        (v) SMOOTHING — menyusul dengan halus, bebas FPS
            t = 1 - Math.exp(-SMOOTH x dt)
            cam.x += (desired - cam.x) x t
            cam.x = clamp(cam.x, CAM_MIN, CAM_MAX)   // jaga pembulatan

   KENAPA rumus exp: pembanding yang salah adalah
       cam.x += (desired - cam.x) x 0.1
   Itu benar di 60 FPS, tapi di 144 Hz kamera menyusul 2,4x lebih cepat.
   Dengan (1 - exp(-k x dt)) hasilnya sama di FPS berapa pun, dan rasanya
   paling enak: tidak kenyal seperti spring, tidak kaku seperti menempel.

   KENAPA urutan (iii) sebelum (iv): deadzone dihitung dari posisi kamera
   sekarang, lalu hasilnya dibatasi dunia. Membalik urutannya membuat kamera
   "ingin" keluar dunia lebih dulu, lalu dipotong, dan geraknya jadi aneh di
   tepi peta.

   CARA CEK:
     - Tahan panah kanan: pemain bergerak, kamera mulai menyusul setelah
       pemain melewati deadzone.
     - HUD: Dunia X naik, Kamera X ikut naik, Layar X tetap di kisaran 330..630.
     - Jalan ke ujung kanan: Kamera X berhenti di 1440, pemain tetap bisa
       maju sampai 2312.
   ========================================================================== */



/* ============================================================================
   9. RENDER
   ----------------------------------------------------------------------------
   Menggambar state. Tidak mengubah variabel game.

   Lapisan, dari belakang ke depan, dengan pengali parallax berbeda:

     LANGIT      gradien, tidak digeser sama sekali (paling jauh)
     MATAHARI    sx = 720 - cam.x x 0.08
     GEDUNG JAUH sx = x - cam.x x 0.3      + atap segitiga
     TENDA BAZAR sx = x - cam.x x 0.62     + tiang + meja
     TANAH       gradien selebar layar, plus garis penanda tiap 80 px dunia
                 yang digeser penuh: wx - cam.x
     PROPERTI    tong sampah / peti / papan, sx = x - cam.x
     PEMAIN      sx = player.x - cam.x

   KENAPA parallax: kalau kamera bergeser 300 px, gedung jauh hanya bergeser
   90 px sementara tong sampah bergeser penuh 300 px. Beda kecepatan itulah
   yang menciptakan kedalaman, tanpa perlu aset 3D.

   JEBAKAN: memakai pengali sama untuk semua lapisan. Hasilnya flat dan
   parallax hilang — tanpa error apa pun. Ini paling sering terjadi karena
   lupa, bukan karena salah tulis.

   Bagian pemain WAJIB memakai pola ini:

     // bayangan
     ctx.save();
     ctx.globalAlpha = 0.28;
     ellipse di (screenX, GROUND_Y + 2)
     ctx.restore();

     // badan
     ctx.save();
     ctx.translate(screenX, player.y);     // pivot: tengah kaki
     ctx.scale(player.facing, 1);          // -1 = cermin
     ctx.drawImage(sheet,
                   frame x FRAME_W, 0, FRAME_W, FRAME_H,   // potongan
                   -drawW/2, -drawH, drawW, drawH);        // tujuan
     ctx.restore();

     // label state (opsional)
     teks 'WALK' / 'IDLE' di atas kepala

   KENAPA translate sebelum scale: scale(-1,1) tanpa translate mencerminkan
   dari titik (0,0), jadi karakter MELOMPAT POSISI tiap kali berbalik badan.
   Ini bug klasik kedua setelah deltaTime.

   KENAPA drawImage digeser -drawW/2 dan -drawH: supaya (x, y) jatuh di
   tengah kaki, bukan pojok kiri atas. Pivot yang konsisten adalah syarat
   agar bayangan, lompat, dan tabrakan nanti tidak perlu dihitung ulang.

   CARA CEK: pemain menghadap kanan; berjalan ke kiri badannya berbalik
   TANPA berpindah posisi. Latar bergerak lebih lambat daripada pemain.
   ========================================================================== */



/* ============================================================================
   10. GAME LOOP + HUD
   ----------------------------------------------------------------------------
   Dua bagian terpisah. 10a harus ada lebih dulu: tanpa loop, tidak ada yang
   bergerak di layar dan kamu tidak bisa mengecek apa pun.

   --- 10a. LOOP ---
   TULIS SENDIRI:
     - variabel `last`, nilai awal 0
     - fungsi loop(now):
         if (!last) last = now
         dt = (now - last) / 1000, lalu last = now
         batasi dt: maksimal 0,05 dan minimal 0
         update(dt); render(); requestAnimationFrame(loop)
     - panggil requestAnimationFrame(loop) sekali untuk memulai

   KENAPA dt dibatasi 0,05: kalau tab ditinggal 5 menit, dt bisa ratusan
   detik. Tanpa batas, pemain melompat jauh atau menembus batas dunia.
   KENAPA `if (!last) last = now`: pada frame pertama dt akan sama dengan
   seluruh waktu sejak halaman dibuka, dan itu nilai yang sangat besar.

   CARA CEK: karakter diam dengan animasi idle. Jalan pakai panah: pemain
   bergerak, tapi gambar latar belum ada (render masih kosong). Fokus ke
   angka dulu: Dunia X harus naik lewat HUD — kalau HUD belum ada, pakai
   console.

   --- 10b. HUD DAN PENANDA TEPI ---
   Tambahkan di dalam loop, dijalankan tiap 0,2 detik (bukan tiap frame):

     hud-world  = round(player.x)
     hud-cam    = round(cam.x)
     hud-screen = round(player.x - cam.x)
     hud-fps    = jumlah frame / waktu terkumpul
     hud-follow = cam.follow ? 'AKTIF' : 'DIAM'
     classList.toggle('off', !cam.follow) pada hud-follow

     edge-l: classList.toggle('on', cam.x <= CAM_MIN + 1)
     edge-r: classList.toggle('on', cam.x >= CAM_MAX - 1)

   KENAPA 5x per detik: menulis ke DOM tiap frame itu sia-sia. Mata tidak
   bisa membaca angka yang berubah 60x per detik — yang terlihat hanya kabur.

   KENAPA penanda tepi +1: cam.x berupa pecahan. Tanpa toleransi, penanda
   berkedip di angka 0,0001.

   CARA CEK:
     - Angka HUD masuk akal dan berubah saat pemain bergerak.
     - Tekan C: hud-follow jadi DIAM, pemain berjalan keluar layar, Layar X
       di luar 0..960, penanda tepi TIDAK menyala (kamera tidak mentok, hanya
       tidak mengikuti).
     - Tekan C lagi: kamera menyusul dengan halus.
     - Jalan ke ujung peta: penanda tepi menyala, Kamera X berhenti di 1440.
   ========================================================================== */



/* ============================================================================
   SETELAH SELESAI — buktikan sendiri
   ----------------------------------------------------------------------------
   Lakukan lima percobaan ini. Yang membedakan "menyalin kode" dan "mengerti"
   ada di sini, bukan di file yang sudah jadi.

   1. Tekan C. Kamera diam, pemain keluar layar. Bukti bahwa kamera dan pemain
      adalah dua entitas terpisah.

   2. Ubah DEADZONE_W jadi 0. Kamera gemetar tiap pemain bergerak.
      Ubah jadi 600. Kamera terasa malas. Cari angka yang pas.

   3. Ubah SMOOTH jadi 1000. Kamera kaku menempel seperti dempul.
      Ubah jadi 1. Kamera tertinggal seperti di dalam lumpur.

   4. Ubah pengali gedung jauh dari 0.3 jadi 1.0. Semua lapisan bergerak sama
      cepat dan kedalaman hilang total.

   5. Hapus clamp pada kamera. Jalan ke ujung peta: muncul bidang kosong.

   Lanjut berikutnya:
     - lompat: player.vy, gravitasi, cek tanah
     - tabrakan: daftar kotak penghalang, cek tiap frame
     - NPC: tiru struktur player, jangan baca input
     - ganti karakter: timpa assets/gala-sheet.png, sesuaikan ANIMS
   ========================================================================== */
