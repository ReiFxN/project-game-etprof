
'use strict';

/* TRANSISI SCENE - DURASI 260ms */
const Scene = (() => {
  const DURASI = 260;

  const panggung = document.querySelector('#panggung');
  const tirai = document.querySelector('#tirai');
  const daftar = [...panggung.querySelectorAll('.scene')];
  const tombolNav = [...document.querySelectorAll('[data-pergi]')];

  let aktif = null;
  let terkunci = false;
  let onMasuk = null;

  function tampilkan(nama) {
    daftar.forEach((el) => {
      el.hidden = el.dataset.scene !== nama;
    });

    tombolNav.forEach((b) => {
      b.classList.toggle('aktif', b.dataset.pergi === nama);
    });

    aktif = nama;
  }

  function ada(nama) {
    return daftar.some((el) => el.dataset.scene === nama);
  }

  function pindah(nama) {
    if (terkunci) return false;
    if (nama === aktif) return false;
    if (!ada(nama)) return false;

    terkunci = true;
    tirai.classList.add('aktif');

    setTimeout(() => {
      tampilkan(nama);

      if (onMasuk) {
        onMasuk(nama);
      }

      tirai.classList.remove('aktif');

      setTimeout(() => {
        terkunci = false;
      }, DURASI);
    }, DURASI);

    return true;
  }

  function mulai(nama) {
    if (!ada(nama)) return false;

    tampilkan(nama);

    if (onMasuk) {
      onMasuk(nama);
    }

    return true;
  }

  function siapkan(fn) {
    onMasuk = fn;
  }

  tombolNav.forEach((b) => {
    b.addEventListener('click', () => {
      pindah(b.dataset.pergi);
    });
  });

  return {
    pindah,
    mulai,
    siapkan,
    get aktif() {
      return aktif;
    },
    get terkunci() {
      return terkunci;
    },
    get daftar() {
      return daftar.map((el) => el.dataset.scene);
    }
  };
})();
