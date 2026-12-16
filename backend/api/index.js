'use strict';

// Entry point Vercel Functions. Vercel memanggil ekspor ini sebagai handler;
// jangan memanggil app.listen() di sini.
const { buatApp } = require('../src/app');

module.exports = buatApp();
