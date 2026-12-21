/**
 * Local HTTP Server for LAB 17: InfluxDB Time-Series & Grafana Analytics Lab
 * Port: 3018
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3018;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.yml': 'text/plain; charset=utf-8',
  '.gs': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  // Serve shared root scripts when running unit locally on its own port
  if (["/labsheet_engine.js", "/unit_policy_guard.js", "/ipst_pinout_banner.js"].includes(req.url.split("?")[0])) {
    const sharedPath = path.join(__dirname, "..", req.url.split("?")[0].slice(1));
    return fs.readFile(sharedPath, (e, d) => {
      if (e) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(d);
    });
  }

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const urlPath = req.url.split('?')[0];
  const filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);
  const ext = path.extname(filePath).toLowerCase();
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.code === 'ENOENT' ? '404 Not Found: ' + urlPath : '500 Server Error');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('======================================================');
  console.log('  📊 LAB 17: InfluxDB Time-Series & Grafana Analytics');
  console.log(`  🌐 Local URL: http://localhost:${PORT}/`);
  console.log('======================================================');
});
