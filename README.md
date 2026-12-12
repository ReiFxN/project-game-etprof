Repo kerja untuk modul web JEJAK.

Proyek GDevelop-nya tetap di luar repo. Yang dikerjakan di sini adalah bagian
yang berdiri sendiri: karakter jalan + kamera, dan transisi scene + simpan.
Hasilnya nanti dipindahkan ke game oleh Azka.

---

## Peta modul

| Folder | Isi | Pemilik | Cabang |
|---|---|---|---|
| `jalan-karakter/` | karakter jalan kiri/kanan + kamera mengikuti | *(isi nama)* | `modul/jalan-karakter` |
| `scene-save/` | pindah scene + simpan/muat permainan | *(isi nama)* | `modul/scene-save` |
| `debat/` | sistem debat | Azka | `modul/debat` |

`jalan-karakter/` dan `scene-save/` punya `README.md` sendiri. **Baca itu
dulu**, seluruh urutan kerjanya ada di sana.

`debat/` sengaja masih kosong — belum ada isinya sama sekali, dan tidak perlu
ditunggu. Dikerjakan Azka.

---

## Ambil repo

```bash
git clone https://github.com/USERNAME/REPO.git
cd REPO
```

Ganti `USERNAME/REPO` dengan alamat repo. Login sekali lewat jendela browser
yang muncul; setelah itu tidak ditanya lagi.

---

## Alur kerja

Kerjakan **hanya folder modulmu**. Jangan menyentuh folder modul orang lain.

```bash
# 1. selalu tarik dulu sebelum mulai
git pull

# 2. masuk ke cabangmu sendiri (sekali saja per pekerjaan)
git checkout -b modul/scene-save

# 3. kerjakan, lalu simpan bertahap
git add -A
git commit -m "scene-save: transisi scene dengan tirai"

# 4. kirim cabangmu
git push -u origin modul/scene-save
```

Setelah push, GitHub menampilkan tombol **Compare & pull request**. Tekan itu,
tulis satu-dua baris apa yang sudah jalan, lalu kirim. Azka yang menekan
*Merge*.

---

## Menjalankan di komputer

Tiap modul punya port sendiri, jadi dua modul bisa dibuka bersamaan.

```bash
cd jalan-karakter
node tools/serve.js        # http://localhost:8123
```

```bash
cd scene-save
node tools/serve.js        # http://localhost:8124
```

Jangan buka `index.html` langsung lewat `file://`. Modul `scene-save` memakai
`localStorage`, dan lewat `file://` setiap file dianggap asal berbeda sehingga
simpanan hilang atau ditolak browser.