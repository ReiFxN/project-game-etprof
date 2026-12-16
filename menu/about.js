/* ============================================================================
   about.js — halaman "Tentang Game" JEJAK untuk scene About.

   Scene About bawaan GDevelop (ruang pameran, kartu tanya-jawab, QnA.mp3)
   tidak lagi ditampilkan. Saat scene aktif bernama "About", modul ini
   menampilkan overlay HTML satu layar penuh berisi tujuan game dan kredit
   pembuatnya, memakai ilustrasi, ikon, dan lencana buatan sendiri di
   menu/assets/about/.

   Isi utama:
     - Tujuan game: membangun kesadaran masyarakat tentang iklim sekitarnya.
     - Kredit: Dibuat oleh Kelompok 11.
     - Tombol "Kembali ke Menu" (atau Esc) kembali ke Main_Menu.

   Untuk pengujian tersedia window.__galagakAbout:
     terbuka(), tampil(), sembunyi(), kembali(), status().
   ========================================================================== */
(function () {
  'use strict';

  if (window.__jejakAboutLoaded) return;
  window.__jejakAboutLoaded = true;

  var ID_ROOT = 'jejak-about';
  var root = null;
  var panggung = null;
  var tombolKembali = null;
  var terbuka = false;
  var sedangBalik = false;

  var TEKS_TUJUAN = 'Membangun kesadaran masyarakat tentang iklim di sekitarnya.';
  var TEKS_KREDIT = 'Dibuat oleh Kelompok 11';
  var DAFTAR_ASET = [
    'menu/assets/about/cap-jejak.svg',
    'menu/assets/about/ilustrasi-kota-iklim.svg',
    'menu/assets/about/ikon-kesadaran.svg',
    'menu/assets/about/ikon-iklim.svg',
    'menu/assets/about/ikon-aksi.svg',
    'menu/assets/about/lencana-kelompok-11.svg'
  ];

  function el(tag, kelas, teks) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    if (teks !== undefined && teks !== null) node.textContent = String(teks);
    return node;
  }

  function game() {
    return window.__galagakGame || null;
  }

  function sceneSekarang() {
    try {
      var g = game();
      var stack = g && g.getSceneStack && g.getSceneStack();
      var sc = stack && stack.getCurrentScene && stack.getCurrentScene();
      return sc && sc.getName ? sc.getName() : null;
    } catch (e) {
      return null;
    }
  }

  function kanvas() {
    try {
      var g = game();
      return g && g.getRenderer && g.getRenderer().getCanvas
        ? g.getRenderer().getCanvas() : null;
    } catch (e) {
      return null;
    }
  }

  function menuSiap() {
    try {
      var m = window.__galagakMenu;
      return !!(m && typeof m.tampil === 'function' && m.tampil());
    } catch (e) {
      return false;
    }
  }

  /* ------------------------------------------------------------------ gambar */

  function buat() {
    if (root) return;

    root = el('div');
    root.id = ID_ROOT;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Tentang Game JEJAK');
    root.setAttribute('aria-hidden', 'true');

    panggung = el('div', 'ab-panggung');

    // Latar dekoratif buatan sendiri (CSS + bentuk sederhana).
    var latar = el('div', 'ab-latar');
    latar.setAttribute('aria-hidden', 'true');
    latar.appendChild(el('span', 'ab-grid'));
    latar.appendChild(el('span', 'ab-orb ab-orb-1'));
    latar.appendChild(el('span', 'ab-orb ab-orb-2'));
    latar.appendChild(el('span', 'ab-tebaran ab-tebaran-1'));
    latar.appendChild(el('span', 'ab-tebaran ab-tebaran-2'));
    latar.appendChild(el('span', 'ab-tebaran ab-tebaran-3'));
    panggung.appendChild(latar);

    // Kepala: merek + tombol kembali.
    var kepala = el('header', 'ab-kepala');
    var merek = el('div', 'ab-merek');
    var cap = el('img', 'ab-cap');
    cap.src = 'menu/assets/about/cap-jejak.svg';
    cap.alt = '';
    merek.appendChild(cap);
    var merekTeks = el('div', 'ab-merek-teks');
    merekTeks.appendChild(el('span', 'ab-merek-nama', 'JEJAK'));
    merekTeks.appendChild(el('span', 'ab-merek-sub', 'TENTANG GAME'));
    merek.appendChild(merekTeks);
    kepala.appendChild(merek);

    tombolKembali = el('button', 'ab-kembali');
    tombolKembali.type = 'button';
    tombolKembali.setAttribute('data-aksi', 'kembali');
    tombolKembali.appendChild(el('span', 'ab-kembali-panah', '\u2190'));
    tombolKembali.appendChild(el('span', 'ab-kembali-label', 'Kembali ke Menu'));
    tombolKembali.addEventListener('click', function (e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      putarKlik();
      kembali();
    });
    kepala.appendChild(tombolKembali);
    panggung.appendChild(kepala);

    // Isi utama: kiri teks, kanan ilustrasi.
    var utama = el('main', 'ab-utama');

    var kiri = el('section', 'ab-kiri');
    kiri.appendChild(el('p', 'ab-eyebrow', 'LANGKAH KECIL, DAMPAK BESAR'));

    var judul = el('h1', 'ab-judul');
    judul.appendChild(document.createTextNode('Mengenali jejak kita pada bumi, '));
    judul.appendChild(el('em', null, 'mulai dari sekitar.'));
    kiri.appendChild(judul);

    var tujuan = el('div', 'ab-tujuan');
    tujuan.appendChild(el('span', 'ab-tujuan-label', 'TUJUAN GAME'));
    tujuan.appendChild(el('p', 'ab-tujuan-teks', TEKS_TUJUAN));
    tujuan.appendChild(el('p', 'ab-tujuan-ket',
      'Melalui cerita, debat warga, dan keputusan sehari-hari di kota, JEJAK mengajak pemain memahami bagaimana sampah, polusi, dan kebiasaan kita membentuk lingkungan serta iklim tempat kita tinggal \u2014 lalu mengambil peran untuk menjaganya.'));
    kiri.appendChild(tujuan);

    var pilar = el('div', 'ab-pilar');
    var daftarPilar = [
      {
        ikon: 'menu/assets/about/ikon-kesadaran.svg',
        alt: 'Ikon kesadaran',
        judul: 'Kesadaran',
        teks: 'Melihat dan mengenali dampak kebiasaan sehari-hari terhadap lingkungan di sekitar kita.'
      },
      {
        ikon: 'menu/assets/about/ikon-iklim.svg',
        alt: 'Ikon iklim',
        judul: 'Iklim',
        teks: 'Memahami hubungan manusia, alam, dan perubahan iklim yang terasa di kota kita.'
      },
      {
        ikon: 'menu/assets/about/ikon-aksi.svg',
        alt: 'Ikon aksi',
        judul: 'Aksi',
        teks: 'Berani bersuara lewat debat sehat, membangun fasilitas, dan mengubah kebiasaan bersama.'
      }
    ];
    for (var i = 0; i < daftarPilar.length; i++) {
      var info = daftarPilar[i];
      var kartu = el('article', 'ab-kartu');
      var ikon = el('img');
      ikon.src = info.ikon;
      ikon.alt = info.alt;
      kartu.appendChild(ikon);
      kartu.appendChild(el('h3', null, info.judul));
      kartu.appendChild(el('p', null, info.teks));
      pilar.appendChild(kartu);
    }
    kiri.appendChild(pilar);
    utama.appendChild(kiri);

    var kanan = el('section', 'ab-kanan');
    var ilustrasi = el('figure', 'ab-ilustrasi');
    var gambar = el('img');
    gambar.src = 'menu/assets/about/ilustrasi-kota-iklim.svg';
    gambar.alt = 'Ilustrasi kota, sungai, warga, dan bumi yang dijaga bersama';
    ilustrasi.appendChild(gambar);
    ilustrasi.appendChild(el('figcaption', null, 'Kota, sungai, udara, dan warga \u2014 semuanya saling terhubung.'));
    kanan.appendChild(ilustrasi);

    var catatan = el('div', 'ab-catatan');
    catatan.appendChild(el('p', null,
      '\u201cJejak kecil hari ini menentukan napas bumi di masa depan.\u201d'));
    var tag = el('div', 'ab-tag');
    var daftarTag = ['Sampah', 'Polusi', 'Iklim', 'Aksi Warga'];
    for (var j = 0; j < daftarTag.length; j++) {
      tag.appendChild(el('span', null, daftarTag[j]));
    }
    catatan.appendChild(tag);
    kanan.appendChild(catatan);
    utama.appendChild(kanan);
    panggung.appendChild(utama);

    // Kaki: kredit pembuat.
    var kaki = el('footer', 'ab-kaki');
    var kredit = el('div', 'ab-kredit');
    var lencana = el('img', 'ab-lencana');
    lencana.src = 'menu/assets/about/lencana-kelompok-11.svg';
    lencana.alt = 'Lencana Kelompok 11';
    kredit.appendChild(lencana);
    var kreditTeks = el('div', 'ab-kredit-teks');
    kreditTeks.appendChild(el('span', 'ab-kredit-label', 'PROYEK GAME EDUKASI'));
    kreditTeks.appendChild(el('span', 'ab-kredit-nama', TEKS_KREDIT));
    kredit.appendChild(kreditTeks);
    kaki.appendChild(kredit);
    kaki.appendChild(el('div', 'ab-kaki-kanan', 'JEJAK \u00b7 Peduli iklim sekitar'));
    panggung.appendChild(kaki);

    root.appendChild(panggung);
    document.body.appendChild(root);

    root.addEventListener('click', function (e) {
      if (e && e.target === root) e.stopPropagation();
    });
    document.addEventListener('keydown', function (e) {
      if (!terbuka || !e) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        putarKlik();
        kembali();
      }
    }, true);
    window.addEventListener('resize', ukur);
    document.addEventListener('fullscreenchange', ukur);
  }

  function putarKlik() {
    try {
      var m = window.__galagakMenu;
      if (m && typeof m.putarKlik === 'function') m.putarKlik();
    } catch (e) {}
  }

  /* ------------------------------------------------------------------- skala */

  function ukur() {
    if (!root || !panggung) return;
    var k = kanvas();
    var kiri = 0;
    var atas = 0;
    var skala = 1;
    if (k) {
      var kotak = k.getBoundingClientRect();
      if (kotak && kotak.width > 0 && kotak.height > 0) {
        kiri = kotak.left;
        atas = kotak.top;
        skala = Math.min(kotak.width / 1920, kotak.height / 1080);
      }
    }
    if (!isFinite(skala) || skala <= 0) skala = 1;
    if (!kiri && !atas && (!k || (k.getBoundingClientRect().width || 0) <= 0)) {
      skala = Math.min(window.innerWidth / 1920, window.innerHeight / 1080) || 1;
      kiri = (window.innerWidth - 1920 * skala) / 2;
      atas = (window.innerHeight - 1080 * skala) / 2;
    }
    root.style.left = kiri + 'px';
    root.style.top = atas + 'px';
    root.style.transform = 'scale(' + skala + ')';
  }

  /* -------------------------------------------------------------- tampil/sembunyi */

  function tampil() {
    if (terbuka) return true;
    buat();
    sedangBalik = false;
    ukur();
    root.classList.add('ab-tampil');
    root.setAttribute('aria-hidden', 'false');
    terbuka = true;
    try { if (tombolKembali && tombolKembali.focus) tombolKembali.focus({ preventScroll: true }); } catch (e) {}
    window.requestAnimationFrame(ukur);
    return true;
  }

  function sembunyi() {
    terbuka = false;
    if (root) {
      root.classList.remove('ab-tampil');
      root.setAttribute('aria-hidden', 'true');
    }
  }

  function kembali() {
    if (!terbuka || sedangBalik) return false;
    sedangBalik = true;
    var g = game();
    var pindah = false;
    var menu = window.__galagakMenu;
    try {
      if (menu && typeof menu.keMenu === 'function') {
        pindah = menu.keMenu() !== false;
      }
    } catch (e) {}
    if (!pindah) {
      try {
        var stack = g && g.getSceneStack && g.getSceneStack();
        if (stack && stack.replace) {
          stack.replace('Main_Menu', false);
          pindah = true;
        }
      } catch (e2) {}
    }
    if (!pindah) {
      sedangBalik = false;
      return false;
    }
    // Tunggu overlay menu utama tampil supaya kanvas tidak sempat terlihat
    // kosong sesaat setelah scene berganti.
    var tunggu = 0;
    (function cekBalik() {
      if (sceneSekarang() !== 'About' && menuSiap()) {
        sedangBalik = false;
        sembunyi();
        return;
      }
      tunggu += 40;
      if (tunggu > 1200) {
        sedangBalik = false;
        if (sceneSekarang() !== 'About') sembunyi();
        return;
      }
      window.setTimeout(cekBalik, 40);
    })();
    return true;
  }

  /* ------------------------------------------------------------------- loop */

  function periksa() {
    var nama = sceneSekarang();
    if (nama === 'About') {
      if (!terbuka) tampil();
      return;
    }
    if (!terbuka) return;
    if (nama === 'Main_Menu' && !menuSiap()) return;
    sembunyi();
  }

  window.__galagakAbout = {
    terbuka: function () { return terbuka; },
    tampil: tampil,
    sembunyi: sembunyi,
    kembali: kembali,
    status: function () {
      var aset = [];
      if (root) {
        var imgs = root.querySelectorAll('img');
        for (var i = 0; i < imgs.length; i++) {
          aset.push({
            src: imgs[i].getAttribute('src'),
            alt: imgs[i].alt,
            dimuat: !!(imgs[i].complete && imgs[i].naturalWidth > 0)
          });
        }
      }
      var teks = root ? root.textContent : '';
      return {
        terbuka: terbuka,
        scene: sceneSekarang(),
        tujuan: TEKS_TUJUAN,
        kredit: TEKS_KREDIT,
        adaTujuan: teks.indexOf(TEKS_TUJUAN) >= 0,
        adaKredit: teks.indexOf(TEKS_KREDIT) >= 0,
        aset: aset,
        daftarAset: DAFTAR_ASET.slice(),
        tombolKembali: !!tombolKembali
      };
    }
  };

  window.setInterval(periksa, 120);
  periksa();
})();
