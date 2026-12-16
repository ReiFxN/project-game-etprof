'use strict';

// Uji integrasi backend JEJAK terhadap database yang sedang berjalan
// (MySQL/MariaDB lokal, atau PostgreSQL/Supabase bila DATABASE_URL diisi).
// Server dijalankan di port acak dalam proses ini.
//
// Pemakaian (dari folder backend):
//   npm test
// Pastikan MySQL/MariaDB sudah aktif dan .env sudah benar.

const assert = require('assert');
const crypto = require('crypto');
const { buatApp } = require('../src/app');
const { pool } = require('../src/db');
const klasifikasiArgumen = require('../../fitur/gameplay-debat/argumen');

const CLOSING = 'Your journey may have ended, but the traces you leave behind will continue.';

function idPemain(tag) {
  return ('uji-' + tag + '-' + crypto.randomUUID()).slice(0, 64);
}

async function main() {
  const app = buatApp();
  const server = await new Promise(function (resolve) {
    const s = app.listen(0, '127.0.0.1', function () { resolve(s); });
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const daftarPemain = [];
  let lulus = 0;

  function cek(nama, kondisi, info) {
    if (!kondisi) {
      throw new Error('GAGAL: ' + nama + (info !== undefined ? ' -> ' + JSON.stringify(info) : ''));
    }
    lulus++;
    console.log('  ok  ' + nama);
  }

  async function minta(method, path, body, opsi) {
    const o = opsi || {};
    const init = { method: method, headers: {} };
    if (body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    if (o.headers) Object.assign(init.headers, o.headers);
    const res = await fetch(base + path, init);
    let json = null;
    try { json = await res.json(); } catch (e) { json = null; }
    return { status: res.status, json: json };
  }

  function pemainBaru(tag) {
    const id = idPemain(tag);
    daftarPemain.push(id);
    return id;
  }

  try {
    console.log('\n== health & validasi dasar ==');
    let r = await minta('GET', '/api/health');
    cek('GET /api/health 200', r.status === 200 && r.json && r.json.ok === true, r);

    r = await minta('GET', '/api/tidak-ada');
    cek('endpoint tak dikenal 404', r.status === 404 && r.json.error.code === 'NOT_FOUND', r);

    r = await minta('POST', '/api/decisions', '{rusak', { headers: { 'Content-Type': 'application/json' } });
    cek('JSON rusak 400 INVALID_JSON', r.status === 400 && r.json.error.code === 'INVALID_JSON', r);

    r = await minta('POST', '/api/decisions', {});
    cek('body kosong ditolak 400', r.status === 400 && r.json.error.code === 'VALIDATION_ERROR', r);

    console.log('\n== pemain A: alur lengkap ==');
    const A = pemainBaru('a');

    // ---- keputusan ----
    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-agus-d1-r1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', roundNumber: 1,
      argumentText: 'Data karung sampah tiap Sabtu menunjukkan puncaknya di jembatan.',
      argumentType: 'evidence', quality: 'strong', trustDelta: 22, careDelta: 24
    });
    cek('POST /api/decisions 201', r.status === 201 && r.json.ok === true && r.json.argumentType === 'evidence', r);

    const idKeputusanPertama = r.json && r.json.id;

    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-agus-d1-r1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', roundNumber: 1,
      argumentText: 'Data karung sampah tiap Sabtu menunjukkan puncaknya di jembatan.',
      argumentType: 'evidence', quality: 'strong', trustDelta: 22, careDelta: 24
    });
    cek('keputusan eventId sama idempoten (200 duplicate)', r.status === 200 && r.json.duplicate === true && r.json.id === idKeputusanPertama, r);

    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-agus-d1-r2', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', roundNumber: 2,
      argumentText: 'Kalau kebiasaan membuang tidak berubah, sungai akan terus kotor.',
      argumentType: 'consequence', quality: 'strong', trustDelta: 20, careDelta: 20
    });
    cek('keputusan consequence 201', r.status === 201, r);

    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-remi-d1-r1', npcId: 'remi', npcName: 'Bang Remi',
      gameDay: 1, kind: 'warga', roundNumber: 1,
      argumentText: 'Saya mengerti, Bang. Lelah menyapu terus-menerus itu wajar.',
      argumentType: 'empathy', quality: 'okay', trustDelta: 8, careDelta: 10
    });
    cek('keputusan empathy 201', r.status === 201, r);

    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-remi-d1-r2', npcId: 'remi', npcName: 'Bang Remi',
      gameDay: 1, kind: 'warga', roundNumber: 2,
      argumentText: 'Betul, Bang. Saya dengar apa yang Bang bilang soal sapuan pagi.',
      argumentType: 'listen', quality: 'strong', trustDelta: 18, careDelta: 16
    });
    cek('keputusan listen 201', r.status === 201, r);

    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-agus-d1-r3', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', roundNumber: 3,
      argumentText: 'Saya tidak tahu apa-apa.', argumentType: 'salah', quality: 'weak'
    });
    cek('argumentType tak valid ditolak 400', r.status === 400, r);

    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-agus-d1-r4', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga',
      argumentText: 'teks', quality: 'strong', extra: 'abaikan'
    });
    cek('roundNumber wajib ditolak 400', r.status === 400, r);

    r = await minta('POST', '/api/decisions', {
      playerId: A, eventId: 'dec-agus-d4-r1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 4, kind: 'warga', roundNumber: 1,
      argumentText: 'Hari di luar rentang.', argumentType: 'evidence', quality: 'strong'
    });
    cek('gameDay di luar 1..3 ditolak 400', r.status === 400, r);

    // ---- debat ----
    r = await minta('POST', '/api/debates', {
      playerId: A, eventId: 'deb-agus-d1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', result: 'win', correctAnswers: 5, totalAnswers: 5, rounds: 5
    });
    cek('POST /api/debates win 201', r.status === 201 && r.json.ok === true, r);

    r = await minta('POST', '/api/debates', {
      playerId: A, eventId: 'deb-agus-d1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', result: 'win', correctAnswers: 5, totalAnswers: 5, rounds: 5
    });
    cek('debat eventId sama idempoten 200', r.status === 200 && r.json.duplicate === true, r);

    r = await minta('POST', '/api/debates', {
      playerId: A, eventId: 'deb-agus-d1-ulang', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', result: 'fail', correctAnswers: 1, totalAnswers: 5, rounds: 5
    });
    cek('debat warga npc+hari sama tidak tercatat dua kali', r.status === 200 && r.json.duplicate === true, r);

    r = await minta('POST', '/api/debates', {
      playerId: A, eventId: 'deb-remi-d1', npcId: 'remi', npcName: 'Bang Remi',
      gameDay: 1, kind: 'warga', result: 'fail', correctAnswers: 2, totalAnswers: 5, rounds: 5
    });
    cek('POST /api/debates fail 201', r.status === 201, r);

    r = await minta('POST', '/api/debates', {
      playerId: A, eventId: 'deb-salah-hitung', npcId: 'rian', npcName: 'Rian',
      gameDay: 1, kind: 'warga', result: 'win', correctAnswers: 6, totalAnswers: 5, rounds: 5
    });
    cek('correctAnswers > totalAnswers ditolak 400', r.status === 400, r);

    r = await minta('POST', '/api/debates', {
      playerId: A, eventId: 'deb-simulasi-1', npcId: 'latihan-1', npcName: 'Simulasi',
      gameDay: 1, kind: 'simulasi', result: 'win', correctAnswers: 5, totalAnswers: 5, rounds: 5
    });
    cek('debat simulasi tercatat 201', r.status === 201, r);

    // ---- fasilitas ----
    r = await minta('POST', '/api/facilities', {
      playerId: A, eventId: 'fac-larangan', facilityKey: 'larangan',
      facilityName: 'Papan Larangan', facilityLocation: 'Siteba', constructionDay: 1
    });
    cek('POST /api/facilities 201', r.status === 201 && r.json.ok === true, r);

    r = await minta('POST', '/api/facilities', {
      playerId: A, eventId: 'fac-larangan', facilityKey: 'larangan',
      facilityName: 'Papan Larangan', facilityLocation: 'Siteba', constructionDay: 1
    });
    cek('fasilitas eventId sama idempoten 200', r.status === 200 && r.json.duplicate === true, r);

    r = await minta('POST', '/api/facilities', {
      playerId: A, eventId: 'fac-larangan-lagi', facilityKey: 'larangan',
      facilityName: 'Papan Larangan', facilityLocation: 'Siteba', constructionDay: 2
    });
    cek('fasilitas kunci sama tidak tercatat dua kali', r.status === 200 && r.json.duplicate === true, r);

    r = await minta('POST', '/api/facilities', {
      playerId: A, eventId: 'fac-tps-1', facilityKey: 'tps',
      facilityName: 'Tempat Pembuangan Baru', facilityLocation: 'Siteba', constructionDay: 2
    });
    cek('fasilitas kedua 201', r.status === 201, r);

    r = await minta('POST', '/api/facilities', {
      playerId: A, eventId: 'fac-bad-day', facilityKey: 'daurUlang',
      facilityName: 'Pembersihan Daur Ulang', facilityLocation: 'Siteba', constructionDay: 9
    });
    cek('constructionDay di luar rentang ditolak 400', r.status === 400, r);

    // ---- selesai ----
    r = await minta('POST', '/api/game/finish', {
      playerId: A, eventId: 'finish-a-1', endingCode: 'baik', endingName: 'Festival yang bernapas',
      endingDescription: 'Bazar Siteba menutup festivalnya tanpa bau, tanpa genangan.',
      finalScore: 75.5, completedDays: 3
    });
    cek('POST /api/game/finish 201', r.status === 201 && r.json.ok === true && r.json.duplicate === false, r);
    cek('finish menghitung statistik dari database', r.json.stats &&
      r.json.stats.totalDebates === 2 &&
      r.json.stats.persuadedNpcs === 1 &&
      r.json.stats.totalFacilitiesBuilt === 2 &&
      r.json.stats.completedDays === 3, r.json.stats);
    const idHasil = r.json.id;

    r = await minta('POST', '/api/game/finish', {
      playerId: A, eventId: 'fin-a-ulang', endingCode: 'buruk', endingName: 'Festival yang terburu-buru',
      endingDescription: 'Lain.', finalScore: 10, completedDays: 1
    });
    cek('finish ulang idempoten 200 duplicate', r.status === 200 && r.json.duplicate === true && r.json.id === idHasil, r);
    cek('finish ulang tidak menimpa ending', r.json.ending.name === 'Festival yang bernapas', r.json.ending);

    r = await minta('POST', '/api/game/finish', {
      playerId: pemainBaru('invalid'), eventId: 'fin-invalid', endingCode: 'netral', endingName: 'X'
    });
    cek('endingCode tak valid ditolak 400', r.status === 400, r);

    // ---- laporan ----
    r = await minta('GET', '/api/report/' + encodeURIComponent(A));
    cek('GET /api/report 200', r.status === 200 && r.json.ok === true && r.json.finished === true, r);
    const rep = r.json;

    cek('laporan memuat ending', rep.ending && rep.ending.code === 'baik' &&
      rep.ending.name === 'Festival yang bernapas' &&
      rep.ending.description === 'Bazar Siteba menutup festivalnya tanpa bau, tanpa genangan.' &&
      rep.ending.finalScore === 75.5 && rep.ending.completedDays === 3, rep.ending);

    cek('ringkasan perjalanan akurat', rep.journey.totalDebates === 2 &&
      rep.journey.persuadedNpcs === 1 &&
      rep.journey.totalFacilitiesBuilt === 2 &&
      rep.journey.completedDays === 3 &&
      rep.journey.correctAnswers === 7 &&
      rep.journey.totalAnswers === 10 &&
      rep.journey.roundsPlayed === 10, rep.journey);

    cek('pemakaian argumen 1 tiap jenis (25%)', rep.arguments.total === 4 &&
      rep.arguments.counts.evidence === 1 &&
      rep.arguments.counts.consequence === 1 &&
      rep.arguments.counts.empathy === 1 &&
      rep.arguments.counts.listen === 1 &&
      rep.arguments.percentages.evidence === 25 &&
      rep.arguments.percentages.consequence === 25 &&
      rep.arguments.percentages.empathy === 25 &&
      rep.arguments.percentages.listen === 25, rep.arguments);

    cek('riwayat keputusan lengkap & berurutan', Array.isArray(rep.decisions) && rep.decisions.length === 4 &&
      rep.decisions[0].npcName === 'Pak Agus' && rep.decisions[0].gameDay === 1 &&
      rep.decisions[0].argumentType === 'evidence' && rep.decisions[0].debateResult === 'win' &&
      rep.decisions[1].argumentType === 'consequence' && rep.decisions[1].debateResult === 'win' &&
      rep.decisions[2].npcName === 'Bang Remi' && rep.decisions[2].argumentType === 'empathy' &&
      rep.decisions[2].debateResult === 'fail' &&
      rep.decisions[3].argumentType === 'listen' && rep.decisions[3].debateResult === 'fail' &&
      typeof rep.decisions[0].selectedArgument === 'string' &&
      rep.decisions[0].selectedArgument.indexOf('Data karung') === 0, rep.decisions);

    cek('riwayat fasilitas akurat', Array.isArray(rep.facilities) && rep.facilities.length === 2 &&
      rep.facilities[0].key === 'larangan' && rep.facilities[0].name === 'Papan Larangan' &&
      rep.facilities[0].location === 'Siteba' && rep.facilities[0].constructionDay === 1 &&
      rep.facilities[1].key === 'tps' && rep.facilities[1].constructionDay === 2, rep.facilities);

    cek('evaluasi kesadaran sosial = 32 (1/6 warga, 50% empati+mendengar)',
      rep.evaluation.socialAwareness.score === 32 &&
      rep.evaluation.socialAwareness.basis.indexOf('1 dari 6') >= 0, rep.evaluation.socialAwareness);
    cek('evaluasi aksi nyata = 75 (2/3 fasilitas, 3/3 hari)',
      rep.evaluation.realActions.score === 75 &&
      rep.evaluation.realActions.basis.indexOf('2 dari 3') >= 0, rep.evaluation.realActions);
    cek('evaluasi tanggung jawab lingkungan = 69 (7/10 jawaban, 2/3 fasilitas)',
      rep.evaluation.environmentalResponsibility.score === 69 &&
      rep.evaluation.environmentalResponsibility.basis.indexOf('7 dari 10') >= 0,
      rep.evaluation.environmentalResponsibility);
    cek('ketiga evaluasi punya label & deskripsi',
      ['socialAwareness', 'realActions', 'environmentalResponsibility'].every(function (k) {
        const e = rep.evaluation[k];
        return e && typeof e.score === 'number' && typeof e.label === 'string' && e.label.length > 0 &&
          typeof e.description === 'string' && e.description.length > 0;
      }), rep.evaluation);

    cek('pemain baik: shortcomings null', r.json.shortcomings === null, r.json.shortcomings);

    cek('closing statement persis', rep.closingStatement === CLOSING, rep.closingStatement);

    console.log('\n== pemain D: ending buruk -> kekurangan dari database ==');
    const D = pemainBaru('d');
    // 3 debat (1 sepakat, 2 belum), 7/15 jawaban tepat, 1/3 fasilitas, 2 argumen lemah.
    await minta('POST', '/api/decisions', {
      playerId: D, eventId: 'd-dec-agus-d1-r1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', roundNumber: 1,
      argumentText: 'Data karung sampah tiap Sabtu menunjukkan puncaknya di jembatan.',
      argumentType: 'evidence', quality: 'strong', trustDelta: 22, careDelta: 24
    });
    await minta('POST', '/api/decisions', {
      playerId: D, eventId: 'd-dec-remi-d1-r1', npcId: 'remi', npcName: 'Bang Remi',
      gameDay: 1, kind: 'warga', roundNumber: 1,
      argumentText: 'Kalau dibiarkan, sampah akan menumpuk terus.',
      argumentType: 'consequence', quality: 'weak', trustDelta: -4, careDelta: -2
    });
    await minta('POST', '/api/decisions', {
      playerId: D, eventId: 'd-dec-rian-d1-r1', npcId: 'rian', npcName: 'Rian',
      gameDay: 1, kind: 'warga', roundNumber: 1,
      argumentText: 'Kalau dibiarkan, sungai akan kotor.',
      argumentType: 'consequence', quality: 'weak', trustDelta: -4, careDelta: -2
    });
    await minta('POST', '/api/debates', {
      playerId: D, eventId: 'd-deb-agus-d1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', result: 'win', correctAnswers: 5, totalAnswers: 5, rounds: 5
    });
    await minta('POST', '/api/debates', {
      playerId: D, eventId: 'd-deb-remi-d1', npcId: 'remi', npcName: 'Bang Remi',
      gameDay: 1, kind: 'warga', result: 'fail', correctAnswers: 2, totalAnswers: 5, rounds: 5
    });
    await minta('POST', '/api/debates', {
      playerId: D, eventId: 'd-deb-rian-d1', npcId: 'rian', npcName: 'Rian',
      gameDay: 1, kind: 'warga', result: 'fail', correctAnswers: 0, totalAnswers: 5, rounds: 5
    });
    await minta('POST', '/api/facilities', {
      playerId: D, eventId: 'd-fac-larangan', facilityKey: 'larangan',
      facilityName: 'Papan Larangan', facilityLocation: 'Siteba', constructionDay: 1
    });
    r = await minta('POST', '/api/game/finish', {
      playerId: D, eventId: 'd-finish', endingCode: 'buruk', endingName: 'Festival yang terburu-buru',
      endingDescription: 'Festival tetap berjalan. Sampahnya juga.', finalScore: 41.4, completedDays: 3
    });
    cek('pemain D: finish buruk 201', r.status === 201 && r.json.ending.code === 'buruk', r.status);
    r = await minta('GET', '/api/report/' + encodeURIComponent(D));
    const repD = r.json;
    cek('pemain D: laporan ending buruk 200', r.status === 200 && repD.finished === true &&
      repD.ending.code === 'buruk' && repD.ending.finalScore === 41.4, repD.ending);
    const skD = repD.shortcomings;
    cek('pemain D: shortcomings ada dengan ringkasan nilai akhir',
      skD && skD.ambang === 60 && skD.nilaiAkhir === 41.4 && skD.selisih === 18.6 &&
      skD.ringkasan.indexOf('41,4/100') >= 0 && skD.ringkasan.indexOf('kurang 18,6 poin') >= 0, skD && skD.ringkasan);
    cek('pemain D: dua komponen kurang (debat & papan)',
      skD && Array.isArray(skD.komponen) && skD.komponen.length === 2 &&
      skD.komponen[0].kode === 'debat' && skD.komponen[1].kode === 'papan',
      skD && skD.komponen.map(function (k) { return k.kode; }));
    const kdD = skD.komponen[0];
    cek('pemain D: komponen debat dari data debat (7/15 = 47)',
      kdD.nilai === 47 && kdD.jawabanTepat === 7 && kdD.totalJawaban === 15 && kdD.jawabanMeleset === 8 &&
      kdD.wargaDiyakinkan === 1 && kdD.totalWarga === 6, JSON.stringify({
        nilai: kdD.nilai, tepat: kdD.jawabanTepat, total: kdD.totalJawaban
      }));
    cek('pemain D: 5 warga belum diyakinkan disebut dengan nama & alasan',
      kdD.wargaBelumDiyakinkan.length === 5 &&
      kdD.wargaBelumDiyakinkan[0].nama === 'Bang Remi' && kdD.wargaBelumDiyakinkan[0].alasan === 'debat belum sepakat' &&
      kdD.wargaBelumDiyakinkan[0].benar === 2 && kdD.wargaBelumDiyakinkan[0].jawab === 5 &&
      kdD.wargaBelumDiyakinkan[1].nama === 'Rian' && kdD.wargaBelumDiyakinkan[1].benar === 0 &&
      kdD.wargaBelumDiyakinkan[2].nama === 'Tatang' && kdD.wargaBelumDiyakinkan[2].alasan === 'belum diajak debat' &&
      kdD.wargaBelumDiyakinkan[3].nama === 'Mamak Mamak' && kdD.wargaBelumDiyakinkan[4].nama === 'Ilham',
      kdD.wargaBelumDiyakinkan);
    cek('pemain D: rincian debat menyebut jawaban meleset & daftar warga',
      kdD.rincian[0] === '7 dari 15 jawaban debat tepat; 8 jawaban masih meleset.' &&
      kdD.rincian[1].indexOf('5 dari 6 warga belum diyakinkan: Bang Remi (debat belum sepakat; 2/5 jawaban tepat), Rian (debat belum sepakat; 0/5 jawaban tepat), Tatang (belum diajak debat), Mamak Mamak (belum diajak debat), Ilham (belum diajak debat).') === 0,
      kdD.rincian);
    const kpD = skD.komponen[1];
    cek('pemain D: komponen papan dari data fasilitas (1/3 = 33)',
      kpD.nilai === 33 && kpD.jumlahDibangun === 1 && kpD.totalFasilitas === 3 &&
      JSON.stringify(kpD.fasilitasDibangun) === JSON.stringify(['Papan Larangan']) &&
      JSON.stringify(kpD.fasilitasBelum) === JSON.stringify(['Pembersihan Daur Ulang', 'Tempat Pembuangan Baru']),
      JSON.stringify({ nilai: kpD.nilai, belum: kpD.fasilitasBelum }));
    cek('pemain D: rincian papan menyebut fasilitas yang belum dibangun',
      kpD.rincian[0] === 'Fasilitas yang belum dibangun (2): Pembersihan Daur Ulang, Tempat Pembuangan Baru.' &&
      kpD.rincian[1] === 'Fasilitas yang sudah dibangun: Papan Larangan.', kpD.rincian);
    cek('pemain D: catatan tambahan dari kualitas & gaya argumen',
      skD.catatanTambahan.length === 2 &&
      skD.catatanTambahan[0].indexOf('2 dari 3 argumen yang kamu pilih masih lemah (Ditolak)') === 0 &&
      skD.catatanTambahan[1].indexOf('Argumen Empati dan Mendengar baru 0%') === 0, skD.catatanTambahan);

    console.log('\n== pemain E: ending buruk karena debat saja (papan lengkap) ==');
    const E = pemainBaru('e');
    await minta('POST', '/api/decisions', {
      playerId: E, eventId: 'e-dec-agus-d1-r1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', roundNumber: 1, argumentType: 'evidence', quality: 'strong',
      argumentText: 'Data karung sampah tiap Sabtu menunjukkan puncaknya di jembatan.'
    });
    await minta('POST', '/api/decisions', {
      playerId: E, eventId: 'e-dec-remi-d1-r1', npcId: 'remi', npcName: 'Bang Remi',
      gameDay: 2, kind: 'warga', roundNumber: 1, argumentType: 'listen', quality: 'okay',
      argumentText: 'Betul, Bang. Saya dengar apa yang Bang bilang soal sapuan pagi.'
    });
    await minta('POST', '/api/debates', {
      playerId: E, eventId: 'e-deb-agus-d1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', result: 'fail', correctAnswers: 3, totalAnswers: 5, rounds: 5
    });
    await minta('POST', '/api/debates', {
      playerId: E, eventId: 'e-deb-remi-d2', npcId: 'remi', npcName: 'Bang Remi',
      gameDay: 2, kind: 'warga', result: 'fail', correctAnswers: 0, totalAnswers: 5, rounds: 5
    });
    for (const f of [['larangan', 'Papan Larangan', 1], ['daurUlang', 'Pembersihan Daur Ulang', 1], ['tps', 'Tempat Pembuangan Baru', 2]]) {
      await minta('POST', '/api/facilities', {
        playerId: E, eventId: 'e-fac-' + f[0], facilityKey: f[0],
        facilityName: f[1], facilityLocation: 'Siteba', constructionDay: f[2]
      });
    }
    await minta('POST', '/api/game/finish', {
      playerId: E, eventId: 'e-finish', endingCode: 'buruk', endingName: 'Festival yang terburu-buru',
      endingDescription: 'Festival tetap berjalan. Sampahnya juga.', finalScore: 58, completedDays: 3
    });
    r = await minta('GET', '/api/report/' + encodeURIComponent(E));
    const skE = r.json.shortcomings;
    cek('pemain E: hanya komponen debat yang kurang (papan 3/3 tidak disalahkan)',
      r.status === 200 && skE && skE.komponen.length === 1 && skE.komponen[0].kode === 'debat' &&
      skE.komponen[0].nilai === 30 && skE.komponen[0].jawabanTepat === 3 && skE.komponen[0].totalJawaban === 10 &&
      skE.komponen[0].wargaDiyakinkan === 0 && skE.selisih === 2 && skE.catatanTambahan.length === 0,
      JSON.stringify({ komponen: skE && skE.komponen.map(function (k) { return k.kode + '=' + k.nilai; }), selisih: skE && skE.selisih, catatan: skE && skE.catatanTambahan }));

    console.log('\n== pemain B: fallback klasifikasi & isolasi sesi ==');
    const B = pemainBaru('b');
    const teksFallback = 'Kalau sampah terus dibuang ke sungai, banjir dan penyakit akan datang.';
    r = await minta('POST', '/api/decisions', {
      playerId: B, eventId: 'dec-agus-d1-r1', npcId: 'agus', npcName: 'Pak Agus',
      gameDay: 1, kind: 'warga', roundNumber: 1,
      argumentText: teksFallback, quality: 'strong'
    });
    cek('tanpa argumentType: fallback mengklasifikasi teks', r.status === 201 &&
      r.json.argumentType === klasifikasiArgumen.klasifikasi(teksFallback), r);

    r = await minta('GET', '/api/report/' + encodeURIComponent(B));
    cek('sesi baru belum selesai, tidak bocor dari pemain A', r.status === 200 &&
      r.json.finished === false && r.json.ending === null &&
      r.json.journey.totalDebates === 0 &&
      r.json.journey.persuadedNpcs === 0 &&
      r.json.journey.totalFacilitiesBuilt === 0 &&
      r.json.arguments.total === 1 &&
      r.json.facilities.length === 0 &&
      r.json.closingStatement === CLOSING, r.json);

    console.log('\n== pemain C: laporan tanpa sesi & validasi parameter ==');
    const C = pemainBaru('tidak-ada');
    r = await minta('GET', '/api/report/' + encodeURIComponent(C));
    cek('laporan pemain tanpa sesi 404', r.status === 404 && r.json.error.code === 'SESSION_NOT_FOUND', r);

    r = await minta('GET', '/api/report/abc');
    cek('playerId terlalu pendek ditolak 400', r.status === 400 && r.json.error.code === 'VALIDATION_ERROR', r);

    console.log('\n== selesai: ' + lulus + ' pemeriksaan lulus ==');
  } finally {
    try {
      if (daftarPemain.length) {
        const tanda = daftarPemain.map(function () { return '?'; }).join(', ');
        await pool.query('DELETE FROM game_sessions WHERE player_id IN (' + tanda + ')', daftarPemain);
      }
    } catch (e) {
      console.error('[test] gagal membersihkan data uji:', e.message);
    }
    await new Promise(function (resolve) { server.close(resolve); });
    try { await pool.end(); } catch (e) { /* noop */ }
  }
}

main().catch(function (err) {
  console.error('\n' + (err && err.stack ? err.stack : err));
  process.exit(1);
});
