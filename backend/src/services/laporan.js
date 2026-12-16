'use strict';

const { pool } = require('../db');
const { HttpError } = require('../utils/http');
const { cariSesi } = require('./sesi');

// Konstanta mekanika game JEJAK (tidak berubah oleh backend):
// - 6 warga quest yang diajak debat (3 di hari 1, 3 di hari 2)
// - 3 fasilitas di Papan Kota
// - 3 hari cerita
const TOTAL_WARGA = 6;
const TOTAL_FASILITAS = 3;
const TOTAL_HARI = 3;
const JENIS_ARGUMEN = ['evidence', 'consequence', 'empathy', 'listen'];
const CLOSING_STATEMENT = 'Your journey may have ended, but the traces you leave behind will continue.';

// Penilaian ending di menu/ending.js: 60% debat + 40% papan, lulus bila >= 60.
const AMBANG_BAIK = 60;
const BOBOT_DEBAT = 0.6;
const BOBOT_PAPAN = 0.4;

// Daftar tetap mekanika game (sama dengan menu/kota-papan.js dan
// menu/npc-quest.js) supaya kekurangan bisa menyebut nama yang konkret.
const DAFTAR_FASILITAS = [
  { key: 'larangan', nama: 'Papan Larangan' },
  { key: 'daurUlang', nama: 'Pembersihan Daur Ulang' },
  { key: 'tps', nama: 'Tempat Pembuangan Baru' }
];
const DAFTAR_WARGA = [
  { id: 'agus', nama: 'Pak Agus' },
  { id: 'remi', nama: 'Bang Remi' },
  { id: 'rian', nama: 'Rian' },
  { id: 'tatang', nama: 'Tatang' },
  { id: 'mamak', nama: 'Mamak Mamak' },
  { id: 'ilham', nama: 'Ilham' }
];

function bulat(n) {
  const v = Math.round(Number(n) || 0);
  return Math.max(0, Math.min(100, v));
}

function labelNilai(nilai) {
  if (nilai >= 85) return 'Sangat Baik';
  if (nilai >= 70) return 'Baik';
  if (nilai >= 55) return 'Cukup';
  return 'Perlu Ditingkatkan';
}

function persen(bagian, total) {
  if (!total) return 0;
  return Math.round((bagian / total) * 1000) / 10;
}

function kategori(nilai, deskripsi, basis) {
  return {
    score: nilai,
    label: labelNilai(nilai),
    description: deskripsi,
    basis: basis
  };
}

function angkaDesimal(n) {
  const v = Math.round((Number(n) || 0) * 10) / 10;
  return String(v).replace('.', ',');
}

function persenTeks(n) {
  return angkaDesimal(n) + '%';
}

function sebutWargaBelum(w) {
  if (w.alasan === 'belum diajak debat') return w.nama + ' (belum diajak debat)';
  return w.nama + ' (debat belum sepakat; ' + w.benar + '/' + w.jawab + ' jawaban tepat)';
}

// Kekurangan pemain saat mendapat ending buruk, disusun dari baris database
// sesi ini (debat, keputusan, fasilitas) dan angka game_results. Mengembalikan
// null kalau ending bukan 'buruk' atau permainan belum selesai.
function susunKekurangan(data) {
  const { hasil, debat, keputusan, fasilitas, counts, totalArgumen, journey } = data;
  if (!hasil || hasil.ending_code !== 'buruk') return null;

  const jawabanTepat = journey.correctAnswers;
  const totalJawaban = journey.totalAnswers;
  const jawabanMeleset = Math.max(0, totalJawaban - jawabanTepat);
  const nilaiDebat = totalJawaban > 0 ? bulat(100 * jawabanTepat / totalJawaban) : 0;

  const dibangunSet = new Set(fasilitas.map(function (f) { return f.facility_key; }));
  const fasilitasDibangun = DAFTAR_FASILITAS.filter(function (f) { return dibangunSet.has(f.key); });
  const fasilitasBelum = DAFTAR_FASILITAS.filter(function (f) { return !dibangunSet.has(f.key); });
  const nilaiPapan = bulat(100 * fasilitasDibangun.length / TOTAL_FASILITAS);

  // Rekap debat per warga: siapa yang sudah sepakat, siapa yang belum, dan
  // siapa yang sama sekali belum diajak debat.
  const menang = new Set();
  const perWarga = new Map();
  for (const d of debat) {
    if (d.result === 'win') menang.add(d.npc_id);
    const isi = perWarga.get(d.npc_id) || { nama: d.npc_name, benar: 0, jawab: 0 };
    if (d.npc_name) isi.nama = d.npc_name;
    isi.benar += Number(d.correct_answers) || 0;
    isi.jawab += Number(d.total_answers) || 0;
    perWarga.set(d.npc_id, isi);
  }
  const wargaDikenal = new Set(DAFTAR_WARGA.map(function (w) { return w.id; }));
  const wargaBelumDiyakinkan = [];
  for (const w of DAFTAR_WARGA) {
    if (menang.has(w.id)) continue;
    const isi = perWarga.get(w.id);
    if (!isi) {
      wargaBelumDiyakinkan.push({ id: w.id, nama: w.nama, alasan: 'belum diajak debat', benar: 0, jawab: 0 });
    } else {
      wargaBelumDiyakinkan.push({
        id: w.id,
        nama: isi.nama || w.nama,
        alasan: 'debat belum sepakat',
        benar: isi.benar,
        jawab: isi.jawab
      });
    }
  }
  for (const [id, isi] of perWarga) {
    if (menang.has(id) || wargaDikenal.has(id)) continue;
    wargaBelumDiyakinkan.push({
      id,
      nama: isi.nama || id,
      alasan: 'debat belum sepakat',
      benar: isi.benar,
      jawab: isi.jawab
    });
  }

  const komponen = [];

  if (nilaiDebat < AMBANG_BAIK) {
    const rincian = [];
    if (totalJawaban === 0) {
      rincian.push('Belum ada debat warga yang tercatat di permainanmu.');
    } else {
      rincian.push(jawabanTepat + ' dari ' + totalJawaban + ' jawaban debat tepat; ' +
        jawabanMeleset + ' jawaban masih meleset.');
    }
    const belumCount = Math.max(0, TOTAL_WARGA - menang.size);
    if (wargaBelumDiyakinkan.length) {
      rincian.push(belumCount + ' dari ' + TOTAL_WARGA + ' warga belum diyakinkan: ' +
        wargaBelumDiyakinkan.map(sebutWargaBelum).join(', ') + '.');
    } else if (belumCount > 0) {
      rincian.push(belumCount + ' dari ' + TOTAL_WARGA + ' warga belum diyakinkan.');
    }
    komponen.push({
      kode: 'debat',
      judul: 'Jawaban debat belum tepat',
      nilai: nilaiDebat,
      ringkas: 'Nilai debat ' + nilaiDebat + '/100, di bawah ambang ' + AMBANG_BAIK + '.',
      rincian: rincian,
      saran: 'Dengarkan keberatan warga lebih dulu, lalu pilih argumen yang paling kuat. ' +
        'Debat warga dinyatakan sepakat bila meter Kepercayaan dan Kepedulian mencapai target ' +
        'dan minimal 3 dari 5 jawaban tepat.',
      jawabanTepat: jawabanTepat,
      totalJawaban: totalJawaban,
      jawabanMeleset: jawabanMeleset,
      wargaDiyakinkan: menang.size,
      totalWarga: TOTAL_WARGA,
      wargaBelumDiyakinkan: wargaBelumDiyakinkan
    });
  }

  if (nilaiPapan < AMBANG_BAIK) {
    const rincian = [];
    if (!fasilitasDibangun.length) rincian.push('Belum ada fasilitas yang dibangun di Papan Kota.');
    if (fasilitasBelum.length) {
      rincian.push('Fasilitas yang belum dibangun (' + fasilitasBelum.length + '): ' +
        fasilitasBelum.map(function (f) { return f.nama; }).join(', ') + '.');
    }
    if (fasilitasDibangun.length) {
      rincian.push('Fasilitas yang sudah dibangun: ' +
        fasilitasDibangun.map(function (f) { return f.nama; }).join(', ') + '.');
    }
    komponen.push({
      kode: 'papan',
      judul: 'Fasilitas kota belum lengkap',
      nilai: nilaiPapan,
      ringkas: 'Nilai papan ' + nilaiPapan + '/100, di bawah ambang ' + AMBANG_BAIK + '.',
      rincian: rincian,
      saran: 'Buka Papan Kota dan bangun fasilitas yang belum ada memakai koin dari debat warga. ' +
        'Ketiga fasilitas (' + DAFTAR_FASILITAS.map(function (f) { return f.nama; }).join(', ') + ') ' +
        'dibutuhkan agar kebiasaan baru warga punya tempat berlabuh.',
      jumlahDibangun: fasilitasDibangun.length,
      totalFasilitas: TOTAL_FASILITAS,
      fasilitasDibangun: fasilitasDibangun.map(function (f) { return f.nama; }),
      fasilitasBelum: fasilitasBelum.map(function (f) { return f.nama; })
    });
  }

  // Catatan kualitatif dari tabel keputusan (player_decisions).
  const catatanTambahan = [];
  const lemah = keputusan.filter(function (d) { return d.quality === 'weak'; }).length;
  const cukup = keputusan.filter(function (d) { return d.quality === 'okay'; }).length;
  if (totalArgumen === 0) {
    catatanTambahan.push('Belum ada argumen debat yang tercatat di database permainanmu.');
  } else if (lemah > 0) {
    catatanTambahan.push(lemah + ' dari ' + totalArgumen + ' argumen yang kamu pilih masih lemah (Ditolak)' +
      (cukup > 0 ? ' dan ' + cukup + ' argumen baru cukup (Cukup)' : '') +
      '. Argumen lemah menurunkan kepercayaan dan kepedulian warga.');
  }
  const porsiEmpatiDengar = totalArgumen > 0 ? (counts.empathy + counts.listen) / totalArgumen : 0;
  if (totalArgumen > 0 && porsiEmpatiDengar < 0.4) {
    catatanTambahan.push('Argumen Empati dan Mendengar baru ' + persenTeks(porsiEmpatiDengar * 100) +
      ' dari seluruh argumen. Warga lebih sulit diyakinkan bila keberatan mereka belum didengar.');
  }

  const finalTerhitung = bulat(BOBOT_DEBAT * nilaiDebat + BOBOT_PAPAN * nilaiPapan);
  let nilaiAkhir = finalTerhitung;
  if (hasil.final_score !== null && hasil.final_score !== undefined) {
    const dariKlien = Math.round(Number(hasil.final_score) * 10) / 10;
    if (Number.isFinite(dariKlien)) nilaiAkhir = dariKlien;
  }
  const selisih = Math.max(0, Math.round((AMBANG_BAIK - nilaiAkhir) * 10) / 10);
  const ringkasan = 'Nilai akhirmu ' + angkaDesimal(nilaiAkhir) + '/100' +
    (selisih > 0
      ? ', masih kurang ' + angkaDesimal(selisih) + ' poin dari ambang ending baik (' + AMBANG_BAIK + ').'
      : '. Ambang ending baik adalah ' + AMBANG_BAIK + '.');

  return {
    ambang: AMBANG_BAIK,
    nilaiAkhir: nilaiAkhir,
    selisih: selisih,
    ringkasan: ringkasan,
    komponen: komponen,
    catatanTambahan: catatanTambahan
  };
}

function hitungEvaluasi(data) {
  const { counts, totalArgumen, persuadedNpcs, totalFasilitas, completedDays, correctAnswers, totalAnswers } = data;

  const rasioDiyakinkan = Math.min(1, Math.max(0, persuadedNpcs / TOTAL_WARGA));
  const porsiEmpatiDengar = totalArgumen > 0 ? (counts.empathy + counts.listen) / totalArgumen : 0;
  const sosial = bulat(100 * (0.55 * rasioDiyakinkan + 0.45 * porsiEmpatiDengar));

  const rasioFasilitas = Math.min(1, Math.max(0, totalFasilitas / TOTAL_FASILITAS));
  const rasioHari = Math.min(1, Math.max(0, completedDays / TOTAL_HARI));
  const aksiNyata = bulat(100 * (0.75 * rasioFasilitas + 0.25 * rasioHari));

  // Rumus yang sama dengan ending.js: 60% debat (jawaban tepat) + 40% papan.
  const rasioJawaban = totalAnswers > 0 ? Math.min(1, Math.max(0, correctAnswers / totalAnswers)) : 0;
  const tanggungJawab = bulat(100 * (0.6 * rasioJawaban + 0.4 * rasioFasilitas));

  return {
    socialAwareness: kategori(
      sosial,
      'Kemampuan memahami warga dan meyakinkan mereka untuk ikut menjaga lingkungan.',
      ''
    ),
    realActions: kategori(
      aksiNyata,
      'Tindakan nyata yang benar-benar dibangun lewat Papan Kota dan hari cerita yang diselesaikan.',
      totalFasilitas + ' dari ' + TOTAL_FASILITAS + ' fasilitas dibangun; ' +
        completedDays + ' dari ' + TOTAL_HARI + ' hari cerita diselesaikan.'
    ),
    environmentalResponsibility: kategori(
      tanggungJawab,
      'Pemahaman argumen lingkungan dalam debat dan dampaknya pada ending cerita.',
      correctAnswers + ' dari ' + Math.max(0, totalAnswers) + ' jawaban debat tepat; ' +
        totalFasilitas + ' dari ' + TOTAL_FASILITAS + ' fasilitas dibangun.'
    )
  };
}

async function susunLaporan(playerId) {
  const sesi = await cariSesi(pool, playerId);
  if (!sesi) {
    throw new HttpError(404, 'SESSION_NOT_FOUND', 'Sesi pemain tidak ditemukan.');
  }

  const sessionId = sesi.id;

  const [hasilRows, keputusanRows, debatRows, fasilitasRows] = await Promise.all([
    pool.query(
      'SELECT ending_code, ending_name, ending_description, final_score, total_debates, ' +
      'persuaded_npcs, total_facilities, completed_days, finished_at ' +
      'FROM game_results WHERE session_id = ? LIMIT 1',
      [sessionId]
    ),
    pool.query(
      'SELECT d.id, d.npc_id, d.npc_name, d.game_day, d.round_number, d.argument_type, ' +
      'd.argument_text, d.quality, d.trust_delta, d.care_delta, d.created_at ' +
      "FROM player_decisions d WHERE d.session_id = ? AND d.kind = 'warga' " +
      'ORDER BY d.game_day ASC, d.id ASC',
      [sessionId]
    ),
    pool.query(
      'SELECT id, npc_id, npc_name, game_day, result, correct_answers, total_answers, rounds, created_at ' +
      "FROM debate_history WHERE session_id = ? AND kind = 'warga' ORDER BY game_day ASC, id ASC",
      [sessionId]
    ),
    pool.query(
      'SELECT facility_key, facility_name, facility_location, construction_day, created_at ' +
      'FROM facility_history WHERE session_id = ? ORDER BY construction_day ASC, id ASC',
      [sessionId]
    )
  ]);

  const hasil = hasilRows[0].length ? hasilRows[0][0] : null;
  const keputusan = keputusanRows[0];
  const debat = debatRows[0];
  const fasilitas = fasilitasRows[0];

  // Hasil debat terakhir per (npc_id, game_day) untuk ditampilkan di tiap
  // keputusan; dihitung di sini supaya query tidak memakai subquery korelasi.
  const debatTerakhir = new Map();
  for (const d of debat) {
    const kunci = d.npc_id + '|' + d.game_day;
    const ada = debatTerakhir.get(kunci);
    if (!ada || Number(d.id) > Number(ada.id)) debatTerakhir.set(kunci, d);
  }

  const counts = { evidence: 0, consequence: 0, empathy: 0, listen: 0 };
  let correctAnswers = 0;
  let totalAnswers = 0;
  let totalRonde = 0;

  for (const d of keputusan) {
    if (counts[d.argument_type] !== undefined) counts[d.argument_type] += 1;
  }

  const npcMenang = new Set();
  for (const d of debat) {
    correctAnswers += Number(d.correct_answers) || 0;
    totalAnswers += Number(d.total_answers) || 0;
    totalRonde += Number(d.rounds) || 0;
    if (d.result === 'win') npcMenang.add(d.npc_id);
  }

  const totalArgumen = keputusan.length;
  const percentages = {};
  for (const jenis of JENIS_ARGUMEN) percentages[jenis] = persen(counts[jenis], totalArgumen);

  const totalFasilitas = fasilitas.length;
  const completedDays = hasil ? Number(hasil.completed_days) || 0 : 0;
  const persuadedNpcs = npcMenang.size;

  const journey = {
    totalDebates: debat.length,
    persuadedNpcs: persuadedNpcs,
    totalFacilitiesBuilt: totalFasilitas,
    completedDays: completedDays,
    correctAnswers: correctAnswers,
    totalAnswers: totalAnswers,
    roundsPlayed: totalRonde
  };

  const argumentsStat = {
    total: totalArgumen,
    counts: counts,
    percentages: percentages
  };

  const evaluation = hitungEvaluasi({
    counts,
    totalArgumen,
    persuadedNpcs,
    totalFasilitas,
    completedDays,
    correctAnswers,
    totalAnswers
  });

  // Basis socialAwareness butuh angka porsi empati+mendengar; susun di sini
  // supaya teksnya memakai data nyata, bukan kalimat umum.
  const porsiEmpatiDengar = totalArgumen > 0 ? (counts.empathy + counts.listen) / totalArgumen : 0;
  evaluation.socialAwareness.basis =
    persuadedNpcs + ' dari ' + TOTAL_WARGA + ' warga berhasil diyakinkan; ' +
    Math.round(porsiEmpatiDengar * 1000) / 10 + '% argumen berupa empati atau mendengar.';

  const shortcomings = susunKekurangan({
    hasil,
    debat,
    keputusan,
    fasilitas,
    counts,
    totalArgumen,
    journey
  });

  return {
    ok: true,
    playerId: playerId,
    finished: Boolean(hasil),
    generatedAt: new Date().toISOString(),
    startedAt: sesi.created_at,
    endedAt: hasil ? hasil.finished_at : null,
    ending: hasil ? {
      code: hasil.ending_code,
      name: hasil.ending_name,
      description: hasil.ending_description || '',
      finalScore: hasil.final_score === null ? null : Number(hasil.final_score),
      completedDays: Number(hasil.completed_days) || 0,
      finishedAt: hasil.finished_at
    } : null,
    journey: journey,
    arguments: argumentsStat,
    decisions: keputusan.map(function (d) {
      return {
        id: Number(d.id),
        npcId: d.npc_id,
        npcName: d.npc_name,
        gameDay: Number(d.game_day),
        round: Number(d.round_number),
        selectedArgument: d.argument_text,
        argumentType: d.argument_type,
        quality: d.quality,
        trustDelta: Number(d.trust_delta),
        careDelta: Number(d.care_delta),
        debateResult: (function () {
          const x = debatTerakhir.get(d.npc_id + '|' + d.game_day);
          return x ? x.result : null;
        })()
      };
    }),
    debates: debat.map(function (d) {
      return {
        npcId: d.npc_id,
        npcName: d.npc_name,
        gameDay: Number(d.game_day),
        result: d.result,
        correctAnswers: Number(d.correct_answers) || 0,
        totalAnswers: Number(d.total_answers) || 0,
        rounds: Number(d.rounds) || 0
      };
    }),
    facilities: fasilitas.map(function (f) {
      return {
        key: f.facility_key,
        name: f.facility_name,
        location: f.facility_location,
        constructionDay: Number(f.construction_day)
      };
    }),
    evaluation: evaluation,
    shortcomings: shortcomings,
    closingStatement: CLOSING_STATEMENT
  };
}

module.exports = { susunLaporan, CLOSING_STATEMENT, TOTAL_WARGA, TOTAL_FASILITAS, TOTAL_HARI };
