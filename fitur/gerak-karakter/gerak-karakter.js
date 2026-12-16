/* ============================================================================
   gerak-karakter.js — gerak Kevin di scene "Ingame Eksplor".

   Logika fitur yang dulu tertanam sebagai event GDJS generated di code4.js
   (eventsList1..eventsList7 + blok kecepatan/batas di eventsList461) dipindah
   dan ditulis ulang di sini supaya gampang dibaca dan diubah. Berkas GDJS
   generated-nya sendiri sekarang ada di script/engine/code4.js.

   Yang diatur modul ini (dipanggil code4.js lewat gerakKarakter(runtimeScene)):
   - Tombol jalan: A / panah kiri dan D / panah kanan.
   - Animasi Walk / Idle dan arah hadap (Flippable).
   - Kecepatan: variabel scene Speed_Kamu (indeks 13). Di dalam rumah
     (Location_Now = Rumah_Padang / Rumah_Batusangkar) kecepatannya 300,
     di kota 600.
   - Batas kiri/kanan Kevin: Kasih_Angka (indeks 5) dan kasih_angka2 (indeks 6).
   - Kunci gerak saat dialog/debat: variabel scene ngomong (indeks 8).
   - Pergeseran panorama kota: objek Front/Black/Pohohon dengan Right_Value
     (indeks 4) sebagai posisi paling kiri panorama.
   - Langkah kaki: suara langkah.ogg tiap 0,34 detik selama Kevin berjalan.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof gdjs === 'undefined' || !gdjs.Ingame_32EksplorCode) return;

  var KEVIN = 'Kevin';
  var FRONT = 'Front';
  var BLACK = 'Black';
  var POHOHON = 'Pohohon';

  // Variabel scene "Ingame Eksplor" (lihat script/engine/data.js).
  var V_RIGHT_VALUE = 4;   // Right_Value: posisi paling kiri panorama (Front.x)
  var V_BATAS_KIRI = 5;    // Kasih_Angka
  var V_BATAS_KANAN = 6;   // kasih_angka2
  var V_NGOMONG = 8;       // ngomong: true saat dialog/debat terbuka
  var V_SPEED = 13;        // Speed_Kamu

  // Variabel global game.
  var G_LOCATION_NOW = 9;

  // ID triggerOnce dipertahankan sama dengan event GDJS aslinya supaya
  // perilaku "sekali saat ditekan" tidak berubah.
  var ONCE_PAN_KIRI = 154990788;
  var ONCE_PAN_KANAN = 154996396;
  var ONCE_TURUN = 154984956;
  var ONCE_HADAP_KIRI = 154986340;
  var ONCE_HADAP_KANAN = 154993444;
  var ONCE_LEPAS_TOMBOL = 154998084;

  function daftar(runtimeScene, nama) {
    var hasil = runtimeScene.getObjects(nama);
    return hasil && hasil.length !== undefined ? hasil : [];
  }

  function svar(runtimeScene, indeks) {
    return runtimeScene.getScene().getVariables().getFromIndex(indeks);
  }

  function adaYang(arr, cek) {
    for (var i = 0; i < arr.length; i++) {
      if (cek(arr[i])) return true;
    }
    return false;
  }

  function ambilYang(arr, cek) {
    var hasil = [];
    for (var i = 0; i < arr.length; i++) {
      if (cek(arr[i])) hasil.push(arr[i]);
    }
    return hasil;
  }

  function animasi(arr, nama) {
    for (var i = 0; i < arr.length; i++) {
      arr[i].getBehavior('Animation').setAnimationName(nama);
    }
  }

  function hapusGaya(arr) {
    for (var i = 0; i < arr.length; i++) arr[i].clearForces();
  }

  function gaya(arr, x, y, multiplier) {
    for (var i = 0; i < arr.length; i++) arr[i].addForce(x, y, multiplier);
  }

  function tekan(runtimeScene, kunci) {
    return gdjs.evtTools.input.isKeyPressed(runtimeScene, kunci);
  }

  function dilepas(runtimeScene, kunci) {
    return gdjs.evtTools.input.wasKeyReleased(runtimeScene, kunci);
  }

  function sekali(runtimeScene, id) {
    return runtimeScene.getOnceTriggers().triggerOnce(id);
  }

  gdjs.Ingame_32EksplorCode.gerakKarakter = function (runtimeScene) {
    // 1. Kecepatan: lebih lambat saat berada di dalam rumah.
    var lokasi = runtimeScene.getGame().getVariables()
      .getFromIndex(G_LOCATION_NOW).getAsString();
    svar(runtimeScene, V_SPEED).setNumber(
      (lokasi === 'Rumah_Padang' || lokasi === 'Rumah_Batusangkar') ? 300 : 600
    );

    var kevin = daftar(runtimeScene, KEVIN);
    var front = daftar(runtimeScene, FRONT);
    var black = daftar(runtimeScene, BLACK);
    var pohon = daftar(runtimeScene, POHOHON);
    var ngomong = svar(runtimeScene, V_NGOMONG).getAsBoolean();
    var speed = svar(runtimeScene, V_SPEED).getAsNumber();

    function kiriDitekan() {
      return tekan(runtimeScene, 'a') || tekan(runtimeScene, 'Left');
    }

    function kananDitekan() {
      return tekan(runtimeScene, 'd') || tekan(runtimeScene, 'Right');
    }

    function setXSemua(arr, x) {
      for (var i = 0; i < arr.length; i++) arr[i].setX(x);
    }

    // 2. Batas kiri & langkah ke kiri.
    // Saat panorama belum bergeser (Front.x >= 0), Kevin berhenti di x = 100.
    if (adaYang(front, function (f) { return f.getX() >= 0; }) && !ngomong) {
      svar(runtimeScene, V_BATAS_KIRI).setNumber(100);
      setXSemua(black, 0);
      setXSemua(pohon, 0);
      if (kiriDitekan()) {
        animasi(kevin, 'Walk');
        gaya(kevin, -(speed / 2), 0, 0);
        setXSemua(black, 0);
        setXSemua(pohon, 0);
      }
    }

    // Setelah panorama bergeser ke kiri (Front.x < 0), Kevin boleh sampai 900
    // supaya bisa berjalan masuk ke layar sambil panorama ikut bergeser.
    if (adaYang(front, function (f) { return !(f.getX() >= 0); }) && !ngomong) {
      svar(runtimeScene, V_BATAS_KIRI).setNumber(900);
    }

    // Batas kanan: 980 saat panorama masih bisa bergeser, 1700 di ujung peta.
    var rightValue = svar(runtimeScene, V_RIGHT_VALUE).getAsNumber();
    if (adaYang(front, function (f) { return f.getX() > rightValue; }) && !ngomong) {
      svar(runtimeScene, V_BATAS_KANAN).setNumber(980);
    }

    if (adaYang(front, function (f) { return f.getX() <= rightValue; }) && !ngomong) {
      svar(runtimeScene, V_BATAS_KANAN).setNumber(1700);
      if (kananDitekan()) {
        animasi(kevin, 'Walk');
        gaya(kevin, speed / 2, 0, 0);
      }
    }

    // 3. Gerak vertikal sederhana: tombol S menurunkan Kevin ke lantai (y 1080).
    var kevinTurun = ambilYang(kevin, function (k) { return k.getY() > 1080; });
    if (kevinTurun.length && tekan(runtimeScene, 's') &&
        sekali(runtimeScene, ONCE_TURUN)) {
      hapusGaya(kevinTurun);
      for (var iTurun = 0; iTurun < kevinTurun.length; iTurun++) {
        kevinTurun[iTurun].setY(1080);
      }
    }

    // 4. Jalan ke kiri: hadap kiri, animasi Walk, dorongan awal sekali.
    if (!ngomong && kiriDitekan() && sekali(runtimeScene, ONCE_HADAP_KIRI)) {
      for (var iKiri = 0; iKiri < kevin.length; iKiri++) {
        kevin[iKiri].getBehavior('Flippable').flipX(true);
      }
      animasi(kevin, 'Walk');
      gaya(kevin, -speed, 0, 1);
    }

    // 5. Panorama mentok kiri: rem semua gaya dan kembalikan Front ke x = 0.
    var frontMundur = ambilYang(front, function (f) { return f.getX() >= 0; });
    if (frontMundur.length) {
      hapusGaya(frontMundur);
      hapusGaya(black);
      hapusGaya(pohon);
      setXSemua(frontMundur, 0);
    }

    // 6. Panorama mentok kanan: rem semua gaya dan kunci Front di Right_Value.
    var frontMaju = ambilYang(front, function (f) { return f.getX() <= rightValue; });
    if (frontMaju.length) {
      hapusGaya(frontMaju);
      hapusGaya(black);
      hapusGaya(pohon);
      setXSemua(frontMaju, rightValue);
    }

    // 7. Kevin menyentuh batas kiri: tahan di batas + geser panorama ke kiri.
    var batasKiri = svar(runtimeScene, V_BATAS_KIRI).getAsNumber();
    var kevinDiKiri = ambilYang(kevin, function (k) { return k.getX() <= batasKiri; });
    if (kevinDiKiri.length && !ngomong) {
      hapusGaya(kevinDiKiri);
      for (var iBk = 0; iBk < kevinDiKiri.length; iBk++) {
        kevinDiKiri[iBk].setX(batasKiri + 10);
      }
      var frontKiri = ambilYang(daftar(runtimeScene, FRONT), function (f) {
        return f.getX() < 0;
      });
      if (frontKiri.length && kiriDitekan() && sekali(runtimeScene, ONCE_PAN_KIRI)) {
        gaya(frontKiri, 800, 0, 1);
        gaya(daftar(runtimeScene, POHOHON), 780, 0, 1);
        gaya(daftar(runtimeScene, BLACK), 750, 0, 1);
      }
    }

    // 8. Jalan ke kanan: hadap kanan, animasi Walk, dorongan awal sekali.
    if (kananDitekan() && !ngomong && sekali(runtimeScene, ONCE_HADAP_KANAN)) {
      for (var iKanan = 0; iKanan < kevin.length; iKanan++) {
        kevin[iKanan].getBehavior('Flippable').flipX(false);
      }
      animasi(kevin, 'Walk');
      gaya(kevin, speed, 0, 1);
    }

    // 9. Kevin menyentuh batas kanan: tahan di batas + geser panorama ke kanan.
    var batasKanan = svar(runtimeScene, V_BATAS_KANAN).getAsNumber();
    var kevinDiKanan = ambilYang(kevin, function (k) { return k.getX() >= batasKanan; });
    if (kevinDiKanan.length && !ngomong) {
      hapusGaya(kevinDiKanan);
      for (var iBn = 0; iBn < kevinDiKanan.length; iBn++) {
        kevinDiKanan[iBn].setX(batasKanan - 10);
      }
      var frontKanan = ambilYang(daftar(runtimeScene, FRONT), function (f) {
        return f.getX() > rightValue;
      });
      if (frontKanan.length && kananDitekan() && sekali(runtimeScene, ONCE_PAN_KANAN)) {
        gaya(frontKanan, -800, 0, 1);
        gaya(daftar(runtimeScene, POHOHON), -780, 0, 1);
        gaya(daftar(runtimeScene, BLACK), -750, 0, 1);
      }
    }

    // 10. Semua tombol gerak dilepas: kembali Idle dan berhenti bergerak.
    if ((dilepas(runtimeScene, 'w') || dilepas(runtimeScene, 's') ||
         dilepas(runtimeScene, 'a') || dilepas(runtimeScene, 'd') ||
         dilepas(runtimeScene, 'Right') || dilepas(runtimeScene, 'Left')) &&
        sekali(runtimeScene, ONCE_LEPAS_TOMBOL)) {
      animasi(kevin, 'Idle');
      hapusGaya(kevin);
      hapusGaya(front);
      hapusGaya(black);
      hapusGaya(pohon);
    }

    // 11. Suara langkah selama Kevin beranimasi Walk (tiap 0,34 detik).
    if (adaYang(kevin, function (k) {
      return k.getBehavior('Animation').getAnimationName() === 'Walk';
    })) {
      if (gdjs.evtTools.runtimeScene.getTimerElapsedTimeInSecondsOrNaN(
            runtimeScene, 'langkah') > 0.34) {
        gdjs.evtTools.sound.playSound(
          runtimeScene,
          'langkah.ogg',
          false,
          gdjs.evtsExt__Choose__RandomNumber.func(runtimeScene, '20, 30, 40', null),
          gdjs.randomInRange(0.9, 1)
        );
        gdjs.evtTools.runtimeScene.resetTimer(runtimeScene, 'langkah');
      }
    }
  };
})();
