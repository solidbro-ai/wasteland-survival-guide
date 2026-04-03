const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

// Minimal local server used by the renderer for offline map packs.
// v0: serves PMTiles files with HTTP Range support.

function createMapsServer(app, db) {
  const state = {
    port: null,
    server: null,
  };

  function start() {
    if (state.server) return;

    state.server = http.createServer(async (req, res) => {
      try {
        const u = new URL(req.url, 'http://localhost');

        if (u.pathname === '/health') {
          res.writeHead(200, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ ok: true }));
        }

        // /pmtiles/<id>
        const m = u.pathname.match(/^\/pmtiles\/(\d+)$/);
        if (m) {
          const id = Number(m[1]);
          const pack = db.mapPacksGet(id);
          if (!pack) {
            res.writeHead(404);
            return res.end('Not found');
          }
          if (pack.type !== 'pmtiles') {
            res.writeHead(400);
            return res.end('Not a PMTiles pack');
          }
          return serveFileWithRange(pack.filePath, req, res, 'application/octet-stream');
        }

        // /pdf/<id>
        const p = u.pathname.match(/^\/pdf\/(\d+)$/);
        if (p) {
          const id = Number(p[1]);
          const pdf = db.pdfGet(id);
          if (!pdf) {
            res.writeHead(404);
            return res.end('Not found');
          }
          return serveFileWithRange(pdf.filePath, req, res, 'application/pdf');
        }

        res.writeHead(404);
        res.end('Not found');
      } catch (e) {
        res.writeHead(500);
        res.end(String(e && e.message ? e.message : e));
      }
    });

    state.server.listen(0, '127.0.0.1', () => {
      state.port = state.server.address().port;
      // eslint-disable-next-line no-console
      console.log('[mapsServer] listening on', state.port);
    });
  }

  function status() {
    if (!state.server) start();
    return { ok: true, baseUrl: `http://127.0.0.1:${state.port}` };
  }

  app.on('before-quit', () => {
    try {
      state.server?.close();
    } catch {}
  });

  start();
  return { status };
}

function serveFileWithRange(filePath, req, res, contentType = 'application/octet-stream') {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    return res.end('File missing');
  }

  const stat = fs.statSync(filePath);
  const total = stat.size;

  const range = req.headers.range;
  if (!range) {
    res.writeHead(200, {
      'content-type': contentType,
      'content-length': total,
      'accept-ranges': 'bytes',
    });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  const m = String(range).match(/bytes=(\d+)-(\d+)?/);
  if (!m) {
    res.writeHead(416);
    return res.end('Bad range');
  }

  const start = Number(m[1]);
  const end = m[2] ? Number(m[2]) : Math.min(start + 1024 * 1024 * 4, total - 1);

  if (start >= total || end >= total || start > end) {
    res.writeHead(416);
    return res.end('Range out of bounds');
  }

  res.writeHead(206, {
    'content-type': contentType,
    'content-length': end - start + 1,
    'content-range': `bytes ${start}-${end}/${total}`,
    'accept-ranges': 'bytes',
  });

  fs.createReadStream(filePath, { start, end }).pipe(res);
}

module.exports = createMapsServer;
