// Static server for the Galagak web build.
//   - gzip-compresses text assets (js/css/json/html)
//   - long cache headers for images/audio/fonts
// Usage: node serve.js [port] [rootDir]
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(process.argv[3] || __dirname);
const PORT = Number(process.argv[2] || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.fnt': 'text/plain; charset=utf-8',
  '.xml': 'text/xml; charset=utf-8',
  '.wasm': 'application/wasm',
};

// Extensions worth compressing on the fly.
const COMPRESSIBLE = new Set(['.js', '.json', '.html', '.css', '.svg', '.webmanifest', '.fnt', '.xml', '.mjs']);
// Content that never changes: cache hard.
const IMMUTABLE = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif', '.mp3', '.m4a', '.ogg', '.wav', '.ttf', '.otf', '.woff', '.woff2', '.ico']);

const gzipCache = new Map();

const server = http.createServer((req, res) => {
  let rel = decodeURIComponent(req.url.split('?')[0]);
  if (rel === '/' || rel === '') rel = '/index.html';

  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found: ' + rel);
      return;
    }

    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const headers = {
      'Content-Type': type,
      'Cache-Control': IMMUTABLE.has(ext) ? 'public, max-age=31536000, immutable' : 'no-cache',
    };

    const acceptsGzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE.has(ext) && acceptsGzip && st.size > 1024) {
      const cached = gzipCache.get(file);
      if (cached && cached.mtimeMs === st.mtimeMs) {
        res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': cached.buf.length, Vary: 'Accept-Encoding' });
        res.end(cached.buf);
        return;
      }
      fs.readFile(file, (e2, data) => {
        if (e2) { res.writeHead(500).end('read error'); return; }
        zlib.gzip(data, { level: 9 }, (e3, buf) => {
          if (e3) {
            res.writeHead(200, { ...headers, 'Content-Length': data.length });
            res.end(data);
            return;
          }
          gzipCache.set(file, { buf, mtimeMs: st.mtimeMs });
          res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': buf.length, Vary: 'Accept-Encoding' });
          res.end(buf);
        });
      });
      return;
    }

    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    fs.createReadStream(file).pipe(res);
  });
});

server.listen(PORT, () => {
  const url = 'http://localhost:' + PORT + '/';
  console.log('Galagak web: ' + url + '  (root: ' + ROOT + ')');
  if (process.env.OPEN === '1') {
    const cmd =
      process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
      : process.platform === 'darwin' ? ['open', [url]]
      : ['xdg-open', [url]];
    try {
      require('child_process').spawn(cmd[0], cmd[1], { detached: true, stdio: 'ignore' }).unref();
    } catch {}
  }
});
