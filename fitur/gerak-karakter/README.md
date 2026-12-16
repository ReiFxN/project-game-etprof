# Gerak Karakter

Gerak Kevin di kota ditangani event scene GDevelop `Ingame Eksplor` yang ada di
`code4.js` (dipindah dari `script/engine/`). Berkas ini tetap dimuat oleh
`index.html` sebelum `data.js`, jadi tidak ada perubahan perilaku.

## Yang diatur di `code4.js`

- Tombol jalan: `A` / panah kiri dan `D` / panah kanan.
- Animasi `Walk` / `Idle` dan arah hadap (`Flippable`).
- Kecepatan: variabel scene `Speed_Kamu` (indeks 13).
- Batas kiri/kanan Kevin: `Kasih_Angka` (indeks 5) dan `kasih_angka2` (indeks 6).
- Kunci gerak saat dialog/debat: variabel scene `ngomong` (indeks 8).
- Pergeseran panorama kota: objek `Front`/`Black`/`Pohohon` dengan `Right_Value`
  (indeks 4).

## Modul lain yang menyentuh gerak

- `menu/dialog-bawaan.js` - `kunciJalan()` dan `lepasTombol()` saat dialog warga.
- `fitur/pindah-scene/peta-dua.js` - membaca tombol kiri/kanan dan posisi Kevin
  di tepi peta untuk pindah Siteba <-> Bazar.
- `menu/npc-quest.js` dan `menu/kota-papan.js` - melepas tombol yang tertahan
  saat dialog/debat/panel dibuka.
