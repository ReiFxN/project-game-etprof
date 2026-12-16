/* ============================================================================
   simpan-game.js — simpanan berlapis untuk game.

   Hasil penggabungan modul "scene-save" milik teman-teman (save.js). Yang
   dipakai adalah rancangannya, bukan isi `state`-nya:

   - nomor `versi` + `migrasi()`, supaya simpanan lama tidak kehilangan
     properti baru diam-diam dan tidak membuat halaman error;
   - `JSON.parse` selalu dibungkus `try`, jadi satu simpanan rusak hanya
     menghasilkan pesan, bukan halaman mati;
   - `disimpanPada` ditulis oleh modul ini, bukan pemanggil, supaya tidak ada
     jalur simpan yang lupa mengisinya;
   - `terbaru()` memilih slot dengan `disimpanPada` terbesar, jadi tombol
     Lanjutkan tidak perlu tahu nomor slot;
   - setiap fungsi mengembalikan `{ ok, ... }`, tidak pernah melempar error.

   Bedanya dengan modul aslinya hanya bentuk `state`. Di modul itu `state`
   berisi scene/posisiX/bukti/bab. Di sini `state` berisi **potret berkas
   simpanan GDevelop** (seluruh localStorage berawalan `GDJS_`), jadi satu slot
   benar-benar memuat seluruh progres permainan — variabel global, array,
   boolean cerita, dan lokasi — tanpa perlu mendaftar satu per satu.

   Empat slot:
   - slot 0 khusus simpanan otomatis. Isinya dicerminkan setiap kali game
     menulis simpanannya sendiri (tombol Simpan di menu jeda), jadi pemain
     tidak perlu mengingat apa pun.
   - slot 1-3 untuk simpanan manual. Belum ada tombolnya di UI; sementara bisa
     dipakai lewat `window.__galagakSimpan.simpan(1)`.

   Catatan: setelah `muat()` dipanggil, berkas mesin ditulis ulang persis
   seperti saat disimpan. Simpanan otomatis slot 0 sengaja **tidak** ikut
   ditimpa oleh pemuatan itu, supaya pemain masih bisa kembali.
   ========================================================================== */

(function () {
  'use strict';

  var AWALAN = 'galagak-save:';   // kunci slot, mis. "galagak-save:0"
  var AWALAN_MESIN = 'GDJS_';     // awalan berkas simpanan GDevelop
  var VERSI = 1;
  var SLOT = [0, 1, 2, 3];
  var OTOMATIS = 0;

  // Berkas penanda: dibuat GDevelop hanya saat pemain benar-benar menyimpan.
  var PENANDA = 'Save_File';

  /* ------------------------------------------------------------- utilitas */

  function kunci(slot) {
    return AWALAN + slot;
  }

  function slotValid(slot) {
    return SLOT.indexOf(Number(slot)) >= 0;
  }

  function valid(state) {
    return (
      state !== null &&
      typeof state === 'object' &&
      !Array.isArray(state) &&
      typeof state.adegan === 'string' &&
      state.adegan.trim() !== ''
    );
  }

  function migrasi(state) {
    if (!state.mesin || typeof state.mesin !== 'object' || Array.isArray(state.mesin)) {
      state.mesin = {};
    }
    if (typeof state.lokasi !== 'string') state.lokasi = '';
    if (!Number.isFinite(state.hari)) state.hari = 0;
    if (!Number.isFinite(state.koin)) state.koin = 0;
    if (!Number.isFinite(state.waktuDetik)) state.waktuDetik = 0;
    if (!Number.isFinite(state.disimpanPada)) state.disimpanPada = 0;
    state.versi = VERSI;
    return state;
  }

  function bacaJson(mesin, nama) {
    var mentah = mesin && mesin[AWALAN_MESIN + nama];
    if (!mentah) return null;
    try {
      return JSON.parse(mentah);
    } catch (e) {
      return null;
    }
  }

  /* -------------------------------------------------- potret berkas mesin */

  // Seluruh berkas simpanan GDevelop ada di localStorage dengan awalan GDJS_.
  // Disalin apa adanya; isinya JSON kecil (variabel global + array), bukan
  // gambar, jadi aman disimpan berulang.
  //
  // Membaca localStorage sudah cukup akurat: di storagetools.js, setiap
  // penulisan yang harus memuat berkas lebih dulu (`g()` di sana) langsung
  // memanggil `unloadJSONFile` sesudahnya, yaitu menuliskan isi memori keluar
  // lalu membuang salinannya. Jadi tidak pernah ada perubahan yang mengendap
  // di memori saja, dan berkas di localStorage selalu versi terakhir.
  function potretMesin() {
    var potret = {};
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var nama = window.localStorage.key(i);
        if (!nama || nama.indexOf(AWALAN_MESIN) !== 0) continue;
        potret[nama] = window.localStorage.getItem(nama);
      }
    } catch (e) {
      /* localStorage diblokir: potret kosong, pemanggil yang memutuskan */
    }
    return potret;
  }

  function adaMesin(potret) {
    var p = potret || potretMesin();
    var mentah = p[AWALAN_MESIN + PENANDA];
    if (!mentah) return false;
    try {
      var isi = JSON.parse(mentah);
      return !!(isi && isi.Save && isi.Save.str);
    } catch (e) {
      return false;
    }
  }

  // Menulis ulang berkas mesin persis seperti potretnya. Berkas yang tidak ada
  // di potret ikut dihapus: tanpa itu, berkas sisa simpanan lain bisa membuat
  // keadaan hasil muat tercampur dua simpanan.
  function pulihkanMesin(potret) {
    if (!potret || typeof potret !== 'object') return false;

    var buang = [];
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var nama = window.localStorage.key(i);
        if (!nama || nama.indexOf(AWALAN_MESIN) !== 0) continue;
        if (!Object.prototype.hasOwnProperty.call(potret, nama)) buang.push(nama);
      }
    } catch (e) {
      return false;
    }

    for (var b = 0; b < buang.length; b++) {
      try {
        window.localStorage.removeItem(buang[b]);
      } catch (e) {}
    }

    for (var k in potret) {
      if (!Object.prototype.hasOwnProperty.call(potret, k)) continue;
      try {
        window.localStorage.setItem(k, potret[k]);
      } catch (e) {
        return false;
      }
    }

    return true;
  }

  /* -------------------------------------------------------------- keterangan */

  function variabelGlobal(nama) {
    try {
      var g = window.__galagakGame;
      if (!g) return null;
      var vars = g.getVariables();
      return vars && vars.has(nama) ? vars.get(nama) : null;
    } catch (e) {
      return null;
    }
  }

  // Scene tempat pemain sebenarnya berada. Menu jeda (`pause`) dan menu utama
  // dilewati, karena pemain menyimpan justru dari sana — menyimpan nama
  // "pause" sebagai lokasi simpanan tidak ada gunanya.
  //
  // Kalau yang tersisa hanya menu (mis. cermin otomatis menyala selagi pemain
  // masih di Main_Menu), hasilnya string kosong — bukan "Main_Menu". Dengan
  // begitu simpan() memakai cadangannya, dan keterangan slot tidak berbohong
  // bahwa pemain sedang berada di menu.
  function adeganSekarang() {
    try {
      var g = window.__galagakGame;
      var stack = g.getSceneStack();
      var daftar = (stack && stack._stack) || [];
      for (var i = daftar.length - 1; i >= 0; i--) {
        var nama = daftar[i] && daftar[i].getName ? daftar[i].getName() : '';
        if (!nama) continue;
        if (nama === 'pause' || nama === 'Main_Menu' || nama === 'About') continue;
        return nama;
      }
      // Daftar scene tidak terbaca (versi GDevelop lain): pakai scene teratas.
      if (daftar.length) return '';
      var sc = stack && stack.getCurrentScene ? stack.getCurrentScene() : null;
      var namaAtas = sc && sc.getName ? sc.getName() : '';
      if (namaAtas === 'pause' || namaAtas === 'Main_Menu' || namaAtas === 'About') return '';
      return namaAtas;
    } catch (e) {
      return '';
    }
  }

  function koinSekarang() {
    try {
      if (window.__galagakPapan && window.__galagakPapan.koin) {
        return Number(window.__galagakPapan.koin()) || 0;
      }
    } catch (e) {}
    return 0;
  }

  // Hari dan lokasi dibaca dari berkas simpanan yang baru ditulis mesin, bukan
  // dari variabel yang sedang hidup: isi berkas itulah yang nanti dipulihkan,
  // jadi keterangan slot harus menggambarkan isi berkas, bukan keadaan layar.
  function metaMesin(mesin) {
    var sistem = bacaJson(mesin, 'System') || {};
    var hari = sistem.Day && Number.isFinite(sistem.Day.value) ? sistem.Day.value : 0;
    var lokasi = sistem.Location_Now && typeof sistem.Location_Now.str === 'string'
      ? sistem.Location_Now.str : '';

    if (!hari) {
      try {
        var v = variabelGlobal('Day');
        if (v && typeof v.getAsNumber === 'function') hari = v.getAsNumber() || 0;
      } catch (e) {}
    }
    if (!lokasi) {
      try {
        var l = variabelGlobal('Location_Now');
        if (l && typeof l.getAsString === 'function') lokasi = l.getAsString() || '';
      } catch (e) {}
    }

    return { hari: hari, lokasi: lokasi };
  }

  /* ------------------------------------------------------------ waktu main */

  var waktuDetik = 0;

  function hitungWaktu() {
    var nama = adeganSekarang();
    if (!nama) return;
    // Menu dan layar jeda bukan waktu bermain.
    if (nama === 'Main_Menu' || nama === 'About' || nama === 'pause') return;
    waktuDetik += 1;
  }

  window.setInterval(hitungWaktu, 1000);

  /* ------------------------------------------------------------ simpan/muat */

  function simpan(slot, keterangan) {
    if (!slotValid(slot)) {
      return { ok: false, pesan: 'Nomor slot tidak dikenal' };
    }

    var mesin = potretMesin();
    if (!adaMesin(mesin)) {
      return { ok: false, pesan: 'Game belum punya simpanan untuk disalin' };
    }

    var meta = metaMesin(mesin);
    var tambahan = keterangan && typeof keterangan === 'object' ? keterangan : {};

    var state = {
      versi: VERSI,
      adegan: String(tambahan.adegan || adeganSekarang() || 'Ingame Eksplor'),
      lokasi: meta.lokasi,
      hari: meta.hari,
      koin: Number.isFinite(tambahan.koin) ? tambahan.koin : koinSekarang(),
      waktuDetik: Math.round(waktuDetik),
      disimpanPada: Date.now(),
      mesin: mesin
    };

    var teks;
    try {
      teks = JSON.stringify(state);
    } catch (e) {
      return { ok: false, pesan: 'Data tidak bisa dijadikan JSON: ' + e.name };
    }

    try {
      window.localStorage.setItem(kunci(slot), teks);
    } catch (e) {
      return { ok: false, pesan: 'Gagal menyimpan (' + e.name + ')' };
    }

    return { ok: true, state: state };
  }

  // `hanyaBaca` dipakai info()/daftar(): membaca keterangan tanpa menulis apa
  // pun ke berkas mesin.
  function muat(slot, hanyaBaca) {
    if (!slotValid(slot)) {
      return { ok: false, pesan: 'Nomor slot tidak dikenal' };
    }

    var teks;
    try {
      teks = window.localStorage.getItem(kunci(slot));
    } catch (e) {
      return { ok: false, pesan: 'localStorage tidak bisa diakses' };
    }

    if (teks === null) {
      return { ok: false, pesan: 'Slot masih kosong' };
    }

    var data;
    try {
      data = JSON.parse(teks);
    } catch (e) {
      return { ok: false, pesan: 'Isi simpanan rusak, tidak bisa dibaca' };
    }

    if (!valid(data)) {
      return { ok: false, pesan: 'Isi simpanan tidak dikenali' };
    }

    data = migrasi(data);

    if (!hanyaBaca) {
      if (!pulihkanMesin(data.mesin)) {
        return { ok: false, pesan: 'Berkas simpanan game tidak bisa ditulis' };
      }
      // Berkas mesin baru saja berubah karena pemulihan ini, bukan karena
      // pemain menyimpan. Tandai supaya cermin otomatis tidak ikut menimpa
      // slot 0 dengan isi slot yang baru dibuka.
      sidikTerakhir = JSON.stringify(potretMesin());
      // Waktu bermain ikut dipulihkan: kalau tidak, keterangan slot berikutnya
      // akan menulis "0 menit" untuk permainan yang sudah berjam-jam.
      waktuDetik = Number.isFinite(data.waktuDetik) ? data.waktuDetik : 0;
    }

    return { ok: true, state: data };
  }

  function hapus(slot) {
    if (!slotValid(slot)) {
      return { ok: false, pesan: 'Nomor slot tidak dikenal' };
    }

    try {
      window.localStorage.removeItem(kunci(slot));
      return { ok: true };
    } catch (e) {
      return { ok: false, pesan: 'localStorage tidak bisa diakses' };
    }
  }

  function info(slot) {
    var hasil = muat(slot, true);
    if (!hasil.ok) return null;

    var state = hasil.state;
    return {
      slot: Number(slot),
      adegan: state.adegan,
      lokasi: state.lokasi,
      hari: state.hari,
      koin: state.koin,
      waktuDetik: state.waktuDetik,
      disimpanPada: state.disimpanPada || 0
    };
  }

  function daftar() {
    return SLOT.map(function (slot) {
      return { slot: slot, info: info(slot) };
    });
  }

  function terbaru() {
    var terpilih = null;

    for (var i = 0; i < SLOT.length; i++) {
      var hasil = muat(SLOT[i], true);
      if (!hasil.ok) continue;

      var waktu = hasil.state.disimpanPada || 0;
      if (terpilih === null || waktu > terpilih.disimpanPada) {
        terpilih = {
          slot: SLOT[i],
          state: hasil.state,
          disimpanPada: waktu
        };
      }
    }

    if (terpilih === null) {
      return { ok: false, pesan: 'Belum ada simpanan' };
    }

    return {
      ok: true,
      slot: terpilih.slot,
      state: terpilih.state,
      disimpanPada: terpilih.disimpanPada
    };
  }

  /* -------------------------------------------------------- cermin otomatis */

  var sidikTerakhir = null;

  // Menyalin simpanan mesin ke slot 0 setiap kali isinya berubah. Dipanggil
  // berkala, bukan lewat event: game menulis simpanannya sendiri dari dalam
  // event sheet (code15.js), dan tidak ada pemberitahuan yang bisa dipasangi
  // pendengar tanpa menyunting hasil ekspor.
  function cerminkan() {
    var mesin = potretMesin();
    if (!adaMesin(mesin)) return false;

    var sidik = JSON.stringify(mesin);
    if (sidik === sidikTerakhir) return false;

    var hasil = simpan(OTOMATIS);
    if (hasil.ok) sidikTerakhir = sidik;
    return hasil.ok;
  }

  function mulaiBaru() {
    waktuDetik = 0;
    // Mulai Game tidak menghapus simpanan lama (pemain masih boleh kembali),
    // tetapi cermin otomatis harus mulai dari keadaan bersih.
    //
    // Sidik diisi dengan isi berkas yang ADA SEKARANG, bukan dikosongkan.
    // Kalau dikosongkan, cermin yang menyala 1,5 detik kemudian akan melihat
    // berkas lama sebagai "berubah" lalu menyalinnya ke slot 0 — padahal
    // permainan baru belum menulis apa pun. Isi slot 0 jadi milik permainan
    // sebelumnya, dengan waktu simpan yang diperbarui.
    sidikTerakhir = adaMesin() ? JSON.stringify(potretMesin()) : null;
  }

  window.setInterval(cerminkan, 1500);

  /* ------------------------------------------------------------------ API */

  window.__galagakSimpan = {
    VERSI: VERSI,
    SLOT: SLOT,
    OTOMATIS: OTOMATIS,
    kunci: kunci,
    simpan: simpan,
    muat: muat,
    hapus: hapus,
    info: info,
    daftar: daftar,
    terbaru: terbaru,
    adaMesin: function () { return adaMesin(); },
    cerminkan: cerminkan,
    mulaiBaru: mulaiBaru,
    waktu: function () { return waktuDetik; },
    potretMesin: potretMesin,
    // Untuk pengujian: menyetel sidik supaya cermin tidak langsung menyala.
    lupakanSidik: function () { sidikTerakhir = null; }
  };
})();
