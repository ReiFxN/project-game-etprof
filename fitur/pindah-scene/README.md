# Pindah Scene

Folder ini berisi logika perpindahan layar/peta dan simpanan lokasi pemain.

| Berkas | Peran |
| --- | --- |
| `transisi.js` | Tirai pindah layar dengan penjaga klik ganda (`window.Transisi`). |
| `peta-dua.js` | Peta kedua Bazar dan perpindahan otomatis Siteba <-> Bazar lewat ujung peta. |
| `peta-dua.css` | Tirai gelap dan petunjuk arah saat pindah peta. |
| `simpan-game.js` | Simpanan berlapis 4 slot (versi + migrasi) untuk memuat kembali adegan/lokasi (`window.__galagakSimpan`). |

## Cara pakai

- `index.html` memuat `transisi.js` dan `simpan-game.js`, lalu `peta-dua.js` dan
  `peta-dua.css`.
- `peta-dua.js` memakai `window.Transisi.jalankan(...)` untuk menutup tirai,
  mengganti peta saat layar gelap, lalu membukanya kembali.
- `menu/main-menu.js` memakai `window.__galagakSimpan` untuk tombol Lanjutkan dan
  memindahkan scene lewat tirai menu.

## Uji cepat (console browser)

```js
window.__galagakPeta.ke('Bazar');   // pindah peta lewat tirai
window.__galagakPeta.posisi();
window.__galagakPeta.ke('Siteba');
window.__galagakSimpan.info(0);
```
