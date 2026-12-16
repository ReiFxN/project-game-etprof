/* ============================================================================
   argumen.js - klasifikasi jenis argumen debat JEJAK.

   Dipakai dua sisi:
   - browser (window.__jejakArgumen) saat pemain memilih jawaban di debate.js;
   - backend (require dari Node) untuk validasi/fallback bila klien tidak
     mengirim argumentType.

   Jenis argumen mengikuti empat gaya yang diminta laporan dampak:
     evidence      - bukti, angka, catatan, fakta, hitungan biaya
     consequence   - akibat/onsekuensi dari suatu pilihan
     empathy       - mengakui perasaan, beban, atau posisi lawan bicara
     listen        - mendengar, mengulang, mengakui pendapat lawan lebih dulu

   Klasifikasi ini murni dari teks argumen yang dipilih pemain (bukan data
   tetap per pilihan), sehingga tidak mengubah dialog maupun mekanika debat.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.__jejakArgumen = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var JENIS = ['evidence', 'consequence', 'empathy', 'listen'];

  var LABEL = {
    evidence: 'Bukti',
    consequence: 'Konsekuensi',
    empathy: 'Empati',
    listen: 'Mendengar'
  };

  // Pola dicocokkan pada teks yang sudah dinormalisasi (huruf kecil).
  var POLA = {
    evidence: [
      /\b(hitung|hitungan|angka|angkanya|catat|catatan|data|bukti|fakta|contoh|terbukti|pengalaman|ukur|timbang|persen|hemat|murah)\b/g,
      /\b(seratus|lima puluh|separuh|sepuluh|tiga ribu|dua ribu|satu minggu|seminggu|sebulan|setiap sabtu|setengah jam)\b/g,
      /\b(tiap|setiap)\s+(pagi|sore|hari|malam)\b/g,
      /\d+/g
    ],
    consequence: [
      /\b(kalau|jika|nanti|akibat|ujungnya|mencemari|meluap|banjir|penyakit|kesehatan|rugi|biaya|untung|mahal|berkurang|bertambah|tambah parah|berhenti|berubah|hilang|tidak akan|jadi|supaya|biar|sehingga|mengurangi|menambah|menumpuk|tersumbat|berdampak)\b/g
    ],
    empathy: [
      /\b(mengerti|paham|wajar|pantas|kasihan|khawatir|peduli|lelah|capek|repot|sulit|berat|menyerah|pasrah|tersinggung|malu|takut|sedih|senang|bangga|tidak adil|bukan salah|maaf)\b/g
    ],
    listen: [
      /\b(betul|benar|setuju|maksud|pertanyaan|saya dengar|mendengar|mengakui|mengaku|tidak menuduh|tidak menyalahkan|bukan menyalahkan|saya tidak minta|kamu bilang|bapak bilang|bang bilang|mak bilang|ibu bilang)\b/g
    ]
  };

  // Bobot: isyarat yang lebih spesifik (empati, mendengar, bukti) menang atas
  // kata penghubung "kalau/jadi" yang sangat sering muncul di bahasa sehari-hari.
  var BOBOT = {
    evidence: 2.2,
    consequence: 0.9,
    empathy: 3,
    listen: 3
  };

  var PEMBUKA_DENGAR = /^(betul|benar|setuju|tidak adil|bukan menyalahkan|saya tidak menuduh|saya tidak minta|jangan\s+\S+\s+(menuduh|menyalahkan))/i;
  // Frasa empati yang tegas (mengakui ketidakadilan / membebaskan lawan dari
  // tuduhan) diberi bobot tambahan supaya tidak kalah oleh kata penghubung
  // "kalau/berhenti" yang muncul belakangan di kalimat yang sama.
  var PEMBUKA_EMPATI = /\b(tidak adil|bukan salah|bukan karena salah)\b/gi;

  function hitungSkor(teks) {
    var t = String(teks == null ? '' : teks).trim();
    var skor = { evidence: 0, consequence: 0, empathy: 0, listen: 0 };
    for (var i = 0; i < JENIS.length; i++) {
      var jenis = JENIS[i];
      var daftar = POLA[jenis];
      var total = 0;
      for (var j = 0; j < daftar.length; j++) {
        var pola = daftar[j];
        pola.lastIndex = 0;
        var cocok = t.match(pola);
        if (cocok) total += cocok.length;
      }
      skor[jenis] = total * BOBOT[jenis];
    }
    var tegas = t.match(PEMBUKA_EMPATI);
    if (tegas) skor.empathy += tegas.length * 2;
    if (PEMBUKA_DENGAR.test(t)) skor.listen += 2;
    return skor;
  }

  function klasifikasi(teks) {
    var t = String(teks == null ? '' : teks).trim();
    if (!t) return 'consequence';
    var skor = hitungSkor(t);
    var terbaik = 'consequence';
    var nilai = 0;
    // Urutan penentu seri: listen -> empathy -> evidence -> consequence.
    for (var i = 0; i < JENIS.length; i++) {
      var jenis = JENIS[i];
      if (skor[jenis] > nilai + 0.001) {
        nilai = skor[jenis];
        terbaik = jenis;
      }
    }
    return terbaik;
  }

  function detail(teks) {
    return { jenis: klasifikasi(teks), skor: hitungSkor(teks) };
  }

  return {
    JENIS: JENIS,
    LABEL: LABEL,
    klasifikasi: klasifikasi,
    detail: detail,
    valid: function (nilai) { return JENIS.indexOf(nilai) >= 0; }
  };
});
