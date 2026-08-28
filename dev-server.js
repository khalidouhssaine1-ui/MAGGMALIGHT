/* ============================================================
   MAGGMALIGHT — Local dev server (for testing on your computer)
   Serves the site AND runs /api/send-mail so the forms actually
   send email while testing locally.

   RUN IT:   node dev-server.js
   OPEN:     http://localhost:8080

   NOTE: this file is for LOCAL testing only — it is NOT part of the
   deployed site (the /out folder). Keep it private (it holds the key).
   ============================================================ */
const http = require('http');
const fs = require('fs');
const path = require('path');

// Brevo key: taken from the environment if set, otherwise this fallback.
process.env.BREVO_API_KEY = process.env.BREVO_API_KEY ||
  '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';

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8080);
const handler = require(path.join(ROOT, 'api', 'send-mail.js'));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.gif': 'image/gif', '.woff': 'font/woff', '.woff2': 'font/woff2'
};

http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];

  if (req.method === 'POST' && urlPath === '/api/send-mail') {
    let data = '';
    req.on('data', c => { data += c; });
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(data); } catch (e) {}
      const shim = {
        statusCode: 200,
        setHeader() {},
        status(c) { this.statusCode = c; return this; },
        json(o) {
          console.log('[api/send-mail]', this.statusCode, JSON.stringify(o));
          res.writeHead(this.statusCode, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(o));
        }
      };
      Promise.resolve(handler({ method: 'POST', body }, shim)).catch(err => {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: String(err) }));
      });
    });
    return;
  }

  let rel = decodeURIComponent(urlPath);
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('404: ' + rel); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(buf);
  });
}).listen(PORT, () => {
  console.log('MAGGMALIGHT running at  http://localhost:' + PORT);
  console.log('Press Ctrl+C to stop.');
});
