# Gerak Karakter

Fiturnya ada di `fitur/gerak-karakter/gerak-karakter.js` (kode tulisan tangan),
sedangkan event scene GDJS generated `Ingame Eksplor` ada di
`script/engine/code4.js`. `index.html` memuat `script/engine/code4.js` lalu
`fitur/gerak-karakter/gerak-karakter.js` sebelum `data.js`. `code4.js` memanggil
`gdjs.Ingame_32EksplorCode.gerakKarakter(runtimeScene)` tiap frame untuk
menjalankan logika gerak.

## Yang diatur di `gerak-karakter.js`

- Tombol jalan: `A` / panah kiri dan `D` / panah kanan.
- Animasi `Walk` / `Idle` dan arah hadap (`Flippable`).
- Kecepatan: variabel scene `Speed_Kamu` (indeks 13) - 300 di dalam rumah,
  600 di kota.
- Batas kiri/kanan Kevin: `Kasih_Angka` (indeks 5) dan `kasih_angka2` (indeks 6).
- Kunci gerak saat dialog/debat: variabel scene `ngomong` (indeks 8).
- Pergeseran panorama kota: objek `Front`/`Black`/`Pohohon` dengan `Right_Value`
  (indeks 4).
- Suara langkah (`langkah.ogg`) tiap 0,34 detik selama Kevin beranimasi `Walk`.

## Modul lain yang menyentuh gerak

- `menu/dialog-bawaan.js` - `kunciJalan()` dan `lepasTombol()` saat dialog warga.
- `fitur/pindah-scene/peta-dua.js` - membaca tombol kiri/kanan dan posisi Kevin
  di tepi peta untuk pindah Siteba <-> Bazar.
- `menu/npc-quest.js` dan `menu/kota-papan.js` - melepas tombol yang tertahan
  saat dialog/debat/panel dibuka.
