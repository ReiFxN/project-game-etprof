
'use strict';

/* SISTEM SAVE GAME */
const Save = (() => {
  // LANGKAH 1: KUNCI, VERSI, DAN VALIDASI
  const AWALAN = 'latihan-scene:save:';
  const VERSI = 2;
  const SLOT = [0, 1, 2, 3];

  function kunci(slot) {
    return AWALAN + slot;
  }

  function valid(state) {
    return (
      state !== null &&
      typeof state === 'object' &&
      !Array.isArray(state) &&
      typeof state.scene === 'string' &&
      state.scene.trim() !== ''
    );
  }

  function migrasi(state) {
    if (!Array.isArray(state.bukti)) {
      state.bukti = [];
    }

    if (!Array.isArray(state.dialogDibaca)) {
      state.dialogDibaca = [];
    }

    if (!Number.isFinite(state.posisiX)) {
      state.posisiX = 300;
    }

    if (!Number.isFinite(state.waktuDetik)) {
      state.waktuDetik = 0;
    }

    if (!Number.isFinite(state.bab) || state.bab < 1) {
      state.bab = 1;
    }

    state.versi = VERSI;

    return state;
  }

  function slotValid(slot) {
    return SLOT.includes(Number(slot));
  }

  // LANGKAH 2: SIMPAN
  function simpan(slot, state) {
    if (!slotValid(slot) || !valid(state)) {
      return {
        ok: false,
        pesan: 'Data permainan tidak valid'
      };
    }

    const salinan = {
      ...state,
      versi: VERSI,
      disimpanPada: Date.now()
    };

    let teks;

    try {
      teks = JSON.stringify(salinan);
    } catch (e) {
      return {
        ok: false,
        pesan: 'Data tidak bisa dijadikan JSON: ' + e.name
      };
    }

    try {
      localStorage.setItem(kunci(slot), teks);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        pesan: 'Gagal menyimpan (' + e.name + ')'
      };
    }
  }

  // LANGKAH 3: MUAT DAN HAPUS
  function muat(slot) {
    if (!slotValid(slot)) {
      return {
        ok: false,
        pesan: 'Nomor slot tidak dikenal'
      };
    }

    let teks;

    try {
      teks = localStorage.getItem(kunci(slot));
    } catch (e) {
      return {
        ok: false,
        pesan: 'localStorage tidak bisa diakses'
      };
    }

    if (teks === null) {
      return {
        ok: false,
        pesan: 'Slot masih kosong'
      };
    }

    let data;

    try {
      data = JSON.parse(teks);
    } catch (e) {
      return {
        ok: false,
        pesan: 'Isi simpanan rusak, tidak bisa dibaca'
      };
    }

    if (!valid(data)) {
      return {
        ok: false,
        pesan: 'Isi simpanan tidak dikenali'
      };
    }

    return {
      ok: true,
      state: migrasi(data)
    };
  }

  function hapus(slot) {
    if (!slotValid(slot)) {
      return {
        ok: false,
        pesan: 'Nomor slot tidak dikenal'
      };
    }

    try {
      localStorage.removeItem(kunci(slot));
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        pesan: 'localStorage tidak bisa diakses'
      };
    }
  }

  // LANGKAH 4: INFORMASI SLOT DAN DAFTAR
  function info(slot) {
    const hasil = muat(slot);

    if (!hasil.ok) {
      return null;
    }

    const state = hasil.state;

    return {
      scene: state.scene,
      bukti: state.bukti.length,
      bab: state.bab,
      waktuDetik: state.waktuDetik,
      disimpanPada: state.disimpanPada || 0
    };
  }

  function daftar() {
    return SLOT.map((slot) => ({
      slot,
      info: info(slot)
    }));
  }

  // LANGKAH 5: PILIH SIMPANAN TERBARU
  function terbaru() {
    let terpilih = null;

    for (const slot of SLOT) {
      const hasil = muat(slot);

      if (!hasil.ok) {
        continue;
      }

      const waktu = hasil.state.disimpanPada || 0;

      if (
        terpilih === null ||
        waktu > terpilih.disimpanPada
      ) {
        terpilih = {
          slot,
          state: hasil.state,
          disimpanPada: waktu
        };
      }
    }

    if (terpilih === null) {
      return {
        ok: false,
        pesan: 'Belum ada simpanan'
      };
    }

    return {
      ok: true,
      ...terpilih
    };
  }

  return {
    simpan,
    muat,
    hapus,
    info,
    daftar,
    terbaru,
    VERSI,
    SLOT
  };
})();
