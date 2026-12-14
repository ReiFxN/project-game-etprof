/* ============================================================================
   kota-papan.js — Papan Kota: bangun fasilitas lingkungan dengan koin.

   Fitur:
   - Di kota pertama (Siteba) berdiri sebuah papan. Saat pemain mendekat,
     muncul petunjuk "TEKAN E". Klik papannya juga bisa.
   - Papan membuka panel berisi tiga pilihan pembangunan:
       Papan Larangan · Pembersihan Daur Ulang · Tempat Pembuangan Baru
     Setiap pilihan punya harga dalam koin.
   - Koin hanya didapat dengan memenangkan debat konfrontasi
     (lihat KOIN_MENANG dan pemanggilan tambahKoin() dari debate.js).
   - Fasilitas yang sudah dibangun tampil sebagai slot berwarna di papan dan
     tersimpan di localStorage, jadi tidak hilang saat halaman dimuat ulang.
     "Mulai Game" (permainan baru) mereset koin dan bangunan.

   Catatan teknis:
   - Papan digambar sebagai overlay HTML di atas kanvas, mengikuti posisi
     kamera. Kamera kota tidak pernah bergeser, tetapi posisinya tetap dibaca
     dari runtime supaya papan tidak meleset kalau nanti kamera bergerak.
   - Saat panel terbuka, game dipause supaya Kevin tidak berjalan sendiri;
     pause hanya dilepas kalau panel ini yang mempause.
   - Semua ukuran memakai piksel desain 1920 x 1080 (lihat kota-papan.css).
   ========================================================================== */

(function () {
  'use strict';

  var SCENE_KOTA = 'Ingame Eksplor';
  var ID_PAPAN = 'jejak-papan';
  var ID_PANEL = 'jejak-papan-panel';

  /* ------------------------------------------------------------- pengaturan */

  // Kota tempat papan berdiri. Tambahkan nama lokasi lain di sini kalau papan
  // mau ikut muncul di kota lain (nama = nilai variabel Location_Now).
  var LOKASI_PAPAN = ['Siteba'];

  // Titik berdiri papan di dunia (piksel desain). Y = garis tanah.
  // X dipilih supaya papan langsung terlihat dan sudah dalam jangkauan saat
  // pemain baru muncul di Siteba (Kevin muncul di x = 970).
  var PAPAN_X = 700;
  var PAPAN_Y = 1080;

  // Jarak maksimal Kevin ke papan supaya tombol E aktif (piksel dunia).
  var JANGKAUAN = 320;

  // Koin yang didapat setiap kali memenangkan satu debat.
  var KOIN_MENANG = 20;

  var SIMPAN_KUNCI = 'galagak-papan-v1';

  // Daftar fasilitas. Harga boleh diubah bebas; urutannya menentukan urutan
  // slot di papan dan urutan kartu di panel.
  var FASILITAS = [
    {
      kunci: 'larangan',
      nama: 'Papan Larangan',
      harga: 20,
      ket: 'Rambu tegak di tepi sungai: dilarang membuang sampah ke air.',
      ikon: 'larangan'
    },
    {
      kunci: 'daurUlang',
      nama: 'Pembersihan Daur Ulang',
      harga: 40,
      ket: 'Tempat memilah sampah plastik dan organik, sekaligus kerja bakti warga.',
      ikon: 'daurUlang'
    },
    {
      kunci: 'tps',
      nama: 'Tempat Pembuangan Baru',
      harga: 60,
      ket: 'Bak sampah besar pengganti tumpukan liar di bantaran sungai.',
      ikon: 'tps'
    }
  ];

  /* --------------------------------------------------------------- ikon SVG */

  var IKON = {
    larangan:
      '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="24" cy="24" r="17" fill="#FFFCF2" stroke="#D9243C" stroke-width="6"/>' +
      '<path d="M12.5 35.5L35.5 12.5" stroke="#D9243C" stroke-width="6" stroke-linecap="round"/>' +
      '</svg>',
    daurUlang:
      '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M14 17h20l-2.2 21.2a3 3 0 0 1-3 2.8H19.2a3 3 0 0 1-3-2.8L14 17Z" fill="#1E37BA" stroke="#161C29" stroke-width="3"/>' +
      '<path d="M10 17h28" stroke="#161C29" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M20 11h8" stroke="#161C29" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M22.5 25l7 7M29.5 25l-7 7" stroke="#FFD267" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>',
    tps:
      '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="7" y="16" width="34" height="23" rx="3" fill="#F2AE3C" stroke="#161C29" stroke-width="3"/>' +
      '<path d="M7 24h34" stroke="#161C29" stroke-width="3"/>' +
      '<rect x="14" y="9" width="20" height="8" rx="2" fill="#D9243C" stroke="#161C29" stroke-width="3"/>' +
      '<path d="M17 30h4M27 30h4" stroke="#161C29" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>'
  };

  /* ------------------------------------------------------------------ state */

  var data = { koin: 0, dibangun: {} };
  FASILITAS.forEach(function (f) { data.dibangun[f.kunci] = false; });

  var akarPapan = null;
  var panggungPapan = null;
  var papanEl = null;
  var petunjukEl = null;
  var slotEl = {};

  var akarPanel = null;
  var panggungPanel = null;
  var kotakPanel = null;
  var angkaKoinPanel = null;
  var lokasiPanel = null;
  var pesanEl = null;
  var kartuEl = {};

  var tampilPapan = false;
  var panelTerbuka = false;
  var mempause = false;
  var dekatPapan = false;
  var pesanTimer = 0;
  var lokasiTerakhir = '';

  /* ---------------------------------------------------------------- utilitas */

  function game() {
    return window.__galagakGame || null;
  }

  function sceneAktif() {
    var g = game();
    try {
      var stack = g && g.getSceneStack && g.getSceneStack();
      return stack && stack.getCurrentScene ? stack.getCurrentScene() : null;
    } catch (e) {
      return null;
    }
  }

  function namaScene() {
    var sc = sceneAktif();
    return sc && sc.getName ? sc.getName() : null;
  }

  function ambil(nama) {
    var sc = sceneAktif();
    if (!sc || !sc.getObjects) return [];
    try {
      return sc.getObjects(nama) || [];
    } catch (e) {
      return [];
    }
  }

  /* ---------------------------------------------------------------- kursor */

  // Sama seperti menu/npc-quest.js: game menyembunyikan kursor asli
  // (`hideCursor` di code4.js) dan menggambar kursornya sendiri di dalam
  // kanvas, sedangkan overlay HTML selalu di atas kanvas. Tanpa penanganan ini,
  // saat penunjuk berada di atas papan atau panel, kursornya "tenggelam" di
  // bawah GUI — tombolnya terasa tidak bisa diklik. Selama GUI kita disinggahi
  // (atau panel terbuka), objek `cursor` disembunyikan dan kursor asli dipakai.
  var OBJEK_KURSOR = ['cursor'];
  var kursorAktif = false;
  var hoverPapan = false;
  var hoverPanel = false;

  function kanvas() {
    var g = game();
    try {
      return g && g.getRenderer && g.getRenderer().getCanvas
        ? g.getRenderer().getCanvas() : null;
    } catch (e) {
      return null;
    }
  }

  function kursorPerlu() {
    return panelTerbuka || hoverPapan || hoverPanel;
  }

  function rawatKursor() {
    for (var i = 0; i < OBJEK_KURSOR.length; i++) {
      var daftar = ambil(OBJEK_KURSOR[i]);
      for (var j = 0; j < daftar.length; j++) {
        try {
          if (daftar[j].isVisible()) daftar[j].hide(true);
        } catch (e) {}
      }
    }
    var k = kanvas();
    // hideCursor() milik game menulis "none" ke kanvas tiap frame; nilai kita
    // ditulis sesudah renderAndStep, jadi bertahan sampai frame berikutnya.
    if (k && k.style.cursor !== 'default') k.style.cursor = 'default';
  }

  function pulihkanKursor() {
    for (var i = 0; i < OBJEK_KURSOR.length; i++) {
      var daftar = ambil(OBJEK_KURSOR[i]);
      for (var j = 0; j < daftar.length; j++) {
        try {
          daftar[j].hide(false);
        } catch (e) {}
      }
    }
    var k = kanvas();
    if (k) k.style.cursor = '';
  }

  function perbaruiKursor() {
    var perlu = kursorPerlu();
    if (perlu === kursorAktif) return;
    kursorAktif = perlu;
    if (perlu) rawatKursor();
    else pulihkanKursor();
  }

  // Panel ditutup / papan disembunyikan: jangan sampai keadaan hover lama
  // membuat kursor tertahan dalam mode "native".
  function lupakanHover() {
    hoverPapan = false;
    hoverPanel = false;
    perbaruiKursor();
  }

  function variabelGlobal(nama) {
    var g = game();
    try {
      var v = g && g.getVariables && g.getVariables();
      if (!v) return '';
      if (v.has && !v.has(nama)) return '';
      var item = v.get(nama);
      return item && item.getAsString ? item.getAsString() : '';
    } catch (e) {
      return '';
    }
  }

  function lokasiSekarang() {
    return String(variabelGlobal('Location_Now') || '').trim();
  }

  function dialogTerbuka() {
    var nama = ['Pesan_kesan', 'Ikut_mini', 'Tolak_mini'];
    for (var i = 0; i < nama.length; i++) {
      var daftar = ambil(nama[i]);
      for (var j = 0; j < daftar.length; j++) {
        try {
          if (daftar[j].isVisible()) return true;
        } catch (e) {}
      }
    }
    return false;
  }

  function el(tag, kelas) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    return node;
  }

  function lepasTombol() {
    try {
      var g = game();
      var im = g && g.getInputManager && g.getInputManager();
      if (im && im.releaseAllPressedKeys) im.releaseAllPressedKeys();
    } catch (e) {}
  }

  /* ------------------------------------------------------------- penyimpanan */

  function muat() {
    var mentah = null;
    try {
      mentah = window.localStorage.getItem(SIMPAN_KUNCI);
    } catch (e) {
      mentah = null;
    }
    if (!mentah) return;
    var isi = null;
    try {
      isi = JSON.parse(mentah);
    } catch (e) {
      isi = null;
    }
    if (!isi || typeof isi !== 'object') return;

    var koin = Number(isi.koin);
    data.koin = isFinite(koin) && koin > 0 ? Math.floor(koin) : 0;

    var dibangun = isi.dibangun && typeof isi.dibangun === 'object' ? isi.dibangun : {};
    FASILITAS.forEach(function (f) {
      data.dibangun[f.kunci] = dibangun[f.kunci] === true;
    });
  }

  function simpan() {
    try {
      window.localStorage.setItem(SIMPAN_KUNCI, JSON.stringify({
        v: 1,
        koin: data.koin,
        dibangun: data.dibangun
      }));
    } catch (e) {}
  }

  /* ---------------------------------------------------------------- bangun DOM */

  function bangunPapan() {
    if (akarPapan) return;

    akarPapan = el('div');
    akarPapan.id = ID_PAPAN;
    akarPapan.setAttribute('role', 'group');
    akarPapan.setAttribute('aria-label', 'Papan kota');

    panggungPapan = el('div', 'kp-panggung');

    papanEl = el('div', 'kp-papan');
    papanEl.setAttribute('role', 'button');
    papanEl.setAttribute('tabindex', '-1');
    papanEl.setAttribute('aria-label', 'Buka papan pembangunan kota');
    // Posisi papan sepenuhnya diatur lewat transform (lihat letakPapan), jadi
    // kotaknya ditambatkan di 0,0. Dengan begitu pergeseran tiap frame hanya
    // menyentuh compositor, tidak memicu layout ulang.
    papanEl.style.left = '0px';
    papanEl.style.top = '0px';

    papanEl.appendChild(el('div', 'kp-bayangan'));
    papanEl.appendChild(el('div', 'kp-tiang kp-tiang-kiri'));
    papanEl.appendChild(el('div', 'kp-tiang kp-tiang-kanan'));

    var pelat = el('div', 'kp-pelat');
    var kepala = el('div', 'kp-kepala');
    kepala.textContent = 'PAPAN KOTA';
    pelat.appendChild(kepala);

    var baris = el('div', 'kp-slot-baris');
    FASILITAS.forEach(function (f) {
      var slot = el('div', 'kp-slot');
      slot.setAttribute('data-fasilitas', f.kunci);
      slot.setAttribute('title', f.nama);
      slot.innerHTML = IKON[f.ikon] + '<span class="kp-slot-centang"></span>';
      baris.appendChild(slot);
      slotEl[f.kunci] = slot;
    });
    pelat.appendChild(baris);
    papanEl.appendChild(pelat);

    petunjukEl = el('div', 'kp-petunjuk');
    var tombolE = el('span', 'kp-tombol-e');
    tombolE.textContent = 'E';
    petunjukEl.appendChild(tombolE);
    var teksPetunjuk = el('span');
    teksPetunjuk.textContent = 'BUKA PAPAN';
    petunjukEl.appendChild(teksPetunjuk);
    papanEl.appendChild(petunjukEl);

    papanEl.addEventListener('click', function () {
      bukaPanel();
    });
    papanEl.addEventListener('mouseenter', function () {
      hoverPapan = true;
      perbaruiKursor();
    });
    papanEl.addEventListener('mouseleave', function () {
      hoverPapan = false;
      perbaruiKursor();
    });

    panggungPapan.appendChild(papanEl);
    akarPapan.appendChild(panggungPapan);
    document.body.appendChild(akarPapan);
  }

  function bangunPanel() {
    if (akarPanel) return;

    akarPanel = el('div');
    akarPanel.id = ID_PANEL;
    akarPanel.setAttribute('aria-hidden', 'true');

    var latar = el('div', 'kp-latar');
    latar.addEventListener('click', function () { tutupPanel(); });
    akarPanel.appendChild(latar);

    panggungPanel = el('div', 'kp-panggung');

    kotakPanel = el('div', 'kp-kotak');
    kotakPanel.setAttribute('role', 'dialog');
    kotakPanel.setAttribute('aria-modal', 'true');
    kotakPanel.setAttribute('aria-label', 'Papan kota: bangun fasilitas');
    kotakPanel.addEventListener('mouseenter', function () {
      hoverPanel = true;
      perbaruiKursor();
    });
    kotakPanel.addEventListener('mouseleave', function () {
      hoverPanel = false;
      perbaruiKursor();
    });

    // ---- kepala ----
    var atas = el('div', 'kp-atas');
    var kiriAtas = el('div');
    var judul = el('div', 'kp-judul');
    judul.textContent = 'BANGUN KOTA';
    kiriAtas.appendChild(judul);
    lokasiPanel = el('div', 'kp-lokasi');
    lokasiPanel.textContent = 'SITEBA · PADANG';
    kiriAtas.appendChild(lokasiPanel);
    atas.appendChild(kiriAtas);

    var koin = el('div', 'kp-koin');
    var ikonKoin = el('img');
    ikonKoin.src = 'menu/assets/gui/ikon-koin.svg';
    ikonKoin.alt = '';
    koin.appendChild(ikonKoin);
    angkaKoinPanel = el('div', 'kp-koin-angka');
    angkaKoinPanel.textContent = '0';
    koin.appendChild(angkaKoinPanel);
    var labelKoin = el('div', 'kp-koin-label');
    labelKoin.textContent = 'KOIN';
    koin.appendChild(labelKoin);
    atas.appendChild(koin);
    kotakPanel.appendChild(atas);

    // ---- tiga pilihan ----
    var opsi = el('div', 'kp-opsi');
    FASILITAS.forEach(function (f) {
      var kartu = el('article', 'kp-kartu');
      kartu.setAttribute('data-fasilitas', f.kunci);

      var ikon = el('div', 'kp-kartu-ikon');
      ikon.innerHTML = IKON[f.ikon];
      kartu.appendChild(ikon);

      var isi = el('div', 'kp-kartu-isi');
      var nama = el('h3', 'kp-kartu-nama');
      nama.textContent = f.nama;
      isi.appendChild(nama);
      var ket = el('p', 'kp-kartu-ket');
      ket.textContent = f.ket;
      isi.appendChild(ket);
      kartu.appendChild(isi);

      var kaki = el('div', 'kp-kartu-kaki');
      var harga = el('div', 'kp-harga');
      var ikonHarga = el('img');
      ikonHarga.src = 'menu/assets/gui/ikon-koin.svg';
      ikonHarga.alt = '';
      harga.appendChild(ikonHarga);
      var angkaHarga = el('span');
      angkaHarga.textContent = String(f.harga);
      harga.appendChild(angkaHarga);
      kaki.appendChild(harga);

      var tombol = el('button', 'kp-tombol');
      tombol.type = 'button';
      tombol.textContent = 'BANGUN';
      tombol.addEventListener('click', function () { bangun(f.kunci); });
      kaki.appendChild(tombol);
      kartu.appendChild(kaki);

      var cap = el('div', 'kp-cap');
      cap.textContent = 'SUDAH DIBANGUN';
      kartu.appendChild(cap);

      opsi.appendChild(kartu);
      kartuEl[f.kunci] = { kartu: kartu, tombol: tombol };
    });
    kotakPanel.appendChild(opsi);

    // ---- kaki ----
    var bawah = el('div', 'kp-bawah');
    var catatan = el('div', 'kp-catatan');
    catatan.innerHTML = 'Koin didapat dengan <b>memenangkan debat konfrontasi</b>. ' +
      'Setiap kemenangan = ' + KOIN_MENANG + ' koin.';
    bawah.appendChild(catatan);

    var tutup = el('button', 'kp-tutup');
    tutup.type = 'button';
    tutup.textContent = 'TUTUP';
    tutup.addEventListener('click', function () { tutupPanel(); });
    bawah.appendChild(tutup);
    kotakPanel.appendChild(bawah);

    pesanEl = el('div', 'kp-pesan');
    kotakPanel.appendChild(pesanEl);

    panggungPanel.appendChild(kotakPanel);
    akarPanel.appendChild(panggungPanel);
    document.body.appendChild(akarPanel);

    window.addEventListener('resize', ukur);
    document.addEventListener('fullscreenchange', ukur);
  }

  /* ------------------------------------------------------------------ skala */

  function kotakKanvas() {
    var g = game();
    var kanvas = null;
    try {
      kanvas = g.getRenderer().getCanvas();
    } catch (e) {}
    if (!kanvas) return null;
    return kanvas.getBoundingClientRect();
  }

  function ukur() {
    var kotak = kotakKanvas();
    if (!kotak) return;
    var skala = kotak.width / 1920;
    if (!isFinite(skala) || skala <= 0) skala = 1;
    [panggungPapan, panggungPanel].forEach(function (panggung) {
      if (!panggung) return;
      panggung.style.left = kotak.left + 'px';
      panggung.style.top = kotak.top + 'px';
      panggung.style.transform = 'scale(' + skala + ')';
    });
  }

  function kamera() {
    var sc = sceneAktif();
    var hasil = { x: 960, y: 540, zoom: 1 };
    if (!sc || !window.gdjs || !window.gdjs.evtTools || !window.gdjs.evtTools.camera) return hasil;
    var cam = window.gdjs.evtTools.camera;
    try {
      var x = cam.getCameraX(sc, '', 0);
      var y = cam.getCameraY(sc, '', 0);
      var z = cam.getCameraZoom(sc, '', 0);
      if (isFinite(x)) hasil.x = x;
      if (isFinite(y)) hasil.y = y;
      if (isFinite(z) && z > 0) hasil.zoom = z;
    } catch (e) {}
    return hasil;
  }

  // Panorama kota bergeser dengan menggeser objek Front, bukan dengan
  // memindahkan kamera. Jadi papan harus ikut bergeser sebesar posisi Front,
  // kalau tidak papannya terlihat menempel di layar saat kota berjalan.
  function gulir() {
    var daftar = ambil('Front');
    if (!daftar.length) return 0;
    try {
      var x = daftar[0].getX();
      return isFinite(x) ? x : 0;
    } catch (e) {
      return 0;
    }
  }

  function posisiPapan() {
    var cam = kamera();
    return {
      x: (PAPAN_X + gulir() - cam.x) * cam.zoom + 960,
      y: (PAPAN_Y - cam.y) * cam.zoom + 540,
      zoom: cam.zoom
    };
  }

  /* --------------------------------------------------------------- interaksi */

  function posisiGala() {
    var daftar = ambil('Kevin');
    if (!daftar.length) return null;
    try {
      return { x: daftar[0].getX(), y: daftar[0].getY() };
    } catch (e) {
      return null;
    }
  }

  function hitungDekat() {
    var gala = posisiGala();
    if (!gala) return false;
    // Jarak dihitung dalam koordinat layar: Kevin berdiri di tempat, kota yang
    // bergeser, jadi papan ikut bergeser bersama panorama.
    return Math.abs(gala.x - (PAPAN_X + gulir())) <= JANGKAUAN;
  }

  // Posisi papan saja — dipanggil setiap frame (lihat bingkai()), jadi isinya
  // harus ringan dan hanya menyentuh compositor: geseran ditulis ke transform,
  // bukan ke left/top, supaya tidak memicu layout ulang 60 kali per detik.
  var letakTerakhir = { x: null, y: null, zoom: null };

  function letakPapan() {
    if (!papanEl) return;
    var pos = posisiPapan();
    if (pos.x === letakTerakhir.x && pos.y === letakTerakhir.y && pos.zoom === letakTerakhir.zoom) return;
    letakTerakhir.x = pos.x;
    letakTerakhir.y = pos.y;
    letakTerakhir.zoom = pos.zoom;
    papanEl.style.transform =
      'translate(' + pos.x + 'px, ' + pos.y + 'px)' +
      ' translate(-50%, -100%) scale(' + pos.zoom + ')';
  }

  function perbaruiPapan() {
    if (!papanEl) return;
    letakPapan();

    dekatPapan = hitungDekat();
    var bisa = dekatPapan && !dialogTerbuka() && !panelTerbuka;
    papanEl.classList.toggle('kp-aktif', bisa);
    petunjukEl.classList.toggle('kp-dekat', bisa);
    // Papan berhenti bisa diklik (Kevin menjauh / dialog terbuka): lepaskan
    // keadaan hover supaya kursor gambar game tidak tertahan tersembunyi.
    if (!bisa && hoverPapan) {
      hoverPapan = false;
      perbaruiKursor();
    }

    // Kevin berjalan di belakang papan (papan ini overlay di atas kanvas), jadi
    // papannya dibuat sedikit tembus pandang saat itu.
    var gala = posisiGala();
    var belakang = !!gala && Math.abs(gala.x - (PAPAN_X + gulir())) < 110;
    papanEl.classList.toggle('kp-belakang', belakang);
  }

  /* ---------------------------------------------------------------- per frame */

  // Panorama bergeser tiap frame (60 kali per detik), sedangkan pemeriksaan
  // keadaan tadi hanya 180 ms sekali (5-6 kali). Kalau posisi papan ikut
  // dihitung di pemeriksaan itu, papan terlihat "patah-patah" — melompat
  // beberapa piksel setiap kali pemeriksaan jalan. Jadi posisinya dipisah:
  // digambar ulang setiap frame, sedangkan kelas/keadaannya tetap tiap 180 ms.
  var siapFrame = false;

  function bingkai() {
    if (!siapFrame) return;
    letakPapan();
    if (kursorAktif) rawatKursor();
  }

  // Kait dipasang sesudah renderAndStep milik game (lihat catatan di
  // menu/npc-quest.js): dengan begitu posisi panorama untuk frame ini sudah
  // final, dan papan bergeser pada frame yang sama dengan latar.
  function pasangKait() {
    var gdjs = window.gdjs;
    var proto = gdjs && gdjs.RuntimeScene && gdjs.RuntimeScene.prototype;
    if (!proto || typeof proto.renderAndStep !== 'function') return false;
    if (proto.__kpKait) return true;
    var asli = proto.renderAndStep;
    proto.renderAndStep = function () {
      var hasil = asli.apply(this, arguments);
      try {
        if (this === sceneAktif()) bingkai();
      } catch (e) {}
      return hasil;
    };
    proto.__kpKait = true;
    return true;
  }

  function mulaiFrame() {
    if (pasangKait()) return;
    // Cadangan kalau prototipe scene belum ada saat modul dimuat: coba pasang
    // kait lagi tiap frame, dan berhenti begitu berhasil.
    (function daur() {
      if (pasangKait()) { bingkai(); return; }
      window.requestAnimationFrame(daur);
      bingkai();
    })();
  }

  function perbaruiSlot() {
    FASILITAS.forEach(function (f) {
      var slot = slotEl[f.kunci];
      if (slot) slot.classList.toggle('kp-sudah', data.dibangun[f.kunci] === true);
    });
  }

  /* ------------------------------------------------------------------ panel */

  function perbaruiPanel() {
    if (!kotakPanel) return;
    angkaKoinPanel.textContent = String(data.koin);

    var lokasi = lokasiSekarang();
    var kota = variabelGlobal('Sekarang_dimana');
    var teks = (lokasi || 'SITEBA').toUpperCase();
    if (kota) teks += ' · ' + kota.toUpperCase();
    if (lokasiPanel.textContent !== teks) lokasiPanel.textContent = teks;

    FASILITAS.forEach(function (f) {
      var item = kartuEl[f.kunci];
      if (!item) return;
      var sudah = data.dibangun[f.kunci] === true;
      item.kartu.classList.toggle('kp-sudah', sudah);
      if (sudah) {
        item.tombol.textContent = 'SUDAH DIBANGUN';
        item.tombol.disabled = true;
      } else if (data.koin < f.harga) {
        item.tombol.textContent = 'KOIN KURANG';
        item.tombol.disabled = true;
      } else {
        item.tombol.textContent = 'BANGUN';
        item.tombol.disabled = false;
      }
    });
  }

  function bukaPanel() {
    if (panelTerbuka) return;
    if (namaScene() !== SCENE_KOTA) return;
    if (dialogTerbuka()) return;

    bangunPanel();
    perbaruiPanel();
    ukur();

    panelTerbuka = true;
    akarPanel.classList.add('kp-tampil');
    akarPanel.setAttribute('aria-hidden', 'false');
    papanEl.classList.remove('kp-aktif');
    petunjukEl.classList.remove('kp-dekat');

    var g = game();
    mempause = false;
    try {
      if (g && g.pause) {
        g.pause(true);
        mempause = true;
      }
    } catch (e) {
      mempause = false;
    }
    hoverPapan = false;
    perbaruiKursor();
    lepasTombol();
  }

  function tutupPanel() {
    if (!panelTerbuka) return;
    panelTerbuka = false;
    if (akarPanel) {
      akarPanel.classList.remove('kp-tampil');
      akarPanel.setAttribute('aria-hidden', 'true');
    }
    if (pesanEl) pesanEl.classList.remove('kp-tampil');
    window.clearTimeout(pesanTimer);

    if (mempause) {
      var g = game();
      try {
        if (g && g.pause) g.pause(false);
      } catch (e) {}
      mempause = false;
    }
    lupakanHover();
    lepasTombol();
  }

  function tampilPesan(teks) {
    if (!pesanEl) return;
    pesanEl.textContent = teks;
    pesanEl.classList.add('kp-tampil');
    window.clearTimeout(pesanTimer);
    pesanTimer = window.setTimeout(function () {
      if (pesanEl) pesanEl.classList.remove('kp-tampil');
    }, 2200);
  }

  function bangun(kunci) {
    var f = null;
    for (var i = 0; i < FASILITAS.length; i++) {
      if (FASILITAS[i].kunci === kunci) f = FASILITAS[i];
    }
    if (!f) return false;
    if (data.dibangun[kunci]) return false;
    if (data.koin < f.harga) {
      tampilPesan('KOIN BELUM CUKUP');
      return false;
    }

    data.koin -= f.harga;
    data.dibangun[kunci] = true;
    simpan();
    perbaruiPanel();
    perbaruiSlot();
    tampilPesan(f.nama.toUpperCase() + ' BERDIRI!');
    return true;
  }

  /* -------------------------------------------------------- koin (dari debat) */

  function tambahKoin(jumlah) {
    var n = Math.floor(Number(jumlah));
    if (!isFinite(n) || n <= 0) return null;
    data.koin += n;
    simpan();
    if (panelTerbuka) perbaruiPanel();
    return { tambah: n, total: data.koin };
  }

  function reset() {
    data.koin = 0;
    FASILITAS.forEach(function (f) { data.dibangun[f.kunci] = false; });
    simpan();
    perbaruiSlot();
    if (panelTerbuka) perbaruiPanel();
  }

  /* ------------------------------------------------------------------- daur */

  function tampilkanPapan() {
    bangunPapan();
    ukur();
    perbaruiSlot();
    akarPapan.classList.add('kp-tampil');
    tampilPapan = true;
    siapFrame = true;
  }

  function sembunyikanPapan() {
    if (akarPapan) akarPapan.classList.remove('kp-tampil');
    tampilPapan = false;
    dekatPapan = false;
    siapFrame = false;
    lupakanHover();
  }

  function periksa() {
    var nama = namaScene();
    if (nama !== SCENE_KOTA) {
      if (panelTerbuka) tutupPanel();
      if (tampilPapan) sembunyikanPapan();
      return;
    }

    var lokasi = lokasiSekarang();
    var ada = LOKASI_PAPAN.indexOf(lokasi) >= 0;
    if (!ada) {
      if (panelTerbuka) tutupPanel();
      if (tampilPapan) sembunyikanPapan();
      return;
    }

    if (!tampilPapan) tampilkanPapan();
    if (lokasi !== lokasiTerakhir) {
      lokasiTerakhir = lokasi;
      if (panelTerbuka) perbaruiPanel();
    }
    ukur();
    perbaruiPapan();
    // Cadangan: panel mempause game, jadi kait renderAndStep tidak berjalan.
    if (kursorAktif) rawatKursor();
  }

  /* --------------------------------------------------------------- keyboard */

  // Esc di kota dipakai game untuk membuka menu jeda (event `wasKeyReleased`
  // "Escape" di code4.js), dan E dipakai untuk bicara dengan NPC. Karena panel
  // papan ditutup dengan Esc/E, tombol yang kita pakai harus "dibersihkan"
  // setelah dilepas: kalau tidak, game membaca tombol yang sama setelah panel
  // ditutup dan menu jeda / dialog NPC ikut terbuka. Tombol pembuka juga
  // dibersihkan, sebab selama panel terbuka game dipause sehingga antrean
  // "key released" baru diproses setelah panel ditutup.
  var telan = null;

  function tekanTombol(e) {
    if (e.repeat) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    if (panelTerbuka) {
      if (e.key === 'Escape' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        e.stopPropagation();
        telan = e.key;
        tutupPanel();
      }
      return;
    }

    if (e.key === 'e' || e.key === 'E') {
      if (namaScene() !== SCENE_KOTA) return;
      if (!tampilPapan) return;
      if (!hitungDekat()) return;
      if (dialogTerbuka()) return;
      e.preventDefault();
      e.stopPropagation();
      telan = e.key;
      bukaPanel();
    }
  }

  // Dipasang di fase gelembung (tanpa `true`) supaya berjalan sesudah
  // `document.onkeyup` milik game mencatat pelepasan tombol, lalu jejak tombol
  // itu dibersihkan dari InputManager. Aksi "tombol dilepas" milik game
  // (Esc = menu jeda, E = bicara NPC) jadi tidak terpicu, sedangkan tombolnya
  // sendiri memang sudah benar-benar dilepas pemain.
  //
  // Dibersihkan dari ketiga tabel, bukan hanya daftar "baru dilepas": kalau
  // tombol masih tercatat di _pressedKeys, panggilan releaseAllPressedKeys()
  // (mis. saat pindah peta) mengubahnya menjadi "dilepas" dan menu jeda milik
  // game ikut terbuka.
  function bersihkanTombol(e) {
    try {
      var g = game();
      var im = g && g.getInputManager && g.getInputManager();
      if (!im) return;
      // InputManager menyimpan tombol dengan kode angka (keyCode), bukan nama.
      var kode = e && (e.keyCode || e.which);
      var kunci = [];
      if (kode) {
        kunci.push(kode);
        kunci.push(kode + 1000);
      }
      if (e && e.key) kunci.push(e.key);
      var tabel = ['_pressedKeys', '_justPressedKeys', '_releasedKeys'];
      for (var i = 0; i < tabel.length; i++) {
        var daftar = im[tabel[i]];
        if (!daftar || !daftar.remove) continue;
        for (var j = 0; j < kunci.length; j++) daftar.remove(kunci[j]);
      }
    } catch (err) {}
  }

  function lepasEsc(e) {
    if (telan === null) return;
    if (e.key !== telan) return;
    telan = null;
    bersihkanTombol(e);
  }

  /* ------------------------------------------------------------------- mulai */

  muat();
  window.addEventListener('keydown', tekanTombol, true);
  window.addEventListener('keyup', lepasEsc);
  window.setInterval(periksa, 180);
  mulaiFrame();

  window.__galagakPapan = {
    koin: function () { return data.koin; },
    dibangun: function () {
      return FASILITAS.filter(function (f) { return data.dibangun[f.kunci] === true; })
        .map(function (f) { return f.kunci; });
    },
    daftar: function () {
      return FASILITAS.map(function (f) {
        return { kunci: f.kunci, nama: f.nama, harga: f.harga, sudah: data.dibangun[f.kunci] === true };
      });
    },
    tambahKoin: tambahKoin,
    bangun: bangun,
    reset: reset,
    buka: bukaPanel,
    tutup: tutupPanel,
    terbuka: function () { return panelTerbuka; },
    dekat: function () { return dekatPapan; },
    tampil: function () { return tampilPapan; },
    lokasiPapan: function () { return LOKASI_PAPAN.slice(); },
    posisiPapan: posisiPapan,
    koordinatPapan: function () { return { x: PAPAN_X, y: PAPAN_Y }; },
    jangkauan: function () { return JANGKAUAN; },
    koinMenang: function () { return KOIN_MENANG; }
  };

  periksa();
})();
