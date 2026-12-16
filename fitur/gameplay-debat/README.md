# Gameplay Debat

Folder ini berisi seluruh kode debat konfrontasi warga JEJAK.

| Berkas | Peran |
| --- | --- |
| `debate.js` | Mesin debat: ronde, pilihan jawaban, meter kepercayaan/kepedulian, koin, dan overlay. |
| `debat-warga.js` | Isi debat enam warga quest (agus, remi, rian, tatang, mamak, ilham); diserahkan ke `debate.js` lewat opsi `data`. |
| `debate.css` | Tampilan overlay debat konfrontasi. |
| `argumen.js` | Klasifikasi jenis argumen (bukti, konsekuensi, empati, mendengar); dipakai browser dan backend. |

## Cara pakai

- `index.html` memuat `debate.css`, `debat-warga.js`, `argumen.js`, lalu `debate.js`.
- `menu/npc-quest.js` membuka debat warga lewat `window.__galagakDebate.openWarga(id, opsi)`.
- Backend memakai `argumen.js` di `backend/src/routes/decisions.js` dan `backend/test/api.test.js`.

## Uji cepat (console browser)

```js
window.__galagakDebate.openWarga('agus', { location: 'Siteba' });
window.__galagakDebate.state();
```
