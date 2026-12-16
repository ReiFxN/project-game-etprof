/* ============================================================================
   main-menu.js — menu utama JEJAK sebagai overlay HTML di atas canvas GDevelop.

   Cara kerja:
   1. Selama scene yang aktif bernama "Main_Menu", overlay ini ditampilkan.
   2. Scene Main_Menu bawaan GDevelop tetap berjalan di belakang, tapi tidak
      terlihat karena overlay menutupi seluruh layar.
   3. Tombol di sini menjalankan aksi yang sama dengan tombol aslinya:
      Mulai Game -> cutscene pembuka (menu/opening.js) -> scene "Ingame Eksplor"
                    (progres direset)
      Lanjutkan  -> muat simpanan lalu scene "Ingame Eksplor"
                    (hanya tampil kalau pemain pernah menyimpan)
      Pengaturan -> panel volume + layar penuh
      Tentang    -> scene "About"
      Keluar     -> hentikan game, tampilkan layar perpisahan

   Kenapa overlay, bukan menggambar ulang sprite di GDevelop:
   desainnya dari Figma dan berubah-ubah; dengan HTML/CSS, mengubah menu cukup
   mengubah satu file, tanpa export ulang proyek 1 GB.

   Catatan penting soal ganti scene:
   JANGAN memakai gdjs.evtTools.runtimeScene.replaceScene() dari sini. Fungsi
   itu hanya menitipkan permintaan lewat scene.requestChange(), sedangkan
   RuntimeScene.renderAndStep() mereset permintaan itu di awal setiap frame.
   Klik dari DOM terjadi di luar frame, jadi permintaannya selalu terhapus
   sebelum sempat diproses. SceneStack.replace() memuat scene langsung, tidak
   bergantung urutan frame.

   Pemilik file ini: Azka.
   ========================================================================== */
(function () {
  'use strict';

  if (window.__jejakMenuLoaded) return;
  window.__jejakMenuLoaded = true;

  var gdjs = window.gdjs;
  var game = window.__galagakGame;

  if (!gdjs || !game) {
    console.warn('[Menu] Runtime game belum siap; menu JEJAK tidak aktif.');
    return;
  }

  var LEBAR = 1672;
  var TINGGI = 941;

  var root = null;
  var panggung = null;
  var lapisPengaturan = null;
  var lapisSampai = null;
  var sliderVolume = null;
  var nilaiVolume = null;
  var tombolLayarPenuh = null;
  var tombolLanjut = null;
  var audioKlik = null;
  var jumlahKlik = 0;

  var sedangTampil = false;
  var sedangPindah = false;
  // true selama cutscene pembuka (menu/opening.js) mengambil alih layar:
  // overlay menu disembunyikan dan tidak boleh muncul sendiri walau scene
  // GDevelop masih Main_Menu.
  var diPembuka = false;
  var volume = 100;

  // Daftar isi simpanan, diambil dari tombol "Continue" bawaan (code11.js).
  // Format: [berkas JSON, kunci, nama variabel, anak, tipe].
  //
  // Tombol Continue lama membaca 59 kunci ini lewat nomor urut variabel
  // (getFromIndex), dan di situ ada satu kesalahan: "Udah_Kelar_Tutorialnya"
  // dibaca ke indeks 29, padahal indeks 29 adalah "Kelar_Tutorial_Angka";
  // variabel yang benar ada di indeks 26. Karena itu di sini pemetaan memakai
  // nama variabel, bukan nomor urut, supaya progres tutorial ikut pulih.
  var SIMPANAN = [
    ['Boolean', 'Udah_Kelar_Tutorialnya', 'Udah_Kelar_Tutorialnya', null, 'Number'],
    ['Boolean', 'Tutoriyal', 'Tutoriyal', null, 'Number'],
    ['Boolean', 'Teleportasi', 'Teleportasi', null, 'Number'],
    ['Boolean', 'Ensiklopedia', 'Ensiklopedia', null, 'Number'],
    ['Boolean', 'Daur_Ulang', 'Daur_Ulang', null, 'Number'],
    ['Boolean', 'Ending', 'Ending', null, 'Number'],
    ['Boolean', 'Tukar_Pijar', 'Tukar_Pijar', null, 'Number'],
    ['Boolean', 'Trader', 'Trader', null, 'Number'],
    ['Boolean', 'Sangkal_Boost', 'Sangkal_Boost', null, 'Number'],
    ['Boolean', 'Saiyo_Boost', 'Saiyo_Boost', null, 'Number'],
    ['Base', 'Konservator_Base', 'Konservator_Base', null, 'Number'],
    ['Base', 'Humanis_Base', 'Humanis_Base', null, 'Number'],
    ['Base', 'Cendekia_Base', 'Cendekia_Base', null, 'Number'],
    ['Base', 'Naturalis_Base', 'Naturalis_Base', null, 'Number'],
    ['Base', 'Petaka_Base', 'Petaka_Base', null, 'Number'],
    ['System', 'Phase', 'Phase', null, 'Number'],
    ['System', 'Day', 'Day', null, 'Number'],
    ['System', 'Kanti_Joined', 'Kanti_Join', null, 'Number'],
    ['System', 'Sekarang_Dimana', 'Sekarang_dimana', null, 'String'],
    ['System', 'Location_Now', 'Location_Now', null, 'String'],
    ['Array', 'Saiyo_ID[0]', 'Saiyo_ID', 0, 'Number'],
    ['Array', 'Saiyo_ID[1]', 'Saiyo_ID', 1, 'Number'],
    ['Array', 'Saiyo_ID[2]', 'Saiyo_ID', 2, 'Number'],
    ['Array', 'Saiyo_ID[3]', 'Saiyo_ID', 3, 'Number'],
    ['Array', 'Saiyo_ID[4]', 'Saiyo_ID', 4, 'Number'],
    ['Array', 'Saiyo_ID[5]', 'Saiyo_ID', 5, 'Number'],
    ['Array', 'Saiyo_ID[6]', 'Saiyo_ID', 6, 'Number'],
    ['Array', 'Saiyo_ID[7]', 'Saiyo_ID', 7, 'Number'],
    ['Array', 'Saiyo_ID[8]', 'Saiyo_ID', 8, 'Number'],
    ['Array', 'Saiyo_ID[9]', 'Saiyo_ID', 9, 'Number'],
    ['Array', 'Saiyo_ID[10]', 'Saiyo_ID', 10, 'Number'],
    ['Array', 'Saiyo_ID[11]', 'Saiyo_ID', 11, 'Number'],
    ['Array', 'Saiyo_ID[12]', 'Saiyo_ID', 12, 'Number'],
    ['Array', '_1stTalked_ID[0]', '_1stTalked_ID', 0, 'Number'],
    ['Array', '_1stTalked_ID[1]', '_1stTalked_ID', 1, 'Number'],
    ['Array', '_1stTalked_ID[2]', '_1stTalked_ID', 2, 'Number'],
    ['Array', '_1stTalked_ID[3]', '_1stTalked_ID', 3, 'Number'],
    ['Array', '_1stTalked_ID[4]', '_1stTalked_ID', 4, 'Number'],
    ['Array', '_1stTalked_ID[5]', '_1stTalked_ID', 5, 'Number'],
    ['Array', '_1stTalked_ID[6]', '_1stTalked_ID', 6, 'Number'],
    ['Array', '_1stTalked_ID[7]', '_1stTalked_ID', 7, 'Number'],
    ['Array', '_1stTalked_ID[8]', '_1stTalked_ID', 8, 'Number'],
    ['Array', '_1stTalked_ID[9]', '_1stTalked_ID', 9, 'Number'],
    ['Array', '_1stTalked_ID[10]', '_1stTalked_ID', 10, 'Number'],
    ['Array', '_1stTalked_ID[11]', '_1stTalked_ID', 11, 'Number'],
    ['Array', '_1stTalked_ID[12]', '_1stTalked_ID', 12, 'Number'],
    ['Array', 'Akrab[0]', 'Akrab', 0, 'Number'],
    ['Array', 'Akrab[1]', 'Akrab', 1, 'Number'],
    ['Array', 'Akrab[2]', 'Akrab', 2, 'Number'],
    ['Array', 'Akrab[3]', 'Akrab', 3, 'Number'],
    ['Array', 'Akrab[4]', 'Akrab', 4, 'Number'],
    ['Array', 'Akrab[5]', 'Akrab', 5, 'Number'],
    ['Array', 'Akrab[6]', 'Akrab', 6, 'Number'],
    ['Array', 'Akrab[7]', 'Akrab', 7, 'Number'],
    ['Array', 'Akrab[8]', 'Akrab', 8, 'Number'],
    ['Array', 'Akrab[9]', 'Akrab', 9, 'Number'],
    ['Array', 'Akrab[10]', 'Akrab', 10, 'Number'],
    ['Array', 'Akrab[11]', 'Akrab', 11, 'Number'],
    ['Array', 'Akrab[12]', 'Akrab', 12, 'Number']
  ];

  /* ------------------------------------------------------------ utilitas */

  function sceneAktif() {
    try {
      var stack = game.getSceneStack && game.getSceneStack();
      return stack && stack.getCurrentScene ? stack.getCurrentScene() : null;
    } catch (e) {
      return null;
    }
  }

  function namaScene() {
    var sc = sceneAktif();
    return sc && sc.getName ? sc.getName() : null;
  }

  function variabel(nama) {
    var sc = sceneAktif();
    if (!sc) return null;
    try {
      var vars = sc.getGame().getVariables();
      // get() membuat variabel baru bila namanya tidak ada; has() mencegah
      // salah nama berubah menjadi variabel hantu yang tidak berpengaruh.
      return vars.has(nama) ? vars.get(nama) : null;
    } catch (e) {
      return null;
    }
  }

  function aturBoolean(nama, nilai) {
    var v = variabel(nama);
    if (!v) return;
    try {
      v.setBoolean(nilai);
    } catch (e) {}
  }

  // Save game disimpan GDevelop sebagai localStorage["GDJS_<nama file>"].
  // Berkas "Save_File" hanya dibuat saat pemain benar-benar menyimpan.
  //
  // Sejak fitur/pindah-scene/simpan-game.js dipasang, isi berkas-berkas itu juga disalin ke
  // slot sendiri ("galagak-save:0..3") bersama versi dan keterangannya. Slot
  // tetap sah walaupun berkas GDJS_ sudah terhapus, jadi tombol Lanjutkan
  // harus muncul selama salah satunya masih ada.
  function adaSimpanan() {
    try {
      if (window.__galagakSimpan && window.__galagakSimpan.terbaru().ok) return true;
    } catch (e) {}
    try {
      var mentah = window.localStorage.getItem('GDJS_Save_File');
      if (!mentah) return false;
      var isi = JSON.parse(mentah);
      return !!(isi && isi.Save && isi.Save.str);
    } catch (e) {
      return false;
    }
  }

  // Memuat seluruh isi simpanan ke variabel global, persis seperti tombol
  // "Continue" bawaan. Mengembalikan true kalau ada yang berhasil dibaca.
  function muatSimpanan() {
    var sc = sceneAktif();
    var st = gdjs.evtTools && gdjs.evtTools.storage;
    if (!sc || !st) return false;

    var vars;
    try {
      vars = sc.getGame().getVariables();
    } catch (e) {
      return false;
    }

    var berhasil = 0;
    for (var i = 0; i < SIMPANAN.length; i++) {
      var baris = SIMPANAN[i];
      try {
        // get() akan membuat variabel baru kalau namanya salah, jadi periksa
        // dulu supaya salah nama tidak menciptakan variabel hantu.
        if (!vars.has(baris[2])) continue;
        var v = vars.get(baris[2]);
        if (baris[3] !== null) v = v.getChild(baris[3]);
        if (!v) continue;
        if (baris[4] === 'String') {
          st.readStringFromJSONFile(baris[0], baris[1], sc, v);
        } else {
          st.readNumberFromJSONFile(baris[0], baris[1], sc, v);
        }
        berhasil++;
      } catch (e) {}
    }
    return berhasil > 0;
  }

  // Titik awal permainan baru per kota.
  //
  // Newgame bawaan (eventsList64 di code11.js) selalu menaruh pemain di dalam
  // rumah ("Rumah_Padang" / "Rumah_Batusangkar"), yaitu kamar pembuka. Sejak
  // menu ini dipakai, permainan baru langsung dimulai di kota, jadi pemain
  // tidak perlu keluar kamar dulu.
  //
  // Padang memakai "Siteba" (lokasi bawaan variabel ini). Batusangkar memakai
  // "Rambatan 1" — dari enam daerah Batusangkar (Baringin, Lima Kaum, Padang
  // Ganting, Pagaruyung, Pariangan, Rambatan), hanya Rambatan yang latarnya
  // tampil; lima sisanya hitam total sejak build asli, jadi tidak layak
  // dijadikan titik awal.
  // Kota selain Batusangkar memakai "Siteba", kota pembuka Padang (juga nilai
  // bawaan `Location_Now`). Pemain tidak pernah lagi mulai di dalam rumah,
  // walaupun `Location_Now` sebelumnya menunjuk kamar.
  var KOTA_AWAL = { Padang: 'Siteba', Batusangkar: 'Rambatan 1' };
  var KOTA_CADANGAN = 'Siteba';

  function tentukanLokasi() {
    var kota = '';
    var vKota = variabel('Sekarang_dimana');
    if (vKota) {
      try { kota = vKota.getAsString(); } catch (e) {}
    }
    var tujuan = KOTA_AWAL[kota] || KOTA_CADANGAN;
    var vLokasi = variabel('Location_Now');
    if (vLokasi) {
      try { vLokasi.setString(tujuan); } catch (e) {}
    }
  }

  function el(tag, kelas, teks) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    if (teks !== undefined && teks !== null) node.textContent = teks;
    return node;
  }

  /* --------------------------------------------------------------- gambar */

  function bangunMenu() {
    if (root) return;

    root = el('div');
    root.id = 'jejak-menu';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Menu utama JEJAK');

    panggung = el('div', 'jm-panggung-skala');

    var atas = el('div', 'jm-panggung');

    var kota = el('img', 'jm-kota');
    kota.src = 'menu/assets/kota.png';
    kota.alt = '';
    atas.appendChild(kota);

    var panel = el('img', 'jm-panel');
    panel.src = 'menu/assets/panel-menu.svg';
    panel.alt = '';
    atas.appendChild(panel);

    var identitas = el('div', 'jm-identitas');
    var logo = el('img', 'jm-logo');
    logo.src = 'menu/assets/logo-jejak.png';
    logo.alt = 'JEJAK';
    identitas.appendChild(logo);

    var slogan = el('div', 'jm-slogan');
    slogan.appendChild(el('span', 'jm-slogan-garis'));
    slogan.appendChild(el('span', 'jm-slogan-teks', 'LANGKAH KECIL, DAMPAK BESAR'));
    slogan.appendChild(el('span', 'jm-slogan-garis'));
    identitas.appendChild(slogan);
    atas.appendChild(identitas);

    var nav = el('nav', 'jm-nav');
    nav.appendChild(tombolMenu('Mulai Game', 'mulai'));
    // Tombol ini hanya muncul kalau ada simpanan (lihat perbaruiLanjutkan).
    tombolLanjut = tombolMenu('Lanjutkan', 'lanjutkan');
    tombolLanjut.setAttribute('title', 'Lanjutkan permainan yang tersimpan');
    tombolLanjut.style.display = 'none';
    nav.appendChild(tombolLanjut);
    nav.appendChild(tombolMenu('Pengaturan', 'pengaturan'));
    nav.appendChild(tombolMenu('Tentang Game', 'tentang'));
    nav.appendChild(tombolMenu('Keluar', 'keluar'));
    atas.appendChild(nav);
    panggung.appendChild(atas);

    // Talang: 126 aset kota (termasuk panorama 8052 x 1080) butuh beberapa detik
    // saat pertama dimuat, dan prosesnya memblokir main thread. Semua bentuk
    // pramuat (saat menu tampil, saat kursor menyentuh tombol, saat idle) terbukti
    // membuat animasi hover tersendat, jadi pemuatan sengaja baru dimulai saat
    // tombol ditekan — layarnya sudah ditutup tirai, jadi pemain melihat menu
    // meredup sejenak, bukan layar kosong.

    var bawah = el('div', 'jm-bawah');
    bawah.appendChild(el('span', 'jm-aksen-atas'));

    var hakcipta = el('div', 'jm-hakcipta');
    hakcipta.appendChild(el('span', 'jm-hakcipta-teks', 'JEJAK © 2026'));
    hakcipta.appendChild(el('span', 'jm-pemisah'));
    bawah.appendChild(hakcipta);

    var pesan = el('div', 'jm-pesan');
    pesan.appendChild(el('span', 'jm-pesan-teks', 'Jaga lingkungan, mulai dari kita.'));
    pesan.appendChild(el('span', 'jm-aksen-akhir'));
    bawah.appendChild(pesan);
    panggung.appendChild(bawah);

    root.appendChild(panggung);
    root.appendChild(bangunPengaturan());
    root.appendChild(bangunSampai());

    document.body.appendChild(root);

    // Suara klik untuk semua tombol di overlay menu utama (termasuk panel
    // Pengaturan, layar perpisahan, dan tombol di dalam lapisan). Dipasang
    // di fase capture supaya bunyi klik terdengar sebelum aksi tombol jalan.
    root.addEventListener('click', function (e) {
      var node = e && e.target;
      while (node && node !== root) {
        if (node.tagName === 'BUTTON' && !node.disabled) {
          putarKlik();
          break;
        }
        node = node.parentNode;
      }
    }, true);

    window.addEventListener('resize', ukur);
    document.addEventListener('fullscreenchange', perbaruiLayarPenuh);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lapisPengaturan.classList.contains('jm-tampil')) {
        tutupPengaturan();
      }
    });
  }

  // Tidak ada tombol yang "menyala" secara tetap: sorotan hanya muncul saat
  // kursor di atasnya (lihat :hover / :focus-visible di main-menu.css).
  function tombolMenu(label, aksi) {
    var b = el('button', 'jm-tombol');
    b.type = 'button';
    b.setAttribute('data-aksi', aksi);

    var biasa = el('img', 'jm-bentuk jm-bentuk-biasa');
    biasa.src = 'menu/assets/tombol-biasa.svg';
    biasa.alt = '';
    b.appendChild(biasa);

    var fokus = el('img', 'jm-bentuk jm-bentuk-fokus');
    fokus.src = 'menu/assets/tombol-fokus.svg';
    fokus.alt = '';
    b.appendChild(fokus);

    b.appendChild(el('span', 'jm-label', label));

    b.addEventListener('click', function () {
      if (sedangPindah) return;
      if (aksi === 'mulai') mulaiGame();
      else if (aksi === 'lanjutkan') lanjutkanGame();
      else if (aksi === 'pengaturan') bukaPengaturan();
      else if (aksi === 'tentang') pindahScene('About');
      else if (aksi === 'keluar') keluar();
    });

    return b;
  }

  function bangunPengaturan() {
    lapisPengaturan = el('div', 'jm-lapis');

    var kotak = el('div', 'jm-kotak');
    kotak.appendChild(el('h2', 'jm-kotak-judul', 'Pengaturan'));
    kotak.appendChild(el('p', 'jm-kotak-catatan', 'Berlaku langsung, tidak perlu mulai ulang.'));

    var barisVolume = el('div', 'jm-baris');
    barisVolume.appendChild(el('span', 'jm-baris-label', 'Volume'));

    var kanan = el('div');
    kanan.style.display = 'flex';
    kanan.style.alignItems = 'center';
    kanan.style.gap = '16px';

    sliderVolume = el('input', 'jm-slider');
    sliderVolume.type = 'range';
    sliderVolume.min = '0';
    sliderVolume.max = '100';
    sliderVolume.step = '5';
    sliderVolume.value = String(volume);
    sliderVolume.addEventListener('input', function () {
      setVolume(Number(sliderVolume.value), true);
    });

    nilaiVolume = el('span', 'jm-baris-nilai', volume + '%');

    kanan.appendChild(sliderVolume);
    kanan.appendChild(nilaiVolume);
    barisVolume.appendChild(kanan);
    kotak.appendChild(barisVolume);

    var barisLayar = el('div', 'jm-baris');
    barisLayar.appendChild(el('span', 'jm-baris-label', 'Layar penuh'));
    tombolLayarPenuh = el('button', 'jm-tombol-kecil', 'Aktifkan');
    tombolLayarPenuh.type = 'button';
    tombolLayarPenuh.addEventListener('click', function () {
      if (document.fullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
    });
    barisLayar.appendChild(tombolLayarPenuh);
    kotak.appendChild(barisLayar);

    var aksi = el('div', 'jm-kotak-aksi');
    var tutup = el('button', 'jm-tombol-kecil jm-utama', 'Tutup');
    tutup.type = 'button';
    tutup.addEventListener('click', tutupPengaturan);
    aksi.appendChild(tutup);
    kotak.appendChild(aksi);

    lapisPengaturan.appendChild(kotak);
    lapisPengaturan.addEventListener('click', function (e) {
      if (e.target === lapisPengaturan) tutupPengaturan();
    });

    return lapisPengaturan;
  }

  function bangunSampai() {
    lapisSampai = el('div', 'jm-sampai');
    lapisSampai.appendChild(el('h2', 'jm-sampai-judul', 'Sampai jumpa.'));
    lapisSampai.appendChild(el('p', 'jm-sampai-teks', 'Terima kasih sudah bermain JEJAK.'));

    var ulang = el('button', 'jm-tombol-kecil jm-utama', 'Main lagi');
    ulang.type = 'button';
    ulang.addEventListener('click', function () {
      window.location.reload();
    });
    lapisSampai.appendChild(ulang);

    return lapisSampai;
  }

  /* ---------------------------------------------------------------- skala */

  function ukur() {
    if (!root) return;
    var skala = Math.min(
      window.innerWidth / LEBAR,
      window.innerHeight / TINGGI
    );
    root.style.setProperty('--jm-skala', String(skala));
  }

  /* --------------------------------------------------------------- suara  */

  // Volume diambil dari sound manager game, bukan dari localStorage, supaya
  // slider ini menampilkan angka yang benar-benar sedang dipakai.
  function bacaVolume() {
    try {
      var sm = game.getSoundManager && game.getSoundManager();
      if (sm && typeof sm.getGlobalVolume === 'function') {
        var angka = Number(sm.getGlobalVolume());
        if (!isNaN(angka)) return Math.max(0, Math.min(100, Math.round(angka)));
      }
    } catch (e) {}
    return 100;
  }

  function setVolume(angka, simpan) {
    volume = Math.max(0, Math.min(100, Math.round(angka)));
    if (nilaiVolume) nilaiVolume.textContent = volume + '%';
    if (sliderVolume && Number(sliderVolume.value) !== volume) {
      sliderVolume.value = String(volume);
    }
    if (!simpan) return;
    var sc = sceneAktif();
    if (sc) {
      try {
        gdjs.evtTools.sound.setGlobalVolume(sc, volume);
      } catch (e) {}
    }
  }

  // Suara klik tombol menu. Memakai berkas efek suara game yang sudah ada
  // (klick-84928_XZxZHDkK.mp3) lewat elemen <audio> sendiri supaya tidak
  // bergantung pada channel suara GDJS, dan volumenya mengikuti pengaturan
  // Volume game yang sama dengan slider di panel Pengaturan.
  function putarKlik() {
    if (!audioKlik) {
      try {
        audioKlik = new window.Audio('assets/audio/klick-84928_XZxZHDkK.mp3');
        audioKlik.preload = 'auto';
        audioKlik.setAttribute('data-suara', 'klik-menu');
        audioKlik.style.display = 'none';
        if (document.body) document.body.appendChild(audioKlik);
      } catch (e) {
        audioKlik = null;
        return false;
      }
    }
    try {
      try { audioKlik.pause(); } catch (e0) {}
      try { audioKlik.currentTime = 0; } catch (e1) {}
      audioKlik.volume = Math.max(0, Math.min(1, bacaVolume() / 100));
      jumlahKlik++;
      var hasil = audioKlik.play();
      if (hasil && typeof hasil.catch === 'function') {
        hasil.catch(function () {});
      }
      return true;
    } catch (e2) {
      return false;
    }
  }

  function perbaruiLayarPenuh() {
    if (!tombolLayarPenuh) return;
    tombolLayarPenuh.textContent = document.fullscreenElement ? 'Matikan' : 'Aktifkan';
  }

  function bukaPengaturan() {
    lapisPengaturan.classList.add('jm-tampil');
    setVolume(bacaVolume(), false);
    perbaruiLayarPenuh();
  }

  function tutupPengaturan() {
    lapisPengaturan.classList.remove('jm-tampil');
  }

  /* --------------------------------------------------------------- aksi   */

  function pudar(lalu) {
    root.classList.add('jm-pudar');
    window.setTimeout(function () {
      root.classList.remove('jm-pudar');
      lalu();
    }, 320);
  }

  // Aset scene tujuan dimuat sekali per scene: satu kali saat tombol ditekan
  // (lihat pindahScene). Hasilnya diingat, jadi kembali ke menu lalu masuk lagi
  // tidak mengunduh ulang, tetapi dianggap basi kalau engine membongkar asetnya
  // (properties.sceneResourcesUnloading, sekarang "never"). Memakai cache basi
  // berbahaya: replace() jatuh ke jalur async dan loop game mati.
  var permintaanAset = {};

  // Kanvas kecil untuk memeriksa apakah kanvas game sudah berisi gambar.
  var ceper = null;

  function muatAset(nama) {
    var ada = permintaanAset[nama];
    if (ada && !ada.selesai) return ada.janji;
    if (ada && ada.selesai && asetSiap(nama)) return ada.janji;
    if (!game.loadSceneAssets) return Promise.resolve();

    var catatan = { selesai: false, janji: null };
    catatan.janji = Promise.resolve()
      .then(function () { return game.loadSceneAssets(nama); })
      .then(function () {
        catatan.selesai = true;
      })
      .catch(function (e) {
        console.error('[Menu] gagal memuat aset scene ' + nama, e);
        // Dibuang supaya percobaan berikutnya bisa mengunduh ulang.
        delete permintaanAset[nama];
      });
    permintaanAset[nama] = catatan;
    return catatan.janji;
  }

  function asetSiap(nama) {
    try {
      return game.areSceneAssetsReady ? game.areSceneAssetsReady(nama) : true;
    } catch (e) {
      return true;
    }
  }

  function siapkanAset(nama, lalu) {
    if (asetSiap(nama) || !game.loadSceneAssets) {
      lalu();
      return;
    }
    muatAset(nama).then(lalu, lalu);
  }

  // (Pramuat otomatis sudah dicoba dan dihapus: memuat aset kota di latar
  // belakang — saat menu tampil, saat tombol disinggahi, maupun lewat
  // requestIdleCallback — selalu menyendatkan animasi menu di perangkat tanpa
  // akselerasi. Lebih baik menunggu sebentar di balik tirai saat tombol ditekan.)

  // Fade isi menu ke latar gelap dan BIARKAN tirai itu menutup sampai transisi
  // selesai (lihat lepasTirai). Dipakai pindahScene(); `pudar` di atas dipakai
  // Keluar, yang tidak mengganti scene.
  function tirai(lalu) {
    root.classList.add('jm-pudar');
    window.setTimeout(lalu, 320);
  }

  // Tunggu sampai scene tujuan benar-benar sudah digambar. Tanpa ini canvas
  // masih menyimpan frame terakhir scene sebelumnya — yaitu menu bawaan
  // GDevelop yang merah — sehingga menyingkap tirai terlalu cepat memunculkan
  // kilasan menu lama sebelum kota tampil.
  //
  // Dua syarat: scene ini sudah di-update (satu frame sudah digambar) DAN isi
  // kanvas tidak lagi hitam. Syarat kedua penting karena tekstur latar kota
  // (panorama 8052 x 1080) baru terlihat beberapa saat setelah gambar pertama;
  // tanpa itu tirai membuka layar hitam berisi HUD saja.
  function canvasBerisi() {
    try {
      var c = game.getRenderer && game.getRenderer().getCanvas
        ? game.getRenderer().getCanvas() : null;
      if (!c) return true;
      if (!ceper) {
        ceper = document.createElement('canvas');
        ceper.width = 64;
        ceper.height = 36;
      }
      var ctx = ceper.getContext('2d', { willReadFrequently: true });
      if (!ctx) return true;
      ctx.drawImage(c, 0, 0, ceper.width, ceper.height);
      var d = ctx.getImageData(0, 0, ceper.width, ceper.height).data;
      // Periksa tiga pita mendatar terpisah, dan cukup tiap pita BERISI gambar
      // (bukan harus terang). Tekstur latar kota diunggah ke GPU bertahap, jadi
      // sempat terlihat pita atas dan bawah masih hitam sementara bagian tengah
      // sudah bergambar; kalau hanya diukur rata-rata, keadaan setengah jadi itu
      // lolos dan tirai terbuka menampilkan layar berbingkai hitam.
      //
      // Ambangnya sengaja rendah (5 %) supaya scene yang memang gelap — mis.
      // layar About yang pita bawahnya hanya 14-44 % terang — tidak ikut
      // tertahan sampai jaring pengaman kehabisan waktu.
      var baris = ceper.height;
      var pita = 3;
      var tinggiPita = Math.floor(baris / pita);
      for (var p = 0; p < pita; p++) {
        var terang = 0;
        var jumlah = 0;
        for (var y = p * tinggiPita; y < (p + 1) * tinggiPita; y++) {
          for (var x = 0; x < ceper.width; x++) {
            var i = (y * ceper.width + x) * 4;
            if (d[i] + d[i + 1] + d[i + 2] > 90) terang++;
            jumlah++;
          }
        }
        if (jumlah && terang / jumlah < 0.05) return false;
      }
      return true;
    } catch (e) {
      // Kanvas tidak bisa dibaca (mis. diblokir browser): jangan menahan tirai.
      return true;
    }
  }

  function tungguFramePertama(nama, jedaMin, lalu) {
    var mulai = window.performance && performance.now ? performance.now() : Date.now();
    var selesai = false;
    // Hanya jaring pengaman kalau render loop mati total: kalau tirai dibuka
    // sebelum scene baru selesai digambar, frame lama scene sebelumnya (menu
    // bawaan) yang justru muncul. Karena unggah tekstur panorama 8052 x 1080
    // bisa memakan belasan detik di perangkat tanpa akselerasi, batasnya
    // sengaja longgar.
    var batas = window.setTimeout(function () { beres('batas'); }, 20000);

    // Untuk pengujian otomatis: alasan tirai dibuka dan berapa lama menunggu.
    function catat(alasan) {
      var kini = window.performance && performance.now ? performance.now() : Date.now();
      if (!window.__galagakTransisi) window.__galagakTransisi = [];
      window.__galagakTransisi.push({ scene: nama, alasan: alasan, ms: Math.round(kini - mulai) });
      if (window.__galagakTransisi.length > 20) window.__galagakTransisi.shift();
    }

    function beres(alasan) {
      if (selesai) return;
      selesai = true;
      window.clearTimeout(batas);
      catat(alasan);
      lalu();
    }

    function cek() {
      if (selesai) return;
      var sc = sceneAktif();
      var siap = false;
      try {
        siap = !!(sc && sc.getName && sc.getName() === nama);
        // isFirstFrame() baru false setelah scene ini minimal dua kali
        // di-update, jadi satu frame sudah sempat digambar ke canvas.
        if (siap && sc.getTimeManager) {
          var tm = sc.getTimeManager();
          siap = !!(tm && tm.isFirstFrame && !tm.isFirstFrame());
        }
        if (siap && jedaMin) {
          var kini = window.performance && performance.now ? performance.now() : Date.now();
          siap = kini - mulai >= jedaMin;
        }
        if (siap) siap = canvasBerisi();
      } catch (e) {
        siap = false;
      }
      if (siap) { beres('frame'); return; }
      window.requestAnimationFrame(cek);
    }

    window.requestAnimationFrame(cek);
  }

  // Tirai gelap memudar memperlihatkan gameplay yang sudah berjalan.
  function lepasTirai(lalu) {
    root.classList.add('jm-tirai-lepas');
    window.setTimeout(function () {
      root.classList.remove('jm-tirai-lepas');
      lalu();
    }, 200);
  }

  // Ganti scene lewat SceneStack, bukan lewat gdjs.evtTools.runtimeScene.
  // Alasan: RuntimeScene.renderAndStep() mereset _requestedChange di awal tiap
  // frame, jadi permintaan yang dikirim dari luar frame (mis. dari klik DOM)
  // selalu terhapus sebelum sempat diproses. SceneStack.replace() langsung
  // memuat scene tujuan tanpa bergantung pada urutan frame.
  //
  // Jebakan GDevelop: kalau aset scene tujuan belum siap, SceneStack.push()
  // menandai _isNextLayoutLoading = true dan memuat aset secara async. Selama
  // jendela itu step() mengembalikan false, dan pemanggilnya (RuntimeGame)
  // langsung `return false` -> renderer.startGameLoop membatalkan frame
  // berikutnya. Akibatnya loop game mati permanen dan layar membeku.
  // Karena itu aset dimuat lebih dulu, supaya replace() menempuh jalur sinkron.
  //
  // Kenapa tirai di sini tidak memakai fitur/pindah-scene/transisi.js: modul itu memakai
  // durasi tetap (tutup - kerja - jeda - buka). Tirai menu tidak bisa begitu,
  // karena lama menutupnya bergantung pada berapa lama aset kota (panorama
  // 8052 x 1080) selesai dimuat dan digambar — bisa 1 detik, bisa 15 detik.
  // Yang dipinjam dari modul itu justru intinya: satu penjaga agar permintaan
  // kedua diabaikan. Di sini penjaga itu bernama `sedangPindah`.
  function pindahScene(nama, setelah) {
    function lepasCutsceneGagal() {
      try {
        if (window.__galagakOpening && window.__galagakOpening.batal) {
          window.__galagakOpening.batal();
        }
      } catch (e) {}
    }
    var sc = sceneAktif();
    if (!sc) { lepasCutsceneGagal(); return; }
    var stack = game.getSceneStack && game.getSceneStack();
    if (!stack || !stack.replace) {
      console.error('[Menu] SceneStack tidak tersedia; tidak bisa pindah ke ' + nama);
      lepasCutsceneGagal();
      return;
    }

    sedangPindah = true;
    // Menu tetap tampil selama aset dimuat, hanya diredupkan (jm-memuat) dengan
    // kursor tunggu — jadi pemain tidak melihat layar kosong.
    root.classList.add('jm-memuat');

    siapkanAset(nama, function () {
      tirai(function () {
        root.classList.remove('jm-memuat');
        try {
          stack.replace(nama, false);
        } catch (e) {
          console.error('[Menu] gagal pindah ke scene ' + nama, e);
          root.classList.remove('jm-memuat');
          root.classList.remove('jm-pudar');
          sedangPindah = false;
          // Kalau pindah gagal di tengah cutscene pembuka, lepaskan lapisan
          // cutscene supaya pemain tidak terjebak layar hitam.
          lepasCutsceneGagal();
          return;
        }
        tungguFramePertama(nama, 260, function () {
          lepasTirai(function () {
            sembunyi();
            sedangPindah = false;
            if (typeof setelah === 'function') {
              try {
                setelah();
              } catch (e) {
                console.error('[Menu] callback pindahScene gagal:', e);
              }
            }
          });
        });
      });
    });
  }

  // Permainan baru = sesi laporan dampak baru. ID pemain anonim dibuat ulang
  // supaya riwayat permainan sebelumnya tidak tercampur dengan permainan ini.
  function mulaiSesiLaporanBaru() {
    try {
      if (window.__jejakLaporan && window.__jejakLaporan.tutup) window.__jejakLaporan.tutup();
      if (window.__jejakApi && window.__jejakApi.mulaiSesiBaru) window.__jejakApi.mulaiSesiBaru();
    } catch (e) {
      /* modul laporan belum siap; bukan masalah */
    }
  }

  // Isi "Mulai Game": reset progres lalu pindah ke kota. Dipisah dari
  // mulaiGame() supaya bisa dipanggil setelah cutscene pembuka selesai,
  // dan dipakai mulaiLangsung() kalau cutscene dilewati.
  function masukGameBaru() {
    // Meniru tombol "Newgame" bawaan (code11.js), dengan satu beda: pemain
    // langsung muncul di kota, bukan di kamar pembuka. Lihat KOTA_AWAL.
    aturBoolean('Udah_Kelar_Tutorialnya', false);
    aturBoolean('Ending', false);

    // Permainan baru mulai dari nol: koin papan kota kembali 0 dan semua
    // fasilitas yang pernah dibangun dikosongkan lagi.
    try {
      if (window.__galagakPapan && window.__galagakPapan.reset) window.__galagakPapan.reset();
    } catch (e) {
      /* modul papan kota belum siap; bukan masalah */
    }

    // Quest dari warga Siteba juga kembali ke awal (belum diberikan).
    try {
      if (window.__galagakQuest && window.__galagakQuest.reset) window.__galagakQuest.reset();
    } catch (e) {
      /* modul quest belum siap; bukan masalah */
    }

    // Simpanan lama sengaja tidak dihapus (pemain masih boleh kembali), tetapi
    // cermin otomatis dan penghitung waktu bermain mulai dari nol lagi.
    try {
      if (window.__galagakSimpan && window.__galagakSimpan.mulaiBaru) {
        window.__galagakSimpan.mulaiBaru();
      }
    } catch (e) {
      /* modul simpanan belum siap; bukan masalah */
    }

    tentukanLokasi();
    pindahScene('Ingame Eksplor', function () {
      // Gameplay sudah tergambar di belakang lapisan hitam cutscene; pudarkan
      // lapisan itu supaya pemain masuk ke kota dengan transisi halus.
      try {
        if (window.__galagakOpening && window.__galagakOpening.selesaiTransisi) {
          window.__galagakOpening.selesaiTransisi();
        }
      } catch (e) {}
    });
  }

  function mulaiGame() {
    var sc = sceneAktif();
    if (!sc) return;

    // Abaikan panggilan ganda (mis. klik/API terpanggil dua kali) selama
    // cutscene pembuka masih berjalan atau kota sedang dimuat di baliknya.
    if (diPembuka || (window.__galagakOpening && window.__galagakOpening.aktif &&
        window.__galagakOpening.aktif())) return;

    mulaiSesiLaporanBaru();

    // Cutscene pembuka (menu/opening.js) berjalan sebelum gameplay hari 1.
    // Kalau modulnya tidak ada, langsung masuk seperti sebelumnya.
    var pembuka = window.__galagakOpening;
    if (pembuka && typeof pembuka.mulai === 'function') {
      diPembuka = true;
      sedangPindah = true;
      sembunyi();
      var jalan = pembuka.mulai({
        onSelesai: function () {
          // Cutscene sudah hitam penuh; muat kota di baliknya lalu pudarkan.
          diPembuka = false;
          masukGameBaru();
        }
      });
      if (jalan !== false) return;
      diPembuka = false;
      sedangPindah = false;
      if (!sedangTampil) tampil();
    }

    masukGameBaru();
  }

  // Sama seperti mulaiGame() tetapi tanpa cutscene pembuka. Dipakai pengujian
  // otomatis dan sebagai jalur cadangan.
  function mulaiLangsung() {
    var sc = sceneAktif();
    if (!sc) return;
    mulaiSesiLaporanBaru();
    masukGameBaru();
  }

  // Masuk ke kota setelah simpanan siap. Dipakai dua jalur lanjutkanGame():
  // slot berlapis dan berkas GDevelop langsung.
  function masukDariSimpanan() {
    // Kalau pemain terakhir menyimpan di peta kedua (Bazar), gambarnya dimuat
    // sekarang juga — tirai masih menutup layar, jadi tidak ada panorama
    // Siteba yang sempat terlihat sebelum latar bazar siap.
    try {
      if (window.__galagakPeta && window.__galagakPeta.siapkanSimpanan) {
        window.__galagakPeta.siapkanSimpanan();
      }
    } catch (e) {
      /* modul peta kedua belum siap; bukan masalah */
    }

    pindahScene('Ingame Eksplor');
  }

  // Meniru tombol "Continue" bawaan: muat simpanan, lalu masuk game tanpa
  // mereset penanda progres apa pun. Lokasi tidak ditentukan ulang — pemain
  // melanjutkan persis di tempat ia menyimpan.
  function lanjutkanGame() {
    // Jalur utama memakai slot berlapis (fitur/pindah-scene/simpan-game.js). Satu slot
    // menyimpan potret seluruh berkas simpanan GDevelop, jadi memuatnya
    // berarti menulis ulang berkas-berkas itu ke localStorage; muatSimpanan()
    // lalu membacanya persis seperti tombol Continue bawaan.
    var slot = null;
    try {
      if (window.__galagakSimpan) {
        var terbaru = window.__galagakSimpan.terbaru();
        if (terbaru.ok) slot = terbaru.slot;
      }
    } catch (e) {}

    if (slot !== null) {
      var hasil = window.__galagakSimpan.muat(slot);
      if (hasil.ok) {
        if (!muatSimpanan()) {
          console.warn('[Menu] simpanan slot ' + slot + ' dipulihkan, tetapi variabel tidak terbaca.');
        }
        masukDariSimpanan();
        return;
      }
      console.warn('[Menu] simpanan slot ' + slot + ' tidak bisa dibuka: ' + hasil.pesan);
    }

    // Cadangan: berkas simpanan GDevelop yang masih ada di localStorage, mis.
    // simpanan lama dari sebelum slot berlapis dipasang.
    if (!adaSimpanan()) return;
    if (!muatSimpanan()) {
      console.warn('[Menu] simpanan tidak bisa dibaca; memulai permainan baru.');
      mulaiGame();
      return;
    }

    masukDariSimpanan();
  }

  // Tombol "Lanjutkan" hanya berguna kalau ada simpanan, jadi
  // kemunculannya diperiksa setiap kali menu ditampilkan.
  function perbaruiLanjutkan() {
    if (!tombolLanjut) return;
    var ada = adaSimpanan();
    tombolLanjut.style.display = ada ? '' : 'none';
    if (tombolLanjut.parentNode) {
      tombolLanjut.parentNode.classList.toggle('jm-nav-panjang', ada);
    }
  }

  // Di browser tidak ada "keluar aplikasi", jadi Keluar berarti: hentikan
  // loop game, matikan audio, lalu tampilkan layar perpisahan. Tombol
  // "Main lagi" memuat ulang halaman supaya game bisa dijalankan dari awal.
  function keluar() {
    sedangPindah = true;
    pudar(function () {
      var renderer = null;
      try { renderer = game.getRenderer(); } catch (e) {}
      if (renderer && renderer.stopGameLoop) {
        try { renderer.stopGameLoop(); } catch (e) {}
      }
      try {
        var sm = game.getSoundManager && game.getSoundManager();
        if (sm && sm.clearAll) sm.clearAll();
      } catch (e) {}

      lapisSampai.classList.add('jm-tampil');
    });
  }

  /* ---------------------------------------------------------- tampil/sembunyi */

  function tampil() {
    if (sedangTampil) return;
    bangunMenu();
    ukur();
    perbaruiLanjutkan();
    // Kalau menu sempat muncul di tengah transisi yang belum tuntas, sisa kelas
    // tirai bisa membuatnya tampil transparan/tanpa isi. Bersihkan lebih dulu.
    root.classList.remove('jm-pudar');
    root.classList.remove('jm-tirai-lepas');
    root.classList.remove('jm-memuat');
    root.classList.add('jm-tampil');
    sedangTampil = true;
    // Aset kota tidak dipramuat di sini: memuat 126 aset (termasuk panorama
    // 8052 x 1080) memblokir main thread dan membuat animasi menu tersendat.
    // Pemuatan baru dimulai saat tombol Mulai/Lanjutkan ditekan, di balik tirai
    // (lihat pindahScene).
    // Hanya membaca, tidak menimpa volume yang sedang dipakai game.
    setVolume(bacaVolume(), false);
  }

  function sembunyi() {
    if (!root) return;
    root.classList.remove('jm-tampil');
    root.classList.remove('jm-pudar');
    root.classList.remove('jm-tirai-lepas');
    root.classList.remove('jm-memuat');
    if (lapisPengaturan) lapisPengaturan.classList.remove('jm-tampil');
    if (lapisSampai) lapisSampai.classList.remove('jm-tampil');
    sedangTampil = false;
  }

  function periksa() {
    var nama = namaScene();
    if (nama === 'Main_Menu') {
      // Jangan munculkan menu saat cutscene pembuka aktif atau saat aset
      // tujuan sedang dimuat di balik lapisan hitam cutscene.
      if (!sedangTampil && !sedangPindah && !diPembuka) tampil();
    } else if (sedangTampil && !sedangPindah) {
      // Selama transisi dari menu ke scene lain, penyingkapan overlay diurus
      // pindahScene(): menunggu scene tujuan benar-benar sudah digambar.
      sembunyi();
    }
  }

  // Untuk pengujian otomatis, mengikuti pola window.__galagakDebate.
  window.__galagakMenu = {
    tampil: function () { return sedangTampil; },
    scene: namaScene,
    adaSimpanan: adaSimpanan,
    mulai: mulaiGame,
    // Langsung ke kota tanpa cutscene pembuka (untuk pengujian/cadangan).
    mulaiLangsung: mulaiLangsung,
    lanjutkan: lanjutkanGame,
    // Kembali ke menu utama dari layar lain (dipakai menu/ending.js). Berbeda
    // dengan pindahScene(): menu tujuan sudah punya aset siap dan tidak perlu
    // tirai panjang, jadi cukup ganti scene lalu biarkan periksa() menampilkan
    // overlay-nya.
    keMenu: function () {
      if (namaScene() === 'Main_Menu') return true;
      try {
        if (game && game.pause) game.pause(false);
      } catch (e) {}
      try {
        var stack = game.getSceneStack && game.getSceneStack();
        if (!stack || !stack.replace) return false;
        stack.replace('Main_Menu', false);
        return true;
      } catch (e) {
        console.error('[Menu] gagal kembali ke menu:', e);
        return false;
      }
    },
    pengaturanTerbuka: function () {
      return !!(lapisPengaturan && lapisPengaturan.classList.contains('jm-tampil'));
    },
    volume: bacaVolume,
    putarKlik: putarKlik,
    jumlahKlik: function () { return jumlahKlik; }
  };

  // Overlay hanya tampil saat scene aktif Main_Menu; periksa berkala.
  window.setInterval(periksa, 150);
  periksa();
})();
