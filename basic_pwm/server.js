const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3005;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.gs': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.toml': 'text/plain; charset=utf-8',
  '.ini': 'text/plain; charset=utf-8',
  '.cpp': 'text/plain; charset=utf-8',
  '.zip': 'application/zip',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

http.createServer((req, res) => {
  // Serve shared root scripts when running unit locally on its own port
  if (["/labsheet_engine.js", "/unit_policy_guard.js", "/ipst_pinout_banner.js"].includes(req.url.split("?")[0])) {
    const sharedPath = path.join(__dirname, "..", req.url.split("?")[0].slice(1));
    return fs.readFile(sharedPath, (e, d) => {
      if (e) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(d);
    });
  }

  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  let targetFile = urlPath;
  if (urlPath === '/' || urlPath === '/index.html' || urlPath === '/basic_pwm.html') {
    targetFile = '/index.html';
  }
  const filePath = path.join(__dirname, targetFile);
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.code === 'ENOENT' ? '404 File Not Found' : '500 Server Error');
    } else {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      res.end(content);
    }
  });
}).listen(PORT, () => {
  console.log(`======================================================`);
  console.log(`  🚀 ESP32 vs Arduino Uno PWM Control Lab running!`);
  console.log(`  🌐 Local URL: http://localhost:${PORT}/`);
  console.log(`======================================================`);
});
