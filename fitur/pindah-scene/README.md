# Pindah Scene

Folder ini berisi logika perpindahan layar/peta dan simpanan lokasi pemain.

| Berkas | Peran |
| --- | --- |
| `transisi.js` | Tirai pindah layar dengan penjaga klik ganda (`window.Transisi`). |
| `peta-dua.js` | Peta kedua Bazar dan perpindahan otomatis Siteba <-> Bazar lewat ujung peta. |
| `peta-dua.css` | Tirai gelap dan petunjuk arah saat pindah peta. |
| `simpan-game.js` | Simpanan berlapis 4 slot (versi + migrasi) untuk memuat kembali adegan/lokasi (`window.__jejakSimpan`). |

## Cara pakai

- `index.html` memuat `transisi.js` dan `simpan-game.js`, lalu `peta-dua.js` dan
  `peta-dua.css`.
- `peta-dua.js` memakai `window.Transisi.jalankan(...)` untuk menutup tirai,
  mengganti peta saat layar gelap, lalu membukanya kembali.
- `menu/main-menu.js` memakai `window.__jejakSimpan` untuk tombol Lanjutkan dan
  memindahkan scene lewat tirai menu.

## Uji cepat (console browser)

```js
window.__jejakPeta.ke('Bazar');   // pindah peta lewat tirai
window.__jejakPeta.posisi();
window.__jejakPeta.ke('Siteba');
window.__jejakSimpan.info(0);
```
