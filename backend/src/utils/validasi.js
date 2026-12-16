'use strict';

const { HttpError } = require('./http');

const POLA_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{5,63}$/;
const POLA_KUNCI = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;

function wajibObjek(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Body harus berupa objek JSON.');
  }
  return body;
}

function teks(body, nama, opsi) {
  const o = opsi || {};
  const nilai = body[nama];
  const errors = [];
  if (nilai === undefined || nilai === null) {
    if (o.wajib === false) return o.bawaan;
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' wajib diisi.`, { [nama]: 'wajib diisi' });
  }
  if (typeof nilai !== 'string') {
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' harus berupa teks.`, { [nama]: 'harus berupa teks' });
  }
  const bersih = nilai.trim();
  const min = o.min === undefined ? 1 : o.min;
  const max = o.max === undefined ? 255 : o.max;
  if (bersih.length < min || bersih.length > max) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' harus ${min}-${max} karakter.`, { [nama]: `panjang harus ${min}-${max} karakter` });
  }
  if (o.pola && !o.pola.test(bersih)) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Format field '${nama}' tidak valid.`, { [nama]: 'format tidak valid' });
  }
  return bersih;
}

function bilangan(body, nama, opsi) {
  const o = opsi || {};
  const nilai = body[nama];
  if (nilai === undefined || nilai === null) {
    if (o.wajib === false) return o.bawaan;
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' wajib diisi.`, { [nama]: 'wajib diisi' });
  }
  if (typeof nilai !== 'number' || !Number.isFinite(nilai)) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' harus berupa angka.`, { [nama]: 'harus berupa angka' });
  }
  if (o.bulat !== false && !Number.isInteger(nilai)) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' harus bilangan bulat.`, { [nama]: 'harus bilangan bulat' });
  }
  const min = o.min === undefined ? -Infinity : o.min;
  const max = o.max === undefined ? Infinity : o.max;
  if (nilai < min || nilai > max) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' di luar rentang (${min}..${max}).`, { [nama]: `harus ${min}..${max}` });
  }
  return nilai;
}

function pilihan(body, nama, daftar, opsi) {
  const o = opsi || {};
  const nilai = body[nama];
  if (nilai === undefined || nilai === null) {
    if (o.wajib === false) return o.bawaan;
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' wajib diisi.`, { [nama]: 'wajib diisi' });
  }
  if (typeof nilai !== 'string' || daftar.indexOf(nilai) < 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Field '${nama}' harus salah satu dari: ${daftar.join(', ')}.`, { [nama]: `pilihan: ${daftar.join(', ')}` });
  }
  return nilai;
}

function playerId(body, nama) {
  return teks(body, nama || 'playerId', { min: 6, max: 64, pola: POLA_ID });
}

function eventId(body) {
  const nilai = body.eventId;
  if (nilai === undefined || nilai === null || nilai === '') {
    throw new HttpError(400, 'VALIDATION_ERROR', "Field 'eventId' wajib diisi.", { eventId: 'wajib diisi' });
  }
  return teks(body, 'eventId', { min: 8, max: 80, pola: POLA_KUNCI });
}

function kunci(body, nama) {
  return teks(body, nama, { max: 64, pola: POLA_KUNCI });
}

function hariGame(body, nama, opsi) {
  return bilangan(body, nama, Object.assign({ min: 1, max: 3 }, opsi || {}));
}

function argumenType(body, nama, wajib) {
  const nilai = body[nama];
  const daftar = ['evidence', 'consequence', 'empathy', 'listen'];
  if ((nilai === undefined || nilai === null) && wajib === false) return null;
  return pilihan(body, nama, daftar);
}

module.exports = {
  POLA_ID,
  POLA_KUNCI,
  wajibObjek,
  teks,
  bilangan,
  pilihan,
  playerId,
  eventId,
  kunci,
  hariGame,
  argumenType
};
