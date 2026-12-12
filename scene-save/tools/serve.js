/* ============================================================================
   serve.js — server lokal untuk latihan ini
   ----------------------------------------------------------------------------
   Halaman ini sebenarnya bisa dibuka dengan dobel-klik, karena tidak memakai
   canvas atau gambar. Tapi localStorage bekerja per-asal (origin): lewat
   file:// setiap file dianggap asal berbeda, dan simpanan bisa hilang atau
   ditolak browser. Jadi tetap pakai server supaya perilakunya sama dengan
   game sungguhan yang akan memakai modul ini.

   Jalankan:  node tools/serve.js
   Buka:      http://localhost:8124
   ========================================================================== */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT || 8124);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' }).end('Bad request');
    return;
  }

  if (urlPath === '/') urlPath = '/index.html';

  const filePath = path.join(ROOT, urlPath);

  // Cegah akses keluar dari folder template (path traversal)
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' }).end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Tidak ditemukan: ' + urlPath);
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('');
  console.log('  Latihan Scene + Save');
  console.log('  --------------------');
  console.log('  http://localhost:' + PORT);
  console.log('');
  console.log('  index.html   halaman latihan');
  console.log('');
  console.log('  Ctrl+C untuk berhenti.');
});
