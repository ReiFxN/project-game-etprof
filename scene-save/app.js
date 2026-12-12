
'use strict';

// ======================================================
// 1. STATE — SELURUH KEADAAN PERMAINAN
// ======================================================

function stateAwal() {
  return {
    versi: Save.VERSI,
    scene: 'pasar',
    posisiX: 300,
    bukti: [],
    dialogDibaca: [],
    bab: 1,
    waktuDetik: 0
  };
}

let state = stateAwal();

// Mengambil elemen HTML
const elStatus = document.getElementById('status');
const elBukti = document.getElementById('daftar-bukti');
const elWaktu = document.getElementById('waktu');
const elBab = document.getElementById('bab');
const elPanggung = document.getElementById('panggung');
const elPanel = document.getElementById('panel-save');
const elGeser = document.getElementById('geser-posisi');
const elNilaiPosisi = document.getElementById('nilai-posisi');
const elLanjut = document.getElementById('btn-lanjut');


// ======================================================
// 2. PESAN
// ======================================================

function pesan(teks, jenis) {
  elStatus.textContent = teks;

  if (jenis) {
    elStatus.dataset.jenis = jenis;
  } else {
    delete elStatus.dataset.jenis;
  }
}


// ======================================================
// 3. GAMBAR ULANG DARI STATE
// ======================================================

// Menggambar daftar bukti
function gambarBukti() {
  elBukti.replaceChildren();

  if (state.bukti.length === 0) {
    const li = document.createElement('li');
    li.textContent = '(belum ada bukti)';
    li.classList.add('kosong');
    elBukti.appendChild(li);
    return;
  }

  state.bukti.forEach(id => {
    const li = document.createElement('li');
    li.textContent = id;
    elBukti.appendChild(li);
  });
}

// Menonaktifkan tombol bukti yang sudah diambil
function gambarTombolAmbil() {
  elPanggung.querySelectorAll('[data-ambil]').forEach(tombol => {
    tombol.disabled = state.bukti.includes(
      tombol.dataset.ambil
    );
  });
}

// Menggambar status dialog
function gambarDialog() {
  elPanggung.querySelectorAll('[data-dialog]').forEach(tombol => {
    tombol.disabled = state.dialogDibaca.includes(
      tombol.dataset.dialog
    );
  });

  elPanggung.querySelectorAll('[data-dialog-tanda]').forEach(tanda => {
    const sudah = state.dialogDibaca.includes(
      tanda.dataset.dialogTanda
    );

    tanda.textContent = sudah
      ? 'sudah dibaca'
      : 'belum dibaca';

    tanda.classList.toggle('sudah', sudah);
  });
}

// Menggambar waktu permainan
function gambarWaktu() {
  const menit = Math.floor(state.waktuDetik / 60);
  const detik = state.waktuDetik % 60;

  elWaktu.textContent =
    menit + ':' + String(detik).padStart(2, '0');
}

// Menggambar posisi pemain
function gambarPosisi() {
  elGeser.value = String(state.posisiX);
  elNilaiPosisi.textContent = String(
    Math.round(state.posisiX)
  );
}

// Menggambar bab permainan
function gambarBab() {
  elBab.textContent = 'Bab ' + state.bab;
}

// Menggambar informasi slot penyimpanan
function gambarSlot() {
  elPanel.querySelectorAll('.slot').forEach(el => {
    const slot = Number(el.dataset.slot);
    const info = Save.info(slot);
    const teks = el.querySelector('[data-info]');

    if (info === null) {
      teks.textContent = 'kosong';
      teks.classList.add('kosong');
      return;
    }

    const tanggal = new Date(info.disimpanPada);

    const jam = String(tanggal.getHours()).padStart(2, '0');
    const menit = String(tanggal.getMinutes()).padStart(2, '0');

    teks.textContent =
      'Bab ' + info.bab +
      ' · ' + info.scene +
      ' · ' + info.bukti + ' bukti' +
      ' · ' + jam + ':' + menit;

    teks.classList.remove('kosong');
  });
}


// ======================================================
// 4. TERAPKAN STATE
// ======================================================

function terapkan(stateBaru) {
  state = {
    versi: Save.VERSI,
    scene: stateBaru.scene || 'pasar',
    posisiX: Number.isFinite(stateBaru.posisiX)
      ? stateBaru.posisiX : 300,
    bukti: Array.isArray(stateBaru.bukti)
      ? [...stateBaru.bukti] : [],
    dialogDibaca: Array.isArray(stateBaru.dialogDibaca)
      ? [...stateBaru.dialogDibaca] : [],
    bab: Number.isFinite(stateBaru.bab) && stateBaru.bab >= 1
      ? stateBaru.bab : 1,
    waktuDetik: Number.isFinite(stateBaru.waktuDetik)
      ? stateBaru.waktuDetik : 0
  };

  if (!Scene.daftar.includes(state.scene)) {
    state.scene = 'pasar';
  }

  Scene.mulai(state.scene);

  gambarBukti();
  gambarTombolAmbil();
  gambarDialog();
  gambarWaktu();
  gambarPosisi();
  gambarBab();
}


// ======================================================
// 5. SIMPAN OTOMATIS DAN TOMBOL LANJUTKAN
// ======================================================

let siapSimpan = false;

function simpanOtomatis() {
  if (!siapSimpan) return;

  const hasil = Save.simpan(0, state);

  if (!hasil.ok) {
    pesan(hasil.pesan, 'err');
  }

  gambarSlot();
  perbaruiLanjut();
}

function perbaruiLanjut() {
  const ada = Save.terbaru().ok;

  elLanjut.disabled = !ada;
  elLanjut.classList.toggle('ada', ada);
}


// ======================================================
// 6. PENYAMBUNG, EVENT, WAKTU, DAN BOOT
// ======================================================


// A. Autosave ketika scene berubah
Scene.siapkan((nama) => {
  state.scene = nama;
  simpanOtomatis();
});


// B. Tombol panel simpan, muat, dan hapus
elPanel.addEventListener('click', (e) => {
  const tombol = e.target.closest('button[data-aksi]');

  if (!tombol || !elPanel.contains(tombol)) return;

  const slot = Number(tombol.dataset.slot);
  const aksi = tombol.dataset.aksi;

  if (aksi === 'simpan') {
    const hasil = Save.simpan(slot, state);

    if (hasil.ok) {
      pesan('Permainan berhasil disimpan.', 'ok');
    } else {
      pesan(hasil.pesan, 'err');
    }

  } else if (aksi === 'muat') {
    const hasil = Save.muat(slot);

    if (!hasil.ok) {
      pesan(hasil.pesan, 'err');
    } else {
      terapkan(hasil.state);
      pesan('Permainan berhasil dimuat.', 'ok');
    }

  } else if (aksi === 'hapus') {
    const hasil = Save.hapus(slot);

    if (hasil.ok) {
      pesan('Simpanan berhasil dihapus.', 'ok');
    } else {
      pesan(hasil.pesan, 'err');
    }
  }

  gambarSlot();
  perbaruiLanjut();
});


// C. Tombol ambil bukti dan baca dialog
elPanggung.addEventListener('click', (e) => {
  const tombolAmbil = e.target.closest('[data-ambil]');

  if (tombolAmbil && elPanggung.contains(tombolAmbil)) {
    const id = tombolAmbil.dataset.ambil;

    if (state.bukti.includes(id)) {
      pesan('Bukti sudah diambil.', 'info');
      return;
    }

    state.bukti.push(id);

    gambarBukti();
    gambarTombolAmbil();
    simpanOtomatis();

    pesan('Bukti berhasil diambil: ' + id, 'ok');
    return;
  }

  const tombolDialog = e.target.closest('[data-dialog]');

  if (tombolDialog && elPanggung.contains(tombolDialog)) {
    const id = tombolDialog.dataset.dialog;

    if (state.dialogDibaca.includes(id)) {
      pesan('Dialog sudah dibaca.', 'info');
      return;
    }

    state.dialogDibaca.push(id);

    gambarDialog();
    simpanOtomatis();

    pesan('Dialog berhasil dibaca: ' + id, 'ok');
  }
});


// D. Posisi pemain
elGeser.addEventListener('input', () => {
  state.posisiX = Number(elGeser.value);
  elNilaiPosisi.textContent = String(
    Math.round(state.posisiX)
  );
});

elGeser.addEventListener('change', () => {
  simpanOtomatis();
  pesan('Posisi berhasil diperbarui.', 'ok');
});


// E. Waktu permainan
setInterval(() => {
  state.waktuDetik += 1;
  gambarWaktu();
}, 1000);


// F. Tombol lanjutkan
elLanjut.addEventListener('click', () => {
  const hasil = Save.terbaru();

  if (!hasil.ok) {
    pesan(hasil.pesan, 'err');
    return;
  }

  terapkan(hasil.state);
  pesan('Permainan dilanjutkan dari simpanan terbaru.', 'ok');

  gambarSlot();
  perbaruiLanjut();
});


// BOOT — MENJALANKAN APLIKASI
terapkan(stateAwal());

gambarSlot();

siapSimpan = true;

perbaruiLanjut();

if (Save.terbaru().ok) {
  pesan('Ada simpanan. Tekan Lanjutkan untuk melanjutkan permainan.', 'info');
} else {
  pesan('Belum ada simpanan. Mulai dari awal.', 'info');
}
