/* ============================================================================
   laporan-dampak.js - halaman Laporan Dampak Lingkungan JEJAK.

   Tampil setelah pemain menekan "Kembali" di layar ending hari 3. Semua angka
   diambil dari GET /api/report/:playerId (data database hasil permainan),
   bukan dihitung ulang di browser.
   ========================================================================== */
(function () {
  'use strict';

  var ID_ROOT = 'jejak-laporan';
  var LABEL_JENIS = {
    evidence: 'Bukti',
    consequence: 'Konsekuensi',
    empathy: 'Empati',
    listen: 'Mendengar'
  };
  var LABEL_ARAH = {
    evidence: 'Evidence',
    consequence: 'Consequence',
    empathy: 'Empathy',
    listen: 'Listen'
  };

  var root = null;
  var isiEl = null;
  var tombolKembali = null;
  var terbuka = false;
  var cbKembali = null;
  var dataLaporan = null;
  var tokenMuat = 0;
  var sedangMuat = false;
  var galatTerakhir = null;
  var sedangKembali = false;

  function el(tag, kelas, teks) {
    var node = document.createElement(tag);
    if (kelas) node.className = kelas;
    if (teks !== undefined && teks !== null) node.textContent = String(teks);
    return node;
  }

  function angka(n) {
    var v = Number(n);
    return isFinite(v) ? v : 0;
  }

  function persenTeks(n) {
    var v = angka(n);
    return (Math.round(v * 10) / 10).toFixed(1).replace('.', ',') + '%';
  }

  function buat() {
    if (root) return;
    root = el('div');
    root.id = ID_ROOT;
    root.setAttribute('aria-hidden', 'true');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Laporan Dampak Lingkungan JEJAK');
    root.tabIndex = -1;

    var lembar = el('div', 'jl-lembar');

    var kepala = el('header', 'jl-kepala');
    var logo = el('img', 'jl-logo');
    logo.src = 'menu/assets/logo-jejak.png';
    logo.alt = 'JEJAK';
    kepala.appendChild(logo);
    var kepalaTeks = el('div', 'jl-kepala-teks');
    kepalaTeks.appendChild(el('div', 'jl-cap', 'JEJAK \u00b7 LAPORAN DAMPAK LINGKUNGAN'));
    kepalaTeks.appendChild(el('h1', 'jl-judul', 'Jejak yang Kamu Tinggalkan'));
    kepalaTeks.appendChild(el('p', 'jl-sub', 'Ringkasan perjalanan Kevin di Siteba dan Bazar, dihitung dari data permainanmu.'));
    kepala.appendChild(kepalaTeks);
    lembar.appendChild(kepala);

    isiEl = el('div', 'jl-isi');
    lembar.appendChild(isiEl);

    var kaki = el('footer', 'jl-kaki');
    tombolKembali = el('button', 'jl-tombol', 'Kembali ke Menu Utama');
    tombolKembali.type = 'button';
    tombolKembali.addEventListener('click', function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      kembali();
    });
    kaki.appendChild(tombolKembali);
    lembar.appendChild(kaki);

    root.appendChild(lembar);
    document.body.appendChild(root);

    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  }

  function tampilMemuat() {
    isiEl.textContent = '';
    var kotak = el('div', 'jl-keadaan');
    kotak.appendChild(el('div', 'jl-memutar'));
    kotak.appendChild(el('p', 'jl-keadaan-teks', 'MEMUAT LAPORAN DAMPAK...'));
    kotak.appendChild(el('p', 'jl-keadaan-ket', 'Mengambil data permainanmu dari server.'));
    isiEl.appendChild(kotak);
  }

  function tampilGalat(pesan) {
    isiEl.textContent = '';
    var kotak = el('div', 'jl-keadaan jl-galat');
    kotak.appendChild(el('div', 'jl-galat-judul', 'Laporan belum bisa dimuat'));
    kotak.appendChild(el('p', 'jl-keadaan-ket', pesan || 'Periksa koneksi ke server lalu coba lagi.'));
    var tombol = el('button', 'jl-tombol jl-tombol-coba', 'Coba Lagi');
    tombol.type = 'button';
    tombol.addEventListener('click', function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      muat();
    });
    kotak.appendChild(tombol);
    isiEl.appendChild(kotak);
  }

  function bagian(judul, nomor) {
    var sec = el('section', 'jl-bagian');
    var kepala = el('div', 'jl-bagian-kepala');
    if (nomor) kepala.appendChild(el('span', 'jl-nomor', nomor));
    kepala.appendChild(el('h2', 'jl-bagian-judul', judul));
    sec.appendChild(kepala);
    return sec;
  }

  function kartuTanda(label, nilai, ket, aksen) {
    var kartu = el('div', 'jl-kartu-stat' + (aksen ? ' jl-aksen-' + aksen : ''));
    kartu.appendChild(el('div', 'jl-kartu-label', label));
    var baris = el('div', 'jl-kartu-nilai');
    baris.appendChild(el('span', 'jl-kartu-angka', nilai));
    if (ket) baris.appendChild(el('span', 'jl-kartu-ket', ket));
    kartu.appendChild(baris);
    return kartu;
  }

  // Blok "Yang Masih Kurang" khusus ending buruk. Isinya dihitung backend dari
  // data database permainan (debat, argumen, fasilitas), bukan teks tetap.
  function tampilKekurangan(k) {
    var sec = el('section', 'jl-kekurangan');
    sec.setAttribute('aria-label', 'Kekurangan hasil permainan');

    var kepala = el('div', 'jl-kekurangan-kepala');
    kepala.appendChild(el('span', 'jl-kekurangan-lencana', 'YANG MASIH KURANG'));
    kepala.appendChild(el('h2', 'jl-kekurangan-judul', 'Kenapa Ending-nya Buruk?'));
    if (k.ringkasan) kepala.appendChild(el('p', 'jl-kekurangan-ringkas', k.ringkasan));
    sec.appendChild(kepala);

    var komponen = Array.isArray(k.komponen) ? k.komponen : [];
    if (komponen.length) {
      var daftar = el('div', 'jl-kekurangan-daftar');
      for (var i = 0; i < komponen.length; i++) {
        var item = komponen[i] || {};
        var kartu = el('article', 'jl-kurang jl-kurang-' + (item.kode || 'umum'));
        var atas = el('div', 'jl-kurang-atas');
        var kiri = el('div', 'jl-kurang-kiri');
        var label = item.kode === 'papan' ? 'NILAI PAPAN' : item.kode === 'debat' ? 'NILAI DEBAT' : 'KOMPONEN';
        kiri.appendChild(el('div', 'jl-kurang-label', label));
        kiri.appendChild(el('h3', 'jl-kurang-judul', item.judul || ''));
        if (item.ringkas) kiri.appendChild(el('p', 'jl-kurang-ringkas', item.ringkas));
        atas.appendChild(kiri);
        var skor = el('div', 'jl-kurang-skor');
        skor.appendChild(el('span', 'jl-kurang-angka', String(Math.round(angka(item.nilai)))));
        skor.appendChild(el('span', 'jl-kurang-dari', '/100'));
        atas.appendChild(skor);
        kartu.appendChild(atas);
        if (Array.isArray(item.rincian) && item.rincian.length) {
          var ul = el('ul', 'jl-kurang-rincian');
          for (var j = 0; j < item.rincian.length; j++) {
            ul.appendChild(el('li', '', item.rincian[j]));
          }
          kartu.appendChild(ul);
        }
        if (item.saran) kartu.appendChild(el('p', 'jl-kurang-saran', item.saran));
        daftar.appendChild(kartu);
      }
      sec.appendChild(daftar);
    }

    if (Array.isArray(k.catatanTambahan) && k.catatanTambahan.length) {
      var catatan = el('div', 'jl-kekurangan-catatan');
      catatan.appendChild(el('div', 'jl-kekurangan-catatan-judul', 'Catatan lain dari data permainanmu'));
      var ul2 = el('ul', 'jl-kurang-rincian');
      for (var m = 0; m < k.catatanTambahan.length; m++) {
        ul2.appendChild(el('li', '', k.catatanTambahan[m]));
      }
      catatan.appendChild(ul2);
      sec.appendChild(catatan);
    }

    isiEl.appendChild(sec);
  }

  function tampilLaporan(data) {
    isiEl.textContent = '';
    var ending = data.ending || {};
    var journey = data.journey || {};
    var args = data.arguments || { total: 0, counts: {}, percentages: {} };
    var decisions = Array.isArray(data.decisions) ? data.decisions : [];
    var evaluation = data.evaluation || {};

    /* 1. Ringkasan ending */
    var secEnding = el('section', 'jl-ending ' + (ending.code === 'buruk' ? 'jl-buruk' : 'jl-baik'));
    var lencana = el('div', 'jl-ending-lencana',
      ending.code === 'buruk' ? 'ENDING BURUK' : 'ENDING BAIK');
    secEnding.appendChild(lencana);
    secEnding.appendChild(el('h2', 'jl-ending-judul', ending.name || 'Ending'));
    if (ending.description) secEnding.appendChild(el('p', 'jl-ending-desc', ending.description));
    if (ending.finalScore !== null && ending.finalScore !== undefined) {
      secEnding.appendChild(el('div', 'jl-ending-skor',
        'Nilai akhir ' + Math.round(angka(ending.finalScore)) + '/100'));
    }
    isiEl.appendChild(secEnding);

    // 1b. Kekurangan pemain (khusus ending buruk), dari data database.
    if (ending.code === 'buruk' && data.shortcomings) {
      tampilKekurangan(data.shortcomings);
    }

    /* 2. Statistik perjalanan */
    var secJourney = bagian('Statistik Perjalanan', '01');
    secJourney.appendChild(el('p', 'jl-bagian-sub',
      'Rekap jejak yang tercatat selama cerita tiga hari di Siteba dan Bazar.'));
    var grid = el('div', 'jl-grid-stat');
    grid.appendChild(kartuTanda('WARGA DIYAKINKAN', String(angka(journey.persuadedNpcs)), '/ 6 warga', 'merah'));
    grid.appendChild(kartuTanda('TOTAL DEBAT', String(angka(journey.totalDebates)), 'debat warga', 'biru'));
    grid.appendChild(kartuTanda('FASILITAS DIBANGUN', String(angka(journey.totalFacilitiesBuilt)), '/ 3 fasilitas', 'kuning'));
    grid.appendChild(kartuTanda('HARI SELESAI', String(angka(journey.completedDays)), '/ 3 hari', 'tinta'));
    secJourney.appendChild(grid);
    isiEl.appendChild(secJourney);

    /* 3. Statistik argumen */
    var secArgs = bagian('Statistik Argumen', '02');
    secArgs.appendChild(el('p', 'jl-bagian-sub',
      'Gaya argumen yang kamu pilih di debat warga. Total ' + angka(args.total) + ' argumen tercatat.'));
    var daftarArgs = el('div', 'jl-daftar-args');
    var jenisUrut = ['evidence', 'consequence', 'empathy', 'listen'];
    for (var i = 0; i < jenisUrut.length; i++) {
      var jenis = jenisUrut[i];
      var jumlah = args.counts && args.counts[jenis] !== undefined ? angka(args.counts[jenis]) : 0;
      var pct = args.percentages && args.percentages[jenis] !== undefined ? angka(args.percentages[jenis]) : 0;
      var baris = el('div', 'jl-arg jl-arg-' + jenis);
      var kiri = el('div', 'jl-arg-kiri');
      kiri.appendChild(el('div', 'jl-arg-nama', LABEL_JENIS[jenis]));
      kiri.appendChild(el('div', 'jl-arg-en', LABEL_ARAH[jenis] + ' \u00b7 ' + jumlah + ' argumen'));
      baris.appendChild(kiri);
      var rel = el('div', 'jl-arg-rel');
      rel.appendChild(el('div', 'jl-arg-persen', persenTeks(pct)));
      baris.appendChild(rel);
      var trek = el('div', 'jl-arg-trek');
      var isiBar = el('div', 'jl-arg-isi');
      isiBar.style.width = Math.max(0, Math.min(100, pct)) + '%';
      trek.appendChild(isiBar);
      baris.appendChild(trek);
      daftarArgs.appendChild(baris);
    }
    secArgs.appendChild(daftarArgs);
    isiEl.appendChild(secArgs);

    /* 4. Riwayat keputusan */
    var secKeputusan = bagian('Riwayat Keputusan', '03');
    secKeputusan.appendChild(el('p', 'jl-bagian-sub',
      'Argumen yang kamu pilih untuk setiap warga, lengkap dengan hasil debatnya.'));
    if (!decisions.length) {
      secKeputusan.appendChild(el('p', 'jl-kosong', 'Belum ada argumen yang tercatat.'));
    } else {
      var bungkus = el('div', 'jl-tabel-bungkus');
      var tabel = el('table', 'jl-tabel');
      var thead = el('thead');
      var trHead = el('tr');
      trHead.appendChild(el('th', 'jl-kol-hari', 'Hari'));
      trHead.appendChild(el('th', 'jl-kol-warga', 'Warga'));
      trHead.appendChild(el('th', 'jl-kol-argumen', 'Argumen terpilih'));
      trHead.appendChild(el('th', 'jl-kol-hasil', 'Hasil'));
      thead.appendChild(trHead);
      tabel.appendChild(thead);
      var tbody = el('tbody');
      for (var j = 0; j < decisions.length; j++) {
        var d = decisions[j] || {};
        var tr = el('tr');
        var tdHari = el('td', 'jl-kol-hari', 'Hari ' + angka(d.gameDay));
        tr.appendChild(tdHari);
        var tdWarga = el('td', 'jl-kol-warga');
        tdWarga.appendChild(el('span', 'jl-warga-nama', d.npcName || '-'));
        tdWarga.appendChild(el('span', 'jl-ronde', 'Ronde ' + angka(d.round)));
        tr.appendChild(tdWarga);
        var tdArg = el('td', 'jl-kol-argumen');
        var teksArg = el('p', 'jl-arg-teks', d.selectedArgument || '');
        tdArg.appendChild(teksArg);
        var meta = el('div', 'jl-arg-meta');
        var jenisLabel = LABEL_JENIS[d.argumentType] || LABEL_ARAH[d.argumentType] || d.argumentType || '-';
        meta.appendChild(el('span', 'jl-lencana-jenis jl-lencana-' + (d.argumentType || 'consequence'), jenisLabel));
        if (d.quality) {
          var qLabel = d.quality === 'strong' ? 'Tepat' : d.quality === 'okay' ? 'Cukup' : 'Ditolak';
          meta.appendChild(el('span', 'jl-lencana-kualitas jl-q-' + d.quality, qLabel));
        }
        tdArg.appendChild(meta);
        tr.appendChild(tdArg);
        var tdHasil = el('td', 'jl-kol-hasil');
        var hasil = d.debateResult;
        var labelHasil = hasil === 'win' ? 'Sepakat' : hasil === 'fail' ? 'Belum Sepakat' : 'Belum Selesai';
        tdHasil.appendChild(el('span', 'jl-lencana-hasil jl-h-' + (hasil || 'pending'), labelHasil));
        tr.appendChild(tdHasil);
        tbody.appendChild(tr);
      }
      tabel.appendChild(tbody);
      bungkus.appendChild(tabel);
      secKeputusan.appendChild(bungkus);
    }
    isiEl.appendChild(secKeputusan);

    /* 5. Evaluasi lingkungan */
    var secEval = bagian('Evaluasi Lingkungan', '04');
    secEval.appendChild(el('p', 'jl-bagian-sub',
      'Tiga penilaian yang dihitung dari data permainanmu (bukan pengukuran fisik di luar game).'));
    var gridEval = el('div', 'jl-grid-eval');
    var daftarEval = [
      { kunci: 'socialAwareness', judul: 'Kesadaran Sosial', en: 'Social Awareness' },
      { kunci: 'realActions', judul: 'Aksi Nyata', en: 'Real Actions' },
      { kunci: 'environmentalResponsibility', judul: 'Tanggung Jawab Lingkungan', en: 'Environmental Responsibility' }
    ];
    for (var m = 0; m < daftarEval.length; m++) {
      var def = daftarEval[m];
      var ev = evaluation[def.kunci] || { score: 0, label: '-', description: '', basis: '' };
      var skor = Math.max(0, Math.min(100, angka(ev.score)));
      var kartu = el('div', 'jl-eval jl-eval-' + def.kunci);
      kartu.appendChild(el('div', 'jl-eval-en', def.en));
      kartu.appendChild(el('div', 'jl-eval-judul', def.judul));
      var skorBaris = el('div', 'jl-eval-skor');
      skorBaris.appendChild(el('span', 'jl-eval-angka', String(Math.round(skor))));
      skorBaris.appendChild(el('span', 'jl-eval-dari', '/100'));
      kartu.appendChild(skorBaris);
      kartu.appendChild(el('div', 'jl-eval-label', ev.label || '-'));
      var trek2 = el('div', 'jl-eval-trek');
      var isi2 = el('div', 'jl-eval-isi');
      isi2.style.width = skor + '%';
      trek2.appendChild(isi2);
      kartu.appendChild(trek2);
      if (ev.description) kartu.appendChild(el('p', 'jl-eval-desc', ev.description));
      if (ev.basis) kartu.appendChild(el('p', 'jl-eval-basis', ev.basis));
      gridEval.appendChild(kartu);
    }
    secEval.appendChild(gridEval);
    isiEl.appendChild(secEval);

    /* 6. Closing statement */
    var penutup = el('section', 'jl-penutup');
    penutup.appendChild(el('p', 'jl-penutup-teks', data.closingStatement ||
      'Your journey may have ended, but the traces you leave behind will continue.'));
    isiEl.appendChild(penutup);
  }

  function muat() {
    if (!root) return;
    var token = ++tokenMuat;
    sedangMuat = true;
    galatTerakhir = null;
    tampilMemuat();

    var api = window.__jejakApi;
    if (!api || !api.ambilLaporan) {
      sedangMuat = false;
      galatTerakhir = 'Modul API tidak ditemukan.';
      tampilGalat(galatTerakhir);
      return;
    }

    var siap = api.pastikanSelesai ? api.pastikanSelesai() : Promise.resolve();
    siap.then(function () {
      if (token !== tokenMuat) return null;
      return api.ambilLaporan(api.pemainId());
    }).then(function (data) {
      if (token !== tokenMuat || !data) return;
      if (data.finished !== true) {
        sedangMuat = false;
        galatTerakhir = 'Hasil akhir belum tersimpan di server.';
        tampilGalat(galatTerakhir + ' Coba lagi beberapa saat.');
        return;
      }
      sedangMuat = false;
      dataLaporan = data;
      tampilLaporan(data);
      isiEl.scrollTop = 0;
    }).catch(function (err) {
      if (token !== tokenMuat) return;
      sedangMuat = false;
      galatTerakhir = err && err.message ? err.message : 'Laporan tidak dapat dimuat.';
      console.warn('[JEJAK Laporan] Gagal memuat laporan:', galatTerakhir);
      tampilGalat(galatTerakhir + ' Periksa koneksi ke server lalu coba lagi.');
    });
  }

  function buka(opsi) {
    buat();
    cbKembali = opsi && typeof opsi.onKembali === 'function' ? opsi.onKembali : null;
    sedangKembali = false;
    terbuka = true;
    dataLaporan = null;
    root.classList.add('jl-tampil');
    root.setAttribute('aria-hidden', 'false');
    try { root.scrollTop = 0; } catch (e) { /* noop */ }
    muat();
    window.setTimeout(function () {
      try { tombolKembali.focus({ preventScroll: true }); } catch (e) { /* noop */ }
    }, 80);
    return true;
  }

  function tutup() {
    if (!root) return false;
    tokenMuat++;
    terbuka = false;
    sedangMuat = false;
    root.classList.remove('jl-tampil');
    root.setAttribute('aria-hidden', 'true');
    return true;
  }

  function kembali() {
    if (sedangKembali) return;
    sedangKembali = true;
    var cb = cbKembali;
    cbKembali = null;
    tutup();
    if (typeof cb === 'function') {
      try { cb(); } catch (e) { console.warn('[JEJAK Laporan] Callback kembali gagal:', e); }
    }
  }

  window.__jejakLaporan = {
    buka: buka,
    tutup: tutup,
    terbuka: function () { return terbuka; },
    muatUlang: muat,
    kembali: kembali,
    data: function () { return dataLaporan; },
    status: function () {
      return { terbuka: terbuka, memuat: sedangMuat, galat: galatTerakhir, adaData: !!dataLaporan };
    }
  };
})();
